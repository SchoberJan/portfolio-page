// Ausführen mit: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTimeline } from "./rollhockey.js";

const tournaments = JSON.parse(readFileSync(new URL("../data/rollhockey.json", import.meta.url), "utf8"));

test("jedes Turnier hat Jahr, Turnier, Ort, Land und Team", () => {
  for (const tournament of tournaments) {
    assert.equal(typeof tournament.year, "number");
    for (const key of ["event", "place", "country", "team"]) assert.ok(tournament[key], key);
  }
});

test("Zeitstrahl: ein Abschnitt pro Jahr, neustes zuerst, Jahre ohne Turnier als eine Lücke", () => {
  const timeline = buildTimeline([
    { year: 2018, team: "U17" },
    { year: 2022, team: "Elite" },
    { year: 2022, team: "U23" },
    { year: 2023, team: "Elite" },
  ]);
  assert.deepEqual(
    timeline.map(({ from, to, gap }) => [from, to, gap]),
    [
      [2023, 2023, false],
      [2022, 2022, false],
      [2019, 2021, true],
      [2018, 2018, false],
    ],
  );
  assert.equal(timeline[1].elite.length, 1);
  assert.equal(timeline[1].youth.length, 1);
});

test("im selben Jahr steht das spätere Turnier vorne", () => {
  const [year] = buildTimeline([
    { year: 2026, event: "Coupe des Nations", team: "Elite" },
    { year: 2026, event: "WM", team: "Elite" },
  ]);
  assert.deepEqual(year.elite.map(({ event }) => event), ["WM", "Coupe des Nations"]);
});

test("kein Turnier geht im Zeitstrahl verloren", () => {
  const count = buildTimeline(tournaments).reduce((sum, { elite, youth }) => sum + elite.length + youth.length, 0);
  assert.equal(count, tournaments.length);
});
