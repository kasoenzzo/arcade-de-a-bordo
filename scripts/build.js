// Copia los archivos de la app a www/, que es lo que empaqueta Capacitor
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'www');
const files=['index.html','styles.css','core.js','lienzo.js','cartas.js','ai.js','medallas.js','solver.js','pase.js','app.js','manifest.webmanifest','sw.js','icon-180.png','icon-512.png','words5.js','chess-pieces.js','chess-engine.js','chess.js',...fs.readdirSync(root).filter(f=>/^games-[a-z]\.js$/.test(f))];
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of files)fs.copyFileSync(path.join(root,f),path.join(out,f));
fs.cpSync(path.join(root,'fonts'),path.join(out,'fonts'),{recursive:true});
console.log('www listo:',files.length,'archivos + fuentes');

// comprobación: todo script que carga index.html tiene que estar en www/
const miss=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!fs.existsSync(path.join(out,f)));
if(miss.length){console.error('Faltan en www/:',miss.join(', '));process.exit(1)}
