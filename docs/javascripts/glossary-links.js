// Rend cliquables les mots définis dans la fiche « Définitions des termes ».
// - Sur la page des définitions : donne un identifiant à chaque ligne (ex. #t-overfitting).
// - Sur les autres pages : la 1re apparition de chaque terme devient un lien vers sa définition,
//   avec la définition en infobulle. Rien à maintenir à la main : ajouter une ligne au tableau suffit.
(function () {
  // Morceau de l'adresse de la fiche des définitions (sans son numéro, pour survivre à une renumérotation).
  var PAGE = "definitions";
  // Alias trop ambigus pour être liés automatiquement (mots courants, ou mots qui ont un autre sens ailleurs).
  var EXCLUDE = ["article 5", "article 50", "7 principes", "modèle", "uv", "seuil", "cible", "api", "test", "split train",
    "interdit", "transparence", "exactitude", "surveillance", "minimal", "rappel"];
  var SKIP = "a, code, pre, h1, h2, h3, h4, h5, h6, script, style, button, label, .headerlink, #qcm, .md-nav, .gl-skip";

  function slug(s) {
    return "t-" + s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Lit les tableaux de la page des définitions : [{ id, def, aliases[] }]
  function readTerms(doc) {
    var out = [];
    doc.querySelectorAll("article table tbody tr").forEach(function (tr) {
      var strong = tr.cells[0] && tr.cells[0].querySelector("strong");
      if (!strong || !tr.cells[1]) { return; }
      var name = strong.textContent.trim();
      var main = name.replace(/\s*\(.*\)\s*$/, "");
      var paren = (name.match(/\(([^)]*)\)/) || [])[1] || "";
      var aliases = main.split(" / ");
      paren.split(/,| \/ /).forEach(function (p) {
        p = p.trim();
        if (p && !/^article/i.test(p) && !/ (de|des|du)$/.test(p)) { aliases.push(p); }
      });
      aliases = aliases.map(function (a) { return a.trim(); }).filter(function (a) {
        return a.length >= 3 && EXCLUDE.indexOf(a.toLowerCase()) === -1;
      });
      if (aliases.length) {
        out.push({ id: slug(name), def: tr.cells[1].textContent.trim(), aliases: aliases });
      }
    });
    return out;
  }

  // Sur la page des définitions : ancres sur chaque ligne.
  function tagRows() {
    document.querySelectorAll("article table tbody tr").forEach(function (tr) {
      var strong = tr.cells[0] && tr.cells[0].querySelector("strong");
      if (strong) { tr.id = slug(strong.textContent.trim()); }
    });
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) { target.classList.add("gl-target"); target.scrollIntoView({ block: "center" }); }
    }
  }

  function textNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue.trim()) { return NodeFilter.FILTER_REJECT; }
        return n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [], n;
    while ((n = walker.nextNode())) { list.push(n); }
    return list;
  }

  // Lie la 1re apparition de chaque terme (alias les plus longs d'abord).
  function linkTerms(root, terms, base) {
    var items = [];
    terms.forEach(function (t) { t.aliases.forEach(function (a) { items.push({ alias: a, term: t }); }); });
    items.sort(function (x, y) { return y.alias.length - x.alias.length; });
    var done = {};
    items.forEach(function (it) {
      if (done[it.term.id]) { return; }
      var re = new RegExp("(^|[^\\p{L}\\p{N}_])(" + escapeRe(it.alias) + ")(?![\\p{L}\\p{N}_])", "iu");
      var nodes = textNodes(root);
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i], m = re.exec(node.nodeValue);
        if (!m) { continue; }
        var start = m.index + m[1].length;
        var word = node.splitText(start);
        word.splitText(m[2].length);
        var a = document.createElement("a");
        a.className = "gl-link";
        a.href = base + "#" + it.term.id;
        a.title = it.term.def;
        word.parentNode.replaceChild(a, word);
        a.appendChild(word);
        done[it.term.id] = true;
        return;
      }
    });
  }

  function init() {
    var root = document.querySelector("article.md-content__inner");
    if (!root) { return; }
    if (location.pathname.indexOf(PAGE) !== -1) { tagRows(); return; }
    var nav = document.querySelector('a[href*="' + PAGE + '"]');
    if (!nav || !window.fetch) { return; }
    var base = nav.href.split("#")[0];
    fetch(base).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      linkTerms(root, readTerms(doc), base);
    }).catch(function () { /* hors ligne : on laisse le texte tel quel */ });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
  else { init(); }
})();
