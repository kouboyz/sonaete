(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icons = window.GAME_ICONS;
  const icon = key => icons[key] || icons.backpack;
  const ITEMS = {
    water:'飲み水', food:'そのまま\n食べられるパン', toilet:'けいたい\nトイレ', flashlight:'ライト', headlamp:'ヘッドライト',
    battery:'バッテリー\n＋ケーブル', radio:'けいたい\nラジオ', blanket:'保温シート\n＋上着', mat:'マット', gloves:'手ぶくろ',
    whistle:'ふえ', wipes:'体ふきシート', glasses:'めがね', charger:'コンセント用\n充電器', notebook:'れんらく先\nメモ',
    raincoat:'レインコート', rice:'たく前の\nお米', pasta:'ゆでる前の\nパスタ', cup:'紙コップ', towel:'タオル'
  };
  const SPOKEN_ITEMS = {
    water:'のみみず', food:'そのまま食べられるパン', toilet:'けいたいトイレ', flashlight:'ライト', headlamp:'ヘッドライト',
    battery:'バッテリーとケーブル', radio:'けいたいラジオ', blanket:'ほおんシートと、うわぎ', mat:'マット', gloves:'てぶくろ',
    whistle:'ふえ', wipes:'からだふきシート', glasses:'めがね', charger:'コンセント用のじゅうでんき', notebook:'れんらくさきのメモ',
    raincoat:'レインコート', rice:'たく前のおこめ', pasta:'ゆでる前のパスタ', cup:'かみコップ', towel:'タオル'
  };
  const QUESTIONS = [
    {id:'light', topic:'停電したら', title:'停電でまっくら。足元を見るには？', answer:'flashlight', choices:['flashlight','radio','towel'], why:'ライトで足元を照らせるよ。電池と、つくかどうかも確かめよう。', short:'暗い足元を照らす', hints:{radio:'ラジオは情報を聞く道具だよ。足元を照らせるものは？',towel:'タオルは体をふくときに役立つよ。光が出る道具を探そう。'}},
    {id:'toilet', topic:'水が止まったら', title:'トイレの水が流せない。何を使う？', answer:'toilet', choices:['toilet','flashlight','blanket'], why:'水を流さずに使えるよ。使い方と、使える回数を確かめよう。', short:'水を流さずに使う', hints:{flashlight:'暗いトイレを照らすときには便利だね。水なしで用を足せるものは？',blanket:'これは体を冷やさないための道具だよ。トイレ用の道具を探そう。'}},
    {id:'charge', topic:'スマホの電池', title:'停電中、スマホの電池がない。何で充電する？', answer:'battery', choices:['battery','charger','notebook'], why:'充電ずみのバッテリーと、スマホに合うケーブルを用意しよう。', short:'スマホを充電する', hints:{charger:'それはコンセントの電気を使うよ。停電中に使える電源は？',notebook:'電話番号を確かめるときに役立つね。今は充電できるものを選ぼう。'}},
    {id:'warm', topic:'寒いとき', title:'ひなん先が寒い。体を冷やさないためには？', answer:'blanket', choices:['blanket','flashlight','radio'], why:'シートで体を包み、上着も着よう。寒さに合った服も大切だよ。', short:'体を冷やさない', hints:{flashlight:'暗い場所で役立つ道具だね。体を包めるものはどれかな？',radio:'情報を聞くときに役立つね。今は寒さへの備えを選ぼう。'}},
    {id:'water', topic:'飲み水のそなえ', title:'水道が止まって、のどがかわいた。何を使う？', answer:'water', choices:['water','gloves','wipes'], why:'飲むための水を備えておこう。持ち出す分は、重さも確かめよう。', short:'のどのかわきに備える', hints:{gloves:'手を守るときに役立つね。今は飲めるものを探そう。',wipes:'体をふく道具だよ。飲むために用意した水はどれかな？'}},
    {id:'food', topic:'食べもののそなえ', title:'火も調理用の水もない。すぐ食べられるのは？', answer:'food', choices:['food','rice','pasta'], why:'調理せずに食べられる食品も用意しよう。自分が食べられるものを選んでね。', short:'調理せずに食べる', hints:{rice:'お米は、たくための水や道具が必要だね。開けてすぐ食べられるものは？',pasta:'これは、ゆでて食べる食品だよ。調理せずに食べられるものを探そう。'}},
    {id:'whistle', topic:'居場所を知らせる', title:'助けを呼びたい。音で居場所を知らせるのは？', answer:'whistle', choices:['whistle','radio','flashlight'], why:'ふえの音で、ここにいると知らせるよ。すぐ取り出せる場所に付けよう。', short:'音で居場所を知らせる', hints:{radio:'ラジオは情報を聞く道具だよ。自分で吹いて音を出せるものは？',flashlight:'光で知らせる方法もあるね。この問題では、音を出す道具を選ぼう。'}},
    {id:'radio', topic:'情報を確かめる', title:'スマホ以外で、災害の情報を聞くには？', answer:'radio', choices:['radio','whistle','flashlight'], why:'放送で災害の情報を聞けるよ。電池を入れ、使い方を確かめよう。', short:'災害の情報を聞く', hints:{whistle:'ふえは自分の居場所を知らせる道具だね。放送を聞く道具は？',flashlight:'暗い場所を照らせるね。音声の情報を受け取れるものは？'}},
    {id:'rain', topic:'雨へのそなえ', title:'雨の中、服をぬらさないために使うのは？', answer:'raincoat', choices:['raincoat','gloves','whistle'], why:'雨を防いで、服がぬれるのを減らせるよ。自分に合う大きさを用意しよう。', short:'服がぬれるのを減らす', hints:{gloves:'手を守る道具だね。服全体を雨から守れるものは？',whistle:'助けを呼ぶときに役立つね。体に着る雨具を探そう。'}},
    {id:'clean', topic:'体をきれいに', title:'水が出ない。体のよごれをふくには？', answer:'wipes', choices:['wipes','cup','radio'], why:'水が少ないときにも体をふけるよ。体に使える製品を選ぼう。', short:'体のよごれをふく', hints:{cup:'水を飲むときに役立つね。今は、体をふけるものを選ぼう。',radio:'災害の情報を聞く道具だよ。よごれをふき取れるものは？'}}
  ];
  const sources = [
    ['福岡市「家庭での備蓄と非常持出品」','https://www.city.fukuoka.lg.jp/bousai/kateidenobitikunituite.html'],
    ['福岡市「防災用資機材の使い方」','https://www.city.fukuoka.lg.jp/bousai/bousaiyousikizai.html'],
    ['国民生活センター「準備しておく防災グッズのリスト」','https://www.kokusen.go.jp/mimamori/mj_mailmag/mj-shinsen498.html'],
    ['農林水産省「災害時に備えた食品ストックガイド」','https://www.maff.go.jp/j/zyukyu/foodstock/chapter06.html'],
    ['大阪府警察「非常持ち出し物品チェックリスト」','https://www.police.pref.osaka.lg.jp/ochikakunokeisatsusho/keisatsushobetsujoho/13/2/4/15981.html']
  ];
  let length = 6, deck = [], round = 0, earned = [], solved = false, sound = false, audioContext;
  let screen = 'home', lastFocus = null, reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const floatingAnimations = new Set();
  const settings = { reduced: reduceMotion };
  const homeSpeech = { clips:['home'], text:'こまったとき、なにをつかう？ ぴったりの道具をえらんで、リュックにあつめよう。あそぶボタンを押してね。' };
  let currentSpeech = homeSpeech;
  const narrator = window.createGameNarrator({onStateChange:updateSpeechUI});
  const shuffled = items => { const copy = [...items]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];} return copy; };
  function showScreen(name){
    narrator.stop();
    screen=name;
    ['home','game','result'].forEach(id=>$(id+'-screen').hidden=id!==name);
    clearFloating();
  }
  function safeFocus(el){if(el)el.focus({preventScroll:true});}
  function focusScreen(el){
    // The previous round's Next button may have been below the fold on a phone.
    if(window.scrollY>0)window.scrollTo(0,0);
    safeFocus(el);
  }
  function reset(){ deck=[];earned=[];round=0;solved=false;currentSpeech=homeSpeech;showScreen('home');focusScreen($('start-button')); }
  function setLength(n){length=n;document.querySelectorAll('[data-length]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.length)===n)));}
  function start(){closeDialog();deck=shuffled(QUESTIONS).slice(0,length);earned=[];round=0;solved=false;showScreen('game');renderRound();}
  function renderCollection(){
    $('collection-count').textContent=`${earned.length} / ${deck.length}`;
    $('collection-slots').innerHTML=Array.from({length:deck.length},(_,i)=>earned[i]?`<div class="collect-slot earned" data-slot="${i}" role="img" aria-label="${esc(ITEMS[earned[i].answer].replace(/\n/g,''))}">${icon(earned[i].answer)}</div>`:`<div class="collect-slot" data-slot="${i}" aria-label="まだ集めていない道具">?</div>`).join('');
  }
  function renderRound(){
    clearFloating();solved=false;
    const q=deck[round];
    $('round-count').textContent=`${round+1} / ${deck.length} 問`;
    $('round-dots').innerHTML=deck.map((_,i)=>`<span class="${i<round?'complete':i===round?'current':''}"></span>`).join('');
    $('question-title').textContent=q.title;
    $('scene-topic').textContent=q.topic;
    $('scene-chip').textContent='こんなとき…';
    $('scene-card').classList.remove('solved');
    $('scene-art').innerHTML=window.GAME_SCENES(q.id);
    $('choice-instruction').textContent='役立つ道具を、1つタップ！';
    const displayedChoices=shuffled(q.choices);
    $('choices').innerHTML=displayedChoices.map(key=>`<button class="choice" type="button" data-item="${key}" aria-label="${esc(ITEMS[key].replace(/\n/g,' '))}"><span class="choice-art" aria-hidden="true">${icon(key)}</span><span class="choice-label">${esc(ITEMS[key])}</span></button>`).join('');
    $('feedback').className='feedback';$('feedback-badge').textContent='';$('feedback-text').textContent='えらび直しても大丈夫。ゆっくり考えてね。';
    $('next-button').hidden=true;
    $('next-button').textContent=round===deck.length-1?'あつめた道具を見る':'つぎの場面へ';
    renderCollection();focusScreen($('question-title'));
    say(`${round+1}問目。${q.title.replace(/何/g,'なに')} 左から、${displayedChoices.map(key=>SPOKEN_ITEMS[key]).join('。')}。役立つ道具を、ひとつタップしてね。`,
      `round-${round+1}`, `question-${q.id}`, ...displayedChoices.map(key=>`item-${key}`), 'tap');
  }
  function choose(button){
    if(solved||button.disabled||screen!=='game')return;
    const q=deck[round], key=button.dataset.item;
    if(key!==q.answer){
      button.disabled=true;button.classList.add('is-tried');
      button.insertAdjacentHTML('beforeend','<span class="choice-status">ヒント</span>');
      $('feedback').className='feedback hint';$('feedback-badge').textContent='もういちど、考えてみよう。';$('feedback-text').textContent=q.hints[key];
      button.setAttribute('aria-label',`${ITEMS[key].replace(/\n/g,' ')}。ヒントを表示しました。`);
      playTone('hint');say(`もういちど、考えてみよう。${q.hints[key]}`, `hint-${q.id}-${key}`);return;
    }
    solved=true;earned.push(q);
    button.classList.add('is-right');button.insertAdjacentHTML('beforeend','<span class="choice-status" aria-hidden="true">✓</span>');
    $('choices').querySelectorAll('button').forEach(b=>b.disabled=true);
    $('choice-instruction').textContent='この場面で役立つのは…';
    $('feedback').className='feedback success';$('feedback-badge').textContent='見つけた！';$('feedback-text').textContent=q.why;
    $('scene-card').classList.add('solved');$('scene-chip').textContent='道具が役立ったね';
    $('next-button').hidden=false;renderCollection();playTone('success');
    const target=document.querySelector(`[data-slot="${earned.length-1}"]`);if(target)target.classList.add('just-earned');
    flyItem(button.querySelector('.choice-art'),target,q.answer);
    say(`見つけた！ ${SPOKEN_ITEMS[q.answer]}。${q.why}`, `correct-${q.id}`);
  }
  function next(){if(!solved||screen!=='game')return;round++;if(round>=deck.length)finish();else renderRound();}
  function finish(){
    showScreen('result');
    $('result-title').textContent=`${earned.length}この道具を見つけた！`;
    $('result-items').innerHTML=earned.map((q,i)=>`<div class="result-item" style="--delay:${i*.06}s"><div aria-hidden="true">${icon(q.answer)}</div><span>${esc(ITEMS[q.answer])}</span></div>`).join('');
    focusScreen($('result-title'));celebrate();playTone('finish');
    say(`チャレンジできたね！ ${earned.length}個の道具を見つけたよ。おうちのリュックも見てみよう。家族に必要なものを、さらに足してね。`, `result-${earned.length}`);
  }
  function clearFloating(){floatingAnimations.forEach(a=>a.cancel());floatingAnimations.clear();$('float-layer').replaceChildren();}
  function flyItem(from,to,key){
    if(settings.reduced||!from||!to||typeof from.animate!=='function')return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();const el=document.createElement('div');
    el.className='flying-item';el.innerHTML=icon(key);Object.assign(el.style,{left:`${a.left}px`,top:`${a.top}px`,width:`${a.width}px`,height:`${a.height}px`});$('float-layer').appendChild(el);
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
    const anim=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.4-40}px) scale(.83)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.35)`,opacity:0}],{duration:700,easing:'cubic-bezier(.2,.65,.25,1)'});
    floatingAnimations.add(anim);anim.finished.then(()=>{el.remove();floatingAnimations.delete(anim);}).catch(()=>{el.remove();floatingAnimations.delete(anim);});
  }
  function celebrate(){
    if(settings.reduced)return;
    const colors=['#16887e','#ed785e','#edb643','#87b9a5'];
    for(let i=0;i<18;i++){const p=document.createElement('i');p.className='celebration';p.style.cssText=`--color:${colors[i%4]};--x0:${Math.random()*80-40}px;--x1:${Math.random()*550-275}px;--rot:${Math.random()*600-300}deg;--delay:${Math.random()*.18}s`;p.addEventListener('animationend',()=>p.remove(),{once:true});$('float-layer').appendChild(p);}
  }
  function initAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(AC&&!audioContext)audioContext=new AC();if(audioContext?.state==='suspended')audioContext.resume().catch(()=>{});}catch(_){}}
  function playTone(type){
    if(!sound)return;initAudio();if(!audioContext)return;
    const notes=type==='finish'?[523.25,659.25,783.99,1046.5]:type==='success'?[659.25,880]:[392];
    notes.forEach((frequency,i)=>{try{const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime+i*.12;osc.type='sine';osc.frequency.value=frequency;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(type==='hint'?.035:.06,t+.015);gain.gain.exponentialRampToValueAtTime(.001,t+.24);osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.26);}catch(_){}});
  }
  function updateSpeechUI(state){
    $('voice-toggle').disabled=!state.supported;
    $('voice-toggle').setAttribute('aria-pressed',String(state.enabled));
    $('voice-label').textContent=!state.supported?'読み上げ未対応':state.enabled?'読み上げオン':'読み上げオフ';
    $('read-button').disabled=!state.supported||!state.enabled;
    $('read-button').classList.toggle('is-speaking',state.phase==='speaking');
    $('read-label').textContent=state.busy?'とめる':'もう一度きく';
    $('read-glyph').textContent=state.busy?'■':'▶';
    $('read-button').setAttribute('aria-label',state.busy?'読み上げをとめる':'もう一度きく');
    $('home-voice-note').innerHTML=state.enabled?'「あそぶ」を押すと、声で問題を読むよ。<br>時間を気にせず、ゆっくり考えよう。':'タップだけで遊べるよ。<br>時間を気にせず、ゆっくり考えよう。';
    const dialogNotice=$('dialog-speech-notice'), inDialog=!$('dialog-layer').hidden;
    $('speech-notice').hidden=!state.error||inDialog;
    $('speech-notice-text').textContent=state.error;
    if(dialogNotice){dialogNotice.hidden=!state.error;dialogNotice.textContent=state.error.replace(/もう一度きく/g,'声をためす');}
  }
  function speakCurrent(){narrator.speak(currentSpeech.text,currentSpeech.clips);}
  function say(text,...clips){currentSpeech={text,clips};speakCurrent();}
  function toggleVoice(){const enabled=!narrator.getState().enabled;narrator.setEnabled(enabled);if(enabled)speakCurrent();}
  function readAgain(){if(narrator.getState().busy)narrator.stop();else speakCurrent();}
  function openDialog(title,body){
    narrator.stop();
    if($('dialog-layer').hidden)lastFocus=document.activeElement;
    $('dialog-title').textContent=title;$('dialog-body').innerHTML=body;$('dialog-layer').hidden=false;
    document.querySelector('.app').inert=true;document.body.style.overflow='hidden';safeFocus($('dialog-close'));
  }
  function closeDialog(){if($('dialog-layer').hidden)return;narrator.stop();$('dialog-layer').hidden=true;document.querySelector('.app').inert=false;document.body.style.overflow='';safeFocus(lastFocus);lastFocus=null;}
  function help(){openDialog('あそびかた',`<div class="help-steps"><div class="help-step"><span class="step-symbol">1</span><p>こまった場面を見て、問題を聞こう。</p></div><div class="help-step"><span class="step-symbol">2</span><p>役立つ道具を1つタップ！</p></div><div class="help-step"><span class="step-symbol">3</span><p>役立つ理由を知ったら、つぎの場面へ。</p></div></div><p>えらび直しても大丈夫。<br>おとなと相談しながら遊んでもいいよ。</p><p class="small-text">声を止めるときは「とめる」、聞き直すときは「もう一度きく」。スピーカーのボタンで、読み上げをオン・オフできます。</p><button class="primary-button wide" data-action="close">わかった！</button>`);}
  function about(){openDialog('このゲームについて',`<p>防災用品を、使う場面から学ぶミニゲームです。10種類の問題から、毎回3問または6問を出題します。</p><p>登場する道具だけで準備がすべて整うわけではありません。家族の人数や年齢、ふだん使っている薬などに合わせて、中身を確かめましょう。</p><p class="small-text">食品はアレルギーや食べやすさも確認してください。製品の使い方は、その製品の説明書に従ってください。</p><h3>参考資料</h3><ul class="source-links">${sources.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(name)}</a></li>`).join('')}</ul><p class="small-text">ガイドの声は Irodori-TTS v5 Small で作成した合成音声です。</p><p class="small-text">2026年12月作成。個人名・成績の入力や保存はありません。</p><button class="primary-button wide" data-action="close">ゲームに戻る</button>`);}
  function menu(){
    const voice=narrator.getState();
    const voicePicker=voice.canChooseVoice?`<div class="settings-row">
      <label for="voice-type">読み上げの声</label>
      <select id="voice-type">
        <option value="guide" ${voice.voice==='guide'?'selected':''}>やさしいガイド</option>
        <option value="device" ${voice.voice==='device'?'selected':''}>端末の声</option>
      </select>
    </div>`:'';
    openDialog('上映・あそびの設定',`${voicePicker}<div class="settings-row"><label for="voice-rate">読み上げの速さ</label><select id="voice-rate" ${!voice.supported?'disabled':''}><option value="0.75" ${voice.rate===0.75?'selected':''}>もっとゆっくり</option><option value="0.9" ${voice.rate===0.9?'selected':''}>ゆっくり</option><option value="1" ${voice.rate===1?'selected':''}>ふつう</option></select></div><div class="settings-row"><button class="text-button" data-action="voice-test" ${!voice.supported?'disabled':''}>声をためす</button><span class="settings-note">端末の音量も確かめてね</span></div><p id="dialog-speech-notice" class="small-text voice-feedback" role="status" hidden></p><div class="settings-row"><label>正解したときなどの効果音<input type="checkbox" id="sound-setting" ${sound?'checked':''}></label></div><div class="settings-row"><label>動きを少なくする<input type="checkbox" id="motion-toggle" ${settings.reduced?'checked':''}></label></div><div class="settings-row"><button class="text-button" data-action="fullscreen">全画面で表示する</button></div><div class="settings-row"><button class="text-button" data-action="about">参考資料・このゲームについて</button></div><button class="primary-button wide" data-action="close">ゲームに戻る</button>`);}
  function goHome(){if(screen==='game'&&deck.length){openDialog('はじめの画面に戻る？','<p>いま集めた道具はリセットされます。</p><div class="dialog-actions"><button class="secondary-button" data-action="close">つづける</button><button class="primary-button" data-action="reset">はじめに戻る</button></div>');}else reset();}
  async function fullScreen(){
    try{if(document.fullscreenElement&&document.exitFullscreen){await document.exitFullscreen();closeDialog();}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();closeDialog();}else{openDialog('画面を広く使うには','<p>このブラウザでは全画面ボタンを利用できません。そのまま横向きで遊べます。</p><button class="primary-button wide" data-action="close">ゲームに戻る</button>');}}catch(_){openDialog('そのまま遊べます','<p>全画面表示に切り替えられませんでした。今の画面でもゲームを遊べます。</p><button class="primary-button wide" data-action="close">ゲームに戻る</button>');}
  }
  $('choices').addEventListener('click',e=>{const button=e.target.closest('.choice');if(button)choose(button);});
  document.querySelectorAll('[data-length]').forEach(button=>button.addEventListener('click',()=>setLength(Number(button.dataset.length))));
  $('start-button').addEventListener('click',start);$('next-button').addEventListener('click',next);$('again-button').addEventListener('click',start);$('finish-button').addEventListener('click',reset);
  $('brand-home').addEventListener('click',goHome);$('back-button').addEventListener('click',goHome);$('help-button').addEventListener('click',help);$('about-button').addEventListener('click',about);$('menu-button').addEventListener('click',menu);$('voice-toggle').addEventListener('click',toggleVoice);$('read-button').addEventListener('click',readAgain);$('dialog-close').addEventListener('click',closeDialog);
  $('speech-notice-close').addEventListener('click',()=>narrator.clearError());
  $('dialog-layer').addEventListener('click',e=>{if(e.target===$('dialog-layer'))closeDialog();});
  $('dialog-body').addEventListener('click',e=>{const action=e.target.closest('[data-action]')?.dataset.action;if(action==='close')closeDialog();else if(action==='about')about();else if(action==='fullscreen')fullScreen();else if(action==='reset'){closeDialog();reset();}else if(action==='voice-test'){narrator.setEnabled(true);narrator.speak('この速さで、問題や道具の名前を読み上げます。',['test']);}});
  $('dialog-body').addEventListener('change',e=>{if(e.target.id==='motion-toggle'){settings.reduced=e.target.checked;document.body.classList.toggle('reduce-motion',settings.reduced);clearFloating();}else if(e.target.id==='voice-type')narrator.setVoice(e.target.value);else if(e.target.id==='voice-rate')narrator.setRate(e.target.value);else if(e.target.id==='sound-setting'){sound=e.target.checked;if(sound){initAudio();playTone('success');}}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)narrator.stop();});
  window.addEventListener('pagehide',()=>narrator.stop());
  document.querySelectorAll('a[data-mode]').forEach(link=>link.addEventListener('click',()=>narrator.stop()));
  document.addEventListener('keydown',e=>{
    if(!$('dialog-layer').hidden){
      if(e.key==='Escape'){e.preventDefault();closeDialog();}
      if(e.key==='Tab'){const elements=[...$('dialog').querySelectorAll('button,a,input,select')].filter(el=>!el.disabled&&el.offsetParent!==null);const first=elements[0],last=elements.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();safeFocus(last);}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();safeFocus(first);}}
      return;
    }
    if(screen==='game'&&!solved&&['1','2','3'].includes(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const b=$('choices').children[Number(e.key)-1];if(b){e.preventDefault();choose(b);}}
  });
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $('brand-icon').innerHTML=icon('backpack');$('collection-bag').innerHTML=icon('backpack');document.querySelector('.message-icon').innerHTML=icon('backpack');
  document.body.classList.toggle('reduce-motion',settings.reduced);setLength(6);
})();
