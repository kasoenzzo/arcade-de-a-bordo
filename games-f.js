/* Cuarta tanda: joyas, burbujas, mahjong, spider, laberinto y minigolf */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,col,stage,sfx,win,toast,record,I,G}=A;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ===== Joyas ===== */
G.gems={name:'Joyas',d:'Junta tres o más iguales en 30 movimientos',p:'1',ac:'rose',cat:'puzles',
  help:'Desliza una joya hacia una vecina (o tócalas una tras otra) para intercambiarlas. Solo vale si forma una línea de tres o más iguales. Las cadenas suman más. Tienes 30 movimientos.',
  rec:()=>{const b=store.get('gemsbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const N=8,T=6,SV=['<circle cx="50" cy="50" r="38" fill="#ff5b3a"/><circle cx="38" cy="36" r="12" fill="#fff" opacity=".45"/>',
    '<path d="M50 8 92 50 50 92 8 50z" fill="#5b9dff"/><path d="M50 8 70 50 50 50 30 50z" fill="#fff" opacity=".35"/>',
    '<rect x="14" y="14" width="72" height="72" rx="16" fill="#ffc53d"/><rect x="24" y="22" width="30" height="14" rx="7" fill="#fff" opacity=".5"/>',
    '<path d="M50 10 92 86H8z" fill="#2cc4a0"/><path d="M50 10 62 50 38 50z" fill="#fff" opacity=".35"/>',
    '<path d="M50 6 89 28v44L50 94 11 72V28z" fill="#a58bff"/><path d="M50 6 89 28 50 40 11 28z" fill="#fff" opacity=".3"/>',
    '<path d="M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z" fill="#ff7aa8"/><circle cx="44" cy="36" r="7" fill="#fff" opacity=".5"/>'];
  let g,uid=0,score,moves,busy=false,sel=null,best=store.get('gemsbest',0),combo=0,over=false;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('mv','Movimientos',30)+chip('bs','Récord',fmt(best)))+`<div class="shell"><div class="gm" id="gb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const gb=$(el,'#gb'),els={};
  const mk=t=>({id:++uid,t});
  const matches=()=>{const m=new Set();for(let r=0;r<N;r++)for(let c=0;c<N-2;c++){const t=g[r][c].t;if(g[r][c+1].t===t&&g[r][c+2].t===t){let k=c;while(k<N&&g[r][k].t===t){m.add(r*N+k);k++}}}
    for(let c=0;c<N;c++)for(let r=0;r<N-2;r++){const t=g[r][c].t;if(g[r+1][c].t===t&&g[r+2][c].t===t){let k=r;while(k<N&&g[k][c].t===t){m.add(k*N+c);k++}}}return m};
  const hasMove=()=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=N||c2>=N)continue;[g[r][c],g[r2][c2]]=[g[r2][c2],g[r][c]];const ok=matches().size>0;[g[r][c],g[r2][c2]]=[g[r2][c2],g[r][c]];if(ok)return true}return false};
  const fresh=()=>{do{g=Array.from({length:N},()=>Array.from({length:N},()=>mk(Math.random()*T|0)));let m;while((m=matches()).size)m.forEach(k=>g[k/N|0][k%N].t=Math.random()*T|0)}while(!hasMove())};
  const place=(e,r,c,instant)=>{if(instant)e.style.transition='none';e.style.transform=`translate(${c*100}%,${r*100}%)`;if(instant){void e.offsetWidth;e.style.transition=''}};
  const render=(spawnFrom)=>{const live=new Set();for(let r=0;r<N;r++)for(let c=0;c<N;c++){const gm=g[r][c];live.add(gm.id);let e=els[gm.id];
      if(!e){e=document.createElement('button');e.className='gem';e.innerHTML=`<svg viewBox="0 0 100 100">${SV[gm.t]}</svg>`;gb.appendChild(e);els[gm.id]=e;place(e,spawnFrom?spawnFrom[gm.id]??-1:r,c,true)}
      e.dataset.r=r;e.dataset.c=c;e.classList.toggle('sel',!!sel&&sel[0]===r&&sel[1]===c);place(e,r,c)}
    Object.keys(els).forEach(id=>{if(!live.has(+id)){els[id].remove();delete els[id]}})};
  const ui=m=>{$(el,'#sc').textContent=fmt(score);$(el,'#mv').textContent=moves;$(el,'#bs').textContent=fmt(best);if(m!=null)$(el,'#st').textContent=m};
  const resolve=async()=>{combo=0;for(;;){const m=matches();if(!m.size)break;combo++;score+=m.size*10*combo;combo>1?sfx.good():sfx.pop();
      m.forEach(k=>{const e=els[g[k/N|0][k%N].id];if(e)e.classList.add('pop')});ui(combo>1?`¡Cadena ×${combo}!`:'');await sleep(230);
      const from={};for(let c=0;c<N;c++){const keep=[];for(let r=N-1;r>=0;r--)if(!m.has(r*N+c))keep.push(g[r][c]);let r=N-1;keep.forEach(x=>{g[r--][c]=x});let k=-1;while(r>=0){const n=mk(Math.random()*T|0);from[n.id]=k--;g[r--][c]=n}}
      m.forEach(k=>{});render(from);await sleep(300)}
    if(!hasMove()){toast('Sin jugadas: mezclando');fresh();render();await sleep(300)}};
  const swap=async(a,b)=>{if(busy||over)return;busy=true;sel=null;const[r1,c1]=a,[r2,c2]=b;[g[r1][c1],g[r2][c2]]=[g[r2][c2],g[r1][c1]];render();sfx.move();await sleep(220);
    if(!matches().size){[g[r1][c1],g[r2][c2]]=[g[r2][c2],g[r1][c1]];render();sfx.bad();await sleep(220);busy=false;return}
    moves--;await resolve();ui();if(moves<=0){over=true;if(score>best){best=score;store.set('gemsbest',best);win('¡Nuevo récord: '+fmt(score)+'!')}else{sfx.lose();toast('Fin: '+fmt(score)+' puntos')}ui(`Fin de partida: ${fmt(score)} puntos`)}busy=false};
  let p0=null;
  gb.addEventListener('pointerdown',e=>{const t=e.target.closest('.gem');if(!t||busy||over)return;e.preventDefault();p0={x:e.clientX,y:e.clientY,r:+t.dataset.r,c:+t.dataset.c,done:false}});
  gb.addEventListener('pointermove',e=>{if(!p0||p0.done)return;const dx=e.clientX-p0.x,dy=e.clientY-p0.y;if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;p0.done=true;
    const[dr,dc]=Math.abs(dx)>Math.abs(dy)?[0,Math.sign(dx)]:[Math.sign(dy),0],r2=p0.r+dr,c2=p0.c+dc;if(r2>=0&&r2<N&&c2>=0&&c2<N)swap([p0.r,p0.c],[r2,c2])});
  gb.addEventListener('pointerup',()=>{if(!p0)return;if(!p0.done){const a=[p0.r,p0.c];if(sel&&Math.abs(sel[0]-a[0])+Math.abs(sel[1]-a[1])===1)swap(sel,a);else{sel=sel&&sel[0]===a[0]&&sel[1]===a[1]?null:a;sfx.tap();render()}}p0=null});
  gb.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  const start=()=>{score=0;moves=30;over=false;busy=false;sel=null;Object.values(els).forEach(e=>e.remove());Object.keys(els).forEach(k=>delete els[k]);fresh();
    const from={};g.forEach((row,r)=>row.forEach(x=>from[x.id]=r-N));render(from);ui('Desliza una joya para cambiarla de sitio')};
  $(el,'#nw').onclick=start;start()}};

/* ===== Burbujas ===== */
G.bub={name:'Burbujas',d:'Apunta, dispara y revienta grupos de colores',p:'1',ac:'sky',cat:'arcade',
  help:'Arrastra el dedo para apuntar y suelta para disparar. Junta tres o más del mismo color para reventarlas; las que se quedan colgando caen. Cada pocos disparos sin acertar baja una fila nueva.',
  rec:()=>{const b=store.get('bubbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const W=300,H=440,R=12.5,RH=21.6,COLS=12,SY=410,LOSE=340,CL=['red','sky','sun','jade','lilac'].map(col);
  let best=store.get('bubbest',0),grid,par,shot,cur,nxt,aim,score,miss,state,raf,last=0,fall=[],pops=[],shown='',level=1;
  el.innerHTML=head('',chip('sc','Puntos',0)+chip('bs','Récord',fmt(best)))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const odd=r=>(r+par)%2===1,ncols=r=>odd(r)?COLS-1:COLS;
  const pos=(r,c)=>[R+c*2*R+(odd(r)?R:0),R+r*RH];
  const nb=(r,c)=>(odd(r)?[[r-1,c],[r-1,c+1],[r,c-1],[r,c+1],[r+1,c],[r+1,c+1]]:[[r-1,c-1],[r-1,c],[r,c-1],[r,c+1],[r+1,c-1],[r+1,c]]).filter(([a,b])=>a>=0&&b>=0&&b<ncols(a));
  const at=(r,c)=>grid[r]&&grid[r][c]!=null?grid[r][c]:null;
  const present=()=>{const s=new Set();grid.forEach(row=>row.forEach(v=>{if(v!=null)s.add(v)}));return[...s]};
  const pick=()=>{const p=present();return p.length?p[Math.random()*p.length|0]:Math.random()*5|0};
  const reset=()=>{par=0;grid=[];for(let r=0;r<6;r++)grid.push(Array.from({length:ncols(r)},()=>Math.random()*Math.min(5,3+level)|0));cur=pick();nxt=pick();shot=null;aim=-Math.PI/2;score=0;miss=0;state='play';fall=[];pops=[];ui()};
  const ui=()=>{$(el,'#sc').textContent=fmt(score);$(el,'#bs').textContent=fmt(best);$(el,'#st').textContent=state==='over'?'Fin de partida. Toca para repetir.':state==='won'?'¡Tablero limpio!':`Disparos sin acertar: ${miss}/5`};
  const addRow=()=>{par^=1;grid.unshift(Array.from({length:ncols(0)},()=>pick()));grid.forEach((row,r)=>{const n=ncols(r);while(row.length<n)row.push(null);row.length=n})};
  const snap=(x,y)=>{let best2=null,bd=1e9;const rows=grid.length+1;for(let r=0;r<rows;r++){for(let c=0;c<ncols(r);c++){if(at(r,c)!=null)continue;const ok=r===0||nb(r,c).some(([a,b])=>at(a,b)!=null);if(!ok)continue;const[px,py]=pos(r,c),d=(px-x)**2+(py-y)**2;if(d<bd){bd=d;best2=[r,c]}}}return best2};
  const land=(x,y,col_)=>{const s=snap(x,y);if(!s)return;const[r,c]=s;while(grid.length<=r)grid.push(Array(ncols(grid.length)).fill(null));grid[r][c]=col_;
    const grp=[[r,c]],seen=new Set([r+','+c]);for(let i=0;i<grp.length;i++)for(const[a,b]of nb(...grp[i]))if(!seen.has(a+','+b)&&at(a,b)===col_){seen.add(a+','+b);grp.push([a,b])}
    if(grp.length>=3){grp.forEach(([a,b])=>{const[px,py]=pos(a,b);pops.push({x:px,y:py,c:grid[a][b],t:14});grid[a][b]=null});score+=grp.length*10;sfx.pop();
      const keep=new Set(),q=[];(grid[0]||[]).forEach((v,c2)=>{if(v!=null){keep.add('0,'+c2);q.push([0,c2])}});for(let i=0;i<q.length;i++)for(const[a,b]of nb(...q[i]))if(!keep.has(a+','+b)&&at(a,b)!=null){keep.add(a+','+b);q.push([a,b])}
      let dropped=0;grid.forEach((row,a)=>row.forEach((v,b)=>{if(v!=null&&!keep.has(a+','+b)){const[px,py]=pos(a,b);fall.push({x:px,y:py,vy:0,c:v});grid[a][b]=null;dropped++}}));if(dropped){score+=dropped*20;sfx.good()}miss=0}
    else{sfx.tap();miss++;if(miss>=5){miss=0;addRow()}}
    while(grid.length&&grid[grid.length-1].every(v=>v==null))grid.pop();
    if(!grid.length){state='won';level++;score+=500;win('¡Tablero limpio!');setTimeout(()=>{const s2=score;reset();score=s2;ui()},1200)}
    else if(pos(grid.length-1,0)[1]>LOSE){state='over';sfx.lose();if(score>best){best=score;store.set('bubbest',best);win('¡Nuevo récord: '+fmt(score)+'!')}}
    cur=nxt;nxt=pick();if(present().length&&!present().includes(cur))cur=pick();ui()};
  const step=dt=>{pops.forEach(p=>p.t-=dt);pops=pops.filter(p=>p.t>0);fall.forEach(f=>{f.vy+=.5*dt;f.y+=f.vy*dt});fall=fall.filter(f=>f.y<H+20);
    if(!shot)return;for(let k=0;k<4;k++){shot.x+=shot.vx*dt/4;shot.y+=shot.vy*dt/4;if(shot.x<R){shot.x=R;shot.vx*=-1}if(shot.x>W-R){shot.x=W-R;shot.vx*=-1}
      let hit=shot.y<=R;if(!hit)for(let r=0;r<grid.length&&!hit;r++)for(let c=0;c<ncols(r);c++){if(at(r,c)==null)continue;const[px,py]=pos(r,c);if((px-shot.x)**2+(py-shot.y)**2<(2*R-3)**2){hit=true;break}}
      if(hit){const s=shot;shot=null;land(s.x,s.y,s.c);return}}};
  const ball=(x,y,c,r_=R)=>{const g2=ctx.createRadialGradient(x-r_*.35,y-r_*.4,r_*.1,x,y,r_);g2.addColorStop(0,'#ffffffcc');g2.addColorStop(.25,CL[c]);g2.addColorStop(1,CL[c]);ctx.fillStyle=g2;ctx.beginPath();ctx.arc(x,y,r_-.8,0,7);ctx.fill()};
  const draw=()=>{const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#101632');bg.addColorStop(1,'#0b0c12');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#ff5b3a44';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(0,LOSE+R);ctx.lineTo(W,LOSE+R);ctx.stroke();ctx.setLineDash([]);
    grid.forEach((row,r)=>row.forEach((v,c)=>{if(v!=null){const[x,y]=pos(r,c);ball(x,y,v)}}));
    pops.forEach(p=>{ctx.globalAlpha=p.t/14;ctx.strokeStyle=CL[p.c];ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,R+(14-p.t)*1.2,0,7);ctx.stroke()});ctx.globalAlpha=1;
    fall.forEach(f=>ball(f.x,f.y,f.c));
    if(state==='play'&&!shot){let x=W/2,y=SY,vx=Math.cos(aim),vy=Math.sin(aim);ctx.fillStyle='#ffffff55';for(let i=0;i<34;i++){x+=vx*9;y+=vy*9;if(x<R||x>W-R){vx*=-1;x=clamp(x,R,W-R)}if(y<R)break;if(i%2===0){ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill()}}}
    ctx.fillStyle='#1a1d27';ctx.beginPath();ctx.arc(W/2,SY+8,26,Math.PI,0);ctx.fill();
    if(shot)ball(shot.x,shot.y,shot.c);else if(state==='play')ball(W/2,SY,cur);
    ball(W/2+48,SY+12,nxt,8);ctx.fillStyle='#959cb0';ctx.font='600 9px Jakarta,system-ui';ctx.textAlign='center';ctx.fillText('siguiente',W/2+48,SY+30);
    if(state==='over'){ctx.fillStyle='#0b0c12c0';ctx.fillRect(0,180,W,60);ctx.fillStyle='#fff';ctx.font='700 17px Unbounded,system-ui';ctx.fillText('Fin de partida',W/2,208);ctx.font='600 11px Jakarta,system-ui';ctx.fillText('Toca para jugar otra vez',W/2,226)}
    const t=score+'|'+state+'|'+miss;if(t!==shown){shown=t;ui()}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  const setAim=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;aim=clamp(Math.atan2(Math.min(y,SY-10)-SY,x-W/2),-Math.PI+.12,-.12)};
  let aiming=false;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='over'){level=1;reset();return}aiming=true;setAim(e)});
  cv.addEventListener('pointermove',e=>{if(aiming||e.pointerType==='mouse')setAim(e)});
  cv.addEventListener('pointerup',e=>{if(!aiming)return;aiming=false;if(state!=='play'||shot)return;setAim(e);shot={x:W/2,y:SY,vx:Math.cos(aim)*9,vy:Math.sin(aim)*9,c:cur};sfx.flap()});
  $(el,'#nw').onclick=()=>{level=1;reset()};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Mahjong ===== */
G.mahjong={name:'Mahjong',d:'Retira parejas de fichas libres de la pirámide',p:'1',ac:'jade',cat:'puzles',
  help:'Toca dos fichas iguales para retirarlas. Solo puedes usar fichas libres: sin otra ficha encima y con el lado izquierdo o el derecho despejado. La partida se genera siempre con solución.',
  rec:()=>{const n=store.get('mjwins',0);return n?n+' ganadas':''},
  mount(el){
  const SYM=[];['#ff5b3a','#5b9dff','#2cc4a0'].forEach(c=>{for(let n=1;n<=6;n++)SYM.push([String(n),c])});SYM.push(['가','#ffc53d'],['나','#a58bff']);
  const POS=[];for(let r=0;r<6;r++)for(let c=0;c<8;c++)POS.push([0,r,c]);for(let r=1;r<5;r++)for(let c=1;c<7;c++)POS.push([1,r,c]);for(let r=2;r<4;r++)for(let c=2;c<6;c++)POS.push([2,r,c]);
  let t,sel=null,hist=[],left;
  el.innerHTML=head('',chip('lf','Fichas',0)+chip('wn','Ganadas',store.get('mjwins',0)))+`<div class="shell"><div class="mj" id="mj"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="hn">Pista</button><button class="btn" id="sh">Mezclar</button><button class="btn pri" id="nw">Nueva</button></div>`;
  const occ=(arr,l,r,c)=>arr.some(x=>x.on&&x.l===l&&x.r===r&&x.c===c);
  const free=(arr,x)=>x.on&&!occ(arr,x.l+1,x.r,x.c)&&(!occ(arr,x.l,x.r,x.c-1)||!occ(arr,x.l,x.r,x.c+1));
  const deal=()=>{for(let tries=0;tries<200;tries++){const arr=POS.map(([l,r,c])=>({l,r,c,on:true,s:-1}));const pairs=shuf(SYM.flatMap((_,i)=>[i,i]));let ok=true;
      for(const s of pairs){const fr=arr.filter(x=>free(arr,x));if(fr.length<2){ok=false;break}const a=fr.splice(Math.random()*fr.length|0,1)[0],b=fr[Math.random()*fr.length|0];a.s=s;b.s=s;a.on=false;b.on=false}
      if(ok){arr.forEach(x=>x.on=true);return arr}}return null};
  const moves=()=>{const fr=t.filter(x=>free(t,x));for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++)if(fr[i].s===fr[j].s)return[fr[i],fr[j]];return null};
  const fresh=()=>{t=deal();sel=null;hist=[];draw()};
  const draw=()=>{store.set('sv_mj',t&&t.some(x=>x.on)?{t}:null);const box=$(el,'#mj'),Wd=box.clientWidth||340,tw=Math.floor((Wd-14)/8.15),th=Math.round(tw*1.3);box.style.height=(6*th+16)+'px';
    box.innerHTML=t.map((x,i)=>x.on?`<button data-i="${i}" class="tl${free(t,x)?' fr':''}${sel===i?' sel':''}" style="left:${x.c*tw+8-x.l*4}px;top:${x.r*th+10-x.l*5}px;width:${tw}px;height:${th}px;z-index:${x.l*10+x.r}"><b style="color:${SYM[x.s][1]}">${SYM[x.s][0]}</b></button>`:'').join('');
    left=t.filter(x=>x.on).length;$(el,'#lf').textContent=left;$(el,'#wn').textContent=store.get('mjwins',0);$(el,'#un').disabled=!hist.length;
    $(el,'#st').textContent=!left?'¡Pirámide despejada!':moves()?'Las fichas libres brillan más':'No quedan parejas libres: pulsa «Mezclar»'};
  $(el,'#mj').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,x=t[i];if(!free(t,x)){b.classList.remove('no-go');void b.offsetWidth;b.classList.add('no-go');A.buzz(20);return}
    if(sel===null){sel=i;sfx.tap()}else if(sel===i){sel=null}else if(t[sel].s===x.s){hist.push([sel,i]);t[sel].on=false;x.on=false;sel=null;sfx.pop();if(!t.some(y=>y.on)){store.set('mjwins',store.get('mjwins',0)+1);win('¡Mahjong completado!')}}else{sel=i;sfx.tap()}draw()};
  $(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;h.forEach(i=>t[i].on=true);sel=null;draw()};
  $(el,'#hn').onclick=()=>{const m=moves();if(!m){toast('No hay parejas libres');return}const els_=[t.indexOf(m[0]),t.indexOf(m[1])].map(i=>$(el,`#mj [data-i="${i}"]`));els_.forEach(e=>{e.classList.add('hint');setTimeout(()=>e.classList.remove('hint'),1200)})};
  $(el,'#sh').onclick=()=>{const on=t.filter(x=>x.on),s=shuf(on.map(x=>x.s));on.forEach((x,i)=>x.s=s[i]);sel=null;sfx.move();draw()};
  $(el,'#nw').onclick=fresh;const ro=new ResizeObserver(()=>t&&draw());(()=>{const v=store.get('sv_mj',null);if(v&&v.t&&v.t.some(x=>x.on)){t=v.t;sel=null;hist=[];draw();toast('Partida recuperada')}else fresh()})();ro.observe($(el,'#mj'));return()=>ro.disconnect()}};

