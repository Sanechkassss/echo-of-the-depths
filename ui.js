"use strict";
// ---------- кнопки в стиле тёмного фэнтези: значок в круге, подпись снизу ----------
{const svg=d=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#e9dcff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`)}')`;
const I={attack:"M40 6l-2 10-18 18-6-6L32 10zM10 24l14 14M17 31l-9 9",jump:"M12 24L24 12l12 12M12 36l12-12 12 12",dash:"M6 16h24a6 6 0 1 0-6-6M6 25h32a6 6 0 1 1-6 6M6 34h12",
 shield:"M24 5l16 6v12c0 10-7 17-16 20C15 40 8 33 8 23V11z",slam:"M24 5v22M14 18l10 10 10-10M7 40l9-5 8 6 8-6 9 5",whirl:"M24 24c4 0 5 6 0 7-7 2-12-6-8-12 6-9 21-5 21 6 0 13-17 18-26 9C2 25 9 7 26 7",
 bolt:"M28 4L11 27h12l-3 17 17-24H25z",wave:"M24 20a4 4 0 1 0 .1 0M15 15a13 13 0 0 0 0 18M33 15a13 13 0 0 1 0 18M9 9a21 21 0 0 0 0 30M39 9a21 21 0 0 1 0 30",
 blink:"M8 36c6-20 18-26 32-24M30 4l11 8-9 10M8 42h.1M15 32h.1",knives:"M8 40l14-14 8-16-16 8M24 42l16-18 2-12-12 4",lunge:"M6 24h34M28 12l12 12-12 12M6 14h12M6 34h12",
 fire:"M24 4c3 12 14 14 14 26a14 14 0 0 1-28 0c0-7 4-10 6-14 2 5 3 6 6 7 3-6 3-12 2-19z"};
Object.assign(I,{storm:I.bolt,boom:I.fire,spears:I.knives,void:I.wave});
const btn=a=>document.querySelector(`#touch [data-act="${a}"]`);
const set=(a,label,k)=>{const b=btn(a);if(!b)return;b.textContent="";b.dataset.l=label;b.style.setProperty("--i",svg(I[k]||I.wave));};
set("attack","Удар","attack");set("jump","Прыжок","jump");set("dash","Рывок","dash");
let sig="";syncPad=function(){const p=G.p;if(!p)return;const s=p.weapon+(p.armor?p.form:"");if(s===sig)return;sig=s;
 ["spell","nova"].forEach((a,i)=>{const k=skills(p)[i];set(a,p.armor?["Луч","Волна"][i]:SK[k][0],p.armor?["bolt","wave"][i]:k);});};
syncPad();
const css=document.createElement("style"),R="calc(env(safe-area-inset-right,0px) + ",B="calc(env(safe-area-inset-bottom,0px) + ";
const at=(a,size,r,b)=>`#touch .tb[data-act="${a}"]{width:calc(${size}*var(--u));height:calc(${size}*var(--u));right:${R}${r}*var(--u));bottom:${B}${b}*var(--u))}`;
css.textContent=`#touch .tb[data-act]{font-size:0;overflow:visible;opacity:.95;background:radial-gradient(circle at 50% 35%,rgba(78,55,112,.88),rgba(20,13,36,.9) 72%);border:2px solid #a98be0;box-shadow:0 0 0 3px rgba(14,8,26,.85),0 0 0 4px rgba(150,115,215,.5),0 0 12px rgba(160,100,255,.45),inset 0 0 12px rgba(170,120,255,.3)}
#touch .tb[data-act]::before{content:"";width:58%;height:58%;background:var(--i) center/contain no-repeat;filter:drop-shadow(0 0 4px #b37bff)}
#touch .tb[data-act]::after{content:attr(data-l);position:absolute;top:calc(100% + 4px);left:50%;transform:translateX(-50%);white-space:nowrap;text-transform:uppercase;font:700 calc(2.8*var(--u)) Inter,sans-serif;color:#f2ecff;text-shadow:0 1px 3px #000,0 0 4px #000}
#touch .tb[data-act].on{filter:brightness(1.6)}
#touch .tb[data-act="attack"],#touch .tb[data-act="jump"]{border-width:3px;box-shadow:0 0 0 4px rgba(14,8,26,.85),0 0 0 6px #8e68cf,0 0 20px rgba(165,95,255,.75),inset 0 0 18px rgba(175,120,255,.4)}
${at("jump",27,4,10)}${at("attack",27,35,8)}${at("dash",15,6,44)}${at("spell",14,25,43)}${at("nova",14,44,42)}
#touch #joy{background:radial-gradient(circle,rgba(30,24,44,.35),rgba(30,24,44,.7));border:3px solid rgba(210,200,230,.55);box-shadow:0 0 0 4px rgba(14,8,26,.6)}
#touch #joy::before{content:"";position:absolute;inset:0;pointer-events:none;background:url('data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#e6e0f2"><path d="M50 5l8 12H42zM50 95l-8-12h16zM5 50l12-8v16zM95 50l-12 8V42z"/></svg>')}')}
#touch #joy i{background:radial-gradient(circle at 40% 35%,#a7a1b3,#4d475b 70%);border:3px solid #1a1426}`;
document.head.appendChild(css);document.body.appendChild(css);}
