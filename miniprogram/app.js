const ad = require('./utils/ad.js');

App({
  onLaunch() {
    /* 广告实例预热：未配置 adUnitId 时是空操作 */
    ad.warmup();
  },
  globalData: {}
});
