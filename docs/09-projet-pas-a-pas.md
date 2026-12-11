# 09 — Le projet pas à pas, de bout en bout

> **En clair :** c'est la **recette complète** du projet InduSense, dans l'ordre où on la fait : ce qu'on crée,
> les commandes qu'on lance, comment on vérifie. Elle est complétée **à la fin de chaque session**.
> Le but : savoir refaire la même chose sur **un autre projet**, en particulier le cas d'usage de l'examen.

**Dernière mise à jour : 11/12/2026.** L'étage Bronze est terminé (parties 2 et 3). La suite est listée en partie 4.

## 1. Mode d'emploi

### 1.1 Chaque étape suit le même plan

| Bloc                    | Ce que tu y trouves                                           |
| ----------------------- | ------------------------------------------------------------- |
| **But**                 | À quoi sert l'étape, en une phrase                            |
| **Tu crées**            | Les fichiers à écrire, avec le morceau de code qui compte     |
| **Tu lances**           | Les commandes, dans l'ordre                                   |
| **Tu vérifies**         | La preuve que ça marche : un chiffre, un message, une requête |
| **Sur un autre projet** | Ce que tu reprends tel quel et ce que tu adaptes              |

> Les extraits de code montrent **le principe** de chaque fichier ; le code complet est dans le dépôt du projet.
> Les « pourquoi » sont dans les fiches [07 — Architecture médaillon](07-architecture-medaillon.md)
> et [08 — Pipeline complet](08-pipeline-bronze-silver-gold.md).

### 1.2 Où on en est

La dernière colonne renvoie au plan du notebook d'examen (fiche [01 — Certification](01-certification.md), partie 7.2).

| Étape     | Ce que tu obtiens                                                | État       | Partie du notebook d'examen |
| --------- | ---------------------------------------------------------------- | ---------- | --------------------------- |
| 2.1       | Un projet Python et un dépôt Git                                 | ✅         | 0 et 15                     |
| 2.2       | Une base PostgreSQL qui tourne dans Docker                       | ✅         | 11                          |
| 2.3       | Des secrets hors de Git, une connexion testée                    | ✅         | 11                          |
| 2.4       | Des commandes courtes (`make …`)                                 | ✅         | 15                          |
| 3.1       | L'inventaire des sources                                         | ✅         | 3 et 5                      |
| 3.2 – 3.3 | Les tables Bronze créées dans la base                            | ✅         | 5 et 11                     |
| 3.4 – 3.6 | La lecture brute, les types proposés, l'empreinte, la complétude | ✅         | 5                           |
| 3.7       | Les données chargées, lot par lot                                | ✅         | 5                           |
| 3.8 – 3.9 | Un rapport et des contrôles                                      | ✅         | 5 et 6                      |
| Silver    | Des données propres et typées                                    | ⏳ à venir | 7                           |
| Gold      | Des features et une cible, versionnées                           | ⏳ à venir | 7 et 8                      |
| Modèle    | Un modèle comparé à une baseline                                 | ⏳ à venir | 8 et 9                      |
| Service   | Une API, des tests, une architecture                             | ⏳ à venir | 10 et 11                    |
| Suivi     | Des mesures et un plan d'amélioration                            | ⏳ à venir | 12 et 13                    |

### 1.3 La carte du projet

Voici les fichiers qui existent à la fin de l'étage Bronze. Le numéro renvoie à l'étape qui les crée.

```text
mon-projet/
├── pyproject.toml, uv.lock      2.1  bibliothèques du projet
├── .python-version              2.1  version de Python
├── .gitignore                   2.1  ce que Git ne doit jamais prendre
├── .docker/                     2.2  PostgreSQL + pgAdmin (jamais dans Git)
├── .env                         2.3  mot de passe de la base (jamais dans Git)
├── Makefile                     2.4  raccourcis de commandes
├── datas/                       3.1  fichiers sources (jamais dans Git)
├── notebooks/01_bronze.ipynb    3.1  le notebook : explications, contrôles, journal de bord
├── bronze/
│   ├── __init__.py              3.2  fichier vide : rend le dossier importable
│   ├── models.py                3.2  le plan des tables
│   ├── sources.py               3.4  lire les fichiers sans rien convertir
│   ├── infer.py                 3.5  types proposés, empreinte, complétude
│   ├── ingest.py                3.7  charger dans PostgreSQL
│   └── report.py                3.8  rapport d'un chargement
├── alembic.ini, alembic/        3.3  migrations : création des tables
└── artifacts/bronze/            3.8  rapports générés (jamais dans Git)
```

**La règle à retenir : deux interfaces, un seul code.** Le notebook et la commande `make bronze` appellent
**la même fonction** (`run_ingestion()` dans `bronze/ingest.py`). Le notebook sert à expliquer et à montrer ;
le code qui travaille est dans des fichiers `.py`, testables et relançables.

### 1.4 Travailler avec un LLM sans perdre la main

Un **LLM** (grand modèle de langage, comme Claude ou ChatGPT) peut écrire une bonne partie du code. Toi, tu restes responsable du résultat.

| Règle                                                                   | Exemple vécu sur InduSense                                                                                       |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Tu lui donnes **le besoin et les noms de colonnes**, jamais les données | Les fichiers contiennent des noms et des badges d'opérateurs : ils ne sortent pas de ton PC                      |
| Tu demandes **un petit morceau à la fois**                              | Une fonction ou une cellule, avec un moyen de la tester                                                          |
| Tu **vérifies avec des chiffres connus d'avance**                       | Le LLM annonçait 19 colonnes pour les incidents : le fichier en a 18                                             |
| Tu cherches **le cas qui fâche**                                        | Sa 1ʳᵉ version transformait le `NULL` du SQL en texte `"NULL"` : un contrôle sur les valeurs absentes l'a montré |
| Tu notes tout dans le **journal de bord**                               | Ce que tu as demandé, ce que tu as corrigé, pourquoi                                                             |

> À l'examen, l'aide d'une IA est autorisée « sans en abuser » : ne garde rien que tu ne saurais pas expliquer à l'oral.

## 2. Préparer le terrain

### 2.1 Créer le projet Python et le dépôt Git

**But :** avoir un dossier où la version de Python, les bibliothèques et l'historique du code sont maîtrisés.
Les explications détaillées sont dans la fiche [06 — Environnement](06-environnement.md).

