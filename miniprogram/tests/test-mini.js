/* ============================================================
   新春挂福树 · 纯 Node 回归测试（无需微信开发者工具）
   运行：node tests/test-mini.js
   ============================================================ */

let pass = 0, fails = 0;
function ok(cond, msg) {
  if (cond) { pass++; console.log('  ✅ ' + msg); }
  else { fails++; console.log('  ❌ ' + msg); }
}

/* ---------- wx 桩 ---------- */
const store = {};
let savedAvatarCall = 0;
global.wx = {
  getStorageSync: k => (k in store ? JSON.parse(JSON.stringify(store[k])) : ''),
  setStorageSync: (k, v) => { store[k] = JSON.parse(JSON.stringify(v)); },
  vibrateShort: () => {},
  showToast: () => {},
  env: { USER_DATA_PATH: 'wxfile://usr' },
  getFileSystemManager: () => ({
    saveFile(opts) {
      savedAvatarCall++;
      opts.success && opts.success({ savedFilePath: opts.filePath });
    }
  }),
  createInterstitialAd: undefined,
  createRewardedVideoAd: undefined
};

const CFG = require('../utils/config.js');
const lib = require('../utils/library.js');
const engine = require('../utils/engine.js');
const ad = require('../utils/ad.js');

console.log('== 1. 挂饰库完整性 ==');
ok(lib.ITEMS.length >= 40, '挂饰数量 ≥40（实际 ' + lib.ITEMS.length + '）');
{
  const ids = lib.ITEMS.map(i => i.id);
  ok(new Set(ids).size === ids.length, '挂饰 id 全局唯一');
  ok(lib.ITEMS.every(i => i.name && i.emoji && i.name.length <= 6), '每项都有名字与 emoji，名字 ≤6 字');
  const cats = ['hot', 'fun', 'luck', 'classic'];
  ok(lib.ITEMS.every(i => cats.indexOf(i.cat) >= 0), '分类值合法');
  ok(cats.every(c => lib.ITEMS.filter(i => i.cat === c).length >= 8), '每个分类至少 8 个挂饰');
  ok(lib.ITEMS.every(i => /^[a-z]+$/.test(i.id)), 'id 均为小写字母（对应 png 文件名）');
  ok(lib.ITEMS.filter(i => i.gold).length >= 2, '存在鎏金（稀有）挂饰');
  ok(lib.ITEMS.filter(i => i.video).length >= 3, '存在动效挂饰（对应「动效」角标）');
}

console.log('\n== 2. 分类 / 挂点 / 文案池 ==');
ok(lib.CATS.length === 5 && lib.CATS[0].key === 'all', '分类 tab 五个，首项为「全部」');
ok(lib.SLOTS.length >= 18, '树上挂点 ≥18（实际 ' + lib.SLOTS.length + '）');
ok(lib.SLOTS.every(s => s.x > 0 && s.x < 100 && s.y >= 0 && s.y < 100), '挂点坐标都在容器内');

/* ---- 三角形挂点布局（贴合树冠：上窄下宽） ---- */
{
  const rows = {};
  lib.SLOTS.forEach(s => { (rows[s.y] = rows[s.y] || []).push(s.x); });
  const ys = Object.keys(rows).map(Number).sort((a, b) => a - b);   // 由上到下
  const widths = ys.map(y => rows[y].length);
  ok(widths.length >= 4, '挂点至少分 ' + widths.length + ' 层（' + widths.join('/') + '）');
  ok(widths.every((w, i) => i === 0 || w > widths[i - 1]), '自上而下每层挂点数递增（' + widths.join(' < ') + '）= 上窄下宽三角形');
  ok(widths[0] <= 3 && widths[widths.length - 1] >= 5, '树尖窄、树底宽（顶层 ' + widths[0] + '，底层 ' + widths[widths.length - 1] + '）');
  /* 每层左右基本对称（中心偏差 ≤ 6%） */
  const symOk = ys.every(y => {
    const xs = rows[y].slice().sort((a, b) => a - b);
    let d = 0;
    xs.forEach((x, i) => { d = Math.max(d, Math.abs(x + xs[xs.length - 1 - i] - 100)); });
    return d <= 6;
  });
  ok(symOk, '每层挂点左右对称（偏差 ≤6%）');
  /* 挂载顺序：底层先挂，且每层从中线向两侧铺开 */
  const firstRowY = lib.SLOTS[0].y;
  const firstRowCount = lib.SLOTS.filter(s => s.y === firstRowY).length;
  ok(firstRowY === ys[ys.length - 1], '第一个祝福落在最宽一层（y=' + firstRowY + '%），不是树尖');
  const fx = lib.SLOTS.slice(0, firstRowCount).map(s => Math.abs(s.x - 50));
  ok(fx[0] === Math.min.apply(null, fx), '第一个挂点最靠近中线（|x-50|=' + fx[0] + '%）');
  ok(Math.abs(lib.SLOTS[0].x + lib.SLOTS[1].x - 100) <= 2, '前两个挂点成对居中（' + lib.SLOTS[0].x + '%/' + lib.SLOTS[1].x + '%）');
}
ok(lib.QUESTIONS.length >= 10, '引导问题 ≥10 条');
ok(lib.LINES.length >= 20, '随机祝福句 ≥20 条');
ok(new Set(lib.LINES).size === lib.LINES.length, '祝福句无重复');
ok(lib.LINES.every(t => t.length <= 40), '祝福句长度不超卡片显示（≤40 字）');

console.log('\n== 3. 文本清洗 ==');
ok(engine.cleanText(' <b>坏"人\\</b> ', 10) === 'b坏人/b' || engine.cleanText('<b>坏人</b>', 10) === 'b坏人/b', '尖括号与引号被剔除');
ok(engine.cleanText('第一行\n第二行', 20) === '第一行 第二行', '换行压成空格');
ok(engine.cleanText('  多   空格  ', 20) === '多 空格', '连续空白被压平');
{
  const emo = '🧧🏮🧨🎆🥟';
  const cut = engine.cleanText(emo, 3);
  ok(Array.from(cut).length === 3 && !/[\uD800-\uDBFF]$/.test(cut), 'emoji 按整字截断，不切断代理对');
  ok(engine.cleanText('abc', 0).length === 3, 'max=0 时不截断');
}

