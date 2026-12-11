# 04 — Projet fil rouge : InduSense 4.0

> **En clair :** une usine de boulons a 15 machines. Quand une machine tombe en panne sans prévenir,
> la production s'arrête et ça coûte cher. On veut un modèle qui **prévient avant** la panne,
> pour que les techniciens interviennent à temps.

## 1. Contexte métier

- Fabricant de **boulons sur mesure**, avec un procédé **breveté de frappe à froid** : le métal est déformé sans être chauffé, ce qui garde sa solidité.
- **15 machines**, qui tournent presque en continu.
- **Sprint 1-2 :** prévoir les pannes. **Sprint 2 :** contrôle visuel des défauts (vision par ordinateur).

## 2. Les 4 sources de données

| Fichier                       | C'est quoi ?                                      | Volume                      |
| ----------------------------- | ------------------------------------------------- | --------------------------- |
| `telemetry.csv`               | Les **capteurs** des machines, 1 mesure par heure | 135 626 lignes × 7 colonnes |
| `releves_incidents.csv`       | Le **cahier d'incidents** des opérateurs          | 1 245 lignes × 18 colonnes  |
| `machine.sql` → `machine`     | La **fiche d'identité** de chaque machine         | 15 lignes × 8 colonnes      |
| `machine.sql` → `maintenance` | Les **interventions** des techniciens             | 115 lignes × 9 colonnes     |

### 2.1 Détail des colonnes

| Fichier             | Colonne(s)                                         | Contenu                                                     |
| ------------------- | -------------------------------------------------- | ----------------------------------------------------------- |
| `telemetry`         | `machine_id`, `timestamp`                          | Quelle machine, à quelle heure                              |
|                     | `temperature_c`                                    | Température (°C)                                            |
|                     | `pressure_bar`                                     | Pression (bar)                                              |
|                     | `voltage_mean_v`                                   | Tension moyenne (V)                                         |
|                     | `rotation_mean_rpm`                                | Vitesse de rotation (tours/min)                             |
|                     | `pieces_produced`                                  | Pièces produites dans l'heure                               |
| `releves_incidents` | `incident_id`, `date`, `time`, `machine_id`        | Quel incident, quand, sur quelle machine                    |
|                     | `operator_name`, `operator_badge`                  | ⚠️ Données **personnelles**                                 |
|                     | `severity`                                         | Gravité de 2 à 5, notée par l'opérateur                     |
|                     | `comment`                                          | Texte libre                                                 |
|                     | `shift`                                            | Équipe : matin / après-midi / nuit                          |
|                     | `type_*` (9 colonnes)                              | Type d'incident, 0 ou 1                                     |
| `machine`           | `machine_code`, `model`                            | Identifiant et modèle                                       |
|                     | `commissioning_date`                               | Date de mise en service                                     |
|                     | `max_daily_capacity`, `max_hourly_capacity_pieces` | Capacités maximales                                         |
|                     | `production_line`, `location`, `criticality`       | Ligne, atelier, criticité                                   |
| `maintenance`       | `maintenance_id`, `machine_code`, `maintenance_at` | Quelle intervention, où, quand                              |
|                     | `maintenance_type`                                 | `proactive` (90, programmée) ou `reactive` (25, en urgence) |
|                     | `action_type`, `component`, `description`          | Ce qui a été fait, sur quelle pièce                         |
|                     | `related_incident_id`                              | Lien vers l'incident d'origine                              |
|                     | `duration_hours`                                   | Durée de l'intervention (h)                                 |

