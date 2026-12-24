"use strict";
const cv = document.getElementById("game"), ctx = cv.getContext("2d", { alpha: false });
const VW = 960, VH = 540;
cv.width = VW; cv.height = VH;
const G = { state: "title", t: 0, time: 0, shake: 0, hitstop: 0, flash: 0, cam: { x: 0, y: 0 }, toast: null,
  parts: [], pickups: [], enemies: [], shocks: [], bossActive: false, bossDead: false, deathT: 0,
  respawn: { x: 0, y: 0 }, inv: { open: false, sel: 1 }, chestOpen: {}, bolts: [], collected: {}, p: null, soulShow: 0 };

// ---------- ввод ----------
const input = { down: {}, pressed: {} };
const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down", Space: "jump", KeyZ: "jump", KeyK: "jump", KeyX: "attack", KeyJ: "attack",
  ShiftLeft: "dash", ShiftRight: "dash", KeyC: "dash", KeyL: "dash", KeyF: "heal", KeyQ: "heal", KeyI: "inv", Tab: "inv", Escape: "inv", KeyV: "spell", KeyB: "nova", KeyN: "shield" };
const TM = document.documentElement.classList.contains("tm");   // сенсорное устройство
function setAct(a, v) { if (v && !input.down[a]) input.pressed[a] = true; input.down[a] = v; }
let cheatBuf = "";
addEventListener("keydown", e => {
  const a = KEYMAP[e.code];
  if (a) { e.preventDefault(); if (!e.repeat) setAct(a, true); }
  if (e.code === "Enter" && !e.repeat) input.pressed.start = true;
  if (!TM && !e.repeat && e.key && e.key.length === 1) {       // секретный код: только с клавиатуры
    cheatBuf = (cheatBuf + e.key).slice(-5);
    if (cheatBuf === "-1133") { cheatBuf = ""; toggleArmor(); }
  }
  initAudio();
});
addEventListener("keyup", e => { const a = KEYMAP[e.code]; if (a) setAct(a, false); });
addEventListener("blur", () => { for (const k in input.down) input.down[k] = false; });
cv.addEventListener("pointerdown", e => {
  initAudio();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width, y = (e.clientY - r.top) * VH / r.height;
  if (G.state === "play" && invClick(x, y)) return;
  input.pressed.start = true;
});
document.querySelectorAll("[data-act]").forEach(b => {
  const a = b.dataset.act;
  const on = e => {
    e.preventDefault(); setAct(a, true); b.classList.add("on"); initAudio(); input.pressed.start = true;
    try { b.setPointerCapture(e.pointerId); } catch (_) { }
  };
  const off = e => { e.preventDefault(); setAct(a, false); b.classList.remove("on"); };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off);
  b.addEventListener("lostpointercapture", off);
  b.addEventListener("contextmenu", e => e.preventDefault());
});
// сенсорный режим: поле целиком на экране, пропорция 16:9
function fitStage() {
  if (!TM) return;
  const s = Math.min(innerWidth / VW, innerHeight / VH);
  cv.style.width = Math.floor(VW * s) + "px"; cv.style.height = Math.floor(VH * s) + "px";
}
addEventListener("resize", fitStage); addEventListener("orientationchange", fitStage); fitStage();
if (TM) document.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
// кнопки умений показываются, когда умение найдено
let padSig = "";
function syncPad() {
  const p = G.p, sig = p ? (p.armor ? p.form + ":" : "") + Object.keys(p.has).filter(k => p.has[k]).join() : "";
  if (sig === padSig) return; padSig = sig;
  document.querySelectorAll("[data-need]").forEach(b => { const n = b.dataset.need;
    b.hidden = !(p && (p.armor || p.has[n]));
    b.textContent = p && p.armor ? { spark: "Луч", nova: "Волна", shield: p.form === "pony" ? "Звёзды" : "Ракеты" }[n] : { spark: "Искра", nova: "Волна", shield: "Щит" }[n];
  });
}

