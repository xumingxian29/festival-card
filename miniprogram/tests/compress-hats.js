/* 头像戴帽贴纸 · 批量压缩到 256px
   用法：
     node tests/compress-hats.js            # 自动在 output/ 下找最新的放图文件夹
     node tests/compress-hats.js --src=../hats-src
     node tests/compress-hats.js --src=../hats-src --size=256 --q=0.82
   规则：
     - 文件名可以是 id（fuzimao）、中文名（福字帽）、或 01/1 序号
     - 统一 contain 到 SIZE×SIZE、居中、透明底，输出 assets/hats/{id}.webp
     - 单张 >200KB 自动降质量重压（0.82 → 0.7 → 0.6 → 0.5）
     - 不覆盖已存在但本次没提供图的 id
   依赖：无头 Edge（Windows 自带）做 canvas 编码，无需 npm 包 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const OUTPUT = path.join(ROOT, '..');            // output/
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const hit = argv.find(a => a.indexOf('--' + k + '=') === 0);
  return hit ? hit.split('=')[1] : d;
};
const asPath = (p) => path.isAbsolute(p) ? p : path.resolve(ROOT, p);
const OUT_DIR = argOf('out', '') ? asPath(argOf('out', '')) : path.join(ROOT, 'assets', 'hats');
const SIZE = parseInt(argOf('size', '256'), 10);
const QUALITY = parseFloat(argOf('q', '0.82'));
const MAX_BYTES = 200 * 1024;

/* 1. 自动发现放图文件夹（多根目录扫描） */
const IMG_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif', '.avif'];
const SKIP_DIRS = ['assets', 'node_modules', '.git', 'tests', 'pages', 'utils', 'components',
  '参考', '设计稿', '备份', '压缩版', '素材库', '主界面', '合集', '日常热梗贴纸42', 'AppData'];
/* 放图可能出现的根目录：项目 output、工作区根、桌面/下载/图片/文档 */
const ROOTS = [
  OUTPUT,
  path.join(ROOT, '..'),
  path.join(OUTPUT, '..'),
  path.join(process.env.USERPROFILE || '', 'Desktop'),
  path.join(process.env.USERPROFILE || '', 'Downloads'),
  path.join(process.env.USERPROFILE || '', 'Pictures'),
  path.join(process.env.USERPROFILE || '', 'Documents'),
  path.join(process.env.USERPROFILE || '', 'OneDrive', 'Desktop')
].filter((p, i, a) => p && fs.existsSync(p) && a.indexOf(p) === i);

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  try {
    return fs.readdirSync(dir)
      .map(f => path.join(dir, f))
      .filter(p => {
        try { return fs.statSync(p).isFile() && IMG_EXT.indexOf(path.extname(p).toLowerCase()) >= 0; }
        catch (e) { return false; }
      });
  } catch (e) { return []; }
}

const birthOf = (p) => { try { const s = fs.statSync(p); return s.birthtimeMs || s.ctimeMs; } catch (e) { return 0; } };

/* 扫描各根目录（深度 2），返回 {dir, n, newest, files} */
function scanCandidates() {
  const seen = {};
  const out = [];
  const add = (dir) => {
    const key = path.resolve(dir).toLowerCase();
    if (seen[key]) return;
    seen[key] = 1;
    if (SKIP_DIRS.some(s => dir.indexOf(s) >= 0)) return;
    const imgs = listImages(dir);
    if (!imgs.length) return;
    const newest = Math.max(birthOf(dir), Math.max.apply(null, imgs.map(birthOf)));
    out.push({ dir, n: imgs.length, newest, files: imgs });
  };
  ROOTS.forEach(root => {
    add(root);
    let subs = [];
    try { subs = fs.readdirSync(root).map(n => path.join(root, n)); } catch (e) { return; }
    subs.forEach(p => {
      let st; try { st = fs.statSync(p); } catch (e) { return; }
      if (!st.isDirectory()) return;
      add(p);
      try {
        fs.readdirSync(p).forEach(n => {
          const q = path.join(p, n);
          try { if (fs.statSync(q).isDirectory()) add(q); } catch (e) { }
        });
      } catch (e) { }
    });
  });
  return out;
}

