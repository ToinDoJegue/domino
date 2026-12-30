/* Fazendinha — jogo de fazenda aconchegante (arte desenhada no código) */
(function () {
  'use strict';
  /* ================== constantes do jogo ================== */
  var MIN = 60000, HOUR = 60 * MIN;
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
    vaca: { n: 'Vaca', lv: 5, cost: 700, home: 'curral', prod: 'leite', t: 6 * HOUR, feed: 20, xp: 18 },
    rena: { n: 'Rena', lv: 4, cost: 1500, home: 'curral', prod: 'sino', t: 12 * HOUR, feed: 25, xp: 30, season: 'natal' }
  };
  var PRODUCTS = { maca: { n: 'Maçã', e: '🍎', sell: 6 }, sino: { n: 'Sininho dourado', e: '🔔', sell: 260 }, ovo: { n: 'Ovo', e: '🥚', sell: 25 }, trufa: { n: 'Trufa', e: '🍄', sell: 120 }, la: { n: 'Lã', e: '🧶', sell: 90 }, leite: { n: 'Leite', e: '🥛', sell: 110 } };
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
    lampiao: { n: 'Lampião', lv: 3, cost: 70, w: 1, h: 1 }, caixa: { n: 'Caixa de mel', lv: 4, cost: 120, w: 1, h: 1 },
    /* temporada de Natal: à venda só na temporada; quem comprou fica com eles para sempre */
    bengala: { n: 'Bengala doce', lv: 1, cost: 30, w: 1, h: 1, season: 'natal' }, cerca_luz: { n: 'Cerca com pisca-pisca', lv: 1, cost: 25, w: 1, h: 1, season: 'natal' },
    presentes: { n: 'Pilha de presentes', lv: 1, cost: 90, w: 1, h: 1, season: 'natal' }, lampiao_natal: { n: 'Lampião natalino', lv: 1, cost: 130, w: 1, h: 1, season: 'natal' },
    boneco: { n: 'Boneco de neve', lv: 1, cost: 160, w: 1, h: 1, season: 'natal' }, arvore_natal: { n: 'Árvore de Natal', lv: 2, cost: 600, w: 1, h: 1, season: 'natal' },
    treno: { n: 'Trenó do Papai Noel', lv: 3, cost: 1200, w: 2, h: 1, season: 'natal' }
  };
  var XMAS = {
    casa_guirlanda: { n: 'Guirlanda na porta', cost: 80, g: 'casa', d: 'Guirlanda com laço vermelho na porta da sua casa' },
    neve_telhado: { n: 'Neve nos telhados', cost: 220, g: 'casa', d: 'Casa, celeiro e casinha com neve e pingentes de gelo' },
    pisca_casa: { n: 'Pisca-pisca na casa', cost: 350, g: 'casa', d: 'Luzinhas coloridas piscando no telhado da casa' },
    pisca_celeiro: { n: 'Pisca-pisca no celeiro', cost: 300, g: 'casa', d: 'Luzinhas coloridas no telhado do celeiro' },
    sininhos: { n: 'Coleiras de sininho', cost: 150, g: 'bichos', d: 'Todos os animais ganham um sininho dourado' },
    cachecois: { n: 'Cachecóis listrados', cost: 220, g: 'bichos', d: 'Cachecol vermelho e branco em todos os animais' },
    gorros: { n: 'Gorros de Papai Noel', cost: 320, g: 'bichos', d: 'Todos os animais com gorrinho de Natal' },
    nariz: { n: 'Nariz brilhante', cost: 180, g: 'bichos', d: 'As renas ganham um nariz vermelho que brilha' },
    neve: { n: 'Neve caindo', cost: 900, g: 'efeito', d: 'Flocos de neve caindo sobre toda a fazenda' }
  };
  /* ================== relógio confiável ==================
     A hora vem do servidor da própria página (cabeçalho Date) somada ao tempo decorrido aqui dentro,
     para o relógio do aparelho não apressar a fazenda. Sem sincronizar, o tempo só anda a partir do
     último horário conhecido, pelo tempo que a página ficou aberta. */
  var RELOGIO_KEY = 'fazendinha.relogio';
  function relogioGuardado() { try { var v = +localStorage.getItem(RELOGIO_KEY); return isFinite(v) && v > 0 ? v : 0; } catch (e) { return 0; } }
  var relogio = { t: relogioGuardado() || Date.now(), p: performance.now(), ok: false }, sincP = null, aoSincronizar = [];
  function agora() { return Math.round(relogio.t + Math.max(0, performance.now() - relogio.p)); }
  function guardarRelogio() { try { localStorage.setItem(RELOGIO_KEY, String(agora())); } catch (e) {} }
  function sincronizar() {
    if (sincP) return sincP;
    var p0 = performance.now(), ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 10000);
    sincP = fetch(location.pathname + '?hora=' + Math.random().toString(36).slice(2), { method: 'HEAD', cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function (r) {
      var d = Date.parse(r.headers.get('Date') || ''), p1 = performance.now(); if (!isFinite(d)) throw new Error('sem hora');
      var t = d + (p1 - p0) / 2;
      if (!relogio.ok || Math.abs(t - agora()) > 2000) { relogio = { t: t, p: p1, ok: true }; guardarRelogio(); aoSincronizar.forEach(function (fn) { try { fn(); } catch (e) {} }); }
    }).catch(function () { setTimeout(sincronizar, 30000); }).then(function () { clearTimeout(to); sincP = null; });
    return sincP;
  }

  /* temporadas: repetem todo ano (mês, dia) */
  var SEASONS = { natal: { n: 'Natal', e: '🎄', ini: [12, 1], fim: [1, 6], ate: '6 de janeiro' } };
  /* o "dia" do jogo é sempre o de UTC-3: trocar o fuso do aparelho não rende outro dia */
  var DSEM = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function doisD(n) { return ('0' + n).slice(-2); }
  function diaJogo(t) { return new Date((t == null ? agora() : t) - 3 * 3600000); }
  function diaTexto(t) { var d = diaJogo(t); return DSEM[d.getUTCDay()] + ' ' + DMES[d.getUTCMonth()] + ' ' + doisD(d.getUTCDate()) + ' ' + d.getUTCFullYear(); }   /* mesmo formato já salvo */
  function diaNum(s) { var m = /^\w{3} (\w{3}) (\d\d) (\d{4})$/.exec(s || ''); return m ? +m[3] * 10000 + (DMES.indexOf(m[1]) + 1) * 100 + +m[2] : 0; }
  function seasonActive(k) { var s = SEASONS[k]; if (!s) return true; var d = diaJogo(), v = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(), a = s.ini[0] * 100 + s.ini[1], b = s.fim[0] * 100 + s.fim[1]; return a <= b ? v >= a && v <= b : v >= a || v <= b; }
  var PLOW = 5, START_LOTS = [6, 7, 11, 12];
  function lvlNeed(l) { return 40 + (l - 1) * 70; }

  /* ================== estado salvo ================== */
  var visiting = null, MINE = null;
  var KEY = 'fazendinha.v1', S = null;
  function lotIdx(x, y) { return Math.floor(y / LOT) * LN + Math.floor(x / LOT); }
  function fresh() {
    var s = { v: 1, coins: 120, xp: 0, lvl: 1, lots: [], plots: {}, objs: [], animals: [], inv: {}, seen: agora(), daily: { day: '', streak: 0 }, nid: 1, nextLot: 0, wildGone: {} };
    for (var i = 0; i < LN * LN; i++) s.lots.push(false);
    START_LOTS.forEach(function (i) { s.lots[i] = true; });
    s.objs.push({ id: s.nid++, t: 'casa', x: 4, y: 4, fixed: 1 }, { id: s.nid++, t: 'celeiro', x: 10, y: 4, fixed: 1 });
    [[4, 11], [4, 7]].forEach(function (p) { s.objs.push({ id: s.nid++, t: 'arvore', x: p[0], y: p[1], ini: 1 }); });
    s.objs.push({ id: s.nid++, t: 'flores', x: 7, y: 4, ini: 1 }, { id: s.nid++, t: 'flores', x: 8, y: 4, ini: 1 });
    for (var y = 9; y <= 10; y++) for (var x = 7; x <= 10; x++) s.plots[y * N + x] = { crop: null };
    return s;
  }

  /* ---------- lacre do save: embaralha e confere uma assinatura; editar à mão quebra o lacre ---------- */
  var PEP = 'fz~lacre~2026~', TAMPER = false;
  function h53(str, seed) { var h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); }
  function sealOf(js) { return h53(PEP + js, 7).toString(36) + '-' + h53(js + PEP + js.length, 1337).toString(36); }
  function scramble(b) { var s = (0x9E3779B9 ^ b.length) >>> 0, out = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; out[i] = b[i] ^ (s & 255); } return out; }
  function bytesB64(b) { var s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
  function b64Bytes(t) { var r = atob(t), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function packSave(obj) { var js = JSON.stringify(obj); return 'FZ2:' + bytesB64(scramble(new TextEncoder().encode(js))) + '.' + sealOf(js); }
  function unpackSave(str) { var m = /^FZ2:([A-Za-z0-9+/=]+)\.([a-z0-9-]+)$/.exec(String(str || '').replace(/\s+/g, '')); if (!m) return null;
    var js = new TextDecoder().decode(scramble(b64Bytes(m[1]))), j = JSON.parse(js); return { j: j, ok: sealOf(js) === m[2] }; }
  /* contabilidade das moedas: de onde veio cada moeda (para a auditoria do admin) */
  function stats() { if (!S.stats) S.stats = { base: S.coins || 0, earned: 0, spent: 0, bonus: 0, admin: 0, since: agora() }; return S.stats; }

  /* livro de registros: de onde veio cada coisa (itens, lotes, animais, enfeites, experiência, colheita) */
  var NIVEL_SEM_LIVRO = 10;   /* save sem registro de experiência não passa disto (todo o conteúdo abre no nível 7) */
  function cumXp(l) { var s = 0; for (var i = 1; i < l; i++) s += lvlNeed(i); return s; }
  function ledger() {
    var st = stats(); if (st.L) return st.L;
    var acq = {}, ani = {}, inv = 0;
    Object.keys(S.bag || {}).forEach(function (k) { acq[k] = (acq[k] || 0) + S.bag[k]; });
    (S.objs || []).forEach(function (o) { if (!o.fixed && !o.ini && (BUILD[o.t] || DECO[o.t])) acq[o.t] = (acq[o.t] || 0) + 1; });
    (S.animals || []).forEach(function (a) { ani[a.t] = (ani[a.t] || 0) + 1; });
    Object.keys(S.inv || {}).forEach(function (k) { inv += S.inv[k]; });
    st.L = { acq: acq, ani: ani, lots: Math.max(0, (S.lots || []).filter(Boolean).length - 4), xm: Object.assign({}, (S.xmas && S.xmas.owned) || {}), xpTot: cumXp(S.lvl || 1) + (S.xp || 0), xp0: cumXp(S.lvl || 1) + (S.xp || 0), harv: inv, sold: 0, src: { venda: 0, animal: 0, outro: Math.max(0, st.earned || 0) }, since: agora() };
    return st.L;
  }
  function expectedCoins(st) { return st.base + st.earned + st.bonus + st.admin + (st.help || 0) - st.spent; }
  function markTamper(j, why) { if (!j.flags) j.flags = {}; j.flags[why] = agora(); var st = j.stats; if (st && why === 'lacre') { var e = Math.max(0, expectedCoins(st)); if (j.coins > e) j.coins = e; } }
  function load() {
    var raw = ''; try { raw = localStorage.getItem(KEY) || ''; } catch (e) { return null; }
    if (!raw) return null;
    var estragado = function () { try { localStorage.setItem(KEY + '.estragado', raw); } catch (e) {} TAMPER = 'quebrado'; return null; };
    try {
      if (raw.slice(0, 4) === 'FZ2:') { var u = unpackSave(raw); if (!u || !validarSave(u.j)) return estragado(); if (!u.ok) { TAMPER = true; markTamper(u.j, 'lacre'); } return u.j; }
      var j = JSON.parse(raw);   /* save de antes do lacre: só vale sem contabilidade, com limites */
      if (!j || j.stats !== undefined || !validarSave(j, { semlacre: true })) return estragado();
      return j;
    } catch (e) { return estragado(); }
  }

  /* ================== conferência do save ==================
     Passa em tudo o que entra (navegador, backup, nuvem, foto do dia). Tipos e limites são sempre
     corrigidos; o que só parece estranho é anotado em S.flags para o admin olhar, sem tirar nada. */
  var FLAGS = ['lacre', 'semlacre', 'valores', 'moedas', 'celeiro', 'itens', 'lotes', 'animais', 'capacidade', 'nivel', 'semconta', 'relogio'], FIXOS = { casa: 1, celeiro: 1, casinha: 1 };
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ehObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function obj(v) { return ehObj(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function texto(v, n) { return typeof v === 'string' ? v.replace(/[<>\u0000-\u001f]/g, '').slice(0, n) : ''; }
  function num(v, min, max, d) { return typeof v === 'number' && isFinite(v) ? Math.max(min, Math.min(max, v)) : d; }
  function inteiro(v, min, max, d) { return Math.floor(num(v, min, max, d)); }
  function idJogador(v) { return typeof v === 'string' && /^[a-z0-9]{4,24}$/.test(v); }
  function tipoConhecido(t) { return typeof t === 'string' && (has(BUILD, t) || has(DECO, t) || has(FIXOS, t)); }
  function itemConhecido(k) { return has(BUILD, k) || has(DECO, k); }
  function bemConhecido(k) { return has(CROPS, k) || has(PRODUCTS, k); }
  function contagem(v, vale, max, ruim) { var out = {}, src = obj(v); Object.keys(src).forEach(function (k) { if (!vale(k)) { ruim(); return; } var n = inteiro(src[k], 0, max, 0); if (n !== src[k]) ruim(); if (n) out[k] = n; }); return out; }
  function marcas(v, vale) { var out = {}, src = obj(v); Object.keys(src).forEach(function (k) { if (vale(k) && src[k]) out[k] = 1; }); return out; }
  function temTamanho(o) { var d = def(o.t); return o.x >= 0 && o.y >= 0 && o.x + d.w <= N && o.y + d.h <= N && o.x === Math.floor(o.x) && o.y === Math.floor(o.y); }
  function contadorDia(v) { if (!ehObj(v)) return undefined; var per = {}; Object.keys(obj(v.per)).forEach(function (k) { if (idJogador(k)) per[k] = inteiro(v.per[k], 0, 1000, 0); }); return { day: diaNum(v.day) ? v.day : '', n: inteiro(v.n, 0, 1000, 0), per: per }; }
  function validarSave(j, op) {
    if (!ehObj(j) || j.v !== 1) return null;
    op = op || {};
    var achados = {}, ruim = function (w) { achados[w || 'valores'] = 1; }, valor = function () { ruim('valores'); };
    var conf = function (v, min, max, d, w) { var n = inteiro(v, min, max, d); if (v !== undefined && v !== null && n !== v) ruim(w); return n; };
    var tempo = function (v, d) { return num(v, 0, 1e14, d); };
    var k, temStats = ehObj(j.stats);

    j.coins = conf(j.coins, 0, 1e9, 0); j.lvl = conf(j.lvl, 1, 999, 1); j.xp = conf(j.xp, 0, 1e9, 0);
    if (j.helpXp !== undefined) j.helpXp = conf(j.helpXp, 0, 2000, 0);
    var teto = lvlNeed(j.lvl) - 1 + (j.helpXp || 0); if (j.xp > teto) { j.xp = teto; ruim('nivel'); }

    var lots = []; for (k = 0; k < LN * LN; k++) lots.push(!!arr(j.lots)[k] || START_LOTS.indexOf(k) >= 0); j.lots = lots;
    var nLotes = lots.filter(Boolean).length;
    j.nextLot = Math.max(conf(j.nextLot, 0, LN * LN, 0), nLotes - START_LOTS.length);

    var plots = {};
    Object.keys(obj(j.plots)).forEach(function (key) {
      var i = +key, p = j.plots[key]; if (!(i >= 0 && i < N * N && String(Math.floor(i)) === key) || !ehObj(p)) return valor();
      if (!lots[lotIdx(i % N, Math.floor(i / N))]) ruim('lotes');
      if (!p.crop) { p.crop = null; plots[key] = p; return; }   /* canteiro vazio: o resto é ignorado até plantar */
      if (!has(CROPS, p.crop)) { valor(); plots[key] = { crop: null }; return; }
      p.g = num(p.g, 0, CROPS[p.crop].t, 0); p.w = tempo(p.w, 0); p.ripe = tempo(p.ripe, 0); p.weed = p.weed ? 1 : 0; p.bug = p.bug ? 1 : 0; if (p.pop !== undefined) p.pop = num(p.pop, 0, 1e14, 0);
      plots[key] = p;
    });
    j.plots = plots;

    j.bag = contagem(j.bag, itemConhecido, 9999, valor);
    j.inv = contagem(j.inv, bemConhecido, 1e6, valor);

    var objs = [], ids = {}, fixos = {}, iniciais = {}, maior = 0, soltos = [], frSoltas = [];
    arr(j.objs).slice(0, 420).forEach(function (o) {
      if (!ehObj(o) || !tipoConhecido(o.t)) return valor();
      if (has(FIXOS, o.t)) { if (fixos[o.t]) return valor(); fixos[o.t] = 1; o.fixed = 1; } else if (o.fixed) { delete o.fixed; valor(); }
      if (!temTamanho(o)) { valor(); if (has(FIXOS, o.t)) return; soltos.push(o.t); if (o.t === 'arvore') frSoltas.push(o.fr); return; }   /* fora do mapa: volta para o inventário */
      if (o.ini) { iniciais[o.t] = (iniciais[o.t] || 0) + 1; if ((o.t !== 'arvore' && o.t !== 'flores') || iniciais[o.t] > 2) { delete o.ini; valor(); } else o.ini = 1; }
      if (o.b !== undefined) o.b = o.b ? 1 : 0; if (o.fr !== undefined && o.fr !== null) o.fr = tempo(o.fr, 0);
      if (!(o.id === inteiro(o.id, 1, 1e9, 0)) || ids[o.id]) { o.id = 0; valor(); } else { ids[o.id] = 1; maior = Math.max(maior, o.id); }
      objs.push(o);
    });
    soltos.forEach(function (t) { j.bag[t] = (j.bag[t] || 0) + 1; });
    [['casa', 4, 4], ['celeiro', 10, 4]].forEach(function (c) { if (!fixos[c[0]]) { valor(); objs.push({ id: 0, t: c[0], x: c[1], y: c[2], fixed: 1 }); } });

    var animais = [], aids = {}, ocup = {}, casas = {};
    objs.forEach(function (o) { if (!o.id) { o.id = ++maior; } if (BUILD[o.t] && has(BUILD, o.t) && BUILD[o.t].cap) casas[o.id] = o; });
    arr(j.animals).slice(0, 500).forEach(function (a) {
      if (!ehObj(a) || !has(ANIMALS, a.t)) return valor();
      var A = ANIMALS[a.t], cap = BUILD[A.home].cap, h = casas[a.home];
      if (!h || h.t !== A.home || (ocup[h.id] || 0) >= cap) {
        ruim('capacidade'); h = objs.filter(function (o) { return o.t === A.home && (ocup[o.id] || 0) < cap; })[0];
        if (!h) return; a.home = h.id;                                     /* sem vaga em nenhuma casa: não existe no jogo */
      }
      ocup[h.id] = (ocup[h.id] || 0) + 1; a.fed = tempo(a.fed, 0); if (a.l !== undefined) a.l = tempo(a.l, 0);
      if (!(a.id === inteiro(a.id, 1, 1e9, 0)) || aids[a.id] || ids[a.id]) { a.id = ++maior; valor(); } else maior = Math.max(maior, a.id);
      aids[a.id] = 1; animais.push(a);
    });
    j.objs = objs; j.animals = animais; j.nid = Math.max(inteiro(j.nid, 1, 1e9, 1), maior + 1);

    var x = obj(j.xmas), temX = function (k2) { return has(XMAS, k2); };
    j.xmas = { owned: marcas(x.owned, temX), on: marcas(x.on, temX) };

    var wg = {}; Object.keys(obj(j.wildGone)).forEach(function (k2) { if (/^\d{1,2},\d{1,2}$/.test(k2)) wg[k2] = 1; }); j.wildGone = wg;

    var dl = obj(j.daily); j.daily = { day: diaNum(dl.day) ? dl.day : '', streak: conf(dl.streak, 0, 7, 0) };
    ['instDay', 'helpDay', 'helpIn'].forEach(function (k2) { if (j[k2] !== undefined) { var c = contadorDia(j[k2]); if (c) j[k2] = c; else delete j[k2]; } });

    ['seen', 'mod', 'born', 'lastRoll', 'banAt'].forEach(function (k2) { if (j[k2] !== undefined) j[k2] = tempo(j[k2], 0); });
    var curtas = function (v, n) { return arr(v).filter(function (s) { return typeof s === 'string' && s.length <= 40; }).slice(-n); };
    if (j.grants !== undefined) j.grants = curtas(j.grants, 300);
    if (j.zer !== undefined) j.zer = curtas(j.zer, 300);
    if (j.helpsDone !== undefined) j.helpsDone = curtas(j.helpsDone, 200);
    if (j.cps !== undefined) j.cps = arr(j.cps).filter(function (d) { return /^\d{4}-\d\d-\d\d$/.test(d); }).slice(-7);
    if (j.cp !== undefined && !/^\d{4}-\d\d-\d\d$/.test(j.cp)) delete j.cp;
    if (j.gifts !== undefined) j.gifts = arr(j.gifts).filter(ehObj).slice(-60).map(function (g) { return { at: tempo(g.at, 0), items: arr(g.items).slice(0, 20).map(function (s) { return String(s).slice(0, 80); }), note: typeof g.note === 'string' ? g.note.slice(0, 80) : '' }; });

    if (j.me !== undefined) {
      var me = obj(j.me); if (!idJogador(me.id)) { if (me.id !== undefined) valor(); me = null; }
      if (me) { me.name = texto(me.name, 20); if (me.code !== undefined && !/^[A-Z0-9]{16}$/.test(me.code)) delete me.code; if (me.oculto) me.oculto = 1; else delete me.oculto; if (me.esc !== undefined) me.esc = String(me.esc).slice(0, 80); if (!ehObj(me.priv) || !ehObj(me.pub)) { delete me.priv; delete me.pub; } j.me = me; } else delete j.me;
    }
    if (j.pets !== undefined) { var pets = {}; ['cachorro', 'burro'].forEach(function (t) { var P = obj(j.pets)[t]; if (ehObj(P)) pets[t] = { n: texto(P.n, 16) }; }); j.pets = pets; }
    if (j.opts !== undefined) j.opts = { fh: obj(j.opts).fh !== false };
    if (j.care !== undefined) {
      var care = { pens: {}, pets: {} };
      ['pens', 'pets'].forEach(function (kind) { var src = obj(obj(j.care)[kind]); Object.keys(src).forEach(function (id) {
        var c = src[id]; if (!ehObj(c) || !(kind === 'pens' ? /^\d{1,9}$/.test(id) : id === 'cachorro' || id === 'burro')) return;
        care[kind][id] = { w: tempo(c.w, 0), f: tempo(c.f, 0), l: num(c.l, -1e14, 1e14, 0), dn: tempo(c.dn, 0), dirt: arr(c.dirt).filter(function (d) { return ehObj(d) && typeof d.id === 'string' && d.id.length <= 12 && isFinite(d.x) && isFinite(d.y); }).slice(0, 3) };
      }); });
      j.care = care;
    }
    if (j.ban !== undefined) { if (ehObj(j.ban)) j.ban = { at: tempo(j.ban.at, 0), motivo: texto(j.ban.motivo, 120), name: texto(j.ban.name, 20) }; else delete j.ban; }

    if (!temStats) {                       /* sem contabilidade: fazenda antiga, com teto */
      delete j.stats; if (j.coins > 3000) { j.coins = 3000; ruim('moedas'); }
      if (j.lvl > NIVEL_SEM_LIVRO) { j.lvl = NIVEL_SEM_LIVRO; j.xp = 0; ruim('nivel'); } ruim('semconta');
    } else {
      var st = j.stats; ['base', 'earned', 'spent', 'bonus'].forEach(function (k2) { st[k2] = conf(st[k2], 0, 1e12, 0); });
      st.admin = conf(st.admin, -1e12, 1e12, 0); if (st.help !== undefined) st.help = conf(st.help, 0, 1e12, 0); st.since = tempo(st.since, 0);
      var esperado = expectedCoins(st); if (j.coins > esperado + 5) { j.coins = Math.max(0, esperado); ruim('moedas'); }
      if (st.L !== undefined && !ehObj(st.L)) { delete st.L; valor(); }
      if (st.L) conferirLivro(j, st.L, ruim, valor);
      else { if (j.lvl > NIVEL_SEM_LIVRO) { j.lvl = NIVEL_SEM_LIVRO; j.xp = 0; ruim('nivel'); } ruim('semconta'); }
    }

    if (op.semlacre) {                     /* arquivo sem lacre não prova nada: limites apertados */
      if (j.lvl > 10) { j.lvl = 10; j.xp = 0; ruim('nivel'); }
      for (k in j.inv) if (j.inv[k] > 100) { j.inv[k] = 100; ruim('celeiro'); }
      for (k in j.bag) if (j.bag[k] > 10) { j.bag[k] = 10; ruim('itens'); }
      achados.semlacre = 1;
    }
    /* só depois de o inventário estar acertado; sem APPLE_T, que na carga ainda não tem valor */
    guardarFrutas(j, arr(j.frutas).concat(frSoltas).filter(function (fr) { return typeof fr === 'number' && fr >= 0 && fr <= 1e14; }));
    var fl = {}; FLAGS.forEach(function (k2) { var v = obj(j.flags)[k2]; if (v) fl[k2] = num(v, 0, 1e14, 1); });
    Object.keys(achados).forEach(function (w) { if (!fl[w]) fl[w] = agora(); });
    if (Object.keys(fl).length) j.flags = fl; else delete j.flags;
    return j;
  }
  /* coerência com o livro de registros. Sobra no celeiro e no inventário é retirada; o resto é só anotado. */
  function conferirLivro(j, L, ruim, valor) {
    var tem = function () { return true; }, k;
    L.acq = contagem(L.acq, itemConhecido, 1e9, valor); L.ani = contagem(L.ani, function (t) { return has(ANIMALS, t); }, 1e9, valor); L.xm = marcas(L.xm, tem);
    ['lots', 'harv', 'sold'].forEach(function (k2) { L[k2] = inteiro(L[k2], 0, 1e12, 0); });
    L.xpTot = num(L.xpTot, 0, 1e12, 0); L.xp0 = num(L.xp0, 0, 1e12, 0); L.since = num(L.since, 0, 1e14, 0);
    var src = obj(L.src); L.src = { venda: num(src.venda, 0, 1e12, 0), animal: num(src.animal, 0, 1e12, 0), outro: num(src.outro, 0, 1e12, 0) };
    var postos = {}; j.objs.forEach(function (o) { if (!o.fixed && !o.ini) postos[o.t] = (postos[o.t] || 0) + 1; });
    for (k in j.bag) { var sobra = j.bag[k] + (postos[k] || 0) - (L.acq[k] || 0); if (sobra > 0) { ruim('itens'); j.bag[k] -= Math.min(j.bag[k], sobra); if (!j.bag[k]) delete j.bag[k]; } }
    for (k in postos) if (postos[k] > (L.acq[k] || 0)) ruim('itens');
    var total = 0; for (k in j.inv) total += j.inv[k];
    var excesso = total - Math.max(0, L.harv - L.sold) - 2;
    if (excesso > 0) { ruim('celeiro'); Object.keys(j.inv).sort(function (a, b) { return j.inv[b] - j.inv[a]; }).forEach(function (k2) { var n = Math.min(excesso, j.inv[k2]); j.inv[k2] -= n; excesso -= n; if (!j.inv[k2]) delete j.inv[k2]; }); }
    if (j.lots.filter(Boolean).length - START_LOTS.length > L.lots) ruim('lotes');
    var ac = {}; j.animals.forEach(function (a) { ac[a.t] = (ac[a.t] || 0) + 1; });
    for (k in ac) if (ac[k] > (L.ani[k] || 0)) ruim('animais');
    for (k in j.xmas.owned) if (!L.xm[k]) ruim('itens');
    var xpOk = L.xpTot + 2 + (j.helpXp || 0);                /* nível sem experiência registrada: volta para o que foi ganho */
    if (cumXp(j.lvl) + j.xp > xpOk) { ruim('nivel'); var nl = 1; while (nl < j.lvl && cumXp(nl + 1) <= xpOk) nl++; j.lvl = nl; j.xp = Math.max(0, Math.min(Math.floor(xpOk - cumXp(nl)), lvlNeed(nl) - 1)); }
  }
  /* carimbos de hora no futuro (relógio do aparelho adiantado): puxa para agora, sem apagar nada */
  function ajustarFuturo(s, t) {
    var lim = t + 2 * MIN, puxa = function (o, k, novo) { if (o && o[k] > lim) o[k] = novo === undefined ? t : novo; };
    ['seen', 'mod', 'born', 'lastRoll'].forEach(function (k) { puxa(s, k); });
    if (s.stats) { puxa(s.stats, 'since'); puxa(s.stats.L, 'since'); }
    var hoje = diaNum(diaTexto(t));
    ['daily', 'instDay', 'helpDay', 'helpIn'].forEach(function (k) { if (s[k] && diaNum(s[k].day) > hoje) s[k].day = diaTexto(t); });
    var k; for (k in s.plots) { puxa(s.plots[k], 'w'); puxa(s.plots[k], 'ripe'); }
    (s.animals || []).forEach(function (a) { puxa(a, 'fed'); puxa(a, 'l'); });
    (s.objs || []).forEach(function (o) { if (o.fr > t + APPLE_T + 2 * MIN) o.fr = t + APPLE_T; });
    if (s.frutas) s.frutas = arr(s.frutas).map(function (fr) { return fr > t + APPLE_T + 2 * MIN ? t + APPLE_T : fr; });
    if (s.care) ['pens', 'pets'].forEach(function (kind) { for (var id in s.care[kind]) { var c = s.care[kind][id]; puxa(c, 'w'); puxa(c, 'f'); puxa(c, 'l'); if (c.dn > t + 2 * CARE.sujeira) c.dn = t + CARE.sujeira; } });
    (s.gifts || []).forEach(function (g) { puxa(g, 'at'); });
  }
  var saveT = null, storeOk = true;
  function save() { if (visiting) return; S.mod = Math.max(agora(), (S.mod || 0) + 1); clearTimeout(saveT); saveT = setTimeout(saveNow, 600); pubSoon(); cloudSaveSoon(); }
  function saveNow() { if (visiting) return; S.seen = agora(); try { localStorage.setItem(KEY, packSave(S)); } catch (e) { if (storeOk) { storeOk = false; toast('⚠️ Este navegador não deixou salvar. Use o 💾 Backup.'); } } }
  addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
  addEventListener('pagehide', saveNow);
  S = load() || fresh(); if (!relogioGuardado() && S.seen) relogio.t = Math.min(S.seen, Date.now()); var BOOTSEEN = S.seen || 0; if (!S.born) S.born = agora(); stats(); ledger(); var BOOTMOD = S.mod || S.seen || 0; if (!S.wildGone) S.wildGone = {}; if (!S.bag) S.bag = {}; if (!S.xmas) S.xmas = { owned: {}, on: {} };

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
  function fmt(ms) { ms = Math.max(0, ms); var m = Math.ceil(ms / 60000); if (m < 60) return m + ' min'; var h = Math.floor(m / 60); m = m % 60; return h + 'h' + (m ? ' ' + m + 'min' : ''); }
  function toast(msg, ms) { var t = $('toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, ms || 1800); }
  var AC = null;
  function tone(f, d, v, type, delay) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) {} }
  function chime() { [660, 880, 1175].forEach(function (f, k) { tone(f, 0.18, 0.05, 'triangle', k * 0.07); }); }
  function owned(x, y) { return x >= 0 && y >= 0 && x < N && y < N && S.lots[lotIdx(x, y)]; }
  function def(t) { return BUILD[t] || DECO[t] || (t === 'casa' || t === 'celeiro' ? { w: 2, h: 2 } : { w: 1, h: 1 }); }
  function objAt(x, y) { for (var k = 0; k < S.objs.length; k++) { var o = S.objs[k], d = def(o.t); if (x >= o.x && y >= o.y && x < o.x + d.w && y < o.y + d.h) return o; } return null; }
  function wildAt(x, y) { for (var k = 0; k < WILD.length; k++) if (WILD[k].x === x && WILD[k].y === y && !S.wildGone[x + ',' + y]) return WILD[k]; return null; }
  function addXp(n) { S.xp += n; ledger().xpTot += n; while (S.xp >= lvlNeed(S.lvl)) { S.xp -= lvlNeed(S.lvl); S.lvl++; fx.push({ k: 'lvl', t0: performance.now() }); toast('⭐ Nível ' + S.lvl + '! Novidades liberadas na loja', 2600); [523, 659, 784, 1047].forEach(function (f, k) { tone(f, 0.3, 0.06, 'triangle', k * 0.1); }); } hud(); }
  function pay(n) { if (visiting || S.ban || !(n >= 0 && n === Math.floor(n))) return false; if (S.coins < n) { toast('Faltam ' + (n - S.coins) + ' 🪙'); tone(196, 0.2, 0.04); return false; } S.coins -= n; stats().spent += n; hud(); return true; }
  function earn(n, src) { S.coins += n; stats().earned += n; var L = ledger(); L.src[src || 'outro'] = (L.src[src || 'outro'] || 0) + n; hud(); }
  function invCount() { var n = 0; for (var k in S.inv) n += S.inv[k]; return n; }
  function hud() {
    var Me = MINE || S; /* na visita, o topo mostra as SUAS moedas e nível */
    $('coins').textContent = Me.coins; $('lvl').textContent = Me.lvl; $('xpbar').style.width = Math.min(100, (Me.xp || 0) / lvlNeed(Me.lvl) * 100) + '%';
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
  function drawCropOld(id, st, cx, cy, sw, k, dead) {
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

  /* ===================== VISUAL CARTOON (prévia) =====================
     Contornos escuros suaves, cores vivas, luz de cima/esquerda, vento em rajadas.
     As funções abaixo substituem as de desenho antigas (mesmo nome). */
  var STILL = false, WT = 0, FACE = 1, TAU = Math.PI * 2, OL = 'rgba(56,34,20,.78)';
  function hexA(c) { if (c[0] !== '#') { var m = c.match(/\d+/g); return [+m[0], +m[1], +m[2]]; } var n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function shade(c, f) { var a = hexA(c); return '#' + a.map(function (v) { return ('0' + Math.round(Math.max(0, Math.min(255, f < 0 ? v * (1 + f) : v + (255 - v) * f))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { var A = hexA(a), B = hexA(b); return '#' + A.map(function (v, i) { return ('0' + Math.round(v + (B[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function stroke(lw) { ctx.lineWidth = lw || 2; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  function fillS(f, lw) { ctx.fillStyle = f; ctx.fill(); stroke(lw); }
  function poly(p) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var k = 1; k < p.length; k++) ctx.lineTo(p[k][0], p[k][1]); ctx.closePath(); }
  function ell(x, y, rx, ry, r) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r || 0, 0, TAU); }
  function lit(x, y, r, c) { var g = ctx.createRadialGradient(x - r * 0.45 * FACE, y - r * 0.5, r * 0.08, x, y, r * 1.15); g.addColorStop(0, shade(c, 0.38)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.22)); return g; }
  function blob(x, y, rx, ry, c, lw, r) { ell(x, y, rx, ry, r); ctx.fillStyle = lit(x, y, Math.max(rx, ry), c); ctx.fill(); if (lw !== 0) stroke(lw); }
  /* vento: rajada a cada 7,5 s, entrando pela esquerda e atravessando o mapa */
  var GUST = 7.5, GLEN = 3.2;
  function env(s) { s = ((s % GUST) + GUST) % GUST; return s > GLEN ? 0 : Math.pow(Math.sin(Math.PI * s / GLEN), 2); }
  function wind(x, y, k) { if (STILL) return 0; var T = WT / 1000, g = env(T - (x - y + N) * 0.06); return (Math.sin(T * 1.3 + x * 0.8 + y * 0.6) * 0.035 + g * (0.22 + Math.sin(T * 9 + x * 2 + y) * 0.07)) * (k || 1); }

  /* ---------- formas básicas (agora com contorno) ---------- */
  function shadow(x, y, rx, ry) { ctx.fillStyle = 'rgba(20,70,20,.26)'; ell(x + rx * 0.22, y + ry * 0.25, rx, ry); ctx.fill(); }
  function ball(x, y, r, col) { blob(x, y, r, r, col, 1.5); }
  function leaf(x, y, len, ang, wid, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(wid, -len * 0.3, wid * 0.8, -len * 0.8, 0, -len); ctx.bezierCurveTo(-wid * 0.8, -len * 0.8, -wid, -len * 0.3, 0, 0);
    var g = ctx.createLinearGradient(-wid, -len, wid, 0); g.addColorStop(0, shade(col, 0.25)); g.addColorStop(1, shade(col, -0.15)); ctx.fillStyle = g; ctx.fill(); stroke(1.4);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -len * 0.75); ctx.stroke(); ctx.restore();
  }
  function box(x, y, w, h, z, top, left, right) {
    var a = iso(x, y), b = iso(x + w, y), c = iso(x + w, y + h), d = iso(x, y + h);
    poly([d, c, [c[0], c[1] - z], [d[0], d[1] - z]]); ctx.fillStyle = left; ctx.fill(); stroke(2);
    poly([c, b, [b[0], b[1] - z], [c[0], c[1] - z]]); ctx.fillStyle = right; ctx.fill(); stroke(2);
    if (top) { poly([[a[0], a[1] - z], [b[0], b[1] - z], [c[0], c[1] - z], [d[0], d[1] - z]]); fillS(top, 2); }
    return { a: a, b: b, c: c, d: d };
  }
  function bubble(x, y, txt, now, col) {
    var b = Math.sin(now / 300 + x) * 3;
    ctx.beginPath(); ctx.arc(x, y - 16 + b, 14, 0.62 * Math.PI, 2.38 * Math.PI); ctx.lineTo(x, y + 3 + b); ctx.closePath(); fillS(col || '#fffdf3', 2);
    ctx.font = '16px system-ui,"Apple Color Emoji","Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(txt, x, y - 15 + b);
  }

  /* ---------- ilha, chão, caminhos ---------- */
  function noiseAt(t) { return (Math.sin(t.x * 0.7 + 1) + Math.cos(t.y * 0.9) + Math.sin((t.x + t.y) * 0.45)) / 6 + 0.5; }
  function grassCol(t) { return mix('#7ccf3a', '#45b85a', noiseAt(t)); }
  function drawIsland() {
    var a = iso(0, N), b = iso(N, N), c = iso(N, 0), h = 40;
    poly([a, b, [b[0], b[1] + h], [a[0], a[1] + h]]); ctx.fillStyle = '#9a6435'; ctx.fill(); stroke(2.5);
    poly([b, c, [c[0], c[1] + h], [b[0], b[1] + h]]); ctx.fillStyle = '#7d4f28'; ctx.fill(); stroke(2.5);
    ctx.strokeStyle = 'rgba(60,35,15,.35)'; ctx.lineWidth = 2;
    for (var k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(a[0], a[1] + k * 13); ctx.lineTo(b[0], b[1] + k * 13); ctx.lineTo(c[0], c[1] + k * 13); ctx.stroke(); }
  }
  function drawIslandRim() {
    var a = iso(0, N), b = iso(N, N), c = iso(N, 0), o = iso(0, 0);
    poly([o, c, b, a]); stroke(2.5);
    ctx.fillStyle = '#4fae45';
    for (var k = 0; k <= 70; k++) { var f = k / 70; ell(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 3, 9, 5); ctx.fill(); ell(b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f + 3, 9, 5); ctx.fill(); }
  }
  function drawGround(t, now) {
    var a = iso(t.x, t.y), b = iso(t.x + 1, t.y), c = iso(t.x + 1, t.y + 1), d = iso(t.x, t.y + 1);
    poly([a, b, c, d]);
    if (t.k === 'agua') { var gw = ctx.createLinearGradient(a[0], a[1], c[0], c[1]); gw.addColorStop(0, '#7fdcf5'); gw.addColorStop(1, '#3fa6dc'); ctx.fillStyle = gw; ctx.fill(); ctx.strokeStyle = gw; ctx.lineWidth = 1; ctx.stroke(); return; }
    ctx.fillStyle = t.k === 'caminho' ? mix('#e2b06a', '#d39a55', t.v) : grassCol(t); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1; ctx.stroke();
  }
  function edgeOf(t, dd) { if (dd[0] === 1) return [iso(t.x + 1, t.y), iso(t.x + 1, t.y + 1)]; if (dd[0] === -1) return [iso(t.x, t.y), iso(t.x, t.y + 1)]; if (dd[1] === 1) return [iso(t.x, t.y + 1), iso(t.x + 1, t.y + 1)]; return [iso(t.x, t.y), iso(t.x + 1, t.y)]; }
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function drawGroundDetail(t) {
    var c = iso(t.x + 0.5, t.y + 0.5), k, r;
    if (t.k === 'agua') {
      DIRS.forEach(function (dd) { var o = G(t.x + dd[0], t.y + dd[1]); if (!o || o.k === 'agua') return; var e = edgeOf(t, dd); ctx.beginPath(); ctx.moveTo(e[0][0], e[0][1]); ctx.lineTo(e[1][0], e[1][1]); ctx.lineWidth = 6; ctx.strokeStyle = '#e8d6a0'; ctx.stroke(); stroke(2); });
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      for (k = 0; k < 2; k++) { var o2 = Math.sin(WT / 800 + t.x * 1.7 + t.y + k * 2) * 7; ctx.beginPath(); ctx.moveTo(c[0] - 20 + o2 + k * 14, c[1] - 4 + k * 8); ctx.quadraticCurveTo(c[0] - 10 + o2 + k * 14, c[1] - 9 + k * 8, c[0] + o2 + k * 14, c[1] - 4 + k * 8); ctx.stroke(); }
      if ((t.x + t.y) % 4 === 0) { ell(c[0] + 12, c[1] + 4, 9, 4.5, 0.3); fillS('#5bbf5a', 1.4); ell(c[0] + 14, c[1] + 1, 3, 2.4); fillS('#ff8fb8', 1.2); }
      return;
    }
    if (t.k === 'caminho') {
      DIRS.forEach(function (dd) { var o = G(t.x + dd[0], t.y + dd[1]); if (!o || o.k !== 'grama') return; var e = edgeOf(t, dd); ctx.fillStyle = grassCol(o);
        for (var i = 0; i <= 6; i++) { var f = i / 6, px = e[0][0] + (e[1][0] - e[0][0]) * f, py = e[0][1] + (e[1][1] - e[0][1]) * f, rr = 4.5 + ((t.x * 7 + t.y * 3 + i * 5) % 4); ell(px + (c[0] - px) * 0.08, py + (c[1] - py) * 0.08, rr * 1.3, rr * 0.65); ctx.fill(); } });
      r = rnd(t.x * 31 + t.y * 17); ctx.fillStyle = 'rgba(150,95,45,.45)';
      for (k = 0; k < 4; k++) { ell(c[0] + (r() - 0.5) * 44, c[1] + (r() - 0.5) * 20, 2.2 + r() * 2, 1.4 + r()); ctx.fill(); }
      return;
    }
    r = rnd(t.x * 13 + t.y * 101); var dim = owned(t.x, t.y) ? 0 : 0.15;
    for (k = 0; k < 3; k++) {
      var gx = c[0] + (r() - 0.5) * 60, gy = c[1] + (r() - 0.5) * 26, a = wind(t.x, t.y, 1.6);
      ctx.strokeStyle = shade(mix('#3e9a3a', '#2f8a3a', r()), -dim); ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx - 3, gy); ctx.quadraticCurveTo(gx - 4, gy - 5, gx - 5 + a * 18, gy - 9); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx, gy - 6, gx + a * 22, gy - 11); ctx.moveTo(gx + 3, gy); ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 6 + a * 18, gy - 8); ctx.stroke();
    }
    if (t.v > 0.88) { var fx2 = c[0] + (r() - 0.5) * 40, fy = c[1] + (r() - 0.5) * 16, col = ['#ffffff', '#ffe14a', '#ff9ad0'][Math.floor(r() * 3)]; for (var p = 0; p < 5; p++) { ell(fx2 + Math.cos(p * 1.26) * 3, fy - 4 + Math.sin(p * 1.26) * 2, 2.4, 2); ctx.fillStyle = col; ctx.fill(); } ell(fx2, fy - 4, 1.6, 1.4); ctx.fillStyle = '#f2a20a'; ctx.fill(); }
  }

  /* ---------- canteiro elevado ---------- */
  function drawSoilRaw(wet) {
    var x = -0.5, y = -0.5, h = 9;
    var A = iso(x + 0.06, y + 0.06), B = iso(x + 0.94, y + 0.06), C = iso(x + 0.94, y + 0.94), D = iso(x + 0.06, y + 0.94);
    poly([D, C, [C[0], C[1] - h], [D[0], D[1] - h]]); ctx.fillStyle = '#8a5530'; ctx.fill(); stroke(2);
    poly([C, B, [B[0], B[1] - h], [C[0], C[1] - h]]); ctx.fillStyle = '#6e4122'; ctx.fill(); stroke(2);
    poly([[A[0], A[1] - h], [B[0], B[1] - h], [C[0], C[1] - h], [D[0], D[1] - h]]); var g = ctx.createLinearGradient(A[0], A[1] - h, C[0], C[1] - h);
    g.addColorStop(0, wet ? '#7a4524' : '#b0703f'); g.addColorStop(1, wet ? '#5e3318' : '#8f562d'); ctx.fillStyle = g; ctx.fill(); stroke(2);
    for (var s = 1; s < 4; s++) { var u = 0.06 + s * 0.22, p1 = iso(x + 0.12, y + u), p2 = iso(x + 0.88, y + u);
      ctx.strokeStyle = 'rgba(60,30,12,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p1[0], p1[1] - h + 1); ctx.lineTo(p2[0], p2[1] - h + 1); ctx.stroke();
      ctx.strokeStyle = wet ? 'rgba(170,210,255,.25)' : 'rgba(255,215,160,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p1[0], p1[1] - h - 2); ctx.lineTo(p2[0], p2[1] - h - 2); ctx.stroke(); }
  }

  /* ---------- plantas ---------- */
  function pumpkin(x, y, s, col, dead) {
    if (dead) col = '#a88a5a'; shadow(x, y + 2, 15 * s, 6 * s);
    [-8, 8, -3, 3, 0].forEach(function (o, i) { ell(x + o * s, y - 9 * s, (i < 2 ? 8 : 9) * s, 10 * s); ctx.fillStyle = lit(x + o * s, y - 9 * s, 10 * s, i < 2 ? shade(col, -0.08) : col); ctx.fill(); stroke(1.7); });
    ell(x - 4 * s, y - 14 * s, 3 * s, 2 * s, -0.4); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 1.5 * s, y - 17 * s); ctx.quadraticCurveTo(x, y - 24 * s, x + 4 * s, y - 25 * s); ctx.lineTo(x + 4.5 * s, y - 22 * s); ctx.quadraticCurveTo(x + 1.5 * s, y - 21 * s, x + 1.5 * s, y - 17 * s); ctx.closePath(); fillS('#6b8a2a', 1.5);
  }
  function drawCropRaw(id, st, cx, cy, sw, k, dead) {
    var G1 = dead ? '#9a8a4a' : '#4caf3c', G2 = dead ? '#867838' : '#3f9e35', G3 = dead ? '#b0a060' : '#62c24a', i;
    if (st === 0) { [[-12, 2], [0, -3], [12, 2], [-2, 7], [7, -7]].forEach(function (p) { ell(cx + p[0], cy + p[1], 3.2, 2.2); fillS('#5a3a1e', 1); }); return; }
    if (st === 1) { [[-12, 3], [10, -2], [0, 8]].forEach(function (p) { leaf(cx + p[0], cy + p[1], 10, -0.6 + sw, 4.5, G3); leaf(cx + p[0], cy + p[1], 10, 0.6 + sw, 4.5, G1); }); return; }
    var big = st === 3;
    if (id === 'abobora') {
      leaf(cx - 24, cy + 2, 17, -1.1 + sw, 10, G1); leaf(cx + 22, cy - 2, 16, 1.0 + sw, 10, G3); leaf(cx - 4, cy - 11, 15, -0.2 + sw, 9, G1);
      ctx.beginPath(); ctx.moveTo(cx - 26, cy + 6); ctx.bezierCurveTo(cx - 10, cy - 8 + sw * 10, cx + 8, cy + 10, cx + 24, cy - 2); ctx.lineWidth = 2.5; ctx.strokeStyle = '#3c8a2c'; ctx.stroke();
      if (big) { pumpkin(cx - 11, cy + 4, 0.9, '#f59a1e', dead); pumpkin(cx + 13, cy + 7, 0.75, '#ffc93a', dead); } else { blob(cx - 6, cy - 2, 6, 5, '#9fd36a', 1.4); blob(cx + 10, cy + 2, 5, 4, '#b4e07a', 1.4); }
      leaf(cx + 2, cy + 11, 13, 0.4 + sw * 1.2, 8, G3); return;
    }
    if (id === 'alface') {
      for (var row = 0; row < 2; row++) for (var kk = 0; kk < 3; kk++) {
        var px = cx - 14 + kk * 14 + row * 6, py = cy - 6 + row * 9, n = big ? 6 : 4;
        shadow(px, py + 1, 8, 3);
        for (i = 0; i < n; i++) { var an = (i / n - 0.5) * 2.4; leaf(px + Math.sin(an) * 3, py, (big ? 12 : 8) + (i % 2) * 3, an * 0.8 + sw * (1 + Math.abs(an) * 0.3), 6, i % 2 ? (dead ? '#a89a5a' : '#3fae3a') : (dead ? '#988a4a' : '#5ecb45')); }
        if (big) blob(px, py - 5, 5.5, 4.5, dead ? '#c8b890' : '#8be05a', 1.3);
      }
      return;
    }
    drawCropOld(id, st, cx, cy, sw, k, dead);
  }
  function drawWeed(cx, cy, now) { var sw = Math.sin(now / 500) * 0.15; ['#5a8a2a', '#6a9a30', '#4f7a26'].forEach(function (c, i) { leaf(cx + 16 + i * 4, cy + 4, 12 + i * 2, -0.8 + i * 0.7 + sw, 3.5, c); }); }
  function drawBug(cx, cy, now) { var t = now / 600, x = cx + Math.cos(t) * 10, y = cy - 8 + Math.sin(t * 1.3) * 4; ell(x, y, 4.5, 3.5, t); fillS('#d8342a', 1.3); ell(x + Math.cos(t) * 3.5, y + Math.sin(t) * 2.4, 2.2, 2); fillS('#222', 1); ctx.fillStyle = '#222'; ell(x - 1, y - 1, 1, 1); ctx.fill(); }

  /* ---------- árvores, arbustos, pedras, flores ---------- */
  function drawTreeRaw(x, y, v, now, fruit) {
    var p = iso(x + 0.5, y + 0.5), a = wind(x, y, 0.5), s = 0.9; shadow(p[0], p[1], 32 * s, 11 * s);
    ctx.beginPath(); ctx.moveTo(p[0] - 7 * s, p[1]); ctx.quadraticCurveTo(p[0] - 4 * s, p[1] - 22 * s, p[0] - 5 * s, p[1] - 42 * s); ctx.lineTo(p[0] + 5 * s, p[1] - 42 * s); ctx.quadraticCurveTo(p[0] + 4 * s, p[1] - 22 * s, p[0] + 8 * s, p[1]); ctx.closePath();
    var g = ctx.createLinearGradient(p[0] - 8, 0, p[0] + 8, 0); g.addColorStop(0, '#a8703c'); g.addColorStop(1, '#6e4222'); ctx.fillStyle = g; ctx.fill(); stroke(2);
    ctx.save(); ctx.translate(p[0], p[1] - 40 * s); ctx.transform(1, 0, -a * 0.5, 1, 0, 0);
    [[-22, 0, 22], [22, -2, 22], [0, -26, 26], [-12, -18, 20], [14, -18, 20], [0, -4, 22]].forEach(function (b, i) { blob(b[0] * s, b[1] * s, b[2] * s, b[2] * 0.92 * s, ['#3a9c3e', '#46ad40', '#5cc24a', '#4fb444', '#52b845', '#47a93f'][i], 2); });
    if (fruit) [[-14, -6], [12, -22], [4, 2], [-4, -32], [18, -4]].forEach(function (f) { blob(f[0] * s, f[1] * s, 4, 4, '#e8402e', 1.3); });
    ctx.restore();
  }
  function drawPineRaw(x, y, v, now) {
    var p = iso(x + 0.5, y + 0.5), a = wind(x, y, 0.4); shadow(p[0], p[1], 24, 9);
    ctx.beginPath(); ctx.rect(p[0] - 4, p[1] - 18, 8, 18); fillS('#7a5030', 1.8);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.transform(1, 0, -a * 0.5, 1, 0, 0);
    [[-50, 30, '#2f8a46'], [-36, 25, '#3c9c4e'], [-22, 20, '#4fb058']].forEach(function (l, i) { poly([[0, l[0] - 26], [l[1], l[0] + 8 + i * 2], [0, l[0] + 12 + i * 2], [-l[1], l[0] + 8 + i * 2]]); var g = ctx.createLinearGradient(-l[1], 0, l[1], 0); g.addColorStop(0, shade(l[2], 0.2)); g.addColorStop(1, shade(l[2], -0.15)); ctx.fillStyle = g; ctx.fill(); stroke(2); });
    ctx.restore();
  }
  function drawRockRaw(x, y) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1] + 2, 20, 8); blob(p[0] - 5, p[1] - 7, 13, 11, '#a7aaa3', 2); blob(p[0] + 10, p[1] - 3, 8, 7, '#959890', 2); ell(p[0] - 9, p[1] - 12, 4, 2, -0.3); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); }
  function drawFlowersRaw(x, y, v, now) {
    var p = iso(x + 0.5, y + 0.5), cols = ['#ff6fa5', '#ffd23f', '#b57cff', '#ff8a5c', '#6fc3ff'];
    blob(p[0], p[1] - 4, 26, 10, '#4fae45', 1.6);
    for (var i = 0; i < 6; i++) { var fx2 = p[0] + ((i % 3) - 1) * 14, fy = p[1] + (i < 3 ? -7 : 3), sw = wind(x, y) * 30;
      ctx.strokeStyle = '#3c8a2c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(fx2, fy); ctx.lineTo(fx2 + sw, fy - 12); ctx.stroke();
      ctx.fillStyle = cols[(i + v) % 5]; for (var a = 0; a < 5; a++) { var an = a * 1.256; ell(fx2 + sw + Math.cos(an) * 3.2, fy - 13 + Math.sin(an) * 3.2, 2.8, 2.8); fillS(cols[(i + v) % 5], 1); }
      ell(fx2 + sw, fy - 13, 1.8, 1.8); ctx.fillStyle = '#fff3a0'; ctx.fill(); }
  }
  function drawFenceTile(x, y) { var a = iso(x + 0.08, y + 0.5), b = iso(x + 0.92, y + 0.5), c = iso(x + 0.5, y + 0.08), d = iso(x + 0.5, y + 0.92); railLine(a, b, x * 7 + y); railLine(c, d, x + y * 5); postAt(x + 0.5, y + 0.5, x * 3 + y * 11); }
  function drawBench(x, y) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 24, 9); [-16, 14].forEach(function (l) { ctx.beginPath(); ctx.rect(p[0] + l, p[1] - 14, 4, 14); fillS('#7a4f2c', 1.5); }); poly([[p[0] - 22, p[1] - 19], [p[0] + 22, p[1] - 13], [p[0] + 22, p[1] - 7], [p[0] - 22, p[1] - 13]]); fillS('#c98a50', 1.8); poly([[p[0] - 22, p[1] - 34], [p[0] + 22, p[1] - 28], [p[0] + 22, p[1] - 22], [p[0] - 22, p[1] - 28]]); fillS('#b57840', 1.8); }
  function drawLamp(x, y, now, night) {
    var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 10, 5); ctx.beginPath(); ctx.rect(p[0] - 2.5, p[1] - 46, 5, 46); fillS('#3a3a44', 1.5);
    ctx.beginPath(); ctx.rect(p[0] - 7, p[1] - 58, 14, 13); fillS(night ? '#ffe9a0' : '#f4ecd0', 1.8); poly([[p[0] - 10, p[1] - 58], [p[0], p[1] - 67], [p[0] + 10, p[1] - 58]]); fillS('#3a3a44', 1.8);
    if (night) { var g = ctx.createRadialGradient(p[0], p[1] - 52, 2, p[0], p[1] - 40, 70); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1] - 40, 70, 0, 7); ctx.fill(); }
  }
  function drawHive(x, y, now) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 16, 7); ctx.beginPath(); ctx.rect(p[0] - 13, p[1] - 6, 26, 6); fillS('#7a5030', 1.5); [0, 1, 2].forEach(function (k) { ctx.beginPath(); ctx.rect(p[0] - 12 + k, p[1] - 16 - k * 9, 24 - k * 2, 10); fillS(k % 2 ? '#e8b44a' : '#f6c85c', 1.5); }); ctx.beginPath(); ctx.rect(p[0] - 3, p[1] - 12, 6, 3); ctx.fillStyle = '#5a3a1e'; ctx.fill();
    for (var b = 0; b < 3; b++) { var t = now / 400 + b * 2, bx = p[0] + Math.cos(t) * 18, by = p[1] - 32 + Math.sin(t * 1.7) * 8; ell(bx, by - 2, 2.4, 1.5); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill(); ell(bx, by, 2.6, 2); fillS('#f2c230', 1); } }
  function drawScarecrow(x, y, now) {
    var p = iso(x + 0.5, y + 0.5), sw = wind(x, y, 0.35); shadow(p[0], p[1], 14, 6); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(sw);
    ctx.beginPath(); ctx.rect(-2.5, -56, 5, 56); fillS('#8a5a30', 1.5); ctx.beginPath(); ctx.rect(-22, -43, 44, 5); fillS('#8a5a30', 1.5);
    poly([[-11, -47], [11, -47], [13, -24], [-13, -24]]); fillS('#4a7ac0', 1.8); ctx.beginPath(); ctx.rect(-4, -40, 6, 6); fillS('#e8c060', 1.2);
    [[-24, -42], [24, -42]].forEach(function (h) { ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 2; for (var k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + (h[0] < 0 ? -5 : 5), h[1] + k * 3); ctx.stroke(); } });
    blob(0, -55, 10, 10, '#f2d28a', 1.8); ell(0, -62, 16, 4.5); fillS('#a0522d', 1.8); poly([[-8, -64], [8, -64], [6, -74], [-6, -74]]); fillS('#a0522d', 1.8);
    ell(-4, -56, 1.5, 1.5); ell(4, -56, 1.5, 1.5); ctx.fillStyle = '#222'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-4, -50); ctx.quadraticCurveTo(0, -47, 4, -50); stroke(1.2); ctx.restore();
  }
  function drawWell(x, y, now) {
    var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 26, 11);
    ctx.beginPath(); ctx.ellipse(p[0], p[1] - 4, 22, 11, 0, 0, Math.PI); ctx.lineTo(p[0] - 22, p[1] - 18); ctx.ellipse(p[0], p[1] - 18, 22, 11, 0, Math.PI, 0, true); ctx.closePath(); fillS('#a5a59c', 2);
    ctx.strokeStyle = 'rgba(80,80,70,.4)'; ctx.lineWidth = 1.2; for (var k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(p[0] + k * 8, p[1] - 17 + Math.abs(k) * -1); ctx.lineTo(p[0] + k * 8, p[1] - 4 + (2 - Math.abs(k)) * 3); ctx.stroke(); }
    ell(p[0], p[1] - 18, 22, 11); fillS('#bdbdb3', 2); ell(p[0], p[1] - 18, 16, 7.5); fillS('#3f8fc4', 1.5);
    ctx.beginPath(); ctx.rect(p[0] - 21, p[1] - 54, 5, 36); fillS('#7a5030', 1.5); ctx.beginPath(); ctx.rect(p[0] + 16, p[1] - 54, 5, 36); fillS('#7a5030', 1.5);
    poly([[p[0] - 30, p[1] - 50], [p[0], p[1] - 70], [p[0] + 30, p[1] - 50]]); fillS('#d4553e', 2);
    var bob = Math.sin(now / 600) * 2; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 52); ctx.lineTo(p[0], p[1] - 30 + bob); ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.rect(p[0] - 5, p[1] - 31 + bob, 10, 8); fillS('#9a6a3a', 1.4);
  }
  function drawWindmill(o, now) {
    var r = box(o.x + 0.35, o.y + 0.35, 1.3, 1.3, 90, null, '#efe2c8', '#d9c7a4'), top = iso(o.x + 1, o.y + 1);
    poly([[r.d[0] - 5, r.d[1] - 90], [r.c[0], r.c[1] - 86], [r.b[0] + 5, r.b[1] - 90], [top[0], top[1] - 145]]); var g = ctx.createLinearGradient(r.d[0], 0, r.b[0], 0); g.addColorStop(0, '#e2553e'); g.addColorStop(1, '#9a2f24'); ctx.fillStyle = g; ctx.fill(); stroke(2.2);
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2]; poly([[m[0] - 8, m[1] - 2], [m[0] + 8, m[1] + 6], [m[0] + 8, m[1] - 22], [m[0] - 8, m[1] - 30]]); fillS('#7a4f2c', 1.8);
    var hx = top[0] - 12, hy = top[1] - 112, sp = 1 + env(WT / 1000 - 0.8) * 2.5; drawWindmill.a = (drawWindmill.a || 0) + 0.016 * sp;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(drawWindmill.a); for (var k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.rect(5, -7, 54, 14); fillS('#fff6e0', 1.8); ctx.strokeStyle = 'rgba(140,100,60,.5)'; ctx.lineWidth = 1; for (var s = 1; s < 5; s++) { ctx.beginPath(); ctx.moveTo(5 + s * 11, -7); ctx.lineTo(5 + s * 11, 7); ctx.stroke(); } } ctx.restore();
    blob(hx, hy, 7, 7, '#6a4a30', 1.8);
  }
  /* ---------- casinha do cachorro (antiga "casa") ---------- */
  function thatch(r, z, rise, over) {
    var A = r.a, B = r.b, C = r.c, D = r.d, r1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - z - rise], r2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - z - rise];
    var dl = [D[0] - over, D[1] - z + over * 0.7], cl = [C[0], C[1] - z + over], bl = [B[0] + over, B[1] - z + over * 0.7];
    poly([dl, cl, r2, r1]); var g = ctx.createLinearGradient(r1[0], r1[1], cl[0], cl[1]); g.addColorStop(0, '#f6d77a'); g.addColorStop(1, '#d9a83e'); ctx.fillStyle = g; ctx.fill(); stroke(2);
    poly([cl, bl, r2]); ctx.fillStyle = '#c4902e'; ctx.fill(); stroke(2);
    ctx.strokeStyle = 'rgba(140,90,20,.55)'; ctx.lineWidth = 1.2;
    for (var s = 1; s < 12; s++) { var f = s / 12; ctx.beginPath(); ctx.moveTo(r1[0] + (r2[0] - r1[0]) * f, r1[1] + (r2[1] - r1[1]) * f); ctx.lineTo(dl[0] + (cl[0] - dl[0]) * f, dl[1] + (cl[1] - dl[1]) * f + 2); ctx.stroke(); }
    var a = wind(r.a[0] / TW, 0, 0.4) * 8; ctx.strokeStyle = '#d9a83e'; ctx.lineWidth = 2;
    for (s = 0; s <= 14; s++) { f = s / 14; var px = dl[0] + (cl[0] - dl[0]) * f, py = dl[1] + (cl[1] - dl[1]) * f; ctx.beginPath(); ctx.moveTo(px, py - 2); ctx.lineTo(px + a + (s % 2) * 2, py + 6 + (s % 3)); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); ctx.lineWidth = 5; ctx.strokeStyle = '#b8862e'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(r1[0], r1[1]); ctx.lineTo(r2[0], r2[1]); stroke(1.4);
  }
  function drawDoghouse(o, now) {
    var x = o.x - 0.02, y = o.y - 0.06, c = iso(x + 0.5, y + 0.5); shadow(c[0] + 6, c[1] + 10, 46, 18);
    var r = box(x + 0.1, y + 0.1, 0.8, 0.8, 32, null, '#c07a3e', '#9a5c2a');
    ctx.strokeStyle = 'rgba(80,40,10,.3)'; ctx.lineWidth = 1.2; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(r.d[0], r.d[1] - k * 8); ctx.lineTo(r.c[0], r.c[1] - k * 8); ctx.stroke(); }
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2];
    ctx.beginPath(); ctx.moveTo(m[0] - 9, m[1] - 5); ctx.lineTo(m[0] - 9, m[1] - 16); ctx.quadraticCurveTo(m[0] + 1, m[1] - 31, m[0] + 10, m[1] - 12); ctx.lineTo(m[0] + 10, m[1] + 5); ctx.closePath(); fillS('#3a2416', 2);
    thatch(r, 32, 24, 8);
    var bw = iso(o.x + 0.95, o.y + 0.72); ell(bw[0], bw[1], 10, 5); fillS('#3c7fd6', 1.6); ell(bw[0], bw[1] - 1.5, 7, 3); ctx.fillStyle = '#8a5530'; ctx.fill();
    var bn = iso(o.x + 0.62, o.y + 0.98); ctx.save(); ctx.translate(bn[0], bn[1] - 3); ctx.rotate(0.4); ell(0, 0, 8, 2.6); fillS('#fff4dc', 1.3); [[-8, -2], [-8, 2], [8, -2], [8, 2]].forEach(function (q) { ell(q[0], q[1], 2.8, 2.4); fillS('#fff4dc', 1.2); }); ctx.restore();
  }


  /* ---------- desempenho: o chão e as figuras repetidas viram imagens guardadas ----------
     Desenhar centenas de folhas, árvores e tufos a cada quadro deixava a tela travada.
     O chão inteiro é desenhado uma vez numa imagem (refeita só ao comprar terreno ou mudar o zoom),
     e árvores, pedras, flores, canteiros e plantas viram "carimbos" prontos; o vento entorta o carimbo. */
  var GB = { x0: -N * TW / 2 - 24, y0: -34, w: N * TW + 48, h: N * TH + 96 }, gCache = null, gKey = '', gWant = 0, sprites = {}, nSprites = 0, WATER = null;
  function quality() { return Math.max(0.5, Math.min(1.75, Math.round(cam.z * dpr * 4) / 4)); }
  function offscreen(w, h, q, ox, oy, fn) {
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * q)); c.height = Math.max(1, Math.ceil(h * q));
    var keep = ctx, kf = FACE; ctx = c.getContext('2d'); ctx.setTransform(q, 0, 0, q, ox * q, oy * q); STILL = true;
    try { fn(); } catch (e) {} STILL = false; ctx = keep; FACE = kf; return c;
  }
  function drawLotOverlay() {
    for (var li = 0; li < LN * LN; li++) { if (S.lots[li]) continue; var lx = (li % LN) * LOT, ly = Math.floor(li / LN) * LOT, Q = [iso(lx, ly), iso(lx + LOT, ly), iso(lx + LOT, ly + LOT), iso(lx, ly + LOT)];
      ctx.fillStyle = 'rgba(40,60,20,.13)'; poly(Q); ctx.fill(); ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawGroundCached() {
    if (!WATER) WATER = ground.filter(function (t) { return t.k === 'agua'; });
    var q = quality(), key = S.lots.join(',') + '|' + (visiting ? visiting.id : '');
    function build() { gCache = { q: q, c: offscreen(GB.w, GB.h, q, -GB.x0, -GB.y0, function () { drawIsland(); ground.forEach(function (t) { drawGround(t, 0); }); ground.forEach(function (t) { if (t.k !== 'agua') drawGroundDetail(t); }); drawIslandRim(); drawLotOverlay(); }) }; gKey = key; gWant = 0; if (nSprites > 400) { sprites = {}; nSprites = 0; } }
    if (!gCache || gKey !== key) build();
    else if (gCache.q !== q) { if (!gWant) gWant = performance.now(); else if (performance.now() - gWant > 220) build(); }
    else gWant = 0;
    /* desenha só o pedaço do chão que aparece na tela */
    var vx0 = Math.max(GB.x0, -cam.x / cam.z), vy0 = Math.max(GB.y0, -cam.y / cam.z), vx1 = Math.min(GB.x0 + GB.w, (W - cam.x) / cam.z), vy1 = Math.min(GB.y0 + GB.h, (H - cam.y) / cam.z);
    if (vx1 > vx0 && vy1 > vy0) { var gq = gCache.q, sx = Math.max(0, Math.floor((vx0 - GB.x0) * gq)), sy = Math.max(0, Math.floor((vy0 - GB.y0) * gq)), sw2 = Math.min(gCache.c.width - sx, Math.ceil((vx1 - vx0) * gq) + 2), sh2 = Math.min(gCache.c.height - sy, Math.ceil((vy1 - vy0) * gq) + 2);
      if (sw2 > 0 && sh2 > 0) ctx.drawImage(gCache.c, sx, sy, sw2, sh2, GB.x0 + sx / gq, GB.y0 + sy / gq, sw2 / gq, sh2 / gq); }
    WATER.forEach(drawGroundDetail);
  }
  /* carimbo: figura desenhada uma vez por nível de zoom, com o ponto (ax, ay) no pé dela */
  function stamp(key, w, h, ax, ay, fn, x, y, skew) {
    var q = gCache ? gCache.q : 1, k = key + '@' + q, s = sprites[k];
    if (!s) { s = sprites[k] = offscreen(w, h, q, ax, ay, fn); nSprites++; }
    if (skew) { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -skew, 1, 0, 0); ctx.drawImage(s, -ax, -ay, w, h); ctx.restore(); }
    else ctx.drawImage(s, x - ax, y - ay, w, h);
  }
  function drawTree(x, y, v, now, fruit) { var p = iso(x + 0.5, y + 0.5); stamp('arv' + (fruit ? 1 : 0), 130, 125, 62, 102, function () { drawTreeRaw(-0.5, -0.5, 0, 0, fruit); }, p[0], p[1], wind(x, y, 0.5) * 0.5); }
  function drawPine(x, y, v, now) { var p = iso(x + 0.5, y + 0.5); stamp('pin', 96, 104, 46, 86, function () { drawPineRaw(-0.5, -0.5, 0, 0); }, p[0], p[1], wind(x, y, 0.4) * 0.5); }
  function drawRock(x, y) { var p = iso(x + 0.5, y + 0.5); stamp('ped', 70, 44, 32, 30, function () { drawRockRaw(-0.5, -0.5); }, p[0], p[1], 0); }
  function drawFlowers(x, y, v, now) { var p = iso(x + 0.5, y + 0.5); stamp('flo' + (v % 5), 84, 56, 40, 36, function () { drawFlowersRaw(-0.5, -0.5, v % 5, 0); }, p[0], p[1], wind(x, y) * 0.6); }
  function drawSoil(x, y, p, now) { var wet = !!(p.crop && p.w && !needsWater(p, now)), c = iso(x + 0.5, y + 0.5); stamp('soil' + (wet ? 1 : 0), 104, 66, 52, 38, function () { drawSoilRaw(wet); }, c[0], c[1], 0); }
  function drawCrop(id, st, cx, cy, sw, k, dead) { stamp('crop' + id + st + (dead ? 'm' : ''), 120, 122, 60, 104, function () { drawCropRaw(id, st, 0, 0, 0, 0, dead); }, cx, cy, sw * 0.9); }


  /* ===================== PACOTE DE NATAL =====================
     Enfeites para colocar no mapa, enfeites da casa/celeiro, cosméticos dos animais, rena e neve caindo.
     Cosméticos e efeitos são comprados uma vez e podem ser ligados e desligados. */
  var PREVX = null;
  function xmasOn(k) { return !!((PREVX && PREVX[k]) || (S.xmas && S.xmas.on && S.xmas.on[k])); }
  function xmasState() { if (!S.xmas) S.xmas = { owned: {}, on: {} }; return S.xmas; }

  /* ---------- enfeites do mapa ---------- */
  function bulbCol(i) { return ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6a', '#ff7ae0'][i % 5]; }
  function bulb(x, y, i, r) { var on = 0.55 + 0.45 * Math.sin(WT / 260 + i * 1.9); ell(x, y, r || 2.6, (r || 2.6) * 1.2); ctx.fillStyle = bulbCol(i); ctx.globalAlpha = 0.45 + 0.55 * on; ctx.fill(); ctx.globalAlpha = 1; stroke(0.9);
    if (on > 0.8) { ell(x, y, (r || 2.6) * 2.6, (r || 2.6) * 2.6); ctx.fillStyle = bulbCol(i); ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 1; } }
  function lightString(a, b, n, sag, seed) {
    ctx.beginPath(); for (var k = 0; k <= 20; k++) { var f = k / 20, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI * n) * sag; ctx[k ? 'lineTo' : 'moveTo'](x, y); } ctx.strokeStyle = '#2a3a22'; ctx.lineWidth = 1.3; ctx.stroke();
    for (k = 0; k < n; k++) { f = (k + 0.5) / n; bulb(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.abs(Math.sin(f * Math.PI * n)) * sag + 3, k + (seed || 0)); }
  }
  function star(x, y, r, col) { ctx.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); fillS(col, 1.4); }
  function drawXTree(x, y, now, night) {
    var p = iso(x + 0.5, y + 0.5), a = wind(x, y, 0.25) * 6; shadow(p[0], p[1], 30, 11);
    ctx.beginPath(); ctx.rect(p[0] - 5, p[1] - 16, 10, 14); fillS('#7a4a26', 1.6);
    [[-30, 34, 28], [-52, 28, 26], [-72, 21, 23], [-88, 14, 19]].forEach(function (t, i) { var top = p[1] + t[0] - t[2], sx = a * (i + 1) * 0.3;
      ctx.beginPath(); ctx.moveTo(p[0] + sx, top); ctx.quadraticCurveTo(p[0] + t[1] * 0.6 + sx, p[1] + t[0] - 6, p[0] + t[1], p[1] + t[0] + 2); ctx.quadraticCurveTo(p[0], p[1] + t[0] + 8, p[0] - t[1], p[1] + t[0] + 2); ctx.quadraticCurveTo(p[0] - t[1] * 0.6 + sx, p[1] + t[0] - 6, p[0] + sx, top); ctx.closePath();
      var g = ctx.createLinearGradient(p[0] - t[1], 0, p[0] + t[1], 0); g.addColorStop(0, '#3fa64a'); g.addColorStop(1, '#1f6e35'); ctx.fillStyle = g; ctx.fill(); stroke(1.8);
      ctx.beginPath(); ctx.moveTo(p[0] - t[1] * 0.8, p[1] + t[0] - 2); ctx.quadraticCurveTo(p[0], p[1] + t[0] + 6, p[0] + t[1] * 0.8, p[1] + t[0] - 6); ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2; ctx.stroke(); });
    [[-16, -34, '#e23b30'], [14, -40, '#f2c94c'], [-6, -58, '#3c7fd6'], [12, -64, '#e23b30'], [-10, -78, '#f2c94c'], [20, -22, '#3c7fd6'], [-22, -18, '#f2c94c'], [2, -26, '#e23b30']].forEach(function (o) { blob(p[0] + o[0], p[1] + o[1], 3.6, 3.6, o[2], 1.2); });
    var L = [[-24, -26], [-4, -30], [20, -32], [-14, -50], [8, -52], [16, -46], [-4, -70], [10, -74], [-8, -86], [4, -92], [-26, -12], [26, -14]];
    L.forEach(function (q, i) { bulb(p[0] + q[0], p[1] + q[1], i, 2); });
    var sg = 0.75 + 0.25 * Math.sin(WT / 400); if (night || sg > 0.9) { ell(p[0] + a * 1.2, p[1] - 118, 16 * sg, 16 * sg); ctx.fillStyle = 'rgba(255,230,120,.3)'; ctx.fill(); }
    star(p[0] + a * 1.2, p[1] - 118, 10, '#ffd23f');
    if (night) { var gl = ctx.createRadialGradient(p[0], p[1] - 50, 4, p[0], p[1] - 50, 80); gl.addColorStop(0, 'rgba(255,220,140,.35)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = gl; ell(p[0], p[1] - 50, 80, 80); ctx.fill(); }
    giftBox(p[0] - 22, p[1] + 2, 9, '#e23b30', '#ffd23f'); giftBox(p[0] + 20, p[1] + 4, 8, '#3c7fd6', '#ffffff');
  }
  function giftBox(cx, cy, s, col, rib) {
    var A = [cx - s, cy - s * 0.5], B = [cx, cy - s], C = [cx + s, cy - s * 0.5], D = [cx, cy], h = s * 1.3;
    poly([[A[0], A[1]], [D[0], D[1]], [D[0], D[1] - h], [A[0], A[1] - h]]); fillS(col, 1.4);
    poly([[D[0], D[1]], [C[0], C[1]], [C[0], C[1] - h], [D[0], D[1] - h]]); fillS(shade(col, -0.2), 1.4);
    poly([[A[0], A[1] - h], [B[0], B[1] - h], [C[0], C[1] - h], [D[0], D[1] - h]]); fillS(shade(col, 0.2), 1.4);
    ctx.strokeStyle = rib; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo((A[0] + D[0]) / 2, (A[1] + D[1]) / 2); ctx.lineTo((A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - h); ctx.lineTo((B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - h); ctx.moveTo((D[0] + C[0]) / 2, (D[1] + C[1]) / 2); ctx.lineTo((D[0] + C[0]) / 2, (D[1] + C[1]) / 2 - h); ctx.lineTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - h); ctx.stroke();
    ell(cx - 2.5, cy - s * 0.5 - h - 1.5, 2.6, 1.8, -0.4); fillS(rib, 1); ell(cx + 2.5, cy - s * 0.5 - h - 1.5, 2.6, 1.8, 0.4); fillS(rib, 1);
  }
  function drawGifts(x, y) { var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 26, 9); giftBox(p[0] - 12, p[1] + 2, 11, '#e23b30', '#ffd23f'); giftBox(p[0] + 13, p[1] + 1, 9, '#2f9e4f', '#ffffff'); giftBox(p[0] + 1, p[1] + 8, 8, '#8a4fd6', '#ffd23f'); giftBox(p[0] - 2, p[1] - 10, 7, '#ffd23f', '#e23b30'); }
  function drawCandyCane(x, y) {
    var p = iso(x + 0.5, y + 0.5); shadow(p[0], p[1], 10, 4);
    function path() { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - 44); ctx.arc(p[0] + 8, p[1] - 44, 8, Math.PI, 0); ctx.lineTo(p[0] + 16, p[1] - 38); }
    path(); ctx.lineWidth = 9; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke(); path(); ctx.lineWidth = 6.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    path(); ctx.setLineDash([5, 5]); ctx.lineDashOffset = 0; ctx.lineWidth = 6.5; ctx.strokeStyle = '#e23b30'; ctx.lineCap = 'butt'; ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round';
    ell(p[0] + 2, p[1] - 30, 7, 4, -0.3); fillS('#2f9e4f', 1.2); ell(p[0] - 3, p[1] - 30, 3, 3); fillS('#e23b30', 1);
  }
  function drawSnowman(x, y) {
    var p = iso(x + 0.5, y + 0.5), sw = Math.sin(WT / 900) * 0.12; shadow(p[0], p[1], 20, 7);
    ctx.save(); ctx.translate(p[0], p[1]);
    ctx.save(); ctx.rotate(-0.5 + sw); ctx.beginPath(); ctx.moveTo(-8, -32); ctx.lineTo(-26, -40); ctx.moveTo(-20, -37); ctx.lineTo(-24, -46); ctx.lineWidth = 3; ctx.strokeStyle = '#6a4222'; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.rotate(0.3 - sw); ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(26, -42); ctx.moveTo(20, -39); ctx.lineTo(23, -48); ctx.lineWidth = 3; ctx.strokeStyle = '#6a4222'; ctx.stroke(); ctx.restore();
    blob(0, -12, 17, 14, '#ffffff', 2); blob(0, -33, 13, 11, '#ffffff', 2);
    [[0, -36], [0, -30], [0, -16]].forEach(function (b) { ell(b[0], b[1], 1.8, 1.8); ctx.fillStyle = '#2a2a2a'; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-10, -43); ctx.quadraticCurveTo(0, -38, 10, -43); ctx.lineTo(10, -39); ctx.quadraticCurveTo(0, -34, -10, -39); ctx.closePath(); fillS('#e23b30', 1.4);
    ctx.beginPath(); ctx.moveTo(6, -40); ctx.lineTo(10, -28); ctx.lineTo(14, -30); ctx.lineTo(9, -41); fillS('#e23b30', 1.2);
    blob(0, -51, 10, 9, '#ffffff', 2);
    ell(-3.5, -53, 1.6, 1.8); ell(3.5, -53, 1.6, 1.8); ctx.fillStyle = '#1a1a1a'; ctx.fill();
    poly([[0, -50], [11, -48], [0, -47]]); fillS('#f08a24', 1.2);
    [-5, -2.5, 0, 2.5, 5].forEach(function (k) { ell(k, -45.5 + Math.abs(k) * -0.3, 1, 1); ctx.fillStyle = '#333'; ctx.fill(); });
    ell(0, -59, 13, 3.5); fillS('#2a2a30', 1.4); ctx.beginPath(); ctx.rect(-8, -73, 16, 14); fillS('#2a2a30', 1.4); ctx.beginPath(); ctx.rect(-8, -63, 16, 3); ctx.fillStyle = '#e23b30'; ctx.fill();
    ctx.restore();
  }
  function drawLightFence(x, y) {
    drawFenceTile(x, y);
    var a = iso(x + 0.08, y + 0.5), b = iso(x + 0.92, y + 0.5), c = iso(x + 0.5, y + 0.08), d = iso(x + 0.5, y + 0.92);
    lightString([a[0], a[1] - 25], [b[0], b[1] - 25], 4, 3, x + y); lightString([c[0], c[1] - 25], [d[0], d[1] - 25], 4, 3, x * 2 + y + 2);
  }
  function drawXLamp(x, y, now, night) {
    drawLamp(x, y, now, true);
    var p = iso(x + 0.5, y + 0.5);
    ctx.beginPath(); ctx.arc(p[0], p[1] - 40, 9, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = '#2f9e4f'; ctx.stroke();
    [0.3, 1.5, 2.6, 3.7, 4.8].forEach(function (an) { ell(p[0] + Math.cos(an) * 9, p[1] - 40 + Math.sin(an) * 9, 1.8, 1.8); ctx.fillStyle = '#e23b30'; ctx.fill(); });
    ell(p[0] - 4, p[1] - 31, 4, 2.6, -0.5); fillS('#e23b30', 1); ell(p[0] + 4, p[1] - 31, 4, 2.6, 0.5); fillS('#e23b30', 1);
    ctx.beginPath(); ctx.moveTo(p[0] - 1, p[1] - 31); ctx.lineTo(p[0] - 5, p[1] - 22); ctx.moveTo(p[0] + 1, p[1] - 31); ctx.lineTo(p[0] + 5, p[1] - 22); ctx.lineWidth = 2.5; ctx.strokeStyle = '#e23b30'; ctx.stroke();
  }
  function drawSleigh(o) {
    var p = iso(o.x + 1, o.y + 0.5); shadow(p[0] + 4, p[1] + 2, 50, 14);
    ctx.save(); ctx.translate(p[0], p[1]);
    ctx.beginPath(); ctx.moveTo(-44, -2); ctx.lineTo(34, -2); ctx.quadraticCurveTo(52, -2, 50, -16); ctx.quadraticCurveTo(48, -24, 40, -20); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#f2c94c'; ctx.stroke();
    [-30, 0, 26].forEach(function (lx) { ctx.beginPath(); ctx.rect(lx - 2, -14, 4, 12); fillS('#c9a040', 1.2); });
    ctx.beginPath(); ctx.moveTo(-46, -14); ctx.lineTo(32, -14); ctx.quadraticCurveTo(44, -16, 42, -32); ctx.lineTo(18, -30); ctx.quadraticCurveTo(-8, -28, -20, -40); ctx.quadraticCurveTo(-40, -58, -50, -44); ctx.quadraticCurveTo(-54, -24, -46, -14); ctx.closePath();
    var g = ctx.createLinearGradient(0, -58, 0, -14); g.addColorStop(0, '#ff5a46'); g.addColorStop(1, '#b3262a'); ctx.fillStyle = g; ctx.fill(); stroke(2);
    ctx.beginPath(); ctx.moveTo(-44, -18); ctx.lineTo(30, -18); ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-46, -46); ctx.quadraticCurveTo(-40, -52, -34, -44); ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2; ctx.stroke();
    blob(-4, -40, 17, 14, '#a8763e', 2); ctx.beginPath(); ctx.moveTo(-10, -53); ctx.quadraticCurveTo(-4, -60, 2, -53); stroke(2);
    giftBox(14, -30, 7, '#2f9e4f', '#ffd23f'); giftBox(-20, -38, 6, '#3c7fd6', '#ffffff'); giftBox(26, -30, 5, '#ffd23f', '#e23b30');
    ctx.restore();
  }
  /* ---------- enfeites da casa e do celeiro ---------- */
  function roofSnow(dl, cl, bl, r1, r2) {
    ctx.save(); ctx.globalAlpha = 0.95;
    function face(P, Q, R1, R2) { ctx.beginPath(); ctx.moveTo(R1[0], R1[1] - 2); ctx.lineTo(R2[0], R2[1] - 2); var n = 7; for (var k = n; k >= 0; k--) { var f = k / n, x = P[0] + (Q[0] - P[0]) * f, y = P[1] + (Q[1] - P[1]) * f - 6; ctx.lineTo(x, y + (k % 2 ? 4 : -1)); } ctx.closePath(); fillS('#fbfdff', 1.6); }
    face(dl, cl, r1, r2); ctx.beginPath(); ctx.moveTo(r2[0], r2[1] - 2); for (var k = 0; k <= 4; k++) { var f = k / 4; ctx.lineTo(cl[0] + (bl[0] - cl[0]) * f, cl[1] + (bl[1] - cl[1]) * f - 5 + (k % 2 ? 3 : 0)); } ctx.closePath(); fillS('#e6eef8', 1.6);
    ctx.restore();
    for (k = 1; k < 9; k++) { f = k / 9; var x = dl[0] + (cl[0] - dl[0]) * f, y = dl[1] + (cl[1] - dl[1]) * f, L = 4 + ((k * 7) % 5); poly([[x - 2, y], [x + 2, y], [x, y + L]]); fillS('#dff3ff', 1); }
  }
  function houseDeco(o, R) {
    if (xmasOn('neve_telhado')) roofSnow(R.dl, R.cl, R.bl, R.r1, R.r2);
    if (xmasOn('pisca_casa')) { lightString(R.dl, R.cl, 9, 4, 0); lightString(R.cl, R.bl, 5, 3, 4); }
  }
  function doorWreath(x, y) { ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = '#2f9e4f'; ctx.stroke(); [0.3, 1.5, 2.6, 3.7, 4.8].forEach(function (an) { ell(x + Math.cos(an) * 8, y + Math.sin(an) * 8, 1.7, 1.7); ctx.fillStyle = '#e23b30'; ctx.fill(); }); ell(x - 3.5, y + 8, 3.6, 2.4, -0.5); fillS('#e23b30', 1); ell(x + 3.5, y + 8, 3.6, 2.4, 0.5); fillS('#e23b30', 1); }

  /* ---------- cosméticos dos animais ---------- */
  function santaHat(x, y, s, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || -0.25); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-6, -16, 4, -20); ctx.quadraticCurveTo(14, -22, 16, -12); ctx.quadraticCurveTo(10, -14, 9, -6); ctx.lineTo(10, 0); ctx.closePath(); var g = ctx.createLinearGradient(-10, -20, 10, 0); g.addColorStop(0, '#ff5a46'); g.addColorStop(1, '#c4262a'); ctx.fillStyle = g; ctx.fill(); stroke(1.6);
    blob(16, -11, 4, 4, '#ffffff', 1.4);
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-12, -3, 24, 6, 3); else ctx.rect(-12, -3, 24, 6); fillS('#ffffff', 1.5);
    ctx.restore();
  }
  function headAcc(x, y, s, ang) { if (xmasOn('gorros')) santaHat(x, y, s, ang); }
  function neckAcc(x, y, s) {
    if (xmasOn('cachecois')) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 6, 9); fillS('#e23b30', 1.5); ctx.save(); ell(0, 0, 6, 9); ctx.clip(); ctx.fillStyle = '#ffffff'; for (var k = -2; k <= 2; k++) ctx.fillRect(-7, k * 4 - 1, 14, 2); ctx.restore(); ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(-7, 18); ctx.lineTo(-1, 19); ctx.lineTo(3, 7); ctx.closePath(); fillS('#e23b30', 1.3); ctx.beginPath(); ctx.rect(-7, 15, 6, 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
    if (xmasOn('sininhos')) { ctx.save(); ctx.translate(x + 2, y + 8); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-5, 4); ctx.quadraticCurveTo(-5, -5, 0, -5); ctx.quadraticCurveTo(5, -5, 5, 4); ctx.closePath(); ctx.fillStyle = lit(0, 0, 6, '#f2c230'); ctx.fill(); stroke(1.3); ell(0, 5, 1.6, 1.6); fillS('#8a6a10', 1); ctx.restore(); }
  }
  /* ---------- rena ---------- */
  function reindeerA(id, mv) {
    var g = graze(id, 8, mv), b = breath(id, 750), sw = Math.sin(WT / 400 + id) * 0.3;
    ctx.save(); ctx.translate(-26, -36); ctx.rotate(sw); blob(-3, 0, 5, 4, '#fff4e4', 1.4); ctx.restore();
    legA(-16, -legStep(mv, 0), 6, 22, '#7a4a28'); legA(12, -legStep(mv, 1), 6, 22, '#7a4a28');
    ctx.save(); ctx.translate(0, -32); ctx.scale(1, b); blob(-2, 0, 26, 13, '#a8743f', 2); ell(-2, 6, 16, 5); ctx.fillStyle = 'rgba(255,240,220,.45)'; ctx.fill(); ctx.restore();
    legA(-8, 1 - legStep(mv, 1), 6, 21, '#8a5530'); legA(20, 1 - legStep(mv, 0), 6, 21, '#8a5530');
    [-16, -8, 12, 20].forEach(function (lx) { ell(lx, -1, 3.8, 2.4); fillS('#2a1a10', 1.1); });
    ctx.save(); ctx.translate(22, -40); ctx.rotate(-0.1 + g * 0.85); ctx.translate(0, g * 6);
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-6, -10, 4, -14); ctx.lineTo(10, -8); ctx.quadraticCurveTo(4, 4, 2, 12); ctx.closePath(); ctx.fillStyle = lit(0, 0, 14, '#a8743f'); ctx.fill(); stroke(1.8);
    ell(0, 6, 5, 5); ctx.fillStyle = 'rgba(255,245,230,.6)'; ctx.fill();
    [[-1, 1], [1, -1]].forEach(function (sd, i) { ctx.save(); ctx.translate(4 + i * 6, -18); ctx.rotate(-0.3 + i * 0.4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, -12); ctx.lineTo(-9, -18); ctx.moveTo(-3, -12); ctx.lineTo(1, -20); ctx.lineTo(-1, -26); ctx.moveTo(1, -20); ctx.lineTo(6, -24); ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#e8d2a8'; ctx.stroke(); ctx.restore(); });
    ctx.save(); ctx.translate(2, -14); ctx.rotate(-0.9); ell(0, -4, 3, 6); fillS('#8a5530', 1.4); ctx.restore();
    blob(8, -6, 10, 9, '#b07a45', 1.9); ell(16, -2, 7, 6, 0.3); fillS('#c48a55', 1.6);
    var red = xmasOn('nariz'), pulse = 0.7 + 0.3 * Math.sin(WT / 300 + id);
    if (red) { ell(21, -3, 9 * pulse, 9 * pulse); ctx.fillStyle = 'rgba(255,60,60,.25)'; ctx.fill(); }
    blob(21, -3, 3.6, 3.2, red ? '#ff3030' : '#2a1a10', 1.2);
    eye(7, -9, 2.8, id, true); headAcc(6, -15, 0.65, -0.35); ctx.restore();
    neckAcc(20, -34, 0.85);
  }
  /* ---------- neve caindo (na tela) ---------- */
  var flakes = [];
  function drawSnowfall(dt) {
    if (!xmasOn('neve')) return;
    while (flakes.length < 140) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: 20 + Math.random() * 40, ph: Math.random() * 7 });
    var g = env(WT / 1000 - 0.6);
    ctx.fillStyle = '#ffffff';
    flakes.forEach(function (f) { f.y += f.v * dt; f.x += (Math.sin(WT / 1000 + f.ph) * 12 + g * 80) * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } if (f.x > W + 5) f.x = -5;
      ctx.globalAlpha = 0.85; ell(f.x, f.y, f.r, f.r); ctx.fill(); });
    ctx.globalAlpha = 1;
  }

  /* ---------- casa do jogador ---------- */
  function gableRoof(r, z, rise, ov, wall, c1, c2, c3) {
    var A = r.a, B = r.b, C = r.c, D = r.d, r1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - z - rise], r2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - z - rise];
    poly([[C[0], C[1] - z], [B[0], B[1] - z], r2]); fillS(wall, 2);
    var dl = [D[0] - ov, D[1] - z + ov * 0.6], cl = [C[0] + 2, C[1] - z + ov], bl = [B[0] + ov, B[1] - z + ov * 0.6];
    poly([dl, cl, r2, r1]); var g = ctx.createLinearGradient(r1[0], r1[1], cl[0], cl[1]); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fill(); stroke(2.2);
    ctx.strokeStyle = 'rgba(110,20,10,.4)'; ctx.lineWidth = 1.3; for (var k = 1; k < 6; k++) { var f = k / 6; ctx.beginPath(); ctx.moveTo(dl[0] + (r1[0] - dl[0]) * f, dl[1] + (r1[1] - dl[1]) * f); ctx.lineTo(cl[0] + (r2[0] - cl[0]) * f, cl[1] + (r2[1] - cl[1]) * f); ctx.stroke(); }
    poly([cl, bl, r2]); fillS(c3, 2.2);
    return { r1: r1, r2: r2, dl: dl, cl: cl, bl: bl };
  }
  function winIso(P, Q, f, z1, z2, w, lit2) {
    var p = [P[0] + (Q[0] - P[0]) * f, P[1] + (Q[1] - P[1]) * f], s = (Q[1] - P[1]) / (Q[0] - P[0]), pts = [[p[0], p[1] - z1], [p[0] + w, p[1] - z1 + w * s], [p[0] + w, p[1] - z2 + w * s], [p[0], p[1] - z2]];
    poly([[pts[0][0] - 3, pts[0][1] + 2 - 3 * s], [pts[1][0] + 3, pts[1][1] + 2 + 3 * s], [pts[2][0] + 3, pts[2][1] - 2 + 3 * s], [pts[3][0] - 3, pts[3][1] - 2 - 3 * s]]); fillS('#fffaf0', 1.6);
    poly(pts); fillS(lit2, 1.6);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p[0] + w / 2, p[1] - z1 + w / 2 * s); ctx.lineTo(p[0] + w / 2, p[1] - z2 + w / 2 * s); ctx.moveTo(p[0], p[1] - (z1 + z2) / 2); ctx.lineTo(p[0] + w, p[1] - (z1 + z2) / 2 + w * s); ctx.stroke();
    poly([[p[0] - 2, p[1] - z2 + 2 - 2 * s], [p[0] + w + 2, p[1] - z2 + 2 + (w + 2) * s], [p[0] + w + 2, p[1] - z2 + 7 + (w + 2) * s], [p[0] - 2, p[1] - z2 + 7 - 2 * s]]); fillS('#9a6232', 1.3);
    [0.25, 0.55, 0.85].forEach(function (q, i) { blob(p[0] + w * q, p[1] - z2 + 2 + w * q * s, 3, 3, ['#ff6fa5', '#ffd23f', '#b57cff'][i], 1.1); });
  }
  function drawHouse(o, now, night) {
    var c0 = iso(o.x + 1, o.y + 1); shadow(c0[0] + 8, c0[1] + 16, 84, 32);
    var z = 66, r = box(o.x + 0.12, o.y + 0.12, 1.76, 1.76, z, null, '#f6e7c8', '#e2c9a0');
    poly([r.d, r.c, [r.c[0], r.c[1] - 10], [r.d[0], r.d[1] - 10]]); fillS('#c9b79a', 1.6); poly([r.c, r.b, [r.b[0], r.b[1] - 10], [r.c[0], r.c[1] - 10]]); fillS('#b3a184', 1.6);
    var lit2 = night ? '#ffd98a' : '#9fd6f0';
    var top = gableRoof(r, z, 46, 10, '#ead5ae', '#ff6a50', '#c23d2c', '#9a2f24'); houseDeco(o, top);
    var ch = [top.r2[0] - 30, top.r2[1] + 10]; ctx.beginPath(); ctx.rect(ch[0], ch[1] - 26, 15, 30); fillS('#b98a6a', 1.8); ctx.beginPath(); ctx.rect(ch[0] - 2, ch[1] - 31, 19, 6); fillS('#8a6a50', 1.8);
    for (var s = 0; s < 4; s++) { var t = ((now / 2600) + s / 4) % 1; ell(ch[0] + 7 + Math.sin(t * 6 + s) * 5 + t * 16 + wind(o.x, o.y) * 30 * t, ch[1] - 36 - t * 50, 6 + t * 10, 6 + t * 10); ctx.fillStyle = 'rgba(245,245,245,' + (0.7 * (1 - t)) + ')'; ctx.fill(); }
    winIso(r.d, r.c, 0.1, 50, 28, 18, lit2); winIso(r.d, r.c, 0.68, 50, 28, 18, lit2); winIso(r.c, r.b, 0.38, 50, 28, 16, lit2);
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2];
    ctx.beginPath(); ctx.moveTo(m[0] - 11, m[1] - 5); ctx.lineTo(m[0] - 11, m[1] - 36); ctx.quadraticCurveTo(m[0] + 1, m[1] - 50, m[0] + 12, m[1] - 24); ctx.lineTo(m[0] + 12, m[1] + 6); ctx.closePath(); fillS('#8a5530', 2);
    ell(m[0] + 6, m[1] - 14, 1.8, 1.8); ctx.fillStyle = '#ffd23f'; ctx.fill(); if (xmasOn('casa_guirlanda')) doorWreath(m[0] + 1, m[1] - 26);
    poly([[m[0] - 16, m[1] - 2], [m[0] + 16, m[1] + 14], [m[0] + 24, m[1] + 10], [m[0] - 8, m[1] - 6]]); fillS('#d9c4a0', 1.5);
  }
  /* ---------- celeiro de madeira + caixa de correio ---------- */
  function drawBarn(o, now) {
    var x = o.x, y = o.y, c = iso(x + 1, y + 1); shadow(c[0] + 8, c[1] + 14, 80, 30);
    var z = 62, r = box(x + 0.08, y + 0.08, 1.84, 1.84, z, null, '#c9864a', '#a46632');
    ctx.strokeStyle = 'rgba(90,45,15,.4)'; ctx.lineWidth = 1.2;
    for (var k = 1; k < 10; k++) { var f = k / 10, p = [r.d[0] + (r.c[0] - r.d[0]) * f, r.d[1] + (r.c[1] - r.d[1]) * f]; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2); ctx.lineTo(p[0], p[1] - z + 2); ctx.stroke(); p = [r.c[0] + (r.b[0] - r.c[0]) * f, r.c[1] + (r.b[1] - r.c[1]) * f]; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2); ctx.lineTo(p[0], p[1] - z + 2); ctx.stroke(); }
    var A = r.a, B = r.b, C = r.c, D = r.d, rise = 44, r1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - z - rise], r2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - z - rise];
    poly([[C[0], C[1] - z], [B[0], B[1] - z], r2]); ctx.fillStyle = '#b27040'; ctx.fill(); stroke(2);
    var ov = 9, dl = [D[0] - ov, D[1] - z + ov * 0.6], cl = [C[0] + 2, C[1] - z + ov], bl = [B[0] + ov, B[1] - z + ov * 0.6];
    poly([dl, cl, r2, r1]); var g = ctx.createLinearGradient(r1[0], r1[1], cl[0], cl[1]); g.addColorStop(0, '#e2553e'); g.addColorStop(1, '#b3392a'); ctx.fillStyle = g; ctx.fill(); stroke(2.2);
    ctx.strokeStyle = 'rgba(110,20,10,.45)'; ctx.lineWidth = 1.3; for (k = 1; k < 6; k++) { f = k / 6; ctx.beginPath(); ctx.moveTo(dl[0] + (r1[0] - dl[0]) * f, dl[1] + (r1[1] - dl[1]) * f); ctx.lineTo(cl[0] + (r2[0] - cl[0]) * f, cl[1] + (r2[1] - cl[1]) * f); ctx.stroke(); }
    poly([cl, bl, r2]); ctx.fillStyle = '#8e2c20'; ctx.fill(); stroke(2.2);
    if (xmasOn('neve_telhado')) roofSnow(dl, cl, bl, r1, r2); if (xmasOn('pisca_celeiro')) { lightString(dl, cl, 9, 4, 2); lightString(cl, bl, 5, 3, 6); }
    var m = [(D[0] + C[0]) / 2, (D[1] + C[1]) / 2], dw = 22, dh = 42, door = [[m[0] - dw, m[1] - dw / 2], [m[0] + dw, m[1] + dw / 2], [m[0] + dw, m[1] + dw / 2 - dh], [m[0] - dw, m[1] - dw / 2 - dh]];
    poly(door); fillS('#8a4a22', 2); ctx.strokeStyle = '#f3e2c0'; ctx.lineWidth = 3.5; poly(door); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(door[0][0], door[0][1]); ctx.lineTo(door[2][0], door[2][1]); ctx.moveTo(door[1][0], door[1][1]); ctx.lineTo(door[3][0], door[3][1]); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[0], m[1] - dh); ctx.stroke();
    var w = [m[0] + 2, m[1] - 68]; poly([[w[0] - 9, w[1] - 4], [w[0] + 9, w[1] + 5], [w[0] + 9, w[1] - 11], [w[0] - 9, w[1] - 20]]); fillS('#3a2416', 1.8);
    ell(w[0], w[1] - 2, 7, 3.5, 0.45); ctx.fillStyle = '#f2c94c'; ctx.fill();
    var mb = iso(x + 2.3, y + 2.1); drawMailbox(mb[0], mb[1]);
    if (invCount()) bubble(m[0], m[1] - 62, '📦', now);
  }
  function drawMailbox(px, py) {
    shadow(px, py, 9, 4); ctx.beginPath(); ctx.rect(px - 2.5, py - 30, 5, 30); fillS('#8a5a30', 1.6);
    poly([[px - 12, py - 30], [px + 9, py - 26], [px + 9, py - 40], [px - 12, py - 44]]); fillS('#4a78c8', 1.8);
    ctx.beginPath(); ctx.moveTo(px - 12, py - 44); ctx.quadraticCurveTo(px - 3, py - 55, px + 9, py - 40); ctx.closePath(); fillS('#5e8fe0', 1.8);
    ell(px - 12, py - 38, 3.5, 6); fillS('#3a62a8', 1.4);
    var up = invCount() > 0; ctx.save(); ctx.translate(px + 7, py - 35); ctx.rotate(up ? 0 : 1.3); ctx.beginPath(); ctx.rect(-1.3, -17, 2.6, 17); fillS('#e23b30', 1.2); ctx.beginPath(); ctx.rect(-1.3, -17, 9, 6); fillS('#e23b30', 1.2); ctx.restore();
  }
  /* ---------- cerca rústica ---------- */
  function hrand(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function postAt(x, y, i) { var p = iso(x, y), h = 28 + hrand(i) * 9, tilt = (hrand(i + 7) - 0.5) * 0.12;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(tilt); poly([[-4, 0], [4, 0], [4, -h], [0, -h - 4], [-4, -h]]); var g = ctx.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#c99258'); g.addColorStop(1, '#8a5a30'); ctx.fillStyle = g; ctx.fill(); stroke(1.8); ctx.restore(); }
  function railLine(a, b, i) { [11, 22].forEach(function (h, k) { var j0 = (hrand(i * 3 + k) - 0.5) * 5, j1 = (hrand(i * 3 + k + 1) - 0.5) * 5;
    poly([[a[0], a[1] - h + j0 - 2.6], [b[0], b[1] - h + j1 - 2.6], [b[0], b[1] - h + j1 + 2.6], [a[0], a[1] - h + j0 + 2.6]]); ctx.fillStyle = k ? '#c08650' : '#b07842'; ctx.fill(); stroke(1.6); }); }
  function drawPenBase(o, d, col) {
    var Q = [iso(o.x, o.y), iso(o.x + d.w, o.y), iso(o.x + d.w, o.y + d.h), iso(o.x, o.y + d.h)]; poly(Q);
    ctx.fillStyle = o.t === 'chiqueiro' ? 'rgba(140,90,40,.45)' : o.t === 'galinheiro' ? 'rgba(220,180,90,.35)' : 'rgba(190,150,70,.18)'; ctx.fill();
    if (o.t === 'chiqueiro') { var mud = iso(o.x + d.w * 0.55, o.y + d.h * 0.55); ell(mud[0], mud[1], 34, 14); ctx.fillStyle = 'rgba(110,65,30,.6)'; ctx.fill(); }
    if (o.t === 'galinheiro') { var r = rnd(o.id || 3); ctx.fillStyle = 'rgba(240,200,90,.8)'; for (var k = 0; k < 14; k++) { var q = iso(o.x + r() * d.w, o.y + r() * d.h); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(r() * 3); ctx.fillRect(-4, -0.8, 8, 1.6); ctx.restore(); } }
  }
  function drawPenFence(o, d, front) {
    var A = [o.x, o.y], B = [o.x + d.w, o.y], C = [o.x + d.w, o.y + d.h], D = [o.x, o.y + d.h], seed = (o.id || 1) * 13;
    function side(P, Q, n) { for (var k = 0; k < n; k++) { var f0 = k / n, f1 = (k + 1) / n, p0 = [P[0] + (Q[0] - P[0]) * f0, P[1] + (Q[1] - P[1]) * f0], p1 = [P[0] + (Q[0] - P[0]) * f1, P[1] + (Q[1] - P[1]) * f1]; railLine(iso(p0[0], p0[1]), iso(p1[0], p1[1]), seed + k); postAt(p0[0], p0[1], seed + k); postAt(p1[0], p1[1], seed + k + 1); seed += 3; } }
    if (front) { side(D, C, d.w); side(C, B, d.h); } else { side(A, B, d.w); side(A, D, d.h); }
  }
  function drawCoop(x, y) {
    var r = box(x + 0.15, y + 0.12, 0.8, 0.8, 34, null, '#f2d8a0', '#ddbf84');
    ctx.strokeStyle = 'rgba(120,80,30,.3)'; ctx.lineWidth = 1.1; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(r.d[0], r.d[1] - k * 8.5); ctx.lineTo(r.c[0], r.c[1] - k * 8.5); ctx.stroke(); }
    thatch(r, 34, 20, 6);
    var m = [(r.d[0] + r.c[0]) / 2, (r.d[1] + r.c[1]) / 2]; ell(m[0], m[1] - 16, 6.5, 7); fillS('#3a2416', 1.6);
    ctx.beginPath(); ctx.moveTo(m[0] - 4, m[1] - 9); ctx.lineTo(m[0] + 12, m[1] + 6); ctx.lineWidth = 5; ctx.strokeStyle = '#8a5a30'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(m[0] - 4, m[1] - 9); ctx.lineTo(m[0] + 12, m[1] + 6); stroke(1.2);
  }
  function drawShed(o, d, wall, wall2, roofc) {
    var r = box(o.x + d.w - 1.05, o.y + 0.1, 0.95, 0.95, 40, null, o.t === 'curral' ? '#c9864a' : '#d29a62', o.t === 'curral' ? '#a46632' : '#b07a46');
    ctx.strokeStyle = 'rgba(90,45,15,.35)'; ctx.lineWidth = 1.1; for (var k = 1; k < 6; k++) { var f = k / 6, p = [r.d[0] + (r.c[0] - r.d[0]) * f, r.d[1] + (r.c[1] - r.d[1]) * f]; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 2); ctx.lineTo(p[0], p[1] - 38); ctx.stroke(); }
    if (o.t === 'curral') { var A = r.a, B = r.b, C = r.c, D = r.d, z = 40, r1 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - z - 22], r2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - z - 22];
      poly([[C[0], C[1] - z], [B[0], B[1] - z], r2]); fillS('#b27040', 1.8); poly([[D[0] - 6, D[1] - z + 4], [C[0], C[1] - z + 6], r2, r1]); fillS('#d4553e', 2); poly([[C[0], C[1] - z + 6], [B[0] + 6, B[1] - z + 4], r2]); fillS('#9a2f24', 2); }
    else thatch(r, 40, 20, 6);
  }
  function drawTrough(o, d) {
    var p = iso(o.x + 0.65, o.y + d.h - 0.45); shadow(p[0], p[1], 22, 7);
    poly([[p[0] - 20, p[1] - 10], [p[0] + 6, p[1] + 3], [p[0] + 20, p[1] - 4], [p[0] + 20, p[1] - 14], [p[0] - 6, p[1] - 27], [p[0] - 20, p[1] - 20]]); fillS('#9a6232', 1.8);
    var pc = S.care && S.care.pens && S.care.pens[o.id], dry = pc && lvl(pc.w, CARE.agua, agora()) < 35;
    poly([[p[0] - 16, p[1] - 19], [p[0] + 6, p[1] - 8], [p[0] + 16, p[1] - 13], [p[0] - 6, p[1] - 24]]); fillS(dry ? '#7a5636' : o.t === 'galinheiro' ? '#e8c35a' : '#6fb6e8', 1.4); if (dry && o.id) bubble(p[0], p[1] - 30, '💧', WT, '#e8f6ff');
    if (o.t === 'curral') { var b = iso(o.x + 1.5, o.y + d.h - 0.35); bucket(b[0], b[1]); }
    if (o.t === 'galinheiro') { var n = iso(o.x + 0.45, o.y + 0.55); nest(n[0], n[1]); }
  }
  function bucket(x, y) { shadow(x, y, 12, 5); ctx.beginPath(); ctx.moveTo(x - 10, y - 18); ctx.lineTo(x - 7, y); ctx.quadraticCurveTo(x, y + 4, x + 7, y); ctx.lineTo(x + 10, y - 18); ctx.closePath(); var g = ctx.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#e8eef4'); g.addColorStop(0.4, '#b8c4d0'); g.addColorStop(1, '#7d8a98'); ctx.fillStyle = g; ctx.fill(); stroke(1.8); ell(x, y - 18, 10, 3.6); fillS('#fbfbf6', 1.8); ctx.beginPath(); ctx.moveTo(x - 10, y - 18); ctx.quadraticCurveTo(x, y - 32, x + 10, y - 18); stroke(1.6); }
  function nest(px, py) {
    shadow(px, py, 20, 7); ell(px, py - 4, 20, 9); fillS('#c99a45', 2);
    ctx.strokeStyle = 'rgba(120,80,20,.6)'; ctx.lineWidth = 1.2; for (var k = 0; k < 12; k++) { var a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * 13, py - 4 + Math.sin(a) * 5.5); ctx.lineTo(px + Math.cos(a + 0.5) * 19, py - 4 + Math.sin(a + 0.5) * 8.5); ctx.stroke(); }
    ell(px, py - 6, 13, 5.5); ctx.fillStyle = '#8a6326'; ctx.fill();
    [[-5, -8], [5, -9], [0, -5]].forEach(function (e, i) { blob(px + e[0], py + e[1], 4.5, 6, i === 1 ? '#f2dcc0' : '#fffaf0', 1.4); });
    ctx.beginPath(); ctx.ellipse(px, py - 4, 20, 9, 0, 0.15, Math.PI - 0.15); ctx.lineWidth = 5; ctx.strokeStyle = '#d9aa52'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(px, py - 4, 20, 9, 0, 0.15, Math.PI - 0.15); stroke(1.3);
  }

  /* ---------- animais cartoon ---------- */
  function blinkA(id) { return ((WT / 1000 + id * 1.37) % (3.6 + (id % 5) * 0.3)) < 0.14; }
  function eye(x, y, r, id, white) {
    if (blinkA(id)) { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 0.7, x + r, y); stroke(1.5); return; }
    if (white) { ell(x, y, r, r * 1.1); fillS('#fff', 1.3); ell(x + r * 0.25, y + r * 0.1, r * 0.6, r * 0.7); ctx.fillStyle = '#1d140c'; ctx.fill(); } else { ell(x, y, r * 0.7, r * 0.8); ctx.fillStyle = '#1d140c'; ctx.fill(); }
    ell(x + r * 0.05, y - r * 0.3, r * 0.25, r * 0.25); ctx.fillStyle = '#fff'; ctx.fill();
  }
  function breath(id, sp) { return 1 + Math.sin(WT / (sp || 650) + id) * 0.025; }
  function legA(x, y, w, h, c) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h, w, h, w / 2); else ctx.rect(x - w / 2, y - h, w, h); fillS(c, 1.7); }
  function graze(id, period, moving) { if (moving) return 0; var t = ((WT / 1000 + id * 2.1) % period) / period; return t < 0.55 ? Math.min(1, Math.sin(t / 0.55 * Math.PI) * 1.6) : 0; }
  function legStep(moving, k) { return moving ? Math.max(0, Math.sin(WT / 90 + k * Math.PI)) * 4 : 0; }
  function drawAnimalAt(t, px, py, now, moving, face, id) {
    var big = t === 'vaca' || t === 'burro';
    shadow(px, py, t === 'galinha' ? 13 : big ? 32 : 24, t === 'galinha' ? 5 : big ? 10 : 8);
    var bob = moving ? Math.abs(Math.sin(WT / 120 + id)) * 2 : 0;
    FACE = face; ctx.save(); ctx.translate(px, py - bob); ctx.scale(face * 0.82, 0.82);
    if (t === 'vaca') cowA(id, moving); else if (t === 'ovelha') sheepA(id, moving); else if (t === 'galinha') henA(id, moving); else if (t === 'porco') pigA(id, moving); else if (t === 'cachorro') dogA(id, moving); else if (t === 'rena') reindeerA(id, moving); else if (t === 'burro') donkeyA(id, moving);
    ctx.restore(); FACE = 1;
  }
  function tailLine(x, y, ang, len, col, tip) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, len * 0.5, -2, len); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke(); if (tip) { ell(-2, len + 2, 3.4, 5.5); fillS(tip, 1.3); } ctx.restore(); }
  function cowA(id, mv) {
    var g = graze(id, 7, mv), b = breath(id, 900), sw = Math.sin(WT / 520 + id) * 0.4, chew = g > 0.7 ? Math.sin(WT / 110) * 1.5 : 0;
    tailLine(-30, -42, 0.25 + sw, 26, '#f6f2ea', '#2a2420');
    legA(-20, -legStep(mv, 0), 8, 22, '#ece6dc'); legA(16, -legStep(mv, 1), 8, 22, '#ece6dc');
    ctx.save(); ctx.translate(0, -34); ctx.scale(1, b); blob(-2, 0, 32, 17, '#faf7f0', 0);
    ctx.save(); ell(-2, 0, 31, 16); ctx.clip(); [[-16, -6, 10, 8], [6, 4, 9, 7], [14, -10, 7, 5], [-24, 8, 7, 6]].forEach(function (s) { ell(s[0], s[1], s[2], s[3], 0.4); ctx.fillStyle = '#2b2522'; ctx.fill(); }); ctx.restore();
    ell(-2, 0, 32, 17); stroke(2.2); ell(-6, 15, 7, 4); fillS('#f6a9b4', 1.5); ctx.restore();
    legA(-12, 1 - legStep(mv, 1), 8, 21, '#f6f2ea'); legA(24, 1 - legStep(mv, 0), 8, 21, '#f6f2ea');
    ctx.save(); ctx.translate(28, -42); ctx.rotate(g * 0.95); ctx.translate(0, g * 4); ell(-2, 2, 9, 12); ctx.fillStyle = '#f2ede4'; ctx.fill();
    ctx.translate(10, 10); ell(-10, -14, 5, 3, -0.4); fillS('#2b2522', 1.5); ell(10, -14, 5, 3, 0.4); fillS('#f6f2ea', 1.5);
    ctx.beginPath(); ctx.moveTo(-5, -17); ctx.quadraticCurveTo(-9, -25, -4, -27); stroke(3); ctx.beginPath(); ctx.moveTo(-5, -17); ctx.quadraticCurveTo(-9, -25, -4, -27); ctx.lineWidth = 2; ctx.strokeStyle = '#f0e2b6'; ctx.stroke();
    blob(0, -6, 13, 12, '#faf7f0', 2); ell(-4, -10, 6, 5, 0.3); ctx.fillStyle = '#2b2522'; ctx.fill();
    ell(6, 6 + chew * 0.3, 10, 7.5, 0.2); fillS('#f6a9b4', 1.8); ell(4, 6, 1.5, 2); ell(9, 5, 1.5, 2); ctx.fillStyle = '#9a4a5a'; ctx.fill();
    eye(2, -8, 3.2, id, true); headAcc(-2, -16, 0.9, -0.25); ctx.restore(); neckAcc(22, -30, 1);
  }
  function sheepA(id, mv) {
    var g = graze(id, 6, mv), b = breath(id, 700), wig = Math.sin(WT / 160) * 0.3;
    legA(-12, -legStep(mv, 0), 5, 14, '#3a3338'); legA(10, -legStep(mv, 1), 5, 14, '#3a3338');
    ctx.save(); ctx.translate(0, -24); ctx.scale(b, b);
    [[-16, 2, 10], [-6, -6, 12], [8, -6, 12], [16, 2, 10], [-10, 6, 10], [4, 6, 11], [0, -10, 10], [-18, -4, 8]].forEach(function (c) { blob(c[0], c[1], c[2], c[2], '#f7f3ea', 1.7); });
    ctx.save(); ctx.translate(-22, 0); ctx.rotate(wig); blob(-3, 0, 5, 5, '#f7f3ea', 1.5); ctx.restore(); ctx.restore();
    legA(-6, 1 - legStep(mv, 1), 5, 13, '#433a40'); legA(16, 1 - legStep(mv, 0), 5, 13, '#433a40');
    ctx.save(); ctx.translate(22, -30); ctx.rotate(g * 0.9); ctx.translate(0, g * 6);
    ctx.save(); ctx.translate(-2, -2); ctx.rotate(-0.6); ell(-6, 0, 7, 3.5); fillS('#3e3539', 1.5); ctx.restore();
    blob(4, 2, 9, 11, '#3e3539', 1.8, 0.3); blob(0, -7, 8, 6, '#f7f3ea', 1.5);
    ctx.save(); ctx.translate(10, -2); ctx.rotate(0.5); ell(4, 0, 6, 3); fillS('#3e3539', 1.5); ctx.restore();
    eye(7, 0, 2.8, id, true); headAcc(3, -11, 0.75, -0.2); ctx.restore(); neckAcc(18, -26, 0.8);
  }
  function henA(id, mv) {
    var t = (WT / 1000 + id * 0.7) % 2.2, peck = !mv && t < 0.5 ? Math.sin(t / 0.5 * Math.PI * 2) * 0.5 + 0.5 : 0, st = mv ? Math.sin(WT / 70) * 2.5 : 0;
    ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-4 + st, 0); ctx.lineTo(-8 + st, 1); ctx.moveTo(3, -6); ctx.lineTo(3 - st, 0); ctx.lineTo(7 - st, 1); ctx.stroke();
    ctx.save(); ctx.translate(-12, -16); ctx.rotate(-0.5 + Math.sin(WT / 300 + id) * 0.06); [[0, -6, 6], [-4, -3, 5], [3, -8, 4]].forEach(function (f) { ell(f[0], f[1], f[2], f[2] * 1.5, -0.3); fillS('#f4f0e6', 1.5); }); ctx.restore();
    ctx.save(); ctx.translate(0, -14); ctx.scale(1, breath(id, 400)); blob(0, 0, 13, 10, '#fffdf8', 2); ell(-3, 0, 7, 5, -0.3); ctx.fillStyle = 'rgba(200,190,170,.4)'; ctx.fill(); ell(-3, 0, 7, 5, -0.3); stroke(1.2); ctx.restore();
    ctx.save(); ctx.translate(9, -22); ctx.rotate(peck * 1.25); ctx.translate(peck * 3, peck * 4);
    blob(0, -4, 7, 7, '#fffdf8', 1.8);
    ell(-1, -12, 3, 3.4); fillS('#e5302a', 1.3); ell(3, -11.5, 2.8, 3.2); fillS('#e5302a', 1.3); ell(-4.5, -10, 2.4, 2.8); fillS('#e5302a', 1.3);
    poly([[6, -5], [13, -3], [6, -1]]); fillS('#f5b230', 1.4); ell(5, 2, 2.2, 3); fillS('#e5302a', 1.1);
    eye(2, -5, 2.2, id, false); headAcc(0, -10, 0.5, -0.2); ctx.restore(); neckAcc(7, -17, 0.5);
  }
  function pigA(id, mv) {
    var t = (WT / 1000 + id * 0.4) % 3, root = !mv && t < 2 ? Math.abs(Math.sin(t * Math.PI * 2.5)) : 0, b = breath(id, 450), tail = WT / 200;
    ctx.save(); ctx.translate(-22, -20); ctx.beginPath(); for (var k = 0; k <= 12; k++) { var a = k / 12 * TAU * 1.3 + tail, r = 2 + k * 0.35; ctx[k ? 'lineTo' : 'moveTo'](-r * Math.cos(a) - k * 0.5, r * Math.sin(a) - k * 0.4); } ctx.lineWidth = 4.5; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#f59fb0'; ctx.stroke(); ctx.restore();
    legA(-12, -legStep(mv, 0), 6, 11, '#ee8fa2'); legA(10, -legStep(mv, 1), 6, 11, '#ee8fa2');
    ctx.save(); ctx.translate(0, -18); ctx.scale(1, b); blob(-1, 0, 23, 13, '#f9b2c0', 2.1); ctx.restore();
    legA(-6, 1 - legStep(mv, 1), 6, 10, '#f4a2b3'); legA(16, 1 - legStep(mv, 0), 6, 10, '#f4a2b3');
    ctx.save(); ctx.translate(20, -22); ctx.rotate(root * 0.55); ctx.translate(0, root * 5);
    ctx.save(); ctx.translate(-4, -8); ctx.rotate(-0.5); poly([[-4, 2], [2, -9], [6, 2]]); fillS('#f29aac', 1.6); ctx.restore();
    blob(2, 0, 11, 10, '#fbb8c5', 2);
    ctx.save(); ctx.translate(6, -7); ctx.rotate(0.4); poly([[-3, 3], [4, -8], [7, 3]]); fillS('#f29aac', 1.6); ctx.restore();
    ell(12, 4, 5, 6, 0.2); fillS('#f58ea2', 1.6); ell(11, 2.5, 1.1, 1.6); ell(13.5, 5, 1.1, 1.6); ctx.fillStyle = '#b0506a'; ctx.fill();
    eye(5, -2, 2.6, id, true); headAcc(2, -9, 0.75, -0.25); ctx.restore(); neckAcc(16, -18, 0.7);
    if (root > 0.92 && Math.random() < 0.25) dirtFx.push({ id: id, ox: 30 * FACE, oy: -2, vx: (1 + Math.random() * 2) * FACE, vy: -2.5 - Math.random() * 2, t: WT });
  }
  var dirtFx = [];
  function dogA(id, mv) {
    var b = breath(id, 500), wag = Math.sin(WT / 70) * 0.55, pant = Math.sin(WT / 120) * 1.2;
    ctx.save(); ctx.translate(-18, -26); ctx.rotate(-0.9 + wag); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -10, 2, -18); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = '#2b2b30'; ctx.stroke(); ctx.restore();
    legA(-12, -legStep(mv, 0), 6, 16, '#26262b'); legA(10, -legStep(mv, 1), 6, 16, '#26262b');
    ctx.save(); ctx.translate(0, -20); ctx.scale(1, b); blob(-2, 0, 19, 11, '#34343a', 2); ctx.restore();
    legA(-6, 1 - legStep(mv, 1), 6, 15, '#2e2e34'); legA(14, 1 - legStep(mv, 0), 6, 15, '#2e2e34');
    ctx.save(); ctx.translate(16, -34);
    ell(-1, 9, 8, 3.2, 0.2); fillS('#2f6fe0', 1.5); ell(2, 12, 2.4, 2.4); fillS('#f4c430', 1.1);
    blob(2, -2, 12, 11, '#3a3a41', 2);
    ctx.save(); ctx.translate(-6, -6); ctx.rotate(0.3 + Math.sin(WT / 1300) * 0.08); ell(0, 6, 5, 10, 0.25); fillS('#232328', 1.8); ctx.restore();
    blob(12, 4, 8, 6, '#46464e', 1.8); ell(19, 1, 3.4, 2.6); fillS('#111', 1.1);
    ell(15, 10, 3.5, 3 + pant * 0.4); fillS('#f27a8a', 1.3); eye(7, -4, 3, id, true); headAcc(1, -12, 0.8, -0.3); ctx.restore(); neckAcc(14, -25, 0.7);
  }
  function donkeyA(id, mv) {
    var b = breath(id, 800), sw = Math.sin(WT / 600) * 0.35, ear = Math.max(0, Math.sin(WT / 400 + 3)) > 0.97 ? 0.35 : 0, g = graze(id, 9, mv);
    tailLine(-26, -40, 0.35 + sw, 26, '#8c4128', '#3a2016');
    legA(-18, -legStep(mv, 0), 7, 24, '#8c4128'); legA(14, -legStep(mv, 1), 7, 24, '#8c4128');
    ctx.save(); ctx.translate(0, -34); ctx.scale(1, b); blob(-2, 0, 30, 15, '#a6502f', 2.1); ell(-2, 6, 18, 6); ctx.fillStyle = 'rgba(255,230,210,.3)'; ctx.fill(); ctx.restore();
    legA(-10, 1 - legStep(mv, 1), 7, 23, '#9a4a2c'); legA(22, 1 - legStep(mv, 0), 7, 23, '#9a4a2c');
    [-18, -10, 14, 22].forEach(function (lx) { ell(lx, -1, 4.2, 2.5); fillS('#3a2016', 1.1); });
    ctx.save(); ctx.translate(26, -44); ctx.rotate(-0.15 + g * 0.8); ctx.translate(0, g * 6);
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-10, -14, 4, -18); ctx.lineTo(12, -10); ctx.quadraticCurveTo(4, 4, 0, 14); ctx.closePath(); ctx.fillStyle = lit(0, 0, 16, '#a6502f'); ctx.fill(); stroke(2);
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.quadraticCurveTo(-8, -12, 2, -18); ctx.lineWidth = 5; ctx.strokeStyle = '#4a2616'; ctx.stroke();
    ctx.save(); ctx.translate(2, -18); ctx.rotate(-0.4 - ear); ell(0, -10, 4, 12); fillS('#a6502f', 1.8); ell(0, -10, 2, 8); ctx.fillStyle = '#e8a090'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(8, -16); ctx.rotate(0.15 + ear * 0.5); ell(0, -10, 4, 12); fillS('#9a4a2c', 1.8); ctx.restore();
    blob(10, -6, 12, 10, '#ad5634', 2); ell(20, 0, 9, 8, 0.3); fillS('#f4ece2', 1.8); ell(24, -1, 1.4, 2); ctx.fillStyle = '#5a3a2a'; ctx.fill();
    eye(8, -9, 3.2, id, true); headAcc(10, -15, 0.8, -0.2); ctx.restore(); neckAcc(24, -38, 0.9);
  }
  /* bichos do pátio: cachorro perto da casinha e burro perto do celeiro (enfeite, não produzem) */
  var yard = {};
  function yardPets(list, dt) {
    var dh = S.objs.filter(function (o) { return o.t === 'casinha'; })[0], cel = S.objs.filter(function (o) { return o.t === 'celeiro'; })[0];
    [[dh, 'cachorro', 901, 0.9, 1.5, 1.2], [cel, 'burro', 902, -0.6, 2.4, 0.35]].forEach(function (c) {
      if (!c[0]) return; var o = c[0], P = yard[c[2]];
      if (!P) P = yard[c[2]] = { id: c[2], t: c[1], x: o.x + c[3], y: o.y + c[4], hx: o.x + c[3], hy: o.y + c[4], face: 1 }, P.tx = P.x, P.ty = P.y;
      var dist = Math.hypot(P.tx - P.x, P.ty - P.y);
      if (dist < 0.02) { if (Math.random() < 0.004) { P.tx = P.hx + (Math.random() - 0.5) * 1.6; P.ty = P.hy + (Math.random() - 0.5) * 1.2; } }
      else { var spd = c[5] * dt, nx = P.x + (P.tx - P.x) / dist * Math.min(dist, spd), ny = P.y + (P.ty - P.y) / dist * Math.min(dist, spd), fc = (nx - P.x) - (ny - P.y); if (Math.abs(fc) > 1e-4) P.face = fc > 0 ? 1 : -1; P.x = nx; P.y = ny; }
      list.push({ d: P.x + P.y - 0.5, pet: P });
    });
  }
  function drawPet(P) { var p = iso(P.x, P.y), hp = P.happy != null && WT - P.happy < 1800 ? Math.abs(Math.sin((WT - P.happy) / 110)) * 9 : 0; drawAnimalAt(P.t, p[0], p[1] - hp, WT, hp > 0 || Math.hypot(P.tx - P.x, P.ty - P.y) > 0.02, P.face, P.id); }
  function drawDirtFx() { dirtFx = dirtFx.filter(function (d) { var a = (WT - d.t) / 600; if (a > 1) return false; var L = live[d.id]; if (!L) return false; var p = iso(L.x, L.y); ell(p[0] + d.ox + d.vx * a * 12, p[1] + d.oy + d.vy * a * 12 + a * a * 30, 2.4, 2); ctx.fillStyle = 'rgba(120,75,35,' + (1 - a) + ')'; ctx.fill(); return true; }); }
  /* folhas voando nas rajadas */
  var flyers = [];
  function drawFlyers() {
    var g = env(WT / 1000 - 0.6);
    if (g > 0.35 && Math.random() < 0.15) { var sy = iso(0, Math.random() * N); flyers.push({ x: sy[0] - 80, y: sy[1] - 40 - Math.random() * 80, vx: 4 + Math.random() * 3, s: Math.random() * TAU, c: Math.random() < 0.5 ? '#6cc24a' : '#e8c35a', t: WT }); }
    flyers = flyers.filter(function (f) { var a = (WT - f.t) / 1000; if (a > 4) return false; var x = f.x + a * f.vx * 60, y = f.y + Math.sin(a * 4 + f.s) * 14 + a * 10;
      ctx.save(); ctx.globalAlpha = Math.min(1, 4 - a); ctx.translate(x, y); ctx.rotate(a * 6 + f.s); ell(0, 0, 5, 2.6); fillS(f.c, 1.1); ctx.restore(); return true; });
  }
  function drawSign(x, y) {
    var p = iso(x, y), pr = lotPrice(), a = wind(x, y) * 0.15; shadow(p[0], p[1], 14, 5);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.beginPath(); ctx.rect(-3, -34, 6, 34); fillS('#9a6232', 1.8);
    poly([[-32, -60], [32, -56], [32, -30], [-32, -34]]); var g = ctx.createLinearGradient(0, -60, 0, -30); g.addColorStop(0, '#e0a463'); g.addColorStop(1, '#b97a40'); ctx.fillStyle = g; ctx.fill(); stroke(2);
    ctx.font = 'bold 12px "Trebuchet MS", system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a3013'; ctx.fillText('À venda', 0, -51); ctx.fillText(pr + ' 🪙', 0, -39); ctx.restore();
  }

  /* ================== estado de tela ================== */
  var tool = 'mao', seedSel = 'rabanete', placing = null, hover = null, fx = [], live = {};
  function homeOf(a) { for (var k = 0; k < S.objs.length; k++) if (S.objs[k].id === a.home) return S.objs[k]; return null; }
  function liveAnimal(a) {
    var L = live[a.id]; if (L) return L; var h = homeOf(a); if (!h) return null; var d = def(h.t);
    L = live[a.id] = { id: a.id, t: a.t, x: h.x + 0.4 + Math.random() * (d.w - 0.8), y: h.y + 0.4 + Math.random() * (d.h - 0.8), face: 1 }; L.tx = L.x; L.ty = L.y; return L;
  }
  function prodTime(a) { return ANIMALS[a.t].t * prodFactor(a); }
  function animalState(a, now) { if (!a.fed) return 'fome'; return now - a.fed >= prodTime(a) ? 'pronto' : 'produzindo'; }

  /* ================== laço de desenho ================== */
  var clouds = []; for (i = 0; i < 5; i++) clouds.push({ x: Math.random() * 2400 - 600, y: Math.random() * 900 - 200, s: 0.6 + Math.random() * 0.8, v: 6 + Math.random() * 8 });
  var flies = []; for (i = 0; i < 4; i++) flies.push({ a: Math.random() * 7, c: ['#ffb3d0', '#ffe27a', '#bfa6ff', '#9be7ff'][i] });
  function hourNow() { var d = new Date(agora()); return d.getHours() + d.getMinutes() / 60; }
  function dayTint() { var h = hourNow(); if (h >= 7 && h < 17.5) return null; if (h >= 17.5 && h < 19.5) return 'rgba(255,140,60,' + (0.06 + 0.12 * (h - 17.5) / 2) + ')'; if (h >= 5.5 && h < 7) return 'rgba(255,170,90,.14)'; return 'rgba(20,30,90,.36)'; }
  function isNight() { var h = hourNow(); return h >= 19 || h < 6; }
  var lastFrame = performance.now();
  function frame(tnow) {
    requestAnimationFrame(frame);
    var now = agora(), dt = Math.min(0.1, (tnow - lastFrame) / 1000), anim = tnow; lastFrame = tnow; WT = tnow;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sky = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, Math.max(W, H) * 0.8); sky.addColorStop(0, '#5cb85a'); sky.addColorStop(1, '#2f7d3e'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * cam.x, dpr * cam.y);
    var e1 = iso(0, N), e2 = iso(N, N), e3 = iso(N, 0);
    drawGroundCached();
    S.objs.forEach(function (o) { var d = def(o.t); if (o.t === 'galinheiro') drawPenBase(o, d, '#d9c48a'); else if (o.t === 'chiqueiro') drawPenBase(o, d, '#a47a52'); else if (o.t === 'curral') drawPenBase(o, d, '#9bcf6a'); });
    /* lotes à venda: escurecidos com borda tracejada */
    var li;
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
    yardPets(list, dt);
    allDirt().forEach(function (e) { list.push({ d: e.d.x + e.d.y - 0.4, dirt: e.d }); });
    if (placing && hover) list.push({ d: hover[0] + hover[1] + 50, ghost: 1 });
    list.sort(function (a, b) { return a.d - b.d; });
    list.forEach(function (it) {
      if (it.soil != null) drawSoil(it.soil % N, Math.floor(it.soil / N), S.plots[it.soil], now);
      else if (it.crop != null) {
        var p2 = S.plots[it.crop], cx = it.crop % N, cy = Math.floor(it.crop / N), st = stage(p2, now), q = iso(cx + 0.5, cy + 0.5), sw = wind(cx, cy), dead = withered(p2, now);
        ctx.save(); ctx.translate(q[0], q[1] - 6); if (p2.pop && anim - p2.pop < 400 && anim >= p2.pop) { var sc = 0.6 + 0.4 * ((anim - p2.pop) / 400); ctx.scale(sc, sc); } drawCrop(p2.crop, st, 0, 0, sw, anim / 3000, dead); ctx.restore();
        if (p2.weed) drawWeed(q[0], q[1] - 6, anim); if (p2.bug) drawBug(q[0], q[1] - 6, anim);
        if (st === 3 && !dead) { var gl = 0.5 + 0.5 * Math.sin(anim / 250 + cx); ctx.fillStyle = 'rgba(255,250,200,' + (0.55 * gl) + ')'; ctx.beginPath(); ctx.arc(q[0] + 14, q[1] - 34, 3 + gl * 2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(q[0] - 16, q[1] - 22, 2 + gl, 0, 7); ctx.fill(); }
        else if (!dead && needsWater(p2, now)) bubble(q[0] + 18, q[1] - 30, '💧', anim, '#e8f6ff');
      }
      else if (it.o) { var o = it.o; if (o.t === 'casa') drawHouse(o, anim, night); else if (o.t === 'casinha') drawDoghouse(o, anim); else if (o.t === 'celeiro') drawBarn(o, anim); else if (o.t === 'arvore') { var rdy = appleReady(o, now); drawTree(o.x, o.y, o.id, anim, rdy); if (rdy) { var tp = iso(o.x + 0.5, o.y + 0.5), gl2 = 0.5 + 0.5 * Math.sin(anim / 300 + o.id); ctx.fillStyle = 'rgba(255,250,200,' + (0.6 * gl2) + ')'; ctx.beginPath(); ctx.arc(tp[0] + 20, tp[1] - 78, 3 + gl2 * 2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(tp[0] - 22, tp[1] - 58, 2 + gl2, 0, 7); ctx.fill(); } } else if (o.t === 'flores') drawFlowers(o.x, o.y, o.id, anim); else if (o.t === 'cerca') drawFenceTile(o.x, o.y); else if (o.t === 'banco') drawBench(o.x, o.y); else if (o.t === 'lampiao') drawLamp(o.x, o.y, anim, night); else if (o.t === 'caixa') drawHive(o.x, o.y, anim); else if (o.t === 'espantalho') drawScarecrow(o.x, o.y, anim); else if (o.t === 'poco') drawWell(o.x, o.y, anim); else if (o.t === 'moinho') drawWindmill(o, anim); else drawXmasObj(o, anim, night); }
      else if (it.penBack) drawPenFence(it.penBack, def(it.penBack.t), false);
      else if (it.pen) { var po = it.pen, pd = def(po.t); if (po.t === 'galinheiro') drawCoop(po.x + 1, po.y); else drawShed(po, pd, po.t === 'chiqueiro' ? '#c89a6a' : '#e8d2a8', po.t === 'chiqueiro' ? '#b0845a' : '#d2b88a', po.t === 'chiqueiro' ? '#8a5a40' : '#c0503a'); drawTrough(po, pd); }
      else if (it.penFront) drawPenFence(it.penFront, def(it.penFront.t), true);
      else if (it.w) { if (it.w.t === 'pinheiro') drawPine(it.w.x, it.w.y, it.w.v, anim); else drawRock(it.w.x, it.w.y); }
      else if (it.a) { var L = it.a, ap = iso(L.x, L.y), mv = Math.hypot(L.tx - L.x, L.ty - L.y) > 0.02; drawAnimalAt(L.t, ap[0], ap[1], anim, mv, L.face, L.id); var stA = animalState(it.ad, now); if (stA === 'fome') bubble(ap[0], ap[1] - (L.t === 'galinha' ? 26 : 40), '🌾', anim); else if (stA === 'pronto') bubble(ap[0], ap[1] - (L.t === 'galinha' ? 26 : 40), PRODUCTS[ANIMALS[L.t].prod].e, anim, '#fff3c0'); else if (!visiting) moodBubble(it.ad, ap[0], ap[1] - (L.t === 'galinha' ? 26 : 40), L.id); }
      else if (it.sign) drawSign(it.sign[0], it.sign[1]);
      else if (it.pet) { drawPet(it.pet); if (!visiting) { var pp = iso(it.pet.x, it.pet.y); moodBubble(petEnt(it.pet.t), pp[0], pp[1] - (it.pet.t === 'burro' ? 62 : 46), it.pet.id); } }
      else if (it.dirt) drawDirtPile(it.dirt);
      else if (it.ghost) drawGhost(anim);
    });
    /* borboletas */
    flies.forEach(function (f, i2) { f.a += dt * (0.6 + i2 * 0.1); var b = iso(7 + Math.cos(f.a * 0.7 + i2) * 3, 8 + Math.sin(f.a * 0.5 + i2 * 2) * 3), fl = Math.abs(Math.sin(anim / 70 + i2)); ctx.fillStyle = f.c; ctx.beginPath(); ctx.ellipse(b[0] - 3, b[1] - 50, 4, 5 * fl + 1, -0.5, 0, 7); ctx.ellipse(b[0] + 3, b[1] - 50, 4, 5 * fl + 1, 0.5, 0, 7); ctx.fill(); ctx.fillStyle = '#333'; ctx.fillRect(b[0] - 0.7, b[1] - 54, 1.4, 7); });
    /* efeitos */
    fx = fx.filter(function (f) {
      var a = (anim - f.t0) / (f.d || 900); if (a >= 1) return false; if (f.k === 'lvl') return true; var p = iso(f.x, f.y);
      if (f.k === 'txt') { ctx.globalAlpha = 1 - a; ctx.font = 'bold 17px system-ui,"Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(f.s, p[0], p[1] - 40 - a * 50); ctx.fillStyle = f.c || '#7a4a00'; ctx.fillText(f.s, p[0], p[1] - 40 - a * 50); ctx.globalAlpha = 1; }
      else if (f.k === 'spark') { ctx.fillStyle = f.c; ctx.globalAlpha = 1 - a; ctx.beginPath(); ctx.arc(p[0] + Math.cos(f.a) * a * 36, p[1] - 20 + Math.sin(f.a) * a * 20 - a * 12, 3.5 * (1 - a) + 1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (f.k === 'heart') { if (a < 0) return true; drawHeart(p[0] + Math.sin(a * 8 + f.s * 5) * 6, p[1] - 40 - a * 60, f.s, Math.max(0, a * 1.2 - 0.2)); }
      else if (f.k === 'dust') { ctx.fillStyle = 'rgba(120,80,40,' + 0.4 * (1 - a) + ')'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 6, 10 + a * 34, 4 + a * 12, 0, 0, 7); ctx.fill(); }
      else if (f.k === 'drop') { for (var dd = 0; dd < 6; dd++) { ctx.fillStyle = 'rgba(90,170,240,' + (1 - a) + ')'; ctx.beginPath(); ctx.ellipse(p[0] - 15 + dd * 6, p[1] - 50 + a * 44 + (dd % 2) * 8, 1.6, 3.5, 0, 0, 7); ctx.fill(); } }
      return true;
    });
    drawDirtFx(); drawFlyers();
    /* sombras das nuvens passando */
    clouds.forEach(function (c) { c.x += c.v * dt; if (c.x > 2200) c.x = -900; var p = iso(0, 0); ctx.fillStyle = 'rgba(20,50,20,.07)'; ctx.beginPath(); ctx.ellipse(c.x - 900, c.y + 300, 170 * c.s, 64 * c.s, 0, 0, 7); ctx.fill(); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var sun = ctx.createLinearGradient(0, 0, W, H); sun.addColorStop(0, 'rgba(255,250,215,.18)'); sun.addColorStop(0.5, 'rgba(255,250,215,0)'); sun.addColorStop(1, 'rgba(20,40,60,.08)'); ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H); drawSnowfall(dt); var tint = dayTint(); if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
    fx.forEach(function (f) { if (f.k !== 'lvl') return; var a = (anim - f.t0) / 900; ctx.fillStyle = 'rgba(255,230,120,' + 0.35 * (1 - a) + ')'; ctx.fillRect(0, 0, W, H); });
    /* animais passeiam dentro do cercado */
    S.animals.forEach(function (a) { var L = liveAnimal(a), h = homeOf(a); if (!L || !h) return; var d = def(h.t), dist = Math.hypot(L.tx - L.x, L.ty - L.y);
      if (dist < 0.02) { if (Math.random() < 0.006) { L.tx = h.x + 0.35 + Math.random() * (d.w - 0.7); L.ty = h.y + 0.35 + Math.random() * (d.h - 0.7); } }
      else { var spd = (a.t === 'galinha' ? 0.9 : 0.45) * dt, nx = L.x + (L.tx - L.x) / dist * Math.min(dist, spd), ny = L.y + (L.ty - L.y) / dist * Math.min(dist, spd); var fc = (nx - L.x) - (ny - L.y); if (Math.abs(fc) > 1e-4) L.face = fc > 0 ? 1 : -1; L.x = nx; L.y = ny; } });
  }
  function drawSignOld(x, y) { var p = iso(x, y), pr = lotPrice(); ctx.fillStyle = '#8a5a30'; ctx.fillRect(p[0] - 2, p[1] - 30, 4, 30); ctx.fillStyle = '#f4d9a0'; ctx.strokeStyle = '#a8743f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(p[0] - 30, p[1] - 52, 60, 24); ctx.fill(); ctx.stroke(); ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a3a1e'; ctx.fillText('À venda', p[0], p[1] - 45); ctx.fillText(pr + ' 🪙', p[0], p[1] - 34); }
  function drawGhost(now) {
    var d = def(placing.t), ok = canPlace(placing.t, hover[0], hover[1]), y2, x2;
    for (y2 = 0; y2 < d.h; y2++) for (x2 = 0; x2 < d.w; x2++) { var p = iso(hover[0] + x2 + 0.5, hover[1] + y2 + 0.5); diamond(p[0], p[1], TW - 4, TH - 2); ctx.fillStyle = ok ? 'rgba(120,230,120,.45)' : 'rgba(240,90,80,.45)'; ctx.fill(); }
    ctx.globalAlpha = 0.75; drawThing(placing.t, hover[0], hover[1], now); ctx.globalAlpha = 1;
  }
  function drawXmasObj(o, now, night) { var t = o.t; if (t === 'arvore_natal') drawXTree(o.x, o.y, now, night); else if (t === 'presentes') drawGifts(o.x, o.y); else if (t === 'bengala') drawCandyCane(o.x, o.y); else if (t === 'boneco') drawSnowman(o.x, o.y); else if (t === 'cerca_luz') drawLightFence(o.x, o.y); else if (t === 'lampiao_natal') drawXLamp(o.x, o.y, now, night); else if (t === 'treno') drawSleigh(o); }
  function drawThing(t, x, y, now) {
    var o = { t: t, x: x, y: y, id: 0 }, d = def(t);
    if (DECO[t] && DECO[t].season) return drawXmasObj(o, now, false);
    if (t === 'galinheiro' || t === 'chiqueiro' || t === 'curral') drawPenPreview(o, d, now); else if (t === 'poco') drawWell(x, y, now); else if (t === 'espantalho') drawScarecrow(x, y, now); else if (t === 'moinho') drawWindmill(o, now); else if (t === 'arvore') drawTree(x, y, 0, now, true); else if (t === 'flores') drawFlowers(x, y, 0, now); else if (t === 'banco') drawBench(x, y); else if (t === 'cerca') drawFenceTile(x, y); else if (t === 'lampiao') drawLamp(x, y, now, false); else if (t === 'caixa') drawHive(x, y, now);
  }

  /* ================== ações ================== */
  function freeTile(x, y) { return owned(x, y) && G(x, y).k === 'grama' && !objAt(x, y) && !wildAt(x, y) && !S.plots[y * N + x]; }
  function canPlace(t, x, y) { var d = def(t); for (var y2 = 0; y2 < d.h; y2++) for (var x2 = 0; x2 < d.w; x2++) if (!freeTile(x + x2, y + y2)) return false; return true; }
  function lotPrice() { return Math.round(250 * Math.pow(1.55, S.nextLot) / 10) * 10; }
  function lotBuyable(li) { if (S.lots[li]) return false; var lx = li % LN, ly = Math.floor(li / LN); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var nx = lx + d[0], ny = ly + d[1]; return nx >= 0 && ny >= 0 && nx < LN && ny < LN && S.lots[ny * LN + nx]; }); }
  function fxAt(x, y, s, c) { fx.push({ k: 'txt', x: x + 0.5, y: y + 0.5, t0: performance.now(), s: s, c: c, d: 1200 }); }
  function ask(msg) { return confirm(msg); }
  function tap(x, y) {
    if ((MINE || S).ban) { showBan((MINE || S).ban); return; }
    if (visiting) { if (x >= 0 && y >= 0 && x < N && y < N) helpTap(x, y); return; }
    var now = agora(); if (x < 0 || y < 0 || x >= N || y >= N) return;
    if (placing) {
      if (!canPlace(placing.t, x, y)) { toast('Não cabe aí: precisa de grama livre no seu terreno'); tone(196, 0.15, 0.04); return; }
      var t0 = placing.t; if (!(S.bag[t0] > 0)) { stopPlacing(); return; } S.bag[t0]--; if (!S.bag[t0]) delete S.bag[t0];
      var novo = { id: S.nid++, t: t0, x: x, y: y, b: 1 }; if (t0 === 'arvore') { var pend = frutasPendentes(S, now).sort(function (a, b) { return b - a; }); if (pend.length) novo.fr = pend.shift(); guardarFrutas(S, pend); } S.objs.push(novo); fx.push({ k: 'dust', x: x + def(t0).w / 2, y: y + def(t0).h / 2, t0: performance.now() }); tone(392, 0.15, 0.05, 'triangle'); tone(523, 0.2, 0.05, 'triangle', 0.08);
      toast('✔ ' + (BUILD[t0] || DECO[t0]).n + (BUILD[t0] && BUILD[t0].cap ? ' pronto! Compre animais na loja' : ' colocado')); if (!DECO[t0] || !(S.bag[t0] > 0)) stopPlacing(); else placingText(); save(); return;
    }
    if (!owned(x, y)) { var li = lotIdx(x, y); if (!lotBuyable(li)) { toast('🔒 Compre primeiro um lote vizinho ao seu terreno'); return; } var pr = lotPrice(); if (!ask('Comprar este lote de terra (4 × 4) por ' + pr + ' moedas?')) return; if (!pay(pr)) return; S.lots[li] = true; S.nextLot++; ledger().lots++; chime(); addXp(20); toast('🗺️ Terreno novo! Agora ele é seu'); save(); return; }
    var k = y * N + x, p = S.plots[k], o = objAt(x, y), w = wildAt(x, y);
    if (tool === 'remover') {
      if (w) { if (!pay(10)) return; S.wildGone[x + ',' + y] = 1; fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); tone(220, 0.15, 0.05, 'square'); toast((w.t === 'pinheiro' ? '🪓 Árvore cortada' : '⛏️ Pedra retirada') + ' (10 🪙)'); save(); return; }
      if (p && !p.crop) { delete S.plots[k]; tone(260, 0.1, 0.04); save(); return; }
      if (p && p.crop) { if (!ask('Arrancar esta planta? A semente não volta.')) return; p.crop = null; p.weed = p.bug = 0; save(); return; }
      if (o) { if (o.fixed) { toast('A casa, a casinha do cachorro e o celeiro ficam'); return; } if (S.animals.some(function (a) { return a.home === o.id; })) { toast('Tire os animais antes (venda no celeiro)'); return; } if (o.t === 'arvore' && !o.b) { if (!ask('Remover esta árvore? Você não ganha nada com isso.')) return; S.objs.splice(S.objs.indexOf(o), 1); fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); toast('🪓 Árvore removida'); tone(220, 0.15, 0.05, 'square'); save(); return; } if (!o.b) { var LG = ledger().acq; LG[o.t] = (LG[o.t] || 0) + 1; } S.objs.splice(S.objs.indexOf(o), 1); S.bag[o.t] = (S.bag[o.t] || 0) + 1; if (o.t === 'arvore') guardarFrutas(S, frutasPendentes(S, now).concat(o.fr > now ? [o.fr] : [])); fxAt(x, y, '🎒 guardado'); toast('🎒 ' + (BUILD[o.t] || DECO[o.t]).n + ' foi para o inventário'); tone(300, 0.12, 0.04); save(); }
      return;
    }
    if (o && o.t === 'celeiro') { openBarn(); return; }
    if (o && o.t === 'casinha') { var dg = petByType('cachorro'); if (dg) openPet(dg); return; }
    if (o && o.t === 'arvore') { if (appleReady(o, now)) { pickApples(o, now, S); addXp(2); fxAt(x, y, '+' + APPLE_Q + ' maçãs', '#b3262a'); for (var ai = 0; ai < 6; ai++) fx.push({ k: 'spark', x: x + 0.5, y: y + 0.5, t0: performance.now(), a: ai, c: '#e8402e' }); chime(); save(); hud(); } else toast('Maçãs novas em ' + fmt(o.fr - now)); return; }
    if (o && o.t === 'poco') { waterAll(); return; }
    if (o && (o.t === 'galinheiro' || o.t === 'chiqueiro' || o.t === 'curral')) { var cnt = S.animals.filter(function (a) { return a.home === o.id; }).length, pcr = careOf('pens', o.id); if (cnt && lvl(pcr.w, CARE.agua, now) < 90) { pcr.w = now; var tp2 = def(o.t); fx.push({ k: 'drop', x: o.x + 0.65, y: o.y + tp2.h - 0.45, t0: performance.now(), d: 700 }); tone(880, 0.08, 0.04); toast('💧 Bebedouro cheio'); save(); return; } toast(BUILD[o.t].n + ': ' + cnt + ' de ' + BUILD[o.t].cap + ' animais' + (cnt ? ' · bebedouro cheio' + (pcr.dirt.length ? ' · 🧹 ' + pcr.dirt.length + ' sujeira(s) para limpar' : '') : '')); return; }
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
    askInstant(k);
  }
  function plant(p, id, x, y, now) {
    if (!has(CROPS, id) || !p || p.crop || !owned(x, y)) return;
    var c = CROPS[id]; if (S.lvl < c.lv) { toast('🔒 ' + c.n + ' libera no nível ' + c.lv); return; }
    if (!pay(c.cost)) return;
    p.crop = id; p.g = 0; p.w = now; p.ripe = 0; p.weed = 0; p.bug = 0; p.pop = performance.now();
    fx.push({ k: 'dust', x: x + 0.5, y: y + 0.5, t0: performance.now() }); fx.push({ k: 'drop', x: x + 0.5, y: y + 0.5, t0: performance.now(), d: 700 }); tone(330, 0.12, 0.05, 'triangle'); tone(495, 0.12, 0.04, 'triangle', 0.06); save();
  }
  function harvest(p, x, y) {
    if (visiting || S.ban || !has(CROPS, p.crop) || stage(p, agora()) !== 3 || withered(p, agora())) return;
    var c = CROPS[p.crop], q = c.q; if (p.weed) q = Math.round(q * 0.75); if (p.bug) q = Math.round(q * 0.75);
    S.inv[p.crop] = (S.inv[p.crop] || 0) + q; ledger().harv += q; addXp(c.xp);
    fxAt(x, y, '+' + q + ' ' + c.n.toLowerCase(), '#2f6a1a'); for (var i2 = 0; i2 < 8; i2++) fx.push({ k: 'spark', x: x + 0.5, y: y + 0.5, t0: performance.now(), a: i2 / 8 * 6.28, c: c.c });
    p.crop = null; p.weed = p.bug = 0; chime(); save(); hud();
  }
  function waterAll() {
    if (!S.objs.some(function (o) { return o.t === 'poco'; })) return; var now = agora(), n = 0, k, p;
    for (k in S.plots) { p = S.plots[k]; if (p.crop) { settle(p, now); if (needsWater(p, now)) n++; } }
    if (!n) { toast('Tudo regado 💧'); return; } if (!pay(n)) return;
    for (k in S.plots) { p = S.plots[k]; if (p.crop && needsWater(p, now)) { water(p, now); fx.push({ k: 'drop', x: k % N + 0.5, y: Math.floor(k / N) + 0.5, t0: performance.now(), d: 700 }); } }
    toast('💧 ' + n + ' canteiro(s) regado(s) (' + n + ' 🪙)'); tone(880, 0.1, 0.04); tone(1100, 0.1, 0.04, 'sine', 0.06); save();
  }
  function animalNearPt(wx, wy) { var best = null, bd = 0.7; S.animals.forEach(function (a) { var L = liveAnimal(a); if (!L) return; var d = Math.hypot(L.x - wx, L.y - wy); if (d < bd) { bd = d; best = a; } }); return best; }
  function feedOrCollect(a, now) {
    if (visiting || S.ban) return;
    var A = ANIMALS[a.t], st = animalState(a, now), L = liveAnimal(a);
    if (st === 'fome') { if (!pay(A.feed)) return; a.fed = now; fx.push({ k: 'txt', x: L.x, y: L.y, t0: performance.now(), s: '🌾 −' + A.feed + ' 🪙', c: '#7a4a00', d: 1000 }); tone(520, 0.08, 0.04); tone(620, 0.08, 0.04, 'sine', 0.06); save(); return; }
    if (st === 'pronto') { var pr = A.prod; S.inv[pr] = (S.inv[pr] || 0) + 1; ledger().harv += 1; a.fed = 0; addXp(A.xp); fx.push({ k: 'txt', x: L.x, y: L.y, t0: performance.now(), s: '+1 ' + PRODUCTS[pr].e, c: '#2f6a1a', d: 1200 }); chime(); save(); hud(); return; }
    a.l = now; for (var hi = 0; hi < 5; hi++) fx.push({ k: 'heart', x: L.x + (Math.random() - 0.5) * 0.4, y: L.y, t0: performance.now() + hi * 140, d: 1400, s: 0.6 + Math.random() * 0.5 }); tone(660, 0.1, 0.04); tone(880, 0.1, 0.04, 'sine', 0.08); save();
    toast('💗 ' + A.n + ': ' + PRODUCTS[A.prod].n.toLowerCase() + ' em ' + fmt(prodTime(a) - (now - a.fed)) + ' · ' + moodOf(a, now).face + ' humor ' + moodOf(a, now).m + '%');
  }
  function placingText() { if (placing) $('placetxt').textContent = 'Escolha onde colocar: ' + (BUILD[placing.t] || DECO[placing.t]).n + ' (🎒 ' + (S.bag[placing.t] || 0) + ' no inventário)'; }
  function startPlacing(t) { if (visiting || !itemConhecido(t) || !(S.bag[t] > 0)) return; placing = { t: t }; $('placebar').classList.add('on'); placingText(); cv.classList.add('place'); closeAll(); }
  /* comprar = paga, vai para o inventário (para sempre) e já pode colocar no mapa */
  function buyItem(t) { if (!itemConhecido(t)) return; var it = BUILD[t] || DECO[t]; if (S.lvl < it.lv) { toast('🔒 ' + it.n + ' libera no nível ' + it.lv); return; } if (it.season && !seasonActive(it.season)) { toast('Fora da temporada'); return; } if (!pay(it.cost)) return; S.bag[t] = (S.bag[t] || 0) + 1; var LQ = ledger().acq; LQ[t] = (LQ[t] || 0) + 1; addXp(Math.max(1, Math.round(it.cost / 20))); coinSound(); save(); startPlacing(t); }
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
  var shopTab = seasonActive('natal') ? 'natal' : 'sementes';
  function openShop() { $('mShop').classList.add('open'); drawShop(); }
  function drawShop() {
    var tabs = { sementes: '🌱 Sementes', animais: '🐔 Animais', construcoes: '🏗️ Construções', decoracao: '🌸 Decoração', terreno: '🗺️ Terreno' }, tEl = $('shopTabs'); tEl.innerHTML = '';
    if (seasonActive('natal')) tabs = Object.assign({ natal: '🎄 Natal' }, tabs); else if (shopTab === 'natal') shopTab = 'sementes';
    Object.keys(tabs).forEach(function (k) { var b = document.createElement('button'); b.textContent = tabs[k]; if (k === shopTab) b.classList.add('on'); b.onclick = function () { shopTab = k; drawShop(); }; tEl.appendChild(b); });
    var gEl = $('shopGrid'); gEl.innerHTML = '';
    var card = function (pic, name, price, desc, lock, label, fn) { var d = document.createElement('div'); d.className = 'item'; d.appendChild(pic); var b = document.createElement('b'); b.textContent = name; d.appendChild(b); var pp = document.createElement('div'); pp.className = 'p'; pp.textContent = price; d.appendChild(pp); var ds = document.createElement('div'); ds.className = 'd'; ds.textContent = desc; d.appendChild(ds); var bt = document.createElement('button'); bt.textContent = lock ? '🔒 Nível ' + lock : label; bt.disabled = !!lock; bt.onclick = fn; d.appendChild(bt); gEl.appendChild(d); };
    if (shopTab === 'sementes') CROPIDS.forEach(function (id) { var c = CROPS[id]; card(mini(function () { ctx.scale(1.1, 1.1); drawCrop(id, 3, 34, 58, 0, 0); }), c.n, c.cost + ' 🪙 a semente', 'Pronto em ' + fmt(c.t) + ' · colhe ' + c.q + ' (vende ' + c.sell + ' cada)', S.lvl < c.lv ? c.lv : 0, 'Escolher', function () { tool = 'semente'; seedSel = id; buildBar(); closeAll(); toast('Clique num canteiro para plantar ' + c.n); }); });
    if (shopTab === 'animais') Object.keys(ANIMALS).forEach(function (id) { if (ANIMALS[id].season && !seasonActive(ANIMALS[id].season)) return; var A = ANIMALS[id], homes = S.objs.filter(function (o) { return o.t === A.home; }), free = homes.filter(function (h) { return S.animals.filter(function (a) { return a.home === h.id; }).length < BUILD[A.home].cap; });
      var desc = homes.length ? (free.length ? 'Dá ' + PRODUCTS[A.prod].n.toLowerCase() + ' a cada ' + fmt(A.t) + ' · ração ' + A.feed + ' 🪙' : BUILD[A.home].n + ' cheio') : 'Precisa de um ' + BUILD[A.home].n.toLowerCase();
      card(mini(function () { ctx.scale(1.35, 1.35); drawAnimalAt(id, 28, 48, 0, false, 1, 1); }), A.n, A.cost + ' 🪙', desc, S.lvl < A.lv ? A.lv : 0, 'Comprar', function () {
        if (!buyAnimal(id)) return; toast('🎉 ' + A.n + ' chegou! Dê ração para começar a produzir'); save(); drawShop(); }); });
    if (shopTab === 'construcoes') Object.keys(BUILD).forEach(function (id) { var B = BUILD[id]; card(mini(function () { var d = def(id), c0 = iso(d.w / 2, d.h / 2); ctx.translate(38, 50); ctx.scale(0.4, 0.4); ctx.translate(-c0[0], -c0[1] + 30); drawThing(id, 0, 0, 0); }), B.n, B.cost + ' 🪙', B.d + (S.bag[id] ? ' · 🎒 ' + S.bag[id] + ' guardado(s)' : ''), S.lvl < B.lv ? B.lv : 0, 'Comprar e construir', function () { buyItem(id); }); });
    if (shopTab === 'decoracao') Object.keys(DECO).forEach(function (id) { var Dd = DECO[id]; if (Dd.season) return; card(mini(function () { var c0 = iso(0.5, 0.5); ctx.translate(38, 58); ctx.scale(id === 'arvore' ? 0.6 : 0.85, id === 'arvore' ? 0.6 : 0.85); ctx.translate(-c0[0], -c0[1]); drawThing(id, 0, 0, 0); }), Dd.n, Dd.cost + ' 🪙', 'Enfeite' + (S.bag[id] ? ' · 🎒 ' + S.bag[id] + ' guardado(s)' : ''), S.lvl < Dd.lv ? Dd.lv : 0, 'Comprar', function () { buyItem(id); }); });
    if (shopTab === 'natal') drawXmasShop(card, gEl);
    if (shopTab === 'terreno') { var n = S.lots.filter(Boolean).length; card(mini(function () { ctx.font = '44px system-ui,"Segoe UI Emoji"'; ctx.textAlign = 'center'; ctx.fillText('🗺️', 38, 52); }), 'Lote de terra 4 × 4', lotPrice() + ' 🪙', 'Você tem ' + n + ' de ' + LN * LN + ' lotes. Os lotes com placa “À venda” ficam ao lado do seu terreno.', 0, 'Ver no mapa', function () { closeAll(); toast('Clique num lote com placa “À venda”'); }); }
  }
  /* ================== loja de Natal e inventário ================== */
  function xmasBuy(k) { if (!has(XMAS, k)) return false; var X = XMAS[k], st = xmasState(); if (st.owned[k]) return false; if (!seasonActive('natal')) { toast('Fora da temporada'); return false; } if (!pay(X.cost)) return false; st.owned[k] = 1; st.on[k] = 1; ledger().xm[k] = 1; addXp(Math.round(X.cost / 20)); coinSound(); chime(); toast('🎄 ' + X.n + ' é seu para sempre'); save(); pubSoon(1); return true; }
  function xmasToggle(k) { var st = xmasState(); if (!st.owned[k]) return; if (st.on[k]) delete st.on[k]; else st.on[k] = 1; save(); pubSoon(1); }
  function xmasPic(k) {
    return mini(function () {
      PREVX = {}; PREVX[k] = 1;
      if (XMAS[k].g === 'casa') { var bn = k === 'pisca_celeiro', c0 = iso(1, 1); ctx.translate(38, 64); ctx.scale(0.36, 0.36); ctx.translate(-c0[0], -c0[1]); if (bn) drawBarn({ x: 0, y: 0 }, 0); else drawHouse({ x: 0, y: 0 }, 0, false); }
      else if (k === 'nariz') { ctx.scale(1.05, 1.05); drawAnimalAt('rena', 32, 64, 0, false, 1, 1); }
      else if (k === 'neve') { var g = ctx.createLinearGradient(0, 0, 0, 76); g.addColorStop(0, '#9ad0f0'); g.addColorStop(1, '#e8f6ff'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(38, 38, 34, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; for (var i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(10 + (i * 37) % 56, 10 + (i * 23) % 56, 1.5 + (i % 3), 0, TAU); ctx.fill(); } }
      else { ctx.scale(1.05, 1.05); drawAnimalAt(k === 'sininhos' ? 'vaca' : k === 'cachecois' ? 'ovelha' : 'porco', 28, 50, 0, false, 1, 1); }
      PREVX = null;
    });
  }
  function shopHeader(gEl, txt) { var h = document.createElement('div'); h.style.cssText = 'grid-column:1/-1;font-weight:800;margin-top:4px'; h.innerHTML = txt; gEl.appendChild(h); }
  function buyAnimal(id) {
    if (visiting || !has(ANIMALS, id)) return false;
    var A = ANIMALS[id], B = BUILD[A.home];
    if (A.season && !seasonActive(A.season)) { toast('Fora da temporada'); return false; }
    if (S.lvl < A.lv) { toast('🔒 ' + A.n + ' libera no nível ' + A.lv); return false; }
    var homes = S.objs.filter(function (o) { return o.t === A.home; }), livre = homes.filter(function (h) { return S.animals.filter(function (a) { return a.home === h.id; }).length < B.cap; })[0];
    if (!homes.length) { toast('Construa um ' + B.n.toLowerCase() + ' primeiro (aba Construções)'); return false; }
    if (!livre) { toast(B.n + ' está cheio'); return false; }
    if (!pay(A.cost)) return false;
    S.animals.push({ id: S.nid++, t: id, home: livre.id, fed: 0 }); var LA = ledger().ani; LA[id] = (LA[id] || 0) + 1; chime(); addXp(Math.round(A.cost / 25)); return true;
  }
  function drawXmasShop(card, gEl) {
    shopHeader(gEl, '🎄 Temporada de Natal — na loja até ' + SEASONS.natal.ate + '. O que você comprar fica no seu inventário para sempre.');
    shopHeader(gEl, 'Enfeites para o mapa');
    Object.keys(DECO).forEach(function (id) { var Dd = DECO[id]; if (Dd.season !== 'natal') return;
      card(mini(function () { var d = def(id), c0 = iso(d.w / 2, d.h / 2); ctx.translate(38, id === 'arvore_natal' ? 70 : 60); var sc = id === 'arvore_natal' ? 0.48 : id === 'treno' ? 0.55 : 0.8; ctx.scale(sc, sc); ctx.translate(-c0[0], -c0[1]); drawThing(id, 0, 0, 0); }), Dd.n, Dd.cost + ' 🪙', S.bag[id] ? '🎒 ' + S.bag[id] + ' guardado(s)' : (id === 'arvore_natal' ? 'Luzes piscando e estrela no topo' : id === 'treno' ? 'Trenó com saco de presentes (2 × 1)' : 'Enfeite de Natal'), S.lvl < Dd.lv ? Dd.lv : 0, 'Comprar', function () { buyItem(id); }); });
    var st = xmasState();
    [['casa', 'Para a casa e o celeiro'], ['bichos', 'Para os animais'], ['efeito', 'Clima']].forEach(function (grp) {
      shopHeader(gEl, grp[1]);
      if (grp[0] === 'bichos') { var A = ANIMALS.rena, homes = S.objs.filter(function (o) { return o.t === 'curral'; });
        card(mini(function () { ctx.scale(1.05, 1.05); drawAnimalAt('rena', 32, 64, 0, false, 1, 1); }), 'Rena', A.cost + ' 🪙', homes.length ? 'Mora no curral · dá sininho dourado (' + PRODUCTS.sino.sell + ' 🪙) a cada ' + fmt(A.t) : 'Precisa de um curral', S.lvl < A.lv ? A.lv : 0, 'Comprar', function () {
          if (!buyAnimal('rena')) return; toast('🦌 A rena chegou! Dê ração para ela'); save(); drawShop(); }); }
      Object.keys(XMAS).forEach(function (k) { var X = XMAS[k]; if (X.g !== grp[0]) return; var own = st.owned[k];
        card(xmasPic(k), X.n, own ? 'Já é seu' : X.cost + ' 🪙', X.d, 0, own ? (st.on[k] ? 'Tirar' : 'Usar') : 'Comprar', function () { if (own) xmasToggle(k); else xmasBuy(k); drawShop(); }); });
    });
  }
  function openBag() { $('mBag').classList.add('open'); drawBag(); }
  function drawBag() {
    var el = $('bagBody'), st = xmasState(), keys = Object.keys(S.bag).filter(function (k) { return S.bag[k] > 0; }), h = '<p class="mut">Tudo o que você compra é seu para sempre. Ao remover algo do mapa com 🗑️, ele volta para cá e pode ser colocado de novo sem pagar.</p>';
    h += '<h3>Guardados</h3>' + (keys.length ? '<div class="grid" id="bagGrid"></div>' : '<p class="mut">Nada guardado agora. Tudo o que você tem está no mapa.</p>');
    var cos = Object.keys(XMAS).filter(function (k) { return st.owned[k]; });
    h += '<h3>Enfeites especiais</h3>' + (cos.length ? '<div class="grid" id="bagCos"></div>' : '<p class="mut">Você ainda não tem enfeites especiais.' + (seasonActive('natal') ? ' Veja a aba 🎄 Natal na loja.' : '') + '</p>');
    el.innerHTML = h;
    var mk = function (box, pic, name, sub, label, fn) { var d = document.createElement('div'); d.className = 'item'; d.appendChild(pic); var b = document.createElement('b'); b.textContent = name; d.appendChild(b); var s = document.createElement('div'); s.className = 'd'; s.textContent = sub; d.appendChild(s); var bt = document.createElement('button'); bt.textContent = label; bt.onclick = fn; d.appendChild(bt); box.appendChild(d); };
    keys.forEach(function (id) { var it = BUILD[id] || DECO[id]; if (!it) return; mk($('bagGrid'), mini(function () { var d = def(id), c0 = iso(d.w / 2, d.h / 2), big = d.w > 1 || d.h > 1; ctx.translate(38, big ? 52 : 60); var sc = big ? 0.42 : id === 'arvore_natal' ? 0.48 : 0.8; ctx.scale(sc, sc); ctx.translate(-c0[0], -c0[1] + (big ? 30 : 0)); drawThing(id, 0, 0, 0); }), it.n, '🎒 ' + S.bag[id] + ' guardado(s)' + (it.season ? ' · ' + SEASONS[it.season].e + ' ' + SEASONS[it.season].n : ''), 'Colocar no mapa', function () { if (visiting) return toast('Volte para a sua fazenda'); startPlacing(id); }); });
    cos.forEach(function (k) { mk($('bagCos'), xmasPic(k), XMAS[k].n, '🎄 Natal · ' + (st.on[k] ? 'em uso' : 'guardado'), st.on[k] ? 'Tirar' : 'Usar', function () { xmasToggle(k); drawBag(); }); });
  }
  $('bBag').onclick = function () { if (visiting) return toast('Volte para a sua fazenda para ver o inventário'); openBag(); };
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
    [].forEach.call(el.querySelectorAll('[data-asell]'), function (b) { b.onclick = function () { var id = +b.dataset.asell, a = S.animals.filter(function (q) { return q.id === id; })[0]; if (!a || !ask('Vender ' + ANIMALS[a.t].n.toLowerCase() + ' por ' + Math.floor(ANIMALS[a.t].cost / 2) + ' moedas?')) return; S.animals.splice(S.animals.indexOf(a), 1); delete live[id]; earn(Math.floor(ANIMALS[a.t].cost / 2), 'animal'); coinSound(); save(); drawBarnPanel(); }; });
  }
  function animalsTable() { if (!S.animals.length) return ''; var now = agora(); return '<h3>Seus animais</h3><table class="inv">' + S.animals.map(function (a) { var A = ANIMALS[a.t], st = animalState(a, now); return '<tr><td><b>' + A.n + '</b></td><td>' + (st === 'fome' ? '🌾 com fome' : st === 'pronto' ? PRODUCTS[A.prod].e + ' pronto' : 'produzindo, ' + fmt(A.t - (now - a.fed))) + '</td><td><button data-asell="' + a.id + '">Vender (' + Math.floor(A.cost / 2) + ' 🪙)</button></td></tr>'; }).join('') + '</table>'; }
  function coinSound() { for (var i2 = 0; i2 < 5; i2++) tone(1400 + Math.random() * 700, 0.07, 0.03, 'triangle', i2 * 0.05); }
  function sell(k, n, quiet) { if (visiting || S.ban || !bemConhecido(k)) return; n = Math.min(Math.floor(n), S.inv[k] || 0); if (!(n > 0)) return; S.inv[k] -= n; if (!S.inv[k]) delete S.inv[k]; ledger().sold += n; earn(n * priceOf(k), 'venda'); if (!quiet) { coinSound(); drawBarnPanel(); } save(); }

  /* ================== painéis ================== */
  function closeAll() { [].forEach.call(document.querySelectorAll('.modal'), function (m) { if (m.id !== 'banScr' && !(m.id === 'mName' && semNome())) m.classList.remove('open'); }); }
  [].forEach.call(document.querySelectorAll('.modal'), function (m) { m.addEventListener('click', function (e) { if (m.id === 'banScr' || (m.id === 'mName' && semNome())) return; if (e.target === m || e.target.hasAttribute('data-close')) m.classList.remove('open'); }); });
  $('bShop').onclick = function () { if (visiting) return toast('Volte para a sua fazenda para comprar'); openShop(); }; $('bBarn').onclick = function () { if (visiting) return toast('Volte para a sua fazenda para vender'); openBarn(); }; $('bHelp').onclick = function () { $('mHelp').classList.add('open'); };
  $('bSave').onclick = function () { if (visiting) goHome(); saveNow(); ensureCode(); drawCloud(); $('mSave').classList.add('open'); };
  /* backup em arquivo: backup_fazenda_NOME_DD-MM-AAAA.txt */
  function backupText() { saveNow(); var d = new Date(agora()), nm = (S.me && S.me.name) || 'minha fazenda';
    return 'Backup da Fazendinha\nFazenda: ' + nm + '\nNível: ' + S.lvl + ' · Moedas: ' + S.coins + '\nFeito em: ' + d.toLocaleString('pt-BR') + '\n' + (S.me && S.me.code ? 'Código de recuperação (nuvem): ' + prettyCode(S.me.code) + '\n' : '') +
      '\nPara voltar: abra a Fazendinha, clique em 💾 e depois em "Carregar backup". Se o jogo pedir um nome, clique em "Já tenho uma fazenda".\nNão mude nada abaixo desta linha: o arquivo tem lacre e deixa de abrir se for alterado.\n\nFAZ2:' + packSave(S) + '\n'; }
  function backupName() { var d = new Date(agora()), p = function (n) { return ('0' + n).slice(-2); }, nm = ((S.me && S.me.name) || 'fazenda').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'fazenda';
    return 'backup_fazenda_' + nm + '_' + p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + '.txt'; }
  $('fileSave').onclick = function () { var blob = new Blob([backupText()], { type: 'text/plain;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = backupName(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('📄 Backup baixado: ' + esc(a.download), 3000); };
  $('fileLoad').onclick = function () { $('fileIn').value = ''; $('fileIn').click(); };
  function lerBackup(txt) {
    var m2 = /FAZ2:(FZ2:[A-Za-z0-9+/=]+\.[a-z0-9-]+)/.exec(String(txt || '').replace(/\s+/g, '')), m = /FAZ1:([A-Za-z0-9+/=\s]+)/.exec(txt || ''), j;
    if (!m2 && !m) { toast('Esse arquivo não é um backup da Fazendinha'); return null; }
    try { if (m2) { var u = unpackSave(m2[1]); if (!u) throw 0; if (!u.ok) { toast('⚠️ Este backup foi alterado e não pode ser carregado. Baixe um backup novo pelo jogo.', 5000); return null; } j = validarSave(u.j); }
      else { j = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s+/g, ''))))); if (j && j.stats !== undefined) { toast('⚠️ Backup sem lacre não é aceito. Baixe um backup novo pelo jogo.', 5000); return null; } j = validarSave(j, { semlacre: true }); }
      if (!j) throw 0;
      return j; } catch (e) { backupRuim(); return null; } }
  function backupRuim() { toast('⚠️ Este backup foi alterado ou está danificado e não pode ser carregado.', 5000); }
  function loadBackupText(txt) {
    var j = lerBackup(txt); if (!j) return false;
    try {
      if (!ask('Carregar a fazenda “' + ((j.me && j.me.name) || 'sem nome') + '” (nível ' + j.lvl + ') do arquivo? A fazenda deste navegador será trocada.')) return false;
      j.mod = agora(); if (!adopt(j)) throw 0; closeAll(); cloudSaveSoon(1000); toast('📂 Fazenda carregada do arquivo'); return true; } catch (e) { backupRuim(); return false; } }
  $('fileIn').onchange = function () { var f = this.files && this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { loadBackupText(String(r.result)); }; r.readAsText(f); };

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
    if (drag && !drag.moved) { var w = toWorld(e.clientX, e.clientY), dz = !placing && !visiting && tool !== 'remover' ? dirtAtPt(w[0], w[1]) : null; if (dz) { cleanDirt(dz); drag = null; cv.classList.remove('drag'); return; } var pt = !placing && tool !== 'remover' ? petAt(w[0], w[1]) : null; if (pt) { openPet(pt); drag = null; cv.classList.remove('drag'); return; } var a = !placing && tool !== 'remover' ? animalNearPt(w[0], w[1]) : null; if (a && !visiting) feedOrCollect(a, agora()); else tap(Math.floor(w[0]), Math.floor(w[1])); }
    drag = null; cv.classList.remove('drag');
  });
  cv.addEventListener('pointerleave', function () { hover = null; tip.style.display = 'none'; });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
  $('zin').onclick = function () { zoomAt(1.25, W / 2, H / 2); }; $('zout').onclick = function () { zoomAt(0.8, W / 2, H / 2); }; $('zfit').onclick = center;
  function tipFor(x, y, w) {
    if (x < 0 || y < 0 || x >= N || y >= N || placing) return '';
    var now = agora(), pt = petAt(w[0], w[1]);
    if (pt) return '<b>' + esc(petName(pt.t)) + '</b><br>' + PETDEF[pt.t].n + (visiting ? ' de ' + esc(visiting.name) + ' · clique para dar carinho' : ' · clique para cuidar<br>' + moodText(moodOf(petEnt(pt.t), now)));
    var a = animalNearPt(w[0], w[1]);
    if (a) { var A = ANIMALS[a.t], st = animalState(a, now); return '<b>' + A.n + '</b><br>' + (st === 'fome' ? '🌾 Com fome: clique para dar ração (' + A.feed + ' 🪙)' : st === 'pronto' ? PRODUCTS[A.prod].e + ' ' + PRODUCTS[A.prod].n + ' pronto: clique para recolher' : 'Produzindo ' + PRODUCTS[A.prod].n.toLowerCase() + ': ' + fmt(prodTime(a) - (now - a.fed)) + '<br>Clique para dar carinho') + (visiting ? '' : '<br>' + moodText(moodOf(a, now)) + (moodOf(a, now).m >= 75 ? '<br>✨ Feliz: produz 10% mais rápido' : moodOf(a, now).m < 35 ? '<br>😢 Triste: produz mais devagar' : '')); }
    if (!owned(x, y)) { var li = lotIdx(x, y); return '<b>🗺️ Lote à venda</b><br>' + (lotBuyable(li) ? lotPrice() + ' 🪙 — clique para comprar' : 'Compre antes um lote vizinho'); }
    var o = objAt(x, y), wd = wildAt(x, y), p = S.plots[y * N + x];
    if (wd) return '<b>' + (wd.t === 'pinheiro' ? 'Pinheiro' : 'Pedra') + '</b><br>' + (tool === 'remover' ? 'Clique para retirar (10 🪙)' : 'Use 🗑️ Remover para liberar o espaço');
    if (o) { if (o.t === 'arvore') return '<b>Árvore frutífera</b><br>' + (appleReady(o, now) ? '🍎 Maçãs prontas: clique para colher' + (visiting ? (friendsCanHarvest(S) ? ' para ' + esc(visiting.name) : ' (o dono não deixa amigos colherem)') : '') : 'Maçãs novas em ' + fmt(o.fr - now)) + (tool === 'remover' && !visiting ? '<br>🗑️ Remover não dá nenhum ganho' : '');
    var nm = o.t === 'casa' ? (visiting ? 'Casa de ' + esc(visiting.name) : 'Sua casa') : o.t === 'casinha' ? 'Casinha de ' + esc(petName('cachorro')) : o.t === 'celeiro' ? 'Celeiro' : (BUILD[o.t] || DECO[o.t]).n; var extra = o.t === 'celeiro' ? 'Clique para vender a colheita' : o.t === 'poco' ? 'Clique para regar tudo' : BUILD[o.t] && BUILD[o.t].cap ? S.animals.filter(function (q) { return q.home === o.id; }).length + ' de ' + BUILD[o.t].cap + ' animais' : (BUILD[o.t] ? BUILD[o.t].d : ''); return '<b>' + nm + '</b>' + (extra ? '<br>' + extra : ''); }
    if (p && p.crop) { var c = CROPS[p.crop]; if (withered(p, now)) return '<b>' + c.n + ' murcha</b><br>Clique para limpar o canteiro'; var st2 = stage(p, now), lines = [];
      if (st2 === 3) { lines.push('✨ Pronta! Clique para colher'); lines.push('Murcha em ' + fmt(Math.max(6 * HOUR, c.t) - (now - ripeAt(p, now)))); }
      else { lines.push(['Semente', 'Broto', 'Crescendo'][st2] + ' · pronta em ' + fmt(c.t - growth(p, now)) + (needsWater(p, now) ? ' (parada)' : '')); if (needsWater(p, now)) lines.push('💧 Precisa de água: clique para regar'); else if (!visiting) lines.push('⚡ Clique para terminar agora (' + instantPrice(p, now) + ' 🪙)'); }
      if (p.weed) lines.push('🌿 Erva daninha: −25% (clique para tirar)'); if (p.bug) lines.push('🐞 Praga: −25% (clique para tirar)');
      return '<b>' + c.n + '</b><br>' + lines.join('<br>'); }
    if (p) return '<b>Canteiro vazio</b><br>Clique para plantar ' + CROPS[seedSel].n + ' (' + CROPS[seedSel].cost + ' 🪙)';
    if (tool === 'arar') return 'Clique para arar (' + PLOW + ' 🪙)';
    return '';
  }

  /* ================== ao abrir: tempo passado, bônus diário ================== */
  function ensureDoghouse() {
    if (S.objs.some(function (o) { return o.t === 'casinha'; })) return;
    var casa = S.objs.filter(function (o) { return o.t === 'casa'; })[0] || { x: 4, y: 4 }, c = [[2, 0], [2, 1], [-1, 0], [-1, 1], [0, 2], [1, 2], [2, 2], [-1, 2], [3, 0], [3, 1]], k, x, y;
    for (k = 0; k < c.length; k++) { x = casa.x + c[k][0]; y = casa.y + c[k][1]; if (freeTile(x, y)) break; x = null; }
    if (x == null) for (var yy2 = 0; yy2 < N && x == null; yy2++) for (var xx2 = 0; xx2 < N; xx2++) if (freeTile(xx2, yy2)) { x = xx2; y = yy2; break; }
    if (x == null) return;
    S.objs.push({ id: S.nid++, t: 'casinha', x: x, y: y, fixed: 1 }); save();
  }
  var jaAbriu = false;
  function welcome() {
    if (jaAbriu) return; jaAbriu = true;
    if (TAMPER === 'quebrado') { if (!S.flags) S.flags = {}; S.flags.lacre = agora(); setTimeout(function () { toast('⚠️ O save deste navegador foi alterado e ficou ilegível. Se a fazenda estiver salva na nuvem, ela volta sozinha; senão, use o código de recuperação.', 8000); }, 900); }
    else if (TAMPER) setTimeout(function () { toast('⚠️ O save deste navegador foi alterado fora do jogo. As moedas voltaram ao valor certo e o admin foi avisado.', 7000); }, 900);
    ensureDoghouse();
    var now = agora(), away = now - (BOOTSEEN || now); rollEvents(now);
    var ready = 0, thirsty = 0, wither = 0, hungry = 0, prod = 0;
    for (var k in S.plots) { var p = S.plots[k]; if (!p.crop) continue; if (withered(p, now)) wither++; else if (stage(p, now) === 3) ready++; else if (needsWater(p, now)) thirsty++; }
    S.animals.forEach(function (a) { var st = animalState(a, now); if (st === 'fome') hungry++; if (st === 'pronto') prod++; });
    var msg = [];
    if (away > 10 * MIN) { if (ready) msg.push('✨ ' + ready + ' planta(s) pronta(s)'); if (thirsty) msg.push('💧 ' + thirsty + ' com sede'); if (wither) msg.push('🥀 ' + wither + ' murcharam'); if (prod) msg.push('🥚 ' + prod + ' produto(s) dos animais'); if (hungry) msg.push('🌾 ' + hungry + ' animal(is) com fome'); }
    if (dailyState().ready) msg.unshift('🧰 Seu baú diário está esperando: clique nele no canto de cima.');
    if (!S.welcomed) { S.welcomed = 1; msg = ['🌱 Bem-vindo à sua fazenda! Plante rabanetes nos canteiros e regue a cada fase. O ❓ mostra as regras.']; }
    if (msg.length) setTimeout(function () { toast(msg.join('<br>'), 5000); }, 500);
    hud(); save();
  }
  hud(); sincronizar().then(welcome); setTimeout(welcome, 2500);
  setInterval(function () { rollEvents(agora()); }, 30000);
  requestAnimationFrame(frame);


  /* ================== quem é você + lista de amigos ==================
     Cada fazenda tem um id aleatório e um par de chaves criado neste navegador.
     A fazenda é publicada (só para olhar) nos mesmos servidores MQTT públicos que as salas dos jogos usam,
     com a mensagem "retida": quem abre a lista recebe a última versão de cada fazenda.
     A assinatura garante que só quem tem a chave consegue atualizar a fazenda daquele id. */
  var FTOPIC = 'jogosbr/v1/fazenda/', FBROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  var farms = Object.create(null), nets = [], pubT = null, TRUST_KEY = 'fazendinha.chaves', trust = Object.create(null);
  try { Object.assign(trust, JSON.parse(localStorage.getItem(TRUST_KEY) || '{}')); } catch (e) {}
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
  /* fazenda de outra pessoa: só entra o que o jogo conhece */
  function normFazenda(v) {
    if (!ehObj(v)) return null;
    var lots = [], plots = {}, objs = [], casas = {}, animais = [], pets = {}, wg = {}, k;
    for (k = 0; k < LN * LN; k++) lots.push(!!arr(v.lots)[k]);
    Object.keys(obj(v.plots)).forEach(function (key) {
      var i = +key, p = v.plots[key]; if (!(i >= 0 && i < N * N && String(Math.floor(i)) === key) || !ehObj(p)) return;
      plots[key] = has(CROPS, p.crop) ? { crop: p.crop, g: num(p.g, 0, CROPS[p.crop].t, 0), w: num(p.w, 0, 1e14, 0), ripe: num(p.ripe, 0, 1e14, 0), weed: p.weed ? 1 : 0, bug: p.bug ? 1 : 0 } : { crop: null };
    });
    arr(v.objs).slice(0, 420).forEach(function (o) {
      if (!ehObj(o) || !tipoConhecido(o.t) || !temTamanho(o)) return;
      var c = { id: inteiro(o.id, 1, 1e9, 1), t: o.t, x: o.x, y: o.y }; if (o.fixed) c.fixed = 1; if (o.ini) c.ini = 1; if (typeof o.fr === 'number') c.fr = num(o.fr, 0, 1e14, 0);
      objs.push(c); casas[c.id] = c.t;
    });
    arr(v.animals).slice(0, 120).forEach(function (a) {
      if (!ehObj(a) || !has(ANIMALS, a.t) || casas[a.home] !== ANIMALS[a.t].home) return;
      animais.push({ id: inteiro(a.id, 1, 1e9, 1), t: a.t, home: a.home, fed: num(a.fed, 0, 1e14, 0) });
    });
    ['cachorro', 'burro'].forEach(function (t) { var P = obj(v.pets)[t]; if (ehObj(P)) pets[t] = { n: texto(P.n, 16) }; });
    Object.keys(obj(v.wildGone)).forEach(function (k2) { if (/^\d{1,2},\d{1,2}$/.test(k2)) wg[k2] = 1; });
    return { pets: pets, opt: { fh: obj(v.opt).fh !== false }, lots: lots, plots: plots, xm: marcas(v.xm, function (k2) { return has(XMAS, k2); }), objs: objs, animals: animais, wildGone: wg };
  }
  function onFarm(id, raw) {
    if (!idJogador(id) || has(BANNED, id)) return;
    if (!raw) { delete farms[id]; drawFriends(); return; }
    if (typeof raw !== 'string' || raw.length > 200000) return;
    var m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || m.id !== id || typeof m.data !== 'string') return;
    var d; try { d = JSON.parse(m.data); } catch (e) { return; }
    if (!ehObj(d)) return;
    var at = num(d.at, 0, agora() + MIN, 0);
    if (farms[id] && farms[id].at >= at) return;
    var f = { id: id, name: texto(d.name, 20) || '?', at: at, lvl: inteiro(d.lvl, 1, 999, 1), coins: inteiro(d.coins, 0, 1e9, 0), farm: normFazenda(d.farm), ok: null };
    var keyId = m.pub ? m.pub.x + '.' + m.pub.y : '';
    if (!ehObj(m.pub) || typeof m.sig !== 'string' || !SUBTLE) { f.ok = false; farms[id] = f; drawFriends(); return; }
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
  function pubSoon(now) { if (visiting) return; clearTimeout(pubT); pubT = setTimeout(publish, now ? 300 : 8000); }
  function publish() {
    if (visiting || !S.me || !S.me.name || S.me.oculto || S.ban) return;
    var plots = {}; for (var k in S.plots) { var p = S.plots[k]; plots[k] = p.crop ? { crop: p.crop, g: p.g, w: p.w, ripe: p.ripe || 0, weed: p.weed || 0, bug: p.bug || 0 } : { crop: null }; }
    var data = JSON.stringify({ name: S.me.name, at: agora(), lvl: S.lvl, xp: S.xp || 0, coins: S.coins, inv: S.inv || {}, cps: S.cps || [], st: stats(), fl: S.flags || {}, born: S.born, bag: S.bag || {}, xo: (S.xmas && S.xmas.owned) || {}, farm: { pets: S.pets || {}, opt: { fh: friendsCanHarvest(S) }, lots: S.lots, plots: plots, xm: (S.xmas && S.xmas.on) || {}, objs: S.objs, animals: S.animals.map(function (a) { return { id: a.id, t: a.t, home: a.home, fed: a.fed }; }), wildGone: S.wildGone } });
    var send = function (sig) { if (S.me && S.me.oculto) return; var msg = JSON.stringify({ v: 1, id: S.me.id, pub: S.me.pub || null, sig: sig || null, data: data }); nets.forEach(function (n) { if (n.ok) n.mq.pubR(FTOPIC + S.me.id, msg); }); fsPublish(S.me.id, msg); onFarm(S.me.id, msg); };
    if (!SUBTLE || !S.me.priv) return send(null);
    SUBTLE.importKey('jwk', S.me.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
      .then(function (k) { return SUBTLE.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(data)); })
      .then(function (s) { send(b64(s)); }, function () { send(null); });
  }
  function ago(t) { var m = Math.floor((agora() - t) / 60000); if (m < 2) return 'agora'; if (m < 60) return 'há ' + m + ' min'; var h = Math.floor(m / 60); if (h < 48) return 'há ' + h + ' h'; return 'há ' + Math.floor(h / 24) + ' dias'; }
  function drawFriends() {
    var el = $('friendsBody'); if (!el || !$('mFriends').classList.contains('open')) return;
    var on = nets.some(function (n) { return n.ok; }) || (CLOUD && Object.keys(farms).length > 0), list = Object.keys(farms).map(function (k) { return farms[k]; }).sort(function (a, b) { return b.at - a.at; });
    var h = '<p class="mut">' + (on ? '🟢 Conectado. Todo mundo que abre a Fazendinha aparece aqui.' : '⏳ Conectando à lista…') + '</p>';
    if (!list.length) h += '<p class="mut">' + (on ? 'Ainda não chegou nenhuma fazenda.' : '') + '</p>';
    h += '<table class="inv">' + list.map(function (f) {
      var me = S.me && f.id === S.me.id || MINE && MINE.me && f.id === MINE.me.id, lots = (f.farm && f.farm.lots || []).filter(Boolean).length;
      return '<tr><td><b>' + esc(f.name) + '</b>' + (me ? ' <span class="mut">(você)</span>' : '') + (f.ok === false ? ' <span title="Não deu para confirmar que é a mesma pessoa de antes">⚠️</span>' : '') + '<br><span class="mut">Nível ' + f.lvl + ' · ' + lots + ' lotes · ' + (f.farm && f.farm.animals ? f.farm.animals.length : 0) + ' animais · ' + ago(f.at) + '</span></td><td>' + (me ? '' : '<button data-visit="' + esc(f.id) + '">👀 Visitar</button>') + '</td></tr>';
    }).join('') + '</table>';
    h += '<h3>Você</h3><label class="row" style="margin-bottom:8px"><input type="checkbox" id="fzFh"' + (friendsCanHarvest(MINE || S) ? ' checked' : '') + '> Deixar amigos colherem minhas plantas e maçãs prontas (vai para o meu celeiro)</label>'; var fora = !!((MINE || S).me && (MINE || S).me.oculto); h += '<div class="row"><span>' + (fora ? 'Fora da lista. Seu nome: ' : 'Aparece como ') + '<b>' + esc((MINE || S).me && (MINE || S).me.name || '—') + '</b></span>' + (fora ? '<button id="fzRename">🔙 Voltar para a lista</button></div><p class="mut">Enquanto você está fora, outra pessoa pode usar o seu nome.</p>' : '<button id="fzRename">✏️ Trocar nome</button><button id="fzHide">🙈 Sair da lista</button></div>') +
      '<p class="mut">Seu código de jogador: ' + esc((MINE || S).me ? (MINE || S).me.id : '') + '. Ele fica guardado neste navegador. Para usar a mesma fazenda em outro computador, use o 💾 Backup.</p>';
    el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('[data-visit]'), function (b) { b.onclick = function () { visit(b.getAttribute('data-visit')); }; });
    $('fzRename').onclick = function () { if (visiting) goHome(); askName(); };
    $('fzFh').onchange = function () { var me = MINE || S; if (!me.opts) me.opts = {}; me.opts.fh = this.checked; if (MINE) { try { localStorage.setItem(KEY, packSave(MINE)); } catch (e) {} } else { save(); pubSoon(1); } toast(this.checked ? 'Amigos podem colher para você' : 'Só você colhe na sua fazenda'); };
    if (!fora) $('fzHide').onclick = function () { if (visiting) goHome(); if (!ask('Tirar sua fazenda da lista? Ela continua salva aqui, mas fora da lista outra pessoa pode usar o seu nome. Para voltar, use “Voltar para a lista”.')) return; nets.forEach(function (n) { if (n.ok) n.mq.clearR(FTOPIC + S.me.id); }); fsHide(S.me.id); delete farms[S.me.id]; S.me.oculto = 1; save(); saveNow(); clearTimeout(pubT); drawFriends(); toast('Você saiu da lista'); };
  }
  function visit(id) {
    var f = farms[id]; if (!f || !f.farm) return;
    if (!MINE) MINE = S;
    var d = f.farm; visiting = f;
    S = { v: 1, pets: d.pets || {}, opts: { fh: !(d.opt && d.opt.fh === false) }, xmas: { owned: {}, on: d.xm || {} }, bag: {}, coins: f.coins, xp: 0, lvl: f.lvl, lots: d.lots || [], plots: d.plots || {}, objs: d.objs || [], animals: d.animals || [], inv: {}, wildGone: d.wildGone || {}, daily: {}, nid: 0 };
    live = {}; yard = {}; stopPlacing(); closeAll(); $('gift').classList.remove('show'); $('chest').classList.remove('show'); helpTap.warned = 0; $('visitbar').classList.add('on'); $('visitName').textContent = f.name; $('bar').style.display = 'none'; hud(); center();
    toast('👀 Visitando a fazenda de ' + esc(f.name));
  }
  function goHome() { if (!MINE) return; S = MINE; MINE = null; visiting = null; live = {}; yard = {}; setTimeout(showGift, 100); setTimeout(showChest, 120); sendHelp(); if (S.helpXp) { S.xp -= S.helpXp; var hx = S.helpXp; S.helpXp = 0; addXp(hx); save(); } $('visitbar').classList.remove('on'); $('bar').style.display = ''; hud(); center(); }
  $('visitHome').onclick = goHome;
  $('bFriends').onclick = function () { $('mFriends').classList.add('open'); fsList(); drawFriends(); };
  /* ================== nome obrigatório e único ================== */
  var NOME_PAGINAS = 20, nomeObrig = false, conferindo = false, entrando = false, etapaNome = 'nome', dupIds = null;
  function semNome() { var s = MINE || S; return !s.ban && !(s.me && s.me.name); }
  function exigirNome() {
    if (semNome()) { if (!nomeObrig) { nomeObrig = true; askName(); } }
    else if (nomeObrig) { nomeObrig = false; $('mName').classList.remove('open'); }
  }
  function limparNome(v) { return String(v || '').replace(/\s+/g, ' ').replace(/[<>\p{Cc}\p{Cf}\u115f\u1160\u2800\u3164\uffa0]/gu, '').replace(/ +/g, ' ').trim().slice(0, 20).replace(/[\ud800-\udbff]$/, '').trim(); }
  /* chave de comparação: "  JOSÉ " e "jose" são o mesmo nome */
  function nomeChave(v) { return limparNome(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\p{Default_Ignorable_Code_Point}]/gu, '').normalize('NFKC').replace(/\s+/g, ' ').trim(); }
  /* lista inteira e fresca da nuvem; qualquer falha recusa (nunca aceita sem conferir) */
  function nomesNaNuvem() {
    var out = [], pags = 0;
    function pagina(tok) {
      return fs('GET', 'fazendinha?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')).then(function (r) {
        if (!ehObj(r)) throw new Error('lista ilegível');
        arr(r.documents).forEach(function (d) { try { var id = d.name.split('/').pop(), nm = JSON.parse(JSON.parse(d.fields.msg.stringValue).data).name; if (idJogador(id) && typeof nm === 'string') out.push({ id: id, name: nm }); } catch (e) {} });
        if (!r.nextPageToken) return out;
        if (++pags >= NOME_PAGINAS) throw new Error('lista grande demais');
        return pagina(r.nextPageToken);
      });
    }
    return pagina('');
  }
  function mostrarEtapa(n) { etapaNome = n; ['nome', 'dup', 'entrar'].forEach(function (e) { $(e + 'Step').style.display = e === n ? '' : 'none'; }); }
  function askName() {
    var m = /[#&]nome=([^&]+)/.exec(location.hash), tem = S.me && S.me.name, sug = tem || (m ? decodeURIComponent(m[1]) : '');
    mostrarEtapa('nome'); $('nameIn').value = sug.slice(0, 20); $('nameNo').style.display = tem ? '' : 'none'; $('mName').classList.add('open'); setTimeout(function () { $('nameIn').focus(); }, 50);
  }
  function gravarNome(v) {
    S.me.name = v; delete S.me.oculto; save(); saveNow(); escrowCode(); nomeObrig = false; $('mName').classList.remove('open'); toast('Pronto, ' + esc(v) + '! Sua fazenda está na lista 👥'); lastPubFs = 0; pubSoon(1); drawFriends();
  }
  $('nameGo').onclick = function () {
    if (conferindo || visiting) return;
    ensureMe();
    var v = limparNome($('nameIn').value), chave = nomeChave(v), id = S.me.id, btn = this;
    if (!chave) { toast('Escreva um nome'); return; }
    if (!S.me.oculto && chave === nomeChave(S.me.name)) { gravarNome(v); return; }   /* já é o meu nome */
    var fim = function () { conferindo = false; btn.disabled = false; btn.textContent = 'Entrar na lista'; };
    conferindo = true; btn.disabled = true; btn.textContent = '⏳ Conferindo…';
    return nomesNaNuvem().then(function (lista) {
      fim();
      if (visiting || !S.me || S.me.id !== id || etapaNome !== 'nome' || !$('mName').classList.contains('open')) return;
      var iguais = lista.concat(Object.keys(farms).map(function (k) { return farms[k]; })).filter(function (f) { return f.id !== id && nomeChave(f.name) === chave; });
      if (!iguais.length) { gravarNome(v); return; }
      dupIds = iguais.map(function (f) { return f.id; }); $('dupNome').textContent = iguais[0].name; mostrarEtapa('dup');
    }, function () { fim(); toast('Não deu para conferir se o nome está livre. Tente de novo.', 4000); });
  };
  $('nameIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('nameGo').click(); });
  /* --- entrar numa fazenda que já existe: código de recuperação ou arquivo de backup --- */
  function irEntrar(ids) { dupIds = ids; $('entrarIn').value = ''; mostrarEtapa('entrar'); }
  function serveFazenda(j) { if (!dupIds || (j.me && dupIds.indexOf(j.me.id) >= 0)) return true; toast('Essa é de outra fazenda, não a desse nome. Nada foi trocado.', 4000); return false; }
  function entrou() { closeAll(); if (semNome()) askName(); }
  function entrarPorArquivo(txt) {
    if (entrando) return Promise.resolve(false);
    var j = lerBackup(txt); if (!j || !serveFazenda(j)) return Promise.resolve(false);
    var code = j.me && j.me.code, btn = $('entrarArq');
    entrando = true; btn.disabled = true; btn.textContent = '⏳ Conferindo…';
    /* o arquivo só prova quem é: se a nuvem tem a fazenda, vale a da nuvem (o backup pode ser velho) */
    return (code ? Promise.resolve().then(function () { return cloudLoad(code); }).catch(function (e) { if ((e && e.status === 404) || /nada salvo/.test(e && e.message)) return null; throw e; }) : Promise.resolve(null)).then(function (n) {
      if (n && !(n.me && n.me.id === j.me.id)) { toast('A fazenda desse código na nuvem é outra. Nada foi trocado.', 4000); return false; }
      var f = n || j;
      if (!ask('Achei a fazenda “' + ((f.me && f.me.name) || 'sem nome') + '” (nível ' + f.lvl + ')' + (n ? ' na nuvem' : ' no arquivo') + '. Trocar a fazenda deste navegador por ela?')) return false;
      if (!n) f.mod = agora();
      if (!adopt(f)) return false;
      if (!n) cloudSaveSoon(1000);
      entrou(); toast(n ? '📥 Fazenda carregada da nuvem' : '📂 Fazenda carregada do arquivo'); return true;
    }, function () { toast('A nuvem não respondeu, então nada foi trocado. Tente de novo.', 4000); return false; }).then(function (ok) { entrando = false; btn.disabled = false; btn.textContent = '📂 Escolher arquivo'; return ok; });
  }
  $('nameTenho').onclick = function () { irEntrar(null); };
  $('dupSim').onclick = function () { irEntrar(dupIds); };
  $('dupNao').onclick = function () { mostrarEtapa('nome'); $('nameIn').focus(); };
  $('entrarVoltar').onclick = function () { mostrarEtapa('nome'); };
  $('entrarGo').onclick = function () {
    if (entrando) return;
    entrando = true;
    return abrirPorCodigo(cleanCode($('entrarIn').value), this, '📥 Entrar', serveFazenda).then(function (ok) { entrando = false; if (ok && semNome()) askName(); return ok; });
  };
  $('entrarIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('entrarGo').click(); });
  $('entrarArq').onclick = function () { $('entrarFile').value = ''; $('entrarFile').click(); };
  $('entrarFile').onchange = function () { var f = this.files && this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { entrarPorArquivo(String(r.result)); }; r.readAsText(f); };
  ensureMe().then(exigirNome);
  netStart();
  setInterval(function () { if (!visiting) pubSoon(); }, 5 * 60000);

  /* ================== nuvem: Firebase do FubasCord ==================
     - Cada navegador entra como visitante anônimo (token guardado à parte, renovado sozinho).
     - Save completo: criptografado com o código de recuperação (AES-GCM), em fazendinha_saves/<hash do código>.
       Sem o código ninguém lê; com o código você abre a mesma fazenda em outro computador.
     - Lista de amigos: a mesma mensagem assinada da lista ao vivo, em fazendinha/<id>, para quem abrir depois. */
  var FB = { apiKey: 'AIzaSyD5D9dBV50PY1OJsDtZmufIVbfOyI1Hf7o', projectId: 'fubascord', appId: 'fubascord-prod-v1' };
  var FSB = 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/artifacts/' + FB.appId + '/public/data/';
  var CLOUD = true, AUTHK = 'fazendinha.auth', cloudInfo = { last: 0, err: '', busy: false }, csT = null, lastList = 0, lastPubFs = 0;
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('sem resposta')); }, ms); })]); }
  function jfetch(url, opt) { return withTimeout(fetch(url, opt).then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) { var er = new Error(j && j.error && (j.error.message || j.error.status) || ('HTTP ' + r.status)); er.status = r.status; throw er; } return j; }); }), 15000); }
  function authGet() { try { return JSON.parse(localStorage.getItem(AUTHK) || 'null'); } catch (e) { return null; } }
  function authSet(a) { try { localStorage.setItem(AUTHK, JSON.stringify(a)); } catch (e) {} }
  var tokP = null;
  function token() {
    var a = authGet(); if (a && a.id && a.exp > Date.now() + 60000) return Promise.resolve(a.id);
    if (tokP) return tokP;
    var signUp = function () { return jfetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) }).then(function (j) { authSet({ id: j.idToken, rt: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 }); return j.idToken; }); };
    var refresh = function () { return jfetch('https://securetoken.googleapis.com/v1/token?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) }).then(function (j) { authSet({ id: j.id_token, rt: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }); return j.id_token; }); };
    tokP = (a && a.rt ? refresh().catch(signUp) : signUp()).then(function (t) { tokP = null; return t; }, function (e) { tokP = null; throw e; });
    return tokP;
  }
  function fs(method, path, body, keep) { return token().then(function (t) { return jfetch(FSB + path, { method: method, keepalive: !!keep, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: body ? JSON.stringify(body) : undefined }); }); }
  /* código de recuperação: 16 letras (80 bits), mostrado como XXXX-XXXX-XXXX-XXXX */
  var CALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'.split('').concat(['L']).join('');
  function newCode() { var a = new Uint8Array(16), s = ''; crypto.getRandomValues(a); for (var k = 0; k < 16; k++) s += CALPH[a[k] % 32]; return s; }
  function prettyCode(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function cleanCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function hexOf(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function codeDoc(code) { return SUBTLE.digest('SHA-256', enc.encode('fazendinha:' + code)).then(function (h) { return hexOf(h).slice(0, 40); }); }
  function codeKey(code) { return SUBTLE.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) { return SUBTLE.deriveKey({ name: 'PBKDF2', salt: enc.encode('fazendinha.v1'), iterations: 120000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }); }
  var keyCache = {};
  function keyFor(code) { return keyCache[code] || (keyCache[code] = codeKey(code)); }
  function ensureCode() { if (!S.me) S.me = { id: rid(10), name: '' }; if (!S.me.code) { S.me.code = newCode(); saveNow(); } return S.me.code; }
  function cloudSaveSoon(ms) { if (!CLOUD || visiting || !SUBTLE) return; clearTimeout(csT); csT = setTimeout(function () { cloudSave(false); }, ms == null ? 45000 : ms); }
  function cloudSave(keep) {
    if (!CLOUD || visiting || !SUBTLE || TAMPER) return Promise.resolve();   /* save mexido não sobe para a nuvem */
    var code = ensureCode(), at = S.mod || S.seen || agora(), plain = enc.encode(JSON.stringify(S)), iv = new Uint8Array(12); crypto.getRandomValues(iv);
    cloudInfo.busy = true; drawCloud();
    return Promise.all([codeDoc(code), keyFor(code)]).then(function (r) {
      return SUBTLE.encrypt({ name: 'AES-GCM', iv: iv }, r[1], plain).then(function (ct) {
        return fs('PATCH', 'fazendinha_saves/' + r[0], { fields: { v: { integerValue: '1' }, at: { integerValue: String(at) }, iv: { stringValue: b64(iv) }, data: { stringValue: b64(ct) } } }, keep && plain.length < 60000);
      });
    }).then(function (doc) { conferirHora(doc && doc.updateTime); cloudInfo.last = agora(); cloudInfo.err = ''; cloudInfo.busy = false; drawCloud(); },
      function (e) { cloudInfo.err = String(e && e.message || e); cloudInfo.busy = false; drawCloud(); cloudSaveSoon(120000); });
  }
  /* a hora gravada pela nuvem não passa pelo relógio da página: se o nosso estiver longe dela, foi mexido */
  function conferirHora(ut) {
    var t = Date.parse(ut || ''); if (!isFinite(t) || !relogio.ok || Math.abs(agora() - t) < 10 * MIN) return;
    relogio = { t: t, p: performance.now(), ok: true }; guardarRelogio(); ajustarFuturo(S, t);
    if (!S.flags) S.flags = {}; if (!S.flags.relogio) S.flags.relogio = t; S.mod = t; saveNow(); pubSoon(1); cloudSaveSoon(1500);
  }
  function cloudLoad(code) {
    return Promise.all([codeDoc(code), keyFor(code)]).then(function (r) {
      return fs('GET', 'fazendinha_saves/' + r[0]).then(function (doc) {
        var f = doc && doc.fields; if (!f || !f.data) throw new Error('nada salvo com esse código');
        return SUBTLE.decrypt({ name: 'AES-GCM', iv: unb64(f.iv.stringValue) }, r[1], unb64(f.data.stringValue)).then(function (pt) { var j = validarSave(JSON.parse(new TextDecoder().decode(pt))); if (!j) throw new Error('fazenda ilegível'); j.__at = +f.at.integerValue || 0; return j; });
      });
    });
  }
  /* datas que nunca mudam numa fazenda: se o save daqui trocou ou perdeu alguma em relação à nuvem, ele foi mexido */
  function regrediu(aqui, nuvem) {
    var sa = aqui.stats, sn = nuvem.stats, novos = function (a, b) { return arr(a).some(function (x) { return arr(b).indexOf(x) < 0; }); };
    if (!sn || novos(aqui.zer, nuvem.zer) || novos(aqui.grants, nuvem.grants)) return false;   /* ajuste do admin ainda não subiu */
    if (!sa || (sn.L && !sa.L)) return true;
    var dif = function (a, b) { return Math.abs((a || 0) - (b || 0)) > 1000; };
    return dif(aqui.born, nuvem.born) || dif(sa.since, sn.since) || !!(sn.L && (dif(sa.L.since, sn.L.since) || dif(sa.L.xp0, sn.L.xp0)));
  }
  function adopt(j) {
    var ban = S.ban, banAt = S.banAt; delete j.__at; if (!validarSave(j)) return false;
    if (relogio.ok) ajustarFuturo(j, agora()); if (ban && !j.ban) j.ban = ban; if (banAt > (j.banAt || 0)) j.banAt = banAt;
    S = j; stats(); ledger(); live = {}; yard = {}; gCache = null; saveNow(); hud(); pubSoon(1); setTimeout(function () { checkBans(true); }, 0); if (!S.me) ensureMe(); exigirNome(); return true;
  }
  /* ao abrir: se a nuvem tem uma versão mais nova (jogada em outro computador), usa ela */
  function cloudSync() {
    if (!CLOUD || !SUBTLE) return;
    var code = ensureCode(), mine = Math.min(BOOTMOD, agora());
    cloudLoad(code).then(function (j) {
      if (!TAMPER && !visiting && !(j.__at > mine + 5000) && regrediu(S, j)) TAMPER = true;   /* nuvem mais nova é adotada de qualquer jeito */
      if (TAMPER && !visiting) { var fl = Object.assign({}, j.flags || {}, S.flags || {}); fl.lacre = (S.flags && S.flags.lacre) || agora(); j.flags = fl; j.mod = agora(); adopt(j); TAMPER = false; toast('⏪ O save deste navegador foi mexido. A fazenda voltou para a última versão boa da nuvem (compras feitas com moedas falsas foram desfeitas).', 8000); }
      else if (j.__at > mine + 5000 && !visiting) { adopt(j); toast('☁️ Fazenda atualizada com a versão da nuvem'); } else cloudSaveSoon(2000); cloudInfo.last = agora(); drawCloud(); setTimeout(cpSave, 3000); },
      function (e) { if (/nada salvo|404|NOT_FOUND/i.test(String(e && e.message) + (e && e.status))) { cloudSaveSoon(1500); setTimeout(cpSave, 3000); } else { cloudInfo.err = String(e && e.message || e); drawCloud(); } });
  }
  /* --- foto do começo do dia: uma cópia por dia na nuvem (últimos 7 dias), para o admin poder voltar no tempo --- */
  function dayKey(t) { var d = diaJogo(t); return d.getUTCFullYear() + '-' + doisD(d.getUTCMonth() + 1) + '-' + doisD(d.getUTCDate()); }
  function cpDoc(hash, day) { return 'fazendinha_saves/' + hash + '_' + day.replace(/-/g, ''); }
  function cpSave() {
    if (!CLOUD || visiting || !SUBTLE || TAMPER) return Promise.resolve(false); var day = dayKey(); if (S.cp === day) return Promise.resolve(true);
    var code = ensureCode(), plain = enc.encode(JSON.stringify(S)), iv = new Uint8Array(12), lvl0 = S.lvl, c0 = S.coins; crypto.getRandomValues(iv);
    return Promise.all([codeDoc(code), keyFor(code)]).then(function (r) {
      return SUBTLE.encrypt({ name: 'AES-GCM', iv: iv }, r[1], plain).then(function (ct) {
        return fs('PATCH', cpDoc(r[0], day), { fields: { v: { integerValue: '1' }, day: { stringValue: day }, at: { integerValue: String(agora()) }, coins: { integerValue: String(c0) }, lvl: { integerValue: String(lvl0) }, iv: { stringValue: b64(iv) }, data: { stringValue: b64(ct) } } }).then(function () {
          var list = (S.cps || []).filter(function (d) { return d !== day; }).concat(day).sort(), old = list.length > 7 ? list.slice(0, list.length - 7) : [];
          S.cps = list.slice(-7); S.cp = day; saveNow(); pubSoon(1);
          old.forEach(function (d) { fs('DELETE', cpDoc(r[0], d)).catch(function () {}); });
        });
      });
    }).then(function () { return true; }, function () { return false; });
  }
  /* antes de zerar tem que existir a foto de hoje; a que já está na nuvem (outro aparelho) nunca é sobrescrita */
  function fotoAntesDeZerar() {
    var day = dayKey(), code = ensureCode();
    return codeDoc(code).then(function (hash) {
      return fs('GET', cpDoc(hash, day)).then(function (doc) {
        if (!doc || !doc.fields || !doc.fields.data) return false;
        var s = MINE || S; s.cps = (s.cps || []).filter(function (d) { return d !== day; }).concat(day).sort().slice(-7); s.cp = day; saveNow(); return true;
      }, function (e) { return e && e.status === 404 ? cpSave() : false; });
    }).catch(function () { return false; });
  }
  /* o admin manda voltar: carrega a foto daquele dia, mantendo quem é o jogador e o que já foi recebido */
  function restoreDay(day) {
    var code = S.me && S.me.code; if (!code) return Promise.reject(new Error('sem código'));
    return Promise.all([codeDoc(code), keyFor(code)]).then(function (r) {
      return fs('GET', cpDoc(r[0], day)).then(function (doc) {
        var f = doc && doc.fields; if (!f || !f.data) throw new Error('sem foto desse dia');
        return SUBTLE.decrypt({ name: 'AES-GCM', iv: unb64(f.iv.stringValue) }, r[1], unb64(f.data.stringValue)).then(function (pt) {
          var j = JSON.parse(new TextDecoder().decode(pt)), keep = S;
          j.me = keep.me; j.grants = (keep.grants || []).slice(); j.helpsDone = (keep.helpsDone || []).slice(); j.cps = keep.cps; j.cp = keep.cp; j.zer = (keep.zer || []).slice(); j.gifts = keep.gifts; j.mod = agora();
          if (!adopt(j)) throw new Error('foto ilegível'); cloudSave(false); return true;
        });
      });
    });
  }
  /* lista de amigos guardada (além da ao vivo) */
  function fsPublish(id, msg) { if (!CLOUD || Date.now() - lastPubFs < 20000) return; lastPubFs = Date.now(); fs('PATCH', 'fazendinha/' + id, { fields: { msg: { stringValue: msg } } }).catch(function () { lastPubFs = 0; }); }
  function fsList() { if (!CLOUD || Date.now() - lastList < 30000) return; lastList = Date.now(); fs('GET', 'fazendinha?pageSize=300').then(function (r) { (r && r.documents || []).forEach(function (d) { var id = d.name.split('/').pop(), m = d.fields && d.fields.msg && d.fields.msg.stringValue; if (m) onFarm(id, m); }); }, function () { lastList = 0; }); }
  function fsHide(id) { if (CLOUD) fs('DELETE', 'fazendinha/' + id).catch(function () {}); }
  /* painel 💾 */
  function drawCloud() {
    var el = $('cloudStatus'); if (!el) return;
    var code = S.me && S.me.code ? prettyCode(S.me.code) : '…';
    $('recCode').textContent = code;
    el.innerHTML = !CLOUD ? 'Nuvem desligada neste modo de teste.' : cloudInfo.busy ? '⏳ Salvando na nuvem…' : cloudInfo.err ? '<span class="bad">Não consegui falar com a nuvem agora</span> <small>(' + esc(cloudInfo.err) + ')</small>. Sua fazenda continua salva neste navegador e tento de novo sozinho.' : cloudInfo.last ? '<span class="ok">☁️ Salvo na nuvem</span> às ' + new Date(cloudInfo.last).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : 'Ainda não salvou na nuvem nesta visita.';
  }
  $('cloudNow').onclick = function () { saveNow(); cloudSave(false); };
  $('recCopy').onclick = function () { var c = prettyCode(ensureCode()), done = function () { toast('📋 Código copiado'); }; try { navigator.clipboard.writeText(c).then(done, function () { prompt('Copie o código:', c); }); } catch (e) { prompt('Copie o código:', c); } };
  function abrirPorCodigo(c, btn, rotulo, aceita) {
    if (c.length !== 16) { toast('O código tem 16 letras e números'); return Promise.resolve(false); }
    if (S.me && c === S.me.code) { toast('Esse já é o código desta fazenda'); return Promise.resolve(false); }
    btn.disabled = true; btn.textContent = '⏳ Procurando…';
    return cloudLoad(c).then(function (j) { if (aceita && !aceita(j)) return; if (!ask('Achei a fazenda “' + ((j.me && j.me.name) || 'sem nome') + '” (nível ' + j.lvl + '). Trocar a fazenda deste navegador por ela?')) return; if (!adopt(j)) return; closeAll(); toast('📥 Fazenda carregada da nuvem'); return true; },
      function (e) { toast(/nada salvo|404|NOT_FOUND/i.test(String(e && e.message) + (e && e.status)) ? 'Não achei nenhuma fazenda com esse código' : /OperationError|decrypt/i.test(String(e && e.name) + String(e && e.message)) ? 'Código errado' : 'A nuvem não respondeu. Tente de novo.', 3000); })
      .then(function (ok) { btn.disabled = false; btn.textContent = rotulo; return !!ok; });
  }
  $('recGo').onclick = function () { abrirPorCodigo(cleanCode($('recIn').value), this, '📥 Abrir esta fazenda'); };
  /* ================== versão, bichos do pátio, maçãs e colheita por amigos ================== */
  var VERSION = '2026.12.30.21';
  (function () { var v = $('ver'); if (v) v.textContent = 'v' + VERSION; })();
  /* --- nomes e carinho no cachorro e no burrinho --- */
  var PETDEF = { cachorro: { n: 'Cachorro', def: 'Totó' }, burro: { n: 'Burrinho', def: 'Pipoca' } };
  function petName(t) { var P = S.pets && S.pets[t]; return (P && P.n) || PETDEF[t].def; }
  function petAt(wx, wy) { var best = null, bd = 0.75; Object.keys(yard).forEach(function (k) { var P = yard[k], d = Math.hypot(P.x - wx, P.y - wy); if (d < bd) { bd = d; best = P; } }); return best; }
  function petByType(t) { var r = null; Object.keys(yard).forEach(function (k) { if (yard[k].t === t) r = yard[k]; }); return r; }
  var petSel = null;
  function openPet(P) {
    petSel = P; var mine = !visiting;
    $('petTitle').textContent = (P.t === 'cachorro' ? '🐕 ' : '🫏 ') + petName(P.t);
    $('petSub').textContent = PETDEF[P.t].n + (mine ? ' da sua fazenda' : ' de ' + visiting.name);
    $('petNameRow').style.display = mine ? '' : 'none'; $('petIn').value = petName(P.t);
    drawPetCare(); $('mPet').classList.add('open');
  }
  function cuddle(P) {
    P.happy = WT; if (!visiting && P.t && PETDEF[P.t]) { careOf('pets', P.t).l = agora(); save(); } for (var i = 0; i < 7; i++) fx.push({ k: 'heart', x: P.x + (Math.random() - 0.5) * 0.5, y: P.y + (Math.random() - 0.5) * 0.3, t0: performance.now() + i * 140, d: 1500, s: 0.7 + Math.random() * 0.6 });
    [660, 880, 990].forEach(function (f, k) { tone(f, 0.12, 0.045, 'sine', k * 0.08); });
  }
  $('petHug').onclick = function () { if (!petSel) return; cuddle(petSel); drawPetCare(); setTimeout(function () { $('mPet').classList.remove('open'); }, 700); };
  $('petSave').onclick = function () { if (!petSel || visiting) return; var v = $('petIn').value.replace(/[<>]/g, '').trim().slice(0, 16); if (!v) { toast('Escreva um nome'); return; } if (!S.pets) S.pets = {}; S.pets[petSel.t] = { n: v }; save(); pubSoon(1); $('petTitle').textContent = (petSel.t === 'cachorro' ? '🐕 ' : '🫏 ') + v; toast('Agora ele se chama ' + esc(v) + '!'); cuddle(petSel); };
  function drawHeart(x, y, s, a) { ctx.save(); ctx.globalAlpha = 1 - a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-12, -2, -8, -12, 0, -6); ctx.bezierCurveTo(8, -12, 12, -2, 0, 6); ctx.closePath(); fillS('#ff4f7a', 1.6); ell(-4, -6, 2, 1.4, -0.5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.restore(); }
  /* --- maçãs: árvores frutíferas dão poucas maçãs baratas, e demoram mais que qualquer plantação --- */
  var APPLE_T = 36 * HOUR, APPLE_Q = 3;
  function appleReady(o, now) { if (o.fr == null) o.fr = now; return now >= o.fr; }
  function pickApples(o, now, who) { var inv = who.inv || (who.inv = {}); inv.maca = (inv.maca || 0) + APPLE_Q; if (who === S) ledger().harv += APPLE_Q; o.fr = now + APPLE_T; }
  /* árvore guardada leva a espera das maçãs (s.frutas), senão guardar e recolocar zerava o tempo; no máximo uma por árvore no inventário */
  function guardarFrutas(s, lista) { var ficam = lista.sort(function (a, b) { return b - a; }).slice(0, (s.bag && s.bag.arvore) || 0); if (ficam.length) s.frutas = ficam; else delete s.frutas; }
  function frutasPendentes(s, now) { return arr(s.frutas).filter(function (fr) { return fr > now; }); }
  /* --- colheita por amigos (o dono escolhe se deixa) --- */
  function friendsCanHarvest(s) { return !(s.opts && s.opts.fh === false); }

  /* ================== cuidados e humor dos animais ==================
     Água, comida, limpeza e carinho dão o humor (0 a 100), mostrado com carinhas de vez em quando e no mouse.
     Bichos do cercado bem cuidados produzem 10% mais rápido; tristes, 25% mais devagar. Nada disso dá moeda. */
  var CARE = { agua: 12 * HOUR, comida: 16 * HOUR, carinho: 24 * HOUR, sujeira: 7 * HOUR, maxSuj: 3, racaoPet: 3 };
  function careState() { if (!S.care) S.care = { pens: {}, pets: {} }; if (!S.care.pens) S.care.pens = {}; if (!S.care.pets) S.care.pets = {}; return S.care; }
  function careOf(kind, id) { var c = careState()[kind], now = agora(); if (!c[id]) c[id] = { w: now, f: now, l: now - CARE.carinho / 2, dirt: [], dn: now + CARE.sujeira * (0.6 + Math.random() * 0.6) }; return c[id]; }
  function lvl(ts, T, now) { return ts ? Math.max(0, Math.min(100, 100 - (now - ts) / T * 100)) : 50; }
  function moodOf(ent, now) {
    var c, food;
    if (ent.pet) { c = careOf('pets', ent.t); food = lvl(c.f, CARE.comida, now); }
    else { c = careOf('pens', ent.home); food = ent.fed ? 100 : 25; }
    var water = lvl(c.w, CARE.agua, now), clean = Math.max(0, 100 - 34 * (c.dirt || []).length), love = lvl(ent.pet ? c.l : (ent.l || 0), CARE.carinho, now);
    var m = Math.round(water * 0.3 + food * 0.3 + clean * 0.25 + love * 0.15), needs = [];
    if (water < 35) needs.push('💧'); if (food < 35) needs.push(ent.pet ? '🍖' : '🌾'); if (clean < 60) needs.push('🧹'); if (love < 25) needs.push('💗');
    return { m: m, water: water, food: food, clean: clean, love: love, needs: needs, face: m >= 80 ? '😄' : m >= 60 ? '🙂' : m >= 40 ? '😐' : m >= 20 ? '😟' : '😢' };
  }
  function moodText(md) { return md.face + ' Humor ' + md.m + '% · 💧 ' + Math.round(md.water) + '% · 🍽️ ' + Math.round(md.food) + '% · 🧹 ' + Math.round(md.clean) + '% · 💗 ' + Math.round(md.love) + '%'; }
  function prodFactor(a) { if (visiting) return 1; var m = moodOf(a, agora()).m; return m >= 75 ? 0.9 : m < 35 ? 1.25 : 1; }
  /* sujeira nasce com o tempo no cercado e em volta dos bichos do pátio */
  function careTick(now) {
    if (visiting) return; var cs = careState();
    S.objs.forEach(function (o) { if (!BUILD[o.t] || !BUILD[o.t].cap || !S.animals.some(function (a) { return a.home === o.id; })) return; var c = careOf('pens', o.id), d = def(o.t);
      while (now > c.dn && c.dirt.length < CARE.maxSuj) { c.dirt.push({ id: rid(5), x: o.x + 0.3 + Math.random() * (d.w - 0.6), y: o.y + 0.3 + Math.random() * (d.h - 0.6) }); c.dn += CARE.sujeira * (0.6 + Math.random() * 0.8); }
      if (c.dirt.length >= CARE.maxSuj && now > c.dn) c.dn = now + CARE.sujeira; });
    ['cachorro', 'burro'].forEach(function (t) { var home = S.objs.filter(function (o) { return o.t === (t === 'cachorro' ? 'casinha' : 'celeiro'); })[0]; if (!home) return; var c = careOf('pets', t), bx = home.x + (t === 'cachorro' ? 0.9 : -0.6), by = home.y + (t === 'cachorro' ? 1.5 : 2.4);
      while (now > c.dn && c.dirt.length < CARE.maxSuj) { var px = bx + (Math.random() - 0.5) * 1.6, py = by + (Math.random() - 0.5) * 1.2; if (owned(Math.floor(px), Math.floor(py)) && !objAt(Math.floor(px), Math.floor(py)) && !S.plots[Math.floor(py) * N + Math.floor(px)]) c.dirt.push({ id: rid(5), x: px, y: py }); c.dn += CARE.sujeira * (0.6 + Math.random() * 0.8); }
      if (c.dirt.length >= CARE.maxSuj && now > c.dn) c.dn = now + CARE.sujeira; });
  }
  function allDirt() { var out = [], cs = S.care; if (!cs) return out; ['pens', 'pets'].forEach(function (k) { Object.keys(cs[k] || {}).forEach(function (id) { (cs[k][id].dirt || []).forEach(function (d) { out.push({ d: d, kind: k, id: id }); }); }); }); return out; }
  function dirtAtPt(wx, wy) { var best = null, bd = 0.42; allDirt().forEach(function (e) { var dd = Math.hypot(e.d.x - wx, e.d.y - wy); if (dd < bd) { bd = dd; best = e; } }); return best; }
  function cleanDirt(e) { var c = S.care[e.kind][e.id]; c.dirt = c.dirt.filter(function (q) { return q.id !== e.d.id; }); fx.push({ k: 'dust', x: e.d.x, y: e.d.y, t0: performance.now() }); fxAt(e.d.x - 0.5, e.d.y - 0.5, '🧹 limpo', '#2f6a1a'); tone(520, 0.06, 0.04); tone(780, 0.08, 0.04, 'sine', 0.05); save(); }
  function drawDirtPile(d) {
    var p = iso(d.x, d.y); shadow(p[0], p[1], 9, 3);
    ell(p[0], p[1] - 3, 9, 4.5); fillS('#7a4a26', 1.4); ell(p[0] + 1, p[1] - 7, 6.5, 3.6); fillS('#8a5530', 1.3); ell(p[0] + 1.5, p[1] - 10.5, 3.8, 2.6); fillS('#9a6236', 1.2);
    for (var k = 0; k < 2; k++) { var t = WT / 300 + k * 3 + d.x, fx2 = p[0] + Math.cos(t) * 10, fy = p[1] - 18 + Math.sin(t * 1.7) * 5; ell(fx2, fy, 1.6, 1.6); ctx.fillStyle = '#222'; ctx.fill(); ell(fx2 - 1, fy - 1.6, 1.4, 0.9); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); }
  }
  /* carinha de humor de vez em quando (cada bicho na sua vez) */
  function moodBubbleDue(id) { return ((WT / 1000 + id * 3.7) % 14) < 2.2; }
  function moodBubble(ent, px, py, id) { if (!moodBubbleDue(id)) return; var md = moodOf(ent, agora()); bubble(px, py, md.needs.length && md.m < 60 ? md.needs[Math.floor(WT / 1100) % md.needs.length] : md.face, WT, md.m < 40 ? '#ffe9e4' : '#fffdf3'); }
  /* bichos do pátio: água, comida e limpeza pelo painel do bicho */
  function petEnt(t) { return { pet: 1, t: t }; }
  function drawPetCare() {
    if (!petSel) return; var md = moodOf(petEnt(petSel.t), agora()), c = careOf('pets', petSel.t), mine = !visiting;
    var bar = function (n, v) { return '<div class="row" style="gap:6px;justify-content:center;font-size:13px"><span style="width:76px;text-align:right">' + n + '</span><span style="flex:0 0 150px;height:9px;background:#eadfc6;border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(v) + '%;background:' + (v < 35 ? '#e5684a' : v < 65 ? '#f2c230' : '#5fb847') + '"></i></span></div>'; };
    $('petBars').innerHTML = '<div style="font-size:30px">' + md.face + '</div><p class="mut" style="margin:2px 0 8px">Humor ' + md.m + '%</p>' + bar('💧 Água', md.water) + bar('🍖 Comida', md.food) + bar('🧹 Limpeza', md.clean) + bar('💗 Carinho', md.love);
    $('petCare').style.display = mine ? '' : 'none';
    $('petClean').disabled = !(c.dirt || []).length; $('petClean').textContent = (c.dirt || []).length ? '🧹 Limpar sujeira (' + c.dirt.length + ')' : '🧹 Tudo limpo';
    $('petFood').textContent = '🍖 Comida (' + CARE.racaoPet + ' 🪙)';
  }
  $('petWater').onclick = function () { if (!petSel || visiting) return; careOf('pets', petSel.t).w = agora(); fx.push({ k: 'drop', x: petSel.x, y: petSel.y, t0: performance.now(), d: 700 }); tone(880, 0.08, 0.04); save(); drawPetCare(); };
  $('petFood').onclick = function () { if (!petSel || visiting) return; var c = careOf('pets', petSel.t); if (lvl(c.f, CARE.comida, agora()) > 90) { toast(petName(petSel.t) + ' já está de barriga cheia'); return; } if (!pay(CARE.racaoPet)) return; c.f = agora(); fxAt(petSel.x - 0.5, petSel.y - 0.5, '🍖 nham!', '#7a4a00'); tone(520, 0.08, 0.04); tone(660, 0.08, 0.04, 'sine', 0.07); save(); drawPetCare(); };
  $('petClean').onclick = function () { if (!petSel || visiting) return; var c = careOf('pets', petSel.t); c.dirt.forEach(function (d) { fx.push({ k: 'dust', x: d.x, y: d.y, t0: performance.now() }); }); c.dirt = []; tone(780, 0.08, 0.04); save(); drawPetCare(); };
  setInterval(function () { careTick(agora()); }, 30000);

  /* ================== extras com limite: terminar na hora, baú diário, ajudar amigos ================== */
  var LIM = { instDia: 8, ajudaAmigo: 5, ajudaDia: 15, premioAjuda: 4 };
  function today() { return diaTexto(); }
  function dayCount(obj, key) { var t = today(); if (!obj[key] || diaNum(obj[key].day) < diaNum(t)) obj[key] = { day: t, n: 0, per: {} }; return obj[key]; }
  /* --- terminar plantio na hora: custa o valor da colheita proporcional ao tempo que falta (nunca rende mais que esperar) --- */
  function harvestValue(p) { var c = CROPS[p.crop]; return c.q * Math.round(c.sell * sellBonus()); }
  function instantPrice(p, now) { var c = CROPS[p.crop], left = Math.max(0, c.t - growth(p, now)) / c.t; return Math.max(5, Math.ceil(harvestValue(p) * left)); }
  var instK = null;
  function askInstant(k) {
    var p = S.plots[k], now = agora(); if (!p || !p.crop || stage(p, now) === 3 || withered(p, now)) return;
    var used = dayCount(S, 'instDay').n, pr = instantPrice(p, now), c = CROPS[p.crop]; instK = k;
    $('instBody').innerHTML = '<p><b>' + c.n + '</b> fica pronta em ' + fmt(c.t - growth(p, now)) + '.</p><p>Terminar agora custa <b>' + pr + ' 🪙</b>.</p><p class="mut">Você pode usar ' + LIM.instDia + ' vezes por dia (hoje: ' + used + ' de ' + LIM.instDia + '). O preço cai conforme a planta cresce.</p>';
    $('instGo').disabled = used >= LIM.instDia || S.coins < pr; $('instGo').textContent = used >= LIM.instDia ? 'Limite de hoje atingido' : '⚡ Terminar por ' + pr + ' 🪙';
    $('mInst').classList.add('open');
  }
  $('instGo').onclick = function () {
    var k = instK, p = S.plots[k], now = agora(); if (visiting || !p || !p.crop || stage(p, now) === 3 || withered(p, now)) return; var d = dayCount(S, 'instDay'); if (d.n >= LIM.instDia) return;
    var pr = instantPrice(p, now); if (!pay(pr)) return; d.n++;
    settle(p, now); p.g = CROPS[p.crop].t; p.w = 0; p.ripe = now; p.pop = performance.now();
    var x = k % N, y = Math.floor(k / N); for (var i = 0; i < 10; i++) fx.push({ k: 'spark', x: x + 0.5, y: y + 0.5, t0: performance.now(), a: i / 10 * 6.28, c: '#ffe14a' });
    [880, 1175, 1568].forEach(function (f, j) { tone(f, 0.12, 0.05, 'triangle', j * 0.05); }); $('mInst').classList.remove('open'); save(); toast('⚡ ' + CROPS[p.crop].n + ' pronta! Clique para colher');
  };
  /* --- baú diário: abre uma vez por dia; dias seguidos valem mais (até o 7º) --- */
  var DAILY = [20, 30, 40, 50, 60, 80, 120];
  function dailyState() { var d = S.daily || (S.daily = { day: '', streak: 0 }), t = today(), y = diaTexto(agora() - 864e5);
    if (diaNum(d.day) >= diaNum(t)) return { ready: false, streak: d.streak }; return { ready: true, streak: d.day === y ? Math.min(7, d.streak + 1) : 1 }; }
  function showChest() { var on = !visiting && !S.ban && relogio.ok && dailyState().ready;   /* o baú só abre com a hora conferida */ $('chest').classList.toggle('show', on); }
  $('chest').onclick = function () {
    var ds = dailyState(); if (visiting || S.ban || !relogio.ok || !ds.ready) return;
    $('dailyRow').innerHTML = DAILY.map(function (v, i) { var cls = i + 1 < ds.streak ? 'pass' : i + 1 === ds.streak ? 'now' : ''; return '<div class="dd ' + cls + '"><small>Dia ' + (i + 1) + '</small><b>' + v + '</b>🪙</div>'; }).join('');
    $('dailyTxt').textContent = ds.streak > 1 ? ds.streak + ' dias seguidos! Volte amanhã para ganhar mais.' : 'Volte todo dia: cada dia seguido vale mais.';
    $('dailyGo').textContent = 'Pegar ' + DAILY[ds.streak - 1] + ' 🪙'; $('dailyGo').disabled = false; $('mDaily').classList.add('open');
  };
  $('dailyGo').onclick = function () { var ds = dailyState(); if (visiting || S.ban || !relogio.ok || !ds.ready) return; var v = DAILY[ds.streak - 1]; S.daily.day = today(); S.daily.streak = ds.streak; S.coins += v; stats().bonus += v; hud(); coinSound(); chime(); save(); this.disabled = true; this.textContent = '✔ +' + v + ' 🪙'; showChest(); setTimeout(function () { $('mDaily').classList.remove('open'); }, 900); };
  /* --- ajudar amigos: regar e limpar na fazenda deles; o dono recebe a ajuda e quem ajudou ganha um pouco (com limite) --- */
  var helpQ = {}, helpT = null;
  function helpTap(x, y) {
    var k = y * N + x, p = S.plots[k], now = agora(), act = null, ob = objAt(x, y), canH = friendsCanHarvest(S);
    if (ob && ob.t === 'casinha') { var dg = petByType('cachorro'); if (dg) openPet(dg); return; }
    if (ob && ob.t === 'arvore') { if (!appleReady(ob, now)) { toast('As maçãs desta árvore ainda não nasceram'); return; } if (!canH) { toast(esc(visiting.name) + ' não deixa amigos colherem'); return; } act = 'apple'; }
    else if (p && p.crop && !withered(p, now)) { if (p.weed) act = 'weed'; else if (p.bug) act = 'bug'; else if (stage(p, now) === 3) { if (!canH) { toast(esc(visiting.name) + ' não deixa amigos colherem'); return; } act = 'harvest'; } else if (needsWater(p, now)) act = 'water'; }
    if (!act) { toast('Aqui não precisa de ajuda. Procure plantas com 💧, mato, praga ou prontas para colher.'); return; }
    var fid = visiting.id, me = MINE, hd = dayCount(me, 'helpDay'), per = hd.per[fid] || 0;
    if (act === 'water') { p.w = now; } else if (act === 'weed') p.weed = 0; else if (act === 'bug') p.bug = 0; else if (act === 'harvest') { fxAt(x, y, 'colhido para ' + visiting.name, '#2f6a1a'); p.crop = null; } else if (act === 'apple') { ob.fr = now + APPLE_T; fxAt(x, y, '🍎 para ' + visiting.name, '#b3262a'); }     /* mostra na hora na visita */
    (helpQ[fid] = helpQ[fid] || []).push(act === 'apple' ? { o: ob.id, t: act } : { k: k, t: act }); clearTimeout(helpT); helpT = setTimeout(sendHelp, 2500);
    if (act === 'water') fx.push({ k: 'drop', x: x + 0.5, y: y + 0.5, t0: performance.now(), d: 700 }); tone(act === 'water' ? 880 : 600, 0.08, 0.04);
    if (per >= LIM.ajudaAmigo || hd.n >= LIM.ajudaDia) { fxAt(x, y, act === 'water' ? '💧' : '🌿', '#2f6a1a'); if (!helpTap.warned) { helpTap.warned = 1; toast('Obrigado pela ajuda! O prêmio de hoje já acabou (' + (hd.n >= LIM.ajudaDia ? LIM.ajudaDia + ' ajudas por dia' : LIM.ajudaAmigo + ' por amigo') + '), mas a ajuda chega mesmo assim.', 4000); } return; }
    hd.per[fid] = per + 1; hd.n++; me.coins += LIM.premioAjuda; if (!me.stats) me.stats = { base: me.coins, earned: 0, spent: 0, bonus: 0, admin: 0, since: agora() }; me.stats.help = (me.stats.help || 0) + LIM.premioAjuda; me.xp = (me.xp || 0) + 1; me.helpXp = (me.helpXp || 0) + 1; me.mod = agora();
    try { localStorage.setItem(KEY, packSave(me)); } catch (e) {}
    fxAt(x, y, '+' + LIM.premioAjuda + ' 🪙', '#7a4a00'); $('coins').textContent = me.coins;
  }
  function sendHelp() {
    var q = helpQ; helpQ = {}; if (!CLOUD || !MINE && !S.me) return; var me = (MINE || S).me;
    Object.keys(q).forEach(function (fid) {
      var item = { id: rid(8), from: me.id, name: me.name || 'Um amigo', at: agora(), acts: q[fid].slice(0, 40) };
      fs('GET', 'fazendinha_ajuda/' + fid).then(function (d) { try { return JSON.parse(d.fields.list.stringValue) || []; } catch (e) { return []; } }, function () { return []; })
        .then(function (list) { list.push(item); if (list.length > 40) list = list.slice(-40); return fs('PATCH', 'fazendinha_ajuda/' + fid, { fields: { list: { stringValue: JSON.stringify(list) } } }); }).catch(function () {});
    });
  }
  /* ajudas chegam de qualquer um: formato conferido, sem repetir e com teto por amigo e por dia */
  var AJUDA_MAX = { amigo: 60, dia: 200 }, TIPOS_AJUDA = { water: 1, weed: 1, bug: 1, harvest: 1, apple: 1 };
  function normAjudas(list) {
    var out = [], vistos = {}, hoje = dayCount(S, 'helpIn'); if (!S.helpsDone) S.helpsDone = [];
    arr(list).slice(-40).forEach(function (h) {
      if (!ehObj(h) || typeof h.id !== 'string' || !/^[a-z0-9]{4,16}$/.test(h.id) || !idJogador(h.from) || S.helpsDone.indexOf(h.id) >= 0 || (S.me && h.from === S.me.id)) return;
      S.helpsDone.push(h.id);
      var acts = [];
      arr(h.acts).slice(0, 40).forEach(function (a) {
        if (!ehObj(a) || !has(TIPOS_AJUDA, a.t)) return;
        var alvo = a.t === 'apple' ? a.o : a.k; if (!(alvo === inteiro(alvo, 0, 1e9, -1)) || vistos[a.t + alvo]) return;
        if (hoje.n >= AJUDA_MAX.dia || (hoje.per[h.from] || 0) >= AJUDA_MAX.amigo) return;
        vistos[a.t + alvo] = 1; hoje.n++; hoje.per[h.from] = (hoje.per[h.from] || 0) + 1; acts.push(a.t === 'apple' ? { t: a.t, o: alvo } : { t: a.t, k: alvo });
      });
      if (acts.length) out.push({ from: h.from, name: texto(h.name, 20) || 'Um amigo', acts: acts });
    });
    return out;
  }
  var helpChk = 0;
  function checkHelp(force) {
    if (!CLOUD || visiting || !S.me) return; if (!force && Date.now() - helpChk < 120000) return; helpChk = Date.now();
    fs('GET', 'fazendinha_ajuda/' + S.me.id).then(function (d) {
      var list = []; try { list = JSON.parse(d.fields.list.stringValue) || []; } catch (e) { return; }
      if (!S.helpsDone) S.helpsDone = []; var now = agora(), who = {}, n = 0, got = [];
      normAjudas(list).forEach(function (h) {
        (h.acts || []).forEach(function (a) {
          if (a.t === 'apple') { if (!friendsCanHarvest(S)) return; var ob = S.objs.filter(function (q) { return q.id === a.o && q.t === 'arvore'; })[0]; if (ob && appleReady(ob, now)) { pickApples(ob, now, S); n++; who[h.name] = 1; got.push(APPLE_Q + ' maçãs'); } return; }
          var p = S.plots[a.k]; if (!p || !p.crop || withered(p, now)) return;
          if (a.t === 'harvest') { if (!friendsCanHarvest(S) || stage(p, now) !== 3) return; var c = CROPS[p.crop], q = c.q; if (p.weed) q = Math.round(q * 0.75); if (p.bug) q = Math.round(q * 0.75); S.inv[p.crop] = (S.inv[p.crop] || 0) + q; ledger().harv += q; addXp(c.xp); got.push(q + ' ' + c.n.toLowerCase()); p.crop = null; p.weed = p.bug = 0; n++; who[h.name] = 1; return; }
          if (a.t === 'water' && needsWater(p, now)) { settle(p, now); p.w = now; n++; who[h.name] = 1; }
          else if (a.t === 'weed' && p.weed) { p.weed = 0; n++; who[h.name] = 1; } else if (a.t === 'bug' && p.bug) { p.bug = 0; n++; who[h.name] = 1; } }); });
      if (S.helpsDone.length > 200) S.helpsDone.splice(0, S.helpsDone.length - 200);
      if (n) { save(); var names = Object.keys(who).map(esc).join(', '); toast('🤝 ' + names + ' ajudou na sua fazenda: ' + n + ' cuidado(s)' + (got.length ? ' · colheu para você: ' + got.join(', ') + ' (no celeiro)' : '') + '!', 6000); hud(); chime(); }
      else save();
    }, function () {});
  }
  setTimeout(showChest, 1300); careTick(agora());
  if (CLOUD) { setTimeout(function () { checkHelp(true); }, 5000); setInterval(function () { checkHelp(); }, 5 * 60000); }

  /* ================== admin: ajustes assinados e cópia trancada do código ==================
     ADMIN_KEYS é fixado aqui depois que o admin cria as chaves no painel (admin.html).
     - Ajustes (moedas, itens, enfeites) só valem com assinatura da chave do admin.
     - O código de recuperação é trancado com a chave pública do admin (ECDH + AES-GCM);
       só o painel, com a senha do admin, consegue abrir. */
  /* chaves públicas do admin, fixadas em 29/12/2026 (selo do painel, segunda versão: a senha da primeira se perdeu) */
  var ADMIN_KEYS = {"sig":{"kty":"EC","crv":"P-256","x":"9HytLXC9MefpwFRuYzHzG5yqKt2wG0vB58o4vfe7XC8","y":"5nH2EXZ6vt1EVJgABuDVYjj60nv_6EtucHp9NHvq0Xs"},"ecdh":{"kty":"EC","crv":"P-256","x":"MqeGmZ_shyyB9XktISif9f5AwHQIVG1GaTX2MbNaCqA","y":"63apN65QXPQSZbB7dq0yEJjARUlATG0PCN8RMvii-ak"},"fp":"317e0502efd1e192"};
  var grantsT = 0;
  function adminReady() { return !!(ADMIN_KEYS && ADMIN_KEYS.sig && ADMIN_KEYS.ecdh && SUBTLE && CLOUD); }
  function escrowCode() {
    if (!adminReady() || visiting || !S.me || !S.me.code) return;
    var fp = ADMIN_KEYS.fp + ':' + S.me.code.slice(0, 4) + ':' + (S.me.name || '');
    if (S.me.esc === fp) return;
    var eph;
    SUBTLE.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']).then(function (k) { eph = k;
      return SUBTLE.importKey('jwk', ADMIN_KEYS.ecdh, { name: 'ECDH', namedCurve: 'P-256' }, false, []); })
      .then(function (pub) { return SUBTLE.deriveKey({ name: 'ECDH', public: pub }, eph.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']); })
      .then(function (key) { var iv = new Uint8Array(12); crypto.getRandomValues(iv);
        return Promise.all([SUBTLE.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(S.me.code)), SUBTLE.exportKey('jwk', eph.publicKey)]).then(function (r) {
          return fs('PATCH', 'fazendinha_escrow/' + S.me.id, { fields: { name: { stringValue: S.me.name || '' }, at: { integerValue: String(agora()) }, fp: { stringValue: ADMIN_KEYS.fp }, epk: { stringValue: JSON.stringify({ kty: r[1].kty, crv: r[1].crv, x: r[1].x, y: r[1].y }) }, iv: { stringValue: b64(iv) }, ct: { stringValue: b64(r[0]) } } }); }); })
      .then(function () { S.me.esc = fp; saveNow(); }, function () {});
  }
  function applyOp(op) {
    var n = Math.round(num(+op.n, -1e8, 1e8, 0)), it;
    if (op.t === 'coins') { var c0 = S.coins; S.coins = Math.max(0, S.coins + n); stats().admin += S.coins - c0; return (n >= 0 ? '+' : '') + n + ' 🪙'; }
    if (op.t === 'setcoins') { S.coins = Math.max(0, n); stats().admin += S.coins - expectedCoins(stats()); return 'moedas: ' + S.coins + ' 🪙'; }
    if (op.t === 'item' && itemConhecido(op.k) && (it = BUILD[op.k] || DECO[op.k])) { if (n > 0) { var LI = ledger().acq; LI[op.k] = (LI[op.k] || 0) + n; } S.bag[op.k] = Math.max(0, (S.bag[op.k] || 0) + n); if (!S.bag[op.k]) delete S.bag[op.k]; if (op.k === 'arvore' && S.frutas) guardarFrutas(S, S.frutas); return (n >= 0 ? '+' : '') + n + ' ' + it.n; }
    if (op.t === 'inv' && bemConhecido(op.k)) { if (n > 0) ledger().harv += n; S.inv[op.k] = Math.max(0, (S.inv[op.k] || 0) + n); if (!S.inv[op.k]) delete S.inv[op.k]; return (n >= 0 ? '+' : '') + n + ' ' + (CROPS[op.k] ? CROPS[op.k].n : PRODUCTS[op.k].n); }
    if (op.t === 'xmas' && has(XMAS, op.k)) { var st = xmasState(); if (op.on) { ledger().xm[op.k] = 1; st.owned[op.k] = 1; st.on[op.k] = 1; } else { delete st.owned[op.k]; delete st.on[op.k]; } return (op.on ? '+ ' : '− ') + XMAS[op.k].n; }
    if (op.t === 'clearflags') { delete S.flags; return 'alertas da auditoria limpos'; }
    if (op.t === 'name' && op.v) { S.me.name = String(op.v).replace(/[<>]/g, '').slice(0, 20); return 'nome: ' + S.me.name; }
    if (op.t === 'lvl' && n >= 1 && n <= 99) { S.lvl = n; S.xp = 0; ledger().xpTot = cumXp(n); return 'nível ' + n; }
    return '';
  }

  /* presente do admin: pula no topo até o jogador abrir */
  function showGift() { var on = !visiting && S.gifts && S.gifts.length > 0; $('gift').classList.toggle('show', !!on); if (on && !showGift.sung) { showGift.sung = 1; [784, 988, 1175].forEach(function (f, k) { tone(f, 0.16, 0.05, 'triangle', k * 0.09); }); } }
  $('gift').onclick = function () {
    if (!S.gifts || !S.gifts.length) return;
    var list = S.gifts.splice(0), items = [], notes = [];
    list.forEach(function (g) { items = items.concat(g.items || []); if (g.note) notes.push(g.note); });
    $('giftArt').innerHTML = $('gift').innerHTML.replace('class="gl"', 'class="gl2"').replace(/class="gb"/, '').replace(/<g class="gx">[\s\S]*?<\/g>/, '').replace(/id="g(Body|LidC|Rib)"/g, 'id="g$1o"').replace(/url\(#g(Body|LidC|Rib)\)/g, 'url(#g$1o)');
    $('giftBody').innerHTML = (notes.length ? notes.map(function (n) { return '<div class="giftNote">“' + esc(n) + '”</div>'; }).join('') : '') + (items.length ? '<ul class="giftList">' + items.map(function (t, k) { return '<li style="animation-delay:' + (0.35 + k * 0.12) + 's">' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
    $('mGift').classList.add('open'); $('gift').classList.remove('show');
    var cf = '<div class="confe">'; for (var i = 0; i < 18; i++) { var an = i / 18 * 6.28; cf += '<i style="background:' + ['#ffd23f', '#ff6a5a', '#7fd25a', '#6fc3ff', '#ff9ad0'][i % 5] + ';--dx:' + Math.round(Math.cos(an) * (70 + i % 3 * 25)) + 'px;--dy:' + Math.round(Math.sin(an) * 60 - 30) + 'px;animation-delay:' + (0.15 + (i % 4) * 0.05) + 's"></i>'; } $('giftArt').insertAdjacentHTML('beforeend', cf + '</div>'); showGift.sung = 0;
    chime(); setTimeout(coinSound, 350);
    save();
  };
  $('giftOk').onclick = function () { $('mGift').classList.remove('open'); };
  /* --- recomeçar do zero (ajuste do admin). S.zer guarda os já feitos: versão antiga do jogo põe o id em S.grants sem zerar --- */
  var zerando = false;
  function ehReset(g) { return arr(g.ops).some(function (op) { return ehObj(op) && op.t === 'reset'; }); }
  function marcar(nome, id) { var l = S[nome] || (S[nome] = []); if (l.indexOf(id) < 0) l.push(id); if (l.length > 300) l.splice(0, l.length - 300); }
  function zerarFazenda() {
    var v = S, n = fresh(), hoje = diaNum(today()), deHoje = function (c) { return c && diaNum(c.day) >= hoje; };
    ['me', 'ban', 'banAt', 'helpsDone', 'cps', 'cp', 'opts', 'grants', 'zer'].forEach(function (k) { if (v[k] !== undefined) n[k] = v[k]; });
    ['instDay', 'helpDay', 'helpIn'].forEach(function (k) { if (deHoje(v[k])) n[k] = v[k]; });   /* limites de hoje continuam gastos */
    if (deHoje(v.daily)) n.daily = { day: v.daily.day, streak: 1 };
    n.born = n.lastRoll = agora(); n.mod = Math.max(agora(), (v.mod || 0) + 1); n.bag = {}; n.xmas = { owned: {}, on: {} };
    S = n; stats(); ledger(); live = {}; yard = {}; gCache = null; stopPlacing(); closeAll(); ensureDoghouse();
  }
  /* ajustes já conferidos, na ordem da lista; o que veio antes de um recomeço não vale para a fazenda nova */
  function aplicarAjustes(goods) {
    if (visiting || zerando) return;
    var lista = [], zi = -1, msgs = [], restoreTo = null, vistos = Object.create(null);
    goods.forEach(function (gs) { if (!gs) return; var g; try { g = JSON.parse(gs); } catch (e) { return; }
      if (!ehObj(g) || g.to !== S.me.id || typeof g.id !== 'string') return;
      if (ehReset(g) && (S.zer || []).indexOf(g.id) < 0) zi = lista.length;
      lista.push(g); });
    if (!S.grants) S.grants = [];
    if (zi >= 0) {
      if (TAMPER) return;
      if (S.cp !== dayKey()) {   /* sem a foto de hoje não zera: fica para a próxima verificação */
        zerando = true; fotoAntesDeZerar().then(function (ok) { zerando = false; if (ok) aplicarAjustes(goods); }); return;
      }
      lista.slice(0, zi + 1).forEach(function (g) { marcar('grants', g.id); if (ehReset(g)) marcar('zer', g.id); vistos[g.id] = 1; });
      delete vistos[lista[zi].id];
      zerarFazenda();
    }
    lista.forEach(function (g, i) {
      if (zi >= 0 ? i < zi || vistos[g.id] : S.grants.indexOf(g.id) >= 0) return;
      if (zi >= 0) vistos[g.id] = 1;
      var rs = arr(g.ops).filter(ehObj).filter(function (op) { return op.t === 'restore' && /^\d{4}-\d\d-\d\d$/.test(op.day); })[0]; if (rs) { marcar('grants', g.id); restoreTo = rs.day; return; }
      var got = []; arr(g.ops).filter(ehObj).forEach(function (op) { var m = applyOp(op); if (m) got.push(m); });
      marcar('grants', g.id);
      if (got.length || g.note) { if (!S.gifts) S.gifts = []; S.gifts.push({ at: g.at, items: got, note: g.note ? String(g.note).slice(0, 80) : '' }); msgs.push(1); } });
    if (zi >= 0) { save(); saveNow(); cloudSave(false); pubSoon(1); hud(); showGift(); showChest(); toast('🔄 O admin recomeçou a sua fazenda do zero.', 7000); }
    if (restoreTo) { saveNow(); var dd = restoreTo.split('-'); restoreDay(restoreTo).then(function () { toast('⏪ O admin voltou a sua fazenda para o começo do dia ' + dd[2] + '/' + dd[1] + '.', 7000); }, function () { toast('O admin pediu para voltar a fazenda, mas a foto daquele dia não foi encontrada.', 5000); }); return; }
    if (zi < 0 && msgs.length) { save(); hud(); pubSoon(1); showGift(); }
    exigirNome();   /* o admin pode ter dado o nome */
  }
  function checkGrants(force) {
    if (!adminReady() || visiting || !S.me) return;
    if (!force && Date.now() - grantsT < 120000) return; grantsT = Date.now();
    var keyP = SUBTLE.importKey('jwk', ADMIN_KEYS.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    fs('GET', 'fazendinha_grants/' + S.me.id).then(function (doc) {
      var list = []; try { list = JSON.parse(doc.fields.list.stringValue) || []; } catch (e) { return; }
      return keyP.then(function (key) {
        return Promise.all(arr(list).filter(function (g) { return ehObj(g) && typeof g.g === 'string' && /^[A-Za-z0-9+/=]+$/.test(g.s); }).map(function (g) { return SUBTLE.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64(g.s), enc.encode(g.g)).then(function (ok) { return ok ? g.g : null; }, function () { return null; }); }));
      }).then(aplicarAjustes);
    }, function () {});
  }
  setTimeout(showGift, 1200);
  /* --- contas banidas: lista assinada pelo admin; quem está nela não joga e some da lista de amigos --- */
  var BANNED = {}, banChk = 0, BANAT_KEY = 'fazendinha.banidos.at';
  function banVisto() { var v = 0; try { v = +localStorage.getItem(BANAT_KEY) || 0; } catch (e) {} return Math.max(v, (MINE || S).banAt || 0); }
  function showBan(info) {
    var el = $('banScr'); if (!el) return; $('banWhy').textContent = info && info.motivo ? 'Motivo: ' + info.motivo : '';
    el.classList.add('open'); nomeObrig = false; $('mName').classList.remove('open'); closeAll(); el.classList.add('open'); $('bar').style.display = 'none';
  }
  function hideBan() { var el = $('banScr'); if (el && el.classList.contains('open')) { el.classList.remove('open'); $('bar').style.display = ''; } exigirNome(); }
  function checkBans(force) {
    if (!adminReady()) return; if (!force && Date.now() - banChk < 300000) return; banChk = Date.now();
    var keyP = SUBTLE.importKey('jwk', ADMIN_KEYS.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    fs('GET', 'fazendinha_admin/banidos').then(function (d) {
      var data = d.fields.data.stringValue, sig = d.fields.sig.stringValue;
      return keyP.then(function (k) { return SUBTLE.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, unb64(sig), enc.encode(data)); }).then(function (ok) {
        if (!ok) return; var jb = JSON.parse(data), at = num(jb.at, 0, 1e14, 0);
        if (at < banVisto()) return;                                       /* lista mais velha que a última vista: recusa */
        BANNED = obj(jb.ids); (MINE || S).banAt = at; try { localStorage.setItem(BANAT_KEY, String(at)); } catch (e) {}
        Object.keys(BANNED).forEach(function (id) { delete farms[id]; }); drawFriends();
        var me = (MINE || S); if (me.me && has(BANNED, me.me.id)) { me.ban = BANNED[me.me.id]; if (MINE) goHome(); saveNow(); showBan(me.ban); fsHide(me.me.id); }
        else if (me.ban) { delete me.ban; saveNow(); hideBan(); toast('✔ Sua fazenda foi liberada pelo admin', 5000); pubSoon(1); }
      });
    }, function () {});   /* sem lista (404 ou sem rede): quem já está banido continua */
  }
  if (S.ban) setTimeout(function () { showBan(S.ban); }, 300);
  if (CLOUD) { setTimeout(function () { checkBans(true); }, 3000); setInterval(function () { checkBans(); }, 5 * 60000); }
  if (CLOUD) { setTimeout(cloudSync, 1500); setTimeout(function () { checkGrants(true); escrowCode(); }, 4000); setInterval(function () { if (!visiting) { cloudSaveSoon(0); checkGrants(); cpSave(); } }, 10 * 60000); }
  addEventListener('focus', function () { checkGrants(); });

  /* relógio: confere ao voltar para a aba, depois de suspensão e de tempos em tempos */
  var relDif = Date.now() - performance.now(), relUlt = performance.now();
  aoSincronizar.push(function () { ajustarFuturo(MINE || S, agora()); if (!visiting) { rollEvents(agora()); save(); } showChest(); });
  setInterval(function () { var d = Date.now() - performance.now(), p = performance.now(); if (Math.abs(d - relDif) > 30000 || p - relUlt > 90000) sincronizar(); relDif = d; relUlt = p; guardarRelogio(); }, 15000);
  setInterval(sincronizar, 10 * MIN);
  ['focus', 'online', 'pageshow'].forEach(function (ev) { addEventListener(ev, function () { sincronizar(); }); });
  addEventListener('visibilitychange', function () { if (document.hidden) guardarRelogio(); else sincronizar(); });
  if (relogio.ok) ajustarFuturo(S, agora());
  addEventListener('pagehide', function () { if (CLOUD && !visiting && cloudInfo.last && (S.mod || 0) > cloudInfo.last) cloudSave(true); });
})();
