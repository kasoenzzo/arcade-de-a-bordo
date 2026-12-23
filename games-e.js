/* Tercera tanda: arcade, cartas, dados, palabras y estrategia */
(()=>{
const A=ARC,{store,shuf,clamp,$,fmt,seg,segOn,chip,head,MODE,sfx,win,toast,record,norm,settle,vs,lvl,I,G}=A;
const {C:PAL,RR,stk,circ,poly,star,cloud,grad,big,tag,bits,pops,shaker,play}=A.dib,{cd}=A.naipe;

/* ===== Invasores ===== */
G.inv={name:'Invasores',d:'Defiende la Tierra de oleadas alienígenas',p:'1',ac:'lilac',cat:'arcade',
  help:'Arrastra el dedo por la pantalla para mover la nave: dispara sola. Destruye todas las naves antes de que lleguen abajo. Algunas sueltan una ayuda: disparo doble o escudo. El platillo que cruza por arriba vale 100 puntos. Cada oleada trae otra formación y va más rápida.',
  rec:()=>{const b=store.get('invbest',0);return b?'Récord '+fmt(b):''},
  mount(el){
  const SP=[['00100100','00011000','00111100','01011010','11111111','10100101'],['00100100','10011001','10111101','11011011','11111111','00100100']],SC=['#b79dff','#6fb0ff','#35d6a5','#ffc53d','#ff7aa8'],W=300,H=430,SY=H-44;
  const FORM=[(r,c)=>true,(r,c)=>(r+c)%2===0||r>2,(r,c)=>Math.abs(c-3.5)<=r+.5,(r,c)=>c!==3&&c!==4||r===0,(r,c)=>r%2===0||c%3!==1];
  /* cada dibujo se prepara una vez en su propio lienzo, con borde de pegatina */
  const spr=SC.map(col=>[0,1].map(f=>{const u=2.9,k=3,cv=document.createElement('canvas');cv.width=(8*u+6)*k;cv.height=(6*u+6)*k;const c=cv.getContext('2d');c.scale(k,k);c.translate(3,3);const each=fn=>SP[f].forEach((row,y)=>[...row].forEach((v,x)=>v==='1'&&fn(x*u,y*u)));c.fillStyle='#fff';each((x,y)=>c.fillRect(x-1.7,y-1.7,u+3.4,u+3.4));c.fillStyle=col;each((x,y)=>c.fillRect(x-.1,y-.1,u+.2,u+.2));return cv}));
  let S,tm=0;const fx=bits(),pp=pops(),sh=shaker(),stars=Array.from({length:44},()=>[Math.random()*W,Math.random()*H,Math.random()*1.3+.5]);
  const spawn=()=>{const F=FORM[(S.wave-1)%FORM.length];S.al=[];for(let r=0;r<5;r++)for(let c=0;c<8;c++)if(F(r,c))S.al.push({x:38+c*32,y:72+r*25,r});S.n0=S.al.length;S.dir=1;S.shots=[];S.bombs=[];S.drops=[];S.ufo=null};
  const reset=()=>{S={st:'ready',x:W/2,score:0,lives:3,wave:1,fire:0,safe:0,dbl:0,shield:0,frame:0};spawn();fx.clear();pp.clear()};
  const over=()=>{S.st='over';sh.hit(12);g.end(S.score,{title:'Oleada '+S.wave})};
  const g=play(el,{key:'invbest',W,H,reset,chips:chip('ol','Oleada',1)+chip('vd','Vidas',3),tip:'Arrastra para mover la nave',onShow:()=>{$(el,'#ol').textContent=S.wave;$(el,'#vd').textContent=Math.max(0,S.lives)},
    step(dt){tm+=dt;fx.step(dt);pp.step(dt);if(S.st!=='play')return;S.frame+=dt;S.safe=Math.max(0,S.safe-dt);S.dbl=Math.max(0,S.dbl-dt);
      if(!S.al.length){S.wave++;S.score+=50*S.wave;toast('¡Oleada '+S.wave+'!');sfx.good();spawn();return}
      const sp=(.26+S.wave*.07)*(1+(S.n0-S.al.length)/(S.n0*.36));let edge=false;for(const a of S.al){a.x+=S.dir*sp*dt;if(a.x<16||a.x>W-16)edge=true}if(edge){S.dir*=-1;S.al.forEach(a=>{a.y+=9;a.x+=S.dir*2})}if(S.al.some(a=>a.y>SY-26)){S.lives=0;over();return}
      S.fire-=dt;if(S.fire<=0&&S.shots.length<(S.dbl?6:3)){(S.dbl?[-8,8]:[0]).forEach(d=>S.shots.push({x:S.x+d,y:SY-14}));S.fire=S.dbl?17:21;sfx.note(900,.03)}
      S.shots.forEach(s=>s.y-=7.4*dt);S.shots=S.shots.filter(s=>s.y>-10);
      if(!S.ufo&&Math.random()<.0011*dt)S.ufo={x:-24,v:1.5+S.wave*.1};if(S.ufo){S.ufo.x+=S.ufo.v*dt;if(S.ufo.x>W+26)S.ufo=null}
      if(Math.random()<(.011+S.wave*.003)*dt){const a=S.al[Math.random()*S.al.length|0];if(!S.al.some(b=>b!==a&&Math.abs(b.x-a.x)<10&&b.y>a.y))S.bombs.push({x:a.x,y:a.y+8})}
      S.bombs.forEach(b=>b.y+=(2.4+S.wave*.17)*dt);S.bombs=S.bombs.filter(b=>b.y<H+10);
      for(const s of S.shots){if(S.ufo&&Math.abs(s.x-S.ufo.x)<18&&s.y<56&&s.y>30){s.y=-99;S.score+=100;pp.add(S.ufo.x,42,'+100',PAL.s,20);fx.add(S.ufo.x,42,20,[PAL.r,'#fff',PAL.s],{v:5});S.ufo=null;sfx.good();continue}
        const k=S.al.findIndex(a=>Math.abs(s.x-a.x)<13&&Math.abs(s.y-a.y)<10);if(k>=0){const a=S.al[k];S.al.splice(k,1);s.y=-99;S.score+=[30,20,20,10,10][a.r]*Math.min(5,S.wave);fx.add(a.x,a.y,9,[SC[a.r],'#fff'],{v:4});sfx.pop();if(Math.random()<.05&&!S.drops.length)S.drops.push({x:a.x,y:a.y,k:Math.random()<.5?'D':'E'})}}
      S.drops=S.drops.filter(d=>{d.y+=1.7*dt;if(d.y>SY-14&&d.y<SY+16&&Math.abs(d.x-S.x)<24){sfx.good();if(d.k==='D'){S.dbl=560;pp.add(S.x,SY-30,'¡Doble!',PAL.s)}else{S.shield=1;pp.add(S.x,SY-30,'¡Escudo!',PAL.s)}return false}return d.y<H+14});
      if(!S.safe)for(const b of S.bombs)if(Math.abs(b.x-S.x)<15&&b.y>SY-12&&b.y<SY+14){b.y=999;S.safe=95;A.buzz(120);if(S.shield){S.shield=0;sfx.move();fx.add(S.x,SY,18,[PAL.b,'#fff'],{v:5});break}S.lives--;sh.hit(10);fx.add(S.x,SY,22,[PAL.r,PAL.s,'#fff'],{v:5});if(S.lives<=0){over();return}sfx.bad();break}},
    draw(){const c=g.ctx;sh.on(c,()=>{grad(c,W,H,'#2c1f66','#4a2f86','#7d4b9c');c.fillStyle='#ffffffa0';stars.forEach(s=>{const y=(s[1]+S.frame*.18*s[2])%H;c.fillRect(s[0],y,s[2],s[2])});circ(c,246,H-60,58);c.fillStyle='#ffffff12';c.fill();c.fillStyle='#ffffff10';circ(c,228,H-76,15);c.fill();circ(c,266,H-44,22);c.fill();
      const f=Math.floor(S.frame/28)%2;for(const a of S.al){const q=spr[a.r][f];c.drawImage(q,a.x-14.6,a.y-11.7,29.2,23.4)}
      if(S.ufo){c.save();c.translate(S.ufo.x,42);c.beginPath();c.ellipse(0,0,19,7,0,0,7);stk(c,PAL.r,4);c.beginPath();c.arc(0,-3,8,Math.PI,0);c.closePath();stk(c,'#bfe3ff',3);c.fillStyle=PAL.s;for(const X of[-10,0,10]){circ(c,X,1,1.8);c.fill()}c.restore()}
      for(const s of S.shots){RR(c,s.x-2.4,s.y-8,4.8,14,2.4);c.fillStyle='#fff';c.fill();RR(c,s.x-1.2,s.y-7,2.4,12,1.2);c.fillStyle=PAL.s;c.fill()}
      for(const b of S.bombs){c.save();c.translate(b.x,b.y);c.beginPath();c.moveTo(0,8);c.lineTo(5,-3);c.lineTo(0,-7);c.lineTo(-5,-3);c.closePath();stk(c,PAL.r,3);c.restore()}
      for(const d of S.drops){RR(c,d.x-12,d.y-10,24,20,7);stk(c,d.k==='D'?PAL.s:PAL.b,4);c.strokeStyle='#17120a';c.lineWidth=2.6;c.beginPath();if(d.k==='D'){c.moveTo(d.x-4,d.y+5);c.lineTo(d.x-4,d.y-5);c.moveTo(d.x+4,d.y+5);c.lineTo(d.x+4,d.y-5)}else{c.moveTo(d.x-5,d.y-5);c.lineTo(d.x+5,d.y-5);c.lineTo(d.x+4,d.y+2);c.lineTo(d.x,d.y+6);c.lineTo(d.x-4,d.y+2);c.closePath()}c.stroke()}
      if(S.st!=='over'&&!(S.safe&&Math.floor(S.safe/6)%2)){c.save();c.translate(S.x,SY);if(S.st==='play'){c.fillStyle=Math.floor(tm/3)%2?PAL.s:PAL.o;poly(c,[[-5,12],[5,12],[0,20+Math.random()*4]]);c.fill()}poly(c,[[0,-16],[8,-3],[18,9],[7,12],[-7,12],[-18,9],[-8,-3]]);stk(c,'#35d6a5',5);circ(c,0,-1,4.6);stk(c,'#17120a',2.4);c.restore();if(S.shield){circ(c,S.x,SY-1,26);c.strokeStyle='#bfe3ff';c.lineWidth=3;c.setLineDash([6,5]);c.lineDashOffset=tm;c.stroke();c.setLineDash([])}}
      fx.draw(c);pp.draw(c)});
      if(S.st==='ready')tag(c,W,H,'Toca para empezar','Arrastra para moverte; disparas sola',H*.66);if(S.st==='over')tag(c,W,H,fmt(S.score)+' puntos','Toca para jugar otra vez',H*.62);g.show(S.score,S.wave+'|'+S.lives);g.say(S.st==='play'?(S.dbl?'Disparo doble':S.shield?'Con escudo':'Quedan '+S.al.length):'Arrastra para mover la nave')}});
  el.style.touchAction='none';el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)S.x=clamp(g.pt(e)[0],18,W-18)});
  g.down(x=>{S.x=clamp(x,18,W-18);if(S.st==='over'){reset();S.st='play'}else if(S.st==='ready')S.st='play'});
  A.keyH=e=>{if(e.key==='ArrowLeft'){S.x=clamp(S.x-14,18,W-18);e.preventDefault()}else if(e.key==='ArrowRight'){S.x=clamp(S.x+14,18,W-18);e.preventDefault()}else if(e.key===' '){if(S.st==='over')reset();S.st='play';e.preventDefault()}};
  reset();return()=>g.stop()}};

