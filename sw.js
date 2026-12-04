const C='arcade-v20';
const FILES=['./','./index.html','./styles.css','./core.js','./games-a.js','./games-b.js','./games-c.js','./games-d.js','./games-e.js','./games-f.js','./games-g.js','./games-h.js','./app.js','./manifest.webmanifest','./icon-180.png','./icon-512.png','./fonts/unbounded.woff2','./fonts/jakarta.woff2','./fonts/bc600.woff2','./fonts/bc800.woff2','./fonts/b500.woff2','./fonts/b700.woff2','./fonts/bungee.woff2','./fonts/lilita.woff2','./fonts/nunito700.woff2','./fonts/nunito900.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('arcade-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('./index.html'))))});
