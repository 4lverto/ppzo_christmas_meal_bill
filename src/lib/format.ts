import { type Amount, roundToCents } from "./calculate-split.ts";

const oneDecimal = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const twoDecimals = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

/** Aportaciones individuales: un decimal. */
export function formatIndividual(amount: Amount): string {
  return oneDecimal.format(roundToCents(amount, 10) / 100);
}

/** Totales: céntimos, con "≈" si el importe exacto tiene más decimales. */
export function formatTotal(amount: Amount): string {
  const prefix = amount.num % amount.den === 0 ? "" : "≈ ";
  return prefix + twoDecimals.format(roundToCents(amount) / 100);
}

export function formatCents(cents: number): string {
  return twoDecimals.format(cents / 100);
}
