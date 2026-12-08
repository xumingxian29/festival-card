const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const ad = require('../../utils/ad.js');
const track = require('../../utils/track.js');
const profile = require('../../utils/profile.js');

Page({
  data: {
    ownerName: '',
    openLabel: CFG.OPEN_LABEL,
    open: false,
    cdText: '',
    slots: [],
    count: 0,
    inbox: [],
    inboxOpen: false,
    panelVisible: false,
    target: '自己',
    useImages: CFG.USE_ITEM_IMAGES,
    useTree: CFG.USE_TREE_IMAGE,
    treeImg: CFG.TREE_IMAGE,
    adBanner: CFG.AD.BANNER,
    soloMode: CFG.SOLO_MODE,
    avatar: '',
    failed: {},
    zoom: null
  },

  onLoad(options) {
    ad.warmup();
    this.readReturn(options);
    this.refresh();
    track.track('homeOpen');
  },

  onShow() {
    const c = engine.countdown();
    if (c.open && !this.data.open) track.track('treeOpened');
    this.refresh();
  },

  /* 好友通过链接送回祝福：/pages/home/home?w=文本&i=挂饰索引&s=署名&f=来自 */
  readReturn(options) {
    if (!options || !options.w) return;
    let text = '';
    try { text = decodeURIComponent(options.w); } catch (e) { text = ''; }
    text = engine.cleanText(text, CFG.MAX_TEXT);
    if (!text) return;
    const idx = parseInt(options.i, 10);
    const lib = require('../../utils/library.js');
    const picked = (!isNaN(idx) && idx >= 0 && idx < lib.ITEMS.length) ? lib.ITEMS[idx] : null;
    let sign = '';
    try { sign = decodeURIComponent(options.s || ''); } catch (e) { sign = ''; }
    let from = '';
    try { from = decodeURIComponent(options.f || ''); } catch (e) { from = ''; }
    engine.pushInbox({
      itemId: picked ? picked.id : lib.ITEMS[0].id,
      text: text,
      sign: engine.cleanText(sign || from, CFG.MAX_SIGN),
      at: Date.now()
    });
    track.track('wishReceived');
    wx.showToast({ title: '收到一条新春祝福 🧧', icon: 'none', duration: 2000 });
  },

  refresh() {
    const st = engine.load();
    const c = engine.countdown();
    const pf = profile.load();
    this.setData({
      ownerName: st.owner || '',
      avatar: pf.avatar || '',
      open: c.open,
      cdText: c.text,
      count: st.items.length,
      slots: this.buildSlots(st),
      inbox: CFG.SOLO_MODE ? [] : engine.inboxView().slice(0, 20),
      inboxOpen: c.open
    });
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
    this.setData({ failed: failed }, () => this.refresh());
  },

  /* 点树上的挂饰 → 放大查看（图片/emoji 都支持） */
  tapSlot(e) {
    const idx = parseInt(e.currentTarget.dataset.idx, 10);
    const s = (this.data.slots || [])[idx];
    if (!s || (!s.emoji && !s.name)) return;
    track.track('slotZoom');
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

  /* 阻止弹层内部点击穿透到遮罩 */
  noop() {},

  /* 改树的名字（署名沿用上次） */
  editName() {
    const that = this;
    const st = engine.load();
    wx.showModal({
      title: '这棵树叫什么',
      editable: true,
      placeholderText: '比如：小明的树',
      content: st.owner || '',
      success(res) {
        if (!res.confirm) return;
        const v = engine.cleanText(res.content, 12);
        if (!v) return;
        st.owner = v;
        engine.save(st);
        that.refresh();
      }
    });
  },

  goMine() {
    wx.navigateTo({ url: '/pages/mine/mine' });
  },

  openPanel() {    track.track('panelOpen');
    this.setData({ panelVisible: true, target: (this.data.ownerName || '自己') });
  },

  closePanel() {
    this.setData({ panelVisible: false });
  },

  onSubmit(e) {
    const d = e.detail;
    const st = engine.load();
    const r = engine.addWish(st, {
      itemId: d.itemId,
      text: d.text,
      sign: d.sign,
      isPrivate: d.isPrivate
    });
    if (!r.ok) {
      wx.showToast({ title: r.reason || '没挂上，再试一次', icon: 'none' });
      return;
    }
    if (d.sign) { st.sign = d.sign; engine.save(st); }
    track.track('wishAdded');
    this.setData({ panelVisible: false }, () => this.refresh());
    wx.showToast({ title: '挂上啦，除夕一起拆 🧧', icon: 'none' });
    wx.vibrateShort && wx.vibrateShort({ type: 'medium' });
    /* 广告位：插屏放在操作完成之后，且本身有频控 */
    ad.showInterstitial();
  },

  /* 鎏金挂饰：看激励视频解锁 */
  onNeedGold(e) {
    const that = this;
    ad.showRewarded(function (ok) {
      if (!ok) {
        wx.showToast({ title: '看完广告就能解锁鎏金挂饰', icon: 'none' });
        return;
      }
      engine.unlockGold();
      track.track('goldUnlock');
      wx.showToast({ title: '鎏金挂饰已解锁 ✨', icon: 'none' });
      that.setData({ panelVisible: true });
    });
  },

  onShareAppMessage() {
    const st = engine.load();
    const s = engine.encodeSnapshot(st);
    const title = CFG.SHARE_TITLES[engine.randPick(CFG.SHARE_TITLES.length)];
    track.track('share');
    return {
      title: title,
      path: '/pages/tree/tree?s=' + s + '&o=' + encodeURIComponent(st.owner || '一位朋友')
    };
  },

  onShareTimeline() {
    const st = engine.load();
    return {
      title: (st.owner || '我') + '的新春挂福树，来挂个祝福 🧧',
      query: 's=' + engine.encodeSnapshot(st) + '&o=' + encodeURIComponent(st.owner || '一位朋友')
    };
  }
});