// ---------- звук ----------
let AC = null;
function initAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === "suspended") AC.resume();
}
const SFX = { jump: [320, 560, .09, "square", .03], slash: [300, 120, .09, "sawtooth", .04], hit: [200, 60, .12, "square", .06],
  dash: [520, 140, .15, "sawtooth", .035], hurt: [240, 50, .3, "sawtooth", .08], geo: [880, 1320, .07, "triangle", .04],
  heal: [400, 900, .3, "sine", .06], thunder: [900, 40, .4, "sawtooth", .07], boss: [110, 40, .45, "sawtooth", .09], crack: [150, 40, .3, "square", .07] };
function sfx(n) {
  if (!AC) return;
  const s = SFX[n], t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = s[3]; o.frequency.setValueAtTime(s[0], t); o.frequency.exponentialRampToValueAtTime(s[1], t + s[2]);
  g.gain.setValueAtTime(s[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + s[2]);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + s[2] + 0.02);
}

// ---------- утилиты ----------
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function toast(msg, sec) { G.toast = { msg, t: sec || 3.2, max: sec || 3.2 }; }
function burst(x, y, n, color, spd, life, grav) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = (0.3 + Math.random()) * (spd || 150);
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: (life || .5) * (0.6 + Math.random() * .8),
      max: life || .5, c: color, s: 1.5 + Math.random() * 2.5, g: grav === undefined ? 500 : grav });
  }
}
function breakWall(tx, ty) {
  for (let y = ty - 3; y <= ty + 3; y++) for (let x = tx - 1; x <= tx + 1; x++) {
    if (tileAt(x, y) === 3) { setTile(x, y, 0); burst(x * T + 16, y * T + 16, 14, "#9fb4d8", 260, .8, 700); }
  }
  G.shake = 12; G.hitstop = 0.06; sfx("crack");
  toast("Стена рассыпалась. Путь открыт.", 3);
}

// движение с коллизиями по осям
function moveEntity(e, dt, isPlayer) {
  const r = { hitX: false, ground: false, ceil: false };
  // сначала по вертикали, потом по горизонтали: так прыжок вдоль края платформы не цепляется головой
  e.y += e.vy * dt;
  let x0 = Math.floor(e.x / T), x1 = Math.floor((e.x + e.w - 0.01) / T);
  let y0 = Math.floor(e.y / T), y1 = Math.floor((e.y + e.h - 0.01) / T);
  let hitY = false;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!solidT(tileAt(tx, ty))) continue;
    if (e.vy > 0) { e.y = ty * T - e.h; r.ground = true; hitY = true; }
    else if (e.vy < 0) { e.y = (ty + 1) * T; r.ceil = true; hitY = true; }
  }
  if (hitY) e.vy = 0;
  e.x += e.vx * dt;
  x0 = Math.floor(e.x / T); x1 = Math.floor((e.x + e.w - 0.01) / T);
  y0 = Math.floor(e.y / T); y1 = Math.floor((e.y + e.h - 0.01) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const t = tileAt(tx, ty);
    if (!solidT(t)) continue;
    if (t === 3 && isPlayer && (e.dash > 0 || e.armor || e.boost > 0)) { breakWall(tx, ty); continue; }
    if (e.vx > 0) { e.x = tx * T - e.w; r.hitX = true; }
    else if (e.vx < 0) { e.x = (tx + 1) * T; r.hitX = true; }
  }
  if (r.hitX) e.vx = 0;
  return r;
}

// ---------- игрок ----------
function newPlayer() {
  return { x: 0, y: 0, w: 22, h: 34, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, jbuf: 0, jumping: false,
    hp: 5, maxhp: 5, soul: 0, geo: 0, weapon: "hammer", owned: { nail: true, hammer: true },
    has: { dj: false, wall: false, magnet: false, vamp: false, spark: false, nova: false, shield: false },
    usedDJ: false, wallLock: 0, wallDir: 0, shield: 0, kills: 0, armor: false, fireCd: 0, beamCd: 0, novaCd: 0, missCd: 0, boost: 0, flying: false, attMax: 0.18, att: 0, attCd: 0, attDir: "side", attHit: null, dash: 0, dashCd: 0,
    airDash: true, inv: 0, hurtStun: 0, hasDash: false, heal: 0, rest: false, dead: false, safeX: 0, safeY: 0, anim: 0 };
}
function placeAt(p, tx, ty) { p.x = tx * T + (T - p.w) / 2; p.y = (ty + 1) * T - p.h; p.vx = p.vy = 0; }

