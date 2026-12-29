import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	root: "frontend",
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./frontend/src", import.meta.url)),
		},
	},
	build: {
		outDir: "../dist",
		emptyOutDir: true,
	},
});
