// ---------- translations (English is written in the HTML) ----------
const translations = { fr: {
  announce: "✦ Imprimé à la demande et expédié par notre partenaire TeePublic — paiement sécurisé ✦",
  pTee: "T-shirts", pHoodie: "Sweats à capuche", pKids: "Enfants", pMug: "Mugs", pSticker: "Stickers",
  shopStore: "Boutique TeePublic ↗",
  heroEyebrow: "ART ORIGINAL · PRÊT À PORTER", heroTitle: "Portez de l’art<br><em>avec du caractère.</em>",
  heroText: "Chats graffeurs, Noël rock, art tattoo et phrases drôles — les créations originales Brinzmo sur t-shirts, sweats, t-shirts enfants, mugs et stickers.",
  heroCta: "Voir la collection ↓", heroCta2: "Nouveautés",
  point1: "Tailles adultes &amp; enfants", point2: "Plein de couleurs &amp; de produits", point3: "Livré chez vous",
  trust1: "Imprimé à la demande, pour vous", trust2: "Expédié par TeePublic", trust3: "Paiement sécurisé sur TeePublic", trust4: "Designs originaux Brinzmo",
  catEyebrow: "ACHETER PAR PRODUIT", catTitle: "Un design, <em>mille façons de le porter.</em>",
  promoEyebrow: "PROMOTIONS &amp; NOUVEAUTÉS", promoTitle: "À ne pas <em>manquer.</em>",
  newEyebrow: "TOUT JUSTE SORTIS", newTitle: "Nouveaux <em>designs.</em>", seeAll: "Voir tous les designs →",
  shopEyebrow: "LA COLLECTION", shopTitle: "Choisissez un design, <em>puis votre produit.</em>",
  fAll: "Tout", fTattoo: "Tattoo",
  bestEyebrow: "LES PLUS AIMÉS", bestTitle: "Meilleures <em>ventes.</em>", fGraffiti: "Graffiti urbain", fCats: "Chats", fChristmas: "Noël", fRock: "Rock &amp; rétro", fInk: "Encre &amp; roses",
  fWild: "Encre sauvage", fFunny: "Phrases drôles", fCosmic: "Amis cosmiques",
  fullAlbum: "Voir cet album sur TeePublic ↗", fullStore: "Voir toute la boutique TeePublic ↗",
  howEyebrow: "COMMENT ÇA MARCHE", howTitle: "De notre art <em>à votre porte.</em>",
  s1t: "Choisissez un design", s1p: "Parcourez la collection et ouvrez un design pour le voir sur chaque produit.",
  s2t: "Produit, taille &amp; couleur", s2p: "Vous finalisez la commande sur TeePublic, notre partenaire d’impression, avec un paiement sécurisé.",
  s3t: "Imprimé &amp; livré", s3p: "Votre article est imprimé à la demande puis expédié par TeePublic.",
  howFine: "Prix, tailles, livraison et retours sont fixés par TeePublic et indiqués sur chaque page produit.",
  aboutEyebrow: "À PROPOS DE BRINZMO", aboutTitle: "De l’art indépendant, <em>fait pour être porté.</em>",
  aboutText: "Brinzmo est un studio de design indépendant. Chaque design est créé par nous et imprimé par des partenaires d’impression à la demande : chaque pièce n’est fabriquée que lorsque vous la commandez — moins de gaspillage, plus de caractère.",
  stayTitle: "Suivez les nouveautés", stayText: "De nouveaux designs chaque semaine. Suivez Brinzmo pour les voir en premier.",
  footerText: "Des designs originaux sur t-shirts, sweats, mugs et plus.", privacy: "Confidentialité", terms: "Conditions", disclosure: "Partenaires", rights: "Tous droits réservés.",
  qvText: "Choisissez votre produit — taille et couleur se choisissent sur TeePublic.", qvFine: "Paiement, impression et livraison sécurisés par TeePublic.",
  bestBadge: "Best-seller", view: "Voir", buyOn: "Acheter", newBadge: "Nouveau", availOn: "Dispo en t-shirt, sweat, enfant, mug, sticker", otherShops: "Aussi sur :"
}};
const UI_EN = { bestBadge: "Best-seller", view: "View", buyOn: "Buy", newBadge: "New", availOn: "On tees, hoodies, kids, mugs & stickers", otherShops: "Also on:" };

