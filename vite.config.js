import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Vite 配置:集成 React 插件与 PWA 自动生成
// base 设为仓库名,适配 GitHub Pages 子路径部署(https://lagexu1asi.github.io/what-to-exercise/)
export default defineConfig({
  base: "/what-to-exercise/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-192.png", "icon-512.png", "apple-touch-icon.png"],
      manifest: {
        name: "今天练什么",
        short_name: "今天练什么",
        description: "每日锻炼训练计划与体重记录",
        theme_color: "#2D6A4F",
        background_color: "#F4F7F5",
        display: "standalone",
        orientation: "portrait",
        start_url: "./",
        scope: "./",
        lang: "zh-CN",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: {
    host: true,
  },
});
