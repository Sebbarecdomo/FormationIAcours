# 08 — Le pipeline complet : du brut au Gold Dataset

> **En clair :** la fiche [07 — Architecture médaillon](07-architecture-medaillon.md) détaille l'étage **Bronze**. Celle-ci suit la donnée **jusqu'au bout** :
> nettoyage (Silver), préparation pour le modèle (Gold), puis « mise sous scellés » avec Git + DVC.
> Le but final : un modèle de **classification** qui prévient **n heures avant** un arrêt machine non planifié.
>
> Source : guide d'ingestion du formateur (non publié ici).

## 1. Vue d'ensemble

```mermaid
flowchart LR
  S[Sources<br/>CSV, SQL] -->|ingestion| B[Bronze<br/>brut, immuable]
  B -->|nettoyage + RGPD| SI[Silver<br/>typé, propre]
  SI -->|features + cible| G[Gold<br/>prêt pour le ML]
  G -->|snapshot .parquet| D[DVC]
  D -.->|pointeur .dvc| GIT[Git]
```

| Étage            | Entrée         | Tables PostgreSQL    | Règles clés                                                             | Versionné avec                  |
| ---------------- | -------------- | -------------------- | ----------------------------------------------------------------------- | ------------------------------- |
| **Bronze**       | Fichiers bruts | `bronze.*`           | Rien ne change, tout est tracé (UTC)                                    | Journal des chargements en base |
| **Silver**       | Bronze validé  | `silver.*`           | Types stricts, anonymisation (RGPD), imputation limitée                 | Migrations (Alembic) + Git      |
| **Gold**         | Silver enrichi | `gold.ml_*_features` | **Pas de fuite du futur**, normalisation apprise sur le train seulement | Snapshots Parquet + DVC         |
| **Entraînement** | Snapshot Gold  | Modèle               | Optimiser recall et F1 sur les arrêts imprévus                          | Git + `.dvc` + MLflow           |

## 2. Bronze : ce que le guide ajoute

Le guide propose 4 colonnes techniques un peu différentes de celles de ton code. **Les deux sont valables**,
l'important est de pouvoir expliquer ton choix.

| Besoin                    | Guide du cours                                                                                     | Ton code (`bronze/models.py`)                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Quel chargement ?         | `_batch_id`                                                                                        | `batch_id`                                                                                                                             |
| Empreinte de la ligne     | `_row_checksum` (SHA-256)                                                                          | `row_checksum` (SHA-256)                                                                                                               |
| Quand chargé ?            | `_ingested_at` (dans chaque ligne)                                                                 | dans `ingestion_batch.datetime`                                                                                                        |
| Quel fichier ?            | `_source_file` (dans chaque ligne)                                                                 | dans `ingestion_batch.sources_summary`                                                                                                 |
| Quelle ligne du fichier ? | —                                                                                                  | `source_record_index`                                                                                                                  |
| Ligne complète ?          | —                                                                                                  | `completeness_ratio`                                                                                                                   |
| Journal des chargements   | `ingestion_batches_log` : lignes **lues / insérées / rejetées**, statut SUCCESS / PARTIAL / FAILED | `ingestion_batch` : début, fin, durée, statut SUCCEEDED / PARTIAL / FAILED, et un résumé par source (lignes lues, insérées, en erreur) |

> 💡 Cette idée du guide est reprise dans ton code : à chaque chargement, il compte les lignes **lues**, **insérées**
> et **en erreur**. Si lues ≠ insérées + erreurs, le chargement n'est pas déclaré réussi.

**Mot à connaître : idempotent.** Une opération est idempotente si la relancer 2 fois donne le même résultat qu'une seule fois.
Ton chargement Bronze ne l'est **pas**, et c'est voulu : chaque exécution crée un **nouveau lot**, donc les mêmes lignes
entrent une 2ᵉ fois, avec un autre `batch_id`. Comme leur `row_checksum` est identique, l'étage Silver peut les reconnaître
et n'en garder qu'une.

> Le détail du chargement, commande par commande : fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md), partie 3.7.

**Graphiques attendus en Bronze :**

