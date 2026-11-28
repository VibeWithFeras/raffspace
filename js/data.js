/* RaffSpace demo data. Every venue, brand and product is fictional.
   Money is in fils (1 BD = 1000 fils). Dates are day offsets from today,
   so the demo never looks out of date. */
window.RS = window.RS || {};

RS.data = {
  areas: ['Adliya', 'Seef', 'Saar', 'Riffa', 'Muharraq'],
  categories: [
    { id: 'candles', name: 'Candles' },
    { id: 'perfume', name: 'Perfume' },
    { id: 'skincare', name: 'Skincare' },
    { id: 'abayas', name: 'Abayas' },
    { id: 'accessories', name: 'Accessories' },
    { id: 'snacks', name: 'Snacks' }
  ],
  shop: { min: 400, max: 2000 },      // BD a month for a traditional shop or mall unit
  commission: 0.15,                   // taken from the venue's payout
  txFee: 0.04,                        // taken from the brand's sale proceeds
  proFee: 12000,                      // Pro tier, fils a month
  deposit: { shelf: 20000, rack: 30000 },
  hero: { brand: 'warda', venue: 'fanar', space: 'fanar-a' },
  /* The app's public link (GitHub Pages). In-app QR codes point here, so they work on judges' phones.
     Leave empty to use whatever address the app is opened from. */
  publicUrl: 'https://vibewithferas.github.io/raffspace/',

  venues: [
    { id: 'fanar', name: 'Fanar Coffee Lab', area: 'Adliya', type: 'Café', footfall: 4, visitors: 260,
      open: 7, close: 23, featured: true, earned: 142800,
      accepts: ['candles', 'perfume', 'skincare', 'accessories', 'abayas'],
      scene: { wall: '#ECD9C8', floor: '#C9A386', prop: 'counter' },
      spaces: [
        { id: 'fanar-a', name: 'Shelf A', spot: 'By the counter', kind: 'shelf', w: 60, d: 30, h: 40, week: 30000, month: 105000 },
        { id: 'fanar-b', name: 'Shelf B', spot: 'Window ledge', kind: 'shelf', w: 80, d: 30, h: 35, week: 35000, month: 120000 },
        { id: 'fanar-c', name: 'Shelf C', spot: 'Near the entrance', kind: 'shelf', w: 60, d: 30, h: 40, week: 25000, month: 90000 },
        { id: 'fanar-rack', name: 'Corner rack', spot: 'Beside the sofas', kind: 'rack', w: 80, d: 40, h: 150, week: 45000, month: 140000 }
      ] },
    { id: 'loomi', name: 'Loomi Kitchen', area: 'Adliya', type: 'Restaurant', footfall: 4, visitors: 310,
      open: 12, close: 24, featured: false, earned: 121500,
      accepts: ['snacks', 'candles', 'perfume', 'accessories'],
      scene: { wall: '#DCE2D0', floor: '#B99B7D', prop: 'lanterns' },
      spaces: [
        { id: 'loomi-a', name: 'Shelf A', spot: 'By the cashier', kind: 'shelf', w: 70, d: 30, h: 40, week: 40000, month: 140000 },
        { id: 'loomi-rack', name: 'Corner rack', spot: 'Entrance lobby', kind: 'rack', w: 80, d: 40, h: 160, week: 45000, month: 150000 }
      ] },
    { id: 'saar-social', name: 'Saar Social', area: 'Saar', type: 'Café', footfall: 3, visitors: 180,
      open: 6, close: 22, featured: false, earned: 88400,
      accepts: ['skincare', 'candles', 'accessories', 'snacks', 'perfume'],
      scene: { wall: '#F1DDC6', floor: '#C59B7B', prop: 'counter' },
      spaces: [
        { id: 'saar-a', name: 'Shelf A', spot: 'Next to the pastry case', kind: 'shelf', w: 60, d: 30, h: 40, week: 28000, month: 95000 },
        { id: 'saar-b', name: 'Shelf B', spot: 'Reading corner', kind: 'shelf', w: 60, d: 25, h: 40, week: 25000, month: 85000 }
      ] },
    { id: 'glow-room', name: 'Glow Room', area: 'Saar', type: 'Salon', footfall: 2, visitors: 90,
      open: 10, close: 21, featured: true, earned: 76500,
      accepts: ['skincare', 'perfume', 'accessories', 'abayas'],
      scene: { wall: '#F0D8D7', floor: '#CEB1A6', prop: 'mirror' },
      spaces: [
        { id: 'glow-a', name: 'Shelf A', spot: 'Reception desk', kind: 'shelf', w: 60, d: 30, h: 35, week: 30000, month: 100000 },
        { id: 'glow-rack', name: 'Display rack', spot: 'Waiting area', kind: 'rack', w: 70, d: 40, h: 150, week: 40000, month: 130000 }
      ] },
    { id: 'seef-bakehouse', name: 'Seef Bakehouse', area: 'Seef', type: 'Bakery café', footfall: 5, visitors: 420,
      open: 7, close: 23, featured: true, earned: 163200,
      accepts: ['snacks', 'candles', 'accessories', 'perfume'],
      scene: { wall: '#F4E2C1', floor: '#C69D70', prop: 'bread' },
      spaces: [
        { id: 'seef-a', name: 'Shelf A', spot: 'Beside the bread counter', kind: 'shelf', w: 70, d: 30, h: 40, week: 45000, month: 150000 },
        { id: 'seef-b', name: 'Shelf B', spot: 'Front window', kind: 'shelf', w: 60, d: 30, h: 40, week: 42000, month: 145000 }
      ] },
    { id: 'pilates-loft', name: 'Pilates Loft', area: 'Seef', type: 'Studio', footfall: 2, visitors: 70,
      open: 6, close: 21, featured: false, earned: 42500,
      accepts: ['skincare', 'accessories', 'abayas', 'snacks'],
      scene: { wall: '#DDE4E7', floor: '#C0A690', prop: 'mat' },
      spaces: [
        { id: 'pilates-a', name: 'Shelf A', spot: 'Front desk', kind: 'shelf', w: 50, d: 25, h: 35, week: 25000, month: 80000 }
      ] },
    { id: 'riffa-roastery', name: 'Riffa Roastery', area: 'Riffa', type: 'Café', footfall: 3, visitors: 200,
      open: 7, close: 23, featured: false, earned: 91800,
      accepts: ['candles', 'perfume', 'snacks', 'accessories', 'skincare'],
      scene: { wall: '#E6CFBA', floor: '#AA8160', prop: 'counter' },
      spaces: [
        { id: 'riffa-a', name: 'Shelf A', spot: 'By the brew bar', kind: 'shelf', w: 60, d: 30, h: 40, week: 27000, month: 90000 },
        { id: 'riffa-rack', name: 'Corner rack', spot: 'Family seating', kind: 'rack', w: 80, d: 40, h: 150, week: 38000, month: 125000 }
      ] },
    { id: 'liwan', name: 'Liwan Café', area: 'Muharraq', type: 'Café', footfall: 3, visitors: 150,
      open: 8, close: 23, featured: false, earned: 97600,
      accepts: ['perfume', 'abayas', 'candles', 'accessories', 'snacks'],
      scene: { wall: '#EBDDC3', floor: '#B58D67', prop: 'arch' },
      spaces: [
        { id: 'liwan-a', name: 'Shelf A', spot: 'Under the courtyard arch', kind: 'shelf', w: 60, d: 30, h: 40, week: 30000, month: 100000 },
        { id: 'liwan-rack', name: 'Display rack', spot: 'Majlis room', kind: 'rack', w: 80, d: 40, h: 160, week: 40000, month: 135000 }
      ] }
  ],

  brands: [
    { id: 'warda', name: 'Warda Candles', cat: 'candles', home: 'Riffa', founder: 'Noor', ig: '@warda.candles',
      color: '#A33A4F', tint: '#F7E4E1',
      story: 'Hand-poured soy candles scented with oud, rose and saffron, made in small batches at home in Riffa.',
      products: [
        { id: 'w1', name: 'Oud & Rose candle', price: 12000, stock: 8, c: '#C9707E' },
        { id: 'w2', name: 'Saffron Night candle', price: 14000, stock: 6, c: '#D9A441' },
        { id: 'w3', name: 'Jasmine Courtyard candle', price: 11000, stock: 8, c: '#EFE4CF' },
        { id: 'w4', name: 'Mini trio gift set', price: 18000, stock: 4, c: '#8E5A73' }
      ] },
    { id: 'areej', name: 'Areej Scents', cat: 'perfume', home: 'Muharraq', founder: 'Maryam', ig: '@areej.scents',
      color: '#5E4A86', tint: '#ECE6F3',
      story: 'Small-batch attars and perfume oils blended from Gulf oud and Taif rose.',
      products: [
        { id: 'a1', name: 'Taif Rose attar, 12 ml', price: 16000, stock: 6, c: '#D98BA0' },
        { id: 'a2', name: 'Oud Al Bahr, 50 ml', price: 28000, stock: 4, c: '#5A4334' },
        { id: 'a3', name: 'Musk Tahara, 6 ml', price: 7500, stock: 10, c: '#EFE9DF' },
        { id: 'a4', name: 'Bakhoor box', price: 9000, stock: 6, c: '#9A6B3E' }
      ] },
    { id: 'hayrat', name: 'Hayrat Skin', cat: 'skincare', home: 'Saar', founder: 'Fatima', ig: '@hayrat.skin',
      color: '#2F7179', tint: '#E1EEEE',
      story: 'Gentle skincare with date-seed oil and pearl powder, inspired by Bahrain’s pearling heritage.',
      products: [
        { id: 'h1', name: 'Date-seed face oil', price: 13500, stock: 6, c: '#C98F3E' },
        { id: 'h2', name: 'Pearl glow cream', price: 15000, stock: 6, c: '#F2ECE4' },
        { id: 'h3', name: 'Rose water lotion', price: 6000, stock: 10, c: '#E9B7C0' },
        { id: 'h4', name: 'Brightening serum', price: 11000, stock: 6, c: '#C96F6F' }
      ] },
    { id: 'nasij', name: 'Nasij Abayas', cat: 'abayas', home: 'Isa Town', founder: 'Huda', ig: '@nasij.abayas',
      color: '#3A3230', tint: '#ECE6E0',
      story: 'Everyday abayas in linen and crepe, cut and stitched by a mother-and-daughter team.',
      products: [
        { id: 'n1', name: 'Linen day abaya', price: 38000, stock: 3, c: '#3A3533' },
        { id: 'n2', name: 'Crepe open abaya', price: 45000, stock: 3, c: '#5B4A3F' },
        { id: 'n3', name: 'Embroidered sleeve abaya', price: 55000, stock: 2, c: '#201B1B' },
        { id: 'n4', name: 'Lace cuff abaya', price: 48000, stock: 3, c: '#6E5E57' }
      ] },
    { id: 'sadaf', name: 'Sadaf Studio', cat: 'accessories', home: 'Adliya', founder: 'Layla', ig: '@sadaf.studio',
      color: '#8A6A3C', tint: '#F3EBDC',
      story: 'Mother-of-pearl earrings, rings and hair clips, finished by hand in Adliya.',
      products: [
        { id: 's1', name: 'Pearl drop earrings', price: 12000, stock: 6, c: '#EFE8DC' },
        { id: 's2', name: 'Seashell pearl studs', price: 8500, stock: 6, c: '#E6CFAF' },
        { id: 's3', name: 'Gold ring stack', price: 9500, stock: 6, c: '#D6C3A0' },
        { id: 's4', name: 'Pink pearl set', price: 16000, stock: 4, c: '#B9895A' }
      ] },
    { id: 'tamr', name: 'Tamr Bites', cat: 'snacks', home: 'Sitra', founder: 'Ali', ig: '@tamr.bites',
      color: '#7A4A2A', tint: '#F2E5D6',
      story: 'Stuffed dates and date-nut bites, packed in gift boxes that keep for weeks.',
      products: [
        { id: 't1', name: 'Stuffed dates, box of 12', price: 6500, stock: 10, c: '#6B3B1F' },
        { id: 't2', name: 'Date & pistachio bites', price: 4500, stock: 12, c: '#7E8F4E' },
        { id: 't3', name: 'Khalas dates, 1 kg', price: 5000, stock: 8, c: '#A86F3C' },
        { id: 't4', name: 'Mixed dates box', price: 7500, stock: 8, c: '#4A2615' }
      ] }
  ],

  /* Bookings that exist before the demo starts. start = days from today. */
  seedBookings: [
    { id: 'RS-20431', brand: 'areej', space: 'fanar-b', start: -10, plan: 'week', units: 4 },
    { id: 'RS-20388', brand: 'nasij', space: 'fanar-rack', start: -20, plan: 'month', units: 1 },
    { id: 'RS-20512', brand: 'tamr', space: 'loomi-rack', start: -5, plan: 'month', units: 1 },
    { id: 'RS-20540', brand: 'hayrat', space: 'saar-b', start: -3, plan: 'week', units: 2 },
    { id: 'RS-20497', brand: 'sadaf', space: 'glow-a', start: -7, plan: 'week', units: 3 },
    { id: 'RS-20561', brand: 'sadaf', space: 'seef-a', start: -2, plan: 'week', units: 2 },
    { id: 'RS-20415', brand: 'tamr', space: 'seef-b', start: -12, plan: 'month', units: 1 },
    { id: 'RS-20577', brand: 'nasij', space: 'liwan-a', start: -1, plan: 'week', units: 3 },
    { id: 'RS-20602', brand: 'areej', space: 'liwan-rack', start: 20, plan: 'week', units: 2 },
    { id: 'RS-20598', brand: 'hayrat', space: 'pilates-a', start: 12, plan: 'week', units: 2 },
    { id: 'RS-20611', brand: 'warda', space: 'riffa-a', start: 18, plan: 'week', units: 2 }
  ],

  /* QR sales that happened before the demo. ago = hours before now. */
  seedSales: [
    { id: 'R-48102', space: 'fanar-b', items: [['a1', 1]], ago: 3, method: 'benefit' },
    { id: 'R-48077', space: 'fanar-rack', items: [['n1', 1]], ago: 26, method: 'apple' },
    { id: 'R-48061', space: 'fanar-b', items: [['a3', 2]], ago: 30, method: 'benefit' },
    { id: 'R-48019', space: 'fanar-b', items: [['a4', 1]], ago: 50, method: 'benefit' },
    { id: 'R-47988', space: 'fanar-rack', items: [['n4', 1]], ago: 75, method: 'benefit' },
    { id: 'R-48095', space: 'loomi-rack', items: [['t1', 2]], ago: 5, method: 'apple' },
    { id: 'R-48088', space: 'seef-b', items: [['t3', 1]], ago: 8, method: 'benefit' },
    { id: 'R-48070', space: 'glow-a', items: [['s1', 1]], ago: 20, method: 'benefit' },
    { id: 'R-48058', space: 'saar-b', items: [['h2', 1]], ago: 28, method: 'apple' },
    { id: 'R-48033', space: 'seef-a', items: [['s2', 2]], ago: 40, method: 'benefit' }
  ],

  /* Past five months of venue payouts, as shares of this month's starting figure. */
  historyShape: [0.68, 0.83, 0.72, 0.98, 0.92]
};
