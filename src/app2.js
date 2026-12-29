/* ============ MOTEUR STOCKFISH (dans la page, sans internet) ============ */
const SF={w:null,on:null,q:Promise.resolve(),ok:null,
  start(){
    if(SF.ok)return SF.ok;
    SF.ok=new Promise((res,rej)=>{
      try{
        const url=URL.createObjectURL(new Blob([$('sfsrc').textContent],{type:'text/javascript'}));
        SF.w=new Worker(url);SF.w.onmessage=e=>{const l=String(e.data);if(l==='uciok'){res(true);return;}if(SF.on)SF.on(l);};
        SF.w.onerror=e=>rej(new Error(e.message||'moteur indisponible'));SF.w.postMessage('uci');
        setTimeout(()=>rej(new Error('le moteur ne répond pas')),20000);
      }catch(e){rej(e);}
    });
    return SF.ok;
  },
  /* renvoie [{cp|mate, pv:[uci…]}…], score du point de vue du camp au trait */
  go(fen,{ms=600,nodes=0,depth=0,multipv=1,elo=0}={}){
    const job=SF.q.then(()=>SF.start()).then(()=>new Promise(res=>{
      const out=[];
      SF.on=l=>{
        if(l.startsWith('info')&&l.includes(' pv ')&&!/upperbound|lowerbound/.test(l)){const k=+((l.match(/multipv (\d+)/)||[0,1])[1]),s=l.match(/score (cp|mate) (-?\d+)/);out[k-1]={[s[1]]:+s[2],pv:l.split(' pv ')[1].trim().split(' ')};}
        else if(l.startsWith('bestmove')){SF.on=null;const b=l.split(' ')[1];out.best=b;res(out);}
      };
      SF.w.postMessage('setoption name MultiPV value '+multipv);
      SF.w.postMessage('setoption name UCI_LimitStrength value '+(elo?'true':'false'));
      if(elo)SF.w.postMessage('setoption name UCI_Elo value '+elo);
      SF.w.postMessage('position fen '+fen);
      SF.w.postMessage('go '+(depth?'depth '+depth:nodes?'nodes '+nodes:'movetime '+ms));
    }));
    SF.q=job.catch(()=>{});return job;
  }};
const cpOf=x=>!x?0:x.mate!==undefined?(x.mate>0?3000-x.mate*10:-3000-x.mate*10):Math.max(-2000,Math.min(2000,x.cp));

/* ============ PLATEAU INTERACTIF COMMUN ============ */
const B={eng:null,sel:null,last:null,orient:'w',can:false,onMove:null,arrows:[],marks:[],sq:null};
function bDraw(){drawPos(B.eng,{orient:B.orient,sel:B.can?B.sel:null,last:B.last});drawArrows(B.arrows,B.marks);if(B.after)B.after();}
function findUci(e,u){const [r,c]=rc(u.slice(0,2));const m=e.legalMoves(r,c).find(m=>sq(m[0],m[1])===u.slice(2,4));if(!m)return null;if(u[4]){m[2]=m[2]||'';m[3]=e.turn==='w'?u[4].toUpperCase():u[4].toLowerCase();}return {r,c,m};}
function uciSan(fen,list,max){const e=new Engine(fen),o=[];for(const u of list.slice(0,max||99)){const x=findUci(e,u);if(!x)break;o.push(frSan(e.san(x.r,x.c,x.m)));e.doMove(x.r,x.c,x.m);}return o;}
async function bPlay(u,ms){const x=findUci(B.eng,u);if(!x)return false;const san=frSan(B.eng.san(x.r,x.c,x.m));B.arrows=[];B.marks=[];B.sel=null;drawArrows([],[]);await animateMove(u.slice(0,2),u.slice(2,4),ms||420);B.eng.doMove(x.r,x.c,x.m);B.last=[u.slice(0,2),u.slice(2,4)];bDraw();return san;}
function askPromo(col){
  return new Promise(res=>{const p=$('promo');p.innerHTML='<div class="prbox"><b>Transformer en…</b><div>'+[['q','Dame'],['r','Tour'],['b','Fou'],['n','Cavalier']].map(([k,n])=>'<button data-k="'+k+'" title="'+n+'"><span class="pc '+col+'">'+GLYPH[k]+'</span><small>'+n+'</small></button>').join('')+'</div></div>';
    p.classList.add('show');p.querySelectorAll('button').forEach(b=>b.onclick=()=>{p.classList.remove('show');res(b.dataset.k);});});
}
async function bClick(s){
  if(B.sq){B.sq(s);return;}
  if(!B.can)return;const [r,c]=rc(s),pc=B.eng.b[r][c];
  if(B.sel){
    const [a,b]=rc(B.sel);const mv=B.eng.legalMoves(a,b).find(m=>m[0]===r&&m[1]===c);
    if(mv){let u=B.sel+s;const p=B.eng.b[a][b];B.sel=null;
      if(p.toUpperCase()==='P'&&(r===0||r===7)){B.can=false;u+=await askPromo(isW(p)?'w':'b');B.can=true;}
      B.onMove(u);return;}
  }
  B.sel=(pc&&B.eng.color(pc)===B.eng.turn&&B.sel!==s)?s:null;bDraw();
}
function bReset(o){B.eng=null;B.sel=null;B.last=null;B.orient='w';B.can=false;B.onMove=null;B.arrows=[];B.marks=[];B.sq=null;B.after=null;Object.assign(B,o);$('promo').classList.remove('show');$('varfx').classList.remove('show','back');$('boardwrap').classList.remove('rewinding','vflash');}
/* glisser-déposer à la souris */
(function(){let from=null;const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);const d=el&&el.closest('[data-sq]');return d?d.dataset.sq:null;};
  $('board').addEventListener('pointerdown',e=>{from=e.pointerType==='mouse'?at(e):null;});
  document.addEventListener('pointerup',e=>{const f=from;from=null;if(!f)return;const t=at(e);if(t&&t!==f){if(S.view==='exos'||S.view==='puz'||S.view==='play'){if(B.sq||!B.can)return;B.sel=null;}onBoardClick(f);onBoardClick(t);}});
})();

/* carte de commentaire, à côté de l'échiquier */
function say(tag,title,html,kind,btns){
  $('comment').className='comment say '+(kind||'');
  $('chead').innerHTML='<span class="ctag">'+tag+'</span><span class="ctitle">'+title+'</span>';
  const cb=$('cbody');cb.innerHTML=html;cb.classList.remove('fresh');void cb.offsetWidth;cb.classList.add('fresh');
  const d=document.createElement('div');d.className='endbtns';
  (btns||[]).forEach(([t,f,p])=>{const b=document.createElement('button');b.innerHTML=t;if(p)b.className='primary';b.onclick=f;d.appendChild(b);});
  if(btns&&btns.length)cb.appendChild(d);
}
function ribbon(t){$('boardwrap').classList.remove('invar');$('boardwrap').dataset.depth=0;$('varribbon').innerHTML='<div class="rb-main"><i></i>'+t+'</div>';}

/* ============ PROBLÈMES (base Lichess, licence CC0) ============ */
const THEMES={
 mateIn1:['Mat en 1','Un seul coup, et c’est fini. Regarde tous les échecs possibles.'],
 mateIn2:['Mat en 2','Cherche l’échec qui ne laisse qu’une réponse, puis le mat.'],
 mateIn3:['Mat en 3','Une suite forcée : à chaque coup, l’adversaire n’a presque pas de choix.'],
 backRankMate:['Mat du couloir','Le roi est enfermé derrière ses propres pions : la dernière rangée est fatale.'],
 smotheredMate:['Mat étouffé','Le roi est bloqué par ses propres pièces, et le cavalier saute par-dessus.'],
 hangingPiece:['Pièce en prise','Une pièce adverse était mal protégée. La repérer à chaque coup rapporte énormément de points.'],
 fork:['Fourchette','Une seule pièce attaque deux cibles à la fois. L’adversaire ne peut en sauver qu’une.'],
 pin:['Clouage','La pièce clouée ne peut pas bouger sans exposer ce qui est derrière elle.'],
 skewer:['Enfilade','On attaque la pièce importante ; quand elle s’écarte, celle de derrière tombe.'],
 discoveredAttack:['Attaque à la découverte','La pièce qui bouge libère l’attaque de celle qui était derrière.'],
 doubleCheck:['Échec double','Deux pièces donnent échec à la fois : seul le roi peut bouger.'],
 capturingDefender:['Éliminer le défenseur','On supprime la pièce qui protégeait tout.'],
 deflection:['Déviation','On force une pièce adverse à abandonner sa tâche.'],
 attraction:['Attraction','On attire une pièce, souvent le roi, sur une mauvaise case.'],
 sacrifice:['Sacrifice','On donne du matériel pour obtenir plus : un mat ou un gain supérieur.'],
 trappedPiece:['Pièce enfermée','La pièce attaquée n’a plus aucune case de fuite.'],
 intermezzo:['Coup intermédiaire','Avant de reprendre, on glisse un coup plus fort que l’adversaire n’attendait pas.'],
 quietMove:['Coup tranquille','Ni échec ni prise, mais une menace imparable. Les plus difficiles à voir.'],
 defensiveMove:['Défense','Le seul coup qui tient. Savoir se défendre sauve autant de points que l’attaque.'],
 promotion:['Promotion','Un pion devient dame, et tout change.'],
 advancedPawn:['Pion avancé','Un pion proche du but vaut souvent une pièce.'],
 pawnEndgame:['Finale de pions','Roi et pions seulement : chaque temps compte.'],
 rookEndgame:['Finale de tours','La finale la plus fréquente en partie.'],
 kingsideAttack:['Attaque sur le roque','On ouvre l’abri du roi adverse.'],
 opening:['Pièges d’ouverture','Des erreurs commises dans les premiers coups.']};
