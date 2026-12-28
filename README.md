# Jogos entre amigos

Bookmarklet que abre uma janela flutuante (mover, redimensionar, minimizar) com um menu lateral de jogos:

| Jogo | Jogadores | Como |
|---|---|---|
| Dominó | 2 a 4 | online, código de sala |
| Damas (regras brasileiras) | 2 | online ou no mesmo computador |
| Xadrez | 2 | online ou no mesmo computador |
| Sinuca (bola 8, mira assistida) | 2 | online, no mesmo computador ou contra a máquina |
| Ludo (mesa redonda, dado arremessado) | 2 a 4 | online ou contra a máquina |
| Barreiras (bloqueio 9×9) | 2 | online ou contra a máquina |
| Batalha Naval | 2 | online ou contra a máquina |
| Bombardeio (tempo real) | 2 a 4 | online ou contra a máquina |
| Poker (Texas Hold'em) | 2 a 8 | online ou contra a máquina |
| Stop / Adedonha | 2 a 8 | online |
| Desenha e Adivinha | 2 a 8 | online |
| Sudoku | 1 | solo |
| Campo Minado | 1 | solo |
| Pintar (por números ou livre) | 1 | solo |
| Uno | 2 a 6 | online, código de sala |
| Paciência (Klondike) | 1 | sozinho, com desfazer |

Dá para **jogar contra a máquina** (Dominó, Damas, Xadrez e Uno, em 3 níveis) ou usar máquinas para preencher vagas numa sala online.

A conexão online é direta entre os navegadores (PeerJS/WebRTC); quem cria a sala hospeda a partida.

## Instalar

Crie um favorito e cole isto no campo de URL:

```
javascript:(function(){var d=document,L=function(v){var s=d.createElement('script');s.src='https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@'+v+'/domino.min.js';s.onerror=function(){alert('Dominó: esta página bloqueou o jogo. Abra uma aba about:blank e clique no favorito de novo.')};(d.head||d.documentElement).appendChild(s)};fetch('https://api.github.com/repos/ToinDoJegue/domino/commits/main').then(function(r){return r.json()}).then(function(j){L(j.sha||'main')},function(){L('main')})})()
```

Ou abra o `index.html` e arraste o botão para a barra de favoritos.

## Jogar

1. Abra uma aba em branco (`about:blank`) e clique no favorito.
2. Escolha o jogo no menu lateral. Um jogador clica em **Criar sala** e manda o código de 5 letras.
3. Os outros clicam no favorito, digitam o código e entram.

O favorito só carrega o `domino.js` deste repositório via jsDelivr, então qualquer alteração aqui chega pra todo mundo (o favorito sempre pega o último commit da `main`).

## Página do jogo (salva ranking e preferências)

Numa aba `about:blank` o navegador não deixa salvar dados. Para o ranking de confrontos, o nome e a partida de Paciência ficarem salvos, jogue por `jogar.html` no GitHub Pages deste repositório: https://toindojegue.github.io/domino/jogar.html

## Créditos dos desenhos

O jogo **Pintar** monta as cenas com os desenhos do [Twemoji](https://github.com/jdecked/twemoji) (gráficos sob licença CC-BY 4.0, © Twitter, Inc. e colaboradores). Os desenhos ficam em `pintar.json`.

## Nas salas

Chat e reações, placar acumulado da sala, volta automática para o mesmo lugar se a conexão cair (a máquina joga enquanto isso) e ❓ Como jogar em todos os jogos.

## Créditos do Bombardeio

Personagens e explosões: pacotes "Shape Characters" e "Explosion Pack" de [Kenney](https://www.kenney.nl), licença CC0 (domínio público). Arquivo: `assets/bombardeio-sprites.png`.
