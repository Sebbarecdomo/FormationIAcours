// QCM interactif : une réponse par question, correction et score.
(function () {
  var QUESTIONS = [
    // ---- C1 : choisir un jeu de données pertinent
    { c: "C1", q: "On veut prédire les pannes. Quelle colonne est la plus risquée à utiliser comme feature ?",
      o: ["La température", "L'âge de la machine", "Le type de maintenance réalisée après l'incident", "L'équipe de travail"], a: 2,
      e: "Elle n'est connue qu'APRÈS la panne : c'est du data leakage (fuite d'information du futur)." },
    { c: "C1", q: "Un dataset contient 99 % de « pas de panne ». Quelle métrique est trompeuse ?",
      o: ["Le recall", "L'accuracy", "La precision", "Le F1-score"], a: 1,
      e: "Un modèle qui répond toujours « pas de panne » obtient 99 % d'accuracy sans détecter aucune panne." },
    { c: "C1", q: "Pourquoi demander le planning de production au métier ?",
      o: ["Pour calculer la température moyenne", "Pour distinguer un arrêt prévu d'une vraie panne", "Pour connaître le nom des opérateurs", "Pour encoder la criticité"], a: 1,
      e: "Une machine arrêtée exprès n'est pas en panne : sans le planning, la cible est mal définie." },
    { c: "C1", q: "Qu'est-ce qu'un data dictionary ?",
      o: ["Un dictionnaire Python", "La liste des mots du glossaire", "Un tableau qui décrit chaque colonne : nom, type, unité, sens, source", "Un fichier de mots de passe"], a: 2,
      e: "Il documente chaque colonne du dataset. C'est un livrable du Sprint 1." },
    { c: "C1", q: "Dans InduSense, une « alarme capteur » est-elle une panne ?",
      o: ["Oui, toujours", "Non : c'est le capteur qui a un souci, pas la machine", "Oui, si la sévérité est 5", "Seulement la nuit"], a: 1,
      e: "Règle retenue en cours : une panne = une machine arrêtée de manière non prévue." },
    { c: "C1", q: "Pourquoi ne pas utiliser directement la colonne « sévérité » ?",
      o: ["Elle est vide", "Elle est subjective : deux opérateurs noteraient différemment", "Elle est en texte", "Elle est personnelle"], a: 1,
      e: "La sévérité est notée par l'opérateur : elle dépend de la personne, pas seulement de la machine." },
    { c: "C1", q: "La télémétrie contient 1 346 lignes en double (même machine, même heure) aux valeurs presque identiques. Que faire ?",
      o: ["Les supprimer en Bronze", "Les garder telles quelles jusqu'au modèle", "Choisir une règle en Silver (1re ligne, moyenne…) et la justifier", "Supprimer toute la machine"], a: 2,
      e: "Bronze garde tout. C'est en Silver qu'on décide, et on justifie le choix dans le notebook." },
    // ---- C2 : risques éthiques et cadre légal
    { c: "C2", q: "Combien de principes compte l'article 5 du RGPD ?",
      o: ["3", "5", "7", "10"], a: 2,
      e: "Licéité/loyauté/transparence, finalité, minimisation, exactitude, conservation, intégrité/confidentialité, responsabilité." },
    { c: "C2", q: "Quel principe oblige à pouvoir PROUVER qu'on respecte les autres ?",
      o: ["La minimisation", "L'exactitude", "La responsabilité (accountability)", "La finalité"], a: 2,
      e: "Respecter ne suffit pas : il faut des preuves (fiches de données et de modèle, tests, traces)." },
    { c: "C2", q: "Le consentement est-il obligatoire pour traiter des données personnelles ?",
      o: ["Oui, toujours", "Non, c'est une base légale parmi d'autres (article 6)", "Seulement pour les salariés", "Seulement en IA"], a: 1,
      e: "Le consentement est une des bases légales possibles, pas la seule." },
    { c: "C2", q: "Remplacer le badge d'un opérateur par SHA256(badge + sel), c'est…",
      o: ["Une anonymisation : le RGPD ne s'applique plus", "Une pseudonymisation : c'est encore une donnée personnelle", "Un chiffrement réversible", "Une suppression"], a: 1,
      e: "Le même badge donne toujours le même code : on peut suivre la personne. Le plus sûr : supprimer la colonne." },
    { c: "C2", q: "Les données collectées pour prévoir les pannes peuvent-elles servir à classer les techniciens ?",
      o: ["Oui, puisqu'elles existent déjà", "Non, pas sans nouveau cadre : c'est une autre finalité", "Oui, si on les anonymise à moitié", "Oui, si le DPO est absent"], a: 1,
      e: "Principe de limitation des finalités : on ne réutilise pas pour un autre but." },
    { c: "C2", q: "Selon l'IA Act, une IA qui évalue la performance des salariés est classée…",
      o: ["Risque minimal", "Risque limité", "Risque élevé", "Interdite dans tous les cas"], a: 2,
      e: "Évaluer des travailleurs = risque élevé : documentation, contrôle humain, qualité des données." },
    { c: "C2", q: "Un chatbot doit indiquer qu'il est une IA. À quel niveau de l'IA Act cela correspond-il ?",
      o: ["Inacceptable", "Élevé", "Limité (obligation de transparence)", "Minimal"], a: 2,
      e: "Risque limité : l'obligation principale est la transparence." },
    { c: "C2", q: "Un technicien écrit « Jean était absent lors de la panne ». Quelle est la meilleure correction ?",
      o: ["Exporter le commentaire tel quel", "Remplacer le texte libre par un fait machine structuré", "Mettre le commentaire en majuscules", "Ajouter le badge de Jean"], a: 1,
      e: "Minimisation : la présence de Jean ne sert pas à prédire une panne." },
    // ---- C4 : choisir un modèle avec méthode
    { c: "C4", q: "Pourquoi ne pas mélanger au hasard la télémétrie avant le découpage train/test ?",
      o: ["C'est trop lent", "Le modèle apprendrait sur le futur", "Ça supprime des colonnes", "Ça change les unités"], a: 1,
      e: "Avec des données dans le temps, on coupe par date (TimeSeriesSplit)." },
    { c: "C4", q: "98 % de réussite à l'entraînement, 60 % au test : diagnostic ?",
      o: ["Underfitting", "Overfitting", "Data drift", "Tout va bien"], a: 1,
      e: "Le modèle a appris par cœur au lieu de comprendre." },
    { c: "C4", q: "À quoi sert une baseline ?",
      o: ["À stocker les données", "À servir de point de comparaison simple", "À remplacer le modèle final", "À normaliser les variables"], a: 1,
      e: "Un modèle complexe qui ne bat pas la baseline n'apporte rien." },
    { c: "C4", q: "Sur quelles données doit-on « apprendre » le StandardScaler et la PCA ?",
      o: ["Sur tout le dataset", "Sur le jeu de test", "Sur le jeu d'entraînement seulement", "Sur les données Bronze"], a: 2,
      e: "Sinon les moyennes du test « fuient » dans l'entraînement : c'est une fuite de données." },
    { c: "C4", q: "Quel modèle est le plus facile à expliquer à un responsable d'atelier ?",
      o: ["Un réseau de neurones profond", "Un arbre de décision", "Une forêt de 500 arbres", "Une PCA"], a: 1,
      e: "Un arbre se lit comme des règles : « si température > 80 alors… »." }
  ];

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render(root, list) {
    root.innerHTML = "";
    var form = el("form", "qcm-form");
    list.forEach(function (item, i) {
      var box = el("fieldset", "qcm-q");
      var legend = el("legend");
      legend.appendChild(el("span", "qcm-tag", item.c));
      legend.appendChild(document.createTextNode(" " + (i + 1) + ". " + item.q));
      box.appendChild(legend);
      item.o.forEach(function (opt, k) {
        var label = el("label", "qcm-opt");
        var input = document.createElement("input");
        input.type = "radio"; input.name = "q" + i; input.value = k;
        label.appendChild(input);
        label.appendChild(document.createTextNode(" " + opt));
        box.appendChild(label);
      });
      box.appendChild(el("p", "qcm-expl"));
      form.appendChild(box);
    });

    var bar = el("div", "qcm-bar");
    var check = el("button", "md-button md-button--primary", "Corriger");
    check.type = "submit";
    var again = el("button", "md-button", "Mélanger et recommencer");
    again.type = "button";
    var score = el("p", "qcm-score");
    bar.appendChild(check); bar.appendChild(again);
    form.appendChild(bar);
    form.appendChild(score);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var good = 0;
      list.forEach(function (item, i) {
        var box = form.querySelectorAll(".qcm-q")[i];
        var picked = form.querySelector('input[name="q' + i + '"]:checked');
        var ok = picked && Number(picked.value) === item.a;
        if (ok) good++;
        box.classList.remove("qcm-ok", "qcm-ko");
        box.classList.add(ok ? "qcm-ok" : "qcm-ko");
        box.querySelector(".qcm-expl").textContent =
          (ok ? "Bonne réponse. " : "Réponse attendue : « " + item.o[item.a] + " ». ") + item.e;
      });
      var pct = Math.round((good / list.length) * 100);
      score.textContent = "Score : " + good + " / " + list.length + " (" + pct + " %). " +
        (pct >= 70 ? "Au-dessus du seuil de 70 % : bravo !" : "Sous le seuil de 70 % : relis les fiches et recommence.");
      score.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    again.addEventListener("click", function () {
      render(root, shuffle(QUESTIONS));
      root.scrollIntoView({ behavior: "smooth" });
    });
  }

  function init() {
    var root = document.getElementById("qcm");
    if (root) render(root, QUESTIONS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
