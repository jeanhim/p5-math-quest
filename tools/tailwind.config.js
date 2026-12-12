// Tailwind 預編譯設定（取代執行時 Play CDN）。
// 由 GitHub Actions「Build Tailwind CSS」自動輸出 assets/tailwind.css，部署仍為純靜態、無需 build。
// 新增 HTML／JS／JSON 內嘅 Tailwind class 後，推送即會自動重新編譯。
module.exports = {
  content: [
    "./index.html",
    "./assets/engine.js",
    "./minigames/**/*.js",
    "./data/**/*.json",
    "./data/**/*.js"
  ],
  theme: { extend: {} },
  plugins: []
};