/* 2. 文件名 → 贴纸 id 映射 */
const ALIASES = {
  '福字帽': 'fuzimao', '醒狮帽': 'shizimao', '财神帽': 'caishenmao', '羊角帽': 'yangjiaomao',
  '毛线帽': 'maoxianmao', '雪人帽': 'xuenrenmao', '节庆尖帽': 'jieqingmao', '兔耳帽': 'tuzimao',
  '金边相框': 'jinbiankuang', '春联相框': 'chunliankuang', '烟花相框': 'yanhuakuang',
  '红包相框': 'hongbaokuang', '梅花相框': 'meihuakuang',
  '显眼包': 'xianyanbao', '躺平': 'tangping', '加班狗': 'jiabangou', '中彩票': 'zhongcaipiao',
  '元宝头饰': 'yuanbaotou', '糖葫芦': 'tanghulu', '发大财': 'fadacai'
};
const ORDER = Object.keys(ALIASES).map(k => ALIASES[k]);
const IDS = Object.keys(ALIASES).reduce((m, k) => { m[ALIASES[k]] = k; return m; }, {});

function idOf(file, idx, total) {
  const stem = path.basename(file, path.extname(file)).trim();
  if (ALIASES[stem]) return ALIASES[stem];
  if (IDS[stem]) return stem;
  const cn = stem.replace(/^\d+[_\-\s.]*/, '').replace(/\s+/g, '');
  if (ALIASES[cn]) return ALIASES[cn];
  if (IDS[cn]) return cn;
  const num = (stem.match(/^(\d+)/) || [])[1];
  if (num && total === ORDER.length) return ORDER[(parseInt(num, 10) - 1 + ORDER.length) % ORDER.length];
  return 'custom' + String(idx + 1).padStart(2, '0');
}

/* 3. 打分：哪堆图最像"帽子贴纸源" */
const NAME_HINT = /(hat|帽|头饰|头像|贴纸|sticker|touxiang|emoji)/i;
const DESIGN_SHEET = /(主界面|合集|分类页|9x16|1x1|3x4|16x9|参考|设计稿|参考图)/i;

function scoreOf(c) {
  const ids = c.files.map((f, i) => idOf(f, i, c.files.length));
  const mapped = ids.filter(id => id.indexOf('custom') !== 0).length;
  let s = (mapped / c.files.length) * 400;
  if (NAME_HINT.test(path.basename(c.dir))) s += 200;
  if (c.n >= 8) s += 50;
  const ageH = (Date.now() - c.newest) / 3600e3;
  if (ageH < 3) s += 150;
  else if (ageH < 24) s += 60;
  else if (ageH > 24 * 7) s -= 150;
  if (c.files.some(f => DESIGN_SHEET.test(path.basename(f)))) s -= 300;
  return { s, mapped, ratio: mapped / c.files.length, ids };
}

function ranked() {
  return scanCandidates()
    .map(c => Object.assign({}, c, scoreOf(c)))
    .sort((a, b) => b.s - a.s);
}

const rel = (p) => path.relative(path.join(ROOT, '..'), p) || path.basename(p);
const DRY = argv.indexOf('--dry') >= 0;
const FORCE = argv.indexOf('--force') >= 0;
const LIST = argv.indexOf('--list') >= 0;
const WATCH = argv.indexOf('--watch') >= 0;
const STATE = path.join(__dirname, '.hats-last.json');
const sigOf = (c) => (c ? path.resolve(c.dir).toLowerCase() + '|' + c.n + '|' + Math.round(c.newest) : '');

/* --list：把所有候选按分数列出来 */
if (LIST) {
  const rs = ranked();
  if (!rs.length) console.log('✗ 桌面/下载/图片/output 等目录都没有图片');
  rs.slice(0, 15).forEach((c, i) => console.log(
    (i === 0 ? '→ ' : '  ') + String(Math.round(c.s)).padStart(4) + '分  ' +
    rel(c.dir) + '  ' + c.n + '张  识别' + c.mapped + '/' + c.n +
    (c.s < 300 ? '  (不像素材)' : '')
  ));
  process.exit(0);
}

