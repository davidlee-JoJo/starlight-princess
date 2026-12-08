# 星願公主 · Starlight Princess

一款原創的 **八年養成物語**，向 1990 年代經典美少女養成遊戲致敬。  
純 HTML / CSS / JavaScript，無框架、無後端，開箱即玩。

### ▶ [線上遊玩](https://davidlee-jojo.github.io/starlight-princess/)

![星願公主標題畫面](assets/screenshots/title.jpg)

---

## 這是什麼？

流星墜落的那一夜，你在星丘上遇見了一個女孩。  
你替她取名、給她一個家，陪她走過八年、四十八個回合。  
她會成為女王、騎士、魔法師、藝術家，還是選擇一條平凡卻幸福的路？

本作保留經典養成遊戲的核心樂趣：**安排行程、累積能力、管理金錢與壓力、觸發事件、迎向多種結局**。  
所有角色、劇情與美術皆為原創，不使用《美少女夢工廠2》的角色、劇情、CG 或商標。

![遊戲主畫面](assets/screenshots/game.jpg)

---

## 遊戲特色

- **8 年 × 48 回合**的養成循環，每回合選擇一項活動。
- **9 項能力**：體力、智力、魅力、氣質、道德、武藝、魔法、家事、藝術。
- **壓力與心情**會影響學習效率，過度操勞還會生病。
- **20 種活動**：修養、工作、生活、社交四大類，部分活動需要能力或金錢解鎖。
- **15 個隨機事件**、**3 段星之碎片主線**、**3 次生日禮物**。
- **11 種結局**，包含隱藏的真結局與暗黑結局。
- **結局畫廊**：解鎖後可以隨時回顧。
- **自動存檔 / 繼續旅程 / 日誌 / 設定**。
- **WebAudio 即時合成**的音樂盒 BGM 與音效，不需要音檔。
- **桌機、平板、手機**響應式版面。
- 支援鍵盤操作、`prefers-reduced-motion` 與螢幕閱讀器。

![結局畫面](assets/screenshots/ending.jpg)

---

## 怎麼玩？

1. 點「新的旅程」，替星璃取名，並選擇一顆星辰的祝福。
2. 每回合從右側選擇一項活動：上課、打工、休息或社交。
3. 活動會改變能力、金錢、壓力與心情；壓力太高時她會生病。
4. 觸發事件時，做出選擇。有些選擇會影響隱藏的星之碎片。
5. 八年後，依最終能力、金錢與星之碎片決定結局。
6. 解鎖的結局會收藏在「結局畫廊」。

### 小提示

- 壓力過高會降低學習效率，記得安排休息。
- 打工可以賺錢，但會累積壓力。
- 星之碎片只會出現在主線事件中，總共有三枚。
- 真結局需要三枚碎片，以及足夠的力量與善良。
- 城堡舞會需要氣質；冒險者公會需要武藝；家庭教師需要智力。

---

## 11 種結局

| 結局 | 方向 |
|---|---|
| 星之女神 | 真結局：集齊三枚星之碎片，兼具力量與善良 |
| 星辰女王 | 魅力、氣質、智力兼具，並踏入王城社交圈 |
| 玫瑰王妃 | 魅力與氣質出眾 |
| 宮廷魔法師 | 魔法與智力達到高峰 |
| 白銀騎士團長 | 武藝與體力出眾 |
| 星夜畫家 | 藝術達到高峰 |
| 大賢者 | 智力達到頂峰 |
| 名門淑女 | 氣質與家事兼具 |
| 黃金商會會長 | 累積足夠財富與智慧 |
| 平凡幸福 | 沒有走上最耀眼的路，卻找到自己的幸福 |
| 暗夜女王 | 強大的魔法，配上沉入黑夜的道德 |

---

## 專案結構

