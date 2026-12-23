// node textes.js [préfixe,préfixe…] [--tout | --affirmations] : contrôle des coups CITÉS dans les textes (l'audit ne voit que les coups joués).
// Pour chaque coup cité : où il est jouable (après le coup, avant, à la suite, menace = trait passé), son évaluation, la meilleure suite. Évaluations du point de vue des Blancs.
const fs=require('fs'),vm=require('vm'),path=require('path'),{analyse}=require('./sf');
const S=path.join(__dirname,'../src'),rd=f=>fs.readFileSync(path.join(S,f),'utf8'),app=rd('app.js');
const files=fs.readdirSync(S).filter(f=>/^course\d+\.js$/.test(f));
const ctx={console,OUT:[],COMPILE_WARN:[]};vm.createContext(ctx);
vm.runInContext(rd('moteur.js')+rd('lessons.js')+files.map(rd).join('\n')+rd('debut.js')+rd('club.js')+rd('expert.js')+rd('maitre.js')+app.slice(0,app.indexOf('/* ============ UTILITAIRES'))+`
const parts=[];for(const k in COURSE)COURSE[k].parts.forEach(P=>parts.push(P));DEBUT.concat(CLUB,EXPERT,MAITRE).forEach(c=>c.parts.forEach(P=>parts.push(P)));
const T=(id,ou,txt,apres,avant,hist,joue)=>{if(txt)OUT.push({id,ou,txt:txt.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' '),apres,avant,hist:Object.assign({},hist),joue});};
const pre=(f)=>{const p=f.split(' ');return p[5]+p[1];};
parts.forEach(P=>{const main={};let hist={};
 compilePart(P,1,{n:0}).forEach(f=>{
  if(f.kind==='move'){if(f.depth===0){main[f.num+(f.white?'w':'b')]=f.fenBefore;hist=Object.assign({},main);}else hist[f.num+(f.white?'w':'b')]=f.fenBefore;}
  if(f.kind==='var-out')hist=Object.assign({},main);
  const ou=f.kind==='move'?f.label:f.kind+(f.title?' « '+f.title+' »':'');
  T(P.id,ou,(f.title&&f.kind==='var-in'?f.title+' : ':'')+f.comment,f.fen,f.fenBefore,hist,f.san);
  if(f.rule)T(P.id,ou+' [règle]',f.rule.t+' : '+f.rule.x,f.fen,f.fenBefore,hist,f.san);});
 (P.exos||[]).forEach((x,i)=>{const id=P.id+'.e'+(i+1),h={};let last=null;
  if(x.fen&&(x.k==='suite'||x.k==='coup')){const e=new Engine(x.fen);(x.line||(x.sol[0]==='#'?[]:[x.sol[0]])).forEach(s=>{const m=findSan(e,s);if(m){h[pre(e.fen())]=e.fen();e.doMove(m.r,m.c,m.m);}});last=e.fen();}
  T(id,'question',x.q,x.fen,null,{});T(id,'indice',x.h,x.fen,null,{});T(id,'explication '+(x.sol||x.line||[]).join(' '),x.why,x.fen,last,h);
  if(x.o)T(id,'choix','['+x.o.join(' / ')+'] bonne réponse : '+x.o[x.ok],x.fen,null,{});});
});
LESSONS.forEach(L=>{const e=new Engine(L.fen);T(L.id,'idée',L.idea,L.fen,null,{});T(L.id,'intro',L.intro,L.fen,null,{});
 const mv=(E,a,b)=>{const [r,c]=rc(a),m=E.legalMoves(r,c).find(m=>sq(m[0],m[1])===b);const s=frSan(E.san(r,c,m)),f=E.fen();E.doMove(r,c,m);return [s,f];};const h={};
 L.steps.forEach((st,k)=>{const f0=e.fen(),id=L.id+'.'+(k+1);h[pre(f0)]=f0;T(id,'question',st.ask,f0,null,h);T(id,'indice',st.hint,f0,null,h);
  (st.alts||[]).forEach(a=>{const E=e.clone(),hh=Object.assign({},h);const [s,f]=mv(E,a.from,a.to);T(id,'faute '+s,(a.title||'')+' : '+(a.text||''),E.fen(),f,hh,s);(a.line||[]).forEach(x=>{const [s2,f2]=mv(E,x.from,x.to);hh[pre(f2)]=f2;T(id,'faute '+s+' … '+s2,x.text,E.fen(),f2,hh,s2);});T(id,'faute '+s+' fin',a.verdict,E.fen(),f,hh);});
  const [s]=mv(e,st.sol[0][0],st.sol[0][1]);T(id,s,st.why,e.fen(),f0,h,s);
  if(st.reply){const [s2,f2]=mv(e,st.reply.from,st.reply.to);h[pre(f2)]=f2;T(id,s2,st.reply.text||st.reply.why,e.fen(),f2,h,s2);}});
 for(const k of ['outro','end','recap','lesson','moral','principle','summary'])if(typeof L[k]==='string')T(L.id,k,L[k],e.fen(),null,h);});
const EN={R:'K',D:'Q',T:'R',F:'B',C:'N'};
function jouer(fen,san){try{const e=new Engine(fen);let s=san.replace(/[!?]/g,'').replace(/^[RDTFC]/,c=>EN[c]).replace(/=([DTFC])/,(_,c)=>'='+EN[c]).replace(/0/g,'O');
 let m=findSan(e,s)||findSan(e,s.replace(/[+#]/g,''));if(!m&&/^[a-h]x/.test(s)===false&&/^[KQRBN]/.test(s))m=findSan(e,s.replace(/^([KQRBN][a-h1-8]?)x?/,'$1x'));if(!m)return null;const v=frSan(m.san);e.doMove(m.r,m.c,m.m);return {fen:e.fen(),san:v,fini:!e.hasLegal(),mat:/#/.test(m.san)};}catch(x){return null;}}
function passer(fen){const p=fen.split(' ');const e=new Engine(fen);if(e.inCheck(e.turn))return null;p[1]=p[1]==='w'?'b':'w';p[3]='-';return p.join(' ');}
function vivant(f){return new Engine(f).hasLegal();}
function suiteFr(fen,us){const e=new Engine(fen),o=[];for(const u of us){const [r,c]=rc(u.slice(0,2)),m=e.legalMoves(r,c).find(m=>sq(m[0],m[1])===u.slice(2,4));if(!m)break;o.push(frSan(e.san(r,c,m)));e.doMove(r,c,m);}return o.join(' ');}
`,ctx);
const args=process.argv.slice(2),tout=args.includes('--tout'),aff=args.includes('--affirmations'),pres=(args.find(a=>a[0]!=='-')||'').split(',');
const RE=/(?:(\d+)\s?(\.\.\.|…|\.)\s?|(\.\.\.|…))?((?:[RDTFC][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0-0|0-0)(?:=[DTFC])?[+#]?)(\s?[!?]{1,2})?/g;
const two=f=>/K/.test(f.split(' ')[0])&&/k/.test(f.split(' ')[0]);
(async()=>{
 const L=ctx.OUT.filter(t=>pres.some(p=>t.id.startsWith(p))),pos=new Set();
 L.forEach(t=>{t.cites=[];let ch=null,fin=0;
  for(const m of t.txt.matchAll(RE)){const pion=/^[a-h][1-8]/.test(m[4]),coup=!!(m[1]||m[3]||/[+#=]/.test(m[4])||(m[5]&&m[5].trim()&&!/^\s/.test(m[5]))||(m[5]&&!pion));
   if(/[a-zà-ÿ0-9]/i.test(t.txt[m.index-1]||''))continue;
   if(pion&&!coup)continue;
   const noir=(m[2]&&m[2]!=='.')||(!m[1]&&m[3]),blanc=m[1]&&m[2]==='.',cote=noir?'b':blanc?'w':null;
   if(t.joue&&m[4].replace(/[+#]/,'')===t.joue.replace(/[+#!?]/g,'')){ch=t.apres;fin=m.index;continue;}
   const C=[];if(m[1]&&t.hist[m[1]+(noir?'b':'w')])C.push(['partie',t.hist[m[1]+(noir?'b':'w')]]);
   if(ch&&m.index-fin<60)C.push(['suite',ch]);C.push(['après',t.apres]);if(t.avant)C.push(['avant',t.avant]);if(ch)C.push(['suite',ch]);
   const base=[t.apres,t.avant,ch].filter(Boolean);base.forEach(f=>{if(two(f)){const p=ctx.passer(f);if(p)C.push(['menace',p]);}});
   let r=null;for(const [n,f] of C){if(!f||(cote&&f.split(' ')[1]!==cote))continue;const j=ctx.jouer(f,m[4]);if(j){r=Object.assign({n,de:f},j);break;}}
   t.cites.push({txt:m[0].trim(),r});if(r){ch=r.fen;fin=m.index+m[0].length;if(two(r.de)){pos.add(r.de);if(!r.fini)pos.add(r.fen);}}}});
 const R=await analyse([...pos],{nodes:80000});
 const sc=f=>{const x=R[f]&&R[f][0];if(!x)return '-';const w=f.split(' ')[1]==='w'?1:-1;return x.mate!==undefined?(x.mate*w>0?'M':'-M')+Math.abs(x.mate):(x.cp*w/100).toFixed(1);};
 const MOT=/menac|\bmat\b|gagn|perd|fourchette|clou|prot[eé]g|défend|attaqu|seul|forc[eé]|oblig|nulle|\bpat\b|de plus|de moins|échec|impossible|ne peu|contrôl|case|faible|ouvert|enferm|matériel|échang|avantage|passé/i,VAL={p:1,n:3,b:3,r:5,q:9};
 const bilan=f=>{let d=0;for(const c of f.split(' ')[0]){const v=VAL[c.toLowerCase()];if(v)d+=c<'a'?v:-v;}return (d>0?'+':'')+d;};
 if(aff){const M=L.filter(t=>!t.cites.length&&MOT.test(t.txt));const E=await analyse([...new Set(M.map(t=>t.apres).filter(f=>f&&!/^[^/]*p|p[^/]* [wb] /i.test(f)&&two(f)&&ctx.vivant(f)))],{nodes:80000});M.forEach(t=>{if(!t.apres)return console.log('■ '+t.id+' ['+t.ou+'] '+t.txt);const x=E[t.apres]&&E[t.apres][0],w=t.apres.split(' ')[1]==='w'?1:-1;console.log('■ '+t.id+' ['+t.ou+'] '+t.txt+'\n   '+t.apres.split(' ').slice(0,2).join(' ')+' mat '+bilan(t.apres)+(x?' éval '+(x.mate!==undefined?(x.mate*w>0?'M':'-M')+Math.abs(x.mate):(x.cp*w/100).toFixed(1))+' '+ctx.suiteFr(t.apres,x.pv.slice(0,3)):' FIN'));});console.log(M.length+' affirmations.');return;}
 let n=0,k=0;L.forEach(t=>{if(!t.cites.length&&!tout)return;n++;console.log('\n■ '+t.id+' ['+t.ou+'] '+t.txt+(t.apres?'\n    '+(t.avant||t.apres).split(' ').slice(0,2).join(' '):''));
  t.cites.forEach(c=>{k++;if(!c.r)return console.log('    ✗ '+c.txt+' : introuvable');const r=c.r;console.log('    '+c.txt+' ('+r.n+') '+(r.fini?(r.mat?'MAT':'PAT'):sc(r.de)+'→'+sc(r.fen)+(R[r.fen]?' ['+ctx.suiteFr(r.fen,R[r.fen][0].pv.slice(0,4))+']':''))+(R[r.de]?' ; meilleur '+ctx.suiteFr(r.de,R[r.de][0].pv.slice(0,1)):''));});});
 console.log('\n'+n+' textes, '+k+' coups cités.');
})();
