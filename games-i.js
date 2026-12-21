/* Séptima tanda (puzles): tuberías, vasos, senku, atasco, patinaje, binario, calcudoku, bloque deslizante y une los puntos */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,col,stage,sfx,win,toast,record,norm,I,G,swipe}=A;
const RH=[[[[1,2,2,0],[1,2,4,2],[0,2,2,5],[0,3,3,4],[1,2,3,0],[1,2,5,0],[0,2,2,3],[1,3,1,1],[1,3,0,0],[1,2,1,4]],4],[[[1,2,2,1],[1,2,0,4],[1,2,4,1],[0,2,1,5],[0,2,3,3],[0,2,0,1],[1,2,5,4],[0,2,2,0],[0,3,1,4],[0,2,0,3],[0,2,0,0]],4],[[[1,2,2,0],[0,3,0,3],[1,2,4,2],[1,2,3,4],[0,2,2,2],[1,2,0,4],[1,2,0,0],[1,2,5,4],[1,2,4,0]],4],[[[1,2,2,2],[1,2,4,0],[1,2,5,2],[1,2,1,0],[1,2,0,2],[0,2,2,5],[1,2,4,4],[1,3,3,1],[0,2,1,4],[1,2,0,0],[1,2,1,2],[0,2,0,5]],4],[[[1,2,2,0],[0,2,4,3],[0,2,2,2],[1,2,1,1],[0,2,1,5],[1,2,0,1],[1,2,3,4],[0,2,4,1],[1,2,5,4],[1,3,0,3],[0,2,3,0]],4],[[[1,2,2,0],[0,2,2,4],[1,2,1,3],[1,2,4,3],[1,3,5,0],[1,2,0,4],[0,2,3,2],[0,2,3,5],[1,2,5,4],[1,2,0,0],[1,2,1,1]],5],[[[1,2,2,1],[0,2,2,3],[1,2,0,1],[1,2,1,4],[1,2,5,3],[0,3,3,0],[0,2,4,5],[1,2,4,1],[0,2,2,4],[0,2,2,5],[0,2,0,0]],5],[[[1,2,2,0],[0,3,1,2],[0,2,3,4],[1,2,5,2],[0,3,1,5],[1,2,0,3],[1,2,0,0],[0,2,1,3],[1,2,5,4]],6],[[[1,2,2,0],[1,2,3,0],[1,3,5,2],[0,2,3,3],[0,3,3,5],[0,3,2,2],[1,2,1,1],[1,2,0,3],[0,2,1,4],[0,2,0,5],[1,2,0,0]],9],[[[1,2,2,1],[1,2,4,2],[0,3,1,4],[0,2,4,1],[0,3,1,0],[1,2,4,4],[0,2,0,5],[1,2,3,1],[0,2,2,5],[1,2,5,2],[1,2,5,4]],10],[[[1,2,2,0],[1,2,4,2],[1,2,0,4],[0,2,0,3],[0,3,0,2],[0,2,3,1],[1,2,5,1],[0,2,3,4],[0,2,3,5],[0,2,0,1]],10],[[[1,2,2,1],[1,2,4,2],[1,2,0,4],[0,2,4,5],[1,2,5,3],[1,2,0,2],[0,2,1,4],[0,2,2,3],[0,2,2,0],[1,3,1,0],[1,2,3,4],[1,2,3,1],[1,2,4,0]],10],[[[1,2,2,2],[1,3,3,1],[1,2,4,4],[0,2,1,4],[0,2,4,2],[1,2,0,1],[0,2,4,1],[0,2,0,3],[1,2,5,4],[0,2,1,5],[0,3,0,0],[1,2,0,4]],10],[[[1,2,2,1],[1,2,3,1],[0,2,0,5],[0,2,1,3],[1,2,0,3],[1,2,4,0],[0,2,4,3],[0,2,3,4],[1,2,5,4],[0,3,0,0],[0,3,2,5],[0,2,0,2]],11],[[[1,2,2,0],[1,2,4,2],[0,2,4,1],[0,2,0,0],[0,2,1,2],[0,2,0,5],[1,2,0,1],[1,2,3,3],[1,2,5,2],[0,2,4,0],[0,2,0,4],[1,2,4,4]],11],[[[1,2,2,0],[0,2,3,0],[0,3,0,2],[1,2,4,4],[0,2,2,5],[0,2,2,3],[0,2,0,4],[1,2,5,4],[0,2,0,1],[1,2,5,0],[0,2,2,4]],11],[[[1,2,2,1],[1,3,3,1],[1,3,0,1],[0,3,0,4],[1,2,5,3],[0,2,2,5],[0,2,4,2],[1,2,4,3],[0,2,3,0],[0,2,1,3],[1,2,5,0]],13],[[[1,2,2,0],[1,2,0,1],[0,2,3,0],[0,2,2,4],[0,2,0,3],[1,2,0,4],[1,2,4,3],[0,2,4,5],[0,2,1,5],[0,3,2,2],[1,2,1,1],[1,2,5,3]],14],[[[1,2,2,0],[1,3,3,2],[0,2,0,3],[0,2,0,0],[1,2,4,2],[1,3,5,0],[0,3,0,5],[0,2,3,1],[0,2,0,4],[1,2,4,4],[1,2,0,1],[0,2,3,0],[0,2,1,2]],15],[[[1,2,2,0],[1,2,3,3],[0,2,1,2],[1,2,4,3],[0,2,4,0],[0,2,3,5],[1,2,0,2],[0,2,4,2],[0,2,1,5],[0,2,1,3],[1,2,5,4],[0,2,4,1],[0,2,0,0]],15],[[[1,2,2,1],[1,2,4,4],[0,2,4,0],[0,2,3,1],[1,2,3,3],[1,2,1,3],[0,3,1,5],[1,2,0,3],[1,2,5,1],[0,2,4,3],[0,2,1,0],[0,2,0,1],[0,2,3,2]],16],[[[1,2,2,2],[0,3,0,4],[0,3,2,0],[1,2,0,2],[1,2,1,0],[0,2,1,5],[1,2,4,4],[1,2,5,0],[1,2,3,2],[1,2,5,4],[0,2,4,3],[0,3,2,1]],16],[[[1,2,2,2],[0,2,4,1],[1,2,5,3],[1,2,1,0],[0,3,0,4],[1,2,4,4],[0,2,3,0],[0,2,3,2],[0,2,3,3],[1,2,3,4],[1,2,0,2],[0,2,0,5],[1,2,1,2]],17],[[[1,2,2,1],[0,2,0,4],[0,2,2,5],[0,2,3,4],[0,3,3,2],[0,2,1,3],[0,2,4,3],[0,2,0,1],[0,2,4,0],[1,2,0,2],[1,2,3,0],[0,2,0,0]],17],[[[1,2,2,0],[1,2,5,2],[1,3,1,1],[0,2,3,5],[1,2,0,3],[1,2,4,1],[0,2,3,3],[1,2,0,0],[1,2,3,0],[1,2,1,4],[0,2,3,4],[0,2,2,2],[0,2,4,0]],17],[[[1,2,2,1],[0,2,4,1],[0,2,0,5],[0,2,1,0],[1,3,5,3],[1,2,0,3],[0,2,0,1],[0,2,3,4],[0,3,1,3],[1,2,3,1],[0,2,2,5],[0,2,4,2],[0,2,4,0]],17],[[[1,2,2,0],[0,3,1,3],[1,2,3,0],[0,3,1,2],[1,2,1,4],[0,2,3,4],[1,2,0,0],[1,2,5,2],[1,2,0,3],[1,2,4,1],[1,2,5,4],[0,2,2,5],[0,2,4,0]],19],[[[1,2,2,0],[0,2,2,2],[1,3,4,0],[1,2,5,2],[0,2,3,4],[0,2,0,0],[0,2,4,5],[1,2,0,4],[1,2,0,1],[0,3,0,3],[1,2,3,0]],19],[[[1,2,2,0],[0,2,4,3],[0,2,0,4],[0,2,3,0],[1,2,3,3],[1,2,5,1],[1,2,1,2],[1,2,0,1],[0,3,2,5],[1,2,4,1],[1,2,5,4],[0,2,2,2],[1,2,1,0]],24],[[[1,2,2,0],[0,3,1,3],[0,2,4,0],[0,2,0,2],[1,2,3,0],[1,2,5,2],[0,2,4,4],[0,2,2,4],[0,2,3,5],[1,2,0,3],[0,2,2,2],[0,2,0,1]],26],[[[1,2,2,1],[0,3,0,4],[0,2,4,5],[0,2,3,2],[1,2,4,3],[0,2,2,0],[0,2,0,3],[1,2,0,0],[1,2,5,0],[1,2,3,4],[0,2,0,2],[0,2,2,3]],31]];
const KL=[[[[1,1,1],[2,3,2],[4,0,2],[2,0,3],[4,1,3],[4,1,4],[4,2,4],[4,3,1],[4,0,1],[4,1,0],[4,3,4],[4,3,0],[4,2,0]],15],[[[1,1,1],[4,3,1],[4,2,4],[4,0,2],[2,3,3],[4,2,3],[4,3,0],[4,0,0],[4,1,0],[4,2,0],[4,0,3],[4,1,3],[4,3,2],[4,0,1]],15],[[[1,1,1],[4,1,3],[4,0,1],[4,0,4],[4,0,2],[4,3,3],[4,0,0],[4,3,1],[4,3,0],[4,2,4],[4,0,3],[4,3,2],[4,1,0],[4,2,0],[4,1,4]],15],[[[1,1,1],[4,1,4],[4,2,4],[4,0,4],[2,0,0],[2,0,2],[4,2,0],[4,1,0],[4,3,0],[2,3,3],[4,3,2],[4,2,3]],17],[[[1,0,1],[4,3,4],[4,3,3],[2,2,2],[2,3,1],[4,2,0],[4,0,3],[4,0,4],[4,1,0],[4,0,0],[4,2,1],[4,1,4],[4,3,0]],18],[[[1,2,1],[2,1,2],[4,2,3],[4,1,4],[4,1,1],[4,0,4],[3,2,0],[4,1,0],[4,0,0],[4,0,1],[4,2,4],[4,3,4],[4,0,3]],20],[[[1,1,0],[4,3,0],[4,2,3],[4,2,4],[4,0,2],[4,0,0],[4,3,2],[4,2,2],[4,3,4],[4,0,4],[4,3,1],[4,3,3],[4,1,3],[4,0,1],[4,0,3]],26],[[[1,0,0],[2,3,3],[4,0,3],[2,3,1],[4,1,3],[4,2,4],[4,2,2],[4,0,4],[3,2,0],[4,2,3],[4,0,2],[4,2,1]],29],[[[1,0,1],[4,3,1],[4,0,3],[2,3,3],[4,3,0],[2,2,0],[4,1,4],[4,0,4],[4,2,3],[4,2,4],[4,3,2],[4,2,2],[4,1,0]],30],[[[1,2,0],[4,0,4],[4,1,4],[4,2,3],[4,1,2],[4,1,1],[2,0,2],[4,3,3],[4,3,2],[4,0,0],[4,1,3],[4,0,1],[4,2,4],[4,2,2]],30],[[[1,2,0],[2,2,2],[4,3,3],[2,1,1],[4,0,2],[4,3,4],[4,2,4],[4,0,4],[4,1,4],[4,3,2],[4,0,1],[4,1,0],[4,0,0]],34],[[[1,0,0],[3,2,1],[4,2,4],[4,3,2],[2,2,2],[4,0,2],[2,1,3],[4,0,3],[4,2,0],[4,3,4],[4,1,2],[4,3,0]],38],[[[1,1,1],[4,2,3],[4,1,0],[2,3,2],[2,0,1],[4,2,0],[2,1,3],[4,2,4],[4,0,4],[4,0,3],[2,3,0]],47],[[[1,0,1],[4,3,3],[4,2,0],[4,3,0],[3,0,4],[3,1,3],[4,1,0],[4,0,3],[4,2,1],[4,0,0],[4,2,4],[2,3,1]],48],[[[1,2,0],[2,1,0],[3,2,3],[4,1,4],[2,0,3],[4,0,1],[4,0,0],[4,1,3],[4,3,2],[4,2,4],[3,0,2]],51],[[[1,2,0],[2,1,0],[2,0,3],[4,0,0],[4,2,2],[2,1,3],[4,2,3],[4,0,2],[3,2,4],[4,0,1],[4,3,2]],51],[[[1,2,0],[2,2,2],[4,0,0],[3,0,4],[2,1,0],[2,1,2],[4,3,3],[4,0,3],[4,0,1],[4,3,2],[4,3,4]],54],[[[1,1,0],[2,3,0],[2,2,3],[4,0,0],[2,3,3],[4,3,2],[4,0,4],[3,0,2],[4,1,4],[4,1,3],[4,0,3]],69],[[[1,1,0],[3,2,2],[4,0,0],[2,0,2],[3,2,3],[2,3,0],[4,2,4],[2,1,2],[4,1,4],[4,0,1]],88],[[[1,1,0],[2,0,3],[2,0,1],[4,2,3],[4,2,2],[4,3,1],[3,2,4],[2,1,2],[4,0,0],[2,3,2]],94],[[[1,2,0],[2,3,2],[4,0,1],[2,1,0],[2,2,2],[3,2,4],[4,1,3],[3,0,4],[4,1,2],[4,0,3]],108],[[[1,2,1],[2,0,1],[2,0,3],[3,1,4],[4,2,0],[2,1,0],[4,3,0],[4,1,2],[4,1,3],[3,2,3]],122],[[[1,0,0],[2,2,0],[2,0,3],[4,3,1],[4,1,3],[3,0,2],[4,2,3],[4,3,0],[3,1,4],[3,2,2]],130],[[[2,0,0],[1,1,0],[2,3,0],[2,0,2],[3,1,2],[2,3,2],[4,1,3],[4,2,3],[4,0,4],[4,3,4]],116]];

