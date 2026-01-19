import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { 
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"], 
    plugins: { js }, 
    extends: [
      "js/recommended"
    ], 
    languageOptions: { globals: globals.node } 
  },
  tseslint.configs.recommended,
  globalIgnores([
		"!node_modules/", // unignore `node_modules/` directory
		"node_modules/*", // ignore its content
    "build/**/*", // ignore all contents in and under `build/` directory but not the `build/` directory itself
	]),
]);
