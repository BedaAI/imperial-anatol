import { esc, src, face, date, prose, summary, RELATIONS, PLOT_TYPES } from "./util.js";
import { showMap } from "./map.js";
import { animate, clear, fly, hang, skyline, walkers, TIMES, timeNow } from "./scene.js";

/** key, name in the menu, line on the street sign */
const PAGES = [["leaders", "Leaders", "The palace"], ["hierarchy", "Hierarchy", "The great tower"], ["constitution", "Constitution", "The hall of law"], ["diplomacy", "Diplomacy", "The embassy"], ["map", "Map", "The mapmaker"], ["news", "News", "The town crier"], ["archive", "Archive", "The library"], ["capital", "Our Capital", "The gallery"], ["server", "Join", "The city gate"]];
const $ = s => document.querySelector(s), main = $("#main"), nav = $("#nav"), menu = $("#menu"), chat = $("#chat"), q = $("#q");
/** All content. `live` is false when there is no server behind the page, as in a preview. */
export const state = { data: null, live: false };
let liveMap = null, article = 0, whole = false, shot = 0, hour = timeNow();

const newsSorted = d => d.news.filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date));
const name = o => o.username ? esc(o.username) : "Seat vacant";
const proposed = o => o.proposed ? ' <span class="tag">Proposed</span>' : "";
const rel = r => { const [c, t] = RELATIONS[r] || ["#c3c9c8", "#1d1d21"]; return `<span class="rel" style="--c:${c};--t:${t}">${esc(r)}</span>`; };
const standing = n => { const i = Object.keys(RELATIONS).indexOf(n.relation); return i < 0 ? 99 : i; };
const cover = n => src(n.cover) ? `<img class="cover${n.cover.startsWith("img/") ? " px" : ""}" src="${esc(src(n.cover))}" alt="" loading="lazy">` : "";
const sign = (title, intro) => `<div class="sign"><h1>${title}</h1><p>${intro}</p></div>`;
const room = (cls, inner) => `<section class="room ${cls}">${inner}</section>`;
/** The flags that came with the site are SVG, which not every browser can draw on a canvas, so the PNG copy is waved. */
const waved = f => src(f).replace(/^img\/(sy|eg|ma|sa|ps)\.svg$/, "img/flag-$1.png");
const flag = (n, w, h) => src(n.flag) ? `<canvas class="fl" width="${w}" height="${h}" data-fly="${esc(waved(n.flag))}" role="img" aria-label="Flag of ${esc(n.name)}"></canvas>` : "";
const paperNews = n => `<p class="when">${date(n.date)}${n.category ? `, ${esc(n.category)}` : ""}</p>`;
const serverCard = d => `<div class="slot"><img src="img/bartol.png" alt="" width="96" height="96"><div><h2>${esc(d.site.serverName)}</h2><p>${esc(d.site.ip)}</p>${d.site.port ? `<p>Bedrock port: ${esc(d.site.port)}</p>` : ""}<p class="motd">${esc(d.site.status)}${d.site.editions ? `. ${esc(d.site.editions)}` : ""}</p></div></div>`;

