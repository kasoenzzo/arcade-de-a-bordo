/* Séptima tanda (arcade): cueva, salto, corta fruta, defensa, globos, dos coches, cambio de color, dianas, papelera, teclas, canasta y penaltis */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,col,stage,sfx,win,toast,record,I,G}=A;
/* rótulo común sobre el lienzo */
const banner=(ctx,W,H,t,s,y)=>{y=y||H/2-30;ctx.fillStyle='#0b0c12c8';ctx.fillRect(0,y,W,70);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 24px Lilita,system-ui';ctx.fillText(t,W/2,y+32);ctx.font='800 12px Nunito,system-ui';ctx.fillStyle='#ffffffc0';ctx.fillText(s,W/2,y+52)};
const big=(ctx,W,t,y)=>{ctx.fillStyle='#ffffffe0';ctx.textAlign='center';ctx.font='400 40px Lilita,system-ui';ctx.fillText(t,W/2,y||56)};
const RR=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)};
/* fábrica de juego de lienzo: bucle, puntos y récord */
const cvGame=(el,o)=>{let best=store.get(o.key,0),raf,last=0,shown='';
  el.innerHTML=head('',chip('sc',o.unit||'Puntos',0)+(o.chips||'')+chip('bs','Récord',fmt(best)))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite">${o.tip||''}</div>${o.after||''}`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,o.W||300,o.H||480);cv._W=o.W||300;cv._H=o.H||480;
  const api={cv,ctx,get best(){return best},end:(score,msg)=>{sfx.lose();A.buzz(120);if(score>best){best=score;store.set(o.key,best);win('¡Récord: '+fmt(score)+'!')}else if(msg)toast(msg)},
    show:(score,extra)=>{const t=score+'|'+best+'|'+(extra||'');if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#bs').textContent=fmt(best);o.onShow&&o.onShow(extra)}}};
  const loop=t=>{const dt=last?Math.min(2.2,(t-last)/16.67):1;last=t;o.step(dt,api);o.draw(api);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);api.stop=()=>{cancelAnimationFrame(raf);ro.disconnect()};return api};
const pdown=(cv,fn)=>cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();fn((e.clientX-r.left)/r.width*cv._W,(e.clientY-r.top)/r.height*cv._H,e)});

/* ===== Cueva ===== */
G.cave={name:'Cueva',d:'Mantén pulsado para subir y no toques las paredes',p:'1',ac:'red',cat:'arcade',
  help:'Mantén el dedo en la pantalla para que la nave suba y suéltalo para que baje. La cueva se estrecha y aparecen rocas: aguanta todo lo que puedas.',
  rec:()=>{const b=store.get('cavebest',0);return b?'Récord '+fmt(b)+' m':''},
  mount(el){
  const W=300,H=460;let S,hold=false;
  const reset=()=>{S={st:'ready',y:H/2,vy:0,x:0,cols:[],rocks:[],sp:2.4,trail:[],dist:0}; let t=60,b=H-60;for(let i=0;i<=W/6+2;i++)S.cols.push([t,b])};
  const g=cvGame(el,{key:'cavebest',unit:'Metros',W,H,tip:'Mantén pulsado para subir',
    step(dt){if(S.st!=='play')return;S.vy+=(hold?-.32:.3)*dt;S.vy=clamp(S.vy,-5,5.5);S.y+=S.vy*dt;S.x+=S.sp*dt;S.dist+=S.sp*dt/10;S.sp=Math.min(5,2.4+S.dist/400);
      while(S.x>=6){S.x-=6;S.cols.shift();const[t,b]=S.cols[S.cols.length-1],gap=Math.max(120,240-S.dist/6);let nt=clamp(t+(Math.random()-.5)*16,20,H-20-gap);S.cols.push([nt,nt+gap+(b-t-gap)*.9]);
        if(Math.random()<.025+S.dist/40000){const[a,c]=S.cols[S.cols.length-1];S.rocks.push({x:W+20,y:a+20+Math.random()*(c-a-60),h:28+Math.random()*24})}}
      S.rocks.forEach(r=>r.x-=S.sp*dt);S.rocks=S.rocks.filter(r=>r.x>-20);S.trail.push([70,S.y]);if(S.trail.length>18)S.trail.shift();S.trail.forEach(p=>p[0]-=S.sp*dt);
      const ci=Math.floor((70+S.x)/6),[t,b]=S.cols[ci]||[0,H];const hit=S.y-7<t||S.y+7>b||S.rocks.some(r=>Math.abs(r.x-70)<14&&S.y>r.y-6&&S.y<r.y+r.h+6);
      if(hit){S.st='over';g.end(Math.floor(S.dist),'¡Choque! '+Math.floor(S.dist)+' m')}},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2b1810');gr.addColorStop(1,'#120b08');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#6b3b22';c.beginPath();c.moveTo(-S.x,0);S.cols.forEach(([t],i)=>c.lineTo(i*6-S.x,t));c.lineTo(W+20,0);c.fill();
      c.beginPath();c.moveTo(-S.x,H);S.cols.forEach(([,b],i)=>c.lineTo(i*6-S.x,b));c.lineTo(W+20,H);c.fill();
      c.strokeStyle='#c46a35';c.lineWidth=3;c.beginPath();S.cols.forEach(([t],i)=>i?c.lineTo(i*6-S.x,t):c.moveTo(-S.x,t));c.stroke();c.beginPath();S.cols.forEach(([,b],i)=>i?c.lineTo(i*6-S.x,b):c.moveTo(-S.x,b));c.stroke();
      c.fillStyle='#8a4c2a';S.rocks.forEach(r=>{RR(c,r.x-10,r.y,20,r.h,8);c.fill()});
      S.trail.forEach(([x,y],i)=>{c.fillStyle=`rgba(255,197,61,${i/30})`;c.beginPath();c.arc(x,y,3+i/5,0,7);c.fill()});
      c.save();c.translate(70,S.y);c.rotate(S.vy*.06);c.fillStyle='#ffc53d';c.beginPath();c.moveTo(14,0);c.lineTo(-10,-9);c.lineTo(-6,0);c.lineTo(-10,9);c.closePath();c.fill();c.fillStyle='#5b9dff';c.beginPath();c.arc(3,-1,3.5,0,7);c.fill();c.restore();
      big(c,W,Math.floor(S.dist)+' m',40);if(S.st==='ready')banner(c,W,H,'Toca para despegar','Mantén pulsado para subir');if(S.st==='over')banner(c,W,H,Math.floor(S.dist)+' metros','Toca para volver a intentarlo');g.show(Math.floor(S.dist))}});
  const press=()=>{if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';hold=true};
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();press()});const rel=()=>hold=false;g.cv.addEventListener('pointerup',rel);g.cv.addEventListener('pointercancel',rel);g.cv.addEventListener('pointerleave',rel);
  A.keyH=e=>{if(e.key===' '){e.preventDefault();if(e.type!=='keyup')press()}};const ku=e=>{if(e.key===' ')hold=false};addEventListener('keyup',ku);
  reset();return()=>{g.stop();removeEventListener('keyup',ku)}}};

