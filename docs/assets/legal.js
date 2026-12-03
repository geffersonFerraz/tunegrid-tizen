(function () {
  "use strict";

  var docType = document.body.getAttribute("data-legal-doc") || "privacy";
  var TITLES = {
    privacy: {
      pt: "Política de Privacidade — TuneGrid",
      en: "Privacy Policy — TuneGrid"
    },
    terms: {
      pt: "Termos de Uso — TuneGrid",
      en: "Terms of Use — TuneGrid"
    }
  };
  var SIBLING_LINK = docType === "terms" ? "./privacidade.html" : "./termos.html";

  function setDocLang(lang) {
    var isEn = lang === "en";
    var titles = TITLES[docType] || TITLES.privacy;
    document.documentElement.lang = isEn ? "en" : "pt-BR";
    document.title = isEn ? titles.en : titles.pt;
    document.getElementById("content-pt").classList.toggle("hidden", isEn);
    document.getElementById("content-en").classList.toggle("hidden", !isEn);
    document.getElementById("btn-pt").classList.toggle("active", !isEn);
    document.getElementById("btn-en").classList.toggle("active", isEn);
    document.getElementById("btn-pt").setAttribute("aria-pressed", String(!isEn));
    document.getElementById("btn-en").setAttribute("aria-pressed", String(isEn));
    try { localStorage.setItem("tunegrid_lang", isEn ? "en" : "pt"); } catch (e) {}
  }

  function init() {
    var btnPt = document.getElementById("btn-pt");
    var btnEn = document.getElementById("btn-en");
    if (btnPt) btnPt.addEventListener("click", function () { setDocLang("pt"); });
    if (btnEn) btnEn.addEventListener("click", function () { setDocLang("en"); });

    var saved = null;
    try { saved = localStorage.getItem("tunegrid_lang"); } catch (e) {}
    var initial = (saved === "en" || saved === "pt")
      ? saved
      : ((navigator.language || "").toLowerCase().startsWith("en") ? "en" : "pt");
    setDocLang(initial);

    var params = new URLSearchParams(window.location.search);
    var urlKids = params.get("modo") === "kids" || params.get("mode") === "kids";
    var sessionKids = false;
    try { sessionKids = sessionStorage.getItem("tunegrid_kids_lock") === "1"; } catch (e) {}
    if (urlKids || sessionKids) {
      try { sessionStorage.setItem("tunegrid_kids_lock", "1"); } catch (e) {}
      document.querySelectorAll('a[href="./index.html"]').forEach(function (a) {
        a.setAttribute("href", "./index.html?modo=kids");
      });
      document.querySelectorAll('a[href="' + SIBLING_LINK + '"]').forEach(function (a) {
        a.setAttribute("href", SIBLING_LINK + "?modo=kids");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
