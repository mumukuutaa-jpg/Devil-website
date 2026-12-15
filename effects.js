/* All sound is generated locally. No music files, trackers, libraries or autoplay. */
(() => {
  'use strict';

  const hero = document.querySelector('.hero');
  const sound = document.getElementById('sound');
  const notice = document.querySelector('.sound-notice');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const worlds = [...hero.querySelectorAll('.world')];
  const track = hero.querySelector('.scene-track');
  const selectors = [...track.querySelectorAll('button')];
  let active = 0;

  // Short synth tones and filtered noise for clicks, blocks and world transitions.
  const Audio = window.AudioContext || window.webkitAudioContext;
  let audio, master, noiseBuffer, toastTimer;
  let enabled = false;
  function startAudio() {
    if (!audio) {
      audio = new Audio();
      master = audio.createGain();
      master.gain.value = .32;
      master.connect(audio.destination);
      noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (audio.state !== 'running') return audio.resume();
  }
  function envelope(peak, duration, start, attack = .004) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    gain.connect(master);
    return gain;
  }
  function tone(from, to, duration, volume, delay = 0, type = 'sine') {
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    osc.connect(envelope(volume, duration, t));
    osc.start(t);
    osc.stop(t + duration + .01);
  }
  function air(from, to, duration, volume, attack = .01) {
    const t = audio.currentTime;
    const noise = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .8;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + duration);
    noise.buffer = noiseBuffer;
    noise.connect(filter).connect(envelope(volume, duration, t, attack));
    noise.start(t);
    noise.stop(t + duration);
  }
  function play(effect) {
    if (!enabled || !audio) return;
    if (effect === 'world') {
      air(2900, 140, .7, .4, .11);
      tone(152, 44, .6, .35, .04);
      tone([330, 494, 660][active], [220, 330, 440][active], .5, .07, .1);
    } else if (effect === 'on') {
      [330, 494, 660].forEach((note, i) => tone(note, note, .25, .19, i * .058, 'triangle'));
      air(680, 1700, .26, .19);
    } else if (effect === 'download') {
      [392, 523, 659, 784].forEach((note, i) => tone(note, note * 1.005, .32, .16, i * .07, 'triangle'));
      air(400, 2400, .45, .22, .02);
    } else if (effect === 'tap') {
      air(1250, 340, .11, .31);
      tone(390, 135, .13, .26, 0, 'triangle');
      tone(790, 590, .08, .06, .017);
    } else {
      tone(830, 680, .052, .07);
      air(1850, 900, .048, .13, .002);
    }
  }
  function showNotice(text) {
    clearTimeout(toastTimer);
    notice.textContent = text;
    notice.classList.add('visible');
    toastTimer = setTimeout(() => notice.classList.remove('visible'), 1350);
  }
  sound.addEventListener('click', async () => {
    try {
      if (!enabled) await startAudio();
      enabled = !enabled;
      const now = audio.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(enabled ? .32 : 0, now, .012);
      sound.setAttribute('aria-pressed', String(enabled));
      sound.title = enabled ? 'Turn sound off' : 'Turn sound on';
      showNotice(enabled ? 'Sound on' : 'Sound off');
      if (enabled) play('on');
    } catch {
      enabled = false;
      showNotice('Sound unavailable in this browser');
    }
  });
  let lastHover = 0;
  document.querySelectorAll('a, button, summary').forEach(el => {
    if (el === sound) return;
    el.addEventListener('pointerenter', e => {
      const now = performance.now();
      if (e.pointerType !== 'mouse' || now - lastHover < 85) return;
      lastHover = now;
      play('hover');
    });
    if (el.matches('[data-build]')) el.addEventListener('click', () => play('download'));
    else if (!el.closest('.world-controls')) el.addEventListener('click', () => play('tap'));
  });

  // Scene changes are entirely manual: no timed changes while the player reads.
  function changeScene(n) {
    const index = (n + worlds.length) % worlds.length;
    if (active === index) return;
    active = index;
    worlds.forEach((world, i) => {
      world.classList.toggle('current', i === active);
      selectors[i].setAttribute('aria-pressed', String(i === active));
    });
    hero.dataset.world = worlds[active].dataset.scene;
    track.style.setProperty('--active', `${active * 100}%`);
    hero.querySelector('.scene-count').textContent = String(active + 1).padStart(2, '0');
    const name = selectors[active].getAttribute('aria-label');
    document.getElementById('world-status').textContent = `${name}, scene ${active + 1} of ${worlds.length}`;
    play('world');
    if (motion.matches) draw(0);
  }
  hero.querySelector('.prev-world').addEventListener('click', () => changeScene(active - 1));
  hero.querySelector('.next-world').addEventListener('click', () => changeScene(active + 1));
  selectors.forEach((button, i) => button.addEventListener('click', () => changeScene(i)));
  document.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || document.body.classList.contains('menu-open')) return;
    if (!hero.contains(e.target) && e.target !== document.body) return;
    if (hero.getBoundingClientRect().bottom < innerHeight / 2) return;
    e.preventDefault();
    changeScene(active + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  let swipe;
  hero.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('a, button')) return;
    swipe = { x: e.clientX, y: e.clientY };
  });
  hero.addEventListener('pointercancel', () => { swipe = null; });
  hero.addEventListener('pointerup', e => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    if (Math.abs(dx) > 47 && Math.abs(dx) > Math.abs(dy) * 1.7) changeScene(active + (dx < 0 ? 1 : -1));
    swipe = null;
  });

  // Independent 3D blocks in front of the Nether vista.
  const stones = hero.querySelector('.stones');
  for (let i = 0; i < 4; i++) {
    const floating = document.createElement('div');
    const cube = document.createElement('div');
    floating.className = 'floater';
    cube.className = 'cube';
    for (let face = 0; face < 6; face++) cube.append(document.createElement('i'));
    floating.append(cube);
    stones.append(floating);
  }

  // The cursor eases toward a target instead of moving the layers in sudden steps.
  const artwork = hero.querySelector('.artwork');
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || motion.matches) return;
    const r = hero.getBoundingClientRect();
    targetX = (2 * (e.clientX - r.left) / r.width - 1) * Math.min(r.width * .005, 8);
    targetY = (2 * (e.clientY - r.top) / r.height - 1) * 4.5;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { targetX = targetY = 0; });

  // Bake the glow once. Drawing reused sprites is cheap, including on mobile.
  function glow(rgb, core) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const brush = sprite.getContext('2d');
    const halo = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    halo.addColorStop(0, `rgba(${rgb},1)`);
    halo.addColorStop(.12, `rgba(${rgb},.8)`);
    halo.addColorStop(.35, `rgba(${rgb},.23)`);
    halo.addColorStop(.65, `rgba(${rgb},.055)`);
    halo.addColorStop(1, `rgba(${rgb},0)`);
    brush.fillStyle = halo;
    brush.fillRect(0, 0, 64, 64);
    brush.translate(32, 32);
    brush.rotate(.46);
    brush.fillStyle = core;
    brush.fillRect(-4, -5, 8, 10);
    return sprite;
  }
  const palette = [
    [glow('255,23,10', '#ff693d'), glow('255,67,11', '#ffd289')],
    [glow('170,43,255', '#d698ff'), glow('237,107,255', '#f9d2ff')],
    [glow('251,152,18', '#ffd177'), glow('255,225,61', '#fff2a5')]
  ];
  let width = 0, height = 0, particles = [];
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // Limit the transparent particle layer to ~1.6 MP on high-DPI displays.
    const dpi = Math.min(1.7, devicePixelRatio || 1, Math.sqrt(1600000 / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    const count = Math.floor(Math.min(190, Math.max(46, width * height / 8250)));
    particles = Array.from({ length: count }, () => ({
      u: Math.random(), v: Math.random(), phase: Math.random() * 6.28,
      depth: Math.random() ** 2, speed: .6 + .9 * Math.random(),
      tint: Math.random() < .3 ? 1 : 0
    }));
    draw(0);
  }
  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const rate = p.speed * (1 + p.depth);
      p.phase += dt * rate;
      p.v -= dt * (8 + 9 * rate) / height;
      p.u += dt * (3 + 4 * rate + Math.cos(p.phase * 1.1) * 9) / width;
      if (p.u > 1.01) p.u = -.01;
      if (p.v < 0) { p.u = Math.random(); p.v = 1; }
      const hot = width > 740 && p.u < .48 ? .44 : 1;
      const fade = Math.max(0, Math.min(1, (p.v - .08) * 6, (.98 - p.v) * 9));
      const flicker = .57 + .39 * Math.sin(2 * p.phase);
      const size = (6 + p.depth * 19) * (width < 740 ? .82 : 1);
      ctx.globalAlpha = hot * fade * flicker;
      ctx.drawImage(palette[active][p.tint],
        p.u * width + x * p.depth * 2 - size / 2,
        p.v * height + y * p.depth * 2 - size / 2, size, size);
    }
  }

  // Pause the frame loop out of view, in hidden tabs, and for reduced motion.
  let frame, last = 0, elapsed = 0, visible = true;
  function animate(time) {
    const dt = Math.min(.05, Math.max(0, time - last) / 1000);
    last = time;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > .03) {
      const ease = 1 - Math.exp(-dt * 6);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      artwork.style.setProperty('--x', `${x.toFixed(2)}px`);
      artwork.style.setProperty('--y', `${y.toFixed(2)}px`);
    }
    // The slow sparks need fewer redraws than the cursor and 3D layers.
    elapsed += dt;
    if (elapsed >= .032) {
      draw(elapsed);
      elapsed = 0;
    }
    frame = requestAnimationFrame(animate);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    if (motion.matches) {
      x = y = targetX = targetY = 0;
      artwork.style.removeProperty('--x');
      artwork.style.removeProperty('--y');
      draw(0);
    } else if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
