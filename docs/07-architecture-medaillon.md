# 07 — Architecture Bronze / Silver / Gold (« médaillon »)

> **En clair :** on range les données sur **3 étages**, comme dans une cuisine de restaurant.
> Si on se trompe en cuisinant, on peut **toujours repartir du frigo**, car le brut n'est jamais modifié.

## 1. Les 3 étages en un coup d'œil

| Étage      | Image              | Contient               | On y fait quoi ?                                               | Exemple InduSense                                         |
| ---------- | ------------------ | ---------------------- | -------------------------------------------------------------- | --------------------------------------------------------- |
| **Bronze** | Le frigo           | Données brutes         | Charger, conserver, noter d'où ça vient                        | `"46.348"` stocké comme **texte**, tel quel               |
| **Silver** | Le plan de travail | Données propres        | Convertir les types, traiter trous, doublons, valeurs absurdes | `46.348` devient un **nombre**, les doublons sont traités |
| **Gold**   | L'assiette         | Données d'entraînement | Créer les features, retirer les colonnes inutiles              | « température moyenne des 6 dernières heures »            |

```mermaid
flowchart LR
  S[Sources<br/>CSV, SQL, capteurs] --> B[Bronze<br/>brut, tout conservé]
  B --> SI[Silver<br/>nettoyé, typé]
  SI --> G[Gold<br/>features, prêt pour le modèle]
  G --> M[Entraînement du modèle]
```

**Règle :** si une source change beaucoup, on crée une **nouvelle version du Gold** (v1, v2…), versionnée avec **DVC**.
On sait ainsi toujours sur quelle version un modèle a été entraîné.

> La suite (Silver, Gold, versionnage DVC) et la comparaison avec le guide du cours : fiche [08 — Pipeline complet](08-pipeline-bronze-silver-gold.md).

## 2. Bronze : les 3 règles d'or

| #   | Règle                                                                | Pourquoi ?                                                                                                                   |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Aucune correction**, on garde tout, même ce qui semble faux        | Corriger, c'est le travail de Silver. Si on se trompe, on peut recommencer.                                                  |
| 2   | **Tout est stocké en texte**                                         | Convertir `"46,3"` (virgule) en nombre dès l'entrée planterait ou donnerait une case vide : on perdrait la valeur d'origine. |
| 3   | **On contrôle sans corriger** et **on note d'où vient chaque ligne** | Pour savoir plus tard ce qui posait problème, et le prouver à un audit.                                                      |

## 3. Les colonnes d'une table Bronze : « × 3 » + 4 techniques

> **En clair :** une colonne du fichier d'origine devient **3 colonnes** en Bronze.
> On ajoute aussi **4 colonnes techniques** à chaque ligne pour savoir d'où elle vient.

| Formule                                                   |
| --------------------------------------------------------- |
| **Nombre de colonnes Bronze = (colonnes source × 3) + 4** |

### 3.1 Chaque colonne source devient 3 colonnes

| Colonne Bronze    | Contenu                                                                | Peut être vide ? |
| ----------------- | ---------------------------------------------------------------------- | ---------------- |
| `xxx`             | La **valeur brute**, en texte, jamais modifiée                         | Oui              |
| `xxx__orthogonal` | Le **type orthogonal** proposé : comment la valeur s'écrit (technique) | Non              |
| `xxx__semantic`   | Le **type sémantique** proposé : ce que la valeur représente (métier)  | Non              |

Ces 2 types sont des **hypothèses écrites**, pas des conversions : la valeur brute reste du texte.
Ils sont choisis **une fois par colonne**, puis recopiés sur toutes les lignes.

### 3.2 Type orthogonal ou type sémantique : quelle différence ?

|                    | **Type orthogonal** (la forme)           | **Type sémantique** (le sens)                                            |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------------------ |
| Question posée     | « Comment la valeur **s'écrit-elle** ? » | « Qu'est-ce qu'elle **représente** dans le métier ? »                    |
| Réponses possibles | `int`, `float`, `bool`, `text`           | `IDENTIFIER`, `NUMBER`, `DATETIME`, `CATEGORIAL`, `FREE_TEXT`, `UNKNOWN` |

