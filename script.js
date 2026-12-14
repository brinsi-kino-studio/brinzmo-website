const translations = {
  fr: {
    navBooks: "Livres", navFashion: "Mode & créations", navDigital: "Digital", navShopping: "Shopping", contact: "Contact",
    eyebrow: "UN MONDE DE DÉCOUVERTES ET D’IDÉES", heroTitle: "Découvrez quelque chose<br><em>qui vous plaît.</em>",
    heroText: "Explorez des livres créatifs, des designs originaux, des produits numériques et des trouvailles sélectionnées — au même endroit.",
    explore: "Explorer Brinzmo <span>↗</span>", heroNote: "De nouvelles idées. De belles trouvailles. Une destination.",
    introEyebrow: "BIENVENUE CHEZ BRINZMO", introTitle: "Un peu de<br><em>tout ce qu’on aime.</em>",
    introText: "Brinzmo réunit des créations et des découvertes intéressantes issues de plateformes partenaires. Parcourez, inspirez-vous et visitez nos partenaires pour acheter.",
    booksTitle: "Livres & histoires", booksText: "Livres de coloriage, histoires pour enfants, livres d’activités et plus encore.",
    fashionTitle: "Mode & créations", fashionText: "Des illustrations amusantes et des créations originales sur des produits du quotidien.",
    discoverDesigns: "Explorer les créations ↗",
    digitalTitle: "Produits numériques", digitalText: "Imprimables, planners, modèles et créations numériques utiles.",
    shoppingTitle: "Brinzmo Shopping", shoppingText: "Une sélection de produits et de belles trouvailles chez nos partenaires.",
    soon: "Bientôt disponible",
    designsEyebrow: "CRÉATIONS ORIGINALES", designsTitle: "Portez quelque chose<br><em>qui a du caractère.</em>",
    designsText: "T-shirts, sweats, stickers et plus — imprimés à la demande et expédiés par notre partenaire TeePublic.",
    fAll: "Tout", fGraffiti: "Graffiti urbain", fChristmas: "Noël", fRock: "Rock & musique rétro", fCats: "Chats", fInk: "Tatouages & roses", fWild: "Tatouages sauvages", fFunny: "Citations drôles", fCosmic: "Petits amis cosmiques",
    fullAlbum: "Voir cet album sur TeePublic <span>↗</span>",
    fullStore: "Voir toute la boutique TeePublic <span>↗</span>", buy: "Acheter sur TeePublic ↗",
    editEyebrow: "LA SÉLECTION BRINZMO", editTitle: "De belles trouvailles,<br><em>choisies avec soin.</em>",
    editText: "Brinzmo rassemble des découvertes créatives et des produits sélectionnés sur des plateformes externes. En choisissant un produit, vous pouvez être redirigé vers le site partenaire pour finaliser votre achat.",
    seePicks: "Voir nos créations ↗", stayEyebrow: "RESTONS EN CONTACT", stayTitle: "Les bonnes choses<br><em>se partagent.</em>",
    stayText: "Suivez Brinzmo sur les réseaux sociaux pour découvrir nos nouveautés, idées créatives et sélections de produits.",
    footerText: "Découvrir. Créer. Acheter.", privacy: "Confidentialité", terms: "Conditions", disclosure: "Partenaires", rights: "Tous droits réservés."
  }
};

// --- Language: swap text without reloading, remember the choice ---
const toggle = document.getElementById("langToggle");
const i18nEls = document.querySelectorAll("[data-i18n]");
i18nEls.forEach(el => { el.dataset.en = el.innerHTML; });
let lang = "en";
function t(key, fallback) { return lang === "fr" && translations.fr[key] ? translations.fr[key] : fallback; }
function applyLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  if (toggle) toggle.textContent = lang === "en" ? "FR" : "EN";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (!el.dataset.en) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === "fr" && translations.fr[el.dataset.i18n] ? translations.fr[el.dataset.i18n] : el.dataset.en;
  });
  try { localStorage.setItem("brinzmo-lang", lang); } catch (e) {}
}
if (toggle) toggle.addEventListener("click", () => applyLang(lang === "en" ? "fr" : "en"));

// --- Mobile menu ---
const nav = document.querySelector(".desktop-nav");
document.getElementById("menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

// --- Designs grid ---
const grid = document.getElementById("designGrid");
const storeLink = document.getElementById("storeLink");
if (grid && typeof DESIGNS !== "undefined") {
  if (storeLink) storeLink.href = STORE_URL;
  grid.innerHTML = DESIGNS.map(([slug, img, title, tags]) => `
    <article class="design" data-tags="${tags.join(" ")}">
      <a class="design-img" href="${TP + slug}?store_id=4737531" target="_blank" rel="noopener" aria-label="${title}">
        <img src="${IMG + img}" alt="${title} — Brinzmo design" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ph',textContent:'✳'}))">
      </a>
      <div class="design-body">
        <h3>${title}</h3>
        <a class="buy" href="${TP + slug}?store_id=4737531" target="_blank" rel="noopener" data-i18n="buy">Buy on TeePublic ↗</a>
      </div>
    </article>`).join("");
  document.getElementById("filters").addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === btn));
    const f = btn.dataset.filter;
    const albumLink = document.getElementById("albumLink");
    if (albumLink) { albumLink.hidden = f === "all" || !ALBUMS[f]; if (ALBUMS[f]) albumLink.href = ALBUMS[f]; }
    grid.querySelectorAll(".design").forEach(d => {
      d.style.display = f === "all" || d.dataset.tags.split(" ").includes(f) ? "" : "none";
    });
  });
}

// --- Start ---
let saved = "en";
try { saved = localStorage.getItem("brinzmo-lang") || "en"; } catch (e) {}
applyLang(saved);
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
