# sssh16th301

這是 `https://vanix.github.io/sssh16th301/` 的完整靜態版本（Full Site Export 匯出，所有資源都在這個資料夾內）。

## 內容

- `index.html`：網站首頁
- `f2c-sw.js`：Service Worker，把原本 Framer CDN 的請求導向本機 `assets/`
- `assets/`：圖片、字型、CSS、JS（465 個檔案，約 32 MB）
- `.nojekyll`：避免 GitHub Pages 用 Jekyll 處理這個資料夾

## 重要

- **一定要用 HTTP/HTTPS 開啟**，不要直接雙擊 `index.html`。`file://` 無法註冊 Service Worker，頁面會不完整。
- 這個版本已針對 `/sssh16th301/` 子路徑修正：
  - Service Worker 註冊路徑改為相對路徑 `./f2c-sw.js`
  - Service Worker 內的本機資源路徑改用 `self.registration.scope`
  - 所有 `.mjs` 已改名為 `.js`，避免主機把 `.mjs` 當成 `text/plain` 而拒絕載入模組
  - `canonical` / `og:url` 已改成 `https://vanix.github.io/sssh16th301/`
  - `<html>` 已加上 `lang="zh-Hant"`
  - `index.html` 末尾加了一小段 script，把照片牆內絕對定位的照片水平置中，讓左右留白相等（Framer 匯出的照片是用固定 px 座標，遇到不同螢幕寬度會偏一邊）
  - `index.html` 內另有一段 style，把照片卡片改成白色拍立得底片（白框＋柔和陰影），並隱藏框內的編號／標題文字，只留下照片與下方白邊
  - Service Worker 會攔截 Framer 編輯列對 `/assets/framer.com/edit/` 的探測請求並回傳空 JSON，避免 console 出現 404
- 如果之後重新從 Framer 匯出，這些修正不會自動套用，需要重做。

## 部署

### 方法 A：用 Git（建議，因為有 468 個檔案）

```bash
git init
git add .
git commit -m "Add sssh16th301 site"
git branch -M main
git remote add origin https://github.com/vanix/sssh16th301.git
git push -u origin main
```

再到 GitHub repo → **Settings → Pages**：
- Source：`Deploy from a branch`
- Branch：`main`，資料夾：`/ (root)`
- 按 **Save**

### 方法 B：GitHub 網頁上傳

1. 建立 **Public** repo，名稱 `sssh16th301`
2. **Add file → Upload files**
3. 把 `index.html`、`f2c-sw.js`、`.nojekyll` 和整個 `assets/` 資料夾拖上去
4. Commit，然後到 **Settings → Pages** 啟用 `main` / `(root)`

> 468 個檔案用網頁上傳會很慢，建議用 Git 或 GitHub Desktop。

## 本機測試結果

以 `http://localhost:8124/sssh16th301/` 模擬 GitHub Pages 子路徑：

- 頁面正常顯示，標題與內容正確
- Service Worker 已啟用，scope 為 `/sssh16th301/`
- 0 個 console error、0 個 4xx/5xx
- 點照片可正常載入本機大圖
- 遠端 module chunk 由 Service Worker 接手（`workerStart > 0`）
- 照片牆 30 張卡片皆為白底、統一陰影，框內文字已隱藏，左右留白相等

## 網址

<https://vanix.github.io/sssh16th301/>
