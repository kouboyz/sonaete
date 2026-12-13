'use strict';

// Each recording starts at slide time zero. Quiz pauses are part of the MP3.
window.createSlideVoice = (audio, onFailure) => {
  let active = false;
  let generation = 0;
  let stalled = 0;

  function stop() {
    generation++;
    active = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  function fail() {
    stop();
    onFailure();
  }

  function select(number) {
    // Reuse the element started by the first tap, including across loop boundaries.
    generation++;
    audio.pause();
    audio.src = 'assets/voice-v1/slides/' + String(number).padStart(2, '0') + '.mp3';
    audio.load();
    active = true;
    stalled = 0;
  }

  function sync(paused, speed) {
    if (!active || audio.ended) return;
    if (paused) {
      generation++;
      audio.pause();
      return;
    }
    try {
      audio.defaultPlaybackRate = audio.playbackRate = speed;
      if (!audio.paused) return;
      const id = ++generation;
      audio.play()?.catch(() => {
        // A navigation, pause or mute can legitimately reject the old play request.
        if (id === generation) fail();
      });
    } catch (_) { fail(); }
  }

  function advance(elapsed, delta, speed) {
    // Follow the actual spoken position, then finish the slide's quiet reading time.
    if (active && !audio.ended) {
      const position = audio.currentTime;
      stalled = position > elapsed ? 0 : stalled + delta;
      if (!audio.error && stalled < 8) return Math.max(elapsed, position);
      // A missing file or stalled connection must not block the slideshow.
      fail();
    }
    return elapsed + delta * speed;
  }

  return { select, sync, advance, stop };
};
