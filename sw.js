const CACHE='ironlog-preview-v9';
const assets=['./','./index.html','./catalog.js','./scan.js','./health.js','./app.js','./manifest.webmanifest','./icon.svg','./vendor/pdf.min.mjs','./vendor/pdf.worker.min.mjs'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^ironlog-preview-v/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>r.ok?r:caches.match('./index.html')).catch(()=>caches.match('./index.html')));return}e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let cache=await caches.open(CACHE);await cache.put(e.request,r.clone())}return r}).catch(()=>caches.match(e.request)))});
