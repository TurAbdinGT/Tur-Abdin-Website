# Design (neu, Dezember 2026): schwarz-gelbes Sportdesign

Grundidee: Kräftiger Fußballverein-Auftritt in Schwarz mit Gelb als Akzent und Rot für die Senioren-Kacheln. Großes Mannschaftsfoto oben, eckige Kacheln, Überschriften in Versalien.
Signatur: Titelbild blendet ein, Text darüber steigt einmal kurz auf (nur Startseite).

Farben: Schwarz #0B0B0B (Kopf, Kacheln, Fuß), Dunkelgrau #161616 (Menüleiste), #242424 (Kacheln dunkel), Gelb #F6E04B (Hauptknöpfe, Markierung, aktiver Menüpunkt), Rot #C8281F (Senioren, Kategorien), Hintergrund #F2F2F0, Weiß #FFFFFF (Karten), Text #0B0B0B, Text 2 #5C5C57.
Schriften: Archivo (variabel, fonts/archivo.woff2) 800–900, font-stretch 104–115 %, Versalien für Überschriften, Knöpfe und kleine Zeilen. Barlow 400/500/600 für Fließtext. H1 Start clamp(2rem, 9.4vw, 4.8rem), H1 Unterseiten clamp(2.1rem, 8.5vw, 4.4rem), H2 clamp(1.5rem, 5.6vw, 2.3rem), Text 1.0625rem.
Ecken: keine Rundungen (eckig). Seitenrand 20 px Handy, 32 px ab 720 px, max. Breite 1180 px.
Kopf: schwarze Zeile (Logo, Name, WhatsApp, Instagram, Menü) bleibt oben stehen; darunter Menüleiste mit allen 8 Punkten (auf dem Handy wischbar, dazu Menü-Knopf; ab 1000 px alle sichtbar).
Fuß: Logos, WhatsApp-Knopf mit Nummer, Instagram-Knopf, 4 Spalten Links, Impressum, Datenschutz.
Leiste unten (Handy bis 999 px): Route, WhatsApp, Instagram, Probetraining (gelb).
Bewegung: Easing cubic-bezier(0.23,1,0.32,1), Knöpfe scale(.97) beim Drücken, Hover nur mit Maus, Reduced Motion schaltet Bewegung ab.

Startseite (Aufbau fest, Inhalte über Pages CMS): Titelbild mit Text auf dem Bild, gelbe Marke (Text auf dem Titelbild), Überschrift, kleine Zeile und Kurztext; 3 Kacheln (Bild, Zeile, Text, Ziel wählbar); Nächste Termine und Heute Training; alle Mannschaften als Kacheln (Link direkt zur Mannschaft); Verein erleben (Probetraining, Mitglied werden, Sponsor werden, Spenden, Fanartikel, Satzung & Beiträge); Über uns mit Logos; Partner.

---
Älterer Stand (Variante B, hell), nur noch zur Info:

# Tur Abdin Gütersloh: Design

**Aufbau:** Startseite als Übersicht (Hero, Nächste Termine, Heute Training, 6 Kacheln, Über uns) und Unterseiten Termine & Training, Mannschaften, Verein, Vorstand, Sponsoren (Partner, Sponsor werden mit eigenem Formular, Spenden, Fanartikel), Kontakt. Jede Unterseite: schwarzer Seitenkopf mit Pfad, darunter Leiste mit Sprungmarken.
**Grundidee:** Helles, klares Design (Variante B, von Robert gewählt): Hellgrau und Weiß, große Grotesk-Schrift, runde Ecken, Rot nur als Akzent. Keine Streifen.
**Signatur-Effekt:** Startseite: Überschrift und Titelbild blenden beim Laden weich ein (700 ms bzw. 1 s, transform/opacity).

## Farben
| Name | Hex | Wofür |
|---|---|---|
| Hintergrund | #F4F3EF | Seite |
| Weiß | #FFFFFF | Karten, Formulare |
| Text | #141210 | Text, dunkle Flächen (Fußzeile, Datum, Probetraining-Kasten) |
| Text 2 | #6B665F | Nebentext |
| Linie | #E6E3DC | Kartenrahmen |
| Rot | #B3261E | Hauptknöpfe, Links, Jahreszahlen, „heute“ |
| Rot dunkel | #8E1D17 | Hover |

