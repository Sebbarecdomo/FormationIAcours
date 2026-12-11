# 10 — Questions de révision (C1, C2, C4)

> **En clair :** l'épreuve écrite, c'est 15 questions en 45 min, soit 3 min par question. Ce sont surtout des questions
> de **compréhension**, pas de code. Ici, 14 questions pour réviser au calme : essaie de répondre avant d'ouvrir la réponse (▶).
> Pour t'entraîner en conditions d'examen, avec un chronomètre : le [QCM interactif](qcm.md).
>
> ⚠️ Ce sont des exemples d'entraînement, pas les vraies questions de l'examen.

## 1. Compétence C1 : choisir un jeu de données pertinent

**Question 1. On veut prédire les pannes. Quelle colonne est la plus risquée à utiliser comme feature ?**
a) la température · b) l'âge de la machine · c) le type de maintenance réalisée après l'incident · d) l'équipe de travail
<details><summary>Réponse</summary>c) Elle n'est connue qu'<b>après</b> la panne : c'est une fuite de données (data leakage).</details>

**Question 2. Un dataset contient 99 % de « pas de panne ». Quelle métrique est trompeuse ?**
<details><summary>Réponse</summary>L'accuracy : un modèle qui répond toujours « pas de panne » obtient 99 % sans trouver une seule panne.</details>

