/*! metro.js v1.0.0 — optional helpers for metro.css. no dependencies.
 * everything is opt-in through data-attributes, and metro.css works fine without this file.
 * put it in <head> (no "defer") if you use the saved theme, so there is no flash of the wrong colors.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'mt-theme';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var wide = matchMedia('(min-width:900px)');
  var dark = matchMedia('(prefers-color-scheme: dark)');

  /* ---------- theme ---------- */
  function isDark() {
    var t = root.getAttribute('data-mt-theme');
    return t ? t === 'dark' : dark.matches;
  }
  function syncToggles() {
    var els = document.querySelectorAll('[data-mt-theme-toggle="label"]');
    for (var i = 0; i < els.length; i++) els[i].textContent = isDark() ? 'light mode' : 'dark mode';
  }
  function setTheme(t) {            // 'light' | 'dark' | 'auto'
    if (t === 'light' || t === 'dark') {
      root.setAttribute('data-mt-theme', t);
      try { localStorage.setItem(KEY, t); } catch (e) {}
    } else {
      root.removeAttribute('data-mt-theme');
      try { localStorage.removeItem(KEY); } catch (e) {}
    }
    syncToggles();
  }
  function toggleTheme() { setTheme(isDark() ? 'light' : 'dark'); }
  try { var saved = localStorage.getItem(KEY); if (saved === 'light' || saved === 'dark') root.setAttribute('data-mt-theme', saved); } catch (e) {}
  if (dark.addEventListener) dark.addEventListener('change', syncToggles);

  /* ---------- tabs: <div data-mt-tabs> with .mt-pivot > [role=tab][aria-controls] and [role=tabpanel] ---------- */
  function activate(tab, focus) {
    var box = tab.closest('[data-mt-tabs]'); if (!box) return;
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    var from = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    var to = tabs.indexOf(tab);
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (!p) return;
      p.hidden = !on;
      if (on && !reduce.matches && from !== to && from > -1) {
        p.style.setProperty('--dx', (to > from ? 60 : -60) + 'px');
        p.classList.remove('mt-pin'); void p.offsetWidth; p.classList.add('mt-pin');
      }
    });
    if (focus) tab.focus();
  }

  /* ---------- range sliders: keep --mt-fill in sync ---------- */
  function fill(r) {
    var min = +r.min || 0, max = r.max === '' ? 100 : +r.max, v = +r.value;
    r.style.setProperty('--mt-fill', (max === min ? 0 : ((v - min) / (max - min)) * 100) + '%');
  }

  /* ---------- panorama: parallax group titles ---------- */
  function bindPanorama(p) {
    if (p._mt) return; p._mt = true;
    var ticking = false;
    function update() {
      ticking = false;
      var flat = !wide.matches || reduce.matches;
      var pl = p.getBoundingClientRect().left;
      var groups = p.querySelectorAll('.mt-group');
      for (var i = 0; i < groups.length; i++) {
        var g = groups[i], h = g.querySelector('.mt-group__title');
        if (!h) continue;
        if (flat) { h.style.transform = ''; continue; }
        var rel = Math.max(0, pl - g.getBoundingClientRect().left);
        var max = Math.max(0, g.offsetWidth - h.offsetWidth - 12);
        h.style.transform = 'translateX(' + Math.min(rel * 0.5, max).toFixed(1) + 'px)';
      }
    }
    p.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function init(scope) {
    scope = scope || document;
    [].forEach.call(scope.querySelectorAll('.mt-panorama'), bindPanorama);
    [].forEach.call(scope.querySelectorAll('.mt-range'), fill);
    [].forEach.call(scope.querySelectorAll('[data-mt-tabs]'), function (box) {
      var tabs = box.querySelectorAll('[role="tab"]');
      [].forEach.call(tabs, function (t) { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; });
    });
    syncToggles();
  }

  /* ---------- delegated events (also work for content you add later) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var th = t.closest('[data-mt-theme-toggle]'); if (th) { toggleTheme(); return; }
    var op = t.closest('[data-mt-open]');
    if (op) { var d = document.querySelector(op.getAttribute('data-mt-open')); if (d && d.showModal) d.showModal(); return; }
    var cl = t.closest('[data-mt-close]');
    if (cl) { var dl = cl.closest('dialog'); if (dl) dl.close(cl.getAttribute('data-mt-close') || ''); return; }
    if (t.matches && t.matches('dialog.mt-dialog')) { t.close('dismiss'); return; }   // click on the backdrop
    var tab = t.closest('[data-mt-tabs] [role="tab"]'); if (tab) activate(tab);
  });
  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[data-mt-tabs] [role="tab"]'); if (!tab) return;
    var tabs = [].slice.call(tab.parentNode.querySelectorAll('[role="tab"]')), i = tabs.indexOf(tab), n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n > -1) { e.preventDefault(); activate(tabs[n], true); }
  });
  document.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('mt-range')) fill(e.target); });

  /* press tilt on tiles */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest('.mt-tile'); if (!t || t.classList.contains('mt-tile--static') || e.button > 0 || reduce.matches) return;
    var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    t.style.transform = 'perspective(500px) rotateX(' + (-y * 14).toFixed(1) + 'deg) rotateY(' + (x * 14).toFixed(1) + 'deg) scale(.96)';
    t.setAttribute('data-mt-down', '');
  });
  function release() {
    var d = document.querySelectorAll('.mt-tile[data-mt-down]');
    for (var i = 0; i < d.length; i++) { d[i].style.transform = ''; d[i].removeAttribute('data-mt-down'); }
  }
  ['pointerup', 'pointercancel', 'dragstart', 'scroll'].forEach(function (n) { document.addEventListener(n, release, true); });

  /* mouse wheel scrolls a panorama sideways on wide screens */
  document.addEventListener('wheel', function (e) {
    var p = e.target.closest && e.target.closest('.mt-panorama');
    if (!p || !wide.matches || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var max = p.scrollWidth - p.clientWidth;
    if ((e.deltaY > 0 && p.scrollLeft < max - 1) || (e.deltaY < 0 && p.scrollLeft > 0)) {
      e.preventDefault();
      p.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  if (wide.addEventListener) wide.addEventListener('change', function () { init(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();

  window.Metro = { init: init, setTheme: setTheme, toggleTheme: toggleTheme, isDark: isDark };
})();
