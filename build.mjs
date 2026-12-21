// Baut die Website aus Layout (src/layout.html) und Inhalten (content/*.json).
// Alle Inhalte sind über Pages CMS bearbeitbar, der Aufbau steckt hier und im Layout.
// Netlify führt das bei jeder Änderung automatisch aus.
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, existsSync } from "node:fs";
import { basename, extname } from "node:path";
import sharp from "sharp";

const lies = (n) => JSON.parse(readFileSync(`content/${n}.json`, "utf8"));
const A = lies("allgemein"), S = lies("startseite"), M = lies("mannschaften"), V = lies("verein"),
  VS = lies("vorstand"), SP = lies("sponsoren"), T = lies("termine"), TR = lies("training");

// ---------- Hilfen ----------
const esc = (s = "") => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const absaetze = (t = "") => String(t || "").trim().split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("\n");
const nummer = (t = "") => { const d = String(t).replace(/[^\d+]/g, ""); return d.startsWith("+") ? d : d.startsWith("00") ? "+" + d.slice(2) : "+49" + d.replace(/^0/, ""); };
const tel = nummer(A.telefon), wa = nummer(A.whatsapp).replace("+", "");
const insta = `https://www.instagram.com/${esc(String(A.instagram).replace(/^@/, ""))}/`;
const route = `https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(`${A.sportplatz_name} ${A.sportplatz_adresse}`)}`;
const monate = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const wochentage = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const icon = (n) => `<svg class="icon"><use href="#i-${n}"/></svg>`;

// Bilder: hochgeladene Fotos automatisch verkleinern (max. 1600 px, WebP)
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/images/opt", { recursive: true });
cpSync("src/public", "dist", { recursive: true });
const bildCache = {};
async function bild(pfad) {
  if (!pfad) return null;
  if (bildCache[pfad]) return bildCache[pfad];
  const quelle = "src/public" + pfad;
  if (!existsSync(quelle)) { console.warn("Bild fehlt:", pfad); return null; }
  let src = pfad, meta = await sharp(quelle).metadata();
  if (!(extname(pfad).toLowerCase() === ".webp" && meta.width <= 1600)) {
    const ziel = `/images/opt/${basename(pfad, extname(pfad))}.webp`;
    const info = await sharp(quelle).rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 72 }).toFile("dist" + ziel);
    src = ziel; meta = info;
    if (pfad.startsWith("/uploads/")) rmSync("dist" + pfad, { force: true }); // Original nicht mit veröffentlichen
  }
  return (bildCache[pfad] = { src, w: meta.width, h: meta.height });
}
async function img(pfad, alt = "", extra = 'loading="lazy"') {
  const b = await bild(pfad);
  return b ? `<img src="${b.src}" width="${b.w}" height="${b.h}" ${extra} alt="${esc(alt)}">` : "";
}

