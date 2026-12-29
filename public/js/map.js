/* Leaflet map over one image of the city. World position (x, z) is stored as Leaflet's (lat = -z, lng = x). */
import { esc, src, PLOT_TYPES } from "./util.js";
const L = window.L;
export const toLatLng = ([x, z]) => [-z, x];

export function createMap(el, map, room = {}) {
  const w = map.width * map.scale, h = map.height * map.scale;
  const bounds = L.latLngBounds(toLatLng([map.originX, map.originZ + h]), toLatLng([map.originX + w, map.originZ]));
  const m = L.map(el, { crs: L.CRS.Simple, minZoom: -5, maxZoom: 5, zoomSnap: .25, attributionControl: false, maxBounds: bounds.pad(1) });
  L.imageOverlay(src(map.image), bounds).addTo(m);
  m.fitBounds(bounds, room);
  return m;
}
export function drawPlot(m, p, label = true) {
  const color = PLOT_TYPES[p.type] || "#fff";
  const poly = L.polygon(p.points.map(toLatLng), { color, weight: 3, fillColor: color, fillOpacity: .22, dashArray: p.hidden ? "6 6" : null }).addTo(m);
  if (label) poly.bindTooltip(esc(p.name), { permanent: true, direction: "center", className: "pl" });
  return poly;
}
function area(pts) { let a = 0; pts.forEach(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length]; a += x * v - u * z; }); return Math.abs(Math.round(a / 2)); }

/** The visitors' map: search, filter by type, and click a plot for its owner. */
export function showMap(root, map) {
  const off = new Set(), shapes = new Map();
  const room = () => innerWidth > 860 ? { paddingTopLeft: [90, 24], paddingBottomRight: [394, 24] } : { padding: [12, 12] }; // leave space for the panel
  const m = createMap(root.querySelector("#map"), map, room());
  const list = root.querySelector(".plots"), find = root.querySelector("#plot-search"), count = root.querySelector("#plot-count");
  const info = p => {
    const xs = p.points.map(q => q[0]), zs = p.points.map(q => q[1]), mid = a => Math.round((Math.min(...a) + Math.max(...a)) / 2);
    return `<h3>${esc(p.name)}</h3><p><b>Owner:</b> ${esc(p.owner || "Unclaimed")}</p><p><b>Type:</b> ${esc(p.type)}</p>${p.desc ? `<p>${esc(p.desc)}</p>` : ""}<p><b>Size:</b> ${area(p.points).toLocaleString("en-GB")} blocks${map.showCoords ? `<br><b>Centre:</b> X ${mid(xs)}, Z ${mid(zs)}` : ""}</p>`;
  };
  const mark = id => list.querySelectorAll("button").forEach(b => b.toggleAttribute("aria-current", b.dataset.id === id));
  map.plots.forEach(p => { const s = drawPlot(m, p); s.bindPopup(info(p), { maxWidth: 260 }); s.on("popupopen", () => mark(p.id)); s.on("popupclose", () => mark(null)); shapes.set(p.id, s); });
  const render = () => {
    const q = find.value.trim().toLowerCase();
    const seen = map.plots.filter(p => !off.has(p.type) && [p.name, p.owner, p.type, p.desc].join(" ").toLowerCase().includes(q));
    map.plots.forEach(p => seen.includes(p) ? shapes.get(p.id).addTo(m) : shapes.get(p.id).remove());
    list.innerHTML = seen.map(p => `<li><button data-id="${esc(p.id)}"><i class="sw" style="--c:${PLOT_TYPES[p.type] || "#fff"}"></i><span><b>${esc(p.name)}</b>${esc(p.owner || "Unclaimed")}</span></button></li>`).join("");
    count.textContent = seen.length === 1 ? "1 place" : `${seen.length} places`;
  };
  find.addEventListener("input", render);
  list.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const s = shapes.get(b.dataset.id); m.fitBounds(s.getBounds().pad(1.2), room()); s.openPopup(); });
  root.querySelector(".types").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const t = b.dataset.type; off.has(t) ? off.delete(t) : off.add(t); b.setAttribute("aria-pressed", !off.has(t)); render(); });
  if (map.showCoords) {
    const c = L.control({ position: "bottomleft" }); c.onAdd = () => { const d = L.DomUtil.create("div", "coords"); d.textContent = "Move over the map"; m.on("mousemove", e => d.textContent = `X ${Math.floor(e.latlng.lng)}, Z ${Math.floor(-e.latlng.lat)}`); return d; }; c.addTo(m);
  }
  const labels = () => root.querySelector("#map").classList.toggle("far", m.getZoom() < 0);
  m.on("zoomend", labels); labels(); render();
  return m;
}