/* ===== Salto ===== */
G.jump={name:'Salto',d:'Rebota de plataforma en plataforma hacia arriba',p:'1',ac:'jade',cat:'arcade',
  help:'El personaje salta solo. Mantén pulsada la mitad izquierda o derecha de la pantalla para moverte. Las plataformas grises se mueven y las marrones se rompen al pisarlas. Si caes, se acaba.',
  rec:()=>{const b=store.get('jumpbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480;let S,dir=0;
  const plat=y=>{const r=Math.random(),t=S&&S.h>800&&r<.18?'b':S&&S.h>400&&r<.35?'m':'n';return{x:Math.random()*(W-56),y,t,vx:t==='m'?(Math.random()<.5?-1:1)*(1+Math.random()):0,br:0}};
  const reset=()=>{S={st:'ready',x:W/2,y:H-80,vy:0,vx:0,h:0,P:[]};for(let y=H-20;y>-40;y-=60)S.P.push(plat(y));S.P[0].x=W/2-28;S.P[0].t='n'};
  const g=cvGame(el,{key:'jumpbest',unit:'Altura',W,H,tip:'Mantén pulsado un lado para moverte',
    step(dt){if(S.st!=='play')return;S.vx+=(dir*.5-S.vx*.12)*dt;S.x+=S.vx*dt*1.4;if(S.x<-10)S.x=W+10;if(S.x>W+10)S.x=-10;S.vy+=.32*dt;S.y+=S.vy*dt;
      if(S.vy>0)for(const p of S.P){if(p.br)continue;if(S.x>p.x-6&&S.x<p.x+62&&S.y+12>=p.y&&S.y+12-S.vy*dt<=p.y+2){if(p.t==='b'){p.br=1;sfx.pop();continue}S.vy=-10.5;sfx.flap();break}}
      S.P.forEach(p=>{if(p.t==='m'){p.x+=p.vx*dt;if(p.x<0||p.x>W-56)p.vx*=-1}if(p.br)p.y+=6*dt});
      if(S.y<H*.42){const d=H*.42-S.y;S.y=H*.42;S.h+=d;S.P.forEach(p=>p.y+=d)}
      S.P=S.P.filter(p=>p.y<H+20);while(S.P.length<9){const top=Math.min(...S.P.map(p=>p.y));S.P.push(plat(top-(55+Math.min(45,S.h/80))))}
      if(S.y>H+30){S.st='over';g.end(Math.floor(S.h/10),'Has caído a '+Math.floor(S.h/10))}},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,`hsl(${200+S.h/50%120} 60% 22%)`);gr.addColorStop(1,'#0e1a24');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#ffffff10';for(let i=0;i<14;i++){c.beginPath();c.arc((i*73)%W,((i*131)+S.h*.2)%H,1.5,0,7);c.fill()}
      S.P.forEach(p=>{c.fillStyle=p.t==='b'?'#a0643a':p.t==='m'?'#8a93a8':'#2cc4a0';RR(c,p.x,p.y,56,10,5);c.fill();c.fillStyle='#ffffff40';c.fillRect(p.x+4,p.y+1,48,2)});
      c.save();c.translate(S.x,S.y);c.fillStyle='#ffc53d';RR(c,-12,-12,24,24,8);c.fill();c.fillStyle='#1b1b1b';c.beginPath();c.arc(-4+S.vx,-3,2.6,0,7);c.arc(5+S.vx,-3,2.6,0,7);c.fill();c.restore();
      big(c,W,fmt(Math.floor(S.h/10)),46);if(S.st==='ready')banner(c,W,H,'Toca para empezar','Mantén pulsado un lado para moverte');if(S.st==='over')banner(c,W,H,'Altura '+fmt(Math.floor(S.h/10)),'Toca para volver a saltar');g.show(Math.floor(S.h/10))}});
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';const r=g.cv.getBoundingClientRect();dir=e.clientX-r.left<r.width/2?-1:1});
  g.cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'){const r=g.cv.getBoundingClientRect();if(dir)dir=e.clientX-r.left<r.width/2?-1:1}});
  const rel=()=>dir=0;g.cv.addEventListener('pointerup',rel);g.cv.addEventListener('pointercancel',rel);
  const kd=e=>{if(e.key==='ArrowLeft')dir=-1;if(e.key==='ArrowRight')dir=1;if(e.key===' '&&S.st!=='play'){S.st==='over'?reset():S.st='play'}},ku=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')dir=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);reset();return()=>{g.stop();removeEventListener('keydown',kd);removeEventListener('keyup',ku)}}};

/* ===== Corta fruta ===== */
G.fruit={name:'Corta fruta',d:'Desliza para cortar la fruta y esquiva las bombas',p:'1',ac:'red',cat:'arcade',
  help:'Desliza el dedo para cortar las frutas que saltan. Si cortas varias de un solo trazo sumas combo. Si se te caen tres frutas sin cortar o tocas una bomba, se acaba.',
  rec:()=>{const b=store.get('fruitbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,FR=[['#ff5b3a','#ffd0c4'],['#ffc53d','#fff3c4'],['#8bd94a','#e4ffc4'],['#ff7aa8','#ffd8e6'],['#a58bff','#e2d9ff'],['#ff9a3a','#ffe0c0']];let S,trail=[];
  const reset=()=>{S={st:'ready',F:[],bits:[],score:0,miss:0,t:0,next:30}};
  const spawn=()=>{const n=1+Math.floor(Math.random()*Math.min(4,1+S.score/25));for(let k=0;k<n;k++){const bomb=Math.random()<Math.min(.22,.06+S.score/600);S.F.push({x:40+Math.random()*(W-80),y:H+20,vx:(Math.random()-.5)*2.4,vy:-(10.5+Math.random()*2.5),r:bomb?16:18+Math.random()*6,b:bomb,c:FR[Math.random()*FR.length|0],a:0,va:(Math.random()-.5)*.2,cut:false})}};
  const g=cvGame(el,{key:'fruitbest',W,H,chips:chip('vd','Fallos','0/3'),tip:'Desliza el dedo para cortar',
    onShow:x=>{$(el,'#vd').textContent=S.miss+'/3'},
    step(dt){trail=trail.filter(p=>performance.now()-p[2]<140);if(S.st!=='play')return;S.t+=dt;if(S.t>S.next){S.t=0;S.next=Math.max(36,80-S.score/2);spawn()}
      S.F.forEach(f=>{f.vy+=.22*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt});S.bits.forEach(b=>{b.vy+=.25*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt});S.bits=S.bits.filter(b=>b.l>0);
      for(const f of S.F)if(f.y>H+40&&!f.cut){f.gone=1;if(!f.b){S.miss++;sfx.bad();if(S.miss>=3){S.st='over';g.end(S.score,'¡Tres fallos! '+S.score+' puntos')}}}S.F=S.F.filter(f=>!f.gone&&!f.cut)},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a2216');gr.addColorStop(1,'#1c120c');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.strokeStyle='#ffffff08';c.lineWidth=2;for(let y=40;y<H;y+=60){c.beginPath();c.moveTo(0,y);c.lineTo(W,y+8);c.stroke()}
      S.F.forEach(f=>{c.save();c.translate(f.x,f.y);c.rotate(f.a);if(f.b){c.fillStyle='#1b1b1b';c.beginPath();c.arc(0,0,f.r,0,7);c.fill();c.strokeStyle='#ff5b3a';c.lineWidth=3;c.beginPath();c.moveTo(0,-f.r);c.quadraticCurveTo(8,-f.r-10,4,-f.r-14);c.stroke();c.fillStyle='#ffc53d';c.beginPath();c.arc(4,-f.r-14,3,0,7);c.fill()}
        else{c.fillStyle=f.c[0];c.beginPath();c.arc(0,0,f.r,0,7);c.fill();c.fillStyle='#ffffff40';c.beginPath();c.arc(-f.r*.35,-f.r*.35,f.r*.3,0,7);c.fill();c.fillStyle='#3a8a2a';c.beginPath();c.ellipse(2,-f.r,5,2.5,.5,0,7);c.fill()}c.restore()});
      S.bits.forEach(b=>{c.globalAlpha=Math.min(1,b.l/20);c.fillStyle=b.c;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill()});c.globalAlpha=1;
      if(trail.length>1){c.strokeStyle='#ffffffd0';c.lineCap='round';for(let i=1;i<trail.length;i++){c.lineWidth=i/trail.length*7;c.beginPath();c.moveTo(trail[i-1][0],trail[i-1][1]);c.lineTo(trail[i][0],trail[i][1]);c.stroke()}}
      big(c,W,S.score);if(S.st==='ready')banner(c,W,H,'Toca para empezar','Desliza para cortar, evita las bombas');if(S.st==='over')banner(c,W,H,S.score+' puntos','Toca para jugar otra vez');g.show(S.score,S.miss)}});
  const pt=e=>{const r=g.cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H,performance.now()]};
  let down=false;
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}if(S.st==='ready'){S.st='play';spawn();return}down=true;trail=[pt(e)]});
  g.cv.addEventListener('pointermove',e=>{if(!down||S.st!=='play')return;const p=pt(e),q=trail[trail.length-1];trail.push(p);if(!q)return;let n=0;
    for(const f of S.F){if(f.cut)continue;const dx=p[0]-q[0],dy=p[1]-q[1],L=dx*dx+dy*dy||1,t=clamp(((f.x-q[0])*dx+(f.y-q[1])*dy)/L,0,1),px=q[0]+t*dx,py=q[1]+t*dy;
      if((f.x-px)**2+(f.y-py)**2<(f.r+4)**2){f.cut=true;if(f.b){S.st='over';sfx.thump?sfx.thump():0;g.end(S.score,'¡Bomba! '+S.score+' puntos');return}n++;S.score++;
        for(let k=0;k<8;k++)S.bits.push({x:f.x,y:f.y,vx:(Math.random()-.5)*5,vy:(Math.random()-.8)*4,r:2+Math.random()*4,c:k%2?f.c[0]:f.c[1],l:30+Math.random()*20})}}
    if(n){sfx.pop();if(n>1){S.score+=n;toast('¡Combo ×'+n+'!')}}});
  const up=()=>down=false;g.cv.addEventListener('pointerup',up);g.cv.addEventListener('pointercancel',up);
  reset();return()=>g.stop()}};

