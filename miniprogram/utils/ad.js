/* ============================================================
   广告封装（插屏 / 激励视频 / Banner）
   - 未填 adUnitId 时全部静默跳过，不影响任何流程
   - 插屏有频控：间隔 + 每日上限，避免骚扰
   - 上架前需先开通流量主（个人主体累计 1000 独立访客后开放）
   ============================================================ */

const CFG = require('./config.js');
const KEY_AD = 'springAdV1';

let _inter = null;
let _reward = null;
let _memo = null;

function todayKey() {
  const d = new Date();
  const p = n => (n < 10 ? '0' : '') + n;
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function readMemo() {
  if (_memo) return _memo;
  let m = null;
  try { m = wx.getStorageSync(KEY_AD); } catch (e) { m = null; }
  if (!m || typeof m !== 'object') m = { day: '', count: 0, last: 0 };
  if (m.day !== todayKey()) { m.day = todayKey(); m.count = 0; }
  _memo = m;
  return m;
}
function writeMemo() {
  if (!_memo) return;
  try { wx.setStorageSync(KEY_AD, _memo); } catch (e) {}
}

/* 预热：提前创建实例，减少首次展示延迟 */
function warmup() {
  if (CFG.AD.INTERSTITIAL && wx.createInterstitialAd) {
    try {
      _inter = wx.createInterstitialAd({ adUnitId: CFG.AD.INTERSTITIAL });
      _inter.onError(function () {});
    } catch (e) { _inter = null; }
  }
  if (CFG.AD.REWARDED && wx.createRewardedVideoAd) {
    try {
      _reward = wx.createRewardedVideoAd({ adUnitId: CFG.AD.REWARDED });
      _reward.onError(function () {});
    } catch (e) { _reward = null; }
  }
}

function canShow() {
  const m = readMemo();
  if (m.count >= CFG.AD_DAILY_MAX) return false;
  const last = m.last || 0;
  if (last && (Date.now() - last) / 1000 < CFG.AD_INTERVAL_SEC) return false;
  return true;
}

/* 插屏：不传回调也能用；never 打断输入流程（只在提交成功后调用） */
function showInterstitial(done) {
  const finish = function (shown) { if (typeof done === 'function') done(shown); };
  if (!CFG.AD.INTERSTITIAL) return finish(false);
  if (!canShow()) return finish(false);
  if (!_inter) warmup();
  if (!_inter) return finish(false);
  try {
    _inter.show().then(function () {
      const m = readMemo();
      m.count += 1;
      m.last = Date.now();
      writeMemo();
      finish(true);
    }).catch(function () { finish(false); });
  } catch (e) { finish(false); }
}

/* 激励视频：看到底才给奖励，中途退出不给 */
function showRewarded(onReward) {
  const give = function (ok) { if (typeof onReward === 'function') onReward(!!ok); };
  if (!CFG.AD.REWARDED) { give(false); return; }
  if (!_reward) warmup();
  if (!_reward) { give(false); return; }
  let settled = false;
  const onClose = function (res) {
    if (settled) return;
    settled = true;
    _reward.offClose(onClose);
    give(res && res.isEnded);
  };
  _reward.onClose(onClose);
  _reward.show().catch(function () {
    _reward.load().then(function () { return _reward.show(); }).catch(function () { give(false); });
  });
}

module.exports = { warmup, showInterstitial, showRewarded, canShow };
