import {assetURL} from './assets.js';
// The existing trio take has 64 quarter notes at 108 BPM. Trim the encoder
// tail at that exact boundary so that paint and sound share a single clock.
export const BOOGIE_BPM = 108;
const phrase = 64 * 60 / BOOGIE_BPM;
const scale = [0, 2, 4, 7, 9, 12, 14, 16];
const gains = [0, .72, .70, .70];
const validRate = rate => rate === .75 || rate === 1 || rate === 1.25;
const validNote = (hue, pitch) => [1,2,3].includes(hue) && Number.isFinite(pitch);
const pitchIndex = pitch => ((Math.round(pitch) % scale.length) + scale.length) % scale.length;
const tau = Math.PI * 2;

// Short one-shots. Render each material once, in memory, not per animation
// frame. Relative string lengths and different releases distinguish the shapes
// even on small speakers. Each pitched sound starts from D.
export function makeTimbre(ctx, hue) {
  const hz = 24000;
  const length = Math.round(hz * [0, .88, 1.18, .38][hue]);
  const buffer = ctx.createBuffer(1, length, hz);
  const a = buffer.getChannelData(0);
  let seed = 193, previous = 0, body = 0;
  for (let i = 0; i < length; i++) {
    const t = i / hz;
    const random = ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 2147483648) - 1;
    const bright = random - previous;
    previous = random;
    body += .16 * (random - body);
    const decay = k => Math.exp(-t * k);
    const wave = f => Math.sin(tau * t * f);
    if (hue === 1) {
      // A pluck sharpens the attack before settling into the wooden body.
      const f = 73.416 + 2.7 * decay(64);
      a[i] = .34 * wave(f) * decay(5.4) + .21 * wave(2*f) * decay(7.6)
        + .15 * wave(3*f) * decay(10) + .08 * wave(4.01*f) * decay(16)
        + (.56*body + .06*bright) * decay(76);
    } else if (hue === 2) {
      // Paired strings, inharmonic upper partials, short hammer noise.
      a[i] = .15 * (wave(293.66) + wave(294.36)) * decay(4.5)
        + .13 * wave(587.9) * decay(6.6) + .085 * wave(883) * decay(8.7)
        + .06 * wave(1476) * decay(15) + .05 * wave(2069) * decay(29)
        + .30 * body * decay(125);
    } else {
      // Wire brushes on the head and a quieter trailing sweep.
      a[i] = (.115*bright + .30*random) * (decay(19) + .26*Math.exp(-780*(t-.11)**2))
        + .19 * wave(206 + 72*decay(68)) * decay(32);
    }
    a[i] *= Math.min(1, t/.002, (length-i)/320);
  }
  return buffer;
}

