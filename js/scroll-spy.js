const ACTIVE_CLASS = "site-nav__link--active";
const MARKER_CLASS = "site-nav__list--marked";

/**
 * Markiert den Navigationslink des Abschnitts, der gerade die Bildschirmmitte kreuzt oder zuletzt gekreuzt hat.
 */
export function initScrollSpy() {
  const links = [...document.querySelectorAll(".site-nav__link[href^='#']")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  if (sections.length === 0) return;

  // Eine einzige Markierung für alle Links: CSS lässt sie zum aktiven Link gleiten
  const list = links[0].closest(".site-nav__list");
  const placeMarker = () => {
    const active = links.find((link) => link.classList.contains(ACTIVE_CLASS));
    if (!active) return;
    list.style.setProperty("--marker-left", `${active.offsetLeft}px`);
    list.style.setProperty("--marker-top", `${active.offsetTop}px`);
    list.style.setProperty("--marker-width", `${active.offsetWidth}px`);
    list.style.setProperty("--marker-height", `${active.offsetHeight}px`);
    // Erst nach der ersten Position gleiten, sonst fliegt sie beim Laden von links oben herein
    if (!list.classList.contains(MARKER_CLASS)) {
      requestAnimationFrame(() => requestAnimationFrame(() => list.classList.add(MARKER_CLASS)));
    }
  };

  const setActive = (id) => {
    for (const link of links) {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle(ACTIVE_CLASS, active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    placeMarker();
  };

  // Breite und Lage der Links ändern sich mit Schrift, Breakpoint und Fenstergrösse
  new ResizeObserver(placeMarker).observe(list);

  // Aktiv ist der letzte Abschnitt, der die Mitte schon erreicht hat. Am Seitenende ist es der
  // letzte Abschnitt: Der Kontakt ist zu kurz, um die Mitte je zu erreichen.
  let frame = 0;
  const update = () => {
    frame = 0;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const middle = innerHeight / 2;
    const current = atEnd
      ? sections.at(-1)
      : (sections.findLast((section) => section.getBoundingClientRect().top <= middle) ?? sections[0]);
    setActive(current.id);
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  update();
}
