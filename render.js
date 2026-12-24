"use strict";
const lc = document.createElement("canvas"); lc.width = VW / 4; lc.height = VH / 4;
const lx = lc.getContext("2d"); lx.setTransform(.25, 0, 0, .25, 0, 0);
const glow = document.createElement("canvas"); glow.width = glow.height = 128;
{ const c = glow.getContext("2d"), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#000"); g.addColorStop(.5, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
const TAU = Math.PI * 2;

function drawBackground(ox, oy) {
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, "#04060c"); g.addColorStop(1, "#0c1224");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  const layers = [[0.18, 150, "#0a0f1d"], [0.34, 120, "#0d1426"], [0.55, 96, "#121a31"]];
  layers.forEach((L, li) => {
    const f = L[0], sp = L[1];
    ctx.fillStyle = L[2];
    const i0 = Math.floor(ox * f / sp) - 1, n = Math.ceil(VW / sp) + 3;
    for (let i = i0; i < i0 + n; i++) {
      const x = i * sp - ox * f, h = 50 + hash(i, li) * 150, w = 50 + hash(i, li + 7) * 60;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 0.5, h); ctx.fill();
      const h2 = 40 + hash(i + 40, li) * 120, x2 = x + sp * 0.5;
      ctx.beginPath(); ctx.moveTo(x2, VH); ctx.lineTo(x2 + w * 0.8, VH); ctx.lineTo(x2 + w * 0.4, VH - h2); ctx.fill();
    }
  });
  ctx.fillStyle = "rgba(150,210,255,.32)";
  for (let i = 0; i < 46; i++) {
    const x = ((hash(i, 1) * VW + G.t * (6 + hash(i, 2) * 10) - ox * 0.3) % VW + VW) % VW;
    const y = ((hash(i, 3) * VH - G.t * (4 + hash(i, 4) * 8) - oy * 0.3) % VH + VH) % VH;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}

function drawTiles(ox, oy) {
  const x0 = Math.floor(ox / T), x1 = Math.floor((ox + VW) / T), y0 = Math.floor(oy / T), y1 = Math.floor((oy + VH) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const t = tileAt(tx, ty), x = tx * T, y = ty * T;
    if (t === 0) continue;
    if (t === 2) { drawSpikes(x, y); continue; }
    if (t === 4) { if (level.gateClosed) drawGate(x, y); continue; }
    const h = hash(tx, ty);
    if (t === 3) { drawCrack(x, y, h); continue; }
    const th = THEMES[G.lvl || 0], base = th.rock || [20, 26, 44];
    ctx.fillStyle = "rgb(" + base.map(c => c + h * 12 | 0).join() + ")";
    ctx.fillRect(x, y, T, T);
    if (!solidT(tileAt(tx, ty - 1))) {
      ctx.fillStyle = th.top || "#3a4772"; ctx.fillRect(x, y, T, 4);
      if (h > 0.62) { ctx.fillStyle = "#2f7a86"; ctx.fillRect(x + h * 10, y - 2, 10, 3); ctx.fillRect(x + 4 + h * 12, y - 4, 3, 3); }
    }
    if (!solidT(tileAt(tx - 1, ty))) { ctx.fillStyle = "#273154"; ctx.fillRect(x, y, 2, T); }
    if (!solidT(tileAt(tx + 1, ty))) { ctx.fillStyle = "#273154"; ctx.fillRect(x + T - 2, y, 2, T); }
    if (!solidT(tileAt(tx, ty + 1))) { ctx.fillStyle = "#0b0f1c"; ctx.fillRect(x, y + T - 4, T, 4); }
    if (h < 0.18) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x + h * 60, y + 10, 8, 2); }
  }
}
function drawSpikes(x, y) {
  for (let i = 0; i < 3; i++) {
    const a = x + i * 10.67;
    ctx.fillStyle = "#b9c0d8"; ctx.beginPath(); ctx.moveTo(a, y + T); ctx.lineTo(a + 5.3, y + 10); ctx.lineTo(a + 10.67, y + T); ctx.fill();
    ctx.fillStyle = "#6f7899"; ctx.beginPath(); ctx.moveTo(a + 5.3, y + 10); ctx.lineTo(a + 10.67, y + T); ctx.lineTo(a + 5.3, y + T); ctx.fill();
  }
}
function drawCrack(x, y, h) {
  ctx.fillStyle = "#262f50"; ctx.fillRect(x, y, T, T);
  ctx.strokeStyle = "rgba(127,227,255," + (0.55 + Math.sin(G.t * 3 + h * 9) * 0.25) + ")"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 14, y + 10); ctx.lineTo(x + 9, y + 18); ctx.lineTo(x + 20, y + 26); ctx.lineTo(x + 18, y + T);
  ctx.moveTo(x + 14, y + 10); ctx.lineTo(x + 26, y + 8); ctx.stroke();
  ctx.fillStyle = "#3a4772"; ctx.fillRect(x, y, 2, T); ctx.fillRect(x + T - 2, y, 2, T);
}
function drawGate(x, y) {
  ctx.fillStyle = "#1a1018"; ctx.fillRect(x, y, T, T);
  ctx.fillStyle = "#7a3a46";
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 2 + i * 8, y, 4, T);
  ctx.fillStyle = "#ff6a4d"; ctx.fillRect(x, y + 14, T, 2);
}

