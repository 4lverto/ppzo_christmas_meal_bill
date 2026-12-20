import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateSplit, type SplitInput } from "./calculate-split.ts";
import { explainLiga } from "./explain.ts";

function explain(overrides: Partial<SplitInput> = {}): string {
  const input = {
    totalDiners: 20,
    ligaDiners: 9,
    savingsCents: 8400,
    billCents: 20000,
    ...overrides,
  };
  // Intl separa la cifra del símbolo con un espacio de no separación.
  return explainLiga(input, calculateSplit(input)).replace(/\u00a0/g, " ");
}

describe("explainLiga", () => {
  it("escenario A: el bote cubre parte del gasto", () => {
    assert.equal(
      explain(),
      "Los 9 integrantes de Liga Encarni tienen asignados los mismos 10,0 € que el resto de comensales. Sin embargo, cuentan con un bote acumulado de 84,00 €, que se utiliza para cubrir parte de esos gastos. Por eso, cada integrante únicamente tiene que aportar 0,7 € adicionales.",
    );
  });

  it("escenario B: usa los valores nuevos", () => {
    const text = explain({ savingsCents: 10000, billCents: 30000 });
    assert.match(text, /mismos 15,0 €/);
    assert.match(text, /bote acumulado de 100,00 €/);
    assert.match(text, /aportar 3,9 € adicionales/);
  });

  it("escenario C: el bote sobra", () => {
    const text = explain({ savingsCents: 15000 });
    assert.match(text, /no tiene que aportar nada\. Sobran 60,00 € del bote\./);
  });

  it("escenario D: sin integrantes", () => {
    assert.equal(
      explain({ ligaDiners: 0 }),
      "No hay integrantes de Liga Encarni, así que el bote de 84,00 € no se utiliza.",
    );
  });

  it("cubre los casos límite", () => {
    assert.match(explain({ savingsCents: 0 }), /aporta su parte completa: 10,0 €/);
    assert.match(explain({ billCents: 0 }), /no hay nada que aportar/);
    assert.match(explain({ savingsCents: 8990 }), /Solo quedan 0,10 € pendientes/);
    assert.match(explain({ ligaDiners: 1 }), /^El único integrante/);
    assert.doesNotMatch(explain({ ligaDiners: 20 }), /resto de comensales/);
    assert.doesNotMatch(explain({ savingsCents: 9000 }), /Sobran/);
  });
});
