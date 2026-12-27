# tw-car-tax 接手紀錄

## 交付狀態（待 GH 發布員統一建倉發布）

- **目前狀態**：**待 GH 發布員統一建倉發布**（本機 `v001 · Beta` 已實作、驗收通過並完成本機 Git 提交，未執行任何 `gh` / `git push` / `publish-app`）。
- **地區分類**：**(A) 硬法規／硬格式地區限定 App**，`data-region="TW"`。
- **介面語系設定**：依 `(A)` 類硬地區限定條款，產品內文 UI 僅提供 `zh-TW` 與 `en`，其餘語系回退至 `en`（`zh-HK`/`zh-MO`/`zh-Hant` 回退至 `zh-TW`）。`tools/directory-names.json` 已填齊 18 語系簡短名稱並標註台灣／TW。
- **目標遠端與正式網址**：
  - GitHub 擁有者與儲存庫：`peterkuo/tw-car-tax`（公開儲存庫、`main` 根目錄啟用 GitHub Pages）
  - 預期正式網址：`https://peterkuo.github.io/tw-car-tax/`
  - 公開清單收錄建議：`data-region="TW"`、標記 `Beta`

## 目標與使用情境

- 專為台灣二手汽機車（自用小客車含客貨兩用、機車／大型重機、自用貨車，支援汽油、柴油、純電 EV）買賣過戶設計的稅費按日折算工具。
- 計算使用牌照稅（財政部《使用牌照稅法》第 6 條附表）與公路使用養護安全管理費／原燃料費（交通部公路局費額表），支援平年 365 天／閏年 366 天、過戶當日歸買方或歸賣方切換、電動車 2030/12/31 前免徵與法定馬力級距模擬、可複製明細與可分享 `#` 參數連結。

## 使用者已確認的偏好、專案例外及原因

- 方案 B 自動化批次產線：開工取鎖 → 自主完成高品質 80/20 MVP → 完整自動化驗收 → 標記 `v001 · Beta` → 登記 `catalog.mjs --add` → 本機 `git commit` → 釋鎖等待 GH 發布員統一建倉發布。
- `#language` 語系選單依 R100 收折於「？」說明頁頂端，守住 `390×844` 手機首屏空間；結果區放「複製結算明細」「分享試算結果」「重設」（Top-Layer Undo 復原）。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`、`app.js`、`locales.js`、`version.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`manifest.webmanifest`、`icons/app-{180,192,512}.png`、`offline.html`。
- `localStorage` 僅保存語系偏好（`tw-car-tax.language`）與最近試算輸入（`tw-car-tax.state.v1`），所有讀寫包在 `try/catch`；支援網址 `#` 參數載入。
- 版本管理：`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`。

## 單檔離線版產生與驗收、授權和素材來源

- 執行 `node tools/prepare-preview.mjs` 同步產生 `offline.html`（零外部 CDN、含完整 MIT `LICENSE`、保留 `#feedback` 與 `#moreApps` 唯二白名單外部連結）。
- 圖示由 `tools/icons.mjs` 程式繪製，無第三方圖片素材。

## 本機預覽、測試、建置及發布指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs tw-car-tax
node ../webapp-kit/tools/stability-smoke.mjs tw-car-tax
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目

- **已測項目**（皆於本機完成）：
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`（含所有共用檢核與台灣牌照稅／燃料費／閏年／電動車馬力單元測試）
  - `node ../webapp-kit/tools/stability-lint.mjs tw-car-tax`（0 error, 0 warn）
  - `node ../webapp-kit/tools/stability-smoke.mjs tw-car-tax`（5/5 無頭瀏覽器煙霧閘門通過）
  - `file://` 實開 `offline.html` 與雙視窗（1280×800 桌面 / 390×844 手機）幾何與 Hit-Test 檢核（詳見驗收紀錄）
- **實機待測項目**：iPhone Safari / Android Chrome 主畫面安裝實機檢視與 GH 上線後之 GoatCounter / 公開目錄同步核對（待 GH 發布員處理）。

## 已知限制與下一步

- 本版聚焦「自用車／個人機車／自用貨車」全年定額課徵之過戶按日折算；營業用小客車（每季徵收）與計程車（免徵燃料費）未列入主畫面車種，免責聲明與說明已載明適用範圍。
- 下一步：由 **GH 發布員** 單線排隊建立 `peterkuo/tw-car-tax`、推送 `main`、啟用 GitHub Pages、驗收正式站並投遞 `directory-queue`（標註 `data-region="TW"` 與 `Beta`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T09:38:13.402Z
- **GitHub 儲存庫**：https://github.com/peterkuo/tw-car-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/tw-car-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs tw-car-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
