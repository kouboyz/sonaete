import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';

const docs = new URL('../docs/', import.meta.url);
const read = file => fs.readFileSync(new URL(file, docs), 'utf8');
const source = read('assets/slide-voice.js');
const html = read('slides.html');
const slides = JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);

test('The slide deck starts silent and includes a separate recording for every slide', () => {
  assert.match(html, /id="narration"[^>]*aria-pressed="false"/);
  assert.match(html, /<audio id="slide-voice" preload="none"><\/audio>/);
  const dir = new URL('assets/voice-v1/slides/', docs);
  const names = slides.map(s => String(s.n).padStart(2, '0') + '.mp3');
  assert.deepEqual(fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).sort(), names);
  for (const [i, name] of names.entries()) {
    // Constant 96 kbit/s at 48 kHz. Allow room for metadata and a final quiet interval.
    const size = fs.statSync(new URL(name, dir)).size;
    assert.ok(size > 12000 * 5 && size < 12000 * slides[i].duration, name);
  }
});

function harness() {
  const window = {}, plays = [];
  vm.runInNewContext(source, {window});
  let failures = 0;
  const audio = {
    paused: true, currentTime: 0, ended: false, error: null,
    pause() { this.paused = true; },
    removeAttribute(name) { delete this[name]; },
    load() { this.currentTime = 0; this.ended = false; this.error = null; },
    play() {
      this.paused = false;
      return new Promise((resolve, reject) => plays.push({src: this.src, reject}));
    }
  };
  const voice = window.createSlideVoice(audio, () => failures++);
  return {audio, plays, voice, get failures() { return failures; }};
}

test('Quiz time follows the recording through buffering, pausing and speed changes', () => {
  const {audio, plays, voice} = harness();
  voice.sync(false, 1);
  assert.equal(plays.length, 0);
  voice.select(4);
  voice.sync(false, 1);
  assert.equal(plays[0].src, 'assets/voice-v1/slides/04.mp3');
  assert.equal(voice.advance(0, 0.2, 1), 0);
  audio.currentTime = 3.95;
  assert.equal(voice.advance(3.9, 0.2, 1), 3.95);
  voice.sync(true, 1);
  voice.sync(true, 0.75);
  assert.equal(audio.paused, true);
  assert.equal(plays.length, 1);
  voice.sync(false, 0.75);
  assert.equal(audio.currentTime, 3.95);
  assert.equal(audio.playbackRate, 0.75);
  voice.sync(false, 1.5);
  assert.equal(audio.playbackRate, 1.5);
  assert.equal(plays.length, 2);
  audio.currentTime = 4.5;
  assert.equal(voice.advance(4.4, 0.1, 1.5), 4.5);
});

test('A finished recording stays silent through the reading interval and starts fresh on wrap', () => {
  const {audio, plays, voice} = harness();
  voice.select(20);
  voice.sync(false, 1);
  audio.currentTime = 16;
  audio.ended = audio.paused = true;
  voice.sync(true, 1);
  voice.sync(false, 1);
  assert.equal(plays.length, 1);
  assert.equal(voice.advance(16, 0.2, 1.5), 16.3);
  voice.select(1);
  voice.sync(false, 1.5);
  assert.equal(audio.currentTime, 0);
  assert.equal(plays[1].src, 'assets/voice-v1/slides/01.mp3');
  assert.equal(audio.paused, false);
});

test('Late play() rejections after navigation, pause or mute are ignored', async () => {
  const h = harness();
  h.voice.select(5);
  h.voice.sync(false, 1);
  h.voice.select(6);
  h.voice.sync(false, 1);
  h.voice.sync(true, 1);
  h.voice.sync(false, 1);
  h.plays[0].reject(new Error('old slide'));
  h.plays[1].reject(new Error('paused'));
  await Promise.resolve();
  assert.equal(h.audio.paused, false);
  h.voice.stop();
  h.plays[2].reject(new Error('muted'));
  await Promise.resolve();
  assert.equal(h.failures, 0);
  assert.equal(h.audio.paused, true);
  assert.equal(h.audio.src, undefined);
});

for (const cause of ['stall','rejection','media error']) {
  test('Narration failure keeps the slide clock moving and permits retry: ' + cause, async () => {
    const h = harness();
    h.voice.select(9);
    h.voice.sync(false, 1);
    if (cause === 'rejection') {
      h.plays[0].reject(new Error('not allowed'));
      await Promise.resolve();
    } else if (cause === 'stall') {
      for (let i=0; i<31; i++) assert.equal(h.voice.advance(0, 0.25, 1.5), 0);
    } else h.audio.error = {code: 2};
    assert.equal(h.voice.advance(0, 0.25, 1.5), 0.375);
    assert.equal(h.failures, 1);
    assert.equal(h.audio.paused, true);
    h.voice.select(9);
    h.voice.sync(false, 1);
    h.audio.currentTime = 0.8;
    assert.equal(h.voice.advance(0, 0.1, 1), 0.8);
    assert.equal(h.failures, 1);
  });
}
