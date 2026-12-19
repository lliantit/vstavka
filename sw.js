'use strict';
const VERSION='36';
const SCOPE=new URL(self.registration.scope);
const PREFIX='vstavka-'+SCOPE.href+'-v';
const CACHE=PREFIX+VERSION;
const INDEX=new URL('index.html?v='+VERSION,SCOPE).href;
const MANIFEST=new URL('manifest.json',SCOPE).href;
const FILES=['style.css','words.js','app.js','icon-192.png','icon-512.png'];
const ASSETS=[INDEX,MANIFEST,...FILES.map(file=>new URL(file+'?v='+VERSION,SCOPE).href)];
const byPath=new Map(ASSETS.map(href=>[new URL(href).pathname,href]));
byPath.set(SCOPE.pathname,INDEX);

self.addEventListener('install',event=>{
 // Switch versions only after the complete offline game is available.
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(href=>new Request(href,{cache:'reload'})));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  // GitHub Pages hosts several games on this origin.
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 const key=byPath.get(url.pathname);
 if(!key)return;
 // Keep the complete installed bundle intact until the next worker is ready.
 const entry=key===INDEX||key===MANIFEST;
 const version=url.searchParams.get('v');
 if(!entry&&version&&version!==VERSION)return;

 event.respondWith((async()=>{
  const cached=caches.open(CACHE).then(cache=>cache.match(key)).catch(()=>null);
  if(!entry){
   const hit=await cached;
   if(hit)return hit;
  }
  // Check for updates on launch, including requests from older installed shortcuts.
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),3000);
  try{
   const response=await fetch(req,{cache:'no-store',signal:controller.signal});
   if(response.ok&&!response.redirected&&response.status!==206)return response;
  }catch{}finally{clearTimeout(timeout);}
  return await cached||new Response('Немає з’єднання. Відкрийте гру ще раз онлайн.',{
   status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
  });
 })());
});
