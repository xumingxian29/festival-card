/* ============================================================
   贺卡素材库 v2.1 · 小程序移植版（源自 H5 v0.9.0 library.js）
   模板与祝福语的唯一数据源。
   src 改为小程序绝对路径 /assets/tpl/*.jpg
   v2.1：新增 sc（场景）字段——抽祝福语时与模板场景匹配，
         避免出现「生日蛋糕配圣诞快乐」的穿帮。
   场景取值：xmas圣诞 / birth生日 / cheer加油 / love表白 /
            sorry道歉 / cross跨年 / newyear新年 / gen通用
   ============================================================ */

const TPL_LIBRARY = [
  /* —— 圣诞池（xmas）—— */
  { id:'snow',     name:'雪花夜',   ver:'雪花版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:3, src:'/assets/tpl/snow.jpg',
    tag:'· 雪花夜 ·',  scrim:['rgba(8,16,40,.42)','rgba(8,16,40,.62)'], title:'#ffffff', sub:'#ffe3a3' },
  { id:'pink',     name:'粉紫夜',   ver:'粉霞版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:3, src:'/assets/tpl/pink.jpg',
    tag:'· 粉紫夜 ·',  scrim:['rgba(60,20,80,.34)','rgba(60,20,80,.58)'], title:'#ffffff', sub:'#ffe3a3' },
  { id:'deer',     name:'小驯鹿',   ver:'麋鹿版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:4, src:'/assets/tpl/deer.jpg',
    tag:'· 小驯鹿 ·',  scrim:['rgba(40,10,10,.30)','rgba(40,10,10,.60)'], title:'#ffffff', sub:'#ffe9b8' },
  { id:'tree',     name:'圣诞树下', ver:'圣树版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:5, src:'/assets/tpl/tree.jpg',
    tag:'· 圣诞树下 ·', scrim:['rgba(6,26,14,.30)','rgba(6,26,14,.62)'], title:'#ffffff', sub:'#ffe3a3' },
  { id:'apple',    name:'平安果',   ver:'平安版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:4, src:'/assets/tpl/apple.jpg',
    tag:'· 平安果 ·',  scrim:['rgba(50,20,5,.30)','rgba(50,20,5,.62)'], title:'#fff8ec', sub:'#ffd98a' },
  { id:'town',     name:'小镇夜',   ver:'小镇版', pool:'xmas', sc:'xmas', prefix:'冬日限定', big:'圣诞快乐', r:5, src:'/assets/tpl/town.jpg',
    tag:'· 小镇夜 ·',  scrim:['rgba(8,14,34,.34)','rgba(8,14,34,.64)'], title:'#ffffff', sub:'#ffe3a3' },

  /* —— 日常池（daily）—— */
  { id:'cake',     name:'草莓蛋糕', ver:'蛋糕版', pool:'daily', sc:'birth', prefix:'生日限定', big:'生日快乐', r:4, src:'/assets/tpl/cake.jpg',
    tag:'· 生日快乐 ·', scrim:['rgba(90,30,60,.30)','rgba(90,30,60,.62)'], title:'#ffffff', sub:'#ffe3a3' },
  { id:'lamp',     name:'深夜台灯', ver:'台灯版', pool:'daily', sc:'cheer', prefix:'冲刺限定', big:'加油必胜', r:3, src:'/assets/tpl/lamp.jpg',
    tag:'· 加油打气 ·', scrim:['rgba(10,16,40,.36)','rgba(10,16,40,.66)'], title:'#ffffff', sub:'#ffd98a' },
  { id:'heart',    name:'爱心气球', ver:'心语版', pool:'daily', sc:'love', prefix:'心动限定', big:'我喜欢你', r:5, src:'/assets/tpl/heart.jpg',
    tag:'· 心动时刻 ·', scrim:['rgba(120,40,90,.30)','rgba(120,40,90,.60)'], title:'#ffffff', sub:'#ffe0ec' },
  { id:'bear',     name:'道歉小熊', ver:'小熊版', pool:'daily', sc:'sorry', prefix:'和好限定', big:'对不起呀', r:3, src:'/assets/tpl/bear.jpg',
    tag:'· 求和好 ·',  scrim:['rgba(80,50,30,.30)','rgba(80,50,30,.62)'], title:'#fff8ec', sub:'#ffd98a' },
  { id:'firework', name:'跨年烟花', ver:'烟花版', pool:'daily', sc:'cross', prefix:'跨年限定', big:'跨年快乐', r:4, src:'/assets/tpl/firework.jpg',
    tag:'· 跨年夜 ·',  scrim:['rgba(8,12,40,.34)','rgba(8,12,40,.64)'], title:'#ffffff', sub:'#ffd166' },
  { id:'sunrise',  name:'新年日出', ver:'晨光版', pool:'daily', sc:'newyear', prefix:'新程限定', big:'新年快乐', r:3, src:'/assets/tpl/sunrise.jpg',
    tag:'· 新的开始 ·', scrim:['rgba(120,60,10,.28)','rgba(120,60,10,.60)'], title:'#ffffff', sub:'#fff3d6' }
];