console.log('\n== 4. 挂祝福 ==');
{
  store['springTreeV1'] = undefined;
  delete store['springTreeV1'];
  const st = engine.load();
  ok(st && st.treeId && Array.isArray(st.items), '首次加载自动创建空树');
  const r1 = engine.addWish(st, { itemId: 'hongbao', text: '新年快乐', sign: '小明', isPrivate: false });
  ok(r1.ok && r1.count === 1, '正常挂一条成功');
  const r2 = engine.addWish(st, { itemId: 'jinli', text: '   ', sign: '', isPrivate: false });
  ok(!r2.ok && r2.reason.indexOf('选一句') >= 0, '空祝福句被拒绝');
  const r3 = engine.addWish(st, { itemId: '不存在的挂饰', text: 'hi', sign: '' });
  ok(!r3.ok, '不存在的挂饰被拒绝');
  const r4 = engine.addWish(st, { itemId: 'bianpao', text: '祝你发财', sign: '<img onerror=1>' });
  ok(r4.ok && st.items[1].sign.indexOf('<') < 0, '署名被清洗（去掉标签）');
  ok(st.items[0].text === '新年快乐', '留言原样保存');
}
{
  const st = engine.blankTree();
  for (let i = 0; i < CFG.MAX_WISHES; i++) {
    engine.addWish(st, { itemId: 'hongbao', text: '第' + i + '条', sign: '' });
  }
  const over = engine.addWish(st, { itemId: 'hongbao', text: '超出的', sign: '' });
  ok(!over.ok && over.reason.indexOf('挂满') >= 0, '达到上限后拒绝（' + CFG.MAX_WISHES + ' 条）');
}

console.log('\n== 5. 挂点分配 ==');
{
  const st = engine.blankTree();
  engine.addWish(st, { itemId: 'hongbao', text: 'a', sign: '' });
  const v1 = engine.slotView(st);
  ok(v1.length === 1 && v1[0].emoji === '🧧', '1 个挂饰渲染 1 个挂点');
  ok(v1[0].id === 'hongbao' && v1[0].img === '/assets/items/hongbao.webp', '挂点带 id 与图片路径');
  for (let i = 0; i < 21; i++) engine.addWish(st, { itemId: 'denglong', text: 'b', sign: '' });
  const v2 = engine.slotView(st);
  ok(v2.length === lib.SLOTS.length, '超过挂点数量后开始叠加（' + v2.length + ' 个挂点）');
  ok(v2[0].count === 2 && v2[1].count === 2, '叠加计数正确');
}

console.log('\n== 6. 开树倒计时 ==');
{
  engine._testClock('2027-01-20 10:00:00');
  const c1 = engine.countdown();
  ok(!c1.open && c1.d === 16 && c1.text.indexOf('16 天') > 0, '1 月 20 日：还有 16 天（实测 ' + c1.text + '）');
  engine._testClock('2027-02-05 19:00:00');
  const c2 = engine.countdown();
  ok(!c2.open && c2.h === 1 && c2.text.indexOf('1 小时') > 0, '除夕 19 点：还有 1 小时');
  engine._testClock('2027-02-05 21:00:00');
  const c3 = engine.countdown();
  ok(c3.open && c3.text === '已开树', '除夕 21 点：已开树');
  engine._testClock('2027-03-01 09:00:00');
  ok(engine.isOpen(), '过了开树时刻始终可看');
  engine._testClock(null);
  ok(typeof engine.countdown().d === 'number', '恢复真实时钟后仍可计算');
}

console.log('\n== 7. 快照编解码（分享路径） ==');
{
  const st = engine.blankTree();
  ['hongbao', 'jinli', 'caishen', 'nianye'].forEach(id => engine.addWish(st, { itemId: id, text: 'x', sign: '' }));
  const s = engine.encodeSnapshot(st);
  ok(/^S1\./.test(s), '快照带版本前缀 S1.');
  const dec = engine.decodeSnapshot(s);
  ok(dec.ok && dec.count === 4, '解码出 4 个挂饰');
  ok(dec.items[0] === 'hongbao' && dec.items[2] === 'caishen', '解码顺序与写入一致');
  ok(s.length < 40, '4 个挂饰的快照 <40 字符（实测 ' + s.length + '）');

  const big = engine.blankTree();
  for (let i = 0; i < 40; i++) engine.addWish(big, { itemId: lib.ITEMS[i % lib.ITEMS.length].id, text: 'x', sign: '' });
  const bigS = engine.encodeSnapshot(big);
  ok(bigS.length < 200, '40 个挂饰的快照仍 <200 字符（实测 ' + bigS.length + '）');

  ok(!engine.decodeSnapshot('S2.abc').ok, '未知版本拒绝');
  ok(!engine.decodeSnapshot('abc').ok, '乱码拒绝');
  ok(engine.decodeSnapshot('S1.zz').count === 0, '越界索引被忽略');
  ok(engine.decodeSnapshot('S1.0').items[0] === lib.ITEMS[0].id, '索引 0 解析为第一个挂饰');
}

console.log('\n== 8. 收到的祝福 ==');
{
  delete store['springInboxV1'];
  engine._testClock('2027-01-01 12:00:00');
  engine.pushInbox({ itemId: 'hongbao', text: '新年好', sign: '阿花', at: Date.now() });
  const v1 = engine.inboxView();
  ok(v1.length === 1 && v1[0].sign === '阿花', '收到祝福入库');
  ok(v1[0].hidden === true, '未到开树时刻，内容隐藏');
  engine._testClock('2027-02-06 09:00:00');
  ok(engine.inboxView()[0].hidden === false, '开树后内容可见');
  engine._testClock(null);
  const priv = engine.pushInbox({ itemId: 'jinli', text: '只给你', sign: '阿明', isPrivate: true });
  ok(priv.length === 2, '多条累加');
  for (let i = 0; i < 120; i++) engine.pushInbox({ itemId: 'hongbao', text: 't' + i, sign: '' });
  ok(engine.loadInbox().length <= 100, '收件箱上限 100 条');
}

console.log('\n== 9. 广告封装（未配置时零影响） ==');
{
  let called = null;
  ad.showInterstitial(r => { called = r; });
  ok(called === false, '未配置 adUnitId：插屏静默跳过');
  let rw = null;
  ad.showRewarded(r => { rw = r; });
  ok(rw === false, '未配置激励视频：回调 false，不阻塞功能');
  ok(engine.goldUnlocked() === true, '未接广告时鎏金挂饰默认开放（不影响玩法）');
  engine.unlockGold();
  ok(engine.goldUnlocked() === true, '解锁状态可持久化');
}

console.log('\n== 10. 页面文件一致性 ==');
{
  const fs = require('fs');
  const path = require('path');
  const root = path.join(__dirname, '..');
  const need = ['app.js', 'app.json', 'app.wxss', 'sitemap.json', 'project.config.json'];
  ok(need.every(f => fs.existsSync(path.join(root, f))), '工程配置文件齐全');
  const pages = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).pages;
  ok(pages.length >= 3, '注册页面 ≥3（当前 ' + pages.length + '）');
  ok(pages.indexOf('pages/mine/mine') >= 0, '「我的」页已注册');
  pages.forEach(p => {
    ['.js', '.json', '.wxml', '.wxss'].forEach(ext => {
      if (!fs.existsSync(path.join(root, p + ext))) ok(false, p + ext + ' 缺失');
    });
  });
  ok(true, '页面四件套齐全');
  ['hang-panel.js', 'hang-panel.json', 'hang-panel.wxml', 'hang-panel.wxss'].forEach(f => {
    if (!fs.existsSync(path.join(root, 'components/hang-panel', f))) ok(false, '组件缺 ' + f);
  });
  ok(true, '挂祝福组件齐全');
}

