"use strict";
function drawMask(x, y, s, filled) {
  ctx.beginPath(); ctx.moveTo(x + s * 0.5, y);
  ctx.bezierCurveTo(x + s * 1.1, y, x + s * 1.05, y + s * 0.8, x + s * 0.5, y + s * 1.1);
  ctx.bezierCurveTo(x - s * 0.05, y + s * 0.8, x - s * 0.1, y, x + s * 0.5, y);
  if (filled) { ctx.fillStyle = "#ece8da"; ctx.fill(); ctx.fillStyle = "#0a0d18"; ctx.fillRect(x + s * 0.22, y + s * 0.38, s * 0.14, s * 0.26); ctx.fillRect(x + s * 0.64, y + s * 0.38, s * 0.14, s * 0.26); }
  else { ctx.strokeStyle = "#4b5578"; ctx.lineWidth = 2; ctx.stroke(); }
}

function drawHUD() {
  const p = G.p; if (!p) return;
  const r = 24, ox = 46, oy = 48;
  G.soulShow += (p.soul - G.soulShow) * 0.15;
  ctx.fillStyle = "rgba(5,8,16,.7)"; ctx.beginPath(); ctx.arc(ox, oy, r + 3, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU); ctx.clip();
  const fh = 2 * r * G.soulShow / 99;
  ctx.fillStyle = "rgba(127,227,255,.9)"; ctx.fillRect(ox - r, oy + r - fh, 2 * r, fh);
  ctx.restore();
  ctx.strokeStyle = p.soul >= 33 ? "#bff3ff" : "#5b6794"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU); ctx.stroke();
  ctx.font = "600 11px Inter, sans-serif"; ctx.textAlign = "center";
  [["spark", "V"], ["nova", "B"], ["shield", "N"]].filter(k => p.has[k[0]]).forEach((k, i, arr) => {
    ctx.fillStyle = p.soul >= 33 ? "#bff3ff" : "#4b5578";
    ctx.fillText(k[1], ox + (i - (arr.length - 1) / 2) * 16, oy + r + 17);
  });
  for (let i = 0; i < p.maxhp; i++) drawMask(88 + i * 30, 28, 22, i < p.hp);
  ctx.fillStyle = "#f0c85a"; ctx.beginPath(); ctx.moveTo(98, 66); ctx.lineTo(104, 73); ctx.lineTo(98, 80); ctx.lineTo(92, 73); ctx.fill();
  ctx.fillStyle = "#ece8da"; ctx.font = "600 16px Cinzel, Georgia, serif"; ctx.textAlign = "left"; ctx.fillText(String(p.geo), 112, 79);
  const boss = G.enemies.find(e => e.type === "boss");
  if (boss && G.bossActive && !boss.dead) {
    const w = 420, x = (VW - w) / 2, y = VH - 44;
    ctx.fillStyle = "rgba(5,8,16,.75)"; ctx.fillRect(x - 4, y - 4, w + 8, 14);
    ctx.fillStyle = "#ff7a45"; ctx.fillRect(x, y, w * Math.max(0, boss.hp) / boss.maxhp, 6);
    ctx.fillStyle = "#ece8da"; ctx.font = "600 14px Cinzel, Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("СТРАЖ ЭХА", VW / 2, y - 10);
  }
  if (G.toast) {
    const a = Math.min(1, G.toast.t * 2, (G.toast.max - G.toast.t) * 3 + 0.2);
    ctx.globalAlpha = a; ctx.fillStyle = "rgba(5,8,16,.75)";
    ctx.font = "500 16px Inter, sans-serif"; ctx.textAlign = "center";
    const w = ctx.measureText(G.toast.msg).width + 36;
    ctx.fillRect(VW / 2 - w / 2, 96, w, 36);
    ctx.fillStyle = "#ece8da"; ctx.fillText(G.toast.msg, VW / 2, 120); ctx.globalAlpha = 1;
  }
}