const GREETING_LIBRARY = [
  /* —— 通用（全关系）—— */
  { t:'圣诞快乐，祝你来年好运 🎁',              r:3, sc:'xmas', cat:[] },
  { t:'愿所有的好运，都在路上向你飞奔 🌟',      r:4, sc:'gen',  cat:[] },
  { t:'今年最后一个月，对你好一点 🗓️',          r:3, sc:'gen',  cat:[] },
  { t:'愿你被这世界温柔以待 🕯️',                r:4, sc:'gen',  cat:[] },
  { t:'Merry Christmas，心想事成 ✨',           r:3, sc:'xmas', cat:[] },
  { t:'愿你的十二月，天天都有小确幸 🎄',        r:3, sc:'xmas', cat:[] },
  { t:'灯亮着，梦就亮着，你一定能行 💪',        r:3, sc:'cheer', cat:['friend','mate'] },

  /* —— 恋人 love —— */
  { t:'冬天很冷，你很暖 ☃️',                    r:3, sc:'gen',  cat:['love'] },
  { t:'一起看初雪的人，要一起很久 🤍',          r:4, sc:'xmas', cat:['love'] },
  { t:'雪落无声，思念有声，圣诞快乐 ⛄',        r:5, sc:'xmas', cat:['love'] },
  { t:'铃儿响，祝福到，圣诞快乐，没完没了 🔔',  r:5, sc:'xmas', cat:['love','friend'] },
  { t:'圣诞老人的礼物千千万，不如你在身边 🎁',  r:4, sc:'xmas', cat:['love'] },
  { t:'你是我的圣诞限定，也是全年常驻 🎄',      r:4, sc:'xmas', cat:['love'] },
  { t:'想把今晚的星星摘下来，别在你帽子上 ⭐',  r:4, sc:'gen',  cat:['love'] },
  { t:'有句话，借着贺卡说：我喜欢你 💗',        r:5, sc:'love', cat:['love'] },
  { t:'心动预警，一直预警，从今起到永远 💘',    r:4, sc:'love', cat:['love'] },
  { t:'跨年夜快乐，明年也要一起看烟花 🎆',      r:4, sc:'cross', cat:['love','friend'] },

  /* —— 朋友 friend —— */
  { t:'平安夜记得吃苹果，平平安安 🍎',          r:3, sc:'xmas', cat:['friend','elder'] },
  { t:'今天的雪好大，愿望要实现啦 ❄️',          r:4, sc:'xmas', cat:['friend'] },
  { t:'新的一年，把烦恼都留给冬天 🎅',          r:3, sc:'newyear', cat:['friend'] },
  { t:'灯火通明处，皆是归途，节日快乐 🏮',      r:3, sc:'gen',  cat:['friend'] },
  { t:'圣诞快乐！有我这个朋友就是中了奖 🍀',    r:3, sc:'xmas', cat:['friend'] },
  { t:'雪人来敲门啦，带着一整年的好运气 ⛄',    r:4, sc:'xmas', cat:['friend'] },
  { t:'又长大一岁，可爱也跟着加一分 🎂',        r:3, sc:'birth', cat:['friend','love'] },
  { t:'新的一岁，暴富暴瘦暴开心 🎉',            r:4, sc:'birth', cat:['friend'] },
  { t:'生日快乐，愿望全灵，蛋糕全甜 🎂',        r:4, sc:'birth', cat:[] },
  { t:'对不起，是我不好，原谅我好不好 🧸',      r:3, sc:'sorry', cat:[] },
  { t:'这朵小花送你，我们和好吧 🌷',            r:3, sc:'sorry', cat:['friend'] },
  { t:'告别今年所有的不开心，新年万岁 🎇',      r:3, sc:'newyear', cat:[] },

  /* —— 长辈 elder —— */
  { t:'祝您圣诞快乐，身体棒棒，笑口常开 🎄',    r:4, sc:'xmas', cat:['elder'] },
  { t:'愿这个冬天，您平安喜乐，万事顺遂 🕯️',    r:4, sc:'gen',  cat:['elder'] },
  { t:'天冷记得添衣，圣诞快乐，惦记您的人 🧣',  r:3, sc:'xmas', cat:['elder'] },
  { t:'岁岁常欢愉，年年皆胜意，圣诞安康 🎅',    r:4, sc:'xmas', cat:['elder'] },

  /* —— 同学同事 mate —— */
  { t:'圣诞快乐，明年的 flag 一起实现 🚩',      r:3, sc:'xmas', cat:['mate'] },
  { t:'愿考试全过，工作全顺，圣诞快乐 📚',      r:4, sc:'xmas', cat:['mate'] },
  { t:'忙碌的十二月，也要记得吃颗糖 🍬',        r:3, sc:'gen',  cat:['mate'] },
  { t:'期末加油，逢考必过，稳住我们能赢 📖',    r:4, sc:'cheer', cat:['mate'] },
  { t:'每一笔努力都算数，考场见真章 ✏️',        r:3, sc:'cheer', cat:['mate'] },

  /* —— 新年 sunrise 场景 —— */
  { t:'新年第一天，阳光和好运都归你 🌅',        r:4, sc:'newyear', cat:[] },
  { t:'新的一页翻开，写满喜欢的事 ✨',          r:3, sc:'newyear', cat:[] }
];

