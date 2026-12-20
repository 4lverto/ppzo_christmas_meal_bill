"use client";

import { useState, useSyncExternalStore } from "react";
import {
  calculateSplit,
  parseForm,
  type FieldName,
  type FormValues,
} from "@/lib/calculate-split";
import { Breakdown } from "./breakdown";
import { ConfigForm } from "./config-form";
import { ResultsSummary } from "./results-summary";

const DEFAULT_VALUES: FormValues = {
  totalDiners: "20",
  ligaDiners: "9",
  savings: "84",
  bill: "200",
};

const subscribeNothing = () => () => {};

export function MealCalculator() {
  // `false` en el HTML estático y `true` cuando React ya controla la página.
  const ready = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  const [values, setValues] = useState(DEFAULT_VALUES);
  const parsed = parseForm(values);
  const result = parsed.ok ? calculateSplit(parsed.input) : null;

  function handleChange(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  // Calcula con lo que hay escrito ahora mismo en el formulario y lleva al
  // resultado (o al primer campo con error).
  function handleRecalculate(current: FormValues) {
    setValues(current);
    const checked = parseForm(current);
    const target = document.getElementById(
      checked.ok ? "resultado" : Object.keys(checked.errors)[0],
    );
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-6">
      <ConfigForm
        disabled={!ready}
        values={values}
        errors={parsed.ok ? {} : parsed.errors}
        onChange={handleChange}
        onRecalculate={handleRecalculate}
        onReset={() => setValues(DEFAULT_VALUES)}
      />
      <section
        id="resultado"
        tabIndex={-1}
        aria-labelledby="resultado-titulo"
        aria-live="polite"
        className="card"
      >
        <h2 id="resultado-titulo" className="card-title">
          Resultado del reparto
        </h2>
        {parsed.ok && result ? (
          <ResultsSummary input={parsed.input} result={result} />
        ) : (
          <p className="muted">
            Corrige los datos marcados en la configuración para ver el reparto.
          </p>
        )}
      </section>
      {parsed.ok && result && (
        <Breakdown input={parsed.input} result={result} />
      )}
    </div>
  );
}
