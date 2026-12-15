/* All sound is generated locally. No music files, trackers, libraries or autoplay. */
(() => {
  'use strict';

  const sound = document.getElementById('sound');
  const notice = document.querySelector('.sound-notice');
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let audio, master, enabled = false, toastTimer, lastHover = 0;

  function start() {
    if (!audio) {
      audio = new Ctx();
      master = audio.createGain();
      master.gain.value = .32;
      master.connect(audio.destination);
    }
    if (audio.state !== 'running') return audio.resume();
  }
  function env(peak, duration, start) {
    const g = audio.createGain();
    g.gain.setValueAtTime(.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + .004);
    g.gain.exponentialRampToValueAtTime(.0001, start + duration);
    g.connect(master);
    return g;
  }
  function tone(from, to, duration, volume, delay = 0, type = 'sine') {
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    osc.connect(env(volume, duration, t));
    osc.start(t);
    osc.stop(t + duration + .01);
  }
  function play(effect) {
    if (!enabled || !audio) return;
    if (effect === 'download') {
      [392, 523, 659, 784].forEach((n, i) => tone(n, n * 1.005, .32, .16, i * .07, 'triangle'));
    } else if (effect === 'on') {
      [330, 494, 660].forEach((n, i) => tone(n, n, .25, .19, i * .058, 'triangle'));
    } else if (effect === 'tap') {
      tone(390, 135, .13, .22, 0, 'triangle');
    } else {
      tone(830, 680, .05, .05);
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
      if (!enabled) await start();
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
  document.querySelectorAll('a, button, summary').forEach(el => {
    if (el === sound) return;
    el.addEventListener('pointerenter', e => {
      const now = performance.now();
      if (e.pointerType !== 'mouse' || now - lastHover < 85) return;
      lastHover = now;
      play('hover');
    });
    if (el.matches('[data-build]')) el.addEventListener('click', () => play('download'));
    else el.addEventListener('click', () => play('tap'));
  });
})();