const lvBar=(n,i,solved)=>`<div class="lvb"><button class="btn" id="lp" ${i<=0?'disabled':''} aria-label="Nivel anterior">‹</button><span><b>Nivel ${i+1}</b> de ${n}${solved?' · <em>resuelto</em>':''}</span><button class="btn" id="ln" ${i>=n-1?'disabled':''} aria-label="Nivel siguiente">›</button></div>`;

/* ===== Tuberías ===== */
G.pipes={name:'Tuberías',d:'Gira las piezas hasta que el agua llegue a todas',p:'1',ac:'sky',cat:'puzles',
  help:'Toca una pieza para girarla un cuarto de vuelta. El agua sale del depósito central: gira las tuberías hasta que llegue a todas sin que quede ningún extremo suelto.',
  rec:()=>{const n=store.get('pipewins',0);return n?n+(n===1?' resuelto':' resueltos'):''},
  mount(el){
  let sz=store.get('pipesz','5'),N,m,rt,deg,moves,done,c0;
  const B=[[-1,0,1],[0,1,2],[1,0,4],[0,-1,8]],OPP={1:4,2:8,4:1,8:2},rot=(b,k)=>{for(let i=0;i<k;i++)b=((b<<1)|(b>>3))&15;return b};
  el.innerHTML=head('',chip('mv','Giros',0)+chip('bs','Mejor','–'))+seg('sz',[['5','5×5'],['6','6×6'],['7','7×7'],['8','8×8']],sz)+`<div class="shell"><div class="pp" id="pp"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Otro tablero</button></div>`;
  const gen=()=>{N=+sz;c0=(N>>1)*N+(N>>1);m=new Array(N*N).fill(0);const inT=new Array(N*N).fill(false);inT[c0]=true;const fr=[];
    const addF=i=>{const r=i/N|0,c=i%N;for(const[dr,dc,b]of B){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&!inT[rr*N+cc])fr.push([i,rr*N+cc,b])}};addF(c0);
    while(fr.length){const k=Math.random()*fr.length|0,[a,j,b]=fr.splice(k,1)[0];if(inT[j])continue;inT[j]=true;m[a]|=b;m[j]|=OPP[b];addF(j)}
    rt=m.map(()=>Math.random()*4|0);deg=rt.map(k=>k*90);for(let i=0;i<N*N;i++)if(m[i]===5||m[i]===10)rt[i]%=2;
    if(solved())return gen();moves=0;done=false;
    $(el,'#pp').style.gridTemplateColumns=`repeat(${N},1fr)`;$(el,'#pp').innerHTML=m.map((b,i)=>{const ends=[1,2,4,8].filter(x=>b&x).length;
      return `<button data-i="${i}" aria-label="Pieza ${i+1}"><svg viewBox="0 0 100 100" style="transform:rotate(${deg[i]}deg)">${[[1,'50,50 50,0'],[2,'50,50 100,50'],[4,'50,50 50,100'],[8,'50,50 0,50']].filter(([x])=>b&x).map(([,p])=>`<polyline points="${p}"/>`).join('')}${i===c0?'<rect class="tk" x="26" y="26" width="48" height="48" rx="12"/>':ends===1?'<circle class="tp" cx="50" cy="50" r="15"/>':'<circle cx="50" cy="50" r="9"/>'}</svg></button>`}).join('');draw()};
  const cur=i=>rot(m[i],rt[i]%4);
  const lit=()=>{const L=new Set([c0]),q=[c0];while(q.length){const i=q.shift(),r=i/N|0,c=i%N,b=cur(i);for(const[dr,dc,x]of B){if(!(b&x))continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(cur(j)&OPP[x]&&!L.has(j)){L.add(j);q.push(j)}}}return L};
  const solved=()=>{for(let i=0;i<N*N;i++){const r=i/N|0,c=i%N,b=cur(i);for(const[dr,dc,x]of B){if(!(b&x))continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)return false;if(!(cur(rr*N+cc)&OPP[x]))return false}}return lit().size===N*N};
  const draw=()=>{const L=lit();[...$(el,'#pp').children].forEach((b,i)=>b.classList.toggle('on',L.has(i)));$(el,'#mv').textContent=moves;const bs=store.get('pipebest'+sz,0);$(el,'#bs').textContent=bs||'–';
    $(el,'#st').textContent=done?'¡Todo conectado!':`Con agua: ${L.size} de ${N*N}`};
  $(el,'#pp').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;const i=+b.dataset.i;rt[i]++;deg[i]+=90;b.firstChild.style.transform=`rotate(${deg[i]}deg)`;moves++;sfx.tap();
    if(solved()){done=true;store.set('pipewins',store.get('pipewins',0)+1);const nb=record('pipebest'+sz,moves,true);draw();$(el,'#pp').classList.add('won');setTimeout(()=>$(el,'#pp').classList.remove('won'),1200);win(nb?'¡Conectado! Nuevo récord: '+moves+' giros':'¡Todo conectado!')}else draw()};
  $(el,'#nw').onclick=()=>{sfx.pop();gen()};
  $(el,'[data-seg=sz]').onclick=e=>{const x=e.target.closest('button');if(!x)return;sz=x.dataset.v;store.set('pipesz',sz);segOn(el,'sz',sz);gen()};
  gen()}};

