/* ============================================================
   送出记录（零后端版）：谁送过、送了什么、什么时候
   —— 只存本地，用于「还没送过 / 送过谁」列表
   ============================================================ */

const KEY = 'springOutboxV1';
const MAX = 50;

function clean(s, max) {
  let t = String(s == null ? '' : s)
    .replace(/[<>"'`\\]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const arr = Array.from(t);
  if (max && arr.length > max) t = arr.slice(0, max).join('');
  return t;
}

function load() {
  let a = null;
  try { a = wx.getStorageSync(KEY); } catch (e) { a = null; }
  return Array.isArray(a) ? a : [];
}

function save(a) {
  const list = (a || []).slice(0, MAX);
  try { wx.setStorageSync(KEY, list); } catch (e) {}
  return list;
}

/* 记一条：name 可为空（匿名送给「一位朋友」） */
function add(entry) {
  const a = load();
  a.unshift({
    name: clean(entry && entry.name, 12),
    itemId: (entry && entry.itemId) || '',
    at: Date.now()
  });
  return save(a);
}

function clear() {
  return save([]);
}

/* 同一个人只留最近一条，避免列表里重复堆人 */
function people() {
  const seen = {};
  const out = [];
  load().forEach(function (w) {
    const key = w.name || '一位朋友';
    if (seen[key]) return;
    seen[key] = 1;
    out.push({ name: key, itemId: w.itemId, at: w.at });
  });
  return out;
}

module.exports = { load, add, clear, people, MAX };
