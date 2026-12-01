/* auth.js — حساب المشتري: دخول بجوجل، أو كود على الإيميل، وصفحة طلباتي */
(function () {
  'use strict';
  var C = window.LG || {}, KEY = 'lg_acct';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var acct = null;
  try { acct = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { acct = null; }
  if (!acct || !acct.token || (acct.exp && acct.exp < Date.now())) acct = null;

  var MSG = {
    email: 'اكتب إيميل صح.',
    wait: 'استنى دقيقة قبل ما تطلب كود تاني.',
    limit: 'طلبت كود كتير. جرّب بعد ساعة.',
    day: 'وصلنا حد الرسايل النهاردة. جرّب بكرة، أو اطلب كضيف.',
    expired: 'الكود انتهى. اطلب كود جديد.',
    tries: 'محاولات كتير على الكود ده. اطلب كود جديد.',
    code: 'الكود غلط. راجع الأرقام وجرّب تاني.',
    auth: 'الجلسة انتهت. سجّل دخول تاني.',
    google: 'الدخول بجوجل ماجاش. جرّب تاني.',
    noapi: 'الحسابات لسه مش متفعلة.'
  };
  var msg = function (e) { return MSG[e] || 'حصلت مشكلة. جرّب تاني.'; };

  function save(a) {
    acct = a;
    try { a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY); } catch (e) {}
    var n = $('#acctNav'); if (n) n.classList.toggle('on', !!a);
  }
  function post(b) {
    if (!C.api) return Promise.reject('noapi');
    return fetch(C.api, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { return r.json(); });
  }

  var pendingEmail = '', coolT = 0;

  function signedCard() {
    return '<div class="lgwrap"><div class="lgcard glass">' +
      '<div class="lghead"><img src="assets/icon-192.png" alt="" width="56" height="56"><div><h2>أهلاً بيك</h2><p>إنت داخل بحساب <b>' + esc(acct.email) + '</b></p></div></div>' +
      '<div class="lgrow2"><a class="btn wide" href="#orders">طلباتي</a><button class="btn ghost wide" id="lgout">تسجيل خروج</button></div>' +
      '<p class="lgnote">الطلبات اللي بتطلبها وإنت داخل بتتسجل في حسابك ده وبتظهر في "طلباتي" برقمها وحالتها.</p>' +
      '</div></div>';
  }

  function renderLogin() {
    var el = $('#pg-login'); if (!el) return;
    if (acct) {
      el.innerHTML = signedCard();
      var o = $('#lgout'); if (o) o.onclick = function () { save(null); renderLogin(); };
      return;
    }
    el.innerHTML =
      '<div class="lgwrap"><div class="lgcard glass">' +
      '<div class="lghead"><img src="assets/icon-192.png" alt="" width="56" height="56"><div><h2>حسابك في لمّة</h2><p>سجّل دخول علشان تلاقي طلباتك وأرقامها في مكان واحد.</p></div></div>' +
      '<div class="lgopt"><h3>الدخول بجوجل</h3><div id="gbtn" class="gbtn"></div><p class="lgfine">أسرع طريقة، وبناخد اسمك وإيميلك بس.</p></div>' +
      '<div class="lgsep"><span>أو كود على الإيميل</span></div>' +
      '<div class="lgopt" id="emform"><h3>كود على إيميلك</h3>' +
      '<label class="lgfield">الإيميل<input id="lgemail" type="email" inputmode="email" autocomplete="email" placeholder="name@gmail.com"></label>' +
      '<button class="btn wide" id="lgsend">ابعتلي كود</button><p class="lgerr" id="lgerr" role="alert"></p></div>' +
      '<div class="lgopt" id="codeform" hidden><h3>اكتب الكود</h3>' +
      '<p class="lgsub">بعتنا كود 6 أرقام على <b id="lgto"></b></p>' +
      '<input id="lgcode" class="lgcode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000">' +
      '<button class="btn wide" id="lgverify">دخول</button>' +
      '<div class="lgrow2"><button class="lnk" id="lgagain">ابعت كود تاني</button><button class="lnk" id="lgchange">غيّر الإيميل</button></div>' +
      '<p class="lgerr" id="lgerr2" role="alert"></p></div>' +
      '<p class="lgnote">مش عايز حساب؟ عادي. تقدر تطلب كضيف وتتابع طلبك برقمه من "تتبع طلبي".</p>' +
      '</div>' +
      '<div class="lgside glass"><h3>ليه تسجّل دخول؟</h3><ul>' +
      '<li>كل طلباتك وأرقامها محفوظة في حسابك.</li>' +
      '<li>تعرف حالة الطلب من غير ما تدوّر على الرقم.</li>' +
      '<li>لو حصل حاجة في الطلب، بنلاقيه على طول.</li></ul>' +
      '<p class="lgfine">الحساب مش بيخصم حاجة ولا بيطلب بيانات زيادة. الاسم والعنوان بتكتبهم وقت الطلب عادي.</p></div></div>';
    wireLogin();
  }

  function wireLogin() {
    var err = function (e) { var p = $('#lgerr'); if (p) p.textContent = e; };
    var err2 = function (e) { var p = $('#lgerr2'); if (p) p.textContent = e; };

    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true; s.defer = true;
    s.onload = function () {
      try {
        if (!window.google || !google.accounts || !C.gid) return;
        google.accounts.id.initialize({ client_id: C.gid, callback: onGoogle, auto_select: false, cancel_on_tap_outside: true, ux_mode: 'popup' });
        var box = $('#gbtn');
        if (box) google.accounts.id.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'ar', width: 300 });
      } catch (e) {}
    };
    document.head.append(s);

    $('#lgsend').onclick = function () {
      var b = this, e = ($('#lgemail').value || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(e)) return err(msg('email'));
      b.disabled = true; b.classList.add('load'); b.textContent = 'بيبعت...'; err('');
      post({ action: 'code_send', email: e }).then(function (r) {
        b.disabled = false; b.classList.remove('load'); b.textContent = 'ابعتلي كود';
        if (!r.ok) return err(msg(r.error));
        pendingEmail = e;
        $('#emform').hidden = true; $('#codeform').hidden = false;
        $('#lgto').textContent = e;
        var c = $('#lgcode'); if (c) c.focus();
        startCool();
      }).catch(function (x) { b.disabled = false; b.classList.remove('load'); b.textContent = 'ابعتلي كود'; err(msg(x)); });
    };

    $('#lgcode').oninput = function () { this.value = this.value.replace(/\D/g, '').slice(0, 6); };
    $('#lgcode').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#lgverify').click(); } };

    $('#lgverify').onclick = function () {
      var b = this, code = ($('#lgcode').value || '').replace(/\D/g, '');
      if (code.length !== 6) return err2('اكتب الـ6 أرقام كلها.');
      b.disabled = true; b.classList.add('load'); b.textContent = 'بيتأكد...'; err2('');
      post({ action: 'code_verify', email: pendingEmail, code: code }).then(function (r) {
        b.disabled = false; b.classList.remove('load'); b.textContent = 'دخول';
        if (!r.ok) { if (r.error === 'expired' || r.error === 'tries') { err2(msg(r.error)); } else err2(msg(r.error)); return; }
        save({ email: r.email, token: r.token, exp: Date.now() + 30 * 864e5, via: 'email' });
        location.hash = '#orders';
      }).catch(function (x) { b.disabled = false; b.classList.remove('load'); b.textContent = 'دخول'; err2(msg(x)); });
    };

    $('#lgagain').onclick = function () {
      if (this.dataset.cool === '1') return;
      var self = this; err2('');
      post({ action: 'code_send', email: pendingEmail }).then(function (r) {
        if (!r.ok) return err2(msg(r.error));
        startCool();
        $('#lgcode').value = '';
      }).catch(function (x) { err2(msg(x)); });
    };
    $('#lgchange').onclick = function () {
      $('#codeform').hidden = true; $('#emform').hidden = false;
      $('#lgemail').focus(); err('');
    };
  }

  function startCool() {
    var b = $('#lgagain'); if (!b) return;
    var n = 60; b.dataset.cool = '1';
    var base = 'ابعت كود تاني';
    b.textContent = base + ' (' + n + ')';
    clearInterval(coolT);
    coolT = setInterval(function () {
      n--;
      if (n <= 0) { clearInterval(coolT); b.dataset.cool = '0'; b.textContent = base; return; }
      b.textContent = base + ' (' + n + ')';
    }, 1000);
  }

  function onGoogle(resp) {
    if (!resp || !resp.credential) return;
    post({ action: 'google', gtoken: resp.credential }).then(function (r) {
      if (!r.ok) { var p = $('#lgerr'); if (p) p.textContent = msg('google'); return; }
      save({ email: r.email, token: r.token, exp: Date.now() + 30 * 864e5, via: 'google', name: r.name || '' });
      location.hash = '#orders';
    }).catch(function () { var p = $('#lgerr'); if (p) p.textContent = msg('google'); });
  }

  var ST = { 'قيد التأكيد': 'wait', 'مؤكد': 'ok', 'اتشحن': 'ship', 'اتسلّم': 'done', 'مرفوض': 'bad' };

  function dateStr(d) {
    try { return new Date(d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; }
  }

  function orderCard(o) {
    var st = ST[o.status] || 'wait';
    var tl = '';
    var stg = (o.stages && o.stages.length) ? o.stages : [{ stage: 'تم الاستلام', ts: o.date }];
    tl = '<div class="tlm">' + stg.map(function (g, k) {
      return '<div class="tlrow"><span class="tldot' + (k == stg.length - 1 ? ' cur' : '') + '"></span><div><b>' + esc(g.stage) + '</b><span class="note">' + dateStr(g.ts) + '</span></div></div>';
    }).join('') + '</div>';
    var inv = o.phone ? location.pathname + '#invoice?id=' + encodeURIComponent(o.id) + '&phone=' + encodeURIComponent(o.phone) : '';
    var bal = o.due ? '<p class="orditems">المدفوع: ' + Number(o.paid).toLocaleString('en-US') + ' ج.م · المتبقي عند الاستلام: <b>' + Number(o.due).toLocaleString('en-US') + ' ج.م</b></p>' : '';
    return '<div class="ord glass"><div class="ordtop"><b class="ordid">' + esc(o.id) + '</b><span class="pill ' + st + '">' + esc(o.status) + '</span></div>' +
      '<p class="orditems">' + esc(o.items) + '</p>' + bal + tl +
      '<div class="ordbot"><span class="orddate">' + esc(dateStr(o.date)) + '</span><b class="ordtot">' + Number(o.total).toLocaleString('en-US') + ' ج.م</b></div>' +
      (inv ? '<a class="btn ghost wide" target="_blank" rel="noopener" href="' + inv + '">الفاتورة</a>' : '') + '</div>';
  }

  function renderOrders() {
    var el = $('#pg-orders'); if (!el) return;
    if (!acct) {
      el.innerHTML = '<div class="trk glass"><h2>طلباتي</h2><p>سجّل دخول علشان تشوف طلباتك وأرقامها وحالتها.</p><a class="btn" href="#login">تسجيل الدخول</a><p class="lgfine">ولو مش عايز حساب، تابع طلبك برقمه من <a href="#track">تتبع طلبي</a>.</p></div>';
      return;
    }
    el.innerHTML = '<div class="ordwrap"><div class="ordhead glass"><div><h2>طلباتي</h2><p class="lgsub">' + esc(acct.email) + '</p></div><button class="lnk" id="lgout2">تسجيل خروج</button></div>' +
      '<div id="ordlist"><div class="sk"></div><div class="sk" style="width:60%"></div></div></div>';
    $('#lgout2').onclick = function () { save(null); renderOrders(); };
    post({ action: 'my_orders', token: acct.token }).then(function (r) {
      var box = $('#ordlist'); if (!box) return;
      if (!r.ok) {
        if (r.error === 'auth') { save(null); renderOrders(); return; }
        box.innerHTML = '<p class="empty">حصلت مشكلة في تحميل الطلبات. جرّب تحديث الصفحة.</p>';
        return;
      }
      if (!r.orders || !r.orders.length) {
        box.innerHTML = '<div class="empty glass"><p>مفيش طلبات في حسابك لسه.</p><a class="btn" href="#games">شوف الألعاب</a></div>';
        return;
      }
      box.innerHTML = r.orders.map(orderCard).join('');
      box.onclick = function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="#invoice?"]') : null;
        if (!a) return;
        var m = (a.getAttribute('href') || '').match(/#invoice\?id=([^&]+)&phone=([^&]+)/);
        if (!m) return;
        ev.preventDefault();
        fetch(C.api + '?action=track&id=' + m[1] + '&phone=' + m[2]).then(function (r) { return r.json(); }).then(function (r) {
          window.open(location.pathname + '#invoice?id=' + m[1] + (r.ok && r.ivt ? '&ivt=' + encodeURIComponent(r.ivt) : '&phone=' + m[2]), '_blank');
        }).catch(function () { window.open(a.getAttribute('href'), '_blank'); });
      };
    }).catch(function () {
      var box = $('#ordlist'); if (box) box.innerHTML = '<p class="empty">حصلت مشكلة في تحميل الطلبات.</p>';
    });
  }

  function onRoute() {
    var k = (location.hash || '').replace('#', '').split('?')[0];
    if (k === 'login') renderLogin();
    else if (k === 'orders') renderOrders();
  }
  addEventListener('hashchange', onRoute);

  window.LGAuth = {
    signed: function () { return !!acct; },
    email: function () { return acct ? acct.email : ''; },
    token: function () { return acct ? acct.token : ''; },
    refresh: onRoute
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onRoute); else onRoute();
})();
