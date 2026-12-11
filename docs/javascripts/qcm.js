// QCM interactif : une question à la fois, mode entraînement ou examen blanc.
(function () {
  var EXAM_COUNT = 15;
  var EXAM_SECONDS = 45 * 60;
  var STORE_KEY = "qcm-indusense-best";
  var LETTERS = ["A", "B", "C", "D", "E"];

  // ---------- petits outils ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function mmss(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveBest(mode, pct) {
    var b = loadBest();
    if (b[mode] === undefined || pct > b[mode]) { b[mode] = pct; }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(b)); } catch (e) { /* navigateur privé */ }
    return b;
  }
  // Mélange aussi les réponses d'une question, en gardant la bonne.
  function prepare(item) {
    var order = shuffle(item.o.map(function (_, k) { return k; }));
    return {
      c: item.c, q: item.q, e: item.e,
      o: order.map(function (k) { return item.o[k]; }),
      a: order.indexOf(item.a),
      picked: null
    };
  }

  // ---------- état ----------
  var S = null;
  var timer = null;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  // ---------- écran 1 : accueil ----------
  function home(root) {
    stopTimer();
    var all = window.QCM_QUESTIONS || [];
    root.innerHTML = "";
    var card = el("div", "qz-card");
    card.appendChild(el("h2", "qz-title", "Choisis ton entraînement"));

    var best = loadBest();
    var bestTxt = "Meilleur score : entraînement " + (best.train !== undefined ? best.train + " %" : "—") +
      " · examen blanc " + (best.exam !== undefined ? best.exam + " %" : "—");
    card.appendChild(el("p", "qz-muted", bestTxt));

    // mode
    var modes = el("div", "qz-modes");
    var mode = "train";
    function modeBtn(id, title, desc) {
      var b = el("button", "qz-mode");
      b.type = "button";
      b.appendChild(el("strong", null, title));
      b.appendChild(el("span", null, desc));
      b.addEventListener("click", function () {
        mode = id;
        Array.prototype.forEach.call(modes.children, function (x) { x.classList.remove("is-on"); });
        b.classList.add("is-on");
        countRow.style.display = id === "exam" ? "none" : "";
      });
      if (id === mode) b.classList.add("is-on");
      modes.appendChild(b);
    }
    modeBtn("train", "Entraînement", "Correction et explication après chaque question");
    modeBtn("exam", "Examen blanc", EXAM_COUNT + " questions au hasard, 45 min, correction à la fin");
    card.appendChild(modes);

    // compétences
    card.appendChild(el("p", "qz-label", "Compétences"));
    var comps = el("div", "qz-chips");
    ["C1", "C2", "C4"].forEach(function (c) {
      var n = all.filter(function (x) { return x.c === c; }).length;
      var lab = el("label", "qz-chip");
      var inp = document.createElement("input");
      inp.type = "checkbox"; inp.value = c; inp.checked = true;
      lab.appendChild(inp);
      lab.appendChild(document.createTextNode(" " + c + " (" + n + ")"));
      comps.appendChild(lab);
    });
    card.appendChild(comps);

    // nombre
    var countRow = el("div");
    countRow.appendChild(el("p", "qz-label", "Nombre de questions"));
    var counts = el("div", "qz-chips");
    [10, 20, "Toutes"].forEach(function (n, i) {
      var lab = el("label", "qz-chip");
      var inp = document.createElement("input");
      inp.type = "radio"; inp.name = "qz-count"; inp.value = n; inp.checked = i === 0;
      lab.appendChild(inp);
      lab.appendChild(document.createTextNode(" " + n));
      counts.appendChild(lab);
    });
    countRow.appendChild(counts);
    card.appendChild(countRow);

    var go = el("button", "md-button md-button--primary qz-go", "Commencer");
    go.type = "button";
    var warn = el("p", "qz-warn");
    go.addEventListener("click", function () {
      var picked = Array.prototype.filter.call(comps.querySelectorAll("input"), function (x) { return x.checked; })
        .map(function (x) { return x.value; });
      if (!picked.length) { warn.textContent = "Coche au moins une compétence."; return; }
      var pool = shuffle(all.filter(function (x) { return picked.indexOf(x.c) !== -1; }));
      var n;
      if (mode === "exam") { n = EXAM_COUNT; }
      else {
        var v = counts.querySelector("input:checked").value;
        n = v === "Toutes" ? pool.length : Number(v);
      }
      start(root, mode, pool.slice(0, Math.min(n, pool.length)));
    });
    card.appendChild(go);
    card.appendChild(warn);
    root.appendChild(card);
  }

  // ---------- écran 2 : questions ----------
  function start(root, mode, list) {
    S = { mode: mode, list: list.map(prepare), i: 0, left: EXAM_SECONDS, answered: false };
    if (mode === "exam") {
      timer = setInterval(function () {
        S.left--;
        var t = root.querySelector(".qz-timer");
        if (t) { t.textContent = "⏱ " + mmss(S.left); if (S.left <= 300) t.classList.add("is-low"); }
        if (S.left <= 0) { finish(root); }
      }, 1000);
    }
    question(root);
  }

  function question(root) {
    var item = S.list[S.i];
    var total = S.list.length;
    S.answered = false;
    root.innerHTML = "";
    var card = el("div", "qz-card");

    var top = el("div", "qz-top");
    top.appendChild(el("span", "qz-tag", item.c));
    top.appendChild(el("span", "qz-count", "Question " + (S.i + 1) + " / " + total));
    if (S.mode === "exam") { top.appendChild(el("span", "qz-timer", "⏱ " + mmss(S.left))); }
    card.appendChild(top);

    var bar = el("div", "qz-bar");
    var fill = el("div", "qz-fill");
    fill.style.width = Math.round((S.i / total) * 100) + "%";
    bar.appendChild(fill);
    card.appendChild(bar);

    card.appendChild(el("h2", "qz-question", item.q));

    var opts = el("div", "qz-opts");
    var feedback = el("div", "qz-feedback");
    var next = el("button", "md-button md-button--primary qz-next", S.i + 1 < total ? "Question suivante" : "Voir mon résultat");
    next.type = "button";
    next.disabled = true;

    item.o.forEach(function (txt, k) {
      var b = el("button", "qz-opt");
      b.type = "button";
      b.appendChild(el("span", "qz-letter", LETTERS[k]));
      b.appendChild(el("span", null, txt));
      b.addEventListener("click", function () {
        if (S.answered) { return; }
        item.picked = k;
        if (S.mode === "train") {
          S.answered = true;
          Array.prototype.forEach.call(opts.children, function (x, j) {
            x.disabled = true;
            if (j === item.a) { x.classList.add("is-good"); }
            else if (j === k) { x.classList.add("is-bad"); }
          });
          var ok = k === item.a;
          feedback.className = "qz-feedback " + (ok ? "is-good" : "is-bad");
          feedback.textContent = (ok ? "Bonne réponse ! " : "Raté. Bonne réponse : « " + item.o[item.a] + " ». ") + item.e;
        } else {
          Array.prototype.forEach.call(opts.children, function (x) { x.classList.remove("is-picked"); });
          b.classList.add("is-picked");
        }
        next.disabled = false;
        next.focus();
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    card.appendChild(feedback);

    var actions = el("div", "qz-actions");
    var quit = el("button", "md-button qz-quit", "Abandonner");
    quit.type = "button";
    quit.addEventListener("click", function () { home(root); });
    next.addEventListener("click", function () {
      if (S.i + 1 < total) { S.i++; question(root); } else { finish(root); }
    });
    actions.appendChild(quit);
    actions.appendChild(next);
    card.appendChild(actions);
    root.appendChild(card);
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- écran 3 : résultats ----------
  function finish(root) {
    stopTimer();
    var list = S.list;
    var good = list.filter(function (x) { return x.picked === x.a; }).length;
    var pct = Math.round((good / list.length) * 100);
    var best = saveBest(S.mode, pct);
    root.innerHTML = "";
    var card = el("div", "qz-card");

    card.appendChild(el("p", "qz-muted", S.mode === "exam" ? "Résultat de l'examen blanc" : "Résultat de l'entraînement"));
    var big = el("div", "qz-score " + (pct >= 70 ? "is-good" : "is-bad"), pct + " %");
    card.appendChild(big);
    card.appendChild(el("p", "qz-summary", good + " bonnes réponses sur " + list.length + ". " +
      (pct >= 70 ? "Au-dessus du seuil de 70 % de la certification. Bravo !" : "Sous le seuil de 70 % : relis les fiches puis recommence.")));
    card.appendChild(el("p", "qz-muted", "Ton meilleur score dans ce mode : " + best[S.mode] + " %"));

    // détail par compétence
    var table = el("table", "qz-table");
    var thead = el("thead");
    var hr = el("tr");
    ["Compétence", "Bonnes réponses", "Taux"].forEach(function (h) { var th = el("th", null, h); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = el("tbody");
    ["C1", "C2", "C4"].forEach(function (c) {
      var mine = list.filter(function (x) { return x.c === c; });
      if (!mine.length) { return; }
      var ok = mine.filter(function (x) { return x.picked === x.a; }).length;
      var tr = el("tr");
      var th = el("th", null, c); th.scope = "row"; tr.appendChild(th);
      tr.appendChild(el("td", null, ok + " / " + mine.length));
      tr.appendChild(el("td", null, Math.round(ok / mine.length * 100) + " %"));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    card.appendChild(table);

    // erreurs
    var wrong = list.filter(function (x) { return x.picked !== x.a; });
    if (wrong.length) {
      card.appendChild(el("h3", "qz-sub", "À revoir (" + wrong.length + ")"));
      wrong.forEach(function (x) {
        var box = el("div", "qz-review");
        box.appendChild(el("p", "qz-review-q", "[" + x.c + "] " + x.q));
        box.appendChild(el("p", "qz-review-you", "Ta réponse : " + (x.picked === null ? "aucune" : x.o[x.picked])));
        box.appendChild(el("p", "qz-review-ok", "Bonne réponse : " + x.o[x.a]));
        box.appendChild(el("p", "qz-review-e", x.e));
        card.appendChild(box);
      });
    } else {
      card.appendChild(el("p", "qz-summary", "Aucune erreur !"));
    }

    var actions = el("div", "qz-actions");
    var again = el("button", "md-button md-button--primary", "Recommencer");
    again.type = "button";
    again.addEventListener("click", function () { home(root); });
    actions.appendChild(again);
    if (wrong.length) {
      var redo = el("button", "md-button", "Refaire seulement mes erreurs");
      redo.type = "button";
      redo.addEventListener("click", function () {
        var originals = wrong.map(function (x) {
          return { c: x.c, q: x.q, e: x.e, o: x.o.slice(), a: x.a };
        });
        start(root, "train", shuffle(originals));
      });
      actions.appendChild(redo);
    }
    card.appendChild(actions);
    root.appendChild(card);
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function init() {
    var root = document.getElementById("qcm");
    if (root) { home(root); }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
  else { init(); }
})();
