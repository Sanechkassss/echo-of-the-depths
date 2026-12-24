"use strict";
// Оружие: урон, скорость, форма удара (смещения относительно игрока), цвет взмаха.
const WEAPONS = {
  nail: { name: "Гвоздь", dmg: 1, dur: .18, cd: .34, soul: 11, col: "236,244,255", lw: 10, r: 44,
    side: { w: 60, h: 38, oy: -2 }, up: { ox: -16, oy: -54, w: 54, h: 60 }, down: { ox: -16, oy: -8, w: 54, h: 56 },
    desc: "Быстрый и лёгкий клинок. Урон 1, удар каждую треть секунды." },
  hammer: { name: "Мьёльнир", dmg: 2, dur: .26, cd: .52, soul: 11, col: "170,225,255", lw: 14, r: 58,
    side: { w: 84, h: 58, oy: -14 }, up: { ox: -26, oy: -78, w: 74, h: 84 }, down: { ox: -26, oy: -8, w: 74, h: 80 },
    desc: "Молот бога грома. Бьёт медленнее, зато вдвое сильнее, и каждое попадание отзывается громом. Урон 2." },
  spear: { name: "Игла бури", dmg: 1, dur: .16, cd: .30, soul: 11, col: "200,225,255", lw: 8, r: 0,
    side: { w: 116, h: 20, oy: 8 }, up: { ox: -4, oy: -84, w: 30, h: 90 }, down: { ox: -4, oy: -8, w: 30, h: 86 },
    desc: "Длинное копьё. Бьёт далеко, поэтому врагов можно держать на расстоянии. Урон 1.",
    hint: "Лежит в сундуке посреди шахты." },
  scythe: { name: "Лунный серп", dmg: 1, dur: .20, cd: .36, soul: 24, col: "190,170,255", lw: 12, r: 54,
    side: { w: 76, h: 64, oy: -14 }, up: { ox: -30, oy: -62, w: 82, h: 68 }, down: { ox: -30, oy: -8, w: 82, h: 62 },
    desc: "Широкий взмах. Каждое попадание даёт вдвое больше энергии, так что лечиться удаётся чаще. Урон 1.",
    hint: "Сундук в коридоре за первой пещерой." },
  flame: { name: "Клинок углей", dmg: 1, dur: .18, cd: .34, soul: 11, col: "255,150,80", lw: 10, r: 44, burn: true,
    side: { w: 64, h: 38, oy: -2 }, up: { ox: -16, oy: -54, w: 54, h: 60 }, down: { ox: -16, oy: -8, w: 54, h: 56 },
    desc: "Раскалённый клинок. Враг загорается и теряет ещё несколько очков здоровья. Урон 1 и огонь.",
    hint: "Сундук на уступе, до которого не достать одним прыжком." },
  dagger: { name: "Парные кинжалы", dmg: 1, dur: .11, cd: .19, soul: 8, col: "190,255,200", lw: 6, r: 34,
    side: { w: 46, h: 34, oy: 0 }, up: { ox: -14, oy: -44, w: 44, h: 50 }, down: { ox: -14, oy: -8, w: 44, h: 46 },
    desc: "Очень быстрые удары, почти без пауз. Бьют недалеко. Урон 1, пять ударов в секунду.",
    hint: "Сундук на полу большой каверны." },
  axe: { name: "Секира бездны", dmg: 3, dur: .30, cd: .70, soul: 14, col: "255,210,120", lw: 18, r: 62,
    side: { w: 88, h: 70, oy: -18 }, up: { ox: -34, oy: -84, w: 84, h: 92 }, down: { ox: -34, oy: -8, w: 84, h: 86 },
    desc: "Тяжёлая секира. Бьёт редко, но урон 3 и огромный размах.",
    hint: "Сокровищница над коридором." },
  light: { name: "Светлый клинок", dmg: 1, dur: .18, cd: .34, soul: 11, col: "255,245,170", lw: 10, r: 46, beam: true,
    side: { w: 62, h: 38, oy: -2 }, up: { ox: -16, oy: -54, w: 54, h: 60 }, down: { ox: -16, oy: -8, w: 54, h: 56 },
    desc: "Пока здоровье полное, каждый удар выпускает луч света, летящий вперёд сквозь врагов. Урон 1.",
    hint: "На самом верху первой пещеры, слева." },
};
WEAPONS.spear.hint = "Сундук посреди шахты.";
WEAPONS.scythe.hint = "Сундук в коридоре за первой пещерой.";
WEAPONS.flame.hint = "Сундук на уступе в большой каверне.";

