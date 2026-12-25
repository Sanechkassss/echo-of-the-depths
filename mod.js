let SKIN={img:HERO,h:56,off:.6,lx:.58,lw:.21};
"use strict";
// ---------- управление ----------
G.haz=[];
Object.assign(KEYMAP,{KeyG:"slam",KeyH:"whirl",KeyT:"fan"});
(()=>{const j=document.getElementById("joy"),k=j.firstElementChild;let id=null;
let box=null,knob="",wait=false;
const set=(x,y)=>{setAct("left",x<-.3);setAct("right",x>.3);setAct("up",y<-.6);setAct("down",y>.6);knob=`translate3d(${x*70}%,${y*70}%,0)`;if(!wait){wait=true;requestAnimationFrame(()=>{wait=false;k.style.transform=knob;});}};
const mv=e=>{if(e.pointerId!==id)return;const r=box;let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.max(1,Math.hypot(x,y));set(x/l,y/l);};
const z=document.getElementById("zone"),home=()=>{id=null;set(0,0);j.style.left=j.style.bottom="";};
// джойстик появляется там, где коснулся палец
const down=e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;const el=e.currentTarget;el.setPointerCapture(id);
 if(el===z){const o=j.parentElement.getBoundingClientRect(),h=j.offsetWidth/2;j.style.left=Math.max(0,e.clientX-o.left-h)+"px";j.style.bottom=Math.max(0,o.bottom-e.clientY-h)+"px";}
 box=j.getBoundingClientRect();initAudio();input.pressed.start=true;mv(e);};
for(const el of[z,j]){el.addEventListener("pointerdown",down);el.addEventListener("pointermove",mv);for(const n of["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,e=>{if(e.pointerId===id)home();});}})();

// ---------- оружие ----------
const mkW=(name,dmg,cd,w,h,col,desc)=>({name,dmg,dur:.2,cd,soul:12,col,lw:12,r:w*.7,desc,side:{w,h,oy:-10},up:{ox:-22,oy:-w+8,w:h,h:w},down:{ox:-22,oy:-8,w:h,h:w}});
Object.assign(WEAPONS,{voidedge:mkW("Клинок пустоты",2,.36,80,50,"200,120,255","Фиолетовый клинок. Урон 2."),
 glaive:mkW("Грозовая глефа",2,.46,124,40,"120,220,255","Самый длинный удар. Урон 2."),
 claws:mkW("Когти тени",1,.14,48,40,"255,90,150","Молниеносные удары вблизи.")});
const oldNew=newPlayer;newPlayer=()=>{const p=oldNew();Object.assign(p.owned,{voidedge:1,glaive:1,claws:1});return p;};
const oldIcon=drawInvIcon;drawInvIcon=function(id,x,y,have){if(!["voidedge","glaive","claws"].includes(id))return oldIcon(id,x,y,have);
 ctx.strokeStyle="rgb("+WEAPONS[id].col+")";ctx.lineWidth=5;ctx.beginPath();
 for(let i=0;i<(id==="claws"?3:1);i++){ctx.moveTo(x-20+i*10,y+20);ctx.lineTo(x+4+i*10,y-22);}
 if(id==="glaive")ctx.arc(x+10,y-16,12,-2,1);ctx.stroke();};

// ---------- уровни ----------
THEMES.push({name:"Кристальная бездна",sky:["#12061f","#4b2175"],far:"#32145a",near:"#1f0b3a",rock:[60,38,90],top:"#d18cff",dot:"#e6b8ff",fall:-20,dark:"rgba(10,3,20,.35)"},
 {name:"Пески забвения",sky:["#3a1c10","#d18a45"],far:"#9a5c30",near:"#6e3c20",rock:[140,100,55],top:"#ffe09a",dot:"#ffe6b0",fall:25,dark:"rgba(30,15,3,.2)"},
 {name:"Грозовой шпиль",sky:["#060a14","#34465f"],far:"#222f45",near:"#121a2a",rock:[50,60,75],top:"#9ff6ff",dot:"#9fc4ff",fall:380,dark:"rgba(3,6,14,.4)"});
MAPS.push({roof:6,blocks:[[12,14,23],[15,18,21],[36,39,22],[58,60,22],[61,64,20]],ledges:[[23,22],[28,19],[45,22],[50,20],[70,22],[75,19]],pits:[[22,26],[44,48],[69,72]]},
 {roof:8,blocks:[[10,12,22],[24,30,23],[31,34,21],[50,53,22],[66,68,22],[69,72,20]],ledges:[[17,22],[40,22],[44,19],[59,21],[77,21]],pits:[[16,20],[39,43],[58,62]]},
 {roof:3,blocks:[[10,13,22],[14,17,19],[18,21,16],[34,37,19],[52,55,22],[56,59,19],[74,77,22]],ledges:[[26,18],[42,20],[47,22],[64,20],[69,22]],pits:[[25,29],[41,45],[63,67]]});
const oldBg=drawBackground;drawBackground=function(ox,oy){const l=G.lvl||0;if(l<4)return oldBg(ox,oy);const th=THEMES[l],g=ctx.createLinearGradient(0,0,0,VH);
 g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 [[.2,th.far,230,1],[.45,th.near,170,.7]].forEach(([f,c,sp,k])=>{ctx.fillStyle=c;for(let i=Math.floor(ox*f/sp)-1;i*sp-ox*f<VW+sp;i++){const x=i*sp-ox*f,h=(160+hash(i,sp)*220)*k;ctx.beginPath();
  if(l===4){ctx.moveTo(x,VH);ctx.lineTo(x+20,VH-h*.8);ctx.lineTo(x+55,VH-h);ctx.lineTo(x+80,VH);}
  else if(l===5){ctx.moveTo(x-80,VH);ctx.quadraticCurveTo(x+sp/2,VH-h,x+sp+80,VH);}
  else{ctx.rect(x+40,VH-h,46,h);ctx.moveTo(x+30,VH-h);ctx.lineTo(x+63,VH-h-80);ctx.lineTo(x+96,VH-h);}ctx.fill();}});
 ctx.fillStyle=th.dot;for(let i=0;i<60;i++){const x=(hash(i,1)*VW-ox*.3%VW+VW)%VW,y=((hash(i,3)*VH+G.t*th.fall)%VH+VH)%VH;ctx.fillRect(x,y,l===6?1:3,l===6?14:3);}};

// ---------- способности врагов ----------
const FOE=[["#ff7a45","Страж эха","эхо-залп"],["#8fe4ff","Ледяной титан","град сосулек"],["#ff5a1f","Пепельный тиран","огненный веер"],["#8ee06a","Матерь спор","призыв роя"],
 ["#c56bff","Владыка пустоты","телепорт"],["#ffc85a","Царь песков","песчаная буря"],["#6ff2ff","Повелитель грозы","удары молний"]];
const boss=()=>G.enemies.find(e=>e.type==="boss");
const haz=(x,y,vx,vy,col,delay,r)=>G.haz.push({x,y,vx,vy,col,delay:delay||0,r:r||8,life:4});
const aim=(e,a,s,col)=>{const x=e.x+e.w/2,y=e.y+e.h/2,t=Math.atan2(G.p.y+17-y,G.p.x+11-x)+a;haz(x,y,Math.cos(t)*s,Math.sin(t)*s,col);};
const oldReset=resetEnemies;resetEnemies=function(){G.haz=[];G.p&&(G.p.slow=0);oldReset();};
const oldEnemy=updateEnemy;updateEnemy=function(e,dt){const l=G.lvl||0,p=G.p,c=FOE[l][0];e.cd=(e.cd===undefined?2+Math.random()*2:e.cd)-dt;
 const near=Math.abs(p.x-e.x)<420;
 if(e.type==="boss"){if(G.bossActive&&e.cd<=0){e.cd=e.hp<e.maxhp/2?2.6:4;
   if(l===0)for(let i=0;i<8;i++)aim(e,i*TAU/8,190,c);
   if(l===1)for(let i=-3;i<=3;i++)haz(p.x+i*70,13*T,0,330,c,.6+Math.abs(i)*.12,10);
   if(l===2)for(let i=-2;i<=2;i++)aim(e,i*.25,260,c);
   if(l===3&&G.enemies.length<5){const m=mkEnemy("flyer",Math.floor(e.x/T),18);m.cd=9;G.summon=m;}
   if(l===4){burst(e.x+32,e.y+36,30,c,260,.6,0);e.x=Math.max(86*T,Math.min(104*T,p.x-p.face*110));aim(e,0,240,c);}
   if(l===5){G.wind={t:2,d:p.x<e.x?-1:1};for(let i=0;i<5;i++)haz(e.x,18*T+i*44,(p.x<e.x?-1:1)*230,0,c,i*.25);}
   if(l===6)for(let i=-1;i<=1;i++)haz(p.x+i*96,p.y,0,0,c,.8,26);}}
 else{
   if(l===0&&e.type==="crawler"&&e.ground&&e.cd<=0&&near){e.vy=-520;e.cd=2;}
   if(l===4&&e.cd<=0&&near){aim(e,0,220,c);e.cd=2.8;}
   if(l===5){e.hidden=e.cd<1.2;if(e.cd<=0)e.cd=4;}
   if(l===6&&e.cd<=0&&near){burst(e.x,e.y,12,c,160,.4,0);const nx=e.x+(p.x>e.x?80:-80);if(!solidT(tileAt(Math.floor((nx+14)/T),Math.floor((e.y+10)/T))))e.x=nx;e.cd=3;}}
 if(e.hidden){e.flash=0;return;}
 const hp=p.hp;oldEnemy(e,dt);if(l===1&&p.hp<hp)p.slow=2.5;};
const oldDmg=damageEnemy;damageEnemy=function(e,...a){if(!e.hidden)oldDmg(e,...a);};
const oldKill=killEnemy;killEnemy=function(e){oldKill(e);if(e.type==="boss"){G.haz=[];return;}const x=e.x+e.w/2,y=e.y+e.h/2;
 if(G.lvl===2)for(const d of[-1,1])haz(x,y,d*170,-80,FOE[2][0],.25);
 if(G.lvl===3)haz(x,y,0,0,FOE[3][0],.5,34);};
const oldPl=updatePlayer;updatePlayer=function(dt){const p=G.p,x=p.x;oldPl(dt);if(p.dead)return;
 if(p.slow>0){p.slow-=dt;p.x=x+(p.x-x)*.55;}
 if(G.wind&&G.wind.t>0){G.wind.t-=dt;p.vx+=G.wind.d*900*dt;}
 // новые умения
 p.sk=Math.max(0,(p.sk||0)-dt);p.whirl=Math.max(0,(p.whirl||0)-dt);
 if(p.whirl>0&&(p.tick-=dt)<=0){p.tick=.3;castNova(p,80,1);}
 if(p.slam&&p.ground){p.slam=false;castNova(p,150,4);}else if(p.slam)p.vy=900;
 const k=["slam","whirl","fan"].find(k=>input.pressed[k]);
 if(k&&p.sk<=0){if(p.soul<33){toast("Мало энергии: бей врагов",1.5);return;}p.soul-=33;p.sk=.5;
  if(k==="slam"){p.slam=true;if(p.ground)p.vy=-500,p.ground=false;}
  if(k==="whirl"){p.whirl=1.5;p.tick=0;}
  if(k==="fan"){for(let i=-2;i<=2;i++)G.shots.push({x:p.x,y:p.y+10,w:20,h:10,vx:p.face*600,vy:i*110,life:.8,dmg:2,col:"210,120,255",pierce:true,hit:new Set(),face:p.face});sfx("thunder");}}};
const oldShots=updateShots;updateShots=function(dt){oldShots(dt);const p=G.p;
 if(G.summon){G.enemies.push(G.summon);G.summon=null;}
 for(const h of G.haz){if(h.delay>0){h.delay-=dt;continue;}h.life-=(h.vx||h.vy)?dt:dt*6;h.x+=h.vx*dt;h.y+=h.vy*dt;
  if(!p.dead&&Math.hypot(p.x+11-h.x,p.y+17-h.y)<h.r+10)hurtPlayer(h.x);}
 G.haz=G.haz.filter(h=>h.life>0&&h.y<26*T);};
const oldFx=drawEffects;drawEffects=function(){oldFx();for(const h of G.haz){ctx.fillStyle=ctx.strokeStyle=h.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,TAU);
 if(h.delay>0){ctx.globalAlpha=.6;ctx.stroke();}else ctx.fill();ctx.globalAlpha=1;}};

// ---------- внешность врагов ----------
function orn(x,y,s,l,c){ctx.fillStyle=c;ctx.beginPath();
 for(const d of[-1,1]){
  if(l===3){ctx.moveTo(x+s,y);ctx.ellipse(x,y,s,s*.55,0,0,Math.PI,true);break;}
  const tip=[[1,-1],[.5,-1.5],[.2,-1.2],0,[1.3,-.9],[1.4,-.2],[.3,-1.7]][l];
  ctx.moveTo(x+d*s*.2,y);ctx.lineTo(x+d*s*tip[0],y+s*tip[1]);if(l===6)ctx.lineTo(x+d*s*.9,y-s*.6);ctx.lineTo(x+d*s*.8,y);}
 ctx.fill();}
drawEnemy=function(e){const l=G.lvl||0,c=FOE[l][0],x=e.x+e.w/2,y=e.y+e.h/2,B=e.type==="boss",s=B?30:14;
 if(e.hidden){ctx.fillStyle=c;ctx.fillRect(x-16,e.y+e.h-4,32,4);return;}
 ctx.fillStyle=e.flash>0?"#fff":"#1a1228";ctx.strokeStyle=c;ctx.lineWidth=B?3:2;
 ctx.beginPath();
 if(e.type==="flyer"){const w=Math.sin(G.t*20)*8;ctx.moveTo(x,y);ctx.lineTo(x-26,y-10+w);ctx.lineTo(x-12,y+8);ctx.lineTo(x+12,y+8);ctx.lineTo(x+26,y-10+w);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(x,y,11,0,TAU);}
 else if(B){ctx.moveTo(x-22,e.y+e.h);ctx.lineTo(x-40,y-8);ctx.lineTo(x-12,e.y+14);ctx.lineTo(x+12,e.y+14);ctx.lineTo(x+40,y-8);ctx.lineTo(x+22,e.y+e.h);ctx.closePath();}
 else ctx.ellipse(x,e.y+e.h,l%2?12:16,l%2?20:14,0,Math.PI,0);
 ctx.fill();ctx.stroke();
 if(B){ctx.beginPath();ctx.arc(x,e.y+12,19,0,TAU);ctx.fill();ctx.stroke();}
 const hy=B?e.y:e.y+(e.type==="flyer"?3:2);orn(x,hy,s,l,c);
 ctx.fillStyle=c;const ey=B?e.y+12:y;ctx.fillRect(x-8,ey-2,5,4);ctx.fillRect(x+3,ey-2,5,4);
 if(B){ctx.beginPath();ctx.moveTo(x,y+2);ctx.lineTo(x+7,y+12);ctx.lineTo(x,y+22);ctx.lineTo(x-7,y+12);ctx.fill();}};

// ---------- скин героя ----------
const oldDraw=drawPlayer;drawPlayer=function(p){if(p.armor||!SKIN.img.complete)return oldDraw(p);const x=p.x+p.w/2,by=p.y+p.h;
 const att=p.att;ctx.save();ctx.translate(x,by);ctx.scale(p.face,1);if(p.inv>0&&Math.floor(G.t*20)%2)ctx.globalAlpha=.4;
 animHero(p);ctx.restore();animWeapon(p,x);
 if(p.shield>0||p.whirl>0||p.heal>0){ctx.strokeStyle=p.whirl>0?"#d27bff":"#8ff0ff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,p.y+14,p.whirl>0?60:34,G.t*12,G.t*12+(p.whirl>0?4.5:TAU));ctx.stroke();}};

// ---------- HUD ----------
function bar(x,y,w,h,v,c){const path=k=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+k,y);ctx.lineTo(x+k+h*.6,y+h/2);ctx.lineTo(x+k,y+h);ctx.lineTo(x,y+h);ctx.closePath();};
 path(w);ctx.fillStyle="#171226";ctx.fill();if(v>0){path(w*Math.min(1,v));ctx.fillStyle=c;ctx.fill();}path(w);ctx.strokeStyle="#9a92b0";ctx.lineWidth=2;ctx.stroke();}
function medal(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle="#241a3a";ctx.fill();ctx.strokeStyle="#9a92b0";ctx.lineWidth=4;ctx.stroke();}
drawHUD=function(){const p=G.p,l=G.lvl||0;ctx.textAlign="left";ctx.font="700 12px Inter,sans-serif";
 bar(80,18,190,16,p.hp/p.maxhp,"#e0454f");bar(80,38,180,14,p.soul/(p.maxSoul||200),"#3fa9e8");
 ctx.fillStyle="#fff";ctx.fillText("HP "+p.hp+"/"+p.maxhp,88,30);ctx.fillText("MP "+Math.floor(p.soul),88,49);ctx.fillStyle="#f0c85a";ctx.fillText("◆ "+p.geo,88,70);
 medal(48,48,36);ctx.save();ctx.beginPath();ctx.arc(48,48,33,0,TAU);ctx.clip();if(HERO.complete){const I=SKIN.img,H=I===HERO||I.hero,k=I.width*(H?.56:.6);ctx.drawImage(I,I.width*(H?.42:.2),0,k,k,12,14,70,70);};ctx.restore();
 ctx.fillStyle="#241a3a";ctx.fillRect(24,80,48,18);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.fillText("LV. "+(l+1),48,93);
 const b=boss();if(b&&G.bossActive){const c=FOE[l][0];bar(300,76,370,14,b.hp/b.maxhp,"#e0454f");bar(300,94,110,5,1-(b.cd||0)/4,c);
  medal(280,82,26);orn(280,88,17,l,c);ctx.fillStyle=c;ctx.fillRect(271,88,6,5);ctx.fillRect(283,88,6,5);
  ctx.fillStyle="#fff";ctx.textAlign="left";ctx.font="700 14px Inter,sans-serif";ctx.fillText(FOE[l][1].toUpperCase()+" — ФАЗА "+(b.hp<b.maxhp/2?2:1),312,70);}
 if(G.toast){ctx.font="500 15px Inter,sans-serif";ctx.textAlign="center";const w=ctx.measureText(G.toast.msg).width+30;ctx.fillStyle="rgba(5,8,16,.8)";ctx.fillRect(VW/2-w/2,116,w,32);ctx.fillStyle="#fff";ctx.fillText(G.toast.msg,VW/2,137);}};

// ---------- анимация героя ----------
const heroCv=Object.assign(document.createElement('canvas'),{width:360,height:300});
function animHero(p){const t=G.t,run=p.ground&&Math.abs(p.vx)>30,air=!p.ground,dash=p.dash>0,h=SKIN.h,w=h*SKIN.img.width/SKIN.img.height;
 if(p.ground&&p.was===false)p.landAt=t; p.was=p.ground;
 const land=Math.max(0,1-(t-(p.landAt??-9))/.18),atk=p.att>0?Math.sin(Math.PI*(1-p.att/p.attMax)):0,ph=p.anim*16;
 let sx=1,sy=1,rot=0,dy=0,dx=0;
 if(run){rot=.1;dy=-Math.abs(Math.sin(ph))*3;}else if(!air){sy=1+Math.sin(t*3)*.03;sx=2-sy;}
 if(air){const k=Math.max(-1,Math.min(1,p.vy/650));sy=1+Math.abs(k)*.12;sx=1-Math.abs(k)*.08;rot=k*.12;}
 if(land){sy-=land*.22;sx+=land*.2;}
 if(dash){sx=1.3;sy=.8;rot=.22;}
 if(atk){dx=atk*7;rot+=p.attDir==="up"?-atk*.3:atk*(p.attDir==="down"?.5:.22);}
 if(p.hurtStun>0)rot=-.35;
 const hc=heroCv.getContext('2d');hc.setTransform(1,0,0,1,0,0);hc.clearRect(0,0,360,300);hc.setTransform(3,0,0,3,180,240);
 const compose=()=>{const off=0,W=SKIN.img.width,H=SKIN.img.height,left=-w*SKIN.off+off,cut=.74,legX=SKIN.lx,lw=SKIN.lw,n=14;
  // плащ: полоски слева колышутся, чем дальше от тела, тем сильнее
  const amp=(SKIN.amp||1)*(dash?1:run?4.5:air?5:2.2),speed=run||air?14:4;
  for(let i=0;i<n;i++){const u=i/n,free=Math.max(0,.45-u)/.45,oy=Math.sin(t*speed+u*11)*amp*free+(air?-p.vy*.008*free:0),part=u<legX||u>=legX+2*lw?1:cut;
   hc.drawImage(SKIN.img,u*W,0,W/n+1,H*part,left+u*w,-h+oy,w/n+.6,h*part);}
  // ноги: две половины шагают по очереди
  for(let j=0;j<2;j++){const u=legX+j*lw,uw=lw,s=Math.sin(ph+j*Math.PI);
   const mx=run?s*4:air?(j?3:-2):0,my=run?-Math.max(0,Math.cos(ph+j*Math.PI))*4:air?-4:0;
   hc.drawImage(SKIN.img,u*W,H*cut,uw*W,H*(1-cut),left+u*w+mx,-h*(1-cut)+my-.5,uw*w+.5,h*(1-cut));}};
 compose();const body=o=>ctx.drawImage(heroCv,-60+o,-80,120,100);
 ctx.save();ctx.translate(dx,2+dy);
 if(dash){const a=ctx.globalAlpha;for(let i=3;i>0;i--){ctx.globalAlpha=a*.14*(4-i);body(-i*13);}ctx.globalAlpha=a;}
 ctx.translate(0,-h/2);ctx.rotate(rot);ctx.translate(0,h/2);ctx.scale(sx,sy);
 ctx.shadowColor="#d05cff";ctx.shadowBlur=6+Math.sin(t*4)*3+atk*10;body(0);ctx.shadowBlur=0;ctx.restore();
 if(run&&Math.random()<.15)burst(p.x+11,p.y+p.h,1,"#8a6aa8",50,.3,100);
}

// ---------- анимация оружия ----------
const KIND={hammer:"heavy",axe:"heavy",spear:"thrust",scythe:"sweep",glaive:"sweep",dagger:"dual",claws:"dual"};
let combo=1,lastHit=null;
function weaponShape(id,col){const c="rgb("+col+")",poly=(f,pts)=>{ctx.fillStyle=f;ctx.beginPath();pts.forEach((q,i)=>ctx[i?"lineTo":"moveTo"](q[0],q[1]));ctx.closePath();ctx.fill();ctx.stroke();};
 ctx.strokeStyle="#160c22";ctx.lineWidth=1.5;const stick=n=>poly("#6b4a3a",[[-6,-2],[n,-2],[n,2],[-6,2]]);
 if(id==="hammer"){stick(24);poly("#b9c4d8",[[22,-12],[37,-12],[37,12],[22,12]]);}
 else if(id==="axe"){stick(32);poly(c,[[20,-2],[24,-17],[38,-13],[40,4],[30,13],[28,2]]);}
 else if(id==="spear"){stick(40);poly(c,[[38,-6],[58,0],[38,6]]);}
 else if(id==="scythe"){stick(34);poly(c,[[30,-3],[40,0],[36,16],[20,26],[30,11]]);}
 else if(id==="glaive"){stick(30);poly(c,[[28,-4],[44,-9],[58,0],[42,7],[28,3]]);}
 else if(id==="claws"){for(const y of[-6,0,6])poly(c,[[2,y-2],[24,y],[2,y+2]]);}
 else{const n=id==="dagger"?20:34;poly("#6b4a3a",[[-6,-2],[3,-2],[3,2],[-6,2]]);poly(c,[[3,-7],[6,-7],[6,7],[3,7]]);poly(c,[[6,-4],[n,-3],[n+9,0],[n,3],[6,4]]);}}
function animWeapon(p,x){const id=p.weapon,W=WEAPONS[id]||WEAPONS.nail,kind=KIND[id]||"slash",col=W.col,y=p.y+p.h*.5;
 const on=p.att>0,k=on?1-p.att/p.attMax:0,e=1-Math.pow(1-k,3);
 if(on&&p.attHit!==lastHit){lastHit=p.attHit;combo=-combo;}
 ctx.save();ctx.translate(x,y);
 if(on&&p.attDir!=="side"){ctx.rotate(p.attDir==="up"?-Math.PI/2:Math.PI/2);}else ctx.scale(p.face,1);
 const hold=(ang,dx,dy,a)=>{ctx.save();ctx.globalAlpha=a??1;ctx.translate(dx,dy);ctx.rotate(ang);ctx.shadowColor="rgb("+col+")";ctx.shadowBlur=on?10:3;weaponShape(id,col);ctx.restore();};
 const trail=(r,a0,a1,wd)=>{for(let i=0;i<8;i++){const u=i/8,s=a0+(a1-a0)*u,f=a0+(a1-a0)*(u+.14);ctx.strokeStyle="rgba("+col+","+u*(1-k*k)*.9+")";ctx.lineWidth=wd*(.2+u);ctx.beginPath();ctx.arc(0,0,r,Math.min(s,f),Math.max(s,f));ctx.stroke();}};
 const R=Math.max(36,(p.attDir==="side"?W.side.w:W.up.h)*.75);
 if(!on){hold((SKIN.img===HERO?.75:-.6)+Math.sin(G.t*3)*.06+(p.ground&&Math.abs(p.vx)>30?Math.sin(p.anim*16)*.15:0),9,5);}
 else if(kind==="thrust"){const s=Math.sin(Math.PI*Math.min(1,k*1.15)),d=s*(W.side.w-55);hold(0,d,3);
  ctx.strokeStyle="rgba("+col+","+s*.8+")";ctx.lineWidth=2;for(const o of[-7,0,7]){ctx.beginPath();ctx.moveTo(d,3+o);ctx.lineTo(d+55+(o?0:12),3+o*.4);ctx.stroke();}}
 else if(kind==="dual"){for(let i=0;i<2;i++){const s=Math.sin(Math.PI*Math.min(1,Math.max(0,k*1.6-i*.5))),oy=(i?8:-6)*combo;hold(oy*-.02,6+s*22,oy);
   if(s>.2){ctx.strokeStyle="rgba("+col+","+s+")";ctx.lineWidth=W.lw*s;ctx.beginPath();ctx.moveTo(12,oy-12*combo);ctx.quadraticCurveTo(48+s*12,oy,14,oy+12*combo);ctx.stroke();}}}
 else{const heavy=kind==="heavy",span=heavy?2.3:kind==="sweep"?2.6:1.7,dir=heavy?1:combo;
  // тяжёлое оружие сначала заносится назад, потом резко падает
  const t=heavy?(k<.3?-k*.6:Math.min(1,(k-.3)/.4)):e,a=dir*(-span*.65+span*1.2*t);
  if(t>0)trail(R,dir*-span*.65,a,W.lw);
  hold(a,4,2);for(let i=1;i<3;i++)if(t>0)hold(a-dir*i*.28,4,2,.25/i);
  if(heavy&&k>.65){const q=(k-.65)/.35;ctx.strokeStyle="rgba("+col+","+(1-q)+")";ctx.lineWidth=3;ctx.beginPath();ctx.arc(R*.8,R*.35,6+q*24,0,TAU);ctx.stroke();
   for(let i=0;i<7;i++){const n=i*.9;ctx.beginPath();ctx.moveTo(R*.8+Math.cos(n)*q*18,R*.35+Math.sin(n)*q*18);ctx.lineTo(R*.8+Math.cos(n)*q*34,R*.35+Math.sin(n)*q*34);ctx.stroke();}}}
 ctx.restore();
 if(on&&(id==="flame"||id==="voidedge"||id==="light")&&Math.random()<.6)burst(x+p.face*(20+Math.random()*30),y-10+Math.random()*20,1,"rgb("+col+")",60,.4,-80);}

// ---------- анимация врагов и боссов ----------
function animFoe(e,dead){const l=G.lvl||0,c=FOE[l][0],B=e.type==="boss",t=G.t+e.ph,x=e.x+e.w/2,by=e.y+e.h,f=(B?e.face:e.dir)||1,st=e.state;
 if(e.hidden){ctx.fillStyle=c;for(let i=0;i<5;i++)ctx.fillRect(x-20+i*9,by-3-Math.abs(Math.sin(t*9+i))*7,5,4);return;}
 if(e.cd>(e.prev??99)+.5)e.castAt=G.t; e.prev=e.cd;
 const cast=Math.max(0,1-(G.t-(e.castAt??-9))/.45),wind=e.cd<.7&&(B?G.bossActive:l===4||l===6)?1-Math.max(0,e.cd)/.7:0;
 const fill=e.flash>0?"#fff":"#1a1228";
 const shape=(pts,fc)=>{ctx.fillStyle=fc||fill;ctx.strokeStyle=c;ctx.lineWidth=B?3:2;ctx.beginPath();pts.forEach((q,i)=>ctx[i?"lineTo":"moveTo"](q[0],q[1]));ctx.closePath();ctx.fill();ctx.stroke();};
 const limb=(x0,y0,x1,y1,x2,y2,w)=>{ctx.lineCap=ctx.lineJoin="round";for(const[col,lw]of[[c,w+3],[fill,w]]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}};
 const eyes=(y,shut)=>{ctx.fillStyle=wind||st==="tcharge"?"#fff":c;const h=shut||(t%3<.12)?1:4;ctx.fillRect(f*3-8,y,5,h);ctx.fillRect(f*3+3,y,5,h);};
 ctx.save();ctx.translate(x+(e.flash>0?-f*4:0),by);
 if(dead!==undefined){ctx.globalAlpha=1-dead;ctx.translate(0,-e.h/2);ctx.rotate(dead*1.6*f);ctx.scale(1+dead*.6,1-dead*.7);ctx.translate(0,e.h/2);}
 if(e.type==="flyer"){const w=Math.sin(t*16),y=-e.h/2+Math.sin(t*4)*3;ctx.rotate(Math.max(-.3,Math.min(.3,e.vx/300)));
  for(const d of[-1,1])shape([[d*7,y],[d*20,y-12-w*12],[d*34,y-6-w*16],[d*27,y+1-w*7],[d*22,y-1],[d*16,y+8],[d*7,y+6]]);
  ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,y,11+wind*3,0,TAU);ctx.fill();ctx.stroke();orn(0,y-9,13,l,c);eyes(y-2);}
 else if(!B){const run=Math.abs(e.vx)>5&&e.ground,s=e.ground?Math.sin(t*12):0,sq=e.ground?1+s*.07:1.25;ctx.scale(2-sq,sq);
  for(let i=-1;i<=1;i++){const k=run?Math.sin(t*14+i*2):0;limb(i*8,-8,i*12+k*4,-7-Math.max(0,k)*3,i*13+k*6,-Math.max(0,k)*4,2);}
  ctx.fillStyle=fill;ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-7,13,l%2?15:12,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();orn(0,-17,12,l,c);
  limb(f*9,-9,f*16,-13-s*3,f*19,-6,2);eyes(-14);}
 else{const walk=st==="charge",air=st==="air",tele=st==="tcharge"||st==="tjump",stun=st==="stun"||st==="recover",sleep=st==="wait";
  let lean=walk?.28:tele?-.18:stun?.15:0,cr=sleep?16:tele?12:st==="recover"?14:air?-6:Math.sin(t*2.5)*2;
  if(tele)ctx.translate((Math.random()-.5)*4,0);
  // ноги
  for(const d of[-1,1]){const k=walk?Math.sin(t*18+(d>0?0:Math.PI)):0,fx=d*18+f*k*16,fy=air?-12:-Math.max(0,k)*9;limb(d*10,-30+cr*.6,d*22+f*k*8,-16+fy*.5,fx,fy,8);}
  ctx.translate(0,cr);ctx.rotate(lean*f);
  // руки: замах перед способностью, удар в момент применения
  for(const d of[-1,1]){const sw=walk?Math.sin(t*18+d)*10:Math.sin(t*2.5+d)*3,up=Math.max(wind,air?1:0,st==="tjump"?1:0);
   const hx=d*(40+cast*18-up*6),hy=-24-up*56+cast*10+sw+(stun?14:0),ex=d*38,ey=-40-up*14;limb(d*22,-48,ex,ey,hx,hy,9);
   shape([[hx-7,hy-5],[hx+7,hy-5],[hx+d*5,hy+13],[hx,hy+5],[hx-d*3,hy+11]]);
   if(wind||cast){ctx.fillStyle=c;ctx.globalAlpha*=.6;ctx.beginPath();ctx.arc(hx,hy,wind*9+cast*14,0,TAU);ctx.fill();ctx.globalAlpha/=.6;}}
  shape([[-15,-20],[-31,-52],[-14,-60],[14,-60],[31,-52],[15,-20]]);
  const pulse=5+Math.sin(t*6)*1.5+wind*5+cast*6;shape([[0,-48-pulse],[pulse,-40],[0,-32+pulse],[-pulse,-40]],c);
  const hy=-70+(stun?6:0)+Math.sin(t*2.5-1)*1.5;ctx.translate(f*(walk?8:2),0);
  shape([[-17,hy-6],[-9,hy-16],[9,hy-16],[17,hy-6],[10,hy+12],[-10,hy+12]]);orn(0,hy-13,28,l,c);eyes(hy-4,sleep||stun);
  if(st==="tjump"||wind){ctx.fillStyle=c;ctx.fillRect(-7,hy+5,14,2+wind*5);}
  if(st==="stun")for(let i=0;i<3;i++){const a=t*6+i*2.1;ctx.fillStyle="#ffe66b";ctx.fillRect(Math.cos(a)*24-3,hy-30+Math.sin(a)*6,6,6);}}
 ctx.restore();
 if(B&&st==="charge"&&dead===undefined)burst(x-f*24,by-4,1,c,80,.35,100);}
drawEnemy=e=>animFoe(e);
const kill2=killEnemy;killEnemy=function(e){(G.ghosts=G.ghosts||[]).push({e,at:G.t,d:e.type==="boss"?1.4:.4});kill2(e);};
const fx2=drawEffects;drawEffects=function(){fx2();G.ghosts=(G.ghosts||[]).filter(g=>G.t-g.at<g.d&&G.t>=g.at);
 for(const g of G.ghosts){const k=(G.t-g.at)/g.d;g.e.flash=g.e.type==="boss"&&Math.floor(G.t*14)%2?.1:0;animFoe(g.e,k);
  if(g.e.type==="boss"&&Math.random()<.3)burst(g.e.x+Math.random()*64,g.e.y+Math.random()*72,6,FOE[G.lvl||0][0],200,.5,0);}};
