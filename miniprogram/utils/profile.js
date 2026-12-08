/* ============================================================
   用户资料（昵称 / 头像）
   - 纯本地存储，不上传
   - 头像从临时路径落到 USER_DATA_PATH，避免临时文件过期后裂图
   - 昵称与树主名双向同步（由页面负责调用 engine 同步）
   ============================================================ */

const KEY = 'springProfileV1';
const MAX_NICK = 12;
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
  if (!p || typeof p !== 'object') p = { nick: '', avatar: '' };
  if (typeof p.nick !== 'string') p.nick = '';
  if (typeof p.avatar !== 'string') p.avatar = '';
  return p;
}

function save(p) {
  const data = {
    nick: clean(p && p.nick, MAX_NICK),
    avatar: (p && p.avatar) || ''
  };
  try { wx.setStorageSync(KEY, data); } catch (e) {}
  return data;
}

function setNickname(nick) {
  const p = load();
  p.nick = clean(nick, MAX_NICK);
  return save(p);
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

module.exports = { load, save, setNickname, setAvatar, clearAvatar, clean, MAX_NICK };
