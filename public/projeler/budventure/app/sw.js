/* Offline support: network first, cached copy when offline. Data never leaves the device. */
const CACHE='budventure-app-v4';
const SHELL=['./','index.html','mobile.css','mobile.js','simit.js','model.js','manifest.webmanifest','assets/budventure-logo.png','assets/icon-192.png','assets/icon-512.png','assets/icon-180.png'];
// Cache each file on its own so one missing path (e.g. a host without directory index) does not block install.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
