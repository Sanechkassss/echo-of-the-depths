"use strict";
// ---------- сохранение на этом устройстве ----------
{const KEY="echo_save_v1",SKIP="x y vx vy w h safeX safeY ground coyote jbuf jumping usedDJ wallLock wallDir shield att attCd attHit dash dashCd airDash inv hurtStun heal rest dead whirl slam sk block calm flying boost".split(" ");
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));return d&&CLS[d.cls]&&MAPS[d.lvl]?d:null;}catch(e){return null;}};
let warned=false;
const write=()=>{const p=G.p;if(menu||G.mode||G.state!=="play"||!p||p.dead)return;
 try{localStorage.setItem(KEY,JSON.stringify({cls,lvl:G.lvl,p:Object.fromEntries(Object.entries(p).filter(([k])=>!SKIP.includes(k)))}));}
 catch(e){if(!warned){warned=true;toast("Браузер не даёт сохранять игру",3);}}};
setInterval(()=>{if(G.state==="win"){try{localStorage.removeItem(KEY);}catch(e){}}else write();},2000);
addEventListener("pagehide",write);document.addEventListener("visibilitychange",()=>{if(document.hidden)write();});
function resume(d){menu.remove();menu=null;cls=d.cls;SKIN=CLS[cls].skin;initAudio();start();
 if(d.lvl>0){G.lvl=d.lvl-1;nextLevel();}
 Object.assign(G.p,d.p);rebalance(G.p,d.p.bal);G.p.hp=G.p.maxhp;toast("Игра загружена: уровень "+(d.lvl+1),3);}
const ng=newGame;newGame=function(){ng();const d=read();if(!menu||!d||menu.querySelector(".go"))return;
 const b=document.createElement("button");b.type="button";b.className="go";b.textContent=`▶ Продолжить: ${CLS[d.cls].name}, уровень ${d.lvl+1}`;
 b.style.cssText="flex:none;max-width:none;padding:8px 24px;border-color:#7dff8a;font-weight:700";
 b.onclick=e=>{e.stopPropagation();resume(d);};menu.prepend(b);
 menu.querySelector("b:not(.go b)").textContent="ИЛИ НОВАЯ ИГРА (старое сохранение сотрётся)";};}
