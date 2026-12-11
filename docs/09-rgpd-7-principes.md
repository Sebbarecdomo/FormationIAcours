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