**Question 3. Pourquoi demander le planning de production au métier ?**
<details><summary>Réponse</summary>Pour distinguer un arrêt <b>prévu</b> (ce n'est pas une panne) d'un arrêt <b>non prévu</b> (c'est une panne). Sans lui, la cible est mal définie.</details>

**Question 4. Qu'est-ce qu'un data dictionary (dictionnaire de données) ?**
<details><summary>Réponse</summary>Un tableau qui décrit chaque colonne : nom, type, unité, signification, valeurs possibles, source.</details>

## 2. Compétence C2 : risques éthiques et cadre légal

Le détail et les exemples InduSense sont dans la fiche [05 — RGPD et IA Act](05-rgpd-ia-act.md).

### 2.1 RGPD : les 7 principes (article 5)

| N°  | Principe                           | En clair                                                                  |
| --- | ---------------------------------- | ------------------------------------------------------------------------- |
| 1   | **Licéité, loyauté, transparence** | Une raison légale, et les personnes savent ce qu'on fait de leurs données |
| 2   | **Limitation des finalités**       | Seulement pour le but annoncé, pas de réutilisation pour autre chose      |
| 3   | **Minimisation**                   | Ne garder que ce qui est **nécessaire**                                   |
| 4   | **Exactitude**                     | Des données justes, corrigées si elles sont fausses                       |
| 5   | **Limitation de la conservation**  | Ne pas garder indéfiniment                                                |
| 6   | **Intégrité et confidentialité**   | Protéger contre les fuites et les accès non autorisés                     |
| 7   | **Responsabilité**                 | Respecter les 6 premiers **et pouvoir le prouver**                        |

Trois mots à ne pas confondre :

- **Donnée personnelle** : tout ce qui permet d'identifier une personne, directement (son nom) ou indirectement
  (son badge, ou la combinaison équipe + date + machine).
- **Pseudonymisation** : remplacer l'identité par un code. On peut encore relier les lignes d'une même personne :
  **c'est toujours** une donnée personnelle.
- **Anonymisation** : il est impossible de retrouver la personne, même en croisant les données. Le RGPD ne s'applique plus.

### 2.2 IA Act : les 4 niveaux de risque

| Niveau | Nom                                      | Exemples                                                 | Conséquence                                                        |
| ------ | ---------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------ |
| 3      | **Interdit**, ou « risque inacceptable » | Notation sociale des citoyens, manipulation              | Pratique défendue en Europe                                        |
| 2      | **Haut risque**, ou « risque élevé »     | Recrutement, crédit, éducation, tri des appels d'urgence | Autorisé avec contrôle humain, documentation et données de qualité |
| 1      | **Transparence**, ou « risque limité »   | Chatbot, image ou texte généré par IA                    | Prévenir les gens que c'est une IA                                 |
| 0      | **Minimal**                              | Filtre anti-spam, jeux vidéo                             | Pas d'obligation propre à l'IA                                     |

### 2.3 Questions

**Question 5. Un modèle InduSense qui noterait la performance de chaque opérateur : quel risque ?**
<details><summary>Réponse</summary>La surveillance des salariés, et des biais. Utiliser une IA pour évaluer des travailleurs est classé « haut risque » par l'IA Act. C'est pour cela qu'on retire le nom et le badge.</details>

**Question 6. Remplacer `operator_name` par un hash, est-ce anonymiser ?**
<details><summary>Réponse</summary>Non, c'est de la pseudonymisation : le même nom donne toujours le même hash, donc la personne reste traçable.</details>

**Question 7. Qu'est-ce qu'un biais dans un dataset ?**
<details><summary>Réponse</summary>Une distorsion qui fait que les données ne représentent pas bien la réalité. Exemple : l'équipe de nuit déclare moins d'incidents, et le modèle croit alors que la nuit est plus sûre.</details>

**Question 8. Combien de principes compte l'article 5 du RGPD, et lequel oblige à pouvoir prouver qu'on respecte les autres ?**
<details><summary>Réponse</summary>7 principes. C'est le principe de <b>responsabilité</b> (accountability).</details>

**Question 9. Le consentement est-il obligatoire pour traiter des données personnelles ?**
<details><summary>Réponse</summary>Non. C'est l'une des 6 bases légales possibles (article 6), pas la seule.</details>

**Question 10. Les données collectées pour prévoir les pannes peuvent-elles servir à classer les techniciens ?**
<details><summary>Réponse</summary>Non, pas sans nouveau cadre : ce serait une autre finalité (principe de limitation des finalités).</details>

## 3. Compétence C4 : choisir un modèle avec méthode

Les notions de base (overfitting, fuite de données, mesures) sont dans la fiche [03 — Fondamentaux ML](03-fondamentaux-ml.md).

### 3.1 La démarche scientifique en 5 étapes

1. Définir le **type de problème** : classification, régression, détection d'anomalies, série temporelle.
2. Construire une **baseline** simple.
3. Essayer **plusieurs** modèles, du plus simple au plus complexe.
4. Les comparer sur le **même** découpage des données, avec la **même** métrique, choisie selon le métier.
5. Choisir en pesant la performance, l'**explicabilité** et le coût (temps, énergie).

### 3.2 Quel modèle pour quoi ?

| Modèle                            | Points forts                                  | Points faibles                               |
| --------------------------------- | --------------------------------------------- | -------------------------------------------- |
| Régression logistique             | Simple, rapide, explicable                    | Ne capte pas les relations complexes         |
| Arbre de décision                 | Très lisible (« si température > 80 alors… ») | Surapprend facilement                        |
| Random Forest / Gradient Boosting | Souvent très bons sur des tableaux            | Moins explicables (d'où l'outil SHAP)        |
| Réseau de neurones                | Images, texte, gros volumes                   | Demande beaucoup de données, « boîte noire » |
| Isolation Forest                  | Détecte des anomalies **sans** étiquette      | Ne dit pas directement « panne / pas panne » |

### 3.3 Questions

**Question 11. Pourquoi ne pas mélanger au hasard les données de télémétrie avant de les découper ?**
<details><summary>Réponse</summary>Ce sont des données dans le temps : un mélange ferait apprendre le modèle sur le futur. On coupe par date (TimeSeriesSplit).</details>

**Question 12. Un score de 98 % en entraînement et de 60 % en test : quel diagnostic ?**
<details><summary>Réponse</summary>Overfitting (surapprentissage) : le modèle a appris par cœur.</details>

**Question 13. Pourquoi faire une baseline ?**
<details><summary>Réponse</summary>Pour avoir un point de comparaison. Un modèle complexe qui ne bat pas la baseline n'apporte rien.</details>

**Question 14. Qu'est-ce que la validation croisée ?**
<details><summary>Réponse</summary>Découper les données d'entraînement en plusieurs morceaux, entraîner et tester plusieurs fois en changeant le morceau de test, puis faire la moyenne. Le score est plus fiable qu'avec un seul découpage.</details>