function drawProps(ox, oy) {
  const p = G.p, t = G.t;
  for (const g of level.glows) {
    const x = g.tx * T, y = (g.ty + 1) * T, f = 0.7 + Math.sin(t * 2 + g.tx) * 0.3;
    for (let k = 0; k < 2; k++) {
      const dx = 10 + k * 12, hh = 8 + k * 5;
      ctx.fillStyle = "#1c3140"; ctx.fillRect(x + dx - 1, y - hh, 2, hh);
      ctx.fillStyle = "rgba(110,230,230," + (0.55 + f * 0.4) + ")"; ctx.beginPath(); ctx.ellipse(x + dx, y - hh, 5, 3.5, 0, Math.PI, TAU); ctx.fill();
    }
  }
  for (const b of level.benches) {
    const cx = b.tx * T + 16, y = (b.ty + 1) * T;
    ctx.fillStyle = "#394368"; ctx.fillRect(cx - 24, y - 14, 48, 8);
    ctx.fillStyle = "#2a3150"; ctx.fillRect(cx - 20, y - 6, 6, 6); ctx.fillRect(cx + 14, y - 6, 6, 6);
    ctx.fillRect(cx + 32, y - 58, 3, 58);
    ctx.fillStyle = "#cdeeff"; ctx.beginPath(); ctx.arc(cx + 33.5, y - 62, 5, 0, TAU); ctx.fill();
    const near = p && !p.dead && p.ground && Math.abs(cx - (p.x + p.w / 2)) < 44 && Math.abs(y - (p.y + p.h)) < 8;
    if (near && !p.rest) {
      ctx.fillStyle = "#ece8da"; ctx.font = "500 13px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("↑  отдохнуть", cx, y - 80);
    }
  }
  if (level.shrine && !p.hasDash) {
    const sx = level.shrine.tx * T + 16, sy = (level.shrine.ty + 1) * T;
    ctx.fillStyle = "#2b3556"; ctx.fillRect(sx - 15, sy - 10, 30, 10);
    const cy = sy - 34 + Math.sin(t * 2) * 4, w = Math.abs(Math.cos(t * 1.5)) * 10 + 3;
    ctx.fillStyle = "#7fe3ff"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx, cy - 16); ctx.lineTo(sx + w, cy); ctx.lineTo(sx, cy + 16); ctx.lineTo(sx - w, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (level.heart) {
    const hx = level.heart.tx * T + 16, hy = (level.heart.ty + 1) * T - 28, s = 1 + Math.sin(t * 4) * 0.08;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s); ctx.globalAlpha = G.bossDead ? 1 : 0.35;
    ctx.fillStyle = "#ff6a4d"; ctx.beginPath(); ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-20, -2, -12, -18, 0, -8); ctx.bezierCurveTo(12, -18, 20, -2, 0, 12); ctx.fill(); ctx.restore();
  }
  level.chests.forEach(drawChest);
  for (const g of G.pickups) {
    const by = g.still ? Math.sin(t * 3 + g.x) * 2 : 0;
    ctx.fillStyle = "#f0c85a"; ctx.beginPath(); ctx.moveTo(g.x, g.y - 6 + by); ctx.lineTo(g.x + 5, g.y + by); ctx.lineTo(g.x, g.y + 6 + by); ctx.lineTo(g.x - 5, g.y + by); ctx.fill();
    ctx.fillStyle = "#fff6d0"; ctx.fillRect(g.x - 1, g.y - 3 + by, 2, 3);
  }
}

