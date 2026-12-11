# 09 — RGPD : les 7 principes, appliqués à InduSense

> **En clair :** le RGPD (Règlement général sur la protection des données) est la loi européenne qui protège les
> **données personnelles**. Son article 5 fixe **7 principes**. Ton rôle de ML engineer : transformer chaque principe
> en **décisions techniques** et garder des **preuves** de ce que tu as fait.
>
> Source : cours du formateur sur les 7 principes du RGPD (non publié ici) + mes notes du 11/12.

## Avant tout : qu'est-ce qu'une donnée personnelle ici ?

| Donnée                                     | Personnelle ?          | Pourquoi                                                                    |
| ------------------------------------------ | ---------------------- | --------------------------------------------------------------------------- |
| Température de `MACH-01` à 14h             | En général **non**     | Elle décrit une machine, pas une personne                                   |
| `operator_name`, `operator_badge`          | **Oui**, directement   | Ils désignent un salarié                                                    |
| Commentaire libre (« Jean était absent »)  | **Oui**                | Il peut contenir un nom ou un fait sur quelqu'un                            |
| Machine + heure + **planning des équipes** | **Oui**, indirectement | En croisant, on retrouve qui était au poste                                 |
| Badge remplacé par un code ou un hash      | **Oui, toujours**      | C'est une **pseudonymisation** : le lien avec la personne peut être rétabli |

## Qui décide quoi ?

| Rôle                                          | Qui c'est                                                                 | Ce qu'il fait                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Responsable du traitement**                 | L'entreprise qui décide **pourquoi** et **comment** on traite les données | Choisit la base légale, informe les salariés, fixe les durées                       |
| **Sous-traitant**                             | Un prestataire qui travaille pour son compte                              | Applique les consignes                                                              |
| **DPO** (délégué à la protection des données) | Le référent RGPD de l'entreprise, s'il existe                             | Conseille et contrôle                                                               |
| **Toi, ML engineer**                          | Celui qui construit le pipeline                                           | Applique les garanties techniques, **signale** les risques, **fournit les preuves** |

