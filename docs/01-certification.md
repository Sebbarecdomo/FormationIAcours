# 01 — Certification

> **En clair :** à la fin de la formation, tu passes **2 épreuves** : un **questionnaire** (QCM, questionnaire à choix multiples)
> et un **cas d'usage** (un notebook à rendre, puis un oral où tu le présentes). Le jury vérifie que tu maîtrises **9 compétences** (C1 à C9).

**Intitulé :** « Concevoir et implémenter une solution d'intelligence artificielle »
C'est une certification **de branche** (reconnue par les entreprises du numérique : IDCC 1486, CPNEFP, OPCO Atlas).
Ce n'est **pas** un titre RNCP ni une certification RS, qui sont les certifications enregistrées par l'État.

## 1. Les 9 compétences, en clair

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

## 2. Les épreuves et leur poids

AELION parle de **2 épreuves** : l'écrit (le questionnaire) et l'oral (le cas d'usage).
Le guide officiel de la certification compte **3 notes**, car le cas d'usage est noté deux fois : le notebook rendu, puis la soutenance.

| Compétences            | Notebook du cas d'usage | Questionnaire | Soutenance orale |
| ---------------------- | ----------------------- | ------------- | ---------------- |
| C1, C2, C4             | 25 %                    | **50 %**      | 25 %             |
| C3, C5, C6, C7, C8, C9 | 50 %                    | —             | 50 %             |

> **À retenir :** pour C1, C2 et C4, le questionnaire pèse **la moitié** de la note. Pour les 6 autres compétences,
> tout se joue sur le notebook et l'oral.

## 3. Épreuve écrite : le questionnaire (QCM)

- Porte sur **C1, C2, C4** uniquement. Pour t'entraîner : le [QCM interactif](qcm.md) et la fiche [10 — Questions de révision](10-questions-revision.md).
- **15 questions** tirées au hasard, **45 min**. Dans l'exemple fourni par AELION : **5 questions par compétence**
  (C1 : 5 courtes ; C2 et C4 : 4 courtes + 1 longue).
- 3 types de questions : une seule bonne réponse, **plusieurs bonnes réponses** (leur nombre est indiqué) et **Vrai / Faux**.
- L'épreuve se passe en visio (Dendreo Live) et elle est **enregistrée**. Tu réponds sur ton PC, dans un navigateur verrouillé :
  **SEB** (Safe Exam Browser).
- Tu es **filmé par ton smartphone** pendant toute l'épreuve : connecté à Dendreo Live, caméra et micro allumés,
  mode « Ne pas déranger », batterie chargée.
- Le jour J : **seul dans la pièce, 1 seul PC, 1 seul téléphone**. On te demande de montrer ta pièce.
  Tu ne quittes pas SEB, tu n'ouvres aucune autre application et tu ne coupes pas la caméra.
- **Interdit :** un PC en **dual boot** (deux systèmes installés, par exemple Windows et Linux) ou une **machine virtuelle**
  (un ordinateur simulé dans ton ordinateur). SEB plante souvent dessus.
  → Installe SEB et teste ton PC **avant** le jour J, pendant la session de préparation.
- D'après les notes du 1ᵉʳ jour (à confirmer auprès d'AELION) : pas de 2ᵉ écran, et un rattrapage est possible.

## 4. Épreuve orale : le cas d'usage et la soutenance

- Tu reçois un sujet et des données (les mêmes pour tous). Tu as **au moins 3 semaines** pour préparer.
- Tu rends **1 semaine avant la soutenance**, par mail ou WeTransfer, dans **un seul fichier zip** nommé `Nom_prenom_certification IA` :
    - un **notebook Jupyter** exécutable : ton code, tes résultats et tes explications, avec un **journal de bord**
      à **chaque grande étape** (ce que tu as décidé, pourquoi, les difficultés, ce que tu as écarté) ;
    - un **support de présentation** (PowerPoint ou PDF).
- Soutenance en visio, enregistrée, **1 h** : 30 min où tu te présentes et présentes ton travail,
  puis 30 min de questions avec un jury de **2 professionnels externes**.
- Évalue **les 9 compétences**. Prévois **~35 h** de travail perso.
- Tu peux t'aider d'une IA pour rédiger le notebook, « sans en abuser » : ne mets rien que tu ne saurais pas expliquer à l'oral.

## 5. Comment on réussit

