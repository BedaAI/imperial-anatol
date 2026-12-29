/* The staff editor. Each section is described by a list of fields, and one form builder draws them all. */
import { state, load, withPort } from "./app.js";
import { esc, src, today, previewImages, RELATIONS, PLOT_TYPES } from "./util.js";
import { createMap, drawPlot, toLatLng } from "./map.js";

const F = (key, label, type = "text", more = {}) => ({ key, label, type, ...more });
const FORMAT = "Leave an empty line between paragraphs. **bold**, *italic*, ## heading, - list. Put a YouTube link on its own line to show the video.";
const SECTIONS = {
  news: { name: "News", one: "post", fresh: () => ({ id: Date.now().toString(36), date: today(), draft: false }), title: "title", newestFirst: true,
    fields: [F("title", "Headline"), F("date", "Date", "date"), F("category", "Category", "text", { hint: "For example: Announcement, War, Construction" }), F("cover", "Cover picture", "image"), F("body", "Story", "rich", { hint: FORMAT }), F("draft", "Keep as a draft, hidden from visitors", "check")] },
  offices: { name: "Leaders", one: "office", fresh: () => ({ rank: 3 }), title: "title", sub: o => o.username || "Vacant",
    fields: [F("title", "Title"), F("style", "Ottoman title"), F("username", "Minecraft username", "text", { hint: "The face loads from a Java username. Leave empty if the seat is vacant." }), F("face", "Face picture", "image", { hint: "Optional. Use this for Bedrock players, or to replace the face that loads." }), F("rank", "Rank, where 1 is the Emperor", "number"), F("seat", "Territory"), F("duties", "Duties", "area"), F("proposed", "Mark as proposed", "check")] },
  ranks: { name: "Hierarchy", one: "rank", fresh: () => ({ level: 9 }), title: "title", sub: o => "Level " + o.level,
    fields: [F("title", "Rank"), F("style", "Ottoman title"), F("level", "Level, where 1 is the top. Ranks on the same level sit side by side", "number"), F("who", "Who holds it"), F("duties", "Duties", "area"), F("appointed", "Chosen by"), F("proposed", "Mark as proposed", "check")] },
  constitution: { name: "Constitution", one: "article", fresh: () => ({ settled: true }), title: "title", sub: o => o.settled ? "Written" : "To be written",
    fields: [F("title", "Article title"), F("body", "Text", "rich", { hint: FORMAT }), F("settled", "This article is written and agreed", "check")] },
  nations: { name: "Nations", one: "nation", fresh: () => ({ relation: "Neutral" }), title: "name", sub: o => o.relation,
    fields: [F("name", "Nation"), F("flag", "Flag", "image"), F("leader", "Leader"), F("username", "Leader's Minecraft username", "text", { hint: "Shown in place of the leader's name once filled in." }), F("relation", "Relation", "select", { options: Object.keys(RELATIONS) }), F("note", "Note", "area")] },
  alliances: { name: "Alliances", one: "alliance", fresh: () => ({}), title: "name", sub: o => o.standing,
    fields: [F("name", "Alliance"), F("standing", "Our standing"), F("note", "Description", "area")] },
  archive: { name: "Wars and treaties", one: "record", fresh: () => ({ kind: "Treaty", date: today() }), title: "title", sub: o => o.kind,
    fields: [F("title", "Title"), F("kind", "Kind", "select", { options: ["Treaty", "War", "Accession", "Ceasefire", "Declaration"] }), F("date", "Date", "date"), F("parties", "Nations involved"), F("outcome", "Outcome or status"), F("body", "Details", "rich", { hint: FORMAT })] },
  gallery: { name: "Our Capital", one: "picture", fresh: () => ({}), title: "title", sub: o => o.image ? "" : "No picture yet",
    fields: [F("title", "Title"), F("caption", "Caption"), F("image", "Picture", "image")] },
  map: { name: "Map" },
  site: { name: "Site and server", fields: [F("notice", "Notice bar on the home page", "area", { hint: "Leave empty to hide it." }), F("capital", "Capital"), F("serverName", "Server name"), F("ip", "Server address"), F("port", "Bedrock port"), F("status", "Server status"), F("editions", "Editions"), F("version", "Minecraft version"), F("discord", "Discord invite link"), F("join", "How to join", "area")] }
};

