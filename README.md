# Portfolio – Jan Schober

Eine persönliche Portfolio-Website im technischen F1-Bauplan-Stil, entwickelt im Rahmen des Moduls **EWEB** an der **Berner Fachhochschule (BFH)**.

**Live:** [schoberjan.github.io/portfolio-page](https://schoberjan.github.io/portfolio-page/)

---

## Über die Seite

Die Website stellt Jan Schober als Junior Finance & Power BI Specialist, Wirtschaftsinformatik-Student und Rollhockeyspieler der Schweizer Nationalmannschaft vor. Die Formel 1 verbindet Spitzensport und Daten, deshalb hat die Seite einen technischen F1-Look: einen Bauplan im Hintergrund, ein klickbares Auto und echte Renndaten der laufenden Saison. Alles liegt auf einer Seite mit fester Navigation.

| Abschnitt | Inhalt |
|---|---|
| **Home** | Name, drei Fakten zu Beruf, Studium und Sport, Links zu LinkedIn, Lebenslauf und Kontakt |
| **Mein Setup** | Klickbares F1-Auto mit vier Bereichen (Beruf, Studium, Ausbildung, Sport) und Zeitstrahl der Turniere mit der Nationalmannschaft |
| **Interessen** | F1-Auswertung mit Live-Streifen, Rennkalender, Countdown, Streckenkarte, Punktediagramm und Teamduell |
| **Kontakt** | Kontaktformular als Dialog, erreichbar von überall auf der Seite |

---

## Features

- Responsive Design von 375 bis 1920 Pixel, mobile-first mit Breakpoints bei 768 und 1024 Pixel
- **Klickbares F1-Auto** – jeder Punkt fährt mit einer eigenen Kamerafahrt auf sein Bauteil und zeigt den passenden Text
- **Rollhockey-Zeitstrahl** – Turniere der Nationalmannschaft aus `data/rollhockey.json`, per JavaScript gerendert
- **Jolpica-F1-API** – Wertung, Rennkalender, Ergebnisse, Sprints und Qualifying werden kombiniert
- **Punktediagramm mit D3.js** – Punkte pro Rennen und Sprint für jeden Fahrer, dazu das Duell mit dem Teamkollegen
- **Caching und Pagination** – API-Antworten im `localStorage` mit Ablaufzeit, grosse Ergebnislisten seitenweise über `limit` und `offset`
- **Saisonwechsel** – Umschalten zwischen laufender und letzter Saison, ohne Anpassung am Code beim Jahreswechsel
- **Kontaktformular** mit eigener Validierung und verständlichen Fehlermeldungen
- Lade-, Leer- und Fehlerzustände für alle Daten, Tastaturbedienung und Rücksicht auf `prefers-reduced-motion`
- Vollständig statisch – läuft auf **GitHub Pages**

---

## Tech Stack

| Technologie | Verwendung |
|---|---|
| HTML / CSS / JavaScript | Gesamte Website (vanilla, ES-Module, kein Framework) |
| CSS Grid, Flexbox, Custom Properties | Layout und Design-System (Farben, Schriften, Abstände) |
| D3.js 7.9.0 (jsDelivr) | Punktediagramm der Fahrer |
| Jolpica-F1-API | Renndaten der Formel 1, ohne Schlüssel |
| f1-circuits (jsDelivr) | Streckenformen als GeoJSON |
| Google Fonts (Saira, JetBrains Mono) | Typografie |
| `node:test` | Unit-Tests der Logik |
| GitHub Pages | Hosting (statisch aus Root `/`) |

---

## Website anschauen – für Besucher

**Kein Setup, keine Installation, keine Accounts nötig.**

Die Website ist vollständig statisch und läuft direkt im Browser:

**[schoberjan.github.io/portfolio-page](https://schoberjan.github.io/portfolio-page/)**

Alle Features sind sofort verfügbar:

- Kurzprofil, LinkedIn und Lebenslauf als PDF → **Home**
- Beruf, Studium, Ausbildung und Rollhockey → Punkte am Auto bei **Mein Setup**
- Live-Streifen, Rennkalender, Diagramm und Teamduell → **Interessen**
- Nachricht schreiben → Button **Kontaktiere mich**

> Die F1-Daten kommen live von der API und werden im Browser zwischengespeichert. Kein Login nötig.

---

## Projektstruktur

```
portfolio-page/
├── data/
│   └── rollhockey.json            # Turniere mit der Nationalmannschaft
├── docs/
│   └── cv-jan-schober.pdf         # Öffentliche Fassung des Lebenslaufs
├── images/
│   ├── blueprint.svg              # Bauplan im Hintergrund
│   └── favicon.svg                # Favicon
├── js/
│   ├── main.js                    # Einstieg, startet alle Module
│   ├── f1-api.js                  # Abfragen an die F1-API mit Cache und Pagination
│   ├── f1-season.js               # Wechsel zwischen laufender und letzter Saison
│   ├── f1-countdown.js            # Rennkalender, Countdown und Podium
│   ├── circuit-map.js             # Streckenform des gewählten Rennens
│   ├── f1-chart.js                # Punktediagramm mit D3.js und Teamduell
│   ├── f1-telemetry.js            # Live-Streifen im F1-Abschnitt
│   ├── car-explorer.js            # Klickbares Auto bei «Mein Setup»
│   ├── rollhockey.js              # Zeitstrahl aus data/rollhockey.json
│   ├── contact.js                 # Kontaktformular im Dialog
│   ├── contact-validation.js      # Prüfregeln fürs Kontaktformular
│   ├── reveal.js                  # Startet Animationen beim Hineinscrollen
│   ├── header.js                  # Kopfzeile
│   ├── navigation.js              # Menü auf dem Handy
│   ├── scroll-spy.js              # Markiert den aktiven Abschnitt
│   ├── footer.js                  # Aktuelle Jahreszahl
│   └── *.test.js                  # Unit-Tests zu den Modulen
├── index.html                     # Inhalt der Seite
├── styles.css                     # Gesamtes Styling (Design-System, Layout, Responsive)
└── README.md
```

---

## F1-Daten – Wie es funktioniert

Die Daten kommen von der [Jolpica-F1-API](https://api.jolpi.ca/ergast/f1), die Streckenformen aus [f1-circuits](https://github.com/bacinger/f1-circuits).

### Daten kombinieren

Für das Punktediagramm holt die Seite fünf Endpunkte und setzt sie zusammen:

- Fahrerwertung (`/{saison}/driverStandings.json`)
- Rennkalender (`/{saison}.json`)
- Rennergebnisse (`/{saison}/results.json`)
- Sprints (`/{saison}/sprint.json`)
- Qualifying (`/{saison}/qualifying.json`)

Die Ergebnisse einer ganzen Saison passen nicht in eine Antwort, deshalb lädt die Seite sie seitenweise über `limit` und `offset`.

### Caching

Damit nicht jeder Besuch die API neu abfragt, speichert die Seite die Antworten im `localStorage`: die laufende Saison für eine Stunde, eine abgeschlossene für eine Woche. Ist die API einmal nicht erreichbar, zeigt die Seite die zuletzt gespeicherten Daten.

### Anfragen dosieren

Die API erlaubt nur wenige Anfragen pro Sekunde und sperrt danach etwa zehn Sekunden. Deshalb schickt die Seite höchstens vier Anfragen in 1,2 Sekunden ab. Zuerst lädt, was oben auf der Seite steht, die Daten fürs Diagramm kommen danach im Hintergrund. Wer normal scrollt, findet es fertig vor. Wird trotzdem eine Anfrage abgelehnt, wartet die Seite zwölf Sekunden und versucht es noch zweimal.

### Saisonwechsel

Die API nennt die laufende Saison einfach `current`. Wann das auf 2027 umspringt, verrät sie nicht, und ab dann gäbe es auf der Seite plötzlich keine Ergebnisse mehr. Darum kann man neben «Formel 1» zwischen der laufenden und der letzten Saison wechseln. Das Jahr der letzten Saison rechnet die Seite aus `current` aus, der Wechsel auf 2027 klappt also ohne Anpassung am Code. Die alte Saison wird erst geladen, wenn man sie anklickt.

Bis alle Daten fürs Diagramm da sind, kann es ein paar Sekunden dauern. Solange zeigen fünf Startlichter, wie weit es ist: Für jeden angekommenen Datensatz geht ein Licht an.

Nach dem Saisonfinale zählt der Live-Streifen zum ersten Rennen der nächsten Saison, sobald die API den neuen Kalender kennt, und aus «WM-Führung» wird «Weltmeister 2026». Bis der Kalender da ist, steht dort «Kalender 2027 folgt». Solange die API noch nicht geantwortet hat, zeigen die Felder ein Skelett in Zeilenhöhe, damit beim Füllen nichts springt. Eine leere Antwort für eine kommende Saison speichert die Seite nur eine Stunde, damit der neue Kalender schnell auftaucht.

---

## Kontaktformular

Über «Kontaktiere mich» oder das Brief-Symbol neben LinkedIn öffnet sich das Formular als Dialog. Die Eingaben prüft die Seite selbst: Name, eine gültige E-Mail-Adresse und eine Nachricht mit höchstens 1000 Zeichen; das Anliegen ist freiwillig. Fehler erscheinen direkt beim Feld, sobald man darin getippt und es verlassen oder das Formular abgeschickt hat; blosses Durchklicken löst noch keine Fehler aus.

Die Seite ist statisch und hat keinen Server, deshalb geht **keine E-Mail raus**. Das Formular zeigt nach dem Absenden kurz «Wird gesendet …» und dann eine Bestätigung. Für einen echten Versand könnte man später einen Dienst wie Web3Forms anbinden.

---

## Lebenslauf

`docs/cv-jan-schober.pdf` ist eine öffentliche Fassung meines Lebenslaufs, verlinkt über das Dokument-Symbol im Startbereich. Weil das Repository und die Seite für alle sichtbar sind, habe ich persönliche Daten herausgenommen: Adresse, Geburtsdatum, Telefonnummer, E-Mail-Adresse und die Kontaktdaten meiner Referenz. Die Referenz gibt es auf Anfrage.

---

## Warum ohne Login oder API-Schlüssel

Die F1-API ist öffentlich und braucht keinen Schlüssel, und die Seite speichert nichts über ihre Besucher. Ein Schlüssel im Code wäre im öffentlichen Repository sowieso für alle lesbar. Deshalb habe ich bewusst auf Authentifizierung verzichtet.

---

## Lokal ausprobieren

Wegen der ES-Module braucht die Seite einen lokalen Webserver, zum Beispiel:

```bash
npx serve .
```

Die Tests laufen mit:

```bash
node --test "js/*.test.js"
```

---

## Deployment (GitHub Pages)

Die Website wird automatisch aus dem Root-Verzeichnis auf dem `main`-Branch deployed.

**Einstellungen:** Repository → Settings → Pages → Branch: `main` / Folder: `/root`

Jeder Push auf `main` löst automatisch einen neuen Deploy aus.

---

## Häufige Probleme

### F1-Daten laden langsam oder gar nicht

Die Jolpica-API sperrt kurz, wenn zu viele Anfragen kommen, etwa wenn die Seite in mehreren Tabs gleichzeitig frisch lädt. Die Seite wartet dann und versucht es erneut, bereits gespeicherte Daten erscheinen sofort. Nach ein paar Sekunden neu laden hilft fast immer.

### Seite bleibt lokal leer

Wird `index.html` direkt per Doppelklick geöffnet, blockiert der Browser die ES-Module. Die Seite muss über einen lokalen Webserver laufen (siehe **Lokal ausprobieren**).

### Bilder oder PDFs fehlen auf GitHub Pages

GitHub Pages läuft auf Linux → Dateinamen sind **case-sensitive**. Alle Dateinamen müssen exakt übereinstimmen (Gross-/Kleinschreibung beachten), und alle Pfade sind relativ (`./styles.css`), weil die Seite unter `/portfolio-page/` liegt.

---

## Autor

**Jan Schober**  
Student BSc Wirtschaftsinformatik – Berner Fachhochschule (BFH)  
Junior Finance & Power BI Specialist – Fabromont AG  
Rollhockey – SC Thunerstern & Schweizer Nationalmannschaft

[LinkedIn](https://www.linkedin.com/in/jan-schober2002/)

---

## Modul

**EWEB** – Web Engineering  
Berner Fachhochschule, Herbstsemester 2026
