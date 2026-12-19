/* ============================================================
   新春挂福树 · 内容库
   1) ITEMS   挂饰库（数组顺序即压缩编码用的索引，勿随意插入中间）
   2) CATS    分类 tab
   3) SLOTS   树上挂点坐标（百分比）
   4) QUESTIONS 引导问题
   5) LINES   随机祝福句
   ============================================================ */

/* 挂饰：id 与图片文件名严格对应（assets/items/{id}.webp）
   cat: hot 热门 / fun 玩梗 / luck 好运 / classic 经典
   gold: 鎏金挂饰（稀有感，用激励视频解锁）
   video: 有动态效果（参考同类产品的「视频」角标） */
const ITEMS = [
  /* ---------- 热门 ---------- */
  { id: 'hongbao',   name: '红包',     emoji: '🧧', cat: 'hot' },
  { id: 'denglong',  name: '红灯笼',   emoji: '🏮', cat: 'hot' },
  { id: 'bianpao',   name: '鞭炮',     emoji: '🧨', cat: 'hot', video: true },
  { id: 'yanhua',    name: '烟花',     emoji: '🎆', cat: 'hot', video: true },
  { id: 'jiaozi',    name: '饺子',     emoji: '🥟', cat: 'hot' },
  { id: 'nianye',    name: '年夜饭',   emoji: '🍲', cat: 'hot' },
  { id: 'chunwan',   name: '看春晚',   emoji: '📺', cat: 'hot' },
  { id: 'caishen',   name: '财神到',   emoji: '🤑', cat: 'hot', gold: true },
  { id: 'yasui',     name: '压岁钱',   emoji: '💰', cat: 'hot' },
  { id: 'niangao',   name: '年糕',     emoji: '🍡', cat: 'hot' },

  /* ---------- 玩梗 ---------- */
  { id: 'jianfei',   name: '年后减肥', emoji: '🏃', cat: 'fun' },
  { id: 'shenwen',   name: '亲戚审问', emoji: '😅', cat: 'fun' },
  { id: 'cuihun',    name: '被催婚',   emoji: '💍', cat: 'fun' },
  { id: 'nianzhong', name: '年终奖',   emoji: '💸', cat: 'fun' },
  { id: 'shangan',   name: '一定上岸', emoji: '🎯', cat: 'fun' },
  { id: 'majiang',   name: '三缺一',   emoji: '🀄', cat: 'fun' },
  { id: 'dianzan',   name: '点赞之交', emoji: '👍', cat: 'fun' },
  { id: 'kpi',       name: '新年KPI',  emoji: '📈', cat: 'fun' },
  { id: 'tuodan',    name: '脱单符',   emoji: '💘', cat: 'fun' },
  { id: 'jiaban',    name: '拒绝加班', emoji: '🛌', cat: 'fun' },

  /* ---------- 好运 ---------- */
  { id: 'jinli',     name: '锦鲤',     emoji: '🐟', cat: 'luck', video: true },
  { id: 'kaoshi',    name: '逢考必过', emoji: '📚', cat: 'luck' },
  { id: 'shengzhi',  name: '升职加薪', emoji: '🚀', cat: 'luck' },
  { id: 'pingan',    name: '岁岁平安', emoji: '🍎', cat: 'luck' },
  { id: 'jixiang',   name: '大吉大利', emoji: '🍊', cat: 'luck' },
  { id: 'caiyun',    name: '财运亨通', emoji: '💎', cat: 'luck', gold: true },
  { id: 'jiankang',  name: '身体健康', emoji: '💪', cat: 'luck' },
  { id: 'shunli',    name: '万事顺遂', emoji: '🧿', cat: 'luck' },
  { id: 'tuanyuan',  name: '团团圆圆', emoji: '🥮', cat: 'luck' },
  { id: 'yuanqi',    name: '元气满满', emoji: '⚡', cat: 'luck' },

  /* ---------- 经典 ---------- */
  { id: 'chunlian',  name: '写春联',   emoji: '🖌️', cat: 'classic' },
  { id: 'shousui',   name: '守岁',     emoji: '🕛', cat: 'classic' },
  { id: 'bainian',   name: '拜年',     emoji: '🙇', cat: 'classic' },
  { id: 'miaohui',   name: '逛庙会',   emoji: '🎪', cat: 'classic' },
  { id: 'wushi',     name: '舞狮',     emoji: '🦁', cat: 'classic', video: true },
  { id: 'longdeng',  name: '龙灯',     emoji: '🐉', cat: 'classic', gold: true },
  { id: 'tanghulu',  name: '糖葫芦',   emoji: '🍬', cat: 'classic' },
  { id: 'tangyuan',  name: '汤圆',     emoji: '⚪', cat: 'classic' },
  { id: 'tiefu',     name: '贴福字',   emoji: '📜', cat: 'classic' },
  { id: 'zhongguojie', name: '中国结', emoji: '🎀', cat: 'classic' },
  { id: 'fudai',     name: '福袋',     emoji: '👜', cat: 'classic' },
  { id: 'xingxing',  name: '许愿星',   emoji: '⭐', cat: 'classic', video: true },

  /* ---------- 羊年专供（2027 丁未羊年 · 12 张成套贴纸，追加在末尾不影响既有快照索引） ---------- */
  { id: 'yangbainian',    name: '小羊拜年', emoji: '🐑', cat: 'hot', video: true },
  { id: 'xiqiyangyang',   name: '喜气羊羊', emoji: '🐑', cat: 'hot' },
  { id: 'fayangcai',      name: '发羊财',   emoji: '🐑', cat: 'hot', gold: true },
  { id: 'sanyangkaitai',  name: '三羊开泰', emoji: '🐏', cat: 'luck' },
  { id: 'haoyunyangyang', name: '好运羊羊', emoji: '🐏', cat: 'luck', video: true },
  { id: 'yangfanqihang',  name: '羊帆起航', emoji: '⛵', cat: 'luck' },
  { id: 'yangyangdeyi',   name: '羊羊得意', emoji: '🐑', cat: 'fun' },
  { id: 'yangmeituqi',    name: '羊眉吐气', emoji: '🐏', cat: 'fun' },
  { id: 'mieyoufannao',   name: '咩有烦恼', emoji: '🐑', cat: 'fun' },
  { id: 'yangniandaji',   name: '羊年大吉', emoji: '🧧', cat: 'classic' },
  { id: 'lingtouyang',    name: '领头羊',   emoji: '🐏', cat: 'classic' },
  { id: 'yangguangcanlan', name: '羊光灿烂', emoji: '✨', cat: 'classic' },

  /* ---------- 日常热梗 · 长辈祝福（42 张成套 webp，追加在末尾不影响既有快照索引） ---------- */
  { id: 'zaogong',         name: '早安打工人',     emoji: '🌅', cat: 'fun' },
  { id: 'ganfan',          name: '干饭了',       emoji: '🍚', cat: 'fun' },
  { id: 'aoye',            name: '熬夜冠军',      emoji: '🌙', cat: 'fun' },
  { id: 'zhouyi',          name: '周一emo',     emoji: '😩', cat: 'fun' },
  { id: 'mingtian',        name: '明天再减',      emoji: '🏃', cat: 'fun' },
  { id: 'tangping',        name: '躺平了',       emoji: '🛌', cat: 'fun' },
  { id: 'moyu',            name: '摸鱼中',       emoji: '🐟', cat: 'fun' },
  { id: 'shoudao',         name: '收到',        emoji: '✅', cat: 'fun' },
  { id: 'zundu',           name: '尊嘟假嘟',      emoji: '🤔', cat: 'fun' },
  { id: 'taikula',         name: '泰裤辣',       emoji: '😎', cat: 'fun' },
  { id: 'xianyanbao',      name: '显眼包',       emoji: '🙈', cat: 'fun' },
  { id: 'shekong',         name: '社恐本恐',      emoji: '😨', cat: 'fun' },
  { id: 'potian',          name: '泼天富贵',      emoji: '💰', cat: 'fun' },
  { id: 'yaoyao',          name: '遥遥领先',      emoji: '🚀', cat: 'fun' },
  { id: 'hajimi',          name: '哈基米',       emoji: '🐱', cat: 'fun' },
  { id: 'city',            name: '好city啊',    emoji: '🏙️', cat: 'fun' },
  { id: 'banwei',          name: '班味太重',      emoji: '😪', cat: 'fun' },
  { id: 'zhacai',          name: '电子榨菜',      emoji: '📺', cat: 'fun' },
  { id: 'cuipi',           name: '脆皮大学生',     emoji: '🍃', cat: 'fun' },
  { id: 'qingxu',          name: '情绪稳定',      emoji: '😌', cat: 'fun' },
  { id: 'fushou',          name: '福寿安康',      emoji: '🧧', cat: 'luck' },
  { id: 'xiaokou',         name: '笑口常开',      emoji: '😄', cat: 'luck' },
  { id: 'huijia',          name: '常回家看看',     emoji: '🏠', cat: 'luck' },
  { id: 'bama',            name: '爸妈辛苦啦',     emoji: '💗', cat: 'luck' },
  { id: 'furu',            name: '福如东海',      emoji: '🌊', cat: 'luck' },
  { id: 'guangchang',      name: '广场舞后',      emoji: '💃', cat: 'luck' },
  { id: 'chimama',         name: '吃嘛嘛香',      emoji: '🍜', cat: 'luck' },
  { id: 'xiaban',          name: '下班啦',       emoji: '🎉', cat: 'fun' },
  { id: 'fagongzi',        name: '发工资啦',      emoji: '💸', cat: 'fun' },
  { id: 'qibulai',         name: '起不来床',      emoji: '🛏️', cat: 'fun' },
  { id: 'kuaidi',          name: '快递到了',      emoji: '📦', cat: 'fun' },
  { id: 'tingquan',        name: '听劝',        emoji: '👂', cat: 'fun' },
  { id: 'tezhongbing',     name: '特种兵旅游',     emoji: '🎒', cat: 'fun' },
  { id: 'duobaan',         name: '多巴胺',       emoji: '🌈', cat: 'fun' },
  { id: 'zhenxiang',       name: '真香',        emoji: '😋', cat: 'fun' },
  { id: 'songhe',          name: '松鹤延年',      emoji: '🦢', cat: 'luck' },
  { id: 'shishi',          name: '柿柿如意',      emoji: '🍊', cat: 'luck' },
  { id: 'shenzigu',        name: '身子骨硬朗',     emoji: '🦴', cat: 'luck' },
  { id: 'xishang',         name: '喜上眉梢',      emoji: '🌸', cat: 'luck' }
];

