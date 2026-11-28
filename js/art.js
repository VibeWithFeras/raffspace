/* Real photos for venues and products (Unsplash, see assets/photos/CREDITS.md),
   plus icons, the awning from the logo and the drawing of a bookable space. */
window.RS = window.RS || {};
(function () {
  var WINE = '#6A1826', LIGHT = '#F1EFEE';
  function rect(x, y, w, h, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  /* ---------- icons (24px, stroke) ---------- */
  var P = {
    search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
    pin: 'M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11zM12 8.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z',
    clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 2',
    people: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14.8c1.7.8 2.8 2.6 3 5.2',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    back: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    lamp: 'M12 2v4M6.5 13a5.5 5.5 0 0 1 11 0zM12 16v4M8.5 16.5L7 19.5M15.5 16.5l1.5 3',
    qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
    scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',
    receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
    store: 'M3 9l1.5-5h15L21 9M4 9h16v11H4zM9 20v-6h6v6',
    chart: 'M5 20V11M12 20V5M19 20v-6M3 20h18',
    shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9c-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5',
    info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 11v5M12 7.5v.5',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    x: 'M6 6l12 12M18 6L6 18',
    wallet: 'M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 7l12-3v3M16 13.5h1',
    reset: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4',
    eye: 'M2 12s3.6-7 10-7s10 7 10 7s-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    candles: 'M9 10h6v10H9zM12 10V7M12 3.5c1 1.2 1.2 2 0 3.5c-1.2-1.5-1-2.3 0-3.5z',
    perfume: 'M8 10h8v10H8zM10 10V7h4v3M11 4h2v3h-2z',
    skincare: 'M9 9h6v11H9zM10 9V6h4v3M12 3v3',
    abayas: 'M10 3h4l1 3 3 14H6L9 6zM12 4v16',
    accessories: 'M12 9a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM9.5 5.5L12 3l2.5 2.5L12 8z',
    snacks: 'M4 9h16v10H4zM4 9l2-4h12l2 4M9 13h.01M12 14h.01M15 13h.01',
    all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
  };
  function icon(name, size) {
    size = size || 20;
    return '<svg class="i" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[name] || P.info) + '"/></svg>';
  }

  /* ---------- the awning from the logo ---------- */
  function awning(n) {
    n = n || 8;
    var w = 20, out = rect(-4, -7, n * w + 8, 8, '#4E101B', ' rx="2"');
    for (var i = 0; i < n; i++) {
      var c = i % 2 ? LIGHT : WINE, sx = i * w;
      out += rect(sx, 0, w, 20, c) + '<path d="M' + sx + ' 20a10 10 0 0 0 ' + w + ' 0z" fill="' + c + '"/>';
    }
    return '<svg class="awning" viewBox="-5 -8 ' + (n * w + 10) + ' 40" aria-hidden="true">' + out + '</svg>';
  }

  /* ---------- photos ---------- */
  function photo(src, alt) {
    return '<img class="photo" src="' + src + '" alt="' + attr(alt) + '" loading="lazy" decoding="async">';
  }
  function venueArt(v) { return photo('assets/photos/venue-' + v.id + '.jpg', v.name + ', ' + v.area); }
  function productArt(p) { return photo('assets/photos/product-' + p.id + '.jpg', p.name); }
  function brandBanner(b) {
    return '<div class="banner">' + b.products.slice(0, 3).map(function (p) { return photo('assets/photos/product-' + p.id + '.jpg', ''); }).join('') + '</div>';
  }
  function heroArt() { return photo('assets/photos/welcome.jpg', 'Café shelves with plants, flowers and a hanging lamp'); }

  /* ---------- the bookable space, with its measurements ---------- */
  function spaceDiagram(sp) {
    var rack = sp.kind === 'rack';
    var x = 46, y = rack ? 30 : 64, w = rack ? 92 : 128, h = rack ? 112 : 48, dx = 30, dy = -18;
    var out = '<svg class="diagram" viewBox="0 0 290 172" role="img" aria-label="' + attr(sp.name) + ': ' + sp.w + ' by ' + sp.d + ' by ' + sp.h + ' centimetres">';
    out += '<path d="M' + x + ' ' + (y + h) + 'h' + w + 'l' + dx + ' ' + dy + 'h-' + w + 'z" fill="#E2C3A6"/>' + rect(x, y + h, w, 8, '#A9774F') + '<path d="M' + (x + w) + ' ' + (y + h) + 'l' + dx + ' ' + dy + 'v8l-' + dx + ' ' + (-dy) + 'z" fill="#8B5E3C"/>';
    if (rack) { for (var i = 1; i < 3; i++) { var yy = y + i * h / 3; out += '<path d="M' + x + ' ' + yy + 'h' + w + 'l' + dx + ' ' + dy + 'h-' + w + 'z" fill="#E2C3A6" opacity=".9"/>' + rect(x, yy, w, 5, '#A9774F'); } }
    out += '<path d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'zM' + (x + w) + ' ' + y + 'l' + dx + ' ' + dy + 'v' + h + 'M' + x + ' ' + y + 'l' + dx + ' ' + dy + 'h' + w + '" fill="none" stroke="' + WINE + '" stroke-width="1.6" stroke-dasharray="5 4"/>';
    out += '<text x="' + (x + w / 2) + '" y="' + (y + h + 26) + '" text-anchor="middle">' + sp.w + ' cm wide</text>' +
      '<text x="' + (x - 8) + '" y="' + (y + h / 2 + 4) + '" text-anchor="end">' + sp.h + ' cm</text>' +
      '<text x="' + (x + w + dx + 6) + '" y="' + (y + h + dy / 2 + 4) + '">' + sp.d + ' cm deep</text></svg>';
    return out;
  }

  RS.art = { icon: icon, awning: awning, venueArt: venueArt, productArt: productArt, brandBanner: brandBanner, spaceDiagram: spaceDiagram, heroArt: heroArt };
})();
