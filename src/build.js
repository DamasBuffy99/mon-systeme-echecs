// Construit Mon-Systeme-Nimzowitsch.html à partir des sources de ce dossier :  node build.js
// Contrôle de légalité ici ; contrôle de QUALITÉ des coups : node ../outils/audit.js (Stockfish), à lancer après chaque changement de cours.
const fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'Mon-Systeme-Nimzowitsch.html');
const engine=rd('moteur.js'),synth=rd('synthese.js');
const files=fs.readdirSync(__dirname).filter(f=>/^course\d+\.js$/.test(f)).sort((a,b)=>parseInt(a.slice(6))-parseInt(b.slice(6)));
const data=engine+'\n'+rd('lessons.js')+'\n'+files.map(rd).join('\n')+'\n'+rd('debut.js')+'\n'+rd('club.js')+'\n'+rd('expert.js')+'\n'+rd('maitre.js')+'\n',app=rd('app.js');
const ctx={console,COMPILE_WARN:[],bad:[],n:0};vm.createContext(ctx);
vm.runInContext(data+app.slice(0,app.indexOf('/* ============ UTILITAIRES'))+`
for(const k in COURSE)COURSE[k].parts.forEach(P=>{try{compilePart(P,k,{n:0});n++;}catch(e){bad.push(e.message);}});
DEBUT.concat(CLUB,EXPERT,MAITRE).forEach((c,i)=>c.parts.forEach(P=>{try{compilePart(P,'D'+(i+1),{n:0});n++;}catch(e){bad.push(e.message);}}));`,ctx);
const errs=ctx.bad.concat(ctx.COMPILE_WARN);errs.forEach(e=>console.log('❌',e));if(errs.length)process.exit(1);
const sf=fs.readFileSync(path.join(ROOT,'outils/node_modules/stockfish/bin/stockfish-19-asm.js'),'utf8').replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--');
const init=`
/* init */
(function(){
  const l=loadK('nimzo_last_v2',null);
  if(l&&l.v==='exercise'&&LESSONS[l.li]){loadLesson(l.li);return;}
  if(l&&l.v==='course')for(let c=0;c<CHAPTERS.length;c++){const p=CHAPTERS[c].parts.findIndex(P=>P.id===l.id);if(p>=0){openPart(c,p);return;}}
  buildSidebar();openHome();
})();
`;
const js=data+rd('puzzles.js')+'\n'+app.replace('/* ============ COMMANDES','/*APP2*/\n/* ============ COMMANDES').split('/*APP2*/').join('\n'+rd('app2.js')+'\n')+'\n'+synth+init;
const html=rd('head.html')+'\n<script type="text/plain" id="sfsrc">'+sf+'</script>\n<script>\n'+js+'</script>\n</body>\n</html>\n';
fs.writeFileSync(OUT,html);
fs.mkdirSync(path.join(ROOT,'public'),{recursive:true});fs.writeFileSync(path.join(ROOT,'public/index.html'),html); // version en ligne
console.log(ctx.n+' leçons valides. Écrit :',OUT,(fs.statSync(OUT).size/1e6).toFixed(1),'Mo');