/* ===== Corredor ===== */
G.run={name:'Corredor',d:'Corre por la terminal saltando maletas',p:'1',ac:'red',cat:'arcade',
  help:'Toca para saltar; si mantienes pulsado, saltas más alto, y con otro toque en el aire haces un doble salto. Esquiva maletas, carritos y drones. Los billetes suman diez metros cada uno. Cada vez corres más deprisa: ¡que se escapa el vuelo!',
  rec:()=>{const b=store.get('runbest',0);return b?'Récord '+fmt(b)+' m':''},
  mount(el){
  const W=320,H=400,GY=312,X=66;let S,hold=false,tm=0;const fx=bits(),pp=pops(),sh=shaker();
  const TY=[{w:26,h:30,k:'m'},{w:44,h:30,k:'c'},{w:28,h:52,k:'p'},{w:34,h:16,k:'d',fly:1}];
  const reset=()=>{S={st:'ready',y:GY,vy:0,on:true,jm:0,O:[],B:[],sp:4.4,dist:0,bonus:0,gap:70,off:0,ph:0};fx.clear();pp.clear()};
  const score=()=>Math.floor(S.dist)+S.bonus;
  const jump=()=>{if(S.st==='over'){reset();return}if(S.st==='ready')S.st='play';if(S.on||S.jm<2){S.jm=S.on?1:2;S.vy=S.on?-10.6:-9.2;S.on=false;sfx.flap();fx.add(X,S.y,6,['#ffffffc0','#e8d9b0'],{v:2.4,r:2.4,g:.05,t:20})}};
  const g=play(el,{key:'runbest',unit:['metro','metros'],label:'Metros',W,H,reset,tip:'Toca para saltar',
    step(dt){tm+=dt;fx.step(dt);pp.step(dt);if(S.st!=='play'){return}S.sp=Math.min(10.5,S.sp+.0021*dt);S.dist+=S.sp*dt/14;S.off+=S.sp*dt;S.ph+=S.sp*dt;S.vy+=(hold&&S.vy<0?.42:.78)*dt;S.y+=S.vy*dt;if(S.y>=GY){if(!S.on&&S.vy>6)fx.add(X,GY,5,['#ffffffa0'],{v:2,r:2,g:.02,t:16});S.y=GY;S.vy=0;S.on=true;S.jm=0}
      S.gap-=dt*S.sp/4;if(S.gap<=0){const t=TY[Math.random()*(S.dist>70?4:3)|0];S.O.push({x:W+20,...t,y:t.fly?GY-(Math.random()<.5?46:74):GY,ph:Math.random()*7});if(Math.random()<.5){const hi=GY-60-Math.random()*50;for(let i=0;i<3;i++)S.B.push({x:W+90+i*30,y:hi-(i===1?10:0)})}S.gap=62+Math.random()*64-Math.min(16,S.dist/60)}
      S.O.forEach(o=>o.x-=S.sp*dt);S.B.forEach(b=>b.x-=S.sp*dt);S.O=S.O.filter(o=>o.x>-60);S.B=S.B.filter(b=>{if(Math.abs(b.x-X)<20&&b.y>S.y-56&&b.y<S.y+4){S.bonus+=10;pp.add(b.x,b.y-8,'+10',PAL.s,16);sfx.note(780+S.bonus%90*4,.09);return false}return b.x>-20});
      for(const o of S.O){const t=o.y-o.h;if(X+9>o.x+3&&X-9<o.x+o.w-3&&S.y-3>t+4&&S.y-42<o.y-2){S.st='over';sh.hit(12);fx.add(X+8,S.y-20,22,[PAL.r,PAL.s,'#fff'],{v:5});g.end(score(),'¡Tropiezo!');break}}},
    draw(){const c=g.ctx;sh.on(c,()=>{/* cielo tras los ventanales */grad(c,W,H,'#ffb27a','#ff8f6b','#d9604f');circ(c,250,128,34);c.fillStyle='#ffe6a8';c.fill();cloud(c,((-S.off*.05)%460+460)%460-80,70,1.1,'#ffffff90');cloud(c,((200-S.off*.07)%460+460)%460-80,150,.8,'#ffffff70');
      c.save();c.globalAlpha=.9;A.dib.plane(c,((420-S.off*.13)%560+560)%560-90,102,-.06,.8);c.restore();
      const off=(S.off*.45)%150;c.fillStyle='#7a2417';for(let i=-1;i<4;i++){const x=i*150-off;c.fillRect(x,0,16,H)}c.fillRect(0,0,W,26);c.fillRect(0,206,W,14);c.fillStyle='#5e1a10';c.fillRect(0,220,W,H);
      for(let i=-1;i<3;i++){const x=i*300-(S.off*.45)%300+110;RR(c,x,34,92,28,6);c.fillStyle='#17120a';c.fill();c.fillStyle=PAL.s;c.font='400 13px Lilita,system-ui';c.textAlign='center';c.fillText('PUERTA '+(12+((Math.floor((S.off*.45)/300)+i)%9+9)%9),x+46,53)}
      if(S.st!=='ready'){c.font='400 66px Lilita,system-ui';c.textAlign='center';c.fillStyle='#ffffff2b';c.fillText(fmt(score())+' m',W/2,GY-22)}
      c.fillStyle='#e8b48a';c.fillRect(0,GY,W,H-GY);c.fillStyle='#fff4d6';c.fillRect(0,GY,W,5);c.fillStyle='#d99a70';for(let i=0;i<9;i++){const x=((i*48-S.off)%432+432)%432-48;c.beginPath();c.moveTo(x,GY+5);c.lineTo(x+24,GY+5);c.lineTo(x+4,H);c.lineTo(x-20,H);c.fill()}
      for(const b of S.B){c.save();c.translate(b.x,b.y+Math.sin(tm/8+b.x*.02)*3);c.rotate(-.15);RR(c,-10,-6.5,20,13,3);stk(c,PAL.s,3.4);c.strokeStyle='#17120a80';c.lineWidth=1.6;c.beginPath();c.moveTo(3,-5);c.lineTo(3,5);c.stroke();c.restore()}
      for(const o of S.O){const t=o.y-o.h;c.fillStyle='#17120a30';if(!o.fly){c.beginPath();c.ellipse(o.x+o.w/2,GY+3,o.w*.6,4,0,0,7);c.fill()}
        if(o.k==='m'){RR(c,o.x+8,t-6,10,9,3);c.strokeStyle='#17120a';c.lineWidth=3;c.stroke();RR(c,o.x,t,o.w,o.h-3,5);stk(c,PAL.b,4);c.fillStyle='#ffffff60';c.fillRect(o.x+6,t+4,3,o.h-11);c.fillRect(o.x+17,t+4,3,o.h-11)}
        else if(o.k==='c'){c.strokeStyle='#17120a';c.lineWidth=3;c.beginPath();c.moveTo(o.x+o.w,o.y-8);c.lineTo(o.x+o.w+6,t-8);c.stroke();RR(c,o.x+2,t,o.w*.46,o.h-11,4);stk(c,PAL.l,3.5);RR(c,o.x+o.w*.5,t+6,o.w*.46,o.h-17,4);stk(c,PAL.j,3.5);RR(c,o.x,o.y-11,o.w+2,5,2);c.fillStyle='#17120a';c.fill();for(const q of[8,o.w-8]){circ(c,o.x+q,o.y-4,4.4);stk(c,'#17120a',2.4)}}
        else if(o.k==='p'){RR(c,o.x,o.y-24,o.w,22,5);stk(c,PAL.o,4);RR(c,o.x+2,t+2,o.w-4,24,5);stk(c,PAL.p,4);c.fillStyle='#ffffff60';c.fillRect(o.x+6,o.y-15,o.w-12,3);c.fillRect(o.x+7,t+11,o.w-14,3)}
        else{const y=o.y-8+Math.sin(tm/7+o.ph)*2;c.strokeStyle='#17120a';c.lineWidth=2.6;c.beginPath();c.moveTo(o.x+2,y-7);c.lineTo(o.x+o.w-2,y-7);c.stroke();c.strokeStyle='#ffffffb0';c.lineWidth=2;for(const q of[2,o.w-2]){const l=8*Math.abs(Math.sin(tm*.9));c.beginPath();c.moveTo(o.x+q-l,y-10);c.lineTo(o.x+q+l,y-10);c.stroke()}RR(c,o.x+7,y-7,o.w-14,12,6);stk(c,'#dfe5ee',3.4);circ(c,o.x+o.w/2,y,2.6);c.fillStyle=Math.floor(tm/6)%2?PAL.r:'#7a2417';c.fill()}}
      /* corredor con maletín */
      const y=S.y,run=S.on&&S.st==='play',a=run?Math.sin(S.ph*.085)*.95:S.on?0:.7,hip=y-17;c.fillStyle='#17120a30';c.beginPath();c.ellipse(X,GY+3,14*(1-(GY-y)/260),4,0,0,7);c.fill();c.lineCap='round';c.lineJoin='round';
      const limbs=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(X-1,hip);c.lineTo(X-1+Math.sin(a)*9,hip+8);c.lineTo(X-1+Math.sin(a)*13-(run?Math.max(0,-a)*7:0),y-(run&&a<0?5:0));c.moveTo(X+1,hip);c.lineTo(X+1-Math.sin(a)*9,hip+8);c.lineTo(X+1-Math.sin(a)*13-(run?Math.max(0,a)*7:0),y-(run&&a>0?5:0));c.stroke()},arm=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(X,y-34);c.lineTo(X-Math.sin(a)*11,y-25);c.lineTo(X-Math.sin(a)*11+6,y-22+Math.cos(a)*2);c.stroke()};
      limbs(10,'#fff');c.save();c.translate(X,y-28);c.rotate(.12);RR(c,-8,-12,16,24,7);stk(c,PAL.s,5);c.restore();limbs(5.6,'#1c2a5e');c.save();c.translate(X,y-28);c.rotate(.12);RR(c,-8,-12,16,24,7);c.fillStyle=PAL.s;c.fill();c.restore();arm(9,'#fff');arm(5,PAL.o);circ(c,X+3,y-47,8.5);stk(c,'#f2c49b',4.5);c.fillStyle='#5a3418';c.beginPath();c.arc(X+2,y-49,8.8,Math.PI*.95,Math.PI*1.9);c.fill();circ(c,X+7,y-46,1.3);c.fillStyle='#17120a';c.fill();
      fx.draw(c);pp.draw(c)});
      if(S.st==='ready')tag(c,W,H,'¡Último aviso!','Toca para correr y saltar',H*.42);if(S.st==='over')tag(c,W,H,fmt(score())+' metros','Toca para volver a correr',H*.4);g.show(score());g.say(S.st==='play'?'':S.st==='over'?'Toca para volver a correr':'Toca para saltar')}});
  g.down(()=>{hold=true;jump()});const pu=()=>hold=false;addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
  A.keyH=e=>{if((e.key===' '||e.key==='ArrowUp')&&!e.repeat){e.preventDefault();hold=true;jump()}};const ku=e=>{if(e.key===' '||e.key==='ArrowUp')hold=false};addEventListener('keyup',ku);
  reset();return()=>{g.stop();removeEventListener('keyup',ku);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu)}}};

