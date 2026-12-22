# 高師大紙模型世界

國立高雄師範大學和平校區（含師大附中）的立體紙模型校園。每棟建築都依實際位置擺放，可以帶著學生在校園裡散步。

**線上體驗：<https://nknuchatgpt-creator.github.io/nknu-world/>**

![高師大紙模型世界：行政大樓、圓環廣場與校門](preview.jpg)

## 操作方式

- **方向鍵 / WASD**：在校園裡走動
- **拖曳**：環顧四周
- **F 鍵**：把整個世界摺平，再重新立起來

網址後面可以加上參數換時段，例如 `?mood=golden`（黃昏金光）、`?mood=dusk`（傍晚）、`?mood=night`（夜晚）。

## 在自己的電腦上執行

這個頁面使用 ES module，直接雙擊 `index.html` 無法開啟，需要透過本機伺服器：

```bash
python -m http.server 8000
```

然後用瀏覽器開啟 <http://localhost:8000>。

## 資料與授權

- 校園配置來自 © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors，採 ODbL 授權。
- `lib/` 與 `harness.js` 來自 [papercraft](https://github.com/xikhar/papercraft)，採 MIT 授權，授權條款見 [LICENSE-papercraft.txt](LICENSE-papercraft.txt)。
- three.js 由 jsDelivr CDN 載入。
- 本作品為個人製作，並非國立高雄師範大學官方網站。
