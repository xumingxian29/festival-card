/* ============================================================
   头像戴帽编辑器 · 贴纸目录
   - id 与图片文件名严格对应：assets/hats/{id}.webp（缺图自动回退 emoji）
   - cat: hat 新春帽 / frame 氛围相框 / fun 玩梗
   - frame=true 的贴纸默认铺满画布、不可拖动（只可缩放）
   ============================================================ */

const HATS = [
  /* ---------- 新春帽 ---------- */
  { id: 'fuzimao',    name: '福字帽',   emoji: '🧢', cat: 'hat', hot: true },
  { id: 'shizimao',   name: '醒狮帽',   emoji: '🦁', cat: 'hat', hot: true },
  { id: 'caishenmao', name: '财神帽',   emoji: '🎩', cat: 'hat', hot: true },
  { id: 'yangjiaomao', name: '羊角帽',  emoji: '🐑', cat: 'hat' },
  { id: 'maoxianmao', name: '毛线帽',   emoji: '🧶', cat: 'hat' },
  { id: 'xuenrenmao', name: '雪人帽',   emoji: '⛄', cat: 'hat' },
  { id: 'jieqingmao', name: '节庆尖帽', emoji: '🎉', cat: 'hat' },
  { id: 'tuzimao',    name: '兔耳帽',   emoji: '🐰', cat: 'hat' },

  /* ---------- 氛围相框 ---------- */
  { id: 'jinbiankuang', name: '金边相框', emoji: '🖼️', cat: 'frame', frame: true, hot: true },
  { id: 'chunliankuang', name: '春联相框', emoji: '📜', cat: 'frame', frame: true },
  { id: 'yanhuakuang',  name: '烟花相框', emoji: '🎆', cat: 'frame', frame: true },
  { id: 'hongbaokuang', name: '红包相框', emoji: '🧧', cat: 'frame', frame: true },
  { id: 'meihuakuang',  name: '梅花相框', emoji: '🌸', cat: 'frame', frame: true },

  /* ---------- 玩梗 ---------- */
  { id: 'xianyanbao', name: '显眼包',   emoji: '🙈', cat: 'fun', hot: true },
  { id: 'tangping',   name: '躺平',     emoji: '🛌', cat: 'fun' },
  { id: 'jiabangou',  name: '加班狗',   emoji: '🐶', cat: 'fun' },
  { id: 'zhongcaipiao', name: '中彩票', emoji: '🎫', cat: 'fun' },
  { id: 'yuanbaotou', name: '元宝头饰', emoji: '💰', cat: 'fun' },
  { id: 'tanghulu',   name: '糖葫芦',   emoji: '🍡', cat: 'fun' },
  { id: 'fadacai',    name: '发大财',   emoji: '💸', cat: 'fun' }
];

const CATS = [
  { key: 'all',   name: '全部' },
  { key: 'hat',   name: '新春帽' },
  { key: 'frame', name: '氛围相框' },
  { key: 'hot',   name: '热门' },
  { key: 'fun',   name: '玩梗' }
];

/* 有图的贴纸 id（图片到位后把 id 加进来即可，缺图自动走 emoji） */
const IMG_IDS = [];

const MAX_SIGN = 8;

function byCat(key) {
  if (key === 'all') return HATS;
  if (key === 'hot') return HATS.filter(h => h.hot);
  return HATS.filter(h => h.cat === key);
}
function hatById(id) {
  for (let i = 0; i < HATS.length; i++) if (HATS[i].id === id) return HATS[i];
  return null;
}
function hasImg(id) { return IMG_IDS.indexOf(id) >= 0; }

module.exports = { HATS, CATS, IMG_IDS, MAX_SIGN, byCat, hatById, hasImg };
