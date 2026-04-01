import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react({
      babel: {
        compact: true, // Forces compact output for large files
      },
    }),
  ],
  cacheDir: ".vite-cache",
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-chartjs-2",
      "chart.js",
      "chartjs-plugin-datalabels",
      "react-router-dom",
      "react-redux",
    ],
  },
  // server: {
  //   port: 5173,
  //   host: true, // Ensures accessibility on localhost
  // },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