// Logos (über Pages CMS austauschbar), max. 600 px, Transparenz bleibt erhalten
async function logo(pfad) {
  if (!pfad) return null;
  const quelle = "src/public" + pfad;
  if (!existsSync(quelle)) { console.warn("Logo fehlt:", pfad); return null; }
  const ziel = `/images/opt/logo-${basename(pfad, extname(pfad))}.webp`;
  const info = await sharp(quelle).resize({ width: 600, height: 600, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toFile("dist" + ziel);
  return { src: ziel, w: info.width, h: info.height };
}
const LS = await logo(A.logo_sport), LK = await logo(A.logo_kultur);
const logoImg = (l, alt = "", extra = 'loading="lazy"') => (l ? `<img src="${l.src}" width="${l.w}" height="${l.h}" ${extra} alt="${esc(alt)}">` : "");
// Favicon und Handy-Symbol aus dem Sport-Logo
if (A.logo_sport && existsSync("src/public" + A.logo_sport)) {
  await sharp("src/public" + A.logo_sport).resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile("dist/favicon.png");
  await sharp("src/public" + A.logo_sport).resize(150, 150, { fit: "contain", background: { r: 246, g: 244, b: 239, alpha: 1 } })
    .extend({ top: 15, bottom: 15, left: 15, right: 15, background: { r: 246, g: 244, b: 239, alpha: 1 } }).flatten({ background: "#F6F4EF" }).png().toFile("dist/apple-touch-icon.png");
}

// ---------- Termine und Training ----------
const heute = new Date().toISOString().slice(0, 10);
const kommende = (T.termine || []).filter((t) => t.datum && String(t.datum).slice(0, 10) >= heute)
  .sort((a, b) => (a.datum + (a.uhrzeit || "")).localeCompare(b.datum + (b.uhrzeit || "")));
const terminListe = (max) => kommende.length
  ? `<ol class="termine" data-max="${max}">\n${kommende.map((t) => {
      const datum = String(t.datum).slice(0, 10), d = new Date(datum + "T12:00:00");
      return `<li class="termin" data-datum="${esc(datum)}">
  <time datetime="${esc(datum)}"><b>${d.getDate()}</b><small>${monate[d.getMonth()]}</small></time>
  <div><span class="tag${t.kategorie === "Verein" ? " verein" : ""}">${esc(t.kategorie || "Termin")}</span>
    <h3>${esc(t.titel)}</h3>
    <div class="meta">${wochentage[d.getDay()]}, ${d.toLocaleDateString("de-DE")}${t.uhrzeit ? ", " + esc(t.uhrzeit) + " Uhr" : ""}${t.ort ? " · " + esc(t.ort) : ""}${t.info ? " · " + esc(t.info) : ""}</div>
  </div>
</li>`; }).join("\n")}\n</ol>`
  : `<p class="termine-leer">Gerade stehen keine Termine an.</p>`;
const kurzTag = { Montag: "Mo", Dienstag: "Di", Mittwoch: "Mi", Donnerstag: "Do", Freitag: "Fr", Samstag: "Sa", Sonntag: "So" };
const zeit = (t) => `${esc(t.von)}–${esc(t.bis)} Uhr`;
const training = TR.training || [];
const trainingTabelle = `<table>
  <caption class="sr">Trainingszeiten aller Mannschaften</caption>
  <thead><tr><th scope="col">Mannschaft</th><th scope="col">Tag</th><th scope="col">Uhrzeit</th></tr></thead>
  <tbody>
${training.map((t) => `    <tr data-tage="${esc((t.tage || []).join(","))}"><td>${esc(t.gruppe)}</td><td>${esc((t.tage || []).map((x) => kurzTag[x] || x).join(", "))}</td><td>${zeit(t)}</td></tr>`).join("\n")}
  </tbody>
</table>`;
const heuteListe = `<ul class="heute-liste">\n${training.map((t) => `  <li data-tage="${esc((t.tage || []).join(","))}"><span>${esc(t.gruppe)}</span><span>${zeit(t)}</span></li>`).join("\n")}\n</ul>`;

// ---------- Bausteine ----------
const seitenkopf = (titel, text, unter = []) => `<div class="seitenkopf"><div class="wrap">
  <div class="pfad"><a href="/">Start</a> / ${esc(titel)}</div>
  <h1>${esc(titel)}</h1>${text ? `\n  <p>${esc(text)}</p>` : ""}
</div></div>${unter.length ? `\n<nav class="unternav" aria-label="Auf dieser Seite"><div class="wrap">${unter.map(([id, n]) => `<a href="#${id}">${esc(n)}</a>`).join("")}</div></nav>` : ""}`;
const dokKnopf = (pfad, name) => pfad
  ? `<a class="btn btn-linie" href="${esc(pfad)}" target="_blank" rel="noopener">${icon("doc")}${name} (PDF)</a>`
  : `<span class="btn btn-linie folgt" aria-disabled="true">${icon("doc")}${name} folgt</span>`;
const dokumente = `<div class="dokumente">${dokKnopf(V.satzung, "Satzung")}${dokKnopf(V.beitragsordnung, "Beitragsordnung")}</div>`;
const formHinweis = `<p class="klein">Ihre Angaben nutzen wir nur, um Ihre Anfrage zu beantworten. Mehr dazu in der <a href="/datenschutz.html">Datenschutzerklärung</a>.</p>`;

// ---------- Seiten ----------
const seiten = {};

const slug = (t = "") => String(t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

seiten.index = async () => {
  const kacheln = [];
  for (const k of (S.kacheln || []).slice(0, 3)) kacheln.push(`<a class="kachel" href="${esc(k.link || "/")}"><figure>${await img(k.bild, "")}</figure><div><small>${esc(k.kategorie)}</small><h3>${esc(k.titel)}</h3></div></a>`);
  const teams = (M.mannschaften || []).map((t) => `<a href="/mannschaften.html#${slug(t.name)}"${t.bereich === "Senioren" ? ' class="senioren"' : ""}><small>${esc(t.bereich || "Junioren")}</small><span>${esc(t.name)}</span></a>`).join("");
  const haupt = SP.hauptpartner || [], weitere = (SP.sponsoren || []).slice(0, 8);
  const erleben = [
    ["/termine.html#training", "Probetraining"],
    ["/kontakt.html?anliegen=Mitgliedschaft#formular", "Mitglied werden"],
    ["/sponsoren.html#sponsor-werden", "Sponsor werden"],
    ["/sponsoren.html#spenden", "Spenden"],
    ...((SP.fanartikel || []).length ? [["/sponsoren.html#fanartikel", "Fanartikel"]] : []),
    ["/satzung.html", "Satzung & Beiträge"],
  ];
  return `<div class="hero">
  <figure>${await img(S.titelbild, "Mannschaftsfoto von " + A.kurzname, 'fetchpriority="high"')}</figure>
  <div class="hero-text"><div class="wrap">
    ${S.titelbild_text ? `<span class="kat">${esc(S.titelbild_text)}</span>` : ""}
    <h1>${esc(S.ueberschrift)}</h1>
    ${S.kleine_zeile || S.kurztext ? `<p class="sub">${S.kleine_zeile ? `<b>${esc(S.kleine_zeile)}</b>` : ""}${S.kleine_zeile && S.kurztext ? "<br>" : ""}${esc(S.kurztext || "")}</p>` : ""}
    <div class="knoepfe"><a class="btn btn-gelb" href="/termine.html#training">Kostenlos mittrainieren</a><a class="btn btn-linie-hell" href="/termine.html">Termine</a></div>
  </div></div>
</div>
${kacheln.length ? `<div class="kacheln"><div class="wrap"><div class="rail">${kacheln.join("")}</div></div></div>` : ""}

<section class="abschnitt"><div class="wrap">
  <div class="start-zwei">
    <div><div class="kopfzeile"><h2>Nächste Termine</h2><a href="/termine.html">Alle Termine</a></div>${terminListe(3)}</div>
    <div><div class="kopfzeile"><h2>Heute Training</h2><a href="/termine.html#training">Alle Zeiten</a></div><div class="karte dunkel">${heuteListe}<p class="klein">${esc(A.sportplatz_name)}, ${esc(A.sportplatz_adresse)}</p><a class="btn btn-gelb" href="${route}" target="_blank" rel="noopener">${icon("pin")}Route zum Sportplatz</a></div></div>
  </div>
</div></section>

<section class="abschnitt"><div class="wrap">
  <div class="kopfzeile"><h2>Mannschaften</h2><a href="/mannschaften.html">Alle</a></div>
  <div class="teams">${teams}</div>
</div></section>

<section class="erleben"><div class="wrap">
  <h2>${esc(A.kurzname)} erleben</h2>
  <ul>${erleben.map(([h, n]) => `<li><a href="${h}">${esc(n)}${icon("pfeil")}</a></li>`).join("")}</ul>
</div></section>

<section class="abschnitt"><div class="wrap ueber-start">
  <div><h2>Über uns</h2>${absaetze(S.ueber_uns)}<a class="btn btn-rot" href="/verein.html">Mehr über den Verein</a></div>
  <div class="logos">${logoImg(LK, "Vereinslogo")}${logoImg(LS, "Wappen der Fußballabteilung")}</div>
</div></section>

${haupt.length || weitere.length ? `<section class="abschnitt"><div class="wrap">
  <div class="kopfzeile"><h2>Partner</h2><a href="/sponsoren.html">Alle Partner</a></div>
  ${haupt.length ? `<div class="stufe-gross">${haupt.map((p) => `<div><small>${esc(p.bezeichnung)}</small><b>${esc(p.name)}</b></div>`).join("")}</div>` : ""}
  ${weitere.length ? `<ul class="partner-raster">${weitere.map((p) => `<li>${esc(p.name)}</li>`).join("")}</ul>` : ""}
  <a class="btn btn-rot" href="/sponsoren.html#sponsor-werden" style="margin-top:1rem">Sponsor werden</a>
</div></section>` : ""}`;
};

seiten.termine = async () => `${seitenkopf("Termine & Training", `Alle Mannschaften trainieren auf dem ${A.sportplatz_name}, ${A.sportplatz_adresse}.`, [["termine", "Termine"], ["training", "Trainingszeiten"], ["spielplan", "Spielplan"]])}
<div class="wrap inhalt">
  <section class="teil" id="termine"><h2>Nächste Termine</h2>${terminListe(99)}</section>
  <section class="teil" id="training"><h2>Trainingszeiten</h2>
    <div class="zweispaltig"><div>${trainingTabelle}</div>
      <aside class="hinweisbox"><h2>Probetraining ist kostenlos</h2>
        <p>Kostenlose Schnupperstunden zum Kennenlernen und Ausprobieren unserer Fußballabteilung sind während der Trainingszeiten jederzeit möglich.</p>
        <div class="knoepfe"><a class="btn btn-weiss" href="/kontakt.html?anliegen=Probetraining#formular">Vorher kurz melden</a><a class="btn btn-linie-hell" href="${route}" target="_blank" rel="noopener">${icon("pin")}Route</a></div>
      </aside></div>
  </section>
  <section class="teil" id="spielplan"><h2>Spielplan</h2>
    <p>Den Spielplan aller Senioren- und Jugendmannschaften mit Ergebnissen gibt es bei fussball.de.</p>
    <a class="btn btn-rot" href="${esc(A.spielplan_link)}" target="_blank" rel="noopener">Spielplan bei fussball.de ${icon("pfeil")}</a>
  </section>
</div>`;

seiten.mannschaften = async () => {
  const teams = M.mannschaften || [];
  const bereich = async (name, id) => {
    const liste = teams.filter((t) => (t.bereich || "Junioren") === name);
    if (!liste.length) return "";
    const mitFoto = [], ohne = [];
    for (const t of liste) {
      const foto = await img(t.bild, `Mannschaftsfoto ${t.name}`);
      const daten = `${t.liga ? `<dt>Liga</dt><dd>${esc(t.liga)}</dd>` : ""}${t.trainer ? `<dt>Trainer</dt><dd>${esc(t.trainer)}</dd>` : ""}`;
      if (foto) mitFoto.push(`<article class="team" id="${slug(t.name)}"><figure>${foto}${t.bildunterschrift ? `<figcaption>${esc(t.bildunterschrift)}</figcaption>` : ""}</figure>
      <div><h3>${esc(t.name)}</h3>${daten ? `<dl>${daten}</dl>` : ""}${absaetze(t.text)}</div></article>`);
      else ohne.push(`<li id="${slug(t.name)}"><b>${esc(t.name)}</b><span>${[t.liga, t.trainer ? "Trainer: " + t.trainer : ""].filter(Boolean).map(esc).join(" · ")}</span></li>`);
    }
    return `<section class="teil" id="${id}"><h2>${name}</h2>${mitFoto.join("\n")}${ohne.length ? `<ul class="kurzliste" style="margin-top:1.75rem">${ohne.join("")}</ul>` : ""}</section>`;
  };
  return `${seitenkopf("Mannschaften", M.einleitung, [["senioren", "Senioren"], ["junioren", "Junioren"]])}
<div class="wrap inhalt">
${await bereich("Senioren", "senioren")}
${await bereich("Junioren", "junioren")}
<p class="klein" style="margin-top:1.25rem">Alle Trainingszeiten stehen bei <a href="/termine.html#training">Termine &amp; Training</a>.</p>
</div>`;
};

seiten.verein = async () => {
  const fotos = [];
  for (const f of V.fotos || []) { const i = await img(f.bild, f.unterschrift); if (i) fotos.push(`<figure>${i}${f.unterschrift ? `<figcaption>${esc(f.unterschrift)}</figcaption>` : ""}</figure>`); }
  return `${seitenkopf("Verein", V.einleitung, [["ueber-uns", "Über uns"], ["geschichte", "Geschichte"]])}
<div class="wrap inhalt">
  <section class="teil" id="ueber-uns"><h2>Über uns</h2>${absaetze(V.ueber_uns)}
    <h3 style="margin:1.5rem 0 .6rem">Satzung und Beiträge</h3>${dokumente}
    <div class="logos-reihe">
      ${LK ? `<figure>${logoImg(LK, "Vereinslogo")}<b>Kultur</b>Vereinslogo</figure>` : ""}
      ${LS ? `<figure>${logoImg(LS, "Wappen der Fußballabteilung")}<b>Sport</b>Wappen der Fußballabteilung</figure>` : ""}
    </div>
  </section>
  <section class="teil" id="geschichte"><h2>Geschichte</h2>
    <ol class="zeitleiste">${(V.zeitleiste || []).map((z) => `<li><b>${esc(z.jahr)}</b><p>${esc(z.text)}</p></li>`).join("")}</ol>
    ${fotos.length ? `<div class="fotos">${fotos.join("")}</div>` : ""}
    ${V.geschichte ? `<details class="lang"><summary>Die ganze Geschichte lesen ${icon("pfeil")}</summary><div class="lang-text">${absaetze(V.geschichte)}</div></details>` : ""}
  </section>
</div>`;
};

seiten.vorstand = async () => `${seitenkopf("Vorstand", VS.einleitung)}
<div class="wrap inhalt">
  <dl class="personen">${(VS.personen || []).map((p) => `<div><dt>${esc(p.name)}</dt><dd>${esc(p.funktion)}</dd></div>`).join("")}</dl>
  <p class="klein" style="margin-top:1.5rem">Fragen an den Vorstand: <a href="/kontakt.html">Kontakt</a></p>
</div>`;

seiten.sponsoren = async () => `${seitenkopf("Sponsoren", SP.einleitung, [["partner", "Unsere Partner"], ["sponsor-werden", "Sponsor werden"], ["spenden", "Spenden"], ["fanartikel", "Fanartikel"]])}
<div class="wrap inhalt">
  <section class="teil" id="partner"><h2>Unsere Partner</h2>
    ${(SP.hauptpartner || []).length ? `<div class="partner-oben">${SP.hauptpartner.map((p) => `<div class="box"><span class="tag">${esc(p.bezeichnung)}</span><h3 class="partner-name">${esc(p.name)}</h3>${p.info ? `<p class="klein">${esc(p.info)}</p>` : ""}</div>`).join("")}</div>` : ""}
    ${(SP.sponsoren || []).length ? `<h3 style="margin:1.75rem 0 .75rem">Sponsoren und Förderer</h3><ul class="sponsorliste">${SP.sponsoren.map((s) => `<li>${esc(s.name)}</li>`).join("")}</ul>` : ""}
  </section>
  <section class="teil" id="sponsor-werden"><h2>Sponsor werden</h2>
    <div class="zweispaltig">
      <div>${absaetze(SP.sponsoring_text)}
        <ul class="kurzliste">${(SP.werbemittel || []).map((w) => `<li><b>${esc(w.name)}</b><span>${esc(w.info)}</span></li>`).join("")}</ul>
        ${SP.sponsoring_hinweis ? `<p class="klein" style="margin-top:1rem">${esc(SP.sponsoring_hinweis)}</p>` : ""}
      </div>
      <form id="formular" name="sponsoring" method="POST" action="/danke.html" data-netlify="true" netlify-honeypot="firma2">
        <input type="hidden" name="form-name" value="sponsoring">
        <input type="hidden" name="subject" value="Sponsoring-Anfrage über die Website">
        <p class="honig"><label>Nicht ausfüllen <input name="firma2"></label></p>
        <h2 style="font-size:1.25rem;margin:0">Unverbindlich anfragen</h2>
        <label>Firma<input name="firma" autocomplete="organization" required></label>
        <label>Ansprechpartner<input name="name" autocomplete="name" required></label>
        <div class="zwei"><label>E-Mail<input type="email" name="email" autocomplete="email" required></label>
          <label><span>Telefon <small>(freiwillig)</small></span><input type="tel" name="telefon" autocomplete="tel"></label></div>
        <fieldset class="auswahl"><legend>Interesse an <small>(mehrere möglich)</small></legend>
          ${(SP.werbemittel || []).map((w) => `<label><input type="checkbox" name="interesse" value="${esc(w.name)}"> ${esc(w.name)}</label>`).join("\n          ")}
        </fieldset>
        <label><span>Nachricht <small>(freiwillig)</small></span><textarea name="nachricht"></textarea></label>
        ${formHinweis}
        <div><button class="btn btn-rot" type="submit">Anfrage senden</button></div>
      </form>
    </div>
  </section>
  <section class="teil" id="spenden"><h2>Spenden</h2>
    <div class="zweispaltig"><div class="box">${absaetze(SP.spenden_text)}
      <dl class="konto"><dt>Kontoinhaber</dt><dd>${esc(SP.kontoinhaber)}</dd><dt>Bank</dt><dd>${esc(SP.bank)}</dd><dt>IBAN</dt><dd><span class="iban">${esc(SP.iban)}</span></dd><dt>BIC</dt><dd>${esc(SP.bic)}</dd></dl>
      <button class="btn btn-linie kopieren" type="button" data-text="${esc(String(SP.iban).replace(/\s/g, ""))}">IBAN kopieren</button>
      <p class="klein" style="margin-top:.75rem">Für eine Spendenquittung schreiben Sie uns kurz über <a href="/kontakt.html">Kontakt</a>.</p>
    </div></div>
  </section>
  ${(SP.fanartikel || []).length ? `<section class="teil" id="fanartikel"><h2>Fanartikel</h2><div class="drei">${SP.fanartikel.map((f) => `<div class="box"><h3>${esc(f.name)}</h3>${f.text ? `<p style="margin-top:.4rem">${esc(f.text)}</p>` : ""}${f.preis ? `<p class="preis">${esc(f.preis)}</p>` : ""}${f.link ? `<a class="btn btn-rot" href="${esc(f.link)}" target="_blank" rel="noopener">${icon("chat")}Per WhatsApp bestellen</a>` : ""}</div>`).join("")}</div></section>` : ""}
</div>`;

seiten.kontakt = async () => `${seitenkopf("Kontakt", "Fragen zum Probetraining, zur Mitgliedschaft oder zum Sponsoring? Schreiben Sie uns.")}
<div class="wrap inhalt"><div class="zweispaltig">
  <form id="formular" name="kontakt" method="POST" action="/danke.html" data-netlify="true" netlify-honeypot="firma">
    <input type="hidden" name="form-name" value="kontakt">
    <input type="hidden" name="subject" value="Neue Anfrage über die Website">
    <p class="honig"><label>Nicht ausfüllen <input name="firma"></label></p>
    <div class="zwei"><label>Vorname<input name="vorname" autocomplete="given-name" required></label><label>Nachname<input name="nachname" autocomplete="family-name" required></label></div>
    <div class="zwei"><label>E-Mail<input type="email" name="email" autocomplete="email" required></label><label><span>Telefon <small>(freiwillig)</small></span><input type="tel" name="telefon" autocomplete="tel"></label></div>
    <label>Worum geht es?<select name="anliegen"><option value="Probetraining">Probetraining</option><option value="Mitgliedschaft">Mitgliedschaft</option><option value="Sponsoring">Sponsoring</option><option>Spende</option><option>Sonstiges</option></select></label>
    <label>Nachricht<textarea name="nachricht" required></textarea></label>
    ${formHinweis}
    <div><button class="btn btn-rot" type="submit">Nachricht senden</button></div>
  </form>
  <div>
    <ul class="wege">
      <li><a href="mailto:${esc(A.email)}">${icon("mail")}${esc(A.email)}</a></li>
      ${A.whatsapp ? `<li><a href="https://wa.me/${wa}" target="_blank" rel="noopener">${icon("wa")}WhatsApp</a></li>` : ""}
      ${A.telefon ? `<li><a href="tel:${tel}">${icon("phone")}${esc(A.telefon)}</a></li>` : ""}
      ${A.instagram ? `<li><a href="${insta}" target="_blank" rel="noopener">${icon("insta")}@${esc(String(A.instagram).replace(/^@/, ""))}</a></li>` : ""}
      ${A.facebook ? `<li><a href="${esc(A.facebook)}" target="_blank" rel="noopener">${icon("fb")}Facebook</a></li>` : ""}
    </ul>
    <div class="orte">
      <div><h3>Sportplatz</h3><address>${esc(A.sportplatz_name)}<br>${esc(A.sportplatz_adresse)}<br><a href="${route}" target="_blank" rel="noopener">Route planen</a></address></div>
      <div><h3>Vereinssitz</h3><address>${esc(A.sitz_strasse)}<br>${esc(A.sitz_ort)}</address></div>
      <div><h3>Mitglied werden</h3><p>Den Mitgliedsantrag schicken wir Ihnen gern zu. Schreiben Sie uns einfach kurz.</p><a class="btn btn-rot" href="/kontakt.html?anliegen=Mitgliedschaft#formular">Antrag anfragen</a>${dokumente}</div>
    </div>
  </div>
</div></div>`;

seiten.satzung = async () => `${seitenkopf("Satzung & Beiträge", "Satzung und Beitragsordnung von " + A.kurzname + " zum Herunterladen.")}
<div class="wrap inhalt"><div class="doku-grid">
  ${V.satzung ? `<a class="doku" href="${esc(V.satzung)}" target="_blank" rel="noopener">${icon("doc")}<span><b>Satzung</b><small>PDF öffnen</small></span></a>` : `<div class="doku folgt">${icon("doc")}<span><b>Satzung</b><small>Folgt in Kürze</small></span></div>`}
  ${V.beitragsordnung ? `<a class="doku" href="${esc(V.beitragsordnung)}" target="_blank" rel="noopener">${icon("doc")}<span><b>Beitragsordnung</b><small>PDF öffnen</small></span></a>` : `<div class="doku folgt">${icon("doc")}<span><b>Beitragsordnung</b><small>Folgt in Kürze</small></span></div>`}
</div>
<p class="klein" style="margin-top:1.5rem">Mitglied werden? <a href="/kontakt.html?anliegen=Mitgliedschaft#formular">Mitgliedsantrag anfragen</a></p>
</div>`;

const textseite = (titel, inhalt) => `${seitenkopf(titel)}\n<div class="wrap inhalt text">\n${inhalt}\n</div>`;
seiten.impressum = async () => textseite("Impressum", `<h2>Angaben gemäß § 5 DDG</h2>
<p>${esc(A.vereinsname)}<br>${esc(A.sitz_strasse)}<br>${esc(A.sitz_ort)}</p>
<h2>Vertreten durch den Vorstand</h2>
<p>${esc(A.vorsitz_1)}, 1. Vorsitzender<br>${esc(A.vorsitz_2)}, 2. Vorsitzender</p>
<h2>Kontakt</h2>
<p>Telefon: <a href="tel:${tel}">${esc(A.telefon)}</a><br>E-Mail: <a href="mailto:${esc(A.email)}">${esc(A.email)}</a></p>
<h2>Registereintrag</h2>
<p>Eingetragen im Vereinsregister<br>Registergericht: ${esc(A.registergericht)}<br>Registernummer: ${esc(A.registernummer)}</p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>${esc(A.vorsitz_1)}, Anschrift wie oben</p>
<h2>Website</h2>
<p>Erstellt von Lukas Gourie</p>`);
seiten.datenschutz = async () => textseite("Datenschutz", readFileSync("src/datenschutz.html", "utf8")
  .replaceAll("{{VEREINSNAME}}", esc(A.vereinsname)).replaceAll("{{ADRESSE}}", `${esc(A.sitz_strasse)}, ${esc(A.sitz_ort)}`).replaceAll("{{EMAIL}}", esc(A.email)));
seiten.danke = async () => textseite("Danke", `<p>Ihre Nachricht ist bei uns angekommen. Wir melden uns per E-Mail oder Telefon bei Ihnen.</p>\n<a class="btn btn-rot" href="/">Zur Startseite</a>`);
seiten["404"] = async () => textseite("Seite nicht gefunden", `<p>Diese Adresse gibt es auf unserer Website nicht, vielleicht stammt sie von der alten Vereinsseite. Über das Menü finden Sie alle Bereiche.</p>\n<a class="btn btn-rot" href="/">Zur Startseite</a>`);

// ---------- Menü und Ausgabe ----------
const menue = [
  ["index", "Start", `${A.kurzname} 1979 e. V. | Aramäischer Sport- und Kulturverein`, `${A.untertitel}. Fußball am Kamphof, Termine, Trainingszeiten und kostenloses Probetraining.`],
  ["termine", "Termine & Training", `Termine und Trainingszeiten | ${A.kurzname}`, `Nächste Spiele und Veranstaltungen sowie die Trainingszeiten aller Mannschaften von ${A.kurzname}.`],
  ["mannschaften", "Mannschaften", `Mannschaften | ${A.kurzname}`, `Alle Mannschaften von ${A.kurzname} mit Liga und Trainern.`],
  ["verein", "Verein", `Verein und Geschichte | ${A.kurzname}`, `${A.kurzname}: wer wir sind und unsere Geschichte seit 1979.`],
  ["vorstand", "Vorstand", `Vorstand | ${A.kurzname}`, `Der Vorstand von ${A.kurzname} und wer im Verein wofür zuständig ist.`],
  ["sponsoren", "Sponsoren", `Sponsoren und Sponsoring | ${A.kurzname}`, `Die Sponsoren von ${A.kurzname}, Werbemöglichkeiten, Spenden und Fanartikel.`],
  ["satzung", "Satzung & Beiträge", `Satzung und Beitragsordnung | ${A.kurzname}`, `Satzung und Beitragsordnung von ${A.kurzname} als PDF.`],
  ["kontakt", "Kontakt", `Kontakt | ${A.kurzname}`, `Kontakt zu ${A.kurzname}: E-Mail, WhatsApp, Telefon und Formular.`],
];
const extra = [["impressum", "Impressum"], ["datenschutz", "Datenschutz"], ["danke", "Danke"], ["404", "Seite nicht gefunden"]];
const url = (d) => (d === "index" ? "/" : `/${d}.html`);
const layout = readFileSync("src/layout.html", "utf8");
const navLinks = (aktiv) => menue.map(([d, n]) => `<a href="${url(d)}"${d === aktiv ? ' aria-current="page"' : ""}>${esc(n)}</a>`).join("")
;
const fussNav = [["Fußball", [["termine", "Termine & Training"], ["mannschaften", "Mannschaften"]]], ["Verein", [["verein", "Verein"], ["vorstand", "Vorstand"], ["satzung", "Satzung & Beiträge"]]], ["Mitmachen", [["sponsoren", "Sponsoren"], ["kontakt", "Kontakt"]]], ["Rechtliches", [["impressum", "Impressum"], ["datenschutz", "Datenschutz"]]]]
  .map(([h, l]) => `<div><h4>${h}</h4>${l.map(([d, n]) => `<a href="${url(d)}">${esc(n)}</a>`).join("")}</div>`).join("")
;
const jsonLd = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "SportsClub", name: A.vereinsname, alternateName: A.kurzname, url: "https://turabdin-gt.de/", logo: LS ? "https://turabdin-gt.de" + LS.src : undefined, foundingDate: "1979", sport: "Fußball", email: A.email, telephone: tel, address: { "@type": "PostalAddress", streetAddress: A.sitz_strasse, postalCode: String(A.sitz_ort).split(" ")[0], addressLocality: String(A.sitz_ort).split(" ").slice(1).join(" "), addressCountry: "DE" }, sameAs: [insta, A.facebook].filter(Boolean) })}</script>`;
const ogBild = await bild(S.titelbild);

for (const [d, , titel, beschreibung] of [...menue, ...extra.map(([d, t]) => [d, "", `${t} | ${A.kurzname}`, `${t}, ${A.kurzname}`])]) {
  const inhalt = await seiten[d]();
  const html = layout
    .replaceAll("{{TITLE}}", esc(titel)).replaceAll("{{DESC}}", esc(beschreibung)).replaceAll("{{PFAD}}", url(d))
    .replace("{{HEAD}}", d === "index" ? `${ogBild ? `<link rel="preload" href="${ogBild.src}" as="image">\n` : ""}${jsonLd}` : "")
    .replace("{{NAV}}", navLinks(d)).replace("{{MENU}}", navLinks(d)).replace("{{FUSSNAV}}", fussNav)
    .replaceAll("{{INSTA}}", insta).replaceAll("{{WA}}", wa).replaceAll("{{WA_ANZEIGE}}", esc(A.whatsapp)).replaceAll("{{ROUTE}}", route)
    .replaceAll("{{KURZNAME}}", esc(A.kurzname))
    .replaceAll("{{LOGO_SPORT}}", logoImg(LS, "", "")).replaceAll("{{LOGO_SPORT_FUSS}}", logoImg(LS, "Wappen der Fußballabteilung")).replaceAll("{{LOGO_KULTUR_FUSS}}", logoImg(LK, "Vereinslogo"))
    .replace("{{CONTENT}}", () => inhalt);
  writeFileSync(`dist/${d}.html`, html);
}
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...menue.map(([d]) => d), "impressum", "datenschutz"].map((d) => `<url><loc>https://turabdin-gt.de${url(d)}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`Fertig: ${menue.length + extra.length} Seiten, ${kommende.length} Termine, ${training.length} Trainingszeiten, ${(M.mannschaften || []).length} Mannschaften`);
