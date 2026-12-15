import { validateContact } from "./contact-validation.js";

// Dauer des nachgestellten Versands
const SEND_MS = 900;

/**
 * Kontaktformular im Vordergrund: Der native <dialog> hält den Fokus im Formular,
 * schliesst mit Escape und gibt den Fokus danach an den Button zurück.
 * Die Seite ist statisch und hat keinen Server: Der Versand wird nur nachgestellt.
 */
export function initContact() {
  const dialog = document.querySelector("[data-contact]");
  if (!dialog) return;

  const form = dialog.querySelector("[data-contact-form]");
  // Nur Felder mit Fehlermeldung werden geprüft, das Anliegen ist freiwillig
  const fields = [...form.elements].filter((element) =>
    form.querySelector(`[data-error-for="${element.name}"]`),
  );
  // Ein Feld meldet Fehler erst, wenn man darin getippt und es verlassen oder das Formular abgeschickt hat.
  // Nur durchklicken (z. B. mit Tab) löst also noch keine Fehler aus.
  const edited = new Set();
  const touched = new Set();
  let submitted = false;
  const count = form.querySelector("[data-contact-count]");
  const intro = dialog.querySelector("[data-contact-intro]");
  const done = dialog.querySelector("[data-contact-done]");
  const doneTitle = dialog.querySelector("[data-contact-done-title]");
  const doneText = dialog.querySelector("[data-contact-done-text]");
  const messageField = form.elements.message;
  const submit = form.querySelector("[data-contact-submit]");
  const submitLabel = submit.textContent.trim();
  let sending;

  // aria-disabled statt disabled: Ein gesperrter Button verlöre den Fokus an die Seite dahinter
  const stopSending = () => {
    clearTimeout(sending);
    sending = undefined;
    submit.removeAttribute("aria-disabled");
    submit.textContent = submitLabel;
  };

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
    if (!edited.has(event.target.name)) return;
    touched.add(event.target.name);
    showErrors();
  });
  form.addEventListener("input", (event) => {
    edited.add(event.target.name);
    count.textContent = messageField.value.length;
    showErrors();
  });
  // Das Zurücksetzen löst kein input aus
  form.addEventListener("reset", () => {
    count.textContent = 0;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (sending) return;
    submitted = true;
    const errors = showErrors();
    const firstInvalid = fields.find((field) => errors[field.name]);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    const [firstName] = form.elements.name.value.trim().split(/\s+/);
    // Wie beim echten Versand: kurz warten, dann bestätigen
    submit.setAttribute("aria-disabled", "true");
    submit.textContent = "Wird gesendet …";
    sending = setTimeout(() => {
      stopSending();
      doneText.textContent = `Danke, ${firstName[0].toUpperCase()}${firstName.slice(1)}. Ich melde mich in den nächsten Tagen bei dir.`;
      form.hidden = true;
      intro.hidden = true;
      done.hidden = false;
      doneTitle.focus();
    }, SEND_MS);
  });

  // Nach der Bestätigung beginnt das Formular beim nächsten Öffnen leer; offene Entwürfe bleiben stehen
  dialog.addEventListener("close", () => {
    // Geschlossen, während gesendet wird: abbrechen, der Entwurf bleibt
    stopSending();
    if (done.hidden) return;
    form.reset();
    edited.clear();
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
