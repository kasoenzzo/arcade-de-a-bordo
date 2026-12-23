/* Medallas: cada juego tiene tres metas (bronce, plata y oro).
   v: valor actual · g: metas · u: unidad [uno, varios] · low: gana quien hace menos */
(()=>{
const A=ARC,{store,fmt,G}=A,S=(k,d=0)=>+store.get(k,d)||0;
const wins=id=>((store.get('prog',{})||{}).wbg||{})[id]||0;
const PT=['punto','puntos'],VI=['victoria','victorias'],RE=['resuelto','resueltos'],LV=['nivel','niveles'];
const M={};
const best=(id,k,g,u=PT,low)=>M[id]={v:()=>S(k),g,u,low};
/* juegos de puntos */
best('plane','planebest',[5,15,40]);best('blocks','blocksbest',[1000,5000,20000]);best('stack','stackbest',[10,20,40],['piso','pisos']);
best('bub','bubbest',[500,2000,6000]);best('inv','invbest',[500,2500,8000]);best('ast','astbest',[1000,4000,12000]);
best('run','runbest',[200,800,2500],['metro','metros']);best('cross','crossbest',[100,400,1200]);best('moles','molebest',[150,300,450]);
best('golf','golfbest',[36,30,25],['golpe','golpes'],true);best('snake','snakebest',[10,25,50]);best('bricks','brickbest',[400,1500,4000]);
best('cave','cavebest',[150,500,1200],['metro','metros']);best('jump','jumpbest',[100,400,1000],['metro','metros']);best('fruit','fruitbest',[20,60,150]);
best('def','defbest',[300,1200,4000]);best('pop','popbest',[40,80,130]);best('cars','carsbest',[15,40,100]);best('cswitch','cswbest',[5,15,40],['estrella','estrellas']);
best('knife','knifebest',[15,40,90]);best('toss','tossbest',[3,8,20],['seguida','seguidas']);best('tiles','tilesbest',[30,80,160],['tecla','teclas']);
best('hoop','hoopbest',[8,18,30],['canasta','canastas']);best('pen','penbest',[5,7,9],['gol','goles']);
best('gems','gemsbest',[2000,5000,10000]);best('n2048','2048best',[2000,8000,20000]);best('peg','pegbest',[6,3,1],['ficha','fichas'],true);
best('anag','anabest2',[60,110,160]);best('calc','calcbest',[10,20,35],['acierto','aciertos']);best('simon','simonbest',[5,9,14],['ronda','rondas']);
best('caps','capsbest',[5,8,10],['acierto','aciertos']);best('series','serbest',[5,8,10],['acierto','aciertos']);best('stroop','stroopbest',[15,30,45]);
best('vmem','vmembest',[5,9,13],LV);best('peaks','peaksbest',[1500,4000,9000]);M.cgolf={v:()=>S('cgolfplayed')?35-S('cgolfbest',35):0,g:[28,33,35],u:['carta recogida','cartas recogidas']};best('hilo','hilobest',[5,9,14],['seguida','seguidas']);
best('dice','dicebest',[150,220,280]);best('vpoker','vpbest',[150,300,1000],['ficha','fichas']);best('darts','dartbest',[150,260,400]);best('bowl','bowlbest',[110,150,200]);
best('bj','bjtop',[1500,2500,5000],['ficha','fichas']);best('siete','smtop',[700,1000,2000],['ficha','fichas']);
M.schulte={v:()=>S('sch5')/1000,g:[60,35,22],u:['segundo','segundos'],low:true};
M.duel={v:()=>S('duelbest'),g:[400,300,220],u:['ms','ms'],low:true};
/* juegos por niveles */
best('soko','sokolv',[3,15,40],LV);best('ice','icelv',[3,10,25],LV);best('sort','sortlv',[3,12,30],LV);
M.rush={v:()=>Object.keys(store.get('rushdone',{})).length,g:[3,12,31],u:LV};M.klot={v:()=>Object.keys(store.get('kldone',{})).length,g:[2,8,24],u:LV};
M.maze={v:()=>S('mzlv',1)-1,g:[3,8,16],u:LV};M.lights={v:()=>S('lolv',1)-1,g:[3,10,25],u:LV};best('hanoi','hanoimax',[4,5,7],['disco','discos']);
/* juegos de resolver */
best('sudoku','sdkwins',[1,8,30],RE);best('nono','ngwins',[1,8,30],RE);best('mind','mmwins',[1,8,30],RE);best('mahjong','mjwins',[1,8,30],VI);best('flood','flwins2',[1,8,30],VI);
best('pipes','pipewins',[1,8,30],RE);best('bin','binwins',[1,8,30],RE);best('kk','kkwins',[1,8,30],RE);best('flow','flowwins',[1,10,40],RE);
best('hang','hgwins',[3,15,50],['palabra','palabras']);best('ws','wswins',[1,8,25],['sopa','sopas']);best('cifras','cifexact',[1,8,25],['exacta','exactas']);best('t24','t24wins',[1,10,40],RE);
M.word={v:()=>(store.get('wdstats',{w:0})||{}).w||0,g:[1,10,40],u:['palabra','palabras']};
best('draw','drawrounds',[2,12,40],['ronda','rondas']);
/* el resto: partidas ganadas */
const W=id=>M[id]||(M[id]={v:()=>wins(id),g:[1,6,20],u:VI});
const NAME=['','bronce','plata','oro'];
const txt=(m,n)=>`${fmt(n)} ${m.u[n===1?0:1]}`;
/* estado de un juego: nivel alcanzado, metas y lo que falta */
const medal=id=>{const m=W(id),v=m.v(),ok=g=>m.low?v>0&&v<=g:v>=g;let lv=0;while(lv<3&&ok(m.g[lv]))lv++;
  return{lv,v,goals:m.g.map(g=>(m.low?(g===1&&id==='peg'?'':'≤ '):'')+txt(m,g)),name:NAME[lv],next:lv<3?NAME[lv+1]:'',goal:lv<3?(m.low?'como mucho '+txt(m,m.g[lv]):txt(m,m.g[lv])):''}};
const icon=(lv,on=true)=>`<i class="mdl m${lv}${on?'':' mno'}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5.2l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6L5.4 10l4.6-.6z"/></svg></i>`;
/* devuelve la medalla nueva (o null) comparando con lo ya apuntado */
const claim=id=>{const all=store.get('medals',{})||{},m=medal(id),old=all[id]||0;if(m.lv<=old)return null;all[id]=m.lv;store.set('medals',all);return m};
const count=()=>{const c=[0,0,0,0];for(const id in G)if(G[id].cat)c[medal(id).lv]++;return c};
if(store.get('medals',null)==null){const all={};for(const id in G){const l=medal(id).lv;if(l)all[id]=l}store.set('medals',all)}
A.toMedal=n=>'Para '+(n==='plata'?'la ':'el ')+n;A.medal=medal;A.medalIcon=icon;A.medalClaim=claim;A.medalCount=count;A.MEDALS=NAME;
})();
