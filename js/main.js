import { initHeader } from "./header.js";
import { initNavigation } from "./navigation.js";
import { initScrollSpy } from "./scroll-spy.js";
import { initFooter } from "./footer.js";
import { initF1Countdown } from "./f1-countdown.js";
import { initF1Chart } from "./f1-chart.js";
import { initF1Telemetry } from "./f1-telemetry.js";
import { initCarExplorer } from "./car-explorer.js";
import { initSeasonSwitch } from "./f1-season.js";
import { initContact } from "./contact.js";
import { initReveal } from "./reveal.js";
import { initRollhockey } from "./rollhockey.js";

initHeader();
initNavigation();
initScrollSpy();
initFooter();
// Zuerst laden Live-Streifen und Rennkalender. Das Diagramm startet erst danach, so stehen seine
// vielen Anfragen hinten in der Warteschlange und laden im Hintergrund.
const firstData = Promise.allSettled([initF1Telemetry(), initF1Countdown()]);
initSeasonSwitch();
initF1Chart(firstData);
initCarExplorer();
initRollhockey();
initContact();
initReveal(".section__title");
