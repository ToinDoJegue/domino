/* Fazendinha — jogo de fazenda aconchegante (arte desenhada no código) */
(function () {
  'use strict';
  /* ================== constantes do jogo ================== */
  var SPEED = /[?&]rapido=1/.test(location.search) ? 60 : 1;   /* ?rapido=1: 1 min vira 1 h (para testar) */
  var MIN = 60000 / SPEED, HOUR = 60 * MIN;
  var N = 20, TW = 96, TH = 48, LOT = 4, LN = N / LOT;
  var CROPS = {
    rabanete: { n: 'Rabanete', c: '#e2456a', lv: 1, cost: 10, t: 20 * MIN, q: 4, sell: 5, xp: 3 },
    alface: { n: 'Alface', c: '#7cc84f', lv: 1, cost: 15, t: 45 * MIN, q: 4, sell: 8, xp: 5 },
    cenoura: { n: 'Cenoura', c: '#f08a24', lv: 2, cost: 30, t: 2 * HOUR, q: 5, sell: 12, xp: 10 },
    milho: { n: 'Milho', c: '#f2c230', lv: 3, cost: 50, t: 4 * HOUR, q: 5, sell: 20, xp: 16 },
    tomate: { n: 'Tomate', c: '#e5402e', lv: 4, cost: 80, t: 8 * HOUR, q: 6, sell: 25, xp: 25 },
    morango: { n: 'Morango', c: '#e0304a', lv: 5, cost: 120, t: 12 * HOUR, q: 6, sell: 36, xp: 34 },
    girassol: { n: 'Girassol', c: '#f7c22b', lv: 6, cost: 160, t: 18 * HOUR, q: 5, sell: 55, xp: 44 },
    abobora: { n: 'Abóbora', c: '#ee8a2a', lv: 7, cost: 200, t: 24 * HOUR, q: 4, sell: 95, xp: 55 }
  };
  var CROPIDS = Object.keys(CROPS);
  var ANIMALS = {
    galinha: { n: 'Galinha', lv: 2, cost: 150, home: 'galinheiro', prod: 'ovo', t: 3 * HOUR, feed: 5, xp: 6 },
    porco: { n: 'Porco', lv: 3, cost: 400, home: 'chiqueiro', prod: 'trufa', t: 10 * HOUR, feed: 12, xp: 14 },
    ovelha: { n: 'Ovelha', lv: 4, cost: 450, home: 'curral', prod: 'la', t: 8 * HOUR, feed: 15, xp: 15 },
    vaca: { n: 'Vaca', lv: 5, cost: 700, home: 'curral', prod: 'leite', t: 6 * HOUR, feed: 20, xp: 18 }
  };
  var PRODUCTS = { ovo: { n: 'Ovo', e: '🥚', sell: 25 }, trufa: { n: 'Trufa', e: '🍄', sell: 120 }, la: { n: 'Lã', e: '🧶', sell: 90 }, leite: { n: 'Leite', e: '🥛', sell: 110 } };
  var BUILD = {
    galinheiro: { n: 'Galinheiro', lv: 2, cost: 300, w: 2, h: 2, cap: 6, d: 'Casa para até 6 galinhas' },
    chiqueiro: { n: 'Chiqueiro', lv: 3, cost: 500, w: 2, h: 2, cap: 4, d: 'Casa para até 4 porcos' },
    curral: { n: 'Curral', lv: 4, cost: 900, w: 3, h: 3, cap: 4, d: 'Para até 4 ovelhas ou vacas' },
    poco: { n: 'Poço', lv: 2, cost: 250, w: 1, h: 1, d: 'Libera o botão “Regar tudo”' },
    espantalho: { n: 'Espantalho', lv: 2, cost: 150, w: 1, h: 1, d: 'Afasta pragas num raio de 3 casas' },
    moinho: { n: 'Moinho', lv: 6, cost: 1500, w: 2, h: 2, d: 'Colheitas vendem 10% mais caro' }
  };
  var DECO = {
    flores: { n: 'Canteiro de flores', lv: 1, cost: 20, w: 1, h: 1 }, arvore: { n: 'Árvore frutífera', lv: 1, cost: 60, w: 1, h: 1 },
    banco: { n: 'Banco', lv: 2, cost: 50, w: 1, h: 1 }, cerca: { n: 'Cerca', lv: 1, cost: 8, w: 1, h: 1 },
    lampiao: { n: 'Lampião', lv: 3, cost: 70, w: 1, h: 1 }, caixa: { n: 'Caixa de mel', lv: 4, cost: 120, w: 1, h: 1 }
  };
  var PLOW = 5, START_LOTS = [6, 7, 11, 12];
  function lvlNeed(l) { return 40 + (l - 1) * 70; }

  /* ================== estado salvo ================== */
  var visiting = null, MINE = null;
  var KEY = 'fazendinha.v1' + (SPEED > 1 ? '.rapido' : ''), S = null;
  function lotIdx(x, y) { return Math.floor(y / LOT) * LN + Math.floor(x / LOT); }
  function fresh() {
    var s = { v: 1, coins: 120, xp: 0, lvl: 1, lots: [], plots: {}, objs: [], animals: [], inv: {}, seen: Date.now(), daily: { day: '', streak: 0 }, nid: 1, nextLot: 0, wildGone: {} };
    for (var i = 0; i < LN * LN; i++) s.lots.push(false);
    START_LOTS.forEach(function (i) { s.lots[i] = true; });
    s.objs.push({ id: s.nid++, t: 'casa', x: 4, y: 4, fixed: 1 }, { id: s.nid++, t: 'celeiro', x: 10, y: 4, fixed: 1 });
    [[4, 11], [4, 7]].forEach(function (p) { s.objs.push({ id: s.nid++, t: 'arvore', x: p[0], y: p[1] }); });
    s.objs.push({ id: s.nid++, t: 'flores', x: 7, y: 4 }, { id: s.nid++, t: 'flores', x: 8, y: 4 });
    for (var y = 9; y <= 10; y++) for (var x = 7; x <= 10; x++) s.plots[y * N + x] = { crop: null };
    return s;
  }
  function load() { try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) return j; } catch (e) {} return null; }
  var saveT = null, storeOk = true;
  function save() { if (visiting) return; clearTimeout(saveT); saveT = setTimeout(saveNow, 600); pubSoon(); }
  function saveNow() { if (visiting) return; S.seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (storeOk) { storeOk = false; toast('⚠️ Este navegador não deixou salvar. Use o 💾 Backup.'); } } }
  addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
  addEventListener('pagehide', saveNow);
  S = load() || fresh(); if (!S.wildGone) S.wildGone = {};

  /* ================== mapa fixo (o mesmo para todos) ================== */
  function rnd(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var R = rnd(11), ground = [], i, xx, yy;
  for (yy = 0; yy < N; yy++) for (xx = 0; xx < N; xx++) ground.push({ x: xx, y: yy, k: 'grama', v: R() });
  function G(x, y) { return x >= 0 && y >= 0 && x < N && y < N ? ground[y * N + x] : null; }
  for (yy = 6; yy < N; yy++) G(6, yy).k = 'caminho';
  for (xx = 7; xx <= 11; xx++) G(xx, 7).k = 'caminho';
  [[15, 5], [16, 5], [15, 6], [16, 6], [17, 6], [16, 7], [17, 7], [16, 8], [2, 15], [3, 15], [2, 16], [3, 16], [3, 17]].forEach(function (p) { G(p[0], p[1]).k = 'agua'; });
  /* mato nas áreas ainda não compradas (pode ser retirado depois) */
  var WILD = [];
  for (i = 0; i < 80; i++) { var wx = Math.floor(R() * N), wy = Math.floor(R() * N), li0 = lotIdx(wx, wy); if (START_LOTS.indexOf(li0) >= 0 || G(wx, wy).k !== 'grama' || WILD.some(function (q) { return q.x === wx && q.y === wy; })) continue; WILD.push({ x: wx, y: wy, t: R() < 0.75 ? 'pinheiro' : 'pedra', v: i }); }

  /* ================== ajudas ================== */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(ms) { ms = Math.max(0, ms) * SPEED; var m = Math.ceil(ms / 60000); if (m < 60) return m + ' min'; var h = Math.floor(m / 60); m = m % 60; return h + 'h' + (m ? ' ' + m + 'min' : ''); }
  function toast(msg, ms) { var t = $('toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, ms || 1800); }
  var AC = null;
  function tone(f, d, v, type, delay) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) {} }
  function chime() { [660, 880, 1175].forEach(function (f, k) { tone(f, 0.18, 0.05, 'triangle', k * 0.07); }); }
  function owned(x, y) { return x >= 0 && y >= 0 && x < N && y < N && S.lots[lotIdx(x, y)]; }
  function def(t) { return BUILD[t] || DECO[t] || (t === 'casa' || t === 'celeiro' ? { w: 2, h: 2 } : { w: 1, h: 1 }); }
  function objAt(x, y) { for (var k = 0; k < S.objs.length; k++) { var o = S.objs[k], d = def(o.t); if (x >= o.x && y >= o.y && x < o.x + d.w && y < o.y + d.h) return o; } return null; }
  function wildAt(x, y) { for (var k = 0; k < WILD.length; k++) if (WILD[k].x === x && WILD[k].y === y && !S.wildGone[x + ',' + y]) return WILD[k]; return null; }
  function addXp(n) { S.xp += n; while (S.xp >= lvlNeed(S.lvl)) { S.xp -= lvlNeed(S.lvl); S.lvl++; fx.push({ k: 'lvl', t0: performance.now() }); toast('⭐ Nível ' + S.lvl + '! Novidades liberadas na loja', 2600); [523, 659, 784, 1047].forEach(function (f, k) { tone(f, 0.3, 0.06, 'triangle', k * 0.1); }); } hud(); }
  function pay(n) { if (S.coins < n) { toast('Faltam ' + (n - S.coins) + ' 🪙'); tone(196, 0.2, 0.04); return false; } S.coins -= n; hud(); return true; }
  function earn(n) { S.coins += n; hud(); }
  function invCount() { var n = 0; for (var k in S.inv) n += S.inv[k]; return n; }
  function hud() {
    $('coins').textContent = S.coins; $('lvl').textContent = S.lvl; $('xpbar').style.width = Math.min(100, S.xp / lvlNeed(S.lvl) * 100) + '%';
    var c = invCount(); $('invc').textContent = c ? '(' + c + ')' : '';
    buildBar();
  }
  function sellBonus() { return S.objs.some(function (o) { return o.t === 'moinho'; }) ? 1.1 : 1; }

  /* ================== regras das plantas ==================
     p = { crop, g (crescimento guardado), w (hora da última rega; 0 = seca), ripe, weed, bug }
     A planta cresce só com água. Cada uma das 3 fases pede uma rega; ao terminar a fase ela seca e para. */
  function seg(p) { return CROPS[p.crop].t / 3; }
  function segEnd(p) { return Math.min(CROPS[p.crop].t, (Math.floor(p.g / seg(p) + 1e-6) + 1) * seg(p)); }
  function growth(p, now) { if (!p.crop) return 0; if (!p.w) return p.g; return Math.min(segEnd(p), p.g + (now - p.w)); }
  function stage(p, now) { var g = growth(p, now), tot = CROPS[p.crop].t; if (g >= tot - 1e-6) return 3; return Math.min(2, Math.floor(g / seg(p) + 1e-6)); }
  function ripeAt(p, now) { if (stage(p, now) < 3) return 0; return p.ripe || (p.w ? p.w + (CROPS[p.crop].t - p.g) : now); }
  function withered(p, now) { var r = ripeAt(p, now); return !!r && now - r > Math.max(6 * HOUR, CROPS[p.crop].t); }
  function needsWater(p, now) { if (!p.crop || stage(p, now) === 3) return false; return !p.w || growth(p, now) >= segEnd(p) - 1e-6; }
  function settle(p, now) { if (!p.crop || !p.w) return; var g = growth(p, now), done = g >= segEnd(p) - 1e-6; if (stage(p, now) === 3 && !p.ripe) p.ripe = p.w + (CROPS[p.crop].t - p.g); p.g = g; p.w = done ? 0 : now; }
  function water(p, now) { settle(p, now); if (!needsWater(p, now)) return false; p.w = now; return true; }
  function nearScarecrow(x, y) { return S.objs.some(function (o) { return o.t === 'espantalho' && Math.abs(o.x - x) <= 3 && Math.abs(o.y - y) <= 3; }); }
  /* ervas e pragas aparecem com o tempo (também com a página fechada) */
  function rollEvents(now) {
    if (visiting) return;
    var last = S.lastRoll || now, dtH = (now - last) / HOUR; S.lastRoll = now; if (dtH <= 0) return;
    for (var k in S.plots) { var p = S.plots[k]; if (!p.crop || stage(p, now) >= 3) continue; var x = k % N, y = Math.floor(k / N);
      if (!p.weed && Math.random() < 1 - Math.pow(0.95, dtH)) p.weed = 1;
      if (!p.bug && !nearScarecrow(x, y) && Math.random() < 1 - Math.pow(0.965, dtH)) p.bug = 1; }
  }

  /* ================== câmera ================== */
  var cv = $('farm'), ctx = cv.getContext('2d'), cam = { x: 0, y: 0, z: 1 }, dpr = Math.max(1, Math.min(2, devicePixelRatio || 1)), W = 0, H = 0;
  function iso(x, y) { return [(x - y) * TW / 2, (x + y) * TH / 2]; }
  function fit() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
  function center() { var c = iso(8, 8); cam.z = Math.max(0.5, Math.min(1.25, Math.min(W / (11 * TW), H / (11 * TH)))); cam.x = W / 2 - c[0] * cam.z; cam.y = H / 2 - c[1] * cam.z + 20; }
  addEventListener('resize', fit); fit(); center();
  function toWorld(sx, sy) { var wx = (sx - cam.x) / cam.z, wy = (sy - cam.y) / cam.z; return [(wx / (TW / 2) + wy / (TH / 2)) / 2, (wy / (TH / 2) - wx / (TW / 2)) / 2]; }
  function zoomAt(f, sx, sy) { var nz = Math.max(0.3, Math.min(2.4, cam.z * f)); cam.x = sx - (sx - cam.x) * nz / cam.z; cam.y = sy - (sy - cam.y) * nz / cam.z; cam.z = nz; }

  /* ================== desenho base ================== */
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; var m = function (v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }; return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')'; }
  function diamond(cx, cy, w, h) { ctx.beginPath(); ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy); ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy); ctx.closePath(); }
  function quad(a, b, c, d, z1, z2) { ctx.beginPath(); ctx.moveTo(a[0], a[1] - z1); ctx.lineTo(b[0], b[1] - z1); ctx.lineTo(c[0], c[1] - z2); ctx.lineTo(d[0], d[1] - z2); ctx.closePath(); }
  function box(x, y, w, h, z, top, left, right) {
    var a = iso(x, y), b = iso(x + w, y), c = iso(x + w, y + h), d = iso(x, y + h);
    ctx.fillStyle = left; ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0], c[1] - z); ctx.lineTo(d[0], d[1] - z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = right; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0], b[1] - z); ctx.lineTo(c[0], c[1] - z); ctx.closePath(); ctx.fill();
    if (top) { ctx.fillStyle = top; quad(a, b, c, d, z, z); ctx.fill(); }
    return { a: a, b: b, c: c, d: d };
  }
  function ball(x, y, r, col, hl) { var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, hl || shade(col, 0.45)); g.addColorStop(1, col); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function leaf(x, y, len, ang, wid, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len); ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -len * 0.8); ctx.stroke(); ctx.restore(); }
  function shadow(x, y, rx, ry) { ctx.fillStyle = 'rgba(30,60,20,.22)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function bubble(x, y, txt, now, col) {
    var b = Math.sin(now / 300 + x) * 3; ctx.fillStyle = col || '#fffdf3'; ctx.strokeStyle = 'rgba(60,40,10,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - 16 + b, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 5, y - 4 + b); ctx.lineTo(x, y + 3 + b); ctx.lineTo(x + 5, y - 4 + b); ctx.fill();
    ctx.font = '16px system-ui,"Apple Color Emoji","Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(txt, x, y - 15 + b);
  }
  var GRASS = ['#8fd067', '#86c95f', '#93d46c', '#8acb62', '#97d871'];
  function drawGround(t, now) {
    var p = iso(t.x + 0.5, t.y + 0.5), cx = p[0], cy = p[1], own = owned(t.x, t.y);
    if (t.k === 'agua') {
      diamond(cx, cy, TW + 1, TH + 1); var gw = ctx.createLinearGradient(cx, cy - 24, cx, cy + 24); gw.addColorStop(0, '#6fcbe9'); gw.addColorStop(1, '#4aa8d4'); ctx.fillStyle = gw; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (var w = 0; w < 2; w++) { var o = Math.sin(now / 800 + t.x * 1.7 + t.y + w * 2) * 7; ctx.beginPath(); ctx.moveTo(cx - 20 + o + w * 14, cy - 4 + w * 8); ctx.quadraticCurveTo(cx - 10 + o + w * 14, cy - 9 + w * 8, cx + o + w * 14, cy - 4 + w * 8); ctx.stroke(); }
      if ((t.x + t.y) % 4 === 0) { ctx.fillStyle = '#5bbf5a'; ctx.beginPath(); ctx.ellipse(cx + 12, cy + 4, 9, 4.5, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8fb8'; ctx.beginPath(); ctx.arc(cx + 14, cy + 2, 2.5, 0, 7); ctx.fill(); }
      return;
    }
    diamond(cx, cy, TW + 1, TH + 1);
    var col = t.k === 'caminho' ? '#e4c48c' : GRASS[Math.floor(t.v * 5)];
    ctx.fillStyle = own ? col : shade(t.k === 'caminho' ? '#d9bb85' : '#7fb85c', (t.v - 0.5) * 0.08); ctx.fill();
    if (t.k === 'grama' && t.v > 0.5) { ctx.strokeStyle = own ? '#6fb34c' : '#6aa64c'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (var i2 = 0; i2 < 3; i2++) { var gx = cx + (i2 - 1) * 14 + (t.v * 30 % 9), gy = cy + ((i2 * 7 + t.v * 40) % 12) - 6, sw = Math.sin(now / 900 + t.x + i2) * 1.2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2 + sw, gy - 6); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2 + sw, gy - 7); ctx.stroke(); }
      if (t.v > 0.92) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 6, cy + 2, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx - 6, cy + 2, 0.9, 0, 7); ctx.fill(); } }
    if (t.k === 'caminho' && t.v > 0.55) { ctx.fillStyle = '#cfae76'; ctx.beginPath(); ctx.ellipse(cx + 8, cy + 3, 5, 2.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx - 12, cy - 4, 3, 1.5, 0, 0, 7); ctx.fill(); }
  }
  function drawSoil(x, y, p, now) {
    var wet = p.crop && p.w && !needsWater(p, now);
    box(x + 0.07, y + 0.07, 0.86, 0.86, 6, null, '#7a4f2c', '#6a4426');
    var a = iso(x + 0.07, y + 0.07), b = iso(x + 0.93, y + 0.07), c = iso(x + 0.93, y + 0.93), d = iso(x + 0.07, y + 0.93);
    ctx.fillStyle = wet ? '#6e4527' : '#a8723f'; quad(a, b, c, d, 6, 6); ctx.fill();
    ctx.strokeStyle = wet ? 'rgba(40,20,10,.35)' : 'rgba(70,40,20,.3)'; ctx.lineWidth = 1.5;
    for (var s = 1; s < 4; s++) { var u = 0.07 + s * 0.215, l1 = iso(x + u, y + 0.12), l2 = iso(x + u, y + 0.88); ctx.beginPath(); ctx.moveTo(l1[0], l1[1] - 6); ctx.lineTo(l2[0], l2[1] - 6); ctx.stroke(); }
    if (wet) { ctx.fillStyle = 'rgba(160,210,255,.18)'; quad(a, b, c, d, 6, 6); ctx.fill(); }
  }
  /* ---------- plantas (0 semente, 1 broto, 2 crescendo, 3 pronta) ---------- */
  function drawCrop(id, st, cx, cy, sw, k, dead) {
    var G1 = dead ? '#9a8a4a' : '#5fb847', G2 = dead ? '#867838' : '#4a9e3a', G3 = dead ? '#b0a060' : '#7fd25a';
    if (st === 0) { ctx.fillStyle = '#5a3a1e'; [[-10, 2], [0, -3], [10, 2], [-2, 6], [6, -6]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(cx + p[0], cy + p[1], 3, 2, 0, 0, 7); ctx.fill(); }); return; }
    if (st === 1) { [[-10, 3], [8, -2], [0, 7]].forEach(function (p) { leaf(cx + p[0], cy + p[1], 9, -0.6 + sw, 4, G3); leaf(cx + p[0], cy + p[1], 9, 0.6 + sw, 4, G1); }); return; }
    var big = st === 3, i, j, a, an, h;
    if (dead) sw += 0.5;
    switch (id) {
      case 'rabanete': for (i = -1; i <= 1; i++) { var bx = cx + i * 13, by = cy + Math.abs(i) * 3; if (big) ball(bx, by - 2, 7, dead ? '#8a5a50' : '#e2456a'); for (j = -1; j <= 1; j++) leaf(bx, by - (big ? 7 : 0), big ? 16 : 11, j * 0.5 + sw, 5, j ? G1 : G3); } break;
      case 'alface': for (a = 0; a < (big ? 9 : 6); a++) { an = a / (big ? 9 : 6) * Math.PI * 2; leaf(cx + Math.cos(an) * 4, cy + Math.sin(an) * 2, big ? 20 : 13, Math.cos(an) * 1.1 + sw * 0.5, big ? 10 : 7, a % 2 ? (dead ? '#a89a5a' : '#8fd85e') : (dead ? '#988a4a' : '#6cc24a')); } if (big) ball(cx, cy - 6, 9, dead ? '#b0a070' : '#b6ea7c', dead ? '#c8b890' : '#e3ffc2'); break;
      case 'cenoura': for (i = -1; i <= 1; i++) { var ex = cx + i * 13, ey = cy + Math.abs(i) * 3; if (big) { ctx.fillStyle = dead ? '#9a6a3a' : '#f08a24'; ctx.beginPath(); ctx.moveTo(ex - 6, ey - 4); ctx.lineTo(ex + 6, ey - 4); ctx.lineTo(ex, ey + 6); ctx.closePath(); ctx.fill(); } for (j = -2; j <= 2; j++) { ctx.strokeStyle = j % 2 ? G2 : G1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex, ey - 4); ctx.quadraticCurveTo(ex + j * 4 + sw * 8, ey - 14, ex + j * 6 + sw * 12, ey - (big ? 24 : 16)); ctx.stroke(); } } break;
      case 'milho': for (i = -1; i <= 1; i += 2) { var mx = cx + i * 11; h = big ? 52 : 34; ctx.strokeStyle = dead ? '#9a8a4a' : '#6aa83f'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx, cy); ctx.quadraticCurveTo(mx + sw * 10, cy - h / 2, mx + sw * 16, cy - h); ctx.stroke(); leaf(mx, cy - h * 0.35, 22, -1.0 + sw, 5, G1); leaf(mx, cy - h * 0.55, 20, 1.0 + sw, 5, G2);
        if (big) { ctx.save(); ctx.translate(mx + 4 + sw * 8, cy - h * 0.62); ctx.rotate(0.35); ctx.fillStyle = dead ? '#a8904a' : '#f2c230'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,140,20,.5)'; for (var q = -2; q <= 2; q++) { ctx.beginPath(); ctx.arc(0, q * 4, 1.3, 0, 7); ctx.fill(); } leaf(0, 8, 14, -0.3, 4, dead ? '#b0a060' : '#8fcf5a'); ctx.restore(); } } break;
      case 'tomate': ctx.strokeStyle = '#a07040'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx, cy - (big ? 44 : 30)); ctx.stroke(); for (i = 0; i < 5; i++) leaf(cx, cy - 6 - i * (big ? 8 : 5), big ? 16 : 12, (i % 2 ? 1 : -1) * 1.1 + sw, 6, i % 2 ? G1 : G2); if (big) [[-9, -16], [8, -24], [-6, -32], [7, -10]].forEach(function (p) { ball(cx + p[0] + sw * 6, cy + p[1], 5.5, dead ? '#8a4a3a' : '#e5402e'); }); break;
      case 'morango': for (a = 0; a < 7; a++) { an = a / 7 * Math.PI * 2; leaf(cx + Math.cos(an) * 6, cy + Math.sin(an) * 3, big ? 15 : 11, Math.cos(an) * 1.3 + sw * 0.5, 7, a % 2 ? G1 : G3); } if (big) [[-10, 2], [9, 0], [0, 6], [4, -6]].forEach(function (p) { var fx2 = cx + p[0], fy = cy + p[1]; ctx.fillStyle = dead ? '#7a3a3a' : '#e0304a'; ctx.beginPath(); ctx.moveTo(fx2 - 5, fy - 3); ctx.quadraticCurveTo(fx2, fy - 6, fx2 + 5, fy - 3); ctx.quadraticCurveTo(fx2 + 3, fy + 6, fx2, fy + 7); ctx.quadraticCurveTo(fx2 - 3, fy + 6, fx2 - 5, fy - 3); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(fx2 - 2, fy, 1, 1); ctx.fillRect(fx2 + 1, fy + 2, 1, 1); ctx.fillStyle = G2; ctx.fillRect(fx2 - 3, fy - 5, 6, 2); }); break;
      case 'girassol': h = big ? 60 : 36; ctx.strokeStyle = dead ? '#8a7a40' : '#5f9f3a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + sw * 8, cy - h / 2, cx + sw * 14, cy - h); ctx.stroke(); leaf(cx, cy - h * 0.3, 20, -1.1 + sw, 8, G1); leaf(cx, cy - h * 0.5, 18, 1.1 + sw, 8, G2);
        if (big) { var gx = cx + sw * 14, gy = cy - h; ctx.fillStyle = dead ? '#b09a4a' : '#f7c22b'; for (a = 0; a < 12; a++) { an = a / 12 * Math.PI * 2 + k; ctx.beginPath(); ctx.ellipse(gx + Math.cos(an) * 10, gy + Math.sin(an) * 10, 6, 3, an, 0, 7); ctx.fill(); } ball(gx, gy, 8, '#7a4a20', '#a8703c'); } else ball(cx + sw * 14, cy - h, 5, '#9bcf5c'); break;
      case 'abobora': ctx.strokeStyle = G2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 24, cy + 6); ctx.bezierCurveTo(cx - 10, cy - 10, cx + 8, cy + 10, cx + 22, cy - 4); ctx.stroke(); leaf(cx - 16, cy + 2, 16, -0.9 + sw, 9, G1); leaf(cx + 16, cy - 1, 15, 0.9 + sw, 9, G3);
        if (big) { ctx.save(); ctx.translate(cx, cy - 6); [-9, -3, 3, 9].forEach(function (o, n) { var g = ctx.createRadialGradient(o - 3, -6, 2, o, 0, 13); g.addColorStop(0, dead ? '#b08a5a' : '#ffc070'); g.addColorStop(1, dead ? '#8a6a3a' : (n % 3 ? '#ee8a2a' : '#d9701c')); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(o, 0, 8, 12, 0, 0, 7); ctx.fill(); }); ctx.fillStyle = '#6a8a2a'; ctx.fillRect(-2, -15, 4, 6); ctx.restore(); } else ball(cx + 4, cy - 2, 6, '#9fd36a'); break;
    }
  }
  function drawWeed(cx, cy, now) { var sw = Math.sin(now / 500) * 0.15; ['#5a8a2a', '#6a9a30', '#4f7a26'].forEach(function (c, i) { leaf(cx + 16 + i * 4, cy + 4, 12 + i * 2, -0.8 + i * 0.7 + sw, 3, c); }); }
  function drawBug(cx, cy, now) { var t = now / 600, x = cx + Math.cos(t) * 10, y = cy - 8 + Math.sin(t * 1.3) * 4; ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.ellipse(x, y, 4, 3, t, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + Math.cos(t) * 3, y + Math.sin(t) * 2, 1.8, 0, 7); ctx.fill(); ctx.fillRect(x - 0.5, y - 3, 1, 6); }

  /* ---------- árvores, pedras, enfeites ---------- */
  function drawTree(x, y, v, now, fruit) {
    var p = iso(x + 0.5, y + 0.5), sw = Math.sin(now / 1400 + v) * 2; shadow(p[0], p[1], 30, 14);
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(p[0] - 5, p[1] - 30, 10, 30); ctx.fillStyle = '#734a26'; ctx.fillRect(p[0] + 1, p[1] - 30, 4, 30);
    [[0, -58, 30, '#4f9e3c'], [-16, -44, 22, '#5cae46'], [16, -46, 22, '#57a842'], [0, -70, 20, '#6cc052']].forEach(function (b) { ball(p[0] + b[0] + sw, p[1] + b[1], b[2], b[3], shade(b[3], 0.3)); });
    if (fruit) [[-12, -50], [10, -62], [4, -40], [-4, -72]].forEach(function (f) { ball(p[0] + f[0] + sw, p[1] + f[1], 3.8, '#e5402e'); });
  }
  function drawPine(x, y, v, now) {
    var p = iso(x + 0.5, y + 0.5), sw = Math.sin(now / 1600 + v) * 1.5; shadow(p[0], p[1], 24, 11);
    ctx.fillStyle = '#7a5030'; ctx.fillRect(p[0] - 4, p[1] - 18, 8, 18);
    [[-52, 34, '#3f8a46'], [-38, 28, '#4a9a50'], [-24, 22, '#56a85a']].forEach(function (l, i) { ctx.fillStyle = l[2]; ctx.beginPath(); ctx.moveTo(p[0] + sw * (i + 1) * 0.6, p[1] + l[0] - 26); ctx.lineTo(p[0] + l[1] * 0.9, p[1] + l[0] + 8 + i * 2); ctx.lineTo(p[0] - l[1] * 0.9, p[1] + l[0] + 8 + i * 2); ctx.closePath(); ctx.fill(); });
  }
  function drawRock(x, y) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1] + 2, 20, 8); ball(p[0] - 5, p[1] - 6, 12, '#a3a6a0', '#d0d3cc'); ball(p[0] + 9, p[1] - 3, 8, '#93968f', '#c4c7c0'); }
  function drawFlowers(x, y, v, now) {
    var p = iso(x + 0.5, y + 0.5), cols = ['#ff6fa5', '#ffd23f', '#b57cff', '#ff8a5c', '#6fc3ff'];
    for (var i2 = 0; i2 < 6; i2++) { var fx2 = p[0] + ((i2 % 3) - 1) * 14, fy = p[1] + (i2 < 3 ? -5 : 5), sw = Math.sin(now / 900 + i2 + v) * 1.5;
      ctx.strokeStyle = '#5aa03e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(fx2, fy); ctx.lineTo(fx2 + sw, fy - 11); ctx.stroke(); leaf(fx2, fy, 6, 0.8, 2.5, '#6cc052');
      ctx.fillStyle = cols[(i2 + v) % 5]; for (var a = 0; a < 5; a++) { var an = a * 1.256; ctx.beginPath(); ctx.arc(fx2 + sw + Math.cos(an) * 3, fy - 12 + Math.sin(an) * 3, 2.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(fx2 + sw, fy - 12, 1.6, 0, 7); ctx.fill(); }
  }
  function drawFenceTile(x, y) {
    var a = iso(x + 0.1, y + 0.5), b = iso(x + 0.9, y + 0.5), c = iso(x + 0.5, y + 0.1), d = iso(x + 0.5, y + 0.9);
    ctx.strokeStyle = '#c08a52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    [10, 20].forEach(function (h) { ctx.beginPath(); ctx.moveTo(a[0], a[1] - h); ctx.lineTo(b[0], b[1] - h); ctx.moveTo(c[0], c[1] - h); ctx.lineTo(d[0], d[1] - h); ctx.stroke(); });
    var m = iso(x + 0.5, y + 0.5); ctx.fillStyle = '#a8743f'; ctx.fillRect(m[0] - 3, m[1] - 27, 6, 27); ctx.fillStyle = '#c99a62'; ctx.fillRect(m[0] - 3, m[1] - 29, 6, 4);
  }
  function drawBench(x, y) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 24, 9); ctx.fillStyle = '#7a4f2c'; [-16, 14].forEach(function (l) { ctx.fillRect(p[0] + l, p[1] - 14, 4, 14); }); ctx.fillStyle = '#c08a52'; ctx.beginPath(); ctx.moveTo(p[0] - 22, p[1] - 18); ctx.lineTo(p[0] + 22, p[1] - 12); ctx.lineTo(p[0] + 22, p[1] - 6); ctx.lineTo(p[0] - 22, p[1] - 12); ctx.fill(); ctx.fillStyle = '#a8743f'; ctx.fillRect(p[0] - 22, p[1] - 32, 44, 5); }
  function drawLamp(x, y, now, night) {
    var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 10, 5); ctx.fillStyle = '#3a3a44'; ctx.fillRect(p[0] - 2, p[1] - 46, 4, 46); ctx.fillRect(p[0] - 7, p[1] - 3, 14, 3);
    ctx.fillStyle = night ? '#ffe9a0' : '#f4ecd0'; ctx.fillRect(p[0] - 6, p[1] - 58, 12, 12); ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.moveTo(p[0] - 9, p[1] - 58); ctx.lineTo(p[0], p[1] - 66); ctx.lineTo(p[0] + 9, p[1] - 58); ctx.fill();
    if (night) { var g = ctx.createRadialGradient(p[0], p[1] - 52, 2, p[0], p[1] - 40, 70); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1] - 40, 70, 0, 7); ctx.fill(); }
  }
  function drawHive(x, y, now) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 16, 7); ctx.fillStyle = '#7a5030'; ctx.fillRect(p[0] - 12, p[1] - 6, 24, 6); [0, 1, 2].forEach(function (k) { ctx.fillStyle = k % 2 ? '#e8b44a' : '#f2c65c'; ctx.fillRect(p[0] - 11 + k, p[1] - 16 - k * 9, 22 - k * 2, 10); }); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(p[0] - 3, p[1] - 12, 6, 3); for (var b = 0; b < 3; b++) { var t = now / 400 + b * 2, bx = p[0] + Math.cos(t) * 18, by = p[1] - 30 + Math.sin(t * 1.7) * 8; ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(bx, by - 2, 2, 1.2, 0, 0, 7); ctx.fill(); } }
  function drawScarecrow(x, y, now) {
    var p = iso(x + 0.5, y + 0.5), sw = Math.sin(now / 700) * 0.06; shadow(p[0], p[1], 14, 6); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(sw);
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(-2, -56, 4, 56); ctx.fillRect(-20, -42, 40, 4); ctx.fillStyle = '#4a7ac0'; ctx.fillRect(-10, -46, 20, 20); ctx.fillStyle = '#e8c060'; ctx.fillRect(-22, -42, 6, 8); ctx.fillRect(16, -42, 6, 8);
    ball(0, -54, 9, '#f2d28a', '#fff0c0'); ctx.fillStyle = '#a0522d'; ctx.beginPath(); ctx.ellipse(0, -61, 15, 4, 0, 0, 7); ctx.fill(); ctx.fillRect(-7, -70, 14, 9); ctx.fillStyle = '#222'; ctx.fillRect(-4, -56, 2, 2); ctx.fillRect(2, -56, 2, 2); ctx.restore();
  }
  function drawWell(x, y, now) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 26, 11); ctx.fillStyle = '#9a9a92'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 4, 22, 11, 0, 0, Math.PI); ctx.lineTo(p[0] - 22, p[1] - 18); ctx.ellipse(p[0], p[1] - 18, 22, 11, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4a90c0'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 18, 17, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7a5030'; ctx.fillRect(p[0] - 20, p[1] - 52, 4, 34); ctx.fillRect(p[0] + 16, p[1] - 52, 4, 34); ctx.fillStyle = '#c0503a'; ctx.beginPath(); ctx.moveTo(p[0] - 28, p[1] - 50); ctx.lineTo(p[0], p[1] - 68); ctx.lineTo(p[0] + 28, p[1] - 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1; var bob = Math.sin(now / 600) * 2; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 52); ctx.lineTo(p[0], p[1] - 28 + bob); ctx.stroke(); ctx.fillStyle = '#8a5a30'; ctx.fillRect(p[0] - 4, p[1] - 30 + bob, 8, 6); }
  function drawWindmill(o, now) {
    var r = box(o.x + 0.35, o.y + 0.35, 1.3, 1.3, 90, null, '#efe2c8', '#d9c7a4'), top = iso(o.x + 1, o.y + 1);
    ctx.fillStyle = '#8a5a50'; ctx.beginPath(); ctx.moveTo(r.d[0] - 4, r.d[1] - 90); ctx.lineTo(r.c[0], r.c[1] - 88); ctx.lineTo(r.b[0] + 4, r.b[1] - 90); ctx.lineTo(top[0], top[1] - 140); ctx.closePath(); ctx.fill();
    var hx = top[0] - 10, hy = top[1] - 110, a0 = now / 900;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(a0); for (var k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 2; ctx.fillRect(4, -6, 52, 12); ctx.strokeRect(4, -6, 52, 12); } ctx.restore();
    ball(hx, hy, 6, '#6a4a30'); ctx.fillStyle = '#7a4f2c'; var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2]; ctx.fillRect(m[0] - 7, m[1] - 26, 14, 24);
  }
  function roof(r, z, rise, c1, c2, over) {
    var A = r.a, B = r.b, C = r.c, D = r.d, r1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - z - rise], r2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - z - rise];
    ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(D[0] - over, D[1] - z + over / 2); ctx.lineTo(C[0] + over / 2, C[1] - z + over * 0.75); ctx.lineTo(r2[0], r2[1]); ctx.lineTo(r1[0], r1[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(C[0] + over / 2, C[1] - z + over * 0.75); ctx.lineTo(B[0] + over, B[1] - z + over / 2); ctx.lineTo(r2[0], r2[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; for (var s = 1; s < 5; s++) { var f = s / 5; ctx.beginPath(); ctx.moveTo(D[0] + (C[0] - D[0]) * f, D[1] + (C[1] - D[1]) * f - z + 5); ctx.lineTo(r1[0] + (r2[0] - r1[0]) * f, r1[1] + (r2[1] - r1[1]) * f); ctx.stroke(); }
    return [r1, r2];
  }
  function winL(D, C, f, z1, z2, w, col) { var p = [D[0] + (C[0] - D[0]) * f, D[1] + (C[1] - D[1]) * f]; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p[0], p[1] - z1); ctx.lineTo(p[0] + w, p[1] - z1 + w / 2); ctx.lineTo(p[0] + w, p[1] - z2 + w / 2); ctx.lineTo(p[0], p[1] - z2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  function drawHouse(o, now, night) {
    var c0 = iso(o.x + 1, o.y + 1); shadow(c0[0] + 10, c0[1] + 20, 90, 40);
    var r = box(o.x + 0.1, o.y + 0.1, 1.8, 1.8, 72, null, '#f6e7c8', '#e4cda5');
    ctx.fillStyle = 'rgba(140,100,60,.25)'; ctx.beginPath(); ctx.moveTo(r.d[0], r.d[1]); ctx.lineTo(r.c[0], r.c[1]); ctx.lineTo(r.c[0], r.c[1] - 10); ctx.lineTo(r.d[0], r.d[1] - 10); ctx.closePath(); ctx.fill();
    var rr = roof(r, 72, 48, '#d4553e', '#b8432f', 9), lit = night ? '#ffd98a' : '#9fd6f0';
    winL(r.d, r.c, 0.12, 50, 30, 16, lit); winL(r.d, r.c, 0.7, 50, 30, 16, lit);
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2]; ctx.fillStyle = '#8a5530'; ctx.beginPath(); ctx.moveTo(m[0] - 11, m[1] - 5); ctx.lineTo(m[0] + 11, m[1] + 6); ctx.lineTo(m[0] + 11, m[1] - 34); ctx.lineTo(m[0] - 11, m[1] - 45); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(m[0] + 6, m[1] - 18, 1.8, 0, 7); ctx.fill();
    winL(r.c, r.b, 0.35, 50, 30, 14, lit);
    var ch = [rr[1][0] - 26, rr[1][1] + 6]; ctx.fillStyle = '#b08a6a'; ctx.fillRect(ch[0], ch[1] - 26, 14, 30); ctx.fillStyle = '#8a6a50'; ctx.fillRect(ch[0] - 2, ch[1] - 30, 18, 5);
    for (var s = 0; s < 4; s++) { var t = ((now / 2600) + s / 4) % 1; ctx.fillStyle = 'rgba(240,240,240,' + (0.6 * (1 - t)) + ')'; ctx.beginPath(); ctx.arc(ch[0] + 7 + Math.sin(t * 6 + s) * 6 + t * 14, ch[1] - 34 - t * 50, 6 + t * 10, 0, 7); ctx.fill(); }
    [['#ff6fa5', 8], ['#ffd23f', 18], ['#b57cff', 28]].forEach(function (f) { ball(r.d[0] + f[1], r.d[1] - 4 + f[1] * 0.5, 3.5, f[0]); });
  }
  function drawBarn(o, now) {
    var c0 = iso(o.x + 1, o.y + 1); shadow(c0[0] + 10, c0[1] + 20, 90, 40);
    var r = box(o.x + 0.1, o.y + 0.1, 1.8, 1.8, 64, null, '#d8463a', '#b8372d');
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1; for (var k = 1; k < 8; k++) { var f = k / 8, a = [r.d[0] + (r.c[0] - r.d[0]) * f, r.d[1] + (r.c[1] - r.d[1]) * f]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], a[1] - 64); ctx.stroke(); }
    roof(r, 64, 38, '#6b5a52', '#56473f', 7);
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2];
    ctx.fillStyle = '#9a2f26'; ctx.beginPath(); ctx.moveTo(m[0] - 18, m[1] - 9); ctx.lineTo(m[0] + 18, m[1] + 9); ctx.lineTo(m[0] + 18, m[1] - 37); ctx.lineTo(m[0] - 18, m[1] - 55); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m[0] - 18, m[1] - 9); ctx.lineTo(m[0] + 18, m[1] - 37); ctx.moveTo(m[0] + 18, m[1] + 9); ctx.lineTo(m[0] - 18, m[1] - 55); ctx.stroke();
    var hay = iso(o.x + 1.95, o.y + 1.7); ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.ellipse(hay[0] + 8, hay[1] - 8, 14, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#c9a040'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hay[0], hay[1] - 12); ctx.lineTo(hay[0] + 16, hay[1] - 4); ctx.stroke();
    if (invCount()) bubble(m[0], m[1] - 70, '📦', now);
  }
  /* cercados */
  function drawPenBase(o, d, col) { for (var y2 = 0; y2 < d.h; y2++) for (var x2 = 0; x2 < d.w; x2++) { var p = iso(o.x + x2 + 0.5, o.y + y2 + 0.5); diamond(p[0], p[1], TW - 2, TH - 1); ctx.fillStyle = col; ctx.fill(); } }
  function fenceLine(A, B, n) { [10, 20].forEach(function (h) { ctx.beginPath(); ctx.moveTo(A[0], A[1] - h); ctx.lineTo(B[0], B[1] - h); ctx.stroke(); }); for (var k = 0; k <= n; k++) { var f = k / n, q = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; ctx.fillStyle = '#a8743f'; ctx.fillRect(q[0] - 3, q[1] - 26, 6, 26); ctx.fillStyle = '#c99a62'; ctx.fillRect(q[0] - 3, q[1] - 28, 6, 4); } }
  function drawPenFence(o, d, front) {
    ctx.strokeStyle = '#c08a52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    var A = iso(o.x, o.y), B = iso(o.x + d.w, o.y), C = iso(o.x + d.w, o.y + d.h), D = iso(o.x, o.y + d.h);
    if (front) { fenceLine(D, C, d.w); fenceLine(C, B, d.h); } else { fenceLine(A, B, d.w); fenceLine(A, D, d.h); }
  }
  function drawCoop(x, y) { var r = box(x + 0.15, y + 0.15, 0.85, 0.85, 40, null, '#f2d8a0', '#ddbf84'); roof(r, 40, 24, '#c0503a', '#a2402e', 5); var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2]; ctx.fillStyle = '#5a3a1e'; ctx.beginPath(); ctx.arc(m[0], m[1] - 18, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m[0] - 6, m[1] - 8); ctx.lineTo(m[0] + 10, m[1] + 4); ctx.stroke(); }
  function drawShed(o, d, wall, wall2, roofc) { var r = box(o.x + d.w - 1.05, o.y + 0.1, 0.95, 0.95, 44, null, wall, wall2); roof(r, 44, 22, roofc, shade(roofc, -0.2), 5); }
  function drawTrough(o, d) { var p = iso(o.x + 0.6, o.y + d.h - 0.5); ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(p[0] - 18, p[1] - 6); ctx.lineTo(p[0] + 18, p[1] + 3); ctx.lineTo(p[0] + 18, p[1] - 5); ctx.lineTo(p[0] - 18, p[1] - 14); ctx.fill(); ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.moveTo(p[0] - 15, p[1] - 12); ctx.lineTo(p[0] + 15, p[1] - 4); ctx.lineTo(p[0] + 15, p[1] - 7); ctx.lineTo(p[0] - 15, p[1] - 15); ctx.fill(); }
  function drawPenPreview(o, d, now) {
    if (o.t === 'galinheiro') { drawPenBase(o, d, '#d9c48a'); drawPenFence(o, d, false); drawCoop(o.x + 1, o.y); drawPenFence(o, d, true); }
    else { drawPenBase(o, d, o.t === 'curral' ? '#9bcf6a' : '#a47a52'); drawPenFence(o, d, false); drawShed(o, d, o.t === 'chiqueiro' ? '#c89a6a' : '#e8d2a8', o.t === 'chiqueiro' ? '#b0845a' : '#d2b88a', o.t === 'chiqueiro' ? '#8a5a40' : '#c0503a'); drawTrough(o, d); drawPenFence(o, d, true); }
  }

  /* ---------- animais (px, py = ponto na tela) ---------- */
  function drawAnimalAt(t, px, py, now, moving, face, id) {
    var bob = moving ? Math.abs(Math.sin(now / 120 + id)) * 2.5 : 0;
    var peck = !moving && t === 'galinha' ? Math.max(0, Math.sin(now / 260 + id * 3)) * 5 : 0, chew = Math.sin(now / 180 + id) * 1.2;
    shadow(px, py, t === 'galinha' ? 10 : 20, t === 'galinha' ? 4 : 8);
    ctx.save(); ctx.translate(px, py - bob); ctx.scale(face, 1);
    if (t === 'galinha') {
      ctx.fillStyle = '#f0e8d8'; ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-16, -22); ctx.lineTo(-7, -18); ctx.fill();
      ball(0, -11, 9, '#ffffff', '#ffffff'); ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.ellipse(-3, -11, 6, 4, -0.3, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(6, -19 + peck); ball(0, 0, 5.5, '#ffffff', '#ffffff'); ctx.fillStyle = '#e5402e'; ctx.beginPath(); ctx.arc(-1, -6, 2.6, 0, 7); ctx.arc(2, -6, 2.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(4, 4, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2a52b'; ctx.beginPath(); ctx.moveTo(5, -1); ctx.lineTo(10, 1); ctx.lineTo(5, 3); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(2, -1, 1.1, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#f2a52b'; ctx.lineWidth = 1.5; var st = moving ? Math.sin(now / 80) * 2 : 0; ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(-2 + st, 1); ctx.moveTo(3, -3); ctx.lineTo(3 - st, 1); ctx.stroke();
    } else if (t === 'porco') {
      [-10, -4, 6, 12].forEach(function (lx, i2) { ctx.fillStyle = '#e88aa0'; ctx.fillRect(lx - 2, -10, 5, 10 - (moving && i2 % 2 ? bob : 0)); });
      ctx.save(); ctx.scale(1.25, 0.85); ball(0, -20, 14, '#f7a8bc', '#ffd0dc'); ctx.restore();
      ball(16, -19, 9, '#f7a8bc', '#ffd0dc'); ctx.fillStyle = '#e88aa0'; ctx.beginPath(); ctx.ellipse(23, -17, 4, 3.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#b05a70'; ctx.fillRect(22, -18, 1.2, 2); ctx.fillRect(24, -18, 1.2, 2);
      ctx.fillStyle = '#e88aa0'; ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(16, -33); ctx.lineTo(18, -26); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(18, -22, 1.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e88aa0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-19, -19, 3, 0, 4.5); ctx.stroke();
    } else if (t === 'ovelha') {
      [-10, -4, 6, 12].forEach(function (lx, i2) { ctx.fillStyle = '#4a4a50'; ctx.fillRect(lx - 1.5, -10, 3.5, 10 - (moving && i2 % 2 ? bob : 0)); });
      [[-10, -18, 8], [-2, -22, 9], [7, -19, 8], [-6, -12, 7], [4, -12, 7], [0, -26, 7], [-12, -24, 6]].forEach(function (c) { ball(c[0], c[1], c[2], '#f4f0e6', '#ffffff'); });
      ctx.fillStyle = '#4a4a50'; ctx.beginPath(); ctx.ellipse(16, -22 + chew * 0.3, 6, 7, 0.2, 0, 7); ctx.fill(); ball(14, -28, 5, '#f4f0e6', '#fff'); ctx.fillStyle = '#4a4a50'; ctx.beginPath(); ctx.ellipse(10, -23, 4, 2, -0.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18, -23, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(18.5, -23, 0.9, 0, 7); ctx.fill();
    } else {
      [-14, -6, 8, 15].forEach(function (lx, i2) { ctx.fillStyle = '#fafafa'; ctx.fillRect(lx - 2, -12, 5, 12 - (moving && i2 % 2 ? bob : 0)); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(lx - 2, -2, 5, 2); });
      ctx.fillStyle = '#fafafa'; ctx.beginPath(); ctx.ellipse(0, -21, 20, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.ellipse(-7, -24, 7, 5, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(9, -17, 5, 4, -0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(2, -29, 4, 2.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f5b3c4'; ctx.beginPath(); ctx.ellipse(-2, -10, 5, 3, 0, 0, 7); ctx.fill();
      var tail = Math.sin(now / 300 + id) * 0.5; ctx.strokeStyle = '#fafafa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-19, -24); ctx.quadraticCurveTo(-24, -18 + tail * 6, -22 + tail * 4, -10); ctx.stroke(); ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.arc(-22 + tail * 4, -10, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fafafa'; ctx.beginPath(); ctx.ellipse(21, -28 + chew * 0.4, 8, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f5b3c4'; ctx.beginPath(); ctx.ellipse(26, -25 + chew * 0.4, 5, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(21, -31, 1.3, 0, 7); ctx.fill(); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(16, -38, 3, 5); ctx.fillRect(23, -38, 3, 5); ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.ellipse(14, -32, 4, 2, -0.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  /* ================== estado de tela ================== */
  var tool = 'mao', seedSel = 'rabanete', placing = null, hover = null, fx = [], live = {};
  function homeOf(a) { for (var k = 0; k < S.objs.length; k++) if (S.objs[k].id === a.home) return S.objs[k]; return null; }
  function liveAnimal(a) {
    var L = live[a.id]; if (L) return L; var h = homeOf(a); if (!h) return null; var d = def(h.t);
    L = live[a.id] = { id: a.id, t: a.t, x: h.x + 0.4 + Math.random() * (d.w - 0.8), y: h.y + 0.4 + Math.random() * (d.h - 0.8), face: 1 }; L.tx = L.x; L.ty = L.y; return L;
  }
  function animalState(a, now) { if (!a.fed) return 'fome'; return now - a.fed >= ANIMALS[a.t].t ? 'pronto' : 'produzindo'; }

  /* ================== laço de desenho ================== */
  var clouds = []; for (i = 0; i < 5; i++) clouds.push({ x: Math.random() * 2400 - 600, y: Math.random() * 900 - 200, s: 0.6 + Math.random() * 0.8, v: 6 + Math.random() * 8 });
  var flies = []; for (i = 0; i < 4; i++) flies.push({ a: Math.random() * 7, c: ['#ffb3d0', '#ffe27a', '#bfa6ff', '#9be7ff'][i] });
  function hourNow() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  function dayTint() { var h = hourNow(); if (h >= 7 && h < 17.5) return null; if (h >= 17.5 && h < 19.5) return 'rgba(255,140,60,' + (0.06 + 0.12 * (h - 17.5) / 2) + ')'; if (h >= 5.5 && h < 7) return 'rgba(255,170,90,.14)'; return 'rgba(20,30,90,.36)'; }
  function isNight() { var h = hourNow(); return h >= 19 || h < 6; }
  var lastFrame = performance.now();
  function frame(tnow) {
    requestAnimationFrame(frame);
    var now = Date.now(), dt = Math.min(0.1, (tnow - lastFrame) / 1000), anim = tnow; lastFrame = tnow;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#79c45a'); sky.addColorStop(1, '#5aa845'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * cam.x, dpr * cam.y);
    var e1 = iso(0, N), e2 = iso(N, N), e3 = iso(N, 0);
    ctx.fillStyle = '#7b5634'; ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.lineTo(e2[0], e2[1] + 30); ctx.lineTo(e1[0], e1[1] + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#684629'; ctx.beginPath(); ctx.moveTo(e2[0], e2[1]); ctx.lineTo(e3[0], e3[1]); ctx.lineTo(e3[0], e3[1] + 30); ctx.lineTo(e2[0], e2[1] + 30); ctx.closePath(); ctx.fill();
    for (var gi = 0; gi < ground.length; gi++) drawGround(ground[gi], anim);
    S.objs.forEach(function (o) { var d = def(o.t); if (o.t === 'galinheiro') drawPenBase(o, d, '#d9c48a'); else if (o.t === 'chiqueiro') drawPenBase(o, d, '#a47a52'); else if (o.t === 'curral') drawPenBase(o, d, '#9bcf6a'); });
    /* lotes à venda: escurecidos com borda tracejada */
    for (var li = 0; li < LN * LN; li++) { if (S.lots[li]) continue; var lx = (li % LN) * LOT, ly = Math.floor(li / LN) * LOT, Q = [iso(lx, ly), iso(lx + LOT, ly), iso(lx + LOT, ly + LOT), iso(lx, ly + LOT)];
      ctx.fillStyle = 'rgba(40,60,20,.13)'; ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); ctx.lineTo(Q[1][0], Q[1][1]); ctx.lineTo(Q[2][0], Q[2][1]); ctx.lineTo(Q[3][0], Q[3][1]); ctx.closePath(); ctx.fill();
      ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
    if (hover && !placing && G(hover[0], hover[1])) {
      var hp = iso(hover[0] + 0.5, hover[1] + 0.5), pl = S.plots[hover[1] * N + hover[0]]; diamond(hp[0], hp[1] - (pl ? 6 : 0), TW * 0.9, TH * 0.9); ctx.strokeStyle = owned(hover[0], hover[1]) ? 'rgba(255,240,150,.95)' : 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.stroke();
      if (!owned(hover[0], hover[1])) { var lid = lotIdx(hover[0], hover[1]), lx2 = (lid % LN) * LOT, ly2 = Math.floor(lid / LN) * LOT, Q2 = [iso(lx2, ly2), iso(lx2 + LOT, ly2), iso(lx2 + LOT, ly2 + LOT), iso(lx2, ly2 + LOT)]; ctx.fillStyle = lotBuyable(lid) ? 'rgba(255,230,120,.22)' : 'rgba(0,0,0,.08)'; ctx.beginPath(); ctx.moveTo(Q2[0][0], Q2[0][1]); for (var qk = 1; qk < 4; qk++) ctx.lineTo(Q2[qk][0], Q2[qk][1]); ctx.closePath(); ctx.fill(); }
    }
    /* placas de venda nos lotes vizinhos */
    var signs = [];
    if (!visiting) for (li = 0; li < LN * LN; li++) if (lotBuyable(li)) signs.push(li);
    /* lista por profundidade */
    var list = [], night = isNight(), k;
    for (k in S.plots) { var px = k % N, py = Math.floor(k / N); list.push({ d: px + py - 0.6, soil: +k }); if (S.plots[k].crop) list.push({ d: px + py + 0.4, crop: +k }); }
    S.objs.forEach(function (o) { var d = def(o.t); if (o.t === 'galinheiro' || o.t === 'chiqueiro' || o.t === 'curral') { list.push({ d: o.x + o.y - 0.9, penBack: o }); list.push({ d: o.x + d.w - 1 + o.y + 0.5, pen: o }); list.push({ d: o.x + d.w - 1 + o.y + d.h - 1 + 0.9, penFront: o }); } else list.push({ d: o.x + d.w - 1 + o.y + d.h - 1 + 0.5, o: o }); });
    WILD.forEach(function (w) { if (!S.wildGone[w.x + ',' + w.y]) list.push({ d: w.x + w.y + 0.5, w: w }); });
    S.animals.forEach(function (a) { var L = liveAnimal(a); if (L) list.push({ d: L.x + L.y - 0.5, a: L, ad: a }); });
    signs.forEach(function (sl) { var sx = (sl % LN) * LOT + 1.5, sy = Math.floor(sl / LN) * LOT + 1.5; if (!wildAt(Math.floor(sx), Math.floor(sy))) list.push({ d: sx + sy, sign: [sx, sy] }); });
    if (placing && hover) list.push({ d: hover[0] + hover[1] + 50, ghost: 1 });
    list.sort(function (a, b) { return a.d - b.d; });
    list.forEach(function (it) {
      if (it.soil != null) drawSoil(it.soil % N, Math.floor(it.soil / N), S.plots[it.soil], now);
      else if (it.crop != null) {
        var p2 = S.plots[it.crop], cx = it.crop % N, cy = Math.floor(it.crop / N), st = stage(p2, now), q = iso(cx + 0.5, cy + 0.5), sw = Math.sin(anim / 800 + cx * 1.3 + cy * 0.7) * 0.08, dead = withered(p2, now);
        ctx.save(); ctx.translate(q[0], q[1] - 6); if (p2.pop && anim - p2.pop < 400 && anim >= p2.pop) { var sc = 0.6 + 0.4 * ((anim - p2.pop) / 400); ctx.scale(sc, sc); } drawCrop(p2.crop, st, 0, 0, sw, anim / 3000, dead); ctx.restore();
        if (p2.weed) drawWeed(q[0], q[1] - 6, anim); if (p2.bug) drawBug(q[0], q[1] - 6, anim);
        if (st === 3 && !dead) { var gl = 0.5 + 0.5 * Math.sin(anim / 250 + cx); ctx.fillStyle = 'rgba(255,250,200,' + (0.55 * gl) + ')'; ctx.beginPath(); ctx.arc(q[0] + 14, q[1] - 34, 3 + gl * 2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(q[0] - 16, q[1] - 22, 2 + gl, 0, 7); ctx.fill(); }
        else if (!dead && needsWater(p2, now)) bubble(q[0] + 18, q[1] - 30, '💧', anim, '#e8f6ff');
      }
      else if (it.o) { var o = it.o; if (o.t === 'casa') drawHouse(o, anim, night); else if (o.t === 'celeiro') drawBarn(o, anim); else if (o.t === 'arvore') drawTree(o.x, o.y, o.id, anim, true); else if (o.t === 'flores') drawFlowers(o.x, o.y, o.id, anim); else if (o.t === 'cerca') drawFenceTile(o.x, o.y); else if (o.t === 'banco') drawBench(o.x, o.y); else if (o.t === 'lampiao') drawLamp(o.x, o.y, anim, night); else if (o.t === 'caixa') drawHive(o.x, o.y, anim); else if (o.t === 'espantalho') drawScarecrow(o.x, o.y, anim); else if (o.t === 'poco') drawWell(o.x, o.y, anim); else if (o.t === 'moinho') drawWindmill(o, anim); }
      else if (it.penBack) drawPenFence(it.penBack, def(it.penBack.t), false);
      else if (it.pen) { var po = it.pen, pd = def(po.t); if (po.t === 'galinheiro') drawCoop(po.x + 1, po.y); else drawShed(po, pd, po.t === 'chiqueiro' ? '#c89a6a' : '#e8d2a8', po.t === 'chiqueiro' ? '#b0845a' : '#d2b88a', po.t === 'chiqueiro' ? '#8a5a40' : '#c0503a'); drawTrough(po, pd); }
      else if (it.penFront) drawPenFence(it.penFront, def(it.penFront.t), true);
      else if (it.w) { if (it.w.t === 'pinheiro') drawPine(it.w.x, it.w.y, it.w.v, anim); else drawRock(it.w.x, it.w.y); }
      else if (it.a) { var L = it.a, ap = iso(L.x, L.y), mv = Math.hypot(L.tx - L.x, L.ty - L.y) > 0.02; drawAnimalAt(L.t, ap[0], ap[1], anim, mv, L.face, L.id); var stA = animalState(it.ad, now); if (stA === 'fome') bubble(ap[0], ap[1] - (L.t === 'galinha' ? 26 : 40), '🌾', anim); else if (stA === 'pronto') bubble(ap[0], ap[1] - (L.t === 'galinha' ? 26 : 40), PRODUCTS[ANIMALS[L.t].prod].e, anim, '#fff3c0'); }
      else if (it.sign) drawSign(it.sign[0], it.sign[1]);
      else if (it.ghost) drawGhost(anim);
    });
    /* borboletas */
    flies.forEach(function (f, i2) { f.a += dt * (0.6 + i2 * 0.1); var b = iso(7 + Math.cos(f.a * 0.7 + i2) * 3, 8 + Math.sin(f.a * 0.5 + i2 * 2) * 3), fl = Math.abs(Math.sin(anim / 70 + i2)); ctx.fillStyle = f.c; ctx.beginPath(); ctx.ellipse(b[0] - 3, b[1] - 50, 4, 5 * fl + 1, -0.5, 0, 7); ctx.ellipse(b[0] + 3, b[1] - 50, 4, 5 * fl + 1, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = '#333'; ctx.fillRect(b[0] - 0.7, b[1] - 54, 1.4, 7); });
    /* efeitos */
    fx = fx.filter(function (f) {
      var a = (anim - f.t0) / (f.d || 900); if (a >= 1) return false; if (f.k === 'lvl') return true; var p = iso(f.x, f.y);
      if (f.k === 'txt') { ctx.globalAlpha = 1 - a; ctx.font = 'bold 17px system-ui,"Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(f.s, p[0], p[1] - 40 - a * 50); ctx.fillStyle = f.c || '#7a4a00'; ctx.fillText(f.s, p[0], p[1] - 40 - a * 50); ctx.globalAlpha = 1; }
      else if (f.k === 'spark') { ctx.fillStyle = f.c; ctx.globalAlpha = 1 - a; ctx.beginPath(); ctx.arc(p[0] + Math.cos(f.a) * a * 36, p[1] - 20 + Math.sin(f.a) * a * 20 - a * 12, 3.5 * (1 - a) + 1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (f.k === 'dust') { ctx.fillStyle = 'rgba(120,80,40,' + 0.4 * (1 - a) + ')'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 6, 10 + a * 34, 4 + a * 12, 0, 0, 7); ctx.fill(); }
      else if (f.k === 'drop') { for (var dd = 0; dd < 6; dd++) { ctx.fillStyle = 'rgba(90,170,240,' + (1 - a) + ')'; ctx.beginPath(); ctx.ellipse(p[0] - 15 + dd * 6, p[1] - 50 + a * 44 + (dd % 2) * 8, 1.6, 3.5, 0, 0, 7); ctx.fill(); } }
      return true;
    });
    /* sombras das nuvens passando */
    clouds.forEach(function (c) { c.x += c.v * dt; if (c.x > 2200) c.x = -900; var p = iso(0, 0); ctx.fillStyle = 'rgba(20,50,20,.07)'; ctx.beginPath(); ctx.ellipse(c.x - 900, c.y + 300, 170 * c.s, 64 * c.s, 0, 0, 7); ctx.fill(); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var tint = dayTint(); if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
    fx.forEach(function (f) { if (f.k !== 'lvl') return; var a = (anim - f.t0) / 900; ctx.fillStyle = 'rgba(255,230,120,' + 0.35 * (1 - a) + ')'; ctx.fillRect(0, 0, W, H); });
    /* animais passeiam dentro do cercado */
    S.animals.forEach(function (a) { var L = liveAnimal(a), h = homeOf(a); if (!L || !h) return; var d = def(h.t), dist = Math.hypot(L.tx - L.x, L.ty - L.y);
      if (dist < 0.02) { if (Math.random() < 0.006) { L.tx = h.x + 0.35 + Math.random() * (d.w - 0.7); L.ty = h.y + 0.35 + Math.random() * (d.h - 0.7); } }
      else { var spd = (a.t === 'galinha' ? 0.9 : 0.45) * dt, nx = L.x + (L.tx - L.x) / dist * Math.min(dist, spd), ny = L.y + (L.ty - L.y) / dist * Math.min(dist, spd); var fc = (nx - L.x) - (ny - L.y); if (Math.abs(fc) > 1e-4) L.face = fc > 0 ? 1 : -1; L.x = nx; L.y = ny; } });
  }
  function drawSign(x, y) { var p = iso(x, y), pr = lotPrice(); ctx.fillStyle = '#8a5a30'; ctx.fillRect(p[0] - 2, p[1] - 30, 4, 30); ctx.fillStyle = '#f4d9a0'; ctx.strokeStyle = '#a8743f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(p[0] - 30, p[1] - 52, 60, 24); ctx.fill(); ctx.stroke(); ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a3a1e'; ctx.fillText('À venda', p[0], p[1] - 45); ctx.fillText(pr + ' 🪙', p[0], p[1] - 34); }
  function drawGhost(now) {
    var d = def(placing.t), ok = canPlace(placing.t, hover[0], hover[1]), y2, x2;
    for (y2 = 0; y2 < d.h; y2++) for (x2 = 0; x2 < d.w; x2++) { var p = iso(hover[0] + x2 + 0.5, hover[1] + y2 + 0.5); diamond(p[0], p[1], TW - 4, TH - 2); ctx.fillStyle = ok ? 'rgba(120,230,120,.45)' : 'rgba(240,90,80,.45)'; ctx.fill(); }
    ctx.globalAlpha = 0.75; drawThing(placing.t, hover[0], hover[1], now); ctx.globalAlpha = 1;
  }
  function drawThing(t, x, y, now) {
    var o = { t: t, x: x, y: y, id: 0 }, d = def(t);
    if (t === 'galinheiro' || t === 'chiqueiro' || t === 'curral') drawPenPreview(o, d, now); else if (t === 'poco') drawWell(x, y, now); else if (t === 'espantalho') drawScarecrow(x, y, now); else if (t === 'moinho') drawWindmill(o, now); else if (t === 'arvore') drawTree(x, y, 0, now, true); else if (t === 'flores') drawFlowers(x, y, 0, now); else if (t === 'banco') drawBench(x, y); else if (t === 'cerca') drawFenceTile(x, y); else if (t === 'lampiao') drawLamp(x, y, now, false); else if (t === 'caixa') drawHive(x, y, now);
  }

  /* ================== ações ================== */
  function freeTile(x, y) { return owned(x, y) && G(x, y).k === 'grama' && !objAt(x, y) && !wildAt(x, y) && !S.plots[y * N + x]; }
  function canPlace(t, x, y) { var d = def(t); for (var y2 = 0; y2 < d.h; y2++) for (var x2 = 0; x2 < d.w; x2++) if (!freeTile(x + x2, y + y2)) return false; return true; }
  function lotPrice() { return Math.round(250 * Math.pow(1.55, S.nextLot) / 10) * 10; }
  function lotBuyable(li) { if (S.lots[li]) return false; var lx = li % LN, ly = Math.floor(li / LN); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var nx = lx + d[0], ny = ly + d[1]; return nx >= 0 && ny >= 0 && nx < LN && ny < LN && S.lots[ny * LN + nx]; }); }
  function fxAt(x, y, s, c) { fx.push({ k: 'txt', x: x + 0.5, y: y + 0.5, t0: performance.now(), s: s, c: c, d: 1200 }); }
  function ask(msg) { return window.__fzTest ? true : confirm(msg); }
  function tap(x, y) {
    if (visiting) { toast('Você está visitando a fazenda de ' + esc(visiting.name) + '. Só o dono mexe nela.'); return; }
    var now = Date.now(); if (x < 0 || y < 0 || x >= N || y >= N) return;
    if (placing) {
      if (!canPlace(placing.t, x, y)) { toast('Não cabe aí: precisa de grama livre no seu terreno'); tone(196, 0.15, 0.04); return; }
      var price = placing.cost, t0 = placing.t; if (!pay(price)) return;
      S.objs.push({ id: S.nid++, t: t0, x: x, y: y }); fx.push({ k: 'dust', x: x + def(t0).w / 2, y: y + def(t0).h / 2, t0: performance.now() }); tone(392, 0.15, 0.05, 'triangle'); tone(523, 0.2, 0.05, 'triangle', 0.08); addXp(Math.max(1, Math.round(price / 20)));
      toast('✔ ' + (BUILD[t0] || DECO[t0]).n + (BUILD[t0] && BUILD[t0].cap ? ' pronto! Compre animais na loja' : ' colocado')); if (!DECO[t0] || S.coins < price) stopPlacing(); save(); return;
    }
    if (!owned(x, y)) { var li = lotIdx(x, y); if (!lotBuyable(li)) { toast('🔒 Compre primeiro um lote vizinho ao seu terreno'); return; } var pr = lotPrice(); if (!ask('Comprar este lote de terra (4 × 4) por ' + pr + ' moedas?')) return; if (!pay(pr)) return; S.lots[li] = true; S.nextLot++; chime(); addXp(20); toast('🗺️ Terreno novo! Agora ele é seu'); save(); return; }
    var k = y * N + x, p = S.plots[k], o = objAt(x, y), w = wildAt(x, y);
    if (tool === 'remover') {
      if (w) { if (!pay(10)) return; S.wildGone[x + ',' + y] = 1; fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); tone(220, 0.15, 0.05, 'square'); toast((w.t === 'pinheiro' ? '🪓 Árvore cortada' : '⛏️ Pedra retirada') + ' (10 🪙)'); save(); return; }
      if (p && !p.crop) { delete S.plots[k]; tone(260, 0.1, 0.04); save(); return; }
      if (p && p.crop) { if (!ask('Arrancar esta planta? A semente não volta.')) return; p.crop = null; p.weed = p.bug = 0; save(); return; }
      if (o) { if (o.fixed) { toast('A casa e o celeiro ficam'); return; } if (S.animals.some(function (a) { return a.home === o.id; })) { toast('Tire os animais antes (venda no celeiro)'); return; } var c = (BUILD[o.t] || DECO[o.t]).cost; S.objs.splice(S.objs.indexOf(o), 1); earn(Math.floor(c / 2)); fxAt(x, y, '+' + Math.floor(c / 2) + ' 🪙'); tone(300, 0.12, 0.04); save(); }
      return;
    }
    if (o && o.t === 'celeiro') { openBarn(); return; }
    if (o && o.t === 'poco') { waterAll(); return; }
    if (o && (o.t === 'galinheiro' || o.t === 'chiqueiro' || o.t === 'curral')) { var cnt = S.animals.filter(function (a) { return a.home === o.id; }).length; toast(BUILD[o.t].n + ': ' + cnt + ' de ' + BUILD[o.t].cap + ' animais'); return; }
    if (o || w) { if (w) toast('Use 🗑️ Remover para liberar o espaço (10 🪙)'); return; }
    if (!p) {
      if (tool === 'arar') { if (G(x, y).k !== 'grama') { toast('Só dá para arar grama'); return; } if (!pay(PLOW)) return; S.plots[k] = { crop: null }; fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); tone(180, 0.1, 0.06, 'square'); tone(140, 0.1, 0.05, 'square', 0.06); save(); }
      else toast('Use o ⛏️ Arar para fazer um canteiro aqui'); return;
    }
    if (!p.crop) { if (tool !== 'semente') { tool = 'semente'; buildBar(); } plant(p, seedSel, x, y, now); return; }
    settle(p, now);
    if (p.weed) { p.weed = 0; fxAt(x, y, '🌿 tirada', '#2f6a1a'); tone(500, 0.08, 0.04); addXp(1); save(); return; }
    if (p.bug) { p.bug = 0; fxAt(x, y, '🐞 fora!', '#8a1a1a'); tone(700, 0.08, 0.04); addXp(1); save(); return; }
    if (withered(p, now)) { p.crop = null; fxAt(x, y, 'murchou…', '#6a5a2a'); tone(200, 0.2, 0.04); save(); return; }
    if (stage(p, now) === 3) { harvest(p, x, y); return; }
    if (needsWater(p, now)) { water(p, now); fx.push({ k: 'drop', x: x + 0.5, y: y + 0.5, t0: performance.now(), d: 700 }); tone(880, 0.06, 0.03); tone(1100, 0.06, 0.03, 'sine', 0.05); save(); return; }
    toast(CROPS[p.crop].n + ': pronto em ' + fmt(CROPS[p.crop].t - growth(p, now)));
  }
  function plant(p, id, x, y, now) {
    var c = CROPS[id]; if (S.lvl < c.lv) { toast('🔒 ' + c.n + ' libera no nível ' + c.lv); return; }
    if (!pay(c.cost)) return;
    p.crop = id; p.g = 0; p.w = now; p.ripe = 0; p.weed = 0; p.bug = 0; p.pop = performance.now();
    fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); fx.push({ k: 'drop', x: x + 0.5, y: y + 0.5, t0: performance.now(), d: 700 }); tone(330, 0.12, 0.05, 'triangle'); tone(495, 0.12, 0.04, 'triangle', 0.06); save();
  }
  function harvest(p, x, y) {
    var c = CROPS[p.crop], q = c.q; if (p.weed) q = Math.round(q * 0.75); if (p.bug) q = Math.round(q * 0.75);
    S.inv[p.crop] = (S.inv[p.crop] || 0) + q; addXp(c.xp);
    fxAt(x, y, '+' + q + ' ' + c.n.toLowerCase(), '#2f6a1a'); for (var i2 = 0; i2 < 8; i2++) fx.push({ k: 'spark', x: x + 0.5, y: y + 0.5, t0: performance.now(), a: i2 / 8 * 6.28, c: c.c });
    p.crop = null; p.weed = p.bug = 0; chime(); save(); hud();
  }
  function waterAll() {
    if (!S.objs.some(function (o) { return o.t === 'poco'; })) return; var now = Date.now(), n = 0, k, p;
    for (k in S.plots) { p = S.plots[k]; if (p.crop) { settle(p, now); if (needsWater(p, now)) n++; } }
    if (!n) { toast('Tudo regado 💧'); return; } if (!pay(n)) return;
    for (k in S.plots) { p = S.plots[k]; if (p.crop && needsWater(p, now)) { water(p, now); fx.push({ k: 'drop', x: k % N + 0.5, y: Math.floor(k / N) + 0.5, t0: performance.now(), d: 700 }); } }
    toast('💧 ' + n + ' canteiro(s) regado(s) (' + n + ' 🪙)'); tone(880, 0.1, 0.04); tone(1100, 0.1, 0.04, 'sine', 0.06); save();
  }
  function animalNearPt(wx, wy) { var best = null, bd = 0.7; S.animals.forEach(function (a) { var L = liveAnimal(a); if (!L) return; var d = Math.hypot(L.x - wx, L.y - wy); if (d < bd) { bd = d; best = a; } }); return best; }
  function feedOrCollect(a, now) {
    var A = ANIMALS[a.t], st = animalState(a, now), L = liveAnimal(a);
    if (st === 'fome') { if (!pay(A.feed)) return; a.fed = now; fx.push({ k: 'txt', x: L.x, y: L.y, t0: performance.now(), s: '🌾 −' + A.feed + ' 🪙', c: '#7a4a00', d: 1000 }); tone(520, 0.08, 0.04); tone(620, 0.08, 0.04, 'sine', 0.06); save(); return; }
    if (st === 'pronto') { var pr = A.prod; S.inv[pr] = (S.inv[pr] || 0) + 1; a.fed = 0; addXp(A.xp); fx.push({ k: 'txt', x: L.x, y: L.y, t0: performance.now(), s: '+1 ' + PRODUCTS[pr].e, c: '#2f6a1a', d: 1200 }); chime(); save(); hud(); return; }
    toast(A.n + ': ' + PRODUCTS[A.prod].n.toLowerCase() + ' em ' + fmt(A.t - (now - a.fed)));
  }
  function startPlacing(t, cost) { placing = { t: t, cost: cost }; $('placebar').classList.add('on'); $('placetxt').textContent = 'Escolha onde colocar: ' + (BUILD[t] || DECO[t]).n + ' (' + cost + ' 🪙)'; cv.classList.add('place'); closeAll(); }
  function stopPlacing() { placing = null; $('placebar').classList.remove('on'); cv.classList.remove('place'); }
  $('placeCancel').onclick = stopPlacing;
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { stopPlacing(); closeAll(); } });

  /* ================== barra de ferramentas ================== */
  function mini(drawFn, w, h) { var m = document.createElement('canvas'); m.width = w || 76; m.height = h || 76; var keep = ctx; ctx = m.getContext('2d'); try { drawFn(); } catch (e) {} ctx = keep; return m; }
  function buildBar() {
    var bar = $('bar'); bar.innerHTML = '';
    var add = function (id, ic, label, sub, on, lock) { var b = document.createElement('button'); if (typeof ic === 'string') { var s = document.createElement('span'); s.className = 'ic'; s.textContent = ic; b.appendChild(s); } else b.appendChild(ic); b.appendChild(document.createTextNode(label)); if (sub) { var sm = document.createElement('small'); sm.textContent = sub; b.appendChild(sm); } if (lock) { var l = document.createElement('span'); l.className = 'lock'; l.textContent = '🔒' + lock; b.appendChild(l); b.disabled = true; b.title = 'Libera no nível ' + lock; } if (on) b.classList.add('on'); b.dataset.id = id; bar.appendChild(b); return b; };
    var sep = function () { var d = document.createElement('div'); d.className = 'sep'; bar.appendChild(d); };
    add('mao', '🖐️', 'Mão', 'cuidar', tool === 'mao').onclick = function () { tool = 'mao'; buildBar(); };
    add('arar', '⛏️', 'Arar', PLOW + ' 🪙', tool === 'arar').onclick = function () { tool = 'arar'; buildBar(); };
    sep();
    CROPIDS.forEach(function (id) { var c = CROPS[id]; var b = add('s_' + id, mini(function () { ctx.scale(1.1, 1.1); drawCrop(id, 3, 34, 56, 0, 0); }), c.n, c.cost + ' 🪙', tool === 'semente' && seedSel === id, S.lvl < c.lv ? c.lv : 0); if (!b.disabled) b.title = c.n + ' — pronto em ' + fmt(c.t) + ' · colhe ' + c.q + ' (vende ' + c.sell + ' cada)'; b.onclick = function () { tool = 'semente'; seedSel = id; buildBar(); }; });
    sep();
    if (S.objs.some(function (o) { return o.t === 'poco'; })) add('regar', '💧', 'Regar tudo', '1 🪙 cada').onclick = waterAll;
    add('remover', '🗑️', 'Remover', '', tool === 'remover').onclick = function () { tool = 'remover'; buildBar(); };
  }

  /* ================== loja ================== */
  var shopTab = 'sementes';
  function openShop() { $('mShop').classList.add('open'); drawShop(); }
  function drawShop() {
    var tabs = { sementes: '🌱 Sementes', animais: '🐔 Animais', construcoes: '🏗️ Construções', decoracao: '🌸 Decoração', terreno: '🗺️ Terreno' }, tEl = $('shopTabs'); tEl.innerHTML = '';
    Object.keys(tabs).forEach(function (k) { var b = document.createElement('button'); b.textContent = tabs[k]; if (k === shopTab) b.classList.add('on'); b.onclick = function () { shopTab = k; drawShop(); }; tEl.appendChild(b); });
    var gEl = $('shopGrid'); gEl.innerHTML = '';
    var card = function (pic, name, price, desc, lock, label, fn) { var d = document.createElement('div'); d.className = 'item'; d.appendChild(pic); var b = document.createElement('b'); b.textContent = name; d.appendChild(b); var pp = document.createElement('div'); pp.className = 'p'; pp.textContent = price; d.appendChild(pp); var ds = document.createElement('div'); ds.className = 'd'; ds.textContent = desc; d.appendChild(ds); var bt = document.createElement('button'); bt.textContent = lock ? '🔒 Nível ' + lock : label; bt.disabled = !!lock; bt.onclick = fn; d.appendChild(bt); gEl.appendChild(d); };
    if (shopTab === 'sementes') CROPIDS.forEach(function (id) { var c = CROPS[id]; card(mini(function () { ctx.scale(1.1, 1.1); drawCrop(id, 3, 34, 58, 0, 0); }), c.n, c.cost + ' 🪙 a semente', 'Pronto em ' + fmt(c.t) + ' · colhe ' + c.q + ' (vende ' + c.sell + ' cada)', S.lvl < c.lv ? c.lv : 0, 'Escolher', function () { tool = 'semente'; seedSel = id; buildBar(); closeAll(); toast('Clique num canteiro para plantar ' + c.n); }); });
    if (shopTab === 'animais') Object.keys(ANIMALS).forEach(function (id) { var A = ANIMALS[id], homes = S.objs.filter(function (o) { return o.t === A.home; }), free = homes.filter(function (h) { return S.animals.filter(function (a) { return a.home === h.id; }).length < BUILD[A.home].cap; });
      var desc = homes.length ? (free.length ? 'Dá ' + PRODUCTS[A.prod].n.toLowerCase() + ' a cada ' + fmt(A.t) + ' · ração ' + A.feed + ' 🪙' : BUILD[A.home].n + ' cheio') : 'Precisa de um ' + BUILD[A.home].n.toLowerCase();
      card(mini(function () { ctx.scale(1.35, 1.35); drawAnimalAt(id, 28, 48, 0, false, 1, 1); }), A.n, A.cost + ' 🪙', desc, S.lvl < A.lv ? A.lv : 0, 'Comprar', function () {
        if (!homes.length) { toast('Construa um ' + BUILD[A.home].n.toLowerCase() + ' primeiro (aba Construções)'); return; } if (!free.length) { toast(BUILD[A.home].n + ' está cheio'); return; } if (!pay(A.cost)) return;
        S.animals.push({ id: S.nid++, t: id, home: free[0].id, fed: 0 }); chime(); addXp(Math.round(A.cost / 25)); toast('🎉 ' + A.n + ' chegou! Dê ração para começar a produzir'); save(); drawShop(); }); });
    if (shopTab === 'construcoes') Object.keys(BUILD).forEach(function (id) { var B = BUILD[id]; card(mini(function () { var d = def(id), c0 = iso(d.w / 2, d.h / 2); ctx.translate(38, 50); ctx.scale(0.4, 0.4); ctx.translate(-c0[0], -c0[1] + 30); drawThing(id, 0, 0, 0); }), B.n, B.cost + ' 🪙', B.d, S.lvl < B.lv ? B.lv : 0, 'Construir', function () { startPlacing(id, B.cost); }); });
    if (shopTab === 'decoracao') Object.keys(DECO).forEach(function (id) { var Dd = DECO[id]; card(mini(function () { var c0 = iso(0.5, 0.5); ctx.translate(38, 58); ctx.scale(id === 'arvore' ? 0.6 : 0.85, id === 'arvore' ? 0.6 : 0.85); ctx.translate(-c0[0], -c0[1]); drawThing(id, 0, 0, 0); }), Dd.n, Dd.cost + ' 🪙', 'Enfeite: dá para colocar vários seguidos', S.lvl < Dd.lv ? Dd.lv : 0, 'Colocar', function () { startPlacing(id, Dd.cost); }); });
    if (shopTab === 'terreno') { var n = S.lots.filter(Boolean).length; card(mini(function () { ctx.font = '44px system-ui,"Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.fillText('🗺️', 38, 52); }), 'Lote de terra 4 × 4', lotPrice() + ' 🪙', 'Você tem ' + n + ' de ' + LN * LN + ' lotes. Os lotes com placa “À venda” ficam ao lado do seu terreno.', 0, 'Ver no mapa', function () { closeAll(); toast('Clique num lote com placa “À venda”'); }); }
  }
  /* ================== celeiro ================== */
  function openBarn() { $('mBarn').classList.add('open'); drawBarnPanel(); }
  function priceOf(k) { return Math.round(CROPS[k] ? CROPS[k].sell * sellBonus() : PRODUCTS[k].sell); }
  function nameOf(k) { return CROPS[k] ? CROPS[k].n : PRODUCTS[k].e + ' ' + PRODUCTS[k].n; }
  function drawBarnPanel() {
    var el = $('barnBody'), keys = Object.keys(S.inv).filter(function (k) { return S.inv[k] > 0; }), tot = 0, h;
    if (!keys.length) h = '<p class="mut">O celeiro está vazio. Colha plantas e recolha produtos dos animais para vender aqui.</p>';
    else { h = '<table class="inv">'; keys.forEach(function (k) { var v = S.inv[k] * priceOf(k); tot += v; h += '<tr><td><b>' + nameOf(k) + '</b> × ' + S.inv[k] + '</td><td>' + priceOf(k) + ' 🪙 cada</td><td><button data-sell1="' + k + '">Vender 1</button> <button data-sell="' + k + '">Tudo (' + v + ' 🪙)</button></td></tr>'; });
      h += '</table><div class="row" style="margin-top:10px"><button id="sellAll" class="on">💰 Vender tudo por ' + tot + ' 🪙</button>' + (sellBonus() > 1 ? '<span class="mut">Moinho: +10% nas colheitas</span>' : '') + '</div>'; }
    h += animalsTable(); el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('[data-sell]'), function (b) { b.onclick = function () { sell(b.dataset.sell, S.inv[b.dataset.sell]); }; });
    [].forEach.call(el.querySelectorAll('[data-sell1]'), function (b) { b.onclick = function () { sell(b.dataset.sell1, 1); }; });
    if ($('sellAll')) $('sellAll').onclick = function () { keys.forEach(function (k) { sell(k, S.inv[k], true); }); coinSound(); drawBarnPanel(); };
    [].forEach.call(el.querySelectorAll('[data-asell]'), function (b) { b.onclick = function () { var id = +b.dataset.asell, a = S.animals.filter(function (q) { return q.id === id; })[0]; if (!a || !ask('Vender ' + ANIMALS[a.t].n.toLowerCase() + ' por ' + Math.floor(ANIMALS[a.t].cost / 2) + ' moedas?')) return; S.animals.splice(S.animals.indexOf(a), 1); delete live[id]; earn(Math.floor(ANIMALS[a.t].cost / 2)); coinSound(); save(); drawBarnPanel(); }; });
  }
  function animalsTable() { if (!S.animals.length) return ''; var now = Date.now(); return '<h3>Seus animais</h3><table class="inv">' + S.animals.map(function (a) { var A = ANIMALS[a.t], st = animalState(a, now); return '<tr><td><b>' + A.n + '</b></td><td>' + (st === 'fome' ? '🌾 com fome' : st === 'pronto' ? PRODUCTS[A.prod].e + ' pronto' : 'produzindo, ' + fmt(A.t - (now - a.fed))) + '</td><td><button data-asell="' + a.id + '">Vender (' + Math.floor(A.cost / 2) + ' 🪙)</button></td></tr>'; }).join('') + '</table>'; }
  function coinSound() { for (var i2 = 0; i2 < 5; i2++) tone(1400 + Math.random() * 700, 0.07, 0.03, 'triangle', i2 * 0.05); }
  function sell(k, n, quiet) { n = Math.min(n, S.inv[k] || 0); if (!n) return; S.inv[k] -= n; if (!S.inv[k]) delete S.inv[k]; earn(n * priceOf(k)); if (!quiet) { coinSound(); drawBarnPanel(); } save(); }

  /* ================== painéis ================== */
  function closeAll() { [].forEach.call(document.querySelectorAll('.modal'), function (m) { m.classList.remove('open'); }); }
  [].forEach.call(document.querySelectorAll('.modal'), function (m) { m.addEventListener('click', function (e) { if (e.target === m || e.target.hasAttribute('data-close')) m.classList.remove('open'); }); });
  $('bShop').onclick = function () { if (visiting) return toast('Volte para a sua fazenda para comprar'); openShop(); }; $('bBarn').onclick = function () { if (visiting) return toast('Volte para a sua fazenda para vender'); openBarn(); }; $('bHelp').onclick = function () { $('mHelp').classList.add('open'); };
  $('bSave').onclick = function () { if (visiting) goHome(); saveNow(); $('saveCode').value = 'FAZ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('mSave').classList.add('open'); };
  $('saveCopy').onclick = function () { var t = $('saveCode'); t.select(); var done = function () { toast('📋 Código copiado'); }; try { navigator.clipboard.writeText(t.value).then(done, function () { document.execCommand('copy'); done(); }); } catch (e) { document.execCommand('copy'); done(); } };
  $('loadGo').onclick = function () { var v = $('loadCode').value.trim(); try { if (v.indexOf('FAZ1:') !== 0) throw 0; var j = JSON.parse(decodeURIComponent(escape(atob(v.slice(5))))); if (!j || j.v !== 1) throw 0; if (!ask('Trocar a fazenda deste navegador pela do código?')) return; S = j; if (!S.wildGone) S.wildGone = {}; live = {}; saveNow(); pubSoon(1); closeAll(); hud(); toast('📥 Fazenda carregada'); } catch (e) { toast('Código inválido'); } };

  /* ================== controles ================== */
  var drag = null, tip = $('tip');
  cv.addEventListener('pointerdown', function (e) { if (e.button === 2) { stopPlacing(); return; } drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('pointermove', function (e) {
    var w = toWorld(e.clientX, e.clientY); hover = [Math.floor(w[0]), Math.floor(w[1])];
    if (drag) { var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) { drag.moved = true; cv.classList.add('drag'); } if (drag.moved) { cam.x = drag.cx + dx; cam.y = drag.cy + dy; tip.style.display = 'none'; return; } }
    var t = tipFor(hover[0], hover[1], w); if (t && e.pointerType !== 'touch') { tip.innerHTML = t; tip.style.display = 'block'; tip.style.left = Math.min(innerWidth - 250, e.clientX + 16) + 'px'; tip.style.top = Math.min(innerHeight - 90, e.clientY + 18) + 'px'; } else tip.style.display = 'none';
  });
  cv.addEventListener('pointerup', function (e) {
    if (drag && !drag.moved) { var w = toWorld(e.clientX, e.clientY), a = !placing && tool !== 'remover' ? animalNearPt(w[0], w[1]) : null; if (a && !visiting) feedOrCollect(a, Date.now()); else tap(Math.floor(w[0]), Math.floor(w[1])); }
    drag = null; cv.classList.remove('drag');
  });
  cv.addEventListener('pointerleave', function () { hover = null; tip.style.display = 'none'; });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
  $('zin').onclick = function () { zoomAt(1.25, W / 2, H / 2); }; $('zout').onclick = function () { zoomAt(0.8, W / 2, H / 2); }; $('zfit').onclick = center;
  function tipFor(x, y, w) {
    if (x < 0 || y < 0 || x >= N || y >= N || placing) return '';
    var now = Date.now(), a = animalNearPt(w[0], w[1]);
    if (a) { var A = ANIMALS[a.t], st = animalState(a, now); return '<b>' + A.n + '</b><br>' + (st === 'fome' ? '🌾 Com fome: clique para dar ração (' + A.feed + ' 🪙)' : st === 'pronto' ? PRODUCTS[A.prod].e + ' ' + PRODUCTS[A.prod].n + ' pronto: clique para recolher' : 'Produzindo ' + PRODUCTS[A.prod].n.toLowerCase() + ': ' + fmt(A.t - (now - a.fed))); }
    if (!owned(x, y)) { var li = lotIdx(x, y); return '<b>🗺️ Lote à venda</b><br>' + (lotBuyable(li) ? lotPrice() + ' 🪙 — clique para comprar' : 'Compre antes um lote vizinho'); }
    var o = objAt(x, y), wd = wildAt(x, y), p = S.plots[y * N + x];
    if (wd) return '<b>' + (wd.t === 'pinheiro' ? 'Pinheiro' : 'Pedra') + '</b><br>' + (tool === 'remover' ? 'Clique para retirar (10 🪙)' : 'Use 🗑️ Remover para liberar o espaço');
    if (o) { var nm = o.t === 'casa' ? 'Sua casa' : o.t === 'celeiro' ? 'Celeiro' : (BUILD[o.t] || DECO[o.t]).n; var extra = o.t === 'celeiro' ? 'Clique para vender a colheita' : o.t === 'poco' ? 'Clique para regar tudo' : BUILD[o.t] && BUILD[o.t].cap ? S.animals.filter(function (q) { return q.home === o.id; }).length + ' de ' + BUILD[o.t].cap + ' animais' : (BUILD[o.t] ? BUILD[o.t].d : ''); return '<b>' + nm + '</b>' + (extra ? '<br>' + extra : ''); }
    if (p && p.crop) { var c = CROPS[p.crop]; if (withered(p, now)) return '<b>' + c.n + ' murcha</b><br>Clique para limpar o canteiro'; var st2 = stage(p, now), lines = [];
      if (st2 === 3) { lines.push('✨ Pronta! Clique para colher'); lines.push('Murcha em ' + fmt(Math.max(6 * HOUR, c.t) - (now - ripeAt(p, now)))); }
      else { lines.push(['Semente', 'Broto', 'Crescendo'][st2] + ' · pronta em ' + fmt(c.t - growth(p, now)) + (needsWater(p, now) ? ' (parada)' : '')); if (needsWater(p, now)) lines.push('💧 Precisa de água: clique para regar'); }
      if (p.weed) lines.push('🌿 Erva daninha: −25% (clique para tirar)'); if (p.bug) lines.push('🐞 Praga: −25% (clique para tirar)');
      return '<b>' + c.n + '</b><br>' + lines.join('<br>'); }
    if (p) return '<b>Canteiro vazio</b><br>Clique para plantar ' + CROPS[seedSel].n + ' (' + CROPS[seedSel].cost + ' 🪙)';
    if (tool === 'arar') return 'Clique para arar (' + PLOW + ' 🪙)';
    return '';
  }

  /* ================== ao abrir: tempo passado, bônus diário ================== */
  (function welcome() {
    var now = Date.now(), away = now - (S.seen || now); rollEvents(now);
    var ready = 0, thirsty = 0, wither = 0, hungry = 0, prod = 0;
    for (var k in S.plots) { var p = S.plots[k]; if (!p.crop) continue; if (withered(p, now)) wither++; else if (stage(p, now) === 3) ready++; else if (needsWater(p, now)) thirsty++; }
    S.animals.forEach(function (a) { var st = animalState(a, now); if (st === 'fome') hungry++; if (st === 'pronto') prod++; });
    var msg = [];
    if (away > 10 * MIN) { if (ready) msg.push('✨ ' + ready + ' planta(s) pronta(s)'); if (thirsty) msg.push('💧 ' + thirsty + ' com sede'); if (wither) msg.push('🥀 ' + wither + ' murcharam'); if (prod) msg.push('🥚 ' + prod + ' produto(s) dos animais'); if (hungry) msg.push('🌾 ' + hungry + ' animal(is) com fome'); }
    var day = new Date().toDateString(); if (S.daily.day !== day) { var y = new Date(Date.now() - 864e5).toDateString(); S.daily.streak = S.daily.day === y ? Math.min(7, S.daily.streak + 1) : 1; S.daily.day = day; var bonus = 20 * S.daily.streak; S.coins += bonus; msg.unshift('🎁 Bônus do dia ' + S.daily.streak + ': +' + bonus + ' 🪙'); }
    if (!S.welcomed) { S.welcomed = 1; msg = ['🌱 Bem-vindo à sua fazenda! Plante rabanetes nos canteiros e regue a cada fase. O ❓ mostra as regras.']; }
    if (msg.length) setTimeout(function () { toast(msg.join('<br>'), 5000); }, 500);
    hud(); save();
  })();
  setInterval(function () { rollEvents(Date.now()); }, 30000);
  requestAnimationFrame(frame);


  /* ================== quem é você + lista de amigos ==================
     Cada fazenda tem um id aleatório e um par de chaves criado neste navegador.
     A fazenda é publicada (só para olhar) nos mesmos servidores MQTT públicos que as salas dos jogos usam,
     com a mensagem "retida": quem abre a lista recebe a última versão de cada fazenda.
     A assinatura garante que só quem tem a chave consegue atualizar a fazenda daquele id. */
  var FTOPIC = 'jogosbr/v1/fazenda/', FBROKERS = window.__fzBrokers || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  var farms = {}, nets = [], pubT = null, TRUST_KEY = 'fazendinha.chaves', trust = {};
  try { trust = JSON.parse(localStorage.getItem(TRUST_KEY) || '{}') || {}; } catch (e) {}
  var SUBTLE = window.crypto && crypto.subtle, enc = new TextEncoder();
  function rid(n) { var a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); for (var k = 0; k < n; k++) s += 'abcdefghijkmnpqrstuvwxyz23456789'[a[k] % 32]; return s; }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var k = 0; k < a.length; k++) s += String.fromCharCode(a[k]); return btoa(s); }
  function unb64(s) { var r = atob(s), a = new Uint8Array(r.length); for (var k = 0; k < r.length; k++) a[k] = r.charCodeAt(k); return a; }
  function ensureMe() {
    if (!S.me) S.me = { id: rid(10), name: '' };
    if (S.me.priv || !SUBTLE) return Promise.resolve();
    return SUBTLE.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']).then(function (kp) {
      return Promise.all([SUBTLE.exportKey('jwk', kp.privateKey), SUBTLE.exportKey('jwk', kp.publicKey)]); }).then(function (k) {
      S.me.priv = k[0]; S.me.pub = { kty: k[1].kty, crv: k[1].crv, x: k[1].x, y: k[1].y }; saveNow(); }).catch(function () {});
  }
  function mqttConnect(url, onReady, onMsg, onEnd) {
    var ws, buf = new Uint8Array(0), ok = false, ping = null, ended = false, pid = 1, dec = new TextDecoder();
    function vlen(n) { var o = []; do { var b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; o.push(b); } while (n > 0); return o; }
    function str(s) { var b = enc.encode(s), o = [b.length >> 8, b.length & 255]; for (var k = 0; k < b.length; k++) o.push(b[k]); return o; }
    function pkt(first, body) { if (ws && ws.readyState === 1) { var h = [first].concat(vlen(body.length)), out = new Uint8Array(h.length + body.length); out.set(h); out.set(body, h.length); ws.send(out); } }
    function end() { if (ended) return; ended = true; api.ok = false; clearInterval(ping); try { ws.close(); } catch (e) {} onEnd(ok); }
    var api = {
      sub: function (t) { pkt(0x82, [pid >> 8, pid & 255].concat(str(t), [0])); pid = pid % 60000 + 1; },
      pubR: function (t, s) { var p = str(t), b = enc.encode(s), out = new Uint8Array(p.length + b.length); out.set(p); out.set(b, p.length); pkt(0x31, out); },
      clearR: function (t) { pkt(0x31, str(t)); },
      close: function () { ended = true; api.ok = false; clearInterval(ping); try { ws.close(); } catch (e) {} }
    };
    try { ws = new WebSocket(url, ['mqtt']); } catch (e) { setTimeout(function () { onEnd(false); }, 0); return api; }
    ws.binaryType = 'arraybuffer';
    var to = setTimeout(function () { if (!ok) end(); }, 8000);
    ws.onopen = function () { pkt(0x10, str('MQTT').concat([4, 2, 0, 60], str('fz' + Math.random().toString(36).slice(2, 14)))); };
    ws.onmessage = function (e) {
      var d = new Uint8Array(e.data), nb = new Uint8Array(buf.length + d.length); nb.set(buf); nb.set(d, buf.length); buf = nb;
      while (buf.length >= 2) {
        var mul = 1, val = 0, k = 1, b;
        do { if (k >= buf.length) return; b = buf[k++]; val += (b & 127) * mul; mul *= 128; } while (b & 128);
        if (buf.length < k + val) return;
        var first = buf[0], body = buf.slice(k, k + val); buf = buf.slice(k + val);
        var type = first >> 4;
        if (type === 2) { if (body[1] === 0) { ok = true; api.ok = true; clearTimeout(to); ping = setInterval(function () { try { ws.send(new Uint8Array([0xC0, 0])); } catch (x) {} }, 25000); onReady(api); } else end(); }
        else if (type === 3) { var tl = (body[0] << 8) | body[1], q = (first >> 1) & 3, off = 2 + tl + (q ? 2 : 0); try { onMsg(dec.decode(body.subarray(2, 2 + tl)), dec.decode(body.subarray(off))); } catch (x) {} }
      }
    };
    ws.onerror = end; ws.onclose = end;
    return api;
  }
  function netStart() {
    FBROKERS.forEach(function (url, bi) {
      (function go(wait) {
        var n = nets[bi] = { ok: false };
        n.mq = mqttConnect(url, function (api) { n.ok = true; api.sub(FTOPIC + '+'); pubSoon(1); drawFriends(); },
          function (topic, raw) { onFarm(topic.slice(FTOPIC.length), raw); },
          function () { n.ok = false; drawFriends(); setTimeout(function () { go(Math.min(60000, wait * 2)); }, wait); });
      })(5000);
    });
  }
  function onFarm(id, raw) {
    if (!raw) { delete farms[id]; drawFriends(); return; }
    var m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || m.id !== id || typeof m.data !== 'string') return;
    var d; try { d = JSON.parse(m.data); } catch (e) { return; }
    if (farms[id] && farms[id].at >= d.at) return;
    var f = { id: id, name: String(d.name || '?').slice(0, 20), at: +d.at || 0, lvl: +d.lvl || 1, coins: +d.coins || 0, farm: d.farm, ok: null };
    var keyId = m.pub ? m.pub.x + '.' + m.pub.y : '';
    if (!m.pub || !m.sig || !SUBTLE) { f.ok = false; farms[id] = f; drawFriends(); return; }
    SUBTLE.importKey('jwk', m.pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
      .then(function (k) { return SUBTLE.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, unb64(m.sig), enc.encode(m.data)); })
      .then(function (good) {
        if (!good) return;                               /* assinatura falsa: ignora */
        var my = (MINE || S).me;
        if (my && my.pub && id === my.id && keyId !== my.pub.x + '.' + my.pub.y) { pubSoon(1); return; }   /* alguém tentou usar o meu código: publico de novo por cima */
        if (!trust[id]) { trust[id] = keyId; try { localStorage.setItem(TRUST_KEY, JSON.stringify(trust)); } catch (e) {} }
        if (trust[id] !== keyId) return;                 /* chave diferente da que já conhecíamos: é outra pessoa usando o mesmo código */
        f.ok = true;
        if (farms[id] && farms[id].at >= f.at) return; farms[id] = f; drawFriends();
      }, function () {});
  }
  function pubSoon(now) { if (SPEED > 1 || visiting) return; clearTimeout(pubT); pubT = setTimeout(publish, now ? 300 : 8000); }
  function publish() {
    if (visiting || !S.me || !S.me.name) return;
    var plots = {}; for (var k in S.plots) { var p = S.plots[k]; plots[k] = p.crop ? { crop: p.crop, g: p.g, w: p.w, ripe: p.ripe || 0, weed: p.weed || 0, bug: p.bug || 0 } : { crop: null }; }
    var data = JSON.stringify({ name: S.me.name, at: Date.now(), lvl: S.lvl, coins: S.coins, farm: { lots: S.lots, plots: plots, objs: S.objs, animals: S.animals.map(function (a) { return { id: a.id, t: a.t, home: a.home, fed: a.fed }; }), wildGone: S.wildGone } });
    var send = function (sig) { var msg = JSON.stringify({ v: 1, id: S.me.id, pub: S.me.pub || null, sig: sig || null, data: data }); nets.forEach(function (n) { if (n.ok) n.mq.pubR(FTOPIC + S.me.id, msg); }); onFarm(S.me.id, msg); };
    if (!SUBTLE || !S.me.priv) return send(null);
    SUBTLE.importKey('jwk', S.me.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
      .then(function (k) { return SUBTLE.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(data)); })
      .then(function (s) { send(b64(s)); }, function () { send(null); });
  }
  function ago(t) { var m = Math.floor((Date.now() - t) / 60000); if (m < 2) return 'agora'; if (m < 60) return 'há ' + m + ' min'; var h = Math.floor(m / 60); if (h < 48) return 'há ' + h + ' h'; return 'há ' + Math.floor(h / 24) + ' dias'; }
  function drawFriends() {
    var el = $('friendsBody'); if (!el || !$('mFriends').classList.contains('open')) return;
    var on = nets.some(function (n) { return n.ok; }), list = Object.keys(farms).map(function (k) { return farms[k]; }).sort(function (a, b) { return b.at - a.at; });
    var h = '<p class="mut">' + (on ? '🟢 Conectado. Todo mundo que abre a Fazendinha aparece aqui.' : '⏳ Conectando à lista…') + '</p>';
    if (!list.length) h += '<p class="mut">' + (on ? 'Ainda não chegou nenhuma fazenda.' : '') + '</p>';
    h += '<table class="inv">' + list.map(function (f) {
      var me = S.me && f.id === S.me.id || MINE && MINE.me && f.id === MINE.me.id, lots = (f.farm && f.farm.lots || []).filter(Boolean).length;
      return '<tr><td><b>' + esc(f.name) + '</b>' + (me ? ' <span class="mut">(você)</span>' : '') + (f.ok === false ? ' <span title="Não deu para confirmar que é a mesma pessoa de antes">⚠️</span>' : '') + '<br><span class="mut">Nível ' + f.lvl + ' · ' + lots + ' lotes · ' + (f.farm && f.farm.animals ? f.farm.animals.length : 0) + ' animais · ' + ago(f.at) + '</span></td><td>' + (me ? '' : '<button data-visit="' + esc(f.id) + '">👀 Visitar</button>') + '</td></tr>';
    }).join('') + '</table>';
    h += '<h3>Você</h3><div class="row"><span>Aparece como <b>' + esc((MINE || S).me && (MINE || S).me.name || '—') + '</b></span><button id="fzRename">✏️ Trocar nome</button><button id="fzHide">🙈 Sair da lista</button></div>' +
      '<p class="mut">Seu código de jogador: ' + esc((MINE || S).me ? (MINE || S).me.id : '') + '. Ele fica guardado neste navegador. Para usar a mesma fazenda em outro computador, use o 💾 Backup.</p>';
    el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('[data-visit]'), function (b) { b.onclick = function () { visit(b.getAttribute('data-visit')); }; });
    $('fzRename').onclick = function () { if (visiting) goHome(); askName(); };
    $('fzHide').onclick = function () { if (visiting) goHome(); if (!ask('Tirar sua fazenda da lista? Ela continua salva aqui; para voltar, é só trocar o nome.')) return; nets.forEach(function (n) { if (n.ok) n.mq.clearR(FTOPIC + S.me.id); }); delete farms[S.me.id]; S.me.name = ''; saveNow(); drawFriends(); toast('Você saiu da lista'); };
  }
  function visit(id) {
    var f = farms[id]; if (!f || !f.farm) return;
    if (!MINE) MINE = S;
    var d = f.farm; visiting = f;
    S = { v: 1, coins: f.coins, xp: 0, lvl: f.lvl, lots: d.lots || [], plots: d.plots || {}, objs: d.objs || [], animals: d.animals || [], inv: {}, wildGone: d.wildGone || {}, daily: {}, nid: 0 };
    live = {}; stopPlacing(); closeAll(); $('visitbar').classList.add('on'); $('visitName').textContent = f.name; $('bar').style.display = 'none'; hud(); center();
    toast('👀 Visitando a fazenda de ' + esc(f.name));
  }
  function goHome() { if (!MINE) return; S = MINE; MINE = null; visiting = null; live = {}; $('visitbar').classList.remove('on'); $('bar').style.display = ''; hud(); center(); }
  $('visitHome').onclick = goHome;
  $('bFriends').onclick = function () { $('mFriends').classList.add('open'); drawFriends(); };
  function askName() {
    var m = /[#&]nome=([^&]+)/.exec(location.hash), sug = (S.me && S.me.name) || (m ? decodeURIComponent(m[1]) : '');
    $('nameIn').value = sug.slice(0, 20); $('mName').classList.add('open'); setTimeout(function () { $('nameIn').focus(); }, 50);
  }
  $('nameGo').onclick = function () { var v = $('nameIn').value.replace(/[<>]/g, '').trim().slice(0, 20); if (!v) { toast('Escreva um nome'); return; } S.me.name = v; saveNow(); $('mName').classList.remove('open'); toast('Pronto, ' + esc(v) + '! Sua fazenda está na lista 👥'); pubSoon(1); drawFriends(); };
  $('nameIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('nameGo').click(); });
  ensureMe().then(function () { if (!S.me.name && SPEED === 1) askName(); });
  if (SPEED === 1 || window.__fzBrokers) netStart();
  setInterval(function () { if (!visiting) pubSoon(); }, 5 * 60000);

  /* ================== teste de salvamento na nuvem (Firebase do FubasCord) ================== */
  var FB = { apiKey: 'AIzaSyD5D9dBV50PY1OJsDtZmufIVbfOyI1Hf7o', projectId: 'fubascord', appId: 'fubascord-prod-v1' };
  var stepsEl = $('cloudSteps'), endEl = $('cloudEnd');
  function step(txt) { var li = document.createElement('li'); li.innerHTML = '⏳ ' + txt; stepsEl.appendChild(li); return function (ok, extra) { li.innerHTML = (ok ? '<span class="ok">✓</span> ' : '<span class="bad">✗</span> ') + txt + (extra ? ' <small>(' + extra + ')</small>' : ''); }; }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('sem resposta em ' + ms / 1000 + ' s')); }, ms); })]); }
  function jfetch(url, opt) { return withTimeout(fetch(url, opt).then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) throw new Error(j && j.error && (j.error.message || j.error.status) || ('HTTP ' + r.status)); return j; }); }), 15000); }
  $('cloudRun').onclick = function () {
    var btn = this; btn.disabled = true; stepsEl.innerHTML = ''; endEl.innerHTML = '';
    var base = 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/artifacts/' + FB.appId + '/public/data/fazendinha_teste';
    var id = 'teste-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), token = null, t0 = 0, s1 = step('Entrar como visitante anônimo');
    jfetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) })
      .then(function (j) { token = j.idToken; s1(true); var s2 = step('Gravar um documento de teste'); t0 = performance.now();
        return jfetch(base + '?documentId=' + id, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ fields: { tipo: { stringValue: 'teste da fazendinha' }, quando: { timestampValue: new Date().toISOString() }, canteiros: { integerValue: '24' } } }) }).then(function () { s2(true, Math.round(performance.now() - t0) + ' ms'); }, function (e) { s2(false, e.message); throw e; }); })
      .then(function () { var s3 = step('Ler de volta'); t0 = performance.now(); return jfetch(base + '/' + id, { headers: { Authorization: 'Bearer ' + token } }).then(function (j) { var ok = j && j.fields && j.fields.canteiros && j.fields.canteiros.integerValue === '24'; s3(ok, Math.round(performance.now() - t0) + ' ms'); if (!ok) throw new Error('conteúdo diferente'); }, function (e) { s3(false, e.message); throw e; }); })
      .then(function () { var s4 = step('Apagar o documento de teste'); return jfetch(base + '/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }).then(function () { s4(true); }, function (e) { s4(false, e.message); throw e; }); })
      .then(function () { endEl.innerHTML = '<p class="ok">Funcionou! A fazendinha pode salvar no Firebase do FubasCord.</p>'; },
        function (e) { if (!token) s1(false, e.message); var m = String(e.message || e), why = /PERMISSION|permission/.test(m) ? 'As regras do banco não deixaram gravar nesta pasta.' : /referer|API key|API_KEY/i.test(m) ? 'A chave do Firebase está restrita a outros sites.' : /ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(m) ? 'A entrada anônima está desligada no projeto.' : /Failed to fetch|sem resposta/.test(m) ? 'A rede bloqueou a conexão com o Google.' : 'Erro: ' + m; endEl.innerHTML = '<p class="bad">Não deu certo.</p><p>' + why + '</p><p class="mut">Me mande um print desta janela.</p>'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Testar de novo'; });
  };
  if (window.__fzTest) window.__fz = { S: function () { return S; }, tap: tap, stage: stage, needsWater: needsWater, growth: growth, withered: withered, CROPS: CROPS, rollEvents: rollEvents, feed: feedOrCollect, setTool: function (t, s) { tool = t; if (s) seedSel = s; buildBar(); }, place: function (t, x, y) { var c = (BUILD[t] || DECO[t]).cost; startPlacing(t, c); tap(x, y); stopPlacing(); }, buyAnimal: function (t) { var A = ANIMALS[t], h = S.objs.filter(function (o) { return o.t === A.home; })[0]; if (!h || !pay(A.cost)) return false; S.animals.push({ id: S.nid++, t: t, home: h.id, fed: 0 }); return true; }, sellAll: function () { Object.keys(S.inv).forEach(function (k) { sell(k, S.inv[k], true); }); }, HOUR: HOUR, cam: cam, iso: iso, lotPrice: lotPrice, save: saveNow, farms: farms, visit: visit, goHome: goHome, publish: publish, isVisiting: function () { return !!visiting; } };
})();
