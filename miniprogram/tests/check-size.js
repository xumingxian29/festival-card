/**
 * 主包体积核算（按 project.config.json 的 packOptions.ignore 规则模拟打包）
 *
 * 验收标准：
 *   1) 主包 < 1.5MB
 *   2) 单个图片 / 音频文件 ≤ 200KB
 *
 * 用法：node tests/check-size.js
 * 退出码：0 通过；1 不达标（可直接挂在提审前检查）
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LIMIT_PKG = 1.5 * 1024 * 1024;   // 主包上限 1.5MB
const LIMIT_FILE = 200 * 1024;         // 单文件上限 200KB
const MEDIA = /\.(png|jpe?g|gif|webp|svg|bmp|mp3|m4a|wav|aac|ogg)$/i;

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.config.json'), 'utf8'));
const rules = ((cfg.packOptions && cfg.packOptions.ignore) || []).map(r => ({
  value: String(r.value || '').replace(/^\.?\//, ''),
  type: r.type || 'file'
}));

/* 判断某个相对路径（posix 风格）是否被忽略 */
function ignored(rel) {
  const segs = rel.split('/');
  return rules.some(r => {
    const v = r.value;
    if (!v) return false;
    if (r.type === 'folder') return segs[0] === v || rel === v || rel.startsWith(v + '/');
    if (r.type === 'file') return rel === v;
    if (r.type === 'suffix') return rel.slice(-v.length) === v;
    if (r.type === 'prefix') return rel.startsWith(v);
    if (r.type === 'regexp') { try { return new RegExp(v).test(rel); } catch (e) { return false; } }
    return false;
  });
}

const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const abs = path.join(dir, name);
    const rel = path.relative(ROOT, abs).split(path.sep).join('/');
    const st = fs.statSync(abs);
    if (st.isDirectory()) { walk(abs); continue; }
    files.push({ rel, size: st.size, skip: ignored(rel) });
  }
})(ROOT);

const packed = files.filter(f => !f.skip);
const total = packed.reduce((s, f) => s + f.size, 0);
const skippedTotal = files.filter(f => f.skip).reduce((s, f) => s + f.size, 0);

const mb = n => (n / 1024 / 1024).toFixed(2) + 'MB';
const kb = n => (n / 1024).toFixed(1) + 'KB';

console.log('=== 主包体积 ===');
console.log('  计入打包 : ' + packed.length + ' 个文件，合计 ' + mb(total) + '（' + kb(total) + '）');
console.log('  已被排除 : ' + (files.length - packed.length) + ' 个文件，合计 ' + mb(skippedTotal));
console.log('  上限     : 1.50MB   余量 ' + mb(LIMIT_PKG - total));
console.log('  主包达标 : ' + (total < LIMIT_PKG ? '✅ 是' : '❌ 否'));

console.log('\n=== 计入主包的图片 / 音频明细 ===');
const media = packed.filter(f => MEDIA.test(f.rel)).sort((a, b) => b.size - a.size);
if (!media.length) console.log('  （无）');
media.forEach(f => {
  const flag = f.size > LIMIT_FILE ? '❌ 超 200K' : '✅';
  console.log('  ' + flag + '  ' + kb(f.size).padStart(8) + '  ' + f.rel);
});
const over = media.filter(f => f.size > LIMIT_FILE);
console.log('\n  单文件共 ' + media.length + ' 个，最大 ' + (media[0] ? kb(media[0].size) : '—') +
  '，超 200K 的 ' + over.length + ' 个 → ' + (over.length ? '❌ 需压缩' : '✅ 全部达标'));

if (packed.length) {
  console.log('\n=== 计入主包体积 Top 8 ===');
  packed.slice().sort((a, b) => b.size - a.size).slice(0, 8)
    .forEach(f => console.log('  ' + kb(f.size).padStart(8) + '  ' + f.rel));
}

const ok = total < LIMIT_PKG && over.length === 0;
console.log('\n结论：' + (ok ? '✅ 主包与单文件均达标' : '❌ 未达标，见上'));
process.exit(ok ? 0 : 1);
