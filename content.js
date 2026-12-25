"use strict";
{
// ---- легендарное оружие из тайников ----
for(const[id,name,cat,type,dmg,cd,len,col,sk]of[["sunblade","Клинок Солнца","steel","big",5,.5,110,"255,215,80","boom slam"],["worldsplit","Раскол миров","steel","axe",6,.7,94,"255,120,60","slam whirl"],
 ["moonfang","Клыки Луны","shadow","dagger",3,.18,64,"190,215,255","knives blink"],["soulreap","Жнец душ","shadow","scythe",5,.5,112,"120,255,190","whirl void"],
 ["phoenix","Посох Феникса","magic","staff",4,.4,108,"255,140,50","fire storm"],["eternity","Сфера Вечности","magic","orb",4,.34,100,"140,255,250","storm blink"]]){
 WEAPONS[id]=Object.assign(mkW(name,dmg,cd,len,48,col,""),{cat,secret:true,price:999});TYPE[id]=type;WSK[id]=sk.split(" ");KIND[id]=type==="dagger"?"dual":type==="scythe"||type==="staff"?"sweep":type==="orb"?"slash":"heavy";
 WEAPONS[id].desc="Легендарное оружие из тайника.";}
window.TAL={assassin:[["crit","Клинок","+3% крита",3],["dodge","Тень","+3% уворота",3],["dmg","Яд","+1 урон за 2 очка",.5]],
 mage:[["skill","Огонь","+1 урон умений за 2 очка",.5],["slow","Лёд","+8% шанс заморозить врага",8],["en","Тайна","+15 энергии",15]],
 warrior:[["hp","Крепость","+1 здоровье",1],["dmg","Ярость","+1 урон за 2 очка",.5],["leech","Вампиризм","+4% лечения за убийство",4]]};
const tal=(p,k)=>Math.floor(TAL[cls].reduce((s,[key,,,v],i)=>s+(key===k?v*(p.tal[cls+i]||0):0),0));
const roll=n=>Math.random()*100<n;
const np=newPlayer;newPlayer=()=>{if(G)G.mode=null;return Object.assign(np(),{xp:0,lv:1,tp:0,tal:{},up:{},pet:false,best:0,maxLvl:0});};

// ---- новые враги ----
const KINDS=[["shoot","➶","#ffb04a"],["guard","⛨","#7fc8ff"],["bomb","✹","#ff5050"],["heal","✚","#6dff8a"]];
const re=resetEnemies;resetEnemies=function(){re();let i=G.lvl;for(const e of G.enemies){if(e.type==="boss"){if(G.lvl%10===9)e.hp=e.maxhp=Math.round(e.maxhp*1.8);}else if(i++%2===0)e.kind=(i>>1)%4;}Q={hit:false,t:0,done:false,crack:0};};
let Q={hit:false,t:0,done:false,crack:0};
const ue=updateEnemy;updateEnemy=function(e,dt){ue(e,dt);const p=G.p;if(e.kind===undefined||e.dead)return;const k=KINDS[e.kind][0],x=e.x+e.w/2,y=e.y+e.h/2,dx=p.x+11-x,dy=p.y+17-y,d=Math.hypot(dx,dy);
 e.ct=(e.ct||0)+dt;if(k==="shoot"&&e.ct>2.5&&d<420){e.ct=0;haz(x,y,dx/d*190,dy/d*190,"#ffb04a",.3);}
 if(k==="heal"&&e.ct>3){e.ct=0;for(const o of G.enemies)if(o!==e&&o.type!=="boss"&&Math.hypot(o.x-e.x,o.y-e.y)<220&&o.hp<o.maxhp){o.hp=Math.min(o.maxhp,o.hp+2);burst(o.x+o.w/2,o.y,8,"#6dff8a",80,.5,-60);}}
 if(k==="bomb"&&d<60){ring(x,y,8,170,"#ff5050",.45);killEnemy(e);}};
const de=drawEnemy;drawEnemy=function(e){de(e);if(e.kind===undefined)return;const[,s,c]=KINDS[e.kind];ctx.fillStyle=c;ctx.font="700 18px sans-serif";ctx.textAlign="center";ctx.fillText(s,e.x+e.w/2,e.y-8);};
const dm=damageEnemy;damageEnemy=function(e,d,dir,W){const p=G.p;
 d+=W?(p.up[p.weapon]||0)+tal(p,"dmg"):tal(p,"skill");if(roll(tal(p,"crit")))d*=2;if(roll(tal(p,"slow")))e.stun=Math.max(e.stun,.6);
 if(e.kind===1&&W&&dir===-e.face)d=Math.max(1,Math.floor(d/3));return dm(e,d,dir,W);};
const hu=hurtPlayer;hurtPlayer=function(x){const p=G.p;if(p.inv<=0&&roll(tal(p,"dodge"))){p.inv=.8;toast("Уворот!",.8);return false;}const r=hu(x);if(r)Q.hit=true;return r;};
const ke=killEnemy;killEnemy=function(e){ke(e);const p=G.p;if(roll(tal(p,"leech"))&&p.hp<p.maxhp)p.hp++;
 p.xp+=e.type==="boss"?10:1;if(p.xp>=8+p.lv*4){p.xp=0;p.lv++;p.tp++;toast("Уровень героя "+p.lv+"! Очко талантов в лагере ⛺",3);}
 if(e.type==="boss"&&!G.mode){let g=0;if(!Q.hit)g+=20;if(Q.t<60)g+=15;if(g){p.geo+=g;toast("Задания выполнены: +◆ "+g,3);}}};

// ---- тайники, ловушки, питомец, режимы ----
const crackX=()=>(20+G.lvl*13%45)*32,FLOOR=25*32;
function toArena(){placeAt(G.p,92,24);G.p.safeX=G.p.x;G.p.safeY=G.p.y;G.p.hp=G.p.maxhp;}
function go(l){G.lvl=l-1;nextLevel();}
function leave(){const b=G.back;G.mode=null;go(b);}
const st=step;step=function(dt){st(dt);const p=G.p;if(shop||menu||G.state!=="play"||!p)return;
 if(p.dead){if(G.mode)G.died=true;return;}if(G.died){G.died=false;if(G.mode)return leave();}
 if(!G.mode)p.maxLvl=Math.max(p.maxLvl,G.lvl);if(G.bossActive)Q.t+=dt;
 if(G.mode==="arena"&&!G.enemies.length&&(G.wait=(G.wait||0)+dt)>1.5){G.wait=0;const n=++G.wave;p.best=Math.max(p.best,n);p.geo+=n*2;toast("Волна "+n,2);
  for(let i=0;i<Math.min(2+n,9);i++){const e=mkEnemy(i%3?"crawler":"flyer",88+i*2,i%3?24:19);e.hp=e.maxhp=2+Math.floor(n/2);if(i%2)e.kind=(i+n)%4;G.enemies.push(e);}}
 if(G.mode==="rush"&&G.bossDead&&(G.wait=(G.wait||0)+dt)>2){G.wait=0;if(G.lvl>=MAPS.length-1)return leave();p.geo+=10;go(G.lvl+1);toArena();}
 if(G.lvl%3===1&&!G.bossActive&&(G.rock=(G.rock||0)+dt)>3.5){G.rock=0;hz(p.x+(Math.random()-.5)*120,p.y-230,0,260,"#d8b98a",.7,11);}
 if(G.lvl%3===0&&!G.mode&&!Q.done&&p.att>0&&!Q.swing&&Math.abs(p.x-crackX())<70&&p.y+p.h>FLOOR-60){Q.crack++;sfx("hit");burst(crackX(),FLOOR-25,14,"#ffe27a",160,.5,200);
  if(Q.crack>=3){Q.done=true;const id=Object.keys(WEAPONS).find(i=>WEAPONS[i].secret&&!p.owned[i]&&WEAPONS[i].cat===BEST[cls])||Object.keys(WEAPONS).find(i=>WEAPONS[i].secret&&!p.owned[i]);
   if(id){p.owned[id]=true;p.weapon=id;toast("Тайник! Легендарное оружие: "+WEAPONS[id].name,4);}else{p.geo+=60;toast("Тайник: +◆ 60",3);}}}
 Q.swing=p.att>0;
 if(p.pet&&(G.petT=(G.petT||0)+dt)>2){const e=G.enemies.find(e=>!e.dead&&e.state!=="wait"&&Math.hypot(e.x-p.x,e.y-p.y)<300);if(e){G.petT=0;damageEnemy(e,1,p.face);burst(e.x+e.w/2,e.y+e.h/2,10,"#9ff6ff",150,.4,0);}}};
const dh=drawHUD;drawHUD=function(...a){const p=G.p,cx=G.cam.x,cy=G.cam.y;ctx.save();
 if(G.state==="play"){
  if(G.lvl%3===0&&!Q.done&&!G.mode){const x=crackX()-cx,y=FLOOR-cy;ctx.strokeStyle="#ffe27a";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y-14);ctx.lineTo(x+5,y-25);ctx.lineTo(x-4,y-42);ctx.stroke();}
  if(p.pet){const x=p.x-cx-18*p.face,y=p.y-cy-6+Math.sin(G.t*4)*5;ctx.fillStyle="#9ff6ff";ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();ctx.fillStyle="#123";ctx.fillRect(x-3,y-2,2,3);ctx.fillRect(x+1,y-2,2,3);}
  if(G.lvl%5===4){const x=p.x-cx+11,y=p.y-cy+17,g=ctx.createRadialGradient(x,y,80,x,y,300);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.9)");ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);}}
 ctx.restore();dh(...a);};

// ---- лагерь ----
const LORE=["Здесь всё началось: эхо зовёт вниз.","Шахтёры ушли и не вернулись.","Вода помнит имена павших.","Король запечатал эти врата.","Тут куют оружие из теней.","Звёзды падают прямо в бездну.","Маги искали здесь вечность.","Кости великанов держат своды.","Свет гаснет. Не останавливайся.","У трона ждёт тот, чьё эхо ты слышишь."];
let tab="smith";
function paint(){const p=G.p,w=WEAPONS[p.weapon],u=p.up[p.weapon]||0,b=(a,n,t,x)=>`<button data-a="${a}"><b>${n}</b><span>${t}</span><i>${x}</i></button>`;
 const T={smith:["Лагерь",b("up","Кузнец: "+w.name+" +"+u,"Каждое улучшение даёт +1 к урону",u<5?"◆ "+30*(u+1):"максимум")+b("pet","Торговец: дух-питомец","Атакует врагов и притягивает кристаллы",p.pet?"с тобой":"◆ 100")+b("","Старик у костра",LORE[Math.floor(G.lvl/10)],"Задания: без урона +◆20, босс за 60 с +◆15")],
  tal:["Таланты",TAL[cls].map(([,n,t],i)=>b("t"+i,n+" "+(p.tal[cls+i]||0)+"/5",t,"вложить очко")).join("")],
  map:["Карта мира",Array.from({length:10},(_,i)=>b("m"+i,"Область "+(i+1),LORE[i],p.maxLvl>=i*10?"уровни "+(i*10+1)+"–"+(i*10+10):"закрыта")).join("")],
  mode:["Режимы",G.mode?b("exit","Выйти из режима","Вернуться в приключение","выйти"):b("arena","Арена выживания","Волны врагов. Рекорд: "+p.best,"начать")+b("rush","Босс-раш","Все боссы подряд","начать")]};
 shop.innerHTML=`<header><b>ЛАГЕРЬ</b><span>◆ ${p.geo} · герой ур. ${p.lv} · очки ${p.tp}</span><button data-a="x">✕</button></header><nav>${Object.entries(T).map(([k,v])=>`<button data-k="${k}" class="${k===tab?"on":""}">${v[0]}</button>`).join("")}</nav><p></p><div class="list">${T[tab][1]}</div>`;}
function act(a){const p=G.p;
 if(a==="x")return closeShop();
 if(a==="up"){const u=p.up[p.weapon]||0,c=30*(u+1);if(u<5&&p.geo>=c){p.geo-=c;p.up[p.weapon]=u+1;sfx("geo");}}
 if(a==="pet"&&!p.pet&&p.geo>=100){p.geo-=100;p.pet=true;p.has.magnet=true;sfx("geo");}
 if(a[0]==="t"){const i=+a[1],k=cls+i,[key,,,v]=TAL[cls][i];if(p.tp>0&&(p.tal[k]||0)<5){p.tp--;p.tal[k]=(p.tal[k]||0)+1;if(key==="hp"){p.maxhp++;p.hp++;}if(key==="en")p.maxSoul+=v;}}
 if(a[0]==="m"&&a.length>1&&!G.mode&&p.maxLvl>=+a.slice(1)*10){closeShop();return go(+a.slice(1)*10);}
 if(a==="exit"){closeShop();return leave();}
 if(a==="arena"||a==="rush"){closeShop();G.back=G.lvl;G.wave=0;G.wait=0;if(a==="rush")go(0);G.mode=a;toArena();if(a==="arena")G.enemies=[];return;}
 paint();}
const open=()=>{if(shop)return closeShop();if(menu||G.state!=="play"||G.p.dead)return;shop=document.createElement("div");shop.id="shop";shop.addEventListener("touchmove",e=>e.stopPropagation());
 shop.onclick=e=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.k){tab=t.dataset.k;paint();}else act(t.dataset.a);};document.getElementById("stage").appendChild(shop);paint();};
const c=document.createElement("button");c.type="button";c.className="mini";c.textContent="⛺";c.title="Лагерь";c.onclick=open;document.querySelector(".minibar").appendChild(c);
}
