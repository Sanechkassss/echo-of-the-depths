"use strict";
// ---------- облегчение для телефона ----------
if(document.documentElement.classList.contains("tm")){
 // картинка рисуется в 3/4 разрешения: почти вдвое меньше пикселей
 cv.width=VW*.75;cv.height=VH*.75;
 // размытые свечения очень дорогие на телефонах
 Object.defineProperty(ctx,"shadowBlur",{get:()=>0,set(){}});
 const b0=burst;burst=function(x,y,n,...a){const free=90-G.parts.length;if(free>0)b0(x,y,Math.min(free,Math.ceil(n/2)),...a);};
 const d0=drawLight;drawLight=function(ox,oy){const all=G.parts;G.parts=all.filter(q=>q.s>6).slice(0,6);d0(ox,oy);G.parts=all;};
 document.head.insertAdjacentHTML("beforeend","<style>#touch #joy{box-shadow:none}#touch #joy,#touch #joy i{will-change:transform}#touch .tb[data-act]::before{filter:none}#touch .tb[data-act]{box-shadow:0 0 0 3px rgba(14,8,26,.85),0 0 0 5px #6f52a8}</style>");
}

// слабый телефон: если кадров мало, качество снижается само (и это запоминается)
if(document.documentElement.classList.contains("tm")){
 let q=0,n=0,sum=0,last=0;try{q=+localStorage.getItem("echo_quality")||0;}catch(e){}
 const light=drawLight,parts=burst;
 const apply=()=>{const k=[.75,.6,.5][q];cv.width=Math.round(VW*k);cv.height=Math.round(VH*k);
  drawLight=q<2?light:()=>{};burst=q<2?parts:()=>{};};
 apply();
 (function watch(t){const d=t-last;last=t;if(G.state==="play"&&!shop&&!menu&&d>0&&d<200){sum+=d;n++;}
  if(sum>4000){if(n/sum*1000<45&&q<2){q++;apply();try{localStorage.setItem("echo_quality",q);}catch(e){}}n=sum=0;}
  requestAnimationFrame(watch);})(0);
}
