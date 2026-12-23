import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Regroupe toutes les dépendances node_modules dans un fichier "vendor.js"
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      },
    },
  },
})
