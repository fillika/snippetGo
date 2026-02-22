import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig(({ mode }) => ({
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
            "@shared": resolve(__dirname, "src/shared"),
            "@widgets": resolve(__dirname, "src/widgets"),
        },
    },
    build: {
        minify: mode === 'production',
        sourcemap: mode !== 'production',
        outDir: "/mnt/c/Users/Aleksandr/Projects/snippet-ext/content",
        emptyOutDir: true,
        rollupOptions: {
            input: resolve(__dirname, "src/entries/content/index.ts"),
            output: {
                format: "iife",
                entryFileNames: "index.js",
            },
        },
    },
}));
