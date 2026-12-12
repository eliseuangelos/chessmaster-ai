// Executa o código-fonte dos Workers gerados pela página (WASM com fetch embutido e fallback asm.js)
// num escopo isolado que imita um WorkerGlobalScope, com o Stockfish real. Posição: mate em 1 (Ra8#).
const vm=require('vm'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const get=id=>html.match(new RegExp(`id="${id}">([^<]+)<`))[1],dec=b=>Buffer.from(b,'base64').toString('utf8');
const SRC={wasm:`self.fetch=()=>Promise.resolve(new Response(Uint8Array.from(atob(${JSON.stringify(get('dwasm'))}),c=>c.charCodeAt(0)),{headers:{'Content-Type':'application/wasm'}}));`+dec(get('djs')),asm:dec(get('dasm'))};
async function run(kind,depth){const out=[],t0=Date.now(),c={WebAssembly,Response,Headers,ReadableStream,TextDecoder,TextEncoder,atob,btoa,setTimeout,clearTimeout,setInterval,performance,crypto:globalThis.crypto,console,URL,Date,Uint8Array,ArrayBuffer,Promise,Math,JSON,Error,Object,Array,String,Number};
 c.self=c;c.postMessage=m=>out.push(m);c.onmessage=null;c.location={hash:'',origin:'null',pathname:'/w',href:'blob:null/w'};c.close=()=>{};
 vm.createContext(c);vm.runInContext(SRC[kind],c);
 const send=s=>{const f=c.onmessage;if(!f)throw new Error('onmessage ausente');f({data:s})},until=async(f,ms)=>{while(Date.now()-t0<ms){if(f())return 1;await new Promise(r=>setTimeout(r,50))}return 0};
 send('uci');const u=await until(()=>out.includes('uciok'),40000);
 send('isready');const r=await until(()=>out.includes('readyok'),40000);
 send('position fen 6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');send('go depth '+depth);const b=await until(()=>out.some(l=>typeof l==='string'&&l.startsWith('bestmove')),60000);
 const best=out.find(l=>typeof l==='string'&&l.startsWith('bestmove')),mate=out.filter(l=>/score mate/.test(l)).pop();
 const good=!!(u&&r&&b&&best.startsWith('bestmove a1a8')&&/score mate 1 /.test(mate||''));
 console.log((good?'  ok  ':' FALHA ')+kind+' | uciok '+!!u+' | readyok '+!!r+' | '+best+' | '+(mate||'').slice(0,58)+' | '+(Date.now()-t0)+' ms');return good}
(async()=>{const a=await run('wasm',12),b=await run('asm',8);process.exit(a&&b?0:1)})().catch(e=>{console.log('ERRO',String(e).slice(0,300));process.exit(2)});