## Schriften
- Schibsted Grotesk 700/800 (Überschriften, normale Schreibweise, Laufweite -0,03 bis -0,045em). Start-H1 clamp(2.8rem,11.5vw,5.8rem), Seiten-H1 clamp(2.5rem,9vw,4.4rem), H2 clamp(1.75rem,4.5vw,2.4rem)
- Barlow 400/500/600, Text 1.0625rem / 1.6

## Abstände und Formen
- Seitenrand 20 px (ab 720 px: 32 px), max. Breite 1140 px
- Rundungen: Knöpfe 14 px, Karten 22 px, Titelbild 28 px, Mannschaftsfotos 18 px
- Karten weiß mit 1 px Rahmen #E6E3DC, keine Schatten (außer Menü-Panel)

## Bewegung
- Easing: ease-out cubic-bezier(0.23,1,0.32,1), ease-in-out cubic-bezier(0.77,0,0.175,1)
- Startseite: Intro-Texte 700 ms gestaffelt 60 ms, Titelbild 1 s; Buttons :active scale(.97) 160 ms; Menü 200 ms; Leiste unten 300 ms
- Sonst nichts animiert. Reduced Motion: Streifen und Einblendung aus

## Feste Bausteine
- Kopfzeile hell, durchscheinend, sticky; Linie erst beim Scrollen; Menüleiste ab 1180 px, darunter Menü-Knopf (details)
- Leiste unten (Handy, immer sichtbar): Route Kamphof, Instagram, Probetraining (gelb)
- Kontakt: info@turabdin-gt.de, Telefon, Instagram, Facebook, Formular (Netlify Forms)

## Inhaltsregeln
- Sie-Form, Texte der alten Seite nur in Rechtschreibung korrigiert
- Keine Werbung für Sportwetten oder Shisha (Sponsorenliste ohne diese Firmen)
- Vorstandsfotos erst, wenn eindeutig zugeordnet
- Kein Kultur-, Frauen- oder Jugendgruppen-Bereich (Wunsch des Vereins)
- Mannschaftsfotos nur aktuelle Saison (2026/27); Teams ohne aktuelles Foto als Liste
- Fotos mit Jahr der Aufnahme beschriften
- Mitgliedsantrag nicht veröffentlichen, nur auf Anfrage (Formular mit ?anliegen=Mitgliedschaft)
- 7 Jugendmannschaften (A bis G), 10 Mannschaften gesamt
- Steuernummer nicht auf die Seite
- Menüpunkt „Satzung & Beiträge“ (eigene Seite mit beiden PDFs; ohne Upload ausgegraute Platzhalter „folgt“, nach Upload in Pages CMS automatisch klickbar), zusätzlich Knöpfe auf Verein, Kontakt und im Footer; Menüleiste ab 1180 px, darunter Menü-Knopf
- WhatsApp und Instagram: Knöpfe im Footer jeder Seite, auf der Kontaktseite und als Symbole in der Leiste unten (Route, WhatsApp, Instagram, Probetraining)

## Selbst-Bearbeitung
- Alles Inhaltliche ist über Pages CMS bearbeitbar: Termine, Trainingszeiten, Mannschaften (Name, Bereich, Liga, Trainer, Foto, Text), Startseite (Titelbild, Über uns, Kachelbilder), Verein (Texte, Zeitleiste, Fotos, Satzung und Beitragsordnung als PDF), Vorstand, Sponsoren (Hauptpartner, Liste, Werbemittel, Spenden, Bankdaten, Fanartikel), Vereinsdaten und Kontakt (inkl. Impressumsangaben)
- Logos (Sport und Verein) unter „Vereinsdaten, Logos und Kontakt“ austauschbar; Favicon und Handy-Symbol werden aus dem Sport-Logo erzeugt
- Nicht bearbeitbar: Aufbau, Menü, Design, Datenschutztext
- Inhalte: content/*.json, Uploads: src/public/uploads (Pages CMS media)
- build.mjs baut alle Seiten aus src/layout.html + Inhalten; hochgeladene Fotos werden automatisch auf max. 1400 px WebP verkleinert (sharp, package.json), Originale werden nicht mitveröffentlicht
- Impressum wird aus den Vereinsdaten erzeugt (Pflichtfelder in .pages.yml required)
