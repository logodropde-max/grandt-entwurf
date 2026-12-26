/* Ablauf: Fensterlicht im Einstieg, Menü, Ortswahl, Suche, Filter, Formulare */
{
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Menü */
const mk = $(".mknopf"), men = $(".menue"), html = document.documentElement;
const menue = (an) => { html.classList.toggle("menueoffen", an); mk.setAttribute("aria-expanded", an); mk.textContent = an ? "Schließen" : "Menü"; men.inert = !an; };
men.inert = true; mk.addEventListener("click", () => menue(!html.classList.contains("menueoffen")));
addEventListener("keydown", (e) => { if (e.key === "Escape" && html.classList.contains("menueoffen")) { menue(false); mk.focus(); } });
$$("a", men).forEach((a) => a.addEventListener("click", () => menue(false)));

/* Einstieg: Beim ersten Weiterscrollen gehen die übrigen Fenster nacheinander an.
   Über dem Abendbild liegt dasselbe Bild mit Licht in allen Fenstern, freigegeben durch eine weiche Maske je Fenster. */
const b = $(".buehne"), c = b && $("canvas", b);
if (b) {
  const L = JSON.parse(c.dataset.licht), hoch = matchMedia("(max-aspect-ratio:1/1)"), mk2 = document.createElement("canvas");
  let fm, bild, W, reihe, alt = -1, dran = 0;
  const lade = () => {
    fm = hoch.matches ? "h" : "q"; const F = L[fm].f, i = new Image(); bild = null; alt = -1;
    i.onload = () => {
      const w = 180, h = Math.round((w * i.naturalHeight) / i.naturalWidth), V = h / w, n = F.length; W = []; mk2.width = w; mk2.height = h;
      const k = fm === "h" ? 0.75 : Math.min(1, (innerWidth * devicePixelRatio) / i.naturalWidth + 0.15); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
      const S = new Float32Array(w * h), R = F.map(() => new Float32Array(w * h));
      for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const X = (x + 0.5) / w, Y = (y + 0.5) / h; let m = 9; const d = F.map(([a, t, r, u]) => { const q = Math.hypot(Math.max(a - X, X - r, 0), Math.max(t - Y, Y - u, 0) * V); if (q < m) m = q; return q; }); let s = 0; for (let j = 0; j < n; j++) s += R[j][p] = Math.exp(-(d[j] - m) / 0.006); S[p] = s; }
      W = R.map((r) => r.map((v, p) => v / S[p]));
      /* Reihenfolge: nur Fenster im sichtbaren Ausschnitt zählen, gemischt, von unten nach oben */
      const offen = F.map((_, j) => j).filter((j) => !L[fm].an.includes(j)); reihe = offen.sort((x, y) => (x * 7) % 11 - (y * 7) % 11); bild = i; mal();
    };
    i.src = `media/licht-${fm}.webp`;
  };
  const mal = () => {
    dran = 0; if (!bild) return; const weg = b.offsetHeight - innerHeight, t = ruhig ? 1 : Math.min(1, Math.max(0, scrollY / Math.max(1, weg))); if (t === alt) return; alt = t;
    const n = reihe.length, A = new Float32Array(W.length); L[fm].an.forEach((j) => (A[j] = t > 0 ? 1 : 0)); reihe.forEach((j, i) => { const s = (i / n) * 0.86, u = Math.min(1, Math.max(0, (t * 1.02 - s) / 0.1)); A[j] = u * u * (3 - 2 * u); });
    const g = mk2.getContext("2d"), D = g.createImageData(mk2.width, mk2.height), d = D.data; for (let p = 0; p < W[0].length; p++) { let a = 0; for (let j = 0; j < A.length; j++) if (A[j]) a += A[j] * W[j][p]; d[p * 4 + 3] = a * 255; } g.putImageData(D, 0, 0);
    const x = c.getContext("2d"); x.globalCompositeOperation = "copy"; x.imageSmoothingQuality = "high"; x.drawImage(mk2, 0, 0, c.width, c.height); x.globalCompositeOperation = "source-in"; x.drawImage(bild, 0, 0, c.width, c.height);
  };
  const an = () => { if (!dran) dran = requestAnimationFrame(mal); };
  addEventListener("scroll", an, { passive: true }); addEventListener("resize", () => { alt = -1; an(); }); hoch.addEventListener("change", lade); lade();
  new IntersectionObserver(([e]) => html.classList.toggle("imbild", e.isIntersecting), { rootMargin: "0px 0px -60% 0px" }).observe(b);
}

/* Fotos: hellen beim Erscheinen einmal kurz auf */
if (!ruhig) { const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("hell"); io.unobserve(x.target); } }), { threshold: 0.1 }); $$(".foto").forEach((f) => io.observe(f)); }

/* Ortswahl: Knöpfe und Lichter auf der Karte */
const wahl = $(".wohnungen");
if (wahl) {
  const zeig = (id) => { $$("[data-haus]", wahl).forEach((a) => a.toggleAttribute("data-zu", a.dataset.haus !== id)); $$("[data-ort]", wahl).forEach((k) => { const da = k.dataset.ort === id; k.setAttribute("aria-pressed", da); k.classList.toggle("da", da); }); };
  $$("[data-ort]", wahl).forEach((k) => {
    const los = () => { zeig(k.dataset.ort); if (k.closest("svg")) { const s = $(".stage", wahl), r = s.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * 0.5) scrollTo({ top: r.top + scrollY - 130, behavior: ruhig ? "auto" : "smooth" }); } };
    k.addEventListener("click", los); if (k.tagName !== "BUTTON") k.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); los(); } });
  });
}