**Tu lances**, dans un terminal ouvert dans le dossier du projet :

```bash
uv init --no-package --python 3.15
uv add sqlalchemy "psycopg[binary]" alembic pandas sqlglot
uv add --dev ipykernel jupyterlab
```

| Commande                             | Ce qu'elle fait                                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `uv init --no-package --python 3.15` | Crée `pyproject.toml`, `.python-version`, `.gitignore`, `README.md`, un exemple `main.py` (à supprimer) et le dépôt Git |
| `uv add …`                           | Ajoute des bibliothèques au projet et les installe dans `.venv`                                                         |
| `uv add --dev …`                     | Ajoute des outils pour **toi** (le notebook), inutiles pour faire tourner le projet                                     |

> `--no-package` veut dire « un projet simple : des scripts et un notebook ». Sans cette option, uv prépare en plus
> un dossier `src/` pour fabriquer une bibliothèque à distribuer : on n'en a pas besoin ici.

| Bibliothèque      | Son rôle dans le projet                                 |
| ----------------- | ------------------------------------------------------- |
| `sqlalchemy`      | Décrire les tables en Python et écrire dans la base     |
| `psycopg[binary]` | Le **pilote** : le « câble » entre Python et PostgreSQL |
| `alembic`         | Créer et faire évoluer les tables (les migrations)      |
| `pandas`          | Explorer les données et calculer des statistiques       |
| `sqlglot`         | Lire un fichier `.sql` **sans l'exécuter**              |

**Tu crées :** uv a déjà écrit un `.gitignore` (il contient `.venv` et `__pycache__/`). Ajoute ces lignes à la fin :

```text
# Secrets
.env

# Données sources (elles contiennent des noms et des badges d'opérateurs)
datas/

# Fichiers générés : rapports, journaux d'erreurs
artifacts/

# Montage Docker (c'est un dépôt séparé)
.docker/

# Sauvegardes automatiques des notebooks
.ipynb_checkpoints/
```

**Tu vérifies :**

```bash
uv run python --version
git status
```

- La 1ʳᵉ commande affiche `Python 3.15` suivi d'un numéro.
- La 2ᵉ liste les fichiers que Git voit : `.env` et `datas/` ne doivent **pas** y figurer.

Ensuite, le premier commit :

```bash
git add .
git commit -m "Environnement du projet"
```

!!! tip "Sur un autre projet"
    Ce sont les 3 mêmes commandes : seule la liste des bibliothèques change.
    Écris le `.gitignore` **avant** le premier `git add` : un secret envoyé une fois dans Git reste dans l'historique.

### 2.2 Lancer PostgreSQL avec Docker

**But :** avoir une base de données sur ton PC sans l'installer « en dur ». Docker lance PostgreSQL dans un
**conteneur** (une boîte isolée) : tu le démarres et tu l'arrêtes quand tu veux.

**Tu crées :** pour InduSense, le formateur fournit le montage, à placer dans le dossier `.docker/`. Il contient :

- `docker-compose.yml` : il décrit 2 services, `db` (PostgreSQL) et `admin` (pgAdmin, une page web pour regarder la base) ;
- `.docker/.env`, à remplir : le nom de la base, l'utilisateur, le mot de passe et le port.

**Tu lances :**

```bash
docker compose -f .docker/docker-compose.yml up -d
docker compose -f .docker/docker-compose.yml ps
```

