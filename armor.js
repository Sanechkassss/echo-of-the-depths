"use strict";
// ---------- Экзоброня (секретный режим, включается кодом на клавиатуре) ----------
const SUIT_TIME = 1.4;                    // сколько секунд броня собирается на герое
function toggleArmor(form = "exo") {
  const p = G.p;
  if (!p || G.state !== "play" || p.dead) return;
  p.armor = !(p.armor && p.form === form); p.form = form;
  if (p.armor) {
    G.inv.open = false;
    p.hp = p.maxhp; p.hasDash = true; p.soul = 99; p.heal = 0; p.att = 0; p.dash = 0; p.rest = false; p.hurtStun = 0; p.inv = 0;
    p.vx = p.vy = 0; p.suit = SUIT_TIME; p.fireCd = p.beamCd = p.novaCd = p.missCd = 0;
    G.flash = 0.9; G.shake = 12; sfx("boss");
    burst(p.x + 11, p.y + 17, 50, "#9fe9ff", 380, .9, 0);
    toast(form === "pony" ? "Принцесса Кристаллина! Полёт и магия: «Удар» — искры, V — луч, B — волна, N — звёзды." : TM ? "Экзоброня запущена. Держи «Удар», чтобы стрелять." : "Экзоброня запущена. Стрелки — полёт, X — огонь, V — луч, B — волна, N — ракеты, Shift — таран.", 7);
  } else {
    p.boost = 0; p.suit = 0; p.vx = 0; p.vy = 0;
    toast(form === "pony" ? "Ты снова обычный герой." : "Броня снята.", 2.5);
  }
  syncPad();
}

function softHit(e, dmg, dir) {          // урон без остановки времени и тряски (для быстрой стрельбы)
  const hs = G.hitstop, sh = G.shake, fl = G.flash;
  damageEnemy(e, dmg, dir);
  G.hitstop = hs; G.shake = Math.max(sh, Math.min(G.shake, 4)); G.flash = fl;
}

function armorUpdate(p, dt, dirIn) {
  const upIn = !!input.down.up, downIn = !!input.down.down, pr = input.pressed;
  p.fireCd -= dt; p.beamCd -= dt; p.novaCd -= dt; p.missCd -= dt;
  p.boost = Math.max(0, p.boost - dt); p.muzzle = Math.max(0, (p.muzzle || 0) - dt);
  p.inv = 0; p.hurtStun = 0; p.soul = 99; p.hasDash = true;

  // сборка: герой стоит, пока части садятся на место
  if (p.suit > 0) {
    p.suit -= dt; p.vx = p.vy = 0;
    if (p.suit <= 0) { G.flash = 0.6; G.shake = 10; sfx("boss"); burst(p.x + 11, p.y + 17, 40, "#9fe9ff", 320, .7, 0); }
    return;
  }

  // прицел: куда нажаты стрелки, иначе вперёд
  let ax = dirIn, ay = upIn ? -1 : (downIn ? 1 : 0);
  if (!ax && !ay) ax = p.face;
  const L = Math.hypot(ax, ay); ax /= L; ay /= L; p.aimX = ax; p.aimY = ay;
  if (dirIn) p.face = dirIn;

  // полёт и таран
  if (pr.dash && p.boost <= 0 && p.dashCd <= 0) { p.boost = 0.22; p.dashCd = 0.45; sfx("dash"); G.shake = Math.max(G.shake, 4); }
  const SP = 340;
  if (p.boost > 0) {
    p.vx = p.face * 880; p.vy = (downIn ? 1 : upIn ? -1 : 0) * 300;
    G.parts.push({ x: p.x + 11, y: p.y + 17, vx: 0, vy: 0, life: .3, max: .3, c: "#9fe9ff", s: 12, g: 0 });
  } else {
    const up = upIn || input.down.jump;
    const tvx = dirIn * SP, tvy = up ? -SP : (downIn ? SP : Math.sin(p.anim * 4) * 16);
    p.vx += (tvx - p.vx) * Math.min(1, 9 * dt);
    p.vy += (tvy - p.vy) * Math.min(1, 9 * dt);
  }

  // стрельба: удерживай X
  if (input.down.attack && p.fireCd <= 0) {
    p.fireCd = 0.1; p.muzzle = 0.07;
    const cx = p.x + p.w / 2, cy = p.y + 14;
    G.shots.push({ x: cx + ax * 22 - 7, y: cy + ay * 22 - 7, w: 14, h: 14, vx: ax * 1000, vy: ay * 1000, life: 0.9, dmg: 25,
      col: p.form === "pony" ? "255,160,230" : "140,240,255", hit: new Set(), breaks: true, soft: true });
    sfx("slash");
  }
  if (pr.spell && p.beamCd <= 0) { p.beamCd = 0.7; fireBeam(p, ax, ay); }
  if (pr.nova && p.novaCd <= 0) { p.novaCd = 1.0; castNova(p, 300, 60); }
  if (pr.shield && p.missCd <= 0) { p.missCd = 1.2; launchMissiles(p); }

  // таран: враги, которых касается броня, получают урон
  const rb = { x: p.x - 8, y: p.y - 8, w: p.w + 16, h: p.h + 16 };
  for (const e of G.enemies) {
    if (e.dead || !overlap(rb, e)) continue;
    if (e.ramAt !== undefined && G.t - e.ramAt < 0.22) continue;
    e.ramAt = G.t; softHit(e, p.boost > 0 ? 30 : 15, p.vx >= 0 ? 1 : -1);
  }
  level.chests.forEach((c, i) => { if (!G.chestOpen[i] && overlap(p, chestRect(c, 12))) openChest(i); });

  const r = moveEntity(p, dt, true);
  p.ground = r.ground; p.flying = !r.ground;
  if (r.ceil && p.vy < 0) p.vy = 0;
  if (Math.random() < 0.7) G.parts.push({ x: p.x + 6 + Math.random() * 10, y: p.y + p.h, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 80,
    life: .3, max: .3, c: Math.random() < .5 ? "#9fe9ff" : "#ffd9a0", s: 2 + Math.random() * 3, g: 0 });
  worldTriggers(p);
}

