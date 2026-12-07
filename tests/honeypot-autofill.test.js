import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Browsers autofill by field name: a hidden trap named "company" got filled for real customers and the server
// rejected them as bots ("Invalid submission."). The trap still travels as `company` in the request body,
// but it is not an input named like an autofillable field.
for (const file of ["src/components/form/ContactForm.jsx", "src/components/form/ConsultationForm.jsx"]) {
  test(`${file}: the honeypot input is not named like an autofillable field`, () => {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes('name="company"'), false);
    assert.ok(source.includes('name="extra-note-field"'));
    assert.ok(source.includes("tabIndex={-1}") && source.includes('aria-hidden="true"'));
  });
}
