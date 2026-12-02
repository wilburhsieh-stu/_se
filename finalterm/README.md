# NMIXX Discography 歷年作品集 ✦

這是一個專為 **NMIXX** 打造的互動式歷年作品展示網站，完整收錄從 2022 年出道作《AD MARE》至 2026 年最新專輯《Strange Muse》的曲目、概念介紹、官方 MV 與 Spotify 試聽功能。

專案採用**資料與畫面分離**的輕量架構，無需任何前端框架即可在 Cloudflare Pages 上快速部署與運行。

## ✨ 專案特色 (Features)

- 🎨 **專輯專屬視覺風格**：每張專輯卡片皆依據官方封面色調量身打造獨立配色與玻璃擬物化 (Glassmorphism) 質感，點擊卡片上的 **「🎨 套用背景」** 更可一鍵切換整頁動態漸層氛圍。
- 💿 **完整收錄與封面展示**：涵蓋 2022 至 2026 年共 11 張作品，顯示專輯類型、發行日期、概念簡介、封面圖（含無圖時的自動替代顯示）與主打歌 `TITLE` 標記。
- 🔍 **即時搜尋與年份篩選**：支援以關鍵字即時搜尋專輯或歌曲名稱，並可透過年份按鈕快速過濾作品。
- 🎲 **今日隨機推歌**：隨機抽取一首 NMIXX 歌曲，自動將網頁背景切換為該專輯色調，並提供官方 MV 或 Spotify 搜尋連結。
- 🎬 **精選官方 MV 連結**：內建 16 首指定曲目的 YouTube 官方 MV 直達按鈕。
- 🎧 **延遲載入 Spotify 播放器**：支援點擊展開 Spotify 內嵌播放器（Lazy-load），避免頁面初次載入過多 iframe 造成效能負擔。
- 📱 **響應式設計 (RWD)**：完整適配電腦、平板與手機螢幕。

## 🛠️ 技術堆疊 (Tech Stack)

- **前端**：HTML5、CSS3（CSS Variables、動態漸層、Backdrop Filter）、Vanilla JavaScript（Fetch API）
- **資料管理**：JSON (`albums.json`)
- **託管與部署**：[Cloudflare Pages](https://pages.cloudflare.com/)、Wrangler CLI

## 📂 專案結構 (Project Structure)

```text
nmixx-discography/
├── package.json              # npm 專案設定與 Wrangler 腳本
├── README.md                 # 專案說明文件
└── public/                   # 部署至 Cloudflare Pages 的靜態目錄
    ├── index.html            # 網頁骨架與樣式表
    ├── app.js                # 搜尋、篩選、推歌、主題切換與渲染邏輯
    ├── albums.json           # 專輯資料庫（曲目、MV、色票、Spotify ID）
    └── covers/               # 專輯封面圖檔目錄
        ├── strange-muse.png
        ├── heavy-serenade.png
        ├── blue-valentine.png
        ├── fe3o4-forward.png
        ├── fe3o4-stick-out.png
        ├── fe3o4-break.png
        ├── midsummer.png
        ├── expergo.png
        ├── entwurf.png
        └── ad-mare.png
```

## 📝 如何新增或維護專輯資料

未來 NMIXX 發行新作品時，無須修改 HTML 或 JavaScript，只要依照以下步驟更新資料即可：

1. 將新專輯封面圖片放入 `public/covers/` 資料夾中。
2. 開啟 `public/albums.json`，在陣列最上方新增一筆專輯物件（包含 `title`、`year`、`date`、`type`、`cover`、`concept`、`spotifyId`、`theme` 色票與 `tracks` 曲目列表）。
3. 若歌曲有官方 MV，在該曲目物件中加入 `"mv": "YouTube 網址"`；若要啟用內嵌播放器，在 `spotifyId` 填入 Spotify 專輯網址 `album/` 後方的 ID 字串。

## 🚀 本地端開發與測試 (Local Development)

> **注意**：由於專案使用 `fetch('./albums.json')` 讀取資料，請勿直接雙擊開啟 `index.html`（會受瀏覽器 CORS 政策限制），請透過本機伺服器預覽。

1. **安裝依賴套件**
   ```bash
   npm install
   ```

2. **啟動本機測試伺服器**
   ```bash
   npm run dev
   ```

*Deployed on Cloudflare Pages ✦*
