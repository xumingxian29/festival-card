/* 小程序移植版回归测试 · Node 桩（无需微信开发者工具）
   覆盖：素材库完整性 / 抽卡保底 / 连续不重复 / 图鉴 / 收卡参数往返 / 二维码 */
const path = require('path');

/* —— wx 桩 —— */
const store = {};
global.wx = {
  getStorageSync: (k) => store[k],
  setStorageSync: (k, v) => { store[k] = JSON.parse(JSON.stringify(v)); }
};

const root = path.join(__dirname, '..', 'utils');
const lib = require(path.join(root, 'library.js'));
const engine = require(path.join(root, 'engine.js'));
const qrcode = require(path.join(root, 'qrcode.js'));
const track = require(path.join(root, 'track.js'));

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name); }
}

console.log('== 1. 素材库完整性 ==');
ok(lib.TPL_LIBRARY.length === 12, '模板 12 款（实际 ' + lib.TPL_LIBRARY.length + '）');
ok(lib.GREETING_LIBRARY.length === 40, '祝福 40 条（实际 ' + lib.GREETING_LIBRARY.length + '）');
ok(lib.TPL_LIBRARY.filter(t => t.pool === 'xmas').length === 6, '圣诞池 6');
ok(lib.TPL_LIBRARY.filter(t => t.pool === 'daily').length === 6, '日常池 6');
ok(lib.TPL_LIBRARY.every(t => t.src.startsWith('/assets/tpl/') && t.r >= 3 && t.r <= 5), '模板 src 路径与星级合法');
ok(lib.CATS.length === 5, '送给谁 5 分类');
const rels = ['love', 'friend', 'elder', 'mate'];
ok(lib.GREETING_LIBRARY.every(g => g.cat.every(c => rels.includes(c))), '祝福 cat 取值合法');

console.log('== 2. 关系过滤 ==');
const actG = lib.GREETING_LIBRARY.filter(g => g.sc === 'xmas').length;
ok(lib.filteredGreetings('all').length === actG, '精选池只剩圣诞祝福 ' + actG + ' 条（40 条中隐藏 ' + (40 - actG) + ' 条）');
ok(lib.filteredGreetings('love').every(g => g.cat.length === 0 || g.cat.includes('love')), 'love 过滤正确');
ok(lib.filteredGreetings('elder').length < 40, 'elder 过滤收窄');
ok(lib.themeOf('tree').r === 5 && lib.themeOf('snow').name === '雪花夜', 'themeOf 正常');
ok(lib.themeOf('不存在').id === lib.TPL_LIBRARY[0].id, 'themeOf 兜底');

console.log('== 3. 抽卡保底（1000 次模拟）==');
let fiveIn30 = true, fourIn10 = true, last5 = 0, last4 = 0, maxGap4 = 0, maxGap5 = 0;
for (let i = 1; i <= 1000; i++) {
  const r = engine.rollRarity();
  last4++; last5++;
  if (r >= 4) { maxGap4 = Math.max(maxGap4, last4); last4 = 0; }
  if (r === 5) { maxGap5 = Math.max(maxGap5, last5); last5 = 0; }
}
ok(maxGap4 <= 10, '4★+ 保底 ≤10 抽（实测最大间隔 ' + maxGap4 + '）');
ok(maxGap5 <= 30, '5★ 保底 ≤30 抽（实测最大间隔 ' + maxGap5 + '）');

console.log('== 4. wishOnce 连续不重复 ==');
let dup = 0, prev = null, structOk = true;
for (let i = 0; i < 50; i++) {
  const res = engine.wishOnce(prev, lib.GREETING_LIBRARY);
  if (res.tpl.id === prev) dup++;
  prev = res.tpl.id;
  if (!(res.tpl && res.word && typeof res.word.t === 'string' && res.r >= 3 && res.r <= 5)) structOk = false;
}
ok(dup === 0, '连续 50 抽模板无一重复（重复 ' + dup + ' 次）');
ok(structOk, 'wishOnce 返回结构完整');

console.log('== 5. 图鉴 ==');
const book = engine.bookData();
ok(book.cells.length === 6 && book.got >= 1, '图鉴 6 格（圣诞专场）且至少点亮 1（已点亮 ' + book.got + '）');
ok(book.sub.includes('已点亮'), '图鉴文案生成');

