// Teste de ponta a ponta: carrega index.html num DOM simulado (jsdom) e liga o Worker ao Stockfish 19 real (Node).
// Cobre: UCI, MultiPV, WDL, jogadas, navegação, proteção contra resultados antigos, mate, editor, FEN, PGN e cache.
const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path'),sf=require('stockfish');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  ok  ':' FALHA ')+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://t.local/',beforeParse(w){
 w.TextDecoder=TextDecoder;w.WebAssembly=WebAssembly;w.URL.createObjectURL=()=>'blob:x';
 // Worker simulado e assíncrono (como um Worker de verdade), ligado ao motor real
 w.Worker=class{
  constructor(){this.e=sf('lite-single',l=>setTimeout(()=>this.onmessage&&this.onmessage({data:l}),0))}
  postMessage(c){setTimeout(()=>this.e.processCommand(c),0)}
  terminate(){try{this.e.terminate()}catch(e){}}
 }}});
const W=dom.window,D=W.document,$=s=>D.querySelector(s),ev=s=>W.eval(s);
const until=async(f,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(e){}await sleep(100)}return false};
const click=s=>$(`[data-s="${s}"]`).click();
const idle=()=>ev('E.st')==='idle'&&ev('!E.next')&&ev('S.fen')===ev('fens[idx]')&&ev('Object.keys(S.res).length')>0;
(async()=>{
 console.log('1) inicialização UCI e primeira análise');
 ok(await until(()=>ev('E.st')==='idle'),'motor chegou a uciok/readyok');
 ok(/Stockfish 19/.test(ev('E.name')),'id name = '+ev('E.name'));
 ok(await until(idle),'análise da posição inicial concluída (prof. '+ev('S.inf.depth')+')');
 ok(D.querySelectorAll('.cd').length===3,'3 variantes (MultiPV) exibidas');
 ok(D.querySelectorAll('#ar line').length===3,'3 setas desenhadas');
 console.log('     melhor jogada inicial:',ev('S.res[1].pv[0]'),'| eval',$('#ev').textContent,'|',$('#vd').textContent);
 ok(/Brancas.*empate.*pretas/.test($('#wd').textContent)&&!$('#wdl').hidden,'WDL: '+$('#wd').textContent);
 ok(D.querySelectorAll('.sq .p[class*="pc-"]').length===32,'32 peças desenhadas com SVG (classes pc-*)');
 ok(/\d/.test($('#et').textContent)&&$('#chip').className.includes('ready'),'barra de avaliação com valor e status do motor: '+$('#et').textContent+' / '+$('#chipt').textContent);
 ok(/Pretas/.test($('#pt').textContent)&&/Brancas/.test($('#pb2').textContent)&&/você/.test($('#pb2').textContent),'faixas dos jogadores com marcação de "você"');
 console.log('2) jogar e4, resposta e5, navegar');
 click('e2');ok(D.querySelectorAll('.sq.mv').length===2,'e2 mostra 2 destinos legais');click('e4');
 ok(ev('sans.join(" ")')==='e4'&&ev('idx')===1,'lance e4 registrado');
 click('e7');click('e5');ok(ev('sans.join(" ")')==='e4 e5','resposta e5 registrada');
 ok(D.querySelectorAll('#hist .r').length===1&&D.querySelectorAll('#hist .m').length===2,'histórico em linhas numeradas (1. e4 e5)');
 ok(await until(idle),'nova análise aplicada à posição atual');
 const f=ev('fens[idx]'),mv=ev('S.res[1].pv[0]');
 ok(ev(`new Chess("${f}").moves({verbose:true}).some(m=>m.from+m.to==="${mv}")`),'melhor jogada '+mv+' é legal na posição atual (sem resultado velho)');
 $('[data-g=p]').click();ok(ev('idx')===1,'voltar um lance');$('[data-g=n]').click();ok(ev('idx')===2,'avançar');
 console.log('3) lance ilegal e proteção contra resultados antigos');
 click('d2');click('d5');ok(/ilegal/i.test($('#msg').textContent),'mensagem: '+$('#msg').textContent);
 for(let i=0;i<4;i++){$('[data-g=p]').click();$('[data-g=n]').click()}$('[data-g=s]').click();$('[data-g=e]').click();
 ok(await until(idle),'após navegação rápida, a análise final voltou');
 ok(ev('S.fen')===ev('fens[idx]'),'resultado associado à FEN correta');
 console.log('4) mate forçado e perspectiva');
 $('#fen').value='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1';$('#fenok').click();ok(await until(idle),'analisou mate em 1 (brancas)');
 ok(ev('S.res[1].mate')===1&&ev('S.res[1].pv[0]')==='a1a8',`mate +1 com ${ev('S.res[1].pv[0]')} | painel: ${$('#ev').textContent} / ${$('#vd').textContent}`);
 $('#fen').value='6k1/5ppp/8/8/8/8/r4PPP/6K1 b - - 0 1';$('#fenok').click();ok(await until(idle),'analisou mate em 1 (pretas)');
 ok(ev('S.res[1].mate')===-1&&/−M1/.test($('#ev').textContent),`perspectiva das brancas: ${$('#ev').textContent} | ${$('#vd').textContent}`);
 $('#me [data-me=b]').click();ok(/a seu favor/.test($('#vd').textContent),'jogando de pretas: '+$('#vd').textContent);
 $('.pv b').click();ok(ev('!!prev'),'clicar na variante abre prévia sem mexer na partida');ok(ev('fens.length')===1&&ev('idx')===0,'partida original intacta');$('#px').click();
 console.log('5) editor, validação, FEN/PGN, cache');
 $('#ed').click();$('#eclr').click();$('#eok').click();ok(/exatamente um rei/.test($('#msg').textContent),'validação: '+$('#msg').textContent);
 $('#pal [data-p=wk]').click();click('e1');$('#pal [data-p=bk]').click();click('e8');$('#pal [data-p=wq]').click();click('d1');
 $('#ts').value='w';$('#eok').click();ok(ev('edit')===false&&ev('fens[0]').startsWith('4k3/8/8/8/8/8/8/3QK3 w'),'posição personalizada aplicada: '+ev('fens[0]'));
 $('#fen').value='r3k3/8/8/8/8/8/8/4K3 w KQkq - 0 1';$('#fenok').click();ok(/roque/.test($('#msg').textContent),'roque inconsistente: '+$('#msg').textContent);
 $('#pgn').value='1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';$('#pgnok').click();ok(ev('sans.length')===6,'PGN importado: '+ev('sans.join(" ")'));
 $('#pgn').value='';$('#pgnex').click();ok(/1\. e4 e5 2\. Nf3 Nc6 3\. Bb5 a6/.test($('#pgn').value),'PGN exportado');
 $('[data-g=e]').click();await until(idle);const n=ev('S.cache.size');$('[data-g=p]').click();$('[data-g=n]').click();ok(await until(idle)&&ev('S.cache.size')===n,'posição já analisada reaproveita o cache (tamanho '+n+')');
 console.log('6) promoção');
 $('#fen').value='8/P6k/8/8/8/8/8/K7 w - - 0 1';$('#fenok').click();click('a7');click('a8');
 ok(!$('#pr').hidden&&$('#pr').querySelectorAll('button').length===4,'seletor de promoção com 4 peças');$('#pr [data-t=q]').click();
 ok(ev('sans.join(" ")')==='a8=Q'&&$('#pr').hidden,'promoção a8=Q registrada e seletor fechado');
 ok(ev('E.st')!=='err','sem erros do motor');
 console.log(`\n${pass} ok, ${fail} falhas`);process.exit(fail?1:0)})().catch(e=>{console.error('ERRO',e);process.exit(2)});
