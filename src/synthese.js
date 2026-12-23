/* ============ SYNTHÈSE : carte de toutes les notions ============ */
const SYNTH=[
 {title:"Les Éléments de Nimzowitsch",src:"My System (1925) — Partie I. La base de toute la stratégie.",items:[
   {n:"Développement & tempo",d:"Sors tes pièces vite, vers le centre, avec une menace : chaque coup forçant gagne un temps.",l:"l1"},
   {n:"La dame patiente",d:"Ne sors pas ta dame trop tôt ; fais courir celle de l'adversaire pour gagner des tempos.",l:"l2"},
   {n:"Le roque",d:"Le roi se développe aussi — vers la sécurité. Roque tôt et active une tour.",l:"l3"},
   {n:"La colonne ouverte",d:"La tour appartient à la colonne sans pions : c'est l'autoroute vers le camp adverse.",l:"l4"},
   {n:"Pénétrer sur la 7e",d:"La colonne ouverte n'est qu'un moyen ; le but est d'envahir la 7e/8e rangée.",l:"l5"},
   {n:"La tour sur la 7e",d:"Une tour sur la 7e dévore les pions et cloue le roi : elle vaut souvent un pion ou plus.",l:"l6"},
   {n:"Le clouage",d:"Fige une pièce devant une plus précieuse : elle est présente mais inutile.",l:"l7"},
   {n:"La chaîne de pions",d:"Forte à la tête, fragile à la base. On attaque une chaîne par sa base.",l:"l12"},
   {n:"Le pion passé",d:"Un pion qu'aucun pion adverse ne peut arrêter : pousse-le vers la promotion.",l:"l13"},
   {n:"Le blocus",d:"Bloque un pion passé adverse en plaçant une pièce — idéalement un cavalier — juste devant lui.",l:"l14"},
   {n:"L'échec à la découverte",d:"Démasque l'attaque d'une pièce arrière en donnant échec : deux menaces d'un seul coup.",l:"l15"},
 ]},
 {title:"Punir l'amateur",src:"Euwe & Meiden — Maître contre Amateur. Les fautes typiques et leur sanction.",items:[
   {n:"Attaque prématurée",d:"On n'attaque pas avec une seule pièce avant d'être développé : le Maître punit par le développement avec tempo.",l:"l8"},
   {n:"La pièce gourmande",d:"Ne prends jamais de matériel sans calculer la réplique : la pièce gloutonne devient une cible.",l:"l9"},
   {n:"Toujours un plan",d:"Chaque coup doit faire partie d'un plan. Le Maître voit la partie comme un tout ; l'amateur joue au coup par coup.",l:null},
   {n:"Défense active",d:"Ne subis pas passivement : cherche le contre-jeu et les ressources de la position.",l:null},
 ]},
 {title:"Penser comme un Maître",src:"Euwe & Meiden — L'Amateur devient Maître. Le jeu positionnel et le plan.",items:[
   {n:"Exploiter le clouage",d:"Une pièce clouée ne peut pas fuir : attaque-la avec un pion pour gagner du matériel.",l:"l10"},
   {n:"L'avant-poste",d:"Une case que nul pion adverse ne contrôle + un cavalier protégé = une pièce monstrueuse.",l:"l11"},
   {n:"Jouer contre les faiblesses",d:"Repère le pion faible (isolé, arriéré) ou la case faible adverse, et concentre tes forces dessus.",l:null},
   {n:"Améliore ta pire pièce",d:"À chaque coup, demande-toi quelle est ta pièce la plus passive — et active-la.",l:null},
 ]},
 {title:"Le jeu de position (Nimzowitsch, Partie II)",src:"My System — Partie II. Les concepts stratégiques avancés.",items:[
   {n:"La surprotection",d:"Entoure tes points forts de défenseurs supplémentaires : tes pièces y puisent leur énergie.",l:"l16"},
   {n:"La prophylaxie",d:"Empêche le plan de l'adversaire avant même de lancer le tien.",l:"l17"},
   {n:"La centralisation",d:"Place tes pièces au centre, d'où elles rayonnent sur tout l'échiquier.",l:"l18"},
   {n:"Les cases faibles",d:"Repère les cases que l'adversaire ne peut plus défendre et installes-y tes pièces.",l:"l19"},
   {n:"La paire de fous",d:"Deux fous coordonnés dominent les positions ouvertes : ne les brade pas.",l:"l20"},
 ]},
 {title:"Parties & mats à rejouer",src:"Des chefs-d'œuvre et des motifs de mat, à rejouer coup par coup.",items:[
   {n:"Le mat de Légal",d:"Une miniature célèbre : le développement rapide se mue en attaque mortelle.",l:"l21"},
   {n:"La Partie de l'Opéra",d:"Le chef-d'œuvre de Morphy (1858) : développement complet et lignes ouvertes mènent au mat.",l:"l22"},
   {n:"Le mat étouffé",d:"Le piège de Philidor : sacrifice de dame puis cavalier pour étouffer le roi dans le coin.",l:"l23"},
 ]},
];
const GOLDEN=[
 "Développe vite, vers le centre, avec une menace.",
 "Roque tôt : mets ton roi à l'abri.",
 "Ne sors pas ta dame trop tôt.",
 "Aie toujours un plan, même simple.",
 "Occupe les colonnes ouvertes avec tes tours.",
 "Vise la 7e rangée : c'est là que les tours règnent.",
 "Cloue, puis attaque la pièce clouée avec un pion.",
 "Installe un cavalier sur un avant-poste protégé.",
 "Attaque les chaînes de pions par leur base.",
 "Avant de prendre du matériel, calcule la réplique.",
];
function renderSynth(){
  const box=document.getElementById('synthbox');
  let h='<button class="synthclose" id="synthClose">✕ Fermer</button>';
  h+='<h2>La carte des <span>notions</span></h2>';
  h+='<div class="sub">Toutes les idées du parcours, réunies. Clique une carte dorée pour ouvrir sa leçon.</div>';
  SYNTH.forEach(sec=>{
    h+='<div class="synthsec"><h3>'+sec.title+'</h3><div class="src">'+sec.src+'</div><div class="cards">';
    sec.items.forEach(it=>{
      const done=it.l&&LESSONS.some(L=>L.id===it.l)&&doneSet().has(it.l);
      h+='<div class="ccard'+(it.l?' clk':'')+'" '+(it.l?'data-go="'+it.l+'"':'')+'>'+
         '<div class="cn">'+it.n+(done?' ✓':'')+'</div><div class="cd">'+it.d+'</div>'+
         (it.l?'<span class="clink">▶ Ouvrir la leçon</span>':'<span class="csoon">notion clé (leçon à venir)</span>')+'</div>';
    });
    h+='</div></div>';
  });
  h+='<div class="golden"><h4>★ Les 10 principes en or</h4><ol>';
  GOLDEN.forEach(g=>h+='<li>'+g+'</li>');
  h+='</ol></div>';
  box.innerHTML=h;
  document.getElementById('synthClose').onclick=closeSynth;
  box.querySelectorAll('[data-go]').forEach(c=>c.onclick=()=>{
    const id=c.getAttribute('data-go'); const i=LESSONS.findIndex(L=>L.id===id);
    if(i>=0 && unlocked(i)){ closeSynth(); loadLesson(i); }
    else toast('info','🔒 Leçon verrouillée','Termine les leçons précédentes pour ouvrir celle-ci.');
  });
}
function doneSet(){ return done; }
function openSynth(){ renderSynth(); document.getElementById('synth').classList.add('show'); }
function closeSynth(){ document.getElementById('synth').classList.remove('show'); }
document.getElementById('btnSynth').onclick=openSynth;
document.getElementById('synth').onclick=(e)=>{ if(e.target.id==='synth') closeSynth(); };

