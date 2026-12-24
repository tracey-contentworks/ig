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
  // /ig/zoom?v=2 có khách mới đăng ký: giữ nguyên, không giảm giá
  if (me && me.getAttribute('data-bo-qua-v2') === '1' && new URLSearchParams(location.search).get('v') === '2') return;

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
  var pt = Math.ceil((1 - GIA_NOEL / giaGoc) * 20 - 1e-9) * 5; // tròn lên bậc 5 theo Tracey

  // 1. ẩn bảng tăng giá, biểu đồ giá, lý do đóng khoá
  ['bang-tuan', 'ladder', 'doc', 'pay-closed'].forEach(function (id) { an(document.getElementById(id)); });
  document.querySelectorAll('.ladder, .ladder-close, .why-close').forEach(an);
  document.querySelectorAll('p').forEach(function (p) {
    if (/giá tăng|đóng khoá|đóng đăng ký|ngưng nhận|chỉ mở tới/i.test(p.textContent) && !p.querySelector('.price-num')) an(p);
  });

  // 2. ô giá Noel ngay dưới tiêu đề "Chi phí."
  var hop = '<div style="font-size:20px;color:rgba(248,247,245,0.4);text-decoration:line-through;margin:0 0 2px;">' + fmt(giaGoc) + '</div>' +
    '<div class="price-num" style="color:var(--accent);">' + fmt(GIA_NOEL) + '</div>' +
    '<p class="price-note" style="margin:10px 0 0;font-weight:700;letter-spacing:.04em;color:var(--accent);">GIẢM ' + pt + '% · CHỈ ĐẾN HẾT 25/12</p>';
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

  // 3a. QR có sẵn số tiền 2.142.000đ (cùng tài khoản TPBank trong ảnh QR gốc)
  var qr = open && open.querySelector('.payment-qr');
  if (qr) {
    var the = document.createElement('div');
    the.style.cssText = 'background:#fff;color:#111;border-radius:18px;padding:18px 16px 16px;max-width:300px;margin:0 auto 20px;text-align:center;font-family:inherit;';
    the.innerHTML = '<div style="font-size:13px;color:#666;letter-spacing:.04em;">TPBANK · VIETQR</div>' +
      '<div style="font-size:16px;font-weight:700;margin-top:6px;">TRAN THI THUY TIEN</div>' +
      '<div style="font-size:15px;margin-top:2px;">0000 1559 167</div>' +
      '<img src="/ig/noel-qr.png" alt="QR chuyển khoản 2.142.000đ" style="display:block;width:100%;max-width:260px;margin:10px auto 6px;">' +
      '<div style="font-size:15px;font-weight:700;">Số tiền: 2.142.000đ</div>';
    qr.parentNode.replaceChild(the, qr);
  }

  // 3b. nút gửi bill qua Instagram
  if (open && !document.getElementById('noel-ig')) {
    var ig = document.createElement('a');
    ig.id = 'noel-ig';
    ig.href = 'https://ig.me/m/tracey.contentworks';
    ig.target = '_blank'; ig.rel = 'noopener';
    ig.textContent = 'Gửi bill cho mình qua Instagram';
    ig.style.cssText = 'display:block;margin:18px auto 0;max-width:320px;text-align:center;padding:14px 18px;border-radius:999px;background:var(--accent);color:#000;font-weight:700;font-size:15px;text-decoration:none;';
    open.appendChild(ig);
  }

  // 3c. thanh ưu đãi dính cuối màn hình + đếm ngược tới 23:59 25/12
  var bar = document.createElement('div');
  bar.id = 'noel-bar';
  bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#111;border-top:1px solid var(--accent);padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;font-family:inherit;color:#f8f7f5;box-shadow:0 -6px 20px rgba(0,0,0,.5);transition:transform .25s;';
  bar.innerHTML = '<div style="flex:1;min-width:0;line-height:1.35;">' +
    '<div style="font-size:12px;color:rgba(248,247,245,0.6);"><b style="color:var(--accent);">GIẢM ' + pt + '%</b> · <s>' + fmt(giaGoc) + '</s></div>' +
    '<div style="font-size:18px;font-weight:700;color:var(--accent);">' + fmt(GIA_NOEL) + '</div><div style="font-size:13px;font-weight:600;color:#f8f7f5;">Còn <span class="noel-dem" style="font-variant-numeric:tabular-nums;color:var(--accent);"></span></div></div>' +
    '<a href="#" id="noel-btn" style="flex:none;background:var(--accent);color:#000;font-weight:700;font-size:14px;padding:11px 16px;border-radius:999px;text-decoration:none;">Đăng ký</a>';
  document.body.appendChild(bar);
  document.body.style.paddingBottom = '80px';
  var dich = document.getElementById('thanh-toan') || open;
  document.getElementById('noel-btn').addEventListener('click', function (e) {
    e.preventDefault();
    if (dich) dich.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // 3d. GoatCounter (tracey.goatcounter.com): đếm từng bước của khách trên từng link
  var trang = (location.pathname.replace(/^\/ig\/?/, '').replace(/\/.*$/, '') || 'goc');
  if (!document.querySelector('script[data-goatcounter]')) {
    window.goatcounter = window.goatcounter || { path: function () { return location.pathname; } };
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://gc.zgo.at/count.js';
    gs.setAttribute('data-goatcounter', 'https://tracey.goatcounter.com/count');
    document.head.appendChild(gs);
  }
  function dem1(ten, lan) {
    if (q) return; // đang xem thử bằng ?ngay= thì không đếm
    lan = lan || 0;
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: 'noel-' + ten + '-' + trang, title: 'Noel ' + ten + ' · ' + trang, event: true });
    } else if (lan < 30) { setTimeout(function () { dem1(ten, lan + 1); }, 500); }
  }
  dem1('xem');
  document.getElementById('noel-btn').addEventListener('click', function () { dem1('bam-dang-ky'); });
  var igb = document.getElementById('noel-ig');
  if (igb) igb.addEventListener('click', function () { dem1('gui-bill'); });
  var qrImg = document.querySelector('img[src="/ig/noel-qr.png"]');
  if (qrImg && 'IntersectionObserver' in window) {
    var thayQR = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { dem1('thay-qr'); thayQR.disconnect(); } });
    }, { threshold: 0.5 });
    thayQR.observe(qrImg);
  }

  var dem = document.querySelectorAll('.noel-dem');
  function chay() {
    var con = HET - (q ? now : new Date());
    if (con <= 0) { location.reload(); return; }
    var h = Math.floor(con / 3600000), m = Math.floor(con / 60000) % 60, sg = Math.floor(con / 1000) % 60;
    var ng = Math.floor(h / 24); h = h % 24;
    var txt = (ng ? ng + ' ngày ' : '') + h + ' giờ ' + (m < 10 ? '0' : '') + m + ' phút ' + (sg < 10 ? '0' : '') + sg + ' giây';
    dem.forEach(function (x) { x.textContent = txt; });
  }
  chay(); if (!q) setInterval(chay, 1000);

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
