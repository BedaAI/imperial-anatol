export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Images uploaded while previewing without a server, kept in memory only. */
export const previewImages = new Map();
/** Turns a stored image reference into a URL. Anything that is not one of our own images is dropped. */
export const src = v => previewImages.get(v) || (/^(img|media)\/[\w.-]+$/.test(v || "") ? v : "");

export const RELATIONS = {
  "Strategic Partner": ["#fed83d", "#1d1d21"], "Close Ally": ["#1f7378", "#fff"], "Treaty Ally": ["#1e3f8a", "#fff"],
  "Neutral": ["#c3c9c8", "#1d1d21"], "Hostile State": ["#a5342a", "#fff"]
};
export const PLOT_TYPES = { Government: "#fed83d", Homes: "#f08a4b", Trade: "#b45fd0", Farms: "#a6d84a", Defence: "#e0453a", Transport: "#4fd0dc", Landmark: "#ffffff" };

export function date(d) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || "");
  return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
}
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };

const validName = u => /^\w{2,16}$/.test(u || "");
/** A player's face: the uploaded picture if there is one, otherwise looked up from the Java username. */
export const face = ({ username: u, face: own }) => src(own)
  ? `<img class="face" src="${esc(src(own))}" alt="Minecraft face of ${esc(u)}" width="128" height="128">`
  : validName(u) ? `<img class="face" src="https://mc-heads.net/avatar/${u}/128" data-user="${u}" alt="Minecraft face of ${u}" width="128" height="128">`
  : `<img class="face" src="img/vacant.png" alt="" width="128" height="128">`;
// If the face service is unreachable, try a copy stored with the site, then the blank face.
addEventListener("error", e => {
  const i = e.target;
  if (!(i instanceof HTMLImageElement) || !i.dataset.user) return;
  i.src = i.dataset.tried ? "img/vacant.png" : `img/face-${i.dataset.user}.png`;
  if (i.dataset.tried) delete i.dataset.user; else i.dataset.tried = "1";
}, true);

const inline = s => esc(s)
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
/** A small, safe subset of Markdown: headings, lists, quotes, links, pictures and YouTube links. */
export function prose(text) {
  return String(text || "").replace(/\r/g, "").split(/\n{2,}/).map(block => {
    const b = block.trim(), lines = b.split("\n"); let m;
    if (!b) return "";
    if ((m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(b)) && src(m[2])) return `<figure><img src="${esc(src(m[2]))}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ""}</figure>`;
    if ((m = /^https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})\S*$/.exec(b))) return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Video" loading="lazy" allowfullscreen></iframe>`;
    if ((m = /^(##?#?) (.+)$/.exec(b))) return m[1].length === 3 ? `<h3>${inline(m[2])}</h3>` : `<h2>${inline(m[2])}</h2>`;
    if (lines.every(l => /^[-*] /.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    if (lines.every(l => /^\d+\. /.test(l))) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
    if (lines.every(l => /^>/.test(l))) return `<blockquote>${lines.map(l => inline(l.replace(/^> ?/, ""))).join("<br>")}</blockquote>`;
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}
export const summary = t => { const s = String(t || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/^[#>\-]+ /gm, "").replace(/\*/g, "").trim().split(/\n{2,}/)[0] || ""; return s.length > 230 ? s.slice(0, 228).replace(/\s\S*$/, "") + "…" : s; };