const LOOT = {
  doublejump: { name: "Плащ ветра", key: "dj", msg: "Плащ ветра: нажми прыжок ещё раз в воздухе.",
    desc: "Второй прыжок в воздухе. Достаёт до самых высоких уступов.", hint: "На высоком уступе в первой пещере." },
  wall: { name: "Когти скалолаза", key: "wall", msg: "Когти скалолаза: прижмись к стене, чтобы скользить, и прыгни от неё.",
    desc: "Прижмись к стене в прыжке, чтобы медленно скользить. Прыжок от стены отбрасывает вверх и в сторону.", hint: "На дне шахты." },
  magnet: { name: "Геомагнит", key: "magnet", msg: "Геомагнит: кристаллы сами летят к тебе.",
    desc: "Геокристаллы притягиваются с большого расстояния, даже те, что лежат на месте.", hint: "В дальнем конце первой пещеры." },
  vamp: { name: "Клык жизни", key: "vamp", msg: "Клык жизни: каждый четвёртый побеждённый враг лечит.",
    desc: "Каждый четвёртый побеждённый враг возвращает одну маску здоровья.", hint: "На уступе в большой каверне." },
  spark: { name: "Искра грома", key: "spark", msg: "Искра грома: клавиша V тратит 33 энергии.",
    desc: "Клавиша V или кнопка «Искра»: тратит 33 энергии и пускает молнию, пробивающую всех на пути. Урон 2.", hint: "В большой каверне." },
  nova: { name: "Ударная волна", key: "nova", msg: "Ударная волна: клавиша B тратит 33 энергии.",
    desc: "Клавиша B или кнопка «Волна»: тратит 33 энергии. Кольцо силы бьёт всех вокруг, урон 2, и отбрасывает врагов.", hint: "В сокровищнице над коридором." },
  shield: { name: "Щит света", key: "shield", msg: "Щит света: клавиша N тратит 33 энергии.",
    desc: "Клавиша N или кнопка «Щит»: тратит 33 энергии. Три секунды ничто не может тебя ранить.", hint: "В сокровищнице над коридором." },
  mask: { name: "Осколок маски", msg: "Осколок маски: здоровье выросло на единицу." },
  spear: { weapon: true }, scythe: { weapon: true }, flame: { weapon: true },
  dagger: { weapon: true }, axe: { weapon: true }, light: { weapon: true },
};

function chestRect(c, pad) { pad = pad || 0; return { x: c.tx * T + (T - 34) / 2 - pad, y: (c.ty + 1) * T - 24 - pad, w: 34 + pad * 2, h: 24 + pad * 2 }; }

function giveLoot(id) {
  const p = G.p, L = LOOT[id];
  if (L.weapon) { p.owned[id] = true; toast("Оружие: " + WEAPONS[id].name + ". Возьми его в руку в инвентаре.", 5.5); }
  else if (L.key) { p.has[L.key] = true; toast(L.msg, 5.5); }
  else if (id === "mask") { p.maxhp++; p.hp = p.maxhp; toast(L.msg, 4.5); }
  syncPad();
}