/* ===== Defensa ===== */
G.def={name:'Defensa',d:'Protege las ciudades de los misiles',p:'1',ac:'sky',cat:'arcade',
  help:'Toca el cielo para lanzar un antimisil a ese punto: al llegar explota y destruye los misiles que atrapa. Cada oleada es más rápida. Si caen todas las ciudades, se acaba.',
  rec:()=>{const b=store.get('defbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,GY=H-40;let S;
  const reset=()=>{S={st:'ready',M:[],X:[],B:[],cities:[50,100,200,250].map(x=>({x,a:1})),wave:1,left:0,score:0,t:0,ammo:12}};
  const startWave=()=>{S.left=6+S.wave*3;S.ammo=10+S.wave*3;S.t=0};
  const g=cvGame(el,{key:'defbest',W,H,chips:chip('wv','Oleada',1),tip:'Toca el cielo para disparar',onShow:()=>{$(el,'#wv').textContent=S.wave},
    step(dt){if(S.st!=='play')return;S.t+=dt;const rate=Math.max(18,70-S.wave*6);if(S.left>0&&S.t>rate){S.t=0;S.left--;const tg=[...S.cities.filter(c=>c.a).map(c=>c.x),150];const tx=tg[Math.random()*tg.length|0],sx=Math.random()*W,sp=.5+S.wave*.12;const d=Math.hypot(tx-sx,GY);S.M.push({sx,sy:0,x:sx,y:0,vx:(tx-sx)/d*sp,vy:GY/d*sp})}
      S.M.forEach(m=>{m.x+=m.vx*dt;m.y+=m.vy*dt});S.B.forEach(b=>{const d=Math.hypot(b.tx-b.x,b.ty-b.y);if(d<6*dt){S.X.push({x:b.tx,y:b.ty,r:2,g:1});b.done=1}else{b.x+=(b.tx-b.x)/d*6*dt;b.y+=(b.ty-b.y)/d*6*dt}});S.B=S.B.filter(b=>!b.done);
      S.X.forEach(x=>{x.r+=(x.g?1.6:-1)*dt;if(x.r>34)x.g=0});S.X=S.X.filter(x=>x.r>0);
      S.M=S.M.filter(m=>{if(S.X.some(x=>Math.hypot(x.x-m.x,x.y-m.y)<x.r)){S.score+=10;sfx.pop();return false}if(m.y>=GY){S.X.push({x:m.x,y:GY,r:2,g:1});const c=S.cities.find(c=>c.a&&Math.abs(c.x-m.x)<20);if(c){c.a=0;sfx.bad();A.buzz(80)}return false}return true});
      if(!S.cities.some(c=>c.a)){S.st='over';g.end(S.score,'Han caído todas las ciudades');return}
      if(S.left<=0&&!S.M.length&&!S.X.length){const bonus=S.cities.filter(c=>c.a).length*50+S.ammo*5;S.score+=bonus;S.wave++;sfx.good();toast(`Oleada superada · +${bonus}`);startWave()}},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#05081a');gr.addColorStop(1,'#1a2350');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#ffffff30';for(let i=0;i<30;i++){c.fillRect((i*97)%W,(i*53)%(H-120),1.5,1.5)}
      c.fillStyle='#2a3a1a';c.fillRect(0,GY,W,40);c.fillStyle='#3a4f22';c.beginPath();c.moveTo(130,GY);c.lineTo(150,GY-18);c.lineTo(170,GY);c.fill();
      S.cities.forEach(ct=>{if(!ct.a){c.fillStyle='#3a3a3a';c.fillRect(ct.x-12,GY-4,24,4);return}c.fillStyle='#5b9dff';c.fillRect(ct.x-14,GY-12,8,12);c.fillRect(ct.x-5,GY-18,8,18);c.fillRect(ct.x+4,GY-9,9,9);c.fillStyle='#ffe28a';c.fillRect(ct.x-3,GY-14,2,2);c.fillRect(ct.x-11,GY-9,2,2)});
      S.M.forEach(m=>{c.strokeStyle='#ff5b3a90';c.lineWidth=1.5;c.beginPath();c.moveTo(m.sx,m.sy);c.lineTo(m.x,m.y);c.stroke();c.fillStyle='#fff';c.fillRect(m.x-1.5,m.y-1.5,3,3)});
      S.B.forEach(b=>{c.strokeStyle='#2cc4a0';c.lineWidth=1.5;c.beginPath();c.moveTo(150,GY-18);c.lineTo(b.x,b.y);c.stroke();c.strokeStyle='#ffffff60';c.beginPath();c.arc(b.tx,b.ty,4,0,7);c.stroke()});
      S.X.forEach(x=>{const rg=c.createRadialGradient(x.x,x.y,0,x.x,x.y,x.r);rg.addColorStop(0,'#fff');rg.addColorStop(.5,'#ffc53d');rg.addColorStop(1,'#ff5b3a00');c.fillStyle=rg;c.beginPath();c.arc(x.x,x.y,x.r,0,7);c.fill()});
      c.fillStyle='#ffffffb0';c.font='800 11px Nunito,system-ui';c.textAlign='left';c.fillText('Antimisiles: '+S.ammo,8,H-12);
      big(c,W,S.score,46);if(S.st==='ready')banner(c,W,H,'Toca para empezar','Dispara para interceptar los misiles');if(S.st==='over')banner(c,W,H,S.score+' puntos','Toca para defender otra vez');g.show(S.score,S.wave)}});
  pdown(g.cv,(x,y)=>{if(S.st==='over'){reset();return}if(S.st==='ready'){S.st='play';startWave();return}if(S.ammo<=0||y>GY-24){sfx.bad();return}S.ammo--;S.B.push({x:150,y:GY-18,tx:x,ty:y});sfx.tap()});
  g.cv._W=W;g.cv._H=H;reset();return()=>g.stop()}};

