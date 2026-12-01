/* invoice.js — فاتورة بيع بتترسم على المتجر من بيانات الباك إند (JSON)، مع باركود Code 128 وطباعة وتحميل PDF */
(function () {
  'use strict';
  var C = window.LG || {};
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return Number(n || 0).toLocaleString('en-US') + ' ج.م'; };
  function fmtD(s) { try { return new Date(String(s).replace(' ', 'T')).toLocaleString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(s || ''); } }
  function delLabel(k) { var d = (C.delivery || []).filter(function (x) { return x.id == k; })[0]; return d ? d.label : k; }

  /* Code 128 (set B) as inline SVG */
  var C128T = ["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122412","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
  function c128svg(txt) {
    var v = [104], sum = 104, i, c;
    for (i = 0; i < txt.length; i++) { c = txt.charCodeAt(i) - 32; if (c < 0 || c > 95) c = 0; v.push(c); sum += c * (i + 1); }
    v.push(sum % 103); v.push(106);
    var x = 0, bars = [];
    v.forEach(function (k) { var p = C128T[k]; for (var j = 0; j < p.length; j++) { var w = +p[j]; if (j % 2 === 0) bars.push('<rect x="' + x + '" y="0" width="' + w + '" height="64" fill="#2A1A0E"/>'); x += w; } });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + x + '" height="64" viewBox="0 0 ' + x + ' 64" role="img" aria-label="' + esc(txt) + '">' + bars.join('') + '</svg>';
  }

  function params() {
    var h = location.hash, i = h.indexOf('?'), q = {};
    if (i > -1) h.slice(i + 1).split('&').forEach(function (p) { var kv = p.split('='); q[decodeURIComponent(kv[0] || '')] = decodeURIComponent(kv[1] || ''); });
    return q;
  }

  var waShow = C.wa ? '0' + String(C.wa).replace(/^20/, '') : '';
  var curId = '';

  function invHtml(v) {
    var rows = v.items.map(function (it) {
      var lt = it.price ? it.price * it.qty : 0;
      return '<tr><td>' + esc(it.name) + (it.pre ? ' <span class="invpre">طلب مسبق</span>' : '') + '</td><td>' + it.qty + '</td><td>' + (it.price ? money(it.price) : '—') + '</td><td>' + (lt ? money(lt) : '—') + '</td></tr>';
    }).join('');
    var discRow = v.discount > 0 ? '<tr><td>الخصم</td><td>-' + money(v.discount) + '</td></tr>' : '';
    var payRows;
    if (v.due > 0) payRows = '<tr><td>المدفوع (عربون)</td><td>' + money(v.paid) + '</td></tr><tr class="invdue"><td>المتبقي عند الاستلام</td><td>' + money(v.due) + '</td></tr>';
    else payRows = '<tr><td>المدفوع</td><td>' + money(v.total) + ' (مدفوع بالكامل)</td></tr>';
    var lastSt = v.stages && v.stages.length ? v.stages[v.stages.length - 1] : null;
    return '<div class="inv-card" id="invcard">' +
      '<div class="inv-head"><div><div class="inv-store">لمّة جيمز</div><div class="inv-mut">ألعاب كروت مصرية</div></div><div class="inv-type">فاتورة بيع</div></div>' +
      '<div class="inv-meta"><span>رقم الطلب: <b dir="ltr">' + esc(v.id) + '</b></span><span>التاريخ: ' + esc(fmtD(v.date)) + '</span></div>' +
      '<div class="inv-parties">' +
      '<div class="inv-party"><h3>البائع</h3><p>لمّة جيمز</p>' + (waShow ? '<p>موبايل / واتساب: <span dir="ltr">' + esc(waShow) + '</span></p>' : '') + '</div>' +
      '<div class="inv-party"><h3>المشتري</h3><p>' + esc(v.buyer.name) + '</p><p dir="ltr">' + esc(v.buyer.phone) + '</p><p>' + esc(v.buyer.gov) + ' - ' + esc(v.buyer.city) + '</p><p>' + esc(v.buyer.address) + '</p><p>' + esc(delLabel(v.buyer.delivery)) + '</p></div>' +
      '</div>' +
      '<table class="inv-table"><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر القطعة</th><th>الإجمالي</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<table class="inv-tots"><tbody>' +
      '<tr><td>المجموع الفرعي</td><td>' + money(v.sub) + '</td></tr>' +
      '<tr><td>الشحن</td><td>' + money(v.fee) + '</td></tr>' +
      discRow +
      '<tr class="invgrand"><td>الإجمالي</td><td>' + money(v.total) + '</td></tr>' +
      payRows +
      '</tbody></table>' +
      '<div class="inv-state"><span class="pill">' + esc(v.kind) + '</span><span class="pill">' + esc(v.status) + '</span>' + (lastSt ? '<span class="pill">آخر مرحلة: ' + esc(lastSt.stage) + ' · ' + esc(fmtD(lastSt.ts)) + '</span>' : '') + '</div>' +
      '<div class="inv-bar">' + c128svg(v.id) + '<div class="inv-mut" dir="ltr">' + esc(v.id) + '</div></div>' +
      '<p class="inv-mut" style="text-align:center">لأي استفسار عن الطلب كلّمنا على واتساب برقم الطلب.</p>' +
      '</div>' +
      '<div class="hbtn noprint inv-actions">' +
      '<button class="btn" id="invprint">طباعة الفاتورة</button>' +
      '<button class="btn ghost" id="invpdf">تحميل PDF</button>' +
      '<a class="btn ghost" href="#home">العودة للمتجر</a>' +
      '</div>';
  }

  function loadPdfLib(cb) {
    if (window.html2pdf) return cb();
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    s.onload = cb;
    s.onerror = function () { cb('err'); };
    document.head.appendChild(s);
  }

  function wire() {
    var pb = $('#invprint'); if (pb) pb.onclick = function () { window.print(); };
    var db = $('#invpdf');
    if (db) db.onclick = function () {
      db.disabled = true; db.textContent = 'بنجهّز الـPDF...';
      loadPdfLib(function (err) {
        if (err || !window.html2canvas || !window.jspdf || !window.jspdf.jsPDF) { db.disabled = false; db.textContent = 'التحميل مش متاح، جرّب الطباعة'; return; }
        var el = $('#invcard');
        window.html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' }).then(function (canvas) {
          try {
            var img = canvas.toDataURL('image/jpeg', 0.92);
            var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
            var maxW = 194, maxH = 281, ratio = canvas.height / canvas.width;
            var w = maxW, h = w * ratio;
            if (h > maxH) { h = maxH; w = h / ratio; }
            pdf.addImage(img, 'JPEG', (210 - w) / 2, 8, w, h);
            pdf.save('Lamma-Invoice-' + curId + '.pdf');
            db.disabled = false; db.textContent = 'تحميل PDF';
          } catch (e) { db.disabled = false; db.textContent = 'التحميل مش متاح، جرّب الطباعة'; }
        }).catch(function () { db.disabled = false; db.textContent = 'التحميل مش متاح، جرّب الطباعة'; });
      });
    };
  }

  function show() {
    var pg = $('#pg-invoice'); if (!pg) return;
    var q = params(), id = (q.id || '').trim().toUpperCase(), ph = (q.phone || '').replace(/\D/g, '');
    curId = id;
    if (!id || !ph) { pg.innerHTML = '<div class="trk glass"><h2>الفاتورة</h2><p class="empty">رابط الفاتورة ناقص. استخدم زرار الفاتورة من تتبع الطلب أو منطقة الفريق.</p><a class="btn ghost wide" href="#track">تتبع طلبك</a></div>'; return; }
    pg.innerHTML = '<div class="trk glass"><div class="sk"></div><div class="sk" style="width:60%"></div></div>';
    fetch(C.api + '?action=invoice&id=' + encodeURIComponent(id) + '&phone=' + encodeURIComponent(ph)).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) { pg.innerHTML = '<div class="trk glass"><h2>الفاتورة</h2><p class="empty">الفاتورة غير موجودة. تأكد من رقم الطلب ورقم الموبايل.</p><a class="btn ghost wide" href="#track">تتبع طلبك</a></div>'; return; }
      pg.innerHTML = invHtml(r);
      wire();
    }).catch(function () { pg.innerHTML = '<div class="trk glass"><p class="empty">حصلت مشكلة في التحميل. جرّب تاني.</p></div>'; });
  }

  function check() { if (location.hash.split('?')[0] === '#invoice') show(); }
  addEventListener('hashchange', check);
  addEventListener('load', check);
  check();
})();
