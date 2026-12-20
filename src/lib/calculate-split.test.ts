import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateSplit,
  parseForm,
  roundToCents,
  type FormValues,
} from "./calculate-split.ts";

const example: FormValues = {
  totalDiners: "20",
  ligaDiners: "9",
  savings: "84",
  bill: "200",
};

function split(overrides: Partial<FormValues> = {}) {
  const parsed = parseForm({ ...example, ...overrides });
  assert.ok(parsed.ok, "la entrada debería ser válida");
  return calculateSplit(parsed.input);
}

function errorsFor(overrides: Partial<FormValues>) {
  const parsed = parseForm({ ...example, ...overrides });
  assert.ok(!parsed.ok, "la entrada debería ser inválida");
  return Object.keys(parsed.errors);
}

describe("calculateSplit", () => {
  it("resuelve el ejemplo del enunciado", () => {
    const r = split();
    assert.equal(r.generalDiners, 11);
    assert.equal(roundToCents(r.individualCost, 10), 1000);
    assert.equal(roundToCents(r.generalTotal), 11000);
    assert.equal(roundToCents(r.ligaAssigned), 9000);
    assert.equal(roundToCents(r.savingsApplied), 8400);
    assert.equal(roundToCents(r.ligaPending), 600);
    assert.equal(roundToCents(r.unusedCredit), 0);
    assert.equal(roundToCents(r.ligaIndividual!, 10), 70);
  });

  it("no genera aportaciones negativas y refleja el crédito sobrante", () => {
    const r = split({ savings: "100" });
    assert.equal(roundToCents(r.ligaIndividual!, 10), 0);
    assert.equal(roundToCents(r.ligaPending), 0);
    assert.equal(roundToCents(r.savingsApplied), 9000);
    assert.equal(roundToCents(r.unusedCredit), 1000);
  });

  it("gestiona Liga Encarni sin integrantes", () => {
    const r = split({ ligaDiners: "0" });
    assert.equal(r.ligaIndividual, null);
    assert.equal(roundToCents(r.generalTotal), 20000);
    assert.equal(roundToCents(r.unusedCredit), 8400);
  });

  it("gestiona todos los comensales en Liga Encarni", () => {
    const r = split({ ligaDiners: "20" });
    assert.equal(r.generalDiners, 0);
    assert.equal(roundToCents(r.generalTotal), 0);
    assert.equal(roundToCents(r.ligaPending), 11600);
  });

  it("gestiona una factura de cero euros", () => {
    const r = split({ bill: "0" });
    assert.equal(roundToCents(r.ligaIndividual!, 10), 0);
    assert.equal(roundToCents(r.unusedCredit), 8400);
  });

  it("no redondea valores intermedios", () => {
    // 100 € / 3: redondear antes daría 99,90 € en lugar de 100 €.
    const r = split({ totalDiners: "3", ligaDiners: "3", savings: "0", bill: "100" });
    assert.equal(roundToCents(r.ligaPending), 10000);
    assert.equal(roundToCents(r.ligaIndividual!, 10), 3330);
  });

  it("redondea las mitades hacia arriba sin error de coma flotante", () => {
    const r = split({ totalDiners: "1", ligaDiners: "0", bill: "1,05" });
    assert.equal(roundToCents(r.individualCost, 10), 110);
  });
});

describe("parseForm", () => {
  it("acepta coma o punto decimal", () => {
    const parsed = parseForm({ ...example, savings: "84,5", bill: "200.05" });
    assert.ok(parsed.ok);
    assert.equal(parsed.input.savingsCents, 8450);
    assert.equal(parsed.input.billCents, 20005);
  });

  it("rechaza datos inválidos en el campo correspondiente", () => {
    assert.deepEqual(errorsFor({ totalDiners: "0", ligaDiners: "0" }), ["totalDiners"]);
    assert.deepEqual(errorsFor({ ligaDiners: "21" }), ["ligaDiners"]);
    assert.deepEqual(errorsFor({ ligaDiners: "-1" }), ["ligaDiners"]);
    assert.deepEqual(errorsFor({ totalDiners: "2.5" }), ["totalDiners"]);
    assert.deepEqual(errorsFor({ savings: "-1" }), ["savings"]);
    assert.deepEqual(errorsFor({ bill: "-200" }), ["bill"]);
    assert.deepEqual(errorsFor({ bill: "" }), ["bill"]);
    assert.deepEqual(errorsFor({ bill: "1.000" }), ["bill"]);
    assert.deepEqual(errorsFor({ bill: "1000000,01" }), ["bill"]);
    assert.deepEqual(errorsFor({ totalDiners: "10001" }), ["totalDiners"]);
  });
});
