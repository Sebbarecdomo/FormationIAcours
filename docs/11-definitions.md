# 11 — Définitions des termes

> **En clair :** tous les mots techniques de la formation, expliqués simplement, avec un exemple tiré du projet InduSense.

!!! tip "Comment chercher un mot"
    - Utilise la **loupe** en haut du site, ou **Ctrl + F** dans cette page.
    - Les termes sont rangés **par thème**, puis par ordre alphabétique :
      [Données](#1-donnees-et-qualite) ·
      [Pipeline et base](#2-pipeline-et-base-de-donnees) ·
      [Modèles](#3-modeles) ·
      [Évaluation](#4-evaluation-dun-modele) ·
      [Production](#5-production-et-suivi-mlops) ·
      [RGPD et sécurité](#6-rgpd-et-securite) ·
      [IA Act et éthique](#7-ia-act-et-ethique) ·
      [Outils](#8-outils)

## 1. Données et qualité

| Terme                                         | En clair                                                                                                                       | Exemple                                                               |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| **Boxplot (boîte à moustaches)**              | Graphique qui montre où se trouve la moitié centrale des valeurs ; les points isolés au-delà des « moustaches » sont suspects. | Repérer des températures anormalement hautes.                         |
| **Cible (target)**                            | Ce que le modèle doit prédire.                                                                                                 | « Panne dans les 24 h : oui ou non ? »                                |
| **Clipping (bornage)**                        | Ramener une valeur extrême dans une plage autorisée.                                                                           | Toute valeur au-dessus du 99ᵉ percentile est ramenée à ce percentile. |
| **Contrôle de format**                        | Vérifier qu'une valeur **s'écrit** comme le type attendu, sans juger son sens.                                                 | « 4O » (avec la lettre O) n'est pas un nombre.                        |
| **Contrôle de sens (contrôle sémantique)**    | Vérifier qu'une valeur est **plausible** dans la réalité.                                                                      | −400 °C est un nombre, mais une température impossible.               |
| **Corrélation**                               | Nombre entre −1 et +1 qui mesure si deux variables bougent ensemble. Ne prouve **pas** une cause.                              | Température et pression montent ensemble : corrélation positive.      |
| **Data dictionary (dictionnaire de données)** | Tableau qui décrit chaque colonne : nom, type, unité, sens, source.                                                            | `temperature_c` · décimal · °C · température moteur · `telemetry.csv` |
| **Datasheet (fiche de données)**              | « Carte d'identité » d'un dataset : origine, collecte, contenu, limites, biais connus.                                         | Qui a collecté les incidents, depuis quand, avec quelles règles.      |
| **Distribution**                              | La façon dont les valeurs d'une variable se répartissent.                                                                      | La moitié des températures se trouvent entre 44 et 52 °C.             |
| **Doublon**                                   | Ligne présente plusieurs fois.                                                                                                 | 1 346 lignes en trop dans la télémétrie : même machine, même heure.   |
| **Échantillon représentatif**                 | Données qui reflètent toute la variété des situations réelles.                                                                 | Les 15 machines, sur une année entière, de jour comme de nuit.        |
| **Encodage**                                  | Transformer du texte en nombres compréhensibles par un modèle.                                                                 | « HIGH » → 3.                                                         |
| **Feature (variable explicative)**            | Information donnée au modèle pour décider.                                                                                     | Température moyenne des 24 dernières heures.                          |
| **Forward fill**                              | Combler un trou en recopiant la dernière valeur connue.                                                                        | Température manquante à 14 h = celle de 13 h.                         |
| **Granularité**                               | Le niveau de détail d'une ligne.                                                                                               | Télémétrie : une ligne par machine et par heure.                      |
| **Histogramme**                               | Graphique qui montre la distribution d'une variable en barres.                                                                 | Combien de mesures entre 46 et 48 °C, entre 48 et 50 °C…              |
| **Imputation**                                | Remplacer une valeur manquante par une valeur estimée.                                                                         | Mettre la médiane du train à la place d'une température vide.         |
| **Interpolation linéaire**                    | Estimer une valeur manquante en traçant une droite entre la valeur d'avant et celle d'après.                                   | 46 °C à 13 h, 50 °C à 15 h → 48 °C à 14 h.                            |
| **IQR (écart interquartile)**                 | Q3 − Q1 : largeur de la moitié centrale des valeurs. Aberrant si < Q1 − 1,5 × IQR ou > Q3 + 1,5 × IQR.                         | Températures : Q1 = 44,2 et Q3 = 52,1 → bornes 32,5 et 63,8 °C.       |
| **Matrice de corrélation**                    | Tableau des corrélations de toutes les paires de variables.                                                                    | Repérer deux colonnes qui disent la même chose.                       |
| **One-hot**                                   | Encodage qui crée une colonne 0/1 par catégorie, sans inventer d'ordre.                                                        | est_presse, est_tour, est_fraiseuse.                                  |
| **Outlier (valeur aberrante)**                | Valeur très éloignée des autres : erreur ou évènement rare.                                                                    | Une pression 10 fois plus haute que d'habitude.                       |
| **Profiling**                                 | Rapport automatique sur un dataset : types, trous, distributions.                                                              | Voir d'un coup les 894 températures manquantes.                       |
| **Proxy (variable proxy)**                    | Colonne qui révèle indirectement une autre information, souvent sensible.                                                      | Le prénom peut révéler le sexe.                                       |
| **Quartile (Q1, Q3)**                         | Q1 : 25 % des valeurs sont en dessous ; Q3 : 75 % sont en dessous.                                                             | Températures : Q1 = 44,2 °C, Q3 = 52,1 °C.                            |
| **Valeur manquante**                          | Case vide (`NaN` dans Pandas).                                                                                                 | 995 pressions manquantes dans la télémétrie.                          |

## 2. Pipeline et base de données

| Terme                      | En clair                                                                                                                        | Exemple                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **3NF (3ᵉ forme normale)** | Tables bien découpées, sans information recopiée en double.                                                                     | Le nom d'une machine est stocké une seule fois.                    |
| **Alembic (migration)**    | Garde l'historique des changements de structure de la base, comme Git pour les tables.                                          | Ajouter une colonne avec une migration versionnée.                 |
| **Architecture médaillon** | Organisation des données en 3 étages : Bronze, Silver, Gold.                                                                    | Brut → nettoyé → prêt pour le modèle.                              |
| **batch_id**               | Identifiant du chargement qui a apporté une ligne.                                                                              | Retrouver toutes les lignes du fichier chargé mardi.               |
| **Bronze**                 | Étage brut : copie fidèle de la source, en texte, avec la trace de chaque ligne. Rien n'est corrigé.                            | `telemetry` tel quel + un type proposé par colonne.                |
| **Checksum (empreinte)**   | Code calculé à partir d'une donnée : si la donnée change, le code change. Ce n'est pas un chiffrement.                          | `row_checksum` en SHA-256.                                         |
| **Clé étrangère**          | Colonne qui renvoie vers une ligne d'une autre table.                                                                           | Chaque ligne Bronze pointe vers son chargement.                    |
| **Clé primaire**           | Ce qui identifie une ligne de façon unique dans une table.                                                                      | Le couple `batch_id` + `source_record_index`.                      |
| **completeness_ratio**     | Part des champs remplis dans une ligne.                                                                                         | 6 champs remplis sur 7 → 0,85714.                                  |
| **ETL**                    | Extract, Transform, Load : extraire, transformer, charger.                                                                      | Lire le CSV, contrôler, écrire dans PostgreSQL.                    |
| **Feature store**          | Table finale qui rassemble toutes les features prêtes pour le modèle.                                                           | La table Gold.                                                     |
| **Gold**                   | Étage final : données propres + features + cible, prêtes pour l'entraînement.                                                   | Une ligne = une machine à une heure, avec ses moyennes glissantes. |
| **Idempotent**             | Relancer l'opération 2 fois donne le même résultat qu'une fois.                                                                 | Relancer `make migrate` quand la base est à jour ne change rien.   |
| **ingestion_batch**        | Table qui décrit chaque chargement : début, fin, durée, statut, résumé par source.                                              | Lot du 11/12/2026 : 137 001 lignes, statut SUCCEEDED.              |
| **Lineage (traçabilité)**  | Savoir d'où vient chaque donnée et ce qu'elle a subi.                                                                           | Cette feature vient de telle colonne Bronze, du lot 42.            |
| **Lot (batch)**            | Un chargement : toutes les lignes entrées lors d'une même exécution, avec le même `batch_id`.                                   | Relancer le chargement crée un nouveau lot.                        |
| **Manifest**               | Fichier qui décrit un chargement : fichiers d'entrée, empreintes, compteurs, versions des règles.                               | `manifest_<batch_id>.json`                                         |
| **ORM**                    | Outil pour manipuler une base avec des classes Python au lieu d'écrire du SQL.                                                  | SQLAlchemy.                                                        |
| **Quarantaine**            | Table où l'on range les lignes corrompues pour les examiner, au lieu de les jeter.                                              | Une ligne illisible part en quarantaine.                           |
| **Runbook**                | Procédure pas à pas pour faire une opération.                                                                                   | « Charger les données en 5 étapes. »                               |
| **Savepoint**              | Point de reprise dans une transaction : on annule une seule écriture sans perdre les autres.                                    | Une ligne refusée n'annule pas tout le paquet de 1 000.            |
| **Schéma PostgreSQL**      | Un « dossier » dans la base pour ranger les tables.                                                                             | Le schéma `bronze`.                                                |
| **Silver**                 | Étage nettoyé : types corrigés, doublons traités, règles justifiées.                                                            | Températures converties en nombres, doublons fusionnés.            |
| **source_record_index**    | Numéro de la ligne dans la source, à partir de 1 (l'en-tête ne compte pas).                                                     | Retrouver la ligne 1 042 du CSV.                                   |
| **Transaction**            | Groupe d'écritures validé en entier (commit) ou annulé en entier (rollback).                                                    | Un paquet de 1 000 lignes = une transaction.                       |
| **Type orthogonal**        | Le type technique proposé pour une colonne : comment la valeur s'écrit (`int`, `float`, `bool`, `text`).                        | `temperature_c` : `float`.                                         |
| **Type sémantique**        | Le type métier proposé pour une colonne : ce qu'elle représente (IDENTIFIER, NUMBER, DATETIME, CATEGORIAL, FREE_TEXT, UNKNOWN). | `machine_id` : IDENTIFIER.                                         |
| **UUID**                   | Identifiant unique tiré au hasard, écrit sur 36 caractères.                                                                     | La valeur d'un `batch_id`.                                         |

## 3. Modèles

| Terme                                 | En clair                                                                                                                    | Exemple                                         |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **Apprentissage non supervisé**       | Le modèle cherche une structure sans réponse attendue.                                                                      | Regrouper les machines qui se ressemblent.      |
| **Apprentissage supervisé**           | Le modèle apprend à partir d'exemples dont on connaît la réponse.                                                           | Heures étiquetées « panne » ou « pas panne ».   |
| **Arbre de décision**                 | Modèle qui pose une suite de questions oui/non. Facile à expliquer.                                                         | « Température > 60 °C ? Si oui… »               |
| **Baseline**                          | Solution très simple servant de point de comparaison.                                                                       | « Alerter si la température dépasse 60 °C. »    |
| **class_weight**                      | Réglage qui donne plus de poids à la classe rare pendant l'apprentissage.                                                   | `class_weight="balanced"` pour les pannes.      |
| **Classification**                    | Prédire une catégorie.                                                                                                      | Panne / pas panne.                              |
| **Clustering**                        | Former des groupes d'éléments qui se ressemblent, sans étiquette.                                                           | 3 familles de machines.                         |
| **Feature engineering**               | Créer de nouvelles variables utiles à partir du brut.                                                                       | Moyenne glissante, tendance sur 12 h.           |
| **Forêt aléatoire (Random Forest)**   | Beaucoup d'arbres différents qui votent. Limite l'overfitting, moins lisible.                                               | 500 arbres.                                     |
| **Gradient Boosting**                 | Arbres construits les uns après les autres, chacun corrigeant les erreurs des précédents. Très performant sur des tableaux. | XGBoost, LightGBM.                              |
| **GridSearchCV**                      | Essaie automatiquement plusieurs réglages et garde le meilleur, par validation croisée.                                     | Tester profondeur 3, 5 et 10.                   |
| **Hyperparamètre**                    | Réglage choisi **par nous** avant l'entraînement.                                                                           | Profondeur maximale d'un arbre.                 |
| **Isolation Forest**                  | Modèle non supervisé qui repère les points « bizarres ».                                                                    | Détecter un comportement de machine inhabituel. |
| **K-means**                           | Méthode de clustering qui forme K groupes.                                                                                  | K = 3 groupes de machines.                      |
| **LLM (grand modèle de langage)**     | Programme qui écrit du texte ou du code à partir d'une consigne. À relire et à vérifier.                                    | Claude, ChatGPT.                                |
| **Modèle**                            | Programme qui a appris des règles à partir de données.                                                                      | Le prédicteur de pannes.                        |
| **Moyenne glissante**                 | Moyenne sur une fenêtre qui avance dans le temps.                                                                           | Moyenne des 6 dernières heures.                 |
| **Overfitting (surapprentissage)**    | Le modèle apprend par cœur : très bon en entraînement, mauvais sur du neuf.                                                 | 98 % au train, 60 % au test.                    |
| **Paramètre**                         | Valeur **apprise** par le modèle.                                                                                           | Les seuils de coupure d'un arbre.               |
| **PCA (ACP)**                         | Résume beaucoup de variables liées en quelques nouvelles. À apprendre sur le train.                                         | 20 mesures → 3 composantes.                     |
| **Pipeline scikit-learn**             | Enchaîne préparation et modèle pour éviter les fuites et les oublis.                                                        | StandardScaler puis régression logistique.      |
| **Régression**                        | Prédire un nombre.                                                                                                          | Heures restantes avant la panne.                |
| **Régression logistique**             | Modèle simple de classification qui donne une probabilité.                                                                  | Probabilité de panne = 0,32.                    |
| **Scree plot**                        | Graphique de la PCA : part d'information gardée par chaque composante.                                                      | Choisir combien de composantes garder.          |
| **SMOTE**                             | Crée des exemples artificiels de la classe rare. **Uniquement** sur le train.                                               | Fabriquer des « pannes » synthétiques.          |
| **StandardScaler**                    | Met les variables à la même échelle (moyenne 0, écart-type 1). À apprendre sur le train.                                    | Pression et température comparables.            |
| **Underfitting (sous-apprentissage)** | Modèle trop simple : mauvais partout, même en entraînement.                                                                 | 62 % au train, 60 % au test.                    |

## 4. Évaluation d'un modèle

| Terme                                     | En clair                                                                               | Exemple                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Accuracy**                              | Pourcentage de bonnes réponses. Trompeur si une classe est rare.                       | 99 % en répondant toujours « pas de panne ».         |
| **Data leakage (fuite de données)**       | Le modèle « triche » avec une info qu'il n'aura pas en vrai, souvent du futur.         | Utiliser le type de réparation faite après la panne. |
| **Explicabilité**                         | Capacité à comprendre pourquoi le modèle a pris une décision.                          | « Alerte surtout due à la température en hausse. »   |
| **F1-score**                              | Moyenne harmonique de precision et recall : chute si l'une des deux est faible.        | P = 90 %, R = 10 % → F1 ≈ 18 %.                      |
| **Faux négatif (FN)**                     | Le modèle n'a rien dit, mais il y a eu une panne.                                      | Panne ratée.                                         |
| **Faux positif (FP)**                     | Le modèle a alerté, mais il n'y a pas eu de panne.                                     | Fausse alerte.                                       |
| **Jeu d'entraînement (train)**            | Données qui servent à apprendre.                                                       | Juin 2025 à mars 2026.                               |
| **Jeu de test**                           | Données gardées de côté pour la note finale, utilisées **une seule fois**.             | Avril à juin 2026.                                   |
| **Jeu de validation**                     | Données qui servent à régler le modèle, sans toucher au test.                          | Choisir le seuil ou la profondeur.                   |
| **Matrice de confusion**                  | Tableau 2 × 2 : vrais positifs, faux positifs, faux négatifs, vrais négatifs.          | 8 TP, 2 FP, 8 FN, 900 TN.                            |
| **PR-AUC**                                | Aire sous la courbe precision-recall : bon résumé quand la classe est rare.            | 0,45 contre 0,20 pour la baseline.                   |
| **Precision**                             | Quand le modèle alerte, à quelle fréquence a-t-il raison ? TP / (TP + FP).             | 8 / 10 = 80 %.                                       |
| **Recall (rappel)**                       | Parmi les vraies pannes, combien le modèle en a-t-il trouvées ? TP / (TP + FN).        | 8 / 16 = 50 %.                                       |
| **ROC-AUC**                               | Aire sous la courbe ROC. Peut sembler bonne même si peu de pannes sont trouvées.       | 0,92 alors que le recall est faible.                 |
| **Seuil**                                 | Probabilité à partir de laquelle le modèle déclenche une alerte.                       | Alerter dès 30 % au lieu de 50 %.                    |
| **SHAP**                                  | Montre l'influence de chaque variable sur **une** prédiction.                          | +0,3 dû à la température.                            |
| **Split train / test**                    | Couper les données en une partie pour apprendre et une pour vérifier.                  | 80 % / 20 %, par date.                               |
| **TimeSeriesSplit**                       | Validation croisée qui respecte l'ordre du temps : on apprend toujours sur le passé.   | 5 découpages successifs.                             |
| **Validation croisée**                    | Entraîner et tester plusieurs fois sur des morceaux différents, puis faire la moyenne. | 5 essais, score moyen.                               |
| **Vrai positif / vrai négatif (TP / TN)** | Panne bien annoncée / calme bien annoncé.                                              | Le modèle a eu raison.                               |

## 5. Production et suivi (MLOps)

| Terme                           | En clair                                                                                                                   | Exemple                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **API**                         | « Porte d'entrée » qui permet à un autre programme d'utiliser le modèle.                                                   | L'atelier envoie des mesures, l'API renvoie un risque.           |
| **Concept drift**               | La **règle** entre les entrées et le résultat change avec le temps.                                                        | Une nouvelle pièce rend normale une pression autrefois anormale. |
| **Conteneur**                   | « Boîte » isolée dans laquelle Docker fait tourner un logiciel.                                                            | PostgreSQL tourne dans un conteneur.                             |
| **Data drift**                  | Les **données d'entrée** changent de distribution.                                                                         | Un nouveau capteur mesure 2 °C de plus en moyenne.               |
| **Déploiement**                 | Mettre le modèle en service pour qu'il soit vraiment utilisé.                                                              | Le modèle tourne chaque heure sur les nouvelles mesures.         |
| **Déploiement progressif**      | Activer le nouveau modèle sur une partie seulement, puis élargir.                                                          | 3 machines d'abord, puis les 15.                                 |
| **Docker**                      | Lance des logiciels dans des « boîtes » isolées et identiques partout.                                                     | PostgreSQL dans un conteneur.                                    |
| **Docker Compose**              | Fichier qui décrit plusieurs conteneurs à lancer ensemble, et la commande qui les lance.                                   | `docker compose up -d` démarre PostgreSQL et pgAdmin.            |
| **DVC**                         | Versionne les fichiers de données, comme Git le fait pour le code.                                                         | Revenir au dataset de mars.                                      |
| **Inférence**                   | Le moment où le modèle calcule une prédiction sur de nouvelles données.                                                    | Prédire le risque de 14 h.                                       |
| **Journal de bord**             | Notes qui expliquent chaque choix, chaque problème et chaque solution. Attendu à chaque grande étape du notebook d'examen. | « J'ai fusionné les doublons par la moyenne, car… »              |
| **KPI**                         | Indicateur chiffré de réussite.                                                                                            | Pannes évitées par mois.                                         |
| **MLflow**                      | Enregistre chaque essai : paramètres, scores, modèles ; gère les versions.                                                 | Retrouver le réglage du meilleur essai.                          |
| **Mode shadow**                 | Le nouveau modèle tourne en parallèle sur de vraies données, sans effet sur les décisions.                                 | Comparer v2 à v1 pendant 2 semaines.                             |
| **Monitoring (surveillance)**   | Suivre en continu les entrées, les sorties et la performance du modèle.                                                    | Alerte si le nombre d'alertes double.                            |
| **Réentraînement**              | Réapprendre le modèle avec des données récentes, puis le revalider.                                                        | Déclenché quand le recall passe sous 70 %.                       |
| **Rollback**                    | Revenir rapidement à la version précédente si la nouvelle pose problème.                                                   | Remettre la v1 en 5 minutes.                                     |
| **Temps d'inférence (latence)** | Temps que met le modèle à répondre.                                                                                        | 50 ms, à surveiller.                                             |
| **Versioning**                  | Numéroter et garder chaque version du code, des données et des modèles.                                                    | Modèle v1, v2, v3.                                               |

## 6. RGPD et sécurité

| Terme                                      | En clair                                                                                                                                                 | Exemple                                                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **7 principes (article 5)**                | Licéité/loyauté/transparence, finalité, minimisation, exactitude, conservation, intégrité/confidentialité, responsabilité.                               | La base de toute analyse RGPD.                                |
| **Accountability (responsabilité)**        | Respecter les règles **et** pouvoir le prouver.                                                                                                          | Registre, fiches de données, logs, historique Git.            |
| **AIPD**                                   | Analyse d'impact sur la protection des données, faite **avant** un traitement à risque élevé (article 35).                                               | Avant de surveiller des salariés.                             |
| **Anonymisation**                          | Rendre **impossible** de retrouver la personne, même en croisant. Le RGPD ne s'applique plus. Difficile à réussir.                                       | Statistiques agrégées par mois et par atelier.                |
| **Article 22**                             | Droit de ne pas subir une décision **entièrement automatique** qui a un effet important.                                                                 | Être écarté d'un emploi ou d'un crédit par une machine seule. |
| **Base légale**                            | Raison juridique qui autorise un traitement (article 6) : consentement, contrat, obligation légale, intérêts vitaux, mission publique, intérêt légitime. | Intérêt légitime pour la maintenance.                         |
| **Chiffrement**                            | Rendre une donnée illisible sans la clé. Réversible avec la clé.                                                                                         | Base chiffrée au repos, connexion en HTTPS.                   |
| **CNIL**                                   | L'autorité française qui contrôle le respect du RGPD.                                                                                                    | Peut contrôler et sanctionner.                                |
| **Consentement**                           | Accord libre, éclairé et spécifique d'une personne. Rarement « libre » au travail.                                                                       | Case à cocher non pré-cochée.                                 |
| **Data poisoning (empoisonnement)**        | Attaque qui glisse de fausses données dans l'entraînement.                                                                                               | Fausses mesures injectées pour cacher des pannes.             |
| **Donnée personnelle**                     | Toute information qui identifie une personne, directement ou indirectement.                                                                              | Nom, badge, ou machine + heure + planning.                    |
| **Données sensibles (article 9)**          | Santé, biométrie, origine, opinions politiques ou syndicales, religion, orientation sexuelle… Interdites par principe.                                   | Un appel au SAMU contient des données de santé.               |
| **DPO**                                    | Délégué à la protection des données : le référent RGPD de l'organisation.                                                                                | À consulter en cas de doute.                                  |
| **Exactitude**                             | Les données sur les personnes doivent être justes et corrigées si besoin.                                                                                | Corriger un incident attribué à la mauvaise équipe.           |
| **Finalité (limitation des)**              | On n'utilise les données que pour le but annoncé.                                                                                                        | Prévoir les pannes, pas noter les techniciens.                |
| **Hachage**                                | Transformation à sens unique d'une donnée en code. Même entrée → même code.                                                                              | SHA-256 du badge.                                             |
| **Identification indirecte (recoupement)** | Retrouver une personne en croisant des données sans nom.                                                                                                 | MACH-03 mardi 14 h + planning = Paul.                         |
| **Intégrité et confidentialité**           | Protéger les données contre l'accès, la fuite ou la modification.                                                                                        | Pas de nom dans les logs.                                     |
| **Journalisation des accès**               | Enregistrer qui a consulté ou modifié quoi, et quand.                                                                                                    | Détecter un accès anormal.                                    |
| **Limitation de la conservation**          | Garder les données une durée limitée, justifiée, puis supprimer ou anonymiser.                                                                           | Purge des noms après 1 an.                                    |
| **Minimisation**                           | Ne collecter que les données nécessaires au but.                                                                                                         | Retirer nom et badge du jeu Gold.                             |
| **Moindre privilège**                      | Chacun n'a que les accès dont il a besoin.                                                                                                               | Le data scientist lit Gold, pas les noms en Bronze.           |
| **Personne concernée**                     | La personne dont on traite les données.                                                                                                                  | L'opérateur.                                                  |
| **Privacy by design / by default**         | Protéger les données **dès la conception**, avec le réglage le plus protecteur **par défaut**.                                                           | Ne jamais faire descendre le badge vers Gold.                 |
| **Pseudonymisation**                       | Remplacer l'identité par un code ; on peut encore relier les lignes. Reste une donnée personnelle.                                                       | SHA256(badge + sel).                                          |
| **Responsable du traitement**              | L'organisation qui décide pourquoi et comment on traite des données.                                                                                     | L'entreprise InduSense.                                       |
| **RGPD**                                   | Règlement européen sur la protection des données personnelles.                                                                                           | En vigueur depuis 2018.                                       |
| **Secrets (gestion des)**                  | Mots de passe et clés gardés hors du code.                                                                                                               | Fichier `.env` ignoré par Git, ou coffre à secrets.           |
| **Sel (salt)**                             | Texte secret ajouté avant un hachage pour empêcher de retrouver la valeur par essais.                                                                    | SHA256(badge + sel).                                          |
| **Sous-traitant**                          | Organisation qui traite des données **pour le compte** du responsable.                                                                                   | L'hébergeur cloud.                                            |
| **Variable d'environnement**               | Réglage donné à un programme au moment où il démarre, sans l'écrire dans le code.                                                                        | `DATABASE_URL`, lue dans le fichier `.env`.                   |

## 7. IA Act et éthique

| Terme                              | En clair                                                                                                              | Exemple                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Annexe III**                     | Liste des domaines à **haut risque** : emploi, aides publiques, crédit, urgences, éducation, police, justice…         | Tri de CV, score de crédit, tri des appels au SAMU. |
| **Article 5**                      | Liste des pratiques **interdites**.                                                                                   | Notation sociale, émotions au travail.              |
| **Article 50**                     | Obligations de **transparence**.                                                                                      | « Vous parlez à une IA », « image générée ».        |
| **Biais**                          | Distorsion dans les données ou le modèle qui donne des résultats faux ou injustes pour certains cas.                  | L'équipe de nuit déclare moins d'incidents.         |
| **Biais d'automatisation**         | Tendance de l'humain à suivre la machine sans vraiment vérifier.                                                      | L'analyste valide tous les refus proposés.          |
| **Contrôle humain**                | Un humain comprend, vérifie et peut changer la décision de l'IA. Obligatoire au haut risque.                          | L'agent peut s'écarter de la recommandation.        |
| **Deepfake**                       | Image, son ou vidéo truqué par IA qui imite une vraie personne. Doit être signalé.                                    | Fausse vidéo d'un dirigeant.                        |
| **Déployeur**                      | Organisation qui **utilise** un système d'IA sous sa responsabilité.                                                  | Le logisticien qui achète l'outil de tri de CV.     |
| **Équité**                         | Le modèle ne désavantage pas un groupe sans raison valable.                                                           | Même taux d'erreur pour tous les groupes.           |
| **Fournisseur**                    | Organisation qui **développe** et met sur le marché un système d'IA.                                                  | L'éditeur de l'outil de tri de CV.                  |
| **Haut risque**                    | IA autorisée mais encadrée : contrôle humain, documentation, données de qualité, logs. Aussi appelé « risque élevé ». | Score de crédit.                                    |
| **IA Act**                         | Règlement européen qui classe les usages de l'IA en 4 niveaux de risque.                                              | Interdit, haut risque, transparence, minimal.       |
| **Interdit (risque inacceptable)** | Pratique défendue en Europe. Amende jusqu'à 35 M€ ou 7 % du chiffre d'affaires mondial.                               | Notation sociale.                                   |
| **Minimal**                        | Pas d'obligation propre à l'IA ; les autres lois s'appliquent.                                                        | Filtre anti-spam.                                   |
| **Notation sociale**               | Noter des personnes sur leur comportement et les pénaliser dans un domaine sans rapport. Interdit.                    | Perdre sa place en crèche à cause d'amendes.        |
| **Police prédictive sur profil**   | Prédire qu'une personne va commettre une infraction d'après son seul profil. Interdit.                                | Classer des habitants comme futurs délinquants.     |
| **Reconnaissance des émotions**    | Déduire des émotions du visage ou de la voix. Interdite au travail et à l'école, sauf raison médicale ou de sécurité. | Mesurer l'enthousiasme en réunion.                  |
| **Transparence (risque limité)**   | Obligation de prévenir les gens.                                                                                      | Chatbot qui dit être une IA.                        |

## 8. Outils

| Terme                    | En clair                                                                           | Exemple                                       |
| ------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| **DataFrame**            | Tableau de données en Python (lignes et colonnes nommées).                         | `df = pd.read_csv("telemetry.csv")`           |
| **df.describe()**        | Statistiques de chaque colonne : nombre, moyenne, écart-type, min, quartiles, max. | Repérer un minimum impossible, comme −400 °C. |
| **df.isna().sum()**      | Compte les valeurs manquantes par colonne.                                         | `temperature_c` : 894.                        |
| **Git / GitHub**         | Git garde l'historique du code ; GitHub l'héberge en ligne.                        | Revenir à une version d'hier.                 |
| **Makefile**             | Fichier qui donne des noms courts (des « cibles ») à des commandes longues.        | `make migrate`                                |
| **Matplotlib / Seaborn** | Bibliothèques Python pour dessiner des graphiques.                                 | Histogramme, boxplot, heatmap.                |
| **Notebook (Jupyter)**   | Document qui mélange code, résultats et texte. Le livrable de l'examen.            | `01_bronze.ipynb`                             |
| **Pandas**               | Bibliothèque Python pour manipuler des tableaux de données.                        | Lire, filtrer, regrouper.                     |
| **pgAdmin**              | Page web pour regarder le contenu d'une base PostgreSQL et y lancer des requêtes.  | Compter les lignes d'un lot.                  |
| **PostgreSQL**           | Base de données relationnelle.                                                     | Le schéma `bronze`.                           |
| **scikit-learn**         | Bibliothèque Python de machine learning classique.                                 | Modèles, métriques, découpages.               |
| **SQLAlchemy**           | Bibliothèque Python pour travailler avec une base de données (un ORM).             | Les modèles de `bronze/models.py`.            |
| **uv**                   | Outil qui installe Python et les bibliothèques du projet.                          | `uv sync`                                     |

!!! info "Liens automatiques"
    Dans toutes les fiches, la **première apparition** de chaque terme de cette page est soulignée en pointillé :
    clique dessus pour venir ici, ou laisse la souris dessus pour lire la définition.
    Pour ajouter un terme, il suffit d'ajouter une ligne à un tableau de cette page.