| Réponse      | En clair                                                                        | Exemple InduSense                        |
| ------------ | ------------------------------------------------------------------------------- | ---------------------------------------- |
| `int`        | Un nombre entier                                                                | `pieces_produced` : `4`                  |
| `float`      | Un nombre à virgule                                                             | `temperature_c` : `46.348`               |
| `bool`       | Oui ou non                                                                      | `type_surchauffe` : `0` ou `1`           |
| `text`       | Tout le reste                                                                   | `machine_id` : `MACH-01`                 |
| `IDENTIFIER` | Un identifiant : il désigne une chose ou une personne, on ne calcule pas dessus | `machine_id`, `operator_badge`           |
| `NUMBER`     | Une quantité ou une mesure                                                      | `temperature_c`, `severity`              |
| `DATETIME`   | Une date ou une heure                                                           | `timestamp`                              |
| `CATEGORIAL` | Une catégorie prise dans une petite liste                                       | `shift` : matin, après-midi, nuit        |
| `FREE_TEXT`  | Du texte libre                                                                  | `comment`                                |
| `UNKNOWN`    | Impossible de conclure : à faire relire par un humain                           | Aucune colonne dans les fichiers actuels |

**Pourquoi deux types ?** Parce que la forme ne dit pas le sens. Un code postal `34000` s'écrit comme un nombre entier,
mais ce n'est pas une quantité : on ne fait pas la moyenne des codes postaux. Sa paire serait `text` / `IDENTIFIER`.

Les paires réellement proposées sur quelques colonnes du projet :

| Colonne           | Valeur d'exemple      | Orthogonal | Sémantique   | D'où vient la proposition ?                           |
| ----------------- | --------------------- | ---------- | ------------ | ----------------------------------------------------- |
| `machine_id`      | `MACH-01`             | `text`     | `IDENTIFIER` | Règle : le nom de la colonne finit par `_id`          |
| `timestamp`       | `2025-06-01 00:00:00` | `text`     | `DATETIME`   | Règle : toutes les valeurs ont un format de date      |
| `temperature_c`   | `46.348`              | `float`    | `NUMBER`     | Règle : toutes les valeurs sont des nombres à virgule |
| `pieces_produced` | `4`                   | `int`      | `NUMBER`     | Règle : toutes les valeurs sont des entiers           |
| `severity`        | `3`                   | `int`      | `NUMBER`     | Décision humaine : une gravité de 2 à 5               |
| `type_surchauffe` | `1`                   | `bool`     | `CATEGORIAL` | Décision humaine : 0 ou 1 veut dire non ou oui        |

> **Et les contrôles ?** En Bronze, on ne corrige et on ne rejette rien : si des valeurs ne collent pas au type proposé,
> le rapport du chargement le signale. Vérifier le **format** (« 4O », avec la lettre O, n'est pas un nombre)
> et le **sens** (−400 °C est un nombre, mais une température impossible) sert à l'étage **Silver**,
> pour convertir, corriger ou mettre de côté.

### 3.3 Les 4 colonnes techniques (traçabilité)

Elles sont ajoutées à **toutes** les tables source par la classe `TechnicalColumnsMixin` de `bronze/models.py` (dans le dépôt du projet).

| Colonne               | Sert à                                                                            | Exemple                            | Clé primaire ? |
| --------------------- | --------------------------------------------------------------------------------- | ---------------------------------- | -------------- |
| `batch_id`            | Savoir lors de **quel chargement** la ligne est arrivée                           | `7f3a…` (identifiant UUID)         | ✅             |
| `source_record_index` | Retrouver la **ligne exacte** dans le fichier d'origine (l'en-tête ne compte pas) | `42` = 42ᵉ ligne de données du CSV | ✅             |
| `row_checksum`        | **Empreinte** de la ligne (SHA-256) : si la ligne change, l'empreinte change      | `a91c…` (64 caractères)            |                |
| `completeness_ratio`  | **Part des colonnes remplies** dans la ligne                                      | `0.85714` = 6 sur 7                |                |

