/* Cliente do servidor da Fazendinha: entrada com a chave do navegador, fila de ações,
   uma requisição por vez, mesma "pedido" na nova tentativa e espera crescente quando a rede cai.
   O jogo só pede ações; quem decide moedas, horário e estado é o servidor. */
(function () {
  'use strict';
  var BASE = 'https://fazendinha-jogo.duckdns.org/v1';
  var LOTE = 50, ESPERA = 300, ESPERA_MAX = 30000, SEM_REDE_MAX = 30000, FILA_MAX = 200, PRAZO = 10000, TENTATIVAS_500 = 6;
  /* ações que apontam um objeto ou animal pelo id */
  var POR_ID = { colherMacas: 1, guardar: 1, venderAnimal: 1, racao: 1, recolher: 1, carinho: 1, encherBebedouro: 1, limparSujeira: 1 };
  var SUBTLE = window.crypto && window.crypto.subtle;

  function sorteio(n) { var a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); for (var k = 0; k < n; k++) s += 'abcdefghijkmnpqrstuvwxyz23456789'[a[k] % 32]; return s; }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var k = 0; k < a.length; k++) s += String.fromCharCode(a[k]); return btoa(s); }
  function gerarChave() {
    return SUBTLE.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']).then(function (kp) {
      return Promise.all([SUBTLE.exportKey('jwk', kp.privateKey), SUBTLE.exportKey('jwk', kp.publicKey)]);
    }).then(function (k) { return { priv: k[0], pub: { kty: k[1].kty, crv: k[1].crv, x: k[1].x, y: k[1].y } }; });
  }
  /* a chave privada só assina aqui dentro: nunca vai no corpo de um pedido */
  function assinar(priv, texto) {
    return SUBTLE.importKey('jwk', priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
      .then(function (k) { return SUBTLE.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, new TextEncoder().encode(texto)); }).then(b64);
  }
  function pubDe(p) { return { kty: p.kty, crv: p.crv, x: p.x, y: p.y }; }

  function http(metodo, rota, corpo, ficha) {
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, PRAZO), h = {};
    if (corpo) h['Content-Type'] = 'application/json';
    if (ficha) h.Authorization = 'Bearer ' + ficha;
    return fetch(BASE + rota, { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function (r) {
      return r.json().then(function (j) { clearTimeout(to); return { status: r.status, j: j || {} }; });
    }).catch(function (e) { clearTimeout(to); throw e; });
  }

  /* o: eu() -> Promise da identidade; entrou(j); estado(estado); relogio(agora); situacao(s); conexao(ok);
        recusa(msg); semNome(); ajudado(item, j); banida(); recusado() */
  function criar(o) {
    var ficha = null, entrando = null, entrou = false, fila = [], voo = null, ocupado = false, timer = null,
      falhas = 0, caiu = null, ids = {}, verEstado = false, situacao = '', banida = false, geracao = 0;

    /* desafio e entrada com uma identidade, sem mexer na sessão em uso: serve também para provar uma conta antiga */
    function provar(eu) {
      return http('POST', '/desafio', { id: eu.id }).then(function (r) {
        if (r.status !== 200) return r;
        var d = r.j.desafio;
        return assinar(eu.priv, 'fazendinha-entrar|v1|' + eu.id + '|' + d).then(function (sig) {
          return http('POST', '/entrar', { id: eu.id, pub: pubDe(eu.pub), desafio: d, sig: sig, nome: eu.name || '' });
        });
      });
    }

    function entrar() {
      if (entrando) return entrando;
      var g = geracao;
      entrando = o.eu().then(provar).then(function (r) {
        if (r.status !== 200) throw r;
        if (g !== geracao) throw new Error('trocou de identidade');
        ficha = r.j.ficha; situacao = r.j.situacao || 'pronta';
        var primeira = !entrou; entrou = true;
        if (r.j.banida) { banida = true; o.banida(); }
        o.entrou(r.j, primeira);
      });
      var fim = function () { entrando = null; };
      entrando.then(fim, fim);
      return entrando;
    }
    function garantir() { return ficha ? Promise.resolve() : entrar(); }
    /* pedido com sessão; ficha vencida renova sozinha */
    function pedir(metodo, rota, corpo) {
      return garantir().then(function () { return http(metodo, rota, corpo, ficha); }).then(function (r) {
        if (r.status !== 401) return r;
        ficha = null;
        return garantir().then(function () { return http(metodo, rota, corpo, ficha); });
      });
    }

    function agendar(ms) { if (!timer) timer = setTimeout(function () { timer = null; bombear(); }, ms); }
    function trocarIds(a) {
      if (!POR_ID[a.t] || a.k === 'pets' || !Object.prototype.hasOwnProperty.call(ids, a.id)) return a;
      var c = Object.assign({}, a); c.id = typeof a.id === 'string' ? String(ids[a.id]) : ids[a.id]; return c;
    }
    function montar() {
      if (!fila.length) return null;
      if (fila[0].dono) { var h = fila.shift(); return { rota: '/ajudar', itens: [h], corpo: { pedido: sorteio(16), dono: h.dono, acao: h.a } }; }
      var itens = [], acoes = [], criados = {};
      while (fila.length && !fila[0].dono && itens.length < LOTE) {
        var x = fila[0];
        /* depende de algo que este mesmo lote cria: espera a resposta para saber o id certo */
        if (POR_ID[x.a.t] && x.a.k !== 'pets' && criados[x.a.id]) break;
        if (x.cria) criados[x.cria] = 1;
        acoes.push(trocarIds(x.a)); itens.push(fila.shift());
      }
      return { rota: '/acoes', itens: itens, corpo: { pedido: sorteio(16), acoes: acoes } };
    }

    function bombear() {
      if (ocupado || timer || banida) return;
      if (!voo) voo = montar();
      var job = voo || (verEstado ? { ver: true } : null); if (!job) return;
      ocupado = true;
      var g = geracao;
      (job.ver ? pedir('GET', '/fazenda') : pedir('POST', job.rota, job.corpo)).then(function (r) {
        ocupado = false; if (g !== geracao) return agendar(0); tratar(job, r);
      }, function (e) {
        ocupado = false; if (g !== geracao) return agendar(0);
        if (e && e.status) tratar(job, e); else semRede(true);
      }).catch(function (e) { if (window.console) console.error(e); });
    }
    function semRede(marcar) {
      falhas++;
      if (voo) voo.tentado = true;   /* a resposta repetida traz a hora antiga */
      if (marcar) { if (caiu === null) caiu = performance.now(); o.conexao(false); }
      if (!voo) verEstado = true;
      agendar(Math.min(ESPERA_MAX, 1000 * Math.pow(2, falhas - 1)));
    }
    function largar() { var f = (voo ? voo.itens : []).concat(fila); fila = []; voo = null; ids = {}; verEstado = true; return f; }
    function adotar(estado) { ids = {}; o.estado(estado); }
    function seguir() { if (fila.length || verEstado) agendar(ESPERA); }

    function tratar(job, r) {
      var j = r.j || {};
      if (r.status === 401 && j.erro === 'recusado') { largar(); verEstado = false; o.recusado(); return; }
      if (r.status === 429 || r.status === 408 || r.status === 401) return semRede(false);
      if (r.status >= 500 && !(falhas >= TENTATIVAS_500 && !job.ver)) return semRede(true);
      falhas = 0; caiu = null; o.conexao(true);
      /* recusa da ajuda pode ser por causa do amigo (bloqueado, sumiu): só ela cai, a minha fila continua */
      if (job.rota === '/ajudar' && r.status !== 200 && r.status !== 409) { voo = null; verEstado = true; o.recusa('Não deu para ajudar essa fazenda.'); return seguir(); }
      if (r.status === 403 && j.erro === 'banida') { largar(); banida = true; o.banida(); return; }
      /* conta sem nome: a fila cai, o estado volta e o jogo pede o nome (só uma ação nova chega aqui de novo) */
      if (r.status === 409 && j.erro === 'sem_nome') { largar(); o.semNome(); return seguir(); }
      if (r.status === 409 && (j.erro === 'importar' || j.erro === 'analise')) { largar(); situacao = j.erro; o.situacao(situacao); return seguir(); }
      if (r.status !== 200) {
        if (job.ver) { verEstado = false; return; }
        largar(); o.recusa('O servidor não aceitou o pedido.'); return seguir();
      }
      if (!job.tentado && j.agora) o.relogio(j.agora);
      if (job.ver) {
        verEstado = false;
        if (j.situacao) { situacao = j.situacao; o.situacao(situacao); }
        if (!fila.length && !voo) adotar(j.estado);
      } else if (job.rota === '/ajudar') {
        voo = null; o.ajudado(job.itens[0], j);
        if (!fila.length) adotar(j.estado);
      } else {
        var ruim = (j.resultados || []).filter(function (x) { return !x.ok; })[0];
        if (ruim) { largar(); verEstado = false; adotar(j.estado); o.recusa(ruim.msg); }
        else {
          job.itens.forEach(function (it, i) { var ev = j.resultados[i] && j.resultados[i].ev; if (it.cria && ev && ev.id) ids[it.cria] = ev.id; });
          voo = null;
          if (!fila.length) { verEstado = false; adotar(j.estado); }
        }
      }
      seguir();
    }
    return {
      acao: function (a, cria) { fila.push({ a: a, cria: cria }); agendar(ESPERA); },
      ajudar: function (dono, a) { fila.push({ dono: dono, a: a }); agendar(ESPERA); },
      sincronizar: function () { verEstado = true; bombear(); },
      retentar: function () { if (timer && falhas) { clearTimeout(timer); timer = null; } verEstado = true; bombear(); },
      pedir: pedir,
      provar: provar,
      pendentes: function () { return fila.length + (voo ? voo.itens.length : 0); },
      /* texto do motivo pelo qual não dá para agir agora; vazio = pode */
      motivo: function () {
        if (banida) return 'Esta fazenda está bloqueada.';
        if (!entrou) return 'Ainda conectando ao servidor…';
        if (situacao === 'analise') return 'Sua fazenda está em análise: por enquanto, só dá para olhar.';
        if (situacao === 'importar') return 'Primeiro traga a sua fazenda.';
        if ((caiu !== null && performance.now() - caiu > SEM_REDE_MAX) || fila.length >= FILA_MAX) return 'Sem conexão: espere o servidor voltar.';
        return '';
      },
      definirSituacao: function (s) { situacao = s; },
      /* outra identidade (recuperação): esquece sessão e fila e entra de novo */
      reiniciar: function () { geracao++; largar(); ficha = null; entrando = null; entrou = false; banida = false; situacao = ''; falhas = 0; caiu = null; if (timer) { clearTimeout(timer); timer = null; } bombear(); },
      recuperar: function (codigo, previa) {
        return gerarChave().then(function (chave) {
          return http('POST', '/desafio', { id: 'recuperar' }).then(function (r) {
            if (r.status !== 200) return r;
            return assinar(chave.priv, 'fazendinha-recuperar|v1|' + codigo + '|' + r.j.desafio).then(function (sig) {
              return http('POST', '/recuperar', Object.assign({ codigo: codigo, pub: chave.pub, desafio: r.j.desafio, sig: sig }, previa ? { previa: true } : null));
            }).then(function (r2) { r2.chave = chave; return r2; });
          });
        });
      }
    };
  }

  window.FazendaRede = { criar: criar, gerarChave: gerarChave, sorteio: sorteio };
})();
