"use strict";
{
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
// ---- класс «Лучник» ----
const im=Object.assign(new Image(),{hero:true});
const tint=()=>{const c=document.createElement("canvas");c.width=HERO.width;c.height=HERO.height;const x=c.getContext("2d");x.drawImage(HERO,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(40,190,100,.5)";x.fillRect(0,0,c.width,c.height);im.src=c.toDataURL();};
if(HERO.complete&&HERO.width)tint();else HERO.addEventListener("load",tint);
CLS.archer={name:"Лучник",info:"Стреляет из лука издалека, но здоровья мало",hp:5,soul:200,regen:5,skin:{img:im,h:56,off:.6,lx:.58,lw:.21}};
START.archer="bow";BEST.archer="shadow";SETS.archer=SETS.assassin;TAL.archer=[["crit","Меткость","+3% крита",3],["dodge","Ловкость","+3% уворота",3],["dmg","Тетива","+1 урон за 2 очка",.5]];
WEAPONS.bow=Object.assign(mkW("Охотничий лук",2,.4,30,30,"140,255,170","Стреляет стрелами."),{cat:"shadow",price:50});WSK.bow=["knives","blink"];KIND.bow="thrust";TYPE.bow="bow";
const sh=weaponShape;weaponShape=function(id,col){if(id!=="bow")return sh(id,col);ctx.lineWidth=4;ctx.strokeStyle="#b98a50";ctx.beginPath();ctx.arc(4,0,18,-1.3,1.3);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle="#eee";ctx.beginPath();ctx.moveTo(9,-17);ctx.lineTo(9,17);ctx.stroke();};
const arrow=(p,o)=>G.shots.push(Object.assign({x:p.x,y:p.y+12,w:18,h:4,vx:p.face*650,vy:0,life:.7,dmg:WEAPONS.bow.dmg,col:"140,255,170",pierce:false,hit:new Set(),face:p.face},o));

// ---- сложность, комбо, цифры урона, ульта ----
let diff=+(ls("echo_diff")??1),combo=0,ult=0,rage=0,cool=0,nums=[];
const DIFF=["Лёгкая","Обычная","Кошмар"];
const re=resetEnemies;resetEnemies=function(){re();for(const e of G.enemies)e.hp=e.maxhp=Math.max(1,Math.round(e.maxhp*[.7,1,1.6][diff]));};
const hu=hurtPlayer;hurtPlayer=function(x){const p=G.p;if(diff===0&&p.inv<=0&&Math.random()<.35){p.inv=.8;return false;}const r=hu(x);if(r){combo=0;if(diff===2&&p.hp>1)p.hp--;}return r;};
const dm=damageEnemy;damageEnemy=function(e,d,dir,W){const h=e.hp;if(rage>0)d*=2;const r=dm(e,d,dir,W),n=h-e.hp;
 if(n>0){ult=Math.min(100,ult+Math.min(n,6)*2);if(nums.length<12)nums.push({x:e.x+e.w/2,y:e.y,n:Math.round(n),t:.7});if(n>=6)G.shake=Math.max(G.shake,6);}return r;};
const ke=killEnemy;killEnemy=function(e){ke(e);const p=G.p,k=e.type==="boss"?FOE[G.lvl][1]:e.kind!==undefined?["Стрелок","Щитоносец","Жук","Лекарь"][e.kind]:e.type==="flyer"?"Летун":"Ползун";
 p.seen[k]=(p.seen[k]||0)+1;if(++combo%5===0){p.geo+=combo;toast("Комбо ×"+combo+": +◆ "+combo,2);}};
function useUlt(){const p=G.p;if(ult<100||shop||menu||G.state!=="play"||p.dead){if(ult<100)toast("Ульта заряжена на "+Math.floor(ult)+"%",1);return;}
 ult=0;G.flash=.4;G.shake=10;sfx("thunder");const near=G.enemies.filter(e=>!e.dead&&e.state!=="wait"&&Math.abs(e.x-p.x)<480);
 if(cls==="warrior"){rage=8;p.inv=3;toast("Ярость!",2);return;}
 if(cls==="archer"){for(let i=0;i<14;i++)arrow(p,{x:p.x-280+i*42,y:p.y-220-i%3*40,w:6,h:20,vx:0,vy:600,dmg:6,pierce:true});}
 for(const e of near){burst(e.x+e.w/2,e.y+e.h/2,30,cls==="mage"?"#ff8a3c":"#ff5a96",320,.6,200);damageEnemy(e,cls==="mage"?14:cls==="assassin"?12:4,p.face);}
 toast({mage:"Метеор!",assassin:"Танец клонов!",archer:"Дождь стрел!"}[cls],2);}
addEventListener("keydown",e=>{if(e.code==="KeyG")useUlt();});
const ub=document.createElement("button");ub.type="button";ub.className="tb";ub.dataset.act="ult";ub.dataset.l="Ульта";ub.onpointerdown=e=>{e.preventDefault();useUlt();};document.getElementById("touch").appendChild(ub);
document.head.insertAdjacentHTML("beforeend",`<style>#touch .tb[data-act="ult"]{width:calc(14*var(--u));height:calc(14*var(--u));right:calc(env(safe-area-inset-right,0px) + 63*var(--u));bottom:calc(env(safe-area-inset-bottom,0px) + 40*var(--u));--i:none}#touch .tb.tb[data-act="ult"]::before{content:attr(data-v);width:auto;height:auto;background:none;font:700 calc(4*var(--u)) Inter,sans-serif;color:#ffd86a}</style>`);

// ---- лава и порталы, ежедневное испытание ----
const F=25*32,lava=()=>G.lvl%7===5&&!G.mode?(30+G.lvl%20)*32:0;
const gates=()=>G.lvl%4===2&&!G.mode?[15*32,70*32].filter(x=>!solidT(tileAt(x/32,24))):[];
const day=()=>new Date().toDateString(),RULES=["не больше 3 здоровья","без энергии для умений","враги вдвое крепче"],rule=()=>new Date().getDate()%3;
function daily(){const p=G.p;if(G.mode){toast("Сначала выйди из режима в лагере",2);return;}G.back=G.lvl;G.wave=0;G.wait=0;G.mode="arena";G.daily=true;placeAt(p,92,24);p.safeX=p.x;p.safeY=p.y;p.hp=p.maxhp;G.enemies=[];toast("Испытание: "+RULES[rule()]+". Выстой 5 волн",4);}
const st=step;step=function(dt){st(dt);const p=G.p;if(shop||menu||G.state!=="play"||!p||p.dead)return;
 rage-=dt;cool-=dt;nums=nums.filter(n=>(n.t-=dt)>0);for(const n of nums)n.y-=40*dt;
 const v=ult>=100?"★":Math.floor(ult)+"%";if(ub.dataset.v!==v)ub.dataset.v=v;
 const on=p.y+p.h>F-4,l=lava(),m=p.x+p.w/2;if(l&&on&&m>l&&m<l+96)hurtPlayer(l+48);
 const g=gates();if(g.length===2&&on&&cool<=0){const i=g.findIndex(x=>Math.abs(m-x-16)<14);if(i>=0){cool=2;p.x=g[1-i];p.safeX=p.x;burst(p.x+11,p.y+17,25,"#b07aff",180,.6,0);}}
 if(!G.mode)G.daily=false;else if(G.daily){const r=rule();if(r===0)p.hp=Math.min(p.hp,3);if(r===1)p.soul=0;if(r===2)for(const e of G.enemies)if(!e.x2){e.x2=1;e.hp=e.maxhp=e.maxhp*2;}
  if(G.wave>5&&ls("echo_daily")!==day()){ls("echo_daily",day());p.geo+=100;toast("Испытание пройдено: +◆ 100",4);}}};
const up=updatePlayer;updatePlayer=function(dt){const p=G.p,a=p.att;up(dt);if(p.att>a&&p.weapon==="bow"&&!p.armor)arrow(p);};
const dh=drawHUD;drawHUD=function(...a){ctx.save();if(G.state==="play"){const cx=G.cam.x,y=F-G.cam.y,l=lava();
  if(l){ctx.fillStyle="#ff5a1f";ctx.fillRect(l-cx,y-5,96,9);ctx.fillStyle="#ffd23a";for(let i=0;i<5;i++)ctx.fillRect(l-cx+8+i*19,y-7-Math.abs(Math.sin(G.t*3+i))*8,4,4);}
  const g=gates();if(g.length===2){ctx.strokeStyle="#b07aff";ctx.lineWidth=3;for(const x of g){ctx.beginPath();ctx.ellipse(x-cx+16,y-26,13,26,0,0,TAU);ctx.stroke();}}
  ctx.font="800 17px Inter,sans-serif";ctx.textAlign="center";ctx.fillStyle="#ffe27a";for(const n of nums)ctx.fillText("-"+n.n,n.x-cx,n.y-G.cam.y);
  if(combo>2)ctx.fillText("КОМБО ×"+combo,VW/2,118);}
 ctx.restore();dh(...a);};

// ---- музыка ----
let ac=null,music=ls("echo_music")!=="0",beat=0;
addEventListener("pointerdown",()=>{if(!ac)try{ac=new AudioContext();}catch(e){}else if(ac.state==="suspended")ac.resume();});
setInterval(()=>{if(!ac||!music||document.hidden||G.state!=="play")return;beat++;if(!G.bossActive&&beat%2)return;
 const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime,base=110*2**((Math.floor(G.lvl/10)*3%12)/12);
 o.type=G.bossActive?"sawtooth":"triangle";o.frequency.value=base*2**([0,3,7,10,12,7,5,3][beat%8]/12);
 v.gain.setValueAtTime(G.bossActive?.035:.05,t);v.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.5);},260);

// ---- книга: обучение, достижения, бестиарий, настройки ----
const HELP=["Слева джойстик, справа «Прыжок», «Удар», «Рывок» и два умения оружия.","«Ульта» заряжается, когда наносишь урон.","⛺ лагерь: кузнец, таланты, карта и режимы. 🛒 магазин оружия и бафов.","Здоровье восстанавливается само. Ударь жёлтую трещину 3 раза, чтобы открыть тайник."];
let tab="help";
function paint(){const p=G.p,kills=Object.values(p.seen).reduce((a,b)=>a+b,0),row=(n,t,x,a="")=>`<button data-a="${a}"><b>${n}</b><span>${t}</span><i>${x}</i></button>`;
 const ach=[["Первая кровь",kills,1],["Охотник",kills,100],["Истребитель",kills,1000],["Покоритель глубин",p.maxLvl+1,10],["Легенда",p.maxLvl+1,100],["Искатель сокровищ",Object.keys(p.owned).filter(i=>WEAPONS[i]?.secret).length,3],["Ветеран",p.lv,10],["Гладиатор",p.best,10]];
 const T={help:["Обучение",HELP.map((t,i)=>row("Шаг "+(i+1),t,"")).join("")],
  ach:["Достижения",ach.map(([n,v,m])=>row(n,Math.min(v,m)+" из "+m,v>=m?"✓ получено":"")).join("")],
  best:["Бестиарий",Object.entries(p.seen).map(([n,c])=>row(n,"побеждено: "+c,"")).join("")||"<p>Пока никого.</p>"],
  set:["Настройки",row("Музыка",music?"включена":"выключена","переключить","music")+row("Сложность: "+DIFF[diff],"Действует со следующего уровня","сменить","diff")+row("Испытание дня",RULES[rule()],ls("echo_daily")===day()?"награда получена":"начать: +◆ 100","daily")]};
 shop.innerHTML=`<header><b>КНИГА</b><button data-a="x">✕</button></header><nav>${Object.entries(T).map(([k,v])=>`<button data-k="${k}" class="${k===tab?"on":""}">${v[0]}</button>`).join("")}</nav><p></p><div class="list">${T[tab][1]}</div>`;}
function book(){if(shop)return closeShop();if(menu||G.state!=="play"||G.p.dead)return;shop=document.createElement("div");shop.id="shop";shop.addEventListener("touchmove",e=>e.stopPropagation());
 shop.onclick=e=>{const t=e.target.closest("button");if(!t)return;const a=t.dataset.a;if(t.dataset.k)tab=t.dataset.k;else if(a==="x")return closeShop();else if(a==="daily"){closeShop();return daily();}
  else if(a==="music"){music=!music;ls("echo_music",music?"1":"0");}else if(a==="diff"){diff=(diff+1)%3;ls("echo_diff",diff);}paint();};
 document.getElementById("stage").appendChild(shop);paint();}
const bb=document.createElement("button");bb.type="button";bb.className="mini";bb.textContent="📖";bb.title="Книга";bb.onclick=book;document.querySelector(".minibar").appendChild(bb);
const np=newPlayer;newPlayer=()=>{combo=ult=rage=0;return Object.assign(np(),{seen:{}});};
const ng=newGame;newGame=function(){ng();if(!menu||menu.querySelector(".df"))return;const b=document.createElement("button");b.type="button";b.className="df";b.style.cssText="flex:none;padding:4px 16px";b.textContent="Сложность: "+DIFF[diff];
 b.onclick=e=>{e.stopPropagation();diff=(diff+1)%3;ls("echo_diff",diff);b.textContent="Сложность: "+DIFF[diff];};menu.appendChild(b);};
// обучение при первом запуске
const w=setInterval(()=>{if(G.state==="play"&&!menu&&!shop){clearInterval(w);if(!ls("echo_help")){ls("echo_help","1");book();}}},500);
}