/* ===== Spider ===== */
const SU=['♠\uFE0E','♥\uFE0E','♦\uFE0E','♣\uFE0E'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],red=c=>c.s===1||c.s===2;
const cardHTML=(c,loc,style)=>!c.u?`<div class="cd dn" ${loc?`data-loc="${loc}"`:''} style="${style||''}"></div>`:`<div class="cd${red(c)?' r':''}" ${loc?`data-loc="${loc}"`:''} style="${style||''}">${RK[c.r]}<span class="s">${SU[c.s]}</span><span class="c">${SU[c.s]}</span></div>`;
G.spider={name:'Araña',d:'Ordena escaleras de Rey a As del mismo palo',p:'1',ac:'lilac',cat:'cartas',
  help:'Puedes poner cualquier carta sobre otra de valor superior, pero solo se mueven juntas las escaleras del mismo palo. Completa una escalera de Rey a As y se retira sola. Toca el mazo para repartir una carta en cada columna (no puede haber columnas vacías).',
  rec:()=>{const n=store.get('spwins',0);return n?n+' ganadas':''},
  mount(el){
  let s,hist=[],suits=store.get('spsuits',1);
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('dn','Escaleras','0/8'))+seg('su',[['1','Un palo'],['2','Dos palos']],String(suits))+
    `<div class="felt wide" id="fe"><div class="sptop"><div class="pile st" id="stk" data-loc="s"></div><div id="fdn" class="spfd"></div></div><div class="tabl" id="tb"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const fe=$(el,'#fe');
  const deal=()=>{const SS=suits===1?[0]:[0,1],d=[];for(let k=0;k<104;k++)d.push({s:SS[k%SS.length],r:(k%13)+1,u:false});shuf(d);
    s={tb:Array.from({length:10},()=>[]),stock:[],done:[],moves:0,won:false};for(let i=0;i<54;i++)s.tb[i%10].push(d.pop());s.tb.forEach(p=>p[p.length-1].u=true);s.stock=d;hist=[];draw()};
  const seqOK=(p,j)=>{if(!p[j]||!p[j].u)return false;for(let k=j;k<p.length-1;k++)if(p[k].s!==p[k+1].s||p[k].r!==p[k+1].r+1)return false;return true};
  const clear=k=>{const p=s.tb[k];if(p.length>=13){const j=p.length-13;if(p[j].r===13&&seqOK(p,j)){s.done.push(p.splice(j,13)[0].s);sfx.win();if(p.length)p[p.length-1].u=true;return true}}return false};
  const flip=()=>s.tb.forEach(p=>{if(p.length&&!p[p.length-1].u)p[p.length-1].u=true});
  const tryMove=(i,j)=>{const p=s.tb[i];if(!seqOK(p,j))return false;const c=p[j];let dest=-1;
    for(let k=0;k<10&&dest<0;k++){if(k===i)continue;const q=s.tb[k];if(q.length&&q[q.length-1].r===c.r+1&&q[q.length-1].s===c.s)dest=k}
    for(let k=0;k<10&&dest<0;k++){if(k===i)continue;const q=s.tb[k];if(q.length&&q[q.length-1].r===c.r+1)dest=k}
    if(dest<0&&j>0)for(let k=0;k<10&&dest<0;k++){if(k!==i&&!s.tb[k].length)dest=k}
    if(dest<0)return false;hist.push(JSON.stringify(s));s.tb[dest].push(...p.splice(j));flip();s.moves++;sfx.move();clear(dest);check();return true};
  const check=()=>{if(s.done.length===8&&!s.won){s.won=true;store.set('spwins',store.get('spwins',0)+1);win('¡Araña completado!')}};
  const dealRow=()=>{if(!s.stock.length)return;if(s.tb.some(p=>!p.length)){toast('Rellena las columnas vacías antes de repartir');A.buzz(30);return}
    hist.push(JSON.stringify(s));s.tb.forEach(p=>{const c=s.stock.pop();c.u=true;p.push(c)});s.moves++;sfx.move();for(let k=0;k<10;k++)clear(k);check();draw()};
  const draw=()=>{store.set('sv_spider',s&&!s.won?{s,suits}:null);const g=3,Wd=fe.clientWidth-10,cw=Math.floor((Wd-9*g)/10),ch=cw*1.4;fe.style.setProperty('--cw',cw+'px');
    let maxH=ch,cols='';s.tb.forEach((p,i)=>{let y=0;const dn=ch*.1;let up=ch*.25;const nUp=p.filter(c=>c.u).length,nDn=p.length-nUp,lim=ch*7;if(nUp>1&&nDn*dn+(nUp-1)*up>lim)up=Math.max(ch*.13,(lim-nDn*dn)/(nUp-1));
      cols+=`<div class="pile" style="position:absolute;left:${i*(cw+g)}px;width:${cw}px;top:0;box-shadow:${p.length?'none':''}">${p.map((c,j)=>{const h=cardHTML(c,`t,${i},${j}`,`top:${y}px;z-index:${j}`);y+=c.u?up:dn;return h}).join('')}</div>`;maxH=Math.max(maxH,y-(p.length?(p[p.length-1].u?up:dn):0)+ch)});
    const tb=$(el,'#tb');tb.style.height=maxH+'px';tb.innerHTML=cols;
    $(el,'#stk').innerHTML=s.stock.length?`${cardHTML({u:false},'s','top:0')}<span class="ct">${s.stock.length/10}</span>`:'';
    $(el,'#fdn').innerHTML=s.done.map(x=>cardHTML({s:x,r:13,u:true},'','position:relative')).join('');
    $(el,'#mv').textContent=s.moves;$(el,'#dn').textContent=s.done.length+'/8';$(el,'#un').disabled=!hist.length;$(el,'#st').textContent=s.won?'¡Ganada!':'Toca una carta para moverla; el mazo reparte'};
  fe.onclick=e=>{const t=e.target.closest('[data-loc]');if(!t||s.won)return;const L=t.dataset.loc.split(',');if(L[0]==='s'){dealRow();return}if(L[0]!=='t')return;
    if(tryMove(+L[1],+L[2]))draw();else{t.classList.remove('no-go');void t.offsetWidth;t.classList.add('no-go');A.buzz(20)}};
  $(el,'#un').onclick=()=>{if(!hist.length)return;s=JSON.parse(hist.pop());sfx.tap();draw()};$(el,'#nw').onclick=deal;
  $(el,'[data-seg=su]').onclick=e=>{const b=e.target.closest('button');if(!b)return;suits=+b.dataset.v;store.set('spsuits',suits);segOn(el,'su',b.dataset.v);deal()};
  const ro=new ResizeObserver(()=>s&&draw());(()=>{const v=store.get('sv_spider',null);if(v&&v.s&&!v.s.won){s=v.s;if(v.suits&&v.suits!==suits){suits=v.suits;segOn(el,'su',String(suits))}hist=[];draw();toast('Partida recuperada')}else deal()})();ro.observe(fe);return()=>ro.disconnect()}};

/* ===== Laberinto ===== */
G.maze={name:'Laberinto',d:'Desliza y la bola recorre el pasillo hasta el cruce',p:'1',ac:'jade',cat:'puzles',
  help:'Desliza en una dirección (o usa los botones): la bola avanza por el pasillo hasta llegar a un cruce o a una pared. Llega a la estrella. Cada nivel es más grande.',
  rec:()=>{const n=store.get('mzlv',1);return n>1?'Nivel '+n:''},
  mount(el){
  let lv=store.get('mzlv',1),N,walls,pl,trail,t0,raf,anim=null,done;
  el.innerHTML=head('',chip('nv','Nivel',lv)+chip('tm','Tiempo','0 s'))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div>
    <div class="dpad"><button class="u" data-d="2" aria-label="Arriba">${I.up}</button><button class="l" data-d="0" aria-label="Izquierda">${I.left}</button><button class="d" data-d="3" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div>`;
  const cv=$(el,'#cv');let {ctx,ro,fit}=stage(cv,100,100);const Cj=col('jade'),Cy=col('sun'),Cr=col('red');
  const gen=()=>{N=Math.min(22,6+lv*2);walls=Array.from({length:N*N},()=>[1,1,1,1]);const seen=new Set([0]),st=[0];const D=[[-1,0,0,2],[0,1,1,3],[1,0,2,0],[0,-1,3,1]];
    while(st.length){const k=st[st.length-1],r=k/N|0,c=k%N,opts=D.filter(([dr,dc])=>{const rr=r+dr,cc=c+dc;return rr>=0&&rr<N&&cc>=0&&cc<N&&!seen.has(rr*N+cc)});
      if(!opts.length){st.pop();continue}const[dr,dc,w,o]=opts[Math.random()*opts.length|0],n=(r+dr)*N+c+dc;walls[k][w]=0;walls[n][o]=0;seen.add(n);st.push(n)}
    pl={r:0,c:0,x:0,y:0};trail=[[0,0]];t0=0;done=false;$(el,'#nv').textContent=lv;$(el,'#st').textContent='Desliza para empezar'};
  const open=(r,c,w)=>!walls[r*N+c][w];
  const DW={0:[0,-1,3],1:[0,1,1],2:[-1,0,0],3:[1,0,2]};
  const exits=(r,c)=>[0,1,2,3].filter(w=>!walls[r*N+c][w]).length;
  const go=d=>{if(anim||done)return;const[dr,dc,w]=DW[d];let r=pl.r,c=pl.c,steps=0;if(!t0)t0=performance.now();
    while(open(r,c,w)){r+=dr;c+=dc;steps++;trail.push([r,c]);if(r===N-1&&c===N-1)break;if(exits(r,c)!==2)break;const back=[2,3,0,1][w];const nxt=[0,1,2,3].find(x=>x!==back&&!walls[r*N+c][x]);if(nxt!==w)break}
    if(!steps){A.buzz(15);return}sfx.move();anim={fr:[pl.r,pl.c],to:[r,c],t:0,len:steps};pl.r=r;pl.c=c};
  const draw=ts=>{const S=100/N;if(anim){anim.t+=1/Math.max(4,anim.len*2.2);if(anim.t>=1){anim=null;if(pl.r===N-1&&pl.c===N-1&&!done){done=true;const secs=Math.round((performance.now()-t0)/1000);lv++;store.set('mzlv',lv);win(`¡Nivel superado en ${secs} s!`);setTimeout(()=>{gen()},1400)}}}
    const k=anim?anim.t*(2-anim.t):1,px=anim?anim.fr[1]+(anim.to[1]-anim.fr[1])*k:pl.c,py=anim?anim.fr[0]+(anim.to[0]-anim.fr[0])*k:pl.r;
    ctx.fillStyle='#0e1322';ctx.fillRect(0,0,100,100);
    ctx.strokeStyle='#2cc4a033';ctx.lineWidth=S*.32;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();trail.forEach(([r,c],i)=>{const x=c*S+S/2,y=r*S+S/2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
    ctx.strokeStyle='#8fa3d9';ctx.lineWidth=Math.max(.35,S*.08);ctx.beginPath();
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){const w=walls[r*N+c],x=c*S,y=r*S;if(w[0]){ctx.moveTo(x,y);ctx.lineTo(x+S,y)}if(w[3]){ctx.moveTo(x,y);ctx.lineTo(x,y+S)}if(r===N-1&&w[2]){ctx.moveTo(x,y+S);ctx.lineTo(x+S,y+S)}if(c===N-1&&w[1]){ctx.moveTo(x+S,y);ctx.lineTo(x+S,y+S)}}ctx.stroke();
    const gx=(N-1)*S+S/2,gy=(N-1)*S+S/2,sr=S*.34;ctx.fillStyle=Cy;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?sr*.45:sr;ctx.lineTo(gx+Math.cos(a)*rr,gy+Math.sin(a)*rr)}ctx.fill();
    ctx.save();ctx.shadowColor=Cj;ctx.shadowBlur=S*.6;ctx.fillStyle=Cj;ctx.beginPath();ctx.arc(px*S+S/2,py*S+S/2,S*.3,0,7);ctx.fill();ctx.restore();
    if(t0&&!done)$(el,'#tm').textContent=Math.round((performance.now()-t0)/1000)+' s';raf=requestAnimationFrame(draw)};
  A.swipe(cv,go);$(el,'.dpad').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.d)};
  A.keyH=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault();go(m)}};
  gen();raf=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};

