/* ============================================================
   Canvas 合成模块 · 小程序移植版（源自 H5 v0.9.0 renderCard）
   750×1000 逻辑坐标绘制；canvas type="2d" node 直接以 750×1000
   物理像素渲染，CSS 显示 375×500。
   含：模板图 cover 裁剪、装饰、遮罩、楷体标题、祝福分行、
      右下角 H5 回流二维码（utils/qrcode.js）。
   ============================================================ */

const { themeOf, ACTIVE_TPLS } = require('./library.js');
const qrcode = require('./qrcode.js');

const YEAR = new Date().getFullYear();
const H5_LINK = 'https://christmas-card-demo.app.workbuddy.host/?sharecode=AK4DJGZMZJ';

/* 文字换行 */
function wrapText(ctx, text, font, max) {
  ctx.font = font;
  const lines = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    if (ctx.measureText(cur + text[i]).width > max) { lines.push(cur); cur = text[i]; }
    else cur += text[i];
  }
  if (cur) lines.push(cur);
  return lines;
}

/* 二维码绘制（返回是否成功） */
function drawQr(ctx, link, x, y, box) {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(link);
    qr.make();
    const n = qr.getModuleCount();
    const quiet = 2;
    const cell = Math.floor(box / (n + quiet * 2));
    const size = cell * (n + quiet * 2);
    const ox = x + (box - size) / 2, oy = y + (box - size) / 2;
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.fillRect(x - 4, y - 4, box + 8, box + 8);
    ctx.fillStyle = '#1a1410';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(ox + (c + quiet) * cell, oy + (r + quiet) * cell, cell, cell);
      }
    }
    return true;
  } catch (e) { return false; }
}

