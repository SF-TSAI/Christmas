# 🎄 平安夜的秘密房間（給女友的聖誕密室逃脫小品遊戲）

這是一個以你們的真實房間照片（蠟筆小新風格）製作的溫馨點擊解謎小遊戲！

## 📁 資料夾結構

```
給女友的小品遊戲/
├── index.html       # 電腦／一般瀏覽器版本
├── mobile.html      # 📱 手機專屬版（含觸控最佳化與「🔍 顯示可點擊位置」功能）
├── styles.css
├── mobile.css       # 手機專屬樣式
├── data.js          # 房間場景、熱區座標、謎題與回憶文字設定
├── game.js          # 遊戲引擎、音效、提示與雪花特效
└── assets/
    ├── scenes/      # 01_entrance.jpg ~ 10_living_room.jpg
    ├── memories/    # 放入你們的回憶動圖：memory_01.gif ~ memory_05.gif
    ├── music/       # 放入通關聖誕音樂：christmas.mp3
    └── videos/      # 放入隱藏彩蛋影片：video__01.mp4、video__02.mp4
```

## 📸 如何放入合照與影片

1. **回憶碎片 GIF**（放入 `assets/memories/`）：
   - `memory_01.gif`（解開「冷氣遙控器」時彈出，線索 ★ = `0`）
   - `memory_02.gif`（解開「五斗櫃抽屜」時彈出，線索 ♥ = `8`）
   - `memory_03.gif`（解開「浴室蒸汽鏡子」時彈出，線索 ❄ = `1`）
   - `memory_04.gif`（解開「書桌筆電」時彈出，線索 🔔 = `7`）
   - `memory_05.gif`（輸入大門密碼 `0817` 通關時彈出）
2. **聖誕背景音樂**（放入 `assets/music/`）：
   - `christmas.mp3`（通關結局與播放 `memory_05.gif` 時會自動循環播放）
3. **隱藏影片**（放入 `assets/videos/`）：
   - `video__01.mp4`（點擊 `04_bedroom` 床上的**粉紅豬**播放，標題：「愛睡覺的寶寶最可愛了！」）
   - `video__02.mp4`（點擊 `04_bedroom` 床上的**黃色小鴨**播放，標題：「還敢在睡覺時滑手機啊！」）
3. 打開 [data.js](data.js) 即可修改每張回憶的 `date`、`title`、`text`。
4. 打開 [index.html](index.html) 搜尋 `ending-letter` 即可修改最後通關的聖誕告白信內容。

## ▶️ 如何遊玩

直接用瀏覽器雙擊開啟 `index.html` 即可遊玩（支援電腦與手機直式螢幕）！
若要在區網或線上分享給女友玩，也可以直接放到 GitHub Pages / Vercel / Cloudflare Pages 上。
