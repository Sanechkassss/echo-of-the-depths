"use strict";
// ---------- классы ----------
const img=src=>Object.assign(new Image(),{src});
const CLS={
 assassin:{name:"Убийца",info:"25% шанс крита ×2, рывок вдвое чаще",hp:5,soul:200,regen:4,skin:SKIN},
 mage:{name:"Маг",info:"Энергия 300, быстро восстанавливается, умения дешевле и сильнее",hp:4,soul:300,regen:12,skin:{img:img(ART_mage),h:62,off:.5,lx:.3,lw:.2}},
 warrior:{name:"Воин",info:"Здоровье 8, удар +1, щит гасит один удар раз в 8 с",hp:8,soul:160,regen:3,skin:{img:img(ART_war),h:64,off:.5,lx:.28,lw:.22,amp:.35}}};
let cls="assassin";
// ---------- умения оружия ----------
const shot=(p,o)=>G.shots.push(Object.assign({x:p.x,y:p.y+10,w:20,h:10,vx:p.face*600,vy:0,life:.8,dmg:2,pierce:true,hit:new Set(),face:p.face},o));
const fan=(col,spread)=>p=>{for(let i=-2;i<=2;i++)shot(p,{vy:i*spread,col});sfx("slash");};
const SK={
 lunge:["Выпад",p=>{p.inv=Math.max(p.inv,.4);p.dash=.18;shot(p,{y:p.y-4,w:60,h:42,vx:p.face*700,life:.22,dmg:3,col:"255,90,150"});sfx("slash");}],
 shield:["Щит",p=>{p.shield=3;sfx("heal");}],
 slam:["Обвал",p=>{p.slam=true;if(p.ground){p.vy=-500;p.ground=false;}}],
 whirl:["Вихрь",p=>{p.whirl=1.5;p.tick=0;}],
 wave:["Волна",p=>castNova(p,130,2)],
 boom:["Взрыв",p=>{castNova(p,100,3);burst(p.x+11,p.y+17,40,"#ff7a45",300,.7,0);}],
 bolt:["Молния",p=>{p.soul+=33;castSpark(p);}],
 storm:["Гроза",p=>{for(const e of[...G.enemies])if(Math.hypot(e.x-p.x,e.y-p.y)<330){burst(e.x+e.w/2,e.y,24,"#9ff6ff",260,.5,300);damageEnemy(e,2,p.face);}p.sk=3;sfx("thunder");G.flash=.3;}],
 blink:["Скачок",p=>{burst(p.x+11,p.y+17,18,"#c56bff",150,.4,0);for(let i=0;i<16;i++){const x=p.x+p.face*10,edge=x+(p.face>0?p.w:0);if([2,p.h/2,p.h-2].some(d=>solidT(tileAt(Math.floor(edge/T),Math.floor((p.y+d)/T)))))break;p.x=x;}p.inv=Math.max(p.inv,.3);}],
 knives:["Клинки",fan("190,255,200",110)],spears:["Копья",fan("200,225,255",45)],fire:["Пламя",fan("255,150,80",150)],void:["Бездна",fan("200,120,255",110)]};
const WSK={nail:["lunge","shield"],hammer:["slam","bolt"],spear:["spears","lunge"],scythe:["whirl","wave"],flame:["fire","boom"],dagger:["knives","blink"],axe:["slam","whirl"],light:["bolt","shield"],voidedge:["void","blink"],glaive:["bolt","storm"],claws:["lunge","whirl"]};
const skills=p=>WSK[p.weapon]||WSK.nail;
for(const id in WSK)if(WEAPONS[id])WEAPONS[id].desc=(WEAPONS[id].desc||"")+" Умения: "+WSK[id].map(k=>SK[k][0]).join(", ")+".";

const np=newPlayer;newPlayer=()=>{const p=np(),c=CLS[cls];return Object.assign(p,{hp:c.hp,maxhp:c.hp,soul:c.soul/2,maxSoul:c.soul,calm:0,block:0,got:0});};
addSoul=n=>{const p=G.p;p.soul=Math.min(p.maxSoul,p.soul+n);};
const rs=respawnPlayer;respawnPlayer=function(){rs();G.p.soul=G.p.maxSoul/2;};
const hurt=hurtPlayer;hurtPlayer=function(x){const p=G.p;
 if(cls==="warrior"&&p.block<=0&&p.inv<=0&&p.shield<=0&&!p.dead&&!p.rest&&!p.armor){p.block=8;p.inv=1;sfx("hit");burst(p.x+11,p.y+17,20,"#ff6a5a",220,.5,0);toast("Блок!",1);return false;}
 const r=hurt(x);if(r)p.calm=0;return r;};
const dm=damageEnemy;damageEnemy=function(e,d,dir,W){
 if(cls==="assassin"&&Math.random()<.15){d*=2;burst(e.x+e.w/2,e.y,10,"#ff5a96",220,.4,0);}
 if(cls==="warrior"&&W||cls==="mage"&&!W)d+=1;return dm(e,d,dir,W);};

