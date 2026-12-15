"use strict";
/* Harborlight Twins — every picture is painted in code on a 590x443 canvas.
   drawScene(ctx, level, twin) paints the original (twin=false) or its twin
   (twin=true); the twin differs at exactly the spots in LEVELS[level].diffs. */

const W = 590, H = 443;

const LEVELS = [
  {
    name: "Harbor at Dusk",
    diffs: [
      { x: 505, y: 64,  r: 40, label: "the moon" },
      { x: 84,  y: 172, r: 36, label: "the lighthouse stripes" },
      { x: 292, y: 282, r: 42, label: "the big sail" },
      { x: 448, y: 376, r: 34, label: "the pier cat" },
      { x: 362, y: 288, r: 32, label: "a harbor lantern" },
      { x: 524, y: 238, r: 32, label: "a cottage window" },
      { x: 178, y: 366, r: 36, label: "the jumping fish" },
    ],
  },
  {
    name: "Pinewood Cottage",
    diffs: [
      { x: 92,  y: 70,  r: 40, label: "the morning sun" },
      { x: 300, y: 168, r: 42, label: "the cottage roof" },
      { x: 386, y: 112, r: 36, label: "the chimney smoke" },
      { x: 128, y: 372, r: 38, label: "the fox" },
      { x: 500, y: 150, r: 34, label: "the owl" },
      { x: 452, y: 386, r: 38, label: "the flower bed" },
      { x: 226, y: 344, r: 34, label: "a pond duck" },
    ],
  },
  {
    name: "Snowlight Village",
    diffs: [
      { x: 300, y: 62,  r: 52, label: "the northern lights" },
      { x: 452, y: 366, r: 40, label: "the snowman's scarf" },
      { x: 132, y: 288, r: 40, label: "the cabin door" },
      { x: 520, y: 140, r: 36, label: "the pine-top star" },
      { x: 238, y: 392, r: 40, label: "the red sled" },
      { x: 352, y: 356, r: 34, label: "a market lantern" },
      { x: 84,  y: 66,  r: 36, label: "the crescent moon" },
    ],
  },
];

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = "round"; c.stroke();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function stars(c, seed, n, ymax, alpha) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * ymax, s = 0.7 + r() * 1.7;
    c.globalAlpha = alpha * (0.35 + r() * 0.65);
    circle(c, x, y, s, "#fff7dd");
  }
  c.globalAlpha = 1;
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 46 * s, 15 * s, fill);
  ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 11 * s, fill);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 10 * s, 28 * s, 14 * s, fill);
}
function pine(c, x, y, s, dark, light) {
  rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, "#5a3d26");
  for (let i = 0; i < 3; i++) {
    const wdt = (46 - i * 11) * s, top = y - (96 - i * 26) * s, bot = y - (34 - i * 4) * s;
    poly(c, [[x - wdt / 2, bot], [x + wdt / 2, bot], [x, top]], i % 2 ? light : dark);
  }
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = "round"; c.stroke();
}

