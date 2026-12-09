/* ============================================================
   头像编辑器 · 纯逻辑（不碰 canvas，可在 Node 里直接测）
   贴纸模型：{ id, x, y, s, r, flip, frame }
     x/y  画布中心点（0~1 归一化坐标）
     s    缩放倍数（相对 baseline）
     r    旋转角度（度，-180~180）
     flip 水平翻转
   ============================================================ */

const MIN_S = 0.25;
const MAX_S = 3;
const MIN_DIST = 12;      // 双指距离小于此值（px）不判定为缩放

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function clampScale(s) { return clamp(Number(s) || 1, MIN_S, MAX_S); }
function normDeg(d) {
  let x = Number(d) || 0;
  while (x > 180) x -= 360;
  while (x < -180) x += 360;
  return x;
}
function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
function angle(a, b) { return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }

/* 单击：命中哪个贴纸（从上层往下找），返回索引或 -1
   size 为该贴纸在画布上的基准边长（px），命中判定用外接圆 */
function hitTest(stickers, px, py, baseSize, canvasW) {
  for (let i = stickers.length - 1; i >= 0; i--) {
    const st = stickers[i];
    const w = (st.frame ? canvasW : baseSize * clampScale(st.s));
    const r = w / 2;
    const cx = st.x * canvasW, cy = st.y * canvasW;
    if ((px - cx) * (px - cx) + (py - cy) * (py - cy) <= r * r) return i;
  }
  return -1;
}

/* 单指拖动：把归一化坐标限制在画布内（留 10% 余量，允许贴纸出一半） */
function moveTo(st, px, py, canvasW) {
  st.x = clamp(px / canvasW, -0.1, 1.1);
  st.y = clamp(py / canvasW, -0.1, 1.1);
  return st;
}

/* 双指：以两指中点为锚做缩放 + 旋转 */
function twoFinger(st, start, cur) {
  if (!start || !cur) return st;
  const d0 = dist(start[0], start[1]);
  const d1 = dist(cur[0], cur[1]);
  if (d0 > MIN_DIST && d1 > MIN_DIST) {
    st.s = clampScale(st.s * (d1 / d0));
  }
  const a0 = angle(start[0], start[1]);
  const a1 = angle(cur[0], cur[1]);
  st.r = normDeg(st.r + (a1 - a0));
  return st;
}

/* 图层：置顶 / 置底（原地移动，返回新数组） */
function bringToFront(arr, i) {
  if (i < 0 || i >= arr.length) return arr.slice();
  const out = arr.slice();
  const [it] = out.splice(i, 1);
  out.push(it);
  return out;
}
function sendToBack(arr, i) {
  if (i < 0 || i >= arr.length) return arr.slice();
  const out = arr.slice();
  const [it] = out.splice(i, 1);
  out.unshift(it);
  return out;
}

/* 复位：回到画布中心、原始缩放、不旋转、不翻转 */
function resetSticker(st) {
  st.x = 0.5; st.y = st.frame ? 0.5 : 0.32;
  st.s = 1; st.r = 0; st.flip = false;
  return st;
}

/* 新建贴纸：帽子默认落在头部高度，相框铺满 */
function makeSticker(hat, canvasW) {
  return {
    id: hat.id,
    x: 0.5,
    y: hat.frame ? 0.5 : 0.28,
    s: hat.frame ? 1 : 0.9,
    r: 0,
    flip: false,
    frame: !!hat.frame
  };
}

/* 导出尺寸：短边 600，保持正方形 */
function exportSize(canvasW, target) {
  const t = target || 600;
  return { width: t, height: t, ratio: t / canvasW };
}

module.exports = {
  MIN_S, MAX_S, MIN_DIST,
  clamp, clampScale, normDeg, dist, angle,
  hitTest, moveTo, twoFinger, bringToFront, sendToBack,
  resetSticker, makeSticker, exportSize
};
