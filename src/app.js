/* ============ NOTATION (SAN) ============ */
const FRL={N:'C',B:'F',R:'T',Q:'D',K:'R'};
Engine.prototype.hasLegal=function(){for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=this.b[r][c];if(p&&this.color(p)===this.turn&&this.legalMoves(r,c).length)return true;}return false;};
Engine.prototype.san=function(r,c,m){
  const pc=this.b[r][c],T=pc.toUpperCase();let s;
  if(m[2]==='cK'||m[2]==='ck')s='O-O';
  else if(m[2]==='cQ'||m[2]==='cq')s='O-O-O';
  else{
    const cap=!!this.b[m[0]][m[1]]||m[2]==='ep',dest=sq(m[0],m[1]);
    if(T==='P'){s=(cap?'abcdefgh'[c]+'x':'')+dest;if(m[0]===0||m[0]===7)s+='='+(m[3]||'Q').toUpperCase();}
    else{
      const amb=[];
      for(let rr=0;rr<8;rr++)for(let cc=0;cc<8;cc++){if((rr!==r||cc!==c)&&this.b[rr][cc]===pc&&this.legalMoves(rr,cc).some(x=>x[0]===m[0]&&x[1]===m[1]))amb.push([rr,cc]);}
      let d='';
      if(amb.length){if(!amb.some(a=>a[1]===c))d='abcdefgh'[c];else if(!amb.some(a=>a[0]===r))d=''+(8-r);else d=sq(r,c);}
      s=T+d+(cap?'x':'')+dest;
    }
  }
  const cl=this.clone();cl.doMove(r,c,m);
  if(cl.inCheck(cl.turn))s+=cl.hasLegal()?'+':'#';
  return s;
};
function frSan(s){return s.replace(/^[NBRQK]/,x=>FRL[x]).replace(/=([NBRQ])/,(a,x)=>'='+FRL[x]).replace(/O/g,'0');}
function findSan(e,want){
  const norm=s=>s.replace(/[+#!?x=]/g,'').replace(/0/g,'O');
  const w=norm(want);const pr=(want.match(/=([QRBN])/)||[])[1];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=e.b[r][c];if(!p||e.color(p)!==e.turn)continue;
    for(const m of e.legalMoves(r,c)){if(pr){m[2]=m[2]||'';m[3]=e.turn==='w'?pr:pr.toLowerCase();}const s=e.san(r,c,m);if(norm(s)===w)return {r,c,m,san:s};}
  }
  return null;
}

/* ============ COMPILATION D'UNE PARTIE EN « IMAGES » ============ */
function compilePart(P,chapNo,counter){
  const frames=[];const e0=new Engine(P.fen);
  frames.push({kind:'intro',fen:e0.fen(),depth:0,path:[],comment:P.intro,arrows:P.arrows||[],marks:P.marks||[]});
  const addRule=(rule)=>{if(!rule)return null;counter.n++;return Object.assign({no:chapNo+'.'+counter.n},rule);};
  function walk(line,st,depth,path,branchFen,log){
    for(const it0 of line){
      const it=typeof it0==='string'?{m:it0}:it0;
      if(it.v){
        const startFen=st.eng.fen(),vpath=path.concat(it.v);
        frames.push({kind:'var-in',fen:startFen,depth:depth+1,path:vpath,branchFen:startFen,title:it.v,comment:it.c||'',arrows:it.arrows||[],marks:it.marks||[],rule:addRule(it.rule)});
        const st2={eng:st.eng.clone(),num:st.num};const vlog=[];
        walk(it.line,st2,depth+1,vpath,startFen,vlog);
        frames.push({kind:'var-out',fen:startFen,fenFrom:st2.eng.fen(),depth,path,branchFen,title:it.v,comment:it.back||'Revenons à la partie.',rewind:vlog.slice().reverse(),arrows:it.backArrows||[],marks:it.backMarks||[],rule:addRule(it.backRule)});
        continue;
      }
      if(it.fen){st.eng=new Engine(it.fen);st.num=+(it.fen.split(' ')[5]||1);log.length=0;}
      if(it.m){
        const white=st.eng.turn==='w';const mv=findSan(st.eng,it.m);
        if(!mv)throw new Error('Coup impossible « '+it.m+' » dans '+P.id+' ('+st.eng.fen()+')');
        const want=(it.m.match(/[+#]/)||[''])[0],got=(mv.san.match(/[+#]$/)||[''])[0];
        if(want!==got&&typeof COMPILE_WARN!=='undefined')COMPILE_WARN.push(P.id+' : « '+it.m+' » donne '+mv.san);
        const fenBefore=st.eng.fen();st.eng.doMove(mv.r,mv.c,mv.m);
        const ann=(it.m.match(/[!?]+$/)||[''])[0];
        if(P.solo)st.eng.turn='w';
        const label=(P.solo?'':white?st.num+'.':st.num+'...')+frSan(mv.san)+ann;
        const f={kind:'move',fen:st.eng.fen(),fenBefore,from:sq(mv.r,mv.c),to:sq(mv.m[0],mv.m[1]),san:frSan(mv.san)+ann,num:st.num,white,label,depth,path,branchFen,comment:it.c||'',arrows:it.arrows||[],marks:it.marks||[],rule:addRule(it.rule),mateClaim:it.mate||0};
        if(!white)st.num++;
        frames.push(f);log.push({from:f.from,to:f.to,fenBefore});
      } else {
        frames.push({kind:'note',scene:!!it.fen,fen:st.eng.fen(),depth,path,branchFen,comment:it.c||'',arrows:it.arrows||[],marks:it.marks||[],rule:addRule(it.rule)});
      }
    }
  }
  const st={eng:e0.clone(),num:+(P.fen.split(' ')[5]||1)};
  walk(P.line,st,0,[],null,[]);
  frames.push({kind:'end',fen:st.eng.fen(),depth:0,path:[],comment:P.outro||'',arrows:[],marks:[]});
  return frames;
}

/* ============ UTILITAIRES ============ */
const $=id=>document.getElementById(id);
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function loadK(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function saveK(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
const plain=s=>(s||'').replace(/<[^>]+>/g,'');

/* ============ CHAPITRES ============ */
const CHAPTERS=[];
(function(){
  const addLevel=(L,k,lv,nm)=>L.forEach((C,i)=>{
    const ch={no:k+(i+1),level:lv,label:nm+' · Chapitre '+k+(i+1)+' — '+C.title,module:C.title,title:C.title,intro:C.intro,parts:C.parts,lessons:[]};
    const counter={n:0};
    ch.parts.forEach(P=>{try{P.frames=compilePart(P,ch.no,counter);}catch(err){console.error(err);P.frames=[{kind:'intro',fen:P.fen,depth:0,path:[],comment:'⚠ '+err.message,arrows:[],marks:[]}];}});
    CHAPTERS.push(ch);
  });
  addLevel(DEBUT,'D',1,'Débutant');
  const mods=[];LESSONS.forEach(L=>{if(!mods.includes(L.module))mods.push(L.module);});
  mods.forEach((m,i)=>{
    const C=COURSE[i+1]||{};
    const ch={no:i+1,level:2,label:'Intermédiaire · Chapitre '+(i+1)+' — '+(m.split('—')[1]||m).trim(),module:m,title:(m.split('—')[1]||m).trim(),intro:C.intro||'',parts:C.parts||[],lessons:[]};
    LESSONS.forEach((L,li)=>{if(L.module===m)ch.lessons.push(li);});
    const counter={n:0};
    ch.parts.forEach(P=>{try{P.frames=compilePart(P,ch.no,counter);}catch(err){console.error(err);P.error=err.message;P.frames=[{kind:'intro',fen:P.fen,depth:0,path:[],comment:'⚠ '+err.message,arrows:[],marks:[]}];}});
    CHAPTERS.push(ch);
  });
  addLevel(CLUB,'C',3,'Club');
  addLevel(EXPERT,'E',4,'Expert');
  addLevel(MAITRE,'M',5,'Maître');
})();

/* ============ ÉTAT ============ */
const KEY='nimzo_progress_v1';
let done=new Set(loadK(KEY,[]));
let watched=new Set(loadK('nimzo_watched_v1',[]));
let trained=new Set(loadK('nimzo_trained_v1',[]));
function save(){saveK(KEY,[...done]);}
function unlocked(i){return true;}
const S={view:'course',ci:0,pi:0,frames:[],idx:0,playing:false,timer:null,busy:false,speed:loadK('nimzo_speed_v1',1),orient:'w',open:new Set([0]),T:null};
// état du mode exercice (hérité)
let cur=0,eng=new Engine(),stepIdx=0,sel=null,sandbox=false,busy=false,lessonDone=false,stepFen='';

/* ============ ÉCHIQUIER ============ */
function onBoardClick(s){
  if(S.view==='train')return trainClick(s);
  if(S.view==='exos'||S.view==='puz'||S.view==='play')return bClick(s);
  if(S.view==='exercise')return onSquare(s);
}
function drawPos(src,o){
  o=o||{};const e=typeof src==='string'?new Engine(src):src;
  const flip=o.orient==='b';S.orient=o.orient||'w';
  const box=$('sqs');box.innerHTML='';
  let legal=[];if(o.sel){const [sr,sc]=rc(o.sel);legal=e.legalMoves(sr,sc);}
  for(let ri=0;ri<8;ri++)for(let ci=0;ci<8;ci++){
    const r=flip?7-ri:ri,c=flip?7-ci:ci,s=sq(r,c);
    const d=document.createElement('div');
    d.className='sqr '+((r+c)%2===0?'l':'d');d.dataset.sq=s;
    if(o.last&&o.last.includes(s))d.classList.add('lm');
    if(o.sel===s)d.classList.add('sel');
    const pc=e.b[r][c];
    if(pc){const span=document.createElement('div');span.className='pc '+(isW(pc)?'w':'b');span.textContent=GLYPH[pc];d.appendChild(span);}
    if(legal.some(m=>m[0]===r&&m[1]===c)){const dm=document.createElement('div');dm.className=pc?'dotcap':'dotmove';d.appendChild(dm);}
    if(ri===7){const co=document.createElement('div');co.className='coord f';co.textContent='abcdefgh'[c];d.appendChild(co);}
    if(ci===0){const co=document.createElement('div');co.className='coord r';co.textContent=8-r;d.appendChild(co);}
    d.onclick=()=>onBoardClick(s);
    box.appendChild(d);
  }
}
const ACOL={g:'#43b86b',r:'#e2513b',b:'#3f8fe0',y:'#e9b33a'};
function sqXY(s){const f='abcdefgh'.indexOf(s[0]),r=+s[1]-1;const x=S.orient==='b'?7-f:f,y=S.orient==='b'?r:7-r;return [x*100+50,y*100+50];}
function drawArrows(arrows,marks){
  const svg=$('arrows');let h='<defs>';
  for(const k in ACOL)h+='<marker id="ah-'+k+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="'+ACOL[k]+'"/></marker>';
  h+='</defs>';
  (marks||[]).forEach(m=>{const [s,k]=m.split(':');const [x,y]=sqXY(s);h+='<circle class="mk" cx="'+x+'" cy="'+y+'" r="43" fill="none" stroke="'+ACOL[k||'g']+'" stroke-width="7"/>';});
  (arrows||[]).forEach(a=>{
    const [mv,k0]=a.split(':');const k=k0||'g';const p1=sqXY(mv.slice(0,2)),p2=sqXY(mv.slice(2,4));
    const dx=p2[0]-p1[0],dy=p2[1]-p1[1];const adx=Math.abs(dx),ady=Math.abs(dy);
    let pts=[p1];
    if((adx===100&&ady===200)||(adx===200&&ady===100))pts.push(ady>adx?[p1[0],p2[1]]:[p2[0],p1[1]]);
    const last=pts[pts.length-1];const lx=p2[0]-last[0],ly=p2[1]-last[1],len=Math.hypot(lx,ly)||1;
    const end=[p2[0]-lx/len*30,p2[1]-ly/len*30];pts.push(end);
    h+='<polyline class="ar" points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+ACOL[k]+'" stroke-width="17" stroke-linejoin="round" marker-end="url(#ah-'+k+')"/>';
  });
  svg.innerHTML=h;
}
function animateMove(from,to,ms){
  ms=ms||480;
  return new Promise(res=>{
    const fe=document.querySelector('[data-sq="'+from+'"]'),te=document.querySelector('[data-sq="'+to+'"]');
    const pc=fe&&fe.querySelector('.pc');
    if(!pc||!te){res();return;}
    const fr=fe.getBoundingClientRect(),tr=te.getBoundingClientRect();
    const g=pc.cloneNode(true);
    g.style.cssText='position:fixed;left:'+fr.left+'px;top:'+fr.top+'px;width:'+fr.width+'px;height:'+fr.height+'px;display:grid;place-items:center;z-index:60;margin:0;pointer-events:none;transition:left '+ms+'ms cubic-bezier(.4,.1,.3,1),top '+ms+'ms cubic-bezier(.4,.1,.3,1);';
    document.body.appendChild(g);pc.style.visibility='hidden';
    const tp=te.querySelector('.pc');if(tp&&ms>300)tp.style.opacity='.35';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{g.style.left=tr.left+'px';g.style.top=tr.top+'px';}));
    setTimeout(()=>{g.remove();res();},ms+40);
  });
}
function miniBoard(fen,orient){
  const e=new Engine(fen);let h='<div class="mini">';
  for(let ri=0;ri<8;ri++)for(let ci=0;ci<8;ci++){const r=orient==='b'?7-ri:ri,c=orient==='b'?7-ci:ci;const p=e.b[r][c];h+='<i class="'+((r+c)%2?'d':'l')+(p?(isW(p)?' w':' b'):'')+'">'+(p?GLYPH[p]:'')+'</i>';}
  return h+'</div>';
}

/* ============ BARRE LATÉRALE ============ */
function buildSidebar(){
  const side=$('side');side.innerHTML='';
  let lvl=0;
  CHAPTERS.forEach((ch,ci)=>{
    if(ch.level!==lvl){lvl=ch.level;side.insertAdjacentHTML('beforeend','<div class="lvh">Niveau '+lvl+' · '+LEVELS[lvl-1].t+'</div>');}
    const open=S.open.has(ci);
    const nP=ch.parts.length,wP=ch.parts.filter(p=>watched.has(p.id)).length;
    const nL=ch.lessons.length,dL=ch.lessons.filter(li=>done.has(LESSONS[li].id)).length;
    const h=document.createElement('div');h.className='chead'+(open?' open':'');
    h.innerHTML='<span class="cno">'+ch.no+'</span><span class="ctt">'+ch.title+'</span><span class="cstat">'+wP+'/'+nP+(nL?' · '+dL+'/'+nL:'')+'</span><span class="car">▾</span>';
    h.onclick=()=>{if(S.open.has(ci))S.open.delete(ci);else S.open.add(ci);const y=side.scrollTop;buildSidebar();side.scrollTop=y;};
    side.appendChild(h);
    if(!open)return;
    const body=document.createElement('div');body.className='cbody';
    if(nP){
      body.insertAdjacentHTML('beforeend','<div class="subh">📖 Cours commenté</div>');
      ch.parts.forEach((P,pi)=>{
        const el=document.createElement('div');
        const act=/course|train|exos/.test(S.view)&&S.ci===ci&&S.pi===pi;
        el.className='item'+(act?' active':'')+(watched.has(P.id)?' done':'');
        el.innerHTML='<div class="dot">'+(trained.has(P.id)?'★':watched.has(P.id)?'✓':'▶')+'</div><div>'+(ch.level!==2?'':'Partie ')+(pi+1)+' · '+P.title+'</div>';
        el.onclick=()=>openPart(ci,pi);body.appendChild(el);
      });
      const rb=document.createElement('div');rb.className='item recap';rb.innerHTML='<div class="dot">📜</div><div>Toutes les règles du chapitre</div>';
      rb.onclick=()=>openRecap(ci);body.appendChild(rb);
    } else {
      body.insertAdjacentHTML('beforeend','<div class="soon">📖 Cours commenté : bientôt</div>');
    }
    if(nL)body.insertAdjacentHTML('beforeend','<div class="subh">✎ Exercices</div>');
    ch.lessons.forEach(li=>{
      const L=LESSONS[li];const el=document.createElement('div');
      el.className='item'+(S.view==='exercise'&&li===cur?' active':'')+(done.has(L.id)?' done':'')+(unlocked(li)?'':' locked');
      el.innerHTML='<div class="dot">'+(done.has(L.id)?'✓':(li+1))+'</div><div>'+L.title+'</div>';
      el.onclick=()=>{if(unlocked(li))loadLesson(li);else toast('info','🔒 Exercice verrouillé','Termine l’exercice précédent pour débloquer celui-ci.');};
      body.appendChild(el);
    });
    side.appendChild(body);
  });
  const ac=side.querySelector('.item.active');if(ac)side.scrollTop=ac.offsetTop-side.clientHeight/2;
  const nP=CHAPTERS.reduce((a,c)=>a+c.parts.length,0);
  $('progbar').style.width=(trained.size/nP*100)+'%';
  $('progtxt').textContent='Leçons acquises : '+trained.size+' / '+nP+' · cote aux problèmes : '+PS.r;
}

function setView(v){
  S.view=v;
  document.body.dataset.view=v;
  if(v!=='course')stopPlay();
  if(X)X.token=-1;
  PG=null;$('promo').classList.remove('show');
  [['nHome','home'],['nCourse','course train exos exercise'],['nPuz','puz'],['nPlay','play']].forEach(([id,l])=>$(id).classList.toggle('on',l.split(' ').includes(v)));
}

/* ============ LECTEUR DE COURS ============ */
function curPart(){return CHAPTERS[S.ci].parts[S.pi];}
function openPart(ci,pi,startIdx){
  stopPlay();setView('course');
  S.ci=ci;S.pi=pi;S.open.add(ci);const P=curPart();S.frames=P.frames;S.idx=0;
  saveK('nimzo_last_v2',{v:'course',id:P.id});
  $('pTrain').innerHTML=P.exos?'✎ Exercices':'✎ Rejouer moi-même';
  renderCourseRight();buildSidebar();window.scrollTo(0,0);
  $('stagehead').innerHTML='<span class="sh-ch">'+CHAPTERS[ci].label+'</span><span class="sh-p">'+(CHAPTERS[ci].level!==2?'Leçon ':'Partie ')+(pi+1)+' / '+CHAPTERS[ci].parts.length+' · '+P.title+'</span>';
  showFrame(startIdx||0);
}
function frameDur(f){
  let d=3000+plain(f.comment).length*55;
  if(f.rule)d+=4000+plain(f.rule.x).length*35;
  if(f.kind==='var-in')d+=1500;
  if(f.kind==='var-out')d+=1000;
  return d/S.speed;
}
function lastRuleIdx(i){for(let k=i;k>=0;k--)if(S.frames[k].rule)return k;return -1;}
function setRibbon(f){
  const bw=$('boardwrap'),rb=$('varribbon');
  const d=(f.kind==='var-out')?f.depth:f.depth;
  if(d>0){
    bw.classList.add('invar');bw.dataset.depth=Math.min(d,3);
    rb.innerHTML='<div class="rb-t"><span class="rb-ic">↳</span><div><div class="rb-k">'+(d>1?'Sous-variante':'Variante')+'</div><div class="rb-n">'+f.path.join(' <b>›</b> ')+'</div></div></div>'+
      '<div class="rb-m" title="La position de la partie, où l’on reviendra">'+miniBoard(f.branchFen,S.orient)+'<span>📌 on reviendra ici</span></div>';
  } else {bw.classList.remove('invar');bw.dataset.depth=0;rb.innerHTML='<div class="rb-main"><i></i>'+(S.view==='exercise'?'Exercice':'Partie principale')+'</div>';}
}
async function showFrame(i,anim){
  if(i<0||i>=S.frames.length)return;
  const f=S.frames[i],P=curPart();
  S.busy=true;
  if(anim&&i===S.idx+1){
    drawArrows([],[]);
    if(f.kind==='move'){await animateMove(f.from,f.to,Math.max(260,520/Math.sqrt(S.speed)));}
    else if(f.kind==='var-in'){await varInEffect(f);}
    else if(f.kind==='var-out'){await rewindEffect(f);}
  }
  if(!anim){$('varfx').classList.remove('show','back');$('boardwrap').classList.remove('rewinding','vflash');}
  S.idx=i;
  drawPos(f.fen,{orient:P.orient,last:f.kind==='move'?[f.from,f.to]:null});
  setRibbon(f);drawArrows(f.arrows,f.marks);
  renderComment(f);renderRule(i,anim&&!!f.rule);renderNotation();updateProgress();
  if(f.kind==='end'&&!watched.has(P.id)){watched.add(P.id);saveK('nimzo_watched_v1',[...watched]);buildSidebar();}
  S.busy=false;
}
async function varInEffect(f){
  const bw=$('boardwrap');
  const fx=$('varfx');fx.innerHTML='<div class="vfx-in"><div class="vfx-k">⏸ On s’arrête un instant</div><div class="vfx-t">↳ '+f.title+'</div></div>';
  bw.classList.remove('vflash');void bw.offsetWidth;bw.classList.add('vflash');
  fx.classList.add('show');
  await sleep(1500/Math.sqrt(S.speed));
  fx.classList.remove('show');
}
async function rewindEffect(f){
  const fx=$('varfx');const bw=$('boardwrap');
  fx.innerHTML='<div class="vfx-out"><span class="rw-ic">⟲</span> Retour à la partie</div>';
  fx.classList.add('show','back');bw.classList.add('rewinding');
  await sleep(500);
  for(const r of f.rewind){await animateMove(r.to,r.from,330);drawPos(r.fenBefore,{orient:S.orient});await sleep(70);}
  await sleep(350);
  fx.classList.remove('show','back');bw.classList.remove('rewinding');
}
function renderComment(f){
  const P=curPart();const box=$('comment');
  box.className='comment k-'+f.kind+(f.depth>0&&f.kind!=='var-out'?' invar':'');
  let head='';
  if(f.kind==='intro')head='<span class="ctag">Introduction</span><span class="ctitle">'+P.title+'</span>';
  else if(f.kind==='move')head='<span class="cmove">'+f.label+'</span>'+(f.depth?'<span class="ctag v">Variante</span>':'');
  else if(f.kind==='var-in')head='<span class="ctag v">↳ Variante</span><span class="ctitle">'+f.title+'</span>';
  else if(f.kind==='var-out')head='<span class="ctag back">⟲ Retour à la partie</span>';
  else if(f.kind==='note')head='<span class="ctag">Commentaire</span>';
  else if(f.kind==='end')head='<span class="ctag end">✔ Fin de la leçon</span><span class="ctitle">Ce qu’il faut retenir</span>';
  let body='<p>'+f.comment+'</p>';
  if(f.kind==='intro')body+='<p class="goal">🎯 <b>Objectif :</b> '+P.goal+'</p><p class="tipline">Appuie sur <b>▶ Lecture</b>. Tu peux mettre en pause (barre d’espace) et avancer ou reculer avec les flèches ← →.</p>';
  if(f.kind==='end'){
    const rules=S.frames.filter(x=>x.rule).map(x=>x.rule);
    if(rules.length)body+='<ul class="endrules">'+rules.map(r=>'<li><b>Règle '+r.no+' — '+r.t+'.</b> '+r.x+'</li>').join('')+'</ul>';
    const nx=nextPart(S.ci,S.pi),ex=!!P.exos;
    body+='<div class="endbtns"><button onclick="openPart(S.ci,S.pi)">↺ Revoir</button>'+(ex?'<button class="primary" onclick="startExos()">✎ Faire les exercices →</button>':'<button class="primary" onclick="startTrain()">✎ Rejouer moi-même</button>')+(nx?'<button onclick="openPart('+nx[0]+','+nx[1]+')">Leçon suivante</button>':'')+'<button onclick="openRecap(S.ci)">📜 Règles du chapitre</button></div>';
  }
  $('chead').innerHTML=head;
  const cb=$('cbody');cb.innerHTML=body;cb.classList.remove('fresh');void cb.offsetWidth;cb.classList.add('fresh');
}
function renderCourseRight(){
  const P=curPart(),ch=CHAPTERS[S.ci];
  let h='<span class="badge">Chapitre '+ch.no+' · '+(S.pi+1)+' / '+ch.parts.length+'</span><h3>'+P.title+'</h3>';
  h+='<div class="rulebox empty" id="rulebox"></div>';
  h+='<div class="rsec"><h4>Règles de cette partie</h4><div id="rulelist"></div></div>';
  h+='<div class="rsec"><h4>Notation <small>(clique sur un coup)</small></h4><div class="notation" id="notation"></div></div>';
  $('rtdyn').innerHTML=h;
}
function renderRule(i,pop){
  const box=$('rulebox');if(!box)return;
  const k=lastRuleIdx(i);
  if(k<0){box.className='rulebox empty';box.innerHTML='<div class="rb-empty">📜 Les règles s’afficheront ici au fil de la partie.</div>';}
  else{
    const r=S.frames[k].rule;
    box.className='rulebox'+(k===i?' now':'')+(pop?' pop':'');
    box.innerHTML='<div class="rhead">📜 Règle '+r.no+'</div><div class="rtitle">'+r.t+'</div><div class="rtext">'+r.x+'</div>';
  }
  const all=S.frames.map((f,j)=>f.rule?[j,f.rule]:null).filter(Boolean);
  $('rulelist').innerHTML=all.length?all.map(([j,r])=>j<=i?'<div class="rli" onclick="jumpTo('+j+')"><b>'+r.no+'</b> '+r.t+'</div>':'<div class="rli locked"><b>'+r.no+'</b> ··· à découvrir</div>').join(''):'<div class="rli locked">Aucune règle dans cette partie.</div>';
}
function renderNotation(){
  const nb=$('notation');if(!nb)return;
  let h='',prevWhite={};
  S.frames.forEach((f,j)=>{
    const cls=(j===S.idx?' cur':'')+(j>S.idx?' fut':'');
    if(f.kind==='var-in'){h+='<span class="nvar d'+Math.min(f.depth,3)+(j>S.idx?' fut':'')+'">( ';prevWhite[f.depth]=null;}
    else if(f.kind==='var-out'){h+=' )</span> ';}
    else if(f.scene&&h){h+='<span class="nsep">◆</span> ';prevWhite={};}
    else if(f.kind==='move'){
      let t;
      if(curPart().solo)t=f.san;
      else if(f.white)t=f.num+'.'+f.san;
      else t=(prevWhite[f.depth]===f.num?'':f.num+'...')+f.san;
      prevWhite[f.depth]=f.white?f.num:null;
      h+='<span class="nm'+(f.depth?' v':'')+cls+'" onclick="jumpTo('+j+')">'+t+'</span> ';
    }
  });
  nb.innerHTML=h||'—';
  const c=nb.querySelector('.cur');if(c)nb.scrollTop=c.offsetTop-nb.clientHeight/2;
}
function updateProgress(){
  $('pCount').textContent=(S.idx+1)+' / '+S.frames.length;
  $('pPlay').innerHTML=S.playing?'⏸ Pause':(S.idx>=S.frames.length-1?'↺ Revoir':'▶ Lecture');
  $('pPlay').classList.toggle('playing',S.playing);
}
function startBar(ms){
  const b=$('cbar');b.style.transition='none';b.style.width='0%';void b.offsetWidth;
  b.style.transition='width '+ms+'ms linear';b.style.width='100%';
}
function freezeBar(){const b=$('cbar');const w=getComputedStyle(b).width;b.style.transition='none';b.style.width=w;}
function schedule(){
  clearTimeout(S.timer);
  if(!S.playing)return;
  if(S.idx>=S.frames.length-1){S.playing=false;freezeBar();updateProgress();return;}
  const d=frameDur(S.frames[S.idx]);startBar(d);S.deadline=Date.now()+d;
  S.timer=setTimeout(async()=>{await showFrame(S.idx+1,true);schedule();},d);
}
function play(){if(S.view!=='course')return;if(S.idx>=S.frames.length-1)showFrame(0);S.playing=true;updateProgress();schedule();}
function stopPlay(){S.playing=false;S.deadline=0;clearTimeout(S.timer);if($('cbar'))freezeBar();if(S.frames.length)updateProgress();}
async function stepNext(){if(S.busy||S.idx>=S.frames.length-1)return;clearTimeout(S.timer);await showFrame(S.idx+1,true);schedule();}
async function stepPrev(){if(S.busy||S.idx<=0)return;clearTimeout(S.timer);await showFrame(S.idx-1,false);schedule();}
function tick(){
  const el=$('cnext');if(!el)return;
  if(S.view!=='course'||S.idx>=S.frames.length-1){el.innerHTML='';return;}
  if(S.playing&&S.deadline){
    const s=Math.max(0,Math.ceil((S.deadline-Date.now())/1000));
    const nx=S.frames[S.idx+1];
    el.innerHTML='⏱ '+(nx.kind==='move'?'Coup suivant':nx.kind==='var-in'?'Variante':'Suite')+' dans <b>'+s+' s</b><span class="cn-h">Espace = pause</span>';
  } else el.innerHTML='⏸ <b>En pause</b> — « Lecture » pour continuer, ou « Suivant » pour avancer d’un pas';
}
setInterval(tick,250);
function jumpTo(j){if(S.busy)return;if(S.view!=='course')openPart(S.ci,S.pi,j);stopPlay();showFrame(j,false);}

/* ============ MODE ENTRAÎNEMENT (rejouer la partie du cours) ============ */
function startTrain(){
  const P=curPart();stopPlay();setView('train');
  const fr=P.frames,moves=[],varsAt={};let pending=[];
  fr.forEach((f,i)=>{
    if(f.kind==='var-in'&&f.depth===1){
      const out=fr.findIndex((x,j)=>j>i&&x.kind==='var-out'&&x.depth===0);
      const first=fr.find((x,j)=>j>i&&j<out&&x.kind==='move'&&x.depth===1);
      if(first)pending.push({from:first.from,to:first.to,title:f.title,back:out>0?fr[out].comment:''});
    }
    if(f.kind==='move'&&f.depth===0){varsAt[moves.length]=pending;pending=[];moves.push(f);}
  });
  S.T={moves,varsAt,k:0,side:P.side||P.orient,eng:new Engine(P.fen),sel:null,busy:false,fails:0,feed:[],last:null,arrows:[],marks:[]};
  $('chead').innerHTML='<span class="ctag tr">✎ Entraînement</span><span class="ctitle">'+P.title+'</span>';
  $('comment').className='comment k-train';
  S.idx=0;renderCourseRight();renderRule(0);renderNotation();
  drawTrain();
  feed('info','Tu joues les '+(S.T.side==='w'?'Blancs':'Noirs')+'.','Retrouve les coups de la partie du cours. L’adversaire répond tout seul, et chaque bon coup réaffiche son commentaire.');
  trainContinue();
}
function trainSync(f){S.idx=S.frames.indexOf(f);renderRule(S.idx,!!f.rule);renderNotation();}
function drawTrain(){const T=S.T,P=curPart();drawPos(T.eng,{orient:P.orient,sel:T.sel,last:T.last});drawArrows(T.arrows,T.marks);}
function feed(type,title,text){
  const T=S.T;T.feed.push({type,title,text});if(T.feed.length>3)T.feed.shift();
  const cb=$('cbody');
  cb.innerHTML=T.feed.map((x,i)=>'<div class="fd '+x.type+(i===T.feed.length-1?' new':'')+'"><b>'+x.title+'</b> '+x.text+'</div>').join('')+'<div id="trask" class="trask"></div>';
  cb.scrollTop=cb.scrollHeight;
}
function askLine(){
  const T=S.T,f=T.moves[T.k];const a=$('trask');if(!a||!f)return;
  a.innerHTML='🎯 À toi : trouve le coup <b>'+(f.white?f.num+'.':f.num+'...')+'</b> '+(f.white?'des Blancs':'des Noirs')+'.';
}
async function trainContinue(){
  const T=S.T;const mine=f=>f.white===(T.side==='w');
  T.busy=true;
  while(T.k<T.moves.length&&!mine(T.moves[T.k])){
    const f=T.moves[T.k];await sleep(750);
    if(S.view!=='train'||S.T!==T)return;
    T.arrows=[];T.marks=[];drawTrain();
    await animateMove(f.from,f.to,450);
    T.eng=new Engine(f.fen);T.last=[f.from,f.to];T.arrows=f.arrows;T.marks=f.marks;drawTrain();
    feed('opp','↩',f.comment);trainSync(f);T.k++;
  }
  T.busy=false;
  if(T.k>=T.moves.length){
    const P=curPart();
    feed('good','🏆 Partie rejouée !','Tu as retrouvé tous les coups.'+(nextPart(S.ci,S.pi)?' <button class="primary" onclick="openPart('+nextPart(S.ci,S.pi)+')">Leçon suivante →</button>':''));dayDone('cours');
    if(!trained.has(P.id)){trained.add(P.id);saveK('nimzo_trained_v1',[...trained]);buildSidebar();}
    return;
  }
  askLine();
}
function trainClick(s){
  const T=S.T;if(!T||T.busy||T.k>=T.moves.length)return;
  const [r,c]=rc(s);const pc=T.eng.b[r][c];
  if(T.sel){
    const [sr,sc]=rc(T.sel);const mv=T.eng.legalMoves(sr,sc).find(m=>m[0]===r&&m[1]===c);
    if(mv){const from=T.sel;T.sel=null;return trainMove(from,s,mv);}
    T.sel=(pc&&T.eng.color(pc)===T.eng.turn)?s:null;drawTrain();return;
  }
  if(pc&&T.eng.color(pc)===T.eng.turn){T.sel=s;drawTrain();}
}
function trainMove(from,to){
  const T=S.T,f=T.moves[T.k];
  if(from===f.from&&to===f.to){
    T.eng=new Engine(f.fen);T.last=[from,to];T.arrows=f.arrows;T.marks=f.marks;T.fails=0;drawTrain();
    feed('good','✓',f.comment);trainSync(f);T.k++;trainContinue();return;
  }
  const v=(T.varsAt[T.k]||[]).find(x=>x.from===from&&x.to===to);
  if(v){drawTrain();feed('var','↳ C’est la variante « '+v.title+' » !',v.back+' <i>Cherche le coup joué dans la partie.</i>');askLine();return;}
  T.fails++;
  if(T.fails>=2){T.arrows=[f.from+f.to+':g'];T.marks=[];drawTrain();feed('bad','✗ Ce n’est pas le coup du cours.','La flèche verte te montre le coup de la partie.');}
  else{drawTrain();feed('bad','✗ Ce n’est pas le coup du cours.','Pense aux règles du chapitre : développer, menacer, frapper le centre… Réessaie !');}
  askLine();
}
function trainHint(){
  const T=S.T;if(!T||T.k>=T.moves.length)return;const f=T.moves[T.k];
  T.marks=[f.from+':y'];T.arrows=[];drawTrain();
  const k=S.frames.slice(0,S.frames.indexOf(f)+1).reverse().find(x=>x.rule&&x.depth===0);
  feed('info','💡 Indice','La pièce à jouer est entourée en jaune.'+(k?' Pense à la <b>règle '+k.rule.no+' — '+k.rule.t+'</b>.':''));askLine();
}

/* ============ RÉCAPITULATIF DU CHAPITRE ============ */
function openRecap(ci){
  const ch=CHAPTERS[ci];
  let h='<button class="synthclose" onclick="closeRecap()">✕ Fermer</button><h2>Chapitre '+ch.no+' — <span>'+ch.title+'</span></h2><div class="sub">'+(ch.intro||'')+'</div>';
  ch.parts.forEach((P,pi)=>{
    const rules=P.frames.map((f,j)=>f.rule?[j,f.rule]:null).filter(Boolean);
    h+='<div class="synthsec"><h3>Partie '+(pi+1)+' · '+P.title+'</h3><div class="cards">';
    rules.forEach(([j,r])=>{h+='<div class="ccard clk rcard" onclick="closeRecap();openPart('+ci+','+pi+','+j+')"><div class="cn">📜 Règle '+r.no+' — '+r.t+'</div><div class="cd">'+r.x+'</div><span class="clink">▶ Voir dans la partie</span></div>';});
    h+='</div></div>';
  });
  $('synthbox').innerHTML=h;$('synth').classList.add('show');
}
function closeRecap(){$('synth').classList.remove('show');}

/* ============ MODE EXERCICE (les 23 exercices d'origine) ============ */
function loadLesson(i){
  setView('exercise');
  cur=i;const L=LESSONS[i];eng=new Engine(L.fen);stepIdx=0;stepFen=eng.fen();sel=null;sandbox=false;busy=false;lessonDone=done.has(L.id);
  const ci=CHAPTERS.findIndex(c=>c.lessons.includes(i));if(ci>=0)S.open.add(ci);
  saveK('nimzo_last_v2',{v:'exercise',li:i});
  $('sandboxNote').classList.remove('on');
  $('stagehead').innerHTML='<span class="sh-ch">'+L.module+'</span><span class="sh-p">✎ Exercice · '+L.title+'</span>';
  setRibbon({depth:0});drawArrows([],[]);
  buildSidebar();renderBoard();renderPanel();
}
function renderPanel(){
  const L=LESSONS[cur];const rt=$('rtdyn');const step=L.steps[stepIdx];
  let html='<span class="badge">✎ Exercice</span><h3>'+L.title+'</h3>';
  html+='<div class="idea"><b>💡 Idée clé.</b> '+L.idea+'</div><div class="intro">'+L.intro+'</div>';
  if(!sandbox&&!lessonDone&&step){
    if(L.steps.length>1)html+='<div class="stepcount">Coup '+(stepIdx+1)+' / '+L.steps.length+'</div>';
    toast('info','🎯 À toi',step.ask);
    html+='<div class="ask">🎯 '+step.ask+'</div><div class="turnpill">'+(eng.turn==='w'?'Trait aux Blancs':'Trait aux Noirs')+'</div>';
  }
  html+='<div class="done-banner'+(lessonDone?' show':'')+'"><b>✅ Exercice réussi !</b><br>'+L.recap+'</div>';
  rt.innerHTML=html;
  $('btnNext').disabled=!lessonDone||cur>=LESSONS.length-1;
}
function renderBoard(){drawPos(eng,{orient:LESSONS[cur].orient,sel});}
function highlight(sqs){sqs.forEach(s=>{const el=document.querySelector('[data-sq="'+s+'"]');if(el)el.classList.add('hint');});}
function onSquare(s){
  if(busy)return;const [r,c]=rc(s);const pc=eng.b[r][c];
  if(sel){
    const [sr,scl]=rc(sel);const mv=eng.legalMoves(sr,scl).find(m=>m[0]===r&&m[1]===c);
    if(mv){attemptMove(sel,s,mv);sel=null;return;}
    if(pc&&eng.color(pc)===eng.turn){sel=s;renderBoard();return;}
    sel=null;renderBoard();return;
  }
  if(pc&&eng.color(pc)===eng.turn){sel=s;renderBoard();}
}
async function playScripted(from,to){
  const [r,c]=rc(from);const mv=eng.legalMoves(r,c).find(m=>sq(m[0],m[1])===to);
  if(!mv){console.warn('coup scripté illégal :',from,to,eng.fen());return;}
  await animateMove(from,to);eng.doMove(r,c,mv);renderBoard();
}
async function attemptMove(from,to,mv){
  const [fr,fc]=rc(from);
  if(sandbox||lessonDone){eng.doMove(fr,fc,mv);renderBoard();return;}
  const L=LESSONS[cur];const step=L.steps[stepIdx];
  if(!step.sol.some(p=>p[0]===from&&p[1]===to)){
    const alt=(step.alts||[]).find(a=>a.from===from&&a.to===to);
    if(alt&&alt.line){sel=null;await playAlt(fr,fc,mv,alt);return;}
    if(alt){toast(alt.kind||'bad',alt.title||'✗ Pas ici',alt.text);sel=null;renderBoard();return;}
    toast('bad','✗ Pas tout à fait',step.hint);sel=null;renderBoard();return;
  }
  busy=true;eng.doMove(fr,fc,mv);renderBoard();
  await toast('good','✓ Excellent coup !',step.why,true);
  if(step.reply){await playScripted(step.reply.from,step.reply.to);await toast('info','↩ Réponse de l’adversaire',step.reply.text,true);}
  advanceStep();
}
async function playAlt(fr,fc,mv,alt){
  busy=true;eng.doMove(fr,fc,mv);renderBoard();
  await toast('info','🔍 Variante — '+alt.title,alt.text+'<br><i>Regarde ce qui arrive…</i>',true);
  for(const st of alt.line){await playScripted(st.from,st.to);if(st.text)await toast('info','⚔ '+(st.title||'La suite'),st.text,true);}
  await toast('bad','⏪ Conclusion de la variante',alt.verdict+'<br><i>Retour à la position : trouve le meilleur coup.</i>',true);
  eng=new Engine(stepFen);sel=null;renderBoard();busy=false;
}
async function playDemo(){
  if(busy)return;const L=LESSONS[cur];busy=true;sel=null;sandbox=false;
  $('sandboxNote').classList.remove('on');
  eng=new Engine(L.fen);stepIdx=0;renderPanel();renderBoard();
  await toast('info','▶ Démonstration','Je te montre toute la suite, coup par coup. <b>Clique sur chaque bulle pour passer au coup suivant.</b>',true);
  for(const step of L.steps){
    const [f,t]=step.sol[0];await playScripted(f,t);await toast('good','✓ Le bon coup',step.why,true);
    if(step.reply){await playScripted(step.reply.from,step.reply.to);await toast('info','↩ Réponse de l’adversaire',step.reply.text,true);}
  }
  await toast('info','🔁 À toi de jouer !','Tu as vu toute la suite. Maintenant, rejoue-la toi-même sur l’échiquier.',true);
  eng=new Engine(L.fen);stepIdx=0;stepFen=eng.fen();sel=null;busy=false;renderPanel();renderBoard();
}
function advanceStep(){
  const L=LESSONS[cur];
  if(stepIdx<L.steps.length-1){stepIdx++;stepFen=eng.fen();busy=false;renderPanel();}
  else{lessonDone=true;busy=false;if(!done.has(L.id)){done.add(L.id);save();}buildSidebar();renderPanel();setTimeout(()=>toast('good','🏆 Exercice terminé',L.recap),500);}
}
/* les messages s'affichent dans la carte à côté de l'échiquier */
function toast(type,title,body,gated){
  return new Promise(res=>{say('✎ Exercice',title,'<p>'+body+'</p>',type==='good'?'k-good':type==='bad'?'k-bad':'',gated?[['Continuer →',()=>{$('cbody').querySelectorAll('button').forEach(b=>b.disabled=true);res();},1]]:[]);if(!gated)res();});
}

/* ============ COMMANDES ============ */
$('pPlay').onclick=()=>{if(S.playing)stopPlay();else play();};
$('pNext').onclick=()=>stepNext();
$('pPrev').onclick=()=>stepPrev();
$('pStart').onclick=()=>{stopPlay();showFrame(0);};
$('pEnd').onclick=()=>{stopPlay();showFrame(S.frames.length-1);};
$('pSpeed').value=String(S.speed);
$('pSpeed').onchange=e=>{S.speed=+e.target.value;saveK('nimzo_speed_v1',S.speed);if(S.playing)schedule();};
$('pTrain').onclick=()=>curPart().exos?startExos():startTrain();
$('tHint').onclick=()=>trainHint();
$('tRestart').onclick=()=>startTrain();
$('tBack').onclick=()=>openPart(S.ci,S.pi);
document.addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(S.view!=='course'){if((e.key==='Enter'||e.code==='Space')&&S.view!=='home'&&e.target.tagName!=='BUTTON'){const b=$('cbody').querySelector('.endbtns .primary');if(b){e.preventDefault();b.click();}}return;}
  if(e.code==='Space'){e.preventDefault();$('pPlay').click();}
  else if(e.key==='ArrowRight'){e.preventDefault();stepNext();}
  else if(e.key==='ArrowLeft'){e.preventDefault();stepPrev();}
});
$('btnShow').onclick=()=>{
  if(sandbox||lessonDone){toast('info','Mode libre','Ici tu explores librement — pas de coup imposé.');return;}
  const step=LESSONS[cur].steps[stepIdx];
  document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));
  highlight([step.sol[0][0],step.sol[0][1]]);toast('info','💡 Indice',step.hint);
};
$('btnReset').onclick=()=>{if(!busy)loadLesson(cur);};
$('btnDemo').onclick=()=>{if(!busy)playDemo();};
$('btnSandbox').onclick=()=>{
  sandbox=!sandbox;sel=null;$('sandboxNote').classList.toggle('on',sandbox);
  if(sandbox)toast('info','♟ Bac à sable activé','Déplace librement les pièces des deux camps pour expérimenter la position.');
  renderPanel();renderBoard();
};
$('btnNext').onclick=()=>{if(cur<LESSONS.length-1)loadLesson(cur+1);};