/* ---------------- Scene 1: Harbor at Dusk ---------------- */
function drawHarbor(c, twin) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#2c2560"); sky.addColorStop(0.45, "#7a3d74");
  sky.addColorStop(0.78, "#e0704f"); sky.addColorStop(1, "#ffb35c");
  rect(c, 0, 0, W, 300, sky);
  stars(c, 11, 90, 150, 0.9);
  // moon (difference 1: full gold moon vs pale crescent)
  if (!twin) {
    glow(c, 505, 64, 62, "rgba(255,214,120,.55)");
    circle(c, 505, 64, 30, "#ffd97a");
    circle(c, 494, 54, 6, "#f0bd5e"); circle(c, 514, 76, 4.5, "#f0bd5e");
    circle(c, 516, 50, 3.5, "#f0bd5e");
  } else {
    glow(c, 505, 64, 48, "rgba(220,225,255,.4)");
    circle(c, 505, 64, 29, "#e9ecff");
    circle(c, 519, 56, 25, "#463a75");
  }
  cloud(c, 150, 74, 1.05, "rgba(255,170,150,.5)");
  cloud(c, 356, 52, 0.8, "rgba(255,190,160,.42)");
  cloud(c, 452, 118, 0.9, "rgba(240,140,150,.4)");
  gull(c, 210, 108, 1, "#3a2a55"); gull(c, 252, 88, 0.75, "#3a2a55");
  gull(c, 398, 132, 0.85, "#4a3050");
  // distant headland + shore cottages (right)
  poly(c, [[330, 292], [430, 232], [520, 248], [590, 276], [590, 300], [330, 300]], "#4b3163");
  const cottage = (x, y, s, wall, roof, litWin) => {
    rect(c, x, y, 58 * s, 42 * s, wall);
    poly(c, [[x - 6 * s, y], [x + 64 * s, y], [x + 29 * s, y - 30 * s]], roof);
    rect(c, x + 10 * s, y + 12 * s, 13 * s, 15 * s, litWin ? "#ffd97a" : "#33284f");
    rect(c, x + 35 * s, y + 12 * s, 13 * s, 15 * s, "#ffd97a");
    if (litWin) glow(c, x + 16 * s, y + 19 * s, 22 * s, "rgba(255,205,110,.5)");
    glow(c, x + 41 * s, y + 19 * s, 22 * s, "rgba(255,205,110,.5)");
    rect(c, x + 24 * s, y + 24 * s, 11 * s, 18 * s, "#4a2f28");
  };
  cottage(448, 238, 0.92, "#8a5a6b", "#54304e", true);
  // difference 6: this cottage's left window is dark in the twin
  cottage(516, 222, 0.8, "#7a6a8a", "#46305e", !twin);
  cottage(398, 258, 0.72, "#96686a", "#5e3450", true);
  // sea
  const sea = c.createLinearGradient(0, 292, 0, H);
  sea.addColorStop(0, "#e88a54"); sea.addColorStop(0.25, "#9a4f6e");
  sea.addColorStop(0.6, "#46356e"); sea.addColorStop(1, "#2a2350");
  rect(c, 0, 292, W, H - 292, sea);
  const r = rng(23);
  for (let i = 0; i < 130; i++) {
    const x = r() * W, y = 298 + r() * 132, len = 8 + r() * 30;
    c.globalAlpha = 0.12 + r() * 0.4;
    line(c, x, y, x + len, y, y < 340 ? "#ffd9a0" : "#b9a8e8", 2);
  }
  c.globalAlpha = 1;
  // sun path sparkle under the moon side
  for (let i = 0; i < 26; i++) {
    const y = 300 + i * 5.4, x = 505 + Math.sin(i * 1.7) * (8 + i * 0.9);
    c.globalAlpha = 0.55 - i * 0.015;
    line(c, x - 14, y, x + 14, y, "#ffe2a0", 2.6);
  }
  c.globalAlpha = 1;
  // lighthouse on rocks (left); difference 2: red stripes vs teal
  poly(c, [[8, 330], [52, 292], [118, 292], [158, 330], [150, 352], [16, 352]], "#382c52");
  poly(c, [[30, 330], [70, 302], [112, 306], [136, 330]], "#4a3a68");
  const stripe = twin ? "#1f8a8a" : "#d64545";
  for (let i = 0; i < 4; i++) {
    const y0 = 268 - i * 27, w0 = 44 - i * 3.4;
    poly(c, [[84 - w0 / 2, y0], [84 + w0 / 2, y0], [84 + (w0 - 3.4) / 2, y0 - 27], [84 - (w0 - 3.4) / 2, y0 - 27]],
      i % 2 ? "#f6ead2" : stripe);
  }
  rect(c, 64, 140, 40, 8, "#33284f");
  rect(c, 70, 118, 28, 23, "#ffd97a");
  glow(c, 84, 129, 44, "rgba(255,214,120,.75)");
  poly(c, [[62, 118], [106, 118], [84, 96]], "#33284f");
  circle(c, 84, 94, 4, "#ffd97a");
  const beam = c.createLinearGradient(96, 126, 330, 96);
  beam.addColorStop(0, "rgba(255,230,160,.5)"); beam.addColorStop(1, "rgba(255,230,160,0)");
  poly(c, [[96, 118], [340, 78], [340, 128], [96, 140]], beam);
  rect(c, 78, 238, 12, 20, "#33284f");
  // big sailboat; difference 3: scarlet sail vs violet
  const sail = twin ? "#7a4fd0" : "#e04a3a";
  line(c, 292, 214, 292, 318, "#3a2a28", 4);
  poly(c, [[298, 220], [298, 312], [352, 312]], sail);
  poly(c, [[286, 232], [286, 312], [240, 312]], "#f6ead2");
  poly(c, [[298, 220], [326, 252], [298, 252]], "rgba(255,255,255,.35)");
  poly(c, [[232, 318], [362, 318], [340, 342], [252, 342]], "#6b3d2a");
  rect(c, 232, 312, 130, 8, "#8a5a34");
  circle(c, 292, 210, 5, "#ffd97a");
  poly(c, [[292, 198], [314, 204], [292, 210]], "#ffd97a");
  ellipse(c, 296, 350, 62, 6, "rgba(255,200,140,.35)");
  // little boat
  line(c, 168, 300, 168, 348, "#3a2a28", 3);
  poly(c, [[173, 306], [173, 346], [202, 346]], "#f2c14e");
  poly(c, [[138, 350], [208, 350], [196, 364], [148, 364]], "#54304e");
  // jumping fish (difference 7: gone in the twin)
  if (!twin) {
    c.save(); c.translate(178, 366); c.rotate(-0.5);
    ellipse(c, 0, 0, 22, 9, "#7fd4c9");
    poly(c, [[-20, 0], [-34, -11], [-34, 11]], "#4fa8a0");
    circle(c, 13, -2, 3, "#173a3a");
    poly(c, [[-2, -8], [8, -17], [12, -7]], "#4fa8a0");
    c.restore();
    c.beginPath(); c.arc(178, 378, 26, Math.PI * 1.08, Math.PI * 1.92);
    c.strokeStyle = "rgba(210,240,255,.85)"; c.lineWidth = 3; c.stroke();
    circle(c, 152, 370, 3, "#dff4ff"); circle(c, 204, 368, 3.4, "#dff4ff");
    circle(c, 166, 360, 2.4, "#dff4ff"); circle(c, 192, 358, 2.4, "#dff4ff");
  }
  // pier foreground
  poly(c, [[0, 443], [0, 398], [590, 382], [590, 443]], "#4a3226");
  for (let i = 0; i < 12; i++) line(c, i * 52, 443, i * 52 + 26, 392 - i * 0.4, "#38241a", 3);
  line(c, 0, 398, 590, 382, "#6b4a30", 5);
  // lantern posts + string; difference 5: middle lantern missing in twin
  const posts = [322, 362, 402];
  posts.forEach((x, i) => {
    const top = 300 - i * 2;
    line(c, x, 392, x, top, "#33241c", 5);
    if (!(twin && i === 1)) {
      glow(c, x, top - 8, 30, "rgba(255,205,110,.8)");
      rrect(c, x - 8, top - 20, 16, 22, 5, "#ffd97a");
      rect(c, x - 10, top - 24, 20, 5, "#33241c");
      circle(c, x, top - 9, 4, "#fff3c4");
    }
  });
  c.beginPath(); c.moveTo(322, 292); c.quadraticCurveTo(362, 316, 402, 290);
  c.strokeStyle = "rgba(40,26,40,.8)"; c.lineWidth = 2; c.stroke();
  // barrels + crates
  const barrel = (x, y) => {
    rrect(c, x, y, 30, 38, 8, "#7a4f2c");
    line(c, x, y + 10, x + 30, y + 10, "#4a3226", 4);
    line(c, x, y + 28, x + 30, y + 28, "#4a3226", 4);
  };
  barrel(66, 392); barrel(100, 398);
  rrect(c, 512, 392, 44, 40, 4, "#8a5a34");
  line(c, 512, 392, 556, 432, "#6b4226", 4); line(c, 556, 392, 512, 432, "#6b4226", 4);
  // pier cat (difference 4: gone in the twin)
  if (!twin) {
    const x = 448, y = 388;
    ellipse(c, x, y, 17, 13, "#2e2440");
    circle(c, x + 13, y - 14, 10, "#2e2440");
    poly(c, [[x + 5, y - 21], [x + 8, y - 31], [x + 13, y - 22]], "#2e2440");
    poly(c, [[x + 15, y - 22], [x + 20, y - 31], [x + 22, y - 20]], "#2e2440");
    c.beginPath(); c.arc(x - 18, y + 2, 13, Math.PI * 0.9, Math.PI * 1.9);
    c.strokeStyle = "#2e2440"; c.lineWidth = 5; c.stroke();
    circle(c, x + 16, y - 15, 1.8, "#ffd97a"); circle(c, x + 21, y - 15, 1.8, "#ffd97a");
  }
}