/* ===== Vasos de colores ===== */
G.sort={name:'Vasos de colores',d:'Ordena los colores para que cada vaso tenga uno solo',p:'1',ac:'rose',cat:'puzles',
  help:'Toca un vaso y luego otro para pasar el color de arriba. Solo puedes echarlo sobre el mismo color o en un vaso vacío, y cada vaso admite cuatro capas. Si te atascas, deshaz o usa el vaso extra (uno por nivel).',
  rec:()=>{const n=store.get('sortlv',0);return n?'Nivel '+(n+1):''},
  mount(el){
  const PAL=['#ff5b3a','#ffc53d','#2cc4a0','#5b9dff','#a58bff','#ff7aa8','#8bd94a','#ff9a3a','#4ad6e8','#e8e2d4','#8a5a3c','#3a4a8a'];
  let lv=store.get('sortlv',0),T,sel=-1,hist=[],extra=false,done=false;
  el.innerHTML=head('',chip('lv','Nivel',lv+1)+chip('mv','Movimientos',0))+`<div class="shell"><div class="vs" id="vs"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="ex">Vaso extra</button><button class="btn" id="rs">Reiniciar</button></div>`;
  let start;
  const make=()=>{const nc=Math.min(PAL.length,3+Math.floor(lv/3));for(let t=0;t<200;t++){const b=shuf([].concat(...Array.from({length:nc},(_,c)=>[c,c,c,c])));T=Array.from({length:nc},(_,i)=>b.slice(i*4,i*4+4));
      if(T.every(x=>!(x.every(y=>y===x[0]))))break}T.push([],[]);start=T.map(x=>x.slice());hist=[];extra=false;sel=-1;done=false;draw()};
  const ok=()=>T.every(t=>!t.length||(t.length===4&&t.every(x=>x===t[0])));
  const draw=()=>{$(el,'#vs').innerHTML=T.map((t,i)=>`<button class="tb${i===sel?' up':''}${t.length===4&&t.every(x=>x===t[0])?' full':''}" data-i="${i}" aria-label="Vaso ${i+1}">${t.map(c=>`<i style="--c:${PAL[c]}"></i>`).join('')}</button>`).join('');
    $(el,'#lv').textContent=lv+1;$(el,'#mv').textContent=hist.length;$(el,'#un').disabled=!hist.length||done;$(el,'#ex').disabled=extra||done;
    $(el,'#st').textContent=done?'¡Nivel completado! Toca un vaso para seguir':sel>=0?'Ahora toca el vaso de destino':'Toca un vaso para coger su color de arriba'};
  $(el,'#vs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(done){lv++;store.set('sortlv',lv);make();sfx.pop();return}const i=+b.dataset.i;
    if(sel<0){if(!T[i].length)return;sel=i;sfx.tap();draw();return}if(sel===i){sel=-1;draw();return}
    const a=T[sel],d=T[i],c=a[a.length-1];if(d.length>=4||(d.length&&d[d.length-1]!==c)){sfx.bad();sel=T[i].length?i:-1;draw();return}
    hist.push(T.map(x=>x.slice()));let n=0;while(a.length&&a[a.length-1]===c&&d.length<4){d.push(a.pop());n++}sel=-1;sfx.pop();
    if(ok()){done=true;draw();win(`¡Nivel ${lv+1} completado en ${hist.length} movimientos!`);return}draw()};
  $(el,'#un').onclick=()=>{if(!hist.length)return;T=hist.pop();sel=-1;sfx.tap();draw()};
  $(el,'#ex').onclick=()=>{if(extra)return;extra=true;hist.push(T.map(x=>x.slice()));T.push([]);sfx.good();draw()};
  $(el,'#rs').onclick=()=>{T=start.map(x=>x.slice());hist=[];extra=false;sel=-1;done=false;sfx.tap();draw()};
  make()}};

