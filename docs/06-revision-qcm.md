# 06 — Révision QCM (C1, C2, C4)

> Le QCM, c'est 15 questions en 45 min, soit 3 min par question. Ce sont surtout des questions de **compréhension**, pas de code.
> Cache la réponse (▶) et essaie de répondre avant de l'ouvrir.
> ⚠️ Ces questions sont des exemples d'entraînement, pas les vraies questions de l'examen.

## C1 — Choisir un jeu de données pertinent

**1. On veut prédire les pannes. Quelle colonne est la plus risquée à utiliser comme feature ?**
a) température · b) âge de la machine · c) type de maintenance réalisée après l'incident · d) équipe de travail
<details><summary>Réponse</summary>c) Elle est connue <b>après</b> la panne, c'est du data leakage.</details>

**2. Un dataset contient 99 % de « pas de panne ». Quelle métrique est trompeuse ?**
<details><summary>Réponse</summary>L'accuracy : un modèle qui dit toujours « non » obtient 99 %.</details>

**3. Pourquoi demander le planning de production au métier ?**
<details><summary>Réponse</summary>Pour distinguer un arrêt <b>prévu</b> (pas une panne) d'un arrêt <b>non prévu</b> (panne). Sans lui, la cible est mal définie.</details>

**4. Qu'est-ce qu'un data dictionary ?**
<details><summary>Réponse</summary>Un tableau qui décrit chaque colonne : nom, type, unité, signification, valeurs possibles, source.</details>

## C2 — Risques éthiques et cadre légal

### RGPD : les 7 principes (article 5)
| #   | Principe                           | En clair                                                                  |
| --- | ---------------------------------- | ------------------------------------------------------------------------- |
| 1   | **Licéité, loyauté, transparence** | Une raison légale, et les personnes savent ce qu'on fait de leurs données |
| 2   | **Limitation des finalités**       | Seulement pour le but annoncé, pas de réutilisation pour autre chose      |
| 3   | **Minimisation**                   | Ne garder que ce qui est **nécessaire**                                   |
| 4   | **Exactitude**                     | Données justes, corrigées si fausses                                      |
| 5   | **Limitation de la conservation**  | Ne pas garder indéfiniment                                                |
| 6   | **Intégrité et confidentialité**   | Protéger contre les fuites et les accès non autorisés                     |
| 7   | **Responsabilité**                 | Respecter les 6 premiers **et pouvoir le prouver**                        |

Détail et exemples InduSense : fiche [09 — RGPD](09-rgpd-7-principes.md).

- **Donnée personnelle** = tout ce qui permet d'identifier une personne, directement (nom) ou indirectement (badge, combinaison équipe + date + machine…).
- **Pseudonymisation** : remplacer par un code. On peut revenir en arrière, donc **c'est encore** une donnée personnelle.
- **Anonymisation** : impossible de retrouver la personne, même en croisant. Le RGPD ne s'applique plus.

### IA Act (règlement européen sur l'IA) : 4 niveaux de risque
| Niveau           | Exemples                                                                    | Conséquence                                                              |
| ---------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Inacceptable** | Notation sociale des citoyens, manipulation                                 | **Interdit**                                                             |
| **Élevé**        | Recrutement, crédit, santé, éducation, sécurité d'infrastructures critiques | Obligations fortes : documentation, contrôle humain, qualité des données |
| **Limité**       | Chatbot, contenu généré par IA                                              | **Transparence** : dire que c'est une IA                                 |
| **Minimal**      | Filtre anti-spam, jeux vidéo                                                | Pas d'obligation particulière                                            |

**5. Un modèle InduSense qui noterait la performance de chaque opérateur : quel risque ?**
<details><summary>Réponse</summary>Surveillance des salariés et biais. Utiliser l'IA pour évaluer des travailleurs est classé « risque élevé » par l'IA Act. C'est pour ça qu'on retire nom et badge.</details>

**6. Remplacer `operator_name` par un hash, est-ce anonymiser ?**
<details><summary>Réponse</summary>Non, c'est de la pseudonymisation : le même nom donne toujours le même hash, donc la personne reste traçable.</details>

**7. Qu'est-ce qu'un biais dans un dataset ?**
<details><summary>Réponse</summary>Une distorsion qui fait que les données ne représentent pas bien la réalité. Ex. : l'équipe de nuit déclare moins d'incidents, le modèle croit alors que la nuit est plus sûre.</details>

**7 bis. Combien de principes compte l'article 5 du RGPD, et lequel oblige à pouvoir prouver qu'on respecte les autres ?**
<details><summary>Réponse</summary>7 principes. C'est le principe de <b>responsabilité</b> (accountability).</details>

**7 ter. Le consentement est-il obligatoire pour traiter des données personnelles ?**
<details><summary>Réponse</summary>Non. C'est une des bases légales possibles (article 6), pas la seule.</details>

**7 quater. Les données collectées pour prévoir les pannes peuvent-elles servir à classer les techniciens ?**
<details><summary>Réponse</summary>Non, pas sans nouveau cadre : ce serait une autre finalité (principe de limitation des finalités).</details>

## C4 — Choisir un modèle avec méthode

### La démarche scientifique en 5 étapes
1. Définir le **type de problème** : classification, régression, détection d'anomalies, série temporelle.
2. Construire une **baseline** simple.
3. Essayer **plusieurs** modèles, du plus simple au plus complexe.
4. Les comparer sur la **même** découpe de données, avec la **même** métrique choisie selon le métier.
5. Choisir en pesant performance, **explicabilité** et coût (temps, énergie).

### Quel modèle pour quoi ?
| Modèle                            | Points forts                                  | Points faibles                           |
| --------------------------------- | --------------------------------------------- | ---------------------------------------- |
| Régression logistique             | Simple, rapide, explicable                    | Ne capte pas les relations complexes     |
| Arbre de décision                 | Très lisible (« si température > 80 alors… ») | Surapprend facilement                    |
| Random Forest / Gradient Boosting | Souvent très bons sur des tableaux            | Moins explicables (→ SHAP)               |
| Réseau de neurones                | Images, texte, gros volumes                   | Demande beaucoup de données, boîte noire |
| Isolation Forest                  | Détecter des anomalies **sans** étiquette     | Pas de « panne / pas panne » directe     |

**8. Pourquoi ne pas mélanger aléatoirement les données de télémétrie avant le split ?**
<details><summary>Réponse</summary>Ce sont des données dans le temps : un mélange ferait apprendre le modèle sur le futur. On coupe par date (TimeSeriesSplit).</details>

**9. Score de 98 % en entraînement et 60 % en test : diagnostic ?**
<details><summary>Réponse</summary>Overfitting : le modèle a appris par cœur.</details>

**10. Pourquoi faire une baseline ?**
<details><summary>Réponse</summary>Pour avoir un point de comparaison. Un modèle complexe qui ne bat pas la baseline n'apporte rien.</details>

**11. Qu'est-ce que la validation croisée ?**
<details><summary>Réponse</summary>Découper les données d'entraînement en plusieurs morceaux, entraîner et tester plusieurs fois en changeant le morceau de test, puis faire la moyenne. Le score est plus fiable qu'avec un seul découpage.</details>
