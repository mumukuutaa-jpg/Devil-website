/* Page behavior. The release numbers and destinations live in config.js. */
(() => {
  'use strict';

  const settings = window.DEVIL;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.navigation');
  const links = [...navigation.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));

  function setupLinks() {
    document.getElementById('year').textContent = new Date().getFullYear();
    if (!settings) return;

    document.querySelectorAll('[data-social]').forEach(link => {
      link.href = settings[link.dataset.social];
    });

    const releases = settings.releases;
    for (const [key, build] of Object.entries(releases)) {
      const label = key === 'pc' ? 'PC' : 'Android';
      const url = (build.downloadUrl || build.url || '').trim();
      document.querySelectorAll(`[data-version="${key}"]`).forEach(el => {
        el.textContent = build.version;
      });
      document.querySelectorAll(`[data-build="${key}"]`).forEach(link => {
        link.href = url || settings.discord;
        const action = url ? 'Download' : 'Get on Discord';
        const text = link.querySelector('.get-label');
        if (text) text.textContent = action;
        link.title = url ? `Download ${label} v${build.version}` : `Get ${label} v${build.version} on Discord`;
        link.setAttribute('aria-label', `${label} ${text ? 'Version ' : 'v'}${build.version} ${action} (new tab)`);
      });
    }

    // Also keep the explanatory copy accurate when direct files are supplied.
    const directCount = Object.values(releases).filter(b => (b.downloadUrl || b.url || '').trim()).length;
    const intro = document.getElementById('release-intro');
    const instructions = document.getElementById('get-instructions');
    if (directCount === 2) {
      intro.textContent = 'Download the latest version of Devil Launcher for your device.';
      instructions.textContent = 'The download link will take you to the latest release for your platform.';
    } else if (directCount === 1) {
      const onDiscord = (releases.pc.downloadUrl || releases.pc.url || '').trim() ? 'Android' : 'PC';
      intro.textContent = `Choose your device below. The ${onDiscord} version is available through Discord.`;
      instructions.textContent = `For ${onDiscord}, join our Discord server and look for the matching release. The other version has a direct download link.`;
    }
  }
  setupLinks();

  // Mobile menu. Normal anchors still work without custom scrolling code.
  function menu(open) {
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menu(open);
    if (open && menuButton.matches(':focus-visible')) links[0].focus({ preventScroll: true });
  });
  document.querySelector('.menu-backdrop').addEventListener('click', () => menu(false));
  header.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      menu(false);
      menuButton.focus();
    }
  });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) menu(false); });
  const narrow = matchMedia('(max-width: 740px)');
  const socials = header.querySelector('.header-socials');
  const tools = header.querySelector('.header-tools');
  function arrangeMenu() {
    menu(false);
    if (narrow.matches) navigation.append(socials);
    else tools.prepend(socials);
  }
  narrow.addEventListener('change', arrangeMenu);
  arrangeMenu();

  // Highlight the visible section, including the last one on tall displays.
  let previous = -1;
  let ticking = false;
  function updateNav() {
    const cursor = header.offsetHeight + Math.min(innerHeight * .25, 170);
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= cursor) current = i;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) current = sections.length - 1;
    if (current !== previous) {
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      previous = current;
    }
    header.classList.toggle('scrolled', scrollY > 18);
    ticking = false;
  }
  function syncNav() {
    if (!ticking) requestAnimationFrame(updateNav);
    ticking = true;
  }
  window.addEventListener('scroll', syncNav, { passive: true });
  window.addEventListener('resize', syncNav);
  window.addEventListener('load', syncNav);
  updateNav();

  // Keep the native details/summary semantics; animate the answer if possible.
  document.querySelectorAll('.questions details').forEach(item => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.answer');
    let playing;
    let opening = false;
    summary.addEventListener('click', event => {
      if (reducedMotion.matches || !answer.animate) return;
      event.preventDefault();
      opening = playing ? !opening : !item.open;
      const from = item.open ? answer.getBoundingClientRect().height : 0;
      playing?.cancel();
      item.open = true;
      const to = opening ? answer.scrollHeight : 0;
      playing = answer.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration: 300, easing: 'cubic-bezier(.25, .85, .35, 1)'
      });
      playing.onfinish = () => {
        item.open = opening;
        playing = null;
        syncNav();
      };
    });
  });

  // Content stays visible if scripts or animation support are unavailable.
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    }, { threshold: .08 });
    document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));
  }

  // The two release cards tilt relative to their own centers, not the page.
  document.querySelectorAll('.build').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
      const r = card.parentElement.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty('--tilt-x', `${-y * 8}deg`);
      card.style.setProperty('--tilt-y', `${x * 8}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  });
})();