/* ===== Globos ===== */
G.pop={name:'Globos',d:'Explota los globos antes de que escapen',p:'1',ac:'rose',cat:'arcade',
  help:'Toca los globos para explotarlos. Los dorados valen cinco puntos y los negros quitan tiempo. Tienes 45 segundos.',
  rec:()=>{const b=store.get('popbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,CL=['#ff5b3a','#ffc53d','#2cc4a0','#5b9dff','#a58bff','#ff7aa8'];let S;
  const reset=()=>{S={st:'ready',B:[],P:[],score:0,time:45*60,t:0}};
  const g=cvGame(el,{key:'popbest',W,H,chips:chip('tm','Tiempo',45),tip:'Toca los globos',onShow:()=>{$(el,'#tm').textContent=Math.ceil(S.time/60)},
    step(dt){if(S.st!=='play')return;S.time-=dt;if(S.time<=0){S.st='over';S.time=0;if(S.score>g.best){g.end(S.score)}else{sfx.good();toast(S.score+' globos')}return}
      S.t+=dt;if(S.t>Math.max(12,30-S.score/8)){S.t=0;const k=Math.random();S.B.push({x:24+Math.random()*(W-48),y:H+30,r:18+Math.random()*8,v:1.2+Math.random()*1.4+S.score/120,c:k<.07?'gold':k<.17?'black':CL[Math.random()*CL.length|0],w:Math.random()*7})}
      S.B.forEach(b=>{b.y-=b.v*dt;b.w+=.05*dt});S.B=S.B.filter(b=>b.y>-50);S.P.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});S.P=S.P.filter(p=>p.l>0)},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#7cc6ff');gr.addColorStop(1,'#cfeeff');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#ffffffb0';[[60,90],[220,160],[120,300]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,18,0,7);c.arc(x+18,y-6,22,0,7);c.arc(x+40,y,16,0,7);c.fill()});
      S.B.forEach(b=>{const x=b.x+Math.sin(b.w)*4;c.strokeStyle='#00000040';c.lineWidth=1;c.beginPath();c.moveTo(x,b.y+b.r);c.quadraticCurveTo(x+6,b.y+b.r+16,x,b.y+b.r+30);c.stroke();
        c.fillStyle=b.c==='gold'?'#ffd23f':b.c==='black'?'#24242c':b.c;c.beginPath();c.ellipse(x,b.y,b.r*.86,b.r,0,0,7);c.fill();c.fillStyle='#ffffff60';c.beginPath();c.ellipse(x-b.r*.3,b.y-b.r*.35,b.r*.2,b.r*.3,-.4,0,7);c.fill();
        if(b.c==='gold'){c.fillStyle='#8a5a00';c.font='400 14px Lilita';c.textAlign='center';c.fillText('5',x,b.y+5)}});
      S.P.forEach(p=>{c.fillStyle=p.c;c.globalAlpha=p.l/20;c.fillRect(p.x,p.y,4,4)});c.globalAlpha=1;
      c.fillStyle='#1b1b1b';c.textAlign='center';c.font='400 40px Lilita,system-ui';c.fillText(S.score,W/2,56);
      if(S.st==='ready')banner(c,W,H,'Toca para empezar','45 segundos para explotar globos');if(S.st==='over')banner(c,W,H,S.score+' puntos','Toca para jugar otra vez');g.show(S.score,Math.ceil(S.time/60))}});
  pdown(g.cv,(x,y)=>{if(S.st==='over'){reset();return}if(S.st==='ready'){S.st='play';return}
    for(let i=S.B.length-1;i>=0;i--){const b=S.B[i],bx=b.x+Math.sin(b.w)*4;if((x-bx)**2+(y-b.y)**2<(b.r+8)**2){S.B.splice(i,1);if(b.c==='black'){S.time=Math.max(0,S.time-5*60);sfx.bad();toast('−5 segundos')}else{S.score+=b.c==='gold'?5:1;b.c==='gold'?sfx.good():sfx.pop()}
        for(let k=0;k<10;k++)S.P.push({x:bx,y:b.y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,l:20,c:b.c==='gold'?'#ffd23f':b.c==='black'?'#444':b.c});return}}});
  g.cv._W=W;g.cv._H=H;reset();return()=>g.stop()}};