/* Suche und Filter zählen echte Wohnungen */
const passt = ([z, n, w], zi, pr) => ((!zi || Math.floor(z) === zi) && (!pr || (w && w <= pr)) ? n : 0), wort = (n) => n + (n === 1 ? " Wohnung" : " Wohnungen");
const merke = (o) => { try { sessionStorage.setItem("grandt-b", JSON.stringify(o)); } catch {} };
const hole = () => { try { const s = JSON.parse(sessionStorage.getItem("grandt-b")); sessionStorage.removeItem("grandt-b"); return s || {}; } catch { return {}; } };
$$("[data-suche]").forEach((f) => {
  const D = JSON.parse(f.dataset.suche), k = $("button", f); let n = 0;
  const neu = () => { n = D.reduce((s, [o, E]) => s + (!f.ort.value || f.ort.value === o ? E.reduce((t, e) => t + passt(e, +f.zimmer.value), 0) : 0), 0); k.textContent = f.elements.art.value === "kaufen" ? "Suche hinterlegen" : n ? wort(n) + " ansehen" : "Alle Wohnungen ansehen"; };
  f.addEventListener("change", neu); addEventListener("pageshow", neu); neu();
  f.addEventListener("submit", (e) => { e.preventDefault(); const kauf = f.elements.art.value === "kaufen"; merke({ kauf, ort: n || kauf ? f.ort.value : "", zimmer: n || kauf ? f.zimmer.value : "" }); location.href = kauf ? "kontakt.html" : "vermietung.html"; });
});
$$("[data-filter]").forEach((f) => {
  const v = hole(), G = $$("[data-gruppe]"); if (v.ort) f.ort.value = v.ort; if (v.zimmer) f.zimmer.value = v.zimmer;
  const neu = () => { let s = 0; G.forEach((g) => { let u = 0; $$("li", g).forEach((l) => { const n = !f.ort.value || f.ort.value === l.dataset.ort ? passt(JSON.parse(l.dataset.e), +f.zimmer.value, +f.preis.value) : 0; l.hidden = !n; u += n; }); g.hidden = !u; s += u; }); $("[data-treffer]", f).textContent = s === 1 ? "1 Wohnung passt" : wort(s) + " passen"; $("[data-leer]").hidden = s > 0; };
  f.addEventListener("change", neu); f.addEventListener("submit", (e) => e.preventDefault()); neu();
});
$$("[data-wohnung]").forEach((a) => a.addEventListener("click", () => merke({ wohnung: a.dataset.wohnung })));
const text = $("textarea");
if (text) { const v = hole(); if (v.wohnung) text.value = text.value.replace("eine Wohnung", `die Wohnung „${v.wohnung}“`); const t = $("[data-kauftitel]"); if (t && v.kauf) { t.textContent = "Was suchen Sie?"; $("[data-kauftext]").textContent = "Zurzeit steht nichts zum Verkauf. Sagen Sie uns, was Sie suchen, wir melden uns zuerst bei Ihnen."; text.value = `Ich möchte kaufen${v.ort ? " in " + v.ort : ""}${v.zimmer ? ", ab " + v.zimmer + " Zimmern" : ""}.`; } }

/* Verkaufen: drei Schritte, am Ende geht im Fenster das Licht an */
$$("[data-schritte]").forEach((f) => {
  const S = $$("fieldset", f), z = $(".zurueck", f), w = $(".weiter", f), s = $("[type=submit]", f), x = $(".fehler", f); let i = 0;
  const ok = () => { const q = $$("input", S[i]), leer = q[0].type === "radio" ? (q.some((r) => r.checked) ? null : q[0]) : q.find((e) => !e.value.trim()); x.hidden = !leer; if (leer) { x.textContent = q[0].type === "radio" ? "Bitte wählen Sie eins aus." : "Bitte füllen Sie das Feld aus."; leer.focus(); } return !leer; };
  const zeig = (fokus) => { S.forEach((q, j) => (q.hidden = j !== i)); z.hidden = !i; w.hidden = i === 2; s.hidden = i !== 2; f.dataset.stand = `Frage ${i + 1} von 3`; f.closest(".verkaufen").style.setProperty("--brennt", i / 3); if (fokus) $("input", S[i]).focus({ preventScroll: true }); };
  const vor = () => { if (ok()) { i++; zeig(true); } };
  w.addEventListener("click", vor); z.addEventListener("click", () => { i--; x.hidden = true; zeig(true); });
  f.addEventListener("submit", (e) => { if (i < 2) { e.preventDefault(); e.stopImmediatePropagation(); vor(); } else if (!ok()) { e.preventDefault(); e.stopImmediatePropagation(); } else f.closest(".verkaufen").style.setProperty("--brennt", 1); }); zeig();
});

/* Vorschau: Formulare verschicken nie etwas */
$$("[data-vorschau]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const a = document.createElement("p"); a.className = "danke"; a.tabIndex = -1; a.setAttribute("role", "status"); a.innerHTML = 'Danke, das Formular funktioniert. Weil dies eine Vorschau ist, wurde nichts verschickt. Am schnellsten geht es am Telefon: <a href="tel:+4915225334519">01522 5334519</a>.'; f.replaceWith(a); a.focus({ preventScroll: true }); }));
}