let root, data, tab = "news", editing = null, note = "", bad = false, map = null, tool = null, picked = null;

async function call(path, options) {
  const r = await fetch(path, options).catch(() => { throw new Error("Could not reach the server. Your change is not saved."); });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(body.error || "Something went wrong. Your change is not saved."), { status: r.status });
  return body;
}
export async function openAdmin(el) {
  root = el; note = ""; editing = null; map = null;
  if (!state.live) { data = data || structuredClone(state.data); return draw(); }
  try { data = withPort(await call("api/admin/content")); draw(); } catch (e) { e.status === 401 ? signIn() : signIn(e.message); }
}
function signIn(error = "") {
  root.innerHTML = `<div class="pagehead"><div class="wrap"><h1>Staff sign-in</h1><p>For the government of Imperial Anatol.</p></div></div><section class="band"><form class="wrap"><div class="form" style="max-width:420px">${error ? `<p class="msg bad" role="alert">${esc(error)}</p>` : ""}<label><span>Password</span><input id="password" type="password" autocomplete="current-password" required></label><div><button class="gold">Sign in</button></div></div></form></section>`;
  root.querySelector("form").onsubmit = async e => {
    e.preventDefault();
    try { await call("api/login", { method: "POST", body: JSON.stringify({ password: root.querySelector("#password").value }) }); openAdmin(root); } catch (x) { signIn(x.message.replace(" Your change is not saved.", "")); }
  };
}
async function save(message) {
  try {
    if (state.live) { await call("api/admin/docs/" + tab, { method: "PUT", body: JSON.stringify(data[tab]) }); await load(); }
    else { state.data = structuredClone(data); state.data.map.plots = data.map.plots.filter(p => !p.hidden); }
    note = state.live ? message : message + " This is a preview, so it disappears when you reload."; bad = false; return true;
  } catch (e) { note = e.message; bad = true; return false; }
}
/** Large screenshots become WebP before upload. Map images are left untouched so every block stays sharp. */
async function upload(file, keep) {
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) throw new Error("Use a PNG, JPEG, WebP or GIF image.");
  let blob = file;
  if (!keep && file.type !== "image/gif") {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    if (Math.max(bmp.width, bmp.height) <= 512) keep = true; // small pixel art such as faces and flags stays exact
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext("2d"); g.imageSmoothingEnabled = k < 1; g.drawImage(bmp, 0, 0, c.width, c.height);
    const small = await new Promise(r => c.toBlob(r, "image/webp", .88));
    if (!keep && small && small.size < file.size) blob = small;
  }
  if (blob.size > 20 * 1024 * 1024) throw new Error("This image is over 20 MB. Export a smaller area and try again.");
  if (!state.live) { const id = "media/preview-" + crypto.randomUUID(); previewImages.set(id, URL.createObjectURL(blob)); return id; }
  return (await call("api/admin/images", { method: "POST", headers: { "content-type": blob.type }, body: blob })).src;
}

const message = () => note ? `<p class="msg ${bad ? "bad" : ""}" role="status">${esc(note)}</p>` : "";
function field(f, v) {
  const id = "f-" + f.key, hint = f.hint ? `<small>${esc(f.hint)}</small>` : "";
  if (f.type === "check") return `<label class="ck"><input type="checkbox" id="${id}" ${v ? "checked" : ""}><span>${esc(f.label)}</span></label>`;
  const box = f.type === "area" || f.type === "rich" ? `<textarea id="${id}" class="${f.type === "rich" ? "big" : ""}">${esc(v)}</textarea>`
    : f.type === "select" ? `<select id="${id}">${f.options.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`
    : f.type === "image" ? `<input type="hidden" id="${id}" value="${esc(v)}">${src(v) ? `<img class="pv" src="${esc(src(v))}" alt="Current picture">` : ""}<input type="file" id="${id}-file" data-image="${f.key}" accept="image/png,image/jpeg,image/webp,image/gif">`
    : `<input type="${f.type}" id="${id}" value="${esc(v)}">`;
  const extra = f.type === "rich" ? `<label style="display:block;margin-top:8px"><small>Add a picture where your cursor is</small><input type="file" id="${id}-insert" data-insert="${id}" accept="image/png,image/jpeg,image/webp,image/gif"></label>` : f.type === "image" && v ? `<button type="button" data-do="clear" data-key="${f.key}" style="margin-top:8px">Remove picture</button>` : "";
  return `<div><label for="${f.type === "image" ? id + "-file" : id}"><span>${esc(f.label)}</span></label>${box}${hint}${extra}</div>`;
}
function read(fields, into) {
  for (const f of fields) { const e = root.querySelector("#f-" + f.key); if (e) into[f.key] = f.type === "check" ? e.checked : f.type === "number" ? Number(e.value) || 1 : e.value.trim(); }
  return into;
}