/* ===== 21 ===== */
const FICH=[[5,'#e8483a'],[10,'#3f74dc'],[20,'#2f9e6e'],[50,'#8a55d6'],[100,'#17120a'],[250,'#d98a10']],ficha=(v,on,off)=>`<button data-v="${v}" class="fich${on?' on':''}" style="--f:${(FICH.find(f=>f[0]===v)||FICH[4])[1]}" ${off?'disabled':''}><span>${v}</span></button>`;
A.ficha=ficha;
G.bj={name:'21',d:'Acércate a 21 sin pasarte, contra la banca',p:'1',ac:'red',cat:'cartas',
  help:'Pide cartas para acercarte a 21 sin pasarte. Las figuras valen 10 y el As 1 u 11. La banca pide hasta tener 17. Un 21 con dos cartas paga 3 a 2. Con dos cartas puedes doblar la apuesta y recibir solo una más. Se juega con fichas de mentira.',
  rec:()=>{const n=store.get('bjchips',1000);return 'Fichas '+fmt(n)},
  mount(el){
  let chips=store.get('bjchips',1000),bet=store.get('bjbet',50),shoe=[],ph=[],dh=[],state='bet',msg='Elige tu apuesta y reparte',dbl=false,T=[],k=0,streak=0;const later=(f,ms)=>T.push(setTimeout(f,ms));
  el.innerHTML=head('',chip('ch','Fichas',fmt(chips))+chip('ap','Apuesta',bet)+chip('rc','Racha',0))+`<div class="felt tapete" id="fe"><div class="mano"><span class="lbl">Banca <b id="dv"></b></span><div class="hand" id="dh"></div></div><div class="mano"><div class="hand" id="ph"></div><span class="lbl">Tú <b id="pv"></b></span></div></div>
    <div class="status" id="st" aria-live="polite"></div><div id="ctl"></div>`;
  const val=h=>{let v=0,a=0;h.forEach(c=>{v+=c.r>10?10:c.r===1?11:c.r;if(c.r===1)a++});while(v>21&&a){v-=10;a--}return v};
  const card=()=>{if(shoe.length<15)shoe=shuf([...Array(208).keys()].map(i=>({s:i%4,r:((i>>2)%13)+1})));return Object.assign({k:k++},shoe.pop())},bj=h=>h.length===2&&val(h)===21;
  const hand=(id,h,hide)=>{const e=$(el,id),had=new Set([...e.children].map(x=>x.dataset.k));e.innerHTML=h.map((c,i)=>{const back=hide&&i===1;return cd(back?{u:false,k:'b'+c.k}:c,'','--d:'+i,{cls:had.has(String(back?'b'+c.k:c.k))?'':had.has('b'+c.k)?'trn':'sale'})}).join('');e.style.setProperty('--n',h.length)};
  const render=()=>{const hide=state==='play';hand('#dh',dh,hide);hand('#ph',ph);$(el,'#dv').textContent=dh.length?(hide?val([dh[0]]):val(dh)):'';$(el,'#pv').textContent=ph.length?val(ph):'';$(el,'#ch').textContent=fmt(chips);$(el,'#ap').textContent=bet;$(el,'#rc').textContent=streak;$(el,'#st').textContent=msg;
    $(el,'#ctl').innerHTML=state==='play'?`<div class="bar"><button class="btn" id="hit">Pedir</button><button class="btn" id="dbl" ${ph.length===2&&chips>=bet*2?'':'disabled'}>Doblar</button><button class="btn pri" id="std">Plantarse</button></div>`
      :state==='wait'?`<div class="bar"><button class="btn" disabled>Un momento…</button></div>`:chips<10?`<div class="bar"><button class="btn pri" id="rl">Recargar 1.000 fichas</button></div>`
      :`<div class="fichas" id="bets">${[10,50,100,250].map(v=>ficha(v,v===bet,v>chips)).join('')}</div><div class="bar"><button class="btn pri" id="dl">Repartir</button></div>`};
  const done=()=>{state='bet';const p=val(ph),d=val(dh);let dt=0;if(p>21){msg=`Te pasas con ${p}. Pierdes ${bet}`;dt=-bet;sfx.lose()}else if(bj(ph)&&!bj(dh)){dt=Math.round(bet*1.5);msg=`¡21 de mano! Ganas ${dt}`;win('¡21 de mano!')}
    else if(d>21||p>d){dt=bet;msg=(d>21?'La banca se pasa. ':'')+`Ganas ${bet}`;sfx.good();if(streak>=2)A.confetti(50);A.emit('win','go')}else if(p===d){msg='Empate: recuperas la apuesta';sfx.move()}else{dt=-bet;msg=`Gana la banca con ${d}. Pierdes ${bet}`;sfx.lose()}
    streak=dt>0?streak+1:dt<0?0:streak;chips+=dt;if(dbl){bet/=2;dbl=false}store.set('bjchips',chips);if(chips>store.get('bjtop',1000))store.set('bjtop',chips);if(bet>chips)bet=[250,100,50,10].find(v=>v<=chips)||10;render()};
  const bank=()=>{state='wait';render();const t=()=>{if(val(dh)<17){dh.push(card());sfx.tap();render();later(t,560)}else later(done,350)};later(t,520)};
  const deal=()=>{if(bet>chips)return;ph=[card(),card()];dh=[card(),card()];$(el,'#dh').innerHTML=$(el,'#ph').innerHTML='';state='play';msg='¿Pides o te plantas?';sfx.move();if(bj(ph)||bj(dh)){state='wait';msg='';render();later(done,800)}else render()};
  const hit=()=>{ph.push(card());sfx.tap();const v=val(ph);if(v>21){state='wait';msg='';render();later(done,420)}else if(v===21)bank();else render()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='dl')deal();else if(b.id==='hit')hit();else if(b.id==='std')bank();
    else if(b.id==='dbl'){bet*=2;dbl=true;ph.push(card());sfx.tap();if(val(ph)>21){state='wait';render();later(done,420)}else bank()}else if(b.id==='rl'){chips=1000;store.set('bjchips',chips);msg='Elige tu apuesta y reparte';sfx.good();render()}else if(b.closest('#bets')){bet=+b.dataset.v;store.set('bjbet',bet);sfx.tap();render()}});
  render();return()=>T.forEach(clearTimeout)}};

