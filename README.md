# 九龍港式茶餐廳 · 短片製作

一個用程式化流程製作的 44 秒短片：分鏡 → 畫面 → 配音 → 音效 → 字幕 → 合成。

## 作品

`deliverables/九龍港式茶餐廳.mp4` — 44.4s / 1280×720 / 30fps / H.264 + AAC

## 故事

九龍一間老字號港式茶餐廳。開門、拆帳單、師傅問叫貨、房東上門談續租。
一個普通工作日早上，講一間小店面對的現實。

## 技術架構

```
storyboard.js   分鏡表（唯一的內容來源：景別、畫面描述、台詞、音效、時長）
make-sfx.js     用 ffmpeg lavfi 程序生成音效（零版權素材）
build.js        組裝：每鏡 → 片段 → 拼接 → 疊字幕 + 混音
server.js       本地預覽靜態伺服器
```

## 環境需求

- Node.js 18+
- ffmpeg（含 libx264 / libass）

```bash
# ffmpeg 可透過 npm 取得（本專案用此法，因為 macOS 未裝 Homebrew）
npm install ffmpeg-static
cp node_modules/ffmpeg-static/ffmpeg ./ffmpeg && chmod +x ./ffmpeg
```

## 使用

```bash
node make-sfx.js    # 生成音效
node build.js       # 輸出 build/final.mp4
```

## 配音

用 macOS 內建 `say` 合成，語音分工：

| 角色 | 語音 | 語言 |
|---|---|---|
| 張老闆 | Meijia | 台灣國語（台語腔） |
| 港仔師傅 | Sinji | 香港粵語 |
| 房東 | Sinji | 香港粵語 |

改台詞直接改 `storyboard.js` 的 `text` 欄位，重跑 `build.js` 即可。

## 實作筆記（踩過的坑）

1. **ASS 字幕時間格式必須是 `H:MM:SS.cc`** — 用厘秒整數會靜默失敗，字幕完全不出現
2. **字體要填族名**（`Hiragino Sans GB`），填完整路徑會導致渲染失敗
3. **濾鏡鏈標籤後需 `;` 分隔** — ffmpeg 6 對多輸入流編號有歧義，拆成兩步（先拼音軌再疊字幕）最穩
4. **片段必須 `apad,atrim=0:d` 鎖死時長** — 否則 `-shortest` 會按語音長度截短畫面

## 目錄

```
storyboard.js       分鏡定義
build.js            合成主程式
make-sfx.js         音效生成
deliverables/       成品
```

## 授權

畫面由 AI 生成，音效由程式合成，無第三方素材。