| Morceau | Sens                                                                                      |
| ------- | ----------------------------------------------------------------------------------------- |
| `-f …`  | Où se trouve le fichier Compose (ici, il n'est pas à la racine du projet)                 |
| `up -d` | Démarrer les services en arrière-plan                                                     |
| `ps`    | Afficher leur état                                                                        |
| `down`  | Arrêter. Les données restent dans un **volume** Docker (un stockage qui survit à l'arrêt) |

**Tu vérifies :** la commande `ps` montre 2 services à l'état `running` : `db` et `admin`.
pgAdmin s'ouvre dans le navigateur sur `http://localhost`. Pour y enregistrer le serveur, le champ *Host* vaut `db`.

!!! warning "Pièges"
    - Dans un fichier `.env`, chaque ligne s'écrit `NOM=valeur`, avec le signe `=`.
    - Depuis ton PC (Python, VS Code), la base s'appelle `localhost`. Depuis un autre conteneur (pgAdmin),
      elle s'appelle `db` : c'est le nom du service Docker.
    - Docker Desktop doit être démarré avant toute commande `docker compose`.

!!! tip "Sur un autre projet"
    Si personne ne te fournit le montage, ce fichier `docker-compose.yml` suffit (PostgreSQL seul) :

    ```yaml
    services:
      db:
        image: postgres:16
        environment:
          POSTGRES_DB: ${DB_NAME}
          POSTGRES_USER: ${DB_USER}
          POSTGRES_PASSWORD: ${DB_PASSWORD}
        ports:
          - "${DB_PORT:-5432}:5432"
        volumes:
          - dbstorage:/var/lib/postgresql/data

    volumes:
      dbstorage:
    ```

    Les valeurs `${…}` sont lues dans un fichier `.env` placé **à côté** du fichier Compose
    (`DB_NAME=…`, `DB_USER=…`, `DB_PASSWORD=…`). Ce fichier `.env` ne va jamais dans Git.

### 2.3 Ranger les secrets et tester la connexion

**But :** le mot de passe de la base ne doit **jamais** être écrit dans le code ni envoyé sur GitHub.

**Tu crées :** un fichier `.env` à la racine du projet (il est déjà dans le `.gitignore`), avec une seule ligne :

```text
DATABASE_URL=postgresql+psycopg://UTILISATEUR:MOT_DE_PASSE@localhost:5432/NOM_BASE
```

| Morceau de l'adresse       | Sens                                                   |
| -------------------------- | ------------------------------------------------------ |
| `postgresql+psycopg`       | Le type de base, puis le pilote Python                 |
| `UTILISATEUR:MOT_DE_PASSE` | Les identifiants que tu as choisis dans `.docker/.env` |
| `localhost:5432`           | L'adresse et le port de la base, vus depuis ton PC     |
| `NOM_BASE`                 | Le nom de la base                                      |

**Tu lances :**

```bash
uv run --env-file .env python -c "import os, sqlalchemy as sa; e = sa.create_engine(os.environ['DATABASE_URL']); c = e.connect(); print(c.execute(sa.text('select 1')).scalar()); c.close()"
```

`--env-file .env` demande à uv de lire le fichier et de placer `DATABASE_URL` dans les **variables d'environnement**
(des réglages donnés au programme au moment où il démarre). Le code lit `os.environ["DATABASE_URL"]` :
le mot de passe n'apparaît nulle part dans le code.

**Tu vérifies :** la commande affiche `1`.

> `1` prouve seulement que la connexion marche. Cela ne dit pas encore que les tables sont bonnes.

!!! tip "Sur un autre projet"
    Même fichier, même test : seules les valeurs changent. N'affiche jamais l'adresse complète
    (un `print` de `DATABASE_URL` montrerait le mot de passe).

### 2.4 Donner des noms courts aux commandes (Makefile)

**But :** remplacer les commandes longues par des noms courts, toujours les mêmes.
On tape `make migrate` au lieu de `uv run --env-file .env alembic upgrade head`.

**Tu installes `make`** (une seule fois, sous Windows) :

```bash
winget install ezwinports.make
```

Ferme puis rouvre le terminal, et vérifie avec `make --version` (réponse attendue : `GNU Make`, suivi d'un numéro de version).

**Tu crées :** un fichier nommé `Makefile` (sans extension) à la racine du projet.

```makefile
COMPOSE = docker compose -f .docker/docker-compose.yml

.PHONY: help install db-up db-down db-status migration migrate bronze bronze-check report notebook

help:
	@echo Cibles : install, db-up, db-down, db-status, migration m="...", migrate, bronze, bronze-check, report, notebook

install:
	uv sync

db-up:
	$(COMPOSE) up -d

db-down:
	$(COMPOSE) down

db-status:
	$(COMPOSE) ps

migration:
ifndef m
	$(error Usage : make migration m="description")
endif
	uv run --env-file .env alembic revision --autogenerate -m "$(m)"

migrate:
	uv run --env-file .env alembic upgrade head

bronze:
	uv run --env-file .env python -m bronze.ingest

bronze-check:
	uv run --env-file .env python -m bronze.ingest --check

report:
	uv run --env-file .env python -m bronze.report

notebook:
	uv run --env-file .env jupyter lab
```

| Élément         | Sens                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `db-up:`        | Une **cible** : le nom court. La ligne du dessous est la commande lancée                        |
| `COMPOSE = …`   | Une variable : on écrit le début de la commande une seule fois, puis `$(COMPOSE)`               |
| `.PHONY`        | Dit à `make` que ces noms sont des commandes, pas des fichiers à fabriquer                      |
| `@` devant echo | N'affiche pas la commande elle-même, seulement son résultat                                     |
| `ifndef m`      | « Si `m` n'est pas donné » : arrête avec un message. Usage : `make migration m="ajout colonne"` |

**Tu vérifies :**

```bash
make help
make db-status
```

- `make help` affiche la liste des cibles.
- `make db-status` affiche les 2 conteneurs.

!!! warning "Pièges"
    - Chaque commande doit commencer par une **tabulation**, pas par des espaces, sinon `make` répond
      `missing separator`. Si tu copies le bloc ci-dessus, vérifie-le : dans VS Code, en bas à droite,
      clique sur « Spaces » ou « Tab Size » puis choisis *Indent Using Tabs*.
    - `Makefile` est un **fichier**, pas un dossier.
    - Sous Windows, `make` passe les commandes à `cmd` : la commande `test` n'existe pas, et un `|` dans un `echo`
      est pris pour un enchaînement de commandes. D'où le `ifndef` et la liste séparée par des virgules.

!!! tip "Sur un autre projet"
    Recopie ce fichier et change seulement le nom des modules (`bronze.ingest`, `bronze.report`).
    Garde **les mêmes noms de cibles** d'un projet à l'autre : tu gardes les mêmes réflexes.
    Sur une machine neuve, l'ordre est : `make install`, `make db-up`, `make migrate`.

## 3. Bronze : charger les données brutes

Rappel des 3 règles de l'étage Bronze (détail dans la fiche [07 — Architecture médaillon](07-architecture-medaillon.md)) :
on ne corrige rien, tout est stocké en texte, et on note d'où vient chaque ligne.

### 3.1 Faire l'inventaire des sources

**But :** savoir exactement ce qu'on a **avant** de créer la moindre table : quels fichiers, combien de lignes, quelles colonnes.

**Tu crées :** dans le notebook, une première cellule qui se place à la racine du projet, puis une cellule qui compte.

```python
import os
from pathlib import Path

if Path.cwd().name == "notebooks":     # le notebook démarre dans notebooks/
    os.chdir("..")                     # on remonte à la racine du projet
print(Path.cwd())
```

```python
import csv
from pathlib import Path

def inventaire_csv(chemin: Path) -> tuple[int, int]:
    """Renvoie (lignes de données, colonnes). Le module csv ne convertit rien."""
    with chemin.open(encoding="utf-8", newline="") as f:
        lecteur = csv.reader(f)
        entete = next(lecteur)                  # 1re ligne = noms des colonnes
        return sum(1 for _ in lecteur), len(entete)

print(inventaire_csv(Path("datas/telemetry.csv")))    # (135626, 7)
```

- Pourquoi pas `pandas.read_csv` ? Parce qu'il **devine** les types : `"001"` devient `1`, une case vide devient `NaN`.
  En Bronze, on veut le texte exact.
- Le fichier `.sql` n'est **jamais exécuté**. On le lit avec `sqlglot`, qui repère les instructions `INSERT INTO … VALUES`.
  Un même fichier peut contenir plusieurs tables.

**Tu vérifies :** tu obtiens ce tableau. Garde-le : ces chiffres serviront de référence à tous les contrôles suivants.

| Source                                   | Table Bronze               | Lignes      | Colonnes |
| ---------------------------------------- | -------------------------- | ----------- | -------- |
| `telemetry.csv`                          | `bronze.telemetry`         | 135 626     | 7        |
| `releves_incidents.csv`                  | `bronze.releves_incidents` | 1 245       | 18       |
| `machine.sql`, `INSERT INTO machine`     | `bronze.machine`           | 15          | 8        |
| `machine.sql`, `INSERT INTO maintenance` | `bronze.maintenance`       | 115         | 9        |
| **Total**                                |                            | **137 001** |          |

!!! warning "Pièges du notebook"
    - Sans la cellule qui remonte à la racine, Python ne trouve ni `datas/` ni le dossier `bronze`
      (`ModuleNotFoundError: No module named 'bronze'`).
    - Après un **Restart** du noyau, Python a tout oublié : relance les cellules dans l'ordre
      (sinon `NameError: … is not defined`).
    - Avant chaque commit : **Clear All Outputs**. Les résultats affichés peuvent contenir des extraits de données.
    - Les `CREATE TABLE` du fichier `.sql` décrivent l'ancien système : on ne les recopie pas.

!!! tip "Sur un autre projet"
    Commence toujours par ce tableau, une ligne par source. Dans le notebook d'examen, il nourrit
    les parties 3 (données disponibles) et 5 (chargement et compréhension des données).

### 3.2 Décrire les tables en Python (SQLAlchemy)

**But :** écrire le plan des tables **une seule fois**, en Python. Ce plan sert ensuite à créer les tables et à y écrire.

**Tu crées :**

- `bronze/__init__.py`, un fichier **vide** : il transforme le dossier en « paquet » Python, ce qui permet
  d'écrire `from bronze.models import …` ;
- `bronze/models.py`, dont voici le principe :

```python
import datetime as dt      # pas « from datetime import datetime » : une colonne s'appelle déjà datetime
import uuid
from decimal import Decimal

from sqlalchemy import CHAR, DateTime, ForeignKey, Integer, Numeric, Text, Uuid
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

BRONZE_SCHEMA = "bronze"


class Base(DeclarativeBase):
    pass


class IngestionBatch(Base):                        # 1 ligne par chargement
    __tablename__ = "ingestion_batch"
    __table_args__ = {"schema": BRONZE_SCHEMA}

    batch_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True)
    datetime: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[str] = mapped_column(Text, nullable=False)
    # … ended_at, total_duration, sources_summary


class TechnicalColumnsMixin:                       # les 4 colonnes techniques, écrites une seule fois
    batch_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey(f"{BRONZE_SCHEMA}.ingestion_batch.batch_id"), primary_key=True)
    source_record_index: Mapped[int] = mapped_column(Integer, primary_key=True)
    row_checksum: Mapped[str] = mapped_column(CHAR(64), nullable=False)
    completeness_ratio: Mapped[Decimal] = mapped_column(Numeric(6, 5), nullable=False)


class Telemetry(TechnicalColumnsMixin, Base):
    __tablename__ = "telemetry"
    __table_args__ = {"schema": BRONZE_SCHEMA}

    temperature_c: Mapped[str | None] = mapped_column(Text, nullable=True)          # valeur d'origine
    temperature_c__orthogonal: Mapped[str] = mapped_column(Text, nullable=False)    # type technique proposé
    temperature_c__semantic: Mapped[str] = mapped_column(Text, nullable=False)      # type métier proposé
    # … le même trio pour les 6 autres colonnes du fichier
```

| Mot               | En clair                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| **Mixin**         | Un morceau de classe réutilisable : les 4 colonnes techniques sont ajoutées aux 4 tables source |
| **Clé primaire**  | Ce qui rend une ligne unique : ici le couple `batch_id` + `source_record_index`                 |
| **Clé étrangère** | Un renvoi vers une autre table : chaque ligne pointe vers son chargement (`ingestion_batch`)    |

**Tu vérifies**, sans toucher à la base :

```python
from bronze.models import Base

for nom, table in Base.metadata.tables.items():
    print(f"{nom:28} {len(table.columns):3} colonnes")
```

Résultat attendu (la formule est « colonnes source × 3 + 4 ») :

| Table                      | Colonnes |
| -------------------------- | -------- |
| `bronze.ingestion_batch`   | 6        |
| `bronze.telemetry`         | 25       |
| `bronze.releves_incidents` | 58       |
| `bronze.machine`           | 28       |
| `bronze.maintenance`       | 31       |

!!! warning "Piège"
    N'appelle jamais `Base.metadata.create_all()`. Cette commande créerait les tables directement,
    sans historique. C'est Alembic qui les crée (étape 3.3).

!!! tip "Sur un autre projet"
    `Base`, `IngestionBatch` et `TechnicalColumnsMixin` se reprennent tels quels.
    Seules les classes de tables changent : un trio de colonnes par colonne du fichier source.

### 3.3 Créer les tables avec une migration (Alembic)

**But :** créer les tables dans PostgreSQL à partir d'un fichier de **migration** : il est daté, relu, et on peut l'annuler.

**Tu lances** (une seule fois) :

```bash
uv run alembic init alembic
```

Cette commande crée `alembic.ini` et un dossier `alembic/` avec `env.py` (les réglages) et `versions/` (les migrations).

**Tu modifies** `alembic/env.py` : 4 retouches, le reste du fichier généré ne change pas.

```python
import os
from sqlalchemy import create_engine, pool
from bronze.models import Base                    # 1. charger tes modèles

target_metadata = Base.metadata                   # 2. « voici les tables que je veux »


def include_name(name, type_, parent_names):      # 3. ne regarder que le schéma bronze
    if type_ == "schema":
        return name in (None, "bronze")
    if type_ == "table":
        return (parent_names["schema_name"] == "bronze"
                and f"bronze.{name}" in target_metadata.tables)
    return True


def run_migrations_online() -> None:
    connectable = create_engine(os.environ["DATABASE_URL"], poolclass=pool.NullPool)   # 4. adresse lue dans .env
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata,
                          include_schemas=True, include_name=include_name)
        with context.begin_transaction():
            context.run_migrations()
```

**Tu crées la migration :**

```bash
uv run --env-file .env alembic revision -m "create bronze tables"
```

Un fichier apparaît dans `alembic/versions/`. Il contient 2 fonctions vides à remplir :

```python
def upgrade() -> None:                                    # « avancer »
    op.execute("CREATE SCHEMA IF NOT EXISTS bronze")      # le schéma d'abord
    op.create_table(
        "ingestion_batch",
        sa.Column("batch_id", sa.Uuid(), nullable=False),
        sa.Column("datetime", sa.DateTime(timezone=True), nullable=False),
        # … les autres colonnes
        sa.PrimaryKeyConstraint("batch_id"),
        schema="bronze",
    )
    # … puis les 4 tables source : elles renvoient à ingestion_batch, qui doit donc exister avant


def downgrade() -> None:                                  # « revenir en arrière » : l'ordre inverse
    op.drop_table("maintenance", schema="bronze")
    # … machine, releves_incidents, telemetry
    op.drop_table("ingestion_batch", schema="bronze")
    op.execute("DROP SCHEMA IF EXISTS bronze")
```

**Tu lances :**

```bash
make migrate
uv run --env-file .env alembic current
```

- `make migrate` applique les migrations (`alembic upgrade head`).
- `alembic current` affiche l'identifiant de la migration en place, suivi de `(head)` : la base est à jour.

**Tu vérifies**, dans pgAdmin (outil *Query Tool*) :

```sql
SELECT table_name, count(*) AS colonnes
FROM information_schema.columns
WHERE table_schema = 'bronze'
GROUP BY table_name
ORDER BY table_name;
```

Tu dois lire : `ingestion_batch` 6, `machine` 28, `maintenance` 31, `releves_incidents` 58, `telemetry` 25.
Les tables sont vides. Une table `public.alembic_version` est apparue : c'est le carnet où Alembic note où il en est.

!!! warning "Pièges"
    - La 1ʳᵉ migration est écrite à la main, car elle doit d'abord créer le **schéma** `bronze`
      (un « dossier » de tables dans la base). Pour les changements suivants, `make migration m="…"` propose
      la migration tout seul : **relis-la toujours** avant de l'appliquer.
    - Aucune adresse ni mot de passe dans `alembic.ini` : tout passe par `.env`.
    - Relancer `make migrate` quand tout est déjà en place ne change rien : la commande est **idempotente**.

!!! tip "Sur un autre projet"
    Les 4 retouches de `env.py` sont toujours les mêmes : remplace `bronze` par le nom de ton schéma.
    Garde la règle « un changement de table = une migration », même pour une seule colonne.

### 3.4 Lire les sources sans rien convertir

**But :** avoir **une seule** façon de lire chaque source, réutilisée par l'inventaire, le typage et le chargement.

**Tu crées :** `bronze/sources.py`, avec 3 fonctions.

| Fonction                     | Ce qu'elle renvoie                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `lire_csv(chemin)`           | L'en-tête et les lignes, lues au fur et à mesure. Erreur si une ligne n'a pas le bon nombre de champs               |
| `iter_csv_records(chemin)`   | Pareil, mais une ligne mal formée est **signalée** (`csv_width`) sans arrêter la lecture. C'est celle du chargement |
| `lire_insert_values(chemin)` | Pour un fichier `.sql` : pour chaque table, ses colonnes et ses lignes. Rien n'est exécuté                          |

Le cœur de la lecture d'un CSV :

```python
with path.open(newline="", encoding="utf-8") as f:
    reader = csv.reader(f)
    next(reader)                                    # saute l'en-tête
    for index, ligne in enumerate(reader, start=1): # la 1re ligne de données porte le numéro 1
        if len(ligne) != len(entete):
            yield index, None, "csv_width"          # ligne cassée : signalée, pas cachée
        else:
            yield index, ligne, None                # "" reste "" : aucune conversion
```

Les 4 cas à ne jamais confondre :

| Dans la source            | Dans Python | Pourquoi                                     |
| ------------------------- | ----------- | -------------------------------------------- |
| Une case vide dans un CSV | `""`        | C'est exactement ce qui est écrit            |
| `NULL` dans un `INSERT`   | `None`      | C'est une absence de valeur                  |
| Le texte `'NULL'`         | `"NULL"`    | C'est un texte de 4 lettres, pas une absence |
| `001`                     | `"001"`     | Les zéros de tête font partie de la valeur   |

**Tu vérifies :** 894 valeurs `""` dans `temperature_c` ; 90 valeurs `None` dans `maintenance.related_incident_id`
et **aucun** texte `"NULL"`.

!!! tip "Sur un autre projet"
    Garde `newline=""` et `encoding="utf-8"`, et numérote les lignes à partir de 1 sans compter l'en-tête.
    Pour un autre format (Excel, JSON, API), le principe est le même : une fonction par format,
    qui renvoie les noms de colonnes et des lignes de **textes**.

### 3.5 Proposer un type pour chaque colonne

**But :** en Bronze, tout est stocké en texte. On note quand même, pour chaque colonne, **ce qu'elle semble être**.
C'est une **hypothèse écrite**, pas une conversion : la valeur d'origine ne bouge pas.

|                    | Type orthogonal                          | Type sémantique                                                          |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------------------ |
| Question posée     | « Comment la valeur **s'écrit-elle** ? » | « Qu'est-ce qu'elle **représente** ? »                                   |
| Réponses possibles | `int`, `float`, `bool`, `text`           | `IDENTIFIER`, `NUMBER`, `DATETIME`, `CATEGORIAL`, `FREE_TEXT`, `UNKNOWN` |
| `temperature_c`    | `float` (un nombre à virgule)            | `NUMBER` (une mesure)                                                    |
| `machine_id`       | `text`                                   | `IDENTIFIER` (un identifiant)                                            |

**Tu crées :** `bronze/infer.py`. Les règles sont essayées dans cet ordre, sur **toutes** les valeurs de la colonne :

| N°  | Si…                                                                           | Type proposé                             |
| --- | ----------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | la valeur est `""` ou absente                                                 | Elle est **vide** : on ne la regarde pas |
| 2   | le nom de la colonne est `id` ou finit par `_id` ou `_code`                   | `text` / `IDENTIFIER`                    |
| 3   | toutes les valeurs ont un format de date ou d'heure                           | `text` / `DATETIME`                      |
| 4   | toutes les valeurs sont des nombres entiers                                   | `int` / `NUMBER`                         |
| 5   | toutes les valeurs sont des nombres à virgule                                 | `float` / `NUMBER`                       |
| 6   | c'est du texte, avec 12 valeurs différentes au plus, de 30 caractères au plus | `text` / `CATEGORIAL`                    |
| 7   | c'est un autre texte                                                          | `text` / `FREE_TEXT`                     |
| 8   | les valeurs sont mélangées (des nombres **et** du texte)                      | `text` / `UNKNOWN`, à faire relire       |

Une colonne de moins de 30 valeurs est en plus marquée « à revoir » : l'échantillon est trop petit pour conclure.

Les **décisions humaines** passent avant les règles automatiques. Elles sont écrites dans le code, avec leur raison
(extrait simplifié) :

```python
DECISIONS = {
    ("releves_incidents", "severity"): ("int", "NUMBER", "gravité de 2 à 5, gardée comme nombre"),
    ("releves_incidents", "operator_badge"): ("text", "IDENTIFIER", "un badge désigne une personne"),
    ("releves_incidents", "type_surchauffe"): ("bool", "CATEGORIAL", "0/1 = non/oui"),
    # …
}

RULES_VERSION = "infer-v2"      # on change ce numéro dès qu'on change une règle
```

**Tu lances** le test intégré au fichier :

```bash
uv run python -m bronze.infer
```

**Tu vérifies :** la commande affiche `infer-v2 : selftest OK`. Puis, dans le notebook, le résultat pour `telemetry` :

| Colonne                                                                | Orthogonal | Sémantique   |
| ---------------------------------------------------------------------- | ---------- | ------------ |
| `machine_id`                                                           | `text`     | `IDENTIFIER` |
| `timestamp`                                                            | `text`     | `DATETIME`   |
| `temperature_c`, `pressure_bar`, `voltage_mean_v`, `rotation_mean_rpm` | `float`    | `NUMBER`     |
| `pieces_produced`                                                      | `int`      | `NUMBER`     |

!!! warning "Limites connues, à écrire dans le journal de bord"
    - Les dates ne sont vérifiées que sur leur **forme** : `2025-13-45` passerait. Silver devra vérifier le calendrier.
    - Les seuils (12 valeurs, 30 caractères, 30 lignes) sont des **choix** : ils valent pour ces fichiers-là.
    - Aucune valeur des colonnes personnelles (`operator_name`, `operator_badge`, `comment`) n'est affichée.

!!! tip "Sur un autre projet"
    Les règles 1 à 8 sont générales : reprends-les. La table `DECISIONS` repart de zéro :
    tu la remplis avec le métier, colonne par colonne, en notant la raison.

### 3.6 Calculer l'empreinte et la complétude

**But :** remplir 2 colonnes techniques pour chaque ligne : `row_checksum` (reconnaître une ligne identique)
et `completeness_ratio` (la part des champs remplis).

**Tu crées**, dans `bronze/infer.py` (version courte) :

```python
import hashlib
import json
from decimal import ROUND_HALF_UP, Decimal

CHECKSUM_VERSION = "json-values-v1"


def checksum_row(values: list[str | None]) -> str:
    """Empreinte SHA-256 (64 caractères) des seules valeurs source, dans l'ordre des colonnes."""
    texte = json.dumps(values, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(texte.encode("utf-8")).hexdigest()


def completeness(values: list[str | None]) -> Decimal:
    """Part des valeurs non vides, arrondie à 5 décimales. Vide = "" ou None, rien d'autre."""
    presentes = sum(1 for v in values if v is not None and v != "")
    return (Decimal(presentes) / Decimal(len(values))).quantize(
        Decimal("0.00001"), rounding=ROUND_HALF_UP)
```

- Pourquoi passer par JSON ? Il écrit différemment `None` (`null`), `""` et `"NULL"`, et il garde `"001"` différent de `"1"`.
- Ce qui n'entre **pas** dans l'empreinte : `batch_id`, le numéro de ligne, les types. Ainsi, la même ligne chargée
  2 fois garde la même empreinte.
- `"NA"`, `"0"` ou `"NULL"` comptent comme **présents** : seuls `""` et `None` sont vides, tant qu'une règle métier ne dit pas autre chose.

**Tu vérifies :**

| Contrôle                                         | Résultat attendu                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Complétude des lignes de `telemetry`             | 132 798 lignes à 7/7 · 2 809 à 6/7 · 19 à 5/7                                                                          |
| Une ligne à 6 champs remplis sur 7               | `0.85714`                                                                                                              |
| `checksum_row(["001"])` et `checksum_row(["1"])` | 2 empreintes différentes                                                                                               |
| Copies exactes dans `telemetry` (même empreinte) | 0                                                                                                                      |
| Couples (machine, heure) présents plusieurs fois | 1 340, soit 1 346 lignes en trop. Les mesures diffèrent un peu, donc les empreintes aussi : c'est Silver qui tranchera |

!!! tip "Sur un autre projet"
    Ces 2 fonctions se recopient telles quelles. Écris leur version (`json-values-v1`) dans le rapport :
    si tu changes la recette, les anciennes empreintes ne sont plus comparables aux nouvelles.

### 3.7 Charger par lots

**But :** écrire les 137 001 lignes dans PostgreSQL en pouvant **prouver** ce qui est entré, ce qui a été refusé, et quand.

| Notion          | En clair                                                                           | Dans le code                                                                              |
| --------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Lot**         | Une exécution du chargement, avec un identifiant unique (`batch_id`)               | Une ligne dans `bronze.ingestion_batch`, créée **avant** les données, au statut `RUNNING` |
| **Paquet**      | 1 000 lignes envoyées d'un coup                                                    | `session.add_all(…)` puis `session.commit()`                                              |
| **Transaction** | Un groupe d'écritures validé en entier (`commit`) ou annulé en entier (`rollback`) | 1 paquet = 1 transaction                                                                  |
| **Savepoint**   | Un point de reprise à l'intérieur d'une transaction                                | `session.begin_nested()` : si une ligne est refusée, on n'annule qu'elle                  |

```mermaid
flowchart TD
  A[Créer le lot<br/>statut RUNNING] --> B[Pour chaque source :<br/>lire, typer, calculer<br/>empreinte et complétude]
  B --> C[Insérer par paquets<br/>de 1 000 lignes]
  C -->|paquet accepté| D[commit]
  C -->|paquet refusé| E[rollback, puis ligne par ligne<br/>avec un savepoint]
  E --> F[Ligne fautive notée<br/>dans le fichier d'erreurs]
  D --> G{lues = insérées<br/>+ erreurs ?}
  F --> G
  G --> H[Statut final du lot<br/>+ manifest]
```

**Tu crées :** `bronze/ingest.py`. Trois morceaux comptent.

Une ligne Bronze se fabrique ainsi :

```python
donnees = {
    "batch_id": batch_id,
    "source_record_index": index,                 # à partir de 1, en-tête non compté
    "row_checksum": checksum_row(valeurs),
    "completeness_ratio": completeness(valeurs),
}
for col, val in zip(colonnes, valeurs, strict=True):
    donnees[col] = val                                     # valeur d'origine, jamais convertie
    donnees[f"{col}__orthogonal"] = types[col].orthogonal  # le même type sur toutes les lignes
    donnees[f"{col}__semantic"] = types[col].semantic
```

Un paquet s'insère ainsi (c'est le cœur du fichier) :

```python
def _inserer_paquet(session, s, paquet, journal):
    """Insère un paquet ; en cas d'échec, rejoue ligne par ligne. Renvoie (insérées, erreurs)."""
    try:
        session.add_all([s.modele(**valeurs) for _, valeurs in paquet])
        session.commit()
        return len(paquet), 0
    except SQLAlchemyError:
        session.rollback()                        # le paquet entier est annulé

    inserees = erreurs = 0
    for index, valeurs in paquet:
        try:
            with session.begin_nested():          # savepoint : n'annule que cette ligne
                session.add(s.modele(**valeurs))
            inserees += 1
        except SQLAlchemyError as exc:
            erreurs += 1
            journal.noter(s, index, type(exc).__name__)    # le numéro de ligne et la catégorie, jamais la valeur
    session.commit()
    return inserees, erreurs
```

Et la fin du fichier permet de le lancer depuis le terminal (version courte) :

```python
def main() -> None:
    parser = argparse.ArgumentParser(description="Ingestion Bronze")
    parser.add_argument("--check", action="store_true", help="tout vérifier sans rien écrire en base")
    args = parser.parse_args()
    afficher_resume(run_ingestion(check=args.check))


if __name__ == "__main__":      # ce bloc rend possible « python -m bronze.ingest »
    main()
```

| Statut du lot | Sens                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| `RUNNING`     | Chargement en cours. S'il reste affiché après coup, le programme a été interrompu brutalement |
| `SUCCEEDED`   | Tout est entré, 0 erreur                                                                      |
| `PARTIAL`     | Des lignes sont entrées, d'autres ont été refusées et notées                                  |
| `FAILED`      | Erreur fatale, ou aucune ligne entrée                                                         |

**Tu lances**, dans cet ordre :

```bash
make bronze-check
make bronze
```

- `make bronze-check` fait un essai **à blanc** : tout est lu et calculé, rien n'est écrit (ni en base, ni dans un fichier).
- `make bronze` fait le vrai chargement : il crée un nouveau lot (environ 35 secondes ici).

**Tu vérifies :** l'essai à blanc affiche ce résumé.

```text
statut   : SUCCEEDED   durée : 2.241 s
règles   : infer-v2 / json-values-v1

table                            lues   valides  erreurs  durée s
bronze.telemetry               135626    135626        0     2.06
bronze.releves_incidents         1245      1245        0    0.042
bronze.machine                     15        15        0    0.038
bronze.maintenance                115       115        0    0.002
```

Après le vrai chargement, dans pgAdmin :

```sql
SELECT status, total_duration FROM bronze.ingestion_batch ORDER BY datetime;
SELECT batch_id, count(*) FROM bronze.telemetry GROUP BY batch_id;
```

Chaque lot doit être `SUCCEEDED` et compter 135 626 lignes dans `bronze.telemetry`.

Les essais d'erreur, faits sur une base de test puis supprimés :

| Essai                                                    | Résultat                                                                |
| -------------------------------------------------------- | ----------------------------------------------------------------------- |
| Une ligne de mauvaise largeur dans une copie du CSV      | Statut `PARTIAL`, la ligne est signalée `csv_width`, les autres entrent |
| Une ligne refusée par PostgreSQL (empreinte trop longue) | Statut `PARTIAL`, la ligne est notée `DataError`, les autres entrent    |

!!! warning "À savoir"
    - Relancer `make bronze` crée un **nouveau lot** : les lignes sont alors présentes 2 fois, avec 2 `batch_id`
      différents et la **même** empreinte. C'est voulu : Bronze ne supprime rien, Silver choisira le lot à lire.
      Au 11/12/2026, la base contient 2 lots réussis.
    - Aucune ligne ne disparaît en silence : le programme vérifie que « lues = insérées + erreurs ».
      Sinon, il s'arrête et le lot n'est pas `SUCCEEDED`.

!!! tip "Sur un autre projet"
    Toute la mécanique se reprend : lot, paquets, savepoints, option `--check`, statuts.
    Tu ne changes que la liste des sources :

    ```python
    STRUCTURES = [
        Structure("telemetry", "datas/telemetry.csv", Telemetry),
        Structure("machine", "datas/machine.sql", Machine, table_sql="machine"),
        # … une ligne par table à charger
    ]
    ```

### 3.8 Produire le rapport du chargement

**But :** garder une trace lisible de chaque lot, que tu peux montrer sans ouvrir la base.

**Tu crées :** `bronze/report.py`. Il lit **le lot réellement chargé** dans PostgreSQL (pas les fichiers d'origine)
et écrit un fichier Markdown. Il n'écrit rien dans la base.

**Tu lances :**

```bash
make report
```

Sans précision, le rapport porte sur le dernier lot. Pour un lot précis :
`uv run --env-file .env python -m bronze.report --batch-id` suivi de l'identifiant du lot.

Les fichiers produits, dans `artifacts/bronze/` :

| Fichier                    | Contenu                                                                                                      | Créé par                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `rapport_<batch_id>.md`    | Par table : source, lignes lues / insérées / en erreur, contrôles, colonnes et types, statistiques, doublons | `make report`                            |
| `manifest_<batch_id>.json` | La « fiche d'identité » du lot : fichiers d'entrée et leurs empreintes, compteurs, versions des règles       | `make bronze`                            |
| `errors_<batch_id>.jsonl`  | Une ligne par erreur : source, numéro de ligne, catégorie. **Jamais la valeur**                              | `make bronze`, seulement en cas d'erreur |

Trois règles du rapport :

- les statistiques (minimum, maximum, moyenne, médiane) ne sont calculées que pour les colonnes `NUMBER` ;
- aucune valeur des colonnes personnelles n'est affichée ;
- le rapport se termine par les **décisions humaines** et par les **points à trancher en Silver**.

**Tu vérifies :** dans le rapport, pour `temperature_c` : 134 732 valeurs présentes, 894 vides, minimum 32, maximum 80,
moyenne 48,183, médiane 48,055. Pour `timestamp` : du 2025-06-01 00:00:00 au 2026-06-08 23:00:00.

!!! tip "Sur un autre projet"
    Ce rapport est la matière première des parties 5 et 6 du notebook d'examen, et sa dernière section
    (les points à trancher) alimente directement le journal de bord.

### 3.9 Contrôler avant de passer à la suite

**But :** ne pas construire l'étage Silver sur un Bronze faux.

| N°  | Contrôle                                                                                   | Résultat attendu                                                                              |
| --- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 1   | Les lignes comptées par lot dans chaque table = le résumé du lot                           | 135 626 / 1 245 / 15 / 115                                                                    |
| 2   | Fidélité : la valeur brute, les vides, les `NULL`                                          | `"46.348"` en texte ; 894 `""` conservés ; 90 `NULL` dans `maintenance`, aucun texte `"NULL"` |
| 3   | L'empreinte recalculée depuis la base = l'empreinte stockée                                | Identique. Et si on remplace `"001"` par `"1"`, elle change                                   |
| 4   | Une erreur volontaire : une ligne trop courte dans une **copie** du CSV, en mode `--check` | Statut `PARTIAL`, ligne signalée `csv_width` : pas de faux succès                             |

**On passe à Silver quand :** le rapport existe, les comptes sont cohérents, les erreurs sont visibles,
et les types proposés ont été relus.

> **Question à savoir traiter à l'oral : pourquoi une température absente ne doit-elle pas devenir `0` ?**
> Parce que 0 °C est une **vraie mesure**, et qu'elle est ici impossible (le minimum observé est 32 °C).
> Le modèle apprendrait une chute de température qui n'a jamais eu lieu. Une absence est une information :
> on la garde, puis Silver choisit une méthode et la justifie.

## 4. La suite (complétée à chaque fin de session)

| Étape                      | Prévue                           | Ce qu'on fera                                                                             | Pour comprendre                                         |
| -------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Silver : nettoyer et typer | 16/12/2026                       | Convertir les types, traiter les doublons et les vides, protéger les données personnelles | Fiche [08](08-pipeline-bronze-silver-gold.md), partie 3 |
| Découpage et baseline      | 16/12/2026                       | Couper les données par date, faire un premier modèle très simple                          | Fiche [03](03-fondamentaux-ml.md)                       |
| Features temporelles       | 17/12/2026                       | Créer des variables du type « moyenne des 6 dernières heures »                            | Fiche [08](08-pipeline-bronze-silver-gold.md), partie 4 |
| Gold v1                    | 17/12/2026                       | Figer le jeu d'entraînement et le versionner avec DVC                                     | Fiche [08](08-pipeline-bronze-silver-gold.md), partie 5 |
| Modèles                    | Sprint 2, du 06/01 au 15/01/2027 | Comparer des modèles, les entraîner, les évaluer                                          | Fiche [03](03-fondamentaux-ml.md)                       |
| Mise en service            | Sprint 3, du 02/02 au 26/02/2027 | API, Docker, tests automatiques                                                           | Fiche [06](06-environnement.md), partie 6.3             |
| Suivi et amélioration      | Sprint 4, du 01/03 au 09/03/2027 | Mesurer, surveiller, réentraîner                                                          | Fiche [06](06-environnement.md), partie 6.4             |

Les points que le rapport Bronze a déjà repérés pour l'étage Silver :

- 1 340 couples (machine, heure) présents plusieurs fois dans la télémétrie, avec des mesures un peu différentes ;
- 2 828 lignes de télémétrie avec au moins une mesure vide ;
- 3 colonnes personnelles à protéger dans les incidents : `operator_name`, `operator_badge`, `comment` ;
- des types proposés automatiquement qu'un humain doit encore confirmer (par exemple `shift`, `criticality`, `maintenance_type`).

## 5. Refaire tout ça sur un autre projet

### 5.1 Ce qui se garde, ce qui change

| Fichier                      | Tu reprends tel quel                              | Tu adaptes                          |
| ---------------------------- | ------------------------------------------------- | ----------------------------------- |
| Commandes `uv`, `.gitignore` | Tout                                              | La liste des bibliothèques          |
| `.env`, `docker-compose.yml` | La forme                                          | Les noms et les mots de passe       |
| `Makefile`                   | Les noms des cibles                               | Les noms des modules                |
| `bronze/models.py`           | `Base`, `IngestionBatch`, `TechnicalColumnsMixin` | Une classe par table source         |
| `alembic/env.py`             | Les 4 retouches                                   | Le nom du schéma                    |
| `bronze/sources.py`          | La lecture des CSV                                | Les autres formats de fichiers      |
| `bronze/infer.py`            | Les règles 1 à 8, l'empreinte, la complétude      | La table `DECISIONS`                |
| `bronze/ingest.py`           | Lot, paquets, savepoints, `--check`, statuts      | La liste `STRUCTURES`               |
| `bronze/report.py`           | La structure du rapport                           | Les colonnes personnelles à masquer |

### 5.2 L'ordre des commandes, du dossier vide au Bronze chargé

```bash
# 1. Le projet (étape 2.1)
uv init --no-package --python 3.15
uv add sqlalchemy "psycopg[binary]" alembic pandas sqlglot
uv add --dev ipykernel jupyterlab

# 2. La base (étapes 2.2 à 2.4) : écrire .docker/, .env et Makefile, puis
make db-up

# 3. Les tables (étapes 3.2 et 3.3) : écrire bronze/models.py, puis
uv run alembic init alembic
uv run --env-file .env alembic revision -m "create bronze tables"
make migrate

# 4. Les données (étapes 3.4 à 3.8) : écrire sources.py, infer.py, ingest.py, report.py, puis
make bronze-check
make bronze
make report
```

Sur un PC où le projet existe déjà (après un `git clone`) : `make install`, recréer le fichier `.env`,
puis `make db-up`, `make migrate` et `make bronze`.

> **À vérifier auprès d'AELION pour l'examen :** le jury relance-t-il ton notebook, et sur quelle machine ?
> Si oui, prévois un notebook qui tourne sans ta base PostgreSQL, ou explique clairement comment la recréer.

## 6. Journal des mises à jour

| Date       | Session                      | Ce qui a été ajouté                                                                        |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| 11/12/2026 | Sprint 1, séquences 05 et 06 | Création de la fiche : préparation du projet (partie 2) et étage Bronze complet (partie 3) |
