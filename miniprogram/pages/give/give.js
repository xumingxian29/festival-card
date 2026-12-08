const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const outbox = require('../../utils/outbox.js');
const invite = require('../../utils/invite.js');
const track = require('../../utils/track.js');

Page({
  data: {
    cdText: '',
    open: false,
    treeCount: 0,
    cdLabel: CFG.OPEN_LABEL,
    outbox: [],
    query: '',
    panelVisible: false,
    given: null,
    sign: ''
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const st = engine.load();
    const c = engine.countdown();
    const people = outbox.people().map(w => {
      const it = engine.itemById(w.itemId) || { emoji: '🧧', name: '祝福' };
      const d = new Date(w.at || 0);
      const p = n => (n < 10 ? '0' : '') + n;
      return {
        name: w.name,
        emoji: it.emoji,
        itemName: it.name,
        date: (d.getMonth() + 1) + '-' + p(d.getDate())
      };
    });
    this.setData({
      cdText: c.text,
      open: c.open,
      treeCount: st.items.length,
      sign: st.sign || '',
      outbox: people
    });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  /* 三个入口：写写好友 / 发到微信群 / 建共创树 */
  openWrite() {
    track.track('giveOpen');
    this.setData({ panelVisible: true, given: null });
  },

  closePanel() {
    this.setData({ panelVisible: false });
  },

  onSubmit(e) {
    const d = e.detail;
    const it = engine.itemById(d.itemId) || { id: '', emoji: '🧧', name: '祝福' };
    this._given = { itemId: it.id, name: it.name, emoji: it.emoji, sign: d.sign || '' };
    outbox.add({ name: d.sign || '', itemId: it.id });
    track.track('giveSubmitted');
    this.setData({
      panelVisible: false,
      given: { emoji: it.emoji, name: it.name, sign: d.sign || '一位朋友' }
    }, () => this.refresh());
    wx.showToast({ title: '写好了，发给 TA 吧', icon: 'none' });
  },

  tapGroup() {
    wx.showToast({ title: '共创树需要云开发，排在 P2', icon: 'none' });
  },

  /* 搜索框：粘贴好友的邀请链接直达 */
  onQuery(e) {
    this.setData({ query: e.detail.value || '' });
  },

  pasteLink() {
    const that = this;
    wx.getClipboardData({
      success(res) {
        const text = (res && res.data) || '';
        that.setData({ query: text });
        that.locate(text);
      },
      fail() { wx.showToast({ title: '读不到剪贴板，手动粘贴吧', icon: 'none' }); }
    });
  },

  doSearch() {
    this.locate(this.data.query);
  },

  locate(text) {
    const r = invite.parse(text);
    if (!r) {
      wx.showToast({ title: '没认出邀请链接，确认一下再试', icon: 'none' });
      return;
    }
    if (r.needBackend) {
      wx.showToast({ title: '树号要等云开发上线，先用链接邀请', icon: 'none', duration: 2200 });
      return;
    }
    wx.navigateTo({ url: '/pages/tree/tree?' + invite.toQuery(r) });
  },

  onShareAppMessage() {
    const st = engine.load();
    const g = this._given;
    const s = engine.encodeSnapshot(st);
    const who = (g && g.sign) || st.sign || st.owner || '一位朋友';
    track.track('giveShare');
    return {
      title: g
        ? who + ' 给你挂了个「' + g.name + '」，除夕一起拆 🧧'
        : '新年来挂棵树，除夕 20:00 一起拆 🎋',
      path: '/pages/tree/tree?s=' + s + '&o=' + encodeURIComponent(who)
    };
  }
});