function fireBeam(p, ax, ay) {
  const cx = p.x + p.w / 2, cy = p.y + 14, hit = new Set();
  let ex = cx, ey = cy;
  for (let d = 24; d < 1000; d += 10) {
    const px = cx + ax * d, py = cy + ay * d, tx = Math.floor(px / T), ty = Math.floor(py / T), t = tileAt(tx, ty);
    if (solidT(t)) {
      if (t === 3) { breakWall(tx, ty); ex = px; ey = py; continue; }
      break;
    }
    ex = px; ey = py;
    const box = { x: px - 20, y: py - 20, w: 40, h: 40 };
    for (const e of G.enemies) if (!e.dead && !hit.has(e) && overlap(box, e)) { hit.add(e); damageEnemy(e, 100, ax >= 0 ? 1 : -1); }
    level.chests.forEach((c, i) => { if (!G.chestOpen[i] && overlap(box, chestRect(c))) openChest(i); });
  }
  G.beams.push({ x1: cx + ax * 20, y1: cy + ay * 20, x2: ex, y2: ey, life: 0.35, max: 0.35 });
  burst(ex, ey, 18, "#bff3ff", 260, .5, 0);
  sfx("thunder"); G.shake = Math.max(G.shake, 8); G.flash = Math.max(G.flash, 0.15);
}

function launchMissiles(p) {
  const cx = p.x + p.w / 2, cy = p.y + 10;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.5 + (p.face > 0 ? 0.15 : -0.15);
    G.shots.push({ x: cx - 6, y: cy - 6, w: 12, h: 12, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, speed: 620, life: 2.6, dmg: 30,
      home: true, col: p.form === "pony" ? "255,230,110" : "255,190,110", hit: new Set(), breaks: true, soft: true, missile: true });
  }
  sfx("dash"); G.shake = Math.max(G.shake, 5);
}

