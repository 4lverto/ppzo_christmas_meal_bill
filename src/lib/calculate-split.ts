/**
 * Lógica pura del reparto.
 *
 * El dinero se maneja en céntimos enteros y las divisiones se guardan como
 * fracciones (numerador / denominador), de modo que no hay errores de coma
 * flotante ni redondeos intermedios. Solo se redondea al mostrar.
 */

export const MAX_DINERS = 10_000;
export const MAX_CENTS = 100_000_000; // 1.000.000 €

/** Importe exacto: `num / den` céntimos. `num >= 0`, `den > 0`, ambos enteros. */
export interface Amount {
  num: number;
  den: number;
}

export interface SplitInput {
  totalDiners: number;
  ligaDiners: number;
  savingsCents: number;
  billCents: number;
}

export interface SplitResult {
  generalDiners: number;
  ligaDiners: number;
  individualCost: Amount;
  generalTotal: Amount;
  ligaAssigned: Amount;
  savingsApplied: Amount;
  /** Ahorro que sobra una vez cubierta la parte de Liga Encarni. */
  unusedCredit: Amount;
  ligaPending: Amount;
  /** `null` cuando no hay integrantes de Liga Encarni. */
  ligaIndividual: Amount | null;
}

export type FieldName = keyof FormValues;

export interface FormValues {
  totalDiners: string;
  ligaDiners: string;
  savings: string;
  bill: string;
}

export type FormErrors = Partial<Record<FieldName, string>>;

export type ParseResult =
  | { ok: true; input: SplitInput }
  | { ok: false; errors: FormErrors };

function parseCount(raw: string): number | string {
  const text = raw.trim();
  if (text === "") return "Introduce un número.";
  if (text.startsWith("-")) return "No puede ser negativo.";
  if (!/^\d+$/.test(text)) return "Debe ser un número entero.";
  const value = Number(text);
  if (value > MAX_DINERS) return `El máximo es ${MAX_DINERS}.`;
  return value;
}

/** Convierte un texto en euros ("84", "84,5", "84.50") a céntimos. */
function parseEuros(raw: string): number | string {
  const text = raw.trim();
  if (text === "") return "Introduce un importe.";
  if (text.startsWith("-")) return "No puede ser negativo.";
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text);
  if (!match) {
    return "Usa solo cifras y hasta 2 decimales, sin separador de miles.";
  }
  const cents =
    Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (cents > MAX_CENTS) return "El máximo es 1000000 €.";
  return cents;
}

export function parseForm(values: FormValues): ParseResult {
  const totalDiners = parseCount(values.totalDiners);
  const ligaDiners = parseCount(values.ligaDiners);
  const savingsCents = parseEuros(values.savings);
  const billCents = parseEuros(values.bill);

  const errors: FormErrors = {};
  if (typeof totalDiners === "string") errors.totalDiners = totalDiners;
  else if (totalDiners === 0) errors.totalDiners = "Debe ser mayor que cero.";
  if (typeof ligaDiners === "string") errors.ligaDiners = ligaDiners;
  else if (typeof totalDiners === "number" && totalDiners > 0 && ligaDiners > totalDiners) {
    errors.ligaDiners = "No puede superar el total de comensales.";
  }
  if (typeof savingsCents === "string") errors.savings = savingsCents;
  if (typeof billCents === "string") errors.bill = billCents;

  if (
    Object.keys(errors).length > 0 ||
    typeof totalDiners !== "number" ||
    typeof ligaDiners !== "number" ||
    typeof savingsCents !== "number" ||
    typeof billCents !== "number"
  ) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    input: { totalDiners, ligaDiners, savingsCents, billCents },
  };
}

/** Requiere una entrada ya validada (ver `parseForm`). */
export function calculateSplit({
  totalDiners,
  ligaDiners,
  savingsCents,
  billCents,
}: SplitInput): SplitResult {
  const generalDiners = totalDiners - ligaDiners;
  const over = (num: number): Amount => ({ num, den: totalDiners });

  // Todo en unidades de "céntimos × total de comensales".
  const assigned = billCents * ligaDiners;
  const savings = savingsCents * totalDiners;
  const applied = Math.min(assigned, savings);
  const pending = assigned - applied;

  return {
    generalDiners,
    ligaDiners,
    individualCost: over(billCents),
    generalTotal: over(billCents * generalDiners),
    ligaAssigned: over(assigned),
    savingsApplied: over(applied),
    unusedCredit: over(savings - applied),
    ligaPending: over(pending),
    ligaIndividual:
      ligaDiners === 0 ? null : { num: pending, den: totalDiners * ligaDiners },
  };
}

/** Redondea (mitad hacia arriba) a múltiplos de `step` céntimos. */
export function roundToCents({ num, den }: Amount, step = 1): number {
  const divisor = den * step;
  const remainder = num % divisor;
  const quotient = (num - remainder) / divisor;
  return (quotient + (remainder * 2 >= divisor ? 1 : 0)) * step;
}
