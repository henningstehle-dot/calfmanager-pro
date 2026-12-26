const CACHE='calfmanager-shell-v3-6-15';
const PRECACHE_ASSETS = [];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    const missing = await Promise.all(PRECACHE_ASSETS.map(async path => {
      if (!/^\.\/assets\/[^/]+-[\w-]{8}\./.test(path)) return path;
      const previous = await caches.match(path,{cacheName:'calfmanager-shell-v3-6-14'});
      if (!previous?.ok) return path;
      await cache.put(path,previous);
      return null;
    }));
    await cache.addAll(['./index.html','./cmp-3610.svg', ...missing.filter(Boolean)]);
  }));
});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('calfmanager-shell-')&&k!==CACHE&&k!=='calfmanager-shell-v3-6-14').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;if(req.mode==='navigate'){event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy))}return response}).catch(()=>caches.match('./index.html',{cacheName:CACHE})));return;}event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok&&new URL(req.url).pathname.includes('/assets/')){const copy=response.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return response}))) });

self.addEventListener('message',event=>{if(event.data?.type==='APPLY_RELEASE')event.waitUntil(self.skipWaiting())});
