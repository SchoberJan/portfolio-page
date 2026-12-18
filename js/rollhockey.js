const DATA_URL = "./data/rollhockey.json";
const HOME_COUNTRY = "Schweiz";

/**
 * Zeitstrahl aus den Turnieren: ein Abschnitt pro Jahr, getrennt nach Elite und Nachwuchs.
 * Aufeinanderfolgende Jahre ohne Turnier fasst er zu einer Lücke zusammen.
 */
export function buildTimeline(tournaments) {
  const years = tournaments.map((tournament) => tournament.year);
  const timeline = [];
  for (let year = Math.min(...years); year <= Math.max(...years); year++) {
    const ofYear = tournaments.filter((tournament) => tournament.year === year);
    const previous = timeline.at(-1);
    if (!ofYear.length && previous?.gap) {
      previous.to = year;
      continue;
    }
    timeline.push({
      from: year,
      to: year,
      gap: !ofYear.length,
      elite: ofYear.filter((tournament) => tournament.team === "Elite"),
      youth: ofYear.filter((tournament) => tournament.team !== "Elite"),
    });
  }
  return timeline;
}

function createElement(tag, className, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderEvent({ event, place, country, team, win }) {
  const item = createElement("li", "timeline__event");
  if (event === "WM" && team === "Elite") item.classList.add("timeline__event--highlight");
  const where = country === HOME_COUNTRY ? place : `${place}, ${country}`;
  const title = createElement("span", "timeline__title");
  title.append(
    createElement("span", "timeline__name", event),
    " ",
    createElement("span", `timeline__team timeline__team--${team === "Elite" ? "elite" : "youth"}`, team),
  );
  item.append(title, createElement("span", "timeline__place", where));
  if (win) {
    item.classList.add("timeline__event--highlight");
    item.append(createElement("span", "timeline__win", `Turniersieg, ${win}`));
  }
  return item;
}

function renderSection({ from, to, gap, elite, youth }) {
  const section = createElement("li", `timeline__year${gap ? " timeline__year--gap" : ""}`);
  section.append(createElement("span", "timeline__label", from === to ? from : `${from}–${to}`));
  for (const [lane, tournaments] of [["elite", elite], ["youth", youth]]) {
    if (!tournaments.length) continue;
    const list = createElement("ul", `timeline__lane timeline__lane--${lane}`);
    list.append(...tournaments.map(renderEvent));
    section.append(list);
  }
  return section;
}

/** Turniere mit der Nationalmannschaft aus data/rollhockey.json als Zeitstrahl bei „Mein Setup“. */
export async function initRollhockey() {
  const root = document.querySelector("[data-tournaments]");
  if (!root) return;
  const status = root.querySelector("[data-tournaments-status]");

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const timeline = buildTimeline(await response.json());

    const chart = createElement("div", "timeline");
    // Beschriftung der beiden Bahnen; jedes Turnier nennt sein Team zusätzlich selbst
    const laneLabels = ["Elite", "Nachwuchs"].map((text, index) => {
      const label = createElement("span", `timeline__lane-label timeline__lane-label--${index ? "youth" : "elite"}`, text);
      label.setAttribute("aria-hidden", "true");
      return label;
    });
    const years = createElement("ol", "timeline__years");
    years.id = "tournament-years";
    years.append(...timeline.map(renderSection));
    // Zugeklappt blendet das CSS unterhalb von 1024px alles nach den ersten Jahren aus
    chart.classList.add("timeline--collapsed");
    chart.append(...laneLabels, years);
    status.replaceWith(chart);

    const toggle = root.querySelector("[data-tournaments-toggle]");
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const expanded = chart.classList.toggle("timeline--collapsed") === false;
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.textContent = expanded ? "Weniger anzeigen" : "Alle Turniere anzeigen";
    });
  } catch {
    status.textContent = "Die Turniere lassen sich gerade nicht laden.";
  }
}
