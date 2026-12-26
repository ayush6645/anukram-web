import { statSync } from "node:fs";
import { bindings, defineConfig } from "cf/config";

const HERE = { identity: "http://127.0.0.1:5301", learning: "http://127.0.0.1:5302", ai: "http://127.0.0.1:5303" };
const online = (name: string) => `https://${name}-service-1050029664041.asia-southeast1.run.app`;
const ONLINE = { identity: online("identity"), learning: online("learning"), ai: online("ai") };

export default defineConfig(({ mode }) => ({
  worker: {
    name: "anukram",
    compatibilityDate: "2026-12-25",
    entrypoint: "./worker.js",
    env: {
      ASSETS: bindings.assets(), // the files of the website
      SERVICES: bindings.json(mode === "here" ? HERE : ONLINE),
      WEBSITE_KEY: bindings.secret(),
      FILM_SIZE: bindings.json(statSync("../media/about.mp4").size),
    },
    assets: {
      htmlHandling: "none", // our links end in .html
      runWorkerFirst: ["/api/*", "/media/about.mp4"],
    },
  },
}));
