// Naikkan nombor V setiap kali kau ubah index.html supaya pengguna dapat versi baru.
var V="stressing-v13";
var CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];

self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE).then(function(){return Promise.all(["pdf.min.mjs","pdf.worker.min.mjs"].map(function(u){return c.add(u).catch(function(){})}))})}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==="navigate"){
      // network first supaya update sampai, cache bila offline
      e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put("index.html",cp)});return res}).catch(function(){return caches.match("index.html")}));
      return;
    }
    e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)});return res})}));
  }else if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){
    // font dimuat sekali, lepas tu simpan untuk guna offline
    e.respondWith(caches.match(r).then(function(h){
      var net=fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)});return res}).catch(function(){return h});
      return h||net;
    }));
  }
});
