(function () {
  "use strict";

  var DATA = window.DATA;
  var view = document.getElementById("view");
  var backLink = document.querySelector(".back");
  var bySlug = {};
  DATA.scenarios.forEach(function (s) { bySlug[s.slug] = s; });

  document.getElementById("disclaimer").textContent = DATA.meta.disclaimer;
  document.getElementById("updated").textContent = DATA.meta.updated;

  /* ---------- helpers ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Escape first, then wrap matches of `q` in <mark>.
  function highlight(s, q) {
    var out = esc(s);
    if (!q) return out;
    var needle = esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return out.replace(new RegExp(needle, "gi"), function (m) {
      return "<mark>" + m + "</mark>";
    });
  }

  function phraseHTML(p, q) {
    return (
      '<article class="phrase">' +
      '<p class="ja" lang="ja">' + highlight(p.ja, q) + "</p>" +
      '<p class="romaji">' + highlight(p.romaji, q) + "</p>" +
      '<p class="en">' + highlight(p.en, q) + "</p>" +
      '<button class="speak" type="button" data-say="' + esc(p.ja) +
      '" aria-label="Hear ' + esc(p.romaji) + '">🔊</button>' +
      (p.note ? '<p class="note">' + highlight(p.note, q) + "</p>" : "") +
      "</article>"
    );
  }

  function phraseListHTML(list, q, extraClass) {
    return (
      '<div class="phrases ' + (extraClass || "") + '">' +
      list.map(function (p) { return phraseHTML(p, q); }).join("") +
      "</div>"
    );
  }

  /* ---------- views ---------- */

  function renderHome() {
    var cards = DATA.scenarios.map(function (s) {
      return (
        '<a class="card' + (s.pinned ? " pinned" : "") + '" href="#/' + s.slug + '">' +
        '<span class="card-emoji" aria-hidden="true">' + s.emoji + "</span>" +
        '<span class="card-title">' + esc(s.title) + "</span>" +
        '<span class="card-tagline">' + esc(s.tagline) + "</span>" +
        "</a>"
      );
    }).join("");

    view.innerHTML =
      '<div class="lede"><h1>' + esc(DATA.meta.tagline) + "</h1>" +
      "<p>Pick the situation you're in. Or search for a phrase.</p></div>" +
      '<div class="search"><input id="q" type="search" autocomplete="off" ' +
      'placeholder="Search phrases and etiquette…" aria-label="Search"></div>' +
      '<div id="results"></div>' +
      '<div class="grid" id="cards">' + cards + "</div>";

    var input = document.getElementById("q");
    input.addEventListener("input", function () { runSearch(input.value.trim()); });
  }

  function runSearch(q) {
    var results = document.getElementById("results");
    var cards = document.getElementById("cards");
    if (!q) {
      results.innerHTML = "";
      cards.hidden = false;
      return;
    }
    cards.hidden = true;

    var needle = q.toLowerCase();
    var hit = function (s) { return s && s.toLowerCase().indexOf(needle) !== -1; };
    var html = "";

    DATA.scenarios.forEach(function (s) {
      var phrases = [].concat(s.phrases, s.listen_for || []).filter(function (p) {
        return hit(p.ja) || hit(p.romaji) || hit(p.en) || hit(p.note);
      });
      var etiquette = s.etiquette.filter(function (e) {
        return hit(e.title) || hit(e.body);
      });
      if (!phrases.length && !etiquette.length) return;

      html +=
        '<section class="result-group"><h2><a href="#/' + s.slug + '">' +
        s.emoji + " " + esc(s.title) + "</a></h2>" +
        (phrases.length ? phraseListHTML(phrases, q) : "") +
        (etiquette.length
          ? '<ul class="etiquette">' + etiquette.map(function (e) {
              return "<li><h3>" + highlight(e.title, q) + "</h3><p>" +
                     highlight(e.body, q) + "</p></li>";
            }).join("") + "</ul>"
          : "") +
        "</section>";
    });

    results.innerHTML = html ||
      '<p class="empty">Nothing found for “' + esc(q) + '”.</p>';
  }

  function renderScenario(s) {
    view.innerHTML =
      '<div class="scenario-head">' +
      '<span class="emoji" aria-hidden="true">' + s.emoji + "</span>" +
      "<h1>" + esc(s.title) + "</h1><p>" + esc(s.tagline) + "</p></div>" +

      '<h2 class="section">Keep in mind</h2>' +
      '<ul class="etiquette">' + s.etiquette.map(function (e) {
        return "<li><h3>" + esc(e.title) + "</h3><p>" + esc(e.body) + "</p></li>";
      }).join("") + "</ul>" +

      '<h2 class="section">Phrases to use</h2>' +
      phraseListHTML(s.phrases, "") +

      (s.listen_for && s.listen_for.length
        ? '<h2 class="section">What you\'ll hear</h2>' +
          phraseListHTML(s.listen_for, "", "listen")
        : "");
  }

  /* ---------- speech ---------- */

  var speaking = null;

  function speak(button, text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) { speaking.setAttribute("aria-pressed", "false"); }
    if (speaking === button) { speaking = null; return; }

    var u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.85;
    var voice = window.speechSynthesis.getVoices().find(function (v) {
      return v.lang === "ja-JP" || v.lang === "ja_JP";
    });
    if (voice) u.voice = voice;

    button.setAttribute("aria-pressed", "true");
    speaking = button;
    u.onend = u.onerror = function () {
      button.setAttribute("aria-pressed", "false");
      if (speaking === button) speaking = null;
    };
    window.speechSynthesis.speak(u);
  }

  document.addEventListener("click", function (e) {
    var button = e.target.closest(".speak");
    if (button) speak(button, button.dataset.say);
  });

  // Some browsers populate the voice list asynchronously.
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();

  /* ---------- routing ---------- */

  function route() {
    var slug = location.hash.replace(/^#\/?/, "");
    var s = bySlug[slug];
    if (s) {
      renderScenario(s);
      document.title = s.title + " — Visiting Japan";
      backLink.hidden = false;
    } else {
      renderHome();
      document.title = "Visiting Japan — etiquette & phrases for your first trip";
      backLink.hidden = true;
    }
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", route);
  route();

  /* ---------- offline ---------- */

  // Secure contexts only — which includes http://localhost, so offline mode
  // can be tested locally without setting up TLS.
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
