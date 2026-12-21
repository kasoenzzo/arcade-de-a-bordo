/* Tercera tanda: arcade, cartas, dados, palabras y estrategia */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,col,stage,sfx,win,toast,record,norm,I,G}=A;
const result=(mode,human,msg)=>{if(mode==='cpu'&&!human){sfx.lose();toast(msg)}else win(msg)};

/* ===== Invasores ===== */
G.inv={name:'Invasores',d:'Defiende la Tierra de oleadas alienígenas',p:'1',ac:'lilac',cat:'arcade',
  help:'Arrastra el dedo por el tablero para mover la nave: dispara sola. Destruye todas las naves antes de que lleguen abajo. Cada oleada es más rápida.',
  rec:()=>{const b=store.get('invbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const SP=[['00100100','00011000','00111100','01011010','11111111','10100101'],['00100100','10011001','10111101','11011011','11111111','00100100']];
  const SC=['lilac','sky','jade','sun','rose'].map(col);
  let best=store.get('invbest',0),ship,al,dir,shots,bombs,score,lives,wave,state,raf,last=0,fireT=0,frame=0,inv=0,parts=[],shown='';
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('vd','Vidas',3)+chip('ol','Oleada',1))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,300,400),Cr=col('red'),Ci=col('ink');
  const spawn=()=>{al=[];for(let r=0;r<5;r++)for(let c=0;c<8;c++)al.push({x:34+c*30,y:48+r*24,r,alive:true});dir=1;shots=[];bombs=[]};
  const reset=()=>{ship={x:150};score=0;lives=3;wave=1;state='ready';parts=[];spawn()};
  const boom=(x,y,c)=>{for(let i=0;i<12;i++)parts.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,t:26,c})};
  const step=dt=>{parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt});parts=parts.filter(p=>p.t>0);if(state!=='play')return;frame+=dt;inv=Math.max(0,inv-dt);
    const alive=al.filter(a=>a.alive);if(!alive.length){wave++;toast('Oleada '+wave);sfx.good();spawn();return}
    const sp=(.28+wave*.08)*(1+(40-alive.length)/14);let edge=false;alive.forEach(a=>{a.x+=dir*sp*dt;if(a.x<14||a.x>286)edge=true});
    if(edge){dir*=-1;alive.forEach(a=>{a.y+=10;a.x+=dir*2})}
    if(alive.some(a=>a.y>340)){lives=0;over();return}
    fireT-=dt;if(fireT<=0&&shots.length<2){shots.push({x:ship.x,y:356});fireT=26;sfx.tap()}
    shots.forEach(s=>s.y-=7*dt);shots=shots.filter(s=>s.y>-10);
    if(Math.random()<(.012+wave*.003)*dt){const cols={};alive.forEach(a=>{const k=Math.round(a.x/30);if(!cols[k]||a.y>cols[k].y)cols[k]=a});const v=Object.values(cols),a=v[Math.random()*v.length|0];if(a)bombs.push({x:a.x,y:a.y+8})}
    bombs.forEach(b=>b.y+=(2.6+wave*.2)*dt);bombs=bombs.filter(b=>b.y<410);
    for(const s of shots)for(const a of alive)if(a.alive&&Math.abs(s.x-a.x)<11&&Math.abs(s.y-a.y)<9){a.alive=false;s.y=-99;score+=[30,20,20,10,10][a.r]*wave;boom(a.x,a.y,SC[a.r]);sfx.pop()}
    if(!inv)for(const b of bombs)if(Math.abs(b.x-ship.x)<13&&b.y>354&&b.y<376){b.y=999;lives--;inv=90;boom(ship.x,365,Cr);A.buzz(120);if(lives<=0){over();return}sfx.bad()}};
  const over=()=>{state='over';sfx.lose();if(score>best){best=score;store.set('invbest',best);win('¡Nuevo récord: '+fmt(score)+'!')}};
  const sprite=(x,y,r,f)=>{const s=SP[f],px=2.6;ctx.fillStyle=SC[r];for(let i=0;i<6;i++)for(let j=0;j<8;j++)if(s[i][j]==='1')ctx.fillRect(x-10.4+j*px,y-7.8+i*px,px,px)};
  const draw=()=>{ctx.fillStyle='#0a0c18';ctx.fillRect(0,0,300,400);ctx.fillStyle='#ffffff30';for(let i=0;i<40;i++)ctx.fillRect((i*73)%300,(i*131+frame*.2)%400,1,1);
    const f=Math.floor(frame/30)%2;al.forEach(a=>{if(a.alive)sprite(a.x,a.y,a.r,f)});
    ctx.fillStyle=Ci;shots.forEach(s=>ctx.fillRect(s.x-1.5,s.y-6,3,10));ctx.fillStyle=Cr;bombs.forEach(b=>ctx.fillRect(b.x-2,b.y-5,4,9));
    parts.forEach(p=>{ctx.globalAlpha=p.t/26;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,2.5,2.5)});ctx.globalAlpha=1;
    if(!(inv&&Math.floor(inv/6)%2)){ctx.fillStyle='#5be0c0';ctx.beginPath();ctx.moveTo(ship.x,352);ctx.lineTo(ship.x+14,374);ctx.lineTo(ship.x-14,374);ctx.fill();ctx.fillStyle=Ci;ctx.fillRect(ship.x-2,348,4,8)}
    ctx.fillStyle='#ffffff22';ctx.fillRect(0,382,300,2);
    if(state!=='play'){ctx.fillStyle='#0b0c12b0';ctx.fillRect(0,170,300,60);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 17px Unbounded,system-ui';ctx.fillText(state==='over'?'Fin de partida':'Toca para empezar',150,198);ctx.font='600 11px Jakarta,system-ui';ctx.fillStyle='#c7cbd8';ctx.fillText(state==='over'?`${fmt(score)} puntos · toca para repetir`:'Arrastra para moverte; disparas sola',150,216)}
    const t=`${score}|${lives}|${wave}`;if(t!==shown){shown=t;$(el,'#sc').textContent=fmt(score);$(el,'#vd').textContent=Math.max(0,lives);$(el,'#ol').textContent=wave;$(el,'#st').textContent='Récord: '+fmt(best)}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  const px=e=>{const r=cv.getBoundingClientRect();ship.x=clamp((e.clientX-r.left)/r.width*300,16,284)};
  cv.addEventListener('pointerdown',e=>{px(e);if(state==='over'){reset();state='play'}else if(state==='ready')state='play'});cv.addEventListener('pointermove',px);
  $(el,'#nw').onclick=()=>{reset()};
  A.keyH=e=>{if(e.key==='ArrowLeft'){ship.x=clamp(ship.x-14,16,284);e.preventDefault()}else if(e.key==='ArrowRight'){ship.x=clamp(ship.x+14,16,284);e.preventDefault()}else if(e.key===' '){if(state!=='play'){if(state==='over')reset();state='play'}e.preventDefault()}};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Corredor ===== */
G.run={name:'Corredor',d:'Corre por la terminal saltando maletas',p:'1',ac:'red',cat:'arcade',
  help:'Toca para saltar; si mantienes pulsado, saltas más alto. Esquiva maletas y carritos. Los drones vuelan alto: mejor pasar por debajo.',
  rec:()=>{const b=store.get('runbest',0);return b?'Récord '+fmt(b)+' m':''},
  mount(el){
  const W=320,H=200,GY=168;let best=store.get('runbest',0),p,obs,speed,dist,state,raf,last=0,hold=false,gapT,tm=0,shown='';
  el.innerHTML=head('',chip('ds','Metros',0)+chip('bs','Récord',fmt(best)))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite">Toca el tablero para empezar</div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H),Cr=col('red'),Cs=col('sky'),Cy=col('sun'),Cj=col('jade'),Ci=col('ink');
  const reset=()=>{p={y:GY,vy:0,on:true};obs=[];speed=4;dist=0;gapT=60;state='ready'};
  const jump=()=>{if(state==='over'){reset();state='play';return}if(state==='ready')state='play';if(p.on){p.vy=-9.6;p.on=false;sfx.flap()}};
  const types=[{w:18,h:20,k:'m'},{w:30,h:24,k:'c'},{w:20,h:36,k:'p'},{w:26,h:12,k:'d',fly:1}];
  const step=dt=>{tm+=dt;if(state!=='play')return;speed=Math.min(10,speed+.0016*dt);dist+=speed*dt/14;
    p.vy+=(hold&&p.vy<0?.42:.72)*dt;p.y+=p.vy*dt;if(p.y>=GY){p.y=GY;p.vy=0;p.on=true}
    gapT-=speed*dt/4;if(gapT<=0){const t=types[Math.random()*(dist>80?4:3)|0];obs.push({x:W+10,...t,y:t.fly?GY-48-Math.random()*8:GY});gapT=48+Math.random()*60}
    obs.forEach(o=>o.x-=speed*dt);obs=obs.filter(o=>o.x>-40);
    const px=50,pw=14,ph=28;for(const o of obs){if(px+pw/2-3>o.x&&px-pw/2+3<o.x+o.w&&p.y-3>o.y-o.h&&p.y-ph+4<o.y){state='over';sfx.lose();A.buzz(150);const m=Math.floor(dist);if(m>best){best=m;store.set('runbest',best);win('¡Nuevo récord: '+fmt(m)+' m!')}break}}};
  const draw=()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141a38');g.addColorStop(1,'#232a52');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const off=(tm*speed*.15)%120;for(let i=-1;i<4;i++){const x=i*120-off;ctx.fillStyle='#1c2347';ctx.fillRect(x+8,22,96,92);ctx.fillStyle='#2b3570';ctx.fillRect(x+12,26,88,84);ctx.fillStyle='#ffffff10';ctx.fillRect(x+12,26,88,30)}
    const px2=W-((tm*1.2)%(W+160));ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(px2,52,22,4,0,0,7);ctx.fill();ctx.fillRect(px2-4,44,6,14);
    ctx.fillStyle='#0f1326';ctx.fillRect(0,GY,W,H-GY);ctx.fillStyle='#ffc53d55';for(let i=0;i<8;i++){const x=((i*60-tm*speed)%480+480)%480-40;ctx.fillRect(x,GY+14,24,3)}
    for(const o of obs){if(o.k==='m'){ctx.fillStyle=Cr;ctx.fillRect(o.x,o.y-o.h,o.w,o.h);ctx.fillStyle='#0b0c12';ctx.fillRect(o.x+6,o.y-o.h-4,6,4)}
      else if(o.k==='c'){ctx.fillStyle=Cs;ctx.fillRect(o.x,o.y-o.h+4,o.w,o.h-10);ctx.fillStyle=Ci;ctx.beginPath();ctx.arc(o.x+6,o.y-3,3,0,7);ctx.arc(o.x+o.w-6,o.y-3,3,0,7);ctx.fill()}
      else if(o.k==='p'){ctx.fillStyle=Cy;ctx.fillRect(o.x,o.y-18,o.w,18);ctx.fillStyle=Cj;ctx.fillRect(o.x+2,o.y-36,o.w-4,18)}
      else{ctx.fillStyle='#c7cbd8';ctx.fillRect(o.x+5,o.y-6,o.w-10,6);ctx.fillRect(o.x,o.y-10,o.w,2);ctx.fillStyle=Math.floor(tm/4)%2?Cr:'#5a1a18';ctx.fillRect(o.x+o.w/2-1.5,o.y-2,3,3)}}
    const x=50,y=p.y,ph=Math.floor(tm/5)%2;ctx.fillStyle=Ci;ctx.beginPath();ctx.arc(x,y-24,5,0,7);ctx.fill();ctx.fillStyle=Cr;ctx.fillRect(x-5,y-19,10,11);
    ctx.strokeStyle=Ci;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();if(p.on){ctx.moveTo(x-2,y-8);ctx.lineTo(x-5+(ph?6:0),y);ctx.moveTo(x+2,y-8);ctx.lineTo(x+5-(ph?6:0),y)}else{ctx.moveTo(x-2,y-8);ctx.lineTo(x-6,y-3);ctx.moveTo(x+2,y-8);ctx.lineTo(x+6,y-4)}ctx.stroke();
    if(state!=='play'){ctx.fillStyle='#0b0c12b0';ctx.fillRect(0,70,W,50);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 15px Unbounded,system-ui';ctx.fillText(state==='over'?`¡Tropiezo! ${Math.floor(dist)} m`:'Toca para correr',W/2,95);ctx.font='600 10px Jakarta,system-ui';ctx.fillStyle='#c7cbd8';ctx.fillText(state==='over'?'Toca para repetir':'Mantén pulsado para saltar más',W/2,111)}
    const t=Math.floor(dist)+'|'+best;if(t!==shown){shown=t;$(el,'#ds').textContent=fmt(Math.floor(dist));$(el,'#bs').textContent=fmt(best)}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();hold=true;jump();$(el,'#st').textContent=''});const pu=()=>hold=false;addEventListener('pointerup',pu);
  A.keyH=e=>{if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();hold=true;jump()}};const ku=e=>{if(e.key===' '||e.key==='ArrowUp')hold=false};addEventListener('keyup',ku);
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keyup',ku);removeEventListener('pointerup',pu)}}};

/* ===== Cartas: utilidades ===== */
const SU=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],red=c=>c.s===1||c.s===2;
const cardHTML=(c,loc,style)=>c.u===false?`<div class="cd dn" ${loc?`data-loc="${loc}"`:''} style="${style||''}"></div>`:`<div class="cd${red(c)?' r':''}" ${loc?`data-loc="${loc}"`:''} style="${style||''}">${RK[c.r]}<span class="s">${SU[c.s]}</span><span class="c">${SU[c.s]}</span></div>`;

