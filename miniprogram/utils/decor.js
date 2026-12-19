/* ============================================================
   树的装扮 · 场景配色 + 树顶挂件
   - 纯本地、纯视觉，不涉及用户内容
   - 场景先用 8 套渐变色（素材到位后可换成图片背景，接口已留）
   - 树顶 8 款：先用 emoji，图片到位按 id 自动切换（assets/toppers/{id}.webp）
   ============================================================ */

/* 场景：bg 是三段渐变；ink 是该场景下的文字色；stars 是装饰星点数量 */
const SCENES = [
  { key: 'lantern',   name: '红灯笼',   bg: ['#5e130f', '#7c1d16', '#c1502a'], ink: '#ffe9c9', stars: 26 },
  { key: 'gold',      name: '金玉满堂', bg: ['#4a1a06', '#7a2f0c', '#e8a63c'], ink: '#fff3d0', stars: 20 },
  { key: 'snow',      name: '雪夜守岁', bg: ['#101a2e', '#1e2c4a', '#6f7f9c'], ink: '#eef4ff', stars: 40 },
  { key: 'peach',     name: '桃花春信', bg: ['#4a1220', '#7a2036', '#e78a94'], ink: '#fff0f2', stars: 22 },
  { key: 'palace',    name: '宫墙朱漆', bg: ['#3f0a0a', '#6b1210', '#bb4030'], ink: '#ffe6c8', stars: 18 },
  { key: 'porcelain', name: '青花瓷',   bg: ['#0c2233', '#123449', '#46889e'], ink: '#e8f6ff', stars: 24 },
  { key: 'cosmos',    name: '星空守愿', bg: ['#0e0a1c', '#1d1436', '#574a86'], ink: '#f0ecff', stars: 48 },
  { key: 'dawn',      name: '晨光初上', bg: ['#5a1a0c', '#8f300f', '#f0a44a'], ink: '#fff5e0', stars: 14 }
];

/* 树顶挂件：img 有图则用图，否则 emoji */
const TOPPERS = [
  { id: 'star',        name: '许愿星', emoji: '⭐' },
  { id: 'lantern',     name: '红灯笼', emoji: '🏮' },
  { id: 'goat',        name: '小羊',   emoji: '🐑' },
  { id: 'fu',          name: '福字',   emoji: '🧧' },
  { id: 'ingot',       name: '金元宝', emoji: '💰' },
  { id: 'firecracker', name: '鞭炮',   emoji: '🧨' },
  { id: 'plum',        name: '梅花',   emoji: '🌸' },
  { id: 'moon',        name: '月亮',   emoji: '🌙' }
];

const DEFAULT = { scene: 'lantern', top: 'star' };

/* 树名快捷词：点一下直接填进输入框 */
const QUICK_NAMES = ['我们的树', '宿舍新年树', '部门好运树', '奶奶的福树', '我的新春树'];

function sceneByKey(k) {
  for (let i = 0; i < SCENES.length; i++) if (SCENES[i].key === k) return SCENES[i];
  return SCENES[0];
}
function sceneIdx(k) {
  for (let i = 0; i < SCENES.length; i++) if (SCENES[i].key === k) return i;
  return 0;
}
function topById(id) {
  for (let i = 0; i < TOPPERS.length; i++) if (TOPPERS[i].id === id) return TOPPERS[i];
  return TOPPERS[0];
}
function topIdx(id) {
  for (let i = 0; i < TOPPERS.length; i++) if (TOPPERS[i].id === id) return i;
  return 0;
}

/* 清洗：接受任意脏数据，永远返回合法装扮 */
function normalize(d) {
  const o = d || {};
  return { scene: sceneByKey(o.scene).key, top: topById(o.top).id };
}

/* 渲染色：CSS 渐变字符串（给 wxml 用） */
function bgStyle(d) {
  const s = sceneByKey((d || {}).scene);
  return 'linear-gradient(180deg,' + s.bg[0] + ' 0%,' + s.bg[1] + ' 34%,' + s.bg[2] + ' 100%)';
}

/* 随一套（进页面时点「随机搭配」用） */
function random() {
  return {
    scene: SCENES[Math.floor(Math.random() * SCENES.length)].key,
    top: TOPPERS[Math.floor(Math.random() * TOPPERS.length)].id
  };
}

/* 分享用：两位 base36 —— 第一位场景，第二位树顶 */
function encode(d) {
  const n = normalize(d);
  return sceneIdx(n.scene).toString(36) + topIdx(n.top).toString(36);
}
function decode(str) {
  if (!str || typeof str !== 'string' || str.length !== 2) return DEFAULT;
  const a = parseInt(str.charAt(0), 36);
  const b = parseInt(str.charAt(1), 36);
  if (isNaN(a) || isNaN(b) || a >= SCENES.length || b >= TOPPERS.length) return DEFAULT;
  return { scene: SCENES[a].key, top: TOPPERS[b].id };
}

/* 给页面渲染用的完整视图 */
function view(d) {
  const n = normalize(d);
  const s = sceneByKey(n.scene);
  const t = topById(n.top);
  return {
    scene: s.key,
    sceneName: s.name,
    top: t.id,
    topName: t.name,
    topEmoji: t.emoji,
    ink: s.ink,
    stars: s.stars,
    bgStyle: bgStyle(n)
  };
}

module.exports = {
  SCENES, TOPPERS, DEFAULT, QUICK_NAMES,
  sceneByKey, sceneIdx, topById, topIdx,
  normalize, bgStyle, random, encode, decode, view
};
