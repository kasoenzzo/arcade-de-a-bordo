/* Portada, menú, navegación y modo sin conexión */
(()=>{
const A=ARC,{store,$,G,I,sfx,clamp,toast,win}=A;
const app=document.getElementById('app');
/* la navegación y los avisos no se detienen con la pausa de los juegos */
const setTimeout=A.after0;
const CATS=[['arcade','Arcade','Reflejos para el despegue'],['puzles','Puzles','Para pensar con calma a 10.000 metros'],['mente','Palabras y memoria','Para poner la cabeza en marcha'],['cartas','Cartas y dados','Solitarios, 21 y dados'],['estrategia','Estrategia','Ajedrez, damas y batallas navales'],['dos','Cara a cara','Dos personas en el mismo móvil, cada una en un extremo']];
const ORDER=['plane','blocks','stack','bub','inv','ast','run','cross','moles','golf','snake','bricks','gems','mahjong','soko','n2048','sudoku','minas','p15','lights','mind','nono','flood','maze','hanoi','word','hang','ws','cifras','anag','calc','mem','simon','sol','spider','free','brisca','siete','bj','dice','chess','drafts','fleet','domino','gomoku','mancala','rev','hockey','pong','darts','bowl','oca','duel','ttt','c4','dots','pipes','sort','peg','rush','ice','bin','kk','klot','flow','cave','jump','fruit','def','pop','cars','cswitch','knife','toss','tiles','hoop','pen','caps','t24','stroop','series','schulte','vmem','pyr','cgolf','peaks','cinq','eights','hilo','vpoker','farkle','mill','hex','ataxx','uttt','snl','pig','tug','draw','nim'];

/* ---- Ilustraciones de cada juego ---- */
const T=(x,y,t,s,f,w)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Lilita,system-ui" font-size="${(s*1.16).toFixed(1)}" fill="${f}">${t}</text>`;
const R=(x,y,w,h,f,r)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r==null?4:r}" fill="${f}"/>`;
const c={r:'#ff5b3a',j:'#2cc4a0',s:'#ffc53d',b:'#5b9dff',l:'#a58bff',p:'#ff7aa8',i:'#f4f1ea',k:'#0b0c12',d:'#2a2f42',e:'#394057'};
const ART={
moles:`${[0,1,2].map(i=>`<ellipse cx="${46+i*34}" cy="74" rx="14" ry="5" fill="#0b0c12"/>`).join('')}<path d="M68 74v-20a12 12 0 0 1 24 0v20z" fill="#8a5a3a"/><circle cx="75" cy="52" r="2" fill="#111"/><circle cx="85" cy="52" r="2" fill="#111"/><ellipse cx="80" cy="58" rx="4" ry="3" fill="${c.p}"/><rect x="96" y="18" width="10" height="26" rx="3" fill="${c.s}" transform="rotate(30 100 30)"/><rect x="88" y="12" width="26" height="12" rx="4" fill="${c.r}" transform="rotate(30 100 18)"/>`,
calc:`${R(44,12,72,30,c.j,8)}${T(80,27,'7 × 8',13,c.k)}${[1,2,3,4,5,6].map((n,i)=>R(44+(i%3)*25,48+Math.floor(i/3)*20,22,17,'#fff4d6',4)+T(55+(i%3)*25,56.5+Math.floor(i/3)*20,n,9,c.k)).join('')}`,
anag:`${['A','V','I','O','N'].map((l,i)=>`<g transform="rotate(${(i*23)%13-6} ${40+i*20} 48)">${R(31+i*20,36,18,22,'#fff4d6',4)}${T(40+i*20,47,l,11,c.k)}</g>`).join('')}<path d="M40 74h80" stroke="${c.l}" stroke-width="3" stroke-dasharray="12 6"/>`,
darts:`${[34,28,20,14,6].map((r,i)=>`<circle cx="76" cy="48" r="${r}" fill="${['#16171d','#c8372d','#efe6d0','#2f8a4a','#c8372d'][i]}"/>`).join('')}<path d="M96 30l18-14" stroke="${c.s}" stroke-width="3"/><path d="M114 16l6-2-2 6" fill="${c.s}"/><path d="M78 46l18-16" stroke="#fff" stroke-width="2"/>`,
bowl:`${R(54,4,52,88,'#e7b373',3)}${[[80,20],[72,30],[88,30],[64,40],[80,40],[96,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff"/><rect x="${x-3}" y="${y-1}" width="6" height="2" fill="${c.r}"/>`).join('')}<circle cx="76" cy="76" r="9" fill="#1d3a82"/>`,
brisca:`${[[-10,58,1,0],[2,82,3,2],[14,106,12,1]].map(([a,x,r,s])=>`<g transform="rotate(${a} ${x} 90)">${R(x-18,12,36,56,'#fbf8f1',5)}${T(x-10,22,r,9,['#c9930f','#c8372d','#2b6cd4'][s])}<g transform="translate(${x} 44)">${['<circle r="8" fill="#f4c430" stroke="#a8780c" stroke-width="2"/>','<path d="M-7-8h14c0 7-3 10-7 10S-7-1-7-8zM-1.6 2h3.2v4h3.4v2.5h-10V6h3.4z" fill="#c8372d"/>','<path d="M0-11l2.6 3.4V4h-5.2V-7.6zM-6.5 4h13v2.4h-13zM-1.6 6.4h3.2V11h-3.2z" fill="#2b6cd4"/>'][s]}</g></g>`).join('')}`,
siete:`${[[-8,64,7,0],[8,96,10,3]].map(([a,x,r,s])=>`<g transform="rotate(${a} ${x} 90)">${R(x-18,14,36,56,'#fbf8f1',5)}${T(x-10,24,r,9,['#c9930f','#2f8a4a'][s?1:0])}<g transform="translate(${x} 46)">${s?'<path d="M-1.5 11-3.5-5c-.5-3.5 1.5-6.5 4.5-6.5S5-8.5 3.6-5L1.5 11z" fill="#2f8a4a"/>':'<circle r="8" fill="#f4c430" stroke="#a8780c" stroke-width="2"/>'}</g></g>`).join('')}${T(128,20,'7½',13,c.s)}`,
cross:`${R(30,8,100,80,'#3a3f4f',6)}${R(30,8,100,14,'#1d2130',0)}${[0,1,2].map(i=>R(44+i*30,10,14,10,c.s,2)).join('')}${R(30,74,100,14,'#2f8a4a',0)}${R(40,30,28,12,c.s,3)}${R(84,50,34,12,c.b,3)}<circle cx="80" cy="78" r="5" fill="${c.p}"/>`,
stack:`${[0,1,2,3,4].map(i=>R(52+((i*13)%17)-8,74-i*14,56-i*2,12,`hsl(${i*14+190} 75% 60%)`,2)).join('')}${R(84,12,52,12,'hsl(260 75% 60%)',2)}<path d="M110 30v8" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>`,
ast:`<path d="M44 30l10-8 12 4 4 12-8 10-14-2z" fill="none" stroke="${c.l}" stroke-width="3"/><path d="M110 62l8-6 9 3 2 9-7 6-10-3z" fill="none" stroke="${c.l}" stroke-width="3"/><path d="M80 70l14-6-6 14z" fill="none" stroke="${c.i}" stroke-width="3" stroke-linejoin="round"/><path d="M96 56l10-12" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>`,
pong:`${R(40,6,80,84,'#0b0f1c',8)}<path d="M40 48h80" stroke="#ffffff33" stroke-dasharray="5 5"/>${R(62,12,36,6,c.b,3)}${R(66,78,36,6,c.r,3)}<circle cx="92" cy="40" r="4" fill="#fff"/>`,
hanoi:`<path d="M40 82h80" stroke="#5a4a3a" stroke-width="4"/>${[44,80,116].map(x=>`<rect x="${x-2}" y="24" width="4" height="58" fill="#5a4a3a"/>`).join('')}${R(26,70,36,10,c.r,5)}${R(30,60,28,10,c.s,5)}${R(34,50,20,10,c.j,5)}${R(104,70,24,10,c.b,5)}`,
cifras:`${R(50,8,60,26,c.s,6)}${T(80,21,'952',15,c.k)}${[25,100,7,3,8,2].map((n,i)=>R(32+(i%3)*34,42+Math.floor(i/3)*24,30,20,'#fff4d6',5)+T(47+(i%3)*34,52+Math.floor(i/3)*24,n,10,c.k)).join('')}`,
soko:`${[0,1,2,3,4].map(x=>R(40+x*16,14,16,16,'#6b4a2f',0)+R(40+x*16,78,16,16,'#6b4a2f',0)).join('')}${R(40,30,16,48,'#6b4a2f',0)}${R(104,30,16,48,'#6b4a2f',0)}${R(58,40,14,14,'#e0a95b',3)}<circle cx="92" cy="47" r="4" fill="${c.s}"/><circle cx="64" cy="70" r="6" fill="${c.p}"/>`,
domino:`<g transform="rotate(-10 70 48)">${R(36,30,56,28,'#f7f4ee',5)}<path d="M64 32v24" stroke="#c9c1b3" stroke-width="2"/>${[[46,38],[54,50],[72,38],[82,38],[72,50],[82,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${c.k}"/>`).join('')}</g><g transform="rotate(12 110 48)">${R(98,22,28,52,'#f7f4ee',5)}<path d="M100 48h24" stroke="#c9c1b3" stroke-width="2"/><circle cx="112" cy="35" r="2.6" fill="${c.k}"/><circle cx="106" cy="58" r="2.6" fill="${c.k}"/><circle cx="118" cy="66" r="2.6" fill="${c.k}"/></g>`,
oca:`${Array.from({length:21},(_,i)=>R(30+(i%7)*15,14+Math.floor(i/7)*24,13,20,[5,9,14,18].includes(i+1)?c.s:'#2a3b6b',3)).join('')}<path d="M88 74c6-10 18-10 22-2-4 2-8 2-10 6 4 2 2 8-6 8-8 0-10-6-6-12z" fill="#fff"/><circle cx="105" cy="70" r="1.6" fill="${c.k}"/><circle cx="50" cy="82" r="5" fill="${c.r}"/>`,
gems:`${[[0,0,'#ff5b3a','c'],[1,0,'#5b9dff','d'],[2,0,'#ff5b3a','c'],[0,1,'#ffc53d','s'],[1,1,'#ff5b3a','c'],[2,1,'#2cc4a0','t'],[0,2,'#a58bff','d'],[1,2,'#ff5b3a','c'],[2,2,'#ffc53d','s']].map(([x,y,f,k])=>{const cx=56+x*24,cy=20+y*26;return k==='c'?`<circle cx="${cx}" cy="${cy}" r="10" fill="${f}"/>`:k==='d'?`<path d="M${cx} ${cy-11}l11 11-11 11-11-11z" fill="${f}"/>`:k==='s'?R(cx-9,cy-9,18,18,f,5):`<path d="M${cx} ${cy-10}l10 18h-20z" fill="${f}"/>`}).join('')}<path d="M80 10v64" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" opacity=".5"/>`,
bub:`${[[0,0,c.r],[1,0,c.b],[2,0,c.b],[3,0,c.s],[4,0,c.j],[0.5,1,c.r],[1.5,1,c.b],[2.5,1,c.s],[3.5,1,c.s]].map(([x,y,f])=>`<circle cx="${38+x*21}" cy="${16+y*18}" r="10" fill="${f}"/>`).join('')}<path d="M80 86 L100 44" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" opacity=".6"/><circle cx="80" cy="84" r="9" fill="${c.s}"/>`,
mahjong:`${[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]].map(([x,y])=>`<rect x="${42+x*26}" y="${18+y*32}" width="24" height="30" rx="4" fill="#b9ae98"/><rect x="${40+x*26}" y="${15+y*32}" width="24" height="30" rx="4" fill="#f7f4ee"/>`).join('')}<rect x="57" y="27" width="24" height="30" rx="4" fill="#b9ae98"/><rect x="54" y="23" width="24" height="30" rx="4" fill="#f7f4ee" stroke="${c.s}" stroke-width="2"/>${T(66,38,'3',12,c.r)}${T(104,30,'5',12,c.b)}${T(78,79,'中',11,c.s,800)}`,
spider:`${[0,1,2,3,4].map(i=>`<g transform="rotate(${-16+i*8} 80 110)">${R(64,16,32,46,'#f7f4ee',5)}${T(73,26,['K','Q','J','10','9'][i],9,c.k)}<text x="86" y="54" font-size="14" text-anchor="middle" fill="${c.k}">♠\uFE0E</text></g>`).join('')}`,
maze:`${R(40,8,80,80,'#0e1322',8)}<path d="M40 24h50M60 24v20h40M110 8v32M40 60h30v-16M90 60h30M80 60v28M100 76h20" stroke="#8fa3d9" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 16h30v18h30v16" stroke="${c.j}" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/><circle cx="110" cy="50" r="5" fill="${c.j}"/><path d="M110 70l2.5 5h5l-4 3.5 1.5 5.5-5-3-5 3 1.5-5.5-4-3.5h5z" fill="${c.s}"/>`,
golf:`${R(30,8,100,80,'#2f9e6e',10)}${[0,1,2].map(i=>R(30,14+i*24,100,10,'#ffffff12',0)).join('')}${R(30,46,62,9,'#5a3b26',2)}<circle cx="106" cy="26" r="5" fill="#0b0c12"/><path d="M107 26V6" stroke="#fff" stroke-width="2"/><path d="M108 6l12 4-12 4z" fill="${c.s}"/><circle cx="60" cy="74" r="5" fill="#fff"/><path d="M60 74l30-30" stroke="${c.s}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
inv:`${['00100100','00011000','00111100','01011010','11111111','10100101'].map((row,i)=>[...row].map((v,j)=>v==='1'?R(52+j*7,8+i*6,7,6,c.l,0):'').join('')).join('')}${R(76,52,4,10,c.i,1)}<path d="M78 66l12 20H66z" fill="#5be0c0"/>`,
run:`${R(10,74,140,4,'#ffc53d55',1)}<circle cx="56" cy="34" r="7" fill="${c.i}"/>${R(49,42,14,16,c.r,3)}<path d="M52 58l-8 14M60 58l10 12" stroke="${c.i}" stroke-width="5" stroke-linecap="round"/>${R(98,52,22,22,c.r,3)}${R(104,47,8,5,c.k,1)}${R(124,60,18,14,c.b,3)}`,
free:`${[[-10,52,'7','♥\uFE0E',c.r],[2,84,'8','♣\uFE0E',c.k],[12,114,'9','♦\uFE0E',c.r]].map(([a,x,r,s,f])=>`<g transform="rotate(${a} ${x} 90)">${R(x-20,10,40,56,'#f7f4ee',6)}${T(x-10,22,r,11,f)}<text x="${x+6}" y="56" text-anchor="middle" font-size="18" fill="${f}">${s}</text></g>`).join('')}${[0,1,2,3].map(i=>R(26+i*30,72,26,18,'#ffffff18',4)).join('')}`,
bj:`<g transform="rotate(-8 64 50)">${R(42,14,40,56,'#f7f4ee',6)}${T(52,26,'A',11,c.k)}<text x="66" y="60" text-anchor="middle" font-size="20" fill="${c.k}">♠\uFE0E</text></g><g transform="rotate(8 98 50)">${R(78,18,40,56,'#f7f4ee',6)}${T(88,30,'K',11,c.r)}<text x="102" y="64" text-anchor="middle" font-size="20" fill="${c.r}">♥\uFE0E</text></g>${T(128,20,'21',12,c.s)}`,
dice:`${[[44,30,5,-10],[86,24,3,8],[64,58,6,4]].map(([x,y,v,a])=>`<g transform="rotate(${a} ${x+15} ${y+15})">${R(x,y,30,30,'#f7f4ee',7)}${({3:[[0,0],[1,1],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]})[v].map(([i,j])=>`<circle cx="${x+7+i*8}" cy="${y+7+j*8}" r="2.6" fill="${c.k}"/>`).join('')}</g>`).join('')}`,
ws:`${'MALETAXQVUELOPRNUBESZ'.slice(0,21).split('').map((l,i)=>`${[0,1,2,3,4,5].includes(i)?R(30+(i%7)*15,14+Math.floor(i/7)*22,14,18,c.j,3):''}${T(37+(i%7)*15,23+Math.floor(i/7)*22,l,10,[0,1,2,3,4,5].includes(i)?c.k:c.i)}`).join('')}`,
nono:`${[[0,1,1,0],[1,1,1,1],[1,0,0,1],[1,1,1,1]].map((row,i)=>row.map((v,j)=>R(66+j*16,24+i*16,14,14,v?c.i:'#323854',2)).join('')).join('')}${T(56,31,'2',8,c.b)}${T(56,47,'4',8,c.b)}${T(54,63,'1 1',8,c.b)}${T(56,79,'4',8,c.b)}`,
flood:`${Array.from({length:30},(_,i)=>R(40+(i%6)*14,13+Math.floor(i/6)*14,14,14,[c.r,c.b,c.s,c.j,c.l,c.p][(i*7+Math.floor(i/6)*3)%6]==null?c.r:([0,1,2,6,7,12].includes(i)?c.p:[c.r,c.b,c.s,c.j,c.l,c.p][(i*7+Math.floor(i/6)*3)%6]),0)).join('')}`,
gomoku:`${R(40,8,80,80,'#d9b77e',6)}${[0,1,2,3,4].map(k=>`<path d="M${48+k*16} 16v64M48 ${16+k*16}h64" stroke="#6b4f2a" stroke-width="1"/>`).join('')}${[[0,0],[1,1],[2,2],[3,3]].map(([i,j])=>`<circle cx="${48+i*16}" cy="${16+j*16}" r="6.5" fill="#0b0c12"/>`).join('')}${[[2,1],[3,1],[1,3]].map(([i,j])=>`<circle cx="${48+i*16}" cy="${16+j*16}" r="6.5" fill="#f4f1ea"/>`).join('')}`,
mancala:`${R(18,22,124,52,'#3b2a1e',20)}${R(24,28,18,40,'#1a110b',9)}${R(118,28,18,40,'#1a110b',9)}${[0,1,2,3].map(i=>`<circle cx="${56+i*18}" cy="38" r="7" fill="#1a110b"/><circle cx="${56+i*18}" cy="58" r="7" fill="#1a110b"/><circle cx="${54+i*18}" cy="57" r="2.2" fill="${c.j}"/><circle cx="${58+i*18}" cy="59" r="2.2" fill="${c.j}"/>`).join('')}${T(127,48,'9',10,c.s)}`,
chess:`${[0,1,2,3].map(x=>[0,1,2].map(y=>R(40+x*20,6+y*28,20,28,(x+y)%2?'#ad7c52':'#efdcb8',0)).join('')).join('')}${window.CHESS_PIECES?[['N',46,24,52],['k',84,32,46]].map(([k,x,y,w])=>`<image x="${x}" y="${y}" width="${w}" height="${w}" href="data:image/svg+xml;base64,${btoa(CHESS_PIECES[k])}"/>`).join(''):''}`,
drafts:`${[0,1,2,3,4].map(x=>[0,1,2].map(y=>R(30+x*20,18+y*20,20,20,(x+y)%2?'#3a2f2b':'#e6dcc8',0)).join('')).join('')}<circle cx="60" cy="48" r="8" fill="${c.r}"/><circle cx="80" cy="28" r="8" fill="#f2eee6"/><circle cx="120" cy="48" r="8" fill="#f2eee6"/><circle cx="100" cy="68" r="8" fill="${c.r}"/><path d="M60 48 L98 30" stroke="${c.s}" stroke-width="3" stroke-dasharray="4 4" fill="none"/>`,
fleet:`${[0,1,2,3,4,5].map(x=>[0,1,2].map(y=>R(32+x*16,18+y*20,14,18,'#173058',3)).join('')).join('')}${R(48,38,46,18,'#8a93ad',3)}<circle cx="56" cy="47" r="5" fill="${c.r}"/><circle cx="72" cy="47" r="5" fill="${c.r}"/><circle cx="118" cy="27" r="3" fill="#5b9dff"/><path d="M112 66l8 8M120 66l-8 8" stroke="${c.s}" stroke-width="3" stroke-linecap="round"/>`,
hockey:`${R(44,6,72,84,'#0e1730',10)}<path d="M44 48h72" stroke="#5b9dff77" stroke-width="2"/><circle cx="80" cy="48" r="12" fill="none" stroke="#5b9dff77" stroke-width="2"/>${R(64,6,32,3,c.s,1)}${R(64,87,32,3,c.s,1)}<circle cx="70" cy="72" r="9" fill="${c.r}"/><circle cx="94" cy="24" r="9" fill="${c.b}"/><circle cx="84" cy="56" r="5" fill="${c.i}"/>`,
duel:`${R(42,6,76,40,'#2cc4a0',10)}${R(42,50,76,40,'#ffc53d',10)}${T(80,26,'¡YA!',13,c.k,800).replace('<text','<text transform="rotate(180 80 26)"')}${T(80,70,'¡YA!',13,c.k,800)}`,
n2048:`<g transform="rotate(-7 80 48)">${R(44,10,36,36,c.e,9)}${T(62,28,'2',15,c.i)}${R(84,10,36,36,c.s,9)}${T(102,28,'4',15,c.k)}${R(44,50,36,36,'#ff8a3d',9)}${T(62,68,'8',15,c.k)}${R(84,50,36,36,c.r,9)}${T(102,68,'16',13,c.k)}</g>`,
snake:`<path d="M18 74 C46 74 44 30 74 30 S104 66 132 50" fill="none" stroke="${c.j}" stroke-width="13" stroke-linecap="round"/><circle cx="132" cy="50" r="9" fill="${c.j}"/><circle cx="135" cy="47" r="2" fill="${c.k}"/><circle cx="58" cy="78" r="6" fill="${c.s}"/><circle cx="58" cy="78" r="11" fill="${c.s}" opacity=".2"/>`,
plane:`${[[12,30],[40,62],[120,22],[146,70],[96,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".8"/>`).join('')}${R(20,52,30,44,'#232a52',2)}${R(110,40,34,56,'#232a52',2)}${[0,1,2,3].map(r=>[0,1].map(k=>R(26+k*12,58+r*9,6,5,c.s,1)+R(116+k*14,46+r*11,7,5,c.s,1)).join('')).join('')}
  <g transform="translate(78 44) rotate(-12)"><ellipse rx="22" ry="8" fill="${c.i}"/><path d="M-14 -3 L-24 -18 L-17 -18 L-7 -4z" fill="${c.r}"/><path d="M-4 2 L8 2 L-9 18 L-14 18z" fill="#c9cfdf"/><rect x="5" y="-4" width="10" height="3" fill="${c.b}"/></g>`,
bricks:`${[c.r,c.p,c.s,c.j].map((f,r)=>[0,1,2,3,4,5].map(k=>R(14+k*22,10+r*11,19,8,f,2)).join('')).join('')}<circle cx="96" cy="66" r="5" fill="#fff"/>${R(62,82,40,6,c.i,3)}`,
blocks:`${[[0,5,c.b],[1,5,c.b],[2,5,c.b],[3,5,c.b],[4,4,c.s],[5,4,c.s],[4,5,c.s],[5,5,c.s],[6,5,c.l],[7,5,c.l],[8,5,c.l],[7,4,c.l],[0,4,c.j],[1,4,c.j],[1,3,c.j],[2,3,c.j],[6,3,c.r],[6,2,c.r],[5,2,c.r],[5,1,c.r]].map(([x,y,f])=>R(26+x*12,22+y*12,11,11,f,2)).join('')}`,
sudoku:`${R(46,6,84,84,'#1b1f2e',8)}${[1,2].map(k=>`<path d="M${46+k*28} 10v76M50 ${6+k*28}h76" stroke="#59607a" stroke-width="2"/>`).join('')}${T(60,20,'5',13,c.i)}${T(116,20,'3',13,c.b)}${T(88,48,'9',13,c.i)}${T(60,76,'1',13,c.b)}${T(116,76,'7',13,c.i)}${R(76,64,24,24,c.s,4)}${T(88,76,'8',13,c.k)}`,
minas:`${[0,1,2,3].map(x=>[0,1,2].map(y=>R(36+x*23,10+y*26,21,24,(x+y)%3?'#323854':'#1d2130',5)).join('')).join('')}${T(47,48,'1',12,c.b)}${T(70,22,'2',12,c.j)}<circle cx="116" cy="74" r="7" fill="${c.i}"/><circle cx="116" cy="74" r="12" fill="${c.r}" opacity=".25"/><path d="M90 40v18M90 40l11 5-11 5" stroke="${c.r}" stroke-width="3" fill="${c.r}" stroke-linejoin="round"/>`,
p15:`${[[1,0,0],[2,1,0],[3,2,0],[4,0,1],[5,1,1],[7,0,2],[8,1,2],[6,2,2]].map(([n,x,y])=>R(46+x*28,6+y*28,26,26,n===6?c.j:c.s,6)+T(59+x*28,19+y*28,n,11,c.k)).join('')}`,
lights:`${[0,1,2,3].map(x=>[0,1,2].map(y=>{const on=[[0,0],[2,0],[1,1],[2,1],[3,2],[0,2]].some(([a,b])=>a===x&&b===y);return `${on?`<circle cx="${44+x*24}" cy="${22+y*26}" r="15" fill="${c.s}" opacity=".18"/>`:''}<circle cx="${44+x*24}" cy="${22+y*26}" r="9" fill="${on?c.s:'#323854'}"/>`}).join('')).join('')}`,
mind:`${[c.r,c.b,c.s,c.l].map((f,i)=>`<circle cx="${40+i*22}" cy="32" r="9" fill="${f}"/>`).join('')}${[c.j,c.r,'#ff8a3d',c.b].map((f,i)=>`<circle cx="${40+i*22}" cy="62" r="9" fill="${f}" opacity=".55"/>`).join('')}<circle cx="128" cy="27" r="3.5" fill="${c.i}"/><circle cx="138" cy="27" r="3.5" fill="${c.i}"/><circle cx="128" cy="37" r="3" fill="none" stroke="${c.i}" stroke-width="1.6"/><circle cx="128" cy="62" r="3" fill="none" stroke="${c.i}" stroke-width="1.6"/>`,
word:`${['V','U','E','L','O'].map((l,i)=>R(18+i*26,32,23,23,[c.j,c.s,'#3a3f52',c.j,c.j][i],5)+T(29.5+i*26,43.5,l,11,i===2?'#c5c9d6':c.k)).join('')}`,
hang:`<path d="M30 86h40M44 86V12h40v12" stroke="${c.i}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="84" cy="32" r="8" fill="none" stroke="${c.r}" stroke-width="4"/><path d="M84 40v20M84 46l-9 8M84 46l9 8" stroke="${c.r}" stroke-width="4" stroke-linecap="round"/>${['','A','','I',''].map((l,i)=>`<path d="M${100+i*11} 80h8" stroke="#959cb0" stroke-width="2.5"/>`+T(104+i*11,72,l,9,c.i)).join('')}`,
mem:`<g transform="rotate(-10 60 50)">${R(38,14,40,56,'url(#mk)',7)}</g><g transform="rotate(8 104 48)">${R(84,16,40,56,'#fff8e6',7)}<path d="M104 58c-9-7-14-12-14-18 0-5 3.500-8 7.500-8 3 0 5.200 1.700 6.500 4 1.300-2.300 3.500-4 6.500-4 4 0 7.500 3 7.500 8 0 6-5 11-14 18z" fill="${c.r}"/></g><defs><pattern id="mk" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="${c.p}"/><rect x="4" width="4" height="8" fill="#e35f8f"/></pattern></defs>`,
simon:`<g transform="translate(80 48)"><path d="M-4-4V-38A34 34 0 0 0-38-4z" fill="${c.r}"/><path d="M4-4V-38A34 34 0 0 1 38-4z" fill="${c.b}" opacity=".5"/><path d="M-4 4V38A34 34 0 0 1-38 4z" fill="${c.s}" opacity=".5"/><path d="M4 4V38A34 34 0 0 0 38 4z" fill="${c.j}" opacity=".5"/><circle r="11" fill="#14161f"/></g>`,
sol:`${[[-14,46,'K','♥\uFE0E',c.r],[0,80,'Q','♦\uFE0E',c.r],[14,114,'A','♠\uFE0E',c.k]].map(([a,x,r,s,f])=>`<g transform="rotate(${a} ${x-4} 90)">${R(x-22,14,40,56,'#f7f4ee',6)}${T(x-12,26,r,11,f)}<text x="${x-12}" y="40" text-anchor="middle" font-size="10" fill="${f}">${s}</text><text x="${x+4}" y="60" text-anchor="middle" font-size="18" fill="${f}">${s}</text></g>`).join('')}`,
ttt:`<path d="M66 12v72M94 12v72M42 36h76M42 60h76" stroke="#59607a" stroke-width="3" stroke-linecap="round"/><path d="M48 18l12 12M60 18L48 30M100 66l12 12M112 66l-12 12" stroke="${c.r}" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="48" r="7" fill="none" stroke="${c.b}" stroke-width="4"/><circle cx="106" cy="24" r="7" fill="none" stroke="${c.b}" stroke-width="4"/>`,
c4:`${R(34,10,92,76,'#244797',10)}${[0,1,2,3,4].map(x=>[0,1,2,3].map(y=>{const v={'0,3':c.r,'1,3':c.s,'1,2':c.r,'2,3':c.r,'2,2':c.s,'2,1':c.r,'3,3':c.s,'3,2':c.s,'4,3':c.r}[x+','+y];return `<circle cx="${50+x*15}" cy="${21+y*18}" r="6.5" fill="${v||'#0b0c12'}"/>`}).join('')).join('')}`,
rev:`${R(42,8,76,80,'#14473d',8)}${[0,1,2,3].map(x=>[0,1,2,3].map(y=>{const v={'1,1':1,'2,2':1,'2,1':2,'1,2':2,'3,1':2,'0,2':1}[x+','+y];return v?`<circle cx="${56+x*16}" cy="${24+y*16}" r="6.5" fill="${v===1?'#0b0c12':'#f4f1ea'}"/>`:''}).join('')).join('')}`,
dots:`${R(60,22,26,26,c.r,4).replace('fill','opacity=".35" fill')}${[0,1,2,3].map(x=>[0,1,2].map(y=>`<circle cx="${60+x*26}" cy="${22+y*26}" r="3.5" fill="${c.i}"/>`).join('')).join('')}<path d="M60 22h26v26H60z" fill="none" stroke="${c.r}" stroke-width="4" stroke-linejoin="round"/><path d="M86 48h26M112 22v26" stroke="${c.b}" stroke-width="4" stroke-linecap="round"/>`,
pipes:`${R(36,18,88,60,c.d,10)}<path d="M36 48h30v-20h28v40h30" fill="none" stroke="${c.j}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 48h30v-20h28v40h30" fill="none" stroke="#7af0d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="124" cy="68" r="7" fill="${c.s}"/>`,
sort:`${[0,1,2].map(i=>`<path d="M${42+i*30} 20v52a10 10 0 0 0 20 0V20" fill="#ffffff18" stroke="${c.i}" stroke-width="3"/>`+[c.r,c.b,c.s].map((f,j)=>R(44+i*30,54-j*13,16,13,[[c.r,c.b,c.s],[c.b,c.s,c.r],[c.s,c.r,c.b]][i][j],j?0:6)).join('')).join('')}`,
peg:`${[[80,22],[66,36],[80,36],[94,36],[52,50],[66,50],[80,50],[94,50],[108,50],[66,64],[94,64]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${i==6?c.d:c.s}" stroke="#0004"/>`).join('')}<circle cx="80" cy="64" r="5.5" fill="${c.r}"/>`,
rush:`${R(34,18,92,60,c.d,8)}${R(42,40,40,16,c.r,5)}${R(92,22,14,36,c.b,5)}${R(56,62,44,12,c.s,5)}<path d="M126 40v16" stroke="${c.i}" stroke-width="4"/><path d="M110 48h12m-5-5 5 5-5 5" stroke="${c.j}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
ice:`${R(36,18,88,60,'#bfe6ff',8)}${[[52,30],[100,58],[76,46]].map(([x,y])=>R(x,y,12,12,'#6e8cb5',3)).join('')}<circle cx="50" cy="66" r="7" fill="${c.r}"/><path d="M58 66h40" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>${T(112,30,'★',14,c.s)}`,
bin:`${[0,1,2,3].map(y=>[0,1,2,3].map(x=>{const v=[[0,1,1,0],[1,0,0,1],[0,0,1,1],[1,1,0,0]][y][x];return R(48+x*17,14+y*17,15,15,v?c.l:c.i,4)+T(55.5+x*17,21.5+y*17,v,9,v?c.i:c.k)}).join('')).join('')}`,
kk:`${R(46,14,68,68,c.i,6)}<path d="M46 48h34v34M80 14v34h34" stroke="${c.k}" stroke-width="3" fill="none"/>${T(56,23,'6+',8,c.r,800)}${T(90,23,'12×',8,c.r,800)}${T(63,38,'4',14,c.k)}${T(97,64,'2',14,c.k)}`,
klot:`${R(44,12,72,72,'#7a4a2a',8)}${R(50,18,30,30,c.r,5)}${R(82,18,14,30,c.s,4)}${R(98,18,12,30,c.s,4)}${R(50,50,30,14,c.b,4)}${R(82,50,14,14,c.j,4)}${R(98,50,12,14,c.j,4)}<path d="M64 84h32" stroke="${c.i}" stroke-width="4"/>`,
flow:`${R(40,14,80,68,c.d,8)}<path d="M52 26h28v22h28" stroke="${c.r}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 70v-10h56" stroke="${c.b}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${[[52,26,c.r],[108,48,c.r],[52,70,c.b],[108,60,c.b]].map(([x,y,f])=>`<circle cx="${x}" cy="${y}" r="7" fill="${f}" stroke="#fff" stroke-width="2"/>`).join('')}`,
cave:`<path d="M20 10h120v18l-20 10-30-6-30 8-40-6zM20 86h120V66l-24-8-26 8-30-10-40 8z" fill="#7a4a2a"/><path d="M48 48l18-6v12z" fill="${c.s}"/><circle cx="44" cy="48" r="5" fill="${c.r}"/><path d="M30 52h10" stroke="#fff6" stroke-width="3"/>`,
jump:`${R(40,74,30,6,c.j,3)}${R(86,56,30,6,c.j,3)}${R(56,36,30,6,c.b,3)}${R(96,18,26,6,c.s,3)}<circle cx="70" cy="62" r="8" fill="${c.r}"/><path d="M66 60h2m4 0h2" stroke="#fff" stroke-width="2"/><path d="M58 72q12-12 24 0" stroke="#fff6" stroke-width="2" fill="none"/>`,
fruit:`<circle cx="62" cy="52" r="20" fill="${c.j}"/><circle cx="62" cy="52" r="15" fill="${c.r}"/>${[0,1,2,3,4].map(i=>`<circle cx="${56+i*3}" cy="${48+(i%2)*6}" r="1.5" fill="#111"/>`).join('')}<circle cx="104" cy="40" r="13" fill="${c.s}"/><path d="M36 80 128 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
def:`<path d="M20 58h120" stroke="${c.e}" stroke-width="12"/><circle cx="80" cy="74" r="10" fill="${c.j}"/><path d="M80 74l20-30" stroke="${c.i}" stroke-width="4"/><path d="M100 44 116 20" stroke="${c.s}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="118" cy="18" r="6" fill="${c.r}"/><circle cx="48" cy="28" r="5" fill="${c.r}"/><path d="M48 28 30 10" stroke="${c.r}" stroke-width="2" opacity=".5"/>`,
pop:`${[[56,40,18,c.r],[96,34,14,c.b],[84,62,12,c.s],[116,60,10,c.l],[40,66,9,c.j]].map(([x,y,r,f])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.15}" fill="${f}"/><path d="M${x} ${y+r*1.15}v10" stroke="#fff6"/><ellipse cx="${x-r*.35}" cy="${y-r*.45}" rx="${r*.2}" ry="${r*.3}" fill="#fff8"/>`).join('')}`,
cars:`${R(40,10,80,76,c.d,0)}<path d="M80 10v76" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>${R(48,58,22,26,c.r,6)}${R(90,52,22,26,c.b,6)}<circle cx="59" cy="26" r="6" fill="${c.s}"/><path d="M95 20h14l-7 12z" fill="${c.l}"/>`,
cswitch:`<circle cx="80" cy="64" r="16" fill="none" stroke-width="7" stroke="${c.r}" stroke-dasharray="25 0"/><path d="M64 64a16 16 0 0 1 16-16" stroke="${c.b}" stroke-width="7" fill="none"/><path d="M96 64a16 16 0 0 1-16 16" stroke="${c.s}" stroke-width="7" fill="none"/><circle cx="80" cy="26" r="8" fill="${c.b}"/><path d="M80 36v6" stroke="#fff6" stroke-width="3"/>`,
knife:`<circle cx="80" cy="40" r="24" fill="#a06a3a" stroke="#7a4a2a" stroke-width="4"/><circle cx="80" cy="40" r="8" fill="#7a4a2a"/><path d="M80 16v-10M102 50l10 6M60 56l-8 8" stroke="${c.i}" stroke-width="4" stroke-linecap="round"/><path d="M80 92V72" stroke="${c.i}" stroke-width="5" stroke-linecap="round"/>${R(76,80,8,14,c.r,2)}`,
toss:`<path d="M40 78q40-90 84-30" stroke="#fff6" stroke-width="2" fill="none" stroke-dasharray="4 4"/><path d="M110 50h30l-4 26h-22z" fill="${c.b}"/><path d="M106 50h38" stroke="${c.i}" stroke-width="3"/><circle cx="40" cy="78" r="8" fill="${c.i}"/><path d="M36 76l8 4" stroke="#bbb"/>`,
tiles:`${[0,1,2,3].map(i=>R(40+i*20,10,19,76,c.i,0)).join('')}${R(40,54,19,30,c.k,2)}${R(60,22,19,30,c.k,2)}${R(100,40,19,30,c.k,2)}<path d="M74 64l6 8" stroke="${c.r}" stroke-width="3"/>`,
hoop:`${R(98,14,34,26,c.i,3)}${R(108,24,14,10,'none',1)}<path d="M108 40h22" stroke="${c.r}" stroke-width="4"/><path d="M110 42l4 16h8l4-16" stroke="#fff8" fill="none"/><circle cx="54" cy="56" r="14" fill="#f08a24"/><path d="M40 56h28M54 42v28M44 46q10 10 0 20M64 46q-10 10 0 20" stroke="#8a3a0a" stroke-width="1.5" fill="none"/>`,
pen:`${R(30,14,100,52,'#fff',2)}<path d="M30 14h100v52H30" fill="none" stroke="#ddd" stroke-width="3"/><path d="M40 20v40M120 20v40M30 66h100" stroke="#eee" stroke-width="1"/>${R(68,30,24,24,c.s,12)}<circle cx="80" cy="82" r="8" fill="#fff" stroke="#111"/><path d="M80 74l0 4" stroke="#111"/>`,
caps:`<circle cx="74" cy="48" r="28" fill="${c.b}"/><path d="M58 30q10 8 6 18t10 16M88 28q-6 10 2 16t6 18" stroke="${c.j}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M104 22v34" stroke="${c.i}" stroke-width="3"/><path d="M104 22h20l-6 7 6 7h-20z" fill="${c.r}"/>`,
t24:`${[[1,c.i],[3,c.s],[9,c.i],[4,c.i]].map(([n,f],i)=>R(44+(i%2)*38,12+Math.floor(i/2)*38,34,34,f,8)+T(61+(i%2)*38,29+Math.floor(i/2)*38,n,17,c.k)).join('')}${T(80,48,'24',11,c.r,900)}`,
stroop:`${T(80,30,'ROJO',20,c.b,900)}${T(80,62,'AZUL',20,c.s,900)}<path d="M40 82h80" stroke="#fff3" stroke-width="2"/>`,
series:`${T(80,36,'2 · 4 · 8 · ?',16,c.i,900)}${R(58,54,44,24,c.s,8)}${T(80,66,'16',14,c.k,900)}`,
schulte:`${[0,1,2,3,4,5,6,7,8].map(i=>R(52+(i%3)*19,12+Math.floor(i/3)*24,17,22,i==4?c.s:c.i,4)+T(60.5+(i%3)*19,23+Math.floor(i/3)*24,[7,2,5,9,1,8,3,6,4][i],10,c.k)).join('')}`,
vmem:`${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>R(48+(i%4)*17,12+Math.floor(i/4)*18,15,16,[1,6,8,11,14].includes(i)?c.b:c.e,3)).join('')}`,
pyr:`${[[0,1],[1,2],[2,3]].map(([r,n])=>Array.from({length:n},(_,i)=>R(68-r*12+i*24,12+r*20,22,30,c.i,4)+T(79-r*12+i*24,22+r*20,['K','8','5','A','Q','7'][r*(r+1)/2+i],10,i%2?c.r:c.k,800)).join('')).join('')}`,
cgolf:`${[0,1,2,3,4].map(i=>[0,1,2].map(j=>R(36+i*18,12+j*12,16,22,j==2?c.i:'#1b5e5a',3)).join('')).join('')}${R(64,58,18,26,c.i,3)}${T(73,66,'9',10,c.r,800)}<path d="M100 74l14-10v14" fill="${c.j}"/>`,
peaks:`${[[40,12],[80,12],[120,12]].map(([x,y])=>`<path d="M${x-22} 60 ${x} ${y} ${x+22} 60z" fill="#ffffff14"/>`+R(x-8,y,16,22,'#1b5e5a',3)).join('')}${[0,1,2,3,4,5,6].map(i=>R(28+i*16,54,14,20,c.i,3)).join('')}`,
cinq:`${[0,1,2,3].map(r=>[0,1,2,3,4].map(i=>R(44+i*15,10+r*20,13,18,i==2||(r==1&&i<4)?c.i:'#ffffff10',3)).join('')).join('')}${T(74,19,'5',9,c.s,900)}`,
eights:`${R(42,18,36,50,c.i,6)}${T(60,34,'8',22,c.r,900)}${T(60,56,'♥\uFE0E',14,c.r)}${R(84,24,34,48,'#1b5e5a',6)}<path d="M101 34v28M88 48h26" stroke="#fff5" stroke-width="2"/>`,
hilo:`${R(46,16,32,46,c.i,6)}${T(62,36,'7',20,c.k,900)}${R(84,16,32,46,'#1b5e5a',6)}<path d="M62 70v18m-6-6 6 6 6-6M100 88V70m-6 6 6-6 6 6" stroke="${c.s}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
vpoker:`${[0,1,2,3,4].map(i=>R(30+i*21,22,19,28,c.i,3)+T(39.5+i*21,32,['A','A','K','K','K'][i],10,i<2?c.r:c.k,900)).join('')}${R(42,58,76,20,c.s,6)}${T(80,68,'FULL ×9',9,c.k,900)}`,
farkle:`${[[46,28,5],[80,22,1],[112,32,5],[62,60,1],[98,62,3]].map(([x,y,v])=>R(x-12,y-12,24,24,c.i,6)+(v==1?`<circle cx="${x}" cy="${y}" r="4" fill="${c.r}"/>`:v==3?[-6,0,6].map(d=>`<circle cx="${x+d}" cy="${y+d}" r="2.6" fill="${c.k}"/>`).join(''):[[-6,-6],[6,-6],[0,0],[-6,6],[6,6]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2.6" fill="${c.k}"/>`).join(''))).join('')}`,
mill:`<path d="M44 12h72v72H44zM56 24h48v48H56zM68 36h24v24H68zM80 12v24M80 60v24M44 48h24M92 48h24" fill="none" stroke="#c9a27a" stroke-width="3"/>${[[44,12,c.i],[80,12,c.i],[116,12,c.i],[56,72,c.k],[104,24,c.k]].map(([x,y,f])=>`<circle cx="${x}" cy="${y}" r="7" fill="${f}" stroke="#888" stroke-width="1"/>`).join('')}`,
hex:`${[0,1,2,3].map(r=>[0,1,2,3].map(q=>{const x=46+q*16+r*8,y=18+r*14;const col=[[1,0,0,2],[0,1,2,0],[0,1,0,2],[1,0,1,0]][r][q];return `<polygon points="${[0,1,2,3,4,5].map(k=>{const a=Math.PI/3*k+Math.PI/6;return (x+8.5*Math.cos(a)).toFixed(1)+','+(y+8.5*Math.sin(a)).toFixed(1)}).join(' ')}" fill="${['#394057',c.r,c.b][col]}" stroke="${c.k}" stroke-width="1.2"/>`}).join('')).join('')}`,
ataxx:`${[0,1,2,3,4].map(y=>[0,1,2,3,4].map(x=>R(46+x*14,10+y*15,12,13,'#ffffff12',3)).join('')).join('')}${[[0,0,c.j],[1,0,c.j],[1,1,c.j],[4,4,c.l],[3,4,c.l],[2,2,c.j]].map(([x,y,f])=>`<circle cx="${52+x*14}" cy="${16.5+y*15}" r="5" fill="${f}"/>`).join('')}`,
uttt:`${[0,1,2].map(Y=>[0,1,2].map(X=>R(46+X*23,14+Y*23,21,21,X==1&&Y==1?'#ffc53d40':'#ffffff10',3)).join('')).join('')}${T(57,25,'X',13,c.r,900)}${T(103,71,'O',13,c.b,900)}${T(80,48,'×',10,c.r,900)}${T(86,42,'o',8,c.b,900)}`,
snl:`${R(40,10,80,76,'#fff4d6',6)}<path d="M60 76 92 22" stroke="#8a5a3c" stroke-width="3"/><path d="M68 76 100 22" stroke="#8a5a3c" stroke-width="3"/>${[0,1,2,3,4].map(i=>`<path d="M${63+i*6.6} ${66-i*10}h8" stroke="#8a5a3c" stroke-width="2.5"/>`).join('')}<path d="M104 72q-20-10-6-24t-10-26" stroke="${c.j}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="88" cy="22" r="5" fill="#1a8a5a"/>`,
pig:`<circle cx="70" cy="50" r="24" fill="#ffb3c8"/><ellipse cx="70" cy="56" rx="10" ry="7" fill="#ff7aa8"/><circle cx="66" cy="56" r="2" fill="#a04060"/><circle cx="74" cy="56" r="2" fill="#a04060"/><circle cx="62" cy="42" r="2.5" fill="${c.k}"/><circle cx="78" cy="42" r="2.5" fill="${c.k}"/>${R(100,52,24,24,c.i,6)}<circle cx="112" cy="64" r="4" fill="${c.r}"/>`,
tug:`<path d="M20 48h120" stroke="#c9a27a" stroke-width="6"/>${R(74,40,12,16,c.s,3)}<circle cx="34" cy="48" r="11" fill="${c.r}"/><circle cx="126" cy="48" r="11" fill="${c.b}"/><path d="M80 20v8M80 68v8" stroke="#fff" stroke-width="3"/>`,
draw:`${R(42,12,76,62,'#fff',8)}<path d="M54 56q10-30 22-10t24-12" stroke="${c.r}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M104 86l18-30 6 4-18 30-8 2z" fill="${c.s}"/><circle cx="58" cy="30" r="6" fill="none" stroke="${c.b}" stroke-width="3"/>`,
nim:`${[[80,1],[80,2],[80,3]].map(([x,n],r)=>Array.from({length:[1,3,5][r]},(_,i)=>`<path d="M${x-([1,3,5][r]-1)*7+i*14} ${16+r*24}v20" stroke="#e8c79a" stroke-width="4" stroke-linecap="round"/><circle cx="${x-([1,3,5][r]-1)*7+i*14}" cy="${16+r*24}" r="3.2" fill="${c.r}"/>`).join('')).join('')}`};
const art=id=>`<svg viewBox="0 0 160 96" aria-hidden="true">${ART[id]||''}</svg>`;