/* ===== FreeCell ===== */
G.free={name:'Celdas libres',d:'Solitario de pura lógica: casi siempre se puede ganar',p:'1',ac:'jade',cat:'cartas',
  help:'Todas las cartas están a la vista. Toca una carta para moverla: irá a las pilas de palo, a una columna (alternando colores) o a una de las cuatro celdas libres. Puedes mover escaleras si tienes huecos libres.',
  rec:()=>{const n=store.get('fcwins',0);return n?n+' ganadas':''},
  mount(el){
  let s,hist=[];
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('wn','Ganadas',store.get('fcwins',0)))+`<div class="felt" id="fe"><div class="srow fc" id="tr"></div><div class="tabl" id="tb"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const fe=$(el,'#fe');
  const deal=()=>{const d=shuf([...Array(52).keys()].map(i=>({s:i%4,r:(i>>2)+1})));s={cells:[null,null,null,null],fd:[[],[],[],[]],tb:[[],[],[],[],[],[],[],[]],moves:0,won:false};d.forEach((c,i)=>s.tb[i%8].push(c));hist=[];draw()};
  const canF=c=>s.fd.findIndex(p=>p.length?p[p.length-1].s===c.s&&p[p.length-1].r===c.r-1:c.r===1);
  const onT=(c,k)=>{const p=s.tb[k];if(!p.length)return true;const t=p[p.length-1];return red(t)!==red(c)&&t.r===c.r+1};
  const seqOK=(p,j)=>{for(let k=j;k<p.length-1;k++){if(red(p[k])===red(p[k+1])||p[k].r!==p[k+1].r+1)return false}return true};
  const cap=toEmpty=>{const f=s.cells.filter(x=>!x).length,e=s.tb.filter(p=>!p.length).length-(toEmpty?1:0);return(f+1)*Math.pow(2,Math.max(0,e))};
  const autoF=()=>{let moved=true;while(moved){moved=false;const lowRed=Math.min(s.fd[1].length,s.fd[2].length),lowBlack=Math.min(s.fd[0].length,s.fd[3].length);
      const safe=c=>c.r<=2||(red(c)?lowBlack>=c.r-1:lowRed>=c.r-1);
      for(let k=0;k<8;k++){const p=s.tb[k];if(!p.length)continue;const c=p[p.length-1],f=canF(c);if(f>=0&&safe(c)){s.fd[f].push(p.pop());moved=true}}
      for(let k=0;k<4;k++){const c=s.cells[k];if(!c)continue;const f=canF(c);if(f>=0&&safe(c)){s.fd[f].push(c);s.cells[k]=null;moved=true}}}};
  const after=()=>{s.moves++;autoF();if(s.fd.every(p=>p.length===13)&&!s.won){s.won=true;store.set('fcwins',store.get('fcwins',0)+1);win('¡Celdas libres resuelto!')}draw()};
  const tryMove=src=>{const snap=JSON.stringify(s);
    if(src.t==='c'){const c=s.cells[src.i];if(!c)return false;let f=canF(c);if(f>=0){s.fd[f].push(c);s.cells[src.i]=null}
      else{let k=[...Array(8).keys()].find(k=>s.tb[k].length&&onT(c,k));if(k==null)k=[...Array(8).keys()].find(k=>!s.tb[k].length);if(k==null)return false;s.tb[k].push(c);s.cells[src.i]=null}
      hist.push(snap);sfx.move();after();return true}
    const p=s.tb[src.i],j=src.j;if(!seqOK(p,j))return false;const seq=p.slice(j),c=seq[0];
    if(seq.length===1){const f=canF(c);if(f>=0){hist.push(snap);s.fd[f].push(p.pop());sfx.pop();after();return true}}
    for(let k=0;k<8;k++){if(k===src.i||!s.tb[k].length||!onT(c,k)||seq.length>cap(false))continue;hist.push(snap);s.tb[k].push(...p.splice(j));sfx.move();after();return true}
    if(j>0)for(let k=0;k<8;k++){if(k===src.i||s.tb[k].length||seq.length>cap(true))continue;hist.push(snap);s.tb[k].push(...p.splice(j));sfx.move();after();return true}
    if(seq.length===1){const e=s.cells.indexOf(null);if(e>=0){hist.push(snap);s.cells[e]=p.pop();sfx.tap();after();return true}}
    return false};
  const draw=()=>{store.set('sv_free',s&&!s.won?{s}:null);const g=4,Wd=fe.clientWidth-12,cw=Math.floor((Wd-7*g)/8),ch=cw*1.4;fe.style.setProperty('--cw',cw+'px');fe.style.setProperty('--g',g+'px');
    $(el,'#tr').innerHTML=s.cells.map((c,i)=>`<div class="pile" data-loc="c,${i}">${c?cardHTML(c,'c,'+i,'top:0'):''}</div>`).join('')+s.fd.map((p,i)=>`<div class="pile fd" data-s="${SU[[0,1,2,3][i]]}">${p.length?cardHTML(p[p.length-1],'','top:0'):''}</div>`).join('');
    let maxH=ch,cols='';s.tb.forEach((p,i)=>{let off=ch*.27;const lim=ch*6.2;if(p.length>1&&(p.length-1)*off>lim)off=Math.max(ch*.15,lim/(p.length-1));
      cols+=`<div class="pile" style="position:absolute;left:${i*(cw+g)}px;width:${cw}px;top:0;box-shadow:${p.length?'none':''}">${p.map((c,j)=>cardHTML(c,`t,${i},${j}`,`top:${j*off}px;z-index:${j}`)).join('')}</div>`;maxH=Math.max(maxH,(p.length-1)*off+ch)});
    const tb=$(el,'#tb');tb.style.height=maxH+'px';tb.innerHTML=cols;
    $(el,'#mv').textContent=s.moves;$(el,'#wn').textContent=store.get('fcwins',0);$(el,'#un').disabled=!hist.length;$(el,'#st').textContent=s.won?`¡Ganada en ${s.moves} movimientos!`:'Toca una carta para moverla'};
  fe.onclick=e=>{const t=e.target.closest('[data-loc]');if(!t||s.won)return;const L=t.dataset.loc.split(',');let ok=false;
    if(L[0]==='c')ok=tryMove({t:'c',i:+L[1]});else if(L[0]==='t')ok=tryMove({t:'t',i:+L[1],j:+L[2]});else return;
    if(!ok){t.classList.remove('no-go');void t.offsetWidth;t.classList.add('no-go');A.buzz(20)}};
  $(el,'#un').onclick=()=>{if(!hist.length)return;s=JSON.parse(hist.pop());sfx.tap();draw()};$(el,'#nw').onclick=deal;
  const ro=new ResizeObserver(()=>draw());(()=>{const v=store.get('sv_free',null);if(v&&v.s&&!v.s.won){s=v.s;hist=[];draw();toast('Partida recuperada')}else deal()})();ro.observe(fe);return()=>ro.disconnect()}};

/* ===== 21 ===== */
G.bj={name:'21',d:'Acércate a 21 sin pasarte, contra la banca',p:'1',ac:'red',cat:'cartas',
  help:'Pide cartas para acercarte a 21 sin pasarte. Las figuras valen 10 y el As 1 u 11. La banca pide hasta tener 17. Un 21 con dos cartas paga 3 a 2. Se juega con fichas de mentira.',
  rec:()=>{const n=store.get('bjchips',1000);return 'Fichas '+fmt(n)},
  mount(el){
  let chips=store.get('bjchips',1000),bet=store.get('bjbet',50),shoe=[],ph,dh,state='bet',msg='',dbl=false;
  el.innerHTML=head('',chip('ch','Fichas',fmt(chips))+chip('ap','Apuesta',bet))+`<div class="felt bjt"><span class="lbl">Banca <b id="dv"></b></span><div class="hand" id="dh"></div><span class="lbl" style="margin-top:14px">Tú <b id="pv"></b></span><div class="hand" id="ph"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div id="ctl"></div>`;
  const val=h=>{let v=0,a=0;h.forEach(c=>{v+=c.r>10?10:c.r===1?11:c.r;if(c.r===1)a++});while(v>21&&a){v-=10;a--}return v};
  const draw1=()=>{if(shoe.length<15)shoe=shuf([...Array(208).keys()].map(i=>({s:i%4,r:((i>>2)%13)+1})));return Object.assign({},shoe.pop())};
  const bj=h=>h.length===2&&val(h)===21;
  const render=()=>{const hide=state==='play';$(el,'#dh').innerHTML=(dh||[]).map((c,i)=>cardHTML(hide&&i===1?{u:false}:c,'','')).join('');$(el,'#ph').innerHTML=(ph||[]).map(c=>cardHTML(c,'','')).join('');
    $(el,'#dv').textContent=dh&&dh.length?(hide?val([dh[0]]):val(dh)):'';$(el,'#pv').textContent=ph&&ph.length?val(ph):'';$(el,'#ch').textContent=fmt(chips);$(el,'#ap').textContent=bet;$(el,'#st').textContent=msg;
    $(el,'#ctl').innerHTML=state==='play'?`<div class="bar"><button class="btn" id="hit">Pedir</button><button class="btn" id="dbl" ${ph.length===2&&chips>=bet?'':'disabled'}>Doblar</button><button class="btn pri" id="std">Plantarse</button></div>`
      :chips<10?`<div class="bar"><button class="btn pri" id="rl">Recargar 1.000 fichas</button></div>`
      :`<div class="seg" id="bets">${[10,50,100,250].map(v=>`<button data-v="${v}" class="${v===bet?'on':''}" ${v>chips?'disabled':''}>${v}</button>`).join('')}</div><div class="bar" style="margin-top:0"><button class="btn pri" id="dl">Repartir</button></div>`};
  const settle=()=>{state='bet';const p=val(ph),d=val(dh);let delta=0;
    if(p>21){msg='Te pasaste. Pierdes '+bet+'.';delta=-bet;sfx.lose()}
    else if(bj(ph)&&!bj(dh)){delta=Math.round(bet*1.5);msg='¡21 de mano! Ganas '+delta+'.';win('¡Blackjack!')}
    else if(d>21||p>d){delta=bet;msg=(d>21?'La banca se pasa. ':'')+'Ganas '+bet+'.';sfx.good()}
    else if(p===d){msg='Empate. Recuperas tu apuesta.';sfx.move()}else{delta=-bet;msg='Gana la banca. Pierdes '+bet+'.';sfx.bad()}
    chips+=delta;if(dbl){bet/=2;dbl=false}store.set('bjchips',chips);render()};
  const dealerPlay=()=>{state='dealer';render();const t=()=>{if(val(dh)<17){dh.push(draw1());sfx.tap();render();setTimeout(t,450)}else settle()};setTimeout(t,450)};
  const deal=()=>{if(bet>chips)return;ph=[draw1(),draw1()];dh=[draw1(),draw1()];state='play';msg='';sfx.move();
    if(bj(ph)||bj(dh)){state='dealer';render();setTimeout(settle,500);return}render()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='dl')deal();else if(b.id==='hit'){ph.push(draw1());sfx.tap();if(val(ph)>21){state='dealer';render();setTimeout(settle,350)}else if(val(ph)===21)dealerPlay();else render()}
    else if(b.id==='std')dealerPlay();else if(b.id==='dbl'){bet*=2;dbl=true;ph.push(draw1());sfx.tap();if(val(ph)>21){state='dealer';render();setTimeout(settle,350)}else dealerPlay()}
    else if(b.id==='rl'){chips=1000;store.set('bjchips',chips);msg='';render()}
    else if(b.parentNode.id==='bets'){bet=+b.dataset.v;store.set('bjbet',bet);sfx.tap();render()}});
  msg='Elige tu apuesta y reparte';render()}};

/* ===== Cinco dados ===== */
G.dice={name:'Cinco dados',d:'Tira, guarda y apunta: el clásico de dados',p:'1–2',ac:'sun',cat:'cartas',
  help:'Tienes tres tiradas por turno. Toca un dado para guardarlo entre tiradas. Después elige una casilla de la tabla para apuntar. Si en la parte de arriba sumas 63 o más, ganas 35 de premio.',
  rec:()=>{const b=store.get('dicebest',0);return b?'Récord '+b:''},
  mount(el){
  const CAT=[['u1','Unos'],['u2','Doses'],['u3','Treses'],['u4','Cuatros'],['u5','Cincos'],['u6','Seises'],['k3','Trío'],['k4','Póker'],['fh','Full'],['ss','Escalera corta'],['ls','Escalera larga'],['y','Cinco iguales'],['ch','Suerte']];
  let np=store.get('dicenp',1),P,cur,d,held,rolls,over,rolling=0;
  el.innerHTML=seg('np',[['1','Un jugador'],['2','Dos jugadores']],String(np))+`<div class="shell"><div class="dice" id="dc"></div><div class="bar" style="margin-top:12px"><button class="btn pri" id="rl">Tirar</button></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="ytab" id="yt"></div><div class="bar"><button class="btn" id="nw">Nueva partida</button></div>`;
  const score=(k,v)=>{const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);const sum=v.reduce((a,b)=>a+b,0),has=n=>c.some(x=>x>=n),st=s=>s.every(x=>c[x]);
    if(k[0]==='u')return c[+k[1]]*+k[1];return{k3:has(3)?sum:0,k4:has(4)?sum:0,fh:c.includes(3)&&c.includes(2)?25:0,ss:st([1,2,3,4])||st([2,3,4,5])||st([3,4,5,6])?30:0,ls:st([1,2,3,4,5])||st([2,3,4,5,6])?40:0,y:has(5)?50:0,ch:sum}[k]};
  const upper=p=>['u1','u2','u3','u4','u5','u6'].reduce((a,k)=>a+(p[k]||0),0),total=p=>Object.values(p).reduce((a,b)=>a+b,0)+(upper(p)>=63?35:0);
  const newGame=()=>{P=Array.from({length:np},()=>({}));cur=0;over=false;turn()};
  const turn=()=>{d=[1,1,1,1,1];held=[0,0,0,0,0];rolls=0;draw()};
  const pip={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const draw=()=>{$(el,'#dc').innerHTML=d.map((v,i)=>`<button class="die${held[i]?' held':''}${rolling&&!held[i]?' roll':''}" data-i="${i}" aria-label="Dado ${v}${held[i]?', guardado':''}" ${rolls?'':'disabled'}>${[...Array(9)].map((_,k)=>`<i style="${pip[v].includes(k)?'':'visibility:hidden'}"></i>`).join('')}</button>`).join('');
    $(el,'#rl').disabled=over||rolls>=3;$(el,'#rl').textContent=rolls?`Tirar (${3-rolls})`:'Tirar';
    $(el,'#st').textContent=over?(np===1?`Fin: ${total(P[0])} puntos`:total(P[0])===total(P[1])?'¡Empate!':`¡Gana ${A.P(total(P[0])>total(P[1])?1:2)}!`):(np>1?`${A.P(cur+1)}: `:'')+(rolls?'Guarda dados o elige casilla':'Pulsa «Tirar»');
    $(el,'#yt').innerHTML=`<div class="yr yh"><span></span>${P.map((_,i)=>`<b class="${i===cur&&!over?'on':''}">${np>1?'J'+(i+1):'Puntos'}</b>`).join('')}</div>`+CAT.map(([k,n],ix)=>`${ix===6?`<div class="yr ys"><span>Premio (63+)</span>${P.map(p=>`<b>${upper(p)>=63?35:upper(p)+'/63'}</b>`).join('')}</div>`:''}<div class="yr"><span>${n}</span>${P.map((p,i)=>{const done=p[k]!=null,can=!over&&i===cur&&rolls&&!done;return `<button data-k="${k}" class="${done?'dn':can?'pv':''}" ${can?'':'disabled'}>${done?p[k]:can?score(k,d):''}</button>`}).join('')}</div>`).join('')+
      `<div class="yr yt"><span>Total</span>${P.map(p=>`<b>${total(p)}</b>`).join('')}</div>`};
  $(el,'#rl').onclick=()=>{if(rolls>=3||over)return;rolls++;rolling=1;sfx.move();let n=0;const it=setInterval(()=>{d=d.map((v,i)=>held[i]?v:1+Math.random()*6|0);draw();if(++n>6){clearInterval(it);rolling=0;draw()}},55)};
  $(el,'#dc').onclick=e=>{const b=e.target.closest('button');if(!b||!rolls||over)return;held[+b.dataset.i]^=1;sfx.tap();draw()};
  $(el,'#yt').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||b.disabled)return;const k=b.dataset.k;P[cur][k]=score(k,d);sfx.pop();
    if(P.every(p=>Object.keys(p).length===13)){over=true;const best=Math.max(...P.map(total));if(np===1){const nr=record('dicebest',total(P[0]));win(nr?'¡Récord: '+total(P[0])+'!':'¡Partida terminada!')}else{const a=total(P[0]),b2=total(P[1]);if(a!==b2)A.duel(a>b2?1:2);win(a===b2?'¡Empate!':`¡Gana ${A.P(a>b2?1:2)}!`)}draw();return}
    cur=(cur+1)%np;turn()};
  $(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=+b.dataset.v;store.set('dicenp',np);segOn(el,'np',b.dataset.v);newGame()};
  $(el,'#nw').onclick=newGame;newGame()}};

/* ===== Sopa de letras ===== */
const TH={Viaje:'MALETA AVION PILOTO PUERTA BILLETE ASIENTO VENTANA HOTEL PASAPORTE ADUANA EQUIPAJE TERMINAL DESPEGUE NUBES VUELO AZAFATA',
  Comida:'ARROZ FIDEOS TORTILLA QUESO PAELLA GAZPACHO CHURROS KIMCHI SOPA POLLO MANZANA NARANJA PLATANO ACEITE TOMATE',
  Animales:'GATO PERRO TIGRE PANDA CABALLO DELFIN BALLENA CONEJO ZORRO LEON JIRAFA PINGUINO TORTUGA ARDILLA BUHO',
  Ciudad:'CALLE PLAZA MUSEO PARQUE TIENDA METRO PUENTE TORRE MERCADO TEMPLO PALACIO FAROLA TAXI BANCO'};
G.ws={name:'Sopa de letras',d:'Encuentra las palabras escondidas por temas',p:'1',ac:'jade',cat:'mente',
  help:'Toca la primera letra de una palabra y después la última (o arrastra de una a otra). Las palabras pueden ir en horizontal, vertical o diagonal, y del revés.',
  rec:()=>{const n=store.get('wswins',0);return n?n+' completadas':''},
  mount(el){
  const N=10,D=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]],FILL='AAAAAEEEEEIIIOOOOUUSSSRRRNNNLLLTTCCDDMMPPBGVFHJQZYÑ';
  let theme,g,words,found,start=-1,cells;
  el.innerHTML=`<div id="thw"></div><div class="shell"><div class="ws" id="wg"></div></div><div class="status" id="st" aria-live="polite"></div><div class="wl" id="wl"></div><div class="bar"><button class="btn pri" id="nw">Otra sopa</button></div>`;
  const make=()=>{theme=Object.keys(TH)[Math.random()*4|0];for(;;){g=Array(N*N).fill('');cells={};const pool=shuf(TH[theme].split(' ').map(norm).filter(w=>w.length<=N)).slice(0,8).sort((a,b)=>b.length-a.length);let ok=true;words=[];
    for(const w of pool){let placed=false;for(let t=0;t<300&&!placed;t++){const[dr,dc]=D[Math.random()*8|0],r=Math.random()*N|0,c=Math.random()*N|0,L=[...w],idx=[];
        for(let k=0;k<L.length;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=N||cc<0||cc>=N||(g[rr*N+cc]&&g[rr*N+cc]!==L[k])){idx.length=0;break}idx.push(rr*N+cc)}
        if(idx.length===L.length){idx.forEach((x,k)=>g[x]=L[k]);words.push(w);cells[w]=idx;placed=true}}if(!placed){ok=false;break}}
    if(ok)break}g=g.map(x=>x||FILL[Math.random()*FILL.length|0]);found={};start=-1;draw()};
  const draw=()=>{const owner={};Object.keys(found).forEach((w,i)=>cells[w].forEach(x=>owner[x]=found[w]));
    $(el,'#thw').innerHTML=`<p class="theme">Tema: <b>${theme}</b></p>`;
    $(el,'#wg').innerHTML=g.map((ch,i)=>`<button data-i="${i}" class="${owner[i]!=null?'f'+owner[i]:''}${i===start?' sel':''}">${ch}</button>`).join('');
    $(el,'#wl').innerHTML=words.map(w=>`<span class="${found[w]!=null?'got f'+found[w]:''}">${w}</span>`).join('');
    $(el,'#st').textContent=Object.keys(found).length===words.length?'¡Sopa completada!':`Encontradas ${Object.keys(found).length} de ${words.length}`};
  const tryPair=(a,b)=>{const ar=a/N|0,ac=a%N,br=b/N|0,bc=b%N,dr=Math.sign(br-ar),dc=Math.sign(bc-ac),len=Math.max(Math.abs(br-ar),Math.abs(bc-ac))+1;
    if(!(ar===br||ac===bc||Math.abs(br-ar)===Math.abs(bc-ac)))return false;const idx=[];for(let k=0;k<len;k++)idx.push((ar+dr*k)*N+ac+dc*k);
    const str=idx.map(x=>g[x]).join(''),rev=[...str].reverse().join('');const w=words.find(w=>found[w]==null&&(w===str||w===rev)&&(cells[w].join()===idx.join()||cells[w].slice().reverse().join()===idx.join()));
    if(!w)return false;found[w]=Object.keys(found).length%6;sfx.good();if(Object.keys(found).length===words.length){store.set('wswins',store.get('wswins',0)+1);setTimeout(()=>win('¡Sopa completada!'),200)}return true};
  const wg=$(el,'#wg');let downI=-1;
  wg.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;downI=+b.dataset.i;wg.releasePointerCapture&&wg.releasePointerCapture(e.pointerId)});
  wg.addEventListener('pointerup',e=>{const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest&&t.closest('#wg button');if(!b||downI<0)return;const i=+b.dataset.i;
    if(i!==downI){start=-1;if(!tryPair(downI,i)){sfx.bad()}draw()}else{if(start<0){start=i;sfx.tap()}else if(start===i)start=-1;else{if(!tryPair(start,i))sfx.bad();start=-1}draw()}downI=-1});
  wg.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  $(el,'#nw').onclick=make;make()}};

/* ===== Nonograma ===== */
G.nono={name:'Nonograma',d:'Pinta la cuadrícula siguiendo las pistas numéricas',p:'1',ac:'sky',cat:'puzles',
  help:'Los números indican cuántas casillas seguidas hay que pintar en cada fila y columna, en ese orden y separadas por al menos un hueco. Usa el modo X para marcar las que sabes que van vacías. Puedes arrastrar para pintar varias.',
  rec:()=>{const n=store.get('ngwins',0);return n?n+' resueltos':''},
  mount(el){
  let n=+store.get('ngn',8),sol,m,mode='fill',done,paint=null;
  el.innerHTML=seg('n',[['5','5 × 5'],['8','8 × 8'],['10','10 × 10']],String(n))+`<div class="shell"><div class="ng" id="ng"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="md"></button><button class="btn" id="cl">Borrar todo</button><button class="btn pri" id="nw">Nuevo</button></div>`;
  const runs=a=>{const r=[];let k=0;a.forEach(v=>{if(v)k++;else if(k){r.push(k);k=0}});if(k)r.push(k);return r.length?r:[0]};
  const row=(a,i)=>a.slice(i*n,i*n+n),colm=(a,j)=>Array.from({length:n},(_,i)=>a[i*n+j]);
  const make=()=>{do{sol=Array.from({length:n*n},()=>Math.random()<.58?1:0)}while(sol.every(v=>v));m=Array(n*n).fill(0);done=false;draw()};
  const okRow=i=>runs(row(m.map(v=>v===1),i)).join()===runs(row(sol,i)).join(),okCol=j=>runs(colm(m.map(v=>v===1),j)).join()===runs(colm(sol,j)).join();
  const draw=()=>{const g=$(el,'#ng');g.style.gridTemplateColumns=`auto repeat(${n},minmax(0,1fr))`;let h='<i></i>';
    for(let j=0;j<n;j++)h+=`<div class="cc${okCol(j)?' ok':''}">${runs(colm(sol,j)).map(x=>`<span>${x}</span>`).join('')}</div>`;
    for(let i=0;i<n;i++){h+=`<div class="rc${okRow(i)?' ok':''}">${runs(row(sol,i)).map(x=>`<span>${x}</span>`).join('')}</div>`;for(let j=0;j<n;j++){const k=i*n+j;h+=`<button data-k="${k}" class="${m[k]===1?'on':m[k]===2?'x':''}${j%5===4&&j<n-1?' br':''}${i%5===4&&i<n-1?' bb':''}" aria-label="Fila ${i+1}, columna ${j+1}"></button>`}}
    g.innerHTML=h;$(el,'#md').textContent=mode==='fill'?'Modo: pintar':'Modo: marcar X';$(el,'#md').classList.toggle('pri',mode==='x');
    $(el,'#st').textContent=done?'¡Nonograma resuelto!':'Las pistas se apagan cuando la fila o columna está bien'};
  const check=()=>{let ok=true;for(let i=0;i<n;i++)if(!okRow(i)||!okCol(i)){ok=false;break}if(ok&&!done){done=true;store.set('ngwins',store.get('ngwins',0)+1);win('¡Nonograma resuelto!')}};
  const apply=k=>{if(done||m[k]===paint)return;m[k]=paint;const b=$(el,`#ng [data-k="${k}"]`);if(b){b.classList.toggle('on',paint===1);b.classList.toggle('x',paint===2)}sfx.tap()};
  const ng=$(el,'#ng');
  ng.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||done)return;e.preventDefault();ng.releasePointerCapture&&ng.releasePointerCapture(e.pointerId);const k=+b.dataset.k,want=mode==='fill'?1:2;paint=m[k]===want?0:want;apply(k)});
  ng.addEventListener('pointermove',e=>{if(paint==null)return;const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest&&t.closest('#ng button');if(b)apply(+b.dataset.k)});
  const end=()=>{if(paint==null)return;paint=null;draw();check()};addEventListener('pointerup',end);addEventListener('pointercancel',end);
  ng.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  $(el,'#md').onclick=()=>{mode=mode==='fill'?'x':'fill';sfx.tap();draw()};$(el,'#cl').onclick=()=>{m.fill(0);done=false;draw()};$(el,'#nw').onclick=make;
  $(el,'[data-seg=n]').onclick=e=>{const b=e.target.closest('button');if(!b)return;n=+b.dataset.v;store.set('ngn',n);segOn(el,'n',b.dataset.v);make()};
  make();return()=>{removeEventListener('pointerup',end);removeEventListener('pointercancel',end)}}};