/* ===== Senku ===== */
G.peg={name:'Senku',d:'Salta fichas hasta dejar solo una en el centro',p:'1',ac:'sun',cat:'puzles',
  help:'Toca una ficha y luego un hueco a dos casillas en línea recta: la ficha salta por encima de la de en medio y esta desaparece. El reto es dejar una sola ficha, y mejor aún si queda en el centro.',
  rec:()=>{const b=store.get('pegbest',0);return b?'Mejor: '+b+(b===1?' ficha':' fichas'):''},
  mount(el){
  const ON=(r,c)=>(r>=2&&r<=4)||(c>=2&&c<=4);let b,sel=-1,hist=[];
  el.innerHTML=head('',chip('lf','Quedan',32)+chip('bs','Mejor',store.get('pegbest',0)||'–'))+`<div class="shell"><div class="pg" id="pg"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="rs">Empezar de nuevo</button></div>`;
  const reset=()=>{b=Array.from({length:49},(_,i)=>ON(i/7|0,i%7)?1:-1);b[24]=0;hist=[];sel=-1;draw()};
  const jumps=i=>{const r=i/7|0,c=i%7,o=[];for(const[dr,dc]of[[0,1],[0,-1],[1,0],[-1,0]]){const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;if(r2<0||r2>6||c2<0||c2>6)continue;if(b[r1*7+c1]===1&&b[r2*7+c2]===0)o.push([r2*7+c2,r1*7+c1])}return o};
  const any=()=>b.some((v,i)=>v===1&&jumps(i).length);
  const draw=()=>{const tg=sel>=0?jumps(sel):[],n=b.filter(v=>v===1).length;
    $(el,'#pg').innerHTML=b.map((v,i)=>v<0?'<i></i>':`<button data-i="${i}" class="${v?'pe':'ho'}${i===sel?' sl':''}${tg.some(t=>t[0]===i)?' tg':''}" aria-label="${v?'Ficha':'Hueco'}"></button>`).join('');
    $(el,'#lf').textContent=n;$(el,'#un').disabled=!hist.length;const end=!any();
    $(el,'#st').textContent=end?(n===1?(b[24]===1?'¡Perfecto! Una sola ficha y en el centro':'¡Una sola ficha!'):`Sin movimientos: quedan ${n} fichas`):sel>=0?'Toca el hueco al que quieres saltar':'Toca una ficha que pueda saltar'};
  const finish=()=>{const n=b.filter(v=>v===1).length;const best=store.get('pegbest',0);if(!best||n<best){store.set('pegbest',n);$(el,'#bs').textContent=n}if(n===1)win(b[24]===1?'¡Senku perfecto!':'¡Una sola ficha!');else{sfx.lose();toast(`Quedan ${n} fichas`)}};
  $(el,'#pg').onclick=e=>{const x=e.target.closest('button');if(!x)return;const i=+x.dataset.i;
    if(b[i]===1){sel=sel===i?-1:i;sfx.tap();draw();return}
    if(sel>=0){const j=jumps(sel).find(t=>t[0]===i);if(j){hist.push(b.slice());b[sel]=0;b[j[1]]=0;b[i]=1;sel=-1;sfx.pop();draw();if(!any())setTimeout(finish,300);return}}sel=-1;draw()};
  $(el,'#un').onclick=()=>{if(hist.length){b=hist.pop();sel=-1;sfx.tap();draw()}};$(el,'#rs').onclick=()=>{sfx.tap();reset()};
  reset()}};