const CATS = [
  { key:'all',    label:'全部 🎁' },
  { key:'love',   label:'恋人 💕' },
  { key:'friend', label:'朋友 🤝' },
  { key:'elder',  label:'长辈 🧣' },
  { key:'mate',   label:'同学同事 📚' }
];

/* 场景祝福：按真实日期给专属句 */
function sceneGreeting() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 && day === 24) return { tag:'✨ 今天是平安夜，这句最应景', text:'记得吃苹果，圣诞快乐，祝你来年好运 🍎🎁' };
  if (m === 12 && day === 25) return { tag:'✨ 今天就是圣诞节', text:'圣诞快乐！愿今天全是好消息 🎄' };
  if (m === 12 && day >= 20)  return { tag:'✨ 圣诞倒计时 ' + (25 - day) + ' 天', text:'先把快乐备好，圣诞快乐 🎄✨' };
  /* R16b：元旦等非圣诞分支移除，圣诞季内只出圣诞文案 */
  return null;
}

function themeOf(id) {
  /* R16b：只认当前生效池（XMAS_ONLY 时为圣诞 6 款），
     老分享链接或异常参数里的日常卡 id 自动回落到圣诞首卡，杜绝穿帮 */
  for (let i = 0; i < ACTIVE_TPLS.length; i++) {
    if (ACTIVE_TPLS[i].id === id) return ACTIVE_TPLS[i];
  }
  return ACTIVE_TPLS[0];
}

function filteredGreetings(catFilter) {
  let pool = GREETING_LIBRARY;
  if (XMAS_ONLY) pool = pool.filter(g => g.sc === 'xmas');   // R9：只留圣诞主题
  if (!catFilter || catFilter === 'all') return pool;
  return pool.filter(g => g.cat.length === 0 || g.cat.indexOf(catFilter) >= 0);
}

/* —— 圣诞专场开关：true = 抽卡/图鉴/预览只出圣诞池 6 款 + 圣诞与通用祝福；
   日常池 6 款与专属祝福保留在数据里，圣诞节后改回 false 即全部恢复 —— */
