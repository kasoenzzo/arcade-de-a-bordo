/* Quinta tanda: torre, asteroides, pong, hanói, cifras, sokoban, dominó y oca */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,record,I,G}=A;
const result=(mode,human,msg)=>{if(mode==='cpu'&&!human){sfx.lose();toast(msg)}else win(msg)};

/* ===== Torre ===== */
G.stack={name:'Torre',d:'Apila bloques al milímetro: lo que sobra, cae',p:'1',ac:'sun',cat:'arcade',
  help:'Toca para soltar el bloque que se mueve. La parte que no queda encima de la torre se corta y cae. Si lo dejas justo encima, el bloque no se encoge.',
  rec:()=>{const b=store.get('stackbest',0);return b?'Récord '+b+' pisos':''},
  mount(el){
  const W=300,H=480,BH=22;let best=store.get('stackbest',0),tw,cur,dir,sp,cam,fall,state,raf,last=0,perfect=0,shown='';
  el.innerHTML=head('',chip('sc','Pisos',0)+chip('bs','Récord',best))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite">Toca el tablero para soltar cada bloque</div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const hue=i=>`hsl(${(i*14+190)%360} 75% 60%)`;
  const reset=()=>{tw=[{x:70,w:160}];cur={x:0,w:160};dir=1;sp=2;cam=0;fall=[];state='ready';perfect=0};
  const drop=()=>{if(state==='over'){reset();return}if(state==='ready'){state='play';return}
    const top=tw[tw.length-1],l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w),ov=r-l;
    if(ov<=0){fall.push({x:cur.x,w:cur.w,y:tw.length,vy:0,c:hue(tw.length)});state='over';sfx.lose();A.buzz(150);const n=tw.length-1;if(n>best){best=n;store.set('stackbest',best);win('¡Récord: '+n+' pisos!')}return}
    if(Math.abs(cur.x-top.x)<3){cur.x=top.x;perfect++;sfx.good();if(perfect%3===0){cur.w=Math.min(200,top.w+8);toast('¡Perfecto ×'+perfect+'!')}tw.push({x:cur.x,w:Math.max(cur.w,top.w)})}
    else{perfect=0;sfx.pop();if(cur.x<top.x)fall.push({x:cur.x,w:top.x-cur.x,y:tw.length,vy:0,c:hue(tw.length)});else fall.push({x:top.x+top.w,w:cur.x+cur.w-top.x-top.w,y:tw.length,vy:0,c:hue(tw.length)});tw.push({x:l,w:ov})}
    const t=tw[tw.length-1];cur={x:dir>0?-t.w:W,w:t.w};sp=Math.min(6.5,2+tw.length*.12)};
  const step=dt=>{if(state==='play'){cur.x+=dir*sp*dt;if(cur.x>W-cur.w*.2){dir=-1}if(cur.x<-cur.w*.8){dir=1}}
    const target=Math.max(0,(tw.length-12)*BH);cam+=(target-cam)*.08*dt;fall.forEach(f=>{f.vy+=.4*dt;f.y-=f.vy*dt/BH})};
  const yOf=i=>H-30-(i+1)*BH+cam;
  const draw=()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`hsl(${(tw.length*6+220)%360} 45% 16%)`);g.addColorStop(1,'#0b0c12');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffffff10';ctx.fillRect(0,H-30+cam,W,30);
    tw.forEach((b,i)=>{const y=yOf(i);if(y>H||y<-BH)return;ctx.fillStyle=i?hue(i):'#3a3f52';ctx.fillRect(b.x,y,b.w,BH-1);ctx.fillStyle='#ffffff30';ctx.fillRect(b.x,y,b.w,3)});
    fall.forEach(f=>{ctx.globalAlpha=.8;ctx.fillStyle=f.c;ctx.fillRect(f.x,yOf(f.y),f.w,BH-1)});ctx.globalAlpha=1;
    if(state!=='over'){const y=yOf(tw.length);ctx.fillStyle=hue(tw.length);ctx.fillRect(cur.x,y,cur.w,BH-1);ctx.fillStyle='#ffffff40';ctx.fillRect(cur.x,y,cur.w,3)}
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 46px Lilita,system-ui';ctx.fillText(tw.length-1,W/2,64);
    if(state!=='play'){ctx.fillStyle='#0b0c12b0';ctx.fillRect(0,200,W,64);ctx.fillStyle='#fff';ctx.font='400 22px Lilita,system-ui';ctx.fillText(state==='over'?`Torre de ${tw.length-1} pisos`:'Toca para empezar',W/2,230);ctx.font='800 12px Nunito,system-ui';ctx.fillText(state==='over'?'Toca para construir otra':'Suelta cada bloque encima del anterior',W/2,250)}
    const t=tw.length+'|'+best;if(t!==shown){shown=t;$(el,'#sc').textContent=tw.length-1;$(el,'#bs').textContent=best}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});A.keyH=e=>{if(e.key===' '){e.preventDefault();drop()}};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Asteroides ===== */
