const name='aaj-kya-'+self.registration.scope;
const version=name+'-v2.1';
const urls=['./styles.css','./app.js','./photos/food-0.webp','./photos/food-1.webp','./photos/food-2.webp','./photos/food-3.webp','./','./vendor/lamejs.iife.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(urls)));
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
  const entry=route===new URL('index.html',self.registration.scope).href ? './' :
    urls.find(url=>new URL(url,self.registration.scope).href===route);
  if(!entry) return;
  event.respondWith(caches.open(version).then(async cache=>await cache.match(entry) || fetch(event.request)));
});
