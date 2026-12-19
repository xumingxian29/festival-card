const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const decor = require('../../utils/decor.js');
const track = require('../../utils/track.js');

Page({
  data: {
    name: '',
    scenes: [],
    toppers: [],
    quick: [],
    preview: {},
    dirty: false
  },

  onLoad() {
    const st = engine.load();
    this._decor = decor.normalize(st.decor);
    /* 树名只从固定快捷词里选：已存的名字在列表里就沿用，否则默认最后一个「我的新春树」 */
    const cur = decor.QUICK_NAMES.indexOf(st.owner) >= 0
      ? st.owner
      : decor.QUICK_NAMES[decor.QUICK_NAMES.length - 1];
    this.build(cur);
    track.track('decorOpen');
  },

  build(name) {
    const d = this._decor;
    this.setData({
      name: name,
      quick: decor.QUICK_NAMES.map(n => ({ name: n, sel: n === name })),
      scenes: decor.SCENES.map(s => ({
        key: s.key, name: s.name, sel: s.key === d.scene,
        style: 'linear-gradient(180deg,' + s.bg[0] + ',' + s.bg[1] + ' 45%,' + s.bg[2] + ')'
      })),
      toppers: decor.TOPPERS.map(t => ({
        id: t.id, name: t.name, emoji: t.emoji, sel: t.id === d.top
      })),
      preview: decor.view(d)
    });
  },

  useQuick(e) {
    const v = e.currentTarget.dataset.name || '';
    this.build(v);
    this.setData({ dirty: true });
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
  },

  pickScene(e) {
    const key = e.currentTarget.dataset.key;
    this._decor = decor.normalize({ scene: key, top: this._decor.top });
    this.build(this.data.name);
    this.setData({ dirty: true });
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
  },

  pickTop(e) {
    const id = e.currentTarget.dataset.id;
    this._decor = decor.normalize({ scene: this._decor.scene, top: id });
    this.build(this.data.name);
    this.setData({ dirty: true });
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
  },

  doRandom() {
    this._decor = decor.random();
    this.build(this.data.name);
    this.setData({ dirty: true });
    wx.showToast({ title: '随机搭配好啦 🎲', icon: 'none' });
  },

  save() {
    const st = engine.load();
    st.decor = this._decor;
    const name = engine.cleanText(this.data.name, 12);
    st.owner = name || decor.QUICK_NAMES[decor.QUICK_NAMES.length - 1];
    engine.save(st);
    track.track('decorSave');
    wx.showToast({ title: '装扮好啦 🎨', icon: 'none' });
    setTimeout(function () { wx.navigateBack({ fail: function () { wx.reLaunch({ url: '/pages/home/home' }); } }); }, 520);
  }
});
