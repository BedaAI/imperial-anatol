import { esc, src, face, date, prose, summary, RELATIONS, PLOT_TYPES } from "./util.js";
import { showMap } from "./map.js";

const PAGES = [["leaders", "Leaders", "The Emperor and the Imperial Council"], ["hierarchy", "Hierarchy", "Every rank, from the throne to the newest arrival"], ["constitution", "Constitution", "The founding law of the Empire"], ["diplomacy", "Diplomacy", "Alliances and relations with other nations"], ["map", "Map", "Find every building, plot and owner"], ["news", "News", "Announcements from the government"], ["archive", "Archive", "Wars fought and treaties signed"], ["capital", "Our Capital", "Take a glimpse of Constantinople"], ["server", "Join", "The server the Empire calls home"]];
const main = document.getElementById("main"), nav = document.getElementById("nav"), menu = document.getElementById("menu");
/** All content. `live` is false when there is no server behind the page, as in a preview. */
export const state = { data: null, live: false };
let liveMap = null;

const head = (title, intro) => `<div class="pagehead"><div class="wrap"><h1>${title}</h1><p>${intro}</p></div></div>`;
const newsSorted = d => d.news.filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date));
const name = o => o.username ? esc(o.username) : "Seat vacant";
const proposed = o => o.proposed ? ' <span class="tag p">Proposed</span>' : "";
const rel = r => { const [c, t] = RELATIONS[r] || ["#c3c9c8", "#1d1d21"]; return `<span class="rel" style="--c:${c};--t:${t}">${esc(r)}</span>`; };
const standing = n => { const i = Object.keys(RELATIONS).indexOf(n.relation); return i < 0 ? 99 : i; };
const cover = n => src(n.cover) ? `<img class="${n.cover.startsWith("img/") ? "px" : ""}" src="${esc(src(n.cover))}" alt="" loading="lazy">` : "";

