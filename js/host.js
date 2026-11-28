/* Host side: Screen 5, the venue owner's dashboard. */
window.RS = window.RS || {};
RS.screens = RS.screens || {};
RS.actions = RS.actions || {};
(function () {
  var D = RS.data, Q = RS.q, A = RS.art, F = RS.fmt, U = RS.ui, T = RS.date, ic = A.icon;

  function spaceRow(sp) {
    var act = Q.activeOn(sp.id), nxt = Q.nextOn(sp.id);
    var name = '<td data-l="Space"><b>' + sp.name + '</b><br><span class="muted small">' + sp.spot + '</span></td>';
    if (act) {
      var br = Q.brand(act.brand);
      return '<tr class="' + (act.demo ? 'fresh' : '') + '">' + name +
        '<td data-l="Brand"><span class="who">' + U.mark(br) + br.name + '</span></td>' +
        '<td data-l="Dates" class="nowrap">' + F.range(act.start, act.end) + '</td>' +
        '<td data-l="Rent" class="num">' + F.bd(act.rent) + '</td><td data-l="Your payout" class="num"><b>' + F.bd(act.payout) + '</b></td>' +
        '<td data-l="Status"><span class="badge b-glow"><span class="live"></span>On display</span></td></tr>';
    }
    return '<tr class="' + (sp.listed ? 'fresh' : '') + '">' + name + '<td data-l="Brand" class="muted">No brand today</td>' +
      '<td data-l="Dates" class="muted">' + (nxt ? Q.brand(nxt.brand).name + ' from ' + F.day(nxt.start) : 'Open for booking') + '</td>' +
      '<td data-l="Rent" class="num">' + F.bd(sp.week) + ' a week</td><td data-l="Your payout" class="num">' + F.bd(Math.round(sp.week * (1 - D.commission))) + ' a week</td>' +
      '<td data-l="Status"><span class="badge b-line">Free, listed</span></td></tr>';
  }

  function feed(v) {
    var t = T.today(), month = 30 * 864e5, items = [];
    Q.forVenue(v.id).forEach(function (b) {
      var br = Q.brand(b.brand), sp = Q.space(b.space), unit = b.plan === 'week' ? 'week' : 'month';
      if (b.demo) {
        items.push({ time: b.created, icon: 'calendar', fresh: true, text: '<b>New booking:</b> ' + br.name + ', ' + sp.name + ', ' + b.units + ' ' + unit + (b.units > 1 ? 's' : ''), amt: '+' + F.bd(b.payout) });
        if (T.sameDay(b.start, t)) items.push({ time: b.created + 1, icon: 'box', fresh: true, text: '<b>Drop-off today:</b> ' + br.name + ' brings stock for ' + sp.name + ' before 4 PM', amt: '' });
      } else if (b.start <= t && t - b.start < month) {
        items.push({ time: b.start.getTime() + 9 * 3600000, icon: 'lamp', text: '<b>On display:</b> ' + br.name + ' started on ' + sp.name, amt: '+' + F.bd(b.payout) });
      }
    });
    Q.sales().filter(function (s) { return s.venue === v.id; }).forEach(function (s) {
      var br = Q.brand(s.brand), sp = Q.space(s.space), n = s.items.reduce(function (k, it) { return k + it[1]; }, 0);
      items.push({ time: s.time, icon: 'qr', fresh: s.demo, text: '<b>QR sale on ' + sp.name + ':</b> ' + n + ' ' + br.name + (n > 1 ? ' items' : ' item') + ' (' + F.bd(s.total) + '), no cash handled', amt: '' });
    });
    items.sort(function (a, b) { return b.time - a.time; });
    if (!items.length) return '<li><span class="fi">' + ic('info', 18) + '</span><span>No activity yet.</span><span></span></li>';
    return items.slice(0, 7).map(function (it) {
      return '<li class="' + (it.fresh ? 'fresh' : '') + '"><span class="fi">' + ic(it.icon, 18) + '</span><span>' + it.text + (it.amt ? ' <b class="nowrap">' + it.amt + '</b>' : '') + '</span><time>' + F.ago(it.time) + '</time></li>';
    }).join('');
  }

  function pro(v, sales) {
    var per = v.spaces.map(function (sp) {
      var mine = sales.filter(function (s) { return s.space === sp.id; });
      return { sp: sp, n: mine.length, total: mine.reduce(function (k, s) { return k + s.total; }, 0) };
    });
    var max = Math.max.apply(null, per.map(function (p) { return p.total; }).concat([1]));
    var rows = '<div class="pro-rows">' + per.map(function (p) {
      return '<div class="pro-row"><span>' + p.sp.name + '</span><div class="bar"><span style="left:0;width:' + Math.max(p.total / max * 100, p.total ? 4 : 0) + '%"></span></div><span class="nowrap">' + p.n + ' sale' + (p.n === 1 ? '' : 's') + '</span></div>';
    }).join('') + '</div>';
    var open = v.featured || U.s.pro;
    return '<div class="pro"><h2>' + (v.featured ? 'You’re on Pro' : 'Pro tier') + '</h2>' +
      '<p>' + (v.featured ? 'Featured at the top of brand searches, plus scan and sales analytics for every shelf.' : 'Get featured at the top of brand searches, plus scan and sales analytics, for ' + F.bd(D.proFee) + ' a month.') + '</p>' +
      (open ? '<b class="small">QR sales by shelf, last 7 days</b>' + rows : '') +
      (v.featured ? '' : '<button class="btn btn-line btn-s" data-action="pro">' + (U.s.pro ? 'Hide the preview' : 'Preview Pro analytics') + '</button>') + '</div>';
  }

  function nextName(v) {
    var used = v.spaces.map(function (s) { return s.name; });
    var free = 'ABCDEFGHIJKL'.split('').filter(function (c) { return used.indexOf('Shelf ' + c) < 0; })[0];
    return 'Shelf ' + (free || v.spaces.length + 1);
  }
  function listForm(v) {
    return '<div class="panel"><div class="panel-h"><h2>List another shelf</h2><span class="muted small">Brands can book it straight away</span></div><div class="lform">' +
      '<label class="field"><span>Name</span><input type="text" id="l-name" maxlength="32" value="' + nextName(v) + '"></label>' +
      '<label class="field"><span>Where in the café</span><input type="text" id="l-spot" maxlength="40" value="By the window seats"></label>' +
      '<label class="field"><span>Type</span><select id="l-kind"><option value="shelf">Single shelf</option><option value="rack">Corner rack</option></select></label>' +
      '<div class="field"><span>Size in cm: width, depth, height</span><div class="l3">' +
      '<input type="number" id="l-w" value="60" min="20" max="200" aria-label="Width in cm">' +
      '<input type="number" id="l-d" value="30" min="10" max="100" aria-label="Depth in cm">' +
      '<input type="number" id="l-h" value="40" min="10" max="220" aria-label="Height in cm"></div></div>' +
      '<div class="l2"><label class="field"><span>BD a week</span><input type="number" id="l-week" value="30" min="5" max="200"></label>' +
      '<label class="field"><span>BD a month</span><input type="number" id="l-month" value="100" min="20" max="600"></label></div>' +
      '<p class="muted small">You keep 85% of the rent. RaffSpace handles bookings, deposits and payments.</p>' +
      '<button class="btn btn-wine btn-block" data-action="list-shelf" data-v="' + v.id + '">List this shelf</button></div></div>';
  }

  RS.screens.host = function (id) {
    var v = Q.venue(id) || Q.venue(D.hero.venue), t = T.today();
    var rented = v.spaces.filter(function (sp) { return Q.activeOn(sp.id); }).length;
    var earned = Q.earnedThisMonth(v.id);
    var week = Q.sales().filter(function (s) { return s.venue === v.id && s.time >= Date.now() - 7 * 864e5; });
    var weekTotal = week.reduce(function (k, s) { return k + s.total; }, 0);
    var payout = new Date(t.getFullYear(), t.getMonth() + 1, 1);
    var hist = Q.history(v.id), top = Math.max.apply(null, hist.map(function (h) { return h.value; }));
    var demoFees = Q.forVenue(v.id).filter(function (b) { return b.demo; }).reduce(function (k, b) { return k + b.fee; }, 0);
    var opts = D.venues.map(function (x) { return '<option value="' + x.id + '"' + (x.id === v.id ? ' selected' : '') + '>' + x.name + '</option>'; }).join('');
    var bars = hist.map(function (h) {
      return '<div class="bcol' + (h.now ? ' now' : '') + '"><span class="v">' + Math.round(h.value / 1000) + '</span><div class="b" style="height:' + Math.max(h.value / top * 82, 3) + '%"></div><span class="m">' + h.label + '</span></div>';
    }).join('');
    return '<section class="hhead"><div><span class="badge b-soft">' + ic('store', 15) + 'Host dashboard</span><h1>' + v.name + '</h1>' +
      '<p class="muted" style="margin-top:6px">Passive income from shelves that used to sit empty. You never handle stock or cash.</p></div>' +
      '<span class="badge b-line">' + ic('pin', 15) + v.area + ', ' + v.type.toLowerCase() + '</span></section>' +
      '<section class="kpis">' +
      '<div class="kpi lead"><span class="lbl">' + ic('wallet', 18) + 'Earned this month</span><div class="big">' + F.bd(earned.total) + '</div>' +
      '<span class="sub">' + (earned.extra ? '+' + F.bd(earned.extra) + ' from bookings made today' : 'After RaffSpace’s 15% fee') + '</span></div>' +
      '<div class="kpi"><span class="lbl">' + ic('lamp', 18) + 'Spaces rented today</span><div class="big">' + rented + ' of ' + v.spaces.length + '</div>' +
      '<div class="meter"><span style="width:' + (rented / v.spaces.length * 100) + '%"></span></div></div>' +
      '<div class="kpi"><span class="lbl">' + ic('qr', 18) + 'QR sales, last 7 days</span><div class="big">' + week.length + (week.length === 1 ? ' sale' : ' sales') + '</div>' +
      '<span class="sub">' + F.bd(weekTotal) + ' bought here, no cash handled by staff</span></div>' +
      '<div class="kpi"><span class="lbl">' + ic('calendar', 18) + 'Next payout</span><div class="big">' + F.day(payout) + '</div><span class="sub">Paid automatically every month</span></div></section>' +
      '<section class="hgrid"><div class="panel"><div class="panel-h"><h2>Your spaces</h2><span class="muted small">Your payout is the rent minus RaffSpace’s 15%</span></div>' +
      '<div class="tscroll"><table class="tbl stack"><thead><tr><th>Space</th><th>Brand</th><th>Dates</th><th class="num">Rent</th><th class="num">Your payout</th><th>Status</th></tr></thead><tbody>' +
      v.spaces.map(spaceRow).join('') + '</tbody></table></div>' +
      '<div style="margin-top:14px">' + U.lens('RaffSpace earned ' + F.bd(demoFees) + ' from bookings made here in this demo (15% of rent)' + (v.featured ? ', and ' + F.bd(D.proFee) + ' a month from ' + v.name + '’s Pro tier.' : '.')) + '</div></div>' +
      '<div style="display:grid;gap:18px"><div class="panel"><div class="panel-h"><h2>Monthly payouts</h2><span class="muted small">BD, after fees</span></div><div class="bars">' + bars + '</div></div>' +
      listForm(v) + pro(v, week) + '</div></section>' +
      '<section class="panel" style="margin-top:20px"><div class="panel-h"><h2>Recent activity</h2><span class="muted small">Bookings, drop-offs and QR sales</span></div><ul class="feed">' + feed(v) + '</ul></section>';
  };

  RS.actions['host-venue'] = function (el) { U.go('host-' + el.value); };
  RS.actions.pro = function () { U.s.pro = !U.s.pro; RS.app.render(); };
  RS.actions['list-shelf'] = function (el) {
    function val(id) { return document.getElementById(id).value.trim(); }
    var name = U.esc(val('l-name').slice(0, 32)), spot = U.esc(val('l-spot').slice(0, 40)), kind = val('l-kind') === 'rack' ? 'rack' : 'shelf';
    var w = parseInt(val('l-w'), 10), d = parseInt(val('l-d'), 10), h = parseInt(val('l-h'), 10);
    var week = parseFloat(val('l-week')), month = parseFloat(val('l-month'));
    if (!name || !spot || !(w > 0 && d > 0 && h > 0)) { U.toast('Add a name, a place in the café and the size'); return; }
    if (!(week >= 5 && week <= 200) || !(month >= 20 && month <= 600)) { U.toast('Use BD 5–200 a week and BD 20–600 a month'); return; }
    RS.act.addListing({ venue: el.dataset.v, name: name, spot: spot, kind: kind, w: w, d: d, h: h, week: Math.round(week * 1000), month: Math.round(month * 1000) });
    U.toast(name + ' is listed. Brands can book it now.');
    RS.app.render();
  };
})();
