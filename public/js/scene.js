/* Moving pixel art. Everything runs from one 12-frames-a-second clock, like an old game, and stops when hidden. */
const still = matchMedia("(prefers-reduced-motion: reduce)");
let jobs = [], tick = 0, last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (now - last < 83 || document.hidden) return; last = now; tick++;
  for (const j of jobs) if (j.seen && (!still.matches || !j.drawn)) { j.draw(tick); j.drawn = true; }
}
requestAnimationFrame(loop);
const eye = new IntersectionObserver(es => es.forEach(e => jobs.forEach(j => { if (j.el === e.target) j.seen = e.isIntersecting; })), { rootMargin: "80px" });
/** Runs draw(frame) while el is on screen. Jobs marked `keep` survive a page change. */
export function animate(el, draw, keep = false) { const j = { el, draw, keep, seen: true, drawn: false }; jobs.push(j); eye.observe(el); draw(tick); return j; }
export function clear() { jobs = jobs.filter(j => { if (!j.keep) eye.unobserve(j.el); return j.keep; }); }
export const picture = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

/** A flag flying from a pole on its left. */
export async function fly(canvas, url) {
  const i = await picture(url).catch(() => null); if (!i) return canvas.remove();
  const w = canvas.width, h = canvas.height, g = canvas.getContext("2d"), pad = 12, phase = Math.random() * 9;
  animate(canvas, t => {
    g.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const k = x / w, y = Math.round(Math.sin(k * 7 - t * .42 + phase) * 7 * k / 2) * 2, s = Math.cos(k * 7 - t * .42 + phase) * k;
      g.drawImage(i, x / w * i.width, 0, 4 / w * i.width, i.height, x, pad + y, 4, h - pad * 2);
      g.fillStyle = s > 0 ? `rgba(255,255,255,${s * .2})` : `rgba(10,10,40,${-s * .28})`; g.fillRect(x, pad + y, 4, h - pad * 2);
    }
  });
}
/** The Empire's banner, hanging from the top of the page. */
export async function hang(canvas) {
  const i = await picture("img/flag-px.png"), g = canvas.getContext("2d");
  animate(canvas, t => {
    g.clearRect(0, 0, 24, 44);
    for (let y = 0; y < 40; y++) { const k = y / 40, x = Math.round(Math.sin(k * 4 - t * .22) * 1.7 * k); g.drawImage(i, 0, y, 20, 1, 2 + x, y, 20, 1); const s = Math.cos(k * 4 - t * .22) * k; g.fillStyle = s > 0 ? `rgba(255,255,255,${s * .1})` : `rgba(0,0,0,${-s * .25})`; g.fillRect(2 + x, y, 20, 1); }
  }, true);
}

/* ---- the skyline ---- */
export const TIMES = ["Dawn", "Day", "Dusk", "Night"];
export const timeNow = (h = new Date().getHours()) => h < 5 || h >= 21 ? 3 : h < 8 ? 0 : h < 17 ? 1 : 2;
const SKY = [["#33427f", "#5b5f9f", "#9a78a8", "#dd8f93", "#f6b98a", "#fbe0a6"], ["#1f62b4", "#2f7ac8", "#4b95d8", "#74b2e3", "#a3d0ea", "#cfe8ec"], ["#15172b", "#1a2450", "#1f3b7c", "#2a5f9c", "#3f92a8", "#8fc0ae", "#f1d58a"], ["#090b1a", "#0d1128", "#121a3c", "#182552", "#20346b", "#2d4a80"]];
// Colours by index: mosque wall x3, dome x3, houses x2, roofs x2, sea wall x3, hill, gold, windows, far city x3, far windows, far hill
const CITY = [
  "c79a92 ecc3a8 8f6a7d 5f8494 8fb0b0 46647c b98784 cf9c8c a04c48 7a3a42 6d5a70 a58793 4f4159 7f6f7a fed83d ffe9a0 b58fa6 cfa6ae 9c7a98 e9bfae a887a4",
  "e6dcc3 fbf5e2 b9ab93 2b8f95 5cb8b8 1f6b76 e9d3ac d9b78c b9472f 8f3526 9a9484 c4bda8 766f64 5f8a48 fed83d 3a4a66 8fb3cd a9c8dc 7a9fbd 6f93b2 86ad9c",
  "2b3a63 4a5f92 1d2747 2f4f7c 4f74a0 1f3358 27355c 2e3f6b 7c3330 5d2628 1b2138 39456d 12162a 28497a fed83d ffe27a 4d83a3 5f97b0 437394 8fc0ae 4a7f9f",
  "182142 2b3a66 0f1630 1d3054 33507c 131f3c 151e3d 1a2547 452329 341b22 0e1226 242d4e 090c1a 14224a e0b93a ffd75a 1c2d57 25396a 172549 5d6f92 182850"].map(s => s.split(" ").map(c => "#" + c));
