# 素材接入说明（新春挂福树）

> 当前是 **emoji 占位模式**，代码可直接运行。图片放好后改 `utils/config.js` 两个开关即可切换，无需改页面代码。

## 一、挂饰图（最重要）

- 目录：`assets/items/`
- 命名：**严格用下表文件名**（等于挂饰 id），如 `hongbao.png`
- 规格：**256×256 px，PNG 透明底**，主体居中、四周留 8% 安全边
- 体积：单张 ≤ 30KB（整包上限 2MB，54 张建议总量 ≤ 1.2MB）
- 风格建议：圆润厚涂 / 微立体，红金主色，带 1~2px 深色描边（挂在深红背景上更清晰）
- 动效挂饰（角标「动效」）：先给静态图；要动起来再换 6~8 帧序列或 APNG，代码侧再加播放逻辑
- 鎏金挂饰（角标「鎏金」）：额外做金色描边/闪光版，文件名不变

共 **54** 张：

| # | 文件名 | 名称 | 分类 | emoji 占位 | 角标 |
|---|---|---|---|---|---|
| 1 | hongbao.png | 红包 | 热门 | 🧧 | - |
| 2 | denglong.png | 红灯笼 | 热门 | 🏮 | - |
| 3 | bianpao.png | 鞭炮 | 热门 | 🧨 | 动效 |
| 4 | yanhua.png | 烟花 | 热门 | 🎆 | 动效 |
| 5 | jiaozi.png | 饺子 | 热门 | 🥟 | - |
| 6 | nianye.png | 年夜饭 | 热门 | 🍲 | - |
| 7 | chunwan.png | 看春晚 | 热门 | 📺 | - |
| 8 | caishen.png | 财神到 | 热门 | 🤑 | 鎏金 |
| 9 | yasui.png | 压岁钱 | 热门 | 💰 | - |
| 10 | niangao.png | 年糕 | 热门 | 🍡 | - |
| 11 | jianfei.png | 年后减肥 | 玩梗 | 🏃 | - |
| 12 | shenwen.png | 亲戚审问 | 玩梗 | 😅 | - |
| 13 | cuihun.png | 被催婚 | 玩梗 | 💍 | - |
| 14 | nianzhong.png | 年终奖 | 玩梗 | 💸 | - |
| 15 | shangan.png | 一定上岸 | 玩梗 | 🎯 | - |
| 16 | majiang.png | 三缺一 | 玩梗 | 🀄 | - |
| 17 | dianzan.png | 点赞之交 | 玩梗 | 👍 | - |
| 18 | kpi.png | 新年KPI | 玩梗 | 📈 | - |
| 19 | tuodan.png | 脱单符 | 玩梗 | 💘 | - |
| 20 | jiaban.png | 拒绝加班 | 玩梗 | 🛌 | - |
| 21 | jinli.png | 锦鲤 | 好运 | 🐟 | 动效 |
| 22 | kaoshi.png | 逢考必过 | 好运 | 📚 | - |
| 23 | shengzhi.png | 升职加薪 | 好运 | 🚀 | - |
| 24 | pingan.png | 岁岁平安 | 好运 | 🍎 | - |
| 25 | jixiang.png | 大吉大利 | 好运 | 🍊 | - |
| 26 | caiyun.png | 财运亨通 | 好运 | 💎 | 鎏金 |
| 27 | jiankang.png | 身体健康 | 好运 | 💪 | - |
| 28 | shunli.png | 万事顺遂 | 好运 | 🧿 | - |
| 29 | tuanyuan.png | 团团圆圆 | 好运 | 🥮 | - |
| 30 | yuanqi.png | 元气满满 | 好运 | ⚡ | - |
| 31 | chunlian.png | 写春联 | 经典 | 🖌️ | - |
| 32 | shousui.png | 守岁 | 经典 | 🕛 | - |
| 33 | bainian.png | 拜年 | 经典 | 🙇 | - |
| 34 | miaohui.png | 逛庙会 | 经典 | 🎪 | - |
| 35 | wushi.png | 舞狮 | 经典 | 🦁 | 动效 |
| 36 | longdeng.png | 龙灯 | 经典 | 🐉 | 鎏金 |
| 37 | tanghulu.png | 糖葫芦 | 经典 | 🍬 | - |
| 38 | tangyuan.png | 汤圆 | 经典 | ⚪ | - |
| 39 | tiefu.png | 贴福字 | 经典 | 📜 | - |
| 40 | zhongguojie.png | 中国结 | 经典 | 🎀 | - |
| 41 | fudai.png | 福袋 | 经典 | 👜 | - |
| 42 | xingxing.png | 许愿星 | 经典 | ⭐ | 动效 |
| 43 | yangbainian.png | 小羊拜年 | 热门 | 🐑 | 动效 |
| 44 | xiqiyangyang.png | 喜气羊羊 | 热门 | 🐑 | - |
| 45 | fayangcai.png | 发羊财 | 热门 | 🐑 | 鎏金 |
| 46 | sanyangkaitai.png | 三羊开泰 | 好运 | 🐏 | - |
| 47 | haoyunyangyang.png | 好运羊羊 | 好运 | 🐏 | 动效 |
| 48 | yangfanqihang.png | 羊帆起航 | 好运 | ⛵ | - |
| 49 | yangyangdeyi.png | 羊羊得意 | 玩梗 | 🐑 | - |
| 50 | yangmeituqi.png | 羊眉吐气 | 玩梗 | 🐏 | - |
| 51 | mieyoufannao.png | 咩有烦恼 | 玩梗 | 🐑 | - |
| 52 | yangniandaji.png | 羊年大吉 | 经典 | 🧧 | - |
| 53 | lingtouyang.png | 领头羊 | 经典 | 🐏 | - |
| 54 | yangguangcanlan.png | 羊光灿烂 | 经典 | ✨ | - |

