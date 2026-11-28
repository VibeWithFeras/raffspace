/* The login page: pick the customer user or a business account (brand or café).
   Demo only: nothing typed here is stored or sent anywhere. */
window.RS = window.RS || {};
RS.screens = RS.screens || {};
RS.actions = RS.actions || {};
(function () {
  var D = RS.data, A = RS.art, U = RS.ui, ic = A.icon;

  /* demo accounts: one customer, one business login with a brand mode and a café mode */
  RS.accounts = {
    customer: { name: 'Sara', role: 'Customer', initial: 'S', color: '#4A332B', full: 'Sara Ahmed', email: 'sara@raffspace.demo' },
    brand: { name: 'Warda Candles', role: 'Business, brand', initial: 'W', color: '#A33A4F', full: 'Noor, Warda Candles', email: 'noor@wardacandles.demo' },
    cafe: { name: 'Fanar Coffee Lab', role: 'Business, café', initial: 'F', color: '#6A1826', full: 'Fanar Coffee Lab', email: 'hello@fanarcoffee.demo' }
  };
  RS.home = function (user) {
    return user === 'customer' ? 'explore' : user === 'brand' ? 'shelves' : user === 'cafe' ? 'host-' + D.hero.venue : 'welcome';
  };

  function lg() {
    if (!U.s.lg) U.s.lg = { type: 'customer', biz: 'brand', mode: 'login', showPw: false, note: false };
    return U.s.lg;
  }
  function who(s) { return s.type === 'customer' ? 'customer' : s.biz; }

  RS.screens.welcome = function () {
    var s = lg(), acc = RS.accounts[who(s)], signup = s.mode === 'signup';
    var biz = s.type === 'business' ? '<div class="biz-pick" role="group" aria-label="Business account">' +
      [['brand', 'Warda Candles', 'Brand: rent a shelf'], ['cafe', 'Fanar Coffee Lab', 'Café: list shelves']].map(function (b) {
        var a = RS.accounts[b[0]];
        return '<button type="button" data-action="lg-biz" data-v="' + b[0] + '" aria-pressed="' + (s.biz === b[0]) + '"><span class="mark" style="--c:' + a.color + '">' + a.initial + '</span><span><b>' + b[1] + '</b><small>' + b[2] + '</small></span></button>';
      }).join('') + '</div>' : '';
    return '<section class="login">' +
      '<div class="login-art">' + A.heroArt() + '<div class="login-cap"><b>Local brands, on café shelves</b><span>Rent a shelf, find a brand nearby, and pay right at the shelf.</span></div></div>' +
      '<div class="login-pane"><form class="login-form" novalidate autocomplete="off">' +
      '<div class="blob"><img src="assets/img/raffspace-logo-white.png" alt="RaffSpace"></div>' +
      '<h1>' + (signup ? 'Create your account' : 'Welcome back') + '</h1>' +
      '<p class="sub">' + (signup ? 'Join RaffSpace in a minute' : 'Log in to access your RaffSpace account') + '</p>' +
      '<div class="seg full" role="group" aria-label="Account type">' +
      '<button type="button" id="lg-cust" data-action="lg-type" data-v="customer" aria-pressed="' + (s.type === 'customer') + '">Customer</button>' +
      '<button type="button" id="lg-biz" data-action="lg-type" data-v="business" aria-pressed="' + (s.type === 'business') + '">Business</button></div>' +
      biz +
      (signup ? '<label class="field"><span>Full name</span><input type="text" id="lg-name" value="' + acc.full + '"></label>' : '') +
      '<label class="field"><span>Email address</span><input type="email" id="lg-email" value="' + acc.email + '"></label>' +
      '<div class="field"><label for="lg-pass">Password</label><span class="pw"><input type="text" class="' + (s.showPw ? '' : 'masked') + '" id="lg-pass" value="raffspace" spellcheck="false" autocapitalize="off" autocomplete="off" data-lpignore="true" data-1p-ignore>' +
      '<button type="button" class="eye" id="lg-eye" data-action="lg-eye" aria-label="' + (s.showPw ? 'Hide password' : 'Show password') + '">' + ic(s.showPw ? 'x' : 'eye', 20) + '</button></span></div>' +
      (signup ? '' : '<div class="lg-row"><label class="check"><input type="checkbox" checked> Remember me</label><button type="button" class="linkbtn" data-action="lg-forgot">Forgot password?</button></div>') +
      (s.note ? '<div class="note note-ok">' + ic('info', 18) + '<span>In the demo any password works. A real account would get a reset code by email.</span></div>' : '') +
      '<button type="submit" class="btn btn-wine btn-block" data-action="lg-go">' + (signup ? 'Create account' : 'Log in') + '</button>' +
      '<p class="lg-alt">' + (signup ? 'Already have an account? ' : 'Don’t have an account? ') + '<button type="button" class="linkbtn" data-action="lg-mode">' + (signup ? 'Log in' : 'Sign up') + '</button></p>' +
      '<button type="button" class="btn btn-line btn-block" data-action="guest">' + ic('store', 18) + 'Browse as a guest</button>' +
      '<p class="muted small center">Demo accounts for the prototype: nothing you type is saved or sent.</p>' +
      '</form></div></section>';
  };

  function rerender() { RS.app.render(); }
  RS.actions['lg-type'] = function (el) { lg().type = el.dataset.v; rerender(); };
  RS.actions['lg-biz'] = function (el) { lg().biz = el.dataset.v; rerender(); };
  RS.actions['lg-eye'] = function () { var s = lg(); s.showPw = !s.showPw; rerender(); };
  RS.actions['lg-forgot'] = function () { var s = lg(); s.note = !s.note; rerender(); };
  RS.actions['lg-mode'] = function () { var s = lg(); s.mode = s.mode === 'login' ? 'signup' : 'login'; s.note = false; rerender(); };
  RS.actions['lg-go'] = function () {
    var s = lg(), user = who(s), st = RS.act.get();
    st.user = user; st.guest = false; RS.act.save();
    U.toast(s.mode === 'signup' ? 'Account created. Welcome to RaffSpace!' : 'Welcome back, ' + RS.accounts[user].name);
    s.mode = 'login'; s.note = false; s.showPw = false;
    U.go(RS.home(user));
  };
  RS.actions.login = function (el) {
    var st = RS.act.get();
    st.user = el.dataset.v; st.guest = false;
    RS.act.save();
    U.go(RS.home(st.user));
  };
  RS.actions.guest = function () {
    var st = RS.act.get();
    st.user = 'customer'; st.guest = true;
    RS.act.save();
    U.go(RS.home('customer'));
  };
  /* pressing Enter in the form logs in */
  document.addEventListener('submit', function (e) {
    if (!e.target.classList.contains('login-form')) return;
    e.preventDefault();
    RS.actions['lg-go']();
  });
})();
