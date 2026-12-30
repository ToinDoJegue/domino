/* Fazendinha — painel do admin (ligado ao servidor do jogo)
   O Firebase aqui só serve para o login, as chaves trancadas e a cópia de segurança. */
(function () {
  'use strict';
  /* ---------- configuração ---------- */
  var FB = { apiKey: 'AIzaSyD5D9dBV50PY1OJsDtZmufIVbfOyI1Hf7o', projectId: 'fubascord', appId: 'fubascord-prod-v1' };
  var ALLOWED = ['cef08086120e00b7963e9db57a44da7d0da60636d4a9475dad111ee326f24b8c'];   /* SHA-256 do email em minúsculas (não é segredo: só não deixa o endereço em texto) */
  var PINNED_FP = '317e0502efd1e192';
  /* EMAIL_AUTH: login por email e senha do Firebase, ligado (a senha também tranca as chaves).
     Com false, volta a entrada anônima + senha do painel. */
  var EMAIL_AUTH = true, MINPASS = 10;      /* impressão digital das chaves fixadas no jogo */
  var API = 'https://fazendinha-jogo.duckdns.org/v1/admin/';
  var IDT = 'https://identitytoolkit.googleapis.com/v1/accounts:', FSB = 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/artifacts/' + FB.appId + '/public/data/';
  var SUB = crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  var CAT = {
    item: { galinheiro: 'Galinheiro', chiqueiro: 'Chiqueiro', curral: 'Curral', poco: 'Poço', espantalho: 'Espantalho', moinho: 'Moinho', flores: 'Canteiro de flores', arvore: 'Árvore frutífera', banco: 'Banco', cerca: 'Cerca', lampiao: 'Lampião', caixa: 'Caixa de mel', bengala: '🎄 Bengala doce', cerca_luz: '🎄 Cerca com pisca-pisca', presentes: '🎄 Pilha de presentes', lampiao_natal: '🎄 Lampião natalino', boneco: '🎄 Boneco de neve', arvore_natal: '🎄 Árvore de Natal', treno: '🎄 Trenó do Papai Noel' },
    inv: { maca: 'Maçã', rabanete: 'Rabanete', alface: 'Alface', cenoura: 'Cenoura', milho: 'Milho', tomate: 'Tomate', morango: 'Morango', girassol: 'Girassol', abobora: 'Abóbora', ovo: 'Ovo', trufa: 'Trufa', la: 'Lã', leite: 'Leite', sino: 'Sininho dourado' },
    xmas: { casa_guirlanda: 'Guirlanda na porta', neve_telhado: 'Neve nos telhados', pisca_casa: 'Pisca-pisca na casa', pisca_celeiro: 'Pisca-pisca no celeiro', sininhos: 'Coleiras de sininho', cachecois: 'Cachecóis listrados', gorros: 'Gorros de Papai Noel', nariz: 'Nariz brilhante', neve: 'Neve caindo' }
  };
  var sess = null, pass = null, keys = null, sel = null;
  var app = document.getElementById('app');
  function $(id) { return document.getElementById(id); }
  /* nome, motivo e tudo o que vem do jogador é hostil: esc() no HTML, limpo() em confirm() */
  function mostrar(s) { return s == null ? '' : typeof s === 'object' ? JSON.stringify(s).slice(0, 200) : String(s).slice(0, 4000); }
  function limpo(s) { return mostrar(s).replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, '').slice(0, 40); }
  function dataHora(t) { var d = new Date(t); return isNaN(d.getTime()) ? '—' : d.toLocaleString('pt-BR'); }
  function esc(s) { return mostrar(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var k = 0; k < a.length; k++) s += String.fromCharCode(a[k]); return btoa(s); }
  function unb64(s) { var r = atob(s), a = new Uint8Array(r.length); for (var k = 0; k < r.length; k++) a[k] = r.charCodeAt(k); return a; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function rid() { var a = new Uint8Array(9); crypto.getRandomValues(a); return hex(a); }
  function ago(t) { if (!t) return '—'; var m = Math.floor((agoraServ() - t) / 60000); if (m < 2) return 'agora'; if (m < 60) return 'há ' + m + ' min'; var h = Math.floor(m / 60); if (h < 48) return 'há ' + h + ' h'; return 'há ' + Math.floor(h / 24) + ' dias'; }
  function prettyCode(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function msg(id, txt, bad) { var el = $(id); if (el) el.innerHTML = '<span class="' + (bad ? 'err' : 'ok') + '">' + txt + '</span>'; }

  /* ---------- dados ---------- */
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ehObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function obj(v) { return ehObj(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function docId(d) { return String(d && d.name || '').split('/').pop(); }
  function campo(f, k, t) { var v = f && f[k] && f[k][t || 'stringValue']; return typeof v === 'string' ? v : ''; }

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
  /* a cópia do Firebase se abre com deriveBits, e a chave guardada só lista deriveKey */
  function semOps(j) { var c = Object.assign({}, j); delete c.key_ops; return c; }
  function importKeys(b, pubs) {
    return Promise.all([SUB.importKey('jwk', b.sig, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), SUB.importKey('jwk', semOps(b.ecdh), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey', 'deriveBits'])])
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

  /* ---------- servidor do jogo: toda ordem vai assinada; a chave privada nunca sai daqui ---------- */
  var ERROS = {
    recusado: 'O servidor não aceitou a assinatura. Confira se as chaves deste painel são as que o servidor conhece.',
    expirado: 'A ordem passou do prazo. Acerte o relógio do computador e tente de novo.',
    ja_aplicado: 'Essa ordem já tinha sido aplicada. Atualize antes de repetir.',
    nome_usado: 'Esse nome já é de outra fazenda. Nada foi mudado: escolha outro.',
    sem_nome: 'Essa fazenda ainda não tem nome. Dê um nome a ela ou peça para o jogador escolher.',
    devagar: 'Pedidos demais em pouco tempo. Espere um minuto.',
    cedo: 'Já houve uma cópia há menos de 10 minutos. Espere um pouco.',
    sem_copia: 'O backup não está configurado neste servidor.',
    nao_achei: 'Essa fazenda não existe no servidor.',
    sem_foto: 'Não há foto desse dia.',
    importar: 'Essa fazenda ainda não foi trazida pelo jogador: não aceita ajustes.',
    analise: 'Essa fazenda está em análise: decida a análise antes de ajustar.',
    nao_esta_em_analise: 'Essa fazenda já não está em análise.',
    ajuste_recusado: 'O servidor não conseguiu aplicar esse ajuste.',
    lista_antiga: 'A lista de banidos mudou. Atualize e tente de novo.',
    formato: 'O servidor não entendeu o pedido.',
    interno: 'O servidor teve um erro interno. Nada foi mudado.',
    rede: 'Sem resposta do servidor. Atualize antes de repetir: a ordem pode ter chegado.'
  };
  var desvio = 0;   /* hora do servidor menos a do computador */
  function agoraServ() { return Date.now() + desvio; }
  function falhaDoServidor(codigo) { var e = new Error(has(ERROS, codigo) ? ERROS[codigo] : 'O servidor recusou o pedido (' + String(codigo).slice(0, 40) + ').'); e.erro = codigo; return e; }
  function pedir(rota, dados, repetida) {
    var texto = JSON.stringify(Object.assign({ id: rid(), at: agoraServ() }, dados));
    return SUB.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.sign, enc.encode(texto)).then(function (s) {
      var corpo = rota === 'banidos' ? { data: texto, sig: b64(s) } : { g: texto, s: b64(s) };
      return fetch(API + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), cache: 'no-store' })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .catch(function () { throw falhaDoServidor('rede'); })
        .then(function (r) {
          if (r.ok) return r.j;
          /* relógio errado: a recusa traz a hora do servidor; a ordem é refeita uma vez com ela */
          if (r.j.erro === 'expirado' && typeof r.j.agora === 'number' && !repetida) { desvio = r.j.agora - Date.now(); return pedir(rota, dados, true); }
          throw falhaDoServidor(r.j.erro);
        });
    });
  }

  /* ---------- um pedido que muda alguma coisa por vez (clique duplo não manda duas ordens) ---------- */
  var ocupado = false;
  function aoClicar(el, fn) { if (el) el.onclick = function (ev) { if (ocupado || (ev && ev.detail > 1)) return; fn(el); }; }
  function mandar(onde, fazer) {
    ocupado = true; msg(onde, '⏳ Enviando…');
    var fim = function () { ocupado = false; };
    return fazer().then(fim, function (e) { fim(); msg(onde, esc(e.message), true); });
  }

  /* ---------- tela principal ---------- */
  var dados = null, det = null, analises = null, modo = 'lista';
  function viewMain() {
    var pinned = PINNED_FP && PINNED_FP === keys.fp, wrong = PINNED_FP && PINNED_FP !== keys.fp;
    dados = det = analises = null; sel = null; modo = 'lista'; ocupado = false;
    app.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><div>Logado como <b>' + esc(sess.email) + '</b> · chaves <code>' + esc(keys.fp) + '</code></div><div class="row"><button id="rf">🔄 Atualizar</button><button id="out">Sair</button></div></div>' +
      (pinned ? '' :
        '<div class="warn" style="margin-top:10px">' + (wrong ? '⚠️ As chaves desta conta ainda não estão fixadas no jogo. Mande este selo para o Claude fixar. Até lá, os ajustes, os banimentos e a recuperação de contas não funcionam.' : '<b>Falta um passo:</b> mande este selo para o Claude fixar no jogo. Sem ele, os ajustes e a recuperação de contas ainda não funcionam nos jogos.') +
        '<textarea readonly id="sl" style="margin-top:6px">' + esc(selo()) + '</textarea><div class="row" style="margin-top:6px"><button id="slc">📋 Copiar selo</button></div></div>') +
      '<div class="msg" id="tm"></div></div>' +
      '<div id="topo"></div><div class="card" id="bk"><p class="mut">⏳ Carregando…</p></div>' +
      '<div class="grid" id="principal"><div class="card"><h2>👥 Fazendas <span class="mut" id="cnt"></span></h2><input id="q" placeholder="Buscar por nome ou código" style="width:100%;margin-bottom:8px"><div class="list" id="pls"><p class="mut">⏳ Carregando…</p></div></div><div class="card" id="det"><p class="mut">Escolha uma fazenda na lista.</p></div></div>' +
      '<div id="tela"></div>';
    $('out').onclick = function () { sess = null; pass = null; keys = null; dados = det = analises = null; sel = null; viewLogin(); };
    $('rf').onclick = function () { atualizar(); };
    if ($('slc')) $('slc').onclick = function () { navigator.clipboard.writeText(selo()).then(function () { $('slc').textContent = '✔ Copiado'; }); };
    $('q').oninput = drawList;
    atualizar();
  }
  function carregarLista() {
    return pedir('lista', { q: 'lista' }).then(function (r) { dados = r; desvio = r.agora - Date.now(); msg('tm', ''); drawTopo(); drawBackup(); drawList(); });
  }
  function carregarFazenda() {
    var id = sel; if (!id) return Promise.resolve();
    return pedir('fazenda', { q: 'fazenda', to: id }).then(function (r) { if (sel === id) { det = r; drawDetail(); } });
  }
  function carregarAnalise() { return pedir('analise', { q: 'analise' }).then(function (r) { analises = r; drawAnalise(); }); }
  function atualizar() {
    return carregarLista().then(function () { return modo === 'analise' ? carregarAnalise() : carregarFazenda(); })
      .catch(function (e) { msg('tm', 'Não consegui ler do servidor. ' + esc(e.message), true); });
  }
  function ver(novo) {
    modo = novo; $('principal').style.display = novo === 'lista' ? '' : 'none'; $('tela').innerHTML = novo === 'analise' ? '<div class="card"><p class="mut">⏳ Carregando…</p></div>' : '';
    drawTopo(); atualizar();
  }
  function drawTopo() {
    var n = dados ? dados.analise : 0;
    $('topo').innerHTML = modo === 'analise' ? '<p><button id="voltar">← Voltar para as fazendas</button></p>' : n > 0 ? '<p><button class="pri" id="an">🔎 Para analisar (' + esc(n) + ')</button></p>' : '';
    if ($('an')) $('an').onclick = function () { ver('analise'); };
    if ($('voltar')) $('voltar').onclick = function () { ver('lista'); };
  }

  /* ---------- 💾 backup ---------- */
  var VELHA = 36 * 3600000;
  function quandoMs(v) { var t = typeof v === 'number' ? v : Date.parse(v); return isFinite(t) && t > 0 ? t : 0; }
  function linhaCopia(nome, c) {
    var t = quandoMs(c.ultima), ruim = c.ok === false || !t || agoraServ() - t > VELHA;
    return '<tr' + (ruim ? ' class="alerta"' : '') + '><td><b>' + nome + '</b></td><td>' + (t ? esc(dataHora(t)) + ' (' + ago(t) + ')' : 'nunca foi feita') + '</td><td>' +
      (c.ok === false ? '✖ falhou' + (c.erro ? ': ' + esc(c.erro) : '') : !t ? '⚠️ sem cópia' : ruim ? '⚠️ passou de 36 h' : '✔ deu certo') + '</td><td class="mut">' +
      (c.quantas != null ? esc(c.quantas) + ' guardada(s)' : '') + (c.partes ? ' · ' + esc(c.partes) + ' de 20 partes' : '') + (c.aviso ? ' <b class="err">⚠️ perto do limite: avise o Claude</b>' : '') + (c.reduzida ? ' · sem o histórico de ações' : '') + (c.bytes ? ' · ' + Math.ceil(c.bytes / 1024) + ' KB' : '') + '</td></tr>';
  }
  function drawBackup() {
    var c = dados && dados.copias;
    $('bk').innerHTML = '<h2>💾 Backup</h2>' + (!c ? '<p class="warn alerta">⚠️ O backup não está configurado neste servidor.</p>' :
      '<table>' + linhaCopia('Na VM', obj(c.vm)) + (obj(c.firebase).ligado ? linhaCopia('No Firebase', c.firebase) : '<tr class="alerta"><td><b>No Firebase</b></td><td colspan="3">⚠️ desligado: falta a credencial do backup no servidor</td></tr>') + '</table>') +
      '<div class="row" style="margin-top:8px">' + (c ? '<button id="bkGo">Copiar agora</button>' : '') + '<button id="bkDl">Baixar cópia do Firebase</button></div><div class="msg" id="bm"></div>';
    aoClicar($('bkGo'), function () {
      mandar('bm', function () { return pedir('copiar', { q: 'copiar' }).then(function (estado) { dados.copias = estado; drawBackup(); msg('bm', 'Pedido feito. O resultado está na tabela acima.'); }); });
    });
    aoClicar($('bkDl'), baixarCopia);
  }
  /* cópia trancada: junta as partes, abre com a chave do admin aqui no navegador e entrega o .db */
  function listarPartes(pagina, soma) {
    return fs('GET', 'fazendinha_backup?pageSize=300&mask.fieldPaths=parte&mask.fieldPaths=partes' + (pagina ? '&pageToken=' + encodeURIComponent(pagina) : '')).then(function (r) {
      soma = soma.concat((r && r.documents) || []);
      return r && r.nextPageToken ? listarPartes(r.nextPageToken, soma) : soma;
    }, function (e) { if (e.status === 404) return soma; throw e; });
  }
  function numeroDoCampo(f, k) { return +(f && f[k] && f[k].integerValue); }
  function ultimaCompleta(docs) {
    var grupos = Object.create(null);
    docs.forEach(function (d) {
      var m = /^(\d{12})_(\d{1,2})$/.exec(docId(d)); if (!m) return;
      (grupos[m[1]] = grupos[m[1]] || []).push({ doc: docId(d), parte: numeroDoCampo(d.fields, 'parte'), partes: numeroDoCampo(d.fields, 'partes') });
    });
    var ids = Object.keys(grupos).sort().reverse();
    for (var i = 0; i < ids.length; i++) {
      var g = grupos[ids[i]].sort(function (a, b) { return a.parte - b.parte; }), n = g[0].partes;
      if (n >= 1 && n <= 20 && g.length === n && g.every(function (p, k) { return p.partes === n && p.parte === k + 1; })) return { id: ids[i], partes: g };
    }
    return null;
  }
  /* o formato é o de trancar() em copia.js do servidor */
  function digital(pub) { return SUB.digest('SHA-256', enc.encode(JSON.stringify(pubOnly(pub)))).then(function (h) { return hex(h).slice(0, 16); }); }
  function chaveDaCopia(id, epk) {
    var bytes = unb64(epk);
    return SUB.importKey('raw', bytes, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
      .then(function (pub) { return SUB.deriveBits({ name: 'ECDH', public: pub }, keys.ecdh, 256); })
      .then(function (seg) { return SUB.importKey('raw', seg, 'HKDF', false, ['deriveKey']); })
      .then(function (k) { return SUB.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: bytes, info: enc.encode('fazendinha-backup|v1|' + id) }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); });
  }
  function abrirParte(id, f, chave) {
    var dado = ['fazendinha-backup', 'v1', id, numeroDoCampo(f, 'parte'), numeroDoCampo(f, 'partes'), campo(f, 'fp'), campo(f, 'sha')].join('|');
    return SUB.decrypt({ name: 'AES-GCM', iv: unb64(campo(f, 'iv')), additionalData: enc.encode(dado) }, chave, unb64(campo(f, 'ct')));
  }
  function abrirCopia(copia) {
    var pedacos = [], primeira = null, chave = null;
    return digital(keys.pubs.ecdh).then(function (minha) {
      return copia.partes.reduce(function (antes, p, n) {
        return antes.then(function () { msg('bm', '⏳ Baixando parte ' + (n + 1) + ' de ' + copia.partes.length + '…'); return fs('GET', 'fazendinha_backup/' + p.doc); }).then(function (d) {
          var f = d.fields;
          if (numeroDoCampo(f, 'v') !== 1 || numeroDoCampo(f, 'parte') !== n + 1 || numeroDoCampo(f, 'partes') !== copia.partes.length) throw new Error('uma parte está fora do formato');
          if (campo(f, 'fp') !== minha) throw new Error('essa cópia foi trancada com outras chaves');
          if (primeira && (campo(f, 'sha') !== campo(primeira, 'sha') || campo(f, 'epk') !== campo(primeira, 'epk'))) throw new Error('as partes não combinam');
          return (primeira ? Promise.resolve(chave) : chaveDaCopia(copia.id, campo(f, 'epk'))).then(function (k) {
            primeira = primeira || f; chave = k;
            return abrirParte(copia.id, f, k).catch(function () { throw new Error('a parte ' + (n + 1) + ' não abre: foi alterada ou a chave não é essa'); });
          }).then(function (b) { pedacos.push(b); });
        });
      }, Promise.resolve());
    }).then(function () {
      return new Response(new Blob(pedacos).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }).then(function (db) {
      return SUB.digest('SHA-256', db).then(function (h) { if (hex(h) !== campo(primeira, 'sha')) throw new Error('a conferência (sha) não bateu'); return db; });
    });
  }
  function baixarCopia() {
    ocupado = true; msg('bm', '⏳ Procurando a última cópia…');
    listarPartes('', []).then(function (docs) {
      var copia = ultimaCompleta(docs);
      if (!copia) throw new Error('não há nenhuma cópia completa no Firebase');
      return abrirCopia(copia).then(function (db) {
        var i = copia.id, nome = 'fazenda-' + i.slice(0, 4) + '-' + i.slice(4, 6) + '-' + i.slice(6, 8) + '-' + i.slice(8) + '.db';
        var a = document.createElement('a'), url = URL.createObjectURL(new Blob([db], { type: 'application/octet-stream' }));
        a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        msg('bm', '✔ Cópia conferida e entregue: ' + esc(nome) + '. Guarde em lugar seguro: o arquivo não é trancado.');
      });
    }).then(function () { ocupado = false; }, function (e) { ocupado = false; msg('bm', 'Não deu para baixar: ' + esc(e.message || 'a chave deste painel não abre essa cópia'), true); });
  }

  /* ---------- lista ---------- */
  var SITUACAO = { pronta: 'jogando', importar: 'ainda não trouxe a fazenda', analise: 'em análise' };
  function situacao(c) { return (c.banida ? '<b class="err">🚫 banida</b> · ' : '') + esc(has(SITUACAO, c.situacao) ? SITUACAO[c.situacao] : c.situacao); }
  function nomeDe(c) { return limpo(c.nome) || '(sem nome)'; }
  function drawList() {
    if (!dados) return;
    var q = ($('q').value || '').toLowerCase(), list = dados.contas.filter(function (c) { return !q || String(c.nome).toLowerCase().indexOf(q) >= 0 || c.id.indexOf(q) >= 0; });
    $('cnt').textContent = '(' + dados.contas.length + ')';
    $('pls').innerHTML = list.length ? list.map(function (c) {
      return '<div class="pl' + (sel === c.id ? ' sel' : '') + '" data-id="' + esc(c.id) + '"><b>' + esc(nomeDe(c)) + '</b><br><span class="mut">' + situacao(c) + ' · nível ' + esc(c.nivel) + ' · ' + esc(c.coins) + ' 🪙 · patrimônio ' + esc(c.patrimonio) + ' · ' + ago(c.visto) +
        (arr(c.marcas).length ? ' · <b class="err">⚠️ ' + esc(arr(c.marcas).join(', ')) + '</b>' : '') + '</span></div>';
    }).join('') : '<p class="mut">Ninguém encontrado.</p>';
    [].forEach.call($('pls').querySelectorAll('.pl'), function (el) {
      el.onclick = function () { sel = el.getAttribute('data-id'); det = null; drawList(); $('det').innerHTML = '<p class="mut">⏳ Carregando…</p>'; carregarFazenda().catch(function (e) { $('det').innerHTML = '<p class="err">' + esc(e.message) + '</p>'; }); };
    });
  }

  /* ---------- detalhe ---------- */
  var ACOES = { nova: 'fazenda criada', importar: 'trouxe a fazenda antiga', ajuste: 'ajuste do admin', 'decidir:aceitar': 'análise: aceita', 'decidir:limitar': 'análise: limitada', 'decidir:recomecar': 'análise: recomeçou', 'admin:codigo': 'admin gerou código novo', 'admin:reset': 'admin recomeçou do zero', ajuda_recebida: 'recebeu ajuda', ajudar: 'ajudou um amigo' };
  function opts(cat) { return Object.keys(CAT[cat]).map(function (k) { return '<option value="' + k + '">' + esc(CAT[cat][k]) + '</option>'; }).join(''); }
  function nomeEm(cat, k) { return has(cat, k) ? cat[k] : String(k); }
  function chips(mapa, cat) {
    var m = obj(mapa), ks = Object.keys(m).filter(function (k) { return m[k]; });
    return ks.length ? ks.map(function (k) { return '<span>' + esc(nomeEm(cat, k)) + ' × ' + esc(m[k]) + '</span>'; }).join('') : '<span class="mut">vazio</span>';
  }
  function diaBR(d) { var p = String(d).split('-'); return p[2] + '/' + p[1]; }
  function ajustesHtml(S) {
    var xo = obj(obj(S.xmas).owned);
    return '<h3>🪙 Moedas: ' + esc(S.coins) + '</h3><div class="row"><input id="cn" type="number" min="0" step="1" value="100" style="width:130px"><button id="cAdd">Dar</button><button id="cSub">Tirar</button><button id="cSet">Definir em</button></div>' +
      '<h3>🎒 Inventário (guardados)</h3><div class="chips">' + chips(S.bag, CAT.item) + '</div>' +
      '<div class="row" style="margin-top:6px"><select id="it">' + opts('item') + '</select><input id="itn" type="number" min="1" value="1" style="width:80px"><button id="iAdd">Dar</button><button id="iSub">Tirar</button></div>' +
      '<h3>🏚️ Celeiro (colheitas e produtos)</h3><div class="chips">' + chips(S.inv, CAT.inv) + '</div><div class="row"><select id="iv">' + opts('inv') + '</select><input id="ivn" type="number" min="1" value="5" style="width:80px"><button id="vAdd">Dar</button><button id="vSub">Tirar</button></div>' +
      '<h3>🎄 Enfeites especiais</h3><div class="chips">' + Object.keys(CAT.xmas).map(function (k) { var own = has(xo, k); return '<span>' + (own ? '✅ ' : '⬜ ') + esc(CAT.xmas[k]) + ' <button data-x="' + k + '" data-on="' + (own ? 0 : 1) + '" style="padding:2px 8px;font-size:12px">' + (own ? 'Tirar' : 'Dar') + '</button></span>'; }).join('') + '</div>' +
      '<h3>⭐ Nível e nome</h3><div class="row"><input id="lv" type="number" min="1" max="99" value="' + esc(S.lvl) + '" style="width:80px"><button id="lvGo">Definir nível</button><input id="nm" maxlength="20" placeholder="novo nome" style="width:170px"><button id="nmGo">Trocar nome</button></div>' +
      '<h3>💬 Recado (vai junto com o próximo ajuste)</h3><input id="note" maxlength="80" placeholder="Ex.: Presente de Natal!" style="width:100%">';
  }
  /* a foto "antes-" e a linha do registro nascem na mesma hora */
  function foiRecomeco(quando) { return det.registro.some(function (l) { return l.acao === 'admin:reset' && l.quando === quando; }); }
  function fotosHtml(fotos, pronta) {
    var h = '<h3>⏪ Voltar no tempo</h3>';
    if (!fotos.length) return h + '<p class="mut">Ainda não há fotos desta fazenda. O servidor guarda uma por dia, antes da primeira mudança (últimos 7 dias).</p>';
    h += '<p class="mut">Volta a fazenda inteira para a foto escolhida. Desfaz compras, colheitas e moedas depois dela.</p><table>';
    fotos.forEach(function (f) {
      var antes = String(f.dia).indexOf('antes-') === 0, zerou = antes && foiRecomeco(f.quando);
      h += '<tr><td>' + (antes ? (zerou ? 'Antes do recomeço feito em ' : 'Antes da volta feita em ') + esc(dataHora(f.quando)) : 'Começo de ' + esc(diaBR(f.dia))) + '</td><td>🪙 ' + esc(f.coins) + ' · nível ' + esc(f.nivel) + '</td><td>' +
        (pronta ? '<button class="bad" data-cpr="' + esc(f.dia) + '" data-q="' + esc(f.quando) + '" style="padding:3px 10px;font-size:12px">' + (zerou ? 'Desfazer o recomeço' : antes ? 'Desfazer a volta' : 'Voltar para este dia') + '</button>' : '') + '</td></tr>';
    });
    return h + '</table>';
  }
  function drawDetail() {
    if (!det || det.conta.id !== sel) return;
    var c = det.conta, S = det.estado, el = $('det'), pronta = c.situacao === 'pronta', marcas = Object.keys(obj(S.flags));
    el.innerHTML = '<h2>' + esc(nomeDe(c)) + '</h2><p class="mut">Código do jogador: <code>' + esc(c.id) + '</code> · ' + situacao(c) + ' · criada em ' + esc(dataHora(c.criada)) + ' · vista ' + ago(c.visto) + '</p>' +
      '<p class="mut">Nível ' + esc(S.lvl) + ' · ' + esc(S.xp) + ' de experiência · ' + esc(S.coins) + ' 🪙 · ' + arr(S.lots).filter(Boolean).length + ' lotes · ' + arr(S.animals).length + ' animais · ' + arr(S.objs).length + ' objetos</p>' +
      (det.problemas.length ? '<p class="warn alerta">⚠️ A conferência do servidor achou: ' + esc(det.problemas.join('; ')) + '</p>' : '<p class="ok">✔ A contabilidade desta fazenda está certa.</p>') +
      (marcas.length ? '<p class="warn">⚠️ Marcas: ' + esc(marcas.join(', ')) + (pronta ? ' <button id="clf">Limpar alertas</button>' : '') + '</p>' : '') +
      '<div class="msg" id="dm"></div>' +
      (pronta ? '<p class="mut">Os ajustes valem na hora no servidor; o jogador vê quando o jogo sincronizar.</p>' + ajustesHtml(S)
        : c.situacao === 'analise' ? '<p class="warn">Esta fazenda está em análise: os ajustes ficam desligados até você decidir. <button id="irAn">Abrir a análise</button></p>'
          : '<p class="warn">O jogador ainda não trouxe a fazenda antiga. Se ele perdeu o prazo ou o navegador, dá para começar uma nova. <button class="bad" id="rec0">Recomeçar do zero</button></p>') +
      fotosHtml(det.fotos, pronta) +
      (pronta ? '<h3>🔄 Recomeçar do zero</h3><p class="mut">A fazenda volta a ser como a de um jogador novo, na hora no servidor. O nome e o código continuam.</p><button class="bad" id="zer">Recomeçar do zero</button>' : '') +
      '<h3>📋 Últimas ações</h3>' + (det.registro.length ? '<div class="list" style="max-height:220px"><table>' + det.registro.map(function (l) { return '<tr><td>' + esc(dataHora(l.quando)) + '</td><td>' + esc(nomeEm(ACOES, l.acao)) + '</td><td>' + (l.delta > 0 ? '+' : '') + esc(l.delta) + '</td><td>' + esc(l.saldo) + ' 🪙</td></tr>'; }).join('') + '</table></div>' : '<p class="mut">Nenhuma.</p>') +
      '<h3>🔑 Recuperar conta</h3><p class="mut">Use quando o jogador perder o navegador ou o código. Gera um código novo, mostrado uma única vez; o antigo deixa de valer e ele é desconectado.</p><button id="rec">Gerar código novo</button> <span id="recOut"></span>' +
      '<h3>🚫 Banir</h3>' + (c.banida ? '<p class="warn">Conta banida.</p><button id="unban">Desbanir</button>' : '<p class="mut">Bloqueia a fazenda: o jogador não consegue jogar e some da lista de amigos.</p><button class="bad" id="ban">🚫 Banir conta</button>');
    var n = function (id) { return Math.max(0, Math.floor(+$(id).value || 0)); };
    var liga = function (id, ops) { aoClicar($(id), function () { send(c, ops()); }); };
    if (pronta) {
      liga('cAdd', function () { return [{ t: 'coins', n: n('cn') }]; });
      liga('cSub', function () { return [{ t: 'coins', n: -n('cn') }]; });
      liga('cSet', function () { return [{ t: 'setcoins', n: n('cn') }]; });
      liga('iAdd', function () { return [{ t: 'item', k: $('it').value, n: Math.max(1, n('itn')) }]; });
      liga('iSub', function () { return [{ t: 'item', k: $('it').value, n: -Math.max(1, n('itn')) }]; });
      liga('vAdd', function () { return [{ t: 'inv', k: $('iv').value, n: Math.max(1, n('ivn')) }]; });
      liga('vSub', function () { return [{ t: 'inv', k: $('iv').value, n: -Math.max(1, n('ivn')) }]; });
      [].forEach.call(el.querySelectorAll('[data-x]'), function (b) { aoClicar(b, function () { send(c, [{ t: 'xmas', k: b.getAttribute('data-x'), on: b.getAttribute('data-on') === '1' }]); }); });
      liga('lvGo', function () { return [{ t: 'lvl', n: Math.min(99, Math.max(1, n('lv'))) }]; });
      aoClicar($('nmGo'), function () { var v = $('nm').value.trim(); if (v) send(c, [{ t: 'name', v: v }]); });
      aoClicar($('zer'), function () { send(c, [{ t: 'reset' }], 'Recomeçar do zero a fazenda de ' + nomeDe(c) + '? Ele perde moedas, nível, lotes, itens, animais e plantas. Dá para desfazer pelo ⏪ Voltar no tempo enquanto a foto do dia existir.'); });
      if (marcas.length) liga('clf', function () { return [{ t: 'clearflags' }]; });
      [].forEach.call(el.querySelectorAll('[data-cpr]'), function (b) {
        aoClicar(b, function () {
          var d = b.getAttribute('data-cpr'), antes = d.indexOf('antes-') === 0;
          send(c, [{ t: 'restore', day: d }], antes ? (foiRecomeco(+b.getAttribute('data-q')) ? 'Desfazer o recomeço de ' : 'Desfazer a volta de ') + nomeDe(c) + '? A fazenda fica como estava antes dela (' + dataHora(+b.getAttribute('data-q')) + ').'
            : 'Voltar a fazenda de ' + nomeDe(c) + ' para o começo do dia ' + diaBR(d) + '? Tudo o que ele fez depois disso (compras, colheitas, moedas) será desfeito.');
        });
      });
    }
    if (c.situacao === 'analise') aoClicar($('irAn'), function () { ver('analise'); });
    if (c.situacao === 'importar') aoClicar($('rec0'), function () { decidir(c, 'recomecar', {}, 'dm'); });
    aoClicar($('rec'), function () { gerarCodigo(c); });
    aoClicar($('ban'), function () { banir(c, true); });
    aoClicar($('unban'), function () { banir(c, false); });
  }
  function descOp(o) {
    var n = +o.n || 0;
    if (o.t === 'clearflags') return 'limpar alertas';
    if (o.t === 'reset') return 'recomeçar do zero';
    if (o.t === 'restore') return '⏪ voltar para a foto ' + o.day;
    if (o.t === 'coins') return (n >= 0 ? '+' : '') + n + ' moedas'; if (o.t === 'setcoins') return 'moedas = ' + n;
    if (o.t === 'item') return (n >= 0 ? '+' : '') + n + ' ' + nomeEm(CAT.item, o.k); if (o.t === 'inv') return (n >= 0 ? '+' : '') + n + ' ' + nomeEm(CAT.inv, o.k);
    if (o.t === 'xmas') return (o.on ? 'dar ' : 'tirar ') + nomeEm(CAT.xmas, o.k); if (o.t === 'lvl') return 'nível ' + n; if (o.t === 'name') return 'nome “' + limpo(o.v) + '”';
    return String(o.t).slice(0, 20);
  }
  /* ajuste assinado: o servidor confere a assinatura e aplica uma única vez */
  function send(c, ops, pergunta) {
    var note = (($('note') && $('note').value) || '').trim().slice(0, 80);
    if (!confirm(pergunta || 'Mandar para ' + nomeDe(c) + ': ' + ops.map(descOp).join(', ') + (note ? ' · “' + limpo(note) + '”' : '') + '?')) return;
    mandar('dm', function () {
      return pedir('ajuste', { to: c.id, by: 'admin', ops: ops, note: note || undefined }).then(function () { return atualizar(); })
        .then(function () { msg('dm', '✔ Feito: ' + esc(ops.map(descOp).join(', ')) + ' (' + esc(nomeDe(c)) + ').'); });
    });
  }
  function gerarCodigo(c) {
    if (!confirm('Gerar um código NOVO para ' + nomeDe(c) + '? O código antigo deixa de valer e ele é desconectado.')) return;
    mandar('dm', function () {
      return pedir('codigo', { q: 'codigo', to: c.id }).then(function (r) {
        msg('dm', '✔ Código novo gerado. Ele só aparece agora.');
        if (sel !== c.id) return;
        var codigo = prettyCode(String(r.codigo));
        $('recOut').innerHTML = '<span class="code">' + esc(codigo) + '</span> <button id="rc">📋 Copiar</button>';
        $('rc').onclick = function () { navigator.clipboard.writeText(codigo); };
      });
    });
  }
  /* o servidor troca a lista inteira: parte da lista que ele tem agora e muda só esta conta */
  function banir(c, sim) {
    if (!confirm(sim ? 'Banir ' + nomeDe(c) + '? Ele não vai conseguir jogar.' : 'Desbanir ' + nomeDe(c) + '?')) return;
    mandar('dm', function () {
      return carregarLista().then(function () {
        var ids = {};
        dados.banidos.forEach(function (id) { ids[id] = { at: agoraServ() }; });
        if (sim) ids[c.id] = { at: agoraServ(), name: c.nome }; else delete ids[c.id];
        return pedir('banidos', { ids: ids });
      }).then(function () { return atualizar(); }).then(function () { msg('dm', (sim ? '🚫 Banida: ' : '✔ Desbanida: ') + esc(nomeDe(c)) + '.'); });
    });
  }

  /* ---------- análise ---------- */
  var MOTIVOS = {
    lacre: 'O save foi mexido fora do jogo.', semlacre: 'O save veio sem o lacre de segurança.', valores: 'Há valores impossíveis ou fora do formato.',
    moedas: 'Há mais moedas do que o registro do jogo explica.', celeiro: 'Há mais coisas no celeiro do que foi colhido.', itens: 'Há itens que não foram comprados.',
    lotes: 'Há lotes de terra que não foram comprados.', animais: 'Há animais que não foram comprados.', capacidade: 'Há animais sem lugar para ficar.',
    nivel: 'O nível está acima da experiência registrada.', futuro: 'Há datas no futuro (relógio mexido).', retrato_marcado: 'A fazenda publicada antes já tinha marca de alteração.',
    teto_patrimonio: 'Tem mais riqueza do que dava para juntar desde a última coleta.', teto_xp: 'Tem mais experiência do que dava para juntar desde a última coleta.',
    semconta: 'O save não tem a contabilidade do jogo (fazenda muito antiga ou mexida).', relogio: 'O relógio da página estava adiantado ou atrasado.',
    sem_retrato: 'Não há retrato anterior para comparar.'
  };
  var BICHOS = { galinha: 'Galinha', porco: 'Porco', ovelha: 'Ovelha', vaca: 'Vaca', rena: 'Rena' };
  var LINHAS = [['Moedas', 'coins'], ['Nível', 'lvl'], ['Experiência', 'xp'], ['Lotes', 'lots'], ['Animais', 'animals', BICHOS], ['Construções', 'objs', 'item'], ['Inventário', 'bag', 'item'], ['Celeiro', 'inv', 'inv'], ['Marcas', 'marcas'], ['Data', 'at']];
  function celula(r, l) {
    if (!r) return '—';
    var v = r[l[1]], cat = typeof l[2] === 'string' ? CAT[l[2]] : l[2];
    if (v == null) return '—';
    if (cat) return ehObj(v) ? '<div class="chips">' + chips(v, cat) + '</div>' : esc(v);
    if (l[1] === 'at') return esc(dataHora(v));
    if (Array.isArray(v)) return esc(v.join(', ') || '—');
    return esc(v);
  }
  function drawAnalise() {
    if (modo !== 'analise' || !analises) return;
    var contas = analises.contas;
    $('tela').innerHTML = '<div class="msg" id="am"></div>' + (contas.length ? (analises.total > contas.length ? '<p class="warn">Mostrando ' + contas.length + ' de ' + esc(analises.total) + '.</p>' : '') + contas.map(function (c, i) {
      var r = c.retrato;
      return '<div class="card"><h2>' + esc(nomeDe(c)) + ' <span class="mut"><code>' + esc(c.conta) + '</code> · mandou ' + ago(c.quando) + '</span></h2>' +
        '<div class="warn">' + arr(c.motivos).map(function (m) { return '⚠️ ' + esc(has(MOTIVOS, m.c) ? MOTIVOS[m.c] : m.txt) + ' <span class="mut">(' + esc(m.txt) + ')</span>'; }).join('<br>') + '</div>' +
        '<div style="overflow:auto"><table class="comp"><tr><th></th><th>O que o jogador mandou</th><th>Normalizado (o que valeria)</th><th>Último retrato</th></tr>' +
        LINHAS.map(function (l) { return '<tr><td><b>' + l[0] + '</b></td><td>' + celula(c.original, l) + '</td><td>' + celula(c.normalizado, l) + '</td><td>' + celula(r, l) + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="row" style="margin-top:10px"><button class="pri" data-d="aceitar" data-i="' + i + '">Aceitar</button>' +
        '<label style="display:block;width:100%"><input type="checkbox" id="lp' + i + '" checked> Tirar também itens, celeiro, animais e lotes que não estavam no retrato <span class="mut">(ao limitar; saem também as plantas em andamento e os enfeites que não estavam lá' + (r ? '' : '; sem retrato, fica o de uma fazenda nova') + ')</span></label>' +
        '<span>moedas <input id="lc' + i + '" type="number" min="0" step="1" style="width:110px" value="' + esc(r ? r.coins : '') + '"> nível <input id="ll' + i + '" type="number" min="1" step="1" style="width:80px" value="' + esc(r ? r.lvl : '') + '"></span><button data-d="limitar" data-i="' + i + '">Limitar</button>' +
        '<button class="bad" data-d="recomecar" data-i="' + i + '">Recomeçar</button></div></div>';
    }).join('') : '<div class="card"><p class="ok">✔ Nada para analisar.</p></div>');
    [].forEach.call($('tela').querySelectorAll('[data-d]'), function (b) {
      aoClicar(b, function () {
        var i = b.getAttribute('data-i'), c = contas[+i], d = b.getAttribute('data-d'), extra = {};
        if (d === 'limitar') {
          var lc = String($('lc' + i).value).trim(), ll = String($('ll' + i).value).trim();
          if (lc !== '') extra.coins = Math.max(0, Math.floor(+lc || 0));
          if (ll !== '') extra.lvl = Math.max(1, Math.floor(+ll || 1));
          if ($('lp' + i).checked) extra.posses = 'retrato';
          if (lc === '' && ll === '' && !extra.posses) { msg('am', 'Preencha as moedas ou o nível (ou marque a caixa) para limitar.', true); return; }
        }
        decidir({ id: c.conta, nome: c.nome }, d, extra, 'am');
      });
    });
  }
  function decidir(c, d, extra, onde) {
    var oque = d === 'aceitar' ? 'Aceitar a fazenda de ' + nomeDe(c) + ' como o servidor normalizou?'
      : d === 'recomecar' ? 'Recomeçar a fazenda de ' + nomeDe(c) + ' do zero? Ele perde o que tinha.'
        : 'Aceitar a fazenda de ' + nomeDe(c) + ' limitando' + (extra.coins !== undefined ? ' moedas a ' + extra.coins : '') + (extra.lvl !== undefined ? ' · nível a ' + extra.lvl : '') + (extra.posses ? (extra.coins !== undefined || extra.lvl !== undefined ? ' · ' : ' ') + 'tirando o que não estava no retrato (e as plantas em andamento)' : '') + '? O limite nunca aumenta o que ele tem.';
    if (!confirm(oque)) return;
    mandar(onde, function () {
      return pedir('decidir', Object.assign({ to: c.id, d: d }, extra)).then(function () { return atualizar(); }).then(function () { msg(onde, '✔ Decidido: ' + esc(nomeDe(c)) + '.'); });
    });
  }
  viewLogin();
})();