> ⚠️ Le ML engineer **ne décide pas seul** de la base légale, des durées de conservation ou de la nécessité d'une
> **AIPD** (analyse d'impact sur la protection des données). Il fait valider.

## Les 7 principes

| #   | Principe                              | En clair                                                                                                                                             | Dans InduSense                                                                                                                                    | Ce que tu fais                                                                                                                                 | Preuve à garder                                                       |
| --- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | **Licéité, loyauté, transparence**    | Une raison légale, et les personnes savent ce qu'on fait de leurs données. Le consentement n'est **qu'une** des bases légales possibles (article 6). | Les salariés sont informés que leurs incidents servent à la **maintenance des machines**, pas à juger leur travail                                | Cartographier les champs personnels et leurs flux (base → export → entraînement → MLflow) ; signaler tout usage non prévu                      | Inventaire des données, schéma des flux                               |
| 2   | **Limitation des finalités**          | On annonce **pourquoi** on collecte. On ne réutilise pas pour autre chose.                                                                           | Données collectées pour **prévoir les pannes**. Les utiliser pour **classer les techniciens** = une autre finalité, interdite sans nouveau cadre. | Associer chaque table et export à sa finalité ; demander une revue avant toute feature basée sur un salarié                                    | Fiche de finalité par dataset                                         |
| 3   | **Minimisation**                      | Ne garder que le **nécessaire**                                                                                                                      | Nom et badge ne servent pas à prédire une panne ; le commentaire libre est risqué                                                                 | Retirer les colonnes personnelles **avant** l'export ou l'entraînement ; préférer des choix structurés (« capteur défaillant ») au texte libre | Dictionnaire des features justifié, test « aucune colonne interdite » |
| 4   | **Exactitude**                        | Données justes, corrigées si fausses                                                                                                                 | Un incident **déclaré** n'est pas forcément une panne **confirmée**                                                                               | Contrôler unités, plages, dates ; mettre les cas contradictoires en **quarantaine** ; historiser les corrections                               | Rapport de contrôles, liste des cas exclus                            |
| 5   | **Limitation de la conservation**     | Pas de conservation sans fin                                                                                                                         | Télémétrie, incidents, logs, exports, snapshots ont chacun leur durée                                                                             | Faire valider une durée **par catégorie**, programmer la purge ou l'anonymisation, aussi dans les exports et sauvegardes                       | Tableau des durées, traces de purge                                   |
| 6   | **Intégrité et confidentialité**      | Protéger contre fuites, pertes, accès non autorisés                                                                                                  | Les snapshots peuvent être copiés hors de la base                                                                                                 | Droits d'accès par rôle, secrets hors de Git (`.env`), **jamais** de nom, badge ou commentaire dans un log                                     | Matrice des accès, tests                                              |
| 7   | **Responsabilité** (*accountability*) | Respecter les 6 premiers **et pouvoir le prouver**                                                                                                   | Pour chaque modèle, retrouver données, code, tests et décisions                                                                                   | Fiche de dataset + fiche de modèle, versions et empreintes conservées                                                                          | Dossier de conformité, comptes rendus                                 |

> **Pour retenir l'ordre :** Licite · Finalité · Minimum · Exact · Conservation · Sécurité · Responsable.

## Pseudonymiser ou anonymiser ?

|                     | Pseudonymisation                                            | Anonymisation                                  |
| ------------------- | ----------------------------------------------------------- | ---------------------------------------------- |
| Principe            | Remplacer l'identité par un code                            | Rendre **impossible** de retrouver la personne |
| Exemple             | `SHA256(badge + sel)`                                       | Supprimer la colonne badge                     |
| Retour en arrière ? | Possible (table de correspondance, ou recalcul avec le sel) | Non, même en croisant d'autres données         |
| RGPD s'applique ?   | **Oui**                                                     | Non                                            |

**Le sel (salt) :** un texte secret ajouté avant le hachage. Sans sel, n'importe qui peut hacher la liste des badges
connus et retrouver qui est qui. Avec un sel **gardé secret**, c'est beaucoup plus difficile.

> ⚠️ **À clarifier avec le formateur.** Le guide d'ingestion parle d'« anonymisation irréversible par hachage salé ».
> Pour la CNIL, un hachage, même salé, reste en général une **pseudonymisation** : le même badge donne toujours le même code,
> donc on peut suivre une personne dans les données. Pour InduSense, le plus simple et le plus sûr reste de **supprimer**
> nom et badge, car ils ne servent pas à prédire une panne.

**Attention aux recoupements** (tes notes) : badge pseudonymisé + numéro de machine + planning = on retrouve la personne.
Et ça vaut aussi pour les **logs** : rien de personnel ne doit y apparaître.

## Checklist avant de livrer un pipeline

| Question                                      | Ce que tu fournis                                   | Ce qui doit être validé par d'autres       |
| --------------------------------------------- | --------------------------------------------------- | ------------------------------------------ |
| Quelles données peuvent désigner un salarié ? | Inventaire des champs et des recoupements possibles | Qualification et information des personnes |
| Pourquoi chaque champ est-il traité ?         | Justification des features et des logs              | Finalités et base légale                   |
| Qui accède à quoi, et combien de temps ?      | Droits techniques, purge proposée                   | Habilitations et durées                    |
| Les labels et le modèle sont-ils fiables ?    | Contrôles, exclusions, historique des corrections   | Critères de validation métier              |
| Peut-on prouver ce qui a été fait ?           | Versions, tests, traces                             | Dossier de conformité                      |

## Mise en situation (5 minutes)

Un technicien écrit dans l'interface : « Jean était absent lors de la panne de MACH-01 ».
Le pipeline exporte tous les commentaires vers le jeu d'entraînement. Trouve 3 problèmes et 3 corrections.

| Problème                                        | Principe touché               | Correction                                                               |
| ----------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------ |
| La phrase identifie une personne et sa présence | Minimisation                  | Remplacer le texte libre par un fait machine structuré                   |
| Cette info ne sert pas à prédire une panne      | Finalité                      | Exclure les commentaires des features et des exports                     |
| Chaque copie multiplie les données à protéger   | Confidentialité, conservation | Encadrer l'accès et la durée du commentaire s'il est vraiment nécessaire |

## IA Act : classer un cas dans la pyramide

L'**IA Act** est le règlement européen sur l'intelligence artificielle. Il range chaque usage d'une IA dans un niveau de risque.
Le RGPD s'applique **en plus**, dès qu'il y a des données personnelles.

| Niveau | Nom                                       | Ce que ça veut dire                                                               |
| ------ | ----------------------------------------- | --------------------------------------------------------------------------------- |
| 3      | Interdit (article 5)                      | Pratique défendue en Europe.                                                      |
| 2      | Haut risque (article 6, annexes I et III) | Autorisé, mais avec contrôle humain, documentation et données de qualité.         |
| 1      | Transparence (article 50)                 | Prévenir les gens : « vous parlez à une IA », « cette image est générée ».        |
| 0      | Minimal                                   | Pas d'obligation propre à l'IA ; les autres lois (RGPD…) s'appliquent quand même. |

!!! tip "En clair"
    La question à se poser : **à quoi sert l'IA, concrètement, et qui en subit les effets ?**
    C'est l'usage qui décide du niveau, pas la technique utilisée.

### Cas d'entraînement, avec les réponses

| N°  | Cas                                                                                                                                     | Niveau              | Pourquoi                                                                                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 01  | Une mairie note les ménages (plaintes, amendes) et les fait reculer dans la file logement et crèche                                     | **3 – Interdit**    | **Notation sociale** : on pénalise des gens dans un domaine sans rapport avec leur comportement. Article 5, point c.             |
| 02  | Un centre d'appels analyse voix et visage des salariés en réunion pour mesurer leur enthousiasme                                        | **3 – Interdit**    | **Reconnaissance des émotions au travail** (interdite aussi à l'école), sauf raison médicale ou de sécurité. Article 5, point f. |
| 03  | Une enseigne fait aspirer des portraits sur le Web et en vidéosurveillance pour une base faciale                                        | **3 – Interdit**    | **Collecte de visages sans ciblage** pour la reconnaissance faciale. Article 5, point e.                                         |
| 04  | La police classe des habitants comme futurs délinquants d'après leur personnalité et leur profil                                        | **3 – Interdit**    | **Police prédictive sur le seul profil**, sans faits objectifs. Article 5, point d.                                              |
| 05  | Un logisticien note les CV et ne montre aux recruteurs que les 30 % les mieux classés                                                   | **2 – Haut risque** | Le **recrutement** est dans la liste du haut risque (annexe III, point 4).                                                       |
| 06  | Une commune recommande l'octroi d'une aide au logement (ressources, loyer, foyer) ; l'agent peut s'en écarter                           | **2 – Haut risque** | Accès à une **aide publique essentielle** (annexe III, point 5). Pas interdit : les critères ont un rapport direct avec l'aide.  |
| 07  | Une usine trie par vision des capots décoratifs rayés ; le rejet est purement esthétique, la sécurité est contrôlée à part              | **0 – Minimal**     | Ni domaine de l'annexe III, ni composant de sécurité : défaut **esthétique** seulement.                                          |
| 08  | Une banque calcule un score de solvabilité ; sous un seuil, le dossier part vers un refus sauf décision motivée d'un analyste           | **2 – Haut risque** | Évaluation de la solvabilité pour un **crédit** (annexe III, point 5).                                                           |
| 10  | Le SAMU teste un logiciel qui recommande d'envoyer une équipe ou de mettre l'appel en attente                                           | **2 – Haut risque** | **Tri des appels d'urgence** et envoi des secours (annexe III, point 5).                                                         |
| 18  | Un atelier analyse vibrations et températures des moteurs pour planifier le changement des roulements ; l'outil ne commande aucun arrêt | **0 – Minimal**     | Planification et stocks, **hors chaîne de sécurité** : ni annexe III, ni composant de sécurité. C'est le cas d'InduSense.        |