/* ===== Inunda ===== */
G.flood={name:'Inunda',d:'Pinta todo el tablero de un color',p:'1',ac:'rose',cat:'puzles',
  help:'Empiezas en la esquina de arriba a la izquierda. Cada color que eliges inunda tu zona y absorbe las casillas vecinas de ese color. Llena todo el tablero antes de agotar los movimientos.',
  rec:()=>{const n=store.get('flwins2',0);return n?n+' ganadas':''},
  mount(el){
  const PC=['red','sky','sun','jade','lilac','rose'],CF={facil:[10,20],normal:[12,22],dificil:[14,25]};let lv=store.get('fllv','normal'),N,L,b,moves,done;
  el.innerHTML=head('',chip('mv','Movimientos','0/0'))+seg('lv',[['facil','Fácil'],['normal','Normal'],['dificil','Difícil']],lv)+`<div class="shell"><div class="fdg" id="fg"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="pal" id="pl">${PC.map((c,i)=>`<button data-c="${i}" style="background:var(--${c})" aria-label="Color ${i+1}"></button>`).join('')}</div><div class="bar"><button class="btn pri" id="nw">Nuevo tablero</button></div>`;
  const make=()=>{[N,L]=CF[lv];b=Array.from({length:N*N},()=>Math.random()*6|0);moves=0;done=false;draw()};
  const region=()=>{const c=b[0],seen=new Set([0]),q=[0];while(q.length){const k=q.pop(),r=k/N|0,cc=k%N;for(const[a,d]of[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]]){if(a<0||a>=N||d<0||d>=N)continue;const j=a*N+d;if(!seen.has(j)&&b[j]===c){seen.add(j);q.push(j)}}}return seen};
  const draw=()=>{const g=$(el,'#fg');g.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr))`;g.innerHTML=b.map(c=>`<i style="background:var(--${PC[c]})"></i>`).join('');
    $(el,'#mv').textContent=`${moves}/${L}`;const sz=region().size;$(el,'#st').textContent=done?(sz===N*N?`¡Conseguido en ${moves} movimientos!`:'Sin movimientos. Prueba otra vez.'):`Tu zona ocupa ${Math.round(sz/N/N*100)} %`};
  $(el,'#pl').onclick=e=>{const x=e.target.closest('button');if(!x||done)return;const c=+x.dataset.c;if(c===b[0])return;region().forEach(k=>b[k]=c);moves++;sfx.pop();
    if(region().size===N*N){done=true;store.set('flwins2',store.get('flwins2',0)+1);win('¡Tablero inundado!')}else if(moves>=L){done=true;sfx.lose()}draw()};
  $(el,'[data-seg=lv]').onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('fllv',lv);segOn(el,'lv',lv);make()};
  $(el,'#nw').onclick=make;make()}};

/* ===== Cinco en raya ===== */
G.gomoku={name:'Cinco en raya',d:'Alinea cinco piedras antes que el rival',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Por turnos, coloca una piedra en una intersección: el primer toque la marca y el segundo la confirma, así no se escapa el dedo. Gana quien consiga cinco seguidas en horizontal, vertical o diagonal. Contra la máquina juegas con negras y empiezas tú.',
  rec:()=>{const n=store.get('gkwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=13,DR=[[0,1],[1,0],[1,1],[1,-1]];let mode=store.get('gkmode','cpu'),b,turn,over,lastK,winLine,timer,ghost=-1,hist=[];
  el.innerHTML=seg('mode',MODE,mode)+`<div id="lvw"></div>`+`<div class="shell"><div class="gk" id="gb" style="grid-template-columns:repeat(${N},minmax(0,1fr))"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const at=(r,c)=>r>=0&&r<N&&c>=0&&c<N?b[r*N+c]:-1;
  const line=(k,p)=>{const r=k/N|0,c=k%N;for(const[dr,dc]of DR){const cells=[k];for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(at(rr,cc)===p){cells.push(rr*N+cc);rr+=dr*s;cc+=dc*s}}if(cells.length>=5)return cells}return null};
  const val=(k,p)=>{const r=k/N|0,c=k%N;let t=0;for(const[dr,dc]of DR){let n=1,open=0;for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(at(rr,cc)===p){n++;rr+=dr*s;cc+=dc*s}if(at(rr,cc)===0)open++}
      t+=n>=5?1e6:n===4?(open===2?1e5:open?1e4:0):n===3?(open===2?5e3:open?400:0):n===2?(open===2?200:open?40:0):open===2?10:1}return t};
