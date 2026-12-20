import {
  roundToCents,
  type Amount,
  type SplitInput,
  type SplitResult,
} from "@/lib/calculate-split";
import { formatCents, formatIndividual, formatTotal } from "@/lib/format";

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li>
      <h3 className="font-semibold">{title}</h3>
      <div className="muted tabular-nums">{children}</div>
    </li>
  );
}

/** Lo que se recauda si cada persona paga el importe redondeado. */
function RoundedSum({
  count,
  each,
  exact,
}: {
  count: number;
  each: Amount;
  exact: Amount;
}) {
  const rounded = roundToCents(each, 10);
  const sum = rounded * count;
  const difference = sum - roundToCents(exact);
  return (
    <p>
      Pagando el importe redondeado: {count} × {formatIndividual(each)} ={" "}
      {formatCents(sum)}
      {difference > 0 && ` (sobran ${formatCents(difference)})`}
      {difference < 0 && ` (faltan ${formatCents(-difference)})`}
    </p>
  );
}

export function Breakdown({
  input,
  result,
}: {
  input: SplitInput;
  result: SplitResult;
}) {
  const bill = formatCents(input.billCents);
  const {
    generalDiners,
    ligaDiners,
    individualCost,
    generalTotal,
    ligaAssigned,
    savingsApplied,
    unusedCredit,
    ligaPending,
    ligaIndividual,
  } = result;
  // El coste sin redondear a un decimal, para que las multiplicaciones cuadren.
  const unitCost = formatTotal(individualCost);

  return (
    <section aria-labelledby="desglose-titulo" className="card">
      <h2 id="desglose-titulo" className="card-title">
        Desglose de operaciones
      </h2>
      <ol className="flex list-decimal flex-col gap-4 pl-5">
        <Step title="Coste inicial por persona">
          <p>Factura total: {bill}</p>
          <p>
            {bill} ÷ {input.totalDiners} comensales = {unitCost}
          </p>
        </Step>
        <Step title="Comensales generales">
          <p>
            {input.totalDiners} − {ligaDiners} = {generalDiners} comensales
          </p>
          <p>
            {generalDiners} × {unitCost} = {formatTotal(generalTotal)}
          </p>
          {generalDiners > 0 && (
            <RoundedSum
              count={generalDiners}
              each={individualCost}
              exact={generalTotal}
            />
          )}
        </Step>
        <Step title="Asignado a Liga Encarni">
          <p>
            {ligaDiners} × {unitCost} = {formatTotal(ligaAssigned)}
          </p>
        </Step>
        <Step title="Aplicación del bote">
          <p>Bote acumulado: {formatCents(input.savingsCents)}</p>
          <p>Bote utilizado: {formatTotal(savingsApplied)}</p>
          <p>
            Pendiente: {formatTotal(ligaAssigned)} −{" "}
            {formatTotal(savingsApplied)} = {formatTotal(ligaPending)}
          </p>
          <p className="font-medium text-foreground">
            {formatTotal(savingsApplied)} del bote +{" "}
            {formatTotal(ligaPending)} pendientes ={" "}
            {formatTotal(ligaAssigned)} asignados a Liga Encarni
          </p>
          {unusedCredit.num > 0 && (
            <p>
              Sobra del bote: {formatCents(input.savingsCents)} −{" "}
              {formatTotal(savingsApplied)} = {formatTotal(unusedCredit)}
            </p>
          )}
        </Step>
        <Step title="Aportación individual Liga Encarni">
          {ligaIndividual ? (
            <>
              <p>
                {formatTotal(ligaPending)} ÷ {ligaDiners} ={" "}
                {formatIndividual(ligaIndividual)}
              </p>
              <RoundedSum
                count={ligaDiners}
                each={ligaIndividual}
                exact={ligaPending}
              />
            </>
          ) : (
            <p>No hay integrantes, así que no se calcula ninguna aportación.</p>
          )}
        </Step>
      </ol>
    </section>
  );
}
