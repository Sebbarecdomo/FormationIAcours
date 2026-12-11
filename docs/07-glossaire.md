# 07 — Glossaire

| Terme                         | En clair                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| **3NF (3ᵉ forme normale)**    | Tables bien découpées, sans information recopiée en double.                                            |
| **Accuracy**                  | Pourcentage de bonnes réponses. Trompeur si une classe est rare.                                       |
| **AIPD**                      | Analyse d'impact sur la protection des données : étude obligatoire pour certains traitements à risque. |
| **Alembic**                   | Outil qui garde l'historique des changements de structure de la base (comme Git pour les tables).      |
| **API**                       | Une « porte d'entrée » qui permet à un autre programme d'utiliser ton modèle.                          |
| **Baseline**                  | Modèle très simple servant de point de comparaison.                                                    |
| **Biais**                     | Distorsion dans les données ou le modèle qui donne des résultats injustes ou faux pour certains cas.   |
| **Bronze / Silver / Gold**    | Les 3 étages de données : brut → nettoyé → prêt pour le modèle.                                        |
| **Checksum**                  | Empreinte d'une donnée : si la donnée change, l'empreinte change.                                      |
| **Cible (target)**            | Ce que le modèle doit prédire.                                                                         |
| **Classification**            | Prédire une catégorie (panne / pas panne).                                                             |
| **Clipping (bornage)**        | Ramener une valeur extrême dans une plage autorisée (ex. percentiles 1 % et 99 %).                     |
| **Concept drift**             | La règle entre entrées et résultat change avec le temps.                                               |
| **Data drift**                | Les données d'entrée changent avec le temps.                                                           |
| **Data leakage**              | Le modèle « triche » avec une info qu'il n'aura pas en vrai (souvent une info du futur).               |
| **Docker**                    | Lance des logiciels (ex. PostgreSQL) dans des « boîtes » isolées et identiques partout.                |
| **DPO**                       | Délégué à la protection des données : le référent RGPD de l'entreprise.                                |
| **DVC**                       | Versionne les fichiers de données, comme Git le fait pour le code.                                     |
| **Encodage**                  | Transformer du texte (« HIGH ») en nombres compréhensibles par un modèle.                              |
| **ETL**                       | Extract, Transform, Load : extraire, transformer, charger les données.                                 |
| **Faux négatif (FN)**         | Le modèle n'a rien dit, mais il y a eu une panne.                                                      |
| **Faux positif (FP)**         | Le modèle a alerté, mais il n'y a pas eu de panne.                                                     |
| **Feature**                   | Variable donnée au modèle pour décider.                                                                |
| **Feature engineering**       | Créer de nouvelles variables utiles (moyenne glissante, écart à la normale…).                          |
| **Feature store**             | Table finale qui rassemble toutes les features prêtes pour le modèle (le Gold).                        |
| **Forward fill**              | Combler un trou en recopiant la dernière valeur connue.                                                |
| **IA Act**                    | Loi européenne qui classe les IA en 4 niveaux de risque.                                               |
| **Idempotent**                | Relancer l'opération 2 fois donne le même résultat (pas de doublons).                                  |
| **Interpolation linéaire**    | Deviner une valeur manquante en traçant une droite entre la valeur d'avant et celle d'après.           |
| **KPI**                       | Indicateur chiffré de réussite.                                                                        |
| **Lineage**                   | Traçabilité : savoir d'où vient chaque donnée et ce qu'elle a subi.                                    |
| **Matrice de confusion**      | Tableau 2×2 : TP, FP, FN, TN.                                                                          |
| **MLflow**                    | Enregistre chaque essai de modèle : paramètres, scores, fichiers.                                      |
| **Moyenne glissante**         | Moyenne sur une fenêtre qui avance (ex. les 6 dernières heures).                                       |
| **Notebook (Jupyter)**        | Document qui mélange code, résultats et texte explicatif.                                              |
| **ORM**                       | Outil pour manipuler une base de données avec des classes Python au lieu de SQL.                       |
| **Outlier**                   | Valeur aberrante, très éloignée des autres.                                                            |
| **Overfitting**               | Le modèle apprend par cœur et généralise mal.                                                          |
| **PCA**                       | Technique qui résume beaucoup de variables en quelques-unes.                                           |
| **Precision**                 | Quand le modèle alerte, à quelle fréquence a-t-il raison ?                                             |
| **Profiling**                 | Rapport automatique sur un dataset : types, trous, distributions.                                      |
| **Pseudonymisation**          | Remplacer une identité par un code (réversible : reste une donnée personnelle).                        |
| **Quarantaine**               | Table où l'on range les lignes corrompues pour les examiner, au lieu de les jeter.                     |
| **Recall**                    | Parmi les vraies pannes, combien le modèle en a-t-il trouvées ?                                        |
| **Responsable du traitement** | L'organisation qui décide pourquoi et comment on traite des données personnelles.                      |
| **RGPD**                      | Loi européenne sur la protection des données personnelles.                                             |
| **Runbook**                   | Procédure pas à pas pour faire une opération (ex. charger les données).                                |
| **Schéma (PostgreSQL)**       | Un « dossier » dans la base pour ranger les tables (ici `bronze`).                                     |
| **Scree plot**                | Graphique de la PCA qui montre combien de variance chaque composante explique.                         |
| **Sel (salt)**                | Texte secret ajouté avant un hachage pour empêcher de retrouver la valeur d'origine par essais.        |
| **Seuil**                     | Probabilité à partir de laquelle le modèle déclenche une alerte.                                       |
| **SMOTE**                     | Crée des exemples artificiels de la classe rare pour équilibrer. À n'appliquer **que** sur le train.   |
| **Split train / test**        | Couper les données : une partie pour apprendre, une partie pour vérifier.                              |
| **SQLAlchemy**                | Bibliothèque Python pour travailler avec une base de données (un ORM).                                 |
| **StandardScaler**            | Met les variables à la même échelle (moyenne 0, écart-type 1). À apprendre sur le train seulement.     |
| **TimeSeriesSplit**           | Découpage train / test qui respecte l'ordre du temps.                                                  |
| **uv**                        | Outil qui installe Python et les bibliothèques du projet.                                              |
| **Valeur manquante**          | Case vide (`NaN` dans pandas).                                                                         |
| **Validation croisée**        | Tester plusieurs fois sur des morceaux différents pour un score plus fiable.                           |
