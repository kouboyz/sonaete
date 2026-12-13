import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const docs=fileURLToPath(new URL('../docs/',import.meta.url));
const read=name=>fs.readFileSync(path.join(docs,name),'utf8');
const home=read('index.html'),game=read('game.html'),slides=read('slides.html');
const data=JSON.parse(slides.match(/<script\b[^>]*\bid="data"[^>]*>([\s\S]*?)<\/script>/)[1]);

test('All six links between the three modes use relative URLs',()=>{
  for(const [html,mode,file] of [[home,'slides','slides.html'],[home,'game','game.html'],[game,'home','index.html'],[game,'slides','slides.html'],[slides,'home','index.html'],[slides,'game','game.html']]){
    assert.ok(html.includes('data-mode="'+mode+'" href="'+file+'"'));
  }
});
test('Each share preview points to its own page and the public cover image',()=>{
  const base='https://kouboyz.github.io/sonaete/';
  const titles=new Set();
  for(const [html,file] of [[home,''],[game,'game.html'],[slides,'slides.html']]){
    const head=html.split('</head>')[0];
    const tags=Object.fromEntries([...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(([,key,value])=>[key,value]));
    assert.ok(head.includes(`<link rel="canonical" href="${base+file}">`));
    assert.equal(tags['og:url'],base+file);
    assert.equal(tags['og:type'],'website');
    assert.equal(tags['og:image'],base+'assets/ogp.jpg');
    assert.equal(tags['twitter:card'],'summary_large_image');
    for(const field of ['title','description','image','image:alt']){
      assert.ok(tags['og:'+field]);
      assert.equal(tags['twitter:'+field],tags['og:'+field]);
    }
    titles.add(tags['og:title']);
  }
  assert.equal(titles.size,3);
  assert.ok(fs.statSync(path.join(docs,'assets/ogp.jpg')).size>0);
});
test('Original twenty slides and 440-second timing, QR codes and product links',()=>{
  assert.equal(data.length,20);assert.equal(data.reduce((s,x)=>s+x.duration,0),440);
  const products=data.filter(x=>x.type==='product');assert.equal(products.length,2);
  for(const s of products){assert.match(s.qr,/^data:image\//);assert.match(s.url,/^https:\/\//);assert.equal(s.img,'assets/kit-example.svg');}
});
test('Local stylesheet, script and media references exist',()=>{
  for(const html of [home,game,slides]){
    for(const m of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g))assert.ok(fs.existsSync(path.join(docs,m[1])),m[1]);
  }
  for(const s of data)for(const u of [s.img,s.qr])if(u?.startsWith('assets/'))assert.ok(fs.existsSync(path.join(docs,u)),u);
  for(const asset of ['assets/cover.webp','assets/blanket.mp4','assets/blanket-poster.webp'])assert.ok(fs.statSync(path.join(docs,asset)).size>0);
});
const source=read('assets/speech.js');
function fakeClock(){
  let now=0,serial=0;const tasks=new Map();
  return {
    setTimeout(fn,delay=0){const id=++serial;tasks.set(id,{at:now+Number(delay),fn});return id;},
    clearTimeout(id){tasks.delete(id);},
    advance(ms){const target=now+ms;let count=0;while(true){const next=[...tasks].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!next)break;assert.ok(++count<1000);tasks.delete(next[0]);now=next[1].at;next[1].fn();}now=target;},
    get pending(){return tasks.size;}
  };
}
function harness({supported=true,hasConstructor=true,cancelEvent=null,cancelDelay=0,requireGesture=false,startImmediately=false,Audio}={}){
  const clock=fakeClock(),listeners=new Map(),document={hidden:false};let gesture=false;
  const engine={
    voices:[],utterances:[],calls:[],current:null,paused:false,cancelCalls:0,resumeCalls:0,getVoicesCalls:0,
    getVoices(){this.getVoicesCalls++;return this.voices;},
    addEventListener(type,listener){if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(listener);},
    emit(type){for(const f of listeners.get(type)||[])f();},
    speak(u){this.calls.push({utterance:u,userGesture:gesture});if(requireGesture&&!gesture)return;this.utterances.push(u);this.current=u;if(startImmediately)u.onstart?.({type:'start'});},
    cancel(){this.cancelCalls++;const old=this.current;this.current=null;if(!old||!cancelEvent)return;const f=()=>cancelEvent==='end'?old.onend?.({type:'end'}):old.onerror?.({type:'error',error:cancelEvent});if(cancelDelay)clock.setTimeout(f,cancelDelay);else f();},
    resume(){this.resumeCalls++;this.paused=false;},
    start(u=this.current){u?.onstart?.({type:'start'});},
    end(u=this.current){if(this.current===u)this.current=null;u?.onend?.({type:'end'});},
    error(code,u=this.current){u?.onerror?.({type:'error',error:code});}
  };
  class FakeUtterance{constructor(text){this.text=text;}}
  const window={Audio,setTimeout:clock.setTimeout,clearTimeout:clock.clearTimeout,...(supported?{speechSynthesis:engine}:{}),...(hasConstructor?{SpeechSynthesisUtterance:FakeUtterance}:{})};
  vm.runInNewContext(source,{window,document},{filename:'assets/speech.js'});
  const narrator=window.createGameNarrator();
  return {narrator,engine,clock,document,tap(f){gesture=true;try{return f();}finally{gesture=false;}}};
}
for(const options of [{supported:false},{hasConstructor:false}]){
  test('Unsupported speech API remains non-blocking: '+JSON.stringify(options),()=>{
    const {narrator,engine,clock}=harness(options);
    assert.equal(narrator.getState().supported,false);assert.equal(narrator.getState().enabled,false);assert.equal(narrator.speak('問題'),false);
    assert.doesNotThrow(()=>{narrator.stop();narrator.setEnabled(true);});
    assert.equal(narrator.getState().enabled,false);assert.equal(narrator.getState().busy,false);assert.equal(engine.calls.length,0);assert.equal(clock.pending,0);
  });
}
test('First tap speaks before voices arrive; later prefer local Japanese',()=>{
  const {narrator,engine,tap}=harness({requireGesture:true});
  assert.equal(tap(()=>narrator.speak('問題')),true);
  const first=engine.utterances[0];assert.ok(first);assert.equal(engine.calls[0].userGesture,true);assert.equal(first.lang,'ja-JP');assert.equal(first.voice,undefined);engine.end(first);
  const local={lang:'ja-JP',localService:true,default:false};engine.voices=[{lang:'en-US',localService:true,default:true},{lang:'ja-JP',localService:false,default:true},local];
  const before=engine.getVoicesCalls;engine.emit('voiceschanged');assert.ok(engine.getVoicesCalls>before);assert.equal(engine.calls.length,1);
  tap(()=>narrator.speak('次の問題'));assert.equal(engine.utterances[1].voice,local);assert.equal(engine.calls[1].userGesture,true);
});
test('Resumes paused engine synchronously and clears the watchdog when speech starts',()=>{
  const {narrator,engine,tap,clock}=harness({requireGesture:true});engine.paused=true;
  tap(()=>{assert.equal(narrator.speak('道具をえらぼう'),true);assert.equal(engine.calls.length,1);assert.equal(engine.calls[0].userGesture,true);assert.equal(engine.paused,false);});
  assert.equal(engine.resumeCalls,1);assert.equal(narrator.getState().phase,'pending');engine.start();clock.advance(8100);assert.equal(narrator.getState().phase,'speaking');assert.equal(narrator.getState().error,'');
});
for(const cancelEvent of ['end','interrupted','canceled'])for(const cancelDelay of [0,25]){
  test('Stale '+cancelEvent+' after '+cancelDelay+' ms cannot clear replacement speech',()=>{
    const {narrator,engine,clock,tap}=harness({cancelEvent,cancelDelay});
    tap(()=>narrator.speak('前'));const old=engine.current;engine.start(old);tap(()=>narrator.speak('今'));const replacement=engine.current;assert.notEqual(replacement,old);engine.start(replacement);clock.advance(30);
    assert.equal(narrator.getState().phase,'speaking');assert.equal(narrator.getState().busy,true);assert.equal(narrator.getState().error,'');assert.equal(engine.current,replacement);engine.end(replacement);assert.equal(narrator.getState().phase,'idle');assert.equal(narrator.getState().busy,false);assert.equal(clock.pending,0);
  });
}
test('Silent start times out at 8 seconds; next tap recovers',()=>{
  const {narrator,engine,clock,tap}=harness({cancelEvent:'interrupted',cancelDelay:25});
  tap(()=>narrator.speak('開始しない'));const old=engine.current;clock.advance(7999);assert.equal(narrator.getState().busy,true);assert.equal(narrator.getState().error,'');clock.advance(1);
  assert.equal(narrator.getState().busy,false);assert.equal(narrator.getState().phase,'idle');assert.ok(narrator.getState().error.length>0);assert.equal(narrator.getState().enabled,true);assert.equal(engine.current,null);
  tap(()=>narrator.speak('もう一度'));const retry=engine.current;engine.start(retry);engine.start(old);clock.advance(30);assert.equal(narrator.getState().busy,true);assert.equal(narrator.getState().phase,'speaking');assert.equal(narrator.getState().error,'');assert.equal(engine.current,retry);engine.end(retry);assert.equal(narrator.getState().busy,false);
});
test('Synchronous engine start cannot leave a watchdog behind',()=>{
  const {narrator,engine,clock,tap}=harness({startImmediately:true});
  tap(()=>narrator.speak('すぐ読む'));assert.equal(narrator.getState().phase,'speaking');clock.advance(8000);assert.equal(narrator.getState().phase,'speaking');assert.equal(narrator.getState().error,'');engine.end();assert.equal(narrator.getState().phase,'idle');
});
test('Turning narration off cancels speech; turning on never replays stale text',()=>{
  const {narrator,engine,clock,tap}=harness({cancelEvent:'end',cancelDelay:25});
  tap(()=>narrator.speak('読み上げ中'));engine.start();narrator.setEnabled(false);assert.equal(engine.current,null);assert.equal(narrator.getState().enabled,false);assert.equal(narrator.getState().busy,false);assert.equal(narrator.speak('読まない'),false);assert.equal(engine.calls.length,1);clock.advance(8100);assert.equal(narrator.getState().phase,'idle');assert.equal(narrator.getState().error,'');narrator.setEnabled(true);assert.equal(engine.calls.length,1);assert.equal(tap(()=>narrator.speak('新しい問題')),true);assert.equal(engine.calls.length,2);
});
test('Hidden documents never start speech and stop previous speech',()=>{
  const {narrator,engine,document,clock,tap}=harness();
  document.hidden=true;assert.equal(tap(()=>narrator.speak('非表示')),false);assert.equal(engine.calls.length,0);assert.equal(clock.pending,0);document.hidden=false;
  tap(()=>narrator.speak('表示中'));engine.start();document.hidden=true;assert.equal(narrator.speak('切り替え'),false);assert.equal(engine.current,null);assert.equal(engine.calls.length,1);assert.equal(narrator.getState().busy,false);assert.equal(clock.pending,0);document.hidden=false;assert.equal(engine.calls.length,1);
});
test('Real synthesis errors are recoverable and deliberate cancellation is silent',()=>{
  const {narrator,engine,clock,tap}=harness();tap(()=>narrator.speak('音声エラー'));engine.error('language-unavailable');assert.equal(narrator.getState().busy,false);assert.ok(narrator.getState().error.length>0);assert.equal(clock.pending,0);tap(()=>narrator.speak('再試行'));engine.error('interrupted');assert.equal(narrator.getState().busy,false);assert.equal(narrator.getState().error,'');assert.equal(narrator.getState().enabled,true);
});

test('Guide recordings cover every round, question, choice, hint and result',()=>{
  const questions=vm.runInNewContext(read('assets/game.js').match(/const QUESTIONS = (\[[\s\S]*?\n  \]);/)[1]);
  const required=new Set(['home','test','tap','result-3','result-6']);
  for(let n=1;n<=6;n++)required.add('round-'+n);
  for(const q of questions){
    required.add('question-'+q.id);
    required.add('correct-'+q.id);
    for(const key of q.choices){
      required.add('item-'+key);
      if(key!==q.answer)required.add('hint-'+q.id+'-'+key);
    }
  }
  const folder=path.join(docs,'assets/voice-v1');
  assert.deepEqual(fs.readdirSync(folder).filter(f=>f.endsWith('.mp3')).sort(),[...required].map(key=>key+'.mp3').sort());
  for(const key of required)assert.ok(fs.statSync(path.join(folder,key+'.mp3')).size>1000,key);
});

function guideHarness(options={}){
  const calls=[];
  class Audio {
    canPlayType(type){return type==='audio/mpeg'?'probably':'';}
    play(){
      return new Promise((resolve,reject)=>{
        calls.push({player:this,src:this.src,rate:this.playbackRate,start:this.onplaying,wait:this.onwaiting,end:this.onended,fail:this.onerror,reject});
        this.paused=false;
      });
    }
    pause(){this.paused=true;}
    removeAttribute(name){delete this[name];}
    load(){}
  }
  return {...harness({...options,Audio}),calls};
}

test('Recorded guide works without Web Speech and reads choices in the given order',()=>{
  const {narrator,calls,clock}=guideHarness({supported:false});
  assert.equal(narrator.getState().voice,'guide');
  assert.equal(narrator.getState().enabled,true);
  assert.equal(narrator.getState().canChooseVoice,false);
  const clips=['round-2','question-light','item-radio','item-towel','item-flashlight','tap'];
  narrator.setRate(0.75);
  assert.equal(narrator.speak('問題',clips),true);
  for(const [i,clip] of clips.entries()){
    assert.equal(calls.length,i+1);
    const call=calls[i];
    assert.equal(call.src,'assets/voice-v1/'+clip+'.mp3');
    assert.equal(call.player,calls[0].player);
    assert.equal(call.rate,0.75);
    assert.equal(narrator.getState().phase,'pending');
    call.start();
    clock.advance(9000);
    assert.equal(narrator.getState().phase,'speaking');
    call.end();
  }
  assert.equal(narrator.getState().busy,false);
  assert.equal(clock.pending,0);
});

test('Stopping, replacing and muting a guide prevent stale audio callbacks',async()=>{
  const {narrator,calls,engine,clock,document}=guideHarness();
  narrator.speak('問題',['round-1','question-food']);
  calls[0].start();
  narrator.speak('ヒント',['hint-food-rice']);
  calls[1].start();
  calls[0].end();calls[0].fail();calls[0].reject(new Error('canceled'));
  await Promise.resolve();
  assert.equal(narrator.getState().phase,'speaking');
  assert.equal(calls.length,2);
  narrator.setEnabled(false);
  assert.equal(calls[1].player.paused,true);
  assert.equal(narrator.speak('試聴',['test']),false);
  narrator.setEnabled(true);
  calls[1].end();
  assert.equal(calls.length,2);
  narrator.speak('問題',['round-2','question-toilet']);
  document.hidden=true;
  calls[2].end();
  assert.equal(calls.length,3);
  assert.equal(narrator.getState().busy,false);
  assert.equal(clock.pending,0);
  assert.equal(engine.calls.length,0);
});

test('Guide errors and stalls allow retry without switching to the device voice',async()=>{
  const {narrator,calls,clock,engine}=guideHarness();
  narrator.speak('案内',['home']);
  calls[0].reject(new Error('playback failed'));
  await Promise.resolve();
  assert.ok(narrator.getState().error);
  assert.equal(narrator.getState().busy,false);
  narrator.speak('案内',['home']);
  calls[1].fail();
  assert.ok(narrator.getState().error);
  narrator.speak('案内',['home']);
  calls[2].start();calls[2].wait();
  clock.advance(8000);
  assert.ok(narrator.getState().error);
  assert.equal(calls[2].player.paused,true);
  assert.equal(engine.calls.length,0);
  narrator.speak('案内',['home']);
  calls[3].start();
  assert.equal(narrator.getState().error,'');
  narrator.setVoice('device');
  assert.equal(calls[3].player.paused,true);
  narrator.speak('端末の声',['home']);
  assert.equal(engine.current.text,'端末の声');
  narrator.setVoice('guide');
  assert.equal(engine.current,null);
  assert.equal(clock.pending,0);
});
