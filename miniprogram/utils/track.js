/* ============================================================
   轻埋点：只存本地计数，不上报、不采集个人信息
   用途：自己看转化（挂饰选择分布 / 分享次数 / 开树查看）
   ============================================================ */

const KEY = 'springTrackV1';

function load() {
  let o = null;
  try { o = wx.getStorageSync(KEY); } catch (e) { o = null; }
  return o && typeof o === 'object' ? o : {};
}
function track(name) {
  if (!name) return;
  const o = load();
  o[name] = (o[name] || 0) + 1;
  try { wx.setStorageSync(KEY, o); } catch (e) {}
}
function stats() { return load(); }

module.exports = { track, stats };
