/* 星願公主 — WebAudio 音樂盒 BGM 與音效
   不使用外部音檔，全部即時合成。 */

const AudioEngine = (() => {
  let ctx = null;
  let master = null;
  let bgmBus = null;
  let sfxBus = null;
  let bgmTimer = null;
  let nextNoteTime = 0;
  let step = 0;
  let unlocked = false;
  let settings = { bgm: true, sfx: true };

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // 32-step gentle music-box loop in A minor / C major.
  const MELODY = [
    76, 79, 84, 83, 79, 76, 74, 76,
    81, 79, 76, 74, 72, 74, 76, null,
    77, 81, 84, 81, 79, 77, 76, 74,
    76, 79, 74, 71, 72, 74, 76, null,
  ];
  const BASS = [48, 45, 41, 43];
  const STEP_TIME = 0.52;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    bgmBus = ctx.createGain();
    bgmBus.gain.value = settings.bgm ? 0.075 : 0;
    bgmBus.connect(master);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = settings.sfx ? 0.13 : 0;
    sfxBus.connect(master);
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (!c) return;
    if (c.state === "suspended") c.resume();
    if (!unlocked) {
      unlocked = true;
      if (settings.bgm) startBgm();
    }
  }

  function tone(freq, when, dur, gainValue, type = "sine", bus = bgmBus) {
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function schedule() {
    if (!ctx) return;
    while (nextNoteTime < ctx.currentTime + 0.22) {
      const idx = step % MELODY.length;
      const note = MELODY[idx];
      if (note) {
        tone(midi(note), nextNoteTime, 1.35, 0.055, "sine");
        tone(midi(note + 12), nextNoteTime, 0.7, 0.012, "triangle");
      }
      if (idx % 4 === 0) {
        const bass = BASS[Math.floor(idx / 8) % BASS.length];
        tone(midi(bass), nextNoteTime, 2.1, 0.032, "sine");
        tone(midi(bass + 12), nextNoteTime, 1.4, 0.008, "triangle");
      }
      nextNoteTime += STEP_TIME;
      step++;
    }
  }

  function startBgm() {
    const c = ensure();
    if (!c || bgmTimer) return;
    if (c.state === "suspended") c.resume();
    nextNoteTime = c.currentTime + 0.1;
    step = 0;
    bgmTimer = setInterval(schedule, 40);
    schedule();
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setSettings(next) {
    settings = { ...settings, ...next };
    if (bgmBus) bgmBus.gain.value = settings.bgm ? 0.075 : 0;
    if (sfxBus) sfxBus.gain.value = settings.sfx ? 0.13 : 0;
    if (settings.bgm && unlocked) startBgm();
    if (!settings.bgm) stopBgm();
  }

  function sfx(name) {
    if (!settings.sfx) return;
    const c = ensure();
    if (!c) return;
    if (c.state === "suspended") c.resume();
    const t = c.currentTime + 0.01;
    switch (name) {
      case "click":
        tone(880, t, 0.07, 0.05, "triangle", sfxBus);
        break;
      case "confirm":
        tone(660, t, 0.12, 0.05, "sine", sfxBus);
        tone(880, t + 0.07, 0.22, 0.045, "sine", sfxBus);
        break;
      case "stat":
        tone(880, t, 0.16, 0.04, "sine", sfxBus);
        tone(1108.7, t + 0.07, 0.18, 0.035, "sine", sfxBus);
        tone(1318.5, t + 0.14, 0.3, 0.03, "sine", sfxBus);
        break;
      case "event":
        tone(440, t, 0.35, 0.045, "sine", sfxBus);
        tone(329.6, t + 0.12, 0.5, 0.035, "sine", sfxBus);
        break;
      case "error":
        tone(220, t, 0.18, 0.035, "triangle", sfxBus);
        break;
      case "ending":
        [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, t + i * 0.16, 2.2, 0.04, "sine", sfxBus));
        break;
      case "pixel_study":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.07, 0.11, 0.03, "square", sfxBus));
        break;
      case "pixel_work":
        [392, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, t + i * 0.06, 0.1, 0.03, "square", sfxBus));
        break;
      case "pixel_rest":
        [440, 523.25, 659.25].forEach((f, i) => tone(f, t + i * 0.12, 0.28, 0.026, "triangle", sfxBus));
        break;
      case "pixel_social":
        [659.25, 783.99, 987.77].forEach((f, i) => tone(f, t + i * 0.08, 0.12, 0.028, "square", sfxBus));
        break;
      default:
        break;
    }
  }

  return {
    unlock,
    sfx,
    setSettings,
    getSettings: () => ({ ...settings }),
    isUnlocked: () => unlocked,
  };
})();
