/* Cartas de baraja francesa y mesa de solitario: pintar, arrastrar, animar y celebrar */
(()=>{
const A=ARC,{sfx,calm}=A;
const SU=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],NM=['','As','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Jota','Reina','Rey'],SN=['picas','corazones','diamantes','tréboles'],red=c=>c.s===1||c.s===2;
/* c:{s,r,u} · u===false: boca abajo · k: identidad para animar */
const cd=(c,loc,style,o={})=>{const k=o.k===null?'':` data-k="${o.k!=null?o.k:c.k!=null?c.k:c.s*13+c.r}"`,l=loc?` data-loc="${loc}"`:'';if(c.u===false)return `<div class="cd dn${o.cls?' '+o.cls:''}"${l}${k} style="${style||''}"></div>`;
  const t=c.t?' trn':'';delete c.t;return `<div class="cd${red(c)?' r':''}${t}${o.cls?' '+o.cls:''}"${l}${k} style="${style||''}" aria-label="${NM[c.r]} de ${SN[c.s]}">${RK[c.r]}<span class="s">${SU[c.s]}</span><span class="c">${SU[c.s]}</span></div>`};
const nope=e=>{e.classList.remove('no-go');void e.offsetWidth;e.classList.add('no-go');A.buzz(20)};
/* o:{draw, tap(loc,el), can(loc), drop(desde,hasta), ro} — tap y drop devuelven si la jugada ha valido */
const mesa=(fe,o)=>{fe.classList.add('mesa');const paint=ms=>A.flip(fe,'.cd[data-k]',o.draw,ms);
  fe.addEventListener('click',e=>{const t=e.target.closest('[data-loc]');if(!t)return;const r=o.tap(t.dataset.loc,t);if(r===false)nope(t);else if(r)paint()});
  const off=A.drag(fe,{sel:'.cd[data-loc]',grab:el=>{const L=el.dataset.loc;if(!o.can(L))return null;const a=L.split(',');if(a[0]!=='t')return[el];return[...fe.querySelectorAll('.cd[data-loc]')].filter(x=>{const b=x.dataset.loc.split(',');return b[0]==='t'&&b[1]===a[1]&&+b[2]>=+a[2]}).sort((x,y)=>x.dataset.loc.split(',')[2]-y.dataset.loc.split(',')[2])},
    drop:(el,t)=>{const z=t.closest('[data-loc],[data-z]');if(!z)return false;if(!o.drop(el.dataset.loc,z.dataset.z||z.dataset.loc))return false;paint();return true}});
  let w=0;const ro=new ResizeObserver(()=>{const n=fe.clientWidth*1e4+fe.clientHeight;if(n!==w){w=n;o.draw()}});ro.observe(fe);
  return{paint,hint:list=>{window.__o=list;const E=list.map(l=>fe.querySelector(`[data-loc="${l}"],[data-z="${l}"]`)).filter(Boolean);E.forEach(e=>{e.classList.remove('hintc');void e.offsetWidth;e.classList.add('hintc')})},stop:()=>{off();ro.disconnect()}}};
/* alto libre para las columnas */
const room=(fe,tb)=>{tb.style.height='0px';return Math.max(160,fe.clientHeight-tb.offsetTop-12)};
/* separación entre cartas para que la columna quepa: [boca abajo, boca arriba] */
const gaps=(p,ch,free)=>{const nU=p.filter(c=>c.u!==false).length,nD=p.length-nU,dn=ch*.13;let up=ch*.34;if(nU>1)up=Math.min(up,Math.max(ch*.17,(free-ch-nD*dn)/(nU-1)));return[dn,up]};
/* al ganar, las cartas saltan de las pilas y rebotan */
const cascade=(fe,from)=>{if(calm())return()=>{};const cv=document.createElement('canvas');cv.className='casc';document.body.appendChild(cv);const d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
  const R=from.map(e=>e.getBoundingClientRect()),w=R[0].width,h=R[0].height,L=[];let raf,n=0,t=0,dead=false;
  const face=(x,y,s,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,w*.14):c.rect(x,y,w,h);c.fillStyle='#fbf8f1';c.fill();c.strokeStyle='#00000030';c.lineWidth=1;c.stroke();c.fillStyle=s===1||s===2?'#d8352a':'#17120a';c.font=`400 ${w*.36}px Lilita,system-ui`;c.textAlign='left';c.textBaseline='top';c.fillText(RK[r],x+w*.1,y+w*.08);c.font=`${w*.55}px Nunito,system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(SU[s],x+w*.6,y+h*.64)};
  const stop=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);cv.style.opacity=0;setTimeout(()=>cv.remove(),400)};
  const step=()=>{t++;if(t%7===1&&n<52){const i=n%4,r=13-(n>>2);L.push({x:R[i%R.length].left,y:R[i%R.length].top,vx:(Math.random()<.5?-1:1)*(1.6+Math.random()*3.4),vy:-Math.random()*5,s:i,r});n++}
    for(const p of L){if(p.off)continue;p.vy+=.42;p.x+=p.vx;p.y+=p.vy;if(p.y+h>H){p.y=H-h;p.vy*=-.78}if(p.x<-w||p.x>W)p.off=1;face(p.x,p.y,p.s,p.r)}
    if(n>=52&&L.every(p=>p.off)||t>620){stop();return}raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);return stop};
A.naipe={SU,RK,NM,SN,red,cd,mesa,room,gaps,nope,cascade};
})();
