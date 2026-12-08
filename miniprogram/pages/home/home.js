// 心意贺卡小程序 · 首页逻辑（移植自 H5 v0.9.0）
const { ACTIVE_TPLS: TPL_LIBRARY, CATS, sceneGreeting, themeOf, filteredGreetings, shareTitle } = require('../../utils/library.js');
const engine = require('../../utils/engine.js');
const music = require('../../utils/music.js');
const card = require('../../utils/card.js');
const track = require('../../utils/track.js');

let canvasNode = null;
let canvasReady = false;

Page({
  data: {
    verTag: '',
    cardTitle: '',
    heroSrc: '',
    greetLine: '',
    editing: false,
    customText: '',
    mySign: '',
    musicOn: true,
    pityTip: '',
    builderShow: false,
    tplList: [],
    tplPreview: null,
    catChips: CATS,
    catFilter: 'all',
    words: [],
    wordIdx: 0,
    sceneTag: '',
    gachaShow: false,
    gachaReveal: false,
    sealMode: true,
    pull: { r: 3, stars: '', img: '', name: '', isNew: false, word: '' },
    flashGo: false,
    bookShow: false,
    bookCells: [],
    bookSub: '',
    bookAll: false,
    resultShow: false,
    resultImg: '',
    streakTip: '',
    recent: [],
    left4: 10
  },

  /* ---------- 初始化 ---------- */
  onLoad(options) {
    track.track('open');
    const t = TPL_LIBRARY[engine.randPick(TPL_LIBRARY.length)];
    this._tplId = t.id;
    this._customText = null;
    /* R16 署名：读回上次的署名，收卡人会看到「来自 xx」 */
    let sign0 = '';
    try { sign0 = String(wx.getStorageSync('xmasSign') || '').slice(0, 10); } catch (e) { sign0 = ''; }
    this._sign = sign0;
    this.buildWords('all');
    this.renderHero();
    this.setData({
      tplList: TPL_LIBRARY.map(x => ({ id: x.id, name: x.name, src: x.src, pool: x.pool })),
      pityTip: engine.pityText(),
      musicOn: true,
      mySign: sign0
    });
    music.startMusic();
    this.renderStreak();
    this.setData({ recent: engine.recentPulls() });
    /* 回赠链路：从收卡页「替 TA 回赠一张」进来，自动开抽（引流优化 R1） */
    /* R15 接龙：收卡页带过来的手数，分享出去的卡自动 +1 延续接龙 */
    this._relayHands = 0;
    if (options && options.h) {
      const h = parseInt(options.h, 10);
      if (h >= 0 && h < 999) this._relayHands = h;
    }
    if (options && options.auto === '1') {
      setTimeout(() => { this.wish(); }, 700);
    }
  },

  onShow() {
    if (this.data.musicOn) music.startMusic();
  },
  onHide() { music.stopMusic(); },
  onUnload() { music.stopMusic(); },

  /* 首次手势恢复音乐（iOS 自动播放兜底） */
  onPageTap() { music.resumeMusicOnce(); },

  /* ---------- hero ---------- */
  renderHero() {
    const t = themeOf(this._tplId);
    this.setData({
      verTag: t.ver + ' · ' + (t.pool === 'xmas' ? '冬日限定' : '今日限定'),
      cardTitle: t.prefix + t.name,
      heroSrc: t.src
    });
  },

  /* 连抽天数徽章（引流优化 R2/R4：让坚持被看见） */
  renderStreak() {
    const s = engine.GK.streak || 0;
    this.setData({ streakTip: s >= 2 ? '🔥 已连抽 ' + s + ' 天' : '' });
  },

  /* ---------- 祝福语 ---------- */
  buildWords(catFilter) {
    const list = [];
    const scene = sceneGreeting();
    if (scene) list.push({ t: scene.text, scene: true, sel: false });
    filteredGreetings(catFilter).forEach(g => list.push({ t: g.t, scene: false, sel: false }));
    if (this._customText) list.push({ t: '✏️ ' + this._customText, scene: false, sel: false });
    const idx = engine.randPick(list.length);
    list[idx].sel = true;
    this.setData({
      words: list,
      wordIdx: idx,
      sceneTag: scene ? scene.tag : '',
      greetLine: list[idx].t.replace(/^✏️ /, '')
    });
  },

  pickWord(e) {
    const idx = e.currentTarget.dataset.idx;
    const words = this.data.words.map((w, i) => ({ ...w, sel: i === idx }));
    this.setData({ words, wordIdx: idx, greetLine: words[idx].t.replace(/^✏️ /, '') });
  },

  pickCat(e) {
    this.buildWords(e.currentTarget.dataset.key);
    this.setData({ catFilter: e.currentTarget.dataset.key });
  },

  onCustomInput(e) { this.setData({ customText: e.detail.value }); },

  /* R16 署名输入：清洗后暂存，生成/分享时带上 */
  onSignInput(e) {
    const v = String(e.detail.value || '').replace(/[<>"'\\\n\r]/g, '').trim().slice(0, 10);
    this._sign = v;
    this.setData({ mySign: v });
  },

  useCustom() {
    const v = (this.data.customText || '').trim();
    if (!v) return;
    this._customText = v;
    this.buildWords(this.data.catFilter);
    // 选中最新的自定义句
    const words = this.data.words;
    const idx = words.length - 1;
    const marked = words.map((w, i) => ({ ...w, sel: i === idx }));
    this.setData({ words: marked, wordIdx: idx, greetLine: v });
  },

  editGreet() {
    this.setData({ editing: true, greetEdit: this.data.greetLine });
  },
  onGreetInput(e) { this.setData({ greetLine: e.detail.value }); },
  commitGreet() {
    const v = (this.data.greetLine || '').trim();
    this.setData({ editing: false });
    if (v) {
      this._customText = v;
      this.setData({ customText: v });
    }
    this.renderHero();
  },

  /* ---------- 音乐 ---------- */
  toggleMusic() {
    this.setData({ musicOn: music.toggleMusic() });
  },

  /* ---------- 抽卡 ---------- */
  wish() {
    music.resumeMusicOnce();
    const res = engine.wishOnce(this._tplId, filteredGreetings(this.data.catFilter), this.data.catFilter);
    track.track('wish');
    this._tplId = res.tpl.id;
    // 同步祝福选中态
    const words = this.data.words.map(w => {
      const text = w.t.replace(/^✏️ /, '');
      return { ...w, sel: text === res.word.t };
    });
    let selIdx = words.findIndex(w => w.sel);
    /* R9：随机生成的祝福语不在词库里，此时不高亮任何一句，避免「高亮的和卡片上不是同一句」 */
    if (selIdx < 0) { selIdx = 0; words.forEach(w => { w.sel = false; }); }
    this.setData({
      words,
      wordIdx: selIdx,
      greetLine: res.word.t,          // 修复：主卡面祝福语同步成抽到的那句（试用发现）
      pityTip: engine.pityText(),
      gachaShow: true,
      gachaReveal: false,
      sealMode: true,
      pull: {
        r: res.r,
        stars: engine.starStr(res.r),
        img: res.tpl.src,
        name: res.tpl.name,
        isNew: res.isNew,
        boosted: res.boosted,
        word: res.word.t,
        joker: res.joker,
        santa: res.santa,
        luckText: res.luck ? (res.luck.emo + ' ' + res.luck.name + '手气 · ' + res.luck.tip) : '',
        lowTip: res.lowStreak >= 3 ? '😐 三连非酋 · 保底正在靠近' : ''
      }
    });
    this.renderHero();
    this.renderStreak();
    this.setData({ left4: res.left4, recent: engine.recentPulls() });
    setTimeout(() => this.setData({ gachaReveal: true }), 80);
  },

  revealPull() {
    this.setData({ sealMode: false });
    if (this.data.pull.r === 5) {
      try { wx.vibrateShort({ type: 'heavy' }); } catch (e) {}   // 对标：稀有卡震动反馈
      music.playChime(5);
      this.setData({ flashGo: true });
      setTimeout(() => this.setData({ flashGo: false }), 950);
    } else if (this.data.pull.r === 4) {
      try { wx.vibrateShort({ type: 'medium' }); } catch (e) {}
      music.playChime(4);
    }
  },

  closeGacha() { this.setData({ gachaShow: false, gachaReveal: false }); },

  /* 抽到满意的直接生成（引流优化 R2：缩短「抽→生成→分享」路径） */
  usePull() {
    this.setData({ gachaShow: false, gachaReveal: false });
    this.generate();
  },

  noop() {},

  /* ---------- 素材库 ---------- */
  toggleBuilder() { this.setData({ builderShow: !this.data.builderShow }); },

  previewTpl(e) {
    const t = themeOf(e.currentTarget.dataset.id);
    this.setData({ tplPreview: { src: t.src, name: t.name } });
  },

  /* 从抽卡记录里取回某一张（对标「历史成就页」，R5 融合） */
  useRecent(e) {
    const item = this.data.recent[e.currentTarget.dataset.idx];
    if (!item) return;
    wx.showModal({
      title: '用这张卡？',
      content: '「' + item.name + '」' + item.t,
      confirmText: '用这张',
      cancelText: '再想想',
      success: res => {
        if (!res.confirm) return;
        this._tplId = item.id;
        this.setData({ greetLine: item.t });
        this.renderHero();
        wx.showToast({ title: '已换成这张', icon: 'none' });
      }
    });
  },

  /* ---------- 图鉴 ---------- */
  openBook() {    const book = engine.bookData();
    this.setData({ bookShow: true, bookCells: book.cells, bookSub: book.sub, bookAll: book.allGot });
  },
  closeBook() { this.setData({ bookShow: false }); },

  /* ---------- 生成 ---------- */
  ensureCanvas() {
    return new Promise((resolve) => {
      if (canvasReady) { resolve(canvasNode); return; }
      wx.createSelectorQuery().in(this)
        .select('#cardCanvas')
        .fields({ node: true, size: true })
        .exec(res => {
          if (!res || !res[0] || !res[0].node) { resolve(null); return; }
          canvasNode = res[0].node;
          try { card.preloadAll(canvasNode); } catch (e) {}
          canvasReady = true;
          resolve(canvasNode);
        });
    });
  },

  async generate() {
    let text = this.data.greetLine;
    if (!text) text = (filteredGreetings(this.data.catFilter)[0] || { t: '圣诞快乐' }).t;
    track.track('gen');
    this.setData({ resultShow: true, resultImg: '' });
    try {
      const canvas = await this.ensureCanvas();
      if (!canvas) { this.setData({ resultShow: false }); wx.showToast({ title: '画布初始化失败', icon: 'none' }); return; }
      await card.renderCard(canvas, this._tplId, text, card.H5_LINK, this._sign || '');
      const filePath = await card.exportCard(canvas);
      this._lastImg = filePath;
      this.setData({ resultImg: filePath });
    } catch (e) {
      this.setData({ resultShow: false });
      wx.showToast({ title: '生成失败，再试一次', icon: 'none' });
    }
  },

  async saveCard() {
    if (!this._lastImg) return;
    track.track('save');
    try {
      await card.saveToAlbum(this._lastImg);
      wx.showToast({ title: '已保存到相册 ✅', icon: 'none' });
    } catch (e) {
      wx.showModal({
        title: '需要相册权限',
        content: '请在设置中允许「保存到相册」后再保存',
        confirmText: '去设置',
        success: res => { if (res.confirm) wx.openSetting(); }
      });
    }
  },

  closeResult() { this.setData({ resultShow: false }); },

  /* ---------- 分享 ---------- */
  tapShare() { track.track('shareTap'); },

  onShareAppMessage() {
    const text = this.data.greetLine || '圣诞快乐';
    const cur = themeOf(this._tplId);
    /* R16 署名随分享路径带出去 */
    const sParam = this._sign ? ('&s=' + encodeURIComponent(this._sign)) : '';
    return {
      title: shareTitle(cur, this.data.pull.r || 4),
      path: '/pages/receive/receive?t=' + this._tplId + '&w=' + encodeURIComponent(text) +
            '&r=' + (this.data.pull.r || 3) + '&h=' + (this._relayHands || 0) + sParam,
      imageUrl: this._lastImg || this.data.heroSrc
    };
  },

  /* 数据出口：连点顶部小标签 3 次弹本地埋点（引流优化 R3） */
  showStats() {
    this._statTaps = (this._statTaps || 0) + 1;
    if (this._statTaps < 3) return;
    this._statTaps = 0;
    wx.showModal({
      title: '本地增长数据（不上传）',
      content: track.text(),
      confirmText: '复制',
      cancelText: '关闭',
      success: res => { if (res.confirm) wx.setClipboardData({ data: track.text() }); }
    });
  }
});