/* ---------------- Scene 2: Pinewood Cottage ---------------- */
function drawForest(c, twin) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#8fd0e8"); sky.addColorStop(0.55, "#cfe8c9");
  sky.addColorStop(1, "#f7e3ae");
  rect(c, 0, 0, W, 310, sky);
  // sun (difference 1: bright sun vs sun behind a cloud)
  glow(c, 92, 70, 66, "rgba(255,230,150,.8)");
  circle(c, 92, 70, 32, "#ffd94d");
  circle(c, 92, 70, 25, "#ffe98a");
  if (twin) cloud(c, 98, 76, 1.15, "rgba(255,255,255,.96)");
  cloud(c, 300, 58, 0.9, "rgba(255,255,255,.85)");
  cloud(c, 486, 44, 0.7, "rgba(255,255,255,.8)");
  gull(c, 214, 96, 0.8, "#5a7a8a"); gull(c, 420, 108, 0.65, "#5a7a8a");
  // far hills + pine forest band
  poly(c, [[0, 300], [0, 220], [140, 176], [300, 214], [460, 182], [590, 224], [590, 310], [0, 310]], "#7ab87a");
  const r = rng(41);
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 23 + r() * 8, y = 252 + r() * 26, s = 0.75 + r() * 0.55;
    if (x > 205 && x < 405) continue;
    pine(c, x, y, s, "#2e6b4a", "#3d8560");
  }
  // meadow
  const meadow = c.createLinearGradient(0, 292, 0, H);
  meadow.addColorStop(0, "#8fce6e"); meadow.addColorStop(1, "#4e9a4e");
  rect(c, 0, 292, W, H - 292, meadow);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 306 + r() * 128;
    line(c, x, y, x + 3, y - 8, "rgba(40,110,50,.55)", 2);
  }
  // pond (left-center) with ducks; difference 7: one duck gone in twin
  ellipse(c, 196, 336, 104, 34, "#7fc9d9");
  ellipse(c, 196, 332, 96, 29, "#a5dde8");
  for (let i = 0; i < 14; i++) {
    const x = 120 + r() * 150, y = 318 + r() * 34;
    c.globalAlpha = 0.5; line(c, x, y, x + 16, y, "#ffffff", 2);
  }
  c.globalAlpha = 1;
  const duck = (x, y, s) => {
    ellipse(c, x, y, 17 * s, 10 * s, "#ffffff");
    circle(c, x + 14 * s, y - 9 * s, 7.5 * s, "#ffffff");
    poly(c, [[x + 20 * s, y - 10 * s], [x + 30 * s, y - 7 * s], [x + 20 * s, y - 5 * s]], "#f2a03d");
    circle(c, x + 16 * s, y - 11 * s, 1.7 * s, "#222");
    poly(c, [[x - 16 * s, y - 3 * s], [x - 25 * s, y - 11 * s], [x - 12 * s, y + 2 * s]], "#e8e2d2");
  };
  duck(158, 330, 1);
  if (!twin) duck(226, 346, 0.85);
  duck(262, 322, 0.7);
  // cottage (center); difference 2: terracotta roof vs slate blue
  rect(c, 238, 214, 138, 96, "#f3e2c2");
  rect(c, 238, 214, 138, 14, "#e2c491");
  for (let i = 0; i < 5; i++) line(c, 246 + i * 28, 228, 246 + i * 28, 310, "rgba(160,120,70,.35)", 3);
  const roof = twin ? "#4a6a9a" : "#c9552e";
  poly(c, [[222, 218], [392, 218], [356, 156], [258, 156]], roof);
  poly(c, [[258, 156], [356, 156], [344, 172], [270, 172]], "rgba(255,255,255,.22)");
  for (let i = 0; i < 6; i++) line(c, 240 + i * 24, 214, 268 + i * 17, 162, "rgba(0,0,0,.16)", 3);
  rect(c, 368, 128, 24, 44, "#9a6a52");
  rect(c, 364, 122, 32, 10, "#7a5240");
  // chimney smoke (difference 3: gone in the twin)
  if (!twin) {
    circle(c, 384, 104, 11, "rgba(255,255,255,.9)");
    circle(c, 396, 84, 15, "rgba(255,255,255,.8)");
    circle(c, 412, 60, 19, "rgba(255,255,255,.65)");
    circle(c, 432, 40, 14, "rgba(255,255,255,.5)");
  }
  // door + windows with flower boxes
  rrect(c, 292, 252, 34, 58, 8, "#7a4a2c");
  circle(c, 318, 282, 3.4, "#ffd94d");
  const win = (x) => {
    rect(c, x, 238, 34, 36, "#a5dde8");
    line(c, x + 17, 238, x + 17, 274, "#7a4a2c", 4);
    line(c, x, 256, x + 34, 256, "#7a4a2c", 4);
    rect(c, x - 3, 274, 40, 10, "#8a5a34");
    ["#e04a6a", "#ffd94d", "#ff8a5c"].forEach((col, i) => circle(c, x + 6 + i * 12, 272, 5, col));
  };
  win(252); win(334);
  // stone path to the door
  poly(c, [[296, 443], [322, 443], [314, 312], [300, 312]], "#d9c49a");
  [330, 362, 396, 428].forEach((y, i) => ellipse(c, 308 + (i % 2 ? 3 : -3), y, 15, 7, "#c4ab7d"));
  // picket fence
  const fence = (x0, x1, y) => {
    line(c, x0, y + 14, x1, y + 14, "#f6ead2", 5);
    for (let x = x0; x <= x1; x += 22) {
      poly(c, [[x, y + 34], [x, y + 6], [x + 6, y], [x + 12, y + 6], [x + 12, y + 34]], "#fff6e0");
    }
  };
  fence(392, 580, 300); fence(16, 120, 306);
  // big pine right with owl (difference 5: owl gone in twin)
  pine(c, 520, 330, 2.5, "#256044", "#35795a");
  if (!twin) {
    const x = 500, y = 150;
    line(c, 478, 172, 536, 164, "#5a3d26", 7);
    ellipse(c, x, y, 15, 19, "#8a6238");
    ellipse(c, x, y + 7, 9, 11, "#e8d2a8");
    circle(c, x - 6, y - 9, 6.5, "#ffffff"); circle(c, x + 6, y - 9, 6.5, "#ffffff");
    circle(c, x - 6, y - 9, 3, "#222"); circle(c, x + 6, y - 9, 3, "#222");
    poly(c, [[x - 3, y - 3], [x + 3, y - 3], [x, y + 2]], "#f2a03d");
    poly(c, [[x - 14, y - 22], [x - 8, y - 13], [x - 16, y - 12]], "#8a6238");
    poly(c, [[x + 14, y - 22], [x + 8, y - 13], [x + 16, y - 12]], "#8a6238");
  }
  pine(c, 52, 322, 2.1, "#256044", "#35795a");
  pine(c, 452, 318, 1.5, "#2e6b4a", "#3d8560");
  // fox (difference 4: gone in the twin)
  if (!twin) {
    const x = 128, y = 384;
    ellipse(c, x, y, 30, 16, "#e07030");
    circle(c, x + 30, y - 14, 14, "#e07030");
    poly(c, [[x + 20, y - 24], [x + 24, y - 38], [x + 30, y - 25]], "#c9552e");
    poly(c, [[x + 34, y - 25], [x + 40, y - 38], [x + 44, y - 23]], "#c9552e");
    poly(c, [[x + 38, y - 10], [x + 54, y - 4], [x + 38, y + 2]], "#f6ead2");
    circle(c, x + 34, y - 16, 2.6, "#222");
    c.beginPath(); c.moveTo(x - 26, y - 4);
    c.quadraticCurveTo(x - 58, y - 18, x - 62, y + 8);
    c.quadraticCurveTo(x - 44, y + 16, x - 24, y + 8); c.closePath();
    c.fillStyle = "#e07030"; c.fill();
    circle(c, x - 58, y + 4, 8, "#f6ead2");
    line(c, x - 16, y + 12, x - 16, y + 28, "#8a4a22", 6);
    line(c, x + 18, y + 12, x + 18, y + 28, "#8a4a22", 6);
  }
  // flower bed (difference 6: red poppies vs purple irises)
  ellipse(c, 452, 396, 76, 26, "#5e8a42");
  const petal = twin ? "#8a5fd0" : "#e04a3a";
  const fr = rng(97);
  for (let i = 0; i < 26; i++) {
    const x = 392 + fr() * 122, y = 380 + fr() * 30;
    line(c, x, y + 9, x, y, "#3d7a3d", 2.4);
    circle(c, x, y, 6, petal); circle(c, x, y, 2.4, "#ffd94d");
  }
  // mushrooms + scattered flowers
  [[356, 404], [374, 414]].forEach(([x, y]) => {
    rect(c, x - 4, y, 8, 12, "#f6ead2");
    c.beginPath(); c.arc(x, y, 13, Math.PI, 0); c.fillStyle = "#d64545"; c.fill();
    circle(c, x - 5, y - 6, 2.4, "#fff"); circle(c, x + 5, y - 8, 2, "#fff");
  });
  const sr = rng(131);
  for (let i = 0; i < 36; i++) {
    const x = sr() * W, y = 330 + sr() * 104;
    if (x > 380 && y > 368) continue;
    circle(c, x, y, 3.4, ["#ffd94d", "#ffffff", "#ff9ec4"][i % 3]);
  }
  // butterflies
  [[180, 210], [428, 196]].forEach(([x, y]) => {
    ellipse(c, x - 7, y, 8, 5, "#b48ae0", -0.6);
    ellipse(c, x + 7, y, 8, 5, "#b48ae0", 0.6);
    ellipse(c, x, y, 2.4, 7, "#4a3560");
  });
}