/* ===== Atasco ===== */
G.rush={name:'Atasco',d:'Mueve los coches para sacar el rojo del aparcamiento',p:'1',ac:'red',cat:'puzles',
  help:'Arrastra los coches y camiones por su carril: solo se mueven hacia delante o hacia atrás. Abre paso hasta que el coche rojo salga por la derecha. Cada nivel indica el mínimo de movimientos posible.',
  rec:()=>{const n=Object.keys(store.get('rushdone',{})).length;return n?n+' de '+RH.length+' niveles':''},
  mount(el){
  let i=store.get('rushlv',0),P,moves,done,hist;const CC=['#ff3b30','#5b9dff','#ffc53d','#2cc4a0','#a58bff','#ff7aa8','#ff9a3a','#8bd94a','#4ad6e8','#e8e2d4','#c08a5a','#7a86ff','#f06292'];
  el.innerHTML=head('',chip('mv','Movimientos',0)+chip('mn','Mínimo',0))+`<div id="lvw"></div><div class="shell"><div class="rh" id="rh"><i class="rh-exit"></i></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="rs">Reiniciar</button></div>`;
  const bd=$(el,'#rh');
  const load=k=>{i=clamp(k,0,RH.length-1);store.set('rushlv',i);P=RH[i][0].map(([h,l,r,c])=>({h,l,r,c}));moves=0;done=false;hist=[];render()};
  const occ=skip=>{const o=new Set();P.forEach((p,k)=>{if(k===skip)return;for(let t=0;t<p.l;t++)o.add((p.r+(p.h?0:t))*6+p.c+(p.h?t:0))});return o};
  const range=k=>{const p=P[k],o=occ(k);let lo=p.h?p.c:p.r,hi=lo;while(lo>0&&!o.has(p.h?p.r*6+lo-1:(lo-1)*6+p.c))lo--;while(hi+p.l<6&&!o.has(p.h?p.r*6+hi+p.l:(hi+p.l)*6+p.c))hi++;return[lo,hi]};
  const pos=(n,p)=>{n.style.left=p.c/6*100+'%';n.style.top=p.r/6*100+'%'};
  const render=()=>{const sv=store.get('rushdone',{});$(el,'#lvw').innerHTML=lvBar(RH.length,i,sv[i]!=null);$(el,'#lp').onclick=()=>{sfx.tap();load(i-1)};$(el,'#ln').onclick=()=>{sfx.tap();load(i+1)};
    bd.querySelectorAll('.car').forEach(n=>n.remove());P.forEach((p,k)=>{const n=document.createElement('div');n.className='car'+(k?'':' red')+(p.h?' h':' v');n.dataset.k=k;n.style.setProperty('--c',CC[k%CC.length]);
      n.style.width=(p.h?p.l:1)/6*100+'%';n.style.height=(p.h?1:p.l)/6*100+'%';pos(n,p);bd.appendChild(n)});upd()};
  const upd=()=>{$(el,'#mv').textContent=moves;$(el,'#mn').textContent=RH[i][1];$(el,'#un').disabled=!hist.length||done;const sv=store.get('rushdone',{});
    $(el,'#st').textContent=done?`¡Fuera! ${moves} movimientos${moves<=RH[i][1]?' · ¡perfecto!':''} · toca el tablero para el siguiente`:sv[i]!=null?`Tu mejor marca: ${sv[i]} movimientos`:'Arrastra los vehículos para abrir paso al rojo'};
  let dr=null;
  bd.addEventListener('pointerdown',e=>{if(done){if(i<RH.length-1){load(i+1);sfx.pop()}return}const n=e.target.closest('.car');if(!n)return;const k=+n.dataset.k,p=P[k],r=bd.getBoundingClientRect();dr={k,n,p,start:p.h?p.c:p.r,x:e.clientX,y:e.clientY,cell:r.width/6,rg:range(k)};n.classList.add('drg');try{bd.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  bd.addEventListener('pointermove',e=>{if(!dr)return;const d=((dr.p.h?e.clientX-dr.x:e.clientY-dr.y))/dr.cell;const v=clamp(dr.start+d,dr.rg[0],dr.rg[1]);if(dr.p.h)dr.n.style.left=v/6*100+'%';else dr.n.style.top=v/6*100+'%'});
  const up=()=>{if(!dr)return;const d0=dr;dr=null;d0.n.classList.remove('drg');const cur=parseFloat(d0.p.h?d0.n.style.left:d0.n.style.top)/100*6,v=Math.round(cur);
    if(v!==d0.start){hist.push(P.map(p=>({...p})));if(d0.p.h)d0.p.c=v;else d0.p.r=v;moves++;sfx.move()}pos(d0.n,d0.p);
    if(d0.k===0&&P[0].c===4){done=true;d0.n.classList.add('out');const sv=store.get('rushdone',{});if(sv[i]==null||moves<sv[i])sv[i]=moves;store.set('rushdone',sv);win(moves<=RH[i][1]?'¡Perfecto: en el mínimo de movimientos!':'¡El coche rojo ha salido!');render();d0.n&&bd.querySelector('.car.red').classList.add('out')}else upd()};
  bd.addEventListener('pointerup',up);bd.addEventListener('pointercancel',up);
  $(el,'#un').onclick=()=>{if(!hist.length)return;P=hist.pop();moves--;render();sfx.tap()};$(el,'#rs').onclick=()=>{sfx.tap();load(i)};
  load(i)}};

/* ===== Patinaje ===== */
G.ice={name:'Patinaje',d:'Desliza por el hielo: solo te paran las rocas',p:'1',ac:'sky',cat:'puzles',
  help:'Desliza el dedo o usa las flechas. El pingüino resbala en línea recta hasta chocar con una roca o con el borde. Llega a la bandera; cada nivel indica en cuántos movimientos se puede.',
  rec:()=>{const n=store.get('icelv',0);return n?'Nivel '+(n+1):''},
  mount(el){
  const N=9;let lv=store.get('icelv',0),R,pp,goal,opt,moves,done,st0;
  el.innerHTML=head('',chip('lv','Nivel',lv+1)+chip('mv','Movimientos',0)+chip('op','Se puede en',0))+`<div class="shell"><div class="ic" id="ic"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="dpad" id="dp"><button class="u" data-d="0" aria-label="Arriba">${I.up}</button><button class="l" data-d="3" aria-label="Izquierda">${I.left}</button><button class="d" data-d="2" aria-label="Abajo">${I.down}</button><button class="r" data-d="1" aria-label="Derecha">${I.right}</button></div><div class="bar"><button class="btn" id="rs">Reiniciar</button><button class="btn" id="sk">Saltar nivel</button></div>`;
  const DD=[[-1,0],[0,1],[1,0],[0,-1]];
  const slide=(p,d,rk)=>{let r=p/N|0,c=p%N;for(;;){const rr=r+DD[d][0],cc=c+DD[d][1];if(rr<0||rr>=N||cc<0||cc>=N||rk.has(rr*N+cc))break;r=rr;c=cc;if(rr*N+cc===goal&&rk===R)break}return r*N+c};
  const bfs=(s,g,rk)=>{const D=new Map([[s,0]]),q=[s];while(q.length){const p=q.shift();if(p===g)return D.get(p);for(let d=0;d<4;d++){let r=p/N|0,c=p%N;for(;;){const rr=r+DD[d][0],cc=c+DD[d][1];if(rr<0||rr>=N||cc<0||cc>=N||rk.has(rr*N+cc))break;r=rr;c=cc;if(r*N+c===g)break}const t=r*N+c;if(!D.has(t)){D.set(t,D.get(p)+1);q.push(t)}}}return -1};
  const make=()=>{const want=Math.min(14,4+Math.floor(lv/2));for(let t=0;t<4000;t++){const rk=new Set();const n=10+Math.random()*12|0;while(rk.size<n)rk.add(Math.random()*N*N|0);const free=[...Array(N*N).keys()].filter(x=>!rk.has(x));
      const s=free[Math.random()*free.length|0],g=free[Math.random()*free.length|0];if(s===g)continue;const d=bfs(s,g,rk);if(d>=Math.max(3,want-2)&&d<=want+2){R=rk;pp=s;goal=g;opt=d;st0=s;moves=0;done=false;render();return}}
    lv=Math.max(0,lv-1);make()};
  const render=()=>{$(el,'#ic').innerHTML=Array.from({length:N*N},(_,i)=>`<i class="${R.has(i)?'rk':''}${i===goal?' gl':''}"></i>`).join('')+'<b class="pgn" id="pn"></b>';place(false);upd()};
  const place=anim=>{const n=$(el,'#pn');n.style.transition=anim?'':'none';n.style.left=(pp%N)/N*100+'%';n.style.top=(pp/N|0)/N*100+'%'};
  const upd=()=>{$(el,'#lv').textContent=lv+1;$(el,'#mv').textContent=moves;$(el,'#op').textContent=opt;$(el,'#st').textContent=done?`¡Bandera! ${moves<=opt?'Movimientos justos':moves+' movimientos'} · toca para seguir`:'Desliza para patinar'};
  const go=d=>{if(done){lv++;store.set('icelv',lv);make();return}const t=slide(pp,d,R);if(t===pp){sfx.bad();return}const dist=Math.abs((t%N)-(pp%N))+Math.abs((t/N|0)-(pp/N|0));pp=t;moves++;
    const n=$(el,'#pn');n.style.transitionDuration=(.08*dist+.05)+'s';place(true);sfx.whoosh?sfx.whoosh():sfx.move();
    if(pp===goal){done=true;setTimeout(()=>{win(moves<=opt?`¡Nivel ${lv+1} perfecto!`:`¡Nivel ${lv+1} superado!`);upd()},.08*dist*1000+80)}upd()};
  $(el,'#dp').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.d)};
  swipe($(el,'#ic'),d=>go([3,1,0,2][d]),()=>{if(done)go(0)});
  $(el,'#rs').onclick=()=>{pp=st0;moves=0;done=false;place(false);upd();sfx.tap()};$(el,'#sk').onclick=()=>{lv++;store.set('icelv',lv);make();sfx.tap()};
  A.keyH=e=>{const m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(m!=null){e.preventDefault();go(m)}};
  make()}};

/* ===== Binario ===== */
const binGen=n=>{const h=n/2;
  const okCell=(g,i)=>{const r=i/n|0,c=i%n,v=g[i];if(v<0)return true;
    if(c>=2&&g[i-1]===v&&g[i-2]===v)return false;if(c>=1&&c<n-1&&g[i-1]===v&&g[i+1]===v)return false;if(c<n-2&&g[i+1]===v&&g[i+2]===v)return false;
    if(r>=2&&g[i-n]===v&&g[i-2*n]===v)return false;if(r>=1&&r<n-1&&g[i-n]===v&&g[i+n]===v)return false;if(r<n-2&&g[i+n]===v&&g[i+2*n]===v)return false;
    let a=0,b=0;for(let k=0;k<n;k++){if(g[r*n+k]===v)a++;if(g[k*n+c]===v)b++}if(a>h||b>h)return false;
    let rf=true;for(let k=0;k<n;k++)if(g[r*n+k]<0)rf=false;if(rf)for(let r2=0;r2<n;r2++){if(r2===r)continue;let same=true;for(let k=0;k<n;k++)if(g[r2*n+k]!==g[r*n+k]){same=false;break}if(same)return false}
    let cf=true;for(let k=0;k<n;k++)if(g[k*n+c]<0)cf=false;if(cf)for(let c2=0;c2<n;c2++){if(c2===c)continue;let same=true;for(let k=0;k<n;k++)if(g[k*n+c2]!==g[k*n+c]){same=false;break}if(same)return false}
    return true};
  const solve=(g,lim,rand)=>{let cnt=0,sol=null;const rec=()=>{const i=g.indexOf(-1);if(i<0){cnt++;if(!sol)sol=g.slice();return}const vs=rand?(Math.random()<.5?[0,1]:[1,0]):[0,1];for(const v of vs){g[i]=v;if(okCell(g,i))rec();g[i]=-1;if(cnt>=lim)return}};rec();return{cnt,sol}};
  const full=solve(new Array(n*n).fill(-1),1,true).sol;const p=full.slice();
  const order=[...Array(n*n).keys()].sort(()=>Math.random()-.5);for(const i of order){const k=p[i];p[i]=-1;if(solve(p.slice(),2,false).cnt!==1)p[i]=k}
  return{sol:full,puz:p}};

G.bin={name:'Binario',d:'Soles y lunas: ni tres seguidos ni filas repetidas',p:'1',ac:'lilac',cat:'puzles',
  help:'Rellena el tablero con soles y lunas. Toca una casilla para cambiarla. Reglas: nunca tres iguales seguidos en fila o columna, cada fila y columna tiene tantos soles como lunas, y no puede haber dos filas ni dos columnas iguales. Cada tablero tiene una sola solución.',
  rec:()=>{const n=store.get('binwins',0);return n?n+(n===1?' resuelto':' resueltos'):''},
  mount(el){
  let sz=store.get('binsz','6'),n,g,giv,sol,done;
  el.innerHTML=head('',chip('lf','Vacías',0)+chip('wn','Resueltos',store.get('binwins',0)))+seg('sz',[['6','6×6'],['8','8×8'],['10','10×10']],sz)+`<div class="shell"><div class="bn" id="bn"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="ck">Comprobar</button><button class="btn pri" id="nw">Otro tablero</button></div>`;
  const make=()=>{n=+sz;$(el,'#st').textContent='Preparando…';setTimeout(()=>{const r=binGen(n);sol=r.sol;g=r.puz.slice();giv=r.puz.map(v=>v>=0);done=false;store.set('binsave',{sz,g,giv,sol});draw()},20)};
  const bad=()=>{const B=new Set(),h=n/2;for(let r=0;r<n;r++)for(let c=0;c<n;c++){const i=r*n+c,v=g[i];if(v<0)continue;
      if(c<=n-3&&g[i+1]===v&&g[i+2]===v){B.add(i);B.add(i+1);B.add(i+2)}if(r<=n-3&&g[i+n]===v&&g[i+2*n]===v){B.add(i);B.add(i+n);B.add(i+2*n)}}
    for(let k=0;k<n;k++){for(const v of[0,1]){let a=0,b=0;for(let j=0;j<n;j++){if(g[k*n+j]===v)a++;if(g[j*n+k]===v)b++}if(a>h)for(let j=0;j<n;j++)if(g[k*n+j]===v)B.add(k*n+j);if(b>h)for(let j=0;j<n;j++)if(g[j*n+k]===v)B.add(j*n+k)}}return B};
  const valid=()=>{if(g.includes(-1))return false;if(bad().size)return false;const rows=new Set(),cols=new Set();for(let k=0;k<n;k++){rows.add(g.slice(k*n,k*n+n).join(''));cols.add(Array.from({length:n},(_,j)=>g[j*n+k]).join(''))}return rows.size===n&&cols.size===n};
  const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',MOON='<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  const draw=()=>{const B=bad();const bn=$(el,'#bn');bn.style.gridTemplateColumns=`repeat(${n},1fr)`;bn.dataset.n=n;
    bn.innerHTML=g.map((v,i)=>`<button data-i="${i}" class="${giv[i]?'gv':''}${v===0?' s0':v===1?' s1':''}${B.has(i)?' er':''}" aria-label="${v===0?'Sol':v===1?'Luna':'Vacía'}">${v===0?SUN:v===1?MOON:''}</button>`).join('');
    $(el,'#lf').textContent=g.filter(v=>v<0).length;$(el,'#st').textContent=done?'¡Resuelto!':B.size?'Hay un error marcado en rojo':'Toca una casilla: sol, luna o vacía'};
  $(el,'#bn').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;const i=+b.dataset.i;if(giv[i])return;g[i]=g[i]===-1?0:g[i]===0?1:-1;sfx.tap();store.set('binsave',{sz,g,giv,sol});
    if(valid()){done=true;store.set('binwins',store.get('binwins',0)+1);store.set('binsave',null);$(el,'#wn').textContent=store.get('binwins',0);draw();win('¡Binario resuelto!')}else draw()};
  $(el,'#ck').onclick=()=>{let wrong=0;g.forEach((v,i)=>{if(v>=0&&v!==sol[i])wrong++});toast(wrong?`Hay ${wrong} ${wrong===1?'casilla que no encaja':'casillas que no encajan'} con la solución`:'Por ahora, todo bien');sfx.tap()};
  $(el,'#nw').onclick=()=>{sfx.pop();make()};
  $(el,'[data-seg=sz]').onclick=e=>{const x=e.target.closest('button');if(!x)return;sz=x.dataset.v;store.set('binsz',sz);segOn(el,'sz',sz);make()};
  const sv=store.get('binsave',null);if(sv&&sv.sz===sz&&sv.g){n=+sz;g=sv.g;giv=sv.giv;sol=sv.sol;done=false;draw()}else make()}};

