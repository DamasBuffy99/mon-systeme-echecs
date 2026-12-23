/* ============ CHAPITRES 10 & 11 : parties de maître, mats à connaître ============ */
Object.assign(COURSE,{
10:{
 intro:"Rien ne vaut une partie complète pour voir les principes s'enchaîner. Voici deux chefs-d'œuvre, rejoués et commentés à la lumière de tout ce que tu as appris : développement, clouage, colonnes ouvertes, roi au centre.",
 parts:[
 /* ---------- 10.1 ---------- */
 {id:'c10p1',title:'Le mat de Légal (vers 1750)',goal:'Voir comment un clouage relatif peut devenir un piège pour celui qui cloue.',
  fen:START,orient:'w',side:'w',
  intro:"Légal de Kermeur était le professeur de Philidor, au café de la Régence à Paris. Sa partie la plus célèbre dure 7 coups. Elle montre ce qui arrive quand on fait confiance à un clouage <b>relatif</b>… et quand on prend une dame sans regarder la suite.",
  line:[
   'e4','e5',
   {m:'Bc4',c:"<b>2.Fc4</b> : le fou vise f7."},
   {m:'d6',c:"<b>2...d6</b> : ouvre la diagonale du fou c8."},
   {m:'Nf3',c:"<b>3.Cf3</b>."},
   {m:'Bg4',c:"<b>3...Fg4</b> : le fou cloue le cavalier f3 contre la dame d1. Clouage <b>relatif</b>.",arrows:['g4d1:r'],marks:['f3:y']},
   {m:'Nc3',c:"<b>4.Cc3</b> : développement, et le cavalier surveille d5."},
   {m:'g6?',c:"<b>4...g6 ?</b> Les Noirs préparent Fg7 et ne voient pas la menace. Le pion e5 n'est défendu que par d6.",marks:['e5:y']},
   {m:'Nxe5!',c:"<b>5.Cxe5 !</b> Le cavalier « cloué » bouge quand même, et laisse la dame en prise !",arrows:['g4d1:y']},
   {v:"5...dxe5 — la réponse raisonnable",c:"Les Noirs peuvent refuser le cadeau.",
    line:[
     {m:'dxe5',c:"<b>5...dxe5</b> : le pion reprend le cavalier."},
     {m:'Qxg4',c:"<b>6.Dxg4</b> : la dame reprend le fou. Bilan : les Blancs ont gagné un pion, et le jeu continue."}],
    back:"C'était le moindre mal. Mais Légal connaissait son adversaire…"},
   {m:'Bxd1??',c:"<b>5...Fxd1 ??</b> Les Noirs prennent la dame. Grosse erreur : ils vont être matés.",
    rule:{t:"Un clouage relatif n'est pas une prison",x:"Une pièce clouée contre la dame peut bouger si cela rapporte plus que la dame. Avant de compter sur un clouage relatif, regarde ce que la pièce clouée menace si elle bouge."}},
   {m:'Bxf7+',c:"<b>6.Fxf7+ !</b> Échec. Le roi ne peut pas prendre le fou : le cavalier e5 le protège.",arrows:['e5f7:g']},
   {m:'Ke7',c:"<b>6...Re7</b> : seule case."},
   {m:'Nd5#',c:"<b>7.Cd5#</b> Échec et mat ! Trois petites pièces matent, pendant que le fou noir savoure la dame blanche en d1 sans pouvoir aider son roi.",marks:['e7:r','d1:y']},
   {c:"<b>Bilan.</b> Toutes les pièces blanches étaient développées (cavaliers, fou). Les Noirs avaient joué un fou et deux coups de pion. Légal a donné sa dame parce que son développement valait bien plus."}],
  outro:"Ne fais jamais confiance aveuglément à un clouage relatif. Et avant de prendre une grosse pièce, regarde ce que l'adversaire menace ensuite."},

 /* ---------- 10.2 ---------- */
 {id:'c10p2',title:'La partie de l’Opéra (Morphy, 1858)',goal:'Revoir tous les principes du livre dans une seule partie : développement, colonne ouverte, clouage, sacrifice.',
  fen:START,orient:'w',side:'w',
  intro:"Paris, 1858. Paul Morphy joue dans une loge de l'Opéra contre le duc de Brunswick et le comte Isouard, qui jouent ensemble. La partie dure 17 coups et reste l'exemple le plus parfait de l'importance du <b>développement</b>. Compte les pièces sorties de chaque côté au fil de la partie.",
  line:[
   'e4','e5',
   {m:'Nf3',c:"<b>2.Cf3</b>."},
   {m:'d6',c:"<b>2...d6</b> : la défense Philidor, solide mais passive (partie 1.1)."},
   {m:'d4',c:"<b>3.d4</b> : Morphy ouvre le centre tout de suite."},
   {m:'Bg4?!',c:"<b>3...Fg4 ?!</b> Le fou cloue le cavalier f3. Ce fou va bientôt être échangé : c'est une pièce noire de moins pour défendre.",arrows:['g4d1:r']},
   {m:'dxe5',c:"<b>4.dxe5</b>."},
   {m:'Bxf3',c:"<b>4...Fxf3</b> : presque forcé. Si 4...dxe5, alors 5.Dxd8+ Rxd8 6.Cxe5 et les Blancs gagnent un pion."},
   {m:'Qxf3',c:"<b>5.Dxf3</b> : la dame reprend en se développant."},
   {m:'dxe5',c:"<b>5...dxe5</b>."},
   {m:'Bc4',c:"<b>6.Fc4</b> : le fou et la dame visent f7.",arrows:['c4f7:r','f3f7:r']},
   {m:'Nf6',c:"<b>6...Cf6</b> : bloque la colonne f."},
   {m:'Qb3',c:"<b>7.Db3 !</b> Double attaque : sur f7 (avec le fou) et sur b7.",arrows:['b3f7:r','b3b7:r']},
   {m:'Qe7',c:"<b>7...De7</b> : la dame défend f7, et en même temps bloque le fou f8."},
   {v:"8.Dxb7 — prendre le pion",c:"Le pion b7 est offert. Pourquoi Morphy ne le prend-il pas ?",
    line:[
     {m:'Qxb7',c:"<b>8.Dxb7</b> Un pion de plus…"},
     {m:'Qb4+!',c:"<b>8...Db4+ !</b> Les Noirs proposent l'échange des dames avec échec.",arrows:['b4e1:r']},
     {m:'Qxb4',c:"<b>9.Dxb4</b>."},
     {m:'Bxb4+',c:"<b>9...Fxb4+</b> : les dames ont disparu, et avec elles l'attaque. Les Blancs ont un pion de plus et de bonnes chances de gagner : ce n'est <b>pas</b> une erreur, le moteur l'approuve. Mais la partie devient longue."}],
    back:"Morphy préfère garder l'initiative plutôt que gagner un pion. Retour à la partie."},
   {m:'Nc3!',c:"<b>8.Cc3 !</b> Morphy choisit l'attaque plutôt que le pion. Les Blancs ont maintenant 3 pièces actives, et une quatrième arrive."},
   {m:'c6',c:"<b>8...c6</b> : les Noirs protègent b7 et d5."},
   {m:'Bg5',c:"<b>9.Fg5</b> : le fou cloue le cavalier f6 contre la dame e7. Toutes les pièces mineures blanches sont sorties.",arrows:['g5e7:r'],marks:['f6:y']},
   {m:'b5?',c:"<b>9...b5 ?</b> Les Noirs attaquent le fou c4, avec un roi encore au centre et presque rien de développé.",marks:['e8:y']},
   {m:'Nxb5!',c:"<b>10.Cxb5 !</b> Morphy sacrifie le cavalier pour ouvrir des lignes vers le roi noir."},
   {m:'cxb5',c:"<b>10...cxb5</b> : 10...Db4+ aurait mieux résisté, mais les Blancs restaient nettement mieux."},
   {m:'Bxb5+',c:"<b>11.Fxb5+</b> : échec."},
   {m:'Nbd7',c:"<b>11...Cbd7</b> : le cavalier s'interpose. Il est cloué contre le roi par le fou b5.",arrows:['b5e8:r'],marks:['d7:r']},
   {m:'O-O-O!',c:"<b>12.0-0-0 !</b> Le grand roque met le roi à l'abri <b>et</b> amène la tour sur la colonne d, directement face au cavalier cloué.",arrows:['d1d7:r'],
    rule:{t:"Tout le système ensemble",x:"Développement complet + roi adverse au centre + colonne ouverte + clouage : quand tous les éléments sont réunis, le sacrifice devient possible."}},
   {m:'Rd8',c:"<b>12...Td8</b> : les Noirs défendent d7 une fois de plus."},
   {m:'Rxd7!',c:"<b>13.Txd7 !</b> La tour se sacrifie pour éliminer un défenseur."},
   {m:'Rxd7',c:"<b>13...Txd7</b>."},
   {m:'Rd1',c:"<b>14.Td1</b> : la dernière pièce blanche entre en jeu, sur la colonne d. Morphy a maintenant <b>toutes</b> ses pièces actives.",arrows:['d1d7:r']},
   {m:'Qe6',c:"<b>14...De6</b> : la dame libère le fou f8 et défend d7."},
   {m:'Bxd7+',c:"<b>15.Fxd7+</b>."},
   {m:'Nxd7',c:"<b>15...Cxd7</b>."},
   {m:'Qb8+!!',c:"<b>16.Db8+ !!</b> Sacrifice de dame : le cavalier d7 est obligé de la prendre et de quitter la colonne d.",arrows:['b8e8:r']},
   {m:'Nxb8',c:"<b>16...Cxb8</b>."},
   {m:'Rd8#',c:"<b>17.Td8#</b> Mat, sur la colonne ouverte, protégé par le fou g5. Les Noirs ont encore leur dame, un fou et une tour dans leur camp : ils n'ont jamais eu le temps de s'en servir.",marks:['e8:r','h8:y','f8:y','e6:y']}],
  outro:"La partie de l'Opéra réunit tout le livre : développement rapide, refus de la gourmandise, clouages, colonne ouverte, et un roi adverse resté au centre. Quand toutes tes pièces jouent et pas celles de l'adversaire, les sacrifices marchent."}
 ]},

11:{
 intro:"Certains motifs de mat reviennent sans cesse. Il faut les reconnaître en un coup d'œil, pour les donner… et pour les éviter. Voici deux mats à connaître par cœur.",
 parts:[
 /* ---------- 11.1 ---------- */
 {id:'c11p1',title:'Le mat étouffé',goal:'Retenir le motif du mat étouffé : cavalier + dame contre un roi dans le coin.',
  fen:'3r3k/pp4pp/8/6N1/2Q5/8/PP3PPP/6K1 w - - 0 1',orient:'w',side:'w',
  intro:"Le roi noir est dans le coin, entouré de ses pions g7 et h7. La dame blanche vise g8 par la diagonale c4–g8, et le cavalier g5 est tout près. C'est la position type du <b>mat étouffé</b>, décrit par Philidor en 1749.",
  arrows:['c4g8:y'],marks:['h8:y'],
  line:[
   {m:'Nf7+',c:"<b>1.Cf7+</b> : échec du cavalier. Le roi n'a qu'une case.",mate:4},
   {m:'Kg8',c:"<b>1...Rg8</b>."},
   {m:'Nh6+',c:"<b>2.Ch6+ !</b> <b>Échec double</b> : le cavalier donne échec, et il démasque la dame c4, qui donne échec elle aussi.",arrows:['h6g8:r','c4g8:r']},
   {v:"2...Rf8 — l'autre case",c:"Le roi peut aussi aller en f8.",
    line:[
     {m:'Kf8',c:"<b>2...Rf8</b>."},
     {m:'Qf7#',c:"<b>3.Df7#</b> Mat : la dame, protégée par le cavalier h6, contrôle toutes les cases."}],
    back:"Retour : le roi rentre dans le coin."},
   {m:'Kh8',c:"<b>2...Rh8</b>."},
   {m:'Qg8+!!',c:"<b>3.Dg8+ !!</b> Le sacrifice de dame ! Le roi ne peut pas la prendre (le cavalier h6 la protège) : la tour est obligée de la capturer.",
    rule:{t:"Le mat étouffé",x:"Un roi entouré de ses propres pièces peut être maté par un cavalier seul. Le sacrifice de dame en g8 oblige une pièce adverse à boucher la dernière case du roi."}},
   {m:'Rxg8',c:"<b>3...Txg8</b> : la tour bouche la dernière case libre de son roi."},
   {m:'Nf7#',c:"<b>4.Cf7#</b> Mat étouffé ! Le roi est emmuré par sa tour et ses pions. Seul le cavalier, qui saute par-dessus les pièces, peut l'atteindre.",marks:['h8:r','g8:y','g7:y','h7:y']}],
  outro:"Roi dans le coin + cavalier près de f7 + dame sur la diagonale de g8 : pense au mat étouffé. Et de ton côté, méfie-toi d'un roi trop enfermé par ses propres pièces."},

 /* ---------- 11.2 ---------- */
 {id:'c11p2',title:'Le mat de l’escalier',goal:'Savoir mater avec deux tours, en les faisant avancer à tour de rôle.',
  fen:'8/8/8/6k1/R7/1R6/8/4K3 w - - 0 1',orient:'w',side:'w',
  intro:"Deux tours contre un roi seul. La méthode s'appelle l'<b>escalier</b> : une tour coupe le roi sur une rangée, l'autre donne échec sur la rangée suivante. Puis elles échangent leurs rôles, et le roi recule marche après marche.<br><br>Ici, la tour a4 empêche déjà le roi de descendre sur la 4e rangée.",
  arrows:['a4h4:b'],
  line:[
   {m:'Rb5+',c:"<b>1.Tb5+</b> : la tour b donne échec sur la 5e rangée. Le roi doit monter sur la 6e.",arrows:['b5h5:r','a4h4:b'],mate:4,
    rule:{t:"L'escalier",x:"Avec deux tours : l'une coupe le roi sur une rangée, l'autre donne échec sur la rangée suivante. On alterne, et le roi est repoussé jusqu'au bord, où vient le mat."}},
   {m:'Kf6',c:"<b>1...Rf6</b>."},
   {m:'Ra6+',c:"<b>2.Ta6+</b> : l'autre tour monte d'une marche et donne échec sur la 6e rangée.",arrows:['a6h6:r','b5h5:b']},
   {m:'Ke7',c:"<b>2...Re7</b>."},
   {m:'Rb7+',c:"<b>3.Tb7+</b> : encore une marche.",arrows:['b7h7:r','a6h6:b']},
   {m:'Kd8',c:"<b>3...Rd8</b> : le roi est sur la dernière rangée."},
   {m:'Ra8#',c:"<b>4.Ta8#</b> Mat : la tour a8 contrôle la 8e rangée, la tour b7 la 7e.",arrows:['a8h8:r','b7h7:b']},
   {c:"<b>Attention.</b> Si le roi adverse s'approche d'une de tes tours, éloigne-la à l'autre bout de sa rangée avant de continuer l'escalier. Une tour prise, et ce n'est plus un mat facile."}],
  outro:"Le mat de l'escalier se joue sans réfléchir une fois qu'on connaît la méthode : une tour coupe, l'autre donne échec, et on alterne. Garde tes tours loin du roi adverse."}
 ]}
});
