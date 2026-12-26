import { statSync } from "node:fs";
import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "anukram",
    compatibilityDate: "2026-12-25",
    entrypoint: "./worker.js",
    env: {
      ASSETS: bindings.assets(), // the files of the website
      FILM_SIZE: bindings.json(statSync("../media/about.mp4").size),
    },
    assets: {
      htmlHandling: "none", // our links end in .html
      runWorkerFirst: ["/api/*", "/media/about.mp4"],
    },
  },
});
