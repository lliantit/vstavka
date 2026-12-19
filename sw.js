'use strict';
const VERSION='35';
const SCOPE=new URL(self.registration.scope);
const PREFIX='vstavka-'+SCOPE.href+'-v';
const CACHE=PREFIX+VERSION;
const INDEX=new URL('index.html',SCOPE).href;
const FILES=['style.css','words.js','app.js','manifest.json','icon-192.png','icon-512.png'];
const ASSETS=[INDEX,...FILES.map(file=>new URL(file+'?v='+VERSION,SCOPE).href)];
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
 // A new page may request newer files before its service worker takes over.
 const version=url.searchParams.get('v');
 if(key!==INDEX&&version&&version!==VERSION)return;

 const store=caches.open(CACHE).catch(()=>null);
 const cached=store.then(cache=>cache?.match(key)).catch(()=>null);
 const fresh=fetch(req,{cache:'no-cache'}).catch(()=>null);
 // Keep the worker alive until the write finishes, even on a cache hit.
 event.waitUntil(fresh.then(async response=>{
  if(!response?.ok||response.status===206||response.redirected)return;
  const copy=response.clone();
  const cache=await store;
  if(cache)await cache.put(key,copy);
 }).catch(()=>{}));
 event.respondWith(cached.then(async hit=>hit||await fresh||
  new Response('Немає з’єднання. Відкрийте гру ще раз онлайн.',{
   status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
  })));
});
