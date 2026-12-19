const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const track = require('../../utils/track.js');

Page({
  data: {
    cdText: '',
    open: false,
    treeCount: 0,
    cdLabel: CFG.OPEN_LABEL
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const st = engine.load();
    const c = engine.countdown();
    this.setData({
      cdText: c.text,
      open: c.open,
      treeCount: st.items.length
    });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  tapGroup() {
    wx.showToast({ title: '共创树需要云开发，排在 P2', icon: 'none' });
  },

  onShareAppMessage() {
    const st = engine.load();
    const s = engine.encodeSnapshot(st);
    const who = st.owner || '一位朋友';
    track.track('giveShare');
    return {
      title: '新年来挂棵树，除夕 20:00 一起拆 🎋',
      path: '/pages/tree/tree?s=' + s + '&o=' + encodeURIComponent(who)
    };
  }
});
