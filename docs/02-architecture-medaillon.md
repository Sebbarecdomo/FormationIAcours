# 02 — Architecture Bronze / Silver / Gold (« médaillon »)

> **En clair :** on range les données sur **3 étages**, comme dans une cuisine de restaurant.
> Si on se trompe en cuisinant, on peut **toujours repartir du frigo**, car le brut n'est jamais modifié.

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

> La suite (Silver, Gold, versionnage DVC) et la comparaison avec le guide du cours : fiche [10 — Pipeline complet](10-pipeline-bronze-silver-gold.md).

---

## 1. Bronze : les 3 règles d'or

| #   | Règle                                                                | Pourquoi ?                                                                                                                   |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Aucune correction**, on garde tout, même ce qui semble faux        | Corriger, c'est le travail de Silver. Si on se trompe, on peut recommencer.                                                  |
| 2   | **Tout est stocké en texte**                                         | Convertir `"46,3"` (virgule) en nombre dès l'entrée planterait ou donnerait une case vide : on perdrait la valeur d'origine. |
| 3   | **On contrôle sans corriger** et **on note d'où vient chaque ligne** | Pour savoir plus tard ce qui posait problème, et le prouver à un audit.                                                      |

---

## 2. Les colonnes d'une table Bronze : « × 3 » + 4 techniques

> **En clair :** une colonne du fichier d'origine devient **3 colonnes** en Bronze.
> On ajoute aussi **4 colonnes techniques** à chaque ligne pour savoir d'où elle vient.

| Formule                                                   |
| --------------------------------------------------------- |
| **Nombre de colonnes Bronze = (colonnes source × 3) + 4** |

### 2.1 Chaque colonne source devient 3 colonnes

| Colonne Bronze    | Contenu                                        | Peut être vide ? |
| ----------------- | ---------------------------------------------- | ---------------- |
| `xxx`             | La **valeur brute**, en texte, jamais modifiée | Oui              |
| `xxx__orthogonal` | Résultat du **contrôle de format** (technique) | Non              |
| `xxx__semantic`   | Résultat du **contrôle de sens** (métier)      | Non              |

### 2.2 Orthogonal ou sémantique : quelle différence ?

|                | **Orthogonal** (format)                              | **Sémantique** (sens)                            |
| -------------- | ---------------------------------------------------- | ------------------------------------------------ |
| Question posée | « Est-ce que ça se **lit** comme le type attendu ? » | « Est-ce que ça a **du sens** dans le métier ? » |
| Regarde        | La **forme** de la valeur                            | La **plausibilité** de la valeur                 |
| ✅ Exemple OK  | `"46.348"` se lit comme un nombre                    | `46.348` °C est une température normale          |
| ❌ Exemple KO  | `"46,3"` (virgule), `"abc"`                          | `-400` °C : bon format, mais impossible          |

Les 4 combinaisons possibles :

| Valeur     | Orthogonal | Sémantique | Commentaire                                  |
| ---------- | ---------- | ---------- | -------------------------------------------- |
| `"46.348"` | ✅         | ✅         | Tout va bien                                 |
| `"-400"`   | ✅         | ❌         | Bon format, valeur impossible                |
| `"abc"`    | ❌         | ❌         | Illisible, donc on ne peut pas juger le sens |
| *(vide)*   | ❌         | ❌         | Manquante, mais **gardée** : c'est Bronze    |

### 2.3 Les 4 colonnes techniques (traçabilité)
Elles sont ajoutées à **toutes** les tables source par la classe `TechnicalColumnsMixin` de `bronze/models.py` (dans le dépôt du projet).

| Colonne               | Sert à                                                                       | Exemple                    | Clé primaire ? |
| --------------------- | ---------------------------------------------------------------------------- | -------------------------- | -------------- |
| `batch_id`            | Savoir lors de **quel chargement** la ligne est arrivée                      | `7f3a…` (identifiant UUID) | ✅             |
| `source_record_index` | Retrouver la **ligne exacte** dans le fichier d'origine                      | `42` = 42ᵉ ligne du CSV    | ✅             |
| `row_checksum`        | **Empreinte** de la ligne (SHA-256) : si la ligne change, l'empreinte change | `a91c…` (64 caractères)    |                |
| `completeness_ratio`  | **Part des colonnes remplies** dans la ligne                                 | `0.85714` = 6 sur 7        |                |

> **Clé primaire** = ce qui identifie une ligne de façon unique. Ici, c'est le **couple** `batch_id` + `source_record_index`.

### 2.4 Exemple complet : une ligne de `telemetry.csv`

**Avant, dans le fichier CSV (7 colonnes), avec une température manquante :**

