import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio 100 % estático (se genera en `out/`). `cacheComponents` y
  // `partialPrefetching` no son compatibles con la exportación estática.
  output: "export",
  // Sin esto, al abrir `npm run dev` en 127.0.0.1 Next bloquea sus recursos,
  // React no se activa y el formulario no calcula.
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