const WATER = ["#6f6a9c", "#2c6fb8", "#152a55", "#0a1230"], CLOUD = ["#ffd9c4", "#ffffff", "#5d7fae", "#26345f"], GLINT = [["#ffe0a8", "#c79bb4"], ["#cfeaf5", "#6fb0e0"], ["#4f8fae", "#d9b84f"], ["#33508a", "#c9a53c"]];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const surface = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: false })]; };
function recolour(img, table) {
  const [c, g] = surface(img.width, img.height); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), t = table.map(rgb);
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) { const [r, q, b] = t[Math.min(d.data[i], 21) - 1] || t[0]; d.data[i] = r; d.data[i + 1] = q; d.data[i + 2] = b; }
  g.putImageData(d, 0, 0); return c;
}
function boat() {
  const [c, g] = surface(36, 38), r = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  for (let i = 0; i < 6; i++) r(i ? "#3a2417" : "#7a5330", 1 + i, 30 + i, 33 - i * 2, 1);
  for (const [m, h] of [[9, 20], [22, 26]]) { r("#3a2417", m, 27 - h, 1, h + 3); for (let i = 0; i < h; i++) r(i % 6 ? "#f0ede2" : "#a5342a", m + 1, 30 - h + i, 2 + i * .45, 1); }
  r("#fed83d", 16, 1, 6, 4); return c;
}
export async function skyline(canvas, start) {
  const [farImg, cityImg] = await Promise.all([picture("img/sky-far.png"), picture("img/sky-city.png")]), ship = boat(), g = canvas.getContext("2d");
  let time = start, W = 0, H = 0, SEA = 0, px = 3, sky, far, city, stars, glints, clouds, aim = 0, lean = 0;
  const paint = () => {
    if (!W || SEA < 1) return;
    far = recolour(farImg, CITY[time]); city = recolour(cityImg, CITY[time]);
    const [c, s] = surface(W, SEA), d = s.createImageData(W, SEA), cs = SKY[time].map(rgb);
    for (let y = 0; y < SEA; y++) { const p = Math.pow(y / SEA, 1.1) * (cs.length - 1); for (let x = 0; x < W; x++) { const q = cs[Math.max(0, Math.min(cs.length - 1, Math.floor(p + (BAYER[(y % 4) * 4 + x % 4] / 16 - .5) * .9 + .5)))], i = (y * W + x) * 4; d.data.set([q[0], q[1], q[2], 255], i); } }
    s.putImageData(d, 0, 0); sky = c;
  };
  const size = () => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw) return; px = cw < 760 ? 2 : Math.max(3, Math.ceil(cw / 640));
    W = canvas.width = Math.ceil(cw / px); H = canvas.height = Math.ceil(ch / px); SEA = H - 46; g.imageSmoothingEnabled = false;
    stars = Array.from({ length: Math.round(W / 4) }, () => [Math.random() * W | 0, Math.random() * SEA * .6 | 0, Math.random() * 40]);
    glints = Array.from({ length: Math.round(W / 3) }, () => [Math.random() * W | 0, SEA + 3 + Math.random() * 42 | 0, 2 + Math.random() * 7 | 0, Math.random() * 40]);
    clouds = Array.from({ length: Math.max(3, Math.round(W / 110)) }, (_, i) => ({ x: i * 120 + Math.random() * 60, y: 8 + Math.random() * SEA * .36, w: 26 + Math.random() * 30, v: .06 + Math.random() * .1 })); paint(); job && (job.drawn = false);
  };
  let job = null; size(); if (!W) return { set() {} }; new ResizeObserver(size).observe(canvas);
  canvas.parentElement.addEventListener("pointermove", e => { aim = (e.clientX / innerWidth - .5) * 2; });
  job = animate(canvas, t => {
    lean += (aim - lean) * .12; const r = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const ox = Math.max(W - 640, Math.min(0, Math.round(W * (W < 260 ? .56 : .68)) - 380));
    g.globalAlpha = 1; g.drawImage(sky, 0, 0);
    if (time > 1) for (const [x, y, o] of stars) if ((t + o) % 40 > 4) r(o < 6 ? "#fed83d" : o < 20 ? "#dfe6f5" : "#7f93c4", x, y, 1, 1);
    const sx = W * .86, sy = [SEA * .5, SEA * .12, SEA * .55, SEA * .12][time];                    // square, like every sun and moon in this world
    if (time === 3) { r("#aab6d4", sx, sy, 15, 15); r("#e6ebf7", sx + 1, sy + 1, 13, 13); r("#bcc6de", sx + 3, sy + 4, 4, 3); r("#bcc6de", sx + 8, sy + 8, 3, 3); }
    else { const c = [["#ffcf8a", "#fff0c0"], ["#ffe27a", "#fffbe0"], ["#f6a65a", "#ffe08a"]][time]; g.globalAlpha = .25; r(c[0], sx - 3, sy - 3, 22, 22); g.globalAlpha = 1; r(c[0], sx, sy, 16, 16); r(c[1], sx + 2, sy + 2, 12, 12); }
    g.globalAlpha = [.75, .9, .45, .5][time];
    for (const c of clouds) { c.x += c.v; if (c.x > W + 10) c.x = -c.w - 10; r(CLOUD[time], c.x, c.y + 4, c.w, 5); r(CLOUD[time], c.x + 6, c.y, c.w * .5, 4); r(CLOUD[time], c.x + c.w * .45, c.y + 2, c.w * .4, 3); }
    g.globalAlpha = 1; g.drawImage(far, ox - Math.round(lean * 2), SEA - 169); g.drawImage(city, ox - Math.round(lean * 5), SEA - 169);
    const fx = ox - Math.round(lean * 5) + 217; r("#2b1a0a", fx, SEA - 108, 1, 15);                       // pennant on the round tower
    for (let i = 0; i < 13; i++) { const y = SEA - 108 + Math.round(Math.sin(i * .6 - t * .5) * i / 9); r(i > 3 && i < 9 ? "#fed83d" : "#1d1d21", fx + 1 + i, y, 1, 6); if (i > 3 && i < 9) { r("#1d1d21", fx + 1 + i, y, 1, Math.abs(i - 6)); r("#1d1d21", fx + 1 + i, y + 6 - Math.abs(i - 6), 1, Math.abs(i - 6)); } }
    if (time < 2) for (let i = 0; i < 5; i++) { const x = (t * .5 + i * 23 + i * i * 9) % (W + 40) - 20, y = 30 + i * 9 + Math.sin(t * .08 + i) * 5, up = (t + i) % 6 < 3; r("#2a3550", x, y, 2, 1); r("#2a3550", x - 2, y + (up ? -1 : 1), 2, 1); r("#2a3550", x + 2, y + (up ? -1 : 1), 2, 1); }
    for (let y = 0; y < H - SEA; y++) { const o = Math.round(Math.sin(y * 1.3 - t * .35) * (1 + y / 20)); g.drawImage(canvas, 0, Math.max(0, SEA - 2 - Math.floor(y * 3.4)), W, 1, o, SEA + y, W, 1); g.globalAlpha = .42 + y / 120 + ((y + (t >> 3)) % 5 ? 0 : .16); r(WATER[time], 0, SEA + y, W, 1); g.globalAlpha = 1; }
    for (const [x, y, w, o] of glints) if ((t + o * 3) % 40 < 26) r(GLINT[time][o < 10 ? 1 : 0], x + ((t + o) % 40) / 14, y, w, 1);
    for (const [i, v, y] of [[0, .16, 8], [1, .1, -2]]) { const x = (t * v + W * (i ? .78 : .3)) % (W + 60) - 40; if (time === 3) g.filter = "none"; g.drawImage(ship, Math.round(x), SEA - 14 + y + Math.round(Math.sin(t * .12 + i * 2))); g.globalAlpha = .35; r("#0a1230", x + 6, SEA + 22 + y, 24, 1); g.globalAlpha = 1; }
  });
  return { set(n) { time = n; paint(); job.drawn = false; } };
}

/** People of the government taking a walk. Each has a real face on a small body. */
export async function walkers(canvas, faces) {
  const body = await picture("img/walker.png"), heads = (await Promise.all(faces.map(f => picture(f).catch(() => null)))).filter(Boolean), g = canvas.getContext("2d");
  const size = () => { canvas.width = Math.ceil(canvas.clientWidth / 2); g.imageSmoothingEnabled = false; }; size(); if (!canvas.width) return; new ResizeObserver(size).observe(canvas);
  const ps = heads.map((h, i) => ({ h, x: 90 + i * 170, v: i % 2 ? -.45 : .5, wait: 0 }));
  animate(canvas, t => { const W = canvas.width; g.clearRect(0, 0, W, 32);
    for (const p of ps) { if (p.wait) p.wait--; else { p.x += p.v; if (Math.random() < .006) p.wait = 30; if (p.x < 6 || p.x > W - 24) p.v *= -1; } const step = p.wait ? 0 : (t >> 2) % 2; g.drawImage(body, step * 12, 0, 12, 14, Math.round(p.x), 17, 12, 14); g.drawImage(p.h, Math.round(p.x) - 1, 4 - step, 13, 13); } });
}
