#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

// 取得套件內部檔案的絕對路徑（確保全域安裝後也能正確讀取 public/）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const albumsPath = path.join(publicDir, 'albums.json');

const albums = JSON.parse(fs.readFileSync(albumsPath, 'utf-8'));
const args = process.argv.slice(2);
const command = args[0] || 'help';

switch (command) {
  case 'list': {
    console.log('\n✦ NMIXX 歷年作品集 (2022 - 2026) ✦\n');
    albums.forEach(album => {
      console.log(`[${album.year}] ${album.title} (${album.type}) - ${album.date}`);
      album.tracks.forEach(t => {
        const badge = t.isTitle ? ' [TITLE]' : '';
        console.log(`   • ${t.name}${badge}`);
      });
      console.log('');
    });
    break;
  }

  case 'random': {
    const allTracks = albums.flatMap(a =>
      a.tracks.map(t => ({ ...t, album: a.title, year: a.year }))
    );
    const pick = allTracks[Math.floor(Math.random() * allTracks.length)];
    console.log('\n🎲 今日隨機推歌：');
    console.log(`   歌曲：${pick.name}`);
    console.log(`   收錄於：《${pick.album}》 (${pick.year})`);
    if (pick.mv) console.log(`   官方 MV：${pick.mv}`);
    console.log('');
    break;
  }

  case 'search': {
    const keyword = args.slice(1).join(' ').toLowerCase();
    if (!keyword) {
      console.log('請輸入搜尋關鍵字，例如：nmixx search DASH');
      process.exit(1);
    }
    const results = albums.filter(
      a =>
        a.title.toLowerCase().includes(keyword) ||
        a.tracks.some(t => t.name.toLowerCase().includes(keyword))
    );
    if (results.length === 0) {
      console.log(`找不到包含「${keyword}」的專輯或歌曲。`);
    } else {
      console.log(`\n🔍 搜尋「${keyword}」的結果：\n`);
      results.forEach(a => {
        console.log(`• 《${a.title}》 (${a.date})`);
        a.tracks.forEach(t => console.log(`    - ${t.name}${t.isTitle ? ' [TITLE]' : ''}`));
      });
      console.log('');
    }
    break;
  }

  case 'serve': {
    const port = Number(args[1]) || 8788;
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.css': 'text/css; charset=utf-8'
    };

    const server = http.createServer((req, res) => {
      const safePath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
      const filePath = path.join(publicDir, safePath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });

    server.listen(port, () => {
      console.log(`🚀 NMIXX 作品集網頁已啟動：http://localhost:${port}`);
      console.log('按下 Ctrl + C 可關閉伺服器');
    });
    break;
  }

  default: {
    console.log(`
NMIXX Discography CLI 使用說明：

  nmixx list              列出所有歷年專輯與完整曲目
  nmixx random            隨機推薦一首 NMIXX 歌曲
  nmixx search <關鍵字>   搜尋專輯或歌曲名稱
  nmixx serve [埠號]      啟動本機網頁預覽伺服器（預設 8788）
`);
  }
}