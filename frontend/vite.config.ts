import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Keep the worker, WASM and language models on the same origin in dev and production.
function ocrAssets(): Plugin {
  const files = new Map<string, string>([
    ["worker.min.js", "tesseract.js/dist/worker.min.js"],
  ]);
  for (const variant of ["", "-simd", "-relaxedsimd"]) {
    const name = "tesseract-core" + variant + "-lstm.wasm.js";
    files.set(name, "tesseract.js-core/" + name);
  }
  for (const lang of ["eng", "hin"]) {
    const name = lang + ".traineddata.gz";
    files.set(name, "@tesseract.js-data/" + lang + "/4.0.0_best_int/" + name);
  }
  const read = (file: string) => readFileSync(resolve("node_modules", file));
  return {
    name: "local-ocr-assets",
    configureServer(server) {
      server.middlewares.use("/ocr", (req, res, next) => {
        const name = req.url?.split("?")[0].slice(1) ?? "";
        const file = files.get(name);
        if (!file) return next();
        res.setHeader(
          "Content-Type",
          name.endsWith(".js") ? "text/javascript" : "application/octet-stream",
        );
        res.end(read(file));
      });
    },
    generateBundle() {
      for (const [name, file] of files)
        this.emitFile({
          type: "asset",
          fileName: "ocr/" + name,
          source: read(file),
        });
    },
  };
}
export default defineConfig({
  plugins: [react(), tailwind(), ocrAssets()],
  server: { proxy: { "/api": "http://127.0.0.1:8011" } },
});
