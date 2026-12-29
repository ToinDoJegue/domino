/* Jogos entre amigos: Dominó, Damas, Xadrez, Uno (online, por código de sala) e Paciência (solo). */
(function () {
  if (window.__dominoBR && window.__dominoBR.v >= 3) { window.__dominoBR.show(); return; }
  var PREFIX = 'dmnbr-v1-', VERSION = '2026.12.29';
  /* armazenamento: usa o do navegador; onde ele é bloqueado (ex.: aba about:blank), guarda na memória da aba */
  var MEM = window.__jogosMem = window.__jogosMem || {};
  function lsGet(k) { try { var v = localStorage.getItem(k); if (v != null) return v; } catch (e) {} return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : null; }
  function lsOk() { try { localStorage.setItem('dominoBR.t', '1'); return localStorage.getItem('dominoBR.t') === '1'; } catch (e) { return false; } }
  var PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';

  var GAMES = {
    domino: { name: 'Dominó', icon: '🁫', min: 2, max: 4, desc: '2 a 4 jogadores online' },
    damas: { name: 'Damas', icon: '⛂', min: 2, max: 2, local: true, desc: '2 jogadores — online ou no mesmo computador' },
    xadrez: { name: 'Xadrez', icon: '♞', min: 2, max: 2, local: true, desc: '2 jogadores — online ou no mesmo computador' },
    sinuca: { name: 'Sinuca', icon: '🎱', min: 2, max: 2, local: true, desc: 'bola 8 com mira assistida — 2 jogadores online, no mesmo computador ou contra a máquina' },
    barreira: { name: 'Barreiras', icon: '🧱', min: 2, max: 2, desc: '2 jogadores — leve seu peão ao outro lado e bloqueie o caminho do adversário' },
    naval: { name: 'Batalha Naval', icon: '⚓', min: 2, max: 2, desc: '2 jogadores — afunde a frota do adversário' },
    poker: { name: 'Poker', icon: '🃏', min: 2, max: 8, desc: "Texas Hold'em — 2 a 8 jogadores, online ou contra a máquina" },
    stop: { name: 'Stop', icon: '✋', min: 2, max: 8, nobot: true, desc: 'Adedonha — 2 a 8 jogadores online' },
    desenho: { name: 'Desenha e Adivinha', icon: '✏️', min: 2, max: 8, nobot: true, desc: '2 a 8 jogadores online — um desenha, os outros adivinham' },
    bomba: { name: 'Bombardeio', icon: '🧨', min: 2, max: 4, rt: true, desc: '2 a 4 jogadores em tempo real — exploda os adversários' },
    ludo: { name: 'Ludo', icon: '🎲', min: 2, max: 4, desc: '2 a 4 jogadores — online ou contra a máquina' },
    uno: { name: 'Uno', icon: '🃏', min: 2, max: 6, desc: '2 a 6 jogadores online' },
    paciencia: { name: 'Paciência', icon: '♠', solo: true, desc: '1 jogador' },
    sudoku: { name: 'Sudoku', icon: '🔢', solo: true, desc: '1 jogador — 3 níveis' },
    mina: { name: 'Campo Minado', icon: '💣', solo: true, desc: '1 jogador — 3 níveis' },
    fazenda: { name: 'Fazendinha', icon: '🌱', solo: true, link: 'https://toindojegue.github.io/domino/fazenda.html', desc: 'abre numa página própria' },
    pintar: { name: 'Pintar', icon: '🎨', solo: true, desc: '1 jogador — pintura por números ou livre' }
  };
  var ORDER = ['fazenda', 'domino', 'damas', 'xadrez', 'sinuca', 'ludo', 'barreira', 'naval', 'bomba', 'poker', 'uno', 'stop', 'desenho', 'paciencia', 'sudoku', 'mina', 'pintar'];
  var NEWG = { fazenda: 1 };   /* jogos com selo NEW no menu */

  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '.wrap{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,#1f6b45,#0d3a25);color:#f3f1e8;display:flex;flex-direction:column;overflow:hidden;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18)}' +
    '.top{display:flex;align-items:center;gap:8px;padding:6px 8px;background:rgba(0,0,0,.3);font-size:14px;cursor:move;user-select:none;touch-action:none;flex:none;white-space:nowrap}' +
    '.top button{padding:5px 10px;font-size:13px}.top .ttl{font-size:16px}.top .code{overflow:hidden;text-overflow:ellipsis;opacity:.85;letter-spacing:1px}' +
    '.top .yt{background:#f2c14e;color:#2a2000;border-radius:6px;padding:2px 8px;font-weight:600;font-size:12px}' +
    '.rz{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;z-index:5;background:linear-gradient(135deg,transparent 50%,rgba(255,255,255,.45) 50%,rgba(255,255,255,.45) 60%,transparent 60%,transparent 70%,rgba(255,255,255,.45) 70%,rgba(255,255,255,.45) 80%,transparent 80%);border-bottom-right-radius:12px}' +
    '.mini .body,.mini .rz,.mini .lv,.mini .sb{display:none}' +
    '.body{flex:1;display:flex;min-height:0;position:relative}' +
    '.side{flex:none;width:52px;background:rgba(0,0,0,.25);display:flex;flex-direction:column;gap:4px;padding:6px;overflow:auto}' +
    '.side.open{width:150px}' +
    '.gi{display:flex;align-items:center;gap:10px;border:0;background:transparent;padding:8px 6px;border-radius:8px;text-align:left;width:100%;white-space:nowrap}' +
    '.gi i{font-style:normal;font-size:20px;width:28px;text-align:center;flex:none}.gi span{display:none;font-size:14px}' +
    '.side.open .gi span{display:inline}.gi.on{background:rgba(255,255,255,.2)}' +
    '.gi{position:relative}.gi .nw{position:absolute;top:1px;left:7px;font:900 7.5px/1 system-ui,sans-serif;letter-spacing:.4px;color:#fff;padding:2px 4px;border-radius:7px;background:linear-gradient(135deg,#ff3b5c,#ff9f1c);border:1.5px solid #fff;box-shadow:0 0 0 0 rgba(255,80,80,.7);animation:nwp 1.2s ease-in-out infinite;pointer-events:none;z-index:1}' +
    '@keyframes nwp{0%{transform:scale(1) rotate(-8deg);box-shadow:0 0 0 0 rgba(255,80,80,.75)}50%{transform:scale(1.18) rotate(-8deg);box-shadow:0 0 0 7px rgba(255,80,80,0)}100%{transform:scale(1) rotate(-8deg);box-shadow:0 0 0 0 rgba(255,80,80,0)}}' +
    '.gi.isnew{background:linear-gradient(90deg,rgba(255,159,28,.28),rgba(255,59,92,.12))}.side.open .gi .nw{left:18px;font-size:8.5px;padding:2px 5px}' +
    'button{font:inherit;font-size:14px;padding:9px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;cursor:pointer}' +
    'button:hover{background:rgba(255,255,255,.22)}button:disabled{opacity:.4;cursor:default}' +
    'button.pri{background:#f2c14e;color:#2a2000;border-color:#f2c14e;font-weight:600}' +
    '.main{flex:1;display:flex;flex-direction:column;align-items:center;padding:14px;gap:12px;overflow:auto;min-width:0;min-height:0;scrollbar-gutter:stable}' +
    '.card{background:rgba(0,0,0,.28);border-radius:14px;padding:20px;width:min(420px,100%);display:flex;flex-direction:column;gap:10px}' +
    'h2{margin:0 0 4px;font-size:21px}h3{margin:8px 0 0;font-size:15px}' +
    'input{font:inherit;font-size:16px;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.95);color:#111;width:100%}' +
    '.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center}.row input{flex:1}' +
    '.or{text-align:center;opacity:.7;font-size:13px;margin-top:6px}.mut{opacity:.75;font-size:13px;margin:0}' +
    '.err{color:#ffb4a8;font-size:14px;margin:0}.big{font-size:42px;font-weight:700;letter-spacing:6px;text-align:center}' +
    'ul{margin:0;padding-left:20px;line-height:1.7}' +
    '.pls{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.pl{background:rgba(0,0,0,.25);border-radius:10px;padding:5px 11px;font-size:14px;display:flex;flex-direction:column;border:2px solid transparent}' +
    '.pl.on{border-color:#f2c14e}.pl small{opacity:.75}' +
    '.board{width:100%;max-width:1100px;min-height:110px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;padding:14px;background:rgba(0,0,0,.15);border-radius:14px}' +
    '.st{font-size:14px;text-align:center}' +
    '.hand{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:8px}' +
    '.ht{display:inline-block;border-radius:6px;opacity:.55;transition:transform .12s}' +
    '.ht.ok{opacity:1;cursor:pointer}.ht.ok:hover{transform:translateY(-6px)}' +
    '.ht.sel{transform:translateY(-10px);box-shadow:0 0 0 3px #f2c14e}' +
    '.ov{position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:3}' +
    '.ov .card{background:#133d2a;max-height:100%;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
    '.rev{display:flex;flex-wrap:wrap;gap:3px;align-items:center;margin-bottom:6px}svg{display:block}' +
    /* damas */
    '.db{width:var(--bs);height:var(--bs);display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border:4px solid #4a3020;border-radius:4px;flex:none}' +
    '.sq{position:relative;display:flex;align-items:center;justify-content:center}.lt{background:#ecdcbc}.dk{background:#8d5b32}' +
    '.sq.lm{box-shadow:inset 0 0 0 999px rgba(242,193,78,.3)}' +
    '.sq.tg{cursor:pointer}.sq.tg::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(242,193,78,.9)}' +
    '.pc{width:80%;height:80%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--bs)/15);line-height:1;box-shadow:inset 0 -3px 0 rgba(0,0,0,.3),0 2px 3px rgba(0,0,0,.45)}' +
    '.pc.w{background:#f7f2e8;color:#b0852c}.pc.b{background:#2a2a2a;color:#f2c14e}' +
    '.sq.mv .pc{cursor:pointer;box-shadow:inset 0 -3px 0 rgba(0,0,0,.3),0 0 0 3px rgba(242,193,78,.75)}' +
    '.sq.sel .pc{box-shadow:0 0 0 4px #f2c14e}' +
    '.sq.ck{box-shadow:inset 0 0 0 999px rgba(229,57,53,.55)}.sq.xs{box-shadow:inset 0 0 0 999px rgba(242,193,78,.55)}' +
    '.xp{font-size:calc(var(--bs) / 10.5);line-height:1;user-select:none;position:relative;z-index:1}.sq.mv .xp{cursor:pointer}' +
    '.xp.w{color:#fff;text-shadow:0 0 2px #000,0 0 1px #000,0 1px 2px #000}.xp.b{color:#161616;text-shadow:0 0 2px rgba(255,255,255,.7)}' +
    '.lb{position:absolute;font-style:normal;font-size:calc(var(--bs) / 42);opacity:.75;color:#3b2a1a;line-height:1}.lr{left:2px;top:2px}.lf{right:2px;bottom:2px}' +
    '.xpb{width:60px;height:60px;padding:0;background:#8d5b32}.xpb .xp{font-size:40px}' +
    '.offer{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;background:rgba(0,0,0,.3);border:2px solid #f2c14e;border-radius:10px;padding:6px 10px}.offer button{padding:5px 12px}' +
    'table.rk{border-collapse:collapse;font-size:14px;width:100%}.rk th,.rk td{padding:4px 6px;text-align:center}.rk td:nth-child(2),.rk th:nth-child(2){text-align:left}.rk tr+tr{border-top:1px solid rgba(255,255,255,.12)}' +
    '.rkc{background:rgba(0,0,0,.2);border-radius:8px;padding:6px 10px}' +
    '.qwrap{display:flex;gap:8px;width:100%;max-width:1100px;align-items:stretch;flex:none}' +
    'canvas.pool{flex:1;min-width:0;width:100%;aspect-ratio:2140/1140;touch-action:none;cursor:default;display:block}canvas.pool.aiming{cursor:none}' +
    '.qmodes{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;font-size:13px}.qm{display:flex;gap:5px;align-items:center;background:rgba(0,0,0,.25);border:2px solid transparent;border-radius:8px;padding:4px 9px;cursor:pointer}.qm.on{border-color:#f2c14e;background:rgba(242,193,78,.18)}.qm input{width:auto;margin:0;accent-color:#f2c14e}' +
    '.qpow{width:34px;flex:none;border-radius:10px;background:rgba(0,0,0,.35);position:relative;overflow:hidden;cursor:default;touch-action:none;border:2px solid rgba(255,255,255,.2);opacity:.5}.qpow.on{opacity:1}.qpow.on.bar{border-color:#f2c14e;cursor:ns-resize}' +
    '.qfill{position:absolute;left:0;right:0;top:0;height:0;background:linear-gradient(#f2c14e,#e2453c)}' +
    '.qpct{position:absolute;left:0;right:0;top:4px;text-align:center;font-size:10px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000}' +
    '.qpow b{position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:9px;letter-spacing:1px;writing-mode:vertical-rl;margin:auto;opacity:.8}' +
    '.qchip{display:inline-block;width:12px;height:12px;border-radius:50%;margin-left:2px;vertical-align:-2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}' +
    '.dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;vertical-align:-1px;border:1px solid #777}' +
    /* paciência */
    '.sol{width:calc(var(--cw) * 7 + 36px)}.srow,.tab{display:flex;gap:6px}.tab{margin-top:12px;align-items:flex-start}' +
    '.col{position:relative;width:var(--cw);flex:none}' +
    '.slot,.cd{width:var(--cw);height:calc(var(--cw) * 1.4);border-radius:calc(var(--cw) * .08);flex:none}' +
    '.slot{border:2px dashed rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.35);font-size:calc(var(--cw) * .45);position:relative;cursor:pointer}' +
    '.cd{position:absolute;left:0;background:#fff;border:1px solid #888;color:#111;box-shadow:0 1px 2px rgba(0,0,0,.35);cursor:pointer;user-select:none}' +
    '.slot .cd{top:-2px;left:-2px}.cd.red{color:#c62828}' +
    '.cd b{position:absolute;left:5%;top:3%;font-size:calc(var(--cw) * .27);line-height:1;letter-spacing:-1px}' +
    '.cd em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--cw) * .5);font-style:normal;padding-top:22%}' +
    '.cd.bk{background:repeating-linear-gradient(45deg,#2a5ca8 0 4px,#3a6fc0 4px 8px);border:2px solid #fff}' +
    '.cd.hint{outline:3px solid #4fc3f7;outline-offset:-2px;animation:hp .55s ease-in-out 6 alternate}@keyframes hp{to{outline-color:rgba(79,195,247,.15)}}' +
    '.hintd{box-shadow:0 0 0 3px #4fc3f7,0 0 14px rgba(79,195,247,.8);border-radius:8px}' +
    '.cd.sel{outline:3px solid #f2c14e;outline-offset:-2px}.sol .cd,.uh .uc{touch-action:none}' +
    '.sbar{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:12px;font-size:13px}.sbar button{padding:6px 10px;font-size:13px}' +
    /* uno */
    '.uc{--uw:54px;width:var(--uw);height:calc(var(--uw) * 1.5);border-radius:calc(var(--uw) * .14);position:relative;flex:none;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.35);user-select:none}' +
    '.uc::before{content:"";position:absolute;inset:calc(var(--uw) * .07);border:2px solid rgba(255,255,255,.88);border-radius:calc(var(--uw) * .09);pointer-events:none}' +
    '.uc .m{font-size:calc(var(--uw) * .62);line-height:1;letter-spacing:-.04em}.uc .m svg{width:calc(var(--uw) * .6);height:calc(var(--uw) * .6);display:block}' +
    '.uc .m.u{text-decoration:underline;text-decoration-thickness:calc(var(--uw) * .05);text-underline-offset:calc(var(--uw) * .06)}' +
    '.uc .m.sm{position:absolute;bottom:20%;font-size:calc(var(--uw) * .27)}' +
    '.uc .ci{position:absolute;font-size:calc(var(--uw) * .22);line-height:1}.uc .ci svg{width:calc(var(--uw) * .24);height:calc(var(--uw) * .24);display:block}' +
    '.uc .c1{left:calc(var(--uw) * .15);top:calc(var(--uw) * .14)}.uc .c2{right:calc(var(--uw) * .15);bottom:calc(var(--uw) * .14);transform:rotate(180deg)}' +
    '.uc.r{background:#e2453c}.uc.y{background:#f0b400}.uc.g{background:#2b9d57}.uc.b{background:#2c7be0}.uc.w,.uc.back{background:#1e1f25}' +
    '.ugrid{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--uw) * .05);width:calc(var(--uw) * .46);height:calc(var(--uw) * .46)}' +
    '.ugrid i{border-radius:calc(var(--uw) * .06)}.ugrid .r{background:#e2453c}.ugrid .y{background:#f0b400}.ugrid .g{background:#2b9d57}.ugrid .b{background:#2c7be0}' +
    '.uc.back .bk{width:46%;aspect-ratio:1;border-radius:50%;background:conic-gradient(#e2453c 0 25%,#f0b400 0 50%,#2b9d57 0 75%,#2c7be0 0);box-shadow:inset 0 0 0 calc(var(--uw) * .09) #1e1f25,0 0 0 2px rgba(255,255,255,.85)}' +
    '.uc.back em{position:absolute;bottom:8%;font-style:normal;font-size:11px;opacity:.8}' +
    '.utable{position:relative;width:100%;max-width:640px;aspect-ratio:1.55;min-height:250px;flex:none}' +
    '.felt{position:absolute;inset:15% 13%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#2f9461,#155033);box-shadow:inset 0 0 0 5px rgba(255,255,255,.07),0 8px 24px rgba(0,0,0,.35)}' +
    '.dirarrow{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:clamp(80px,22vmin,170px);opacity:.09;pointer-events:none}' +
    '.seat{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;background:rgba(0,0,0,.38);padding:4px 9px;border-radius:10px;border:2px solid transparent;white-space:nowrap;transition:border-color .4s,box-shadow .4s;z-index:2}' +
    '.seat.on{border-color:#f2c14e;box-shadow:0 0 16px rgba(242,193,78,.75);animation:seatp 1.4s ease-in-out infinite}@keyframes seatp{50%{box-shadow:0 0 4px rgba(242,193,78,.4)}}' +
    '.seat small{opacity:.8;font-size:11px}.seat em{color:#f2c14e;font-style:normal;font-weight:700}' +
    '.fan{display:flex;height:19px;padding-left:8px}.mb{width:13px;height:19px;border-radius:3px;background:#1e1f25;border:1px solid rgba(255,255,255,.7);margin-left:-8px;display:block}' +
    '.sact{position:absolute;top:-20px;background:#f2c14e;color:#2a2000;font-size:11px;font-weight:700;border-radius:8px;padding:1px 7px;animation:sact 2.2s ease forwards}.seat.me .sact,.seat.stop .sact{top:auto;bottom:-20px}' +
    '@keyframes sact{0%{opacity:0;transform:translateY(6px)}12%,75%{opacity:1;transform:none}100%{opacity:0}}' +
    '.ucenter{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);display:flex;gap:22px;align-items:center;z-index:1}' +
    '.ucenter .uc{--uw:60px}.uc.deck{cursor:default}.uc.deck.ok{cursor:pointer;box-shadow:0 0 0 3px #f2c14e,0 0 18px rgba(242,193,78,.6)}' +
    '.upile{position:relative;width:60px;height:90px}.upile .uc{position:absolute;left:0;top:0}' +
    '.ucolor{position:absolute;left:50%;top:70%;transform:translateX(-50%);font-size:12px;background:rgba(0,0,0,.3);border-radius:10px;padding:2px 9px;z-index:1}' +
    '.autobar{position:sticky;bottom:0;z-index:2;display:flex;gap:8px 12px;align-items:center;justify-content:center;flex-wrap:wrap;margin:8px auto 0;padding:5px 10px;border-radius:10px;background:#173d2b;box-shadow:0 -4px 12px rgba(0,0,0,.35);font-size:12.5px;max-width:560px}.autobar.act{background:#4a3f17;box-shadow:0 0 0 1px #f2c14e inset,0 -4px 12px rgba(0,0,0,.35)}.autobar .autot{min-width:60px}.autobar .aon{color:#7ee08a}.autobar button{padding:4px 12px;font-size:13px}' +
    '.qtogg{display:flex;gap:7px;align-items:center;cursor:pointer;font-size:13px}.qtogg input{width:auto;margin:0;accent-color:#f2c14e}' +
    '.pubr{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(0,0,0,.2);border-radius:10px;padding:7px 10px}.pubr span{display:flex;flex-direction:column}.pubr small{opacity:.75;font-size:12px}.publist{display:flex;flex-direction:column;gap:6px}' +
    '.urules{display:flex;flex-direction:column;gap:5px;background:rgba(0,0,0,.2);border-radius:10px;padding:8px 10px;font-size:13px}.urules label{display:flex;gap:7px;align-items:flex-start;cursor:pointer}.urules input{width:auto;margin:2px 0 0;accent-color:#f2c14e}' +
    '.upend{background:#e2453c;color:#fff;border-radius:10px;padding:5px 12px;font-weight:700;font-size:13px}.uh .uc.usel{transform:translateY(-16px);box-shadow:0 0 0 3px #f2c14e,0 6px 12px rgba(0,0,0,.4)}' +
    '.ufan{position:absolute;z-index:7;pointer-events:none;width:46px;height:69px}.ufan .uc.ufc{--uw:46px;height:69px;position:absolute;left:0;top:0;transform-origin:50% 90%;box-shadow:0 3px 8px rgba(0,0,0,.45)}' +
    '.dfelt{background:radial-gradient(ellipse at 50% 40%,#3a8a5c,#1c5a3a)}.dboard{position:absolute;left:21%;right:21%;top:27%;bottom:27%;display:flex;flex-wrap:wrap;align-content:center;align-items:center;justify-content:center;gap:2px;z-index:1;overflow:hidden}' +
    '.dfan{display:flex;height:17px;padding-left:4px}.dmb{display:block;width:9px;height:17px;border-radius:2px;background:#f4efe2;border:1px solid #333;margin-left:-3px}' +
    '.dstock{position:absolute;left:50%;top:76%;transform:translateX(-50%);display:flex;gap:5px;align-items:center;font-size:12px;background:rgba(0,0,0,.3);border-radius:10px;padding:2px 8px;z-index:1}.dfly{position:absolute;z-index:8;pointer-events:none}' +
    '.pn{background:linear-gradient(#fbf3e6,#f4e7d3);border-radius:16px;padding:10px 10px 6px;color:#4a3b36;box-shadow:inset 0 0 0 1px rgba(120,90,60,.15);min-height:100%;box-sizing:border-box}' +
    '.pn button{background:#fffaf2;color:#5a463d;border:1px solid #e3d3bf;border-radius:12px;box-shadow:0 2px 0 #e0cdb6;font-weight:600}.pn button:hover{background:#fff}.pn button.on,.pn button.pri{background:#f6b98a;border-color:#e59f6b;color:#4a2d1d;box-shadow:0 2px 0 #d98c55}' +
    '.pnbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.pnseg{display:flex;gap:0}.pnseg button{border-radius:0}.pnseg button:first-child{border-radius:12px 0 0 12px}.pnseg button:last-child{border-radius:0 12px 12px 0}' +
    '.pnprog{margin-left:auto;font-weight:800;color:#a06a43;background:#fff3e2;padding:4px 10px;border-radius:20px}' +
    '.pnv{position:relative;overflow:hidden;width:100%;max-width:820px;margin:0 auto;aspect-ratio:4/3;background:#fffcf5;border-radius:14px;box-shadow:0 6px 18px rgba(120,80,40,.18),0 0 0 6px #fff,0 0 0 7px #e8d6c0;touch-action:none}' +
    '.pnc{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0;cursor:pointer}' +
    '.pnload{display:flex;align-items:center;justify-content:center;text-align:center;font-size:40px}.pnload p{font-size:15px;color:#8a7466;margin:6px 20px}' +
    '.pnzoom{position:absolute;right:8px;top:8px;z-index:2;display:flex;flex-direction:column;gap:5px}.pnzoom button{width:34px;height:34px;padding:0;font-size:17px;opacity:.92}' +
    '.pnpal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 4px}' +
    '.pnsw{width:42px;height:42px;border-radius:50% !important;padding:0;font-size:16px;font-weight:800 !important;border:3px solid #fff !important;box-shadow:0 3px 8px rgba(90,60,40,.25) !important;transition:transform .15s}' +
    '.pnsw.on{transform:scale(1.18);box-shadow:0 0 0 3px #e59f6b,0 4px 10px rgba(90,60,40,.3) !important}.pnsw.ok{opacity:.55}.pnsw.sm{width:30px;height:30px}' +
    '.pntools{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:6px}.pnbr{width:34px;height:34px;padding:0;display:inline-flex;align-items:center;justify-content:center}.pnbr i{display:block;background:#5a463d;border-radius:50%}' +
    '.pnhelp,.pncred{text-align:center;font-size:11px;margin:4px 0;color:#9a8576 !important}' +
    '.pncard{background:#fffaf2 !important;color:#4a3b36}.pngal{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:10px 0;max-height:52vh;overflow:auto}' +
    '.pngal figure{margin:0;position:relative;background:#fff;padding:6px;border-radius:10px;box-shadow:0 2px 6px rgba(90,60,40,.18)}.pngal img{width:100%;border-radius:6px;display:block}.pngal figcaption{font-size:11px;color:#7a6658;margin-top:4px}.pngal figure button{position:absolute;top:2px;right:2px;padding:0 6px;font-size:11px}' +
    '.chat{position:absolute;right:14px;bottom:16px;z-index:40;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none}.chat>*{pointer-events:auto}' +
    '.cbtn{width:46px;height:46px;border-radius:50%;font-size:21px;padding:0;position:relative;background:#f2c14e;color:#3a2a00;border:0;box-shadow:0 4px 14px rgba(0,0,0,.4)}.chat.open .cbtn{display:none}' +
    '.cbad{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;border-radius:9px;background:#e2453c;color:#fff;font-size:11px;font-style:normal;line-height:18px;font-weight:700;padding:0 4px}' +
    '.cprev{position:absolute;right:54px;bottom:6px;width:max-content;max-width:230px;background:rgba(10,30,20,.92);border:1px solid rgba(255,255,255,.18);border-radius:12px 12px 2px 12px;padding:6px 10px;font-size:12.5px;opacity:0;transform:translateY(6px);transition:.25s;pointer-events:none;white-space:normal}.cprev.on{opacity:1;transform:none}.chat.open .cprev{display:none}' +
    '.cpan{display:none;width:min(300px,calc(100vw - 40px));height:min(360px,70vh);background:#10301f;border:1px solid rgba(255,255,255,.2);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);flex-direction:column;overflow:hidden}.chat.open .cpan{display:flex}' +
    '.chd{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:rgba(0,0,0,.3);font-size:13px}.chd button{padding:2px 8px}' +
    '.clist{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:5px;font-size:13px}.cl{background:rgba(255,255,255,.07);padding:5px 8px;border-radius:10px;align-self:flex-start;max-width:90%;overflow-wrap:anywhere}.cl.me{align-self:flex-end;background:rgba(242,193,78,.22)}.cl.ok{background:rgba(80,200,110,.3)}.cl b{color:#f2c14e;font-weight:700}.cl.sys{align-self:center;background:none;color:#a9c5b4;font-size:11.5px;font-style:italic;text-align:center}' +
    '.creact{display:flex;flex-wrap:wrap;gap:3px;padding:4px 6px 0}.creact button{padding:2px 5px;font-size:16px;background:rgba(255,255,255,.08);border:0;border-radius:8px}.creact.ph button{font-size:11.5px;padding:3px 7px}' +
    '.cform{display:flex;gap:5px;padding:6px}.cform input{flex:1;min-width:0;margin:0;padding:7px 9px;font-size:13px}.cform button{padding:6px 10px;font-size:13px}' +
    '.bubs{position:absolute;left:0;right:0;bottom:70px;height:0;z-index:39;pointer-events:none}' +
    '.bub{position:absolute;bottom:0;display:flex;flex-direction:column;align-items:center;animation:bubup 2.6s ease-out forwards}.bub span{font-size:42px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}.bub.txt span{font-size:16px;font-weight:700;background:#fff;color:#2a2a2a;padding:6px 12px;border-radius:16px}.bub small{font-size:11px;background:rgba(0,0,0,.55);padding:1px 7px;border-radius:8px;margin-top:2px}' +
    '@keyframes bubup{0%{transform:translateY(20px) scale(.4);opacity:0}15%{transform:translateY(0) scale(1.15);opacity:1}30%{transform:scale(1)}100%{transform:translateY(-180px);opacity:0}}' +
    '.rscore{font-size:12.5px;background:rgba(0,0,0,.22);padding:5px 12px;border-radius:12px;text-align:center;max-width:560px}.rscore b{color:#f2c14e}' +
    '.help{max-width:460px;text-align:left}.help ol{padding-left:20px;margin:8px 0;line-height:1.45;font-size:14px}.help li{margin-bottom:6px}.hov{z-index:50}' +
    '.sk,.mnz{width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;gap:10px;container-type:inline-size}.mnz{max-width:860px}' +
    '.skbar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:center}.skbar button.on{background:#f2c14e;color:#3a2a00;border-color:#f2c14e}.sktime{background:rgba(0,0,0,.25);padding:5px 10px;border-radius:10px;font-size:14px}' +
    '.skg{display:grid;grid-template-columns:repeat(9,1fr);width:min(100%,480px);aspect-ratio:1;background:#f8f3e6;border:3px solid #2b2b2b;border-radius:8px;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.35)}' +
    '.skc{border:0;border-right:1px solid #cfc6b4;border-bottom:1px solid #cfc6b4;border-radius:0;background:transparent;color:#2c5fb5;font-size:min(6cqw,28px);font-weight:600;padding:0;display:flex;align-items:center;justify-content:center;transition:background .15s}' +
    '.skc.br{border-right:2px solid #2b2b2b}.skc.bb{border-bottom:2px solid #2b2b2b}.skc.giv{color:#222;font-weight:800}.skc.rel{background:#ece4d1}.skc.same{background:#d9e6c6}.skc.sel{background:#f6d77a}.skc.bad{color:#d0342c;background:#f9d5cf}' +
    '.skc.wave{animation:skw .6s ease}@keyframes skw{0%{background:#f8f3e6}40%{background:#9fe0a8;transform:scale(1.08)}100%{transform:none}}' +
    '.skn{display:grid;grid-template-columns:repeat(3,1fr);width:100%;height:100%;font-size:min(2.2cqw,11px);color:#7a7060;line-height:1}.skn i{font-style:normal;display:flex;align-items:center;justify-content:center}' +
    '.skpad{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}.skpad button{min-width:42px;font-size:20px;font-weight:700;padding:6px 8px;display:flex;flex-direction:column;align-items:center;line-height:1}.skpad button small{font-size:10px;opacity:.6;font-weight:400;min-height:10px}.skpad button.full{opacity:.35}.skpad.tools button{font-size:13px;font-weight:600;flex-direction:row}.skpad.tools button.on{background:#f2c14e;color:#3a2a00}.skhelp{font-size:11.5px;margin:0}' +
    '.mng{display:grid;gap:2px;background:#4b6b57;padding:4px;border-radius:8px;box-shadow:0 8px 22px rgba(0,0,0,.35);user-select:none;max-width:100%}' +
    '.mc{width:var(--mc);height:var(--mc);padding:0;border:0;border-radius:4px;background:linear-gradient(#9fd28a,#7cb96a);box-shadow:inset 0 -2px 0 rgba(0,0,0,.18);font-size:calc(var(--mc) * .58);font-weight:800;display:flex;align-items:center;justify-content:center;color:#222;transition:filter .1s}.mc:hover{filter:brightness(1.1)}' +
    '.mc.op{background:#efe4c8;box-shadow:none}.mc.pop{animation:mnp .35s ease backwards}@keyframes mnp{0%{transform:scale(.3);background:#9fd28a}100%{transform:none}}' +
    '.mc.boom{background:#e2453c;animation:mnb .5s}.mc.mine{background:#f0c9c4;animation:mnp .3s ease backwards}@keyframes mnb{0%{transform:scale(1.6)}100%{transform:none}}.mc.fl{animation:none}.mc.hl{filter:brightness(1.35)}' +
    '.nvwrap{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;align-items:flex-start;width:100%}.nvwrap h4{margin:0 0 6px;font-size:13px;text-align:center}.nvwrap h4 small{opacity:.7;font-weight:400}' +
    '.nvbig{flex:1 1 300px;max-width:440px}.nvsmall{flex:0 1 220px;max-width:240px}.nvwrap.one>div{width:min(100%,420px)}.nvbig.myturn .nvg{box-shadow:0 0 0 3px #f2c14e,0 8px 22px rgba(0,0,0,.4)}' +
    '.nvg{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;padding:5px;background:linear-gradient(#1b5f8c,#0f3f63);border-radius:10px;aspect-ratio:1;box-shadow:0 8px 22px rgba(0,0,0,.4);position:relative}' +
    '.nvc{padding:0;border:0;border-radius:3px;background:rgba(120,190,235,.22);display:flex;align-items:center;justify-content:center;position:relative;font-size:0;min-width:0;aspect-ratio:1}' +
    '.nvg.enemy .nvc[data-a]:hover{background:rgba(242,193,78,.55);cursor:crosshair}' +
    '.nvc.ship{background:#8d99a6;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}.nvc.ship.hz.s0{border-radius:12px 3px 3px 12px}.nvc.ship.hz.s1{border-radius:3px 12px 12px 3px}.nvc.ship.vt.s0{border-radius:12px 12px 3px 3px}.nvc.ship.vt.s1{border-radius:3px 3px 12px 12px}' +
    '.nvc.ship.sunk{background:#5a3b2e}.nvc.ship.ghost{background:rgba(200,210,220,.35)}.nvc.lift{filter:brightness(1.3);outline:2px dashed #f2c14e}.nvc.gok{background:rgba(110,220,130,.75)!important}.nvc.gbad{background:rgba(230,80,70,.75)!important}' +
    '.nvc i{font-style:normal;font-size:clamp(8px,2.2cqw,18px)}.nvg{container-type:inline-size}.nvc.miss i{color:#dff3ff;font-size:clamp(10px,4cqw,22px)}.nvc.hit{background:#d9533f}.nvc.ship.hit{background:#c5452f}' +
    '.nvc.aim{animation:nvaim .4s infinite alternate}@keyframes nvaim{to{background:rgba(242,193,78,.8)}}' +
    '.nvc.boom::after{content:"";position:absolute;inset:-60%;border-radius:50%;background:radial-gradient(circle,#fff6a0,#ff9a2e 40%,rgba(255,80,20,0) 70%);animation:nvb .6s ease-out forwards;pointer-events:none;z-index:2}@keyframes nvb{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.6);opacity:0}}' +
    '.nvc.splash::after{content:"";position:absolute;inset:-30%;border-radius:50%;border:3px solid rgba(220,245,255,.9);animation:nvs .7s ease-out forwards;pointer-events:none;z-index:2}@keyframes nvs{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.8);opacity:0}}' +
    '.nvmis{position:absolute;z-index:20;width:14px;height:14px;font-size:14px;line-height:14px;color:#ffd36b;text-shadow:0 0 8px #ff8a2e;pointer-events:none}' +
    '.nvships{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.nvships button.on{background:#f2c14e;color:#3a2a00}.nvships small{letter-spacing:-2px;opacity:.7}' +
    '.nvleg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;font-size:11px;justify-content:center}.nvleg span{background:rgba(255,255,255,.12);padding:1px 6px;border-radius:6px}.nvleg span.dead{text-decoration:line-through;opacity:.5}.nvwait{text-align:center}' +
    '.pktable{aspect-ratio:1.6;max-width:820px}.pkfelt{background:radial-gradient(ellipse at 50% 45%,#2f7a4e,#164a2f 70%);box-shadow:inset 0 0 0 10px #5b3a22,inset 0 0 0 13px #3e2715,inset 0 0 40px rgba(0,0,0,.5)}' +
    '.pkmid{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;z-index:1}' +
    '.pkboard{display:flex;gap:5px}.pkpot{font-weight:800;font-size:14px;display:flex;gap:6px;align-items:center}.pkinfo{font-size:11px;opacity:.7}' +
    '.pkc{width:clamp(30px,6.2cqw,54px);aspect-ratio:.7;border-radius:6px;background:#fbfaf6;color:#1c1c1c;box-shadow:0 3px 6px rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;position:relative}' +
    '.pktable{container-type:inline-size}.pkc b{font-size:clamp(12px,2.4cqw,20px);font-weight:800}.pkc i{font-style:normal;font-size:clamp(13px,2.7cqw,23px)}.pkc.red{color:#c8312b}' +
    '.pkc.back{background:repeating-linear-gradient(45deg,#2b4f9a 0 5px,#21407f 5px 10px);border:3px solid #fbfaf6}.pkc.slot{background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.15)}' +
    '.pkc.flip{animation:pkflip .55s ease backwards}@keyframes pkflip{0%{transform:rotateY(90deg) translateY(-14px);opacity:.2}100%{transform:none}}' +
    '.pkc.deal{animation:pkdeal .5s cubic-bezier(.2,.8,.3,1) backwards}@keyframes pkdeal{0%{transform:translate(var(--dx,0),var(--dy,-120px)) rotate(-25deg) scale(.6);opacity:0}100%{transform:none;opacity:1}}' +
    '.pkseat{display:flex;flex-direction:column;align-items:center;min-width:76px}.pkseat.fold{opacity:.45}.pkseat.out{opacity:.3}.pkseat.win{box-shadow:0 0 0 3px #f2c14e,0 0 20px rgba(242,193,78,.6)}' +
    '.pkhole{display:flex;gap:2px;margin-bottom:3px}.pkhole .pkc{width:clamp(26px,4.6cqw,42px)}.pkseat.me .pkhole .pkc{width:clamp(32px,6cqw,52px)}' +
    '.pkd{display:inline-block;background:#fff;color:#222;border-radius:50%;width:16px;height:16px;font-size:10px;line-height:16px;text-align:center;font-weight:800}' +
    '.pkbet{position:absolute;transform:translate(-50%,-50%);z-index:2}.pkbet.pop{animation:pkpop .45s ease}@keyframes pkpop{0%{transform:translate(-50%,-50%) scale(.3)}70%{transform:translate(-50%,-50%) scale(1.2)}100%{transform:translate(-50%,-50%)}}' +
    '.pkchip{display:inline-flex;align-items:center;gap:3px;background:rgba(0,0,0,.45);padding:2px 8px 2px 3px;border-radius:12px;font-size:12px;font-weight:700}.pkchip::before{content:"";width:13px;height:13px;border-radius:50%;background:radial-gradient(circle,#fff 0 25%,#e2453c 26% 60%,#fff 61% 70%,#e2453c 71%)}' +
    '.pkwin{background:#f2c14e!important;color:#3a2a00!important}' +
    '.pkact{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}.pkr{display:flex;gap:6px;align-items:center;background:rgba(0,0,0,.25);padding:4px 8px;border-radius:12px}.pkr input{width:140px}.pkact .allin{background:#c8312b;color:#fff;border-color:#c8312b}' +
    '.stz,.dwz{width:100%;max-width:860px;display:flex;flex-direction:column;gap:10px;align-items:center}' +
    '.sthead{display:flex;gap:14px;align-items:center;width:100%;max-width:620px;background:rgba(0,0,0,.22);padding:8px 12px;border-radius:14px}.sthead>div:nth-child(2){flex:1}' +
    '.stletter{width:64px;height:64px;border-radius:16px;background:#f2c14e;color:#3a2a00;font-size:40px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 0 #b88a1d}.stletter.spin{animation:stspin .18s infinite}@keyframes stspin{0%{transform:rotateX(0)}100%{transform:rotateX(360deg)}}' +
    '.sttime{font-size:22px;background:rgba(0,0,0,.3);padding:6px 12px;border-radius:12px;min-width:56px;text-align:center}.sttime.hurry{background:#c8312b;animation:sthur .5s infinite alternate}@keyframes sthur{to{transform:scale(1.08)}}' +
    '.stform{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;width:100%;max-width:720px}.stform label{display:flex;flex-direction:column;gap:3px;background:rgba(255,255,255,.07);padding:8px;border-radius:10px;font-size:13px}.stform input{margin:0;font-size:16px}' +
    '.ststop{font-size:20px;padding:10px 28px;background:#e2453c!important;color:#fff!important;border-color:#e2453c!important}.ststopped{font-size:20px;font-weight:900;color:#ffb3a7;animation:stb .5s}@keyframes stb{0%{transform:scale(2);opacity:0}}' +
    '.stwho{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:12px}.stwho span{background:rgba(255,255,255,.1);padding:2px 8px;border-radius:8px}.stwho span.ok{background:rgba(80,200,110,.35)}' +
    '.sttab{width:100%;overflow:auto}.sttab table{border-collapse:collapse;width:100%;font-size:13px}.sttab th,.sttab td{padding:5px 6px;border-bottom:1px solid rgba(255,255,255,.1);text-align:left;vertical-align:top}.sttab thead th{font-size:12px;opacity:.85}' +
    '.sttab td span{display:block;overflow-wrap:anywhere}.sttab td em{font-style:normal;font-size:11px;font-weight:800;color:#7ee08a}.sttab td.no span{text-decoration:line-through;opacity:.55}.sttab td.no em{color:#ff8a80}.sttab td.empty{opacity:.4}' +
    '.stv{padding:0 5px;font-size:11px;margin-left:4px}.stv.on{background:#c8312b;color:#fff}.strank{text-align:left;margin:6px 0 10px}' +
    '.dwtop{display:flex;gap:12px;align-items:center;width:100%;background:rgba(0,0,0,.22);padding:8px 12px;border-radius:14px;flex-wrap:wrap}.dwtop .mut{flex:1}.dwword{font-size:22px;letter-spacing:2px}.dwword .mask i{font-style:normal;letter-spacing:4px}.dwword small{font-size:12px;letter-spacing:0;opacity:.7}' +
    '.dwmain{display:flex;gap:10px;width:100%;flex-wrap:wrap;justify-content:center}.dwboard{position:relative;flex:1 1 420px;max-width:640px;aspect-ratio:4/3;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.4)}' +
    '.dwhost,.dwc{position:absolute;inset:0;width:100%;height:100%;touch-action:none}' +
    '.dwpick,.dwreveal{position:absolute;inset:0;background:rgba(16,48,31,.88);display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;z-index:2;text-align:center;padding:10px}.dwpick button{min-width:200px;font-size:18px;display:flex;flex-direction:column}.dwpick button small{font-size:11px;opacity:.75}.dwpick .dificil{border-color:#f2c14e}' +
    '.dwreveal{font-size:22px;animation:stb .4s}.dwreveal b{color:#f2c14e;font-size:30px}' +
    '.dwside{flex:0 1 200px;min-width:170px;background:rgba(0,0,0,.22);border-radius:12px;padding:8px 10px}.dwside h4{margin:0 0 4px}.dwside ol{margin:0;padding-left:18px;font-size:13px;line-height:1.6}.dwside li.drw{color:#f2c14e}.dwside li.got{color:#7ee08a}' +
    '.dwguess{display:flex;gap:4px;margin-top:8px}.dwguess input{flex:1;min-width:0;margin:0}' +
    '.dwtl{display:inline-flex;flex-direction:column;align-items:center;padding:3px 9px;font-size:17px;line-height:1.1}.dwtl small{font-size:10px;opacity:.75}.dwfill{margin:0 4px}' +
    '.dwtools{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;align-items:center}.dwsw{width:28px;height:28px;border-radius:50%!important;padding:0;border:3px solid rgba(255,255,255,.6)!important}.dwsw.on{border-color:#f2c14e!important;transform:scale(1.2)}.dwsz{width:34px;height:34px;padding:0;display:inline-flex;align-items:center;justify-content:center}.dwsz i{display:block;background:#fff;border-radius:50%}.dwtools button.on{background:#f2c14e;color:#3a2a00}' +
    '.bmz{width:100%;max-width:820px;display:flex;flex-direction:column;align-items:center;gap:8px}.bmtop{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;width:100%;align-items:center}' +
    '.bmhud{background:rgba(0,0,0,.3);padding:5px 12px;border-radius:10px;font-size:14px}.bmsd{color:#ff8a80}.bmpl{display:flex;gap:6px;flex-wrap:wrap}.bmpl span{display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.25);padding:3px 8px;border-radius:9px;font-size:12px}.bmpl span.dead{opacity:.45}.bmpl i{width:12px;height:12px;border-radius:50%;border:1px solid rgba(0,0,0,.4)}' +
    'canvas.bmc{width:100%;aspect-ratio:15/13;border-radius:10px;box-shadow:0 10px 26px rgba(0,0,0,.45);image-rendering:auto}' +
    '.bmpad{display:none;gap:20px;align-items:center}.bmdp{display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(3,48px)}.bmdp button{padding:0;font-size:18px;touch-action:none}.bmdp [data-bm=u]{grid-column:2;grid-row:1}.bmdp [data-bm=l]{grid-column:1;grid-row:2}.bmdp [data-bm=r]{grid-column:3;grid-row:2}.bmdp [data-bm=d]{grid-column:2;grid-row:3}' +
    '.bmbomb{width:72px;height:72px;border-radius:50%!important;font-size:32px;padding:0;touch-action:none}@media (pointer:coarse){.bmpad{display:flex}.bmhelp{display:none}}' +
    '.ping{font-size:11.5px;padding:2px 7px;border-radius:8px;background:rgba(0,0,0,.3)}.ping.bom{color:#7ee08a}.ping.ok{color:#f2c14e}.ping.ruim{color:#ff8a80}' +
    '.gsvg{width:27px;height:27px;display:block;margin:auto;overflow:visible}.gsvg .ix{transform-box:fill-box;transform-origin:50% 50%;transition:transform .3s ease}.gi.on .gsvg{filter:drop-shadow(0 0 4px rgba(242,193,78,.7))}' +
    '.gi:hover .tilt{animation:ict .6s ease}@keyframes ict{30%{transform:rotate(-18deg)}65%{transform:rotate(9deg)}100%{transform:none}}' +
    '.gi:hover .hop{animation:ich .55s ease}@keyframes ich{40%{transform:translateY(-5px)}70%{transform:translateY(1px)}100%{transform:none}}' +
    '.gi:hover .roll{animation:icr .8s ease}@keyframes icr{to{transform:rotate(360deg)}}' +
    '.gi:hover .spin{animation:ics .7s ease}@keyframes ics{40%{transform:rotate(100deg) scale(.85)}100%{transform:rotate(180deg)}}' +
    '.gi:hover .slide{animation:icsl .6s ease}@keyframes icsl{0%{transform:translateX(-7px);opacity:.2}100%{transform:none;opacity:1}}' +
    '.gsvg .swing{transform-origin:50% 0}.gi:hover .swing{animation:icw 1s ease}@keyframes icw{25%{transform:rotate(14deg)}55%{transform:rotate(-10deg)}80%{transform:rotate(4deg)}100%{transform:none}}' +
    '.gi:hover .shake{animation:icq .35s linear 2}@keyframes icq{25%{transform:translate(-1px,1px) rotate(-4deg)}75%{transform:translate(1px,-1px) rotate(4deg)}}.gi:hover .spark{animation:icf .25s infinite alternate}@keyframes icf{to{transform:scale(1.5) rotate(25deg)}}' +
    '.gi:hover .fanl{transform:rotate(-9deg) translateX(-2px)}.gi:hover .fanr{transform:rotate(9deg) translateX(2px)}' +
    '.gi:hover .lift{transform:translateY(-4px) rotate(5deg)}' +
    '.gsvg .wave{transform-origin:50% 100%}.gi:hover .wave{animation:icv .45s ease 2}@keyframes icv{30%{transform:rotate(-14deg)}70%{transform:rotate(12deg)}}' +
    '.gi:hover .draw{animation:icd .9s ease}@keyframes icd{from{stroke-dashoffset:26}to{stroke-dashoffset:0}}.gi:hover .pen{animation:icp .9s ease}@keyframes icp{0%{transform:translate(-8px,3px)}50%{transform:translate(-3px,-1px)}100%{transform:none}}' +
    '.gi:hover .c1{transform:translateX(-2px) rotate(-6deg)}.gi:hover .c3{transform:translateX(2px) rotate(6deg)}' +
    '.gi:hover .p1,.gi:hover .p2,.gi:hover .p3{animation:icpo .4s ease backwards}.gi:hover .p2{animation-delay:.12s}.gi:hover .p3{animation-delay:.24s}@keyframes icpo{0%{transform:scale(0)}70%{transform:scale(1.4)}100%{transform:none}}' +
    '.gsvg .flag{transform-origin:0 50%}.gi:hover .flag{animation:icg .5s ease-in-out infinite alternate}@keyframes icg{to{transform:skewY(-8deg) scaleX(.9)}}' +
    '.gi:hover .d1,.gi:hover .d2,.gi:hover .d3,.gi:hover .d4{animation:ich .45s ease}.gi:hover .d2{animation-delay:.08s}.gi:hover .d3{animation-delay:.16s}.gi:hover .d4{animation-delay:.24s}' +
    '.gsvg .grow{transform-origin:50% 100%}.gi:hover .grow{animation:icgr .6s ease}@keyframes icgr{0%{transform:scale(.4)}70%{transform:scale(1.12)}100%{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.gsvg .ix{animation:none!important;transition:none}}' +
    '.toast{position:absolute;left:50%;top:38%;z-index:45;background:rgba(20,20,24,.92);color:#fff;border:2px solid #e2453c;border-radius:14px;padding:12px 18px;font-size:16px;box-shadow:0 10px 30px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap}' +
    '.sact.spass{background:#e2453c;color:#fff;animation-duration:3.5s}' +
    '.btable{aspect-ratio:1.25}canvas.barr{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:96%;aspect-ratio:0.8254;z-index:1;cursor:pointer}.btable .seat{max-width:16%;text-align:center;padding:4px 6px}.btable .seat b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.btable .seat small{white-space:nowrap}.btable .felt{inset:3% 6%}' +
    '.ltable{aspect-ratio:1.35}.lfelt{inset:2% 9%;background:radial-gradient(ellipse at 50% 40%,#3a8a5c,#1c5a3a)}' +
    '.ltable .seat{width:19%;white-space:normal;text-align:center;font-size:11px;padding:4px 5px}.ltable .seat small{font-size:10px;line-height:1.25}' +
    'canvas.ludo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:80%;aspect-ratio:1;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.45);cursor:pointer;z-index:1}' +
    '.uc.fly{position:absolute;--uw:46px;z-index:8;pointer-events:none}' +
    '.uh{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:14px 6px 6px}.uh.tight{gap:0}.uh.tight .uc+.uc{margin-left:-12px}' +
    '.uh .uc{filter:brightness(.6) saturate(.7);transition:transform .15s,filter .2s}.uh:not(.my) .uc{filter:none}' +
    '.uh .uc.ok{filter:none;cursor:pointer}.uh .uc.ok:hover{transform:translateY(-12px);z-index:3}' +
    '.ov.late{animation:ovin .4s 1s both}@keyframes ovin{from{opacity:0}}' +
    '.cc{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;border:2px solid #fff;margin-left:4px}' +
    '.cpick button{width:56px;height:56px;border-radius:50%;border:3px solid #fff;padding:0}';

  var hostEl = document.createElement('div');
  var GEO = null;
  try { GEO = JSON.parse(lsGet('dominoBR.geo') || 'null'); } catch (e) {}
  if (!GEO) GEO = { w: Math.min(560, innerWidth - 20), h: Math.min(500, innerHeight - 20) };
  if (GEO.x == null) { GEO.x = Math.max(10, innerWidth - GEO.w - 20); GEO.y = 20; }
  var MINI = false, FULL = !!window.__jogosFull;
  hostEl.style.cssText = 'position:fixed;z-index:2147483647;margin:0;padding:0;border:0;';
  (document.body || document.documentElement).appendChild(hostEl);
  /* ícones próprios do menu (SVG minimalista; cada um tem um movimento ao passar o mouse) */
  var IC_L = '#f3f1e8', IC_D = '#123d29';
  var ICONS = {
    domino: '<g class="ix tilt"><rect x="10" y="3" width="12" height="26" rx="3.2" fill="' + IC_L + '"/><line x1="12" y1="16" x2="20" y2="16" stroke="' + IC_D + '" stroke-width="1.4"/>' +
      '<circle cx="16" cy="9.5" r="1.7" fill="' + IC_D + '"/><circle cx="13.5" cy="20" r="1.5" fill="' + IC_D + '"/><circle cx="18.5" cy="25" r="1.5" fill="' + IC_D + '"/></g>',
    damas: '<ellipse cx="16" cy="24" rx="10" ry="4" fill="#2a2a2a"/><rect x="6" y="20" width="20" height="4" fill="#2a2a2a"/><ellipse cx="16" cy="20" rx="10" ry="4" fill="#4a4a4a"/>' +
      '<g class="ix hop"><ellipse cx="16" cy="15" rx="10" ry="4" fill="#b8322b"/><rect x="6" y="11" width="20" height="4" fill="#b8322b"/><ellipse cx="16" cy="11" rx="10" ry="4" fill="#e2453c"/><ellipse cx="16" cy="11" rx="5.5" ry="2" fill="none" stroke="#f7a29b" stroke-width="1"/></g>',
    xadrez: '<g class="ix hop"><path d="M10 27h13l-1.5-4c-.5-3 0-6 2-8.5 1-1.3.8-3.5-.6-5L19.5 6.8 18 4l-1.3 2.6C12.5 7.5 10 11 10 15.5l4 .5 2.5-2.5-.5 3.5c-3 2-5 4.5-6 10z" fill="' + IC_L + '"/><circle cx="17.5" cy="10" r="1.1" fill="' + IC_D + '"/></g><rect x="8" y="27" width="17" height="2.5" rx="1.2" fill="' + IC_L + '"/>',
    sinuca: '<g class="ix roll"><circle cx="16" cy="16" r="11" fill="#1d1d1d"/><circle cx="16" cy="16" r="5.2" fill="' + IC_L + '"/><text x="16" y="19.2" text-anchor="middle" font-size="8.5" font-weight="800" font-family="system-ui,sans-serif" fill="#1d1d1d">8</text><ellipse cx="11.5" cy="10.5" rx="2.6" ry="1.4" fill="rgba(255,255,255,.35)" transform="rotate(-35 11.5 10.5)"/></g>',
    ludo: '<g class="ix spin"><rect x="6" y="6" width="20" height="20" rx="5" fill="' + IC_L + '"/><circle cx="11" cy="11" r="1.9" fill="#e2453c"/><circle cx="21" cy="11" r="1.9" fill="' + IC_D + '"/><circle cx="16" cy="16" r="1.9" fill="' + IC_D + '"/><circle cx="11" cy="21" r="1.9" fill="' + IC_D + '"/><circle cx="21" cy="21" r="1.9" fill="#e2453c"/></g>',
    barreira: '<g fill="rgba(243,241,232,.35)">' + [6, 13, 20].map(function (x) { return [6, 13, 20].map(function (y) { return '<rect x="' + x + '" y="' + y + '" width="6" height="6" rx="1.5"/>'; }).join(''); }).join('') + '</g>' +
      '<g class="ix slide"><rect x="6" y="19.2" width="13" height="2.3" rx="1.1" fill="#5cc074"/></g><circle cx="23" cy="9" r="2.6" fill="#e2453c"/>',
    naval: '<g class="ix swing"><circle cx="16" cy="6.5" r="2.6" fill="none" stroke="' + IC_L + '" stroke-width="2"/><line x1="16" y1="9" x2="16" y2="26" stroke="' + IC_L + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line x1="11" y1="13" x2="21" y2="13" stroke="' + IC_L + '" stroke-width="2.2" stroke-linecap="round"/><path d="M7 19c0 5 4 8 9 8s9-3 9-8" fill="none" stroke="' + IC_L + '" stroke-width="2.4" stroke-linecap="round"/><path d="M5 18.5l2.5-1 1 2.6M27 18.5l-2.5-1-1 2.6" fill="none" stroke="' + IC_L + '" stroke-width="2" stroke-linecap="round"/></g>',
    bomba: '<g class="ix shake"><circle cx="14" cy="19" r="9" fill="#26262e"/><ellipse cx="10.5" cy="15.5" rx="2.4" ry="1.4" fill="rgba(255,255,255,.4)" transform="rotate(-35 10.5 15.5)"/><rect x="17" y="8.5" width="5" height="4" rx="1" transform="rotate(40 19.5 10.5)" fill="#4a4a55"/>' +
      '<path d="M21.5 8.5c1.5-2 3.5-2.5 5-1.5" fill="none" stroke="#d6b37a" stroke-width="1.6" stroke-linecap="round"/></g><g class="ix spark"><path d="M27 4.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#ffd23f"/><circle cx="27" cy="7.3" r="1.1" fill="#ff7a1a"/></g>',
    poker: '<g class="ix fanl"><rect x="5" y="7" width="13" height="19" rx="2.5" fill="#d9d4c7" transform="rotate(-14 11.5 16.5)"/></g><g class="ix fanr"><rect x="13" y="6" width="13" height="19" rx="2.5" fill="' + IC_L + '" transform="rotate(10 19.5 15.5)"/>' +
      '<path d="M20 11.5c2.2 2.2 4 3.6 4 5.5a2 2 0 0 1-3.4 1.4l.6 2.4h-2.4l.6-2.4A2 2 0 0 1 16 17c0-1.9 1.8-3.3 4-5.5z" fill="#1d1d1d" transform="rotate(10 20 16)"/></g>',
    uno: '<rect x="5" y="9" width="13" height="18" rx="2.5" fill="#2c7be0" transform="rotate(-12 11.5 18)"/><rect x="9" y="7" width="13" height="18" rx="2.5" fill="#f2b400" transform="rotate(-2 15.5 16)"/>' +
      '<g class="ix lift"><rect x="13" y="5" width="13" height="18" rx="2.5" fill="#e2453c" transform="rotate(9 19.5 14)"/><ellipse cx="19.5" cy="14" rx="3.6" ry="5.6" fill="' + IC_L + '" transform="rotate(35 19.5 14)"/></g>',
    stop: '<g class="ix wave"><path d="M11 17V8.5a1.6 1.6 0 0 1 3.2 0V15V6.5a1.6 1.6 0 0 1 3.2 0V15V7.5a1.6 1.6 0 0 1 3.2 0V16V10.5a1.6 1.6 0 0 1 3.2 0v8.5c0 5-3.4 8.5-8 8.5-3.4 0-5.4-1.7-7-4.3L6.3 19a1.7 1.7 0 0 1 2.7-2z" fill="#f2c14e"/></g>',
    desenho: '<path class="ix draw" d="M4 25c3-3 5 1 8-2s5 1 8-1.5" fill="none" stroke="#e46fb0" stroke-width="2" stroke-linecap="round" stroke-dasharray="26" stroke-dashoffset="0"/>' +
      '<g class="ix pen"><path d="M19 5l5 5-11 11-6 1.5 1.5-6z" fill="#f2c14e"/><path d="M19 5l2-2a1.8 1.8 0 0 1 2.5 0l2.5 2.5a1.8 1.8 0 0 1 0 2.5l-2 2z" fill="#e2453c"/><path d="M8.5 16.5L13 21l-6 1.5z" fill="#f3d9b1"/><path d="M7.3 20.3L9.6 22.6 7 23.2z" fill="#26262e"/></g>',
    paciencia: '<g class="ix c1"><rect x="5" y="5" width="12" height="17" rx="2.2" fill="#d9d4c7"/></g><g class="ix c2"><rect x="10" y="8" width="12" height="17" rx="2.2" fill="#e8e4da"/></g>' +
      '<g class="ix c3"><rect x="15" y="11" width="12" height="17" rx="2.2" fill="' + IC_L + '"/><path d="M21 15.5c1.8 1.8 3.4 3 3.4 4.6a1.7 1.7 0 0 1-2.9 1.2l.5 2h-2l.5-2a1.7 1.7 0 0 1-2.9-1.2c0-1.6 1.6-2.8 3.4-4.6z" fill="#1d1d1d"/></g>',
    sudoku: '<rect x="4" y="4" width="24" height="24" rx="3.5" fill="none" stroke="' + IC_L + '" stroke-width="2"/><path d="M12 4v24M20 4v24M4 12h24M4 20h24" stroke="rgba(243,241,232,.45)" stroke-width="1.2"/>' +
      '<g font-family="system-ui,sans-serif" font-size="7" font-weight="800" text-anchor="middle"><text class="ix p1" x="8" y="10.5" fill="#f2c14e">3</text><text class="ix p2" x="16" y="18.5" fill="' + IC_L + '">7</text><text class="ix p3" x="24" y="26.5" fill="#5cc074">1</text></g>',
    mina: '<rect x="9" y="4" width="2.4" height="23" rx="1.2" fill="' + IC_L + '"/><g class="ix flag"><path d="M11.4 5c4 -1.5 6.5 1.5 10.5 0l2.6-.6v10c-4 1.5-6.5-1.5-10.5 0l-2.6.6z" fill="#e2453c"/></g><rect x="5.5" y="26" width="10" height="3" rx="1.5" fill="' + IC_L + '"/>',
    fazenda: '<rect x="6" y="22" width="20" height="6" rx="3" fill="#9c6a3f"/><g class="ix grow"><path d="M16 23V13" stroke="#6cc052" stroke-width="2.4" stroke-linecap="round"/><path d="M16 15c-5 0-8-3-8-7 4 0 8 2 8 7z" fill="#7fd25a"/><path d="M16 13c0-5 3-8 8-8 0 5-3 8-8 8z" fill="#5fb847"/></g>',
    pintar: '<path d="M16 4C9 4 4 9 4 15.5S9 27 14 27c2.2 0 2.5-1.6 1.8-3s.1-3.2 2.4-3.2H22c3.3 0 6-2.3 6-6C28 8.6 22.6 4 16 4z" fill="' + IC_L + '"/>' +
      '<circle class="ix d1" cx="10" cy="13" r="2.3" fill="#e2453c"/><circle class="ix d2" cx="15" cy="9" r="2.3" fill="#f2c14e"/><circle class="ix d3" cx="21" cy="10" r="2.3" fill="#5cc074"/><circle class="ix d4" cx="23.5" cy="15.5" r="2.3" fill="#2c7be0"/>'
  };
  function gIcon(g) { return ICONS[g] ? '<svg class="gsvg" viewBox="0 0 32 32" aria-hidden="true">' + ICONS[g] + '</svg>' : GAMES[g].icon; }
  var root = hostEl.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' + CSS + '</style><div class="wrap"><div class="top">' +
    '<button data-a="side" class="sb" title="Menu de jogos">☰</button><b class="ttl"></b><span class="code"></span>' +
    '<span class="ping" style="display:none"></span><span class="yt" style="display:none">Sua vez!</span><span style="flex:1"></span>' +
    '<button data-a="leave" class="lv" style="display:none">Sair</button><button data-a="help" title="Como jogar">❓</button><button data-a="snd" class="snd" title="Som">🔊</button><button data-a="min" class="mn" title="Minimizar">–</button><button data-a="x" title="Fechar">✕</button></div>' +
    '<div class="body"><nav class="side">' + ORDER.map(function (g) {
      return '<button class="gi' + (NEWG[g] ? ' isnew' : '') + '" data-a="go" data-g="' + g + '" title="' + GAMES[g].name + ' — ' + GAMES[g].desc + '"><i>' + gIcon(g) + '</i><span>' + GAMES[g].name + '</span>' + (NEWG[g] ? '<b class="nw">NEW</b>' : '') + '</button>';
    }).join('') + '</nav><div class="main"></div></div><div class="rz" title="Redimensionar"></div></div>';

  var saved = '', savedGame = 'domino', sideOpen = true, savedLevel = 'medio';
  try {
    saved = lsGet('dominoBR.name') || '';
    savedGame = lsGet('dominoBR.game') || 'domino';
    sideOpen = lsGet('dominoBR.side') !== '0';
    savedLevel = lsGet('dominoBR.level') || 'medio';
    var savedLn2 = lsGet('dominoBR.ln2') || '';
  } catch (e) {}
  if (!GAMES[savedGame]) savedGame = 'domino';
  var S = { game: savedGame, screen: 'menu', err: '', msg: '', code: '', name: saved, jc: '', isHost: false, local: false,
    ready: !!window.Peer, peer: null, conn: null, players: [], names: [], view: null, sel: null, dsel: null, uwild: null, ps: null, xsel: null, xpromo: null, offline: false, botT: null, level: savedLevel, autoPref: lsGet('dominoBR.auto') === '1', ln1: '', ln2: savedLn2 || '', qAng: Math.PI, qPow: 0, mkPub: lsGet('dominoBR.mkpub') === '1', qGuide: lsGet('dominoBR.qguide') !== '0', urules: (function () { try { return JSON.parse(lsGet('dominoBR.urules') || '{}') || {}; } catch (e) { return {}; } })(), qMode: ({ hold: 1, key: 1, drag: 1, bar: 1 })[lsGet('dominoBR.qmode')] ? lsGet('dominoBR.qmode') : 'hold' };
  var G = null, D = null, U = null, P = null, X = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function clean(s) { return String(s || '').replace(/[<>&"']/g, '').trim().slice(0, 14) || 'Jogador'; }
  function store(k, v) { MEM[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pnames() { return S.players.map(function (p) { return p.bot ? p.name + ' 🤖' : p.gone ? p.name + ' (caiu)' : p.afk ? p.name + ' (bot)' : p.name; }); }

  /* ---------- janela flutuante ---------- */
  var wrapEl = root.querySelector('.wrap'), topEl = root.querySelector('.top'), mainEl = root.querySelector('.main'), sideEl = root.querySelector('.side');
  function place() {
    if (FULL && !MINI) { GEO.x = 0; GEO.y = 0; GEO.w = innerWidth; GEO.h = innerHeight; }
    var w = MINI ? 290 : Math.max(340, Math.min(GEO.w, innerWidth));
    var h = MINI ? 42 : Math.max(300, Math.min(GEO.h, innerHeight));
    GEO.x = Math.max(0, Math.min(GEO.x, innerWidth - Math.min(w, innerWidth)));
    GEO.y = Math.max(0, Math.min(GEO.y, innerHeight - h));
    hostEl.style.left = GEO.x + 'px'; hostEl.style.top = GEO.y + 'px';
    hostEl.style.width = w + 'px'; hostEl.style.height = h + 'px';
    wrapEl.classList.toggle('mini', MINI);
    var mn = root.querySelector('.mn'); mn.textContent = MINI ? '▢' : '–'; mn.title = MINI ? 'Restaurar' : 'Minimizar';
  }
  function saveGeo() { store('dominoBR.geo', JSON.stringify(GEO)); }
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
    GEO.w = Math.max(340, Math.min(g.w + dx, innerWidth - GEO.x)); GEO.h = Math.max(300, Math.min(g.h + dy, innerHeight - GEO.y));
  });
  topEl.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) { MINI = !MINI; place(); } });
  window.addEventListener('resize', place);
  var CW = 0;
  function sizeVars() {
    /* usa o tamanho externo e desconta sempre a barra de rolagem: assim ela aparecer/sumir não muda o tamanho das cartas (evita tremer) */
    var w = mainEl.offsetWidth - 18, h = mainEl.offsetHeight - 18;
    var cw = Math.max(34, Math.min(84, Math.floor((w - 28 - 36) / 7)));
    mainEl.style.setProperty('--bs', Math.max(200, Math.min(w - 28, h - 140)) + 'px');
    mainEl.style.setProperty('--cw', cw + 'px');
    if (cw !== CW) { CW = cw; if (S.game === 'paciencia') render(); }
  }
  if (window.ResizeObserver) new ResizeObserver(sizeVars).observe(mainEl);

  /* =====================================================================
     SONS (sintetizados com Web Audio, sem arquivos) e ANIMAÇÕES
     ===================================================================== */
  var AC = null, NB = null, MUTE = false;
  try { MUTE = lsGet('dominoBR.mute') === '1'; } catch (e) {}
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') try { AC.resume(); } catch (e) {}
    return AC;
  }
  function noiseBuf(a) {
    if (!NB) { NB = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate); var d = NB.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return NB;
  }
  function env(a, g, t, vol, att, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  /* batida: ruído filtrado + corpo grave (madeira, cerâmica, mesa) */
  function knock(dt, freq, dur, vol, q, body) {
    var a = ac(); if (!a || MUTE) return;
    var t = a.currentTime + (dt || 0) + 0.01;
    var src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = noiseBuf(a); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q || 3;
    env(a, g, t, vol, 0.002, dur);
    src.connect(bp); bp.connect(g); g.connect(a.destination); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.05);
    if (body) {
      var o = a.createOscillator(), g2 = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(body, t); o.frequency.exponentialRampToValueAtTime(body * 0.7, t + dur);
      env(a, g2, t, vol * 0.7, 0.002, dur * 0.9);
      o.connect(g2); g2.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  /* deslizar de carta: ruído com filtro varrendo */
  function swish(dt, dur, vol, f1, f2) {
    var a = ac(); if (!a || MUTE) return;
    var t = a.currentTime + (dt || 0) + 0.01;
    var src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = noiseBuf(a); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(a, g, t, vol, dur * 0.25, dur);
    src.connect(bp); bp.connect(g); g.connect(a.destination); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.05);
  }
  function tone(dt, f, dur, vol, type, f2) {
    var a = ac(); if (!a || MUTE) return;
    var t = a.currentTime + (dt || 0) + 0.01, o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(a, g, t, vol, 0.01, dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  var SFX = {
    wood: function (dt) { knock(dt, 1100, 0.09, 0.7, 2.5, 190); knock((dt || 0) + 0.004, 2600, 0.03, 0.25, 6); },
    woodCap: function (dt) { SFX.wood(dt); knock((dt || 0) + 0.09, 1500, 0.07, 0.55, 3, 240); },
    tile: function (dt) { knock(dt, 2800, 0.05, 0.8, 5, 420); knock((dt || 0) + 0.035, 3600, 0.03, 0.35, 7); },
    clatter: function () { for (var i = 0; i < 7; i++) knock(i * 0.05 + Math.random() * 0.03, 2400 + Math.random() * 1500, 0.04, 0.35, 5, 380); },
    card: function (dt) { swish(dt, 0.12, 0.8, 3500, 1400); knock((dt || 0) + 0.1, 3200, 0.025, 0.25, 6); },
    draw: function (dt) { swish(dt, 0.16, 0.6, 1200, 3200); },
    shuffle: function () { for (var i = 0; i < 6; i++) swish(i * 0.07, 0.09, 0.3, 4000, 1800); },
    flip: function () { swish(0, 0.07, 0.4, 2500, 4500); },
    ping: function () { tone(0, 1175, 0.18, 0.07, 'sine'); tone(0.09, 1568, 0.22, 0.06, 'sine'); },
    check: function () { tone(0.08, 880, 0.12, 0.09, 'triangle'); tone(0.2, 880, 0.18, 0.08, 'triangle'); },
    uno: function () { tone(0, 660, 0.12, 0.12, 'square'); tone(0.12, 990, 0.2, 0.12, 'square'); },
    penalty: function (dt) { tone((dt || 0) + 0.05, 300, 0.35, 0.12, 'sawtooth', 120); },
    attack: function (dt) { tone((dt || 0) + 0.08, 520, 0.25, 0.08, 'triangle', 260); },
    reverse: function (dt) { dt = dt || 0; tone(dt + 0.06, 500, 0.1, 0.07, 'triangle', 800); tone(dt + 0.16, 800, 0.1, 0.07, 'triangle', 500); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(0.15 + i * 0.12, f, 0.35, 0.09, 'triangle'); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(0.15 + i * 0.15, f, 0.35, 0.08, 'triangle'); }); },
    draw2: function () { tone(0.15, 523, 0.3, 0.07, 'triangle'); tone(0.3, 523, 0.3, 0.07, 'triangle'); },
    nope: function () { tone(0.02, 233, 0.09, 0.07, 'triangle'); tone(0.12, 185, 0.14, 0.07, 'triangle'); }
  };
  function sfx(k, dt) { try { if (SFX[k]) SFX[k](dt); } catch (e) {} }

  var FX = null, FXSEQ = 0;
  function fx(k, x) { FX = { n: ++FXSEQ, k: k, x: x || {} }; }
  function toast(html, delay, dur) {
    setTimeout(function () {
      var el = document.createElement('div'); el.className = 'toast'; el.innerHTML = html;
      wrapEl.appendChild(el);
      var an = el.animate([{ opacity: 0, transform: 'translate(-50%,-14px) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: 0.1 },
        { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: 0.85 }, { opacity: 0, transform: 'translate(-50%,-8px)' }], { duration: dur || 2800, easing: 'ease-out', fill: 'both' });
      an.onfinish = function () { el.remove(); };
    }, delay || 0);
  }
  /* explosão de confete quando alguém vence */
  function confetti(big) {
    var cv = document.createElement('canvas'), dpr = window.devicePixelRatio || 1;
    var W = wrapEl.clientWidth, H = wrapEl.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;z-index:60';
    wrapEl.appendChild(cv);
    var ctx = cv.getContext('2d'), cols = ['#f2c14e', '#e2453c', '#2c7be0', '#2b9d57', '#ef7a1a', '#a35bd6', '#ffffff', '#ff7eb6'], ps = [], N = big ? 240 : 130;
    for (var i = 0; i < N; i++) {
      var burst = i % 3, ox = burst === 0 ? W / 2 : burst === 1 ? W * 0.15 : W * 0.85, oy = burst === 0 ? H * 0.42 : H * 0.95;
      var ang = burst === 0 ? Math.random() * Math.PI * 2 : (burst === 1 ? -Math.PI / 2 + Math.random() * 0.9 : -Math.PI / 2 - Math.random() * 0.9);
      var sp = (burst === 0 ? 4 + Math.random() * 9 : 9 + Math.random() * 9) * (big ? 1.1 : 0.9);
      ps.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.4,
        w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, c: cols[i % cols.length], circle: Math.random() < 0.25, wob: Math.random() * 6.3, d: Math.random() * 400 });
    }
    var t0 = performance.now(), LIFE = 3600;
    (function frame(now) {
      var t = now - t0; if (t > LIFE || !cv.isConnected) { cv.remove(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var fade = t > LIFE - 900 ? (LIFE - t) / 900 : 1;
      ps.forEach(function (p) {
        if (t < p.d * (p.y > H * 0.9 ? 1 : 0)) return;
        p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx + Math.sin(p.wob += 0.08) * 0.6; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.circle) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); }
        else { ctx.scale(1, Math.cos(p.wob)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        ctx.restore();
      });
      requestAnimationFrame(frame);
    })(t0);
  }
  function overSound(v) {
    var o = v.over; if (!o) return;
    if (o.winner == null) sfx('draw2');
    else if (v.local || o.winner === v.you) sfx('win'); else sfx('lose');
    if (o.winner != null) setTimeout(function () { confetti(v.local || o.winner === v.you); }, v.game === 'uno' || v.game === 'domino' ? 900 : 150);
  }
  /* chamado quando chega um estado novo (anfitrião e convidados) */
  function handleFx(v, prev) {
    var f = v.fx;
    if (!f || f.n <= (S.lastFx || 0)) return;
    S.lastFx = f.n;
    var x = f.x || {}, g = v.game;
    if (f.k === 'start') sfx(g === 'uno' || g === 'domino' || g === 'sinuca' ? (g === 'uno' ? 'shuffle' : 'clatter') : 'wood');
    else if (g === 'xadrez' && f.k === 'move') {
      sfx(x.cap ? 'woodCap' : 'wood', 0.32);
      if (x.rook) sfx('wood', 0.45);
      if (v.check && !v.over) sfx('check', 0.3);
    } else if (g === 'damas' && f.k === 'move') {
      var steps = x.path.length - 1, per = 0.26;
      sfx('wood', per * steps - 0.12);
      (x.caps || []).forEach(function (c, i) { knock(per * (i + 1) - 0.12 + 0.05, 1500, 0.06, 0.45, 3, 240); });
    } else if (g === 'domino') {
      if (f.k === 'draw') sfx('draw'); else if (f.k === 'play') { swish(0.05, 0.5, 0.25, 1500, 700); sfx('tile', 0.72); }
      if (x.passed && x.passed.length) {
        var dl = f.k === 'play' ? 1000 : 600;
        x.passed.forEach(function (pi, k) {
          var who = pi === v.you ? 'Você' : esc(v.names[pi]);
          toast('🚫 <b>' + who + '</b> ' + (pi === v.you ? 'não tem pedra e passou a vez' : 'não tem pedra e passou a vez'), dl + k * 1300, 2600);
          tone((dl + k * 1300) / 1000, 330, 0.16, 0.08, 'triangle', 220);
        });
      }
    }
    else if (g === 'uno') {
      if (f.k === 'play') {
        swish(0.05, 0.5, 0.45, 2600, 900); knock(0.66, 2800, 0.04, 0.5, 5, 420);
        if (x.v === 'D2' || x.v === 'W4' || x.v === 'S') sfx('attack', 0.7);
        if (x.v === 'R') sfx('reverse', 0.7);
        if (x.penalty) sfx('penalty', 0.7);
        if (x.swap) { swish(1.0, 0.35, 0.4, 1800, 3600); swish(1.5, 0.6, 0.35, 3000, 1200); swish(2.35, 0.35, 0.4, 3600, 1800); }
        if (x.victim != null) for (var q = 0; q < x.n; q++) swish(0.8 + q * 0.17, 0.25, 0.3, 1500, 3000);
      } else if (f.k === 'draw') sfx('draw');
      else if (f.k === 'uno') sfx('uno');
      else if (f.k === 'pass') swish(0, 0.08, 0.2, 2000, 1500);
    }
    if (g === 'bomba') { bmStartFx(f, v); S.anim = f; return; }
    if (g === 'stop') { stStartFx(f, v); S.anim = f; return; }
    if (g === 'desenho') { dwStartFx(f, v); S.anim = f; return; }
    if (g === 'poker') { pkStartFx(f, v); if (f.k === 'over' || v.over) overSound(v); S.anim = f; return; }
    if (g === 'naval') { nvStartFx(f, v); if (f.k === 'resign') overSound(v); if (v.over) rankRecord(v); S.anim = f; return; }
    if (g === 'barreira') { bqStartFx(f, v); if (f.k === 'start') sfx('wood'); if (f.k === 'resign') overSound(v); if (v.over) rankRecord(v); S.anim = f; return; }
    if (g === 'ludo') { lStartFx(f, v); if (f.k === 'start') sfx('clatter'); if (f.k === 'resign') overSound(v); S.anim = f; return; }
    if (g === 'sinuca') {
      if (f.k === 'shot') {
        var AB = x.start.map(function (b) { return { n: b[0], x: b[1], y: b[2], vx: 0, vy: 0, in: !!b[3] }; });
        qShoot(AB, x.a, x.p);
        S.qAnim = { B: AB, ev: { first: null, pk: [], rail: false, snd: [] } };
        knock(0, 900, 0.05, 0.3 + x.p * 0.5, 3, 160);
        if (v.over) rankRecord(v);
        S.anim = f; return;
      }
      if (f.k === 'start') S.qAnim = null;
    }
    if (g === 'xadrez' && f.k === 'offer') sfx('ping');
    if (g === 'xadrez' && f.k === 'decline') sfx('nope');
    if (v.over && f.k !== 'start') rankRecord(v);
    if (f.k === 'resign' || (v.over && f.k !== 'start')) overSound(v);
    else if (v.my && !v.local && !(prev && prev.my && prev.game === v.game) && f.k !== 'start') sfx('ping', 0.35);
    else if (v.my && !v.local && f.k === 'start') sfx('ping', 0.3);
    S.anim = f;
  }
  function runAnim() {
    var f = S.anim; S.anim = null;
    if (!f || !f.x || !document.body.animate || S.screen !== 'game') return;
    var x = f.x, g = S.game;
    function sqEl(s) { return mainEl.querySelector('[data-s="' + s + '"]'); }
    function slide(path, sel, dur) {
      var dest = sqEl(path[path.length - 1]); if (!dest) return;
      var pc = dest.querySelector(sel); if (!pc) return;
      var dr = dest.getBoundingClientRect();
      var frames = path.map(function (s) { var e = sqEl(s), r = e ? e.getBoundingClientRect() : dr; return { transform: 'translate(' + (r.left - dr.left) + 'px,' + (r.top - dr.top) + 'px)' }; });
      frames[frames.length - 1] = { transform: 'translate(0px,0px)' };
      pc.style.zIndex = 5;
      pc.animate(frames, { duration: dur, easing: 'ease-in-out' });
    }
    function ghost(s, cls, html, dur) {
      var el = sqEl(s); if (!el) return;
      var sp = document.createElement('span'); sp.className = cls; sp.innerHTML = html;
      sp.style.position = 'absolute'; sp.style.zIndex = 0; el.appendChild(sp);
      var an = sp.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: 'scale(.6)' }], { duration: dur });
      an.onfinish = function () { sp.remove(); };
    }
    if (g === 'xadrez' && f.k === 'move') {
      var d1 = 380;
      if (x.cap) ghost(x.cap.s, 'xp ' + x.cap.p[0], XG[x.cap.p[1]] + '︎', d1);
      slide([x.f, x.t], '.xp', d1);
      if (x.rook) slide(x.rook, '.xp', d1 + 80);
    } else if (g === 'damas' && f.k === 'move') {
      var d2 = 260 * (x.path.length - 1);
      (x.caps || []).forEach(function (c, i) { ghost(c.s, 'pc ' + c.p.toLowerCase(), c.p !== c.p.toLowerCase() ? '♛' : '', 260 * (i + 1) + 60); });
      slide(x.path, '.pc', d2);
    } else if (g === 'domino') domAnim(f);
    else if (g === 'uno') unoAnim(f);
  }

  /* =====================================================================
     DOMINÓ
     ===================================================================== */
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
  function sidesFor(board, t) {
    if (!board.length) return ['R'];
    var L = board[0][0], R = board[board.length - 1][1], s = [];
    if (t[0] === L || t[1] === L) s.push('L');
    if (t[0] === R || t[1] === R) s.push('R');
    return s;
  }
  function hasMove(board, hand) { return hand.some(function (t) { return sidesFor(board, t).length > 0; }); }
  function pips(hand) { return hand.reduce(function (n, t) { return n + t[0] + t[1]; }, 0); }

  function domNew(fresh) {
    var n = S.players.length, tiles = [], i, a, b;
    for (a = 0; a <= 6; a++) for (b = a; b <= 6; b++) tiles.push([a, b]);
    shuffle(tiles);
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
    G.passedNow = [];
    domSettle();
    fx('start', { passed: G.passedNow.slice() });
    broadcast();
  }
  function domSettle() {
    var n = S.players.length;
    while (!G.over) {
      var h = G.hands[G.turn];
      if (hasMove(G.board, h) || G.stock.length) return;
      G.passes++;
      G.log = S.players[G.turn].name + ' não tem pedra e passou a vez'; (G.passedNow = G.passedNow || []).push(G.turn);
      if (G.passes >= n) { domBlocked(); return; }
      G.turn = (G.turn + 1) % n;
    }
  }
  function domBlocked() {
    var sums = G.hands.map(pips), min = Math.min.apply(null, sums);
    var winners = []; sums.forEach(function (s, i) { if (s === min) winners.push(i); });
    if (winners.length > 1) { domFinish(null, 'empate', 0); return; }
    var w = winners[0];
    domFinish(w, 'trancou', sums.reduce(function (t, s, i) { return i === w ? t : t + s; }, 0));
  }
  function domFinish(w, how, pts) {
    if (w != null) { G.scores[w] += pts; G.lastWinner = w; }
    G.over = { winner: w, how: how, pts: pts, hands: G.hands.map(function (h) { return h.slice(); }) };
  }
  function domAct(i, d) {
    if (!G || G.over || G.turn !== i) return;
    G.passedNow = [];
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
      if (!h.length) domFinish(i, 'bateu', G.hands.reduce(function (s, hh, x) { return x === i ? s : s + pips(hh); }, 0));
      else { G.turn = (G.turn + 1) % S.players.length; domSettle(); }
      fx('play', { side: G.board.length === 1 ? 'R' : side, who: i, passed: G.passedNow.slice() });
      broadcast();
    } else if (d.t === 'draw') {
      if (hasMove(G.board, h) || !G.stock.length) return;
      h.push(G.stock.pop());
      G.log = name + ' comprou uma pedra';
      domSettle();
      fx('draw', { who: i, passed: G.passedNow.slice() });
      broadcast();
    }
  }
  function domView(i) {
    return { t: 'state', game: 'domino', you: i, my: !G.over && G.turn === i, names: pnames(),
      counts: G.hands.map(function (h) { return h.length; }), scores: G.scores, board: G.board,
      hand: G.hands[i], turn: G.turn, stock: G.stock.length, log: G.log, over: G.over, fx: FX };
  }
  var DACT = { play: 'jogou', draw: 'comprou' };
  function domH() {
    var v = S.view, my = v.my, b = v.board, n = v.names.length;
    var h = '<div class="utable dtable"><div class="felt dfelt"></div>';
    v.names.forEach(function (nm, i) {
      var j = (i - v.you + n) % n, ang = (90 + j * 360 / n) * Math.PI / 180;
      var x = 50 + 40 * Math.cos(ang), y = 50 + 43 * Math.sin(ang), cnt = v.counts[i], mini = '';
      for (var k = 0; k < Math.min(cnt, 7); k++) mini += '<i class="dmb"></i>';
      var act = v.fx && v.fx.x && v.fx.x.passed && v.fx.x.passed.indexOf(i) >= 0 ? '<span class="sact spass">passou</span>'
        : v.fx && v.fx.x && v.fx.x.who === i && DACT[v.fx.k] ? '<span class="sact">' + DACT[v.fx.k] + '</span>' : '';
      h += '<div class="seat' + (i === v.turn && !v.over ? ' on' : '') + (i === v.you ? ' me' : '') + (y < 20 ? ' stop' : '') + '" data-i="' + i + '" style="left:' + x + '%;top:' + y + '%">' + act +
        '<b>' + (i === v.you ? 'Você' : esc(nm)) + '</b>' + (i === v.you ? '' : '<span class="dfan">' + mini + '</span>') +
        '<small>' + cnt + (cnt === 1 ? ' pedra' : ' pedras') + ' · ' + v.scores[i] + ' pts</small></div>';
    });
    var ts = b.length > 20 ? 14 : b.length > 12 ? 16 : 19;
    h += '<div class="dboard">' + (b.length ? b.map(function (t) { return tile(t[0], t[1], t[0] === t[1], ts); }).join('')
      : '<span class="mut">Mesa vazia — ' + (my ? 'jogue qualquer pedra' : 'aguardando a primeira pedra') + '</span>') + '</div>';
    if (v.stock) h += '<div class="dstock" title="Monte">' + tile(0, 0, true, 9).replace('fill="#fbf8f0"', 'fill="#2a2a2a"') + '<span>' + v.stock + '</span></div>';
    h += '</div>';
    h += '<div class="st">' + esc(v.log) + ' · ' + (my ? '<b>Sua vez!</b>' : v.over ? 'Fim da rodada' : 'Vez de ' + esc(v.names[v.turn])) +
      (b.length ? ' · Pontas: ' + b[0][0] + ' e ' + b[b.length - 1][1] : '') + '</div>';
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
      h += '<div class="ov late"><div class="card"><h2>' + title + '</h2>' +
        o.hands.map(function (hh, i) {
          return '<div class="mut">' + esc(v.names[i]) + ' — ' + v.scores[i] + ' pts no placar</div><div class="rev">' +
            (hh.length ? hh.map(function (t) { return tile(t[0], t[1], false, 16); }).join('') : '<span class="mut">sem pedras</span>') + '</div>';
        }).join('') + nextBtn('Próxima rodada') + '</div></div>';
    }
    return h;
  }
  function domAnim(f) {
    var x = f.x || {}, tbl = mainEl.querySelector('.dtable'); if (!tbl || !S.view) return;
    var you = S.view.you;
    function seat(i) { return i === you ? (mainEl.querySelector('.hand') || tbl.querySelector('.seat.me')) : tbl.querySelector('.seat[data-i="' + i + '"]'); }
    function mid(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    if (f.k === 'play') {
      var bd = tbl.querySelector('.dboard'), t = bd && (x.side === 'L' ? bd.firstElementChild : bd.lastElementChild), from = seat(x.who);
      if (!t || !from) return;
      var a = mid(from), b = mid(t), dx = a.x - b.x, dy = a.y - b.y;
      t.style.position = 'relative'; t.style.zIndex = 9;
      t.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx > 0 ? 160 : -160) + 'deg) scale(1.6)', opacity: 0.4, offset: 0 },
        { transform: 'translate(' + dx * 0.15 + 'px,' + (dy * 0.15 - 24) + 'px) rotate(0deg) scale(1.35)', opacity: 1, offset: 0.75 },
        { transform: 'scale(.94)', offset: 0.9 },
        { transform: 'none', offset: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.3,.7,.4,1)' });
    } else if (f.k === 'draw') {
      var st = tbl.querySelector('.dstock'), to = seat(x.who); if (!st || !to) return;
      var tr = tbl.getBoundingClientRect(), a2 = mid(st), b2 = mid(to);
      var w = document.createElement('div'); w.className = 'dfly'; w.innerHTML = tile(0, 0, true, 16).replace('fill="#fbf8f0"', 'fill="#2a2a2a"');
      w.style.left = (a2.x - tr.left) + 'px'; w.style.top = (a2.y - tr.top) + 'px'; tbl.appendChild(w);
      var an = w.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + (b2.x - a2.x) + 'px),calc(-50% + ' + (b2.y - a2.y) + 'px)) rotate(200deg) scale(.6)', opacity: 0.2 }],
        { duration: 750, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' });
      an.onfinish = function () { w.remove(); };
    }
  }
  function nextBtn(label) {
    return S.isHost ? '<button data-a="next" class="pri">' + label + '</button>' : '<p class="mut">Aguardando o anfitrião…</p>';
  }

  /* =====================================================================
     DAMAS (regras brasileiras: captura obrigatória, lei da maioria,
     peão captura para trás, dama voadora)
     ===================================================================== */
  var DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  function inb(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function own(p, col) { return !!p && p.toLowerCase() === col; }
  function dmInit() {
    var b = [];
    for (var i = 0; i < 64; i++) { var r = i >> 3, c = i & 7; b.push((r + c) % 2 === 1 ? (r < 3 ? 'b' : r > 4 ? 'w' : '') : ''); }
    return b;
  }
  function dmDfs(b, s, king, col, path, caps, out) {
    var r = s >> 3, c = s & 7, found = false;
    DIRS.forEach(function (d) {
      var rr = r + d[0], cc = c + d[1];
      if (king) while (inb(rr, cc) && !b[rr * 8 + cc]) { rr += d[0]; cc += d[1]; }
      if (!inb(rr, cc)) return;
      var m = rr * 8 + cc, q = b[m];
      if (!q || own(q, col) || caps.indexOf(m) >= 0) return;
      var lr = rr + d[0], lc = cc + d[1];
      while (inb(lr, lc) && !b[lr * 8 + lc]) {
        found = true;
        var l = lr * 8 + lc;
        dmDfs(b, l, king, col, path.concat(l), caps.concat(m), out);
        if (!king) break;
        lr += d[0]; lc += d[1];
      }
    });
    if (!found && caps.length) out.push({ path: path, caps: caps });
  }
  function dmMoves(b, col) {
    var caps = [], simple = [], best = 0, fw = col === 'w' ? -1 : 1;
    for (var s = 0; s < 64; s++) {
      var p = b[s]; if (!own(p, col)) continue;
      var king = p !== p.toLowerCase(), bb = b.slice(); bb[s] = '';
      dmDfs(bb, s, king, col, [s], [], caps);
      var r = s >> 3, c = s & 7;
      DIRS.forEach(function (d) {
        if (!king && d[0] !== fw) return;
        var rr = r + d[0], cc = c + d[1];
        while (inb(rr, cc) && !b[rr * 8 + cc]) { simple.push({ path: [s, rr * 8 + cc], caps: [] }); if (!king) break; rr += d[0]; cc += d[1]; }
      });
    }
    caps.forEach(function (m) { best = Math.max(best, m.caps.length); });
    return best ? caps.filter(function (m) { return m.caps.length === best; }) : simple;
  }
  function dmApply(b, m) {
    var p = b[m.path[0]]; b[m.path[0]] = '';
    m.caps.forEach(function (x) { b[x] = ''; });
    var e = m.path[m.path.length - 1], r = e >> 3;
    if (p === 'w' && r === 0) p = 'W';
    if (p === 'b' && r === 7) p = 'B';
    b[e] = p;
  }
  function dmTurnIdx() { return D.turn === 'w' ? D.white : 1 - D.white; }
  function dmNew() {
    var wi = D ? 1 - D.white : 0;
    D = { b: dmInit(), white: wi, turn: 'w', last: null, over: null, quiet: 0, log: 'Brancas começam' };
    fx('start');
    broadcast();
  }
  function dmAct(i, d) {
    if (!D) return;
    var nm = pnames();
    if (d.t === 'resign' && !D.over) {
      var loser = S.local ? dmTurnIdx() : i;
      D.over = { winner: 1 - loser, why: 'desistiu' }; D.log = nm[loser] + ' desistiu';
      fx('resign'); broadcast(); return;
    }
    if (d.t !== 'move' || D.over || dmTurnIdx() !== i) return;
    var key = JSON.stringify(d.path), m = null;
    dmMoves(D.b, D.turn).forEach(function (x) { if (!m && JSON.stringify(x.path) === key) m = x; });
    if (!m) return;
    var piece = D.b[m.path[0]], capd = m.caps.map(function (c) { return { s: c, p: D.b[c] }; });
    dmApply(D.b, m);
    fx('move', { path: m.path, caps: capd });
    D.quiet = (m.caps.length || piece === piece.toLowerCase()) ? 0 : D.quiet + 1;
    D.last = m.path;
    D.log = nm[i] + (m.caps.length ? ' capturou ' + m.caps.length + (m.caps.length > 1 ? ' peças' : ' peça') : ' moveu');
    D.turn = D.turn === 'w' ? 'b' : 'w';
    if (!dmMoves(D.b, D.turn).length) D.over = { winner: i, why: 'fim' };
    else if (D.quiet >= 40) D.over = { winner: null, why: 'empate' };
    broadcast();
  }
  function dmView(i) {
    var ti = dmTurnIdx(), my = !D.over && ti === i;
    return { t: 'state', game: 'damas', you: i, my: my, names: pnames(), white: D.white, b: D.b, turn: D.turn,
      moves: my ? dmMoves(D.b, D.turn) : [], last: D.last, over: D.over, log: D.log, local: S.local, fx: FX,
      bots: S.players.map(function (p) { return !!p.bot; }), lv: S.level };
  }
  function dmH() {
    var v = S.view, flip = !v.local && v.you !== v.white, ti = v.turn === 'w' ? v.white : 1 - v.white;
    var starts = {}, targets = {}, capt = v.moves.length && v.moves[0].caps.length;
    v.moves.forEach(function (m) {
      starts[m.path[0]] = 1;
      if (m.path[0] === S.dsel) targets[m.path[m.path.length - 1]] = 1;
    });
    var last = {}; (v.last || []).forEach(function (s) { last[s] = 1; });
    var h = '<div class="pls">' + [0, 1].map(function (i) {
      var w = i === v.white;
      return '<div class="pl' + (i === ti && !v.over ? ' on' : '') + '"><span><span class="dot" style="background:' + (w ? '#f7f2e8' : '#2a2a2a') + '"></span>' +
        esc(v.names[i]) + (!v.local && i === v.you ? ' (você)' : '') + '</span><small>' + (w ? 'Brancas' : 'Pretas') + '</small></div>';
    }).join('') + '</div>' + rankBar(v);
    h += '<div class="db">';
    for (var R = 0; R < 8; R++) for (var C = 0; C < 8; C++) {
      var r = flip ? 7 - R : R, c = flip ? 7 - C : C, s = r * 8 + c, p = v.b[s], dark = (r + c) % 2 === 1;
      var cls = 'sq ' + (dark ? 'dk' : 'lt') + (last[s] ? ' lm' : '') + (starts[s] ? ' mv' : '') + (S.dsel === s ? ' sel' : '') + (targets[s] ? ' tg' : '');
      h += '<div class="' + cls + '"' + (dark ? ' data-a="sq" data-s="' + s + '"' : '') + '>' +
        (p ? '<span class="pc ' + p.toLowerCase() + '">' + (p !== p.toLowerCase() ? '♛' : '') + '</span>' : '') + '</div>';
    }
    h += '</div><div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>' + (v.local ? 'Vez de ' + esc(v.names[ti]) : 'Sua vez!') + '</b>' + (capt ? ' — captura obrigatória!' : '') : 'Vez de ' + esc(v.names[ti])) + '</div>';
    if (!v.over) h += '<button data-a="resign">Desistir</button>';
    else {
      var o = v.over, t = o.winner == null ? 'Empate! (20 lances seguidos só de damas, sem captura)'
        : esc(v.names[o.winner]) + ' venceu!' + (o.why === 'desistiu' ? ' (o adversário desistiu)' : '');
      h += '<div class="ov"><div class="card"><h2>' + t + '</h2>' + (rankLineV(v) ? '<p>🏆 ' + esc(rankLineV(v)) + '</p>' : '') + '<p class="mut">Na revanche as cores se invertem.</p>' + nextBtn('Revanche') + '</div></div>';
    }
    return h;
  }

  /* =====================================================================
     XADREZ (roque, en passant, promoção, xeque-mate, afogamento,
     50 lances, repetição tripla, material insuficiente)
     ===================================================================== */
  var XG = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  var XN = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C', P: '' };
  var KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var ROOKD = [[-1, 0], [1, 0], [0, -1], [0, 1]], BISD = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  function xInit() {
    var back = 'RNBQKBNR', b = [];
    for (var i = 0; i < 64; i++) { var r = i >> 3, c = i & 7; b.push(r === 0 ? 'b' + back[c] : r === 1 ? 'bP' : r === 6 ? 'wP' : r === 7 ? 'w' + back[c] : ''); }
    return b;
  }
  function xSq(s) { return 'abcdefgh'[s & 7] + (8 - (s >> 3)); }
  function xAtt(b, s, by) {
    var r = s >> 3, c = s & 7, i, rr, cc, pr = by === 'w' ? r + 1 : r - 1;
    for (i = -1; i <= 1; i += 2) { cc = c + i; if (inb(pr, cc) && b[pr * 8 + cc] === by + 'P') return true; }
    for (i = 0; i < 8; i++) { rr = r + KN[i][0]; cc = c + KN[i][1]; if (inb(rr, cc) && b[rr * 8 + cc] === by + 'N') return true; }
    for (i = 0; i < 8; i++) { rr = r + KG[i][0]; cc = c + KG[i][1]; if (inb(rr, cc) && b[rr * 8 + cc] === by + 'K') return true; }
    function ray(dirs, set) {
      for (var k = 0; k < 4; k++) {
        var d = dirs[k], y = r + d[0], x = c + d[1];
        while (inb(y, x)) { var q = b[y * 8 + x]; if (q) { if (q[0] === by && set.indexOf(q[1]) >= 0) return true; break; } y += d[0]; x += d[1]; }
      }
      return false;
    }
    return ray(ROOKD, 'RQ') || ray(BISD, 'BQ');
  }
  function xPseudo(st, col) {
    var b = st.b, out = [], opp = col === 'w' ? 'b' : 'w', fw = col === 'w' ? -1 : 1, start = col === 'w' ? 6 : 1, last = col === 'w' ? 0 : 7;
    function add(f, t) {
      if (b[f][1] === 'P' && (t >> 3) === last) ['Q', 'R', 'B', 'N'].forEach(function (p) { out.push({ f: f, t: t, pr: p }); });
      else out.push({ f: f, t: t });
    }
    for (var s = 0; s < 64; s++) {
      var p = b[s]; if (!p || p[0] !== col) continue;
      var r = s >> 3, c = s & 7, k = p[1];
      if (k === 'P') {
        var r1 = r + fw;
        if (!b[r1 * 8 + c]) { add(s, r1 * 8 + c); var r2 = r + 2 * fw; if (r === start && !b[r2 * 8 + c]) out.push({ f: s, t: r2 * 8 + c }); }
        [-1, 1].forEach(function (dc) {
          var cc = c + dc; if (!inb(r1, cc)) return;
          var t = r1 * 8 + cc;
          if (b[t] && b[t][0] === opp) add(s, t); else if (st.ep === t) out.push({ f: s, t: t, ep: 1 });
        });
      } else if (k === 'N' || k === 'K') {
        (k === 'N' ? KN : KG).forEach(function (d) {
          var rr = r + d[0], cc = c + d[1]; if (!inb(rr, cc)) return;
          var t = rr * 8 + cc; if (!b[t] || b[t][0] === opp) out.push({ f: s, t: t });
        });
      } else {
        (k === 'R' ? ROOKD : k === 'B' ? BISD : ROOKD.concat(BISD)).forEach(function (d) {
          var rr = r + d[0], cc = c + d[1];
          while (inb(rr, cc)) { var t = rr * 8 + cc; if (b[t]) { if (b[t][0] === opp) out.push({ f: s, t: t }); break; } out.push({ f: s, t: t }); rr += d[0]; cc += d[1]; }
        });
      }
    }
    var kr = col === 'w' ? 7 : 0, ks = kr * 8 + 4;
    if (b[ks] === col + 'K' && !xAtt(b, ks, opp)) {
      if (st.cs[col + 'K'] && b[ks + 3] === col + 'R' && !b[ks + 1] && !b[ks + 2] && !xAtt(b, ks + 1, opp) && !xAtt(b, ks + 2, opp)) out.push({ f: ks, t: ks + 2, cs: 'K' });
      if (st.cs[col + 'Q'] && b[ks - 4] === col + 'R' && !b[ks - 1] && !b[ks - 2] && !b[ks - 3] && !xAtt(b, ks - 1, opp) && !xAtt(b, ks - 2, opp)) out.push({ f: ks, t: ks - 2, cs: 'Q' });
    }
    return out;
  }
  function xApply(st, m) {
    var b = st.b.slice(), p = b[m.f], col = p[0], cap = b[m.t];
    b[m.t] = m.pr ? col + m.pr : p; b[m.f] = '';
    if (m.ep) { b[(m.f >> 3) * 8 + (m.t & 7)] = ''; cap = 'P'; }
    if (m.cs) { var rr = (m.f >> 3) * 8; if (m.cs === 'K') { b[rr + 5] = b[rr + 7]; b[rr + 7] = ''; } else { b[rr + 3] = b[rr]; b[rr] = ''; } }
    var cs = { wK: st.cs.wK, wQ: st.cs.wQ, bK: st.cs.bK, bQ: st.cs.bQ };
    if (p[1] === 'K') { cs[col + 'K'] = false; cs[col + 'Q'] = false; }
    [[63, 'wK'], [56, 'wQ'], [7, 'bK'], [0, 'bQ']].forEach(function (x) { if (m.f === x[0] || m.t === x[0]) cs[x[1]] = false; });
    return { b: b, cs: cs, ep: (p[1] === 'P' && Math.abs(m.t - m.f) === 16) ? (m.f + m.t) / 2 : null, cap: !!cap, pawn: p[1] === 'P' };
  }
  function xLegal(st, col) {
    var opp = col === 'w' ? 'b' : 'w';
    return xPseudo(st, col).filter(function (m) { var n = xApply(st, m); return !xAtt(n.b, n.b.indexOf(col + 'K'), opp); });
  }
  function xKey() { return X.b.join(',') + X.turn + JSON.stringify(X.cs) + X.ep; }
  function xNoMaterial(b) {
    var rest = b.filter(function (p) { return p && p[1] !== 'K'; });
    return !rest.length || (rest.length === 1 && (rest[0][1] === 'B' || rest[0][1] === 'N'));
  }
  function xTurnIdx() { return X.turn === 'w' ? X.white : 1 - X.white; }
  function xNew() {
    var wi = X ? 1 - X.white : 0;
    X = { b: xInit(), cs: { wK: true, wQ: true, bK: true, bQ: true }, ep: null, turn: 'w', white: wi, half: 0, reps: {},
      last: null, over: null, check: false, log: 'Brancas começam', offer: null, noOffer: null };
    X.reps[xKey()] = 1;
    fx('start');
    broadcast();
  }
  function xAct(i, d) {
    if (!X) return;
    var nm = pnames();
    if (d.t === 'resign' && !X.over) {
      var loser = S.local ? xTurnIdx() : i;
      X.over = { winner: 1 - loser, why: 'desistiu' }; X.log = nm[loser] + ' desistiu';
      fx('resign'); broadcast(); return;
    }
    if (d.t === 'offer' && !X.over) {
      var who = S.local ? xTurnIdx() : i;
      if (X.offer != null || X.noOffer === who) return;
      X.offer = who; X.log = nm[who] + ' propôs empate';
      fx('offer', { who: who }); broadcast(); return;
    }
    if (d.t === 'offerans' && !X.over && X.offer != null) {
      var resp = S.local ? 1 - X.offer : i;
      if (resp === X.offer) return;
      if (d.ok) { X.over = { winner: null, why: 'acordo entre os jogadores' }; X.log = nm[resp] + ' aceitou o empate'; fx('drawok', { who: resp }); }
      else { X.noOffer = X.offer; X.offer = null; X.log = nm[resp] + ' recusou o empate'; fx('decline', { who: resp }); }
      broadcast(); return;
    }
    if (d.t !== 'move' || X.over || xTurnIdx() !== i) return;
    var m = null, col = X.turn, opp = col === 'w' ? 'b' : 'w';
    xLegal(X, col).forEach(function (x) { if (!m && x.f === d.f && x.t === d.to && (!x.pr || x.pr === (d.pr || 'Q'))) m = x; });
    if (!m) return;
    X.offer = null; if (X.noOffer === i) X.noOffer = null;
    var piece = X.b[m.f][1], capS = m.ep ? (m.f >> 3) * 8 + (m.t & 7) : m.t, capP = X.b[capS], n = xApply(X, m);
    var rk = m.cs ? (m.cs === 'K' ? [m.f + 3, m.f + 1] : [m.f - 4, m.f - 1]) : null;
    fx('move', { f: m.f, t: m.t, cap: capP ? { s: capS, p: capP } : null, rook: rk });
    X.b = n.b; X.cs = n.cs; X.ep = n.ep; X.half = (n.cap || n.pawn) ? 0 : X.half + 1;
    X.last = [m.f, m.t]; X.turn = opp;
    var next = xLegal(X, opp);
    X.check = xAtt(X.b, X.b.indexOf(opp + 'K'), col);
    var san = m.cs ? (m.cs === 'K' ? 'O-O' : 'O-O-O') : XN[piece] + (n.cap ? (piece === 'P' ? xSq(m.f)[0] : '') + 'x' : '') + xSq(m.t) + (m.pr ? '=' + XN[m.pr] : '');
    san += X.check ? (next.length ? '+' : '#') : '';
    X.log = nm[i] + ' jogou ' + san;
    var key = xKey(); X.reps[key] = (X.reps[key] || 0) + 1;
    if (!next.length) X.over = X.check ? { winner: i, why: 'mate' } : { winner: null, why: 'afogamento' };
    else if (X.half >= 100) X.over = { winner: null, why: '50 lances sem captura nem movimento de peão' };
    else if (X.reps[key] >= 3) X.over = { winner: null, why: 'repetição tripla da posição' };
    else if (xNoMaterial(X.b)) X.over = { winner: null, why: 'material insuficiente' };
    broadcast();
  }
  function xView(i) {
    var ti = xTurnIdx(), my = !X.over && ti === i;
    return { t: 'state', game: 'xadrez', you: i, my: my, names: pnames(), white: X.white, b: X.b, turn: X.turn,
      moves: my ? xLegal(X, X.turn) : [], last: X.last, over: X.over, log: X.log, check: X.check, local: S.local, fx: FX,
      offer: X.offer, noOffer: X.noOffer, bots: S.players.map(function (p) { return !!p.bot; }), lv: S.level };
  }
  function xH() {
    var v = S.view, flip = !v.local && v.you !== v.white, ti = v.turn === 'w' ? v.white : 1 - v.white;
    var starts = {}, targets = {};
    v.moves.forEach(function (m) { starts[m.f] = 1; if (m.f === S.xsel) targets[m.t] = 1; });
    var last = {}; (v.last || []).forEach(function (s) { last[s] = 1; });
    var kchk = v.check ? v.b.indexOf(v.turn + 'K') : -1;
    var h = '<div class="pls">' + [0, 1].map(function (i) {
      var w = i === v.white;
      return '<div class="pl' + (i === ti && !v.over ? ' on' : '') + '"><span><span class="dot" style="background:' + (w ? '#f7f2e8' : '#2a2a2a') + '"></span>' +
        esc(v.names[i]) + (!v.local && i === v.you ? ' (você)' : '') + '</span><small>' + (w ? 'Brancas' : 'Pretas') + '</small></div>';
    }).join('') + '</div>' + rankBar(v) + '<div class="db">';
    for (var R = 0; R < 8; R++) for (var C = 0; C < 8; C++) {
      var r = flip ? 7 - R : R, c = flip ? 7 - C : C, s = r * 8 + c, p = v.b[s];
      var cls = 'sq ' + ((r + c) % 2 ? 'dk' : 'lt') + (last[s] ? ' lm' : '') + (starts[s] ? ' mv' : '') + (S.xsel === s ? ' xs' : '') + (targets[s] ? ' tg' : '') + (s === kchk ? ' ck' : '');
      h += '<div class="' + cls + '" data-a="xq" data-s="' + s + '">' +
        (C === 0 ? '<i class="lb lr">' + (8 - r) + '</i>' : '') + (R === 7 ? '<i class="lb lf">' + 'abcdefgh'[c] + '</i>' : '') +
        (p ? '<span class="xp ' + p[0] + '">' + XG[p[1]] + '︎</span>' : '') + '</div>';
    }
    h += '</div><div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>' + (v.local ? 'Vez de ' + esc(v.names[ti]) : 'Sua vez!') + '</b>' + (v.check ? ' — você está em xeque!' : '') : 'Vez de ' + esc(v.names[ti]) + (v.check ? ' (em xeque)' : '')) + '</div>' +
      (S.xmsg && v.my ? '<div class="err" style="text-align:center;max-width:var(--bs)">' + esc(S.xmsg) + '</div>' : '');
    if (!v.over) {
      var me = v.local ? ti : v.you;
      h += '<div class="row">';
      if (v.offer != null && (v.local || v.offer !== v.you)) h += '<div class="offer">🤝 <b>' + esc(v.names[v.offer]) + '</b> propõe empate.<button data-a="xdrawok" class="pri">Aceitar</button><button data-a="xdrawno">Recusar</button></div>';
      else if (v.offer != null) h += '<span class="mut">🤝 Empate proposto — aguardando resposta…</span>';
      else h += '<button data-a="xoffer"' + (v.noOffer === me ? ' disabled title="Faça um lance antes de propor de novo"' : '') + '>🤝 Propor empate</button>';
      h += '<button data-a="resign">Desistir</button></div>';
    }
    if (S.xpromo) {
      var mc = v.turn;
      h += '<div class="ov"><div class="card"><h2>Promover para</h2><div class="row">' + ['Q', 'R', 'B', 'N'].map(function (k) {
        return '<button data-a="xpr" data-p="' + k + '" class="xpb"><span class="xp ' + mc + '">' + XG[k] + '︎</span></button>';
      }).join('') + '</div><button data-a="xcancel">Cancelar</button></div></div>';
    }
    if (v.over) {
      var o = v.over, t = o.winner == null ? (o.why === 'acordo entre os jogadores' ? 'Empate combinado 🤝' : 'Empate — ' + o.why)
        : esc(v.names[o.winner]) + ' venceu' + (o.why === 'mate' ? ' por xeque-mate!' : ' — o adversário desistiu');
      h += '<div class="ov"><div class="card"><h2>' + t + '</h2>' + (rankLineV(v) ? '<p>🏆 ' + esc(rankLineV(v)) + '</p>' : '') + '<p class="mut">Na revanche as cores se invertem.</p>' + nextBtn('Revanche') + '</div></div>';
    }
    return h;
  }

  /* =====================================================================
     SINUCA (bola 8) — física 2D, mira assistida, barra de força
     ===================================================================== */
  var QW = 2000, QH = 1000, QR = 22, QRAIL = 70;
  var QPOCK = [[-6, -6, 48], [QW / 2, -20, 42], [QW + 6, -6, 48], [-6, QH + 6, 48], [QW / 2, QH + 20, 42], [QW + 6, QH + 6, 48]];
  var QCOL = ['#f8f8f2', '#f2c014', '#1e56c8', '#d23a2c', '#6a3aa8', '#ef7a1a', '#1d8a4c', '#8b2a2a', '#151515'];
  var Q = null;
  function qGrp(n) { return n === 8 || n === 0 ? null : n < 8 ? 'lisas' : 'listradas'; }
  function qColor(n) { return QCOL[n > 8 ? n - 8 : n]; }
  function qRack() {
    var b = [{ n: 0, x: QW * 0.25, y: QH / 2, vx: 0, vy: 0, in: false }];
    var pos = [], sx = QW * 0.73, d = QR * 2 + 0.6, nums = [], r, k;
    for (r = 0; r < 5; r++) for (k = 0; k <= r; k++) pos.push([sx + r * d * 0.866, QH / 2 + (k - r / 2) * d]);
    var sol = shuffle([1, 2, 3, 4, 5, 6, 7]), str = shuffle([9, 10, 11, 12, 13, 14, 15]);
    nums[4] = 8;
    if (Math.random() < 0.5) { nums[10] = sol.pop(); nums[14] = str.pop(); } else { nums[10] = str.pop(); nums[14] = sol.pop(); }
    var rest = shuffle(sol.concat(str));
    for (var i = 0; i < 15; i++) if (nums[i] == null) nums[i] = rest.pop();
    pos.forEach(function (p, i) { b.push({ n: nums[i], x: p[0], y: p[1], vx: 0, vy: 0, in: false }); });
    return b;
  }
  function qClone(b) { return { n: b.n, x: b.x, y: b.y, vx: b.vx || 0, vy: b.vy || 0, in: !!b.in }; }
  function qRail(b, ax, ev) {
    if (ax === 'x') b.vx = -b.vx * 0.88; else b.vy = -b.vy * 0.88;
    if (ev.first != null) ev.rail = true;
    if (ev.snd) ev.snd.push(['rail', Math.abs(ax === 'x' ? b.vx : b.vy)]);
  }
  /* um passo da física (1/120 s), com subpassos para não atravessar bolas */
  function qStep(B, ev) {
    var max = 0, i, j, b;
    for (i = 0; i < B.length; i++) { b = B[i]; if (!b.in) max = Math.max(max, Math.abs(b.vx), Math.abs(b.vy)); }
    if (max < 0.01) return false;
    var n = Math.max(1, Math.ceil(max / (QR * 0.4)));
    for (var s = 0; s < n; s++) {
      for (i = 0; i < B.length; i++) { b = B[i]; if (!b.in) { b.x += b.vx / n; b.y += b.vy / n; } }
      for (i = 0; i < B.length; i++) {
        var a = B[i]; if (a.in) continue;
        for (j = i + 1; j < B.length; j++) {
          var c = B[j]; if (c.in) continue;
          var dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 < 4 * QR * QR && d2 > 1e-9) {
            var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * QR - d) / 2;
            a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
            var rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
            if (rel > 0) {
              var imp = rel * 0.99;
              a.vx -= imp * nx; a.vy -= imp * ny; c.vx += imp * nx; c.vy += imp * ny;
              if (ev.first == null && (a.n === 0 || c.n === 0)) ev.first = a.n === 0 ? c.n : a.n;
              if (ev.snd) ev.snd.push(['ball', rel]);
            }
          }
        }
      }
      for (i = 0; i < B.length; i++) {
        b = B[i]; if (b.in) continue;
        var cornerY = b.y < 48 || b.y > QH - 48, nearX = b.x < 48 || b.x > QW - 48 || Math.abs(b.x - QW / 2) < 46;
        if (!cornerY) {
          if (b.x < QR) { b.x = QR; if (b.vx < 0) qRail(b, 'x', ev); }
          else if (b.x > QW - QR) { b.x = QW - QR; if (b.vx > 0) qRail(b, 'x', ev); }
        }
        if (!nearX) {
          if (b.y < QR) { b.y = QR; if (b.vy < 0) qRail(b, 'y', ev); }
          else if (b.y > QH - QR) { b.y = QH - QR; if (b.vy > 0) qRail(b, 'y', ev); }
        }
        for (var k = 0; k < 6; k++) {
          var P = QPOCK[k], px = b.x - P[0], py = b.y - P[1];
          if (px * px + py * py < P[2] * P[2]) { b.in = true; b.vx = b.vy = 0; ev.pk.push(b.n); if (ev.snd) ev.snd.push(['pocket', 1]); break; }
        }
        if (!b.in && (b.x < -40 || b.x > QW + 40 || b.y < -40 || b.y > QH + 40)) { b.in = true; b.vx = b.vy = 0; ev.pk.push(b.n); }
      }
    }
    for (i = 0; i < B.length; i++) {
      b = B[i]; if (b.in) continue;
      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (sp < 0.04) { b.vx = b.vy = 0; continue; }
      var ns = Math.max(0, sp * 0.994 - 0.003); b.vx *= ns / sp; b.vy *= ns / sp;
    }
    return true;
  }
  function qShoot(B, a, p) { var sp = 4 + p * 54; B[0].vx = Math.cos(a) * sp; B[0].vy = Math.sin(a) * sp; }
  function qSim(B0, a, p) {
    var B = B0.map(qClone), ev = { first: null, pk: [], rail: false }, st = 0;
    qShoot(B, a, p);
    while (qStep(B, ev) && st < 9000) st++;
    return { B: B, ev: ev, steps: st };
  }
  function qLeft(B, g) { return B.filter(function (b) { return !b.in && qGrp(b.n) === g; }).length; }
  function qValidCue(B, x, y, kitchen) {
    if (!(x >= QR && x <= QW - QR && y >= QR && y <= QH - QR)) return false;
    if (kitchen && x > QW * 0.25) return false;
    return B.every(function (b) { return b.n === 0 || b.in || (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) >= (2 * QR + 1) * (2 * QR + 1); });
  }
  function qSpot(B, b, x, y, dir) {
    for (var k = 0; k < 40; k++) {
      var xx = x + dir * k * (2 * QR + 2);
      if (qValidCue(B.filter(function (o) { return o !== b; }), xx, y, false)) { b.x = xx; b.y = y; b.in = false; b.vx = b.vy = 0; return; }
    }
  }
  function qTurnIdx() { return Q.turn; }
  function qNew() {
    var br = Q ? 1 - Q.breaker : 0;
    Q = { balls: qRack(), turn: br, breaker: br, groups: [null, null], open: true, bih: true, kitchen: true, broke: false, guide: S.qGuide !== false,
      over: null, steps: 0, log: S.players[br].name + ' abre o jogo' };
    fx('start');
    broadcast();
  }
  function qRules(t, before, r) {
    var op = 1 - t, nm = pnames(), ev = r.ev, B = r.B, isBreak = !Q.broke, g = Q.groups[t];
    var pk = ev.pk.filter(function (n) { return n !== 0; }), cueIn = ev.pk.indexOf(0) >= 0;
    var foul = false, why = '';
    Q.broke = true;
    if (cueIn) { foul = true; why = 'a branca caiu'; }
    else if (ev.first == null) { foul = true; why = 'a branca não tocou em nenhuma bola'; }
    else if (!isBreak) {
      if (g) {
        var target = qLeft(before, g) > 0 ? qGrp(ev.first) === g : ev.first === 8;
        if (!target) { foul = true; why = 'tocou primeiro na bola errada'; }
      } else if (ev.first === 8) { foul = true; why = 'tocou primeiro na bola 8'; }
      if (!foul && !pk.length && !ev.rail) { foul = true; why = 'nenhuma bola foi à tabela depois do toque'; }
    }
    B.forEach(function (b) { b.vx = b.vy = 0; });
    if (pk.indexOf(8) >= 0) {
      if (isBreak) { var e8 = B.filter(function (b) { return b.n === 8; })[0]; qSpot(B, e8, QW * 0.73, QH / 2, 1); pk = pk.filter(function (n) { return n !== 8; }); }
      else {
        var cleared = g && qLeft(before, g) === 0;
        Q.balls = B;
        if (cleared && !foul) { Q.over = { winner: t, why: 'encaçapou a bola 8' }; Q.log = nm[t] + ' encaçapou a 8!'; }
        else { Q.over = { winner: op, why: foul ? 'a bola 8 caiu com falta' : 'a bola 8 caiu antes da hora' }; Q.log = nm[t] + ' derrubou a 8 antes da hora'; }
        return;
      }
    }
    if (!foul && Q.open && !isBreak) {
      var fp = pk.filter(function (n) { return n !== 8; })[0];
      if (fp) { var gg = qGrp(fp); Q.groups[t] = gg; Q.groups[op] = gg === 'lisas' ? 'listradas' : 'lisas'; Q.open = false; }
    }
    g = Q.groups[t];
    var mine = pk.filter(function (n) { return n !== 8 && (!g || qGrp(n) === g); }).length;
    var cue = B[0];
    if (cueIn) qSpot(B, cue, QW * 0.25, QH / 2, -1);
    Q.balls = B; Q.kitchen = false;
    var what = pk.length ? 'encaçapou ' + pk.join(', ') : 'não encaçapou';
    if (foul) {
      Q.turn = op; Q.bih = true;
      Q.log = 'Falta de ' + nm[t] + ': ' + why + '. Bola na mão para ' + nm[op] + '.';
    } else if (mine > 0) {
      Q.bih = false;
      Q.log = nm[t] + ' ' + what + ' e continua';
    } else {
      Q.turn = op; Q.bih = false;
      Q.log = nm[t] + ' ' + what + '. Vez de ' + nm[op] + '.';
    }
  }
  function qAct(i, d) {
    if (!Q) return;
    var nm = pnames();
    if (d.t === 'resign' && !Q.over) {
      var loser = S.local ? Q.turn : i;
      Q.over = { winner: 1 - loser, why: 'desistiu' }; Q.log = nm[loser] + ' desistiu';
      fx('resign'); broadcast(); return;
    }
    if (d.t === 'qaim') { if (!Q.over && Q.turn === i) qRelayAim(i, d); return; }
    if (d.t !== 'shot' || Q.over || Q.turn !== i) return;
    var a = +d.a, p = Math.max(0, Math.min(1, +d.p));
    if (!isFinite(a) || !(p > 0)) return;
    var B = Q.balls.map(qClone), cue = B[0];
    if (Q.bih && d.cue && qValidCue(B, +d.cue.x, +d.cue.y, Q.kitchen)) { cue.x = +d.cue.x; cue.y = +d.cue.y; cue.in = false; }
    if (cue.in) qSpot(B, cue, QW * 0.25, QH / 2, -1);
    var r = qSim(B, a, p);
    Q.steps = r.steps;
    fx('shot', { start: B.map(function (b) { return [b.n, b.x, b.y, b.in ? 1 : 0]; }), a: a, p: p, who: i });
    qRules(i, B, r);
    broadcast();
  }
  function qRelayAim(i, d) {
    var m = { t: 'qaim', a: +d.a, p: +d.p || 0, cx: +d.cx, cy: +d.cy, bih: d.bih ? 1 : 0, pl: d.pl ? 1 : 0 };
    S.players.forEach(function (pl, j) { if (j !== i && pl.conn) try { pl.conn.send(m); } catch (e) {} });
    if (i !== 0) { S.qRemote = m; }
  }
  function qView(i) {
    var my = !Q.over && Q.turn === i;
    return { t: 'state', game: 'sinuca', you: i, my: my, names: pnames(), balls: Q.balls.map(function (b) { return [b.n, b.x, b.y, b.in ? 1 : 0]; }),
      guide: Q.guide !== false, turn: Q.turn, groups: Q.groups, open: Q.open, bih: Q.bih, kitchen: Q.kitchen, over: Q.over, log: Q.log, local: S.local, fx: FX,
      bots: S.players.map(function (p) { return !!p.bot; }), lv: S.level };
  }

  /* ---------- desenho ---------- */
  function qRR(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  /* bola em 3D: cada bola tem uma orientação (matriz 3x3) que gira conforme ela rola */
  var QORI = {}, QBC = {}, QLIGHT = (function () { var l = [-0.45, -0.55, 0.7], m = Math.sqrt(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]); return [l[0] / m, l[1] / m, l[2] / m]; })();
  var QH3 = (function () { var h = [QLIGHT[0], QLIGHT[1], QLIGHT[2] + 1], m = Math.sqrt(h[0] * h[0] + h[1] * h[1] + h[2] * h[2]); return [h[0] / m, h[1] / m, h[2] / m]; })();
  function qRGB(n) { var c = n === 0 ? '#f8f8f2' : qColor(n); return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function qRotMul(M, ax, ay, ang) {
    var c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    var R = [t * ax * ax + c, t * ax * ay, s * ay, t * ax * ay, t * ay * ay + c, -s * ax, -s * ay, s * ax, c];
    var o = new Array(9);
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o[i * 3 + j] = R[i * 3] * M[j] + R[i * 3 + 1] * M[3 + j] + R[i * 3 + 2] * M[6 + j];
    return o;
  }
  function qOri(n) {
    if (!QORI[n]) {
      var M = [1, 0, 0, 0, 1, 0, 0, 0, 1], a = Math.random() * 6.28;
      M = qRotMul(M, 0, 0, 0); /* identidade */
      var cz = Math.cos(a), sz = Math.sin(a); M = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
      var t = Math.random() * 6.28; M = qRotMul(M, Math.cos(t), Math.sin(t), Math.random() * 0.5);
      QORI[n] = M;
    }
    return QORI[n];
  }
  function qRoll(n, dx, dy) {
    var s = Math.sqrt(dx * dx + dy * dy); if (s < 1e-6) return;
    var M = qRotMul(qOri(n), -dy / s, dx / s, s / QR);
    /* reortonormaliza para não acumular erro */
    var c0 = [M[0], M[3], M[6]], c1 = [M[1], M[4], M[7]], l0 = Math.sqrt(c0[0] * c0[0] + c0[1] * c0[1] + c0[2] * c0[2]);
    c0 = [c0[0] / l0, c0[1] / l0, c0[2] / l0];
    var d = c0[0] * c1[0] + c0[1] * c1[1] + c0[2] * c1[2]; c1 = [c1[0] - d * c0[0], c1[1] - d * c0[1], c1[2] - d * c0[2]];
    var l1 = Math.sqrt(c1[0] * c1[0] + c1[1] * c1[1] + c1[2] * c1[2]); c1 = [c1[0] / l1, c1[1] / l1, c1[2] / l1];
    var c2 = [c0[1] * c1[2] - c0[2] * c1[1], c0[2] * c1[0] - c0[0] * c1[2], c0[0] * c1[1] - c0[1] * c1[0]];
    QORI[n] = [c0[0], c1[0], c2[0], c0[1], c1[1], c2[1], c0[2], c1[2], c2[2]];
  }
  /* desenha a esfera pixel a pixel (cor, faixa, círculos dos números, luz e brilho) num canvas pequeno */
  function qBallImg(n, px) {
    var M = qOri(n), key = px + '|' + M.map(function (v) { return v.toFixed(3); }).join(',');
    var e = QBC[n] || (QBC[n] = { cv: document.createElement('canvas'), key: '' });
    if (e.key === key) return e.cv;
    e.key = key;
    var S2 = px, cv = e.cv; if (cv.width !== S2) { cv.width = S2; cv.height = S2; }
    var g = cv.getContext('2d'), img = g.createImageData(S2, S2), D = img.data, col = qRGB(n), stripe = n > 8, i, j;
    for (j = 0; j < S2; j++) for (i = 0; i < S2; i++) {
      var nx = (i + 0.5) / S2 * 2 - 1, ny = (j + 0.5) / S2 * 2 - 1, d2 = nx * nx + ny * ny, k = (j * S2 + i) * 4;
      if (d2 >= 1) { D[k + 3] = 0; continue; }
      var nz = Math.sqrt(1 - d2);
      var ux = M[0] * nx + M[3] * ny + M[6] * nz, uz = M[2] * nx + M[5] * ny + M[8] * nz;
      var r = col[0], gg = col[1], b = col[2];
      if (n !== 0 && (n === 8 || n < 8 || Math.abs(ux) < 0.55)) { /* cor da bola */ } else if (n !== 0) { r = 246; gg = 243; b = 234; }
      if (n > 0 && Math.abs(uz) > 0.87) { r = 250; gg = 250; b = 246; }
      var lam = Math.max(0, nx * QLIGHT[0] + ny * QLIGHT[1] + nz * QLIGHT[2]), sh = 0.32 + 0.78 * lam;
      var sp = Math.pow(Math.max(0, nx * QH3[0] + ny * QH3[1] + nz * QH3[2]), 60) * 230;
      var edge = Math.min(1, (1 - Math.sqrt(d2)) * S2 / 2);
      D[k] = Math.min(255, r * sh + sp); D[k + 1] = Math.min(255, gg * sh + sp); D[k + 2] = Math.min(255, b * sh + sp); D[k + 3] = 255 * edge;
    }
    g.putImageData(img, 0, 0);
    /* números nos dois polos, com perspectiva (projeção do plano tangente) */
    if (n > 0) {
      [[0, 0, 1, 1], [0, 0, -1, -1]].forEach(function (pl) {
        var sgn = pl[3], pz = M[8] * sgn; if (pz < 0.2) return;
        var cx = (M[2] * sgn + 1) * S2 / 2, cy = (M[5] * sgn + 1) * S2 / 2;
        var e1x = M[0] * sgn, e1y = M[3] * sgn, e2x = M[1], e2y = M[4], sc = S2 / 2;
        g.save(); g.beginPath(); g.arc(S2 / 2, S2 / 2, S2 / 2 - 0.5, 0, 7); g.clip();
        g.setTransform(e1x * sc, e1y * sc, e2x * sc, e2y * sc, cx, cy);
        g.fillStyle = 'rgba(17,17,17,' + Math.min(1, (pz - 0.2) * 3) + ')';
        g.font = 'bold ' + (n > 9 ? 0.5 : 0.6) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(n), 0, 0.04);
        g.restore();
      });
    }
    return cv;
  }
  function qBall(ctx, n, x, y, alpha) {
    var r = QR, m = ctx.getTransform ? ctx.getTransform().a : 1, px = Math.max(8, Math.min(160, Math.round(2 * r * m)));
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = 'rgba(0,0,0,.33)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 7, r, r * 0.85, 0, 0, 7); ctx.fill();
    ctx.drawImage(qBallImg(n, px), x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  function qTable(ctx) {
    var wg = ctx.createLinearGradient(0, -QRAIL, 0, QH + QRAIL);
    wg.addColorStop(0, '#6e4527'); wg.addColorStop(0.5, '#4f2f19'); wg.addColorStop(1, '#6e4527');
    ctx.fillStyle = wg; qRR(ctx, -QRAIL, -QRAIL, QW + 2 * QRAIL, QH + 2 * QRAIL, 46); ctx.fill();
    ctx.fillStyle = '#15495c'; qRR(ctx, -24, -24, QW + 48, QH + 48, 16); ctx.fill();
    var fg = ctx.createRadialGradient(QW / 2, QH / 2, 80, QW / 2, QH / 2, QW * 0.62);
    fg.addColorStop(0, '#2b88a6'); fg.addColorStop(1, '#1b5f79');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, QW, QH);
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(QW * 0.25, 0); ctx.lineTo(QW * 0.25, QH); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(QW * 0.73, QH / 2, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9d9b8';
    for (var k = 1; k < 8; k++) if (k !== 4) { [[QW * k / 8, -QRAIL / 2 - 10], [QW * k / 8, QH + QRAIL / 2 + 10]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); }); }
    for (k = 1; k < 4; k++) { [[-QRAIL / 2 - 10, QH * k / 4], [QW + QRAIL / 2 + 10, QH * k / 4]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); }); }
    QPOCK.forEach(function (P) {
      ctx.fillStyle = '#2a1a0f'; ctx.beginPath(); ctx.arc(P[0], P[1], P[2] + 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.arc(P[0], P[1], P[2], 0, 7); ctx.fill();
    });
  }
  function qCast(B, c, a) {
    var dx = Math.cos(a), dy = Math.sin(a), best = Infinity, hit = null;
    B.forEach(function (b) {
      if (b.in || b.n === 0) return;
      var fx = b.x - c.x, fy = b.y - c.y, t = fx * dx + fy * dy; if (t <= 0) return;
      var d2 = fx * fx + fy * fy - t * t, rr = 4 * QR * QR; if (d2 > rr) return;
      var tt = t - Math.sqrt(rr - d2); if (tt < best) { best = tt; hit = b; }
    });
    var tw = Infinity, wall = null;
    if (dx > 0 && (QW - QR - c.x) / dx < tw) { tw = (QW - QR - c.x) / dx; wall = 'x'; }
    if (dx < 0 && (QR - c.x) / dx < tw) { tw = (QR - c.x) / dx; wall = 'x'; }
    if (dy > 0 && (QH - QR - c.y) / dy < tw) { tw = (QH - QR - c.y) / dy; wall = 'y'; }
    if (dy < 0 && (QR - c.y) / dy < tw) { tw = (QR - c.y) / dy; wall = 'y'; }
    return hit && best < tw ? { ball: hit, t: best, dx: dx, dy: dy } : { wall: wall, t: tw, dx: dx, dy: dy };
  }
  function qStick(ctx, c, a, pow) {
    var dx = Math.cos(a), dy = Math.sin(a), off = QR + 8 + pow * 170;
    var tx = c.x - dx * off, ty = c.y - dy * off, bx = tx - dx * 760, by = ty - dy * 760;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(tx + 6, ty + 9); ctx.lineTo(bx + 6, by + 9); ctx.stroke();
    var mx = tx - dx * 420, my = ty - dy * 420;
    ctx.strokeStyle = '#e2c38a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx, my); ctx.stroke();
    ctx.strokeStyle = '#3b2414'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - dx * 14, ty - dy * 14); ctx.stroke();
    ctx.strokeStyle = '#2c6fb5'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - dx * 4, ty - dy * 4); ctx.stroke();
    ctx.restore();
  }
  function qAimDraw(ctx, B, c, a, full, okFn) {
    var r = qCast(B, c, a);
    ctx.save(); ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.75)';
    var ex = c.x + r.dx * r.t, ey = c.y + r.dy * r.t;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(ex, ey); ctx.stroke();
    if (r.ball) {
      var ok = okFn ? okFn(r.ball.n) : true;
      ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = ok ? 'rgba(255,255,255,.9)' : 'rgba(255,90,80,.95)';
      ctx.beginPath(); ctx.arc(ex, ey, QR, 0, 7); ctx.stroke();
      if (full) {
        var nx = (r.ball.x - ex) / (2 * QR), ny = (r.ball.y - ey) / (2 * QR);
        ctx.strokeStyle = ok ? 'rgba(255,225,120,.95)' : 'rgba(255,90,80,.95)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(r.ball.x, r.ball.y); ctx.lineTo(r.ball.x + nx * 300, r.ball.y + ny * 300); ctx.stroke();
        var dot = r.dx * nx + r.dy * ny, tx = r.dx - nx * dot, ty = r.dy - ny * dot, tl = Math.sqrt(tx * tx + ty * ty);
        if (tl > 0.05) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + tx / tl * 200 * tl, ey + ty / tl * 200 * tl); ctx.stroke(); }
        if (!ok) { ctx.fillStyle = 'rgba(255,90,80,.95)'; ctx.font = 'bold 34px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✕', ex, ey - QR - 12); }
      }
    } else if (full) {
      var rx = r.wall === 'x' ? -r.dx : r.dx, ry = r.wall === 'y' ? -r.dy : r.dy;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + rx * 340, ey + ry * 340); ctx.stroke();
    }
    ctx.restore();
  }
  function qBallsOf(v) { return S.qAnim ? S.qAnim.B : v.balls.map(function (b) { return { n: b[0], x: b[1], y: b[2], in: !!b[3] }; }); }
  function qCanAim() { var v = S.view; return v && v.game === 'sinuca' && v.my && !v.over && !S.qAnim; }
  function qPlacing() { var v = S.view; return qCanAim() && v.bih && !S.qPlaced; }
  function qCuePos(B) { var v = S.view; if (v.bih && S.qCue) return S.qCue; return B[0]; }
  function qDraw() {
    var cv = mainEl.querySelector('canvas.pool'); if (!cv || !S.view) return;
    var v = S.view, dpr = window.devicePixelRatio || 1, rw = cv.clientWidth; if (!rw) return;
    var TW = QW + 2 * QRAIL, TH = QH + 2 * QRAIL, w = Math.round(rw * dpr), h = Math.round(rw * TH / TW * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var ctx = cv.getContext('2d'), sc = w / TW;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.setTransform(sc, 0, 0, sc, QRAIL * sc, QRAIL * sc);
    qTable(ctx);
    var B = qBallsOf(v), placing = qPlacing(), c = qCuePos(B);
    var AN = S.qAnim, al = AN && AN.prev ? AN.alpha || 0 : 1;
    B.forEach(function (b, i) {
      if (b.in) return;
      if (b.n === 0 && v.bih && S.qCue && !S.qAnim && v.my) return;
      if (b.n === 0 && v.bih && !v.my && !S.qAnim && S.qRemote && S.qRemote.bih && isFinite(S.qRemote.cx)) return;
      var x = b.x, y = b.y;
      if (AN && AN.prev && AN.prev[i]) { x = AN.prev[i][0] + (b.x - AN.prev[i][0]) * al; y = AN.prev[i][1] + (b.y - AN.prev[i][1]) * al; }
      qBall(ctx, b.n, x, y);
    });
    if (!S.qAnim && !v.over && v.my && v.bih && S.qCue) {
      var okp = qValidCue(B, S.qCue.x, S.qCue.y, v.kitchen);
      qBall(ctx, 0, S.qCue.x, S.qCue.y, placing ? (okp ? 0.85 : 0.35) : 1);
      if (placing) { ctx.strokeStyle = okp ? 'rgba(255,255,255,.8)' : 'rgba(255,90,80,.9)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(S.qCue.x, S.qCue.y, QR + 10, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    if (placing && v.kitchen) { ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, 0, QW * 0.25, QH); }
    var aiming = qCanAim() && !placing;
    cv.classList.toggle('aiming', aiming);
    if (aiming && S.qMouse) {
      var mx = S.qMouse.x, my = S.qMouse.y;
      ctx.save();
      ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(mx, my, QR + 2, 0, 7); ctx.stroke();
      ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(mx, my, QR + 2, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, 7); ctx.fill();
      ctx.restore();
    }
    if (aiming) {
      var me = v.local ? v.turn : v.you, g = v.groups[me];
      var left = g ? B.filter(function (b) { return !b.in && qGrp(b.n) === g; }).length : 0;
      var okFn = function (n) { var brk = !B.some(function (b) { return b.in && b.n !== 0; }) && v.bih && v.kitchen; if (brk) return true; return g ? (left > 0 ? qGrp(n) === g : n === 8) : n !== 8; };
      if (v.guide !== false) qAimDraw(ctx, B, c, S.qAng, true, okFn);
      qStick(ctx, c, S.qAng, S.qPow || 0);
    } else if (!S.qAnim && !v.over && !v.my && S.qRemote && isFinite(S.qRemote.a)) {
      var rc = { x: isFinite(S.qRemote.cx) ? S.qRemote.cx : B[0].x, y: isFinite(S.qRemote.cy) ? S.qRemote.cy : B[0].y };
      if (v.bih && S.qRemote.bih) qBall(ctx, 0, rc.x, rc.y, S.qRemote.pl ? 0.7 : 1);
      if (!S.qRemote.pl) {
        if (v.guide !== false) qAimDraw(ctx, B, rc, S.qRemote.a, false);
        qStick(ctx, rc, S.qRemote.a, S.qRemote.p || 0);
      }
    }
  }
  function qPlaySnd(list) {
    var n = 0;
    list.forEach(function (e) {
      if (n > 5) return; n++;
      if (e[0] === 'ball') {
        var vol = Math.max(0.12, Math.min(1, e[1] / 14));
        knock(0, 2600, 0.035, vol * 0.9, 2.5, 1700);
        tone(0, 2400 + Math.random() * 500, 0.05, vol * 0.18, 'sine');
      }
      else if (e[0] === 'rail') knock(0, 420, 0.07, Math.min(1, e[1] / 25) * 0.5 + 0.05, 2, 110);
      else { knock(0, 260, 0.14, 0.7, 1.5, 80); knock(0.06, 700, 0.06, 0.3, 3, 160); }
    });
  }
  function qAnimEnd() {
    var v = S.view; render();
    if (!v) return;
    if (v.over) overSound(v);
    else if (v.my && !v.local) sfx('ping', 0.1);
  }
  function qFrame() {
    requestAnimationFrame(qFrame);
    if (S.game !== 'sinuca' || S.screen !== 'game' || !S.view || S.view.game !== 'sinuca') return;
    qChargeTick();
    var A = S.qAnim;
    if (A) {
      var now = performance.now();
      if (A.last == null) { A.last = now; A.acc = 0; A.prev = A.B.map(function (b) { return [b.x, b.y]; }); }
      A.acc += Math.min(0.1, (now - A.last) / 1000) * 120; A.last = now;
      var steps = 0, moving = true;
      while (A.acc >= 1 && steps < 12) {
        A.prev = A.B.map(function (b) { return [b.x, b.y]; });
        moving = qStep(A.B, A.ev);
        A.B.forEach(function (b, i) { if (!b.in) qRoll(b.n, b.x - A.prev[i][0], b.y - A.prev[i][1]); });
        A.acc -= 1; steps++;
        if (!moving) break;
      }
      A.alpha = Math.min(1, A.acc);
      if (A.ev.snd.length) { qPlaySnd(A.ev.snd); A.ev.snd = []; }
      if (!moving) { S.qAnim = null; qDraw(); qAnimEnd(); return; }
    }
    qDraw();
  }
  requestAnimationFrame(qFrame);
  function qChip(n) {
    var c = qColor(n), bg = n > 8 ? 'linear-gradient(#f6f3ea 0 28%,' + c + ' 28% 72%,#f6f3ea 72%)' : c;
    return '<i class="qchip" style="background:' + bg + '" title="' + n + '"></i>';
  }
  var QMODES = [['hold', 'Segurar o clique'], ['key', 'Barra de espaço'], ['drag', 'Clicar e arrastar para trás'], ['bar', 'Barra lateral']];
  var QHINT = {
    hold: 'Mire com o mouse. Segure o clique: a força sobe e desce; solte para tacar.',
    key: 'Mire com o mouse. Segure a barra de espaço: a força sobe e desce; solte para tacar.',
    drag: 'Mire com o mouse. Clique e arraste para trás, como um estilingue; solte para tacar.',
    bar: 'Mire com o mouse (ou o dedo). Puxe a barra de FORÇA para baixo e solte para tacar.'
  };
  function qH() {
    var v = S.view, ti = v.turn;
    var h = '<div class="pls">' + [0, 1].map(function (i) {
      var g = v.groups[i], left = g ? v.balls.filter(function (b) { return !b[3] && qGrp(b[0]) === g; }).map(function (b) { return b[0]; }).sort(function (a, b) { return a - b; }) : [];
      return '<div class="pl' + (i === ti && !v.over ? ' on' : '') + '"><span>' + esc(v.names[i]) + (!v.local && i === v.you ? ' (você)' : '') + '</span><small>' +
        (g ? (g === 'lisas' ? 'Lisas ' : 'Listradas ') + (left.length ? left.map(qChip).join('') : '· falta a ' + qChip(8)) : 'mesa aberta') + '</small></div>';
    }).join('') + '</div>' + rankBar(v);
    h += '<div class="qwrap"><canvas class="pool"></canvas><div class="qpow' + (qCanAim() && !qPlacing() ? ' on' : '') + (S.qMode === 'bar' ? ' bar' : '') + '" title="Puxe para baixo e solte para tacar"><div class="qfill"></div><span class="qpct"></span><b>FORÇA</b></div></div>';
    h += '<div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>' + (v.local ? 'Vez de ' + esc(v.names[ti]) : 'Sua vez!') + '</b>' : 'Vez de ' + esc(v.names[ti])) + '</div>';
    if (v.my && !v.over) h += '<p class="mut" style="margin:0;text-align:center">' + (v.bih && !S.qPlaced
      ? 'Bola na mão: clique na mesa para posicionar a branca' + (v.kitchen ? ' (na faixa clara, à esquerda)' : '') + '.'
      : (v.guide === false ? 'Partida sem guia de mira. ' : '') + QHINT[S.qMode] + ' Setas ← → ajustam a mira, Esc cancela.' + (S.qMode !== 'bar' ? ' No celular, escolha “Barra lateral”.' : '')) + '</p>';
    if (!v.over) h += '<div class="qmodes"><span class="mut">Como dar a força:</span>' + QMODES.map(function (m) {
      return '<label class="qm' + (S.qMode === m[0] ? ' on' : '') + '"><input type="radio" name="qmode" data-a="qmode" value="' + m[0] + '"' + (S.qMode === m[0] ? ' checked' : '') + '> ' + m[1] + '</label>';
    }).join('') + '</div>';
    if (!v.over) h += '<div class="row">' + (v.my ? '<button data-a="qfine" data-d="-1" title="Ajuste fino">↺ ajuste</button><button data-a="qfine" data-d="1" title="Ajuste fino">ajuste ↻</button>' : '') +
      '<button data-a="resign">Desistir</button></div>';
    if (v.over && !S.qAnim) {
      var o = v.over;
      h += '<div class="ov late"><div class="card"><h2>' + esc(v.names[o.winner]) + ' venceu! 🎱</h2><p class="mut">' + esc(o.why === 'desistiu' ? 'O adversário desistiu.' : o.winner === v.turn && o.why === 'encaçapou a bola 8' ? 'Encaçapou a bola 8.' : 'O adversário: ' + o.why + '.') + '</p>' +
        (rankLineV(v) ? '<p>🏆 ' + esc(rankLineV(v)) + '</p>' : '') + nextBtn('Revanche') + '</div></div>';
    }
    return h;
  }
  /* ---------- controles ---------- */
  function qPt(e, cv) { var r = cv.getBoundingClientRect(), s = r.width / (QW + 2 * QRAIL); return { x: (e.clientX - r.left) / s - QRAIL, y: (e.clientY - r.top) / s - QRAIL }; }
  var QAIMT = 0;
  function qSendAim(force) {
    var v = S.view; if (!v || v.local || !S.room || !qCanAim()) return;
    var now = Date.now(); if (!force && now - QAIMT < 90) return; QAIMT = now;
    var B = qBallsOf(v), c = qCuePos(B), m = { t: 'qaim', a: S.qAng, p: S.qPow || 0, cx: c.x, cy: c.y, bih: v.bih ? 1 : 0, pl: qPlacing() ? 1 : 0 };
    if (S.isHost) qRelayAim(0, m); else send(m);
  }
  function qSetPow(p) {
    S.qPow = p;
    var f = mainEl.querySelector('.qfill'); if (f) f.style.height = Math.round(p * 100) + '%';
    var t = mainEl.querySelector('.qpct'); if (t) t.textContent = p > 0 ? Math.round(p * 100) + '%' : '';
  }
  /* carregar força: 'hold' (segurar clique), 'key' (espaço), 'drag' (arrastar para trás), 'bar' (barra lateral) */
  function qChargeStart(mode, e) {
    if (!qCanAim() || qPlacing()) { sfx('nope'); return false; }
    S.qCharge = { mode: mode, t0: performance.now(), sx: e ? e.clientX : 0, sy: e ? e.clientY : 0 };
    qSetPow(0); return true;
  }
  function qChargeTick() {
    var c = S.qCharge; if (!c || (c.mode !== 'hold' && c.mode !== 'key')) return;
    var ph = ((performance.now() - c.t0) / 1300) % 2, p = ph < 1 ? ph : 2 - ph;
    qSetPow(Math.max(0.02, p)); qSendAim();
  }
  function qChargeEnd(shoot) {
    var c = S.qCharge; if (!c) return;
    S.qCharge = null;
    var p = S.qPow || 0, v = S.view;
    if (shoot && p > 0.03 && qCanAim() && !qPlacing()) {
      knock(0, 900, 0.05, 0.3 + p * 0.5, 3, 160);
      send({ t: 'shot', a: S.qAng, p: p, cue: v.bih ? S.qCue : null });
    }
    qSetPow(0); qSendAim(true);
  }
  mainEl.addEventListener('pointermove', function (e) {
    if (S.game !== 'sinuca' || S.screen !== 'game') return;
    var c = S.qCharge;
    if (c && c.mode === 'bar') { qSetPow(Math.max(0, Math.min(1, (e.clientY - c.top) / c.h))); qSendAim(); return; }
    if (c && (c.mode === 'hold' || c.mode === 'drag')) {
      var dx = e.clientX - c.sx, dy = e.clientY - c.sy;
      if (c.mode === 'drag') {
        var cv0 = mainEl.querySelector('canvas.pool'), back = -(dx * Math.cos(S.qAng) + dy * Math.sin(S.qAng));
        qSetPow(Math.max(0, Math.min(1, back / ((cv0 ? cv0.clientWidth : 600) * 0.28)))); qSendAim();
      }
      return;
    }
    if (c) return;
    var cv = e.target.closest && e.target.closest('canvas.pool');
    if (cv) S.qMouse = qPt(e, cv);
    if (!cv || !qCanAim()) return;
    var p = qPt(e, cv);
    if (qPlacing()) { S.qCue = { x: Math.max(QR, Math.min(QW - QR, p.x)), y: Math.max(QR, Math.min(QH - QR, p.y)) }; qSendAim(); return; }
    var cp = qCuePos(qBallsOf(S.view));
    if (Math.abs(p.x - cp.x) + Math.abs(p.y - cp.y) > 4) { S.qAng = Math.atan2(p.y - cp.y, p.x - cp.x); qSendAim(); }
  });
  mainEl.addEventListener('pointerdown', function (e) {
    if (S.game !== 'sinuca' || S.screen !== 'game' || e.button !== 0) return;
    var pw = e.target.closest && e.target.closest('.qpow');
    if (pw) {
      if (S.qMode !== 'bar') return;
      if (!qChargeStart('bar', e)) return;
      var r = pw.getBoundingClientRect(); S.qCharge.top = r.top; S.qCharge.h = r.height;
      try { mainEl.setPointerCapture(e.pointerId); } catch (x) {}
      qSetPow(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)));
      e.preventDefault(); return;
    }
    var cv = e.target.closest && e.target.closest('canvas.pool'); if (!cv || !qCanAim()) return;
    var p = qPt(e, cv), B = qBallsOf(S.view);
    if (qPlacing()) {
      if (qValidCue(B, p.x, p.y, S.view.kitchen)) { S.qCue = { x: p.x, y: p.y }; S.qPlaced = true; knock(0, 1800, 0.04, 0.4, 4, 300); render(); qSendAim(true); }
      else sfx('nope');
      return;
    }
    if (e.pointerType === 'touch') {
      /* no toque: o dedo mira; a força vem da barra lateral */
      var c = qCuePos(B); S.qAng = Math.atan2(p.y - c.y, p.x - c.x); qSendAim(true); return;
    }
    /* mouse: a mira já veio do movimento; o modo escolhido decide o que o clique faz */
    if (S.qMode === 'hold' || S.qMode === 'drag') {
      if (qChargeStart(S.qMode, e)) { try { mainEl.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
    } else { var c2 = qCuePos(B); S.qAng = Math.atan2(p.y - c2.y, p.x - c2.x); qSendAim(true); }
  });
  function qPtrUp() { if (S.qCharge && S.qCharge.mode !== 'key') qChargeEnd(true); }
  mainEl.addEventListener('pointerup', qPtrUp);
  mainEl.addEventListener('pointercancel', function () { if (S.qCharge && S.qCharge.mode !== 'key') qChargeEnd(false); });
  mainEl.addEventListener('contextmenu', function (e) { if (S.qCharge) { e.preventDefault(); qChargeEnd(false); } });
  mainEl.addEventListener('pointerout', function (e) { if (e.target.closest && e.target.closest('canvas.pool') && !S.qCharge) S.qMouse = null; });
  /* teclado: espaço carrega e solta; setas ajustam a mira; Esc cancela */
  function qKeyOk(e) {
    if (S.game !== 'sinuca' || S.screen !== 'game' || !hostEl.isConnected || MINI) return false;
    var t = e.composedPath ? e.composedPath()[0] : e.target;
    return !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable));
  }
  function qKeyDown(e) {
    if (!qKeyOk(e)) return;
    if ((e.code === 'Space' || e.key === ' ') && S.qMode === 'key') {
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat && !S.qCharge) qChargeStart('key');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (!qCanAim() || qPlacing()) return;
      e.preventDefault(); e.stopPropagation();
      S.qAng = (S.qAng || 0) + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 0.0008 : 0.0035); qSendAim();
    } else if (e.key === 'Escape' && S.qCharge) { e.preventDefault(); qChargeEnd(false); }
  }
  function qKeyUp(e) {
    if (!qKeyOk(e)) return;
    if ((e.code === 'Space' || e.key === ' ') && S.qCharge && S.qCharge.mode === 'key') { e.preventDefault(); e.stopPropagation(); qChargeEnd(true); }
  }
  window.addEventListener('keydown', qKeyDown, true);
  window.addEventListener('keyup', qKeyUp, true);

  /* ---------- máquina ---------- */
  function qSegClear(B, x1, y1, x2, y2, skip) {
    var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
    return B.every(function (b) {
      if (b.in || skip.indexOf(b) >= 0) return true;
      var t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / L2)), px = x1 + dx * t - b.x, py = y1 + dy * t - b.y;
      return px * px + py * py >= (2 * QR - 2) * (2 * QR - 2);
    });
  }
  function qShots(B, c, targets) {
    var out = [];
    targets.forEach(function (T) {
      QPOCK.forEach(function (P, k) {
        var tx = P[0] - T.x, ty = P[1] - T.y, tl = Math.sqrt(tx * tx + ty * ty), ux = tx / tl, uy = ty / tl;
        if (k === 1 || k === 4) { if (Math.abs(uy) < 0.45) return; }
        var gx = T.x - ux * 2 * QR, gy = T.y - uy * 2 * QR;
        if (gx < QR || gx > QW - QR || gy < QR || gy > QH - QR) return;
        var vx = gx - c.x, vy = gy - c.y, vl = Math.sqrt(vx * vx + vy * vy); if (vl < 1) return;
        var cut = Math.acos(Math.max(-1, Math.min(1, (vx * ux + vy * uy) / vl)));
        if (cut > 1.3) return;
        if (!qSegClear(B, c.x, c.y, gx, gy, [B[0], T]) || !qSegClear(B, T.x, T.y, P[0], P[1], [T, B[0]])) return;
        out.push({ a: Math.atan2(vy, vx), score: Math.cos(cut) * 2 - (vl + tl) / 3200, p: Math.min(0.95, 0.22 + (vl + 1.7 * tl) / 4300 + cut * 0.18), T: T, P: P, gx: gx, gy: gy, ux: ux, uy: uy });
      });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }
  function botSinuca(t, L) {
    var B = Q.balls.map(qClone), g = Q.groups[t], noise = L === 'facil' ? 0.045 : L === 'medio' ? 0.016 : 0.005;
    var targets = B.filter(function (b) { return !b.in && b.n !== 0 && (g ? (qLeft(B, g) > 0 ? qGrp(b.n) === g : b.n === 8) : b.n !== 8); });
    var cue = null;
    if (!Q.broke) { var ap = B.filter(function (b) { return !b.in && b.n !== 0; }).sort(function (a, b) { return a.x - b.x; })[0]; return { t: 'shot', a: Math.atan2(ap.y - B[0].y, ap.x - B[0].x) + (Math.random() - 0.5) * 0.01, p: 1, cue: null }; }
    if (Q.bih) {
      var best = null;
      targets.forEach(function (T) {
        qShots(B, { x: T.x, y: T.y }, [T]).forEach(function (s) {
          [260, 380, 520].forEach(function (dd) {
            var x = s.gx - s.ux * dd, y = s.gy - s.uy * dd;
            if (!qValidCue(B, x, y, Q.kitchen)) return;
            if (!qSegClear(B, x, y, s.gx, s.gy, [B[0], T])) return;
            if (!best || s.score > best.score) best = { x: x, y: y, score: s.score };
          });
        });
      });
      cue = best ? { x: best.x, y: best.y } : null;
      if (!cue) { for (var k = 0; k < 40 && !cue; k++) { var xx = QR + Math.random() * (Q.kitchen ? QW * 0.25 - 2 * QR : QW - 2 * QR), yy = QR + Math.random() * (QH - 2 * QR); if (qValidCue(B, xx, yy, Q.kitchen)) cue = { x: xx, y: yy }; } }
      if (cue) { B[0].x = cue.x; B[0].y = cue.y; B[0].in = false; }
    }
    var shots = qShots(B, B[0], targets), a, p;
    if (shots.length && !(L === 'facil' && Math.random() < 0.25)) { a = shots[0].a; p = shots[0].p; }
    else {
      var near = targets.sort(function (x, y) { return Math.hypot(x.x - B[0].x, x.y - B[0].y) - Math.hypot(y.x - B[0].x, y.y - B[0].y); })[0] || B.filter(function (b) { return !b.in && b.n !== 0; })[0];
      a = Math.atan2(near.y - B[0].y, near.x - B[0].x); p = 0.5;
    }
    return { t: 'shot', a: a + (Math.random() - 0.5) * 2 * noise, p: Math.max(0.12, Math.min(1, p * (1 + (Math.random() - 0.5) * noise * 4))), cue: cue };
  }

  /* =====================================================================
     LUDO (jogo tradicional) — tabuleiro próprio, dado arremessado, peões pulando
     ===================================================================== */
  var LCOL = ['#e2453c', '#2b9d57', '#f0b400', '#2c7be0'], LCN = ['vermelho', 'verde', 'amarelo', 'azul'];
  var LTRACK = (function () {
    var t = [], x, y;
    for (x = 0; x <= 5; x++) t.push([x, 6]);
    for (y = 5; y >= 0; y--) t.push([6, y]);
    t.push([7, 0]);
    for (y = 0; y <= 5; y++) t.push([8, y]);
    for (x = 9; x <= 14; x++) t.push([x, 6]);
    t.push([14, 7]);
    for (x = 14; x >= 9; x--) t.push([x, 8]);
    for (y = 9; y <= 14; y++) t.push([8, y]);
    t.push([7, 14]);
    for (y = 14; y >= 9; y--) t.push([6, y]);
    for (x = 5; x >= 0; x--) t.push([x, 8]);
    t.push([0, 7]);
    return t;
  })();
  var LSTART = [1, 14, 27, 40], LSAFE = [1, 9, 14, 22, 27, 35, 40, 48];
  var LHOMEC = [
    [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
    [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]], [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]]];
  var LBASE = [[0, 0], [9, 0], [9, 9], [0, 9]];
  var LGOAL = [[6.35, 7.5], [7.5, 6.35], [8.65, 7.5], [7.5, 8.65]];
  function lColors(n) { return n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3]; }
  /* centro (em unidades de casa) de um peão do jogador de cor c, passo p, peça k */
  function lPt(c, p, k) {
    if (p < 0) { var b = LBASE[c]; return [b[0] + (k % 2 ? 4.25 : 1.75), b[1] + (k > 1 ? 4.25 : 1.75)]; }
    if (p <= 50) { var t = LTRACK[(LSTART[c] + p) % 52]; return [t[0] + 0.5, t[1] + 0.5]; }
    if (p <= 55) { var h = LHOMEC[c][p - 51]; return [h[0] + 0.5, h[1] + 0.5]; }
    var g = LGOAL[c], o = [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]][k];
    return [g[0] + o[0] * 0.8, g[1] + o[1] * 0.8];
  }
  function lTrackIdx(c, p) { return p >= 0 && p <= 50 ? (LSTART[c] + p) % 52 : -1; }
  var L = null;
  function lMoves(pl, die) {
    var out = [];
    if (!L || die == null) return out;
    L.pos[pl].forEach(function (p, k) {
      if (p === 56) return;
      if (p < 0) { if (die === 6) out.push(k); return; }
      if (p + die <= 56) out.push(k);
    });
    return out;
  }
  function lNew() {
    var n = S.players.length;
    L = { pos: S.players.map(function () { return [-1, -1, -1, -1]; }), colors: lColors(n), turn: 0, die: null, rolled: false,
      over: null, log: S.players[0].name + ' começa: jogue o dado', moves: 0 };
    fx('start');
    broadcast();
  }
  function lNext() { L.turn = (L.turn + 1) % S.players.length; L.rolled = false; L.die = null; }
  function lAct(i, d) {
    if (!L) return;
    var nm = pnames();
    if (d.t === 'resign' && !L.over) {
      if (S.players.length === 2) { L.over = { winner: 1 - i, why: 'desistiu' }; L.log = nm[i] + ' desistiu'; fx('resign'); broadcast(); }
      return;
    }
    if (L.over || L.turn !== i) return;
    if (d.t === 'roll') {
      if (L.rolled) return;
      var v = 1 + Math.floor(Math.random() * 6);
      L.die = v;
      var mv = lMoves(i, v);
      if (!mv.length) {
        L.log = nm[i] + ' tirou ' + v + ' e não tem jogada';
        fx('roll', { who: i, v: v, none: 1 });
        lNext();
      } else {
        L.rolled = true;
        L.log = nm[i] + ' tirou ' + v + (mv.length === 1 ? '' : ': escolha o peão');
        fx('roll', { who: i, v: v });
      }
      broadcast(); return;
    }
    if (d.t === 'move') {
      if (!L.rolled) return;
      var k = +d.k, die = L.die;
      if (lMoves(i, die).indexOf(k) < 0) return;
      var c = L.colors[i], from = L.pos[i][k], to = from < 0 ? 0 : from + die;
      L.pos[i][k] = to;
      var caps = [], ti = lTrackIdx(c, to);
      if (ti >= 0 && LSAFE.indexOf(ti) < 0) {
        L.pos.forEach(function (ps, j) {
          if (j === i) return;
          var cj = L.colors[j];
          ps.forEach(function (pp, kk) { if (lTrackIdx(cj, pp) === ti) { caps.push([j, kk, pp]); ps[kk] = -1; } });
        });
      }
      L.moves++;
      var done = L.pos[i].every(function (p) { return p === 56; });
      var extra = !done && (die === 6 || caps.length > 0 || to === 56);
      L.log = nm[i] + (from < 0 ? ' tirou um peão da base' : to === 56 ? ' levou um peão ao centro!' : ' andou ' + die + (die > 1 ? ' casas' : ' casa')) +
        (caps.length ? ' e capturou ' + caps.map(function (x) { return nm[x[0]]; }).join(' e ') + '!' : '') + (extra ? ' Joga de novo.' : '');
      fx('move', { who: i, k: k, from: from, to: to, caps: caps, c: c });
      if (done) { L.over = { winner: i, why: 'levou os 4 peões ao centro' }; L.log = nm[i] + ' levou os 4 peões ao centro!'; }
      else if (extra) { L.rolled = false; L.die = die; }
      else lNext();
      broadcast();
    }
  }
  function lView(i) {
    var my = !L.over && L.turn === i;
    return { t: 'state', game: 'ludo', you: i, my: my, names: pnames(), colors: L.colors, pos: L.pos, turn: L.turn, die: L.die, rolled: L.rolled,
      moves: my && L.rolled ? lMoves(i, L.die) : [], over: L.over, log: L.log, fx: FX };
  }

  /* ---------- desenho ---------- */
  function lRot(v) { var c = v.colors[v.you] != null ? v.colors[v.you] : 0; return ((3 - c) % 4 + 4) % 4; }
  function lRotPt(u, w, r) { for (var q = 0; q < r; q++) { var t = u; u = 15 - w; w = t; } return [u, w]; }
  function lStar(ctx, x, y, R) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  function lBoard(ctx) {
    var x, y, i;
    ctx.fillStyle = '#f6f1e4'; ctx.fillRect(0, 0, 15, 15);
    LBASE.forEach(function (b, c) {
      ctx.fillStyle = LCOL[c]; ctx.fillRect(b[0], b[1], 6, 6);
      ctx.fillStyle = '#fbf8ef'; qRR(ctx, b[0] + 0.7, b[1] + 0.7, 4.6, 4.6, 0.5); ctx.fill();
      for (var k = 0; k < 4; k++) { var p = lPt(c, -1, k); ctx.fillStyle = LCOL[c]; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(p[0], p[1], 0.62, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    });
    LTRACK.forEach(function (t, idx) {
      var col = '#ffffff';
      LSTART.forEach(function (s, c) { if (s === idx) col = LCOL[c]; });
      ctx.fillStyle = col; ctx.fillRect(t[0], t[1], 1, 1);
      if (LSAFE.indexOf(idx) >= 0 && LSTART.indexOf(idx) < 0) { ctx.fillStyle = 'rgba(0,0,0,.18)'; lStar(ctx, t[0] + 0.5, t[1] + 0.5, 0.36); ctx.fill(); }
      if (LSTART.indexOf(idx) >= 0) { ctx.fillStyle = 'rgba(255,255,255,.75)'; lStar(ctx, t[0] + 0.5, t[1] + 0.5, 0.36); ctx.fill(); }
    });
    LHOMEC.forEach(function (hc, c) { hc.forEach(function (h) { ctx.fillStyle = LCOL[c]; ctx.fillRect(h[0], h[1], 1, 1); }); });
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 0.035;
    LTRACK.concat([].concat.apply([], LHOMEC)).forEach(function (t) { ctx.strokeRect(t[0], t[1], 1, 1); });
    [[6, 6, 9, 6, 7.5, 7.5, 1], [9, 6, 9, 9, 7.5, 7.5, 2], [9, 9, 6, 9, 7.5, 7.5, 3], [6, 9, 6, 6, 7.5, 7.5, 0]].forEach(function (tr) {
      ctx.fillStyle = LCOL[tr[6]]; ctx.beginPath(); ctx.moveTo(tr[0], tr[1]); ctx.lineTo(tr[2], tr[3]); ctx.lineTo(tr[4], tr[5]); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.06; ctx.strokeRect(0, 0, 15, 15);
  }
  function lPawn(ctx, x, y, c, hl, lift) {
    lift = lift || 0;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,' + (0.3 - lift * 0.1) + ')'; ctx.beginPath(); ctx.ellipse(x + 0.06, y + 0.2, 0.32 - lift * 0.05, 0.14, 0, 0, 7); ctx.fill();
    y -= lift;
    var g = ctx.createRadialGradient(x - 0.12, y - 0.2, 0.03, x, y, 0.42);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, LCOL[c]); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = LCOL[c]; ctx.beginPath(); ctx.ellipse(x, y + 0.08, 0.32, 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 0.06, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 0.04; ctx.stroke();
    if (hl) {
      var pulse = 0.45 + 0.08 * Math.sin(performance.now() / 160);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(x, y - 0.02, pulse, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(x, y - 0.02, pulse, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }
  function lDie(ctx, x, y, s, v, ang, squash) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1 + (1 - squash) * 0.3, squash);
    var g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9d4c7');
    ctx.fillStyle = g; qRR(ctx, -s / 2, -s / 2, s, s, s * 0.2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = s * 0.04; ctx.stroke();
    var P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || [];
    ctx.fillStyle = v === 1 ? '#c62828' : '#1b1b1b';
    P.forEach(function (q) { ctx.beginPath(); ctx.arc(q[0] * s * 0.25, q[1] * s * 0.25, s * (v === 1 ? 0.12 : 0.085), 0, 7); ctx.fill(); });
    ctx.restore();
  }
  /* posição de descanso do dado: perto do centro, puxado para o canto de quem jogou */
  function lDieRest(v, pl) {
    var c = v.colors[pl], b = LBASE[c], cx = b[0] + 3, cy = b[1] + 3;
    return [7.5 + (cx - 7.5) * 0.3, 7.5 + (cy - 7.5) * 0.3];
  }
  function lDraw() {
    var cv = mainEl.querySelector('canvas.ludo'); if (!cv || !S.view) return;
    var v = S.view, dpr = window.devicePixelRatio || 1, rw = cv.clientWidth; if (!rw) return;
    var w = Math.round(rw * dpr); if (cv.width !== w || cv.height !== w) { cv.width = w; cv.height = w; }
    var ctx = cv.getContext('2d'), sc = w / 15, r = lRot(v), now = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, w);
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.save(); ctx.translate(7.5, 7.5); ctx.rotate(r * Math.PI / 2); ctx.translate(-7.5, -7.5);
    lBoard(ctx);
    ctx.restore();
    /* peões (posições giradas para a tela) */
    var A = S.lMove, list = [];
    v.pos.forEach(function (ps, pl) {
      var c = v.colors[pl];
      ps.forEach(function (p, k) {
        var drawP = p, override = null;
        if (A && A.pl === pl && A.k === k) override = A.cur;
        if (A && A.caps) A.caps.forEach(function (cp) { if (cp[0] === pl && cp[1] === k && A.capCur && A.capCur[pl + ':' + k]) override = A.capCur[pl + ':' + k]; else if (cp[0] === pl && cp[1] === k && !A.capDone) drawP = cp[2]; });
        var pt = override ? override : lPt(c, drawP, k);
        var sp = lRotPt(pt[0], pt[1], r);
        list.push({ x: sp[0], y: sp[1], c: c, lift: override ? override[2] || 0 : 0, hl: !S.lMove && !S.lDie && v.my && v.rolled && pl === v.you && v.moves.indexOf(k) >= 0, pl: pl, k: k, p: drawP });
      });
    });
    /* empilhados na mesma casa: um pouco deslocados */
    var seen = {};
    list.forEach(function (o) { var key = Math.round(o.x * 4) + ',' + Math.round(o.y * 4); var n = seen[key] = (seen[key] || 0) + 1; if (n > 1 && o.p >= 0 && o.p < 56) { o.x += (n - 1) * 0.16; o.y -= (n - 1) * 0.16; } });
    list.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { lPawn(ctx, o.x, o.y, o.c, o.hl, o.lift); });
    S.lHits = list;
    if (window.__jogosTest) window.__lhl = function () { var h = list.filter(function (o) { return o.hl; })[0]; if (!h) return null; var rc = cv.getBoundingClientRect(), s = rc.width / 15; return [rc.left + h.x * s, rc.top + (h.y - 0.06) * s]; };
    /* dado */
    var D = S.lDie;
    if (D) {
      var t = Math.min(1, (now - D.t0) / D.dur), e = 1 - Math.pow(1 - t, 2.2);
      var x = D.sx + (D.ex - D.sx) * e, y = D.sy + (D.ey - D.sy) * e;
      var hop = Math.abs(Math.sin(t * Math.PI * 3.2)) * (1 - t) * 1.6, squash = 1 - Math.max(0, 0.18 - hop) * 1.2;
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 0.1, y + 0.45, 0.55 - hop * 0.12, 0.22, 0, 0, 7); ctx.fill();
      /* a face só vira para o resultado quando o dado já parou de girar */
      var face = t < 1 ? 1 + Math.floor((now / 70) % 6) : D.v;
      lDie(ctx, x, y - hop, 1.05, face, (1 - e) * 9 + D.rot, squash);
      if (t >= 1) { S.lDie = null; S.lDieRest = { x: D.ex, y: D.ey, v: D.v, rot: D.rot }; lAfterDie(); }
    } else if (S.lDieRest && v.die != null) {
      var R0 = S.lDieRest;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(R0.x + 0.1, R0.y + 0.45, 0.55, 0.22, 0, 0, 7); ctx.fill();
      lDie(ctx, R0.x, R0.y, 1.05, v.die, R0.rot, 1);
    }
  }
  function lAfterDie() {
    var v = S.view; if (!v) return;
    render();
    /* uma só jogada possível (ou todas iguais): anda sozinho */
    if (v.my && v.rolled && v.moves.length) {
      var ps = v.moves.map(function (k) { return v.pos[v.you][k]; });
      if (ps.every(function (p) { return p === ps[0]; })) setTimeout(function () { if (S.view === v && !S.lMove && !v.afk) send({ t: 'move', k: v.moves[0] }); }, 700);
    }
  }
  function lFrame() {
    requestAnimationFrame(lFrame);
    if (S.game !== 'ludo' || S.screen !== 'game' || !S.view || S.view.game !== 'ludo') return;
    var A = S.lMove;
    if (A) {
      var now = performance.now(), tt = now - A.t0, step = Math.floor(tt / A.sd);
      if (step < A.path.length - 1) {
        var f = (tt % A.sd) / A.sd, a = A.path[step], b = A.path[step + 1];
        A.cur = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.sin(f * Math.PI) * 0.45];
        if (step !== A.lastStep) { A.lastStep = step; knock(0, 1500, 0.03, 0.25, 4, 500); }
      } else if (A.caps && A.caps.length && !A.capDone) {
        var ct = tt - (A.path.length - 1) * A.sd, cf = Math.min(1, ct / 650);
        A.cur = A.path[A.path.length - 1].concat([0]);
        if (!A.capSnd) { A.capSnd = 1; sfx('attack'); knock(0, 900, 0.06, 0.6, 3, 200); }
        A.capCur = {};
        A.caps.forEach(function (cp) {
          var c2 = S.view.colors[cp[0]], s0 = lPt(c2, cp[2], cp[1]), s1 = lPt(c2, -1, cp[1]);
          A.capCur[cp[0] + ':' + cp[1]] = [s0[0] + (s1[0] - s0[0]) * cf, s0[1] + (s1[1] - s0[1]) * cf, Math.sin(cf * Math.PI) * 2.2];
        });
        if (cf >= 1) A.capDone = true;
      } else {
        S.lMove = null; knock(0, 1200, 0.05, 0.45, 3, 300);
        if (A.home) [523, 659, 784].forEach(function (fq, i2) { tone(i2 * 0.1, fq, 0.2, 0.06, 'triangle'); });
        render();
        var v = S.view; if (v.over) overSound(v); else if (v.my && !v.local) sfx('ping', 0.1);
      }
    }
    lDraw();
  }
  requestAnimationFrame(lFrame);
  /* começa as animações a partir do efeito recebido */
  function lStartFx(f, v) {
    var x = f.x || {};
    if (f.k === 'roll') {
      var r = lRot(v), c = v.colors[x.who], b = LBASE[c], corner = [b[0] + (b[0] ? 6.5 : -0.5), b[1] + (b[1] ? 6.5 : -0.5)];
      var s0 = lRotPt(corner[0], corner[1], r), rest = lDieRest(v, x.who), e0 = lRotPt(rest[0], rest[1], r);
      S.lDie = { t0: performance.now(), dur: 1400, sx: s0[0], sy: s0[1], ex: e0[0], ey: e0[1], v: x.v, rot: (Math.random() - 0.5) * 0.6 };
      S.lDieRest = null;
      [0.18, 0.55, 0.85, 1.12].forEach(function (t, i) { knock(t, 1600 - i * 150, 0.045, 0.55 - i * 0.1, 3.5, 260); });
      if (x.none) toast('🎲 <b>' + esc(v.names[x.who]) + '</b> tirou ' + x.v + ' e não tem jogada', 1450, 2200);
    } else if (f.k === 'move') {
      var path = [];
      if (x.from < 0) path = [lPt(x.c, -1, x.k), lPt(x.c, 0, x.k)];
      else for (var p = x.from; p <= x.to; p++) path.push(lPt(x.c, p, x.k));
      S.lMove = { t0: performance.now(), sd: x.from < 0 ? 420 : 260, path: path, pl: x.who, k: x.k, caps: x.caps || [], cur: path[0].concat([0]), lastStep: -1, home: x.to === 56 };
    } else if (f.k === 'start') { S.lDie = null; S.lDieRest = null; S.lMove = null; }
  }
  function lH() {
    var v = S.view, n = v.names.length, r = lRot(v);
    var CORNER = [[10, 20], [90, 20], [90, 80], [10, 80]];
    var h = '<div class="utable ltable"><div class="felt lfelt"></div><canvas class="ludo"></canvas>';
    v.names.forEach(function (nm, i) {
      var c = v.colors[i], b = LBASE[c], q = lRotPt(b[0] + 3, b[1] + 3, r), ci = (q[0] < 7.5 ? (q[1] < 7.5 ? 0 : 3) : (q[1] < 7.5 ? 1 : 2)), pos = CORNER[ci];
      var home = v.pos[i].filter(function (p) { return p === 56; }).length, base = v.pos[i].filter(function (p) { return p < 0; }).length;
      h += '<div class="seat' + (i === v.turn && !v.over ? ' on' : '') + (i === v.you ? ' me' : '') + (pos[1] < 50 ? ' stop' : '') + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%;border-left:5px solid ' + LCOL[c] + '">' +
        '<b>' + (i === v.you ? 'Você' : esc(nm)) + '</b><small>' + LCN[c] + '<br>' + home + '/4 no centro' + (base ? '<br>' + base + ' na base' : '') + '</small></div>';
    });
    h += '</div>';
    /* enquanto o dado gira, não revela o resultado nem quem joga em seguida */
    var busy = !!S.lDie;
    h += '<div class="st">' + (busy ? '🎲 Jogando o dado…' : esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>Sua vez!</b>' : 'Vez de ' + esc(v.names[v.turn]))) + '</div>';
    if (busy) { /* sem dica nem botão até o dado parar */ }
    else if (v.my && !v.over) h += v.rolled ? '<p class="mut" style="margin:0">Clique no peão que pisca para andar ' + v.die + (v.die > 1 ? ' casas' : ' casa') + '.</p>'
      : '<button data-a="lroll" class="pri" style="font-size:16px;padding:10px 26px">🎲 Jogar o dado</button>';
    if (!v.over && n === 2) h += '<button data-a="resign">Desistir</button>';
    if (v.over && !S.lMove) h += '<div class="ov late"><div class="card"><h2>' + esc(v.names[v.over.winner]) + ' venceu! 🎲</h2><p class="mut">' +
      esc(v.over.why === 'desistiu' ? 'O adversário desistiu.' : 'Levou os 4 peões ao centro.') + '</p>' + nextBtn('Jogar de novo') + '</div></div>';
    return h;
  }
  /* clique no tabuleiro: escolhe o peão */
  mainEl.addEventListener('click', function (e) {
    if (S.game !== 'ludo' || !S.view || S.lMove || S.lDie) return;
    var cv = e.target.closest && e.target.closest('canvas.ludo'); if (!cv) return;
    var v = S.view; if (!v.my) return;
    if (!v.rolled) { send({ t: 'roll' }); return; }
    var rc = cv.getBoundingClientRect(), s = rc.width / 15, x = (e.clientX - rc.left) / s, y = (e.clientY - rc.top) / s, best = null, bd = 0.7;
    (S.lHits || []).forEach(function (o) {
      if (o.pl !== v.you || v.moves.indexOf(o.k) < 0) return;
      var d = Math.hypot(o.x - x, o.y - 0.06 - y); if (d < bd) { bd = d; best = o; }
    });
    if (best) send({ t: 'move', k: best.k }); else sfx('nope');
  });
  /* máquina */
  function lBotDelay() {
    var f = FX || {}, x = f.x || {};
    if (f.k === 'roll') return 1400 + 900;
    if (f.k === 'move') return (x.from < 0 ? 420 : (x.to - x.from) * 260) + (x.caps && x.caps.length ? 700 : 0) + 900;
    return 1000;
  }
  function botLudo(t, Lv) {
    if (!L.rolled) return { t: 'roll' };
    var mv = lMoves(t, L.die); if (!mv.length) return null;
    if (Lv === 'facil') return { t: 'move', k: mv[Math.floor(Math.random() * mv.length)] };
    var c = L.colors[t];
    var best = pickBest(mv, function (k) {
      var from = L.pos[t][k], to = from < 0 ? 0 : from + L.die, ti = lTrackIdx(c, to), s = 0;
      if (from < 0) s += 50;
      if (to === 56) s += 80;
      if (to > 50 && from <= 50) s += 40;
      if (ti >= 0) {
        L.pos.forEach(function (ps, j) { if (j === t) return; ps.forEach(function (pp) { if (lTrackIdx(L.colors[j], pp) === ti && LSAFE.indexOf(ti) < 0) s += 100; }); });
        if (LSAFE.indexOf(ti) >= 0) s += 20;
        /* perigo: adversário até 6 casas atrás */
        L.pos.forEach(function (ps, j) { if (j === t) return; ps.forEach(function (pp) { var oi = lTrackIdx(L.colors[j], pp); if (oi >= 0 && LSAFE.indexOf(ti) < 0) { var dd = (ti - oi + 52) % 52; if (dd > 0 && dd <= 6) s -= Lv === 'dificil' ? 35 : 20; } }); });
      }
      var fi = lTrackIdx(c, from);
      if (fi >= 0 && LSAFE.indexOf(fi) < 0) L.pos.forEach(function (ps, j) { if (j === t) return; ps.forEach(function (pp) { var oi = lTrackIdx(L.colors[j], pp); if (oi >= 0) { var dd = (fi - oi + 52) % 52; if (dd > 0 && dd <= 6) s += Lv === 'dificil' ? 25 : 10; } }); });
      return s + (from < 0 ? 0 : from) / 10;
    });
    return { t: 'move', k: best };
  }

  /* =====================================================================
     BARREIRAS (jogo de bloqueio 9x9) — cada um leva o peão ao outro lado;
     na vez, anda o peão OU coloca uma barreira (sem fechar o caminho de ninguém)
     ===================================================================== */
  var BN = 9, BW = 8, BWALLS = 10;
  var BCOL = ['#f2f2ee', '#3a3a44'], BRING = ['#c9c9c0', '#1c1c22'];
  var BR = null;
  /* paredes: h[x+y*8] bloqueia entre as linhas y e y+1 nas colunas x e x+1; v[x+y*8] entre as colunas x e x+1 nas linhas y e y+1 */
  function bqBlocked(h, v, c, r, dc, dr) {
    if (dr === 1) return r >= BN - 1 || (c < BW && h[c + r * BW]) || (c > 0 && h[c - 1 + r * BW]);
    if (dr === -1) return r <= 0 || (c < BW && h[c + (r - 1) * BW]) || (c > 0 && h[c - 1 + (r - 1) * BW]);
    if (dc === 1) return c >= BN - 1 || (r < BW && v[c + r * BW]) || (r > 0 && v[c + (r - 1) * BW]);
    return c <= 0 || (r < BW && v[c - 1 + r * BW]) || (r > 0 && v[c - 1 + (r - 1) * BW]);
  }
  var BDIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function bqGoal(pl) { return pl === 0 ? 0 : BN - 1; }
  /* menor número de passos até a linha de chegada (ignora o outro peão) */
  function bqDist(h, v, pos, pl, path) {
    var goal = bqGoal(pl), seen = new Int16Array(BN * BN).fill(-1), q = [pos[0] + pos[1] * BN], prev = path ? new Int16Array(BN * BN).fill(-1) : null;
    seen[q[0]] = 0;
    for (var qi = 0; qi < q.length; qi++) {
      var cur = q[qi], c = cur % BN, r = (cur / BN) | 0;
      if (r === goal) {
        if (path) { for (var k = cur; k >= 0; k = prev[k]) path.unshift(k); }
        return seen[cur];
      }
      for (var d = 0; d < 4; d++) {
        var dc = BDIRS[d][0], dr = BDIRS[d][1];
        if (bqBlocked(h, v, c, r, dc, dr)) continue;
        var n = cur + dc + dr * BN; if (seen[n] >= 0) continue;
        seen[n] = seen[cur] + 1; if (prev) prev[n] = cur; q.push(n);
      }
    }
    return -1;
  }
  /* casas para onde o peão pode ir (com pulos) */
  function bqMoves(h, v, P, pl) {
    var me = P[pl], op = P[1 - pl], out = [];
    BDIRS.forEach(function (dd) {
      var dc = dd[0], dr = dd[1];
      if (bqBlocked(h, v, me[0], me[1], dc, dr)) return;
      var nc = me[0] + dc, nr = me[1] + dr;
      if (nc !== op[0] || nr !== op[1]) { out.push([nc, nr]); return; }
      if (!bqBlocked(h, v, nc, nr, dc, dr)) { out.push([nc + dc, nr + dr, 1]); return; }
      /* barreira atrás do adversário: pulo na diagonal */
      [[dr, dc], [-dr, -dc]].forEach(function (s) {
        if (!bqBlocked(h, v, nc, nr, s[0], s[1])) out.push([nc + s[0], nr + s[1], 1]);
      });
    });
    return out;
  }
  function bqWallFree(h, v, o, x, y) {
    if (x < 0 || y < 0 || x >= BW || y >= BW) return false;
    var i = x + y * BW;
    if (h[i] || v[i]) return false;
    if (o === 'h') return !(x > 0 && h[i - 1]) && !(x < BW - 1 && h[i + 1]);
    return !(y > 0 && v[i - BW]) && !(y < BW - 1 && v[i + BW]);
  }
  function bqWallOk(h, v, P, o, x, y) {
    if (!bqWallFree(h, v, o, x, y)) return false;
    var i = x + y * BW, A = o === 'h' ? h : v; A[i] = 1;
    var ok = bqDist(h, v, P[0], 0) >= 0 && bqDist(h, v, P[1], 1) >= 0;
    A[i] = 0; return ok;
  }
  function bqNew() {
    S.bqFirst = S.bqFirst == null ? 0 : 1 - S.bqFirst;
    BR = { P: [[4, 8], [4, 0]], h: new Array(64).fill(0), v: new Array(64).fill(0), left: [BWALLS, BWALLS], turn: S.bqFirst, over: null, n: 0,
      log: pnames()[S.bqFirst] + ' começa', last: null };
    fx('start'); broadcast();
  }
  function bqAct(i, d) {
    if (!BR) return;
    var nm = pnames();
    if (d.t === 'resign' && !BR.over) { BR.over = { winner: 1 - i, why: 'desistiu' }; BR.log = nm[i] + ' desistiu'; fx('resign'); broadcast(); return; }
    if (BR.over || BR.turn !== i) return;
    if (d.t === 'move') {
      var mv = bqMoves(BR.h, BR.v, BR.P, i).filter(function (m) { return m[0] === d.c && m[1] === d.r; })[0];
      if (!mv) return;
      var from = BR.P[i].slice();
      BR.P[i] = [d.c, d.r]; BR.n++;
      BR.last = { k: 'move', who: i, from: from, to: [d.c, d.r] };
      if (d.r === bqGoal(i)) { BR.over = { winner: i, why: 'chegou ao outro lado' }; BR.log = nm[i] + ' atravessou o tabuleiro!'; }
      else { BR.log = nm[i] + (mv[2] ? ' pulou o adversário' : ' andou'); BR.turn = 1 - i; }
      if (!BR.over && BR.n >= 400) { BR.over = { winner: null, why: 'limite de jogadas' }; BR.log = 'Empate por limite de jogadas'; }
      fx('move', { who: i, from: from, to: [d.c, d.r], jump: !!mv[2] }); broadcast(); return;
    }
    if (d.t === 'wall') {
      var o = d.o === 'v' ? 'v' : 'h', x = d.x | 0, y = d.y | 0;
      if (BR.left[i] <= 0 || !bqWallOk(BR.h, BR.v, BR.P, o, x, y)) return;
      (o === 'h' ? BR.h : BR.v)[x + y * BW] = i + 1; BR.left[i]--; BR.n++;
      BR.last = { k: 'wall', who: i, o: o, x: x, y: y };
      BR.log = nm[i] + ' colocou uma barreira (' + BR.left[i] + ' restante' + (BR.left[i] === 1 ? '' : 's') + ')';
      BR.turn = 1 - i;
      fx('wall', { who: i, o: o, x: x, y: y, left: BR.left[i] }); broadcast();
    }
  }
  function bqView(i) {
    return { t: 'state', game: 'barreira', you: i, my: !BR.over && BR.turn === i, names: pnames(), P: BR.P, h: BR.h, v: BR.v, left: BR.left, turn: BR.turn,
      over: BR.over, log: BR.log, last: BR.last, fx: FX };
  }

  /* ---------- máquina ---------- */
  function bqEval(h, v, P, left, pl) {
    var me = bqDist(h, v, P[pl], pl), op = bqDist(h, v, P[1 - pl], 1 - pl);
    if (me === 0) return 1000; if (op === 0) return -1000;
    return (op - me) * 10 + (left[pl] - left[1 - pl]) * 1.5;
  }
  /* barreiras que tocam o caminho mais curto de alguém (para não testar as 128) */
  function bqWallCands(h, v, P, target) {
    var path = []; bqDist(h, v, P[target], target, path);
    var set = {}, out = [];
    for (var k = 0; k + 1 < path.length; k++) {
      var a = path[k], b = path[k + 1], ac = a % BN, ar = (a / BN) | 0, bc = b % BN, br = (b / BN) | 0;
      var cand = ac === bc ? [['h', ac, Math.min(ar, br)], ['h', ac - 1, Math.min(ar, br)]] : [['v', Math.min(ac, bc), ar], ['v', Math.min(ac, bc), ar - 1]];
      cand.forEach(function (w) { var key = w.join(); if (!set[key] && bqWallOk(h, v, P, w[0], w[1], w[2])) { set[key] = 1; out.push(w); } });
    }
    return out;
  }
  function bqApply(st, pl, m) {
    var n = { h: st.h.slice(), v: st.v.slice(), P: [st.P[0].slice(), st.P[1].slice()], left: st.left.slice() };
    if (m[0] === 'm') n.P[pl] = [m[1], m[2]]; else { (m[0] === 'h' ? n.h : n.v)[m[1] + m[2] * BW] = 1; n.left[pl]--; }
    return n;
  }
  function bqOptions(st, pl) {
    var opts = bqMoves(st.h, st.v, st.P, pl).map(function (m) { return ['m', m[0], m[1]]; });
    if (st.left[pl] > 0) opts = opts.concat(bqWallCands(st.h, st.v, st.P, 1 - pl));
    return opts;
  }
  function botBarreira(t, Lv) {
    var st = { h: BR.h, v: BR.v, P: BR.P, left: BR.left };
    var moves = bqMoves(st.h, st.v, st.P, t), path = [];
    bqDist(st.h, st.v, st.P[t], t, path);
    var stepTo = function () { /* casa do caminho mais curto (ou o melhor pulo) */
      return pickBest(moves, function (m) { var n = bqApply(st, t, ['m', m[0], m[1]]); return -bqDist(n.h, n.v, n.P[t], t); }, 0.3);
    };
    var toAct = function (m) { return m[0] === 'm' ? { t: 'move', c: m[1], r: m[2] } : { t: 'wall', o: m[0], x: m[1], y: m[2] }; };
    if (Lv === 'facil') {
      var opD = bqDist(st.h, st.v, st.P[1 - t], 1 - t);
      if (st.left[t] > 0 && (Math.random() < 0.22 || opD <= 1)) {
        var wc = bqWallCands(st.h, st.v, st.P, 1 - t); if (wc.length) return toAct(wc[Math.floor(Math.random() * wc.length)]);
      }
      var s0 = stepTo(); return s0 ? { t: 'move', c: s0[0], r: s0[1] } : null;
    }
    var opts = bqOptions(st, t);
    var best = pickBest(opts, function (m) {
      var n = bqApply(st, t, m), sc = bqEval(n.h, n.v, n.P, n.left, t);
      if (Lv === 'dificil' && sc < 900) {
        /* resposta do adversário: o pior caso para mim */
        var worst = Infinity;
        bqOptions(n, 1 - t).forEach(function (r) { var n2 = bqApply(n, 1 - t, r), s2 = bqEval(n2.h, n2.v, n2.P, n2.left, t); if (s2 < worst) worst = s2; });
        sc = sc * 0.35 + worst * 0.65;
      }
      if (m[0] === 'm') sc += 0.8; /* em empate, prefere andar e guardar barreiras */
      return sc;
    }, Lv === 'medio' ? 2.5 : 0.4);
    return best ? toAct(best) : null;
  }
  function bqBotDelay() {
    var f = FX || {};
    return f.k === 'wall' ? 1700 : f.k === 'move' ? 1300 : 1100;
  }

  /* ---------- desenho ---------- */
  var BU = 1, BG = 0.24, BM = 0.45, BTR = 1.25; /* casa, ranhura, margem, bandeja */
  function bqSize() { return BN * BU + (BN - 1) * BG + 2 * BM; }
  function bqCellXY(c, r) { return [BM + c * (BU + BG) + BU / 2, BTR + BM + r * (BU + BG) + BU / 2]; }
  /* linha de grade (entre casas) k -> coordenada */
  function bqGrid(k) { return BM + k * (BU + BG) - BG; }
  function bqWallRect(o, x, y) {
    var len = 2 * BU + BG;
    if (o === 'h') return { x: BM + x * (BU + BG), y: BTR + bqGrid(y + 1), w: len, hh: BG, cx: BM + x * (BU + BG) + len / 2, cy: BTR + bqGrid(y + 1) + BG / 2 };
    return { x: bqGrid(x + 1), y: BTR + BM + y * (BU + BG), w: BG, hh: len, cx: bqGrid(x + 1) + BG / 2, cy: BTR + BM + y * (BU + BG) + len / 2 };
  }
  function bqFlip(v) { return v.you === 1; }
  /* coordenadas da tela (unidades) para o tabuleiro sem rotação */
  function bqUn(v, x, y) { if (!bqFlip(v)) return [x, y]; var S2 = bqSize(); return [S2 - x, S2 + 2 * BTR - y]; }
  function bqTrayPt(v, who, k) {
    /* bandeja: a minha fica embaixo, a do adversário em cima (na tela) */
    var S2 = bqSize(), mine = who === v.you, step = (S2 - 2 * BM) / BWALLS;
    var x = BM + step * (k + 0.5), y = mine ? BTR + S2 + BTR / 2 : BTR / 2;
    return bqUn(v, x, y); /* devolve no sistema sem rotação (desenho aplica a rotação) */
  }
  function bqDraw() {
    var cv = mainEl.querySelector('canvas.barr'); if (!cv || !S.view || S.view.game !== 'barreira') return;
    var v = S.view, dpr = window.devicePixelRatio || 1, rw = cv.clientWidth; if (!rw) return;
    var S2 = bqSize(), TH = S2 + 2 * BTR, w = Math.round(rw * dpr), hh = Math.round(w * TH / S2);
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    /* bandejas: um fundo escuro discreto */
    var ctx = cv.getContext('2d'), sc = w / S2, now = performance.now(), A = S.bqA;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, hh);
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    if (bqFlip(v)) { ctx.translate(S2, TH); ctx.rotate(Math.PI); }
    /* tabuleiro de madeira */
    ctx.fillStyle = 'rgba(0,0,0,.4)'; qRR(ctx, 0.08, BTR + 0.14, S2, S2, 0.35); ctx.fill();
    ctx.fillStyle = '#2b2a29'; qRR(ctx, 0, BTR, S2, S2, 0.35); ctx.fill();
    var moves = v.my && !A && !v.over ? bqMoves(v.h, v.v, v.P, v.you) : [];
    for (var r = 0; r < BN; r++) for (var c = 0; c < BN; c++) {
      var p = bqCellXY(c, r);
      /* casa de saída de cada um fica com a cor do jogador */
      ctx.fillStyle = r === BN - 1 ? '#5a3434' : r === 0 ? '#3b4a32' : '#1f1e1d'; qRR(ctx, p[0] - BU / 2, p[1] - BU / 2, BU, BU, 0.1); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.035)'; qRR(ctx, p[0] - BU / 2, p[1] - BU / 2, BU, 0.12, 0.05); ctx.fill();
    }
    /* destinos possíveis */
    moves.forEach(function (m) {
      var p = bqCellXY(m[0], m[1]), pul = 0.18 + 0.05 * Math.sin(now / 180);
      var mc = v.you === 0 ? '228,72,72' : '84,196,88';
      ctx.fillStyle = 'rgba(' + mc + ',.18)'; qRR(ctx, p[0] - BU / 2, p[1] - BU / 2, BU, BU, 0.1); ctx.fill();
      ctx.fillStyle = 'rgba(' + mc + ',.8)'; ctx.beginPath(); ctx.arc(p[0], p[1], pul, 0, 7); ctx.fill();
    });
    /* bandejas com as barreiras que sobram */
    [0, 1].forEach(function (who) {
      var n = v.left[who] + (A && A.k === 'wall' && A.who === who ? 1 : 0);
      for (var k = 0; k < n; k++) { if (A && A.k === 'wall' && A.who === who && k === n - 1) continue; var tp = bqTrayPt(v, who, k); bqWallShape(ctx, tp[0] - BG / 2, tp[1] - 0.45, BG, 0.9, who); }
    });
    /* barreiras no tabuleiro */
    for (var i = 0; i < 64; i++) {
      var x = i % BW, y = (i / BW) | 0;
      ['h', 'v'].forEach(function (o) {
        if (!(o === 'h' ? v.h : v.v)[i]) return;
        if (A && A.k === 'wall' && A.o === o && A.x === x && A.y === y) return;
        var R0 = bqWallRect(o, x, y);
        bqWallShape(ctx, R0.x, R0.y, R0.w, R0.hh, (o === 'h' ? v.h : v.v)[i] - 1);
      });
    }
    /* barreira fantasma sob o mouse */
    var Gh = S.bqGhost;
    if (Gh && v.my && !A && !v.over) {
      var RG = bqWallRect(Gh.o, Gh.x, Gh.y);
      ctx.globalAlpha = 0.55; ctx.fillStyle = Gh.ok ? '#3aa45a' : '#d84b3e'; qRR(ctx, RG.x, RG.y, RG.w, RG.hh, 0.06); ctx.fill(); ctx.globalAlpha = 1;
    }
    /* peões */
    [0, 1].forEach(function (pl) {
      var pos = bqCellXY(v.P[pl][0], v.P[pl][1]), lift = 0;
      if (A && A.k === 'move' && A.who === pl) {
        var t = Math.min(1, (now - A.t0) / A.dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var a0 = bqCellXY(A.from[0], A.from[1]), a1 = bqCellXY(A.to[0], A.to[1]);
        pos = [a0[0] + (a1[0] - a0[0]) * e, a0[1] + (a1[1] - a0[1]) * e]; lift = Math.sin(t * Math.PI) * (A.jump ? 0.9 : 0.45);
      }
      bqPawn(ctx, pos[0], pos[1], pl, lift, bqFlip(v), v.turn === pl && !v.over && !A);
    });
    /* barreira voando da bandeja */
    if (A && A.k === 'wall') {
      var t2 = Math.min(1, (now - A.t0) / A.dur), e2 = 1 - Math.pow(1 - t2, 3);
      var tp2 = bqTrayPt(v, A.who, v.left[A.who]), RW = bqWallRect(A.o, A.x, A.y);
      var cx = tp2[0] + (RW.cx - tp2[0]) * e2, cy = tp2[1] + (RW.cy - tp2[1]) * e2 - Math.sin(t2 * Math.PI) * 1.2;
      var wq = BG + (RW.w - BG) * e2, hq = 0.9 + (RW.hh - 0.9) * e2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t2 * Math.PI) * 0.25);
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 0.0; ctx.fillStyle = 'rgba(0,0,0,.25)';
      qRR(ctx, -wq / 2 + 0.1, -hq / 2 + 0.15 + Math.sin(t2 * Math.PI) * 0.6, wq, hq, 0.06); ctx.fill();
      bqWallShape(ctx, -wq / 2, -hq / 2, wq, hq, A.who);
      ctx.restore();
      if (t2 >= 1) { S.bqA = null; knock(0, 700, 0.06, 0.7, 3, 120); knock(0.05, 1300, 0.03, 0.3, 4, 300); render(); var v2 = S.view; if (v2 && v2.my && !v2.local) sfx('ping', 0.1); }
    } else if (A && A.k === 'move' && now - A.t0 >= A.dur) {
      S.bqA = null; knock(0, 1100, 0.05, 0.5, 3, 260); render();
      var v3 = S.view; if (v3 && v3.over) overSound(v3); else if (v3 && v3.my && !v3.local) sfx('ping', 0.1);
    }
  }
  function bqWallShape(ctx, x, y, w, h, who) {
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    if (who === 1) { g.addColorStop(0, '#6fd36a'); g.addColorStop(1, '#2f9a3a'); } else { g.addColorStop(0, '#f2655f'); g.addColorStop(1, '#b8302c'); }
    ctx.fillStyle = g; qRR(ctx, x, y, w, h, Math.min(w, h) * 0.45); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; qRR(ctx, x + Math.min(w, h) * 0.2, y + Math.min(w, h) * 0.15, Math.max(0.01, w - Math.min(w, h) * 0.4), Math.max(0.01, h - Math.min(w, h) * 0.4) * (w > h ? 0.3 : 1), Math.min(w, h) * 0.2); ctx.fill();
  }
  function bqPawn(ctx, x, y, pl, lift, flip, turn) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,' + (0.35 - lift * 0.15) + ')'; ctx.beginPath(); ctx.ellipse(x + 0.04, y + 0.1, 0.36 - lift * 0.08, 0.16, 0, 0, 7); ctx.fill();
    y += flip ? lift : -lift;
    var gr = ctx.createRadialGradient(x - 0.12, y - 0.14, 0.03, x, y, 0.4);
    if (pl === 0) { gr.addColorStop(0, '#ffc2bd'); gr.addColorStop(0.35, '#f05a52'); gr.addColorStop(1, '#a3221d'); }
    else { gr.addColorStop(0, '#c9f7b8'); gr.addColorStop(0.35, '#5cc84f'); gr.addColorStop(1, '#22781f'); }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 0.34, 0, 7); ctx.fill();
    if (turn) { ctx.strokeStyle = 'rgba(242,193,78,' + (0.6 + 0.3 * Math.sin(performance.now() / 200)) + ')'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(x, y, 0.44, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function bqScreen(v, ux, uy) {
    var cv = mainEl.querySelector('canvas.barr'); if (!cv) return null;
    var rc = cv.getBoundingClientRect(), sc = rc.width / bqSize(), q = bqUn(v, ux, uy);
    return [rc.left + q[0] * sc, rc.top + q[1] * sc];
  }
  if (window.__jogosTest) {
    window.__bqCell = function (c, r) { var p = bqCellXY(c, r); return bqScreen(S.view, p[0], p[1]); };
    window.__bqWall = function (o, x, y) { var R0 = bqWallRect(o, x, y); return bqScreen(S.view, R0.cx, R0.cy); };
    window.__bqView = function () { return S.view; };
  }
  function bqFrame() {
    requestAnimationFrame(bqFrame);
    if (S.game !== 'barreira' || S.screen !== 'game' || !S.view || S.view.game !== 'barreira') return;
    bqDraw();
  }
  requestAnimationFrame(bqFrame);
  function bqStartFx(f, v) {
    var x = f.x || {};
    if (f.k === 'start') { S.bqA = null; S.bqGhost = null; S.bqOwn = {}; return; }
    if (f.k === 'move') { S.bqA = { k: 'move', who: x.who, from: x.from, to: x.to, jump: x.jump, t0: performance.now(), dur: x.jump ? 620 : 460 }; swish(0, 0.12, 0.12, 900, 1600); }
    if (f.k === 'wall') { S.bqA = { k: 'wall', who: x.who, o: x.o, x: x.x, y: x.y, t0: performance.now(), dur: 700 }; swish(0, 0.35, 0.18, 600, 1400); }
  }
  function bqH() {
    var v = S.view, opp = 1 - v.you;
    var h = '<div class="utable btable"><div class="felt"></div><canvas class="barr"></canvas>' +
      '<div class="seat' + (v.turn === opp && !v.over ? ' on' : '') + ' stop" style="left:9%;top:18%"><b>' + esc(v.names[opp]) + '</b><small>' + (opp === 0 ? '🔴' : '🟢') + ' ' + v.left[opp] + ' 🧱</small></div>' +
      '<div class="seat me' + (v.turn === v.you && !v.over ? ' on' : '') + '" style="left:9%;top:82%"><b>Você</b><small>' + (v.you === 0 ? '🔴' : '🟢') + ' ' + v.left[v.you] + ' 🧱</small></div></div>';
    h += '<div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>Sua vez!</b> Ande o peão ou coloque uma barreira' : 'Vez de ' + esc(v.names[v.turn])) + '</div>';
    if (v.my && !v.over) h += '<p class="mut" style="margin:2px 0">Clique numa casa marcada para andar. Passe o mouse entre as casas para ver a barreira (verde = pode) e clique para colocar.</p>';
    if (!v.over) h += '<button data-a="resign">Desistir</button>';
    if (v.over && !S.bqA) h += '<div class="ov late"><div class="card"><h2>' + (v.over.winner == null ? 'Empate' : esc(v.names[v.over.winner]) + ' venceu! 🏁') + '</h2><p class="mut">' +
      esc(v.over.why === 'desistiu' ? 'O adversário desistiu.' : v.over.why === 'chegou ao outro lado' ? 'Chegou primeiro ao outro lado do tabuleiro.' : 'Limite de jogadas.') + '</p>' + nextBtn('Jogar de novo') + '</div></div>';
    return h;
  }
  /* mouse: barreira fantasma e cliques */
  function bqHit(e) {
    var cv = mainEl.querySelector('canvas.barr'); if (!cv) return null;
    var rc = cv.getBoundingClientRect(), S2 = bqSize(), sc = rc.width / S2, v = S.view;
    var q = bqUn(v, (e.clientX - rc.left) / sc, (e.clientY - rc.top) / sc), x = q[0] - BM, y = q[1] - BTR - BM, pitch = BU + BG;
    /* casa */
    var c = Math.floor(x / pitch), r = Math.floor(y / pitch);
    var fx2 = x - c * pitch, fy2 = y - r * pitch; /* posição dentro da casa (0..BU) */
    /* interseção mais próxima (linhas 1..8) */
    var ix = Math.round((x + BG / 2) / pitch), iy = Math.round((y + BG / 2) / pitch);
    var gx = ix * pitch - BG / 2, gy = iy * pitch - BG / 2, dx = Math.abs(x - gx), dy = Math.abs(y - gy);
    var near = Math.min(dx, dy) < BG / 2 + 0.16;
    if (near && ix >= 1 && ix <= 8 && iy >= 1 && iy <= 8) {
      /* longe da interseção na direção da ranhura -> orientação */
      var o = dy < dx ? 'h' : 'v', wx, wy;
      if (o === 'h') { wy = iy - 1; wx = Math.max(0, Math.min(7, Math.round((x - pitch + BG / 2) / pitch))); }
      else { wx = ix - 1; wy = Math.max(0, Math.min(7, Math.round((y - pitch + BG / 2) / pitch))); }
      return { wall: { o: o, x: wx, y: wy } };
    }
    if (c >= 0 && c < BN && r >= 0 && r < BN && fx2 <= BU + 0.05 && fy2 <= BU + 0.05) return { cell: [c, r] };
    return null;
  }
  mainEl.addEventListener('pointermove', function (e) {
    if (S.game !== 'barreira' || !S.view || S.view.game !== 'barreira' || e.pointerType === 'touch') return;
    var v = S.view; if (!v.my || v.over || !v.left[v.you]) { S.bqGhost = null; return; }
    var hcv = e.target.closest && e.target.closest('canvas.barr'); if (!hcv) { S.bqGhost = null; return; }
    var hit = bqHit(e);
    S.bqGhost = hit && hit.wall ? { o: hit.wall.o, x: hit.wall.x, y: hit.wall.y, ok: bqWallOk(v.h.slice(), v.v.slice(), v.P, hit.wall.o, hit.wall.x, hit.wall.y) } : null;
    hcv.style.cursor = S.bqGhost ? (S.bqGhost.ok ? 'copy' : 'not-allowed') : 'pointer';
  });
  mainEl.addEventListener('pointerleave', function () { S.bqGhost = null; });
  mainEl.addEventListener('click', function (e) {
    if (S.game !== 'barreira' || !S.view || S.view.game !== 'barreira' || S.bqA) return;
    var cv = e.target.closest && e.target.closest('canvas.barr'); if (!cv) return;
    var v = S.view; if (!v.my || v.over) return;
    var hit = bqHit(e); if (!hit) return;
    if (hit.wall) {
      if (!v.left[v.you]) { toast('Você não tem mais barreiras', 0, 1500); sfx('nope'); return; }
      var w = hit.wall, ok = bqWallOk(v.h.slice(), v.v.slice(), v.P, w.o, w.x, w.y);
      if (!ok) { sfx('nope'); toast(bqWallFree(v.h, v.v, w.o, w.x, w.y) ? 'Essa barreira fecharia o caminho de alguém' : 'Não cabe barreira aí', 0, 1600); return; }
      if (e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) {
        var G0 = S.bqGhost; if (!G0 || G0.o !== w.o || G0.x !== w.x || G0.y !== w.y) { S.bqGhost = { o: w.o, x: w.x, y: w.y, ok: true }; return; }
      }
      S.bqGhost = null; send({ t: 'wall', o: w.o, x: w.x, y: w.y }); return;
    }
    var mv = bqMoves(v.h, v.v, v.P, v.you).filter(function (m) { return m[0] === hit.cell[0] && m[1] === hit.cell[1]; })[0];
    if (mv) send({ t: 'move', c: mv[0], r: mv[1] }); else if (hit.cell[0] !== v.P[v.you][0] || hit.cell[1] !== v.P[v.you][1]) sfx('nope');
  });

  /* =====================================================================
     BATALHA NAVAL (2 jogadores) — frotas secretas no host, tiros com animação
     ===================================================================== */
  var NVS = [{ n: 'Porta-aviões', len: 5 }, { n: 'Encouraçado', len: 4 }, { n: 'Cruzador', len: 3 }, { n: 'Submarino', len: 3 }, { n: 'Destróier', len: 2 }];
  function nvCells(len, c, horiz) { var x = c % 10, y = (c / 10) | 0, out = []; for (var k = 0; k < len; k++) { var nx = horiz ? x + k : x, ny = horiz ? y : y + k; if (nx > 9 || ny > 9) return null; out.push(ny * 10 + nx); } return out; }
  function nvFleetOk(ships) {
    if (!Array.isArray(ships) || ships.length !== NVS.length) return false;
    var used = {};
    return ships.every(function (s, k) {
      var cs = s && s.cells; if (!Array.isArray(cs) || cs.length !== NVS[k].len) return false;
      cs = cs.map(Number).sort(function (a, b) { return a - b; });
      var horiz = cs[1] - cs[0] === 1;
      for (var j = 0; j < cs.length; j++) {
        if (!(cs[j] >= 0 && cs[j] < 100) || used[cs[j]]) return false;
        if (j && cs[j] - cs[j - 1] !== (horiz ? 1 : 10)) return false;
        if (horiz && ((cs[j] / 10) | 0) !== ((cs[0] / 10) | 0)) return false;
      }
      cs.forEach(function (c) { used[c] = 1; }); return true;
    });
  }
  function nvRandom() {
    for (var tries = 0; tries < 200; tries++) {
      var used = {}, ok = true, ships = [];
      for (var k = 0; k < NVS.length && ok; k++) {
        var placed = false;
        for (var t = 0; t < 200 && !placed; t++) {
          var h = Math.random() < 0.5, cs = nvCells(NVS[k].len, Math.floor(Math.random() * 100), h);
          if (cs && cs.every(function (c) { return !used[c]; })) { cs.forEach(function (c) { used[c] = 1; }); ships.push({ cells: cs, h: h }); placed = true; }
        }
        ok = placed;
      }
      if (ok) return ships;
    }
    return null;
  }
  function nvNew() {
    NV = { phase: 'place', fleets: [null, null], shots: [new Array(100).fill(0), new Array(100).fill(0)], turn: Math.random() < 0.5 ? 0 : 1, over: null, log: 'Arrumem suas frotas', last: null };
    S.players.forEach(function (p, i) { if (p.bot) NV.fleets[i] = nvRandom().map(function (s) { return { cells: s.cells, hits: 0 }; }); });
    fx('start'); broadcast();
  }
  function nvShipAt(f, c) { for (var k = 0; k < f.length; k++) if (f[k].cells.indexOf(c) >= 0) return k; return -1; }
  function nvAct(i, d) {
    if (!NV) return;
    var nm = pnames();
    if (d.t === 'resign' && !NV.over) { NV.over = { winner: 1 - i, why: 'desistiu' }; NV.log = nm[i] + ' desistiu'; fx('resign'); broadcast(); return; }
    if (NV.over) return;
    if (d.t === 'fleet' && NV.phase === 'place') {
      if (!nvFleetOk(d.ships)) return;
      NV.fleets[i] = d.ships.map(function (s) { return { cells: s.cells.map(Number), hits: 0 }; });
      if (NV.fleets[0] && NV.fleets[1]) { NV.phase = 'battle'; NV.log = 'Frotas prontas! ' + nm[NV.turn] + ' atira primeiro'; fx('battle'); }
      else NV.log = nm[i] + ' está pronto';
      broadcast(); return;
    }
    if (d.t === 'shoot' && NV.phase === 'battle' && NV.turn === i) {
      var c = d.c | 0; if (c < 0 || c > 99 || NV.shots[i][c]) return;
      var F = NV.fleets[1 - i], k = nvShipAt(F, c), sunk = null;
      if (k >= 0) {
        NV.shots[i][c] = 2; F[k].hits++;
        if (F[k].hits === F[k].cells.length) sunk = k;
        NV.log = nm[i] + (sunk != null ? ' afundou o ' + NVS[sunk].n + '!' : ' acertou! Atira de novo');
        if (F.every(function (s) { return s.hits === s.cells.length; })) { NV.over = { winner: i, why: 'afundou toda a frota' }; NV.log = nm[i] + ' afundou toda a frota!'; }
      } else { NV.shots[i][c] = 1; NV.log = nm[i] + ' errou: água'; NV.turn = 1 - i; }
      NV.last = { who: i, c: c, hit: k >= 0, sunk: sunk };
      fx('shot', { who: i, c: c, hit: k >= 0, sunk: sunk }); broadcast();
    }
  }
  function nvView(i) {
    var o = 1 - i, mine = NV.fleets[i], theirs = NV.fleets[o];
    return { t: 'state', game: 'naval', you: i, my: !NV.over && NV.phase === 'battle' && NV.turn === i, names: pnames(), phase: NV.phase, turn: NV.turn,
      ready: [!!NV.fleets[0], !!NV.fleets[1]], fleet: mine ? mine.map(function (s) { return { cells: s.cells, hits: s.hits }; }) : null,
      myShots: NV.shots[i], theirShots: NV.shots[o],
      sunkTheirs: theirs ? theirs.map(function (s, k) { return s.hits === s.cells.length ? { k: k, cells: s.cells } : null; }).filter(Boolean) : [],
      leftTheirs: theirs ? theirs.filter(function (s) { return s.hits < s.cells.length; }).length : 5,
      over: NV.over, log: NV.log, last: NV.last, fx: FX,
      /* no fim, mostra onde estavam os navios do outro */
      reveal: NV.over && theirs ? theirs.map(function (s) { return s.cells; }) : null };
  }
  /* máquina: caça e alvo; no difícil, mapa de probabilidade */
  function botNaval(t, Lv) {
    if (NV.phase !== 'battle') return null;
    var sh = NV.shots[t], F = NV.fleets[1 - t], free = [];
    for (var c = 0; c < 100; c++) if (!sh[c]) free.push(c);
    if (Lv === 'facil' && Math.random() < 0.6) return { t: 'shoot', c: free[Math.floor(Math.random() * free.length)] };
    /* casas acertadas de navios ainda não afundados */
    var sunkCells = {}; F.forEach(function (s) { if (s.hits === s.cells.length) s.cells.forEach(function (x) { sunkCells[x] = 1; }); });
    var open = []; for (c = 0; c < 100; c++) if (sh[c] === 2 && !sunkCells[c]) open.push(c);
    var alive = F.filter(function (s) { return s.hits < s.cells.length; }).map(function (s) { return s.cells.length; });
    var score = new Array(100).fill(0);
    alive.forEach(function (len) {
      for (var st = 0; st < 100; st++) [true, false].forEach(function (h) {
        var cs = nvCells(len, st, h); if (!cs) return;
        var bad = false, hits = 0;
        cs.forEach(function (x) { if (sh[x] === 1 || sunkCells[x]) bad = true; if (sh[x] === 2 && !sunkCells[x]) hits++; });
        if (bad || (open.length && !hits)) return;
        cs.forEach(function (x) { if (!sh[x]) score[x] += 1 + hits * (Lv === 'dificil' ? 12 : 8); });
      });
    });
    if (!open.length && Lv !== 'dificil') free.forEach(function (x) { if ((x % 10 + ((x / 10) | 0)) % 2) score[x] *= 0.3; });
    var best = pickBest(free, function (x) { return score[x]; }, Lv === 'medio' ? 1.5 : 0.2);
    return { t: 'shoot', c: best };
  }
  function nvBotDelay() { var f = FX || {}; return f.k === 'shot' ? 1900 : 1200; }

  /* ---------- tela ---------- */
  function nvPlaceInit(force) {
    if (S.nvP && !force) return;
    var r = nvRandom();
    S.nvP = { ships: r.map(function (s) { return { cells: s.cells, h: s.h }; }), sel: -1, h: true, hover: -1 };
  }
  function nvGrid(kind, v) {
    /* kind: 'enemy' (onde eu atiro) ou 'mine' (meu mar) ou 'place' */
    var h = '<div class="nvg ' + kind + '">', A = S.nvA, P = S.nvP;
    var shipOf = {}, shipCls = {};
    if (kind === 'place') P.ships.forEach(function (s, k) { if (s.cells) s.cells.forEach(function (c, j) { shipOf[c] = k; shipCls[c] = nvPart(s.cells, j); }); });
    else if (kind === 'mine' && v.fleet) v.fleet.forEach(function (s, k) { s.cells.forEach(function (c, j) { shipOf[c] = k; shipCls[c] = nvPart(s.cells, j); }); });
    else if (kind === 'enemy') {
      v.sunkTheirs.forEach(function (s) { s.cells.forEach(function (c, j) { shipOf[c] = s.k; shipCls[c] = nvPart(s.cells, j) + ' sunk'; }); });
      if (v.reveal) v.reveal.forEach(function (cs, k) { cs.forEach(function (c, j) { if (shipOf[c] == null) { shipOf[c] = k; shipCls[c] = nvPart(cs, j) + ' ghost'; } }); });
    }
    var ghost = {};
    if (kind === 'place' && P.sel >= 0 && P.hover >= 0) { var gc = nvCells(NVS[P.sel].len, P.hover, P.h); if (gc) { var okg = gc.every(function (c) { return shipOf[c] == null || shipOf[c] === P.sel; }); gc.forEach(function (c) { ghost[c] = okg ? 'gok' : 'gbad'; }); } }
    for (var c = 0; c < 100; c++) {
      var cls = 'nvc', inner = '', shots = kind === 'enemy' ? v.myShots : kind === 'mine' ? v.theirShots : null, s = shots ? shots[c] : 0;
      var pending = A && ((kind === 'enemy' && A.who === v.you) || (kind === 'mine' && A.who !== v.you)) && A.c === c;
      if (shipOf[c] != null && !(kind === 'place' && P.sel === shipOf[c] && P.hover >= 0)) cls += ' ship ' + shipCls[c];
      if (kind === 'place' && shipOf[c] === P.sel) cls += ' lift';
      if (ghost[c]) cls += ' ' + ghost[c];
      if (s && !pending) { cls += s === 2 ? ' hit' : ' miss'; inner = s === 2 ? '<i>💥</i>' : '<i>•</i>'; }
      if (pending) cls += ' aim';
      var act = kind === 'enemy' ? (v.my && !s && !A ? ' data-a="nvshoot"' : '') : kind === 'place' ? ' data-a="nvpc"' : '';
      h += '<button class="' + cls + '"' + act + ' data-c="' + c + '">' + inner + '</button>';
    }
    return h + '</div>';
  }
  function nvPart(cells, j) { var h = cells.length > 1 && cells[1] - cells[0] === 1; return (h ? 'hz' : 'vt') + (j === 0 ? ' s0' : j === cells.length - 1 ? ' s1' : ''); }
  function nvH() {
    var v = S.view, opp = 1 - v.you, h = '';
    if (v.phase === 'place') {
      if (v.fleet) {
        h += '<div class="card nvwait"><h3>⚓ Frota pronta!</h3><p class="mut">Esperando ' + esc(v.names[opp]) + ' arrumar os navios…</p></div>' + '<div class="nvwrap one"><div><h4>Seu mar</h4>' + nvGrid('mine', v) + '</div></div>';
        return h;
      }
      nvPlaceInit();
      var P = S.nvP;
      h += '<div class="st">Arrume sua frota: clique num navio para pegar, depois clique onde quer colocar. <b>Girar</b> muda a direção.</div>';
      h += '<div class="nvships">' + NVS.map(function (sh, k) { return '<button data-a="nvsel" data-k="' + k + '" class="' + (P.sel === k ? 'on' : '') + '">' + sh.n + ' <small>' + '▮'.repeat(sh.len) + '</small></button>'; }).join('') + '</div>';
      h += '<div class="nvwrap one"><div>' + nvGrid('place', v) + '</div></div>';
      h += '<div class="row"><button data-a="nvrot">🔄 Girar (' + (P.h ? 'deitado' : 'em pé') + ')</button><button data-a="nvrand">🎲 Sortear</button><button data-a="nvready" class="pri">✔ Pronto!</button></div>';
      if (v.ready[opp]) h += '<p class="mut">' + esc(v.names[opp]) + ' já está pronto.</p>';
      return h;
    }
    h += '<div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim de jogo' : v.my ? '<b>Sua vez! Atire no mar do adversário</b>' : 'Vez de ' + esc(v.names[v.turn])) + '</div>';
    h += '<div class="nvwrap"><div class="nvbig' + (v.my ? ' myturn' : '') + '"><h4>🎯 Mar de ' + esc(v.names[opp]) + ' <small>' + v.leftTheirs + ' navio(s) restando</small></h4>' + nvGrid('enemy', v) + '</div>' +
      '<div class="nvsmall"><h4>🛟 Seu mar</h4>' + nvGrid('mine', v) + '<div class="nvleg">' + (v.fleet || []).map(function (s, k) { return '<span class="' + (s.hits === s.cells.length ? 'dead' : '') + '">' + NVS[k].n + '</span>'; }).join('') + '</div></div></div>';
    if (!v.over) h += '<button data-a="resign">Desistir</button>';
    if (v.over && !S.nvA) h += '<div class="ov late"><div class="card"><h2>' + esc(v.names[v.over.winner]) + ' venceu! ⚓</h2><p class="mut">' + (v.over.why === 'desistiu' ? 'O adversário desistiu.' : 'Afundou toda a frota inimiga.') + '</p>' + nextBtn('Jogar de novo') + '<button data-a="nvlook">Ver os mares</button></div></div>';
    return h;
  }
  function nvStartFx(f, v) {
    var x = f.x || {};
    if (f.k === 'start') { S.nvP = null; S.nvA = null; return; }
    if (f.k === 'battle') { sfx('wood'); return; }
    if (f.k === 'shot') {
      S.nvA = { who: x.who, c: x.c, hit: x.hit, sunk: x.sunk, t0: performance.now() };
      swish(0, 0.75, 0.1, 1600, 500);
      var z = S.nvA;
      setTimeout(function () { nvMissile(z); }, 0);
      setTimeout(function () {
        if (S.nvA !== z) return;
        S.nvA = null; render();
        var sel = (z.who === S.view.you ? '.nvg.enemy' : '.nvg.mine') + ' [data-c="' + z.c + '"]', el = mainEl.querySelector(sel);
        if (z.hit) {
          knock(0, 80, 0.35, 1, 1.4, 50); knock(0.02, 300, 0.15, 0.5, 3, 150);
          if (el) { el.classList.add('boom'); var g = el.closest('.nvg'); if (g) g.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-4px,2px)' }, { transform: 'translate(4px,-2px)' }, { transform: 'translate(0,0)' }], { duration: 280 }); }
          if (z.sunk != null) setTimeout(function () { [392, 330, 262].forEach(function (fq, k) { tone(k * 0.13, fq, 0.3, 0.05, 'sawtooth'); }); toast('🚢 <b>' + NVS[z.sunk].n + '</b> afundado!', 0, 1500); }, 350);
        } else { swish(0, 0.35, 0.08, 400, 1200); if (el) el.classList.add('splash'); }
        var v2 = S.view; if (v2 && v2.over) overSound(v2); else if (v2 && v2.my) sfx('ping', 0.1);
      }, 800);
    }
  }
  /* míssil voando até a casa */
  function nvMissile(z) {
    var v = S.view; if (!v) return;
    var sel = (z.who === v.you ? '.nvg.enemy' : '.nvg.mine') + ' [data-c="' + z.c + '"]', el = mainEl.querySelector(sel); if (!el) return;
    var mr = mainEl.getBoundingClientRect(), r = el.getBoundingClientRect();
    var m = document.createElement('div'); m.className = 'nvmis'; m.textContent = '●';
    var sx = z.who === v.you ? mr.width * 0.5 : r.left - mr.left + r.width / 2, sy = z.who === v.you ? mr.height + mainEl.scrollTop : mainEl.scrollTop - 20;
    var ex = r.left - mr.left + r.width / 2 + mainEl.scrollLeft, ey = r.top - mr.top + r.height / 2 + mainEl.scrollTop;
    m.style.left = '0px'; m.style.top = '0px'; mainEl.appendChild(m);
    var mx = (sx + ex) / 2, my = Math.min(sy, ey) - 120;
    var kf = []; for (var k = 0; k <= 10; k++) { var t = k / 10, x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex, y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey; kf.push({ transform: 'translate(' + (x - 7) + 'px,' + (y - 7) + 'px) scale(' + (1.4 - t * 0.6) + ')' }); }
    m.animate(kf, { duration: 780, easing: 'ease-in' }).onfinish = function () { m.remove(); };
  }

  /* alguém caiu: o que o jogo precisa para não travar */
  function gameGone(i) {
    if (S.game === 'naval' && NV && NV.phase === 'place' && !NV.fleets[i]) nvAct(i, { t: 'fleet', ships: nvRandom() });
    if (S.game === 'stop' && typeof stGone === 'function') stGone(i);
    if (S.game === 'desenho' && typeof dwGone === 'function') dwGone(i);
    if (S.game === 'poker' && typeof pkGone === 'function') pkGone(i);
  }
  function nvAction(a, el) {
    var v = S.view; if (!v || v.game !== 'naval') return false;
    var P = S.nvP;
    if (a === 'nvshoot') { if (v.my && !S.nvA) send({ t: 'shoot', c: +el.getAttribute('data-c') }); return true; }
    if (a === 'nvlook') { var ov = mainEl.querySelector('.ov'); if (ov) ov.remove(); return true; }
    if (!P) return false;
    if (a === 'nvsel') { var k = +el.getAttribute('data-k'); P.sel = P.sel === k ? -1 : k; tone(0, 600, 0.06, 0.02, 'sine'); render(); return true; }
    if (a === 'nvrot') { P.h = !P.h; render(); return true; }
    if (a === 'nvrand') { nvPlaceInit(true); swish(0, 0.2, 0.05, 900, 1800); render(); return true; }
    if (a === 'nvready') { send({ t: 'fleet', ships: P.ships.map(function (s) { return { cells: s.cells }; }) }); sfx('wood'); return true; }
    if (a === 'nvpc') {
      var c = +el.getAttribute('data-c');
      if (P.sel >= 0) {
        var cs = nvCells(NVS[P.sel].len, c, P.h), sel = P.sel;
        if (cs && cs.every(function (x) { return P.ships.every(function (s, k) { return k === sel || s.cells.indexOf(x) < 0; }); })) { P.ships[sel].cells = cs; P.ships[sel].h = P.h; P.sel = -1; P.hover = -1; knock(0, 500, 0.05, 0.4, 3, 200); }
        else sfx('nope');
        render(); return true;
      }
      P.ships.forEach(function (s, k) { if (s.cells.indexOf(c) >= 0) { P.sel = k; P.h = s.h; } });
      render(); return true;
    }
    return false;
  }
  mainEl.addEventListener('pointerover', function (e) {
    if (S.game !== 'naval' || !S.nvP || S.nvP.sel < 0) return;
    var b = e.target.closest && e.target.closest('.nvg.place .nvc'); if (!b) return;
    var c = +b.getAttribute('data-c'); if (c !== S.nvP.hover) { S.nvP.hover = c; render(); }
  });
  window.addEventListener('keydown', function (e) { if (S.game === 'naval' && S.nvP && (e.key === 'r' || e.key === 'R')) { var t = e.composedPath && e.composedPath()[0]; if (t && t.tagName === 'INPUT') return; S.nvP.h = !S.nvP.h; render(); } }, true);

  /* =====================================================================
     POKER — Texas Hold'em, 2 a 8 jogadores, fichas de brincadeira
     ===================================================================== */
  var PKSTART = 1000, PKCAT = ['Carta alta', 'Par', 'Dois pares', 'Trinca', 'Sequência', 'Flush', 'Full house', 'Quadra', 'Straight flush', 'Royal flush'];
  var PKR = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], PKS = ['♠', '♥', '♦', '♣'];
  function pkRank(c) { return c % 13 + 2; } function pkSuit(c) { return (c / 13) | 0; }
  /* avalia 5 cartas: número maior = melhor */
  function pkEval5(cs) {
    var r = cs.map(pkRank).sort(function (a, b) { return b - a; }), fl = cs.every(function (c) { return pkSuit(c) === pkSuit(cs[0]); });
    var cnt = {}; r.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
    var g = Object.keys(cnt).map(Number).sort(function (a, b) { return cnt[b] - cnt[a] || b - a; }), c0 = cnt[g[0]], c1 = cnt[g[1]] || 0;
    var uniq = g.length === 5, hi = r[0], st = uniq && r[0] - r[4] === 4;
    if (uniq && r[0] === 14 && r[1] === 5) { st = true; hi = 5; }
    var cat, tb;
    if (st && fl) { cat = hi === 14 ? 9 : 8; tb = [hi]; }
    else if (c0 === 4) { cat = 7; tb = g; }
    else if (c0 === 3 && c1 === 2) { cat = 6; tb = g; }
    else if (fl) { cat = 5; tb = r; }
    else if (st) { cat = 4; tb = [hi]; }
    else if (c0 === 3) { cat = 3; tb = g; }
    else if (c0 === 2 && c1 === 2) { cat = 2; tb = g; }
    else if (c0 === 2) { cat = 1; tb = g; }
    else { cat = 0; tb = r; }
    var sc = cat; for (var k = 0; k < 5; k++) sc = sc * 15 + (tb[k] || 0);
    return { sc: sc, cat: cat };
  }
  var PKC5 = (function () { var o = []; for (var a = 0; a < 7; a++) for (var b = a + 1; b < 7; b++) { var s = []; for (var k = 0; k < 7; k++) if (k !== a && k !== b) s.push(k); o.push(s); } return o; })();
  function pkBest(cards) {
    if (cards.length <= 5) return pkEval5(cards.concat([]).slice(0, 5));
    var best = null, n = cards.length;
    if (n === 6) { for (var x = 0; x < 6; x++) { var e = pkEval5(cards.filter(function (_, k) { return k !== x; })); if (!best || e.sc > best.sc) best = e; } return best; }
    PKC5.forEach(function (ix) { var e = pkEval5(ix.map(function (k) { return cards[k]; })); if (!best || e.sc > best.sc) best = e; });
    return best;
  }
  function pkNew() {
    PK = { chips: S.players.map(function () { return PKSTART; }), dealer: Math.floor(Math.random() * S.players.length) - 1, hand: 0, sb: 10, bb: 20, over: null, log: 'Embaralhando…', stage: 'wait' };
    fx('start'); broadcast();
    setTimeout(function () { pkDeal(); }, 900);
  }
  function pkNext(i, pred) { var n = S.players.length; for (var k = 1; k <= n; k++) { var j = (i + k) % n; if (pred(j)) return j; } return -1; }
  function pkPut(i, amt) { amt = Math.max(0, Math.min(amt, PK.chips[i])); PK.chips[i] -= amt; PK.bet[i] += amt; PK.tot[i] += amt; if (!PK.chips[i]) PK.allin[i] = true; return amt; }
  function pkDeal() {
    var z = PK; if (!z || z.over || PK !== z) return;
    var n = S.players.length, alive = function (j) { return z.chips[j] > 0; };
    var cnt = z.chips.filter(function (c) { return c > 0; }).length;
    if (cnt < 2) { var w = z.chips.findIndex(function (c) { return c > 0; }); z.over = { winner: w, why: 'ficou com todas as fichas' }; z.log = pnames()[w] + ' ficou com todas as fichas!'; fx('over'); broadcast(); return; }
    z.hand++;
    if (z.hand > 1 && (z.hand - 1) % 10 === 0) { z.sb *= 2; z.bb *= 2; }
    z.dealer = pkNext(z.dealer, alive);
    z.deck = shuffle(Array.from({ length: 52 }, function (_, k) { return k; }));
    z.inH = z.chips.map(function (c) { return c > 0; });
    z.cards = z.inH.map(function (on) { return on ? [z.deck.pop(), z.deck.pop()] : null; });
    z.board = []; z.bet = new Array(n).fill(0); z.tot = new Array(n).fill(0); z.folded = z.inH.map(function (on) { return !on; }); z.allin = new Array(n).fill(false); z.acted = new Array(n).fill(false);
    z.result = null; z.stage = 'pre';
    var hu = cnt === 2;
    z.sbI = hu ? z.dealer : pkNext(z.dealer, alive); z.bbI = pkNext(z.sbI, alive);
    pkPut(z.sbI, z.sb); pkPut(z.bbI, z.bb);
    z.curBet = z.bb; z.minRaise = z.bb;
    z.toAct = pkNext(z.bbI, function (j) { return z.inH[j] && !z.folded[j] && !z.allin[j]; });
    z.log = 'Mão ' + z.hand + ' · blinds ' + z.sb + '/' + z.bb;
    fx('deal', { hand: z.hand });
    pkAfter(true);
  }
  function pkCanAct(j) { return PK.inH[j] && !PK.folded[j] && !PK.allin[j]; }
  function pkPot() { return PK.tot ? PK.tot.reduce(function (a, b) { return a + b; }, 0) : 0; }
  function pkAct(i, d) {
    var z = PK; if (!z) return;
    var nm = pnames();
    if (d.t === 'resign' && !z.over) { return; }
    if (z.over || z.stage === 'end' || z.stage === 'wait' || z.stage === 'run' || z.toAct !== i) return;
    var need = z.curBet - z.bet[i], what = '';
    if (d.t === 'fold') { z.folded[i] = true; what = 'desistiu'; fx('fold', { who: i }); }
    else if (d.t === 'check') { if (need > 0) return; what = 'passou'; fx('check', { who: i }); }
    else if (d.t === 'call') { if (need <= 0) return; var pd = pkPut(i, need); what = z.allin[i] ? 'pagou ' + pd + ' (all-in)' : 'pagou ' + pd; fx('chips', { who: i, amt: pd, k: 'call' }); }
    else if (d.t === 'raise' || d.t === 'allin') {
      var to = d.t === 'allin' ? z.bet[i] + z.chips[i] : Math.floor(+d.to || 0);
      var maxTo = z.bet[i] + z.chips[i];
      if (to > maxTo) to = maxTo;
      if (to <= z.curBet) { if (d.t === 'allin' && to > z.bet[i]) { pkPut(i, to - z.bet[i]); what = 'all-in de ' + to; fx('chips', { who: i, amt: to, k: 'allin' }); } else return; }
      else {
        if (to < z.curBet + z.minRaise && to < maxTo) return;
        var inc = to - z.curBet; pkPut(i, to - z.bet[i]);
        if (inc >= z.minRaise) z.minRaise = inc;
        z.curBet = to;
        z.acted = z.acted.map(function (a, j) { return j === i ? a : false; });
        what = z.allin[i] ? 'all-in de ' + to + '!' : 'aumentou para ' + to;
        fx('chips', { who: i, amt: to, k: z.allin[i] ? 'allin' : 'raise' });
      }
    } else return;
    z.acted[i] = true;
    z.log = nm[i] + ' ' + what;
    pkAfter(false);
  }
  function pkAfter(fresh) {
    var z = PK, live = [];
    z.inH.forEach(function (on, j) { if (on && !z.folded[j]) live.push(j); });
    if (live.length === 1) { pkCollect(); pkAward([[pkPot(), [live[0]]]], false); return; }
    var can = live.filter(function (j) { return !z.allin[j]; });
    var done = can.every(function (j) { return z.acted[j] && z.bet[j] === z.curBet; }) && live.every(function (j) { return z.allin[j] || z.bet[j] === z.curBet; });
    if (can.length <= 1 && live.every(function (j) { return z.allin[j] || z.bet[j] >= z.curBet; })) done = true;
    if (!done) {
      if (!fresh || !pkCanAct(z.toAct)) z.toAct = pkNext(fresh ? z.toAct - 1 + S.players.length : z.toAct, pkCanAct);
      broadcast(); return;
    }
    /* próxima rua */
    pkCollect();
    if (z.stage === 'river') { pkShowdown(); return; }
    var runOut = can.length <= 1;
    pkStreet();
    if (runOut) { z.toAct = -1; z.stage = z.stage; z.running = true; broadcast(); setTimeout(function () { if (PK === z) pkRun(); }, 1500); return; }
    z.toAct = pkNext(z.dealer, pkCanAct);
    broadcast();
  }
  function pkStreet() {
    var z = PK;
    if (z.stage === 'pre') { z.deck.pop(); z.board.push(z.deck.pop(), z.deck.pop(), z.deck.pop()); z.stage = 'flop'; }
    else if (z.stage === 'flop') { z.deck.pop(); z.board.push(z.deck.pop()); z.stage = 'turn'; }
    else if (z.stage === 'turn') { z.deck.pop(); z.board.push(z.deck.pop()); z.stage = 'river'; }
    z.acted = z.acted.map(function () { return false; }); z.curBet = 0; z.minRaise = z.bb;
    fx('board', { stage: z.stage, n: z.board.length });
  }
  function pkRun() { var z = PK; if (z.stage === 'river') { z.running = false; pkShowdown(); return; } pkStreet(); z.toAct = -1; broadcast(); setTimeout(function () { if (PK === z) pkRun(); }, 1500); }
  function pkCollect() { var z = PK; z.bet = z.bet.map(function () { return 0; }); }
  function pkShowdown() {
    var z = PK, live = [];
    z.inH.forEach(function (on, j) { if (on && !z.folded[j]) live.push(j); });
    /* potes paralelos pelos níveis de aposta */
    var levels = [].concat(z.tot).filter(function (x, j) { return x > 0 && live.indexOf(j) >= 0; }).sort(function (a, b) { return a - b; }).filter(function (x, k, a) { return a.indexOf(x) === k; });
    var pots = [], prev = 0;
    levels.forEach(function (lv) {
      var amt = 0; z.tot.forEach(function (t) { amt += Math.max(0, Math.min(t, lv) - prev); });
      var elig = live.filter(function (j) { return z.tot[j] >= lv; });
      if (amt > 0) pots.push([amt, elig]);
      prev = lv;
    });
    var rest = pkPot() - pots.reduce(function (a, p) { return a + p[0]; }, 0); if (rest > 0 && pots.length) pots[pots.length - 1][0] += rest;
    pkAward(pots, true);
  }
  function pkAward(pots, show) {
    var z = PK, nm = pnames(), wins = [], ev = {};
    if (show) z.inH.forEach(function (on, j) { if (on && !z.folded[j]) ev[j] = pkBest(z.cards[j].concat(z.board)); });
    pots.forEach(function (p) {
      var amt = p[0], el = p[1], ws = el;
      if (show && el.length > 1) { var best = Math.max.apply(null, el.map(function (j) { return ev[j].sc; })); ws = el.filter(function (j) { return ev[j].sc === best; }); }
      var share = Math.floor(amt / ws.length), extra = amt - share * ws.length;
      ws.forEach(function (j, k) { var got = share + (k === 0 ? extra : 0); z.chips[j] += got; wins.push({ i: j, amt: got, hand: show ? PKCAT[ev[j].cat] : null }); });
    });
    /* junta por jogador */
    var by = {}; wins.forEach(function (w) { if (!by[w.i]) by[w.i] = { i: w.i, amt: 0, hand: w.hand }; by[w.i].amt += w.amt; });
    z.result = { wins: Object.keys(by).map(function (k) { return by[k]; }), show: show, reveal: show ? Object.keys(ev).map(Number) : [] };
    z.stage = 'end'; z.toAct = -1; z.tot = z.tot.map(function () { return 0; });
    z.log = z.result.wins.map(function (w) { return nm[w.i] + ' ganhou ' + w.amt + (w.hand ? ' com ' + w.hand : ''); }).join(' · ');
    fx('win', { wins: z.result.wins });
    broadcast();
    var zz = z; setTimeout(function () { if (PK === zz && !zz.over) pkDeal(); }, show ? 6000 : 3800);
  }
  function pkView(i) {
    var z = PK, my = !z.over && z.toAct === i && z.stage !== 'end';
    var v = { t: 'state', game: 'poker', you: i, my: my, names: pnames(), chips: z.chips, stage: z.stage, hand: z.hand, sb: z.sb, bb: z.bb, dealer: z.dealer, over: z.over, log: z.log, fx: FX, toAct: z.toAct };
    if (z.inH) {
      v.inH = z.inH; v.folded = z.folded; v.allin = z.allin; v.bet = z.bet; v.board = z.board; v.pot = pkPot(); v.sbI = z.sbI; v.bbI = z.bbI; v.result = z.result;
      v.cards = z.cards.map(function (cs, j) { return cs && (j === i || (z.result && z.result.reveal.indexOf(j) >= 0)) ? cs : cs ? [-1, -1] : null; });
      if (my) { var need = z.curBet - z.bet[i]; v.opt = { call: Math.min(need, z.chips[i]), canCheck: need <= 0, minTo: Math.min(z.curBet + z.minRaise, z.bet[i] + z.chips[i]), maxTo: z.bet[i] + z.chips[i], curBet: z.curBet, myBet: z.bet[i] }; }
      if (z.cards[i] && z.board.length >= 3) { var e = pkBest(z.cards[i].concat(z.board)); v.myHand = PKCAT[e.cat]; }
    }
    return v;
  }
  /* ---------- máquina: chance de vencer por simulação ---------- */
  function pkEquity(hole, board, nOpp, sims) {
    var used = {}; hole.concat(board).forEach(function (c) { used[c] = 1; });
    var rest = []; for (var c = 0; c < 52; c++) if (!used[c]) rest.push(c);
    var win = 0;
    for (var s = 0; s < sims; s++) {
      var d = rest.slice(), k = 0, pick = function () { var j = k + Math.floor(Math.random() * (d.length - k)), t = d[k]; d[k] = d[j]; d[j] = t; return d[k++]; };
      var b = board.slice(); while (b.length < 5) b.push(pick());
      var me = pkBest(hole.concat(b)).sc, best = 0, tie = 0;
      for (var o = 0; o < nOpp; o++) { var e = pkBest([pick(), pick()].concat(b)).sc; if (e > best) { best = e; tie = 0; } if (e === best) tie++; }
      if (me > best) win++; else if (me === best) win += 1 / (tie + 1);
    }
    return win / sims;
  }
  function botPoker(t, Lv) {
    var z = PK; if (z.toAct !== t || z.stage === 'end') return null;
    var nOpp = z.inH.filter(function (on, j) { return on && !z.folded[j] && j !== t; }).length;
    var eq = pkEquity(z.cards[t], z.board, nOpp, Lv === 'dificil' ? 260 : 140);
    var need = z.curBet - z.bet[t], pot = pkPot(), odds = need / (pot + need || 1), chips = z.chips[t];
    if (Lv === 'facil') eq += (Math.random() - 0.5) * 0.3;
    var bluff = Math.random() < (Lv === 'dificil' ? 0.08 : Lv === 'medio' ? 0.05 : 0.02);
    var strong = 1 / (nOpp + 1) + (Lv === 'dificil' ? 0.22 : 0.28);
    var raiseTo = function (f) { var to = z.curBet + Math.max(z.minRaise, Math.round(pot * f / 10) * 10); return Math.min(to, z.bet[t] + chips); };
    if ((eq > strong + 0.18 || (bluff && z.stage !== 'pre')) && chips > need) {
      if (eq > 0.85 && Math.random() < 0.3) return { t: 'allin' };
      return { t: 'raise', to: raiseTo(eq > strong + 0.3 ? 0.9 : 0.6) };
    }
    if (need <= 0) return { t: 'check' };
    if (eq > odds + (Lv === 'facil' ? -0.05 : 0.03) || (Lv === 'facil' && Math.random() < 0.3)) return { t: 'call' };
    return { t: 'fold' };
  }
  function pkBotDelay() { var f = FX || {}; return f.k === 'deal' ? 2200 : f.k === 'board' ? 1900 : 1500; }
  function pkGone() {}

  /* ---------- tela ---------- */
  function pkCard(c, cls, st) {
    if (c == null) return '';
    if (c < 0) return '<div class="pkc back' + (cls ? ' ' + cls : '') + '"' + (st ? ' style="' + st + '"' : '') + '></div>';
    var red = pkSuit(c) === 1 || pkSuit(c) === 2;
    return '<div class="pkc' + (red ? ' red' : '') + (cls ? ' ' + cls : '') + '"' + (st ? ' style="' + st + '"' : '') + '><b>' + PKR[pkRank(c)] + '</b><i>' + PKS[pkSuit(c)] + '</i></div>';
  }
  function pkChips(n) { return '<span class="pkchip">' + n + '</span>'; }
  function pkH() {
    var v = S.view, n = v.names.length, f = v.fx || {}, fx2 = f.x || {};
    var h = '<div class="utable pktable"><div class="felt pkfelt"></div>';
    /* centro: mesa, pote e cartas comunitárias */
    h += '<div class="pkmid">' + (v.pot ? '<div class="pkpot">Pote ' + pkChips(v.pot) + '</div>' : '') + '<div class="pkboard">';
    for (var b = 0; b < 5; b++) {
      var c = v.board && v.board[b], fresh = f.k === 'board' && b >= (fx2.n === 3 ? 0 : fx2.n - 1) && b < fx2.n;
      h += c != null ? pkCard(c, fresh ? 'flip' : '', fresh ? 'animation-delay:' + (b - (fx2.n === 3 ? 0 : fx2.n - 1)) * 180 + 'ms' : '') : '<div class="pkc slot"></div>';
    }
    h += '</div><div class="pkinfo">Mão ' + (v.hand || 0) + ' · blinds ' + v.sb + '/' + v.bb + '</div></div>';
    v.names.forEach(function (nm, i) {
      var j = (i - v.you + n) % n, ang = (90 + j * 360 / n) * Math.PI / 180;
      var x = 50 + 41 * Math.cos(ang), y = 50 + 39 * Math.sin(ang);
      var bx = 50 + 24 * Math.cos(ang), by = 50 + 22 * Math.sin(ang);
      var out = !v.chips[i] && !(v.inH && v.inH[i] && !v.folded[i]), fold = v.folded && v.folded[i] && v.inH[i];
      var win = v.result && v.result.wins.filter(function (w) { return w.i === i; })[0];
      var act = f.x && f.x.who === i ? ({ fold: 'desistiu', check: 'passou', chips: fx2.k === 'call' ? 'pagou' : fx2.k === 'allin' ? 'ALL-IN!' : 'aumentou' })[f.k] : '';
      var cs = v.cards && v.cards[i], dealCls = f.k === 'deal' ? 'deal' : '';
      h += '<div class="seat pkseat' + (v.toAct === i && v.stage !== 'end' ? ' on' : '') + (i === v.you ? ' me' : '') + (fold ? ' fold' : '') + (out ? ' out' : '') + (win ? ' win' : '') + (y < 25 ? ' stop' : '') + '" style="left:' + x + '%;top:' + y + '%">' +
        (cs ? '<div class="pkhole">' + pkCard(cs[0], dealCls, 'animation-delay:' + (j * 90) + 'ms') + pkCard(cs[1], dealCls, 'animation-delay:' + (j * 90 + n * 90) + 'ms') + '</div>' : '') +
        '<b>' + (i === v.you ? 'Você' : esc(nm)) + (i === v.dealer ? ' <span class="pkd">D</span>' : '') + '</b><small>' + (out ? 'fora' : '💰 ' + v.chips[i]) + (v.allin && v.allin[i] && !fold ? ' · all-in' : '') + '</small>' +
        (win ? '<span class="sact pkwin">+' + win.amt + (win.hand ? ' · ' + win.hand : '') + '</span>' : act ? '<span class="sact">' + act + '</span>' : '') + '</div>';
      if (v.bet && v.bet[i]) h += '<div class="pkbet' + (f.k === 'chips' && fx2.who === i ? ' pop' : '') + '" style="left:' + bx + '%;top:' + by + '%">' + pkChips(v.bet[i]) + '</div>';
    });
    h += '</div>';
    h += '<div class="st">' + esc(v.log) + (v.myHand && v.cards && v.cards[v.you] && !(v.folded && v.folded[v.you]) ? ' · <b>Seu jogo: ' + esc(v.myHand) + '</b>' : '') + '</div>';
    if (v.my && v.opt) {
      var o = v.opt, val = S.pkRaise && S.pkRaise >= o.minTo && S.pkRaise <= o.maxTo ? S.pkRaise : o.minTo;
      h += '<div class="pkact"><button data-a="pkfold">Desistir</button>' +
        (o.canCheck ? '<button data-a="pkcheck" class="pri">Passar</button>' : '<button data-a="pkcall" class="pri">Pagar ' + o.call + '</button>') +
        (o.maxTo > o.curBet ? '<span class="pkr"><input type="range" data-a="pkrange" min="' + o.minTo + '" max="' + o.maxTo + '" step="' + Math.max(1, Math.round(v.bb / 2)) + '" value="' + val + '"><button data-a="pkraise">' + (o.curBet ? 'Aumentar' : 'Apostar') + ' <b class="pkrv">' + val + '</b></button></span>' +
          '<button data-a="pkallin" class="allin">All-in ' + o.maxTo + '</button>' : '') + '</div>';
    }
    if (v.over) h += '<div class="ov late"><div class="card"><h2>' + esc(v.names[v.over.winner]) + ' venceu! 🃏</h2><p class="mut">Ficou com todas as fichas.</p>' + nextBtn('Jogar de novo') + '</div></div>';
    return h;
  }
  function pkStartFx(f, v) {
    var x = f.x || {};
    if (f.k === 'deal') { for (var k = 0; k < Math.min(16, v.names.length * 2); k++) swish(k * 0.09, 0.08, 0.05, 1800, 2600); S.pkRaise = null; }
    else if (f.k === 'board') { [0, 1, 2].slice(0, x.n === 3 ? 3 : 1).forEach(function (k) { swish(k * 0.18, 0.1, 0.07, 1500, 2400); knock(k * 0.18 + 0.08, 1400, 0.02, 0.2, 4, 400); }); }
    else if (f.k === 'chips') { var nn = x.k === 'allin' ? 7 : x.k === 'raise' ? 4 : 2; for (var j = 0; j < nn; j++) knock(j * 0.05, 2600 + Math.random() * 900, 0.025, 0.35, 5, 1200); }
    else if (f.k === 'check') knock(0, 500, 0.04, 0.5, 3, 200), knock(0.12, 500, 0.04, 0.5, 3, 200);
    else if (f.k === 'fold') swish(0, 0.2, 0.05, 700, 1400);
    else if (f.k === 'win') { for (var w = 0; w < 10; w++) knock(0.2 + w * 0.045, 2400 + Math.random() * 1200, 0.025, 0.3, 5, 1200); if ((x.wins || []).some(function (q) { return q.i === v.you; })) [659, 784, 988].forEach(function (fq, k) { tone(0.5 + k * 0.1, fq, 0.25, 0.04, 'triangle'); }); }
    if (v.my && f.k !== 'win') sfx('ping', 0.1);
  }
  function pkAction(a, el) {
    var v = S.view; if (!v || v.game !== 'poker' || !v.my) return false;
    if (a === 'pkfold') send({ t: 'fold' });
    else if (a === 'pkcheck') send({ t: 'check' });
    else if (a === 'pkcall') send({ t: 'call' });
    else if (a === 'pkallin') send({ t: 'allin' });
    else if (a === 'pkraise') send({ t: 'raise', to: S.pkRaise || v.opt.minTo });
    else if (a === 'pkrange') return true;
    else return false;
    return true;
  }
  mainEl.addEventListener('input', function (e) {
    if (S.game !== 'poker' || !e.target.matches || !e.target.matches('[data-a=pkrange]')) return;
    S.pkRaise = +e.target.value; var b = mainEl.querySelector('.pkrv'); if (b) b.textContent = S.pkRaise;
  });

  /* =====================================================================
     STOP / ADEDONHA (2 a 8) — letra sorteada, STOP!, votação, pontos
     ===================================================================== */
  var STCAT = {
    classico: ['Nome', 'Animal', 'Cor', 'Fruta, legume ou verdura', 'Objeto', 'Profissão', 'Cidade, estado ou país', 'Marca', 'Comida', 'Parte do corpo', 'Esporte', 'Filme ou série', 'Time de futebol',
      'Famoso(a)', 'Instrumento musical', 'Meio de transporte', 'Flor ou planta', 'App ou site', 'Game', 'Herói ou vilão', 'Adjetivo', 'Verbo', 'Sentimento', 'Bebida', 'Desenho animado', 'Cantor(a) ou banda'],
    divertido: ['Tem na geladeira', 'Tem na bolsa', 'Tem no banheiro', 'Chamaria para um churrasco', 'Coisa de mãe', 'Perrengue chique', 'Deveria ser crime', 'Pior presente de aniversário',
      'Desculpa para faltar', 'Me faz rir', 'Me irrita', 'Tenho medo de…', 'Mania estranha', 'Levo para a praia', 'Não pode faltar na festa', 'Some dentro de casa', 'Faria com um milhão', 'Coisa de vó'],
    criativo: ['Nome de reality show', 'Hashtag inventada', 'Nome de banda', 'Apelido de casal', 'Cor de esmalte (não vale cor básica)', 'Nome de pet', 'Nome de novela nova', 'Nome de restaurante', 'Superpoder', 'Nome de perfume', 'Título de livro', 'Nome de ilha deserta']
  };
  var STMODES = { classico: 'Clássico', divertido: 'Divertido', criativo: 'Criativo' };
  var STLET = 'ABCDEFGHIJLMNOPRSTUV'.split(''), STTIME = 120, STVOTE = 35;
  function stNorm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stCats(mode) {
    var c = STCAT.classico.slice(), out = [];
    shuffle(c);
    if (mode === 'divertido') out = c.slice(0, 3).concat(shuffle(STCAT.divertido.slice()).slice(0, 3));
    else if (mode === 'criativo') out = c.slice(0, 2).concat(shuffle(STCAT.divertido.slice()).slice(0, 2), shuffle(STCAT.criativo.slice()).slice(0, 2));
    else out = ['Nome', 'Animal', 'Cidade, estado ou país'].concat(c.filter(function (x) { return ['Nome', 'Animal', 'Cidade, estado ou país'].indexOf(x) < 0; }).slice(0, 4));
    return out;
  }
  function stNew() {
    var cfg = S.gcfg || {}, n = S.players.length;
    ST = { mode: cfg.mode || 'classico', rounds: +cfg.rounds || 3, round: 0, cats: stCats(cfg.mode || 'classico'), letters: shuffle(STLET.slice()), score: new Array(n).fill(0),
      phase: 'idle', over: null, log: '', hist: [] };
    fx('start'); stRound();
  }
  function stRound() {
    var z = ST; z.round++; z.letter = z.letters[z.round - 1];
    z.ans = S.players.map(function () { return null; }); z.votes = S.players.map(function () { return {}; }); z.vready = S.players.map(function () { return false; });
    z.phase = 'spin'; z.stopBy = null; z.log = 'Rodada ' + z.round + ' de ' + z.rounds + ': sorteando a letra…';
    fx('spin', { letter: z.letter }); broadcast();
    var zz = z;
    setTimeout(function () { if (ST !== zz || zz.phase !== 'spin') return; zz.phase = 'write'; zz.t1 = Date.now() + STTIME * 1000; zz.log = 'Letra ' + zz.letter + '! Valendo'; fx('write'); broadcast(); stTimer(zz); }, 3200);
  }
  function stTimer(z) {
    clearTimeout(z.tm);
    z.tm = setTimeout(function () { if (ST === z && z.phase === 'write') stStop(-1); }, Math.max(0, z.t1 - Date.now()));
  }
  function stStop(by) {
    var z = ST; if (z.phase !== 'write') return;
    z.phase = 'collect'; z.stopBy = by; z.log = by >= 0 ? pnames()[by] + ' gritou STOP!' : 'Acabou o tempo!';
    fx('stop', { by: by }); broadcast();
    var zz = z; setTimeout(function () { if (ST === zz && zz.phase === 'collect') stVote(); }, 3500);
  }
  function stFilled(z, a) { return Array.isArray(a) && z.cats.every(function (_, k) { var s = stNorm(a[k]); return s.length >= 2 && s[0] === stNorm(z.letter); }); }
  function stAct(i, d) {
    var z = ST; if (!z) return;
    if (d.t === 'ans' && (z.phase === 'write' || z.phase === 'collect')) {
      z.ans[i] = (Array.isArray(d.a) ? d.a : []).slice(0, z.cats.length).map(function (s) { return String(s || '').replace(/[<>]/g, '').slice(0, 40); });
      if (d.stop && z.phase === 'write' && stFilled(z, z.ans[i])) stStop(i);
      else if (z.phase === 'collect' && S.players.every(function (p, j) { return z.ans[j] || p.gone; })) stVote();
      return;
    }
    if (d.t === 'vote' && z.phase === 'vote') {
      var key = (d.k | 0) + ':' + (d.p | 0); if ((d.p | 0) === i) return;
      if (d.on) z.votes[i][key] = 1; else delete z.votes[i][key];
      stScore(); broadcast(); return;
    }
    if (d.t === 'vready' && z.phase === 'vote') { z.vready[i] = true; if (S.players.every(function (p, j) { return z.vready[j] || p.gone; })) stEndRound(); else broadcast(); return; }
  }
  function stGone(i) { var z = ST; if (!z) return; if (!z.ans[i]) z.ans[i] = []; z.vready[i] = true; }
  function stVote() {
    var z = ST; if (z.phase === 'vote') return;
    S.players.forEach(function (p, j) { if (!z.ans[j]) z.ans[j] = []; });
    z.phase = 'vote'; z.t1 = Date.now() + STVOTE * 1000; z.log = 'Hora de votar: marque 👎 nas respostas que não valem';
    stScore(); fx('vote'); broadcast();
    var zz = z; clearTimeout(z.tm); z.tm = setTimeout(function () { if (ST === zz && zz.phase === 'vote') stEndRound(); }, STVOTE * 1000);
  }
  /* pontos da rodada: inválida = vazia, letra errada ou recusada pela maioria */
  function stScore() {
    var z = ST, n = S.players.length, L0 = stNorm(z.letter), voters = S.players.filter(function (p) { return !p.gone; }).length;
    z.pts = S.players.map(function () { return z.cats.map(function () { return 0; }); });
    z.valid = S.players.map(function () { return z.cats.map(function () { return false; }); });
    z.cats.forEach(function (_, k) {
      var seen = {};
      for (var j = 0; j < n; j++) {
        var s = stNorm(z.ans[j] && z.ans[j][k]); if (s.length < 2 || s[0] !== L0) continue;
        var against = 0; z.votes.forEach(function (vv) { if (vv[k + ':' + j]) against++; });
        if (against * 2 > Math.max(1, voters - 1)) continue;
        z.valid[j][k] = true; seen[s] = (seen[s] || 0) + 1;
      }
      for (j = 0; j < n; j++) if (z.valid[j][k]) z.pts[j][k] = seen[stNorm(z.ans[j][k])] > 1 ? 5 : 10;
    });
  }
  function stEndRound() {
    var z = ST; clearTimeout(z.tm); stScore();
    var tot = z.pts.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); });
    tot.forEach(function (t, j) { z.score[j] += t; });
    z.hist.push({ letter: z.letter, tot: tot });
    z.phase = 'result'; z.log = 'Fim da rodada ' + z.round;
    if (z.round >= z.rounds) {
      var best = Math.max.apply(null, z.score), ws = []; z.score.forEach(function (s, j) { if (s === best) ws.push(j); });
      z.over = { winner: ws.length === 1 ? ws[0] : ws, why: best + ' pontos' }; z.log = 'Fim de jogo!';
    }
    fx('result'); broadcast();
    if (!z.over) { var zz = z; setTimeout(function () { if (ST === zz && zz.phase === 'result') stRound(); }, 9000); }
  }
  function stView(i) {
    var z = ST, showAll = z.phase === 'vote' || z.phase === 'result';
    return { t: 'state', game: 'stop', you: i, my: false, names: pnames(), phase: z.phase, round: z.round, rounds: z.rounds, letter: z.phase === 'spin' ? null : z.letter, spinTo: z.letter,
      cats: z.cats, mode: z.mode, left: z.t1 ? Math.max(0, z.t1 - Date.now()) : 0, stopBy: z.stopBy, score: z.score, hist: z.hist,
      ans: showAll ? z.ans : null, myVotes: z.votes[i], votesAll: showAll ? z.votes : null, valid: showAll ? z.valid : null, pts: showAll ? z.pts : null, vready: z.vready,
      got: z.ans.map(function (a) { return !!a; }), over: z.over, log: z.log, fx: FX };
  }
  /* ---------- tela ---------- */
  function stH() {
    var v = S.view, h = '<div class="stz">';
    h += '<div class="sthead"><div class="stletter' + (v.phase === 'spin' ? ' spin' : '') + '">' + (v.letter || '?') + '</div><div><b>Rodada ' + v.round + ' de ' + v.rounds + '</b> · ' + STMODES[v.mode] +
      '<div class="mut">' + esc(v.log) + '</div></div>' + ((v.phase === 'write' || v.phase === 'vote') ? '<div class="sttime"><b class="stclock">' + Math.ceil(v.left / 1000) + '</b>s</div>' : '') + '</div>';
    if (v.phase === 'spin') h += '<p class="mut" style="text-align:center">Prepare-se…</p>';
    if (v.phase === 'write' || v.phase === 'collect') {
      var A = S.stAns && S.stAns.r === v.round ? S.stAns : (S.stAns = { r: v.round, a: v.cats.map(function () { return ''; }) });
      h += '<div class="stform">' + v.cats.map(function (c, k) {
        return '<label><span>' + esc(c) + '</span><input data-st="' + k + '" maxlength="40" autocomplete="off" value="' + esc(A.a[k] || '') + '" placeholder="' + (v.letter || '') + '…"' + (v.phase !== 'write' ? ' disabled' : '') + '></label>';
      }).join('') + '</div>';
      if (v.phase === 'write') h += '<button data-a="ststop" class="pri ststop">✋ STOP!</button><p class="mut" style="text-align:center;margin:0">O STOP só funciona com tudo preenchido com a letra <b>' + v.letter + '</b>.</p>';
      else h += '<div class="ststopped">✋ STOP! ' + (v.stopBy >= 0 ? esc(v.names[v.stopBy]) : 'Tempo esgotado') + '</div>';
      h += '<div class="stwho">' + v.names.map(function (nm, j) { return '<span class="' + (v.got[j] ? 'ok' : '') + '">' + esc(j === v.you ? 'Você' : nm) + '</span>'; }).join('') + '</div>';
    }
    if (v.phase === 'vote' || v.phase === 'result') {
      h += '<div class="sttab"><table><thead><tr><th></th>' + v.names.map(function (nm, j) { return '<th>' + esc(j === v.you ? 'Você' : nm) + (v.phase === 'vote' && v.vready[j] ? ' ✓' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
      v.cats.forEach(function (c, k) {
        h += '<tr><th>' + esc(c) + '</th>' + v.names.map(function (_, j) {
          var a = v.ans[j] && v.ans[j][k] || '', ok = v.valid[j][k], pts = v.pts[j][k], mine = v.myVotes[k + ':' + j], cnt = 0;
          v.votesAll.forEach(function (vv) { if (vv[k + ':' + j]) cnt++; });
          var btn = v.phase === 'vote' && j !== v.you && a ? '<button data-a="stvote" data-k="' + k + '" data-p="' + j + '" class="stv' + (mine ? ' on' : '') + '" title="Não vale">👎' + (cnt ? ' ' + cnt : '') + '</button>' : (cnt ? '<small class="mut">👎' + cnt + '</small>' : '');
          return '<td class="' + (a ? ok ? 'ok' : 'no' : 'empty') + '"><span>' + (esc(a) || '—') + '</span>' + (a ? '<em>' + pts + '</em>' : '') + btn + '</td>';
        }).join('') + '</tr>';
      });
      h += '</tbody><tfoot><tr><th>Rodada</th>' + v.names.map(function (_, j) { return '<td><b>' + v.pts[j].reduce(function (a, b) { return a + b; }, 0) + '</b></td>'; }).join('') + '</tr>' +
        '<tr><th>Total</th>' + v.names.map(function (_, j) { return '<td><b>' + (v.score[j] + (v.phase === 'vote' ? v.pts[j].reduce(function (a, b) { return a + b; }, 0) : 0)) + '</b></td>'; }).join('') + '</tr></tfoot></table></div>';
      if (v.phase === 'vote') h += v.vready[v.you] ? '<p class="mut">Esperando os outros terminarem de votar…</p>' : '<button data-a="stready" class="pri">✔ Terminei de votar</button>';
      else if (!v.over) h += '<p class="mut">Próxima rodada já já…</p>';
    }
    if (v.over) {
      var ws = [].concat(v.over.winner);
      h += '<div class="ov late"><div class="card"><h2>' + ws.map(function (w) { return esc(v.names[w]); }).join(' e ') + (ws.length > 1 ? ' empataram! ' : ' venceu! ') + '✋</h2><p class="mut">' + esc(v.over.why) + '</p>' +
        '<ol class="strank">' + v.names.map(function (nm, j) { return [nm, v.score[j]]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return '<li>' + esc(x[0]) + ' — ' + x[1] + ' pts</li>'; }).join('') + '</ol>' + nextBtn('Jogar de novo') + '</div></div>';
    }
    return h + '</div>';
  }
  function stSendAns(stop) { var v = S.view; if (!v || !S.stAns) return; send({ t: 'ans', a: S.stAns.a, stop: !!stop }); }
  mainEl.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-st'); if (k == null || !S.stAns) return;
    S.stAns.a[+k] = e.target.value;
  });
  mainEl.addEventListener('keydown', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-st'); if (k == null) return;
    e.stopPropagation();
    if (e.key === 'Enter') { var nx = mainEl.querySelector('[data-st="' + (+k + 1) + '"]'); if (nx) nx.focus(); e.preventDefault(); }
  }, true);
  function stStartFx(f, v) {
    if (f.k === 'spin') { S.stAns = null; for (var k = 0; k < 14; k++) knock(k * 0.18 * (1 + k * 0.04), 1600, 0.02, 0.25, 4, 600); setTimeout(function () { tone(0, 880, 0.25, 0.05, 'triangle'); tone(0.12, 1320, 0.3, 0.05, 'triangle'); }, 3000); }
    else if (f.k === 'write') { setTimeout(function () { var i0 = mainEl.querySelector('[data-st="0"]'); if (i0) i0.focus(); }, 60); }
    else if (f.k === 'stop') { stSendAns(false); tone(0, 220, 0.4, 0.06, 'square'); tone(0.15, 180, 0.4, 0.05, 'square'); }
    else if (f.k === 'vote') sfx('wood');
    else if (f.k === 'result') { [523, 659, 784].forEach(function (fq, k) { tone(k * 0.1, fq, 0.2, 0.04, 'triangle'); }); if (v.over) overSound(v); }
  }
  function stAction(a, el) {
    var v = S.view; if (!v || v.game !== 'stop') return false;
    if (a === 'ststop') {
      var L0 = stNorm(v.letter), ok = S.stAns && v.cats.every(function (_, k) { var s = stNorm(S.stAns.a[k]); return s.length >= 2 && s[0] === L0; });
      if (!ok) { sfx('nope'); toast('Preencha tudo com palavras começando com <b>' + v.letter + '</b>', 0, 1600); return true; }
      stSendAns(true); return true;
    }
    if (a === 'stvote') { send({ t: 'vote', k: +el.getAttribute('data-k'), p: +el.getAttribute('data-p'), on: !el.classList.contains('on') }); return true; }
    if (a === 'stready') { send({ t: 'vready' }); return true; }
    return false;
  }
  setInterval(function () {
    var v = S.view; if (!v || S.game !== 'stop' || !(v.phase === 'write' || v.phase === 'vote')) return;
    if (v !== S.stV) { S.stV = v; S.stT1 = Date.now() + v.left; }
    var el = mainEl.querySelector('.stclock'); if (!el) return;
    var s = Math.max(0, Math.ceil((S.stT1 - Date.now()) / 1000)); el.textContent = s;
    el.parentNode.classList.toggle('hurry', s <= 10);
    if (v.phase === 'write' && s <= 5 && s > 0 && s !== S.stTick) { S.stTick = s; tone(0, 1000, 0.05, 0.03, 'sine'); }
  }, 250);

  /* =====================================================================
     DESENHA E ADIVINHA (2 a 8) — um desenha, os outros chutam no chat
     ===================================================================== */
  var DWWORDS = {
    facil: ['casa', 'sol', 'árvore', 'peixe', 'gato', 'cachorro', 'flor', 'carro', 'bola', 'chapéu', 'óculos', 'maçã', 'banana', 'lua', 'estrela', 'nuvem', 'chuva', 'coração', 'pizza', 'sorvete',
      'bicicleta', 'avião', 'barco', 'cobra', 'pássaro', 'borboleta', 'cadeira', 'mesa', 'relógio', 'celular', 'livro', 'lápis', 'tesoura', 'faca', 'garfo', 'copo', 'vela', 'bolo', 'ovo', 'pé',
      'mão', 'olho', 'boca', 'nariz', 'dente', 'camisa', 'meia', 'sapato', 'cama', 'porta', 'janela', 'escada', 'ponte', 'montanha', 'praia', 'rio', 'balão', 'pipa', 'guarda-chuva', 'chave', 'trem', 'foguete', 'sapo', 'tartaruga', 'aranha', 'formiga', 'abacaxi', 'cenoura', 'melancia', 'cereja'],
    medio: ['pinguim', 'girafa', 'elefante', 'polvo', 'tubarão', 'baleia', 'dinossauro', 'unicórnio', 'sereia', 'pirata', 'robô', 'astronauta', 'vulcão', 'farol', 'castelo', 'iglu', 'cacto', 'arco-íris',
      'tornado', 'cachoeira', 'telescópio', 'microfone', 'guitarra', 'bateria', 'violão', 'piano', 'fone de ouvido', 'controle de videogame', 'drone', 'patinete', 'skate', 'paraquedas', 'helicóptero', 'submarino',
      'trator', 'ambulância', 'semáforo', 'churrasco', 'hambúrguer', 'cachorro-quente', 'pipoca', 'brigadeiro', 'coxinha', 'pastel', 'açaí', 'sushi', 'cupcake', 'coroa', 'espada', 'escudo', 'mapa do tesouro',
      'selfie', 'notebook', 'carregador', 'emoji', 'airfryer', 'geladeira', 'micro-ondas', 'chuveiro', 'escova de dente', 'piscina', 'roda-gigante', 'montanha-russa', 'circo', 'palhaço', 'mágico', 'bombeiro', 'dentista', 'médico', 'carteiro'],
    dificil: ['camaleão', 'ampulheta', 'geleira', 'gladiador', 'alcachofra', 'eclipse', 'lobisomem', 'vampiro', 'múmia', 'fantasma', 'zumbi', 'ninja', 'samurai', 'detetive', 'cientista', 'escafandrista',
      'caleidoscópio', 'labirinto', 'espantalho', 'boneco de neve', 'aquário', 'catapulta', 'moinho de vento', 'pirâmide', 'esfinge', 'estátua da liberdade', 'cristo redentor', 'torre eiffel', 'carnaval',
      'festa junina', 'quadrilha', 'samba', 'capoeira', 'carro elétrico', 'impressora 3d', 'realidade virtual', 'podcast', 'influenciador', 'live', 'código qr', 'wi-fi', 'nuvem de dados', 'robô aspirador',
      'procrastinação', 'saudade', 'preguiça', 'ciúmes', 'gravidade', 'eco', 'pesadelo', 'sonâmbulo', 'malabarismo', 'pescaria', 'corda bamba', 'mergulho', 'acampamento', 'mudança', 'engarrafamento', 'fila de banco']
  };
  var DWCOL = ['#1d1d1d', '#ffffff', '#e2453c', '#f28c28', '#f2c94c', '#3fae5a', '#2bb3c0', '#2c7be0', '#7b4ddc', '#e46fb0', '#8b5a2b', '#9aa0a6'];
  var DWTIME = 80, DWSHAPES = ['line', 'rect', 'ell', 'tri'];
  var DWTOOLS = [['pen', '✏️', 'Livre'], ['line', '╱', 'Linha reta'], ['rect', '▭', 'Retângulo'], ['ell', '◯', 'Elipse'], ['tri', '△', 'Triângulo']];
  function dwNew() {
    var cfg = S.gcfg || {}, n = S.players.length;
    DW = { cycles: +cfg.rounds || 2, cycle: 1, order: shuffle(S.players.map(function (_, j) { return j; })), oi: -1, score: new Array(n).fill(0), used: {}, over: null, log: '', phase: 'idle', strokes: [] };
    fx('start'); dwNextTurn();
  }
  function dwPick3() {
    var z = DW, out = [];
    ['facil', 'medio', 'dificil'].forEach(function (lv) {
      var pool = DWWORDS[lv].filter(function (w) { return !z.used[w]; }); if (!pool.length) pool = DWWORDS[lv];
      out.push({ w: pool[Math.floor(Math.random() * pool.length)], lv: lv });
    });
    return out;
  }
  function dwNextTurn() {
    var z = DW; clearTimeout(z.tm);
    do {
      z.oi++;
      if (z.oi >= z.order.length) { z.oi = 0; z.cycle++; }
      if (z.cycle > z.cycles) { dwEnd(); return; }
    } while (S.players[z.order[z.oi]] && S.players[z.order[z.oi]].gone);
    z.drawer = z.order[z.oi]; z.choices = dwPick3(); z.word = null; z.strokes = []; z.guessed = {}; z.gotPts = {}; z.hint = [];
    z.phase = 'choose'; z.t1 = Date.now() + 15000; z.log = pnames()[z.drawer] + ' está escolhendo a palavra…';
    fx('choose', { who: z.drawer }); dwStrokesAll(); broadcast();
    var zz = z; z.tm = setTimeout(function () { if (DW === zz && zz.phase === 'choose') dwChoose(zz.drawer, 0); }, 15000);
  }
  function dwChoose(i, k) {
    var z = DW; if (z.phase !== 'choose' || i !== z.drawer) return;
    var c = z.choices[k | 0] || z.choices[0]; z.word = c.w; z.lv = c.lv; z.used[c.w] = 1;
    z.phase = 'draw'; z.t0 = Date.now(); z.t1 = z.t0 + DWTIME * 1000; z.log = pnames()[i] + ' está desenhando';
    fx('draw', { who: i }); broadcast();
    var zz = z; clearTimeout(z.tm);
    z.tm = setTimeout(function () { if (DW === zz && zz.phase === 'draw') dwReveal('tempo'); }, DWTIME * 1000);
    [0.5, 0.75].forEach(function (fr) { setTimeout(function () { if (DW === zz && zz.phase === 'draw') { dwAddHint(); broadcast(); } }, DWTIME * 1000 * fr); });
  }
  function dwAddHint() {
    var z = DW, idx = []; for (var k = 0; k < z.word.length; k++) if (/[a-zà-ú0-9]/i.test(z.word[k]) && z.hint.indexOf(k) < 0) idx.push(k);
    if (idx.length > 2) z.hint.push(idx[Math.floor(Math.random() * idx.length)]);
    fx('hint');
  }
  function dwMask(z, all) {
    return z.word.split('').map(function (ch, k) { return all || z.hint.indexOf(k) >= 0 || !/[a-zà-ú0-9]/i.test(ch) ? ch : '_'; }).join('');
  }
  function dwLev(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  /* palpite no chat: true = não repassar a mensagem */
  function dwGuess(i, txt) {
    var z = DW; if (!z || z.phase !== 'draw' || !z.word) return false;
    var g = stNorm(txt), w = stNorm(z.word);
    if (i === z.drawer || z.guessed[i]) { if (g.indexOf(w) >= 0) { dwPriv(i, 'Psiu! Não entregue a palavra 🤐'); return true; } return false; }
    if (g === w) {
      var left = Math.max(0, z.t1 - Date.now()) / (DWTIME * 1000), order = Object.keys(z.guessed).length;
      var pts = Math.round(50 + 150 * left) - order * 10 + (z.lv === 'dificil' ? 40 : z.lv === 'medio' ? 20 : 0);
      pts = Math.max(30, pts);
      z.guessed[i] = pts; z.score[i] += pts; z.score[z.drawer] += 30; z.gotPts[z.drawer] = (z.gotPts[z.drawer] || 0) + 30;
      roomSys('✅ ' + S.players[i].name + ' acertou! (+' + pts + ')');
      fx('got', { who: i, pts: pts });
      var guessers = S.players.filter(function (p, j) { return j !== z.drawer && !p.gone; }).length;
      if (Object.keys(z.guessed).length >= guessers) dwReveal('todos');
      else { if (z.t1 - Date.now() > 20000) { z.t1 = Math.max(Date.now() + 20000, z.t1 - 10000); var zz = z; clearTimeout(z.tm); z.tm = setTimeout(function () { if (DW === zz && zz.phase === 'draw') dwReveal('tempo'); }, z.t1 - Date.now()); } broadcast(); }
      return true;
    }
    if (w.length > 3 && dwLev(g, w) === 1) { dwPriv(i, '“' + txt + '” está quase! 🔥'); }
    return false;
  }
  function dwPriv(i, txt) { var m = { t: 'chat', who: -1, name: '', txt: txt, ts: Date.now() }; if (i === 0) chatRecv(m); else { var p = S.players[i]; if (p && p.conn) try { p.conn.send(m); } catch (e) {} } }
  function dwReveal(why) {
    var z = DW; clearTimeout(z.tm); if (z.phase !== 'draw' && z.phase !== 'choose') return;
    z.phase = 'reveal'; z.log = 'A palavra era: ' + z.word;
    roomSys('A palavra era “' + z.word + '”');
    fx('reveal', { why: why }); broadcast();
    var zz = z; z.tm = setTimeout(function () { if (DW === zz && zz.phase === 'reveal') dwNextTurn(); }, 5500);
  }
  function dwEnd() {
    var z = DW, best = Math.max.apply(null, z.score), ws = [];
    z.score.forEach(function (s, j) { if (s === best) ws.push(j); });
    z.phase = 'end'; z.over = { winner: ws.length === 1 ? ws[0] : ws, why: best + ' pontos' }; z.log = 'Fim de jogo!';
    fx('end'); broadcast();
  }
  function dwGone(i) {
    var z = DW; if (!z) return;
    if (i === z.drawer && (z.phase === 'draw' || z.phase === 'choose')) { roomSys(S.players[i].name + ' caiu — pulando a vez'); dwReveal('caiu'); }
  }
  function dwStrokesAll() { relayAll({ t: 'dwall', s: DW.strokes }); dwRemoteAll(DW.strokes); }
  function dwAct(i, d) {
    var z = DW; if (!z) return;
    if (d.t === 'choose') { dwChoose(i, d.k); return; }
    if (i !== z.drawer || z.phase !== 'draw') return;
    if (d.t === 'line' && Array.isArray(d.p)) {
      var st = { id: String(d.id).slice(0, 12), c: DWCOL.indexOf(d.c) >= 0 ? d.c : '#1d1d1d', w: Math.max(2, Math.min(60, +d.w || 6)), p: d.p.slice(0, 400).map(function (q) { return [Math.round(+q[0]) || 0, Math.round(+q[1]) || 0]; }) };
      if (DWSHAPES.indexOf(d.k) >= 0) { st.k = d.k; st.f = !!d.f; st.p = st.p.slice(0, 2); if (st.p.length < 2) return; }
      var last = z.strokes[z.strokes.length - 1];
      if (!st.k && last && !last.k && last.id === st.id) last.p = last.p.concat(st.p); else z.strokes.push(st);
      var m = { t: 'dwline', id: st.id, c: st.c, w: st.w, p: st.p, k: st.k, f: st.f };
      S.players.forEach(function (p, j) { if (j > 0 && j !== i && p.conn) try { p.conn.send(m); } catch (e) {} });
      if (i !== 0) dwRemoteLine(m);
      return;
    }
    if (d.t === 'undo') { var id = z.strokes.length ? z.strokes[z.strokes.length - 1].id : null; z.strokes.pop(); dwStrokesAll(); return; }
    if (d.t === 'clear') { z.strokes = []; dwStrokesAll(); return; }
  }
  function dwView(i) {
    var z = DW, drawer = i === z.drawer, done = z.phase === 'reveal' || z.phase === 'end';
    return { t: 'state', game: 'desenho', you: i, my: false, names: pnames(), phase: z.phase, drawer: z.drawer, cycle: z.cycle, cycles: z.cycles,
      choices: drawer && z.phase === 'choose' ? z.choices : null, word: z.word ? (drawer || z.guessed[i] || done ? z.word : dwMask(z)) : null, wlen: z.word ? z.word.length : 0,
      guessed: Object.keys(z.guessed).map(Number), score: z.score, left: z.t1 ? Math.max(0, z.t1 - Date.now()) : 0, over: z.over, log: z.log, fx: FX, nstrokes: z.strokes.length };
  }
  /* ---------- quadro (cliente) ---------- */
  function dwCanvas() {
    if (S.dwCv) return S.dwCv;
    var cv = document.createElement('canvas'); cv.width = 800; cv.height = 600; cv.className = 'dwc';
    S.dwCv = cv; S.dwCtx = cv.getContext('2d'); S.dwStrokes = []; S.dwCol = DWCOL[0]; S.dwW = 6;
    var cur = null, sendT = null, buf = [];
    function pt(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 800), Math.round((e.clientY - r.top) / r.height * 600)]; }
    function flush() { if (buf.length && cur) { send({ t: 'line', id: cur.id, c: cur.c, w: cur.w, p: buf }); buf = []; } }
    function canDraw() { var v = S.view; return !!(v && v.game === 'desenho' && v.phase === 'draw' && v.drawer === v.you); }
    cv.addEventListener('pointerdown', function (e) {
      if (cur) end();
      if (!canDraw() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      var tool = S.dwErase ? 'pen' : (S.dwTool || 'pen'), p0 = pt(e);
      cur = { id: Math.random().toString(36).slice(2, 10), c: S.dwErase ? '#ffffff' : S.dwCol, w: S.dwErase ? S.dwW * 2.5 : S.dwW, p: [p0] };
      if (tool !== 'pen') { cur.k = tool; cur.f = !!S.dwFill; cur.p = [p0, p0]; return; }
      S.dwStrokes.push(cur); buf = [cur.p[0]]; dwPaint(cur, 0);
      sendT = setInterval(flush, 60);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return;
      /* só desenha com o botão apertado e na própria vez */
      if ((e.pointerType === 'mouse' && !(e.buttons & 1)) || !canDraw()) { end(); return; }
      var p = pt(e);
      if (cur.k) { cur.p[1] = dwSnap(cur.p[0], p, cur.k, e.shiftKey); dwRedraw(); dwPaint(cur, -1); return; }
      var l = cur.p[cur.p.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 2) return;
      cur.p.push(p); buf.push(p); dwPaint(cur, cur.p.length - 2);
    });
    function end() {
      clearInterval(sendT); if (!cur) return;
      if (cur.k) {
        var a0 = cur.p[0], a1 = cur.p[1], big = Math.abs(a1[0] - a0[0]) + Math.abs(a1[1] - a0[1]) > 4;
        if (big && canDraw()) { S.dwStrokes.push(cur); send({ t: 'line', id: cur.id, c: cur.c, w: cur.w, p: cur.p, k: cur.k, f: cur.f }); knock(0, 900, 0.03, 0.2, 4, 400); }
        cur = null; dwRedraw(); return;
      }
      if (canDraw()) flush(); buf = []; cur = null;
    }
    S.dwEnd = end;
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { cv.addEventListener(ev, end); });
    window.addEventListener('pointerup', end, true); window.addEventListener('blur', end);
    return cv;
  }
  /* Shift: quadrado, círculo, linha em 45° */
  function dwSnap(a, b, k, shift) {
    if (!shift) return b;
    var dx = b[0] - a[0], dy = b[1] - a[1];
    if (k === 'line') { var ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, len = Math.hypot(dx, dy); return [Math.round(a[0] + Math.cos(ang) * len), Math.round(a[1] + Math.sin(ang) * len)]; }
    var m = Math.max(Math.abs(dx), Math.abs(dy)); return [a[0] + (dx < 0 ? -m : m), a[1] + (dy < 0 ? -m : m)];
  }
  function dwShape(ctx, st) {
    var a = st.p[0], b = st.p[1] || a, x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
    ctx.beginPath();
    if (st.k === 'line') { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); return; }
    if (st.k === 'rect') ctx.rect(x, y, w, h);
    else if (st.k === 'ell') ctx.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
    else if (st.k === 'tri') { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
    if (st.f) ctx.fill(); else ctx.stroke();
  }
  function dwPaint(st, from) {
    var ctx = S.dwCtx; if (!ctx) return;
    ctx.strokeStyle = st.c; ctx.fillStyle = st.c; ctx.lineWidth = st.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.k) { dwShape(ctx, st); return; }
    if (st.p.length === 1 || from < 0) { var q = st.p[0]; ctx.beginPath(); ctx.arc(q[0], q[1], st.w / 2, 0, 7); ctx.fill(); if (st.p.length === 1) return; from = 0; }
    ctx.beginPath(); ctx.moveTo(st.p[from][0], st.p[from][1]);
    for (var k = from + 1; k < st.p.length; k++) ctx.lineTo(st.p[k][0], st.p[k][1]);
    ctx.stroke();
  }
  function dwRedraw() { var ctx = S.dwCtx; if (!ctx) return; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 800, 600); (S.dwStrokes || []).forEach(function (st) { dwPaint(st, -1); }); }
  function dwRemoteLine(m) {
    dwCanvas(); var last = S.dwStrokes[S.dwStrokes.length - 1];
    if (!m.k && last && !last.k && last.id === m.id) { var from = last.p.length - 1; last.p = last.p.concat(m.p); dwPaint(last, from); }
    else { var st = { id: m.id, c: m.c, w: m.w, p: m.p, k: m.k, f: m.f }; S.dwStrokes.push(st); dwPaint(st, -1); }
  }
  function dwRemoteAll(list) { dwCanvas(); S.dwStrokes = (list || []).map(function (s) { return { id: s.id, c: s.c, w: s.w, p: s.p.slice(), k: s.k, f: s.f }; }); dwRedraw(); }
  function dwH() {
    var v = S.view, me = v.you, drawing = v.drawer === me && v.phase === 'draw';
    var h = '<div class="dwz"><div class="dwtop"><div class="dwword">' + (v.word ? (v.drawer === me || v.phase === 'reveal' || v.guessed.indexOf(me) >= 0 ? '<b>' + esc(v.word) + '</b>' : '<span class="mask">' + esc(v.word).replace(/_/g, '<i>_</i>') + '</span> <small>(' + v.word.replace(/[^_a-zà-ú0-9]/gi, '').length + ' letras)</small>') : '…') + '</div>' +
      '<div class="mut">Rodada ' + Math.min(v.cycle, v.cycles) + ' de ' + v.cycles + ' · ' + esc(v.log) + '</div>' + ((v.phase === 'draw' || v.phase === 'choose') ? '<div class="sttime"><b class="dwclock">' + Math.ceil(v.left / 1000) + '</b>s</div>' : '') + '</div>';
    if (drawing) {
      var tl = S.dwErase ? '' : (S.dwTool || 'pen');
      h += '<div class="dwtools shapes">' + DWTOOLS.map(function (t) { return '<button data-a="dwtool" data-t="' + t[0] + '" class="dwtl' + (tl === t[0] ? ' on' : '') + '" title="' + t[2] + '">' + t[1] + '<small>' + t[2] + '</small></button>'; }).join('') +
        (tl && tl !== 'pen' ? '<label class="qtogg dwfill"><input type="checkbox" data-a="dwfill"' + (S.dwFill ? ' checked' : '') + '> Cheio</label><span class="mut" style="font-size:11px">Shift = quadrado/círculo</span>' : '') + '</div>';
      h += '<div class="dwtools">' + DWCOL.map(function (c) { return '<button data-a="dwcol" data-c="' + c + '" class="dwsw' + (S.dwCol === c && !S.dwErase ? ' on' : '') + '" style="background:' + c + '"></button>'; }).join('') +
        [3, 6, 12, 24].map(function (w) { return '<button data-a="dwsz" data-w="' + w + '" class="dwsz' + (S.dwW === w ? ' on' : '') + '"><i style="width:' + Math.max(4, w / 1.4) + 'px;height:' + Math.max(4, w / 1.4) + 'px"></i></button>'; }).join('') +
        '<button data-a="dwerase" class="' + (S.dwErase ? 'on' : '') + '">🧽</button><button data-a="dwundo">↶</button><button data-a="dwclear">🗑️</button></div>';
    }
    h += '<div class="dwmain"><div class="dwboard"><div class="dwhost"></div>';
    if (v.phase === 'choose') h += v.choices ? '<div class="dwpick"><h3>Escolha o que vai desenhar</h3>' + v.choices.map(function (c, k) { return '<button data-a="dwpick" data-k="' + k + '" class="' + c.lv + '">' + esc(c.w) + '<small>' + ({ facil: 'fácil', medio: 'médio', dificil: 'difícil · vale mais' })[c.lv] + '</small></button>'; }).join('') + '</div>'
      : '<div class="dwpick"><h3>✏️ ' + esc(v.names[v.drawer]) + ' está escolhendo…</h3></div>';
    if (v.phase === 'reveal') h += '<div class="dwreveal">A palavra era <b>' + esc(v.word) + '</b></div>';
    h += '</div><div class="dwside"><h4>Placar</h4><ol>' + v.names.map(function (nm, j) { return [nm, v.score[j], j]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) {
      return '<li class="' + (x[2] === v.drawer ? 'drw' : '') + (v.guessed.indexOf(x[2]) >= 0 ? ' got' : '') + '">' + (x[2] === v.drawer ? '✏️ ' : v.guessed.indexOf(x[2]) >= 0 ? '✅ ' : '') + esc(x[2] === me ? 'Você' : x[0]) + ' <b>' + x[1] + '</b></li>';
    }).join('') + '</ol>' + (v.drawer !== me && v.phase === 'draw' && v.guessed.indexOf(me) < 0 ? '<form class="dwguess"><input placeholder="Seu palpite…" maxlength="40" autocomplete="off"><button>➤</button></form><p class="mut" style="font-size:11px;margin:2px 0">Os palpites vão para o chat 💬</p>' : '') + '</div></div>';
    if (v.over) {
      var ws = [].concat(v.over.winner);
      h += '<div class="ov late"><div class="card"><h2>' + ws.map(function (w) { return esc(v.names[w]); }).join(' e ') + (ws.length > 1 ? ' empataram! ' : ' venceu! ') + '🎨</h2><ol class="strank">' +
        v.names.map(function (nm, j) { return [nm, v.score[j]]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return '<li>' + esc(x[0]) + ' — ' + x[1] + ' pts</li>'; }).join('') + '</ol>' + nextBtn('Jogar de novo') + '</div></div>';
    }
    return h + '</div>';
  }
  function dwMount() {
    var host = mainEl.querySelector('.dwhost'); if (!host) return;
    var cv = dwCanvas(); if (cv.parentNode !== host) host.appendChild(cv);
    var v = S.view; cv.style.cursor = v && v.drawer === v.you && v.phase === 'draw' ? 'crosshair' : 'default';
    var f = mainEl.querySelector('.dwguess');
    if (f && !f.__on) { f.__on = 1; var inp = f.querySelector('input'); ['keydown', 'keyup', 'keypress'].forEach(function (ev) { inp.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      f.addEventListener('submit', function (e) { e.preventDefault(); var t = inp.value.trim(); if (!t) return; inp.value = ''; send({ t: 'chat', txt: t }); S.dwFocus = true; });
      if (S.dwFocus) setTimeout(function () { inp.focus(); }, 0); }
  }
  function dwStartFx(f, v) {
    var x = f.x || {};
    if (S.dwEnd) S.dwEnd();
    if (f.k === 'choose') { dwRemoteAll([]); S.dwErase = false; if (x.who === v.you) sfx('ping'); }
    else if (f.k === 'draw') { tone(0, 660, 0.15, 0.04, 'triangle'); tone(0.12, 880, 0.2, 0.04, 'triangle'); }
    else if (f.k === 'got') { [784, 988, 1175].forEach(function (fq, k) { tone(k * 0.08, fq, 0.18, 0.04, 'sine'); }); if (x.who === v.you) confetti(false); }
    else if (f.k === 'hint') tone(0, 520, 0.1, 0.03, 'sine');
    else if (f.k === 'reveal') { swish(0, 0.3, 0.06, 800, 1600); }
    else if (f.k === 'end') overSound(v);
  }
  function dwAction(a, el) {
    var v = S.view; if (!v || v.game !== 'desenho') return false;
    if (a === 'dwpick') { send({ t: 'choose', k: +el.getAttribute('data-k') }); return true; }
    if (a === 'dwcol') { S.dwCol = el.getAttribute('data-c'); S.dwErase = false; render(); return true; }
    if (a === 'dwsz') { S.dwW = +el.getAttribute('data-w'); render(); return true; }
    if (a === 'dwerase') { S.dwErase = !S.dwErase; render(); return true; }
    if (a === 'dwtool') { S.dwTool = el.getAttribute('data-t'); S.dwErase = false; render(); return true; }
    if (a === 'dwfill') { S.dwFill = el.checked; return true; }
    if (a === 'dwundo') { send({ t: 'undo' }); return true; }
    if (a === 'dwclear') { if (confirm('Apagar todo o desenho?')) send({ t: 'clear' }); return true; }
    return false;
  }
  setInterval(function () {
    var v = S.view; if (!v || S.game !== 'desenho' || !(v.phase === 'draw' || v.phase === 'choose')) return;
    if (v !== S.dwV) { S.dwV = v; S.dwT1 = Date.now() + v.left; }
    var el = mainEl.querySelector('.dwclock'); if (!el) return;
    var s = Math.max(0, Math.ceil((S.dwT1 - Date.now()) / 1000)); el.textContent = s; el.parentNode.classList.toggle('hurry', s <= 10);
  }, 250);

  /* =====================================================================
     BOMBARDEIO (tempo real, 2 a 4) — host simula a 30 Hz e manda fotos a 15 Hz
     ===================================================================== */
  var BMW = 15, BMH = 13, BMTICK = 1000 / 30, BMFUSE = 2.4, BMFLAME = 0.55, BMSUDDEN = 150;
  var BMCOL = ['#e0566a', '#6d86ea', '#5cc074', '#f9b233'], BMCN = ['vermelho', 'azul', 'verde', 'amarelo'];
  var BMITEMS = { b: { e: '💣', n: 'Bomba extra' }, f: { e: '🔥', n: 'Mais potência' }, s: { e: '👟', n: 'Velocidade' }, k: { e: '🦶', n: 'Chute' } };
  var BMSPAWN = [[1, 1], [BMW - 2, BMH - 2], [BMW - 2, 1], [1, BMH - 2]];
  var BM = null;
  function bmIdx(c, r) { return r * BMW + c; }
  function bmNew() {
    var g = [], c, r, n = S.players.length;
    for (r = 0; r < BMH; r++) for (c = 0; c < BMW; c++) {
      var wall = r === 0 || c === 0 || r === BMH - 1 || c === BMW - 1 || (r % 2 === 0 && c % 2 === 0);
      g.push(wall ? 1 : 0);
    }
    /* caixas, deixando livres os cantos de saída e o centro */
    var safe = {};
    BMSPAWN.forEach(function (s) { [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [2, 0], [0, 2], [-2, 0], [0, -2]].forEach(function (d) { safe[bmIdx(s[0] + d[0], s[1] + d[1])] = 1; }); });
    var mc = (BMW - 1) / 2, mr = (BMH - 1) / 2; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { safe[bmIdx(mc + d[0], mr + d[1])] = 1; });
    var drops = {};
    for (var i = 0; i < g.length; i++) if (!g[i] && !safe[i] && Math.random() < 0.72) { g[i] = 2; if (Math.random() < 0.33) drops[i] = bmRandItem(); }
    BM = { g: g, gv: 1, drops: drops, items: {}, bombs: [], flames: [], pl: S.players.map(function (p, k) {
        var s = BMSPAWN[k]; return { x: s[0] + 0.5, y: s[1] + 0.5, alive: true, dir: 2, mv: false, inp: '', bomb: false, max: 1, rng: 2, spd: 0, kick: false, dead: 0, ai: {} };
      }), t: 0, phase: 'count', t0: Date.now(), over: null, ev: [], sudden: null, nextBuff: 12, bid: 0, log: '' };
    fx('start'); broadcast();
    clearInterval(S.bmT); var z = BM, last = performance.now(), acc = 0, snapN = 0;
    S.bmT = setInterval(function () {
      if (BM !== z) { clearInterval(S.bmT); return; }
      var now = performance.now(); acc += Math.min(200, now - last); last = now;
      while (acc >= BMTICK) { acc -= BMTICK; bmStep(BMTICK / 1000); }
      if (++snapN % 2 === 0 || z.ev.length) bmSendSnap();
    }, BMTICK);
  }
  function bmRandItem() { var r = Math.random(); return r < 0.3 ? 'b' : r < 0.6 ? 'f' : r < 0.85 ? 's' : 'k'; }
  function bmSolid(z, c, r, p, ignoreBomb) {
    if (c < 0 || r < 0 || c >= BMW || r >= BMH) return true;
    var v = z.g[bmIdx(c, r)]; if (v) return true;
    if (!ignoreBomb) for (var k = 0; k < z.bombs.length; k++) { var b = z.bombs[k]; if (Math.floor(b.x) === c && Math.floor(b.y) === r && !(p && b.pass[p.id])) return true; }
    return false;
  }
  function bmBombAt(z, c, r) { for (var k = 0; k < z.bombs.length; k++) if (Math.floor(z.bombs[k].x) === c && Math.floor(z.bombs[k].y) === r) return z.bombs[k]; return null; }
  var BMD = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }, BMDI = { u: 0, r: 1, d: 2, l: 3 };
  function bmMove(z, p, dt) {
    var d = BMD[p.inp]; p.mv = false; if (!d) return;
    p.dir = BMDI[p.inp];
    var dist = (3.0 + p.spd * 0.55) * dt, dx = d[0], dy = d[1];
    var cx = Math.floor(p.x), cy = Math.floor(p.y), ccx = cx + 0.5, ccy = cy + 0.5;
    /* ajuda nas curvas: se a casa da frente está livre, alinha no corredor */
    var nc = cx + dx, nr = cy + dy, ahead = bmSolid(z, nc, nr, p);
    if (dx) {
      var off = p.y - ccy;
      if (Math.abs(off) > 0.02) {
        if (!ahead) { var mvy = Math.min(dist, Math.abs(off)); p.y -= Math.sign(off) * mvy; dist -= mvy; p.mv = true; }
        else { var side = off > 0 ? 1 : -1; if (!bmSolid(z, nc, cy + side, p) && !bmSolid(z, cx, cy + side, p)) { p.y += side * Math.min(dist, 0.5 - Math.abs(off) + 0.02); p.mv = true; return; } }
      }
      if (dist <= 0) return;
      var nx = p.x + dx * dist;
      if (ahead && (dx > 0 ? nx > ccx : nx < ccx)) { nx = ccx; bmKick(z, p, nc, nr, dx, dy); }
      if (nx !== p.x) p.mv = true; p.x = nx;
    } else {
      var off2 = p.x - ccx;
      if (Math.abs(off2) > 0.02) {
        if (!ahead) { var mvx = Math.min(dist, Math.abs(off2)); p.x -= Math.sign(off2) * mvx; dist -= mvx; p.mv = true; }
        else { var side2 = off2 > 0 ? 1 : -1; if (!bmSolid(z, cx + side2, nr, p) && !bmSolid(z, cx + side2, cy, p)) { p.x += side2 * Math.min(dist, 0.5 - Math.abs(off2) + 0.02); p.mv = true; return; } }
      }
      if (dist <= 0) return;
      var ny = p.y + dy * dist;
      if (ahead && (dy > 0 ? ny > ccy : ny < ccy)) { ny = ccy; bmKick(z, p, nc, nr, dx, dy); }
      if (ny !== p.y) p.mv = true; p.y = ny;
    }
  }
  function bmKick(z, p, c, r, dx, dy) {
    if (!p.kick) return; var b = bmBombAt(z, c, r); if (!b || b.vx || b.vy) return;
    if (bmSolid(z, c + dx, r + dy, null) || bmPlayerAt(z, c + dx, r + dy)) return;
    b.vx = dx; b.vy = dy; z.ev.push(['kick', c, r]);
  }
  function bmPlayerAt(z, c, r) { return z.pl.some(function (q) { return q.alive && Math.floor(q.x) === c && Math.floor(q.y) === r; }); }
  function bmStep(dt) {
    var z = BM; z.t += dt;
    if (z.phase === 'count') { if (Date.now() - z.t0 > 3200) { z.phase = 'play'; z.t = 0; z.ev.push(['go']); } else return; }
    if (z.phase === 'end') return;
    z.pl.forEach(function (p, k) { p.id = k; });
    /* máquina e quem caiu/está ausente */
    z.pl.forEach(function (p, k) { var pp = S.players[k]; if (p.alive && pp && (pp.bot || pp.gone)) bmBot(z, p, k, pp.bot ? S.level : 'medio', dt); });
    z.pl.forEach(function (p) {
      if (!p.alive) return;
      bmMove(z, p, dt);
      var c = Math.floor(p.x), r = Math.floor(p.y), it = z.items[bmIdx(c, r)];
      if (it) { delete z.items[bmIdx(c, r)]; if (it === 'b') p.max = Math.min(8, p.max + 1); else if (it === 'f') p.rng = Math.min(9, p.rng + 1); else if (it === 's') p.spd = Math.min(6, p.spd + 1); else p.kick = true; z.ev.push(['item', p.id, it]); }
      if (p.bomb) {
        p.bomb = false;
        var mine = z.bombs.filter(function (b) { return b.own === p.id; }).length;
        if (mine < p.max && !bmBombAt(z, c, r)) {
          var pass = {}; z.pl.forEach(function (q) { if (q.alive && Math.abs(q.x - (c + 0.5)) < 0.95 && Math.abs(q.y - (r + 0.5)) < 0.95) pass[q.id] = 1; });
          z.bombs.push({ id: ++z.bid, x: c + 0.5, y: r + 0.5, own: p.id, rng: p.rng, t: BMFUSE, pass: pass, vx: 0, vy: 0 }); z.ev.push(['bomb', c, r]);
        }
      }
    });
    /* bombas: deixam de ser atravessáveis quando o dono sai; chutadas deslizam */
    z.bombs.forEach(function (b) {
      Object.keys(b.pass).forEach(function (id) { var q = z.pl[id]; if (!q || !q.alive || Math.abs(q.x - b.x) >= 0.95 || Math.abs(q.y - b.y) >= 0.95) delete b.pass[id]; });
      if (b.vx || b.vy) {
        var nx = b.x + b.vx * 7 * dt, ny = b.y + b.vy * 7 * dt, cc = Math.floor(b.x), cr = Math.floor(b.y), tc = cc + b.vx, tr = cr + b.vy;
        var crossing = b.vx ? (b.vx > 0 ? nx > cc + 0.5 : nx < cc + 0.5) : (b.vy > 0 ? ny > cr + 0.5 : ny < cr + 0.5);
        if (crossing && (bmSolid(z, tc, tr, null, true) || z.bombs.some(function (o) { return o !== b && Math.floor(o.x) === tc && Math.floor(o.y) === tr; }) || bmPlayerAt(z, tc, tr))) { b.x = cc + 0.5; b.y = cr + 0.5; b.vx = b.vy = 0; z.ev.push(['stop', cc, cr]); }
        else { b.x = nx; b.y = ny; }
      }
      b.t -= dt;
    });
    var boomed = true;
    while (boomed) { boomed = false; for (var k = 0; k < z.bombs.length; k++) if (z.bombs[k].t <= 0) { bmExplode(z, z.bombs[k]); boomed = true; break; } }
    z.flames = z.flames.filter(function (f) { f.t -= dt; return f.t > 0; });
    /* fogo mata */
    z.pl.forEach(function (p) {
      if (!p.alive) return; var c = Math.floor(p.x), r = Math.floor(p.y);
      if (z.flames.some(function (f) { return f.c === c && f.r === r; })) { p.alive = false; p.dead = z.t; z.ev.push(['die', p.id]); }
    });
    /* buffs no meio do mapa */
    if (z.t >= z.nextBuff) {
      z.nextBuff = z.t + 12; var mc = (BMW - 1) / 2, mr = (BMH - 1) / 2, spots = [[mc, mr], [mc - 1, mr], [mc + 1, mr], [mc, mr - 1], [mc, mr + 1]];
      var free = spots.filter(function (s) { var i = bmIdx(s[0], s[1]); return !z.g[i] && !z.items[i] && !bmBombAt(z, s[0], s[1]); });
      if (free.length) { var sp = free[Math.floor(Math.random() * free.length)]; z.items[bmIdx(sp[0], sp[1])] = bmRandItem(); z.ev.push(['buff', sp[0], sp[1]]); }
    }
    /* morte súbita: paredes fechando em espiral */
    if (z.t >= BMSUDDEN) {
      if (!z.sudden) { z.sudden = { list: bmSpiral(), k: 0, acc: 0 }; z.ev.push(['sudden']); }
      z.sudden.acc += dt;
      while (z.sudden.acc >= 0.28 && z.sudden.k < z.sudden.list.length) {
        z.sudden.acc -= 0.28; var cell = z.sudden.list[z.sudden.k++], ci = bmIdx(cell[0], cell[1]);
        if (z.g[ci] === 1) continue;
        z.g[ci] = 1; z.gv++; delete z.items[ci];
        z.bombs = z.bombs.filter(function (b) { return !(Math.floor(b.x) === cell[0] && Math.floor(b.y) === cell[1]); });
        z.pl.forEach(function (p) { if (p.alive && Math.floor(p.x) === cell[0] && Math.floor(p.y) === cell[1]) { p.alive = false; p.dead = z.t; z.ev.push(['die', p.id]); } });
        z.ev.push(['wall', cell[0], cell[1]]);
      }
    }
    /* fim */
    var alive = z.pl.filter(function (p) { return p.alive; });
    if (alive.length <= 1 && !z.endAt) z.endAt = z.t + 1.6;
    if (z.endAt && z.t >= z.endAt && z.phase === 'play') {
      alive = z.pl.filter(function (p) { return p.alive; });
      z.phase = 'end'; z.over = alive.length === 1 ? { winner: alive[0].id, why: 'último de pé' } : { winner: null, why: 'todos explodiram juntos' };
      z.log = alive.length === 1 ? pnames()[alive[0].id] + ' venceu!' : 'Empate!';
      bmSendSnap(); fx('end'); broadcast();
    }
  }
  function bmSpiral() {
    var out = [], t = 1, b = BMH - 2, l = 1, r = BMW - 2;
    while (t <= b && l <= r) {
      for (var c = l; c <= r; c++) out.push([c, t]); t++;
      for (var y = t; y <= b; y++) out.push([r, y]); r--;
      if (t <= b) { for (c = r; c >= l; c--) out.push([c, b]); b--; }
      if (l <= r) { for (y = b; y >= t; y--) out.push([l, y]); l++; }
    }
    return out.slice(0, out.length - 9);
  }
  function bmExplode(z, b) {
    z.bombs.splice(z.bombs.indexOf(b), 1);
    var c0 = Math.floor(b.x), r0 = Math.floor(b.y);
    z.flames.push({ c: c0, r: r0, k: 'c', t: BMFLAME });
    [[1, 0, 'h'], [-1, 0, 'h'], [0, 1, 'v'], [0, -1, 'v']].forEach(function (d) {
      for (var s = 1; s <= b.rng; s++) {
        var c = c0 + d[0] * s, r = r0 + d[1] * s, i = bmIdx(c, r), v = z.g[i];
        if (v === 1) break;
        if (v === 2) { z.g[i] = 0; z.gv++; z.flames.push({ c: c, r: r, k: 'x', t: BMFLAME }); if (z.drops[i]) { z.items[i] = z.drops[i]; delete z.drops[i]; } z.ev.push(['crate', c, r]); break; }
        z.flames.push({ c: c, r: r, k: s === b.rng ? d[2] + (d[0] + d[1] > 0 ? '+' : '-') : d[2], t: BMFLAME });
        if (z.items[i] && !(z.drops[i])) { delete z.items[i]; }
        var ob = bmBombAt(z, c, r); if (ob) { ob.t = Math.min(ob.t, 0.06); ob.x = c + 0.5; ob.y = r + 0.5; ob.vx = ob.vy = 0; break; }
      }
    });
    z.ev.push(['boom', c0, r0]);
  }
  /* ---------- máquina ---------- */
  function bmDanger(z, extra) {
    var D = new Float32Array(BMW * BMH).fill(99);
    z.flames.forEach(function (f) { D[bmIdx(f.c, f.r)] = 0; });
    if (z.sudden) for (var q = z.sudden.k; q < Math.min(z.sudden.list.length, z.sudden.k + 14); q++) { var sc2 = z.sudden.list[q]; D[bmIdx(sc2[0], sc2[1])] = Math.min(D[bmIdx(sc2[0], sc2[1])], 0.3 + (q - z.sudden.k) * 0.28); }
    var bs = z.bombs.map(function (b) { return { c: Math.floor(b.x), r: Math.floor(b.y), t: b.t, rng: b.rng }; }); if (extra) bs.push(extra);
    bs.forEach(function (b) {
      D[bmIdx(b.c, b.r)] = Math.min(D[bmIdx(b.c, b.r)], b.t);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { for (var s = 1; s <= b.rng; s++) { var c = b.c + d[0] * s, r = b.r + d[1] * s, i = bmIdx(c, r); if (z.g[i]) break; D[i] = Math.min(D[i], b.t); } });
    });
    return D;
  }
  function bmBFS(z, sc, sr, p, ok) {
    var prev = new Int16Array(BMW * BMH).fill(-1), dist = new Int16Array(BMW * BMH).fill(-1), q = [bmIdx(sc, sr)], s0 = q[0]; dist[s0] = 0;
    for (var qi = 0; qi < q.length; qi++) {
      var cur = q[qi], c = cur % BMW, r = (cur / BMW) | 0;
      if (qi > 0 && ok(cur, dist[cur])) { var path = []; for (var k = cur; k !== s0; k = prev[k]) path.unshift(k); return path; }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nc = c + d[0], nr = r + d[1], n = bmIdx(nc, nr); if (dist[n] >= 0 || bmSolid(z, nc, nr, null)) return;
        dist[n] = dist[cur] + 1; prev[n] = cur; q.push(n);
      });
    }
    if (ok(s0, 0)) return [];
    return null;
  }
  function bmBot(z, p, k, Lv, dt) {
    var A = p.ai; A.cd = (A.cd || 0) - dt;
    var c = Math.floor(p.x), r = Math.floor(p.y), here = bmIdx(c, r), spd = 3.0 + p.spd * 0.55;
    /* segue o caminho atual */
    if (A.path && A.path.length) {
      var nx = A.path[0] % BMW + 0.5, ny = ((A.path[0] / BMW) | 0) + 0.5;
      if (Math.abs(p.x - nx) < 0.08 && Math.abs(p.y - ny) < 0.08) { A.path.shift(); }
      else { p.inp = Math.abs(p.x - nx) > Math.abs(p.y - ny) ? (nx > p.x ? 'r' : 'l') : (ny > p.y ? 'd' : 'u'); }
      if (A.path.length && A.cd > 0) return;
    }
    if (A.cd > 0) return;
    A.cd = Lv === 'facil' ? 0.5 : Lv === 'medio' ? 0.28 : 0.16;
    var D = bmDanger(z), stepT = 1 / spd;
    var safeOK = function (i, d) { return D[i] > 50 && !bmFlameOn(z, i); };
    var reachSafe = function (i, d) { return D[i] - d * stepT > 0.25; };
    if (D[here] < 50) {
      var esc = bmBFS(z, c, r, p, function (i) { return D[i] > 50; }); A.path = esc || []; if (!esc) p.inp = ''; return;
    }
    /* coisas boas por perto */
    var itm = bmBFS(z, c, r, p, function (i, d) { return z.items[i] && d <= (Lv === 'facil' ? 4 : 9) && safeOK(i); });
    if (itm && itm.length) { A.path = itm.filter(function (i) { return D[i] > 50; }).length === itm.length ? itm : itm.slice(0, 1); return; }
    /* bomba: perto de caixa ou adversário na linha */
    var mine = z.bombs.filter(function (b) { return b.own === k; }).length;
    var target = bmHits(z, c, r, p.rng, k);
    if (mine < p.max && target && (Lv !== 'facil' || Math.random() < 0.6)) {
      var D2 = bmDanger(z, { c: c, r: r, t: BMFUSE, rng: p.rng });
      var esc2 = bmBFS(z, c, r, p, function (i, d) { return D2[i] > 50; });
      if (esc2 && esc2.length && esc2.length <= 5) { p.bomb = true; A.path = esc2; return; }
    }
    /* anda até uma casa ao lado de caixa ou perto de adversário */
    var aim = bmBFS(z, c, r, p, function (i, d) { if (!safeOK(i)) return false; var cc = i % BMW, rr = (i / BMW) | 0; return !!bmHits(z, cc, rr, p.rng, k, Lv === 'dificil'); });
    if (z.sudden && !(A.path && A.path.length)) { var mc = (BMW - 1) / 2, mr = (BMH - 1) / 2, cen = bmBFS(z, c, r, p, function (i) { var cc = i % BMW, rr = (i / BMW) | 0; return Math.abs(cc - mc) + Math.abs(rr - mr) <= 2 && D[i] > 50; }); if (cen && cen.length) { A.path = cen.slice(0, 4); return; } }
    if (aim && aim.length) { var ok = []; for (var j = 0; j < aim.length && D[aim[j]] > 50; j++) ok.push(aim[j]); A.path = ok.slice(0, Lv === 'facil' ? 2 : 6); if (!A.path.length) p.inp = ''; return; }
    p.inp = '';
  }
  function bmFlameOn(z, i) { var c = i % BMW, r = (i / BMW) | 0; return z.flames.some(function (f) { return f.c === c && f.r === r; }); }
  function bmHits(z, c, r, rng, me, enemiesOnly) {
    var hit = 0;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      for (var s = 1; s <= rng; s++) {
        var cc = c + d[0] * s, rr = r + d[1] * s, v = z.g[bmIdx(cc, rr)];
        if (v === 1) break;
        if (z.pl.some(function (q, j) { return j !== me && q.alive && Math.floor(q.x) === cc && Math.floor(q.y) === rr; })) hit += 3;
        if (v === 2) { if (!enemiesOnly) hit += 1; break; }
      }
    });
    return hit;
  }
  /* ---------- rede ---------- */
  function bmAct(i, d) {
    var z = BM; if (!z) return;
    if (d.t === 'in') { var p = z.pl[i]; if (!p) return; p.inp = ({ u: 1, d: 1, l: 1, r: 1 })[d.d] ? d.d : ''; if (d.b) p.bomb = true; }
  }
  function bmSnap() {
    var z = BM;
    var s = { t: 'bms', ph: z.phase, tm: Math.round(z.t * 10) / 10, cd: z.phase === 'count' ? Math.max(0, 3200 - (Date.now() - z.t0)) : 0,
      p: z.pl.map(function (p) { return [Math.round(p.x * 100), Math.round(p.y * 100), p.alive ? 1 : 0, p.dir, p.mv ? 1 : 0, p.max, p.rng, p.spd, p.kick ? 1 : 0]; }),
      b: z.bombs.map(function (b) { return [b.id, Math.round(b.x * 100), Math.round(b.y * 100), Math.round(b.t * 10), b.own]; }),
      f: z.flames.map(function (f) { return [f.c, f.r, f.k]; }), it: Object.keys(z.items).map(function (i) { return [+i, z.items[i]]; }),
      ev: z.ev, gv: z.gv, sd: !!z.sudden };
    z.gN = (z.gN || 0) + 1;
    if (z.gv !== z.sentGv || z.gN % 30 === 0) { s.g = z.g.join(''); z.sentGv = z.gv; }
    return s;
  }
  function bmSendSnap() {
    var s = bmSnap(); BM.ev = [];
    relayAll(s); bmRecv(s);
  }
  function bmView(i) { return { t: 'state', game: 'bomba', you: i, my: false, names: pnames(), over: BM.over, phase: BM.phase, log: BM.log, fx: FX, g: BM.g.join('') }; }
  /* ---------- cliente ---------- */
  function bmRecv(s) {
    var C = S.bmC || (S.bmC = { pp: [], g: null, fl: {}, fxs: [], parts: [] });
    if (s.g) C.g = s.g.split('').map(Number);
    var now = performance.now();
    s.p.forEach(function (q, k) { var o = C.pp[k]; if (!o) C.pp[k] = { x: q[0] / 100, y: q[1] / 100 }; C.pp[k].tx = q[0] / 100; C.pp[k].ty = q[1] / 100; C.pp[k].q = q; if (!q[2] && !C.pp[k].deadAt) C.pp[k].deadAt = now; if (q[2]) C.pp[k].deadAt = 0; });
    C.b = s.b; C.f = s.f; C.it = s.it; C.ph = s.ph; C.tm = s.tm; C.cd = s.cd; C.sd = s.sd; C.at = now;
    var me = S.view ? S.view.you : 0;
    (s.ev || []).forEach(function (e) {
      if (e[0] === 'boom') { knock(0, 70, 0.3, 1, 1.3, 40); swish(0, 0.35, 0.18, 300, 900); C.shake = now; bmFx(C, 'boom', e[1] + 0.5, e[2] + 0.5, now); for (var j = 0; j < 14; j++) { var an = Math.random() * 7, sp = 2 + Math.random() * 3; bmPart(C, e[1] + 0.5, e[2] + 0.5, Math.cos(an) * sp, Math.sin(an) * sp - 1, 0.35 + Math.random() * 0.3, Math.random() < 0.5 ? '#ffd23f' : '#ff7a1a', 0.04 + Math.random() * 0.03, { g: 2 }); } }
      else if (e[0] === 'crate') { for (var j2 = 0; j2 < 8; j2++) { var an2 = -Math.PI * Math.random(), sp2 = 1.5 + Math.random() * 2.5; bmPart(C, e[1] + 0.5, e[2] + 0.5, Math.cos(an2) * sp2, Math.sin(an2) * sp2, 0.6 + Math.random() * 0.3, j2 % 2 ? '#b97a43' : '#8a5530', 0.05 + Math.random() * 0.04, { sq: 1, g: 6 }); } bmFx(C, 'puff', e[1] + 0.5, e[2] + 0.5, now); }
      else if (e[0] === 'bomb') knock(0, 400, 0.05, 0.5, 3, 200);
      else if (e[0] === 'item') { if (e[1] === me) { [880, 1175, 1568].forEach(function (f, j) { tone(j * 0.06, f, 0.12, 0.04, 'triangle'); }); toast(BMITEMS[e[2]].e + ' <b>' + BMITEMS[e[2]].n + '</b>', 0, 1100); } else tone(0, 990, 0.08, 0.02, 'triangle'); }
      else if (e[0] === 'die') { [440, 330, 220, 150].forEach(function (f, j) { tone(j * 0.09, f, 0.15, 0.05, 'square'); }); }
      else if (e[0] === 'kick') knock(0, 160, 0.08, 0.8, 2.5, 80);
      else if (e[0] === 'go') { tone(0, 1046, 0.3, 0.06, 'triangle'); }
      else if (e[0] === 'buff') { tone(0, 1318, 0.15, 0.03, 'sine'); tone(0.08, 1760, 0.2, 0.03, 'sine'); }
      else if (e[0] === 'sudden') { toast('⚠️ <b>Morte súbita!</b> As paredes estão fechando', 0, 2200); [220, 196, 175].forEach(function (f, j) { tone(j * 0.2, f, 0.3, 0.06, 'sawtooth'); }); }
      else if (e[0] === 'wall') knock(0, 120, 0.06, 0.5, 2, 60);
    });
    if (C.ph === 'count') { var sec = Math.ceil(C.cd / 1000); if (sec !== C.lastSec && sec > 0) { C.lastSec = sec; tone(0, 660, 0.12, 0.05, 'triangle'); } }
  }
  function bmDraw() {
    var cv = mainEl.querySelector('canvas.bmc'); if (!cv || !S.bmC || !S.bmC.g) return;
    var C = S.bmC, rw = cv.clientWidth; if (!rw) return;
    var dpr = window.devicePixelRatio || 1, w = Math.round(rw * dpr), h = Math.round(w * BMH / BMW);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var ctx = cv.getContext('2d'), u = w / BMW, now = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var sh = C.shake && now - C.shake < 220 ? (1 - (now - C.shake) / 220) * u * 0.08 : 0;
    ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
    ctx.scale(u, u);
    for (var r = 0; r < BMH; r++) for (var c = 0; c < BMW; c++) {
      var v = C.g[bmIdx(c, r)];
      if (v === 1) { ctx.fillStyle = '#5d6a73'; ctx.fillRect(c, r, 1, 1); ctx.fillStyle = '#7b8a94'; ctx.fillRect(c + 0.06, r + 0.06, 0.88, 0.62); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(c, r + 0.9, 1, 0.1); }
      else { ctx.fillStyle = (c + r) % 2 ? '#8fc97a' : '#86c171'; ctx.fillRect(c, r, 1, 1); }
      if (v === 2) {
        ctx.fillStyle = '#b97a43'; qRR(ctx, c + 0.05, r + 0.05, 0.9, 0.9, 0.12); ctx.fill();
        ctx.strokeStyle = '#8a5530'; ctx.lineWidth = 0.07; ctx.strokeRect(c + 0.18, r + 0.18, 0.64, 0.64);
        ctx.beginPath(); ctx.moveTo(c + 0.18, r + 0.18); ctx.lineTo(c + 0.82, r + 0.82); ctx.moveTo(c + 0.82, r + 0.18); ctx.lineTo(c + 0.18, r + 0.82); ctx.stroke();
      }
    }
    /* itens */
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    (C.it || []).forEach(function (q) {
      var i = q[0], c2 = i % BMW, r2 = (i / BMW) | 0, bob = Math.sin(now / 250 + i) * 0.05;
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(c2 + 0.5, r2 + 0.5 + bob, 0.38, 0, 7); ctx.fill();
      ctx.strokeStyle = 'hsl(' + (now / 6 % 360) + ',80%,55%)'; ctx.lineWidth = 0.06; ctx.stroke();
      ctx.font = '0.5px sans-serif'; ctx.fillStyle = '#000'; ctx.fillText(BMITEMS[q[1]].e, c2 + 0.5, r2 + 0.53 + bob);
    });
    /* bombas: carregando (pavio encurta, pulsa cada vez mais rápido, faíscas, anel do tempo) */
    (C.b || []).forEach(function (q) {
      var x = q[1] / 100, y = q[2] / 100, t = q[3] / 10, fr = Math.max(0, Math.min(1, t / BMFUSE)), urg = 1 - fr;
      var freq = 1.6 + urg * urg * 9, ph = now / 1000 * freq * Math.PI * 2, pul = 1 + Math.sin(ph) * (0.035 + urg * 0.09);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 0.04, y + 0.34, 0.3 * pul, 0.09, 0, 0, 7); ctx.fill();
      /* anel do tempo */
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(x, y, 0.44, 0, 7); ctx.stroke();
      ctx.strokeStyle = t < 0.8 ? 'rgba(255,80,60,.9)' : 'rgba(255,210,63,.85)'; ctx.beginPath(); ctx.arc(x, y, 0.44, -Math.PI / 2, -Math.PI / 2 + fr * Math.PI * 2); ctx.stroke();
      var gr = ctx.createRadialGradient(x - 0.11, y - 0.12, 0.02, x, y, 0.36 * pul); gr.addColorStop(0, '#7a7a8c'); gr.addColorStop(0.5, '#2a2a34'); gr.addColorStop(1, '#0d0d12');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, 0.33 * pul * (1 + Math.sin(ph) * 0.03), 0.33 * pul * (1 - Math.sin(ph) * 0.03), 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - 0.12, y - 0.13, 0.08, 0.05, -0.6, 0, 7); ctx.fill();
      /* brilho vermelho que cresce e pisca no fim */
      var glow = urg * urg * 0.55 + (t < 0.6 ? (Math.sin(now / 35) > 0 ? 0.45 : 0) : 0);
      if (glow > 0.02) { ctx.fillStyle = 'rgba(255,' + (t < 0.6 ? 230 : 60) + ',' + (t < 0.6 ? 220 : 40) + ',' + glow + ')'; ctx.beginPath(); ctx.arc(x, y, 0.33 * pul, 0, 7); ctx.fill(); }
      /* pavio que encurta */
      ctx.fillStyle = '#4a4a55'; ctx.fillRect(x + 0.1, y - 0.33, 0.12, 0.08);
      var p0 = [x + 0.16, y - 0.3], p1 = [x + 0.34, y - 0.52], p2 = [x + 0.44, y - 0.36], L = 0.15 + fr * 0.85, tipX, tipY;
      ctx.strokeStyle = '#d6b37a'; ctx.lineWidth = 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
      for (var s = 1; s <= 10; s++) { var tt = s / 10 * L, a1 = (1 - tt) * (1 - tt), b1 = 2 * (1 - tt) * tt, c1 = tt * tt; tipX = a1 * p0[0] + b1 * p1[0] + c1 * p2[0]; tipY = a1 * p0[1] + b1 * p1[1] + c1 * p2[1]; ctx.lineTo(tipX, tipY); }
      ctx.stroke();
      if (Math.random() < 0.7) bmPart(C, tipX, tipY, (Math.random() - 0.5) * 2.2, -Math.random() * 2.2, 0.25 + Math.random() * 0.2, Math.random() < 0.5 ? '#ffd23f' : '#ff7a1a', 0.035);
      var sg = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 0.13); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.4, 'rgba(255,190,40,.9)'); sg.addColorStop(1, 'rgba(255,120,20,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(tipX, tipY, 0.13 + Math.random() * 0.04, 0, 7); ctx.fill();
    });
    /* fogo: braços que crescem e somem, com brilho */
    var seen = {};
    (C.f || []).forEach(function (q) { var key = q[0] + ',' + q[1]; seen[key] = 1; if (!C.fl[key]) C.fl[key] = { t0: now, k: q[2], c: q[0], r: q[1] }; });
    Object.keys(C.fl).forEach(function (key) { if (!seen[key]) { var o = C.fl[key]; bmFx(C, 'smoke', o.c + 0.5, o.r + 0.5, now); delete C.fl[key]; } });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    Object.keys(C.fl).forEach(function (key) {
      var o = C.fl[key], age = (now - o.t0) / (BMFLAME * 1000), k = o.k, grow = Math.min(1, age * 5), fade = age > 0.6 ? Math.max(0, 1 - (age - 0.6) / 0.4) : 1;
      var w = (0.42 + Math.sin(now / 40 + o.c * 2.1 + o.r * 1.3) * 0.06) * grow * (0.5 + fade * 0.5), cx = o.c + 0.5, cy = o.r + 0.5;
      [[1, 'rgba(255,90,20,' + 0.55 * fade + ')'], [0.62, 'rgba(255,190,40,' + 0.8 * fade + ')'], [0.3, 'rgba(255,250,220,' + 0.95 * fade + ')']].forEach(function (L2) {
        var ww = w * L2[0]; ctx.fillStyle = L2[1];
        if (k === 'c' || k === 'x') { ctx.beginPath(); ctx.arc(cx, cy, ww * 1.15, 0, 7); ctx.fill(); }
        if (k[0] === 'h') { var e1 = k[1] === '+' ? 0.5 - ww * 0.2 : 0.5, e0 = k[1] === '-' ? 0.5 - ww * 0.2 : 0.5; ctx.beginPath(); qRR(ctx, cx - e0 - 0.02, cy - ww, e0 + e1 + 0.04, ww * 2, k.length > 1 ? ww : 0); ctx.fill(); }
        if (k[0] === 'v') { var f1 = k[1] === '+' ? 0.5 - ww * 0.2 : 0.5, f0 = k[1] === '-' ? 0.5 - ww * 0.2 : 0.5; ctx.beginPath(); qRR(ctx, cx - ww, cy - f0 - 0.02, ww * 2, f0 + f1 + 0.04, k.length > 1 ? ww : 0); ctx.fill(); }
      });
      if (BMSPR && Math.random() < 0.25) bmPart(C, cx + (Math.random() - 0.5) * 0.6, cy + (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.5, -1 - Math.random(), 0.35, '#ffb347', 0.05);
    });
    ctx.restore();
    /* efeitos: estouro, fumaça, lascas */
    C.fxs = C.fxs.filter(function (e) {
      var a = (now - e.t0) / e.d; if (a >= 1) return false;
      if (e.k === 'boom') {
        if (BMSPR) { var fi = Math.min(8, Math.floor(a * 9)); bmSpr(ctx, 14 + fi, e.x, e.y, 1.9 + a * 0.4, 1); if (a < 0.3) bmSpr(ctx, 25, e.x, e.y, 0.8 + a * 5, 1 - a / 0.3); }
        else { ctx.fillStyle = 'rgba(255,240,180,' + (1 - a) + ')'; ctx.beginPath(); ctx.arc(e.x, e.y, 0.3 + a * 0.9, 0, 7); ctx.fill(); }
      } else if (e.k === 'smoke') {
        if (BMSPR) bmSpr(ctx, 24, e.x + Math.sin(e.t0) * 0.1, e.y - a * 0.5, 0.55 + a * 0.5, 0.32 * (1 - a));
        else { ctx.fillStyle = 'rgba(80,80,80,' + 0.3 * (1 - a) + ')'; ctx.beginPath(); ctx.arc(e.x, e.y - a * 0.4, 0.3 + a * 0.3, 0, 7); ctx.fill(); }
      } else if (e.k === 'puff' && BMSPR) bmSpr(ctx, 23, e.x, e.y - a * 0.3, 0.6 + a * 0.8, 0.8 * (1 - a));
      return true;
    });
    /* partículas */
    var dts = Math.min(0.05, (now - (C.lastF || now)) / 1000); C.lastF = now;
    C.parts = C.parts.filter(function (p) {
      p.life -= dts; if (p.life <= 0) return false;
      p.x += p.vx * dts; p.y += p.vy * dts; p.vy += (p.g || 3) * dts;
      ctx.globalAlpha = Math.min(1, p.life * 4); ctx.fillStyle = p.c;
      if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 12); ctx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; return true;
    });
    /* jogadores (suaviza entre as fotos) */
    var names = S.view ? S.view.names : [];
    C.pp.forEach(function (o, k) {
      if (!o.q) return;
      var a = Math.min(1, 0.35 + (o.q[7] || 0) * 0.04); o.x += (o.tx - o.x) * a; o.y += (o.ty - o.y) * a;
      if (Math.abs(o.tx - o.x) > 1.5 || Math.abs(o.ty - o.y) > 1.5) { o.x = o.tx; o.y = o.ty; }
      var dead = !o.q[2], dt2 = dead ? (now - o.deadAt) / 900 : 0; if (dead && dt2 > 1) return;
      var bob = o.q[4] ? Math.abs(Math.sin(now / 90)) * 0.07 : 0, x = o.x, y = o.y - bob;
      ctx.save(); ctx.translate(x, y); if (dead) { ctx.rotate(dt2 * 8); ctx.scale(1 - dt2, 1 - dt2); ctx.globalAlpha = 1 - dt2; }
      ctx.fillStyle = 'rgba(0,0,0,.25)'; if (!dead) { ctx.beginPath(); ctx.ellipse(0.02, 0.36 + bob, 0.27, 0.09, 0, 0, 7); ctx.fill(); }
      if (BMSPR) { bmDrawChar(ctx, o, k, now, dead, dt2); ctx.restore(); }
      else {
      var col = BMCOL[k];
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0.06, 0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -0.2, 0.24, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.03; ctx.stroke();
      ctx.fillStyle = k === 0 ? '#f2a0a0' : '#ffd6a8'; ctx.beginPath(); ctx.ellipse(0, -0.18, 0.16, 0.12, 0, 0, 7); ctx.fill();
      var dx = [0, 0.06, 0, -0.06][o.q[3]], dy = [-0.04, 0, 0.03, 0][o.q[3]];
      if (o.q[3] !== 0) { ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(-0.06 + dx, -0.19 + dy, 0.03, 0, 7); ctx.arc(0.06 + dx, -0.19 + dy, 0.03, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -0.46, 0.05, 0, 7); ctx.fill();
      ctx.restore();
      }
      if (!dead) { ctx.font = 'bold 0.26px sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(k === (S.view && S.view.you) ? 'Você' : String(names[k] || '').replace(/ 🤖$/, ''), x + 0.02, y - 0.62); ctx.fillStyle = '#fff'; ctx.fillText(k === (S.view && S.view.you) ? 'Você' : String(names[k] || '').replace(/ 🤖$/, ''), x, y - 0.64); }
    });
    if (C.ph === 'count') { var sec = Math.ceil((C.cd - (now - C.at)) / 1000); ctx.font = 'bold 2.4px sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillText(sec > 0 ? sec : 'JÁ!', BMW / 2 + 0.08, BMH / 2 + 0.1); ctx.fillStyle = '#fff'; ctx.fillText(sec > 0 ? sec : 'JÁ!', BMW / 2, BMH / 2); }
    mainEl.querySelectorAll('.bmpl span').forEach(function (sp, k) { var o = C.pp[k], dead = o && o.q && !o.q[2]; if (sp.classList.contains('dead') !== !!dead) { sp.classList.toggle('dead', !!dead); sp.lastChild.textContent = dead ? ' 💀' : ''; } });
    var hud = mainEl.querySelector('.bmhud'); if (hud && S.view) {
      var me = C.pp[S.view.you], q2 = me && me.q, tl = Math.max(0, BMSUDDEN - (C.tm || 0));
      var txt = q2 ? '💣 ' + q2[5] + ' · 🔥 ' + q2[6] + ' · 👟 ' + q2[7] + (q2[8] ? ' · 🦶' : '') : '';
      txt += ' · ⏱ ' + (C.sd ? '<b class="bmsd">morte súbita</b>' : Math.floor(tl / 60) + ':' + ('0' + Math.floor(tl % 60)).slice(-2));
      if (hud.innerHTML !== txt) hud.innerHTML = txt;
    }
  }
  if (window.__jogosTest) window.__bmC = function () { return S.bmC; };
  /* sprites CC0 (Kenney): carregados como imagem a partir dos bytes, sem depender de img-src da página */
  var BMSPR = null;
  (function () {
    var urls = [PBASE + 'assets/bombardeio-sprites.png', 'https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@main/assets/bombardeio-sprites.png'], k = 0;
    (function next() {
      if (k >= urls.length || !window.createImageBitmap) return;
      fetch(urls[k++]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).then(function (im) { BMSPR = im; }, next);
    })();
  })();
  function bmSpr(ctx, i, x, y, size, alpha, sx, sy) {
    if (!BMSPR) return; var C2 = 112, ix = (i % 8) * C2, iy = ((i / 8) | 0) * C2;
    ctx.globalAlpha = alpha == null ? 1 : alpha; var w = size * (sx || 1), h = size * (sy || 1);
    ctx.drawImage(BMSPR, ix, iy, C2, C2, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1;
  }
  function bmPart(C, x, y, vx, vy, life, c, s, extra) { if (C.parts.length > 400) return; C.parts.push(Object.assign({ x: x, y: y, vx: vx, vy: vy, life: life, c: c, s: s }, extra || {})); }
  function bmFx(C, k, x, y, now) { C.fxs.push({ k: k, x: x, y: y, t0: now, d: k === 'boom' ? 650 : k === 'smoke' ? 800 : 600 }); }
  /* personagem: corpo que estica e achata ao andar, mãos balançando, rosto olhando para o lado */
  function bmDrawChar(ctx, o, k, now, dead, dt2) {
    var mv = o.q[4] && !dead, dir = o.q[3], ph = now / 1000 * 9 + k;
    var sq = mv ? Math.sin(ph * 2) * 0.07 : Math.sin(now / 600 + k) * 0.02;
    var win = S.view && S.view.over && S.view.over.winner === k;
    bmSpr(ctx, 13, 0.02, 0.38, 0.72, 0.9, 1, 0.45);
    var bw = 0.84 * (1 + sq), bh = 0.84 * (1 - sq), by = -0.04 - (mv ? Math.abs(Math.sin(ph)) * 0.08 : 0) + (0.84 - bh) / 2;
    var sw = mv ? Math.sin(ph) * 0.07 : 0, hx = 0.45;
    if (dir === 0) bmSpr(ctx, 4 + k, -hx, by + 0.1 - sw, 0.3, 1), bmSpr(ctx, 4 + k, hx, by + 0.1 + sw, 0.3, 1, -1);
    bmSpr(ctx, k, 0, by, 0.84, 1, bw / 0.84, bh / 0.84);
    if (dir !== 0 || dead) {
      var fx2 = dead ? 0 : [0, 0.09, 0, -0.09][dir], fy = dead ? 0 : dir === 2 ? 0.04 : 0;
      bmSpr(ctx, dead ? 10 : win ? 11 : mv ? 9 : 8, fx2, by - 0.03 + fy, 0.62, 1);
    }
    if (dir !== 0) { bmSpr(ctx, 4 + k, -hx, by + 0.12 - sw, 0.3, 1); bmSpr(ctx, 4 + k, hx, by + 0.12 + sw, 0.3, 1, -1); }
  }
  function bmFrame() { requestAnimationFrame(bmFrame); if (S.game === 'bomba' && S.screen === 'game') bmDraw(); }
  requestAnimationFrame(bmFrame);
  function bmH() {
    var v = S.view;
    var h = '<div class="bmz"><div class="bmtop"><div class="bmhud"></div><div class="bmpl">' + v.names.map(function (nm, k) {
      var q = S.bmC && S.bmC.pp[k] && S.bmC.pp[k].q, dead = q && !q[2];
      return '<span class="' + (dead ? 'dead' : '') + '"><i style="background:' + BMCOL[k] + '"></i>' + esc(k === v.you ? 'Você' : nm) + '<b>' + (dead ? ' 💀' : '') + '</b></span>';
    }).join('') + '</div></div>' +
      '<canvas class="bmc"></canvas>' +
      '<div class="bmpad"><div class="bmdp"><button data-bm="u">▲</button><button data-bm="l">◀</button><button data-bm="r">▶</button><button data-bm="d">▼</button></div><button data-bm="b" class="bmbomb">💣</button></div>' +
      '<p class="mut bmhelp">Setas ou WASD para andar · Espaço para soltar bomba</p>';
    if (v.over) h += '<div class="ov late"><div class="card"><h2>' + (v.over.winner == null ? 'Empate! 💥' : esc(v.names[v.over.winner]) + ' venceu! 🧨') + '</h2><p class="mut">' + esc(v.over.winner == null ? 'Todo mundo explodiu junto.' : 'Último de pé.') + '</p>' + nextBtn('Jogar de novo') + '</div></div>';
    return h + '</div>';
  }
  /* controles: guarda as teclas apertadas e manda só quando muda */
  S.bmKeys = [];
  function bmInput(bomb) {
    var d = S.bmKeys.length ? S.bmKeys[S.bmKeys.length - 1] : '';
    if (d === S.bmSent && !bomb) return; S.bmSent = d;
    send({ t: 'in', d: d, b: bomb ? 1 : 0 });
  }
  var BMKEY = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' };
  function bmActive() { return S.game === 'bomba' && S.screen === 'game' && S.view && !S.view.over && !MINI; }
  window.addEventListener('keydown', function (e) {
    if (!bmActive()) return; var t = e.composedPath && e.composedPath()[0]; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    var k = BMKEY[e.key];
    if (k) { e.preventDefault(); if (S.bmKeys.indexOf(k) < 0) { S.bmKeys.push(k); bmInput(false); } }
    else if (e.key === ' ' || e.key === 'Enter' || e.key === 'x' || e.key === 'X') { e.preventDefault(); if (!e.repeat) bmInput(true); }
  }, true);
  window.addEventListener('keyup', function (e) { var k = BMKEY[e.key]; if (!k) return; S.bmKeys = S.bmKeys.filter(function (x) { return x !== k; }); if (bmActive()) bmInput(false); }, true);
  window.addEventListener('blur', function () { S.bmKeys = []; if (bmActive()) bmInput(false); });
  mainEl.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('[data-bm]'); if (!b || !bmActive()) return; e.preventDefault();
    var k = b.getAttribute('data-bm'); if (k === 'b') { bmInput(true); return; }
    S.bmKeys = [k]; bmInput(false);
    var up = function () { S.bmKeys = []; bmInput(false); window.removeEventListener('pointerup', up, true); }; window.addEventListener('pointerup', up, true);
  });
  function bmStartFx(f, v) { if (f.k === 'start') { S.bmC = null; S.bmKeys = []; S.bmSent = null; } if (f.k === 'end') overSound(v); }

  /* =====================================================================
     UNO
     ===================================================================== */
  var UCOL = ['r', 'y', 'g', 'b'], UCN = { r: 'vermelho', y: 'amarelo', g: 'verde', b: 'azul' };
  var UHEX = { r: '#e53935', y: '#f9c80e', g: '#43a047', b: '#1e88e5' };
  function unoDeck() {
    var d = [], id = 0;
    UCOL.forEach(function (c) {
      d.push({ c: c, v: '0', id: id++ });
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'S', 'R', 'D2'].forEach(function (v) { d.push({ c: c, v: v, id: id++ }, { c: c, v: v, id: id++ }); });
    });
    for (var i = 0; i < 4; i++) d.push({ c: 'w', v: 'W', id: id++ }, { c: 'w', v: 'W4', id: id++ });
    return shuffle(d);
  }
  function unoPts(h) { return h.reduce(function (s, c) { return s + (c.c === 'w' ? 50 : /^\d$/.test(c.v) ? +c.v : 20); }, 0); }
  function unoOk(card, top, color) { return card.c === 'w' || card.c === color || card.v === top.v; }
  function unoDraw() {
    if (!U.deck.length) {
      var top = U.pile.pop(); U.deck = shuffle(U.pile); U.pile = [top];
    }
    return U.deck.pop() || null;
  }
  function unoGive(i, n) { for (var k = 0; k < n; k++) { var c = unoDraw(); if (c) U.hands[i].push(c); } }
  function unoNew(fresh) {
    var n = S.players.length, deck = unoDeck(), hands = [];
    for (var i = 0; i < n; i++) hands.push(deck.splice(0, 7));
    var k = deck.length - 1; while (!/^\d$/.test(deck[k].v)) k--;
    var top = deck.splice(k, 1)[0];
    var scores = (!fresh && U && U.scores.length === n) ? U.scores : hands.map(function () { return 0; });
    var start = (!fresh && U) ? (U.start + 1) % n : 0;
    U = { deck: deck, pile: [top], hands: hands, color: top.c, dir: 1, turn: start, start: start, drew: false, drawnId: null,
      uno: hands.map(function () { return false; }), over: null, scores: scores, log: S.players[start].name + ' começa',
      rules: JSON.parse(JSON.stringify(S.urules || {})), pend: 0, pendType: null };
    fx('start');
    broadcast();
  }
  function unoNext(k) {
    var n = S.players.length;
    U.uno[U.turn] = false;
    U.turn = ((U.turn + U.dir * k) % n + n) % n;
    U.drew = false; U.drawnId = null;
  }
  var URULES = [['multi', 'Jogar várias cartas do mesmo número de uma vez'], ['zero', 'O 0 faz todos passarem a mão para o próximo'], ['seven', 'O 7 troca a mão com um jogador à escolha'], ['stack', 'Acumular +2 e +4 (o próximo responde ou compra tudo)']];
  function unoCanStack(card, pendType) { return card.v === 'W4' || (pendType === 'D2' && card.v === 'D2'); }
  /* pode ficar com 1 carta nesta jogada? (2 cartas, ou várias iguais de uma vez com a regra da casa) */
  function unoCanOne(i) {
    if (!U || U.over || U.turn !== i) return false;
    var h = U.hands[i], R = U.rules || {}, top = U.pile[U.pile.length - 1];
    if (h.length === 2) return true;
    if (h.length < 2 || !R.multi || U.drew || U.pend > 0) return false;
    var cnt = {};
    h.forEach(function (c) { if (/^\d$/.test(c.v)) cnt[c.v] = (cnt[c.v] || 0) + 1; });
    return h.some(function (c) { return cnt[c.v] >= h.length - 1 && unoOk(c, top, U.color); });
  }
  function unoAct(i, d) {
    if (!U || U.over || U.turn !== i) return;
    var h = U.hands[i], nm = S.players[i].name, n = S.players.length, top = U.pile[U.pile.length - 1], R = U.rules || {};
    var nx = function () { return ((i + U.dir) % n + n) % n; };
    if (d.t === 'uno') { if (unoCanOne(i)) { U.uno[i] = true; U.log = nm + ' gritou UNO!'; fx('uno', { who: i }); broadcast(); } return; }
    if (d.t === 'draw' && U.pend > 0) {
      var nd = U.pend; unoGive(i, nd); U.pend = 0; U.pendType = null;
      U.log = nm + ' comprou ' + nd + ' cartas acumuladas'; unoNext(1);
      fx('draw', { who: i, n: nd }); broadcast(); return;
    }
    if (d.t === 'draw') {
      if (U.drew) return;
      var c = unoDraw(); if (c) h.push(c);
      U.drew = true; U.drawnId = c ? c.id : null;
      U.log = nm + ' comprou uma carta';
      if (!c || !unoOk(c, top, U.color)) { U.log += ' e passou'; unoNext(1); }
      fx('draw', { who: i });
      broadcast(); return;
    }
    if (d.t === 'pass') { if (!U.drew) return; U.log = nm + ' passou'; unoNext(1); fx('pass', { who: i }); broadcast(); return; }
    if (d.t !== 'play') return;
    var ids = Array.isArray(d.ids) && d.ids.length ? d.ids : [d.id], cards = [], seen = {};
    for (var q = 0; q < ids.length; q++) {
      var cc = null; h.forEach(function (x) { if (x.id === ids[q]) cc = x; });
      if (!cc || seen[cc.id]) return; seen[cc.id] = 1; cards.push(cc);
    }
    if (!cards.length) return;
    var first = cards[0], last = cards[cards.length - 1];
    if (cards.length > 1 && (!R.multi || U.drew || U.pend > 0 || !/^\d$/.test(first.v) || cards.some(function (x) { return x.v !== first.v; }))) return;
    if (U.drew && first.id !== U.drawnId) return;
    if (U.pend > 0 ? !unoCanStack(first, U.pendType) : !unoOk(first, top, U.color)) return;
    if (last.c === 'w' && UCOL.indexOf(d.color) < 0) return;
    cards.forEach(function (x) { h.splice(h.indexOf(x), 1); U.pile.push(x); });
    U.color = last.c === 'w' ? d.color : last.c;
    var lbl = function (x) { return ({ S: 'Bloqueio', R: 'Inverter', D2: '+2', W: 'Coringa', W4: 'Coringa +4' })[x.v] || x.v; };
    U.log = nm + ' jogou ' + (cards.length > 1 ? cards.length + ' cartas ' + first.v + ' (' + cards.map(function (x) { return UCN[x.c]; }).join(', ') + ')'
      : lbl(last) + (last.c === 'w' ? ' e escolheu ' + UCN[U.color] : ' ' + UCN[last.c]));
    if (!h.length) {
      var pts = U.hands.reduce(function (s, hh, x) { return x === i ? s : s + unoPts(hh); }, 0);
      U.scores[i] += pts; U.over = { winner: i, pts: pts };
      fx('play', { v: last.v, who: i, n2: cards.length }); broadcast(); return;
    }
    var pen = h.length === 1 && !U.uno[i];
    if (pen) { unoGive(i, 2); U.log += ' — esqueceu de gritar UNO! +2'; }
    var step = 1, victim = null, vn = 0, swap = false, pairs = null;
    if (last.v === 'S') step = 2;
    else if (last.v === 'R') { U.dir *= -1; if (n === 2) step = 2; }
    else if (last.v === 'D2' || last.v === 'W4') {
      var add = last.v === 'W4' ? 4 : 2;
      if (R.stack) { U.pend = (U.pend || 0) + add; U.pendType = last.v; U.log += ' — ' + S.players[nx()].name + ' responde ou compra ' + U.pend; }
      else { victim = nx(); vn = add; unoGive(victim, add); step = 2; }
    } else if (last.v === '0' && R.zero) {
      var old = U.hands.slice(); for (var x = 0; x < n; x++) U.hands[((x + U.dir) % n + n) % n] = old[x];
      U.uno = U.uno.map(function () { return false; }); swap = true; U.log += ' — todos passaram a mão para o próximo';
      pairs = []; for (var y = 0; y < n; y++) pairs.push([y, ((y + U.dir) % n + n) % n]);
    } else if (last.v === '7' && R.seven) {
      var tg = +d.target;
      if (!(tg >= 0 && tg < n && tg !== i)) { tg = -1; U.hands.forEach(function (hh, x) { if (x !== i && (tg < 0 || hh.length < U.hands[tg].length)) tg = x; }); }
      var tmp = U.hands[i]; U.hands[i] = U.hands[tg]; U.hands[tg] = tmp; U.uno[i] = U.uno[tg] = false; swap = true; pairs = [[i, tg], [tg, i]];
      U.log += ' — trocou de mão com ' + S.players[tg].name;
    }
    fx('play', { v: last.v, who: i, penalty: pen, victim: victim, n: vn, n2: cards.length, swap: swap, pairs: pairs });
    unoNext(step);
    broadcast();
  }
  function unoView(i) {
    return { t: 'state', game: 'uno', you: i, my: !U.over && U.turn === i, names: pnames(),
      counts: U.hands.map(function (h) { return h.length; }), scores: U.scores, top: U.pile[U.pile.length - 1],
      color: U.color, dir: U.dir, turn: U.turn, hand: U.hands[i], drew: U.drew, drawnId: U.drawnId, deck: U.deck.length,
      said: U.uno[i], canUno: unoCanOne(i), log: U.log, over: U.over, fx: FX, pile: U.pile.slice(-4),
      rules: U.rules || {}, pend: U.pend || 0, pendType: U.pendType };
  }
  var USVG = {
    S: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.6"/><line x1="6.6" y1="17.4" x2="17.4" y2="6.6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    R: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>'
  };
  function ucMark(c) { return USVG[c.v] || (c.v === 'D2' ? '+2' : c.v === 'W4' ? '+4' : c.v === 'W' ? '' : c.v); }
  function ucCorner(c) { return c.v === 'W' ? '✦' : ucMark(c); }
  function ucard(c, cls, attrs, style) {
    var center = c.c === 'w'
      ? '<span class="ugrid"><i class="r"></i><i class="y"></i><i class="g"></i><i class="b"></i></span>' + (c.v === 'W4' ? '<b class="m sm">+4</b>' : '')
      : '<b class="m' + (c.v === '6' || c.v === '9' ? ' u' : '') + '">' + ucMark(c) + '</b>';
    return '<div class="uc ' + c.c + (cls ? ' ' + cls : '') + '"' + (attrs || '') + (style ? ' style="' + style + '"' : '') + '>' +
      '<span class="ci c1">' + ucCorner(c) + '</span>' + center + '<span class="ci c2">' + ucCorner(c) + '</span></div>';
  }
  function uback(cls, attrs, inner) { return '<div class="uc back' + (cls ? ' ' + cls : '') + '"' + (attrs || '') + '><span class="bk"></span>' + (inner || '') + '</div>'; }
  function urot(c) { var r = ((c.id * 37) % 29) - 14, x = ((c.id * 13) % 9) - 4, y = ((c.id * 7) % 7) - 3; return 'rotate(' + r + 'deg) translate(' + x + 'px,' + y + 'px)'; }
  var UACT = { play: 'jogou', draw: 'comprou', pass: 'passou', uno: 'UNO!' };
  function unoH() {
    var v = S.view, my = v.my, n = v.names.length;
    var h = '<div class="utable"><div class="felt"><div class="dirarrow">' + (v.dir > 0 ? '↻' : '↺') + '</div></div>';
    v.names.forEach(function (nm, i) {
      var j = (i - v.you + n) % n, ang = (90 + j * 360 / n) * Math.PI / 180;
      var x = 50 + 38 * Math.cos(ang), y = 50 + 40 * Math.sin(ang), cnt = v.counts[i], fan = '';
      for (var k = 0; k < Math.min(cnt, 8); k++) fan += '<i class="mb"></i>';
      var act = v.fx && v.fx.x && v.fx.x.who === i && UACT[v.fx.k] ? '<span class="sact">' + UACT[v.fx.k] + '</span>' : '';
      h += '<div class="seat' + (i === v.turn && !v.over ? ' on' : '') + (i === v.you ? ' me' : '') + (y < 20 ? ' stop' : '') + '" data-i="' + i + '" style="left:' + x + '%;top:' + y + '%">' + act +
        '<b>' + (i === v.you ? 'Você' : esc(nm)) + '</b>' + (i === v.you ? '' : '<span class="fan">' + fan + '</span>') +
        '<small>' + cnt + (cnt === 1 ? ' carta' : ' cartas') + ' · ' + v.scores[i] + ' pts' + (cnt === 1 ? ' · <em>UNO!</em>' : '') + '</small></div>';
    });
    var pile = (v.pile || [v.top]).map(function (c, k, a) {
      return ucard(c, k === a.length - 1 && c.c === 'w' ? 'wsel' : '', '', 'transform:' + urot(c) + (k === a.length - 1 && c.c === 'w' ? ';box-shadow:0 0 0 4px ' + UHEX[v.color] + ',0 4px 10px rgba(0,0,0,.4)' : ''));
    }).join('');
    h += '<div class="ucenter">' + uback('deck' + (my && (!v.drew || v.pend > 0) ? ' ok' : ''), ' data-a="udraw" title="' + (v.pend > 0 ? 'Comprar ' + v.pend + ' cartas' : 'Comprar') + '"', '<em>' + (v.pend > 0 ? '+' + v.pend : v.deck) + '</em>') +
      '<div class="upile">' + pile + '</div></div>' +
      '<div class="ucolor"><span class="cc" style="background:' + UHEX[v.color] + '"></span>' + UCN[v.color] + '</div></div>';
    h += '<div class="st">' + esc(v.log) + ' · ' + (v.over ? 'Fim da rodada' : my ? '<b>Sua vez!</b>' + (v.drew ? ' Jogue a carta comprada ou passe.' : '') : 'Vez de ' + esc(v.names[v.turn])) + '</div>';
    var btns = '';
    if (my && v.canUno) btns += '<button data-a="uuno" class="' + (v.said ? '' : 'pri') + '">' + (v.said ? 'UNO! ✓' : 'Gritar UNO!') + '</button>';
    if (my && v.drew) btns += '<button data-a="upass">Passar</button>';
    if (btns) h += '<div class="row">' + btns + '</div>';
    if (v.pend > 0 && !v.over) h += '<div class="upend">⚠️ +' + v.pend + ' acumulado' + (my ? ' — jogue um ' + (v.pendType === 'D2' ? '+2 ou +4' : '+4') + ' ou clique no monte para comprar ' + v.pend : ' para ' + esc(v.names[v.turn])) + '</div>';
    if (S.usel && S.usel.length) h += '<div class="row"><button data-a="uplaysel" class="pri">Jogar ' + S.usel.length + (S.usel.length > 1 ? ' cartas' : ' carta') + '</button><button data-a="uselx">Cancelar</button><span class="mut">Clique nas outras cartas de mesmo número. A última escolhida fica por cima.</span></div>';
    else if (my && !v.over) h += '<p class="mut" style="margin:0">Arraste uma carta até a mesa ou clique nela.</p>';
    var rl = URULES.filter(function (r) { return v.rules && v.rules[r[0]]; }).map(function (r) { return { multi: 'várias iguais', zero: '0 passa a mão', seven: '7 troca', stack: 'acumular +2/+4' }[r[0]]; });
    if (rl.length) h += '<p class="mut" style="margin:0">Regras da casa: ' + rl.join(' · ') + '</p>';
    h += '<div class="uh' + (v.hand.length > 8 ? ' tight' : '') + (my ? ' my' : '') + '">' + v.hand.map(function (c) {
      var selm = S.usel && S.usel.length, f0 = selm ? v.hand.filter(function (x) { return x.id === S.usel[0]; })[0] : null;
      var ok = selm ? (f0 && c.v === f0.v) : uPlayable(c, v);
      if (selm && S.usel.indexOf(c.id) >= 0) return ucard(c, 'ok usel', ' data-a="ucard" data-id="' + c.id + '"');
      return ucard(c, ok ? 'ok' : '', ' data-a="ucard" data-id="' + c.id + '"');
    }).join('') + '</div>';
    if (S.useven) {
      h += '<div class="ov"><div class="card"><h2>Trocar de mão com quem?</h2><div class="row">' + v.names.map(function (nm2, j) {
        return j === v.you ? '' : '<button data-a="useven" data-i="' + j + '" class="pri">' + esc(nm2) + ' (' + v.counts[j] + ')</button>';
      }).join('') + '</div><button data-a="ucancel">Cancelar</button></div></div>';
    }
    if (S.uwild != null) {
      h += '<div class="ov"><div class="card"><h2>Escolha a cor</h2><div class="row cpick">' + UCOL.map(function (c) {
        return '<button data-a="ucol" data-c="' + c + '" style="background:' + UHEX[c] + '" title="' + UCN[c] + '"></button>';
      }).join('') + '</div><button data-a="ucancel">Cancelar</button></div></div>';
    }
    if (v.over) h += '<div class="ov late"><div class="card"><h2>' + esc(v.names[v.over.winner]) + ' venceu a rodada! +' + v.over.pts + ' pts</h2>' +
      '<p class="mut">' + v.names.map(function (n, i) { return esc(n) + ': ' + v.scores[i]; }).join(' · ') + '</p>' + nextBtn('Próxima rodada') + '</div></div>';
    return h;
  }
  function uPlayable(c, v) {
    if (!v.my || v.over) return false;
    if (v.pend > 0) return unoCanStack(c, v.pendType);
    return unoOk(c, v.top, v.color) && (!v.drew || c.id === v.drawnId);
  }
  function unoPlay(ids, color) {
    var v = S.view, last = v.hand.filter(function (x) { return x.id === ids[ids.length - 1]; })[0]; if (!last) return;
    if (last.c === 'w' && !color) { S.uwild = ids; render(); return; }
    if (v.rules && v.rules.seven && last.v === '7' && v.hand.length > ids.length && v.names.length > 1) {
      if (v.names.length === 2) { send({ t: 'play', ids: ids, color: color, target: 1 - v.you }); return; }
      S.useven = { ids: ids, color: color }; render(); return;
    }
    send({ t: 'play', ids: ids, color: color });
  }
  function unoAnim(f) {
    var tbl = mainEl.querySelector('.utable'); if (!tbl || !S.view) return;
    var x = f.x || {}, you = S.view.you;
    function seat(i) { return i === you ? (mainEl.querySelector('.uh') || tbl.querySelector('.seat.me')) : tbl.querySelector('.seat[data-i="' + i + '"]'); }
    function mid(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    var deck = tbl.querySelector('.uc.deck');
    function fly(toEl, n, delay) {
      if (!deck || !toEl) return;
      var tr = tbl.getBoundingClientRect(), a = mid(deck), b = mid(toEl);
      for (var k = 0; k < n; k++) {
        var w = document.createElement('div');
        w.innerHTML = uback('fly'); var el = w.firstChild;
        el.style.left = (a.x - tr.left) + 'px'; el.style.top = (a.y - tr.top) + 'px';
        tbl.appendChild(el);
        var an = el.animate([
          { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + (b.x - a.x) + 'px),calc(-50% + ' + (b.y - a.y) + 'px)) rotate(' + (k % 2 ? 25 : -25) + 'deg) scale(.45)', opacity: 0.2 }
        ], { duration: 700, delay: delay + k * 170, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' });
        an.onfinish = (function (e) { return function () { e.remove(); }; })(el);
      }
    }
    if (f.k === 'play') {
      var top = tbl.querySelector('.upile .uc:last-child'), from = seat(x.who), drop = x.who === you ? S.dropFrom : null;
      S.dropFrom = null;
      if (top && (from || drop)) {
        var a = drop || mid(from), b = mid(top), rot = top.style.transform || '', dx = a.x - b.x, dy = a.y - b.y;
        top.style.zIndex = 9;
        top.animate([
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx > 0 ? 140 : -140) + 'deg) scale(.5)', opacity: 0.5, offset: 0 },
          { transform: 'translate(' + dx * 0.12 + 'px,' + (dy * 0.12 - 26) + 'px) ' + rot + ' scale(1.3)', opacity: 1, offset: 0.72 },
          { transform: rot + ' scale(.96)', offset: 0.9 },
          { transform: rot + ' scale(1)', offset: 1 }
        ], { duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)' });
      }
      if (x.victim != null) fly(seat(x.victim), x.n, 750);
      if (x.penalty) fly(seat(x.who), 2, 750);
      if (x.pairs) {
        var tr = tbl.getBoundingClientRect(), D0 = 950, DUR = 1900;
        x.pairs.forEach(function (pr) {
          var fe = seat(pr[0]), te = seat(pr[1]); if (!fe || !te) return;
          var a2 = mid(fe), b2 = mid(te), cnt = Math.max(3, Math.min(7, (S.view.counts[pr[1]] || 5)));
          var fan = document.createElement('div'); fan.className = 'ufan';
          fan.style.left = (a2.x - tr.left) + 'px'; fan.style.top = (a2.y - tr.top) + 'px';
          var html = ''; for (var k = 0; k < cnt; k++) html += uback('ufc'); fan.innerHTML = html;
          tbl.appendChild(fan);
          [].slice.call(fan.children).forEach(function (cEl, k) {
            var ang = (k - (cnt - 1) / 2) * 13, sp = 'rotate(' + ang + 'deg) translateY(-6px)';
            cEl.animate([
              { transform: sp, offset: 0 }, { transform: 'rotate(0deg)', offset: 0.28 },
              { transform: 'rotate(0deg)', offset: 0.7 }, { transform: sp, offset: 0.95 }, { transform: sp, offset: 1 }
            ], { duration: DUR, delay: D0, easing: 'ease-in-out', fill: 'both' });
          });
          var dx = b2.x - a2.x, dy = b2.y - a2.y, lift = -Math.min(60, Math.hypot(dx, dy) * 0.25);
          var an = fan.animate([
            { transform: 'translate(-50%,-50%) scale(.85)', opacity: 0, offset: 0 },
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.08 },
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.28 },
            { transform: 'translate(calc(-50% + ' + dx / 2 + 'px),calc(-50% + ' + (dy / 2 + lift) + 'px)) scale(1.08)', offset: 0.5 },
            { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(1)', opacity: 1, offset: 0.7 },
            { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(1)', opacity: 1, offset: 0.92 },
            { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.9)', opacity: 0, offset: 1 }
          ], { duration: DUR, delay: D0, easing: 'ease-in-out', fill: 'both' });
          an.onfinish = function () { fan.remove(); };
          /* a sua mão nova vai aparecendo depois que o leque chega */
          if (pr[1] === you) [].slice.call(mainEl.querySelectorAll('.uh .uc')).forEach(function (cEl, k) {
            cEl.animate([{ opacity: 0, transform: 'translateY(-40px) scale(.6) rotate(-18deg)' }, { opacity: 1, transform: 'none' }],
              { duration: 380, delay: D0 + DUR * 0.85 + k * 70, easing: 'ease-out', fill: 'backwards' });
          });
        });
      }
    } else if (f.k === 'draw') {
      fly(seat(x.who), x.n || 1, 0);
      if (x.who === you) {
        var cs = mainEl.querySelectorAll('.uh .uc'), lc = cs[cs.length - 1];
        if (lc) lc.animate([{ transform: 'translateY(-50px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: 450, easing: 'ease-out', fill: 'backwards' });
      }
    } else if (f.k === 'start') {
      S.view.names.forEach(function (nm, i) { fly(seat(i), 3, i * 120); });
    }
  }

  /* =====================================================================
     MÁQUINA (bots) — rodam no computador de quem hospeda a sala
     ===================================================================== */
  var LEVELS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
  var BOTNAMES = ['Ana Clara', 'Bruno', 'Camila', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Larissa', 'Lucas',
    'Mariana', 'Mateus', 'Natália', 'Otávio', 'Paula', 'Rafael', 'Renata', 'Rodrigo', 'Sabrina', 'Thiago', 'Vanessa', 'Vinícius',
    'Beatriz', 'Carlos', 'Débora', 'Fernando', 'Juliana', 'Leonardo', 'Letícia', 'Marcos', 'Patrícia', 'Pedro', 'Priscila', 'Ricardo',
    'Simone', 'Tatiane', 'Gustavo', 'Aline', 'André', 'Bianca', 'Caio', 'Daniela', 'Fábio', 'Helena', 'Igor', 'Júlia', 'Murilo', 'Sofia'];
  /* nome de pessoa sorteado, diferente de quem já está na sala */
  function botName() {
    var used = {};
    S.players.forEach(function (p) { used[String(p.name || '').trim().toLowerCase()] = 1; });
    var free = BOTNAMES.filter(function (n) { return !used[n.toLowerCase()]; });
    return free.length ? free[Math.floor(Math.random() * free.length)] : 'Jogador ' + (S.players.length + 1);
  }
  function curTurn() {
    if (!inGame()) return null;
    if (S.game === 'domino') return G.over ? null : G.turn;
    if (S.game === 'damas') return D.over ? null : dmTurnIdx();
    if (S.game === 'xadrez') return X.over ? null : xTurnIdx();
    if (S.game === 'uno') return U.over ? null : U.turn;
    if (S.game === 'sinuca') return Q.over ? null : Q.turn;
    if (S.game === 'ludo') return L.over ? null : L.turn;
    if (S.game === 'barreira') return BR.over ? null : BR.turn;
    if (S.game === 'naval') return NV.over || NV.phase !== 'battle' ? null : NV.turn;
    if (S.game === 'stop' || S.game === 'desenho' || S.game === 'bomba') return null;
    if (S.game === 'poker') return PK.over || PK.stage === 'end' || PK.stage === 'wait' || !(PK.toAct >= 0) ? null : PK.toAct;
    return null;
  }
  function botSchedule() {
    clearTimeout(S.botT); S.botT = null;
    if (!S.isHost) return;
    if (S.game === 'xadrez' && X && !X.over && X.offer != null && isBotNow(1 - X.offer)) {
      S.botT = setTimeout(function () {
        S.botT = null;
        if (!X || X.over || X.offer == null) return;
        var bi = 1 - X.offer, e = xEval({ b: X.b, turn: bi === X.white ? 'w' : 'b' });
        S.autoActing = true; try { act(bi, { t: 'offerans', ok: e <= (S.level === 'facil' ? 60 : -120) }); } finally { S.autoActing = false; }
      }, 1400);
      return;
    }
    var t = curTurn();
    idleSchedule();
    if (t != null && isBotNow(t)) S.botT = setTimeout(botTick, (S.game === 'ludo' ? lBotDelay() : S.game === 'barreira' ? bqBotDelay() : S.game === 'naval' ? nvBotDelay() : S.game === 'poker' ? pkBotDelay() : S.game === 'sinuca' ? Q.steps / 120 * 1000 + 1300 : S.game === 'uno' ? 1700 + (FX && FX.x && FX.x.pairs ? 2600 : 0) : S.game === 'xadrez' || S.game === 'damas' ? 1000 : S.game === 'domino' ? 1700 + (FX && FX.x && FX.x.passed ? FX.x.passed.length * 1300 : 0) : 700) + Math.random() * 500);
  }
  function botTick() {
    S.botT = null;
    var t = curTurn(); if (t == null || !isBotNow(t)) return;
    var L = S.players[t].bot ? S.level : 'medio', a = null;
    try {
      if (S.game === 'domino') a = botDomino(t, L);
      else if (S.game === 'damas') { var dm = botDamas(L); if (dm) a = { t: 'move', path: dm.path }; }
      else if (S.game === 'xadrez') { var xm = botChess(L); if (xm) a = { t: 'move', f: xm.f, to: xm.t, pr: xm.pr }; }
      else if (S.game === 'uno') a = botUno(t, L);
      else if (S.game === 'sinuca') a = botSinuca(t, L);
      else if (S.game === 'ludo') a = botLudo(t, L);
      else if (S.game === 'barreira') a = botBarreira(t, L);
      else if (S.game === 'naval') a = botNaval(t, L);
      else if (S.game === 'poker') a = botPoker(t, L);
    } catch (e) { a = null; }
    if (a) { S.autoActing = true; try { act(t, a); } finally { S.autoActing = false; } }
  }
  function pickBest(list, score, noise) {
    var best = null, bs = -Infinity;
    list.forEach(function (x) { var s = score(x) + Math.random() * (noise || 0.01); if (s > bs) { bs = s; best = x; } });
    return best;
  }

  /* dominó: descarta pedras pesadas e carroças, mantém pontas que tem na mão */
  function botDomino(t, L) {
    var h = G.hands[t], b = G.board, opts = [];
    h.forEach(function (tl) { sidesFor(b, tl).forEach(function (sd) { opts.push({ tile: tl, side: sd }); }); });
    if (!opts.length) return G.stock.length ? { t: 'draw' } : null;
    if (L === 'facil') { var r = opts[Math.floor(Math.random() * opts.length)]; return { t: 'play', tile: r.tile, side: r.side }; }
    var o = pickBest(opts, function (x) {
      var tl = x.tile, end;
      if (!b.length) end = [tl[0], tl[1]];
      else { var e = x.side === 'L' ? b[0][0] : b[b.length - 1][1]; end = [tl[0] === e ? tl[1] : tl[0]]; }
      var keep = 0;
      h.forEach(function (o2) { if (o2 !== tl && end.some(function (v) { return o2[0] === v || o2[1] === v; })) keep++; });
      return tl[0] + tl[1] + (tl[0] === tl[1] ? 6 : 0) + keep * (L === 'dificil' ? 4 : 2);
    });
    return { t: 'play', tile: o.tile, side: o.side };
  }

  /* damas: busca minimax com poda alfa-beta */
  function dmEval(b, col) {
    var s = 0;
    for (var i = 0; i < 64; i++) {
      var p = b[i]; if (!p) continue;
      var c = p.toLowerCase(), r = i >> 3, v = p !== c ? 320 : 100 + (c === 'w' ? 7 - r : r) * 4 + ((i & 7) > 1 && (i & 7) < 6 ? 3 : 0);
      s += c === col ? v : -v;
    }
    return s;
  }
  function dmSearch(b, col, depth, alpha, beta) {
    var ms = dmMoves(b, col), opp = col === 'w' ? 'b' : 'w';
    if (!ms.length) return -100000 - depth;
    if (depth <= 0) return dmEval(b, col);
    for (var i = 0; i < ms.length; i++) {
      var bb = b.slice(); dmApply(bb, ms[i]);
      var sc = -dmSearch(bb, opp, depth - 1, -beta, -alpha);
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function botDamas(L) {
    var col = D.turn, opp = col === 'w' ? 'b' : 'w', ms = dmMoves(D.b, col);
    if (!ms.length) return null;
    if (ms.length === 1) return ms[0];
    var depth = L === 'facil' ? 1 : L === 'medio' ? 3 : 6, noise = L === 'facil' ? 120 : 4;
    return pickBest(ms, function (m) { var bb = D.b.slice(); dmApply(bb, m); return -dmSearch(bb, opp, depth - 1, -Infinity, Infinity); }, noise);
  }

  /* xadrez: negamax alfa-beta + busca de capturas (quiescência) */
  var XV = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  function xEval(st) {
    var s = 0, b = st.b;
    for (var i = 0; i < 64; i++) {
      var p = b[i]; if (!p) continue;
      var k = p[1], r = i >> 3, c = i & 7, adv = p[0] === 'w' ? 7 - r : r;
      var center = 7 - Math.abs(3.5 - r) * 2 - Math.abs(3.5 - c) * 2;
      var v = XV[k] + (k === 'N' || k === 'B' ? center * 4 : k === 'P' ? adv * 8 + (c > 1 && c < 6 ? adv * 2 : 0) : k === 'K' ? (adv === 0 ? 15 : -adv * 8) : k === 'Q' ? center : 0);
      s += p[0] === st.turn ? v : -v;
    }
    return s;
  }
  function xOrder(st, ms) {
    return ms.map(function (m) { var v = st.b[m.t]; m.o = (v ? XV[v[1]] * 10 - XV[st.b[m.f][1]] : 0) + (m.pr ? XV[m.pr] : 0) + (m.ep ? 900 : 0); return m; })
      .sort(function (a, b) { return b.o - a.o; });
  }
  function xChild(st, m) { var n = xApply(st, m); return { b: n.b, cs: n.cs, ep: n.ep, turn: st.turn === 'w' ? 'b' : 'w' }; }
  function xQ(st, alpha, beta, qd) {
    var stand = xEval(st);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 4) return alpha;
    var ms = xOrder(st, xLegal(st, st.turn).filter(function (m) { return st.b[m.t] || m.ep || m.pr === 'Q'; }));
    for (var i = 0; i < ms.length; i++) {
      var sc = -xQ(xChild(st, ms[i]), -beta, -alpha, qd + 1);
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function xSearch(st, depth, alpha, beta, ply) {
    var ms = xLegal(st, st.turn);
    if (!ms.length) return xAtt(st.b, st.b.indexOf(st.turn + 'K'), st.turn === 'w' ? 'b' : 'w') ? -99999 + ply : 0;
    if (depth <= 0) return xQ(st, alpha, beta, 0);
    ms = xOrder(st, ms);
    for (var i = 0; i < ms.length; i++) {
      var sc = -xSearch(xChild(st, ms[i]), depth - 1, -beta, -alpha, ply + 1);
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function botChess(L) {
    var st = { b: X.b, cs: X.cs, ep: X.ep, turn: X.turn }, ms = xOrder(st, xLegal(st, st.turn));
    if (!ms.length) return null;
    var depth = L === 'facil' ? 1 : L === 'medio' ? 2 : 3, noise = L === 'facil' ? 180 : 6;
    var alpha = -Infinity, best = null, bs = -Infinity;
    ms.forEach(function (m) {
      var sc = -xSearch(xChild(st, m), depth - 1, -Infinity, -alpha + noise, 1) + Math.random() * noise;
      if (sc > bs) { bs = sc; best = m; }
      if (sc - noise > alpha) alpha = sc - noise;
    });
    return best;
  }

  /* uno: segura coringas, ataca quem está perto de bater */
  function botUno(t, L) {
    var h = U.hands[t], top = U.pile[U.pile.length - 1], n = S.players.length;
    var nx = ((t + U.dir) % n + n) % n, danger = U.hands[nx].length <= 2;
    function colorFor() {
      var cnt = { r: 0, y: 0, g: 0, b: 0 };
      h.forEach(function (c) { if (c.c !== 'w') cnt[c.c]++; });
      var best = UCOL[Math.floor(Math.random() * 4)];
      UCOL.forEach(function (c) { if (cnt[c] > cnt[best]) best = c; });
      return best;
    }
    var R = U.rules || {};
    function play(c) {
      var ids = [c.id];
      if (R.multi && L !== 'facil' && !U.drew && !(U.pend > 0) && /^\d$/.test(c.v)) h.forEach(function (x) { if (x.id !== c.id && x.v === c.v) ids.push(x.id); });
      var tg; if (R.seven && c.v === '7') { U.hands.forEach(function (hh, x) { if (x !== t && (tg == null || hh.length < U.hands[tg].length)) tg = x; }); }
      return { t: 'play', ids: ids, color: c.c === 'w' ? colorFor() : undefined, target: tg };
    }
    if (U.pend > 0) {
      var st = h.filter(function (c) { return unoCanStack(c, U.pendType); });
      if (st.length && !(L === 'facil' && Math.random() < 0.3)) return play(st[0]);
      return { t: 'draw' };
    }
    if (U.drew) {
      var dc = null; h.forEach(function (c) { if (c.id === U.drawnId) dc = c; });
      if (dc && unoOk(dc, top, U.color)) {
        if (h.length === 2 && !U.uno[t]) return { t: 'uno' };
        return play(dc);
      }
      return { t: 'pass' };
    }
    var ok = h.filter(function (c) { return unoOk(c, top, U.color); });
    if (!ok.length) return { t: 'draw' };
    if (h.length === 2 && !U.uno[t] && (L !== 'facil' || Math.random() < 0.7)) return { t: 'uno' };
    if (L === 'facil') return play(ok[Math.floor(Math.random() * ok.length)]);
    var cnt = { r: 0, y: 0, g: 0, b: 0, w: 0 };
    h.forEach(function (c) { cnt[c.c]++; });
    return play(pickBest(ok, function (c) {
      var s = c.c === 'w' ? -30 : cnt[c.c] * 3 + (/^\d$/.test(c.v) ? +c.v : 12);
      if (c.v === 'W4') s -= 15;
      if (danger && (c.v === 'D2' || c.v === 'W4' || c.v === 'S' || (c.v === 'R' && n === 2))) s += 80;
      if (h.length <= 2 && c.c === 'w') s += 40;
      return s;
    }));
  }

  /* =====================================================================
     PINTAR (solo) — pintura por números e pintura livre.
     Desenhos montados ao acaso com Twemoji (CC-BY 4.0), em cenas com céu/chão
     divididos em pedacinhos. Arquivo de desenhos: pintar.json no repositório.
     ===================================================================== */
  var PW = 800, PH = 600, PN = PW * PH;
  var PBASE = (function () {
    try { var s = document.currentScript && document.currentScript.src; if (s && /^https?:/.test(s)) return s.replace(/[^\/]*$/, ''); } catch (e) {}
    return 'https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@main/';
  })();
  var PTHEMES = {
    campo: { name: 'Campo', sky: ['#a9dcf5'], ground: ['#9ad46e', '#7fbf57'], skyP: ['2600', '26c5', '2601', '1f308', '1fa81', '1f388', '2601', '1f324'],
      groundP: ['1f33b', '1f337', '1f33c', '1f344', '1f333', '1f332', '1f340', '1f331', '1f955', '1f353', '1f3e1', '1f3e0', '26fa', '1f33a', '1f339', '1fab4', '1f34e', '1f966'],
      airP: ['1f98b', '1f41d', '1f41e', '1f98b'],
      subj: ['1f407', '1f408', '1f415', '1f422', '1f98a', '1f986', '1f40c', '1f994', '1f428', '1f43c', '1f40e', '1f411', '1f404', '1f416', '1f413', '1f98e', '1f43f', '1f9a5', '1f9a6', '1f99d', '1f418', '1f992', '1f993', '1f425', '1f9a4', '1f43e'] },
    mar: { name: 'Fundo do mar', sky: ['#7fd0e8'], ground: ['#f3dc9a', '#ebcd82'], skyP: ['1f41f', '1f421', '1f420'],
      groundP: ['1f41a', '1fab8', '1f41a', '1fab8', '1faa8', '1f980'], airP: ['1f41f', '1f420'],
      subj: ['1f42c', '1f433', '1f420', '1f419', '1f980', '1f422', '1f421', '1f988', '1f99e', '1f41f'] },
    noite: { name: 'Noite', sky: ['#4a5aa0'], ground: ['#5f9e64', '#4f8a56'], skyP: ['1f319', '2b50', '1f31f', '2b50', '1f31b'],
      groundP: ['1f344', '1f332', '1f333', '1f3e1', '26fa', '1f33e', '1f383'], airP: ['1f987', '2b50'],
      subj: ['1f989', '1f98a', '1f994', '1f43c', '1f408', '1f99d', '1f987', '1f415'] },
    inverno: { name: 'Inverno', sky: ['#cfe6f7'], ground: ['#f6f9fc', '#e3edf5'], skyP: ['2744', '2601', '2744', '1f31e'],
      groundP: ['26c4', '1f384', '1f381', '1f332', '1f3e0', '1f9f8'], airP: ['2744'],
      subj: ['1f427', '1f98a', '1f43c', '1f408', '1f415', '1f411', '1f9a2'] },
    doce: { name: 'Doces', sky: ['#ffd9e4'], ground: ['#fff1c9', '#ffe6a6'], skyP: ['1f388', '2b50', '1f308', '1f381'],
      groundP: ['1f36d', '1f370', '1f369', '1f36a', '1f9c1', '1f366', '1f353', '1f352', '1f347', '1f349', '1f34a', '1f95e'], airP: ['1f388'],
      subj: ['1f9f8', '1f370', '1f9c1', '1f366', '1f408', '1f407', '1f416'] }
  };
  var PFREE = ['#ff8a8a', '#ffb3a7', '#ff6f91', '#ffc6d9', '#d291ff', '#b8a4ff', '#8fa8ff', '#7ec8ff', '#9be7ff', '#6fd6c6', '#8ce0a0', '#b7e778',
    '#e6f28a', '#fff07a', '#ffd166', '#ffad5c', '#e0a47a', '#b07d5b', '#7a5a46', '#c9c3bd', '#8d8a87', '#4b4a52', '#ffffff', '#fdf5e8'];
  var PPAPER = [255, 252, 245], PLINE = [74, 59, 54];
  var PD = null; /* desenhos baixados: { codigo: svg } */
  var PZ = null; /* pintura atual */
  function pnRng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pnHex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pnCss(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  function pnDist(a, b) { var rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); }
  function pnLum(c) { return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; }
  function pnLoadData(cb) {
    if (PD) return cb(null);
    var urls = [PBASE + 'pintar.json', 'https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@main/pintar.json'], k = 0;
    (function next() {
      if (k >= urls.length) return cb('sem rede');
      fetch(urls[k++]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { PD = j; cb(null); }, next);
    })();
  }
  /* desenho de um SVG simples (path/circle/ellipse/rect/polygon, g, fill, transform) com Path2D */
  function pnMat(t) {
    var m = [1, 0, 0, 1, 0, 0];
    String(t || '').replace(/(\w+)\(([^)]*)\)/g, function (_, f, a) {
      var v = a.trim().split(/[\s,]+/).map(Number), n;
      if (f === 'matrix') n = v;
      else if (f === 'translate') n = [1, 0, 0, 1, v[0], v[1] || 0];
      else if (f === 'scale') n = [v[0], 0, 0, v[1] == null ? v[0] : v[1], 0, 0];
      else if (f === 'rotate') {
        var r = v[0] * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), cx = v[1] || 0, cy = v[2] || 0;
        n = [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
      } else return;
      m = [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    });
    return m;
  }
  function pnDrawSvg(ctx, svg, x, y, size, flip, cols) {
    var doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), el = doc.documentElement;
    var vb = (el.getAttribute('viewBox') || '0 0 36 36').split(/[\s,]+/).map(Number), sc = size / vb[2];
    ctx.save(); ctx.translate(x, y);
    if (flip) { ctx.translate(size, 0); ctx.scale(-1, 1); }
    ctx.scale(sc, sc); ctx.translate(-vb[0], -vb[1]);
    (function walk(node, fill) {
      for (var ch = node.firstElementChild; ch; ch = ch.nextElementSibling) {
        var tag = ch.tagName, f = ch.getAttribute('fill') || fill, tr = ch.getAttribute('transform');
        ctx.save();
        if (tr) { var m = pnMat(tr); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]); }
        if (tag === 'g') walk(ch, f);
        else if (f && f !== 'none') {
          var p = null, A = function (n) { return +ch.getAttribute(n) || 0; };
          if (tag === 'path') p = new Path2D(ch.getAttribute('d'));
          else if (tag === 'circle') { p = new Path2D(); p.arc(A('cx'), A('cy'), A('r'), 0, Math.PI * 2); }
          else if (tag === 'ellipse') { p = new Path2D(); p.ellipse(A('cx'), A('cy'), A('rx'), A('ry'), 0, 0, Math.PI * 2); }
          else if (tag === 'rect') { p = new Path2D(); p.rect(A('x'), A('y'), A('width'), A('height')); }
          else if (tag === 'polygon') { p = new Path2D('M' + ch.getAttribute('points') + 'Z'); }
          if (p) { var op = ch.getAttribute('opacity') || ch.getAttribute('fill-opacity'); ctx.globalAlpha = op != null ? +op : 1; ctx.fillStyle = f; ctx.fill(p); if (cols) cols[f.toLowerCase()] = 1; }
        }
        ctx.restore();
      }
    })(el, '#000');
    ctx.restore();
  }
  /* monta a cena (determinística pela semente) */
  function pnScene(seed) {
    var R = pnRng(seed), pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var tk = Object.keys(PTHEMES), th = PTHEMES[tk[Math.floor(R() * tk.length)]];
    var hz = PH * (0.5 + R() * 0.1), wa = 10 + R() * 18, wf = 0.006 + R() * 0.008, wp = R() * 6;
    var items = [], boxes = [];
    function ok(b, lim) { return boxes.every(function (o) { var ix = Math.max(0, Math.min(b[2], o[2]) - Math.max(b[0], o[0])), iy = Math.max(0, Math.min(b[3], o[3]) - Math.max(b[1], o[1])); return ix * iy < lim * (b[2] - b[0]) * (b[3] - b[1]); }); }
    function place(cp, size, x0, x1, y0, y1, lim, tries) {
      for (var t = 0; t < (tries || 30); t++) {
        var x = x0 + R() * (x1 - x0 - size), y = y0 + R() * (y1 - y0 - size), b = [x, y, x + size, y + size];
        if (ok(b, lim)) { boxes.push(b); items.push({ cp: cp, x: x, y: y, s: size, f: R() < 0.4 }); return true; }
      }
      return false;
    }
    var subj = pick(th.subj), ss = 250 + R() * 60, sx = PW * (0.28 + R() * 0.2), sy = PH - ss - 18 - R() * 20;
    boxes.push([sx, sy, sx + ss, sy + ss]);
    var nSky = 1 + Math.floor(R() * 2), nGround = 2 + Math.floor(R() * 3), nAir = R() < 0.6 ? 1 : 0;
    for (var i = 0; i < nSky; i++) place(pick(th.skyP), 80 + R() * 40, 10, PW - 10, 8, hz - 30, 0.05);
    var gl = [];
    for (i = 0; i < nGround; i++) { var gs = 95 + R() * 70; if (place(pick(th.groundP), gs, 5, PW - 5, hz - gs * 0.55, PH - 6, 0.12)) gl.push(items[items.length - 1]); }
    for (i = 0; i < nAir; i++) place(pick(th.airP), 55 + R() * 25, 10, PW - 10, 20, hz + 40, 0.03);
    var subjItem = { cp: subj, x: sx, y: sy, s: ss, f: R() < 0.5 };
    /* ordem: céu, chão (de trás pra frente), bicho por cima */
    gl.sort(function (a, b) { return (a.y + a.s) - (b.y + b.s); });
    var order = items.filter(function (o) { return gl.indexOf(o) < 0; }).concat(gl, [subjItem]);
    /* sementes das células do fundo */
    var seeds = [], nSk = 12 + Math.floor(R() * 6), nGr = 16 + Math.floor(R() * 8);
    for (i = 0; i < nSk; i++) seeds.push({ x: R() * PW, y: R() * hz, z: 0 });
    for (i = 0; i < nGr; i++) seeds.push({ x: R() * PW, y: hz + R() * (PH - hz), z: 1 });
    seeds.forEach(function (s) { s.c = s.z ? th.ground[R() < 0.3 ? 1 : 0] : th.sky[0]; });
    return { seed: seed, theme: th, hz: hz, wa: wa, wf: wf, wp: wp, items: order, seeds: seeds, title: th.name };
  }
  /* gera regiões, cores numeradas, contornos e posições dos números */
  function pnBuild(sc) {
    var cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
    var ctx = cv.getContext('2d'), used = {};
    sc.items.forEach(function (o) { var svg = PD.svg[o.cp]; if (svg) pnDrawSvg(ctx, svg, o.x, o.y, o.s, o.f, used); });
    var img = ctx.getImageData(0, 0, PW, PH).data;
    /* cores de origem */
    var src = Object.keys(used).map(pnHex);
    sc.theme.sky.concat(sc.theme.ground).forEach(function (h) { src.push(pnHex(h)); });
    var bgIdx = {}; sc.theme.sky.concat(sc.theme.ground).forEach(function (h, k) { bgIdx[h] = src.length - (sc.theme.sky.length + sc.theme.ground.length) + k; });
    /* pixel -> cor de origem / célula de fundo */
    var key = new Int32Array(PN), srcOf = new Int32Array(PN), ns = src.length, seeds = sc.seeds;
    var area = new Float64Array(ns), i, x, y;
    for (y = 0; y < PH; y++) {
      for (x = 0; x < PW; x++) {
        i = y * PW + x;
        if (img[i * 4 + 3] >= 128) {
          var r = img[i * 4], g = img[i * 4 + 1], b = img[i * 4 + 2], best = 0, bd = 1e9;
          for (var k = 0; k < ns - (sc.theme.sky.length + sc.theme.ground.length); k++) { var c = src[k], d = (c[0] - r) * (c[0] - r) + (c[1] - g) * (c[1] - g) + (c[2] - b) * (c[2] - b); if (d < bd) { bd = d; best = k; } }
          srcOf[i] = best; key[i] = best;
        } else {
          var zone = y > sc.hz + Math.sin(x * sc.wf + sc.wp) * sc.wa ? 1 : 0, bs = -1, bdd = 1e18;
          var wx = x + Math.sin(y * 0.045 + 1.3) * 7, wy = y + Math.sin(x * 0.05) * 7;
          for (k = 0; k < seeds.length; k++) { if (seeds[k].z !== zone) continue; var dx = seeds[k].x - wx, dy = seeds[k].y - wy, dd = dx * dx + dy * dy; if (dd < bdd) { bdd = dd; bs = k; } }
          srcOf[i] = bgIdx[seeds[bs].c]; key[i] = ns + bs;
        }
        area[srcOf[i]]++;
      }
    }
    /* agrupa cores parecidas (paleta numerada, no máximo 14) */
    var nbg = sc.theme.sky.length + sc.theme.ground.length;
    var grp = src.map(function (c, k) { return { c: c, a: area[k], m: [k], bg: k >= ns - nbg }; }).filter(function (o) { return o.a > 0; });
    grp.sort(function (a, b) { return b.a - a.a; });
    for (var merged = true; merged;) {
      merged = false; var bi = -1, bj = -1, bdist = 1e9;
      for (var p = 0; p < grp.length; p++) for (var q = p + 1; q < grp.length; q++) { if (grp[p].bg && grp[q].bg) continue; var dd2 = pnDist(grp[p].c, grp[q].c) * (grp[p].bg || grp[q].bg ? 1.8 : 1); if (dd2 < bdist) { bdist = dd2; bi = p; bj = q; } }
      if (bi >= 0 && (bdist < 55 || grp.length > 14)) { grp[bi].m = grp[bi].m.concat(grp[bj].m); grp[bi].a += grp[bj].a; grp[bi].bg = grp[bi].bg || grp[bj].bg; grp.splice(bj, 1); merged = true; }
    }
    grp.sort(function (a, b) { var ha = pnHue(a.c), hb = pnHue(b.c); return ha - hb; });
    var palOf = new Int32Array(ns).fill(-1); grp.forEach(function (o, n) { o.m.forEach(function (k) { palOf[k] = n; }); });
    var pal = grp.map(function (o) { return o.c; });
    /* chave final: cor do bicho (contíguas se juntam) ou célula de fundo */
    for (i = 0; i < PN; i++) key[i] = key[i] >= ns ? 100000 + key[i] : palOf[srcOf[i]];
    var colOfPix = function (j) { return palOf[srcOf[j]]; };
    /* componentes conexos */
    var lab = new Int32Array(PN).fill(-1), nl = 0, stack = new Int32Array(PN), rcol = [], rarea = [];
    for (i = 0; i < PN; i++) {
      if (lab[i] >= 0) continue;
      var kk = key[i], sp = 0, cnt = 0; stack[sp++] = i; lab[i] = nl;
      while (sp) {
        var j = stack[--sp], jx = j % PW; cnt++;
        if (jx > 0 && lab[j - 1] < 0 && key[j - 1] === kk) { lab[j - 1] = nl; stack[sp++] = j - 1; }
        if (jx < PW - 1 && lab[j + 1] < 0 && key[j + 1] === kk) { lab[j + 1] = nl; stack[sp++] = j + 1; }
        if (j >= PW && lab[j - PW] < 0 && key[j - PW] === kk) { lab[j - PW] = nl; stack[sp++] = j - PW; }
        if (j < PN - PW && lab[j + PW] < 0 && key[j + PW] === kk) { lab[j + PW] = nl; stack[sp++] = j + PW; }
      }
      rcol.push(colOfPix(i)); rarea.push(cnt); nl++;
    }
    /* junta pedaços pequenos ou finos demais no vizinho com mais borda */
    for (var round = 0; round < 4; round++) {
      var dist = pnDT(lab), maxd = new Float32Array(nl);
      for (i = 0; i < PN; i++) if (dist[i] > maxd[lab[i]]) maxd[lab[i]] = dist[i];
      var adj = []; for (var a2 = 0; a2 < nl; a2++) adj.push(null);
      var addB = function (u, v) { (adj[u] || (adj[u] = new Map())).set(v, ((adj[u] && adj[u].get(v)) || 0) + 1); };
      for (i = 0; i < PN; i++) {
        var u = lab[i];
        if (i % PW < PW - 1 && lab[i + 1] !== u) { addB(u, lab[i + 1]); addB(lab[i + 1], u); }
        if (i < PN - PW && lab[i + PW] !== u) { addB(u, lab[i + PW]); addB(lab[i + PW], u); }
      }
      var par = new Int32Array(nl); for (a2 = 0; a2 < nl; a2++) par[a2] = a2;
      var find = function (z) { while (par[z] !== z) { par[z] = par[par[z]]; z = par[z]; } return z; };
      var small = []; for (a2 = 0; a2 < nl; a2++) if (rarea[a2] < 140 || maxd[a2] < 3.2) small.push(a2);
      if (!small.length) break;
      small.sort(function (a, b) { return rarea[a] - rarea[b]; });
      small.forEach(function (s0) {
        var s = find(s0); if (s !== s0 || !adj[s]) return;
        var best2 = -1, bc = -1;
        adj[s].forEach(function (c2, v) { var fv = find(v); if (fv !== s && c2 > bc) { bc = c2; best2 = fv; } });
        if (best2 < 0) return;
        par[s] = best2; rarea[best2] += rarea[s];
        adj[s].forEach(function (c2, v) { var fv = find(v); if (fv !== best2) { if (!adj[best2]) adj[best2] = new Map(); adj[best2].set(fv, (adj[best2].get(fv) || 0) + c2); } });
      });
      var remap = new Int32Array(nl).fill(-1), nn = 0, ncol = [], narea = [];
      for (a2 = 0; a2 < nl; a2++) { var f2 = find(a2); if (remap[f2] < 0) { remap[f2] = nn++; ncol.push(rcol[f2]); narea.push(0); } }
      for (i = 0; i < PN; i++) { lab[i] = remap[find(lab[i])]; narea[lab[i]]++; }
      nl = nn; rcol = ncol; rarea = narea;
    }
    /* contornos e posições dos números */
    var dist2 = pnDT(lab), lp = new Int32Array(nl).fill(-1), ld = new Float32Array(nl), line = new Uint8Array(PN);
    for (i = 0; i < PN; i++) {
      var l = lab[i];
      if (dist2[i] > ld[l]) { ld[l] = dist2[i]; lp[l] = i; }
      var xx = i % PW;
      if ((xx < PW - 1 && lab[i + 1] !== l) || (i < PN - PW && lab[i + PW] !== l)) { line[i] = 1; if (xx < PW - 1) line[i + 1] = 1; if (i < PN - PW) line[i + PW] = 1; }
    }
    for (i = 0; i < PW; i++) { line[i] = line[PN - 1 - i] = 1; }
    for (i = 0; i < PH; i++) { line[i * PW] = line[i * PW + PW - 1] = 1; }
    /* listas de pixels por região */
    var start = new Int32Array(nl + 1), pix = new Int32Array(PN);
    for (i = 0; i < PN; i++) start[lab[i] + 1]++;
    for (i = 0; i < nl; i++) start[i + 1] += start[i];
    var fillp = start.slice(0, nl);
    for (i = 0; i < PN; i++) pix[fillp[lab[i]]++] = i;
    /* só as cores que sobraram depois de juntar pedaços, renumeradas */
    var usedC = {}; rcol.forEach(function (c) { usedC[c] = 1; });
    var cmap = [], pal2 = []; pal.forEach(function (c, n) { if (usedC[n]) { cmap[n] = pal2.length; pal2.push(c); } });
    rcol = rcol.map(function (c) { return cmap[c]; });
    return { lab: lab, nl: nl, col: rcol, area: rarea, lp: lp, ld: ld, line: line, start: start, pix: pix, pal: pal2 };
  }
  function pnHue(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d < 0.08) return 400 + (1 - mx) * 50; /* neutros no fim */
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    return ((h * 60) + 360 + 20) % 360;
  }
  /* transformada de distância (chanfro) até a borda da região */
  function pnDT(lab) {
    var d = new Float32Array(PN), i, x, y, INF = 1e6;
    for (i = 0; i < PN; i++) {
      x = i % PW; var l = lab[i];
      d[i] = (x === 0 || x === PW - 1 || i < PW || i >= PN - PW || lab[i - 1] !== l || lab[i + 1] !== l || lab[i - PW] !== l || lab[i + PW] !== l) ? 0 : INF;
    }
    for (y = 1; y < PH - 1; y++) for (x = 1; x < PW - 1; x++) {
      i = y * PW + x; if (!d[i]) continue;
      var v = d[i]; v = Math.min(v, d[i - 1] + 1, d[i - PW] + 1, d[i - PW - 1] + 1.4142, d[i - PW + 1] + 1.4142); d[i] = v;
    }
    for (y = PH - 2; y > 0; y--) for (x = PW - 2; x > 0; x--) {
      i = y * PW + x; if (!d[i]) continue;
      var w = d[i]; w = Math.min(w, d[i + 1] + 1, d[i + PW] + 1, d[i + PW + 1] + 1.4142, d[i + PW - 1] + 1.4142); d[i] = w;
    }
    return d;
  }

  /* ---------- estado, salvar, carregar ---------- */
  function pnKey(m) { return 'dominoBR.pintar.' + m; }
  function pnRLE(a) { var out = [], i = 0; while (i < a.length) { var v = a[i], n = 1; while (i + n < a.length && a[i + n] === v && n < 1295) n++; out.push(v.toString(36) + (n > 1 ? '.' + n.toString(36) : '')); i += n; } return out.join(','); }
  function pnUnRLE(s, len) { var a = new Uint8Array(len), i = 0; s.split(',').forEach(function (t) { var p = t.split('.'), v = parseInt(p[0], 36), n = p[1] ? parseInt(p[1], 36) : 1; for (var k = 0; k < n && i < len; k++) a[i++] = v; }); return a; }
  function pnSave() {
    if (!PZ || !PZ.B) return;
    clearTimeout(S.pnSaveT);
    S.pnSaveT = setTimeout(function () {
      var o = { seed: PZ.seed, t: Date.now() };
      if (PZ.mode === 'num') o.filled = pnRLE(PZ.filled);
      else o.paint = pnRLE(PZ.paint);
      try { store(pnKey(PZ.mode), JSON.stringify(o)); } catch (e) {}
    }, 800);
  }
  function pnMode() { return S.pnMode || (S.pnMode = lsGet('dominoBR.pintar.modo') || 'num'); }
  function pnStart(mode, seed, saved) {
    S.pnMode = mode; store('dominoBR.pintar.modo', mode);
    PZ = { mode: mode, seed: seed, loading: true, sel: 0, tool: 'fill', brush: 8, fcol: 0, undo: [], z: { s: 1, x: 0, y: 0 }, done: false };
    render();
    pnLoadData(function (err) {
      if (err) { PZ.loading = false; PZ.err = 'Não consegui baixar os desenhos nesta página. Tente abrir o jogo numa aba about:blank.'; render(); return; }
      var z = PZ;
      setTimeout(function () {
        if (z !== PZ) return;
        var t0 = performance.now();
        z.sc = pnScene(seed); z.B = pnBuild(z.sc); z.ms = Math.round(performance.now() - t0);
        z.filled = saved && saved.filled ? pnUnRLE(saved.filled, z.B.nl) : new Uint8Array(z.B.nl);
        z.paint = saved && saved.paint ? pnUnRLE(saved.paint, PN) : new Uint8Array(PN).fill(255);
        z.left = []; z.B.pal.forEach(function (_, n) { z.left[n] = 0; });
        for (var r = 0; r < z.B.nl; r++) if (!z.filled[r]) z.left[z.B.col[r]]++;
        z.sel = z.left.findIndex(function (n) { return n > 0; }); if (z.sel < 0) z.sel = 0;
        z.loading = false; z.done = mode === 'num' && z.left.every(function (n) { return !n; });
        if (window.__jogosTest) window.__pz = function () { return PZ; };
        render(); pnSave();
      }, 30);
    });
  }
  function pnResume(mode) {
    var sv = null; try { sv = JSON.parse(lsGet(pnKey(mode)) || 'null'); } catch (e) {}
    pnStart(mode, sv ? sv.seed : (Math.random() * 1e9) | 0, sv);
  }
  function pnNew() { try { store(pnKey(pnMode()), ''); } catch (e) {} pnStart(pnMode(), (Math.random() * 1e9) | 0, null); sfx('swish'); }

  /* ---------- tela ---------- */
  function pnCanvas() {
    if (S.pnCv) return S.pnCv;
    var cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; cv.className = 'pnc';
    S.pnCv = cv; S.pnCtx = cv.getContext('2d'); S.pnImg = S.pnCtx.createImageData(PW, PH);
    pnPointer(cv);
    return cv;
  }
  function pnH() {
    var mode = pnMode(), z = PZ;
    var h = '<div class="pn"><div class="pnbar">' +
      '<div class="pnseg"><button data-a="pnmode" data-m="num" class="' + (mode === 'num' ? 'on' : '') + '">🔢 Por números</button>' +
      '<button data-a="pnmode" data-m="livre" class="' + (mode === 'livre' ? 'on' : '') + '">🖌️ Livre</button></div>' +
      '<button data-a="pnnew">✨ Novo desenho</button><button data-a="pngal">🖼️ Galeria</button>' +
      (z && z.B ? '<span class="pnprog">' + (mode === 'num' ? pnPct() + '%' : esc(z.sc.title)) + '</span>' : '') + '</div>';
    if (!z || z.loading) return h + '<div class="pnv pnload"><div>🎨<p>Preparando seu desenho…</p></div></div></div>';
    if (z.err) return h + '<div class="pnv pnload"><div>🙁<p>' + esc(z.err) + '</p></div></div></div>';
    h += '<div class="pnv"><div class="pnzoom"><button data-a="pnzin" title="Aproximar">＋</button><button data-a="pnzout" title="Afastar">－</button><button data-a="pnzfit" title="Ver tudo">⤢</button>' +
      (mode === 'num' ? '<button data-a="pnhint" title="Onde falta pintar esta cor?">💡</button>' : '<button data-a="pnundo" title="Desfazer">↶</button>') + '</div></div>';
    if (mode === 'num') {
      h += '<div class="pnpal">' + z.B.pal.map(function (c, n) {
        var done = !z.left[n], dark = pnLum(c) < 140;
        return '<button data-a="pnsel" data-n="' + n + '" class="pnsw' + (n === z.sel ? ' on' : '') + (done ? ' ok' : '') + '" style="background:' + pnCss(c) + ';color:' + (dark ? '#fff' : '#3b302b') + '" title="' + (done ? 'Cor completa' : z.left[n] + ' pedaço(s)') + '">' + (done ? '✓' : n + 1) + '</button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="pnpal">' + PFREE.map(function (c, n) {
        return '<button data-a="pnfc" data-n="' + n + '" class="pnsw sm' + (n === z.fcol && z.tool !== 'erase' ? ' on' : '') + '" style="background:' + c + '"></button>';
      }).join('') + '</div><div class="pntools">' +
        '<button data-a="pntool" data-t="fill" class="' + (z.tool === 'fill' ? 'on' : '') + '">🪣 Balde</button>' +
        '<button data-a="pntool" data-t="brush" class="' + (z.tool === 'brush' ? 'on' : '') + '">🖌️ Pincel</button>' +
        '<button data-a="pntool" data-t="erase" class="' + (z.tool === 'erase' ? 'on' : '') + '">🧽 Borracha</button>' +
        (z.tool !== 'fill' ? [4, 8, 16].map(function (b) { return '<button data-a="pnbr" data-b="' + b + '" class="pnbr' + (z.brush === b ? ' on' : '') + '" title="Tamanho"><i style="width:' + (b / 1.6 + 3) + 'px;height:' + (b / 1.6 + 3) + 'px"></i></button>'; }).join('') : '') +
        '<button data-a="pnkeep" class="pri">✔ Guardar na galeria</button></div>' +
        '<p class="mut pnhelp">O pincel pinta só dentro do pedaço onde você começou o traço. Arraste com o botão direito (ou segure espaço) para mover.</p>';
    }
    h += '<p class="mut pncred">Desenhos feitos com Twemoji (CC-BY 4.0) · roda o mouse para aproximar</p>';
    if (z.done && mode === 'num') h += '<div class="ov late"><div class="card pncard"><h2>Que lindo! 🎨</h2><p class="mut">Você terminou "' + esc(z.sc.title) + '".</p>' +
      '<div class="row"><button data-a="pnnew" class="pri">✨ Novo desenho</button><button data-a="pndl">⬇ Baixar imagem</button><button data-a="pnlook">Ver pintura</button></div></div></div>';
    if (S.pnGal) h += pnGalH();
    return h + '</div>';
  }
  function pnPct() { var z = PZ, f = 0; for (var r = 0; r < z.B.nl; r++) if (z.filled[r]) f += z.B.area[r]; return Math.floor(f / PN * 100); }
  function pnGal() { try { return JSON.parse(lsGet('dominoBR.pintar.galeria') || '[]'); } catch (e) { return []; } }
  function pnGalH() {
    var g = pnGal();
    return '<div class="ov"><div class="card pncard"><h2>🖼️ Galeria</h2>' + (g.length ? '<div class="pngal">' + g.map(function (o, k) {
      return '<figure><img src="' + o.img + '" alt="pintura"><figcaption>' + esc(o.t) + '</figcaption><button data-a="pngdel" data-k="' + k + '" title="Apagar">✕</button></figure>';
    }).join('') + '</div>' : '<p class="mut">Suas pinturas prontas aparecem aqui.</p>') + '<button data-a="pngalx">Fechar</button></div></div>';
  }
  function pnThumbAdd(z) {
    var t = document.createElement('canvas'); t.width = 200; t.height = 150; t.getContext('2d').drawImage(S.pnCv, 0, 0, 200, 150);
    var g = pnGal(); g.unshift({ img: t.toDataURL('image/jpeg', 0.82), t: (z.mode === 'num' ? '🔢 ' : '🖌️ ') + z.sc.title + ' · ' + new Date().toLocaleDateString('pt-BR') });
    g = g.slice(0, 12); try { store('dominoBR.pintar.galeria', JSON.stringify(g)); } catch (e) {}
  }
  function pnMount() {
    var host = mainEl.querySelector('.pnv'); if (!host || !PZ || !PZ.B) return;
    var cv = pnCanvas(); if (cv.parentNode !== host) host.insertBefore(cv, host.firstChild);
    pnApplyZoom(); pnDraw();
  }
  function pnApplyZoom() { var z = PZ && PZ.z; if (z && S.pnCv) S.pnCv.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px) scale(' + z.s + ')'; }
  /* compõe a imagem: papel, cores, destaque da cor escolhida, contornos */
  function pnDraw(rect) {
    var z = PZ; if (!z || !z.B || !S.pnCv) return;
    var B = z.B, d = S.pnImg.data, lab = B.lab, num = z.mode === 'num', pal = B.pal, now = performance.now();
    var tint = [], i, pf = PFREE.map(pnHex);
    if (num) pal.forEach(function (c, n) { tint[n] = n === z.sel && !z.look ? [Math.round(PPAPER[0] * 0.78 + c[0] * 0.22), Math.round(PPAPER[1] * 0.78 + c[1] * 0.22), Math.round(PPAPER[2] * 0.78 + c[2] * 0.22)] : PPAPER; });
    var A = z.anim, x0 = 0, y0 = 0, x1 = PW, y1 = PH;
    if (rect) { x0 = Math.max(0, rect[0] | 0); y0 = Math.max(0, rect[1] | 0); x1 = Math.min(PW, Math.ceil(rect[2])); y1 = Math.min(PH, Math.ceil(rect[3])); }
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      i = y * PW + x; var c, o = i * 4;
      if (B.line[i] && !z.look) c = PLINE;
      else if (num) {
        var r = lab[i];
        if (z.filled[r] || z.look) c = pal[B.col[r]];
        else if (A && A.r === r && (x - A.x) * (x - A.x) + (y - A.y) * (y - A.y) < A.rad * A.rad) c = pal[B.col[r]];
        else c = tint[B.col[r]];
      } else c = z.paint[i] === 255 ? PPAPER : pf[z.paint[i]];
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    var ctx = S.pnCtx;
    if (rect) ctx.putImageData(S.pnImg, 0, 0, x0, y0, x1 - x0, y1 - y0); else ctx.putImageData(S.pnImg, 0, 0);
    if (num && !z.look && !rect) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var rr = 0; rr < B.nl; rr++) {
        if (z.filled[rr] || B.lp[rr] < 0 || (A && A.r === rr)) continue;
        var p = B.lp[rr], fs = Math.max(8, Math.min(24, B.ld[rr] * 1.15)), on = B.col[rr] === z.sel;
        ctx.font = (on ? '800 ' : '600 ') + fs + 'px system-ui,sans-serif';
        ctx.fillStyle = on ? '#3b2f2a' : 'rgba(110,98,92,.85)';
        ctx.fillText(String(B.col[rr] + 1), p % PW, Math.floor(p / PW) + 1);
      }
    }
    if (z.hint && now < z.hint.t1) {
      var hp = z.hint, k = (hp.t1 - now) / 1500;
      ctx.strokeStyle = 'rgba(255,170,60,' + Math.min(1, k * 1.5) + ')'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hp.x, hp.y, hp.r + 14 + 10 * Math.sin(now / 120), 0, 7); ctx.stroke();
    }
  }
  function pnFrame() {
    requestAnimationFrame(pnFrame);
    var z = PZ; if (!z || !z.B || S.game !== 'pintar') return;
    var A = z.anim, now = performance.now();
    if (A) {
      var t = Math.min(1, (now - A.t0) / A.dur); A.rad = A.maxr * (1 - Math.pow(1 - t, 3));
      if (t >= 1) { z.anim = null; z.filled[A.r] = 1; pnAfterFill(A.r); }
      pnDraw();
    } else if (z.hint) { if (now > z.hint.t1) z.hint = null; pnDraw(); }
  }
  requestAnimationFrame(pnFrame);
  var PNOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  function pnPling(k) { var f = PNOTES[k % PNOTES.length]; tone(0, f, 0.45, 0.05, 'sine'); tone(0.03, f * 2, 0.25, 0.012, 'triangle'); }
  function pnAfterFill(r) {
    var z = PZ, c = z.B.col[r];
    z.left[c]--;
    if (!z.left[c]) {
      [0, 1, 2].forEach(function (k) { pnPling(c + k * 2); });
      var nx = z.left.findIndex(function (n, j) { return n > 0 && j > c; }); if (nx < 0) nx = z.left.findIndex(function (n) { return n > 0; });
      if (nx >= 0) z.sel = nx;
    }
    if (z.left.every(function (n) { return !n; })) {
      z.done = true;
      setTimeout(function () { if (PZ === z) { [523, 659, 784, 1047].forEach(function (f, k) { tone(k * 0.12, f, 0.5, 0.05, 'sine'); }); confetti(true); pnThumbAdd(z); } }, 250);
    }
    pnSave(); render();
  }
  /* ---------- toque / mouse no desenho ---------- */
  function pnPt(e) {
    var host = S.pnCv.parentNode.getBoundingClientRect(), z = PZ.z, vx = e.clientX - host.left, vy = e.clientY - host.top;
    var cx = (vx - z.x) / z.s, cy = (vy - z.y) / z.s, sc = PW / host.width;
    return { vx: vx, vy: vy, x: cx * sc, y: cy * sc, w: host.width, h: host.height };
  }
  function pnClampZ(w, h) { var z = PZ.z; z.s = Math.max(1, Math.min(6, z.s)); z.x = Math.min(0, Math.max(w - w * z.s, z.x)); z.y = Math.min(0, Math.max(h - h * z.s, z.y)); }
  function pnZoomAt(f, vx, vy, w, h) { var z = PZ.z, ns = Math.max(1, Math.min(6, z.s * f)); z.x = vx - (vx - z.x) * ns / z.s; z.y = vy - (vy - z.y) * ns / z.s; z.s = ns; pnClampZ(w, h); pnApplyZoom(); }
  function pnPointer(cv) {
    var drag = null;
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cv.addEventListener('wheel', function (e) { if (!PZ || !PZ.B) return; e.preventDefault(); var p = pnPt(e); pnZoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, p.vx, p.vy, p.w, p.h); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) {
      if (!PZ || !PZ.B || PZ.done && PZ.mode === 'num') return;
      var p = pnPt(e), pan = e.button === 2 || e.button === 1 || S.pnSpace;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, zx: PZ.z.x, zy: PZ.z.y, pan: pan, moved: false, p0: p, stroke: null };
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      if (!pan && PZ.mode === 'livre' && PZ.tool !== 'fill') {
        var r0 = PZ.B.lab[(p.y | 0) * PW + (p.x | 0)];
        pnUndoPush(); drag.stroke = { r: r0, lx: p.x, ly: p.y };
        pnDab(drag.stroke, p.x, p.y);
      }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      if (drag.stroke) { var p = pnPt(e); pnLine(drag.stroke, p.x, p.y); return; }
      if (drag.moved && (drag.pan || PZ.mode === 'num' || PZ.tool === 'fill')) { PZ.z.x = drag.zx + dx; PZ.z.y = drag.zy + dy; pnClampZ(drag.p0.w, drag.p0.h); pnApplyZoom(); cv.style.cursor = 'grabbing'; }
    });
    var up = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d0 = drag; drag = null; cv.style.cursor = '';
      if (d0.stroke) { pnSave(); return; }
      if (!d0.moved && !d0.pan) pnTap(d0.p0);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function () { drag = null; });
  }
  window.addEventListener('keydown', function (e) { if (e.code === 'Space' && S.game === 'pintar' && PZ && PZ.mode === 'livre') { S.pnSpace = true; } }, true);
  window.addEventListener('keyup', function (e) { if (e.code === 'Space') S.pnSpace = false; }, true);
  function pnTap(p) {
    var z = PZ, B = z.B, x = p.x | 0, y = p.y | 0; if (x < 0 || y < 0 || x >= PW || y >= PH) return;
    var i = y * PW + x, r = B.lab[i];
    if (B.line[i]) { /* clicou na linha: pega a região mais próxima */
      for (var k = 1; k < 4 && B.line[i]; k++) { var cand = [i + k, i - k, i + k * PW, i - k * PW].filter(function (j) { return j >= 0 && j < PN && !B.line[j]; }); if (cand.length) { i = cand[0]; r = B.lab[i]; break; } }
    }
    if (z.mode === 'num') {
      if (z.filled[r] || z.anim && z.anim.r === r) return;
      if (B.col[r] !== z.sel) {
        tone(0, 196, 0.18, 0.04, 'sine'); tone(0.06, 175, 0.2, 0.03, 'sine');
        toast('Esse pedaço é o número <b>' + (B.col[r] + 1) + '</b>', 0, 1300);
        S.pnCv.animate([{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 260, composite: 'add' });
        return;
      }
      if (z.anim) { z.filled[z.anim.r] = 1; var pr = z.anim.r; z.anim = null; pnAfterFillQuiet(pr); }
      /* raio até o ponto mais longe da região */
      var s0 = B.start[r], s1 = B.start[r + 1], mr = 0;
      for (var q = s0; q < s1; q += 7) { var j = B.pix[q], ddx = j % PW - x, ddy = (j / PW | 0) - y, dd = ddx * ddx + ddy * ddy; if (dd > mr) mr = dd; }
      z.anim = { r: r, x: x, y: y, rad: 0, maxr: Math.sqrt(mr) + 6, t0: performance.now(), dur: Math.min(700, 260 + Math.sqrt(B.area[r]) * 2.2) };
      pnPling(Math.floor(Math.random() * 7));
    } else if (z.tool === 'fill') {
      var v = z.fcol; pnUndoPush();
      var s2 = B.start[r], s3 = B.start[r + 1], same = true;
      for (var q2 = s2; q2 < s3; q2++) { if (z.paint[B.pix[q2]] !== v) same = false; z.paint[B.pix[q2]] = v; }
      if (same) z.undo.pop();
      pnPling(v); pnDraw(); pnSave();
    }
  }
  function pnAfterFillQuiet(r) { var z = PZ, c = z.B.col[r]; z.left[c]--; }
  function pnUndoPush() { var z = PZ; z.undo.push(z.paint.slice()); if (z.undo.length > 15) z.undo.shift(); }
  function pnDab(st, cx, cy) {
    var z = PZ, B = z.B, rad = z.brush, v = z.tool === 'erase' ? 255 : z.fcol, r2 = rad * rad;
    var x0 = Math.max(0, cx - rad | 0), x1 = Math.min(PW - 1, cx + rad + 1 | 0), y0 = Math.max(0, cy - rad | 0), y1 = Math.min(PH - 1, cy + rad + 1 | 0);
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r2) continue;
      var i = y * PW + x; if (B.lab[i] === st.r || (B.line[i] && pnNearReg(i, st.r))) z.paint[i] = v;
    }
    pnDraw([x0, y0, x1 + 1, y1 + 1]);
  }
  function pnNearReg(i, r) { var B = PZ.B; return B.lab[i] === r; }
  function pnLine(st, x, y) {
    var dx = x - st.lx, dy = y - st.ly, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, PZ.brush / 2)));
    for (var k = 1; k <= n; k++) pnDab(st, st.lx + dx * k / n, st.ly + dy * k / n);
    st.lx = x; st.ly = y;
  }
  function pnAct(a, el) {
    var z = PZ;
    if (a === 'pnmode') { var m = el.getAttribute('data-m'); if (m !== pnMode()) { pnResume(m); } return; }
    if (a === 'pnnew') { if (!z || !z.B || z.done || confirm('Começar um desenho novo? O atual será descartado.')) pnNew(); return; }
    if (a === 'pngal') { S.pnGal = true; render(); return; }
    if (a === 'pngalx') { S.pnGal = false; render(); return; }
    if (a === 'pngdel') { var g = pnGal(); g.splice(+el.getAttribute('data-k'), 1); store('dominoBR.pintar.galeria', JSON.stringify(g)); render(); return; }
    if (!z || !z.B) return;
    var host = S.pnCv && S.pnCv.parentNode && S.pnCv.parentNode.getBoundingClientRect();
    if (a === 'pnzin' || a === 'pnzout') { if (host) pnZoomAt(a === 'pnzin' ? 1.4 : 1 / 1.4, host.width / 2, host.height / 2, host.width, host.height); }
    else if (a === 'pnzfit') { z.z = { s: 1, x: 0, y: 0 }; pnApplyZoom(); }
    else if (a === 'pnsel') { z.sel = +el.getAttribute('data-n'); tone(0, 660, 0.12, 0.03, 'sine'); render(); }
    else if (a === 'pnhint') {
      var B = z.B, best = -1;
      for (var r = 0; r < B.nl; r++) if (!z.filled[r] && B.col[r] === z.sel && (best < 0 || B.area[r] < B.area[best])) best = r;
      if (best < 0) { toast('Essa cor já está completa ✓', 0, 1200); return; }
      var p = B.lp[best], hx = p % PW, hy = p / PW | 0;
      z.hint = { x: hx, y: hy, r: Math.max(8, B.ld[best]), t1: performance.now() + 1500 };
      if (host && B.area[best] < 2500) { var s = 3, w = host.width, h = host.height; z.z.s = s; z.z.x = w / 2 - hx / PW * w * s; z.z.y = h / 2 - hy / PH * h * s; pnClampZ(w, h); pnApplyZoom(); }
      sfx('ping');
    }
    else if (a === 'pnfc') { z.fcol = +el.getAttribute('data-n'); if (z.tool === 'erase') z.tool = 'brush'; tone(0, 700, 0.1, 0.03, 'sine'); render(); }
    else if (a === 'pntool') { z.tool = el.getAttribute('data-t'); render(); }
    else if (a === 'pnbr') { z.brush = +el.getAttribute('data-b'); render(); }
    else if (a === 'pnundo') { if (z.undo.length) { z.paint = z.undo.pop(); pnDraw(); pnSave(); tone(0, 440, 0.1, 0.03, 'sine'); } }
    else if (a === 'pnkeep') { pnThumbAdd(z); confetti(false); [659, 784, 1047].forEach(function (f, k) { tone(k * 0.1, f, 0.4, 0.04, 'sine'); }); toast('Guardado na galeria 🖼️', 0, 1500); }
    else if (a === 'pndl') {
      var lk = document.createElement('a'); lk.download = 'pintura-' + z.sc.title.toLowerCase().replace(/\s+/g, '-') + '.png'; lk.href = S.pnCv.toDataURL('image/png');
      document.body.appendChild(lk); lk.click(); lk.remove();
    }
    else if (a === 'pnlook') { z.look = !z.look; z.done = false; pnDraw(); setTimeout(function () { if (PZ === z) { z.look = false; z.done = true; render(); } }, 3500); render(); }
  }

  /* =====================================================================
     SUDOKU (solo)
     ===================================================================== */
  var SK = null, SKLV = { facil: { n: 'Fácil', clues: 40 }, medio: { n: 'Médio', clues: 32 }, dificil: { n: 'Difícil', clues: 26 } };
  function skBox(i) { return ((i / 27) | 0) * 3 + (((i % 9) / 3) | 0); }
  function skCan(g, i, v) {
    var r = (i / 9) | 0, c = i % 9, br = r - r % 3, bc = c - c % 3;
    for (var k = 0; k < 9; k++) {
      if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
      if (g[(br + ((k / 3) | 0)) * 9 + bc + k % 3] === v) return false;
    }
    return true;
  }
  /* resolve; conta até "lim" soluções */
  function skSolve(g, lim, rnd) {
    var best = -1, bc = 10, cand = null;
    for (var i = 0; i < 81; i++) {
      if (g[i]) continue;
      var cs = []; for (var v = 1; v <= 9; v++) if (skCan(g, i, v)) cs.push(v);
      if (cs.length < bc) { bc = cs.length; best = i; cand = cs; if (bc <= 1) break; }
    }
    if (best < 0) return 1;
    if (!cand.length) return 0;
    if (rnd) shuffle(cand);
    var n = 0;
    for (var k = 0; k < cand.length; k++) {
      g[best] = cand[k]; n += skSolve(g, lim - n, rnd);
      if (n >= lim) { if (!rnd) g[best] = 0; return n; }
      g[best] = 0;
    }
    return n;
  }
  function skMake(lv) {
    var sol = new Array(81).fill(0); skSolve(sol, 1, true);
    var puz = sol.slice(), order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; })), left = 81, want = SKLV[lv].clues;
    for (var k = 0; k < order.length && left > want; k++) {
      var i = order[k], keep = puz[i]; puz[i] = 0;
      var t = puz.slice(); if (skSolve(t, 2, false) !== 1) puz[i] = keep; else left--;
    }
    return { sol: sol, puz: puz };
  }
  function skNew(lv) {
    lv = lv || (SK && SK.lv) || lsGet('dominoBR.sk.lv') || 'facil'; store('dominoBR.sk.lv', lv);
    var m = skMake(lv);
    SK = { lv: lv, sol: m.sol, giv: m.puz.map(function (v) { return v > 0; }), g: m.puz.slice(), notes: Array.from({ length: 81 }, function () { return 0; }), sel: -1, pen: false, err: 0, t0: Date.now(), tAcc: 0, done: false, hints: 0, flash: null };
    skSave(); sfx('swish'); render();
  }
  function skSave() { if (!SK) return; var o = Object.assign({}, SK, { tAcc: skTime(), t0: null, flash: null }); try { store('dominoBR.sk', JSON.stringify(o)); } catch (e) {} }
  function skLoad() { try { var o = JSON.parse(lsGet('dominoBR.sk') || 'null'); if (o && o.sol) { SK = o; SK.t0 = Date.now(); return; } } catch (e) {} skNew(); }
  function skTime() { return SK ? SK.tAcc + (SK.done || !SK.t0 ? 0 : Date.now() - SK.t0) : 0; }
  function fmtT(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function skH() {
    var z = SK, h = '<div class="sk"><div class="skbar">' + Object.keys(SKLV).map(function (k) { return '<button data-a="sknew" data-l="' + k + '" class="' + (z.lv === k ? 'on' : '') + '">' + SKLV[k].n + '</button>'; }).join('') +
      '<span class="sktime">⏱ <b class="skclock">' + fmtT(skTime()) + '</b></span><span class="mut">Erros: ' + z.err + '</span></div><div class="skg">';
    var sv = z.sel >= 0 ? z.g[z.sel] : 0;
    for (var i = 0; i < 81; i++) {
      var r = (i / 9) | 0, c = i % 9, v = z.g[i], cls = 'skc';
      if (z.giv[i]) cls += ' giv';
      if (v && !z.giv[i] && v !== z.sol[i]) cls += ' bad';
      if (z.sel >= 0) {
        var sr = (z.sel / 9) | 0, sc2 = z.sel % 9;
        if (i === z.sel) cls += ' sel'; else if (r === sr || c === sc2 || skBox(i) === skBox(z.sel)) cls += ' rel';
        if (sv && v === sv && i !== z.sel) cls += ' same';
      }
      if (c % 3 === 2 && c < 8) cls += ' br'; if (r % 3 === 2 && r < 8) cls += ' bb';
      if (z.flash && z.flash.indexOf(i) >= 0) cls += ' wave';
      var inner = v ? String(v) : z.notes[i] ? '<span class="skn">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<i>' + (z.notes[i] & (1 << n) ? n : '') + '</i>'; }).join('') + '</span>' : '';
      h += '<button class="' + cls + '" data-a="skc" data-i="' + i + '"' + (z.flash ? ' style="animation-delay:' + ((z.flash.indexOf(i) % 9) * 40) + 'ms"' : '') + '>' + inner + '</button>';
    }
    h += '</div><div class="skpad">';
    for (var n = 1; n <= 9; n++) {
      var cnt = z.g.filter(function (x, j) { return x === n && x === z.sol[j]; }).length;
      h += '<button data-a="skn" data-n="' + n + '"' + (cnt >= 9 ? ' class="full"' : '') + '>' + n + '<small>' + (9 - cnt || '') + '</small></button>';
    }
    h += '</div><div class="skpad tools"><button data-a="skpen" class="' + (z.pen ? 'on' : '') + '">✏️ Anotações ' + (z.pen ? 'ligadas' : 'desligadas') + '</button><button data-a="skdel">⌫ Apagar</button><button data-a="skhint">💡 Dica</button></div>' +
      '<p class="mut skhelp">Teclado: números 1–9, setas, Backspace e N (anotações).</p>';
    if (z.done) h += '<div class="ov late"><div class="card"><h2>Sudoku resolvido! 🎉</h2><p class="mut">' + SKLV[z.lv].n + ' · ' + fmtT(z.tAcc) + ' · ' + z.err + ' erro(s)' + (z.hints ? ' · ' + z.hints + ' dica(s)' : '') + '</p><button data-a="sknew" class="pri">Novo jogo</button></div></div>';
    return h + '</div>';
  }
  function skPut(v) {
    var z = SK, i = z.sel; if (!z || z.done || i < 0 || z.giv[i]) return;
    if (z.pen && v) { if (z.g[i]) return; z.notes[i] ^= (1 << v); tone(0, 900, 0.05, 0.02, 'sine'); skSave(); render(); return; }
    if (!v) { z.g[i] = 0; z.notes[i] = 0; tone(0, 400, 0.06, 0.02, 'sine'); skSave(); render(); return; }
    if (z.g[i] === v) return;
    z.g[i] = v; z.notes[i] = 0;
    if (v !== z.sol[i]) { z.err++; sfx('nope'); }
    else {
      /* tira essa anotação dos vizinhos */
      for (var j = 0; j < 81; j++) if (((j / 9) | 0) === ((i / 9) | 0) || j % 9 === i % 9 || skBox(j) === skBox(i)) z.notes[j] &= ~(1 << v);
      var r = (i / 9) | 0, c = i % 9, wave = [];
      var full = function (arr) { return arr.every(function (k) { return z.g[k] === z.sol[k]; }); };
      var row = [], col = [], box = []; for (var k = 0; k < 9; k++) { row.push(r * 9 + k); col.push(k * 9 + c); box.push((r - r % 3 + ((k / 3) | 0)) * 9 + c - c % 3 + k % 3); }
      [row, col, box].forEach(function (a) { if (full(a)) wave = wave.concat(a); });
      tone(0, 523 + v * 40, 0.12, 0.035, 'sine');
      if (wave.length) { z.flash = wave; [659, 784, 988].forEach(function (f, k) { tone(0.05 + k * 0.07, f, 0.18, 0.03, 'triangle'); }); setTimeout(function () { if (SK === z) { z.flash = null; render(); } }, 900); }
      if (z.g.every(function (x, k) { return x === z.sol[k]; })) { z.tAcc = skTime(); z.done = true; setTimeout(function () { confetti(true); [523, 659, 784, 1047].forEach(function (f, k) { tone(k * 0.12, f, 0.4, 0.05, 'sine'); }); }, 300); }
    }
    skSave(); render();
  }
  function skAct(a, el) {
    var z = SK;
    if (a === 'sknew') { var lv = el.getAttribute('data-l'); if (!z || z.done || confirm('Começar um Sudoku novo?')) skNew(lv || z.lv); return; }
    if (!z) return;
    if (a === 'skc') { z.sel = +el.getAttribute('data-i'); render(); }
    else if (a === 'skn') { var n = +el.getAttribute('data-n'); if (z.sel < 0) { z.sel = z.g.indexOf(0); } skPut(n); }
    else if (a === 'skdel') skPut(0);
    else if (a === 'skpen') { z.pen = !z.pen; render(); }
    else if (a === 'skhint') {
      if (z.done) return;
      var i = z.sel >= 0 && !z.giv[z.sel] && z.g[z.sel] !== z.sol[z.sel] ? z.sel : -1;
      if (i < 0) { var emp = []; z.g.forEach(function (v, k) { if (v !== z.sol[k]) emp.push(k); }); i = emp[Math.floor(Math.random() * emp.length)]; }
      z.sel = i; z.hints++; var pen = z.pen; z.pen = false; skPut(z.sol[i]); z.pen = pen; sfx('ping');
    }
  }
  window.addEventListener('keydown', function (e) {
    if (S.game !== 'sudoku' || !SK || MINI) return;
    var t = e.composedPath && e.composedPath()[0]; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    var k = e.key, z = SK;
    if (/^[1-9]$/.test(k)) { if (z.sel < 0) z.sel = 0; skPut(+k); e.preventDefault(); }
    else if (k === 'Backspace' || k === 'Delete' || k === '0') { skPut(0); e.preventDefault(); }
    else if (k === 'n' || k === 'N') { z.pen = !z.pen; render(); }
    else if (k.indexOf('Arrow') === 0) {
      if (z.sel < 0) z.sel = 0; var r = (z.sel / 9) | 0, c = z.sel % 9;
      if (k === 'ArrowUp') r = (r + 8) % 9; if (k === 'ArrowDown') r = (r + 1) % 9; if (k === 'ArrowLeft') c = (c + 8) % 9; if (k === 'ArrowRight') c = (c + 1) % 9;
      z.sel = r * 9 + c; render(); e.preventDefault();
    }
  }, true);
  setInterval(function () { if (S.game === 'sudoku' && SK && !SK.done) { var el = mainEl.querySelector('.skclock'); if (el) el.textContent = fmtT(skTime()); } if (S.game === 'mina' && MN && MN.t0 && !MN.over) { var e2 = mainEl.querySelector('.mnclock'); if (e2) e2.textContent = fmtT(Date.now() - MN.t0); } }, 500);

  /* =====================================================================
     CAMPO MINADO (solo)
     ===================================================================== */
  var MN = null, MNLV = { facil: { n: 'Fácil', w: 9, h: 9, m: 10 }, medio: { n: 'Médio', w: 16, h: 16, m: 40 }, dificil: { n: 'Difícil', w: 24, h: 16, m: 75 } };
  function mnNew(lv) {
    lv = lv || (MN && MN.lv) || lsGet('dominoBR.mn.lv') || 'facil'; store('dominoBR.mn.lv', lv);
    var L2 = MNLV[lv];
    MN = { lv: lv, w: L2.w, h: L2.h, m: L2.m, mine: null, open: new Array(L2.w * L2.h).fill(0), flag: new Array(L2.w * L2.h).fill(0), t0: 0, over: null, flagMode: false, boom: -1, anim: {} };
    render();
  }
  function mnNb(i, f) { var x = i % MN.w, y = (i / MN.w) | 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; var nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < MN.w && ny < MN.h) f(ny * MN.w + nx); } }
  function mnCount(i) { var n = 0; mnNb(i, function (j) { if (MN.mine[j]) n++; }); return n; }
  function mnPlant(safe) {
    var N = MN.w * MN.h, ban = {}; ban[safe] = 1; mnNb(safe, function (j) { ban[j] = 1; });
    var cells = []; for (var i = 0; i < N; i++) if (!ban[i]) cells.push(i);
    shuffle(cells); MN.mine = new Array(N).fill(0); cells.slice(0, MN.m).forEach(function (i) { MN.mine[i] = 1; });
    MN.t0 = Date.now();
  }
  function mnOpen(i) {
    var z = MN; if (z.over || z.open[i] || z.flag[i]) return;
    if (!z.mine) mnPlant(i);
    if (z.mine[i]) { mnLose(i); return; }
    var q = [i], seen = {}, k = 0; seen[i] = 1; var t = performance.now();
    while (q.length) {
      var j = q.shift(); if (z.open[j] || z.flag[j]) continue;
      z.open[j] = 1; z.anim[j] = k++;
      if (!mnCount(j)) mnNb(j, function (n) { if (!seen[n] && !z.mine[n]) { seen[n] = 1; q.push(n); } });
    }
    if (k > 1) swish(0, 0.25, 0.05, 1200, 2400); else tone(0, 700, 0.05, 0.025, 'triangle');
    mnCheck();
  }
  function mnChord(i) {
    var z = MN, n = mnCount(i), f = 0; mnNb(i, function (j) { if (z.flag[j]) f++; });
    if (f !== n) { mnNb(i, function (j) { if (!z.open[j] && !z.flag[j]) z.anim['h' + j] = 1; }); render(); setTimeout(function () { z.anim = {}; render(); }, 250); return; }
    mnNb(i, function (j) { if (!z.over) mnOpen(j); });
  }
  function mnCheck() {
    var z = MN, N = z.w * z.h, left = 0; for (var i = 0; i < N; i++) if (!z.open[i] && !z.mine[i]) left++;
    if (!left) {
      z.over = { win: true, t: Date.now() - z.t0 };
      for (var j = 0; j < N; j++) if (z.mine[j]) z.flag[j] = 1;
      var best = +lsGet('dominoBR.mn.best.' + z.lv) || 0; if (!best || z.over.t < best) { store('dominoBR.mn.best.' + z.lv, String(z.over.t)); z.over.rec = true; }
      setTimeout(function () { confetti(true); [523, 659, 784, 1047].forEach(function (f, k) { tone(k * 0.12, f, 0.4, 0.05, 'sine'); }); }, 200);
    }
    render();
  }
  function mnLose(i) {
    var z = MN; z.over = { win: false, t: Date.now() - z.t0 }; z.boom = i; z.open[i] = 1;
    knock(0, 90, 0.4, 1, 1.5, 60); sfx('attack');
    var ms = []; for (var j = 0; j < z.mine.length; j++) if (z.mine[j] && j !== i) ms.push(j);
    var bx = i % z.w, by = (i / z.w) | 0;
    ms.sort(function (a, b) { return Math.hypot(a % z.w - bx, ((a / z.w) | 0) - by) - Math.hypot(b % z.w - bx, ((b / z.w) | 0) - by); });
    ms.forEach(function (j, k) { z.anim['m' + j] = k; if (k < 12) knock(0.15 + k * 0.07, 120 + Math.random() * 80, 0.15, 0.4, 2, 90); });
    render();
  }
  function mnH() {
    var z = MN, N = z.w * z.h, fl = 0; for (var i = 0; i < N; i++) if (z.flag[i]) fl++;
    var h = '<div class="mnz"><div class="skbar">' + Object.keys(MNLV).map(function (k) { return '<button data-a="mnnew" data-l="' + k + '" class="' + (z.lv === k ? 'on' : '') + '">' + MNLV[k].n + '</button>'; }).join('') +
      '<span class="sktime">💣 ' + (z.m - fl) + '</span><span class="sktime">⏱ <b class="mnclock">' + fmtT(z.t0 ? (z.over ? z.over.t : Date.now() - z.t0) : 0) + '</b></span>' +
      '<button data-a="mnflag" class="' + (z.flagMode ? 'on' : '') + '" title="Para celular: tocar põe bandeira">🚩 ' + (z.flagMode ? 'Modo bandeira' : 'Modo abrir') + '</button></div>';
    h += '<div class="mng" style="grid-template-columns:repeat(' + z.w + ',var(--mc));--mc:min(' + (100 / z.w).toFixed(3) + 'cqw,34px)">';
    var NUMC = ['', '#2c7be0', '#2b9d57', '#e2453c', '#6a3cc9', '#a0522d', '#1b9aa8', '#333', '#777'];
    for (i = 0; i < N; i++) {
      var cls = 'mc', inner = '', st = '';
      if (z.open[i]) {
        cls += ' op';
        if (z.mine && z.mine[i]) { cls += ' boom'; inner = '💥'; }
        else { var n = mnCount(i); if (n) { inner = n; st = 'color:' + NUMC[n] + ';'; } }
        if (z.anim[i] != null) st += 'animation-delay:' + Math.min(600, z.anim[i] * 12) + 'ms;';
        if (z.anim[i] != null) cls += ' pop';
      } else if (z.over && !z.over.win && z.mine && z.mine[i] && !z.flag[i]) { cls += ' op mine'; inner = '💣'; st = 'animation-delay:' + (200 + (z.anim['m' + i] || 0) * 60) + 'ms'; }
      else if (z.flag[i]) { cls += ' fl'; inner = '🚩'; if (z.over && !z.over.win && z.mine && !z.mine[i]) { inner = '❌'; } }
      if (z.anim['h' + i]) cls += ' hl';
      h += '<button class="' + cls + '" data-a="mnc" data-i="' + i + '" style="' + st + '">' + inner + '</button>';
    }
    h += '</div><p class="mut skhelp">Clique para abrir · botão direito (ou modo bandeira) para marcar · clique num número para abrir em volta.</p>';
    if (z.over) {
      var best = +lsGet('dominoBR.mn.best.' + z.lv) || 0;
      h += '<div class="ov late mnov"><div class="card"><h2>' + (z.over.win ? 'Campo limpo! 🎉' : 'Boom! 💥') + '</h2><p class="mut">' + MNLV[z.lv].n + ' · ' + fmtT(z.over.t) + (z.over.rec ? ' · novo recorde!' : best ? ' · recorde ' + fmtT(best) : '') + '</p><button data-a="mnnew" class="pri">Jogar de novo</button>' + (z.over.win ? '' : '<button data-a="mnsee">Ver o campo</button>') + '</div></div>';
    }
    return h + '</div>';
  }
  function mnAct(a, el, e) {
    var z = MN;
    if (a === 'mnnew') { mnNew(el.getAttribute('data-l') || z.lv); return; }
    if (!z) return;
    if (a === 'mnflag') { z.flagMode = !z.flagMode; render(); return; }
    if (a === 'mnsee') { var ov = mainEl.querySelector('.mnov'); if (ov) ov.remove(); return; }
    if (a === 'mnc') {
      if (z.over) return;
      var i = +el.getAttribute('data-i'); z.anim = {};
      if (z.flagMode && !z.open[i]) { mnFlag(i); return; }
      if (z.open[i]) mnChord(i); else mnOpen(i);
    }
  }
  if (window.__jogosTest) { window.__sk = function () { return SK; }; window.__mn = function () { return MN; }; }
  function mnFlag(i) { var z = MN; if (z.over || z.open[i]) return; z.flag[i] = z.flag[i] ? 0 : 1; z.anim = {}; tone(0, z.flag[i] ? 880 : 500, 0.06, 0.03, 'triangle'); render(); }
  mainEl.addEventListener('contextmenu', function (e) {
    if (S.game !== 'mina') return; var b = e.target.closest && e.target.closest('[data-a=mnc]'); if (!b) return;
    e.preventDefault(); mnFlag(+b.getAttribute('data-i'));
  });

  /* =====================================================================
     PACIÊNCIA (Klondike, vira 1)
     ===================================================================== */
  var SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function solNew() {
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) deck.push({ s: s, r: r, up: false });
    shuffle(deck);
    var tab = [];
    for (var i = 0; i < 7; i++) { var p = deck.splice(0, i + 1); p[i].up = true; tab.push(p); }
    P = { stock: deck, waste: [], found: [[], [], [], []], tab: tab, moves: 0, hist: [], won: false };
    S.ps = null; solSave();
  }
  function solLoad() {
    try { P = JSON.parse(lsGet('dominoBR.sol') || 'null'); } catch (e) { P = null; }
    if (!P || !P.tab) solNew(); else P.hist = [];
  }
  function solSave() {
    var c = { stock: P.stock, waste: P.waste, found: P.found, tab: P.tab, moves: P.moves, won: P.won };
    store('dominoBR.sol', JSON.stringify(c));
  }
  function snap() {
    P.hist.push(JSON.stringify({ stock: P.stock, waste: P.waste, found: P.found, tab: P.tab, moves: P.moves }));
    if (P.hist.length > 300) P.hist.shift();
  }
  function canTab(card, pile) {
    if (!pile.length) return card.r === 13;
    var t = pile[pile.length - 1];
    return t.up && isRed(t) !== isRed(card) && t.r === card.r + 1;
  }
  function canFound(card, j) {
    var f = P.found[j];
    return f.length ? (f[f.length - 1].s === card.s && f[f.length - 1].r === card.r - 1) : card.r === 1;
  }
  function takeSel(sel) {
    if (sel.p === 't') { var p = P.tab[sel.i]; return (p[sel.k] && p[sel.k].up) ? p.slice(sel.k) : []; }
    var a = sel.p === 'w' ? P.waste : P.found[sel.i];
    return a.length ? [a[a.length - 1]] : [];
  }
  function removeSel(sel) {
    if (sel.p === 't') { var p = P.tab[sel.i]; p.splice(sel.k); if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true; }
    else if (sel.p === 'w') P.waste.pop();
    else P.found[sel.i].pop();
  }
  function tryMove(sel, dest) {
    var cards = takeSel(sel); if (!cards.length) return false;
    if (dest.p === 't') {
      if (sel.p === 't' && sel.i === dest.i) return false;
      if (!canTab(cards[0], P.tab[dest.i])) return false;
      snap(); removeSel(sel); P.tab[dest.i] = P.tab[dest.i].concat(cards); S.solS = S.solS || 'card';
    } else if (dest.p === 'f') {
      if (cards.length !== 1 || (sel.p === 'f' && sel.i === dest.i) || !canFound(cards[0], dest.i)) return false;
      snap(); removeSel(sel); P.found[dest.i].push(cards[0]); S.solS = 'found';
    } else return false;
    P.moves++; return true;
  }
  function autoFound(sel) {
    if (takeSel(sel).length !== 1) return false;
    for (var j = 0; j < 4; j++) if (tryMove(sel, { p: 'f', i: j })) return true;
    return false;
  }
  function solCheck() {
    var was = P.won;
    P.won = P.found.every(function (f) { return f.length === 13; });
    if (P.won && !was) { sfx('win'); setTimeout(function () { confetti(true); }, 200); }
    else if (S.solS === 'found') { sfx('card'); tone(0.1, 1320, 0.12, 0.04, 'sine'); }
    else if (S.solS) sfx(S.solS);
    S.solS = null; S.hint = null; solSave();
    if (solStuck() && S.stuckSeen !== P.moves) sfx('lose', 0.2);
    render();
  }
  function solCanFinish() { return !P.won && !P.stock.length && !P.waste.length && P.tab.every(function (p) { return p.every(function (c) { return c.up; }); }); }
  function solFinish() {
    var go = true;
    while (go) {
      go = false;
      for (var i = 0; i < 7; i++) if (P.tab[i].length && autoFound({ p: 't', i: i, k: P.tab[i].length - 1 })) go = true;
      if (P.waste.length && autoFound({ p: 'w', i: 0, k: 0 })) go = true;
    }
  }
  function solClick(el, dbl) {
    var a = el.getAttribute('data-a'), p = el.getAttribute('data-p'), i = +el.getAttribute('data-i'), k = +el.getAttribute('data-k');
    if (a === 'stock') {
      S.ps = null;
      if (P.stock.length) { snap(); var c = P.stock.pop(); c.up = true; P.waste.push(c); P.moves++; S.solS = 'flip'; }
      else if (P.waste.length) { snap(); P.stock = P.waste.reverse().map(function (c) { c.up = false; return c; }); P.waste = []; P.moves++; S.solS = 'shuffle'; }
      return solCheck();
    }
    if (a === 'card') {
      var sel = { p: p, i: i, k: k };
      if (dbl) { S.ps = null; autoFound(sel); return solCheck(); }
      if (S.ps) {
        if (S.ps.p === p && S.ps.i === i && S.ps.k === k) { S.ps = null; autoFound(sel); return solCheck(); }
        if (p !== 'w' && tryMove(S.ps, { p: p, i: i })) { S.ps = null; return solCheck(); }
      }
      S.ps = takeSel(sel).length ? sel : null;
      return render();
    }
    if (a === 'pile') {
      if (S.ps && tryMove(S.ps, { p: p, i: i })) { S.ps = null; return solCheck(); }
      var bad = S.ps && !(S.ps.p === p && S.ps.i === i) ? S.ps : null;
      S.ps = null; render();
      if (bad) shake(solCardsEls(bad));
      return;
    }
  }
  function cardH(c, top, attrs, selected) {
    if (!c.up) return '<div class="cd bk" style="top:' + top + 'px"></div>';
    return '<div class="cd' + (isRed(c) ? ' red' : '') + (selected ? ' sel' : '') + '" style="top:' + top + 'px"' + attrs + '>' +
      '<b>' + RANKS[c.r] + SUITS[c.s] + '</b><em>' + SUITS[c.s] + '</em></div>';
  }
  function solH() {
    var cw = CW || 60, ch = cw * 1.4, ps = S.ps;
    var h = '<div class="sol"><div class="srow">';
    h += '<div class="slot" data-a="stock" title="Virar carta">' + (P.stock.length ? '<div class="cd bk" data-a="stock"></div>' : '↻') + '</div>';
    h += '<div class="slot" style="border-color:transparent;cursor:default">' + (P.waste.length ? cardH(P.waste[P.waste.length - 1], -2, ' data-a="card" data-p="w" data-i="0" data-k="0"', ps && ps.p === 'w') : '') + '</div>';
    h += '<div style="flex:1"></div>';
    for (var j = 0; j < 4; j++) {
      var f = P.found[j];
      h += '<div class="slot" data-a="pile" data-p="f" data-i="' + j + '">' + (f.length ? cardH(f[f.length - 1], -2, ' data-a="card" data-p="f" data-i="' + j + '" data-k="' + (f.length - 1) + '"', ps && ps.p === 'f' && ps.i === j) : 'A') + '</div>';
    }
    h += '</div><div class="tab">';
    for (var i = 0; i < 7; i++) {
      var pile = P.tab[i], y = 0, inner = '';
      pile.forEach(function (c, k) {
        inner += cardH(c, y, ' data-a="card" data-p="t" data-i="' + i + '" data-k="' + k + '"', ps && ps.p === 't' && ps.i === i && k >= ps.k);
        y += c.up ? Math.round(cw * 0.36) : Math.round(cw * 0.2);
      });
      var last = pile.length ? y - (pile[pile.length - 1].up ? Math.round(cw * 0.36) : Math.round(cw * 0.2)) : 0;
      h += '<div class="col" data-a="pile" data-p="t" data-i="' + i + '" style="height:' + (last + ch + 4) + 'px">' + (pile.length ? inner : '<div class="slot">K</div>') + '</div>';
    }
    var stuck = solStuck();
    h += '</div><div class="sbar"><span>Movimentos: ' + P.moves + '</span>' +
      '<button data-a="sundo"' + (P.hist.length ? '' : ' disabled') + '>Desfazer</button>' +
      (P.won ? '' : '<button data-a="shint">💡 Dica</button>') +
      (solCanFinish() ? '<button data-a="sfin" class="pri">Finalizar</button>' : '') +
      '<button data-a="snew">Novo jogo</button></div>' +
      (S.hint ? '<p style="text-align:center;margin-top:8px;color:#8fd6ff;font-size:14px">' + esc(solHintText(S.hint)) + '</p>' :
        stuck ? '<p class="err" style="text-align:center;margin-top:8px">Sem movimentos úteis — o jogo travou.</p>' :
        '<p class="mut" style="text-align:center;margin-top:8px">Arraste as cartas (ou clique na carta e depois no destino). Duplo clique manda para a fundação.</p>') + '</div>';
    if (stuck && S.stuckSeen !== P.moves) h += '<div class="ov"><div class="card"><h2>O jogo travou 😕</h2><p>Nenhum movimento ajuda mais: não dá para revelar cartas viradas, mandar cartas para a fundação nem aproveitar as cartas do monte. Você pode desfazer alguns lances e tentar outro caminho.</p>' +
      '<div class="row"><button data-a="sundo"' + (P.hist.length ? '' : ' disabled') + '>Desfazer</button><button data-a="snew" class="pri">Novo jogo</button><button data-a="skeep">Ver a mesa</button></div></div></div>';
    if (P.won) h += '<div class="ov"><div class="card"><h2>Você venceu! 🎉</h2><p>' + P.moves + ' movimentos.</p><button data-a="snew" class="pri">Novo jogo</button></div></div>';
    return h;
  }

  /* ---------- paciência: dicas e jogo travado ---------- */
  function cname(c) { return RANKS[c.r] + SUITS[c.s] + '\uFE0E'; }
  function canFoundAny(c) { for (var j = 0; j < 4; j++) if (canFound(c, j)) return j; return -1; }
  function solHints() {
    var out = [], i, j, k, f;
    /* 1) cartas para a fundação */
    if (P.waste.length && (f = canFoundAny(P.waste[P.waste.length - 1])) >= 0) out.push({ pr: 1, sel: { p: 'w', i: 0, k: 0 }, to: { p: 'f', i: f } });
    for (i = 0; i < 7; i++) {
      var pl = P.tab[i];
      if (pl.length && (f = canFoundAny(pl[pl.length - 1])) >= 0) out.push({ pr: pl.length > 1 && !pl[pl.length - 2].up ? 0 : 1, sel: { p: 't', i: i, k: pl.length - 1 }, to: { p: 'f', i: f } });
    }
    /* 2) movimentos no tableau que revelam carta, liberam carta para a fundação ou esvaziam coluna */
    for (i = 0; i < 7; i++) {
      var p = P.tab[i], first = -1;
      for (k = 0; k < p.length; k++) if (p[k].up) { first = k; break; }
      if (first < 0) continue;
      for (k = first; k < p.length; k++) {
        var useful = k === first && k > 0 ? 2 : (k > first && canFoundAny(p[k - 1]) >= 0) ? 2 : (k === 0 ? 4 : 0);
        if (!useful) continue;
        for (j = 0; j < 7; j++) {
          if (j === i || !canTab(p[k], P.tab[j])) continue;
          if (k === 0 && !P.tab[j].length) continue;
          out.push({ pr: useful, sel: { p: 't', i: i, k: k }, to: { p: 't', i: j } });
        }
      }
    }
    /* 3) carta do descarte para o tableau */
    if (P.waste.length) for (j = 0; j < 7; j++) if (canTab(P.waste[P.waste.length - 1], P.tab[j])) out.push({ pr: 3, sel: { p: 'w', i: 0, k: 0 }, to: { p: 't', i: j } });
    /* 4) virar o monte, se alguma carta do monte/descarte puder ser usada */
    var deck = P.stock.concat(P.waste.slice(0, -1));
    if (P.stock.length || P.waste.length > 1) {
      var usable = deck.some(function (c) { return canFoundAny(c) >= 0 || P.tab.some(function (t) { return canTab(c, t); }); });
      if (usable) out.push({ pr: 5, stock: true });
    }
    out.sort(function (a, b) { return a.pr - b.pr; });
    return out;
  }
  function solStuck() { return !P.won && !solHints().length; }
  function solMarkHint() {
    var h = S.hint; if (!h) return;
    if (h.stock) { var st = mainEl.querySelector('.slot[data-a="stock"]'); if (st) st.classList.add('hintd'); return; }
    solCardsEls(h.sel).forEach(function (e) { e.classList.add('hint'); });
    var d = h.to.p === 'f' ? mainEl.querySelector('.slot[data-p="f"][data-i="' + h.to.i + '"]') : mainEl.querySelector('.col[data-i="' + h.to.i + '"]');
    if (d) d.classList.add('hintd');
  }
  function solHintText(h) {
    if (!h) return '';
    if (h.stock) return 'Dica: vire cartas do monte.';
    var c = h.sel.p === 'w' ? P.waste[P.waste.length - 1] : P.tab[h.sel.i][h.sel.k];
    var dest = h.to.p === 'f' ? 'a fundação' : P.tab[h.to.i].length ? 'cima do ' + cname(P.tab[h.to.i][P.tab[h.to.i].length - 1]) : 'a coluna vazia';
    return 'Dica: mova o ' + cname(c) + ' para ' + dest + '.';
  }

  /* ---------- paciência: arrastar e soltar ---------- */
  var DRAG = null, NOCLICK = 0;
  function solCardsEls(sel) {
    if (sel.p === 't') return [].slice.call(mainEl.querySelectorAll('.cd[data-p="t"][data-i="' + sel.i + '"]')).filter(function (e) { return +e.getAttribute('data-k') >= sel.k; });
    var e = mainEl.querySelector('.cd[data-p="' + sel.p + '"][data-i="' + sel.i + '"]');
    return e ? [e] : [];
  }
  function shake(els) {
    sfx('nope');
    els.forEach(function (e) {
      if (e && e.animate) e.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' },
        { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 380 });
    });
  }
  function solDropTarget(x, y, layer) {
    var hit = root.elementsFromPoint ? root.elementsFromPoint(x, y) : [], t = null;
    for (var n = 0; n < hit.length && !t; n++) { var c = hit[n].closest && hit[n].closest('[data-p]'); if (c && mainEl.contains(c) && !layer.contains(c)) t = c; }
    if (!t) {
      [].slice.call(mainEl.querySelectorAll('.col[data-p],.slot[data-p]')).forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (!t && x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && (e.classList.contains('col') || y <= r.bottom + 8)) t = e;
      });
    }
    return t ? { p: t.getAttribute('data-p'), i: +t.getAttribute('data-i') } : null;
  }
  mainEl.addEventListener('pointerdown', function (e) {
    if (S.game !== 'paciencia' || e.button !== 0 || P.won) return;
    var el = e.target.closest && e.target.closest('.cd[data-a="card"]'); if (!el) return;
    var sel = { p: el.getAttribute('data-p'), i: +el.getAttribute('data-i'), k: +el.getAttribute('data-k') };
    if (!takeSel(sel).length) return;
    DRAG = { sel: sel, sx: e.clientX, sy: e.clientY, on: false, id: e.pointerId };
  });
  mainEl.addEventListener('pointermove', function (e) {
    if (!DRAG || e.pointerId !== DRAG.id) return;
    var dx = e.clientX - DRAG.sx, dy = e.clientY - DRAG.sy;
    if (!DRAG.on) {
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      var els = solCardsEls(DRAG.sel); if (!els.length) { DRAG = null; return; }
      try { mainEl.setPointerCapture(e.pointerId); } catch (x) {}
      var wr = wrapEl.getBoundingClientRect(), r0 = els[0].getBoundingClientRect(), t0 = parseFloat(els[0].style.top) || 0;
      var layer = document.createElement('div');
      layer.style.cssText = 'position:absolute;z-index:20;pointer-events:none;left:' + (r0.left - wr.left) + 'px;top:' + (r0.top - wr.top) + 'px;width:' + r0.width + 'px';
      layer.style.setProperty('--cw', (CW || 60) + 'px');
      els.forEach(function (c) {
        var cl = c.cloneNode(true); cl.classList.remove('sel');
        cl.style.top = ((parseFloat(c.style.top) || 0) - t0) + 'px'; cl.style.left = '0px';
        cl.style.boxShadow = '0 8px 18px rgba(0,0,0,.45)';
        layer.appendChild(cl); c.style.visibility = 'hidden';
      });
      wrapEl.appendChild(layer);
      DRAG.on = true; DRAG.layer = layer; DRAG.els = els; DRAG.x0 = r0.left - wr.left; DRAG.y0 = r0.top - wr.top;
      S.ps = null; sfx('flip');
    }
    DRAG.layer.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-4, Math.min(4, dx / 40)) + 'deg)';
  });
  function dragEnd(e) {
    if (!DRAG || e.pointerId !== DRAG.id) return;
    var d = DRAG; DRAG = null;
    if (!d.on) return;
    NOCLICK = Date.now() + 350;
    var tgt = e.type === 'pointerup' ? solDropTarget(e.clientX, e.clientY, d.layer) : null;
    if (tgt && tryMove(d.sel, tgt)) { d.layer.remove(); return solCheck(); }
    var cur = d.layer.style.transform.replace(/rotate\([^)]*\)/, '');
    var an = d.layer.animate([{ transform: cur }, { transform: 'translate(0px,0px)' }], { duration: 180, easing: 'ease-out' });
    an.onfinish = function () { d.layer.remove(); d.els.forEach(function (c) { c.style.visibility = ''; }); shake(d.els); };
  }
  mainEl.addEventListener('pointerup', dragEnd);
  mainEl.addEventListener('pointercancel', dragEnd);

  /* ---------- uno: arrastar carta da mão para a mesa ---------- */
  var UDRAG = null;
  mainEl.addEventListener('pointerdown', function (e) {
    if (S.game !== 'uno' || e.button !== 0 || !S.view || S.screen !== 'game' || S.uwild != null) return;
    var el = e.target.closest && e.target.closest('.uh .uc[data-a="ucard"]'); if (!el) return;
    UDRAG = { el: el, id: +el.getAttribute('data-id'), sx: e.clientX, sy: e.clientY, on: false, pid: e.pointerId };
  });
  mainEl.addEventListener('pointermove', function (e) {
    var d = UDRAG; if (!d || e.pointerId !== d.pid) return;
    var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.on) {
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      try { mainEl.setPointerCapture(e.pointerId); } catch (x) {}
      var wr = wrapEl.getBoundingClientRect(), r0 = d.el.getBoundingClientRect();
      var g = d.el.cloneNode(true); g.classList.remove('ok');
      g.style.cssText = 'position:absolute;z-index:20;pointer-events:none;margin:0;filter:none;left:' + (r0.left - wr.left) + 'px;top:' + (r0.top - wr.top) + 'px;box-shadow:0 10px 22px rgba(0,0,0,.5)';
      wrapEl.appendChild(g);
      d.ghost = g; d.on = true; d.el.style.visibility = 'hidden';
      sfx('flip');
    }
    d.x = e.clientX; d.y = e.clientY;
    d.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-8, Math.min(8, dx / 25)) + 'deg) scale(1.08)';
  });
  function udragEnd(e) {
    var d = UDRAG; if (!d || e.pointerId !== d.pid) return;
    UDRAG = null;
    if (!d.on) return;
    NOCLICK = Date.now() + 350;
    var v = S.view, c = null;
    v.hand.forEach(function (x) { if (x.id === d.id) c = x; });
    var felt = mainEl.querySelector('.felt'), fr = felt && felt.getBoundingClientRect();
    var onTable = e.type === 'pointerup' && fr && e.clientX >= fr.left - 20 && e.clientX <= fr.right + 20 && e.clientY >= fr.top - 20 && e.clientY <= fr.bottom + 20;
    var valid = onTable && c && uPlayable(c, v);
    if (valid) {
      d.ghost.remove();
      S.dropFrom = { x: e.clientX, y: e.clientY };
      var sel = S.usel && S.usel.indexOf(c.id) >= 0 ? S.usel : [c.id]; S.usel = null;
      unoPlay(sel);
      return;
    }
    var an = d.ghost.animate([{ transform: d.ghost.style.transform }, { transform: 'translate(0px,0px)' }], { duration: 200, easing: 'ease-out' });
    an.onfinish = function () {
      d.ghost.remove(); d.el.style.visibility = '';
      shake([d.el]);
    };
  }
  mainEl.addEventListener('pointerup', udragEnd);
  mainEl.addEventListener('pointercancel', udragEnd);


  /* =====================================================================
     RANKING de confrontos (Damas e Xadrez), salvo neste navegador pelo nome
     ===================================================================== */
  var RANK_KEY = 'dominoBR.rank';
  function rankLoad() { try { return JSON.parse(lsGet(RANK_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function rankSave(r) { store(RANK_KEY, JSON.stringify(r)); }
  function rkName(v, i) {
    var n = String(v.names[i]).replace(/ 🤖$/, '');
    if (v.bots && v.bots[i]) n = n.replace(/ \d+$/, '') + ' (' + (LEVELS[v.lv] || 'Médio') + ')';
    return n;
  }
  function rkPair(g, a, b) {
    var ka = a.toLowerCase(), kb = b.toLowerCase();
    return ka <= kb ? { k: g + '|' + ka + '|' + kb, a: a, b: b, swap: false } : { k: g + '|' + kb + '|' + ka, a: b, b: a, swap: true };
  }
  function rankRecord(v) {
    if (!v.over || (v.game !== 'xadrez' && v.game !== 'damas' && v.game !== 'sinuca' && v.game !== 'barreira' && v.game !== 'naval')) return;
    var a = rkName(v, 0), b = rkName(v, 1);
    if (a.toLowerCase() === b.toLowerCase()) return;
    var p = rkPair(v.game, a, b), r = rankLoad(), e = r[p.k] || { g: v.game, a: p.a, b: p.b, wa: 0, wb: 0, d: 0, h: [] }, res;
    e.a = p.a; e.b = p.b;
    var w = v.over.winner;
    if (w == null) { e.d++; res = 'd'; }
    else if ((w === 0 ? a : b).toLowerCase() === p.a.toLowerCase()) { e.wa++; res = 'a'; }
    else { e.wb++; res = 'b'; }
    e.h.unshift({ t: Date.now(), r: res, why: v.over.why || '' });
    e.h = e.h.slice(0, 15);
    r[p.k] = e; rankSave(r);
  }
  function rankLine(g, a, b) {
    var p = rkPair(g, a, b), e = rankLoad()[p.k]; if (!e) return '';
    var x = p.swap ? [e.wb, e.wa] : [e.wa, e.wb];
    return a + ' ' + x[0] + ' × ' + x[1] + ' ' + b + (e.d ? ' · ' + e.d + (e.d > 1 ? ' empates' : ' empate') : '');
  }
  function rankLineV(v) { return rankLine(v.game, rkName(v, 0), rkName(v, 1)); }
  function rankBar(v) { var l = rankLineV(v); return l ? '<div class="mut" style="text-align:center">🏆 Retrospecto: ' + esc(l) + '</div>' : ''; }
  function rankH() {
    var g = S.game, all = rankLoad(), list = Object.keys(all).map(function (k) { return all[k]; }).filter(function (e) { return e.g === g; });
    var pl = {};
    list.forEach(function (e) {
      [[e.a, e.wa, e.wb], [e.b, e.wb, e.wa]].forEach(function (x) {
        var k = x[0].toLowerCase(), o = pl[k] || (pl[k] = { n: x[0], v: 0, e: 0, d: 0 });
        o.v += x[1]; o.d += x[2]; o.e += e.d;
      });
    });
    var tab = Object.keys(pl).map(function (k) { return pl[k]; }).sort(function (a, b) { return (b.v + b.e / 2) - (a.v + a.e / 2) || b.v - a.v; });
    var dt = function (t) { var d = new Date(t); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); };
    var h = '<div class="card" style="width:min(480px,100%)"><h2>🏆 Ranking — ' + GAMES[g].name + '</h2>';
    if (!list.length) h += '<p class="mut">Nenhuma partida registrada ainda. Toda partida terminada entre dois nomes diferentes entra aqui.</p>';
    else {
      h += '<h3>Classificação</h3><table class="rk"><tr><th></th><th>Jogador</th><th>V</th><th>E</th><th>D</th><th>Pts</th></tr>' + tab.map(function (o, i) {
        return '<tr><td>' + (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) + 'º') + '</td><td>' + esc(o.n) + '</td><td>' + o.v + '</td><td>' + o.e + '</td><td>' + o.d + '</td><td><b>' + (o.v + o.e / 2) + '</b></td></tr>';
      }).join('') + '</table><p class="mut">Vitória vale 1 ponto e empate vale ½.</p><h3>Confrontos</h3>';
      list.sort(function (a, b) { return (b.h[0] ? b.h[0].t : 0) - (a.h[0] ? a.h[0].t : 0); }).forEach(function (e) {
        h += '<div class="rkc"><b>' + esc(e.a) + ' ' + e.wa + ' × ' + e.wb + ' ' + esc(e.b) + '</b>' + (e.d ? ' <span class="mut">· ' + e.d + (e.d > 1 ? ' empates' : ' empate') + '</span>' : '') +
          '<div class="mut">' + e.h.slice(0, 6).map(function (x) {
            return dt(x.t) + ' ' + (x.r === 'd' ? 'empate' : 'venceu ' + esc(x.r === 'a' ? e.a : e.b));
          }).join(' · ') + '</div></div>';
      });
    }
    h += (lsOk() ? '<p class="mut">Fica salvo neste navegador. Cada jogador vê o histórico do próprio computador.</p>'
      : '<p class="err">Esta aba (about:blank) não deixa salvar dados: o histórico some ao fechar a aba. Para guardar de vez, jogue pela página do jogo no GitHub Pages.</p>') +
      '<div class="row">' + (list.length ? '<button data-a="rankclr">Apagar histórico</button>' : '') + '<button data-a="rankback" class="pri">Voltar</button></div></div>';
    return h;
  }
  function localNamesH() {
    return '<div class="card"><h2>' + GAMES[S.game].icon + ' Jogar a dois neste computador</h2>' +
      '<label class="mut">' + (S.game === 'sinuca' ? 'Jogador 1 (abre o jogo)' : '<span class="dot" style="background:#f7f2e8"></span>Brancas') + '</label><input id="ln1" maxlength="14" value="' + esc(S.ln1) + '">' +
      '<label class="mut">' + (S.game === 'sinuca' ? 'Jogador 2' : '<span class="dot" style="background:#2a2a2a"></span>Pretas') + '</label><input id="ln2" maxlength="14" value="' + esc(S.ln2) + '">' +
      (S.game === 'sinuca' ? '<div class="urules">' + qGuideBox(true) + '</div>' : '') +
      '<p class="mut">Os nomes servem para o ranking de confrontos.</p>' +
      '<div class="row"><button data-a="lnback">Voltar</button><button data-a="localgo" class="pri">Começar</button></div></div>';
  }

  /* =====================================================================
     SALA / REDE (genérico)
     ===================================================================== */
  function inGame() { return !!({ domino: G, damas: D, uno: U, xadrez: X, sinuca: Q, ludo: L, barreira: BR, naval: NV, poker: PK, stop: ST, desenho: DW, bomba: BM })[S.game]; }
  function localTurn() { return S.game === 'xadrez' ? xTurnIdx() : S.game === 'sinuca' ? Q.turn : dmTurnIdx(); }
  /* ---------- piloto automático: o bot joga por quem ficou 60 s parado ---------- */
  var IDLE_MS = window.__jogosIdle || 60000;
  function isBotNow(t) { var p = S.players[t]; return !!(p && (p.bot || p.afk)); }
  function idleTouch(i) { if (i === S.idleWho) S.idleSince = Date.now(); }
  function idleSchedule() {
    clearTimeout(S.idleT); S.idleT = null;
    if (!S.isHost || S.local) return;
    var t = curTurn(), p = t != null ? S.players[t] : null;
    if (t !== S.idleWho) { S.idleWho = t; S.idleSince = Date.now(); }
    if (!p || p.bot || p.afk || !p.auto) return;
    S.idleT = setTimeout(function () {
      S.idleT = null;
      var t2 = curTurn(), p2 = t2 != null ? S.players[t2] : null;
      if (t2 !== t || !p2 || !p2.auto || p2.afk || p2.bot) return;
      if (Date.now() - S.idleSince < IDLE_MS - 300) { idleSchedule(); return; }
      p2.afk = true; broadcast();
    }, Math.max(200, S.idleSince + IDLE_MS - Date.now()));
  }
  function act(i, d) {
    var pl = S.players[i];
    if (d && (d.t === 'chat' || d.t === 'react')) { roomChat(i, d); return; }
    if (d && d.t === 'auto') {
      if (!pl || pl.bot) return;
      if (d.on != null) pl.auto = !!d.on;
      if (d.resume || !pl.auto) pl.afk = false;
      S.idleSince = Date.now();
      if (inGame()) broadcast(); return;
    }
    if (d && d.t === 'alive') { idleTouch(i); idleSchedule(); return; }
    if (pl && pl.afk && !S.autoActing) pl.afk = false;
    idleTouch(i);
    actGame(i, d);
  }
  function actGame(i, d) {
    if (S.game === 'domino') domAct(i, d);
    else if (S.game === 'damas') dmAct(i, d);
    else if (S.game === 'uno') unoAct(i, d);
    else if (S.game === 'xadrez') xAct(i, d);
    else if (S.game === 'sinuca') qAct(i, d);
    else if (S.game === 'ludo') lAct(i, d);
    else if (S.game === 'barreira') bqAct(i, d);
    else if (S.game === 'naval') nvAct(i, d);
    else if (S.game === 'poker') pkAct(i, d);
    else if (S.game === 'stop') stAct(i, d);
    else if (S.game === 'bomba') bmAct(i, d);
    else if (S.game === 'desenho') dwAct(i, d);
  }
  function viewFor(i) {
    var v = viewFor0(i), p = S.players[i] || {};
    v.autoOn = !!p.auto; v.afk = !!p.afk;
    v.idleLeft = curTurn() === i && p.auto && !p.afk ? Math.max(0, (S.idleSince || Date.now()) + IDLE_MS - Date.now()) : null;
    v.afks = S.players.map(function (q) { return !!q.afk; });
    v.rs = S.rscore;
    return v;
  }
  function viewFor0(i) { return S.game === 'domino' ? domView(i) : S.game === 'damas' ? dmView(i) : S.game === 'xadrez' ? xView(i) : S.game === 'sinuca' ? qView(i) : S.game === 'ludo' ? lView(i) : S.game === 'barreira' ? bqView(i) : S.game === 'naval' ? nvView(i) : S.game === 'poker' ? pkView(i) : S.game === 'stop' ? stView(i) : S.game === 'desenho' ? dwView(i) : S.game === 'bomba' ? bmView(i) : unoView(i); }
  function startGame(fresh) {
    if (fresh && S.players.some(function (p) { return p.gone; })) {
      S.players = S.players.filter(function (p) { return !p.gone; });
      if (S.players.length < GAMES[S.game].min) { S.err = 'Falta gente para começar.'; broadcastLobby(); return; }
    }
    if (fresh) { G = null; D = null; U = null; X = null; Q = null; L = null; BR = null; NV = null; PK = null; if (ST) clearTimeout(ST.tm); ST = null; if (DW) clearTimeout(DW.tm); DW = null; clearInterval(S.bmT); BM = null; }
    if (S.game === 'domino') domNew(fresh);
    else if (S.game === 'damas') dmNew();
    else if (S.game === 'uno') unoNew(fresh);
    else if (S.game === 'xadrez') xNew();
    else if (S.game === 'sinuca') qNew();
    else if (S.game === 'ludo') lNew();
    else if (S.game === 'barreira') bqNew();
    else if (S.game === 'naval') nvNew();
    else if (S.game === 'poker') pkNew();
    else if (S.game === 'stop') stNew();
    else if (S.game === 'desenho') dwNew();
    else if (S.game === 'bomba') bmNew();
  }
  function broadcast() {
    roomScore();
    S.players.forEach(function (p, i) {
      if (i === 0 || !p.conn) return;
      try { p.conn.send(viewFor(i)); } catch (e) {}
    });
    var pv = S.view; S.qPlaced = false; S.qCue = null; S.qRemote = null; S.qCharge = null; S.view = viewFor(S.local ? localTurn() : 0); handleFx(S.view, pv); S.screen = 'game'; S.sel = null; S.dsel = null; S.uwild = null; S.usel = null; S.useven = null; S.xsel = null; S.xpromo = null; S.xmsg = ''; render();
    botSchedule(); pubStatus();
  }
  function broadcastLobby() {
    S.names = pnames();
    S.players.forEach(function (p, i) {
      if (i === 0 || !p.conn) return;
      try { p.conn.send({ t: 'lobby', you: i, rs: S.rscore, gcfg: S.gcfg, names: S.names, code: S.code, game: S.game, rules: S.urules, qguide: S.qGuide !== false }); } catch (e) {}
    });
    S.screen = 'lobby'; S.view = null; render();
    pubStatus();
  }
  /* ---------- conexão reserva: MQTT mínimo sobre WebSocket (servidores públicos) ---------- */
  var BROKERS = window.__jogosBrokers || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  var TOPIC = 'jogosbr/v1/';
  function mqttConnect(url, onReady, onMsg, onEnd) {
    var ws, buf = new Uint8Array(0), ok = false, ping = null, ended = false, pid = 1;
    var enc = new TextEncoder(), dec = new TextDecoder();
    function vlen(n) { var o = []; do { var b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; o.push(b); } while (n > 0); return o; }
    function str(s) { var b = enc.encode(s), o = [b.length >> 8, b.length & 255]; for (var i = 0; i < b.length; i++) o.push(b[i]); return o; }
    function pkt(first, body) { if (ws.readyState === 1) ws.send(new Uint8Array([first].concat(vlen(body.length), body))); }
    function end() { if (ended) return; ended = true; api.ok = false; clearInterval(ping); try { ws.close(); } catch (e) {} onEnd(ok); }
    var api = {
      sub: function (t) { pkt(0x82, [pid >> 8, pid & 255].concat(str(t), [0])); pid = pid % 60000 + 1; },
      pub: function (t, s) { var p = str(t), b = enc.encode(s); for (var i = 0; i < b.length; i++) p.push(b[i]); pkt(0x30, p); },
      pubR: function (t, s) { var p = str(t), b = enc.encode(s); for (var i = 0; i < b.length; i++) p.push(b[i]); pkt(0x31, p); },
      clearR: function (t) { pkt(0x31, str(t)); },
      close: function () { ended = true; api.ok = false; clearInterval(ping); try { ws.close(); } catch (e) {} }
    };
    try { ws = new WebSocket(url, ['mqtt']); } catch (e) { setTimeout(function () { onEnd(false); }, 0); return api; }
    ws.binaryType = 'arraybuffer';
    var to = setTimeout(function () { if (!ok) end(); }, 8000);
    ws.onopen = function () { pkt(0x10, str('MQTT').concat([4, 2, 0, 60], str('jg' + Math.random().toString(36).slice(2, 14)))); };
    ws.onmessage = function (e) {
      var d = new Uint8Array(e.data), nb = new Uint8Array(buf.length + d.length); nb.set(buf); nb.set(d, buf.length); buf = nb;
      while (buf.length >= 2) {
        var mul = 1, val = 0, i = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; val += (b & 127) * mul; mul *= 128; } while (b & 128);
        if (buf.length < i + val) return;
        var first = buf[0], body = buf.slice(i, i + val); buf = buf.slice(i + val);
        var type = first >> 4;
        if (type === 2) {
          if (body[1] === 0) { ok = true; api.ok = true; clearTimeout(to); ping = setInterval(function () { try { ws.send(new Uint8Array([0xC0, 0])); } catch (x) {} }, 25000); onReady(api); }
          else end();
        } else if (type === 3) {
          var tl = (body[0] << 8) | body[1], q = (first >> 1) & 3, off = 2 + tl + (q ? 2 : 0);
          try { var raw = body.subarray(off), tp = dec.decode(body.subarray(2, 2 + tl)); onMsg(tp, raw.length ? JSON.parse(dec.decode(raw)) : null, first & 1); } catch (x) {}
        }
      }
    };
    ws.onerror = end; ws.onclose = end;
    return api;
  }
  /* conexão de um convidado que chegou pela reserva, com a mesma cara de uma conexão do PeerJS */
  function RelayConn(mq, topic) { this.h = {}; this.mq = mq; this.topic = topic; this.last = Date.now(); }
  RelayConn.prototype.on = function (e, f) { (this.h[e] = this.h[e] || []).push(f); };
  RelayConn.prototype.emit = function (e, a) { (this.h[e] || []).forEach(function (f) { f(a); }); };
  RelayConn.prototype.send = function (d) { if (!this.closed) this.mq.pub(this.topic, JSON.stringify(d)); };
  RelayConn.prototype.close = function () { if (this.closed) return; try { this.mq.pub(this.topic, '{"t":"bye"}'); } catch (e) {} this.closed = true; this.emit('close'); };

  function hostRelayStart(tok) {
    var base = TOPIC + S.code, conns = {};
    S.relays = [];
    BROKERS.forEach(function startOne(url) {
      var mq = mqttConnect(url, function (api) {
        if (S.tok !== tok) return api.close();
        api.sub(base + '/h');
        pubStatus(true);
      }, function (topic, m) {
        if (S.tok !== tok || !m || !m.f) return;
        var key = url + '|' + m.f, c = conns[key], d = m.d || {};
        if (!c) {
          if (d.t !== 'join') { mq.pub(base + '/c/' + m.f, '{"t":"bye"}'); return; }
          c = conns[key] = new RelayConn(mq, base + '/c/' + m.f);
          c.on('data', function (x) { hostRecv(c, x); });
          c.on('close', function () { delete conns[key]; hostLeft(c); });
        }
        c.last = Date.now();
        if (d.t === 'hb') return;
        if (d.t === 'bye') { c.closed = true; c.emit('close'); return; }
        c.emit('data', d);
      }, function () {
        /* caiu ou não conectou: tenta de novo enquanto a sala estiver aberta */
        if (S.tok !== tok) return;
        Object.keys(conns).forEach(function (k) { if (k.indexOf(url + '|') === 0) conns[k].close(); });
        setTimeout(function () { if (S.tok === tok) startOne(url); }, 4000);
      });
      S.relays.push(mq);
    });
    clearInterval(S.hbT);
    S.hbT = setInterval(function () {
      if (S.tok !== tok) return clearInterval(S.hbT);
      Object.keys(conns).forEach(function (k) {
        var c = conns[k];
        if (Date.now() - c.last > 20000) c.close(); else c.send({ t: 'hb' });
      });
      pubStatus(true);
    }, 5000);
  }

  function runDiag() {
    var tok = S.dtok = (S.dtok || 0) + 1;
    S.screen = 'diag';
    S.diag = [{ n: 'Servidor da conexão direta' }, { n: 'Sua rede permite conexão direta' }].concat(BROKERS.map(function (u) { return { n: 'Servidor de apoio ' + u.split('/')[2].split(':')[0] }; }));
    render();
    function set(i, ok, m) { if (S.dtok !== tok || S.diag[i].s) return; S.diag[i].s = ok ? 'ok' : 'x'; S.diag[i].m = m || ''; if (S.screen === 'diag') render(); }
    if (!window.Peer) set(0, false, 'a biblioteca não carregou nesta página');
    else {
      var pp = new Peer(), t1 = setTimeout(function () { set(0, false, 'sem resposta'); try { pp.destroy(); } catch (e) {} }, 9000);
      pp.on('open', function () { clearTimeout(t1); set(0, true); try { pp.destroy(); } catch (e) {} });
      pp.on('error', function (e) { clearTimeout(t1); set(0, false, e.type); try { pp.destroy(); } catch (x) {} });
    }
    try {
      var pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }), got = false;
      pc.createDataChannel('t');
      pc.onicecandidate = function (e) { if (e.candidate && / srflx /.test(e.candidate.candidate) && !got) { got = true; set(1, true); try { pc.close(); } catch (x) {} } };
      pc.createOffer().then(function (o) { return pc.setLocalDescription(o); });
      setTimeout(function () { if (!got) { set(1, false, 'bloqueada — as salas vão usar o servidor de apoio'); try { pc.close(); } catch (x) {} } }, 7000);
    } catch (e) { set(1, false, 'indisponível'); }
    BROKERS.forEach(function (u, k) {
      var topic = TOPIC + 'diag/' + Math.random().toString(36).slice(2), t0 = Date.now(), done = false, mq = null;
      function fin(ok, m) { if (done) return; done = true; set(2 + k, ok, m); if (mq) mq.close(); }
      var rtt = [], tc = 0, sent = 0;
      var ping = function (api) { sent = Date.now(); api.pub(topic, '{"t":"ping"}'); };
      mq = mqttConnect(u, function (api) { tc = Date.now() - t0; api.sub(topic); setTimeout(function () { ping(api); }, 400); mq.api = api; },
        function () {
          rtt.push(Date.now() - sent);
          if (rtt.length < 3) { setTimeout(function () { if (mq.api) ping(mq.api); }, 150); return; }
          var med = rtt.slice().sort(function (a, b) { return a - b; })[1];
          fin(true, 'resposta em ' + med + ' ms (ida e volta) · conectar levou ' + tc + ' ms');
        },
        function (ok) { fin(false, ok ? 'conectou mas caiu' : 'não conectou (rede ou servidor bloqueado)'); });
      setTimeout(function () { fin(false, 'sem resposta'); }, 12000);
    });
  }
  function diagH() {
    var d = S.diag, anyRelay = d.slice(2).some(function (x) { return x.s === 'ok'; }), pending = d.some(function (x) { return !x.s; });
    return '<div class="card"><h2>🔧 Teste de conexão</h2>' + d.map(function (x) {
      return '<div style="display:flex;gap:8px"><b style="width:20px;color:' + (x.s === 'ok' ? '#7be08f' : x.s ? '#ffb4a8' : '#ccc') + '">' + (x.s === 'ok' ? '✓' : x.s ? '✗' : '…') + '</b><span>' + esc(x.n) +
        (x.m ? '<br><small class="mut">' + esc(x.m) + '</small>' : '') + '</span></div>';
    }).join('') +
      (pending ? '<p class="mut">Testando…</p>' : '<p style="margin:6px 0 0">' + (d[0].s === 'ok' || anyRelay
        ? 'Sua conexão consegue jogar online. Se ainda não der para entrar na sala, confira se quem criou a sala está com a mesma versão (abaixo) e se a sala continua aberta.'
        : 'Sua rede bloqueou tudo. Tente outra rede (por exemplo, trocar o Wi-Fi pelo 4G ou vice-versa).') + '</p>') +
      '<p class="mut">Versão do jogo: ' + VERSION + '</p><button data-a="diagback">Voltar</button></div>';
  }
  /* ---------- salas públicas: o anfitrião anuncia a sala; o menu lista as salas abertas ---------- */
  function pubStatus(force) {
    if (!S.pubRoom || !S.isHost || !S.room || !S.code || !S.players.length) return;
    var st = { code: S.code, host: S.players[0].name, n: S.players.length, max: GAMES[S.game].max, st: inGame() ? 'jogando' : 'lobby', ts: Date.now(), v: VERSION };
    var key = st.n + '|' + st.st; if (!force && key === S.pubKey) return; S.pubKey = key;
    var m = JSON.stringify(st), t = TOPIC + 'pub/' + S.pubGame + '/' + S.code;
    (S.relays || []).forEach(function (q) { if (q.ok) try { q.pubR(t, m); } catch (e) {} });
  }
  function pubWatchStop() { var w = S.pw; S.pw = null; if (w) { clearInterval(w.t); if (w.mq) w.mq.close(); } }
  function pubWatchStart() {
    var g = S.game; if (S.pw && S.pw.g === g) return;
    pubWatchStop();
    var w = S.pw = { g: g, rooms: {}, ok: false, err: false, mq: null };
    function conn(bi) {
      if (S.pw !== w) return;
      w.mq = mqttConnect(BROKERS[bi % BROKERS.length], function (api) {
        if (S.pw !== w) return api.close();
        api.sub(TOPIC + 'pub/' + g + '/+'); w.ok = true; w.err = false; pubListRender();
      }, function (topic, m, ret) {
        if (S.pw !== w) return;
        var code = topic.split('/').pop();
        if (!m) delete w.rooms[code]; else { m.live = ret ? 0 : Date.now(); w.rooms[code] = m; }
        pubListRender();
      }, function () {
        if (S.pw !== w) return;
        w.ok = false; if (bi + 1 >= BROKERS.length) w.err = true; pubListRender();
        setTimeout(function () { conn(bi + 1); }, 2500);
      });
    }
    conn(0);
    w.t = setInterval(pubListRender, 4000);
  }
  function pubFresh(m) { var now = Date.now(); return (m.live && now - m.live < 20000) || Math.abs(now - m.ts) < 25000; }
  function pubListH() {
    var w = S.pw;
    if (!w || (!w.ok && !w.err)) return '<p class="mut">Procurando salas…</p>';
    if (!w.ok && w.err) return '<p class="mut">Não consegui carregar a lista agora (servidor de apoio indisponível). Tentando de novo…</p>';
    var list = Object.keys(w.rooms).map(function (k) { return w.rooms[k]; }).filter(function (m) { return m && /^[A-Z0-9]{5}$/.test(m.code) && pubFresh(m); })
      .sort(function (a, b) { return b.ts - a.ts; });
    if (!list.length) return '<p class="mut">Nenhuma sala pública aberta agora. Crie uma marcando “Sala pública” acima.</p>';
    return list.map(function (m) {
      var full = m.n >= m.max, playing = m.st === 'jogando';
      return '<div class="pubr"><span><b>Sala de ' + esc(m.host || '?') + '</b><small>' + m.n + '/' + m.max + ' jogadores · ' +
        (playing ? 'em jogo' : full ? 'cheia' : 'aguardando') + (m.v !== VERSION ? ' · versão diferente' : '') + '</small></span>' +
        '<button data-a="pubjoin" data-c="' + m.code + '"' + (playing || full ? ' disabled' : ' class="pri"') + '>Entrar</button></div>';
    }).join('');
  }
  function pubListRender() { var el = mainEl.querySelector('.publist'); if (el) el.innerHTML = pubListH(); }

  var FATAL = ['browser-incompatible', 'network', 'server-error', 'socket-error', 'socket-closed', 'ssl-unavailable', 'invalid-id', 'invalid-key'];
  function genCode() {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function createRoom() {
    var tok = S.tok = (S.tok || 0) + 1;
    S.code = genCode(); S.isHost = true; S.local = false; S.err = ''; S.room = true; S.pubRoom = !!S.mkPub; S.pubGame = S.game; S.pubKey = '';
    S.screen = 'wait'; S.msg = 'Criando sala…'; render();
    var opened = false;
    function ready() {
      if (opened || S.tok !== tok) return; opened = true;
      S.players = [{ name: S.name, conn: null }]; hostRelayStart(tok); broadcastLobby();
    }
    if (!window.Peer) { ready(); return; }
    var p = new Peer(PREFIX + S.code); S.peer = p;
    p.on('open', ready);
    p.on('error', function (e) {
      if (S.tok !== tok) return;
      if (e.type === 'unavailable-id' && !opened) { try { p.destroy(); } catch (x) {} S.peer = null; createRoom(); return; }
      if (FATAL.indexOf(e.type) >= 0 && !opened) ready(); /* sem o servidor do PeerJS: a sala funciona só pela reserva */
    });
    p.on('connection', function (c) {
      c.on('data', function (d) { hostRecv(c, d); });
      c.on('close', function () { hostLeft(c); });
    });
    setTimeout(function () { if (!opened) ready(); }, 8000);
  }
  function idxOf(c) { for (var i = 1; i < S.players.length; i++) if (S.players[i].conn === c) return i; return -1; }
  function hostRecv(c, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'join') {
      if (idxOf(c) > 0) return;
      /* voltou depois de cair: mesmo lugar */
      var back = -1;
      if (d.tok) S.players.forEach(function (p, j) { if (j > 0 && p.tok === d.tok && !p.bot) back = j; });
      if (back > 0) {
        var bp = S.players[back], old = bp.conn; bp.conn = c; bp.gone = false; bp.afk = !!bp.afkBefore;
        if (old && old !== c) try { old.close(); } catch (e) {}
        try { c.send({ t: 'chatlog', list: S.chatLog.slice(-40) }); } catch (e) {}
        roomSys(bp.name + ' voltou para a sala 👋');
        if (S.game === 'desenho' && DW) try { c.send({ t: 'dwall', s: DW.strokes }); } catch (e) {}
        if (inGame()) broadcast(); else broadcastLobby();
        return;
      }
      if (S.players.length >= GAMES[S.game].max || inGame()) {
        try { c.send({ t: 'err', m: inGame() ? 'A partida já começou nessa sala.' : 'A sala está cheia (máx. ' + GAMES[S.game].max + ').' }); } catch (e) {}
        setTimeout(function () { try { c.close(); } catch (e) {} }, 600);
        return;
      }
      S.players.push({ name: clean(d.name), conn: c, tok: d.tok ? String(d.tok).slice(0, 16) : null });
      try { c.send({ t: 'chatlog', list: S.chatLog.slice(-40) }); } catch (e) {}
      broadcastLobby();
      roomSys(clean(d.name) + ' entrou na sala');
      return;
    }
    if (d.t === 'pg') { try { c.send({ t: 'po', ts: d.ts }); } catch (e) {} return; }
    var i = idxOf(c);
    if (i > 0) act(i, d);
  }
  function hostLeft(c) {
    var i = idxOf(c); if (i < 0 || !S.room) return;
    var name = S.players[i].name, pl = S.players[i];
    if (inGame()) {
      /* durante a partida o lugar fica guardado e a máquina joga por ele até voltar */
      pl.conn = null; if (!pl.gone) pl.afkBefore = !!pl.afk; pl.gone = true; pl.afk = true;
      roomSys(name + ' caiu da sala — a máquina joga por ' + name + ' até voltar');
      if (typeof gameGone === 'function') gameGone(i);
      broadcast(); return;
    }
    S.players.splice(i, 1);
    roomSys(name + ' saiu da sala');
    if (inGame()) { G = null; D = null; U = null; X = null; Q = null; L = null; BR = null; NV = null; PK = null; ST = null; DW = null; clearInterval(S.bmT); BM = null; S.err = name + ' saiu. A partida foi encerrada.'; }
    broadcastLobby();
  }
  function joinRoom(code) {
    var tok = S.tok = (S.tok || 0) + 1;
    S.code = code; S.isHost = false; S.local = false; S.err = ''; S.room = true; S.joined = false;
    S.screen = 'wait'; S.msg = 'Entrando na sala ' + code + '…'; render();
    var switched = false;
    function viaRelay(why) {
      if (switched || S.tok !== tok || S.joined) return; switched = true;
      if (S.peer) { var op = S.peer; S.peer = null; try { op.destroy(); } catch (x) {} }
      S.conn = null; S.msg = why + ' Tentando pelo servidor de apoio…'; render();
      clientRelay(code, tok, 0);
    }
    if (!window.Peer) { viaRelay('Conexão direta indisponível.'); return; }
    var p = new Peer(); S.peer = p;
    p.on('open', function () {
      if (S.tok !== tok || switched) return;
      var c = p.connect(PREFIX + code, { reliable: true }); S.conn = c;
      c.on('open', function () { if (S.tok === tok && !switched) c.send({ t: 'join', name: S.name, tok: S.rtok }); });
      c.on('data', function (d) { if (S.tok === tok && !switched) { S.joined = true; clientRecv(d); } });
      c.on('close', function () { if (S.tok === tok && !switched && S.joined) fail('A conexão com a sala caiu.'); });
    });
    p.on('error', function (e) {
      if (S.tok !== tok || switched) return;
      if (S.joined) { if (FATAL.indexOf(e.type) >= 0) fail('A conexão com a sala caiu.'); return; }
      viaRelay(e.type === 'peer-unavailable' ? 'Sala não achada pela conexão direta.' : 'A conexão direta falhou.');
    });
    setTimeout(function () { viaRelay('A conexão direta está bloqueada nesta rede.'); }, 7000);
  }
  function clientRelay(code, tok, bi) {
    if (S.tok !== tok) return;
    if (bi >= BROKERS.length) { fail('Não consegui entrar na sala ' + code + '. Confira o código e se quem criou a sala ainda está com ela aberta.'); return; }
    var base = TOPIC + code, cid = Math.random().toString(36).slice(2, 12), got = false, last = Date.now(), hb = null, wd = null;
    var mq = mqttConnect(BROKERS[bi], function (api) {
      if (S.tok !== tok) return api.close();
      api.sub(base + '/c/' + cid);
      function up(d) { api.pub(base + '/h', JSON.stringify({ f: cid, d: d })); }
      S.conn = { send: up };
      S.relayEnd = function () { clearInterval(hb); clearTimeout(wd); try { up({ t: 'bye' }); } catch (x) {} api.close(); };
      setTimeout(function () { up({ t: 'join', name: S.name, tok: S.rtok }); }, 300);
      hb = setInterval(function () {
        if (S.tok !== tok) { clearInterval(hb); return api.close(); }
        up({ t: 'hb' });
        if (got && Date.now() - last > 20000) { clearInterval(hb); fail('A conexão com a sala caiu.'); }
      }, 5000);
      wd = setTimeout(function () {
        if (got || S.tok !== tok) return;
        clearInterval(hb); S.relayEnd = null; api.close();
        clientRelay(code, tok, bi + 1);
      }, 9000);
    }, function (topic, d) {
      if (S.tok !== tok) return;
      last = Date.now();
      if (!d || d.t === 'hb') return;
      if (d.t === 'bye') { if (got) fail('A conexão com a sala caiu.'); return; }
      got = true; S.joined = true; clientRecv(d);
    }, function (wasOk) {
      if (S.tok !== tok) return;
      clearInterval(hb); clearTimeout(wd);
      if (!got) clientRelay(code, tok, bi + 1); else fail('A conexão com a sala caiu.');
    });
  }
  function setGame(g) { if (GAMES[g] && S.game !== g) { S.game = g; store('dominoBR.game', g); } }
  function clientRecv(d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'lobby') { S.recon = null; S.myIdx = d.you; S.lobbyRs = d.rs; S.gcfg = d.gcfg; setGame(d.game || 'domino'); S.names = d.names; if (d.rules) S.urules = d.rules; if (d.qguide != null) S.qGuideRoom = d.qguide; S.screen = 'lobby'; S.view = null; render(); }
    else if (d.t === 'state') { S.recon = null; setGame(d.game || 'domino'); var pv = S.view; S.qPlaced = false; S.qCue = null; S.qRemote = null; S.qCharge = null; S.view = d; handleFx(d, pv); S.screen = 'game'; S.sel = null; S.dsel = null; S.uwild = null; S.usel = null; S.useven = null; S.xsel = null; S.xpromo = null; render(); }
    else if (d.t === 'qaim') S.qRemote = d;
    else if (d.t === 'chat' || d.t === 'react') chatRecv(d);
    else if (d.t === 'chatlog') chatLoad(d.list);
    else if (d.t === 'dwall') dwRemoteAll(d.s);
    else if (d.t === 'bms') bmRecv(d);
    else if (d.t === 'po') { var ms = Date.now() - d.ts; S.pingMs = S.pingMs == null ? ms : Math.round(S.pingMs * 0.6 + ms * 0.4); pingUI(); }
    else if (d.t === 'dwline' && typeof dwRemoteLine === 'function') dwRemoteLine(d);
    else if (d.t === 'err') fail(d.m);
  }
  /* ping até quem criou a sala, a cada 3 s */

  function pingUI() {
    var el = root.querySelector('.ping'); if (!el) return;
    if (S.pingMs == null || S.isHost || !S.room) { el.style.display = 'none'; return; }
    var m = S.pingMs, q = m < 120 ? 'bom' : m < 250 ? 'ok' : 'ruim';
    el.style.display = 'none'; return; el.className = 'ping ' + q; el.textContent = '📶 ' + m + ' ms';
    el.title = 'Tempo de ida e volta até quem criou a sala' + (S.conn instanceof Object && S.conn.send && !S.conn.peer ? ' (pelo servidor de apoio)' : ' (conexão direta)');
  }
  function send(d) {
    if (S.isHost) act(S.local ? localTurn() : 0, d);
    else if (S.conn) try { S.conn.send(d); } catch (e) {}
  }
  /* =====================================================================
     SALA: chat, reações, placar acumulado, volta depois de cair, como jogar
     ===================================================================== */
  var REACTS = ['😂', '👏', '😮', '😡', '❤️', '🔥', '👍', '😭'], PHRASES = ['Boa!', 'Vai logo! ⏳', 'Sorte! 🍀', 'GG 🤝', 'Quase! 😅', 'Ops 🙈'];
  var NV = null, PK = null, ST = null, DW = null;
  S.chatLog = []; S.rscore = {}; S.chatUnread = 0;
  S.rtok = lsGet('dominoBR.rtok') || (function () { var t = Math.random().toString(36).slice(2, 12); store('dominoBR.rtok', t); return t; })();
  function relayAll(m) { S.players.forEach(function (p, j) { if (j > 0 && p.conn) try { p.conn.send(m); } catch (e) {} }); }
  function roomSys(txt) { var m = { t: 'chat', who: -1, name: '', txt: txt, ts: Date.now() }; S.chatLog.push(m); S.chatLog = S.chatLog.slice(-60); relayAll(m); chatRecv(m); }
  function roomChat(i, d) {
    var p = S.players[i]; if (!p) return;
    var now = Date.now(); p.cq = (p.cq || []).filter(function (t) { return now - t < 5000; });
    if (p.cq.length >= 6) return; p.cq.push(now);
    var m;
    if (d.t === 'react') { if (REACTS.indexOf(d.e) < 0 && PHRASES.indexOf(d.e) < 0) return; m = { t: 'react', who: i, name: p.name, e: d.e }; }
    else {
      var txt = String(d.txt || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!txt) return;
      m = { t: 'chat', who: i, name: p.name, txt: txt, ts: now };
      S.chatLog.push(m); S.chatLog = S.chatLog.slice(-60);
      if (S.game === 'desenho' && DW && dwGuess(i, txt)) return; /* palpite certo não aparece para os outros */
    }
    relayAll(m); chatRecv(m);
  }
  /* placar da sala: conta vitórias de cada nome durante a sala */
  function roomScore() {
    var st = ({ domino: G, damas: D, uno: U, xadrez: X, sinuca: Q, ludo: L, barreira: BR, naval: NV, poker: PK, stop: ST, desenho: DW })[S.game];
    if (!st || !st.over || st.over.winner == null || st.over.sc) return;
    st.over.sc = 1;
    var ws = [].concat(st.over.winner);
    ws.forEach(function (w) { var p = S.players[w]; if (p) S.rscore[p.name] = (S.rscore[p.name] || 0) + 1; });
  }
  function roomScoreH(rs, names) {
    rs = rs || {}; var ks = Object.keys(rs); if (!ks.length) return '';
    (names || []).forEach(function (n) { n = String(n).replace(/ 🤖$| \(bot\)$| \(caiu\)$/, ''); if (!(n in rs)) rs[n] = 0; });
    ks = Object.keys(rs).sort(function (a, b) { return rs[b] - rs[a]; });
    return '<div class="rscore">🏆 Placar da sala: ' + ks.map(function (k, i) { return (i === 0 && rs[k] ? '<b>' : '') + esc(k) + ' ' + rs[k] + (i === 0 && rs[k] ? '</b>' : ''); }).join(' · ') + '</div>';
  }

  /* ---------- painel de conversa (fica fora da área do jogo, não some ao redesenhar) ---------- */
  var chatEl = document.createElement('div'); chatEl.className = 'chat';
  chatEl.innerHTML = '<button class="cbtn" data-c="open" title="Conversa da sala">💬<i class="cbad"></i></button><div class="cprev"></div>' +
    '<div class="cpan"><div class="chd"><b>💬 Conversa da sala</b><button data-c="close" title="Fechar">✕</button></div><div class="clist"></div>' +
    '<div class="creact">' + REACTS.map(function (e) { return '<button data-c="re" data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
    '<div class="creact ph">' + PHRASES.map(function (e) { return '<button data-c="re" data-e="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
    '<form class="cform"><input maxlength="140" placeholder="Escreva uma mensagem…" autocomplete="off"><button type="submit">Enviar</button></form></div>';
  wrapEl.appendChild(chatEl);
  var bubEl = document.createElement('div'); bubEl.className = 'bubs'; wrapEl.appendChild(bubEl);
  var clistEl = chatEl.querySelector('.clist'), cinEl = chatEl.querySelector('input');
  ['keydown', 'keyup', 'keypress'].forEach(function (ev) { cinEl.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  chatEl.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault(); var t = cinEl.value.trim(); if (!t) return;
    cinEl.value = ''; send({ t: 'chat', txt: t });
  });
  chatEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]'); if (!b) return;
    var c = b.getAttribute('data-c');
    if (c === 'open') { S.chatOpen = true; S.chatUnread = 0; chatUI(); setTimeout(function () { cinEl.focus(); }, 50); }
    else if (c === 'close') { S.chatOpen = false; chatUI(); }
    else if (c === 're') send({ t: 'react', e: b.getAttribute('data-e') });
  });
  function chatLine(m) {
    if (m.who < 0) return '<div class="cl sys">' + esc(m.txt) + '</div>';
    var me = m.who === myIdx();
    return '<div class="cl' + (me ? ' me' : '') + (m.ok ? ' ok' : '') + '"><b>' + esc(me ? 'Você' : m.name) + '</b> ' + esc(m.txt) + '</div>';
  }
  function myIdx() { return S.isHost ? 0 : (S.view && S.view.you != null ? S.view.you : S.myIdx != null ? S.myIdx : -2); }
  function chatRecv(m) {
    if (m.t === 'react') { chatBubble(m); if (m.who !== myIdx()) tone(0, 880, 0.08, 0.025, 'sine'); return; }
    if (!S.isHost) { S.chatLog.push(m); S.chatLog = S.chatLog.slice(-60); }
    clistEl.insertAdjacentHTML('beforeend', chatLine(m)); clistEl.scrollTop = clistEl.scrollHeight;
    if (m.who !== myIdx()) {
      if (!S.chatOpen) { if (m.who >= 0) S.chatUnread++; chatPreview(m); }
      tone(0, 660, 0.09, 0.03, 'sine'); tone(0.07, 990, 0.08, 0.02, 'sine');
    }
    chatUI();
  }
  function chatPreview(m) {
    var pv = chatEl.querySelector('.cprev');
    pv.innerHTML = (m.who < 0 ? '' : '<b>' + esc(m.name) + ':</b> ') + esc(m.txt); pv.classList.add('on');
    clearTimeout(S.cpT); S.cpT = setTimeout(function () { pv.classList.remove('on'); }, 4000);
  }
  function chatBubble(m) {
    var b = document.createElement('div'); b.className = 'bub' + (m.e.length > 3 ? ' txt' : '');
    var me = m.who === myIdx();
    b.innerHTML = '<span>' + esc(m.e) + '</span><small>' + esc(me ? 'Você' : m.name) + '</small>';
    b.style.left = (30 + Math.random() * 50) + '%';
    bubEl.appendChild(b);
    setTimeout(function () { b.remove(); }, 2600);
  }
  function chatUI() {
    var vis = !!(S.room && !S.local && (S.screen === 'lobby' || S.screen === 'game'));
    chatEl.style.display = vis ? '' : 'none';
    chatEl.classList.toggle('open', !!S.chatOpen);
    var bd = chatEl.querySelector('.cbad'); bd.textContent = S.chatUnread > 9 ? '9+' : S.chatUnread || ''; bd.style.display = S.chatUnread ? '' : 'none';
  }
  function chatReset() { S.chatLog = []; S.rscore = {}; S.chatUnread = 0; S.chatOpen = false; clistEl.innerHTML = ''; chatUI(); }
  function chatLoad(list) { clistEl.innerHTML = ''; S.chatLog = list || []; S.chatLog.forEach(function (m) { clistEl.insertAdjacentHTML('beforeend', chatLine(m)); }); clistEl.scrollTop = clistEl.scrollHeight; }

  /* ---------- como jogar ---------- */
  var HELP = {
    domino: ['Cada um recebe 7 pedras. Na sua vez, encaixe uma pedra numa das pontas da mesa com o mesmo número.', 'Sem pedra que sirva? Compre do monte (quando houver) ou passe a vez.', 'Ganha quem bater (acabar as pedras) primeiro. Se o jogo trancar, vence quem tiver menos pontos na mão.', 'Os pontos das mãos dos outros vão para o vencedor.'],
    damas: ['Regras brasileiras: as peças andam na diagonal, para frente, uma casa.', 'Captura é obrigatória e pode ser para trás; se houver várias, pegue o maior número de peças.', 'Chegou na última fileira, vira dama: anda várias casas na diagonal.', 'Ganha quem capturar ou bloquear todas as peças do adversário.'],
    xadrez: ['Cada peça tem seu jeito de andar: peão para frente, torre em linha, bispo na diagonal, cavalo em L, dama em qualquer direção e rei uma casa.', 'Dê xeque-mate: ataque o rei de um jeito que ele não consiga escapar.', 'Valem roque, en passant e promoção do peão.', 'Dá para propor empate no botão.'],
    sinuca: ['Bola 8: quem encaçapar primeiro fica com as lisas (1–7) ou listradas (9–15).', 'Encaçapou uma sua? Joga de novo. Errou ou cometeu falta? Passa a vez (falta dá bola na mão ao adversário).', 'Depois de limpar o seu grupo, encaçape a bola 8 para vencer.', 'Derrubar a 8 antes da hora faz você perder.', 'Escolha nas caixinhas como prefere dar força na tacada.'],
    ludo: ['Jogue o dado. Tire 6 para tirar um peão da base.', 'Ande o número de casas do dado. Tirou 6, capturou ou chegou ao centro? Joga de novo.', 'Parar na casa de um adversário manda ele de volta para a base (menos nas casas com estrela e de saída).', 'Para entrar no centro precisa do número exato. Ganha quem levar os 4 peões.'],
    barreira: ['Leve seu peão até o outro lado do tabuleiro.', 'Na sua vez: ande uma casa OU coloque uma barreira (você tem 10).', 'Barreiras não podem se cruzar nem fechar totalmente o caminho de alguém.', 'Peões frente a frente: dá para pular o outro (ou na diagonal, se houver barreira atrás).'],
    uno: ['Jogue uma carta com a mesma cor ou o mesmo número/símbolo da mesa.', 'Coringa muda a cor; +2 e +4 fazem o próximo comprar; inverter e pular mudam a ordem.', 'Ficou com uma carta? Aperte "Gritar UNO!" antes, senão compra 2.', 'Ganha a rodada quem acabar com as cartas. Dá para ligar regras da casa antes de começar.'],
    paciencia: ['Organize todas as cartas nas 4 pilhas de cima, por naipe, do Ás ao Rei.', 'Nas colunas, empilhe em ordem decrescente alternando vermelho e preto.', 'Só o Rei pode ir para uma coluna vazia.', 'Clique no monte para virar cartas novas. Use a dica 💡 se travar.'],
    pintar: ['Por números: escolha uma cor na paleta e pinte os pedaços com o mesmo número.', 'Use 💡 para achar o que falta e a roda do mouse para aproximar.', 'Livre: escolha qualquer cor e pinte com balde ou pincel, do seu jeito.', 'As pinturas prontas vão para a Galeria.'],
    naval: ['Arrume seus 5 navios no seu mar (clique para virar o navio na hora de posicionar ou use "Sortear").', 'Na sua vez, atire numa casa do mar do adversário: 💥 acertou, 🌊 água.', 'Acertou? Atire de novo. Afundou o navio inteiro? Ele aparece para todos.', 'Ganha quem afundar todos os navios do outro primeiro.'],
    poker: ["Texas Hold'em: cada um recebe 2 cartas fechadas; 5 cartas comunitárias abrem na mesa (3, depois 1, depois 1).", 'Nas rodadas de aposta: passar, pagar, aumentar ou desistir (fold).', 'Vence a mão quem tiver o melhor jogo de 5 cartas, ou quem ficar sozinho na mão.', 'Ordem: carta alta, par, dois pares, trinca, sequência, cor, full house, quadra, straight flush.', 'Fichas são de brincadeira. Quem ficar sem fichas sai da mesa.'],
    stop: ['Uma letra é sorteada. Preencha cada categoria com uma palavra que comece com ela.', 'Quem terminar tudo pode apertar STOP! — todos param na hora.', 'Depois, todos votam nas respostas duvidosas.', 'Pontos: 10 por resposta única, 5 se alguém repetir, 0 se vazia ou recusada.'],
    bomba: ['Ande pelo labirinto e solte bombas (Espaço) para explodir caixas e adversários.', 'A explosão sai em cruz; cuidado para não ficar na linha do fogo!', 'Caixas quebradas podem esconder bônus: 💣 bomba extra, 🔥 mais potência, 👟 velocidade e 🦶 chute (empurre bombas andando contra elas).', 'De tempos em tempos aparece um bônus no meio do mapa.', 'Depois de 2:30 vem a morte súbita: as paredes fecham em espiral. Ganha o último de pé.'],
    sudoku: ['Complete a grade para que cada linha, cada coluna e cada quadrado 3×3 tenham os números de 1 a 9, sem repetir.', 'Clique numa casa e escolha o número (ou digite no teclado).', 'Ligue as anotações ✏️ para marcar números possíveis pequenininhos.', 'Números errados ficam vermelhos. Use 💡 se travar.'],
    mina: ['Abra todas as casas que não têm bomba.', 'O número mostra quantas bombas existem nas 8 casas em volta.', 'Marque as bombas com bandeira (botão direito, ou o modo 🚩 no celular).', 'Clique num número já aberto para abrir tudo em volta quando as bandeiras batem.', 'O primeiro clique nunca tem bomba.'],
    desenho: ['Na sua vez, você recebe uma palavra secreta e desenha para os outros adivinharem.', 'Quem não está desenhando escreve os palpites no chat. Acertou primeiro, ganha mais pontos.', 'Quem desenha ganha pontos quando alguém acerta.', 'Com o tempo vão aparecendo dicas com as letras da palavra.']
  };
  function helpH() {
    var g = GAMES[S.game], list = HELP[S.game] || [];
    return '<div class="ov hov"><div class="card help"><h2>' + g.icon + ' Como jogar: ' + esc(g.name) + '</h2><ol>' + list.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
      (GAMES[S.game].solo ? '' : '<p class="mut">💬 Nas salas online, use a conversa no canto para falar e mandar reações.</p>') + '<button data-a="helpx" class="pri">Entendi</button></div></div>';
  }

  function cleanup() {
    if (S.pubRoom && S.isHost && S.code) { var pt = TOPIC + 'pub/' + S.pubGame + '/' + S.code; (S.relays || []).forEach(function (q) { if (q.ok) try { q.clearR(pt); } catch (e) {} }); }
    S.pubRoom = false;
    S.tok = (S.tok || 0) + 1; S.room = false;
    (S.players || []).forEach(function (pl) { if (pl.conn instanceof RelayConn) try { pl.conn.close(); } catch (e) {} });
    var p = S.peer; S.peer = null; S.conn = null; G = null; D = null; U = null; X = null; Q = null; L = null; BR = null; NV = null; PK = null; if (ST) clearTimeout(ST.tm); ST = null; if (DW) clearTimeout(DW.tm); DW = null; clearInterval(S.bmT); BM = null; S.bmC = null; S.stAns = null; S.nvP = null; S.nvA = null; S.bqA = null; S.qAnim = null; S.lMove = null; S.lDie = null; S.lDieRest = null; S.view = null; S.players = []; S.names = [];
    S.code = ''; S.sel = null; S.dsel = null; S.uwild = null; S.local = false; S.isHost = false; S.offline = false; S.room = false; S.joined = false;
    clearTimeout(S.botT); S.botT = null; clearTimeout(S.idleT); S.idleT = null; S.idleWho = null; S.lastFx = 0; S.anim = null; clearInterval(S.hbT);
    if (S.relayEnd) { try { S.relayEnd(); } catch (e) {} S.relayEnd = null; }
    (S.relays || []).forEach(function (m) { try { m.close(); } catch (e) {} }); S.relays = [];
    if (p) try { p.destroy(); } catch (e) {}
    if (!S.recon) chatReset(); else chatUI();
    S.pingMs = null; pingUI();
  }
  function fail(m) {
    var code = S.code, wasGuest = !S.isHost && S.joined;
    if (code && !S.isHost && (S.recon || (wasGuest && m === 'A conexão com a sala caiu.'))) {
      var R = S.recon = S.recon || { code: code, n: 0 }; R.n++;
      cleanup(); S.recon = R;
      if (R.n <= 6) {
        S.screen = 'wait'; S.msg = 'A conexão caiu. Voltando para a sala ' + R.code + '… (tentativa ' + R.n + ' de 6)'; render();
        setTimeout(function () { if (S.recon === R) joinRoom(R.code); }, 1200 + R.n * 800);
        return;
      }
      S.recon = null; m = 'Não consegui voltar para a sala ' + R.code + '. Ela pode ter sido fechada.';
    }
    cleanup(); S.screen = 'menu'; S.err = m; render();
  }
  function inRoom() { return !!(S.room || S.local || S.offline); }

  /* ---------- telas ---------- */
  function menuH() {
    var g = GAMES[S.game], dis = S.ready ? '' : ' disabled';
    return '<div class="card"><h2>' + g.icon + ' ' + g.name + '</h2><p class="mut">' + g.desc + '</p>' +
      '<label class="mut">Seu nome</label><input id="nm" maxlength="14" placeholder="Ex.: Ana" value="' + esc(S.name) + '">' +
      '<label class="qtogg"><input type="checkbox" data-a="mkpub"' + (S.mkPub ? ' checked' : '') + '> 🌐 Sala pública <span class="mut">(aparece na lista para qualquer pessoa entrar)</span></label>' +
      '<button data-a="create" class="pri"' + dis + '>Criar sala</button>' +
      '<div class="or">ou entre na sala de um amigo</div>' +
      '<div class="row"><input id="cd" maxlength="5" placeholder="CÓDIGO" style="text-transform:uppercase;letter-spacing:3px" value="' + esc(S.jc) + '">' +
      '<button data-a="join"' + dis + '>Entrar</button></div>' +
      (g.nobot ? '' : '<div class="or">ou</div><button data-a="vsbot">🤖 Jogar contra a máquina</button>') +
      '<button data-a="help">❓ Como jogar</button>' +
      (g.local ? '<button data-a="local">Jogar a dois neste computador</button><button data-a="rank">🏆 Ranking de confrontos</button>' : '') +
      (S.ready ? '' : '<p class="mut">Carregando conexão…</p>') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
      '<div class="row" style="justify-content:space-between"><button data-a="diag" style="padding:5px 10px;font-size:12px">🔧 Testar conexão</button><span class="mut">versão ' + VERSION + '</span></div></div>' +
      '<div class="card"><h3 style="margin:0">🌐 Salas públicas de ' + g.name + '</h3><div class="publist">' + pubListH() + '</div></div>';
  }
  function qGuideBox(editable) {
    var on = S.isHost || S.screen === 'localnames' ? S.qGuide !== false : S.qGuideRoom !== false;
    return '<label class="qtogg"><input type="checkbox" data-a="qguide"' + (on ? ' checked' : '') + (editable ? '' : ' disabled') + '> Mostrar o guia de mira <span class="mut">(linha tracejada da tacada)</span></label>' +
      (editable ? '' : '<span class="mut">Quem criou a sala escolhe.</span>');
  }
  function gcfgH() {
    var c = S.gcfg || {}, ed = S.isHost, mode = c.mode || 'classico', rounds = +c.rounds || (S.game === 'stop' ? 3 : 2);
    var b = function (k, v, label, on) { return '<button data-a="gcfg" data-k="' + k + '" data-v="' + v + '" class="' + (on ? 'pri' : '') + '"' + (ed ? '' : ' disabled') + '>' + label + '</button>'; };
    return '<div class="urules"><b>Opções</b>' + (S.game === 'stop' ? '<div class="mut">Temas</div><div class="row">' + Object.keys(STMODES).map(function (k) { return b('mode', k, STMODES[k], mode === k); }).join('') + '</div>' : '') +
      '<div class="mut">' + (S.game === 'stop' ? 'Rodadas (letras)' : 'Voltas (cada um desenha uma vez por volta)') + '</div><div class="row">' + (S.game === 'stop' ? [3, 5, 7] : [1, 2, 3]).map(function (r) { return b('rounds', r, String(r), rounds === r); }).join('') + '</div>' +
      (ed ? '' : '<span class="mut">Quem criou a sala escolhe.</span>') + '</div>';
  }
  function lobbyH() {
    var n = S.names.length, g = GAMES[S.game], hasBot = S.isHost && S.players.some(function (p) { return p.bot; });
    return '<div class="card">' + (S.offline ? '<h2>' + g.icon + ' ' + g.name + ' contra a máquina</h2>'
      : '<div class="mut" style="text-align:center">Sala de ' + g.name + ' — código</div><div class="big">' + esc(S.code) + '</div><button data-a="copy">Copiar convite</button>' +
        (S.pubRoom && S.isHost ? '<p class="mut" style="text-align:center;margin:0">🌐 Sala pública: aparece na lista do menu para qualquer pessoa entrar.</p>' : '')) +
      (S.game === 'sinuca' ? '<div class="urules">' + qGuideBox(S.isHost) + '</div>' : '') +
      (S.game === 'uno' ? '<div class="urules"><b>Regras da casa</b>' + URULES.map(function (r) {
        return '<label><input type="checkbox" data-a="urule" data-k="' + r[0] + '"' + (S.urules && S.urules[r[0]] ? ' checked' : '') + (S.isHost ? '' : ' disabled') + '> ' + r[1] + '</label>';
      }).join('') + (S.isHost ? '' : '<span class="mut">Quem criou a sala escolhe as regras.</span>') + '</div>' : '') +
      '<h3>Jogadores (' + n + '/' + g.max + ')</h3><ul>' + S.names.map(function (x, i) {
        return '<li>' + esc(x) + (i === 0 ? ' 👑' : '') + (S.isHost && S.players[i] && S.players[i].bot ? ' <button data-a="rmbot" data-i="' + i + '" style="padding:1px 8px;font-size:12px" title="Remover">✕</button>' : '') + '</li>';
      }).join('') + '</ul>' +
      (S.isHost && n < g.max && !g.nobot ? '<button data-a="addbot">🤖 Adicionar máquina</button>' : '') +
      (S.game === 'stop' || S.game === 'desenho' ? gcfgH() : '') +
      (hasBot ? '<div class="mut">Nível da máquina</div><div class="row">' + Object.keys(LEVELS).map(function (k) {
        return '<button data-a="lvl" data-l="' + k + '"' + (S.level === k ? ' class="pri"' : '') + '>' + LEVELS[k] + '</button>';
      }).join('') + '</div>' : '') +
      (S.isHost ? (n >= g.min ? '<button data-a="start" class="pri">Começar partida</button>' : '<p class="mut">' + (S.offline ? 'Adicione pelo menos uma máquina.' : 'Mande o código pros amigos ou adicione máquinas. Precisa de pelo menos ' + g.min + ' jogadores.') + '</p>')
        : '<p class="mut">Aguardando o anfitrião começar…</p>') +
      (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') + (S.offline ? '' : '<p class="mut" style="text-align:right">versão ' + VERSION + '</p>') + '</div>';
  }
  function render() {
    var g = GAMES[S.game];
    root.querySelector('.ttl').textContent = g.name;
    var sb = root.querySelector('.snd'); sb.textContent = MUTE ? '🔇' : '🔊'; sb.title = MUTE ? 'Ativar som' : 'Silenciar';
    root.querySelector('.code').textContent = S.code && S.screen !== 'menu' ? 'Sala ' + S.code : '';
    var vv = S.view, myTurn = !g.solo && S.screen === 'game' && vv && vv.my && !S.local;
    root.querySelector('.yt').style.display = myTurn ? '' : 'none';
    root.querySelector('.lv').style.display = !g.solo && inRoom() ? '' : 'none';
    sideEl.classList.toggle('open', sideOpen);
    root.querySelectorAll('.gi').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === S.game); });
    var sc = mainEl.scrollTop, h;
    if (S.game === 'pintar') { if (!PZ) pnResume(pnMode()); h = pnH(); }
    else if (S.game === 'sudoku') { if (!SK) skLoad(); h = skH(); }
    else if (S.game === 'mina') { if (!MN) mnNew(); h = mnH(); }
    else if (g.solo) { if (!P) solLoad(); h = solH(); }
    else if (S.screen === 'menu') h = menuH();
    else if (S.screen === 'diag') h = diagH();
    else if (S.screen === 'rank') h = rankH();
    else if (S.screen === 'localnames') h = localNamesH();
    else if (S.screen === 'wait') h = '<div class="card"><p>' + esc(S.msg) + '</p></div>';
    else if (S.screen === 'lobby') h = lobbyH();
    else h = S.game === 'domino' ? domH() : S.game === 'damas' ? dmH() : S.game === 'xadrez' ? xH() : S.game === 'sinuca' ? qH() : S.game === 'ludo' ? lH() : S.game === 'barreira' ? bqH() : S.game === 'naval' ? nvH() : S.game === 'poker' ? pkH() : S.game === 'stop' ? stH() : S.game === 'desenho' ? dwH() : S.game === 'bomba' ? bmH() : unoH();
    if (S.screen === 'game' && !g.solo && !g.nobot && !g.rt && !S.local && vv && !vv.over) h += autoBarH(vv);
    if (S.room && !S.local && (S.screen === 'lobby' || S.screen === 'game')) h += roomScoreH(S.isHost ? S.rscore : (vv && vv.rs) || S.lobbyRs, S.isHost ? pnames() : vv ? vv.names : S.names);
    if (S.help) h += helpH();
    mainEl.innerHTML = h;
    chatUI();
    autoSync(vv);
    if (S.game === 'pintar') pnMount();
    if (S.screen === 'game' && S.game === 'desenho') dwMount();
    if (S.screen === 'game' && S.game === 'barreira') bqDraw();
    if (S.screen === 'game' && S.game === 'ludo') lDraw();
    if (S.screen === 'menu' && !g.solo) pubWatchStart(); else pubWatchStop();
    mainEl.scrollTop = sc;
    if (S.game === 'paciencia' && S.hint) solMarkHint();
    if (S.anim) runAnim();
  }

  /* ---------- barra do piloto automático (cada jogador decide) ---------- */
  function autoBarH(v) {
    var on = S.autoPref, h = '<div class="autobar' + (v.afk ? ' act' : '') + '">' +
      '<label class="qtogg"><input type="checkbox" data-a="autotog"' + (on ? ' checked' : '') + '> 🤖 Bot joga por mim se eu ficar 60 s parado</label>' +
      '<span class="autot">' + autoTxt(v) + '</span>';
    if (v.afk) h += '<button data-a="autoresume" class="pri">Retomar controle</button>';
    return h + '</div>';
  }
  function autoTxt(v) {
    if (!v || !S.autoPref) return '<span class="mut">desligado</span>';
    if (v.afk) return '<b class="aon">● Bot ativo jogando por você</b>';
    if (v.my && !v.over && S.autoDeadline) {
      var s = Math.max(0, Math.ceil((S.autoDeadline - Date.now()) / 1000));
      return '⏱ ' + s + ' s' + (s <= 10 ? ' <span class="mut">— mexa para continuar</span>' : '');
    }
    return '<span class="mut">pronto · entra se você ficar 60 s parado</span>';
  }
  /* manda a preferência ao host e acompanha o tempo */
  function autoSync(v) {
    if (!v || S.screen !== 'game' || S.local || GAMES[S.game].solo) return;
    if (v.autoOn !== S.autoPref && S.autoSent !== v) { S.autoSent = v; var pref = S.autoPref; setTimeout(function () { if (S.screen === 'game') send({ t: 'auto', on: pref }); }, 0); }
    if (v !== S.autoView) { S.autoView = v; S.autoDeadline = v.idleLeft != null ? Date.now() + v.idleLeft : null; }
  }
  setInterval(function () {
    var el = mainEl.querySelector('.autot'); if (!el || !S.view) return;
    var t = autoTxt(S.view); if (el.innerHTML !== t) el.innerHTML = t;
  }, 500);
  /* qualquer mexida na janela durante a sua vez conta como atividade */
  function autoAlive() {
    var v = S.view; if (!v || S.screen !== 'game' || !v.my || !S.autoPref || v.afk || S.local) return;
    if (S.autoDeadline) S.autoDeadline = Date.now() + IDLE_MS;
    if (Date.now() - (S.aliveAt || 0) < 4000) return;
    S.aliveAt = Date.now(); send({ t: 'alive' });
  }
  ['pointerdown', 'keydown', 'wheel'].forEach(function (ev) { root.addEventListener(ev, autoAlive, true); });

  /* ---------- eventos ---------- */
  function saveName() { S.name = clean(S.name); store('dominoBR.name', S.name); }
  function doCreate() { saveName(); createRoom(); }
  function doJoin() {
    var c = S.jc.trim().toUpperCase();
    if (c.length !== 5) { S.err = 'O código tem 5 caracteres.'; render(); return; }
    saveName(); joinRoom(c);
  }
  root.addEventListener('input', function (e) {
    if (e.target.id === 'nm') S.name = e.target.value;
    if (e.target.id === 'cd') S.jc = e.target.value.toUpperCase();
    if (e.target.id === 'ln1') S.ln1 = e.target.value;
    if (e.target.id === 'ln2') S.ln2 = e.target.value;
  });
  root.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key !== 'Enter') return;
    if (e.target.id === 'nm') doCreate();
    if (e.target.id === 'cd') doJoin();
  });
  root.addEventListener('dblclick', function (e) {
    var el = e.target.closest && e.target.closest('[data-a="card"]');
    if (el && S.game === 'paciencia') solClick(el, true);
  });
  root.addEventListener('click', function (e) {
    if (Date.now() < NOCLICK) return;
    var el = e.target.closest && e.target.closest('[data-a]'); if (!el) return;
    var a = el.getAttribute('data-a'), v = S.view;
    if (a === 'side') { sideOpen = !sideOpen; store('dominoBR.side', sideOpen ? '1' : '0'); render(); return; }
    ac();
    if (a === 'help') { S.help = true; render(); return; }
    if (a === 'helpx') { S.help = false; render(); return; }
    if (a === 'snd') { MUTE = !MUTE; store('dominoBR.mute', MUTE ? '1' : '0'); render(); if (!MUTE) sfx('ping'); return; }
    if (a === 'min') { MINI = !MINI; place(); return; }
    if (a === 'go') {
      var g = el.getAttribute('data-g');
      if (GAMES[g] && GAMES[g].link) { var wf = window.open(GAMES[g].link + '?v=' + Date.now().toString(36) + (S.name ? '#nome=' + encodeURIComponent(S.name) : ''), '_blank'); if (!wf) toast('O navegador bloqueou a nova aba. Abra: ' + esc(GAMES[g].link), 0, 4000); return; }
      if (g === S.game) return;
      if (inRoom() && !confirm('Sair da sala atual para abrir ' + GAMES[g].name + '?')) return;
      if (inRoom()) cleanup();
      setGame(g); S.screen = 'menu'; S.err = ''; S.ps = null;
      if (g === 'sinuca' && !MINI && GEO.w < 760 && innerWidth > 800) { GEO.w = Math.min(920, innerWidth - 20); GEO.h = Math.max(GEO.h, Math.min(620, innerHeight - 20)); GEO.x = Math.max(0, Math.min(GEO.x, innerWidth - GEO.w)); place(); saveGeo(); }
      render(); return;
    }
    if (a === 'x') {
      if (inRoom() && S.screen === 'game' && !confirm('Fechar e sair da partida?')) return;
      pubWatchStop(); cleanup(); window.removeEventListener('resize', place); window.removeEventListener('keydown', qKeyDown, true); window.removeEventListener('keyup', qKeyUp, true); hostEl.remove(); delete window.__dominoBR; return;
    }
    if (a === 'leave') { if (S.screen !== 'game' || confirm('Sair da sala?')) { cleanup(); S.screen = 'menu'; S.err = ''; render(); } return; }
    if (S.game === 'naval' && nvAction(a, el)) return;
    if (S.game === 'poker' && pkAction(a, el)) return;
    if (S.game === 'stop' && stAction(a, el)) return;
    if (S.game === 'desenho' && dwAction(a, el)) return;
    if (S.game === 'pintar') { pnAct(a, el); return; }
    if (S.game === 'sudoku') { skAct(a, el); return; }
    if (S.game === 'mina') { mnAct(a, el, e); return; }
    if (S.game === 'paciencia') {
      if (a !== 'shint') S.hint = null;
      if (a === 'shint') {
        var hs = solHints();
        if (!hs.length) { S.stuckSeen = -1; S.hint = null; sfx('lose'); render(); return; }
        var cur = S.hint && JSON.stringify(S.hint), idx = 0;
        hs.forEach(function (x, n) { if (cur && JSON.stringify(x) === cur) idx = n + 1; });
        S.hint = hs[idx % hs.length]; S.ps = null; sfx('ping'); render();
      }
      else if (a === 'skeep') { S.stuckSeen = P.moves; render(); }
      else if (a === 'sundo') { if (P.hist.length) { var hst = P.hist, o = JSON.parse(hst.pop()); P = o; P.hist = hst; P.won = false; S.ps = null; S.solS = 'draw'; solCheck(); } }
      else if (a === 'snew') { if (P.won || !P.moves || confirm('Começar um novo jogo?')) { solNew(); sfx('shuffle'); render(); } }
      else if (a === 'sfin') { solFinish(); solCheck(); }
      else solClick(el, false);
      return;
    }
    if (a === 'mkpub') { S.mkPub = el.checked; store('dominoBR.mkpub', S.mkPub ? '1' : '0'); return; }
    if (a === 'pubjoin') { var pc = el.getAttribute('data-c'); if (/^[A-Z0-9]{5}$/.test(pc)) { saveName(); S.jc = pc; joinRoom(pc); } return; }
    if (a === 'diag') runDiag();
    else if (a === 'diagback') { S.dtok = (S.dtok || 0) + 1; S.screen = 'menu'; render(); }
    else if (a === 'create') doCreate();
    else if (a === 'join') doJoin();
    else if (a === 'local') {
      S.ln1 = S.ln1 || clean(S.name); S.screen = 'localnames'; S.err = ''; render();
    }
    else if (a === 'lnback') { S.screen = 'menu'; render(); }
    else if (a === 'localgo') {
      var n1 = clean(S.ln1 || 'Jogador 1'), n2 = clean(S.ln2 || 'Jogador 2');
      if (n1.toLowerCase() === n2.toLowerCase()) n2 = n2 + ' 2';
      store('dominoBR.ln2', n2);
      cleanup(); S.isHost = true; S.local = true;
      S.players = [{ name: n1 }, { name: n2 }];
      if (S.game === 'xadrez') xNew(); else if (S.game === 'sinuca') qNew(); else dmNew();
    }
    else if (a === 'rank') { S.screen = 'rank'; render(); }
    else if (a === 'rankback') { S.screen = 'menu'; render(); }
    else if (a === 'rankclr') {
      if (confirm('Apagar todo o histórico de ' + GAMES[S.game].name + ' neste navegador?')) {
        var all = rankLoad(); Object.keys(all).forEach(function (k) { if (all[k].g === S.game) delete all[k]; }); rankSave(all); render();
      }
    }
    else if (a === 'qmode') { S.qMode = el.value; store('dominoBR.qmode', S.qMode); if (S.qCharge) qChargeEnd(false); render(); }
    else if (a === 'lroll') { if (v && v.my && !v.rolled && !S.lDie && !S.lMove) send({ t: 'roll' }); }
    else if (a === 'qfine') { S.qAng = (S.qAng || 0) + (+el.getAttribute('data-d')) * 0.0035; qSendAim(true); }
    else if (a === 'xoffer') send({ t: 'offer' });
    else if (a === 'xdrawok') send({ t: 'offerans', ok: true });
    else if (a === 'xdrawno') send({ t: 'offerans', ok: false });
    else if (a === 'copy') {
      var txt = 'Bora jogar ' + GAMES[S.game].name + '! Abra o favorito dos jogos e entre na sala com o código: ' + S.code;
      var fb = function () { window.prompt('Copie o convite:', txt); };
      try { navigator.clipboard.writeText(txt).then(function () { el.textContent = 'Convite copiado!'; }, fb); } catch (x) { fb(); }
    }
    else if (a === 'vsbot') {
      cleanup(); saveName(); S.isHost = true; S.offline = true; S.err = '';
      S.players = [{ name: S.name }]; S.players.push({ name: botName(), bot: true });
      broadcastLobby();
    }
    else if (a === 'addbot' && S.isHost && !inGame() && S.players.length < GAMES[S.game].max) { S.players.push({ name: botName(), bot: true }); broadcastLobby(); }
    else if (a === 'rmbot' && S.isHost && !inGame()) {
      var bi = +el.getAttribute('data-i');
      if (S.players[bi] && S.players[bi].bot) { S.players.splice(bi, 1); broadcastLobby(); }
    }
    else if (a === 'lvl') { S.level = el.getAttribute('data-l'); store('dominoBR.level', S.level); render(); }
    else if (a === 'start' && S.isHost && S.players.length >= GAMES[S.game].min) { S.err = ''; startGame(true); }
    else if (a === 'next' && S.isHost) startGame(false);
    /* dominó */
    else if (a === 'draw') send({ t: 'draw' });
    else if (a === 'tile' && v && v.my) {
      var k = +el.getAttribute('data-k'), t = v.hand[k], sd = sidesFor(v.board, t), b = v.board;
      if (!sd.length) return;
      if (sd.length === 1 || b[0][0] === b[b.length - 1][1]) send({ t: 'play', tile: t, side: sd[0] });
      else { S.sel = S.sel === k ? null : k; render(); }
    }
    else if ((a === 'L' || a === 'R') && v && S.sel != null) { var tt = v.hand[S.sel]; S.sel = null; send({ t: 'play', tile: tt, side: a }); }
    /* damas */
    else if (a === 'sq' && v && v.my) {
      var s = +el.getAttribute('data-s'), mv = null;
      if (S.dsel != null) v.moves.forEach(function (m) { if (!mv && m.path[0] === S.dsel && m.path[m.path.length - 1] === s) mv = m; });
      if (mv) { S.dsel = null; send({ t: 'move', path: mv.path }); return; }
      S.dsel = v.moves.some(function (m) { return m.path[0] === s; }) && S.dsel !== s ? s : null;
      render();
    }
    /* xadrez */
    else if (a === 'xq' && v && v.my) {
      var xs = +el.getAttribute('data-s'), xm = v.moves.filter(function (m) { return m.f === S.xsel && m.t === xs; });
      if (xm.length > 1) { S.xpromo = { f: S.xsel, t: xs }; render(); return; }
      if (xm.length) { send({ t: 'move', f: S.xsel, to: xs }); S.xsel = null; S.xmsg = ''; return; }
      var mine = v.moves.some(function (m) { return m.f === xs; });
      if (S.xsel != null && !mine && xs !== S.xsel) {
        var from = S.xsel, pseudo = xPseudo({ b: v.b, cs: {}, ep: null }, v.turn).some(function (m) { return m.f === from && m.t === xs; });
        S.xmsg = !pseudo ? '' : v.b[from][1] === 'K'
          ? 'O rei não pode ir para essa casa: ela está protegida por uma peça adversária e o rei ficaria em xeque.'
          : v.check ? 'Você está em xeque: esse lance não tira o rei do xeque.'
          : 'Essa peça está cravada: movê-la deixaria seu rei em xeque.';
        render();
        var pe = mainEl.querySelector('[data-s="' + from + '"] .xp'); if (pe) shake([pe]); else sfx('nope');
        return;
      }
      S.xmsg = '';
      S.xsel = mine && S.xsel !== xs ? xs : null;
      render();
    }
    else if (a === 'xpr' && S.xpromo) { var pm = S.xpromo; S.xpromo = null; S.xsel = null; send({ t: 'move', f: pm.f, to: pm.t, pr: el.getAttribute('data-p') }); }
    else if (a === 'xcancel') { S.xpromo = null; render(); }
    else if (a === 'resign') { if (confirm('Desistir da partida?')) send({ t: 'resign' }); }
    /* uno */
    else if (a === 'udraw' && v && v.my && (!v.drew || v.pend > 0)) { S.usel = null; send({ t: 'draw' }); }
    else if (a === 'upass') send({ t: 'pass' });
    else if (a === 'uuno') send({ t: 'uno' });
    else if (a === 'ucard' && v && v.my) {
      var id = +el.getAttribute('data-id'), c = null;
      v.hand.forEach(function (x) { if (x.id === id) c = x; });
      if (!c) return;
      if (S.usel && S.usel.length) {
        var f1 = v.hand.filter(function (x) { return x.id === S.usel[0]; })[0];
        if (f1 && c.v === f1.v) {
          var pos = S.usel.indexOf(id);
          if (pos < 0) S.usel.push(id); else if (pos > 0) S.usel.splice(pos, 1); else if (S.usel.length === 1) { S.usel = null; unoPlay([id]); return; }
          render(); return;
        }
        S.usel = null;
      }
      if (!uPlayable(c, v)) return;
      if (v.rules && v.rules.multi && !v.drew && !(v.pend > 0) && /^\d$/.test(c.v) && v.hand.some(function (x) { return x.id !== c.id && x.v === c.v; })) { S.usel = [id]; render(); return; }
      unoPlay([id]);
    }
    else if (a === 'uplaysel' && S.usel && S.usel.length) { var us = S.usel; S.usel = null; unoPlay(us); }
    else if (a === 'uselx') { S.usel = null; render(); }
    else if (a === 'useven' && S.useven) { var sv = S.useven; S.useven = null; send({ t: 'play', ids: sv.ids, color: sv.color, target: +el.getAttribute('data-i') }); }
    else if (a === 'autotog') { S.autoPref = el.checked; store('dominoBR.auto', S.autoPref ? '1' : '0'); S.autoSent = null; render(); }
    else if (a === 'autoresume') { S.aliveAt = Date.now(); send({ t: 'auto', resume: true }); }
    else if (a === 'qguide') {
      if (S.screen === 'localnames' || (S.isHost && !inGame())) { S.qGuide = el.checked; store('dominoBR.qguide', S.qGuide ? '1' : '0'); if (S.screen === 'lobby') broadcastLobby(); else render(); }
      else e.preventDefault();
    }
    else if (a === 'gcfg') { if (S.isHost && !inGame()) { S.gcfg = S.gcfg || {}; S.gcfg[el.getAttribute('data-k')] = el.getAttribute('data-v'); broadcastLobby(); } }
    else if (a === 'urule') {
      if (S.isHost && !inGame()) { S.urules = S.urules || {}; S.urules[el.getAttribute('data-k')] = el.checked; store('dominoBR.urules', JSON.stringify(S.urules)); broadcastLobby(); }
      else { e.preventDefault(); }
    }
    else if (a === 'ucol' && S.uwild != null) { var wid = S.uwild; S.uwild = null; unoPlay(wid, el.getAttribute('data-c')); }
    else if (a === 'ucancel') { S.uwild = null; S.useven = null; S.usel = null; S.dropFrom = null; render(); }
  });

  window.__dominoBR = { v: 3, show: function () { MINI = false; place(); } };
  place();
  sizeVars();
  render();

  if (!window.Peer) {
    var done = false, scr = document.createElement('script');
    var bad = function () {
      if (done) return; done = true;
      S.ready = true; S.err = 'A conexão direta não carregou nesta página; as salas vão usar o servidor de apoio. Se não funcionar, abra uma aba about:blank e clique no favorito de novo.';
      render();
    };
    scr.src = PEERJS;
    scr.onload = function () { if (done) return; if (!window.Peer) return bad(); done = true; S.ready = true; render(); };
    scr.onerror = bad;
    setTimeout(function () { if (!window.Peer) bad(); }, 12000);
    (document.head || document.documentElement).appendChild(scr);
  }
})();
