# Jogos entre amigos — contexto para o Claude Code

**Responda sempre em português (Brasil).** O dono do projeto (ToinDoJegue) reclama quando a resposta vem em inglês.

## O que é
- **Hub de jogos via bookmarklet** (`domino.js` → `domino.min.js`). Uma única janela flutuante em Shadow DOM com 17 jogos: Fazendinha (link externo, selo NEW), Dominó, Damas, Xadrez, Sinuca, Ludo, Barreiras, Batalha Naval, Bombardeio, Poker, Uno, Stop, Desenha e Adivinha, Paciência, Sudoku, Campo Minado e Pintar.
- **Fazendinha** (`fazenda.html` + `fazenda.js`): página própria em https://toindojegue.github.io/domino/fazenda.html.
- **Painel do admin** (`admin.html` + `admin.js`): https://toindojegue.github.io/domino/admin.html.

## Regras do dono (não quebrar)
- **Não mudar o bookmarklet.** Ele busca o SHA mais novo de `main` na API do GitHub e carrega `domino.min.js` pelo jsDelivr. Basta dar push.
- **Arte e nomes próprios:** sem marcas nem arte copiada. Só nomes próprios (Barreiras, Bombardeio, Fazendinha) e desenho feito em código ou CC0 (Kenney, ver `assets/CREDITOS.txt`).
- **Não fazer salas fixas 1–4 com líder de sala.**
- **Quando ele disser "não altere nada até eu aprovar"**, mostre uma prévia (arquivos fora do repo) e espere o "pode publicar".
- **Peça permissão antes de mudanças grandes ou ambíguas.** Correções e pedidos claros podem ser feitos direto.

## Publicar
- **Minificar:** `npx -y terser@5 domino.js -c -m -o domino.min.js`.
- **Commit e push:** `git -c user.name="ToinDoJegue" -c user.email="ToinDoJegue@users.noreply.github.com" commit -m "..."` e depois `git -c push.negotiate=true push`.
- **Versão da Fazendinha:** a cada versão, troque `VERSION` em `fazenda.js` e o `?v=` do `<script src="fazenda.js?v=...">` em `fazenda.html`. Acrescente também uma entrada no topo de **📝 Notas de atualização**, na janela `mNews` do `fazenda.html` (botão da folha com pena). Os ícones do jogo são desenhos em `icones.js`, que troca os emojis escritos no texto e no mapa: emoji novo precisa de desenho lá, e o `?v=` dele segue a versão. Versão atual: **2027.01.02.24**. Ao mudar `admin.js`, troque também o `?v=` em `admin.html`.
- **Cache:** o hub abre a fazenda com `?v=<tempo>`, então as atualizações chegam sem precisar limpar o cache.

## Fazendinha com servidor (desde a v2026.12.30.22)
- `fazenda.html`, `fazenda.js`, `rede.js`, `admin.html` e `admin.js` são **gerados** no repositório privado (`jogo-teste/montar.js`). Mude lá e gere de novo; não edite aqui.
- Quem calcula moedas, nível, horários e nomes é o servidor (`https://fazendinha-jogo.duckdns.org/v1`). A tela só mostra a previsão e manda ações.
- O save antigo (`fazendinha.v1` e `fazendinha_saves`) só é lido, uma vez, para passar a fazenda ao servidor. Lista de amigos, ajustes, banidos e fotos do dia ficam no servidor; MQTT saiu.
- Backup do servidor: na própria máquina e, trancado, em `fazendinha_backup` no Firebase, a cada 30 min quando algo muda.
- As seções abaixo sobre save, nuvem, painel e conferência no navegador descrevem a versão anterior e valem como histórico.
- **Voltar atrás:** `git revert` do commit da v2026.12.30.22 traz o jogo antigo, com o save que ficou em cada navegador (o que foi jogado no servidor não volta junto).

## Fazendinha — arquitetura (`fazenda.js`, um IIFE)
- **Mapa:** isométrico 20×20 em canvas, com 25 lotes de 4×4. Começa com 4 lotes (índices 6, 7, 11 e 12), e os outros são comprados por lotes vizinhos.
- **Desenho em estilo cartoon:**
  - As funções da seção "VISUAL CARTOON" substituem as antigas de mesmo nome (a última declaração vale).
  - O chão é desenhado uma vez numa imagem guardada (`drawGroundCached`). Árvores, plantas e canteiros viram carimbos com `stamp()`.
  - O vento vem de `wind()`.
- **Regras:**
  - plantas regadas em cada uma das 3 fases, murcham, têm ervas e pragas;
  - animais com casa, ração, humor e cuidados (água, comida, limpeza, carinho); o humor muda a velocidade de produção;
  - cachorro e burrinho do pátio têm nome;
  - maçãs a cada 36 h;
  - ⚡ terminar o plantio na hora (preço proporcional, 8 por dia);
  - 🧰 baú diário;
  - ajuda e colheita por amigos com limite de prêmio (5 por amigo e 15 por dia, a 4 🪙 cada);
  - 🎒 inventário: o que foi comprado é para sempre;
  - temporada 🎄 Natal (de 1º de dezembro a 6 de janeiro).
