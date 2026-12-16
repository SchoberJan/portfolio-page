# Portfolio Jan Schober

Meine persönliche Portfolio-Seite für das Modul EWEB an der BFH, gebaut mit reinem HTML, CSS und JavaScript, ohne Framework. Sie läuft auf GitHub Pages:
https://schoberjan.github.io/portfolio-page/

Ich spiele Rollhockey in der Schweizer Nationalmannschaft und arbeite beruflich mit Daten und Power BI. Die Formel 1 verbindet beides, deshalb hat die Seite einen technischen F1-Look: einen Bauplan im Hintergrund, ein klickbares Auto bei «Über mich» und echte Renndaten der laufenden Saison.

## Aufbau

`index.html` enthält den Inhalt, `styles.css` das Design mit Farben, Schriften und Abständen als Custom Properties. Das JavaScript ist in Module unter `js/` aufgeteilt, `main.js` startet sie alle.

| Datei | Wofür |
| --- | --- |
| `js/f1-api.js` | Abfragen an die F1-API, mit Cache und Pagination |
| `js/f1-season.js` | Wechsel zwischen laufender und letzter Saison |
| `js/f1-countdown.js` | Rennkalender, Countdown und Podium |
| `js/circuit-map.js` | Streckenform des gewählten Rennens |
| `js/f1-chart.js` | Punktediagramm mit D3.js und Teamduell |
| `js/f1-telemetry.js` | Live-Daten im Startbereich |
| `js/car-explorer.js` | Das klickbare Auto bei «Über mich» |
| `js/rollhockey.js` | Zeitstrahl der Nationalmannschaft aus `data/rollhockey.json` |
| `js/contact.js` | Kontaktformular im Dialog |
| `js/contact-validation.js` | Prüfregeln fürs Kontaktformular |
| `js/reveal.js` | Startet Animationen, sobald ein Element ins Bild scrollt |
| `js/header.js`, `js/navigation.js`, `js/scroll-spy.js`, `js/footer.js` | Kopfzeile, Menü, aktiver Abschnitt, Jahreszahl |

## Die F1-Daten

Die Daten kommen von der [Jolpica-F1-API](https://api.jolpi.ca/ergast/f1), die Streckenformen aus [f1-circuits](https://github.com/bacinger/f1-circuits). Für das Punktediagramm hole ich Wertung, Rennkalender, Rennergebnisse, Sprints und Qualifying und setze sie zusammen. Die Ergebnisse einer ganzen Saison passen nicht in eine Antwort, deshalb lade ich sie seitenweise über `limit` und `offset`.

Damit nicht jeder Besuch die API neu abfragt, speichere ich die Antworten im `localStorage`: die laufende Saison für eine Stunde, eine abgeschlossene für eine Woche. Ist die API einmal nicht erreichbar, zeigt die Seite die zuletzt gespeicherten Daten.

Die API erlaubt nur wenige Anfragen pro Sekunde und sperrt danach etwa zehn Sekunden. Deshalb schickt die Seite höchstens vier Anfragen in 1,2 Sekunden ab. Zuerst lädt, was oben auf der Seite steht, die Daten fürs Diagramm kommen danach im Hintergrund. Wer normal scrollt, findet es fertig vor. Wird trotzdem eine Anfrage abgelehnt, wartet die Seite zwölf Sekunden und versucht es noch zweimal.

## Saisonwechsel

Die API nennt die laufende Saison einfach `current`. Wann das auf 2027 umspringt, verrät sie nicht, und ab dann gäbe es auf der Seite plötzlich keine Ergebnisse mehr. 2026 wäre einfach weg.

Darum kann man neben «Formel 1» zwischen der laufenden und der letzten Saison wechseln. Das Jahr der letzten Saison rechne ich aus `current` aus, der Wechsel auf 2027 klappt also ohne Anpassung am Code. Die alte Saison wird erst geladen, wenn man sie anklickt.

Bis alle Daten fürs Diagramm da sind, kann es ein paar Sekunden dauern. Solange zeigen fünf Startlichter, wie weit es ist: Für jeden angekommenen Datensatz geht ein Licht an.

Nach dem Saisonfinale am 6. Dezember zählt der Live-Streifen zum ersten Rennen der nächsten Saison, sobald die API den neuen Kalender kennt. Bis dahin steht dort «Kalender 2027 folgt». Eine leere Antwort für eine kommende Saison speichere ich nur eine Stunde, damit der neue Kalender schnell auftaucht.

## Kontaktformular

Über «Kontaktiere mich» oder das Brief-Symbol neben LinkedIn öffnet sich das Formular als Dialog. Die Eingaben prüfe ich selbst: Name, eine gültige E-Mail-Adresse und eine Nachricht mit höchstens 1000 Zeichen; das Anliegen ist freiwillig. Fehler erscheinen direkt beim Feld, sobald man darin getippt und es verlassen oder das Formular abgeschickt hat; blosses Durchklicken löst noch keine Fehler aus.

Die Seite ist statisch und hat keinen Server, deshalb geht keine E-Mail raus. Das Formular zeigt nach dem Absenden kurz «Wird gesendet …» und dann eine Bestätigung. Für einen echten Versand könnte man später einen Dienst wie Web3Forms anbinden.

## Lebenslauf

`docs/cv-jan-schober.pdf` ist eine öffentliche Fassung meines Lebenslaufs. Weil das Repository und die Seite für alle sichtbar sind, habe ich persönliche Daten herausgenommen: Adresse, Geburtsdatum, Telefonnummer, E-Mail-Adresse und die Kontaktdaten meiner Referenz. Die Referenz gibt es auf Anfrage.

## Warum ohne Login oder API-Schlüssel

Die F1-API ist öffentlich und braucht keinen Schlüssel, und die Seite speichert nichts über ihre Besucher. Ein Schlüssel im Code wäre im öffentlichen Repository sowieso für alle lesbar. Deshalb habe ich bewusst auf Authentifizierung verzichtet.

## Lokal ausprobieren

Wegen der ES-Module braucht die Seite einen lokalen Webserver, zum Beispiel:

```bash
npx serve .
```

Die Tests laufen mit:

```bash
node --test "js/*.test.js"
```