!!! warning "Les pièges"
    - **Cas 04 :** si l'IA aidait seulement un enquêteur humain, à partir de **faits objectifs et vérifiables**, ce ne serait plus interdit mais du haut risque.
    - **Cas 05 :** 70 % des candidats sont écartés **sans qu'un humain les regarde**. Or le haut risque exige un **contrôle humain réel**.
      Le logisticien doit aussi informer les candidats et les représentants du personnel, garder les journaux (logs) et surveiller les biais.
    - **Cas 06, 08, 10 :** l'IA recommande, un humain décide. Le risque est le **biais d'automatisation** : suivre la machine par habitude. Au cas 08, un score décisif peut déjà compter comme une décision automatique (Cour de justice de l'UE, arrêt SCHUFA, 2023).
    - **Cas 06 contre cas 01 :** même domaine (aides), mais au cas 01 on pénalisait pour des faits sans rapport (amendes) : notation sociale, donc interdit.
    - **Cas 07 :** « caméra » ou « vision » ne veut pas dire haut risque. Si le modèle validait une pièce de **sécurité**, il pourrait devenir haut risque (annexe I, produits réglementés). Et si la caméra filme les opérateurs, le RGPD entre en jeu.
    - **Cas 18 :** « maintenance prédictive » ne veut pas dire haut risque. Elle le deviendrait si elle **pilotait la sécurité** : déclencher ou bloquer un arrêt d'urgence (annexe I), ou composant de sécurité d'une infrastructure critique comme l'eau, le gaz ou l'électricité (annexe III, point 2).

### Ce que le RGPD ajoute

| Cas      | Point RGPD                                                                                                                                         |                 |                                                                                                                           |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 02 et 03 | Visage et voix utilisés pour identifier ou analyser quelqu'un = **données biométriques**, donc **sensibles** (article 9). Interdites par principe. |                 |                                                                                                                           |
| 05, 08   | **Article 22** : droit de ne pas subir une décision **entièrement automatique** qui a un effet important (être écarté d'un emploi, d'un crédit).   |                 |                                                                                                                           |
| 10       | Un appel au SAMU contient des **données de santé**, donc sensibles (article 9).                                                                    |                 |                                                                                                                           |
| 18       | Un atelier analyse vibrations et températures des moteurs pour planifier le changement des roulements ; l'outil ne commande aucun arrêt            | **0 – Minimal** | Planification et stocks, **hors chaîne de sécurité** : ni annexe III, ni composant de sécurité. C'est le cas d'InduSense. |
| Tous     | Les 7 principes vus plus haut s'appliquent : licéité, finalité, minimisation…                                                                      |                 |                                                                                                                           |