- **Save:**
  - **No navegador:** `localStorage` em `fazendinha.v1`, no formato `FZ2:` embaralhado e com lacre (`packSave` e `unpackSave`).
  - **Contabilidade:** `stats()` registra as moedas e `ledger()` registra itens, lotes, animais, enfeites, experiência e colheita, para a auditoria.
  - **Na nuvem:** o Firebase do FubasCord (projeto `fubascord`, coleções em `artifacts/fubascord-prod-v1/public/data/`), com entrada anônima pela REST.
    - `fazendinha_saves/<hash do código>`: save criptografado (AES-GCM) com o código de recuperação de 16 letras. Mais `_<AAAAMMDD>` para as fotos do começo do dia (7 dias).
    - `fazendinha/<id>`: dados públicos e assinados (ECDSA), usados pela lista de amigos. A lista ao vivo também passa por MQTT nos brokers públicos EMQX e HiveMQ.
    - `fazendinha_ajuda/<id>`: ajudas dos amigos.
    - `fazendinha_grants/<id>`: ajustes do admin, assinados.
    - `fazendinha_escrow/<id>`: código de recuperação trancado com a chave ECDH do admin.
    - `fazendinha_admin/chaves`: chaves do admin, trancadas com a senha dele.
    - `fazendinha_admin/banidos`: lista de banidos, assinada.
  - **Backup em arquivo:** `backup_fazenda_NOME_DD-MM-AAAA.txt`, com o conteúdo `FAZ2:` e lacre.
- **Chaves do admin fixadas:** `ADMIN_KEYS` em `fazenda.js` e `PINNED_FP = '317e0502efd1e192'` em `admin.js`. Com o selo fixado, o painel não cria chaves novas se `fazendinha_admin/chaves` sumir. Se o admin recriar as chaves, ele manda um selo novo (`FZADMIN1:...`) para fixar de novo.

- **Nome:** obrigatório e único (`exigirNome`, `nomeChave`, `nomesNaNuvem`; sem conseguir conferir a lista, não aceita). "Sair da lista" usa `me.oculto` e mantém o nome.

## Painel do admin (`admin.html` + `admin.js`)
- **Entrada:** só o email do admin (lista `ALLOWED` em `admin.js`, com o SHA-256 do email em minúsculas; não grave o email em código nem na nuvem), com a senha do painel, que tranca as chaves. O login Email/Senha do Firebase (`EMAIL_AUTH`) está ligado. A senha é criada colando o link do email no próprio painel: a página padrão do Firebase é recusada pela restrição de origem da chave de API e mostra "expirado".
- **Ajustes assinados:**
  - moedas (dar, tirar, definir);
  - itens, celeiro e enfeites;
  - nível e nome;
  - limpar alertas;
  - ⏪ voltar para o começo de um dia;
  - 🔄 recomeçar do zero (`reset`): só depois de existir a foto de hoje; os já feitos ficam em `S.zer`.
- **Recuperar conta:** abre a cópia trancada do código do jogador. Se ela usa chaves antigas, pede a senha antiga e lê `fazendinha_admin/chaves_<selo>`, sem gravar nada.
- **Auditoria completa** (ver `audit()`), mais 🚫 banir e desbanir.

## Segurança (tudo no navegador é visível e editável: isto dificulta, não impede)
- **Conferência do save:** `validarSave(j)` roda em tudo o que entra (load, backup, nuvem, foto do dia, `adopt`). Corrige tipos, limites e moedas acima do esperado; o resto só marca em `S.flags`. Campo novo no save precisa entrar nela.
- **Nível:** `conferirLivro` baixa o nível para o que `L.xpTot` explica. Save sem `stats` ou sem `stats.L` fica com nível até `NIVEL_SEM_LIVRO` (10; o conteúdo todo abre no 7) e é marcado `semconta`.
- **Comparação com a nuvem:** em `cloudSync`, `regrediu()` confere o que nunca muda (`born`, `stats.since`, `L.since`, `L.xp0`, existência de `stats` e `L`). Se o save daqui trocou algum, vale a cópia da nuvem (como lacre quebrado). Não vale quando a nuvem é mais nova ou há ajuste/recomeço ainda não enviado.
- **Hora da nuvem:** `conferirHora()` compara `agora()` com o `updateTime` que o Firestore devolve ao salvar; mais de 10 min de diferença acerta o relógio e marca `relogio`.
- **Painel:** `conferirFotos()` lê as fotos do dia e usa o `updateTime` (hora do servidor): foto gravada em outro dia, datas fixas que mudaram e ganho acima de `MAXDIA` por dia real viram alerta. Também compara o `at` da lista com o `updateTime` do documento.
- **Relógio:** use sempre `agora()` (hora do servidor da própria página) nas regras. O "dia" é UTC-3 (`diaTexto`, `dayKey`).
- **Regras dentro da ação:** nível, temporada, vaga, preço e quantidade são conferidos na função, não só no botão.
- **Dados de outros** (visita, ajudas, painel): sempre normalizados na entrada e escapados na saída.
- **CSP:** por `<meta>` nas duas páginas. Host novo precisa entrar em `connect-src`; script inline não roda.

## Testes
- **Não há ganchos de teste nem modo rápido no código de produção, e não crie nenhum.** Quem precisa de acesso interno injeta o gancho na cópia em memória.
- O laboratório fica fora do repositório (pasta `lab-seguranca` da sessão): `node servidor.js` (http://127.0.0.1:8787, Firebase simulado, chaves de teste) e `node --test testes.js`. Nunca teste contra o Firebase real.

## Pendências e ideias
- Proteção definitiva das moedas: só com um servidor. As regras do Firestore já estão publicadas (29/12/2026): saves sem listagem; ajustes, banidos, chaves e cópias só para o admin. Se as chaves do admin mudarem, troque também o selo na regra de `fazendinha_escrow`, no console.
- Possível "Loja de moedas" com chave Pix. As vendas são pessoais e as moedas são enviadas pelo painel.
