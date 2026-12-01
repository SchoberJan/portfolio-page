import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRemaining, showNextRace } from "./f1-telemetry.js";

const MINUTE = 60 * 1000;

test("Restzeit wird in Tage, Stunden und Minuten aufgeteilt", () => {
  assert.equal(formatRemaining((3 * 1440 + 4 * 60 + 12) * MINUTE), "03 Tage 04 Std 12 Min");
});

test("Angefangene Minuten werden abgerundet", () => {
  assert.equal(formatRemaining(MINUTE + 59 * 1000), "00 Tage 00 Std 01 Min");
});

test("Vergangene Zeitpunkte ergeben keine negative Restzeit", () => {
  assert.equal(formatRemaining(-5 * MINUTE), "00 Tage 00 Std 00 Min");
});

const answer = (Races) => ({ ok: true, json: async () => ({ MRData: { total: String(Races.length), RaceTable: { Races } } }) });
const race = (season, raceName, date) => ({ season, round: "1", raceName, date, time: "04:00:00Z" });

test("nach dem Finale zählt der Streifen zum Saisonstart der nächsten Saison", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: new Date("2026-12-20T12:00:00Z") });
  t.mock.method(globalThis, "fetch", async (url) =>
    answer(
      url.includes("/current.json")
        ? [race("2026", "Abu Dhabi Grand Prix", "2026-12-06")]
        : [race("2027", "Bahrain Grand Prix", "2027-03-14")],
    ),
  );
  const raceField = { textContent: "" };
  const countdownField = { textContent: "" };

  await showNextRace(raceField, countdownField);
  assert.equal(raceField.textContent, "Bahrain Grand Prix, Saisonstart 2027");
  assert.match(countdownField.textContent, /^83 Tage/);
});

test("ohne Kalender der nächsten Saison sagt der Streifen, dass er folgt", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: new Date("2026-12-21T12:00:00Z") });
  t.mock.method(globalThis, "fetch", async (url) =>
    answer(url.includes("/current.json") ? [race("2026", "Abu Dhabi Grand Prix", "2026-12-06")] : []),
  );
  const raceField = { textContent: "" };
  const countdownField = { textContent: "" };

  await showNextRace(raceField, countdownField);
  assert.equal(raceField.textContent, "Saison beendet");
  assert.equal(countdownField.textContent, "Kalender 2027 folgt");
});
