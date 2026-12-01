/* extra.js — صور/فيديو اللعبة، تقييمات المشترين، ومشاركة اللعبة */
(function () {
  'use strict';
  var C = window.LG || {};
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function media(p) {
    var list = p.media || (p.video ? [{ t: 'video', src: p.video, poster: p.vposter || '' }] : []);
    if (!list.length) return '';
    return '<div class="mdia glass"><h2>شوف اللعبة عن قريب</h2><div class="mgrid">' + list.map(function (m, i) {
      if (m.t === 'video') return '<figure class="mi mv"><video controls preload="metadata" playsinline' + (m.poster ? ' poster="' + esc(m.poster) + '"' : '') + ' src="' + esc(m.src) + '"></video></figure>';
      return '<figure class="mi"><img loading="lazy" src="' + esc(m.src) + '" alt="' + esc(p.name) + ' - صورة ' + (i + 1) + '"></figure>';
    }).join('') + '</div></div>';
  }

  function share(p) {
    var url = location.origin + location.pathname + '#' + p.id;
    var txt = p.name + ' من لمّة جيمز';
    return '<div class="shr"><span>شارك اللعبة:</span>' +
      '<a class="shb wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt + ' ' + url) + '">واتساب</a>' +
      '<a class="shb fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">فيسبوك</a>' +
      '<button class="shb cp" type="button" data-u="' + esc(url) + '">انسخ اللينك</button></div>';
  }

  function stars(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '">★</i>';
    return s;
  }

  function reviews(p) {
    var box = document.createElement('div');
    box.className = 'rvw glass';
    box.innerHTML = '<h2>تقييمات المشترين</h2>' +
      '<div class="rvtop"><div class="rvavg" id="rvavg">—</div><div class="rvmeta" id="rvmeta">بيتحمّل...</div></div>' +
      '<div id="rvlist" class="rvlist"></div>' +
      '<div class="rvform"><h3>إنت اشتريت اللعبة دي؟</h3><p class="lgfine">التقييم بيتقبل من صاحب طلب <b>اتسلّم</b> بس، وبيتراجع قبل ما يظهر.</p>' +
      '<div class="rvrow"><label class="lgfield">رقم الطلب<input id="rvoid" placeholder="LGABC12" autocomplete="off" style="direction:ltr"></label>' +
      '<label class="lgfield">إيميلك<input id="rvmail" type="email" autocomplete="email" placeholder="name@gmail.com" style="direction:ltr"></label></div>' +
      '<div class="rvstars" id="rvstars" role="radiogroup" aria-label="التقييم">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" class="st" data-r="' + i + '" aria-label="' + i + ' من 5">★</button>'; }).join('') + '</div>' +
      '<label class="lgfield">رأيك<textarea id="rvtext" rows="3" maxlength="600" placeholder="اللعبة عاملة إيه في القعدة؟"></textarea></label>' +
      '<button class="btn wide" id="rvsend">ابعت التقييم</button><p class="lgerr" id="rverr" role="alert"></p></div>';
    return box;
  }

  var RATE = 0;

  function wireReviews(p, box) {
      RATE = 0;
    var api = C.api;
    var list = box.querySelector('#rvlist'), avg = box.querySelector('#rvavg'), meta = box.querySelector('#rvmeta');
    function load() {
      if (!api) { meta.textContent = 'التقييمات لسه مش متفعلة.'; return; }
      fetch(api + '?action=reviews&pid=' + encodeURIComponent(p.id)).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) { box.style.display = 'none'; return; }
        if (!d.n) {
          avg.textContent = '—';
          meta.textContent = 'لسه مفيش تقييمات. أول تقييم بيظهر بعد ما أول طلب يتسلّم.';
          list.innerHTML = '';
          return;
        }
        avg.innerHTML = '<b>' + d.avg + '</b>' + stars(Math.round(d.avg));
        meta.textContent = d.n + ' تقييم من مشترين استلموا اللعبة';
        list.innerHTML = d.list.map(function (r) {
          return '<div class="rvi"><div class="rvih"><b>' + esc(r.name) + '</b>' + stars(r.rate) + '</div><p>' + esc(r.text) + '</p></div>';
        }).join('');
      }).catch(function () { box.style.display = 'none'; });
    }
    load();

    var st = box.querySelectorAll('.st');
    st.forEach(function (b) {
      b.onclick = function () {
        RATE = +b.dataset.r;
        st.forEach(function (x) { x.classList.toggle('on', +x.dataset.r <= RATE); });
      };
    });

    var mail = box.querySelector('#rvmail');
    if (window.LGAuth && LGAuth.signed()) mail.value = LGAuth.email();

    box.querySelector('#rvsend').onclick = function () {
      var b = this, err = box.querySelector('#rverr');
      var oid = (box.querySelector('#rvoid').value || '').trim().toUpperCase();
      var em = (mail.value || '').trim().toLowerCase();
      var txt = (box.querySelector('#rvtext').value || '').trim();
      err.textContent = '';
      if (!oid) { err.textContent = 'اكتب رقم الطلب.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(em)) { err.textContent = 'اكتب الإيميل اللي طلبت بيه.'; return; }
      if (!RATE) { err.textContent = 'اختار عدد النجوم.'; return; }
      if (!api) { err.textContent = 'التقييمات لسه مش متفعلة.'; return; }
      b.disabled = true; b.textContent = 'بيبعت...';
      fetch(api, { method: 'POST', body: JSON.stringify({ action: 'review', oid: oid, email: em, pid: p.id, rate: RATE, text: txt }) })
        .then(function (r) { return r.json(); }).then(function (r) {
          b.disabled = false; b.textContent = 'ابعت التقييم';
          if (r.ok) { box.querySelector('.rvform').innerHTML = '<p class="rvdone">وصل تقييمك، شكراً! هيظهر بعد المراجعة.</p>'; return; }
          var M = { order: 'مفيش طلب بالرقم ده.', email: 'الإيميل مش مطابق للطلب.', notdelivered: 'التقييم بيتقبل بعد استلام الطلب.', item: 'الطلب ده مش فيه اللعبة دي.', dup: 'إنت قيّمت اللعبة دي قبل كده.', limit: 'بعتّ تقييمات كتير، جرّب تاني بعدين.', bad: 'راجع البيانات وجرّب تاني.' };
          err.textContent = M[r.error] || 'حصلت مشكلة. جرّب تاني.';
        }).catch(function () { b.disabled = false; b.textContent = 'ابعت التقييم'; err.textContent = 'حصلت مشكلة. جرّب تاني.'; });
    };
  }

  window.LGX = {
    afterPP: function (p) {
      var host = document.querySelector('#pg-pp .ppi');
      if (!host) return;
      var m = media(p); if (m) host.insertAdjacentHTML('beforeend', m);
      host.insertAdjacentHTML('beforeend', share(p));
      var cp = host.querySelector('.cp');
      if (cp) cp.onclick = function () {
        var t = this, u = t.dataset.u;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () {
          t.textContent = 'اتنسخ ✓'; setTimeout(function () { t.textContent = 'انسخ اللينك'; }, 1600);
        }).catch(function () { window.prompt('انسخ اللينك:', u); });
      };
      var rb = reviews(p);
      document.querySelector('#pg-pp').append(rb);
      wireReviews(p, rb);
    }
  };
})();
