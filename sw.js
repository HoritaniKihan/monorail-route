// 電波がなくても開けるように、アプリ本体と部品、見た地図を端末に保存する
const APP='monorail-app-v1',TILES='monorail-tiles-v1';
const CORE=['./','./index.html','./guide.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/layers.png','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/layers-2x.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(APP);await c.addAll(CORE);
  await Promise.all(LIBS.map(async u=>{try{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r)}catch(_){}}));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==APP&&k!==TILES)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.hostname==='cyberjapandata.gsi.go.jp'){e.respondWith((async()=>{const c=await caches.open(TILES);const hit=await c.match(req);if(hit)return hit;
    try{const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}catch(_){return new Response('',{status:504})}})());return}
  if(u.origin===location.origin){ // 本体は新しいものを優先、つながらなければ保存分
    e.respondWith((async()=>{const c=await caches.open(APP);try{const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}catch(_){return (await c.match(req,{ignoreSearch:true}))||(await c.match('./index.html'))}})());return}
  if(u.hostname==='cdnjs.cloudflare.com'||u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith((async()=>{const c=await caches.open(APP);const hit=await c.match(req.url);if(hit)return hit;try{const r=await fetch(req);c.put(req.url,r.clone());return r}catch(_){return new Response('',{status:504})}})())}});
