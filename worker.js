// Brinzmo — server side (Cloudflare Worker with static assets).
// Handles the admin API, the media files (R2) and lets every other request
// fall through to the static site. Bindings are declared in wrangler.jsonc;
// the admin password is the secret ADMIN_PASSWORD (Worker > Settings > Variables and Secrets).

const TOKEN_DAYS = 7;
const MAX_UPLOAD = 95 * 1024 * 1024; // ~95 MB (Cloudflare limit is 100 MB per request)

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path.startsWith("/api/")) return await handleApi(request, env, url);
      if (path.startsWith("/media/")) return await serveMedia(request, env, path);
    } catch (err) {
      return json({ error: String(err && err.message || err) }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};

// ---------- helpers ----------
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function checkSetup(env) {
  const missing = [];
  if (!env.DB) missing.push("D1 binding DB");
  if (!env.MEDIA) missing.push("R2 binding MEDIA");
  if (!env.ADMIN_PASSWORD) missing.push("secret ADMIN_PASSWORD");
  return missing;
}

let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      image_key TEXT DEFAULT '',
      albums TEXT DEFAULT '[]',
      links TEXT DEFAULT '[]',
      published INTEGER DEFAULT 1,
      sort INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS ads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      text TEXT DEFAULT '',
      media_key TEXT DEFAULT '',
      media_type TEXT DEFAULT 'image',
      link_url TEXT DEFAULT '',
      button_label TEXT DEFAULT '',
      active INTEGER DEFAULT 1,
      sort INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`),
  ]);
  schemaReady = true;
}

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, c => ({ "+": "-", "/": "_", "=": "" }[c]));
}

async function makeToken(env) {
  const exp = Date.now() + TOKEN_DAYS * 86400000;
  return exp + "." + (await hmac(env.ADMIN_PASSWORD, "brinzmo-admin:" + exp));
}

async function isAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = await hmac(env.ADMIN_PASSWORD, "brinzmo-admin:" + exp);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

function decodeEntities(t) {
  return String(t || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).trim();
}

function safeArray(text) {
  try { const v = JSON.parse(text || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

function cleanLinks(links) {
  return (Array.isArray(links) ? links : [])
    .map(l => ({ platform: String(l.platform || "").slice(0, 40).trim(), url: String(l.url || "").trim() }))
    .filter(l => l.platform && /^https?:\/\//i.test(l.url));
}

function cleanAlbums(albums) {
  return (Array.isArray(albums) ? albums : []).map(a => String(a).slice(0, 40).trim()).filter(Boolean);
}

function isExternal(key) { return /^https?:\/\//i.test(key || ""); }
function mediaUrl(key) { return !key ? "" : isExternal(key) ? key : "/media/" + key; }
async function deleteMedia(env, key) { if (key && !isExternal(key)) await env.MEDIA.delete(key); }
async function getSetting(env, key) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first();
  return r ? r.value : null;
}

function designOut(r) {
  return {
    id: r.id, title: r.title, description: r.description, image_key: r.image_key,
    image: mediaUrl(r.image_key), albums: safeArray(r.albums), links: safeArray(r.links),
    published: !!r.published, sort: r.sort, created_at: r.created_at,
  };
}

function adOut(r) {
  return {
    id: r.id, title: r.title, text: r.text, media_key: r.media_key, media: mediaUrl(r.media_key),
    media_type: r.media_type, link_url: r.link_url, button_label: r.button_label,
    active: !!r.active, sort: r.sort, created_at: r.created_at,
  };
}

// ---------- API ----------
async function handleApi(request, env, url) {
  const missing = checkSetup(env);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;

  if (path === "/api/status") return json({ ready: missing.length === 0, missing });
  if (missing.length) return json({ error: "Configuration incomplete: " + missing.join(", "), missing }, 503);
  await ensureSchema(env);

  // Public content for the website
  if (path === "/api/public" && method === "GET") {
    const d = await env.DB.prepare("SELECT * FROM designs WHERE published = 1 ORDER BY sort DESC, id DESC").all();
    const a = await env.DB.prepare("SELECT * FROM ads WHERE active = 1 ORDER BY sort DESC, id DESC").all();
    const imported = (await getSetting(env, "static_imported")) === "1";
    return new Response(JSON.stringify({ imported, designs: d.results.map(designOut), ads: a.results.map(adOut) }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
    });
  }

  if (path === "/api/login" && method === "POST") {
    const body = await request.json().catch(() => ({}));
    await new Promise(r => setTimeout(r, 400)); // slow down guessing
    if (String(body.password || "") !== env.ADMIN_PASSWORD) return json({ error: "Mot de passe incorrect" }, 401);
    return json({ token: await makeToken(env), days: TOKEN_DAYS });
  }

  // Everything below needs the admin token
  if (!path.startsWith("/api/admin/")) return json({ error: "Not found" }, 404);
  if (!(await isAdmin(request, env))) return json({ error: "Session expirée, reconnectez-vous" }, 401);

  // Upload a file to R2
  if (path === "/api/admin/upload" && method === "POST") {
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return json({ error: "Aucun fichier" }, 400);
    if (file.size > MAX_UPLOAD) return json({ error: "Fichier trop lourd (max 95 Mo)" }, 413);
    const type = file.type || "application/octet-stream";
    if (!/^image\/|^video\//.test(type)) return json({ error: "Seules les images et les vidéos sont acceptées" }, 400);
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const folder = type.startsWith("video/") ? "videos" : "images";
    const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: type } });
    return json({ key, url: mediaUrl(key), type: type.startsWith("video/") ? "video" : "image" });
  }

  // Read title + image from a product page (TeePublic, Redbubble, ...)
  if (path === "/api/admin/fetch-meta" && method === "POST") {
    const b = await request.json().catch(() => ({}));
    let target;
    try { target = new URL(String(b.url || "").trim()); } catch { return json({ error: "Lien invalide" }, 400); }
    if (!/^https?:$/.test(target.protocol)) return json({ error: "Le lien doit commencer par https://" }, 400);
    let res;
    try {
      res = await fetch(target.toString(), {
        redirect: "follow",
        headers: {
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
          "accept": "text/html,application/xhtml+xml",
          "accept-language": "en-US,en;q=0.9",
        },
        cf: { cacheTtl: 0 },
      });
    } catch (e) { return json({ error: "Impossible de joindre la page" }, 502); }
    if (!res.ok) return json({ error: `La plateforme a refusé la lecture de la page (code ${res.status}). Remplissez à la main.` }, 502);
    const html = (await res.text()).slice(0, 600000);
    const meta = name => {
      const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']+)["']`, "i");
      const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${name}["']`, "i");
      const m = html.match(re1) || html.match(re2);
      return m ? decodeEntities(m[1]) : "";
    };
    let title = meta("og:title") || meta("twitter:title") || decodeEntities((html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || "");
    title = title.replace(/\s*[|–-]\s*(TeePublic|Redbubble|Spreadshirt|Society6|Zazzle|Amazon\.?\w*|Etsy).*$/i, "")
                 .replace(/\s+by\s+[\w.-]+$/i, "").replace(/\s+(T-Shirt|Tee|Shirt)$/i, "").trim();
    let image = meta("og:image") || meta("twitter:image") || "";
    if (image && image.startsWith("//")) image = "https:" + image;
    if (image && !/^https?:\/\//i.test(image)) { try { image = new URL(image, target).toString(); } catch { image = ""; } }
    const host = target.hostname.replace(/^www\./, "");
    const platforms = { "teepublic.com": "TeePublic", "redbubble.com": "Redbubble", "spreadshirt": "Spreadshirt", "society6.com": "Society6",
      "zazzle": "Zazzle", "amazon.": "Amazon", "etsy.com": "Etsy", "lulu.com": "Lulu", "payhip.com": "Payhip" };
    const platform = Object.entries(platforms).find(([k]) => host.includes(k))?.[1] || "Autre";
    if (!title && !image) return json({ error: "Aucune information trouvée sur cette page. Remplissez à la main." }, 422);
    return json({ title: title.slice(0, 200), image, platform, url: target.toString() });
  }

  // One-time import of the designs that were hard-coded in designs.js
  if (path === "/api/admin/import" && method === "POST") {
    const b = await request.json();
    const list = Array.isArray(b.designs) ? b.designs.slice(0, 1000) : [];
    const existing = new Set((await env.DB.prepare("SELECT image_key FROM designs").all()).results.map(r => r.image_key));
    const stmts = [];
    // inserted from last to first so the first design of the list ends up on top
    for (const d of list.slice().reverse()) {
      const img = String(d.image || "");
      if (!String(d.title || "").trim() || !isExternal(img) || existing.has(img)) continue;
      existing.add(img);
      stmts.push(env.DB.prepare(
        "INSERT INTO designs (title, description, image_key, albums, links, published, sort) VALUES (?,?,?,?,?,1,0)"
      ).bind(String(d.title).trim().slice(0, 200), "", img, JSON.stringify(cleanAlbums(d.albums)), JSON.stringify(cleanLinks(d.links))));
    }
    for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50));
    await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('static_imported','1') ON CONFLICT(key) DO UPDATE SET value='1'").run();
    return json({ ok: true, added: stmts.length });
  }

  // Designs
  const designMatch = path.match(/^\/api\/admin\/designs(?:\/(\d+))?$/);
  if (designMatch) {
    const id = designMatch[1] ? Number(designMatch[1]) : null;
    if (!id && method === "GET") {
      const r = await env.DB.prepare("SELECT * FROM designs ORDER BY sort DESC, id DESC").all();
      const imported = (await getSetting(env, "static_imported")) === "1";
      return json({ imported, designs: r.results.map(designOut) });
    }
    if (!id && method === "POST") {
      const b = await request.json();
      if (!String(b.title || "").trim()) return json({ error: "Le titre est obligatoire" }, 400);
      const r = await env.DB.prepare(
        "INSERT INTO designs (title, description, image_key, albums, links, published, sort) VALUES (?,?,?,?,?,?,?) RETURNING *"
      ).bind(
        String(b.title).trim().slice(0, 200), String(b.description || "").slice(0, 2000), String(b.image_key || ""),
        JSON.stringify(cleanAlbums(b.albums)), JSON.stringify(cleanLinks(b.links)), b.published === false ? 0 : 1, Number(b.sort) || 0
      ).first();
      return json({ design: designOut(r) }, 201);
    }
    if (id && method === "PUT") {
      const old = await env.DB.prepare("SELECT * FROM designs WHERE id = ?").bind(id).first();
      if (!old) return json({ error: "Design introuvable" }, 404);
      const b = await request.json();
      const merged = {
        title: b.title !== undefined ? String(b.title).trim().slice(0, 200) : old.title,
        description: b.description !== undefined ? String(b.description).slice(0, 2000) : old.description,
        image_key: b.image_key !== undefined ? String(b.image_key) : old.image_key,
        albums: b.albums !== undefined ? JSON.stringify(cleanAlbums(b.albums)) : old.albums,
        links: b.links !== undefined ? JSON.stringify(cleanLinks(b.links)) : old.links,
        published: b.published !== undefined ? (b.published ? 1 : 0) : old.published,
        sort: b.sort !== undefined ? Number(b.sort) || 0 : old.sort,
      };
      if (!merged.title) return json({ error: "Le titre est obligatoire" }, 400);
      const r = await env.DB.prepare(
        "UPDATE designs SET title=?, description=?, image_key=?, albums=?, links=?, published=?, sort=? WHERE id=? RETURNING *"
      ).bind(merged.title, merged.description, merged.image_key, merged.albums, merged.links, merged.published, merged.sort, id).first();
      if (old.image_key && old.image_key !== merged.image_key) await deleteMedia(env, old.image_key);
      return json({ design: designOut(r) });
    }
    if (id && method === "DELETE") {
      const old = await env.DB.prepare("SELECT image_key FROM designs WHERE id = ?").bind(id).first();
      await env.DB.prepare("DELETE FROM designs WHERE id = ?").bind(id).run();
      if (old && old.image_key) await deleteMedia(env, old.image_key);
      return json({ ok: true });
    }
  }

  // Ads (marketing)
  const adMatch = path.match(/^\/api\/admin\/ads(?:\/(\d+))?$/);
  if (adMatch) {
    const id = adMatch[1] ? Number(adMatch[1]) : null;
    if (!id && method === "GET") {
      const r = await env.DB.prepare("SELECT * FROM ads ORDER BY sort DESC, id DESC").all();
      return json({ ads: r.results.map(adOut) });
    }
    const pick = (b, old = {}) => ({
      title: b.title !== undefined ? String(b.title).trim().slice(0, 200) : old.title,
      text: b.text !== undefined ? String(b.text).slice(0, 1000) : old.text || "",
      media_key: b.media_key !== undefined ? String(b.media_key) : old.media_key || "",
      media_type: b.media_type !== undefined ? (b.media_type === "video" ? "video" : "image") : old.media_type || "image",
      link_url: b.link_url !== undefined ? (/^https?:\/\//i.test(String(b.link_url).trim()) || String(b.link_url).startsWith("#") ? String(b.link_url).trim() : "") : old.link_url || "",
      button_label: b.button_label !== undefined ? String(b.button_label).slice(0, 60) : old.button_label || "",
      active: b.active !== undefined ? (b.active ? 1 : 0) : (old.active ?? 1),
      sort: b.sort !== undefined ? Number(b.sort) || 0 : old.sort || 0,
    });
    if (!id && method === "POST") {
      const v = pick(await request.json());
      if (!v.title) return json({ error: "Le titre est obligatoire" }, 400);
      const r = await env.DB.prepare(
        "INSERT INTO ads (title, text, media_key, media_type, link_url, button_label, active, sort) VALUES (?,?,?,?,?,?,?,?) RETURNING *"
      ).bind(v.title, v.text, v.media_key, v.media_type, v.link_url, v.button_label, v.active, v.sort).first();
      return json({ ad: adOut(r) }, 201);
    }
    if (id && method === "PUT") {
      const old = await env.DB.prepare("SELECT * FROM ads WHERE id = ?").bind(id).first();
      if (!old) return json({ error: "Publicité introuvable" }, 404);
      const v = pick(await request.json(), old);
      if (!v.title) return json({ error: "Le titre est obligatoire" }, 400);
      const r = await env.DB.prepare(
        "UPDATE ads SET title=?, text=?, media_key=?, media_type=?, link_url=?, button_label=?, active=?, sort=? WHERE id=? RETURNING *"
      ).bind(v.title, v.text, v.media_key, v.media_type, v.link_url, v.button_label, v.active, v.sort, id).first();
      if (old.media_key && old.media_key !== v.media_key) await deleteMedia(env, old.media_key);
      return json({ ad: adOut(r) });
    }
    if (id && method === "DELETE") {
      const old = await env.DB.prepare("SELECT media_key FROM ads WHERE id = ?").bind(id).first();
      await env.DB.prepare("DELETE FROM ads WHERE id = ?").bind(id).run();
      if (old && old.media_key) await deleteMedia(env, old.media_key);
      return json({ ok: true });
    }
  }

  return json({ error: "Not found" }, 404);
}