let lv=store.get('gklv','2');const lvUI=()=>{const w=$(el,'#lvw');w.innerHTML=mode==='cpu'?seg('lv',[['1','Fácil'],['2','Normal'],['3','Difícil']],lv):'';const s2=w.querySelector('[data-seg=lv]');if(s2)s2.onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('gklv',lv);segOn(el,'lv',lv);sfx.tap()}};  const cpu=()=>{let bk=-1,bv=-1;const has=b.some(Boolean);for(let k=0;k<N*N;k++){if(b[k])continue;const r=k/N|0,c=k%N;let near=!has&&k===(N*N>>1);
      if(has)for(let dr=-2;dr<=2&&!near;dr++)for(let dc=-2;dc<=2;dc++)if(at(r+dr,c+dc)>0){near=true;break}if(!near)continue;
      const v=val(k,2)*(lv==='3'?1.1:1.05)+val(k,1)*(lv==='1'?.45:lv==='3'?1.15:1)+Math.random()*(lv==='1'?60:lv==='3'?1:3);if(v>bv){bv=v;bk=k}}if(bk<0)bk=N*N>>1;play(bk)};
  const nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):(p===1?A.P(1,'Negras'):A.P(2,'Blancas'));
  const newGame=()=>{clearTimeout(timer);b=Array(N*N).fill(0);turn=1;over=false;lastK=-1;winLine=null;ghost=-1;hist=[];draw()};
  const play=k=>{if(over||b[k])return;hist.push(k);ghost=-1;b[k]=turn;lastK=k;sfx.tap();const w=line(k,turn);
    if(w){over=true;winLine=w;if(mode==='cpu'&&turn===1)store.set('gkwins',store.get('gkwins',0)+1);(mode==='2p'&&A.duel(turn)),result(mode,turn===1||mode==='2p',mode==='cpu'?(turn===1?'¡Cinco en raya!':'Gana la máquina'):`¡Ganan las ${turn===1?'negras':'blancas'}!`)}
    else if(!b.includes(0))over=true;else turn=3-turn;draw();if(!over&&mode==='cpu'&&turn===2){clearTimeout(timer);timer=setTimeout(cpu,300)}};
  const draw=()=>{store.set('sv_gk',over?null:{b,turn,hist,mode});const wl=new Set(winLine||[]);$(el,'#gb').innerHTML=b.map((p,k)=>{const r=k/N|0,c=k%N;return `<button data-k="${k}" class="${r===0?'t ':''}${r===N-1?'b ':''}${c===0?'l ':''}${c===N-1?'r ':''}${wl.has(k)?'w':''}" aria-label="Fila ${r+1}, columna ${c+1}">${p?`<i class="st s${p}${k===lastK?' lm':''}"></i>`:k===ghost?`<i class="st s${turn} gh"></i>`:''}</button>`}).join('');
    $(el,'#st').textContent=over?(winLine?`${nm(turn)} ${mode==='cpu'&&turn===1?'ganas':'gana'}`:'Empate'):mode==='cpu'&&turn===2?'La máquina piensa…':ghost>=0?'Toca otra vez para confirmar':`Turno: ${nm(turn)}`;$(el,'#un').disabled=!hist.length};
  $(el,'#gb').onclick=e=>{const x=e.target.closest('button');if(!x||over||(mode==='cpu'&&turn===2))return;const k=+x.dataset.k;if(b[k])return;if(ghost===k)play(k);else{ghost=k;sfx.tap();draw()}};
  $(el,'#un').onclick=()=>{if(!hist.length)return;clearTimeout(timer);let n=mode==='cpu'?(turn===1?2:1):1;if(over)n=mode==='cpu'&&b[hist[hist.length-1]]===2?2:1;while(n--&&hist.length){const k=hist.pop();turn=b[k];b[k]=0}if(mode==='cpu')turn=1;over=false;winLine=null;ghost=-1;lastK=hist.length?hist[hist.length-1]:-1;sfx.tap();draw()};
  $(el,'#nw').onclick=newGame;$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('gkmode',mode);segOn(el,'mode',mode);lvUI();newGame()};
  lvUI();(()=>{const v=store.get('sv_gk',null);if(v&&v.b&&v.mode===mode&&v.hist&&v.hist.length){b=v.b;turn=v.turn;hist=v.hist;over=false;winLine=null;ghost=-1;lastK=hist[hist.length-1];draw();toast('Partida recuperada');if(mode==='cpu'&&turn===2)timer=setTimeout(cpu,500)}else newGame()})();return()=>clearTimeout(timer)}};

