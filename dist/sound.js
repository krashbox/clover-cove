// Clover Cove · "Two cups on the sill". All instruments and ambience are synthesized locally.
(() => {
  'use strict';
  let ctx, master, stream, current, room = 'cove', enabled = false, away = false;
  let wood, felt, noise, timer, sleepTimer, beatAt, birdAt, dropAt;
  let phrase = 0, note = 0, rightFoot = false;
  const last = Object.create(null);
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const active = () => enabled && !document.hidden && !away;
  const bus = (volume, destination) => {
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(destination);
    return gain;
  };
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.ratio.value = 4;
    limiter.knee.value = 6;
    limiter.connect(ctx.destination);
    master = bus(0, limiter);
    const wave = harmonics => ctx.createPeriodicWave(
      new Float32Array(harmonics.length), new Float32Array(harmonics)
    );
    wood = wave([0, 1, .36, .15, .08, .04, .024, .01]);
    felt = wave([0, 1, .14, .055, .018]);
    // Two independent channels of softly rippling water. A short cycle keeps memory low.
    noise = ctx.createBuffer(2, Math.round(ctx.sampleRate * 3.8), ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = noise.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = random(-1, 1) * (.83 + .17 * Math.sin(i * Math.PI * 4 / samples.length + channel));
      }
    }
    const water = ctx.createBufferSource();
    water.buffer = noise;
    water.loop = true;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 170;
    stream = ctx.createBiquadFilter();
    stream.type = 'lowpass';
    stream.frequency.value = 580;
    current = bus(0, master);
    water.connect(high);
    high.connect(stream);
    stream.connect(current);
    water.start();
    return true;
  }

  function tone(at, from, to, length, volume, timbre, attack = .008, pan = 0) {
    const osc = ctx.createOscillator();
    if (timbre) osc.setPeriodicWave(timbre);
    osc.frequency.setValueAtTime(from, at);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + length * .74);
    let output = master;
    if (pan && ctx.createStereoPanner) {
      output = ctx.createStereoPanner();
      output.pan.value = pan;
      output.connect(master);
    }
    const envelope = bus(0, output);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + attack);
    envelope.gain.exponentialRampToValueAtTime(.00005, at + length);
    osc.connect(envelope);
    osc.start(at);
    osc.stop(at + length + .01);
  }
  // A brighter string transient dies away before the mellow body of each note.
  function pluck(midi, at, volume, length, pan = 0) {
    const f = hz(midi) * random(.999, 1.001);
    tone(at, f * 1.001, f, length, volume, room === 'home' ? felt : wood, .007, pan);
    tone(at, f * 2.014, f * 2.002, length * .31, volume * .21, felt, .004, pan);
  }

  // Each line is a two-bar phrase in 6/8. The three locations share a melody.
  // Tuples give the eighth-note offset and pitch. Leave space for birds and gestures.
  const score = [
    [[0,50],[1,57],[2,66],[4,69],[5,71],[7,69],[9,66]],
    [[0,43],[1,54],[2,59],[4,62],[7,64],[8,66],[10,62]],
    [[0,47],[2,54],[3,62],[5,66],[7,69],[9,71],[10,73]],
    [[0,45],[1,52],[3,61],[4,69],[7,64]],
    [[0,43],[1,50],[2,59],[4,66],[6,71],[8,74],[9,73],[10,71]],
    [[0,42],[2,57],[3,62],[4,69],[6,66],[10,64]],
    [[0,40],[1,47],[2,55],[4,64],[5,66],[6,45],[8,61],[9,69]],
    [[0,50],[1,57],[2,62],[3,66],[5,64],[6,62]]
  ];
  function tick() {
    if (!active() || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const bar = score[phrase % score.length];
    const unit = room === 'home' ? .348 : room === 'springs' ? .385 : .307;
    const expected = beatAt + bar[note][0] * unit;
    if (expected < now - .18) beatAt += now + .02 - expected;
    while (note < bar.length && beatAt + bar[note][0] * unit < now + .2) {
      const [offset, key] = bar[note++];
      const at = Math.max(now, beatAt + offset * unit + random(0, .013));
      const pitch = room === 'home' && key > 62 && phrase % 2 === 0 ? key - 12 : key;
      const intensity = (key < 54 ? .071 : .058) * random(.86, 1);
      pluck(pitch, at, intensity, key < 54 ? 2.5 : 1.65, key < 59 ? -.18 : .16);
      if (room === 'springs' && key >= 69) {
        tone(at + .24, hz(key + 12), hz(key + 12), 1.9, .012, null, .04, -.3);
      }
    }
    if (note === bar.length) {
      phrase++;
      beatAt += unit * (12 + (phrase % 8 === 0 ? 18 : phrase % 4 === 0 ? 6 : 0));
      note = 0;
    }
    if (room === 'home') return;
    if (room === 'beach') {
      const swell = (.5 + .5 * Math.sin(1.29 * now + .38 * Math.sin(.49 * now))) ** 2;
      stream.frequency.setTargetAtTime(640 + 990 * swell, now, .26);
      current.gain.setTargetAtTime(.12 + .129 * swell, now, .42);
      return;
    }
    if (now >= birdAt) {
      const f = random(1600, 2200), pan = random(-.78, .78);
      tone(now, f, f * 1.42, .17, .018, null, .035, pan);
      tone(now + .18, f * 1.28, f * .93, .21, .014, null, .036, pan);
      if (Math.random() > .5) tone(now + .47, f * .94, f * 1.26, .14, .012, null, .018, pan);
      birdAt = now + random(12, 28);
    }
    if (now >= dropAt) {
      const f = random(440, 740);
      tone(now, f * .6, f * 1.9, .14, .023, null, .014, random(-.6, .6));
      dropAt = now + (room === 'springs' ? random(.6, 2.1) : random(3.5, 7.5));
    }
  }

  function play(name) {
    if (!active() || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - last[name] < (name === 'step' ? .16 : name === 'talk' ? .105 : .05)) return;
    last[name] = now;
    const notes = (keys, spacing = .104, strength = .12, length = .8) => {
      keys.forEach((key, i) => pluck(key, now + i * spacing, strength, length));
    };
    switch (name) {
      case 'low': notes([60],.08,.115,.7); break;
      case 'mid': notes([67],.08,.115,.7); break;
      case 'high': notes([72],.08,.115,.7); break;
      case 'tap': tone(now, 650, 410, .105, .078, felt); break;
      case 'step': {
        rightFoot = !rightFoot;
        const root = (room === 'home' ? 210 : 155) * random(.96, 1.04);
        tone(now, root, root * .51, .107, .05, wood, .009, rightFoot ? .1 : -.1);
        break;
      }
      case 'talk': {
        const pitch = random(355, 480);
        tone(now, pitch, pitch * 1.23, .113, .059, felt, .016);
        tone(now + .106, pitch * 1.2, pitch * .91, .119, .047, felt, .014);
        break;
      }
      case 'collect': notes([74, 81], .08, .107, .59); break;
      case 'craft':
        notes([54, 57, 62], .115, .135, .215);
        [74, 78, 81].forEach((key, i) => pluck(key, now + .36 + i * .052, .098, 1));
        break;
      case 'gift': notes([66, 69, 74, 78, 81], .086, .096, .92); break;
      case 'heart': notes([71, 74, 78], .126, .105, 1.1); break;
      case 'open': notes([62, 69], .072, .084, .44); break;
      case 'close': notes([69, 62], .065, .071, .35); break;
      case 'place': tone(now, 245, 104, .18, .119, wood); notes([62, 74], .097, .07, .37); break;
      case 'complete':
        notes([62, 66, 69, 74, 76, 78], .135, .112, 1.07);
        [50, 57, 74, 81].forEach(key => pluck(key, now + 1, .083, 1.88));
        break;
      case 'jump': tone(now, 243, 719, .238, .085, felt, .012); break;
      case 'water':
        [337, 541, 439].forEach((f, i) => tone(now + i * .078, f, f * 2.3, .155, .077, null, .017));
        break;
    }
  }

  function setRoom(next) {
    if (!['home', 'cove', 'springs', 'beach'].includes(next)) return;
    room = next;
    if (!ctx) return;
    const now = ctx.currentTime;
    stream.frequency.setTargetAtTime(room === 'springs' ? 970 : 580, now, .32);
    current.gain.setTargetAtTime(room === 'home' ? 0 : room === 'springs' ? .19 : .115, now, .32);
    birdAt = now + random(4, 9);
    dropAt = now + random(.7, 3.1);
    note = 0;
    phrase = room === 'home' ? 4 : room === 'springs' ? 1 : 0;
    beatAt = now + .25;
  }
  function sync() {
    if (!ctx) return;
    clearInterval(timer);
    clearTimeout(sleepTimer);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(active() ? .83 : 0, now, .019);
    if (active()) {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      timer = setInterval(tick, 85);
    } else {
      const pause = () => {
        if (!active() && ctx.state !== 'suspended') ctx.suspend().catch(() => {});
      };
      if (away || document.hidden) pause();
      else sleepTimer = setTimeout(pause, 120);
    }
  }
  function set(on) {
    enabled = !!on;
    if (enabled && !ctx) {
      try {
        if (!init()) { enabled = false; return false; }
        setRoom(room);
      } catch {
        if (ctx) ctx.close().catch(() => {});
        ctx = null;
        enabled = false;
        return false;
      }
    }
    sync();
    return enabled;
  }
  function unlock() {
    if (ctx && active() && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
  window.addEventListener('keydown', unlock, true);
  window.CoveSound = { set, room: setRoom, play };
})();