// Мьёльнир: рукоять вниз от (0,0), голова сверху
function drawHammer(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  ctx.fillStyle = "#6b4a32"; ctx.fillRect(-2.5, -4, 5, 34);
  ctx.fillStyle = "#3d2b1d"; for (let i = 0; i < 4; i++) ctx.fillRect(-2.5, 6 + i * 6, 5, 1.5);
  ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 33, 3.5, 0, TAU); ctx.stroke();
  ctx.fillStyle = "#aeb8cf"; ctx.fillRect(-13, -18, 26, 15);
  ctx.fillStyle = "#7d89a6"; ctx.fillRect(-13, -8, 26, 5);
  ctx.fillStyle = "#dbe3f5"; ctx.fillRect(-13, -18, 26, 3);
  ctx.strokeStyle = "#4a5470"; ctx.lineWidth = 1.2; ctx.strokeRect(-13, -18, 26, 15);
  ctx.fillStyle = "#4a5470"; ctx.fillRect(-8, -13, 2, 5); ctx.fillRect(-3, -14, 2, 6); ctx.fillRect(2, -13, 2, 5); ctx.fillRect(7, -14, 2, 6);
  ctx.restore();
}

// оружие в руке героя (координаты уже сдвинуты к ногам и отражены по направлению)
function drawHeld(w) {
  if (w === "hammer") { drawHammer(10, -13, 0.5, 0.65); return; }
  ctx.lineCap = "round";
  if (w === "spear") {
    ctx.strokeStyle = "#b08d5a"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(24, -36); ctx.stroke();
    ctx.fillStyle = "#dfe6f5"; ctx.beginPath(); ctx.moveTo(28, -42); ctx.lineTo(26.5, -34.3); ctx.lineTo(21.5, -37.7); ctx.fill();
  } else if (w === "scythe") {
    ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(20, -34); ctx.stroke();
    ctx.strokeStyle = "#cdbfff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, -34); ctx.quadraticCurveTo(35, -40, 34, -23); ctx.stroke();
  } else if (w === "dagger") {
    ctx.strokeStyle = "#cfe9d4"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(16, -18); ctx.moveTo(-8, -9); ctx.lineTo(-15, -17); ctx.stroke();
  } else if (w === "axe") {
    ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(20, -32); ctx.stroke();
    ctx.fillStyle = "#cdd5e6"; ctx.beginPath(); ctx.moveTo(18, -36); ctx.lineTo(32, -38); ctx.lineTo(28, -26); ctx.lineTo(20, -28); ctx.closePath(); ctx.fill();
  } else {
    const fl = w === "flame", li = w === "light";
    ctx.strokeStyle = fl ? "#ffb070" : (li ? "#fff2a8" : "#d7d9e6"); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(19, -23); ctx.stroke();
    if (fl) { ctx.fillStyle = "rgba(255,150,70," + (0.6 + Math.sin(G.t * 12) * 0.3) + ")"; ctx.beginPath(); ctx.arc(19, -24, 3.2, 0, TAU); ctx.fill(); }
  }
}

