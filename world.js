"use strict";
// ---------- боссы и враги слабее ----------
const rs2=resetEnemies;resetEnemies=function(){rs2();const l=G.lvl||0;for(const e of G.enemies){e.hp=e.maxhp=e.type==="boss"?Math.round(16*(1+.12*l)):Math.round(e.maxhp/(1+.4*l)*(1+.4*Math.min(l,4)));}};

// ---------- 15 новых уровней ----------
// участки: S лестница, P шипы с уступами, W низкие стены, T башня, B столбы в шипах, H верхние уступы
const SEG={
 S:(m,x)=>{[23,21,19,21,23].forEach((t,i)=>m.blocks.push([x+i*3,x+i*3+2,t]));return 18;},
 P:(m,x)=>{m.pits.push([x,x+14]);m.ledges.push([x+1,22],[x+7,21],[x+12,22]);return 19;},
 W:(m,x)=>{m.blocks.push([x+2,x+3,23],[x+9,x+10,23]);return 14;},
 T:(m,x)=>{m.blocks.push([x,x+2,23],[x+3,x+5,21],[x+6,x+8,19],[x+9,x+12,17]);m.ledges.push([x+15,19]);return 20;},
 B:(m,x)=>{m.pits.push([x,x+15]);[23,22,21].forEach((t,i)=>m.blocks.push([x+2+i*5,x+3+i*5,t]));return 19;},
 H:(m,x)=>{m.ledges.push([x,22],[x+5,20],[x+10,18],[x+15,20]);return 20;}};
const NEW=[// уровень, план, потолок, небо, низ, камень, кромка, фон, имя босса, приём, цвет
["Соляные пещеры","WSPH",11,"#1a1c2e","#8a8fb0",[110,105,130],"#fff1f6",0,"Соляной идол","спираль","#ffd6e8"],
["Затонувший храм","PWBS",9,"#021a24","#11606a",[30,80,82],"#63f2cf",1,"Глубинный жрец","стена с брешью","#3dffc8"],
["Костяной овраг","SWTP",5,"#1b1510","#6b5a45",[105,95,75],"#f1e6c8",2,"Костяной колосс","камнепад","#efe2b8"],
["Янтарный улей","HPSW",10,"#2a1600","#a86a08",[120,75,15],"#ffd23a",3,"Королева роя","клещи","#ffc21f"],
["Ржавый завод","BWSB",12,"#140d0b","#5a3424",[85,60,52],"#e08a4a",4,"Ржавый голем","шипы из пола","#ff8a3c"],
["Лунные сады","THPW",4,"#0a0c2a","#4a4f9a",[55,55,105],"#c8d4ff",0,"Лунная дева","крест","#cfd8ff"],
["Кровавые катакомбы","WPTB",5,"#14020a","#5c0a24",[70,18,34],"#ff3d6a",2,"Кровавый граф","сжимающееся кольцо","#ff2b5e"],
["Изумрудные шахты","SSPW",10,"#02160c","#0e6a3a",[20,85,55],"#6dff9a",1,"Изумрудный змей","навесные бомбы","#45ff86"],
["Облачные руины","BHBH",6,"#35619a","#a8d0f0",[130,140,165],"#ffffff",3,"Страж небес","веер клинков","#fff3a0"],
["Чернильное море","PHPH",8,"#05050c","#1c2150",[28,28,55],"#7a7cff",4,"Чернильный кракен","мины","#8a6bff"],
["Стеклянная пустошь","TSWT",5,"#10242c","#6ab0b8",[80,125,135],"#d8ffff",0,"Зеркальный рыцарь","косой дождь","#aef6ff"],
["Мёртвая библиотека","HWHS",7,"#140c06","#4a3018",[75,50,30],"#d9a860",4,"Безумный архивариус","двойное кольцо","#ffca6e"],
["Ядовитые топи","BPWP",11,"#0c1402","#4a6008",[55,65,20],"#c6ff2a",1,"Болотная ведьма","бумеранги","#baff00"],
["Звёздный разлом","THTB",3,"#03020e","#2a0f55",[45,30,75],"#ff9cf5",3,"Пожиратель звёзд","призыв стражи","#ff7af0"],
["Трон бездны","TBPS",3,"#0a0000","#3a0505",[45,20,25],"#ffb000",2,"Король бездны","всё сразу","#ff4400"]];
for(const[name,plan,roof,a,b,rock,top,bg,boss,move,col]of NEW){const m={roof,blocks:[],ledges:[],pits:[]};let x=9;for(const s of plan)if(x<62||s==="W")x+=SEG[s](m,x);
 MAPS.push(m);THEMES.push({name,sky:[a,b],far:b+"99",near:a,rock,top,dot:col,dark:"rgba(3,3,10,.3)",bg});FOE.push([col,boss,move]);}

