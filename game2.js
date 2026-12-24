"use strict";
// ---------- враги ----------
const DEFS = { crawler: { w: 28, h: 22, hp: 3 }, flyer: { w: 24, h: 24, hp: 2 }, boss: { w: 64, h: 72, hp: 26 } };

function mkEnemy(type, tx, ty) {
  const d = DEFS[type];
  const e = { type, w: d.w, h: d.h, hp: d.hp, maxhp: d.hp, x: tx * T + (T - d.w) / 2, y: (ty + 1) * T - d.h,
    vx: 0, vy: 0, dir: -1, flash: 0, stun: 0, state: "idle", st: 0, dead: false, ground: false, face: -1, ph: Math.random() * 6 };
  if (type === "flyer") e.y = ty * T;
  if (type === "boss") { e.state = "wait"; e.face = -1; }
  e.hx = e.x; e.hy = e.y;
  return e;
}

function resetEnemies() {
  G.enemies = []; G.shocks = []; G.pickups = []; G.bolts = []; G.shots = []; G.rings = []; G.beams = [];
  level.gateClosed = false; G.bossActive = false;
  for (const s of level.spawns) {
    if (s.type === "boss" && G.bossDead) continue;
    const e = mkEnemy(s.type, s.tx, s.ty);
    e.hp = e.maxhp = Math.round(e.hp * (1 + 0.4 * (G.lvl || 0)));   // дальше враги крепче
    G.enemies.push(e);
  }
  level.geo.forEach((g, i) => {
    if (!G.collected[i]) G.pickups.push({ x: g.tx * T + 12, y: g.ty * T + 12, w: 8, h: 8, vx: 0, vy: 0, still: true, idx: i, life: 1e9 });
  });
}

function dropGeo(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, v = 120 + Math.random() * 180;
    G.pickups.push({ x, y, w: 8, h: 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, still: false, life: 14 });
  }
}

function damageEnemy(e, dmg, fromDir, W) {
  if (e.dead || (e.type === "boss" && e.state === "wait")) return;
  e.hp -= dmg; e.flash = 0.12; G.hitstop = 0.05; G.shake = Math.max(G.shake, 5); sfx("hit");
  addSoul(W ? W.soul : 11);
  if (W && W.burn) { e.burn = 2.4; e.burnT = 0.5; }
  burst(e.x + e.w / 2, e.y + e.h / 2, 8, e.type === "boss" ? "#ff9a66" : "#e6dccb", 200, .4);
  if (dmg > 1) {
    G.hitstop = 0.1; G.shake = Math.max(G.shake, 10); G.flash = Math.max(G.flash, 0.18); sfx("thunder");
    burst(e.x + e.w / 2, e.y + e.h / 2, 14, "#bff3ff", 340, .35, 0);
  }
  if (e.type !== "boss") { e.vx = fromDir * (dmg > 1 ? 340 : 220); e.stun = 0.25; if (e.type === "crawler") e.vy = -120; }
  if (e.hp <= 0) killEnemy(e);
}

function killEnemy(e) {
  e.dead = true;
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  const pl = G.p;
  if (pl && pl.has.vamp && !pl.armor && ++pl.kills % 4 === 0 && pl.hp < pl.maxhp) {      // Клык жизни: каждый четвёртый враг лечит
    pl.hp++; sfx("heal"); burst(pl.x + 11, pl.y + 10, 12, "#ff6a7d", 140, .6, -60);
  }
  if (e.type === "boss") {
    G.bossDead = true; G.bossActive = false; level.gateClosed = false; G.shocks = [];
    burst(cx, cy, 70, "#ff9a66", 380, 1.4, 200); dropGeo(cx, cy, 30); G.shake = 22; G.flash = 0.8; sfx("boss");
    toast("Страж пал. Ворота открыты. Иди к сердцу пещеры.", 5);
  } else {
    burst(cx, cy, 16, "#c9bfae", 220, .6, 400); dropGeo(cx, cy, 2 + Math.floor(Math.random() * 3)); sfx("hit");
  }
}

function floorAhead(e) {
  const fx = e.dir > 0 ? e.x + e.w + 2 : e.x - 2, ty = Math.floor((e.y + e.h + 2) / T);
  return solidT(tileAt(Math.floor(fx / T), ty));
}