function drawChest(c, i) {
  const x = c.tx * T + 16, y = (c.ty + 1) * T, open = G.chestOpen[i];
  ctx.fillStyle = open ? "#3a2a20" : "#6b4a32"; ctx.fillRect(x - 17, y - 14, 34, 14);
  ctx.fillStyle = "#8d97b8"; ctx.fillRect(x - 17, y - 14, 34, 2); ctx.fillRect(x - 17, y - 3, 34, 3);
  if (open) {
    ctx.save(); ctx.translate(x - 17, y - 14); ctx.rotate(-1.0); ctx.fillStyle = "#2b1f18"; ctx.fillRect(0, -10, 34, 10);
    ctx.fillStyle = "#8d97b8"; ctx.fillRect(0, -10, 34, 2); ctx.restore();
  } else {
    ctx.fillStyle = "#7a5538"; ctx.fillRect(x - 17, y - 24, 34, 10);
    ctx.fillStyle = "#8d97b8"; ctx.fillRect(x - 17, y - 24, 34, 2);
    ctx.fillStyle = "#f0c85a"; ctx.fillRect(x - 3, y - 18, 6, 7);
    if (Math.sin(G.t * 3 + c.tx) > 0.8) { ctx.fillStyle = "#fff6d0"; ctx.fillRect(x + 6, y - 28, 2, 2); }
  }
  const p = G.p;
  if (!open && p && !p.dead && overlap(p, chestRect(c, 26))) {
    ctx.fillStyle = "#ece8da"; ctx.font = "500 13px Inter, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("↑ или удар — открыть", x, y - 42);
  }
}

