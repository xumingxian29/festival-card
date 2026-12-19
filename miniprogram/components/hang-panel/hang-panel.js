const CFG = require('../../utils/config.js');
const { ITEMS, CATS, hasImg } = require('../../utils/library.js');

Component({
  properties: {
    visible: { type: Boolean, value: false, observer: 'onVisible' }
  },

  data: {
    cats: CATS,
    activeCat: 'all',
    items: [],
    total: ITEMS.length,
    useImages: CFG.USE_ITEM_IMAGES
  },

  lifetimes: {
    attached() {
      this.buildItems();
    }
  },

  methods: {
    onVisible(v) {
      if (!v) return;
      this.buildItems();
    },

    buildItems() {
      const cat = this.data.activeCat;
      const list = ITEMS.filter(it => cat === 'all' || it.cat === cat).map(it => ({
        id: it.id,
        name: it.name,
        emoji: it.emoji,
        gold: !!it.gold,
        video: !!it.video,
        img: '/assets/items/' + it.id + '.webp',
        hasImg: CFG.USE_ITEM_IMAGES && hasImg(it.id)
      }));
      this.setData({ items: list });
    },

    close() { this.triggerEvent('close'); },

    noop() {},

    switchCat(e) {
      const key = e.currentTarget.dataset.key;
      this.setData({ activeCat: key }, () => this.buildItems());
    }
  }
});