G.ast={name:'Meteoritos',d:'Gira, acelera y dispara en el espacio',p:'1',ac:'lilac',cat:'arcade',
  help:'Usa los botones: girar a izquierda y derecha, acelerar y disparar (puedes mantenerlos pulsados). Las rocas grandes se parten en otras más pequeñas. Cuidado con los choques.',
  rec:()=>{const b=store.get('astbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=420;let best=store.get('astbest',0),sh,rocks,shots,score,lives,wave,state,raf,last=0,inv=0,cool=0,keys={},parts=[],shown='';
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('vd','Vidas',3)+chip('bs','Récord',fmt(best)))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>
    <div class="ctl" style="grid-template-columns:repeat(4,minmax(0,1fr))"><button data-k="l" aria-label="Girar a la izquierda">${I.rot.replace('<svg','<svg style="transform:scaleX(-1)"')}</button><button data-k="r" aria-label="Girar a la derecha">${I.rot}</button><button data-k="t" aria-label="Acelerar">${I.up}</button><button data-k="f" class="big" aria-label="Disparar">●</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H),Ci=col('ink'),Cl=col('lilac');
  const rock=(x,y,s)=>{const a=Math.random()*7,v=(.5+Math.random()*.8)*(1.4-s*.3);return{x,y,s,r:[0,8,15,26][s],vx:Math.cos(a)*v,vy:Math.sin(a)*v,sh:Array.from({length:10},()=>.75+Math.random()*.35),rot:Math.random()*7}};
  const spawn=()=>{rocks=[];for(let i=0;i<2+wave;i++){let x,y;do{x=Math.random()*W;y=Math.random()*H}while(Math.hypot(x-W/2,y-H/2)<90);rocks.push(rock(x,y,3))}};
  const reset=()=>{sh={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0};shots=[];score=0;lives=3;wave=1;state='play';inv=90;parts=[];spawn()};
  const wrap=o=>{if(o.x<0)o.x+=W;if(o.x>W)o.x-=W;if(o.y<0)o.y+=H;if(o.y>H)o.y-=H};
  const boom=(x,y,n,c)=>{for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,t:30,c})};
  const step=dt=>{parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt});parts=parts.filter(p=>p.t>0);if(state!=='play')return;inv=Math.max(0,inv-dt);cool-=dt;
    if(keys.l)sh.a-=.085*dt;if(keys.r)sh.a+=.085*dt;if(keys.t){sh.vx+=Math.cos(sh.a)*.12*dt;sh.vy+=Math.sin(sh.a)*.12*dt;if(Math.random()<.5)parts.push({x:sh.x-Math.cos(sh.a)*9,y:sh.y-Math.sin(sh.a)*9,vx:-Math.cos(sh.a)*2,vy:-Math.sin(sh.a)*2,t:10,c:'#ffc53d'})}
    if(keys.f&&cool<=0&&shots.length<6){shots.push({x:sh.x+Math.cos(sh.a)*10,y:sh.y+Math.sin(sh.a)*10,vx:Math.cos(sh.a)*6.5+sh.vx,vy:Math.sin(sh.a)*6.5+sh.vy,t:55});cool=9;sfx.tap()}
    sh.vx*=Math.pow(.992,dt);sh.vy*=Math.pow(.992,dt);sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;wrap(sh);
    shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;wrap(s)});shots=shots.filter(s=>s.t>0);
    rocks.forEach(r=>{r.x+=r.vx*dt;r.y+=r.vy*dt;r.rot+=.01*dt;wrap(r)});
    for(const s of shots)for(const r of rocks)if(!r.dead&&Math.hypot(s.x-r.x,s.y-r.y)<r.r){r.dead=1;s.t=0;score+=[0,100,50,20][r.s];boom(r.x,r.y,10,Cl);sfx.pop();if(r.s>1){rocks.push(rock(r.x,r.y,r.s-1),rock(r.x,r.y,r.s-1))}break}
    rocks=rocks.filter(r=>!r.dead);
    if(!inv)for(const r of rocks)if(Math.hypot(sh.x-r.x,sh.y-r.y)<r.r+7){lives--;boom(sh.x,sh.y,24,'#ff5b3a');A.buzz(150);if(lives<=0){state='over';sfx.lose();if(score>best){best=score;store.set('astbest',best);win('¡Récord: '+fmt(score)+'!')}}else{sfx.bad();sh={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0};inv=120}break}
    if(!rocks.length){wave++;toast('Oleada '+wave);sfx.good();spawn();inv=60}};
  const draw=()=>{ctx.fillStyle='#07080f';ctx.fillRect(0,0,W,H);ctx.fillStyle='#ffffff30';for(let i=0;i<50;i++)ctx.fillRect((i*97)%W,(i*61)%H,1,1);
    ctx.strokeStyle=Cl;ctx.lineWidth=2;rocks.forEach(r=>{ctx.beginPath();r.sh.forEach((m,i)=>{const a=r.rot+i/r.sh.length*Math.PI*2;const px=r.x+Math.cos(a)*r.r*m,py=r.y+Math.sin(a)*r.r*m;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.closePath();ctx.stroke()});
    ctx.fillStyle='#fff';shots.forEach(s=>ctx.fillRect(s.x-1.5,s.y-1.5,3,3));
    parts.forEach(p=>{ctx.globalAlpha=p.t/30;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,2,2)});ctx.globalAlpha=1;
    if(state==='play'&&!(inv&&Math.floor(inv/6)%2)){ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(sh.a);ctx.strokeStyle=Ci;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-8,-7);ctx.lineTo(-4,0);ctx.lineTo(-8,7);ctx.closePath();ctx.stroke();ctx.restore()}
    if(state==='over'){ctx.fillStyle='#0b0c12c0';ctx.fillRect(0,180,W,60);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='400 22px Lilita,system-ui';ctx.fillText('Fin de partida',W/2,208);ctx.font='800 12px Nunito,system-ui';ctx.fillText('Toca el tablero para repetir',W/2,228)}
    const t=`${score}|${lives}`;if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#vd').textContent=Math.max(0,lives);$(el,'#bs').textContent=fmt(best);$(el,'#st').textContent='Oleada '+wave}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  const ctl=$(el,'.ctl');ctl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();keys[b.dataset.k]=1;b.setPointerCapture&&b.setPointerCapture(e.pointerId)});
  const up=e=>{const b=e.target.closest&&e.target.closest('button');if(b)keys[b.dataset.k]=0};ctl.addEventListener('pointerup',up);ctl.addEventListener('pointercancel',up);ctl.addEventListener('lostpointercapture',up);
  cv.addEventListener('pointerdown',()=>{if(state==='over')reset()});
  const km={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'t',' ':'f'};A.keyH=e=>{const k=km[e.key];if(k){e.preventDefault();keys[k]=1}};const ku=e=>{const k=km[e.key];if(k)keys[k]=0};addEventListener('keyup',ku);
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keyup',ku)}}};

/* ===== Pong ===== */
G.pong={name:'Rebote',d:'Tenis de pala, cara a cara en la misma pantalla',p:'1–2',ac:'sky',cat:'dos',
  help:'Cada jugador mueve su pala arrastrando el dedo por su mitad de la pantalla. La pelota acelera con cada golpe. Gana quien llegue a 7.',
  rec:()=>{const n=store.get('pongwins',0);return n?n+' ganadas':''},
  mount(el){
  const W=300,H=480,PW=64,PH=10,TO=7;let mode=store.get('pongmode','cpu'),P1,P2,B,sc,state,raf,last=0,ptr=new Map(),serveT=0;
  el.innerHTML=seg('mode',MODE,mode)+`<div class="shell hk"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H),Cr=col('red'),Cs=col('sky');
  const serve=dir=>{B={x:W/2,y:H/2,vx:(Math.random()-.5)*3,vy:3.2*dir};serveT=45};
  const reset=()=>{P1={x:W/2,tx:W/2};P2={x:W/2,tx:W/2};sc=[0,0];state='play';serve(Math.random()<.5?1:-1);ui()};
  const ui=()=>{$(el,'#st').textContent=state==='end'?(mode==='cpu'?(sc[0]>sc[1]?'¡Ganas!':'Gana la máquina'):`¡Gana ${sc[0]>sc[1]?'abajo':'arriba'}!`)+' Toca para repetir':mode==='cpu'?`Tú ${sc[0]} – ${sc[1]} Máquina`:`Abajo ${sc[0]} – ${sc[1]} Arriba`};
  const px=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='end'){reset();return}cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const[x,y]=px(e);const p=mode==='cpu'||y>H/2?P1:P2;ptr.set(e.pointerId,p);p.tx=x});
  cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(p)p.tx=px(e)[0]});
  const up=e=>ptr.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const goal=k=>{sc[k]++;A.buzz(60);if(sc[k]>=TO){state='end';if(mode==='cpu'&&k===0)store.set('pongwins',store.get('pongwins',0)+1);result(mode,k===0||mode==='2p',mode==='cpu'?(k===0?'¡Victoria!':'Gana la máquina'):`¡Gana ${k===0?'abajo':'arriba'}!`)}else{sfx.good();serve(k===0?-1:1)}ui()};
  const step=dt=>{if(state!=='play')return;if(mode==='cpu'){const t=B.vy<0?B.x:W/2;P2.tx+=(clamp(t-P2.tx,-3.4,3.4))*dt}
    [P1,P2].forEach(p=>{p.tx=clamp(p.tx,PW/2,W-PW/2);p.x+=(p.tx-p.x)*Math.min(1,.5*dt)});if(serveT>0){serveT-=dt;return}
    B.x+=B.vx*dt;B.y+=B.vy*dt;if(B.x<6||B.x>W-6){B.vx*=-1;B.x=clamp(B.x,6,W-6);sfx.tap()}
    const hit=(p,y,dir)=>{if(Math.sign(B.vy)===dir&&Math.abs(B.y-y)<8&&Math.abs(B.x-p.x)<PW/2+6){const o=(B.x-p.x)/(PW/2),s=Math.min(11,Math.hypot(B.vx,B.vy)*1.06);B.vx=s*Math.sin(o*.9);B.vy=-dir*s*Math.cos(o*.9);B.y=y-dir*8;sfx.move()}};
    hit(P1,H-26,1);hit(P2,26,-1);if(B.y>H+10)goal(1);else if(B.y<-10)goal(0)};
  const draw=()=>{ctx.fillStyle='#0b0f1c';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#ffffff22';ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();ctx.setLineDash([]);
    ctx.font='400 60px Lilita,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff16';ctx.fillText(sc[0],W/2,H*.73);ctx.save();ctx.translate(W/2,H*.27);if(mode==='2p')ctx.rotate(Math.PI);ctx.fillText(sc[1],0,0);ctx.restore();
    const pd=(p,y,c)=>{ctx.save();ctx.shadowColor=c;ctx.shadowBlur=14;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect?ctx.roundRect(p.x-PW/2,y-PH/2,PW,PH,5):ctx.rect(p.x-PW/2,y-PH/2,PW,PH);ctx.fill();ctx.restore()};
    pd(P1,H-20,Cr);pd(P2,20,Cs);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(B.x,B.y,6,0,7);ctx.fill()};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  $(el,'#nw').onclick=reset;$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('pongmode',mode);segOn(el,'mode',mode);reset()};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Torres de Hanói ===== */
G.hanoi={name:'Torres de Hanói',d:'Mueve la torre de discos a la otra varilla',p:'1',ac:'red',cat:'puzles',
  help:'Mueve toda la torre a la varilla de la derecha. Solo puedes mover un disco cada vez (el de arriba) y nunca puedes poner un disco grande sobre uno más pequeño. Toca una varilla para coger su disco y otra para dejarlo.',
  rec:()=>{const n=store.get('hanoimax',0);return n?'Hasta '+n+' discos':''},
  mount(el){
  let n=store.get('hanoin',4),pegs,sel=-1,moves,done;
  const CL=['#ff5b3a','#ffc53d','#2cc4a0','#5b9dff','#a58bff','#ff7aa8','#ff8a3d'];
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('op','Mínimo',0))+seg('n',[3,4,5,6,7].map(k=>[String(k),k+' discos']),String(n))+`<div class="shell"><div class="hn" id="hn"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Empezar de nuevo</button></div>`;
  const reset=()=>{pegs=[Array.from({length:n},(_,i)=>n-i),[],[]];sel=-1;moves=0;done=false;draw()};
  const draw=()=>{$(el,'#hn').innerHTML=pegs.map((p,i)=>`<button class="peg2${sel===i?' sel':''}" data-p="${i}" aria-label="Varilla ${i+1}"><i class="rod"></i>${p.map((d,k)=>`<span class="hdk${sel===i&&k===p.length-1?' up':''}" style="width:${28+d*(62/n)}%;background:${CL[d-1]};bottom:${k*22+8}px"></span>`).join('')}</button>`).join('');
    $(el,'#mv').textContent=moves;$(el,'#op').textContent=2**n-1;$(el,'#st').textContent=done?(moves===2**n-1?`¡Perfecto! En el mínimo de ${moves} movimientos.`:`¡Conseguido en ${moves} movimientos!`):sel<0?'Toca una varilla para coger su disco':'Ahora toca la varilla de destino'};
  $(el,'#hn').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;const i=+b.dataset.p;
    if(sel<0){if(pegs[i].length){sel=i;sfx.tap()}}else if(sel===i){sel=-1}else{const d=pegs[sel][pegs[sel].length-1],t=pegs[i][pegs[i].length-1];
      if(t&&t<d){sfx.bad();A.buzz(30);toast('No puedes poner un disco grande sobre uno pequeño')}else{pegs[i].push(pegs[sel].pop());moves++;sfx.move();sel=-1;
        if(pegs[2].length===n){done=true;if(n>store.get('hanoimax',0))store.set('hanoimax',n);win(moves===2**n-1?'¡Solución perfecta!':'¡Torre trasladada!')}}}draw()};
  $(el,'[data-seg=n]').onclick=e=>{const b=e.target.closest('button');if(!b)return;n=+b.dataset.v;store.set('hanoin',n);segOn(el,'n',b.dataset.v);reset()};
  $(el,'#nw').onclick=reset;reset()}};

/* ===== Cifras ===== */
G.cifras={name:'Cifras',d:'Llega al número objetivo con seis números',p:'1',ac:'sky',cat:'mente',
  help:'Combina los números con sumas, restas, multiplicaciones y divisiones exactas para acercarte al objetivo. Toca un número, una operación y otro número: el resultado sustituye a los dos. No hace falta usarlos todos.',
  rec:()=>{const n=store.get('cifexact',0);return n?n+' exactas':''},
  mount(el){
  let nums,target,hist,selA=-1,op=null,best,sol,shown=false;
  el.innerHTML=head('',chip('ex','Exactas',store.get('cifexact',0)))+`<div class="shell cf"><div class="tgt"><small>Objetivo</small><b id="tg"></b></div><div class="nums" id="nm"></div>
    <div class="ops" id="ops">${['+','−','×','÷'].map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="sv">Ver solución</button><button class="btn pri" id="nw">Otra</button></div>`;
  const apply=(a,b,o)=>o==='+'?a+b:o==='−'?(a>b?a-b:null):o==='×'?a*b:(b>1&&a%b===0?a/b:null);
  const solve=(ns,t)=>{let bd=1e9,bp=null;const rec=(arr,steps)=>{for(const v of arr){const d=Math.abs(v.n-t);if(d<bd){bd=d;bp=v.p}}if(bd===0)return;
      for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){if(i===j)continue;const a=arr[i].n,b=arr[j].n;if(a<b&&true){}
        for(const o of['+','−','×','÷']){if((o==='+'||o==='×')&&i>j)continue;const r=apply(a,b,o);if(r==null||r===a||r===b&&o!=='+')continue;
          const rest=arr.filter((_,k)=>k!==i&&k!==j);rec([...rest,{n:r,p:[...arr[i].p,...arr[j].p,`${a} ${o} ${b} = ${r}`]}],steps+1);if(bd===0)return}}};
    rec(ns.map(n=>({n,p:[]})),0);return{d:bd,p:bp}};
  const fresh=()=>{const big=shuf([25,50,75,100]),small=shuf([1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10]),k=Math.random()<.5?1:2;
    nums=[...big.slice(0,k),...small.slice(0,6-k)].map((n,i)=>({n,id:i,used:false}));target=101+Math.floor(Math.random()*899);hist=[];selA=-1;op=null;shown=false;sol=null;best=1e9;draw('Elige un número')};
  const live=()=>nums.filter(x=>!x.used);
  const draw=m=>{$(el,'#tg').textContent=target;$(el,'#nm').innerHTML=nums.map((x,i)=>x.used?'':`<button data-i="${i}" class="${i===selA?'sel':''}${x.made?' made':''}">${x.n}</button>`).join('');
    $(el,'#ops').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.o===op));$(el,'#un').disabled=!hist.length;$(el,'#ex').textContent=store.get('cifexact',0);
    const cl=Math.min(...live().map(x=>Math.abs(x.n-target)));if(m!=null)$(el,'#st').textContent=m;else $(el,'#st').textContent=cl===0?'¡Exacto!':`Lo más cerca: a ${cl}`};
  $(el,'#nm').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;sfx.tap();
    if(selA<0||!op){selA=i;draw(op?'Elige el segundo número':'Elige una operación');return}if(i===selA){selA=-1;op=null;draw('Elige un número');return}
    const a=nums[selA].n,c=nums[i].n,r=apply(a,c,op);if(r==null){sfx.bad();toast(op==='−'?'El resultado debe ser positivo':'La división debe ser exacta');return}
    hist.push(JSON.stringify(nums));nums[selA].used=true;nums[i].used=true;nums.push({n:r,id:nums.length,used:false,made:true});selA=-1;op=null;sfx.pop();
    if(r===target){const ex=store.get('cifexact',0)+1;store.set('cifexact',ex);draw('¡Exacto!');win('¡Cifra exacta!')}else draw()};
  $(el,'#ops').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(selA<0){toast('Primero elige un número');return}op=b.dataset.o;sfx.tap();draw('Elige el segundo número')};
  $(el,'#un').onclick=()=>{if(!hist.length)return;nums=JSON.parse(hist.pop());selA=-1;op=null;draw()};
  $(el,'#sv').onclick=()=>{if(!sol)sol=solve(nums.filter(x=>!x.made).map(x=>x.n),target);$(el,'#st').innerHTML=(sol.d===0?'Una solución: ':`Lo mejor posible (a ${sol.d}): `)+(sol.p&&sol.p.length?sol.p.join(' · '):'usar un número tal cual')};
  $(el,'#nw').onclick=fresh;fresh()}};

/* ===== Sokoban ===== */
const SOKO=[["#####","#@$.#","#####"],["  #####","  #   #","### # #","# $  .#","#@$ ###","#.  #","#####"],["######","#    #","# $$ #","# .. #","#  @ #","######"],
 ["  ####","###  #","#@ $ #","# $ .#","#.   #","######"],["#######","#.  ..#","# $$$ #","#  @  #","#     #","#######"],["########","#   #  #","# $  $ #","#  ##  #","#. @  .#","########"],
 [" ######"," #    #","## ## #","#@ $ .##","# $$.. #","#   #  #","########"],["########","#  .   #","# $$$$ #","#. .@. #","########"],["  ####  ","  #..#  ","### .## ","#  $  # ","# $$ @# ","#     # ","####### "],
 ["########","#..    #","#..$ $ #","### $$ #","  #  @ #","  ######"],["#######","#  .  #","# $#$ #","#. @ .#","# $#$ #","#  .  #","#######"],"########/#### # #/#  . . #/# # # ##/# $ #  #/# #$ #@#/#     ##/########".split("/"),"#######/#.    #/#    ##/### $.#/#   # #/##  $ #/### @ #/#######".split("/"),"########/#    #.#/# ##  @#/#  #$  #/# $.  ##/####  ##/########".split("/"),"########/#     .#/# $$####/#    ###/##  # @#/##  .  #/########".split("/"),"########/#@   .##/### .  #/## $$  #/#   #  #/#   #  #/##  ## #/########".split("/"),"#######/#  @  #/#$# $##/#  #  #/#     #/#.  ###/# .  ##/#######".split("/"),"########/### @ .#/## #$$ #/#  #. ##/#   #  #/##  $  #/# .    #/########".split("/"),"########/#  ### #/# $# . #/#  $$  #/#   .  #/## # .##/#@ #   #/########".split("/"),"########/#   #  #/# $ $  #/#. $ .##/# # @ .#/##   ###/########".split("/"),"########/#.   ###/## .$# #/#  . $ #/###$ # #/#  @   #/########".split("/"),"########/###    #/### @###/## $$  #/##  #  #/#    $.#/#.    .#/########".split("/"),"########/#     ##/## #.###/####$ ##/# $  $ #/# @ #  #/#.  .  #/########".split("/"),"########/#     ##/##  # ##/## ..$ #/#  #  ##/# $   @#/##  .$ #/########".split("/"),"########/#. .@  #/# # $# #/# #   ##/# $ # ##/#    $ #/#. #   #/########".split("/"),"#######/####.##/## @ .#/#    ##/#.$$ ##/# $ ###/##    #/#######".split("/"),"########/# #    #/# .$ ###/## # $@#/##   # #/#      #/## .  ##/########".split("/"),"########/#   ####/#  $# ##/##  $ @#/## .$..#/#  #   #/#  #  ##/########".split("/"),"########/#     ##/## #.$.#/# #    #/#   #$ #/# # # @#/##  #  #/########".split("/"),"########/#      #/#  .#  #/## ##$##/#  $   #/#  .#  #/#  ## @#/########".split("/"),"########/#     .#/# ##@.##/##    ##/## $  ##/# ##$  #/#     ##/########".split("/"),"########/#.    .#/# #@$# #/#   $  #/##  #$##/##.    #/########".split("/"),"########/####   #/#   $  #/#   #  #/#### $##/#   @ .#/##   .##/########".split("/"),"########/# #  ###/#  .@. #/## ##  #/# $    #/#   $  #/#  ## ##/########".split("/"),"########/# #@#  #/#   $$ #/# #.   #/#   #  #/# #  # #/##.  ###/########".split("/"),"########/##### @#/#    $.#/#   #  #/##$ ## #/#   # .#/########".split("/"),"########/##     #/#.  #$##/#  #@  #/# .#   #/##   $##/##    ##/########".split("/"),"########/# ##   #/#. # $ #/#  #@$##/# .#   #/#      #/#   ## #/########".split("/"),"########/#  ##  #/#.$  $ #/# @# . #/#  ##  #/#  ## ##/#  #   #/########".split("/"),"#######/##@   #/#     #/# $####/#$  ###/#.    #/#.$.# #/#######".split("/"),"#######/#.##  #/#$    #/# @   #/## ####/#  $ ##/#    .#/#######".split("/"),"########/###  #.#/#   .  #/#@ # # #/## $ $ #/##  ## #/########".split("/"),"########/##  .###/#  $.. #/#   ####/##  $  #/#  # $@#/#      #/########".split("/"),"########/## @   #/#     ##/#.   # #/## . # #/#  $ $ #/# ##   #/########".split("/"),"########/#  # ..#/## $$ ##/#      #/#  #   #/#@$. ###/# #   ##/########".split("/"),"########/#  .  .#/#   ## #/##  #  #/##   $ #/## #$ ##/##  @ ##/########".split("/"),"########/#..  # #/### $  #/#    $ #/## # # #/##    ##/#     @#/########".split("/"),"########/##    ##/#  #$ .#/#   @  #/# # #$##/#.#  $ #/#.#    #/########".split("/"),"########/#  .. ##/#  ##  #/#      #/##  $$ #/## #  ##/#@ #   #/########".split("/"),"########/#.### ##/#. #  @#/# #  $ #/# $  $ #/#   ####/##    .#/########".split("/"),"########/#. ## ##/#  #  ##/#  $  ##/#@$  $ #/# ##  .#/### .  #/########".split("/"),"#######/#.$  .#/#@# ###/# # ###/#  $  #/#. $  #/#######".split("/"),"########/####   #/#@ $   #/##    ##/###    #/##  $$##/#...  ##/########".split("/"),"########/##   # #/##   # #/#  $$ @#/# # #  #/#. $   #/### #..#/########".split("/"),"########/#.  ####/#. #  ##/#  #   #/#@$$   #/#  # ###/########".split("/"),"########/#..@   #/## ## ##/#    $ #/## #$ ##/## #   #/##   $.#/########".split("/"),"########/#   # ##/# @$  ##/#   $$ #/#  #   #/##  #  #/## .. .#/########".split("/")];
G.soko={name:'Almacén',d:'Empuja las cajas hasta sus sitios',p:'1',ac:'sun',cat:'puzles',
  help:'Desliza o usa los botones para mover al mozo. Solo puede empujar las cajas, nunca tirar de ellas, y de una en una. Coloca todas las cajas sobre las marcas. Si te atascas, deshaz o reinicia.',
  rec:()=>{const n=store.get('sokolv',0);return n?n+' de '+SOKO.length+' niveles':''},
  mount(el){
  let lv=Math.min(store.get('sokocur',0),SOKO.length-1),Wd,Hd,wall,goal,box,pl,hist,moves,done;
  el.innerHTML=head('',chip('nv','Nivel',1)+chip('mv','Pasos',0))+`<div class="shell"><div class="sk" id="sk"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="dpad"><button class="u" data-d="2" aria-label="Arriba">${I.up}</button><button class="l" data-d="0" aria-label="Izquierda">${I.left}</button><button class="d" data-d="3" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div>
    <div class="bar"><button class="btn" id="pv">‹ Nivel</button><button class="btn" id="un">Deshacer</button><button class="btn" id="rs">Reiniciar</button><button class="btn" id="nx">Nivel ›</button></div>`;
  const load=()=>{const L=SOKO[lv];Hd=L.length;Wd=Math.max(...L.map(r=>r.length));wall=new Set();goal=new Set();box=new Set();
    L.forEach((r,y)=>[...r.padEnd(Wd,' ')].forEach((c,x)=>{const k=y*Wd+x;if(c==='#')wall.add(k);if('.*+'.includes(c))goal.add(k);if('$*'.includes(c))box.add(k);if('@+'.includes(c))pl=k}));
    hist=[];moves=0;done=false;store.set('sokocur',lv);draw()};
  const inside=k=>{/* casillas alcanzables desde el jugador o con elementos */return true};
  const draw=()=>{const g=$(el,'#sk');g.style.gridTemplateColumns=`repeat(${Wd},minmax(0,1fr))`;let h='';
    for(let k=0;k<Wd*Hd;k++){const c=wall.has(k)?'w':(goal.has(k)?'g':'f');h+=`<i class="${c}">${box.has(k)?`<b class="bx${goal.has(k)?' on':''}"></b>`:k===pl?'<b class="pl"></b>':''}</i>`}
    g.innerHTML=h;$(el,'#nv').textContent=`${lv+1}/${SOKO.length}`;$(el,'#mv').textContent=moves;$(el,'#un').disabled=!hist.length;$(el,'#pv').disabled=lv===0;$(el,'#nx').disabled=lv>=Math.min(SOKO.length-1,store.get('sokolv',0));
    $(el,'#st').textContent=done?`¡Nivel ${lv+1} resuelto en ${moves} ${moves===1?'paso':'pasos'}!`:`Cajas colocadas: ${[...box].filter(b=>goal.has(b)).length} de ${box.size}`};
  const D=[-1,1,null,null];
  const mv=d=>{if(done)return;const dx=[-1,1,0,0][d],dy=[0,0,-1,1][d],off=dy*Wd+dx,n=pl+off;if(wall.has(n))return;
    if(box.has(n)){const t=n+off;if(wall.has(t)||box.has(t)){A.buzz(15);return}hist.push([pl,[...box]]);box.delete(n);box.add(t);sfx.move()}else{hist.push([pl,[...box]]);sfx.tap()}
    pl=n;moves++;if([...box].every(b=>goal.has(b))){done=true;if(lv+1>store.get('sokolv',0))store.set('sokolv',lv+1);win(lv===SOKO.length-1?'¡Todos los niveles!':'¡Nivel '+(lv+1)+' superado!')}draw()};
  A.swipe($(el,'#sk'),mv);$(el,'.dpad').onclick=e=>{const b=e.target.closest('button');if(b)mv(+b.dataset.d)};
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();mv(m)}};
  $(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;pl=h[0];box=new Set(h[1]);moves--;done=false;draw()};
  $(el,'#rs').onclick=load;$(el,'#pv').onclick=()=>{if(lv>0){lv--;load()}};$(el,'#nx').onclick=()=>{if(lv<SOKO.length-1&&lv<store.get('sokolv',0)){lv++;load()}};
  load()}};

/* ===== Dominó ===== */
G.domino={name:'Dominó',d:'Contra la máquina, con robo',p:'1',ac:'jade',cat:'estrategia',
  help:'Coloca fichas que coincidan con uno de los extremos de la fila. Si no tienes ninguna, roba del montón hasta poder jugar (si se acaba, pasas). Gana quien se quede sin fichas; si nadie puede jugar, gana quien sume menos puntos.',
  rec:()=>{const n=store.get('domwins',0);return n?n+' ganadas':''},
  mount(el){
  let hand,cpu,pile,line,turn,over,pend=null,timer,passes;
  el.innerHTML=head('',chip('mh','Máquina',7)+chip('pl2','Montón',14)+chip('wn','Ganadas',store.get('domwins',0)))+`<div class="felt dm2"><div class="chain" id="ch"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="ends" id="en" hidden><button class="btn" data-s="L">Poner a la izquierda</button><button class="btn" data-s="R">Poner a la derecha</button></div>
    <div class="hand2" id="hd"></div><div class="bar"><button class="btn" id="dr">Robar</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const pip=v=>{const P={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v];return `<span class="hf">${[...Array(9)].map((_,i)=>`<i${P.includes(i)?'':' class="o"'}></i>`).join('')}</span>`};
  const tile=(t,cls,attrs)=>`<span class="tl2 ${cls||''}" ${attrs||''}>${pip(t[0])}<em></em>${pip(t[1])}</span>`;
  const ends=()=>line.length?[line[0][0],line[line.length-1][1]]:null;
  const fits=t=>{const e=ends();if(!e)return['L'];const s=[];if(t[0]===e[0]||t[1]===e[0])s.push('L');if(t[0]===e[1]||t[1]===e[1])s.push('R');return s};
  const place=(t,side)=>{const e=ends();if(!e){line.push(t);return}if(side==='L'){line.unshift(t[1]===e[0]?t:[t[1],t[0]])}else{line.push(t[0]===e[1]?t:[t[1],t[0]])}};
  const sum=h=>h.reduce((a,t)=>a+t[0]+t[1],0);
  const deal=()=>{clearTimeout(timer);const all=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)all.push([a,b]);shuf(all);hand=all.slice(0,7);cpu=all.slice(7,14);pile=all.slice(14);line=[];over=false;pend=null;passes=0;
    const dbl=h=>Math.max(-1,...h.filter(t=>t[0]===t[1]).map(t=>t[0]));turn=dbl(cpu)>dbl(hand)?'cpu':'me';draw(turn==='me'?'Empiezas tú':'Empieza la máquina');if(turn==='cpu')timer=setTimeout(cpuPlay,900)};
  const end=(why)=>{over=true;const me=!hand.length||(why==='block'&&sum(hand)<sum(cpu));const tie=why==='block'&&sum(hand)===sum(cpu);
    if(tie){toast('Empate');draw('Empate a puntos')}else if(me){store.set('domwins',store.get('domwins',0)+1);win('¡Ganas la partida!');draw(why==='block'?`Bloqueo: ganas por puntos (${sum(hand)} a ${sum(cpu)})`:'¡Te has quedado sin fichas!')}else{sfx.lose();toast('Gana la máquina');draw(why==='block'?`Bloqueo: gana la máquina (${sum(cpu)} a ${sum(hand)})`:'La máquina se ha quedado sin fichas')}};
  const after=who=>{if(!hand.length||!cpu.length){end('out');return}
    turn=who==='me'?'cpu':'me';if(turn==='cpu')timer=setTimeout(cpuPlay,800);else{const can=hand.some(t=>fits(t).length);draw(can?'Tu turno':pile.length?'No tienes ficha: roba':'No puedes jugar: pasas');if(!can&&!pile.length){passes++;if(passes>=2){end('block');return}timer=setTimeout(()=>after('me'),900)}}};
  const cpuPlay=()=>{if(over)return;let opts=cpu.filter(t=>fits(t).length);while(!opts.length&&pile.length){cpu.push(pile.pop());sfx.tap();opts=cpu.filter(t=>fits(t).length)}
    if(!opts.length){passes++;draw('La máquina pasa');if(passes>=2){end('block');return}after('cpu');return}passes=0;
    opts.sort((a,b)=>(b[0]+b[1]+(b[0]===b[1]?3:0))-(a[0]+a[1]+(a[0]===a[1]?3:0)));const t=opts[0];cpu.splice(cpu.indexOf(t),1);place(t,fits(t)[0]);sfx.move();draw();after('cpu')};
  const draw=m=>{const e=ends();$(el,'#ch').innerHTML=line.length?line.map(t=>tile(t,t[0]===t[1]?'v':'')).join(''):'<span class="hint2">La primera ficha va aquí</span>';
    const ch=$(el,'#ch');ch.scrollLeft=ch.scrollWidth;
    $(el,'#hd').innerHTML=hand.map((t,i)=>tile(t,`v${!over&&turn==='me'&&fits(t).length?' ok':''}${pend===i?' sel':''}`,`data-i="${i}"`)).join('');
    $(el,'#mh').textContent=cpu.length;$(el,'#pl2').textContent=pile.length;$(el,'#wn').textContent=store.get('domwins',0);
    $(el,'#dr').disabled=over||turn!=='me'||!pile.length||hand.some(t=>fits(t).length);$(el,'#en').hidden=pend==null;if(m!=null)$(el,'#st').textContent=m};
  $(el,'#hd').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||over||turn!=='me')return;const i=+b.dataset.i,t=hand[i],s=fits(t);if(!s.length){A.buzz(20);toast('Esa ficha no encaja');return}
    if(s.length===2&&ends()&&ends()[0]!==ends()[1]){pend=i;sfx.tap();draw('¿En qué extremo?');return}hand.splice(i,1);place(t,s[0]);passes=0;pend=null;sfx.move();draw();after('me')};
  $(el,'#en').onclick=e=>{const b=e.target.closest('button');if(!b||pend==null)return;const t=hand.splice(pend,1)[0];place(t,b.dataset.s);pend=null;passes=0;sfx.move();draw();after('me')};
  $(el,'#dr').onclick=()=>{if(!pile.length)return;hand.push(pile.pop());sfx.tap();const can=hand.some(t=>fits(t).length);draw(can?'Ya puedes jugar':pile.length?'Sigue robando':'No puedes jugar: pasas');if(!can&&!pile.length){passes++;timer=setTimeout(()=>after('me'),900)}};
  $(el,'#nw').onclick=deal;deal();return()=>clearTimeout(timer)}};

