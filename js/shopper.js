/* Shopper side, shown in a phone: Screen 3 (explore and storefront), Screen 4 (QR checkout), receipts. */
window.RS = window.RS || {};
RS.screens = RS.screens || {};
RS.actions = RS.actions || {};
(function () {
  var D = RS.data, Q = RS.q, A = RS.art, F = RS.fmt, U = RS.ui, T = RS.date, ic = A.icon;
  var METHOD = { benefit: 'BenefitPay', apple: 'Apple Pay' };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function story(title, text, points, extra) {
    return '<h2 class="st">' + title + '</h2><p>' + text + '</p><ul class="points">' +
      points.map(function (p) { return '<li><span class="si">' + ic(p[0]) + '</span><div><b>' + p[1] + '</b><p class="muted small">' + p[2] + '</p></div></li>'; }).join('') +
      '</ul>' + (extra || '');
  }
  function status(br) {
    var fb = Q.forBrand(br.id);
    if (fb.live.length) { var v = Q.venue(fb.live[0].venue); return '<span class="live"></span>On display at ' + v.name; }
    if (fb.next.length) { var n = Q.venue(fb.next[0].venue); return ic('calendar', 15) + 'At ' + n.name + ' from ' + F.day(fb.next[0].start); }
    return ic('store', 15) + 'Online only right now';
  }

  /* ================= Screen 3a: explore ================= */
  function lists() {
    var q = U.s.q.trim().toLowerCase(), cat = U.s.cat;
    var brands = D.brands.filter(function (b) {
      return (cat === 'all' || b.cat === cat) && (!q || b.name.toLowerCase().indexOf(q) > -1 ||
        b.products.some(function (p) { return p.name.toLowerCase().indexOf(q) > -1; }));
    });
    var live = [];
    brands.forEach(function (b) { Q.forBrand(b.id).live.forEach(function (bk) { live.push(bk); }); });
    var area = U.s.area || 'all';
    live = live.filter(function (bk) { return area === 'all' || Q.venue(bk.venue).area === area; });
    live.sort(function (a, b) { return (b.demo - a.demo) || (a.end - b.end); });
    /* shelves near you, grouped by café */
    var groups = [], byVenue = {};
    live.forEach(function (bk) {
      if (!byVenue[bk.venue]) { byVenue[bk.venue] = []; groups.push(bk.venue); }
      byVenue[bk.venue].push(bk);
    });
    var shelvesHtml = groups.length ? '<div class="sec-h"><h2>Shelves near you</h2><span class="muted small">' + groups.length + (groups.length === 1 ? ' café' : ' cafés') + '</span></div><div class="vlist">' +
      groups.map(function (vid) {
        var v = Q.venue(vid);
        return '<div class="vgroup"><div class="vg-head"><div><h3>' + v.name + '</h3><span class="muted small">' + v.area + ', ' + U.openText(v) + '</span></div><span class="badge b-soft">' + v.type + '</span></div>' +
          byVenue[vid].map(function (bk) {
            var br = Q.brand(bk.brand), sp = Q.space(bk.space);
            return '<a class="shelfrow" href="#shelf-' + sp.id + '">' + U.mark(br) + '<span><b>' + br.name + '</b><span class="muted small">' + sp.name + ', ' + sp.spot.toLowerCase() + '</span></span>' +
              '<span class="minis">' + br.products.slice(0, 3).map(function (p) { return '<span class="mini">' + A.productArt(p, br) + '</span>'; }).join('') + '</span>' + ic('next', 18) + '</a>';
          }).join('') + '</div>';
      }).join('') + '</div>' : '<div class="pin soon"><h3>' + (area === 'all' ? 'No shelves match right now' : 'No shelves in ' + area + ' today') + '</h3><p class="muted small">Try another area or search.</p></div>';
    var liveHtml = live.map(function (bk) {
      var br = Q.brand(bk.brand), v = Q.venue(bk.venue);
      return '<a class="livecard" href="#brand-' + br.id + '">' + A.brandBanner(br) + '<div class="lc"><div class="lc-top">' + U.mark(br) +
        '<div><h3>' + br.name + '</h3><span class="where-line"><span class="live"></span>' + v.name + ', ' + v.area + '</span></div></div>' +
        '<span class="muted small">Until ' + F.day(bk.end) + '</span></div></a>';
    }).join('');
    var brandHtml = brands.map(function (br) {
      return '<a class="bcard" href="#brand-' + br.id + '"><div class="thumb">' + A.productArt(br.products[0], br) + '</div>' +
        '<div><h3>' + br.name + '</h3><span class="muted small">' + U.catName(br.cat) + ', from ' + br.home + '</span>' +
        '<span class="where-line">' + status(br) + '</span></div>' + ic('next', 20) + '</a>';
    }).join('');
    if (!brands.length) return '<div class="pin soon"><h3>Nothing matches “' + U.esc(U.s.q) + '”</h3><p class="muted small">Try a brand name, or a product like “candle”.</p></div>';
    return (live.length ? '<div class="sec-h"><h2>On display now</h2><span class="muted small">' + live.length + ' shelves</span></div><div class="hscroll">' + liveHtml + '</div>' : '') +
      shelvesHtml + '<div class="sec-h"><h2>All local brands</h2><span class="muted small">' + brands.length + '</span></div><div class="blist">' + brandHtml + '</div>';
  }

  RS.screens.explore = function () {
    var cats = [{ id: 'all', name: 'All' }].concat(D.categories).map(function (c) {
      return '<button class="chip" data-action="cat" data-v="' + c.id + '" aria-pressed="' + (U.s.cat === c.id) + '">' + ic(c.id, 16) + c.name + '</button>';
    }).join('');
    return {
      tab: 'explore',
      phone: '<div class="sx"><div class="appbar"><span class="hi"><span class="mark" style="--c:' + RS.accounts.customer.color + '">' + (RS.act.get().guest ? 'G' : 'S') + '</span>' + (RS.act.get().guest ? 'Hi there' : 'Hi Sara') + '</span>' +
        '<label class="area-pick">' + ic('pin', 16) + '<span class="sr">Area</span><select id="area" data-action="area">' +
        ['all'].concat(D.areas).map(function (a) { return '<option value="' + a + '"' + ((U.s.area || 'all') === a ? ' selected' : '') + '>' + (a === 'all' ? 'All areas' : a) + '</option>'; }).join('') +
        '</select></label></div><div class="hello"><h1>What’s on the shelves today</h1><p>Local brands on display at cafés near you</p></div>' +
        '<label class="search">' + ic('search') + '<input id="q" type="search" placeholder="Search brands or products" value="' + U.esc(U.s.q) + '" data-action="q" aria-label="Search brands or products"></label>' +
        '<div class="hscroll" role="group" aria-label="Category">' + cats + '</div>' +
        '<div id="ex-lists" style="display:grid;gap:18px">' + lists() + '</div></div>',
      story: story('Shoppers find local brands in real life',
        'Every brand shows where it is on display today, so shoppers can see, smell and try a product before they buy it.',
        [['lamp', 'Live pins', 'Each card says which café has the brand on its shelf right now.'],
         ['pin', 'Close to home', 'Venues in Adliya, Seef, Saar, Riffa and Muharraq.'],
         ['qr', 'Buy at the shelf', 'Scanning the shelf QR opens checkout on the shopper’s phone.']])
    };
  };
  RS.actions.cat = function (el) { U.s.cat = el.dataset.v; RS.app.render(); };
  RS.actions.q = function (el) { U.s.q = el.value; document.getElementById('ex-lists').innerHTML = lists(); };
  RS.actions.area = function (el) { U.s.area = el.value; document.getElementById('ex-lists').innerHTML = lists(); };

  /* ================= Screen 3c: one shelf, everything on it ================= */
  RS.screens.shelf = function (spaceId) {
    var sp = Q.space(spaceId);
    if (!sp) return RS.screens.explore();
    var v = Q.venue(sp.venue), b = Q.activeOn(spaceId);
    var head = '<div class="sx"><div class="appbar"><a class="iconbtn" href="#explore" aria-label="Back to explore">' + ic('back') + '</a>' +
      '<span class="badge b-soft">' + ic('pin', 15) + v.area + '</span></div>' +
      '<div class="here"><span class="badge">' + ic('lamp', 15) + sp.name + ', ' + sp.spot.toLowerCase() + '</span><h1>' + v.name + '</h1>' +
      '<p>' + U.hours(v) + ', ' + U.openText(v) + '. Try the products in person, then scan the shelf to pay.</p></div>';
    var shelfStory = story('Everything on this shelf',
      'Customers see what’s on a café shelf before they go, with prices and live stock.',
      [['lamp', 'One shelf, one brand', 'Each RaffSpace shelf holds one local brand at a time.'],
       ['box', 'Live stock', 'Counts go down as shoppers scan and pay.'],
       ['qr', 'Pay at the shelf', 'The QR on the stand opens checkout for this shelf.']]);
    if (!b) {
      var nx = Q.nextOn(spaceId);
      return { tab: 'explore', story: shelfStory, phone: head + '<div class="pin soon"><h3>This shelf is free today</h3><p class="muted small">' +
        (nx ? Q.brand(nx.brand).name + ' arrives on ' + F.day(nx.start) + '.' : 'No brand is on display here right now.') + '</p></div></div>' };
    }
    var br = Q.brand(b.brand);
    var products = br.products.map(function (p) {
      var left = Q.stockLeft(b, p);
      return '<div class="pcard">' + A.productArt(p, br) + '<div class="pbody"><span class="pname">' + p.name + '</span><span class="price">' + F.bd(p.price) + '</span>' +
        '<span class="muted small">' + (left ? left + ' on the shelf' : 'Sold out') + '</span></div></div>';
    }).join('');
    return {
      tab: 'explore', story: shelfStory,
      phone: head + '<a class="bcard" href="#brand-' + br.id + '"><div class="thumb">' + A.productArt(br.products[0], br) + '</div>' +
        '<div><h3>' + br.name + '</h3><span class="muted small">' + U.catName(br.cat) + ', from ' + br.home + '</span>' +
        '<span class="where-line"><span class="live"></span>Here until ' + F.day(b.end) + '</span></div>' + ic('next', 20) + '</a>' +
        '<div class="sec-h"><h2>On this shelf</h2><span class="muted small">' + br.products.length + ' products</span></div><div class="pgrid">' + products + '</div>' +
        '<button class="btn btn-wine btn-block" data-action="scan" data-v="' + sp.id + '">' + ic('scan', 20) + 'At the café? Scan the shelf QR</button></div>'
    };
  };

  /* ================= Screen 3b: brand storefront ================= */
  RS.screens.brand = function (id) {
    var br = Q.brand(id);
    if (!br) return RS.screens.explore();
    var fb = Q.forBrand(id), onShelf = fb.live.length > 0;
    var pins = onShelf ? fb.live.map(function (b) { return U.pinCard(b, true); }).join('')
      : '<div class="pin soon"><h3>Not on a shelf today</h3><p class="muted small">' + (fb.next.length ? 'See where it’s coming next, below.' : 'New pop-ups appear here first.') + '</p></div>';
    var next = fb.next.map(function (b) {
      var v = Q.venue(b.venue);
      return '<div class="upc-row"><span><b>' + v.name + '</b><br><span class="muted">' + v.area + '</span></span><span class="nowrap">' + F.range(b.start, b.end) + '</span></div>';
    }).join('');
    var products = br.products.map(function (p) {
      return '<div class="pcard">' + A.productArt(p, br) + '<div class="pbody"><span class="pname">' + p.name + '</span><span class="price">' + F.bd(p.price) + '</span>' +
        (onShelf ? '<span class="muted small">Try it at the shelf</span>' : '') + '</div></div>';
    }).join('');
    return {
      tab: 'explore',
      phone: '<div class="sx"><div class="appbar"><a class="iconbtn" href="#explore" aria-label="Back to explore">' + ic('back') + '</a>' +
        '<span class="badge b-soft">' + ic(br.cat, 15) + U.catName(br.cat) + '</span></div>' +
        '<div class="sf-banner">' + A.brandBanner(br) + '</div>' +
        '<div class="sf-head">' + U.mark(br) + '<div><h1>' + br.name + '</h1><span class="muted small">' + br.ig + ', from ' + br.home + '</span></div></div>' +
        '<p>' + br.story + '</p>' + pins +
        (next ? '<div class="sec-h"><h2>Coming up</h2></div><div class="upc">' + next + '</div>' : '') +
        '<div class="sec-h"><h2>Products</h2><span class="muted small">' + br.products.length + ' items</span></div><div class="pgrid">' + products + '</div></div>',
      story: story(br.name + '’s storefront',
        'A home brand’s page works like a shop window: products online, plus a live pin to the café where shoppers can try them.',
        [['lamp', onShelf ? 'On display now' : 'Not on a shelf today', onShelf ? 'The pin shows the café, the shelf and the last day.' : 'Booking a shelf puts a live pin here straight away.'],
         ['calendar', 'Coming up', fb.next.length ? fb.next.length + ' more pop-up' + (fb.next.length > 1 ? 's' : '') + ' already booked.' : 'Future bookings appear here.'],
         ['tag', 'Real prices', 'The same prices online and on the shelf.']])
    };
  };

  /* ================= Screen 4: scan and pay ================= */
  function cartFor(b) {
    if (!U.s.cart || U.s.cart.booking !== b.id) U.s.cart = { booking: b.id, items: {} };
    return U.s.cart;
  }
  RS.screens.scan = function (spaceId, fromQr) {
    if (fromQr) { RS.act.ensureHero(); spaceId = D.hero.space; }
    var sp = Q.space(spaceId);
    if (!sp) return RS.screens.explore();
    var v = Q.venue(sp.venue), b = Q.activeOn(spaceId);
    var scanStory = story('Checkout without the till',
      'The shopper pays on their own phone. Café staff never ring anything up or touch cash.',
      [['shield', 'Tied to this shelf', 'The QR knows the venue, the shelf and the brand on it today.'],
       ['wallet', 'BenefitPay or Apple Pay', 'Simulated in this prototype; no money moves.'],
       ['receipt', 'A live receipt', 'Staff glance at it if they want to check.']], '<div style="margin-top:4px">' + U.lens('RaffSpace keeps 4% of every QR sale. The brand gets the rest.') + '</div>');
    if (!b) {
      var nx = Q.nextOn(spaceId);
      return {
        tab: 'scan', story: scanStory,
        phone: '<div class="sx"><div class="here"><span class="badge">' + ic('shield', 15) + 'Shelf found</span><h1>You’re at ' + v.name + '</h1><p>' + sp.name + ', ' + sp.spot.toLowerCase() + '.</p></div>' +
          '<div class="pin soon"><h3>This shelf is free today</h3><p class="muted small">' + (nx ? Q.brand(nx.brand).name + ' arrives on ' + F.day(nx.start) + '.' : 'No brand is on display here right now.') + '</p>' +
          '<a class="btn btn-ink btn-block" href="#venue-' + v.id + '">Book this shelf</a></div></div>'
      };
    }
    var br = Q.brand(b.brand), cart = cartFor(b), count = 0, total = 0;
    var rows = br.products.map(function (p) {
      var left = Q.stockLeft(b, p), n = cart.items[p.id] || 0;
      count += n; total += n * p.price;
      return '<div class="item"><div class="thumb">' + A.productArt(p, br) + '</div><div><b class="pname">' + p.name + '</b><small>' + F.bd(p.price) + ', ' + (left ? left + ' on the shelf' : 'sold out') + '</small></div>' +
        '<div class="qty"><button id="m-' + p.id + '" data-action="qty" data-v="' + p.id + '" data-d="-1" aria-label="One less ' + p.name + '"' + (n <= 0 ? ' disabled' : '') + '>' + ic('minus', 18) + '</button>' +
        '<output aria-live="polite">' + n + '</output>' +
        '<button id="p-' + p.id + '" data-action="qty" data-v="' + p.id + '" data-d="1" aria-label="One more ' + p.name + '"' + (n >= left ? ' disabled' : '') + '>' + ic('plus', 18) + '</button></div></div>';
    }).join('');
    var fee = Math.round(total * D.txFee), off = count ? '' : ' disabled';
    return {
      tab: 'scan', story: scanStory,
      phone: '<div class="sx"><div class="here"><span class="badge">' + ic('shield', 15) + 'Shelf verified</span><h1>You’re at ' + v.name + '</h1>' +
        '<p>' + sp.name + ', ' + sp.spot.toLowerCase() + '. ' + br.name + ' is on display here until ' + F.day(b.end) + '.</p></div>' +
        '<div class="sec-h"><h2>What are you taking?</h2></div><div class="items">' + rows + '</div>' +
        '<div class="paybar"><div class="paytotal"><span>' + count + (count === 1 ? ' item' : ' items') + '</span><span>' + F.bd(total) + '</span></div>' +
        (count ? U.lens('RaffSpace keeps 4%, ' + F.bd(fee) + '. ' + br.name + ' receives ' + F.bd(total - fee) + '.') : '') +
        '<div class="paybtns"><button class="btn pay-benefit" data-action="pay" data-v="benefit"' + off + '>BenefitPay</button>' +
        '<button class="btn pay-apple" data-action="pay" data-v="apple"' + off + '>Apple Pay</button></div>' +
        '<p class="demo-line">Demo payment: no money moves.</p></div></div>'
    };
  };
  RS.actions.qty = function (el) {
    var p = el.dataset.v, cart = U.s.cart;
    cart.items[p] = Math.max(0, (cart.items[p] || 0) + (+el.dataset.d));
    RS.app.render();
  };

  function host() { return document.querySelector('.device-in') || document.body; }
  RS.actions.pay = function (el) {
    if (U.s.busy) return;
    var cart = U.s.cart, b = Q.booking(cart.booking);
    var items = Object.keys(cart.items).filter(function (k) { return cart.items[k] > 0; }).map(function (k) { return [k, cart.items[k]]; });
    if (!b || !items.length) return;
    U.s.busy = true;
    var m = el.dataset.v, total = items.reduce(function (n, it) { return n + Q.product(it[0]).price * it[1]; }, 0);
    var box = document.createElement('div');
    box.innerHTML = '<div class="scrim"></div><div class="sheet" role="status"><span class="spin"></span><b>Confirming with ' + METHOD[m] + '…</b><span class="rc-amount" style="font-size:30px">' + F.bd(total) + '</span><span class="muted small">Demo payment: no money moves</span></div>';
    host().appendChild(box);
    setTimeout(function () {
      var id = RS.act.sell({ space: b.space, booking: b.id, items: items, method: m });
      U.s.cart = {}; U.s.busy = false;
      box.remove();
      U.go('receipt-' + id);
    }, reduced ? 400 : 1400);
  };

  /* simulated camera scan, used on the laptop */
  function defaultShelf() {
    var mine = Q.bookings().filter(function (b) { return b.demo && (Q.activeOn(b.space) || {}).id === b.id; });
    if (mine.length) return mine[mine.length - 1].space;
    return Q.activeOn(D.hero.space) ? D.hero.space : 'fanar-b';
  }
  RS.actions.scan = function (el) {
    if (U.s.busy) return;
    U.s.busy = true;
    var spaceId = el.dataset.v || defaultShelf(), sp = Q.space(spaceId), v = Q.venue(sp.venue);
    var box = document.createElement('div');
    box.className = 'ov';
    box.setAttribute('role', 'status');
    box.innerHTML = '<div><div class="vf"><b></b><b></b><b></b><b></b><span class="line"></span>' + ic('qr', 110) + '</div>' +
      '<p id="vf-text"><b>Point at the QR on the shelf</b></p><p class="small" style="color:#D9CCC4;margin-top:6px">Simulated on the laptop. On a real phone, the camera opens this page.</p></div>';
    host().appendChild(box);
    setTimeout(function () {
      box.querySelector('.vf').classList.add('found');
      box.querySelector('#vf-text').innerHTML = '<b>Found: ' + sp.name + ' at ' + v.name + '</b>';
    }, reduced ? 150 : 900);
    setTimeout(function () { U.s.busy = false; box.remove(); U.go('scan-' + spaceId); }, reduced ? 400 : 1500);
  };

  /* ================= Receipt ================= */
  RS.screens.receipt = function (id) {
    var s = Q.sale(id);
    if (!s) return RS.screens.receipts();
    var v = Q.venue(s.venue), sp = Q.space(s.space), br = Q.brand(s.brand), when = new Date(s.time);
    var lines = s.items.map(function (it) {
      var p = Q.product(it[0]);
      return '<div class="sumrow"><span>' + it[1] + ' × ' + p.name + '</span><b>' + F.bd(p.price * it[1]) + '</b></div>';
    }).join('');
    var ringText = 'Verified by RaffSpace · live receipt ·';
    return {
      tab: 'receipts',
      phone: '<div class="sx"><div class="receipt">' + A.awning(12) + '<div class="rc-top">' +
        '<div class="seal"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="ringp" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs>' +
        '<circle cx="60" cy="60" r="58" fill="none" stroke="#6A1826" stroke-width="2"/><circle cx="60" cy="60" r="37" fill="#FFFFFF" stroke="#6A1826" stroke-width="1.5" stroke-dasharray="3 3"/>' +
        '<text><textPath href="#ringp" xlink:href="#ringp" textLength="292" lengthAdjust="spacing">' + ringText + '</textPath></text></svg>' +
        '<img src="assets/img/raffspace-logo-white.png" alt=""></div>' +
        '<span class="badge b-glow">' + ic('check', 15) + 'Paid with ' + METHOD[s.method] + '</span>' +
        '<div class="rc-amount">' + F.bd(s.total) + '</div><div class="rc-clock" id="rc-clock">' + F.clock(new Date()) + '</div>' +
        '<span class="muted small">Live time. Paid ' + F.day(when) + ' at ' + F.clock(when).replace(/:\d\d (AM|PM)$/, ' $1') + '</span></div>' +
        '<div class="rc-rows"><div class="sumrow"><span>Receipt</span><b>' + s.id + '</b></div>' +
        '<div class="sumrow"><span>Where</span><b>' + v.name + '</b></div><div class="sumrow"><span>Shelf</span><b>' + sp.name + ', ' + br.name + '</b></div>' +
        lines + '<div class="sumrow total"><span>Total</span><b>' + F.bd(s.total) + '</b></div></div>' +
        '<div class="note note-ok rc-show">' + ic('shield', 18) + '<span>Show this to staff if asked. The clock and the seal keep moving, so a screenshot can’t pass as a receipt.</span></div></div>' +
        U.lens('RaffSpace earned ' + F.bd(s.fee) + ' on this sale (4%). ' + br.name + ' receives ' + F.bd(s.total - s.fee) + '.') +
        '<a class="btn btn-line btn-block" href="#brand-' + br.id + '">Back to ' + br.name + '</a></div>',
      story: story('Paid, with proof',
        'The receipt lives on the shopper’s phone. Staff can check it at a glance, and nobody touched cash or the till.',
        [['clock', 'Live clock', 'The time ticks every second, so an old screenshot gives itself away.'],
         ['receipt', 'Itemised', 'The venue, shelf, brand and items, with a receipt number.'],
         ['chart', 'Counted for the host', 'The sale shows up on the café’s dashboard straight away.']])
    };
  };

  RS.screens.receipts = function () {
    var mine = Q.sales().filter(function (s) { return s.demo; });
    var list = mine.map(function (s) {
      var br = Q.brand(s.brand), v = Q.venue(s.venue);
      return '<a class="bcard" href="#receipt-' + s.id + '"><div class="thumb">' + A.productArt(Q.product(s.items[0][0]), br) + '</div>' +
        '<div><h3>' + br.name + '</h3><span class="muted small">' + v.name + ', ' + F.ago(s.time) + '</span><span class="where-line"><b>' + F.bd(s.total) + '</b></span></div>' + ic('next', 20) + '</a>';
    }).join('');
    return {
      tab: 'receipts',
      phone: '<div class="sx"><div class="hello"><h1>Your receipts</h1><p>Purchases you made by scanning a shelf</p></div>' +
        (list ? '<div class="blist">' + list + '</div>' : '<div class="pin soon"><h3>No purchases yet</h3><p class="muted small">Scan the QR on a RaffSpace shelf to buy something.</p></div>') + '</div>',
      story: story('Every purchase, in one place',
        'Shoppers keep their RaffSpace receipts, which makes returns and repeat buys simple for small brands.',
        [['receipt', 'Receipts', 'Each one opens the live receipt again.'], ['store', 'Brands', 'One tap back to the brand’s storefront.']])
    };
  };
})();