function hurtPlayer(srcX) {
  const p = G.p;
  if (p.inv > 0 || p.dead || p.rest || p.armor || p.shield > 0) return false;
  p.hp--; p.inv = 1.3; p.hurtStun = 0.22; p.heal = 0; p.dash = 0; p.att = 0;
  p.vx = ((p.x + p.w / 2) < srcX ? -1 : 1) * 280; p.vy = -300;
  G.hitstop = 0.09; G.shake = 10; sfx("hurt");
  burst(p.x + p.w / 2, p.y + 14, 14, "#ece8da", 220, .5);
  if (p.hp <= 0) killPlayer();
  return true;
}
function killPlayer() {
  const p = G.p; p.dead = true; G.deathT = 0; G.state = "dying";
  burst(p.x + p.w / 2, p.y + 16, 40, "#ece8da", 300, 1.1, 300);
}
function addSoul(n) { G.p.soul = Math.min(99, G.p.soul + n); }

function playerHitbox(p) {
  const W = WEAPONS[p.weapon] || WEAPONS.nail, f = p.face;
  if (p.attDir === "up") return { x: p.x + W.up.ox, y: p.y + W.up.oy, w: W.up.w, h: W.up.h };
  if (p.attDir === "down") return { x: p.x + W.down.ox, y: p.y + p.h + W.down.oy, w: W.down.w, h: W.down.h };
  return { x: f > 0 ? p.x + p.w - 4 : p.x + 4 - W.side.w, y: p.y + W.side.oy, w: W.side.w, h: W.side.h };
}

