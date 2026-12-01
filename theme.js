/* theme.js — 4 أشكال: نهاري، دارك، ليكويد جلاس نهاري، ليكويد جلاس دارك */
(function () {
  var h = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var OPTS = [
    { v: 'auto', t: 'تلقائي (زي إعداد الموبايل)', s: 'half' },
    { v: 'light', t: 'نهاري', s: 'light' },
    { v: 'dark', t: 'دارك', s: 'dark' },
    { v: 'glass-light', t: 'ليكويد جلاس نهاري', s: 'glasslight' },
    { v: 'glass-dark', t: 'ليكويد جلاس دارك', s: 'glassdark' }
  ];
  var COL = { light: '#FFF3E4', dark: '#120D09' };

  function current() {
    var v = 'auto';
    try { v = localStorage.getItem('lg_theme') || 'auto'; } catch (e) {}
    return v;
  }
  function apply(v, save) {
    var dark = v === 'dark' || v === 'glass-dark' || (v === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
    var glass = v.indexOf('glass') === 0;
    h.setAttribute('data-th', dark ? 'dark' : 'light');
    if (glass) h.setAttribute('data-gl', '1'); else h.removeAttribute('data-gl');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? COL.dark : COL.light);
    if (save) { try { localStorage.setItem('lg_theme', v); } catch (e) {} }
    var p = $('#thPanel');
    if (p) p.querySelectorAll('[data-v]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
  }

  var panel = document.createElement('div');
  panel.id = 'thPanel';
  panel.className = 'thpanel glass';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'شكل المتجر');
  panel.innerHTML = '<div class="thp"><b>شكل المتجر</b><button class="x thx" id="thx" aria-label="إغلاق">✕</button></div>' +
    OPTS.map(function (o) { return '<button class="thopt" data-v="' + o.v + '"><i class="sw ' + o.s + '"></i><span>' + o.t + '</span></button>'; }).join('') +
    '<p class="thnote">الأشكال دي بتتغير جوه المتجر. أيقونة التطبيق على الشاشة الرئيسية: الأندرويد بياخد نسخة مربعة، والآيفون بياخد أيقونة واحدة بس مهما عملنا.</p>';
  document.body.append(panel);

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]');
    if (b) { apply(b.dataset.v, true); return; }
    if (e.target.closest('#thx')) panel.hidden = true;
  });

  function bind() {
    var btn = $('#thBtn');
    if (btn) btn.onclick = function (e) { e.preventDefault(); panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true'); };
    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (e.target.closest('#thPanel') || e.target.closest('#thBtn')) return;
      panel.hidden = true;
    });
  }

  apply(current(), false);
  if (matchMedia) {
    try { matchMedia('(prefers-color-scheme:dark)').addEventListener('change', function () { if (current() === 'auto') apply('auto', false); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
})();
