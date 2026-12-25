"use strict";
// ---------- баланс классов ----------
Object.assign(CLS.assassin,{info:"15% шанс крита ×2, рывок вдвое чаще",hp:6,soul:200,regen:5});
Object.assign(CLS.mage,{info:"Умения чуть дешевле и сильнее, энергия восстанавливается быстрее",hp:5,soul:180,regen:6});
Object.assign(CLS.warrior,{info:"Здоровье 7, удар +1, щит гасит один удар раз в 8 с",hp:7,soul:180,regen:5});
WEAPONS.dagger.cd=.23;WEAPONS.greatsword.cd=.42;WEAPONS.staff.cd=.3;
Object.assign(STAT.en,{1:[20,40,60,80]});Object.assign(STAT.reg,{1:[1,2,3,4]});Object.assign(STAT.skill,{1:[1,1,2,2]});
Object.assign(STAT.cost,{1:[5,9,13,17]});Object.assign(STAT.dmg,{1:[1,1,2,3]});
// из каждого вида бафа действует только один уровень — самый высокий из надетых
const oneEach=p=>{const best={};for(const u of list(cls))if(p.worn.includes(u.id))best[u.k]=u.id;p.worn=Object.values(best);};
const rc=recalc;recalc=function(p){
 const last=p.worn[p.worn.length-1],u=list(cls).find(u=>u.id===last);
 if(u){const same=new Set(list(cls).filter(o=>o.k===u.k).map(o=>o.id));p.worn=p.worn.filter(id=>id===last||!same.has(id));}
 rc(p);};
const np5=newPlayer;newPlayer=()=>Object.assign(np5(),{bal:1});
// старые сохранения переводим на новые значения
function rebalance(p,done){if(!done){const old={assassin:[5,200],mage:[4,300],warrior:[8,160]}[cls],c=CLS[cls];
  p.maxhp+=c.hp-old[0];p.maxSoul+=c.soul-old[1];p.bal=1;}
 oneEach(p);rc(p);p.hp=p.maxhp;p.soul=Math.min(p.soul,p.maxSoul);}