let cleanup=null;
/* ---- Progreso del jugador ---- */
/* «1 resueltos» → «1 resuelto» en los resúmenes de todos los juegos */
const UNO=/(^|[^\d.,])1 (puntos|metros|resueltos|completadas|ganadas|victorias|niveles|rondas|aciertos|intentos|movimientos|toques|pasos|golpes|canastas|goles|estrellas|teclas|palabras|cartas|pisos)(?![a-záéíóúñ])/g,uno=t=>t&&String(t).replace(UNO,(m,x,w)=>`${x}1 ${w==='niveles'?'nivel':w==='goles'?'gol':w.slice(0,-1)}`);
for(const k in G)if(G[k].rec){const r=G[k].rec;G[k].rec=()=>uno(r())}
const RANKS=[[0,'Pasajero'],[3,'Viajero'],[8,'Viajero frecuente'],[16,'Clase business'],[28,'Primera clase'],[42,'Copiloto'],[60,'Comandante'],[80,'Jefe de flota'],[100,'Leyenda del aire']];
const rankOf=n=>{let r=RANKS[0],nx=null;for(let i=0;i<RANKS.length;i++){if(n>=RANKS[i][0]){r=RANKS[i];nx=RANKS[i+1]||null}}return[r,nx]};
const dayIdx=()=>{const d=new Date(),k=d.getFullYear()*372+d.getMonth()*31+d.getDate();return(k*2654435761>>>0)%ORDER.length};
const hm=ms=>{const m=Math.max(0,Math.round(ms/60000)),h=Math.floor(m/60);return h?`${h} h ${String(m%60).padStart(2,'0')} min`:`${m} min`};
const hhmm=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
/* ===== Portada: maleta de pegatinas ===== */
const TERM={arcade:'A',puzles:'B',mente:'C',cartas:'D',estrategia:'E',dos:'F'};
const POP=['sol','chess','sudoku','n2048','word','minas','blocks','snake','mahjong','hang','ttt','c4','spider','free','bricks','ws','fleet','domino','mem','sort','pipes','flow','gems','bub','rev','drafts','parchis','oca','snl','fruit','knife','jump','tiles','hoop','pen','pop','bj','brisca','siete','vpoker','pyr','peaks','hilo','eights','cinq','cgolf','farkle','dice','pig','draw','tug','hockey','pong','duel','dots','uttt','mill','gomoku','mancala','plane','stack','inv','ast','run','cross','moles','golf','cave','cars','cswitch','toss','def','rush','klot','soko','peg','p15','nono','kk','bin','ice','lights','mind','flood','maze','hanoi','cifras','anag','calc','t24','caps','stroop','series','schulte','vmem','simon','hex','ataxx','nim','darts','bowl'];
for(const k in G){const r=G[k].rec;if(r)G[k].rec=()=>{const t=r();return typeof t==='string'?t.replace(/^1 ganadas/,'1 ganada'):t}}
const byPlay=()=>{const t=(P().time)||{},pr=id=>{const i=POP.indexOf(id);return i<0?999:i};return ids=>ids.slice().sort((a,b)=>((t[b]||0)-(t[a]||0))||pr(a)-pr(b))};
const gateOf=id=>{const g=G[id],ids=ORDER.filter(x=>G[x]&&G[x].cat===g.cat);return TERM[g.cat]+String(ids.indexOf(id)+1).padStart(2,'0')};
const SIZES=['L','M','M','S','S','S','W','M','S','S','M','L','S','W','M','S'],SHAPES={L:['c','r'],M:['r','t','p'],S:['c','r','t'],W:['p','r','t']},SKINS=['a','k','w'];
let filt=store.get('filt','all'),slapNext=true;if(filt==='q')filt='all';
A.daily=()=>ORDER[dayIdx()];A.art=art;
const LOCK='<i class="cerr" aria-label="Necesita el pase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg></i>';
const used=id=>A.pase.state(id)==='used';
const paseCard=()=>A.pase.on()&&!A.pase.has()?`<button class="pzh" id="pzh"><span><small>Pase completo</small><b>Juega a los 100 sin límite</b><em>10 gratis · 1 prueba de cada juego</em></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" transform="rotate(45 12 12)"/></svg></i></button>`:'';
const home=()=>{const n=ORDER.length,last=store.get('last',''),played=store.get('played',[]).filter(x=>G[x]),[rk,nx]=rankOf(played.length),dId=ORDER[dayIdx()],dg=G[dId];
  app.innerHTML=`<div class="view home suit">
  <div class="handle" aria-hidden="true"></div>
  <header class="sh2"><div class="logo2"><b>ARCADE</b><span>de a bordo</span></div><div class="cnt" aria-label="${played.length} de ${n} pegatinas"><b>${played.length}</b><span>de ${n}</span></div><button class="gear" id="gr" aria-label="Ajustes">${I.gear}</button></header>
  <section class="quick"><h2>${played.length>3?'Los que más juegas':'Los más jugados'}</h2><div class="qrow">${byPlay()(ORDER).slice(0,10).map((id,i)=>`<button class="qk" data-g="${id}" style="--ac:var(--${G[id].ac});--r:${[-4,3,-2,5,-3][i%5]}deg"><span>${art(id)}</span>${used(id)?LOCK:''}<b>${G[id].name}</b></button>`).join('')}</div></section>
  <section class="tagwrap"><svg class="string" viewBox="0 0 120 90" aria-hidden="true"><path d="M118 2 C80 10 60 60 14 78" fill="none" stroke="#fff4d6" stroke-width="3" stroke-linecap="round"></path></svg>
    <button class="tag2" data-g="${dId}" style="--ac:var(--${dg.ac})"><i class="hole"></i><span class="tg-t"><small>Etiqueta · Juego del día</small><b>${dg.name}</b><span>${dg.d}</span><em>Toca para facturar y jugar</em></span><span class="tg-art">${art(dId)}</span></button></section>
  <div class="duo"><button class="rank" id="rkb"><small>Pasaporte</small><b>${rk[1]}</b><span>${nx?`${nx[0]-played.length} para ${nx[1]}`:'¡Colección completa!'}</span></button>
    ${G[last]?`<button class="cont2" data-g="${last}" style="--ac:var(--${G[last].ac})"><span class="c-art">${art(last)}</span><span><small>${(()=>{const c=store.get('chgame',null),d=store.get('sdk',null);const SV={sol:'sv_sol',free:'sv_free',spider:'sv_spider',mahjong:'sv_mj',drafts:'sv_dm',rev:'sv_rv',gomoku:'sv_gk',bin:'binsave',kk:'kksave'};return last==='chess'&&c&&c.moves&&c.moves.length&&!c.over||last==='sudoku'&&d&&!d.done||last==='n2048'&&store.get('2048',null)||SV[last]&&store.get(SV[last],null)?'Partida a medias':'Seguir con'})()}</small><b>${G[last].name}</b></span></button>`:`<div class="cont2 empty2"><span><small>Tu primera pegatina</small><b>Elige un juego</b></span></div>`}</div>
  <div class="cta2"><button class="fragil" id="rnd"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg><span>Frágil · Sorpréndeme</span></button></div>
  ${paseCard()}${missionCard()}<section class="claim" id="fl"></section>${duelCard()}
  <nav class="straps" id="cb"><button data-f="find" class="srch" aria-label="Buscar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg></button><button data-f="all">Todas <small>${n}</small></button>${A.pase.on()&&!A.pase.has()?`<button data-f="free">Gratis <small>${ORDER.filter(x=>A.pase.state(x)==='open').length}</small></button>`:''}${store.get('favs',[]).filter(x=>G[x]).length?`<button data-f="fav">Favoritos <small>${store.get('favs',[]).filter(x=>G[x]).length}</small></button>`:''}${CATS.map(([k,t])=>`<button data-f="${k}">${t} <small>${ORDER.filter(id=>G[id]&&G[id].cat===k).length}</small></button>`).join('')}<button data-f="new">Sin estrenar <small>${n-played.length}</small></button></nav>
  <p class="ordh" id="ordh"></p><div class="coll" id="allg"></div>
  <footer class="sfoot2"><button id="nite" class="nite">${store.get('night',false)?'Modo noche activado':'Activar modo noche'}</button><button id="aj2" class="nite">Ajustes</button></footer></div>`;
  const sticker=(id,i)=>{const g=G[id],sz=SIZES[i%SIZES.length],sh=SHAPES[sz][(i*7+3)%SHAPES[sz].length],sk=SKINS[(i*5+1)%3],p=played.includes(id),rc=g.rec&&g.rec(),rot=((i*47)%13)-6;
    return `<button class="stk z-${sz} q-${sh} k-${sk}${p?'':' fresh'}${used(id)?' lkd':''}" data-g="${id}" style="--ac:var(--${g.ac});--r:${rot}deg;--i:${Math.min(i,18)};--nl:${Math.max(6,Math.max(...g.name.split(' ').map(w=>w.length)))}"><span class="sk-in"><span class="sk-art">${art(id)}</span><b>${g.name}</b><small>${p&&rc||({mente:'Mente',cartas:'Cartas',dos:'A dos'})[g.cat]||CATNAME[g.cat]}</small></span>${used(id)?LOCK:p?(A.medal(id).lv?A.medalIcon(A.medal(id).lv):''):'<i class="peel" aria-hidden="true"></i>'}</button>`};
  const drawGrid=slap=>{$(app,'#cb').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===filt));
    const favs=store.get('favs',[]).filter(x=>G[x]);if(filt==='fav'&&!favs.length||filt==='free'&&(!A.pase.on()||A.pase.has()))filt='all';const ids=filt==='all'?ORDER:filt==='free'?ORDER.filter(id=>A.pase.state(id)==='open'):filt==='new'?ORDER.filter(id=>!played.includes(id)):filt==='fav'?favs:filt==='q'?ORDER.filter(id=>A.norm(G[id].name+' '+G[id].d+' '+(CATNAME[G[id].cat]||'')).includes(A.norm(query))):ORDER.filter(id=>G[id].cat===filt);
    const ord=(filt==='fav'||filt==='q')?ids:byPlay()(ids);const oh=$(app,'#ordh');if(oh)oh.textContent=(filt==='fav'||filt==='q')?'':'';const box=$(app,'#allg');box.classList.toggle('slap',!!slap);box.innerHTML=ord.length?ord.map(sticker).join(''):`<p class="empty2">${filt==='q'?'Ningún juego coincide':'¡Has estrenado todos los juegos!'}</p>`};
  drawGrid(slapNext);slapNext=false;
  let query='';const cb=$(app,'#cb'),strapHTML=cb.innerHTML;
  const openFind=()=>{cb.innerHTML='<div class="findb"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg><input id="q" type="search" placeholder="Busca un juego" autocomplete="off" enterkeyhint="search"><button data-f="close" aria-label="Cerrar búsqueda">✕</button></div>';const q=$(cb,'#q');q.focus();
    q.oninput=()=>{query=q.value.trim();filt=query?'q':'all';drawGrid(false)};q.onkeydown=e=>{if(e.key==='Enter')q.blur()}};
  cb.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f==='find'){sfx.pop();openFind();return}if(b.dataset.f==='close'){query='';filt='all';cb.innerHTML=strapHTML;drawGrid(true);return}filt=b.dataset.f;store.set('filt',filt);sfx.pop();drawGrid(true)};
  if($(app,'#pzh'))$(app,'#pzh').onclick=()=>{sfx.pop();A.pase.sheet()};
  $(app,'#rkb').onclick=()=>go('pasaporte');$(app,'#gr').onclick=()=>go('ajustes');
  $(app,'#aj2').onclick=()=>go('ajustes');
  $(app,'#nite').onclick=e=>{const v=!store.get('night',false);store.set('night',v);document.documentElement.classList.toggle('night',v);e.currentTarget.textContent=v?'Modo noche activado':'Activar modo noche';sfx.tap()};
  app.querySelectorAll('.msn .ms1').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.g){sfx.tap();go(b.dataset.g,b)}else if(b.dataset.mf){filt=b.dataset.mf;store.set('filt',filt);sfx.pop();drawGrid(true);const c=$(app,'#cb');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})}}));
  $(app,'#allg').onclick=e=>{const s=e.target.closest('.stk');if(s){sfx.tap();go(s.dataset.g,s)}};
  app.querySelectorAll('.tag2,.qk,.cont2[data-g]').forEach(b=>b.addEventListener('click',()=>{sfx.tap();go(b.dataset.g,b)}));
  $(app,'#rnd').onclick=e=>{const can=ORDER.filter(id=>!used(id)),pool=can.filter(id=>!played.includes(id)),src=pool.length&&Math.random()<.7?pool:can;go(src[Math.random()*src.length|0],e.currentTarget)};
  /* etiqueta de facturación con la cuenta atrás */
  const fl=$(app,'#fl');
  const drawFlight=()=>{const f=store.get('flight',null),now=Date.now();
    const stub=`<div class="cl-stub"><b>AB040</b><svg viewBox="0 0 60 18" preserveAspectRatio="none">${Array.from({length:22},(_,i)=>`<rect x="${i*2.7}" y="0" width="${1+(i*7%3)*.6}" height="18"/>`).join('')}</svg></div>`;
    const dh=store.get('flh',2),dtxt=h=>{const m=Math.round(h*60);return (Math.floor(m/60)?Math.floor(m/60)+' h':'')+(m%60?(Math.floor(m/60)?' ':'')+m%60+' min':'')};
    if(!f){fl.innerHTML=`<div class="cl">${stub}<div class="cl-b"><small>Etiqueta de facturación</small><b>¿Cuánto dura tu vuelo?</b><div class="dsel"><button data-d="-1" aria-label="Media hora menos">−</button><output>${dtxt(dh)}</output><button data-d="1" aria-label="Media hora más">+</button></div><button class="go2" id="fst">Facturar y despegar</button></div></div>`;return}
    const end=f.t0+f.h*3600e3,left=end-now,t=clamp((now-f.t0)/(f.h*3600e3),0,1),landed=left<=0;if(landed&&!f.l){f.l=1;store.set('flight',f);const p=P();p.landed++;saveP(p);setTimeout(checkProg,800)}
    fl.innerHTML=`<div class="cl">${stub}<div class="cl-b"><small>${landed?'Aterrizado':'Tiempo de vuelo restante'}</small><b class="big">${landed?'¡Bienvenido!':hm(left)}</b>
      <div class="trk"><i style="width:${t*100}%"></i><span style="left:${t*100}%"><svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" transform="rotate(90 12 12)"/></svg></span></div>
      <div class="cl-f"><span>Salida ${hhmm(f.t0)}</span><button class="lnk2" id="fend">${landed?'Nuevo vuelo':'Terminar'}</button><span>Llegada ${hhmm(end)}</span></div></div></div>`};
  fl.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.h){store.set('flh',+b.dataset.h);sfx.tap();drawFlight()}
    else if(b.dataset.d){store.set('flh',clamp(store.get('flh',2)+(+b.dataset.d)*.5,.5,18));sfx.tap();drawFlight()}
    else if(b.id==='fst'){store.set('flight',{t0:Date.now(),h:store.get('flh',2)});{const p=P();p.flights++;saveP(p);setTimeout(checkProg,800)}sfx.win();A.confetti(80);drawFlight()}
    else if(b.id==='fend'){store.set('flight',null);sfx.tap();drawFlight()}};
  drawFlight();const ft=setInterval(drawFlight,30000);
  return()=>{clearInterval(ft)}};

