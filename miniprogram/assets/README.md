# 素材接入说明（新春挂福树）

> 当前 **54 / 93 个挂饰有图**（webp），其余 39 个自动回退 emoji，两种混用不会破图。
> 开关在 `utils/config.js`：`USE_ITEM_IMAGES` / `USE_TREE_IMAGE`。

## 一、挂饰图

- 目录：`assets/items/`
- 命名：**文件名 = 挂饰 id**（下表第 2 列），如 `hongbao.webp`；有图条目已列在「素材」列
- 规格：**256×256 px（或等比）、WebP 透明底**，主体居中、四周留 8% 安全边
- 体积：**单张 ≤ 200KB**；主包上限 1.5MB，当前 54 张合计约 783KB
- 想让新挂饰上图：把 `{id}.webp` 放进 `assets/items/`，再把 id 加进 `utils/library.js` 的 `IMG_IDS`（或用 `tests/check-size.js` 校验后手动补）

共 **93** 个挂饰（54 个有图）：

| # | id | 名称 | 分类 | 素材 | 角标 |
|---|---|---|---|---|---|
| 1 | hongbao | 红包 | 热门 | emoji 🧧 | - |
| 2 | denglong | 红灯笼 | 热门 | emoji 🏮 | - |
| 3 | bianpao | 鞭炮 | 热门 | emoji 🧨 | 动效 |
| 4 | yanhua | 烟花 | 热门 | emoji 🎆 | 动效 |
| 5 | jiaozi | 饺子 | 热门 | emoji 🥟 | - |
| 6 | nianye | 年夜饭 | 热门 | emoji 🍲 | - |
| 7 | chunwan | 看春晚 | 热门 | emoji 📺 | - |
| 8 | caishen | 财神到 | 热门 | emoji 🤑 | 鎏金 |
| 9 | yasui | 压岁钱 | 热门 | emoji 💰 | - |
| 10 | niangao | 年糕 | 热门 | emoji 🍡 | - |
| 11 | jianfei | 年后减肥 | 玩梗 | emoji 🏃 | - |
| 12 | shenwen | 亲戚审问 | 玩梗 | emoji 😅 | - |
| 13 | cuihun | 被催婚 | 玩梗 | emoji 💍 | - |
| 14 | nianzhong | 年终奖 | 玩梗 | emoji 💸 | - |
| 15 | shangan | 一定上岸 | 玩梗 | emoji 🎯 | - |
| 16 | majiang | 三缺一 | 玩梗 | emoji 🀄 | - |
| 17 | dianzan | 点赞之交 | 玩梗 | emoji 👍 | - |
| 18 | kpi | 新年KPI | 玩梗 | emoji 📈 | - |
| 19 | tuodan | 脱单符 | 玩梗 | emoji 💘 | - |
| 20 | jiaban | 拒绝加班 | 玩梗 | emoji 🛌 | - |
| 21 | jinli | 锦鲤 | 好运 | emoji 🐟 | 动效 |
| 22 | kaoshi | 逢考必过 | 好运 | emoji 📚 | - |
| 23 | shengzhi | 升职加薪 | 好运 | emoji 🚀 | - |
| 24 | pingan | 岁岁平安 | 好运 | `pingan.webp` | - |
| 25 | jixiang | 大吉大利 | 好运 | `jixiang.webp` | - |
| 26 | caiyun | 财运亨通 | 好运 | emoji 💎 | 鎏金 |
| 27 | jiankang | 身体健康 | 好运 | `jiankang.webp` | - |
| 28 | shunli | 万事顺遂 | 好运 | emoji 🧿 | - |
| 29 | tuanyuan | 团团圆圆 | 好运 | emoji 🥮 | - |
| 30 | yuanqi | 元气满满 | 好运 | emoji ⚡ | - |
| 31 | chunlian | 写春联 | 经典 | emoji 🖌️ | - |
| 32 | shousui | 守岁 | 经典 | emoji 🕛 | - |
| 33 | bainian | 拜年 | 经典 | emoji 🙇 | - |
| 34 | miaohui | 逛庙会 | 经典 | emoji 🎪 | - |
| 35 | wushi | 舞狮 | 经典 | emoji 🦁 | 动效 |
| 36 | longdeng | 龙灯 | 经典 | emoji 🐉 | 鎏金 |
| 37 | tanghulu | 糖葫芦 | 经典 | emoji 🍬 | - |
| 38 | tangyuan | 汤圆 | 经典 | emoji ⚪ | - |
| 39 | tiefu | 贴福字 | 经典 | emoji 📜 | - |
| 40 | zhongguojie | 中国结 | 经典 | emoji 🎀 | - |
| 41 | fudai | 福袋 | 经典 | emoji 👜 | - |
| 42 | xingxing | 许愿星 | 经典 | emoji ⭐ | 动效 |
| 43 | yangbainian | 小羊拜年 | 热门 | `yangbainian.webp` | 动效 |
| 44 | xiqiyangyang | 喜气羊羊 | 热门 | `xiqiyangyang.webp` | - |
| 45 | fayangcai | 发羊财 | 热门 | `fayangcai.webp` | 鎏金 |
| 46 | sanyangkaitai | 三羊开泰 | 好运 | `sanyangkaitai.webp` | - |
| 47 | haoyunyangyang | 好运羊羊 | 好运 | `haoyunyangyang.webp` | 动效 |
| 48 | yangfanqihang | 羊帆起航 | 好运 | `yangfanqihang.webp` | - |
| 49 | yangyangdeyi | 羊羊得意 | 玩梗 | `yangyangdeyi.webp` | - |
| 50 | yangmeituqi | 羊眉吐气 | 玩梗 | `yangmeituqi.webp` | - |
| 51 | mieyoufannao | 咩有烦恼 | 玩梗 | `mieyoufannao.webp` | - |
| 52 | yangniandaji | 羊年大吉 | 经典 | `yangniandaji.webp` | - |
| 53 | lingtouyang | 领头羊 | 经典 | `lingtouyang.webp` | - |
| 54 | yangguangcanlan | 羊光灿烂 | 经典 | `yangguangcanlan.webp` | - |
| 55 | zaogong | 早安打工人 | 玩梗 | `zaogong.webp` | - |
| 56 | ganfan | 干饭了 | 玩梗 | `ganfan.webp` | - |
| 57 | aoye | 熬夜冠军 | 玩梗 | `aoye.webp` | - |
| 58 | zhouyi | 周一emo | 玩梗 | `zhouyi.webp` | - |
| 59 | mingtian | 明天再减 | 玩梗 | `mingtian.webp` | - |
| 60 | tangping | 躺平了 | 玩梗 | `tangping.webp` | - |
| 61 | moyu | 摸鱼中 | 玩梗 | `moyu.webp` | - |
| 62 | shoudao | 收到 | 玩梗 | `shoudao.webp` | - |
| 63 | zundu | 尊嘟假嘟 | 玩梗 | `zundu.webp` | - |
| 64 | taikula | 泰裤辣 | 玩梗 | `taikula.webp` | - |
| 65 | xianyanbao | 显眼包 | 玩梗 | `xianyanbao.webp` | - |
| 66 | shekong | 社恐本恐 | 玩梗 | `shekong.webp` | - |
| 67 | potian | 泼天富贵 | 玩梗 | `potian.webp` | - |
| 68 | yaoyao | 遥遥领先 | 玩梗 | `yaoyao.webp` | - |
| 69 | hajimi | 哈基米 | 玩梗 | `hajimi.webp` | - |
| 70 | city | 好city啊 | 玩梗 | `city.webp` | - |
| 71 | banwei | 班味太重 | 玩梗 | `banwei.webp` | - |
| 72 | zhacai | 电子榨菜 | 玩梗 | `zhacai.webp` | - |
| 73 | cuipi | 脆皮大学生 | 玩梗 | `cuipi.webp` | - |
| 74 | qingxu | 情绪稳定 | 玩梗 | `qingxu.webp` | - |
| 75 | fushou | 福寿安康 | 好运 | `fushou.webp` | - |
| 76 | xiaokou | 笑口常开 | 好运 | `xiaokou.webp` | - |
| 77 | huijia | 常回家看看 | 好运 | `huijia.webp` | - |
| 78 | bama | 爸妈辛苦啦 | 好运 | `bama.webp` | - |
| 79 | furu | 福如东海 | 好运 | `furu.webp` | - |
| 80 | guangchang | 广场舞后 | 好运 | `guangchang.webp` | - |
| 81 | chimama | 吃嘛嘛香 | 好运 | `chimama.webp` | - |
| 82 | xiaban | 下班啦 | 玩梗 | `xiaban.webp` | - |
| 83 | fagongzi | 发工资啦 | 玩梗 | `fagongzi.webp` | - |
| 84 | qibulai | 起不来床 | 玩梗 | `qibulai.webp` | - |
| 85 | kuaidi | 快递到了 | 玩梗 | `kuaidi.webp` | - |
| 86 | tingquan | 听劝 | 玩梗 | `tingquan.webp` | - |
| 87 | tezhongbing | 特种兵旅游 | 玩梗 | `tezhongbing.webp` | - |
| 88 | duobaan | 多巴胺 | 玩梗 | `duobaan.webp` | - |
| 89 | zhenxiang | 真香 | 玩梗 | `zhenxiang.webp` | - |
| 90 | songhe | 松鹤延年 | 好运 | `songhe.webp` | - |
| 91 | shishi | 柿柿如意 | 好运 | `shishi.webp` | - |
| 92 | shenzigu | 身子骨硬朗 | 好运 | `shenzigu.webp` | - |
| 93 | xishang | 喜上眉梢 | 好运 | `xishang.webp` | - |

