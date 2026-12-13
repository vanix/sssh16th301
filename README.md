# sssh16th301

`https://vanix.github.io/sssh16th301/` 的原始碼：一頁手寫的靜態班級影像誌，沒有 Framer runtime、沒有建置步驟，推到 GitHub 就直接上線。

## 內容

- `index.html`：整頁的 HTML + CSS + 少量 JavaScript（燈箱），直接開啟即可
- `assets/photos/`：大圖（最長邊 1600px），燈箱使用
- `assets/photos/thumbs/`：縮圖（最長邊 720px），高解析與平板使用
- `assets/photos/thumbs-sm/`：小縮圖（最長邊 360px），手機會自動選這張，省流量
- `assets/fonts.gstatic.com/s/greatvibes/`：英文手寫字體 Great Vibes（本地檔案）
- `assets/site/`：favicon
- `tools/build_gallery.py`：把一個資料夾的照片轉成照片牆區塊，並更新頁面上的照片數量
- `.nojekyll`：避免 GitHub Pages 用 Jekyll 處理這個資料夾

## 新增／更換照片

1. 把照片（jpg / png / webp / gif / bmp / tif / heic）放進桌面的 `photo` 資料夾（或任何資料夾）。
2. 執行：

   ```bash
   python tools/build_gallery.py
   # 或指定資料夾
   python tools/build_gallery.py --source "C:\path\to\photos"
   ```

3. 腳本會：
   - 自動轉正、壓縮，產生 `assets/photos/photo-01.jpg`… 與 `assets/photos/thumbs/photo-01.jpg`…
   - 依檔名自然排序（`IMG_2` 會在 `IMG_10` 前面）
   - 重新產生 `index.html` 裡 `<!-- gallery:start -->` … `<!-- gallery:end -->` 之間的照片牆（不會重複）

4. 進 Git 提交並推上 `main`，GitHub Pages 會自動更新。

需求：Python 3 與 Pillow（`pip install pillow`）。

iPhone 的 HEIC 照片需加裝 `pillow-heif`（`pip install pillow-heif`），腳本會自動轉正並輸出成 JPG；沒安裝時 HEIC 會被略過。

照片會以拍立得樣式（白框＋陰影＋微傾斜）呈現，每張卡片以不同節奏上下漂浮；只有靠近目前畫面（前後 240px）的卡片才會播放漂浮動畫，其餘暫停，照片一多也不會拖慢捲動。系統開啟「減少動態效果」時會自動停用漂浮。手機與一般螢幕會透過 `srcset` 自動挑較小的縮圖。桌機 3 欄、平板 2 欄、手機 2 欄；點擊或按 Enter 可放大，方向鍵切換、Esc 關閉，放大時會先預載前後各一張。

## 設計

- 粉色背景 `#f2cee4`、薄荷綠區塊 `#c8f5dd`、紫色標題 `#8f397c` / `#9e4383`
- 中文使用系統字體（Noto Sans TC / PingFang TC / Microsoft JhengHei），英文手寫體 Great Vibes 為本地字型
- 所有資源使用相對路徑，可直接放在 GitHub Pages 的子路徑 `/sssh16th301/`
- 沒有 Service Worker、沒有 CDN 請求；頁面只載入自己 repo 內的檔案

## 部署

```bash
git add .
git commit -m "Update photos"
git push
```

GitHub repo → **Settings → Pages**：
- Source：`Deploy from a branch`
- Branch：`main`，資料夾：`/ (root)`
- 按 **Save**

## 網址

<https://vanix.github.io/sssh16th301/>

## 另一個風格：neo/（青春平面拼貼風）

`neo/` 是獨立的新版頁面，與根目錄的拍立得相簿並存，互不影響（根目錄 `index.html` 沒有被改動）。

- `neo/index.html`：Tailwind CSS（CDN）+ 原生 JS 的單頁照片牆
- `neo/style.css`：硬邊陰影、膠帶／貼紙、跑馬燈與進場動畫
- `neo/photos.js`：184 張照片的清單（編號、拍攝日期、長寬比、各尺寸路徑）
- `neo/script.js`：卡片渲染、燈箱與鍵盤操作

照片沿用 `assets/photos/` 裡已壓好的三種尺寸，卡片透過 `srcset` 自動挑選（手機會用小縮圖），全部都是 `loading="lazy"`。

`neo/photos.js` 的每筆資料長這樣：

```js
{ n: 4, title: '2026.04.19', w: 720, h: 405, sw: 360 }
```

- `n`：對應 `assets/photos/photo-004.jpg`、`thumbs/`、`thumbs-sm/`
- `title`：拍攝日期（從 EXIF 讀取）；留空會顯示「未標日期」並排到最後
- `w` / `h` / `sw`：縮圖尺寸，用來預留長寬比、產生 `srcset`

卡片會依拍攝日期「新 → 舊」排序（`neo/script.js` 的 `SORT_BY_DATE`，改成 `false` 就回到檔名順序）。沒有 caption、沒有分類，所以燈箱只顯示日期，篩選列會自動隱藏；之後若幫照片加上 `category`，分類按鈕會自己出現。

要換成自己的照片，可以直接改 `neo/photos.js` 的 `raw` 陣列，或給每筆資料 `url`／`small`／`full`／`srcset` 指定路徑（例如 `../assets/photos/photo-001.jpg`）。

網址：<https://vanix.github.io/sssh16th301/neo/>
