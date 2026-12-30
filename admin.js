/* Fazendinha — painel do admin */
(function () {
  'use strict';
  /* ---------- configuração ---------- */
  var FB = { apiKey: 'AIzaSyD5D9dBV50PY1OJsDtZmufIVbfOyI1Hf7o', projectId: 'fubascord', appId: 'fubascord-prod-v1' };
  var ALLOWED = ['cef08086120e00b7963e9db57a44da7d0da60636d4a9475dad111ee326f24b8c'];   /* SHA-256 do email em minúsculas (não é segredo: só não deixa o endereço em texto) */
  var PINNED_FP = '317e0502efd1e192';
  /* EMAIL_AUTH: login por email e senha do Firebase, ligado (a senha também tranca as chaves).
     Com false, volta a entrada anônima + senha do painel. */
  var EMAIL_AUTH = true, MINPASS = 10;      /* impressão digital das chaves fixadas no jogo */
  var IDT = 'https://identitytoolkit.googleapis.com/v1/accounts:', FSB = 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/artifacts/' + FB.appId + '/public/data/';
  var SUB = crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  var CAT = {
    item: { galinheiro: 'Galinheiro', chiqueiro: 'Chiqueiro', curral: 'Curral', poco: 'Poço', espantalho: 'Espantalho', moinho: 'Moinho', flores: 'Canteiro de flores', arvore: 'Árvore frutífera', banco: 'Banco', cerca: 'Cerca', lampiao: 'Lampião', caixa: 'Caixa de mel', bengala: '🎄 Bengala doce', cerca_luz: '🎄 Cerca com pisca-pisca', presentes: '🎄 Pilha de presentes', lampiao_natal: '🎄 Lampião natalino', boneco: '🎄 Boneco de neve', arvore_natal: '🎄 Árvore de Natal', treno: '🎄 Trenó do Papai Noel' },
    inv: { maca: 'Maçã', rabanete: 'Rabanete', alface: 'Alface', cenoura: 'Cenoura', milho: 'Milho', tomate: 'Tomate', morango: 'Morango', girassol: 'Girassol', abobora: 'Abóbora', ovo: 'Ovo', trufa: 'Trufa', la: 'Lã', leite: 'Leite', sino: 'Sininho dourado' },
    xmas: { casa_guirlanda: 'Guirlanda na porta', neve_telhado: 'Neve nos telhados', pisca_casa: 'Pisca-pisca na casa', pisca_celeiro: 'Pisca-pisca no celeiro', sininhos: 'Coleiras de sininho', cachecois: 'Cachecóis listrados', gorros: 'Gorros de Papai Noel', nariz: 'Nariz brilhante', neve: 'Neve caindo' }
  };
  var sess = null, pass = null, keys = null, players = [], escrow = Object.create(null), grants = Object.create(null), bans = Object.create(null), bansAt = 0, sel = null;
  var app = document.getElementById('app');
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var k = 0; k < a.length; k++) s += String.fromCharCode(a[k]); return btoa(s); }
  function unb64(s) { var r = atob(s), a = new Uint8Array(r.length); for (var k = 0; k < r.length; k++) a[k] = r.charCodeAt(k); return a; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function rid() { var a = new Uint8Array(9); crypto.getRandomValues(a); return hex(a); }
  function ago(t) { if (!t) return '—'; var m = Math.floor((Date.now() - t) / 60000); if (m < 2) return 'agora'; if (m < 60) return 'há ' + m + ' min'; var h = Math.floor(m / 60); if (h < 48) return 'há ' + h + ' h'; return 'há ' + Math.floor(h / 24) + ' dias'; }
  function prettyCode(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function msg(id, txt, bad) { var el = $(id); if (el) el.innerHTML = '<span class="' + (bad ? 'err' : 'ok') + '">' + txt + '</span>'; }

  /* ---------- dados da nuvem: qualquer jogador escreve neles, então só entra o que tem o formato certo ---------- */
  var ANIMAIS = { galinha: 1, porco: 1, ovelha: 1, vaca: 1, rena: 1 }, FIXOS = { casa: 1, celeiro: 1, casinha: 1 };
  var FLAGS = { lacre: 1, semlacre: 1, valores: 'valores impossíveis', moedas: 'moedas acima da contabilidade', celeiro: 'celeiro acima das colheitas', itens: 'itens sem compra', lotes: 'lotes sem compra', animais: 'animais sem compra', capacidade: 'animais sem vaga', nivel: 'nível ou experiência sem registro (o jogo já baixou o nível)', semconta: 'save sem contabilidade (fazenda muito antiga ou mexida)', relogio: 'relógio da página adiantado ou atrasado (o jogo acertou pela hora da nuvem)' };
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ehObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function obj(v) { return ehObj(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function num(v, min, max, d) { return typeof v === 'number' && isFinite(v) ? Math.max(min, Math.min(max, v)) : d; }
  function inteiro(v, min, max, d) { var n = num(v, min, max, d); return n === null ? n : Math.floor(n); }
  function texto(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function idOk(v) { return typeof v === 'string' && /^[a-z0-9]{4,24}$/.test(v); }
  function diaOk(v) { return typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v); }
  function docId(d) { return String(d && d.name || '').split('/').pop(); }
  function campo(f, k, t) { var v = f && f[k] && f[k][t || 'stringValue']; return typeof v === 'string' ? v : ''; }
  function contas(v, cat) { var out = {}, src = obj(v); Object.keys(src).forEach(function (k) { if (has(cat, k)) out[k] = inteiro(src[k], 0, 1e9, 0); }); return out; }
  function normLivro(L) {
    if (!ehObj(L)) return null; var src = obj(L.src), n = function (v) { return num(v, 0, 1e12, 0); };
    return { acq: contas(L.acq, CAT.item), ani: contas(L.ani, ANIMAIS), xm: contas(L.xm, CAT.xmas), lots: n(L.lots), harv: n(L.harv), sold: n(L.sold), xpTot: n(L.xpTot), xp0: n(L.xp0), since: num(L.since, 0, 1e14, 0), src: { venda: n(src.venda), animal: n(src.animal), outro: n(src.outro) } };
  }
  function normStats(s) {
    if (!ehObj(s)) return null; var n = function (v) { return Math.round(num(v, 0, 1e12, 0)); };
    return { base: n(s.base), earned: n(s.earned), spent: n(s.spent), bonus: n(s.bonus), help: n(s.help), admin: Math.round(num(s.admin, -1e12, 1e12, 0)), since: num(s.since, 0, 1e14, 0), L: normLivro(s.L) };
  }
  function normGrants(v) { return arr(v).filter(function (g) { return ehObj(g) && typeof g.g === 'string' && typeof g.s === 'string'; }).map(function (g) { return { g: g.g, s: g.s }; }); }
  function normBans(v) { var out = Object.create(null); Object.keys(obj(v)).forEach(function (k) { var b = v[k]; if (idOk(k) && ehObj(b)) out[k] = { at: num(b.at, 0, 1e14, 0), motivo: texto(b.motivo, 120), name: texto(b.name, 20) }; }); return out; }
  function lerGrant(g) {
    var o; try { o = JSON.parse(g.g); } catch (e) { return null; }
    if (!ehObj(o)) return null;
    return { at: num(o.at, 0, 1e14, 0), note: texto(o.note, 80), ops: arr(o.ops).filter(ehObj) };
  }

  /* ---------- rede ---------- */
  function jfetch(url, opt) { return fetch(url, opt).then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!r.ok) { var e2 = new Error(j && j.error && (j.error.message || j.error.status) || ('HTTP ' + r.status)); e2.status = r.status; throw e2; } return j; }); }); }
  function idt(op, body) { return jfetch(IDT + op + '?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  function authMsg(e) { var m = String(e && e.message || e);
    if (/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED/.test(m)) return 'O login por email e senha está desligado no Firebase do FubasCord. Para ligar: console do Firebase → Authentication → Sign-in method → Email/Password → Ativar.';
    if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m)) return 'Email ou senha errados. Se é o primeiro acesso, use “Primeiro acesso”.';
    if (/TOO_MANY_ATTEMPTS/.test(m)) return 'Muitas tentativas. Espere alguns minutos.';
    if (/USER_DISABLED/.test(m)) return 'Essa conta foi desativada no Firebase.';
    if (/INVALID_OOB_CODE|EXPIRED_OOB_CODE/.test(m)) return 'Esse link não vale mais. Clique em “Enviar email” e use só o link do email mais novo.';
    if (/WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET/.test(m)) return 'O Firebase achou essa senha fraca. Use uma frase mais longa.';
    if (/Failed to fetch|NetworkError/.test(m)) return 'Sem conexão com o Google. Confira a internet.';
    return 'Erro: ' + esc(m); }
  function anonSession(email) { return idt('signUp', { returnSecureToken: true }).then(function (j) { sess = { email: email, id: j.idToken, rt: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 }; }); }
  function token() {
    if (sess.exp > Date.now() + 60000) return Promise.resolve(sess.id);
    return jfetch('https://securetoken.googleapis.com/v1/token?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(sess.rt) })
      .then(function (j) { sess.id = j.id_token; sess.rt = j.refresh_token; sess.exp = Date.now() + (+j.expires_in || 3600) * 1000; return sess.id; });
  }
  function fs(method, path, body) { return token().then(function (t) { return jfetch(FSB + path, { method: method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: body ? JSON.stringify(body) : undefined }); }); }
  function fsAll(col) { return fs('GET', col + '?pageSize=300').then(function (r) { return (r && r.documents) || []; }, function (e) { if (e.status === 404) return []; throw e; }); }

  /* ---------- tela de entrada ---------- */
  var tab = 'entrar';
  function viewLogin() {
    if (!EMAIL_AUTH) return viewPassLogin();
    app.innerHTML = '<div class="card" style="max-width:460px;margin:30px auto"><div class="tabs">' +
      [['entrar', 'Entrar'], ['primeiro', 'Primeiro acesso'], ['esqueci', 'Esqueci a senha']].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'entrar' ? '<p class="mut">Entre com o email do admin e a senha que você criou pelo link do email.</p><div class="row"><input id="em" type="email" placeholder="seu email" style="flex:1" autocomplete="username"></div><div class="row" style="margin-top:8px"><input id="pw" type="password" placeholder="senha" style="flex:1" autocomplete="current-password"></div><div class="row" style="margin-top:10px"><button class="pri" id="go">Entrar</button></div>'
        : '<h3>1. Receber o email</h3><p class="mut">' + (tab === 'primeiro' ? 'Vamos mandar um email para você criar a senha do painel. Só o email do admin é aceito. A senha precisa ter pelo menos ' + MINPASS + ' caracteres. Se você já usa uma senha no painel, é melhor criar a mesma; se criar outra, o painel vai pedir a antiga uma vez.' : 'Vamos mandar um email com o link para criar uma senha nova. Ela precisa ter pelo menos ' + MINPASS + ' caracteres.') + '</p><div class="row"><input id="em" type="email" placeholder="seu email" style="flex:1"></div><div class="row" style="margin-top:10px"><button class="pri" id="go">Enviar email</button></div><p class="mut">O email vem do Firebase (remetente noreply). Se não aparecer, olhe a caixa de spam.</p>' +
        '<h3>2. Criar a senha</h3><p class="mut">Não abra o link do email: ele mostra “expirado” por engano. Clique nele com o botão direito, escolha “Copiar endereço do link” e cole aqui.</p>' +
        '<div class="row"><textarea id="lk" placeholder="cole aqui o link do email" style="flex:1;height:60px" autocomplete="off" spellcheck="false"></textarea></div><div class="row" style="margin-top:8px"><input id="n1" type="password" placeholder="senha nova" style="flex:1" autocomplete="new-password"></div><div class="row" style="margin-top:8px"><input id="n2" type="password" placeholder="repita a senha nova" style="flex:1" autocomplete="new-password"></div><div class="row" style="margin-top:10px"><button class="pri" id="mkpw">Criar senha</button></div>') +
      '<div class="msg" id="lm"></div></div>';
    [].forEach.call(app.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); viewLogin(); }; });
    $('go').onclick = tab === 'entrar' ? doLogin : doFirst;
    var pw = $('pw'); if (pw) pw.onkeydown = function (e) { if (e.key === 'Enter') doLogin(); };
    var mk = $('mkpw'); if (mk) { mk.onclick = criarSenha; $('n2').onkeydown = function (e) { if (e.key === 'Enter') criarSenha(); }; }
  }
  function emailLiberado(em) { return SUB.digest('SHA-256', enc.encode(em)).then(function (h) { return ALLOWED.indexOf(hex(h)) >= 0; }); }
  function allowedEmail() { var em = $('em').value.trim().toLowerCase(); return emailLiberado(em).then(function (ok) { if (!ok) { msg('lm', 'Esse email não tem acesso ao painel.', true); return null; } return em; }); }
  /* o link colado só serve para tirar o oobCode: nunca é aberto nem mostrado. Aceita o link embrulhado em outro (até 3 níveis). */
  function codigoDoLink(t, nivel) {
    var u; try { u = new URL(String(t || '').replace(/&amp;/g, '&').trim()); } catch (e) { return ''; }
    var q = u.searchParams, c = q.get('oobCode'), modo = q.get('mode'), achado = '', n = nivel || 0;
    if (modo && modo !== 'resetPassword') return '';
    if (c !== null) return /^[A-Za-z0-9_-]{10,500}$/.test(c) ? c : '';
    if (n < 3) q.forEach(function (v) { if (!achado) achado = codigoDoLink(v, n + 1); });
    return achado;
  }
  function criarSenha() {
    var b = $('mkpw'); if (b.disabled) return;
    var c = codigoDoLink($('lk').value), p = $('n1').value;
    if (!c) { msg('lm', 'Cole o endereço do link do email de criar a senha (ele tem “oobCode=” no meio).', true); return; }
    if (p.length < MINPASS) { msg('lm', 'A senha do painel tem pelo menos ' + MINPASS + ' caracteres.', true); return; }
    if ($('n2').value !== p) { msg('lm', 'As duas senhas não são iguais.', true); return; }
    b.disabled = true; msg('lm', '⏳ Criando a senha…');
    idt('resetPassword', { oobCode: c })
      .then(function (j) { return emailLiberado(String(j.email || '').toLowerCase()); })
      .then(function (ok) { if (!ok) throw new Error('SEM_ACESSO'); return idt('resetPassword', { oobCode: c, newPassword: p }); })
      .then(function () { tab = 'entrar'; viewLogin(); msg('lm', '✅ Senha criada! Agora entre com ela.'); },
        function (e) { b.disabled = false; msg('lm', e.message === 'SEM_ACESSO' ? 'Esse email não tem acesso ao painel.' : authMsg(e), true); });
  }
  function doFirst() { allowedEmail().then(function (em) { if (em) primeiroAcesso(em); }); }
  function primeiroAcesso(em) {
    var b = $('go'); b.disabled = true; msg('lm', '⏳ Enviando…');
    var pw0 = rid() + rid() + 'Aa1!';
    (tab === 'primeiro' ? idt('signUp', { email: em, password: pw0, returnSecureToken: true }).catch(function (e) { if (/EMAIL_EXISTS/.test(e.message)) return null; throw e; }) : Promise.resolve())
      .then(function () { return idt('sendOobCode', { requestType: 'PASSWORD_RESET', email: em }); })
      .then(function () { msg('lm', '📧 Pronto! Mandamos um email para ' + esc(em) + '. Não clique no link: copie o endereço dele, cole em “2. Criar a senha”, aqui em cima, e escolha a sua senha.'); },
        function (e) { msg('lm', authMsg(e), true); }).then(function () { b.disabled = false; });
  }
  function doLogin() { allowedEmail().then(function (em) { if (em) entrar(em); }); }
  function entrar(em) {
    var p = $('pw').value; if (p.length < MINPASS) { msg('lm', 'A senha do painel tem pelo menos ' + MINPASS + ' caracteres. Se a sua é menor, crie outra em “Esqueci a senha”.', true); return; }
    var b = $('go'); b.disabled = true; msg('lm', '⏳ Entrando…');
    idt('signInWithPassword', { email: em, password: p, returnSecureToken: true }).then(function (j) {
      if (String(j.email || '').toLowerCase() !== em) throw new Error('email diferente');
      sess = { email: em, id: j.idToken, rt: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 };
      return idt('lookup', { idToken: j.idToken }).then(function (l) {
        var u = l.users && l.users[0]; if (!u || !u.emailVerified) { sess = null; throw new Error('VERIFICAR'); }
        pass = p; return loadKeys();
      });
    }).catch(function (e) { b.disabled = false; msg('lm', e.message === 'VERIFICAR' ? 'Falta confirmar o email. Use “Esqueci a senha”: criar a senha pelo link também confirma o email.' : authMsg(e), true); });
  }


  /* ---------- entrada só com senha do admin (sem email de confirmação) ---------- */
  var tries = 0;
  function viewPassLogin() {
    app.innerHTML = '<div class="card" style="max-width:460px;margin:30px auto"><h2>Entrar</h2><p class="mut">Email do admin e a senha do painel. Na primeira vez, a senha digitada aqui passa a ser a senha do admin.</p>' +
      '<div class="row"><input id="em" type="email" placeholder="seu email" style="flex:1" autocomplete="username"></div><div class="row" style="margin-top:8px"><input id="pw" type="password" placeholder="senha do painel" style="flex:1" autocomplete="current-password"></div>' +
      '<div class="row" style="margin-top:10px"><button class="pri" id="go">Entrar</button></div><div class="msg" id="lm"></div></div>';
    $('go').onclick = passLogin; $('pw').onkeydown = function (e) { if (e.key === 'Enter') passLogin(); };
  }
  function passLogin() { if ($('go').disabled) return; allowedEmail().then(function (em) { if (em && !$('go').disabled) entrarComSenha(em); }); }
  function entrarComSenha(em) {
    var p = $('pw').value, b = $('go');
    if (p.length < MINPASS) { msg('lm', 'A senha do painel tem pelo menos ' + MINPASS + ' caracteres.', true); return; }
    b.disabled = true; msg('lm', '⏳ Entrando…');
    anonSession(em).then(function () { return fs('GET', 'fazendinha_admin/chaves').then(function (d) { return d; }, function (e) { if (e.status === 404) return null; throw e; }); })
      .then(function (d) {
        if (!d) { if (PINNED_FP) return viewSumiu(); pass = p; return viewFirstPass(); }
        var f = d.fields, doc = { salt: f.salt.stringValue, iv: f.iv.stringValue, ct: f.ct.stringValue }, pubs = { sig: JSON.parse(f.sigPub.stringValue), ecdh: JSON.parse(f.ecdhPub.stringValue) };
        if (f.email && f.email.stringValue && f.email.stringValue.toLowerCase() !== em) throw new Error('As chaves são de outro email.');
        return openPriv(doc, p).then(function (bundle) { pass = p; tries = 0; return importKeys(bundle, pubs).then(viewMain); }, function () {
          tries++; var wait = Math.min(30, tries * 3); b.disabled = true; msg('lm', 'Senha errada.' + (tries >= 3 ? ' Espere ' + wait + ' s para tentar de novo.' : '') + (!PINNED_FP ? ' <a href="#" id="redo">Esqueci a senha (criar chaves novas)</a>' : ''), true);
          setTimeout(function () { if ($('go')) $('go').disabled = false; }, tries >= 3 ? wait * 1000 : 0);
          var r = $('redo'); if (r) r.onclick = function (ev) { ev.preventDefault(); if (confirm('Criar chaves novas apaga as antigas. Você vai precisar mandar um selo novo para o Claude, e as cópias de recuperação antigas deixam de abrir até os jogadores entrarem de novo. Continuar?')) { pass = p; viewFirstPass(true); } };
        });
      }).catch(function (e) { b.disabled = false; msg('lm', authMsg(e), true); });
  }
  function viewFirstPass(redo) {
    app.innerHTML = '<div class="card" style="max-width:520px;margin:30px auto"><h2>🔐 ' + (redo ? 'Senha nova do admin' : 'Criar a senha do admin') + '</h2><p>Esta senha tranca as chaves do admin. Sem ela ninguém manda ajustes nem abre códigos de recuperação.</p>' +
      '<p class="warn">Por enquanto não existe “esqueci a senha” por email. Use uma senha forte (frase longa é ótimo) e guarde num lugar seguro.</p>' +
      '<div class="row"><input id="p2" type="password" placeholder="repita a senha" style="flex:1" autocomplete="new-password"><button class="pri" id="mk">Criar senha e chaves</button></div><div class="row" style="margin-top:8px"><button id="back">Voltar</button></div><div class="msg" id="sm"></div></div>';
    $('back').onclick = function () { pass = null; viewLogin(); };
    $('mk').onclick = function () { if ($('p2').value !== pass) { msg('sm', 'As duas senhas não são iguais. Repita a mesma senha que você digitou na tela anterior (ou clique em Sair e recomece).', true); return; } createKeys(); };
  }
  /* ---------- chaves do admin (protegidas pela senha) ---------- */
  function passKey(p, salt) { return SUB.importKey('raw', enc.encode(p), 'PBKDF2', false, ['deriveKey']).then(function (k) { return SUB.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 310000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }); }
  function pubOnly(j) { return { kty: j.kty, crv: j.crv, x: j.x, y: j.y }; }
  function fpOf(sigPub, ecdhPub) { return SUB.digest('SHA-256', enc.encode(JSON.stringify(pubOnly(sigPub)) + JSON.stringify(pubOnly(ecdhPub)))).then(function (h) { return hex(h).slice(0, 16); }); }
  function sealPriv(bundle, p) { var salt = new Uint8Array(16), iv = new Uint8Array(12); crypto.getRandomValues(salt); crypto.getRandomValues(iv);
    return passKey(p, salt).then(function (k) { return SUB.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify(bundle))); }).then(function (ct) { return { salt: b64(salt), iv: b64(iv), ct: b64(ct) }; }); }
  function openPriv(doc, p) { return passKey(p, unb64(doc.salt)).then(function (k) { return SUB.decrypt({ name: 'AES-GCM', iv: unb64(doc.iv) }, k, unb64(doc.ct)); }).then(function (pt) { return JSON.parse(dec.decode(pt)); }); }
  function importKeys(b, pubs) {
    return Promise.all([SUB.importKey('jwk', b.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), SUB.importKey('jwk', b.ecdh, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey'])])
      .then(function (r) { return fpOf(pubs.sig, pubs.ecdh).then(function (fp) { keys = { sign: r[0], ecdh: r[1], pubs: pubs, fp: fp }; }); });
  }
  function loadKeys() {
    return fs('GET', 'fazendinha_admin/chaves').then(function (d) { var f = d.fields, doc = { salt: f.salt.stringValue, iv: f.iv.stringValue, ct: f.ct.stringValue }, pubs = { sig: JSON.parse(f.sigPub.stringValue), ecdh: JSON.parse(f.ecdhPub.stringValue) };
      return openPriv(doc, pass).then(function (b) { return importKeys(b, pubs).then(viewMain); }, function () { viewOldPass(doc, pubs); });
    }, function (e) { if (e.status === 404) return PINNED_FP ? viewSumiu() : viewSetup(); throw e; });
  }
  function viewSumiu() {
    app.innerHTML = '<div class="card" style="max-width:600px;margin:20px auto"><h2>⚠️ As chaves do admin sumiram</h2><p>O documento <code>fazendinha_admin/chaves</code> não está na nuvem, mas o jogo está fixado nas chaves <code>' + esc(PINNED_FP) + '</code>.</p><p class="warn">Não vou criar chaves novas: elas não valeriam no jogo. Recupere o documento no Firebase ou fale com quem cuida do código para fixar chaves novas.</p><button id="back">Voltar</button></div>';
    $('back').onclick = function () { sess = null; pass = null; viewLogin(); };
  }
  function viewSetup() {
    app.innerHTML = '<div class="card" style="max-width:620px;margin:20px auto"><h2>🔐 Criar as chaves do admin</h2><p>É a primeira vez que o painel é aberto. Vou criar as chaves que:</p><ul><li>assinam os ajustes que você mandar (moedas, itens, enfeites), para o jogo saber que vieram mesmo de você;</li><li>abrem a cópia trancada do código de recuperação dos jogadores.</li></ul><p class="mut">As chaves ficam guardadas na nuvem trancadas com a sua senha do painel.</p><button class="pri" id="mk">Criar chaves</button><div class="msg" id="sm"></div></div>';
    $('mk').onclick = createKeys;
  }
  function gerarChaves() {
    return Promise.all([SUB.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), SUB.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey'])]).then(function (r) {
      return Promise.all([SUB.exportKey('jwk', r[0].privateKey), SUB.exportKey('jwk', r[0].publicKey), SUB.exportKey('jwk', r[1].privateKey), SUB.exportKey('jwk', r[1].publicKey)]); })
      .then(function (j) { var bundle = { sig: j[0], ecdh: j[2] }, pubs = { sig: pubOnly(j[1]), ecdh: pubOnly(j[3]) };
        return sealPriv(bundle, pass).then(function (s) { return fs('PATCH', 'fazendinha_admin/chaves', { fields: { at: { integerValue: String(Date.now()) }, salt: { stringValue: s.salt }, iv: { stringValue: s.iv }, ct: { stringValue: s.ct }, sigPub: { stringValue: JSON.stringify(pubs.sig) }, ecdhPub: { stringValue: JSON.stringify(pubs.ecdh) } } }).then(function () { return importKeys(bundle, pubs); }); }); });
  }
  function createKeys() { if (PINNED_FP) return viewSumiu(); var b = $('mk'); b.disabled = true; msg('sm', '⏳ Criando…');
      gerarChaves().then(viewMain, function (e) { b.disabled = false; msg('sm', 'Não deu para criar: ' + esc(e.message), true); });
  }
  function viewTrocarChaves() {
    app.innerHTML = '<div class="card" style="max-width:600px;margin:20px auto"><h2>🔐 Criar chaves novas</h2><ul><li>As fazendas e os saves não mudam.</li><li>A cópia das chaves antigas fica guardada, trancada, caso a senha antiga apareça.</li><li>Ajustes ainda não recebidos e banimentos precisam ser refeitos.</li><li>As cópias de recuperação antigas deixam de abrir até cada jogador entrar de novo.</li><li>Depois é preciso mandar o selo para o Claude, e até lá os ajustes não valem no jogo.</li></ul>' +
      '<p><label><input type="checkbox" id="okc"> Entendi e quero criar chaves novas</label></p><div class="row"><button class="pri" id="mk" disabled>Criar chaves novas</button><button id="back">Voltar</button></div><div class="msg" id="sm"></div></div>';
    $('okc').onchange = function () { $('mk').disabled = !$('okc').checked; };
    $('mk').onclick = function () { trocarChaves(); };
    $('back').onclick = function () { sess = null; pass = null; viewLogin(); };
  }
  function trocarChaves() {
    var b = $('mk'), c = $('okc'), v = $('back'); if (b.disabled) return; b.disabled = c.disabled = v.disabled = true; msg('sm', '⏳ Criando…');   /* trava tudo: sair no meio zeraria a senha */
    fs('GET', 'fazendinha_admin/chaves').then(function (d) {   /* primeiro guarda as antigas; sem a cópia, não sobrescreve nada */
      return fpOf(JSON.parse(d.fields.sigPub.stringValue), JSON.parse(d.fields.ecdhPub.stringValue)).then(function (fp) {
        var copia = {}; ['at', 'salt', 'iv', 'ct', 'sigPub', 'ecdhPub'].forEach(function (k) { if (has(d.fields, k)) copia[k] = d.fields[k]; });
        return fs('PATCH', 'fazendinha_admin/chaves_' + fp + '?currentDocument.exists=false', { fields: copia }).catch(function (e) { if (/ALREADY_EXISTS|already exists/i.test(e.message)) return; throw e; });
      });
    }).then(gerarChaves).then(viewMain).catch(function (e) { c.disabled = v.disabled = false; b.disabled = !c.checked; msg('sm', e.status === 403 ? 'O Firebase não deixou gravar as chaves. As regras do admin ainda não foram publicadas.' : 'Não deu para criar: ' + esc(e.message), true); });
  }
  function viewOldPass(doc, pubs) {
    app.innerHTML = '<div class="card" style="max-width:560px;margin:20px auto"><h2>🔑 Senha antiga</h2><p>Sua senha mudou depois que as chaves foram criadas. Digite a senha antiga uma vez para eu trancar as chaves com a senha nova.</p><div class="row"><input id="op" type="password" placeholder="senha antiga" style="flex:1"><button class="pri" id="og">Continuar</button></div><div class="row" style="margin-top:8px"><button id="lost" class="mut" style="background:none;box-shadow:none;padding:0;text-decoration:underline">Perdi a senha antiga</button></div><div class="msg" id="om"></div></div>';
    $('lost').onclick = function () { viewTrocarChaves(); };
    $('og').onclick = function () { var btn = $('og'); btn.disabled = true; msg('om', '⏳ Abrindo…');
      openPriv(doc, $('op').value).then(function (b) {
        return sealPriv(b, pass).then(function (s) { return fs('PATCH', 'fazendinha_admin/chaves?updateMask.fieldPaths=salt&updateMask.fieldPaths=iv&updateMask.fieldPaths=ct', { fields: { salt: { stringValue: s.salt }, iv: { stringValue: s.iv }, ct: { stringValue: s.ct } } }); })
          .then(function () { return true; }, function () { return false; })
          .then(function (saved) { return importKeys(b, pubs).then(function () { viewMain(); if (!saved) app.insertAdjacentHTML('afterbegin', '<p class="warn">⚠️ A senha nova ainda não foi gravada nas chaves. Na próxima entrada o painel vai pedir a senha antiga de novo.</p>'); }); })
          .catch(function (e) { btn.disabled = false; msg('om', 'Não deu para entrar: ' + esc(e.message), true); });
      }, function () { btn.disabled = false; msg('om', 'Essa senha também não abre as chaves.', true); }); };
  }
  function selo() { return 'FZADMIN1:' + btoa(JSON.stringify({ sig: keys.pubs.sig, ecdh: keys.pubs.ecdh, fp: keys.fp })); }

  /* ---------- tela principal ---------- */
  function viewMain() {
    var pinned = PINNED_FP && PINNED_FP === keys.fp, wrong = PINNED_FP && PINNED_FP !== keys.fp;
    app.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><div>Logado como <b>' + esc(sess.email) + '</b> · chaves <code>' + keys.fp + '</code></div><div class="row"><button id="rf">🔄 Atualizar</button><button id="out">Sair</button></div></div>' +
      (pinned ? '' :
        '<div class="warn" style="margin-top:10px">' + (wrong ? '⚠️ As chaves desta conta ainda não estão fixadas no jogo. Mande este selo para o Claude fixar. Até lá, os ajustes, os banimentos e a recuperação de contas não funcionam.' : '<b>Falta um passo:</b> mande este selo para o Claude fixar no jogo. Sem ele, os ajustes e a recuperação de contas ainda não funcionam nos jogos.') +
        '<textarea readonly id="sl" style="margin-top:6px">' + selo() + '</textarea><div class="row" style="margin-top:6px"><button id="slc">📋 Copiar selo</button></div></div>') +
      '</div><div class="grid"><div class="card"><h2>👥 Jogadores <span class="mut" id="cnt"></span></h2><input id="q" placeholder="Buscar por nome ou código" style="width:100%;margin-bottom:8px"><div class="list" id="pls"><p class="mut">⏳ Carregando…</p></div></div><div class="card" id="det"><p class="mut">Escolha um jogador na lista.</p></div></div>';
    $('out').onclick = function () { sess = null; pass = null; keys = null; viewLogin(); };
    $('rf').onclick = loadPlayers;
    if ($('slc')) $('slc').onclick = function () { navigator.clipboard.writeText(selo()).then(function () { $('slc').textContent = '✔ Copiado'; }); };
    $('q').oninput = drawList;
    loadPlayers();
  }
  function parseFarm(d) {
    try {
      var id = docId(d), data = JSON.parse(JSON.parse(d.fields.msg.stringValue).data);
      if (!idOk(id) || !ehObj(data)) return null;
      var farm = obj(data.farm), fl = {};
      Object.keys(obj(data.fl)).forEach(function (k) { if (has(FLAGS, k) && data.fl[k]) fl[k] = num(data.fl[k], 0, 1e14, 1); });
      var objs = arr(farm.objs).slice(0, 420).filter(function (o) { return ehObj(o) && typeof o.t === 'string' && (has(CAT.item, o.t) || has(FIXOS, o.t)); }).map(function (o) { return { t: o.t, fixed: o.fixed ? 1 : 0, ini: o.ini ? 1 : 0 }; });
      var anims = arr(farm.animals).slice(0, 500).filter(function (a) { return ehObj(a) && typeof a.t === 'string' && has(ANIMAIS, a.t); }).map(function (a) { return { t: a.t }; });
      var lotes = arr(farm.lots).slice(0, 25).filter(Boolean).length;
      return { id: id, name: texto(data.name, 20), at: num(data.at, 0, 1e14, 0), lvl: inteiro(data.lvl, 1, 999, null), coins: inteiro(data.coins, 0, 1e9, null), xp: inteiro(data.xp, 0, 1e9, 0),
        inv: contas(data.inv, CAT.inv), objs: objs, anims: anims, lotsN: lotes, cps: arr(data.cps).filter(diaOk).slice(-7), st: normStats(data.st), fl: fl, born: num(data.born, 0, 1e14, 0),
        bag: contas(data.bag, CAT.item), xo: contas(data.xo, CAT.xmas), lots: lotes, animals: anims.length, ut: Date.parse(d.updateTime || '') || 0 };
    } catch (e) { return null; }
  }
  function loadPlayers() {
    Promise.all([fsAll('fazendinha'), fsAll('fazendinha_escrow'), fsAll('fazendinha_grants'), loadBans()]).then(function (r) {
      players = r[0].map(parseFarm).filter(Boolean).sort(function (a, b) { return b.at - a.at; });
      escrow = Object.create(null); r[1].forEach(function (d) { var f = d.fields || {}, id = docId(d); if (!idOk(id)) return; escrow[id] = { name: texto(campo(f, 'name'), 20), at: num(+campo(f, 'at', 'integerValue'), 0, 1e14, 0), fp: campo(f, 'fp'), epk: campo(f, 'epk'), iv: campo(f, 'iv'), ct: campo(f, 'ct') };
        if (!players.some(function (p) { return p.id === id; })) players.push({ id: id, name: escrow[id].name || '(sem nome)', at: escrow[id].at, hidden: true, bag: {}, xo: {} }); });
      grants = Object.create(null); r[2].forEach(function (d) { var id = docId(d); if (!idOk(id)) return; try { grants[id] = normGrants(JSON.parse(d.fields.list.stringValue)); } catch (e) {} });
      /* confere a assinatura de cada ajuste: os que não foram assinados por este painel aparecem como falsos */
      return SUB.importKey('jwk', keys.pubs.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']).then(function (vk) {
        var all = []; Object.keys(grants).forEach(function (id) { grants[id].forEach(function (g) { all.push(new Promise(function (res) { res(unb64(g.s)); }).then(function (s) { return SUB.verify({ name: 'ECDSA', hash: 'SHA-256' }, vk, s, enc.encode(g.g)); }).then(function (ok) { g.ok = ok; }, function () { g.ok = false; })); }); });
        return Promise.all(all);
      }).then(function () { drawList(); if (sel) drawDetail(); }).catch(function (e) { $('pls').innerHTML = '<p class="err">Não consegui montar a lista: ' + esc(e.message) + '</p>'; });
    }, function (e) { $('pls').innerHTML = '<p class="err">Não consegui ler a lista: ' + esc(e.message) + '</p>'; });
  }
  function drawList() {
    var q = ($('q').value || '').toLowerCase(), list = players.filter(function (p) { return !q || String(p.name).toLowerCase().indexOf(q) >= 0 || p.id.indexOf(q) >= 0; });
    $('cnt').textContent = '(' + players.length + ')';
    $('pls').innerHTML = list.length ? list.map(function (p) { return '<div class="pl' + (sel === p.id ? ' sel' : '') + '" data-id="' + esc(p.id) + '"><b>' + esc(p.name) + '</b>' + (p.hidden ? ' <span class="mut">(fora da lista)</span>' : '') + '<br><span class="mut">' + (p.lvl ? 'Nível ' + esc(p.lvl) + ' · ' + esc(p.coins) + ' 🪙 · ' : '') + ago(p.at) + (escrow[p.id] ? ' · 🔑' : '') + (audit(p).alerts.length ? ' · <b class="err">⚠️ auditoria</b>' : '') + (bans[p.id] ? ' · <b class="err">🚫 banida</b>' : '') + '</span></div>'; }).join('') : '<p class="mut">Ninguém encontrado.</p>';
    [].forEach.call($('pls').querySelectorAll('.pl'), function (el) { el.onclick = function () { sel = el.getAttribute('data-id'); drawList(); drawDetail(); }; });
  }
  /* auditoria: confere se as moedas batem com a contabilidade do próprio jogo */
  var MAXDIA = 15000;
  function audit(p) {
    var st = p.st, fl = p.fl || {}, alerts = [], info = [];
    if (fl.lacre) alerts.push('O save foi alterado fora do jogo em ' + new Date(fl.lacre).toLocaleString('pt-BR') + ' (o jogo já desfez as moedas a mais)');
    if (fl.semlacre) info.push('Carregou um backup antigo, sem lacre, em ' + new Date(fl.semlacre).toLocaleString('pt-BR'));
    var outras = Object.keys(fl).filter(function (k) { return k !== 'lacre' && k !== 'semlacre'; });
    if (outras.length) alerts.push('O jogo encontrou: ' + outras.map(function (k) { return FLAGS[k]; }).join(', '));
    if (p.ut && p.at > p.ut + 10 * 60000) alerts.push('A fazenda disse que era ' + new Date(p.at).toLocaleString('pt-BR') + ', mas a nuvem gravou em ' + new Date(p.ut).toLocaleString('pt-BR') + ': o relógio da página foi adiantado');
    if (!st || p.coins == null) return { alerts: alerts, info: info.concat(['Ainda sem contabilidade: a fazenda não foi atualizada depois do lacre.']), st: null };
    var exp = st.base + st.earned + st.bonus + st.admin + (st.help || 0) - st.spent, diff = p.coins - exp, days = Math.max(1, (Date.now() - (st.since || p.born || Date.now())) / 864e5), rate = st.earned / days;
    if (diff > 5) alerts.push('Tem ' + diff + ' moedas a mais do que a contabilidade explica');
    if (diff < -5) info.push('Tem ' + (-diff) + ' moedas a menos do que a contabilidade (pode ser atraso da atualização)');
    if (rate > MAXDIA) alerts.push('Ganho médio de ' + Math.round(rate) + ' moedas por dia, acima do possível jogando (' + MAXDIA + ')');
    if (st.base > 3000) info.push('A contabilidade começou com ' + st.base + ' moedas que já estavam na fazenda antes do lacre');
    var L = st.L, ok = [];
    if (L) {
      var src = L.src || {}, srcSum = (src.venda || 0) + (src.animal || 0) + (src.outro || 0), ld = Math.max(1, (Date.now() - (L.since || Date.now())) / 864e5), cum = function (l) { var s = 0; for (var i = 1; i < l; i++) s += 40 + (i - 1) * 70; return s; };
      if (Math.abs((st.earned || 0) - srcSum) > 5) alerts.push('O “ganho jogando” (' + st.earned + ') não bate com as vendas registradas (' + srcSum + '): o dinheiro esperado foi mexido'); else ok.push('Dinheiro esperado bate com as vendas');
      /* 260 = sininho, o item mais caro */ if ((src.venda || 0) > (L.sold || 0) * 260 + 5) alerts.push('Vendeu ' + (L.sold || 0) + ' itens mas recebeu ' + src.venda + ' moedas: preço impossível'); else ok.push('Preço das vendas normal');
      var needXp = cum(p.lvl || 1) + (p.xp || 0); if (needXp > (L.xpTot || 0) + 2) alerts.push('Nível ' + p.lvl + ' precisa de ' + needXp + ' de experiência, mas só ' + Math.round(L.xpTot || 0) + ' foram registrados'); else ok.push('Nível e experiência batem');
      var xpRate = ((L.xpTot || 0) - (L.xp0 || 0)) / ld; if (xpRate > 5000) alerts.push('Experiência de ' + Math.round(xpRate) + ' por dia, acima do possível');
      var hold = {}; Object.keys(p.bag || {}).forEach(function (k) { hold[k] = (hold[k] || 0) + p.bag[k]; }); (p.objs || []).forEach(function (o) { if (!o.fixed && !o.ini && CAT.item[o.t]) hold[o.t] = (hold[o.t] || 0) + 1; });
      var extra = Object.keys(hold).filter(function (k) { return hold[k] > ((L.acq || {})[k] || 0); });
      if (extra.length) alerts.push('Itens que não foram comprados: ' + extra.map(function (k) { return (CAT.item[k] || k) + ' (+' + (hold[k] - ((L.acq || {})[k] || 0)) + ')'; }).join(', ')); else ok.push('Itens e construções batem com as compras');
      if ((p.lotsN || 4) - 4 > (L.lots || 0)) alerts.push('Tem ' + ((p.lotsN || 4) - 4 - (L.lots || 0)) + ' lote(s) de terra que não foram comprados'); else ok.push('Lotes batem com as compras');
      var ac = {}; (p.anims || []).forEach(function (a) { ac[a.t] = (ac[a.t] || 0) + 1; }); var ax = Object.keys(ac).filter(function (k) { return ac[k] > ((L.ani || {})[k] || 0); });
      if (ax.length) alerts.push('Animais que não foram comprados: ' + ax.map(function (k) { return k + ' (+' + (ac[k] - ((L.ani || {})[k] || 0)) + ')'; }).join(', ')); else ok.push('Animais batem com as compras');
      var xm = Object.keys(p.xo || {}).filter(function (k) { return !(L.xm || {})[k]; }); if (xm.length) alerts.push('Enfeites especiais sem compra: ' + xm.map(function (k) { return CAT.xmas[k] || k; }).join(', ')); else ok.push('Enfeites especiais batem');
      var invN = 0; Object.keys(p.inv || {}).forEach(function (k) { invN += p.inv[k]; }); if (invN > (L.harv || 0) - (L.sold || 0) + 2) alerts.push('Celeiro com ' + invN + ' itens, mas só ' + Math.max(0, (L.harv || 0) - (L.sold || 0)) + ' foram colhidos e não vendidos'); else ok.push('Celeiro bate com as colheitas');
      var bd = Math.max(1, (Date.now() - (st.since || Date.now())) / 864e5); if ((st.bonus || 0) / bd > 150) alerts.push('Bônus diário de ' + Math.round(st.bonus / bd) + ' por dia, acima do máximo');
      if ((st.help || 0) / bd > 65) alerts.push('Prêmio por ajudar amigos de ' + Math.round(st.help / bd) + ' por dia, acima do limite');
    } else info.push('O registro de itens, nível e celeiro começa quando o jogador abrir a versão 2026.12.29.12 ou mais nova.');
    return { alerts: alerts, info: info, ok: ok, st: st, exp: exp, diff: diff, days: days, rate: rate };
  }
  function opts(cat) { return Object.keys(CAT[cat]).map(function (k) { return '<option value="' + k + '">' + esc(CAT[cat][k]) + '</option>'; }).join(''); }
  function drawDetail() {
    var p = players.filter(function (x) { return x.id === sel; })[0], el = $('det'); if (!p) { el.innerHTML = '<p class="mut">Escolha um jogador na lista.</p>'; return; }
    var bagK = Object.keys(p.bag || {}).filter(function (k) { return p.bag[k] > 0; }), pend = grants[p.id] || [];
    el.innerHTML = '<h2>' + esc(p.name) + '</h2><p class="mut">Código do jogador: <code>' + esc(p.id) + '</code> · atualizado ' + ago(p.at) + (p.lvl ? ' · nível ' + esc(p.lvl) + ' · ' + esc(p.lots) + ' lotes · ' + esc(p.animals) + ' animais' : '') + '</p>' +
      '<p class="mut">Os ajustes chegam quando o jogador abrir ou voltar para o jogo. Os números aqui são os da última vez que a fazenda dele foi atualizada.</p>' +
      '<h3>🪙 Moedas: ' + (p.coins != null ? esc(p.coins) : '—') + '</h3><div class="row"><input id="cn" type="number" min="0" step="1" value="100" style="width:130px"><button id="cAdd">Dar</button><button id="cSub">Tirar</button><button id="cSet">Definir em</button></div>' +
      '<h3>🎒 Inventário (guardados)</h3><div class="chips">' + (bagK.length ? bagK.map(function (k) { return '<span>' + esc(CAT.item[k] || k) + ' × ' + esc(p.bag[k]) + '</span>'; }).join('') : '<span class="mut">vazio</span>') + '</div>' +
      '<div class="row" style="margin-top:6px"><select id="it">' + opts('item') + '</select><input id="itn" type="number" min="1" value="1" style="width:80px"><button id="iAdd">Dar</button><button id="iSub">Tirar</button></div>' +
      '<h3>🏚️ Celeiro (colheitas e produtos)</h3><div class="row"><select id="iv">' + opts('inv') + '</select><input id="ivn" type="number" min="1" value="5" style="width:80px"><button id="vAdd">Dar</button><button id="vSub">Tirar</button></div>' +
      '<h3>🎄 Enfeites especiais</h3><div class="chips">' + Object.keys(CAT.xmas).map(function (k) { var own = p.xo && p.xo[k]; return '<span>' + (own ? '✅ ' : '⬜ ') + esc(CAT.xmas[k]) + ' <button data-x="' + k + '" data-on="' + (own ? 0 : 1) + '" style="padding:2px 8px;font-size:12px">' + (own ? 'Tirar' : 'Dar') + '</button></span>'; }).join('') + '</div>' +
      '<h3>⭐ Nível e nome</h3><div class="row"><input id="lv" type="number" min="1" max="99" value="' + esc(p.lvl || 1) + '" style="width:80px"><button id="lvGo">Definir nível</button><input id="nm" maxlength="20" placeholder="novo nome" style="width:170px"><button id="nmGo">Trocar nome</button></div>' +
      '<h3>💬 Recado (vai junto com o próximo ajuste)</h3><input id="note" maxlength="80" placeholder="Ex.: Presente de Natal!" style="width:100%">' +
      '<div class="msg" id="dm"></div>' +
      auditHtml(p) + '<div id="fotosAud" class="mut">' + (escrow[p.id] && (p.cps || []).length ? '⏳ Conferindo as fotos do começo do dia (hora da nuvem)…' : 'Sem foto do dia ou sem cópia do código: a conferência pela hora da nuvem não pode ser feita.') + '</div>' +
      cpHtml(p) +
      '<h3>🔄 Recomeçar do zero</h3><p class="mut">A fazenda volta a ser como a de um jogador novo, quando ele abrir o jogo. O nome e o código continuam.</p><button class="bad" id="zer">Recomeçar do zero</button>' +
      '<h3>🔑 Recuperar conta</h3>'  + (escrow[p.id] ? '<p class="mut">Use quando o jogador perder o navegador ou o código. Mostra o código de recuperação dele; ele digita no 💾 do jogo em “Abrir uma fazenda que já tenho”.</p><button id="rec">Mostrar código de recuperação</button> <span id="recOut"></span>' : '<p class="mut">Ainda não há cópia trancada do código deste jogador. Ela é criada quando ele abre o jogo depois que o selo do admin estiver fixado.</p>') +
      '<h3>📋 Ajustes enviados (' + pend.length + ')</h3>' + (pend.length ? '<table>' + pend.slice().reverse().slice(0, 15).map(function (g) { var o = lerGrant(g); if (!o) return '<tr style="background:#ffe0dc"><td>—</td><td><b class="err">ajuste ilegível</b></td></tr>'; return '<tr' + (g.ok === false ? ' style="background:#ffe0dc"' : '') + '><td>' + esc(new Date(o.at).toLocaleString('pt-BR')) + '</td><td>' + (g.ok === false ? '<b class="err">❌ falso, ignorado pelo jogo:</b> ' : '') + esc(o.ops.map(descOp).join(', ')) + (o.note ? ' · “' + esc(o.note) + '”' : '') + '</td></tr>'; }).join('') + '</table><div class="row" style="margin-top:6px"><button class="bad" id="clr">Apagar histórico</button><span class="mut">Apagar não desfaz o que o jogador já recebeu.</span></div>' : '<p class="mut">Nenhum.</p>') +
      (p.hidden ? '' : '<h3>Lista de amigos</h3><button class="bad" id="hide">Tirar da lista de amigos</button>') +
      '<h3>🚫 Banir</h3>' + (bans[p.id] ? '<p class="warn">Banida em ' + esc(new Date(bans[p.id].at).toLocaleString('pt-BR')) + (bans[p.id].motivo ? ' · motivo: ' + esc(bans[p.id].motivo) : '') + '</p><button id="unban">Desbanir</button>' : '<p class="mut">Bloqueia a fazenda: o jogador vê uma tela de bloqueio, não consegue jogar e some da lista de amigos.</p><button class="bad" id="ban">🚫 Banir conta</button>');
    if (escrow[p.id] && (p.cps || []).length) conferirFotos(p);
    var n = function (id) { return Math.max(0, Math.floor(+$(id).value || 0)); };
    $('cAdd').onclick = function () { send(p, [{ t: 'coins', n: n('cn') }]); };
    $('cSub').onclick = function () { send(p, [{ t: 'coins', n: -n('cn') }]); };
    $('cSet').onclick = function () { send(p, [{ t: 'setcoins', n: n('cn') }]); };
    $('iAdd').onclick = function () { send(p, [{ t: 'item', k: $('it').value, n: Math.max(1, n('itn')) }]); };
    $('iSub').onclick = function () { send(p, [{ t: 'item', k: $('it').value, n: -Math.max(1, n('itn')) }]); };
    $('vAdd').onclick = function () { send(p, [{ t: 'inv', k: $('iv').value, n: Math.max(1, n('ivn')) }]); };
    $('vSub').onclick = function () { send(p, [{ t: 'inv', k: $('iv').value, n: -Math.max(1, n('ivn')) }]); };
    [].forEach.call(el.querySelectorAll('[data-x]'), function (b) { b.onclick = function () { send(p, [{ t: 'xmas', k: b.getAttribute('data-x'), on: b.getAttribute('data-on') === '1' }]); }; });
    $('lvGo').onclick = function () { send(p, [{ t: 'lvl', n: Math.min(99, Math.max(1, n('lv'))) }]); };
    $('nmGo').onclick = function () { var v = $('nm').value.trim(); if (v) send(p, [{ t: 'name', v: v }]); };
    if ($('rec')) $('rec').onclick = function () { recover(p); };
    [].forEach.call(el.querySelectorAll('[data-cpv]'), function (b) { b.onclick = function () { viewCp(p, b.getAttribute('data-cpv'), b); }; });
    [].forEach.call(el.querySelectorAll('[data-cpr]'), function (b) { b.onclick = function () { var d = b.getAttribute('data-cpr'), dd = d.split('-'); if (!confirm('Voltar a fazenda de ' + p.name + ' para o começo do dia ' + dd[2] + '/' + dd[1] + '? Tudo o que ele fez depois disso (compras, colheitas, moedas) será desfeito.')) return; send(p, [{ t: 'restore', day: d }], true); }; });
    $('zer').onclick = function () { if (!confirm('Recomeçar do zero a fazenda de ' + p.name + '? Ele perde moedas, nível, lotes, itens, animais e plantas. Dá para desfazer pelo ⏪ Voltar no tempo enquanto a foto do dia existir.')) return; send(p, [{ t: 'reset' }], true); };
    if ($('fix')) $('fix').onclick = function () { send(p, [{ t: 'setcoins', n: Math.max(0, audit(p).exp) }]); };
    if ($('clf')) $('clf').onclick = function () { send(p, [{ t: 'clearflags' }]); };
    if ($('clr')) $('clr').onclick = function () { if (!confirm('Apagar o histórico de ajustes deste jogador?')) return; fs('DELETE', 'fazendinha_grants/' + p.id).then(function () { delete grants[p.id]; drawDetail(); }); };
    if ($('ban')) $('ban').onclick = function () { var m = prompt('Motivo do banimento (o jogador vê esse texto):', 'Moedas alteradas'); if (m === null) return; var nb = Object.assign(Object.create(null), bans); nb[p.id] = { at: Date.now(), motivo: String(m).slice(0, 120), name: p.name }; saveBans(nb).then(function () { return fs('DELETE', 'fazendinha/' + p.id).catch(function () {}); }).then(function () { msg('dm', '🚫 ' + esc(p.name) + ' foi banido. Ele vê o bloqueio quando abrir o jogo.'); loadPlayers(); }, function (e) { msg('dm', 'Não deu para banir: ' + esc(e.message), true); }); };
    if ($('unban')) $('unban').onclick = function () { if (!confirm('Desbanir ' + p.name + '?')) return; var nb = Object.assign(Object.create(null), bans); delete nb[p.id]; saveBans(nb).then(function () { msg('dm', '✔ ' + esc(p.name) + ' foi desbanido.'); loadPlayers(); }, function (e) { msg('dm', 'Não deu: ' + esc(e.message), true); }); };
    if ($('hide')) $('hide').onclick = function () { if (!confirm('Tirar ' + p.name + ' da lista de amigos? A fazenda dele não é apagada; ela volta para a lista quando ele jogar de novo.')) return; fs('DELETE', 'fazendinha/' + p.id).then(loadPlayers); };
  }
  function auditHtml(p) {
    var a = audit(p), st = a.st, h = '<h3>🔎 Auditoria</h3>';
    if (a.alerts.length) h += '<div class="warn">' + a.alerts.map(function (t) { return '⚠️ ' + esc(t); }).join('<br>') + '</div>'; else if (st) h += '<p class="ok">✔ Tudo certo: as moedas batem com o que foi ganho jogando.</p>';
    if (a.info.length) h += '<p class="mut">' + a.info.map(esc).join('<br>') + '</p>';
    if (a.ok && a.ok.length) h += '<p class="mut">' + a.ok.map(function (t) { return '✔ ' + esc(t); }).join(' · ') + '</p>';
    if (st) h += '<table><tr><td>Saldo quando a contabilidade começou</td><td>' + esc(st.base) + '</td></tr><tr><td>Ganho jogando (vendas)</td><td>+' + esc(st.earned) + '</td></tr><tr><td>Bônus diários</td><td>+' + esc(st.bonus) + '</td></tr><tr><td>Ajudando amigos</td><td>+' + esc(st.help || 0) + '</td></tr><tr><td>Vindo do admin (compras e presentes)</td><td>' + (st.admin >= 0 ? '+' : '') + esc(st.admin) + '</td></tr><tr><td>Gasto no jogo</td><td>−' + esc(st.spent) + '</td></tr><tr><td><b>Esperado</b></td><td><b>' + esc(a.exp) + '</b></td></tr><tr><td><b>Atual</b></td><td><b>' + esc(p.coins) + '</b></td></tr><tr><td>Ganho médio por dia (' + a.days.toFixed(1) + ' dias)</td><td>' + Math.round(a.rate) + '</td></tr></table>' +
      '<div class="row" style="margin-top:6px">' + (a.diff > 5 ? '<button class="bad" id="fix">Corrigir moedas para ' + esc(Math.max(0, a.exp)) + '</button>' : '') + (a.alerts.length || (p.fl && Object.keys(p.fl).length) ? '<button id="clf">Limpar alertas</button>' : '') + '</div>';
    return h;
  }
  /* ---------- fotos do começo do dia (voltar no tempo) ---------- */
  function cpHtml(p) {
    var list = (p.cps || []).slice().sort().reverse(), h = '<h3>⏪ Voltar no tempo</h3>';
    if (!list.length) return h + '<p class="mut">Ainda não há fotos do começo do dia desta fazenda. Elas são criadas quando o jogador abre o jogo (uma por dia, últimos 7 dias).</p>';
    h += '<p class="mut">Volta a fazenda inteira para como ela estava no começo do dia escolhido. Desfaz compras, colheitas e moedas depois disso. O jogador recebe quando abrir o jogo.</p><table>';
    list.forEach(function (d) { var dd = d.split('-'); h += '<tr><td>Começo de ' + dd[2] + '/' + dd[1] + '/' + dd[0] + '</td><td id="cpi_' + d + '" class="mut">' + (escrow[p.id] ? '<button data-cpv="' + d + '" style="padding:3px 8px;font-size:12px">Ver</button>' : '') + '</td><td><button class="bad" data-cpr="' + d + '" style="padding:3px 10px;font-size:12px">Voltar para este dia</button></td></tr>'; });
    return h + '</table>';
  }
  function codeOf(p) { var e = escrow[p.id]; if (!e || e.fp !== keys.fp) return Promise.reject(new Error('sem cópia do código'));
    return SUB.importKey('jwk', JSON.parse(e.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []).then(function (pub) { return SUB.deriveKey({ name: 'ECDH', public: pub }, keys.ecdh, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (k) { return SUB.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, k, unb64(e.ct)); }).then(function (pt) { return dec.decode(pt); }); }
  /* abre as fotos do dia: o conteúdo é do jogador, mas a hora em que cada uma foi gravada (updateTime) é da nuvem */
  function chaveDe(p) {
    return codeOf(p).then(function (code) {
      return Promise.all([SUB.digest('SHA-256', enc.encode('fazendinha:' + code)), SUB.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) { return SUB.deriveKey({ name: 'PBKDF2', salt: enc.encode('fazendinha.v1'), iterations: 120000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })]);
    }).then(function (r) { return { hash: hex(r[0]).slice(0, 40), key: r[1] }; });
  }
  function diaDe(t) { return new Date(t - 3 * 3600000).toISOString().slice(0, 10); }
  function conferirFotos(p) {
    var alvo = p.id, dias = (p.cps || []).slice().sort();
    chaveDe(p).then(function (k) {
      return Promise.all(dias.map(function (day) {
        return fs('GET', 'fazendinha_saves/' + k.hash + '_' + day.replace(/-/g, '')).then(function (d) {
          var f = d.fields; return SUB.decrypt({ name: 'AES-GCM', iv: unb64(f.iv.stringValue) }, k.key, unb64(f.data.stringValue)).then(function (pt) {
            var j = obj(JSON.parse(dec.decode(pt))), st = normStats(j.stats); return { day: day, ut: Date.parse(d.updateTime || '') || 0, st: st, born: num(j.born, 0, 1e14, 0), lvl: inteiro(j.lvl, 1, 999, 1) };
          });
        }, function () { return null; });
      }));
    }).then(function (fotos) {
      if (sel !== alvo || !$('fotosAud')) return;
      fotos = fotos.filter(Boolean).sort(function (a, b) { return a.ut - b.ut; });
      var al = [], br = function (d) { var x = d.split('-'); return x[2] + '/' + x[1]; }, fixo = function (o) { return [o.born, o.st && o.st.since, o.st && o.st.L && o.st.L.since].map(function (v) { return Math.round((v || 0) / 1000); }).join('|'); };
      fotos.forEach(function (f) { if (f.ut && diaDe(f.ut) !== f.day && diaDe(f.ut - 5 * 60000) !== f.day) al.push('A foto de ' + br(f.day) + ' foi gravada pela nuvem em ' + new Date(f.ut).toLocaleString('pt-BR') + ': relógio da página mexido ou foto reescrita'); });
      var seq = fotos.concat(p.st ? [{ day: 'agora', ut: p.ut || Date.now(), st: p.st, born: p.born }] : []);
      for (var i = 1; i < seq.length; i++) {
        var a = seq[i - 1], b = seq[i]; if (!a.st || !b.st) continue;
        if (fixo(a) !== fixo(b)) al.push('A data de início da fazenda ou da contabilidade mudou entre ' + (a.day === 'agora' ? 'agora' : br(a.day)) + ' e ' + (b.day === 'agora' ? 'agora' : br(b.day)) + ': o dinheiro esperado foi forjado (a não ser que tenha sido um 🔄 recomeço do zero)');
        var dias2 = Math.max(1, (b.ut - a.ut) / 864e5), ganho = (b.st.earned || 0) - (a.st.earned || 0), xp = ((b.st.L || {}).xpTot || 0) - ((a.st.L || {}).xpTot || 0);
        if (ganho > MAXDIA * dias2) al.push('Ganhou ' + ganho + ' moedas jogando entre ' + br(a.day) + ' e ' + (b.day === 'agora' ? 'agora' : br(b.day)) + ' (pela hora da nuvem), acima do possível (' + Math.round(MAXDIA * dias2) + ')');
        if (xp > 5000 * dias2) al.push('Ganhou ' + Math.round(xp) + ' de experiência entre ' + br(a.day) + ' e ' + (b.day === 'agora' ? 'agora' : br(b.day)) + ', acima do possível');
      }
      $('fotosAud').innerHTML = al.length ? '<div class="warn">' + al.map(function (t) { return '⚠️ ' + esc(t); }).join('<br>') + '</div>' : '✔ Fotos do dia conferidas pela hora da nuvem: ' + fotos.length + ' foto(s), sem salto de moedas nem data mexida.';
    }).catch(function (e) { if (sel === alvo && $('fotosAud')) $('fotosAud').innerHTML = '<span class="err">Não consegui conferir as fotos do dia (' + esc(e.message) + ')</span>'; });
  }
  function viewCp(p, day, btn) {
    btn.disabled = true; btn.textContent = '⏳';
    codeOf(p).then(function (code) {
      return Promise.all([SUB.digest('SHA-256', enc.encode('fazendinha:' + code)), SUB.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) { return SUB.deriveKey({ name: 'PBKDF2', salt: enc.encode('fazendinha.v1'), iterations: 120000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })]);
    }).then(function (r) { return fs('GET', 'fazendinha_saves/' + hex(r[0]).slice(0, 40) + '_' + day.replace(/-/g, '')).then(function (d) { var f = d.fields; return SUB.decrypt({ name: 'AES-GCM', iv: unb64(f.iv.stringValue) }, r[1], unb64(f.data.stringValue)); }); })
      .then(function (pt) { var j = obj(JSON.parse(dec.decode(pt))), b = contas(j.bag, CAT.item), bag = Object.keys(b).reduce(function (s, k) { return s + b[k]; }, 0); $('cpi_' + day).innerHTML = '🪙 ' + esc(inteiro(j.coins, 0, 1e9, 0)) + ' · nível ' + esc(inteiro(j.lvl, 1, 999, 1)) + ' · ' + arr(j.lots).filter(Boolean).length + ' lotes · ' + arr(j.animals).length + ' animais · ' + arr(j.objs).length + ' objetos · 🎒 ' + esc(bag); },
        function (e) { $('cpi_' + day).innerHTML = '<span class="err">não consegui abrir (' + esc(e.message) + ')</span>'; });
  }
  /* lista de banidos: assinada com a chave do admin (o jogo só aceita a lista assinada) */
  function loadBans() {
    return fs('GET', 'fazendinha_admin/banidos').then(function (d) { var data = d.fields.data.stringValue, sig = d.fields.sig.stringValue;
      return SUB.importKey('jwk', keys.pubs.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']).then(function (k) { return SUB.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, unb64(sig), enc.encode(data)); })
        .then(function (ok) { var jb = ok ? obj(JSON.parse(data)) : {}; bans = normBans(jb.ids); bansAt = num(jb.at, 0, 1e14, 0); }); }, function (e) { bans = Object.create(null); if (e.status !== 404) throw e; });
  }
  function saveBans(nb) { var at = Math.max(Date.now(), bansAt + 1), data = JSON.stringify({ ids: nb, at: at });   /* o jogo recusa lista mais velha que a última vista */
    return SUB.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.sign, enc.encode(data)).then(function (s) { return fs('PATCH', 'fazendinha_admin/banidos', { fields: { data: { stringValue: data }, sig: { stringValue: b64(s) } } }); }).then(function () { bans = nb; bansAt = at; }); }
  function descOp(o) {
    var n = num(o.n, -1e12, 1e12, 0), nome = function (cat) { return has(cat, o.k) ? cat[o.k] : String(o.k); };
    if (o.t === 'clearflags') return 'limpar alertas';
    if (o.t === 'reset') return 'recomeçar do zero';
    if (o.t === 'restore') { if (!diaOk(o.day)) return 'voltar no tempo (dia ilegível)'; var dd = o.day.split('-'); return '⏪ voltar para o começo de ' + dd[2] + '/' + dd[1]; }
    if (o.t === 'coins') return (n >= 0 ? '+' : '') + n + ' moedas'; if (o.t === 'setcoins') return 'moedas = ' + n;
    if (o.t === 'item') return (n >= 0 ? '+' : '') + n + ' ' + nome(CAT.item); if (o.t === 'inv') return (n >= 0 ? '+' : '') + n + ' ' + nome(CAT.inv);
    if (o.t === 'xmas') return (o.on ? 'dar ' : 'tirar ') + nome(CAT.xmas); if (o.t === 'lvl') return 'nível ' + n; if (o.t === 'name') return 'nome “' + texto(o.v, 20) + '”';
    return String(o.t).slice(0, 20);
  }
  /* ajuste assinado: o jogo confere a assinatura com a chave fixada e aplica uma única vez */
  function send(p, ops, asked) {
    var note = ($('note').value || '').trim().slice(0, 80), g = JSON.stringify({ id: rid(), to: p.id, at: Date.now(), by: 'admin', ops: ops, note: note || undefined });
    if (!asked && !confirm('Mandar para ' + p.name + ': ' + ops.map(descOp).join(', ') + (note ? ' · “' + note + '”' : '') + '?')) return;
    msg('dm', '⏳ Enviando…');
    SUB.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.sign, enc.encode(g)).then(function (s) {
      return fs('GET', 'fazendinha_grants/' + p.id).then(function (d) { try { return normGrants(JSON.parse(d.fields.list.stringValue)); } catch (e) { return []; } }, function () { return []; })
        .then(function (list) { list.push({ g: g, s: b64(s) }); if (list.length > 60) list = list.slice(-60); return fs('PATCH', 'fazendinha_grants/' + p.id, { fields: { list: { stringValue: JSON.stringify(list) } } }).then(function () { grants[p.id] = list; }); });
    }).then(function () { $('note').value = ''; drawDetail(); msg('dm', '✔ Enviado: ' + esc(ops.map(descOp).join(', ')) + '. ' + esc(p.name) + ' recebe quando abrir o jogo.'); },
      function (e) { msg('dm', 'Não deu para enviar: ' + esc(e.message), true); });
  }
  function recover(p) {
    var e = escrow[p.id]; if (!e) return;
    if (e.fp !== keys.fp) return pedirSenhaAntiga(p, e);
    abrirCopia(e, keys.ecdh).then(function (code) { mostrarCodigo(p, code); }, function () { $('recOut').innerHTML = '<span class="err">Não consegui abrir a cópia.</span>'; });
  }
  function abrirCopia(e, priv) {
    return new Promise(function (res) { res(JSON.parse(e.epk)); }).then(function (j) { return SUB.importKey('jwk', j, { name: 'ECDH', namedCurve: 'P-256' }, false, []); })
      .then(function (pub) { return SUB.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (k) { return SUB.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, k, unb64(e.ct)); }).then(function (pt) { return dec.decode(pt); });
  }
  function mostrarCodigo(p, code) {
    if (!keys || sel !== p.id) return;   /* trocou de jogador ou saiu no meio */
    var c = prettyCode(code); $('recOut').innerHTML = '<span class="code">' + esc(c) + '</span> <button id="rc">📋 Copiar</button>'; $('rc').onclick = function () { navigator.clipboard.writeText(c); };
  }
  /* cópia trancada com chaves antigas: abre com a senha antiga, só para ler. Não troca keys/pass/sess nem grava nada */
  var errosAntiga = 0, antigaAte = 0;
  function pedirSenhaAntiga(p, e) {
    $('recOut').innerHTML = '<p class="mut">Este código foi trancado com as chaves antigas. Digite a senha antiga do painel.</p><div class="row"><input id="ap" type="password" placeholder="senha antiga" style="flex:1" autocomplete="off"><button id="ag">Abrir com a senha antiga</button></div><div class="msg" id="am"></div>';
    $('ag').onclick = function () { abrirComSenhaAntiga(p, e); };
    $('ap').onkeydown = function (ev) { if (ev.key === 'Enter') abrirComSenhaAntiga(p, e); };
  }
  function abrirComSenhaAntiga(p, e) {
    var b = $('ag'); if (b.disabled) return;
    var senha = $('ap').value; $('ap').value = '';
    var falta = Math.ceil((antigaAte - Date.now()) / 1000);
    if (falta > 0) { msg('am', 'Espere ' + falta + ' s para tentar de novo.', true); return; }
    if (!senha) { msg('am', 'Digite a senha antiga.', true); return; }
    var fp = e.fp; if (!/^[0-9a-f]{16}$/.test(fp)) { msg('am', 'O selo desta cópia é inválido.', true); return; }
    var falha = function (txt) { var x = new Error(txt); x.txt = txt; return x; };
    var naoConfere = function () { throw falha('O documento das chaves antigas não confere com o selo desta cópia.'); };
    b.disabled = true; msg('am', '⏳ Abrindo…');
    fs('GET', 'fazendinha_admin/chaves_' + fp).then(function (d) {
      var f = d.fields, doc = { salt: f.salt.stringValue, iv: f.iv.stringValue, ct: f.ct.stringValue }, sig = JSON.parse(f.sigPub.stringValue), ecdh = JSON.parse(f.ecdhPub.stringValue);
      return fpOf(sig, ecdh).then(function (selo) {
        if (selo !== fp) naoConfere();
        var aberta = openPriv(doc, senha); senha = '';
        return aberta.then(null, function (x) {
          if (x.name !== 'OperationError') throw x;
          errosAntiga++; var wait = errosAntiga >= 3 ? Math.min(30, errosAntiga * 3) : 0; antigaAte = Date.now() + wait * 1000;
          var y = falha('Senha antiga errada.' + (wait ? ' Espere ' + wait + ' s para tentar de novo.' : '')); y.wait = wait; throw y;
        }).then(function (bundle) {
          var j = bundle.ecdh; if (j.x !== ecdh.x || j.y !== ecdh.y) naoConfere();
          errosAntiga = 0;
          return SUB.importKey('jwk', j, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
        }).then(function (priv) { return abrirCopia(e, priv).catch(function () { throw falha('Não consegui abrir a cópia.'); }); });
      });
    }, function (x) {
      throw falha(x.status === 404 ? 'A cópia das chaves antigas não foi encontrada na nuvem.' : x.status === 403 || x.status === 401 ? 'Sem permissão para ler as chaves antigas. Saia e entre de novo com o email do admin.' : x.status ? 'Não consegui ler as chaves antigas: ' + esc(x.message) : 'Falha de rede. Confira a internet e tente de novo.');
    }).then(function (code) { senha = ''; if ($('ag') === b) mostrarCodigo(p, code); }, function (x) {
      senha = '';
      if (x.wait) setTimeout(function () { b.disabled = false; }, x.wait * 1000); else b.disabled = false;
      if (sel === p.id && $('ag') === b) msg('am', x.txt || 'O documento das chaves antigas está danificado.', true);
    });
  }
  viewLogin();
})();