## 二、树图

- 文件：`assets/tree/tree.webp`
- 规格：**750×1000 px（3:4）**，WebP，树冠占上方 60~65%，树干在下方
- 体积：≤ 200KB（当前 100KB）
- 注意：树冠留出挂饰空间，不要把装饰画太满（挂饰按下方坐标覆盖上去）

### 挂饰落点坐标（三角形布局，相对树图区域的百分比）

> 5 行 2/3/4/5/6 = 20 个点，数组顺序即挂载顺序：从最宽一行开始、每行由中间向两侧铺开。

| 槽位 | 顺序 | x% | y% |
|---|---|---|---|
| 1 | 第 1 个挂 | 43 | 54 |
| 2 | 第 2 个挂 | 57 | 54 |
| 3 | 第 3 个挂 | 30 | 54 |
| 4 | 第 4 个挂 | 70 | 54 |
| 5 | 第 5 个挂 | 18 | 54 |
| 6 | 第 6 个挂 | 82 | 54 |
| 7 | 第 7 个挂 | 50 | 49 |
| 8 | 第 8 个挂 | 37 | 49 |
| 9 | 第 9 个挂 | 63 | 49 |
| 10 | 第 10 个挂 | 24 | 49 |
| 11 | 第 11 个挂 | 76 | 49 |
| 12 | 第 12 个挂 | 44 | 43.5 |
| 13 | 第 13 个挂 | 56 | 43.5 |
| 14 | 第 14 个挂 | 31 | 43.5 |
| 15 | 第 15 个挂 | 69 | 43.5 |
| 16 | 第 16 个挂 | 50 | 38 |
| 17 | 第 17 个挂 | 37 | 38 |
| 18 | 第 18 个挂 | 63 | 38 |
| 19 | 第 19 个挂 | 44 | 32.5 |
| 20 | 第 20 个挂 | 56 | 32.5 |

> 树图改了构图就改 `utils/library.js` 的 `SLOTS`，保存即生效；`tests/test-mini.js` 会校验「上窄下宽、左右对称」。

## 三、切换开关

```js
// utils/config.js
USE_ITEM_IMAGES: true,   // 挂饰用 assets/items/{id}.webp，失败自动回退 emoji
USE_TREE_IMAGE: true,    // 树用 assets/tree/tree.webp
```

## 四、命名与体积红线

1. id 全小写字母，不要中文/空格/大写（部分安卓机读不到）
2. 单张 ≤ 200KB、主包 ≤ 1.5MB，提审前跑 `node tests/check-size.js`
3. 换图保持同名覆盖，避免旧图残留撑大包体
4. **设计稿、素材源包不要放进工程根目录**（已在 `project.config.json` 的 `packOptions.ignore` 里排除，但别挪进 `assets/`）