| machine_id | timestamp           | temperature_c | pressure_bar | voltage_mean_v | rotation_mean_rpm | pieces_produced |
| ---------- | ------------------- | ------------- | ------------ | -------------- | ----------------- | --------------- |
| MACH-01    | 2025-06-01 00:00:00 | *(vide)*      | 198.203      | 227.568        | 1541.787          | 4               |

**Après, dans `bronze.telemetry` (25 colonnes), présenté en lignes pour rester lisible :**

| Colonne source      | Valeur brute          | `__orthogonal` | `__semantic` |
| ------------------- | --------------------- | -------------- | ------------ |
| `machine_id`        | `MACH-01`             | OK             | OK           |
| `timestamp`         | `2025-06-01 00:00:00` | OK             | OK           |
| `temperature_c`     | *(vide)*              | manquant       | manquant     |
| `pressure_bar`      | `198.203`             | OK             | OK           |
| `voltage_mean_v`    | `227.568`             | OK             | OK           |
| `rotation_mean_rpm` | `1541.787`            | OK             | OK           |
| `pieces_produced`   | `4`                   | OK             | OK           |

| Colonne technique     | Valeur            |
| --------------------- | ----------------- |
| `batch_id`            | `7f3a…`           |
| `source_record_index` | `1`               |
| `row_checksum`        | `a91c…`           |
| `completeness_ratio`  | `0.85714` (6 / 7) |

> Les libellés « OK » et « manquant » sont des **exemples**. C'est à toi de définir la liste des statuts possibles
> et de la documenter dans le data dictionary.

### 2.5 Le calcul pour les 4 tables du projet

| Table Bronze        | Colonnes source | × 3 | + techniques | **Total** |
| ------------------- | --------------- | --- | ------------ | --------- |
| `telemetry`         | 7               | 21  | 4            | **25**    |
| `releves_incidents` | 18              | 54  | 4            | **58**    |
| `machine`           | 8               | 24  | 4            | **28**    |
| `maintenance`       | 9               | 27  | 4            | **31**    |

### 2.6 La table du journal des chargements : `ingestion_batch`
Une ligne par chargement. Les autres tables y renvoient par `batch_id`.

| Colonne           | Contenu                          |
| ----------------- | -------------------------------- |
| `batch_id`        | Identifiant unique du chargement |
| `datetime`        | Début du chargement              |
| `ended_at`        | Fin du chargement                |
| `total_duration`  | Durée totale (secondes)          |
| `status`          | Résultat : réussi, échoué…       |
| `sources_summary` | Les fichiers chargés             |

> ⚠️ La 1ʳᵉ version de cette fiche parlait de « type orthogonal / type sémantique » (text, float, IDENTIFIER…).
> Le code parle de « statut de contrôle ». Vérifie avec le formateur lequel des deux est attendu.

---

## 3. SQLAlchemy : parler à la base en Python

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

---

## 4. Alembic : l'historique des changements de la base

> **En clair :** **Alembic** fait pour la structure de la base ce que Git fait pour le code.
> Chaque modification (nouvelle table, nouvelle colonne…) est un fichier **migration**. On peut avancer ou revenir en arrière.

| Commande                                                | Quand ?                         | Ce qu'elle fait                                                 |
| ------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| `uv add alembic`                                        | 1 fois                          | Installe Alembic dans le projet                                 |
| `uv run alembic init migrations`                        | 1 fois                          | Crée le dossier `migrations/`                                   |
| `uv run alembic revision --autogenerate -m "schema v0"` | À chaque changement des classes | Compare tes classes Python à la base et **écrit** une migration |
| `uv run alembic upgrade head`                           | Après chaque nouvelle migration | **Applique** toutes les migrations                              |
| `uv run alembic downgrade -1`                           | En cas d'erreur                 | **Annule** la dernière migration                                |

### Pièges fréquents

| Piège                             | Symptôme                                       | Solution                                                                                                  |
| --------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Alembic ne connaît pas tes tables | La migration générée est vide                  | Dans `migrations/env.py` : importer `Base` depuis `bronze.models`, puis `target_metadata = Base.metadata` |
| Le schéma `bronze` n'existe pas   | Erreur `schema "bronze" does not exist`        | Ajouter `CREATE SCHEMA IF NOT EXISTS bronze` au début de la migration                                     |
| Tables d'un schéma ignorées       | Autogenerate ne voit pas les tables `bronze.*` | Activer `include_schemas=True` dans `env.py`                                                              |
| Mot de passe dans Git             | Fuite de secrets                               | Mettre l'URL de la base dans `.env` (déjà ignoré par Git)                                                 |
| Migration appliquée sans relire   | Table supprimée ou mal créée                   | **Toujours relire** une migration autogénérée : c'est une proposition, pas une vérité                     |