## 二、树图

- 文件：`assets/tree/tree.png`
- 规格：**750×900 px，PNG 透明底**（树冠占上方约 80%，树干在下方 20%）
- 体积：≤ 300KB
- 注意：树冠留出挂饰空间，不要画太满（挂饰会按下方坐标覆盖上去）
- 风格建议：夜色深红背景 + 暖金灯光 + 少量雪/烟花点缀，与页面深红渐变衔接

### 挂饰落点坐标（相对树图区域的百分比）

| 槽位 | x% | y% |
|---|---|---|
| 1 | 43 | 54 |
| 2 | 57 | 54 |
| 3 | 30 | 54 |
| 4 | 70 | 54 |
| 5 | 18 | 54 |
| 6 | 82 | 54 |
| 7 | 50 | 49 |
| 8 | 37 | 49 |
| 9 | 63 | 49 |
| 10 | 24 | 49 |
| 11 | 76 | 49 |
| 12 | 44 | 43.5 |
| 13 | 56 | 43.5 |
| 14 | 31 | 43.5 |
| 15 | 69 | 43.5 |
| 16 | 50 | 38 |
| 17 | 37 | 38 |
| 18 | 63 | 38 |
| 19 | 44 | 32.5 |
| 20 | 56 | 32.5 |

> 树图与坐标不匹配时，改 `utils/library.js` 里的 `SLOTS` 数组（x/y 为百分比），保存即生效。

## 三、切换开关

```js
// utils/config.js
USE_ITEM_IMAGES: true,   // 挂饰改用 png（加载失败自动回退 emoji）
USE_TREE_IMAGE: true,    // 树改用 tree.png
```

建议顺序：先放树图 → 开 `USE_TREE_IMAGE` 看整体构图；再逐批放挂饰 → 开 `USE_ITEM_IMAGES`。

## 四、可选素材（有更好，没有不影响）

| 用途 | 路径 | 规格 |
|---|---|---|
| 分享封面 | `assets/share/cover.png` | 500×400（5:4），带标题文字 |
| 满树庆祝背景 | `assets/share/full.png` | 750×1000 |
| 鎏金特效光晕 | `assets/items/_gold_glow.png` | 256×256 半透明 |

## 五、命名不要踩的坑

1. 全部小写字母，不要中文/空格/大写（部分安卓机会读不到）
2. 不要用 `-` 或 `_` 开头做 id（`_gold_glow` 仅作装饰素材，不进挂饰表）
3. 换图时保持同名覆盖，避免旧图残留撑大包体
4. 单张超 100KB 会被开发者工具提示优化，先压再放