/* ===== Juego de la oca ===== */
G.oca={name:'La oca',d:'De oca a oca y tiro porque me toca',p:'1–4',ac:'sun',cat:'dos',
  help:'Tira el dado y avanza. Ocas: saltas a la siguiente y vuelves a tirar. Puentes (6 y 12) y dados (26 y 53): saltas al otro y tiras. Posada (19): pierdes un turno. Pozo (31): dos turnos. Laberinto (42): vuelves al 30. Cárcel (52): dos turnos. Calavera (58): vuelves a empezar. Hay que llegar justo al 63; si te pasas, retrocedes lo que sobra.',
  rec:()=>{const n=store.get('ocawins',0);return n?n+' ganadas':''},
  mount(el){
  const OCAS=[5,9,14,18,23,27,32,36,41,45,50,54,59],SP={6:'Puente',12:'Puente',19:'Posada',26:'Dados',31:'Pozo',42:'Laberinto',52:'Cárcel',53:'Dados',58:'Calavera',63:'Meta'};
  const PC=['#ff5b3a','#5b9dff','#2cc4a0','#a58bff'];
  let np=store.get('ocanp','cpu'),pos,skip,turn,over,rolling=false,timer;
  el.innerHTML=seg('np',[['cpu','Contra la máquina'],['2','2'],['3','3'],['4','4 jugadores']],np)+`<div class="shell"><div class="oca" id="ob"></div></div>
    <div class="ocabar"><button class="die2" id="dc" aria-label="Tirar el dado"></button><div class="status" id="st" aria-live="polite" style="margin:0"></div></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const N=()=>np==='cpu'?2:+np,isCpu=i=>np==='cpu'&&i===1,name=i=>np==='cpu'?(i?'La máquina':'Tú'):A.P(i+1);
  const cells=()=>{const C=7,arr=[];for(let k=1;k<=63;k++){const r=Math.floor((k-1)/C),c=(k-1)%C;arr.push({k,row:8-r,col:r%2?C-1-c:c})}return arr};
  const face=v=>{const P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v];return [...Array(9)].map((_,i)=>`<i${P.includes(i)?'':' class="o"'}></i>`).join('')};
  const reset=()=>{clearTimeout(timer);pos=Array(N()).fill(0);skip=Array(N()).fill(0);turn=0;over=false;rolling=false;$(el,'#dc').innerHTML=face(1);draw(`${A.tt(name(0),1)}: tira el dado`)};
  const draw=m=>{$(el,'#ob').innerHTML=cells().map(c=>{const o=OCAS.includes(c.k),s=SP[c.k];const here=pos.map((p,i)=>p===c.k?`<b style="background:${PC[i]}"></b>`:'').join('');
      return `<div class="oc${o?' goose':''}${s?' sp':''}${c.k===63?' goal':''}" style="grid-row:${c.row+1};grid-column:${c.col+1}"><span>${c.k}</span>${o?'<em>Oca</em>':s?`<em>${s}</em>`:''}<div class="tk">${here}</div></div>`}).join('');
    $(el,'#ob').insertAdjacentHTML('afterbegin',pos.some(p=>p===0)?`<div class="home2">${pos.map((p,i)=>p===0?`<b style="background:${PC[i]}"></b>`:'').join('')}<span>Salida</span></div>`:'');
    if(m!=null)$(el,'#st').innerHTML=`<i class="dot" style="background:${PC[turn]}"></i> ${m}`;$(el,'#dc').disabled=over||rolling||isCpu(turn)};
  const land=(i,p)=>{let again=false,msg='';
    if(OCAS.includes(p)){const nx=OCAS.find(o=>o>p);if(nx){p=nx;msg='¡De oca a oca y tiro porque me toca!'}else msg='¡Oca! Vuelve a tirar';again=true}
    else if(p===6||p===12){p=p===6?12:6;msg='¡De puente a puente y tiro porque me lleva la corriente!';again=true}
    else if(p===26||p===53){p=p===26?53:26;msg='¡De dados a dados y tiro porque me han tocado!';again=true}
    else if(p===19){skip[i]=1;msg='Posada: pierde un turno'}else if(p===31){skip[i]=2;msg='Pozo: pierde dos turnos'}else if(p===42){p=30;msg='Laberinto: vuelve al 30'}
    else if(p===52){skip[i]=2;msg='Cárcel: pierde dos turnos'}else if(p===58){p=0;msg='¡Calavera! Vuelve a la salida'}
    return{p,again,msg}};
  const next=again=>{if(over)return;if(!again){let k=0;do{turn=(turn+1)%N();k++;if(skip[turn]>0){skip[turn]--;toast(`${name(turn)} pierde el turno`);continue}break}while(k<10)}
    draw(isCpu(turn)?'La máquina tira…':`Turno de ${name(turn)}`);if(isCpu(turn))timer=setTimeout(roll,900)};
  const roll=()=>{if(over||rolling)return;rolling=true;draw();let k=0;const it=setInterval(()=>{const v=1+Math.random()*6|0;$(el,'#dc').innerHTML=face(v);sfx.tap();if(++k>7){clearInterval(it);done(v)}},60)};
  const done=v=>{const i=turn;let p=pos[i]+v;if(p>63)p=63-(p-63);let steps=pos[i],path=[];const dir=1;
    const r=land(i,p);pos[i]=r.p;rolling=false;sfx.move();
    if(pos[i]===63){over=true;draw(`¡${name(i)} llega a la meta!`);if(np==='cpu'&&i===0)store.set('ocawins',store.get('ocawins',0)+1);if(isCpu(i)){sfx.lose();toast('Gana la máquina')}else win(`¡${name(i)} gana!`);return}
    draw(`${name(i)} saca un ${v} y va a la ${p}${r.msg?'. '+r.msg:''}`);if(r.msg)r.again?sfx.good():sfx.bad();timer=setTimeout(()=>next(r.again),r.msg?1700:900)};
  $(el,'#dc').onclick=()=>{if(!isCpu(turn))roll()};$(el,'#nw').onclick=reset;
  $(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=b.dataset.v;store.set('ocanp',np);segOn(el,'np',np);reset()};
  reset();return()=>clearTimeout(timer)}};
})();
