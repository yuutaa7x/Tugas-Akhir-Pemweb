import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "student-mini-notes",
		compatibilityDate: "2026-12-17",
		entrypoint: "worker/index.ts",
		assets: {
			notFoundHandling: "single-page-application",
			runWorkerFirst: [
				"/api/*",
			],
		},
		env: {
			DB: bindings.d1({
				name: "student-mini-notes",
				id: "4dd6c990-65e7-4444-9b3d-65e05c9b793b",
			}),
			ASSETS: bindings.assets(),
		},
	},
});
