const CACHE='orion-music-v2';
const ARQUIVOS=['index.html','manifest.webmanifest','icones/orion-64.png','icones/orion-128.png','icones/orion-512.png','icones/freya-256.png','freya-nuvem-music.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
