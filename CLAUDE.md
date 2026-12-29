# Jogos entre amigos — contexto para o Claude Code

**Responda sempre em português (Brasil).** O dono do projeto (ToinDoJegue) reclama quando a resposta vem em inglês.

## O que é
- **Hub de jogos via bookmarklet** (`domino.js` → `domino.min.js`). Uma única janela flutuante em Shadow DOM com 17 jogos: Fazendinha (link externo, selo NEW), Dominó, Damas, Xadrez, Sinuca, Ludo, Barreiras, Batalha Naval, Bombardeio, Poker, Uno, Stop, Desenha e Adivinha, Paciência, Sudoku, Campo Minado e Pintar.
- **Fazendinha** (`fazenda.html` + `fazenda.js`): página própria em https://toindojegue.github.io/domino/fazenda.html.
- **Painel do admin** (`admin.html`): https://toindojegue.github.io/domino/admin.html.

## Regras do dono (não quebrar)
- **Não mudar o bookmarklet.** Ele busca o SHA mais novo de `main` na API do GitHub e carrega `domino.min.js` pelo jsDelivr. Basta dar push.
- **Arte e nomes próprios:** sem marcas nem arte copiada. Só nomes próprios (Barreiras, Bombardeio, Fazendinha) e desenho feito em código ou CC0 (Kenney, ver `assets/CREDITOS.txt`).
- **Não fazer salas fixas 1–4 com líder de sala.**
- **Quando ele disser "não altere nada até eu aprovar"**, mostre uma prévia (arquivos fora do repo) e espere o "pode publicar".
- **Peça permissão antes de mudanças grandes ou ambíguas.** Correções e pedidos claros podem ser feitos direto.

## Publicar
- **Minificar:** `npx -y terser@5 domino.js -c -m -o domino.min.js`.
- **Commit e push:** `git -c user.name="ToinDoJegue" -c user.email="ToinDoJegue@users.noreply.github.com" commit -m "..."` e depois `git -c push.negotiate=true push`.
- **Versão da Fazendinha:** a cada versão, troque `VERSION` em `fazenda.js` e o `?v=` do `<script src="fazenda.js?v=...">` em `fazenda.html`. Acrescente também uma entrada em **📝 Notas de atualização**, no modal ❓ do `fazenda.html`. Versão atual: **2026.12.29.12**.
- **Cache:** o hub abre a fazenda com `?v=<tempo>`, então as atualizações chegam sem precisar limpar o cache.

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
- **Chaves do admin fixadas:** `ADMIN_KEYS` em `fazenda.js` e `PINNED_FP = '10705a2faac01ccc'` em `admin.html`. Se o admin recriar as chaves, ele manda um selo novo (`FZADMIN1:...`) para fixar de novo.

## Painel do admin (`admin.html`)
- **Entrada:** só o email `celso.ppjunior@gmail.com`, com a senha do painel, que tranca as chaves. O login com confirmação por email (`EMAIL_AUTH`) está desligado até o dono ativar Email/Senha no Firebase.
- **Ajustes assinados:**
  - moedas (dar, tirar, definir);
  - itens, celeiro e enfeites;
  - nível e nome;
  - limpar alertas;
  - ⏪ voltar para o começo de um dia.
- **Recuperar conta:** abre a cópia trancada do código do jogador.
- **Auditoria completa** (ver `audit()`), mais 🚫 banir e desbanir.

## Testes
- Usam Playwright com Firebase simulado por interceptação de rotas e um broker MQTT local (aedes, em `ws://localhost:8899`).
- Ganchos de teste: `window.__fzTest`, `__fzCloud`, `__fzBrokers`, `__fzAdminKeys`, `__fzNow` e o objeto `window.__fz`.
- Os scripts de teste ficaram fora do repositório, na sessão antiga. Recrie conforme precisar.

## Pendências e ideias
- Ativar Email/Senha no Firebase e religar `EMAIL_AUTH` no painel.
- Proteção definitiva das moedas: regras do Firestore (o dono ainda não tem acesso ao console) ou um servidor.
- Possível "Loja de moedas" com chave Pix. As vendas são pessoais e as moedas são enviadas pelo painel.
