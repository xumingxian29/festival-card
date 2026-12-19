/* ============================================================
   新春挂福树 · 引擎（纯前端，零后端）
   - 本地树状态：挂饰 + 留言 + 署名
   - 统一开树时刻：到点前留言内容隐藏，到点后可看
   - 快照编解码：把树压缩进分享路径（20 个挂饰 ≈ 40 字符）
   ============================================================ */

const CFG = require('./config.js');
const { ITEMS, SLOTS, hasImg } = require('./library.js');
const decor = require('./decor.js');

const KEY_TREE = 'springTreeV1';
const KEY_INBOX = 'springInboxV1';

/* ---------- 时钟（测试可注入） ---------- */
let _clock = null;
function _testClock(s) { _clock = s || null; }
function _parse(s) { return new Date(String(s).replace(/-/g, '/')); }
function now() { return _clock ? _parse(_clock) : new Date(); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayKey(d) {
  const t = d || now();
  return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
}

/* ---------- 开树时刻 ---------- */
function openTime() { return _parse(CFG.OPEN_AT); }
function isOpen() { return CFG.FORCE_OPEN ? true : now().getTime() >= openTime().getTime(); }
/* 倒计时文案：还有 17 天 / 还有 3 小时 20 分 / 已开树 */
function countdown() {
  if (CFG.FORCE_OPEN) return { open: true, d: 0, h: 0, m: 0, text: '已开树' };
  const diff = openTime().getTime() - now().getTime();
  if (diff <= 0) return { open: true, d: 0, h: 0, m: 0, text: '已开树' };
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  let text;
  if (d > 0) text = '还有 ' + d + ' 天';
  else if (h > 0) text = '还有 ' + h + ' 小时 ' + m + ' 分';
  else text = '还有 ' + Math.max(1, m) + ' 分钟';
  return { open: false, d: d, h: h, m: m, text: text };
}

/* ---------- 工具 ---------- */
function randPick(n) { return Math.floor(Math.random() * n); }
function randId() {
  let s = '';
  const cs = 'abcdefghijkmnpqrstuvwxyz23456789';
  for (let i = 0; i < 10; i++) s += cs[randPick(cs.length)];
  return s;
}
function idxOf(itemId) {
  for (let i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === itemId) return i;
  return -1;
}
function itemById(id) { const i = idxOf(id); return i < 0 ? null : ITEMS[i]; }
/* 清洗署名/留言：去掉标签字符、压掉换行，防注入与版式崩坏 */
function cleanText(s, max) {
  let t = String(s == null ? '' : s)
    .replace(/[<>"'`\\]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const arr = Array.from(t);
  if (max && arr.length > max) t = arr.slice(0, max).join('');
  return t;
}

/* ---------- 本地状态 ---------- */
function setDecor(state, d) {
  const st = state || load();
  st.decor = decor.normalize(d);
  save(st);
  return st;
}

function blankTree() {
  return {
    v: 1,
    treeId: randId(),
    owner: '',
    sign: '',
    items: [],
    decor: decor.normalize(null),
    createdAt: Date.now(),
    openSeen: false
  };
}
function load() {
  let s = null;
  try { s = wx.getStorageSync(KEY_TREE); } catch (e) { s = null; }
  if (!s || typeof s !== 'object' || !Array.isArray(s.items)) s = blankTree();
  if (!s.treeId) s.treeId = randId();
  s.decor = decor.normalize(s.decor);
  return s;
}
function save(state) {
  try { wx.setStorageSync(KEY_TREE, state); } catch (e) {}
  return state;
}

/* 挂一条祝福：返回 {ok, reason, count} */
function addWish(state, payload) {
  const st = state || load();
  const it = itemById(payload.itemId);
  if (!it) return { ok: false, reason: '挂饰不存在', count: st.items.length };
  if (st.items.length >= CFG.MAX_WISHES) return { ok: false, reason: '这棵树挂满啦', count: st.items.length };
  const text = cleanText(payload.text, CFG.MAX_TEXT);
  const sign = cleanText(payload.sign, CFG.MAX_SIGN);
  if (!text) return { ok: false, reason: '先选一句祝福语吧', count: st.items.length };
  st.items.push({
    itemId: it.id,
    text: text,
    sign: sign,
    isPrivate: !!payload.isPrivate,
    from: cleanText(payload.from, CFG.MAX_SIGN),
    at: Date.now()
  });
  save(st);
  return { ok: true, count: st.items.length, item: st.items[st.items.length - 1] };
}

/* ---------- 渲染数据：把 items 分配到挂点 ---------- */
function slotView(state) {
  const st = state || load();
  const view = SLOTS.map((s, i) => ({ i: i, x: s.x, y: s.y, id: '', emoji: '', name: '', img: '', hasImg: false, count: 0, video: false, gold: false }));
  st.items.forEach((w, idx) => {
    const s = view[idx % SLOTS.length];
    const it = itemById(w.itemId);
    if (!it) return;
    s.count += 1;
    if (!s.emoji) {
      s.id = it.id;
      s.emoji = it.emoji;
      s.name = it.name;
      s.img = '/assets/items/' + it.id + '.webp';
      s.hasImg = hasImg(it.id);
      s.video = !!it.video;
      s.gold = !!it.gold;
    }
  });
  return view.filter(s => s.count > 0);
}

/* 收到的祝福（好友通过链接送回） */
function loadInbox() {
  let a = null;
  try { a = wx.getStorageSync(KEY_INBOX); } catch (e) { a = null; }
  return Array.isArray(a) ? a : [];
}
function pushInbox(entry) {
  const a = loadInbox();
  a.unshift(entry);
  while (a.length > 100) a.pop();
  try { wx.setStorageSync(KEY_INBOX, a); } catch (e) {}
  return a;
}
function inboxView() {
  return loadInbox().map(w => {
    const it = itemById(w.itemId) || { emoji: '🎁', name: '祝福' };
    return {
      emoji: it.emoji,
      name: it.name,
      img: '/assets/items/' + it.id + '.webp',
      text: w.text,
      sign: w.sign || '一位朋友',
      at: w.at || 0,
      read: !!w.read,
      hidden: !isOpen() && !w.isPrivate
    };
  });
}

/* 未读条数（拆信仪式用） */
function unreadCount() {
  return loadInbox().filter(w => !w.read).length;
}

/* 标记第 idx 封已拆开（本地） */
function markInboxRead(idx) {
  const a = loadInbox();
  if (a[idx] && !a[idx].read) {
    a[idx].read = 1;
    a[idx].readAt = Date.now();
    try { wx.setStorageSync(KEY_INBOX, a); } catch (e) {}
  }
  return a;
}

/* 记录「已看过开树」——用于只在第一次自动播放拆信仪式 */
function markOpenSeen(state) {
  const st = state || load();
  if (st.openSeen) return st;
  st.openSeen = true;
  save(st);
  return st;
}

/* ---------- 快照编解码（分享用） ----------
   S1.<每个挂饰的库索引 base36，用 . 分隔>
   例：S1.6.3.1a  → 解析回 3 个挂饰
   异常一律安全降级为空树，不抛错 */
function encodeSnapshot(state) {
  const st = state || load();
  const codes = st.items.slice(0, 40).map(w => {
    const i = idxOf(w.itemId);
    return i < 0 ? '' : i.toString(36);
  }).filter(Boolean);
  return 'S1.' + (codes.length ? codes.join('.') : '0');
}
function decodeSnapshot(str) {
  const empty = { ok: false, items: [], count: 0 };
  if (!str || typeof str !== 'string') return empty;
  const m = str.match(/^S1\.([0-9a-z.]*)$/);
  if (!m) return empty;
  const parts = m[1].split('.').filter(Boolean);
  const items = [];
  parts.forEach(p => {
    const i = parseInt(p, 36);
    if (!isNaN(i) && i >= 0 && i < ITEMS.length) items.push(ITEMS[i].id);
  });
  return { ok: items.length > 0, items: items, count: items.length };
}
/* 把快照还原成「渲染用的假 state」 */
function snapshotState(items) {
  return {
    v: 1, treeId: 'snap', owner: '', sign: '', createdAt: 0, openSeen: true,
    items: (items || []).map(id => ({ itemId: id, text: '', sign: '', isPrivate: false, from: '', at: 0 }))
  };
}

/* ---------- 鎏金挂饰解锁（看激励视频 / 未接广告则默认开放） ---------- */
const KEY_GOLD = 'springGoldV1';
function goldUnlocked() {
  if (!CFG.AD.REWARDED) return true;
  try { return !!wx.getStorageSync(KEY_GOLD); } catch (e) { return false; }
}
function unlockGold() {
  try { wx.setStorageSync(KEY_GOLD, 1); } catch (e) {}
}

module.exports = {
  load, save, blankTree, setDecor, addWish, slotView,
  countdown, isOpen, openTime,
  loadInbox, pushInbox, inboxView, unreadCount, markInboxRead, markOpenSeen,
  encodeSnapshot, decodeSnapshot, snapshotState,
  itemById, idxOf, cleanText, randPick, randId, dayKey,
  goldUnlocked, unlockGold,
  _testClock
};
