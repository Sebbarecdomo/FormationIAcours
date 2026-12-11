# 06 — Environnement technique

> **En clair :** un projet Python a besoin d'une version de Python et de bibliothèques (pandas, SQLAlchemy…).
> **uv** installe tout ça dans un dossier `.venv` (environnement virtuel) **propre au projet**,
> pour que tes projets ne se mélangent pas entre eux.

## 1. Poste (vérifié le 10/12/2026)

Windows 11 · Chocolatey (installe des logiciels en ligne de commande) · Docker Desktop (lance PostgreSQL dans un conteneur)
· VS Code · uv · Git · Discord.

## 2. Les fichiers importants du projet

| Fichier           | Rôle                                                                      | Dans Git ?    |
| ----------------- | ------------------------------------------------------------------------- | ------------- |
| `pyproject.toml`  | La **liste de courses** : le nom du projet et les bibliothèques demandées | ✅ oui        |
| `uv.lock`         | Le **ticket de caisse** : les versions **exactes** installées             | ✅ oui        |
| `.python-version` | La version de Python (ici 3.15)                                           | ✅ oui        |
| `.venv/`          | Les bibliothèques installées (lourd, se recrée)                           | ❌ non        |
| `.env`            | Les mots de passe (base de données…)                                      | ❌ **jamais** |
| `datas/`          | Les fichiers sources (contiennent des noms d'opérateurs)                  | ❌ non        |
| `Makefile`        | Les raccourcis de commandes (`make migrate`, `make bronze`…)              | ✅ oui        |
| `.docker/`        | Le montage Docker de la base PostgreSQL (un dépôt séparé)                 | ❌ non        |
| `artifacts/`      | Les rapports générés par le projet (ils se recréent)                      | ❌ non        |

> La carte complète du projet, fichier par fichier, est dans la fiche [09 — Projet pas à pas](09-projet-pas-a-pas.md), partie 1.3.

## 3. Créer le projet (une seule fois)

Les notes de cours oublient `uv init` : sans `pyproject.toml`, `uv add` échoue.

```bash
uv init --no-package --python 3.15        # crée pyproject.toml, .python-version, .gitignore et le dépôt Git
uv add --dev ipykernel jupyterlab         # crée .venv et installe les outils notebook
uv add pandas sqlalchemy alembic          # ajoute des bibliothèques au projet
```
- `--no-package` : un projet simple (des scripts et un notebook), pas une bibliothèque à distribuer.
  Sans cette option, uv crée en plus un dossier `src/` dont on n'a pas besoin ici.
- `--python 3.15` : écrit la version dans `.python-version`. Si Python 3.15 manque sur le PC : `uv python install 3.15`.
- `--dev` : outil pour **toi** (Jupyter), pas nécessaire pour faire tourner le projet en production.
- `uv venv` est facultatif : `uv add` et `uv sync` créent `.venv` automatiquement.

## 4. Au quotidien

```bash
uv sync                          # remet l'environnement à jour d'après uv.lock (après un git pull)
uv run jupyter lab               # lance Jupyter dans le navigateur
uv run python mon_script.py      # lance un script avec le bon Python
```
- `uv run` = « lance cette commande **dans** l'environnement du projet ». Pas besoin d'activer `.venv`.
- Dans VS Code : ouvrir le notebook, puis **Select Kernel** → choisir `.venv`.

## 5. Changer de machine

```bash
git clone <url-du-depot>
cd <dossier>
uv sync          # recrée exactement le même environnement
```

## 6. Outils par sprint

Les outils en **gras** sont ceux que tu utiliseras le plus.

### 6.1 Sprint 1 — Données

| Outil                        | Sert à                                                  |
| ---------------------------- | ------------------------------------------------------- |
| **pandas**                   | Manipuler des tableaux de données                       |
| **SQLAlchemy / Alembic**     | Créer et faire évoluer la base de données               |
| **ydata-profiling**          | Rapport automatique sur un jeu de données               |
| **Pandera**                  | Vérifier qu'un tableau respecte des règles              |
| **pytest**                   | Écrire des tests                                        |
| **scikit-learn**             | Machine Learning classique                              |
| **imbalanced-learn (SMOTE)** | Équilibrer les classes rares                            |
| **DVC**                      | Versionner les données                                  |
| **MLflow**                   | Suivre les expériences                                  |
| **loguru**                   | Écrire des logs lisibles                                |
| Prefect                      | Enchaîner les étapes d'un pipeline                      |
| Mermaid                      | Dessiner des schémas en texte                           |
| ydata-synthetic              | Générer des données synthétiques                        |
| diffprivlib                  | Protéger la vie privée (confidentialité différentielle) |
| fairlearn                    | Mesurer l'équité d'un modèle                            |
| sktime                       | Séries temporelles                                      |

### 6.2 Sprint 2 — Modèles

| Outil                  | Sert à                                     |
| ---------------------- | ------------------------------------------ |
| **scikit-learn**       | Modèles classiques                         |
| **TensorFlow / Keras** | Réseaux de neurones                        |
| **SHAP**               | Expliquer les prédictions                  |
| **Optuna**             | Régler les hyperparamètres automatiquement |
| **MLflow**             | Tracking + registre de modèles             |
| **Evidently**          | Détecter la dérive                         |
| Albumentations         | Augmenter des images                       |
| TensorBoard            | Visualiser un entraînement                 |
| CodeCarbon             | Mesurer l'énergie consommée                |
| Pydantic               | Valider des données d'entrée               |

### 6.3 Sprint 3 — Industrialisation

| Outil                 | Sert à                                         |
| --------------------- | ---------------------------------------------- |
| **FastAPI / Uvicorn** | Exposer le modèle en API                       |
| **Docker Compose**    | Lancer plusieurs services ensemble             |
| **pytest**            | Tests                                          |
| **GitHub Actions**    | Lancer les tests automatiquement à chaque push |
| Ruff / Black          | Style et qualité du code                       |
| Makefile              | Raccourcis de commandes                        |
| Trivy                 | Chercher les failles de sécurité               |
| pydantic-settings     | Gérer la configuration                         |
| Prefect               | Orchestration                                  |
| Prometheus / Grafana  | Surveiller l'application (monitoring)          |
| Locust / k6           | Tests de charge                                |

### 6.4 Sprint 4 — Exploitation

| Outil                  | Sert à                                      |
| ---------------------- | ------------------------------------------- |
| **MLflow / DVC**       | Suivi des versions de modèles et de données |
| Locust / k6            | Tests de charge                             |
| CodeCarbon             | Impact énergétique                          |
| AWS / GCP / Azure ML   | Déployer dans le cloud                      |
| API OpenAI / Anthropic | Utiliser un grand modèle de langage         |
| LangChain              | Construire des applications avec un LLM     |
| sentence-transformers  | Transformer du texte en vecteurs            |
| FAISS / ChromaDB       | Recherche sémantique                        |
