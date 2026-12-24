"use strict";
// ---------- облегчение для телефона ----------
if(document.documentElement.classList.contains("tm")){
 // картинка рисуется в 3/4 разрешения: почти вдвое меньше пикселей
 cv.width=VW*.75;cv.height=VH*.75;
 // размытые свечения очень дорогие на телефонах
 Object.defineProperty(ctx,"shadowBlur",{get:()=>0,set(){}});
 const b0=burst;burst=function(x,y,n,...a){const free=90-G.parts.length;if(free>0)b0(x,y,Math.min(free,Math.ceil(n/2)),...a);};
 const d0=drawLight;drawLight=function(ox,oy){const all=G.parts;G.parts=all.filter(q=>q.s>6).slice(0,6);d0(ox,oy);G.parts=all;};
 document.head.insertAdjacentHTML("beforeend","<style>#touch .tb[data-act]::before{filter:none}#touch .tb[data-act]{box-shadow:0 0 0 3px rgba(14,8,26,.85),0 0 0 5px #6f52a8}</style>");
}
