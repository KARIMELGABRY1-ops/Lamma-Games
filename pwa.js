/* pwa.js — تثبيت المتجر على الموبايل + تلميح الآيفون + تحديث النسخة لوحدها */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var KEY = 'lg_install_hide';
  var hidden = 0;
  try { hidden = +(localStorage.getItem(KEY) || 0); } catch (e) {}

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
  }

  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var deferred = null;

  function bar(html, btnText, onBtn, kind) {
    if (standalone) return;
    if (hidden && Date.now() - hidden < 30 * 864e5) return;
    var old = $('#instbar'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'instbar';
    el.className = 'instbar glass' + (kind ? ' ' + kind : '');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'تثبيت التطبيق');
    el.innerHTML = '<div class="ibt">' + html + '</div>' +
      (btnText ? '<button class="btn" id="ibgo">' + btnText + '</button>' : '') +
      '<button class="ibx" id="ibx" aria-label="إغلاق">✕</button>';
    document.body.append(el);
    $('#ibx').onclick = function () {
      el.remove();
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    };
    if (btnText) $('#ibgo').onclick = onBtn;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    bar('<b>ثبّت لمّة جيمز على شاشتك</b><span>بتفتح زي التطبيق، من غير شريط المتصفح.</span>', 'تثبيت', function () {
      var el = $('#instbar'); if (el) el.remove();
      if (deferred) { deferred.prompt(); deferred = null; }
    });
  });

  window.addEventListener('appinstalled', function () {
    var el = $('#instbar'); if (el) el.remove();
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  });

  if (isIOS && !standalone) {
    setTimeout(function () {
      bar('<b>ثبّت المتجر على الآيفون</b><span>اضغط زر المشاركة <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg> تحت، وبعدين "إضافة إلى الشاشة الرئيسية".</span>', null, null, 'ios');
    }, 2600);
  } else if (!isIOS && !isAndroid && !standalone && !deferred) {
    setTimeout(function () {
      bar('<b>ثبّت المتجر على جهازك</b><span>من قايمة المتصفح: تثبيت / إضافة للشاشة الرئيسية.</span>', null, null, 'desk');
    }, 4000);
  }
})();