/* ===== Cinco dados ===== */
const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},cara=v=>[...Array(9)].map((_,k)=>`<i${PIP[v].includes(k)?'':' class="v"'}></i>`).join('');A.cara=cara;
G.dice={name:'Cinco dados',d:'Tira, guarda y apunta: el clásico de dados',p:'1–2',ac:'sun',cat:'cartas',
  help:'Tienes tres tiradas por turno. Toca un dado para guardarlo entre tiradas. Después elige una casilla para apuntar: en amarillo ves lo que sumaría cada una. Si en la columna de números llegas a 63, ganas 35 de premio. La partida se guarda sola.',
  rec:()=>{const b=store.get('dicebest',0);return b?'Récord '+b:''},
  mount(el){
  const UP=[['u1','Unos'],['u2','Doses'],['u3','Treses'],['u4','Cuatros'],['u5','Cincos'],['u6','Seises']],LO=[['k3','Trío'],['k4','Póker'],['fh','Full'],['ss','Escalera corta'],['ls','Escalera larga'],['y','Cinco iguales'],['ch','Suerte']];
  let np=store.get('dicenp',1),P,cur,d,held,rolls,over,rolling=0,it=0;
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('np',[['1','Un jugador'],['2','Dos jugadores']],String(np))+`<div class="shell"><div class="dice" id="dc"></div></div>
    <div class="status" id="st" aria-live="polite"></div><div class="ytab" id="yt"></div><div class="bar"><button class="btn" id="nw">Nueva partida</button><button class="btn pri" id="rl">Tirar</button></div>`;
  const score=(k,v)=>{const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);const sum=v.reduce((a,b)=>a+b,0),has=n=>c.some(x=>x>=n),st=s=>s.every(x=>c[x]);
    if(k[0]==='u')return c[+k[1]]*+k[1];return{k3:has(3)?sum:0,k4:has(4)?sum:0,fh:c.includes(3)&&c.includes(2)||has(5)?25:0,ss:st([1,2,3,4])||st([2,3,4,5])||st([3,4,5,6])?30:0,ls:st([1,2,3,4,5])||st([2,3,4,5,6])?40:0,y:has(5)?50:0,ch:sum}[k]};
  const upper=p=>UP.reduce((a,[k])=>a+(p[k]||0),0),total=p=>Object.values(p).reduce((a,b)=>a+b,0)+(upper(p)>=63?35:0);
  const save=()=>store.set('dicesv',over?null:{P,cur,d,held,rolls,np});
  const newGame=()=>{clearInterval(it);rolling=0;P=Array.from({length:np},()=>({}));cur=0;over=false;turn()};
  const turn=()=>{d=[1,2,3,4,5];held=[0,0,0,0,0];rolls=0;draw()};
  const nm=i=>np===1?'Puntos':A.P(i+1);
  const draw=()=>{if(!rolling)save();$(el,'#ch').innerHTML=vs(np===1?[['Puntos',total(P[0])],['Récord',store.get('dicebest',0)||'–']]:P.map((p,i)=>[nm(i),total(p)]),np===1?0:cur+1,over);
    $(el,'#dc').innerHTML=d.map((v,i)=>`<button class="die${held[i]?' held':''}${rolling&&!held[i]?' roll':''}${rolls?'':' off'}" data-i="${i}" aria-label="Dado ${v}${held[i]?', guardado':''}" ${rolls&&!over?'':'disabled'}>${cara(v)}</button>`).join('');
    $(el,'#rl').disabled=over||rolls>=3||!!rolling||rolls&&held.every(Boolean);$(el,'#rl').textContent=rolls?`Tirar (${3-rolls})`:'Tirar';
    $(el,'#st').textContent=over?(np===1?`Fin: ${total(P[0])} puntos`:`${total(P[0])} a ${total(P[1])}`):(np>1?A.tt(nm(cur))+': ':'')+(rolls>=3?'elige una casilla':rolls?'guarda dados o elige casilla':'pulsa «Tirar»').replace(/^./,x=>np>1?x:x.toUpperCase());
    const cell=([k,n])=>`<div class="yr"><span>${n}</span>${P.map((p,i)=>{const dn=p[k]!=null,can=!over&&!rolling&&i===cur&&rolls&&!dn,v=dn?p[k]:can?score(k,d):'';return `<button data-k="${k}" class="${dn?'dn':can?'pv'+(v?'':' z'):''}" ${can?'':'disabled'}>${v}</button>`}).join('')}</div>`;
    const hd=np>1?`<div class="yr yh"><span></span>${P.map((_,i)=>`<b class="${i===cur&&!over?'on':''}">J${i+1}</b>`).join('')}</div>`:'';
    $(el,'#yt').innerHTML=`<div>${hd}${UP.map(cell).join('')}<div class="yr ys"><span>Premio 63+</span>${P.map(p=>`<b class="${upper(p)>=63?'on':''}">${upper(p)>=63?'+35':upper(p)}</b>`).join('')}</div></div><div>${hd}${LO.map(cell).join('')}</div>`};
  $(el,'#rl').onclick=()=>{if(rolls>=3||over||rolling)return;if(!rolls)held=[0,0,0,0,0];rolls++;rolling=1;sfx.move();let n=0;it=setInterval(()=>{d=d.map((v,i)=>held[i]?v:1+Math.random()*6|0);sfx.tick();if(++n>7){clearInterval(it);rolling=0;A.buzz(15);if(d.every(x=>x===d[0]))sfx.good()}draw()},55)};
  $(el,'#dc').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!rolls||over||rolling)return;e.preventDefault();held[+b.dataset.i]^=1;sfx.tap();draw()});
  $(el,'#yt').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||b.disabled)return;const k=b.dataset.k,bu=upper(P[cur]);P[cur][k]=score(k,d);P[cur][k]?sfx.pop():sfx.move();if(bu<63&&upper(P[cur])>=63){toast('¡Premio de 35 puntos!');sfx.good()}
    if(P.every(p=>Object.keys(p).length===13)){over=true;draw();save();if(np===1)A.finish(total(P[0]),{key:'dicebest',good:total(P[0])>=200,title:'Partida terminada'});else{const a=total(P[0]),b2=total(P[1]);settle('2p',a===b2?0:a>b2?1:2,{tie:'Empate a '+a})}draw();return}
    cur=(cur+1)%np;turn()};
  $(el,'[data-seg=np]').onclick=e=>{const b=e.target.closest('button');if(!b)return;np=+b.dataset.v;store.set('dicenp',np);segOn(el,'np',b.dataset.v);newGame()};
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};const v=store.get('dicesv',null);if(v&&v.np===np&&v.P){({P,cur,d,held,rolls}=v);over=false;draw()}else newGame();return()=>clearInterval(it)}};

/* ===== Sopa de letras ===== */
const TH={Viaje:'MALETA AVIÓN PILOTO PUERTA BILLETE ASIENTO VENTANA HOTEL PASAPORTE ADUANA EQUIPAJE TERMINAL DESPEGUE NUBES VUELO AZAFATA ESCALA MOCHILA CRUCERO TREN MAPA GUÍA PLAYA BRÚJULA POSTAL',
  Comida:'ARROZ FIDEOS TORTILLA QUESO PAELLA GAZPACHO CHURROS SOPA POLLO LENTEJAS JAMÓN ACEITE PIZZA CROQUETA ENSALADA PASTEL GALLETA TURRÓN SUSHI HELADO MIEL PAN',
  Animales:'GATO PERRO TIGRE PANDA CABALLO DELFÍN BALLENA CONEJO ZORRO LEÓN JIRAFA PINGÜINO TORTUGA ARDILLA BÚHO CEBRA OVEJA KOALA LOBO ÁGUILA PULPO ERIZO CIERVO',
  Ciudad:'CALLE PLAZA MUSEO PARQUE TIENDA METRO PUENTE TORRE MERCADO TEMPLO PALACIO FAROLA TAXI BANCO TEATRO CINE SEMÁFORO ACERA FUENTE ESTADIO ESCUELA KIOSCO',
  Frutas:'MANZANA NARANJA PLÁTANO FRESA CEREZA SANDÍA MELÓN PIÑA MANGO KIWI UVA PERA LIMÓN CIRUELA COCO PAPAYA HIGO POMELO GRANADA MORA',
  Naturaleza:'MONTAÑA BOSQUE RÍO LAGO CASCADA DESIERTO ISLA VOLCÁN CUEVA VALLE PRADERA SELVA ARENA NIEVE LLUVIA TRUENO VIENTO COSTA GLACIAR OASIS',
  Casa:'COCINA SALÓN BAÑO CAMA SOFÁ MESA SILLA LÁMPARA NEVERA HORNO ESPEJO ARMARIO ALFOMBRA CORTINA PUERTA TERRAZA ESCALERA CUADRO MANTA RELOJ',
  Deportes:'FÚTBOL TENIS PÁDEL NATACIÓN CICLISMO ESGRIMA RUGBY GOLF BOXEO REMO SURF ESQUÍ JUDO KARATE VOLEIBOL ATLETISMO VELA PATINAJE HOCKEY',
  Música:'GUITARRA PIANO VIOLÍN BATERÍA FLAUTA TROMPETA ARPA TAMBOR SAXOFÓN CANTO RITMO MELODÍA ACORDE ORQUESTA CORO DISCO CONCIERTO BAJO GAITA',
  Oficios:'MÉDICO PINTOR COCINERO MAESTRO BOMBERO PILOTO GRANJERO PANADERO ACTOR JUEZ ESCRITOR MARINERO PELUQUERO CARTERO MECÁNICO ARQUITECTO SASTRE',
  Espacio:'PLANETA ESTRELLA COMETA LUNA GALAXIA COHETE ÓRBITA MARTE VENUS SATURNO JÚPITER ECLIPSE METEORITO SATÉLITE NEPTUNO URANO TIERRA NEBULOSA',
  Ropa:'CAMISA PANTALÓN FALDA ABRIGO BUFANDA GORRO GUANTES ZAPATO CALCETÍN VESTIDO JERSEY CORBATA CINTURÓN CHAQUETA PIJAMA BOTAS SOMBRERO BLUSA'};