const bg0=drawBackground;drawBackground=function(ox,oy){const l=G.lvl||0;if(l<7)return bg0(ox,oy);const th=THEMES[l],g=ctx.createLinearGradient(0,0,0,VH);
 g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 [[.2,th.far,230],[.45,th.near,170]].forEach(([f,c,sp],n)=>{ctx.fillStyle=c;for(let i=Math.floor(ox*f/sp)-1;i*sp-ox*f<VW+sp;i++){const x=i*sp-ox*f,h=130+hash(i,n+l)*210-n*40;ctx.beginPath();
  if(th.bg===0){ctx.moveTo(x,VH);ctx.lineTo(x+40,VH-h);ctx.lineTo(x+80,VH);}else if(th.bg===1){ctx.rect(x+30,VH-h,34,h);ctx.rect(x+16,VH-h,62,14);}
  else if(th.bg===2){ctx.ellipse(x+sp/2,VH,sp*.6,h*.8,0,Math.PI,TAU);}else if(th.bg===3){ctx.ellipse(x+sp/2,VH-h,60,22,0,0,TAU);}else{ctx.rect(x+20,VH-h,70,h);ctx.rect(x+40,VH-h-40,14,40);}ctx.fill();}});
 ctx.fillStyle=th.dot;for(let i=0;i<50;i++)ctx.fillRect(((hash(i,1)*VW-ox*.3)%VW+VW)%VW,(hash(i,3)*VH+G.t*(i%2?18:-18)+VH*99)%VH,2,2);};

// рога: у каждого нового босса свои
const orn0=orn;orn=function(x,y,s,l,c){if(l<7)return orn0(x,y,s,l,c);const k=l-7;ctx.fillStyle=c;ctx.beginPath();
 for(const d of[-1,1]){ctx.moveTo(x+d*s*.15,y);ctx.lineTo(x+d*s*(.3+k%5*.3),y-s*(.6+k%3*.55));ctx.lineTo(x+d*s*(.6+k%4*.25),y-s*(.3+k%2*.5));ctx.lineTo(x+d*s*.9,y);}ctx.fill();};
// особая деталь тела
const foe0=drawEnemy;drawEnemy=function(e){const l=G.lvl||0;foe0(e);if(l<7||e.type!=="boss")return;const k=l-7,c=FOE[l][0],x=e.x+e.w/2,y=e.y+30,t=G.t;
 ctx.save();ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=3;
 const n=3+k%6,style=k%5;for(let i=0;i<n;i++){const a=i*TAU/n+t*(k%2?1.5:-1),px=x+Math.cos(a)*(52+k%3*8),py=y+Math.sin(a)*(34+k%4*6);ctx.beginPath();
  if(style===0){ctx.arc(px,py,6,0,TAU);ctx.fill();}else if(style===1){ctx.moveTo(px,py-10);ctx.lineTo(px+6,py);ctx.lineTo(px,py+10);ctx.lineTo(px-6,py);ctx.fill();}
  else if(style===2){ctx.moveTo(x,y);ctx.quadraticCurveTo(px,y,px,py+26);ctx.stroke();}else if(style===3){ctx.strokeRect(px-7,py-7,14,14);}else{ctx.arc(x,y,44+i*7,a,a+1.2);ctx.stroke();}}
 ctx.restore();};

