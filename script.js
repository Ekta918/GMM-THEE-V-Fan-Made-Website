const roster = window.GMM_THEEV_ARTISTS || [];
const bios = window.GMM_THEEV_BIOS || {};
const roles = window.GMM_THEEV_ROLES || [["GMM THEE V","Part of the family."]];
const $ = s => document.querySelector(s);
const grid = $("#artist-grid"), search = $("#artist-search"), count = $("#artist-count");
const filters = $("#alphabet-filter"), menuButton = $(".menu-toggle"), nav = $(".nav");
let activeRange = "all";

const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hash = n => [...n].reduce((a, c) => a + c.charCodeAt(0), 0);
const initials = n => n.split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase();
function rangeFor(name) {
  const l = (name.trim()[0] || "").toUpperCase();
  return l <= "D" ? "A-D" : l <= "K" ? "E-K" : l <= "R" ? "L-R" : "S-Z";
}

function renderArtists() {
  const q = search.value.trim().toLowerCase();
  const visible = roster.filter(n => (activeRange === "all" || rangeFor(n) === activeRange) && n.toLowerCase().includes(q));
  grid.innerHTML = visible.map((name, i) => {
    const role = roles[hash(name) % roles.length];
    const bio = bios[name] || role[1];
    return `<article class="artist-card${bios[name] ? " duo" : ""}" style="animation-delay:${Math.min(i, 12) * 40}ms">
      <div class="artist-top">
        <div class="artist-initial"><span>${initials(name)}</span><img src="images/artists/${slug(name)}.jpg" alt="${name}" loading="lazy" onerror="this.remove()"></div>
        <div><h3>${name}</h3><small>${role[0]}</small></div>
      </div>
      <p>${bio}</p>
      <div class="credit-mini">📷 Photo credit to the original owner</div>
    </article>`;
  }).join("");
  count.textContent = visible.length;
  let empty = $(".empty-state");
  if (!empty) {
    empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No artists found. Even the chairman couldn't find that name.";
    grid.after(empty);
  }
  empty.style.display = visible.length ? "none" : "block";
}
search.addEventListener("input", renderArtists);
filters.addEventListener("click", e => {
  const b = e.target.closest("button[data-letter]");
  if (!b) return;
  activeRange = b.dataset.letter;
  filters.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
  renderArtists();
});

/* Gallery: put files in images/ as pond-phuwin-1.jpg ... pond-phuwin-N.jpg */
const GALLERY_COUNT = 6;
const gal = $("#gallery-grid"), lb = $("#lightbox"), lbImg = lb.querySelector("img");
for (let i = 1; i <= GALLERY_COUNT; i++) {
  const f = document.createElement("figure");
  f.className = "gal-item"; f.dataset.n = i; f.style.animationDelay = i * 70 + "ms";
  f.innerHTML = `<img src="images/pond-phuwin-${i}.jpg" alt="Pond and Phuwin ${i}" loading="lazy" onerror="this.remove()"><figcaption class="credit">📷 Photo credit to the original owner</figcaption>`;
  f.addEventListener("click", () => {
    const img = f.querySelector("img");
    if (!img) return;
    lbImg.src = img.src; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
  });
  gal.appendChild(f);
}
const closeLb = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); };
lb.addEventListener("click", e => { if (e.target === lb || e.target.closest(".lb-close")) closeLb(); });
document.addEventListener("keydown", e => e.key === "Escape" && closeLb());

menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(l => l.addEventListener("click", () => {
  nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false");
}));
renderArtists();

/* Extras: ticker loop, scroll progress, hero tilt, memo stamp */
const tk = $(".ticker div"); if (tk) tk.innerHTML += tk.innerHTML;
const bar = $("#progress");
addEventListener("scroll", () => { bar.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + "%"; }, { passive: true });
const hv = $(".hero-visual"), frame = $(".owner-frame");
if (hv && frame && matchMedia("(hover:hover)").matches) {
  hv.addEventListener("pointermove", e => { const r = hv.getBoundingClientRect(); frame.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); frame.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 10 + "deg"); });
  hv.addEventListener("pointerleave", () => { frame.style.setProperty("--ry", "0deg"); frame.style.setProperty("--rx", "0deg"); });
}
const memo = $(".memo-card");
if (memo) new IntersectionObserver((en, o) => en.forEach(x => { if (x.isIntersecting) { memo.classList.add("in"); o.disconnect(); } }), { threshold: .5 }).observe(memo);
