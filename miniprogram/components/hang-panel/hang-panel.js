const CFG = require('../../utils/config.js');
const { ITEMS, CATS, QUESTIONS, LINES, hasImg } = require('../../utils/library.js');
const engine = require('../../utils/engine.js');
const profile = require('../../utils/profile.js');

Component({
  properties: {
    visible: { type: Boolean, value: false, observer: 'onVisible' },
    target: { type: String, value: '自己' },
    mode: { type: String, value: 'self' }   // self = 挂自己树 / friend = 挂给朋友
  },

  data: {
    cats: CATS,
    activeCat: 'all',
    items: [],
    question: '',
    suggest: '',
    text: '',
    sign: '',
    isPrivate: false,
    count: 0,
    maxText: CFG.MAX_TEXT,
    maxSign: CFG.MAX_SIGN,
    useImages: CFG.USE_ITEM_IMAGES,
    selectedId: '',
    goldOk: true,
    lastLine: ''
  },

  lifetimes: {
    attached() {
      this.setData({
        goldOk: engine.goldUnlocked(),
        question: QUESTIONS[engine.randPick(QUESTIONS.length)]
      });
      this.buildItems();
    }
  },

  methods: {
    onVisible(v) {
      if (!v) return;
      const st = engine.load();
      const pf = profile.load();
      const q = QUESTIONS[engine.randPick(QUESTIONS.length)];
      this.setData({
        goldOk: engine.goldUnlocked(),
        sign: this.data.sign || st.sign || pf.nick || '',
        question: q,
        suggest: this.suggestFor(q),
        text: '',
        selectedId: ''
      });
      this.buildItems();
    },

    buildItems() {
      const cat = this.data.activeCat;
      const sel = this.data.selectedId;
      const goldOk = this.data.goldOk;
      const list = ITEMS.filter(it => cat === 'all' || it.cat === cat).map(it => ({
        id: it.id,
        name: it.name,
        emoji: it.emoji,
        gold: !!it.gold,
        video: !!it.video,
        img: '/assets/items/' + it.id + '.webp',
        hasImg: CFG.USE_ITEM_IMAGES && hasImg(it.id),
        sel: it.id === sel,
        locked: !!it.gold && !goldOk
      }));
      this.setData({ items: list });
    },

    close() { this.triggerEvent('close'); },

    noop() {},

    switchCat(e) {
      const key = e.currentTarget.dataset.key;
      this.setData({ activeCat: key }, () => this.buildItems());
    },

    pickItem(e) {
      const id = e.currentTarget.dataset.id;
      const it = engine.itemById(id);
      if (!it) return;
      if (it.gold && !this.data.goldOk) {
        this.triggerEvent('needgold', { id: id });
        return;
      }
      const next = this.data.selectedId === id ? '' : id;
      this.setData({ selectedId: next }, () => this.buildItems());
      if (next) wx.vibrateShort && wx.vibrateShort({ type: 'light' });
    },

    newQuestion() {
      let q = this.data.question;
      for (let i = 0; i < 6; i++) {
        const t = QUESTIONS[engine.randPick(QUESTIONS.length)];
        if (t !== q) { q = t; break; }
      }
      this.setData({ question: q, suggest: this.suggestFor(q) });
    },

    /* 每个问题配一条可直接用的建议句（确定性映射，换问题才换句） */
    suggestFor(q) {
      const i = QUESTIONS.indexOf(q);
      if (i < 0) return '';
      return LINES[i % LINES.length];
    },

    /* 一键把建议句填进输入框 */
    useSuggest() {
      const s = this.data.suggest;
      if (!s) return;
      this.setData({ text: s, count: [...s].length });
      wx.vibrateShort && wx.vibrateShort({ type: 'light' });
    },

    randomLine() {
      let line = this.data.text;
      for (let i = 0; i < 6; i++) {
        const t = LINES[engine.randPick(LINES.length)];
        if (t !== this.data.lastLine) { line = t; break; }
      }
      this.setData({ text: line, lastLine: line, count: Array.from(line).length });
    },

    onInput(e) {
      const v = e.detail.value || '';
      this.setData({ text: v, count: Array.from(v).length });
    },

    onSign(e) {
      this.setData({ sign: e.detail.value || '' });
    },

    /* 署名行：点击弹窗录入（对齐参考「默认用昵称 ›」的交互） */
    editSign() {
      const that = this;
      wx.showModal({
        title: '署名',
        editable: true,
        placeholderText: '留空则显示「一位朋友」',
        content: this.data.sign || '',
        success(res) {
          if (!res.confirm) return;
          const v = engine.cleanText(res.content, CFG.MAX_SIGN);
          that.setData({ sign: v });
        }
      });
    },

    togglePrivate() {
      this.setData({ isPrivate: !this.data.isPrivate });
    },

    submit() {
      const id = this.data.selectedId;
      if (!id) { wx.showToast({ title: '先选一个挂饰', icon: 'none' }); return; }
      const text = engine.cleanText(this.data.text, CFG.MAX_TEXT);
      if (!text) { wx.showToast({ title: '写一句再挂上去', icon: 'none' }); return; }
      const sign = engine.cleanText(this.data.sign, CFG.MAX_SIGN) || profile.load().nick || '';
      this.triggerEvent('submit', {
        itemId: id,
        text: text,
        sign: sign,
        isPrivate: this.data.isPrivate,
        mode: this.data.mode
      });
    }
  }
});
