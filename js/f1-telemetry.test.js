import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRemaining, showLeader, showNextRace } from "./f1-telemetry.js";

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
const emptyFields = () =>
  Object.fromEntries(
    ["race", "raceLabel", "countdown", "countdownLabel", "leader", "leaderLabel"].map((name) => [name, { textContent: "" }]),
  );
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
  const fields = emptyFields();

  await showNextRace(fields);
  assert.equal(fields.raceLabel.textContent, "Saisonstart 2027");
  assert.equal(fields.race.textContent, "Bahrain Grand Prix");
  assert.equal(fields.countdownLabel.textContent, "Saisonstart in");
  assert.match(fields.countdown.textContent, /^83 Tage/);
});

test("ohne Kalender der nächsten Saison sagt der Streifen, dass er folgt", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: new Date("2026-12-21T12:00:00Z") });
  t.mock.method(globalThis, "fetch", async (url) =>
    answer(url.includes("/current.json") ? [race("2026", "Abu Dhabi Grand Prix", "2026-12-06")] : []),
  );
  const fields = emptyFields();

  await showNextRace(fields);
  assert.equal(fields.raceLabel.textContent, "Saison 2026");
  assert.equal(fields.race.textContent, "Beendet");
  assert.equal(fields.countdown.textContent, "Kalender 2027 folgt");
});

const standings = (familyName, points) => ({
  ok: true,
  json: async () => ({
    MRData: { StandingsTable: { StandingsLists: [{ DriverStandings: [{ points, Driver: { familyName } }] }] } },
  }),
});

test("nach dem letzten Rennen heisst der Führende Weltmeister", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-22T12:00:00Z") });
  t.mock.method(globalThis, "fetch", async (url) =>
    url.includes("driverStandings") ? standings("Antonelli", "442") : answer([race("2026", "Abu Dhabi Grand Prix", "2026-12-06")]),
  );
  const fields = emptyFields();

  await showLeader(fields);
  assert.equal(fields.leaderLabel.textContent, "Weltmeister 2026");
  assert.equal(fields.leader.textContent, "Antonelli, 442 Punkte");
});
