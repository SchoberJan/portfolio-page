// Ausführen mit: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContact, MESSAGE_MAX } from "./contact-validation.js";

const valid = {
  name: "Lea Muster",
  email: "lea@beispiel.ch",
  topic: "job",
  message: "Hallo Jan, ich habe eine Frage zu deinem Profil.",
};

test("vollständige Angaben sind in Ordnung", () => {
  assert.deepEqual(validateContact(valid), {});
});

test("leere Felder melden je eine Aufforderung", () => {
  assert.deepEqual(Object.keys(validateContact({})).sort(), ["email", "message", "name"]);
});

test("Anliegen ist freiwillig", () => {
  assert.deepEqual(validateContact({ ...valid, topic: "" }), {});
});

test("Leerzeichen allein zählen nicht als Eingabe", () => {
  const errors = validateContact({ ...valid, name: "   ", message: "          " });
  assert.equal(errors.name, "Bitte gib deinen Namen ein.");
  assert.equal(errors.message, "Bitte schreib eine Nachricht.");
});

test("E-Mail-Adresse braucht @ und eine Endung", () => {
  for (const email of ["lea", "lea@", "lea@beispiel", "lea@beispiel.c", "le a@beispiel.ch"]) {
    assert.ok(validateContact({ ...valid, email }).email, email);
  }
  assert.equal(validateContact({ ...valid, email: "  lea@beispiel.ch  " }).email, undefined);
});

test("auch eine kurze Nachricht reicht", () => {
  assert.equal(validateContact({ ...valid, message: "Hallo" }).message, undefined);
});

test("Grenzen der Nachricht: genau das Maximum geht, eins mehr nicht", () => {
  assert.equal(validateContact({ ...valid, message: "a".repeat(MESSAGE_MAX) }).message, undefined);
  assert.ok(validateContact({ ...valid, message: "a".repeat(MESSAGE_MAX + 1) }).message);
});
