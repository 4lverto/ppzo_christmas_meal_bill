import {
  roundToCents,
  type SplitInput,
  type SplitResult,
} from "./calculate-split.ts";
import { formatCents, formatIndividual, formatTotal } from "./format.ts";

/** Texto que explica, con los datos reales, lo que paga Liga Encarni. */
export function explainLiga(input: SplitInput, result: SplitResult): string {
  const { ligaDiners, generalDiners, ligaIndividual } = result;
  const pot = formatCents(input.savingsCents);

  if (!ligaIndividual) {
    return input.savingsCents > 0
      ? `No hay integrantes de Liga Encarni, así que el bote de ${pot} no se utiliza.`
      : "No hay integrantes de Liga Encarni.";
  }

  const one = ligaDiners === 1;
  const cost = formatIndividual(result.individualCost);
  const who = one
    ? "El único integrante de Liga Encarni tiene"
    : `Los ${ligaDiners} integrantes de Liga Encarni tienen`;
  const assigned =
    generalDiners > 0
      ? `${who} asignados los mismos ${cost} que el resto de comensales.`
      : `${who} asignados ${cost}${one ? "" : " cada uno"}.`;
  const each = one ? "el integrante" : "cada integrante";

  if (input.billCents === 0) {
    return "La factura es de 0 €, así que no hay nada que aportar.";
  }
  if (input.savingsCents === 0) {
    return `${assigned} No hay bote acumulado, por lo que ${each} aporta su parte completa: ${formatIndividual(ligaIndividual)}.`;
  }

  const has = `Sin embargo, ${one ? "cuenta" : "cuentan"} con un bote acumulado de ${pot}`;

  if (result.ligaPending.num === 0) {
    const surplus =
      result.unusedCredit.num > 0
        ? ` Sobran ${formatTotal(result.unusedCredit)} del bote.`
        : "";
    return `${assigned} ${has}, que cubre todos esos gastos. Por eso, ${each} no tiene que aportar nada.${surplus}`;
  }

  const rest =
    roundToCents(ligaIndividual, 10) === 0
      ? `Solo quedan ${formatTotal(result.ligaPending)} pendientes para todo el grupo, que por persona se redondean a ${formatIndividual(ligaIndividual)}.`
      : `Por eso, ${each} únicamente tiene que aportar ${formatIndividual(ligaIndividual)} adicionales.`;
  return `${assigned} ${has}, que se utiliza para cubrir parte de esos gastos. ${rest}`;
}