function updateEnemy(e, dt) {
  const p = G.p;
  e.flash = Math.max(0, e.flash - dt);
  burnTick(e, dt);
  if (e.dead) return;
  if (e.type === "crawler") {
    if (e.stun > 0) { e.stun -= dt; e.vx *= 0.92; } else e.vx = e.dir * 50;
    e.vy = Math.min(800, e.vy + 1900 * dt);
    const r = moveEntity(e, dt, false); e.ground = r.ground;
    if (e.stun <= 0 && e.ground && (r.hitX || !floorAhead(e))) e.dir *= -1;
  } else if (e.type === "flyer") {
    e.ph += dt * 3;
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, px = p.x + p.w / 2, py = p.y + p.h / 2;
    const d = Math.hypot(px - cx, py - cy);
    let tx = e.hx + e.w / 2, ty = e.hy + e.h / 2 + Math.sin(e.ph) * 10, sp = 60;
    if (d < 280 && !p.dead) { tx = px; ty = py - 10 + Math.sin(e.ph * 1.7) * 26; sp = 105; }
    if (e.stun > 0) e.stun -= dt;
    else {
      const dx = tx - cx, dy = ty - cy, L = Math.hypot(dx, dy) || 1;
      e.vx += (dx / L * sp - e.vx) * Math.min(1, 3 * dt);
      e.vy += (dy / L * sp - e.vy) * Math.min(1, 3 * dt);
    }
    if (e.stun > 0) { e.vx *= 0.95; e.vy *= 0.95; }
    moveEntity(e, dt, false);
    e.dir = e.vx >= 0 ? 1 : -1;
  } else updateBoss(e, dt);
  if (!e.dead && !p.dead && !(e.type === "boss" && e.state === "wait") && overlap(e, { x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 }))
    hurtPlayer(e.x + e.w / 2);
}

function updateBoss(e, dt) {
  const p = G.p, pcx = p.x + p.w / 2, ecx = e.x + e.w / 2, rage = e.hp < e.maxhp * 0.5, k = rage ? 1.35 : 1;
  e.vy = Math.min(1000, e.vy + 1900 * dt);
  if (e.state !== "wait") e.st -= dt;
  switch (e.state) {
    case "idle":
      e.vx *= 0.8; e.face = pcx > ecx ? 1 : -1;
      if (e.st <= 0) { e.state = Math.random() < 0.5 ? "tcharge" : "tjump"; e.st = 0.6 / k; }
      break;
    case "tcharge": e.vx = 0; e.face = pcx > ecx ? 1 : -1;
      if (e.st <= 0) { e.state = "charge"; e.st = 1.4; e.vx = e.face * (rage ? 540 : 440); sfx("dash"); }
      break;
    case "charge":
      if (e.hitX || e.st <= 0) {
        if (e.hitX) { G.shake = 14; sfx("crack"); burst(ecx + e.face * 32, e.y + 30, 14, "#7a86a8", 240, .7, 600); }
        e.state = "stun"; e.st = rage ? 0.8 : 1.1; e.vx = 0;
      }
      break;
    case "stun": e.vx = 0; if (e.st <= 0) { e.state = "idle"; e.st = 0.5 / k; } break;
    case "tjump": e.vx = 0; e.face = pcx > ecx ? 1 : -1;
      if (e.st <= 0) { e.state = "air"; e.vy = -820; e.vx = Math.max(-360, Math.min(360, (pcx - ecx) * 1.1)); e.st = 0.25; sfx("jump"); }
      break;
    case "air":
      if (e.ground && e.st <= 0) {
        e.state = "recover"; e.st = 0.7 / k; e.vx = 0; G.shake = 16; sfx("boss");
        const fy = e.y + e.h - 30;
        G.shocks.push({ x: ecx, y: fy, w: 26, h: 30, vx: -330 * k, life: 2.2 }, { x: ecx - 26, y: fy, w: 26, h: 30, vx: 330 * k, life: 2.2 });
        burst(ecx, e.y + e.h, 20, "#8c97bd", 260, .6, 500);
      }
      break;
    case "recover": e.vx = 0; if (e.st <= 0) { e.state = "idle"; e.st = 0.4 / k; } break;
    default: e.vx = 0;
  }
  const r = moveEntity(e, dt, false);
  e.ground = r.ground; e.hitX = r.hitX;
}

function updateShocks(dt) {
  const p = G.p;
  for (const s of G.shocks) {
    s.life -= dt; s.x += s.vx * dt;
    if (solidT(tileAt(Math.floor((s.vx > 0 ? s.x + s.w : s.x) / T), Math.floor((s.y + 6) / T)))) s.life = 0;
    if (Math.random() < 0.6) burst(s.x + 13, s.y + 26, 1, "#aab6e0", 60, .3, 100);
    if (!p.dead && overlap(s, { x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 })) hurtPlayer(s.x + s.w / 2);
  }
  G.shocks = G.shocks.filter(s => s.life > 0);
}

