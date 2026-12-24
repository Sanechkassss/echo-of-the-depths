"use strict";
// Мир: 116 x 28 тайлов по 32 px. Комнаты вырезаются из сплошной породы.
const T = 32, WW = 116, WH = 28;
const tiles = new Uint8Array(WW * WH);
const level = { spawns: [], benches: [], geo: [], chests: [], glows: [], shrine: null, heart: null,
  start: { tx: 3, ty: 24 }, trigger: 87, gateClosed: false, gateTiles: [] };

function rect(x1, y1, x2, y2, v) {
  for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) tiles[y * WW + x] = v;
}
function tileAt(x, y) { return (x < 0 || y < 0 || x >= WW || y >= WH) ? 1 : tiles[y * WW + x]; }
function setTile(x, y, v) { if (x >= 0 && y >= 0 && x < WW && y < WH) tiles[y * WW + x] = v; }
function solidT(t) { return t === 1 || t === 3 || (t === 4 && level.gateClosed); }
function hash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }

function buildLevel() {
  tiles.fill(1);
  level.spawns = []; level.benches = []; level.geo = []; level.glows = []; level.chests = [];
  const S = (type, tx, ty) => level.spawns.push({ type, tx, ty });
  const C = (tx, ty, loot) => level.chests.push({ tx, ty, loot });

  // Комната 1: пещера у входа
  rect(2, 12, 30, 24, 0);
  rect(10, 22, 13, 22, 1); rect(16, 19, 19, 19, 1); rect(21, 17, 24, 17, 1); rect(26, 14, 29, 14, 1);
  rect(17, 24, 19, 24, 2);
  S("crawler", 8, 24); S("crawler", 24, 24);
  level.benches.push({ tx: 5, ty: 24 });
  [[12, 21], [18, 18], [23, 16], [28, 13], [27, 24]].forEach(g => level.geo.push({ tx: g[0], ty: g[1] }));

  C(27, 13, "doublejump");
  C(29, 24, "magnet");
  rect(6, 19, 8, 19, 1); rect(3, 16, 5, 16, 1);       // цепочка уступов к дальнему сундуку
  C(4, 15, "light");
  level.glows.push({ tx: 4, ty: 15 }, { tx: 7, ty: 18 });

  // Коридор к шахте
  rect(31, 22, 40, 24, 0);
  C(39, 24, "scythe");
  S("crawler", 35, 24);
  level.geo.push({ tx: 38, ty: 24 });

  // Комната 2: шахта наверх к святилищу рывка
  rect(41, 6, 50, 24, 0);
  rect(46, 24, 50, 24, 2);
  rect(42, 22, 45, 22, 1); rect(47, 19, 50, 19, 1); rect(42, 16, 45, 16, 1); rect(47, 13, 50, 13, 1);
  rect(42, 10, 45, 10, 1);
  S("flyer", 46, 18); S("flyer", 44, 12);
  level.shrine = { tx: 44, ty: 9 };
  C(44, 15, "spear"); C(42, 9, "mask"); C(42, 24, "wall");
  [[49, 18], [43, 15], [48, 12]].forEach(g => level.geo.push({ tx: g[0], ty: g[1] }));

  // Коридор с треснувшей стеной
  rect(51, 7, 62, 9, 0);
  rect(58, 7, 58, 9, 3);
  // Сокровищница над коридором: отверстие в потолке за треснувшей стеной, на него не хватает одного прыжка
  rect(60, 6, 61, 6, 0);
  rect(53, 2, 61, 5, 0);
  C(54, 5, "axe"); C(56, 5, "nova"); C(58, 5, "shield");
  level.glows.push({ tx: 55, ty: 5 }, { tx: 57, ty: 5 }, { tx: 60, ty: 5 });

  // Комната 3: большая каверна
  rect(63, 6, 80, 24, 0);
  rect(66, 22, 69, 22, 1); rect(71, 19, 74, 19, 1); rect(76, 22, 79, 22, 1);
  rect(73, 24, 75, 24, 2);
  rect(76, 15, 79, 15, 1);
  C(73, 18, "spark"); C(78, 14, "flame"); C(65, 24, "dagger"); C(78, 21, "vamp");
  S("flyer", 68, 12); S("flyer", 75, 10); S("flyer", 72, 14);
  S("crawler", 70, 24); S("crawler", 78, 24); S("crawler", 67, 21);
  [[67, 21], [72, 18], [77, 21], [64, 24]].forEach(g => level.geo.push({ tx: g[0], ty: g[1] }));

  // Коридор к арене и скамья перед боссом
  rect(81, 22, 83, 24, 0);
  level.benches.push({ tx: 82, ty: 24 });

  // Арена босса
  rect(85, 12, 106, 24, 0);
  S("boss", 102, 24);
  rect(84, 22, 84, 24, 4); rect(107, 22, 107, 24, 4);
  level.gateTiles = [[84, 22], [84, 23], [84, 24], [107, 22], [107, 23], [107, 24]];

  // Зал после босса
  rect(108, 22, 114, 24, 0);
  level.heart = { tx: 112, ty: 24 };
  level.gateClosed = false;

  // Светящиеся грибы и кристаллы
  [[8, 24], [27, 24], [36, 24], [43, 22], [49, 20], [44, 10], [53, 8], [61, 8], [65, 24], [70, 19],
   [77, 24], [88, 24], [95, 24], [104, 24], [110, 24], [20, 15], [92, 13], [68, 7]]
    .forEach(g => level.glows.push({ tx: g[0], ty: g[1] }));
}
buildLevel();
