const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const { ITEMS } = require('../../utils/library.js');
const ad = require('../../utils/ad.js');
const track = require('../../utils/track.js');

Page({
  data: {
    ownerName: '一位朋友',
    openLabel: CFG.OPEN_LABEL,
    open: false,
    cdText: '',
    slots: [],
    count: 0,
    panelVisible: false,
    given: false,
    givenEmoji: '',
    givenName: '',
    useImages: CFG.USE_ITEM_IMAGES,
    useTree: CFG.USE_TREE_IMAGE,
    treeImg: CFG.TREE_IMAGE,
    failed: {},
    zoom: null
  },

  onLoad(options) {
    ad.warmup();
    const dec = engine.decodeSnapshot(options && options.s);
    this._items = dec.items;
    this._raw = (options && options.s) || '';
    this._given = null;
    let o = '一位朋友';
    try { o = decodeURIComponent((options && options.o) || '') || o; } catch (e) {}
    this._owner = engine.cleanText(o, 12) || '一位朋友';

    const c = engine.countdown();
    this.setData({
      ownerName: this._owner,
      open: c.open,
      cdText: c.text,
      count: dec.count,
      slots: this.buildSlots(engine.snapshotState(dec.items))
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

  openPanel() {
    track.track('friendPanelOpen');
    this.setData({ panelVisible: true });
  },

  closePanel() {
    this.setData({ panelVisible: false });
  },

  onSubmit(e) {
    const d = e.detail;
    const it = engine.itemById(d.itemId) || ITEMS[0];
    this._given = {
      itemId: it.id,
      idx: engine.idxOf(it.id),
      text: d.text,
      sign: d.sign,
      isPrivate: d.isPrivate
    };
    track.track('friendWishAdded');
    this.setData({
      panelVisible: false,
      given: true,
      givenEmoji: it.emoji,
      givenName: it.name
    });
    wx.vibrateShort && wx.vibrateShort({ type: 'medium' });
    ad.showInterstitial();
  },

  /* 也给自己种一棵：把收到的挂饰快照带过去，回来就是自己的树 */
  goMine() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  onShareAppMessage() {
    /* 挂完祝福 → 把祝福送回给对方；没挂 → 转发这棵树 */
    if (this._given) {
      const g = this._given;
      const st = engine.load();
      const mySign = g.sign || st.owner || '';
      track.track('wishReturned');
      return {
        title: '我在「' + this._owner + '」的树上挂了个 ' + g.name + '，也送给你 🧧',
        path: '/pages/home/home?w=' + encodeURIComponent(g.text) +
              '&i=' + g.idx +
              '&s=' + encodeURIComponent(mySign) +
              '&f=' + encodeURIComponent(mySign)
      };
    }
    return {
      title: '这棵树上有好多祝福，来看看 🎋',
      path: '/pages/tree/tree?s=' + this._raw + '&o=' + encodeURIComponent(this._owner)
    };
  }
});
