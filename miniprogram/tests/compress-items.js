/* 用无头 Edge 的 canvas 批量把 42 张 webp 压到 200px / q0.8，输出到 assets/items/{id}.webp
   用法：node tests/_compress-assets.js
   依赖：tests/_assets-src.json（由 _map-assets.js 生成） */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, '_assets-src.json'), 'utf8'));
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SIZE = 256;      // 输出边长（px）
const QUALITY = 0.82;   // webp 质量

/* 1. 生成数据 js（file:// 下 fetch 会被 CORS 拦，用 <script> 注入） */
fs.writeFileSync(
  path.join(__dirname, '_assets-src.js'),
  'window.SRC=' + JSON.stringify(SRC.map(s => ({ id: s.id, file: s.file, data: 'data:image/webp;base64,' + s.data }))) + ';\n',
  'utf8'
);

/* 2. 生成处理页 */
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
<div id="out">RUNNING</div>
<script src="_assets-src.js"></script>
<script>
(async function(){
  const c = document.createElement('canvas');
  c.width = ${SIZE}; c.height = ${SIZE};
  const g = c.getContext('2d');
  const res = {};
  try {
    for (const it of window.SRC) {
      await new Promise((res2, rej) => {
        const img = new Image();
        img.onload = () => {
          g.clearRect(0, 0, ${SIZE}, ${SIZE});
          /* contain：保持比例，居中 */
          const r = Math.min(${SIZE} / img.naturalWidth, ${SIZE} / img.naturalHeight);
          const w = img.naturalWidth * r, h = img.naturalHeight * r;
          g.drawImage(img, (${SIZE} - w) / 2, (${SIZE} - h) / 2, w, h);
          res[it.id] = c.toDataURL('image/webp', ${QUALITY});
          res2();
        };
        img.onerror = () => { res[it.id] = 'ERR'; res2(); };
        img.src = it.data;
      });
    }
    document.getElementById('out').textContent = JSON.stringify(res);
  } catch (e) {
    document.getElementById('out').textContent = 'ERR:' + e.message;
  }
})();
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, '_compress.html'), html, 'utf8');

/* 3. 跑无头浏览器，取回结果 */
const dom = execFileSync(EDGE, [
  '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars',
  '--window-size=800,600', '--virtual-time-budget=60000', '--dump-dom',
  'file:///' + path.join(__dirname, '_compress.html').replace(/\\/g, '/')
], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const m = dom.match(/<div id="out">([\s\S]*?)<\/div>/);
if (!m) throw new Error('未取到输出节点');
const raw = m[1];
if (raw === 'RUNNING') throw new Error('浏览器还没跑完（加大 virtual-time-budget）');
if (raw.indexOf('ERR') === 0) throw new Error(raw);

const data = JSON.parse(raw.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
const OUT = path.join(ROOT, 'assets', 'items');
let total = 0, fails = [], over = [];
Object.keys(data).forEach(id => {
  if (data[id] === 'ERR' || !data[id].startsWith('data:image/webp')) { fails.push(id); return; }
  const buf = Buffer.from(data[id].split(',')[1], 'base64');
  fs.writeFileSync(path.join(OUT, id + '.webp'), buf);
  total += buf.length;
  if (buf.length > 200 * 1024) over.push(id + '(' + (buf.length / 1024).toFixed(0) + 'K)');
});

console.log('已输出 ' + (Object.keys(data).length - fails.length) + ' 张 → assets/items/');
console.log('合计 ' + (total / 1024).toFixed(1) + 'KB，平均 ' + (total / Object.keys(data).length / 1024).toFixed(1) + 'KB');
if (fails.length) console.log('失败：' + fails.join(','));
if (over.length) console.log('⚠️ 超 200K：' + over.join(', '));
else console.log('✅ 全部 ≤200KB');
