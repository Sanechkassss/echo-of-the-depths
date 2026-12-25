"use strict";
// ---------- арсенал: 20 новых оружий, три школы, инвентарь и магазин с разделами ----------
const CAT={steel:["Стальное","Воин"],shadow:["Теневое","Убийца"],magic:["Магическое","Маг"]},BEST={warrior:"steel",assassin:"shadow",mage:"magic"};
// id, название, школа, вид, урон, перезарядка, длина, цвет, цена, умения
const ARMS=`katana,Катана ветра,steel,sword,2,.3,90,200;230;255,60,lunge whirl
claymore,Клеймор гиганта,steel,big,3,.62,112,200;200;215,90,slam shield
waraxe,Боевой топор,steel,axe,3,.56,82,255;150;90,70,slam wave
mace,Шипастая булава,steel,hammer,2,.42,74,220;190;160,45,shield wave
halberd,Алебарда стража,steel,spear,2,.46,128,180;200;230,75,spears shield
warhammer,Молот титана,steel,hammer,4,.75,88,255;200;80,130,slam boom
saber,Алая сабля,steel,sword,2,.34,84,255;90;90,55,lunge wave
kunai,Кунаи ночи,shadow,dagger,1,.16,62,150;160;255,45,knives blink
fang,Ядовитый клык,shadow,dagger,2,.24,58,120;255;90,65,lunge knives
reaper,Коса жнеца,shadow,scythe,3,.58,104,190;80;255,110,whirl void
talons,Кровавые когти,shadow,claws,2,.2,54,255;40;80,80,lunge blink
shuriken,Звёздные лезвия,shadow,claws,1,.15,66,170;230;255,50,knives whirl
nightblade,Клинок полуночи,shadow,sword,3,.36,86,120;90;220,100,blink void
whip,Теневая плеть,shadow,spear,2,.38,138,210;90;200,85,spears whirl
frost,Ледяной посох,magic,staff,2,.42,100,140;230;255,70,spears wave
inferno,Жезл пламени,magic,staff,2,.4,90,255;130;50,75,fire boom
thunder,Грозовой жезл,magic,staff,2,.44,108,255;240;100,90,bolt storm
voidorb,Сфера пустоты,magic,orb,2,.36,92,200;100;255,85,void blink
grimoire,Клинок чар,magic,sword,3,.44,92,90;255;220,95,bolt boom
starstaff,Посох звёзд,magic,staff,4,.6,116,255;180;250,140,storm void`;
const PRICE_OLD={nail:15,hammer:40,spear:40,scythe:50,flame:50,dagger:40,axe:70,light:80,voidedge:80,glaive:90,claws:50,staff:40,greatsword:60};
for(const[id,c]of Object.entries({nail:"steel",hammer:"steel",spear:"steel",axe:"steel",greatsword:"steel",dagger:"shadow",claws:"shadow",scythe:"shadow",voidedge:"shadow",staff:"magic",flame:"magic",light:"magic",glaive:"magic"}))Object.assign(WEAPONS[id],{cat:c,price:PRICE_OLD[id]});
const TYPE={};
for(const row of ARMS.split("\n")){const[id,name,cat,type,dmg,cd,len,col,price,sk]=row.split(",");
 WEAPONS[id]=Object.assign(mkW(name,+dmg,+cd,+len,type==="spear"?30:48,col.replace(/;/g,","),""),{cat,price:+price});TYPE[id]=type;WSK[id]=sk.split(" ");
 WEAPONS[id].desc="Умения: "+WSK[id].map(k=>SK[k][0]).join(", ")+".";
 KIND[id]={hammer:"heavy",axe:"heavy",big:"heavy",spear:"thrust",scythe:"sweep",staff:"sweep",dagger:"dual",claws:"dual"}[type]||"slash";}
