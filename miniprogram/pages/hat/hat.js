const hats = require('../../utils/hats.js');
const H = require('../../utils/hatcanvas.js');
const profile = require('../../utils/profile.js');
const track = require('../../utils/track.js');

const BASE_RATIO = 0.42;   // 贴纸基准边长 = 画布宽 × 0.42

Page({
  data: {
    cats: hats.CATS,
    activeCat: 'all',
    list: [],
    avatar: '',
    hasAvatar: false,
    cnt: 0,          // 已加贴纸数
    selIdx: -1,
    selName: '',
    saving: false,
    useImages: true
  },

  onLoad() {
    this._stickers = [];
    this._sel = -1;
    this._imgs = {};        // id → Image 缓存
    this._avatarImg = null;
    this._w = 0;
    this.buildList();
    this.initCanvas();
    const pf = profile.load();
    if (pf.avatar) this.loadAvatar(pf.avatar);
  },

  onUnload() {
    this._stickers = [];
    this._imgs = {};
  },

  /* ---------------- 画布 ---------------- */
  initCanvas() {
    const q = wx.createSelectorQuery();
    q.select('#cv').fields({ node: true, size: true }).exec(res => {
      const r = res && res[0];
      if (!r || !r.node) { setTimeout(() => this.initCanvas(), 120); return; }
      const canvas = r.node;
      const w = r.width;
      const dpr = (wx.getWindowInfo && wx.getWindowInfo().pixelRatio) || 2;
      canvas.width = w * dpr;
      canvas.height = w * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      this.canvas = canvas;
      this.ctx = ctx;
      this._w = w;
      this._dpr = dpr;
      this.redraw();
    });
  },

  buildList() {
    const cat = this.data.activeCat;
    const list = hats.byCat(cat).map(h => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      frame: !!h.frame,
      hasImg: hats.hasImg(h.id),
      img: '/assets/hats/' + h.id + '.webp'
    }));
    this.setData({ list: list });
  },

  switchCat(e) {
    const key = e.currentTarget.dataset.key;
    if (key === this.data.activeCat) return;
    this.setData({ activeCat: key }, () => this.buildList());
  },

  /* ---------------- 头像 ---------------- */
  onChooseAvatar(e) {
    const url = e.detail && e.detail.avatarUrl;
    if (!url) return;
    this.loadAvatar(url);
    /* 顺手存进资料，下次进来自动带出 */
    profile.setAvatar(url, () => {});
  },

  pickFromAlbum() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album'],
      success: res => {
        const f = res.tempFiles && res.tempFiles[0];
        if (f && f.tempFilePath) {
          this.loadAvatar(f.tempFilePath);
          profile.setAvatar(f.tempFilePath, () => {});
        }
      }
    });
  },

  loadAvatar(path) {
    if (!this.canvas) { this._pendingAvatar = path; return; }
    const img = this.canvas.createImage();
    img.onload = () => {
      this._avatarImg = img;
      this.setData({ avatar: path, hasAvatar: true });
      this.redraw();
    };
    img.onerror = () => { this.setData({ avatar: path, hasAvatar: false }); };
    img.src = path;
    track.track('hatAvatar');
  },

  /* ---------------- 贴纸 ---------------- */
  addHat(e) {
    if (!this.canvas) return;
    const id = e.currentTarget.dataset.id;
    const hat = hats.hatById(id);
    if (!hat) return;
    const st = H.makeSticker(hat, this._w);
    this._stickers.push(st);
    const idx = this._stickers.length - 1;
    this._sel = idx;
    this.loadStickerImg(hat, () => { this.syncSel(); this.redraw(); });
    this.setData({ cnt: this._stickers.length });
    wx.vibrateShort && wx.vibrateShort({ type: 'light' });
    track.track('hatAdd');
  },

  loadStickerImg(hat, done) {
    if (this._imgs[hat.id]) { done && done(); return; }
    if (!hats.hasImg(hat.id)) { this._imgs[hat.id] = null; done && done(); return; }
    const img = this.canvas.createImage();
    img.onload = () => { this._imgs[hat.id] = img; done && done(); };
    img.onerror = () => { this._imgs[hat.id] = null; done && done(); };
    img.src = '/assets/hats/' + hat.id + '.webp';
  },

  /* ---------------- 触摸 ---------------- */
  onTouchStart(e) {
    const ts = e.touches || [];
    if (!ts.length) return;
    this._start = ts.length >= 2
      ? [{ x: ts[0].x, y: ts[0].y }, { x: ts[1].x, y: ts[1].y }]
      : { x: ts[0].x, y: ts[0].y };
    if (this._start.length === 2) return;                 // 双指不做选中
    const t = this._start;
    const i = H.hitTest(this._stickers, t.x, t.y, this._w * BASE_RATIO, this._w);
    this._sel = i;
    this.syncSel();
    this.redraw();
  },

  onTouchMove(e) {
    const ts = e.touches || [];
    if (this._sel < 0 || !ts.length) return;
    const st = this._stickers[this._sel];
    if (!st) return;

    if (ts.length >= 2) {
      const cur = [{ x: ts[0].x, y: ts[0].y }, { x: ts[1].x, y: ts[1].y }];
      if (!this._gestureStart) this._gestureStart = this._start && this._start.length === 2 ? this._start : cur;
      H.twoFinger(st, this._gestureStart, cur);
      this._gestureStart = cur;
    } else if (this._start && this._start.length !== 2) {
      if (st.frame) return;                               // 相框不拖动
      H.moveTo(st, ts[0].x, ts[0].y, this._w);
    }
    this.redraw();
  },

  onTouchEnd() {
    this._start = null;
    this._gestureStart = null;
  },

  /* ---------------- 操作按钮 ---------------- */
  flipSel() {
    const st = this.getSel();
    if (!st) return;
    st.flip = !st.flip;
    this.redraw();
  },

  resetSel() {
    const st = this.getSel();
    if (!st) return;
    H.resetSticker(st);
    this.redraw();
    wx.showToast({ title: '已复位', icon: 'none' });
  },

  frontSel() {
    if (this._sel < 0) return;
    this._stickers = H.bringToFront(this._stickers, this._sel);
    this._sel = this._stickers.length - 1;
    this.syncSel();
    this.redraw();
  },

  backSel() {
    if (this._sel < 0) return;
    this._stickers = H.sendToBack(this._stickers, this._sel);
    this._sel = 0;
    this.syncSel();
    this.redraw();
  },

  delSel() {
    if (this._sel < 0) return;
    this._stickers.splice(this._sel, 1);
    this._sel = -1;
    this.setData({ cnt: this._stickers.length });
    this.syncSel();
    this.redraw();
  },

  getSel() {
    return this._sel >= 0 ? this._stickers[this._sel] : null;
  },

  syncSel() {
    const st = this.getSel();
    const hat = st ? hats.hatById(st.id) : null;
    this.setData({ selIdx: this._sel, selName: hat ? hat.name : '' });
  },

  /* ---------------- 绘制 ---------------- */
  redraw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this._w;
    const base = w * BASE_RATIO;

    ctx.clearRect(0, 0, w, w);

    /* 底：浅色背景，避免透明头像看不清 */
    ctx.fillStyle = '#f6ead6';
    ctx.fillRect(0, 0, w, w);

    /* 头像：cover 铺满 */
    if (this._avatarImg) {
      const im = this._avatarImg;
      const s = Math.max(w / im.width, w / im.height);
      const dw = im.width * s, dh = im.height * s;
      ctx.drawImage(im, (w - dw) / 2, (w - dh) / 2, dw, dh);
    } else {
      /* 没有头像时画一个浅色占位圆，文字交给 WXML 的提示层（避免重复文案） */
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, w * 0.42, w * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#e6d5b8';
      ctx.fill();
      ctx.restore();
    }

    /* 贴纸：按数组顺序绘制（后画的在上） */
    this._stickers.forEach((st, i) => {
      const hat = hats.hatById(st.id);
      if (!hat) return;
      const size = (st.frame ? w : base) * H.clampScale(st.s);
      ctx.save();
      ctx.translate(st.x * w, st.y * w);
      ctx.rotate(st.r * Math.PI / 180);
      if (st.flip) ctx.scale(-1, 1);
      const img = this._imgs[st.id];
      if (img) {
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
      } else if (hat.emoji) {
        ctx.font = Math.round(size * 0.72) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hat.emoji, 0, 0);
      }
      ctx.restore();

      /* 选中框（虚线方框） */
      if (i === this._sel) {
        ctx.save();
        ctx.translate(st.x * w, st.y * w);
        ctx.rotate(st.r * Math.PI / 180);
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(217,165,32,.95)';
        ctx.strokeRect(-size / 2, -size / 2, size, size);
        ctx.restore();
      }
    });
  },

  /* ---------------- 导出 ---------------- */
  exportImage(cb) {
    if (!this.canvas) { wx.showToast({ title: '画布还没准备好', icon: 'none' }); return; }
    if (!this.data.hasAvatar) { wx.showToast({ title: '先选一张头像', icon: 'none' }); return; }
    this.setData({ saving: true });
    const w = this._w;
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      x: 0, y: 0, width: w, height: w,
      destWidth: 600, destHeight: 600,
      fileType: 'png',
      success: res => {
        this.setData({ saving: false });
        cb && cb(res.tempFilePath);
      },
      fail: () => {
        this.setData({ saving: false });
        wx.showToast({ title: '生成失败，再试一次', icon: 'none' });
      }
    });
  },

  saveHD() {
    this.exportImage(path => {
      wx.saveImageToPhotosAlbum({
        filePath: path,
        success: () => {
          wx.showToast({ title: '已存相册，去换微信头像吧', icon: 'none', duration: 2200 });
          track.track('hatSave');
        },
        fail: err => {
          if (String(err.errMsg || '').indexOf('auth') >= 0) {
            wx.showModal({
              title: '需要相册权限',
              content: '保存头像需要「添加到相册」权限，去设置里打开一下',
              confirmText: '去设置',
              success: r => { if (r.confirm) wx.openSetting(); }
            });
          } else {
            wx.showToast({ title: '保存失败', icon: 'none' });
          }
        }
      });
    });
  },

  setAsTreeAvatar() {
    this.exportImage(path => {
      profile.setAvatar(path, ok => {
        wx.showToast({ title: ok ? '已设为我的树头像' : '设置失败', icon: 'none' });
      });
    });
  },

  onShareAppMessage() {
    return {
      title: '给你的头像也戴一顶新春帽 🧧',
      path: '/pages/hat/hat',
      imageUrl: ''
    };
  }
});
