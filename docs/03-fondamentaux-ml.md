# 03 — Fondamentaux du Machine Learning

> **En clair :** le Machine Learning (ML), c'est montrer beaucoup d'exemples passés à un programme
> pour qu'il apprenne à **prédire** un résultat sur des cas nouveaux.
> Exemple : on lui montre un an de mesures des machines, en lui disant « ici il y a eu une panne, ici non ».
> Ensuite, il regarde les mesures d'aujourd'hui et estime « risque de panne : oui / non ».

## 1. Le vocabulaire de base

| Mot                       | Sens                                                           | Exemple InduSense                                |
| ------------------------- | -------------------------------------------------------------- | ------------------------------------------------ |
| **Feature** (variable)    | Une information donnée au modèle pour qu'il décide             | température, pression, âge de la machine         |
| **Cible** (target, label) | Ce qu'on veut prédire                                          | « panne dans les prochaines heures : oui / non » |
| **Entraînement**          | La phase où le modèle apprend sur des exemples passés          | on lui donne juin 2025 → mars 2026               |
| **Test**                  | On vérifie le modèle sur des données qu'il n'a **jamais vues** | on le teste sur avril → juin 2026                |
| **Classification**        | Prédire une catégorie                                          | panne / pas panne                                |
| **Régression**            | Prédire un nombre                                              | « panne dans 14 heures »                         |

## 2. Un modèle n'a de valeur que s'il déclenche une action

Prédire une panne ne sert à rien si personne ne peut **agir** à temps (envoyer un technicien, arrêter la machine proprement).

- **Délai d'anticipation** = temps entre l'alerte et la panne. C'est un **KPI clé** (indicateur de réussite).
- Une alerte 3 minutes avant la panne est inutile : le technicien n'a pas le temps d'arriver.
  → On choisit **l'horizon de prédiction** (« panne dans les 24 h ? ») selon le temps qu'il faut pour intervenir.

## 3. Juger un modèle : les 4 cas possibles

Le modèle dit « panne » ou « pas panne ». La réalité dit « panne » ou « pas panne ». Ça donne 4 cas :

|                       | **Vraie panne**                                             | **Pas de panne**                                                       |
| --------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Le modèle alerte**  | ✅ Vrai positif (**TP**) : bien vu                          | ❌ Faux positif (**FP**) : fausse alerte, technicien dérangé pour rien |
| **Le modèle se tait** | ❌ Faux négatif (**FN**) : panne ratée, la machine s'arrête | ✅ Vrai négatif (**TN**) : rien à signaler                             |

Ce tableau s'appelle la **matrice de confusion**.

### 3.1 Les 3 mesures à connaître

- **Precision** = TP / (TP + FP) → « **Quand j'alerte**, ai-je raison ? » Une precision basse veut dire beaucoup de fausses alertes.
- **Recall** (rappel) = TP / (TP + FN) → « **Parmi toutes les vraies pannes**, combien ai-je détectées ? » Un recall bas veut dire beaucoup de pannes ratées.
- **Accuracy** (exactitude) = (TP + TN) / total → **piège** quand les pannes sont rares.

> **Le piège de l'accuracy, avec les chiffres InduSense :** il y a ~1 245 incidents pour ~134 000 heures-machine,
> soit moins de **1 %** des heures. Un modèle idiot qui répond **toujours** « pas de panne » a
> **99 % d'accuracy**… et ne détecte **aucune** panne. Son recall vaut 0.

### 3.2 Quelle mesure choisir ? Ça dépend de l'erreur qui coûte le plus cher

| Contexte             | Erreur la plus grave                                                                                    | Mesure à surveiller en priorité                    |
| -------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Médecine (dépistage) | Rater un malade (FN)                                                                                    | **Recall**                                         |
| Filtre anti-spam     | Mettre un vrai mail en spam (FP)                                                                        | **Precision**                                      |
| InduSense            | **Les deux coûtent** : panne ratée = production arrêtée ; fausse alerte = technicien mobilisé pour rien | Trouver le bon **équilibre** selon les coûts réels |

Le **seuil** permet de régler cet équilibre. Le modèle donne une probabilité (ex. 0,63), et on décide :
« j'alerte si la probabilité dépasse 0,5 ». Baisser le seuil donne plus d'alertes : le recall monte, la precision baisse.
Il faut **demander au métier** combien coûte une panne et combien coûte une intervention inutile.

> Mesures utiles qui résument les deux : **F1-score** (moyenne **harmonique** de precision et recall : elle chute
> dès que l'une des deux est faible) et **PR-AUC** (qualité du modèle sur tous les seuils possibles, adaptée quand une classe est rare).

## 4. Les pièges classiques

### 4.1 Overfitting (surapprentissage)

Le modèle **apprend par cœur** les exemples au lieu de comprendre la logique, comme un élève qui récite
les corrigés sans savoir refaire l'exercice. Il a de très bons scores à l'entraînement et de mauvais scores sur des données nouvelles.
→ On le détecte en comparant les scores entraînement / test.

### 4.2 Data leakage (fuite de données)

Le modèle a accès pendant l'entraînement à une information qu'il **n'aura pas** dans la vraie vie, souvent une information du **futur**.
Son score est trop beau pour être vrai.
- Exemple InduSense : utiliser l'intervention de maintenance en urgence (`maintenance_type` = `reactive`) pour prédire la panne.
  Cette maintenance arrive **après** la panne, donc le modèle « triche ».
- Exemple séries temporelles : mélanger les lignes au hasard avant de couper train/test. Le modèle voit
  des mesures de demain pour prédire aujourd'hui. **Avec des données dans le temps, on coupe par date**
  (le passé pour apprendre, le futur pour tester) : c'est le rôle de `TimeSeriesSplit`.

### 4.3 Dérive (drift)

Le modèle apprend sur le passé. Si le monde change, il se trompe de plus en plus, et il faut le **réentraîner**.
- **Data drift** : les **données d'entrée** changent. Ex. : un nouveau capteur mesure 2 °C de plus que l'ancien, ou l'été fait monter les températures.
- **Concept drift** : la **règle** change. Ex. : l'usine fabrique une nouvelle pièce, et une pression de 210 bars,
  autrefois anormale, devient normale.

## 5. Traçabilité

Il faut pouvoir répondre à tout moment à 4 questions : **quelle donnée** ? **quelle version** ? **quelle transformation** ? **quel modèle** ?
Ça sert à refaire le même résultat (reproductibilité), à expliquer une décision, à passer un audit et à respecter la loi.

> **Contre-exemple vu en cours :** un modèle pour le nucléaire, entraîné sur les données d'un **autre site**,
> vieilles de **plusieurs décennies**. Résultat : mauvaises prédictions, et impossible de comprendre pourquoi
> ni de l'auditer, car personne ne savait d'où venaient les données.

Outils qui aident : **Git** (versions du code), **DVC** (versions des données), **MLflow** (versions des modèles et de leurs scores).
