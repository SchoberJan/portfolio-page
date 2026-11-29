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
    form.reset();
    touched.clear();
    submitted = false;
    showErrors();
    dialog.close();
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
