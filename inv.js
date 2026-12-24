"use strict";
// ---------- инвентарь: сетка 6 x 3 ----------
const INV = { x: 60, y: 14, w: 840, h: 512 }, INV_COLS = 7, INV_SLOT = 100, INV_PITCH = 112;
const INV_ORDER = ["nail", "hammer", "spear", "scythe", "flame", "dagger", "axe", "light", "voidedge", "glaive", "claws",
  "dash", "doublejump", "wall", "magnet", "vamp", "spark", "nova", "shield", "geo"];
const INV_SKILLS = { doublejump: 1, wall: 1, magnet: 1, vamp: 1, spark: 1, nova: 1, shield: 1 };

function invSlot(i) {
  return { x: INV.x + 40 + (i % INV_COLS) * INV_PITCH, y: INV.y + 64 + Math.floor(i / INV_COLS) * 112, w: INV_SLOT, h: 84 };
}
function invItems() {
  const p = G.p;
  return INV_ORDER.map(id => {
    if (WEAPONS[id]) {
      const W = WEAPONS[id], own = !!p.owned[id];
      return { id, name: own ? W.name : "???", eq: own, have: own, desc: own ? W.desc : "Ещё не найдено. " + (W.hint || "") };
    }
    if (id === "dash") return { id, name: p.hasDash ? "Теневой рывок" : "???", eq: false, have: p.hasDash,
      desc: p.hasDash ? "Shift или C. Короткий рывок, который разбивает треснувшие стены." : "Ещё не найдено. Ждёт высоко в шахте." };
    if (id === "geo") return { id, name: "Геокристаллы", eq: false, have: true, desc: "Осколки павших врагов. Собрано: " + p.geo + "." };
    const L = LOOT[id], own = !!p.has[L.key];
    return { id, name: own ? L.name : "???", eq: false, have: own, desc: own ? L.desc : "Ещё не найдено. " + L.hint };
  });
}
function toggleInv(open) {
  if (!G.p || G.state !== "play" || G.p.dead) return;
  if (open === undefined) open = !G.inv.open;
  G.inv.open = open;
  if (open) G.inv.sel = Math.max(0, INV_ORDER.indexOf(G.p.weapon));
}
function equipItem(i) {
  const it = invItems()[i];
  if (it && it.eq) { G.p.weapon = it.id; sfx("heal"); }
}
function invInput(pr) {
  const n = INV_ORDER.length, inv = G.inv;
  if (pr.inv) { inv.open = false; return; }
  if (pr.left) inv.sel = (inv.sel + n - 1) % n;
  if (pr.right) inv.sel = (inv.sel + 1) % n;
  if (pr.up && inv.sel >= INV_COLS) inv.sel -= INV_COLS;
  if (pr.down && inv.sel + INV_COLS < n) inv.sel += INV_COLS;
  if (pr.jump || pr.attack || pr.start) equipItem(inv.sel);
}
function invClick(x, y) {
  if (!G.inv.open) {
    if (x >= VW - 66 && x <= VW - 8 && y >= 6 && y <= 64) { toggleInv(true); return true; }
    return false;
  }
  if (x > INV.x + INV.w - 80 && x < INV.x + INV.w && y > INV.y && y < INV.y + 64) { G.inv.open = false; return true; }
  for (let i = 0; i < INV_ORDER.length; i++) {
    const s = invSlot(i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) { G.inv.sel = i; equipItem(i); return true; }
  }
  if (x < INV.x || x > INV.x + INV.w || y < INV.y || y > INV.y + INV.h) G.inv.open = false;
  return true;
}

function wrapText(txt, x, y, maxW, lh) {
  let line = "";
  for (const w of txt.split(" ")) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = t;
  }
  ctx.fillText(line, x, y);
}

