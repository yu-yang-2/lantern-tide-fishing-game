"use strict";
/* Lantern Tide sound: every noise is synthesised with WebAudio, no audio files.
   The context is created lazily on the first user gesture, as browsers require. */
window.LanternTide = window.LanternTide || {};

LanternTide.SoundEffects = (function makeSoundEffects() {
  let context = null;
  let masterGain = null;
  let muted = false;

  function ensureContext() {
    if (context) {
      if (context.state === "suspended") context.resume();
      return context;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    masterGain = context.createGain();
    masterGain.gain.value = muted ? 0 : 0.5;
    masterGain.connect(context.destination);
    return context;
  }
  function tone(freqStart, freqEnd, seconds, type, volume, delay) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + seconds);
    gain.gain.setValueAtTime(volume || 0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(masterGain);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }
  function noiseBurst(seconds, filterFreq, volume, delay) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const frames = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = volume || 0.2;
    source.connect(filter).connect(gain).connect(masterGain);
    source.start(start);
  }
  return {
    unlockAudio: function unlockAudio() { ensureContext(); },
    toggleMuted: function toggleMuted() {
      muted = !muted;
      if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: function isMuted() { return muted; },
    playCastWhoosh: function playCastWhoosh() { noiseBurst(0.35, 900, 0.16); tone(320, 90, 0.3, "sine", 0.05); },
    playSplash: function playSplash(big) {
      noiseBurst(big ? 0.5 : 0.28, big ? 500 : 750, big ? 0.3 : 0.18);
      tone(big ? 220 : 340, 80, 0.25, "sine", 0.08);
    },
    playBitePlip: function playBitePlip() { tone(880, 1320, 0.12, "sine", 0.2); tone(1320, 1760, 0.14, "sine", 0.16, 0.09); },
    playHookSet: function playHookSet() { tone(180, 520, 0.16, "triangle", 0.22); noiseBurst(0.15, 1400, 0.1); },
    playReelClick: function playReelClick() { noiseBurst(0.03, 2600, 0.07); },
    playLineStrain: function playLineStrain() { tone(1200, 1500, 0.08, "sawtooth", 0.03); },
    playEscape: function playEscape() { tone(520, 160, 0.45, "triangle", 0.16); noiseBurst(0.3, 600, 0.12, 0.05); },
    playCatchChime: function playCatchChime(rarity) {
      const base = 523 + rarity * 40;
      [0, 4, 7, 12].forEach((step, i) => {
        tone(base * Math.pow(2, step / 12), base * Math.pow(2, step / 12), 0.35, "triangle", 0.18, i * 0.09);
      });
      if (rarity >= 4) tone(base * 2, base * 2, 0.6, "sine", 0.14, 0.4);
    },
    playCoin: function playCoin() { tone(1568, 1568, 0.09, "square", 0.06); tone(2093, 2093, 0.16, "square", 0.06, 0.07); },
    playBuy: function playBuy() { tone(659, 659, 0.1, "triangle", 0.16); tone(988, 988, 0.2, "triangle", 0.16, 0.09); },
    playDenied: function playDenied() { tone(220, 185, 0.18, "square", 0.07); },
    playQuestDone: function playQuestDone() {
      [523, 659, 784].forEach((f, i) => tone(f, f, 0.28, "triangle", 0.16, i * 0.1));
    },
    playUiTap: function playUiTap() { tone(740, 620, 0.06, "sine", 0.08); }
  };
})();