/* ===== Calcudoku ===== */
G.kk={name:'Calcudoku',d:'Sudoku con sumas, restas, productos y divisiones',p:'1',ac:'jade',cat:'puzles',
  help:'Rellena el tablero con números del 1 al tamaño del tablero sin repetir en ninguna fila ni columna. Cada zona marcada indica un resultado y una operación: sus números, combinados con esa operación, deben dar ese resultado. En restas y divisiones, de dos casillas, el orden da igual.',
  rec:()=>{const n=store.get('kkwins',0);return n?n+(n===1?' resuelto':' resueltos'):''},
  mount(el){
  let sz=store.get('kksz','4'),n,sol,cage,cg,v,sel=-1,done;
  el.innerHTML=head('',chip('wn','Resueltos',store.get('kkwins',0)))+seg('sz',[['4','4×4'],['5','5×5'],['6','6×6']],sz)+`<div class="shell"><div class="kk" id="kk"></div></div><div class="status" id="st" aria-live="polite"></div><div class="pad kpad" id="pad"></div><div class="bar"><button class="btn pri" id="nw">Otro tablero</button></div>`;
  const make=()=>{n=+sz;const base=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>(r+c)%n));const R=shuf([...Array(n).keys()]),C=shuf([...Array(n).keys()]),S=shuf([...Array(n).keys()]);
    sol=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)sol.push(S[base[R[r]][C[c]]]+1);
    cage=[...Array(n*n).keys()];const find=i=>cage[i]===i?i:(cage[i]=find(cage[i]));const size=new Array(n*n).fill(1);
    for(const i of shuf([...Array(n*n).keys()])){const a=find(i);const tgt=Math.random()<.12?1:Math.random()<.55?2:3;if(size[a]>=tgt)continue;const r=i/n|0,c=i%n;const nb=shuf([[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<n&&x>=0&&x<n).map(([y,x])=>y*n+x));
      for(const j of nb){const b=find(j);if(b!==a&&size[a]+size[b]<=(n>=6?4:3)){cage[b]=a;size[a]+=size[b];break}}}
    const groups={};for(let i=0;i<n*n;i++){const k=find(i);(groups[k]=groups[k]||[]).push(i)}
    cg=Object.values(groups).map(cells=>{const vals=cells.map(i=>sol[i]);let op,t;if(cells.length===1){op='';t=vals[0]}
      else if(cells.length===2){const[a,b]=[Math.max(...vals),Math.min(...vals)];const r=Math.random();if(a%b===0&&r<.4){op='÷';t=a/b}else if(r<.65){op='−';t=a-b}else if(r<.85){op='+';t=a+b}else{op='×';t=a*b}}
      else{const p=vals.reduce((x,y)=>x*y,1);if(Math.random()<.45&&p<=720){op='×';t=p}else{op='+';t=vals.reduce((x,y)=>x+y,0)}}return{cells,op,t}});
    v=new Array(n*n).fill(0);sel=-1;done=false;store.set('kksave',{sz,sol,cg,v});draw()};
  const cgOf=i=>cg.findIndex(x=>x.cells.includes(i));
  const cageOk=x=>{const vals=x.cells.map(i=>v[i]);if(vals.includes(0))return null;if(!x.op)return vals[0]===x.t;
    if(x.op==='+')return vals.reduce((a,b)=>a+b,0)===x.t;if(x.op==='×')return vals.reduce((a,b)=>a*b,1)===x.t;const[a,b]=[Math.max(...vals),Math.min(...vals)];return x.op==='−'?a-b===x.t:a/b===x.t};
  const draw=()=>{const owner=new Array(n*n);cg.forEach((x,k)=>x.cells.forEach(i=>owner[i]=k));const dup=new Set();
    for(let i=0;i<n*n;i++){if(!v[i])continue;const r=i/n|0,c=i%n;for(let k=0;k<n;k++){if(k!==c&&v[r*n+k]===v[i])dup.add(i);if(k!==r&&v[k*n+c]===v[i])dup.add(i)}}
    const badCg=new Set(cg.map((x,k)=>cageOk(x)===false?k:-1).filter(k=>k>=0));
    const kk=$(el,'#kk');kk.style.gridTemplateColumns=`repeat(${n},1fr)`;kk.dataset.n=n;
    kk.innerHTML=v.map((x,i)=>{const r=i/n|0,c=i%n,o=owner[i],cl=[];if(r===0||owner[i-n]!==o)cl.push('bt');if(c===0||owner[i-1]!==o)cl.push('bl');if(r===n-1||owner[i+n]!==o)cl.push('bb');if(c===n-1||owner[i+1]!==o)cl.push('br');
      if(i===sel)cl.push('sl');if(dup.has(i))cl.push('dp');if(badCg.has(o))cl.push('bc');const first=Math.min(...cg[o].cells)===i;
      return `<button data-i="${i}" class="${cl.join(' ')}">${first?`<small>${cg[o].t}${cg[o].op}</small>`:''}${x||''}</button>`}).join('');
    $(el,'#pad').innerHTML=Array.from({length:n},(_,k)=>`<button data-n="${k+1}">${k+1}</button>`).join('')+'<button data-n="0" class="w">Borrar</button>';
    $(el,'#st').textContent=done?'¡Resuelto!':sel<0?'Toca una casilla y luego un número':dup.size?'Hay números repetidos en una fila o columna':'Elige un número'};
  const solved=()=>{if(v.includes(0))return false;for(let i=0;i<n*n;i++){const r=i/n|0,c=i%n;for(let k=0;k<n;k++){if(k!==c&&v[r*n+k]===v[i])return false;if(k!==r&&v[k*n+c]===v[i])return false}}return cg.every(x=>cageOk(x))};
  const put=d=>{if(done||sel<0)return;v[sel]=d;sfx.tap();store.set('kksave',{sz,sol,cg,v});if(solved()){done=true;store.set('kksave',null);store.set('kkwins',store.get('kkwins',0)+1);$(el,'#wn').textContent=store.get('kkwins',0);draw();win('¡Calcudoku resuelto!');return}draw()};
  $(el,'#kk').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;sel=+b.dataset.i;sfx.tap();draw()};
  $(el,'#pad').onclick=e=>{const b=e.target.closest('button');if(b)put(+b.dataset.n)};
  A.keyH=e=>{if(/^[0-9]$/.test(e.key)&&+e.key<=n)put(+e.key);else if(e.key==='Backspace')put(0)};
  $(el,'#nw').onclick=()=>{sfx.pop();make()};
  $(el,'[data-seg=sz]').onclick=e=>{const x=e.target.closest('button');if(!x)return;sz=x.dataset.v;store.set('kksz',sz);segOn(el,'sz',sz);make()};
  const sv=store.get('kksave',null);if(sv&&sv.sz===sz&&sv.cg){n=+sz;sol=sv.sol;cg=sv.cg;v=sv.v;done=false;draw()}else make()}};

