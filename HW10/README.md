# NMIXX Discography CLI & Web ✦

本專案將第九週託管於 **Cloudflare Pages** 的 NMIXX 歷年作品集靜態網站（`public/`），進一步封裝為可透過終端機執行的 **Node.js 命令列套件（CLI Package）**。透過「資料與畫面分離」的架構，CLI 工具與網頁前端共用同一份 `albums.json` 資料庫，並可同時部署於 Cloudflare Pages 與發布至 npm Registry。

---

## ✨ 專案特色

* **雙棲架構共存**：保留 `public/` 靜態網站供 Cloudflare Pages 全球託管，同時透過 `bin/cli.js` 提供終端機指令操作。
* **零外部執行依賴**：CLI 僅使用 Node.js 內建模組（`fs`、`path`、`http`、`url`），安裝與 `npx` 執行速度快。
* **完整 CLI 功能**：支援列出歷年專輯曲目、今日隨機推歌、關鍵字搜尋，以及一鍵啟動本機網頁預覽伺服器。

---

## 📂 專案結構

```text
nmixx-discography/
├── package.json              # 套件設定、CLI 指令註冊與打包白名單
├── README.md                 # 專案與打包流程說明文件
├── bin/
│   └── cli.js                # Node.js 命令列程式進入點
└── public/                   # Cloudflare Pages 靜態網站與 CLI 共用資料庫
    ├── index.html            # 網頁骨架與多主題 CSS 樣式
    ├── app.js                # 前端搜尋、篩選、推歌與動態渲染邏輯
    ├── albums.json           # 專輯資料庫（曲目、MV、封面路徑、色票、Spotify ID）
    └── covers/               # 專輯封面圖檔目錄
```

---

## 🛠️ 將 Cloudflare 網站打包成 CLI 套件的實作步驟

### 步驟 1：建立 CLI 執行腳本 (`bin/cli.js`)

在專案根目錄建立 `bin/cli.js`，並於第一行加入 Shebang（`#!/usr/bin/env node`），讓作業系統識別此檔案需透過 Node.js 執行。透過 `import.meta.url` 取得套件安裝後的絕對路徑，確保在任何目錄執行指令都能正確讀取 `../public/albums.json`：

```javascript
#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const albumsPath = path.join(publicDir, 'albums.json');
// ... 處理 list、random、search、serve 指令邏輯
```

### 步驟 2：設定 `package.json`

在 `package.json` 中加入三個核心設定，將專案轉換為可發布的 ES Module CLI 套件：

```json
{
  "name": "nmixx-discography-cli",
  "version": "1.0.1",
  "description": "NMIXX 歷年作品集命令列工具與網頁預覽套件",
  "type": "module",
  "bin": {
    "nmixx": "./bin/cli.js"
  },
  "files": [
    "bin",
    "public"
  ],
  "scripts": {
    "dev": "wrangler pages dev public",
    "deploy": "wrangler pages deploy public --project-name nmixx-discography"
  },
  "keywords": ["nmixx", "cli", "discography"],
  "license": "ISC",
  "devDependencies": {
    "wrangler": "^3.0.0"
  }
}
```

* **`"type": "module"`**：啟用 ES Module（`import` / `export`）。
* **`"bin"`**：註冊全域指令名稱 `nmixx`，並指向 `./bin/cli.js`。
* **`"files"`**：指定打包白名單，確保發布時只包含 `bin/` 與 `public/`（排除龐大的 `node_modules/`）。

### 步驟 3：本機測試與模擬打包

1. **本機全域連結測試**：
   ```bash
   npm link
   nmixx random
   ```
   *(測試完畢後可執行 `npm unlink -g nmixx-discography-cli` 解除連結)*

2. **預演打包內容（Dry Run）**：
   確認 `bin/cli.js` 與 `public/` 皆有被正確納入打包清單，避免因路徑錯誤或未存檔導致可執行檔遺漏：
   ```bash
   npm publish --dry-run
   ```

### 步驟 4：發布至 npm Registry

1. **開啟雙重驗證（2FA）**：前往 [npmjs.com](https://www.npmjs.com/) 帳號設定頁面啟用 2FA（npm 強制要求發布者開啟雙重驗證）。
2. **登入帳號**：
   ```bash
   npm login
   ```
3. **正式發布**（帶入驗證器 App 的 6 位數動態密碼）：
   ```bash
   npm publish --access public --otp=你的6位數驗證碼
   ```

---

## 🚀 使用方式 (CLI Usage)

### 免安裝直接執行（透過 `npx`）

```bash
npx nmixx-discography-cli@latest random
```

### 全域安裝後使用 `nmixx` 指令

```bash
npm install -g nmixx-discography-cli
```

安裝完成後，可在任意路徑的終端機執行以下指令：

| 指令 | 說明 |
| :--- | :--- |
| `nmixx list` | 列出 2022 至 2026 年所有專輯與完整曲目 |
| `nmixx random` | 隨機推薦一首 NMIXX 歌曲與官方 MV 連結 |
| `nmixx search <關鍵字>` | 搜尋專輯名稱或歌曲（例如：`nmixx search DASH`） |
| `nmixx serve [埠號]` | 啟動內建本機 HTTP 伺服器預覽網頁（預設埠號 `8788`） |

---

## 🔄 後續維護與版本更新

### 更新 npm 套件版本
當 `public/albums.json` 新增專輯或修改 `bin/cli.js` 後，需遞增版號才能重新發布至 npm：

```bash
npm version patch
npm publish --otp=你的6位數驗證碼
```

### 同步更新 Cloudflare Pages 網站
由於專案根目錄仍保留 `package.json` 的部署腳本，且靜態檔案皆位於 `public/` 中，網站部署不受 CLI 檔案影響：

* **CLI 部署**：執行 `npm run deploy`
* **GitHub 自動部署**：將變更推送（Push）至 GitHub，Cloudflare Pages 會自動讀取 `public` 目錄完成更新。
