import { MealCalculator } from "@/components/meal-calculator";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          Comida de Navidad PPZO
        </h1>
        <p className="muted mt-1">
          Reparte la factura entre comensales generales y Liga Encarni.
        </p>
      </header>
      <MealCalculator />
    </main>
  );
}
