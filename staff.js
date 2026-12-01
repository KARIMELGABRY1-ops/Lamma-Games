/* staff.js — منطقة الفريق: دخول بكود إيميل لأعضاء الفريق بس، قائمة الطلبات، تحديث المراحل، سكانر باركود الفاتورة */
(function () {
  'use strict';
  var C = window.LG || {}, KEY = 'lg_staff';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sess = null;
  try { sess = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { sess = null; }
  if (!sess || !sess.token || (sess.exp && sess.exp < Date.now())) sess = null;

  var STAGES = ['تم الاستلام', 'قيد التجهيز', 'الشحن', 'تم التسليم'];
  function save(s) { sess = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch (e) {} }
  function api(q) { return fetch(C.api + '?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&')).then(function (r) { return r.json(); }); }
  function post(b) { return fetch(C.api, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { return r.json(); }); }
  function fmtDate(d) { try { return new Date(d).toLocaleString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(d); } }

  var pendingEmail = '';
  function loginView(msgTxt) {
    return '<div class="trk glass"><h2>منطقة الفريق</h2><p class="note">المنطقة دي لأعضاء فريق لمّة جيمز بس. سجّل بالإيميل اللي اتضاف بيه.</p>' +
      '<div class="lfield"><input id="sfem" type="email" placeholder="الإيميل" dir="ltr" autocomplete="email"></div>' +
      '<button class="btn wide" id="sfsend">ابعتلي كود</button>' +
      '<div id="sfcode" style="display:none"><div class="lfield"><input id="sfcd" inputmode="numeric" placeholder="الكود (6 أرقام)" dir="ltr" autocomplete="one-time-code"></div><button class="btn wide" id="sfok">دخول</button></div>' +
      '<p class="note" id="sfmsg">' + (msgTxt || '') + '</p></div>';
  }

  function orderCard(o) {
    var cur = STAGES.indexOf(o.stage); if (cur < 0) cur = 0;
    var next = cur >= 0 && cur < STAGES.length - 1 ? STAGES[cur + 1] : '';
    var inv = location.pathname + '#invoice?id=' + encodeURIComponent(o.id) + '&phone=' + encodeURIComponent(o.phone || '');
    return '<div class="ord glass" id="so-' + esc(o.id) + '"><div class="ordtop"><b class="ordid">' + esc(o.id) + '</b><span class="pill">' + esc(o.status) + '</span></div>' +
      '<p class="orditems">' + esc(o.items) + ' · <b>' + Number(o.total).toLocaleString('en-US') + ' ج.م</b>' + (o.due ? ' · متبقي ' + Number(o.due).toLocaleString('en-US') + ' ج.م' : '') + '</p>' +
      '<p class="orditems">' + esc(o.name) + ' · <span dir="ltr">' + esc(o.phone) + '</span></p>' +
      '<p class="orditems">' + esc(o.gov) + ' - ' + esc(o.city) + ' - ' + esc(o.addr) + ' (' + esc(o.del) + ')</p>' +
      '<div class="ordbot"><span class="orddate">' + fmtDate(o.date) + '</span><span class="pill">' + esc(o.stage || 'لسه') + '</span></div>' +
      '<div class="hbtn" style="margin-top:10px">' +
      (next ? '<button class="btn" data-stage="' + esc(next) + '" data-id="' + esc(o.id) + '">نقّل لـ «' + esc(next) + '»</button>' : '<span class="note">اتسلّم ✅</span>') +
      '<a class="btn ghost" target="_blank" rel="noopener" href="' + inv + '">الفاتورة</a></div></div>';
  }

  function loadOrders() {
    var box = $('#sflist'); if (!box) return;
    box.innerHTML = '<div class="sk"></div><div class="sk" style="width:60%"></div>';
    api({ action: 'staff_orders', token: sess.token }).then(function (r) {
      if (!r.ok) { if (r.error === 'staff') { save(null); render('انتهت صلاحية الفريق أو الحساب اتعطّل.'); } else box.innerHTML = '<p class="empty">حصلت مشكلة. جرّب تحديث الصفحة.</p>'; return; }
      if (!r.orders || !r.orders.length) { box.innerHTML = '<p class="empty">مفيش طلبات لسه.</p>'; return; }
      box.innerHTML = r.orders.map(orderCard).join('');
      box.querySelectorAll('[data-stage]').forEach(function (b) {
        b.onclick = function () {
          b.disabled = true; b.textContent = 'بنحفظ...';
          api({ action: 'stage_set', token: sess.token, id: b.dataset.id, stage: b.dataset.stage }).then(function (r) {
            if (r.ok) loadOrders(); else { b.disabled = false; b.textContent = 'حصلت مشكلة'; }
          }).catch(function () { b.disabled = false; b.textContent = 'حصلت مشكلة'; });
        };
      });
    }).catch(function () { box.innerHTML = '<p class="empty">حصلت مشكلة في التحميل.</p>'; });
  }

  /* ---- barcode scanner (Code 128): BarcodeDetector وإلا html5-qrcode ---- */
  var scanStream = null, scanTimer = null, hq = null;
  function stopScan() {
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    if (hq) { try { hq.stop().then(function () { try { hq.clear(); } catch (e) {} }); } catch (e) {} hq = null; }
    if (scanStream) { scanStream.getTracks().forEach(function (t) { t.stop(); }); scanStream = null; }
    var w = $('#sfscanwrap'); if (w) w.style.display = 'none';
  }
  function onScan(txt) {
    var id = String(txt || '').trim().toUpperCase();
    if (!/^LG[A-Z0-9]{4,6}$/.test(id)) return;
    stopScan();
    var card = document.getElementById('so-' + id);
    if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.style.outline = '3px solid #C8552B'; setTimeout(function () { card.style.outline = ''; }, 2500); }
    else { var m = $('#sfmsg2'); if (m) m.textContent = 'الطلب ' + id + ' مش في أحدث 50 طلب. اضغط تحديث أو دور برقمه.'; }
  }
  function startScan() {
    var w = $('#sfscanwrap'), msg = $('#sfscanmsg'); if (!w) return;
    w.style.display = 'block';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'الكاميرا مش متاحة في المتصفح ده.'; return; }
    if ('BarcodeDetector' in window) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) {
        scanStream = st;
        var v = $('#sfscanv'); v.style.display = 'block'; v.srcObject = st; v.play();
        var det = new BarcodeDetector({ formats: ['code_128', 'code_39'] });
        scanTimer = setInterval(function () {
          if (!scanStream) return;
          det.detect(v).then(function (codes) { if (codes && codes.length) onScan(codes[0].rawValue); }).catch(function () {});
        }, 400);
      }).catch(function () { msg.textContent = 'محتاجين إذن الكاميرا علشان نقرا الباركود.'; });
    } else {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';
      s.onload = function () {
        try {
          hq = new Html5Qrcode('sfscanbox');
          hq.start({ facingMode: 'environment' }, { fps: 8, qrbox: { width: 280, height: 120 } },
            function (txt) { onScan(txt); }, function () {})
            .catch(function () { msg.textContent = 'محتاجين إذن الكاميرا علشان نقرا الباركود.'; });
        } catch (e) { msg.textContent = 'السكانر مشتغلش في المتصفح ده.'; }
      };
      s.onerror = function () { msg.textContent = 'مش قادرين نحمّل السكانر. جرّب شبكة أحسن.'; };
      document.head.appendChild(s);
    }
  }

  function render(msgTxt) {
    var el = $('#pg-staff'); if (!el) return;
    stopScan();
    if (!sess) {
      el.innerHTML = loginView(msgTxt);
      $('#sfsend').onclick = function () {
        var em = $('#sfem').value.trim();
        if (!em) { $('#sfmsg').textContent = 'اكتب إيميل صح.'; return; }
        $('#sfsend').disabled = true;
        post({ action: 'code_send', email: em }).then(function (r) {
          if (r.ok) { pendingEmail = em; $('#sfcode').style.display = 'block'; $('#sfmsg').textContent = 'الكود اتبعت على إيميلك.'; }
          else $('#sfmsg').textContent = 'مش قادرين نبعت الكود دلوقتي. جرّب بعد شوية.';
          $('#sfsend').disabled = false;
        }).catch(function () { $('#sfsend').disabled = false; $('#sfmsg').textContent = 'حصلت مشكلة. جرّب تاني.'; });
      };
      $('#sfok').onclick = function () {
        var cd = $('#sfcd').value.trim();
        $('#sfok').disabled = true;
        post({ action: 'code_verify', email: pendingEmail, code: cd }).then(function (r) {
          if (!r.ok) { $('#sfok').disabled = false; $('#sfmsg').textContent = 'الكود غلط أو منتهي.'; return; }
          api({ action: 'staff_auth', token: r.token }).then(function (s) {
            if (!s.ok) { $('#sfok').disabled = false; $('#sfmsg').textContent = 'الحساب ده مش عضو فريق نشط. لو لسه متسجل بدعوة، استنى موافقة المالك.'; return; }
            save({ token: r.token, email: s.email, name: s.name, role: s.role, exp: Date.now() + 30 * 864e5 });
            render();
          });
        }).catch(function () { $('#sfok').disabled = false; $('#sfmsg').textContent = 'حصلت مشكلة. جرّب تاني.'; });
      };
      return;
    }
    el.innerHTML = '<div class="ordwrap"><div class="ordhead glass"><div><h2>منطقة الفريق</h2><p class="lgsub">' + esc(sess.name || sess.email) + ' · ' + esc(sess.role) + '</p></div><button class="lnk" id="sfout">خروج</button></div>' +
      '<div class="hbtn" style="margin:0 0 12px"><button class="btn" id="sfscan">افتح سكانر الفاتورة</button><button class="btn ghost" id="sfref">تحديث</button></div>' +
      '<div id="sfscanwrap" class="glass" style="display:none;padding:12px;border-radius:16px;margin-bottom:12px"><video id="sfscanv" playsinline muted style="width:100%;border-radius:12px"></video><div id="sfscanbox" style="width:100%;border-radius:12px;overflow:hidden"></div><p class="note" id="sfscanmsg">وجّه الكاميرا على الباركود اللي في الفاتورة.</p><button class="btn ghost wide" id="sfscanx">قفل السكانر</button></div>' +
      '<p class="note" id="sfmsg2"></p><div id="sflist"></div></div>';
    $('#sfout').onclick = function () { save(null); render(); };
    $('#sfref').onclick = loadOrders;
    $('#sfscan').onclick = startScan;
    $('#sfscanx').onclick = stopScan;
    loadOrders();
  }

  function onRoute() {
    var k = (location.hash || '').replace('#', '').split('?')[0];
    if (k === 'staff') render();
    else stopScan();
  }
  addEventListener('hashchange', onRoute);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onRoute); else onRoute();
  window.LGSTAFF = { render: render };
})();