/* --watch：盯着，一有新文件夹就自动压 */
if (WATCH) {
  const every = (parseInt(argOf('every', '5'), 10) || 5) * 1000;
  const maxMin = parseInt(argOf('minutes', '60'), 10) || 60;
  const hbSec = parseInt(argOf('heartbeat', '60'), 10) || 60;   // 心跳间隔（秒），0=不打
  console.log('👀 监听中：每 ' + every / 1000 + 's 扫一遍桌面/下载/图片/文档/output，最多 ' + maxMin + ' 分钟');
  console.log('   把帽子图放进任意文件夹即可，我会自动压缩（Ctrl+C 停止）');
  const base = ranked().filter(c => c.s >= 300).map(sigOf).join(';');
  const t0 = Date.now();
  let last = base;
  let scans = 0, lastBeat = Date.now();
  const hhmm = () => new Date().toTimeString().slice(0, 8);
  const sleep = (ms) => {
    try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
    catch (e) { const t = Date.now(); while (Date.now() - t < ms) { } }
  };
  while ((Date.now() - t0) / 60000 < maxMin) {
    sleep(every);
    scans++;
    const rs = ranked().filter(c => c.s >= 300);
    const now = rs.map(sigOf).join(';');
    if (now !== last) {
      last = now;
      const best = rs[0];
      if (best) {
        console.log('\n📥 发现新素材：' + rel(best.dir) + '（' + best.n + ' 张，识别 ' + best.mapped + '/' + best.n + '）');
        const childArgs = [__filename, '--src=' + best.dir, '--force', '--size=' + SIZE, '--q=' + QUALITY];
        if (argOf('out', '')) childArgs.push('--out=' + OUT_DIR);
        const r = require('child_process').spawnSync(process.execPath, childArgs, { stdio: 'inherit' });
        process.exit(r.status || 0);
      }
    }
    if (hbSec && Date.now() - lastBeat >= hbSec * 1000) {
      lastBeat = Date.now();
      console.log('· ' + hhmm() + ' 仍在监听（已扫 ' + scans + ' 次，候选 ' + rs.length + ' 个，剩 ' +
        Math.max(0, Math.round(maxMin - (Date.now() - t0) / 60000)) + ' 分钟）');
    }
  }
  console.log('⏰ 监听到时，未发现新素材');
  process.exit(2);
}

/* 4. 选源目录 */
const explicit = argOf('src', '');
let srcDir = '', picked = null;
if (explicit) {
  srcDir = asPath(explicit);
} else {
  const rs = ranked();
  if (!rs.length) {
    console.log('✗ 没扫到任何图片。已扫：output、桌面、下载、图片、文档');
    console.log('  把图放进 output/ 下任意文件夹（或直接丢桌面），再跑一次即可。');
    process.exit(2);
  }
  picked = rs[0];
  if (picked.s < 300) {
    console.log('✗ 扫到了图，但都不像"帽子/贴纸素材"：');
    rs.slice(0, 6).forEach(c => console.log('   ' + Math.round(c.s) + '分  ' + rel(c.dir) + '  ' + c.n + '张'));
    console.log('  确认无误请用 --src=<文件夹> 指定，或 --list 看全部候选。');
    process.exit(3);
  }
  srcDir = picked.dir;
  console.log('🔍 自动选中：' + rel(srcDir) + '（' + picked.n + ' 张，文件名命中 ' + picked.mapped + '/' + picked.n + '）');
}

/* 同一批图只压一次（--force 覆盖） */
const sig = sigOf({ dir: srcDir, n: listImages(srcDir).length, newest: Math.max.apply(null, [birthOf(srcDir)].concat(listImages(srcDir).map(birthOf))) });
try {
  const st = JSON.parse(fs.readFileSync(STATE, 'utf8'));
  if (st.sig === sig && !FORCE) {
    console.log('⏭ 这批图上次已经压过了（' + st.at + '），加 --force 可重压');
    process.exit(0);
  }
} catch (e) { }

const files = listImages(srcDir).sort();
if (!files.length) {
  console.log('✗ ' + srcDir + ' 里没有图片');
  process.exit(2);
}

const items = files.map((f, i) => ({
  id: idOf(f, i, files.length),
  file: f,
  data: 'data:image/' + (/\.(jpg|jpeg)$/i.test(f) ? 'jpeg' : path.extname(f).slice(1)) + ';base64,' +
        fs.readFileSync(f).toString('base64')
}));

/* 数据注入 + 处理页 */
if (DRY) {
  console.log('\n[dry] 共 ' + items.length + ' 张，映射如下（不落盘）：');
  items.forEach(it => console.log('  ' + it.id.padEnd(16) + path.basename(it.file)));
  const unmapped = items.filter(it => it.id.indexOf('custom') === 0).length;
  if (unmapped) console.log('  其中 ' + unmapped + ' 张未识别（会存成 customNN）');
  process.exit(0);
}
fs.writeFileSync(path.join(__dirname, '_hats-src.js'),
  'window.SRC=' + JSON.stringify(items.map(s => ({ id: s.id, data: s.data }))) + ';\n', 'utf8');

const mkHtml = (size, q) => `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
<div id="out">RUNNING</div>
<script src="_hats-src.js"></script>
<script>
(async function(){
  const SIZE = ${size}, Q = ${q};
  const c = document.createElement('canvas');
  c.width = SIZE; c.height = SIZE;
  const g = c.getContext('2d');
  const res = {};
  try {
    for (const it of window.SRC) {
      await new Promise(function(ok){
        const img = new Image();
        img.onload = function(){
          g.clearRect(0, 0, SIZE, SIZE);
          const r = Math.min(SIZE / img.naturalWidth, SIZE / img.naturalHeight);
          const w = img.naturalWidth * r, h = img.naturalHeight * r;
          g.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
          res[it.id] = c.toDataURL('image/webp', Q);
          ok();
        };
        img.onerror = function(){ res[it.id] = 'ERR'; ok(); };
        img.src = it.data;
      });
    }
    document.getElementById('out').textContent = JSON.stringify(res);
  } catch (e) { document.getElementById('out').textContent = 'ERR:' + e.message; }
})();
</script></body></html>`;

