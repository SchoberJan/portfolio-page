import { getDriverStandings, getSeasonRaces } from "./f1-api.js";
import { isFinished, pad, toDate } from "./f1-countdown.js";

const UPDATE_INTERVAL_MS = 60 * 1000;
const NO_DATA = "Gerade keine Daten";

/** Restzeit in Tagen, Stunden und Minuten wie im Rennkalender, z. B. „03 Tage 04 Std 12 Min“. */
export function formatRemaining(milliseconds) {
  const minutes = Math.floor(Math.max(0, milliseconds) / 60000);
  const days = Math.floor(minutes / 1440);
  return `${pad(days)} Tage ${pad(Math.floor(minutes / 60) % 24)} Std ${pad(minutes % 60)} Min`;
}

/**
 * Nächstes Rennen mit Countdown; nach dem Finale das erste Rennen der nächsten Saison, sobald die API es kennt.
 * Die Beschriftungen folgen dem Stand: „Rennstart in“ während der Saison, „Saisonstart in“ danach.
 */
export async function showNextRace(fields) {
  let races;
  try {
    races = await getSeasonRaces();
  } catch {
    fields.race.textContent = NO_DATA;
    fields.countdown.textContent = "–";
    return;
  }

  let next = races.find((race) => !isFinished(race));
  const season = Number(races[0]?.season);
  if (!next && season) {
    try {
      [next] = await getSeasonRaces(String(season + 1));
    } catch {
      // Ohne Antwort zur nächsten Saison bleibt es beim Saisonende
    }
  }
  if (!next) {
    fields.raceLabel.textContent = season ? `Saison ${season}` : "Saison";
    fields.race.textContent = "Beendet";
    fields.countdownLabel.textContent = "Saisonstart";
    fields.countdown.textContent = season ? `Kalender ${season + 1} folgt` : "Kalender folgt";
    return;
  }
  const opener = Number(next.season) > season;
  fields.raceLabel.textContent = opener ? `Saisonstart ${next.season}` : "Nächstes Rennen";
  fields.countdownLabel.textContent = opener ? "Saisonstart in" : "Rennstart in";
  fields.race.textContent = next.raceName;

  let timer;
  const update = () => {
    // Nach dem Rennen von selbst weiter zum nächsten, auch wenn der Tab offen bleibt
    if (isFinished(next)) {
      clearInterval(timer);
      showNextRace(fields);
      return;
    }
    const remaining = toDate(next) - Date.now();
    fields.countdown.textContent = remaining > 0 ? formatRemaining(remaining) : "Rennen läuft";
  };
  update();
  timer = setInterval(update, UPDATE_INTERVAL_MS);
}

/** WM-Führender; ist das letzte Rennen der Saison gefahren, heisst er Weltmeister. */
export async function showLeader(fields) {
  let standings;
  let races;
  try {
    [standings, races] = await Promise.all([getDriverStandings(), getSeasonRaces()]);
  } catch {
    fields.leader.textContent = NO_DATA;
    return;
  }

  const [leader] = standings;
  if (leader && races.length && races.every(isFinished)) {
    fields.leaderLabel.textContent = `Weltmeister ${races[0].season}`;
  }
  fields.leader.textContent = leader
    ? `${leader.Driver.familyName}, ${leader.points} Punkte`
    : "Noch keine Wertung";
}

/**
 * Füllt den Live-Streifen im F1-Abschnitt mit Daten aus der F1-API.
 * Beide Anfragen sind unabhängig: fällt eine aus, bleibt die andere sichtbar.
 * Das Promise erfüllt sich, sobald beide Felder gefüllt sind.
 */
export function initF1Telemetry() {
  const root = document.querySelector("[data-f1-telemetry]");
  if (!root) return;

  const fields = {};
  for (const element of root.querySelectorAll("[data-field]")) fields[element.dataset.field] = element;
  return Promise.all([showNextRace(fields), showLeader(fields)]).finally(() => {
    root.removeAttribute("aria-busy");
  });
}