// приёмы
const hz=(x,y,vx,vy,col,delay,r,ax,ay)=>{haz(x,y,vx,vy,col,delay,r);Object.assign(G.haz[G.haz.length-1],{ax:ax||0,ay:ay||0});};
const ring=(x,y,n,s,c,d,o)=>{for(let i=0;i<n;i++){const a=i*TAU/n+(o||0);hz(x,y,Math.cos(a)*s,Math.sin(a)*s,c,d);}};
const F=25*32,MOVES=[
 (e,p,x,y,c)=>{for(let i=0;i<10;i++){const a=i*.65;hz(x,y,Math.cos(a)*160,Math.sin(a)*160,c,i*.12);}},
 (e,p,x,y,c)=>{const d=p.x<x?-1:1,gap=1+Math.floor(Math.random()*4);for(let i=0;i<7;i++)if(i!==gap&&i!==gap+1)hz(x,F-10-i*30,d*170,0,c,.5);},
 (e,p,x,y,c)=>{for(let i=0;i<6;i++)hz(p.x+(Math.random()-.5)*360,p.y-260,0,240,c,i*.2,11);},
 (e,p,x,y,c)=>{for(const d of[-1,1])for(const h of[12,70])hz(p.x+d*300,F-h,-d*180,0,c,h>20?.9:.3);},
 (e,p,x,y,c)=>{const d=p.x<x?-1:1;for(let i=1;i<8;i++)hz(x+d*i*55,F-12,0,0,c,.3+i*.14,15);},
 (e,p,x,y,c)=>{const px=p.x+11,py=p.y+17;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])hz(px+a*190,py+b*190,-a*200,-b*200,c,.6);},
 (e,p,x,y,c)=>{const px=p.x+11,py=p.y+17;for(let i=0;i<7;i++){const a=i*TAU/8;hz(px+Math.cos(a)*150,py+Math.sin(a)*150,-Math.cos(a)*110,-Math.sin(a)*110,c,.7);}},
 (e,p,x,y,c)=>{for(let i=-1;i<=1;i++)hz(x,y,(p.x-x)*.8+i*90,-380,c,.3,11,0,600);},
 (e,p,x,y,c)=>{const t=Math.atan2(p.y-y,p.x-x);for(let i=-2;i<=2;i++)hz(x,y,Math.cos(t+i*.3)*220,Math.sin(t+i*.3)*220,c,.3,6);},
 (e,p,x,y,c)=>{for(let i=-2;i<=2;i++)hz(p.x+i*100,F-14,0,0,c,1+Math.abs(i)*.2,22);},
 (e,p,x,y,c)=>{for(let i=0;i<7;i++)hz(p.x-260+i*80,p.y-270,90,220,c,i*.15);},
 (e,p,x,y,c)=>{ring(x,y,7,150,c,.2);ring(x,y,7,150,c,.9,.45);},
 (e,p,x,y,c)=>{const d=p.x<x?-1:1;for(const h of[14,60])hz(x,F-h,d*330,0,c,h>20?.6:.2,10,-d*260);},
 (e,p,x,y,c)=>{if(G.enemies.length<3){const m=mkEnemy("flyer",Math.floor(e.x/32),19);m.cd=9;G.summon=m;}ring(x,y,6,140,c,.4);},
 (e,p,x,y,c)=>MOVES[(e.turn=(e.turn||0)+1)%13](e,p,x,y,c)];

// все боссы на 30% медленнее, перерыв между приёмами длиннее
const en0=updateEnemy;updateEnemy=function(e,dt){if(e.type!=="boss")return en0(e,dt);const cd=e.cd;en0(e,dt*.7);const l=G.lvl||0;
 if(l>=7&&G.bossActive&&e.cd>cd)MOVES[l-7](e,G.p,e.x+e.w/2,e.y+e.h/3,FOE[l][0]);};
const sh0=updateShots;updateShots=function(dt){for(const h of G.haz)if(!(h.delay>0)){h.vx+=(h.ax||0)*dt;h.vy+=(h.ay||0)*dt;}sh0(dt);};

// ---------- сенсорное управление прячется под окнами ----------
{const pad=document.getElementById("touch");let was=false;
 (function watch(){const over=!!(shop||menu||G.inv.open);if(over!==was){was=over;pad.style.visibility=over?"hidden":"";
  if(over){for(const k in input.down)input.down[k]=false;document.querySelector("#joy i").style.transform="";}}
  requestAnimationFrame(watch);})();}