G.ws={name:'Sopa de letras',d:'Encuentra las palabras escondidas por temas',p:'1',ac:'jade',cat:'mente',
  help:'Desliza el dedo desde la primera letra de una palabra hasta la última; también puedes tocar una y luego la otra. En fácil van hacia la derecha, hacia abajo o en diagonal; en los demás niveles también pueden ir del revés. Hay doce temas.',
  rec:()=>{const n=store.get('wswins',0);return n?n+' completadas':''},
  mount(el){
  const CF={1:[8,6,[[0,1],[1,0],[1,1]]],2:[10,9,[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]]],3:[12,12,[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]]]},FILL='AAAAAEEEEEIIIOOOOUUSSSRRRNNNLLLTTCCDDMMPPBGVFHJQZYÑ',CL=['#ffc53d','#6fb0ff','#ff9a80','#5fdcb4','#c3acff','#ffa3c4'];
  let lv=store.get('wslv','2'),N,theme=store.get('wsth',''),g,words,found,cells,st=null,cur=null,t=0,done=false,wt=0,hp=['',0];
  el.innerHTML=head('',chip('th','Tema','')+chip('fn','Encontradas','0/0')+chip('tm','Tiempo','0:00'))+seg('lv',[['1','8 × 8'],['2','10 × 10'],['3','12 × 12']],lv)+`<div class="shell pap"><div class="wsb" id="wb"><div class="wsg" id="wg"></div><svg id="ov"></svg></div></div><div class="wl" id="wl"></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="hn">Pista</button><button class="btn pri" id="nw">Otra sopa</button></div>`;
  const make=()=>{clearTimeout(wt);const[n,k,D]=CF[lv];N=n;const T=Object.keys(TH).filter(x=>x!==theme);theme=T[Math.random()*T.length|0];store.set('wsth',theme);for(;;){g=Array(N*N).fill('');cells={};const pool=shuf(TH[theme].split(' ').map(norm).filter(w=>w.length<=N)).slice(0,k).sort((a,b)=>b.length-a.length);let ok=true;words=[];
    for(const w of pool){let placed=false;for(let q=0;q<300&&!placed;q++){const[dr,dc]=D[Math.random()*D.length|0],r=Math.random()*N|0,c=Math.random()*N|0,L=[...w],idx=[];
        for(let i=0;i<L.length;i++){const rr=r+dr*i,cc=c+dc*i;if(rr<0||rr>=N||cc<0||cc>=N||(g[rr*N+cc]&&g[rr*N+cc]!==L[i])){idx.length=0;break}idx.push(rr*N+cc)}
        if(idx.length===L.length){idx.forEach((x,i)=>g[x]=L[i]);words.push(w);cells[w]=idx;placed=true}}if(!placed){ok=false;break}}
    if(ok)break}g=g.map(x=>x||FILL[Math.random()*FILL.length|0]);shuf(words);found={};hp=['',0];st=cur=null;t=0;done=false;const wg=$(el,'#wg');wg.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr))`;wg.dataset.n=N;wg.innerHTML=g.map((ch,i)=>`<b data-i="${i}">${ch}</b>`).join('');$(el,'#ov').setAttribute('viewBox',`0 0 ${N} ${N}`);draw()};
  const ln=(a,b,col,o)=>{const x1=a%N+.5,y1=(a/N|0)+.5,x2=b%N+.5,y2=(b/N|0)+.5;return `<path d="M${x1} ${y1}L${x2+(a===b?.001:0)} ${y2}" stroke="${col}" opacity="${o}"/>`};
  const draw=()=>{$(el,'#ov').innerHTML=Object.keys(found).map(w=>ln(cells[w][0],cells[w][cells[w].length-1],CL[found[w]],.62)).join('')+(st!=null?ln(st,cur==null?st:cur,'#17120a',.22):'');const k=Object.keys(found).length;
    $(el,'#wl').innerHTML=words.map(w=>`<span class="${found[w]!=null?'fnd':''}" ${found[w]!=null?`style="background:${CL[found[w]]}"`:''}>${w}</span>`).join('');$(el,'#th').textContent=theme;$(el,'#fn').textContent=`${k}/${words.length}`;$(el,'#tm').textContent=A.mmss(t);
    $(el,'#st').textContent=done?`¡Completada en ${A.mmss(t)}!`:st!=null&&cur!=null&&cur!==st?path(st,cur).map(i=>g[i]).join(''):st!=null?'Ahora toca la última letra':'Desliza de la primera a la última letra'};
  const path=(a,b)=>{const ar=a/N|0,ac=a%N,br=b/N|0,bc=b%N,dr=Math.sign(br-ar),dc=Math.sign(bc-ac),L=Math.max(Math.abs(br-ar),Math.abs(bc-ac)),o=[];for(let k=0;k<=L;k++)o.push((ar+dr*k)*N+ac+dc*k);return o};
  /* ajusta el final a la dirección recta o diagonal más parecida */
  const snapTo=(a,r,c)=>{const ar=a/N|0,ac=a%N;let dr=r-ar,dc=c-ac;const m=Math.max(Math.abs(dr),Math.abs(dc));if(!m)return a;const an=Math.round(Math.atan2(dr,dc)/(Math.PI/4)),D=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]][(an+8)%8];let k=m;while(k>0&&(ar+D[0]*k<0||ar+D[0]*k>=N||ac+D[1]*k<0||ac+D[1]*k>=N))k--;return(ar+D[0]*k)*N+ac+D[1]*k};
  const test=(a,b)=>{const p=path(a,b),j=p.join(),r=p.slice().reverse().join(),s=p.map(i=>g[i]).join(''),z=[...s].reverse().join('');const w=words.find(w=>found[w]==null&&(w===s||w===z)&&(cells[w].join()===j||cells[w].join()===r))||words.find(w=>found[w]==null&&(w===s||w===z));if(!w)return false;if(w===s)cells[w]=p;else if(w===z)cells[w]=p.reverse();found[w]=Object.keys(found).length%6;sfx.good();A.buzz(15);
    if(Object.keys(found).length===words.length){done=true;store.set('wswins',store.get('wswins',0)+1);const nr=record('wsbest_'+lv,Math.max(1,t),true);wt=setTimeout(()=>win(nr?`¡Mejor tiempo: ${A.mmss(t)}!`:'¡Sopa completada!'),350)}return true};
  const wb=$(el,'#wb'),at=e=>{const r=wb.getBoundingClientRect(),c=(e.clientX-r.left)/r.width*N,y=(e.clientY-r.top)/r.height*N;return[Math.floor(y),Math.floor(c),y,c]};let dn=false,mv=false;
  wb.addEventListener('pointerdown',e=>{if(done)return;e.preventDefault();try{wb.setPointerCapture(e.pointerId)}catch(_){}const[r,c]=at(e);if(r<0||c<0||r>=N||c>=N)return;const i=r*N+c;dn=true;mv=false;if(st!=null&&st!==i&&cur==null){const s2=snapTo(st,r,c);if(s2===i){dn=false;if(!test(st,i))sfx.bad();st=null;draw();return}}st=i;cur=null;sfx.tap();draw()});
  wb.addEventListener('pointermove',e=>{if(!dn||st==null)return;const[r,c]=at(e),n=snapTo(st,clamp(r,-1,N),clamp(c,-1,N));if(n!==cur&&(n!==st||mv)){cur=n;mv=true;sfx.tick();draw()}});
  const up=()=>{if(!dn)return;dn=false;if(!mv||cur===st||cur==null){cur=null;draw();return}if(!test(st,cur))sfx.bad();st=cur=null;draw()};wb.addEventListener('pointerup',up);wb.addEventListener('pointercancel',()=>{dn=false;st=cur=null;draw()});
  /* pista en tres pasos para la misma palabra: primera letra, última letra y, si no, se marca entera */
  $(el,'#hn').onclick=()=>{const w=words.find(w=>found[w]==null);if(!w||done)return;hp=hp[0]===w?[w,hp[1]+1]:[w,1];const c=cells[w],z=c[c.length-1],mk=i=>{const b=$(el,`#wg [data-i="${i}"]`);void b.offsetWidth;b.classList.add('hnt')};$(el,'#wg').querySelectorAll('.hnt').forEach(b=>b.classList.remove('hnt'));t+=10;st=cur=null;
    if(hp[1]>2){test(c[0],z);draw();if(!done)$(el,'#st').textContent=`«${w}» estaba aquí (+10 s)`;return}mk(c[0]);if(hp[1]===2)mk(z);sfx.pop();draw();$(el,'#st').textContent=`«${w}» ${hp[1]===1?'empieza en la letra marcada':'va de una letra marcada a la otra'} (+10 s)`};
  $(el,'[data-seg=lv]').onclick=e=>{const b=e.target.closest('button');if(!b)return;lv=b.dataset.v;store.set('wslv',lv);segOn(el,'lv',lv);make()};
  $(el,'#nw').onclick=()=>{sfx.move();make()};make();const tk=setInterval(()=>{if(!done){t++;$(el,'#tm').textContent=A.mmss(t)}},1000);return()=>{clearInterval(tk);clearTimeout(wt)}}};

/* ===== Nonograma ===== */
/* dibujos: nombre y filas; todos se resuelven por lógica, sin adivinar */
const PX={5:{Corazón:'.#.#. ##### ##### .###. ..#..',Cruz:'..#.. ..#.. ##### ..#.. ..#..',Casa:'..#.. .###. ##### .#.#. .#.#.',Flecha:'..#.. .###. #.#.# ..#.. ..#..',Seta:'.###. ##### ..#.. ..#.. .###.',Barco:'..#.. ..##. ..#.. ##### .###.',Diamante:'..#.. .###. ##### .###. ..#..',Taza:'####. ##### ####. .##.. ####.',Copa:'##### .###. ..#.. ..#.. .###.',Árbol:'.###. ##### ##### ..#.. ..#..'},
  8:{Corazón:'.##..##. ######## ######## ######## .######. ..####.. ...##... ........',Marciano:'..#..#.. ...##... ..####.. .##..##. ######## #.####.# #.#..#.# ...##...',Ancla:'...##... ..#..#.. ...##... .######. ...##... ##.##.## ##.##.## .######.',Trofeo:'######## #.####.# #.####.# .######. ..####.. ...##... ...##... ..####..',Luna:'...####. ..###... .###.... .###.... .###.... .####..# ..###### ...####.',Casa:'...##... ..####.. .######. ######## .######. .##..##. .##..##. .######.',Café:'..#.#... .#.#.... ######.. ######## ######.# ######## ######.. .####...',Pez:'..###... .#####.# ##.##### ######## ######## .#####.# ..###... ........',Flor:'..#.##.. .######. .##..##. ######## .##..##. .#####.. ...##... ...##...',Cohete:'...##... ..####.. ..#..#.. ..#..#.. ..####.. .######. ##.##.## ...##...'},
  10:{Corazón:'.##....##. ####..#### ########## ########## ########## .########. ..######.. ...####... ....##.... ..........',Casa:'....##.... ...####... ..######.. .########. ########## .########. .##.##.##. .##.##.##. .####..##. .####..##.',Árbol:'...####... ..######.. .########. .########. ########## .########. ..######.. ....##.... ....##.... ..######..',Velero:'....#..... ....##.... ....###... ....####.. ....#####. ....#..... ########## .########. ..######.. ..........',Café:'..#..#.... ...#..#... ..#..#.... ########.. ########## ########.# ########.# ########## .######... ########..',Gato:'##......## ##......## ########## ##.####.## ########## ####..#### .########. ..######.. .########. ##########',Avión:'....##.... ....##.... ...####... .########. ########## ...####... ....##.... ....##.... ..######.. ....##....',Llave:'..####.... .##..##... .#....#... .##..##... ..####.... ...##..... ...##..... ...####... ...##..... ...####...',Paraguas:'....##.... ..######.. .########. ########## #.##..##.# ....##.... ....##.... ....##.... .#..##.... .####.....',Seta:'...####... ..#..###.. .##..####. ####..#### ########## ##.####.## ...#..#... ...#..#... ...#..#... ...####...',Cohete:'....##.... ...####... ...####... ..##..##.. ..##..##.. .########. .########. ##.####.## #..####..# ....##....',Calavera:'..######.. .########. ########## ##..##..## ##..##..## ####..#### .########. ..######.. ..#.##.#.. ..######..',Música:'...####### ...####### ...#.....# ...#.....# ...#.....# ...#.....# .###...### ####..#### ####..#### .##....##.',Pato:'..###..... .##.##.... .######... ####...... ..###..... ..####...# ..######## ..######## ...######. ....####..',Estrella:'....##.... ....##.... ...####... ########## .########. ..######.. ..######.. .###..###. .##....##. .#......#.',Maleta:'...####... ...#..#... ########## ##.#..#.## ##.#..#.## ##.#..#.## ##.#..#.## ##.#..#.## ########## .##....##.',Cactus:'....##.... .#..##.... .#..##..#. .#..##..#. .######.#. ....#####. ....##.... ....##.... .########. ..######..',Helado:'...####... ..######.. .########. .########. ########## ..######.. ..#.##.#.. ...####... ...####... ....##....',Hoja:'.......### .....##### ...####.## ..###..### .###..#### .##..####. ##..#####. ##.#####.. ########.. #.####....',Osito:'.##....##. ####..#### ########## .########. .#.####.#. .########. .###..###. .##.##.##. ..##..##.. ...####...'}};
