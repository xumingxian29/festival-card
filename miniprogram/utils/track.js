/* ============================================================
   轻量埋点（引流优化 R3）：纯本地 storage，零上传零账号。
   键 xmasStats。数据出口：首页连点顶部小标签 3 次 → 弹窗展示 + 可复制。
   ============================================================ */

const KEYS = ['open', 'wish', 'gen', 'save', 'shareTap', 'receiveOpen', 'openCard', 'giveBack'];

function load() {
  try {
    const s = wx.getStorageSync('xmasStats');
    if (s && typeof s === 'object') return s;
  } catch (e) {}
  return {};
}

function track(k) {
  const s = load();
  s[k] = (s[k] || 0) + 1;
  s._last = Date.now();
  try { wx.setStorageSync('xmasStats', s); } catch (e) {}
  return s;
}

/* 文本摘要：open:3 | wish:10 | ... */
function text() {
  const s = load();
  const parts = KEYS.map(k => k + ':' + (s[k] || 0));
  let t = parts.join(' ｜ ');
  if (s._last) {
    const d = new Date(s._last);
    t += ' ｜ 最近活跃 ' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  return t;
}

module.exports = { track, text, KEYS };