const CATS = [
  { key: 'all', name: '全部' },
  { key: 'hot', name: '热门' },
  { key: 'fun', name: '玩梗' },
  { key: 'luck', name: '心动好运' },
  { key: 'classic', name: '经典' }
];

/* 树上挂点：x/y 为树容器内的百分比，从树冠到树干依次排布
   每个点可叠挂多个挂饰（显示数字角标） */
/* 挂点：三角形布局（上窄下宽，贴合树冠轮廓）
   5 行，自上而下 2 / 3 / 4 / 5 / 6 = 20 个挂点；x/y 为相对树图区域的百分比
   数组顺序 = 挂载顺序：从最宽一行（树底）开始，且每行由中间向两侧铺开，
   所以挂 1 个落在下方正中，挂得越多越往上、往两侧长满，像树一点点被点亮 */
const SLOTS = [
  /* 第 5 行（最宽，最先挂）：中 → 外 */ { x: 43, y: 54 }, { x: 57, y: 54 }, { x: 30, y: 54 }, { x: 70, y: 54 }, { x: 18, y: 54 }, { x: 82, y: 54 },
  /* 第 4 行：中 → 外 */               { x: 50, y: 49 }, { x: 37, y: 49 }, { x: 63, y: 49 }, { x: 24, y: 49 }, { x: 76, y: 49 },
  /* 第 3 行：中 → 外 */               { x: 44, y: 43.5 }, { x: 56, y: 43.5 }, { x: 31, y: 43.5 }, { x: 69, y: 43.5 },
  /* 第 2 行：中 → 外 */               { x: 50, y: 38 }, { x: 37, y: 38 }, { x: 63, y: 38 },
  /* 第 1 行（树尖，最后挂） */         { x: 44, y: 32.5 }, { x: 56, y: 32.5 }
];

