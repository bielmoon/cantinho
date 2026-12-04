# Cantinho

Um jogo calmo de desempacotar e decorar um quarto, feito com Three.js e direto no navegador. Sem pontuação, sem tempo: abra as caixas e arrume tudo do seu jeito.

- 45 itens em 5 caixas (escritório, eletrônicos, decoração, essenciais, aconchego)
- gavetas que abrem (e levam os itens junto), quadros e pôsteres na parede
- luzes, telas, rádio, toca-discos, aquário e outros itens que respondem ao toque
- nada atravessa nada: encaixe magnético leve, empilhamento onde faz sentido
- salva sozinho no navegador

## Jogar

Abra o link do GitHub Pages do repositório. No celular, use **Adicionar à tela inicial** para instalar como app (funciona offline depois da primeira visita).

### PC

| ação | comando |
|---|---|
| abrir caixa / tirar item | clique na caixa |
| pousar | clique no lugar |
| mover item | clique ou arraste |
| girar item | scroll ou Q / E |
| zoom | ctrl + scroll |
| girar câmera | botão direito e arraste |
| recentrar | F |
| devolver item | Esc |

### Celular

| ação | gesto |
|---|---|
| abrir caixa | toque |
| tirar item | toque, ou arraste a caixa aberta |
| pousar | arraste até o lugar e solte |
| girar item | botões ⟲ ⟳ |
| zoom | pinça com dois dedos |
| girar câmera | torcer dois dedos |
| inclinar / mover vista | arrastar com dois dedos |

## Rodar localmente

Precisa só de um servidor estático:

```
python -m http.server 5179
```

e abra http://localhost:5179.

## Uma versão para PC e celular

É um código só. Cada push na branch `main` publica no GitHub Pages, e o PC e o celular pegam a versão nova na próxima abertura (o service worker busca sempre da rede primeiro e usa o cache só quando está offline). A versão aparece ao lado do contador de itens; atualize `CANTINHO_VERSION` em `index.html` a cada lançamento.

## Estrutura

- `index.html`: interface, estilos, manifesto e registro do service worker
- `js/core.js`: renderizador, câmera, luzes e o estilo visual (toon, contornos irregulares, texturas pintadas)
- `js/room.js`: o quarto, os móveis, as superfícies e as gavetas
- `js/items1.js`, `js/items2.js`: os itens
- `js/game.js`: caixas, encaixe, colisão, controles (mouse e toque) e salvamento
- `js/audio.js`: sons e música sintetizados com WebAudio
- `sw.js`, `manifest.webmanifest`, `icons/`: app instalável
