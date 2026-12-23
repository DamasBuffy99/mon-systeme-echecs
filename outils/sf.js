// Pool Stockfish (UCI) + cache disque.  analyse([fen], {nodes,multipv}) -> {fen:[{cp,mate,pv}]}  (score du point de vue du camp au trait)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const BIN=path.join(__dirname,'node_modules/stockfish/bin/stockfish-19-single.js');
const CACHE=path.join(__dirname,'cache-sf.json');
function worker(multipv){
  const p=spawn(process.execPath,[BIN],{stdio:['pipe','pipe','ignore']});let buf='',on=null;
  p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(on)on(l);}});
  let cur='';p.on('exit',c=>{if(cur!=='fin'){console.error('❌ moteur arrêté (code '+c+') sur : '+cur+' — position illégale ?');process.exit(1);}});
  const send=s=>p.stdin.write(s+'\n');
  const until=t=>new Promise(r=>{on=l=>{if(l.startsWith(t)){on=null;r(l);}};});
  return {async init(){let u=until('uciok');send('uci');await u;send('setoption name MultiPV value '+multipv);send('setoption name Hash value 32');u=until('readyok');send('isready');await u;},
    go(fen,nodes){cur=fen;return new Promise(r=>{const pv=[];on=l=>{if(l.startsWith('info')&&l.includes(' pv ')&&!/upperbound|lowerbound/.test(l)){const k=+(l.match(/multipv (\d+)/)||[0,1])[1],s=l.match(/score (cp|mate) (-?\d+)/);pv[k-1]={[s[1]]:+s[2],pv:l.split(' pv ')[1].split(' ').slice(0,8)};}else if(l.startsWith('bestmove')){on=null;r(pv);}};send('position fen '+fen);send('go nodes '+nodes);});},
    quit(){cur='fin';p.kill();}};
}
async function analyse(fens,{nodes=250000,multipv=1}={}){
  let c={};try{c=JSON.parse(fs.readFileSync(CACHE,'utf8'));}catch(e){}
  const key=f=>nodes+'|'+multipv+'|'+f;
  const todo=[...new Set(fens)].filter(f=>!c[key(f)]);
  const n=Math.min(todo.length,Math.max(1,Math.min(6,os.cpus().length-2,Math.floor(os.freemem()/4.5e8))));
  let k=0;const put=()=>{let d={};try{d=JSON.parse(fs.readFileSync(CACHE,'utf8'));}catch(e){}fs.writeFileSync(CACHE,JSON.stringify(Object.assign(d,c)));}; // fusion : deux outils peuvent tourner ensemble
  if(todo.length>40)console.error(todo.length+' positions à analyser, '+n+' moteurs');
  await Promise.all(Array.from({length:n},async()=>{const w=worker(multipv);await w.init();while(todo.length){const f=todo.pop();c[key(f)]=await w.go(f,nodes);if(++k%40===0)put();}w.quit();}));
  put();
  const o={};fens.forEach(f=>o[f]=c[key(f)]);return o;
}
module.exports={analyse};
