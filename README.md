# 🦋 互動蝴蝶籠 Butterfly Conservatory

零外部硬體需求、純瀏覽器運行的跨屏互動立體花房蝴蝶籠，支援電腦大屏展示＋手機掃碼 3D 養蝶道具箱即時連動。

- **⚡ Cloudflare Workers 正式版（推薦）**：https://butterfly.kantylee.workers.dev/
- **📱 手機 3D 養蝶道具箱**：https://butterfly.kantylee.workers.dev/jar
- **🌐 GitHub Pages 純靜態 P2P 版**：https://kantylee.github.io/butterfly/

## 核心特色
- **12 種世界名蝶與夢幻夜蛾**：大藍閃蝶、光明女神閃蝶、亞歷山大鳥翼鳳蝶、琉璃翠鳳蝶、藍鳳蝶、帝王蝶、枯葉蝶（合翅枯葉偽裝！）、透翅蝶（半透明水晶翅）、大白斑蝶、日落太陽蛾（流動彩虹鱗粉）、月亮蛾（翡翠雙長飄尾夜飛）、皇蛾。
- **鮮明日夜花房生態**：☀️ 陽光熱帶花房由日行名蝶吸蜜起舞、在礦物水窪吸水；🌙 夢幻月光花谷時日行蝶收翅安睡（枯葉蝶隱身成枯葉），換月亮蛾與皇蛾在月光流螢間展開巨翼夜飛。
- **2 分鐘療癒變態生命週期**：葉片毛毛蟲啃葉成長 → 枝條下倒掛翡翠金點垂蛹（Chrysalis）→ 破蛹羽化晾乾翅膀 → 振翅高飛並刷新翼展紀錄（mm）。
- **💃 群蝶螺旋共舞**：一鍵號召全場蝴蝶圍繞中央花叢跳起螺旋求偶雙飛舞，飄灑閃爍鱗粉與花瓣。
- **🧰 3D 養蝶道具箱**：傾斜傾倒 5 款花蜜／果香／礦物露水、👆 指尖停棲板（蝴蝶飛來停在指尖開合翅膀）、🍃 微風花扇（吹起花瓣與枯葉蝶現形，支援搖晃手機）、💦 晨露細霧花灑（前景玻璃水珠＋加速羽化），搭配統一零依賴程序化音效引擎 `JarAudioEngine`。
- **三環境自適應連線**：同頁內嵌（`postMessage`＋`BroadcastChannel`）、Cloudflare Workers Durable Objects WebSocket、GitHub Pages WebRTC P2P、本機 `python3 server.py` 區網 SSE。
- **中／英雙語即時切換 (`🌐 EN` / `🌐 中文`)**，且 Three.js 與 PeerJS 全面自託管於 `./vendor/`。

## 本機試玩
```bash
python3 server.py
```
開啟 `http://localhost:8000` 即可體驗。
