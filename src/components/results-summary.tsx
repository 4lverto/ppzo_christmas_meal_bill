import type { SplitInput, SplitResult } from "@/lib/calculate-split";
import { explainLiga } from "@/lib/explain";
import { formatCents, formatIndividual, formatTotal } from "@/lib/format";

function people(count: number): string {
  return count === 1 ? "1 persona" : `${count} personas`;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="muted">{label}</dt>
      <dd className="whitespace-nowrap font-medium tabular-nums">{value}</dd>
    </div>
  );
}

function FinalAmount({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-auto pt-3">
      <p className="text-sm font-medium">{label}</p>
      <p className="text-4xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

export function ResultsSummary({
  input,
  result,
}: {
  input: SplitInput;
  result: SplitResult;
}) {
  const { generalDiners, ligaDiners, ligaIndividual } = result;
  const cost = formatIndividual(result.individualCost);

  return (
    <>
      <div className="mb-4 text-center">
        <p className="text-lg font-semibold">
          Coste inicial por persona:{" "}
          <span className="whitespace-nowrap text-2xl font-bold">{cost}</span>
        </p>
        <p className="muted text-sm">
          Factura de {formatCents(input.billCents)} entre {input.totalDiners}{" "}
          comensales: todos tienen asignado inicialmente el mismo gasto.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col rounded-xl border-l-4 border-sky-600 bg-sky-50 p-4 dark:bg-sky-950/50">
          <h3 className="font-semibold">Comensales generales</h3>
          <p className="muted text-sm">{people(generalDiners)}</p>
          {generalDiners > 0 ? (
            <>
              <dl className="mt-3 text-sm">
                <Row label="Asignado por persona" value={cost} />
                <Row
                  label="Aportación total"
                  value={formatTotal(result.generalTotal)}
                />
              </dl>
              <FinalAmount label="Cada persona aporta" value={cost} />
            </>
          ) : (
            <p className="mt-3 text-sm">No hay comensales generales.</p>
          )}
        </div>

        <div className="flex flex-col rounded-xl border-l-4 border-emerald-600 bg-emerald-50 p-4 dark:bg-emerald-950/50">
          <h3 className="font-semibold">Liga Encarni</h3>
          <p className="muted text-sm">{people(ligaDiners)}</p>
          {ligaIndividual ? (
            <>
              <dl className="mt-3 text-sm">
                <Row label="Asignado por persona" value={cost} />
                <Row
                  label="Asignado al grupo"
                  value={formatTotal(result.ligaAssigned)}
                />
                <Row
                  label="Bote acumulado"
                  value={formatCents(input.savingsCents)}
                />
                <Row
                  label="Pendiente del grupo"
                  value={formatTotal(result.ligaPending)}
                />
                {result.unusedCredit.num > 0 && (
                  <Row
                    label="Sobra del bote"
                    value={formatTotal(result.unusedCredit)}
                  />
                )}
              </dl>
              <FinalAmount
                label="Cada persona aporta"
                value={formatIndividual(ligaIndividual)}
              />
            </>
          ) : (
            <p className="mt-3 text-sm">No hay integrantes de Liga Encarni.</p>
          )}
        </div>
      </div>

      <p className="mt-4 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-base font-medium leading-relaxed break-words sm:text-lg dark:bg-amber-950/40">
        {explainLiga(input, result)}
      </p>

      <p className="muted mt-4 text-sm">
        Las aportaciones individuales se muestran redondeadas a un decimal, por
        lo que su suma puede diferir ligeramente de los importes exactos.
      </p>
    </>
  );
}