| Graphique                               | Ce qu'il montre                  |
| --------------------------------------- | -------------------------------- |
| Barres empilées « insérées / rejetées » | La qualité de chaque chargement  |
| Lignes complètes / incomplètes          | La part de lignes avec des trous |

## 3. Silver : nettoyer, typer, protéger

```mermaid
flowchart LR
  A[Bronze] --> B{Schéma OK ?<br/>Doublon ?}
  B -->|non conforme| Q[Quarantaine<br/>silver.rejected_records]
  B -->|conforme| C[Anonymisation RGPD]
  C --> D[Typage strict<br/>dates, nombres]
  D --> E[Outliers + imputation]
  E --> F[(Tables Silver)]
```

**Quarantaine :** les lignes corrompues ne sont **pas jetées**, elles vont dans une table à part pour être examinées.

**3NF (3ᵉ forme normale) :** des tables bien découpées, sans information répétée. Ex. : le modèle de la machine
est stocké une fois dans `silver.machines`, pas recopié dans chaque ligne de télémétrie.

### 3.1 Les règles de nettoyage du guide, et ce qu'elles donnent sur tes données

| Règle du guide                                                                                         | En clair                                                | ⚠️ Sur les données InduSense                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Déduplication** sur `(machine, horodatage)`, garder le plus récent                                   | Une seule mesure par machine et par heure               | Tes 1 346 lignes en trop (1 340 couples machine + heure présents plusieurs fois) ont des valeurs presque identiques et **pas** de date de réception : « le plus récent » n'existe pas. Choisis une autre règle (1ʳᵉ ligne, moyenne) et **justifie-la**. |
| **Clipping** (bornage) des valeurs aberrantes aux percentiles 1 % et 99 %, ou `NULL` si sonde en panne | Ramener les valeurs extrêmes dans une plage raisonnable | Exemple du guide : température < 0 ou > 180 °C. Demande les **seuils constructeur** au métier.                                                                                                                                                          |
| **Imputation** si coupure ≤ 30 min : interpolation linéaire ou *forward fill*                          | Combler un petit trou                                   | Ta télémétrie est **horaire** : le plus petit trou fait déjà 1 h. La règle des 30 min ne s'applique pas telle quelle : fixe ton propre seuil et justifie-le.                                                                                            |
| **Pas d'imputation** si coupure > 30 min                                                               | Ne pas inventer d'activité pendant un arrêt             | Un long trou peut **justement** être une panne : ne pas le masquer.                                                                                                                                                                                     |
| **RGPD** : supprimer nom et badge, garder seulement l'équipe (matin / après-midi / nuit)               | Minimisation                                            | Voir la fiche [05 — RGPD et IA Act](05-rgpd-ia-act.md), partie 4 : hachage salé ou vraie anonymisation ?                                                                                                                                                |

| Mot                        | En clair                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| **Interpolation linéaire** | Tracer une ligne droite entre la valeur d'avant et celle d'après pour deviner celle du milieu |
| **Forward fill**           | Recopier la dernière valeur connue                                                            |
| **Percentile 99**          | La valeur sous laquelle se trouvent 99 % des mesures                                          |

**Graphiques attendus en Silver :**

| Graphique                          | Ce qu'il montre                                                   |
| ---------------------------------- | ----------------------------------------------------------------- |
| Boxplots **avant / après** bornage | L'effet du nettoyage sur les valeurs extrêmes                     |
| Matrice des valeurs manquantes     | Ce qui reste vide, par colonne et par machine                     |
| Histogrammes / KDE                 | La forme des distributions (sont-elles physiquement plausibles ?) |

## 4. Gold : préparer le modèle sans tricher

### 4.1 La fenêtre anti-fuite

Pour chaque machine, à un instant **t** (exemple : 14h00) :