/* ===== Pasaporte: estadísticas, logros y ajustes ===== */
const passport=()=>{const p=checkProg(true),played=store.get('played',[]).filter(x=>G[x]),[rk,nx]=rankOf(played.length),got=ACH.filter(a=>p.ach[a[0]]).length;
  const top=Object.entries(p.time).filter(([k])=>G[k]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const fmtD=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
  app.innerHTML=`<div class="view ppt">
    <div class="pbar2"><button class="ib" id="bk" aria-label="Volver">${I.back}</button><h2>Pasaporte</h2></div>
    <section class="pid"><div class="pid-ph"><b>${rk[1]}</b><small>${nx?`${nx[0]-played.length} juegos para ${nx[1]}`:'Rango máximo'}</small></div>
      <dl class="uno"><div><dt>Titular</dt><dd class="tit"></dd></div><div><dt>Juegos probados</dt><dd>${played.length} de ${ORDER.length}</dd><i class="pgb"><u style="width:${played.length/ORDER.length*100}%"></u></i></div></dl>
      <dl class="tres">${[['Victorias',p.wins],['Récords',p.recs],['Tiempo',hm(p.total)],['Misiones',p.mdone],['Días seguidos',p.skn||0],['Mejor racha',p.skbest||0]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="mrz">P&lt;ARCADE&lt;DE&lt;A&lt;BORDO&lt;&lt;${String(played.length).padStart(2,'0')}&lt;${String(p.wins).padStart(4,'0')}&lt;&lt;&lt;&lt;</div></section>
    ${medalCard()}
    ${missionCard()}
    <h3 class="ph3">Logros <small>${got} de ${ACH.length}</small></h3>
    <div class="achg">${ACH.map(([id,name,desc],i)=>{const t=p.ach[id];return `<div class="ach${t?' got':''}" style="--r:${((i*37)%11)-5}deg"><i>${t?'<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>':'<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>'}</i><b>${name}</b><small>${desc}</small>${t?`<em>${fmtD(t)}</em>`:''}</div>`}).join('')}</div>
    ${top.length?`<h3 class="ph3">Lo que más juegas</h3><div class="topg">${top.map(([k,ms])=>`<button class="tg1" data-g="${k}" style="--ac:var(--${G[k].ac})"><span class="t-art">${art(k)}</span><b>${G[k].name}</b><em>${hm(ms)}</em></button>`).join('')}</div>`:''}
    ${duelCard()?`<h3 class="ph3">A dos <small>${(p.duels||0)} ${(p.duels||0)===1?'partida':'partidas'}</small></h3>${duelCard()}<button class="set1 sm" id="s-dr"><span>Poner el marcador a cero</span></button>`:''}
    ${played.length?`<h3 class="ph3">Tus juegos <small>${played.length}</small></h3><div class="gst">${played.slice().sort((a,b)=>(p.time[b]||0)-(p.time[a]||0)).map(k=>{const o=(p.opens||{})[k]||0,w=(p.wbg||{})[k]||0,r=G[k].rec&&G[k].rec(),m=A.medal(k);return `<button class="gs1" data-g="${k}">${A.medalIcon(m.lv,m.lv>0)}<b>${G[k].name}</b><span>${[o?o+(o===1?' vez':' veces'):'',w&&!/ganad|resuelt/.test(r||'')?w+(w===1?' victoria':' victorias'):'',p.time[k]?hm(p.time[k]):''].filter(Boolean).join(' · ')}</span>${r?`<em>${r}</em>`:''}<u>${m.next?`${A.toMedal(m.next)}: ${m.goal}`:'Tienes las tres medallas'}</u></button>`}).join('')}</div>`:''}
    <button class="set1 solo" id="p-aj"><span>Ajustes y copia de seguridad<small>Sonido, nombres de los jugadores, modo noche…</small></span></button>
    <p class="pfoot">Todo se guarda solo en este móvil. Funciona sin conexión.</p></div>`;
  $(app,'#bk').onclick=()=>go('');$(app,'.tit').textContent=A.P(1);
  app.querySelectorAll('.tg1').forEach(b=>b.onclick=()=>{sfx.tap();go(b.dataset.g,b)});
  app.querySelectorAll('.msn .ms1[data-g]').forEach(b=>b.onclick=()=>{sfx.tap();go(b.dataset.g,b)});
  app.querySelectorAll('.gs1').forEach(b=>b.onclick=()=>{sfx.tap();go(b.dataset.g,b)});
  const dr=$(app,'#s-dr');if(dr){let arm=0;dr.onclick=()=>{if(Date.now()-arm>4000){arm=Date.now();dr.querySelector('span').textContent='Toca otra vez para ponerlo a cero';sfx.bad();return}store.set('duel',{s:[0,0],log:[]});sfx.tap();show('pasaporte')}}
  $(app,'#p-aj').onclick=()=>go('ajustes')};
/* ===== Medallas ===== */
const medalCard=()=>{const c=A.medalCount();return `<section class="mdc"><div class="mdc-h"><b>Medallas</b><span>${c[1]+c[2]*2+c[3]*3} de ${ORDER.length*3}</span></div><div class="mdc-g">${[3,2,1].map(l=>`<div>${A.medalIcon(l)}<b>${c[l]}</b><small>${A.MEDALS[l]}</small></div>`).join('')}</div><p>Cada juego tiene tres. Toca «Cómo se juega» dentro de un juego para ver qué te falta.</p></section>`};
/* ===== Ajustes ===== */
const settings=()=>{const nm=i=>(store.get('names',['',''])[i]||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),tg=v=>`<i class="tgl${v?' on':''}"></i>`;
  app.innerHTML=`<div class="view ppt">
    <div class="pbar2"><button class="ib" id="bk" aria-label="Volver">${I.back}</button><h2>Ajustes</h2></div>
    ${A.pase.on()?`<h3 class="ph3">Pase completo</h3><div class="sets">${A.pase.has()?'<div class="set1"><span>Pase activado<small>Los 100 juegos, para siempre</small></span></div>':'<button class="set1" id="s-buy"><span>Conseguir el pase<small>Un solo pago para jugar a los 100</small></span></button><button class="set1" id="s-res"><span>Restaurar compra<small>Si ya lo compraste con esta cuenta</small></span></button>'}</div>`:''}
    <h3 class="ph3">Jugadores</h3><div class="names"><label><span>Jugador 1</span><input id="n1" maxlength="14" placeholder="Jugador 1" value="${nm(0)}" autocomplete="off"></label><label><span>Jugador 2</span><input id="n2" maxlength="14" placeholder="Jugador 2" value="${nm(1)}" autocomplete="off"></label><p>Se usan en todos los juegos a dos y en el marcador.</p></div>
    <h3 class="ph3">Sonido y vibración</h3><div class="sets">
      <button class="set1" id="s-snd"><span>Efectos de sonido</span>${tg(!A.isMuted())}</button>
      <div class="set1 vol"><span>Volumen</span><input type="range" id="s-vol" min="0" max="1" step="0.05" value="${A.getVol()}" aria-label="Volumen"></div>
      <button class="set1" id="s-mus"><span>Música ambiente<small>Melodía suave y relajada mientras juegas</small></span>${tg(store.get('music',false))}</button>
      <button class="set1" id="s-hap"><span>Vibración<small>Un toque suave al jugar y al ganar</small></span>${tg(store.get('haptic',true))}</button></div>
    <h3 class="ph3">Pantalla</h3><div class="sets">
      <button class="set1" id="s-nite"><span>Modo noche<small>Atenúa la pantalla para la cabina a oscuras</small></span>${tg(store.get('night',false))}</button>
      <button class="set1" id="s-intro"><span>Intro del despegue siempre<small>Si está apagado, solo sale la primera vez de cada día</small></span>${tg(store.get('introall',false))}</button></div>
    <h3 class="ph3">Copia de seguridad</h3><div class="sets">
      <p class="bk-note">${store.get('bkt',0)?'Última copia: '+new Date(store.get('bkt',0)).toLocaleDateString('es-ES',{day:'numeric',month:'long'}):'Tu progreso solo está en este móvil. Guarda una copia en Archivos o en tus notas por si cambias de móvil o se borran los datos.'}</p>
      <button class="set1" id="s-bk"><span>Guardar copia<small>Crea un archivo con todo tu progreso</small></span></button>
      <button class="set1" id="s-cp"><span>Copiar como texto<small>Para pegarlo en Notas o enviártelo</small></span></button>
      <button class="set1" id="s-rs"><span>Restaurar una copia<small>Desde un archivo o pegando el texto</small></span></button>
      <input type="file" id="s-file" accept="application/json,.json,.txt" hidden>
      <div class="rsbox" id="rsb" hidden><textarea id="rst" placeholder="Pega aquí el texto de tu copia" rows="4"></textarea><div class="bar"><button class="btn" id="rsf">Elegir archivo</button><button class="btn pri" id="rsg">Restaurar</button></div></div></div>
    ${A.pase.native?'':`<h3 class="ph3">Versión de las tiendas</h3><div class="sets"><button class="set1" id="s-ven"><span>Vista previa<small>Así será con 10 juegos gratis y el pase. No se cobra nada; al quitarla vuelve a estar todo abierto</small></span>${tg(A.pase.on())}</button></div>`}
    <div class="sets"><button class="set1 dng" id="s-rst"><span>Borrar el progreso<small>Récords, pegatinas, logros y partidas guardadas</small></span></button></div>
    <p class="pfoot">Todo se guarda solo en este móvil. Funciona sin conexión.</p></div>`;
  $(app,'#bk').onclick=()=>go('');
  const toggle=(sel,get,set)=>{const b=$(app,sel);if(b)b.onclick=()=>{const v=!get();set(v);b.querySelector('.tgl').classList.toggle('on',v)}};
  toggle('#s-snd',()=>!A.isMuted(),v=>{A.setMute(!v);if(v)sfx.tap()});
  toggle('#s-mus',()=>store.get('music',false),v=>A.setMusic(v));
  toggle('#s-hap',()=>store.get('haptic',true),v=>{store.set('haptic',v);if(v)A.buzz(25)});
  toggle('#s-nite',()=>store.get('night',false),v=>{store.set('night',v);document.documentElement.classList.toggle('night',v);sfx.tap()});
  toggle('#s-intro',()=>store.get('introall',false),v=>{store.set('introall',v);sfx.tap()});
  $(app,'#s-vol').oninput=e=>{A.setVol(+e.target.value)};$(app,'#s-vol').onchange=()=>sfx.good();
  const pb=(q,f)=>{const b=$(app,q);if(b)b.onclick=()=>{sfx.tap();f()}};pb('#s-buy',()=>A.pase.sheet());pb('#s-res',()=>A.pase.restore());
  pb('#s-ven',()=>{const v=!A.pase.on();A.pase.setPreview(v);toast(v?'Vista previa activada':'Todos los juegos abiertos')});
  const saveNames=()=>store.set('names',[$(app,'#n1').value.trim(),$(app,'#n2').value.trim()]);$(app,'#n1').oninput=saveNames;$(app,'#n2').oninput=saveNames;
  /* copia de seguridad */
  const dump=()=>{const o={app:'arcade-de-a-bordo',v:1,t:Date.now(),d:{}};for(const k of Object.keys(localStorage))if(k.startsWith('arc_')&&k!=='arc_bkt'&&!A.pase.KEEP.includes(k))o.d[k]=localStorage.getItem(k);return JSON.stringify(o)};
  const stampBk=()=>{store.set('bkt',Date.now());const n=$(app,'.bk-note');if(n)n.textContent='Última copia: hoy'};
  const plug=n=>{try{return Capacitor.Plugins[n]||null}catch(e){return null}};
  const showText=m=>{$(app,'#rsb').hidden=false;const t=$(app,'#rst');t.value=dump();t.select();toast(m)};
  $(app,'#s-bk').onclick=async()=>{sfx.tap();const txt=dump(),d=new Date(),name=`arcade-copia-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
    /* en la app de las tiendas el navegador interno no sabe descargar archivos: se guarda y se abre el menú de compartir del móvil */
    if(A.pase.native){const F=plug('Filesystem'),S=plug('Share');try{const r=await F.writeFile({path:name,data:txt,directory:'CACHE',encoding:'utf8'});await S.share({title:'Copia de Arcade de a bordo',files:[r.uri]});stampBk();toast('Copia guardada')}catch(e){if(!/cancel/i.test(String(e&&e.message||e)))showText('Selecciona el texto y cópialo')}return}
    try{const file=new File([txt],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Copia de Arcade de a bordo'});stampBk();toast('Copia guardada');return}}catch(e){if(e&&e.name==='AbortError')return}
    const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);stampBk();toast('Copia descargada')};
  $(app,'#s-cp').onclick=async()=>{sfx.tap();try{await navigator.clipboard.writeText(dump());stampBk();toast('Copia copiada: pégala en Notas')}catch(e){showText('Selecciona el texto y cópialo')}};
  $(app,'#s-rs').onclick=()=>{sfx.tap();const b=$(app,'#rsb');b.hidden=!b.hidden;if(!b.hidden)$(app,'#rst').value=''};
  $(app,'#rsf').onclick=()=>$(app,'#s-file').click();
  const restore=txt=>{let o;try{o=JSON.parse(txt.trim())}catch(e){toast('Ese texto no es una copia válida');sfx.bad();return}
    if(!o||o.app!=='arcade-de-a-bordo'||!o.d){toast('Ese archivo no es una copia de esta app');sfx.bad();return}
    Object.keys(localStorage).filter(k=>k.startsWith('arc_')&&!A.pase.KEEP.includes(k)).forEach(k=>localStorage.removeItem(k));for(const k in o.d)if(k.startsWith('arc_')&&!A.pase.KEEP.includes(k)&&typeof o.d[k]==='string')localStorage.setItem(k,o.d[k]);
    toast('Progreso restaurado');setTimeout(()=>{location.hash='';location.reload()},900)};
  $(app,'#s-file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$(app,'#rsb').hidden=false;$(app,'#rst').value=String(r.result);toast('Archivo cargado. Toca «Restaurar»')};r.readAsText(f)};
  /* las dos acciones que borran datos piden un segundo toque */
  const twice=(b,f,say)=>{let arm=0,t0=b.innerHTML;b.onclick=()=>{if(Date.now()-arm>4000){arm=Date.now();say(b);sfx.bad();setTimeout(()=>{if(b.isConnected&&Date.now()-arm>3900){b.innerHTML=t0;b.classList.remove('armed')}},4000);return}arm=0;f()}};
  twice($(app,'#rsg'),()=>restore($(app,'#rst').value),b=>{b.textContent=$(app,'#rst').value.trim()?'Toca otra vez: sustituye tu progreso':'Pega primero el texto'});
  twice($(app,'#s-rst'),()=>{const keep=['arc_mute','arc_night','arc_flh','arc_onb','arc_vol',...A.pase.KEEP];Object.keys(localStorage).filter(k=>k.startsWith('arc_')&&!keep.includes(k)).forEach(k=>localStorage.removeItem(k));store.set('medals',{});toast('Progreso borrado');sfx.tap();go('')},
    b=>{b.querySelector('span').innerHTML='Toca otra vez para borrarlo todo<small>No se puede deshacer</small>';b.classList.add('armed')})};
/* ===== Bienvenida (solo la primera vez) ===== */
const welcome=()=>{if(store.get('onb',false)||store.get('played',[]).length)return;store.set('onb',true);
  const S=[A.pase.on()&&!A.pase.has()?['100 juegos sin conexión','Diez son gratis para siempre, igual que el juego del día. De los demás tienes una partida de prueba.','✈︎']:['100 juegos sin conexión','Todos funcionan sin internet, también en modo avión. Ideales para vuelos, trenes y esperas.','✈︎'],
    ['Colecciona pegatinas','Cada juego que estrenas pega su pegatina en la maleta y te sube de rango, de Pasajero a Leyenda del aire.','★︎'],
    ['Misiones y pasaporte','Cada día tienes tres misiones. En el pasaporte verás tus medallas, logros y estadísticas.','✓︎'],
    ['También para dos','Muchos juegos son cara a cara en el mismo móvil. Poned vuestros nombres en Ajustes y llevad la cuenta.','⇄︎']];
  let i=0;const o=document.createElement('div');o.className='onb';document.body.appendChild(o);
  const r=()=>{o.innerHTML=`<div class="onb-c"><span class="onb-i">${S[i][2]}</span><h3>${S[i][0]}</h3><p>${S[i][1]}</p><div class="onb-d">${S.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><div class="bar"><button class="btn" id="ox">Saltar</button><button class="btn pri" id="on">${i<S.length-1?'Siguiente':'¡A jugar!'}</button></div></div>`;
    o.querySelector('#ox').onclick=close;o.querySelector('#on').onclick=()=>{sfx.pop();if(i<S.length-1){i++;r()}else close()}};
  const close=()=>{o.classList.add('out');setTimeout(()=>o.remove(),250)};r()};
/* ===== Intro épica ===== */
const intro=done=>{const ov=document.createElement('div');ov.className='intro';
  ov.innerHTML=`<canvas aria-hidden="true"></canvas><div class="i-top">Arcade de a bordo</div><button class="i-go"><span>Toca para despegar</span></button><button class="i-skip">Saltar</button>
    <div class="i-logo" aria-hidden="true"><b class="l1">ARCADE</b><span class="l2">de a bordo</span><span class="l3"><em>0</em> juegos</span></div>`;
  document.body.appendChild(ov);document.documentElement.classList.add('introing');
  const cv=ov.querySelector('canvas'),x=cv.getContext('2d');let W,H,raf,t0=0,phase='idle',start=performance.now(),fired={},speed=.02;
  const fit=()=>{const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);
  const lights=[];for(const s of[-1,1])for(let k=0;k<26;k++)lights.push({s,z:1+k*.8});const mid=[];for(let k=0;k<14;k++)mid.push({z:1+k*1.5});
  const stars=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3}));
  const clouds=[];const easeIn=p=>p*p*p,ease=p=>1-Math.pow(1-p,3);
  const once=(k,fn)=>{if(!fired[k]){fired[k]=1;fn()}};
  const frame=now=>{const T=phase==='idle'?0:(now-t0)/1000;
    if(phase==='idle'&&now-start>2600)go2(false);
    const lift=phase==='idle'?0:easeIn(Math.min(1,T/1.7)),hz=H*(.56+lift*.9);speed=phase==='idle'?.025:.025+Math.min(1,T/1.5)*.55;
    const g=x.createLinearGradient(0,0,0,H);const dawn=Math.max(0,Math.min(1,(T-1.9)/.7));
    g.addColorStop(0,dawn?`rgb(${10+dawn*40},${14+dawn*60},${40+dawn*120})`:'#060a1f');g.addColorStop(.6,dawn?`rgb(${30+dawn*180},${40+dawn*90},${90+dawn*40})`:'#16204d');g.addColorStop(1,dawn?'#ffb36b':'#2b2350');x.fillStyle=g;x.fillRect(0,0,W,H);
    const sh=phase==='go'&&T<2.3?Math.min(1,T/1.2)*3:0;x.save();x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
    stars.forEach(s=>{const y=(s.y*H*.6+lift*H*.5)%(H);x.globalAlpha=.6*(1-dawn);x.fillStyle='#fff';x.fillRect(s.x*W,y,s.r,s.r+lift*6)});x.globalAlpha=1;
    if(hz<H+40){x.fillStyle='#0b0d18';x.fillRect(0,hz,W,H-hz);
      const vx=W/2,R=(z)=>({y:hz+(H*.9)/z,sc:1/z});
      x.fillStyle='#14182a';x.beginPath();x.moveTo(vx-W*1.4,H+H*lift);x.lineTo(vx-6,hz);x.lineTo(vx+6,hz);x.lineTo(vx+W*1.4,H+H*lift);x.fill();
      mid.forEach(m=>{m.z-=speed*1.6;if(m.z<.6)m.z+=21;const a=R(m.z),b=R(m.z+.5);if(a.y>H)return;x.fillStyle='#fff4d6aa';x.beginPath();x.moveTo(vx-3*a.sc*8,a.y);x.lineTo(vx+3*a.sc*8,a.y);x.lineTo(vx+3*b.sc*8,b.y);x.lineTo(vx-3*b.sc*8,b.y);x.fill()});
      lights.forEach(l=>{l.z-=speed;if(l.z<.5)l.z+=21;const p=R(l.z),lx=vx+l.s*(W*.62)*p.sc,r=Math.max(1,9*p.sc);if(p.y>H+20)return;
        x.fillStyle=l.s<0?'#ffcf6b':'#ffffff';x.globalAlpha=Math.min(1,p.sc*3);x.beginPath();x.arc(lx,p.y,r,0,7);x.fill();
        if(speed>.15){const q=R(l.z+speed*6);x.strokeStyle=x.fillStyle;x.lineWidth=r*1.4;x.beginPath();x.moveTo(lx,p.y);x.lineTo(vx+l.s*(W*.62)*q.sc,q.y);x.stroke()}x.globalAlpha=1})}
    if(phase==='go'){if(T>1.35&&T<2.5){if(clouds.length<26&&Math.random()<.7)clouds.push({x:(Math.random()-.5)*W*.6,y:(Math.random()-.5)*H*.5,s:.1,v:.04+Math.random()*.05})}
      clouds.forEach(c=>{c.s+=c.v*(1+c.s);const a=Math.max(0,.9-c.s*.1);x.globalAlpha=a;for(let k=0;k<5;k++){const cx=W/2+c.x*c.s+(k-2)*60*c.s,cy=H*.45+c.y*c.s+Math.sin(k)*14*c.s,r=62*c.s;const rg=x.createRadialGradient(cx,cy-r*.3,r*.1,cx,cy,r);rg.addColorStop(0,'#ffffff');rg.addColorStop(.55,'#e8ecf8');rg.addColorStop(1,'rgba(200,210,235,0)');x.fillStyle=rg;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}});x.globalAlpha=1;
      if(T>2.05&&T<2.5){x.fillStyle=`rgba(255,255,255,${1-Math.abs(T-2.25)/.25})`;x.fillRect(0,0,W,H)}
      once('w',()=>{if(T>1.3)sfx.whoosh&&sfx.whoosh()});if(T<1.3)fired.w=0;
      if(T>2.3)once('logo',()=>{ov.classList.add('logo');setTimeout(()=>{sfx.thump&&sfx.thump();ov.classList.add('shake');A.confetti(140)},230)});
      if(T>2.85)once('l2',()=>sfx.pop());
      if(T>3.15)once('l3',()=>{sfx.pop();const em=ov.querySelector('.l3 em');let k=0;const it=setInterval(()=>{k=Math.min(ORDER.length,k+3);em.textContent=k;sfx.tick&&sfx.tick();if(k>=ORDER.length){clearInterval(it);sfx.good()}},28)});
      if(T>4.5)once('out',finish)}
    x.restore();raf=requestAnimationFrame(frame)};
  const go2=withTap=>{if(phase!=='idle')return;phase='go';t0=performance.now();ov.classList.add('going');if(withTap)sfx.engine&&sfx.engine()};
  let ended=false;const finish=()=>{if(ended)return;ended=true;ov.classList.add('out');document.documentElement.classList.remove('introing');done&&done();setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);ov.remove()},700)};
  ov.querySelector('.i-skip').onclick=e=>{e.stopPropagation();finish()};
  ov.addEventListener('pointerdown',e=>{if(e.target.closest('.i-skip'))return;if(phase==='idle')go2(true);else if(!fired.logo){t0=performance.now()-2300}});
  raf=requestAnimationFrame(frame)};

const CATNAME=Object.fromEntries(CATS.map(([k,t])=>[k,t]));
/* ===== Progreso: misiones del día, logros, tiempo de juego ===== */
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const P=()=>Object.assign({wins:0,recs:0,time:{},total:0,days:{},mdone:0,perfect:0,ach:{},flights:0,landed:0},store.get('prog',{}));
const saveP=p=>store.set('prog',p);
const today=p=>{const k=dayKey();if(!p.days[k]){p.days[k]={played:[],wins:0,wc:{},recs:0,time:0,newg:0,done:[]};const ks=Object.keys(p.days);if(ks.length>14)ks.slice(0,ks.length-14).forEach(x=>delete p.days[x])}return p.days[k]};
const seeded=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
const missions=()=>{const r=seeded('m'+dayKey()),pick=a=>a[Math.floor(r()*a.length)],dId=ORDER[dayIdx()],played=store.get('played',[]);
  const A1=[{id:'day',t:`Juega al juego del día: ${G[dId].name}`,goal:1,v:d=>d.played.includes(dId)?1:0,g:dId}];
  if(played.filter(x=>G[x]).length<ORDER.length)A1.push({id:'new',t:'Estrena un juego que no hayas probado',goal:1,v:d=>d.newg});
  const okc=(L,n)=>{const f=L.filter(c=>ORDER.filter(x=>G[x].cat===c&&!used(x)).length>=n);return f.length?f:L};
  const wcat=pick(okc(['estrategia','cartas','puzles','mente'],1)),pc=pick(okc(['arcade','puzles','mente','cartas','estrategia','dos'],2));
  const A2=[{id:'w2',t:'Consigue 2 victorias o récords',goal:2,v:d=>d.wins+d.recs},{id:'w4',t:'Consigue 4 victorias o récords',goal:4,v:d=>d.wins+d.recs},{id:'wc',t:`Gana una partida de ${CATNAME[wcat]}`,goal:1,v:d=>d.wc[wcat]||0,f:wcat}];
  const A3=[{id:'p3',t:'Juega a 3 juegos distintos',goal:3,v:d=>d.played.length},{id:'p5',t:'Juega a 5 juegos distintos',goal:5,v:d=>d.played.length},{id:'pc',t:`Juega a 2 juegos de ${CATNAME[pc]}`,goal:2,v:d=>d.played.filter(x=>G[x]&&G[x].cat===pc).length,f:pc},{id:'rec',t:'Supera uno de tus récords',goal:1,v:d=>d.recs},{id:'t20',t:'Juega 20 minutos',goal:20,v:d=>Math.floor(d.time/60000)}];
  return[pick(A1),pick(A2),pick(A3)]};
const sumW=o=>{let w=0;for(const k in o||{})w+=o[k].w||0;return w};
const ACH=[
  ['first','Primer embarque','Juega tu primer juego',p=>store.get('played',[]).length>=1],
  ['t10','Turista','Prueba 10 juegos distintos',p=>store.get('played',[]).length>=10],
  ['t30','Viajero incansable','Prueba 30 juegos distintos',p=>store.get('played',[]).length>=30],
  ['t60','Trotamundos','Prueba 60 juegos distintos',p=>store.get('played',[]).length>=60],
  ['all','Vuelta al mundo','Prueba todos los juegos',p=>ORDER.every(x=>store.get('played',[]).includes(x))],
  ['w1','Primera victoria','Gana tu primera partida',p=>p.wins>=1],
  ['w25','Imparable','Suma 25 victorias',p=>p.wins>=25],
  ['w100','Leyenda','Suma 100 victorias',p=>p.wins>=100],
  ['r10','Rompe récords','Supera 10 de tus récords',p=>p.recs>=10],
  ['m1','Misión cumplida','Completa una misión del día',p=>p.mdone>=1],
  ['m10','Agente secreto','Completa 10 misiones',p=>p.mdone>=10],
  ['pd','Día perfecto','Completa las tres misiones de un día',p=>p.perfect>=1],
  ['ch1','Jaque mate','Gana al ajedrez a la máquina',p=>sumW(Object.fromEntries(Object.entries(store.get('chstats',{})).filter(([k])=>k[0]==='l')))>=1],
  ['ch4','Experto en ajedrez','Gana al ajedrez en nivel Experto',p=>((store.get('chstats',{}).l4||{}).w||0)>=1],
  ['ch5','Gran maestro','Gana al ajedrez en nivel Maestro',p=>((store.get('chstats',{}).l5||{}).w||0)>=1],
  ['hg5','Diccionario andante','Acierta 5 palabras seguidas en el ahorcado',p=>store.get('hgbest',0)>=5],
  ['str','Estratega','Gana a la máquina en damas, reversi y cinco en raya',p=>store.get('dmwins',0)>0&&store.get('rvwins',0)>0&&store.get('gkwins',0)>0],
  ['cards','Tahúr','Gana un solitario, unas Celdas libres y una brisca',p=>store.get('solwins',0)>0&&store.get('fcwins',0)>0&&store.get('brwins',0)>0],
  ['puz','Cerebrito','Resuelve un sudoku, un nonograma y un mahjong',p=>store.get('sdkwins',0)>0&&store.get('ngwins',0)>0&&store.get('mjwins',0)>0],
  ['k2048','Diez mil','Llega a 10.000 puntos en 2048',p=>store.get('2048best',0)>=10000],
  ['duo','Cara a cara','Prueba todos los juegos de Cara a cara',p=>ORDER.filter(x=>G[x]&&G[x].cat==='dos').every(x=>store.get('played',[]).includes(x))],
  ['night','Noctámbulo','Juega entre la una y las cinco de la madrugada',p=>!!p.night],
  ['d3','Constante','Juega tres días seguidos',p=>(p.skbest||0)>=3],
  ['h1','Vuelo corto','Juega una hora en total',p=>p.total>=3600e3],
  ['h5','Transoceánico','Juega cinco horas en total',p=>p.total>=5*3600e3],
  ['fl','Facturado','Registra la duración de un vuelo',p=>p.flights>=1],
  ['land','Aterrizaje','Llega al final de la cuenta atrás de un vuelo',p=>p.landed>=1],
  ['md10','Medallista','Consigue medalla en 10 juegos',()=>{const c=A.medalCount();return c[1]+c[2]+c[3]>=10}],
  ['md5o','Fiebre del oro','Consigue el oro en 5 juegos',()=>A.medalCount()[3]>=5],
  ['md50','Vitrina llena','Consigue medalla en 50 juegos',()=>{const c=A.medalCount();return c[1]+c[2]+c[3]>=50}]];
/* avisos en cola para que no se pisen */
const NQ=[];let nBusy=false;
const notify=(m,big)=>{NQ.push([m,big]);if(!nBusy)nNext()};
const nNext=()=>{const it=NQ.shift();if(!it){nBusy=false;return}nBusy=true;if(it[1]&&(!A.cur||it[1]===2))A.celebrate(it[0]);else{sfx.good();toast(it[0])}setTimeout(nNext,2600)};
const checkProg=(quiet)=>{const p=P(),d=today(p),ms=missions();let ch=false;
  ms.forEach(m=>{if(!d.done.includes(m.id)&&m.v(d)>=m.goal){d.done.push(m.id);p.mdone++;ch=true;if(!quiet)notify('Misión cumplida: '+m.t,false);
    if(ms.every(x=>d.done.includes(x.id))){p.perfect++;if(!quiet)notify('¡Día perfecto! Tres de tres misiones',2)}}});
  ACH.forEach(([id,name,,fn])=>{if(!p.ach[id]){let ok=false;try{ok=fn(p)}catch(e){}if(ok){p.ach[id]=Date.now();ch=true;if(!quiet)notify('Logro: '+name,true)}}});
  if(ch)saveP(p);return p};
/* ganar a otra persona en el mismo móvil suma en el día, pero no da medallas: ahí siempre gana alguien */
let cara=false;
A.on('win',()=>{const p=P(),d=today(p),dos=cara;cara=false;p.wins++;d.wins++;if(A.cur&&!dos){p.wbg=p.wbg||{};p.wbg[A.cur]=(p.wbg[A.cur]||0)+1}const c=G[A.cur]&&G[A.cur].cat;if(c)d.wc[c]=(d.wc[c]||0)+1;saveP(p);setTimeout(checkProg,1200)});
A.on('record',()=>{if(!A.cur)return;const p=P(),d=today(p);p.recs++;d.recs++;saveP(p);setTimeout(checkProg,1200)});
/* marcador de pareja: suma las partidas a dos de todos los juegos */
A.duel=w=>{cara=true;if(!w)return;const D=store.get('duel',{s:[0,0],log:[]});D.s[w-1]++;D.log.unshift({g:A.cur,w,t:Date.now()});D.log=D.log.slice(0,40);store.set('duel',D);const p=P();p.duels=(p.duels||0)+1;saveP(p)};
const duelCard=()=>{const D=store.get('duel',null);if(!D||!(D.s[0]+D.s[1]))return'';const lead=D.s[0]===D.s[1]?'Empate':`Gana ${A.P(D.s[0]>D.s[1]?1:2)}`;
  return `<section class="duelc"><div class="dl-h"><b>Marcador de pareja</b><span>${lead}</span></div><div class="dl-s"><div><em>${A.P(1)}</em><b>${D.s[0]}</b></div><i>–</i><div><b>${D.s[1]}</b><em>${A.P(2)}</em></div></div>
    <div class="dl-log">${D.log.slice(0,6).map(x=>G[x.g]?`<span class="w${x.w}">${G[x.g].name}</span>`:'').join('')}</div></section>`};
/* tiempo de juego y aviso de descanso */
let tick=null,sinceBreak=0;
const startTick=id=>{clearInterval(tick);tick=setInterval(()=>{if(document.visibilityState!=='visible')return;const p=P(),d=today(p);p.time[id]=(p.time[id]||0)+10000;p.total+=10000;d.time+=10000;saveP(p);
  sinceBreak+=10000;if(sinceBreak>=50*60000){sinceBreak=0;notify('Llevas un buen rato jugando. Estira las piernas y bebe agua.',false)}if(p.total%60000<10000)checkProg()},10000)};
const stopTick=()=>{clearInterval(tick);tick=null};
const missionCard=(compact)=>{const p=checkProg(true),d=today(p),ms=missions(),n=ms.filter(m=>d.done.includes(m.id)).length;
  return `<section class="msn${n===3?' all':''}"><div class="msn-h"><b>Misiones de hoy</b><span>${n===3?'¡Día perfecto!':n+' de 3'}</span></div>${ms.map(m=>{const ok=d.done.includes(m.id),v=Math.min(m.goal,m.v(d));
    return `<button class="ms1${ok?' dn':''}" ${m.g?`data-g="${m.g}"`:m.f?`data-mf="${m.f}"`:''}><i class="mck">${ok?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>':''}</i><span>${m.t}</span><em>${v}/${m.goal}</em><u style="--p:${v/m.goal}"></u></button>`}).join('')}</section>`};
const stamp=id=>{{const p=P(),d=today(p);p.opens=p.opens||{};p.opens[id]=(p.opens[id]||0)+1;if(!d.played.includes(id))d.played.push(id);if(!store.get('played',[]).includes(id))d.newg++;const h=new Date().getHours();if(h>=1&&h<5)p.night=1;{const k=dayKey(),y=new Date(Date.now()-864e5),yk=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();if(p.skd!==k){p.skn=p.skd===yk?(p.skn||0)+1:1;p.skd=k;p.skbest=Math.max(p.skbest||0,p.skn)}}saveP(p);setTimeout(checkProg,1500)}
  const pl=store.get('played',[]);const r=store.get('recent',[]);store.set('recent',[id,...r.filter(x=>x!==id)].slice(0,8));
  if(pl.includes(id))return;const[before]=rankOf(pl.filter(x=>G[x]).length);pl.push(id);store.set('played',pl);const sd=store.get('stampd',{});sd[id]=new Date().toLocaleDateString('es-ES',{day:'2-digit',month:'short'}).replace('.','').toUpperCase();store.set('stampd',sd);const[after]=rankOf(pl.filter(x=>G[x]).length);
  setTimeout(()=>{if(after[1]!==before[1])notify('¡Nuevo rango: '+after[1]+'!',true);else notify('Nuevo sello en tu pasaporte · '+pl.length+' de '+ORDER.length,false)},900)};
/* ===== Tarjeta de resultado: repetir o pasar a otro juego ===== */
const NOCARD=['chess','bj','siete','hilo','vpoker','tug','duel','draw'];
let rcEl=null,rcT=0,rcWait=false,newMedal=null;
const hideCard=()=>{clearTimeout(rcT);rcWait=false;if(rcEl){const e=rcEl;rcEl=null;e.classList.add('out');setTimeout(()=>e.remove(),200)}};
A.carded=()=>rcWait||!!rcEl;
const boardCv=()=>$(app,'#gm .shell canvas.cv');
/* en los juegos de lienzo solo hay tarjeta si el juego dice cómo ha acabado (A.finish) o cómo se repite (A.again) */
const hasCard=(id,kind)=>!!id&&!NOCARD.includes(id)&&(kind==='end'||!!A.again||!boardCv());
const nextGame=id=>{const pl=store.get('played',[]),c=G[id].cat,L=byPlay()(ORDER).filter(x=>x!==id&&!used(x));return L.find(x=>G[x].cat===c&&!pl.includes(x))||L.find(x=>!pl.includes(x))||L.filter(x=>G[x].cat===c)[Math.random()*3|0]||L[0]};
const NEWRE=/^(nuev|otr|repartir|mezclar|empezar|siguiente|revancha|jugar)/i;
const again=()=>{if(A.again)return[A.again,A.againL||'Jugar otra vez'];
  const bs=[...document.querySelectorAll('#gm button')].filter(b=>!b.disabled&&b.offsetParent&&!b.closest('.seg'));
  const nx=bs.find(b=>b.closest('.lvb')&&b.textContent.trim()==='›')||bs.find(b=>/^Nivel ›$/.test(b.textContent.trim()));if(nx)return[()=>nx.click(),'Siguiente nivel'];
  const b=bs.find(b=>b.matches('.pri')&&NEWRE.test(b.textContent.trim()))||bs.find(b=>NEWRE.test(b.textContent.trim()));if(b)return[()=>b.click(),b.textContent.trim()];
  const cv=boardCv();if(cv)return[()=>{const r=cv.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:91,isPrimary:true};cv.dispatchEvent(new PointerEvent('pointerdown',o));cv.dispatchEvent(new PointerEvent('pointerup',o))},'Jugar otra vez'];
  return null};
const medalRow=id=>{const n=newMedal&&newMedal.id===id?newMedal.m:null;newMedal=null;const m=A.medal(id);
  return n?`<div class="rc-m new">${A.medalIcon(n.lv)}<b>¡Medalla de ${n.name}!</b></div>`:m.next?`<div class="rc-m">${A.medalIcon(m.lv+1,false)}<span>${A.toMedal(m.next)}: ${m.goal}</span></div>`:`<div class="rc-m">${A.medalIcon(3)}<span>Tienes las tres medallas</span></div>`};
const marcador=()=>{const D=store.get('duel',null);return D&&D.s[0]+D.s[1]>1?`Marcador: ${A.P(1)} ${D.s[0]} · ${D.s[1]} ${A.P(2)}`:''};
const card=(kind,msg,o)=>{const id=A.cur,dos=cara;if(!hasCard(id,kind))return false;clearTimeout(rcT);rcWait=true;rcT=setTimeout(()=>{rcWait=false;if(A.cur!==id)return;hideCard();
  const g=G[id],st=(($(app,'#gm .status')||{}).textContent||'').trim().replace(/^(Turno|Te toca|Juega |Toca |Pulsa ).*/,''),p=P(),w=(p.wbg||{})[id]||0,rc=g.rec&&g.rec(),end=A.pase.over(),ag=end?[null,'Conseguir el pase']:again(),nx=nextGame(id);
  let small,title,line;
  if(kind==='end'){const u=o.unit||(o.fmt?['','']:['punto','puntos']);small=o.kind==='rec'?'¡Nuevo récord!':o.kind==='first'?'Tu primera marca':o.title||'Fin de la partida';title=(o.fmt?o.fmt(o.score):A.fmt(o.score))+(u[0]?' '+u[o.score===1?0:1]:'');line=[o.kind!=='end'&&o.title||'',o.kind==='end'&&o.best?'Tu récord: '+(o.fmt?o.fmt(o.best):A.fmt(o.best)):'',o.note||''].filter(Boolean).join(' · ')}
  else{small={win:'¡Conseguido!',tie:'Nadie gana',lose:'Otra vez será'}[kind];title=kind==='win'?(msg||'¡Bien jugado!'):kind==='tie'?(msg||'Empate'):(st&&st.length<60?st:'Fin de la partida');
    line=[kind==='win'&&st&&st.length<70&&!A.norm(title).includes(A.norm(st).replace(/[¡!.]/g,''))?st:'',dos?marcador():rc||(w?w+(w===1?' victoria':' victorias'):'')].filter(Boolean).join(' · ')}
  const e=document.createElement('div');e.className='rescard k-'+kind;e.setAttribute('role','dialog');e.setAttribute('aria-label','Resultado');e.style.setProperty('--ac',`var(--${g.ac})`);
  e.innerHTML=`<button class="x" aria-label="Ver el tablero">✕</button><div class="rc-top"><span class="gsk">${art(id)}</span><div><small>${small}</small><h3></h3><p></p></div></div>${dos?'':medalRow(id)}<div class="rc-b${ag?'':' one'}"><button class="btn" data-a="nx"><em>Probar otro</em>${G[nx].name}</button>${ag?'<button class="btn pri" data-a="ag"></button>':''}</div>`;
  e.querySelector('h3').textContent=title;const pe=e.querySelector('p');pe.textContent=line;pe.hidden=!line;if(ag)e.querySelector('[data-a=ag]').textContent=ag[1];
  e.onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.a==='ag'&&end){hideCard();sfx.tap();A.pase.sheet(id)}else if(b.dataset.a==='ag'){hideCard();sfx.tap();ag[0]()}else if(b.dataset.a==='nx'){hideCard();sfx.tap();go(nx,b)}else{sfx.tap();hideCard()}};
  document.body.appendChild(e);rcEl=e},kind==='win'?1100:kind==='end'?750:900);return true};
/* fin de la partida de prueba: el tablero queda quieto y se ofrece el pase */
A.on('trialend',id=>{const gm=$(app,'#gm');if(gm)gm.inert=true;A.keyH=null;setTimeout(()=>{if(A.cur===id&&!rcEl)A.pase.sheet(id)},1500)});
/* al comprar (o al cambiar la vista previa) se repinta lo que haya en pantalla */
A.on('pase',()=>{if(current===''||PAGES[current]){const c=current,y=scrollY;current=null;slapNext=false;show(c);scrollTo(0,y)}});
A.on('paseplay',id=>{if(!id){if(current!=='')go('');return}if(current===id){current=null;show(id)}else go(id)});
/* medallas: se apuntan al acabar; si no hay tarjeta, sale un aviso */
const medalCheck=()=>{const id=A.cur;if(!id)return;setTimeout(()=>{const m=A.medalClaim(id);if(!m)return;setTimeout(checkProg,1500);if(A.carded()&&A.cur===id)newMedal={id,m};else notify(`Medalla de ${m.name} en ${G[id].name}`,false)},60)};
let play=null; /* partida en curso: {n: jugadas, over} */
const ended=()=>{if(play){play.over=true;play.n=0;paintPlay()}medalCheck()};
A.on('card',m=>card('win',m));A.on('win',m=>m==='go'?medalCheck():ended());A.on('lose',()=>{card('lose');ended()});A.on('tie',m=>{card('tie',m);ended()});A.on('end',o=>{card('end','',o);ended()});
document.addEventListener('pointerdown',e=>{if(rcEl&&!rcEl.contains(e.target)){eat=Date.now();e.preventDefault();e.stopPropagation();hideCard()}
  /* quien juega rápido sigue tocando cuando ya ha perdido: esos toques no deben empezar otra partida */
  else if(rcWait&&e.target.closest&&e.target.closest('#gm .shell canvas.cv')){eat=Date.now();e.preventDefault();e.stopPropagation()}},true);
/* el toque que cierra la tarjeta no debe jugar también en el tablero */
let eat=0;document.addEventListener('click',e=>{if(Date.now()-eat<450){eat=0;e.preventDefault();e.stopPropagation()}},true);
/* ===== Hoja del juego: ayuda, medallas y ajustes rápidos; en los juegos en tiempo real también es la pausa ===== */
const LIVE=id=>G[id].cat==='arcade'||['calc','stroop','hockey','pong','tug','simon'].includes(id);
let shEl=null;
const closeSheet=()=>{if(!shEl)return;const e=shEl;shEl=null;e.classList.add('out');A.after0(()=>e.remove(),220);A.freeze(document.visibilityState==='hidden')};
const gameSheet=(id,how)=>{if(shEl)return;const g=G[id],p=P(),w=(p.wbg||{})[id]||0,t=p.time[id]||0,o=(p.opens||{})[id]||0,r=g.rec&&g.rec(),m=A.medal(id),first=how==='first',paused=how==='pause';A.freeze(true);
  const e=document.createElement('div');e.className='gsh'+(first?' fst':'');e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',paused?'En pausa':'Cómo se juega');e.style.setProperty('--ac',`var(--${g.ac})`);
  const TG=[['snd','Sonido',A.isMuted()?I.mute:I.snd,!A.isMuted()],['mus','Música',I.note,store.get('music',false)],['hap','Vibración',I.vib,store.get('haptic',true)],['fav','Favorito',I.star,store.get('favs',[]).includes(id)]];
  e.innerHTML=`<div class="gsh-c" tabindex="-1"><button class="x" data-a="go" aria-label="Cerrar">✕</button><div class="gsh-h"><span class="gsk">${art(id)}</span><div><small>${paused?'En pausa':first?'Primera vez':'Cómo se juega'}</small><h3>${g.name}</h3></div></div>
    <p class="gsh-p">${g.help}</p>
    <div class="gsh-m">${[1,2,3].map(l=>`<div class="${m.lv>=l?'got':''}">${A.medalIcon(l,m.lv>=l)}<span>${m.goals[l-1]}</span></div>`).join('')}</div>
    ${first?'':`<p class="gsh-r">${[r,w&&!/ganad|resuelt/.test(r||'')?w+(w===1?' victoria':' victorias'):'',o+(o===1?' vez jugado':' veces jugado'),t?hm(t):''].filter(Boolean).join(' · ')}</p>
    <div class="gsh-t">${TG.map(([k,n,ic,on])=>`<button data-t="${k}" aria-pressed="${on}" class="${on?'on':''}">${ic}<span>${n}</span></button>`).join('')}</div>`}
    <div class="bar">${!first&&LIVE(id)&&boardCv()?'<button class="btn" data-a="re">Empezar de nuevo</button>':''}<button class="btn pri" data-a="go">${first?'¡A jugar!':paused?'Seguir':'Volver al juego'}</button></div></div>`;
  e.onclick=v=>{if(v.target===e){closeSheet();return}const b=v.target.closest('button');if(!b)return;const k=b.dataset.t;
    if(k){let on;if(k==='snd'){on=A.isMuted();A.setMute(!on);b.querySelector('svg').outerHTML=on?I.snd:I.mute}else if(k==='mus'){on=!store.get('music',false);A.setMusic(on)}else if(k==='hap'){on=!store.get('haptic',true);store.set('haptic',on);if(on)A.buzz(25)}
      else{const f=store.get('favs',[]);on=!f.includes(id);store.set('favs',on?[id,...f]:f.filter(x=>x!==id))}b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);sfx.tap();return}
    sfx.tap();closeSheet();if(b.dataset.a==='re'){current=null;show(id)}};
  document.body.appendChild(e);shEl=e;e.firstElementChild.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shEl){e.stopPropagation();closeSheet()}},true);
/* al salir de la app todo se detiene; al volver, los juegos en tiempo real esperan en pausa */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){A.freeze(true);return}if(shEl)return;const id=A.cur;if(id&&LIVE(id)&&play&&play.n>0&&!play.over&&!A.carded())gameSheet(id,'pause');else A.freeze(false)});
/* «Nueva partida» no destaca mientras se juega y pide confirmación si hay algo que perder */
const ISNEW=/^(nueva partida|otra ronda|nueva|nuevo|nuevo tablero|otro tablero|nuevo sudoku|nuevo código|otra sopa|mezclar|empezar de nuevo|reiniciar)$/i,FREESEG={chess:1,sudoku:1,schulte:1,caps:1,duel:1,nono:1,p15:1,pipes:1,bin:1,kk:1,flow:1};
const paintPlay=()=>{const gm=$(app,'#gm');if(gm)gm.classList.toggle('playing',!!play&&play.n>0&&!play.over)};
const guard=gm=>{let ask=null,askT=0;const off=()=>{if(!ask)return;const b=ask;ask=null;clearTimeout(askT);if(b.isConnected){b.classList.remove('ask');if(b.dataset.t0!=null){b.textContent=b.dataset.t0;delete b.dataset.t0}}};
  gm.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&rcWait&&(b.closest('.seg')||b.matches('.btn')&&NEWRE.test(b.textContent.trim())))hideCard();const sg=b&&b.closest('.seg'),nw=b&&b.matches('.btn')&&ISNEW.test((b.dataset.t0||b.textContent).trim());
    if(!sg&&!nw){off();return}if(sg&&(b.classList.contains('on')||FREESEG[A.cur]||!sg.dataset.seg))return;
    if(play.n>=4&&!play.over&&ask!==b){e.stopPropagation();e.preventDefault();off();ask=b;b.classList.add('ask');if(nw){b.dataset.t0=b.textContent;b.textContent='¿Seguro? Toca otra vez'}else toast('Perderás la partida: toca otra vez para cambiar');sfx.move();askT=setTimeout(off,3200);return}
    off();play.n=0;play.over=false;paintPlay();if(sg)setTimeout(()=>gm.dispatchEvent(new Event('refit')),60)},true);
  const mark=e=>{if(e.target.closest('.seg,.head')||e.target.closest('.btn')&&ISNEW.test(e.target.closest('.btn').textContent.trim()))return;if(!e.target.closest('button,canvas,[data-i],polygon,.cd,.naipe,.ce'))return;if(play.over){if(e.target.closest('canvas.cv')){play.over=false;play.n=0}else{if(e.target.closest('.btn')){play.over=false;play.n=0;paintPlay()}return}}play.n++;paintPlay()};
  gm.addEventListener('pointerdown',mark,true)};
const game=id=>{const g=G[id];store.set('last',id);stamp(id);document.documentElement.style.setProperty('--ac',`var(--${g.ac})`);document.documentElement.classList.add('ingame');document.documentElement.dataset.ac=g.ac;
  app.innerHTML=`<div class="gscreen"><div class="game">
    <div class="gbar"><button class="ib" id="bk" aria-label="Volver a los juegos">${I.back}</button>
      <div class="gt"><span class="gsk" style="--ac:var(--${g.ac})">${art(id)}</span><div><h2 style="--tl:${g.name.length}">${g.name}</h2><small>${A.pase.state(id)==='trial'?'Partida de prueba':CATNAME[g.cat]||''}</small></div></div>
      <button class="ib" id="hp" aria-label="${LIVE(id)?'Pausa y ayuda':'Cómo se juega'}">${LIVE(id)?I.pause:I.help}</button></div>
    <div id="gm"></div></div></div>`;
  $(app,'#bk').onclick=()=>go('');A.cur=id;A.again=A.againL=null;play={n:0,over:false};A.pase.enter(id);startTick(id);
  $(app,'#hp').onclick=()=>{sfx.tap();gameSheet(id,LIVE(id)&&play.n>0&&!play.over?'pause':'help')};
  const gm=$(app,'#gm');guard(gm);const c=g.mount(gm);[...gm.children].forEach((ch,i)=>ch.style.setProperty('--n',i));gm.classList.add('stag');
  if(!store.get('seen_'+id,false)){store.set('seen_'+id,true);gameSheet(id,'first')}
  /* reparte el alto (con medidas de maquetación, que no cuentan las animaciones de entrada): si sobra, el tablero se centra; si falta, se encoge lo justo para que todo quepa sin desplazar la página */
  const fitB=()=>{const sh=gm.querySelector(':scope>.shell,:scope>div>.shell,:scope>.felt');if(!sh||!gm.isConnected)return;const cv=sh.querySelector('canvas.cv'),syn=()=>{if(cv&&cv.width)cv.style.height=cv.clientWidth*cv.height/cv.width+'px'};sh.style.width='';sh.style.marginInline='';syn();gm.style.setProperty('--gap','0px');
    const pad=(parseFloat(getComputedStyle(gm.parentElement).paddingBottom)||0)+(parseFloat(getComputedStyle(document.body).paddingBottom)||0),top=(()=>{let y=0;for(let e=gm;e;e=e.offsetParent)y+=e.offsetTop;return y})(),low=()=>{let m=0;for(const c of gm.children)if(c.offsetHeight&&!(c.matches('.bar')&&c===gm.lastElementChild))m=Math.max(m,c.offsetTop-gm.offsetTop+c.offsetHeight);const lb=gm.lastElementChild;if(lb&&lb.offsetHeight)m+=lb.matches('.bar')?lb.offsetHeight+5:parseFloat(getComputedStyle(lb).marginBottom)||0;return m+top+pad-innerHeight};
    let o=low();if(o<=1){gm.style.setProperty('--gap',Math.round(Math.min(110,-o*.42))+'px');return}
    /* el tablero se estrecha hasta que cabe; si no gana alto al estrecharse, se deja como estaba */
    const w=sh.offsetWidth,h0=sh.offsetHeight,o0=o;let W=w;for(let k=0;k<5&&o>1&&W>w*.7;k++){W=Math.max(w*.7,W-Math.max(1,o/Math.max(.7,sh.offsetHeight/W)));sh.style.width=W+'px';sh.style.marginInline='auto';syn();o=low()}
    if(h0-sh.offsetHeight<o0*.4){sh.style.width='';sh.style.marginInline='';syn()}};
  fitB();const fT=setTimeout(fitB,300);gm.addEventListener('refit',fitB);addEventListener('resize',fitB);A.refit=fitB;
  const onS=()=>{const b=$(app,'.gbar');if(b)b.classList.toggle('scrolled',scrollY>8)};addEventListener('scroll',onS,{passive:true});
  return()=>{clearTimeout(fT);removeEventListener('resize',fitB);removeEventListener('scroll',onS);stopTick();hideCard();closeSheet();document.querySelectorAll('.lvs').forEach(x=>x.remove());A.freeze(false);play=null;A.pase.leave();A.cur='';A.again=A.againL=null;c&&c()}};

let current=null,homeY=0;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAGES={pasaporte:passport,ajustes:settings};
const show=id=>{if(!G[id]&&!PAGES[id])id='';if(G[id]&&id!==current&&used(id)){const k=id;id='';setTimeout(()=>{setHash('');A.pase.sheet(k)},0)}document.querySelectorAll('.onb').forEach(x=>x.remove());if(id===current)return;if(current==='')homeY=scrollY;const prev=current;current=id;app.classList.remove('returning');if(cleanup)try{cleanup()}catch(e){}cleanup=null;A.keyH=null;
  if(!id){document.documentElement.classList.remove('ingame');cleanup=home()||null;
    if(prev){app.classList.add('returning');const c=$(app,`.stk[data-g="${prev}"]`);try{scrollTo(0,homeY)}catch(e){}if(c){c.classList.add('back');setTimeout(()=>c.classList.remove('back'),1300)}}
    else try{scrollTo(0,0)}catch(e){}}
  else if(PAGES[id]){document.documentElement.classList.remove('ingame');cleanup=PAGES[id]()||null;try{scrollTo(0,0)}catch(e){}}
  else{cleanup=game(id)||null;try{scrollTo(0,0)}catch(e){}}};
const setHash=id=>{try{if(location.hash.slice(1)!==id){if(id)location.hash=id;else history.pushState?history.pushState(null,'',location.pathname+location.search):(location.hash='')}}catch(e){}};
let busyNav=false;
/* transición: la ilustración de la tarjeta crece hasta ocupar la pantalla y se convierte en el juego */
const zoomIn=(id,from)=>{const g=G[id];if(busyNav)return;if(reduce()||!from||!from.getBoundingClientRect){show(id);setHash(id);return}busyNav=true;
  const r=from.getBoundingClientRect(),z=document.createElement('div');z.className='zoomer';z.style.setProperty('--ac',`var(--${g.ac})`);
  z.innerHTML=`<div class="zart">${art(id)}</div><div class="zname"><small>${CATNAME[g.cat]||''}</small><b>${g.name}</b></div>`;document.body.appendChild(z);
  const W=innerWidth,H=innerHeight,cs=getComputedStyle(from).borderRadius||'16px';
  const anim=z.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:cs},{left:'0px',top:'0px',width:W+'px',height:H+'px',borderRadius:'0px'}],{duration:560,easing:'cubic-bezier(.75,0,.2,1)',fill:'forwards'});
  app.animate([{opacity:1,transform:'scale(1)',filter:'blur(0)'},{opacity:.0,transform:'scale(.94)',filter:'blur(6px)'}],{duration:480,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'});
  sfx.pop();
  anim.onfinish=()=>{app.getAnimations().forEach(a=>a.cancel());show(id);setHash(id);
    setTimeout(()=>{const out=z.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.06)'}],{duration:420,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});out.onfinish=()=>{z.remove();busyNav=false}},260)}};
const zoomOut=()=>{if(busyNav)return;if(reduce()){show('');setHash('');return}busyNav=true;
  const a=app.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(24px) scale(.97)'}],{duration:260,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
  a.onfinish=()=>{a.cancel();show('');setHash('');busyNav=false}};
const go=(id,from)=>{if(PAGES[id]){sfx.pop();show(id);setHash(id);return}if(id&&used(id)){if(current&&current!==id)go('');A.pase.sheet(id);return}if(id)zoomIn(id,from);else zoomOut()};
const hashId=()=>{try{return location.hash.slice(1)}catch(e){return''}};
const render=()=>show(hashId());
addEventListener('hashchange',()=>{if(!busyNav)render()});addEventListener('popstate',()=>{if(!busyNav)render()});
document.addEventListener('keydown',e=>{if(A.keyH)A.keyH(e)});
const slapIn=()=>{const b=$(app,'#allg');if(b){b.classList.remove('slap');void b.offsetWidth;b.classList.add('slap')}};
document.documentElement.classList.toggle('night',!!store.get('night',false));
/* alto útil corto: sin la muesca ni la barra de abajo */
const corto=()=>{const c=getComputedStyle(document.body);document.documentElement.classList.toggle('corto',innerHeight-(parseFloat(c.paddingTop)||0)-(parseFloat(c.paddingBottom)||0)<735)};corto();addEventListener('resize',corto);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const introDay=new Date().toDateString();if(!hashId()&&!reduce()&&(store.get('introall',false)||store.get('introday','')!==introDay)){store.set('introday',introDay);slapNext=false;render();intro(()=>{slapIn();setTimeout(welcome,700)})}else{render();if(!hashId())setTimeout(welcome,500)}

if('serviceWorker' in navigator){
  try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
})();
