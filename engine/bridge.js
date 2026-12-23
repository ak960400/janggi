/* 웹(아이폰)용 엔진 연결: 앱의 EngBridge와 같은 모양으로 Fairy-Stockfish WASM을 연결 */
(function(){
  var q=[],sf=null,failed=false;
  function deliver(l){if(window.onEngLine)window.onEngLine(l)}
  window.EngBridge={
    send:function(c){if(sf)sf.postMessage(c);else q.push(c)},
    nnuePath:function(){return '/janggi.nnue'}
  };
  function msg(t){var m=document.getElementById('msg');if(m)m.textContent=t}
  async function boot(){
    if(typeof SharedArrayBuffer==='undefined'||!window.crossOriginIsolated){msg('엔진 준비 중… (처음 한 번은 화면이 새로 고쳐질 수 있어요)');return}
    try{
      msg('장기 AI 불러오는 중…');
      var [mod,buf]=await Promise.all([Stockfish({locateFile:function(f){return 'engine/'+f}}),Promise.all(['engine/janggi.nnue.1','engine/janggi.nnue.2'].map(function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.arrayBuffer()})}))]);
      /* 신경망 파일은 올리기 용량 때문에 두 조각으로 나눠 둠 → 여기서 다시 붙임 */
      var a=new Uint8Array(buf[0]),b=new Uint8Array(buf[1]),nn=new Uint8Array(a.length+b.length);nn.set(a,0);nn.set(b,a.length);
      mod.FS.writeFile('/janggi.nnue',nn);
      mod.addMessageListener(deliver);
      sf=mod;q.splice(0).forEach(function(c){sf.postMessage(c)});
    }catch(e){failed=true;msg('엔진을 불러오지 못했어요: '+e)}
  }
  window.addEventListener('load',boot);
})();
