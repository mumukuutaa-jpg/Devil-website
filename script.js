/* Small, defensive page behavior. Content remains usable without JavaScript. */
(() => {
  'use strict';
  const settings = window.DEVIL;
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.navigation');
  const links = [...navigation.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);

  document.getElementById('year').textContent = new Date().getFullYear();
  if (settings) {
    document.querySelectorAll('[data-social]').forEach(link => {
      if (settings[link.dataset.social]) link.href = settings[link.dataset.social];
    });
    Object.entries(settings.releases || {}).forEach(([key, build]) => {
      const label = key === 'pc' ? 'PC' : 'Android';
      const url = (build.downloadUrl || build.url || '').trim();
      document.querySelectorAll(`[data-version="${key}"]`).forEach(el => { el.textContent = build.version; });
      document.querySelectorAll(`[data-build="${key}"]`).forEach(link => {
        link.href = url || settings.discord;
        const action = url ? 'Download' : 'Get on Discord';
        const labelEl = link.querySelector('.get-label');
        if (labelEl) labelEl.textContent = action;
        link.title = `${action} ${label} v${build.version}`;
        link.setAttribute('aria-label', `${label} version ${build.version}: ${action}`);
      });
    });
    const releases = Object.values(settings.releases || {});
    const direct = releases.filter(build => (build.downloadUrl || build.url || '').trim()).length;
    const intro = document.getElementById('release-intro');
    if (direct === releases.length && direct) intro.textContent = 'Download the latest version for your device.';
  }

  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  document.querySelector('.menu-backdrop').addEventListener('click', () => setMenu(false));
  navigation.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });

  const updateNav = () => {
    const cursor = header.offsetHeight + Math.min(innerHeight * .3, 180);
    let current = 0;
    sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= cursor) current = index; });
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', updateNav, { passive: true });
  addEventListener('resize', updateNav);
  updateNav();

  document.querySelectorAll('.questions details').forEach(item => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.questions details[open]').forEach(other => { if (other !== item) other.removeAttribute('open'); });
    });
  });
})();
