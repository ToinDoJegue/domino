# Dominó entre amigos

Dominó multiplayer (2 a 4 jogadores) que roda como bookmarklet, com sala por código de convite. A conexão é direta entre os navegadores (PeerJS/WebRTC).

## Instalar

Crie um favorito e cole isto no campo de URL:

```
javascript:(function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/ToinDoJegue/domino@main/domino.min.js';s.onerror=function(){alert('Dominó: esta página bloqueou o jogo. Abra uma aba about:blank e clique no favorito de novo.')};(document.head||document.documentElement).appendChild(s)})()
```

Ou abra o `index.html` e arraste o botão para a barra de favoritos.

## Jogar

1. Abra uma aba em branco (`about:blank`) e clique no favorito.
2. Um jogador clica em **Criar sala** e manda o código de 5 letras.
3. Os outros clicam no favorito, digitam o código e entram.

O favorito só carrega o `domino.js` deste repositório via jsDelivr, então qualquer alteração aqui chega pra todo mundo (o jsDelivr pode levar até 12h para atualizar o cache do `@main`).