// кольцо силы вокруг героя: радиус r, урон dmg
function castNova(p, r, dmg) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  G.rings.push({ x: cx, y: cy, r, life: 0.45, max: 0.45 });
  sfx("thunder"); G.shake = Math.max(G.shake, dmg > 2 ? 14 : 8); G.flash = Math.max(G.flash, dmg > 2 ? 0.3 : 0.12);
  burst(cx, cy, 26, "#bff3ff", r * 1.6, .5, 0);
  for (const e of G.enemies) {
    if (e.dead) continue;
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
    if (Math.hypot(ex - cx, ey - cy) > r + Math.max(e.w, e.h) / 2) continue;
    damageEnemy(e, dmg, ex >= cx ? 1 : -1);
    if (e.type !== "boss") { e.vx = (ex >= cx ? 1 : -1) * 380; e.vy = Math.min(e.vy, -160); e.stun = 0.4; }
  }
  if (dmg > 2) G.shocks = G.shocks.filter(s => Math.hypot(s.x - cx, s.y - cy) > r);
  level.chests.forEach((c, i) => { if (!G.chestOpen[i] && Math.hypot(c.tx * T + 16 - cx, (c.ty + 1) * T - 12 - cy) < r) openChest(i); });
}

function openChest(i) {
  const c = level.chests[i]; if (G.chestOpen[i]) return;
  G.chestOpen[i] = true;
  const cx = c.tx * T + 16, cy = (c.ty + 1) * T - 14;
  burst(cx, cy, 26, "#f0c85a", 260, .8, 300); dropGeo(cx, cy, 6);
  sfx("heal"); G.flash = Math.max(G.flash, 0.25); G.shake = Math.max(G.shake, 4);
  giveLoot(c.loot);
}

function burnTick(e, dt) {
  if (!(e.burn > 0) || e.dead) return;
  e.burn -= dt; e.burnT = (e.burnT || 0) - dt;
  if (Math.random() < 0.5) burst(e.x + Math.random() * e.w, e.y + e.h * 0.4, 1, "#ff9a4a", 50, .4, -80);
  if (e.burnT <= 0) {
    e.burnT = 0.6;
    if (e.type === "boss" && e.state === "wait") return;
    e.hp -= 1; e.flash = 0.08;
    if (e.hp <= 0) killEnemy(e);
  }
}

function castSpark(p) {
  p.soul -= 33; p.attCd = 0.3;
  const x = p.face > 0 ? p.x + p.w : p.x - 48;
  G.bolts.push({ x, y: p.y + 6, w: 48, h: 22, vx: p.face * 580, life: 1.3, dir: p.face, hit: new Set() });
  sfx("thunder"); G.shake = Math.max(G.shake, 4); burst(x + 24, p.y + 17, 10, "#bff3ff", 200, .3, 0);
}

// Светлый клинок: луч света при полном здоровье
function fireLightBeam(p) {
  G.shots.push({ x: p.face > 0 ? p.x + p.w : p.x - 30, y: p.y + 10, w: 30, h: 14, vx: p.face * 640, vy: 0, life: 0.7, dmg: 1,
    col: "255,240,150", pierce: true, hit: new Set(), face: p.face });
}

function updateBolts(dt) {
  for (const b of G.bolts) {
    b.life -= dt; b.x += b.vx * dt;
    if (solidT(tileAt(Math.floor((b.vx > 0 ? b.x + b.w : b.x) / T), Math.floor((b.y + 11) / T)))) {
      b.life = 0; burst(b.x + (b.vx > 0 ? b.w : 0), b.y + 11, 8, "#bff3ff", 200, .3, 0);
    }
    for (const e of G.enemies) {
      if (e.dead || b.hit.has(e) || !overlap(b, e)) continue;
      b.hit.add(e); damageEnemy(e, 2, b.dir);
    }
    if (Math.random() < 0.7) burst(b.x + b.w / 2, b.y + 11, 1, "#9fe9ff", 40, .25, 0);
  }
  G.bolts = G.bolts.filter(b => b.life > 0);
}
