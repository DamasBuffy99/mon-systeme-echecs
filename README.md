# Mon Système : apprendre les échecs

Site d'apprentissage des échecs en français, du débutant au niveau maître : cours commentés coup par coup, exercices, 2 919 problèmes, parties contre l'ordinateur avec un coach et analyse de ses propres parties. Une seule page HTML, sans serveur ; la progression reste dans le navigateur.

## Modifier le site

```bash
cd outils && npm ci --ignore-scripts && cd ..
node src/build.js      # écrit public/index.html, contrôle la légalité des coups
node outils/audit.js   # contrôle la qualité des coups avec Stockfish
```

- `src/` : cours, exercices, interface
- `outils/` : contrôle par Stockfish, extraction des problèmes
- `public/` : page construite, servie en ligne

## Sources et licence

- Moteur : [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) (c) Chess.com, LLC, d'après [Stockfish](https://github.com/official-stockfish/Stockfish), licence GPLv3. Intégré sans modification, hormis l'échappement nécessaire à son inclusion dans la page.
- Problèmes : [base Lichess](https://database.lichess.org/#puzzles), domaine public (CC0).
- Idées des cours : *My System* d'Aron Nimzowitsch, *Maître contre Amateur* d'Euwe et Meiden. Textes originaux.

L'ensemble est distribué sous licence [GNU GPL v3](LICENSE).
