"use strict";
// ---------- магазин бафов: по 10 бафов × 4 уровня на класс ----------
const STAT={hp:["+N к здоровью",[1,2,3,4]],en:["+N к запасу энергии",[30,60,90,130]],reg:["+N энергии в секунду",[2,4,6,9]],
 heal:["самоисцеление быстрее на N%",[20,40,65,100]],dmg:["+N к урону оружия",[1,2,3,4]],skill:["+N к урону умений",[1,2,3,4]],
 crit:["+N% шанс крита",[8,14,20,28]],critd:["крит сильнее на N%",[30,60,100,150]],aspd:["удары быстрее на N%",[8,14,20,28]],
 dash:["перезарядка рывка −N%",[10,18,26,35]],dodge:["N% шанс увернуться",[5,9,13,18]],leech:["N% шанс +1 HP за убийство",[8,14,22,32]],
 geo:["+N кристалл. с врага",[1,2,3,4]],reach:["удар длиннее на N%",[10,18,26,36]],inv:["неуязвимость после урона дольше на N%",[20,35,55,80]],
 cost:["умения дешевле на N%",[8,14,20,28]],ekill:["+N энергии за убийство",[8,15,24,35]],block:["щит воина перезаряжается на N с быстрее",[1,2,3,4]]};
const SETS={
 assassin:"crit:Точный клинок,critd:Казнь,aspd:Быстрые руки,dash:Шаг тени,dodge:Дымка,dmg:Острый яд,leech:Жажда крови,geo:Ловкий вор,reach:Длинный выпад,hp:Живучесть",
 mage:"skill:Сила бездны,en:Глубокий сосуд,reg:Поток маны,cost:Бережное плетение,ekill:Жатва душ,hp:Кристальная кожа,heal:Тёплый свет,dodge:Мерцание,inv:Эфирный покров,geo:Алхимия",
 warrior:"hp:Крепкое тело,dmg:Ярость,block:Мастер щита,dodge:Рунная броня,heal:Второе дыхание,reach:Широкий замах,inv:Стойкость,leech:Трофеи битвы,aspd:Боевой ритм,en:Боевой дух"};
const PRICE=[10,20,35,55],MAX=8;
const list=c=>SETS[c].split(",").flatMap(s=>{const[k,n]=s.split(":");return STAT[k][1].map((v,i)=>({id:k+i,k,v,price:PRICE[i],name:n+" "+["I","II","III","IV"][i],text:STAT[k][0].replace("N",v)}));});
const bonus=p=>p.b||(p.b={});
function recalc(p){const b={};for(const u of list(cls))if(p.worn.includes(u.id))b[u.k]=(b[u.k]||0)+u.v;
 const old=bonus(p),dh=(b.hp||0)-(old.hp||0),de=(b.en||0)-(old.en||0);
 p.maxhp+=dh;p.hp=Math.max(1,Math.min(p.maxhp,p.hp));p.maxSoul+=de;p.soul=Math.min(p.soul,p.maxSoul);p.b=b;}
const np3=newPlayer;newPlayer=()=>Object.assign(np3(),{bought:[],worn:[],b:{}});
const roll=n=>Math.random()*100<(n||0);
const hurt2=hurtPlayer;hurtPlayer=function(x){const p=G.p,b=bonus(p);
 if(p.inv<=0&&p.shield<=0&&!p.dead&&!p.rest&&!p.armor&&roll(b.dodge)){p.inv=.8;toast("Уворот!",.8);return false;}
 const bl=p.block,r=hurt2(x);if(p.block===8&&bl<=0)p.block-=b.block||0;if(r)p.inv*=1+(b.inv||0)/100;return r;};