const nruns=a=>{const r=[];let k=0;a.forEach(v=>{if(v)k++;else if(k){r.push(k);k=0}});if(k)r.push(k);return r.length?r:[0]};
/* deduce una fila: casillas que son iguales en todas las colocaciones posibles (1 pintada, 2 vacía, 0 sin decidir) */
const nline=(cl,cur)=>{const n=cur.length,on=Array(n).fill(0),off=Array(n).fill(0);let cnt=0;const C=cl[0]===0?[]:cl,rec=(k,pos,a)=>{if(k===C.length){for(let i=pos;i<n;i++)if(cur[i]===1)return;cnt++;for(let i=0;i<n;i++)a[i]?on[i]++:off[i]++;return}
    const rest=C.slice(k).reduce((x,y)=>x+y,0)+C.length-k-1;for(let s=pos;s+rest<=n;s++){if(s>pos&&cur[s-1]===1)break;let ok=true;for(let i=s;i<s+C[k];i++)if(cur[i]===2){ok=false;break}if(!ok||cur[s+C[k]]===1)continue;for(let i=s;i<s+C[k];i++)a[i]=1;rec(k+1,s+C[k]+1,a);for(let i=s;i<s+C[k];i++)a[i]=0}};rec(0,0,Array(n).fill(0));if(!cnt)return null;return cur.map((v,i)=>on[i]===cnt?1:off[i]===cnt?2:v)};
const nsolve=(n,R,Cc)=>{const m=Array(n*n).fill(0);let ch=true;while(ch){ch=false;for(let i=0;i<n;i++){const a=m.slice(i*n,i*n+n),b=nline(R[i],a);if(!b)return null;b.forEach((v,j)=>{if(v!==m[i*n+j]){m[i*n+j]=v;ch=true}})}for(let j=0;j<n;j++){const a=Array.from({length:n},(_,i)=>m[i*n+j]),b=nline(Cc[j],a);if(!b)return null;b.forEach((v,i)=>{if(v!==m[i*n+j]){m[i*n+j]=v;ch=true}})}}return m};
A.nono={PX,nruns,nsolve};
G.nono={name:'Nonograma',d:'Descubre el dibujo con las pistas numéricas',p:'1',ac:'sky',cat:'puzles',
  help:'Los números indican cuántas casillas seguidas hay que pintar en cada fila y columna, en ese orden y separadas por al menos un hueco. Arrastra para pintar varias de golpe. Cambia a la equis para marcar las que van vacías. Los primeros esconden un dibujo; después no se acaban nunca. Siempre se pueden resolver sin adivinar.',
  rec:()=>{const n=store.get('ngwins',0);return n?n+' resueltos':''},
  mount(el){
  let n=+store.get('ngn',8),sol,m,mode='fill',done,paint=null,hist=[],nm='',R,Cc,lastK=-1;
  el.innerHTML=seg('n',[['5','5 × 5'],['8','8 × 8'],['10','10 × 10']],String(n))+`<div class="shell pap"><div class="ngb" id="ng"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="bar tight"><button class="btn" id="md"></button><button class="btn" id="un">Deshacer</button><button class="btn" id="hn">Pista</button><button class="btn pri" id="nw">Nuevo</button></div>`;
  const row=(a,i)=>a.slice(i*n,i*n+n),colm=(a,j)=>Array.from({length:n},(_,i)=>a[i*n+j]);
  const clues=()=>{R=Array.from({length:n},(_,i)=>nruns(row(sol,i)));Cc=Array.from({length:n},(_,j)=>nruns(colm(sol,j)))};
  const save=()=>store.set('ngsv_'+n,done?null:{sol,m,nm});
  const make=()=>{const seen=store.get('ngseen',{}),L=Object.keys(PX[n]).filter(k=>PX[n][k]&&!(seen[n]||[]).includes(k));nm='';if(L.length){nm=L[Math.random()*Math.min(4,L.length)|0];sol=[...PX[n][nm].replace(/ /g,'')].map(c=>c==='#'?1:0);clues()}
    else for(let t=0;t<400;t++){sol=Array.from({length:n*n},()=>Math.random()<.57?1:0);clues();const s=nsolve(n,R,Cc);if(s&&!s.includes(0))break}
    m=Array(n*n).fill(0);done=false;hist=[];save();draw()};
  const open=()=>{const s=store.get('ngsv_'+n,null);if(s&&s.sol&&s.sol.length===n*n){sol=s.sol;m=s.m;nm=s.nm||'';done=false;hist=[];clues();draw()}else make()};
  const okR=i=>nruns(row(m,i).map(v=>v===1)).join()===R[i].join(),okC=j=>nruns(colm(m,j).map(v=>v===1)).join()===Cc[j].join();
  const draw=()=>{const g=$(el,'#ng'),mr=Math.max(...R.map(r=>r.length)),oR=R.map((_,i)=>okR(i)),oC=Cc.map((_,j)=>okC(j));g.style.gridTemplateColumns=`${(mr*.5+.35).toFixed(2)}fr repeat(${n},minmax(0,1fr))`;g.className='ngb n'+n+(done?' dn':'');
    let h='<i class="cor"></i>';for(let j=0;j<n;j++)h+=`<div class="cc2${oC[j]?' k':''}${j%5===4&&j<n-1?' br':''}">${Cc[j].map(x=>`<span>${x}</span>`).join('')}</div>`;
    for(let i=0;i<n;i++){h+=`<div class="rc2${oR[i]?' k':''}">${R[i].map(x=>`<span>${x}</span>`).join('')}</div>`;for(let j=0;j<n;j++){const k=i*n+j,x=m[k]===2||!m[k]&&(oR[i]||oC[j]);h+=`<button data-k="${k}" class="${m[k]===1?'on':x?(m[k]===2?'x':'x au'):''}${j%5===4&&j<n-1?' br':''}${i%5===4&&i<n-1?' bb':''}" aria-label="Fila ${i+1}, columna ${j+1}${m[k]===1?', pintada':''}"></button>`}}
    g.innerHTML=h;$(el,'#md').innerHTML=mode==='fill'?'<i class="mk on"></i>Pintar':'<i class="mk x"></i>Marcar';$(el,'#md').classList.toggle('act',mode==='x');$(el,'#un').disabled=!hist.length||done;$(el,'#hn').disabled=done;
    $(el,'#st').textContent=done?(nm?'¡Es '+({Cruz:'una cruz',Casa:'una casa',Flecha:'una flecha',Seta:'una seta',Taza:'una taza',Copa:'una copa',Ancla:'un ancla',Luna:'la luna',Flor:'una flor',Llave:'una llave',Calavera:'una calavera',Música:'música',Estrella:'una estrella',Maleta:'una maleta',Hoja:'una hoja'}[nm]||'un '+nm.toLowerCase())+'!':'¡Resuelto!'):mode==='x'?'Marca las que van vacías':'Arrastra para pintar varias seguidas'};
  const check=()=>{if(done)return;for(let i=0;i<n;i++)if(!okR(i)||!okC(i))return;done=true;m=m.map(v=>v===1?1:0);store.set('ngwins',store.get('ngwins',0)+1);if(nm){const s=store.get('ngseen',{});s[n]=[...(s[n]||[]),nm];store.set('ngseen',s)}save();draw();win(nm?$(el,'#st').textContent:'¡Nonograma resuelto!')};
  const ng=$(el,'#ng'),cellAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest&&t.closest('#ng button');return b?+b.dataset.k:-1};
  const apply=k=>{if(done||k<0||m[k]===paint)return;/* al arrastrar no pisa lo ya marcado de otra clase */if(paint&&m[k]&&lastK>=0)return;m[k]=paint;lastK=k;const b=$(el,`#ng [data-k="${k}"]`);if(b){b.classList.toggle('on',paint===1);b.classList.toggle('x',paint===2);b.classList.remove('au')}sfx.tap()};
  ng.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||done)return;e.preventDefault();try{ng.setPointerCapture(e.pointerId)}catch(_){}const k=+b.dataset.k,want=mode==='fill'?1:2;hist.push(m.slice());if(hist.length>60)hist.shift();paint=m[k]===want?0:want;lastK=-1;apply(k)});
  ng.addEventListener('pointermove',e=>{if(paint!=null)apply(cellAt(e))});
  const end=()=>{if(paint==null)return;paint=null;save();draw();check()};ng.addEventListener('pointerup',end);ng.addEventListener('pointercancel',end);
  $(el,'#md').onclick=()=>{mode=mode==='fill'?'x':'fill';sfx.tap();draw()};$(el,'#un').onclick=()=>{const h=hist.pop();if(!h)return;m=h;sfx.tap();save();draw()};
  $(el,'#hn').onclick=()=>{if(done)return;const bad=[];for(let k=0;k<n*n;k++)if(m[k]===1&&!sol[k]||m[k]===2&&sol[k])bad.push(k);const L=bad.length?bad:[...Array(n*n).keys()].filter(k=>!m[k]&&sol[k]);if(!L.length)return;hist.push(m.slice());const k=L[Math.random()*L.length|0];m[k]=sol[k]?1:2;sfx.pop();save();draw();const b=$(el,`#ng [data-k="${k}"]`);b&&b.classList.add('hnt');if(bad.length)$(el,'#st').textContent='Había un error: corregido';check()};
  $(el,'#nw').onclick=()=>{sfx.move();make()};
  $(el,'[data-seg=n]').onclick=e=>{const b=e.target.closest('button');if(!b)return;save();n=+b.dataset.v;store.set('ngn',n);segOn(el,'n',b.dataset.v);open()};
  open()}};

