"use strict";
/* Harborlight Twins — game logic: click either picture where it differs,
   markers ring every find on both pictures, hints pulse, wrong clicks
   cost time, and three scenes run back to back with a star rating. */

const cvA = document.getElementById("cvA");
const cvB = document.getElementById("cvB");
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  seconds: 0,
  penalty: 0,
  mistakes: 0,
  hints: 0,
  combo: 0,
  paused: false,
  done: false,
  hintAt: -1,
  hintUntil: 0,
  wrong: null, // {x, y, side, until}
  pops: [],    // floating "+100" labels
  startedAt: performance.now(),
  frozen: params.has("shot"),
};

/* ---------- sound: tiny WebAudio synth, no assets ---------- */
let audio = null;
function beep(freq, dur, type = "sine", gain = 0.08, when = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t); osc.stop(t + dur);
  } catch (e) { /* sound is optional */ }
}
const sndFound = () => { beep(880, 0.16); beep(1318, 0.22, "sine", 0.07, 0.09); };
const sndWrong = () => beep(180, 0.2, "square", 0.045);
const sndWin = () => [660, 880, 1108, 1318].forEach((f, i) => beep(f, 0.3, "sine", 0.08, i * 0.13));

/* ---------- rendering ---------- */
function ring(ctx, x, y, r, now) {
  const pulse = 1 + Math.sin(now / 240) * 0.05;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * pulse + 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,90,90,.95)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - r * pulse - 5, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#e04a3a"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - r * pulse - 5); ctx.lineTo(x - 1.5, y - r * pulse - 1);
  ctx.lineTo(x + 5.5, y - r * pulse - 9); ctx.stroke();
}
function render(now) {
  const diffs = LEVELS[state.level].diffs;
  [[cvA, false], [cvB, true]].forEach(([cv, twin]) => {
    const ctx = cv.getContext("2d");
    drawScene(ctx, state.level, twin);
    state.found.forEach((i) => ring(ctx, diffs[i].x, diffs[i].y, Math.min(diffs[i].r, 38), now));
    if (state.hintAt >= 0 && now < state.hintUntil) {
      const d = diffs[state.hintAt];
      const rr = 26 + Math.sin(now / 130) * 10;
      ctx.beginPath(); ctx.arc(d.x, d.y, rr, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(120,230,255,.95)"; ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (state.wrong && state.wrong.side === twin && now < state.wrong.until) {
      const { x, y } = state.wrong;
      ctx.strokeStyle = "#ff4d4d"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
      ctx.stroke();
    }
    if (state.paused && !state.done) {
      ctx.fillStyle = "rgba(16,10,36,.66)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 44px Georgia";
      ctx.textAlign = "center"; ctx.fillText("Paused", W / 2, H / 2);
    }
  });
  // floating score pops on the twin canvas
  const ctx = cvB.getContext("2d");
  state.pops = state.pops.filter((p) => now - p.at < 1100);
  state.pops.forEach((p) => {
    const t = (now - p.at) / 1100;
    ctx.globalAlpha = 1 - t;
    ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
    ctx.fillStyle = "#ffe97a";
    ctx.fillText(p.text, p.x, p.y - t * 46);
    ctx.globalAlpha = 1;
  });
}
function fmtTime(s) {
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}
function syncHud() {
  const total = LEVELS[state.level].diffs.length;
  const left = total - state.found.size;
  $("pillLevel").innerHTML = "Scene <b>" + (state.level + 1) + " / 3</b> · " + LEVELS[state.level].name;
  $("pillFound").innerHTML = "Found <b>" + state.found.size + " / " + total + "</b>";
  $("pillRemain").innerHTML = "<b>" + left + "</b> still hidden";
  $("pillTime").innerHTML = "Time <b>" + fmtTime(state.seconds + state.penalty) + "</b>";
  $("pillScore").innerHTML = "Score <b>" + (state.totalScore + state.score) + "</b>";
  $("dots").innerHTML = LEVELS[state.level].diffs
    .map((_, i) => '<span class="dot' + (state.found.has(i) ? " on" : "") + '"></span>').join("");
  document.querySelectorAll("#levels button").forEach((b, i) =>
    b.classList.toggle("cur", i === state.level));
}
function say(text) { $("msg").textContent = text; }

/* ---------- flow ---------- */
function startLevel(level, keepScore) {
  state.level = level;
  state.found = new Set();
  state.seconds = 0; state.penalty = 0; state.mistakes = 0;
  state.hints = 0; state.combo = 0; state.paused = false; state.done = false;
  state.hintAt = -1; state.wrong = null; state.pops = [];
  if (!keepScore) { state.score = 0; state.totalScore = 0; }
  $("overlay").classList.remove("show");
  say(LEVELS[level].name + " — find all " + LEVELS[level].diffs.length + " differences.");
  syncHud();
}
function finishLevel() {
  state.done = true;
  const time = state.seconds + state.penalty;
  const bonus = Math.max(0, 600 - time * 3) + Math.max(0, 300 - state.mistakes * 60 - state.hints * 80);
  state.score += bonus;
  const stars = state.mistakes + state.hints <= 1 ? 3 : state.mistakes + state.hints <= 4 ? 2 : 1;
  const last = state.level === LEVELS.length - 1;
  $("ovStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("ovTitle").textContent = last ? "All three scenes solved!" : LEVELS[state.level].name + " complete!";
  $("ovText").textContent =
    "Every difference found in " + fmtTime(time) + " with " + state.mistakes +
    " wrong click" + (state.mistakes === 1 ? "" : "s") + " and " + state.hints +
    " hint" + (state.hints === 1 ? "" : "s") + ". Scene score " + state.score +
    (last ? ". Final total " + (state.totalScore + state.score) + " — sharp eyes!" : ".");
  $("ovBtn").textContent = last ? "Play again from scene 1" : "Next scene →";
  $("overlay").classList.add("show");
  sndWin();
  syncHud();
}
function clickScene(cv, twin, ev) {
  if (state.paused || state.done) return;
  const rect = cv.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  const diffs = LEVELS[state.level].diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= Math.max(diffs[best].r, 30) && !state.found.has(best)) {
    state.found.add(best);
    state.combo += 1;
    const pts = 100 + (state.combo - 1) * 25;
    state.score += pts;
    if (state.hintAt === best) state.hintAt = -1;
    state.pops.push({ x: diffs[best].x, y: diffs[best].y - 30, text: "+" + pts, at: performance.now() });
    const left = diffs.length - state.found.size;
    say("Found " + diffs[best].label + "! " + (left ? left + " still hidden." : ""));
    sndFound();
    syncHud();
    if (left === 0) setTimeout(finishLevel, 650);
  } else if (best >= 0 && state.found.has(best) && bestDist <= Math.max(diffs[best].r, 30)) {
    say("Already found — " + diffs[best].label + ". Keep looking!");
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.penalty += 5;
    state.wrong = { x, y, side: twin, until: performance.now() + 650 };
    cv.classList.remove("shake"); void cv.offsetWidth; cv.classList.add("shake");
    say("Not there — +5 seconds. Compare the two pictures again.");
    sndWrong();
    syncHud();
  }
}
function useHint() {
  if (state.paused || state.done) return;
  const left = LEVELS[state.level].diffs
    .map((d, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hintAt = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  state.hints += 1;
  state.score = Math.max(0, state.score - 40);
  say("Hint: look inside the pulsing blue circle (−40).");
  beep(1174, 0.18, "sine", 0.06);
  syncHud();
}

/* ---------- wiring ---------- */
cvA.addEventListener("click", (ev) => clickScene(cvA, false, ev));
cvB.addEventListener("click", (ev) => clickScene(cvB, true, ev));
$("btnHint").addEventListener("click", useHint);
$("btnRestart").addEventListener("click", () => startLevel(state.level, true));
$("btnPause").addEventListener("click", () => {
  state.paused = !state.paused;
  $("btnPause").textContent = state.paused ? "Resume (P)" : "Pause (P)";
});
$("ovBtn").addEventListener("click", () => {
  if (state.level === LEVELS.length - 1) startLevel(0, false);
  else { state.totalScore += state.score; state.score = 0; startLevel(state.level + 1, true); }
});
LEVELS.forEach((lv, i) => {
  const b = document.createElement("button");
  b.className = "ghost"; b.textContent = (i + 1) + " · " + lv.name;
  b.addEventListener("click", () => startLevel(i, true));
  $("levels").appendChild(b);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "h" || ev.key === "H") useHint();
  else if (ev.key === "p" || ev.key === "P") $("btnPause").click();
  else if (["1", "2", "3"].includes(ev.key)) startLevel(Number(ev.key) - 1, true);
});

/* ---------- screenshot staging: ?shot=play|forest|snow|win ---------- */
function stageShot(name) {
  const stage = (level, foundIdx, seconds, score, msg) => {
    startLevel(level, false);
    foundIdx.forEach((i) => state.found.add(i));
    state.seconds = seconds; state.score = score;
    say(msg); syncHud();
  };
  if (name === "play") {
    stage(0, [0, 2, 3], 74, 375, "Found the pier cat! 4 still hidden.");
  } else if (name === "forest") {
    stage(1, [1, 3, 5], 96, 350, "Found the fox! 4 still hidden.");
  } else if (name === "snow") {
    stage(2, [0, 1, 4], 88, 400, "Found the red sled! 4 still hidden.");
  } else if (name === "win") {
    stage(2, [0, 1, 2, 3, 4, 5, 6], 142, 1150, "Every difference found!");
    state.mistakes = 1; state.hints = 0;
    finishLevel();
  }
}
if (params.has("shot")) stageShot(params.get("shot"));
else startLevel(0, false);

let lastTick = performance.now();
function loop(now) {
  if (!state.frozen && !state.paused && !state.done && now - lastTick >= 1000) {
    state.seconds += Math.floor((now - lastTick) / 1000);
    lastTick = now;
    syncHud();
  }
  if (state.paused || state.done) lastTick = now;
  render(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
