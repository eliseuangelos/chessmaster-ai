# ChessMaster AI — núcleo de análise (Fase 1)

Estação de análise de xadrez em **um único arquivo HTML**. O Stockfish 19 roda no seu navegador (WebAssembly, em um Web Worker):
nenhuma posição é enviada a servidores.

**O que faz:** tabuleiro com peças em SVG, clique e arrastar (com animação), barra de avaliação, histórico em linhas numeradas, editor de posição com validação, FEN e PGN (importar/exportar),
melhor jogada e alternativas (MultiPV) com setas, avaliação normalizada, mate forçado, probabilidades V/E/D quando o motor as informa,
prévia de variantes, cache por posição e nível de análise, tema escuro e claro.

O tabuleiro nunca ocupa mais de 80% da altura da janela (variável `--bs` no CSS), e a barra de ferramentas troca texto por ícones quando falta espaço.

## Rodar localmente
1. Abra o `index.html` no navegador (Chrome, Edge, Firefox ou Safari atuais). Não precisa instalar nada.
2. Se o motor não iniciar ao abrir direto do disco (`file://`), sirva a pasta:
   `python3 -m http.server 8080` e acesse http://localhost:8080 (ou `npx serve .`).

O cartão "Motor" mostra o estado. Se o WebAssembly estiver bloqueado, a página tenta o modo asm.js (bem mais lento e fraco) e, se também falhar, informa o erro.

## Publicar no GitHub Pages
```bash
git init
git add .
git commit -m "ChessMaster AI"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/chessmaster-ai.git
git push -u origin main
```
No GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
Em cerca de um minuto o site fica em `https://SEU-USUARIO.github.io/chessmaster-ai/`. O `index.html` (~7 MB) já vem pronto, não há etapa de build no deploy.

## Reconstruir e testar (opcional)
Requer Node 18+ (testado no Node 22).
```bash
npm ci          # instala stockfish 19.0.1, chess.js 1.4.0 e jsdom (só para build e testes)
npm run build   # regenera index.html a partir de src/template.html
npm test        # 36 verificações com o Stockfish real + teste dos Workers (WASM e asm.js)
```
Os testes rodam num DOM simulado (jsdom) e num escopo que imita um Worker. Eles **não substituem** testar em navegadores reais. A interface também foi conferida em Chromium real (desktop, tablet e celular, tema escuro e claro), com o motor rodando via `file://`.

## Estrutura
| Arquivo | Para quê |
| --- | --- |
| `index.html` | App pronto (motor e chess.js embutidos). É o que você abre ou publica. |
| `src/template.html` | Código da interface e do controlador UCI, sem o motor. Edite aqui. |
| `build.js` | Junta template, Stockfish.js, chess.js e as peças SVG em `index.html`. |
| `assets/pieces/cburnett/` | Peças SVG (GPLv2+, veja `THIRD_PARTY_NOTICES.md`). |
| `tests/` | Testes de ponta a ponta e dos Workers. |
| `LICENSE`, `THIRD_PARTY_NOTICES.md` | Licenças. Mantenha-os ao publicar. |

## Privacidade e uso responsável
Tudo roda localmente. A única requisição externa é a fonte Instrument Sans do Google Fonts; para ficar 100% offline, apague a linha
`<link rel="stylesheet" href="https://fonts.googleapis.com/...">` em `src/template.html` e rode `npm run build`.
Use para estudo, treino e revisão de partidas concluídas, nunca em partidas em andamento ou torneios que proíbam motores.

## Limitações conhecidas
- Só a linha principal: jogar a partir de um lance anterior apaga os lances seguintes (sem variantes na partida).
- Motor "lite" de 1 thread: roda em qualquer hospedagem estática, mas é bem mais fraco que o Stockfish completo.
  O motor com várias threads exige cabeçalhos COOP/COEP, que o GitHub Pages não permite configurar.
- O editor só aceita posições legais (não há modo de composição de problemas).
- Ainda não há: treinador com explicações em texto, análise tática, revisão completa de partidas, explorador de aberturas, contas e banco de dados.

## Licença
O `index.html` embute o Stockfish (GPL-3.0), então o conjunto é distribuído sob **GPL-3.0-or-later** (veja `LICENSE`).
Ao publicar, mantenha `LICENSE` e `THIRD_PARTY_NOTICES.md` no repositório: eles apontam o código-fonte correspondente do motor.
