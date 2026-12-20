import type {
  FieldName,
  FormErrors,
  FormValues,
} from "@/lib/calculate-split";

const FIELDS: { name: FieldName; label: string; money: boolean }[] = [
  { name: "totalDiners", label: "Número total de comensales", money: false },
  { name: "ligaDiners", label: "Comensales Liga Encarni", money: false },
  { name: "savings", label: "Ahorro acumulado Liga Encarni (€)", money: true },
  { name: "bill", label: "Importe total de la factura (€)", money: true },
];

interface Props {
  disabled: boolean;
  values: FormValues;
  errors: FormErrors;
  onChange: (field: FieldName, value: string) => void;
  onRecalculate: (values: FormValues) => void;
  onReset: () => void;
}

export function ConfigForm({
  disabled,
  values,
  errors,
  onChange,
  onRecalculate,
  onReset,
}: Props) {
  return (
    <section aria-labelledby="configuracion-titulo" className="card">
      <h2 id="configuracion-titulo" className="card-title">
        Configuración
      </h2>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onRecalculate({
            totalDiners: String(data.get("totalDiners")),
            ligaDiners: String(data.get("ligaDiners")),
            savings: String(data.get("savings")),
            bill: String(data.get("bill")),
          });
        }}
      >
        {/* Bloqueado hasta que React carga: antes, el navegador enviaría el
            formulario por su cuenta y recargaría la página. */}
        <fieldset disabled={disabled}>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(({ name, label, money }) => {
            const error = errors[name];
            return (
              <div key={name} className="flex flex-col gap-1">
                <label htmlFor={name} className="text-sm font-medium">
                  {label}
                </label>
                <input
                  id={name}
                  name={name}
                  type="text"
                  inputMode={money ? "decimal" : "numeric"}
                  autoComplete="off"
                  value={values[name]}
                  onChange={(event) => onChange(name, event.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${name}-error` : undefined}
                  className="mt-auto rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base tabular-nums aria-invalid:border-red-600 dark:border-zinc-700 dark:aria-invalid:border-red-400"
                />
                {error && (
                  <p
                    id={`${name}-error`}
                    className="text-sm text-red-700 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg bg-foreground px-4 py-2 font-medium text-background hover:opacity-85"
          >
            Recalcular
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-zinc-300 px-4 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Restablecer
          </button>
        </div>
        </fieldset>
      </form>
    </section>
  );
}
