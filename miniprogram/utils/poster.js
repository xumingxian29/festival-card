/* ============================================================
   存树合影 · 把当前这棵树画成一张竖版海报，存进相册
   - 纯本地：不传服务器、不用后端
   - 与页面共用同一套挂点百分比（容器比例 690:800），所以位置一致
   - 图片加载失败自动回退 emoji，不影响出图
   ============================================================ */

const CFG = require('./config.js');

/* 与 pages/home/home.wxss 的 .tree-wrap 保持一致（690rpx × 800rpx） */
const WRAP_RATIO = 690 / 800;

/* 海报画布逻辑尺寸（CSS px） */
const W = 750;
const H = 1000;

/* ---------- 纯数学（测试用） ---------- */
/* aspectFit：把 iw×ih 的图塞进 w×h 的框，居中 */
function fitRect(iw, ih, w, h) {
  if (!iw || !ih || !w || !h) return { x: 0, y: 0, w: w || 0, h: h || 0 };
  const r = Math.min(w / iw, h / ih);
  const rw = iw * r, rh = ih * r;
  return { x: (w - rw) / 2, y: (h - rh) / 2, w: rw, h: rh };
}

/* 挂点百分比 → 画布坐标（box 就是树容器在海报里的位置） */
function slotXY(slot, box) {
  return {
    x: box.x + (slot.x / 100) * box.w,
    y: box.y + (slot.y / 100) * box.h
  };
}

/* 海报里树容器的位置（下方要留出「统计 + 品牌 + 小字」三行，不能压字） */
function treeBox(w, h) {
  const bw = Math.round(Math.min(w * 0.72, (h * 0.58) * WRAP_RATIO));
  const bh = Math.round(bw / WRAP_RATIO);
  return { x: Math.round((w - bw) / 2), y: Math.round(h * 0.205), w: bw, h: bh };
}

/* ---------- 画图工具 ---------- */
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/* 固定种子的小星点，避免每次出图都不一样 */
function stars(n) {
  let s = 20270205;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const out = [];
  for (let i = 0; i < n; i++) out.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.6, a: 0.18 + rnd() * 0.5 });
  return out;
}

