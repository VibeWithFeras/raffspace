/* Brand side: Screen 1 (compare venues), Screen 2 (book a space) and the booking confirmation. */
window.RS = window.RS || {};
RS.screens = RS.screens || {};
RS.actions = RS.actions || {};
(function () {
  var D = RS.data, Q = RS.q, A = RS.art, F = RS.fmt, U = RS.ui, T = RS.date, ic = A.icon;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function me() { return Q.brand(RS.act.get().brand); }
  function rerender() { RS.app.render(); }

  /* ================= Screen 1: compare venues ================= */
  function rows() {
    var f = U.s.f, cat = me().cat;
    var list = D.venues.map(function (v) {
      var sp = v.spaces.filter(function (s) { return f.kind === 'any' || s.kind === f.kind; });
      if (!sp.length) return null;
      return {
        v: v,
        week: Math.min.apply(null, sp.map(function (s) { return s.week; })),
        month: Math.min.apply(null, sp.map(function (s) { return s.month; })),
        free: v.spaces.filter(function (s) { return !Q.activeOn(s.id); }).length,
        fit: v.accepts.indexOf(cat) > -1
      };
    }).filter(function (r) {
      return r && (f.area === 'all' || r.v.area === f.area) && r.week <= f.max * 1000 && (!f.fit || r.fit);
    });
    var by = {
      featured: function (a, b) { return (b.v.featured - a.v.featured) || (b.v.visitors - a.v.visitors); },
      price: function (a, b) { return a.week - b.week; },
      footfall: function (a, b) { return b.v.visitors - a.v.visitors; }
    };
    return list.sort(by[f.sort]);
  }

  function vcard(r) {
    var v = r.v, cat = U.catName(me().cat).toLowerCase();
    var save = Math.round((1 - r.month / (D.shop.min * 1000)) * 100);
    return '<article class="vcard">' +
      '<div class="art">' + A.venueArt(v) + (v.featured ? '<span class="badge b-wine">Featured</span>' : '') + '</div>' +
      '<div class="vbody">' +
      '<div><h3>' + v.name + '</h3><div class="vline"><span>' + ic('pin', 16) + v.area + '</span><span>' + ic('store', 16) + v.type + '</span></div></div>' +
      '<div class="vline">' + U.dots(v.footfall) + '<span>' + ic('people', 16) + '~' + v.visitors + ' visitors a day</span></div>' +
      '<div class="rents"><div class="rent"><small>Weekly from</small><b>' + F.bd(r.week) + '</b></div><div class="rent"><small>Monthly from</small><b>' + F.bd(r.month) + '</b></div></div>' +
      (r.fit ? '<div class="fit yes">' + ic('check', 18) + 'Takes ' + cat + ', ' + save + '% less than a shop unit</div>'
             : '<div class="fit no">' + ic('info', 18) + 'Doesn’t take ' + cat + '</div>') +
      (v.featured ? U.lens('Featured placement is the Pro tier: ' + v.name + ' pays RaffSpace ' + F.bd(D.proFee) + ' a month.') : '') +
      '<div class="vfoot"><span class="muted small">' + r.free + ' of ' + v.spaces.length + ' spaces free now</span>' +
      '<a class="btn btn-ink btn-s" href="#venue-' + v.id + '">View spaces ' + ic('arrow', 18) + '</a></div>' +
      '</div></article>';
  }

  function results() {
    var list = rows(), free = list.reduce(function (n, r) { return n + r.free; }, 0);
    if (!list.length) {
      return '<div class="panel empty"><p>No venues match these filters.</p><button class="btn btn-line btn-s" data-action="f-clear" style="margin-top:12px">Clear filters</button></div>';
    }
    return '<div class="rhead"><span><b>' + list.length + (list.length === 1 ? ' venue' : ' venues') + '</b> with ' + free + ' spaces free now</span>' +
      '<span class="small">Sample venues and brands for this prototype</span></div>' +
      '<div class="vgrid">' + list.map(vcard).join('') + '</div>';
  }

  function bench() {
    var shelves = [], racks = [];
    D.venues.forEach(function (v) { v.spaces.forEach(function (s) { (s.kind === 'rack' ? racks : shelves).push(s.month / 1000); }); });
    function row(label, lo, hi, cls, text) {
      var left = lo / D.shop.max * 100, width = Math.max((hi - lo) / D.shop.max * 100, 1.2);
      return '<div class="brow"><span>' + label + '</span><div class="bar"><span class="' + cls + '" style="left:' + left + '%;width:' + width + '%"></span></div><b>' + text + '</b></div>';
    }
    var sLo = Math.min.apply(null, shelves), sHi = Math.max.apply(null, shelves), rLo = Math.min.apply(null, racks), rHi = Math.max.apply(null, racks);
    return '<h2>What a month in front of shoppers costs</h2>' +
      row('Shop or mall unit', D.shop.min, D.shop.max, 'shopbar', 'BD 400–2,000+') +
      row('RaffSpace shelf', sLo, sHi, '', 'BD ' + sLo + '–' + sHi) +
      row('RaffSpace rack', rLo, rHi, '', 'BD ' + rLo + '–' + rHi) +
      '<div class="scale"><span>BD 0</span><span>BD 1,000</span><span>BD 2,000</span></div>';
  }

  function filters() {
    var f = U.s.f, cat = U.catName(me().cat).toLowerCase();
    var areas = ['all'].concat(D.areas).map(function (a) {
      return '<button class="chip" data-action="f-area" data-v="' + a + '" aria-pressed="' + (f.area === a) + '">' + (a === 'all' ? 'All areas' : a) + '</button>';
    }).join('');
    var kinds = [['any', 'Any'], ['shelf', 'Single shelf'], ['rack', 'Corner rack']].map(function (k) {
      return '<button data-action="f-kind" data-v="' + k[0] + '" aria-pressed="' + (f.kind === k[0]) + '">' + k[1] + '</button>';
    }).join('');
    var sorts = [['featured', 'Featured first'], ['price', 'Lowest price'], ['footfall', 'Most visitors']].map(function (s) {
      return '<option value="' + s[0] + '"' + (f.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
    }).join('');
    return '<div class="fgroup" role="group" aria-label="Area">' + areas + '</div>' +
      '<div class="fgroup"><b>Space</b><div class="seg" role="group" aria-label="Space type">' + kinds + '</div></div>' +
      '<div class="fgroup"><label for="fmax"><b>Budget</b></label><input id="fmax" type="range" min="25" max="45" step="5" value="' + f.max + '" data-action="f-max"><output id="fmax-out" for="fmax">Up to BD ' + f.max + '/week</output></div>' +
      '<label class="fgroup"><input id="ffit" type="checkbox" data-action="f-fit"' + (f.fit ? ' checked' : '') + '> Only venues that take ' + cat + '</label>' +
      '<div class="fgroup"><label for="fsort"><b>Sort</b></label><select id="fsort" data-action="f-sort">' + sorts + '</select></div>';
  }

  RS.screens.compare = function () {
    var b = me();
    return '<section class="hero1"><div><h1>Find a shelf for your brand</h1>' +
      '<p>Compare cafés, restaurants, salons and studios across Bahrain, with weekly and monthly rent side by side, then book a space in under a minute.</p>' +
      '<div class="as">' + U.mark(b) + '<span>Booking as <b>' + b.name + '</b></span>' +
      '<span class="badge b-soft">' + ic(b.cat, 16) + U.catName(b.cat) + '</span></div></div>' +
      '<div class="panel bench">' + bench() + '</div></section>' +
      '<div class="panel filters">' + filters() + '</div>' +
      '<div id="results">' + results() + '</div>';
  };

  RS.actions['f-area'] = function (el) { U.s.f.area = el.dataset.v; rerender(); };
  RS.actions['f-kind'] = function (el) { U.s.f.kind = el.dataset.v; rerender(); };
  RS.actions['f-fit'] = function (el) { U.s.f.fit = el.checked; rerender(); };
  RS.actions['f-sort'] = function (el) { U.s.f.sort = el.value; rerender(); };
  RS.actions['f-clear'] = function () { U.s.f = { area: 'all', kind: 'any', max: 45, fit: true, sort: 'featured' }; rerender(); };
  RS.actions['f-max'] = function (el) {
    U.s.f.max = +el.value;
    document.getElementById('fmax-out').textContent = 'Up to BD ' + el.value + '/week';
    document.getElementById('results').innerHTML = results();
  };
  RS.actions['as-brand'] = function (el) { RS.act.get().brand = el.value; RS.act.save(); U.s.b = null; rerender(); };

  /* ================= Screen 2: book a space ================= */
  function firstFree(spaceId) {
    var a = Q.activeOn(spaceId);
    return a ? T.addDays(a.end, 1) : T.today();
  }
  function setup(v) {
    var s = U.s.b;
    if (!s || s.venue !== v.id) {
      var pick = v.spaces.filter(function (sp) { return !Q.activeOn(sp.id); })[0] || v.spaces[0];
      s = U.s.b = { venue: v.id, space: pick.id, plan: 'week', units: 2, start: T.iso(firstFree(pick.id)), agree: false };
    }
    return s;
  }
  function calc(s) {
    var sp = Q.space(s.space), days = s.plan === 'week' ? 7 * s.units : 30 * s.units;
    var start = T.parseIso(s.start), rent = s.units * (s.plan === 'week' ? sp.week : sp.month), fee = Math.round(rent * D.commission);
    return {
      sp: sp, days: days, start: start, end: T.addDays(start, days - 1), rent: rent, fee: fee, payout: rent - fee,
      deposit: D.deposit[sp.kind], clash: Q.overlaps(sp.id, start, days), past: start < T.today()
    };
  }
  function spaceButton(sp, s) {
    var act = Q.activeOn(sp.id), nxt = Q.nextOn(sp.id);
    var st = act ? ic('calendar', 16) + 'Booked until ' + F.day(act.end)
      : nxt ? ic('check', 16) + 'Free now, booked from ' + F.day(nxt.start)
      : ic('check', 16) + 'Free now';
    return '<button class="space" id="sp-' + sp.id + '" data-action="pick-space" data-v="' + sp.id + '" aria-pressed="' + (s.space === sp.id) + '">' +
      '<b>' + sp.name + '</b><span class="muted small">' + sp.spot + '</span>' +
      '<span class="price">' + F.bd(sp.week) + ' a week</span><span class="st">' + st + '</span></button>';
  }
  function calendar(s, c) {
    var t = T.today(), booked = Q.onSpace(s.space), out = '';
    function isBooked(d) { return booked.some(function (b) { return b.start <= d && d <= b.end; }); }
    var dows = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (d) { return '<span class="dow">' + d + '</span>'; }).join('');
    for (var m = 0; m < 2; m++) {
      var first = new Date(t.getFullYear(), t.getMonth() + m, 1), count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      out += '<div><h4>' + MONTHS[first.getMonth()] + ' ' + first.getFullYear() + '</h4><div class="days">' + dows;
      for (var k = 0; k < first.getDay(); k++) out += '<span class="day blank"></span>';
      for (var d = 1; d <= count; d++) {
        var date = new Date(first.getFullYear(), first.getMonth(), d), cls = ['day'], off = false, bk = isBooked(date);
        if (date < t) { cls.push('past'); off = true; } else if (bk) { cls.push('booked'); off = true; }
        if (date >= c.start && date <= c.end) cls.push(bk ? 'clash' : (T.sameDay(date, c.start) ? 'sel' : 'inrange'));
        if (T.sameDay(date, t)) cls.push('today');
        out += '<button class="' + cls.join(' ') + '" id="d-' + T.iso(date) + '" data-action="pick-day" data-v="' + T.iso(date) + '"' + (off ? ' disabled' : '') +
          ' aria-label="' + d + ' ' + MONTHS[date.getMonth()] + (off ? ', not available' : '') + '"' + (T.sameDay(date, c.start) ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
      }
      out += '</div></div>';
    }
    return out;
  }

  RS.screens.venue = function (id) {
    var v = Q.venue(id);
    if (!v) return RS.screens.compare();
    var s = setup(v), c = calc(s), b = me(), fit = v.accepts.indexOf(b.cat) > -1;
    var unit = s.plan === 'week' ? 'week' : 'month', max = s.plan === 'week' ? 8 : 6;
    var ok = s.agree && fit && !c.clash && !c.past;
    var accepted = v.accepts.map(function (k) { return '<span class="badge b-line">' + ic(k, 15) + U.catName(k) + '</span>'; }).join('');
    var warn = !fit ? '<div class="note note-warn">' + ic('info', 18) + '<span>' + v.name + ' doesn’t take ' + U.catName(b.cat).toLowerCase() + '. Pick another venue or switch brand on the compare screen.</span></div>'
      : c.clash ? '<div class="note note-warn">' + ic('info', 18) + '<span>These dates overlap another booking. Pick a start date after the crossed-out days.</span></div>'
      : '<div class="note note-ok">' + ic('check', 18) + '<span>' + U.catName(b.cat) + ' are approved at this venue.</span></div>';
    return '<a class="back" href="#compare">' + ic('back', 18) + 'All venues</a>' +
      '<section class="vhead"><div class="art">' + A.venueArt(v) + '</div><div>' +
      (v.featured ? '<span class="badge b-wine">Featured</span> ' : '') + '<span class="badge b-soft">' + v.type + '</span>' +
      '<h1>' + v.name + '</h1><div class="facts">' +
      '<div class="fact">' + ic('pin') + '<div><b>' + v.area + '</b><span class="muted small">Bahrain</span></div></div>' +
      '<div class="fact">' + ic('clock') + '<div><b>' + U.hours(v) + '</b><span class="muted small">Every day, ' + U.openText(v) + '</span></div></div>' +
      '<div class="fact">' + ic('people') + '<div><b>~' + v.visitors + ' visitors a day</b>' + U.dots(v.footfall) + ' <span class="muted small">Venue-reported, checked against QR scans</span></div></div>' +
      '<div class="fact">' + ic('shield') + '<div><b>Packaged, non-perishable only</b><span class="muted small">A refundable deposit protects the host</span></div></div>' +
      '</div><h4>Accepted here</h4><div class="chips" style="margin-top:8px">' + accepted + '</div></div></section>' +

      '<section class="bookgrid"><div>' +
      '<div class="panel"><div class="panel-h"><h2>Pick a space</h2><span class="muted small">' + v.spaces.length + ' display spaces</span></div>' +
      '<div class="spaces">' + v.spaces.map(function (sp) { return spaceButton(sp, s); }).join('') + '</div>' +
      '<div class="dwrap">' + A.spaceDiagram(c.sp) + '<div><h3>' + c.sp.name + ', ' + c.sp.spot.toLowerCase() + '</h3>' +
      '<p class="muted" style="margin:6px 0 10px">' + c.sp.w + ' × ' + c.sp.d + ' × ' + c.sp.h + ' cm of display space' + (c.sp.kind === 'rack' ? ' over three levels' : '') + ', with a RaffSpace QR stand.</p>' +
      '<p><b class="nowrap">' + F.bd(c.sp.week) + '</b> a week, or <b class="nowrap">' + F.bd(c.sp.month) + '</b> a month</p></div></div></div>' +

      '<div class="panel"><div class="panel-h"><h2>Choose your dates</h2><span class="muted small">Tap a start day</span></div>' +
      '<div class="plan"><div class="seg" role="group" aria-label="Rental plan">' +
      '<button id="plan-week" data-action="plan" data-v="week" aria-pressed="' + (s.plan === 'week') + '">Weekly</button>' +
      '<button id="plan-month" data-action="plan" data-v="month" aria-pressed="' + (s.plan === 'month') + '">Monthly</button></div>' +
      '<div class="stepper"><button id="u-dec" data-action="units" data-v="-1" aria-label="Shorter"' + (s.units <= 1 ? ' disabled' : '') + '>' + ic('minus', 18) + '</button>' +
      '<output aria-live="polite">' + s.units + ' ' + unit + (s.units > 1 ? 's' : '') + '</output>' +
      '<button id="u-inc" data-action="units" data-v="1" aria-label="Longer"' + (s.units >= max ? ' disabled' : '') + '>' + ic('plus', 18) + '</button></div>' +
      '<span class="muted small">' + F.range(c.start, c.end) + '</span></div>' +
      '<div class="cal">' + calendar(s, c) + '</div>' +
      '<div class="legend"><span><i style="background:var(--wine)"></i>Start</span><span><i style="background:var(--wine-tint)"></i>Your dates</span>' +
      '<span><i style="background:repeating-linear-gradient(-45deg,#EDE2D6 0 3px,#F8F1E7 3px 6px)"></i>Already booked</span></div></div>' +
      '</div>' +

      '<aside class="panel summary"><h2>Booking summary</h2><div class="sumrows">' +
      '<div class="sumrow"><span>Space</span><b>' + c.sp.name + '</b></div>' +
      '<div class="sumrow"><span>Dates</span><b>' + F.range(c.start, c.end) + '</b></div>' +
      '<div class="sumrow"><span>Rent, ' + s.units + ' × ' + F.bd(s.plan === 'week' ? c.sp.week : c.sp.month) + '</span><b>' + F.bd(c.rent) + '</b></div>' +
      '<div class="sumrow"><span>Refundable deposit</span><b>' + F.bd(c.deposit) + '</b></div>' +
      '<div class="sumrow total"><span>Due today</span><b>' + F.bd(c.rent + c.deposit) + '</b></div></div>' + warn +
      U.lens('RaffSpace keeps 15% of the rent, ' + F.bd(c.fee) + '. ' + v.name + ' receives ' + F.bd(c.payout) + '.') +
      '<label class="agree"><input id="agree" type="checkbox" data-action="agree"' + (s.agree ? ' checked' : '') + '><span>I agree to the RaffSpace display terms for ' + b.name + '.</span></label>' +
      '<details class="terms"><summary>Read the terms</summary><ul>' +
      '<li>RaffSpace holds the deposit and refunds it within 3 days of your last day, less any agreed damage.</li>' +
      '<li>Only packaged, non-perishable products in the categories this venue accepts.</li>' +
      '<li>Drop off on your start day; collect unsold stock on your last day before closing.</li>' +
      '<li>Shoppers pay by QR. RaffSpace keeps 4% of each sale and pays you the rest weekly.</li>' +
      '<li>Cancel up to 48 hours before your start day for a full refund.</li></ul></details>' +
      '<button class="btn btn-wine btn-block" id="book-btn" data-action="book"' + (ok ? '' : ' disabled') + '>Book and pay ' + F.bd(c.rent + c.deposit) + '</button>' +
      '<p class="demo-line">' + (ok ? 'Demo payment: no money moves.' : 'Tick the terms to book. Demo payment: no money moves.') + '</p></aside></section>';
  };

  RS.actions['pick-space'] = function (el) {
    var s = U.s.b; s.space = el.dataset.v;
    var c = calc(s);
    if (c.clash) s.start = T.iso(firstFree(s.space));
    rerender();
  };
  RS.actions.plan = function (el) { var s = U.s.b; s.plan = el.dataset.v; s.units = s.plan === 'week' ? 2 : 1; rerender(); };
  RS.actions.units = function (el) {
    var s = U.s.b, max = s.plan === 'week' ? 8 : 6;
    s.units = Math.min(max, Math.max(1, s.units + (+el.dataset.v)));
    rerender();
  };
  RS.actions['pick-day'] = function (el) { U.s.b.start = el.dataset.v; rerender(); };
  RS.actions.agree = function (el) { U.s.b.agree = el.checked; rerender(); };
  RS.actions.book = function (el) {
    var s = U.s.b, c = calc(s), v = Q.venue(s.venue);
    if (!s.agree || c.clash || c.past || v.accepts.indexOf(me().cat) < 0 || U.s.busy) return;
    U.s.busy = true;
    el.disabled = true;
    el.innerHTML = '<span class="spin"></span>Booking…';
    setTimeout(function () {
      var id = RS.act.book({ brand: me().id, space: s.space, start: c.start, plan: s.plan, units: s.units });
      U.s.b = null; U.s.busy = false;
      U.go('booked-' + id);
    }, 900);
  };

  /* ================= Booking confirmation ================= */
  RS.screens.booked = function (id) {
    var b = Q.booking(id);
    if (!b) return RS.screens.compare();
    var v = Q.venue(b.venue), sp = Q.space(b.space), br = Q.brand(b.brand), today = T.sameDay(b.start, T.today());
    var hash = b.space === D.hero.space && b.brand === D.hero.brand ? 'qr' : 'scan-' + b.space;
    var online = /^https?:$/.test(location.protocol);
    return '<section class="confirm"><div class="panel" style="padding:28px">' +
      '<div class="tick">' + ic('check', 30) + '</div>' +
      '<h1>You’re booked at ' + v.name + '</h1>' +
      '<p class="muted">Booking ' + b.id + ' for ' + br.name + ': ' + sp.name + ', ' + sp.spot.toLowerCase() + ', ' + F.range(b.start, b.end) + '.</p>' +
      '<ul class="steps">' +
      '<li><span class="si">' + ic('box') + '</span><div><b>' + (today ? 'Drop off today' : 'Drop off on ' + F.day(b.start)) + '</b><p class="muted small">Bring your products to the counter before 4 PM. Your QR stand will be waiting on the shelf.</p></div></li>' +
      '<li><span class="si">' + ic('lamp') + '</span><div><b>Your storefront shows where you are</b><p class="muted small">Shoppers see ' + v.name + ', ' + v.area + ' on your page until ' + F.day(b.end) + '.</p></div></li>' +
      '<li><span class="si">' + ic('qr') + '</span><div><b>Shoppers scan and pay on their phones</b><p class="muted small">Café staff never handle cash. You get each sale minus RaffSpace’s 4%.</p></div></li></ul>' +
      '<div style="margin-top:18px">' + U.lens('This booking earned RaffSpace ' + F.bd(b.fee) + ' (15% of ' + F.bd(b.rent) + '). ' + v.name + ' receives ' + F.bd(b.payout) + '.') + '</div>' +
      '<div class="chips" style="margin-top:20px"><a class="btn btn-wine" href="#brand-' + br.id + '">See it as a customer ' + ic('arrow', 18) + '</a>' +
      '<a class="btn btn-line" href="#shelves">Go to my dashboard</a></div></div>' +
      '<div><div class="panel"><div class="panel-h"><h2>How shoppers see you</h2></div>' + U.pinCard(b, false) + '</div>' +
      '<div class="stand" style="margin-top:22px"><div class="stand-card">' + A.awning(10) +
      '<div class="qr-box">' + U.qrSvg(U.publicUrl(hash)) + '</div><b>Scan to buy</b><span class="muted small">' + br.name + ' on ' + sp.name + '</span></div>' +
      '<div class="stand-base"></div><p class="muted small" style="margin-top:10px">' + (online ? 'Your QR stand. Scan it with a phone to open this shelf’s checkout.' : 'Your QR stand. The code opens the checkout once the app is online.') + '</p></div>' +
      '</div></section>';
  };
})();