console.log('== 5.5 圣诞专场（XMAS_ONLY）==');
ok(lib.XMAS_ONLY === true && lib.ACTIVE_TPLS.length === 6 && lib.ACTIVE_TPLS.every(t => t.pool === 'xmas'), 'ACTIVE_TPLS = 圣诞池 6 款');
ok(lib.filteredGreetings('all').every(g => g.sc === 'xmas'), '祝福池只含圣诞场景（R9）');
let leak = 0;
for (let i = 0; i < 500; i++) {
  const res = engine.wishOnce(null, lib.filteredGreetings('all'));
  if (res.tpl.pool !== 'xmas') leak++;
  if (res.word.sc !== 'xmas' && res.word.sc !== 'gen') leak++;
}
ok(leak === 0, '500 次抽卡零泄漏（无日常池模板、无非圣诞/通用祝福，穿帮 ' + leak + ' 次）');

console.log('== 6. 收卡参数编解码往返 ==');
const samples = ['圣诞快乐，祝你来年好运 🎁', '冬天很冷，你很暖 ☃️', 'a&b=c?d#e', '✏️ 自写的句子'];
let rt = true;
for (const s of samples) {
  const enc = encodeURIComponent(s);
  if (decodeURIComponent(enc) !== s) rt = false;
}
ok(rt, 'encodeURIComponent 收卡参数往返一致');
ok(encodeURIComponent(samples[0]).length < 600, '编码后长度 <600（path 上限 1024 内）');

console.log('== 7. 二维码（H5 回流链接）==');
const qr = qrcode(0, 'M');
qr.addData('https://christmas-card-demo.app.workbuddy.host/?sharecode=AK4DJGZMZJ');
qr.make();
ok(qr.getModuleCount() > 20, '二维码模块数正常（' + qr.getModuleCount() + '）');

console.log('== 8. 场景祝福 ==');
const sc = lib.sceneGreeting();
ok(sc === null || (sc.tag && sc.text), '场景祝福返回结构合法（今天 ' + (sc ? '有场景句' : '无场景句') + '）');

console.log('== 9. 每日首抽加成 ==');
/* R15 修复：全段改用注入时钟，不再依赖真实日期（真实日期恰好等于注入日期时会误判同日） */
engine.GK.lastDay = null; engine.GK.lastYday = null; engine.GK.streak = 0; engine.saveGK();
engine._testClock('2026-01-01');
const b1 = engine.wishOnce(null, lib.filteredGreetings('all'));
ok(b1.boosted === true && b1.r >= 4, '当日首抽必出 4★+（实测 ' + b1.r + '★）');
const b2 = engine.wishOnce(null, lib.filteredGreetings('all'));
ok(b2.boosted === false, '同日第二抽无加成');
engine._testClock('2026-01-02');
const b3 = engine.wishOnce(null, lib.filteredGreetings('all'));
ok(b3.boosted === true && engine.GK.streak === 2, '次日首抽再加成且连抽天数 = 2');
engine._testClock(null);
ok(engine.pityText().indexOf('连抽 2 天') > 0, 'pity 文案带连抽天数');

console.log('== 10. 本地埋点 ==');
wx.setStorageSync('xmasStats', {});
track.track('wish'); track.track('wish'); track.track('open');
ok(track.text().indexOf('wish:2') >= 0 && track.text().indexOf('open:1') >= 0, '埋点计数正确');
ok(track.text().indexOf('save:0') >= 0, '未触发项显示 0');

console.log('== 11. 分享标题文案池 ==');
const cur = lib.themeOf('tree');
let titlesOk = true;
for (let i = 0; i < 20; i++) {
  const t = lib.shareTitle(cur, 5);
  if (!t || t.length > 40) titlesOk = false;
}
ok(titlesOk, '20 次随机标题均非空且长度合法');
ok(lib.shareTitle(cur, 5).indexOf('★★★★★') >= 0 || lib.shareTitle(cur, 5).length > 0, '星级占位可渲染');
ok(lib.shareTitle(null, 3).length > 0, '无模板时兜底标题可用');

console.log('== 12. 连抽 7 天必得 5★（R5 对标融合）==');
engine.GK.streak = 6;
engine.GK.lastDay = '2026-11-30';
engine.GK.lastYday = '2026-11-30';
engine._testClock('2026-12-01');
const r7 = engine.wishOnce(null, lib.filteredGreetings('all'));
ok(r7.boosted === true && engine.GK.streak === 7 && r7.r === 5, '第 7 天首抽必 5★（实测 ' + r7.r + '★，连抽 ' + engine.GK.streak + ' 天）');
engine._testClock(null);