const wanted = d => { const v = d.offices.filter(o => !o.username && !o.proposed); return v.length ? `<div class="paper wanted"><h2>Wanted</h2><p>The Emperor seeks loyal citizens for ${v.length === 1 ? "this seat" : "these seats"}:</p><ul>${v.map(o => `<li><b>${esc(o.title)}</b></li>`).join("")}</ul><p><a href="#leaders">Read what each one does</a></p></div>` : ""; };
/** A drawing to fill a frame until there is a real screenshot. */
const sketch = t => { const k = [[/palace|throne/i, "leaders"], [/wall|gate/i, "server"], [/trade|market|bazaar|shop/i, "map"], [/tower/i, "hierarchy"], [/library/i, "archive"]].find(x => x[0].test(t)); return /harbou?r|port|sea/i.test(t) ? '<img class="px" src="img/skyline.png" alt="" style="object-position:0 100%">' : `<span class="drawn"><img class="px" src="img/b-${k ? k[1] : "capital"}.png" alt=""></span>`; };
const views = {
  home(d) {
    const [top, ...more] = newsSorted(d);
    return `<section class="hero"><canvas id="sky" role="img" aria-label="Pixel-art view of Constantinople by the sea, with a domed mosque, a round tower, sea walls and two sailing ships"></canvas>
      <div class="wrap"><h1>Imperial Anatol</h1><p>An empire built block by block, ruled from ${esc(d.site.capital)}.</p>
      <div class="actions"><a class="btn gold" href="#server">Join the Empire</a><a class="btn" href="#street" data-go="street">Walk the city</a></div></div>
      <button id="clock" class="btn small" aria-label="Change the time of day">${TIMES[hour]}</button></section>
    ${d.site.notice ? `<div class="ribbon"><p>${esc(d.site.notice)}</p></div>` : ""}
    <section class="street" id="street"><h2>Walk the city</h2><p>Every building is open. Step inside one.</p>
      <div class="road" tabindex="0" role="group" aria-label="Buildings of the capital"><div class="row">${PAGES.map(([k, n, t]) => `<a href="#${k}"><img src="img/b-${k}.png" alt="" width="168" height="192"><b>${n}</b><span>${t}</span></a>`).join("")}<canvas class="folk" height="32" aria-hidden="true"></canvas></div></div>
      <label class="walk"><span>Drag to walk</span><input type="range" min="0" max="1000" value="0" aria-label="Walk along the street"></label></section>
    <section class="room r-stone"><div class="wrap split">
      <article class="paper gazette"><p class="mast">The Imperial Gazette</p>${top ? `<a href="#news-${esc(top.id)}" tabindex="-1" aria-hidden="true">${cover(top)}</a>${paperNews(top)}<h2><a href="#news-${esc(top.id)}">${esc(top.title)}</a></h2><p>${esc(summary(top.body))}</p><p><a href="#news-${esc(top.id)}">Read the full story</a></p>${more.length ? `<ul>${more.slice(0, 3).map(n => `<li><a href="#news-${esc(n.id)}">${esc(n.title)}</a> <span class="when">${date(n.date)}</span></li>`).join("")}</ul>` : ""}` : "<p>No announcements yet.</p>"}</article>
      <div class="plaques"><div class="gframe"><h2>Our ruler</h2><div class="ruler">${(e => e ? `${face(e)}<div><h3>${name(e)}</h3><p>${esc(e.title)} of Anatol</p><a class="btn small" href="#leaders">Enter the palace</a></div>` : "")(d.offices.find(o => o.rank === 1))}</div></div>
      <div class="gframe dark">${serverCard(d)}<button class="btn gold" data-copy="${esc(d.site.ip)}">Copy server address</button></div>${wanted(d)}</div></div></section>
    <section class="room r-night allies"><h2>Flags beside ours</h2><div class="poles">${[...d.nations].filter(n => standing(n) < 3).sort((a, b) => standing(a) - standing(b)).map(n => `<a href="#diplomacy"><span class="pole">${flag(n, 200, 150)}</span><b>${esc(n.name)}</b>${rel(n.relation)}</a>`).join("")}</div></section>`;
  },
  leaders(d) {
    const e = d.offices.find(o => o.rank === 1), rest = d.offices.filter(o => o !== e).sort((a, b) => a.rank - b.rank);
    return room("r-night hall", sign("Leaders", "The throne room of Imperial Anatol") + `<i class="torch" style="left:12%"></i><i class="torch" style="right:12%"></i>` +
      (e ? `<div class="throne"><div class="seat">${face(e)}</div></div><div class="gframe edict"><h2>${name(e)}</h2><h3>${esc(e.title)} of Anatol <span class="style">${esc(e.style)}</span></h3><p>${esc(e.duties)}</p><p class="soft">${esc(e.seat)}</p></div>` : "")) +
      `<div class="dado" aria-hidden="true"></div>` + room("r-stone", `<h2 class="onwall">The Imperial Council</h2><div class="niches">${rest.map(o => `<article><div class="niche ${o.username ? "" : "empty"}">${face(o)}</div><div class="plate"><h3>${esc(o.title)}${proposed(o)}</h3><p class="style">${esc(o.style)}</p><p class="who">${name(o)}</p><p>${esc(o.duties)}</p><p class="soft">${esc(o.seat)}</p></div></article>`).join("")}</div>`);
  },
  hierarchy(d) {
    const levels = [...new Set(d.ranks.map(r => +r.level))].sort((a, b) => a - b), n = levels.length;
    const held = r => d.offices.filter(o => o.username && (o.title === r.title || (/council/i.test(r.title) && +o.rank === 3)));
    return room("r-sky", sign("Hierarchy", "Climb from the city gate to the throne") + `<i class="cloud" style="top:14%;animation-duration:90s"></i><i class="cloud" style="top:34%;animation-duration:130s;animation-delay:-60s"></i><i class="cloud" style="top:56%;animation-duration:110s;animation-delay:-30s"></i>
      <div class="tower"><img class="cap" src="img/tower-top.png" alt="" width="600" height="210"><ol>${levels.map((l, i) => { const rs = d.ranks.filter(r => +r.level === l); return `<li style="--w:${(56 + i * 44 / Math.max(1, n - 1)).toFixed(1)}%">${rs.map(r => { const h = held(r); return `<article>${h.length ? `<div class="faces">${h.map(o => `<span title="${esc(o.username)}">${face(o)}</span>`).join("")}</div>` : ""}<div><h2>${esc(r.title)} <span class="style">${esc(r.style)}</span>${proposed(r)}</h2><p>${esc(r.duties)}</p><p class="by">${esc(r.who)}. Chosen by: ${esc(r.appointed)}.</p></div></article>`; }).join("")}</li>`; }).join("")}</ol></div><div class="soil" aria-hidden="true"></div>`);
  },
  constitution(d) {
    const all = d.constitution, a = all[article = Math.max(0, Math.min(article, all.length - 1))], open = all.filter(x => !x.settled).length;
    const text = x => (x.settled ? "" : "<p><b>Still to be written. This article will settle:</b></p>") + prose(x.body);
    return room("r-planks", sign("The Constitution", open ? `A draft, with ${open} articles still to be decided` : "The founding law of the Empire") +
      (whole ? `<div class="paper scroll-all">${all.map((x, i) => `<section><h2>Article ${i + 1}. ${esc(x.title)}</h2><div class="prose">${text(x)}</div></section>`).join("")}</div>`
        : `<div class="book" aria-live="polite"><div class="leaf left"><div class="rose"><span>${article + 1}</span></div><h2>${esc(a.title)}</h2><p class="soft">Article ${article + 1} of ${all.length}</p></div><div class="leaf right"><div class="prose">${text(a)}</div></div><i class="turning" aria-hidden="true"></i></div>
      <div class="turns"><button class="btn" data-page="${article - 1}" ${article ? "" : "disabled"}>Previous</button><button class="btn gold" data-page="${article + 1}" ${article < all.length - 1 ? "" : "disabled"}>Next article</button></div>`) +
      `<div class="contents gframe"><h2>Contents</h2><div>${all.map((x, i) => `<button data-page="${i}" ${!whole && i === article ? 'aria-current="true"' : ""}><b>${i + 1}</b> ${esc(x.title)}</button>`).join("")}</div><button class="btn small" data-whole>${whole ? "Read as a book" : "Show every article on one page"}</button></div>`);
  },
  diplomacy(d) {
    const groups = Object.keys(RELATIONS).map(r => [r, d.nations.filter(n => n.relation === r)]).filter(g => g[1].length), other = d.nations.filter(n => !RELATIONS[n.relation]); if (other.length) groups.push(["Other nations", other]);
    const lines = { "Strategic Partner": "Our closest bond, above every other ally.", "Close Ally": "We fight, build and trade together.", "Treaty Ally": "We are bound by a signed treaty.", "Neutral": "No agreement and no quarrel.", "Hostile State": "At war with us or a danger to our citizens." };
    return room("r-stone court", sign("Diplomacy", "The court of flags") + d.alliances.map(a => `<div class="gframe bloc"><div><h2>${esc(a.name)}</h2><p>${esc(a.note)}</p></div><p>Our standing<b>${esc(a.standing)}</b></p></div>`).join("") +
      groups.map(([r, ns], i) => `<div class="rank ${i ? "" : "first"}"><h2>${rel(r)}</h2><p>${lines[r] || ""}</p><div class="poles">${ns.map(n => `<article><span class="pole">${flag(n, i ? 240 : 320, i ? 180 : 236)}</span><div class="plate"><h3>${esc(n.name)}</h3><p>Leader: ${esc(n.username || n.leader || "Unknown")}</p>${n.note ? `<p>${esc(n.note)}</p>` : ""}</div></article>`).join("")}</div></div>`).join("") +
      `<div class="gframe key"><h2>All five standings</h2><dl>${Object.entries(lines).map(([k, t]) => `<dt>${rel(k)}</dt><dd>${t}</dd>`).join("")}</dl></div>`);
  },
  map(d) {
    const used = [...new Set(d.map.plots.map(p => p.type))];
    return `<section class="mapwrap" id="maproot"><div id="map" aria-label="Map of the city"></div><div class="gframe mapside"><h1>City map</h1>${d.map.sample ? `<p class="note"><b>Sample map.</b> This invented town shows how the real map will work once the city is built.</p>` : ""}<label><span>Search by place, owner or type</span><input id="plot-search" type="search"></label>
    <div class="types" role="group" aria-label="Show or hide types">${used.map(t => `<button aria-pressed="true" data-type="${esc(t)}"><i class="sw" style="--c:${PLOT_TYPES[t] || "#fff"}"></i>${esc(t)}</button>`).join("")}</div><b id="plot-count" aria-live="polite"></b><ul class="plots"></ul></div></section>`;
  },
  news(d) {
    const all = newsSorted(d);
    return room("r-cork", sign("News", "Pinned up by the town crier") + `<div class="board">${all.map((n, i) => `<article class="paper pin ${i ? "" : "big"}">${i ? "" : '<p class="mast">The Imperial Gazette</p>'}<a href="#news-${esc(n.id)}" tabindex="-1" aria-hidden="true">${cover(n)}</a>${paperNews(n)}<h2><a href="#news-${esc(n.id)}">${esc(n.title)}</a></h2><p>${esc(summary(n.body))}</p></article>`).join("") || '<article class="paper pin big"><p>No announcements yet.</p></article>'}</div>`);
  },
  story(d, id) {
    const n = newsSorted(d).find(n => n.id === id); if (!n) return views.missing();
    return room("r-cork", `<article class="paper pin sheet"><p class="mast">The Imperial Gazette</p><h1>${esc(n.title)}</h1>${paperNews(n)}${cover(n)}<div class="prose">${prose(n.body)}</div><p><a class="btn" href="#news">Back to the board</a></p></article>`);
  },
  archive(d) {
    const kinds = [...new Set(d.archive.map(a => a.kind))];
    return room("r-shelves", sign("War and Treaty Archive", "Every war fought and agreement signed") + (kinds.length > 1 ? `<div class="chips" role="group" aria-label="Filter records"><button class="btn small" data-kind="" aria-pressed="true">All</button>${kinds.map(k => `<button class="btn small" data-kind="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join("")}</div>` : "") +
      `<ol class="records">${[...d.archive].sort((a, b) => (b.date || "").localeCompare(a.date || "")).map(a => `<li class="paper" data-kind="${esc(a.kind)}"><img class="seal px" src="img/seal-${["Treaty", "War", "Accession", "Ceasefire", "Declaration"].includes(a.kind) ? a.kind.toLowerCase() : "treaty"}.png" alt="" width="96" height="96"><div><p class="when">${esc(a.kind)}. ${date(a.date) || "Date not recorded"}</p><h2>${esc(a.title)}</h2><p>${esc(a.parties)}. <b>${esc(a.outcome)}.</b></p><div class="prose">${prose(a.body)}</div></div></li>`).join("") || '<li class="paper"><p>No records yet.</p></li>'}</ol>`);
  },
  capital(d) {
    return room("r-stone", sign("Take a Glimpse of Our Capital", `Views of ${esc(d.site.capital)}, as its builders raise it`) + `<i class="torch" style="left:3%"></i><i class="torch" style="right:3%"></i><div class="gallery">${d.gallery.map((g, i) => `<figure>${src(g.image) ? `<button class="wframe" data-shot="${i}" aria-label="Enlarge ${esc(g.title)}"><img src="${esc(src(g.image))}" alt="${esc(g.caption || g.title)}" loading="lazy"></button>` : `<div class="wframe idea">${sketch(g.title)}<p>Drawing. Not built yet</p></div>`}<figcaption class="plate"><h2>${esc(g.title)}</h2><p>${esc(g.caption)}</p></figcaption></figure>`).join("") || '<p class="plate">No pictures yet.</p>'}</div>`) +
      `<dialog id="lightbox"><img alt=""><div><button class="btn small" data-turn="-1">Previous</button><span></span><button class="btn small" data-turn="1">Next</button><button class="btn small" data-close>Close</button></div></dialog>`;
  },
  server(d) {
    const s = d.site, facts = [["Status", s.status], ["Address", s.ip], ["Bedrock port", s.port || "To be announced"], ["Editions", s.editions || "To be announced"], ["Version", s.version || "To be announced"], ["Our capital", s.capital]];
    return room("r-gate", `<div class="split wrap"><div class="gate"><div class="hole"><img class="port" src="img/portcullis.png" alt=""></div><img class="walls" src="img/gate.png" alt="The city gate, closed by an iron portcullis"></div>
      <div class="gframe dark"><h1>Join the Empire</h1>${serverCard(d)}<button class="btn gold wide" data-copy="${esc(s.ip)}">Copy address and open the gate</button><div class="prose">${prose(s.join)}</div>${/^https:\/\//.test(s.discord || "") ? `<a class="btn" href="${esc(s.discord)}" rel="noopener">Open our Discord</a>` : ""}<dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div></div>`);
  },
  missing: () => room("r-stone", sign("Page not found", "This record does not exist or has been withdrawn") + `<p style="text-align:center"><a class="btn gold" href="#home">Return home</a></p>`)
};

/** The street follows the mouse, the slider below it, a finger or the arrow keys. */
function walk(road, bar) {
  const far = () => road.scrollWidth - road.clientWidth; let from = null, moved = false, speed = 0;
  const show = () => { bar.parentNode.hidden = far() < 4; road.classList.toggle("can", far() >= 4); bar.value = far() > 0 ? road.scrollLeft / far() * 1000 : 0; };
  road.addEventListener("scroll", show, { passive: true }); new ResizeObserver(show).observe(road); show();
  bar.addEventListener("input", () => { road.scrollLeft = bar.value / 1000 * far(); });
  road.addEventListener("dragstart", e => e.preventDefault());
  road.addEventListener("pointerdown", e => { speed = 0; moved = false; if (e.pointerType === "mouse" && e.button === 0) from = { x: e.clientX, at: road.scrollLeft, last: e.clientX }; });
  road.addEventListener("pointermove", e => {
    if (!from) return; if (!moved && Math.abs(e.clientX - from.x) > 5) { moved = true; road.setPointerCapture(e.pointerId); road.classList.add("held"); }
    if (moved) { road.scrollLeft = from.at - (e.clientX - from.x); speed = from.last - e.clientX; from.last = e.clientX; }
  });
  const drop = () => { if (!from) return; from = null; road.classList.remove("held"); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const slide = () => { if (Math.abs(speed) < .6 || !road.isConnected) return; road.scrollLeft += speed; speed *= .92; requestAnimationFrame(slide); }; slide(); };
  road.addEventListener("pointerup", drop); road.addEventListener("pointercancel", drop);
  road.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // letting go after a drag is not a click
}
/** Lifts the gate while the ground shakes and dust falls. */
let settle; function openGate() {
  const g = $(".gate"); if (!g) return; const b = document.body, r = g.getBoundingClientRect(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (r.top < 0 || r.top + r.height * .6 > innerHeight) g.scrollIntoView({ block: "center" });
  g.classList.remove("open"); b.classList.remove("quake"); main.classList.remove("enter"); void g.offsetWidth; g.classList.add("open"); if (calm) return;
  b.classList.add("quake"); clearTimeout(settle); settle = setTimeout(() => b.classList.remove("quake"), 2700);
  for (let i = 0; i < 46; i++) { const p = document.createElement("i"), size = 3 * (1 + i % 3); p.className = "dust"; p.style.cssText = `left:${32 + Math.random() * 36}%;top:${38 + Math.random() * 12}%;width:${size}px;height:${size}px;background:${["#c9ccd2", "#8b909b", "#5d6470"][i % 3]}`; g.append(p);
    p.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.random() * 90 - 45}px,${r.height * .52}px)`, opacity: 1, offset: .85 }, { transform: `translate(${Math.random() * 130 - 65}px,${r.height * .53}px)`, opacity: 0 }], { duration: 600 + Math.random() * 700, delay: Math.random() * 1700, easing: "cubic-bezier(.4,0,.9,.6)", fill: "backwards" }).onfinish = () => p.remove(); }
}
const bring = () => {                                                       // start whatever moves on the page just drawn
  main.querySelectorAll("[data-fly]").forEach(c => fly(c, c.dataset.fly));
  const folk = main.querySelector(".folk"); if (folk) walkers(folk, state.data.offices.map(o => src(o.face)).filter(Boolean).slice(0, 4));
  const road = main.querySelector(".road"); if (road) walk(road, main.querySelector(".walk input"));
  const sky = $("#sky"); if (sky) skyline(sky, hour).then(s => { $("#clock")?.addEventListener("click", e => { hour = (hour + 1) % 4; s.set(hour); e.target.textContent = TIMES[hour]; }); });
};
export async function route() {
  const key = location.hash.slice(1) || "home", d = state.data;
  if (key === "main" || key === "street") return;
  if (liveMap) { liveMap.remove(); liveMap = null; }
  clear(); nav.classList.remove("show"); menu.setAttribute("aria-expanded", "false");
  const page = key.startsWith("news-") ? "news" : key, known = PAGES.find(p => p[0] === page);
  nav.querySelectorAll("a").forEach(a => a.getAttribute("href") === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = known ? `${known[1]} | Imperial Anatol` : "Imperial Anatol";
  document.body.dataset.page = page; scrollTo({ top: 0, behavior: "instant" });
  if (key === "admin") return (await import("./admin.js")).openAdmin(main);
  main.innerHTML = key.startsWith("news-") ? views.story(d, key.slice(5)) : (key === "home" || known) ? views[key](d) : views.missing();
  main.classList.remove("enter"); void main.offsetWidth; main.classList.add("enter"); bring();
  if (key === "map") { liveMap = showMap($("#maproot"), d.map); }
}
const redraw = () => { const y = scrollY; clear(); main.innerHTML = views.constitution(state.data); bring(); scrollTo({ top: y, behavior: "instant" }); };

let hush; export function toast(text) { const t = $("#toast"); t.textContent = text; t.classList.add("show"); clearTimeout(hush); hush = setTimeout(() => t.classList.remove("show"), 3200); }
const openShot = i => { const g = state.data.gallery, box = $("#lightbox"); shot = i; box.querySelector("img").src = src(g[i].image); box.querySelector("img").alt = g[i].caption || g[i].title; box.querySelector("span").textContent = g[i].title; if (!box.open) box.showModal(); };
const turnShot = n => { const g = state.data.gallery; for (let i = 1; i <= g.length; i++) { const j = (shot + n * i + g.length * i) % g.length; if (src(g[j].image)) return openShot(j); } };
function turnTo(i) {
  const book = $(".book"), was = article; if (whole) { whole = false; article = i; return redraw(); }
  if (i === was || !state.data.constitution[i]) return; article = i;
  if (!book || matchMedia("(prefers-reduced-motion: reduce)").matches) return redraw();
  book.classList.add(i > was ? "fwd" : "back"); setTimeout(redraw, 330);
}
main.addEventListener("click", async e => {
  const go = e.target.closest("[data-go]"); if (go) { e.preventDefault(); document.getElementById(go.dataset.go).scrollIntoView(); }
  const b = e.target.closest("button"); if (!b) return; const s = b.dataset;
  if (s.copy) { openGate(); try { await navigator.clipboard.writeText(s.copy); toast("Server address copied"); } catch { toast(`The address is ${s.copy}`); } }
  if (s.page) turnTo(+s.page);
  if ("whole" in s) { whole = !whole; redraw(); }
  if ("kind" in s) { b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); main.querySelectorAll(".records>li").forEach(li => li.hidden = !!s.kind && li.dataset.kind !== s.kind); }
  if (s.shot) openShot(+s.shot);
  if (s.turn) turnShot(+s.turn);
  if ("close" in s) b.closest("dialog").close();
});

/* ---- search: press / anywhere ---- */
let hits = [], at = 0;
function index(d) {
  return [...PAGES.map(([k, n, t]) => ["Page", n, t, "#" + k]), ...d.offices.map(o => ["Leader", o.username || o.title, o.username ? o.title : "Seat vacant", "#leaders"]), ...d.ranks.map(r => ["Rank", r.title, r.duties, "#hierarchy"]),
    ...d.constitution.map((a, i) => ["Law", a.title, summary(a.body), "#constitution", () => { article = i; whole = false; }, a.body]), ...d.nations.map(n => ["Nation", n.name, `${n.relation}. Leader: ${n.username || n.leader}`, "#diplomacy"]),
    ...newsSorted(d).map(n => ["News", n.title, date(n.date), "#news-" + n.id, null, n.body]), ...d.archive.map(a => ["Record", a.title, a.kind, "#archive", null, a.body]), ...d.map.plots.map(p => ["Place", p.name, `${p.type}. Owner: ${p.owner || "Unclaimed"}`, "#map", null, "", p.name])];
}
function seek() {
  const w = q.value.replace(/^\//, "").trim().toLowerCase(), all = index(state.data), score = h => h[1].toLowerCase().startsWith(w) ? 0 : h[1].toLowerCase().includes(w) ? 1 : 2;
  hits = (w ? all.filter(h => [h[0], h[1], h[2], h[5] || ""].join(" ").toLowerCase().includes(w)).sort((a, b) => score(a) - score(b)) : all.slice(0, 9)).slice(0, 9); at = 0; list();
}
const list = () => { $("#hits").innerHTML = hits.map((h, i) => `<button role="option" aria-selected="${i === at}" data-hit="${i}"><i>${h[0]}</i><b>${esc(h[1])}</b><span>${esc(h[2])}</span></button>`).join("") || "<p>Nothing by that name in the Empire.</p>"; };
function pick(i) { const h = hits[i]; if (!h) return; chat.close(); h[4]?.(); if (location.hash === h[3]) route(); else location.hash = h[3]; if (h[6]) setTimeout(() => { const f = $("#plot-search"); if (f) { f.value = h[6]; f.dispatchEvent(new Event("input")); main.querySelector(".plots button")?.click(); } }, 250); }
const openChat = () => { if (!state.data || chat.open) return; q.value = ""; seek(); chat.showModal(); q.focus(); };
$("#find").addEventListener("click", openChat); q.addEventListener("input", seek);
chat.addEventListener("click", e => { const b = e.target.closest("button"); if (e.target === chat || (b && "close" in b.dataset)) chat.close(); else if (b) pick(+b.dataset.hit); });
chat.addEventListener("keydown", e => { if (e.key === "Enter" && e.target === q) { e.preventDefault(); pick(at); } const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (n && hits.length) { e.preventDefault(); at = (at + n + hits.length) % hits.length; list(); } });
document.addEventListener("keydown", e => {
  if (e.target.closest("input,textarea,select") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openChat(); }
  const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!n || chat.open) return;
  if ($("#lightbox")?.open) turnShot(n); else if (location.hash === "#constitution" && !whole) turnTo(article + n);
});

menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("show")));
nav.innerHTML = PAGES.map(([k, n]) => `<a href="#${k}"><img src="img/b-${k}.png" alt="" loading="lazy" width="84" height="96"><span>${n}</span></a>`).join("");
hang($("#banner"));

/** Site details saved before the port was added do not have one. Emptying the box in the editor still hides it. */
export const withPort = d => { d.site.port ??= "19132"; return d; };
/** Loads content from the server, or the starting content when there is no server (a preview). */
export async function load() {
  const res = await fetch("api/content").catch(() => null);
  state.live = !!res && res.status !== 404 && (res.headers.get("content-type") || "").includes("json");
  if (state.live && !res.ok) throw new Error("server");
  state.data = await (state.live ? res : await fetch("data/seed.json")).json();
  withPort(state.data);
}
load().then(() => { addEventListener("hashchange", route); return route(); })
  .catch(e => { console.error(e); main.innerHTML = room("r-stone", sign("The archive is closed", "The records could not be loaded. Please try again in a few minutes.")); });
