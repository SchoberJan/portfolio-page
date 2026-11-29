export const NAME_MIN = 2;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1000;
// Bewusst einfach: etwas vor und nach dem @ und eine Endung mit mindestens zwei Zeichen
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Prüft die Angaben des Kontaktformulars. Gibt je Feld mit Fehler eine verständliche
 * Meldung zurück; ein leeres Objekt heisst, alles ist in Ordnung.
 */
export function validateContact({ name = "", email = "", topic = "", message = "" }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (!trimmedName) errors.name = "Bitte gib deinen Namen ein.";
  else if (trimmedName.length < NAME_MIN) errors.name = `Der Name braucht mindestens ${NAME_MIN} Zeichen.`;

  if (!trimmedEmail) errors.email = "Bitte gib deine E-Mail-Adresse ein.";
  else if (!EMAIL_PATTERN.test(trimmedEmail))
    errors.email = "Die E-Mail-Adresse ist unvollständig, zum Beispiel name@beispiel.ch.";

  if (!topic) errors.topic = "Bitte wähle ein Anliegen.";

  if (!trimmedMessage) errors.message = "Bitte schreib eine Nachricht.";
  else if (trimmedMessage.length < MESSAGE_MIN)
    errors.message = `Die Nachricht braucht mindestens ${MESSAGE_MIN} Zeichen, es fehlen noch ${MESSAGE_MIN - trimmedMessage.length}.`;
  else if (trimmedMessage.length > MESSAGE_MAX)
    errors.message = `Die Nachricht darf höchstens ${MESSAGE_MAX} Zeichen lang sein.`;

  return errors;
}
