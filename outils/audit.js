// node audit.js [prefixe] : contrôle de TOUS les coups et exercices par Stockfish (résultats en cache)
const fs=require('fs'),vm=require('vm'),path=require('path'),{analyse}=require('./sf');
const S=path.join(__dirname,'../src'),rd=f=>fs.readFileSync(path.join(S,f),'utf8');
const rgl=fs.readFileSync(path.join(__dirname,'../src/moteur.js'),'utf8'),app=rd('app.js');
const files=fs.readdirSync(S).filter(f=>/^course\d+\.js$/.test(f));
const ctx={console,OUT:[],EXO:[],COMPILE_WARN:[],ERR:[]};vm.createContext(ctx);
vm.runInContext(rgl+rd('lessons.js')+files.map(rd).join('\n')+rd('debut.js')+rd('club.js')+rd('expert.js')+rd('maitre.js')+app.slice(0,app.indexOf('/* ============ UTILITAIRES'))+`
const two=f=>/K/.test(f.split(' ')[0])&&/k/.test(f.split(' ')[0]);
const add=(id,d,label,a,b)=>{if(two(a)&&two(b))OUT.push({id,d,label,a,b,over:!new Engine(b).hasLegal()});};
const parts=[];for(const k in COURSE)COURSE[k].parts.forEach(P=>parts.push(P));DEBUT.concat(CLUB,EXPERT,MAITRE).forEach(c=>c.parts.forEach(P=>parts.push(P)));
const DEB=new Set(DEBUT.flatMap(c=>c.parts.map(P=>P.id)));
parts.forEach(P=>{if(!DEB.has(P.id))[P.fen,...P.line.map(x=>x.fen),...(P.exos||[]).map(x=>x.fen)].forEach(f=>{if(f&&!two(f))ERR.push(P.id+' roi manquant '+f);}); // le niveau 1 montre des pièces seules
 try{compilePart(P,1,{n:0}).forEach(f=>{if(f.kind==='move'){if(!P.solo)add(P.id,f.depth,f.label,f.fenBefore,f.fen);}});}catch(e){ERR.push(P.id+' '+e.message);}
 (P.exos||[]).forEach((x,i)=>{const id=P.id+'.e'+(i+1);
  if(x.k==='coup'){const e=new Engine(x.fen);if(x.sol[0]==='#'){let n=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(e.b[r][c]&&e.color(e.b[r][c])===e.turn)for(const m of e.legalMoves(r,c))if(e.san(r,c,m).endsWith('#'))n++;if(!n)ERR.push(id+' aucun mat');}
   else{const fs=x.sol.map(s=>{const m=findSan(e,s);if(!m){ERR.push(id+' illégal '+s);return null;}const c=e.clone();c.doMove(m.r,m.c,m.m);return c.fen();}).filter(Boolean);if(two(x.fen))EXO.push({id,fen:x.fen,sol:x.sol,after:fs});}}
  if(x.k==='maitre'){const M=compilePart(P,1,{n:0}).filter(f=>f.kind==='move'&&f.depth===0),i=M.findIndex(f=>f.label.startsWith(x.de));if(i<0||(M[i].white?'w':'b')!==x.side)ERR.push(id+' départ introuvable '+x.de);}
  if(x.k==='suite'){const e=new Engine(x.fen);x.line.forEach(s=>{const m=findSan(e,s);if(!m){ERR.push(id+' illégal '+s);return;}if((/#/.test(s))!==(m.san.endsWith('#')))ERR.push(id+' mat? '+s+' '+m.san);add(id,0,frSan(m.san),e.fen(),(e.doMove(m.r,m.c,m.m),e.fen()));});}
  if(x.k==='mater'||x.k==='tenir')EXO.push({id,fen:x.fen,sol:[],after:[],but:x.k,side:x.side||new Engine(x.fen).turn});
  if(x.k==='etoiles'){let pos=x.p;const e=new Engine(x.fen);for(const t of x.s){const seen=new Map([[pos,0]]),q=[[pos,e.fen()]];let ok=null;while(q.length&&!ok){const [p,f]=q.shift();const E=new Engine(f);E.turn='w';const [r,c]=rc(p);for(const m of E.legalMoves(r,c)){const to=sq(m[0],m[1]);if(seen.has(to))continue;const G=new Engine(f);G.turn='w';G.doMove(r,c,m);seen.set(to,1);if(to===t){ok=G.fen();break;}q.push([to,G.fen()]);}}if(!ok){ERR.push(id+' étoile inaccessible '+t);break;}pos=t;e.load(ok);}}
 });});
LESSONS.forEach(L=>{const e=new Engine(L.fen);const one=(E,a,b,t)=>{const [r,c]=rc(a),m=E.legalMoves(r,c).find(m=>sq(m[0],m[1])===b);if(!m){ERR.push(L.id+' ILLEGAL '+a+b);return;}const A=E.fen(),s=frSan(E.san(r,c,m));E.doMove(r,c,m);add(L.id,t,s,A,E.fen());};
 L.steps.forEach(st=>{st.sol.slice(1).forEach(s=>one(e.clone(),s[0],s[1],'alt'));(st.alts||[]).forEach(a=>{const E=e.clone();one(E,a.from,a.to,a.kind==='info'?'info':'faute');(a.line||[]).forEach(x=>one(E,x.from,x.to,'v'));});one(e,st.sol[0][0],st.sol[0][1],0);if(st.reply)one(e,st.reply.from,st.reply.to,0);});});
`,ctx);
const val=x=>x.mate!==undefined?(x.mate>0?3000-x.mate*10:-3000-x.mate*10):Math.max(-2000,Math.min(2000,x.cp)),show=x=>x.mate!==undefined?'M'+x.mate:(x.cp/100).toFixed(1);
(async()=>{
  ctx.ERR.concat(ctx.COMPILE_WARN).forEach(e=>console.log('❌',e));
  const pre=process.argv[2]||'',M=ctx.OUT.filter(m=>m.id.startsWith(pre)),X=ctx.EXO.filter(m=>m.id.startsWith(pre)),N={nodes:80000};
  const R=await analyse([...M.flatMap(m=>m.over?[m.a]:[m.a,m.b]),...X.flatMap(x=>[x.fen,...x.after.filter(f=>true)])],N);
  let n=0;
  M.forEach(m=>{const va=val(R[m.a][0]);let vb=va,sb='fin';if(!m.over){vb=-val(R[m.b][0]);sb=show(R[m.b][0]);}
    const won=Math.min(va,vb)>=500||Math.max(va,vb)<=-500; // déjà gagné / perdu : l'écart ne change rien
    const loss=va-vb,q=/\?/.test(m.label)||m.d==='faute'||m.d==='v',ex=/!/.test(m.label)&&!/\?/.test(m.label);n++;
    if((!q&&!won&&loss>=(ex?45:90))||(q&&/\?/.test(m.label)&&loss<35))console.log(m.id.padEnd(6),String(m.d).padEnd(5),m.label.padEnd(12),'perte',String(loss).padStart(5),' avant',show(R[m.a][0]),' après(adv)',sb,' meilleur',R[m.a][0].pv[0],' | ',m.a);});
  X.forEach(x=>{const b=val(R[x.fen][0]);if(x.but){const w=new Object(x.fen.split(' ')[1]==='w');const v=(x.but==='mater'?'w':x.side)===x.fen.split(' ')[1]?b:-b;console.log(x.id,x.but,'éval joueur',v,(x.but==='mater'?v>=300:Math.abs(v)<120)?'ok':'❌ À VOIR',x.fen);}x.after.forEach((f,i)=>{const r=R[f]&&R[f][0];n++;if(!r)return;const l=b+val(r);if(l>60)console.log(x.id,'exercice',x.sol[i],'perte',l,'meilleur',R[x.fen][0].pv[0],'|',x.fen);});});
  console.log(n+' coups contrôlés.');
})();
