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

/** Nächstes Rennen mit Countdown; nach dem Finale das erste Rennen der nächsten Saison, sobald die API es kennt. */
export async function showNextRace(raceField, countdownField) {
  let races;
  try {
    races = await getSeasonRaces();
  } catch {
    raceField.textContent = NO_DATA;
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
    raceField.textContent = "Saison beendet";
    if (season) countdownField.textContent = `Kalender ${season + 1} folgt`;
    return;
  }
  raceField.textContent =
    Number(next.season) > season ? `${next.raceName}, Saisonstart ${next.season}` : next.raceName;

  let timer;
  const update = () => {
    // Nach dem Rennen von selbst weiter zum nächsten, auch wenn der Tab offen bleibt
    if (isFinished(next)) {
      clearInterval(timer);
      showNextRace(raceField, countdownField);
      return;
    }
    const remaining = toDate(next) - Date.now();
    countdownField.textContent = remaining > 0 ? formatRemaining(remaining) : "Rennen läuft";
  };
  update();
  timer = setInterval(update, UPDATE_INTERVAL_MS);
}

async function showLeader(leaderField) {
  let standings;
  try {
    standings = await getDriverStandings();
  } catch {
    leaderField.textContent = NO_DATA;
    return;
  }

  const [leader] = standings;
  leaderField.textContent = leader
    ? `${leader.Driver.familyName}, ${leader.points} Punkte`
    : "Noch keine Wertung";
}

/**
 * Füllt den Live-Streifen der Landing mit Daten aus der F1-API.
 * Beide Anfragen sind unabhängig: fällt eine aus, bleibt die andere sichtbar.
 * Das Promise erfüllt sich, sobald beide Felder gefüllt sind.
 */
export function initF1Telemetry() {
  const root = document.querySelector("[data-f1-telemetry]");
  if (!root) return;

  const field = (name) => root.querySelector(`[data-${name}]`);
  return Promise.all([showNextRace(field("race"), field("countdown")), showLeader(field("leader"))]);
}