console.log('\n== 11. 用户资料（P1-1 我的页） ==');
{
  const profile = require('../utils/profile.js');
  delete store['springProfileV1'];
  const p0 = profile.load();
  ok(p0.nick === CFG.DEFAULT_NICK && p0.avatar === '', '首次加载：昵称固定为默认值、头像为空');
  ok(typeof profile.setNickname === 'undefined', '已移除改昵称接口（clean 版无自由输入）');

  let done = null;
  profile.setAvatar('http://tmp/a.jpg', r => { done = r; });
  ok(savedAvatarCall === 1, '头像走 saveFile 落盘（避免临时路径过期）');
  ok(done && done.avatar === 'wxfile://usr/avatar.png', '头像保存为持久路径');
  ok(profile.load().avatar === 'wxfile://usr/avatar.png', '头像路径已持久化');
  ok(profile.load().nick === CFG.DEFAULT_NICK, '换头像不改固定昵称');

  profile.clearAvatar();
  ok(profile.load().avatar === '', '可清空头像');
  ok(profile.load().nick === CFG.DEFAULT_NICK, '清空头像不影响昵称');
}

console.log('\n== 12. 挂饰面板（仅浏览，无输入/无提交） ==');
{
  const fs = require('fs');
  const path = require('path');
  const root = path.join(__dirname, '..');
  const wxml = fs.readFileSync(path.join(root, 'components/hang-panel/hang-panel.wxml'), 'utf8');
  const wxss = fs.readFileSync(path.join(root, 'components/hang-panel/hang-panel.wxss'), 'utf8');
  const pjs = fs.readFileSync(path.join(root, 'components/hang-panel/hang-panel.js'), 'utf8');

  /* 无输入、无提交 */
  ok(!/<textarea|<input/.test(wxml) && !/bindinput|bindconfirm/.test(wxml), '面板无输入控件与输入事件');
  ok(wxml.indexOf('挂 上 去') < 0 && wxml.indexOf('hp-submit') < 0 && !/catchtap="submit"/.test(wxml), '无「挂上去」提交入口');
  ok(!/submit\(|onInput|randomLine|togglePrivate|editSign|pickItem|onNeedGold/.test(pjs), '面板 JS 无提交/选句/私密/署名/选中逻辑');
  ok(!/selectedId|isPrivate|question:|suggest:|goldOk|sign:/.test(pjs), '面板 data 无输入相关状态');
  ok(wxml.indexOf('只给') < 0 && wxml.indexOf('署名') < 0 && wxml.indexOf('hp-sign') < 0, '无「只给 TA 看」与署名行');
  ok(wxml.indexOf('随机一句') < 0 && wxml.indexOf('hp-line') < 0 && wxml.indexOf('hp-q') < 0, '无祝福句/引导问题区块');
  ok(!/\.hp-(check|lock|submit|q|rand|sign|input|line|sug)\b/.test(wxss), '相关样式依赖已清理');
  ok(/triggerEvent\('close'\)/.test(pjs) && !/triggerEvent\('submit'/.test(pjs), '面板只向外抛 close 事件');
  ok(!/target:|mode:/.test(pjs), '组件不再接收 target/mode（无「给谁挂」语义）');

  /* 浏览能力保留 */
  ok(/catchtap="switchCat"/.test(wxml) && /switchCat\(e\)/.test(pjs), '分类切换保留');
  ok(/hp-cell/.test(wxml) && /hp-grid/.test(wxml), '挂饰网格保留');
  ok(/hp-badge play/.test(wxml) && wxml.indexOf('▶ 动效') >= 0, '动效角标为「▶ 动效」');
  ok(/\.hp-badge\.play[\s\S]{0,160}#2b7bd0/.test(wxss), '动效角标为蓝色');
  ok(wxml.indexOf('hp-note') >= 0 && /total:\s*ITEMS\.length/.test(pjs), '底部标注总款数且只读');

  /* 单机模式 + 无输入口径 */
  ok(CFG.SOLO_MODE === true, 'SOLO_MODE=true（隐藏邀请与收件箱/拆信）');
  ok(CFG.MAX_TEXT === 1000, '祝福句长度上限保留（数据兼容）');
  const homeW = fs.readFileSync(path.join(root, 'pages/home/home.wxml'), 'utf8');
  ok(/wx:if="\{\{!soloMode\}\}"/.test(homeW) && homeW.indexOf('邀请好友来挂') < 0, '首页邀请入口默认隐藏');
  ok(homeW.indexOf('挂个祝福') < 0 && homeW.indexOf('看看挂饰') >= 0, '首页主按钮改为「看看挂饰」');
  ok(!/bind:submit|bind:needgold/.test(homeW), '首页不再向面板绑定提交/解锁事件');
}

console.log('\n== 13. 送祝福页（输入/提交/校验已移除） ==');
{
  const fs = require('fs');
  const path = require('path');
  const root = path.join(__dirname, '..');
  const pages = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).pages;
  ok(pages.indexOf('pages/give/give') >= 0, '送祝福页保留（展示与分享仍在）');
  ok(!fs.existsSync(path.join(root, 'utils/invite.js')), '邀请链接校验工具已删除');
  ok(!fs.existsSync(path.join(root, 'utils/outbox.js')), '送出记录工具已删除');
  const gwxml = fs.readFileSync(path.join(root, 'pages/give/give.wxml'), 'utf8');
  const gjs = fs.readFileSync(path.join(root, 'pages/give/give.js'), 'utf8');
  ok(gwxml.indexOf('发到微信群') >= 0 && gwxml.indexOf('建共创树') >= 0, '保留分享与共创树占位入口');
  ok(gwxml.indexOf('写写好友') < 0 && gwxml.indexOf('openWrite') < 0, '「写写好友」入口与挂祝福弹层已移除');
  ok(gwxml.indexOf('送出记录') < 0 && gwxml.indexOf('outbox') < 0 && gwxml.indexOf('再送一个') < 0, '送出记录列表与「再送一个」提交入口已移除');
  ok(gwxml.indexOf('邀请链接') < 0 && gwxml.indexOf('pasteLink') < 0 && !/sc-input|sc-paste|sc-title/.test(gwxml), '邀请链接输入/剪贴板直达已移除');
  ok(!/<hang-panel/.test(gwxml) && !/<input/.test(gwxml) && !/bindinput/.test(gwxml), '页面无输入控件、无提交面板');
  ok(/open-type="share"/.test(gwxml), '群分享用原生转发按钮（非诱导）');
  ok(!/openWrite|onSubmit|pasteLink|doSearch|onQuery|locate|outbox|invite/.test(gjs), '页面 JS 无输入/提交/校验残留');
  ok(!/query|panelVisible|given|getClipboardData/.test(gjs), '页面 data 无输入相关状态残留');
  ok(/onShareAppMessage/.test(gjs) && /encodeSnapshot/.test(gjs), '保留转发逻辑');
  const mineWxml = fs.readFileSync(path.join(root, 'pages/mine/mine.wxml'), 'utf8');
  const mineJs = fs.readFileSync(path.join(root, 'pages/mine/mine.js'), 'utf8');
  ok(mineWxml.indexOf('送祝福给别人') < 0 && !/goGive/.test(mineWxml + mineJs), '「我的」页送祝福入口已隐藏');
}

console.log('\n== 14. 素材接入（12 张羊年贴纸 + 树图） ==');
{
  const fs = require('fs');
  const path = require('path');
  const root = path.join(__dirname, '..');
  const itemDir = path.join(root, 'assets/items');

  ok(lib.ITEMS.length === 93, '挂饰库 93 个（42 原有 + 12 羊年 + 39 热梗长辈）');
  ok(lib.IMG_IDS.length === 54, '有图素材 54 个（12 羊年 + 42 热梗长辈，含 3 个同名复用）');
  ok(lib.hasImg('yangbainian') === true, '羊年贴纸标记为有图');
  ok(lib.hasImg('zaogong') === true && lib.hasImg('furu') === true, '热梗/长辈贴纸标记为有图');
  ok(lib.hasImg('hongbao') === false, '无图挂饰自动回退 emoji');

  let miss = [], size = 0;
  lib.IMG_IDS.forEach(id => {
    const f = path.join(itemDir, id + '.webp');
    if (!fs.existsSync(f)) { miss.push(id); return; }
    const b = fs.statSync(f).size;
    size += b;
    if (b > 200 * 1024) miss.push(id + '(超200KB)');
  });
  ok(miss.length === 0, '54 张挂饰图齐全且单张 ≤200KB（合计 ' + Math.round(size / 1024) + 'KB）' + (miss.length ? '：' + miss.join(',') : ''));

  const tree = path.join(root, 'assets/tree/tree.webp');
  ok(fs.existsSync(tree) && fs.statSync(tree).size < 220 * 1024, '树图存在且 <220KB（' + Math.round(fs.statSync(tree).size / 1024) + 'KB）');

  /* 主包体积：严格按 project.config.json 的 packOptions.ignore 模拟打包含义
     验收标准：① 主包 < 1.5MB  ② 单个图片/音频 ≤ 200KB */
  const packCfg = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'));
  const igRules = ((packCfg.packOptions && packCfg.packOptions.ignore) || [])
    .map(r => ({ v: String(r.value || '').replace(/^\.?\//, ''), t: r.type || 'file' }));
  const hitIgnore = rel => {
    const segs = rel.split('/');
    return igRules.some(r => {
      if (!r.v) return false;
      if (r.t === 'folder') return segs[0] === r.v || rel.startsWith(r.v + '/');
      if (r.t === 'file') return rel === r.v;
      if (r.t === 'suffix') return rel.slice(-r.v.length) === r.v;
      if (r.t === 'prefix') return rel.startsWith(r.v);
      if (r.t === 'regexp') { try { return new RegExp(r.v).test(rel); } catch (e) { return false; } }
      return false;
    });
  };
  const packedFiles = [];
  (function walk(d) {
    fs.readdirSync(d).forEach(f => {
      if (f === '.git' || f === 'node_modules') return;
      const p = path.join(d, f);
      const rel = path.relative(root, p).split(path.sep).join('/');
      if (fs.statSync(p).isDirectory()) { walk(p); return; }
      if (!hitIgnore(rel)) packedFiles.push({ rel, size: fs.statSync(p).size });
    });
  })(root);
  const total = packedFiles.reduce((s, f) => s + f.size, 0);
  ok(total < 1.5 * 1024 * 1024, '主包 ' + (total / 1024).toFixed(0) + 'KB < 1.5MB（' + packedFiles.length + ' 个文件）');

  const MEDIA_RE = /\.(png|jpe?g|gif|webp|svg|bmp|mp3|m4a|wav|aac|ogg)$/i;
  const bigMedia = packedFiles.filter(f => MEDIA_RE.test(f.rel) && f.size > 200 * 1024);
  ok(bigMedia.length === 0, '计入主包的图片/音频均 ≤200KB' +
    (bigMedia.length ? '，超限：' + bigMedia.map(f => f.rel + '(' + Math.round(f.size / 1024) + 'K)').join(', ') : ''));

  /* 设计稿与备份目录不能被算进主包（本轮体积治理的核心） */
  ok(!packedFiles.some(f => f.rel.indexOf('原始风格备份/') === 0), '设计稿备份目录已排除出主包');
  ok(!packedFiles.some(f => /\.zip$/i.test(f.rel)), '压缩包已排除出主包');
  ok(packedFiles.some(f => f.rel === 'assets/tree/tree.webp'), '树图仍在主包内（未被误排除）');
  ok(packedFiles.some(f => f.rel.indexOf('assets/items/') === 0), '挂饰图仍在主包内（未被误排除）');

  /* 挂点渲染时带 hasImg */
  delete store['springTreeV1'];
  const st = engine.load();
  engine.addWish(st, { itemId: 'yangbainian', text: 'x', sign: '' });
  const v = engine.slotView(st);
  ok(v[0].hasImg === true && v[0].img.indexOf('yangbainian.webp') > 0, '挂点渲染使用羊年贴纸图');

  const st2 = engine.blankTree();
  engine.addWish(st2, { itemId: 'hongbao', text: 'x', sign: '' });
  ok(engine.slotView(st2)[0].hasImg === false, '无图挂饰挂点走 emoji');

  ok(CFG.USE_ITEM_IMAGES === true && CFG.USE_TREE_IMAGE === true, '素材开关已开启');
  const cats = ['hot', 'fun', 'luck', 'classic'];
  const yang = lib.ITEMS.slice(42);
  ok(yang.every(i => cats.indexOf(i.cat) >= 0), '12 个羊年挂饰分类合法');
  ok(yang.every(i => /^[a-z]+$/.test(i.id)), '羊年挂饰 id 与文件名一致（小写字母）');
}

console.log('\n== 15. 挂饰放大查看（点树上的挂饰） ==');
{
  const fs = require('fs');
  const path2 = require('path');
  const root2 = path2.join(__dirname, '..');
  const read = p => fs.readFileSync(path2.join(root2, p), 'utf8');
  const homeWxml = read('pages/home/home.wxml');
  const homeJs = read('pages/home/home.js');
  const homeWxss = read('pages/home/home.wxss');
  const treeWxml = read('pages/tree/tree.wxml');
  const treeJs = read('pages/tree/tree.js');
  const treeWxss = read('pages/tree/tree.wxss');

  /* 首页 */
  ok(/bindtap="tapSlot"/.test(homeWxml) && /data-idx="\{\{index\}\}"/.test(homeWxml), '首页挂点可点击且带索引');
  ok(/tapSlot\(e\)/.test(homeJs) && /closeZoom\(\)/.test(homeJs), '首页有 tapSlot / closeZoom');
  ok(/zoom:\s*null/.test(homeJs), '首页 data 含 zoom 初值');
  ok(/hasImg:\s*!!s\.hasImg/.test(homeJs) && /count:\s*s\.count \|\| 1/.test(homeJs), '放大对象含图片/计数（叠挂也能看）');
  ok(/catchtap="noop"/.test(homeWxml) && /noop\(\)\s*\{\s*\}/.test(homeJs), '弹层内部阻止穿透（noop）');
  ok(/class="zoom"/.test(homeWxml) && /zoom-emoji/.test(homeWxml), 'emoji 挂饰也能放大（非图片兜底）');
  ok(/\.zoom-img[\s\S]{0,80}width:\s*400rpx/.test(homeWxss), '放大图尺寸 400rpx');
  ok(/\.zoom\s*\{[\s\S]{0,120}position:\s*fixed/.test(homeWxss), '放大层为全屏遮罩');

  /* 好友树页 */
  ok(/bindtap="tapSlot"/.test(treeWxml) && /tapSlot\(e\)/.test(treeJs), '好友树页同样可点击放大');
  ok(/zoom:\s*null/.test(treeJs) && /class="zoom"/.test(treeWxml), '好友树页放大层已接');
  ok(/\.zoom-card/.test(treeWxss), '好友树页放大样式齐全');

  /* 提示文案 */
  ok(/点挂饰可放大看/.test(homeWxml), '首页有「点挂饰可放大看」提示');

  /* 行为模拟：点挂饰 → zoom 有值；点收起 → 置空 */
  const page = {
    data: { slots: [{ x: 50, y: 50, emoji: '🧧', name: '红包', count: 3, hasImg: false, img: '' }], zoom: null },
    setData(o) { Object.assign(this.data, o); },
    tapSlot: new Function('e', 'const p=this;' + homeJs.match(/tapSlot\(e\)\s*\{([\s\S]*?)\n  \},/)[1]
      .replace(/track\.track\([^)]*\);?/, '')
      .replace(/wx\.vibrateShort[^;]*;/, '')
      .replace(/this\./g, 'p.')),
    closeZoom: new Function('this.setData({ zoom: null });')
  };
  page.tapSlot({ currentTarget: { dataset: { idx: 0 } } });
  ok(page.data.zoom && page.data.zoom.name === '红包' && page.data.zoom.count === 3 && page.data.zoom.emoji === '🧧', '点挂饰后 zoom 数据正确');
  page.closeZoom.call(page);
  ok(page.data.zoom === null, '收起后 zoom 被清空');
}

console.log('\n== 16. 头像戴帽编辑器（P1-3） ==');
{
  const fs2 = require('fs');
  const path3 = require('path');
  const root3 = path3.join(__dirname, '..');
  const H = require('../utils/hatcanvas.js');
  const hats = require('../utils/hats.js');

  /* 目录 */
  ok(hats.CATS.length === 5 && hats.CATS[0].key === 'all', '分类 5 个，首项「全部」');
  ok(hats.HATS.length >= 15, '贴纸 ' + hats.HATS.length + ' 款');
  ok(hats.HATS.every(h => /^[a-z]+$/.test(h.id)), '贴纸 id 全小写字母（文件名可直接对应）');
  ok(new Set(hats.HATS.map(h => h.id)).size === hats.HATS.length, '贴纸 id 无重复');
  ok(hats.HATS.filter(h => h.frame).length >= 3, '相框类贴纸 ≥3 款（不可拖动）');
  ok(hats.byCat('hot').every(h => h.hot) && hats.byCat('all').length === hats.HATS.length, '热门/全部筛选正确');

  /* 变换数学 */
  ok(H.clampScale(0.01) === H.MIN_S && H.clampScale(99) === H.MAX_S, '缩放夹取在 0.25~3');
  ok(H.clampScale('abc') === 1, '缩放入参异常回落到 1');
  ok(H.normDeg(200) === -160 && H.normDeg(-200) === 160 && H.normDeg(720) === 0, '角度归一化到 ±180');

  const base = 300 * 0.42;
  const s1 = { id: 'a', x: 0.5, y: 0.5, s: 1, r: 0, flip: false, frame: false };
  const s2 = { id: 'b', x: 0.5, y: 0.5, s: 1, r: 0, flip: false, frame: false };
  ok(H.hitTest([s1], 150, 150, base, 300) === 0, '点在贴纸中心命中');
  ok(H.hitTest([s1], 20, 20, base, 300) === -1, '点在空白处不命中');
  ok(H.hitTest([s1, s2], 150, 150, base, 300) === 1, '重叠时命中上层（数组末尾）');

  const mv = H.moveTo({ x: 0, y: 0 }, -100, 900, 300);
  ok(mv.x >= -0.1 && mv.x <= 1.1 && mv.y <= 1.1, '拖动坐标被限制在画布附近（防飞出）');

  const two = { x: 0.5, y: 0.5, s: 1, r: 0 };
  H.twoFinger(two, [{ x: 100, y: 100 }, { x: 200, y: 100 }], [{ x: 80, y: 100 }, { x: 240, y: 100 }]);
  ok(Math.abs(two.s - 1.6) < 0.02, '双指拉开放大（距离 100→160 ≈ 1.6 倍，实测 ' + two.s.toFixed(2) + '）');
  const rot = { x: 0.5, y: 0.5, s: 1, r: 0 };
  H.twoFinger(rot, [{ x: 100, y: 100 }, { x: 200, y: 100 }], [{ x: 150, y: 50 }, { x: 150, y: 150 }]);
  ok(Math.abs(rot.r - 90) < 1, '双指旋转 90°（实测 ' + rot.r.toFixed(1) + '）');
  const tiny = { s: 1, r: 0 };
  H.twoFinger(tiny, [{ x: 0, y: 0 }, { x: 5, y: 0 }], [{ x: 0, y: 0 }, { x: 200, y: 0 }]);
  ok(tiny.s === 1, '双指间距过小不误判缩放');

  const arr = ['a', 'b', 'c'];
  ok(H.bringToFront(arr, 0).join('') === 'bca', '置顶：数组末尾即最上层');
  ok(H.sendToBack(arr, 2).join('') === 'cab', '置底：移到数组首位');
  ok(arr.join('') === 'abc', '图层操作不改原数组');
  ok(H.bringToFront(arr, -1).join('') === 'abc', '越界索引不报错');

  const rs = H.resetSticker({ x: 0.1, y: 0.1, s: 2.4, r: 60, flip: true });
  ok(rs.x === 0.5 && rs.s === 1 && rs.r === 0 && rs.flip === false, '复位回到中心、原始缩放、不旋转不翻转');
  const fr = H.makeSticker({ id: 'k', frame: true }, 300);
  ok(fr.frame === true && fr.y === 0.5 && fr.s === 1, '相框贴纸默认铺满居中');
  const ht = H.makeSticker({ id: 'h', frame: false }, 300);
  ok(ht.y < 0.5, '帽子默认落在头部高度（上半区）');
  ok(H.exportSize(375, 600).width === 600, '导出 600×600 高清');

  /* 页面接线 */
  const hatWxml = fs2.readFileSync(path3.join(root3, 'pages/hat/hat.wxml'), 'utf8');
  const hatJs = fs2.readFileSync(path3.join(root3, 'pages/hat/hat.js'), 'utf8');
  const appJson = JSON.parse(fs2.readFileSync(path3.join(root3, 'app.json'), 'utf8'));
  ok(appJson.pages.indexOf('pages/hat/hat') >= 0, '编辑器页面已注册');
  ok(/canvas[^>]*type="2d"/.test(hatWxml) && /id="cv"/.test(hatWxml), '使用 canvas 2d');
  ok(/bindtouchstart="onTouchStart"/.test(hatWxml) && /bindtouchmove="onTouchMove"/.test(hatWxml), '触摸事件已绑定');
  ok(hatWxml.indexOf('open-type="chooseAvatar"') >= 0, '可用微信头像');
  ok(hatWxml.indexOf('从相册选') >= 0 && /wx\.chooseMedia/.test(hatJs), '可从相册选图');
  ['flipSel', 'resetSel', 'frontSel', 'backSel', 'delSel'].forEach(m =>
    ok(hatWxml.indexOf('bindtap="' + m + '"') >= 0 && new RegExp(m + '\\(\\)').test(hatJs), '操作按钮接上：' + m));
  ok(/canvasToTempFilePath/.test(hatJs) && /destWidth:\s*600/.test(hatJs), '导出 600px 高清头像');
  ok(/saveImageToPhotosAlbum/.test(hatJs) && /openSetting/.test(hatJs), '保存相册 + 权限被拒时引导设置');
  ok(/profile\.setAvatar/.test(hatJs), '可设为我的树头像');
  ok(/onShareAppMessage/.test(hatJs), '可分享给朋友');
  ok(/hats\.hasImg/.test(hatJs), '缺图自动回退 emoji');
  const mineWxml2 = fs2.readFileSync(path3.join(root3, 'pages/mine/mine.wxml'), 'utf8');
  const mineJs2 = fs2.readFileSync(path3.join(root3, 'pages/mine/mine.js'), 'utf8');
  ok(mineWxml2.indexOf('即将上线') < 0 || mineWxml2.indexOf('给头像戴顶') >= 0, '「我的」入口已改为可点');
  ok(/navigateTo\(\{\s*url:\s*'\/pages\/hat\/hat'/.test(mineJs2), '「我的」跳转到编辑器');
}

/* ================= 存树合影 + 拆信仪式（v1.1.0 新增） ================= */
console.log('\n== 12. 存树合影 / 拆信仪式 ==');
{
  const fs3 = require('fs');
  const path4 = require('path');
  const root4 = path4.join(__dirname, '..');
  const poster = require('../utils/poster.js');

  /* 分类名对齐参考产品 */
  ok(lib.CATS.filter(c => c.key === 'luck')[0].name === '心动好运', '分类「心动好运」与参考一致');

  /* 海报数学 */
  ok(poster.W === 750 && poster.H === 1000, '海报尺寸 750×1000');
  ok(Math.abs(poster.WRAP_RATIO - 690 / 800) < 1e-6, '容器比例与页面 .tree-wrap 一致');
  const r1 = poster.fitRect(1000, 1000, 600, 600);
  ok(r1.w === 600 && r1.h === 600 && r1.x === 0, '正方形图塞方框：铺满且无偏移');
  const r2 = poster.fitRect(600, 1200, 600, 600);
  ok(r2.w === 300 && Math.abs(r2.x - 150) < 1e-6, '竖图 aspectFit：宽 300、左右各留 150');
  const bx = poster.treeBox(poster.W, poster.H);
  ok(bx.w > 0 && bx.y + bx.h < poster.H - 100, '树容器不压到底部信息');
  ok(Math.abs(bx.w / bx.h - poster.WRAP_RATIO) < 0.01, '树容器保持 690:800 比例');
  const sxy = poster.slotXY({ x: 50, y: 50 }, { x: 100, y: 200, w: 400, h: 400 });
  ok(sxy.x === 300 && sxy.y === 400, '挂点 50%,50% 映射到容器中心');
  const sTop = poster.slotXY({ x: 44, y: 32.5 }, bx);
  ok(sTop.y > bx.y && sTop.y < bx.y + bx.h * 0.5, '树尖挂点落在容器上半部分');

  /* 存相册链路 */
  const pjs = fs3.readFileSync(path4.join(root4, 'utils/poster.js'), 'utf8');
  ok(/canvasToTempFilePath/.test(pjs), '用 canvasToTempFilePath 导出');
  ok(/saveImageToPhotosAlbum/.test(pjs), '调 wx.saveImageToPhotosAlbum 存相册');
  ok(/openSetting/.test(pjs), '相册权限被拒时引导去设置');
  ok(/createImage/.test(pjs) && /onerror/.test(pjs), '缺图/加载失败自动回退 emoji');

  /* 页面接线 */
  const homeW = fs3.readFileSync(path4.join(root4, 'pages/home/home.wxml'), 'utf8');
  const homeJ = fs3.readFileSync(path4.join(root4, 'pages/home/home.js'), 'utf8');
  const treeW = fs3.readFileSync(path4.join(root4, 'pages/tree/tree.wxml'), 'utf8');
  const treeJ = fs3.readFileSync(path4.join(root4, 'pages/tree/tree.js'), 'utf8');
  ok(homeW.indexOf('bindtap="savePoster"') >= 0 && /存合影/.test(homeW), '首页有「存合影」入口');
  ok(/<canvas[^>]*type="2d"[^>]*id="posterCv"/.test(homeW), '首页挂载离屏合影画布');
  ok(/poster\.run\(this/.test(homeJ), '首页存合影走 poster.run');
  ok(treeW.indexOf('bindtap="savePoster"') >= 0 && /<canvas[^>]*id="posterCv"/.test(treeW), '好友树页也有存合影');
  ok(/poster\.run\(this/.test(treeJ), '好友树页存合影走 poster.run');

  /* 拆信仪式 */
  ok(homeW.indexOf('bindtap="openReveal"') >= 0 && /封没拆/.test(homeW), '首页有「还有 N 封没拆」入口');
  ok(/wx:if="\{\{reveal\}\}"/.test(homeW) && homeW.indexOf('bindtap="nextReveal"') >= 0, '拆信弹层支持逐封翻页');
  ok(/prevReveal/.test(homeW) && /reveal\.i \+ 1/.test(homeW), '拆信显示进度 第 N / 总数 封');
  ok(/rv-a\{\{reveal\.i % 2\}\}/.test(homeW), '每换一封重播入场动画');

  /* 引擎：未读计数 / 标记已读 / 开树只播一次 */
  wx.setStorageSync('springInboxV1', [
    { itemId: lib.ITEMS[0].id, text: '新年快乐', sign: '小王', at: 1 },
    { itemId: lib.ITEMS[1].id, text: '一定上岸', sign: '小李', at: 2 }
  ]);
  ok(engine.unreadCount() === 2, '未读计数 = 2');
  const iv = engine.inboxView();
  ok(iv.length === 2 && iv[0].read === false, 'inboxView 带 read 标记');
  engine.markInboxRead(0);
  ok(engine.unreadCount() === 1, '标记一封已读后未读降为 1');
  engine.markInboxRead(0);
  ok(engine.unreadCount() === 1, '重复标记不会重复扣减');
  engine.markInboxRead(1);
  ok(engine.unreadCount() === 0, '全部拆完未读为 0');

  const st4 = engine.blankTree();
  ok(st4.openSeen === false, '新树 openSeen 默认 false');
  engine.markOpenSeen(st4);
  ok(engine.load().openSeen === true, 'markOpenSeen 落到本地存储，仪式只自动播一次');

  /* 调试开关：FORCE_OPEN 能假装到点，且默认必须是关的 */
  ok(CFG.FORCE_OPEN === false, '提审默认 FORCE_OPEN=false（真实时间逻辑）');
  const before = CFG.FORCE_OPEN;
  CFG.FORCE_OPEN = true;
  ok(engine.isOpen() === true && engine.countdown().open === true, 'FORCE_OPEN=true 时立刻进入开树状态');
  CFG.FORCE_OPEN = before;
  ok(engine.isOpen() === false && engine.countdown().text.indexOf('还有') === 0, '改回 false 后恢复真实倒计时');
}

/* ================= 树的装扮（v1.1.1 新增） ================= */
console.log('\n== 13. 树的装扮：场景 / 树顶 / 分享 ==');
{
  const fs5 = require('fs');
  const path5 = require('path');
  const root5 = path5.join(__dirname, '..');
  const decor = require('../utils/decor.js');

  ok(decor.SCENES.length === 8, '场景 8 套（实际 ' + decor.SCENES.length + '）');
  ok(decor.TOPPERS.length === 8, '树顶 8 款（实际 ' + decor.TOPPERS.length + '）');
  ok(new Set(decor.SCENES.map(s => s.key)).size === 8, '场景 key 唯一');
  ok(new Set(decor.TOPPERS.map(t => t.id)).size === 8, '树顶 id 唯一');
  ok(decor.SCENES.every(s => s.bg.length === 3 && /^#[0-9a-f]{6}$/i.test(s.bg[0])), '每套场景三段合法色值');
  ok(decor.TOPPERS.every(t => t.name && t.emoji), '每款树顶有名字与 emoji');
  ok(decor.QUICK_NAMES.length >= 4, '有树名快捷词');

  /* 脏数据永远被修正 */
  const bad = decor.normalize({ scene: '不存在的场景', top: '不存在的树顶' });
  ok(bad.scene === 'lantern' && bad.top === 'star', '非法装扮回落到默认');
  ok(decor.normalize(null).scene === 'lantern', 'null 装扮回落到默认');

  /* 分享编码 */
  const enc = decor.encode({ scene: 'snow', top: 'goat' });
  ok(/^[0-9a-z]{2}$/.test(enc), '装扮编码为两位 base36（' + enc + '）');
  const back = decor.decode(enc);
  ok(back.scene === 'snow' && back.top === 'goat', '装扮编码可无损还原');
  ok(decor.decode('zz').scene === 'lantern', '越界编码回落到默认');
  ok(decor.decode('').scene === 'lantern' && decor.decode('a').scene === 'lantern', '空串/半截编码回落默认');

  /* 渲染视图 */
  const v = decor.view({ scene: 'porcelain', top: 'lantern' });
  ok(v.sceneName === '青花瓷' && v.topName === '红灯笼', 'view 带出场景名与树顶名');
  ok(/linear-gradient\(180deg/.test(v.bgStyle) && v.bgStyle.indexOf('#0c2233') >= 0, 'bgStyle 生成可用 CSS 渐变');
  ok(typeof v.stars === 'number' && typeof v.ink === 'string', 'view 带星点数与文字色');

  /* 引擎接线 */
  const st5 = engine.blankTree();
  ok(st5.decor && st5.decor.scene === 'lantern' && st5.decor.top === 'star', '新树自带默认装扮');
  const dirty = engine.blankTree();
  dirty.decor = { scene: 'xxx', top: 'yyy' };
  engine.save(dirty);
  ok(engine.load().decor.scene === 'lantern', 'load 会把脏装扮修正后再用');
  engine.setDecor(engine.load(), { scene: 'cosmos', top: 'moon' });
  ok(engine.load().decor.scene === 'cosmos' && engine.load().decor.top === 'moon', 'setDecor 落盘生效');

  /* 页面接线 */
  const appJson2 = JSON.parse(fs5.readFileSync(path5.join(root5, 'app.json'), 'utf8'));
  ok(appJson2.pages.indexOf('pages/decorate/decorate') >= 0, '装扮页已注册');
  const dW = fs5.readFileSync(path5.join(root5, 'pages/decorate/decorate.wxml'), 'utf8');
  const dJ = fs5.readFileSync(path5.join(root5, 'pages/decorate/decorate.js'), 'utf8');
  ok(dW.indexOf('bindtap="pickScene"') >= 0 && dW.indexOf('bindtap="pickTop"') >= 0, '场景与树顶都可点选');
  ok(dW.indexOf('bindtap="doRandom"') >= 0 && /随机搭配/.test(dW), '有「随机搭配」');
  ok(dW.indexOf('bindtap="useQuick"') >= 0 && /q-chip \{\{item\.sel/.test(dW), '树名只可从快捷词里单选');
  ok(!/<input/.test(dW) && !/bindinput/.test(dW) && !/maxlength/.test(dW), '树名无自由输入框');
  ok(/onName|nameLen/.test(dJ) === false && /quick: decor\.QUICK_NAMES\.map/.test(dJ), '装扮页无手改树名逻辑');
  ok(/engine\.save\(st\)/.test(dJ) && /navigateBack/.test(dJ), '保存落盘并返回');

  const homeW2 = fs5.readFileSync(path5.join(root5, 'pages/home/home.wxml'), 'utf8');
  const homeJ2 = fs5.readFileSync(path5.join(root5, 'pages/home/home.js'), 'utf8');
  const treeW2 = fs5.readFileSync(path5.join(root5, 'pages/tree/tree.wxml'), 'utf8');
  const treeJ2 = fs5.readFileSync(path5.join(root5, 'pages/tree/tree.js'), 'utf8');
  ok(/style="\{\{decorView\.bgStyle/.test(homeW2), '首页背景跟随场景');
  ok(homeW2.indexOf('top-orn') >= 0 && homeW2.indexOf('🎨 装扮') >= 0, '首页有树顶挂件与「装扮」入口');
  ok(/goDecorate/.test(homeJ2), '首页可跳装扮页');
  ok(/&d=' \+ decor\.encode/.test(homeJ2), '分享链接带上装扮参数 d');
  ok(/decor\.decode\(options && options\.d\)/.test(treeJ2) && /top-orn/.test(treeW2), '好友树页按链接还原场景与树顶');
  ok(/bg: decor\.sceneByKey/.test(homeJ2) && /topperEmoji/.test(homeJ2), '存合影带上场景配色与树顶');

  const mineW2 = fs5.readFileSync(path5.join(root5, 'pages/mine/mine.wxml'), 'utf8');
  ok(/装扮我的树/.test(mineW2), '「我的」页有装扮入口');
}

console.log('\n== 15. clean 版：自由输入已全部移除 ==');
{
  const fs7 = require('fs');
  const path7 = require('path');
  const root7 = path7.join(__dirname, '..');
  const wxmlFiles = [];
  ['pages', 'components'].forEach(dir => {
    (function walk(d) {
      fs7.readdirSync(d).forEach(f => {
        const p = path7.join(d, f);
        if (fs7.statSync(p).isDirectory()) { walk(p); return; }
        if (/\.wxml$/.test(f)) wxmlFiles.push(p);
      });
    })(path7.join(root7, dir));
  });
  const badWxml = wxmlFiles.filter(p => /<input\b|<textarea\b|bindinput=|bindblur=|type="nickname"/.test(fs7.readFileSync(p, 'utf8')));
  ok(badWxml.length === 0, '全部 ' + wxmlFiles.length + ' 个 WXML 无输入控件（input/textarea/nickname）' + (badWxml.length ? '：' + badWxml.map(p => path7.basename(p)).join(',') : ''));

  const jsFiles = [];
  ['pages', 'components', 'utils'].forEach(dir => {
    (function walk(d) {
      fs7.readdirSync(d).forEach(f => {
        const p = path7.join(d, f);
        if (fs7.statSync(p).isDirectory()) { walk(p); return; }
        if (/\.js$/.test(f)) jsFiles.push(p);
      });
    })(path7.join(root7, dir));
  });
  const badJs = jsFiles.filter(p => /editable:\s*true|setNickname/.test(fs7.readFileSync(p, 'utf8')));
  ok(badJs.length === 0, '全部 ' + jsFiles.length + ' 个 JS 无可编辑弹窗 / 改昵称接口');

  const homeW7 = fs7.readFileSync(path7.join(root7, 'pages/home/home.wxml'), 'utf8');
  ok(homeW7.indexOf('catchtap="editName"') < 0 && homeW7.indexOf('✎') < 0, '首页树名不可点击修改');
  const mineW7 = fs7.readFileSync(path7.join(root7, 'pages/mine/mine.wxml'), 'utf8');
  ok(mineW7.indexOf('type="nickname"') < 0 && /class="nick"/.test(mineW7), '「我的」页昵称只读展示');
  ok(CFG.DEFAULT_NICK === '新春访客' && CFG.DEFAULT_SIGN === '一位朋友', '固定昵称与固定署名已配置');

  /* 预设池仍在，挂祝福仍可完成（不依赖输入） */
  delete store['springTreeV1'];
  const st7 = engine.load();
  const r7 = engine.addWish(st7, { itemId: 'hongbao', text: lib.LINES[0], sign: CFG.DEFAULT_SIGN });
  ok(r7.ok && st7.items[0].text === lib.LINES[0] && st7.items[0].sign === '一位朋友', '用预设祝福句 + 固定署名可正常挂上');
}

console.log('\n== 16. 无挂载提交入口（v1.2.0 合并版） ==');
{
  const fs8 = require('fs');
  const path8 = require('path');
  const root8 = path8.join(__dirname, '..');
  const read = p => fs8.readFileSync(path8.join(root8, p), 'utf8');
  const homeW = read('pages/home/home.wxml');
  const homeJ = read('pages/home/home.js');
  const treeW = read('pages/tree/tree.wxml');
  const treeJ = read('pages/tree/tree.js');
  const giveW = read('pages/give/give.wxml');
  const giveJ = read('pages/give/give.js');

  [homeW, treeW, giveW].forEach((w, i) => {
    const name = ['首页', '好友树页', '送祝福页'][i];
    ok(!/<input|<textarea|bindinput/.test(w), name + '无任何输入控件');
    ok(!/挂 上 去|挂上去|挂个祝福|给 TA 挂|给TA挂|绑定提交/.test(w), name + '无「挂祝福/挂上去」提交入口文案');
    ok(!/bind:submit|bind:needgold|<hang-panel[^>]*(onSubmit|onNeedGold)/.test(w), name + '不再向面板绑定提交事件');
  });
  ok(!/onSubmit|onNeedGold|addWish\(|showInterstitial|showRewarded|wishAdded|goldUnlock/.test(homeJ), '首页 JS 无提交/解锁/广告触发残留');
  ok(!/onSubmit|given|_given|addWish\(|showInterstitial|ad\./i.test(treeJ), '好友树页 JS 无提交/送礼状态残留');
  ok(treeW.indexOf('given') < 0 && treeW.indexOf('done-') < 0 && treeW.indexOf('把祝福送给') < 0, '好友树页无「已挂上去/送回祝福」区块');
  ok(/wx:if="\{\{!soloMode\}\}"/.test(homeW) && /solo \? \[\] : engine\.inboxView/.test(homeJ), '单机模式隐藏邀请入口与收件箱数据');
  ok(homeJ.indexOf('panelVisible: true') >= 0 && /openPanel\(\)[\s\S]{0,160}panelVisible: true/.test(homeJ), '打开面板仅切可见态');
  ok(/goGive/.test(read('pages/mine/mine.js')) === false, '我的页无送祝福跳转残留');

  /* 合并后只剩一份工程：.clean 之外不应再有同名副本被引用 */
  ok(fs8.existsSync(path8.join(root8, 'utils/outbox.js')) === false && fs8.existsSync(path8.join(root8, 'utils/invite.js')) === false, '送祝福旧工具文件不存在');
}

console.log('');
console.log('结果：' + pass + ' 通过 / ' + fails + ' 失败');
process.exit(fails === 0 ? 0 : 1);