/* ===== Dos coches ===== */
G.cars={name:'Dos coches',d:'Controla dos coches a la vez: coge círculos, esquiva cuadrados',p:'1',ac:'sky',cat:'arcade',
  help:'Cada mitad de la pantalla controla un coche: toca para cambiarlo de carril. Recoge todos los círculos y esquiva los cuadrados. Si un círculo se escapa o chocas, se acaba.',
  rec:()=>{const b=store.get('carsbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,LX=[37.5,112.5,187.5,262.5],CY=H-70;let S;
  const reset=()=>{S={st:'ready',lane:[0,3],cx:[LX[0],LX[3]],O:[],score:0,sp:3,t:0}};
  const g=cvGame(el,{key:'carsbest',W,H,tip:'Toca cada mitad para cambiar de carril',
    step(dt){for(const k of[0,1])S.cx[k]+=(LX[S.lane[k]]-S.cx[k])*.3*dt;if(S.st!=='play')return;S.sp=Math.min(7,3+S.score/30);S.t+=S.sp*dt;
      if(S.t>110){S.t=0;for(const side of[0,1])if(Math.random()<.85)S.O.push({lane:side*2+(Math.random()<.5?0:1),y:-30-Math.random()*60,c:Math.random()<.5})}
      S.O.forEach(o=>o.y+=S.sp*dt);
      for(const o of S.O){if(o.got)continue;const k=o.lane<2?0:1;if(S.lane[k]===o.lane&&Math.abs(o.y-CY)<26){if(o.c){o.got=1;S.score++;sfx.tap()}else{S.st='over';g.end(S.score,'¡Choque! '+S.score+' puntos');return}}
        if(o.c&&o.y>H+10&&!o.got){S.st='over';g.end(S.score,'Se escapó un círculo');return}}S.O=S.O.filter(o=>o.y<H+40&&!o.got)},
    draw(){const c=g.ctx;c.fillStyle='#1e2238';c.fillRect(0,0,W,H);c.fillStyle='#262a46';c.fillRect(W/2,0,W/2,H);
      c.strokeStyle='#ffffff20';c.setLineDash([16,16]);c.lineDashOffset=-(performance.now()/10%32);c.lineWidth=2;[75,225].forEach(x=>{c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()});c.setLineDash([]);
      c.fillStyle='#ffffff30';c.fillRect(W/2-1,0,2,H);
      S.O.forEach(o=>{const x=LX[o.lane],col=o.lane<2?'#ff5b3a':'#2cc4a0';if(o.c){c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(x,o.y,13,0,7);c.stroke();c.fillStyle=col;c.beginPath();c.arc(x,o.y,5,0,7);c.fill()}else{c.fillStyle=col;RR(c,x-14,o.y-14,28,28,6);c.fill();c.fillStyle='#0003';RR(c,x-7,o.y-7,14,14,3);c.fill()}});
      [0,1].forEach(k=>{const x=S.cx[k],col=k?'#2cc4a0':'#ff5b3a';c.fillStyle=col;RR(c,x-14,CY-24,28,48,10);c.fill();c.fillStyle='#0b0c1280';RR(c,x-10,CY-12,20,12,4);c.fill();c.fillStyle='#ffffffa0';c.fillRect(x-10,CY-22,6,4);c.fillRect(x+4,CY-22,6,4)});
      big(c,W,S.score);if(S.st==='ready')banner(c,W,H,'Toca para empezar','Izquierda: coche rojo · derecha: coche verde');if(S.st==='over')banner(c,W,H,S.score+' puntos','Toca para volver a conducir');g.show(S.score)}});
  pdown(g.cv,x=>{if(S.st==='over'){reset();return}if(S.st==='ready'){S.st='play';return}const k=x<W/2?0:1;S.lane[k]=k?(S.lane[1]===2?3:2):(S.lane[0]===0?1:0);sfx.move()});
  A.keyH=e=>{if(e.key==='ArrowLeft'||e.key==='a'){S.st==='play'&&(S.lane[0]=S.lane[0]?0:1)}if(e.key==='ArrowRight'||e.key==='l'){S.st==='play'&&(S.lane[1]=S.lane[1]===2?3:2)}if(e.key===' '&&S.st!=='play'){S.st==='over'?reset():S.st='play'}};
  g.cv._W=W;g.cv._H=H;reset();return()=>g.stop()}};

/* ===== Cambio de color ===== */
G.cswitch={name:'Cambio de color',d:'Cruza los anillos solo por tu color',p:'1',ac:'lilac',cat:'arcade',
  help:'Toca para que la bola salte. Solo puede atravesar la parte del anillo que es de su mismo color. Las estrellas dan puntos y los rombos cambian el color de la bola.',
  rec:()=>{const b=store.get('cswbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,CL=['#ff5b3a','#ffc53d','#2cc4a0','#a58bff'];let S;
  const reset=()=>{S={st:'ready',y:H-90,vy:0,c:0,R:[],score:0,cam:0};for(let k=0;k<4;k++)addRing(H-260-k*230)};
  const addRing=y=>{const k=S?S.R.length:0;S.R.push({y,a:Math.random()*7,v:(.018+Math.min(.03,(S?S.score:0)*.0015))*(Math.random()<.5?-1:1),r:62,star:true,sw:true})};
  const g=cvGame(el,{key:'cswbest',W,H,tip:'Toca para saltar',
    step(dt){if(S.st!=='play')return;S.vy+=.38*dt;S.y+=S.vy*dt;if(S.y<H*.45){const d=H*.45-S.y;S.y+=d;S.R.forEach(r=>r.y+=d)}
      S.R.forEach(r=>{r.a+=r.v*dt;
        if(r.star&&Math.abs(S.y-r.y)<12){r.star=false;S.score++;sfx.good()}
        if(r.sw&&Math.abs(S.y-(r.y-120))<12){r.sw=false;let n;do{n=Math.random()*4|0}while(n===S.c);S.c=n;sfx.pop()}
        for(const side of[-1,1]){const yy=r.y+side*r.r;if(Math.abs(S.y-yy)<10){const ang=((side<0?-Math.PI/2:Math.PI/2)-r.a)%(Math.PI*2),seg=Math.floor(((ang+Math.PI*4)%(Math.PI*2))/(Math.PI/2));if(seg!==S.c){S.st='over';g.end(S.score,'¡Color equivocado! '+S.score);return}}}});
      if(S.st!=='play')return;S.R=S.R.filter(r=>r.y<H+120);while(S.R.length<4)addRing(Math.min(...S.R.map(r=>r.y))-230);if(S.y>H+20){S.st='over';g.end(S.score,'Has caído')}},
    draw(){const c=g.ctx;c.fillStyle='#141222';c.fillRect(0,0,W,H);
      S.R.forEach(r=>{c.lineWidth=14;c.lineCap='butt';for(let k=0;k<4;k++){c.strokeStyle=CL[k];c.beginPath();c.arc(W/2,r.y,r.r,r.a+k*Math.PI/2,r.a+(k+1)*Math.PI/2);c.stroke()}
        if(r.star){c.fillStyle='#fff';c.beginPath();for(let k=0;k<10;k++){const rr=k%2?5:12,a=-Math.PI/2+k*Math.PI/5;c.lineTo(W/2+Math.cos(a)*rr,r.y+Math.sin(a)*rr)}c.fill()}
        if(r.sw){const y=r.y-120;for(let k=0;k<4;k++){c.fillStyle=CL[k];c.beginPath();c.moveTo(W/2,y);c.arc(W/2,y,10,k*Math.PI/2,(k+1)*Math.PI/2);c.fill()}}});
      c.fillStyle=CL[S.c];c.beginPath();c.arc(W/2,S.y,9,0,7);c.fill();c.fillStyle='#ffffff60';c.beginPath();c.arc(W/2-3,S.y-3,3,0,7);c.fill();
      big(c,W,S.score);if(S.st==='ready')banner(c,W,H-140,'Toca para saltar','Pasa solo por tu color');if(S.st==='over')banner(c,W,H,S.score+' estrellas','Toca para volver a jugar');g.show(S.score)}});
  const tap=()=>{if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';S.vy=-7.2;sfx.flap()};
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});A.keyH=e=>{if(e.key===' '){e.preventDefault();tap()}};
  reset();return()=>g.stop()}};

/* ===== Dianas ===== */
G.knife={name:'Dianas',d:'Clava cuchillos en el tronco sin tocar los demás',p:'1',ac:'sun',cat:'arcade',
  help:'Toca para lanzar un cuchillo al tronco que gira. Si golpea otro cuchillo ya clavado, se acaba. Clava todos los del nivel para pasar al siguiente; cada nivel gira más rápido y cambia de sentido.',
  rec:()=>{const b=store.get('knifebest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,CX=150,CY=170,RD=58;let S;
  const reset=()=>{S={st:'ready',lv:1,score:0};level()};
  const level=()=>{S.K=[];S.a=0;S.left=5+S.lv;S.fly=null;S.t=0;S.bounce=null;const pre=Math.min(4,Math.floor(S.lv/2));for(let k=0;k<pre;k++)S.K.push(Math.random()*7)};
  const spd=t=>{const b=.035+S.lv*.006;return S.lv%3===0?b*Math.sin(t*.02)*1.6:S.lv%2?b:-b};
  const g=cvGame(el,{key:'knifebest',W,H,chips:chip('lv','Nivel',1),tip:'Toca para lanzar',onShow:()=>{$(el,'#lv').textContent=S.lv},
    step(dt){S.t+=dt;if(S.st==='play'||S.st==='ready')S.a+=spd(S.t)*dt;
      if(S.fly!=null){S.fly-=18*dt;if(S.fly<=CY+RD+16){S.fly=null;const ang=Math.PI/2-S.a;const n=((ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
          if(S.K.some(k=>{let d=Math.abs(((k-n)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);return d<.2})){S.st='over';S.bounce={y:CY+RD,vy:3,r:0};g.end(S.score,'¡Choque de cuchillos!');return}
          S.K.push(n);S.left--;S.score++;sfx.thump?sfx.thump():sfx.move();A.buzz(15);if(!S.left){sfx.good();S.lv++;toast('¡Nivel '+S.lv+'!');setTimeout(()=>{if(S.st==='play')level()},500)}}}
      if(S.bounce){S.bounce.y+=S.bounce.vy*dt;S.bounce.vy+=.3*dt;S.bounce.r+=.2*dt}},
    draw(){const c=g.ctx;c.fillStyle='#1a1420';c.fillRect(0,0,W,H);
      const knife=(x,y,rot)=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#d9dde8';c.beginPath();c.moveTo(0,-34);c.lineTo(5,-4);c.lineTo(-5,-4);c.closePath();c.fill();c.fillStyle='#8a5a3c';RR(c,-4,-4,8,26,3);c.fill();c.restore()};
      S.K.forEach(k=>{const a=k+S.a;knife(CX+Math.cos(a)*(RD+16),CY+Math.sin(a)*(RD+16),a-Math.PI/2)});
      c.save();c.translate(CX,CY);c.rotate(S.a);c.fillStyle='#b5753f';c.beginPath();c.arc(0,0,RD,0,7);c.fill();c.strokeStyle='#8a5530';c.lineWidth=3;for(let r=14;r<RD;r+=14){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle='#d99a5e';c.beginPath();c.arc(0,0,8,0,7);c.fill();c.restore();
      if(S.fly!=null)knife(CX,S.fly,0);else if(S.st!=='over')knife(CX,H-70,0);if(S.bounce)knife(CX+S.bounce.r*30,S.bounce.y,S.bounce.r);
      c.fillStyle='#ffffff90';for(let k=0;k<S.left;k++){c.fillRect(16,H-30-k*14,18,4)}
      big(c,W,S.score,46);if(S.st==='ready')banner(c,W,H,'Toca para lanzar','No toques los otros cuchillos',H-200);if(S.st==='over')banner(c,W,H,S.score+' cuchillos · nivel '+S.lv,'Toca para jugar otra vez',H-200);g.show(S.score,S.lv)}});
  const tap=()=>{if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';if(S.fly==null&&S.left>0){S.fly=H-70;sfx.whoosh?sfx.whoosh():sfx.tap()}};
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});A.keyH=e=>{if(e.key===' '){e.preventDefault();tap()}};reset();return()=>g.stop()}};

/* ===== Papelera ===== */
G.toss={name:'Papelera',d:'Encesta la bola de papel teniendo en cuenta el viento',p:'1',ac:'jade',cat:'arcade',
  help:'Desliza el dedo hacia arriba para lanzar la bola de papel. Fíjate en la flecha del viento: empuja la bola mientras vuela. Cada acierto suma a la racha; un fallo la termina.',
  rec:()=>{const b=store.get('tossbest',0);return b?'Récord '+b+' seguidas':''},
  mount(el){
  const W=300,H=480,BX=150,BY=150;let S;
  const reset=()=>{S={st:'ready',score:0};nextWind();ball()};
  const nextWind=()=>{S.wind=S.score<2?0:(Math.random()*2-1)*Math.min(1,.25+S.score*.08)};
  const ball=()=>{S.b={x:150,y:H-60,z:0,vx:0,vy:0,vz:0,fly:false,r:16}};
  const g=cvGame(el,{key:'tossbest',unit:'Racha',W,H,tip:'Desliza hacia arriba para lanzar',
    step(dt){const b=S.b;if(!b.fly)return;b.vx+=S.wind*.03*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=.16*dt;b.r=Math.max(7,16-(H-60-b.y)/30);
      if(b.vy>0&&b.y>=BY-4&&b.y<=BY+14){if(Math.abs(b.x-BX)<22){b.fly=false;S.score++;sfx.good();A.buzz(20);if(S.score>g.best){}S.flash=20;nextWind();setTimeout(ball,350);return}}
      if(b.y>H+30||b.x<-40||b.x>W+40||(b.vy>0&&b.y>BY+60)){b.fly=false;S.st='over';g.end(S.score,'¡Fuera! Racha de '+S.score)}},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#d8cbb3');gr.addColorStop(.45,'#c4b393');gr.addColorStop(.46,'#8a6a4a');gr.addColorStop(1,'#6b4f35');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#ffffff40';c.fillRect(30,40,70,50);c.fillRect(200,30,60,70);
      const b=S.b;const drawBin=front=>{c.fillStyle=front?'#3f7d74':'#2b5a53';if(front){c.beginPath();c.moveTo(BX-26,BY);c.lineTo(BX+26,BY);c.lineTo(BX+20,BY+56);c.lineTo(BX-20,BY+56);c.fill();c.fillStyle='#ffffff30';c.fillRect(BX-22,BY+10,44,3)}else{c.beginPath();c.ellipse(BX,BY,26,7,0,0,7);c.fill()}};
      drawBin(false);if(b.fly&&b.vy>0&&b.y<BY)drawBin(true);
      c.fillStyle='#f4f1ea';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.strokeStyle='#c8c2b4';c.lineWidth=1.5;c.beginPath();c.arc(b.x-b.r*.2,b.y,b.r*.6,.5,2.5);c.stroke();c.beginPath();c.arc(b.x+b.r*.3,b.y-b.r*.2,b.r*.4,3,5);c.stroke();
      if(!(b.fly&&b.vy>0&&b.y<BY))drawBin(true);
      c.fillStyle='#1b1b1b';c.font='800 12px Nunito';c.textAlign='center';c.fillText(S.wind?'Viento':'Sin viento',W/2,H*.47);if(S.wind){const L=Math.abs(S.wind)*70,d=Math.sign(S.wind);c.strokeStyle='#1b1b1b';c.lineWidth=4;c.beginPath();c.moveTo(W/2-L/2*d,H*.5);c.lineTo(W/2+L/2*d,H*.5);c.lineTo(W/2+L/2*d-8*d,H*.5-6);c.moveTo(W/2+L/2*d,H*.5);c.lineTo(W/2+L/2*d-8*d,H*.5+6);c.stroke()}
      c.fillStyle='#1b1b1b';c.font='400 40px Lilita';c.fillText(S.score,W/2,56);if(S.st==='ready')banner(c,W,H,'Desliza hacia arriba','Apunta a la papelera',H-180);if(S.st==='over')banner(c,W,H,'Racha de '+S.score,'Toca para volver a lanzar',H-180);g.show(S.score)}});
  let st=null;g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}if(S.b.fly)return;st={x:e.clientX,y:e.clientY,t:performance.now()}});
  g.cv.addEventListener('pointerup',e=>{if(!st||S.b.fly)return;const r=g.cv.getBoundingClientRect(),k=W/r.width,dx=(e.clientX-st.x)*k,dy=(e.clientY-st.y)*k;st=null;if(dy>-30)return;if(S.st==='ready')S.st='play';
    const p=clamp(-dy/220,.6,1.6);S.b.vx=dx/40;S.b.vy=-7.2*p;S.b.fly=true;sfx.whoosh?sfx.whoosh():sfx.tap()});
  reset();return()=>g.stop()}};

/* ===== Teclas ===== */
G.tiles={name:'Teclas',d:'Toca solo las teclas negras al ritmo de la música',p:'1',ac:'lilac',cat:'arcade',
  help:'Toca las teclas negras según bajan, empezando por la de más abajo. Cada tecla toca una nota de la melodía. Si tocas una casilla blanca o se te escapa una tecla, se acaba. La velocidad va subiendo.',
  rec:()=>{const b=store.get('tilesbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480,RH=120,MEL=[523,587,659,523,523,587,659,523,659,698,784,659,698,784,784,880,784,698,659,523,784,880,784,698,659,523,587,392,523,587,392,523];let S;
  const reset=()=>{S={st:'ready',rows:[],off:0,sp:3,score:0,flash:null};for(let k=0;k<6;k++)S.rows.push({c:Math.random()*4|0,hit:false});S.rows[0].hit=true};
  const g=cvGame(el,{key:'tilesbest',W,H,tip:'Toca las teclas negras',
    step(dt){if(S.st!=='play')return;S.sp=Math.min(10,3+S.score*.06);S.off+=S.sp*dt;while(S.off>=RH){S.off-=RH;const r=S.rows.shift();if(!r.hit){S.st='over';S.off=0;S.rows.unshift(r);S.flash={row:0,c:r.c,miss:true};g.end(S.score,'¡Se escapó una tecla!');return}S.rows.push({c:Math.random()*4|0,hit:false})}},
    draw(){const c=g.ctx;c.fillStyle='#f7f4ee';c.fillRect(0,0,W,H);c.strokeStyle='#d8d2c4';c.lineWidth=1;for(let k=1;k<4;k++){c.beginPath();c.moveTo(k*75,0);c.lineTo(k*75,H);c.stroke()}
      S.rows.forEach((r,i)=>{const y=H-(i+1)*RH+S.off;c.strokeStyle='#e6e0d2';c.beginPath();c.moveTo(0,y+RH);c.lineTo(W,y+RH);c.stroke();
        c.fillStyle=r.hit?'#c8c2d8':'#16171d';if(S.flash&&S.flash.miss&&i===S.flash.row)c.fillStyle='#ff5b3a';RR(c,r.c*75+2,y+2,71,RH-4,6);c.fill();if(!r.hit&&i===S.rows.findIndex(x=>!x.hit)){c.fillStyle='#ffffff30';c.fillRect(r.c*75+30,y+RH-26,15,4)}});
      if(S.flash&&!S.flash.miss){c.fillStyle='#ff5b3a';c.fillRect(S.flash.c*75,S.flash.y,75,RH)}
      c.fillStyle='#ff5b3a';c.font='400 40px Lilita';c.textAlign='center';c.fillText(S.score,W/2,50);if(S.st==='ready')banner(c,W,H,'Toca la tecla negra de abajo','para empezar');if(S.st==='over')banner(c,W,H,S.score+' teclas','Toca para tocar otra vez');g.show(S.score)}});
  g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}const r=g.cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,col=Math.floor(x/75);
    const idx=S.rows.findIndex(q=>!q.hit);const row=S.rows[idx],ry=H-(idx+1)*RH+S.off;
    if(row&&col===row.c&&y>ry-30&&y<ry+RH+30){row.hit=true;if(S.st==='ready')S.st='play';sfx.note(MEL[S.score%MEL.length],.35);S.score++;return}
    const ri=Math.floor((H-y+S.off)/RH)-0;if(S.st==='play'){S.st='over';S.flash={c:col,y:y-RH/2};g.end(S.score,'¡Tecla blanca!')}});
  reset();return()=>g.stop()}};

