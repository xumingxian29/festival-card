const fs = require('fs');
const path = require('path');
const lib = require('../utils/library.js');

const cats = { hot: '热门', fun: '玩梗', luck: '好运', classic: '经典' };

let t = '| # | 文件名 | 名称 | 分类 | emoji 占位 | 角标 |\n|---|---|---|---|---|---|\n';
lib.ITEMS.forEach((it, i) => {
  const badge = [it.gold ? '鎏金' : '', it.video ? '动效' : ''].filter(Boolean).join(' / ') || '-';
  t += '| ' + (i + 1) + ' | ' + it.id + '.png | ' + it.name + ' | ' + cats[it.cat] + ' | ' + it.emoji + ' | ' + badge + ' |\n';
});

let slots = '| 槽位 | x% | y% |\n|---|---|---|\n';
lib.SLOTS.forEach((s, i) => { slots += '| ' + (i + 1) + ' | ' + s.x + ' | ' + s.y + ' |\n'; });

const F = '```';
const md = [
  '# 素材接入说明（新春挂福树）',
  '',
  '> 当前是 **emoji 占位模式**，代码可直接运行。图片放好后改 `utils/config.js` 两个开关即可切换，无需改页面代码。',
  '',
  '## 一、挂饰图（最重要）',
  '',
  '- 目录：`assets/items/`',
  '- 命名：**严格用下表文件名**（等于挂饰 id），如 `hongbao.png`',
  '- 规格：**256×256 px，PNG 透明底**，主体居中、四周留 8% 安全边',
  '- 体积：单张 ≤ 30KB（整包上限 2MB，' + lib.ITEMS.length + ' 张建议总量 ≤ 1.2MB）',
  '- 风格建议：圆润厚涂 / 微立体，红金主色，带 1~2px 深色描边（挂在深红背景上更清晰）',
  '- 动效挂饰（角标「动效」）：先给静态图；要动起来再换 6~8 帧序列或 APNG，代码侧再加播放逻辑',
  '- 鎏金挂饰（角标「鎏金」）：额外做金色描边/闪光版，文件名不变',
  '',
  '共 **' + lib.ITEMS.length + '** 张：',
  '',
  t,
  '## 二、树图',
  '',
  '- 文件：`assets/tree/tree.png`',
  '- 规格：**750×900 px，PNG 透明底**（树冠占上方约 80%，树干在下方 20%）',
  '- 体积：≤ 300KB',
  '- 注意：树冠留出挂饰空间，不要画太满（挂饰会按下方坐标覆盖上去）',
  '- 风格建议：夜色深红背景 + 暖金灯光 + 少量雪/烟花点缀，与页面深红渐变衔接',
  '',
  '### 挂饰落点坐标（相对树图区域的百分比）',
  '',
  slots,
  '> 树图与坐标不匹配时，改 `utils/library.js` 里的 `SLOTS` 数组（x/y 为百分比），保存即生效。',
  '',
  '## 三、切换开关',
  '',
  F + 'js',
  '// utils/config.js',
  'USE_ITEM_IMAGES: true,   // 挂饰改用 png（加载失败自动回退 emoji）',
  'USE_TREE_IMAGE: true,    // 树改用 tree.png',
  F,
  '',
  '建议顺序：先放树图 → 开 `USE_TREE_IMAGE` 看整体构图；再逐批放挂饰 → 开 `USE_ITEM_IMAGES`。',
  '',
  '## 四、可选素材（有更好，没有不影响）',
  '',
  '| 用途 | 路径 | 规格 |',
  '|---|---|---|',
  '| 分享封面 | `assets/share/cover.png` | 500×400（5:4），带标题文字 |',
  '| 满树庆祝背景 | `assets/share/full.png` | 750×1000 |',
  '| 鎏金特效光晕 | `assets/items/_gold_glow.png` | 256×256 半透明 |',
  '',
  '## 五、命名不要踩的坑',
  '',
  '1. 全部小写字母，不要中文/空格/大写（部分安卓机会读不到）',
  '2. 不要用 `-` 或 `_` 开头做 id（`_gold_glow` 仅作装饰素材，不进挂饰表）',
  '3. 换图时保持同名覆盖，避免旧图残留撑大包体',
  '4. 单张超 100KB 会被开发者工具提示优化，先压再放',
  ''
].join('\n');

fs.writeFileSync(path.join(__dirname, '..', 'assets', 'README.md'), md, 'utf8');
console.log('written assets/README.md, items=' + lib.ITEMS.length + ' slots=' + lib.SLOTS.length + ' bytes=' + Buffer.byteLength(md));
