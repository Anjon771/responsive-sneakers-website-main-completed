// Each step puts one foot in front of the other. The shoe changes when that foot lands in a new part of town.
const LAST = 48, ZONES = [[0, "suede", "Street"], [16, "red", "Court"], [32, "light", "Night"]];
const $ = (id) => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const feet = { L: { el: $("fa"), at: 1 }, R: { el: $("fb"), at: 0 } };
let n = 0, turn = "L", S = 1, busy = 0, done = false;
const zone = (x) => ZONES.findLast((z) => x >= z[0]);
for (const z of ZONES) new Image().src = `img/${z[1]}.webp`;

const put = () => {
  S = document.querySelector(".zone").offsetWidth / 20;
  for (const f of Object.values(feet)) { f.el.style.transform = `translateX(${f.at * S}px)`; const src = `img/${zone(f.at)[1]}.webp`, im = f.el.firstElementChild; if (!im.src.endsWith(src)) im.src = src; }
  const mid = (feet.L.at + feet.R.at) / 2; $("world").style.transform = `translateX(${innerWidth * (innerWidth < 800 ? 0.36 : 0.4) - (mid + 0.4) * S}px)`;
  const z = zone(mid + 0.5); document.body.classList.toggle("night", z[1] === "light");
  for (const b of $("jump").children) b.setAttribute("aria-current", b.textContent === z[2]);
  $("n").textContent = n; $("L").classList.toggle("next", turn === "L"); $("R").classList.toggle("next", turn === "R");
};
const step = (side, dir = 1) => {
  if (done || performance.now() < busy) return;
  if (dir < 0) { if (n < 1) return; side = turn === "L" ? "R" : "L"; }
  if (side !== turn && dir > 0) { // same foot twice
    $("tip").textContent = "Other foot."; $("tip").classList.remove("off");
    if (!still) feet[side].el.firstElementChild.animate([{ transform: "rotate(0)" }, { transform: "rotate(-9deg)" }, { transform: "rotate(4deg)" }, { transform: "rotate(0)" }], 320); return;
  }
  busy = performance.now() + (still ? 0 : 230);
  feet[side].at += 2 * dir; n += dir; turn = dir > 0 ? (side === "L" ? "R" : "L") : side;
  if (n > 2) $("tip").classList.add("off");
  if (!still) feet[side].el.firstElementChild.animate([{ transform: "none" }, { transform: `translateY(-16%) rotate(${dir * 22}deg)`, offset: 0.35 }, { transform: `translateY(-13%) rotate(${dir * -14}deg)`, offset: 0.75 }, { transform: "none" }], { duration: 420, easing: "ease-in-out" });
  put(); if (n >= LAST) setTimeout(() => finish(true), still ? 0 : 600);
};
const go = (to) => { n = to; feet.L.at = to % 2 ? to : to + 1; feet.R.at = to % 2 ? to + 1 : to; turn = to % 2 ? "L" : "L"; if (to % 2) turn = "L"; put(); $("say").textContent = `${zone(to)[2]}, step ${to}`; };
const finish = (on) => { done = on; $("end").classList.toggle("on", on); $("end").inert = !on; if (on) document.querySelector("#pairs button").focus({ preventScroll: true }); };

for (const s of ["L", "R"]) $(s).onclick = () => step(s);
addEventListener("keydown", (e) => { if (done) return; if (e.key === "ArrowLeft") { e.preventDefault(); step("L"); } if (e.key === "ArrowRight") { e.preventDefault(); step("R"); } });
addEventListener("wheel", (e) => { if (!done && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 3) step(turn, e.deltaY + e.deltaX > 0 ? 1 : -1); }, { passive: true });
let sx; $("world").onpointerdown = (e) => (sx = e.clientX);
addEventListener("pointermove", (e) => { if (sx == null || done) return; if (Math.abs(e.clientX - sx) > 46) { step(turn, e.clientX < sx ? 1 : -1); sx = e.clientX; } }); addEventListener("pointerup", () => (sx = null)); addEventListener("pointercancel", () => (sx = null));
$("jump").onclick = (e) => { const b = e.target.closest("button"); if (b) go(+b.dataset.to); };
$("again").onclick = () => { finish(false); go(0); $("L").focus(); };

let pick;
$("pairs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; pick = b; for (const x of $("pairs").children) x.setAttribute("aria-pressed", x === b); $("box").disabled = false; $("box").textContent = `Box them up, $${b.dataset.p}`; };
$("size").onchange = () => pick?.click();
$("box").onclick = () => { $("box").textContent = `${pick.dataset.n}, size ${$("size").value}, in the box`; $("say").textContent = $("box").textContent; };
addEventListener("resize", put); addEventListener("load", put); put();