const PZ=PUZZLES.map(l=>{const p=l.split('|');return {id:p[0],fen:p[1],mv:p[2].split(' '),r:+p[3],th:p[4].split(' ')};});
const PZid=new Map(PZ.map(p=>[p.id,p]));
const PS=Object.assign({r:600,n:0,ok:0,seen:[],due:{},th:{}},loadK('nimzo_pz_v1',{}));
function savePS(){PS.seen=PS.seen.slice(-3000);saveK('nimzo_pz_v1',PS);}
const DAY=86400000,STEPS=[1,3,7,21,60];
function dueList(){const t=Date.now();return Object.keys(PS.due).filter(k=>PS.due[k].t<=t&&PZid.has(k));}
function pickPz(th,target,span,max){
  const seen=new Set(PS.seen);
  let L=PZ.filter(p=>(!th||th==='mix'||p.th.includes(th))&&(!max||p.r<=max));
  const fresh=L.filter(p=>!seen.has(p.id));if(fresh.length)L=fresh;
  L.sort((a,b)=>Math.abs(a.r-target)-Math.abs(b.r-target));
  const near=L.filter(p=>Math.abs(p.r-target)<=span);const pool=near.length>=5?near:L.slice(0,12);
  return pool[Math.floor(Math.random()*pool.length)];
}
function mainTheme(p,want){if(want&&want!=='mix'&&p.th.includes(want))return want;const pr=['mateIn1','smotheredMate','backRankMate','mateIn2','mateIn3','doubleCheck','fork','skewer','discoveredAttack','trappedPiece','capturingDefender','deflection','attraction','intermezzo','hangingPiece','pin','promotion','defensiveMove','quietMove','pawnEndgame','rookEndgame','sacrifice','advancedPawn','kingsideAttack','opening'];return pr.find(t=>p.th.includes(t))||null;}
let PG=null;
/* joue un problème ; done({ok}) est appelé quand il est terminé */
async function runPuzzle(p,opt){
  const G=PG={p,k:0,fails:0,opt,busy:true,start:null};
  const e=new Engine(p.fen);const me=e.turn==='w'?'b':'w';
  bReset({eng:e,orient:me,onMove:u=>pzMove(u)});bDraw();ribbon(opt.label);
  say('🧩 '+opt.label,'Observe le dernier coup','<p>L’adversaire va jouer. Demande-toi : <b>que vient-il de permettre ?</b></p>','');
  await sleep(750);if(PG!==G)return;
  await bPlay(p.mv[0]);if(PG!==G)return;
  G.k=1;G.start=B.eng.fen();G.busy=false;B.can=true;bDraw();pzAsk();
}
function pzAsk(extra){
  const G=PG,w=B.eng.turn==='w';
  say('🧩 '+G.opt.label,w?'Trait aux Blancs':'Trait aux Noirs',(extra||'')+'<p>🎯 '+(G.opt.q||'Trouve le meilleur coup.')+'</p><p class="tipline">Méthode : d’abord les <b>échecs</b>, puis les <b>prises</b>, puis les <b>menaces</b>.</p>','',
    [['💡 Indice',pzHint],['👁 Voir la solution',pzShow]]);
}
function pzHint(){const G=PG;if(!G||G.busy)return;G.fails=Math.max(1,G.fails);const t=mainTheme(G.p,G.opt.th);B.marks=[G.p.mv[G.k].slice(0,2)+':y'];bDraw();pzAsk('<p class="fd info">'+(t?'Thème : <b>'+THEMES[t][0]+'</b>. ':'')+'La pièce à jouer est entourée.</p>');}
async function pzShow(){const G=PG;if(!G||G.busy)return;G.fails=9;G.busy=true;B.can=false;while(G.k<G.p.mv.length){await bPlay(G.p.mv[G.k],500);if(PG!==G)return;G.k++;await sleep(650);if(PG!==G)return;}pzEnd();}
async function pzMove(u){
  const G=PG;if(!G||G.busy)return;const want=G.p.mv[G.k];const x=findUci(B.eng,u);const t=B.eng.clone();t.doMove(x.r,x.c,x.m);
  const mate=t.inCheck(t.turn)&&!t.hasLegal();
  if(u===want||mate){
    G.busy=true;B.can=false;await bPlay(u,160);if(PG!==G)return;G.k++;
    if(mate||G.k>=G.p.mv.length){pzEnd();return;}
    await sleep(380);if(PG!==G)return;await bPlay(G.p.mv[G.k]);if(PG!==G)return;G.k++;G.busy=false;B.can=true;bDraw();
    pzAsk('<p class="fd good">✓ Bien vu. Continue !</p>');return;
  }
  G.fails++;const fen=B.eng.fen(),san=frSan(B.eng.san(x.r,x.c,x.m));B.sel=null;bDraw();
  pzAsk('<p class="fd bad"><b>✗ '+san+'</b> n’est pas le meilleur coup. <span id="why">Je regarde pourquoi…</span></p>');
  try{const a=t.hasLegal()?await SF.go(t.fen(),{ms:500}):null;const el=$('why');if(PG!==G||!el||B.eng.fen()!==fen)return;
    if(!a){el.textContent='C’est pat : partie nulle.';return;}
    el.innerHTML='L’adversaire répondrait <b>'+uciSan(t.fen(),a[0].pv,1)[0]+'</b>'+(a[0].mate>0?', avec un mat à la clé.':'.')+' Réessaie !';
  }catch(e){const el=$('why');if(el)el.textContent='Réessaie !';}
}
function pzEnd(){
  const G=PG,p=G.p,ok=G.fails===0;G.busy=true;B.can=false;bDraw();
  const t=mainTheme(p,G.opt.th),line=uciSan(G.start,p.mv.slice(1));
  // cote (type Elo) et révisions espacées
  const exp=1/(1+Math.pow(10,(p.r-PS.r)/400)),K=PS.n<30?40:20,old=PS.r;PS.r=Math.max(300,Math.round(PS.r+K*((ok?1:0)-exp)));PS.n++;if(ok)PS.ok++;PS.seen.push(p.id);
  const d=PS.due[p.id];if(ok){if(d){const s=d.s+1;if(s>=STEPS.length)delete PS.due[p.id];else PS.due[p.id]={s,t:Date.now()+STEPS[s]*DAY};}}else PS.due[p.id]={s:0,t:Date.now()+DAY};
  if(t){const a=PS.th[t]||[0,0];a[0]+=ok?1:0;a[1]++;PS.th[t]=a;}
  savePS();dayDone('pz');
  const html='<p class="fd '+(ok?'good':'bad')+'">'+(ok?'<b>✓ Trouvé du premier coup !</b>':'<b>À retravailler.</b> Ce problème reviendra demain dans tes révisions.')+'</p>'+(t?'<p><b>'+THEMES[t][0]+'.</b> '+THEMES[t][1]+'</p>':'')+'<p class="tipline">Solution : '+line.join(' ')+' · difficulté '+p.r+' · ta cote '+old+' → <b>'+PS.r+'</b></p>';
  const done=()=>{PG=null;G.opt.done({ok});};
  say('🧩 '+G.opt.label,ok?'Bravo !':'La solution',html,ok?'k-good':'k-bad',[['↺ Revoir',()=>{const o=G.opt;pzReplay(G,html,done);}],[G.opt.next||'Suivant →',done,1]]);
  if(S.view==='puz')pzPanel();
}
async function pzReplay(G,html,done){B.eng=new Engine(G.start);B.last=null;bDraw();await sleep(500);for(const u of G.p.mv.slice(1)){if(PG!==G)return;await bPlay(u,520);await sleep(600);}}

