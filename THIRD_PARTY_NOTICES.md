# Avisos de terceiros

O `index.html` embute os componentes abaixo. Os arquivos do motor são copiados **sem alteração** do pacote npm `stockfish@19.0.1`
(veja `build.js`); o hash de integridade de cada pacote fica no `package-lock.json`.

## Stockfish 19 e Stockfish.js 19.0.1 (GPL-3.0)
- Motor: Stockfish, © os autores do Stockfish (arquivo AUTHORS do projeto). Licença GNU GPL v3 ou posterior.
  Código-fonte: https://github.com/official-stockfish/Stockfish
- Porte para JavaScript/WebAssembly: Stockfish.js, © Nathan Rugg. Licença GNU GPL v3.
  Código-fonte: https://github.com/nmrugg/stockfish.js (tag v19.0.1) e pacote https://www.npmjs.com/package/stockfish
- Arquivos embutidos: `stockfish-19-lite-single.js`, `stockfish-19-lite-single.wasm` e `stockfish-19-asm.js`.
- O texto completo da licença está em `LICENSE`. Por embutir o motor, o `index.html` como um todo é distribuído sob GPL-3.0-or-later:
  quem receber o arquivo pode pedir/obter o código-fonte correspondente, que é este repositório (template e script de build) mais os repositórios acima.

## chess.js 1.4.0 (BSD-2-Clause)
https://github.com/jhlywa/chess.js

```
Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
```

## Peças de xadrez cburnett (GPLv2 ou posterior)
© Colin M.L. Burnett, conforme distribuídas pelo Lichess: https://github.com/lichess-org/lila/tree/master/public/piece/cburnett
Os 12 arquivos SVG estão em `assets/pieces/cburnett/` e são embutidos no `index.html` como CSS (data URIs) pelo `build.js`.
A licença GPLv2+ é compatível com a distribuição do conjunto sob GPL-3.0-or-later.

## Instrument Sans e Fraunces (SIL Open Font License 1.1), opcionais
Carregadas do Google Fonts. É a única requisição externa da página; sem rede, o navegador usa as fontes do sistema.
