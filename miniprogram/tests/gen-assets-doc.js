const fs = require('fs');
const path = require('path');
const lib = require('../utils/library.js');

const cats = { hot: '热门', fun: '玩梗', luck: '好运', classic: '经典' };
const has = id => lib.hasImg(id);

let t = '| # | id | 名称 | 分类 | 素材 | 角标 |\n|---|---|---|---|---|---|\n';
lib.ITEMS.forEach((it, i) => {
  const badge = [it.gold ? '鎏金' : '', it.video ? '动效' : ''].filter(Boolean).join(' / ') || '-';
  const art = has(it.id) ? '`' + it.id + '.webp`' : 'emoji ' + it.emoji;
  t += '| ' + (i + 1) + ' | ' + it.id + ' | ' + it.name + ' | ' + cats[it.cat] + ' | ' + art + ' | ' + badge + ' |\n';
});

let slots = '| 槽位 | 顺序 | x% | y% |\n|---|---|---|---|\n';
lib.SLOTS.forEach((s, i) => { slots += '| ' + (i + 1) + ' | 第 ' + (i + 1) + ' 个挂 | ' + s.x + ' | ' + s.y + ' |\n'; });

const withArt = lib.IMG_IDS.length;
const total = lib.ITEMS.length;
const F = '```';

const md = [
  '# 素材接入说明（新春挂福树）',
  '',
  '> 当前 **' + withArt + ' / ' + total + ' 个挂饰有图**（webp），其余 ' + (total - withArt) + ' 个自动回退 emoji，两种混用不会破图。',
  '> 开关在 `utils/config.js`：`USE_ITEM_IMAGES` / `USE_TREE_IMAGE`。',
  '',
  '## 一、挂饰图',
  '',
  '- 目录：`assets/items/`',
  '- 命名：**文件名 = 挂饰 id**（下表第 2 列），如 `hongbao.webp`；有图条目已列在「素材」列',
  '- 规格：**256×256 px（或等比）、WebP 透明底**，主体居中、四周留 8% 安全边',
  '- 体积：**单张 ≤ 200KB**；主包上限 1.5MB，当前 ' + withArt + ' 张合计约 ' + Math.round(
    lib.IMG_IDS.reduce((s, id) => {
      try { return s + fs.statSync(path.join(__dirname, '..', 'assets', 'items', id + '.webp')).size; }
      catch (e) { return s; }
    }, 0) / 1024) + 'KB',
  '- 想让新挂饰上图：把 `{id}.webp` 放进 `assets/items/`，再把 id 加进 `utils/library.js` 的 `IMG_IDS`（或用 `tests/check-size.js` 校验后手动补）',
  '',
  '共 **' + total + '** 个挂饰（' + withArt + ' 个有图）：',
  '',
  t,
  '## 二、树图',
  '',
  '- 文件：`assets/tree/tree.webp`',
  '- 规格：**750×1000 px（3:4）**，WebP，树冠占上方 60~65%，树干在下方',
  '- 体积：≤ 200KB（当前 100KB）',
  '- 注意：树冠留出挂饰空间，不要把装饰画太满（挂饰按下方坐标覆盖上去）',
  '',
  '### 挂饰落点坐标（三角形布局，相对树图区域的百分比）',
  '',
  '> 5 行 2/3/4/5/6 = ' + lib.SLOTS.length + ' 个点，数组顺序即挂载顺序：从最宽一行开始、每行由中间向两侧铺开。',
  '',
  slots,
  '> 树图改了构图就改 `utils/library.js` 的 `SLOTS`，保存即生效；`tests/test-mini.js` 会校验「上窄下宽、左右对称」。',
  '',
  '## 三、切换开关',
  '',
  F + 'js',
  '// utils/config.js',
  'USE_ITEM_IMAGES: true,   // 挂饰用 assets/items/{id}.webp，失败自动回退 emoji',
  'USE_TREE_IMAGE: true,    // 树用 assets/tree/tree.webp',
  F,
  '',
  '## 四、命名与体积红线',
  '',
  '1. id 全小写字母，不要中文/空格/大写（部分安卓机读不到）',
  '2. 单张 ≤ 200KB、主包 ≤ 1.5MB，提审前跑 `node tests/check-size.js`',
  '3. 换图保持同名覆盖，避免旧图残留撑大包体',
  '4. **设计稿、素材源包不要放进工程根目录**（已在 `project.config.json` 的 `packOptions.ignore` 里排除，但别挪进 `assets/`）',
  ''
].join('\n');

fs.writeFileSync(path.join(__dirname, '..', 'assets', 'README.md'), md, 'utf8');
console.log('written assets/README.md, items=' + total + ', withArt=' + withArt + ', slots=' + lib.SLOTS.length + ', bytes=' + Buffer.byteLength(md));
