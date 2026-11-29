import { validateContact } from "./contact-validation.js";

/**
 * Kontaktformular im Vordergrund: Der native <dialog> hält den Fokus im Formular,
 * schliesst mit Escape und gibt den Fokus danach an den Button zurück.
 * Die Seite ist statisch: Das Formular prüft die Angaben, verschickt aber nichts.
 */
export function initContact() {
  const dialog = document.querySelector("[data-contact]");
  if (!dialog) return;

  const form = dialog.querySelector("[data-contact-form]");
  const fields = [...form.elements].filter((element) => element.name);
  // Ein Feld meldet Fehler erst, wenn man es verlassen oder das Formular abgeschickt hat
  const touched = new Set();
  let submitted = false;
  const count = form.querySelector("[data-contact-count]");
  const intro = dialog.querySelector("[data-contact-intro]");
  const done = dialog.querySelector("[data-contact-done]");
  const doneTitle = dialog.querySelector("[data-contact-done-title]");
  const messageField = form.elements.message;

  const showErrors = () => {
    const errors = validateContact(Object.fromEntries(new FormData(form)));
    for (const field of fields) {
      const message = submitted || touched.has(field.name) ? errors[field.name] : undefined;
      const error = form.querySelector(`[data-error-for="${field.name}"]`);
      error.textContent = message ?? "";
      error.hidden = !message;
      field.setAttribute("aria-invalid", String(Boolean(message)));
    }
    return errors;
  };

  form.addEventListener("focusout", (event) => {
    if (!event.target.name) return;
    touched.add(event.target.name);
    showErrors();
  });
  form.addEventListener("input", () => {
    count.textContent = messageField.value.length;
    showErrors();
  });
  // Das Zurücksetzen löst kein input aus
  form.addEventListener("reset", () => {
    count.textContent = 0;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitted = true;
    const errors = showErrors();
    const firstInvalid = fields.find((field) => errors[field.name]);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    const [firstName] = form.elements.name.value.trim().split(/\s+/);
    doneTitle.textContent = `Danke, ${firstName}`;
    form.hidden = true;
    intro.hidden = true;
    done.hidden = false;
    doneTitle.focus();
  });

  // Nach der Bestätigung beginnt das Formular beim nächsten Öffnen leer; offene Entwürfe bleiben stehen
  dialog.addEventListener("close", () => {
    if (done.hidden) return;
    form.reset();
    touched.clear();
    submitted = false;
    showErrors();
    form.hidden = false;
    intro.hidden = false;
    done.hidden = true;
  });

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