/* ===== Inunda ===== */
G.flood={name:'Inunda',d:'Pinta todo el tablero de un color',p:'1',ac:'rose',cat:'puzles',
  help:'Empiezas en la esquina de arriba a la izquierda. Cada color que eliges inunda tu zona y absorbe las casillas vecinas de ese color. Toca un color de abajo o directamente una casilla del tablero. El límite de movimientos se ajusta a cada tablero.',
  rec:()=>{const n=store.get('flwins2',0);return n?n+' ganadas':''},
  mount(el){
  const PC=['#ff5b3a','#5b9dff','#ffc53d','#2cc4a0','#a58bff','#ff7aa8'],CF={facil:[9,4],normal:[12,3],dificil:[15,1]};let lv=store.get('fllv','normal'),N,L,b,b0,moves,done;
  el.innerHTML=head('',chip('mv','Movimientos','0/0')+chip('zn','Tu zona','0 %')+chip('gn','Ganadas',0))+seg('lv',[['facil','Fácil'],['normal','Normal'],['dificil','Difícil']],lv)+`<div class="shell"><div class="fdg" id="fg"></div></div><div class="status" id="st" aria-live="polite"></div>
    <div class="pal" id="pl">${PC.map((c,i)=>`<button data-c="${i}" style="background:${c}" aria-label="Color ${i+1}"></button>`).join('')}</div><div class="bar"><button class="btn" id="rs">Repetir este</button><button class="btn pri" id="nw">Nuevo tablero</button></div>`;
  const reg=bd=>{const c=bd[0],D=new Map([[0,0]]),q=[0];while(q.length){const k=q.shift(),r=k/N|0,x=k%N;for(const[a,d]of[[r-1,x],[r+1,x],[r,x-1],[r,x+1]]){if(a<0||a>=N||d<0||d>=N)continue;const j=a*N+d;if(!D.has(j)&&bd[j]===c){D.set(j,D.get(k)+1);q.push(j)}}}return D};
  const paint=(bd,c)=>{const n=bd.slice();for(const k of reg(bd).keys())n[k]=c;return n};
  /* solución voraz mirando dos jugadas: da la medida de lo difícil que es el tablero */
  const par=()=>{let x=b.slice(),k=0;while(reg(x).size<N*N&&k<60){let bc=-1,bv=-1;for(let c=0;c<6;c++){if(c===x[0])continue;const y=paint(x,c);let v=0;for(let d=0;d<6;d++)if(d!==c)v=Math.max(v,reg(paint(y,d)).size);v+=reg(y).size*.5;if(v>bv){bv=v;bc=c}}x=paint(x,bc);k++}return k};
  const make=()=>{const cf=CF[lv];N=cf[0];b=Array.from({length:N*N},()=>Math.random()*6|0);b0=b.slice();L=par()+cf[1];moves=0;done=false;const g=$(el,'#fg');g.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr))`;g.innerHTML=b.map((_,i)=>`<i data-i="${i}"></i>`).join('');draw()};
  const draw=D=>{const g=$(el,'#fg').children;for(let i=0;i<g.length;i++){g[i].style.transitionDelay=(D&&D.has(i)?D.get(i)*14:0)+'ms';g[i].style.background=PC[b[i]]}
    $(el,'#mv').textContent=`${moves}/${L}`;$(el,'#gn').textContent=store.get('flwins2',0);const sz=reg(b).size;$(el,'#zn').textContent=Math.round(sz/N/N*100)+' %';[...$(el,'#pl').children].forEach((x,i)=>x.classList.toggle('cur',i===b[0]));
    $(el,'#st').textContent=done?(sz===N*N?`¡Conseguido en ${moves} movimientos!`:'Te has quedado sin movimientos'):L-moves<=3?`${L-moves===1?'Queda 1 movimiento':'Quedan '+(L-moves)+' movimientos'}`:'Elige un color para inundar'};
  const pick=c=>{if(done||c===b[0])return;const D=reg(b);b=paint(b,c);moves++;sfx.note(260+c*50+moves*8,.14);const w=reg(b).size===N*N;if(w)done=true;else if(moves>=L)done=true;draw(D);if(w){store.set('flwins2',store.get('flwins2',0)+1);$(el,'#gn').textContent=store.get('flwins2',0);win('¡Tablero inundado!')}else if(done)sfx.lose()};
  $(el,'#pl').onclick=e=>{const x=e.target.closest('button');if(x)pick(+x.dataset.c)};$(el,'#fg').onclick=e=>{const x=e.target.closest('[data-i]');if(x)pick(b[+x.dataset.i])};
  $(el,'[data-seg=lv]').onclick=e=>{const x=e.target.closest('button');if(!x)return;lv=x.dataset.v;store.set('fllv',lv);segOn(el,'lv',lv);make()};
  $(el,'#rs').onclick=()=>{b=b0.slice();moves=0;done=false;sfx.tap();draw()};$(el,'#nw').onclick=()=>{sfx.move();make()};make()}};

/* ===== Cinco en raya ===== */
G.gomoku={name:'Cinco en raya',d:'Alinea cinco piedras antes que el rival',p:'1–2',ac:'sky',cat:'estrategia',
  help:'Por turnos, coloca una piedra en una intersección: apoya el dedo, ajusta la posición con la guía y suelta. Gana quien consiga cinco seguidas en horizontal, vertical o diagonal. Contra la máquina juegas con negras y empiezas tú.',
  rec:()=>{const n=store.get('gkwins',0);return n?n+' ganadas':''},
  mount(el){
  const N=13,DR=[[0,1],[1,0],[1,1],[1,-1]];let mode=store.get('gkmode','cpu'),b,turn,over,lastK,wl,timer,gh=-1,hist=[];
  el.innerHTML=`<div class="head"><div class="stat" id="ch"></div></div>`+seg('mode',MODE,mode)+`<div class="shell"><svg class="gkb" id="gb" viewBox="0 0 ${N} ${N}"></svg></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn" id="un">Deshacer</button><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,'gklv',()=>mode,()=>{}),nm=p=>mode==='cpu'?(p===1?'Tú':'La máquina'):A.P(p,p===1?'Negras':'Blancas');
  const at=(r,c)=>r>=0&&r<N&&c>=0&&c<N?b[r*N+c]:-1;
  const line=(k,p)=>{const r=k/N|0,c=k%N;for(const[dr,dc]of DR){const cells=[k];for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(at(rr,cc)===p){cells.push(rr*N+cc);rr+=dr*s;cc+=dc*s}}if(cells.length>=5)return cells}return null};
  const val=(k,p)=>{const r=k/N|0,c=k%N;let t=0;for(const[dr,dc]of DR){let n=1,open=0;for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(at(rr,cc)===p){n++;rr+=dr*s;cc+=dc*s}if(at(rr,cc)===0)open++}
      t+=n>=5?1e6:n===4?(open===2?1e5:open?1e4:0):n===3?(open===2?5e3:open?400:0):n===2?(open===2?200:open?40:0):open===2?10:1}return t};
  /* todas las ventanas de cinco casillas, para valorar una posición completa */
  const W5=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[dr,dc]of DR){const o=[];for(let i=0;i<5;i++){const y=r+dr*i,x=c+dc*i;if(y<0||y>=N||x<0||x>=N)break;o.push(y*N+x)}if(o.length===5)W5.push(o)}
  const SV=[0,1,14,160,2200,1e6],evalB=p=>{let v=0;for(const w of W5){let a=0,o=0;for(const i of w){if(b[i]===2)a++;else if(b[i]===1)o++}if(a&&o)continue;if(a)v+=SV[a]*(p===2?1.15:1);else if(o)v-=SV[o]*(p===1?1.15:1)}return v};
  const cands=(p,k)=>{const L=[];for(let i=0;i<N*N;i++){if(b[i])continue;const r=i/N|0,c=i%N;let near=false;for(let dr=-2;dr<=2&&!near;dr++)for(let dc=-2;dc<=2;dc++)if(at(r+dr,c+dc)>0){near=true;break}if(near)L.push([val(i,p)*1.1+val(i,3-p),i])}L.sort((x,y)=>y[0]-x[0]);return L.slice(0,k)};
  const search=(p,d,a,bt)=>{if(!d)return evalB(p);const C=cands(p,7);if(!C.length)return 0;let bv=p===2?-1e9:1e9;for(const[,i]of C){b[i]=p;const v=line(i,p)?(p===2?1:-1)*(1e7+d):search(3-p,d-1,a,bt);b[i]=0;if(p===2){if(v>bv)bv=v;if(v>a)a=v}else{if(v<bv)bv=v;if(v<bt)bt=v}if(a>=bt)break}return bv};
  const cpu=()=>{if(over)return;if(!b.some(Boolean)){put(N*N>>1);return}const l=lv();let bk=-1,bv=-1e18;if(l<3){for(const[,k]of cands(2,40)){const v=val(k,2)*1.05+val(k,1)*(l===1?.45:1)+Math.random()*(l===1?70:3);if(v>bv){bv=v;bk=k}}}else{const C=cands(2,10);bk=C[0]?C[0][1]:-1;for(const[,k]of C){b[k]=2;const v=line(k,2)?1e8:search(1,3,-1e9,1e9)+Math.random();b[k]=0;if(v>bv){bv=v;bk=k}}}if(bk<0)bk=b.indexOf(0);put(bk)};
  const newGame=()=>{clearTimeout(timer);b=Array(N*N).fill(0);turn=1;over=false;lastK=-1;wl=null;gh=-1;hist=[];draw()};
  const put=k=>{if(over||b[k])return;hist.push(k);gh=-1;b[k]=turn;lastK=k;sfx.note(turn===1?300:380,.08);const w=line(k,turn);if(w){over=true;wl=w}else if(!b.includes(0))over=true;else turn=3-turn;draw();
    if(over){if(wl&&mode==='cpu'&&turn===1)store.set('gkwins',store.get('gkwins',0)+1);settle(mode,wl?turn:0,{win:'¡Cinco en raya!'})}else if(mode==='cpu'&&turn===2){clearTimeout(timer);timer=setTimeout(cpu,420)}};
  const draw=()=>{store.set('sv_gk',over?null:{b,turn,hist,mode});let x='';for(let i=0;i<N;i++)x+=`<path d="M.5 ${i+.5}H${N-.5}M${i+.5} .5V${N-.5}"/>`;for(const[r,c]of[[3,3],[3,9],[6,6],[9,3],[9,9]])x+=`<circle cx="${c+.5}" cy="${r+.5}" r=".09" class="hs"/>`;
    const S=new Set(wl||[]);b.forEach((p,k)=>{if(p)x+=`<g class="pd s${p}${k===lastK?' nu':''}${S.has(k)?' wn':''}" transform="translate(${k%N+.5} ${(k/N|0)+.5})"><circle cy=".05" r=".43" fill="#00000040"/><circle r=".43" class="bd"/>${k===lastK&&!wl?'<circle r=".12" fill="#ff5b3a"/>':''}</g>`});if(gh>=0){const X=gh%N+.5,Y=(gh/N|0)+.5;x+=`<path class="gd" d="M0 ${Y}H${N}M${X} 0V${N}"/><g class="pd s${turn}" opacity=".6" transform="translate(${X} ${Y})"><circle r=".43" class="bd"/></g>`}
    $(el,'#gb').innerHTML=x;$(el,'#ch').innerHTML=vs([[nm(1),b.filter(p=>p===1).length,'#17120a'],[nm(2),b.filter(p=>p===2).length,'#fff']],turn,over);$(el,'#st').textContent=over?(wl?A.gn(nm(turn)):'Empate'):mode==='cpu'&&turn===2?'La máquina piensa…':gh>=0?'Suelta para colocarla':A.tt(nm(turn));$(el,'#un').disabled=!hist.length||over};
  const gb=$(el,'#gb'),cell=e=>{const r=gb.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return x<0||y<0||x>=N||y>=N?-1:y*N+x},mine=()=>!over&&!(mode==='cpu'&&turn===2);let dn=false;
  gb.addEventListener('pointerdown',e=>{if(!mine())return;e.preventDefault();try{gb.setPointerCapture(e.pointerId)}catch(_){}dn=true;const k=cell(e);gh=k>=0&&!b[k]?k:-1;draw()});gb.addEventListener('pointermove',e=>{if(!dn)return;const k=cell(e),n=k>=0&&!b[k]?k:-1;if(n!==gh){gh=n;if(n>=0)sfx.tick();draw()}});gb.addEventListener('pointerup',()=>{if(!dn)return;dn=false;const k=gh;gh=-1;if(k>=0&&mine())put(k);else draw()});gb.addEventListener('pointercancel',()=>{dn=false;gh=-1;draw()});
  $(el,'#un').onclick=()=>{if(!hist.length||over)return;clearTimeout(timer);let n=mode==='cpu'?(turn===1?2:1):1;while(n--&&hist.length){const k=hist.pop();turn=b[k];b[k]=0}lastK=hist.length?hist[hist.length-1]:-1;sfx.tap();draw()};
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};$(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('gkmode',mode);segOn(el,'mode',mode);newGame()});
  const v=store.get('sv_gk',null);if(v&&v.b&&v.mode===mode&&v.hist&&v.hist.length){b=v.b;turn=v.turn;hist=v.hist;over=false;wl=null;lastK=hist[hist.length-1];draw();if(mode==='cpu'&&turn===2)timer=setTimeout(cpu,500)}else newGame();return()=>clearTimeout(timer)}};

