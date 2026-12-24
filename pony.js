"use strict";
// ---------- облик по коду 7777: хрустальная принцесса Кристаллина ----------
function drawPony(p) {
  const t = G.t, k = p.suit > 0 ? 1 - p.suit / SUIT_TIME : 1;
  const poly = (color, pts) => {
    ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h); ctx.scale(p.face * k, k);
  ctx.strokeStyle = "#e9fffb"; ctx.lineWidth = 1;
  const flap = Math.sin(t * (p.flying ? 12 : 3)) * 7;
  poly("rgba(150,240,225,.55)", [[-4, -24], [-30, -44 - flap], [-22, -30 - flap], [-32, -28], [-16, -20]]);          // крыло из кристаллов
  poly("#f2a93b", [[-14, -20], [-28, -24 + flap / 3], [-22, -14], [-30, -6], [-13, -12]]);                            // хвост
  for (const x of [-12, -5, 5, 11]) poly("#2f9e94", [[x, -14], [x + 4, -14], [x + 3, 0], [x, 0]]);                    // ноги
  poly("#45c4b4", [[-16, -20], [-6, -26], [11, -24], [15, -14], [5, -10], [-11, -11]]);                               // тело
  poly("#45c4b4", [[5, -23], [10, -38], [19, -38], [26, -31], [24, -27], [16, -28], [14, -16]]);                      // шея и голова
  poly("#f2a93b", [[11, -39], [4, -36], [7, -30], [0, -26], [8, -24], [11, -32]]);                                    // грива
  poly("#fff2a8", [[15, -38], [23, -53], [19, -37]]);                                                                 // рог
  poly("#ffd34d", [[8, -38], [8, -46], [11, -41], [13, -47], [15, -38]]);                                             // корона
  ctx.fillStyle = "#10243a"; ctx.fillRect(18, -35, 2.5, 3);
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 6; i++) { const a = t * 2 + i; ctx.fillRect(Math.cos(a) * 34, -24 + Math.sin(a * 1.3) * 26, 2, 2); }
  ctx.restore();
}
