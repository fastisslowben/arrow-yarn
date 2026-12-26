const VERSION='5aea4e40147c';
const FILES=["home.webp?v=5a0806d183ae","collectibles.webp?v=bf1b5e967831","fredoka.woff2?v=e449a8d6ae39","meadow.mp3?v=0aa7f2cd77fc","index.html","icon-180.png","icon-192.png","icon-512.png","Fredoka-OFL.txt","manifest.webmanifest"];
const base=self.registration.scope;
const prefix='arrow-yarn:'+new URL(base).pathname+':';
const key=prefix+VERSION;
const assets=new Set(FILES.map(f=>new URL(f,base).href));
const index=new URL('index.html',base).href;
self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(key);
    await cache.addAll([...assets].map(href=>new Request(href,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(base))return;
  const url=new URL(request.url);
  const doc=request.mode==='navigate'&&[base,index].includes(url.origin+url.pathname);
  if(!doc&&!assets.has(request.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(key);
    if(doc){
      try{
        const response=await fetch(request);
        if(response.ok)return response;
      }catch{}
      return (await cache.match(index))||Response.error();
    }
    return (await cache.match(request))||fetch(request);
  })());
});
