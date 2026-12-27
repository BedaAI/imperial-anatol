import { DurableObject } from "cloudflare:workers";

const DOCS = ["site", "offices", "ranks", "constitution", "alliances", "nations", "archive", "news", "gallery", "map"];
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"]; // no SVG: it can carry scripts
const MAX_IMAGE = 20 * 1024 * 1024;
const MAX_DOC = 1_500_000; // SQLite rows here hold up to 2 MB
const CHUNK = 1_500_000;
const SESSION_DAYS = 14;
const MIN_PASSWORD = 12;

/** Stores every document and uploaded image. There is exactly one of these. */
export class Archive extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS docs (key TEXT PRIMARY KEY, body TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, type TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS chunks (id TEXT, n INTEGER, data BLOB NOT NULL, PRIMARY KEY (id, n));
      CREATE TABLE IF NOT EXISTS logins (ip TEXT NOT NULL, at INTEGER NOT NULL);`);
  }
  readAll() {
    return Object.fromEntries(this.sql.exec("SELECT key, body FROM docs").toArray().map(r => [r.key, JSON.parse(r.body)]));
  }
  write(key, body) {
    this.sql.exec("INSERT INTO docs VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET body = excluded.body", key, body);
  }
  /** Records a failed login. */
  loginFailed(ip) { this.sql.exec("INSERT INTO logins VALUES (?, ?)", ip, Date.now()); }
  /** True after 10 failed logins from one address within 15 minutes. */
  loginsBlocked(ip) {
    this.sql.exec("DELETE FROM logins WHERE at < ?", Date.now() - 15 * 60_000);
    return this.sql.exec("SELECT COUNT(*) AS n FROM logins WHERE ip = ?", ip).one().n >= 10;
  }
  async fetch(request) {
    const id = new URL(request.url).pathname.slice(1);
    if (request.method === "PUT") {
      const bytes = await request.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > MAX_IMAGE) return new Response(null, { status: 413 });
      this.ctx.storage.transactionSync(() => {
        this.sql.exec("INSERT INTO images VALUES (?, ?)", id, request.headers.get("content-type"));
        for (let n = 0; n * CHUNK < bytes.byteLength; n++)
          this.sql.exec("INSERT INTO chunks VALUES (?, ?, ?)", id, n, bytes.slice(n * CHUNK, (n + 1) * CHUNK));
      });
      return new Response(null, { status: 201 });
    }
    const image = this.sql.exec("SELECT type FROM images WHERE id = ?", id).toArray()[0];
    if (!image) return new Response("Not found", { status: 404 });
    const parts = this.sql.exec("SELECT data FROM chunks WHERE id = ? ORDER BY n", id).toArray().map(r => r.data);
    return new Response(new Blob(parts), { headers: { "content-type": image.type } });
  }
}

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
const fail = (status, error) => json({ error }, status);

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function sign(secret, text) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}
/** Compares two strings without leaking how much of them matches. */
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest("SHA-256", enc.encode(s))));
  return crypto.subtle.timingSafeEqual(x, y);
}
// The session is signed with the password itself, so changing the password signs everyone out.
async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /(?:^|;\s*)session=(\d+)\.([0-9a-f]{64})/.exec(request.headers.get("cookie") || "");
  return !!m && Number(m[1]) > Date.now() && same(m[2], await sign(env.ADMIN_PASSWORD, "session:" + m[1]));
}

/** What visitors may see: no drafts, no hidden plots, and no coordinates when they are switched off. */
function publicView(all) {
  const out = { ...all };
  out.news = (all.news || []).filter(n => !n.draft);
  if (all.map) {
    const m = { ...all.map, plots: (all.map.plots || []).filter(p => !p.hidden) };
    if (!m.showCoords) {
      const { originX: ox, originZ: oz } = m;
      m.plots = m.plots.map(p => ({ ...p, points: p.points.map(([x, z]) => [x - ox, z - oz]) }));
      m.originX = m.originZ = 0;
    }
    out.map = m;
  }
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), path = url.pathname, method = request.method;
    const store = env.ARCHIVE.get(env.ARCHIVE.idFromName("main"));
    const content = async () => {
      const seed = await (await env.ASSETS.fetch(new URL("/data/seed.json", url))).json();
      return { ...seed, ...(await store.readAll()) };
    };

    if (path.startsWith("/media/") && method === "GET") {
      const id = path.slice(7);
      if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
      const cached = await caches.default.match(request);
      if (cached) return cached;
      const found = await store.fetch("https://archive/" + id);
      if (!found.ok) return new Response("Not found", { status: 404 });
      const res = new Response(found.body, { headers: { "content-type": found.headers.get("content-type"), "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
      ctx.waitUntil(caches.default.put(request, res.clone()));
      return res;
    }
    if (path === "/api/content" && method === "GET") return json(publicView(await content()));

    // Everything below changes something or is private.
    if (method !== "GET" && request.headers.get("origin") !== url.origin) return fail(403, "This request came from another site.");

    if (path === "/api/login" && method === "POST") {
      if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < MIN_PASSWORD)
        return fail(503, `Editing is locked until ADMIN_PASSWORD is set in Cloudflare, with at least ${MIN_PASSWORD} characters.`);
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      if (await store.loginsBlocked(ip)) return fail(429, "Too many wrong passwords. Try again in 15 minutes.");
      const { password } = await request.json().catch(() => ({}));
      if (typeof password !== "string" || !(await same(password, env.ADMIN_PASSWORD))) { await store.loginFailed(ip); return fail(401, "That password is not right."); }
      const until = Date.now() + SESSION_DAYS * 864e5;
      return json({ ok: true }, 200, { "set-cookie": `session=${until}.${await sign(env.ADMIN_PASSWORD, "session:" + until)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}` });
    }
    if (path === "/api/logout" && method === "POST")
      return json({ ok: true }, 200, { "set-cookie": "session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });

    if (!path.startsWith("/api/admin/")) return fail(404, "Not found.");
    if (!(await isAdmin(request, env))) return fail(401, "Please sign in.");

    if (path === "/api/admin/content" && method === "GET") return json(await content());
    if (path.startsWith("/api/admin/docs/") && method === "PUT") {
      const key = path.slice(16);
      if (!DOCS.includes(key)) return fail(404, "There is no such section.");
      const text = await request.text();
      if (enc.encode(text).length > MAX_DOC) return fail(413, "This section is too long to save.");
      let doc; try { doc = JSON.parse(text); } catch { return fail(400, "The content could not be read."); }
      const wantsList = key !== "site" && key !== "map";
      if (!doc || typeof doc !== "object" || Array.isArray(doc) !== wantsList) return fail(400, "The content has the wrong shape.");
      await store.write(key, text);
      return json({ ok: true });
    }
    if (path === "/api/admin/images" && method === "POST") {
      const type = request.headers.get("content-type") || "";
      if (!IMAGE_TYPES.includes(type)) return fail(415, "Use a PNG, JPEG, WebP or GIF image.");
      if (Number(request.headers.get("content-length")) > MAX_IMAGE) return fail(413, "Images can be up to 20 MB.");
      const id = crypto.randomUUID();
      const saved = await store.fetch("https://archive/" + id, { method: "PUT", headers: { "content-type": type }, body: request.body });
      return saved.ok ? json({ src: "media/" + id }, 201) : fail(413, "Images can be up to 20 MB.");
    }
    return fail(404, "Not found.");
  }
};