> **Clé primaire** = ce qui identifie une ligne de façon unique. Ici, c'est le **couple** `batch_id` + `source_record_index`.

### 3.4 Exemple complet : une ligne de `telemetry.csv`

**Avant, dans le fichier CSV (7 colonnes) : la 1ʳᵉ ligne de données.**

| machine_id | timestamp           | temperature_c | pressure_bar | voltage_mean_v | rotation_mean_rpm | pieces_produced |
| ---------- | ------------------- | ------------- | ------------ | -------------- | ----------------- | --------------- |
| MACH-01    | 2025-06-01 00:00:00 | 46.348        | 198.203      | 227.568        | 1541.787          | 4               |

**Après, dans `bronze.telemetry` (25 colonnes), présenté en lignes pour rester lisible :**

| Colonne source      | Valeur brute (texte)  | `__orthogonal` | `__semantic` |
| ------------------- | --------------------- | -------------- | ------------ |
| `machine_id`        | `MACH-01`             | `text`         | `IDENTIFIER` |
| `timestamp`         | `2025-06-01 00:00:00` | `text`         | `DATETIME`   |
| `temperature_c`     | `46.348`              | `float`        | `NUMBER`     |
| `pressure_bar`      | `198.203`             | `float`        | `NUMBER`     |
| `voltage_mean_v`    | `227.568`             | `float`        | `NUMBER`     |
| `rotation_mean_rpm` | `1541.787`            | `float`        | `NUMBER`     |
| `pieces_produced`   | `4`                   | `int`          | `NUMBER`     |

| Colonne technique     | Valeur                                |
| --------------------- | ------------------------------------- |
| `batch_id`            | L'identifiant du chargement (un UUID) |
| `source_record_index` | `1`                                   |
| `row_checksum`        | Une empreinte de 64 caractères        |
| `completeness_ratio`  | `1.00000` (7 champs remplis sur 7)    |

> **Et si la température manquait ?** La colonne `temperature_c` contiendrait le texte vide `""`.
> Ses 2 types ne changeraient pas (`float` / `NUMBER`) : ils décrivent la **colonne**, pas la ligne.
> Et `completeness_ratio` vaudrait `0.85714` (6 sur 7).

### 3.5 Le calcul pour les 4 tables du projet

| Table Bronze        | Colonnes source | × 3 | + techniques | **Total** |
| ------------------- | --------------- | --- | ------------ | --------- |
| `telemetry`         | 7               | 21  | 4            | **25**    |
| `releves_incidents` | 18              | 54  | 4            | **58**    |
| `machine`           | 8               | 24  | 4            | **28**    |
| `maintenance`       | 9               | 27  | 4            | **31**    |

### 3.6 La table du journal des chargements : `ingestion_batch`

Une ligne par chargement. Les autres tables y renvoient par `batch_id`.

| Colonne           | Contenu                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `batch_id`        | Identifiant unique du chargement                                                                          |
| `datetime`        | Début du chargement                                                                                       |
| `ended_at`        | Fin du chargement                                                                                         |
| `total_duration`  | Durée totale (secondes)                                                                                   |
| `status`          | `RUNNING` (en cours), `SUCCEEDED` (tout est entré), `PARTIAL` (des lignes refusées) ou `FAILED` (échec)   |
| `sources_summary` | Le résumé du chargement : par source, le fichier et son empreinte, les lignes lues, insérées et en erreur |

> Comment ces tables sont créées puis remplies, commande par commande :
> fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md), partie 3.

## 4. SQLAlchemy : parler à la base en Python

> **En clair :** **SQLAlchemy** est un **ORM** (Object-Relational Mapper). Au lieu d'écrire du SQL à la main,
> on décrit les tables avec des **classes Python**.

