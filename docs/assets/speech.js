(() => {
  'use strict';
  window.createGameNarrator = ({ onStateChange = () => {} } = {}) => {
    const synth = window.speechSynthesis;
    const supported = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
    let enabled = supported, rate = 0.9, current = null, generation = 0;
    let phase = 'idle', error = '', startTimer = null, voices = [];
    const state = () => ({ supported, enabled, rate, busy: current !== null, phase, error });
    const notify = () => onStateChange(state());
    const clearTimer = () => { if (startTimer !== null) window.clearTimeout(startTimer); startTimer = null; };
    const refreshVoices = () => {
      try { voices = supported ? Array.from(synth.getVoices()) : []; } catch (_) { voices = []; }
    };
    const stop = () => {
      // Some engines deliver cancellation events synchronously. Invalidate them first.
      generation += 1;
      clearTimer(); current = null; phase = 'idle'; error = '';
      if (supported) { try { synth.cancel(); } catch (_) {} }
      notify();
    };
    const errorMessage = code => {
      if (code === 'not-allowed' || code === 'start-timeout') return '声が始まらないときは「もう一度きく」を押してね。端末の音量も確かめよう。';
      if (code === 'language-unavailable' || code === 'voice-unavailable') return '日本語の声を使えませんでした。端末で日本語の読み上げが使えるか確かめてね。';
      return '声を再生できませんでした。「もう一度きく」で試せます。文字を見ながら、そのまま遊んでも大丈夫。';
    };
    const speak = text => {
      stop();
      if (!supported || !enabled || !String(text).trim() || document.hidden) return false;
      refreshVoices();
      const id = generation;
      const fail = code => {
        if (id !== generation) return;
        generation += 1; clearTimer(); current = null; phase = 'idle';
        error = ['canceled', 'interrupted'].includes(code) ? '' : errorMessage(code);
        try { synth.cancel(); } catch (_) {}
        notify();
      };
      try {
        const utterance = new window.SpeechSynthesisUtterance(String(text));
        utterance.lang = 'ja-JP'; utterance.rate = rate; utterance.pitch = 1; utterance.volume = 1;
        const japanese = voices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang));
        const voice = japanese.find(v => v.localService && v.default) || japanese.find(v => v.localService) || japanese.find(v => v.default) || japanese[0];
        if (voice) utterance.voice = voice;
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
    if (supported && typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refreshVoices);
    notify();
    return {
      speak, stop, getState: state,
      setEnabled(value) { enabled = supported && !!value; stop(); },
      setRate(value) { if ([0.75, 0.9, 1].includes(Number(value))) rate = Number(value); stop(); },
      clearError() { error = ''; notify(); }
    };
  };
})();