function openPuzzles(mode){
  stopPlay();setView('puz');S.pmode=mode||S.pmode||'niveau';$('stagehead').innerHTML='<span class="sh-ch">Problèmes tirés de vraies parties</span><span class="sh-p">'+pmTitle()+'</span>';
  buildSidebar();pzPanel();nextPz();
}
function pmTitle(){const m=S.pmode;return m==='niveau'?'À mon niveau':m==='rev'?'Révisions du jour':THEMES[m][0];}
function nextPz(){
  let p;const m=S.pmode;
  if(m==='rev'){const d=dueList();if(!d.length){PG=null;bReset({eng:new Engine(START)});bDraw();ribbon('Révisions');say('🔁 Révisions','Rien à revoir aujourd’hui','<p>Les problèmes que tu rates reviennent ici après 1, 3, 7, 21 puis 60 jours : c’est ce rythme qui fixe un motif dans la mémoire.</p>','k-good',[['Problèmes à mon niveau',()=>openPuzzles('niveau'),1]]);return;}p=PZid.get(d[0]);}
  else p=pickPz(m==='niveau'?null:m,PS.r,120);
  runPuzzle(p,{label:pmTitle(),th:m,done:nextPz});
}
function pzPanel(){
  const d=dueList().length;
  let h='<span class="badge">🧩 Problèmes</span><div class="pzstat"><div><b>'+PS.r+'</b><span>ta cote</span></div><div><b>'+PS.n+'</b><span>résolus</span></div><div><b>'+(PS.n?Math.round(PS.ok/PS.n*100):0)+' %</b><span>du 1er coup</span></div></div>';
  h+='<div class="pzbtns"><button class="'+(S.pmode==='niveau'?'primary':'')+'" onclick="openPuzzles(\'niveau\')">🎯 À mon niveau</button><button class="'+(S.pmode==='rev'?'primary':'')+'" onclick="openPuzzles(\'rev\')">🔁 Révisions ('+d+')</button></div>';
  h+='<div class="rsec"><h4>Par thème</h4><div class="chips">'+Object.keys(THEMES).filter(t=>PZ.some(p=>p.th.includes(t))).map(t=>{const a=PS.th[t];const q=a&&a[1]>=5?Math.round(a[0]/a[1]*100):null;return '<button class="chip'+(S.pmode===t?' on':'')+(q!==null&&q<50?' weak':'')+'" onclick="openPuzzles(\''+t+'\')">'+THEMES[t][0]+(q!==null?' <small>'+q+' %</small>':'')+'</button>';}).join('')+'</div></div>';
  h+='<p class="tipline">En orange : tes thèmes les plus faibles. La cote monte quand tu trouves du premier coup. Elle sert à choisir la difficulté ; ce n’est pas un classement officiel.</p>';
  $('rtdyn').innerHTML=h;
}