function draw() {
  if (map) { map.remove(); map = null; }
  const s = SECTIONS[tab]; let body;
  if (tab === "map") body = mapBody();
  else if (tab === "site") body = `<form class="form" id="edit">${s.fields.map(f => field(f, data.site[f.key])).join("")}<div><button class="gold">Save</button></div></form>`;
  else if (editing) body = `<form class="form" id="edit"><h3>${editing.at < 0 ? "New" : "Edit"} ${s.one}</h3>${s.fields.map(f => field(f, editing.item[f.key])).join("")}<div class="bar"><button class="gold">Save</button><button type="button" data-do="cancel">Cancel</button></div></form>`;
  else {
    let rows = data[tab].map((o, i) => [o, i]); if (s.newestFirst) rows.sort((a, b) => (b[0].date || "").localeCompare(a[0].date || ""));
    body = `<div class="bar" style="margin-bottom:16px"><button class="gold" data-do="new">New ${s.one}</button></div><ul class="rows">${rows.map(([o, i]) => `<li><span class="t"><b>${esc(o[s.title] || "Untitled")}</b> <span class="soft">${o.draft ? "Draft" : s.sub ? esc(s.sub(o)) : ""}</span></span><button data-do="edit" data-i="${i}">Edit</button>${s.newestFirst ? "" : `<button data-do="up" data-i="${i}" aria-label="Move ${esc(o[s.title])} up" ${i ? "" : "disabled"}>Up</button>`}<button class="danger" data-do="delete" data-i="${i}">Delete</button></li>`).join("")}</ul>`;
  }
  root.innerHTML = `<div class="pagehead"><div class="wrap"><h1>Government desk</h1><p>${state.live ? "Changes go live as soon as you save." : "Preview: try anything here. Nothing is kept after you reload."}</p></div></div><section class="band"><div class="wrap admin"><div class="tabs" role="group" aria-label="Sections">${Object.entries(SECTIONS).map(([k, v]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="true"' : ""}>${v.name}</button>`).join("")}${state.live ? '<button data-do="logout">Sign out</button>' : ""}</div><div id="panel"><h2>${s.name}</h2>${message()}${body}</div></div></section>`;
  if (tab === "map") startMap();
}
function say(text, isBad) { note = text; bad = isBad; const p = root.querySelector("#panel"); p.querySelector(".msg")?.remove(); p.querySelector("h2").insertAdjacentHTML("afterend", message()); if (isBad) p.scrollIntoView({ block: "start" }); }

/* ---- map editor ---- */
const MAPF = [F("originX", "X of the top-left corner"), F("originZ", "Z of the top-left corner"), F("scale", "Blocks for each pixel")];
const PLOTF = [F("name", "Place"), F("type", "Type", "select", { options: Object.keys(PLOT_TYPES) }), F("owner", "Owner"), F("desc", "Description", "area"), F("hidden", "Hide from visitors", "check")];
function mapBody() {
  const m = data.map, p = m.plots.find(q => q.id === picked);
  return `<div class="bar"><button data-tool="rect">Draw a rectangle</button><button data-tool="shape">Draw a shape</button><button data-do="finish" hidden>Finish shape</button><button data-do="stop" hidden>Cancel drawing</button><span id="toolhint" class="soft">Click a plot to edit it.</span></div><div id="map" class="editmap"></div>
    ${p ? `<form class="form" id="plotform"><h3>${esc(p.name || "New plot")}</h3>${PLOTF.map(f => field(f, p[f.key])).join("")}<div class="bar"><button class="gold">Save plot</button><button type="button" class="danger" data-do="delplot">Delete plot</button></div></form>` : ""}
    <form id="mapform" class="form" style="max-width:none"><h3>Map settings</h3><div><label for="map-file"><span>Map image</span></label><input type="file" id="map-file" accept="image/png,image/jpeg,image/webp"><small>Up to 20 MB. Now using ${m.sample ? "the sample map" : "your own map"}, ${m.width} by ${m.height} pixels.</small></div>
    <div class="cols">${MAPF.map(f => `<label><span>${f.label}</span><input id="f-${f.key}" type="number" step="any" value="${esc(m[f.key])}"></label>`).join("")}</div>
    <label class="ck"><input type="checkbox" id="f-move"><span>Move the plots along when I change the corner</span></label>
    <label class="ck"><input type="checkbox" id="f-showCoords" ${m.showCoords ? "checked" : ""}><span>Show coordinates to visitors</span></label><div><button class="gold">Save map settings</button></div></form>`;
}
function startMap() {
  tool = null; map = createMap(root.querySelector("#map"), data.map);
  for (const p of data.map.plots) { const s = drawPlot(map, p); if (p.id === picked) s.setStyle({ weight: 6 }); s.on("click", () => { if (tool) return; picked = p.id; note = ""; draw(); root.querySelector("#plotform").scrollIntoView({ block: "nearest" }); }); }
  map.on("click", e => {
    if (!tool) return;
    tool.pts.push([Math.round(e.latlng.lng), Math.round(-e.latlng.lat)]);
    if (tool.kind === "rect" && tool.pts.length === 2) { const [[a, b], [c, d]] = tool.pts; if (a === c || b === d) { tool.pts.pop(); return; } return finish([[a, b], [c, b], [c, d], [a, d]]); }
    tool.line?.remove(); tool.line = window.L.polyline(tool.pts.map(toLatLng), { color: "#fff", weight: 3, dashArray: "4 6" }).addTo(map);
    tool.dots = [...(tool.dots || []), window.L.circleMarker(toLatLng(tool.pts.at(-1)), { radius: 6, color: "#1d1d21", fillColor: "#fed83d", fillOpacity: 1 }).addTo(map)];
    root.querySelector("#toolhint").textContent = tool.kind === "rect" ? "Now click the opposite corner." : `${tool.pts.length} corners. Finish after three or more.`;
  });
}
async function finish(points) {
  const p = { id: crypto.randomUUID(), name: "New plot", type: "Homes", owner: "", desc: "", hidden: true, points };
  data.map.plots.push(p); picked = p.id; await save("Plot added. It is hidden from visitors until you name it and untick Hide."); draw(); root.querySelector("#plotform").scrollIntoView({ block: "nearest" });
}

/* ---- events: one set of listeners on the page body, active only while the editor is open ---- */
const here = e => location.hash === "#admin" && root?.contains(e.target);
document.addEventListener("click", async e => {
  if (!here(e)) return; const b = e.target.closest("button"); if (!b) return;
  const list = data?.[tab], i = +b.dataset.i;
  if (b.dataset.tab) { tab = b.dataset.tab; editing = null; picked = null; note = ""; return draw(); }
  if (b.dataset.tool) { startOver(); tool = { kind: b.dataset.tool, pts: [] }; root.querySelector("#toolhint").textContent = "Click the first corner on the map."; root.querySelector("[data-do=stop]").hidden = false; root.querySelector("[data-do=finish]").hidden = tool.kind !== "shape"; return; }
  switch (b.dataset.do) {
    case "new": editing = { at: -1, item: SECTIONS[tab].fresh() }; note = ""; return draw();
    case "edit": editing = { at: i, item: structuredClone(list[i]) }; note = ""; return draw();
    case "cancel": editing = null; note = ""; return draw();
    case "up": [list[i - 1], list[i]] = [list[i], list[i - 1]]; if (!await save("Order saved.")) [list[i - 1], list[i]] = [list[i], list[i - 1]]; return draw();
    case "delete": { if (!armed(b)) return; const [gone] = list.splice(i, 1); if (!await save("Deleted.")) list.splice(i, 0, gone); return draw(); }
    case "clear": read(SECTIONS[tab].fields, editing.item); editing.item[b.dataset.key] = ""; return draw();
    case "finish": if (tool.pts.length < 3) return say("A shape needs at least three corners.", true); return finish(tool.pts);
    case "stop": startOver(); return;
    case "delplot": { if (!armed(b)) return; const old = data.map.plots; data.map.plots = old.filter(p => p.id !== picked); if (await save("Plot deleted.")) picked = null; else data.map.plots = old; return draw(); }
    case "logout": await call("api/logout", { method: "POST" }).catch(() => {}); data = null; return signIn();
  }
});
function startOver() { tool?.line?.remove(); tool?.dots?.forEach(d => d.remove()); tool = null; root.querySelector("#toolhint").textContent = "Click a plot to edit it."; root.querySelector("[data-do=stop]").hidden = root.querySelector("[data-do=finish]").hidden = true; }
/** Deleting takes two clicks. */
function armed(b) { if (b.dataset.armed) return true; const was = b.textContent; b.dataset.armed = 1; b.textContent = "Click again to delete"; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = was; } }, 4000); return false; }

document.addEventListener("submit", async e => {
  if (!here(e) || !["edit", "mapform", "plotform"].includes(e.target.id)) return; e.preventDefault();
  if (e.target.id === "mapform") {
    const m = data.map, before = structuredClone(m), num = k => Number(root.querySelector("#f-" + k).value);
    const [x, z, s] = ["originX", "originZ", "scale"].map(num); if (!(s > 0)) return say("Blocks for each pixel must be more than zero.", true);
    if (root.querySelector("#f-move").checked) m.plots.forEach(p => p.points = p.points.map(([a, b]) => [a + x - m.originX, b + z - m.originZ]));
    Object.assign(m, { originX: x, originZ: z, scale: s, showCoords: root.querySelector("#f-showCoords").checked });
    if (!await save("Map settings saved.")) data.map = before; return draw();
  }
  if (e.target.id === "plotform") { const p = data.map.plots.find(q => q.id === picked), before = { ...p }; read(PLOTF, p); if (!await save("Plot saved.")) { say(note, true); Object.assign(p, before); return; } return draw(); }
  const s = SECTIONS[tab];
  if (tab === "site") { const before = { ...data.site }; read(s.fields, data.site); if (!await save("Saved.")) { data.site = before; return say(note, true); } return draw(); }
  read(s.fields, editing.item); if (!editing.item[s.title]) return say("Fill in the first field before you save.", true);
  const before = data[tab]; data[tab] = [...before]; editing.at < 0 ? data[tab].push(editing.item) : data[tab][editing.at] = editing.item;
  if (await save("Saved.")) { editing = null; draw(); } else { data[tab] = before; say(note, true); }
});
document.addEventListener("change", async e => {
  const t = e.target; if (!here(e) || t.type !== "file" || !t.files[0]) return; const file = t.files[0];
  say("Uploading the picture…", false); t.disabled = true;
  try {
    if (t.id === "map-file") {
      const bmp = await createImageBitmap(file), image = await upload(file, true), before = structuredClone(data.map);
      if (before.sample) { data.map.plots = []; picked = null; }
      Object.assign(data.map, { image, width: bmp.width, height: bmp.height, sample: false });
      if (!await save(before.sample ? "Your map is in place, and the sample plots are gone." : "Map image replaced. Check the corner coordinates.")) data.map = before;
      return draw();
    }
    const id = await upload(file);
    if (t.dataset.image) { read(SECTIONS[tab].fields, editing.item); editing.item[t.dataset.image] = id; note = "Picture ready. Press Save to keep it."; bad = false; return draw(); }
    const box = root.querySelector("#" + t.dataset.insert), at = box.selectionStart ?? box.value.length;
    box.value = box.value.slice(0, at).trimEnd() + `\n\n![Caption](${id})\n\n` + box.value.slice(at).trimStart();
    say("Picture added to the text. Change the word Caption to describe it, then press Save.", false);
  } catch (x) { say(x.message || "This picture could not be read.", true); }
  t.disabled = false; t.value = "";
});