/* 引导问题：挂在输入框上方，帮用户开口 */
const QUESTIONS = [
  '今年最想感谢 TA 的哪件事？',
  '你希望 TA 明年过成什么样？',
  '今年最难忘的一件事是什么？',
  '想对 TA 说的第一句话是？',
  '你最想偷偷帮 TA 实现的愿望是？',
  '明年最想和 TA 一起做的事？',
  '用三个字形容 TA 的这一年？',
  '如果只能说一句，你想说什么？',
  '今年 TA 最让你意外的一次改变？',
  '给 TA 一句新年专属祝福？',
  '你想和 TA 一起吃什么？',
  '明年想在哪儿见到 TA？'
];

/* 随机一句：点「换一句」时从池里取，避开上一句 */
const LINES = [
  '新年好！愿你今年想做的事都能成 🧧',
  '岁岁平安，事事顺心，年年有余 🏮',
  '愿你新的一年，钱多事少离家近 🎋',
  '祝你所求皆如愿，所行化坦途 🎊',
  '今年也一起吃饭吧，我请你 🥟',
  '愿新的一年，你被爱包围，被好运追着跑 ⭐',
  '身体好，心情好，睡得好，吃得好 💪',
  '愿你抬头是烟花，低头是红包 🎆',
  '新一年，别太累，慢慢来也很好 🍊',
  '祝你逢考必过，升职加薪，脱单成功 🎯',
  '愿你今年的每个愿望都有人替你实现 🎁',
  '年味淡了没关系，我还在 🏮',
  '愿你不再将就，也不再将就别人 💎',
  '新的一年，把喜欢的事做成事业 🚀',
  '祝你一路有光，四季有暖 🌟',
  '愿你不缺钱，不缺觉，不缺被爱 🧧',
  '新年快乐，记得回家吃饭 🍲',
  '愿你所有的遗憾，都是惊喜的铺垫 ✨',
  '祝你事事如意，年年有今日 🎊',
  '新的一年，我们都要好好吃饭好好睡觉 🍡',
  '愿你有钱有闲，有爱有盼 💰',
  '祝你新年新气象，旧人旧事都翻篇 📜',
  '愿你被生活温柔以待，被好运悄悄偏爱 🍀',
  '新年好！我把最好的祝福挂在这棵树上了 🎋'
];