let lang = "en";
const toggle = document.getElementById("langToggle");
function t(key) { return lang === "fr" && translations.fr[key] ? translations.fr[key] : (UI_EN[key] || key); }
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

// ---------- products & TeePublic mockups ----------
const PRODUCTS = {
  tee:     { path: "t-shirt",      en: "T-Shirt",  fr: "T-shirt" },
  hoodie:  { path: "hoodie",       en: "Hoodie",   fr: "Sweat" },
  kids:    { path: "kids-t-shirt", en: "Kids Tee", fr: "T-shirt enfant" },
  mug:     { path: "mug",          en: "Mug",      fr: "Mug" },
  sticker: { path: "sticker",      en: "Sticker",  fr: "Sticker" },
};
const BLANKS = {
  teeLight: "a59x1cgomgu5lprfjlmi_1462829024,c_0_0_470x",
  teeDark:  "mtl53ofohwq5goqjo9ke_1462829015,c_0_0_470x",
  kids:     "cmnytzrskw2rtarpswec_1446840612,c_0_0_416x",
  hoodie:   "ydf1jl5arfbz9eunccp8_1762205799,c_0_0_465x",
  mug:      "w00xdkhjelyrnp8i8wxr_1466696262,c_140_48_x705",
};
const IMG_ROOT = "https://images.teepublic.com/derived/production/designs/";
const STORE_ID = "4737531";
function pName(key) { return PRODUCTS[key][lang] || PRODUCTS[key].en; }