/* ===== Canasta ===== */
G.hoop={name:'Canasta',d:'Encesta todo lo que puedas en 60 segundos',p:'1',ac:'red',cat:'arcade',
  help:'Desliza el dedo hacia arriba desde el balón para lanzar: la fuerza y la dirección dependen del gesto. Tienes 60 segundos. A partir de 10 canastas, el aro empieza a moverse.',
  rec:()=>{const b=store.get('hoopbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=480;let S;
  const reset=()=>{S={st:'ready',score:0,time:60*60,hx:150,hy:150,hv:0,B:null};newBall()};
  const newBall=()=>{S.B={x:150,y:H-70,vx:0,vy:0,r:20,fly:false,scored:false,prevY:H}};
  const g=cvGame(el,{key:'hoopbest',W,H,chips:chip('tm','Tiempo',60),tip:'Desliza hacia arriba para lanzar',onShow:()=>{$(el,'#tm').textContent=Math.ceil(S.time/60)},
    step(dt){if(S.st!=='play')return;S.time-=dt;if(S.time<=0){S.time=0;S.st='over';if(S.score>g.best)g.end(S.score);else{sfx.good();toast(S.score+' canastas')}return}
      if(S.score>=10){S.hv=S.hv||1.2;S.hx+=S.hv*dt*(1+S.score/40);if(S.hx<60||S.hx>240)S.hv*=-1}
      const b=S.B;if(!b.fly)return;b.prevY=b.y;b.vy+=.42*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const sc=Math.max(.6,1-(H-70-b.y)/600);b.r=20*sc;
      const rimL=S.hx-28,rimR=S.hx+28;for(const rx of[rimL,rimR]){const dx=b.x-rx,dy=b.y-S.hy,d=Math.hypot(dx,dy);if(b.vy>0&&d<b.r+3){const nx=dx/d,ny=dy/d,dot=b.vx*nx+b.vy*ny;b.vx-=1.6*dot*nx;b.vy-=1.6*dot*ny;b.x=rx+nx*(b.r+3);b.y=S.hy+ny*(b.r+3);sfx.tap()}}
      if(!b.scored&&b.vy>0&&b.prevY<S.hy&&b.y>=S.hy&&b.x>rimL+4&&b.x<rimR-4){b.scored=true;S.score++;sfx.good();A.buzz(20)}
      if(b.y>H+40||b.x<-40||b.x>W+40)newBall()},
    draw(){const c=g.ctx,gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a1e3a');gr.addColorStop(1,'#0f0b18');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#c48a4a';c.fillRect(0,H-40,W,40);c.strokeStyle='#ffffff30';c.lineWidth=2;c.beginPath();c.arc(150,H,90,Math.PI,0);c.stroke();
      c.fillStyle='#f4f1ea';RR(c,S.hx-46,S.hy-74,92,64,6);c.fill();c.strokeStyle='#ff5b3a';c.lineWidth=3;c.strokeRect(S.hx-18,S.hy-48,36,30);
      const b=S.B,behind=b.fly&&b.vy>0&&b.y<S.hy;const net=()=>{c.strokeStyle='#ffffffb0';c.lineWidth=1.5;for(let k=0;k<=6;k++){c.beginPath();c.moveTo(S.hx-28+k*9.3,S.hy);c.lineTo(S.hx-18+k*6,S.hy+34);c.stroke()}c.beginPath();c.moveTo(S.hx-24,S.hy+14);c.lineTo(S.hx+24,S.hy+14);c.stroke()};
      const ball=()=>{c.fillStyle='#ff8a2a';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.strokeStyle='#7a3a0a';c.lineWidth=1.6;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.moveTo(b.x-b.r,b.y);c.lineTo(b.x+b.r,b.y);c.moveTo(b.x,b.y-b.r);c.lineTo(b.x,b.y+b.r);c.stroke()};
      if(behind)ball();net();c.strokeStyle='#ff5b3a';c.lineWidth=4;c.beginPath();c.moveTo(S.hx-28,S.hy);c.lineTo(S.hx+28,S.hy);c.stroke();if(!behind)ball();
      big(c,W,S.score,H-110);if(S.st==='ready')banner(c,W,H,'Desliza hacia arriba','60 segundos para encestar',H-230);if(S.st==='over')banner(c,W,H,S.score+' canastas','Toca para jugar otra vez',H-230);g.show(S.score,Math.ceil(S.time/60))}});
  let st=null;g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}if(S.B.fly)return;st={x:e.clientX,y:e.clientY}});
  g.cv.addEventListener('pointerup',e=>{if(!st||S.B.fly)return;const r=g.cv.getBoundingClientRect(),k=W/r.width,dx=(e.clientX-st.x)*k,dy=(e.clientY-st.y)*k;st=null;if(dy>-25)return;if(S.st==='ready')S.st='play';
    const p=clamp(-dy/160,.7,1.35);S.B.vx=dx/18;S.B.vy=-13.2*p;S.B.fly=true;sfx.whoosh?sfx.whoosh():sfx.tap()});
  reset();return()=>g.stop()}};