function updateShots(dt) {
  for (const s of G.shots) {
    s.life -= dt;
    const sx = s.x + s.w / 2, sy = s.y + s.h / 2;
    if (s.home) {
      let best = null, bd = 1e9;
      for (const e of G.enemies) {
        if (e.dead || (e.type === "boss" && e.state === "wait")) continue;
        const d = Math.hypot(e.x + e.w / 2 - sx, e.y + e.h / 2 - sy);
        if (d < bd) { bd = d; best = e; }
      }
      if (best && bd < 900) {
        const k = s.speed / (bd || 1);
        s.vx += ((best.x + best.w / 2 - sx) * k - s.vx) * Math.min(1, 5 * dt);
        s.vy += ((best.y + best.h / 2 - sy) * k - s.vy) * Math.min(1, 5 * dt);
      }
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2, tx = Math.floor(cx / T), ty = Math.floor(cy / T), t = tileAt(tx, ty);
    if (solidT(t)) {
      if (t === 3 && s.breaks) breakWall(tx, ty);
      s.life = 0; burst(cx, cy, s.missile ? 12 : 5, "rgb(" + s.col + ")", 160, .3, 0);
      continue;
    }
    for (const e of G.enemies) {
      if (e.dead || s.hit.has(e) || !overlap(s, e)) continue;
      s.hit.add(e);
      if (s.soft) softHit(e, s.dmg, s.vx >= 0 ? 1 : -1); else damageEnemy(e, s.dmg, s.vx >= 0 ? 1 : -1);
      if (!s.pierce) { s.life = 0; burst(cx, cy, s.missile ? 16 : 6, "rgb(" + s.col + ")", s.missile ? 240 : 160, .35, 0); break; }
    }
    level.chests.forEach((c, i) => { if (!G.chestOpen[i] && overlap(s, chestRect(c, 6))) { openChest(i); s.life = 0; } });
    if (s.missile && Math.random() < 0.8) G.parts.push({ x: cx, y: cy, vx: 0, vy: 0, life: .35, max: .35, c: "#ffd9a0", s: 4, g: 0 });
  }
  G.shots = G.shots.filter(s => s.life > 0);
}

// ---------- рисование ----------
function drawShots() {
  for (const s of G.shots) {
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2, ang = Math.atan2(s.vy, s.vx);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    const rx = Math.max(s.w, s.h) * (s.pierce ? 0.9 : 0.8), ry = Math.min(s.w, s.h) * 0.6;
    ctx.fillStyle = "rgba(" + s.col + ",.3)"; ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.7, ry * 1.9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(" + s.col + ",.95)"; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(rx * 0.15, 0, rx * 0.55, ry * 0.45, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
function drawEffects() {
  for (const r of G.rings) {
    const k = 1 - r.life / r.max, rad = r.r * (0.15 + 0.85 * k);
    ctx.strokeStyle = "rgba(191,243,255," + (1 - k) + ")"; ctx.lineWidth = 3 + 10 * (1 - k);
    ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255," + (1 - k) * 0.7 + ")"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(r.x, r.y, rad * 0.94, 0, TAU); ctx.stroke();
  }
  for (const b of G.beams) {
    const a = b.life / b.max;
    ctx.lineCap = "round";
    for (const [w, col] of [[30, G.p.form === "pony" ? "rgba(255,120,220," : "rgba(127,227,255,"], [12, G.p.form === "pony" ? "rgba(255,200,240," : "rgba(200,245,255,"], [4, "rgba(255,255,255,"]]) {
      ctx.strokeStyle = col + a * (w > 20 ? 0.35 : 0.95) + ")"; ctx.lineWidth = w * (0.4 + 0.6 * a);
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
    }
  }
}

function drawArmor(p) {
  if (p.form === "pony") { drawPony(p); return; }
  const cx = p.x + p.w / 2, by = p.y + p.h, t = G.t, fly = p.flying || p.boost > 0;
  const pulse = 0.7 + Math.sin(t * 6) * 0.3;
  ctx.save(); ctx.translate(cx, by); ctx.scale(p.face, 1);
  // во время сборки каждая часть прилетает со своей стороны в свою очередь
  const done = p.suit > 0 ? 1 - p.suit / SUIT_TIME : 1;
  const part = (i, dx, dy, draw) => {
    const k = Math.min(1, (done - i * 0.14) / 0.28);
    if (k <= 0) return;
    const left = Math.pow(1 - k, 2);
    ctx.save(); ctx.translate(dx * left, dy * left); draw(); ctx.restore();
  };
  // свечение вокруг брони
  ctx.fillStyle = "rgba(127,227,255," + (0.08 + 0.05 * pulse) + ")"; ctx.beginPath(); ctx.arc(0, -22, 34, 0, TAU); ctx.fill();
  // пламя из подошв
  if (fly) {
    const fl = 10 + Math.random() * 10 + (p.boost > 0 ? 14 : 0);
    for (const x of [-6, 6]) {
      ctx.fillStyle = "rgba(255,190,110,.9)"; ctx.beginPath(); ctx.moveTo(x - 4, 0); ctx.lineTo(x, fl + 6); ctx.lineTo(x + 4, 0); ctx.fill();
      ctx.fillStyle = "rgba(190,245,255,.95)"; ctx.beginPath(); ctx.moveTo(x - 2, 0); ctx.lineTo(x, fl * 0.6); ctx.lineTo(x + 2, 0); ctx.fill();
    }
  }
  const steel = "#8e9bb8", dark = "#262e48", mid = "#3b466b", edge = "#cfe0ff";
  ctx.lineWidth = 1.2; ctx.strokeStyle = edge;
  part(0, 0, 90, () => {   // ноги
  ctx.fillStyle = mid; ctx.fillRect(-9, -14, 7, 14); ctx.fillRect(2, -14, 7, 14); ctx.strokeRect(-9, -14, 7, 14); ctx.strokeRect(2, -14, 7, 14);
  ctx.fillStyle = steel; ctx.fillRect(-10, -4, 9, 4); ctx.fillRect(1, -4, 9, 4);
  });
  part(1, -110, 0, () => {   // корпус
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(12, -20); ctx.lineTo(9, -34); ctx.lineTo(-9, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = steel; ctx.fillRect(-11, -22, 22, 4);                       // пояс
  ctx.fillStyle = "rgba(127,227,255," + (0.5 + 0.4 * pulse) + ")";           // ядро в груди
  ctx.beginPath(); ctx.arc(2, -27, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(2, -27, 2.6, 0, TAU); ctx.fill();
  });
  part(2, 100, -40, () => {   // наплечник
  ctx.fillStyle = steel; ctx.beginPath(); ctx.ellipse(-9, -33, 6, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  });
  part(4, 0, -120, () => {   // голова
  ctx.fillStyle = steel; ctx.beginPath(); ctx.moveTo(-8, -35); ctx.lineTo(8, -35); ctx.lineTo(9, -46); ctx.lineTo(0, -51); ctx.lineTo(-9, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(160,255,255," + (0.8 + 0.2 * pulse) + ")"; ctx.fillRect(0, -44, 9, 4);   // визор
  ctx.fillStyle = dark; ctx.fillRect(-3, -53, 4, 5);                                              // гребень
  });
  part(3, 120, 20, () => {
  // рука с пушкой, направленной вдоль прицела
  const aim = Math.atan2(p.aimY || 0, (p.aimX === undefined ? 1 : p.aimX) * p.face);
  ctx.save(); ctx.translate(6, -27); ctx.rotate(aim);
  ctx.fillStyle = mid; ctx.fillRect(0, -4, 16, 8); ctx.strokeRect(0, -4, 16, 8);
  ctx.fillStyle = steel; ctx.fillRect(12, -5, 8, 10);
  if (p.muzzle > 0) { ctx.fillStyle = "rgba(190,245,255,.95)"; ctx.beginPath(); ctx.arc(24, 0, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
  });
  ctx.restore();
}

function drawArmorHud() {
  const p = G.p; if (!p || !p.armor || TM) return;   // на телефоне подписи есть на самих кнопках
  ctx.fillStyle = "rgba(5,8,16,.7)"; ctx.fillRect(14, VH - 62, 360, 46);
  ctx.strokeStyle = "#7fe3ff"; ctx.lineWidth = 1.5; ctx.strokeRect(14, VH - 62, 360, 46);
  ctx.textAlign = "left"; ctx.fillStyle = "#7fe3ff"; ctx.font = "700 13px Cinzel, Georgia, serif"; ctx.fillText(p.form === "pony" ? "КРИСТАЛЛИНА" : "ЭКЗОБРОНЯ", 24, VH - 42);
  ctx.fillStyle = "#a9b3d4"; ctx.font = "400 11px Inter, sans-serif";
  ctx.fillText("X огонь · V луч · B волна · N залп · Shift рывок · тот же код — снять", 24, VH - 25);
  const cd = [[p.beamCd, 0.7], [p.novaCd, 1.0], [p.missCd, 1.2]];
  cd.forEach((c, i) => {
    const w = 104, x = 24 + i * 112;
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x, VH - 21, w, 3);
    ctx.fillStyle = "#7fe3ff"; ctx.fillRect(x, VH - 21, w * (1 - Math.max(0, c[0]) / c[1]), 3);
  });
}