```text
Project04/
├─ index.html
├─ css/
│  └─ style.css
├─ js/
│  ├─ data.js        # 能力、活動、事件、結局資料
│  ├─ audio.js       # WebAudio BGM 與音效
│  └─ game.js        # 遊戲主邏輯
├─ assets/
│  ├─ img/
│  │  ├─ portraits/  # 最終立繪 WebP（800x1000，透明背景）＋ SVG 備援
│  │  ├─ bg/         # 最終場景背景 WebP（1600x900）＋ SVG 備援
│  │  ├─ cg/         # 最終結局 CG WebP（1600x900）＋ SVG 備援
│  │  ├─ ui/         # 已去背、切圖、WebP 化的 UI 素材
│  │  └─ favicon.svg
│  └─ screenshots/   # README 用截圖
└─ tools/
   ├─ server.mjs            # 本機靜態伺服器
   ├─ check-assets.mjs      # 美術／參照／JS 語法檢查（npm test）
   ├─ process-final-art.mjs # 最終 PNG → WebP 轉檔
   ├─ inspect-art.mjs       # 產生美術聯絡表，方便檢查
   ├─ process-ui.mjs        # UI 素材去背、切圖、WebP 化
   ├─ make-placeholders.mjs # 產生 SVG 立繪佔位圖
   └─ make-backgrounds.mjs  # 產生 SVG 背景與結局 CG
```

---

## 本機執行

需要 Node.js 18+。

```bash
node tools/server.mjs
```

然後開啟：

```text
http://localhost:4173
```

也可以直接開啟 `index.html`，但部分瀏覽器會限制 `file://` 下的 `localStorage`，建議使用本機伺服器。

---

## 美術素材狀態

立繪、背景與結局 CG 的最終美術已整合完成：

- **立繪** 15 張（3 個成長階段 × 5 種心情），800×1000、透明背景 WebP。
- **背景** 8 張，1600×900 WebP。
- **結局 CG** 11 張，1600×900 WebP。
- UI 素材（Logo、分隔線、角落裝飾、圖示、星之碎片、紙紋）皆已去背、切圖與 WebP 優化。

遊戲預設載入最終 WebP 美術；找不到立繪時會自動退回同名的 SVG 佔位圖。
若要預覽原創 SVG 佔位美術，開啟 `index.html?art=svg`。

### 重新產生最終美術

原始 PNG 放在 `ART_SRC` 指定的資料夾（預設為本機的
`.gemini/antigravity/scratch/starlight-princess/assets/img`），執行：

```bash
npm run art
```

轉檔會輸出：

```text
assets/img/portraits/portrait_{child,teen,adult}_{neutral,happy,sad,angry,surprised}.webp
assets/img/bg/bg_{home_day,home_night,town,castle,forest,church,night,title}.webp
assets/img/cg/cg_{star_goddess,queen,princess,mage,knight,artist,scholar,lady,merchant,commoner,dark_queen}.webp
```

也可以設定環境變數指定其他來源：

```powershell
$env:ART_SRC="D:/art/starlight-princess/assets/img"; npm run art
```

---

## 技術重點

- **原生 `<dialog>`**：事件、設定、畫廊、確認框皆使用原生 modal，自帶焦點管理與 Esc 關閉。
- **View Transition 風格轉場**：場景以雙層背景交叉淡入，避免重繪閃爍。
- **WebAudio**：音樂盒 BGM 以排程器即時合成；音效同樣不依賴外部檔案。
- **localStorage**：自動存檔、手動存檔、結局畫廊、設定。
- **無障礙**：`aria-live` 對話區、鍵盤可操作的活動卡與分頁、`prefers-reduced-motion`、可見焦點樣式。
- **響應式**：三欄桌面、緊湊三欄平板、單欄手機。

---

## 開發工具

```bash
# 啟動本機伺服器
npm start

# 檢查美術檔案、尺寸、透明度、參照與 JS 語法
npm test

# 最終 PNG → WebP（需要 sharp）
npm run art

# 產生立繪／背景／CG 聯絡表（輸出到 assets/img/_inspect/）
node tools/inspect-art.mjs

# 重新處理 UI 素材（需要 sharp）
node tools/process-ui.mjs

# 重新產生 SVG 立繪
node tools/make-placeholders.mjs

# 重新產生 SVG 背景與結局 CG
node tools/make-backgrounds.mjs
```

---

## 聲明

本專案為個人原創的致敬作品，僅供學習與娛樂。  
不使用《美少女夢工廠2》的角色、劇情、CG、Logo 或商標。  
遊戲中的角色「星璃」、世界觀「艾斯特利亞」、劇情與美術皆為原創。
