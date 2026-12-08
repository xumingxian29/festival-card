// 收卡页 · 读分享参数 → 拆卡 → 保存/回赠（移植自 H5 v0.9.0，引流优化 R1/R3 增强）
const { ACTIVE_TPLS, themeOf, shareTitle, LUCK } = require('../../utils/library.js');
const engine = require('../../utils/engine.js');
const card = require('../../utils/card.js');
const track = require('../../utils/track.js');

let canvasNode = null;

Page({
  data: {
    stage: 'seal',
    verTag: '',
    cardTitle: '',
    greet: '',
    tplSrc: '',
    rHint: '',          // 拆前悬念：据说是一张 ★★★★ 的卡
    saved: false        // 保存成功后显示分享引导（引流优化 R4）
  },

  onLoad(options) {
    track.track('receiveOpen');
    /* 解析分享参数：t=模板id, w=祝福文本, r=星级预告, h=接龙手数, s=署名（URL 编码）；缺省按随机处理 */
    let tplId = null, text = null, r = 0, h = 0, s = '';
    try {
      if (options && options.t) {
        const t = themeOf(decodeURIComponent(options.t));
        if (t) tplId = t.id;
      }
      if (options && options.w) {
        const w = decodeURIComponent(options.w);
        if (w && w.length <= 60) text = w;
      }
      if (options && options.r) {
        const n = parseInt(options.r, 10);
        if (n >= 3 && n <= 5) r = n;
      }
      if (options && options.h) {
        const hn = parseInt(options.h, 10);
        if (hn >= 0 && hn < 999) h = hn;
      }
      if (options && options.s) {
        s = decodeURIComponent(options.s).replace(/[<>"'\\\n\r]/g, '').trim().slice(0, 10);
      }
    } catch (e) { /* 参数异常按随机处理 */ }
    if (!tplId) tplId = ACTIVE_TPLS[engine.randPick(ACTIVE_TPLS.length)].id;
    if (!text) text = '圣诞快乐，祝你来年好运 🎁';

    this._tplId = tplId;
    this._text = text;
    this._r = r;
    this._h = h;
    this._s = s;
    const t = themeOf(tplId);
    let stars = '';
    for (let i = 0; i < r; i++) stars += '★';
    const lk = LUCK[r] || LUCK[3];
    this.setData({
      verTag: t.ver + ' · ' + (t.pool === 'xmas' ? '冬日限定' : '今日限定'),
      cardTitle: t.prefix + t.name,
      greet: text,
      tplSrc: t.src,
      rHint: r ? ('据透露：这是一张 ' + stars + ' · ' + lk.emo + lk.name + ' 手气的卡 ✨') : '',
      relayHint: h > 0 ? ('🔗 这是接龙里的第 ' + (h + 1) + ' 张卡 · 前面还有人送过') : '',
      /* R16 署名：拆卡页标题直接点名是谁送的 */
      fromTitle: s ? ('✉️ ' + s + ' 送了你一张贺卡') : '有人送了你一张贺卡',
      fromSub: s ? '' : '来自一位朋友的冬日心意'
    });
  },

  /* 点「拆开」 */
  openCard() {
    track.track('openCard');
    this.setData({ stage: 'card' });
  },

  /* 保存 / 分享这张：Canvas 合成成品图后保存相册 */
  async saveThis() {
    wx.showLoading({ title: '合成中…' });
    try {
      const canvas = await this.ensureCanvas();
      await card.renderCard(canvas, this._tplId, this._text, card.H5_LINK);
      const filePath = await card.exportCard(canvas);
      wx.hideLoading();
      track.track('save');
      this.setData({ saved: true });
      try {
        await card.saveToAlbum(filePath);
        wx.showToast({ title: '已保存到相册 ✅', icon: 'none' });
      } catch (e) {
        wx.showModal({
          title: '需要相册权限',
          content: '请在设置中允许「保存到相册」后再保存',
          confirmText: '去设置',
          success: res => { if (res.confirm) wx.openSetting(); }
        });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '生成失败，再试一次', icon: 'none' });
    }
  },

  ensureCanvas() {
    return new Promise((resolve, reject) => {
      if (canvasNode) { resolve(canvasNode); return; }
      wx.createSelectorQuery().in(this)
        .select('#rvCanvas')
        .fields({ node: true, size: true })
        .exec(res => {
          if (!res || !res[0] || !res[0].node) { reject(new Error('canvas init fail')); return; }
          canvasNode = res[0].node;
          try { card.preloadAll(canvasNode); } catch (e) {}
          resolve(canvasNode);
        });
    });
  },

  /* 回赠闭环（引流优化 R1）：跳首页并自动开抽，抽完的卡再分享就形成裂变循环 */
  giveBack() {
    track.track('giveBack');
    /* R15 接龙：回赠出去的卡手数 +1，越传越靠前 */
    wx.reLaunch({ url: '/pages/home/home?auto=1&h=' + ((this._h || 0) + 1) });
  },

  /* 收卡页转发：替 TA 抽一张（不诱导，纯分享） */
  onShareAppMessage() {
    const cur = themeOf(this._tplId);
    /* R16 署名继续随转发路径传递 */
    const sParam = this._s ? ('&s=' + encodeURIComponent(this._s)) : '';
    return {
      title: shareTitle(cur, this._r || 4),
      path: '/pages/receive/receive?t=' + this._tplId + '&w=' + encodeURIComponent(this._text) + '&r=' + (this._r || 3) + '&h=' + (this._h || 0) + sParam,
      imageUrl: this.data.tplSrc
    };
  }
});
