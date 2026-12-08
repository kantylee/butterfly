# 互動蝴蝶籠 Butterfly Conservatory

放在螢幕上養一整個花房的蝴蝶。電腦開主畫面，手機掃碼就會變成 3D 花蜜道具箱，可以倒花蜜、伸手指讓蝴蝶停上來，或搖手機吹起一陣微風。

- 線上試玩：https://butterfly.kantylee.workers.dev/
- 手機道具箱：https://butterfly.kantylee.workers.dev/jar
- 備用入口（GitHub Pages）：https://kantylee.github.io/butterfly/

## 裡面有什麼好玩的

- **真的從蟲卵開始養**：開局缸裡沒有成蝶，得看著葉片上的卵孵成毛毛蟲啃葉子、倒掛結成帶金點的翡翠蛹，最後破蛹晾乾翅膀飛起來；還有機會孵出稀有的黃金／星塵變異個體。
- **12 種日夜蝶蛾**：白天是藍閃蝶、枯葉蝶（合翅會偽裝成枯葉）、透翅蝶等在陽光花房吸蜜並在礦物水窪吸水；切到夜晚換月亮蛾和皇蛾在月光花叢飛出來。
- **跨屏小互動**：除了手機倒 5 款花蜜露水和噴晨露加速羽化，還能叫蝴蝶停在指尖開合翅膀、一鍵看牠們跳螺旋求偶舞，並記錄每隻破蛹的翼展圖鑑（`X / 12`）。

## 怎麼跑起來

打開上方連結就能直接玩，電腦端側邊也有內嵌 3D 道具箱抽屜，支援中／英文即時切換；同一套程式碼同時相容 Cloudflare Workers（WebSocket）與 GitHub Pages（WebRTC P2P）。

想在本機改程式的話：

```bash
python3 server.py
```

## 同系列生態缸

[魚缸 Aquarium](https://github.com/kantylee/aquarium) · [爬蟲 Terrarium](https://github.com/kantylee/terrarium) · [鳥舍 Aviary](https://github.com/kantylee/aviary) · [甲蟲 Beetle](https://github.com/kantylee/beetle) · **蝴蝶 Butterfly**
