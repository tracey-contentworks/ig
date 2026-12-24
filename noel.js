/* Ưu đãi Noel: 2.142.000đ tới hết 25/12/2026 giờ VN. Qua 26/12 0h tự tắt, trang về như cũ.
   Xem thử: ?ngay=2026-12-25 (đang ưu đãi) hoặc ?ngay=2026-12-26 (đã hết). */
(function () {
  var GIA_NOEL = 2142000;
  var HET = new Date('2026-12-26T00:00:00+07:00');
  var q = new URLSearchParams(location.search).get('ngay');
  var now = q ? new Date(q + 'T12:00:00+07:00') : new Date();
  var me = document.currentScript;
  var goc = me && me.getAttribute('data-goc');
  var trangDaXoa = me && me.getAttribute('data-da-xoa') === '1';

  if (now >= HET) {
    if (trangDaXoa) location.replace('/ig/404/');
    return;
  }

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
  function an(el) { if (el) el.style.display = 'none'; }

  // giá gạch = giá trang này đang hiện hôm nay
  var giaGoc;
  if (goc === 'auto' && window.GIA && typeof window.giaTien === 'function') {
    var ngay = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric' }).format(now));
    giaGoc = window.giaTien(Math.min(Math.max(ngay, GIA.dStart), GIA.dEnd));
  } else {
    giaGoc = Number(goc);
  }
  if (!giaGoc || giaGoc <= GIA_NOEL) return;
  var pt = Math.floor((1 - GIA_NOEL / giaGoc) * 100);

  // 1. ẩn bảng tăng giá, biểu đồ giá, lý do đóng khoá
  ['bang-tuan', 'ladder', 'doc', 'pay-closed'].forEach(function (id) { an(document.getElementById(id)); });
  document.querySelectorAll('.ladder, .ladder-close, .why-close').forEach(an);
  document.querySelectorAll('p').forEach(function (p) {
    if (/giá tăng|đóng khoá|đóng đăng ký|ngưng nhận|chỉ mở tới/i.test(p.textContent) && !p.querySelector('.price-num')) an(p);
  });

  // 2. ô giá Noel ngay dưới tiêu đề "Chi phí."
  var hop = '<span class="price-lbl">No Crying IG · Ưu đãi Noel</span>' +
    '<div style="font-size:20px;color:rgba(248,247,245,0.4);text-decoration:line-through;margin:10px 0 2px;">' + fmt(giaGoc) + '</div>' +
    '<div class="price-num" style="color:var(--accent);">' + fmt(GIA_NOEL) + '</div>' +
    '<p class="price-note" style="margin-bottom:0;">Giảm hơn ' + pt + '% · Tới hết 25/12 · Một lần duy nhất</p>';
  var cu = document.querySelector('.price-box .price-num');
  if (cu) {
    cu.closest('.price-box').innerHTML = hop;
  } else {
    var h2 = Array.prototype.find.call(document.querySelectorAll('h2'), function (h) { return /Chi phí/.test(h.textContent); });
    if (h2) {
      var box = document.createElement('div');
      box.className = 'price-box';
      box.innerHTML = hop;
      h2.parentNode.insertBefore(box, h2.nextSibling);
    }
  }

  // 3. phần thanh toán: mở lại QR, đổi số tiền
  var open = document.getElementById('pay-open') || document.querySelector('.payment-section');
  if (open) { open.hidden = false; open.style.display = ''; }
  var amt = document.getElementById('pay-amount') || document.querySelector('.payment-val[style*="accent"]');
  if (amt) amt.innerHTML = fmt(GIA_NOEL) +
    '<br><span style="font-size: 12px; font-weight: 400; color: rgba(248,247,245,0.45);">ưu đãi Noel tới hết 25/12</span>';

  // 4. câu so sánh với tiền chạy ads
  var cmp = document.getElementById('ads-compare');
  if (cmp) {
    cmp.style.display = '';
    cmp.textContent = '2,142 triệu = chưa tới ' + Math.ceil(GIA_NOEL / (18339491 / 24)) + ' tiếng chạy cái ads ở trên.';
  } else {
    document.querySelectorAll('p').forEach(function (p) {
      var t = p.firstChild;
      if (t && t.nodeType === 3 && /^[\d.,]+ triệu = /.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/^[\d.,]+ triệu/, '2,142 triệu');
    });
  }
})();