/* ---------------- Scene 3: Snowlight Village ---------------- */
function drawSnow(c, twin) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#141a3e"); sky.addColorStop(0.6, "#2c2a5e");
  sky.addColorStop(1, "#5e4a7a");
  rect(c, 0, 0, W, 320, sky);
  stars(c, 53, 130, 220, 1);
  // northern lights (difference 1: green ribbons vs rose ribbons)
  const aurora = twin ? ["rgba(255,110,180,.5)", "rgba(200,110,255,.4)"]
                      : ["rgba(90,255,180,.5)", "rgba(90,200,255,.38)"];
  for (let band = 0; band < 2; band++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 10) {
      const y = 34 + band * 34 + Math.sin(x / 74 + band * 1.6) * 20;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 10) {
      const y = 78 + band * 34 + Math.sin(x / 74 + band * 1.6) * 20;
      c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = aurora[band]; c.fill();
  }
  // crescent moon (difference 7: flipped in the twin)
  glow(c, 84, 66, 46, "rgba(230,235,255,.45)");
  circle(c, 84, 66, 25, "#f2f0dc");
  circle(c, twin ? 70 : 98, 58, 21, "#23204e");
  // snowy hills
  poly(c, [[0, 320], [0, 258], [150, 222], [320, 256], [470, 226], [590, 262], [590, 330], [0, 330]], "#cfd8f2");
  const ground = c.createLinearGradient(0, 300, 0, H);
  ground.addColorStop(0, "#eef2ff"); ground.addColorStop(1, "#b9c6ea");
  rect(c, 0, 306, W, H - 306, ground);
  ellipse(c, 120, 330, 190, 30, "#e6ecff");
  ellipse(c, 480, 336, 190, 32, "#e2e9ff");
  // background pines with snow
  const r = rng(71);
  for (let i = 0; i < 20; i++) {
    const x = 10 + i * 30 + r() * 10, y = 300 + r() * 16, s = 0.8 + r() * 0.6;
    if ((x > 60 && x < 230) || (x > 290 && x < 430)) continue;
    pine(c, x, y, s, "#1f4a44", "#2c6355");
    poly(c, [[x - 14 * s, y - 52 * s], [x + 14 * s, y - 52 * s], [x, y - 78 * s]], "rgba(255,255,255,.75)");
  }
  // cabins; difference 3: red door vs teal door on the left cabin
  const cabin = (x, y, s, wall, door) => {
    rect(c, x, y, 104 * s, 72 * s, wall);
    for (let i = 0; i < 4; i++) line(c, x, y + (16 + i * 16) * s, x + 104 * s, y + (16 + i * 16) * s, "rgba(0,0,0,.22)", 3 * s);
    poly(c, [[x - 12 * s, y + 4 * s], [x + 116 * s, y + 4 * s], [x + 52 * s, y - 48 * s]], "#5a3a2c");
    poly(c, [[x - 12 * s, y + 4 * s], [x + 116 * s, y + 4 * s], [x + 104 * s, y - 8 * s], [x, y - 8 * s]], "#ffffff");
    poly(c, [[x + 30 * s, y - 30 * s], [x + 74 * s, y - 30 * s], [x + 52 * s, y - 48 * s]], "#ffffff");
    rrect(c, x + 40 * s, y + 28 * s, 26 * s, 44 * s, 6 * s, door);
    circle(c, x + 60 * s, y + 50 * s, 3 * s, "#ffd94d");
    rect(c, x + 12 * s, y + 20 * s, 20 * s, 20 * s, "#ffd97a");
    rect(c, x + 74 * s, y + 20 * s, 20 * s, 20 * s, "#ffd97a");
    glow(c, x + 22 * s, y + 30 * s, 26 * s, "rgba(255,205,110,.55)");
    glow(c, x + 84 * s, y + 30 * s, 26 * s, "rgba(255,205,110,.55)");
    rect(c, x + 78 * s, y - 44 * s, 14 * s, 26 * s, "#7a5240");
    circle(c, x + 86 * s, y - 56 * s, 8 * s, "rgba(255,255,255,.75)");
    circle(c, x + 94 * s, y - 70 * s, 11 * s, "rgba(255,255,255,.55)");
  };
  cabin(76, 238, 1.05, "#8a5a3c", twin ? "#1f8a8a" : "#c93a3a");
  cabin(310, 252, 0.88, "#7a4f38", "#4a6a9a");
  // market stall with striped awning + lanterns (difference 6: lantern colour)
  rect(c, 300, 330, 104, 8, "#6b4226");
  rect(c, 306, 338, 10, 52, "#6b4226"); rect(c, 388, 338, 10, 52, "#6b4226");
  for (let i = 0; i < 6; i++) {
    poly(c, [[296 + i * 19, 332], [315 + i * 19, 332], [306 + i * 19, 306], [290 + i * 19, 306]],
      i % 2 ? "#f6ead2" : "#c93a5e");
  }
  poly(c, [[290, 306], [410, 306], [404, 296], [296, 296]], "#ffffff");
  const lanternCols = ["#ffd97a", twin ? "#7fd4ff" : "#ff9ec4", "#ffd97a"];
  lanternCols.forEach((col, i) => {
    const x = 320 + i * 32;
    line(c, x, 332, x, 344, "#33241c", 2);
    glow(c, x, 356, 24, "rgba(255,205,110,.6)");
    ellipse(c, x, 356, 10, 12, col);
    line(c, x - 10, 356, x + 10, 356, "rgba(120,60,40,.5)", 2);
  });
  // crates of oranges + jars on the stall
  rrect(c, 312, 366, 38, 24, 3, "#8a5a34");
  [[320, 366], [334, 362], [346, 367]].forEach(([x, y]) => circle(c, x, y, 7, "#f28c28"));
  rrect(c, 360, 368, 34, 22, 3, "#8a5a34");
  [[368, 368], [380, 364], [390, 369]].forEach(([x, y]) => circle(c, x, y, 6.5, "#c93a3a"));
  // big decorated pine (right); difference 4: star on top gone in twin
  pine(c, 520, 392, 2.7, "#1f4a44", "#2c6355");
  const br = rng(83);
  for (let i = 0; i < 26; i++) {
    const t = br(), y = 392 - 30 - t * 190, half = 52 * (1 - t * 0.8);
    const x = 520 + (br() * 2 - 1) * half;
    circle(c, x, y, 4.6, ["#ff5c6a", "#ffd94d", "#7fd4ff", "#ff9ec4"][i % 4]);
  }
  if (!twin) {
    glow(c, 520, 128, 34, "rgba(255,220,120,.85)");
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 8 : 19;
      const x = 520 + Math.cos(a) * rad, y = 128 + Math.sin(a) * rad;
      i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = "#ffd94d"; c.fill();
  }
  // snowman; difference 2: red scarf vs green scarf
  const sx = 452, sy = 392;
  ellipse(c, sx, sy + 26, 34, 10, "rgba(140,160,210,.5)");
  circle(c, sx, sy, 30, "#ffffff");
  circle(c, sx, sy - 42, 21, "#ffffff");
  circle(c, sx - 7, sy - 47, 2.8, "#222"); circle(c, sx + 7, sy - 47, 2.8, "#222");
  poly(c, [[sx, sy - 42], [sx + 26, sy - 38], [sx, sy - 36]], "#f28c28");
  circle(c, sx, sy - 8, 3.4, "#333"); circle(c, sx, sy + 6, 3.4, "#333");
  const scarf = twin ? "#2e9a5e" : "#d64545";
  rrect(c, sx - 20, sy - 26, 40, 11, 5, scarf);
  rrect(c, sx + 8, sy - 16, 12, 30, 4, scarf);
  line(c, sx - 26, sy - 6, sx - 52, sy - 30, "#6b4226", 5);
  line(c, sx + 26, sy - 6, sx + 50, sy - 34, "#6b4226", 5);
  rrect(c, sx - 17, sy - 72, 34, 8, 3, "#33284f");
  rect(c, sx - 12, sy - 92, 24, 21, "#33284f");
  // red sled (difference 5: gone in the twin)
  if (!twin) {
    const x = 238, y = 404;
    c.beginPath(); c.moveTo(x - 52, y + 14); c.lineTo(x + 44, y + 14);
    c.quadraticCurveTo(x + 62, y + 12, x + 60, y - 4);
    c.strokeStyle = "#8a5a34"; c.lineWidth = 5; c.stroke();
    line(c, x - 40, y + 13, x - 40, y, "#8a5a34", 5);
    line(c, x + 30, y + 13, x + 30, y, "#8a5a34", 5);
    rrect(c, x - 52, y - 12, 104, 13, 6, "#d64545");
    for (let i = 0; i < 5; i++) line(c, x - 36 + i * 20, y - 12, x - 36 + i * 20, y + 1, "rgba(0,0,0,.25)", 3);
    rrect(c, x - 30, y - 34, 44, 23, 5, "#4a6a9a");
    line(c, x - 8, y - 34, x - 8, y - 11, "#ffd94d", 4);
    line(c, x - 30, y - 23, x + 14, y - 23, "#ffd94d", 4);
  }
  // frozen pond sparkle + footprints
  ellipse(c, 120, 404, 86, 22, "rgba(170,205,240,.65)");
  for (let i = 0; i < 10; i++) {
    const x = 56 + r() * 130, y = 392 + r() * 22;
    c.globalAlpha = 0.7; line(c, x, y, x + 14, y, "#ffffff", 2);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    ellipse(c, 196 + i * 17, 428 - (i % 2) * 7, 6, 3.4, "rgba(130,150,200,.55)", 0.4);
  }
  // falling snow
  const sr = rng(97);
  for (let i = 0; i < 110; i++) {
    c.globalAlpha = 0.35 + sr() * 0.6;
    circle(c, sr() * W, sr() * H, 1.2 + sr() * 2.2, "#ffffff");
  }
  c.globalAlpha = 1;
}

const PAINTERS = [drawHarbor, drawForest, drawSnow];
function drawScene(ctx, level, twin) {
  ctx.clearRect(0, 0, W, H);
  PAINTERS[level](ctx, twin);
}
