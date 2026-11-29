/**
 * Kontaktformular im Vordergrund: Der native <dialog> hält den Fokus im Formular,
 * schliesst mit Escape und gibt den Fokus danach an den Button zurück.
 */
export function initContact() {
  const dialog = document.querySelector("[data-contact]");
  if (!dialog) return;

  for (const opener of document.querySelectorAll("[data-contact-open]")) {
    opener.addEventListener("click", () => dialog.showModal());
  }
  for (const closer of dialog.querySelectorAll("[data-contact-close]")) {
    closer.addEventListener("click", () => dialog.close());
  }
  // Ein Klick auf den abgedunkelten Hintergrund trifft den Dialog selbst, nicht seinen Inhalt
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
