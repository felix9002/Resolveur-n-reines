# Résolveur du problème des n reines — JavaScript / HTML / CSS

## Utilisation
Aucune installation n'est nécessaire.
1. Décompresser l'archive.
2. Ouvrir le dossier dans VS Code.
3. Ouvrir `index.html` dans un navigateur (double-clic) ou avec Live Server.
4. Saisir n et cliquer sur « Résoudre ».

## Démarche logique
`Q(i,j)` signifie qu'une reine occupe la case de ligne i et colonne j.
- Au moins une reine par ligne : clause contenant toutes les variables de cette ligne.
- Au plus une reine par ligne, colonne et diagonale : pour chaque paire A, B concernée, clause `¬A ∨ ¬B`.
- Exactement n reines : exactement une reine sur chacune des n lignes implique exactement n reines au total.
- Les diagonales sont identifiées par les valeurs constantes `i-j` et `i+j`.

La formule est directement en CNF. Le solveur DPLL effectue la propagation unitaire puis des branchements pour chercher un modèle satisfaisant.

## Tests attendus
n=1 : solution ; n=2 et n=3 : aucune solution ; n=4 et n=8 : solution.
Le programme cherche une solution, il n'énumère pas toutes les solutions.
Le solveur DPLL intégré est pédagogique ; pour de très grandes tailles, un solveur SAT optimisé sera préférable.
