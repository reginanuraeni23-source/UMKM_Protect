/* Inline SVG icons for UMKM Protect. ICON(name, size = 24, cls = '') -> SVG markup string.
   No ids are used, so the same icon can appear any number of times. */
var ICON = (function () {
  var BLUE = '#0848a9', LIGHT = '#bcd3f5', LINE = '#5b86c9';
  var SHIELD = 'M12 2.5 20 5.5v6c0 5-3.4 8.5-8 10-4.600-1.500-8-5-8-10v-6z';
  var BELL = 'M5 17.500c1.200-1.200 1.800-2.500 1.800-4.500v-3a5.200 5.200 0 0 1 10.400 0v3c0 2 .600 3.300 1.800 4.500zM10 20.500a2.200 2.200 0 0 0 4 0M12 4.800V3';

  // Outline icon in currentColor.
  function line(body, width) {
    return '<g fill="none" stroke="currentColor" stroke-width="' + (width || 1.8) +
      '" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>';
  }
  function path(d, fill, extra) {
    return '<path d="' + d + '" fill="' + (fill || 'currentColor') + '"' + (extra ? ' ' + extra : '') + '/>';
  }
  function p(d) { return '<path d="' + d + '"/>'; }
  function rect(x, y, w, h, rx, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '"' +
      (fill ? ' fill="' + fill + '"' : '') + (extra ? ' ' + extra : '') + '/>';
  }
  function circle(x, y, r, fill, extra) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' +
      (fill ? ' fill="' + fill + '"' : '') + (extra ? ' ' + extra : '') + '/>';
  }
  function badge(label, color) {
    return rect(0.75, 0.75, 46.5, 22.5, 5, '#fff', 'stroke="' + color + '" stroke-width="1.5"') +
      '<text x="24" y="16" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" fill="' +
      color + '">' + label + '</text>';
  }

  function qr() {
    var N = 25, d = '', x, y;
    function finder(x, y) { return 'M' + x + ' ' + y + 'h7v7h-7zM' + (x + 1) + ' ' + (y + 1) + 'v5h5v-5zM' + (x + 2) + ' ' + (y + 2) + 'h3v3h-3z'; }
    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        if ((x < 8 && (y < 8 || y > N - 9)) || (x > N - 9 && y < 8)) continue;
        if ((x * x * 3 + y * y * 5 + x * y * 7 + x + y * 2) % 11 < 5) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      }
    }
    d += finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);
    return rect(-2, -2, N + 4, N + 4, 1, '#fff') + path(d, '#111', 'fill-rule="evenodd" shape-rendering="crispEdges"');
  }

  // Scalloped storefront, 120x110, used by the colour illustrations.
  function storefront() {
    var awning = '', i;
    for (i = 0; i < 5; i++) {
      awning += path('M' + (22 + i * 15.2) + ' 12h15.200L' + (10 + (i + 1) * 20) + ' 40a10 10 0 0 1-20 0z', i % 2 ? '#fff' : BLUE);
    }
    return rect(18, 40, 84, 64, 3, LIGHT) + rect(28, 62, 26, 42, 3, BLUE) + circle(48, 84, 2, '#fff') +
      rect(64, 62, 28, 22, 3, '#fff', 'stroke="' + LINE + '" stroke-width="3"') +
      '<path d="M78 62v22M64 73h28" stroke="' + LINE + '" stroke-width="2"/>' +
      rect(20, 6, 80, 8, 3, '#063a8a') + awning +
      '<path d="M10 40 22 12h76l12 28" fill="none" stroke="#063a8a" stroke-width="1.5" stroke-linejoin="round"/>' +
      rect(8, 103, 104, 6, 3, LINE);
  }

  function nest(x, y, scale, body) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + body + '</g>';
  }

  var TREE = rect(35, 62, 10, 44, 3, '#8a5a3b') + circle(24, 50, 20, '#3f9b62') + circle(56, 50, 20, '#3f9b62') +
    circle(40, 30, 26, '#54b476') + circle(32, 24, 7, '#7dcc98') + rect(14, 104, 52, 5, 2.5, '#2f7a4c');

  // [viewBox, body]; a plain string means viewBox 0 0 24 24.
  var I = {
    logo: path(SHIELD, BLUE, 'stroke="' + BLUE + '" stroke-width="1.5" stroke-linejoin="round"') +
      '<path d="m8 11.800 2.800 2.800 5.200-5.400" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    shop: path('M5 2.500h14l3.500 6.800h-21z') +
      path('M1.500 9.300h5.250a2.625 2.625 0 0 1-5.250 0zm5.250 0H12a2.625 2.625 0 0 1-5.250 0zm5.250 0h5.250a2.625 2.625 0 0 1-5.250 0zm5.250 0h5.250a2.625 2.625 0 0 1-5.250 0z') +
      path('M3.500 12.500h17V22h-17zM6 22h5v-5a2.500 2.500 0 0 0-5 0zm7.500-6.500V19h5v-3.500z', null, 'fill-rule="evenodd"'),
    hand: '<g transform="rotate(-14 12 13)" fill="none" stroke="#d39466" stroke-linecap="round"><path d="M8.300 13V6.500M11.300 12V4M14.300 12V4.500M17.300 13V7" stroke-width="2.5"/><path d="M8.500 17 4.800 12.800" stroke-width="2.7"/><path d="M7.050 11.500h11.500V16a5.750 5.750 0 0 1-11.500 0z" fill="#d39466" stroke="none"/></g>',
    bell: line(p(BELL)),
    list: line(rect(3, 3, 18, 18, 5) + p('M11 8h6M11 12h6M11 16h6M7.500 8h.010M7.500 12h.010M7.500 16h.010')),
    history: line(p('M3.500 12a8.500 8.500 0 1 0 2.800-6.300L3.500 8.500') + p('M3.500 3.800v4.700h4.700M12 7.500V12l3.500 2')),
    help: path('M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 1 0 0-21zM12 5.500c-2.300 0-3.900 1.400-4 3.600h2.400c.1-1 .7-1.600 1.600-1.600s1.600.6 1.600 1.4c0 .7-.4 1.1-1.2 1.7-1 .8-1.500 1.5-1.500 2.9v.5h2.300v-.4c0-.8.3-1.200 1.2-1.9 1-.8 1.700-1.6 1.7-3 0-1.9-1.700-3.200-4.100-3.200zM12 15.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 1 0 0-3z', null, 'fill-rule="evenodd"'),
    userSearch: line(circle(10, 7.500, 4.500) + p('M2.500 20.500c0-4.200 3-6.500 7-6.500 1 0 1.900.1 2.700.4') + circle(16.500, 16.500, 3.300) + p('m19 19 2.500 2.500')),
    home: path('M12 2.500 22 11h-2.500v10h-5v-6.500h-5V21h-5V11H2z', null, 'stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"'),
    claim: line(p(SHIELD) + p('M12 7q.8 3.700 4.500 4.500-3.700.8-4.500 4.500-.8-3.700-4.500-4.500Q11.200 10.700 12 7z'), 1.6),
    user: circle(12, 7, 4.800, 'currentColor') + path('M3 19c0-3.600 4-5.500 9-5.500s9 1.900 9 5.500v2.500H3z'),
    shield: line(p(SHIELD) + p('m8.500 11.800 2.500 2.500 4.700-4.800')),
    mail: line(rect(3, 5, 18, 14, 2.5) + p('m4 7 8 6 8-6')),
    check: line(p('m4.500 12.500 5 5 10-11'), 2.4),
    chevron: line(p('m9 5 7 7-7 7'), 2),
    back: line(p('M20 12H4.500M11 5l-7 7 7 7'), 2),
    search: line(circle(10.500, 10.500, 6.500) + p('m15.500 15.500 5 5')),
    clock: line(circle(12, 12, 9) + p('M12 7v5l3.500 2')),
    headset: line(p('M4 15v-3a8 8 0 0 1 16 0v3') + rect(3, 13, 4, 6, 1.5) + rect(17, 13, 4, 6, 1.5) + p('M19 19c0 1.700-2 2.500-5 2.500h-2')),
    gear: line(circle(12, 12, 6.500) + circle(12, 12, 2.500) + p('M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100')),
    eye: line(p('M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z') + circle(12, 12, 3)),
    eyeOff: line(p('M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z') + circle(12, 12, 3) + p('M4 4l16 16')),
    lock: line(rect(4.500, 10, 15, 11, 2.5) + p('M8 10V7a4 4 0 0 1 8 0v3M12 14.500v2.500')),
    info: line(circle(12, 12, 9) + p('M12 11v6M12 7.500h.010')),
    megaphone: line(p('M3 9.500v5h4l10 5v-15l-10 5zM7 14.500l1.500 6h3L10 16M20.500 9.500v5')),
    calendar: line(rect(3.500, 5, 17, 16, 2.5) + p('M3.500 10h17M8 3v4M16 3v4M8 14h.010M12 14h.010M16 14h.010M8 17.500h.010M12 17.500h.010')),
    upload: line(p('M12 15.500V4M7 9l5-5 5 5M4 15v3.500A1.500 1.500 0 0 0 5.500 20h13a1.500 1.500 0 0 0 1.500-1.500V15')),
    camera: line(p('M3 8.500A1.500 1.500 0 0 1 4.500 7H8l1.500-2.500h5L16 7h3.500A1.500 1.500 0 0 1 21 8.500V18a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18z') + circle(12, 13, 3.500)),
    edit: line(p('M4 20l1-4.500L15.500 5a2.100 2.100 0 0 1 3 0l.5.500a2.100 2.100 0 0 1 0 3L8.500 19zM13.500 7l3.500 3.500')),
    logout: line(p('M10 4H5.500A1.500 1.500 0 0 0 4 5.500v13A1.500 1.500 0 0 0 5.500 20H10M9.500 12H20M16 8l4 4-4 4')),
    doc: line(p('M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M8.500 13h7M8.500 17h5')),
    bank: line(p('M3 9l9-5.500L21 9zM5.500 12v5.500M10 12v5.500M14 12v5.500M18.500 12v5.500M3.500 20.500h17')),
    card: line(rect(2.500, 5, 19, 14, 2.5) + p('M2.500 10h19M6 15h4')),
    wallet: line(p('M18 7V5a1 1 0 0 0-1.300-1L4.500 7') + rect(3, 7, 18, 13.500, 2.5) + p('M21 11.500h-4.500a2.250 2.250 0 0 0 0 4.500H21')),

    qris: ['0 0 48 24', badge('QRIS', '#c8102e')],
    gopay: ['0 0 48 24', badge('GoPay', '#007a99')],
    dana: ['0 0 48 24', badge('DANA', '#0a6fd1')],
    qrCode: ['-2 -2 29 29', qr()],

    signal: ['0 0 18 12', path('M0 8h3v4H0zM5 5.500h3V12H5zM10 3h3v9h-3zM15 0h3v12h-3z')],
    wifi: ['0 0 16 12', path('M8 12 5.600 9.400a3.500 3.500 0 0 1 4.800 0zM3.900 7.600 2.300 5.900a8.300 8.300 0 0 1 11.400 0l-1.600 1.700a6 6 0 0 0-8.2 0zM1.100 4.600 0 3.400a11.700 11.700 0 0 1 16 0l-1.100 1.200a10 10 0 0 0-13.800 0z')],
    battery: ['0 0 27 12', rect(0.5, 0.5, 23, 11, 3, 'none', 'stroke="currentColor" opacity=".45"') +
      rect(2, 2, 20, 8, 1.8, 'currentColor') + path('M25 4a2.200 2.200 0 0 1 0 4z', null, 'opacity=".5"')],

    ktp: ['0 0 160 100', rect(1, 1, 158, 98, 10, LIGHT, 'stroke="' + LINE + '" stroke-width="2"') +
      rect(40, 10, 80, 6, 3, BLUE) + rect(52, 20, 56, 4, 2, LINE) +
      rect(112, 34, 34, 44, 4, '#fff') + circle(129, 49, 8, LINE) + path('M116 74c0-10 6-15 13-15s13 5 13 15z', LINE) +
      rect(14, 34, 82, 6, 3, BLUE) + rect(14, 47, 66, 4, 2, LINE) + rect(14, 57, 74, 4, 2, LINE) +
      rect(14, 67, 52, 4, 2, LINE) + rect(14, 77, 62, 4, 2, LINE) + rect(116, 84, 26, 4, 2, LINE)],

    face: ['0 0 120 120', circle(60, 60, 50, LIGHT) + circle(60, 50, 20, LINE) +
      path('M27 98c3-18 17-25 33-25s30 7 33 25a50 50 0 0 1-66 0z', LINE) +
      '<path d="M6 30V14a8 8 0 0 1 8-8h16M90 6h16a8 8 0 0 1 8 8v16M114 90v16a8 8 0 0 1-8 8H90M30 114H14a8 8 0 0 1-8-8V90" fill="none" stroke="' +
      BLUE + '" stroke-width="5" stroke-linecap="round"/>'],

    shopColor: ['0 0 120 110', storefront()],
    tree: ['0 0 80 110', TREE],

    shieldHero: ['0 0 240 220', circle(120, 108, 102, '#e8f0fc') +
      path('M120 12 202 42v62c0 50-34 85-82 104-48-19-82-54-82-104V42z', BLUE) +
      path('M120 28 188 53v51c0 42-27 71-68 89-41-18-68-47-68-89V53z', '#fff') +
      nest(60, 58, 1, storefront()) +
      circle(188, 164, 26, '#2e9e62', 'stroke="#fff" stroke-width="5"') +
      '<path d="m176 164 9 9 16-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      path('M30 40q2 10 12 12-10 2-12 12-2-10-12-12 10-2 12-12zM212 66q1.500 7.500 9 9-7.500 1.500-9 9-1.500-7.500-9-9 7.500-1.500 9-9z', LINE)],

    claimDoc: ['0 0 120 140', rect(10, 14, 90, 118, 8, '#fff', 'stroke="' + BLUE + '" stroke-width="3"') +
      rect(35, 6, 40, 18, 5, BLUE) + rect(24, 38, 48, 7, 3.5, BLUE) +
      rect(24, 56, 10, 10, 2, LIGHT) + rect(42, 59, 44, 4, 2, LINE) +
      rect(24, 74, 10, 10, 2, LIGHT) + rect(42, 77, 36, 4, 2, LINE) +
      rect(24, 92, 10, 10, 2, LIGHT) + rect(42, 95, 28, 4, 2, LINE) +
      '<path d="m26 61 3 3 5-6M26 79l3 3 5-6" fill="none" stroke="' + BLUE + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M24 118q6-9 10-1t12-3" fill="none" stroke="' + LINE + '" stroke-width="2" stroke-linecap="round"/>' +
      path('m76 124 3-14 28-32 11 10-28 32z', '#f5b83d') + path('m76 124 3-14 11 10z', '#3b3b3b')],

    celebrate: ['0 0 120 120', path('M12 108 38 50l32 32z', '#f5b83d') +
      path('m22 86 20 14-9 4-15-11zM31 66l30 22-9 4-25-17z', '#e8604c') +
      '<g fill="none" stroke-width="4" stroke-linecap="round"><path d="M52 46q-2-16 10-22t6-16" stroke="' + BLUE +
      '"/><path d="M66 62q14-18 26-12t20-6" stroke="#e8604c"/><path d="M74 76q14-4 20 6t16 6" stroke="#2e9e62"/></g>' +
      circle(32, 24, 5, '#e8604c') + circle(92, 24, 4, '#f5b83d') + circle(104, 66, 4, BLUE) + circle(80, 102, 3.5, LINE) +
      rect(78, 12, 8, 8, 1.5, '#2e9e62', 'transform="rotate(25 82 16)"') +
      rect(14, 40, 7, 7, 1.5, LINE, 'transform="rotate(-20 17 43)"') +
      rect(98, 100, 8, 8, 1.5, '#f5b83d', 'transform="rotate(35 102 104)"')],

    waveTop: ['0 0 393 170', path('M0 0h393v118c-62 46-122 40-190 8S70 96 0 150z', LIGHT) +
      path('M0 0h393v76c-54 48-124 52-198 18S62 62 0 108z', LINE) +
      path('M0 0h393v36c-60 52-130 54-205 26S58 38 0 66z', BLUE)],
    waveBottom: ['0 0 393 170', path('M0 170h393V20c-70 54-123 66-191 34S70 6 0 52z', LIGHT) +
      path('M0 170h393V62c-54 48-124 62-198 32S62 62 0 94z', LINE) +
      path('M0 170h393v-66c-60 40-130 46-205 22S58 108 0 134z', BLUE)]
  };

  return function (name, size, cls) {
    if (!Object.prototype.hasOwnProperty.call(I, name)) {
      console.warn('ICON: unknown name "' + name + '"');
      return '';
    }
    var def = typeof I[name] === 'string' ? ['0 0 24 24', I[name]] : I[name];
    var box = def[0].split(' ');
    var w = size === undefined ? 24 : size;
    var h = Math.round(w * box[3] / box[2] * 100) / 100;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + def[0] + '" width="' + w + '" height="' + h +
      '" class="ic ic-' + name + (cls ? ' ' + String(cls).replace(/[&<>"]/g, '') : '') +
      '" aria-hidden="true" focusable="false">' + def[1] + '</svg>';
  };
})();
