/* ============================================================
   抽卡引擎 · 小程序移植版（源自 H5 v0.9.0）
   概率：5★ 6% / 4★ 15% / 3★ 79%；保底 10 出 4★+，30 出 5★
   storage 键沿用 xmasGacha（H5 与小程序互通口径）
   ============================================================ */

const { ACTIVE_TPLS: TPL_LIBRARY, genWish, santaSay, LUCK } = require('./library.js');

function randPick(n) { return Math.floor(Math.random() * n); }

/* —— 保底状态 —— */
let GK = { c:0, p4:0, p5:0, got:{} };
try {
  const gk = wx.getStorageSync('xmasGacha');
  if (gk && typeof gk.c === 'number') GK = gk;
} catch (e) {}

function saveGK() { try { wx.setStorageSync('xmasGacha', GK); } catch (e) {} }

function rollRarity() {
  GK.c++; GK.p4++; GK.p5++;
  let r;
  if (GK.p5 >= 30)      r = 5;
  else if (GK.p4 >= 10) r = Math.random() < 0.08 ? 5 : 4;
  else {
    const x = Math.random();
    r = x < 0.06 ? 5 : (x < 0.21 ? 4 : 3);
  }
  if (r >= 4) GK.p4 = 0;
  if (r === 5) GK.p5 = 0;
  saveGK();
  return r;
}

function drawFrom(pool, r) {
  let cand = pool.filter(x => x.r === r);
  if (!cand.length) cand = pool;
  return cand[randPick(cand.length)];
}

/* 一次完整祈愿：返回 { tpl, word, r, isNew, boosted }，连续不重复同模板 */
function wishOnce(currentTplId, greetingPool, cat) {
  /* 每日首抽：当日第一抽保底 4★+，并维护连抽天数 */
  const today = todayStr();
  let boosted = false;
  if (GK.lastDay !== today) {
    boosted = true;
    GK.streak = (GK.lastYday === yesterdayStr()) ? ((GK.streak || 0) + 1) : 1;
    GK.lastYday = today;
    GK.lastDay = today;
  }
  const r0 = rollRarity();
  let r = r0;
  if (boosted && r < 4) { r = 4; GK.p4 = 0; saveGK(); }
  /* 连抽满 7 天当日首抽直接 5★（对标瑞幸/抽卡类签到阶梯：R5 融合） */
  if (boosted && GK.streak > 0 && GK.streak % 7 === 0 && r < 5) { r = 5; GK.p5 = 0; saveGK(); }

  let t = drawFrom(TPL_LIBRARY, r);
  if (t.id === currentTplId) {
    const alt = TPL_LIBRARY.filter(x => x.r === r && x.id !== currentTplId);
    if (alt.length) t = alt[randPick(alt.length)];
  }
  /* R9：祝福语随机生成（70% 现场生成 / 30% 精选圣诞句），不再给用户选 */
  let wordText;
  if (Math.random() < 0.7) {
    wordText = genWish(cat);
  } else {
    let wpool = greetingPool.filter(w => w.sc === 'xmas');
    if (!wpool.length) wpool = greetingPool;
    wordText = drawFrom(wpool, r).t;
  }
  const w = { t: wordText, sc: t.sc };
  const isNew = !GK.got['t' + t.id];
  GK.got['t' + t.id] = 1;
  /* R15 同步自 H5：整活卡彩蛋（12%，不影响星级保底）+ 连续非酋计数 */
  const joker = Math.random() < 0.12;
  GK.low = (r === 3) ? ((GK.low || 0) + 1) : 0;
  saveGK();
  recordPull(t, w, r);
  return {
    tpl: t, word: w, r: r, isNew: isNew, boosted: boosted,
    joker: joker, lowStreak: GK.low,
    luck: LUCK[r] || LUCK[3],
    santa: santaSay(r, joker),
    left4: Math.max(0, 10 - GK.p4)
  };
}

/* —— 抽卡记录（对标「历史成就页」：本地留最近 6 抽，可回头再用）—— */
const RECENT_KEY = 'xmasRecent';
function recordPull(tpl, word, r) {
  try {
    let list = wx.getStorageSync(RECENT_KEY);
    if (!Array.isArray(list)) list = [];
    list.unshift({ id: tpl.id, name: tpl.name, r: r, t: word.t, at: Date.now() });
    if (list.length > 6) list = list.slice(0, 6);
    wx.setStorageSync(RECENT_KEY, list);
  } catch (e) {}
}
function recentPulls() {
  try {
    const list = wx.getStorageSync(RECENT_KEY);
    if (Array.isArray(list)) return list;
  } catch (e) {}
  return [];
}

function pityText() {
  const streak = (GK.streak && GK.streak >= 2) ? (' ｜ 🔥 连抽 ' + GK.streak + ' 天') : '';
  return '已祈愿 ' + GK.c + ' 次 ｜ ' + (10 - GK.p4) + ' 抽内必出 4★+ · ' + (30 - GK.p5) + ' 抽内必出 5★' + streak;
}

/* —— 每日首抽加成（引流优化 R2：每天回来抽第一把必出 4★+，并累计连抽天数）—— */
let _clock = null;              // 测试可注入假日期
function _testClock(s) { _clock = s; }
function _pad(n) { return n < 10 ? '0' + n : '' + n; }
function _dayStr(d) { return d.getFullYear() + '-' + _pad(d.getMonth() + 1) + '-' + _pad(d.getDate()); }
function todayStr() { if (_clock) return _clock; return _dayStr(new Date()); }
function yesterdayStr() {
  let d;
  if (_clock) {
    const p = _clock.split('-');
    d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  } else {
    d = new Date();
  }
  d.setDate(d.getDate() - 1);
  /* R15 修复：统一补零格式，避免「2026-01-01 vs 2026-1-1」比较失配导致连抽断档 */
  return _dayStr(d);
}

function starStr(r) {
  let s = '';
  for (let i = 0; i < r; i++) s += '★';
  return s;
}

/* —— 图鉴 —— */
function bookData() {
  let got = 0;
  const cells = TPL_LIBRARY.map(t => {
    const has = !!GK.got['t' + t.id];
    if (has) got++;
    return { id:t.id, name: has ? t.name : '？？？', src:t.src, r:t.r, stars:starStr(t.r), has:has };
  });
  return {
    cells: cells,
    got: got,
    total: TPL_LIBRARY.length,
    allGot: got === TPL_LIBRARY.length,
    sub: '已点亮 ' + got + ' / ' + TPL_LIBRARY.length +
         (got === TPL_LIBRARY.length ? ' ｜ 🏆 全图鉴达成 · 心意收藏家！' : ' ｜ 继续抽卡点亮更多贺卡')
  };
}

module.exports = { GK, randPick, rollRarity, drawFrom, wishOnce, pityText, starStr, bookData, saveGK, _testClock, recentPulls };