// ---------- media from R2 (supports video seeking) ----------
async function serveMedia(request, env, path) {
  if (!env.MEDIA) return new Response("Media storage not configured", { status: 503 });
  const key = decodeURIComponent(path.slice("/media/".length));
  if (!key || key.includes("..")) return new Response("Not found", { status: 404 });
  const rangeHeader = request.headers.get("range");
  let range;
  if (rangeHeader) {
    const m = rangeHeader.match(/bytes=(\d*)-(\d*)/);
    if (m) {
      if (m[1] === "" && m[2]) range = { suffix: Number(m[2]) };
      else if (m[2]) range = { offset: Number(m[1]), length: Number(m[2]) - Number(m[1]) + 1 };
      else range = { offset: Number(m[1]) };
    }
  }
  const obj = await env.MEDIA.get(key, range ? { range } : undefined);
  if (!obj) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=31536000, immutable");
  if (range && obj.range) {
    const start = obj.range.offset ?? (obj.size - obj.range.suffix);
    const len = obj.range.length ?? (obj.size - start);
    headers.set("content-range", `bytes ${start}-${start + len - 1}/${obj.size}`);
    headers.set("content-length", String(len));
    return new Response(obj.body, { status: 206, headers });
  }
  headers.set("content-length", String(obj.size));
  return new Response(obj.body, { headers });
}
