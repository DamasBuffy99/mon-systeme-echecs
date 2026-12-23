/* ============ NIVEAU 1 : DÉBUTANT ============
   Même format que les cours, plus :
   solo:true      un seul camp joue (démonstration de déplacement)
   {fen:'…',c:'…'} nouvelle position au milieu d'une leçon
   exos:[…]       exercices :
     {k:'nom',n:8}                       cliquer sur la case demandée
     {k:'cases',fen,q,s:[…],why}         cocher toutes les cases demandées
     {k:'etoiles',fen,p:'a1',s:[…],q}    amener la pièce sur chaque étoile
     {k:'coup',fen,q,sol:['Nf3'],why,h}  trouver le coup ('#' = n'importe quel mat)
     {k:'suite',fen,q,line:[…],why}      jouer une suite, l'adversaire répond
     {k:'qcm',fen,q,o:[…],ok:0,why}      question
     {k:'mater',fen,q}                   mater l'ordinateur
     {k:'pb',th:'fork',n:5,max:900,q}    problèmes tirés de vraies parties */
const V8='8/8/8/8/8/8/8/8 w - - 0 1';
const DEBUT=[
{title:'L’échiquier et les pièces',
 intro:"Tout commence ici : le nom des cases et la façon dont chaque pièce se déplace. Prends ton temps : quand ces déplacements deviennent automatiques, tu peux enfin réfléchir au reste.",
 parts:[
 {id:'d1p1',title:'L’échiquier et le nom des cases',goal:'Trouver n’importe quelle case d’après son nom.',fen:START,orient:'w',
  intro:"L'échiquier a 64 cases, claires et foncées. Les Blancs sont en bas, les Noirs en haut. Les Blancs jouent toujours le premier coup, puis chacun joue à son tour.<br><br>Pour bien placer l'échiquier : <b>la case du coin en bas à droite est claire</b>.",marks:['h1:g'],
  line:[
   {c:"Les lignes verticales s'appellent des <b>colonnes</b>. Elles portent une lettre, de <b>a</b> à <b>h</b>, de gauche à droite. Voici la colonne e.",arrows:['e1e8:b']},
   {c:"Les lignes horizontales s'appellent des <b>rangées</b>. Elles portent un chiffre, de <b>1</b> à <b>8</b>, de bas en haut. Voici la 4e rangée.",arrows:['a4h4:b']},
   {c:"Le nom d'une case, c'est sa lettre puis son chiffre. La colonne e croise la 4e rangée : c'est la case <b>e4</b>.",arrows:['e1e4:b','a4e4:b'],marks:['e4:g'],rule:{t:'Le nom des cases',x:"D'abord la lettre de la colonne, ensuite le chiffre de la rangée : e4, a1, h8."}},
   {c:"Au départ, chaque camp a 16 pièces : 8 pions devant et, derrière, 2 tours dans les coins, 2 cavaliers, 2 fous, une dame et un roi.",marks:['a1:b','h1:b','b1:y','g1:y','c1:g','f1:g']},
   {c:"Astuce pour ne pas confondre : <b>la dame se place sur sa couleur</b>. Dame blanche sur case claire (d1), dame noire sur case foncée (d8). Le roi est à côté.",marks:['d1:g','d8:g','e1:y','e8:y'],rule:{t:'La dame sur sa couleur',x:"Dame blanche sur case claire, dame noire sur case foncée. Et la case en bas à droite est claire."}},
   {c:"Le but du jeu : attaquer le roi adverse de telle façon qu'il ne puisse plus s'échapper. C'est l'<b>échec et mat</b>. Avant d'en arriver là, il faut savoir bouger les pièces.",marks:['e8:r']}],
  outro:"Une lettre, un chiffre. Quelques minutes d'entraînement et tu liras l'échiquier sans effort.",
  exos:[{k:'nom',n:8},{k:'qcm',q:"Comment vérifier que l'échiquier est bien placé ?",o:["La case en bas à droite est claire","La case en bas à droite est foncée","Cela n'a pas d'importance"],ok:0,why:"Case claire à droite, pour les deux joueurs."},{k:'cases',fen:START,q:'Clique sur les deux cavaliers blancs.',s:['b1','g1'],why:"Les cavaliers sont entre les tours et les fous."}]},

 {id:'d1p2',title:'La tour et le fou',goal:'Déplacer la tour en ligne droite et le fou en diagonale.',fen:'8/8/8/8/3R4/8/8/8 w - - 0 1',orient:'w',solo:true,
  intro:"La <b>tour</b> avance tout droit : en avant, en arrière, à gauche ou à droite, d'autant de cases qu'elle veut.",arrows:['d4d8:b','d4d1:b','d4a4:b','d4h4:b'],
  line:[
   {m:'Rd8',c:"Elle peut traverser tout l'échiquier en un seul coup, si la route est libre."},
   {m:'Rh8',c:"Puis glisser sur la rangée. Toujours tout droit, jamais en diagonale.",rule:{t:'La tour',x:"Tout droit, sur une colonne ou une rangée, autant de cases qu'elle veut."}},
   {fen:'8/8/8/3n4/8/8/3R1P2/8 w - - 0 1',c:"Une pièce ne saute pas par-dessus les autres. Ici, le pion blanc f2 arrête la tour : elle ne peut aller qu'en e2 de ce côté.",marks:['f2:y'],arrows:['d2e2:b']},
   {m:'Rxd5',c:"En revanche, elle peut <b>prendre</b> une pièce adverse sur sa route : elle va sur sa case, et la pièce prise quitte l'échiquier.",rule:{t:'Prendre',x:"Prendre, c'est aller sur la case d'une pièce adverse. On ne prend jamais ses propres pièces, et prendre n'est pas obligatoire."}},
   {fen:'8/8/8/8/3B4/8/8/8 w - - 0 1',c:"Le <b>fou</b>, lui, se déplace en diagonale, d'autant de cases qu'il veut.",arrows:['d4h8:b','d4a1:b','d4a7:b','d4g1:b']},
   {m:'Bh8',c:"Il va loin, mais regarde la couleur des cases…"},
   {m:'Bb2',c:"… il reste toujours sur la même couleur. Chaque camp a donc un fou de cases claires et un fou de cases foncées.",rule:{t:'Le fou',x:"En diagonale, autant de cases qu'il veut. Il ne change jamais de couleur de case."}}],
  outro:"Tour : tout droit. Fou : en diagonale. Aucun des deux ne saute par-dessus une pièce.",
  exos:[{k:'etoiles',fen:'8/8/8/8/8/8/8/R7 w - - 0 1',p:'a1',s:['a6','f6'],q:'Amène la tour sur chaque étoile.'},{k:'etoiles',fen:'8/8/8/3P4/8/8/8/3R4 w - - 0 1',p:'d1',s:['d8'],q:'Un pion blanc bloque la route : contourne-le.'},{k:'etoiles',fen:'8/8/8/8/8/8/8/2B5 w - - 0 1',p:'c1',s:['f4','d6'],q:'Amène le fou sur chaque étoile.'},{k:'cases',fen:'8/8/8/3n4/8/8/3R1P2/8 w - - 0 1',q:'Où la tour peut-elle aller ? Clique sur toutes les cases possibles, prise comprise.',s:['d1','d3','d4','d5','c2','b2','a2','e2'],why:"Elle s'arrête sur le cavalier noir (elle le prend) et juste avant son propre pion."},{k:'qcm',q:"Un fou placé sur une case claire peut-il atteindre une case foncée ?",o:["Non, jamais","Oui, en deux coups","Oui, en prenant une pièce"],ok:0,why:"Une diagonale ne contient que des cases d'une seule couleur."}]},

 {id:'d1p3',title:'La dame et le roi',goal:'Déplacer la pièce la plus forte et la pièce la plus importante.',fen:'8/8/8/8/3Q4/8/8/8 w - - 0 1',orient:'w',solo:true,
  intro:"La <b>dame</b> réunit la tour et le fou : tout droit ou en diagonale, d'autant de cases qu'elle veut. C'est la pièce la plus forte.",arrows:['d4d8:b','d4d1:b','d4a4:b','d4h4:b','d4h8:b','d4a1:b','d4a7:b','d4g1:b'],
  line:[
   {m:'Qh8',c:"Comme un fou…"},
   {m:'Qa8',c:"… puis comme une tour.",rule:{t:'La dame',x:"Tout droit ou en diagonale, autant de cases qu'elle veut. Elle ne saute pas par-dessus les pièces."}},
   {fen:'8/8/8/8/3K4/8/8/8 w - - 0 1',c:"Le <b>roi</b> avance dans toutes les directions, mais <b>d'une seule case</b>.",marks:['c3:b','d3:b','e3:b','c4:b','e4:b','c5:b','d5:b','e5:b']},
   {m:'Ke5',c:"Il est lent, mais c'est la pièce la plus importante : si ton roi est mat, la partie est perdue."},
   {fen:'8/8/8/8/3K4/8/8/k3r3 w - - 0 1',c:"Règle absolue : le roi n'a <b>jamais</b> le droit d'aller sur une case attaquée. La tour noire contrôle toute la colonne e : e3, e4 et e5 sont interdites.",arrows:['e1e8:r'],marks:['e3:r','e4:r','e5:r'],rule:{t:'Le roi',x:"Une case à la fois, dans toutes les directions, et jamais sur une case attaquée par l'adversaire. Deux rois ne peuvent donc pas se toucher."}}],
  outro:"La dame peut presque tout faire. Le roi avance d'une case, et jamais dans la zone de tir adverse.",
  exos:[{k:'etoiles',fen:'8/8/8/8/8/8/8/3Q4 w - - 0 1',p:'d1',s:['h5','e8','a4'],q:'Amène la dame sur chaque étoile.'},{k:'etoiles',fen:'8/8/8/8/8/8/8/4K3 w - - 0 1',p:'e1',s:['g3','e4'],q:'Amène le roi sur chaque étoile, une case à la fois.'},{k:'cases',fen:'7k/8/8/8/3K4/8/8/4r3 w - - 0 1',q:'Où le roi blanc peut-il aller ? Attention à la tour noire.',s:['c3','d3','c4','c5','d5'],why:"Toute la colonne e est attaquée par la tour."},{k:'qcm',q:"Quelle pièce se déplace à la fois comme la tour et comme le fou ?",o:["La dame","Le roi","Le cavalier"],ok:0,why:"C'est ce qui la rend si forte."}]},

 {id:'d1p4',title:'Le cavalier',goal:'Maîtriser le saut en L, la seule pièce qui saute par-dessus les autres.',fen:'8/8/8/8/3N4/8/8/8 w - - 0 1',orient:'w',solo:true,
  intro:"Le <b>cavalier</b> se déplace en <b>L</b> : deux cases tout droit, puis une case sur le côté. Depuis le centre, il a huit cases possibles.",arrows:['d4e6:b','d4c6:b','d4f5:b','d4f3:b','d4b5:b','d4b3:b','d4e2:b','d4c2:b'],
  line:[
   {m:'Nf5',c:"Regarde la couleur : il était sur une case foncée, il arrive sur une case claire. <b>À chaque saut, le cavalier change de couleur.</b>",rule:{t:'Le cavalier',x:"Deux cases tout droit, une de côté. Il change de couleur à chaque saut et peut passer par-dessus les pièces."}},
   {fen:START,c:"C'est la seule pièce qui <b>saute par-dessus les autres</b>. Au départ, il peut sortir alors que les pions sont encore devant lui.",arrows:['g1f3:g','b1c3:g']},
   {m:'Nf3',c:"Voilà : il a sauté par-dessus les pions."},
   {fen:'8/8/8/8/8/8/8/N7 w - - 0 1',c:"Au bord, il perd sa force. Dans le coin, il n'a plus que deux cases, contre huit au centre.",arrows:['a1b3:y','a1c2:y'],rule:{t:'Cavalier au centre',x:"Au centre, un cavalier contrôle huit cases ; dans un coin, seulement deux. Garde tes cavaliers près du centre."}}],
  outro:"Un L, un changement de couleur, et le droit de sauter. C'est la pièce la plus surprenante pour l'adversaire… et pour toi au début.",
  exos:[{k:'cases',fen:'8/8/8/8/3N4/8/8/8 w - - 0 1',q:'Clique sur les huit cases où ce cavalier peut aller.',s:['e6','c6','f5','f3','b5','b3','e2','c2'],why:"Deux cases tout droit, puis une de côté."},{k:'etoiles',fen:'8/8/8/8/8/8/8/6N1 w - - 0 1',p:'g1',s:['f3','e5','f7'],q:'Amène le cavalier sur chaque étoile.'},{k:'etoiles',fen:'8/8/8/8/4N3/8/8/8 w - - 0 1',p:'e4',s:['e5'],q:'La case juste devant lui est plus loin qu’elle n’en a l’air : va en e5.'},{k:'cases',fen:'8/8/8/8/8/8/8/N7 w - - 0 1',q:'Et depuis le coin ?',s:['b3','c2'],why:"Deux cases seulement : un cavalier au bord perd sa force."}]},

 {id:'d1p5',title:'Le pion',goal:'Avancer, prendre et transformer un pion.',fen:'8/8/8/8/8/8/4P3/8 w - - 0 1',orient:'w',solo:true,
  intro:"Le <b>pion</b> est la plus petite pièce, et la seule qui ne recule jamais. Il avance tout droit, d'une case. Depuis sa case de départ, il a le choix : une case ou deux.",arrows:['e2e3:b','e2e4:b'],
  line:[
   {m:'e4',c:"Premier coup : deux cases."},
   {m:'e5',c:"Ensuite, une seule case à la fois."},
   {fen:'8/8/8/3pp3/4P3/8/8/8 w - - 0 1',c:"Le pion a une particularité : il avance tout droit, mais il <b>prend en diagonale</b>, d'une case vers l'avant. Ici, le pion e5 lui barre la route : il ne peut ni avancer, ni le prendre.",marks:['e5:y'],arrows:['e4d5:g']},
   {m:'exd5',c:"Il peut en revanche prendre le pion d5, en diagonale.",rule:{t:'Le pion',x:"Il avance tout droit, prend en diagonale, ne recule jamais. Deux cases possibles seulement depuis sa case de départ."}},
   {fen:'8/4P3/8/8/8/8/8/8 w - - 0 1',c:"Un pion qui atteint la dernière rangée se <b>transforme</b> aussitôt en dame, tour, fou ou cavalier, au choix.",arrows:['e7e8:g']},
   {m:'e8=Q',c:"Presque toujours, on choisit la dame. C'est la <b>promotion</b> : voilà pourquoi un simple pion peut décider d'une partie.",rule:{t:'La promotion',x:"Un pion qui atteint la dernière rangée devient une dame (ou une tour, un fou, un cavalier). On peut avoir plusieurs dames."}}],
  outro:"Tout droit pour avancer, en diagonale pour prendre, et une dame au bout du chemin.",
  exos:[{k:'cases',fen:'8/8/8/8/3p1n2/4P3/8/8 w - - 0 1',q:'Où le pion e3 peut-il aller ? Avance et prises.',s:['e4','d4','f4'],why:"Tout droit en e4, ou en prenant en diagonale en d4 et f4."},{k:'cases',fen:'8/8/8/4p3/4P3/8/8/8 w - - 0 1',q:'Et ici, où le pion e4 peut-il aller ? S’il est bloqué, valide sans rien cocher.',s:[],why:"Il est bloqué : il ne prend pas tout droit, et il n'y a rien à prendre en diagonale."},{k:'etoiles',fen:'8/8/8/8/8/3p4/4P3/8 w - - 0 1',p:'e2',s:['d3','d5'],q:'Prends le pion noir, puis avance jusqu’à l’étoile.'},{k:'coup',fen:'7k/P7/8/8/8/8/8/K7 w - - 0 1',q:'Transforme ton pion !',sol:['a8=Q'],why:"a8=Dame, et avec échec au passage.",h:"Le pion a7 est à une case du but."}]},

 {id:'d1p6',title:'Lire et écrire les coups',goal:'Comprendre la notation : 1.e4 e5 2.Cf3…',fen:START,orient:'w',
  intro:"Chaque coup s'écrit en quelques signes. C'est grâce à cette <b>notation</b> qu'on peut relire des parties jouées il y a 200 ans. Tu l'as à droite pendant chaque leçon.<br><br><b>R</b> = roi, <b>D</b> = dame, <b>T</b> = tour, <b>F</b> = fou, <b>C</b> = cavalier. Le pion n'a pas de lettre.",
  line:[
   {m:'e4',c:"<b>1.e4</b> : coup numéro 1, un pion va en e4. Sans lettre, c'est toujours un pion."},
   {m:'e5',c:"<b>1...e5</b> : les trois points signifient « réponse des Noirs »."},
   {m:'Nf3',c:"<b>2.Cf3</b> : le cavalier va en f3."},
   {m:'d6',c:"<b>2...d6</b>."},
   {m:'d4',c:"<b>3.d4</b>."},
   {m:'exd4',c:"<b>3...exd4</b> : le <b>x</b> veut dire « prend ». Le pion de la colonne e prend en d4."},
   {m:'Nxd4',c:"<b>4.Cxd4</b> : le cavalier prend en d4.",rule:{t:'Lire un coup',x:"Lettre de la pièce + case d'arrivée. x = prend, + = échec, # = échec et mat, 0-0 = petit roque, ! = bon coup, ? = erreur."}}],
  outro:"Tu sais lire une partie. Dans les cours, clique sur n'importe quel coup de la notation pour y revenir.",
  exos:[{k:'qcm',q:"Que signifie Fxe5 ?",o:["Un fou prend en e5","Un pion prend en e5","Un cavalier va en e5"],ok:0,why:"F = fou, x = prend, e5 = case d'arrivée."},{k:'coup',fen:START,q:'Joue 1.Cc3.',sol:['Nc3'],why:"C = cavalier, c3 = case d'arrivée.",h:"C = cavalier."},{k:'coup',fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',q:'Joue 2.exd5.',sol:['exd5'],why:"Le pion de la colonne e prend en d5.",h:"Pas de lettre : c'est un pion."},{k:'qcm',q:"Que signifie le signe # ?",o:["Échec et mat","Échec","Bon coup"],ok:0,why:"+ pour échec, # pour échec et mat."}]}
 ]},

{title:'Valeur des pièces et captures',
 intro:"La plupart des parties de débutants se décident ainsi : l'un laisse une pièce sans protection, l'autre la prend. Ce chapitre t'apprend à ne plus rien donner, et à tout ramasser.",
 parts:[
 {id:'d2p1',title:'Combien vaut chaque pièce ?',goal:'Savoir si un échange est bon ou mauvais.',fen:'4k3/8/8/8/8/8/8/PNBRQK2 w - - 0 1',orient:'w',
  intro:"Chaque pièce a une valeur approximative : <b>pion 1, cavalier 3, fou 3, tour 5, dame 9</b>. Le roi n'a pas de valeur : on ne peut pas le perdre.",
  line:[
   {c:"Retiens ces cinq nombres : <b>1, 3, 3, 5, 9</b>. Ils ne gagnent pas la partie, mais ils répondent à la question : « est-ce que cet échange me convient ? »",rule:{t:'La valeur des pièces',x:"Pion 1, cavalier 3, fou 3, tour 5, dame 9."}},
   {fen:'3r2k1/5ppp/8/8/6B1/8/5PPP/3R2K1 w - - 0 1',c:"Un exemple. La tour blanche peut prendre la tour noire en d8. Personne ne reprend : c'est <b>5 points gratuits</b>, et ici c'est même mat.",arrows:['d1d8:g']},
   {fen:'3qk3/8/2p5/3p4/8/8/3Q4/3K4 w - - 0 1',c:"Autre cas. La dame blanche peut prendre le pion d5… mais il est protégé par le pion c6 et par la dame d8.",arrows:['d2d5:r','c6d5:y','d8d5:y']},
   {m:'Qxd5??',c:"Si elle prend quand même : +1."},
   {m:'cxd5',c:"Le pion reprend : −9. Bilan : les Blancs ont perdu une dame contre un pion. <b>Avant de prendre, regarde qui peut reprendre.</b>",marks:['d5:r'],rule:{t:'Avant de prendre',x:"Compte ce que tu gagnes et ce que l'adversaire reprend. Prendre une pièce protégée n'est bon que si elle vaut au moins la tienne."}}],
  outro:"Compte toujours les deux côtés de l'échange, jamais seulement ce que tu prends.",
  exos:[{k:'qcm',q:"Tu donnes ta tour et tu prends un cavalier. Est-ce un bon échange ?",o:["Non : 5 contre 3","Oui : 3 contre 5","C'est égal"],ok:0,why:"Tu perds environ 2 points. On dit que tu « perds la qualité »."},{k:'qcm',q:"Tu donnes un fou et tu prends un cavalier et un pion.",o:["Bon échange : 4 contre 3","Mauvais échange","C'est égal"],ok:0,why:"3 + 1 = 4, contre 3."},{k:'coup',fen:'4k3/pp3ppp/8/3r4/8/2N5/PP3PPP/4K3 w - - 0 1',q:'Une pièce noire est mal placée. Prends-la !',sol:['Nxd5'],why:"La tour (5) n'était pas protégée.",h:"Que peut atteindre le cavalier c3 ?"},{k:'coup',fen:'4k3/pp3ppp/2p5/3b4/8/4N3/PP3PPP/3R2K1 w - - 0 1',q:'Le fou d5 est attaqué deux fois et protégé par un pion. Avec quelle pièce faut-il le prendre d’abord ?',sol:['Nxd5'],why:"Cxd5 cxd5 Txd5 : tu échanges un cavalier contre un fou et tu gagnes un pion. Avec la tour d'abord, tu donnerais 5 points pour en gagner 3.",h:"Cavalier 3, tour 5 : commence par la moins chère."}]},

 {id:'d2p2',title:'Attaquer et défendre',goal:'Repérer une pièce attaquée, et connaître les façons de la sauver.',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 0 2',orient:'b',
  intro:"Une pièce est <b>en prise</b> si l'adversaire peut la capturer avec profit. Ici tu regardes du côté des <b>Noirs</b> : le cavalier blanc vient d'attaquer ton pion e5. Que faire ?",arrows:['f3e5:r'],
  line:[
   {m:'Nc6',c:"Première solution, <b>protéger</b> : le cavalier c6 défend e5. Si les Blancs prennent, tu reprends.",arrows:['c6e5:g']},
   {fen:'4k3/pp3ppp/8/8/3n4/2P5/PP3PPP/R3K3 b - - 0 1',c:"Mais protéger ne suffit pas toujours. Ici un <b>pion</b> attaque ton cavalier. Même protégé, tu perdrais 3 points contre 1.",arrows:['c3d4:r']},
   {m:'Nc2+',c:"Deuxième solution, <b>déplacer</b> la pièce. Et si possible, sur une case utile : ici le cavalier se sauve en donnant échec, et il attaque la tour a1 en même temps !",arrows:['c2e1:r','c2a1:r'],rule:{t:'Sauver une pièce attaquée',x:"Quatre solutions : la déplacer, la protéger, prendre l'attaquant, ou placer une pièce entre les deux."}},
   {fen:'4k3/5ppp/8/8/8/8/3N1PPP/R3K2r w - - 0 1',c:"Les deux autres solutions : <b>prendre l'attaquant</b>, ou <b>s'interposer</b>. Ici, le roi blanc est attaqué par la tour h1 : on s'interpose en f1.",arrows:['h1e1:r','d2f1:g']},
   {m:'Nf1',c:"Le cavalier coupe la ligne. (Cette solution ne marche pas contre un cavalier, qui saute.)"}],
  outro:"À chaque coup de l'adversaire, demande-toi : « qu'est-ce qu'il attaque maintenant ? » C'est l'habitude qui te fera gagner le plus de parties.",
  exos:[{k:'coup',fen:'4k3/pp3ppp/8/4p3/3N4/8/PP3PPP/4K3 w - - 0 1',q:'Le pion e5 attaque ton cavalier. Mets-le sur une case sûre.',sol:['Nf5','Nb5','Nf3','Nb3','Nc2','Ne2'],why:"Il n'est plus attaqué. (En c6 ou en e6, un pion l'aurait pris.)",h:"Évite les cases attaquées par les pions noirs : c6 et e6."},{k:'coup',fen:'r3k3/ppp2ppp/8/3q4/8/1B6/PPP2PPP/R5K1 w - - 0 1',q:'Quelle pièce noire est en prise ?',sol:['Bxd5'],why:"Le fou prend la dame : +9.",h:"Suis la diagonale du fou b3."},{k:'pb',th:'hangingPiece',n:6,max:1000,q:"Vraies parties : une pièce adverse est mal protégée. Trouve-la et prends-la."}]},

 {id:'d2p3',title:'Compter les attaquants et les défenseurs',goal:'Savoir si une case ou un pion tient, quand plusieurs pièces le visent.',fen:'3r2k1/5ppp/2n5/3p4/8/2N2B2/5PPP/3R2K1 w - - 0 1',orient:'w',
  intro:"Le pion d5 est visé par plusieurs pièces blanches et défendu par les Noirs. Peut-on le prendre ? Il suffit de <b>compter</b>.",marks:['d5:y'],
  line:[
   {c:"<b>Attaquants</b> blancs : le cavalier c3, le fou f3 et la tour d1. Cela fait <b>3</b>.",arrows:['c3d5:g','f3d5:g','d1d5:g']},
   {c:"<b>Défenseurs</b> noirs : seulement la tour d8. Cela fait <b>1</b>. Trois contre un : on peut prendre.",arrows:['d8d5:r'],rule:{t:'Compter',x:"Si tu as plus d'attaquants que l'adversaire n'a de défenseurs, tu peux en général prendre. Commence par la pièce la moins chère."}},
   {m:'Nxd5',c:"Le cavalier prend un pion, et il reste protégé par le fou et la tour."},
   {m:'Kf8',c:"Les Noirs ne peuvent pas reprendre : ils perdraient une tour contre un cavalier."}],
  outro:"Compte les attaquants, compte les défenseurs, et prends d'abord avec la pièce la moins chère.",
  exos:[{k:'qcm',fen:'3r2k1/5ppp/2p5/3p4/8/2N5/5PPP/3R2K1 w - - 0 1',q:"Peux-tu prendre d5 avec profit ?",o:["Non : 2 attaquants, 2 défenseurs, et un pion reprend","Oui, avec le cavalier","Oui, avec la tour"],ok:0,why:"Cxd5 cxd5 Txd5 Txd5 : tu perds beaucoup plus que tu ne gagnes."},{k:'cases',fen:'3r2k1/5ppp/2n5/3p4/8/2N2B2/5PPP/3R2K1 w - - 0 1',q:'Clique sur les pièces blanches qui attaquent d5.',s:['c3','f3','d1'],why:"Cavalier, fou et tour."},{k:'pb',th:'hangingPiece',n:5,max:1200,q:"Encore des pièces mal défendues, un peu plus cachées."}]}
 ]},

{title:'Échec, mat et pat',
 intro:"Le but de la partie, enfin. Tu vas apprendre à répondre à un échec, à reconnaître un mat, et à éviter le piège du pat.",
 parts:[
 {id:'d3p1',title:'L’échec et ses trois parades',goal:'Répondre correctement à un échec.',fen:'4kb2/5p2/8/8/8/8/8/r3R1K1 b - - 0 1',orient:'b',
  intro:"Quand le roi est attaqué, il est <b>en échec</b>. Il faut répondre <b>immédiatement</b> : aucun autre coup n'est permis. Ici, la tour blanche e1 attaque le roi noir e8. C'est aux Noirs de jouer.",arrows:['e1e8:r'],
  line:[
   {v:"Parade 1 : fuir",c:"Le roi peut quitter la colonne attaquée.",line:[{m:'Kd7',c:"Le roi va en d7, hors de portée de la tour."}],back:"Première parade : <b>fuir</b>."},
   {v:"Parade 2 : s'interposer",c:"On peut aussi placer une pièce entre l'attaquant et le roi.",line:[{m:'Be7',c:"Le fou bloque la colonne e. Le roi n'est plus attaqué."}],back:"Deuxième parade : <b>s'interposer</b>. Impossible contre un cavalier, qui saute."},
   {m:'Rxe1+',c:"Troisième parade : <b>prendre l'attaquant</b>. Ici c'est de loin la meilleure, car elle gagne une tour… et c'est maintenant le roi blanc qui est en échec !",arrows:['e1g1:r'],rule:{t:'Les trois parades',x:"Contre un échec : prendre l'attaquant, s'interposer, ou fuir. Regarde-les toujours dans cet ordre."}}],
  outro:"Prendre, bloquer, fuir. Vérifie toujours les trois avant de bouger ton roi par réflexe.",
  exos:[{k:'coup',fen:'4k3/8/8/8/8/3n4/2P2PPP/4K3 w - - 0 1',q:'Le cavalier te donne échec. Quelle est la meilleure parade ?',sol:['cxd3'],why:"On prend l'attaquant : +3.",h:"Regarde d'abord si tu peux prendre la pièce qui donne échec."},{k:'coup',fen:'4k3/8/8/8/7q/8/3PP1PP/3QKBNR w - - 0 1',q:'Le roi blanc est en échec. Comment parer ?',sol:['g3'],why:"Le pion bloque la diagonale, et il attaque la dame en plus !",h:"Interpose un pion."},{k:'qcm',q:"Un cavalier te donne échec. Quelle parade est impossible ?",o:["S'interposer","Prendre le cavalier","Fuir"],ok:0,why:"Le cavalier saute : aucune pièce ne peut se mettre sur sa route."}]},

 {id:'d3p2',title:'L’échec et mat',goal:'Reconnaître un mat et en donner un en un coup.',fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',orient:'w',
  intro:"<b>Échec et mat</b> : le roi est en échec et aucune des trois parades n'est possible. La partie est terminée. Regarde le roi noir : ses propres pions l'enferment.",marks:['f7:y','g7:y','h7:y'],
  line:[
   {m:'Ra8#',c:"<b>Ta8#</b>. Prendre la tour ? Impossible. S'interposer ? Aucune pièce. Fuir ? Toute la 8e rangée est attaquée et les pions bouchent le reste. C'est mat.",arrows:['a8g8:r'],rule:{t:'Échec et mat',x:"Roi en échec + impossible de prendre, de bloquer ou de fuir = mat. La partie est gagnée."}},
   {fen:'6k1/8/6K1/8/8/8/8/Q7 w - - 0 1',c:"Deuxième modèle : la dame <b>soutenue par son roi</b>. Le roi blanc garde f7, g7 et h7.",marks:['f7:b','g7:b','h7:b']},
   {m:'Qg7#',c:"<b>Dg7#</b>. La dame est collée au roi noir, mais il ne peut pas la prendre : elle est protégée par le roi blanc. On l'appelle parfois le « baiser de la mort ».",arrows:['g6g7:g']},
   {fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 3',c:"Troisième modèle, celui dont tu dois te méfier au début : le <b>mat du berger</b>. La dame et le fou visent tous les deux f7.",arrows:['h5f7:r','c4f7:r']},
   {m:'Nf6??',c:"Les Noirs attaquent la dame et oublient la menace."},
   {m:'Qxf7#',c:"<b>Dxf7#</b>. La dame est protégée par le fou : le roi ne peut pas la prendre. Il fallait jouer 3...g6 ou 3...De7."}],
  outro:"Pour vérifier un mat : le roi est-il en échec ? Peut-on prendre, bloquer, fuir ? Trois « non », et c'est gagné.",
  exos:[{k:'coup',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',q:'Mat en un coup.',sol:['#'],why:"Le mat du couloir.",h:"Utilise la 8e rangée."},{k:'coup',fen:'7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',q:'Mat en un coup.',sol:['#'],why:"La dame est protégée par le roi.",h:"Colle la dame au roi noir, sur une case gardée par ton roi."},{k:'coup',fen:'k7/8/1K6/8/8/8/8/7R w - - 0 1',q:'Mat en un coup.',sol:['#'],why:"Le roi blanc garde a7 et b7 ; la tour prend la 8e rangée.",h:"Une tour sur la dernière rangée."},{k:'pb',th:'mateIn1',n:8,max:900,q:"Mats en un coup, tirés de vraies parties."}]},

 {id:'d3p3',title:'Le pat : ne gâche pas ta victoire',goal:'Distinguer le pat du mat, et l’éviter quand tu gagnes.',fen:'7k/8/8/6K1/8/8/5Q2/8 w - - 0 1',orient:'w',
  intro:"Si un joueur n'a <b>aucun coup possible</b> et que son roi <b>n'est pas en échec</b>, il est <b>pat</b> : la partie est nulle, même s'il lui reste son roi seul contre une dame.",
  line:[
   {v:"Df7 ?? — le piège",c:"Les Blancs veulent enfermer le roi.",line:[{m:'Qf7??',c:"Le roi noir n'est pas attaqué, mais g8, g7 et h7 le sont. Il n'a aucun coup : <b>pat</b>, partie nulle. Une dame de plus pour rien.",marks:['g8:r','g7:r','h7:r'],arrows:['f7g8:r','f7h7:r'],rule:{t:'Mat ou pat ?',x:"Aucun coup possible + échec = mat, tu gagnes. Aucun coup possible sans échec = pat, partie nulle."}}],back:"C'est l'erreur la plus frustrante des débutants. Retour : cherchons mieux."},
   {m:'Kg6',c:"Les Blancs rapprochent leur roi. Le roi noir a encore la case g8 : pas de pat.",marks:['g8:g']},
   {m:'Kg8',c:"Seul coup."},
   {m:'Qf7+',c:"Échec…"},
   {m:'Kh8',c:"… seule case."},
   {m:'Qh7#',c:"<b>Dh7#</b>. La dame est protégée par le roi : c'est mat.",rule:{t:'Contre un roi seul',x:"Avant chaque coup, vérifie que le roi adverse garde une case libre, ou que tu lui donnes échec."}}],
  outro:"Quand tu gagnes largement, ralentis : « a-t-il encore un coup ? »",
  exos:[{k:'qcm',fen:'k7/2Q5/8/8/8/8/8/K7 b - - 0 1',q:"Aux Noirs de jouer. Quelle est la situation ?",o:["Pat : partie nulle","Échec et mat","Le roi peut aller en b8"],ok:0,why:"Le roi n'est pas attaqué, mais toutes ses cases le sont."},{k:'qcm',fen:'k7/1Q6/1K6/8/8/8/8/8 b - - 0 1',q:"Et ici, aux Noirs de jouer ?",o:["Échec et mat","Pat","Le roi prend la dame"],ok:0,why:"Le roi est attaqué, et la dame est protégée."},{k:'coup',fen:'7k/8/6K1/8/8/8/5Q2/8 w - - 0 1',q:'Donne le mat, pas le pat !',sol:['#'],why:"Bravo. Df7, en revanche, aurait été pat.",h:"Il faut que ton coup soit un échec."},{k:'qcm',q:"Quand la partie est-elle nulle ?",o:["Pat, répétition trois fois de la position, ou matériel insuffisant pour mater","Seulement en cas de pat","Quand il ne reste plus de pions"],ok:0,why:"Il y a aussi l'accord entre les joueurs et la règle des 50 coups sans prise ni coup de pion."}]}
 ]},

{title:'Les coups spéciaux',
 intro:"Trois règles particulières : le roque, la prise en passant et la promotion. Beaucoup de joueurs occasionnels en ignorent au moins une.",
 parts:[
 {id:'d4p1',title:'Le roque',goal:'Mettre son roi à l’abri, et savoir quand c’est interdit.',fen:'r3k2r/pppqbppp/2npbn2/4p3/4P3/2NPBN2/PPPQBPPP/R3K2R w KQkq - 0 1',orient:'w',
  intro:"Le <b>roque</b> est le seul coup où deux pièces bougent à la fois. Le roi fait deux pas vers une tour, et la tour saute de l'autre côté du roi. Pour le jouer ici : clique sur le roi, puis deux cases plus loin.",
  line:[
   {v:"Le grand roque (0-0-0)",c:"Du côté de la dame, le roi va en c1.",line:[{m:'O-O-O',c:"Le roi est en c1, la tour en d1. On l'écrit <b>0-0-0</b>."}],back:"L'autre côté est plus court, et c'est le plus fréquent."},
   {m:'O-O',c:"<b>0-0</b>, le petit roque : roi en g1, tour en f1. Le roi est à l'abri derrière trois pions, et la tour entre en jeu.",marks:['f2:g','g2:g','h2:g'],rule:{t:'Le roque',x:"Le roi fait deux pas vers la tour, qui passe de l'autre côté. Un seul coup pour protéger le roi et sortir une tour."}},
   {m:'O-O',c:"Les Noirs roquent aussi."},
   {fen:'4k3/8/8/8/2b5/8/5PPP/4K2R w K - 0 1',c:"Quand est-ce interdit ? Ici le fou c4 contrôle <b>f1</b>, une case que le roi devrait traverser : pas de roque.",arrows:['c4f1:r'],marks:['f1:r'],rule:{t:'Roque interdit',x:"Pas de roque si : le roi ou la tour a déjà bougé ; une pièce est entre les deux ; le roi est en échec, traverse une case attaquée ou y arrive."}}],
  outro:"Roque tôt, en général avant le 10e coup. Un roi resté au centre est la première cause de défaite rapide.",
  exos:[{k:'coup',fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',q:'Joue le petit roque.',sol:['O-O'],why:"Le roi est à l'abri.",h:"Clique sur le roi, puis sur g1."},{k:'qcm',fen:'4k3/8/8/8/8/8/3r1PPP/4K2R w K - 0 1',q:"Le roi blanc peut-il roquer ?",o:["Oui : ni e1, ni f1, ni g1 ne sont attaquées","Non : la tour noire est trop près","Non : il est en échec"],ok:0,why:"La tour d2 attaque la colonne d et la 2e rangée, pas la première rangée après d1. Le roque est permis."},{k:'qcm',fen:'4k3/8/8/8/8/8/4rPPP/4K2R w K - 0 1',q:"Et ici ?",o:["Non : le roi est en échec","Oui","Oui, mais seulement le grand roque"],ok:0,why:"On ne roque jamais pour sortir d'un échec. En revanche, le roi peut prendre la tour !"}]},

 {id:'d4p2',title:'La prise en passant',goal:'Connaître la règle la plus méconnue du jeu.',fen:'4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1',orient:'w',
  intro:"Le pion blanc est en e5. S'il avançait d'une seule case, le pion d7 arriverait en d6 et pourrait être pris. Que se passe-t-il s'il avance de deux cases pour éviter cela ?",marks:['d6:y'],
  line:[
   {m:'d5',c:"Le pion noir saute par-dessus d6 et arrive juste à côté du pion blanc.",marks:['d6:r']},
   {m:'exd6',c:"Les Blancs peuvent le prendre <b>comme s'il n'avait avancé que d'une case</b> : leur pion va en d6 et le pion d5 disparaît.",rule:{t:'La prise en passant',x:"Si un pion adverse avance de deux cases et s'arrête à côté du tien, tu peux le prendre comme s'il avait avancé d'une. Seulement au coup suivant."}}],
  outro:"Un seul coup pour en profiter : après, c'est trop tard.",
  exos:[{k:'coup',fen:'4k3/8/8/2pP4/8/8/8/4K3 w - c6 0 1',q:'Les Noirs viennent de jouer c7-c5. Prends en passant.',sol:['dxc6'],why:"Le pion arrive en c6 et le pion c5 disparaît.",h:"Ton pion d5 va en diagonale, sur la case que le pion a sautée."},{k:'qcm',q:"Tu n'as pas pris en passant tout de suite. Peux-tu le faire deux coups plus tard ?",o:["Non, le droit est perdu","Oui, à tout moment","Oui, si l'autre pion n'a pas bougé"],ok:0,why:"C'est immédiatement, ou jamais."}]},

 {id:'d4p3',title:'Promotion : et si on ne prenait pas une dame ?',goal:'Choisir la bonne pièce au moment de la promotion.',fen:'8/P7/8/8/8/8/k7/2K5 w - - 0 1',orient:'w',
  intro:"Un pion promu devient presque toujours une dame. Mais pas toujours…",
  line:[
   {m:'a8=Q+',c:"Cas normal : une dame, et avec échec."},
   {fen:'8/5P1k/8/6K1/8/8/8/8 w - - 0 1',c:"Et ici ? Les Blancs peuvent faire une dame. Est-ce un bon coup ?",marks:['h7:y']},
   {v:"f8=D — vérifie le pat",c:"Regarde les cases du roi noir après la promotion.",line:[{m:'f8=Q',c:"La dame garde g7, g8, h6 et h8 ; le roi blanc garde g6 et h6. Le roi noir n'est pas en échec et n'a plus de case : <b>pat</b> !",marks:['g8:r','g7:r','h8:r','h6:r','g6:r']}],back:"Une dame de trop, et la victoire s'envole."},
   {m:'f8=R!',c:"<b>f8=T !</b> La tour laisse la case g7 au roi : pas de pat, et les Blancs gagneront.",marks:['g7:g'],rule:{t:'Sous-promotion',x:"On choisit une tour, un fou ou un cavalier dans deux cas : éviter un pat, ou donner un échec de cavalier décisif."}}],
  outro:"Neuf fois sur dix, une dame. Mais prends une seconde pour vérifier le pat.",
  exos:[{k:'coup',fen:'8/5P1k/8/6K1/8/8/8/8 w - - 0 1',q:'Gagne sans faire pat.',sol:['f8=R','Kf6'],why:"Une dame aurait fait pat.",h:"Quand tu pousses le pion, choisis bien la pièce."},{k:'pb',th:'promotion',n:5,max:1100,q:"Des pions qui veulent devenir dame."}]}
 ]},

{title:'Savoir mater',
 intro:"Avoir une dame de plus ne sert à rien si on ne sait pas finir. Voici les méthodes que tout joueur doit pouvoir exécuter sans réfléchir.",
 parts:[
 {id:'d5p1',title:'Mater avec la dame et le roi',goal:'Réduire l’espace du roi, le pousser au bord, amener son roi, mater.',fen:'8/8/8/4k3/8/8/8/3QK3 w - - 0 1',orient:'w',
  intro:"La méthode a trois temps : <b>1.</b> la dame enferme le roi dans une boîte de plus en plus petite ; <b>2.</b> ton roi s'approche ; <b>3.</b> la dame mate, protégée par ton roi. Aucun échec inutile !",
  line:[
   {m:'Qd7',c:"L'astuce : place la dame <b>à un saut de cavalier</b> du roi adverse. Elle lui prend un maximum de cases sans pouvoir être attaquée.",marks:['d7:g'],rule:{t:'À un saut de cavalier',x:"Dame à un saut de cavalier du roi : il est repoussé vers le bord sans que tu aies besoin de donner échec."}},
   {m:'Kf6',c:"Le roi bouge…"},{m:'Qe8',c:"… la dame le suit, encore à un saut de cavalier."},
   {m:'Kg5',c:""},{m:'Qf7',c:"La boîte rétrécit."},
   {m:'Kg4',c:""},{m:'Qf6',c:"Toujours la même distance."},
   {m:'Kh5',c:"Le roi arrive au bord."},{m:'Qg7',c:"<b>Stop !</b> Le roi est prisonnier de la colonne h : il ne peut plus que monter et descendre. La dame ne bouge plus, sinon attention au pat.",arrows:['g7g1:b'],marks:['h4:g'],rule:{t:'Au bord, la dame s’arrête',x:"Dès que le roi adverse est coincé sur le bord avec deux cases au moins, la dame ne bouge plus : c'est ton roi qui vient."}},
   {m:'Kh4',c:""},{m:'Kf2',c:"Deuxième temps : le roi blanc s'approche."},
   {m:'Kh5',c:""},{m:'Kf3',c:"Encore un pas."},
   {m:'Kh4',c:"Le roi noir n'a que cette case."},{m:'Qg4#',c:"Troisième temps : <b>Dg4#</b>. La dame est protégée par le roi. Mat.",arrows:['f3g4:g']}],
  outro:"Boîte, roi, mat. Avec un peu d'entraînement, dix coups suffisent toujours.",
  exos:[{k:'suite',fen:'8/8/8/8/7k/5K2/6Q1/8 w - - 0 1',q:'Le roi noir est au bord et ton roi est là. Mat en un coup.',line:['Qg4#'],why:"La dame est protégée par le roi.",h:"Colle la dame au roi, protégée par ton roi."},{k:'mater',fen:'8/8/8/3k4/8/8/8/Q3K3 w - - 0 1',q:'À toi : mate le roi seul. L’ordinateur se défend. Attention au pat !'}]},

 {id:'d5p2',title:'Mater avec une tour et le roi',goal:'Comprendre l’opposition et le coup d’attente.',fen:'3k4/8/3K4/8/8/8/8/7R w - - 0 1',orient:'w',
  intro:"Avec une tour, il faut absolument l'aide du roi. La position clé : les deux rois <b>face à face</b>, avec une case entre eux, et le roi adverse au bord. On appelle cela l'<b>opposition</b>.",marks:['d8:y','d6:g'],
  line:[
   {m:'Rh8#',c:"Le roi blanc garde c7, d7 et e7. La tour prend toute la 8e rangée : <b>mat</b>.",marks:['c7:b','d7:b','e7:b'],rule:{t:'L’opposition',x:"Rois face à face avec une case entre eux, roi adverse au bord : un échec de tour sur le côté donne mat."}},
   {fen:'4k3/8/3K4/8/8/8/8/7R w - - 0 1',c:"Et si les rois ne sont pas face à face ? Si la tour donnait échec en h8, le roi irait en f7. Il faut que ce soit <b>le roi noir</b> qui vienne se mettre en face.",marks:['f7:y']},
   {m:'Rf1!',c:"<b>Tf1 !</b> Un <b>coup d'attente</b>. La tour garde la colonne f, et les Noirs sont obligés de jouer.",arrows:['f1f8:b'],rule:{t:'Le coup d’attente',x:"Quand il ne te manque qu'un temps, joue un coup neutre avec la tour : c'est l'adversaire qui devra se placer mal."}},
   {m:'Kd8',c:"Seul coup… et il se place en opposition."},
   {m:'Rf8#',c:"<b>Tf8#</b>. Mat."}],
  outro:"La tour coupe, le roi se place en face, et un coup d'attente force l'adversaire à venir au mat.",
  exos:[{k:'suite',fen:'6k1/8/5K2/8/8/8/8/R7 w - - 0 1',q:'Mat en deux coups : trouve d’abord le coup d’attente.',line:['Rh1!','Kf8','Rh8#'],why:"Coup d'attente, puis mat sur la 8e rangée.",h:"Garde la colonne h avec ta tour : le roi noir devra venir en face du tien."},{k:'mater',fen:'8/8/4k3/8/8/8/8/R3K3 w - - 0 1',q:'Difficile : mate avec la tour et le roi. Enferme-le dans un rectangle, puis rapproche ton roi.'}]},

 {id:'d5p3',title:'Le mat du couloir',goal:'Donner ce mat… et ne plus jamais le subir.',fen:'3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1',orient:'w',
  intro:"C'est le mat le plus fréquent en partie : le roi roqué est enfermé par ses propres pions, et une tour ou une dame arrive sur sa dernière rangée.",marks:['f7:y','g7:y','h7:y'],
  line:[
   {m:'Rxd8#',c:"Ici, rien ne protège la tour d8 : <b>mat</b> immédiat."},
   {fen:'2r3k1/5ppp/8/8/8/8/4QPPP/6K1 b - - 0 1',c:"Et de ton côté ? Ici, c'est aux Noirs de jouer, et le roi blanc n'a aucune case de fuite.",arrows:['c8c1:r']},
   {m:'Rc1+',c:"Échec sur la première rangée."},
   {m:'Qf1',c:"La dame doit s'interposer… et les Blancs vont la perdre contre la tour. Il aurait suffi d'avoir joué <b>h3</b> plus tôt.",marks:['h2:y'],rule:{t:'La petite fenêtre',x:"Quand les tours et les dames sont actives, donne une case de fuite à ton roi : h3 (ou h6). Un petit coup de pion évite le mat du couloir."}}],
  outro:"Avant d'attaquer avec tes tours, regarde ta propre dernière rangée.",
  exos:[{k:'pb',th:'backRankMate',n:6,max:1100,q:"Mats du couloir de vraies parties."},{k:'pb',th:'mateIn2',n:5,max:1000,q:"Plus fort : mat en deux coups."}]}
 ]},

{title:'Les premières tactiques',
 intro:"Une <b>tactique</b>, c'est un coup qui crée deux menaces à la fois. L'adversaire n'a qu'un coup : il ne peut en parer qu'une. C'est là que se gagnent presque toutes les parties en dessous du niveau de maître.",
 parts:[
 {id:'d6p1',title:'La fourchette',goal:'Attaquer deux pièces avec une seule.',fen:'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/4K3 w q - 0 1',orient:'w',
  intro:"Une <b>fourchette</b>, c'est une pièce qui en attaque deux à la fois. Le cavalier est le roi des fourchettes : personne ne voit venir ses sauts.",
  line:[
   {m:'Nxc7+',c:"Le cavalier prend un pion, donne échec au roi <b>et</b> attaque la tour a8.",arrows:['c7e8:r','c7a8:r'],rule:{t:'La fourchette',x:"Une pièce qui en attaque deux à la fois. La meilleure donne échec : l'adversaire doit s'occuper de son roi, et tu prends l'autre."}},
   {m:'Kd7',c:"Le roi doit bouger."},
   {m:'Nxa8',c:"Et la tour tombe."},
   {fen:'4k3/ppp3pp/8/2n1b3/8/2P5/PP1P1PPP/4KBN1 w - - 0 1',c:"Le <b>pion</b> aussi fourche : il attaque en diagonale, des deux côtés.",arrows:['d2d4:b']},
   {m:'d4!',c:"Le pion attaque le fou et le cavalier. L'un des deux sera perdu.",arrows:['d4c5:r','d4e5:r']},
   {fen:'6k1/5pp1/7p/r7/8/8/5PPP/3Q2K1 w - - 0 1',c:"La <b>dame</b> fourche dans toutes les directions. Cherche une case d'où elle donne échec et attaque la tour a5.",marks:['a5:y','g8:y']},
   {m:'Qd8+',c:"Échec sur la 8e rangée, et attaque de la tour sur la diagonale.",arrows:['d8g8:r','d8a5:r']},
   {m:'Kh7',c:"Le roi s'écarte."},
   {m:'Qxa5',c:"La tour, que rien ne protégeait, est gagnée. <b>Les pièces sans protection sont les cibles des fourchettes.</b>"}],
  outro:"Cherche les fourchettes quand deux pièces adverses sont non protégées, ou quand l'une d'elles est le roi.",
  exos:[{k:'coup',fen:'2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1',q:'Trouve la fourchette du cavalier.',sol:['Ne7+'],why:"Échec au roi g8 et attaque de la tour c8.",h:"Cherche un saut qui donne échec."},{k:'pb',th:'fork',n:8,max:1000,q:"Des fourchettes, dans de vraies parties."}]},

 {id:'d6p2',title:'Le clouage et l’enfilade',goal:'Profiter de deux pièces alignées.',fen:'4k3/1pp2ppp/2n5/8/3P4/8/PPP2PPP/4KB2 w - - 0 1',orient:'w',
  intro:"Quand deux pièces adverses sont sur la <b>même ligne</b>, une tour, un fou ou une dame peut en profiter. Ici, le cavalier c6 et le roi e8 sont sur la même diagonale.",arrows:['c6e8:y'],
  line:[
   {m:'Bb5',c:"Le cavalier est <b>cloué</b> : s'il bougeait, son roi serait en échec. Il n'en a donc pas le droit.",arrows:['b5e8:r'],marks:['c6:r'],rule:{t:'Le clouage',x:"Une pièce clouée ne peut pas bouger sans découvrir une pièce plus importante derrière elle. Si c'est le roi, elle n'en a pas le droit."}},
   {m:'Kd7',c:"Les Noirs protègent leur cavalier."},
   {m:'d5!',c:"Et maintenant, on <b>attaque la pièce clouée</b>, avec un pion de préférence. Elle ne peut pas fuir : elle est perdue.",arrows:['d5c6:r']},
   {fen:'8/8/8/8/3k3q/8/8/R5K1 w - - 0 1',c:"L'<b>enfilade</b> est l'inverse : la pièce la plus précieuse est <b>devant</b>. Le roi d4 et la dame h4 sont sur la même rangée.",arrows:['d4h4:y']},
   {m:'Ra4+',c:"Échec : le roi doit quitter la rangée…",arrows:['a4h4:r']},
   {m:'Kd3',c:""},
   {m:'Rxh4',c:"… et la dame tombe.",rule:{t:'L’enfilade',x:"On attaque une pièce importante ; quand elle s'écarte, on prend celle qui était derrière."}}],
  outro:"Dès que deux pièces adverses sont alignées, demande-toi quelle pièce à longue portée peut se placer sur cette ligne.",
  exos:[{k:'coup',fen:'4k3/8/8/8/4q3/8/8/R4K2 w - - 0 1',q:'La dame noire est devant son roi. Cloue-la.',sol:['Re1'],why:"La dame ne peut plus quitter la colonne e. Elle peut prendre la tour, mais ton roi reprend : une dame contre une tour.",h:"Même colonne que la dame et le roi."},{k:'pb',th:'pin',n:6,max:1100,q:"Des clouages."},{k:'pb',th:'skewer',n:6,max:1200,q:"Des enfilades."}]},

 {id:'d6p3',title:'L’attaque à la découverte',goal:'Bouger une pièce pour en libérer une autre.',fen:'4k3/pp3ppp/8/q3N3/8/2P5/P4PPP/4R1K1 w - - 0 1',orient:'w',
  intro:"La tour e1 vise le roi noir, mais le cavalier est entre les deux. Dès qu'il bouge, la tour donne échec, et le cavalier est <b>libre d'attaquer autre chose</b>.",arrows:['e1e8:y'],marks:['a5:y'],
  line:[
   {v:"Cd7+ — un échec, et alors ?",c:"N'importe quel saut du cavalier donne échec. Mais où doit-il aller ?",line:[{m:'Nd7+',c:"Échec à la découverte. Mais le cavalier n'attaque rien, et il est en prise."},{m:'Kxd7',c:"Le roi le prend, et la fête est finie."}],back:"La découverte n'est forte que si la pièce qui bouge <b>fait quelque chose</b>."},
   {m:'Nc6+!',c:"Le cavalier attaque la dame et découvre l'échec de la tour. Le pion b7 pourrait prendre le cavalier, mais le roi est en échec : il n'a pas le temps.",arrows:['e1e8:r','c6a5:r'],rule:{t:'La découverte',x:"Une pièce bouge et libère l'attaque de celle qui est derrière. Si la pièce arrière donne échec, celle qui bouge peut attaquer ce qu'elle veut."}},
   {m:'Kf8',c:""},{m:'Nxa5',c:"La dame est gagnée."}],
  outro:"Repère les alignements « pièce à moi – pièce à moi – roi adverse » : la pièce du milieu est une bombe.",
  exos:[{k:'pb',th:'discoveredAttack',n:7,max:1200,q:"Des attaques à la découverte."}]},

 {id:'d6p4',title:'Éliminer le défenseur',goal:'Supprimer la pièce qui protège tout.',fen:'5rk1/pp3ppp/2n5/1B6/3b4/8/PP3PPP/3R2K1 w - - 0 1',orient:'w',
  intro:"Le fou noir d4 est attaqué par ta tour, mais protégé par le cavalier c6. Plutôt que d'insister sur le fou, occupe-toi de <b>son défenseur</b>.",arrows:['d1d4:r','c6d4:y'],
  line:[
   {v:"Txd4 ? — prendre trop vite",c:"Que se passe-t-il si on prend tout de suite ?",line:[{m:'Rxd4?',c:"La tour prend le fou…"},{m:'Nxd4',c:"… et le cavalier reprend. Tu as donné 5 pour gagner 3."}],back:"Le problème, c'est le cavalier c6. Supprimons-le."},
   {m:'Bxc6!',c:"Le défenseur a disparu.",arrows:['d1d4:r'],rule:{t:'Éliminer le défenseur',x:"Si une pièce est bien protégée, attaque ou capture d'abord ce qui la protège."}},
   {m:'bxc6',c:"Les Noirs reprennent."},
   {m:'Rxd4',c:"Et maintenant, le fou est gratuit. L'<b>ordre des coups</b> change tout."}],
  outro:"Quand une attaque ne marche pas, demande-toi : quel est le défenseur qui la fait échouer ?",
  exos:[{k:'pb',th:'capturingDefender',n:6,max:1300,q:"Supprime le défenseur."}]}
 ]},

{title:'Bien commencer et bien réfléchir',
 intro:"Tu connais les règles et les premières tactiques. Il te reste deux habitudes à prendre : sortir tes pièces dans le bon ordre, et te poser les bonnes questions avant chaque coup.",
 parts:[
 {id:'d7p1',title:'Les dix premiers coups',goal:'Appliquer cinq principes d’ouverture au lieu d’apprendre des variantes par cœur.',fen:START,orient:'w',
  intro:"Pas besoin d'apprendre des dizaines de coups par cœur. Cinq principes suffisent pour très longtemps. Voyons-les dans une vraie ouverture, la <b>partie italienne</b>.",
  line:[
   {m:'e4',c:"<b>Principe 1 : occupe le centre.</b> Ce pion contrôle le centre et ouvre la route au fou et à la dame.",marks:['e4:g','d4:b','d5:b','e5:b']},
   {m:'e5',c:"Les Noirs font de même."},
   {m:'Nf3',c:"<b>Principe 2 : sors tes cavaliers et tes fous.</b> Un cavalier au centre, qui attaque e5.",arrows:['f3e5:r']},
   {m:'Nc6',c:"Les Noirs défendent en sortant une pièce."},
   {m:'Bc4',c:"Le fou sort et vise f7.",arrows:['c4f7:b']},
   {m:'Bc5',c:"Même idée."},
   {v:"4.Cg5 ? — la même pièce deux fois",c:"<b>Principe 3 : ne joue pas deux fois la même pièce sans raison.</b>",line:[{m:'Ng5??',c:"Le cavalier attaque f7, tout seul."},{m:'Qxg5',c:"La dame noire le prend tout simplement."}],back:"Une pièce qui part seule finit souvent mal."},
   {m:'O-O',c:"<b>Principe 4 : roque vite.</b> En quatre coups, deux pièces sorties et le roi à l'abri.",marks:['g1:g']},
   {m:'Nf6',c:"Les Noirs développent et attaquent e4."},
   {m:'d3',c:"Le pion protège e4 et ouvre la route au fou c1."},
   {m:'d6',c:"Les Noirs font pareil."},
   {c:"<b>Principe 5 : ne sors pas la dame trop tôt.</b> Elle est encore à la maison des deux côtés. Elle sortira quand elle ne pourra plus être chassée facilement.",marks:['d1:y','d8:y'],rule:{t:'Les cinq principes d’ouverture',x:"1. Occupe le centre. 2. Sors cavaliers et fous. 3. Pas deux fois la même pièce. 4. Roque vite. 5. Garde la dame pour plus tard."}}],
  outro:"Au 10e coup, demande-toi : mes pièces sont-elles sorties ? Mon roi est-il roqué ? Si oui, tu as réussi ton ouverture. Le chapitre 1 du niveau suivant approfondit tout cela.",
  exos:[{k:'qcm',q:"Quel premier coup respecte le mieux les principes ?",o:["1.e4","1.h4","1.a3"],ok:0,why:"Il occupe le centre et libère deux pièces."},{k:'coup',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',q:'Sors un cavalier en attaquant un pion.',sol:['Nf3'],why:"Développer avec une menace : l'idéal.",h:"Quel cavalier peut viser e5 ?"},{k:'qcm',q:"Pourquoi ne pas sortir la dame au 2e coup ?",o:["L'adversaire la chasse en sortant ses pièces","Parce que c'est interdit","Parce qu'elle ne peut pas revenir"],ok:0,why:"Chaque attaque contre ta dame lui fait gagner un temps."}]},

 {id:'d7p2',title:'La routine : trois questions avant chaque coup',goal:'Arrêter de donner des pièces, grâce à une méthode de réflexion.',fen:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 0 5',orient:'b',
  intro:"Au début, on perd rarement parce qu'on joue de « mauvais plans ». On perd parce qu'on <b>laisse des pièces en prise</b>. Une routine de dix secondes règle presque tout.",
  line:[
   {c:"<b>Question 1 : que menace son dernier coup ?</b> Les Blancs viennent de roquer. Leur prochain coup pourrait être Fg5 ou Cg5. Rien d'urgent.",arrows:['f3g5:y','c1g5:y'],rule:{t:'Question 1',x:"« Que menace son dernier coup ? » Regarde ses échecs, ses prises, ses attaques."}},
   {c:"<b>Question 2 : ai-je un coup fort ?</b> Dans l'ordre : mes <b>échecs</b>, mes <b>prises</b>, mes <b>menaces</b>. Ici, rien ne gagne tout de suite. Donc : je développe.",rule:{t:'Question 2',x:"« Ai-je un échec, une prise, une menace ? » Toujours dans cet ordre."}},
   {v:"5...Cg4 ? — jouer sans la question 3",c:"Un coup qui a l'air agressif.",line:[{m:'Ng4?',c:"Le cavalier attaque f2, défendu par la tour et le roi."},{m:'h3',c:"Un simple pion le chasse : les Noirs ont perdu du temps.",arrows:['h3g4:r']}],back:"Il manquait la troisième question."},
   {m:'d6',c:"<b>Question 3 : si je joue ce coup, que répond-il ?</b> ...d6 défend e5, ouvre la route au fou c8, et ne laisse aucune pièce en prise. On peut jouer.",marks:['e5:g'],arrows:['c8g4:b'],rule:{t:'Question 3',x:"« Si je joue ça, que répond-il ? » Vérifie que ta pièce et celles qu'elle protégeait ne sont pas en prise."}}],
  outro:"Menace ? Coup fort ? Réponse ? Applique cette routine à <b>chaque</b> coup : c'est le plus gros progrès que tu puisses faire à ce niveau.",
  exos:[{k:'qcm',q:"Dans quel ordre chercher tes coups ?",o:["Échecs, prises, menaces","Menaces, prises, échecs","Le premier qui te plaît"],ok:0,why:"Les coups les plus forcés d'abord : ils sont les plus faciles à calculer."},{k:'pb',th:'mix',n:10,max:900,q:"Examen du niveau Débutant : dix problèmes mélangés. Personne ne te dit quoi chercher, comme en partie."}]}
 ]}
];