// ---------- геокристаллы ----------
function updatePickups(dt) {
  const p = G.p, pc = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
  for (const g of G.pickups) {
    g.life -= dt;
    if (!g.still) {
      g.vy = Math.min(700, g.vy + 1400 * dt); g.vx *= 0.985;
      const r = moveEntity(g, dt, false);
      if (r.ground) g.vx *= 0.8;
    }
    const d = Math.hypot(pc.x - g.x, pc.y - g.y), mag = (p.has.magnet || p.armor) ? 380 : 150;
    if (g.still && d < mag && (p.has.magnet || p.armor)) g.still = false;
    if (!p.dead && d < mag && !g.still) { g.vx += (pc.x - g.x) * 4 * dt * 10; g.vy += (pc.y - g.y) * 4 * dt * 10; }
    if (!p.dead && d < 26) {
      g.life = 0; p.geo++; sfx("geo"); burst(g.x, g.y, 5, "#f0c85a", 90, .35, 0);
      if (g.idx !== undefined) G.collected[g.idx] = true;
    }
  }
  G.pickups = G.pickups.filter(g => g.life > 0);
}

// ---------- запуск и шаг игры ----------
function newGame() {
  G.lvl = 0; buildLevel();
  G.p = newPlayer(); G.collected = {}; G.chestOpen = {}; G.hitstop = 0; G.shake = 0; G.flash = 0; G.bossDead = false; G.parts = []; G.toast = null; G.time = 0; G.winT = 0;
  G.respawn = { tx: level.start.tx, ty: level.start.ty };
  placeAt(G.p, G.respawn.tx, G.respawn.ty);
  G.p.safeX = G.p.x; G.p.safeY = G.p.y;
  resetEnemies(); G.state = "play"; G.fade = 1; G.inv.open = false; G.inv.sel = 1;
  G.cam.x = Math.max(0, G.p.x - VW / 2); G.cam.y = Math.max(0, Math.min(WH * T - VH, G.p.y - VH / 2));
  toast("Спускайся вглубь. Найди то, что разобьёт стены.", 4);
}

function respawnPlayer() {
  const p = G.p;
  placeAt(p, G.respawn.tx, G.respawn.ty);
  p.hp = p.maxhp; p.soul = 0; p.dead = false; p.inv = 1; p.dash = 0; p.att = 0; p.hurtStun = 0; p.heal = 0;
  p.safeX = p.x; p.safeY = p.y;
  resetEnemies(); G.state = "play"; G.fade = 1;
}

function updateCamera(dt) {
  const p = G.p;
  const tx = p.x + p.w / 2 - VW / 2 + p.face * 50, ty = p.y + p.h / 2 - VH / 2 - 30;
  G.cam.x += (tx - G.cam.x) * Math.min(1, 6 * dt);
  G.cam.y += (ty - G.cam.y) * Math.min(1, 6 * dt);
  G.cam.x = Math.max(0, Math.min(WW * T - VW, G.cam.x));
  G.cam.y = Math.max(0, Math.min(WH * T - VH, G.cam.y));
}

function step(dt) {
  G.t += dt;
  const pr = input.pressed;
  if (G.state === "title") {
    if (pr.start || pr.jump || pr.attack) newGame();
  } else if (G.state === "win") {
    G.winT += dt; if (G.winT > 1.5 && (pr.start || pr.jump)) { if (G.lvl < MAPS.length - 1) nextLevel(); else newGame(); }
  } else if (G.inv.open && G.state === "play") {
    invInput(pr);
  } else {
    if (pr.inv && G.state === "play" && !G.p.dead) toggleInv(true);
    if (G.hitstop > 0) { G.hitstop -= dt; G.holdInput = true; }     // нажатия не пропадают во время остановки времени
    else {
      G.time += dt;
      updatePlayer(dt);
      if (G.state === "play" || G.state === "dying") {
        for (const e of G.enemies) if (!e.dead) updateEnemy(e, dt);
        G.enemies = G.enemies.filter(e => !e.dead);
        updateShocks(dt); updateBolts(dt); updateShots(dt); updatePickups(dt);
      }
    }
    if (G.state === "dying") { G.deathT += dt; if (G.deathT > 2.2) respawnPlayer(); }
    for (const r of G.rings) r.life -= dt;
    G.rings = G.rings.filter(r => r.life > 0);
    for (const b of G.beams) b.life -= dt;
    G.beams = G.beams.filter(b => b.life > 0);
    syncPad();
    for (const q of G.parts) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    G.parts = G.parts.filter(q => q.life > 0);
    G.shake = Math.max(0, G.shake - 40 * dt); G.flash = Math.max(0, G.flash - dt * 1.5);
    G.fade = Math.max(0, G.fade - dt * 1.5);
    if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }
    updateCamera(dt);
  }
  if (G.holdInput) G.holdInput = false; else input.pressed = {};
}