/* 加载模板图（canvas.createImage） */
function loadImage(canvas, src) {
  return new Promise((resolve) => {
    const img = canvas.createImage();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* 预加载全部模板图（app 启动后调用一次，缓存 Image 对象） */
const IMG_CACHE = {};
function preloadAll(canvas) {
  ACTIVE_TPLS.forEach(t => {
    if (IMG_CACHE[t.id]) return;
    const img = canvas.createImage();
    img.onload = () => { IMG_CACHE[t.id] = img; };
    img.onerror = () => {};
    img.src = t.src;
  });
}

function getCachedImg(id) { return IMG_CACHE[id] || null; }

/* 主渲染：canvas 为 type=2d node；返回 promise */
async function renderCard(canvas, tplId, text, h5Link, sign) {
  const ctx = canvas.getContext('2d');
  canvas.width = 750;
  canvas.height = 1000;
  const theme = themeOf(tplId);
  const isXmas = theme.pool === 'xmas';
  ctx.clearRect(0, 0, 750, 1000);

  /* 1. 模板图（cover 居中裁剪；失败则渐变底） */
  const im = getCachedImg(tplId) || await loadImage(canvas, theme.src);
  if (im && im.width) {
    const dh = 750 * im.height / im.width;
    ctx.drawImage(im, 0, (1000 - dh) / 2, 750, dh);
  } else {
    const gr = ctx.createLinearGradient(0, 0, 0, 1000);
    gr.addColorStop(0, '#16244f');
    gr.addColorStop(1, '#31549f');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 750, 1000);
  }

  /* 2. 顶部装饰 */
  if (isXmas) {
    const bulbs = ['#ff5a5a', '#ffd166', '#7be382', '#6fb7ff'];
    ctx.strokeStyle = 'rgba(255,255,255,.30)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 750; x += 50) {
      const midY = 92 + ((x / 50) % 2) * 18;
      ctx.quadraticCurveTo(x + 25, midY + 14, x + 50, 92);
    }
    ctx.stroke();
    for (let i = 0; i < 15; i++) {
      const bx = 38 + i * 48, by = 104 + (i % 2) * 16;
      ctx.fillStyle = 'rgba(255,220,150,.28)';
      ctx.beginPath(); ctx.arc(bx, by, 16, 0, 7); ctx.fill();
      ctx.fillStyle = bulbs[i % 4];
      ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fill();
    }
    const pts = [[60,190,22],[190,160,14],[330,200,18],[470,160,14],[610,200,20],[690,170,12]];
    pts.forEach((p, i) => {
      ctx.globalAlpha = 0.5 + (i % 3) * 0.15;
      ctx.font = p[2] + 'px serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄', p[0], p[1]);
    });
    ctx.globalAlpha = 1;
  } else {
    const stars = [[60,120,20],[200,90,14],[360,140,24],[520,90,16],[660,130,20],[110,230,12],[620,230,12]];
    stars.forEach((p, i) => {
      ctx.globalAlpha = 0.4 + (i % 3) * 0.2;
      ctx.font = p[2] + 'px serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', p[0], p[1]);
    });
    ctx.globalAlpha = 1;
  }

  /* 3. 文字区遮罩 */
  const sc = ctx.createLinearGradient(0, 430, 0, 1000);
  sc.addColorStop(0, theme.scrim[0]);
  sc.addColorStop(1, theme.scrim[1]);
  ctx.fillStyle = sc;
  ctx.fillRect(0, 430, 750, 570);

  /* 4. 标签 */
  ctx.font = '600 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillText(theme.tag, 375, 500);

  /* 5. 主标题（立体阴影） */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.font = "800 92px 'Kaiti SC','STKaiti','KaiTi',serif";
  ctx.fillStyle = theme.title;
  ctx.fillText(theme.big || '心意满满', 375, 610);
  ctx.restore();

  /* 6. 祝福语分行 */
  const lines = wrapText(ctx, text, "600 34px 'Kaiti SC','STKaiti','KaiTi',serif", 560);
  const LH = 54, blockH = lines.length * LH;
  const top = 740 - blockH / 2 + 40;

  ctx.font = '30px serif';
  ctx.fillStyle = 'rgba(255,215,130,.9)';
  ctx.fillText('❄ ─── ✦ ─── ❄', 375, top - 46);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.font = "600 34px 'Kaiti SC','STKaiti','KaiTi',serif";
  ctx.fillStyle = theme.sub;
  lines.forEach((l, i) => ctx.fillText(l, 375, top + i * LH));
  ctx.restore();

  ctx.font = '30px serif';
  ctx.fillStyle = 'rgba(255,215,130,.9)';
  ctx.fillText('❄ ─── ✦ ─── ❄', 375, top + blockH + 40);

  /* 7. 右下角 H5 回流二维码 */
  let qrOk = false;
  if (h5Link) {
    qrOk = drawQr(ctx, h5Link, 604, 838, 116);
    if (qrOk) {
      ctx.font = '600 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillText('扫码也做一张 🎁', 662, 986);
    }
  }

  /* 8. 落款：有署名显示「来自 xx」，否则保持匿名 */
  const cleanSign = String(sign || '').replace(/[<>"'\\\n\r]/g, '').trim().slice(0, 10);
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.fillText(cleanSign ? ('来自 ' + cleanSign + ' 的手作贺卡 · ' + YEAR) : ('来自一位朋友的手作贺卡 · ' + YEAR), 375, 952);
}

/* 导出临时文件（jpg，供保存/分享） */
function exportCard(canvas) {
  return new Promise((resolve, reject) => {
    wx.canvasToTempFilePath({
      canvas,
      fileType: 'jpg',
      quality: 0.92,
      width: 750,
      height: 1000,
      destWidth: 750,
      destHeight: 1000,
      success: res => resolve(res.tempFilePath),
      fail: reject
    });
  });
}

/* 保存相册 */
function saveToAlbum(filePath) {
  return new Promise((resolve, reject) => {
    wx.saveImageToPhotosAlbum({
      filePath,
      success: resolve,
      fail: reject
    });
  });
}

module.exports = { renderCard, exportCard, saveToAlbum, preloadAll, H5_LINK, themeOf };
