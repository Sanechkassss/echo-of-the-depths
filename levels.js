"use strict";
// ---------- новые уровни: своя карта, фон и цвета ----------
const THEMES = [
  { name: "Эхо глубин" },
  { name: "Ледяные копи", sky: ["#0b2138", "#3d6d8f"], far: "#2a5476", near: "#173a58", rock: [52, 84, 112], top: "#e8f8ff", dot: "#ffffff", fall: 45, dark: "rgba(5,18,34,.4)" },
  { name: "Огненные недра", sky: ["#1c0504", "#7a2410"], far: "#4d150c", near: "#2b0c08", rock: [66, 30, 24], top: "#ff7a2e", dot: "#ffb347", fall: -60, dark: "rgba(20,3,2,.4)" },
  { name: "Грибной лес", sky: ["#0d0a24", "#24564a"], far: "#26305a", near: "#173b38", rock: [34, 56, 44], top: "#8ee06a", dot: "#d9a6ff", fall: -14, dark: "rgba(8,6,22,.4)" }
];
// blocks: [x1, x2, верх] — столбы от пола; ledges: [x, y] — уступы; pits: [x1, x2] — шипы
const MAPS = [null,
  { roof: 9, blocks: [[12, 15, 23], [16, 19, 21], [20, 24, 19], [25, 28, 22], [45, 47, 22], [48, 52, 20], [53, 55, 22]],
    ledges: [[31, 22], [37, 21], [60, 22], [66, 19], [72, 22]], pits: [[30, 41], [59, 76]] },
  { roof: 12, blocks: [[22, 24, 22], [40, 43, 22], [44, 46, 20], [47, 49, 22], [66, 68, 22]],
    ledges: [[10, 22], [15, 20], [29, 22], [34, 20], [53, 22], [58, 19], [62, 21], [72, 22], [76, 20]], pits: [[9, 20], [28, 38], [52, 64], [71, 79]] },
  { roof: 3, blocks: [[10, 13, 22], [14, 17, 20], [18, 21, 17], [22, 25, 14], [38, 41, 17], [56, 59, 19], [60, 63, 22]],
    ledges: [[28, 14], [33, 16], [44, 19], [50, 21], [68, 22], [73, 19]], pits: [[26, 37], [42, 55], [66, 77]] }
];
const baseBuild = buildLevel;
buildLevel = function () {
  baseBuild();
  const m = MAPS[G.lvl || 0];
  if (!m) return;
  rect(0, 0, 83, WH - 1, 1);
  rect(2, m.roof, 83, 24, 0);
  m.pits.forEach(([a, b]) => rect(a, 24, b, 24, 2));
  m.blocks.forEach(([a, b, top]) => rect(a, top, b, 24, 1));
  m.ledges.forEach(([x, y]) => rect(x, y, x + 2, y, 1));
  rect(84, 22, 84, 24, 4);
  level.shrine = null; level.chests = [];
  level.benches = [{ tx: 4, ty: 24 }, { tx: 82, ty: 24 }];
  level.spawns = [{ type: "boss", tx: 102, ty: 24 }];
  level.geo = m.ledges.map(([x, y]) => ({ tx: x + 1, ty: y - 1 }));
  level.glows = m.ledges.map(([x, y]) => ({ tx: x, ty: y - 1 })).concat([{ tx: 88, ty: 24 }, { tx: 104, ty: 24 }]);
  m.ledges.forEach(([x, y], i) => { if (i % 2 === 0) level.spawns.push({ type: "flyer", tx: x + 3, ty: y - 5 }); });
  m.blocks.forEach(([a, , top], i) => { if (i % 2 === 0) level.spawns.push({ type: "crawler", tx: a + 1, ty: top - 1 }); });
};

function nextLevel() {
  const p = G.p;
  G.lvl++; buildLevel();
  G.collected = {}; G.chestOpen = {}; G.bossDead = false; G.parts = [];
  G.respawn = { tx: level.start.tx, ty: level.start.ty };
  placeAt(p, G.respawn.tx, G.respawn.ty);
  p.safeX = p.x; p.safeY = p.y; p.hp = p.maxhp; p.rest = false;
  resetEnemies(); G.state = "play"; G.fade = 1;
  G.cam.x = 0; G.cam.y = Math.max(0, Math.min(WH * T - VH, p.y - VH / 2));
  toast("Уровень " + (G.lvl + 1) + ": " + THEMES[G.lvl].name, 4);
}

const baseBackground = drawBackground;
drawBackground = function (ox, oy) {
  const th = THEMES[G.lvl || 0];
  if (!th.sky) return baseBackground(ox, oy);
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  [[0.2, th.far, 240], [0.45, th.near, 170]].forEach(([f, color, sp], li) => {
    ctx.fillStyle = color;
    for (let i = Math.floor(ox * f / sp) - 1; i * sp - ox * f < VW + sp; i++) {
      const x = i * sp - ox * f, h = 110 + hash(i, li) * 200 + li * -40, y = VH - h;
      ctx.beginPath();
      if (G.lvl === 1) { ctx.moveTo(x - 60, VH); ctx.lineTo(x + sp / 2, y); ctx.lineTo(x + sp + 60, VH); }          // горы
      else if (G.lvl === 2) { ctx.moveTo(x, VH); ctx.lineTo(x + sp * .3, y); ctx.lineTo(x + sp * .6, y); ctx.lineTo(x + sp, VH); } // вулканы
      else { ctx.rect(x + sp / 2 - 9, y, 18, h); ctx.ellipse(x + sp / 2, y, sp * .34, 40, 0, Math.PI, TAU); }          // грибы
      ctx.fill();
    }
  });
  ctx.fillStyle = th.dot;
  for (let i = 0; i < 60; i++) {
    const x = ((hash(i, 1) * VW + Math.sin(G.t + i) * 14 - ox * .3) % VW + VW) % VW;
    const y = ((hash(i, 3) * VH + G.t * th.fall * (.5 + hash(i, 4)) - oy * .3) % VH + VH) % VH;
    ctx.fillRect(x, y, 3, 3);
  }
};
