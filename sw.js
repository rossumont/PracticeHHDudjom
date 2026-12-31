/* Practice Hub offline service worker.
   VERSION: bump this string every rebuild. The app updates by itself —
   no code editing needed. Network-first for pages, so online = always fresh,
   offline = last saved copy. */
var VERSION='2026-12-31-4';
var CACHE='phh-'+VERSION;
var CORE=['./','index.html','hub.html','prayer-book.html','troma.html'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){
      return fetch(u,{cache:'no-cache'}).then(function(r){if(r&&r.ok)return c.put(u,r);}).catch(function(){});
    }));
  }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){if(k!==CACHE)return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u=new URL(req.url);
  if(u.origin!==self.location.origin)return; /* let fonts etc. pass through */
  e.respondWith(
    fetch(req).then(function(r){
      if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});}
      return r;
    }).catch(function(){
      return caches.match(req).then(function(m){
        return m||caches.match('index.html');
      });
    })
  );
});
