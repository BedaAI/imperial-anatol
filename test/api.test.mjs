// Runs the real Worker locally and checks sign-in, saving, uploads and what visitors can see.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const PORT = 8799, base = `http://localhost:${PORT}`, dir = mkdtempSync(join(tmpdir(), "anatol-")), password = "test-password-only-local";
const env = join(dir, "vars"); writeFileSync(env, `ADMIN_PASSWORD=${password}\n`);
const w = spawn("npx", ["wrangler", "dev", "--port", PORT, "--persist-to", dir, "--env-file", env, "--show-interactive-dev-session=false"], { detached: true, stdio: ["ignore", "pipe", "pipe"] });
let log = ""; w.stdout.on("data", d => log += d); w.stderr.on("data", d => log += d);
let cookie = "";
const req = (path, o = {}) => fetch(base + path, { ...o, headers: { origin: base, cookie, ...o.headers } });
const put = (key, doc) => req("/api/admin/docs/" + key, { method: "PUT", body: JSON.stringify(doc) });
const login = p => req("/api/login", { method: "POST", body: JSON.stringify({ password: p }) });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(base + "/api/content")).ok) break; } catch {} if (i > 60) throw new Error("Worker did not start\n" + log); await new Promise(r => setTimeout(r, 500)); }
  const pub = async () => (await req("/api/content")).json();
  assert.equal((await pub()).site.ip, "play.bartolsmp.net");
  assert.equal((await req("/api/admin/content")).status, 401);
  assert.equal((await put("news", [])).status, 401);
  assert.equal((await login("wrong")).status, 401);
  assert.equal((await req("/api/login", { method: "POST", body: "{}", headers: { origin: "https://evil.example" } })).status, 403);
  const ok = await login(password); assert.equal(ok.status, 200);
  const set = ok.headers.get("set-cookie"); assert.match(set, /HttpOnly; Secure; SameSite=Strict/); const good = set.split(";")[0];
  cookie = good.replace(/=\d+/, "=9999999999999"); assert.equal((await req("/api/admin/content")).status, 401, "a forged expiry is refused");
  cookie = good; assert.equal((await req("/api/admin/content")).status, 200);
  assert.equal((await put("news", [{ id: "a", title: "Shown", date: "2026-01-01" }, { id: "b", title: "Secret", date: "2026-01-02", draft: true }])).status, 200);
  assert.deepEqual((await pub()).news.map(n => n.title), ["Shown"]);
  assert.equal((await put("news", {})).status, 400); assert.equal((await put("nope", [])).status, 404);
  const map = { image: "img/sample-map.png", width: 9, height: 9, scale: 1, originX: 1000, originZ: -500, showCoords: false, plots: [{ id: "x", points: [[1010, -490]] }, { id: "vault", hidden: true, points: [[1, 1]] }] };
  await put("map", map); const seen = await pub();
  assert.deepEqual(seen.map.plots, [{ id: "x", points: [[10, 10]] }]); assert.ok(!JSON.stringify(seen.map).includes("1000"), "real coordinates are not sent");
  const big = crypto.getRandomValues(new Uint8Array(65536)), bytes = new Uint8Array(5_000_000).map((_, i) => big[i % 65536]);
  const up = await req("/api/admin/images", { method: "POST", headers: { "content-type": "image/png" }, body: bytes }); assert.equal(up.status, 201);
  const img = await fetch(base + "/" + (await up.json()).src); assert.equal(img.headers.get("content-type"), "image/png");
  assert.ok(Buffer.from(await img.arrayBuffer()).equals(Buffer.from(bytes)), "the image comes back unchanged");
  assert.equal((await req("/api/admin/images", { method: "POST", headers: { "content-type": "image/svg+xml" }, body: "<svg/>" })).status, 415);
  assert.match((await fetch(base + "/")).headers.get("content-security-policy"), /default-src 'self'/);
  cookie = ""; for (let i = 0; i < 9; i++) await login("wrong"); assert.equal((await login(password)).status, 429, "repeated guesses are blocked");
  console.log("All checks passed");
} catch (e) { console.error(e, log.slice(-2500)); process.exitCode = 1; }
finally { process.kill(-w.pid); await new Promise(r => setTimeout(r, 800)); if (existsSync(dir)) rmSync(dir, { recursive: true, force: true }); }
