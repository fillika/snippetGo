import { defineConfig } from "vite";
import { resolve } from "path";
import { viteStaticCopy } from "vite-plugin-static-copy";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
            "@shared": resolve(__dirname, "src/shared"),
            "@widgets": resolve(__dirname, "src/widgets"),
        },
    },
    build: {
        minify: false,
        sourcemap: true,
        outDir: "/mnt/c/Users/Aleksandr/Projects/snippet-ext",
        emptyOutDir: true,
        rollupOptions: {
            input: {
                background: resolve(__dirname, "src/entries/background/index.ts"),
                content: resolve(__dirname, "src/entries/content/index.ts"),
                popup: resolve(__dirname, "src/entries/popup/index.html")
            },
            output: {
                entryFileNames: "[name]/index.js",
                chunkFileNames: "chunks/[name].js",
                assetFileNames: "assets/[name].[ext]"
            }
        }
    },
    plugins: [
        viteStaticCopy({
            targets: [
                {
                    src: "manifest.json",
                    dest: "."
                },
            ]
        }),
        vue(),
        tailwindcss(),
    ]
});