/* 已有图片素材的挂饰（其余继续用 emoji，避免请求不存在的 png 出现破图）
   新增图片时，把文件名（= id）加进来即可 */
const IMG_IDS = [
  'pingan',
  'jixiang',
  'jiankang',
  'yangbainian',
  'xiqiyangyang',
  'fayangcai',
  'sanyangkaitai',
  'haoyunyangyang',
  'yangfanqihang',
  'yangyangdeyi',
  'yangmeituqi',
  'mieyoufannao',
  'yangniandaji',
  'lingtouyang',
  'yangguangcanlan',
  'zaogong',
  'ganfan',
  'aoye',
  'zhouyi',
  'mingtian',
  'tangping',
  'moyu',
  'shoudao',
  'zundu',
  'taikula',
  'xianyanbao',
  'shekong',
  'potian',
  'yaoyao',
  'hajimi',
  'city',
  'banwei',
  'zhacai',
  'cuipi',
  'qingxu',
  'fushou',
  'xiaokou',
  'huijia',
  'bama',
  'furu',
  'guangchang',
  'chimama',
  'xiaban',
  'fagongzi',
  'qibulai',
  'kuaidi',
  'tingquan',
  'tezhongbing',
  'duobaan',
  'zhenxiang',
  'songhe',
  'shishi',
  'shenzigu',
  'xishang'
];
function hasImg(id) { return IMG_IDS.indexOf(id) >= 0; }

module.exports = { ITEMS, CATS, SLOTS, QUESTIONS, LINES, IMG_IDS, hasImg };