function render(size, q) {
  const htmlPath = path.join(__dirname, '_compress-hats.html');
  fs.writeFileSync(htmlPath, mkHtml(size, q), 'utf8');
  const dom = execFileSync(EDGE, [
    '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars',
    '--window-size=800,600', '--virtual-time-budget=120000', '--dump-dom',
    'file:///' + htmlPath.replace(/\\/g, '/')
  ], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
  const m = dom.match(/<div id="out">([\s\S]*?)<\/div>/);
  if (!m) throw new Error('未取到输出节点');
  const raw = m[1];
  if (raw === 'RUNNING') throw new Error('浏览器还没跑完（加大 virtual-time-budget）');
  if (raw.indexOf('ERR') === 0) throw new Error(raw);
  return JSON.parse(raw.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
}

fs.mkdirSync(OUT_DIR, { recursive: true });
let res = render(SIZE, QUALITY);
const bufOf = v => (v && v.indexOf('data:image/webp') === 0) ? Buffer.from(v.split(',')[1], 'base64') : null;

/* 超 200K 的降质量单项重压 */
const overs = Object.keys(res).filter(id => { const b = bufOf(res[id]); return b && b.length > MAX_BYTES; });
if (overs.length) {
  const sub = items.filter(it => overs.indexOf(it.id) >= 0);
  fs.writeFileSync(path.join(__dirname, '_hats-src.js'),
    'window.SRC=' + JSON.stringify(sub.map(s => ({ id: s.id, data: s.data }))) + ';\n', 'utf8');
  let q = QUALITY;
  while (overs.length && q > 0.4) {
    q = Math.max(0.4, q - 0.15);
    const r2 = render(SIZE, q);
    Object.keys(r2).forEach(id => {
      const b = bufOf(r2[id]);
      if (b && (!bufOf(res[id]) || b.length < bufOf(res[id]).length)) res[id] = r2[id];
    });
    Object.keys(res).forEach(id => { const b = bufOf(res[id]); if (b && b.length <= MAX_BYTES && overs.indexOf(id) >= 0) overs.splice(overs.indexOf(id), 1); });
  }
  /* 恢复全量数据源，后面不再用 */
  fs.writeFileSync(path.join(__dirname, '_hats-src.js'),
    'window.SRC=' + JSON.stringify(items.map(s => ({ id: s.id, data: s.data }))) + ';\n', 'utf8');
}

/* 落盘 */
let total = 0; const fails = []; const over = []; const rows = [];
items.forEach(it => {
  const b = bufOf(res[it.id]);
  if (!b) { fails.push(path.basename(it.file)); return; }
  fs.writeFileSync(path.join(OUT_DIR, it.id + '.webp'), b);
  total += b.length;
  rows.push([it.id, path.basename(it.file), (b.length / 1024).toFixed(1) + 'K']);
  if (b.length > MAX_BYTES) over.push(it.id);
});

console.log('\n源目录：' + srcDir);
console.log('导出 ' + rows.length + '/' + items.length + ' 张 → assets/hats/  合计 ' + (total / 1024).toFixed(1) + 'KB\n');
console.log('id'.padEnd(16) + '源文件'.padEnd(28) + '大小');
rows.forEach(r => console.log(r[0].padEnd(16) + r[1].padEnd(28) + r[2]));
if (fails.length) console.log('\n⚠️ 解码失败：' + fails.join(', '));
if (over.length) console.log('⚠️ 仍超 200KB：' + over.join(', '));
else console.log('\n✅ 全部单张 ≤200KB，边长 ' + SIZE + 'px');

/* 输出可直接粘进 utils/hats.js 的 IMG_IDS */
fs.writeFileSync(path.join(__dirname, '_hats-ids.json'), JSON.stringify(rows.map(r => r[0]), null, 2), 'utf8');
console.log('IMG_IDS 候选已写入 tests/_hats-ids.json');

/* 记住本批签名，下次同一批图不会重复压 */
fs.writeFileSync(STATE, JSON.stringify({
  sig, dir: srcDir, n: files.length,
  at: new Date().toLocaleString('zh-CN', { hour12: false })
}, null, 2), 'utf8');
