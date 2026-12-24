/*! coi-serviceworker v0.1.7 - Guido Zuidhof and contributors, licensed under MIT */
/* 쩝이님장기: 장기 AI(멀티스레드 엔진)에 필요한 COOP/COEP 머리말 + 오프라인 저장(한 번 열면 인터넷 없이도 열림) */
let coepCredentialless=!1;
if("undefined"==typeof window){
  const CACHE='jjeobi-janggi-4';
  const FILES=['./','./index.html','./manifest.webmanifest','./icon.png','./coi-serviceworker.js',
    './engine/bridge.js','./engine/stockfish.js','./engine/stockfish.wasm','./engine/stockfish.worker.js','./engine/janggi.nnue.1','./engine/janggi.nnue.2'];
  self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}).then(()=>self.skipWaiting()))});
  self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('jjeobi-janggi')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
  self.addEventListener("message",e=>{e.data&&("deregister"===e.data.type?self.registration.unregister().then(()=>self.clients.matchAll()).then(cs=>{cs.forEach(c=>c.navigate(c.url))}):"coepCredentialless"===e.data.type&&(coepCredentialless=e.data.value))});
  const wrap=r=>{if(0===r.status)return r;const h=new Headers(r.headers);
    h.set("Cross-Origin-Embedder-Policy",coepCredentialless?"credentialless":"require-corp");
    coepCredentialless||h.set("Cross-Origin-Resource-Policy","cross-origin");
    h.set("Cross-Origin-Opener-Policy","same-origin");
    return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})};
  self.addEventListener("fetch",function(e){
    const r=e.request;
    if("only-if-cached"===r.cache&&"same-origin"!==r.mode)return;
    const s=coepCredentialless&&"no-cors"===r.mode?new Request(r,{credentials:"omit"}):r;
    const same=new URL(r.url).origin===self.location.origin&&r.method==="GET";
    e.respondWith(fetch(s).then(res=>{
        if(same&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp)).catch(()=>{})}
        return wrap(res)})
      .catch(err=>{if(!same)throw err;
        return caches.match(r,{ignoreSearch:true}).then(c=>c||(r.mode==="navigate"?caches.match('./index.html'):null)).then(c=>{if(!c)throw err;return wrap(c)})}))
  });
}else(()=>{const e={shouldRegister:()=>!0,shouldDeregister:()=>!1,coepCredentialless:()=>!(window.chrome||window.netscape),doReload:()=>window.location.reload(),quiet:!1,...window.coi},r=navigator;r.serviceWorker&&r.serviceWorker.controller&&(r.serviceWorker.controller.postMessage({type:"coepCredentialless",value:e.coepCredentialless()}),e.shouldDeregister()&&r.serviceWorker.controller.postMessage({type:"deregister"})),!1===window.crossOriginIsolated&&e.shouldRegister()&&(window.isSecureContext?r.serviceWorker&&r.serviceWorker.register(window.document.currentScript.src).then((s=>{!e.quiet&&console.log("COOP/COEP Service Worker registered",s.scope),s.addEventListener("updatefound",(()=>{!e.quiet&&console.log("Reloading page to make use of updated COOP/COEP Service Worker."),e.doReload()})),s.active&&!r.serviceWorker.controller&&(!e.quiet&&console.log("Reloading page to make use of COOP/COEP Service Worker."),e.doReload())}),(r=>{!e.quiet&&console.error("COOP/COEP Service Worker failed to register:",r)})):!e.quiet&&console.log("COOP/COEP Service Worker not registered, a secure context is required."))})();
