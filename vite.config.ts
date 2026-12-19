import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: [
          "import",
          "legacy-js-api",
          "if-function",
          "global-builtin",
          "color-functions",
        ],
      },
    },
  },
});
