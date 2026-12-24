/**
 * Page-turn sounds, made with the Web Audio API so no audio files are needed.
 * A turn is built from a few layers of filtered noise (the sweep of paper through air, a faint
 * rustle and a small tick as the page settles). A cover adds a soft wooden thud.
 * Tune the feel with the numbers at the top.
 */
const STORAGE_KEY = 'foliora-sound';
const MASTER_VOLUME = 0.95;
const NOISE_SECONDS = 2;

export function readSoundPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    /* storage blocked: the choice still applies for this session */
  }
}

function createNoise(context) {
  const length = Math.floor(context.sampleRate * NOISE_SECONDS);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function envelope(context, node, start, peak, attack, release) {
  node.gain.setValueAtTime(0.0001, start);
  node.gain.exponentialRampToValueAtTime(peak, start + attack);
  node.gain.exponentialRampToValueAtTime(0.0001, start + attack + release);
}

/**
 * Schedules one page turn on any audio context (the live one, or an offline one for testing).
 * `duration` is how long the visual turn takes, in seconds, so the sound lands with the page.
 */
export function buildPageTurn(context, { noise, heavy = false, duration = 1, start = context.currentTime }) {
  const out = context.createGain();
  out.gain.value = MASTER_VOLUME;
  out.connect(context.destination);

  const vary = 0.9 + Math.random() * 0.2; // no two turns sound identical
  const sweep = Math.min(0.55, duration * 0.55);
  const offset = Math.random() * (NOISE_SECONDS - 1);

  // 1. The sweep: noise through a band that rises as the page lifts and swings over.
  const swish = context.createBufferSource();
  swish.buffer = noise;
  const band = context.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(900 * vary, start);
  band.frequency.exponentialRampToValueAtTime(3300 * vary, start + sweep);
  const swishGain = context.createGain();
  envelope(context, swishGain, start, heavy ? 0.5 : 0.75, 0.06, sweep);
  swish.connect(band).connect(swishGain).connect(out);
  swish.start(start, offset);
  swish.stop(start + sweep + 0.2);

  // 2. A faint, airy rustle underneath.
  const rustle = context.createBufferSource();
  rustle.buffer = noise;
  const high = context.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 5200;
  const rustleGain = context.createGain();
  envelope(context, rustleGain, start + 0.02, 0.12, 0.1, sweep);
  rustle.connect(high).connect(rustleGain).connect(out);
  rustle.start(start + 0.02, offset + 0.5);
  rustle.stop(start + sweep + 0.25);

  // 3. The page settling: a very short tick.
  const landing = start + Math.max(0.15, duration * 0.8);
  const tick = context.createBufferSource();
  tick.buffer = noise;
  const tickFilter = context.createBiquadFilter();
  tickFilter.type = 'bandpass';
  tickFilter.frequency.value = 2200 * vary;
  tickFilter.Q.value = 1.2;
  const tickGain = context.createGain();
  envelope(context, tickGain, landing, heavy ? 0.3 : 0.4, 0.004, 0.06);
  tick.connect(tickFilter).connect(tickGain).connect(out);
  tick.start(landing, offset + 1);
  tick.stop(landing + 0.12);

  // 4. A cover is a board: add a soft thud as it lands.
  if (heavy) {
    const thud = context.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(95 * vary, landing);
    thud.frequency.exponentialRampToValueAtTime(42, landing + 0.2);
    const thudGain = context.createGain();
    envelope(context, thudGain, landing, 0.4, 0.006, 0.26);
    thud.connect(thudGain).connect(out);
    thud.start(landing);
    thud.stop(landing + 0.35);
  }
}

let liveContext = null;
let liveNoise = null;
let lastPlayedAt = 0;

function getLiveContext() {
  if (!liveContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    liveContext = new AudioContextClass();
    liveNoise = createNoise(liveContext);
  }
  // Browsers keep audio paused until the person has interacted; every turn starts from a click,
  // key press or touch, so resuming here is allowed.
  if (liveContext.state === 'suspended') liveContext.resume().catch(() => {});
  return liveContext;
}

export function playPageTurn({ heavy = false, duration = 1 } = {}) {
  const now = performance.now();
  // One turn can be reported by more than one source, so ignore a repeat within moments.
  if (now - lastPlayedAt < 120) return;
  lastPlayedAt = now;

  const context = getLiveContext();
  if (!context) return;
  buildPageTurn(context, { noise: liveNoise, heavy, duration });
}

export { createNoise };
