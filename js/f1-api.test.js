import assert from "node:assert/strict";
import { test } from "node:test";
import { getCurrentYear, getSeasonRaces, getSeasonResults } from "./f1-api.js";

const answer = (MRData) => ({ ok: true, json: async () => ({ MRData }) });
const flush = () => new Promise((resolve) => setImmediate(resolve));

test("nach einer Ablehnung wird pausiert und erneut versucht", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls += 1;
    if (calls === 1) throw new TypeError("Failed to fetch");
    return answer({ RaceTable: { season: "2027", Races: [] } });
  });

  const year = getCurrentYear();
  await flush();
  assert.equal(calls, 1);
  t.mock.timers.tick(11 * 1000);
  await flush();
  assert.equal(calls, 1, "während der Pause geht keine Anfrage raus");
  t.mock.timers.tick(1000);

  assert.equal(await year, 2027);
  assert.equal(calls, 2);
});

test("eine Saison wird über ihr Jahr abgefragt", async (t) => {
  const races = [{ round: "1" }];
  const fetched = t.mock.method(globalThis, "fetch", async () =>
    answer({ RaceTable: { Races: races } }),
  );

  assert.deepEqual(await getSeasonRaces("2025"), races);
  assert.match(fetched.mock.calls[0].arguments[0], /\/f1\/2025\.json\?limit=100$/);
});

test("ein Rennen über zwei Seiten wird wieder zusammengesetzt", async (t) => {
  // Mit 22 Fahrern endet Seite 1 mitten in Runde 5: ihre Ergebnisse stehen auf beiden Seiten
  const result = (position) => ({ position: String(position) });
  const pages = {
    0: { total: "103", RaceTable: { Races: [{ round: "4", Results: [result(1)] }, { round: "5", Results: [result(1), result(2)] }] } },
    100: { total: "103", RaceTable: { Races: [{ round: "5", Results: [result(3)] }] } },
  };
  t.mock.method(globalThis, "fetch", async (url) => answer(pages[new URL(url).searchParams.get("offset")]));

  const races = await getSeasonResults("2026");
  assert.deepEqual(
    races.map((race) => [race.round, race.Results.map(({ position }) => position)]),
    [
      ["4", ["1"]],
      ["5", ["1", "2", "3"]],
    ],
  );
});
