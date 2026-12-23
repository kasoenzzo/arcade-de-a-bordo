/* Busca una salida en los solitarios (Klondike, celdas libres y araña). Se ejecuta en segundo plano: la función entera viaja a un Worker.
   Cada carta es un carácter: 48 + palo·13 + valor-1 (palos: picas, corazones, diamantes, tréboles). Cada columna es una cadena, de abajo arriba. */
window.SOLITA=function(){
const cc=(s,r)=>String.fromCharCode(48+s*13+r-1),S=x=>(x.charCodeAt(0)-48)/13|0,R=x=>(x.charCodeAt(0)-48)%13+1,rojo=x=>{const s=S(x);return s===1||s===2};
/* tablas para no recalcular palo, valor y color en cada consulta */
const su=new Uint8Array(128),ra=new Uint8Array(128),ro=new Uint8Array(128);for(let i=0;i<52;i++){su[48+i]=i/13|0;ra[48+i]=i%13+1;ro[48+i]=(i/13|0)===1||(i/13|0)===2?1:0}
const now=()=>performance.now();
/* búsqueda por haces: de cada tanda se quedan las W posiciones más prometedoras; si no sale, se repite con un haz mayor */
const haz=(ini,g,ms,anchos)=>{const fin=now()+ms,h0=g.h(ini);let completo=false,mejor=null;const via=q=>{const L=[];for(let z=q;z&&z.p;z=z.p)L.unshift([z.p.s,z.m]);return L},no=c=>({ok:false,completo:c,pasos:via(mejor)});
  for(const W of anchos){let lv=[{s:ini,p:null,m:null,h:0}],visto=new Set([g.key(ini)]),poda=false;if(g.win(ini))return{ok:true,pasos:[]};
    for(let d=0;d<700&&lv.length;d++){const nx=[];for(let a=0;a<lv.length;a++){const n=lv[a];if((a&31)===0&&now()>fin)return no(false);
        for(const[m,ns]of g.mov(n.s)){const k=g.key(ns);if(visto.has(k))continue;visto.add(k);const q={s:ns,p:n,m,h:g.h(ns)};if(g.win(ns))return{ok:true,pasos:via(q)};if(q.h<(mejor?mejor.h:h0-.5))mejor=q;nx.push(q)}}
      if(nx.length>W){poda=true;nx.sort((x,y)=>x.h-y.h);nx.length=W}lv=nx}
    if(!poda){completo=true;break}}
  return no(completo)};

/* ---- Klondike: {t:7 columnas, d:tapadas por columna, f:4 cuentas, a:mazo+descarte en orden de robo, w:cartas en el descarte, k:cuántas se roban} ---- */
const kl={
  /* con todo boca arriba la partida se termina sola */
  win:s=>s.d.every(x=>!x),
  key:s=>{const L=s.t.map((p,i)=>s.d[i]+p);L.sort();return L.join('|')+(s.k===1?'':'#'+s.w)+'/'+s.f.join()},
  h:s=>{let v=0;for(let i=0;i<7;i++){v+=s.d[i]*(7+s.d[i]*.6);const p=s.t[i];if(!p)v-=3;/* cartas que tapan a otra menor de su palo */for(let j=s.d[i];j<p.length;j++){const c=p.charCodeAt(j);if(ra[c]<=s.f[su[c]]+2)v+=(p.length-1-j)*.7}}v+=s.a.length*2.2;const T=s.f[0]+s.f[1]+s.f[2]+s.f[3];v-=T*1.1;v+=(Math.max(...s.f)-Math.min(...s.f))*.8;return v},
  /* cartas del mazo a las que se llega, con los toques que cuestan */
  llega:s=>{const n=s.a.length,o=[],v=new Set();const add=(i,t)=>{if(i>=0&&!v.has(i)){v.add(i);o.push([i,t])}};if(!n)return o;add(s.w-1,0);let p=s.w,t=0;while(p<n){p=Math.min(n,p+s.k);t++;add(p-1,t)}t++;p=0;while(p<n){p=Math.min(n,p+s.k);t++;add(p-1,t)}return o},
  mov:s=>{const o=[],{t,d,f,a}=s,up=c=>ra[c]===f[su[c]]+1,tops=t.map(p=>p?p.charCodeAt(p.length-1):0);
    const saca=(i,j)=>{const T=t.slice(),D=d;T[i]=t[i].slice(0,j);let E=D;if(j>0&&D[i]===j){E=D.slice();E[i]=j-1}return[T,E]};const sube=c=>{const F=f.slice();F[su[c]]++;return F};
    const lr=Math.min(f[1],f[2]),lb=Math.min(f[0],f[3]);
    /* subir una carta que ya no hace falta abajo nunca perjudica */
    for(let i=0;i<7;i++){const c=tops[i];if(c&&up(c)&&(ra[c]<=2||(ro[c]?lb:lr)>=ra[c]-1)){const[T,E]=saca(i,t[i].length-1);return[[['t',i,t[i].length-1,'f',su[c],0],{...s,t:T,d:E,f:sube(c)}]]}}
    for(let i=0;i<7;i++){const c=tops[i];if(c&&up(c)){const[T,E]=saca(i,t[i].length-1);o.push([['t',i,t[i].length-1,'f',su[c],0],{...s,t:T,d:E,f:sube(c)}])}}
    let vac=-1;for(let k=0;k<7;k++)if(!t[k]){vac=k;break}
    const cabe=(c,k)=>tops[k]&&ra[tops[k]]===ra[c]+1&&ro[tops[k]]!==ro[c];
    /* reyes que todavía no están en el fondo de una columna */
    let reyes=0;for(let i=0;i<7;i++)for(let j=Math.max(1,0);j<t[i].length;j++)if(ra[t[i].charCodeAt(j)]===13)reyes++;for(let i=0;i<a.length;i++)if(ra[a.charCodeAt(i)]===13)reyes++;
    for(let i=0;i<7;i++){const p=t[i];for(let j=d[i];j<p.length;j++){const c=p.charCodeAt(j),ent=j===d[i];if(!ent&&!up(p.charCodeAt(j-1)))continue;if(ent&&j===0&&!reyes)continue;
        for(let k=0;k<7;k++){if(k===i)continue;if(t[k]?cabe(c,k):(k===vac&&ra[c]===13&&j>0)){const[T,E]=saca(i,j);T[k]=t[k]+p.slice(j);o.push([['t',i,j,'t',k,0],{...s,t:T,d:E}])}}}}
    for(const[i,n]of kl.llega(s)){const c=a.charCodeAt(i),A=a.slice(0,i)+a.slice(i+1);if(up(c))o.push([['w',0,0,'f',su[c],n],{...s,a:A,w:i,f:sube(c)}]);
      for(let k=0;k<7;k++)if(t[k]?cabe(c,k):(k===vac&&ra[c]===13)){const T=t.slice();T[k]=t[k]+a[i];o.push([['w',0,0,'t',k,n],{...s,t:T,a:A,w:i}])}}
    /* bajar una carta de las pilas de arriba solo si sirve para colocar otra encima */
    for(let q=0;q<4;q++)if(f[q]>2){const c=48+q*13+f[q]-1;for(let k=0;k<7;k++)if(cabe(c,k)){const r=ra[c]-1,sirve=x=>ra[x]===r&&ro[x]!==ro[c];let si=false;for(let i=0;i<7&&!si;i++)if(i!==k&&t[i]&&sirve(t[i].charCodeAt(d[i])))si=true;if(!si)for(const[i]of kl.llega(s))if(sirve(a.charCodeAt(i))){si=true;break}if(si){const T=t.slice(),F=f.slice();T[k]=t[k]+String.fromCharCode(c);F[q]--;o.push([['f',q,0,'t',k,0],{...s,t:T,f:F}])}}}
    return o}};

/* ---- Celdas libres: {t:8 columnas, c:cartas en celdas, f:4 cuentas} ---- */
const fauto=(t,c,f)=>{let m=true;while(m){m=false;const lr=Math.min(f[1],f[2]),lb=Math.min(f[0],f[3]);for(let k=0;k<8+c.length;k++){const x=k<8?(t[k]?t[k].charCodeAt(t[k].length-1):0):c.charCodeAt(k-8);if(!x||ra[x]!==f[su[x]]+1||!(ra[x]<=2||(ro[x]?lb:lr)>=ra[x]-1))continue;f[su[x]]++;if(k<8)t[k]=t[k].slice(0,-1);else c=c.slice(0,k-8)+c.slice(k-7);m=true;break}}return c};
const fc={
  win:s=>s.f[0]+s.f[1]+s.f[2]+s.f[3]===52,key:s=>{const L=s.t.slice();L.sort();return L.join('|')+'#'+[...s.c].sort().join('')},
  h:s=>{let v=0;const T=s.f[0]+s.f[1]+s.f[2]+s.f[3];v-=T*2;v+=s.c.length*2.2;for(const p of s.t){if(!p){v-=3.5;continue}let min=99;for(let j=0;j<p.length;j++){const c=p.charCodeAt(j);/* cartas que hay encima de la próxima que hace falta */if(ra[c]===s.f[su[c]]+1)v+=(p.length-1-j)*2.4;else if(ra[c]===s.f[su[c]]+2)v+=(p.length-1-j)*.9;if(min<ra[c])v+=1.1;if(ra[c]<min)min=ra[c];if(j&&!(ra[c]+1===ra[p.charCodeAt(j-1)]&&ro[c]!==ro[p.charCodeAt(j-1)]))v+=.7}}return v},
  mov:s=>{const o=[],{t,c,f}=s;const pon=(m,T,C,F)=>{C=fauto(T,C,F);o.push([m,{t:T,c:C,f:F}])};let e=0,vac=-1;for(let k=0;k<8;k++)if(!t[k]){e++;if(vac<0)vac=k}const fr=4-c.length;
    for(let i=0;i<8;i++){const p=t[i];if(!p)continue;const x=p.charCodeAt(p.length-1);if(ra[x]===f[su[x]]+1){const T=t.slice(),F=f.slice();T[i]=p.slice(0,-1);F[su[x]]++;pon(['t',i,p.length-1,'f',su[x]],T,c,F)}
      for(let j=p.length-1;j>=0;j--){if(j<p.length-1){const a=p.charCodeAt(j),b=p.charCodeAt(j+1);if(ro[a]===ro[b]||ra[a]!==ra[b]+1)break}const y=p.charCodeAt(j),n=p.length-j;
        for(let k=0;k<8;k++){if(k===i)continue;if(t[k]){const z=t[k].charCodeAt(t[k].length-1);if(ra[z]!==ra[y]+1||ro[z]===ro[y]||n>(fr+1)<<e)continue}else if(k!==vac||j===0||n>(fr+1)<<(e-1))continue;const T=t.slice();T[i]=p.slice(0,j);T[k]=t[k]+p.slice(j);pon(['t',i,j,'t',k],T,c,f.slice())}}
      if(fr>0){const T=t.slice();T[i]=p.slice(0,-1);pon(['t',i,p.length-1,'c',0],T,c+p[p.length-1],f.slice())}}
    for(let q=0;q<c.length;q++){const x=c.charCodeAt(q),C=c.slice(0,q)+c.slice(q+1);if(ra[x]===f[su[x]]+1){const F=f.slice();F[su[x]]++;pon(['c',c[q],0,'f',su[x]],t.slice(),C,F)}
      for(let k=0;k<8;k++){if(t[k]){const z=t[k].charCodeAt(t[k].length-1);if(ra[z]!==ra[x]+1||ro[z]===ro[x])continue}else if(k!==vac)continue;const T=t.slice();T[k]=t[k]+c[q];pon(['c',c[q],0,'t',k],T,C,f.slice())}}
    return o}};

/* ---- Araña: {t:10 columnas, d:tapadas, a:mazo (se reparte por el final), n:escaleras retiradas} ---- */
const spLimpia=(t,d)=>{let n=0;for(let k=0;k<10;k++){const p=t[k];if(p.length-d[k]<13)continue;const j=p.length-13;let ok=ra[p.charCodeAt(j)]===13;for(let i=j;ok&&i<p.length-1;i++){const a=p.charCodeAt(i),b=p.charCodeAt(i+1);if(b!==a-1)ok=false}if(ok){t[k]=p.slice(0,j);if(j>0&&d[k]===j)d[k]--;n++}}return n};
const sp={
  win:s=>s.n===8,key:s=>{const L=s.t.map((p,i)=>s.d[i]+p);L.sort();return L.join('|')+'#'+s.a.length},
  h:s=>{let v=-s.n*46;for(let k=0;k<10;k++){const p=s.t[k],d=s.d[k];if(!p){v-=9;continue}v+=d*7+(d?2:0);let run=1;for(let j=d+1;j<p.length;j++){const a=p.charCodeAt(j-1),b=p.charCodeAt(j);if(b===a-1){run++;v-=.25*run}else{run=1;v+=ra[a]===ra[b]+1?2.2:ra[b]>ra[a]?5.5:4.2}}if(!d&&ra[p.charCodeAt(0)]===13)v-=1.5}return v+s.a.length*.35},
  mov:s=>{const o=[],{t,d}=s;let vac=-1;for(let k=0;k<10;k++)if(!t[k]){vac=k;break}
    for(let i=0;i<10;i++){const p=t[i];for(let j=p.length-1;j>=d[i];j--){if(j<p.length-1&&p.charCodeAt(j+1)!==p.charCodeAt(j)-1)break;const c=p.charCodeAt(j);/* si la de encima ya es la siguiente de su palo, solo se parte para juntarla con otra igual de buena */const lig=j>d[i]&&p.charCodeAt(j-1)===c+1&&ra[c]<13;
        for(let k=0;k<10;k++){if(k===i)continue;if(t[k]){const z=t[k].charCodeAt(t[k].length-1);if(ra[z]!==ra[c]+1)continue;if(lig&&z!==c+1)continue}else if(k!==vac||j===0)continue;
          const T=t.slice(),D=d.slice();T[i]=p.slice(0,j);T[k]=t[k]+p.slice(j);if(j>0&&D[i]===j)D[i]--;const n=spLimpia(T,D);o.push([['t',i,j,'t',k],{t:T,d:D,a:s.a,n:s.n+n}])}}}
    if(s.a&&vac<0){const T=t.slice(),D=d.slice();for(let k=0;k<10;k++)T[k]=t[k]+s.a[s.a.length-1-k];const n=spLimpia(T,D);o.push([['s'],{t:T,d:D,a:s.a.slice(0,-10),n:s.n+n}])}
    return o}};
const J={kl:[kl,[60,350,1600,6000]],fc:[fc,[30,160,800,4000]],sp:[sp,[25,120,600,2500]]};
return{cc,resuelve:(j,s,ms,anchos)=>haz(s,J[j][0],ms,anchos||J[j][1]),juegos:J}};