const views = {
  home(d) {
    const top = newsSorted(d)[0], e = d.offices.find(o => o.rank === 1);
    return `<section class="hero"><img src="img/skyline.png" alt="Pixel-art view of Constantinople at dusk, with a domed mosque, a round tower, sea walls and two ships">
      <div class="wrap"><h1>Imperial Anatol</h1><p>The official seat of the Empire, governed from ${esc(d.site.capital)}.</p>
      <div class="actions"><a class="btn gold" href="#server">Join the Empire</a><a class="btn" href="#map">Explore the map</a></div></div></section>
    ${d.site.notice ? `<div class="sample"><p>${esc(d.site.notice)}</p></div>` : ""}
    <section class="band"><div class="wrap two">
      ${top ? `<article class="lead"><a href="#news-${esc(top.id)}" aria-hidden="true" tabindex="-1">${cover(top)}</a><h2><a href="#news-${esc(top.id)}">${esc(top.title)}</a></h2><p class="soft">${date(top.date)}</p><p>${esc(summary(top.body))}</p><a href="#news">All news</a></article>` : `<div><h2>News</h2><p>No announcements yet.</p></div>`}
      <div>${e ? `<h2>The Emperor</h2>${face(e).replace('class="face"', 'class="face" style="width:150px;height:150px;border:6px solid var(--gold)"')}<h3 style="margin-top:14px;font-size:28px">${name(e)}</h3><p>${esc(e.title)} of Anatol. ${esc(e.duties)}</p><a href="#leaders">Meet the government</a>` : ""}</div>
    </div></section>
    <section class="band stone"><div class="wrap"><h2>Offices of the Empire</h2><div class="doors">${PAGES.map(([k, n, t]) => `<a href="#${k}"><b>${n}</b><span>${t}</span></a>`).join("")}</div></div></section>`;
  },
  leaders(d) {
    const e = d.offices.find(o => o.rank === 1), rest = d.offices.filter(o => o !== e).sort((a, b) => a.rank - b.rank);
    return head("Leaders", "The Emperor, the Grand Vizier and the Imperial Council.") +
      (e ? `<section class="band night"><div class="wrap emperor">${face(e)}<div><h2>${name(e)}</h2><h3>${esc(e.title)} of Anatol <span class="style">${esc(e.style)}</span></h3><p style="margin-top:14px">${esc(e.duties)}</p><p class="soft">Seat: ${esc(e.seat)}</p></div></div></section>` : "") +
      `<section class="band"><div class="wrap"><h2>The Grand Vizier and Council</h2><div class="council">${rest.map(o => `<article>${face(o)}<div><h3>${esc(o.title)}${proposed(o)}</h3><p class="style" style="margin:0">${esc(o.style)}</p><p><strong>${name(o)}</strong></p><p>${esc(o.duties)}</p><p class="soft">${esc(o.seat)}</p></div></article>`).join("")}</div></div></section>`;
  },
  hierarchy(d) {
    const levels = [...new Set(d.ranks.map(r => +r.level))].sort((a, b) => a - b);
    const tone = ["#fed83d|#1d1d21", "#1d1d21|#fff", "#1e3f8a|#fff", "#2a56a5|#fff", "#1f7378|#fff", "#23666b|#fff", "#cfe3e2|#1d1d21", "#e0e6e5|#1d1d21", "#eef1f0|#1d1d21"];
    return head("Hierarchy", "Each rank answers to the one above it.") + `<section class="band"><div class="wrap"><ol class="ladder">${levels.map((l, i) => {
      const rs = d.ranks.filter(r => +r.level === l), [c, t] = tone[Math.min(i, 8)].split("|");
      return `<li style="--l:${Math.min(i, 9)};--n:${rs.length};--c:${c};--t:${t}">${rs.map(r => `<article><h3>${esc(r.title)} <span class="style">${esc(r.style)}</span>${proposed(r)}</h3><p>${esc(r.duties)}</p><p class="by">${esc(r.who)}. Chosen by: ${esc(r.appointed)}.</p></article>`).join("")}</li>`;
    }).join("")}</ol>${d.ranks.some(r => r.proposed) ? '<p class="soft" style="margin-top:22px">Ranks marked Proposed await the Emperor\'s approval.</p>' : ""}</div></section>`;
  },
  constitution(d) {
    const open = d.constitution.filter(a => !a.settled).length;
    return head("The Constitution", open ? `A draft. ${d.constitution.length - open} articles are written and ${open} are still to be decided.` : "The founding law of the Empire.") +
      `<section class="band"><div class="wrap law"><div class="toc"><b>Articles</b>${d.constitution.map((a, i) => `<button data-go="art-${i}">${i + 1}. ${esc(a.title)}</button>`).join("")}</div>
      <div>${d.constitution.map((a, i) => `<section class="article ${a.settled ? "" : "open"}" id="art-${i}"><h2><span class="num">Article ${i + 1}</span>${esc(a.title)}${a.settled ? "" : ' <span class="tag">To be written</span>'}</h2><div class="prose">${a.settled ? "" : "<p><b>This article will settle:</b></p>"}${prose(a.body)}</div></section>`).join("")}</div></div></section>`;
  },
  diplomacy(d) {
    return head("Diplomacy", "Where the Empire stands with the other nations of the server.") +
      d.alliances.map(a => `<section class="band night" style="padding-block:34px"><div class="wrap bloc"><div><h2 style="margin-bottom:8px">${esc(a.name)}</h2><p style="margin:0">${esc(a.note)}</p></div><div>Our standing<br><strong>${esc(a.standing)}</strong></div></div></section>`).join("") +
      `<section class="band"><div class="wrap"><h2>Nations</h2><div class="nations">${[...d.nations].sort((a, b) => standing(a) - standing(b)).map(n => `<article>${src(n.flag) ? `<img class="fl" src="${esc(src(n.flag))}" alt="Flag of ${esc(n.name)}">` : ""}<h3>${esc(n.name)}</h3><div>Leader: ${esc(n.username || n.leader || "Unknown")}</div>${rel(n.relation)}${n.note ? `<p style="margin-top:8px">${esc(n.note)}</p>` : ""}</article>`).join("")}</div></div></section>
      <section class="band stone"><div class="wrap"><h2>What each standing means</h2><dl>${[["Strategic Partner", "Our closest bond, above every other ally."], ["Close Ally", "We fight, build and trade together."], ["Treaty Ally", "We are bound by a signed treaty."], ["Neutral", "No agreement and no quarrel."], ["Hostile State", "At war with us or a danger to our citizens."]].map(([k, t]) => `<dt>${rel(k).replace('class="rel" style="', 'class="rel" style="margin:0;')}</dt><dd style="align-self:center">${t}</dd>`).join("")}</dl></div></section>`;
  },
  map(d) {
    const used = [...new Set(d.map.plots.map(p => p.type))];
    return `${d.map.sample ? `<div class="sample"><p><b>Sample map.</b> The city is not built yet. This invented town shows how the real map will work.</p></div>` : ""}
    <h1 class="skip">City map</h1><section class="mapwrap" id="maproot"><div class="mapside"><h2 style="margin:0">City map</h2><label><span class="soft">Search by place, owner or type</span><input id="plot-search" type="search"></label>
    <div class="types" role="group" aria-label="Show or hide types">${used.map(t => `<button aria-pressed="true" data-type="${esc(t)}"><i class="sw" style="--c:${PLOT_TYPES[t] || "#fff"}"></i>${esc(t)}</button>`).join("")}</div><b id="plot-count" aria-live="polite"></b><ul class="plots"></ul></div><div id="map" aria-label="Map of the city"></div></section>`;
  },
  news(d) {
    const all = newsSorted(d);
    return head("News", "Announcements and reports from the government.") + `<section class="band"><div class="wrap newslist">${all.map(n => `<article class="${cover(n) ? "" : "nocover"}">${cover(n)}<div><p class="soft" style="margin:0">${date(n.date)}${n.category ? `, ${esc(n.category)}` : ""}</p><h2><a href="#news-${esc(n.id)}">${esc(n.title)}</a></h2><p>${esc(summary(n.body))}</p></div></article>`).join("") || "<p>No announcements yet.</p>"}</div></section>`;
  },
  story(d, id) {
    const n = newsSorted(d).find(n => n.id === id); if (!n) return views.missing();
    return head(esc(n.title), `${date(n.date)}${n.category ? `, ${esc(n.category)}` : ""}`) + `<article class="band"><div class="wrap prose" style="max-width:820px">${cover(n)}<div style="height:20px"></div>${prose(n.body)}<p style="margin-top:28px"><a href="#news">All news</a></p></div></article>`;
  },
  archive(d) {
    const kinds = [...new Set(d.archive.map(a => a.kind))];
    return head("War and Treaty Archive", "The record of every war fought and agreement signed by the Empire.") + `<section class="band"><div class="wrap">${kinds.length > 1 ? `<div class="chips" role="group" aria-label="Filter records"><button data-kind="" aria-pressed="true">All</button>${kinds.map(k => `<button data-kind="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join("")}</div>` : ""}
      <ol class="records">${[...d.archive].sort((a, b) => (b.date || "").localeCompare(a.date || "")).map(a => `<li data-kind="${esc(a.kind)}"><div><b>${esc(a.kind)}</b><br><span class="soft">${date(a.date) || "Date not recorded"}</span></div><div><h3>${esc(a.title)}</h3><p style="margin-top:6px">${esc(a.parties)}. <b>${esc(a.outcome)}.</b></p><div class="prose">${prose(a.body)}</div></div></li>`).join("") || "<li>No records yet.</li>"}</ol></div></section>`;
  },
  capital(d) {
    return head("Take a Glimpse of Our Capital", `Views of ${esc(d.site.capital)}, as its builders raise it.`) + `<section class="band"><div class="wrap gallery">${d.gallery.map((g, i) => `<figure>${src(g.image) ? `<button class="shot" data-shot="${i}" aria-label="Enlarge ${esc(g.title)}"><img src="${esc(src(g.image))}" alt="${esc(g.caption || g.title)}" loading="lazy"></button>` : `<div class="reserved">Frame reserved until it is built</div>`}<figcaption><h3>${esc(g.title)}</h3><span class="soft">${esc(g.caption)}</span></figcaption></figure>`).join("") || "<p>No pictures yet.</p>"}</div></section><dialog id="lightbox"><img alt=""><div><span></span><button data-close>Close</button></div></dialog>`;
  },
  server(d) {
    const s = d.site, facts = [["Status", s.status], ["Editions", s.editions || "To be announced"], ["Version", s.version || "To be announced"], ["Our capital", s.capital]];
    return head("Join the Empire", `Imperial Anatol plays on ${esc(s.serverName)}.`) + `<section class="band"><div class="wrap two"><div><h2>Server address</h2><div class="ip"><code id="ip">${esc(s.ip)}</code><button class="gold" data-copy="${esc(s.ip)}">Copy address</button></div>${prose(s.join)}${/^https:\/\//.test(s.discord || "") ? `<a class="btn" href="${esc(s.discord)}" rel="noopener">Open our Discord</a>` : ""}</div><div><h2>At a glance</h2><dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div></div></section>`;
  },
  missing: () => head("Page not found", "This record does not exist or has been withdrawn.") + `<section class="band"><div class="wrap"><a class="btn" href="#home">Return home</a></div></section>`
};

export async function route() {
  const key = location.hash.slice(1) || "home", d = state.data;
  if (key === "main") return;
  if (liveMap) { liveMap.remove(); liveMap = null; }
  nav.classList.remove("show"); menu.setAttribute("aria-expanded", "false");
  const page = key.startsWith("news-") ? "news" : key;
  nav.querySelectorAll("a").forEach(a => a.getAttribute("href") === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const known = PAGES.find(p => p[0] === page);
  document.title = known ? `${known[1]} | Imperial Anatol` : "Imperial Anatol";
  scrollTo({ top: 0, behavior: "instant" });
  if (key === "admin") return (await import("./admin.js")).openAdmin(main);
  main.innerHTML = key.startsWith("news-") ? views.story(d, key.slice(5)) : (key === "home" || known) ? views[key](d) : views.missing();
  if (key === "map") liveMap = showMap(document.getElementById("maproot"), d.map);
}

main.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.go) document.getElementById(b.dataset.go).scrollIntoView();
  if (b.dataset.copy) { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { getSelection().selectAllChildren(document.getElementById("ip")); b.textContent = "Selected, now copy it"; } }
  if ("kind" in b.dataset) { b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); main.querySelectorAll(".records>li").forEach(li => li.hidden = !!b.dataset.kind && li.dataset.kind !== b.dataset.kind); }
  if (b.dataset.shot) { const g = state.data.gallery[b.dataset.shot], box = document.getElementById("lightbox"); box.querySelector("img").src = src(g.image); box.querySelector("img").alt = g.caption || g.title; box.querySelector("span").textContent = g.title; box.showModal(); }
  if ("close" in b.dataset) b.closest("dialog").close();
});
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("show")));
nav.innerHTML = PAGES.map(([k, n]) => `<a href="#${k}">${n}</a>`).join("");

/** Loads content from the server, or the starting content when there is no server (a preview). */
export async function load() {
  const res = await fetch("api/content").catch(() => null);
  state.live = !!res && res.status !== 404 && (res.headers.get("content-type") || "").includes("json");
  if (state.live && !res.ok) throw new Error("server");
  state.data = await (state.live ? res : await fetch("data/seed.json")).json();
}
load().then(() => { addEventListener("hashchange", route); return route(); })
  .catch(e => { console.error(e); main.innerHTML = head("The archive is closed", "The records could not be loaded. Please try again in a few minutes."); });
