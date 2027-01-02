/* Ícones próprios da Fazendinha, desenhados em SVG (no lugar dos emojis).
   O texto do jogo continua escrito com o emoji; aqui ele é trocado pelo desenho, nos botões, avisos e no mapa. */
(function () {
  'use strict';
  var L = '#3a2014';
  function f(c) { return ' fill="' + (c || 'none') + '"'; }
  function p(d, c, extra) { return '<path d="' + d + '"' + f(c) + (extra || '') + '/>'; }
  function ci(x, y, r, c, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + f(c) + (extra || '') + '/>'; }
  function el(x, y, rx, ry, c, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + f(c) + (extra || '') + '/>'; }
  function re(x, y, w, h, r, c, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"' + f(c) + (extra || '') + '/>'; }
  function li(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '"/>'; }
  var sem = ' stroke="none"';
  function brilho(d) { return li(d, '#ffffff', 1.8).replace('/>', ' opacity=".7"/>'); }
  function gr(cls, inner) { return '<g class="' + cls + '">' + inner + '</g>'; }
  /* animações curtas e leves, só onde faz sentido */
  var ANIMA = '<style>.t{animation:t 1.6s ease-in-out infinite;transform-origin:16px 16px}@keyframes t{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.75)}}' +
    '.b{animation:b 1.4s ease-in-out infinite}@keyframes b{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}' +
    '.s{animation:s 2.4s ease-in-out infinite;transform-origin:16px 5px}@keyframes s{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(12deg)}80%{transform:rotate(-10deg)}90%{transform:rotate(5deg)}}' +
    '.c{animation:c 1.2s ease-in-out infinite;transform-origin:16px 17px}@keyframes c{0%,40%,100%{transform:scale(1)}20%{transform:scale(1.14)}}' +
    '@media (prefers-reduced-motion:reduce){.t,.b,.s,.c{animation:none}}</style>';

  var folha = re(6, 3, 20, 26, 3, '#fff3d6');
  var rosto = function (boca, extra, cor) { return ci(16, 16, 13, cor || '#ffd54a') + ci(11.5, 13, 1.8, L, sem) + ci(20.5, 13, 1.8, L, sem) + li(boca, L, 2.2) + (extra || ''); };
  var gota = function (x, y, s) { return p('M' + x + ' ' + y + 'c' + (3 * s) + ' ' + (4 * s) + ' ' + (4 * s) + ' ' + (6 * s) + ' ' + (4 * s) + ' ' + (7.5 * s) + 'a' + (4 * s) + ' ' + (4 * s) + ' 0 0 1-' + (8 * s) + ' 0c0-' + (1.5 * s) + ' ' + s + '-' + (3.5 * s) + ' ' + (4 * s) + '-' + (7.5 * s) + 'z', '#4fb3ef'); };
  var peixe = function (c, c2, mais) { return p('M24 16l6-6v12z', c2) + el(15, 16, 11.5, 8, c) + ci(9.5, 14, 2.2, '#fff') + ci(9, 14, 1, L, sem) + li('M15 11c2 3 2 7 0 10', L, 1.4) + (mais || ''); };
  var cesta = function (x) { return li('M4 6h4l3.5 14h13L28 10H10', L, 2.6) + p('M10 10h18l-3.5 10h-13z', x || '#ffd66b') + ci(13, 25.5, 2.6, '#6b7b88') + ci(23, 25.5, 2.6, '#6b7b88'); };

  var D = {
    '🪙': ci(16, 16, 13, '#f2b21c') + ci(16, 16, 9, '#ffd952', ' stroke="#b97d06"') + p('M16 10l1.8 3.8 4.2.5-3.1 2.9.8 4.1L16 19.2l-3.7 2.1.8-4.1-3.1-2.9 4.2-.5z', '#fff0a0', ' stroke="#b97d06" stroke-width="1.2"') + brilho('M7 12c1-3 3-5 6-6'),
    '💧': gota(16, 3, 1.5) + brilho('M11 19c0 2 1 4 3 5'),
    '💦': gr('b', gota(10, 5, 0.9) + gota(22, 12, 1.1) + gota(12, 19, 0.7)),
    '🎒': li('M11 9V7a5 4 0 0 1 10 0v2', L, 2.4) + re(6, 8, 20, 21, 7, '#e0703a') + re(9, 17, 14, 9, 3, '#f59a4c') + li('M7 14h18', L) + re(14, 12.5, 4, 5, 1, '#ffd952'),
    '🌱': p('M4 27c4-5 20-5 24 0z', '#9a6232') + li('M16 25V14', '#3f8f2e', 3) + gr('', p('M16 16C10 17 5 13 5 7c7 0 11 3 11 9z', '#6fc24a') + p('M16 14c0-6 4-9 11-9 0 6-5 10-11 9z', '#8fd35c')),
    '🎄': re(13.5, 24, 5, 6, 1, '#8a5a30') + p('M16 5l8 9h-4l7 10H5l7-10H8z', '#2f9a4a') + ci(12, 20, 1.8, '#ff5a4d') + ci(20, 21, 1.8, '#ffd952') + ci(16, 14, 1.8, '#4fb3ef') + gr('t', p('M16 1l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z', '#ffe35a', ' stroke-width="1.2"')),
    '🧹': li('M25 4L14 17', '#a8743f', 3.6) + p('M11 14l8 7-5 9c-4-1-9-5-11-9z', '#f0c34a') + li('M7 22l4-4M10 25l4-4M13 27l3-3', '#a97a12', 1.4) + li('M11 14l8 7', '#d23b34', 3.4),
    '🌾': li('M16 30V10M10 29c0-8 1-12 4-16M22 29c0-8-1-12-4-16', '#b8881c', 2) + [6, 11, 16].map(function (y) { return el(13, y, 2.4, 3.8, '#f4c63c', ' transform="rotate(-32 13 ' + y + ')"') + el(19, y, 2.4, 3.8, '#f4c63c', ' transform="rotate(32 19 ' + y + ')"'); }).join('') + el(16, 4.5, 2.4, 3.6, '#ffd952'),
    '👥': ci(22, 11, 5, '#e8b48a') + p('M15 28c0-9 14-9 14 0z', '#4f86d9') + ci(11, 12, 6, '#f2c9a0') + p('M2 29c0-12 18-12 18 0z', '#e0603a') + p('M5 10c0-7 12-8 12 0-4 0-6-1-7-3-1 2-2 3-5 3z', '#7a4a24'),
    '🔒': li('M10 15v-4a6 6 0 0 1 12 0v4', '#7d8a98', 3.4) + re(6, 14, 20, 15, 4, '#f2b230') + ci(16, 20, 2.6, L, sem) + re(14.8, 20, 2.4, 5, 1, L, sem) + brilho('M9 18v6'),
    '💗': gr('c', p('M16 28C6 21 3 16 3 11a7 6.5 0 0 1 13-3 7 6.5 0 0 1 13 3c0 5-3 10-13 17z', '#ff6f9c') + brilho('M7 10c1-2 2-3 4-3')),
    '⚡': gr('t', p('M18 2L6 18h8l-2 12 14-18h-9z', '#ffd631')),
    '⚠': p('M16 3l14 25H2z', '#ffcf3a') + re(14.4, 11, 3.2, 9, 1.5, L, sem) + ci(16, 24, 2, L, sem),
    '📥': re(3, 17, 26, 12, 3, '#6fa8dc') + p('M3 19h7l2 4h8l2-4h7', '#5a92c4') + gr('b', p('M12.5 2h7v8h4.5L16 18 8 10h4.5z', '#7cc94f')),
    '🗺': p('M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z', '#f6e3b0') + li('M11 4v21M21 7v21', '#c8a45c', 1.6) + li('M6 21c3-6 7-2 9-7s6-2 8-4', '#d23b34', 2).replace('/>', ' stroke-dasharray="3 2.5"/>') + p('M23 13a3.4 3.4 0 1 1 5 0l-2.500 4z', '#e8483a'),
    '🗑': re(13, 3, 6, 4, 1.5, '#b8c4d0') + p('M7 10h18l-2 19H9z', '#9fb0bf') + li('M12.500 14v11M16 14v11M19.500 14v11', '#5d6b78', 1.8) + re(5, 6.500, 22, 4, 2, '#cdd8e2'),
    '💾': p('M4 6a2 2 0 0 1 2-2h18l4 4v18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', '#4f7fd0') + re(9, 4, 13, 8, 1, '#dfe8f2') + re(17, 5.500, 3, 5, .5, '#4f7fd0') + re(8, 17, 16, 11, 1, '#fff8ea') + li('M11 21h10M11 24.500h7', '#b8a070', 1.5),
    '🍖': li('M19 13l6-6', '#f4ead6', 5) + ci(26, 5.500, 2.6, '#fff8ea') + ci(27.500, 8.500, 2.6, '#fff8ea') + p('M19 12c3 4 0 11-6 14s-11 0-10-5 5-11 9-11c3 0 5 0 7 2z', '#b5562c') + brilho('M7 20c1-3 3-5 6-6'),
    '⛏': li('M7 28L22 9', '#a8743f', 3.8) + p('M8 5c9-4 17 1 20 11-5-5-9-6-12-5-3-2-5-4-8-6z', '#aab7c4'),
    '🧰': li('M11 11V7h10v4', L, 2.600) + re(3, 11, 26, 17, 3, '#d9453a') + li('M3 17h26', L) + re(13, 14.500, 6, 6, 1, '#ffd952') + brilho('M6 22v3'),
    '🔑': ci(10, 11, 7.500, '#ffcf3a') + ci(10, 11, 3, '#fff3c0') + p('M14 15l3-3 12 12v5h-5v-3h-3v-3h-3z', '#ffcf3a'),
    '🍎': li('M16 10c0-3 1-5 3-7', '#6b4020', 2.200) + p('M17 8c2-4 6-5 9-3-2 4-6 5-9 3z', '#6fc24a') + p('M16 11c4-4 12-3 12 6 0 7-5 13-8 12-2 0-2-1-4-1s-2 1-4 1c-3 1-8-5-8-12 0-9 8-10 12-6z', '#e8402e') + brilho('M8 16c0-2 2-4 4-4'),
    '🌿': li('M16 30c0-8-1-14-3-18M16 26c2-6 5-10 9-13M15 24c-3-4-6-6-10-7', '#3f8f2e', 2.400) + el(12, 9, 3.500, 6, '#7cc94f', ' transform="rotate(-20 12 9)"') + el(25, 11, 3.500, 6, '#6fc24a', ' transform="rotate(45 25 11)"') + el(6, 16, 3.500, 6, '#8fd35c', ' transform="rotate(-55 6 16)"'),
    '✨': gr('t', p('M12 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3z', '#ffe35a') + p('M25 3l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z', '#fff3a0', ' stroke-width="1.4"') + p('M25 21l1.200 3.300 3.300 1.200-3.300 1.200-1.200 3.300-1.200-3.300-3.300-1.200 3.300-1.200z', '#fff3a0', ' stroke-width="1.4"')),
    '❓': ci(16, 16, 13.500, '#4f9ee0') + li('M11.500 12.500c0-6 9.500-6 9.500 0 0 4-5 3.500-5 8', '#ffffff', 3.600) + ci(16, 25, 2.300, '#ffffff', sem),
    '⏳': re(6, 2, 20, 4, 2, '#a8743f') + re(6, 26, 20, 4, 2, '#a8743f') + p('M8 6h16c0 6-5 8-6 10 1 2 6 4 6 10H8c0-6 5-8 6-10-1-2-6-4-6-10z', '#dff3ff') + p('M11 9h10c-1 3-4 4-5 6-1-2-4-3-5-6z', '#f4c63c', sem) + p('M10 25c1-4 5-5 6-5s5 1 6 5z', '#f4c63c', sem),
    '⌛': re(6, 2, 20, 4, 2, '#a8743f') + re(6, 26, 20, 4, 2, '#a8743f') + p('M8 6h16c0 6-5 8-6 10 1 2 6 4 6 10H8c0-6 5-8 6-10-1-2-6-4-6-10z', '#dff3ff') + p('M10 25c1-5 5-7 6-7s5 2 6 7z', '#f4c63c', sem),
    '👀': el(9.500, 16, 7, 9, '#fff') + el(22.500, 16, 7, 9, '#fff') + ci(11.500, 17, 3.600, L, sem) + ci(24.500, 17, 3.600, L, sem) + ci(12.800, 15.600, 1.200, '#fff', sem) + ci(25.800, 15.600, 1.200, '#fff', sem),
    '🫏': p('M9 12L5 2c5 0 8 4 9 9zM23 12l4-10c-5 0-8 4-9 9z', '#9a8a7c') + el(16, 17, 10, 11, '#a99889') + el(16, 24, 8, 6.500, '#ece2d6') + ci(12, 15, 1.700, L, sem) + ci(20, 15, 1.700, L, sem) + ci(13.500, 24, 1.200, L, sem) + ci(18.500, 24, 1.200, L, sem) + p('M13 7c1 3 5 3 6 0-1 5-5 5-6 0z', '#4a3a30'),
    '🛒': cesta(),
    '🥚': el(16, 17, 10, 13, '#fff6e4') + brilho('M10 14c1-4 3-6 5-7') + el(16, 28, 7, 1.500, '#e8d5ae', sem),
    '⭐': gr('', p('M16 2l4.200 8.700 9.500 1.300-7 6.600 1.800 9.400L16 23.500 7.500 28l1.800-9.400-7-6.600 9.500-1.300z', '#ffd631') + brilho('M11 13l3-1')),
    '📦': p('M3 10l13-6 13 6v15l-13 5-13-5z', '#d9a35e') + p('M3 10l13 5 13-5-13-6z', '#eec07e') + li('M16 15v15', L) + p('M9 7.200l13 5.400v6l-3-1v-4L6 8.500z', '#f6e3b0'),
    '✔': ci(16, 16, 13.500, '#4cbb4c') + li('M8.500 16.500l5 5 10-11', '#ffffff', 4),
    '🪓': li('M8 29L21 8', '#a8743f', 3.800) + p('M17 5c6-4 11-1 12 5-3-1-5 0-6 3l-8-4z', '#c3ced9') + li('M22 4c3 0 6 2 7 6', '#eef3f8', 1.600),
    '🐞': li('M7 12l-4-2M6 19H2M8 25l-4 3M25 12l4-2M26 19h4M24 25l4 3M13 6l-3-4M19 6l3-4', L, 1.800) + ci(16, 9, 5, '#3a2a24') + ci(16, 19, 10.500, '#e8402e') + li('M16 9v20', L) + ci(11.500, 16, 2, L, sem) + ci(20.500, 16, 2, L, sem) + ci(12.500, 23, 2, L, sem) + ci(19.500, 23, 2, L, sem),
    '🐔': p('M12 8c-1-5 3-6 4-3 1-4 6-3 5 1 3-2 5 2 2 4z', '#e8402e') + ci(16, 17, 11, '#fffaf0') + ci(12, 14, 1.800, L, sem) + ci(20, 14, 1.800, L, sem) + p('M12.500 18h7L16 24z', '#f5a623') + p('M14.500 23c-1 4 4 4 3 0z', '#e8402e'),
    '😢': rosto('M11 23c2-3 8-3 10 0', p('M22 15c2 3 3 4 3 6a2.500 2.500 0 0 1-5 0c0-2 1-3 2-6z', '#4fb3ef', ' stroke-width="1.4"'), '#b9d4f2'),
    '😄': rosto('M9 19c2 7 12 7 14 0z', p('M11 20.500c2 4 8 4 10 0z', '#fff', sem), '#ffd54a'),
    '🙂': rosto('M10 20c3 4 9 4 12 0', '', '#ffe06e'),
    '😐': rosto('M11 21.500h10', '', '#ffe9a0'),
    '😟': rosto('M11 23c2-3 8-3 10 0', li('M8 9l5-1.500M24 9l-5-1.500', L, 1.800), '#ffc27a'),
    '✏': p('M4 28l3-9L21 5l7 7-14 14z', '#ffd952') + p('M4 28l3-9 7 7z', '#f2d2a8') + p('M4 28l1.500-4.500 3 3z', L) + p('M18.500 7.500l7 7 2.500-2.500a2 2 0 0 0 0-3L24 5a2 2 0 0 0-3 0z', '#ff8a9c'),
    '📝': folha + li('M10 10h12M10 15h12M10 20h6', '#a88a58', 1.800) + p('M15 29l1-5L26 13l4 4-10 11z', '#ffd952') + p('M26 13l4 4 1-1.500a1.500 1.500 0 0 0 0-2L29 11.500a1.500 1.500 0 0 0-2 0z', '#ff8a9c'),
    '📋': re(5, 5, 22, 25, 3, '#a8743f') + re(8, 8, 16, 19, 1, '#fff8ea') + re(11, 2.500, 10, 6, 2, '#b8c4d0') + li('M11 14h10M11 18.500h10M11 23h6', '#a88a58', 1.800),
    '🐕': p('M8 7C2 8 2 17 6 20l5-9zM24 7c6 1 6 10 2 13l-5-9z', '#6b4426') + el(16, 17, 10, 11, '#b97f45') + el(16, 22, 7, 6, '#f2dcc0') + ci(12, 14, 1.800, L, sem) + ci(20, 14, 1.800, L, sem) + el(16, 20, 2.800, 2, L, sem) + p('M14 24c0 5 4 5 4 0z', '#ff7a8c', ' stroke-width="1.4"'),
    '🏚': p('M4 14l5-7 7-4 7 4 5 7v15H4z', '#c9493a') + li('M2 15l6-9 8-4 8 4 6 9', '#fff3d6', 2.600) + re(10, 17, 12, 12, 1, '#8a4a22') + li('M10 17l12 12M22 17L10 29', '#fff3d6', 2) + ci(16, 10, 2.800, '#fff3d6'),
    '🐾': el(16, 22, 7.500, 6.500, '#b5763c') + el(6, 15, 3.200, 4, '#b5763c', ' transform="rotate(-20 6 15)"') + el(12, 8, 3.200, 4.200, '#b5763c') + el(20, 8, 3.200, 4.200, '#b5763c') + el(26, 15, 3.200, 4, '#b5763c', ' transform="rotate(20 26 15)"'),
    '🔔': gr('s', p('M16 4c-7 0-9 6-9 11 0 6-3 7-3 9h24c0-2-3-3-3-9 0-5-2-11-9-11z', '#ffcf3a') + ci(16, 27, 3, '#d99a14') + ci(16, 3.500, 2, '#ffcf3a') + brilho('M11 11c1-2 2-3 4-3')),
    '🍄': p('M12 17h8l2 11c-3 2-9 2-12 0z', '#f6ead2') + p('M3 17C3 1 29 1 29 17c-4 3-22 3-26 0z', '#b5643a') + ci(11, 10, 2.200, '#fff3d6', sem) + ci(20, 8, 1.700, '#fff3d6', sem) + ci(23, 14, 2, '#fff3d6', sem),
    '🧶': ci(15, 15, 12, '#8fc7f0') + li('M5 10c8 1 16 7 18 14M4 17c6 0 12 4 14 10M10 4c8 2 15 9 16 15M22 6c-6 2-14 8-17 16M26 11c-6 3-11 9-12 16', '#3f7fb8', 1.600) + li('M24 24c3 3 1 6 5 5', '#3f7fb8', 2),
    '🥛': p('M8 4h16l-2 25H10z', '#e6f4fb') + p('M9.200 11h13.600l-1.400 16H10.600z', '#ffffff', sem) + li('M9.200 11c3-2 5 2 7 0s4 2 6.600 0', '#b7d3e2', 1.600) + brilho('M11.500 14l1 11'),
    '🖐': p('M8 17V9a2.200 2.200 0 0 1 4.400 0v6-9a2.200 2.200 0 0 1 4.400 0v9-8a2.200 2.200 0 0 1 4.400 0v9-5a2.200 2.200 0 0 1 4.400 0v10c0 6-4 9-9 9-4 0-6-2-8-5l-5-8c-1-3 3-4 4.400-1z', '#f2c9a0'),
    '✋': p('M16 2l5 6h-3v6h6v-3l6 5-6 5v-3h-6v6h3l-5 6-5-6h3v-6H8v3l-6-5 6-5v3h6V8h-3z', '#4f9ee0'),
    '🏗': li('M7 29V5h2l18 5M9 5v8M7 13h6', '#e09a14', 3) + li('M23 10v8', L, 1.600) + re(19, 18, 8, 6, 1, '#c9744a') + re(3, 27, 13, 3, 1, '#7d8a98'),
    '🌸': [0, 72, 144, 216, 288].map(function (a) { return el(16, 8.500, 5, 7, '#ff9fc4', ' transform="rotate(' + a + ' 16 16)"'); }).join('') + ci(16, 16, 4.200, '#ffd952'),
    '🌳': re(13, 19, 6, 11, 2, '#8a5a30') + ci(9.500, 15, 7, '#3f9a3a') + ci(22.500, 15, 7, '#3f9a3a') + ci(16, 9.500, 8, '#57b948') + ci(16, 17, 6, '#49a83f', sem) + brilho('M11 8c1-2 3-3 5-3'),
    '🎉': p('M3 29l8-19 11 11z', '#ffcf3a') + li('M7 20l5 5M9.500 14.500l8 8', '#e0603a', 2) + gr('t', ci(20, 6, 2, '#4fb3ef') + ci(28, 15, 2, '#ff6f9c') + li('M15 7c0-3 2-4 4-5M21 13c3-4 6-3 8-6M24 21c3-1 4 0 5 2', '#7cc94f', 2.200) + re(25, 3, 3.500, 3.500, .5, '#ffd952')),
    '🦌': li('M11 12L7 3M9 8L3 7M21 12l4-9M23 8l6-1', '#8a5a30', 2.600) + el(7, 16, 4, 2.500, '#b97f45') + el(25, 16, 4, 2.500, '#b97f45') + el(16, 19, 8.500, 10, '#b97f45') + el(16, 25, 6, 4.500, '#f2dcc0') + ci(12.500, 17, 1.600, L, sem) + ci(19.500, 17, 1.600, L, sem) + ci(16, 24, 3, '#e8402e'),
    '💰': p('M12 9c-7 5-10 12-8 16 2 5 22 5 24 0 2-4-1-11-8-16z', '#c99a55') + p('M12 9L9 3c4 2 10 2 14 0l-3 6z', '#ddb06a') + li('M11 9.500h10', '#d23b34', 2.800) + ci(16, 19, 5.500, '#ffd952') + li('M16 16v6', '#b97d06', 2.200),
    '🥀': li('M15 30c0-10 1-16 7-19', '#6f7a3a', 2.600) + p('M15 24c-6 0-8-3-9-6 5-1 8 2 9 6z', '#9a9a4a') + p('M20 8c5-3 10 2 8 8-1 3-2 2-3 5-2-2-2-3-4-2-3-3-4-8-1-11z', '#b0506a') + p('M8 27c1-2 3-2 4 0-1 2-3 2-4 0z', '#b0506a', ' stroke-width="1.2"'),
    '🟢': ci(16, 16, 11, '#4cd04c') + brilho('M10 13c1-2 3-4 5-4'),
    '🍽': ci(16, 17, 11, '#fff8ea') + ci(16, 17, 6.500, '#e8dcc0') + li('M4 4v7c0 2 4 2 4 0V4M6 4v24', '#7d8a98', 1.800) + li('M27 4c-3 2-3 10 0 12v12', '#7d8a98', 2.400),
    '🚜': p('M7 17V6h10l2 9h8v8H7z', '#d9453a') + re(10, 8.500, 6, 7, 1, '#cfeaff') + li('M22 15V8', '#5d6b78', 2.600) + ci(10, 24, 6, '#3a3230') + ci(10, 24, 2.400, '#ffd952') + ci(25, 25.500, 4.300, '#3a3230') + ci(25, 25.500, 1.600, '#ffd952'),
    '↩': p('M12 5L3 13l9 8v-5c8-1 12 2 13 11 6-10 1-19-13-17z', '#4f9ee0'),
    '🔎': li('M20 20l9 9', '#8a5a30', 4.400) + ci(13, 13, 10, '#cfeaff') + brilho('M7.500 12c0-3 2-5 5-5.500'),
    '🚫': ci(16, 16, 11.500, '#fff') + li('M8 8l16 16', '#d9342e', 4.500) + '<circle cx="16" cy="16" r="12" fill="none" stroke="#d9342e" stroke-width="4"/>',
    '🏡': re(6, 14, 20, 15, 1, '#f6e3b0') + p('M2 16L16 3l14 13z', '#d9453a') + re(13, 20, 6, 9, 1, '#8a4a22') + re(8.500, 18, 4, 4, .5, '#9fd8f5') + re(20, 18, 4, 4, .5, '#9fd8f5') + p('M1 29c2-4 5-4 7 0zM24 29c2-4 5-4 7 0z', '#57b948'),
    '📂': p('M3 7h10l3 4h12v17H3z', '#e8a830') + re(7, 8.500, 16, 12, 1, '#fff8ea') + p('M3 28l4-13h24l-4 13z', '#ffcf5a'),
    '🎣': li('M4 29L22 4', '#8a5a30', 3) + li('M22 4c5 3 5 9 4 15', '#5d6b78', 1.400) + gr('b', li('M26 19v4c0 4-6 4-5 0', '#5d6b78', 2) + el(26, 19, 2.600, 3.200, '#e8402e')) + ci(9, 22, 3, '#b8c4d0'),
    '🐟': peixe('#6fb8e8', '#4f9ed0'),
    '🐠': peixe('#ffb03a', '#f28c28', li('M11 10c-2 4-2 8 0 12', '#fff3d0', 2.400)),
    '🪱': li('M4 24c3-7 8-7 10-2s7 5 8-2 2-10 6-11', L, 7.600) + li('M4 24c3-7 8-7 10-2s7 5 8-2 2-10 6-11', '#f08a8a', 4.600) + ci(27, 8.500, 1.200, L, sem),
    '🛤': p('M11 3h10l8 26H3z', '#d9b878') + el(14, 10, 2.600, 1.600, '#a88a58', sem) + el(19, 15, 2, 1.300, '#a88a58', sem) + el(13, 22, 3.400, 2, '#a88a58', sem) + el(21, 25, 2.400, 1.500, '#a88a58', sem) + p('M1 12c2-4 5-3 6 0zM25 8c2-4 5-3 6 0z', '#57b948'),
    '↔': p('M2 16l8-8v5h12V8l8 8-8 8v-5H10v5z', '#4f9ee0'),
    /* papel com escritas e uma pena: o botão das novidades */
    'novidades': re(3, 5, 21, 25, 2.500, '#fff3d6') + p('M3 27c3-2 6 2 9 0s7 2 12 0v3H3z', '#ecd9ac', sem) + li('M7 11h10M7 15.500h12M7 20h9M7 24h6', '#9a7a48', 1.700) +
      '<g class="pena">' + p('M29.500 2C20 3 15 10 14 20l3 1c2-2 5-2 7-4l-3-.500c3-1 5-2 6-4l-3-.500c3-2 5-5 5.500-10z', '#7cc4f0') + li('M27 5C20 11 16 18 12 27', '#2f6f9a', 1.800) + p('M13.500 23l-2.500 6 4-4.500z', L) + '</g>'
  };
  var PENA = '<style>.pena{animation:e 2.2s ease-in-out infinite;transform-origin:13px 26px}@keyframes e{0%,55%,100%{transform:rotate(0)}65%{transform:rotate(-9deg)}75%{transform:rotate(5deg)}85%{transform:rotate(-4deg)}}@media (prefers-reduced-motion:reduce){.pena{animation:none}}</style>';

  var urls = {};
  function url(k) {
    if (!urls[k]) {
      var estilo = k === 'novidades' ? PENA : /class="[tbsc]"/.test(D[k]) ? ANIMA : '';
      urls[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64">' + estilo + '<g stroke="' + L + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + D[k] + '</g></svg>');
    }
    return urls[k];
  }
  var chaves = Object.keys(D).filter(function (k) { return k !== 'novidades'; });
  var fonte = '(?:' + chaves.join('|') + ')\\uFE0F?';
  var um = new RegExp(fonte), todos = new RegExp(fonte, 'g'), partes = new RegExp('(' + fonte + ')');
  function chave(t) { return t.replace('\uFE0F', ''); }
  /* para janelas do navegador, que só aceitam texto */
  function limpar(t) { return String(t).replace(/🪙/g, 'moedas').replace(todos, '').replace(/ {2,}/g, ' '); }

  function figura(k) {
    var i = document.createElement('img'); i.className = 'ie'; i.src = url(k); i.alt = ''; i.draggable = false; i.setAttribute('aria-label', k); return i;
  }
  function trocarTexto(no) {
    var t = no.nodeValue, pai = no.parentNode;
    if (!pai || !um.test(t) || /^(SCRIPT|STYLE|TEXTAREA|TITLE|OPTION)$/.test(pai.nodeName)) return;
    var frag = document.createDocumentFragment();
    t.split(partes).forEach(function (s) { if (!s) return; frag.appendChild(um.test(s) && D[chave(s)] ? figura(chave(s)) : document.createTextNode(s)); });
    /* o texto fica num só elemento, para não virar vários itens soltos em botões e linhas flexíveis */
    var caixa = document.createElement('span'); caixa.appendChild(frag); pai.replaceChild(caixa, no);
  }
  function trocar(raiz) {
    if (raiz.nodeType === 3) { trocarTexto(raiz); return; }
    if (raiz.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|svg)$/.test(raiz.nodeName)) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nos = [], n;
    while ((n = w.nextNode())) nos.push(n);
    nos.forEach(trocarTexto);
  }

  /* no mapa (canvas), fillText desenha o ícone no lugar do emoji */
  var imagens = {};
  function imagem(k) { if (!imagens[k]) { imagens[k] = new Image(); imagens[k].src = url(k); } return imagens[k]; }
  function ligarCanvas() {
    var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!P) return;
    var escrever = P.fillText, contornar = P.strokeText;
    function medidas(g, txt) {
      var px = parseFloat((/([\d.]+)px/.exec(g.font) || [0, 16])[1]), lado = px * 1.2, total = 0;
      var itens = txt.split(partes).filter(Boolean).map(function (s) { var k = um.test(s) ? chave(s) : null, w = k && D[k] ? lado : g.measureText(s).width; total += w; return { s: s, k: D[k] ? k : null, w: w }; });
      return { itens: itens, total: total, lado: lado, px: px };
    }
    function desenhar(g, txt, x, y, fn, comFigura) {
      var m = medidas(g, txt), al = g.textAlign, cx = al === 'center' ? x - m.total / 2 : al === 'right' || al === 'end' ? x - m.total : x;
      var topo = g.textBaseline === 'middle' ? y - m.lado / 2 : g.textBaseline === 'top' ? y : y - m.px * 0.95;
      g.textAlign = 'left';
      m.itens.forEach(function (it) {
        if (!it.k) fn.call(g, it.s, cx, y);
        else if (comFigura) { var im = imagem(it.k); if (im.complete && im.naturalWidth) g.drawImage(im, cx, topo, m.lado, m.lado); }
        cx += it.w;
      });
      g.textAlign = al;
    }
    P.fillText = function (t, x, y) { var s = String(t); if (!um.test(s)) return escrever.apply(this, arguments); desenhar(this, s, x, y, escrever, true); };
    P.strokeText = function (t, x, y) { var s = String(t); if (!um.test(s)) return contornar.apply(this, arguments); desenhar(this, s, x, y, contornar, false); };
  }

  window.FazendaIcones = { D: D, url: url, limpar: limpar, trocar: trocar };
  ligarCanvas();
  chaves.forEach(imagem);
  /* botão das novidades, textos que já estão na página e os que o jogo for escrevendo */
  [].forEach.call(document.querySelectorAll('img[data-ic]'), function (i) { i.src = url(i.getAttribute('data-ic')); });
  trocar(document.body);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'characterData') trocarTexto(m.target); else [].forEach.call(m.addedNodes, trocar); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
})();
