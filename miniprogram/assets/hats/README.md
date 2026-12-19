# 头像贴纸素材说明（给头像戴顶新春帽）

> 现在 **20 款全部 emoji 占位**，编辑器已可跑通。图到位后把文件放进本目录，
> 再把 id 加进 `utils/hats.js` 的 `IMG_IDS` 即可自动切换，不需要改页面代码。

## 规格

- 目录：`assets/hats/`
- 命名：**文件名 = id**，如 `fuzimao.webp`
- 尺寸：**256×256 px，WebP 透明底**；帽子主体居中偏下（贴到头上时不裁边）
- 体积：**单张 ≤ 200KB**；主包上限 1.5MB（当前约 0.97MB），建议单张 ≤30KB
- 相框类：**256×256 满画布构图**，四边不要留内边距（会铺满整个头像）
- 风格：与已有贴纸一致——圆润厚涂 + 1~2px 深色描边，红金主色

## 一键压缩（自动找图，不用传路径）

```bash
node tests/compress-hats.js            # 自动扫描 output/、桌面、下载、图片、文档，挑最像素材的那堆
node tests/compress-hats.js --watch    # 常驻监听：图一放进来就自动压，压完自己退出
node tests/compress-hats.js --list     # 只看候选文件夹和打分，不动文件
```

- 文件名写 id（`fuzimao.webp`）、中文名（`福字帽.webp`）、`01_福字帽.webp` 都能识别
- 自动 contain 到 256×256、居中、透明底，q0.82；单张超 200KB 自动降到 0.7/0.6/0.5
- 同一批图只压一次（`--force` 可重压），结果写 `assets/hats/{id}.webp` + `tests/_hats-ids.json`


## 20 款清单

| # | id | 文件名 | 名称 | 分类 | 默认行为 |
|---|---|---|---|---|---|
| 1 | fuzimao | fuzimao.webp | 福字帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 2 | shizimao | shizimao.webp | 醒狮帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 3 | caishenmao | caishenmao.webp | 财神帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 4 | yangjiaomao | yangjiaomao.webp | 羊角帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 5 | maoxianmao | maoxianmao.webp | 毛线帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 6 | xuenrenmao | xuenrenmao.webp | 雪人帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 7 | jieqingmao | jieqingmao.webp | 节庆尖帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 8 | tuzimao | tuzimao.webp | 兔耳帽 | 新春帽 | 落在头部上方·可拖动缩放旋转 |
| 9 | jinbiankuang | jinbiankuang.webp | 金边相框 | 氛围相框 | 铺满画布·不可拖动·可缩放 |
| 10 | chunliankuang | chunliankuang.webp | 春联相框 | 氛围相框 | 铺满画布·不可拖动·可缩放 |
| 11 | yanhuakuang | yanhuakuang.webp | 烟花相框 | 氛围相框 | 铺满画布·不可拖动·可缩放 |
| 12 | hongbaokuang | hongbaokuang.webp | 红包相框 | 氛围相框 | 铺满画布·不可拖动·可缩放 |
| 13 | meihuakuang | meihuakuang.webp | 梅花相框 | 氛围相框 | 铺满画布·不可拖动·可缩放 |
| 14 | xianyanbao | xianyanbao.webp | 显眼包 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 15 | tangping | tangping.webp | 躺平 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 16 | jiabangou | jiabangou.webp | 加班狗 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 17 | zhongcaipiao | zhongcaipiao.webp | 中彩票 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 18 | yuanbaotou | yuanbaotou.webp | 元宝头饰 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 19 | tanghulu | tanghulu.webp | 糖葫芦 | 玩梗 | 落在头部上方·可拖动缩放旋转 |
| 20 | fadacai | fadacai.webp | 发大财 | 玩梗 | 落在头部上方·可拖动缩放旋转 |

## 怎么接

```js
// utils/hats.js
const IMG_IDS = [
  'fuzimao', 'shizimao',   // 图片已就位的 id
];
```

放好图 + 补 IMG_IDS 后，跑 `node tests/test-mini.js` 和 `node tests/check-size.js` 各一遍。