const up=updatePlayer;updatePlayer=function(dt){const p=G.p,pr=input.pressed;let k=-1;
 if(!p.armor){k=pr.spell?0:pr.nova?1:-1;for(const a of["spell","nova","shield","slam","whirl","fan"])pr[a]=false;}
 input.down.heal=false;const cd=p.dashCd;up(dt);if(p.dead)return;
 if(cls==="assassin"&&p.dashCd>cd)p.dashCd*=.5;
 const c=CLS[cls];p.block-=dt;p.soul=Math.min(p.maxSoul,p.soul+c.regen*dt);
 // самоисцеление: 4 с без урона — +1 здоровье
 if(p.hp<p.maxhp&&(p.calm+=dt)>=4){p.calm=0;p.hp++;burst(p.x+11,p.y+14,12,"#7dff8a",120,.6,-60);}else if(p.hp>=p.maxhp)p.calm=0;
 const n=["spark","nova","shield"].filter(a=>p.has[a]).length;if(n>p.got){p.maxSoul+=30*(n-p.got);p.got=n;}
 if(k>=0&&!(p.sk>0)){const cost=cls==="mage"?35:40;if(p.soul<cost)toast("Мало энергии",1);else{p.soul-=cost;p.sk=.6;SK[skills(p)[k]][1](p);}}
 if(cls!=="assassin"&&Math.random()<.12)burst(p.x+Math.random()*22,p.y+Math.random()*30,1,cls==="mage"?"#c58bff":"#ff6a4a",40,.6,-90);};

let sig="";syncPad=function(){const p=G.p;if(!p)return;const s=p.weapon+(p.armor?p.form:"");if(s===sig)return;sig=s;
 ["spell","nova","shield"].forEach((a,i)=>{const b=document.querySelector(`[data-act="${a}"]`);if(b)b.textContent=p.armor?["Луч","Волна"][i]:SK[skills(p)[i]][0];});};

// ---------- выбор класса ----------
let menu=null;const start=newGame;
function pick(id){if(!menu)return;menu.remove();menu=null;cls=id;SKIN=CLS[id].skin;initAudio();start();sig="";toast(CLS[id].name+": "+CLS[id].info,4);}
newGame=function(){if(menu)return;menu=document.createElement("div");menu.id="cls";
 menu.innerHTML="<b>ВЫБЕРИ КЛАСС</b><div>"+Object.entries(CLS).map(([id,c])=>`<button type="button" data-c="${id}"><img src="${c.skin.img.src}" alt=""><b>${c.name}</b><span>${c.info}</span></button>`).join("")+"</div>";
 menu.onclick=e=>{const b=e.target.closest("button");if(b)pick(b.dataset.c);};
 document.getElementById("stage").appendChild(menu);};
addEventListener("keydown",e=>{const i=["Digit1","Digit2","Digit3"].indexOf(e.code);if(i>=0)pick(Object.keys(CLS)[i]);});

// ---------- стартовое оружие класса ----------
Object.assign(WEAPONS,{staff:mkW("Кристальный посох",1,.38,96,40,"190,130,255","Посох мага: длинный удар."),
 greatsword:mkW("Рунный меч",2,.46,100,52,"255,80,70","Тяжёлый меч воина. Урон 2.")});
WSK.staff=["bolt","storm"];WSK.greatsword=["slam","shield"];KIND.staff="sweep";KIND.greatsword="heavy";
for(const id of["staff","greatsword"])WEAPONS[id].desc+=" Умения: "+WSK[id].map(k=>SK[k][0]).join(", ")+".";
const START={assassin:"dagger",mage:"staff",warrior:"greatsword"};
const np2=newPlayer;newPlayer=()=>{const p=np2(),w=START[cls];p.owned[w]=true;p.weapon=w;
 for(const id of["staff","greatsword"]){const i=INV_ORDER.indexOf(id);if(i>=0)INV_ORDER.splice(i,1);}
 if(!INV_ORDER.includes(w))INV_ORDER.unshift(w);return p;};
const shape=weaponShape;weaponShape=function(id,col){if(id!=="staff"&&id!=="greatsword")return shape(id,col);
 const poly=(f,a)=>{ctx.fillStyle=f;ctx.beginPath();a.forEach((q,i)=>ctx[i?"lineTo":"moveTo"](q[0],q[1]));ctx.closePath();ctx.fill();ctx.stroke();},c="rgb("+col+")";
 ctx.strokeStyle="#160c22";ctx.lineWidth=1.5;
 if(id==="staff"){poly("#6d6480",[[-14,-2],[32,-2],[32,2],[-14,2]]);poly("#6d6480",[[28,-3],[40,-10],[36,-2],[36,2],[40,10],[28,3]]);poly(c,[[34,0],[42,-6],[52,0],[42,6]]);}
 else{poly("#6b2a2a",[[-10,-2],[4,-2],[4,2],[-10,2]]);poly("#9aa0ac",[[4,-10],[8,-10],[8,10],[4,10]]);poly(c,[[8,-7],[42,-8],[54,0],[42,8],[8,7]]);}};
const icon=drawInvIcon;drawInvIcon=function(id,x,y,have){if(id!=="staff"&&id!=="greatsword")return icon(id,x,y,have);
 ctx.save();ctx.translate(x-18,y+18);ctx.rotate(-Math.PI/4);weaponShape(id,WEAPONS[id].col);ctx.restore();};
// значок в углу показывает оружие в руке
drawInvButton=function(){ctx.fillStyle="rgba(5,8,16,.7)";ctx.fillRect(VW-62,10,48,48);ctx.strokeStyle="#2b3556";ctx.lineWidth=1.5;ctx.strokeRect(VW-62,10,48,48);
 ctx.save();ctx.translate(VW-38,34);ctx.scale(.6,.6);drawInvIcon(G.p.weapon,0,0,true);ctx.restore();};
