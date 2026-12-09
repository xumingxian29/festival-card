/* 生成 assets/hats/README.md（头像贴纸素材说明） */
const fs = require('fs');
const hats = require('../utils/hats.js');

const cats = { hat: '新春帽', frame: '氛围相框', fun: '玩梗' };
let t = '| # | id | 文件名 | 名称 | 分类 | 默认行为 |\n|---|---|---|---|---|---|\n';
hats.HATS.forEach((h, i) => {
  t += '| ' + (i + 1) + ' | ' + h.id + ' | ' + h.id + '.webp | ' + h.name + ' | ' + cats[h.cat] +
    ' | ' + (h.frame ? '铺满画布·不可拖动·可缩放' : '落在头部上方·可拖动缩放旋转') + ' |\n';
});

const F = '```';
const md = [
  '# 头像贴纸素材说明（给头像戴顶新春帽）',
  '',
  '> 现在 **' + hats.HATS.length + ' 款全部 emoji 占位**，编辑器已可跑通。图到位后把文件放进本目录，',
  '> 再把 id 加进 `utils/hats.js` 的 `IMG_IDS` 即可自动切换，不需要改页面代码。',
  '',
  '## 规格',
  '',
  '- 目录：`assets/hats/`',
  '- 命名：**文件名 = id**，如 `fuzimao.webp`',
  '- 尺寸：**256×256 px，WebP 透明底**；帽子主体居中偏下（贴到头上时不裁边）',
  '- 体积：**单张 ≤ 200KB**；主包上限 1.5MB（当前约 0.97MB），建议单张 ≤30KB',
  '- 相框类：**256×256 满画布构图**，四边不要留内边距（会铺满整个头像）',
  '- 风格：与已有贴纸一致——圆润厚涂 + 1~2px 深色描边，红金主色',
  '',
  '## ' + hats.HATS.length + ' 款清单',
  '',
  t,
  '## 怎么接',
  '',
  F + 'js',
  '// utils/hats.js',
  'const IMG_IDS = [',
  "  'fuzimao', 'shizimao',   // 图片已就位的 id",
  '];',
  F,
  '',
  '放好图 + 补 IMG_IDS 后，跑 `node tests/test-mini.js` 和 `node tests/check-size.js` 各一遍。',
  ''
].join('\n');

fs.writeFileSync(require('path').join(__dirname, '..', 'assets', 'hats', 'README.md'), md, 'utf8');
console.log('written assets/hats/README.md, hats=' + hats.HATS.length);
