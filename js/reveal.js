/**
 * Markiert Elemente, sobald sie ins Bild scrollen, damit CSS sie einmal animieren kann:
 * data-reveal wechselt von „waiting“ zu „shown“. Ohne JavaScript fehlt das Attribut,
 * und alles ist sofort im Endzustand sichtbar.
 */
export function initReveal(selector) {
  const elements = document.querySelectorAll(selector);
  if (elements.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.reveal = "shown";
        observer.unobserve(entry.target);
      }
    },
    // Erst auslösen, wenn das Element ein Stück über dem unteren Rand steht
    { rootMargin: "0px 0px -15% 0px" },
  );

  for (const element of elements) {
    element.dataset.reveal = "waiting";
    observer.observe(element);
  }
}
