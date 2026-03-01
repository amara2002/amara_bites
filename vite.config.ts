import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // This enables the v4 engine
  ],
  resolve: {
    alias: {
      // This allows the "@/" imports to work correctly
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
