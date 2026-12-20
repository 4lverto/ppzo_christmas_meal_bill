# Comida de Navidad PPZO

Calculadora para repartir la factura de una comida entre comensales generales y
comensales Liga Encarni (que descuentan un ahorro acumulado). Sin backend ni
persistencia: es un sitio estático.

## Desarrollo local

Requiere Node.js 22.18 o superior (los tests ejecutan TypeScript directamente).

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

## Comprobaciones

```bash
npm test          # lógica de cálculo
npm run typecheck
npm run lint
npm run build     # genera el sitio en out/
```

## Estructura

- `src/lib/calculate-split.ts`: validación y cálculo (funciones puras).
- `src/lib/explain.ts`: texto explicativo del reparto.
- `src/lib/format.ts`: formato de importes.
- `src/components/`: formulario, resultado y desglose.

## Reglas de redondeo

Los cálculos se hacen en céntimos enteros y sin redondeos intermedios. Las
aportaciones individuales se muestran con un decimal (las mitades, hacia
arriba); los totales, con céntimos y el signo "≈" si no son exactos.

## Despliegue en Cloudflare Pages

Pages compila y publica al hacer push a `main`. Configuración del proyecto:

- Framework preset: Next.js (Static HTML Export)
- Build command: `npm run build`
- Build output directory: `out`
- Versión de Node: la indica `.nvmrc`
