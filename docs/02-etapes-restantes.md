# 02 — Étapes restantes (mis à jour le 11/12/2026)

> **En clair :** cette fiche sert de tableau de bord : où tu en es dans le Sprint 1, ce qu'il reste à rendre,
> les dates à venir et la liste de contrôle du notebook d'examen.
> Le détail de ce qui est déjà fait, commande par commande, est dans la fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md).

## 1. Avancement du Sprint 1

10 séquences sur 5 jours (07, 10, 11, 16, 17/12). Une séquence = une demi-journée.

| Séq. | Thème                             | En clair                                                                               | Date                   | État                                             |
| ---- | --------------------------------- | -------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------ |
| 01   | Onboarding                        | Créer le dépôt Git, l'environnement Python, le backlog (liste des tâches)              | 07/12 AM               | ✅                                               |
| 02   | Cadrage + conformité              | Quel problème on résout, quels risques (datasheet, éthique)                            | 07/12 PM               | ✅                                               |
| 03   | Exploration & profiling           | Regarder les données : combien de lignes, de trous, de doublons                        | 10/12 AM               | ✅                                               |
| 04   | Anonymisation, biais, synthétique | Retirer les données personnelles, créer de fausses données réalistes                   | 10/12 PM               | 🔄                                               |
| 05   | Intégration & modélisation        | Créer les tables avec SQLAlchemy + Alembic (fiche [07](07-architecture-medaillon.md))  | 11/12 AM               | ✅ tables Bronze créées                          |
| 06   | ETL, lineage, runbook             | Charger les fichiers dans la base, tracer d'où vient chaque ligne, écrire la procédure | 11/12 PM               | 🔄 chargement et rapport faits, runbook à écrire |
| 07   | Nettoyage                         | Traiter trous, doublons, valeurs aberrantes (Silver)                                   | 16/12 AM               | ⏳                                               |
| 08   | Split, baseline, anti-leakage     | Couper train/test **par date**, faire un premier modèle simple pour comparer           | 16/12 PM               | ⏳                                               |
| 09   | Features temporelles              | Créer des variables du type « moyenne des 6 dernières heures », `TimeSeriesSplit`      | 17/12 AM               | ⏳                                               |
| 10   | PCA, SMOTE, sélection, Gold v1    | Réduire / équilibrer / choisir les variables, figer le **Gold Dataset v1** avec DVC    | 17/12 PM + retex 16h45 | ⏳                                               |

> **Baseline** = un modèle très simple (ex. « toujours pas de panne », ou une règle « température > X »).
> Ton vrai modèle doit faire **mieux** que lui, sinon il ne sert à rien.

## 2. Livrables du Sprint 1

Légende : `[ ]` à faire · `[~]` commencé.

- [~] Dépôt Git + backlog (issues) : dépôt créé, commits réguliers (9 au 11/12/2026). Reste à vérifier : le backlog (issues)
- [ ] Problem statement (le problème en 3 lignes) + impact map (qui est concerné, quel effet attendu)
- [ ] Datasheet v0 (fiche d'identité du dataset) + ethics canvas v0 (grille des risques éthiques)
- [ ] KPI cibles chiffrés (recall panne, fausses alertes, délai d'anticipation)
- [~] Notebook data-audit : `notebooks/01_bronze.ipynb` et rapport Bronze (types, vides et statistiques par colonne). Reste : rapport de profiling + data dictionary v0 (une ligne par colonne : nom, type, sens, unité)
- [ ] Décision colonnes à garder / minimiser / supprimer, **justifiée**
- [ ] Pipeline d'anonymisation v1 (nom, badge) + petit dataset synthétique
- [~] Base v0 SQLAlchemy (`bronze/models.py`) + migrations Alembic + ingestion CSV → base + ERD (schéma des tables) : tout est fait sauf l'ERD
- [~] Runbook d'ingestion (procédure pas à pas) + logs structurés : la fiche [09](09-projet-pas-a-pas.md) sert de brouillon ; un fichier d'erreurs et un manifest sont écrits à chaque chargement. Reste : rédiger le runbook dans le dépôt du projet
- [ ] Pipeline de nettoyage v1 avec tests (doublons, manquants, outliers) + boxplots
- [ ] Data quality report v1 + split + baseline
- [ ] Features temporelles v1 + TimeSeriesSplit
- [ ] **Gold Dataset v1** versionné (DVC) + diagramme Mermaid du pipeline

## 3. Calendrier suivant

| Période            | Sprint                                                      |
| ------------------ | ----------------------------------------------------------- |
| 06/01 → 15/01/2027 | **Sprint 2** : modèles (C4, C5) · retex 15/01               |
| 02/02 → 26/02/2027 | **Sprint 3** : industrialisation (C6, C7, C8) · retex 26/02 |
| 10/02/2027         | Réception du cas d'usage d'examen + réunion 14h             |
| 01/03 → 09/03/2027 | **Sprint 4** : exploitation (C8, C9) · retex 09/03          |
| 22/03/2027         | Épreuve écrite                                              |
| 23/03/2027         | Remise notebook + support                                   |
| 01-02/04/2027      | Épreuve orale                                               |

> Entre le 10/02 et le 23/03 tu as **~6 semaines** pour le cas d'examen, en parallèle des sprints 3 et 4.
> Réutilise ce que tu construis sur InduSense : la démarche est la même.

## 4. Checklist examen (notebook final)

Le plan conseillé du notebook (16 parties) est dans la fiche [01 — Certification](01-certification.md), partie 7.2.

- [ ] Dataset documenté, sources tracées, data dictionary
- [ ] Étages Bronze → Silver → Gold visibles et expliqués
- [ ] Graphiques par étage : Bronze (rejets, complétude), Silver (boxplots avant/après, manquants), Gold (corrélations, PCA, classes)
- [ ] Analyse qualité (trous, doublons, valeurs aberrantes) avec chiffres
- [ ] Feature engineering expliqué, variables supprimées justifiées
- [ ] Risques éthiques / RGPD traités (les 7 principes, fiche [05](05-rgpd-ia-act.md))
- [ ] Split par date, pas de fuite de données (leakage)
- [ ] Modèle comparé à une baseline, évalué avec une métrique **justifiée par le métier**
- [ ] Chaque étape : quoi / pourquoi / comment / objectif métier
- [ ] Journal de bord rempli à **chaque grande étape**
- [ ] Support de soutenance prêt (30 min), répété au moins une fois en chronométrant