const XMAS_ONLY = true;
const ACTIVE_TPLS = XMAS_ONLY ? TPL_LIBRARY.filter(t => t.pool === 'xmas') : TPL_LIBRARY;

/* —— 分享标题文案池（引流优化 R1：随机标题降低疲劳感，含悬念型/炫耀型/悬念+品质型）—— */
const SHARE_TITLES = [
  '你有一张未拆的圣诞贺卡 📮',
  '有人偷偷给你抽了一张卡 🎁',
  '拆开看看，这是给你的圣诞心意 🎄',
  '一张{star}「{name}」，只抽给你 ✨',
  '我抽到了{star}{name}，顺手也给你抽了一张 🎅'
];

function shareTitle(tpl, r) {
  let stars = '';
  const n = Math.max(3, Math.min(5, r || 3));
  for (let i = 0; i < n; i++) stars += '★';
  const s = SHARE_TITLES[Math.floor(Math.random() * SHARE_TITLES.length)];
  return s.replace('{star}', stars).replace('{name}', tpl && tpl.name ? tpl.name : '圣诞卡');
}

/* —— R9 圣诞祝福随机生成器（与 H5 library.js 同源）——
   结构：[开头] + [主体] + [尾巴]；主体不带「你/您」指代，任意组合都通顺；
   长辈档自动切「您」并换更稳重的尾巴；只产出圣诞语境。 */
const GEN_WISH = {
  head: ['愿你', '希望你', '愿这个冬天你', '圣诞快乐，愿你', '圣诞这一天愿你', '愿这个圣诞你'],
  headElder: ['愿您', '希望您', '愿这个冬天您', '圣诞快乐，愿您', '圣诞这一天愿您', '祝您'],
  body: [
    '被热可可和暖烘烘的房间包围',
    '收到的每份礼物都正好是想要的',
    '身边有人陪着一起看雪',
    '把这一年的疲惫都留在雪地里',
    '笑点变低，好运变多',
    '想吃什么就吃什么，想睡就睡',
    '所有悄悄许下的心愿都实现',
    '在灯火里被人好好惦记',
    '遇到的人都温柔，遇到的事都顺利',
    '每天都有一个小小的惊喜',
    '把想说的话都说得出口',
    '把日子过得亮晶晶'
  ],
  tail: {
    all: ['🎄', '✨', '', '，圣诞快乐 🎄'],
    friend: ['，圣诞快乐 🎄', '，圣诞快乐，一起吃火锅 🍲', '🎄'],
    mate: ['，事事顺利 🎄', '，圣诞快乐 🎄', '🎄'],
    love: ['，很想你 🎄', '，抱一下 ✨', '🎄'],
    elder: ['，祝您身体康健 🎄', '，平安喜乐 🎄', '🎄']
  }
};
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];

/* —— R10 同步自 H5：搞怪祝福池（整句直出，长辈档永不出，发出去不失礼）—— */
const JOKE_WISH = {
  friend: [
    '圣诞快乐，愿你胖得均匀、瘦得隐蔽 🎄',
    '今年不送礼物了，把我打包寄给你，邮费你出 🎁',
    '圣诞老人说：你的愿望太多了，先排个队 🎅',
    '圣诞快乐，红包也行，我不挑 🎄',
    '圣诞到了，雪人化了，礼物快签收 ⛄',
    '圣诞快乐，饭我请，钱你付 🍲',
    '圣诞许愿：让我瘦，让朋友胖 🎄',
    '圣诞快乐，你负责可爱，我负责吃 🎄',
    '今年圣诞不熬夜，熬也熬不过你 🎄',
    '圣诞快乐，你先睡，我再玩会儿 🎄'
  ],
  mate: [
    '圣诞快乐，愿你论文一次过，导师不再改 🎄',
    '期末周快乐，愿你的复习范围就是考题 🎁',
    '圣诞快乐，愿你的 KPI 自己长腿跑完 🎄',
    '老板看不到这条：圣诞快乐，摸鱼成功 🎄',
    '愿你年终奖多发一个零，圣诞快乐 🎁',
    '圣诞快乐，明天早八取消（我在许愿）🎄',
    '圣诞快乐，群发的祝福我也认真回你 🎄',
    '圣诞快乐，愿你的 PPT 一次过审 🎄'
  ],
  love: [
    '圣诞快乐，礼物在路上，我在路上堵着 🎁',
    '今年圣诞愿望：你，再加一份你 🎄',
    '别人许愿要礼物，我许愿要你，便宜 🎁',
    '圣诞快乐，你比礼物好看，就是有点贵 🎄',
    '圣诞快乐，别乱跑，我要抱一下 🎄',
    '我的圣诞礼物是自己，不支持退货 🎁'
  ]
};
JOKE_WISH.all = JOKE_WISH.friend.concat(JOKE_WISH.mate);   /* all 档不掺情话 */

