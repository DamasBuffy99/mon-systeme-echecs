// Mode hors connexion : la page s'ouvre depuis le téléphone, puis se met à jour en arrière-plan (visible à l'ouverture suivante).
const C='mon-systeme-v1',PAGE='./',FICHIERS=[PAGE,'manifest.webmanifest','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mon-systeme-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const page=e.request.mode==='navigate',cle=page?PAGE:e.request;
  const neuf=()=>fetch(page?new Request(PAGE,{cache:'no-cache'}):e.request).then(async r=>{if(r.ok&&!r.redirected)await(await caches.open(C)).put(cle,r.clone());return r;});
  e.respondWith(caches.open(C).then(c=>c.match(cle)).then(r=>{if(!r)return neuf();e.waitUntil(neuf().catch(()=>{}));return r;}));
});