/* ============ EXERCICES DU NIVEAU DÉBUTANT ============ */
const EX=loadK('nimzo_exos_v1',{});
let X=null,EXTOK=0; // numéro unique : une réponse tardive du moteur ne touche jamais un autre exercice
function startExos(from){
  const P=curPart();if(!P.exos)return startTrain();
  stopPlay();setView('exos');X={P,i:from||0,ok:0,fails:0,token:0};PG=null;
  $('stagehead').innerHTML='<span class="sh-ch">'+CHAPTERS[S.ci].label+'</span><span class="sh-p">✎ Exercices · '+P.title+'</span>';
  buildSidebar();nextExo();
}
function exoPanel(){
  let h='<span class="badge">✎ Exercices</span><h3>'+X.P.title+'</h3><div class="exdots">'+X.P.exos.map((e,i)=>'<i class="'+(i<X.i?'d':i===X.i?'c':'')+'"></i>').join('')+'</div><div class="rsec"><h4>Les règles de la leçon</h4>'+X.P.frames.filter(f=>f.rule).map(f=>'<div class="rli open"><b>'+f.rule.no+' '+f.rule.t+'.</b> '+f.rule.x+'</div>').join('')+'</div>';
  $('rtdyn').innerHTML=h;
}
function exoTag(){return '✎ '+(X.i+1)+' / '+X.P.exos.length;}
function exoNext(ok,why){
  B.can=false;B.sq=null;if(ok)X.ok++;
  const go=()=>{X.i++;nextExo();};
  say(exoTag(),ok?'✓ Bravo !':'Voilà la réponse','<p>'+why+'</p>',ok?'k-good':'k-bad',[['Suivant →',go,1]]);
}
function exoWrong(t){X.fails++;const e=X.P.exos[X.i];return '<p class="fd bad"><b>✗ Pas encore.</b> '+t+'</p>'+(X.fails>=2&&e.h?'<p class="fd info">💡 '+e.h+'</p>':'');}
async function nextExo(){
  const P=X.P,tok=X.token=++EXTOK;X.fails=0;exoPanel();
  if(X.i>=P.exos.length){
    const n=P.exos.length;EX[P.id]={ok:Math.max(X.ok,(EX[P.id]||{}).ok||0),n};saveK('nimzo_exos_v1',EX);trained.add(P.id);saveK('nimzo_trained_v1',[...trained]);dayDone('cours');buildSidebar();
    bReset({eng:new Engine(P.frames[P.frames.length-1].fen),orient:P.orient||'w'});bDraw();ribbon('Exercices terminés');
    const nx=nextPart(S.ci,S.pi),good=X.ok>=Math.ceil(n*.8);
    say('🏆 Terminé',X.ok+' / '+n+' réussis du premier coup','<p>'+(good?'Leçon acquise. Tu peux passer à la suite.':'Prends deux minutes pour refaire cette série : la répétition du jour même est la plus efficace.')+'</p>','k-end',[['↺ Refaire',()=>startExos()],['📖 Revoir la leçon',()=>openPart(S.ci,S.pi)]].concat(nx?[['Leçon suivante →',()=>openPart(nx[0],nx[1]),1]]:[]));return;
  }
  const e=P.exos[X.i];ribbon('Exercice '+(X.i+1)+' sur '+P.exos.length);
  const e0=new Engine(e.fen||V8);const ori=e0.turn;
  if(e.k==='qcm'){
    bReset({eng:e0,orient:ori});bDraw();const ord=e.o.map((t,i)=>[t,i]).sort(()=>Math.random()-.5);
    const ask=x=>say(exoTag(),'Question',(x||'')+'<p>'+e.q+'</p>','',ord.map(([t,i])=>[t,()=>{if(i===e.ok)exoNext(X.fails===0,e.why);else ask(exoWrong('Réfléchis encore.'));}]));ask();
  }
  else if(e.k==='nom'){
    let k=0,cur=null;const pick=()=>{let s;do{s='abcdefgh'[Math.floor(Math.random()*8)]+(1+Math.floor(Math.random()*8));}while(s===cur);cur=s;};
    const ask=x=>say(exoTag(),'Clique sur <span class="bigsq">'+cur+'</span>',(x||'')+'<p>'+(k+1)+' sur '+e.n+'. La lettre donne la colonne, le chiffre donne la rangée.</p>','');
    bReset({eng:new Engine(V8),sq:s=>{if(s===cur){k++;B.marks=[s+':g'];bDraw();if(k>=e.n){exoNext(X.fails<=1,'Tu connais l’échiquier. '+(X.fails?X.fails+' erreur(s) en route.':'Sans aucune faute !'));return;}pick();ask('<p class="fd good">✓ Oui.</p>');}else{X.fails++;B.marks=[s+':r'];bDraw();ask('<p class="fd bad">✗ Ça, c’est <b>'+s+'</b>.</p>');}}});pick();bDraw();ask();
  }
  else if(e.k==='cases'){
    const pick=new Set();const val=()=>{const ok=pick.size===e.s.length&&e.s.every(s=>pick.has(s));if(ok){B.marks=e.s.map(s=>s+':g');bDraw();exoNext(X.fails===0,e.why);}
      else{const bad=[...pick].filter(s=>!e.s.includes(s)),mis=e.s.filter(s=>!pick.has(s)).length;bad.forEach(s=>pick.delete(s));mark();ask(exoWrong((bad.length?bad.length+' case(s) en trop, que j’ai retirée(s). ':'')+(mis?'Il en manque '+mis+'.':'Valide à nouveau.')));}};
    const mark=()=>{B.marks=[...pick].map(s=>s+':b');bDraw();};
    const ask=x=>say(exoTag(),'Coche les cases',(x||'')+'<p>'+e.q+'</p>','',[['✓ Valider',val,1]]);
    bReset({eng:e0,orient:ori,sq:s=>{pick.has(s)?pick.delete(s):pick.add(s);mark();}});bDraw();ask();
  }
  else if(e.k==='etoiles'){
    let pos=e.p,left=e.s.slice(),n=0;const best=starMin(e);
    const ask=x=>say(exoTag(),'Attrape les étoiles',(x||'')+'<p>'+e.q+'</p><p class="tipline">Coups joués : '+n+' · possible en '+best+'</p>','',[['↺ Recommencer',()=>nextExo()]]);
    bReset({eng:e0,can:true,after:()=>left.forEach(s=>{const el=document.querySelector('[data-sq="'+s+'"]');if(el)el.insertAdjacentHTML('beforeend','<span class="star">★</span>');}),
      onMove:async u=>{if(u.slice(0,2)!==pos){B.sel=null;bDraw();return;}B.can=false;await bPlay(u,140);if(X.token!==tok)return;n++;pos=u.slice(2,4);B.eng.turn='w';if(left[0]===pos||left.includes(pos))left=left.filter(s=>s!==pos);bDraw();
        if(!left.length){exoNext(n<=best+1,n<=best?'Parcours parfait, en '+n+' coup(s).':'Réussi en '+n+' coups. C’était possible en '+best+'.');return;}B.can=true;ask();}});bDraw();ask();
  }
  else if(e.k==='coup'||e.k==='suite'){
    let k=0;const line=e.k==='suite'?e.line:null;
    const ask=x=>say(exoTag(),B.eng.turn==='w'?'Trait aux Blancs':'Trait aux Noirs',(x||'')+'<p>🎯 '+e.q+'</p>','',[['💡 Indice',()=>{X.fails=Math.max(1,X.fails);ask('<p class="fd info">💡 '+(e.h||'Regarde d’abord les échecs, puis les prises.')+'</p>');}]]);
    bReset({eng:e0,orient:ori,can:true,onMove:async u=>{
      const x=findUci(B.eng,u),s=B.eng.san(x.r,x.c,x.m),nm=t=>t.replace(/[+#!?]/g,'');
      const good=line?nm(line[k])===nm(s)||s.endsWith('#'):e.sol[0]==='#'?s.endsWith('#'):e.sol.some(t=>nm(t)===nm(s));
      if(!good){const t=B.eng.clone();t.doMove(x.r,x.c,x.m);const pat=!t.hasLegal()&&!t.inCheck(t.turn);B.sel=null;bDraw();ask(exoWrong(pat?'<b>'+frSan(s)+'</b> fait <b>pat</b> : la partie serait nulle !':'<b>'+frSan(s)+'</b> n’est pas le coup '+(line?'de la ligne étudiée':'cherché')+'.'));return;}
      B.can=false;await bPlay(u,140);if(X.token!==tok)return;
      if(line&&k+1<line.length&&!s.endsWith('#')){const r=findSan(B.eng,line[k+1]);await sleep(420);if(X.token!==tok)return;await bPlay(sq(r.r,r.c)+sq(r.m[0],r.m[1]));k+=2;B.can=true;bDraw();ask('<p class="fd good">✓ Oui. Et maintenant ?</p>');return;}
      exoNext(X.fails===0,'<b>'+frSan(s)+'</b> — '+e.why);
    }});bDraw();ask();
  }
  else if(e.k==='mater'){startMater(e,tok);}
  else if(e.k==='tenir'){startTenir(e,tok);}
  else if(e.k==='maitre'){startMaitre(e,tok);}
  else if(e.k==='pb'){
    let k=0,good=0;const used=new Set();
    const one=()=>{let p,g=0;do{p=pickPz(e.th,Math.min(e.max-150,Math.max(e.min||450,PS.r)),200,e.max);}while(used.has(p.id)&&++g<30);used.add(p.id);
      runPuzzle(p,{label:(e.th==='mix'?'Mélange':THEMES[e.th][0])+' '+(k+1)+'/'+e.n,th:e.th==='mix'?null:e.th,q:e.q,done:r=>{if(X.token!==tok)return;k++;if(r.ok)good++;if(k<e.n)one();else exoNext(good>=Math.ceil(e.n*.7),good+' sur '+e.n+' du premier coup. Tu en retrouveras autant que tu veux dans l’onglet Problèmes.');}});};
    one();
  }
}
function starMin(e){let pos=e.p,fen=new Engine(e.fen).fen(),tot=0;for(const t of e.s){const seen=new Set([pos]),q=[[pos,fen,0]];let f=null;while(q.length&&!f){const [p,F,d]=q.shift(),E=new Engine(F);E.turn='w';const [r,c]=rc(p);for(const m of E.legalMoves(r,c)){const to=sq(m[0],m[1]);if(seen.has(to))continue;const G=new Engine(F);G.turn='w';G.doMove(r,c,m);if(to===t){f=[G.fen(),d+1];break;}seen.add(to);q.push([to,G.fen(),d+1]);}}if(!f)return tot;tot+=f[1];fen=f[0];pos=t;}return tot;}
function startMater(e,tok){
  let n=0;const noirs=new Engine(e.fen).turn==='b';bReset({eng:new Engine(e.fen),can:!noirs,onMove:async u=>{
    B.can=false;await bPlay(u,140);if(X.token!==tok)return;n++;
    if(!B.eng.hasLegal()){if(B.eng.inCheck(B.eng.turn))exoNext(n<=(e.max||20),'Mat en '+n+' coups !'+(n>12&&!e.max?' Avec la méthode de la leçon, tu descendras vite sous 10 à 15 coups.':' Très efficace.'));else{X.fails++;ask('<p class="fd bad"><b>Pat !</b> Le roi n’avait plus de coup sans être en échec. Recommence.</p>',1);}return;}
    if(!/[QRPBN]/.test(B.eng.fen().split(' ')[0])){ask('<p class="fd bad">Tu as perdu ta pièce. Recommence.</p>',1);return;}
    try{const a=await SF.go(B.eng.fen(),{ms:250});if(X.token!==tok)return;await bPlay(a.best);}catch(err){ask('<p class="fd bad">Moteur indisponible : '+err.message+'</p>');return;}
    if(!/[QRPBN]/.test(B.eng.fen().split(' ')[0])){ask('<p class="fd bad">L’adversaire a pris ta dernière pièce. Recommence.</p>',1);return;}
    B.can=true;bDraw();ask();}});bDraw();
  const ask=(x,stop)=>{if(stop)B.can=false;say(exoTag(),'Mate le roi',(x||'')+'<p>'+e.q+'</p><p class="tipline">Coups joués : '+n+'</p>','',[['↺ Recommencer',()=>nextExo(),!!stop],['Passer',()=>exoNext(false,'Tu pourras y revenir. C’est un exercice à refaire jusqu’à ce qu’il devienne facile.')]]);};ask();
  if(noirs)SF.go(e.fen,{ms:300}).then(async a=>{if(X.token!==tok)return;await bPlay(a.best);if(X.token!==tok)return;B.can=true;bDraw();ask();}).catch(()=>ask('<p class="fd bad">Moteur indisponible.</p>',1));
}
/* deviner les coups du vainqueur : 3 points pour le même coup, 2 ou 1 pour un coup presque aussi bon selon le moteur */
function startMaitre(e,tok){
  const M=X.P.frames.filter(f=>f.kind==='move'&&f.depth===0);let i=M.findIndex(f=>f.label.startsWith(e.de)),k=0,pts=0;
  const ask=()=>{B.can=true;bDraw();say(exoTag(),'Devine le coup '+(k+1)+' / '+e.n,(k?'':'<p>'+e.q+' Un seul essai par coup : réfléchis comme en partie.</p>')+(i>0?'<p>L’adversaire a joué <b>'+M[i-1].label+'</b>.</p>':'')+'<p class="tipline">Points : '+pts+' / '+k*3+'. Même coup que le champion : 3. Coup presque aussi fort : 1 ou 2.</p>','',[['Je ne sais pas',()=>show(null)]]);};
  const show=async u=>{
    if(!B.can&&u===null)return;B.can=false;const f=M[i],same=u&&u.slice(0,4)===f.from+f.to;let p=same?3:0,t='';
    if(u&&!same){const san=uciSan(f.fenBefore,[u])[0];say(exoTag(),'Je compare…','<p>'+san+'</p>','');
      try{const x=B.eng.clone(),y=findUci(x,u);x.doMove(y.r,y.c,y.m);const mat=!x.hasLegal()&&x.inCheck(x.turn);
        const a=await SF.go(f.fenBefore,{ms:450}),b=x.hasLegal()?await SF.go(x.fen(),{ms:450}):null;if(X.token!==tok)return;
        const loss=mat?0:b?cpOf(a[0])+cpOf(b[0]):999;p=loss<=35?2:loss<=90?1:0;t='Tu proposais <b>'+san+'</b> : '+(p===2?'aussi bon selon le moteur.':p===1?'jouable, un peu moins précis.':'nettement moins bon'+(b?' : la réponse serait <b>'+uciSan(x.fen(),b[0].pv,1)[0]+'</b>.':'.'));}catch(err){t='Moteur indisponible pour comparer.';}}
    pts+=p;k++;await bPlay(f.from+f.to+(/=([DTFC])/.test(f.san)?{D:'q',T:'r',F:'b',C:'n'}[f.san.match(/=([DTFC])/)[1]]:''),same?160:480);if(X.token!==tok)return;B.arrows=f.arrows;B.marks=f.marks;bDraw();
    const last=k>=e.n||i+2>=M.length;
    say(exoTag(),same?'✓ Comme le champion !':'Il a joué '+f.label,'<p class="fd '+(p>=2?'good':p?'info':'bad')+'">+'+p+' point'+(p>1?'s':'')+(t?'. '+t:'')+'</p>'+(f.comment?'<p>'+f.comment+'</p>':''),p>=2?'k-good':'',[[last?'Résultat →':'Coup suivant →',async()=>{
      if(last){exoNext(pts>=k*1.5,'<b>'+pts+' points sur '+k*3+'.</b> '+(pts>=k*2?'Remarquable : tu penses déjà dans la même direction.':pts>=k*1.5?'Très bien, plus de la moitié des points.':pts>=k?'Honorable : ces coups sont parmi les plus difficiles jamais joués.':'Normal pour un premier essai. Relis la leçon, puis recommence dans une semaine.'));return;}
      document.querySelectorAll('#cbody button').forEach(b=>b.disabled=true);const g=M[i+1];await bPlay(g.from+g.to);if(X.token!==tok)return;i+=2;ask();},1]]);};
  bReset({eng:new Engine(M[i].fenBefore),orient:e.side,last:i?[M[i-1].from,M[i-1].to]:null,onMove:show});ask();
}
/* tenir la nulle : perdu si le moteur obtient une position clairement gagnante ou mate */
function startTenir(e,tok){
  let n=0;const e0=new Engine(e.fen),me=e.side||e0.turn,seen={};
  const ask=(x,stop)=>{if(stop)B.can=false;say(exoTag(),'Tiens la nulle',(x||'')+'<p>'+e.q+'</p><p class="tipline">Coups tenus : '+n+' / '+e.n+'</p>','',[['↺ Recommencer',()=>nextExo(),!!stop],['Passer',()=>exoNext(false,'Tu pourras y revenir : cette défense s’apprend en la répétant.')]]);};
  const fin=()=>{const E=B.eng;if(!E.hasLegal())return E.inCheck(E.turn)?(E.turn===me?'mat':'nulle'):'nulle';if(!/[QRPBN]/i.test(E.fen().split(' ')[0]))return 'nulle';const k=gKey(E);seen[k]=(seen[k]||0)+1;return seen[k]>=3?'nulle':null;};
  const end=r=>r==='mat'?ask('<p class="fd bad"><b>Mat.</b> Recommence.</p>',1):exoNext(X.fails===0,'Partie nulle ! La défense a tenu.');
  const opp=async()=>{
    try{const a=await SF.go(B.eng.fen(),{ms:700});if(X.token!==tok)return;
      if(cpOf(a[0])>=450){X.fails++;B.arrows=[a.best.slice(0,4)+':r'];bDraw();ask('<p class="fd bad"><b>La nulle s’est envolée</b> : la position est maintenant perdante. La flèche montre la suite. Recommence.</p>',1);return;}
      await bPlay(a.best);if(X.token!==tok)return;}catch(err){ask('<p class="fd bad">Moteur indisponible.</p>',1);return;}
    const r=fin();if(r){end(r);return;}
    if(n>=e.n){exoNext(X.fails===0,e.n+' coups tenus : la défense est solide.');return;}
    B.can=true;bDraw();ask();};
  bReset({eng:e0,orient:me,can:e0.turn===me,onMove:async u=>{B.can=false;await bPlay(u,140);if(X.token!==tok)return;n++;const r=fin();if(r){end(r);return;}ask();opp();}});
  bDraw();ask();if(e0.turn!==me)opp();
}
function nextPart(ci,pi){if(pi<CHAPTERS[ci].parts.length-1)return [ci,pi+1];return ci<CHAPTERS.length-1?[ci+1,0]:null;}

/* ============ JOUER CONTRE L'ORDINATEUR, AVEC UN COACH ============ */
const LV=[
 ['Tout premier adversaire','Joue souvent au hasard',{nodes:300,margin:500,rnd:.45}],
 ['Débutant','Oublie souvent des pièces',{nodes:600,margin:300,rnd:.22}],
 ['Amateur','Fait encore de grosses fautes',{nodes:1500,margin:190,rnd:.08}],
 ['Joueur régulier','Quelques imprécisions',{nodes:4000,margin:110,rnd:.02}],
 ['Joueur de club','Réglage Stockfish 1400',{ms:500,elo:1400}],
 ['Fort joueur de club','Réglage Stockfish 1750',{ms:600,elo:1750}],
 ['Expert','Réglage Stockfish 2100',{ms:800,elo:2100}],
 ['Sans pitié','Force maximale dans la page',{ms:1500}]];
const PL=Object.assign({lv:1,col:'w',coach:true,w:0,d:0,l:0},loadK('nimzo_play_v1',{}));
let G=null;
function openPlay(){stopPlay();setView('play');buildSidebar();$('stagehead').innerHTML='<span class="sh-ch">Partie d’entraînement</span><span class="sh-p">Jouer contre l’ordinateur</span>';AN=null;if(G&&!G.over){gShow();return;}
  G=null;bReset({eng:new Engine(START)});bDraw();ribbon('Nouvelle partie');gSetup();}
function gSetup(){
  say('♟ Partie','Prêt à jouer ?','<p>Choisis ton adversaire à droite, puis lance la partie. Joue <b>lentement</b> : une partie réfléchie t’apprend plus que dix parties rapides.</p><p>Le <b>coach</b> te prévient quand un coup perd du matériel, te montre pourquoi, et te laisse le reprendre.</p>','',[['▶ Commencer',()=>gStart(),1],['🔍 Analyser une partie',()=>anOpen()]]);
  gPanel();
}
function gPanel(){
  let h='<span class="badge">♟ Jouer</span>';
  if(!G||G.over){
    h+='<div class="rsec"><h4>Adversaire</h4>'+LV.map((l,i)=>'<label class="lv'+(PL.lv===i?' on':'')+'"><input type="radio" name="lv" value="'+i+'" '+(PL.lv===i?'checked':'')+'><b>'+(i+1)+'. '+l[0]+'</b><span>'+l[1]+'</span></label>').join('')+'</div>';
    h+='<div class="rsec"><h4>Ta couleur</h4><div class="pzbtns">'+[['w','Blancs'],['b','Noirs']].map(([c,n])=>'<button class="'+(PL.col===c?'primary':'')+'" onclick="PL.col=\''+c+'\';gSave();gPanel()">'+n+'</button>').join('')+'</div></div>';
    h+='<label class="lv"><input type="checkbox" id="coachbox" '+(PL.coach?'checked':'')+'><b>Coach</b><span>me prévenir de mes grosses erreurs</span></label><p class="tipline">Bilan : '+PL.w+' victoire(s), '+PL.d+' nulle(s), '+PL.l+' défaite(s). Quand tu gagnes trois fois de suite sans aide, monte d’un cran.</p>';
  } else {
    h+='<h3>'+LV[G.lv][0]+'</h3>';
  }
  if(G&&G.h.length){h+='<div class="rsec"><h4>La partie</h4><div class="notation" id="gnot">'+G.h.map((m,i)=>(i%2===0?(i/2+1)+'.':'')+'<span class="nm'+(m.q?' q'+m.q:'')+'">'+m.san+(m.q===2?'??':m.q===1?'?':'')+'</span> ').join('')+'</div></div>';}
  $('rtdyn').innerHTML=h;const n=$('gnot');if(n)n.scrollTop=n.scrollHeight;
  document.querySelectorAll('input[name=lv]').forEach(i=>i.onchange=()=>{PL.lv=+i.value;gSave();gPanel();});
  const c=$('coachbox');if(c)c.onchange=()=>{PL.coach=c.checked;gSave();};
}
function gSave(){saveK('nimzo_play_v1',PL);}
function gStart(){
  G={lv:PL.lv,me:PL.col,eng:new Engine(START),h:[],pos:{},half:0,over:null,busy:false,an:null,help:0,errs:[]};
  bReset({eng:G.eng,orient:G.me,onMove:u=>gMove(u)});bDraw();ribbon('Niveau '+(G.lv+1)+' · '+LV[G.lv][0]);gPanel();gTurn();
}
function gShow(){B.eng=G.eng;bReset({eng:G.eng,orient:G.me,onMove:u=>gMove(u),last:G.last||null});bDraw();ribbon('Niveau '+(G.lv+1)+' · '+LV[G.lv][0]);gPanel();gTurn();}
function gKey(e){return e.fen().split(' ').slice(0,4).join(' ');}
function gCheckEnd(){
  const e=G.eng;if(!e.hasLegal()){const win=e.inCheck(e.turn);gEnd(win?(e.turn===G.me?'l':'w'):'d',win?'Échec et mat':'Pat');return true;}
  const p=e.fen().split(' ')[0].replace(/[^a-zA-Z]/g,'').replace(/k/gi,'');
  if(!p||/^[bnBN]$/.test(p)){gEnd('d','Matériel insuffisant');return true;}
  if((G.pos[gKey(e)]||0)>=3){gEnd('d','Même position trois fois');return true;}
  if(G.half>=100){gEnd('d','50 coups sans prise ni coup de pion');return true;}
  return false;
}
async function gApply(u){
  const x=findUci(G.eng,u),pc=G.eng.b[x.r][x.c],cap=G.eng.b[x.m[0]][x.m[1]];const rec={fen:G.eng.fen(),u,half:G.half,last:G.last||null};
  rec.san=await bPlay(u,G.eng.turn===G.me?140:430);G.last=B.last;G.half=(pc.toUpperCase()==='P'||cap)?0:G.half+1;const k=gKey(G.eng);G.pos[k]=(G.pos[k]||0)+1;G.h.push(rec);return rec;
}
async function gTurn(){
  const g=G;if(!g||g.over)return;
  if(g.eng.turn===g.me){
    B.can=true;g.busy=false;bDraw();gAsk();
    if(PL.coach&&(!g.an||g.an.fen!==g.eng.fen())){const fen=g.eng.fen();try{const r=await SF.go(fen,{ms:600});if(G===g&&g.eng.fen()===fen)g.an={fen,r};}catch(e){}}
    return;
  }
  B.can=false;g.busy=true;say('♟ Partie','L’ordinateur réfléchit…','<p>Pendant ce temps : <b>que ferais-tu à sa place ?</b></p>','');
  let u;const L=LV[g.lv][2];
  try{
    if(L.margin){const all=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(g.eng.b[r][c]&&g.eng.color(g.eng.b[r][c])===g.eng.turn)for(const m of g.eng.legalMoves(r,c))all.push(sq(r,c)+sq(m[0],m[1])+(g.eng.b[r][c].toUpperCase()==='P'&&(m[0]===0||m[0]===7)?'q':''));
      if(Math.random()<L.rnd)u=all[Math.floor(Math.random()*all.length)];
      else{const a=await SF.go(g.eng.fen(),{nodes:L.nodes,multipv:Math.min(8,all.length)});const top=cpOf(a[0]);const ok=a.filter(x=>x&&top-cpOf(x)<=L.margin);u=ok[Math.floor(Math.random()*ok.length)].pv[0];}
      await sleep(500);}
    else{const a=await SF.go(g.eng.fen(),L);u=a.best;}
  }catch(e){say('♟ Partie','Moteur indisponible','<p>Ton navigateur a bloqué le moteur ('+e.message+'). Essaie avec Chrome ou Edge à jour.</p>','k-bad');return;}
  if(G!==g||S.view!=='play')return;
  await gApply(u);if(G!==g)return;gPanel();if(gCheckEnd())return;gTurn();
}
function gAsk(x){
  const l=G.h[G.h.length-1],mineLast=l&&G.h.length%2===(G.me==='w'?0:1);
  const chk=G.eng.inCheck(G.eng.turn);
  say('♟ Partie','À toi de jouer',(x||'')+(l&&mineLast?'<p>Il vient de jouer <b>'+l.san+'</b>.</p>':'')+(chk?'<p class="fd bad"><b>Tu es en échec.</b> Prendre, s’interposer ou fuir ?</p>':'')+'<ol class="routine"><li>Que <b>menace</b> son dernier coup ?</li><li>Ai-je un <b>échec</b>, une <b>prise</b>, une <b>menace</b> ?</li><li>Si je joue ça, <b>que répond-il</b> ?</li></ol>','',
    [['💡 Conseil',gHint],['↶ Reprendre',gUndo],['🏳 Abandonner',()=>gEnd('l','Abandon')]]);
}
async function gHint(){
  const g=G;if(!g||g.busy||!B.can)return;const fen=g.eng.fen();g.help++;
  try{const r=g.an&&g.an.fen===fen?g.an.r:await SF.go(fen,{ms:700});if(G!==g||g.eng.fen()!==fen)return;const u=r[0].pv[0];
    if(g.hf===fen){B.arrows=[u.slice(0,4)+':g'];B.marks=[];bDraw();gAsk('<p class="fd info">💡 Le moteur jouerait <b>'+uciSan(fen,[u])[0]+'</b>. Essaie de comprendre <b>pourquoi</b> avant de le jouer.</p>');}
    else{g.hf=fen;B.marks=[u.slice(0,2)+':y'];bDraw();gAsk('<p class="fd info">💡 Un bon coup existe avec la pièce entourée. Clique encore sur Conseil pour voir la case.</p>');}
  }catch(e){}
}
function gUndo(){
  const g=G;if(!g||g.busy)return;const n=g.eng.turn===g.me?2:1;if(g.h.length<n)return;
  for(let i=0;i<n;i++){const k=gKey(g.eng);if(g.pos[k])g.pos[k]--;const r=g.h.pop();g.eng=new Engine(r.fen);g.half=r.half;g.last=r.last;}
  g.errs=g.errs.filter(e=>e.i<g.h.length);g.help++;g.an=null;B.eng=g.eng;B.last=g.last;B.arrows=[];B.marks=[];B.sel=null;gPanel();gTurn();
}
async function gMove(u){
  const g=G;if(!g||g.busy)return;g.busy=true;B.can=false;const fen=g.eng.fen();
  const rec=await gApply(u);if(G!==g)return;gPanel();
  if(!g.eng.hasLegal()){gCheckEnd();return;}
  if(PL.coach){
    say('🧑‍🏫 Coach','Je vérifie ton coup…','<p>'+rec.san+'</p>','');
    try{
      const a=g.an&&g.an.fen===fen?g.an.r:await SF.go(fen,{ms:600}),b=await SF.go(g.eng.fen(),{ms:600});if(G!==g||S.view!=='play')return;
      const va=cpOf(a[0]),vb=-cpOf(b[0]),loss=va-vb,best=a[0].pv[0];
      if(best!==u&&loss>=90&&va>-700&&vb<900){
        rec.q=loss>=220?2:1;const er={i:g.h.length-1,fen,u,san:rec.san,best,bs:uciSan(fen,[best])[0],re:uciSan(g.eng.fen(),b[0].pv,3),q:rec.q};g.errs.push(er);
        if(rec.q===2){
          B.arrows=[b[0].pv[0].slice(0,4)+':r'];B.marks=[];bDraw();gPanel();
          say('🧑‍🏫 Coach','Attention, erreur importante','<p><b>'+rec.san+'</b> permet <b>'+er.re[0]+'</b>'+(b[0].mate>0?', et un <b>mat en '+b[0].mate+'</b>':'')+' (flèche rouge).</p><p>'+coachWhy(fen,u,b[0])+'</p><p>Quelle question de la routine as-tu oubliée ?</p>','k-bad',
            [['↶ Reprendre mon coup',()=>{g.busy=false;gUndo();},1],['Continuer quand même',()=>{B.arrows=[];bDraw();gNext(g);}]]);
          return;
        }
      }
    }catch(e){}
  }
  gNext(g);
}
function gNext(g){if(G!==g)return;gPanel();if(gCheckEnd())return;gTurn();}
/* explication simple de l'erreur, à partir du matériel perdu dans la suite du moteur */
function coachWhy(fen,u,b){
  if(b.mate>0)return 'Ton roi n’a plus assez de défenseurs.';
  const val={p:1,n:3,b:3,r:5,q:9},nom={p:'un pion',n:'un cavalier',b:'un fou',r:'une tour',q:'ta dame'};
  const e=new Engine(fen);const x=findUci(e,u);e.doMove(x.r,x.c,x.m);const y=findUci(e,b.pv[0]);if(!y)return '';
  const cap=e.b[y.m[0]][y.m[1]],at=sq(y.m[0],y.m[1]);const f=e.clone();f.doMove(y.r,y.c,y.m);
  if(cap){const k=cap.toLowerCase();return (at===u.slice(2,4)?'La pièce que tu viens de jouer est en prise : ':'Tu perds ')+nom[k]+' en '+at+'.';}
  const [r,c]=rc(at),opp=f.turn;let hit=[];const F=f.clone();F.turn=opp==='w'?'b':'w';for(const m of F.pseudo(r,c)){const t=F.b[m[0]][m[1]];if(t&&F.color(t)===opp&&t.toLowerCase()!=='p')hit.push(t.toLowerCase());}
  if(hit.length>=2)return 'C’est une <b>double attaque</b> : une seule pièce en menace '+hit.length+' à la fois.';
  if(f.inCheck(opp))return 'L’échec te force à réagir, et la suite lui rapporte du matériel.';
  return 'Sa menace suivante est difficile à parer : '+uciSan(e.fen(),b.pv,4).join(' ')+'.';
}
function gEnd(res,why){
  const g=G;g.over=res;g.busy=true;B.can=false;PL[res]++;gSave();dayDone('jeu');bDraw();
  const T={w:'🏆 Victoire !',d:'Partie nulle',l:'Défaite'}[res];
  let h='<p><b>'+why+'.</b> '+(res==='w'?(g.help?'Avec '+g.help+' aide(s). Essaie maintenant sans.':'Sans aucune aide, bravo !'):'Une partie perdue et relue vaut mieux que dix parties oubliées.')+'</p>';
  const E=g.errs.slice().sort((a,b)=>b.q-a.q||a.i-b.i).slice(0,6).sort((a,b)=>a.i-b.i);
  h+=E.length?'<p><b>À revoir.</b> Clique sur une erreur et cherche mieux :</p><div class="errs">'+E.map(x=>'<button class="chip'+(x.q===2?' weak':'')+'" data-i="'+x.i+'">'+(Math.floor(x.i/2)+1)+(x.i%2?'...':'.')+x.san+(x.q===2?'??':'?')+'</button>').join('')+'</div>':(PL.coach?'<p>Le coach n’a relevé aucune erreur importante.</p>':'');
  say('♟ Partie',T,h,res==='w'?'k-good':'k-end',[['↺ Nouvelle partie',()=>{G=null;openPlay();},1]]);
  document.querySelectorAll('.errs .chip').forEach(b=>b.onclick=()=>{const x=E.find(x=>x.i===+b.dataset.i);gReview(x,g.me,()=>{PL[res]--;bReset({eng:g.eng,orient:g.me,last:g.last});gEnd(res,why);});});gPanel();
}
function gReview(x,me,back){
  bReset({eng:new Engine(x.fen),orient:me,can:true,onMove:async u=>{
    B.can=false;await bPlay(u,140);
    if(u===x.best){say('🧑‍🏫 Revue','✓ C’est mieux !','<p><b>'+x.bs+'</b> était le meilleur coup.</p>','k-good',[['← Bilan',back,1]]);return;}
    const san=uciSan(x.fen,[u])[0];let t='';try{const r=B.eng.hasLegal()?await SF.go(B.eng.fen(),{ms:500}):null,a=await SF.go(x.fen,{ms:500});if(r&&cpOf(a[0])+cpOf(r[0])<60)t='<b>'+san+'</b> est également bon !';}catch(e){}
    B.eng=new Engine(x.fen);B.last=null;B.arrows=t?[]:[x.best.slice(0,4)+':g'];bDraw();say('🧑‍🏫 Revue',t?'✓ Bien':'La réponse','<p>'+(t||'Le moteur préférait <b>'+x.bs+'</b> (flèche verte).')+'</p>',t?'k-good':'',[['← Bilan',back,1]]);}});
  bDraw();say('🧑‍🏫 Revue','Rejoue ce moment','<p>Ici, tu as joué <b>'+x.san+'</b>, et l’adversaire pouvait répondre <b>'+x.re.join(' ')+'</b>.</p><p>🎯 Trouve mieux.</p>','',[['← Bilan',back]]);
}

/* ============ ANALYSER UNE PARTIE (PGN de Lichess, Chess.com…) ============ */
let AN=null;
function pgnMoves(t){
  t=t.replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ').replace(/^\s*\[[^\]]*\]\s*$/gm,' ');
  while(/\([^()]*\)/.test(t))t=t.replace(/\([^()]*\)/g,' '); // variantes
  const L=t.replace(/\$\d+/g,' ').replace(/\d+\s*\.(\s*\.\.)?/g,' ').replace(/1-0|0-1|1\/2-1\/2|\*/g,' ').split(/\s+/).filter(Boolean);
  const fr=L.some(m=>/^[CFTD][a-h1-8x]/.test(m)),M={C:'N',F:'B',T:'R',D:'Q',R:'K'};
  return L.map(m=>fr?m.replace(/^[CFTDR]/,x=>M[x]).replace(/=([CFTD])/,(a,x)=>'='+M[x]):m);
}
function anOpen(err,txt){
  G=null;AN={};const me=PL.anc||'w';bReset({eng:new Engine(START)});bDraw();ribbon('Analyse de partie');$('rtdyn').innerHTML='<span class="badge">🔍 Analyse</span><p class="tipline">Sur <b>Lichess</b> : ouvre la partie, onglet « Partager et exporter », copie le PGN. Sur <b>Chess.com</b> : bouton « Partager », puis « PGN ». La partie reste dans ton navigateur : rien n’est envoyé.</p><p class="tipline">Avant de lancer le moteur, rejoue la partie de tête et cherche <b>toi-même</b> le tournant.</p>';
  say('🔍 Analyse','Colle ta partie',(err?'<p class="fd bad">'+err+'</p>':'')+'<textarea id="pgn" rows="7" aria-label="Partie au format PGN" placeholder="1. e4 e5 2. Nf3 Nc6 3. Bc4 …"></textarea><p>Je jouais les <label><input type="radio" name="anc" value="w" '+(me==='w'?'checked':'')+'> Blancs</label> <label><input type="radio" name="anc" value="b" '+(me==='b'?'checked':'')+'> Noirs</label></p>','',[['🔍 Analyser',anRun,1],['← Retour',()=>{AN=null;openPlay();}]]);
  if(txt)$('pgn').value=txt;
}
async function anRun(){
  const txt=$('pgn').value,me=document.querySelector('input[name=anc]:checked').value;PL.anc=me;gSave();
  const mv=pgnMoves(txt);if(!mv.length){anOpen('Aucun coup trouvé. Colle le texte de la partie, par exemple : 1. e4 e5 2. Nf3',txt);return;}
  const e=new Engine(START),L=[];
  if(/\[FEN /i.test(txt)){anOpen('Cette partie ne commence pas de la position de départ : ce cas n’est pas encore pris en charge.',txt);return;}
  for(let i=0;i<mv.length;i++){const x=findSan(e,mv[i]);if(!x){anOpen('Je n’ai pas compris le coup '+(Math.floor(i/2)+1)+(i%2?'...':'.')+' « '+mv[i].replace(/</g,'')+' ». Vérifie le texte à cet endroit.',txt);return;}
    const fen=e.fen(),san=frSan(x.san),u=sq(x.r,x.c)+sq(x.m[0],x.m[1])+(x.m[3]?x.m[3].toLowerCase():e.b[x.r][x.c].toUpperCase()==='P'&&(x.m[0]===0||x.m[0]===7)?'q':'');e.doMove(x.r,x.c,x.m);L.push({i,fen,san,u,w:i%2===0,over:!e.hasLegal()});}
  const A=AN={me,L,errs:[]},end=e.fen(),V=[];
  for(let i=0;i<=L.length;i++){
    if(AN!==A||S.view!=='play')return;
    say('🔍 Analyse','J’étudie la partie…','<p>Position '+Math.min(i+1,L.length)+' sur '+L.length+'.</p><div class="lbar"><i style="width:'+i/L.length*100+'%"></i></div>','',[['Arrêter',()=>anOpen('',txt)]]);
    if(i===L.length&&L[i-1].over){V.push(null);break;}
    try{V.push(await SF.go(i<L.length?L[i].fen:end,{ms:320}));}catch(err){anOpen('Moteur indisponible : '+err.message,txt);return;}
  }
  if(AN!==A||S.view!=='play')return;
  let sum=0,n=0;L.forEach((m,i)=>{if((m.w?'w':'b')!==me||(m.over&&!V[i+1]))return;const va=cpOf(V[i][0]),vb=-cpOf(V[i+1][0]),loss=Math.max(0,va-vb),best=V[i][0].pv[0];n++;sum+=Math.min(loss,600);
    if(best!==m.u&&loss>=90&&va>-700&&vb<900){m.q=loss>=220?2:1;A.errs.push({i,fen:m.fen,u:m.u,san:m.san,best,bs:uciSan(m.fen,[best])[0],re:uciSan(i+1<L.length?L[i+1].fen:end,V[i+1][0].pv,3),q:m.q,loss,why:coachWhy(m.fen,m.u,V[i+1][0])});}});
  A.end=end;A.avg=n?sum/n/100:0;anShow();
}
function anShow(){
  const A=AN,big=A.errs.filter(x=>x.q===2),first=A.errs.slice().sort((a,b)=>b.loss-a.loss)[0],ph=[0,0,0];A.errs.forEach(x=>ph[x.i<20?0:x.i<60?1:2]++);
  bReset({eng:new Engine(A.end),orient:A.me});bDraw();ribbon('Analyse terminée');
  const lab=x=>(Math.floor(x.i/2)+1)+(x.i%2?'...':'.')+x.san+(x.q===2?'??':'?');
  const w=ph.indexOf(Math.max(...ph));
  say('🔍 Analyse',A.errs.length?big.length+' grosse(s) erreur(s), '+(A.errs.length-big.length)+' imprécision(s)':'Aucune erreur importante !','<p>Perte moyenne : <b>'+A.avg.toFixed(2)+'</b> pion par coup.'+(A.errs.length>2?' La plupart de tes erreurs sont '+['dans l’<b>ouverture</b>','au <b>milieu de partie</b>','en <b>finale</b>'][w]+'.':'')+'</p>'+(first?'<p>Le tournant probable : <b>'+lab(first)+'</b>. Clique sur chaque coup et <b>cherche mieux</b> avant de voir la réponse :</p><div class="errs">'+A.errs.map(x=>'<button class="chip'+(x.q===2?' weak':'')+'" data-i="'+x.i+'">'+lab(x)+'</button>').join('')+'</div><p class="tipline">Puis écris une phrase dans ton carnet : pourquoi as-tu joué ce coup ?</p>':'<p>Belle partie. Le moteur réfléchit peu de temps par coup : il peut manquer des finesses.</p>'),'k-end',[['Autre partie',()=>anOpen(),1]]);
  document.querySelectorAll('.errs .chip').forEach(b=>b.onclick=()=>{const x=A.errs.find(x=>x.i===+b.dataset.i);gReview(x,A.me,()=>{AN=A;anShow();});});
  $('rtdyn').innerHTML='<span class="badge">🔍 Analyse</span><div class="rsec"><h4>La partie</h4><div class="notation">'+A.L.map((m,i)=>(i%2===0?(i/2+1)+'.':'')+'<span class="nm'+(m.q?' q'+m.q:'')+'">'+m.san+(m.q===2?'??':m.q===1?'?':'')+'</span> ').join('')+'</div></div>';
}

/* ============ PARCOURS (accueil) ============ */
const LEVELS=[
 {n:1,t:'Débutant',e:'jusqu’à environ 800 Elo',d:'Les pièces, le mat, ne plus rien donner, les premières tactiques.',but:'Finir une partie sans laisser de pièce en prise et mater avec la dame.'},
 {n:2,t:'Intermédiaire',e:'environ 800 à 1400 Elo',d:'Le système de Nimzowitsch : développement, colonnes ouvertes, clouage, pion passé, jeu de position.',but:'Avoir un plan à chaque coup.'},
 {n:3,t:'Joueur de club',e:'environ 1400 à 1800 Elo',d:'Le calcul, les finales exactes, ton répertoire (italienne avec les Blancs, 1...e5 et 1...d5 avec les Noirs) et les structures de pions.',but:'Calculer quatre coups, et ne plus gâcher une finale gagnée.'},
 {n:4,t:'Expert',e:'environ 1800 à 2200 Elo',d:'Attaque sur le roque, sacrifices à long terme, déséquilibres, finales techniques, et l’analyse de tes propres parties.',but:'Juger une position, et apprendre seul de chaque partie.'},
 {n:5,t:'Maître',e:'à partir de 2200 Elo',d:'Six parties de champions du monde, la défense, les études immortelles, le mat fou et cavalier, et la préparation des tournois.',but:'Penser comme un maître. Le niveau lui-même se gagne ensuite en tournoi.'}];
const today=()=>new Date().toLocaleDateString('fr-CA');
let DY=loadK('nimzo_day_v1',{});if(DY.d!==today())DY={d:today(),streak:DY.streak||0,lastd:DY.d,pz:0,cours:0,jeu:0};
function dayDone(k){if(DY.d!==today())DY={d:today(),streak:DY.streak||0,lastd:DY.d,pz:0,cours:0,jeu:0};
  if(!DY.on){DY.on=1;const y=new Date(Date.now()-DAY).toLocaleDateString('fr-CA');DY.streak=DY.lastd===y?DY.streak+1:1;}DY[k]++;saveK('nimzo_day_v1',DY);}
function nextLesson(){for(let ci=0;ci<CHAPTERS.length;ci++)for(let pi=0;pi<CHAPTERS[ci].parts.length;pi++)if(!trained.has(CHAPTERS[ci].parts[pi].id))return [ci,pi];return null;}
function openHome(){
  stopPlay();PG=null;setView('home');saveK('nimzo_last_v2',{v:'home'});
  const nx=nextLesson(),due=dueList().length,first=!watched.size&&!trained.size&&!PS.n;
  const P=nx&&CHAPTERS[nx[0]].parts[nx[1]];
  const tick=(ok,t,s,b)=>'<div class="task'+(ok?' ok':'')+'"><i>'+(ok?'✓':'')+'</i><div><b>'+t+'</b><span>'+s+'</span></div>'+b+'</div>';
  let h=(window.carteInstall?carteInstall():'')+'<div class="hgrid"><section class="card today"><h2>'+(first?'Bienvenue !':'Ta séance du jour')+'</h2><p class="hsub">'+(first?'On part de zéro et on monte marche par marche. Une séance fait environ 30 minutes.':(DY.streak>1?'🔥 '+DY.streak+' jours de suite. ':'')+'La régularité compte plus que la durée.')+'</p>'+
   tick(DY.cours>0,P?P.title:'Tous les cours sont terminés',P?CHAPTERS[nx[0]].label:'Refais tes chapitres préférés','<button class="primary" onclick="'+(nx?'openPart('+nx[0]+','+nx[1]+')':'openPart(0,0)')+'">'+(first?'Commencer':'Leçon')+'</button>')+
   (due?tick(false,due+' problème(s) à revoir','Ceux que tu as ratés, au bon moment','<button onclick="openPuzzles(\'rev\')">Réviser</button>'):'')+
   tick(DY.pz>=10,'10 problèmes',Math.min(DY.pz,10)+' / 10 aujourd’hui · ta cote : '+PS.r,'<button onclick="openPuzzles(\'niveau\')">Résoudre</button>')+
   tick(DY.jeu>0,'Une partie lente','Contre l’ordinateur, avec le coach','<button onclick="openPlay()">Jouer</button>')+'</section>';
  h+='<section class="card"><h2>Comment progresser</h2><ul class="hlist"><li><b>Regarde</b> la leçon, avec les flèches et les variantes.</li><li><b>Fais</b> les exercices tout de suite après.</li><li><b>Répète</b> : les problèmes ratés reviennent après 1, 3, 7, 21 et 60 jours.</li><li><b>Joue</b> une partie lente et relis tes erreurs.</li></ul><p class="tipline"><b>Et grand maître ?</b> C’est un titre officiel de la FIDE : 2500 Elo et des normes obtenues en tournoi. Il demande en général des années de travail, de compétition et un entraîneur. Ce site te donne la méthode et les bases ; le reste se gagne devant l’échiquier.</p></section></div>';
  LEVELS.forEach(L=>{
    const cs=CHAPTERS.map((c,i)=>[c,i]).filter(([c])=>c.level===L.n),ps=cs.flatMap(([c])=>c.parts),dn=ps.filter(p=>trained.has(p.id)).length;
    h+='<section class="card lvl'+(L.todo?' todo':'')+'"><div class="lhead"><span class="lnum">'+L.n+'</span><div><h2>'+L.t+' <small>'+L.e+'</small></h2>'+(L.d?'<p class="hsub">'+L.d+' <b>But :</b> '+L.but+'</p>':'<p class="hsub">Au programme, pas encore écrit.</p>')+'</div>'+(ps.length?'<span class="lprog">'+dn+' / '+ps.length+'</span>':'')+'</div>';
    if(ps.length)h+='<div class="lbar"><i style="width:'+dn/ps.length*100+'%"></i></div><div class="lchs">'+cs.map(([c,i])=>{const k=c.parts.filter(p=>trained.has(p.id)).length;const f=c.parts.findIndex(p=>!trained.has(p.id));return '<button class="lch'+(k===c.parts.length?' ok':'')+'" onclick="openPart('+i+','+Math.max(0,f)+')"><b>'+c.no+'</b><span>'+c.title+'</span><small>'+(k===c.parts.length?'✓':k+'/'+c.parts.length)+'</small></button>';}).join('')+'</div>';
    else h+='<ul class="ltodo">'+L.todo.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
    h+='</section>';
  });
  $('home').innerHTML=h;window.scrollTo(0,0);
}
$('nHome').onclick=openHome;$('nCourse').onclick=()=>{const l=nextLesson()||[0,0];if(S.frames.length&&S.view!=='course')openPart(S.ci,S.pi);else openPart(l[0],l[1]);};
$('nPuz').onclick=()=>openPuzzles();$('nPlay').onclick=openPlay;