export function makeBoogieAudio() {
  let ctx, output, bed, source, instruments, recorded;
  let active = false, paused = false, muted = false, hidden = false;
  let focused = false, lids = 0;
  let seconds = 0, speed = 1, stamp = null, simulated = null;
  const voices = new Set(), previews = new Set();
  const canPlay = () => ctx?.state === 'running' && !muted && !hidden;
  const audible = () => canPlay() && !paused && active;

  function prepareInstruments() {
    if (!instruments) instruments = [null, ...[1,2,3].map(h => makeTimbre(ctx,h))];
    if (recorded) { instruments[1] = recorded[0]; instruments[2] = recorded[1]; recorded = null; }
  }

  function connect(context, master) {
    ctx = context;
    output = master;
    // A missing file should not take away the playable instruments.
    fetch(assetURL('boogie.mp3'))
      .then(response => response.arrayBuffer())
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => {
        bed = buffer;
        advance();
        startBed();
      }).catch(() => {});
    // A plucked double bass and a grand piano, both on D. The strings that
    // makeTimbre invents play until these have arrived, or if they never do.
    fetch(assetURL('s-band.mp3'))
      .then(response => { if (response.ok === false) throw new Error('s-band'); return response.arrayBuffer(); })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(reel => {
        if (!(reel.duration > 2.2)) return;
        recorded = [[0, 1], [1.1, 1.25]].map(([at, length]) => {
          const rate = reel.sampleRate, clip = ctx.createBuffer(1, Math.round(length * rate), rate);
          clip.getChannelData(0).set(reel.getChannelData(0).subarray(Math.round(at * rate), Math.round((at + length) * rate)));
          return clip;
        });
      }).catch(() => {});
  }

  // Give the call and response room above the trio. A short attack clears
  // space for the first note, while the return to the street takes longer.
  function mixBed() {
    if (!source) return;
    const target = (.52 - .34 * lids) * (focused ? .5 : 1);
    if (source.target === target) return;
    const decay = target > source.target ? .12 : .045;
    source.level.gain.setTargetAtTime(target, ctx.currentTime, decay);
    source.target = target;
  }

  function boogieFocus(value) {
    focused = !!value;
    mixBed();
  }

  function startBed() {
    if (!audible() || !bed || source) return;
    const loop = Math.min(phrase, bed.duration);
    const player = ctx.createBufferSource();
    const level = ctx.createGain();
    level.gain.value = 0;
    player.buffer = bed;
    player.loop = true;
    player.loopEnd = loop;
    player.playbackRate.value = speed;
    player.connect(level);
    level.connect(output);
    player.onended = () => level.disconnect();
    source = {player, level};
    mixBed();
    player.start(ctx.currentTime, seconds % loop);
  }

  function release(group) {
    for (const voice of group) {
      voice.level.gain.setTargetAtTime(0, ctx.currentTime, .006);
      voice.player.stop(voice.at > ctx.currentTime ? ctx.currentTime : ctx.currentTime + .036);
    }
    group.clear();
  }

  // A replay cancels only unheard cues. Let the last key decay naturally,
  // even when an immediate player strike and a replay share one audio frame.
  function cancelBlocks() {
    for (const voice of voices) {
      if (voice.at <= ctx.currentTime) continue;
      voice.player.stop(ctx.currentTime);
      voices.delete(voice);
    }
  }

  function silence() {
    if (source) {
      source.level.gain.setTargetAtTime(0, ctx.currentTime, .007);
      source.player.stop(ctx.currentTime + .044);
      source = null;
    }
    release(voices);
  }

  // Never read HTMLAudioElement.currentTime as a clock. It wraps every loop,
  // and a browser can quantize it more coarsely than a swung subdivision.
  function advance(t) {
    const now = ctx?.currentTime;
    if (audible()) {
      if (stamp !== null) seconds += Math.max(0, now - stamp) * speed;
      stamp = now;
    } else {
      // Mobile audio can be interrupted without a visibility change. Discard
      // old scheduled notes before falling back to simulated time.
      if (source || voices.size) silence();
      stamp = null;
      if (active && !paused && !hidden && simulated !== null && Number.isFinite(t)) {
        seconds += Math.max(0, t - simulated) * speed;
      }
    }
    if (Number.isFinite(t)) simulated = t;
  }

  function boogieTime(sceneTime) {
    active = true;
    if (audible()) prepareInstruments();
    advance(sceneTime);
    startBed();
    return seconds;
  }

  function resetBoogie() {
    silence();
    active = paused = focused = false;
    lids = 0;
    stamp = simulated = null;
    seconds = 0;
    speed = 1;
  }

  function state(nextPaused, nextMute, nextHidden) {
    if (paused === nextPaused && muted === nextMute && hidden === nextHidden) return;
    advance();
    if (paused !== nextPaused || hidden !== nextHidden) simulated = null;
    paused = nextPaused;
    muted = nextMute;
    hidden = nextHidden;
    if (muted || hidden) release(previews);
    if (audible()) {
      advance();
      startBed();
    } else silence();
  }

  // The controls simulate a turntable. The player's notes transpose with the
  // backing as its speed changes, so intervals between the two are preserved.
  function tempo(rate) {
    if (!validRate(rate) || rate === speed) return;
    advance();
    speed = rate;
    if (source) source.player.playbackRate.setValueAtTime(rate, ctx.currentTime);
    // Keep scheduled notes on the same subdivision after a tempo change.
    for (const voice of [...voices]) {
      if (voice.at <= ctx.currentTime) continue;
      voice.player.stop(ctx.currentTime);
      voices.delete(voice);
      schedule(voice.hue, voice.index, voice.when, voice.strength);
    }
  }

  function schedule(hue, index, when, strength) {
    const at = ctx.currentTime + Math.max(0, (when - seconds)/speed);
    playVoice(voices, {hue, index, at, when, strength}, speed);
  }

  function playVoice(group, note, rate) {
    const {hue, index, at, strength} = note;
    const player = ctx.createBufferSource();
    const level = ctx.createGain();
    const voice = {player, level, ...note};
    player.buffer = instruments[hue];
    player.playbackRate.value = rate * 2**(scale[index] / (hue === 3 ? 32 : 12));
    level.gain.value = strength * gains[hue];
    player.connect(level);
    level.connect(output);
    group.add(voice);
    player.onended = () => {
      level.disconnect();
      group.delete(voice);
    };
    player.start(at);
  }
  function playBlock(hue, pitch = 0, delaySeconds = 0, strength = 1) {
    if (!audible() || !instruments || !validNote(hue, pitch)
      || !Number.isFinite(delaySeconds) || !(strength > 0) || voices.size >= 24) return;
    advance();
    schedule(hue, pitchIndex(pitch), seconds + Math.max(0, delaySeconds) * speed, Math.min(1.25, strength));
  }

  // The sketchbook can open in any world, even with the street paused.
  // Reading a print must never start the backing or move the game clock.
  function previewBlock(hue, pitch = 0, rate = 1) {
    if (!canPlay() || !validNote(hue, pitch) || !validRate(rate) || previews.size >= 24) return;
    prepareInstruments();
    playVoice(previews, {hue, index:pitchIndex(pitch), at:ctx.currentTime, strength:1}, rate);
  }

  return {
    connect, boogieTime, resetBoogie, tempo, playBlock, cancelBlocks, boogieFocus,
    previewBlock, stopPreview: () => release(previews),
    boogiePause: value => state(!!value, muted, hidden),
    mute: value => state(paused, !!value, hidden),
    hide: value => state(paused, muted, !!value),
    update(world, eyes) {
      if (world !== 4) {
        if (active) resetBoogie();
        return;
      }
      // The visual eye animation eases towards zero without reaching it.
      // Quantize only the mix target and let AudioParam smooth the steps.
      lids = Math.round(Math.max(0, Math.min(1, Number(eyes) || 0)) * 16) / 16;
      mixBed();
    }
  };
}
