(() => {
  'use strict';
  window.createGameNarrator = ({ onStateChange = () => {} } = {}) => {
    const synth = window.speechSynthesis;
    const canSynthesize = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
    // Reuse the element unlocked by the first tap, including between clips on iPad.
    let player = null;
    try {
      const audio = new window.Audio();
      if (audio.canPlayType('audio/mpeg')) player = audio;
    } catch (_) {}
    const supported = !!player || canSynthesize;
    const canChooseVoice = !!player && canSynthesize;
    let voice = player ? 'guide' : 'device';
    let enabled = supported, rate = player ? 1 : 0.9, current = null, generation = 0;
    let phase = 'idle', error = '', startTimer = null, voices = [];
    const state = () => ({ supported, enabled, voice, canChooseVoice, rate, busy: current !== null, phase, error });
    const notify = () => onStateChange(state());
    const clearTimer = () => { if (startTimer !== null) window.clearTimeout(startTimer); startTimer = null; };
    const refreshVoices = () => {
      try { voices = canSynthesize ? Array.from(synth.getVoices()) : []; } catch (_) { voices = []; }
    };
    const stop = (message = '') => {
      // Some engines deliver cancellation events synchronously. Invalidate them first.
      generation += 1;
      clearTimer();
      if (current && current === player) {
        player.onplaying = player.onwaiting = player.onended = player.onerror = null;
        player.pause();
        player.removeAttribute('src');
        player.load();
      } else if (current && canSynthesize) {
        try { synth.cancel(); } catch (_) {}
      }
      current = null; phase = 'idle'; error = message;
      notify();
    };
    const errorMessage = code => {
      if (code === 'not-allowed' || code === 'start-timeout') return '声が始まらないときは「もう一度きく」を押してね。端末の音量も確かめよう。';
      if (code === 'language-unavailable' || code === 'voice-unavailable') return '日本語の声を使えませんでした。端末で日本語の読み上げが使えるか確かめてね。';
      return '声を再生できませんでした。「もう一度きく」で試せます。文字を見ながら、そのまま遊んでも大丈夫。';
    };
    const playClips = clips => {
      let index = 0;
      const next = () => {
        if (document.hidden || index === clips.length) { stop(); return; }
        // Ignore late events and rejected play() calls from a previous clip.
        const id = ++generation;
        const fail = code => {
          if (id === generation) stop(errorMessage(code));
        };
        const pending = () => {
          if (id !== generation || startTimer !== null) return;
          phase = 'pending';
          startTimer = window.setTimeout(() => fail('start-timeout'), 8000);
          notify();
        };
        current = player;
        player.onwaiting = pending;
        player.onplaying = () => {
          if (id !== generation) return;
          clearTimer(); phase = 'speaking'; notify();
        };
        player.onended = () => {
          if (id !== generation) return;
          clearTimer(); next();
        };
        player.onerror = () => fail('media-error');
        pending();
        try {
          player.src = `assets/voice-v1/${clips[index++]}.mp3`;
          player.defaultPlaybackRate = player.playbackRate = rate;
          player.play()?.catch(e => fail(e.name === 'NotAllowedError' ? 'not-allowed' : 'media-error'));
        } catch (_) { fail('media-error'); }
      };
      next();
      return current === player;
    };
    const speak = (text, clips = []) => {
      stop();
      if (!supported || !enabled || !String(text).trim() || document.hidden) return false;
      if (voice === 'guide' && clips.length) return playClips(clips);
      if (!canSynthesize) return false;
      refreshVoices();
      const id = generation;
      const fail = code => {
        if (id !== generation) return;
        stop(['canceled', 'interrupted'].includes(code) ? '' : errorMessage(code));
      };
      try {
        const utterance = new window.SpeechSynthesisUtterance(String(text));
        utterance.lang = 'ja-JP'; utterance.rate = rate; utterance.pitch = 1; utterance.volume = 1;
        const japanese = voices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang));
        const localVoice = japanese.find(v => v.localService && v.default) || japanese.find(v => v.localService) || japanese.find(v => v.default) || japanese[0];
        if (localVoice) utterance.voice = localVoice;
        // Retain the utterance until it finishes; never queue stale questions.
        current = utterance; phase = 'pending'; error = '';
        utterance.onstart = () => {
          if (id !== generation) return;
          clearTimer(); phase = 'speaking'; notify();
        };
        utterance.onend = () => {
          if (id !== generation) return;
          clearTimer(); current = null; phase = 'idle'; notify();
        };
        utterance.onerror = event => fail(event.error || 'synthesis-failed');
        startTimer = window.setTimeout(() => fail('start-timeout'), 8000);
        notify();
        if (synth.paused) synth.resume();
        // Keep the first speak() inside the original tap, including on iPad Safari.
        synth.speak(utterance);
        return true;
      } catch (_) { fail('synthesis-failed'); return false; }
    };
    refreshVoices();
    if (canSynthesize && typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refreshVoices);
    notify();
    return {
      speak, stop, getState: state,
      setEnabled(value) { enabled = supported && !!value; stop(); },
      setVoice(value) { if (canChooseVoice && ['guide', 'device'].includes(value)) { voice = value; stop(); } },
      setRate(value) { if ([0.75, 0.9, 1].includes(Number(value))) rate = Number(value); stop(); },
      clearError() { error = ''; notify(); }
    };
  };
})();