/* —— R10/R11 同步自 H5：圣诞老人点评 / 整活卡 / 手气称号 —— */
const SANTA_SAY = {
  3: [
    '圣诞老人：这张是仓库底的，别嫌弃 🎅',
    '圣诞老人：手气一般，但心意满分 🎅',
    '圣诞老人：稳，但不惊喜 🎅',
    '圣诞老人：就当是开胃菜，再抽一次 🎅'
  ],
  4: [
    '圣诞老人：不错，今天袜子没白挂 🎅',
    '圣诞老人：有点东西，继续 🎅',
    '圣诞老人：驯鹿点头了，说可以 🦌'
  ],
  5: [
    '圣诞老人：这运气，建议去买彩票 🎅',
    '圣诞老人：驯鹿全体起立鼓掌 🦌',
    '圣诞老人：库存告急，好的就剩这张 🎅'
  ]
};
const JOKER_LINES = [
  '🤡 整活卡：此卡一出，收到的人必笑',
  '🤡 整活卡：祝福是假的，快乐是真的',
  '🤡 整活卡：不建议发给长辈，建议发给损友',
  '🤡 整活卡：圣诞老人也不知道该说什么'
];
const LUCK = {
  3: { name: '非酋', emo: '😐', tip: '手气清淡，保底在靠近' },
  4: { name: '小欧', emo: '😌', tip: '稳中有喜，够体面' },
  5: { name: '欧皇', emo: '👑', tip: '今日手气爆表，建议晒' }
};
function santaSay(r, joker) {
  if (joker) return pickOne(JOKER_LINES);
  const arr = SANTA_SAY[r] || SANTA_SAY[3];
  return pickOne(arr);
}

function genWishOnce(cat) {
  const heads = (cat === 'elder') ? GEN_WISH.headElder : GEN_WISH.head;
  const tails = GEN_WISH.tail[cat] || GEN_WISH.tail.all;
  const h = pickOne(heads);
  const b = pickOne(GEN_WISH.body);
  let t = pickOne(tails);
  if (h.indexOf('圣诞') >= 0 && t.indexOf('圣诞') >= 0) t = '🎄';
  if (h.indexOf('祝您') === 0 && t.indexOf('祝您') >= 0) t = '，平安喜乐 🎄';
  const c0 = t ? Array.from(t)[0] : '';
  if (c0 && '， '.indexOf(c0) < 0 && '🎄🎁❄️✨🍲'.indexOf(c0) >= 0) t = ' ' + t;
  let line = h + b + t;
  if (line.indexOf('圣诞') < 0 && !/[🎄🎁❄️✨]/.test(line)) line += ' 🎄';
  return line;
}

/* R15：去重壳——连抽时避免连续两次同一句；30% 概率直出搞怪整句（长辈档除外） */
let _lastWish = '';
function genWish(cat) {
  const jp = JOKE_WISH[cat];
  const useJoke = jp && jp.length && Math.random() < 0.3;   /* 搞怪判定只做一次，重试不放大概率 */
  let line = '';
  for (let guard = 0; guard < 5; guard++) {
    line = useJoke ? pickOne(jp) : genWishOnce(cat);
    if (line !== _lastWish) break;
  }
  _lastWish = line;
  return line;
}

module.exports = { TPL_LIBRARY, ACTIVE_TPLS, XMAS_ONLY, GREETING_LIBRARY, CATS, sceneGreeting, themeOf, filteredGreetings, shareTitle, genWish, JOKE_WISH, LUCK, SANTA_SAY, JOKER_LINES, santaSay };