function updatePlayer(dt) {
  const p = G.p;
  if (p.dead) return;
  const dirIn = (input.down.right ? 1 : 0) - (input.down.left ? 1 : 0);
  p.inv = Math.max(0, p.inv - dt); p.attCd = Math.max(0, p.attCd - dt);
  p.dashCd -= dt; p.hurtStun = Math.max(0, p.hurtStun - dt); p.anim += dt;

  // отдых у скамьи
  if (p.rest) {
    if (dirIn || input.pressed.jump || input.pressed.attack || input.pressed.dash) p.rest = false;
    else { p.vx = p.vy = 0; return; }
  }
  p.shield = Math.max(0, p.shield - dt); p.wallLock = Math.max(0, p.wallLock - dt);
  if (p.armor) { armorUpdate(p, dt, dirIn); return; }
  if (input.pressed.up && p.hurtStun <= 0) {
    const ci = level.chests.findIndex((c, i) => !G.chestOpen[i] && overlap(p, chestRect(c, 18)));
    if (ci >= 0) openChest(ci);
  }
  if (p.ground && input.pressed.up && p.hurtStun <= 0) {
    const b = level.benches.find(b => Math.abs(b.tx * T + 16 - (p.x + p.w / 2)) < 44 && Math.abs((b.ty + 1) * T - (p.y + p.h)) < 8);
    if (b) {
      p.rest = true; p.hp = p.maxhp; G.respawn = { tx: b.tx, ty: b.ty };
      resetEnemies(); sfx("heal"); toast("Ты отдохнул. Враги вернулись.", 2.6);
      burst(p.x + 11, p.y + 10, 16, "#7fe3ff", 120, 1, -60);
      return;
    }
  }

  // стена рядом (для скольжения и прыжка от стены)
  p.wallDir = 0;
  if (p.has.wall && !p.ground && dirIn && p.hurtStun <= 0 && p.dash <= 0) {
    const tx = Math.floor((dirIn > 0 ? p.x + p.w + 1 : p.x - 1) / T);
    if (solidT(tileAt(tx, Math.floor((p.y + 6) / T))) || solidT(tileAt(tx, Math.floor((p.y + p.h - 6) / T)))) p.wallDir = dirIn;
  }

  // лечение
  const canHeal = input.down.heal && p.soul >= 33 && p.hp < p.maxhp && p.ground && p.dash <= 0 && p.att <= 0 && p.hurtStun <= 0 && !dirIn;
  if (canHeal) {
    p.heal += dt; p.vx = 0;
    if (Math.random() < 0.5) burst(p.x + 11, p.y + 30, 1, "#7fe3ff", 60, .6, -120);
    if (p.heal >= 0.85) { p.heal = 0; p.hp++; p.soul -= 33; sfx("heal"); burst(p.x + 11, p.y + 14, 18, "#7fe3ff", 160, .6, -40); }
  } else p.heal = 0;

  // рывок
  if (input.pressed.dash && p.hasDash && p.dashCd <= 0 && p.dash <= 0 && (p.ground || p.airDash) && p.hurtStun <= 0 && !canHeal) {
    p.dash = 0.17; p.dashCd = 0.5; if (dirIn) p.face = dirIn; if (!p.ground) p.airDash = false; sfx("dash");
  }

  if (p.hurtStun > 0) { p.vy = Math.min(900, p.vy + 1900 * dt); }
  else if (p.dash > 0) {
    p.dash -= dt; p.vx = p.face * 560; p.vy = p.ground ? 60 : 0;
    G.parts.push({ x: p.x + 11, y: p.y + 17, vx: 0, vy: 0, life: .25, max: .25, c: "#9fe9ff", s: 9, g: 0 });
  } else {
    if (!canHeal && p.wallLock <= 0) {
      const target = dirIn * 250, k = p.ground ? 30 : 20;
      p.vx += (target - p.vx) * Math.min(1, k * dt);
      if (dirIn) p.face = dirIn;
    }
    p.vy = Math.min(900, p.vy + 1900 * dt);
    if (p.wallDir && p.vy > 110) {                         // скольжение по стене
      p.vy = 110;
      if (Math.random() < 0.3) burst(p.wallDir > 0 ? p.x + p.w : p.x, p.y + 12, 1, "#9fb4d8", 40, .3, 60);
    }
  }

  // прыжок
  if (input.pressed.jump) p.jbuf = 0.12; else p.jbuf = Math.max(0, p.jbuf - dt);
  p.coyote = p.ground ? 0.1 : Math.max(0, p.coyote - dt);
  let jumped = false;
  if (p.jbuf > 0 && p.coyote > 0 && p.hurtStun <= 0 && p.dash <= 0 && !canHeal) {
    p.vy = -650; p.jbuf = 0; p.coyote = 0; p.jumping = true; p.ground = false; jumped = true; sfx("jump");
  }
  if (!jumped && input.pressed.jump && p.wallDir && !p.ground && p.coyote <= 0 && p.hurtStun <= 0 && p.dash <= 0) {
    p.vy = -620; p.vx = -p.wallDir * 300; p.face = -p.wallDir; p.wallLock = 0.16; p.jumping = true; p.jbuf = 0;
    p.airDash = true; jumped = true; sfx("jump");
    burst(p.wallDir > 0 ? p.x + p.w : p.x, p.y + 16, 8, "#cfe6ff", 120, .35, 80);
  }
  if (!jumped && input.pressed.jump && !p.ground && p.coyote <= 0 && p.has.dj && !p.usedDJ && p.hurtStun <= 0 && p.dash <= 0) {
    p.vy = -620; p.usedDJ = true; p.jumping = true; p.jbuf = 0; sfx("jump");
    burst(p.x + 11, p.y + 32, 10, "#cfe6ff", 140, .4, 60);
  }
  if (p.jumping && p.vy < 0 && !input.down.jump) { p.vy *= 0.45; p.jumping = false; }

  // удар гвоздём
  if (input.pressed.attack && p.attCd <= 0 && p.dash <= 0 && p.hurtStun <= 0 && !canHeal) {
    const W = WEAPONS[p.weapon] || WEAPONS.nail;
    p.att = p.attMax = W.dur; p.attCd = W.cd; p.attHit = new Set(); sfx("slash");
    if (W.beam && p.hp >= p.maxhp) fireLightBeam(p);
    p.attDir = input.down.up ? "up" : (input.down.down && !p.ground ? "down" : "side");
  }
  if (p.att > 0) { p.att -= dt; playerAttack(p); }

  // Искра грома
  const castOk = p.attCd <= 0 && p.dash <= 0 && p.hurtStun <= 0 && !canHeal && p.soul >= 33;
  if (input.pressed.spell && p.has.spark && castOk) castSpark(p);
  else if (input.pressed.nova && p.has.nova && castOk) { p.soul -= 33; p.attCd = 0.3; castNova(p, 130, 2); }
  else if (input.pressed.shield && p.has.shield && castOk && p.shield <= 0) { p.soul -= 33; p.shield = 3.2; p.attCd = 0.2; sfx("heal"); burst(p.x + 11, p.y + 17, 14, "#bff3ff", 160, .5, 0); }

  // перемещение
  const r = moveEntity(p, dt, true);
  const wasGround = p.ground;
  p.ground = r.ground;
  if (p.ground) { p.airDash = true; p.jumping = false; p.usedDJ = false; }
  if (r.ceil && p.vy < 0) p.vy = 0;
  if (p.ground && !wasGround) burst(p.x + 11, p.y + 34, 4, "#5b6794", 80, .3, 200);

  // безопасная точка для возврата после шипов
  if (p.ground && p.dash <= 0) {
    const tx = Math.floor((p.x + 11) / T), ty = Math.floor((p.y + p.h - 1) / T);
    if (tileAt(tx, ty + 1) === 1 && tileAt(tx - 1, ty) !== 2 && tileAt(tx, ty) !== 2 && tileAt(tx + 1, ty) !== 2
      && tileAt(tx - 2, ty) !== 2 && tileAt(tx + 2, ty) !== 2) { p.safeX = p.x; p.safeY = p.y; }
  }
  // шипы
  const hb = { x: p.x + 3, y: p.y + 6, w: p.w - 6, h: p.h - 6 };
  for (let ty = Math.floor(hb.y / T); ty <= Math.floor((hb.y + hb.h) / T); ty++)
    for (let tx = Math.floor(hb.x / T); tx <= Math.floor((hb.x + hb.w) / T); tx++)
      if (tileAt(tx, ty) === 2 && overlap(hb, { x: tx * T, y: ty * T + 12, w: T, h: 20 }) && p.inv <= 0) {
        if (hurtPlayer(tx * T + 16) && !p.dead) { p.x = p.safeX; p.y = p.safeY; p.vx = p.vy = 0; p.hurtStun = 0; G.flash = 0.5; }
        return;
      }
  worldTriggers(p);
}

