# 米契爾的AIGC — 個人影音作品集與短片放映室

純靜態前端網站（HTML / CSS / Vanilla JS），無需後端資料庫即可部署到免費空間。

## 檔案結構
- `index.html`：網站主結構（含繁體中文 SEO meta 與無障礙標籤）
- `styles.css`：暖黑電影放映室風格設計系統與響應式排版
- `app.js`：作品篩選、搜尋、排序、暗房放映燈箱、本機影片上傳預覽、YouTube / Vimeo / MP4 連結嵌入與 JSON 匯出／匯入
- `assets/`：首屏與範例影片封面圖

## 影片如何永久放到網路上？
靜態網站本身不適合直接把大容量 MP4 塞進程式碼倉庫。建議兩種最省錢的做法：
1. **YouTube / Vimeo（免費最簡單）**
   - 上傳影片（不想被搜尋到可設為「不公開」）
   - 點擊網站上的「新增影片」→「嵌入 YouTube / 網址」貼上連結即可。
2. **Cloudflare R2（無播放器介面、適合自訂 `<video>` 電影感放映）**
   - 免費額度 10GB 儲存空間、免流量費
   - 取得公開 `.mp4` 網址後，同樣貼到「嵌入網址」模式即可。

## 免費部署方式
- **GitHub Pages**：建立 GitHub Repo → 上傳整個資料夾 → Settings → Pages → 選擇 `main` 分支根目錄。
- **Vercel / Cloudflare Pages / Netlify**：將資料夾拖曳上傳，或連結 GitHub Repo，即可自動取得 HTTPS 網址並支援綁定自訂網域。
