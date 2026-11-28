/* Demo state, lookups, money and date helpers.
   Seed data is computed from today on every load; only what happens
   during the demo (new bookings and sales) is saved in the browser. */
window.RS = window.RS || {};
(function () {
  var D = RS.data;
  var KEY = 'raffspace-demo-v1';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------- dates and money ---------- */
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function sameDay(a, b) { return a.getTime() === b.getTime(); }
  function day(d) { return d.getDate() + ' ' + MON[d.getMonth()]; }
  function range(a, b) { return day(a) + ' – ' + day(b); }
  function hour(h) { h = h % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); }
  function clock(d) {
    var h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'), s = String(d.getSeconds()).padStart(2, '0');
    return (h % 12 || 12) + ':' + m + ':' + s + (h < 12 ? ' AM' : ' PM');
  }
  function bd(fils) {
    return 'BD ' + (fils / 1000).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }
  function ago(t) {
    var mins = Math.round((Date.now() - t) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    var h = Math.round(mins / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.round(h / 24);
    return d + (d === 1 ? ' day ago' : ' days ago');
  }
  RS.fmt = { bd: bd, day: day, range: range, hour: hour, clock: clock, ago: ago, MON: MON };
  RS.date = { today: today, addDays: addDays, iso: iso, parseIso: parseIso, sameDay: sameDay };

  /* ---------- lookups ---------- */
  var venues = {}, spaces = {}, brands = {}, products = {};
  D.venues.forEach(function (v) {
    venues[v.id] = v;
    v.spaces.forEach(function (s) { s.venue = v.id; spaces[s.id] = s; });
  });
  D.brands.forEach(function (b) {
    brands[b.id] = b;
    b.products.forEach(function (p) { p.brand = b.id; products[p.id] = p; });
  });
  function cat(id) { return D.categories.filter(function (c) { return c.id === id; })[0]; }

  /* ---------- saved demo state ---------- */
  function fresh() { return { v: 1, user: null, brand: D.hero.brand, lens: false, bookings: [], sales: [], listed: [] }; }
  var state = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.v === 1) state = saved;
  } catch (e) { /* storage blocked: the demo still runs, it just won't survive a refresh */ }
  if (!state.listed) state.listed = [];
  if (!('user' in state)) state.user = null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }

  /* shelves a café lists during the demo */
  function attach(l) {
    if (spaces[l.id] || !venues[l.venue]) return;
    var sp = Object.assign({ listed: true }, l);
    venues[l.venue].spaces.push(sp);
    spaces[sp.id] = sp;
  }
  state.listed.forEach(attach);
  function addListing(o) {
    var v = venues[o.venue], n = v.spaces.length + 1;
    var l = { id: o.venue + '-x' + Date.now().toString(36), venue: o.venue, name: o.name, spot: o.spot, kind: o.kind,
      w: o.w, d: o.d, h: o.h, week: o.week, month: o.month, n: n };
    state.listed.push(l); attach(l); save();
    return l.id;
  }
  function reset() {
    D.venues.forEach(function (v) { v.spaces = v.spaces.filter(function (s) { if (s.listed) delete spaces[s.id]; return !s.listed; }); });
    var lens = state.lens; state = fresh(); state.lens = lens; RS.state = state; save();
  }

  /* ---------- bookings ---------- */
  function shape(b, start, demo) {
    var sp = spaces[b.space];
    var days = b.plan === 'week' ? 7 * b.units : 30 * b.units;
    var rent = b.units * (b.plan === 'week' ? sp.week : sp.month);
    var fee = Math.round(rent * D.commission);
    return {
      id: b.id, brand: b.brand, space: b.space, venue: sp.venue, plan: b.plan, units: b.units,
      start: start, end: addDays(start, days - 1), days: days,
      rent: rent, fee: fee, payout: rent - fee, deposit: D.deposit[sp.kind],
      demo: demo, created: b.created || 0
    };
  }
  function bookings() {
    var t = today();
    var seed = D.seedBookings.map(function (b) { return shape(b, addDays(t, b.start), false); });
    var demo = state.bookings.map(function (b) { return shape(b, parseIso(b.start), true); });
    return seed.concat(demo).sort(function (a, b) { return a.start - b.start; });
  }
  function booking(id) { return bookings().filter(function (b) { return b.id === id; })[0]; }
  function onSpace(spaceId) { return bookings().filter(function (b) { return b.space === spaceId; }); }
  function activeOn(spaceId, d) {
    d = d || today();
    return onSpace(spaceId).filter(function (b) { return b.start <= d && d <= b.end; })[0];
  }
  function nextOn(spaceId) {
    var t = today();
    return onSpace(spaceId).filter(function (b) { return b.start > t; })[0];
  }
  function overlaps(spaceId, start, days) {
    var end = addDays(start, days - 1);
    return onSpace(spaceId).some(function (b) { return b.start <= end && start <= b.end; });
  }
  function forBrand(brandId) {
    var t = today();
    var list = bookings().filter(function (b) { return b.brand === brandId && b.end >= t; });
    return {
      live: list.filter(function (b) { return b.start <= t; }),
      next: list.filter(function (b) { return b.start > t; })
    };
  }
  function forVenue(venueId) { return bookings().filter(function (b) { return b.venue === venueId; }); }
  function newId(prefix) { return prefix + (30000 + Math.floor(Math.random() * 69999)); }
  function book(o) {
    var b = { id: newId('RS-'), brand: o.brand, space: o.space, start: iso(o.start), plan: o.plan, units: o.units, created: Date.now() };
    state.bookings.push(b); save();
    return b.id;
  }
  function ensureHero() {
    var h = D.hero;
    if (!activeOn(h.space)) book({ brand: h.brand, space: h.space, start: today(), plan: 'week', units: 2 });
  }

  /* ---------- sales ---------- */
  function sales() {
    var seed = D.seedSales.map(function (s) {
      var t = Date.now() - s.ago * 3600000;
      var d = new Date(t); d.setHours(0, 0, 0, 0);
      var b = activeOn(s.space, d);
      return { id: s.id, space: s.space, booking: b ? b.id : null, items: s.items, method: s.method, time: t, demo: false };
    });
    var all = seed.concat(state.sales.map(function (s) { var x = Object.assign({}, s); x.demo = true; return x; }));
    all.forEach(function (s) {
      s.venue = spaces[s.space].venue;
      s.brand = products[s.items[0][0]].brand;
      s.total = s.items.reduce(function (n, it) { return n + products[it[0]].price * it[1]; }, 0);
      s.fee = Math.round(s.total * D.txFee);
    });
    return all.sort(function (a, b) { return b.time - a.time; });
  }
  function sale(id) { return sales().filter(function (s) { return s.id === id; })[0]; }
  function sold(bookingId, productId) {
    return sales().reduce(function (n, s) {
      if (s.booking !== bookingId) return n;
      return n + s.items.reduce(function (m, it) { return m + (it[0] === productId ? it[1] : 0); }, 0);
    }, 0);
  }
  function stockLeft(b, p) { return Math.max(0, p.stock - sold(b.id, p.id)); }
  function sell(o) {
    var s = { id: newId('R-'), space: o.space, booking: o.booking, items: o.items, method: o.method, time: Date.now() };
    state.sales.push(s); save();
    return s.id;
  }

  /* ---------- venue money ---------- */
  function earnedThisMonth(venueId) {
    var t = today();
    var extra = forVenue(venueId).filter(function (b) {
      return b.demo && b.start.getMonth() === t.getMonth() && b.start.getFullYear() === t.getFullYear();
    }).reduce(function (n, b) { return n + b.payout; }, 0);
    return { base: venues[venueId].earned, extra: extra, total: venues[venueId].earned + extra };
  }
  function history(venueId) {
    var v = venues[venueId], t = today();
    var rows = D.historyShape.map(function (k, i) {
      var m = new Date(t.getFullYear(), t.getMonth() - (5 - i), 1);
      return { label: MON[m.getMonth()], value: Math.round(v.earned * k / 50) * 50 };
    });
    rows.push({ label: MON[t.getMonth()], value: earnedThisMonth(venueId).total, now: true });
    return rows;
  }
  function isOpen(v) { var h = new Date().getHours(); return h >= v.open && h < v.close; }

  /* ---------- RaffSpace revenue from this demo ---------- */
  function revenue() {
    var bk = bookings().filter(function (b) { return b.demo; });
    var sl = sales().filter(function (s) { return s.demo; });
    var bookingFees = bk.reduce(function (n, b) { return n + b.fee; }, 0);
    var salesFees = sl.reduce(function (n, s) { return n + s.fee; }, 0);
    var featured = D.venues.filter(function (v) { return v.featured; }).length;
    return { bookingFees: bookingFees, salesFees: salesFees, total: bookingFees + salesFees,
      bookings: bk.length, sales: sl.length, featured: featured, pro: featured * D.proFee };
  }

  RS.state = state;
  RS.q = {
    venue: function (id) { return venues[id]; }, space: function (id) { return spaces[id]; },
    brand: function (id) { return brands[id]; }, product: function (id) { return products[id]; }, cat: cat,
    bookings: bookings, booking: booking, onSpace: onSpace, activeOn: activeOn, nextOn: nextOn,
    overlaps: overlaps, forBrand: forBrand, forVenue: forVenue, sales: sales, sale: sale,
    stockLeft: stockLeft, earnedThisMonth: earnedThisMonth, history: history, isOpen: isOpen, revenue: revenue
  };
  RS.act = {
    save: save, reset: reset, book: book, sell: sell, ensureHero: ensureHero, addListing: addListing,
    get: function () { return state; }
  };
})();
