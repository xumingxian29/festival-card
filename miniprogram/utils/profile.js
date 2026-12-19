/* ============================================================
   用户资料（昵称 / 头像）
   - 纯本地存储，不上传
   - 头像从临时路径落到 USER_DATA_PATH，避免临时文件过期后裂图
   - clean 版已移除自由输入：昵称固定为 DEFAULT_NICK，不提供修改入口
   ============================================================ */

const CFG = require('./config.js');

const KEY = 'springProfileV1';
const MAX_NICK = 12;
const DEFAULT_NICK = CFG.DEFAULT_NICK || '新春访客';
const AVATAR_FILE = 'avatar.png';

function clean(s, max) {
  let t = String(s == null ? '' : s)
    .replace(/[<>"'`\\]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const arr = Array.from(t);
  if (max && arr.length > max) t = arr.slice(0, max).join('');
  return t;
}

function load() {
  let p = null;
  try { p = wx.getStorageSync(KEY); } catch (e) { p = null; }
  if (!p || typeof p !== 'object') p = {};
  return { nick: DEFAULT_NICK, avatar: typeof p.avatar === 'string' ? p.avatar : '' };
}

function save(p) {
  const data = {
    nick: DEFAULT_NICK,
    avatar: (p && p.avatar) || ''
  };
  try { wx.setStorageSync(KEY, data); } catch (e) {}
  return data;
}

/* 把临时头像落到本地持久目录；失败则退回临时路径（当次可用） */
function setAvatar(tempPath, done) {
  const finish = function (path) {
    const p = load();
    p.avatar = path || '';
    save(p);
    if (typeof done === 'function') done(p);
  };
  if (!tempPath) return finish('');
  let target = '';
  try { target = wx.env.USER_DATA_PATH + '/' + AVATAR_FILE; } catch (e) { target = ''; }
  if (!target) return finish(tempPath);
  try {
    wx.getFileSystemManager().saveFile({
      tempFilePath: tempPath,
      filePath: target,
      success(res) { finish(res.savedFilePath || target); },
      fail() { finish(tempPath); }
    });
  } catch (e) { finish(tempPath); }
}

function clearAvatar() {
  const p = load();
  p.avatar = '';
  return save(p);
}

module.exports = { load, save, setAvatar, clearAvatar, clean, MAX_NICK, DEFAULT_NICK };
