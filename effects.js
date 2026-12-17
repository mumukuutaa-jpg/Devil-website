/* Optional local sound effects and mouse/touch/keyboard controls for the CSS 3D object. */
(() => {
  'use strict';

  const soundButton = document.getElementById('sound');
  const soundNotice = document.querySelector('.sound-notice');
  const scene = document.getElementById('scene3d');
  const world = document.getElementById('sceneWorld');
  const resetButton = document.getElementById('sceneReset');
  if (!soundButton || !scene || !world) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audio = null;
  let master = null;
  let soundEnabled = false;
  let noticeTimer;
  let lastHover = 0;

  function showNotice(message) {
    window.clearTimeout(noticeTimer);
    soundNotice.textContent = message;
    soundNotice.classList.add('visible');
    noticeTimer = window.setTimeout(() => soundNotice.classList.remove('visible'), 1400);
  }

  async function enableAudio() {
    if (!AudioContextClass) throw new Error('Web Audio is not supported');
    if (!audio) {
      audio = new AudioContextClass();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
    }
    if (audio.state !== 'running') await audio.resume();
  }

  function tone(startHz, endHz, duration, volume, delay = 0, type = 'sine') {
    if (!soundEnabled || !audio || !master) return;
    const start = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration + .015);
  }

  function playSound(kind) {
    if (!soundEnabled || !audio) return;
    if (kind === 'enable') {
      tone(392, 392, .11, .045, 0, 'triangle');
      tone(523, 523, .12, .04, .065, 'triangle');
      tone(659, 659, .15, .035, .13, 'triangle');
    } else if (kind === 'rotate') {
      tone(300, 430, .075, .025, 0, 'sine');
      tone(610, 470, .05, .012, .025, 'triangle');
    } else if (kind === 'hover') {
      tone(740, 700, .035, .008, 0, 'sine');
    } else {
      tone(470, 285, .065, .025, 0, 'triangle');
      tone(880, 690, .045, .009, .01, 'sine');
    }
  }

  soundButton.addEventListener('click', async () => {
    try {
      if (!soundEnabled) await enableAudio();
      soundEnabled = !soundEnabled;
      const now = audio.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(soundEnabled ? .18 : 0, now, .018);
      soundButton.setAttribute('aria-pressed', String(soundEnabled));
      soundButton.setAttribute('aria-label', soundEnabled ? 'Disable sound effects' : 'Enable sound effects');
      soundButton.title = soundEnabled ? 'Disable sound effects' : 'Enable sound effects';
      showNotice(soundEnabled ? 'Sound effects enabled' : 'Sound effects muted');
      if (soundEnabled) playSound('enable');
    } catch {
      soundEnabled = false;
      soundButton.setAttribute('aria-pressed', 'false');
      showNotice('Sound is not available in this browser');
    }
  });

  document.querySelectorAll('a, button, summary').forEach(element => {
    if (element === soundButton) return;
    element.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastHover < 140) return;
      lastHover = now;
      playSound('hover');
    });
    element.addEventListener('click', () => playSound('tap'));
  });

  let viewX = -11;
  let viewY = -14;
  let pointer = null;
  const clamp = (number, low, high) => Math.max(low, Math.min(high, number));

  function renderView(x = viewX, y = viewY) {
    world.style.setProperty('--scene-x', `${x.toFixed(1)}deg`);
    world.style.setProperty('--scene-y', `${y.toFixed(1)}deg`);
  }

  scene.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      baseX: viewX,
      baseY: viewY,
      moved: false
    };
    scene.classList.add('is-dragging');
    try { scene.setPointerCapture(event.pointerId); } catch { /* capture is optional */ }
  });

  scene.addEventListener('pointermove', event => {
    if (pointer && event.pointerId === pointer.id) {
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (Math.abs(event.clientX - pointer.startX) + Math.abs(event.clientY - pointer.startY) > 3) pointer.moved = true;
      viewY = clamp(pointer.baseY + dx * .42, -78, 78);
      viewX = clamp(pointer.baseX - dy * .34, -38, 38);
      renderView();
      return;
    }
    if (event.pointerType !== 'mouse') return;
    const rect = scene.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - .5;
    const ny = (event.clientY - rect.top) / rect.height - .5;
    renderView(viewX - ny * 7, viewY + nx * 9);
  });

  function finishDrag(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const moved = pointer.moved;
    pointer = null;
    scene.classList.remove('is-dragging');
    renderView();
    if (moved) playSound('rotate');
  }
  scene.addEventListener('pointerup', finishDrag);
  scene.addEventListener('pointercancel', finishDrag);
  scene.addEventListener('lostpointercapture', finishDrag);
  scene.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !pointer) renderView();
  });

  scene.addEventListener('keydown', event => {
    const step = event.shiftKey ? 18 : 9;
    if (event.key === 'ArrowLeft') viewY -= step;
    else if (event.key === 'ArrowRight') viewY += step;
    else if (event.key === 'ArrowUp') viewX = clamp(viewX - step, -38, 38);
    else if (event.key === 'ArrowDown') viewX = clamp(viewX + step, -38, 38);
    else return;
    event.preventDefault();
    viewY = clamp(viewY, -78, 78);
    renderView();
    playSound('rotate');
  });

  resetButton?.addEventListener('click', () => {
    viewX = -11;
    viewY = -14;
    renderView();
    playSound('rotate');
  });
})();