/* ===== Bloque deslizante ===== */
G.klot={name:'Bloque deslizante',d:'Saca el bloque grande moviendo las demás piezas',p:'1',ac:'sun',cat:'puzles',
  help:'Desliza las piezas con el dedo, una casilla cada vez, hacia un hueco libre. Lleva el bloque grande hasta la salida de abajo. Cada nivel indica el mínimo de pasos posible; el último es el famoso rompecabezas clásico.',
  rec:()=>{const n=Object.keys(store.get('kldone',{})).length;return n?n+' de '+KL.length+' niveles':''},
  mount(el){
  const SZ={1:[2,2],2:[1,2],3:[2,1],4:[1,1]};let i=store.get('kllv',0),P,moves,done,hist;
  el.innerHTML=head('',chip('mv','Pasos',0)+chip('mn','Mínimo',0))+`<div id="lvw"></div><div class="shell"><div class="kl" id="kl"><i class="kl-exit"></i></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn" id="rs">Reiniciar</button></div>`;
  const bd=$(el,'#kl');
  const load=k=>{i=clamp(k,0,KL.length-1);store.set('kllv',i);P=KL[i][0].map(([t,x,y])=>({t,x,y}));moves=0;done=false;hist=[];render()};
  const free=(k,dx,dy)=>{const p=P[k],[w,h]=SZ[p.t],nx=p.x+dx,ny=p.y+dy;if(nx<0||ny<0||nx+w>4||ny+h>5)return false;
    for(let q=0;q<P.length;q++){if(q===k)continue;const o=P[q],[ow,oh]=SZ[o.t];if(nx<o.x+ow&&nx+w>o.x&&ny<o.y+oh&&ny+h>o.y)return false}return true};
  const pos=(n,p)=>{n.style.left=p.x/4*100+'%';n.style.top=p.y/5*100+'%'};
  const render=()=>{const sv=store.get('kldone',{});$(el,'#lvw').innerHTML=lvBar(KL.length,i,sv[i]!=null);$(el,'#lp').onclick=()=>{sfx.tap();load(i-1)};$(el,'#ln').onclick=()=>{sfx.tap();load(i+1)};
    bd.querySelectorAll('.pc').forEach(n=>n.remove());P.forEach((p,k)=>{const[w,h]=SZ[p.t],n=document.createElement('div');n.className='pc t'+p.t;n.dataset.k=k;n.style.width=w/4*100+'%';n.style.height=h/5*100+'%';pos(n,p);bd.appendChild(n)});upd()};
  const upd=()=>{$(el,'#mv').textContent=moves;$(el,'#mn').textContent=KL[i][1];$(el,'#un').disabled=!hist.length||done;const sv=store.get('kldone',{});
    $(el,'#st').textContent=done?`¡Fuera en ${moves} pasos! Toca el tablero para el siguiente`:i===KL.length-1?'El clásico: paciencia':sv[i]!=null?`Tu mejor marca: ${sv[i]} pasos`:'Desliza las piezas hacia los huecos'};
  let st=null;
  bd.addEventListener('pointerdown',e=>{if(done){if(i<KL.length-1){load(i+1);sfx.pop()}return}const n=e.target.closest('.pc');if(!n)return;st={k:+n.dataset.k,n,x:e.clientX,y:e.clientY};try{bd.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  const end=e=>{if(!st)return;const s0=st;st=null;const dx=e.clientX-s0.x,dy=e.clientY-s0.y;if(Math.max(Math.abs(dx),Math.abs(dy))<14){
      const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>free(s0.k,a,b));if(opts.length!==1){s0.n.classList.remove('nope');void s0.n.offsetWidth;s0.n.classList.add('nope');return}move(s0,...opts[0]);return}
    const[a,b]=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(!free(s0.k,a,b)){sfx.bad();return}move(s0,a,b)};
  const move=(s0,a,b)=>{hist.push(P.map(p=>({...p})));const p=P[s0.k];p.x+=a;p.y+=b;moves++;pos(s0.n,p);sfx.move();
    if(p.t===1&&p.x===1&&p.y===3){done=true;s0.n.classList.add('out');const sv=store.get('kldone',{});if(sv[i]==null||moves<sv[i])sv[i]=moves;store.set('kldone',sv);win(moves<=KL[i][1]?'¡Perfecto: en el mínimo de pasos!':'¡Bloque fuera!')}upd()};
  bd.addEventListener('pointerup',end);bd.addEventListener('pointercancel',()=>{st=null});
  $(el,'#un').onclick=()=>{if(!hist.length)return;P=hist.pop();moves--;render();sfx.tap()};$(el,'#rs').onclick=()=>{sfx.tap();load(i)};
  load(i)}};

/* ===== Une los puntos ===== */
const flowGen=(N,maxP)=>{const DD=[[-1,0],[1,0],[0,-1],[0,1]];
  for(let t=0;t<3000;t++){const g=new Array(N*N).fill(-1),paths=[];
    const nb=i=>{const r=i/N|0,c=i%N,o=[];for(const[a,b]of DD){const rr=r+a,cc=c+b;if(rr>=0&&rr<N&&cc>=0&&cc<N)o.push(rr*N+cc)}return o};
    const freeDeg=i=>nb(i).filter(j=>g[j]<0).length;
    let guard=0;while(g.includes(-1)&&guard++<400){const fr=[...g.keys()].filter(i=>g[i]<0);fr.sort((a,b)=>freeDeg(a)-freeDeg(b)+(Math.random()-.5)*.6);const s=fr[0],id=paths.length,p=[s];g[s]=id;
      const L=3+Math.random()*(N+1)|0;while(p.length<L){const cand=nb(p[p.length-1]).filter(j=>g[j]<0);if(!cand.length)break;cand.sort((a,b)=>freeDeg(a)-freeDeg(b)+(Math.random()-.5)*1.2);const j=cand[0];g[j]=id;p.push(j)}paths.push(p)}
    // fusiona caminos cortos con extremos vecinos
    let changed=true;while(changed){changed=false;for(let a=0;a<paths.length;a++){const P=paths[a];if(!P||P.length>=3)continue;
        for(const endA of[0,1]){const ea=endA?P[P.length-1]:P[0];for(let b=0;b<paths.length&&!changed;b++){if(b===a||!paths[b])continue;const Q=paths[b];
            for(const endB of[0,1]){const eb=endB?Q[Q.length-1]:Q[0];if(nb(ea).includes(eb)){const A2=endA?P:P.slice().reverse(),B2=endB?Q.slice().reverse():Q;const M=A2.concat(B2);paths[a]=M;paths[b]=null;M.forEach(x=>g[x]=a);changed=true;break}}}if(changed)break}}}
    const ps=paths.filter(Boolean);if(ps.some(p=>p.length<3))continue;if(ps.length>maxP||ps.length<Math.max(3,N-2))continue;
    // evita extremos pegados
    if(ps.some(p=>nb(p[0]).includes(p[p.length-1])&&p.length<5))continue;
    return ps}return null};

G.flow={name:'Une los puntos',d:'Conecta cada pareja de colores sin cruzar caminos',p:'1',ac:'rose',cat:'puzles',
  help:'Arrastra desde un punto hasta el otro de su mismo color. Los caminos no se pueden cruzar y hay que llenar todo el tablero. Si pasas por encima de otro camino, lo cortas.',
  rec:()=>{const n=store.get('flowwins',0);return n?n+(n===1?' resuelto':' resueltos'):''},
  mount(el){
  const PAL=['#ff5b3a','#5b9dff','#ffc53d','#2cc4a0','#a58bff','#ff7aa8','#ff9a3a','#4ad6e8','#8bd94a','#e8e2d4','#c08a5a','#f06292'];
  let sz=store.get('flowsz','5'),N,E,path,done,drag=null,moves=0;
  el.innerHTML=head('',chip('cn','Unidos','0/0')+chip('fl','Lleno','0%'))+seg('sz',[['5','5×5'],['6','6×6'],['7','7×7'],['8','8×8']],sz)+`<div class="shell"><div class="fw" id="fw"><svg id="fs" aria-hidden="true"></svg></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="rs">Borrar caminos</button><button class="btn pri" id="nw">Otro tablero</button></div>`;
  const fw=$(el,'#fw');
  const make=()=>{N=+sz;const ps=flowGen(N,Math.min(PAL.length,N+2));E=ps.map(p=>[p[0],p[p.length-1]]);path=E.map(()=>[]);done=false;moves=0;
    fw.style.gridTemplateColumns=`repeat(${N},1fr)`;fw.querySelectorAll('i').forEach(x=>x.remove());for(let k=0;k<N*N;k++){const c=document.createElement('i');fw.insertBefore(c,$(el,'#fs'))}draw()};
  const owner=()=>{const o=new Array(N*N).fill(-1);path.forEach((p,k)=>p.forEach(x=>o[x]=k));E.forEach(([a,b],k)=>{o[a]=k;o[b]=k});return o};
  const complete=k=>{const p=path[k];return p.length>1&&((p[0]===E[k][0]&&p[p.length-1]===E[k][1])||(p[0]===E[k][1]&&p[p.length-1]===E[k][0]))};
  const draw=()=>{const o=owner(),cells=fw.querySelectorAll('i');cells.forEach((c,k)=>{c.style.background=o[k]>=0&&path[o[k]].includes(k)?PAL[o[k]]+'40':'';c.className=''});
    E.forEach(([a,b],k)=>{cells[a].className='dt';cells[b].className='dt';cells[a].style.setProperty('--c',PAL[k]);cells[b].style.setProperty('--c',PAL[k])});
    const S=$(el,'#fs');S.setAttribute('viewBox',`0 0 ${N} ${N}`);S.innerHTML=path.map((p,k)=>p.length>1?`<polyline points="${p.map(x=>`${x%N+.5},${(x/N|0)+.5}`).join(' ')}" stroke="${PAL[k]}"/>`:'').join('');
    const cn=E.filter((_,k)=>complete(k)).length,filled=o.filter((x,k)=>x>=0&&(path[x].includes(k)||E[x].includes(k))).length;
    $(el,'#cn').textContent=cn+'/'+E.length;$(el,'#fl').textContent=Math.round(filled/(N*N)*100)+'%';
    $(el,'#st').textContent=done?'¡Tablero completo!':cn===E.length?'Todo unido, pero quedan casillas vacías':'Arrastra desde un punto hasta su pareja'};
  const cellAt=(x,y)=>{const r=fw.getBoundingClientRect(),c=Math.floor((x-r.left)/r.width*N),w=Math.floor((y-r.top)/r.height*N);return c<0||c>=N||w<0||w>=N?-1:w*N+c};
  const adj=(a,b)=>Math.abs((a%N)-(b%N))+Math.abs((a/N|0)-(b/N|0))===1;
  fw.addEventListener('pointerdown',e=>{if(done)return;const c=cellAt(e.clientX,e.clientY);if(c<0)return;const ek=E.findIndex(x=>x.includes(c));
    if(ek>=0){path[ek]=[c];drag=ek}else{const k=path.findIndex(p=>p.includes(c));if(k<0)return;path[k]=path[k].slice(0,path[k].indexOf(c)+1);drag=k}
    try{fw.setPointerCapture(e.pointerId)}catch(_){}sfx.tap();draw();e.preventDefault()});
  fw.addEventListener('pointermove',e=>{if(drag==null)return;const c=cellAt(e.clientX,e.clientY);const p=path[drag];if(c<0||!p.length)return;const last=p[p.length-1];if(c===last||!adj(c,last))return;
    if(p.length>1&&p[p.length-2]===c){p.pop();draw();return}if(complete(drag))return;if(p.includes(c))return;
    const ek=E.findIndex(x=>x.includes(c));if(ek>=0&&ek!==drag)return;if(ek===drag&&c===p[0])return;
    const k=path.findIndex((q,j)=>j!==drag&&q.includes(c));if(k>=0)path[k]=path[k].slice(0,path[k].indexOf(c));
    p.push(c);if(complete(drag))sfx.pop();else A.sfx.tick?A.sfx.tick():0;draw()});
  const up=()=>{if(drag==null)return;drag=null;moves++;const o=owner();if(E.every((_,k)=>complete(k))&&o.every((x,k)=>x>=0&&(path[x].includes(k)))){done=true;store.set('flowwins',store.get('flowwins',0)+1);draw();win('¡Todo conectado!')}else draw()};
  fw.addEventListener('pointerup',up);fw.addEventListener('pointercancel',up);
  $(el,'#rs').onclick=()=>{path=E.map(()=>[]);done=false;sfx.tap();draw()};$(el,'#nw').onclick=()=>{sfx.pop();make()};
  $(el,'[data-seg=sz]').onclick=e=>{const x=e.target.closest('button');if(!x)return;sz=x.dataset.v;store.set('flowsz',sz);segOn(el,'sz',sz);make()};
  make()}};
})();
