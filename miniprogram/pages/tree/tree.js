const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const track = require('../../utils/track.js');
const poster = require('../../utils/poster.js');
const decor = require('../../utils/decor.js');

Page({
  data: {
    ownerName: '一位朋友',
    openLabel: CFG.OPEN_LABEL,
    open: false,
    cdText: '',
    slots: [],
    count: 0,
    panelVisible: false,
    useImages: CFG.USE_ITEM_IMAGES,
    useTree: CFG.USE_TREE_IMAGE,
    treeImg: CFG.TREE_IMAGE,
    failed: {},
    zoom: null,
    decorView: decor.view(null)
  },

  onLoad(options) {
    const dec = engine.decodeSnapshot(options && options.s);
    this._items = dec.items;
    this._raw = (options && options.s) || '';
    let o = '一位朋友';
    try { o = decodeURIComponent((options && options.o) || '') || o; } catch (e) {}
    this._owner = engine.cleanText(o, 12) || '一位朋友';
    this._decor = decor.decode(options && options.d);

    const c = engine.countdown();
    this.setData({
      ownerName: this._owner,
      open: c.open,
      cdText: c.text,
      count: dec.count,
      slots: this.buildSlots(engine.snapshotState(dec.items)),
      decorView: decor.view(this._decor)
    });
    track.track('friendTreeOpen');
  },

  buildSlots(st) {
    const failed = this.data.failed || {};
    return engine.slotView(st).map(s => Object.assign({}, s, {
      hasImg: this.data.useImages && s.hasImg && !failed[s.id]
    }));
  },

  onImgErr(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    const failed = Object.assign({}, this.data.failed);
    failed[id] = 1;
    this.setData({ failed: failed }, () => {
      this.setData({ slots: this.buildSlots(engine.snapshotState(this._items)) });
    });
  },

  /* 点挂饰 → 放大查看 */
  tapSlot(e) {
    const idx = parseInt(e.currentTarget.dataset.idx, 10);
    const s = (this.data.slots || [])[idx];
    if (!s || (!s.emoji && !s.name)) return;
    this.setData({
      zoom: {
        hasImg: !!s.hasImg,
        img: s.img || '',
        emoji: s.emoji || '',
        name: s.name || '',
        count: s.count || 1
      }
    });
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
  },

  closeZoom() {
    this.setData({ zoom: null });
  },

  noop() {},

  /* 挂饰面板仅浏览：无输入、无提交 */
  openPanel() {
    track.track('friendPanelOpen');
    this.setData({ panelVisible: true });
  },

  closePanel() {
    this.setData({ panelVisible: false });
  },

  /* 也给自己种一棵：回到自己的树 */
  goMine() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  /* 存一棵树的合影 */
  savePoster() {
    poster.run(this, {
      slots: this.data.slots || [],
      owner: this.data.ownerName || '一位朋友',
      count: this.data.count,
      treeSrc: this.data.useTree ? this.data.treeImg : '',
      bg: decor.sceneByKey(this._decor.scene).bg,
      topperEmoji: decor.topById(this._decor.top).emoji
    }).then(function (ok) { if (ok) track.track('friendTreePoster'); });
  },

  onShareAppMessage() {
    return {
      title: '这棵新春挂福树挺好看，来看看 🎋',
      path: '/pages/tree/tree?s=' + this._raw + '&o=' + encodeURIComponent(this._owner) + '&d=' + decor.encode(this._decor)
    };
  }
});
