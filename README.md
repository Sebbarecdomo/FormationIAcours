# Formation IA — Fiches de cours

Fiches de révision du parcours « Concevoir et implémenter une solution d'IA » (projet fil rouge InduSense 4.0),
avec un QCM interactif.

**Site :** https://sebbarecdomo.github.io/FormationIAcours/

> **Contenu produit par une IA générative.** Il peut contenir des erreurs : en cas de doute,
> vérifier auprès du formateur ou dans les documents officiels.

## Organisation

- `docs/` : les fiches, numérotées de 01 à 11 dans l'ordre du menu, et le QCM (`qcm.md`).
- `docs/09-projet-pas-a-pas.md` : la recette du projet de bout en bout, **à compléter à la fin de chaque session**
  (une ligne dans son « Journal des mises à jour »).
- `mkdocs.yml` : le menu, et les redirections des anciennes adresses vers les nouvelles.
- `overrides/main.html` : le bandeau affiché en haut de toutes les pages.

Ajouter une fiche : créer `docs/NN-nom.md`, l'ajouter dans `nav` (fichier `mkdocs.yml`) et dans le tableau de `docs/index.md`.

## Voir le site sur son PC

```bash
uvx --with mkdocs-material --with mkdocs-redirects mkdocs serve
```

Puis ouvrir http://127.0.0.1:8000 dans le navigateur.

## Publier

Chaque `git push` sur `main` reconstruit et publie le site automatiquement (GitHub Actions).