| Période                           | Horaires de l'exemple | Rôle                                            |
| --------------------------------- | --------------------- | ----------------------------------------------- |
| **Fenêtre d'observation** (passé) | 08h00 → 14h00         | On calcule les features **uniquement** ici      |
| **Tampon** (délai d'action)       | 14h00 → 16h00         | Le temps qu'il faut pour intervenir             |
| **Fenêtre cible**                 | 16h00 → 18h00         | Une panne survient-elle ici ? Si oui, cible = 1 |

```mermaid
gantt
    dateFormat HH:mm
    axisFormat %H:%M
    section Machine à l'instant t = 14h
    Observation (features) :active, 08:00, 14:00
    Tampon (délai d'action) :crit, 14:00, 16:00
    Cible (panne ?) :done, 16:00, 18:00
```

### 4.2 Les 4 règles d'or du Gold

| #   | Règle                                                                                                                                 | Pourquoi                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Features calculées **uniquement sur le passé** `[t − W, t]`                                                                           | Le modèle n'aura jamais le futur en vrai                  |
| 2   | Cible `target_unplanned_stop` = 1 si arrêt **non planifié** dans la fenêtre cible                                                     | C'est la définition de la panne retenue en cours          |
| 3   | Découpage **chronologique** (ex. mois 1-8 = train, 9-10 = test). **Interdit** : mélange aléatoire (*Random K-Fold*).                  | Sinon le modèle voit le futur pendant l'entraînement      |
| 4   | `StandardScaler` et `PCA` **appris sur le train seulement**, sauvegardés (`scaler.pkl`, `pca.pkl`), puis appliqués tels quels au test | Sinon les moyennes du test « fuient » dans l'entraînement |

### 4.3 Exemples de features

| Feature du guide               | En clair                                   | Disponible chez InduSense ?                                                                                                                                            |
| ------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `temp_rolling_mean_6h`         | Température moyenne sur 6 h                | ✅                                                                                                                                                                     |
| `temp_rolling_std_6h`          | Variabilité de la température sur 6 h      | ✅                                                                                                                                                                     |
| `pressure_trend_slope`         | La pression monte-t-elle ou descend-elle ? | ✅                                                                                                                                                                     |
| `hours_since_last_maintenance` | Heures depuis la dernière maintenance      | ✅ via la table `maintenance`                                                                                                                                          |
| `vibration_peak_6h`            | Pic de vibration sur 6 h                   | ❌ **pas de capteur de vibration** dans `telemetry.csv` (la vibration n'existe que comme **type d'incident**). À remplacer, par exemple par la tension ou la rotation. |

**Graphiques attendus en Gold :**

| Graphique                | Ce qu'il montre                                    |
| ------------------------ | -------------------------------------------------- |
| Heatmap de corrélation   | Les features qui disent la même chose (à éliminer) |
| Scree plot (éboulis) PCA | Combien de composantes garder                      |
| Barres des classes 0 / 1 | Le déséquilibre (pannes très rares)                |

## 5. Versionner le Gold avec Git + DVC

> **En clair :** Git n'aime pas les gros fichiers. **DVC** stocke le gros fichier ailleurs et laisse dans Git
> un petit fichier `.dvc` (une « étiquette » avec l'empreinte). Ainsi chaque version du modèle est liée à la
> version **exacte** des données.

| Étape                      | Commande                                                                     | Ce qu'elle fait                                                                           |
| -------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1. Exporter le Gold        | script d'export → `data/gold_v1.0.parquet`                                   | Fige les données dans un fichier                                                          |
| 2. Confier à DVC           | `dvc add data/gold_v1.0.parquet`                                             | Calcule l'empreinte, crée `gold_v1.0.parquet.dvc`, ajoute le gros fichier au `.gitignore` |
| 3. Envoyer le fichier      | `dvc push`                                                                   | Copie le gros fichier vers le stockage distant                                            |
| 4. Enregistrer l'étiquette | `git add data/gold_v1.0.parquet.dvc data/.gitignore` puis `git commit`       | Git garde le petit pointeur                                                               |
| 5. Poser un repère         | `git tag -a "dataset-gold-v1.0" -m "..."` puis `git push origin main --tags` | Un nom lisible pour retrouver cette version                                               |

> ⚠️ Le guide cite **Flyway / Liquibase** pour les migrations Silver. Dans ton projet, c'est **Alembic** qui joue ce rôle.
