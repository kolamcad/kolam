const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- command demo: b = before, n = new, w = what it replaced (SVG path data)
const box = "M96 48H264V192H96Z";
const ring = (x, y, r) => `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}`;
const CMDS = {
  L: { name: "LINE", say: "Pick two points for a line.", n: "M72 192L288 48" },
  C: { name: "CIRCLE", say: "Pick the centre, then the radius.", n: ring(180, 120, 72) },
  REC: { name: "RECTANG", say: "Pick two opposite corners.", n: box },
  O: { name: "OFFSET", say: "Makes a parallel copy at the distance you type.", b: box, n: "M120 72H240V168H120Z" },
  TR: { name: "TRIM", say: "Cuts lines back to the edge you pick.", b: "M192 24V216M72 120H192", w: "M192 120H288", n: "M72 120H192" },
  F: { name: "FILLET", say: "Rounds a corner to the radius you set.", b: "M96 192V96M144 48H288", w: "M96 96V48H144", n: "M96 96A48 48 0 0 1 144 48" },
  MI: { name: "MIRROR", say: "Copies objects across a mirror line.", b: "M156 48H96L72 120L156 192Z", w: "M180 24V216", n: "M204 48H264L288 120L204 192Z" },
  AR: { name: "ARRAY", say: "Repeats objects in rows or around a centre.", b: ring(180, 48, 14),
        n: [1, 2, 3, 4, 5].map((i) => ring(180 + 72 * Math.sin(i * Math.PI / 3), 120 - 72 * Math.cos(i * Math.PI / 3), 14)).join("") },
  H: { name: "HATCH", say: "Fills a closed area with a pattern.", b: box, n: "M96 96L144 48M96 144L192 48M96 192L240 48M144 192L264 72M192 192L264 120M240 192L264 168" },
  DLI: { name: "DIMLINEAR", say: "Adds a horizontal or vertical dimension.", b: "M96 96H264V192H96Z", n: "M96 84V36M264 84V36M96 48H264M108 43L96 48L108 53M252 43L264 48L252 53", t: "168" },
};
const run = (key) => {
  const a = key.trim().toUpperCase();
  if (!a) return;
  const k = CMDS[a] ? a : Object.keys(CMDS).find((x) => CMDS[x].name === a);
  document.querySelectorAll("#keys button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === k));
  if (!k) {
    $("said").textContent = "This demo only knows the keys above. The real KOLAM knows the rest.";
    return;
  }
  const c = CMDS[k];
  const path = (cls, d, extra = "") => (d ? `<path class="${cls}" d="${d}" ${extra}/>` : "");
  $("demo").innerHTML = path("", c.b) + path("was", c.w) + path("new draw", c.n, 'pathLength="1"') +
    (c.t ? `<text x="180" y="38" text-anchor="middle">${c.t}</text>` : "");
  $("said").innerHTML = `<b>${k}</b> runs <b>${c.name}</b>. ${c.say}`;
};
for (const k of Object.keys(CMDS)) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = k; b.onclick = () => run(k);
  $("keys").append(b);
}
$("cmd").onsubmit = (e) => { e.preventDefault(); run($("alias").value); $("alias").select(); };
run("F");

// ---- assistant: the finished plate shows by default; when the view comes into sight,
// the request types itself and the plate redraws once
if (!calm && "IntersectionObserver" in window) {
  const ai = $("ai"), ask = $("ask-text"), words = ask.textContent;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    ai.classList.add("wait");
    ask.textContent = "";
    let i = 0;
    const tick = () => {
      ask.textContent = words.slice(0, ++i);
      if (i < words.length) setTimeout(tick, 22);
      else setTimeout(() => ai.classList.replace("wait", "play"), 350);
    };
    tick();
  }, { threshold: .45 });
  io.observe(ai);
}