function drawInvIcon(id, cx, cy, have) {
  ctx.save(); ctx.globalAlpha = have ? 1 : 0.3; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const line = (x1, y1, x2, y2, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx + x1, cy + y1); ctx.lineTo(cx + x2, cy + y2); ctx.stroke(); };
  if (id === "nail" || id === "flame" || id === "light") {
    const col = id === "flame" ? "#ffb070" : id === "light" ? "#fff2a8" : "#d7d9e6";
    line(-22, 24, 20, -24, 5, col); line(-17, 6, -3, 17, 4, "#8d97b8");
    if (id === "flame") { ctx.fillStyle = "rgba(255,150,70,.9)"; ctx.beginPath(); ctx.arc(cx + 21, cy - 26, 6, 0, TAU); ctx.fill(); }
    if (id === "light") { ctx.fillStyle = "rgba(255,245,170,.5)"; ctx.beginPath(); ctx.arc(cx + 21, cy - 26, 8, 0, TAU); ctx.fill(); }
  } else if (id === "hammer") drawHammer(cx + 4, cy - 4, 1.2, 0.55);
  else if (id === "spear") {
    line(-22, 26, 16, -22, 4, "#b08d5a");
    ctx.fillStyle = "#dfe6f5"; ctx.beginPath(); ctx.moveTo(cx + 26, cy - 34); ctx.lineTo(cx + 22, cy - 18); ctx.lineTo(cx + 10, cy - 28); ctx.fill();
  } else if (id === "scythe") {
    line(-16, 28, 6, -22, 4, "#8a6a4a");
    ctx.strokeStyle = "#cdbfff"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + 6, cy - 22); ctx.quadraticCurveTo(cx + 34, cy - 28, cx + 30, cy - 4); ctx.stroke();
  } else if (id === "dagger") {
    line(-18, 22, 2, -6, 4, "#cfe9d4"); line(2, 24, 22, -4, 4, "#cfe9d4"); line(-24, 18, -10, 28, 3, "#8d97b8"); line(-2, 28, 14, 30, 3, "#8d97b8");
  } else if (id === "axe") {
    line(-14, 28, 10, -20, 4, "#8a6a4a");
    ctx.fillStyle = "#cdd5e6"; ctx.beginPath(); ctx.moveTo(cx + 6, cy - 26); ctx.lineTo(cx + 30, cy - 28); ctx.lineTo(cx + 24, cy - 6); ctx.lineTo(cx + 10, cy - 12); ctx.closePath(); ctx.fill();
  } else if (id === "dash") {
    ctx.fillStyle = have ? "#7fe3ff" : "#4b5578"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, cy - 28); ctx.lineTo(cx + 15, cy); ctx.lineTo(cx, cy + 28); ctx.lineTo(cx - 15, cy); ctx.closePath(); ctx.fill(); if (have) ctx.stroke();
  } else if (id === "doublejump") {
    ctx.fillStyle = "#9fb4d8"; ctx.beginPath(); ctx.moveTo(cx - 24, cy + 16);
    ctx.quadraticCurveTo(cx - 10, cy - 28, cx + 26, cy - 22); ctx.quadraticCurveTo(cx + 4, cy - 6, cx + 16, cy + 12);
    ctx.quadraticCurveTo(cx - 2, cy + 6, cx - 24, cy + 16); ctx.fill();
  } else if (id === "wall") {
    for (let i = -1; i <= 1; i++) line(i * 11 - 6, 22, i * 11 + 6, -24, 4, "#cfd8ee");
    line(-24, 26, 24, 26, 3, "#8d97b8");
  } else if (id === "magnet") {
    ctx.strokeStyle = "#e86a6a"; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy + 2, 20, Math.PI, 0); ctx.stroke();
    line(-20, 2, -20, 22, 9, "#e86a6a"); line(20, 2, 20, 22, 9, "#e86a6a"); line(-20, 20, -20, 26, 9, "#dfe6f5"); line(20, 20, 20, 26, 9, "#dfe6f5");
  } else if (id === "vamp") {
    ctx.fillStyle = "#f4efe0"; ctx.beginPath(); ctx.moveTo(cx - 12, cy - 26); ctx.quadraticCurveTo(cx + 18, cy - 8, cx + 6, cy + 28); ctx.quadraticCurveTo(cx - 6, cy + 4, cx - 12, cy - 26); ctx.fill();
    ctx.fillStyle = "#e0506a"; ctx.beginPath(); ctx.arc(cx + 8, cy + 24, 3.5, 0, TAU); ctx.fill();
  } else if (id === "spark") {
    ctx.fillStyle = "#bff3ff"; ctx.beginPath(); ctx.moveTo(cx + 8, cy - 32); ctx.lineTo(cx - 14, cy + 2); ctx.lineTo(cx - 2, cy + 2);
    ctx.lineTo(cx - 8, cy + 32); ctx.lineTo(cx + 16, cy - 8); ctx.lineTo(cx + 3, cy - 8); ctx.closePath(); ctx.fill();
  } else if (id === "nova") {
    for (const r of [10, 20, 30]) { ctx.strokeStyle = "rgba(191,243,255," + (1.1 - r / 34) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill();
  } else if (id === "shield") {
    ctx.fillStyle = "rgba(191,243,255,.3)"; ctx.strokeStyle = "#bff3ff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx + 24, cy - 20); ctx.quadraticCurveTo(cx + 24, cy + 18, cx, cy + 32); ctx.quadraticCurveTo(cx - 24, cy + 18, cx - 24, cy - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = "#f0c85a"; ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 18, cy); ctx.lineTo(cx, cy + 26); ctx.lineTo(cx - 18, cy); ctx.fill();
    ctx.fillStyle = "#fff6d0"; ctx.fillRect(cx - 3, cy - 12, 5, 10);
  }
  ctx.restore();
}

