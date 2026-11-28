/* Router, the two users, top bar, revenue lens, presenter shortcut and event wiring. */
window.RS = window.RS || {};
(function () {
  var D = RS.data, Q = RS.q, A = RS.art, F = RS.fmt, U = RS.ui, ic = A.icon;
  /* which user each screen belongs to: the customer, or the business in brand or café mode */
  var AREA = { explore: 'customer', shelf: 'customer', brand: 'customer', scan: 'customer', receipt: 'customer', receipts: 'customer',
    shelves: 'brand', compare: 'brand', venue: 'brand', booked: 'brand', host: 'cafe' };
  var lastHash = null;

  function parse() {
    var h = (location.hash || '').slice(1), m, user = RS.act.get().user;
    if (!h || h === 'home') h = RS.home(user);
    if ((m = h.match(/^(venue|booked|brand|scan|receipt|host|shelf)-(.+)$/))) return [m[1], m[2]];
    if (h === 'qr') return ['scan', null, true];
    if (h === 'host') return ['host', D.hero.venue];
    if (['welcome', 'compare', 'explore', 'receipts', 'shelves'].indexOf(h) > -1) return [h];
    return ['welcome'];
  }

  function statusIcons() {
    return '<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>' +
      '<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0M4 7.3a6 6 0 0 1 8 0"/><circle cx="8" cy="10" r="1" fill="currentColor"/></svg>' +
      '<svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.5" fill="currentColor"/><rect x="23.5" y="4" width="1.8" height="4" rx=".9" fill="currentColor" opacity=".45"/></svg>';
  }
  function hhmm() { var d = new Date(); return (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); }

  function phone(o) {
    function tab(id, label, icon, href) {
      return '<a href="' + href + '" class="' + (o.tab === id ? 'on' : '') + '"' + (o.tab === id ? ' aria-current="page"' : '') + '>' + ic(icon, 22) + label + '</a>';
    }
    return '<div class="stage"><div class="device"><div class="device-in">' +
      '<div class="statusbar" aria-hidden="true"><span id="sb-time">' + hhmm() + '</span><span class="island"></span><span class="sbi">' + statusIcons() + '</span></div>' +
      '<div class="screen" id="screen">' + o.phone + '</div>' +
      '<nav class="tabbar" aria-label="Customer app">' + tab('explore', 'Explore', 'store', '#explore') +
      '<button type="button" class="scanbtn" data-action="scan" aria-label="Scan a shelf QR">' + ic('scan', 24) + '</button>' +
      tab('receipts', 'Receipts', 'receipt', '#receipts') + '</nav></div></div>' +
      '<aside class="story">' + o.story + '</aside></div>';
  }

  /* top bar: sections for the signed-in user, and who is signed in */
  function topbar(r) {
    var user = r[0] === 'welcome' ? null : RS.act.get().user, nav = document.getElementById('nav'), who = document.getElementById('who');
    var links = user === 'customer' ? [['explore', 'Explore', '#explore', ['explore', 'shelf', 'brand', 'scan']], ['receipts', 'Receipts', '#receipts', ['receipts', 'receipt']]]
      : user === 'brand' || user === 'cafe' ? [['shelves', 'My shelves', '#shelves', ['shelves']], ['compare', 'Find a shelf', '#compare', ['compare', 'venue', 'booked']], ['host', 'Café', '#host-' + D.hero.venue, ['host']]]
      : [];
    nav.innerHTML = links.map(function (l) {
      var on = l[3].indexOf(r[0]) > -1;
      return '<a class="role' + (on ? ' on' : '') + '" href="' + l[2] + '"' + (on ? ' aria-current="page"' : '') + '>' + l[1] + '</a>';
    }).join('');
    var acc = user && RS.accounts[user];
    if (user === 'customer' && RS.act.get().guest) acc = { name: 'Guest', role: 'Customer', initial: 'G', color: acc.color };
    who.innerHTML = acc ? '<span class="mark" style="--c:' + acc.color + '">' + acc.initial + '</span><span class="acct-t"><b>' + acc.name + '</b><small>' + acc.role + '</small></span><span class="acct-sw">Switch user</span>'
      : '<span class="acct-sw">Choose a user</span>';
    who.classList.toggle('signed', !!acc);
  }

  function lensbar() {
    var r = Q.revenue(), el = document.getElementById('lensbar');
    var pro = '<span class="lchip">Pro tier: ' + r.featured + ' venues × ' + F.bd(D.proFee) + ' a month</span>';
    el.innerHTML = '<div class="lensbar-in">' + ic('eye', 18) +
      (r.bookings || r.sales
        ? '<span>RaffSpace revenue from this demo</span><strong>' + F.bd(r.total) + '</strong><span class="lchip">15% of rent: ' + F.bd(r.bookingFees) + '</span><span class="lchip">4% of QR sales: ' + F.bd(r.salesFees) + '</span>' + pro
        : '<span>No bookings or sales in this demo yet. Book a shelf to watch RaffSpace earn.</span>' + pro) + '</div>';
  }

  /* the presenter's next step through the demo story */
  function nextStep(r) {
    var hero = D.hero, live = Q.activeOn(hero.space), v = Q.venue(hero.venue), st = RS.act.get();
    switch (r[0]) {
      case 'welcome': return { action: 'login', v: 'brand', label: 'Sign in as Warda Candles' };
      case 'shelves': return live ? { href: '#brand-' + live.brand, label: 'See it as a customer' } : { href: '#compare', label: 'Find a shelf' };
      case 'compare': return { href: '#venue-' + hero.venue, label: 'Open ' + v.name };
      case 'venue': return live ? { href: '#brand-' + live.brand, label: 'Switch to the customer' } : { hint: 'Book a space to continue' };
      case 'booked': var b = Q.booking(r[1]); return b ? { href: '#brand-' + b.brand, label: 'Switch to the customer' } : null;
      case 'explore': return live ? { href: '#shelf-' + hero.space, label: 'Open the ' + Q.brand(live.brand).name + ' shelf' } : { href: '#compare', label: 'Book a shelf first' };
      case 'shelf': return Q.activeOn(r[1]) ? { action: 'scan', v: r[1], label: 'Scan the shelf QR' } : { href: '#explore', label: 'Explore shelves' };
      case 'brand': var fb = Q.forBrand(r[1]); return fb.live.length ? { action: 'scan', v: fb.live[0].space, label: 'Scan the shelf QR' } : { href: '#explore', label: 'Explore shelves' };
      case 'scan': return { hint: 'Pick items and pay' };
      case 'receipt': var s = Q.sale(r[1]); return { href: '#host-' + (s ? s.venue : hero.venue), label: 'Switch to the café’s dashboard' };
      case 'receipts': return { href: '#explore', label: 'Explore shelves' };
      case 'host': return st.lens ? { href: '#welcome', label: 'Back to the start' } : { action: 'lens', label: 'Show RaffSpace revenue' };
    }
    return null;
  }
  function renderNext(r) {
    var n = nextStep(r), el = document.getElementById('next');
    if (!n) { el.innerHTML = ''; return; }
    var inner = 'Next <span>' + n.label + '</span>' + ic('arrow', 18);
    if (n.hint) el.innerHTML = '<span class="next-step show" style="border-style:dashed">Next <span>' + n.hint + '</span></span>';
    else if (n.action) el.innerHTML = '<button class="next-step show" data-action="' + n.action + '"' + (n.v ? ' data-v="' + n.v + '"' : '') + ' title="Shortcut: N">' + inner + '</button>';
    else el.innerHTML = '<a class="next-step show" href="' + n.href + '" title="Shortcut: N">' + inner + '</a>';
  }

  function render() {
    var r = parse(), hash = location.hash, same = hash === lastHash, st = RS.act.get();
    /* opening a screen signs in the user it belongs to, so the top bar always matches */
    var area = AREA[r[0]];
    if (area && st.user !== area) {
      /* someone arriving straight from a QR code, without signing in, browses as a guest */
      if (!st.user && area === 'customer') st.guest = true;
      st.user = area; RS.act.save();
    }
    var active = document.activeElement, fid = same && active ? active.id : null;
    var oldScreen = document.getElementById('screen'), keep = same && oldScreen ? oldScreen.scrollTop : 0;
    var out = RS.screens[r[0]](r[1], r[2]);
    var main = document.getElementById('main');
    main.innerHTML = typeof out === 'string' ? out : phone(out);
    document.body.dataset.screen = r[0];
    var scr = document.getElementById('screen');
    if (scr) scr.scrollTop = keep;
    if (!same) window.scrollTo(0, 0);
    lastHash = hash;
    topbar(r);
    lensbar();
    renderNext(r);
    if (fid) {
      var el = document.getElementById(fid);
      if (el && !el.disabled) {
        el.focus({ preventScroll: true });
        if (el.type === 'search') { var n = el.value.length; el.setSelectionRange(n, n); }
      }
    }
  }
  RS.app = { render: render };

  /* ---------- top bar actions ---------- */
  RS.actions.lens = function () {
    var st = RS.act.get();
    st.lens = !st.lens; RS.act.save();
    document.body.classList.toggle('lens', st.lens);
    document.getElementById('lens-btn').setAttribute('aria-checked', String(st.lens));
    render();
  };
  var armed = null;
  function label(el, text) { el.querySelector('.lbl').textContent = text; }
  RS.actions.reset = function (el) {
    if (!armed) {
      el.classList.add('armed'); label(el, 'Tap again to reset');
      armed = setTimeout(function () { armed = null; el.classList.remove('armed'); label(el, 'Reset demo'); }, 3000);
      return;
    }
    clearTimeout(armed); armed = null;
    el.classList.remove('armed'); label(el, 'Reset demo');
    RS.act.reset();
    U.s.f = { area: 'all', kind: 'any', max: 45, fit: true, sort: 'featured' };
    U.s.b = null; U.s.cart = {}; U.s.q = ''; U.s.cat = 'all'; U.s.area = 'all'; U.s.pro = false; U.s.busy = false;
    U.toast('Demo reset to the starting point');
    U.go('welcome');
  };

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el || el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
    var fn = RS.actions[el.dataset.action];
    if (fn) { e.preventDefault(); if (!el.disabled) fn(el, e); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, fn = el.dataset && RS.actions[el.dataset.action];
    if (fn && el.type !== 'range' && el.type !== 'search') fn(el, e);
  });
  document.addEventListener('input', function (e) {
    var el = e.target, fn = el.dataset && RS.actions[el.dataset.action];
    if (fn && (el.type === 'range' || el.type === 'search')) fn(el, e);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'n' && e.key !== 'N') return;
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var n = document.querySelector('#next a, #next button');
    if (n) n.click();
  });
  window.addEventListener('hashchange', render);
  setInterval(function () {
    var c = document.getElementById('rc-clock'), t = document.getElementById('sb-time');
    if (c) c.textContent = F.clock(new Date());
    if (t) t.textContent = hhmm();
  }, 1000);

  /* ---------- start ---------- */
  var st = RS.act.get();
  document.body.classList.toggle('lens', !!st.lens);
  document.getElementById('lens-btn').setAttribute('aria-checked', String(!!st.lens));
  render();
})();