function bigText(txt, y, size, color) {
  ctx.textAlign = "center"; ctx.fillStyle = color || "#ece8da";
  ctx.font = "700 " + size + "px Cinzel, Georgia, serif";
  if ("letterSpacing" in ctx) ctx.letterSpacing = Math.round(size * 0.12) + "px";
  ctx.fillText(txt, VW / 2 + (("letterSpacing" in ctx) ? size * 0.06 : 0), y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
}
function smallText(txt, y, size, color) {
  ctx.textAlign = "center"; ctx.fillStyle = color || "#8d97b8"; ctx.font = "400 " + size + "px Inter, sans-serif"; ctx.fillText(txt, VW / 2, y);
}

function drawOverlays() {
  if (G.state === "title") {
    ctx.fillStyle = "rgba(3,5,10,.72)"; ctx.fillRect(0, 0, VW, VH);
    bigText("ЭХО ГЛУБИН", 232, 64);
    smallText("Спустись вглубь. Найди рывок. Разбуди стража.", 276, 18, "#a9b3d4");
    if (Math.floor(G.t * 1.6) % 2 === 0) smallText(TM ? "Коснись экрана, чтобы начать" : "Enter, пробел или касание — начать", 350, 16, "#7fe3ff");
    smallText(TM ? "Кнопки управления лежат поверх экрана" : "← → ходьба · Пробел прыжок · X удар · Shift рывок · V/B умения · I инвентарь", 400, 13);
  }
  if (G.state === "dying") {
    const a = Math.min(1, G.deathT / 1.3);
    ctx.fillStyle = "rgba(2,3,7," + a * 0.95 + ")"; ctx.fillRect(0, 0, VW, VH);
    if (G.deathT > 1.0) { ctx.globalAlpha = Math.min(1, (G.deathT - 1.0) * 1.5); bigText("ТЫ ПАЛ", VH / 2 + 12, 48, "#ece8da"); ctx.globalAlpha = 1; }
  }
  if (G.state === "win") {
    const a = Math.min(1, G.winT / 1.5);
    ctx.fillStyle = "rgba(3,5,10," + a * 0.88 + ")"; ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = a;
    const m = Math.floor(G.time / 60), s = Math.floor(G.time % 60);
    const last = G.lvl >= MAPS.length - 1;
    bigText(last ? "ВСЕ УРОВНИ ПРОЙДЕНЫ" : "УРОВЕНЬ " + (G.lvl + 1) + " ПРОЙДЕН", 230, 40, "#ff9a66");
    smallText(last ? "Эхо снова слышно во всех залах." : "Дальше: " + THEMES[G.lvl + 1].name, 276, 18, "#a9b3d4");
    smallText("Время: " + m + ":" + String(s).padStart(2, "0") + "  ·  Геокристаллов: " + G.p.geo, 330, 16, "#ece8da");
    if (G.winT > 1.5) smallText(TM ? last ? "Коснись экрана, чтобы сыграть ещё" : "Коснись экрана, чтобы идти дальше" : last ? "Enter или касание — сыграть ещё" : "Enter или касание — дальше", 390, 15, "#7fe3ff");
    ctx.globalAlpha = 1;
  }
  if (G.fade > 0) { ctx.fillStyle = "rgba(2,3,7," + G.fade + ")"; ctx.fillRect(0, 0, VW, VH); }
  if (G.flash > 0) { ctx.fillStyle = "rgba(200,240,255," + Math.min(0.5, G.flash * 0.5) + ")"; ctx.fillRect(0, 0, VW, VH); }
}

function render() {
  ctx.setTransform(cv.width / VW, 0, 0, cv.height / VH, 0, 0);
  const sh = G.shake, ox = Math.round(G.cam.x + (Math.random() - 0.5) * sh), oy = Math.round(G.cam.y + (Math.random() - 0.5) * sh);
  drawBackground(ox, oy);
  ctx.save(); ctx.translate(-ox, -oy);
  drawTiles(ox, oy); drawProps(ox, oy);
  for (const e of G.enemies) if (!e.dead) drawEnemy(e);
  drawShocks(); drawBolts(); drawShots(); drawEffects();
  if (G.p && !(G.p.dead && G.deathT > 0.2)) drawPlayer(G.p);
  drawParticles();
  ctx.restore();
  drawLight(ox, oy);
  if (G.state !== "title") { drawHUD(); drawArmorHud(); }
  if (G.state === "play" && !G.inv.open) drawInvButton();
  if (G.state === "play" && G.inv.open) drawInventory();
  drawOverlays();
}

function initWorld() {
  G.p = newPlayer(); G.respawn = { tx: level.start.tx, ty: level.start.ty };
  placeAt(G.p, G.respawn.tx, G.respawn.ty); resetEnemies();
  G.cam.x = 0; G.cam.y = Math.max(0, Math.min(WH * T - VH, G.p.y - VH / 2));
}
initWorld();

let lastT = performance.now(), acc = 0, lastDraw = 0;
function frame(now) {
  acc += Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const portrait = TM && innerHeight > innerWidth;       // на телефоне в вертикальном положении игра на паузе
  if (Math.abs(acc - 1 / 60) < .003) acc = 1 / 60;
  const drawNow = now - lastDraw > 12; if (drawNow) lastDraw = now;
  while (acc >= 1 / 60) { if (!portrait && !G.panel) step(1 / 60); acc -= 1 / 60; }
  if (drawNow) render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__G = G;
const invBtn = document.getElementById("invBtn");
if (invBtn) invBtn.addEventListener("click", () => { initAudio(); toggleInv(); });