function loadImg(canvas, src) {
  return new Promise(resolve => {
    if (!src) return resolve(null);
    const img = canvas.createImage();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* ---------- 主绘制 ----------
   opts: { canvas, ctx, slots, owner, count, openLabel, soloMode, treeSrc } */
async function drawPoster(opts) {
  const canvas = opts.canvas;
  const ctx = opts.ctx;
  const w = opts.w || W, h = opts.h || H;
  const slots = opts.slots || [];
  const owner = opts.owner || '我';
  const count = opts.count == null ? slots.length : opts.count;

  ctx.clearRect(0, 0, w, h);

  /* 1. 底色（跟随树的场景配色） */
  const bgc = (opts.bg && opts.bg.length >= 3) ? opts.bg : ['#5e130f', '#7c1d16', '#c1502a'];
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, bgc[0]);
  bg.addColorStop(0.34, bgc[1]);
  bg.addColorStop(0.7, bgc[1]);
  bg.addColorStop(1, bgc[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  /* 2. 树后的暖光 */
  const glow = ctx.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, w * 0.62);
  glow.addColorStop(0, 'rgba(255, 216, 140, 0.30)');
  glow.addColorStop(0.55, 'rgba(255, 176, 96, 0.10)');
  glow.addColorStop(1, 'rgba(255, 176, 96, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  /* 3. 星点 */
  stars(30).forEach(p => {
    ctx.beginPath();
    ctx.fillStyle = 'rgba(255, 232, 180, ' + p.a.toFixed(2) + ')';
    ctx.arc(p.x * w, p.y * h * 0.72, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  /* 4. 细金边 */
  ctx.strokeStyle = 'rgba(255, 214, 160, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, 20, 20, w - 40, h - 40, 18);
  ctx.stroke();

  /* 5. 标题 */
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText((owner || '我') + '的新春挂福树', w / 2, 112, w - 120);

  /* 6. 副标题胶囊 */
  const chipTxt = (opts.openLabel || CFG.OPEN_LABEL) + ' · 已挂 ' + count + ' 个';
  ctx.font = '24px sans-serif';
  const cw = Math.min(ctx.measureText(chipTxt).width + 52, w - 140);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  roundRect(ctx, (w - cw) / 2, 138, cw, 44, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 160, 0.32)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, (w - cw) / 2, 138, cw, 44, 22);
  ctx.stroke();
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(chipTxt, w / 2, 167, cw - 30);

  /* 7. 树 + 挂饰 */
  const box = treeBox(w, h);
  const treeImg = opts.treeSrc ? await loadImg(canvas, opts.treeSrc) : null;
  if (treeImg) {
    const r = fitRect(treeImg.width, treeImg.height, box.w, box.h);
    /* 树图自带背景，圆角裁一下，看起来像一张嵌进场景里的照片而不是贴上去的方块 */
    ctx.save();
    roundRect(ctx, box.x + r.x, box.y + r.y, r.w, r.h, 26);
    ctx.clip();
    ctx.drawImage(treeImg, box.x + r.x, box.y + r.y, r.w, r.h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 214, 160, 0.28)';
    ctx.lineWidth = 2;
    roundRect(ctx, box.x + r.x, box.y + r.y, r.w, r.h, 26);
    ctx.stroke();
  } else {
    ctx.font = Math.round(box.w * 0.5) + 'px sans-serif';
    ctx.fillStyle = '#ffe9c9';
    ctx.fillText('🌳', w / 2, box.y + box.h * 0.78);
  }

  /* 树顶挂件（贴在树尖，和页面上的位置一致） */
  if (opts.topperEmoji) {
    ctx.font = Math.round(box.w * 0.14) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.topperEmoji, w / 2, box.y + box.h * 0.035);
    ctx.textBaseline = 'alphabetic';
  }

  /* 挂饰：图片优先，缺图用 emoji；倍数挂点画角标 */
  const itemPx = box.w * (84 / 690);  const imgs = await Promise.all(slots.map(s => (s && s.img) ? loadImg(canvas, s.img) : null));
  slots.forEach((s, i) => {
    if (!s) return;
    const p = slotXY(s, box);
    const img = imgs[i];
    if (img) {
      ctx.drawImage(img, p.x - itemPx / 2, p.y - itemPx / 2, itemPx, itemPx);
    } else if (s.emoji) {
      /* 缺图时给 emoji 垫一层半透明圆底，免得在树冠上看不清 */
      ctx.beginPath();
      ctx.fillStyle = 'rgba(60, 16, 8, 0.26)';
      ctx.arc(p.x, p.y, itemPx * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = Math.round(itemPx * 0.6) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(s.emoji, p.x, p.y);
      ctx.textBaseline = 'alphabetic';
    }
    if (s.count > 1) {
      const bx = p.x + itemPx * 0.34, by = p.y + itemPx * 0.30, br = 13;
      ctx.beginPath();
      ctx.fillStyle = '#ffd166';
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c1d16';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(s.count), bx, by + 1);
      ctx.textBaseline = 'alphabetic';
    }
  });

  /* 8. 底部信息（三行，固定锚在画布底部，绝不压树） */
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 233, 201, 0.72)';
  ctx.font = '24px sans-serif';
  const statTxt = count > 0 ? '树上已经挂满 ' + count + ' 个祝福' : '这棵树还在等第一个挂饰';
  ctx.fillText(statTxt, w / 2, h - 175, w - 120);

  ctx.strokeStyle = 'rgba(255, 214, 160, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 90, h - 152);
  ctx.lineTo(w / 2 + 90, h - 152);
  ctx.stroke();

  ctx.fillStyle = '#ffe9c9';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('新 春 挂 福 树', w / 2, h - 100);
  ctx.fillStyle = 'rgba(255, 233, 201, 0.55)';
  ctx.font = '20px sans-serif';
  ctx.fillText(CFG.YEAR_LABEL + ' · 全部数据只在手机本地', w / 2, h - 62);

  return { ok: true, w: w, h: h };
}

/* ---------- 导出 / 存相册 ---------- */
function toTempFile(canvas, cssW, cssH, destW) {
  return new Promise((resolve, reject) => {
    wx.canvasToTempFilePath({
      canvas: canvas,
      x: 0, y: 0, width: cssW, height: cssH,
      destWidth: destW || cssW * 2,
      destHeight: Math.round((destW || cssW * 2) * (cssH / cssW)),
      fileType: 'png',
      success: res => resolve(res.tempFilePath),
      fail: err => reject(err)
    });
  });
}

/* 保存到相册：resolve → 成功；reject → {code:'auth'|'cancel'|'fail'} */
function saveToAlbum(filePath) {
  return new Promise((resolve, reject) => {
    const doSave = () => wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => resolve(true),
      fail: err => {
        const msg = (err && err.errMsg) || '';
        if (/cancel/i.test(msg)) return reject({ code: 'cancel' });
        if (/auth|authorize|deny/i.test(msg)) return reject({ code: 'auth' });
        reject({ code: 'fail', err: err });
      }
    });
    wx.getSetting({
      success: res => {
        const st = (res.authSetting || {})['scope.writePhotosAlbum'];
        if (st === false) return reject({ code: 'auth' });
        if (st === true) return doSave();
        wx.authorize({
          scope: 'scope.writePhotosAlbum',
          success: doSave,
          fail: () => reject({ code: 'auth' })
        });
      },
      fail: doSave
    });
  });
}

module.exports = {
  W, H, WRAP_RATIO,
  fitRect, slotXY, treeBox,
  drawPoster, toTempFile, saveToAlbum, run
};

/* ---------- 页面通用入口：生成 + 存相册（含 loading / toast / 权限） ----------
   page 的 wxml 里要有 <canvas type="2d" id="posterCv" class="poster-cv" /> */
function ensureCanvas(page) {
  return new Promise(function (resolve, reject) {
    if (page._posterCv && page._posterCtx) {
      return resolve({ canvas: page._posterCv, ctx: page._posterCtx });
    }
    wx.createSelectorQuery().in(page).select('#posterCv')
      .fields({ node: true, size: true })
      .exec(function (res) {
        const node = res && res[0] && res[0].node;
        if (!node) return reject(new Error('poster canvas not ready'));
        const dpr = Math.min(2, (wx.getWindowInfo && wx.getWindowInfo().pixelRatio) || 2);
        node.width = W * dpr;
        node.height = H * dpr;
        const ctx = node.getContext('2d');
        ctx.scale(dpr, dpr);
        page._posterCv = node;
        page._posterCtx = ctx;
        resolve({ canvas: node, ctx: ctx });
      });
  });
}

/* 返回 Promise<boolean>：true=已存相册 */
function run(page, opts) {
  if (page._posterBusy) return Promise.resolve(false);
  page._posterBusy = true;
  const o = opts || {};
  wx.showLoading({ title: '正在生成合影…', mask: true });

  let canvas = null;
  return ensureCanvas(page)
    .then(function (p) {
      canvas = p.canvas;
      return drawPoster({
        canvas: p.canvas,
        ctx: p.ctx,
        w: W,
        h: H,
        slots: o.slots || [],
        owner: o.owner || '我',
        count: o.count,
        openLabel: o.openLabel || CFG.OPEN_LABEL,
        treeSrc: o.treeSrc || '',
        bg: o.bg || null,
        topperEmoji: o.topperEmoji || ''
      });
    })
    .then(function () {
      return toTempFile(canvas, W, H, o.destW || 1500);
    })
    .then(function (path) {
      wx.hideLoading();
      return saveToAlbum(path).then(function () {
        wx.showToast({ title: '已存到相册，去发朋友圈吧 🎋', icon: 'none' });
        wx.vibrateShort && wx.vibrateShort({ type: 'medium' });
        return true;
      }).catch(function (e) {
        const code = e && e.code;
        if (code === 'cancel') return false;
        if (code === 'auth') {
          wx.showModal({
            title: '要相册权限才能存图',
            content: '在设置里打开「保存到相册」，再点一次就能存下来。',
            confirmText: '去设置',
            success: function (r) { if (r.confirm) wx.openSetting(); }
          });
          return false;
        }
        wx.showToast({ title: '没存上，再试一次', icon: 'none' });
        return false;
      });
    })
    .catch(function () {
      wx.hideLoading();
      wx.showToast({ title: '生成失败，再试一次', icon: 'none' });
      return false;
    })
    .then(function (v) {
      page._posterBusy = false;
      return v;
    });
}
