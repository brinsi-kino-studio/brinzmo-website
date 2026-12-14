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
    promoEyebrow: "PROMOTIONS & NOUVEAUTÉS", promoTitle: "À ne pas <em>manquer.</em>", fAll: "Tout", fGraffiti: "Graffiti urbain", fChristmas: "Noël", fRock: "Rock & musique rétro", fCats: "Chats", fInk: "Tatouages & roses", fWild: "Tatouages sauvages", fFunny: "Citations drôles", fCosmic: "Petits amis cosmiques",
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
let currentFilter = "all";
function escHtml(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function staticCard([slug, img, title, tags]) {
  return `
    <article class="design" data-tags="${tags.join(" ")}">
      <a class="design-img" href="${TP + slug}?store_id=4737531" target="_blank" rel="noopener" aria-label="${title}">
        <img src="${IMG + img}" alt="${title} — Brinzmo design" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ph',textContent:'✳'}))">
      </a>
      <div class="design-body">
        <h3>${title}</h3>
        <a class="buy" href="${TP + slug}?store_id=4737531" target="_blank" rel="noopener" data-i18n="buy">Buy on TeePublic ↗</a>
      </div>
    </article>`;
}
function dynamicCard(d) {
  const links = (d.links || []).filter(l => /^https?:\/\//i.test(l.url));
  const main = links[0] ? links[0].url : "#designs";
  return `
    <article class="design" data-tags="${escHtml((d.albums || []).join(" "))}">
      <a class="design-img" href="${escHtml(main)}" target="_blank" rel="noopener" aria-label="${escHtml(d.title)}">
        ${d.image ? `<img src="${escHtml(d.image)}" alt="${escHtml(d.title)} — Brinzmo design" loading="lazy">` : `<span class="ph">✳</span>`}
      </a>
      <div class="design-body">
        <h3>${escHtml(d.title)}</h3>
        <div class="buy-row">${links.map(l => `<a class="buy" href="${escHtml(l.url)}" target="_blank" rel="noopener">${escHtml(l.platform)} ↗</a>`).join("")}</div>
      </div>
    </article>`;
}
function applyFilter() {
  grid.querySelectorAll(".design").forEach(d => {
    d.style.display = currentFilter === "all" || d.dataset.tags.split(" ").includes(currentFilter) ? "" : "none";
  });
}
function renderDesigns(extra, onlyExtra) {
  grid.innerHTML = (extra || []).map(dynamicCard).join("") + (onlyExtra ? "" : DESIGNS.map(staticCard).join(""));
  applyFilter();
  if (lang === "fr") applyLang("fr");
}
if (grid && typeof DESIGNS !== "undefined") {
  if (storeLink) storeLink.href = STORE_URL;
  renderDesigns([]);
  document.getElementById("filters").addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === btn));
    currentFilter = btn.dataset.filter;
    const albumLink = document.getElementById("albumLink");
    if (albumLink) { albumLink.hidden = currentFilter === "all" || !ALBUMS[currentFilter]; if (ALBUMS[currentFilter]) albumLink.href = ALBUMS[currentFilter]; }
    applyFilter();
  });
}

// --- Promotions (ads managed in admin.html) ---
function renderAds(ads) {
  const section = document.getElementById("promos");
  const track = document.getElementById("promoTrack");
  if (!section || !track || !ads.length) return;
  track.innerHTML = ads.map(a => {
    const media = !a.media ? "" : a.media_type === "video"
      ? `<video src="${escHtml(a.media)}" muted loop autoplay playsinline preload="metadata"></video>`
      : `<img src="${escHtml(a.media)}" alt="${escHtml(a.title)}" loading="lazy">`;
    const btn = a.link_url ? `<a class="button button-color promo-btn" href="${escHtml(a.link_url)}" ${a.link_url.startsWith("#") ? "" : 'target="_blank" rel="noopener"'}>${escHtml(a.button_label || "Discover")} ↗</a>` : "";
    return `<article class="promo"><div class="promo-media">${media}</div><div class="promo-body"><h3>${escHtml(a.title)}</h3>${a.text ? `<p>${escHtml(a.text)}</p>` : ""}${btn}</div></article>`;
  }).join("");
  section.hidden = false;
}

// --- Content added from the admin space (Cloudflare) ---
if (location.protocol.startsWith("http")) {
  fetch("/api/public").then(r => r.ok ? r.json() : null).then(data => {
    if (!data) return;
    if (grid && data.imported) renderDesigns(data.designs || [], true);
    else if (grid && data.designs && data.designs.length) renderDesigns(data.designs);
    if (data.ads) renderAds(data.ads);
  }).catch(() => {});
}

// --- Start ---
let saved = "en";
try { saved = localStorage.getItem("brinzmo-lang") || "en"; } catch (e) {}
applyLang(saved);
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