/* ===== Minigolf ===== */
G.golf={name:'Minigolf',d:'Nueve hoyos con paredes y obstáculos',p:'1–2',ac:'jade',cat:'arcade',
  help:'Arrastra el dedo desde cualquier sitio hacia atrás, como un tirachinas: cuanto más largo, más fuerte. Suelta para golpear. Mete la bola en el hoyo con los menos golpes posibles. A dos jugadores, os turnáis en cada hoyo.',
  rec:()=>{const b=store.get('golfbest',0);return b?'Récord '+b+' golpes':''},
  mount(el){
  const W=300,H=480;
  const HOLES=[{t:[150,420],h:[150,70],p:2,w:[],b:[]},
    {t:[150,420],h:[150,70],p:3,w:[[60,230,180,20]],b:[]},
    {t:[60,430],h:[240,60],p:3,w:[[10,300,190,18],[100,160,190,18]],b:[]},
    {t:[50,430],h:[230,60],p:3,w:[[90,120,200,240]],b:[]},
    {t:[150,420],h:[150,70],p:2,w:[],b:[[100,240,16],[200,240,16],[150,170,16]]},
    {t:[250,430],h:[60,55],p:4,w:[[10,330,210,16],[80,220,210,16],[10,110,210,16]],b:[]},
    {t:[150,420],h:[150,80],p:2,w:[[10,240,120,16],[170,240,120,16]],b:[]},
    {t:[150,420],h:[150,90],p:3,w:[[100,50,16,100],[184,50,16,100],[100,40,100,16]],b:[[150,260,14]]},
    {t:[30,440],h:[250,60],p:5,w:[[60,360,230,16],[10,240,230,16],[60,120,230,16]],b:[[200,300,12]]}];
  let np=store.get('golfnp',1),hi,pl,strokes,ball,balls,state,raf,last=0,drag=null,sunkT=0,shown='';
  el.innerHTML=seg('np',[['1','Un jugador'],['2','Dos jugadores']],String(np))+head('',chip('ho','Hoyo','1/9')+chip('pa','Par',2)+chip('gp','Golpes',0))+`<div class="shell"><canvas class="cv" id="cv"></canvas></div><div class="status" id="st" aria-live="polite"></div><div class="gcard" id="gc"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const cv=$(el,'#cv'),{ctx,ro}=stage(cv,W,H);
  const reset=()=>{hi=0;strokes=Array.from({length:np},()=>Array(9).fill(null));startHole()};
  const startHole=()=>{pl=0;balls=Array.from({length:np},()=>({x:HOLES[hi].t[0],y:HOLES[hi].t[1],vx:0,vy:0,in:false,n:0}));ball=balls[0];state='aim';ui()};
  const ui=()=>{const H_=HOLES[hi];$(el,'#ho').textContent=`${hi+1}/9`;$(el,'#pa').textContent=H_.p;$(el,'#gp').textContent=ball?ball.n:0;
    $(el,'#st').textContent=state==='end'?'Recorrido terminado':(np>1?`${A.P(pl+1)}: `:'')+(state==='aim'?'Arrastra hacia atrás y suelta':'…');
    const tot=p=>strokes[p].reduce((a,b)=>a+(b||0),0),par=HOLES.slice(0,hi+(state==='end'?1:0)).reduce((a,h)=>a+h.p,0);
    $(el,'#gc').innerHTML=`<div class="gr"><span>Hoyo</span>${HOLES.map((_,i)=>`<b class="${i===hi&&state!=='end'?'on':''}">${i+1}</b>`).join('')}<em>Total</em></div>`+strokes.map((row,p)=>`<div class="gr"><span>${np>1?'J'+(p+1):'Golpes'}</span>${row.map(v=>`<b>${v??''}</b>`).join('')}<em>${tot(p)}</em></div>`).join('')+`<div class="gr par"><span>Par</span>${HOLES.map(h=>`<b>${h.p}</b>`).join('')}<em>${HOLES.reduce((a,h)=>a+h.p,0)}</em></div>`};
  const collide=b=>{const H_=HOLES[hi];const rects=[[0,0,W,10],[0,H-10,W,10],[0,0,10,H],[W-10,0,10,H],...H_.w];
    for(const[x,y,w,h]of rects){const cx=clamp(b.x,x,x+w),cy=clamp(b.y,y,y+h),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
      if(d<6){let nx,ny;if(d>0){nx=dx/d;ny=dy/d}else{nx=0;ny=-1}b.x=cx+nx*6;b.y=cy+ny*6;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.75*vn*nx;b.vy-=1.75*vn*ny;sfx.tap()}}}
    for(const[x,y,r]of H_.b){const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy);if(d<r+6&&d>0){const nx=dx/d,ny=dy/d;b.x=x+nx*(r+6);b.y=y+ny*(r+6);const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=2.05*vn*nx;b.vy-=2.05*vn*ny;sfx.pop()}}}};
  const next=()=>{const pending=balls.map((b,i)=>i).filter(i=>!balls[i].in);
    if(pending.length){pl=pending[(pending.indexOf(pl)+1)%pending.length]??pending[0];if(balls[pl].in)pl=pending[0];ball=balls[pl];state='aim';ui();return}
    if(hi<8){hi++;startHole();return}state='end';ui();
    const tot=strokes.map(r=>r.reduce((a,b)=>a+b,0));if(np===1){const nr=record('golfbest',tot[0],true);win(nr?`¡Récord: ${tot[0]} golpes!`:`¡Recorrido en ${tot[0]} golpes!`)}else ((tot[0])!==(tot[1])&&A.duel(tot[0]<tot[1]?1:2)),win(tot[0]===tot[1]?'¡Empate!':`¡Gana ${A.P(tot[0]<tot[1]?1:2)}!`)};
  const step=dt=>{if(sunkT>0){sunkT-=dt;if(sunkT<=0)next();return}if(state!=='roll')return;const b=ball,H_=HOLES[hi];
    for(let k=0;k<4;k++){b.x+=b.vx*dt/4;b.y+=b.vy*dt/4;collide(b)}const f=Math.pow(.982,dt);b.vx*=f;b.vy*=f;const sp=Math.hypot(b.vx,b.vy);
    const dh=Math.hypot(b.x-H_.h[0],b.y-H_.h[1]);if(dh<9&&sp<7){b.in=true;b.vx=b.vy=0;strokes[pl][hi]=b.n;const d=b.n-H_.p;sfx.win();toast(b.n===1?'¡Hoyo en uno!':d<=-2?'¡Eagle!':d===-1?'¡Birdie!':d===0?'Par':d===1?'Bogey':`+${d}`);sunkT=70;return}
    if(dh<16&&sp<7){b.vx+=(H_.h[0]-b.x)*.01*dt;b.vy+=(H_.h[1]-b.y)*.01*dt}
    if(sp<.06){b.vx=b.vy=0;if(b.n>=10){b.in=true;strokes[pl][hi]=10;toast('Máximo de 10 golpes');sunkT=50;return}if(np>1){next()}else{state='aim';ui()}}};
  const draw=()=>{const H_=HOLES[hi];ctx.fillStyle='#0f2a22';ctx.fillRect(0,0,W,H);ctx.fillStyle='#2f9e6e';ctx.fillRect(10,10,W-20,H-20);
    for(let y=10;y<H-10;y+=32){ctx.fillStyle='#ffffff0c';ctx.fillRect(10,y,W-20,16)}
    ctx.fillStyle='#5a3b26';H_.w.forEach(([x,y,w,h])=>{ctx.fillRect(x,y,w,h)});ctx.fillStyle='#ffffff22';H_.w.forEach(([x,y,w])=>ctx.fillRect(x,y,w,3));
    H_.b.forEach(([x,y,r])=>{ctx.fillStyle='#ff5b3a';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.arc(x-r*.3,y-r*.3,r*.35,0,7);ctx.fill()});
    ctx.fillStyle='#0b0c12';ctx.beginPath();ctx.arc(H_.h[0],H_.h[1],9,0,7);ctx.fill();ctx.strokeStyle='#f4f1ea';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(H_.h[0]+1,H_.h[1]);ctx.lineTo(H_.h[0]+1,H_.h[1]-34);ctx.stroke();
    ctx.fillStyle='#ffc53d';ctx.beginPath();ctx.moveTo(H_.h[0]+2,H_.h[1]-34);ctx.lineTo(H_.h[0]+22,H_.h[1]-28);ctx.lineTo(H_.h[0]+2,H_.h[1]-22);ctx.fill();
    ctx.fillStyle='#ffffff30';ctx.fillRect(H_.t[0]-9,H_.t[1]-2,18,4);
    balls.forEach((b,i)=>{if(b.in)return;ctx.fillStyle='#00000040';ctx.beginPath();ctx.arc(b.x+1.5,b.y+2,6,0,7);ctx.fill();ctx.fillStyle=i===0?'#fff':'#ffc53d';ctx.beginPath();ctx.arc(b.x,b.y,6,0,7);ctx.fill()});
    if(drag&&state==='aim'){const dx=drag.sx-drag.x,dy=drag.sy-drag.y,len=Math.min(110,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),pw=len/110;
      ctx.strokeStyle=`hsl(${120-pw*120},90%,60%)`;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x+Math.cos(a)*len,ball.y+Math.sin(a)*len);ctx.stroke();
      ctx.fillStyle='#ffffff80';for(let i=1;i<6;i++){ctx.beginPath();ctx.arc(ball.x+Math.cos(a)*len*(1+i*.22),ball.y+Math.sin(a)*len*(1+i*.22),1.6,0,7);ctx.fill()}}
    const t=`${hi}|${pl}|${ball&&ball.n}|${state}`;if(t!==shown){shown=t;ui()}};
  const loop=t=>{const dt=last?Math.min(2,(t-last)/16.67):1;last=t;step(dt);draw();raf=requestAnimationFrame(loop)};
  const P=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='end'){reset();return}if(state!=='aim')return;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const[x,y]=P(e);drag={sx:x,sy:y,x,y}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=P(e);drag.x=x;drag.y=y});
  cv.addEventListener('pointerup',()=>{if(!drag||state!=='aim'){drag=null;return}const dx=drag.sx-drag.x,dy=drag.sy-drag.y,len=Math.min(110,Math.hypot(dx,dy));drag=null;if(len<6)return;
    const a=Math.atan2(dy,dx),pw=len/110*13;ball.vx=Math.cos(a)*pw;ball.vy=Math.sin(a)*pw;ball.n++;state='roll';sfx.move();ui()});
  cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  $(el,'#nw').onclick=reset;$(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=+b.dataset.v;store.set('golfnp',np);segOn(el,'np',b.dataset.v);reset()};
  reset();raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);ro.disconnect()}}};
})();
