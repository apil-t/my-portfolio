const name='aaj-kya-'+self.registration.scope;
const version=name+'-v5.0';
const urls=['./styles.css?v=5','./app.js?v=5','./shared.js?v=5','./photos/food-0.webp','./photos/food-1.webp','./photos/food-2.webp','./photos/food-3.webp','./','./vendor/lamejs.iife.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll(urls.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(name+'-v') && key!==version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const route=event.request.url;
  const entry=['index.html','./?v=5'].some(u=>route===new URL(u,self.registration.scope).href) ? './' :
    urls.find(url=>new URL(url,self.registration.scope).href===route);
  if(!entry) return;
  event.respondWith(caches.open(version).then(async cache=>await cache.match(entry) || fetch(event.request)));
});