/* ===== Mancala ===== */
G.mancala={name:'Mancala',d:'Siembra semillas y captura las del rival',p:'1–2',ac:'jade',cat:'estrategia',
  help:'Toca uno de tus hoyos (la fila de abajo): sus semillas se reparten de una en una hacia la derecha, pasan por tu almacén y siguen por la fila de arriba hacia la izquierda. Si la última cae en tu almacén, repites. Si cae en un hoyo tuyo vacío, capturas las del hoyo de enfrente. Gana quien tenga más semillas al final.',
  rec:()=>{const n=store.get('mcwins',0);return n?n+' ganadas':''},
  mount(el){
  let mode=store.get('mcmode','cpu'),b,side,over,T=[],busy=false,hl=-1,say='';const later=(f,ms)=>T.push(setTimeout(f,ms)),SC=['#ffc53d','#ff7aa8','#6fb0ff','#ff9a3d','#c3acff'];
  el.innerHTML=seg('mode',MODE,mode)+`<div class="shell"><div class="mcb" id="mb"></div></div><div class="status" id="st" aria-live="polite"></div><div class="bar"><button class="btn pri" id="nw">Nueva partida</button></div>`;
  const lv=lvl(el,'mclv',()=>mode,()=>{}),ST=s=>s?13:6,pits=s=>s?[7,8,9,10,11,12]:[0,1,2,3,4,5];
  const sow=(bd,s,i)=>{const B=bd.slice();let n=B[i];B[i]=0;let p=i;const path=[];while(n){p=(p+1)%14;if(p===ST(1-s))continue;B[p]++;n--;path.push(p)}
    let again=p===ST(s),cap=null;if(!again&&pits(s).includes(p)&&B[p]===1&&B[12-p]>0){cap=p;B[ST(s)]+=B[p]+B[12-p];B[p]=0;B[12-p]=0}
    let end=false;if(pits(0).every(k=>!B[k])||pits(1).every(k=>!B[k])){for(const q of[0,1])pits(q).forEach(k=>{B[ST(q)]+=B[k];B[k]=0});end=true;again=false}return{B,again,end,path,cap}};
  const mm=(bd,s,d,a,bt)=>{const ms=pits(s).filter(k=>bd[k]);if(!d||!ms.length)return bd[13]-bd[6];let best=s?-1e9:1e9;for(const k of ms){const r=sow(bd,s,k),ns=r.again?s:1-s,v=r.end?(r.B[13]-r.B[6])*100:mm(r.B,ns,d-1,a,bt);if(s){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);bt=Math.min(bt,v)}if(a>=bt)break}return best};
  const nm=s=>mode==='cpu'?(s?'La máquina':'Tú'):A.P(s+1,s?'Arriba':'Abajo');
  const save=()=>store.set('mcsv',over?null:{b,side,mode});
  const newGame=()=>{T.forEach(clearTimeout);T=[];busy=false;b=Array(14).fill(4);b[6]=b[13]=0;side=0;over=false;hl=-1;say='';save();draw()};
  /* siembra animada: una semilla cada vez */
  const put=k=>{if(over||busy||!b[k]||!pits(side).includes(k))return;const s=side,r=sow(b,s,k);busy=true;say='';b=b.slice();b[k]=0;hl=k;draw();sfx.move();r.path.forEach((p,i)=>later(()=>{b[p]++;hl=p;sfx.note(300+i*22,.07);draw()},130*(i+1)));
    later(()=>{if(r.cap!=null){sfx.good();say=(mode==='cpu'?(s?'La máquina captura ':'¡Capturas '):nm(s)+' captura ')+(b[12-r.cap]+1)+(mode==='cpu'&&!s?'!':'')}b=r.B;busy=false;hl=-1;over=r.end;if(!over){if(r.again){say=mode==='cpu'&&s?'La máquina repite':'¡Repites turno!';sfx.pop()}else side=1-s}save();draw();
      if(over){const d=b[6]-b[13];if(mode==='cpu'&&d>0)store.set('mcwins',store.get('mcwins',0)+1);settle(mode,!d?0:d>0?1:2,{win:`¡Ganas ${b[6]} a ${b[13]}!`})}else if(mode==='cpu'&&side===1)later(cpu,650)},130*(r.path.length+1)+(r.cap!=null?260:60))};
  const cpu=()=>{if(over||side!==1)return;const l=lv(),ms=pits(1).filter(k=>b[k]);let bk=ms[0],bv=-1e9;for(const k of ms){const r=sow(b,1,k),v=(r.end?(r.B[13]-r.B[6])*100:mm(r.B,r.again?1:0,[1,4,8][l-1],-1e9,1e9))+Math.random()*(l===1?4:.3);if(v>bv){bv=v;bk=k}}put(bk)};
  /* semillas repartidas en espiral dentro del hoyo, siempre en el mismo sitio */
  const seeds=(n,big)=>Array.from({length:Math.min(n,big?36:14)},(_,i)=>{const a=i*2.4,r=(big?Math.sqrt(i+.5)/6.1:Math.sqrt(i+.4)/4.1)*46;return `<i style="left:${50+Math.cos(a)*r*(big?1.05:1)}%;top:${50+Math.sin(a)*r*(big?.55:1)}%;background:${SC[i%5]}"></i>`}).join('');
  const pit=k=>{const mine=pits(side).includes(k)&&!over&&!busy&&!(mode==='cpu'&&side===1)&&b[k];return `<button data-k="${k}" class="pit2${mine?' can':''}${k===hl?' hi':''}" ${mine?'':'tabindex="-1"'} aria-label="${b[k]} semillas"><span>${seeds(b[k])}</span><b>${b[k]}</b></button>`};
  const draw=()=>{$(el,'#mb').innerHTML=`<div class="alm${hl===13?' hi':''}${side===1&&!over?' on':''}"><em>${nm(1)}</em><span>${seeds(b[13],1)}</span><b>${b[13]}</b></div><div class="mrow">${[12,11,10,9,8,7].map(pit).join('')}</div><div class="mrow">${[0,1,2,3,4,5].map(pit).join('')}</div><div class="alm${hl===6?' hi':''}${side===0&&!over?' on':''}"><em>${nm(0)}</em><span>${seeds(b[6],1)}</span><b>${b[6]}</b></div>`;
    $(el,'#st').textContent=over?(b[6]===b[13]?'Empate':A.gn(nm(b[6]>b[13]?0:1))):busy?'Sembrando…':(say?say+'. ':'')+(mode==='cpu'&&side===1?'La máquina piensa…':A.tt(nm(side)))};
  $(el,'#mb').onclick=e=>{const x=e.target.closest('button');if(!x||(mode==='cpu'&&side===1))return;put(+x.dataset.k)};
  $(el,'#nw').onclick=()=>{sfx.tap();newGame()};$(el,'[data-seg=mode]').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;mode=x.dataset.v;store.set('mcmode',mode);segOn(el,'mode',mode);newGame()});
  const v=store.get('mcsv',null);if(v&&v.b&&v.mode===mode&&v.b.reduce((x,y)=>x+y,0)===48){b=v.b;side=v.side;over=false;draw();if(mode==='cpu'&&side===1)later(cpu,600)}else newGame();return()=>T.forEach(clearTimeout)}};
})();