const shape0=weaponShape;weaponShape=function(id,col){const t=TYPE[id];if(!t)return shape0(id,col);
 const c="rgb("+col+")",P=(f,s)=>{ctx.fillStyle=f;ctx.beginPath();s.split(" ").forEach((q,i)=>ctx[i?"lineTo":"moveTo"](...q.split(",").map(Number)));ctx.closePath();ctx.fill();ctx.stroke();};
 ctx.strokeStyle="#160c22";ctx.lineWidth=1.5;const stick=n=>P("#5c4038",`-8,-2 ${n},-2 ${n},2 -8,2`);
 if(t==="sword"){stick(4);P("#c9a44a","3,-8 7,-8 7,8 3,8");P(c,"7,-3 34,-6 48,-9 38,2 7,3");}
 else if(t==="big"){stick(4);P("#9aa0ac","4,-11 9,-11 9,11 4,11");P(c,"9,-9 46,-9 58,0 46,9 9,9");}
 else if(t==="axe"){stick(34);P(c,"24,-3 20,-18 38,-16 44,0 38,16 20,18 24,3");}
 else if(t==="hammer"){stick(24);P(c,"22,-13 29,-9 36,-15 40,-6 40,6 36,15 29,9 22,13");}
 else if(t==="spear"){stick(42);P(c,"36,-3 38,-12 46,-4 60,0 46,4 38,12 36,3");}
 else if(t==="scythe"){stick(36);P(c,"30,-4 46,-2 46,12 34,28 16,30 34,14");}
 else if(t==="dagger"){stick(3);P(c,"3,-6 8,-4 26,-5 22,0 30,3 8,5 3,6");}
 else if(t==="claws"){for(const y of[-8,0,8])P(c,`0,${y-3} 18,${y-3} 28,${y+4} 16,${y+2} 0,${y+2}`);}
 else if(t==="staff"){stick(34);P("#c9a44a","30,-8 40,-10 36,0 40,10 30,8");P(c,"36,0 46,-8 56,0 46,8");}
 else{stick(20);ctx.fillStyle=c;ctx.beginPath();ctx.arc(34,0,11,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(34,0,18,6,.5,0,TAU);ctx.stroke();}};
const ic0=drawInvIcon;drawInvIcon=function(id,x,y,have){if(!TYPE[id])return ic0(id,x,y,have);ctx.save();ctx.translate(x-18,y+18);ctx.rotate(-Math.PI/4);weaponShape(id,WEAPONS[id].col);ctx.restore();};

// в начале только стартовое оружие
const np4=newPlayer;newPlayer=()=>{const p=np4();p.owned={[START[cls]]:true};p.weapon=START[cls];return p;};
// своё оружие по школе класса: +1 к урону
const dm3=damageEnemy;damageEnemy=function(e,d,dir,W){if(W&&W.cat===BEST[cls])d+=1;return dm3(e,d,dir,W);};

const wIcons={};
function wIcon(id){if(!wIcons[id]){const t=document.createElement("canvas");t.width=t.height=64;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,64,64);ctx.globalAlpha=1;drawInvIcon(id,32,32,true);ctx.restore();t.getContext("2d").drawImage(cv,0,0,64,64,0,0,64,64);wIcons[id]=t.toDataURL();}return wIcons[id];}
let mode="inv",tab="steel",opened=0;
const card=(attr,on,img,name,text,act)=>`<button ${attr} class="${on?"on":""}">${img?`<img src="${img}" alt="">`:""}<b>${name}</b><span>${text}</span><i>${act}</i></button>`;
function paint(){const p=G.p,top=shop.querySelector(".list")?.scrollTop||0,inv=mode==="inv";
 const tabs=Object.entries(CAT).map(([k,v])=>[k,v[0]]).concat([inv?["relics","Реликвии"]:["buffs","Бафы"]]);
 let cards="",hint=note;
 if(tab==="buffs"){hint=note||`Надето ${p.worn.length}/${MAX}. Купленный баф снимается и надевается бесплатно.`;
  cards=list(cls).map(u=>{const on=p.worn.includes(u.id);return card(`data-b="${u.id}"`,on,"",u.name,u.text,on?"✓ Надет · снять":p.bought.includes(u.id)?"Надеть":"Купить ◆ "+u.price);}).join("");}
 else if(tab==="relics")cards=invItems().filter(i=>!WEAPONS[i.id]).map(i=>card("",i.have&&i.id!=="geo","",i.name,i.desc,i.have?"есть":"не найдено")).join("");
 else{hint=note||`${CAT[tab][0]} оружие: лучше всего подходит классу «${CAT[tab][1]}» (+1 урон), но взять может любой.`;
  cards=Object.entries(WEAPONS).filter(([id,w])=>w.cat===tab&&(inv||!p.owned[id]&&!w.secret)).map(([id,w])=>{const own=p.owned[id],on=p.weapon===id;
   return card(`data-w="${id}"`,on,wIcon(id),w.name+(tab===BEST[cls]?" ★":""),`${w.secret?"★★ Легендарное":w.price>=70?"Редкое":"Обычное"}. Урон ${w.dmg+(p.up[id]||0)} · удар ${w.cd} с. Умения: ${WSK[id].map(k=>SK[k][0]).join(", ")}`,on?"✓ В руке":own?"Взять":inv?w.secret?"Ищи тайник":"Нет · купи в 🛒":"Купить ◆ "+w.price);}).join("")||"<p>Всё в этом разделе уже куплено.</p>";}
 shop.innerHTML=`<header><b>${inv?"ИНВЕНТАРЬ":"МАГАЗИН"} · ${CLS[cls].name}</b><span>◆ ${p.geo}</span><button data-x>✕</button></header><nav>${tabs.map(([k,n])=>`<button data-t="${k}" class="${k===tab?"on":""}">${n}</button>`).join("")}</nav><p>${hint}</p><div class="list">${cards}</div>`;
 shop.querySelector(".list").scrollTop=top;}
