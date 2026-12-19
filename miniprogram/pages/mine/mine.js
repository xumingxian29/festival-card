const CFG = require('../../utils/config.js');
const engine = require('../../utils/engine.js');
const profile = require('../../utils/profile.js');
const track = require('../../utils/track.js');

Page({
  data: {
    nick: '',
    avatar: '',
    hasProfile: false,
    tree: { count: 0, owner: '', cdText: '', open: false, useTree: CFG.USE_TREE_IMAGE, treeImg: CFG.TREE_IMAGE },
    notifyOn: false,
    adNative: CFG.AD.NATIVE,
    tmplReady: !!CFG.TMPL_NOTIFY
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const p = profile.load();
    const st = engine.load();
    const c = engine.countdown();
    this.setData({
      nick: p.nick,
      avatar: p.avatar,
      hasProfile: !!(p.nick || p.avatar),
      tree: {
        count: st.items.length,
        owner: st.owner || p.nick || '',
        cdText: c.text,
        open: c.open,
        useTree: CFG.USE_TREE_IMAGE,
        treeImg: CFG.TREE_IMAGE
      }
    });
  },

  /* 头像：微信头像 or 相册（open-type="chooseAvatar"，基础库版本以官方文档核实） */
  onChooseAvatar(e) {
    const url = e.detail && e.detail.avatarUrl;
    if (!url) return;
    const that = this;
    profile.setAvatar(url, function () {
      that.refresh();
      track.track('avatarSet');
      wx.showToast({ title: '头像已换好', icon: 'none' });
    });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  goDecorate() {
    wx.navigateTo({ url: '/pages/decorate/decorate' });
  },

  /* 留言提醒：没有订阅消息模板/后端时只做本地开关，不能假装能推送 */
  toggleNotify(e) {
    const on = !!e.detail.value;
    if (!on) {
      this.setData({ notifyOn: false });
      return;
    }
    if (!CFG.TMPL_NOTIFY) {
      this.setData({ notifyOn: true });
      wx.showToast({
        title: '已记录偏好；推送需云开发上线后生效',
        icon: 'none',
        duration: 2200
      });
      return;
    }
    const that = this;
    wx.requestSubscribeMessage({
      tmplIds: [CFG.TMPL_NOTIFY],
      success(res) {
        const ok = res[CFG.TMPL_NOTIFY] === 'accept';
        that.setData({ notifyOn: ok });
        wx.showToast({ title: ok ? '提醒已开启' : '未授权，随时可再开', icon: 'none' });
      },
      fail() {
        that.setData({ notifyOn: false });
        wx.showToast({ title: '开启失败，稍后再试', icon: 'none' });
      }
    });
  },

  tapHat() {
    wx.navigateTo({ url: '/pages/hat/hat' });
  },

  tapGroup() {
    wx.showToast({ title: '群树需要云开发，排在 P2', icon: 'none' });
  },

  copyPlan() {
    wx.showToast({ title: '树号系统待后端上线', icon: 'none' });
  }
});