// святилище, сердце, пробуждение стража (общее для обычного героя и брони)
function worldTriggers(p) {
  if (level.shrine && !p.hasDash) {
    const s = { x: level.shrine.tx * T - 6, y: level.shrine.ty * T - 10, w: 44, h: 44 };
    if (overlap(p, s)) {
      p.hasDash = true; sfx("heal"); G.flash = 0.6; burst(s.x + 22, s.y + 22, 40, "#7fe3ff", 260, 1, 0);
      toast("Теневой рывок. Shift или C. Он разбивает треснувшие стены.", 5);
    }
  }
  if (G.bossDead && level.heart && overlap(p, { x: level.heart.tx * T, y: level.heart.ty * T - 20, w: T, h: 52 })) {
    G.state = "win"; G.winT = 0; sfx("heal");
  }
  // пробуждение стража
  if (!G.bossActive && !G.bossDead && p.x > level.trigger * T) {
    G.bossActive = true; level.gateClosed = true; sfx("boss"); G.shake = 14;
    const b = G.enemies.find(e => e.type === "boss");
    if (b) { b.state = "idle"; b.st = 1.2; }
  }
}

function playerAttack(p) {
  const hb = playerHitbox(p), W = WEAPONS[p.weapon] || WEAPONS.nail;
  let pogo = false;
  level.chests.forEach((c, i) => { if (!G.chestOpen[i] && overlap(hb, chestRect(c))) openChest(i); });
  for (const e of G.enemies) {
    if (e.dead || p.attHit.has(e) || !overlap(hb, e)) continue;
    p.attHit.add(e); damageEnemy(e, W.dmg, p.face, W);
    if (p.attDir === "down") pogo = true;
  }
  if (p.attDir === "down") {
    for (let ty = Math.floor(hb.y / T); ty <= Math.floor((hb.y + hb.h) / T); ty++)
      for (let tx = Math.floor(hb.x / T); tx <= Math.floor((hb.x + hb.w) / T); tx++)
        if (tileAt(tx, ty) === 2 && overlap(hb, { x: tx * T, y: ty * T + 12, w: T, h: 20 })) pogo = true;
  }
  if (pogo && p.vy > -300) { p.vy = -520; p.airDash = true; p.jumping = false; }
}