- Une compétence est validée si tu la maîtrises à **70 % ou plus**. Sa note est une **moyenne** des épreuves,
  avec les poids du tableau de la partie 2.
- Il faut valider **au moins 70 % des 9 compétences**, soit **7 compétences sur 9** (6,3 arrondi au-dessus).
- **Aucune** compétence ne doit être sous **50 %** : sinon c'est éliminatoire, même si tout le reste est parfait.
- Absence à l'oral : avec un justificatif envoyé sous **48 h**, une nouvelle session est organisée.
  Sans justificatif, la certification n'est pas validée.
- Le résultat officiel arrive **1 à 2 mois** après (le jury de certification se réunit une fois par mois).
  AELION peut te donner avant un résultat **provisoire**.

> **À retenir :** mieux vaut être correct partout que brillant sur 5 compétences et faible sur une autre.

## 6. Dates clés

| Date          | Événement                                                       |
| ------------- | --------------------------------------------------------------- |
| 10/02/2027    | Convocation + réception du cas d'usage · réunion examen 14h-15h |
| 09/03/2027    | Prépa exam 14h-16h                                              |
| 22/03/2027    | **Épreuve écrite 10h-12h** · prépa exam 14h-16h                 |
| 23/03/2027    | **Date limite** de remise du notebook + support                 |
| 01-02/04/2027 | **Épreuve orale** (visio 1 h)                                   |

## 7. Le notebook est la pièce maîtresse

Le jury lit ton notebook **avant** l'oral. Il doit se comprendre **sans explication orale**, et son code doit s'exécuter.
Pour savoir quoi faire, étape par étape, et dans quelle partie du notebook le ranger :
fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md).

### 7.1 Pour chaque étape, écris 4 choses

| Question                                            | Exemple                                                           |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| **Quoi** : qu'est-ce que je fais ?                  | « Je supprime la colonne `operator_name`. »                       |
| **Pourquoi** : quelle raison ?                      | « C'est une donnée personnelle, inutile pour prédire une panne. » |
| **Comment** : avec quel outil ?                     | « `df.drop(columns=...)` dans la couche Silver. »                 |
| **Objectif métier** : à quoi ça sert pour l'usine ? | « Le modèle juge la machine, pas l'opérateur. »                   |

Un choix non expliqué = un point perdu. Un choix discutable **mais justifié** est souvent accepté.

### 7.2 Le plan conseillé par AELION (16 parties)

Un seul notebook, dans cet ordre. Le document d'AELION demande un **journal de bord à chaque grande étape**
et donne des exemples de ce qu'on y note.

| N°  | Partie du notebook                                                         | Journal de bord : exemples donnés            |
| --- | -------------------------------------------------------------------------- | -------------------------------------------- |
| 0   | Page de garde : titre, certification, nom, date, version, environnement    | —                                            |
| 1   | Résumé exécutif : problème, objectif, approche, résultats, limites         | —                                            |
| 2   | Cadrage métier et cas d'usage                                              | Décisions de cadrage, ce qui est exclu       |
| 3   | Données : disponibilité, gouvernance, alternatives                         | Difficultés rencontrées et solutions         |
| 4   | Enjeux éthiques, sociétaux et conformité                                   | Dilemmes et choix retenus                    |
| 5   | Chargement et compréhension des données                                    | —                                            |
| 6   | Analyse exploratoire des données                                           | Ce que l'analyse change pour la modélisation |
| 7   | Préparation des données                                                    | Choix techniques et alternatives écartées    |
| 8   | Choix du modèle et démarche scientifique (avec une baseline)               | Justification des choix de méthode           |
| 9   | Entraînement, validation et ajustement                                     | Problèmes rencontrés et corrections          |
| 10  | Implémentation et mise en situation d'exploitation                         | Hypothèses liées à l'exploitation            |
| 11  | Architecture cible et contraintes                                          | —                                            |
| 12  | Mesure de performance et impacts                                           | —                                            |
| 13  | Amélioration continue : pistes, plan de réentraînement, suivi des versions | —                                            |
| 14  | Conclusion                                                                 | —                                            |
| 15  | Annexes : versions, paramètres, dépendances, fonctions utilitaires         | —                                            |

> Sources : guide des évaluations de la certification (Atlas, novembre 2024), documents AELION « Épreuve écrite » et
> « Épreuve orale » (version du 30/03/2026), livret d'accueil, présentation du parcours et planning.
