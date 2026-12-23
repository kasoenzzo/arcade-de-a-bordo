/* Dibujo común de los juegos de lienzo: pegatinas con borde blanco, etiquetas de papel, partículas y marcador */
(()=>{
const A=ARC,{store,fmt,chip,head,stage,$,calm}=A;
const C={r:'#ff5b3a',j:'#2cc4a0',s:'#ffc53d',b:'#5b9dff',l:'#a58bff',p:'#ff7aa8',cream:'#fff4d6',ink:'#17120a',navy:'#1c2a5e',wood:'#c98a4b',o:'#ff8a3d',g:'#7ccf4a'};
const RR=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
/* contorno de pegatina del trazado actual y relleno */
const stk=(c,fill,lw=5,edge='#fff')=>{c.lineJoin='round';c.lineCap='round';c.lineWidth=lw;c.strokeStyle=edge;c.stroke();c.fillStyle=fill;c.fill()};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,7)};
const poly=(c,P)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const star=(c,x,y,r,k=.45)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
const cloud=(c,x,y,s,f='#ffffffd9')=>{c.fillStyle=f;c.beginPath();c.arc(x,y,14*s,0,7);c.arc(x+17*s,y-7*s,18*s,0,7);c.arc(x+38*s,y-1*s,14*s,0,7);c.rect(x-2*s,y-2*s,40*s,15.8*s);c.fill()};
const grad=(c,W,H,...S)=>{const g=c.createLinearGradient(0,0,0,H);S.forEach((s,i)=>g.addColorStop(i/(S.length-1),s));c.fillStyle=g;c.fillRect(0,0,W,H)};
const text=(c,t,x,y,px,f='#fff',font='Lilita')=>{c.font=`${font==='Lilita'?400:900} ${px}px ${font},system-ui`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(t,x,y)};
/* número grande del marcador, legible sobre cualquier fondo */
const big=(c,W,t,y=52,px=42)=>{c.font=`400 ${px}px Lilita,system-ui`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';c.lineWidth=px*.17;c.strokeStyle='#17120a55';c.strokeText(t,W/2,y);c.fillStyle='#fff';c.fillText(t,W/2,y)};
/* etiqueta de papel con el mensaje de empezar o repetir; no sale mientras está la tarjeta de resultado */
const tag=(c,W,H,t,s,y)=>{if(A.carded&&A.carded())return;c.save();c.font='400 25px Lilita,system-ui';const w1=c.measureText(t).width;c.font='800 12.5px Nunito,system-ui';const w2=s?c.measureText(s).width:0,k=Math.min(1,(W-20)/(Math.max(w1,w2)+44)),w=Math.max(w1,w2)+44,h=s?68:50;
  c.translate(W/2,y==null?H/2:y);c.rotate(-.025);c.scale(k,k);c.fillStyle='#00000038';RR(c,-w/2,-h/2+6,w,h,14);c.fill();RR(c,-w/2,-h/2,w,h,14);stk(c,C.cream,7);
  c.setLineDash([5,5]);c.lineWidth=1.6;c.strokeStyle='#17120a33';RR(c,-w/2+6,-h/2+6,w-12,h-12,9);c.stroke();c.setLineDash([]);
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=C.ink;c.font='400 25px Lilita,system-ui';c.fillText(t,0,s?1:9);if(s){c.fillStyle='#6d5c39';c.font='800 12.5px Nunito,system-ui';c.fillText(s,0,21)}c.restore()};
/* partículas: trocitos de papel */
const bits=()=>{let L=[];return{add(x,y,n,cols,o={}){const v=o.v||4;for(let i=0;i<n&&L.length<260;i++)L.push({x,y,vx:(Math.random()-.5)*v*1.6,vy:(Math.random()-.5)*v*1.6-(o.up||0),r:(o.r||3)*(.6+Math.random()*.9),a:Math.random()*7,c:Array.isArray(cols)?cols[Math.random()*cols.length|0]:cols,l:1,d:1/((o.t||34)*(.7+Math.random()*.6)),g:o.g==null?.16:o.g})},
    step(dt){for(const p of L){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=.15*dt;p.l-=p.d*dt}L=L.filter(p=>p.l>0)},
    draw(c){for(const p of L){c.save();c.globalAlpha=Math.min(1,p.l*2);c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-p.r,-p.r*.7,p.r*2,p.r*1.4);c.restore()}},shift(dx,dy){for(const p of L){p.x+=dx;p.y+=dy}},clear(){L=[]}}};
/* rótulos que suben y se desvanecen: +10, ¡Combo! */
const pops=()=>{let L=[];return{add(x,y,t,f='#fff',px=18){if(L.length<14)L.push({x,y,t,f,px,l:1})},step(dt){for(const p of L){p.y-=.7*dt;p.l-=.022*dt}L=L.filter(p=>p.l>0)},
    draw(c){for(const p of L){c.save();c.globalAlpha=Math.min(1,p.l*2);c.font=`400 ${p.px}px Lilita,system-ui`;c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#17120a80';c.strokeText(p.t,p.x,p.y);c.fillStyle=p.f;c.fillText(p.t,p.x,p.y);c.restore()}},clear(){L=[]}}};
/* temblor breve de la pantalla al chocar */
const shaker=()=>{let s=0;return{hit(v=8){if(!calm())s=v},on(c,fn){if(s>.3){c.save();c.translate((Math.random()-.5)*s,(Math.random()-.5)*s);fn();c.restore();s*=.86}else fn()}}};
/* fábrica: marcador, lienzo, bucle, récord y repetición.
   o:{key,unit:[uno,varios],label,W,H,tip,chips,after,step(dt,api),draw(api),onShow(extra),reset} */
const play=(el,o)=>{let best=store.get(o.key,0),raf,last=0,shown='';const W=o.W||300,H=o.H||480;
  el.innerHTML=(o.before||'')+head('',chip('sc',o.label||'Puntos',0)+(o.chips||'')+chip('bs','Récord',best?fmt(best):'–'))+`<div class="shell cvs"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite">${o.tip||''}</div>${o.after||''}`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const api={cv,ctx,W,H,get best(){return best},end:(score,x)=>{best=A.finish(score,Object.assign({key:o.key,unit:o.unit,lower:o.lower},typeof x==='string'?{title:x}:x))},
    show:(score,extra)=>{const t=score+'|'+best+'|'+(extra==null?'':extra);if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#bs').textContent=best?fmt(Math.max(best,o.lower?best:score)):score?fmt(score):'–';o.onShow&&o.onShow(extra)}},
    say:m=>{const s=$(el,'#st');if(s&&s.textContent!==m)s.textContent=m},
    pt:e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]},
    down:fn=>cv.addEventListener('pointerdown',e=>{e.preventDefault();const[x,y]=api.pt(e);fn(x,y,e)})};
  const loop=t=>{const dt=last?Math.min(2.2,(t-last)/16.67):1;last=t;o.step(dt,api);o.draw(api);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);api.stop=()=>{cancelAnimationFrame(raf);ro.disconnect()};if(o.reset)A.again=o.reset;return api};
A.dib={C,RR,stk,circ,poly,star,cloud,grad,text,big,tag,bits,pops,shaker,play};
})();