Période : **01/06/2025 → 08/06/2026** (un peu plus d'un an).

> **Rapport de taille :** 15 machines × 8 952 heures = **134 280 heures-machine**, contre 1 245 incidents.
> Les incidents représentent **moins de 1 %** des heures : c'est un problème **déséquilibré**. Relis le piège de l'accuracy dans la fiche [03 — Fondamentaux ML](03-fondamentaux-ml.md).

## 3. Ce qui cloche dans les données (vérifié le 11/12/2026)

- **Doublons :** 1 346 lignes en trop ont le même couple `machine_id + timestamp`
  (1 340 couples sont concernés : 1 334 présents 2 fois et 6 présents 3 fois).
  135 626 − 1 346 = 134 280 : exactement **une ligne par machine et par heure** une fois les doublons retirés.
  Les valeurs des doublons ne sont **pas identiques** mais très proches (écart moyen ≈ 0,02 °C, max 0,09).
  → Ça ressemble à une **double émission** du capteur. **Décision à prendre et justifier en Silver :** garder la première ? la moyenne ?
- **Valeurs manquantes** (cases vides) dans la télémétrie : `temperature_c` 894, `pressure_bar` 995, `rotation_mean_rpm` 958.
  Tension et pièces produites : 0.
- **Incidents multi-types :** 15 incidents ont 2 types cochés à la fois. Les 1 230 autres en ont un seul.
- **Variables catégorielles** (du texte, pas des nombres) : 4 modèles (`InduPress-X1/X2/X3/Z1`), 3 lignes, 3 ateliers,
  criticité LOW/MEDIUM/HIGH. Un modèle ne comprend que des nombres, il faudra les **encoder** (les transformer en nombres).

Répartition des types d'incident (pour info) : alarme capteur 215 · bruit mécanique 207 · défaut qualité 181 ·
vibration 179 · baisse pression 168 · surconsommation 149 · surchauffe 134 · arrêt d'urgence 19 · blocage mécanique 8.

## 4. Règles métier retenues en cours

**Une panne = une machine arrêtée de manière non prévue.**
- Une **alarme capteur** n'est **pas** une panne : c'est le capteur qui a un souci, pas la machine (`type_alarme_capteur` ≠ panne).
- Pense aussi à la table `maintenance` : une intervention `reactive` (en urgence) est un bon indice de vraie panne.

**Sévérité : ne pas l'utiliser directement.** C'est une note de 2 à 5 donnée par l'opérateur, donc **subjective** :
deux opérateurs noteraient le même incident différemment. Elle sera probablement retirée du Gold.

**Données personnelles à exclure :** `operator_name` (nom) et `operator_badge` (badge).
- **RGPD, principe de minimisation :** on ne garde que les données **nécessaires** au but. Le nom d'un opérateur n'aide pas à prédire une panne.
- **Éviter les biais :** le modèle doit juger **l'état de la machine**, pas devenir un outil de surveillance des employés.
- ⚠️ **Pseudonymiser ≠ anonymiser.** Remplacer un nom par un code (`OP-017`) reste une donnée personnelle au sens du RGPD,
  car on peut retrouver la personne avec la table de correspondance. Supprimer la colonne, c'est plus sûr.
- Les **commentaires libres** peuvent aussi contenir des noms : à vérifier.
- Les 7 principes du RGPD appliqués au projet, et le niveau de risque IA Act d'InduSense : fiche [05 — RGPD et IA Act](05-rgpd-ia-act.md).

## 5. Informations manquantes à demander au métier

- Planning de production et commandes clients (une machine arrêtée exprès n'est pas en panne)
- Seuils constructeur des capteurs (à partir de quelle température c'est dangereux ?)
- Durée réelle des arrêts (on n'a que la durée de la maintenance)
- Quel modèle de machine fait quelle opération, et dans quel ordre sont les machines sur la ligne
- Résultats du contrôle qualité, historique plus ancien
- **Coût d'une panne** et **coût d'une intervention inutile**, pour régler le seuil du modèle

## 6. KPI cibles (à chiffrer avec le métier)

| KPI                        | Question                                                   | Mesure                       |
| -------------------------- | ---------------------------------------------------------- | ---------------------------- |
| Pannes détectées à temps   | « On rate combien de pannes ? »                            | Recall                       |
| Taux de fausses alertes    | « On dérange les techniciens pour rien combien de fois ? » | 1 − Precision                |
| Délai d'anticipation moyen | « On prévient combien de temps avant ? »                   | heures entre alerte et panne |