/* ===== Penaltis ===== */
G.pen={name:'Penaltis',d:'Marca contra un portero que adivina hacia dónde tiras',p:'1',ac:'jade',cat:'arcade',
  help:'Desliza desde el balón hacia el punto de la portería donde quieres tirar. Cuanto más cerca de los palos, más difícil para el portero, pero puedes fallar fuera. Tandas de 10 tiros.',
  rec:()=>{const b=store.get('penbest',0);return b?'Récord '+b+' de 10':''},
  mount(el){
  const W=300,H=480,GX=40,GY=120,GW=220,GH=90;let S;
  const reset=()=>{S={st:'ready',n:0,goals:0,hist:[]};kick0()};
  const kick0=()=>{S.b={x:150,y:H-80,t:0,tx:0,ty:0,fly:false,r:14};S.k={x:150,tx:150,y:GY+GH-36,dive:0};S.res=''};
  const g=cvGame(el,{key:'penbest',unit:'Goles',W,H,chips:chip('tr','Tiro','1/10'),tip:'Desliza hacia la portería',onShow:()=>{$(el,'#tr').textContent=Math.min(10,S.n+1)+'/10'},
    step(dt){const b=S.b,k=S.k;if(!b.fly)return;b.t+=.04*dt;const t=Math.min(1,b.t);b.x=150+(b.tx-150)*t;b.y=(H-80)+(b.ty-(H-80))*t-Math.sin(t*Math.PI)*30;b.r=14-6*t;
      k.x+=(k.tx-k.x)*.12*dt;k.dive=Math.min(1,k.dive+.05*dt);
      if(t>=1&&!S.res){const inG=b.tx>GX+6&&b.tx<GX+GW-6&&b.ty>GY+6&&b.ty<GY+GH;const saved=inG&&Math.abs(b.tx-k.x)<34&&b.ty>GY+GH-80;
        S.res=!inG?'Fuera':saved?'¡Parada!':'¡Gol!';if(S.res==='¡Gol!'){S.goals++;sfx.good();A.buzz(30)}else sfx.bad();S.hist.push(S.res==='¡Gol!');S.n++;
        setTimeout(()=>{if(S.n>=10){S.st='over';if(S.goals>g.best)g.end(S.goals);else{sfx.good();toast(S.goals+' goles de 10')}}else kick0()},900)}},
    draw(){const c=g.ctx;c.fillStyle='#2f8a4a';c.fillRect(0,0,W,H);for(let i=0;i<8;i++){c.fillStyle=i%2?'#2a7d43':'#33944f';c.fillRect(0,i*60,W,60)}
      c.fillStyle='#1f5a33';c.fillRect(0,0,W,GY-10);c.strokeStyle='#ffffffc0';c.lineWidth=2;c.strokeRect(20,GY+GH,260,90);
      c.strokeStyle='#ffffff25';c.lineWidth=1;for(let x=GX;x<=GX+GW;x+=12){c.beginPath();c.moveTo(x,GY);c.lineTo(x,GY+GH);c.stroke()}for(let y=GY;y<=GY+GH;y+=12){c.beginPath();c.moveTo(GX,y);c.lineTo(GX+GW,y);c.stroke()}
      c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(GX,GY+GH);c.lineTo(GX,GY);c.lineTo(GX+GW,GY);c.lineTo(GX+GW,GY+GH);c.stroke();
      const k=S.k,lean=(k.tx-150)/90*k.dive;c.save();c.translate(k.x,k.y);c.rotate(lean*.9);c.fillStyle='#ffc53d';RR(c,-14,-30,28,44,8);c.fill();c.fillStyle='#f0c8a0';c.beginPath();c.arc(0,-40,10,0,7);c.fill();c.strokeStyle='#ffc53d';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-12,-24);c.lineTo(-30,-38);c.moveTo(12,-24);c.lineTo(30,-38);c.stroke();c.strokeStyle='#1b1b1b';c.beginPath();c.moveTo(-6,14);c.lineTo(-8,32);c.moveTo(6,14);c.lineTo(8,32);c.stroke();c.restore();
      const b=S.b;c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.fillStyle='#1b1b1b';c.beginPath();c.arc(b.x,b.y,b.r*.35,0,7);c.fill();
      S.hist.forEach((h,i)=>{c.fillStyle=h?'#2cc4a0':'#ff5b3a';c.beginPath();c.arc(30+i*24,H-22,8,0,7);c.fill()});for(let i=S.hist.length;i<10;i++){c.strokeStyle='#ffffff60';c.lineWidth=2;c.beginPath();c.arc(30+i*24,H-22,8,0,7);c.stroke()}
      if(S.res){c.fillStyle='#fff';c.font='400 34px Lilita';c.textAlign='center';c.fillText(S.res,W/2,GY+GH+60)}
      if(S.st==='ready')banner(c,W,H,'Desliza hacia la portería','10 penaltis',H-200);if(S.st==='over')banner(c,W,H,S.goals+' goles de 10','Toca para otra tanda',H-200);g.show(S.goals,S.n)}});
  let st=null;g.cv.addEventListener('pointerdown',e=>{e.preventDefault();if(S.st==='over'){reset();return}if(S.b.fly)return;st={x:e.clientX,y:e.clientY}});
  g.cv.addEventListener('pointerup',e=>{if(!st||S.b.fly)return;const r=g.cv.getBoundingClientRect(),k=W/r.width,ex=(e.clientX-r.left)*k,ey=(e.clientY-r.top)*k,dy=(e.clientY-st.y)*k;st=null;if(dy>-40)return;if(S.st==='ready')S.st='play';
    S.b.tx=clamp(ex+(Math.random()-.5)*14,0,W);S.b.ty=clamp(ey+(Math.random()-.5)*14,GY-40,GY+GH+20);S.b.fly=true;sfx.thump?sfx.thump():sfx.pop();
    const guess=Math.random()<.5+Math.min(.2,S.goals*.02)?S.b.tx:GX+Math.random()*GW;S.k.tx=clamp(guess+(Math.random()-.5)*50,GX+20,GX+GW-20)});
  reset();return()=>g.stop()}};
})();
