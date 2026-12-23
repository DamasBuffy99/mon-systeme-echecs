// node ligne.js fichier.txt : chaque ligne « fen | coup coup coup » (SAN anglais) -> évaluation (Blancs) et 3 meilleurs coups à chaque étape
const fs=require('fs'),vm=require('vm'),path=require('path'),{analyse}=require('./sf');
const rgl=fs.readFileSync(path.join(__dirname,'../src/moteur.js'),'utf8'),app=fs.readFileSync(path.join(__dirname,'../src/app.js'),'utf8');
const ctx={console};vm.createContext(ctx);vm.runInContext(rgl+app.slice(0,app.indexOf('/* ============ COMPILATION'))+`
function seq(fen,ms){const e=new Engine(fen),o=[[fen,'']];for(const m of ms){const x=findSan(e,m);if(!x){o.push([null,'ILLEGAL '+m]);break;}e.doMove(x.r,x.c,x.m);o.push([e.fen(),x.san]);}return o;}
function uci(fen,us){const e=new Engine(fen),o=[];for(const u of us){const [r,c]=rc(u.slice(0,2));const m=e.legalMoves(r,c).find(m=>sq(m[0],m[1])===u.slice(2,4));if(!m)break;if(u[4]){m[2]=m[2]||'';m[3]=e.turn==='w'?u[4].toUpperCase():u[4];}o.push(e.san(r,c,m));e.doMove(r,c,m);}return o.join(' ');}`,ctx);
(async()=>{const L=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>l.trim()&&l[0]!=='#').map(l=>{const [f,m]=l.split('|');return ctx.seq(f.trim(),(m||'').trim().split(/\s+/).filter(Boolean));});
const R=await analyse(L.flat().map(x=>x[0]).filter(Boolean),{nodes:90000,multipv:3});
L.forEach(l=>{console.log('\n'+l[0][0]);l.forEach(([f,s])=>{if(!f)return console.log('  ',s);const w=f.split(' ')[1]==='w'?1:-1;const r=R[f]||[];console.log('  ',(s||'départ').padEnd(8),r.map((x,i)=>(x.mate!==undefined?'M'+x.mate*w:(x.cp*w/100).toFixed(1))+' '+ctx.uci(f,x.pv.slice(0,i?2:6))).join('  |  '));});});})();