function drawBolts() {
  for (const b of G.bolts) {
    const cy = b.y + 11;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([b.x + i * b.w / 6, cy + (i === 0 || i === 6 ? 0 : (i % 2 ? -1 : 1) * (6 + Math.random() * 4))]);
    for (const [col, lw] of [["rgba(127,227,255,.35)", 9], ["rgba(205,245,255,.95)", 3]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPlayer(p) {
  if (p.armor) {
    if (p.suit > 0) { p.armor = false; drawPlayer(p); p.armor = true; }   // под деталями виден сам герой
    drawArmor(p); return;
  }
  const cx = p.x + p.w / 2, by = p.y + p.h;
  if (p.shield > 0 && (p.shield > 0.7 || Math.floor(G.t * 14) % 2 === 0)) {
    ctx.fillStyle = "rgba(191,243,255,.16)"; ctx.strokeStyle = "rgba(191,243,255,.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, p.y + 17, 30 + Math.sin(G.t * 8) * 1.5, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.save();
  if (p.inv > 0 && !p.dead && Math.floor(G.t * 20) % 2 === 0) ctx.globalAlpha = 0.4;
  ctx.translate(cx, by); ctx.scale(p.face, 1);
  const moving = Math.abs(p.vx) > 30 && p.ground, bob = moving ? Math.sin(p.anim * 18) * 1.2 : 0;
  ctx.fillStyle = "#1b2140"; ctx.strokeStyle = "#97a3d1"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-9, -18 + bob); ctx.lineTo(9, -18 + bob); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  drawHeld(p.weapon);
  ctx.fillStyle = "#ece8da"; ctx.beginPath(); ctx.ellipse(0, -26 + bob, 10.5, 9.5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#ece8da"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -33 + bob); ctx.quadraticCurveTo(-9, -42 + bob, -14, -45 + bob);
  ctx.moveTo(6, -33 + bob); ctx.quadraticCurveTo(9, -42 + bob, 14, -45 + bob); ctx.stroke();
  ctx.fillStyle = "#0a0d18";
  ctx.beginPath(); ctx.ellipse(-3.5, -26 + bob, 2, 3.6, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, -26 + bob, 2, 3.6, 0, 0, TAU); ctx.fill();
  ctx.restore();
  if (p.att > 0) {
    const a = 1 - p.att / (p.attMax || 0.18), hm = p.weapon === "hammer", W = WEAPONS[p.weapon] || WEAPONS.nail;
    ctx.save(); ctx.translate(cx, p.y + p.h * 0.5);
    if (p.attDir === "up") ctx.rotate(-Math.PI / 2); else if (p.attDir === "down") ctx.rotate(Math.PI / 2); else ctx.scale(p.face, 1);
    ctx.strokeStyle = "rgba(" + W.col + "," + (0.95 - a * 0.7) + ")";
    ctx.lineWidth = W.lw * (1 - a) + 2; ctx.lineCap = "round";
    ctx.beginPath();
    if (p.weapon === "spear") {
      const len = W.side.w * (0.35 + 0.65 * Math.sin(Math.min(1, a * 1.4) * Math.PI / 2)); ctx.moveTo(8, 2); ctx.lineTo(8 + len, 2);
    } else ctx.arc(-6, 0, W.r + a * 12, -0.95, 0.95);
    ctx.stroke();
    if (hm) {
      ctx.save(); ctx.translate(6, 2); ctx.rotate(-1.15 + a * 2.3); ctx.rotate(Math.PI / 2); drawHammer(0, -32, 1.05, 0); ctx.restore();
    }
    ctx.restore();
  }
  if (p.heal > 0) {
    ctx.strokeStyle = "rgba(127,227,255," + (0.3 + p.heal * 0.6) + ")"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, p.y + 18, 26 + p.heal * 8, 0, TAU); ctx.stroke();
  }
}

function drawEnemy(e) {
  const cx = e.x + e.w / 2, by = e.y + e.h, fl = e.flash > 0;
  if (e.type === "crawler") {
    ctx.fillStyle = fl ? "#fff" : "#2a2030"; ctx.strokeStyle = "#8b6682"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, by - 2, 14, 12, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    for (let i = -1; i <= 1; i++) { const w = Math.sin(G.t * 10 + i * 2) * 2; ctx.moveTo(cx + i * 8, by - 2); ctx.lineTo(cx + i * 8 + w, by + 1); }
    ctx.stroke();
    ctx.fillStyle = "#ff7a45"; ctx.fillRect(cx + e.dir * 6 - 1.5, by - 13, 3, 3); ctx.fillRect(cx + e.dir * 11 - 1.5, by - 11, 3, 3);
  } else if (e.type === "flyer") {
    const cy = e.y + e.h / 2, fw = Math.sin(G.t * 28) * 7;
    ctx.fillStyle = fl ? "#fff" : "#16303f"; ctx.strokeStyle = "#5fb4c9"; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 6, cy); ctx.lineTo(cx + s * 22, cy - 8 + fw); ctx.lineTo(cx + s * 16, cy + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff7a45"; ctx.beginPath(); ctx.arc(cx + e.dir * 3, cy - 1, 3, 0, TAU); ctx.fill();
  } else drawBoss(e);
}

function drawBoss(e) {
  const f = e.face || 1, tel = e.state === "tcharge" || e.state === "tjump", fl = e.flash > 0;
  const cx = e.x + e.w / 2 + (tel ? (Math.random() - 0.5) * 4 : 0), by = e.y + e.h;
  const body = fl ? "#fff" : "#1c1830", edge = tel ? "#ff7a45" : "#7a63a0";
  ctx.lineWidth = 2; ctx.strokeStyle = edge; ctx.fillStyle = body;
  ctx.fillRect(cx - 22, by - 14, 16, 14); ctx.fillRect(cx + 6, by - 14, 16, 14); ctx.strokeRect(cx - 22, by - 14, 16, 14); ctx.strokeRect(cx + 6, by - 14, 16, 14);
  ctx.beginPath(); ctx.moveTo(cx - 32, by - 16); ctx.lineTo(cx - 24, by - 54); ctx.lineTo(cx + 24, by - 54); ctx.lineTo(cx + 32, by - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(cx + f * 30 - 8, by - 42, 16, 22); ctx.strokeRect(cx + f * 30 - 8, by - 42, 16, 22);
  ctx.beginPath(); ctx.arc(cx + f * 3, by - 62, 15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = fl ? "#fff" : "#cfc6b0"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx + f * 3 - 9, by - 73); ctx.quadraticCurveTo(cx - 20, by - 86, cx - 24, by - 94);
  ctx.moveTo(cx + f * 3 + 9, by - 73); ctx.quadraticCurveTo(cx + 20, by - 86, cx + 24, by - 94); ctx.stroke();
  ctx.fillStyle = tel ? "#ffd0a0" : "#ff7a45";
  ctx.fillRect(cx + f * 3 - 9, by - 65, 7, 3); ctx.fillRect(cx + f * 3 + 2, by - 65, 7, 3);
}

function drawShocks() {
  for (const s of G.shocks) {
    ctx.fillStyle = "rgba(170,182,224,.85)";
    ctx.beginPath(); ctx.moveTo(s.x, s.y + s.h); ctx.lineTo(s.x + s.w * 0.5, s.y); ctx.lineTo(s.x + s.w, s.y + s.h); ctx.fill();
  }
}
function drawParticles() {
  for (const q of G.parts) {
    ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.c;
    if (q.s > 6) { ctx.beginPath(); ctx.arc(q.x, q.y, q.s * 0.5, 0, TAU); ctx.fill(); } else ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
  }
  ctx.globalAlpha = 1;
}

function drawLight(ox, oy) {
  lx.globalCompositeOperation = "source-over"; lx.fillStyle = THEMES[G.lvl || 0].dark || "rgba(2,4,9,.9)"; lx.fillRect(0, 0, VW, VH);
  lx.globalCompositeOperation = "destination-out";
  const hole = (x, y, r, a) => {
    x -= ox; y -= oy; if (x < -r || x > VW + r || y < -r || y > VH + r) return;
    lx.globalAlpha = Math.max(0, Math.min(1, a)); lx.drawImage(glow, x - r, y - r, r * 2, r * 2); lx.globalAlpha = 1;
  };
  const p = G.p;
  if (p) hole(p.x + p.w / 2, p.y + 16, p.dead ? 120 : 320, 1);
  for (const g of level.glows) hole(g.tx * T + 16, (g.ty + 1) * T - 10, 120, 0.65);
  for (const b of level.benches) hole(b.tx * T + 48, (b.ty + 1) * T - 60, 230, 0.95);
  if (level.shrine && p && !p.hasDash) hole(level.shrine.tx * T + 16, level.shrine.ty * T - 10, 210, 1);
  if (level.heart) hole(level.heart.tx * T + 16, level.heart.ty * T, 160, G.bossDead ? 0.9 : 0.3);
  for (const e of G.enemies) if (e.type === "boss" && e.state !== "wait") hole(e.x + 32, e.y + 20, 240, 0.55);
  for (const s of G.shocks) hole(s.x + 13, s.y + 10, 90, 0.7);
  for (const b of G.bolts) hole(b.x + b.w / 2, b.y + 11, 120, 0.9);
  for (const s of G.shots) hole(s.x + s.w / 2, s.y + s.h / 2, s.missile ? 90 : 70, 0.8);
  for (const b of G.beams) hole((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 320, 0.7 * b.life / b.max);
  for (const r of G.rings) hole(r.x, r.y, r.r * 1.3, 0.8 * r.life / r.max);
  if (p && p.armor) hole(p.x + p.w / 2, p.y + 16, 460, 1);
  level.chests.forEach((c, i) => { if (!G.chestOpen[i]) hole(c.tx * T + 16, (c.ty + 1) * T - 14, 100, 0.8); });
  for (const q of G.parts) if (q.s > 6) hole(q.x, q.y, 70, 0.4);
  ctx.drawImage(lc, 0, 0, VW, VH);
}