function enrich(d) {
  // d: { title, image, albums, links }
  const m = (d.image || "").match(/images\.teepublic\.com\/derived\/production\/designs\/(\d+_\d+\/\d+)\//);
  const color = ((d.image || "").match(/c_([0-9a-f]{6})/i) || [])[1] || "ffffff";
  const tp = (d.links || []).find(l => /teepublic\.com/i.test(l.url));
  const slugM = tp && tp.url.match(/teepublic\.com\/[a-z-]+\/(\d+-[^?#/]+)/i);
  const out = Object.assign({}, d, { base: m ? m[1] : null, color, slug: slugM ? slugM[1] : null });
  out.dark = ["191919", "262c3a", "000000"].includes(color.toLowerCase());
  return out;
}
function mockup(d, product) {
  if (!d.base) return d.image;
  const pre = IMG_ROOT + d.base + "/";
  switch (product) {
    case "tee": return pre + `i_m:bi_production_blanks_${d.dark ? BLANKS.teeDark : BLANKS.teeLight},s_630,q_90.jpg`;
    case "kids": return pre + `i_m:bi_production_blanks_${BLANKS.kids},s_630,q_90.jpg`;
    case "hoodie": return pre + `i_m:bi_production_blanks_${BLANKS.hoodie},s_630,q_90.jpg`;
    case "mug": return pre + `i_m:bi_production_blanks_${BLANKS.mug},bc_${d.color},s_630,q_90.jpg`;
    case "sticker": return pre + `i_p:c_${d.color},s_630,q_90.jpg`;
    default: return pre + `i_p:c_${d.color},s_630,q_90.jpg`;
  }
}
function designImg(d) { return d.base ? IMG_ROOT + d.base + `/i_p:c_${d.color},s_630,q_90.jpg` : d.image; }
function productUrl(d, product) {
  if (d.slug) return `https://www.teepublic.com/${PRODUCTS[product].path}/${d.slug}?store_id=${STORE_ID}`;
  const first = (d.links || [])[0];
  return first ? first.url : "https://www.teepublic.com/user/brinzmo";
}
function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
const FALLBACK = "this.onerror=null;this.src=this.dataset.fb||'favicon.svg'";

// ---------- data ----------
const ALBUM_NAMES = { best: "Best-seller", tattoo: "Tattoo", graffiti: "Urban Graffiti", christmas: "Christmas", rock: "Rock & Retro", cats: "Cats", ink: "Ink & Roses", wild: "Wild Ink", funny: "Funny Quotes", cosmic: "Cosmic Friends" };
let all = [];
let product = "tee", filter = "all";
function fromStatic() {
  return DESIGNS.map(([slug, img, title, tags]) => ({ title, image: IMG + img, albums: tags, links: [{ platform: "TeePublic", url: TP + slug }] }));
}

// ---------- rendering ----------
const grid = document.getElementById("designGrid");
function card(d, i, opts = {}) {
  const img = mockup(d, product), alt = designImg(d);
  const isNew = opts.newBadge;
  return `<article class="card" data-tags="${esc((d.albums || []).join(" "))}">
    <button class="card-img" data-open="${i}" aria-label="${esc(d.title)}">
      ${isNew ? `<span class="badge">${esc(t("newBadge"))}</span>` : ""}${opts.best ? `<span class="badge best-badge">★ ${esc(t("bestBadge"))}</span>` : ""}
      <img src="${esc(img)}" data-fb="${esc(alt)}" alt="${esc(d.title)} — ${esc(pName(product))}" loading="lazy" onerror="${FALLBACK}">
      ${d.base && product !== "sticker" ? `<img class="alt" src="${esc(alt)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
    </button>
    <div class="card-body">
      <h3>${esc(d.title)}</h3>
      <div class="avail">${d.base ? esc(t("availOn")) : esc((d.links || []).map(l => l.platform).join(" · "))}</div>
      <div class="card-actions">
        <a class="buy" href="${esc(productUrl(d, product))}" target="_blank" rel="noopener">${esc(t("buyOn"))} ${esc(pName(product))} ↗</a>
        <button class="view" data-open="${i}">${esc(t("view"))}</button>
      </div>
    </div>
  </article>`;
}
function tpId(d) {
  const m = (d.slug || "").match(/^(\d+)/) || (d.base || "").match(/^(\d+)/);
  return m ? Number(m[1]) : null;
}
function matches(d, f) {
  const a = d.albums || [];
  if (f === "all") return true;
  if (f === "tattoo") return a.includes("ink") || a.includes("wild") || a.includes("tattoo");
  return a.includes(f);
}
// ---------- automatic descriptions (FR / EN) when the admin field is empty ----------
const DESC = {
  tattoo:   { en: "Neo-traditional tattoo art — bold lines, gold and roses — printed on soft everyday products.", fr: "Art tatouage néo-traditionnel — traits forts, or et roses — imprimé sur des produits doux du quotidien." },
  christmas:{ en: "A rock'n'roll Christmas design — perfect as a gift or for the holiday party.", fr: "Un design de Noël rock'n'roll — parfait en cadeau ou pour les fêtes." },
  graffiti: { en: "Street-art and graffiti style, spray-paint drips and urban attitude.", fr: "Style street-art et graffiti, coulures de bombe et attitude urbaine." },
  rock:     { en: "Retro rock & music vibes for people who play it loud.", fr: "Ambiance rock rétro et musique, pour ceux qui montent le son." },
  funny:    { en: "A funny quote to make people smile — a great gift idea.", fr: "Une phrase drôle qui fait sourire — une super idée cadeau." },
  cosmic:   { en: "Cute cosmic friends for little and big dreamers.", fr: "D'adorables amis cosmiques pour petits et grands rêveurs." },
  cats:     { en: "Made for cat lovers — original Brinzmo cat art.", fr: "Pour les amoureux des chats — un dessin original Brinzmo." },
};
function autoDesc(d) {
  const a = d.albums || [];
  const key = matches(d, "tattoo") ? "tattoo" : ["christmas", "graffiti", "rock", "funny", "cosmic", "cats"].find(k => a.includes(k));
  const base = key ? DESC[key][lang] : "";
  const tail = lang === "fr" ? " Disponible en t-shirt, sweat, t-shirt enfant, mug et sticker." : " Available on tees, hoodies, kids tees, mugs and stickers.";
  return base + (d.base ? tail : "");
}

function renderGrid() {
  document.body.classList.forEach(c => c.startsWith("p-") && document.body.classList.remove(c));
  document.body.classList.add("p-" + product);
  const list = all.map((d, i) => ({ d, i })).filter(({ d }) => matches(d, filter));
  grid.innerHTML = list.length ? list.map(({ d, i }) => card(d, i)).join("") : `<div class="empty">—</div>`;
}
function renderNew() {
  const rail = document.getElementById("newRail");
  rail.innerHTML = all.slice(0, 8).map((d, i) => card(d, i, { newBadge: true })).join("");
}
function bestList() {
  const flagged = all.map((d, i) => ({ d, i })).filter(({ d }) => (d.albums || []).includes("best"));
  if (flagged.length) return flagged;
  const ids = typeof BESTSELLERS !== "undefined" ? BESTSELLERS : [];
  const out = [];
  ids.forEach(id => { const i = all.findIndex(d => tpId(d) === id); if (i >= 0) out.push({ d: all[i], i }); });
  return out;
}
function renderBest() {
  const rail = document.getElementById("bestRail"), sec = document.getElementById("best");
  const list = bestList();
  sec.hidden = !list.length;
  rail.innerHTML = list.map(({ d, i }) => card(d, i, { best: true })).join("");
}
function renderHero() {
  const withBase = all.filter(d => d.base);
  const pick = (n) => withBase[n % Math.max(withBase.length, 1)];
  if (!withBase.length) return;
  const set = (id, d, p) => { const el = document.getElementById(id); el.src = mockup(d, p); el.dataset.fb = designImg(d); el.onerror = function () { this.onerror = null; this.src = this.dataset.fb; }; };
  set("hv1", pick(0), "tee"); set("hv2", pick(1), "hoodie"); set("hv3", pick(2), "mug"); set("hv4", pick(3), "kids");
  document.querySelectorAll("[data-cat-img]").forEach((el, n) => {
    const d = pick(n + 3); el.src = mockup(d, el.dataset.catImg); el.dataset.fb = designImg(d);
    el.onerror = function () { this.onerror = null; this.src = this.dataset.fb; };
  });
}
function renderAll() { renderHero(); renderBest(); renderNew(); renderGrid(); }

function setProduct(p, scroll) {
  product = p;
  document.querySelectorAll("#productSwitch button").forEach(b => b.classList.toggle("on", b.dataset.product === p));
  renderGrid(); renderNew(); renderBest();
  if (scroll) document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
}
document.getElementById("productSwitch").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setProduct(b.dataset.product); });
document.getElementById("cats").addEventListener("click", e => { const b = e.target.closest(".cat"); if (b) setProduct(b.dataset.product, true); });
document.querySelectorAll("[data-product-link]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); nav.classList.remove("open"); setProduct(a.dataset.productLink, true); }));
function setFilter(f) {
  filter = f;
  document.querySelectorAll("#filters .chip").forEach(c => c.classList.toggle("active", c.dataset.filter === f));
  const albumLink = document.getElementById("albumLink");
  const albums = typeof ALBUMS !== "undefined" ? ALBUMS : {};
  albumLink.hidden = filter === "all" || !albums[filter];
  if (albums[filter]) albumLink.href = albums[filter];
  renderGrid();
}
document.getElementById("filters").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  setFilter(b.dataset.filter);
  try { history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname : "#" + b.dataset.filter); } catch (err) {}
});

// ---------- quick view ----------
const qv = document.getElementById("qv");
function openQV(i) {
  const d = all[i]; if (!d) return;
  document.getElementById("qvTitle").textContent = d.title;
  document.getElementById("qvDesc").textContent = (d.description || "").trim() || autoDesc(d);
  document.getElementById("qvAlbums").textContent = (d.albums || []).map(a => ALBUM_NAMES[a] || a).join(" · ").toUpperCase();
  const keys = d.base ? Object.keys(PRODUCTS) : [];
  const img = document.getElementById("qvImg"), media = img.parentElement;
  const show = p => {
    img.dataset.fb = designImg(d); img.onerror = function () { this.onerror = null; this.src = this.dataset.fb; };
    img.src = p ? mockup(d, p) : d.image; img.alt = d.title;
    media.classList.toggle("is-sticker", p === "sticker");
    document.querySelectorAll("#qvThumbs button").forEach(b => b.classList.toggle("on", b.dataset.p === p));
  };
  document.getElementById("qvThumbs").innerHTML = keys.map(p => `<button data-p="${p}" class="${p === "sticker" ? "thumb-sticker" : ""}" aria-label="${esc(pName(p))}"><img src="${esc(mockup(d, p))}" alt="" onerror="this.onerror=null;this.src='${esc(designImg(d))}'"></button>`).join("");
  document.getElementById("qvThumbs").onclick = e => { const b = e.target.closest("button"); if (b) show(b.dataset.p); };
  show(keys.length ? product : null);
  const buy = document.getElementById("qvBuy");
  buy.innerHTML = keys.length
    ? [product].concat(keys.filter(k => k !== product)).map(p => `<a class="${p === product ? "main" : ""}" href="${esc(productUrl(d, p))}" target="_blank" rel="noopener"><span>${esc(t("buyOn"))} ${esc(pName(p))}</span><span>↗</span></a>`).join("")
    : (d.links || []).map((l, n) => `<a class="${n === 0 ? "main" : ""}" href="${esc(l.url)}" target="_blank" rel="noopener"><span>${esc(l.platform)}</span><span>↗</span></a>`).join("");
  const others = (d.links || []).filter(l => keys.length && !/teepublic\.com/i.test(l.url));
  document.getElementById("qvOther").innerHTML = others.length ? `<span class="muted">${esc(t("otherShops"))}</span>` + others.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.platform)} ↗</a>`).join("") : "";
  qv.classList.add("open"); qv.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeQV() { qv.classList.remove("open"); qv.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
document.addEventListener("click", e => { const o = e.target.closest("[data-open]"); if (o) openQV(Number(o.dataset.open)); });
document.getElementById("qvClose").onclick = closeQV;
qv.addEventListener("click", e => { if (e.target === qv) closeQV(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeQV(); });

// ---------- promos (admin) ----------
function renderAds(ads) {
  const section = document.getElementById("promos"), track = document.getElementById("promoTrack");
  if (!ads || !ads.length) return;
  track.innerHTML = ads.map(a => {
    const media = !a.media ? "" : a.media_type === "video"
      ? `<video src="${esc(a.media)}" muted loop autoplay playsinline preload="metadata"></video>`
      : `<img src="${esc(a.media)}" alt="${esc(a.title)}" loading="lazy">`;
    const btn = a.link_url ? `<a class="btn btn-orange btn-sm" href="${esc(a.link_url)}" ${a.link_url.startsWith("#") ? "" : 'target="_blank" rel="noopener"'}>${esc(a.button_label || "Discover")} ↗</a>` : "";
    return `<article class="promo"><div class="promo-media">${media}</div><div class="promo-body"><h3>${esc(a.title)}</h3>${a.text ? `<p>${esc(a.text)}</p>` : ""}${btn}</div></article>`;
  }).join("");
  section.hidden = false;
}

// ---------- menu, language, start ----------
const nav = document.getElementById("nav");
document.getElementById("menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
if (toggle) toggle.addEventListener("click", () => { applyLang(lang === "en" ? "fr" : "en"); renderAll(); });
let saved = "en";
try { saved = localStorage.getItem("brinzmo-lang") || "en"; } catch (e) {}
applyLang(saved);
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- direct links: brinzmo.com/#tattoo, #xmas, #cats, #best, #design-102573536 ----------
const HASH_ALIAS = { xmas: "christmas", noel: "christmas", tatouage: "tattoo", chats: "cats" };
function route() {
  const h = decodeURIComponent((location.hash || "").slice(1)).toLowerCase();
  if (!h) return;
  const dm = h.match(/^design-(\d+)$/);
  if (dm) { const i = all.findIndex(d => tpId(d) === Number(dm[1])); if (i >= 0) openQV(i); return; }
  if (h === "best" || h === "new" || h === "shop") return;
  const f = HASH_ALIAS[h] || h;
  if (document.querySelector(`#filters .chip[data-filter="${f}"]`)) {
    setFilter(f);
    setTimeout(() => document.getElementById("shop").scrollIntoView({ behavior: "smooth" }), 60);
  }
}
window.addEventListener("hashchange", route);

all = fromStatic().map(enrich);
renderAll();
route();
if (location.protocol.startsWith("http")) {
  fetch("/api/public").then(r => r.ok ? r.json() : null).then(data => {
    if (!data) return;
    const extra = (data.designs || []).map(enrich);
    if (data.imported) all = extra;
    else if (extra.length) all = extra.concat(all);
    renderAll();
    renderAds(data.ads);
    if (/^#design-/.test(location.hash) && !qv.classList.contains("open")) route();
  }).catch(() => {});
}
