"use strict";
// ---------- ещё 78 уровней ----------
{const hex=(h,s,l)=>"#"+[0,8,4].map(n=>{const k=(n+h/30)%12,v=l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(v*255).toString(16).padStart(2,"0");}).join(""),
 rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const A="Пепельные Ледяные Багровые Тихие Забытые Светящиеся Гнилые Хрустальные Огненные Туманные Проклятые Золотые Лазурные Чёрные Мшистые Грозовые".split(" "),
 N="Гроты Руины Копи Склепы Пустоши".split(" "),
 B="Страж Палач Пророк Зверь Титан Призрак Ткач Охотник Судья Пастырь Кузнец Жнец Хранитель Вестник Тиран Отшественник".split(" "),
 G2=["пепла","льда","крови","тишины","забвения","сияния","гнили","хрусталя","пламени","тумана","проклятия","золота","лазури","мрака","мха","грозы"];
const used=new Set("WSPH PWBS SWTP HPSW BWSB THPW WPTB SSPW BHBH PHPH TSWT HWHS BPWP THTB TBPS".split(" ")),plans=[];
for(let n=0;plans.length<78;n++){let k=(n*101+7)%360;const left=[..."SPWTBH"];let s="";for(const d of[6,5,4,3]){s+=left.splice(k%d,1)[0];k=Math.floor(k/d);}if(!used.has(s)){used.add(s);plans.push(s);}}
plans.forEach((plan,i)=>{const m={roof:3+(i*5)%9,blocks:[],ledges:[],pits:[]};let x=9;for(const s of plan)if(x<62||s==="W")x+=SEG[s](m,x);MAPS.push(m);
 const h=(i*137.5)%360,w=i%16,col=hex(h,1,.65),a=hex(h,.6,.06),b=hex((h+30)%360,.6,.22);
 THEMES.push({name:A[w]+" "+N[Math.floor(i/16)].toLowerCase(),sky:[a,b],far:b+"99",near:a,rock:rgb(hex(h,.35,.25)),top:hex(h,.8,.75),dot:col,dark:"rgba(3,3,10,.3)",bg:(i+Math.floor(i/5))%5});
 FOE.push([col,B[(w+Math.floor(i/16)*5)%16]+" "+G2[w]]);
 const m1=i%14,m2=(m1+1+Math.floor(i/14)*3)%14;MOVES.push((e,...r)=>MOVES[(e.turn=(e.turn||0)+1)%2?m1:m2](e,...r));});
const rs3=resetEnemies;resetEnemies=function(){rs3();const l=G.lvl||0;for(const e of G.enemies)if(e.type==="boss")e.hp=e.maxhp=Math.round(16*(1+.12*Math.min(l,20)));};}