const dm2=damageEnemy;damageEnemy=function(e,d,dir,W){const b=bonus(G.p);d+=(W?b.dmg:b.skill)||0;if(roll(b.crit))d*=2+(b.critd||0)/100;return dm2(e,d,dir,W);};
const kill3=killEnemy;killEnemy=function(e){kill3(e);const p=G.p,b=bonus(p);if(b.geo)dropGeo(e.x+e.w/2,e.y+e.h/2,b.geo);if(b.ekill)addSoul(b.ekill);if(p.hp<p.maxhp&&roll(b.leech))p.hp++;};
const hb=playerHitbox;playerHitbox=function(p){const h=Object.assign({},hb(p)),k=(bonus(p).reach||0)/100;
 if(p.attDir==="side"){const x=h.w*k;h.w+=x;if(p.face<0)h.x-=x;}else{const y=h.h*k;h.h+=y;if(p.attDir==="up")h.y-=y;}return h;};
const up2=updatePlayer;updatePlayer=function(dt){const p=G.p,b=bonus(p),a=p.att,d=p.dashCd,s=p.soul,sk=p.sk||0;up2(dt);if(p.dead)return;
 if(p.att>a)p.attCd*=1-(b.aspd||0)/100;if(p.dashCd>d)p.dashCd*=1-(b.dash||0)/100;
 if(p.sk>sk&&p.soul<s)p.soul=Math.min(p.maxSoul,p.soul+(s-p.soul)*(b.cost||0)/100);
 if(b.reg)addSoul(b.reg*dt);if(b.heal&&p.hp<p.maxhp)p.calm+=dt*b.heal/100;};

// ---------- окно магазина ----------
let shop=null,note="";
function closeShop(){if(shop){shop.remove();shop=null;input.pressed={};}}
function drawShop(){const p=G.p,top=shop.querySelector(".list")?.scrollTop||0;
 shop.innerHTML=`<header><b>МАГАЗИН · ${CLS[cls].name}</b><span>◆ ${p.geo} · сборка ${p.worn.length}/${MAX}</span><button data-x>✕</button></header><p>${note||"Купленный баф можно снимать и надевать бесплатно."}</p><div class="list">`+
 list(cls).map(u=>{const on=p.worn.includes(u.id),has=p.bought.includes(u.id);return`<button data-id="${u.id}" class="${on?"on":""}"><b>${u.name}</b><span>${u.text}</span><i>${on?"✓ Надет · снять":has?"Надеть":"Купить ◆ "+u.price}</i></button>`;}).join("")+"</div>";
 shop.querySelector(".list").scrollTop=top;}
function openShop(){if(shop)return closeShop();if(menu||G.state!=="play"||G.p.dead){toast("Магазин доступен во время игры",1.5);return;}
 G.inv.open=false;for(const k in input.down)input.down[k]=false;note="";shop=document.createElement("div");shop.id="shop";
 shop.addEventListener("touchmove",e=>e.stopPropagation());
 shop.onclick=e=>{const t=e.target.closest("button");if(!t)return;if("x"in t.dataset)return closeShop();
  const p=G.p,u=list(cls).find(u=>u.id===t.dataset.id),i=p.worn.indexOf(u.id);note="";
  if(i>=0)p.worn.splice(i,1);
  else if(!p.bought.includes(u.id)){if(p.geo<u.price)note="Не хватает кристаллов: нужно ◆ "+u.price;else{p.geo-=u.price;p.bought.push(u.id);if(p.worn.length<MAX)p.worn.push(u.id);else note="Куплено. Все 8 мест заняты: сними другой баф.";sfx("geo");}}
  else if(p.worn.length<MAX)p.worn.push(u.id);else note="Уже надето 8 бафов: сначала сними один.";
  recalc(p);drawShop();};
 document.getElementById("stage").appendChild(shop);drawShop();}
const st=step;step=function(dt){if(shop){if(input.pressed.inv)closeShop();input.pressed={};return;}st(dt);};
{const b=document.createElement("button");b.type="button";b.className="mini";b.textContent="🛒";b.title="Магазин бафов";b.onclick=openShop;document.querySelector(".minibar").appendChild(b);}
