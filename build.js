#!/usr/bin/env node
// Gera index.html = src/template.html + Stockfish 19.0.1 (Stockfish.js) + chess.js 1.4.0, tudo embutido.
// Os arquivos do motor são copiados sem alteração de node_modules/stockfish/bin.
// As peças SVG (cburnett) vêm de assets/pieces/cburnett e viram CSS com data URIs.
const fs = require('fs'), path = require('path');
const root = __dirname, mod = p => path.join(root, 'node_modules', p);
const b64 = p => fs.readFileSync(mod(p)).toString('base64');
const chess = fs.readFileSync(mod('chess.js/dist/cjs/chess.js'), 'utf8').replace(/\/\/# sourceMappingURL.*/, '');
const data = [
  ['dwasm', 'stockfish/bin/stockfish-19-lite-single.wasm'],
  ['djs',   'stockfish/bin/stockfish-19-lite-single.js'],
  ['dasm',  'stockfish/bin/stockfish-19-asm.js'],
].map(([id, p]) => `<script type="text/plain" id="${id}">${b64(p)}</script>`).join('');
const pieces = ['wK','wQ','wR','wB','wN','wP','bK','bQ','bR','bB','bN','bP']
  .map(k => `.pc-${k}{background-image:url("data:image/svg+xml;base64,${fs.readFileSync(path.join(root, 'assets', 'pieces', 'cburnett', k + '.svg')).toString('base64')}")}`).join('\n');
const header = `<!--
  ChessMaster AI, núcleo de análise (Fase 1).
  SPDX-License-Identifier: GPL-3.0-or-later
  Este arquivo embute o Stockfish 19 (Stockfish.js 19.0.1, GPL-3.0), o chess.js 1.4.0 (BSD-2-Clause) e as peças cburnett (GPLv2+).
  Licença completa e código-fonte correspondente: arquivos LICENSE, THIRD_PARTY_NOTICES.md e src/ do repositório,
  além de https://github.com/official-stockfish/Stockfish e https://github.com/nmrugg/stockfish.js
-->
`;
let html = fs.readFileSync(path.join(root, 'src', 'template.html'), 'utf8');
html = html
  .replace('/*CHESSJS*/', () => 'var Chess=(function(){var module={exports:{}},exports=module.exports;' + chess + ';return module.exports.Chess})();')
  .replace('<!--DATA-->', () => data)
  .replace('/*PIECES*/', () => pieces)
  .replace(/^<!doctype html>\n/i, m => m + header);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('index.html gerado: ' + (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB');