/* ===== Mancala ===== */
G.mancala={name:'Mancala',d:'Siembra semillas y captura las del rival',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Toca uno de tus hoyos (la fila de abajo): sus semillas se reparten de una en una hacia la derecha, pasan por tu almacén (la barra de abajo) y siguen por la fila de arriba hacia la izquierda. Si la última cae en tu almacén, repites. Si cae en un hoyo tuyo vacío, capturas las semillas del hoyo de enfrente. Gana quien tenga más semillas al final.',
  rec:()=>{const n=store.get('mcwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('mcmode','cpu'),b,side,over,timer,lastSet=new Set();
  el.innerHTML=seg('mode',MODE,mode)+`<div id="lvw"></div>`+`<div class="shell"><div class="mc" id="mb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const store_=s=>s?13:6,pits=s=>s?[7,8,9,10,11,12]:[0,1,2,3,4,5];
  const sow=(bd,s,i)=>{const B=bd.slice();let n=B[i];B[i]=0;let p=i;const path=[];while(n){p=(p+1)%14;if(p===store_(1-s))continue;B[p]++;n--;path.push(p)}
    let again=p===store_(s);if(!again&&pits(s).includes(p)&&B[p]===1&&B[12-p]>0){B[store_(s)]+=B[p]+B[12-p];B[p]=0;B[12-p]=0}
    let end=false;if(pits(0).every(k=>!B[k])||pits(1).every(k=>!B[k])){for(const s2 of[0,1])pits(s2).forEach(k=>{B[store_(s2)]+=B[k];B[k]=0});end=true;again=false}return{B,again,end,path}};
  const mm=(bd,s,d,a,bt)=>{const ms=pits(s).filter(k=>bd[k]);if(!d||!ms.length)return bd[13]-bd[6];
    let best=s?-1e9:1e9;for(const k of ms){const r=sow(bd,s,k),ns=r.end?s:r.again?s:1-s,v=r.end?(r.B[13]-r.B[6])*100:mm(r.B,ns,d-1,a,bt);
      if(s){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);bt=Math.min(bt,v)}if(a>=bt)break}return best};
  let lv=store.get('mclv','2');const lvUI=()=>{const w=$(el,'#lvw');w.innerHTML=mode==='cpu'?seg('lv',[['1','Fácil'],['2','Normal'],['3','Difícil']],lv):'';const s2=w.querySelector('[data-seg=lv]');if(s2)s2.onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('mclv',lv);segOn(el,'lv',lv);sfx.tap()}};const nm=s=>mode==='cpu'?(s?'La máquina':'Tú'):(s?A.P(2,'Arriba'):A.P(1,'Abajo'));
  const newGame=()=>{clearTimeout(timer);b=Array(14).fill(4);b[6]=b[13]=0;side=0;over=false;lastSet=new Set();draw()};
  const play=k=>{if(over||!b[k]||!pits(side).includes(k))return;const r=sow(b,side,k);b=r.B;lastSet=new Set(r.path);sfx.move();
    if(r.end){over=true;draw();const d=b[6]-b[13];if(!d){toast('Empate');return}if(mode==='cpu'&&d>0)store.set('mcwins',store.get('mcwins',0)+1);(mode==='2p'&&A.duel(d>0?1:2)),result(mode,d>0||mode==='2p',mode==='cpu'?(d>0?'¡Ganas!':'Gana la máquina'):`¡Gana ${nm(d>0?0:1)}!`);return}
    if(r.again){sfx.good();toast((mode==='cpu'&&side?'La máquina':'')+(mode==='cpu'&&side?' repite':'¡Repites turno!'))}else side=1-side;draw();
    if(mode==='cpu'&&side===1){clearTimeout(timer);timer=setTimeout(()=>{const ms=pits(1).filter(k=>b[k]);let bk=ms[0],bv=-1e9;for(const k of ms){const r2=sow(b,1,k),v=r2.end?(r2.B[13]-r2.B[6])*100:mm(r2.B,r2.again?1:0,lv==='1'?1:lv==='2'?4:8,-1e9,1e9)+Math.random()*(lv==='1'?4:.3);if(v>bv){bv=v;bk=k}}play(bk)},650)}};
  const pit=k=>{const mine=pits(side).includes(k)&&!over&&!(mode==='cpu'&&side===1)&&b[k];return `<button data-k="${k}" class="pit${mine?' can':''}${lastSet.has(k)?' hl':''}" ${mine?'':'tabindex="-1"'} aria-label="${b[k]} semillas"><span class="sd">${'<i></i>'.repeat(Math.min(b[k],12))}</span><b>${b[k]}</b></button>`};
  const draw=()=>{$(el,'#mb').innerHTML=`<div class="store s1${lastSet.has(13)?' hl':''}"><b>${b[13]}</b><span>${mode==='cpu'?'Máquina':A.P(2,'Arriba')}</span></div>${[12,11,10,9,8,7].map(pit).join('')}<div class="store s0${lastSet.has(6)?' hl':''}"><b>${b[6]}</b><span>${mode==='cpu'?'Tú':A.P(1,'Abajo')}</span></div>${[0,1,2,3,4,5].map(pit).join('')}`;
    $(el,'#st').textContent=over?(b[6]===b[13]?'Empate':`${nm(b[6]>b[13]?0:1)} ${mode==='cpu'&&b[6]>b[13]?'ganas':'gana'} ${Math.max(b[6],b[13])} a ${Math.min(b[6],b[13])}`):mode==='cpu'&&side===1?'La máquina piensa…':`Turno: ${nm(side)}`};
  $(el,'#mb').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&side===1))return;play(+x.dataset.k)};
  $(el,'#nw').onclick=newGame;$(el,'[data-seg=mode]').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('mcmode',mode);segOn(el,'mode',mode);lvUI();newGame()};
  lvUI();newGame();return()=>clearTimeout(timer)}};
})();
