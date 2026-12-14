(function () {
  if (window.__dominoBR) { window.__dominoBR.show(); return; }
  var PREFIX = 'dmnbr-v1-';
  var PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';

  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '.wrap{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,#1f6b45,#0d3a25);color:#f3f1e8;display:flex;flex-direction:column;overflow:hidden;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18)}' +
    '.top{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;background:rgba(0,0,0,.3);font-size:14px;cursor:move;user-select:none;touch-action:none;flex:none;white-space:nowrap}' +
    '.top button{padding:5px 10px;font-size:13px}.top .code{overflow:hidden;text-overflow:ellipsis}.top .yt{background:#f2c14e;color:#2a2000;border-radius:6px;padding:2px 8px;font-weight:600;font-size:12px}' +
    '.rz{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,rgba(255,255,255,.45) 50%,rgba(255,255,255,.45) 60%,transparent 60%,transparent 70%,rgba(255,255,255,.45) 70%,rgba(255,255,255,.45) 80%,transparent 80%);border-bottom-right-radius:12px}' +
    '.mini .main,.mini .rz,.mini .lv{display:none}' +
    '.top b{font-size:17px}.top .code{flex:1;opacity:.85;letter-spacing:1px}' +
    'button{font:inherit;font-size:14px;padding:9px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;cursor:pointer}' +
    'button:hover{background:rgba(255,255,255,.22)}button:disabled{opacity:.4;cursor:default}' +
    'button.pri{background:#f2c14e;color:#2a2000;border-color:#f2c14e;font-weight:600}' +
    '.main{flex:1;display:flex;flex-direction:column;align-items:center;padding:14px;gap:12px;overflow:auto;min-height:0}' +
    '.card{background:rgba(0,0,0,.28);border-radius:14px;padding:22px;width:min(420px,100%);display:flex;flex-direction:column;gap:10px}' +
    'h2{margin:0 0 4px;font-size:22px}h3{margin:8px 0 0;font-size:15px}' +
    'input{font:inherit;font-size:16px;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.95);color:#111;width:100%}' +
    '.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center}.row input{flex:1}' +
    '.or{text-align:center;opacity:.7;font-size:13px;margin-top:6px}.mut{opacity:.75;font-size:13px;margin:0}' +
    '.err{color:#ffb4a8;font-size:14px;margin:0}.big{font-size:42px;font-weight:700;letter-spacing:6px;text-align:center}' +
    'ul{margin:0;padding-left:20px;line-height:1.7}' +
    '.pls{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.pl{background:rgba(0,0,0,.25);border-radius:10px;padding:6px 12px;font-size:14px;display:flex;flex-direction:column;border:2px solid transparent}' +
    '.pl.on{border-color:#f2c14e}.pl small{opacity:.75}' +
    '.board{width:100%;max-width:1100px;min-height:120px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;padding:16px;background:rgba(0,0,0,.15);border-radius:14px}' +
    '.st{font-size:15px;text-align:center}' +
    '.hand{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px}' +
    '.ht{display:inline-block;border-radius:6px;opacity:.55;transition:transform .12s}' +
    '.ht.ok{opacity:1;cursor:pointer}.ht.ok:hover{transform:translateY(-6px)}' +
    '.ht.sel{transform:translateY(-10px);box-shadow:0 0 0 3px #f2c14e}' +
    '.ov{position:absolute;inset:0;top:41px;border-radius:0 0 12px 12px;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.rev{display:flex;flex-wrap:wrap;gap:3px;align-items:center;margin-bottom:6px}' +
    '.ov .card{background:#133d2a;max-height:90vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5)}svg{display:block}';

  var hostEl = document.createElement('div');
  var GEO = null;
  try { GEO = JSON.parse(localStorage.getItem('dominoBR.geo') || 'null'); } catch (e) {}
  if (!GEO) GEO = { w: Math.min(500, innerWidth - 20), h: Math.min(460, innerHeight - 20) };
  if (GEO.x == null) { GEO.x = Math.max(10, innerWidth - GEO.w - 20); GEO.y = 20; }
  var MINI = false;
  hostEl.style.cssText = 'position:fixed;z-index:2147483647;margin:0;padding:0;border:0;';
  (document.body || document.documentElement).appendChild(hostEl);
  var root = hostEl.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + CSS + '</style><div class="wrap"><div class="top"><b>Dominó</b><span class="code"></span><span class="yt" style="display:none">Sua vez!</span><span style="flex:1"></span>' +
    '<button data-a="leave" class="lv" style="display:none">Sair</button><button data-a="min" class="mn" title="Minimizar">–</button><button data-a="x" title="Fechar">✕</button></div><div class="main"></div><div class="rz" title="Redimensionar"></div></div>';

  /* ---------- janela flutuante ---------- */
  var wrapEl = root.querySelector('.wrap'), topEl = root.querySelector('.top');
  function place() {
    var w = MINI ? 290 : Math.max(320, Math.min(GEO.w, innerWidth));
    var h = MINI ? 42 : Math.max(280, Math.min(GEO.h, innerHeight));
    GEO.x = Math.max(0, Math.min(GEO.x, innerWidth - Math.min(w, innerWidth)));
    GEO.y = Math.max(0, Math.min(GEO.y, innerHeight - h));
    hostEl.style.left = GEO.x + 'px'; hostEl.style.top = GEO.y + 'px';
    hostEl.style.width = w + 'px'; hostEl.style.height = h + 'px';
    wrapEl.classList.toggle('mini', MINI);
    root.querySelector('.mn').textContent = MINI ? '▢' : '–';
    root.querySelector('.mn').title = MINI ? 'Restaurar' : 'Minimizar';
  }
  function saveGeo() { try { localStorage.setItem('dominoBR.geo', JSON.stringify(GEO)); } catch (e) {} }
  function drag(el, onMove) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || (e.target.closest && e.target.closest('button'))) return;
      e.preventDefault();
      var sx = e.clientX, sy = e.clientY, g = { x: GEO.x, y: GEO.y, w: GEO.w, h: GEO.h };
      el.setPointerCapture(e.pointerId);
      function mv(ev) { onMove(g, ev.clientX - sx, ev.clientY - sy); place(); }
      function up() { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); saveGeo(); }
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  drag(topEl, function (g, dx, dy) { GEO.x = g.x + dx; GEO.y = g.y + dy; });
  drag(root.querySelector('.rz'), function (g, dx, dy) {
    GEO.w = Math.max(320, Math.min(g.w + dx, innerWidth - GEO.x)); GEO.h = Math.max(280, Math.min(g.h + dy, innerHeight - GEO.y));
  });
  topEl.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) { MINI = !MINI; place(); } });
  window.addEventListener('resize', place);
  place();

  var saved = '';
  try { saved = localStorage.getItem('dominoBR.name') || ''; } catch (e) {}
  var S = { screen: 'menu', err: '', msg: '', code: '', name: saved, jc: '', isHost: false, ready: !!window.Peer,
    peer: null, conn: null, players: [], names: [], view: null, sel: null };
  var G = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function clean(s) { return String(s || '').replace(/[<>&"']/g, '').trim().slice(0, 14) || 'Jogador'; }

  /* ---------- desenho das pedras ---------- */
  var PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };
  function dots(v, vert) { return v === 6 ? (vert ? [0, 3, 6, 2, 5, 8] : [0, 1, 2, 6, 7, 8]) : PIPS[v]; }
  function tile(a, b, vert, s) {
    var w = vert ? s : 2 * s, h = vert ? 2 * s : s, r = s * 0.09;
    var o = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<rect x=".5" y=".5" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="' + s * 0.15 + '" fill="#fbf8f0" stroke="#333"/>';
    o += vert ? '<line x1="' + s * 0.15 + '" y1="' + s + '" x2="' + s * 0.85 + '" y2="' + s + '" stroke="#555"/>'
      : '<line x1="' + s + '" y1="' + s * 0.15 + '" x2="' + s + '" y2="' + s * 0.85 + '" stroke="#555"/>';
    [[a, 0], [b, 1]].forEach(function (p) {
      var ox = vert ? 0 : p[1] * s, oy = vert ? p[1] * s : 0;
      dots(p[0], vert).forEach(function (i) {
        o += '<circle cx="' + (ox + s * (0.25 + 0.25 * (i % 3))) + '" cy="' + (oy + s * (0.25 + 0.25 * Math.floor(i / 3))) + '" r="' + r + '" fill="#222"/>';
      });
    });
    return o + '</svg>';
  }

  /* ---------- regras ---------- */
  function sidesFor(board, t) {
    if (!board.length) return ['R'];
    var L = board[0][0], R = board[board.length - 1][1], s = [];
    if (t[0] === L || t[1] === L) s.push('L');
    if (t[0] === R || t[1] === R) s.push('R');
    return s;
  }
  function hasMove(board, hand) { return hand.some(function (t) { return sidesFor(board, t).length > 0; }); }
  function pips(hand) { return hand.reduce(function (n, t) { return n + t[0] + t[1]; }, 0); }

  function newRound(fresh) {
    var n = S.players.length, tiles = [], i, a, b;
    for (a = 0; a <= 6; a++) for (b = a; b <= 6; b++) tiles.push([a, b]);
    for (i = tiles.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = tiles[i]; tiles[i] = tiles[j]; tiles[j] = x; }
    var hands = [];
    for (i = 0; i < n; i++) hands.push(tiles.splice(0, 7));
    var scores = (!fresh && G && G.scores.length === n) ? G.scores : hands.map(function () { return 0; });
    var start = (!fresh && G && G.lastWinner != null && G.lastWinner < n) ? G.lastWinner : -1;
    if (start < 0) {
      var best = -1;
      hands.forEach(function (h, p) { h.forEach(function (t) {
        var v = t[0] === t[1] ? 100 + t[0] : t[0] + t[1];
        if (v > best) { best = v; start = p; }
      }); });
    }
    G = { hands: hands, stock: tiles, board: [], turn: start, passes: 0, over: null, scores: scores,
      lastWinner: G && !fresh ? G.lastWinner : null, log: S.players[start].name + ' começa' };
    settle();
    broadcast();
  }

  function settle() {
    var n = S.players.length;
    while (!G.over) {
      var h = G.hands[G.turn];
      if (hasMove(G.board, h) || G.stock.length) return;
      G.passes++;
      G.log = S.players[G.turn].name + ' passou';
      if (G.passes >= n) { blocked(); return; }
      G.turn = (G.turn + 1) % n;
    }
  }

  function blocked() {
    var sums = G.hands.map(pips), min = Math.min.apply(null, sums);
    var winners = []; sums.forEach(function (s, i) { if (s === min) winners.push(i); });
    if (winners.length > 1) { finish(null, 'empate', 0); return; }
    var w = winners[0];
    finish(w, 'trancou', sums.reduce(function (t, s, i) { return i === w ? t : t + s; }, 0));
  }

  function finish(w, how, pts) {
    if (w != null) { G.scores[w] += pts; G.lastWinner = w; }
    G.over = { winner: w, how: how, pts: pts, hands: G.hands.map(function (h) { return h.slice(); }) };
  }

  function act(i, d) {
    if (!G || G.over || G.turn !== i) return;
    var h = G.hands[i], name = S.players[i].name;
    if (d.t === 'play') {
      var k = -1;
      h.forEach(function (t, x) { if (d.tile && t[0] === d.tile[0] && t[1] === d.tile[1]) k = x; });
      if (k < 0) return;
      var t = h[k], sd = sidesFor(G.board, t), side = d.side;
      if (sd.indexOf(side) < 0) { if (sd.length === 1) side = sd[0]; else return; }
      h.splice(k, 1);
      if (!G.board.length) G.board.push([t[0], t[1]]);
      else if (side === 'L') { var L = G.board[0][0]; G.board.unshift(t[1] === L ? [t[0], t[1]] : [t[1], t[0]]); }
      else { var R = G.board[G.board.length - 1][1]; G.board.push(t[0] === R ? [t[0], t[1]] : [t[1], t[0]]); }
      G.passes = 0;
      G.log = name + ' jogou ' + t[0] + '|' + t[1];
      if (!h.length) {
        finish(i, 'bateu', G.hands.reduce(function (s, hh, x) { return x === i ? s : s + pips(hh); }, 0));
      } else {
        G.turn = (G.turn + 1) % S.players.length;
        settle();
      }
      broadcast();
    } else if (d.t === 'draw') {
      if (hasMove(G.board, h) || !G.stock.length) return;
      h.push(G.stock.pop());
      G.log = name + ' comprou uma pedra';
      settle();
      broadcast();
    }
  }

  function viewFor(i) {
    return { t: 'state', you: i, names: S.players.map(function (p) { return p.name; }),
      counts: G.hands.map(function (h) { return h.length; }), scores: G.scores, board: G.board,
      hand: G.hands[i], turn: G.turn, stock: G.stock.length, log: G.log, over: G.over };
  }
  function broadcast() {
    S.players.forEach(function (p, i) {
      if (i === 0) return;
      try { p.conn.send(viewFor(i)); } catch (e) {}
    });
    S.view = viewFor(0); S.screen = 'game'; S.sel = null; render();
  }
  function broadcastLobby() {
    S.names = S.players.map(function (p) { return p.name; });
    S.players.forEach(function (p, i) {
      if (i === 0) return;
      try { p.conn.send({ t: 'lobby', names: S.names, code: S.code }); } catch (e) {}
    });
    S.screen = 'lobby'; S.view = null; render();
  }

  /* ---------- rede (PeerJS) ---------- */
  var FATAL = ['browser-incompatible', 'network', 'server-error', 'socket-error', 'socket-closed', 'ssl-unavailable', 'invalid-id', 'invalid-key'];
  function genCode() {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function createRoom() {
    S.code = genCode(); S.isHost = true; S.err = '';
    S.screen = 'wait'; S.msg = 'Criando sala…'; render();
    var p = new Peer(PREFIX + S.code); S.peer = p;
    p.on('open', function () { S.players = [{ name: S.name, conn: null }]; broadcastLobby(); });
    p.on('error', function (e) {
      if (S.peer !== p) return;
      if (e.type === 'unavailable-id') { S.peer = null; try { p.destroy(); } catch (x) {} createRoom(); return; }
      if (FATAL.indexOf(e.type) >= 0) fail('Erro de conexão (' + e.type + ').');
    });
    p.on('connection', function (c) {
      c.on('data', function (d) { hostRecv(c, d); });
      c.on('close', function () { hostLeft(c); });
    });
  }
  function idxOf(c) { for (var i = 1; i < S.players.length; i++) if (S.players[i].conn === c) return i; return -1; }
  function hostRecv(c, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'join') {
      if (idxOf(c) > 0) return;
      if (S.players.length >= 4 || G) {
        try { c.send({ t: 'err', m: G ? 'A partida já começou nessa sala.' : 'A sala está cheia (máx. 4).' }); } catch (e) {}
        setTimeout(function () { try { c.close(); } catch (e) {} }, 600);
        return;
      }
      S.players.push({ name: clean(d.name), conn: c });
      broadcastLobby();
      return;
    }
    var i = idxOf(c);
    if (i > 0) act(i, d);
  }
  function hostLeft(c) {
    var i = idxOf(c); if (i < 0 || !S.peer) return;
    var name = S.players[i].name;
    S.players.splice(i, 1);
    if (G) { G = null; S.err = name + ' saiu. A partida foi encerrada.'; }
    broadcastLobby();
  }

  function joinRoom(code) {
    S.code = code; S.isHost = false; S.err = '';
    S.screen = 'wait'; S.msg = 'Entrando na sala ' + code + '…'; render();
    var p = new Peer(); S.peer = p;
    p.on('open', function () {
      var c = p.connect(PREFIX + code, { reliable: true }); S.conn = c;
      c.on('open', function () { c.send({ t: 'join', name: S.name }); });
      c.on('data', clientRecv);
      c.on('close', function () { if (S.peer === p) fail('A conexão com a sala caiu.'); });
    });
    p.on('error', function (e) {
      if (S.peer !== p) return;
      fail(e.type === 'peer-unavailable' ? 'Sala não encontrada. Confira o código.' : 'Erro de conexão (' + e.type + ').');
    });
  }
  function clientRecv(d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'lobby') { S.names = d.names; S.screen = 'lobby'; S.view = null; render(); }
    else if (d.t === 'state') { S.view = d; S.screen = 'game'; S.sel = null; render(); }
    else if (d.t === 'err') fail(d.m);
  }
  function send(d) {
    if (S.isHost) act(0, d);
    else if (S.conn) try { S.conn.send(d); } catch (e) {}
  }
  function cleanup() {
    var p = S.peer; S.peer = null; S.conn = null; G = null; S.view = null; S.players = []; S.names = []; S.code = ''; S.sel = null;
    if (p) try { p.destroy(); } catch (e) {}
  }
  function fail(m) { cleanup(); S.screen = 'menu'; S.err = m; render(); }

  /* ---------- telas ---------- */
  function menuH() {
    var dis = S.ready ? '' : ' disabled';
    return '<div class="card"><h2>Dominó entre amigos</h2>' +
      '<label class="mut">Seu nome</label><input id="nm" maxlength="14" placeholder="Ex.: Ana" value="' + esc(S.name) + '">' +
      '<button data-a="create" class="pri"' + dis + '>Criar sala</button>' +
      '<div class="or">ou entre na sala de um amigo</div>' +
      '<div class="row"><input id="cd" maxlength="5" placeholder="CÓDIGO" style="text-transform:uppercase;letter-spacing:3px" value="' + esc(S.jc) + '">' +
      '<button data-a="join"' + dis + '>Entrar</button></div>' +
      (S.ready ? '' : '<p class="mut">Carregando conexão…</p>') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') + '</div>';
  }
  function lobbyH() {
    var n = S.names.length;
    return '<div class="card"><div class="mut" style="text-align:center">Código da sala</div><div class="big">' + esc(S.code) + '</div>' +
      '<button data-a="copy">Copiar convite</button>' +
      '<h3>Jogadores (' + n + '/4)</h3><ul>' + S.names.map(function (x, i) { return '<li>' + esc(x) + (i === 0 ? ' 👑' : '') + '</li>'; }).join('') + '</ul>' +
      (S.isHost ? (n >= 2 ? '<button data-a="start" class="pri">Começar partida</button>' : '<p class="mut">Mande o código pros amigos. Precisa de pelo menos 2 jogadores.</p>')
        : '<p class="mut">Aguardando o anfitrião começar…</p>') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') + '</div>';
  }
  function gameH() {
    var v = S.view, my = v.turn === v.you && !v.over, b = v.board;
    var h = '<div class="pls">' + v.names.map(function (n, i) {
      return '<div class="pl' + (i === v.turn && !v.over ? ' on' : '') + '">' + esc(n) + (i === v.you ? ' (você)' : '') +
        '<small>' + v.counts[i] + ' pedras · ' + v.scores[i] + ' pts</small></div>';
    }).join('') + '</div>';
    h += '<div class="board">' + (b.length ? b.map(function (t) { return tile(t[0], t[1], t[0] === t[1], 22); }).join('')
      : '<span class="mut">Mesa vazia — ' + (my ? 'jogue qualquer pedra' : 'aguardando a primeira pedra') + '</span>') + '</div>';
    h += '<div class="st">' + esc(v.log) + ' · ' + (my ? '<b>Sua vez!</b>' : v.over ? 'Fim da rodada' : 'Vez de ' + esc(v.names[v.turn])) +
      (v.stock ? ' · Monte: ' + v.stock : '') + (b.length ? ' · Pontas: ' + b[0][0] + ' e ' + b[b.length - 1][1] : '') + '</div>';
    if (S.sel != null && v.hand[S.sel]) {
      h += '<div class="row"><button data-a="L" class="pri">◀ Ponta esquerda (' + b[0][0] + ')</button>' +
        '<button data-a="R" class="pri">Ponta direita (' + b[b.length - 1][1] + ') ▶</button></div>';
    }
    if (my && !hasMove(b, v.hand) && v.stock > 0) h += '<button data-a="draw" class="pri">Comprar pedra</button>';
    h += '<div class="hand">' + v.hand.map(function (t, k) {
      var ok = my && sidesFor(b, t).length;
      return '<span data-a="tile" data-k="' + k + '" class="ht' + (ok ? ' ok' : '') + (S.sel === k ? ' sel' : '') + '">' + tile(t[0], t[1], true, 28) + '</span>';
    }).join('') + '</div>';
    if (v.over) {
      var o = v.over, w = o.winner, title;
      if (w == null) title = 'Jogo trancado — empate!';
      else if (o.how === 'bateu') title = esc(v.names[w]) + ' bateu! +' + o.pts + ' pts';
      else title = 'Jogo trancado! ' + esc(v.names[w]) + ' venceu com menos pontos na mão (+' + o.pts + ')';
      h += '<div class="ov"><div class="card"><h2>' + title + '</h2>' +
        o.hands.map(function (hh, i) {
          return '<div class="mut">' + esc(v.names[i]) + ' — ' + v.scores[i] + ' pts no placar</div><div class="rev">' +
            (hh.length ? hh.map(function (t) { return tile(t[0], t[1], false, 16); }).join('') : '<span class="mut">sem pedras</span>') + '</div>';
        }).join('') +
        (v.you === 0 ? '<button data-a="next" class="pri">Próxima rodada</button>' : '<p class="mut">Aguardando o anfitrião iniciar a próxima rodada…</p>') +
        '</div></div>';
    }
    return h;
  }
  function render() {
    var main = root.querySelector('.main');
    root.querySelector('.code').textContent = S.code && S.screen !== 'menu' ? 'Sala ' + S.code : '';
    var vv = S.view, myTurn = S.screen === 'game' && vv && vv.turn === vv.you && !vv.over;
    root.querySelector('.yt').style.display = myTurn ? '' : 'none';
    root.querySelector('.lv').style.display = S.screen === 'menu' ? 'none' : '';
    if (S.screen === 'menu') main.innerHTML = menuH();
    else if (S.screen === 'wait') main.innerHTML = '<div class="card"><p>' + esc(S.msg) + '</p></div>';
    else if (S.screen === 'lobby') main.innerHTML = lobbyH();
    else main.innerHTML = gameH();
  }

  /* ---------- eventos ---------- */
  function doCreate() {
    if (!S.ready) return;
    S.name = clean(S.name); try { localStorage.setItem('dominoBR.name', S.name); } catch (e) {}
    createRoom();
  }
  function doJoin() {
    if (!S.ready) return;
    var c = S.jc.trim().toUpperCase();
    if (c.length !== 5) { S.err = 'O código tem 5 caracteres.'; render(); return; }
    S.name = clean(S.name); try { localStorage.setItem('dominoBR.name', S.name); } catch (e) {}
    joinRoom(c);
  }
  root.addEventListener('input', function (e) {
    if (e.target.id === 'nm') S.name = e.target.value;
    if (e.target.id === 'cd') S.jc = e.target.value.toUpperCase();
  });
  root.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key !== 'Enter') return;
    if (e.target.id === 'nm') doCreate();
    if (e.target.id === 'cd') doJoin();
  });
  root.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-a]'); if (!el) return;
    var a = el.getAttribute('data-a'), v = S.view;
    if (a === 'create') doCreate();
    else if (a === 'join') doJoin();
    else if (a === 'copy') {
      var txt = 'Bora jogar dominó! Abra o bookmarklet do Dominó e entre na sala com o código: ' + S.code;
      var fb = function () { window.prompt('Copie o convite:', txt); };
      try { navigator.clipboard.writeText(txt).then(function () { el.textContent = 'Convite copiado!'; }, fb); } catch (x) { fb(); }
    }
    else if (a === 'start' && S.isHost && S.players.length >= 2) { S.err = ''; G = null; newRound(true); }
    else if (a === 'next' && S.isHost) newRound(false);
    else if (a === 'draw') send({ t: 'draw' });
    else if (a === 'tile' && v && v.turn === v.you && !v.over) {
      var k = +el.getAttribute('data-k'), t = v.hand[k], sd = sidesFor(v.board, t), b = v.board;
      if (!sd.length) return;
      if (sd.length === 1 || b[0][0] === b[b.length - 1][1]) send({ t: 'play', tile: t, side: sd[0] });
      else { S.sel = S.sel === k ? null : k; render(); }
    }
    else if ((a === 'L' || a === 'R') && v && S.sel != null) { var tt = v.hand[S.sel]; S.sel = null; send({ t: 'play', tile: tt, side: a }); }
    else if (a === 'leave') { if (S.screen !== 'game' || confirm('Sair da sala?')) { cleanup(); S.screen = 'menu'; S.err = ''; render(); } }
    else if (a === 'min') { MINI = !MINI; place(); }
    else if (a === 'x') {
      if (S.screen === 'game' && !confirm('Fechar o dominó e sair da partida?')) return;
      cleanup(); hostEl.remove(); delete window.__dominoBR;
    }
  });

  window.__dominoBR = { show: function () { MINI = false; place(); } };
  render();

  if (!window.Peer) {
    var done = false, sc = document.createElement('script');
    var bad = function () {
      if (done) return; done = true;
      S.err = 'Este site bloqueia scripts externos. Abra uma aba em branco (digite about:blank na barra de endereço) e clique no favorito de novo.';
      render();
    };
    sc.src = PEERJS;
    sc.onload = function () { if (done) return; if (!window.Peer) return bad(); done = true; S.ready = true; render(); };
    sc.onerror = bad;
    setTimeout(function () { if (!window.Peer) bad(); }, 12000);
    (document.head || document.documentElement).appendChild(sc);
  }
})();
