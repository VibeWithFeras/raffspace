/* Small shared pieces used by every screen. */
window.RS = window.RS || {};
(function () {
  var A = RS.art, Q = RS.q, F = RS.fmt;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function dots(n) {
    var s = '<span class="dots" role="img" aria-label="Footfall ' + n + ' out of 5">';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return s + '</span>';
  }
  function mark(b) { return '<span class="mark" style="--c:' + b.color + '" aria-hidden="true">' + b.name.charAt(0) + '</span>'; }
  function catName(id) { return Q.cat(id).name; }
  function lens(text) { return '<div class="lens-note">' + A.icon('eye', 18) + '<span>' + text + '</span></div>'; }
  function hours(v) { return F.hour(v.open) + ' – ' + F.hour(v.close); }
  function openText(v) { return Q.isOpen(v) ? 'open now' : 'closed now'; }

  /* The live pin: where a brand is on display, or will be next. */
  function pinCard(b, scanButton) {
    var v = Q.venue(b.venue), sp = Q.space(b.space), live = b.start <= RS.date.today();
    return '<div class="pin' + (live ? '' : ' soon') + '">' +
      '<div class="pin-top"><span class="badge ' + (live ? 'b-glow' : 'b-soft') + '">' + (live ? '<span class="live"></span>On display now' : 'Coming up') + '</span>' +
      '<span class="muted small nowrap">' + (live ? 'Until ' + F.day(b.end) + ', ' + F.hour(v.close) : 'From ' + F.day(b.start)) + '</span></div>' +
      '<h3>' + v.name + ', ' + v.area + '</h3>' +
      '<div class="rows"><span>' + A.icon('lamp', 18) + sp.name + ', ' + sp.spot.toLowerCase() + '</span>' +
      '<span>' + A.icon('clock', 18) + hours(v) + ', ' + openText(v) + '</span></div>' +
      (scanButton && live ? '<button class="btn btn-wine btn-block" data-action="scan" data-v="' + sp.id + '">' + A.icon('scan', 20) + 'At the café? Scan the shelf QR</button>' : '') +
      '</div>';
  }

  /* A real QR code when the small QR library has loaded; a drawn one otherwise. */
  function qrSvg(text) {
    try {
      if (window.qrcode) {
        var q = window.qrcode(0, 'M');
        q.addData(text); q.make();
        return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      }
    } catch (e) { }
    return A.icon('qr', 140);
  }
  function publicUrl(hash) { return (RS.data.publicUrl || location.href.split('#')[0]) + '#' + hash; }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function go(hash) {
    if (location.hash === '#' + hash) RS.app.render();
    else location.hash = hash;
  }

  RS.ui = {
    esc: esc, dots: dots, mark: mark, catName: catName, lens: lens, hours: hours, openText: openText,
    pinCard: pinCard, qrSvg: qrSvg, publicUrl: publicUrl, toast: toast, go: go,
    /* screen memory: filters, the booking being built, the shopper's basket */
    s: { f: { area: 'all', kind: 'any', max: 45, fit: true, sort: 'featured' }, b: null, cart: {}, q: '', cat: 'all', busy: false }
  };
})();