function drawInventory() {
  const it = invItems(), sel = G.inv.sel, p = G.p;
  ctx.fillStyle = "rgba(3,5,10,.84)"; ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = "rgba(10,14,28,.98)"; ctx.fillRect(INV.x, INV.y, INV.w, INV.h);
  ctx.strokeStyle = "#2b3556"; ctx.lineWidth = 2; ctx.strokeRect(INV.x, INV.y, INV.w, INV.h);
  ctx.textAlign = "left"; ctx.fillStyle = "#ece8da"; ctx.font = "700 22px Cinzel, Georgia, serif";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
  ctx.fillText("ИНВЕНТАРЬ", INV.x + 40, INV.y + 46);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.fillStyle = "#8d97b8";
  ctx.textAlign = "center"; ctx.font = "500 22px Inter, sans-serif"; ctx.fillText("✕", INV.x + INV.w - 40, INV.y + 44);
  for (let i = 0; i < it.length; i++) {
    const s = invSlot(i), on = i === sel;
    ctx.fillStyle = on ? "#1a2240" : "#121830"; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = on ? "#7fe3ff" : "#2b3556"; ctx.lineWidth = on ? 2.5 : 1.5; ctx.strokeRect(s.x, s.y, s.w, s.h);
    drawInvIcon(it[i].id, s.x + s.w / 2, s.y + s.h / 2 - 2, it[i].have);
    if (it[i].eq && p.weapon === it[i].id) {
      ctx.fillStyle = "#7fe3ff"; ctx.fillRect(s.x, s.y + s.h - 18, s.w, 18);
      ctx.fillStyle = "#06101a"; ctx.font = "600 11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("В РУКЕ", s.x + s.w / 2, s.y + s.h - 5);
    }
    ctx.fillStyle = on ? "#ece8da" : "#8d97b8"; ctx.font = "500 12px Inter, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(it[i].name, s.x + s.w / 2, s.y + s.h + 17);
  }
  ctx.textAlign = "left"; ctx.fillStyle = "#ece8da"; ctx.font = "700 18px Cinzel, Georgia, serif"; ctx.fillText(it[sel].name, INV.x + 40, INV.y + 412);
  ctx.fillStyle = "#a9b3d4"; ctx.font = "400 14px Inter, sans-serif"; wrapText(it[sel].desc, INV.x + 40, INV.y + 438, INV.w - 80, 20);
  smallText(it[sel].eq ? "Стрелки — выбор · Enter, Z, X или касание — взять в руку · I или Esc — закрыть" : "Стрелки — выбор · I или Esc — закрыть", INV.y + INV.h - 10, 12);
}

function drawInvButton() {
  ctx.fillStyle = "rgba(5,8,16,.7)"; ctx.fillRect(VW - 62, 10, 48, 48);
  ctx.strokeStyle = "#2b3556"; ctx.lineWidth = 1.5; ctx.strokeRect(VW - 62, 10, 48, 48);
  drawHammer(VW - 38, 24, 0.55, 0.55);
  ctx.fillStyle = "#8d97b8"; ctx.font = "500 10px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("I", VW - 38, 53);
}
