# 00 — Certification

> **En clair :** à la fin de la formation, tu passes **2 épreuves** : un **QCM** (questionnaire à choix multiples)
> et un **oral** où tu présentes un projet. Le jury vérifie que tu maîtrises **9 compétences** (C1 à C9).

**Intitulé :** « Concevoir et implémenter une solution d'intelligence artificielle »
C'est une certification **de branche** (reconnue par les entreprises du numérique : IDCC 1486, CPNEFP, OPCO Atlas).
Ce n'est **pas** un titre RNCP ni une certification RS, qui sont les certifications enregistrées par l'État.

## Les 9 compétences, en clair

| Bloc                  | Code | Ce que le jury veut voir                                                                   | Sprint |
| --------------------- | ---- | ------------------------------------------------------------------------------------------ | ------ |
| Préparer les données  | C1   | Tu sais choisir les **bonnes données** pour répondre au besoin du client                   | 1      |
|                       | C2   | Tu repères les **risques** (vie privée, discrimination, lois comme le RGPD et l'IA Act)    | 1      |
|                       | C3   | Tu **nettoies** les données (trous, doublons, erreurs)                                     | 1      |
| Construire le modèle  | C4   | Tu **choisis un modèle** de façon méthodique : tu compares, tu ne prends pas « au hasard » | 2      |
|                       | C5   | Tu **entraînes** le modèle et tu prouves qu'il marche                                      | 2      |
|                       | C6   | Tu le **mets en service** (une API, Docker…)                                               | 3      |
|                       | C7   | Tu participes à **l'architecture** (comment les briques s'assemblent)                      | 3      |
| Faire vivre le modèle | C8   | Tu **mesures** ses performances et ses impacts (coût, énergie…)                            | 3-4    |
|                       | C9   | Tu **l'améliores** dans le temps                                                           | 4      |

> Un **sprint** est une période de travail de quelques jours sur un thème. Il y en a 4 dans la formation.

## Épreuve écrite (QCM)
- Porte sur **C1, C2, C4** uniquement → voir la fiche [06 — Révision QCM](06-revision-qcm.md).
- **15 questions** tirées au hasard, **45 min**.
- Passée dans un navigateur verrouillé (SEB, Safe Exam Browser). **Interdit :** machine virtuelle, dual boot, 2ᵉ écran.
  → Teste ton PC **avant** le jour J pendant la session de préparation.
- Un rattrapage est possible.

## Épreuve orale (cas d'usage)
- Tu reçois un sujet et des données (les mêmes pour tous) **au moins 3 semaines avant**.
- Tu rends **1 semaine avant** :
  - un **notebook Jupyter** : ton code + tes explications, avec un **journal de bord** (ce que tu as fait, jour par jour, et pourquoi) ;
  - un **support de présentation** (des slides).
- Soutenance en visio, **1 h** : 30 min où tu présentes, puis 30 min de questions avec **2 experts externes**.
- Évalue **les 9 compétences**. Prévois **~35 h** de travail perso.

## Comment on réussit
- Une compétence est validée si tu la maîtrises à **70 % ou plus**.
- Il faut valider **au moins 70 % des 9 compétences**, soit **7 compétences sur 9** (6,3 arrondi au-dessus).
- **Aucune** compétence ne doit être sous **50 %** : sinon c'est éliminatoire, même si tout le reste est parfait.
- Le résultat officiel arrive **1 à 2 mois** après (le jury se réunit une fois par mois).

> **À retenir :** mieux vaut être correct partout que brillant sur 5 compétences et faible sur une autre.

## Dates clés
| Date          | Événement                                                       |
| ------------- | --------------------------------------------------------------- |
| 10/02/2027    | Convocation + réception du cas d'usage · réunion examen 14h-15h |
| 09/03/2027    | Prépa exam 14h-16h                                              |
| 22/03/2027    | **Épreuve écrite 10h-12h** · prépa exam 14h-16h                 |
| 23/03/2027    | **Date limite** de remise du notebook + support                 |
| 01-02/04/2027 | **Épreuve orale** (visio 1 h)                                   |

## Le notebook est la pièce maîtresse
Le jury lit ton notebook **avant** l'oral. Pour chaque étape, écris 4 choses :

| Question                                            | Exemple                                                           |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| **Quoi** : qu'est-ce que je fais ?                  | « Je supprime la colonne `operator_name`. »                       |
| **Pourquoi** : quelle raison ?                      | « C'est une donnée personnelle, inutile pour prédire une panne. » |
| **Comment** : avec quel outil ?                     | « `df.drop(columns=...)` dans la couche Silver. »                 |
| **Objectif métier** : à quoi ça sert pour l'usine ? | « Le modèle juge la machine, pas l'opérateur. »                   |

Un choix non expliqué = un point perdu. Un choix discutable **mais justifié** est souvent accepté.