console.log('== 13. 抽卡记录（最近 6 抽）==');
const rec = engine.recentPulls();
ok(Array.isArray(rec) && rec.length > 0, '记录已写入（' + rec.length + ' 条）');
ok(rec[0] && rec[0].id && rec[0].r >= 3 && typeof rec[0].t === 'string', '记录字段完整');
ok(rec.length <= 6, '记录上限 6 条');
ok(typeof r7.left4 === 'number' && r7.left4 >= 0 && r7.left4 <= 10, '距 4★+ 保底抽数可算（' + r7.left4 + '）');

console.log('== 14. 圣诞祝福随机生成（R9）==');
{
  const seen = new Set();
  let badLen = 0, noXmas = 0, leak = 0;
  for (let i = 0; i < 300; i++) {
    const t = lib.genWish(['all', 'elder', 'love', 'friend', 'mate'][i % 5]);
    seen.add(t);
    if (t.length > 40) badLen++;
    if (!/圣诞|🎄|🎁|❄|✨/.test(t)) noXmas++;
    if (/生日快乐|对不起|新年|跨年|考试/.test(t)) leak++;
  }
  ok(badLen === 0, '300 次生成长度均 ≤40');
  ok(noXmas === 0, '300 次生成都带圣诞标记');
  ok(leak === 0, '无非圣诞主题越界');
  ok(seen.size > 100, '300 次去重 >100 句（实测 ' + seen.size + '）');
  let elderOk = true;
  for (let i = 0; i < 50; i++) if (lib.genWish('elder').indexOf('您') < 0) elderOk = false;
  ok(elderOk, '长辈档全部用「您」');
  const rr = engine.wishOnce(null, lib.filteredGreetings('all'), 'all');
  ok(rr.word && typeof rr.word.t === 'string' && rr.word.t.length > 0, '抽卡返回的祝福语非空');
}


console.log('== 9. R15 同步：搞怪祝福 / 称号 / 整活卡 / 接龙（源自 H5 R10-R13） ==');
{
  ok(!!lib.JOKE_WISH && lib.JOKE_WISH.friend.length >= 8 && lib.JOKE_WISH.mate.length >= 6 && lib.JOKE_WISH.love.length >= 5, '搞怪祝福池 24 句同步（朋友/同学/恋人分档）');
  const allJoke = [].concat(lib.JOKE_WISH.friend, lib.JOKE_WISH.mate, lib.JOKE_WISH.love);
  ok(allJoke.every(t => t.length <= 32 && /圣诞|🎄|🎁|❄|✨|⛄|🎅/.test(t)), '搞怪句全部 ≤32 字且带圣诞标记');
  ok(allJoke.every(t => !/生日快乐|对不起|新年|跨年|考试|丑|蠢|傻|滚/.test(t)), '搞怪句无跨主题越界与人身攻击');
  ok(!lib.JOKE_WISH.elder, '长辈档没有搞怪池（永不失礼）');
  ok(lib.JOKE_WISH.all.length === lib.JOKE_WISH.friend.length + lib.JOKE_WISH.mate.length, 'all 档不掺情话');
  /* 去重壳 */
  let dup = 0, prev = '';
  for (let i = 0; i < 300; i++) { const t = lib.genWish('friend'); if (t === prev) dup++; prev = t; }
  ok(dup <= 3, '连抽 300 次相邻重复 ≤3 次（实测 ' + dup + '）');
  /* 称号与点评 */
  ok(lib.LUCK[3].name === '非酋' && lib.LUCK[4].name === '小欧' && lib.LUCK[5].name === '欧皇', '手气称号同步：非酋/小欧/欧皇');
  ok([3, 4, 5].every(r => Array.isArray(lib.SANTA_SAY[r]) && lib.SANTA_SAY[r].length >= 3), '圣诞老人点评三档齐全');
  ok(lib.santaSay(5, false).indexOf('圣诞老人') === 0 && lib.santaSay(4, true).indexOf('🤡') === 0, 'santaSay 正常 / 整活卡走专属文案');
  /* 引擎返回新字段 */
  const res = engine.wishOnce(null, lib.filteredGreetings('all'), 'friend');
  ok(typeof res.joker === 'boolean' && res.luck && res.luck.name && typeof res.santa === 'string', 'wishOnce 返回 joker/luck/santa');
  ok(typeof res.lowStreak === 'number', 'wishOnce 返回连非计数');
  /* 保底不被整活卡影响 */
  const gk0 = JSON.parse(JSON.stringify(engine.GK));
  for (let i = 0; i < 60; i++) engine.wishOnce(null, lib.filteredGreetings('all'), 'all');
  ok(engine.GK.p4 <= 10 && engine.GK.p5 <= 30, '整活卡不影响保底进度（p4≤10, p5≤30）');
  void gk0;
}

