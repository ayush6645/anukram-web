import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import typescript from "typescript-eslint";

export default defineConfig([
  globalIgnores([".cloudflare", ".wrangler", ".playwright", "public"]),
  js.configs.recommended,
  typescript.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ["app/{components,features,hooks,services,utils}/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["~/features/*"], message: "Only a page may put features together." }] }
      ]
    }
  }
]);