function openWin(m){if(menu||!G.p||G.state!=="play"||G.p.dead){toast("Доступно во время игры",1.5);return;}
 closeShop();mode=m;tab=WEAPONS[G.p.weapon]?.cat||"steel";if(m==="shop")tab="buffs";note="";opened=performance.now();G.inv.open=false;for(const k in input.down)input.down[k]=false;
 shop=document.createElement("div");shop.id="shop";shop.addEventListener("touchmove",e=>e.stopPropagation());
 shop.onclick=e=>{const t=e.target.closest("button");if(!t||performance.now()-opened<350)return;const d=t.dataset,p=G.p;if("x"in d)return closeShop();note="";
  if(d.t){tab=d.t;paint();shop.querySelector(".list").scrollTop=0;return;}
  if(d.w){const w=WEAPONS[d.w];if(p.owned[d.w]){p.weapon=d.w;sfx("heal");}
   else if(mode==="shop"){if(p.geo<w.price)note="Не хватает кристаллов: нужно ◆ "+w.price;else{p.geo-=w.price;p.owned[d.w]=true;p.weapon=d.w;note=w.name+" теперь в руке.";sfx("geo");}}}
  if(d.b){const u=list(cls).find(u=>u.id===d.b),i=p.worn.indexOf(u.id);
   if(i>=0)p.worn.splice(i,1);else{if(!p.bought.includes(u.id)){if(p.geo<u.price){note="Не хватает кристаллов: нужно ◆ "+u.price;return paint();}p.geo-=u.price;p.bought.push(u.id);sfx("geo");}
    const rest=p.worn.filter(id=>!list(cls).some(o=>o.id===id&&o.k===u.k));if(rest.length<MAX)p.worn=rest.concat(u.id);else note="Уже надето 8 бафов: сначала сними один.";}recalc(p);}
  paint();};
 document.getElementById("stage").appendChild(shop);paint();}
toggleInv=function(open){if(shop&&open!==true)return closeShop();if(open!==false)openWin("inv");};
document.querySelector('[title="Магазин бафов"]').onclick=()=>openWin("shop");
document.head.insertAdjacentHTML("beforeend",`<style>#shop nav{display:flex;gap:6px;margin-top:6px}#shop nav button{flex:1}#shop nav .on{background:#4b2f7a;border-color:#a98be0}#shop .list img{width:40px;height:40px}html:not(.tm) #shop{padding-top:8px;z-index:11}</style>`);
