# Jogos entre amigos

Bookmarklet que abre uma janela flutuante (mover, redimensionar, minimizar) com um menu lateral de jogos:

| Jogo | Jogadores | Como |
|---|---|---|
| Dominó | 2 a 4 | online, código de sala |
| Damas (regras brasileiras) | 2 | online ou no mesmo computador |
| Xadrez | 2 | online ou no mesmo computador |
| Sinuca (bola 8, mira assistida) | 2 | online, no mesmo computador ou contra a máquina |
| Uno | 2 a 6 | online, código de sala |
| Paciência (Klondike) | 1 | sozinho, com desfazer |

Dá para **jogar contra a máquina** (Dominó, Damas, Xadrez e Uno, em 3 níveis) ou usar máquinas para preencher vagas numa sala online.

A conexão online é direta entre os navegadores (PeerJS/WebRTC); quem cria a sala hospeda a partida.

## Instalar

Crie um favorito e cole isto no campo de URL:

```
javascript:(function(){var P='https://toindojegue.github.io/domino/jogar.html',d=document,C='https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@';if(location.origin==='null'||location.protocol==='about:'){location.href=P;return}var A=function(){window.open(P,'jogosBR','width=1000,height=720')};var T=function(u){if(!u.length)return A();var s=d.createElement('script');s.src=u[0];s.onerror=function(){s.remove();T(u.slice(1))};(d.head||d.documentElement).appendChild(s)};var L=function(v){T([C+v+'/domino.min.js',C+v+'/domino.js',C+'main/domino.min.js'])};try{fetch('https://api.github.com/repos/ToinDoJegue/domino/commits/main').then(function(r){return r.json()}).then(function(j){L(j.sha||'main')},function(){L('main')})}catch(e){L('main')}})()
```

Ou abra o `index.html` e arraste o botão para a barra de favoritos.

## Jogar

1. Abra uma aba em branco (`about:blank`) e clique no favorito.
2. Escolha o jogo no menu lateral. Um jogador clica em **Criar sala** e manda o código de 5 letras.
3. Os outros clicam no favorito, digitam o código e entram.

O favorito só carrega o `domino.js` deste repositório via jsDelivr, então qualquer alteração aqui chega pra todo mundo (o favorito sempre pega o último commit da `main`).

## Página do jogo (salva ranking e preferências)

Numa aba `about:blank` o navegador não deixa salvar dados. Para o ranking de confrontos, o nome e a partida de Paciência ficarem salvos, jogue por `jogar.html` no GitHub Pages deste repositório: https://toindojegue.github.io/domino/jogar.html
