const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const ad = require('../../utils/ad.js');
const track = require('../../utils/track.js');
const profile = require('../../utils/profile.js');
const poster = require('../../utils/poster.js');
const decor = require('../../utils/decor.js');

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
    useImages: CFG.USE_ITEM_IMAGES,
    useTree: CFG.USE_TREE_IMAGE,
    treeImg: CFG.TREE_IMAGE,
    adBanner: CFG.AD.BANNER,
    soloMode: CFG.SOLO_MODE,
    avatar: '',
    failed: {},
    zoom: null,
    unread: 0,
    reveal: null,
    decorView: decor.view(null)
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
    const solo = CFG.SOLO_MODE;
    this.setData({
      ownerName: st.owner || '',
      avatar: pf.avatar || '',
      open: c.open,
      cdText: c.text,
      count: st.items.length,
      slots: this.buildSlots(st),
      inbox: solo ? [] : engine.inboxView().slice(0, 20),
      inboxOpen: c.open,
      decorView: decor.view(st.decor),
      unread: solo ? 0 : engine.unreadCount()
    });

    /* 第一次进入「已开树」：自动播一次拆信仪式 */
    if (c.open && !solo && !st.openSeen && !this.data.reveal && engine.unreadCount() > 0) {
      engine.markOpenSeen(st);
      const that = this;
      setTimeout(function () { that.openReveal(); }, 420);
    }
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

  goMine() {
    wx.navigateTo({ url: '/pages/mine/mine' });
  },

  goDecorate() {
    wx.navigateTo({ url: '/pages/decorate/decorate' });
  },

  /* 挂饰面板仅浏览：无输入、无提交 */
  openPanel() {
    track.track('panelOpen');
    this.setData({ panelVisible: true });
  },

  closePanel() {
    this.setData({ panelVisible: false });
  },

  /* ================= 存树合影 ================= */
  savePoster() {
    const st = engine.load();
    poster.run(this, {
      slots: this.data.slots || [],
      owner: this.data.ownerName || '我',
      count: this.data.count,
      treeSrc: this.data.useTree ? this.data.treeImg : '',
      bg: decor.sceneByKey((st.decor || {}).scene).bg,
      topperEmoji: decor.topById((st.decor || {}).top).emoji
    }).then(function (ok) { if (ok) track.track('treePoster'); });
  },

  /* ================= 拆信仪式 ================= */
  openReveal() {
    const inbox = this.data.inbox || [];
    const items = [];
    inbox.forEach(function (w, idx) {
      if (w.hidden) return;
      items.push({ idx: idx, emoji: w.emoji, name: w.name, text: w.text, sign: w.sign });
    });
    if (!items.length) {
      wx.showToast({ title: '还没有能拆的祝福', icon: 'none' });
      return;
    }
    let first = items.findIndex(function (it) { return !inbox[it.idx].read; });
    if (first < 0) first = 0;
    this.showReveal(items, first);
    track.track('revealOpen');
  },

  showReveal(items, i) {
    this.setData({
      reveal: { items: items, i: i, cur: items[i], last: i >= items.length - 1 }
    });
    engine.markInboxRead(items[i].idx);
  },

  nextReveal() {
    const r = this.data.reveal;
    if (!r) return;
    if (r.i >= r.items.length - 1) { this.finishReveal(); return; }
    this.showReveal(r.items, r.i + 1);
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
  },

  prevReveal() {
    const r = this.data.reveal;
    if (!r || r.i === 0) return;
    this.showReveal(r.items, r.i - 1);
  },

  finishReveal() {
    this.setData({ reveal: null }, () => this.refresh());
    track.track('revealDone');
    wx.showToast({ title: '祝福都收下了 🧧', icon: 'none' });
  },

  closeReveal() {
    this.setData({ reveal: null }, () => this.refresh());
  },

  onShareAppMessage() {
    const st = engine.load();
    const s = engine.encodeSnapshot(st);
    const title = CFG.SHARE_TITLES[engine.randPick(CFG.SHARE_TITLES.length)];
    track.track('share');
    return {
      title: title,
      path: '/pages/tree/tree?s=' + s + '&o=' + encodeURIComponent(st.owner || '一位朋友') +
            '&d=' + decor.encode(st.decor)
    };
  },

  onShareTimeline() {
    const st = engine.load();
    return {
      title: (st.owner || '我') + '的新春挂福树，来看看 🎋',
      query: 's=' + engine.encodeSnapshot(st) + '&o=' + encodeURIComponent(st.owner || '一位朋友') +
             '&d=' + decor.encode(st.decor)
    };
  }
});