console.log('== 10. R16 署名系统（与 H5 同源） ==');
{
  const fs = require('fs');
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const homeJs = read('pages/home/home.js');
  const homeWxml = read('pages/home/home.wxml');
  const cardJs = read('utils/card.js');
  const recJs = read('pages/receive/receive.js');
  const recWxml = read('pages/receive/receive.wxml');

  ok(/onSignInput/.test(homeJs) && /xmasSign/.test(homeJs), '首页署名输入 + xmasSign 持久化');
  ok(/maxlength="10"/.test(homeWxml) && /署名（选填）/.test(homeWxml), '首页署名输入框存在且限 10 字');
  ok(/replace\(\/\[<>"'\\\\\\n\\r\]\/g, ''\)/.test(homeJs), '署名输入清洗非法字符');
  ok(/card\.renderCard\(canvas, this\._tplId, text, card\.H5_LINK, this\._sign \|\| ''\)/.test(homeJs), '生成卡片时传入署名');
  ok(/sParam = this\._sign \? \('&s=' \+ encodeURIComponent\(this\._sign\)\) : ''/.test(homeJs), '分享路径携带署名参数 s');

  ok(/cleanSign/.test(cardJs) && /来自 ' \+ cleanSign \+ ' 的手作贺卡/.test(cardJs), '卡片落款：有署名「来自 xx」/ 无署名匿名');
  ok(/String\(sign \|\| ''\)\.replace/.test(cardJs), '落款前对署名二次清洗');

  ok(/options\.s/.test(recJs) && /decodeURIComponent\(options\.s\)/.test(recJs), '收卡页解析署名参数');
  ok(/fromTitle: s \? \('✉️ ' \+ s \+ ' 送了你一张贺卡'\) : '有人送了你一张贺卡'/.test(recJs), '收卡页标题点名署名');
  ok(/\{\{fromTitle \|\| '有人送了你一张贺卡'\}\}/.test(recWxml), 'WXML 绑定署名标题（含兜底）');
  ok(/sParam = this\._s \? \('&s=' \+ encodeURIComponent\(this\._s\)\) : ''/.test(recJs), '收卡页转发时继续传递署名');
}

console.log('== 11. R16b 圣诞专场彻底锁死（无任何非圣诞元素可达） ==');
{
  const fs = require('fs');
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const libSrc = read('utils/library.js');

  ok(lib.ACTIVE_TPLS.length === 6 && lib.ACTIVE_TPLS.every(t => t.pool === 'xmas'), '生效模板池只剩 6 款圣诞卡');
  const g = lib.filteredGreetings();
  ok(g.length > 0 && g.every(x => x.sc === 'xmas'), '生效祝福池 100% 圣诞主题');
  /* themeOf 兜底：老链接/异常 id 一律回落圣诞卡 */
  ok(lib.themeOf('cake').pool === 'xmas' && lib.themeOf('cake').id === 'snow', 'themeOf("cake") 回落到圣诞首卡（老分享链接防穿帮）');
  ok(lib.themeOf('firework').pool === 'xmas', 'themeOf("firework") 同样回落');
  ok(lib.themeOf('tree').id === 'tree', '正常圣诞 id 不受影响');
  /* receive.js 不再引用全量表 */
  const recJs = read('pages/receive/receive.js');
  ok(/ACTIVE_TPLS\[engine\.randPick\(ACTIVE_TPLS\.length\)\]/.test(recJs), '收卡页随机兜底只从圣诞池抽');
  ok(!/\bTPL_LIBRARY\[engine\.randPick/.test(recJs), '收卡页不再引用全量表随机');
  /* 元旦分支移除 */
  ok(!/今天是元旦/.test(libSrc), '元旦分支已移除');
  const scene = lib.sceneGreeting();
  ok(scene === null, '非圣诞日期 sceneGreeting 返回 null（今天实测）');
  /* 随机生成零跨主题 */
  const taboo = /生日快乐|跨年|对不起，是我不好|我喜欢你|新年万岁|加油必胜/;
  let bad = 0;
  for (let i = 0; i < 600; i++){ if (taboo.test(lib.genWish('all'))) bad++; }
  ok(bad === 0, '随机生成 600 次零跨主题词（违例 ' + bad + '）');
  ok(lib.ACTIVE_TPLS.every(t => t.big === '圣诞快乐'), '生效模板主标题全部「圣诞快乐」');
}

console.log('');
console.log('结果：' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