| Monde Python                     | Monde base de données     |
| -------------------------------- | ------------------------- |
| Une **classe** (`class Machine`) | Une **table** (`machine`) |
| Un **attribut** (`model`)        | Une **colonne**           |
| Un **objet** (`Machine(...)`)    | Une **ligne**             |

```python
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase): ...          # la "base" commune à toutes les tables

class Machine(Base):
    __tablename__ = "machine"             # nom de la table dans la base
    machine_code: Mapped[str] = mapped_column(primary_key=True)  # clé primaire
    model: Mapped[str]
    criticality: Mapped[str]
```

|                       | Exemple du cours ci-dessus      | Ton code Bronze       |
| --------------------- | ------------------------------- | --------------------- |
| Étage                 | Silver                          | Bronze                |
| Type des colonnes     | Typées (`str`, nombres, dates…) | Toujours `Text`       |
| Case vide autorisée ? | Non, sauf indication            | Oui (`nullable=True`) |

| Avantage | Explication                                              |
| -------- | -------------------------------------------------------- |
| Lisible  | Du Python plutôt que du SQL à rallonge                   |
| Portable | Changer de base (SQLite, PostgreSQL…) sans tout réécrire |

⚠️ Le projet utilise un **schéma** PostgreSQL nommé `bronze` (un « dossier » dans la base). SQLite ne gère pas ça de la même façon :
travaille directement avec PostgreSQL (via Docker).

## 5. Alembic : l'historique des changements de la base

> **En clair :** **Alembic** fait pour la structure de la base ce que Git fait pour le code.
> Chaque modification (nouvelle table, nouvelle colonne…) est un fichier **migration**. On peut avancer ou revenir en arrière.

| Commande                                                                | Quand ?                             | Ce qu'elle fait                                                   |
| ----------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| `uv add alembic`                                                        | 1 fois                              | Installe Alembic dans le projet                                   |
| `uv run alembic init alembic`                                           | 1 fois                              | Crée le dossier `alembic/` (le dernier mot est le nom du dossier) |
| `uv run --env-file .env alembic revision -m "create bronze tables"`     | Pour une migration écrite à la main | Crée un fichier de migration vide, à remplir                      |
| `uv run --env-file .env alembic revision --autogenerate -m "schema v1"` | À chaque changement des classes     | Compare tes classes Python à la base et **écrit** une migration   |
| `uv run --env-file .env alembic upgrade head`                           | Après chaque nouvelle migration     | **Applique** toutes les migrations                                |
| `uv run --env-file .env alembic downgrade -1`                           | En cas d'erreur                     | **Annule** la dernière migration                                  |

`--env-file .env` donne à Alembic l'adresse de la base, rangée dans le fichier `.env`.
Dans le projet, 2 raccourcis existent : `make migrate` (appliquer) et `make migration m="…"` (proposer une migration).
Le pas à pas complet est dans la fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md), partie 3.3.

### 5.1 Pièges fréquents

| Piège                             | Symptôme                                       | Solution                                                                                               |
| --------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Alembic ne connaît pas tes tables | La migration générée est vide                  | Dans `alembic/env.py` : importer `Base` depuis `bronze.models`, puis `target_metadata = Base.metadata` |
| Le schéma `bronze` n'existe pas   | Erreur `schema "bronze" does not exist`        | Ajouter `CREATE SCHEMA IF NOT EXISTS bronze` au début de la migration                                  |
| Tables d'un schéma ignorées       | Autogenerate ne voit pas les tables `bronze.*` | Activer `include_schemas=True` dans `env.py`                                                           |
| Mot de passe dans Git             | Fuite de secrets                               | Mettre l'URL de la base dans `.env` (déjà ignoré par Git)                                              |
| Migration appliquée sans relire   | Table supprimée ou mal créée                   | **Toujours relire** une migration autogénérée : c'est une proposition, pas une vérité                  |
