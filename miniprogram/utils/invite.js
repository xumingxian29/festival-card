/* ============================================================
   邀请链接 / 树号解析
   - 支持整条分享链接、只含 s= 的片段、纯快照串
   - 6 位纯数字视为「树号」→ 需要后端（P2），这里只识别不处理
   ============================================================ */

function decode(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

function parse(text) {
  if (!text) return null;
  const t = String(text).trim();
  if (!t) return null;

  /* 1. 链接或查询串：s=S1.xxx&o=名字（允许以 s= 开头，用户常直接粘查询串） */
  const ms = t.match(/(?:^|[?&#])s=([A-Za-z0-9._%-]+)/);
  if (ms) {
    const s = decode(ms[1]);
    if (/^S1\.[0-9a-z.]*$/i.test(s)) {
      const mo = t.match(/[?&#]o=([^&#\s]+)/);
      return { ok: true, s: s, o: mo ? decode(mo[1]) : '' };
    }
  }

  /* 2. 只粘了快照串 */
  if (/^S1\.[0-9a-z.]*$/i.test(t)) return { ok: true, s: t, o: '' };

  /* 3. 6 位树号（P2 能力，当前只识别） */
  if (/^\d{6}$/.test(t)) return { ok: false, code: t, needBackend: true };

  return null;
}

/* 从解析结果拼出跳转 query */
function toQuery(r) {
  if (!r || !r.ok) return '';
  return 's=' + encodeURIComponent(r.s) + '&o=' + encodeURIComponent(r.o || '一位朋友');
}

module.exports = { parse, toQuery };
