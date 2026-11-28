/* Business user, brand mode: where the brand's products are on display, and what they sell. */
window.RS = window.RS || {};
RS.screens = RS.screens || {};
(function () {
  var D = RS.data, Q = RS.q, A = RS.art, F = RS.fmt, U = RS.ui, ic = A.icon;

  function shelfCard(b, br) {
    var v = Q.venue(b.venue), sp = Q.space(b.space);
    var rows = br.products.map(function (p) {
      var left = Q.stockLeft(b, p);
      return '<div class="stock-row"><span class="thumb">' + A.productArt(p, br) + '</span><span><b class="pname">' + p.name + '</b><br><span class="muted small">' + F.bd(p.price) + '</span></span>' +
        '<span class="stock-n"><span class="nowrap"><b>' + left + '</b> of ' + p.stock + ' left</span><span class="bar"><span style="left:0;width:' + (left / p.stock * 100) + '%"></span></span></span></div>';
    }).join('');
    return '<div class="shelfcard"><div class="pin-top"><span class="badge b-glow"><span class="live"></span>On display now</span><span class="muted small nowrap">Until ' + F.day(b.end) + '</span></div>' +
      '<h3>' + v.name + ', ' + v.area + '</h3><span class="muted small">' + sp.name + ', ' + sp.spot.toLowerCase() + '</span>' + rows +
      '<a class="btn btn-line btn-s" href="#shelf-' + sp.id + '">See this shelf as a customer ' + ic('arrow', 16) + '</a></div>';
  }

  RS.screens.shelves = function () {
    var br = Q.brand(RS.act.get().brand), fb = Q.forBrand(br.id), live = fb.live, next = fb.next;
    var mine = Q.sales().filter(function (s) { return s.brand === br.id; });
    var week = mine.filter(function (s) { return s.time >= Date.now() - 7 * 864e5; });
    var gross = week.reduce(function (n, s) { return n + s.total; }, 0), fee = week.reduce(function (n, s) { return n + s.fee; }, 0);
    var allFees = mine.reduce(function (n, s) { return n + s.fee; }, 0);
    var upcoming = next.map(function (b) {
      var v = Q.venue(b.venue), sp = Q.space(b.space);
      return '<div class="upc-row"><span><b>' + v.name + '</b><br><span class="muted">' + sp.name + ', ' + v.area + '</span></span><span class="nowrap">' + F.range(b.start, b.end) + '</span></div>';
    }).join('');
    var feed = mine.slice(0, 6).map(function (s) {
      var v = Q.venue(s.venue), n = s.items.reduce(function (k, it) { return k + it[1]; }, 0);
      var what = s.items.map(function (it) { return it[1] + ' × ' + Q.product(it[0]).name; }).join(', ');
      return '<li class="' + (s.demo ? 'fresh' : '') + '"><span class="fi">' + ic('qr', 18) + '</span><span><b>' + what + '</b> at ' + v.name +
        ' <b class="nowrap">+' + F.bd(s.total - s.fee) + '</b></span><time>' + F.ago(s.time) + '</time></li>';
    }).join('');
    return '<section class="hhead"><div><span class="badge b-soft">' + ic('store', 15) + 'Brand dashboard</span><h1>' + br.name + '</h1>' +
      '<p class="muted" style="margin-top:6px">Where your products are on display today, and what they’re selling.</p></div>' +
      '<a class="btn btn-wine" href="#compare">' + ic('search', 18) + 'Find a shelf</a></section>' +
      '<section class="kpis">' +
      '<div class="kpi lead"><span class="lbl">' + ic('lamp', 18) + 'On display now</span><div class="big">' + live.length + (live.length === 1 ? ' shelf' : ' shelves') + '</div>' +
      '<span class="sub">' + (live.length ? live.map(function (b) { return Q.venue(b.venue).name; }).join(', ') : 'Not on a café shelf today') + '</span></div>' +
      '<div class="kpi"><span class="lbl">' + ic('qr', 18) + 'QR sales, last 7 days</span><div class="big">' + week.length + (week.length === 1 ? ' sale' : ' sales') + '</div><span class="sub">' + F.bd(gross) + ' sold at the shelf</span></div>' +
      '<div class="kpi"><span class="lbl">' + ic('wallet', 18) + 'You received</span><div class="big">' + F.bd(gross - fee) + '</div><span class="sub">After RaffSpace’s 4% (' + F.bd(fee) + ')</span></div>' +
      '<div class="kpi"><span class="lbl">' + ic('calendar', 18) + 'Next pop-up</span><div class="big">' + (next.length ? F.day(next[0].start) : 'None yet') + '</div>' +
      '<span class="sub">' + (next.length ? Q.venue(next[0].venue).name : 'Book a shelf to plan one') + '</span></div></section>' +
      '<section class="hgrid"><div class="panel"><div class="panel-h"><h2>Your shelves</h2><span class="muted small">Stock left is counted from QR sales</span></div>' +
      (live.length ? '<div class="shelfcards">' + live.map(function (b) { return shelfCard(b, br); }).join('') + '</div>'
        : '<div class="empty"><p><b>You’re not on a café shelf today.</b></p><p class="small" style="margin:6px 0 14px">Compare venues across Bahrain and book a shelf in under a minute.</p><a class="btn btn-wine" href="#compare">Find a shelf ' + ic('arrow', 18) + '</a></div>') +
      (upcoming ? '<h3 style="margin:20px 0 10px">Coming up</h3><div class="upc">' + upcoming + '</div>' : '') +
      '<div style="margin-top:14px">' + U.lens('RaffSpace keeps 4% of your shelf sales (' + F.bd(allFees) + ' so far). The 15% booking fee comes out of the café’s share, not yours.') + '</div></div>' +
      '<div style="display:grid;gap:18px"><div class="panel"><div class="panel-h"><h2>Recent sales</h2><span class="muted small">After RaffSpace’s 4%</span></div>' +
      (feed ? '<ul class="feed">' + feed + '</ul>' : '<p class="muted">No sales yet. They appear here as soon as a shopper scans and pays.</p>') + '</div>' +
      '<div class="panel"><div class="panel-h"><h2>Your storefront</h2></div><p class="muted small" style="margin-bottom:12px">' + br.story + '</p>' +
      '<a class="btn btn-line btn-block" href="#brand-' + br.id + '">See it as a customer ' + ic('arrow', 18) + '</a></div></div></section>';
  };
})();
