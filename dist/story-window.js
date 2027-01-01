// 斗罗远程正文 story-window.js 4.1.11
function __vnDate(t) {
  if (typeof t !== 'string') return t;
  return t.replace(/(?:ng\u00e0y\s*(\d{1,2})\s*)?(?:th\u00e1ng\s*(\d{1,2})\s*)?n\u0103m\s*(\d{1,9})(\s*tr\u01b0\u1edbc)?(\s*\u0110\u1ea5u\s*La\s*l\u1ecbch)?/giu,
    (m0, d, mo, y, neg, suf) => (suf ? '\u6597\u7f57\u5386' : '') + (neg ? '\u524d' : '') + y + '\u5e74'
      + (mo ? String(mo).padStart(2, '0') + '\u6708' : '') + (d ? String(d).padStart(2, '0') + '\u65e5' : ''))
    .replace(/([\u5e74\u6708\u65e5])\s*\u0111\u1ebfn\s*(?=\u524d?\d)/gu, '$1\u81f3');
}
// 斗罗剧情窗口：由 源码/build.py 生成，勿手改。规则见 源码/开局/窗口.js，接线见 源码/开局/剧情窗口.js。
/* 斗罗变量 · 共用规则（纯函数，不碰 z、不碰宿主）
 * 构建时原样拼进 ZOD 脚本；测试时用 vm 载入。
 * 数值依据：设计决定.md §4、§5、§9；考据 A、B、C。改规则先改设计决定，再改这里。
 */

// ───────── 小工具 ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '零一二三四五六七八九';
// 0–9999 的中文数字（够年限、点数显示用）
function cnSmall(n) { return String(Math.floor(n)); }
function __cnSmallZh(n) {
  n = Math.floor(n);
  if (n === 0) return '零';
  const units = [['千', 1000], ['百', 100], ['十', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += '零'; out += (d === 1 && u === '十' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? '零' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) { return Math.round(n).toLocaleString('vi-VN'); }
function __cnNumberZh(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + ' ức' + (wan % 10000 ? cnSmall(wan % 10000) + ' vạn' : '');
  return cnSmall(wan) + ' vạn' + (rest ? (rest < 1000 ? '零' : '') + cnSmall(rest) : '');
}

// “3.2万”“十万年”“32000”“二十万”“+10”“两万五”“1万5千”“＋２５％” → 数字；认不出返回 null
const CN_VAL = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function parseCnInt(s) {
  let sign = 1;
  if (s.startsWith('-')) { sign = -1; s = s.slice(1); }
  if (!s) return null;
  let total = 0, section = 0, num = 0, seen = false, lastUnit = 0, sawZero = false;
  for (const ch of s) {
    if (ch in CN_VAL) {
      if (CN_VAL[ch] === 0) { sawZero = true; lastUnit = 0; }
      num = CN_VAL[ch];
      seen = true;
    } else if (ch === '十' || ch === '百' || ch === '千') {
      const m = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      section += (num || (ch === '十' ? 1 : 0)) * m;
      num = 0;
      seen = true;
      lastUnit = m;
      sawZero = false;
    } else if (ch === '万' || ch === '亿') {
      const m = ch === '万' ? 1e4 : 1e8;
      total += (section + num) * m;
      section = 0;
      num = 0;
      seen = true;
      lastUnit = m;
      sawZero = false;
    } else return null;
  }
  if (!seen) return null;
  // 中文口语缩位：如“两万五”→25000、“三千二”→3200、“二百五”→250（若中间显式带“零”如“两万零五”则不补权）
  const tail = (!sawZero && num > 0 && lastUnit >= 100) ? num * (lastUnit / 10) : num;
  return sign * (total + section + tail);
}
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  // 全角数字与常用符号先归半角
  const norm = v
    .replace(/[０-９]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[＋]/gu, '+')
    .replace(/[－—–]/gu, '-')
    .replace(/[．]/gu, '.')
    .replace(/(\d),(\d{1,2})(?=\D|$)/gu, '$1.$2')
    .replace(/[\s,，]/gu, '');
  let s = norm
    .replace(/(\d)(vạn|nghìn|ngàn|triệu|ức|trăm)/giu, (a, b, u) => b + { vạn: '万', nghìn: '千', ngàn: '千', triệu: '百万', ức: '亿', trăm: '百' }[u.toLowerCase()])
    .replace(/^((?:大约|约|近|逾|khoảng|chừng|gần|hơn|cấp)*[+~～≈-]?\d{1,3})((?:\.\d{3})+)(?=\D|$)/u, (a, b, c) => b + c.replace(/\./g, ''))
    .replace(/^[+~～≈]+/u, '')
    .replace(/^(?:大约|约|近|逾|khoảng|chừng|gần|hơn|cấp)+/u, '')
    .replace(/[+]+$/u, '')
    .replace(/(?:字斗铠|年|级|点|字|%|％|枚|个|件|颗|株|块|条|张|次|余|多|左右|chữđấukhải|năm|cấp|điểm|chữ|viên|cái|chiếc|món|khối|cây|tấm|lần)+$/u, '')
    .replace(/[+]+$/u, '');
  if (!s) return null;
  let m = s.match(/^([+-]?\d+(?:\.\d+)?)(十万|百万|千万|万|千|百|亿)?$/u);
  if (m) {
    const mult = { 百: 1e2, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1;
    return Number(m[1]) * mult;
  }
  // 数汉混写：“1万5千”→15000、“1万5000”→15000、“1万5”→15000、“1万05”→10005
  m = s.match(/^([+-]?\d+(?:\.\d+)?)万(\d+)(千|百|十)?$/u);
  if (m) {
    const base = Number(m[1]);
    const sign = base < 0 || m[1].startsWith('-') ? -1 : 1;
    const subUnit = { 千: 1e3, 百: 1e2, 十: 10 }[m[3]] || 0;
    const sub = subUnit
      ? Number(m[2]) * subUnit
      : (m[2].length === 1 && !m[2].startsWith('0') ? Number(m[2]) * 1e3 : Number(m[2]));
    return base * 1e4 + sign * sub;
  }
  return parseCnInt(s);
}

// ───────── 斗罗历日期 ─────────
// 日期键 = 年×10000 + 月×100 + 日；“前N年”为负年。只用来比先后。
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const s = __vnDate(text).replace(/\s/g, '').replace(/^斗罗历/u, '');
  const m = s.match(/^(前)?(\d{1,9})年(?:(\d{1,2})月(?:(\d{1,2})日)?)?/u);
  if (!m) return null;
  const y = (m[1] ? -1 : 1) * Number(m[2]), mo = m[3] ? Number(m[3]) : 1, d = m[4] ? Number(m[4]) : 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return 'ngày ' + pad2(d) + ' tháng ' + pad2(m) + ' năm ' + (y < 0 ? -y + ' trước' : String(y));
}
const fmtDate = (k) => fmtKey(k) + ' Đấu La lịch';
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + ' đến ' + fmtKey(b));
// 日期键 ↔ 日序（按公历大小月、闰年算，只用来数天数：气运死劫倒计时、开局后 N 天的期限）
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['Đấu La 1', 'Đấu La 2', 'Thần giới', 'Anh hùng truyện', 'Đấu La 3', 'Đấu La 4']);
const PART_START = Object.freeze({ 'Đấu La 1': 26310101, 'Đấu La 2': 126310101, 'Thần giới': 224450101, 'Anh hùng truyện': 226461001, 'Đấu La 3': 226310101, 'Đấu La 4': 326310101 });
const NEXT_PART = Object.freeze({ 'Đấu La 1': 'Đấu La 2', 'Đấu La 2': 'Thần giới', 'Thần giới': 'Đấu La 3', 'Anh hùng truyện': 'Đấu La 4', 'Đấu La 3': 'Đấu La 4', 'Đấu La 4': null });
// 日历默认部（凡间主线）：斗1 部起点之前也算斗1（前史）；与斗3同期的神界支线《唐门英雄传》由 wantsHeroTrack 粘性识别
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START['Đấu La 4']) return 'Đấu La 4';
  if (key >= PART_START['Đấu La 3']) return 'Đấu La 3';
  if (key >= PART_START['Thần giới']) return 'Thần giới';
  if (key >= PART_START['Đấu La 2']) return 'Đấu La 2';
  return 'Đấu La 1';
}
const partNo = (p) => PARTS.indexOf(p);

/** 一部正篇的最后结束日（幕索引里没有这一部时为 null） */
function partEnd(index, part) {
  const b = ((index && index.部) || []).find((x) => x.名 === part);
  return b && b.正篇.length ? Math.max(...b.正篇.map((a) => a[2])) : null;
}
function explicitHeroTrack(index, hint) {
  if (!hint) return false;
  if (hint === 'Anh hùng truyện') return true;
  if (!isObj(hint)) return false;
  if (hint.Bộ_hiện_tại === 'Anh hùng truyện') return true;
  if (typeof hint.Màn === 'string' && hint.Màn) {
    const hb = ((index && index.部) || []).find((b) => b.名 === 'Anh hùng truyện');
    if (hb) {
      if (hb['tiền sử'] && hint.Màn.startsWith(hb['tiền sử'])) return true;
      if (hb.前史.some((a) => a[0] === hint.Màn) || hb.正篇.some((a) => a[0] === hint.Màn)) return true;
    }
  }
  return false;
}
function wantsHeroTrack(index, hint) {
  if (explicitHeroTrack(index, hint)) return true;
  return isObj(hint) && hint.Bộ_hiện_tại === 'Thần giới' && hint.Tầng_thời_không === 'Thần giới';
}
function inHeroSpan(index, key, explicit) {
  const yxEnd = partEnd(index, 'Anh hùng truyện');
  if (yxEnd == null) return false;
  if (explicit) return key <= yxEnd;
  const sjEnd = partEnd(index, 'Thần giới');
  const lo = sjEnd != null ? sjEnd : PART_START['Thần giới'];
  return key > lo && key <= yxEnd;
}
// 斗3《龙王传说前史篇》第 4–14 幕（16346–22625 年凡间历史）与《神界传说》时间重叠：
// 当玩家开局选斗3 或当前已在斗3 凡间线（未显式切入神界时层）且未越过斗3 正篇终局时，粘性保持归属“斗3”
function explicitDou3Track(index, hint) {
  if (!hint) return false;
  if (hint === 'Đấu La 3') return true;
  if (!isObj(hint)) return false;
  if (hint.Tầng_thời_không === 'Thần giới') return false;
  if (hint.Bộ_hiện_tại === 'Đấu La 3') return true;
  if (typeof hint.Màn === 'string' && hint.Màn) {
    const d3 = ((index && index.部) || []).find((b) => b.名 === 'Đấu La 3');
    if (d3) {
      if (d3['tiền sử'] && hint.Màn.startsWith(d3['tiền sử'])) return true;
      if (d3.前史.some((a) => a[0] === hint.Màn) || d3.正篇.some((a) => a[0] === hint.Màn)) return true;
    }
  }
  return false;
}
function inDou3MortalSpan(index, key) {
  const d3End = partEnd(index, 'Đấu La 3');
  if (d3End == null) return false;
  const d2End = partEnd(index, 'Đấu La 2');
  const lo = d2End != null ? d2End : PART_START['Đấu La 2'];
  return key > lo && key <= d3End;
}
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”；
 *  若明确在《龙王传说》凡间线（含 16346–22625 年与神界传说重叠的凡间前史）且未入神界时层，在斗3 终局前保持为“斗3”。 */
function findActBook(index, actName) {
  if (!index || !actName || actName === 'giữa các màn') return null;
  for (const b of index.部 || []) {
    const preIdx = (b.前史 || []).findIndex((a) => a[0] === actName);
    if (preIdx >= 0) return { book: b, kind: 'pre', idx: preIdx };
    const mainIdx = (b.正篇 || []).findIndex((a) => a[0] === actName);
    if (mainIdx >= 0) return { book: b, kind: 'main', idx: mainIdx };
  }
  return null;
}
function contentPart(index, key, hint) {
  if (isObj(hint) && hint.Khoá_màn) {
    const hit = findActBook(index, hint.Khoá_màn);
    if (hit) return hit.book.名;
    if (hint.Khoá_màn === 'giữa các màn' && hint.Bộ_hiện_tại && PARTS.includes(hint.Bộ_hiện_tại)) return hint.Bộ_hiện_tại;
  }
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return 'Anh hùng truyện';
  if (explicitDou3Track(index, hint) && inDou3MortalSpan(index, key)) return 'Đấu La 3';
  const p = partOf(key);
  if (!p) return null;
  const end = partEnd(index, p);
  const next = NEXT_PART[p];
  return end != null && key > end && next ? next : p;
}

// ───────── 原作指导：按外界日期定位当前幕 ─────────
// 索引格式（build.py 生成）：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
// 事 = [[事件号, 起, 止, 标题]]
const EMPTY_LOC = Object.freeze({ Nguồn: 'không', 篇: null, Màn: null, Màn_kế_tiếp: null, 指导名: null, Sự_kiện: [] });
const actPian = (name) => (name ? String(name).split('·')[0].trim() : null);

function pickPrehistory(book, key) {
  const all = [];
  book.前史.forEach((act, i) => act[3].forEach(([no, a, b, title]) => all.push({ id: `Màn ${i + 1} sự kiện ${no}`, a, b, title })));
  all.sort((x, y) => x.a - y.a || x.b - y.b);
  const ongoing = all.filter((e) => e.a <= key && key <= e.b);
  const past = all.filter((e) => e.b < key).sort((x, y) => x.b - y.b).slice(-2);
  const next = all.filter((e) => e.a > key).slice(0, Math.max(3, 6 - ongoing.length));
  const picked = [...past, ...ongoing.slice(-4), ...next];
  const seen = new Set();
  return picked.filter((e) => !seen.has(e.id) && seen.add(e.id)).sort((x, y) => x.a - y.a).map((e) => [e.id, e.a, e.b, e.title]);
}
function prehistoryLoc(book, key) {
  const first = book.正篇[0];
  return {
    Nguồn: 'tiền sử', 篇: book['tiền sử'], Màn: null, Màn_kế_tiếp: first ? first[0] : null,
    指导名: book['tiền sử'] + '（Lấy theo ngày）', Sự_kiện: pickPrehistory(book, key),
  };
}

/**
 * @param index  幕索引
 * @param key    外界日期键
 * @param prev   { 幕: 上一次的指导名, 事件: {id: {状态}} }，用于同一天开始的几幕依次推进
 * @param hint   可选：当前部名或 { 当前部, 幕, 时层 }，用于识别与斗3同期的《唐门英雄传》支线
 */
function locateAct(index, key, prev, hint, opts) {
  if (!index) return { ...EMPTY_LOC };
  const manualPin = prev && typeof prev.Khoá_màn === 'string' && prev.Khoá_màn.trim() ? prev.Khoá_màn.trim() : null;
  const pinHit = manualPin && manualPin !== 'giữa các màn' ? findActBook(index, manualPin) : null;
  if (!isNum(key) && !pinHit && manualPin !== 'giữa các màn') return { ...EMPTY_LOC };

  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const hintBlocksDou3 = hint === 'Thần giới' || hint === 'Anh hùng truyện' || (isObj(hint) && (hint.Tầng_thời_không === 'Thần giới' || (hint.Bộ_hiện_tại && hint.Bộ_hiện_tại !== 'Đấu La 3')));
  const useDou3 = !useHero && !hintBlocksDou3 && (explicitDou3Track(index, hint) || explicitDou3Track(index, prev)) && (isNum(key) ? inDou3MortalSpan(index, key) : true);
  const autoPart = isNum(key) ? (useHero && inHeroSpan(index, key, explicitHero) ? 'Anh hùng truyện' : useDou3 ? 'Đấu La 3' : partOf(key)) : null;
  const hintPart = typeof hint === 'string' ? hint : (isObj(hint) ? hint.Bộ_hiện_tại : null);
  const part = pinHit ? pinHit.book.名 : (manualPin === 'giữa các màn' && PARTS.includes(hintPart) ? hintPart : (autoPart || (PARTS.includes(hintPart) ? hintPart : null)));
  const books = index.部 || [];
  const book = books.find((b) => b.名 === part);
  const heroBook = books.find((b) => b.名 === 'Anh hùng truyện');
  const nextName = part === 'Thần giới' && useHero && heroBook && heroBook.正篇.length ? 'Anh hùng truyện' : NEXT_PART[part];
  const nextBook = nextName ? books.find((b) => b.名 === nextName) : null;
  if (!book || !book.正篇.length) return { ...EMPTY_LOC };
  const acts = book.正篇;

  // 玩家手动锁幕（ADR 0027）：锚定前史幕、正篇幕或幕间自由过渡，不受外界日期回退/快进影响；该幕事件全部结算完毕时自动顺延下一幕
  if (manualPin === 'giữa các màn') {
    let nextAct = acts[0][0];
    let pian = actPian(nextAct);
    if (isNum(key)) {
      const idx = acts.findIndex((a) => a[1] > key);
      if (idx >= 0) {
        nextAct = acts[idx][0];
        pian = actPian(acts[Math.max(0, idx - 1)][0]);
      } else {
        nextAct = nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null;
        pian = actPian(acts[acts.length - 1][0]);
      }
    }
    return { Nguồn: 'giữa các màn', 篇: pian, Màn: null, Màn_kế_tiếp: nextAct, 指导名: null, Sự_kiện: [], Khoá_màn: 'giữa các màn' };
  }
  if (pinHit && pinHit.book.名 === book.名) {
    const batchLock = !!(opts && opts.lockAct);
    const isSettledAll = (actTuple) => {
      if (batchLock || !prev || prev.Màn !== actTuple[0]) return false;
      const evs = actTuple[3] || [];
      if (!evs.length) return false;
      const st = prev.Sự_kiện || {};
      return evs.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no].Trạng_thái && st['Sự kiện ' + no].Trạng_thái !== 'chưa xảy ra');
    };
    if (pinHit.kind === 'pre') {
      const preList = book.前史 || [];
      let pCur = pinHit.idx;
      if (isSettledAll(preList[pCur])) {
        if (pCur + 1 < preList.length) {
          pCur += 1;
        } else {
          const firstMain = acts[0];
          return {
            Nguồn: 'Màn_hiện_tại', 篇: actPian(firstMain[0]), Màn: firstMain[0],
            Màn_kế_tiếp: acts[1] ? acts[1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
            指导名: firstMain[0], Sự_kiện: firstMain[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
            Khoá_màn: firstMain[0],
          };
        }
      }
      const pAct = preList[pCur];
      const pNext = preList[pCur + 1] ? preList[pCur + 1][0] : acts[0][0];
      return {
        Nguồn: 'tiền sử', 篇: actPian(pAct[0]) || book['tiền sử'], Màn: pAct[0], Màn_kế_tiếp: pNext,
        指导名: pAct[0], Sự_kiện: pAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
        Khoá_màn: pAct[0],
      };
    }
    let mCur = pinHit.idx;
    if (isSettledAll(acts[mCur])) {
      if (mCur + 1 < acts.length) {
        mCur += 1;
      } else {
        return nextBook && nextBook.正篇.length && isNum(key)
          ? prehistoryLoc(nextBook, key)
          : { Nguồn: 'giữa các màn', 篇: actPian(acts[mCur][0]), Màn: null, Màn_kế_tiếp: nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null, 指导名: null, Sự_kiện: [], Khoá_màn: null };
      }
    }
    const mAct = acts[mCur];
    return {
      Nguồn: 'Màn_hiện_tại', 篇: actPian(mAct[0]), Màn: mAct[0],
      Màn_kế_tiếp: acts[mCur + 1] ? acts[mCur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
      指导名: mAct[0], Sự_kiện: mAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
      Khoá_màn: mAct[0],
    };
  }

  if (!isNum(key)) return { ...EMPTY_LOC };
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // 幕的时间跨度彼此重叠（长事件把“本幕时间”拉长）。推进规则：
  // 从上一轮所在的幕出发（没有就从“开始日 ≤ 外界日期的最后一幕”所在的同日组第一幕出发），
  // 这一幕已经整段过去，或它到期的事件都有了结果，才推进到下一幕；最远推进到开始日 ≤ 外界日期的最后一幕。
  // 批处理中（opts.lockAct）：整轮 <JSONPatch> 尚未执行完毕前锁在当前幕，防止第 1 条补丁提前跳幕导致后续同编号事件串台写入下一幕。
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.Màn ? acts.findIndex((a) => a[0] === prev.Màn) : -1;
  const lockAct = !!(opts && opts.lockAct && pi >= 0);
  let cur = lockAct ? pi : (pi >= 0 && pi <= last ? pi : g0);
  if (!lockAct) {
    while (cur < last) {
      const [, , end, evs] = acts[cur];
      if (key > end) { cur += 1; continue; }
      const st = cur === pi ? (prev && prev.Sự_kiện) || {} : {};
      const due = evs.filter((e) => e[1] <= key);
      if (due.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no].Trạng_thái && st['Sự kiện ' + no].Trạng_thái !== 'chưa xảy ra')) cur += 1;
      else break;
    }
  }
  if (!lockAct && cur === last) {
    const lastEnd = Math.max(...acts.map((a) => a[2]));
    if (last === acts.length - 1 && key > lastEnd) {
      // 两部之间：用下一部的前史篇
      return nextBook && nextBook.正篇.length ? prehistoryLoc(nextBook, key) : { ...EMPTY_LOC };
    }
    if (key > acts[last][2] && last + 1 < acts.length && key < acts[last + 1][1]) {
      return { Nguồn: 'giữa các màn', 篇: actPian(acts[last + 1][0]), Màn: null, Màn_kế_tiếp: acts[last + 1][0], 指导名: null, Sự_kiện: [] };
    }
  }
  const act = acts[cur];
  return {
    Nguồn: 'Màn_hiện_tại', 篇: actPian(act[0]), Màn: act[0], Màn_kế_tiếp: acts[cur + 1] ? acts[cur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
    指导名: act[0], Sự_kiện: act[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
  };
}

// 篇级时间表（外界日期未设定时给 AI 定日期用）
function pianTable(index) {
  const rows = [];
  for (const book of (index && index.部) || []) {
    const by = new Map();
    for (const [name, a] of book.正篇) {
      const p = actPian(name);
      if (!by.has(p)) by.set(p, { 篇: p, 起: a, 幕数: 0 });
      by.get(p).幕数 += 1;
    }
    rows.push(...[...by.values()].map((r) => ({ 部: book.名, ...r })));
  }
  return rows;
}

// ───────── 力量辅助（3.0.0 综合战力与对抗骰详见 共用/战力.js，ADR 0016）─────────
const GOD_LEVEL = Object.freeze({ 'thần quan': 99, 'thần cấp ba': 100, 'thần cấp hai': 110, 'thần cấp một': 120, 'Chuẩn Thần Vương': 135, 'Thần Vương': 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力|Thiên Mộng Băng Tằm|hồn thú phi chiến đấu|không giỏi chiến đấu|không có (?:sức chiến đấu|chiến lực|lực công kích)/u;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p.Họ_tên, p.Chủng_tộc, p.Thân_phận, p.Ghi_chú].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function linInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
// 魂兽修为年限 → 魂力池容量参考阶（供 maxSoulPower 派生蓝条上限用）
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái !== 'Huyết_mạch');
  const on = list.find(([, w]) => w.Đang_dùng);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p.Thần_đồ && p.Thần_đồ.Thần_vị);
const isTrueGod = (p) => hasSeat(p) || !!(p && p.Thần_giai && GOD_LEVEL[p.Thần_giai] >= 100);
const PEAK_TIERS = Object.freeze(['chuẩn bán thần', 'bán thần', 'chuẩn thần']);
// 极限阶位的显示：斗3（及神界、英雄）用原名；斗4 准神叫半步神级、另两层不另标；斗1、斗2 不出现这三个词
function peakLabel(tier, part) {
  if (!PEAK_TIERS.includes(tier)) return null;
  if (part === 'Đấu La 1' || part === 'Đấu La 2') return null;
  if (part === 'Đấu La 4') return tier === 'chuẩn thần' ? 'Bán bước thần cấp' : null;
  return tier;
}

// ───────── 称号、下一道坎、精神力境界 ─────────
const TITLES = ['Hồn Sĩ', 'Hồn Sư', 'Đại Hồn Sư', 'Hồn Tôn', 'Hồn Tông', 'Hồn Vương', 'Hồn Đế', 'Hồn Thánh', 'Hồn Đấu La', 'Phong Hào Đấu La'];
function beastTitle(years, fierce) {
  if (!isNum(years)) return 'hồn thú';
  if (years >= 1e6) return 'Hồn thú triệu năm';
  if (fierce) return 'Hung_thú';
  if (years >= 1e5) return 'Hồn thú mười vạn năm';
  if (years >= 1e4) return 'Hồn thú vạn năm';
  if (years >= 1e3) return 'Hồn thú ngàn năm';
  if (years >= 100) return 'Hồn thú trăm năm';
  return 'Hồn thú mười năm';
}
function titleOf(p, part) {
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && seat.Thần_giai) return seat.Thần_giai;
  if (p.Thần_giai && GOD_LEVEL[p.Thần_giai]) return p.Thần_giai;
  const L = p.Cấp_hồn_lực;
  if (!isNum(L)) return p.Xuất_thân === 'hồn thú' || isNum(p.Niên_hạn_tu_vi) ? beastTitle(p.Niên_hạn_tu_vi, p.Hung_thú) : '';
  if (L >= 100 && part === 'Đấu La 4') return L >= 120 ? 'siêu thần' : L >= 110 ? 'chân thần' : 'Thần_cấp';
  if (L >= 99) return part === 'Đấu La 1' ? 'Tuyệt Thế Đấu La' : 'Cực Hạn Đấu La';
  if (L >= 95) return part === 'Đấu La 1' ? 'Đỉnh Phong Đấu La' : 'Siêu Cấp Đấu La';
  // 卡在整十级时，已经拿到下一个魂环就算进了下一档（30 级三环＝魂尊）
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p.Võ_hồn)) {
    if (!w || w.Hình_thái === 'Huyết_mạch') continue;
    n = Math.max(n, (w.Hồn_hoàn || []).filter((r) => r && !r.Thần_cấp).length);
  }
  return n;
}
// 魂核（§27.5）：第一颗斗1、斗2、神界、英雄 90 级，斗3、斗4 70 级；99 级要第二颗。凝成、开裂、受损、封印都算有；只提醒，不拦升级
const CORE_HELD = Object.freeze(['ngưng thành', 'nứt vỡ', 'tổn hại', 'phong ấn']);
const coreGate = (part) => (part === 'Đấu La 3' || part === 'Đấu La 4' ? 70 : 90);
const coresHeld = (p) => (Array.isArray(p && p.Hồn_hạch) ? p.Hồn_hạch.filter((c) => c && CORE_HELD.includes(c.Giai_đoạn)).length : 0);
const coresNeeded = (level, part) => (!isNum(level) ? 0 : level >= 99 ? 2 : level >= coreGate(part) ? 1 : 0);
function nextHurdle(p, part, isHero) {
  const res = ringHurdle(p, part, isHero);
  const L = p.Cấp_hồn_lực;
  if (!res || !isNum(L) || (p.Thần_đồ && p.Thần_đồ.Thần_vị) || (p.Thần_giai && GOD_LEVEL[p.Thần_giai]) || L > 99) return res;
  // NPC 没记过魂核时当资料不全，不提醒（同魂环）
  if (!isHero && !(Array.isArray(p.Hồn_hạch) && p.Hồn_hạch.length)) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => RING_ORD[n] || n;
  // 魂核的话插在“；再往上需……”前面
  const put = (txt) => ({ ...res, Ghi_chú: res.Ghi_chú.includes('; Lên trên nữa') ? res.Ghi_chú.replace('; Lên trên nữa', txt + '; Lên trên nữa') : res.Ghi_chú + txt });
  if (nowNeed > held) {
    const why = held === 0 ? `từ cấp ${coreGate(part)} phải có hồn hạch` : 'cấp 99 cần hồn hạch thứ hai';
    return put(`; thiếu hồn hạch thứ ${held + 1} (${why}, hiện có ${held} viên; không chặn lên cấp)`);
  }
  const T = res.Cấp;
  if (isNum(T) && T <= 99 && coresNeeded(T, part) > held) return put(`, đồng thời ngưng tụ hồn hạch thứ ${held + 1}`);
  return res;
}
function ringHurdle(p, part, isHero) {
  const L = p.Cấp_hồn_lực;
  const peak = part === 'Đấu La 1' ? 'Tuyệt Thế Đấu La' : 'Cực Hạn Đấu La';
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (!isNum(L)) {
    const y = p.Niên_hạn_tu_vi;
    if (!isNum(y)) return null;
    if (y < 1e5) return { Cấp: null, Ghi_chú: `Thiên kiếp mười vạn năm · Còn lại${cnNumber(1e5 - y)} năm` };
    if (y < 1e6) return { Cấp: null, Ghi_chú: p.Hung_thú ? 'Thiên kiếp lần tới · Hướng tới triệu năm' : 'Thiên kiếp mười vạn năm đã tới · Vượt qua liền thành hung thú' };
    return { Cấp: null, Ghi_chú: 'Triệu năm · Cận thần' };
  }
  if (seat && part !== 'Đấu La 4') return { Cấp: null, Ghi_chú: 'Đã thành thần · Thăng cấp thần giai theo cốt truyện' };
  if (part === 'Đấu La 4') {
    if (L >= 120) return { Cấp: 150, Ghi_chú: 'Thần Vương (suy đoán cấp 150 trở lên)' };
    if (L >= 110) return { Cấp: 120, Ghi_chú: 'Cấp 120 · Siêu thần' };
    if (L >= 100) return { Cấp: 110, Ghi_chú: 'Cấp 110 · Chân thần' };
    if (L >= 99) return { Cấp: 100, Ghi_chú: 'Cấp 100 · Thần cấp (giai thứ mười)' };
  } else if (L >= 99) return { Cấp: null, Ghi_chú: `Cấp 99 · ${peak}; muốn lên cao hơn cần kế thừa thần vị` };
  if (L >= 90) return { Cấp: 99, Ghi_chú: part === 'Đấu La 4' ? `Cấp 99 · ${peak}` : `Cấp 99 · ${peak}; muốn lên cao hơn cần thần vị` };
  const rings = ringCount(p);
  // 等级已经越过了魂环数撑得住的瓶颈（不硬压，只提醒）。NPC 一个魂环都没记时当资料不全，不提醒。
  const owed = p.Hồn_lực_tiên_thiên >= 20 && L <= 20 ? 0 : Math.min(9, Math.ceil(L / 10) - 1);
  if (rings < owed && (isHero || rings > 0)) {
    return { Cấp: (rings + 1) * 10, Ghi_chú: `${L} cấp nên có ${owed} hồn hoàn, hiện ghi ${rings} · thiếu hồn hoàn thứ ${RING_ORD[rings + 1] || rings + 1}` };
  }
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = Math.min(T / 10, rings + 1); if (need < T / 10) T = Math.max(need * 10, p.Hồn_lực_tiên_thiên >= 20 ? 20 : 0);
  return { Cấp: T, Ghi_chú: `Bình cảnh cấp ${T} · cần hồn hoàn thứ ${need}` };
}
const SPIRIT_REALMS = ['Linh Nguyên cảnh', 'Linh Thông cảnh', 'Linh Hải cảnh', 'Linh Uyên cảnh', 'Linh Vực cảnh', 'Thần Nguyên cảnh'];
function spiritRealm(points, part) {
  if (!isNum(points)) return null;
  const cut = part === 'Đấu La 4' ? [50, 500, 5000, 20000, 50000] : [100, 500, 5000, 20000, 50000];
  let i = 0;
  while (i < cut.length && points >= cut[i]) i += 1;
  return SPIRIT_REALMS[i];
}

// ───────── 魂环颜色 ─────────
function ringColor(r) {
  if (r.Thần_cấp) return 'Thần kim';
  if (r.Hung_thú) return 'Chanh kim';
  const y = r.Niên_hạn;
  if (!isNum(y)) return 'Đặc thù'; // 血脉魂环等不按年限计的，显示看特殊色
  if (y >= 1e6) return 'Kim';
  if (y >= 1e5) return 'Hồng';
  if (y >= 1e4) return 'Hắc';
  if (y >= 1e3) return 'Tử';
  if (y >= 100) return 'Hoàng';
  return 'Bạch';
}
const goldLines = (r, color) => (color === 'Hồng' && isNum(r.Niên_hạn) ? Math.floor(r.Niên_hạn / 1e5) : 0);

// ───────── 好感 ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, 'không đội trời chung'], [-101, 'thù hận'], [-51, 'địch ý'], [-21, 'cảnh giác'], [20, 'người dưng'],
  [50, 'thân thiện'], [100, 'tin tưởng'], [150, 'thân cận'], [Infinity, 'bạn sinh tử'],
]);
function affectionStage(v) {
  if (!isNum(v)) return 'người dưng';
  if (v <= -151) return 'không đội trời chung';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return 'bạn sinh tử';
}

// ───────── 时层 ─────────
const LAYERS = Object.freeze(['lịch sử thực', 'Thần giới', 'tiểu thế giới', 'ảo cảnh', 'thế giới ảo']);
const DAMAGE_MODE = Object.freeze({ 'lịch sử thực': 'thật', 'Thần giới': 'thật', 'tiểu thế giới': 'thật', 'ảo cảnh': 'chỉ trừ tinh thần', 'thế giới ảo': 'Khí_huyết_hình_chiếu' });

// ───────── 真实魂力容量池（ADR 0007）─────────
const SOUL_POOL_PTS = Object.freeze([
  [0, 20], [10, 100], [20, 240], [30, 500], [40, 1000], [50, 2000], [60, 4000],
  [70, 8000], [80, 15000], [90, 30000], [95, 50000], [99, 80000],
  [100, 150000], [108, 280000], [110, 350000], [120, 800000], [135, 1500000], [150, 2500000], [160, 3500000],
]);
function nicePool(n) {
  const v = Math.max(20, n);
  const step = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : v < 200000 ? 1000 : 5000;
  return Math.round(v / step) * step;
}
function maxSoulPower(p, part) {
  let lv = 0;
  if (p && isNum(p.Cấp_hồn_lực)) lv = p.Cấp_hồn_lực;
  else if (p && isNum(p.Niên_hạn_tu_vi)) lv = isNonCombatBeast(p) && p.Niên_hạn_tu_vi >= 1e5 ? 100 : beastLevel(p.Niên_hạn_tu_vi, p.Hung_thú);
  const seat = p && p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && part !== 'Đấu La 4' && GOD_LEVEL[seat.Thần_giai]) lv = Math.max(lv, GOD_LEVEL[seat.Thần_giai]);
  if (!seat && p && part !== 'Đấu La 4' && GOD_LEVEL[p.Thần_giai]) lv = Math.max(lv, GOD_LEVEL[p.Thần_giai]);
  return nicePool(linInterp(SOUL_POOL_PTS, Math.max(0, lv)));
}

// ───────── 明文三币钱包与币种校验（ADR 0007）─────────
const SOUL_COIN_UNIT = Object.freeze({
  'Kim hồn tệ': 100, 金币: 100, Kim: 100,
  'Ngân hồn tệ': 10, 银币: 10, Ngân: 10,
  'Đồng hồn tệ': 1, 铜币: 1, đồng: 1, 魂币: 1, 铜魂币总计: 1,
});
const PART_CURRENCIES = Object.freeze({
  'Đấu La 3': new Set(['Đồng liên bang', 'Tinh La tệ', 'Đấu Linh tệ']),
  'Đấu La 4': new Set(['Đồng liên bang', 'Đấu La tệ', 'Long Mã tệ']),
  'Thần giới': new Set(),
  'Anh hùng truyện': new Set(),
});
function parseSoulCoinValue(val, defaultCopper = 100) {
  if (isNum(val)) return val * defaultCopper;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^(?:约|khoảng|cấp)/u, '');
  if (!s) return null;
  const segRe = /(-?\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)(?:枚|个)?(金魂币|银魂币|铜魂币|金币|银币|铜币|金|银|铜|[Kk]imhồntệ|[Nn]gânhồntệ|[Đđ]ồnghồntệ|[Kk]im|[Nn]gân|[Đđ]ồng)/gu;
  let sum = 0, matched = '', m;
  while ((m = segRe.exec(s)) !== null) {
    const n = parseAmount(m[1]);
    if (n == null) return null;
    const u = (/^(?:金|[Kk]im)/u.test(m[2]) ? 100 : /^(?:银|[Nn]gân)/u.test(m[2]) ? 10 : 1);
    sum += n * u;
    matched += m[0];
  }
  if (matched && s.replace(segRe, '') === '') return sum;
  const plain = s.replace(/(?:(?:枚|个)?(?:魂币|币)|hồntệ|tệ|xu)$/u, '');
  const n = parseAmount(plain);
  return n == null ? null : n * defaultCopper;
}
function splitCopper(totalCopper) {
  const c = Math.max(0, Math.round(totalCopper || 0));
  return { 'Kim hồn tệ': Math.floor(c / 100), 'Ngân hồn tệ': Math.floor((c % 100) / 10), 'Đồng hồn tệ': c % 10 };
}
function parseModernCoinValue(val) {
  if (isNum(val)) return val;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^(?:约|khoảng|cấp)/u, '').replace(/(?:联邦币|星罗币|斗灵币|斗罗币|龙马币|币|元|[Đđ]ồngliênbang|[Tt]inh[Ll]atệ|[Đđ]ấu[Ll]inhtệ|[Đđ]ấu[Ll]atệ|[Ll]ong[Mm]ãtệ|tệ|đồng)$/u, '');
  return parseAmount(s);
}
function normalizeWallet(raw, part) {
  if (!isObj(raw)) return {};
  const keys = Object.keys(raw);
  if (!keys.length) return {};
  const hasSoulCoin = keys.some((k) => Object.prototype.hasOwnProperty.call(SOUL_COIN_UNIT, k));
  if (part === 'Đấu La 1' || part === 'Đấu La 2' || (!part && hasSoulCoin)) {
    let copper = 0, seen = false;
    for (const [k, v] of Object.entries(raw)) {
      const unit = SOUL_COIN_UNIT[String(k).trim()];
      if (!unit) continue;
      const c = parseSoulCoinValue(v, unit);
      if (c != null) { copper += c; seen = true; }
    }
    return seen ? splitCopper(copper) : { 'Kim hồn tệ': 0, 'Ngân hồn tệ': 0, 'Đồng hồn tệ': 0 };
  }
  if (part && Object.prototype.hasOwnProperty.call(PART_CURRENCIES, part)) {
    const allow = PART_CURRENCIES[part];
    if (!allow.size) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k).trim();
      if (!allow.has(key)) continue;
      const n = parseModernCoinValue(v);
      if (n != null) out[key] = Math.max(0, Math.round(n));
    }
    return out;
  }
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = parseModernCoinValue(v);
    if (n != null) out[String(k).trim()] = Math.max(0, Math.round(n));
  }
  return out;
}
/** 从玩家开场想法/背景文字中识别显式初始钱数（如“一开始只有1000铜魂币”“身无分文”“500联邦币”）；未提及时返回 null */
function parseWalletHint(text, part) {
  const s = String(text || '');
  if (!s.trim()) return null;
  if (/身无分文|分文皆无|一文不名|分文未带|兜比脸干净|[Kk]hông (?:có )?(?:một )?(?:xu|đồng)(?: dính túi| nào)?|[Tt]rắng tay|[Rr]ỗng túi|[Kk]hông một xu/u.test(s)) {
    if (part === 'Đấu La 1' || part === 'Đấu La 2') return { 'Kim hồn tệ': 0, 'Ngân hồn tệ': 0, 'Đồng hồn tệ': 0 };
    if (part === 'Đấu La 3' || part === 'Đấu La 4') return { 'Đồng liên bang': 0 };
    return {};
  }
  if (part === 'Đấu La 1' || part === 'Đấu La 2') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(?:枚|个)?\s*(金魂币|银魂币|铜魂币|金币|银币|铜币|[Kk]im hồn tệ|[Nn]gân hồn tệ|[Đđ]ồng hồn tệ)/gu;
    let copper = 0, hit = false, m;
    while ((m = re.exec(s)) !== null) {
      const n = parseAmount(m[1]);
      if (n == null) continue;
      const u = (/^(?:金|[Kk]im)/u.test(m[2]) ? 100 : /^(?:银|[Nn]gân)/u.test(m[2]) ? 10 : 1);
      copper += n * u;
      hit = true;
    }
    return hit ? splitCopper(copper) : null;
  }
  if (part === 'Đấu La 3' || part === 'Đấu La 4') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(联邦币|星罗币|斗灵币|斗罗币|龙马币|Đồng liên bang|Tinh La tệ|Đấu Linh tệ|Đấu La tệ|Long Mã tệ)/gu;
    const out = {};
    let hit = false, m;
    const allow = PART_CURRENCIES[part];
    while ((m = re.exec(s)) !== null) {
      if (!allow.has(m[2])) continue;
      const n = parseAmount(m[1]);
      if (n == null) continue;
      out[m[2]] = (out[m[2]] || 0) + Math.max(0, Math.round(n));
      hit = true;
    }
    return hit ? out : null;
  }
  return null;
}

/* 斗罗变量 · 3.1.0 全维度综合战力与真战斗 2d10 对抗骰引擎（纯函数，不碰 DOM / z / 宿主）
 * 依赖（同一作用域）：共用/规则.js；宗门血脉加载后可读 bloodTier / bloodLine / BLOOD_TIERS。
 * 设计依据：ADR 0016、ADR 0018（全维度乘算战力、五槽同源统合血脉、凡神平滑收敛与纯交战 2d10 对抗骰参考）。
 */

// ───────── 1. 基准修为战力标尺与双向折算 ─────────
// 裸装 + 同级标准最佳配环下的修为基准锚点（对数线性插值，严格单调递增）
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// 99 级极限斗罗三阶基准（准半神 9,000万 / 半神 1.5亿 / 准神 2.6亿；神元境再拔高 18%）
const PEAK_BASE_POWER = Object.freeze({ 'chuẩn bán thần': 90000000, 'bán thần': 150000000, 'chuẩn thần': 260000000 });

// 神位神阶基准（斗1–斗3 及神界/英雄；斗4 100+ 级与神阶取高）
const GOD_BASE_POWER = Object.freeze({
  'thần quan': 90000000,
  'thần cấp ba': 800000000,
  'thần cấp hai': 3000000000,
  'thần cấp một': 12000000000,
  'Chuẩn Thần Vương': 50000000000,
  'Thần Vương': 200000000000,
});

// 魂兽与凶兽修为年限基准（已内含该年限魂兽常规体魄与本族基础血脉；帝天 80 万年常态约 3.8 亿）
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

// 对数空间的线性插值（y 取对数，保证指数曲线平滑）
function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

// x 与 y 均取对数插值（用于魂兽年限）
function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** 任意修为参考等级（0–160）对应的标准基准战力 */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** 由战力数值反推连续参考阶数（0–160，保留 1 位小数；供折算境界、宗门实力与旧成就条件无损映射） */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      // 99 级（9000万）与 100 级神级（8亿）之间是准神/高阶凶兽战力带（映射为 99.0–99.9，满 8 亿才算破百入神级）
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** 战力大数字可读化：850 / 3,200 / 12.5万 / 1,850万 / 3.80亿 / 2,000亿 */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('vi-VN');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('vi-VN') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + ' vạn';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('vi-VN') : wy.toFixed(1).replace(/\.0$/, '')) + ' vạn ức';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('vi-VN') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + ' ức';
}

/** 战力数值 → 直观折算境界评语（只读辅助显示，不参与判定） */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return 'Phàm tục chưa nhập lưu';
  const p1 = part === 'Đấu La 1';
  if (power >= 150000000000) return 'Chiến lực cảnh giới Thần Vương';
  if (power >= 40000000000) return part === 'Đấu La 4' ? 'Xấp xỉ chuẩn Thần Vương (cấp 135+)' : 'Chiến lực bán bộ Thần Vương';
  if (power >= 9500000000) return part === 'Đấu La 4' ? 'Xấp xỉ siêu thần cấp (cấp 120+)' : 'Xấp xỉ thần kỳ cấp một';
  if (power >= 2400000000) return part === 'Đấu La 4' ? 'Xấp xỉ chân thần cấp (cấp 110+)' : 'Xấp xỉ thần kỳ cấp hai';
  if (power >= 720000000) return part === 'Đấu La 4' ? 'Xấp xỉ thần cấp (cấp 100+)' : 'Xấp xỉ thần kỳ cấp ba';
  if (power >= 450000000) return 'Cực cảnh bán bộ chân thần';
  if (power >= 230000000) return part === 'Đấu La 4' ? 'Xấp xỉ bán bộ thần cấp' : 'Xấp xỉ chuẩn thần cấp 99';
  if (power >= 135000000) return p1 ? 'Xấp xỉ Tuyệt Thế Đấu La cấp 99 cao đoạn' : 'Xấp xỉ bán thần cấp 99';
  if (power >= 80000000) return p1 ? 'Xấp xỉ Tuyệt Thế Đấu La cấp 99' : 'Xấp xỉ Cực Hạn Đấu La cấp 99';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `Xấp xỉ ${p1 ? 'Đỉnh Phong Đấu La' : 'Siêu Cấp Đấu La'} cấp ${lv}`;
  if (lv >= 91) return `Xấp xỉ Phong Hào Đấu La cấp ${lv}`;
  if (lv === 90) return 'Xấp xỉ chuẩn Phong Hào cấp 90';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['Hồn Sĩ', 'Hồn Sư', 'Đại Hồn Sư', 'Hồn Tôn', 'Hồn Tông', 'Hồn Vương', 'Hồn Đế', 'Hồn Thánh', 'Hồn Đấu La'];
  return `Xấp xỉ ${titles[idx]} cấp ${lv}`;
}

/** 魂兽修为年限 → 基准战力 */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. 三大乘区全维度战力拆解与凡神平滑收敛 ─────────
// 温和递减压缩：防止极端叠加失控，同时保留高配神脉断层优势
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// 凡神平滑收敛：凡间中低阶（≤75级）神脉与越限魂环全额释放跨大阶潜力；高阶凡俗至百级神阶后基准已内含神躯与神环质变，超额配置增幅平滑收窄防破神王线
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  phế: -0.30, 'bình thường': 0, 'ưu tú': 0.12, 'đỉnh cấp': 0.30, Thần_cấp: 0.80, 'siêu thần cấp': 1.65,
});
// 双生/三生次强非血脉武魂品质阶梯（ADR 0020）：消除“顶级+超神”与“废+超神”同分断层
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  phế: 0, 'bình thường': 0, 'ưu tú': 0.04, 'đỉnh cấp': 0.08, Thần_cấp: 0.15, 'siêu thần cấp': 0.22,
});
// 极致属性本源乘区（ADR 0020）：非战斗生活类折半、多极致强递减封顶、按最高武魂品质本源重叠折算
const NON_COMBAT_ULT_ATTR_RE = /^(?:食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/u;
const ULT_QUALITY_FACTOR = Object.freeze({
  phế: 1.0, 'bình thường': 1.0, 'ưu tú': 1.0, 'đỉnh cấp': 1.0, Thần_cấp: 0.60, 'siêu thần cấp': 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^极致(?:之)?/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p.Võ_hồn)) {
    for (const a of (w && w.Thuộc_tính) || []) {
      if (!a || !a.Cực_trí || !a.Tên) continue;
      const name = normalizeAttrName(a.Tên);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  'phàm huyết': 0.06, 'linh huyết': 0.14, 'chân linh': 0.35, 'đế hoàng': 1.05, 'chí tôn': 3.10, 'thái sơ': 5.20,
});
// 血脉气血魂环阶梯威能（如金龙王十八封每两封一环：前4环各+12%，5-7环各+20%，8-9环各+28%）
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
// 魂兽本体基准已含自身年限对应的常规血脉，仅超出年限预期的上位血脉计额外本源增幅
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /战力|交战|对敌|杀伐|破防|攻伐|强攻|暴击|锋芒|霸体|不败|越阶|越级|死战|血战|神威|剑意|枪意|拳意|锤意|无敌|护体|减伤|压制对手|chiến lực|giao chiến|đối địch|sát phạt|phá phòng|công phạt|cường công|bạo kích|phong mang|bá thể|bất bại|vượt giai|vượt cấp|tử chiến|huyết chiến|thần uy|kiếm ý|thương ý|quyền ý|chùy ý|chuỳ ý|vô địch|hộ thể|giảm thương|áp chế đối thủ/u;
const LUCK_COMBAT_TIER = Object.freeze({ Bạch: 0.03, Hoàng: 0.06, Tử: 0.10, Hồng: 0.16, Kim: 0.25, Thải: 0.38, Ách: -0.08, Tuyệt: -0.12 });

// 标准最佳配环各环参考年限（两黄两紫五黑）
const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ thân: 1.5, 'ngoại phụ': 1.35, 'ngoại phụ hai': 1.35, đầu: 1.3, 'tay phải': 1.1, 'tay trái': 1.0, 'chân trái': 0.9, 'chân phải': 0.9 });
const CORE_FORM_GAIN = Object.freeze({ Hồn_hạch: 0.12, 'tinh thần hồn hạch': 0.14, 'đồng vị cộng hưởng': 0.18, 'âm dương hỗ bổ': 0.24, 'long hạch': 0.26, 'tam hồn hạch': 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ 'sơ thành': 0.04, 'tiểu thành': 0.08, 'đại thành': 0.14, 'viên mãn': 0.22 });

// 斗铠 1–6 字穿戴乘数（在宿主修为阶数上平滑衰减：低阶跨大阶，高阶稳步增幅且不虚胖）
const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ Bạch: 300, Hoàng: 3500, Tử: 25000, Hắc: 250000, Hồng: 2500000 });
const ARTIFACT_SUPER_RE = /龙神枪|龙神战甲|升龙柱|海神三叉戟|三叉戟|修罗剑|修罗魔剑|修罗血剑|黄金龙枪|白银龙枪|银龙枪|天圣裂渊戟|龙神核心|龙神之心|永恒之眼|三界审判之剑|混沌之剑|恨地无环|审判天平|超神器|Long Thần Thương|Long Thần Chiến Giáp|Thăng Long Trụ|Tam Xoa Kích|Tu La (?:Ma |Huyết )?Kiếm|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương|Thiên Thánh Liệt Uyên Kích|Long Thần Hạch Tâm|hạch tâm Long Thần|Long Thần Chi Tâm|Vĩnh Hằng Chi Nhãn|Tam Giới Thẩm Phán Chi Kiếm|Hỗn Độn Chi Kiếm|Hận Địa Vô Hoàn|Thẩm Phán Thiên Bình|[Ss]iêu thần khí/u;
const ARTIFACT_HALF_RE = /半神器|伪神器|神器雏形|残片|仿品|[Bb]án thần khí|[Nn]gụy thần khí|phôi thai thần khí|mảnh vụn|tàn phiến|phỏng phẩm|hàng nhái|bản phỏng chế/u;
const ARTIFACT_GAIN = Object.freeze({ 'bán thần khí': 0.25, Thần_khí: 0.75, 'Siêu thần khí': 1.85 });

const FUSION_SUPER_RE = /龙神变|九彩神龙|双神龙变|神王融合|Long Thần Biến|Cửu Thải Thần Long|Thần Long chín màu|Song Thần Long Biến|[Dd]ung hợp Thần Vương|Thần Vương dung hợp/u;
const FUSION_GOD_RE = /双神共存|复活之光|璀璨中的凋零|黄金之路|极冻中的炽烈|天帝之锤|紫金蝶龙变|冰霜中的独舞|女神蝶|Song Thần Cộng Tồn|Phục Hoạt Chi Quang|Điêu (?:Linh|Tàn) Trong Rực Rỡ|Thôi Xán Trung Đích Điêu Linh|Hoàng Kim Chi Lộ|Cực Đống Trung Đích Sí Liệt|Thiên Đế Chi Chu[ỳy]|Tử Kim Điệp Long Biến|Băng Sương Trung Đích Độc Vũ|Nữ Thần Điệp/u;
const FUSION_TOP_RE = /幽冥白虎|妖魅|冰雪飘零|黄金圣龙|天罗地网|U Minh Bạch Hổ|Yêu Mị|Băng Tuyết Phiêu Linh|Hoàng Kim Thánh Long|Thiên La Địa Võng/u;
const FUSION_TIER_MUL = Object.freeze({ 'bình thường': 1.8, 'đỉnh cấp': 2.8, Thần_cấp: 4.5, 'siêu thần cấp': 8.0 });

// 一次性杀器：定装魂导炮弹（1–12级）单发威能峰值 & 绝世唐门暗器表
const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { 名: 'Quan Âm Hữu Lệ', Khớp: /观音有泪|Quan Âm Hữu Lệ/u, Đỉnh_điểm: 450000000, Pháp_tắc_phá_phòng: true, Cạn_hồn_lực: true, Cần_tứ_tuyệt: true, Ghi_chú: 'Bỏ qua phòng ngự xuyên thấu một điểm, đánh trúng có thể vượt giai trọng thương chân thần (chịu ràng buộc bởi tính bất tử của thần khu không thể hạ gục tức khắc chân thần đầy máu), dùng xong hồn lực về không' },
  { 名: 'Phật Nộ Đường Liên', Khớp: /佛怒唐莲|Phật Nộ Đường Liên/u, Đỉnh_điểm: 35000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Cơ quan tuyệt đỉnh Đường Môn oanh tạc diện rộng, đủ để trọng thương hoặc oanh sát Phong Hào Đấu La tầm thường' },
  { 名: 'Bồ Đề Huyết', Khớp: /菩提血|Bồ Đề Huyết/u, Đỉnh_điểm: 22000000, Pháp_tắc_phá_phòng: true, Cạn_hồn_lực: false, Cần_tứ_tuyệt: true, Ghi_chú: 'Ngưng huyết hoá tinh phá phòng tập kích bất ngờ' },
  { 名: 'Diêm Vương Thiếp', Khớp: /阎王帖|Diêm Vương Thiếp/u, Đỉnh_điểm: 12000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Châm bám xương kịch độc Cực trí, người không có thần quang hộ thể hoặc thanh tẩy Cực trí trúng đòn ắt trọng thương' },
  { 名: 'Bạo Vũ Lê Hoa Châm', Khớp: /暴雨梨花针|Bạo Vũ Lê Hoa Châm/u, Đỉnh_điểm: 9000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Hai mươi bảy phát liên châu bắn dồn phá cương khí hộ thể' },
  { 名: 'Khổng Tước Linh', Khớp: /孔雀翎|Khổng Tước Linh/u, Đỉnh_điểm: 1800000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Ba trăm sáu mươi lăm ám khí hình nan quạt bao phủ cường giả trung hạ giai' },
  { 名: 'Tử Mẫu Truy Hồn Đoạt Mệnh Đảm', Khớp: /追魂夺命胆|Truy Hồn Đoạt Mệnh Đảm/u, Đỉnh_điểm: 450000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Tập kích bất ngờ song cầu sương độc' },
  { 名: 'Gia Cát Thần Nỏ', Khớp: /诸葛神弩|Gia Cát Thần Nỏ/u, Đỉnh_điểm: 35000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Nỏ mạnh cơ quan đồng loạt bắn uy hiếp dưới Hồn Tông' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === 'bán thần khí' || rawTier === 'Thần_khí' || rawTier === 'Siêu thần khí') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return 'Siêu thần khí';
  if (ARTIFACT_HALF_RE.test(text)) return 'bán thần khí';
  return 'Thần_khí';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === 'bình thường' || rawTier === 'đỉnh cấp' || rawTier === 'Thần_cấp' || rawTier === 'siêu thần cấp') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return 'siêu thần cấp';
  if (FUSION_GOD_RE.test(text)) return 'Thần_cấp';
  if (FUSION_TOP_RE.test(text)) return 'đỉnh cấp';
  return 'bình thường';
}

/** 生命大层次编号：斗4 以前 0=凡俗, 1=持神位真神, 2=神王；斗4 0=非神, 1=神级, 2=真神, 3=超神, 4=神王 */
function lifeTierOf(p, part) {
  const seat = p && p.Thần_đồ && p.Thần_đồ.Thần_vị;
  const rank = (seat && seat.Thần_giai) || (p && p.Thần_giai) || '';
  const L = p && isNum(p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : 0;
  if (part === 'Đấu La 4') {
    if (rank === 'Thần Vương' || L >= 150) return 4;
    if (rank === 'Chuẩn Thần Vương' || rank === 'thần cấp một' || L >= 120) return 3;
    if (rank === 'thần cấp hai' || L >= 110) return 2;
    if (rank === 'thần cấp ba' || L >= 100) return 1;
    return 0;
  }
  if (rank === 'Thần Vương') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** 计算人物修为基准战力（尚未乘三大配置乘区） */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p.Cấp_hồn_lực) && isNum(p.Niên_hạn_tu_vi);
  if (isNum(p.Cấp_hồn_lực)) {
    base = basePowerAtLv(p.Cấp_hồn_lực);
    if (p.Cấp_hồn_lực === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p.Bậc_cực_hạn]) base = Math.max(base, PEAK_BASE_POWER[p.Bậc_cực_hạn]);
      const sp = p.Tinh_thần_lực || {};
      if (!sp.Thần_thức && spiritRealm(sp.Điểm_số, part) === 'Thần Nguyên cảnh') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p.Niên_hạn_tu_vi, p.Hung_thú);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && GOD_BASE_POWER[seat.Thần_giai]) base = Math.max(base, GOD_BASE_POWER[seat.Thần_giai]);
  if (!seat && p.Thần_giai && GOD_BASE_POWER[p.Thần_giai]) base = Math.max(base, GOD_BASE_POWER[p.Thần_giai]);
  // 斗4 无神位野神同阶底蕴弱于持神位正神约 25%
  if (part === 'Đấu La 4' && p.Thần_đồ && p.Thần_đồ.Dã_thần && !seat && isNum(p.Cấp_hồn_lực) && p.Cấp_hồn_lực >= 100) {
    base = Math.round(base * 0.75);
  }
  return Math.max(8, Math.round(base));
}

/** 计算乘区一：天赋本源区（武魂子乘区 × 血脉气运子乘区；支持血脉形态超神武魂、幼年期渐进释放、五槽跨系血脉与凡神收敛） */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p.Cấp_hồn_lực) && isNum(p && p.Niên_hạn_tu_vi);
  const souls = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái !== 'Huyết_mạch');
  const bloodRings = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái === 'Huyết_mạch');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    // 遍历全部武魂（含非血脉多武魂与血脉形态武魂），恒取最高品质（ADR 0020）
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw.Phẩm_chất;
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`Võ hồn ${bestQuality} ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1].Phẩm_chất] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1].Phẩm_chất] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1].Phẩm_chất : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`Nội tình võ hồn ${souls.length >= 3 ? 'tam sinh' : 'song sinh'} +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`Võ hồn khí huyết song tu +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join('、') + (ult.names.length > 3 ? ` (tổng ${ult.names.length} mục)` : '');
      details.push(`Thuộc tính Cực trí (${label}） +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p.Hồn_lực_tiên_thiên) && p.Hồn_lực_tiên_thiên >= 10) {
    const inn = p.Hồn_lực_tiên_thiên >= 20 ? 0.12 : 0.05;
    soulSum += inn;
  }

  // 五槽血脉（主血脉全额，其余跨系次脉按 48% 叠加；同源龙神统合已在 finishBloods 去重；觉醒层渐进释放防幼年爆表）
  let sealRings = 0;
  const bList = entriesOf(p && p.Huyết_mạch).map(([bn, b]) => {
    const pur = clampN(isNum(b && b.Nồng_độ) ? b.Nồng_độ : 60, 0, 100);
    const tier = (b && b.Phẩm_giai) || (typeof bloodTier === 'function' && b ? bloodTier(b.Nguồn_vị, pur) : 'phàm huyết');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b.Giới_hạn_thức_tỉnh) && b.Giới_hạn_thức_tỉnh > 0 ? b.Giới_hạn_thức_tỉnh : 9);
    const wake = clampN(isNum(b && b.Tầng_thức_tỉnh) ? b.Tầng_thức_tỉnh : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p.Niên_hạn_tu_vi, p.Hung_thú));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn} (${bList[0].tier}${subCnt > 0 ? ` + ${subCnt} mạch phụ` : ''}) +${Math.round(bg * 100)}%`);
    }
  }

  // 金龙王/血脉气血魂环威能（显式气血魂环数与十八封破封环数取高，不重算也不漏算）
  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw.Hồn_hoàn) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`Khí huyết hồn hoàn ×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  // 战斗相关气运词条（仅主角有，受控上限）
  if (p && p.Khí_vận && isObj(p.Khí_vận.Từ_điều)) {
    let lg = 0;
    for (const [, e] of entriesOf(p.Khí_vận.Từ_điều)) {
      if (!e || e.Trạng_thái !== 'hiệu lực') continue;
      if (e.Phẩm_giai === 'Ách' || e.Phẩm_giai === 'Tuyệt') {
        if (/虚弱|重伤|反噬|体弱|折损|hư nhược|suy yếu|trọng thương|phản phệ|thể nhược|tổn hao/u.test(e.Cái_giá || e.Hiệu_quả || '')) lg += LUCK_COMBAT_TIER[e.Phẩm_giai] || -0.08;
      } else if (e.Phân_loại === 'thể chất' || e.Phân_loại === 'Huyết_mạch' || LUCK_COMBAT_RE.test(e.Hiệu_quả || '')) {
        lg += LUCK_COMBAT_TIER[e.Phẩm_giai] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`Khí vận mệnh cách ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r.Thần_cấp) { rg += 0.24; return; }
    const y = isNum(r.Niên_hạn) ? r.Niên_hạn : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r.Hung_thú || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) {
        rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      } else {
        rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
      }
    }
  });
  return rg;
}

/** 计算乘区二：修为构筑区（主武魂与双生副武魂魂环年限偏离［未填环NPC按标准配环兜底］、六部位+外附魂骨、魂核形态、有意识魂灵、精神力越阶、功法与自创魂技） */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.Cấp_hồn_lực) && isNum(p && p.Niên_hạn_tu_vi);
  const souls = entriesOf(p && p.Võ_hồn).filter(([, sw]) => sw && sw.Hình_thái !== 'Huyết_mạch');

  // 2.1 魂环配置偏离（常态战力脱离“使用中”切换：取有环武魂中配置分最高者全额 + 其余副武魂正向魂环按 50% 协同；ADR 0020）
  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw.Hồn_hoàn) && sw.Hồn_hoàn.length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw.Hồn_hoàn), q: SOUL_QUALITY_GAIN[sw.Phẩm_chất] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw.Hồn_hoàn.length - a.sw.Hồn_hoàn.length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`Cấu hình hồn hoàn${subRg >= 0.05 ? '（Bao gồm hồn hoàn phó võ hồn）' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  // 2.2 魂骨总成（躯干 > 外附/外附二 > 头 > 右臂 > 左臂 > 双腿 + 常规六件套共鸣，双外附不顶替常规六肢躯干缺口）
  const bones = entriesOf(p && p.Hồn_cốt);
  if (bones.length) {
    let bg = 0;
    const mainSlotSet = new Set();
    for (const [slot, b] of bones) {
      if (!b) continue;
      const isExt = slot === 'ngoại phụ' || slot === 'ngoại phụ hai';
      const wt = BONE_SLOT_WEIGHT[slot] || (isExt ? 1.35 : 1.0);
      if (!isExt && BONE_SLOT_WEIGHT[slot]) mainSlotSet.add(slot);
      const y = isNum(b.Niên_hạn) ? b.Niên_hạn : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    const mainSlots = mainSlotSet.size;
    if (mainSlots >= 6) bg += 0.30; // 全身常规六魂骨共鸣
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`Hồn cốt ×${bones.length}${mainSlots >= 6 ? '(Cộng hưởng trọn bộ)' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  // 2.3 魂核形态（开裂/受损/封印反扣；高阶凶兽基准已含 1 颗本命兽核）
  const cores = Array.isArray(p && p.Hồn_hạch) ? p.Hồn_hạch : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      if (c.Giai_đoạn === 'ngưng thành') cg += CORE_FORM_GAIN[c.Hình_thái] || 0.12;
      else if (c.Giai_đoạn === 'sơ hình') cg += 0.04;
      else if (c.Giai_đoạn === 'nứt vỡ') cg -= 0.16;
      else if (c.Giai_đoạn === 'tổn hại') cg -= 0.10;
      else if (c.Giai_đoạn === 'phong ấn') cg -= 0.06;
    }
    if (isBeastOnly && p.Niên_hạn_tu_vi >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`Hồn hạch ×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  // 2.4 有意识高阶魂灵助战
  let spg = 0;
  for (const [, sw] of entriesOf(p && p.Võ_hồn)) {
    for (const [, sp] of entriesOf(sw && sw.Hồn_linh)) {
      if (!sp || sp.Trạng_thái !== 'vận hành' || sp.Có_ý_thức === false) continue;
      const y = isNum(sp.Niên_hạn) ? sp.Niên_hạn : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp.Hung_thú || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`Hồn linh phối hợp +${Math.round(spg * 100)}%`);
  }

  // 2.5 精神力境界越阶与提前修出神识
  const sp = (p && p.Tinh_thần_lực) || {};
  const L = isNum(p && p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p.Niên_hạn_tu_vi, p.Hung_thú))) : 0;
  if (sp.Thần_thức && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('Thân phàm tu ra thần thức +45%');
  } else if (isNum(sp.Điểm_số) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp.Điểm_số, part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`Tinh thần vượt cấp (${SPIRIT_REALMS[curRealm]}) +${Math.round(sg * 100)}%`);
    }
  }

  // 2.6 功法与自创魂技（取最高前 3 招熟练度 + 运转功法）
  let artG = 0;
  for (const [, a] of entriesOf(p && p.Công_pháp)) {
    if (!a || (a.Nhãn_công_pháp && a.Nhãn_công_pháp.Đang_vận_hành === false)) continue;
    const txt = `${a.Độ_thuần_thục || ''} ${a.Số_tầng || ''}`;
    if (/圆满|浩瀚|大成|入微|第九|第八|第七|极境|viên mãn|hạo hãn|đại thành|nhập vi|thứ chín|thứ tám|thứ bảy|cực cảnh/u.test(txt)) artG += 0.08;
    else if (/精通|小成|第六|第五|第四|芥子|tinh thông|tiểu thành|thứ sáu|thứ năm|thứ tư|giới tử/u.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p.Hồn_kỹ_tự_sáng).map(([, m]) => {
    const prof = String((m && m.Độ_thuần_thục) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`Công pháp và tuyệt học tự tạo +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** 穿戴斗铠独立乘数（含字数衰减、核心部件与契合度） */
function calcArmorMul(armor, refLv) {
  if (!armor || armor.Trạng_thái !== 'đang mặc') return 1;
  const w = clampN(Math.round(Number(armor.Số_chữ) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /核心|[Hh]ạch tâm|[Cc]ốt lõi/u.test(armor.Hình_thái || '') ? 0.6 : 1;
  const fitK = isNum(armor.Độ_khế_hợp) ? clampN(0.5 + 0.5 * (clampN(armor.Độ_khế_hợp, 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

/** 整理枚举化与自动生效状态（封死 AI 手写 +999 超模加成） */
const MANUAL_BUFF_MAP = Object.freeze({
  'tăng phúc nhỏ': 0.15, 'tăng phúc phụ trợ': 0.30, 'bí pháp bộc phát': 0.35, 'nổ hoàn tử chiến': 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  'bị khống chế nhẹ': 0.15, 'trọng thương bị khống chế': 0.35, 'pháp tắc phong cấm': 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e.Tự_động) return 0;
  const label = `${name || ''} ${e.Mức || ''} ${e.Nguồn || ''}`;
  if (e.Loại === 'Hạn_chế') {
    if (e.Mức && MANUAL_DEBUFF_MAP[e.Mức]) return -MANUAL_DEBUFF_MAP[e.Mức];
    if (/封禁|封印|禁锢|phong cấm|phong ấn|cấm cố|giam cầm/u.test(label)) return -0.55;
    if (/重伤|重创|反噬|trọng thương|trọng sáng|phản phệ/u.test(label)) return -0.35;
    const raw = Math.abs(Number(e.Trị_số) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (e.Loại === 'gia thành') {
    if (/炸环|nổ hoàn|tạc hoàn/u.test(label)) return 0.75;
    if (e.Mức && MANUAL_BUFF_MAP[e.Mức]) return Math.min(0.35, MANUAL_BUFF_MAP[e.Mức]);
    const raw = Number(e.Trị_số) || 0;
    // 旧式写 +5/+10 转为温和比例，严禁超过 +35%
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** 计算单人完整战力面板（常态战力、实战战力、折算境界、乘区拆解与超神器凡人负荷；双人融合技在 finishRoot 二次合算） */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  // 乘区三：临场武装与状态折损
  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p.Trang_bị) || {};

  // 武魂真身展开
  for (const [wn, w] of entriesOf(p && p.Võ_hồn)) {
    if (w && w.Võ_hồn_chân_thân === 'đang triển khai') {
      const avatarG = w.Phẩm_chất === 'siêu thần cấp' ? 0.48 : w.Phẩm_chất === 'Thần_cấp' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`${wn}: chân thân triển khai +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  // 领域展开
  for (const [dn, d] of entriesOf(p && p.Lĩnh_vực)) {
    if (!d || d.Trạng_thái !== 'đang triển khai') continue;
    const pct = clampN(Number(d.Phần_trăm_gia_thành) || 0, 0, 200);
    const dg = (d.Tầng_thứ === 'Thần_cấp' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn}: triển khai +${Math.round(dg * 100)}%`);
  }

  // 斗铠与机甲（支持双甲流协同）
  if (g.Đấu_khải && g.Đấu_khải.Trạng_thái === 'đang mặc') {
    armorMul = calcArmorMul(g.Đấu_khải, refLv);
    if (armorMul > 1.01) details.push(`Mặc đấu khải ${cnSmall(g.Đấu_khải.Số_chữ)} chữ ×${armorMul.toFixed(2)}`);
  }
  if (g.Cơ_giáp && /驾驶|出战|启动|启用|作战|[Ll]ái|[Xx]uất chiến|[Kk]hởi động|[Kk]ích hoạt|[Tt]ác chiến/u.test(g.Cơ_giáp.Trạng_thái || '')) {
    mechFloor = MECH_POWER_FLOOR[g.Cơ_giáp.Màu] || 0;
  }

  // 神器与超神器（主武器全额 + 其余已装备神器/超神器最多 2 件各按 32% 计协同威能；龙神枪统合黄金/白银双枪不重算）
  const rawArts = entriesOf(p && p.Thần_đồ && p.Thần_đồ.Thần_khí).filter(([, art]) => art && art.Đang_trang_bị !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /龙神枪|Long Thần Thương/u.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /黄金龙枪|白银龙枪|银龙枪|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương/u.test(an) && !/龙神枪|Long Thần Thương/u.test(an)) continue;
    const tier = inferArtifactTier(an, art.Phẩm_cấp, art.Ghi_chú);
    const aff = clampN(isNum(art.Độ_thân_hoà) ? art.Độ_thân_hoà : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /龙神枪|三界审判之剑|Long Thần Thương|Tam Giới Thẩm Phán Chi Kiếm/u.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === 'Siêu thần khí' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? ` (hiệp đồng ${extraArts.map((x) => x.an).join(', ')})` : '';
    details.push(`Cầm ${bestArt.tier}「${bestArt.an}」${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === 'Siêu thần khí' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = { Thần_khí: bestArt.an, Độ_thân_hoà: bestArt.aff, Khí_huyết_trừ_mỗi_vòng: hpCost, Ghi_chú: `Phàm thân độ thân hoà thấp (${bestArt.aff}%) Gượng ép giục siêu thần khí, mỗi hiệp phản phệ khí huyết khoảng ${hpCost}%` };
    }
  }

  // 手写临场生效状态（严格受控）
  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p.Hiệu_ứng_đang_có)) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18; // 双甲流协同
    else combat = Math.max(combat, mechFloor);
  }

  // 伤势、气血、魂力枯竭与受限折损
  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p.Tài_nguyên) || {};
  const hp = isNum(res.Khí_huyết_hình_chiếu) ? res.Khí_huyết_hình_chiếu : isNum(res.Khí_huyết) ? res.Khí_huyết : 100;
  const wounds = Array.isArray(p && p.Thương_thế) ? p.Thương_thế.join(' ') : '';
  if (hp <= 0 || /濒死|hấp hối|cận tử|sắp chết/u.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /重伤|经脉寸断|本源重创|trọng thương|kinh mạch đứt|bản nguyên trọng thương|bản nguyên bị trọng thương/u.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res.Hồn_lực) && res.Hồn_lực <= 0) {
    penaltyMul *= 0.24; // 魂力枯竭无法动用魂技与领域
    details.push('Cạn hồn lực ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    Thường_thái: normal,
    Thực_chiến: combat,
    Văn_bản_thường_thái: fmtPower(normal),
    Văn_bản_thực_chiến: fmtPower(combat),
    Bậc_quy_đổi: realmLvOfPower(combat),
    Cảnh_giới_quy_đổi: realmTextOfPower(combat, part),
    Vùng_hệ_số: {
      Cơ_chuẩn: base,
      Bản_nguyên: mOrigin,
      Cấu_trúc: mBuild,
      Trạng_thái: Math.round((combat / Math.max(1, normal)) * 100) / 100,
      Chi_tiết: details.slice(0, 8),
    },
    Phụ_tải_siêu_thần_khí: superBacklash,
  };
}

/** 武魂融合技施展合算：双人（或自体双神王血脉）合并实战战力 × 融合倍率（如九彩神龙变直入百亿级） */
function applyActiveFusions(root, part) {
  if (!root || !root.Nhân_vật_chính) return;
  const allPeople = { [root.Nhân_vật_chính.Họ_tên || 'Nhân_vật_chính']: root.Nhân_vật_chính, ...(root.Nhân_vật || {}) };
  // 先快照参与各方融合前的原始实战战力，避免双方同标「施展中」时后者叠加前者已放大战力导致二次放大
  const preCombat = new Map();
  for (const p of Object.values(allPeople)) {
    if (p && p.Chiến_lực && isNum(p.Chiến_lực.Thực_chiến)) preCombat.set(p, p.Chiến_lực.Thực_chiến);
  }
  const applyOne = (who) => {
    if (!who || !who.Chiến_lực) return;
    const selfPre = preCombat.has(who) ? preCombat.get(who) : who.Chiến_lực.Thực_chiến;
    for (const [fn, fu] of entriesOf(who.Kỹ_năng_dung_hợp)) {
      if (!fu || fu.Trạng_thái !== 'đang thi triển') continue;
      const tier = inferFusionTier(fn, fu.Phẩm_cấp, fu.Hiệu_quả);
      const fit = clampN(isNum(fu.Độ_khế_hợp) ? fu.Độ_khế_hợp : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu.Cộng_sự) ? fu.Cộng_sự : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && preCombat.has(partner)) partnerSum += preCombat.get(partner);
      }
      const fused = partnerSum > 0
        ? Math.round((selfPre + partnerSum) * mul)
        : Math.round(selfPre * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > selfPre) {
        who.Chiến_lực.Thực_chiến = fused;
        who.Chiến_lực.Văn_bản_thực_chiến = fmtPower(fused);
        who.Chiến_lực.Bậc_quy_đổi = realmLvOfPower(fused);
        who.Chiến_lực.Cảnh_giới_quy_đổi = realmTextOfPower(fused, part);
        who.Chiến_lực.Vùng_hệ_số.Trạng_thái = Math.round((fused / Math.max(1, who.Chiến_lực.Thường_thái)) * 100) / 100;
        who.Chiến_lực.Vùng_hệ_số.Chi_tiết = [`${partnerSum > 0 ? 'Kỹ năng dung hợp võ hồn' : 'Tự thể võ hồn dung hợp'}「${fn}」（${tier}·×${shownMul.toFixed(1)}）`, ...who.Chiến_lực.Vùng_hệ_số.Chi_tiết].slice(0, 8);
      }
      break;
    }
  };
  applyOne(root.Nhân_vật_chính);
  for (const [, npc] of entriesOf(root.Nhân_vật)) applyOne(npc);
}

// ───────── 3. 战力比值对比与 2d10 对抗骰检定引擎 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let Cục_thế;
  if (ratio >= 30) Cục_thế = 'nghiền ép tuyệt đối';
  else if (ratio >= 10) Cục_thế = 'nghiền ép';
  else if (ratio >= 3.2) Cục_thế = 'áp chế vững';
  else if (ratio >= 1.5) Cục_thế = 'chiếm ưu';
  else if (ratio > 0.66) Cục_thế = 'ngang tài ngang sức';
  else if (ratio > 0.31) Cục_thế = 'hơi lép vế';
  else if (ratio > 0.10) Cục_thế = 'bị địch áp chế';
  else if (ratio > 0.033) Cục_thế = 'bị địch nghiền ép';
  else Cục_thế = 'tuyệt cảnh thiên tiệm';

  const Bên_mạnh = ratio > 1.25 ? 'Nhân_vật_chính' : ratio < 0.8 ? 'đối phương' : 'tương đương';
  const Chế_độ_thoát_thân = deltaP <= -12;
  const invText = ratio >= 1 ? `Thực chiến nhân vật chính khoảng bằng đối phương ${fmtRatio}` : `Thực chiến đối phương khoảng bằng nhân vật chính ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} 倍`;
  return {
    Bội_suất: Math.round(ratio * 100) / 100,
    Văn_bản_bội_suất: fmtRatio,
    Cục_thế,
    Bên_mạnh,
    Hiệu_chỉnh_xúc_xắc: deltaP,
    Chế_độ_thoát_thân,
    Ghi_chú: `${invText}(Hiệu chỉnh chiến lực xúc xắc đối kháng ${deltaP >= 0 ? '+' + deltaP : deltaP}）`,
  };
}

// 属性克制与极致属性压制（纯代码核查，不靠 AI 自报）
const COUNTER_PAIRS = Object.freeze([
  [/光明|神圣|太阳|圣光|(?<!\p{L})(?:quang minh|thần thánh|thái dương|thánh quang|ánh sáng)(?!\p{L})/u, /黑暗|邪恶|死灵|怨灵|深渊|鬼|(?<!\p{L})(?:hắc ám|tà ác|tử linh|oán linh|thâm uyên|quỷ)(?!\p{L})/u],
  [/冰|寒|雪|(?<!\p{L})(?:băng|hàn|tuyết)(?!\p{L})/u, /火|炎|炽|(?<!\p{L})(?:hỏa|hoả|viêm|sí|lửa)(?!\p{L})/u],
  [/至阳|纯阳|烈阳|(?<!\p{L})(?:chí dương|thuần dương|liệt dương)(?!\p{L})/u, /至阴|极阴|幽冥|(?<!\p{L})(?:chí âm|cực âm|u minh)(?!\p{L})/u],
  [/生命|创生|(?<!\p{L})(?:sinh mệnh|sáng sinh)(?!\p{L})/u, /死亡|寂灭|毁灭|(?<!\p{L})(?:tử vong|tịch diệt|hủy diệt|huỷ diệt)(?!\p{L})/u],
  [/雷|雷霆|天雷|(?<!\p{L})(?:lôi|lôi đình|thiên lôi|sấm sét)(?!\p{L})/u, /邪|阴魂|死灵|(?<!\p{L})(?:tà|âm hồn|tử linh)(?!\p{L})/u],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p.Võ_hồn)) {
    for (const a of (w && w.Thuộc_tính) || []) {
      if (!a || !a.Tên) continue;
      const name = normalizeAttrName(a.Tên);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a.Cực_trí && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  // 极致属性对同属性非极致压制 (+2 / -2)
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`Cực trí chi${u}Áp chế cùng thuộc tính +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`Bị Cực trí chi của địch${u}Áp chế -2`); break; }
  }
  // 属性相克（极致克普通得 +2，普通互克不白赚除非单向高纯度）
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('Khắc chế Thuộc tính Cực trí +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('Bị Thuộc tính Cực trí của địch khắc chế -2'); break; }
  }
  // 基础极致压制（ADR 0020）：未命中同名/克制对时，战斗/元素/法则类极致面对无任何极致对手获 +1 / -1
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`Cực trí chi${haCombat[0]}Áp chế đối thủ thông thường +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`Bị Cực trí chi của địch${faCombat[0]}Áp chế -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

/** 检查主角是否满足唐门四绝（观音有泪满威能前置） */
function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero.Công_pháp) || {}).join(' ');
  let hit = 0;
  for (const re of [/玄天功|Huyền Thiên Công/u, /紫极魔瞳|Tử Cực Ma Đồng/u, /鬼影迷踪|Quỷ Ảnh Mê Tung/u, /玄玉手|控鹤擒龙|Huyền Ngọc Thủ|Khống Hạc Cầm Long/u]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

/** 识别主角本轮是否可用并动用了定装炮弹或绝世暗器（必须核验库存真实存在！） */
function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat.Nhân_vật_chính) || {};
  const shells = (h.Trang_bị && h.Trang_bị.Đạn_pháo_định_trang) || {};
  const bag = (stat && stat.Hành_trang) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  // 1. 先核对定装魂导炮弹库存
  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh.Số_lượng > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh.Cấp) || 1), 1, 12);
      return {
        Phân_loại: 'Đạn_pháo_định_trang', Tên: sn, Cấp: lv, Đỉnh_điểm: SHELL_PEAK_POWER[lv] || 1000,
        Pháp_tắc_phá_phòng: lv >= 12, Cạn_hồn_lực: false, Đường_dẫn_kho: 'Đạn_pháo_định_trang', Ghi_chú: `${lv}Cấp đạn pháo hồn đạo định trang đỉnh điểm một phát ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  // 2. 再核对行囊里的唐门绝世暗器/一次性重宝
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw.Khớp.test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it.Số_lượng > 0 && hw.Khớp.test(bn));
    if (!bagHit) continue;
    let peak = hw.Đỉnh_điểm;
    let canPierce = hw.Pháp_tắc_phá_phòng;
    if (hw.Cần_tứ_tuyệt && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      Phân_loại: 'Ám khí tuyệt thế', Tên: bagHit[0], Đỉnh_điểm: peak, Pháp_tắc_phá_phòng: canPierce, Cạn_hồn_lực: hw.Cạn_hồn_lực,
      Đường_dẫn_kho: 'Hành_trang', Ghi_chú: hw.Ghi_chú + (hw.Cần_tứ_tuyệt && !canPierce ? '(Chưa tu thành Đường Môn tứ tuyệt, chưa thể kích hoạt cực cảnh bỏ qua phòng ngự)' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ 'sân nhà đại ưu': 2, 'có chút địa lợi': 1, 'trung lập': 0, 'địa hình bất lợi': -1, 'tuyệt địa bị khống chế': -2 });
const INIT_MOD = Object.freeze({ 'đánh lén đắc thủ': 2, 'chiếm tiên cơ': 1, 'giao phong bình thường': 0, 'bị tập kích vội vàng': -2, 'trúng phục bị khống chế': -3 });
const FOE_STATE_MOD = Object.freeze({ 'vận hành': 0, 'khinh địch sơ ý': 2, 'phân tâm bị khống chế': 2, 'tử chiến cuồng bạo': -1 });
const TACTIC_META = Object.freeze({
  'giao phong thông thường': { mod: 0, atkScale: 1, defScale: 1, label: 'giao phong thông thường' },
  'toàn lực cường công': { mod: 1, atkScale: 1.25, defScale: 1.25, label: 'Toàn lực cường công (thương tổn đôi bên khuếch đại, tiêu hao hồn lực nhân đôi)' },
  'du đấu súc thế': { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: 'Du đấu súc thế (thương tổn hiệp này giảm nửa, súc thế hiệp sau +2)' },
  'tử thủ ngạnh kháng': { mod: 1, atkScale: 0.2, defScale: 0.45, label: 'Tử thủ ngạnh kháng (từ bỏ cường công, hạ thấp đáng kể thương tổn bản thân)' },
  'át chủ bài sát khí': { mod: 1, atkScale: 1.35, defScale: 1.1, label: 'Át chủ bài sát khí (dốc sức tung một kích)' },
  'cưỡng hành phá vây': { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: 'Cưỡng hành phá vây (chuyên gieo kiểm tra rời khỏi chiến trường)' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** 真随机生成《本轮对抗骰检定》（仅在交战中或主动下达战术时提供 2d10 交锋档位与伤损参考，无防口胡硬回滚） */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';
  const H = (stat && stat.Nhân_vật_chính) || {};
  const B = (stat && stat.Chiến_đấu) || {};
  const heroP = (H.Chiến_lực && H.Chiến_lực.Thực_chiến) || calcPersonPower(H, part).Thực_chiến;

  // 确定主目标对手（仅从 战斗.对手 或明确指定的 战斗.战术.目标 取，绝不扫聊天关键词猜敌）
  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B.Đối_thủ);
  if (oppEntries.length) {
    const picked = (B.Chiến_thuật && B.Chiến_thuật.Mục_tiêu && B.Đối_thủ[B.Chiến_thuật.Mục_tiêu]) ? [B.Chiến_thuật.Mục_tiêu, B.Đối_thủ[B.Chiến_thuật.Mục_tiêu]]
      : oppEntries.slice().sort((a, b) => ((b[1].Chiến_lực && b[1].Chiến_lực.Thực_chiến) || 0) - ((a[1].Chiến_lực && a[1].Chiến_lực.Thực_chiến) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj.Hồ_sơ && stat.Nhân_vật ? stat.Nhân_vật[oppObj.Hồ_sơ] : null;
  } else if (B.Chiến_thuật && B.Chiến_thuật.Mục_tiêu && stat && stat.Nhân_vật && stat.Nhân_vật[B.Chiến_thuật.Mục_tiêu]) {
    oppName = B.Chiến_thuật.Mục_tiêu;
    linkedNpc = stat.Nhân_vật[oppName];
  } else if (opts.ambushNpc && stat && stat.Nhân_vật && stat.Nhân_vật[opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat.Nhân_vật[oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj.Chiến_lực && oppObj.Chiến_lực.Thực_chiến)
    || (linkedNpc && linkedNpc.Chiến_lực && linkedNpc.Chiến_lực.Thực_chiến)
    || calcPersonPower(foeProfile, part).Thực_chiến;
  const manualKiller = !!(B.Chiến_thuật && B.Chiến_thuật.Mệnh_lệnh === 'át chủ bài sát khí');

  // 碾压低两阶以上的对手（>= 50 倍且非神级对手）：免掷骰直接给出摧枯拉朽参考
  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      Chế_độ: 'Nghiền ép dọn sân',
      Hiệp: (Number(B.Hiệp) || 0) + 1,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: heroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: comparePower(heroP, foeP).Văn_bản_bội_suất,
      Chiến_thuật: 'Nghiền ép ra tay',
      Xúc_xắc_phe_ta: null,
      Xúc_xắc_phe_địch: null,
      Chi_tiết_hiệu_chỉnh: [`Chiến lực thực chiến nghiền ép vượt 50 lần (${fmtPower(heroP)} vs ${fmtPower(foeP)}), Miễn kiểm định một hiệp chế địch`],
      Điểm_thắng_ròng: 20,
      Mức: 'thế như chẻ tre',
      Phe_địch_trừ_máu: [50, 100],
      Phe_ta_trừ_máu: [0, 0],
      Sát_khí_sử_dụng: null,
      Sát_khí_chủ_động: false,
    };
  }

  const tacKey = (B.Chiến_thuật && TACTIC_META[B.Chiến_thuật.Mệnh_lệnh]) ? B.Chiến_thuật.Mệnh_lệnh : (opts.forceEscape ? 'cưỡng hành phá vây' : 'giao phong thông thường');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B.Chiến_thuật && B.Chiến_thuật.Sát_khí, userText);
  const effHeroP = weapon ? Math.max(heroP, weapon.Đỉnh_điểm) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  // 1. 战力对数修正 ΔP
  mods.push(`Tỷ lệ chiến lực ${cmp.Văn_bản_bội_suất}（ΔP ${cmp.Hiệu_chỉnh_xúc_xắc >= 0 ? '+' + cmp.Hiệu_chỉnh_xúc_xắc : cmp.Hiệu_chỉnh_xúc_xắc}）`);
  if (weapon) mods.push(`Dùng ${weapon.Phân_loại} 「${weapon.Tên}」 (đỉnh điểm ${fmtPower(weapon.Đỉnh_điểm)})`);

  // 2. 脚本确定性态势：血脉压制/威压、属性/极致克制、参战人数围攻、做减求空空度、游斗蓄势、战术修正
  const press = oppObj && oppObj.Áp_chế_huyết_mạch;
  if (press && press.方向) {
    const pm = press.威压 ? 1 : Math.min(3, Math.max(1, press.阶差 || 1));
    if (press.方向 === 'Ta áp người') { myMod += pm; mods.push(`血脉${press.威压 ? '威压' : 'áp chế'} +${pm}`); }
    else { myMod -= pm; mods.push(`Bị huyết mạch của địch${press.威压 ? '威压' : 'áp chế'} -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B.Phe_ta) ? B.Phe_ta.filter((n) => n && n !== H.Họ_tên).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`Phe ta ${allyCnt} đánh ${foeCnt}, hợp kích +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`${allyCnt} chọi ${foeCnt}, bị vây -${m}`); }

  if (stat && stat.Hạt_nhân_tự_sự && stat.Hạt_nhân_tự_sự.Hạt_nhân === 'Tố Giảm Cầu Không' && isNum(stat.Hạt_nhân_tự_sự.Độ_không) && stat.Hạt_nhân_tự_sự.Độ_không >= 25) {
    const km = Math.min(3, Math.floor(stat.Hạt_nhân_tự_sự.Độ_không / 30));
    if (km > 0) { myMod += km; mods.push(`Tố Giảm Cầu Không · Trừng minh sơ hở +${km}`); }
  }
  if (isNum(B.Súc_thế) && B.Súc_thế > 0) {
    const poise = clampN(B.Súc_thế, 0, 4);
    myMod += poise;
    mods.push(`Hiệp trước du đấu súc thế +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  // 3. 受控剧情态势枚举（先手仅第 1 回合有效）
  const sit = B.Thế_trận || {};
  const roundNo = (Number(B.Hiệp) || 0) + 1;
  const terM = TERRAIN_MOD[sit.Địa_lợi] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`Địa lợi ·${sit.Địa_lợi} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit.Tiên_thủ] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`Hiệp đầu tiên thủ ·${sit.Tiên_thủ} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit.Trạng_thái_địch] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`Địch ${sit.Trạng_thái_địch} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  // 分支 A：法则破防绝世暗器（如观音有泪奇袭一级神千仞雪）
  if (weapon && weapon.Pháp_tắc_phá_phòng && cmp.Hiệu_chỉnh_xúc_xắc <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H.Tinh_thần_lực && H.Tinh_thần_lực.Cảnh_giới) || '');
    const eyeMod = (H.Tinh_thần_lực && H.Tinh_thần_lực.Thần_thức ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit.Trạng_thái_địch] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`Kiểm định xuyên thấu pháp tắc phá phòng (Hiệu chỉnh nhãn thuật tinh thần +${eyeMod} vs Cảnh giác hộ thể của địch +${foeGuard}）`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      Chế_độ: 'Pháp_tắc_phá_phòng',
      Hiệp: roundNo,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: heroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
      Chiến_thuật: `${tacKey}·${weapon.Tên}`,
      Xúc_xắc_phe_ta: myRoll,
      Xúc_xắc_phe_địch: foeRoll,
      Chi_tiết_hiệu_chỉnh: mods,
      Điểm_thắng_ròng: pierceNet,
      Mức: hit ? 'Phá phòng trọng thương' : 'Phá phòng chệch hướng',
      Phe_địch_trừ_máu: hit ? [15, 32] : [0, 5],
      Khí_huyết_tối_thiểu_của_địch: foeIsGod ? 50 : 1,
      Phe_ta_trừ_máu: hit ? [0, 20] : [15, 45],
      Sát_khí_sử_dụng: weapon,
      Sát_khí_chủ_động: manualKiller,
      Súc_thế_vòng_sau: 0,
    };
  }

  // 分支 B：强行突围 或 战力悬殊超 30 倍（净差距 <= -12）→ 转为「生机/脱身检定」
  const totalAdv = cmp.Hiệu_chỉnh_xúc_xắc + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /敏攻|空间|飞行|mẫn công|không gian|phi hành/u.test(`${activeW.Hệ || ''} ${(activeW.Thuộc_tính || []).map((a) => a.Tên).join(' ')}`)) {
      escMod += 2;
      mods.push('Mẫn công/Không gian cơ động phá vây +2');
    }
    if (/鬼影迷踪|瞬移|空间传送|瀚海乾坤罩|隐身|Quỷ Ảnh Mê Tung|thuấn di|dịch chuyển không gian|truyền tống không gian|Hãn Hải Càn Khôn Tráo|ẩn thân|tàng hình/u.test(Object.keys(H.Công_pháp || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('Thân pháp bí bảo yểm trợ +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = 'Thoát thân thành công'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = 'Khổ sở chống đỡ quần thảo'; myLoss = [12, 35]; }
    else { tier = 'Phá vây mang thương'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('Thực lực chênh lệch hơn 30 lần: Tự động chuyển thành phán định sinh cơ thoát thân');
    return {
      Chế_độ: 'Kiểm tra thoát thân',
      Hiệp: roundNo,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: effHeroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
      Chiến_thuật: tac.escape ? 'cưỡng hành phá vây' : 'Quần thảo nơi tuyệt cảnh',
      Xúc_xắc_phe_ta: myRoll,
      Xúc_xắc_phe_địch: foeRoll,
      Chi_tiết_hiệu_chỉnh: mods,
      Điểm_thắng_ròng: escNet,
      Mức: tier,
      Phe_địch_trừ_máu: [0, 3],
      Phe_ta_trừ_máu: myLoss,
      Sát_khí_sử_dụng: weapon,
      Sát_khí_chủ_động: manualKiller,
      Súc_thế_vòng_sau: 0,
    };
  }

  // 分支 C：常规 2d10 正面对抗检定
  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp.Hiệu_chỉnh_xúc_xắc <= -6) net = Math.min(net, 3);
  else if (cmp.Hiệu_chỉnh_xúc_xắc <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = 'thế như chẻ tre'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = 'chiếm ưu phá phòng'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = 'cân sức đổi đòn'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = 'bị cản mang thương'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = 'tan vỡ trọng thương'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    Chế_độ: 'Đối kháng trực diện',
    Hiệp: roundNo,
    Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
    Tên_phe_địch: oppName,
    Chiến_lực_phe_ta: effHeroP,
    Chiến_lực_phe_địch: foeP,
    Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
    Chiến_thuật: tacKey,
    Xúc_xắc_phe_ta: myRoll,
    Xúc_xắc_phe_địch: foeRoll,
    Chi_tiết_hiệu_chỉnh: mods,
    Điểm_thắng_ròng: net,
    Mức: tier,
    Phe_địch_trừ_máu: foeLoss,
    Phe_ta_trừ_máu: myLoss,
    Sát_khí_sử_dụng: weapon,
    Sát_khí_chủ_động: manualKiller,
    Súc_thế_vòng_sau: tac.poiseNext ? clampN((Number(B.Súc_thế) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

/** 构造注入发前系统提示词的《本轮对抗骰检定》叙事参考文本（无锁血、无禁杀、无禁收战、无战斗审查） */
function formatVerdictPrompt(v) {
  if (!v) return '';
  const diceLine = v.Xúc_xắc_phe_ta && v.Xúc_xắc_phe_địch
    ? `Phe ta 2d10 [${v.Xúc_xắc_phe_ta.d1}+${v.Xúc_xắc_phe_ta.d2}${v.Xúc_xắc_phe_ta.crit ? (v.Xúc_xắc_phe_ta.crit > 0 ? ' Hai số mười đại vận +2' : ' Hai số một thất thủ -2') : ''}] vs Phe địch 2d10 [${v.Xúc_xắc_phe_địch.d1}+${v.Xúc_xắc_phe_địch.d2}${v.Xúc_xắc_phe_địch.crit ? (v.Xúc_xắc_phe_địch.crit > 0 ? ' +2' : ' -2') : ''}]｜Điểm thắng ròng ${v.Điểm_thắng_ròng >= 0 ? '+' + v.Điểm_thắng_ròng : v.Điểm_thắng_ròng}`
    : 'Chiến lực chênh lệch miễn kiểm tra';
  const lines = [
    '<本轮对抗骰检定>',
    `【Xúc xắc đối kháng 2d10 giao phong · Hiệp ${v.Hiệp} hiệp · ${v.Chế_độ}】`,
    `- Đối trận:${v.Tên_phe_ta}(Chiến lực thực chiến ${fmtPower(v.Chiến_lực_phe_ta)}） vs ${v.Tên_phe_địch}(Chiến lực thực chiến ${fmtPower(v.Chiến_lực_phe_địch)}, Tỷ lệ chiến lực ${v.Văn_bản_bội_suất})｜Chiến thuật:${v.Chiến_thuật}`,
    `- Đổ xắc:${diceLine}`,
    `- Hiệu chỉnh:${(v.Chi_tiết_hiệu_chỉnh || []).join('；')}`,
    `- Mức giao phong hiệp này: 【${v.Mức}】(Biên độ tổn thương tham khảo: Khí huyết phe địch khoảng −${v.Phe_địch_trừ_máu[0]}%～${v.Phe_địch_trừ_máu[1]}%${v.Khí_huyết_tối_thiểu_của_địch ? `［Thần khu chân thần đề xuất mức sàn ${v.Khí_huyết_tối_thiểu_của_địch}%］` : ''}, Khí huyết phe ta khoảng −${v.Phe_ta_trừ_máu[0]}%～${v.Phe_ta_trừ_máu[1]}%）。`,
    '- Ghi chú tự sự và kết thúc trận: Nếu tình tiết hiệp này đôi bên thực sự tiếp tục giao thủ, vui lòng tham khảo mức xúc xắc đối kháng và tỷ lệ chiến lực nêu trên để miêu tả thăng trầm công thủ cùng biến đổi tài nguyên và thương thế; nếu tình tiết hiệp này đôi bên đã phân thắng bại, đột phá vòng vây thoát thân, dừng tay đình chiến, nghị hoà hoặc chuyển sang hằng ngày đi đường, chỉ cần trực tiếp đặt /Chiến_đấu/Đang_giao_chiến thành false và làm trống /Chiến_đấu/Đối_thủ là được, cảnh không giao thủ không cần khấu trừ khí huyết.',
  ];
  if (v.Sát_khí_sử_dụng) {
    lines.push(`- Nhắc nhở tiêu hao át chủ bài: Nếu hiệp này thực tế đã kích hoạt「${v.Sát_khí_sử_dụng.Tên}」, vui lòng đồng bộ khấu trừ số lượng tồn kho của nó${v.Sát_khí_sử_dụng.Cạn_hồn_lực ? 'Và đưa hồn lực của nhân vật chính về 0' : ''}。`);
  }
  lines.push('</本轮对抗骰检定>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice：对抗骰纯记账（推进回合/蓄势、主动杀器弹药核销；零气血回滚、零禁杀、零禁收战） ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next.Nhân_vật_chính) || !isObj(next.Chiến_đấu)) return null;
  const H = next.Nhân_vật_chính;
  const prevH = (prev && prev.Nhân_vật_chính) || {};
  const B = next.Chiến_đấu;
  const prevB = (prev && prev.Chiến_đấu) || {};
  if (!verdict) {
    B.Phán_quyết = null;
    return null;
  }

  const hpField = (next.Thời_không && next.Thời_không.Tầng_thời_không === 'thế giới ảo') ? 'Khí_huyết_hình_chiếu' : 'Khí_huyết';
  const getHp = (p) => {
    const r = (p && p.Tài_nguyên) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r.Khí_huyết) ? r.Khí_huyết : 100;
  };

  // 判断本轮是否实际发生了交手（仍处于交战中，或收战当轮有人受损/被击败离场）；若是日常赶路/和平停手收战则不挂骰点卡、不扣弹药
  let fought = !!B.Đang_giao_chiến;
  if (!fought) {
    const oppName = verdict.Tên_phe_địch;
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB.Đối_thủ && prevB.Đối_thủ[oppName]) || (prev && prev.Nhân_vật && prev.Nhân_vật[oppName]) || null;
    const curOpp = (B.Đối_thủ && B.Đối_thủ[oppName]) || (next.Nhân_vật && next.Nhân_vật[oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev.Nhân_vật && (oppName in prev.Nhân_vật) && !(oppName in (next.Nhân_vật || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B.Chiến_thuật = null;
  if (!fought) {
    B.Hiệp = 0;
    B.Súc_thế = 0;
    B.Phán_quyết = null;
    return null;
  }

  // 玩家主动在战术面板选定「底牌杀器」且本轮确实开打时，若 AI 漏扣库存则顺手核销 1 枚
  const wp = verdict.Sát_khí_chủ_động ? verdict.Sát_khí_sử_dụng : null;
  if (wp) {
    if (wp.Đường_dẫn_kho === 'Đạn_pháo_định_trang') {
      const prevCnt = (prevH.Trang_bị && prevH.Trang_bị.Đạn_pháo_định_trang && prevH.Trang_bị.Đạn_pháo_định_trang[wp.Tên] && prevH.Trang_bị.Đạn_pháo_định_trang[wp.Tên].Số_lượng) || 0;
      const curSh = H.Trang_bị && H.Trang_bị.Đạn_pháo_định_trang && H.Trang_bị.Đạn_pháo_định_trang[wp.Tên];
      if (curSh && curSh.Số_lượng >= prevCnt && prevCnt > 0) {
        curSh.Số_lượng = prevCnt - 1;
        if (curSh.Số_lượng <= 0) delete H.Trang_bị.Đạn_pháo_định_trang[wp.Tên];
      }
    } else if (wp.Đường_dẫn_kho === 'Hành_trang') {
      const prevCnt = (prev && prev.Hành_trang && prev.Hành_trang[wp.Tên] && prev.Hành_trang[wp.Tên].Số_lượng) || 0;
      const curIt = next.Hành_trang && next.Hành_trang[wp.Tên];
      if (curIt && curIt.Số_lượng >= prevCnt && prevCnt > 0) {
        curIt.Số_lượng = prevCnt - 1;
        if (curIt.Số_lượng <= 0) delete next.Hành_trang[wp.Tên];
      }
    }
    if (wp.Cạn_hồn_lực && H.Tài_nguyên && H.Tài_nguyên.Hồn_lực > 0) {
      H.Tài_nguyên.Hồn_lực = 0;
    }
  }

  if (B.Đang_giao_chiến) {
    B.Hiệp = verdict.Hiệp;
    B.Súc_thế = verdict.Súc_thế_vòng_sau || 0;
  } else {
    B.Hiệp = 0;
    B.Súc_thế = 0;
  }
  B.Phán_quyết = JSON.parse(JSON.stringify(verdict));
  return null;
}

const ACT_INDEX = {"部":[{"名":"Đấu La 1","tiền sử":"Tiền sử Đấu La Đại Lục","前史":[["Tiền sử Đấu La Đại Lục · Màn 1: Viễn cổ biển và đất, mối thù xưa",-973459393,26550606,[[1,-973459393,26550606,"Thâm Hải Ma Kình Vương tu vi trăm vạn năm kẹt trước thần quan"],[2,-183509689,-173499690,"Sơ đại Hải Thần thống nhất biển khơi ngưng tụ tín ngưỡng thành thần"],[3,-173499689,-173499689,"Hải Thần trừng phạt đâm mù mắt trái Thâm Hải Ma Kình"],[4,-73508998,-73508998,"Tiểu Vũ cứu Thanh Xà Đại Minh kết thành tỷ đệ"],[5,24870115,24880114,"Họ ngoại thợ rèn sáng lập Lực Chi Nhất Tộc"],[6,25210207,25210207,"Ác niệm La Sát Thần xâm lấn ăn mòn Sát Lục Chi Đô"],[7,25500307,26000306,"Ba Tái Tây hoàn thành đỉnh cấp bát khảo kế vị Đại tế ti"],[8,25540622,25540622,"Tà Ma Hổ Kình Vương giết em trai Tiểu Bạch kết mối huyết thù"],[9,25540622,26540621,"Tà Ma Hổ Kình Vương thăm dò kình hải khiến hai tộc ngừng chiến trăm năm"],[10,25550601,25560531,"Ba anh em Thiên Quân Dịch phản bội thôn phệ kiến chúa"],[11,25570603,25570603,"Ba anh em Thiên Quân Dịch dòm ngó hồ nước bị Đại Minh Nhị Minh trục xuất"],[12,25750409,25750409,"Quỷ Mị từ cõi chết trở về thức tỉnh Quỷ võ hồn"]]],["Tiền sử Đấu La Đại Lục · Màn 2: Song tinh trưởng thành, tuyệt nghệ kiếp trước",25820101,26270127,[[1,25820101,25820101,"Trăm đệ tử ngoại môn Đường Môn bắn Gia Cát Thần Nỏ đẩy lui quân địch"],[2,25830817,25830817,"Mạnh Thục và Triều Thiên Hương lần đầu gặp gỡ định duyên nhờ đánh cược"],[3,25870115,26170114,"Đường Hạo cùng ca ca nhận truyền thừa hồn cốt rồi rời tông lịch lãm"],[4,25870128,26270127,"Phụ thân Trần Tâm khiêu chiến cực hạn chiến bại mỉm cười qua đời"],[5,25920101,25920101,"Người không có võ công dùng ám khí Đường Môn hạ sát tuyệt đỉnh cao thủ"],[6,25920115,25920115,"Bạch thị qua đời sớm để lại Đường Khiếu và Đường Hạo"],[7,25920330,25920330,"Ba Tái Tây năm xưa xông qua bậc hai trăm hai mươi tám của Hải Thần Sơn"],[8,26010115,26020114,"Ngự Chi Nhất Tộc nhận thầu xây dựng tông môn Hạo Thiên Tông"],[9,26010207,26010207,"Hai ngàn Hồn Sư Võ Hồn Điện viễn chinh Hải Thần Đảo thảm bại"],[10,26010207,26010207,"Đường Thần thắng nửa chiêu đổi lấy giao ước không xâm phạm Hạo Thiên Tông"],[11,26010307,26010309,"Đường Thần và Thiên Đạo Lưu lên Hải Thần Đảo đều bại dưới tay Ba Tái Tây"],[12,26010310,26010310,"Lời ước hẹn trăm cấp thành thần khiến Ba Tái Tây và Đường Thần lỡ dở"]]],["Tiền sử Đấu La Đại Lục · Màn 3: Thiếu niên hai kiếp, mỗi người một đường",26020101,26301231,[[1,26020101,26301231,"Đường Tam thời niên thiếu ở ngoại môn khao khát tuyệt học Đường Môn"],[2,26020307,26020307,"Đường Khiếu và Đường Hạo đi đưa thư bị hải hồn sư bắt giữ"],[3,26020310,26120309,"Ngọc Tiểu Cương vì võ hồn biến dị bị khinh bỉ phải rời gia tộc"],[4,26040115,26040115,"Đường Thần cách thế chọn Đường Hạo làm người truyền thừa Hạo Thiên Tông"],[5,26050115,26060114,"Thái Thản dạy Đường Hạo thuật rèn đúc dẫn toàn tộc quy thuận"],[6,26070115,26070714,"Đường Hạo khổ luyện dưới thác nước nửa năm luyện thành liên chuỳ"],[7,26070115,26120114,"Đường Hạo tu luyện năm năm đột phá bình cảnh cấp sáu mươi"],[8,26070415,26070415,"Ngọc Tiểu Cương cùng bằng hữu thám hiểm có được Nhị Thập Tứ Kiều Minh Nguyệt Dạ"],[9,26100310,26110309,"Liễu Nhị Long từ nhỏ khổ tu với ước mong bảo hộ mẫu thân"],[10,26120310,26120310,"Ngọc Tiểu Cương chịu nhục bị trục xuất khỏi Lam Điện Bá Vương Long gia tộc"]]],["Tiền sử Đấu La Đại Lục · Màn 4: Thánh nữ dứt tình, Hạo Thiên định tình",26150115,26250113,[[1,26150115,26150115,"Đường Hạo hai mươi tám tuổi xông qua Địa Ngục Lộ của Sát Lục Chi Đô"],[2,26150720,26150720,"Tiền giáo hoàng săn thú đạt được hồn cốt đầu lâu trí tuệ"],[3,26170114,26250113,"Đường Khiếu chủ động rút lui tác hợp Đường Hạo cùng A Ngân"],[4,26170310,26190309,"Thánh nữ Bỉ Bỉ Đông đau đớn dứt tình với Ngọc Tiểu Cương"],[5,26190210,26190210,"Thiên Tầm Tật dùng thủ đoạn tàn bạo cưỡng ép chia rẽ Bỉ Bỉ Đông"],[6,26190310,26191209,"Bỉ Bỉ Đông bị giam cầm sinh con đem hận thù trút lên Thiên Nhận Tuyết"],[7,26190922,26190922,"Thái Nặc dũng cảm khiêu chiến cường địch để cầu hôn thê tử"],[8,26200310,26210309,"Ngọc Tiểu Cương Phất Lan Đức Liễu Nhị Long kết thành Hoàng Kim Thiết Tam Giác"],[9,26200910,26200910,"Mẫu thân Liễu Nhị Long bạo bệnh qua đời trong lúc con gái du lịch"],[10,26200910,26200910,"Hoàng Kim Thiết Tam Giác thi triển võ hồn dung hợp kỹ chưa trọn vẹn"]]],["Tiền sử Đấu La Đại Lục · Màn 5: Rời tông cầu thần, bộ ba tan tác",26210207,26550408,[[1,26210207,26210207,"Đường Thần rời bỏ Hạo Thiên Tông lên đường truy tìm cảnh giới trăm cấp"],[2,26210208,26550408,"Đường Thần nhận khảo hạch Tu La Thần bị Huyết Hồng Cửu Đầu Bức Vương ký sinh"],[3,26240307,26240309,"Phất Lan Đức thổ lộ ý nguyện thành toàn tình huynh muội với Liễu Nhị Long"],[4,26240310,26240310,"Ngọc La Miện nhận thân trong đêm tân hôn phá tan nhân duyên của Ngọc Tiểu Cương"],[5,26240310,26440309,"Ngọc Tiểu Cương trốn chạy tình cảm dồn hết tâm lực nghiên cứu võ hồn"],[6,26240311,26240313,"Liễu Nhị Long rời khỏi gia tộc một mình đi tìm kiếm Ngọc Tiểu Cương"],[7,26240410,26240410,"Liễu Nhị Long đau khổ tột cùng xông vào sâm lâm đồ sát hồn thú"],[8,26240510,26240512,"Triệu Vô Cực đả thương tộc đệ của Thái Thản bị Lực tộc truy nã"]]],["Tiền sử Đấu La Đại Lục · Màn 6: Ẩn cư chờ con, tông môn nguy cấp",26250114,26310115,[[1,26250114,26250213,"Võ Hồn Điện chặn bắt Đường Hạo hạ chiếu thư bức bách Hạo Thiên Tông"],[2,26250213,26310115,"Đường Hạo và A Ngân ẩn cư kết hôn đón chờ con trai chào đời"],[3,26250214,26250214,"Đường Khiếu dùng thực lực trấn áp chư vị trưởng lão kế vị tông chủ"],[4,26290311,26290311,"Độc Cô Bác mạo hiểm nếm thử độc thảo suýt chút mất mạng"]]]],"正篇":[["Thánh Hồn Thôn · Màn 1: Chuyển sinh từ vách núi, bước vào phong ba",26310101,26361214,[[1,26310101,26310101,"Đường Tam để lại Phật Nộ Đường Liên nhảy xuống Quỷ Kiến Sầu tuẫn tiết"],[2,26310115,26361214,"Đường Tam bắt đầu cuộc sống mới trong gia đình thợ rèn tại Thánh Hồn Thôn"],[3,26310115,26310115,"Lực Chi Nhất Tộc theo bước Đường Hạo kiên quyết rút khỏi Hạo Thiên Tông"],[4,26310115,26310117,"A Ngân hiến tế giúp Đường Hạo huyết chiến ba đại Phong Hào Đấu La"],[5,26310118,26310217,"Đường Hạo gieo hạt giống A Ngân nơi sơn cốc còn Hạo Thiên Tông phong sơn"]]],["Thánh Hồn Thôn · Màn 2: Giáo hoàng đổi ngôi, tứ tộc lưu lạc",26310215,26500922,[[1,26310215,26310215,"Bỉ Bỉ Đông bí mật thôn phệ Thiên Tầm Tật đoạt lấy sức mạnh"],[2,26310216,26310216,"Bỉ Bỉ Đông mới lên ngôi giáo hoàng bị Trưởng Lão Điện ngăn cản kế hoạch"],[3,26310216,26500922,"Hạo Thiên Tông đóng cửa khổ tu tích lũy thực lực tông môn"],[4,26310216,26310315,"Thiên Đạo Lưu mất con truy lùng Đường Hạo rồi bặt vô âm tín"],[5,26310316,26310316,"Trưởng tử Thất trưởng lão bị Võ Hồn Điện tập kích sát hại khi ra ngoài"],[6,26310331,26410330,"Ba Tái Tây bảo hộ bảy vị thủ hộ giả hoàn thành Hắc Cấp khảo hạch"],[7,26320115,26320115,"Phá Chi Nhất Tộc bị Võ Hồn Điện tập kích tổn thất hơn nửa tộc nhân"],[8,26320115,26330114,"Ngự Chi Nhất Tộc cải tạo phủ thành chủ an cư lập nghiệp tại Long Hưng Thành"],[9,26320115,26330114,"Ngưu Cao cùng Ngự tộc giúp Thái Thản xây dựng phủ đệ tại Thiên Đấu Thành"],[10,26320115,26320115,"Phá Chi Nhất Tộc gặp nạn khiến anh em Dương Vô Địch và Dương Vô Song thất lạc"]]],["Thánh Hồn Thôn · Màn 3: Thù cũ phong hào, độc ngầm hoàng thất",26330310,26350327,[[1,26330310,26340309,"Phất Lan Đức gặp lại và khuyên nhủ Liễu Nhị Long thu liễm sát tính"],[2,26330811,26330811,"Triệu Vô Cực phá vòng vây tẩu thoát trước sự vây hãm của mười sáu hồng y chủ giáo"],[3,26330821,26330821,"Hộ pháp Thất Bảo Lưu Ly Tông phản trắc bắt cóc tộc nhân trực hệ"],[4,26330821,26330821,"Thiên Thanh Ngưu Mãng hiện thân giữa hồ dọa lui Phong Hào Đấu La"],[5,26340310,26340310,"Kim Ngạc Đấu La chủ trì đại lễ sắc phong Độc Đấu La cho Độc Cô Bác"],[6,26340311,26340311,"Lục Đầu Minh Tích bò vào Băng Hỏa Lưỡng Nghi Nhãn liền nổ xác chết"],[7,26350327,26350327,"Mẫu thân tặng lược gỗ tử đàn chúc phúc cho Tiểu Vũ"]]],["Thánh Hồn Thôn · Màn 4: Ấu tử thí luyện, song hồn sơ tỉnh",26351013,26370414,[[1,26351013,26351015,"Sau nghị sự lập trữ thì nhị hoàng tử Thiên Đấu Đế Quốc đột ngột chết yểu"],[2,26361015,26361114,"Tuyết Tinh thân vương tra án hạ độc dạy Tuyết Băng giả trang ăn chơi"],[3,26361230,26370110,"Đường Tam rèn vạn chuỳ đổi lấy cơ hội đi học từ Đường Hạo"],[4,26370113,26370113,"Lam Ngân Thảo của Đường Tam toả sáng rực rỡ mang tiên thiên mãn hồn lực"],[5,26370113,26370113,"Hạo Thiên Chuỳ lộ diện thức tỉnh tình phụ tử sâu kín trong lòng Đường Hạo"],[6,26370113,26370412,"Đường Hạo truyền thụ Loạn Phi Phong Chuỳ Pháp cho Đường Tam"],[7,26370413,26370414,"Đường Tam mang theo tụ tiễn từ biệt Thánh Hồn Thôn đến Nặc Đinh"]]],["Nặc Đinh · Màn 1: Bái sư kết bạn, cùng vào hồn đồ",26370414,26380429,[[1,26370414,26370414,"Ngọc Tiểu Cương nhìn giấy chứng nhận liền đoán ra Đường Tam có song sinh võ hồn"],[2,26370414,26370414,"Thất Xá hai lần đổi lão đại từ Vương Thánh qua Đường Tam tới Tiểu Vũ"],[3,26370414,26370414,"Ngọc Tiểu Cương định hướng con đường phát triển hệ khống chế cho Lam Ngân Thảo"],[4,26370414,26370414,"Nhu Kỹ của Tiểu Vũ đụng độ ám khí ném đá của Đường Tam"],[5,26370415,26370416,"Ngọc Tiểu Cương tặng đai lưng dẫn Đường Tam tiến vào Liệp Hồn Sâm Lâm"],[6,26370416,26370416,"Đường Tam phóng ám khí phản kích giết chết Mạn Đà La Xà đoạt mệnh"],[7,26370416,26370420,"Lam Ngân Thảo hấp thu hồn hoàn đầu tiên và giải độc cứu mạng sư phụ"],[8,26370428,26370430,"Đường Tam dùng hồn kỹ Triền Nhiễu chế ngự tiểu bá vương Tiêu Trần Vũ"],[9,26370430,26370430,"Đường Tam đăng ký Hồn Sư tại Võ Hồn Điện đo được hồn lực cấp mười ba"],[10,26370430,26380429,"Đường Tam vung chuỳ rèn sắt giành được công việc đầu tiên ở tiệm rèn"]]],["Nặc Đinh · Màn 2: Cha gửi con, huynh muội nhận nhau",26380428,26501101,[[1,26380428,26380429,"Đường Hạo để lại phong thư rồi gửi gắm Đường Tam cho Ngọc Tiểu Cương"],[2,26380430,26380430,"Trước căn nhà trống vắng Đường Tam và Tiểu Vũ chính thức nhận làm huynh muội"],[3,26390416,26390416,"Phong Tiếu Thiên lần đầu gặp gỡ Hỏa Vũ liền say đắm quyết tâm theo đuổi"],[4,26390715,26390715,"Viện trưởng Nặc Đinh trợ giúp Đường Tam thu hoạch hồn hoàn Quỷ Đằng"],[5,26390810,26430809,"Đường Tam và Tiểu Vũ tốt nghiệp lên đường đến Tác Thác Thành"],[6,26400721,26410720,"Bỉ Bỉ Đông săn Tử Vong Chu Hoàng mười vạn năm đạt được thân bất tử"],[7,26401013,26401013,"Tuyết Tinh thân vương cứu mạng Độc Cô Bác kết mối thâm ân"],[8,26401102,26501101,"Dương Vô Địch âm thầm tiếp tế bảo vệ tôn nghiêm cho Mẫn tộc của Bạch Hạc"]]],["Nặc Đinh · Màn 3: Sáu năm học hành, các phe ngầm động",26401103,26510102,[[1,26401103,26501102,"Bạch Hạc tình cờ có được Thuỷ Tinh Huyết Sâm quý giá đem cất kỹ không bán"],[2,26410103,26510102,"Lâu Cao dành mười năm dung hợp kim loại tạo nên giáp mềm bát bảo"],[3,26410331,26410331,"Âu Á vượt qua bầy Ma Hồn Đại Bạch Sa hoàn thành Hắc Cấp tứ khảo"],[4,26410809,26410809,"Đái Mộc Bạch săn giết Kim Cương Hổ đạt được ngàn năm hồn hoàn"],[5,26410823,26410823,"Hồ Liệt Na làm lễ trưởng thành thề đem cả đời cống hiến cho Võ Hồn Điện"],[6,26420811,26420811,"Phất Lan Đức thẳng thừng từ chối viện trợ kèm điều kiện từ vương thất Ba Lạp Khắc"],[7,26420811,26420811,"Phất Lan Đức tình cờ phát hiện thiếu niên Tà Hỏa Phượng Hoàng Mã Hồng Tuấn"],[8,26420811,26420811,"Tiểu Vũ dụ kẻ xấu vào ngõ vắng rồi dùng Nhu Kỹ quật ngã trừng trị"]]],["Học viện Quái Vật · Màn 1: Giao phong ở Tác Thác, vượt ải nhập học",26430809,26430812,[[1,26430809,26430809,"Lam Ngân Thảo của Đường Tam bức Đái Mộc Bạch phải kích hoạt Bạch Hổ Biến"],[2,26430810,26430810,"Đường Tam đãi tinh thể từ khối pha lê nát chế tạo Long Tu Châm"],[3,26430811,26430811,"Học viện Sử Lai Khắc nghèo nàn mở cổng khảo hạch tuyển sinh quái vật"],[4,26430811,26430811,"Bốn người Đường Tam hợp lực tấn công vẫn không qua được Hồn Thánh Triệu Vô Cực"],[5,26430811,26430811,"Đường Tam dốc toàn bộ ám khí hiểm hóc vượt qua ải Triệu Vô Cực"],[6,26430811,26430812,"Đường Tam tỉnh dậy trong ký túc xá mới rồi đi thu hồi ám khí"],[7,26430811,26430811,"Đường Hạo đêm khuya hẹn gặp đòn phủ đầu dạy dỗ Triệu Vô Cực đòi lại công đạo"]]],["Học viện Quái Vật · Màn 2: Kiêu ngạo vấp ngã, trận đấu hồn đầu tiên",26430812,26430812,[[1,26430812,26430812,"Đường Tam và Tiểu Vũ đi tìm bữa sáng đụng độ Tà Hỏa Mã Hồng Tuấn"],[2,26430812,26430812,"Phất Lan Đức nhận thư Ngọc Tiểu Cương rồi bắt đầu tiết học đầu tiên tại Sử Lai Khắc"],[3,26430812,26430812,"Ninh Phong Trí từ chối đón con gái về nhà"],[4,26430812,26430812,"Ninh Vinh Vinh vấp ngã tính kiêu ngạo trước đồng đội"],[5,26430812,26430812,"Tổ hợp Tam Vũ bước lên lôi đài đấu hồn"],[6,26430812,26430812,"Tiểu Vũ dùng Yêu Cung giành trận thắng đầu trước Thiết Giác Ngưu"],[7,26430812,26430812,"Đường Tam giăng lưới đằng chặn đứng U Minh Đột Thứ"],[8,26430812,26430812,"Song chuỳ truy kích suýt phá vỡ tổ hợp Tam Vũ"],[9,26430812,26430812,"Ninh Vinh Vinh nhận ra tiền tài chẳng thể mua được đồng đội"]]],["Rừng Tinh Đấu · Màn 1: Xúc xích tấn giai, tranh hồn hoàn rắn",26430813,26430817,[[1,26430813,26430813,"Tiết học xúc xích đón Áo Tư Tạp đột phá cấp ba mươi"],[2,26430814,26430814,"Sử Lai Khắc liên thủ giao chiến Diệp Tri Thu tại thị trấn"],[3,26430815,26430815,"Phượng Vĩ Kê Quan Xà nghìn năm dẫn tới tranh đoạt"],[4,26430815,26430815,"Cái Thế Long Xà đuổi đánh hồn thú bị thương lại để vuột mất"],[5,26430815,26430815,"Thắng cược đoạt hồn hoàn rắn và thấy Áo Tư Tạp bay lượn"],[6,26430816,26430817,"Hai ngày tìm kiếm hồn hoàn và bài học không lạm sát"],[7,26430816,26430816,"Gia đình Long Xà săn đuổi Nhân Diện Ma Chu lại mất dấu"]]],["Rừng Tinh Đấu · Màn 2: Đuổi theo em gái, săn nhện, ngoại phụ hồn cốt",26430817,26430822,[[1,26430817,26430817,"Thái Thản Cự Viên bắt Tiểu Vũ đi giữa đêm đen"],[2,26430817,26430817,"Đường Tam dùng nỏ hạ Ma Chu trên đường đuổi cứu Tiểu Vũ"],[3,26430817,26430817,"Nhị Minh canh giữ giúp Tiểu Vũ tự ngưng tụ hồn hoàn"],[4,26430817,26430817,"Tái ngộ Long Xà dùng phi đao hoá giải tranh chấp"],[5,26430817,26430818,"Bát Chu Mâu phá vỡ huyết vụ mọc ra từ lưng Đường Tam"],[6,26430818,26430821,"Trình diễn Gia Cát Thần Nỏ và hẹn định chế tạo trước khi về trường"],[7,26430821,26430821,"Ninh Vinh Vinh thay mặt tông môn hỏi mua ám khí"],[8,26430821,26430821,"Các thầy nghe chuyện nguy hiểm và nhắc lại khúc mắc xưa"],[9,26430822,26430822,"Xác nhận chân nhện của Đường Tam là ngoại phụ hồn cốt"],[10,26430822,26430822,"Bản vẽ của Đường Tam giúp đạt thoả thuận với tiệm rèn"],[11,26430822,26430822,"Ba hồn hoàn lấy trọn lòng tin của cha con họ Thiết"]]],["Đấu hồn Tác Thác · Màn 1: Cùng gánh gánh nặng, cùng qua khổ luyện",26430823,26431130,[[1,26430823,26430823,"Trận đấu tập vạch trần sơ hở của từng thành viên"],[2,26430823,26430823,"Cùng nhau chia sẻ gánh nặng quyết không bỏ rơi đồng đội"],[3,26430823,26430823,"Thất Quái tỉnh lại sau tắm thuốc và cùng ăn bữa tối"],[4,26430824,26431123,"Ba tháng khổ luyện rèn giũa thể phách vững vàng"],[5,26431124,26431124,"Mã Hồng Tuấn bị thương quay về học viện cầu viện huynh đệ"],[6,26431124,26431124,"Tiểu Vũ dùng Bát Đoạn Suất đánh trọng thương Bất Lạc"],[7,26431124,26431124,"Đồng đảng cứu viện Bất Lạc gieo mầm thù oán"],[8,26431130,26431130,"Dù cạn kiệt kinh phí Phất Lan Đức vẫn tiếp tục đặc huấn"]]],["Đấu hồn Tác Thác · Màn 2: Thất Quái đeo mặt nạ nghênh chiến Hoàng Đấu",26431201,26431229,[[1,26431201,26431201,"Sử Lai Khắc Thất Quái đeo mặt nạ tiến quân vào đấu trường"],[2,26431201,26431201,"Tổ hợp Tam Vũ tốc chiến tốc thắng trước cặp đôi Mèo Chuột"],[3,26431201,26431201,"Bay lên không trung kéo dài thời gian lội ngược dòng Cuồng Chiến Đội"],[4,26431201,26431202,"Toàn đội được khen ngợi sau chiến thắng đầu và Ninh Vinh Vinh xin lỗi"],[5,26431203,26431228,"Sử Lai Khắc Thất Quái liên tiếp chiến thắng áp sát huy chương Bạc"],[6,26431229,26431229,"Tiếp nhận lời khiêu chiến từ kình địch Hoàng Đấu"],[7,26431229,26431229,"Tần Minh cảnh báo đội Hoàng Đấu chớ coi thường Lam Ngân Thảo"],[8,26431229,26431229,"Bạch Hổ và Bát Chu Mâu hợp lực đả bại Hoàng Đấu"],[9,26431229,26431229,"Đội Hoàng Đấu nhận sai và đối diện với thất bại"]]],["Đấu hồn Tác Thác · Màn 3: Sư môn trùng phùng, mưu tính viễn hành",26431229,26440216,[[1,26431229,26431229,"Tần Minh bái kiến các thầy làm lộ họ Ngọc của Đại sư"],[2,26431229,26431229,"Sử Lai Khắc Thất Quái nhảy vọt lên Kim Đấu Hồn sau một tháng"],[3,26431229,26431229,"Ngọc Tiểu Cương gặp lại cháu trai khuyên dẹp bỏ kiêu ngạo"],[4,26431229,26431229,"Mượn tài nguyên của Hoàng gia để tiếp tục bồi dưỡng Thất Quái"],[5,26431230,26431230,"Trở về học viện an bài mọi việc trước khi rời đi"],[6,26431230,26431230,"Quy củ tông môn ngáng trở tình cảm của Ninh Vinh Vinh"],[7,26431230,26431230,"Thảo luận hợp tác ám khí và chờ đợi Ninh tông chủ"],[8,26431230,26440216,"Đường Tam đóng cửa rèn mười tám khối cầu sắt"],[9,26440216,26440216,"Đường Tam tặng Phi Thiên Thần Trảo cho các bạn"]]],["Học viện Thiên Đấu · Màn 1: Biệt viện viễn hành, bị đuổi khỏi hoàng thành",26440228,26440310,[[1,26440228,26440228,"Tạm biệt học viện cũ lên đường hướng về hoàng thành"],[2,26440301,26440301,"Thần nỏ đồng loạt khai hỏa trải qua sát lục đầu đời"],[3,26440302,26440309,"Xung đột trước cổng viện Hoàng Gia rồi mới vào trường"],[4,26440310,26440310,"Áp lực hồn lực của Trí Lâm giúp Đường Tam đả thông Xung mạch"],[5,26440310,26440310,"Độc Đấu La Độc Cô Bác uy hiếp ép thầy trò Sử Lai Khắc rời trường"],[6,26440310,26440310,"Học viện Lam Bá tiếp nhận và tái hợp Thiết Tam Giác"],[7,26440310,26440310,"Ngọc Tiểu Cương dốc bầu tâm sự trong rừng đối diện tình xưa"],[8,26440310,26440310,"Độc Đấu La Độc Cô Bác bắt cóc Đường Tam trong đêm"]]],["Học viện Thiên Đấu · Màn 2: Cầu sinh trong độc cốc, thầy cô tới cứu",26440310,26440911,[[1,26440310,26440310,"Đề nghị giải độc giúp Đường Tam đổi lấy cơ hội sống sót"],[2,26440310,26440311,"Thiết Tam Giác tìm đồ đệ nghênh chiến Bích Lân Xà Hoàng"],[3,26440311,26440311,"Đường Tam nuốt hai tiên thảo tôi luyện thân thể trong Băng Hỏa"],[4,26440311,26440311,"Đường Tam khéo léo tạo bậc thang giải vây cứu viện các thầy cô"],[5,26440311,26440311,"Các giáo uỷ thưa kiện lên Tuyết Dạ Đại Đế nhưng không được đoái hoài"],[6,26440312,26440312,"Vượt qua ba đợt thử độc chứng minh phương pháp chữa trị"],[7,26440312,26440312,"Nuốt đan châu vào bụng lập giao ước chữa độc với Độc Đấu La"],[8,26440312,26440911,"Nửa năm trị độc hoá giải kẻ thù thành bằng hữu"],[9,26440312,26440911,"Ở lại trường khổ tu toàn thể Thất Quái thăng cấp Hồn Tôn"]]],["Học viện Thiên Đấu · Màn 3: Nửa năm trị độc, mang tiên thảo trở về",26440721,26440921,[[1,26440721,26440721,"Tà Nguyệt dùng Viên Nguyệt đánh bại sư phụ đoạt ngôi đầu"],[2,26440911,26440912,"Luyện thành Diêm Vương Thiếp hoàn trả đan châu cho Độc Cô Bác"],[3,26440912,26440912,"Tặng túi thử lòng mời Độc Cô Bác làm cố vấn cao cấp"],[4,26440912,26440915,"Hái sạch dược viên cùng Độc Cô Bác trở về trường"],[5,26440915,26440915,"Tái phùng sau nửa năm hẹn ước cả đời bảo hộ nhau"],[6,26440915,26440915,"Đường Tam phân phát tiên thảo và thử hái Tương Tư Đoạn Trường Hồng"],[7,26440915,26440915,"Tương Tư nhận chủ và Cửu Bảo Lưu Ly Tháp lần đầu xuất hiện"],[8,26440915,26440921,"Thầy trò canh giữ nhà gỗ bế quan củng cố dược lực"]]],["Học viện Thiên Đấu · Màn 4: Cửu Bảo kinh tông, Lực Vương bại trận",26440918,26440923,[[1,26440918,26440919,"Trao thuốc giải cho Độc Cô Nhạn rồi tiễn biệt lão hữu"],[2,26440921,26440921,"Ninh Vinh Vinh về tông môn triển hiện Cửu Bảo khiến phụ thân kinh ngạc"],[3,26440921,26440921,"Ám khí liên hoàn của Ninh Vinh Vinh ép Kiếm Đấu La xuất võ hồn"],[4,26440922,26440922,"Ngày đầu lên lớp Đường Tam hai lần đánh bại Thái Long"],[5,26440922,26440922,"Hộp cơm đường phố hoá giải khúc mắc giữa Đường Tam và Tiểu Vũ"],[6,26440922,26440922,"Bán đấu giá ám khí tình cờ kết giao Ninh tông chủ"],[7,26440922,26440922,"Đại Lực Vương Thái Nặc khinh địch trúng độc chịu thất bại"],[8,26440922,26440923,"Sau đêm chữa thương sáng sớm trò chuyện về tiền đồ"]]],["Học viện Thiên Đấu · Màn 5: Hắc chuỳ nhận chủ, ký ước ám khí",26440923,26450327,[[1,26440923,26440923,"Đại Lực Thần Thái Thản lập cược dốc sức đè bẹp Đường Tam"],[2,26440923,26440923,"Hạo Thiên Chuỳ đen nhánh xuất hiện ván cược dừng lại"],[3,26440923,26440923,"Lực tộc nguyện tôn phụng Đường Tam làm chủ"],[4,26440923,26440923,"Ký khế ước đặt mua năm trăm bộ ám khí cho Thất Bảo Lưu Ly Tông"],[5,26440923,26440923,"Ninh Vinh Vinh tạm hoãn thú nhận quy củ môn quy với Áo Tư Tạp"],[6,26440928,26440928,"Đại sư giải thích về thân thế Hạo Thiên Tông cho Đường Tam"],[7,26440928,26450327,"Nửa năm khổ luyện trùng kích cảnh giới Hồn Tông"],[8,26440928,26450327,"Bàn giao ám khí khiến thợ rèn tông môn khó lòng phỏng chế"]]],["Học viện Thiên Đấu · Màn 6: Gửi tình đêm trăng, lên đường săn hồn",26450327,26450331,[[1,26450327,26450327,"Dưới trăng Đường Tam tặng lược gỗ gửi gắm chân tình cho Tiểu Vũ"],[2,26450327,26450327,"Thiên tài tộc Nhân Ngư được cử đi canh giữ Thánh Trụ"],[3,26450328,26450328,"Săn bắt hồn thú kết hợp làm bài khảo hạch tốt nghiệp"],[4,26450328,26450328,"Tình xưa sắp hàn gắn lại bị kinh động cắt ngang"],[5,26450328,26450329,"Liễu Nhị Long áp chế bọ cạp giúp Mã Hồng Tuấn đoạt hồn hoàn"],[6,26450329,26450329,"U Hương Khỉ La Tiên Phẩm bảo vệ mọi người phá tan màn phấn hồng"],[7,26450329,26450329,"Phượng Hoàng Khiếu Thiên Kích bắt sống Phấn Hồng Nương Nương"],[8,26450331,26450331,"Dựa vào độc trận dùng U Hương Khỉ La Tiên Phẩm dụ hồn thú"]]],["Học viện Thiên Đấu · Màn 7: Độc trận dụ thú, hồn hoàn vạn năm",26450331,26450404,[[1,26450331,26450331,"Quỷ Hổ đột kích Đái Mộc Bạch ra tay bảo vệ đồng đội"],[2,26450331,26450331,"Hợp lực đánh lui Quỷ Hổ rồi lui về phòng thủ trong độc trận"],[3,26450331,26450331,"Dùng thần trảo bắt giữ hồn thú giúp Ninh Vinh Vinh đoạt hồn hoàn"],[4,26450331,26450331,"Đường Tam kiên trì chọn lựa hồn hoàn vạn năm"],[5,26450331,26450331,"Hoa Tương Tư đỡ đòn chí mạng thay Tiểu Vũ"],[6,26450331,26450331,"Bát Chu Mâu tiến hoá và Tiểu Vũ nhận Liễu Nhị Long làm mẹ"],[7,26450331,26450331,"Đường Tam hấp thu hồn hoàn vạn năm bên bờ Băng Hỏa Lưỡng Nghi Nhãn"],[8,26450331,26450331,"Phất Lan Đức hoá giải khúc mắc tình cảm xưa của Đại sư"],[9,26450401,26450401,"Lam Ngân Tù Lung diện rộng của Đường Tam khiến mọi người kinh hãi"],[10,26450402,26450404,"Tuyển thêm đội viên dự bị nhằm cất giấu bài tẩy"]]],["Đại hội Tinh Anh · Màn 1: Khai mạc dương uy, kết giao thái tử",26450405,26450406,[[1,26450405,26450405,"Đồng phục kỳ quái thu hút sự chú ý của cựu địch Thương Huy"],[2,26450405,26450405,"Lễ khai mạc bốc thăm trúng Đội 2 Hoàng Gia"],[3,26450405,26450405,"Đánh bại Đội 2 Hoàng Gia chỉ trong vòng một phút"],[4,26450405,26450405,"Ninh Phong Trí làm quen dàn anh tài Sử Lai Khắc sau trận đấu"],[5,26450405,26450405,"Đường Tam gặp gỡ Thái tử Tuyết Thanh Hà tại trà lâu"],[6,26450405,26450405,"Đường Tam được chấp thuận cùng luyện Phân Tâm Khống Chế"],[7,26450406,26450406,"Đồng cảm cùng thảo mộc bước đầu đả thông tam khiếu"]]],["Đại hội Tinh Anh · Màn 2: Khống chế đội phá giáp, Tàn Mộng mai phục",26450407,26450412,[[1,26450407,26450407,"Điều chỉnh trận hình linh hoạt nghênh chiến Tượng Giáp Tông"],[2,26450407,26450407,"Khống chế trên không ép đối phương bộc lộ hồn cốt đầu lâu"],[3,26450407,26450407,"U Minh Bạch Hổ xé toạc trận hình phòng ngự của Tượng Giáp Tông"],[4,26450408,26450411,"Đạt sáu trận thắng tiếp tục khổ luyện khống chế"],[5,26450412,26450412,"Đối thủ bỏ cuộc chuyển sang quan sát đội mạnh"],[6,26450412,26450412,"Tàn Mộng dẫn dụ đường về ra khỏi thành"],[7,26450412,26450412,"Vượt qua ác mộng dùng Diêm Vương Thiếp phản sát"],[8,26450412,26450412,"Hoa phát dị quang Tiểu Vũ vội tìm ca ca"],[9,26450412,26450412,"Nén lòng dung cốt về trường mê man ngủ"]]],["Đại hội Tinh Anh · Màn 3: Giữ kín hồn cốt, lại thắng Sí Hỏa",26450413,26450417,[[1,26450413,26450413,"Đại sư giám định hồn cốt dặn giữ bí mật"],[2,26450413,26450415,"Mười trận toàn thắng vững vàng vào nhóm đầu"],[3,26450416,26450416,"Sí Hỏa phân công lập thế trận bao vây"],[4,26450416,26450416,"Quỷ Ảnh luồn lách ép địch dùng kháng cự hỏa hoàn"],[5,26450416,26450416,"Kháng hỏa phá Diệu Dương giành lấy chiến thắng"],[6,26450416,26450417,"Hỏa Vũ lấy chuyện hẹn hò đổi việc thắng Đường Tam"],[7,26450416,26450416,"Tiếp tục thi đấu tăng cường người hộ vệ"]]],["Đại hội Tinh Anh · Màn 4: Phá ảo trận, vượt qua vòng loại",26450417,26450504,[[1,26450417,26450417,"Thất bảo thạch lộ diện bày bố ảo trận"],[2,26450417,26450417,"Phá ảo trận đánh trọng thương rồi giả vờ thương thế"],[3,26450417,26450417,"Giáo Hoàng Lệnh dẹp yên cuộc điều tra"],[4,26450418,26450501,"Bỏ hai trận đấu vẫn vững vàng giành vé đi tiếp"],[5,26450429,26450429,"Tử Mẫu Đảm lật ngược thế cờ trước cừu địch cũ"],[6,26450502,26450502,"Thuấn phát băng phong áp chế toàn bộ sân đấu"],[7,26450502,26450502,"Băng Phượng Hoàng ép dùng Bát Chu Mâu"],[8,26450502,26450502,"Được phong tước sau vòng loại lại nảy sinh tranh chấp"],[9,26450502,26450504,"Độc Cô Bác giải toả nghi vân về võ hồn"],[10,26450502,26450502,"Điều tra tuổi tác mật báo lên Giáo Hoàng"]]],["Đại hội Tinh Anh · Màn 5: Nhu kỹ khai ngộ, trận đầu sau khi tấn cấp",26450504,26450605,[[1,26450504,26450504,"Đưa cơm xong bím tóc trói chặt thân hình"],[2,26450504,26450504,"Nhu kỹ khoá thân mở ra hướng đi mới"],[3,26450505,26450530,"Mười ngày bế quan trở lại đội chịu đòn ép"],[4,26450531,26450531,"Liên hoàn ngắt chiêu tính kế hạ Liễu Nhị Long"],[5,26450531,26450531,"Vào doanh trại nhận thêm lời mời từ tông môn"],[6,26450601,26450601,"Tiểu Vũ thắng năm trận ngày đầu giương oai"],[7,26450601,26450601,"Thái Thản săn Thiên Quân Kiến Vương lấy hoàn thứ tám"],[8,26450602,26450602,"Thân pháp Đường Môn liên tiếp hạ sáu người"],[9,26450602,26450602,"Dung hoàn mất khống chế Đường Tam liều mình che chắn"],[10,26450602,26450605,"Dưỡng thương từ chối gặp đồng đội tiếp tục thắng"]]],["Đại hội Tinh Anh · Màn 6: Phượng Hoàng dương uy, Lôi Đình kịch chiến",26450606,26450612,[[1,26450606,26450606,"Phượng Hoàng liên tiếp đánh bại cả đội Thực Vật"],[2,26450606,26450606,"Hoá giải nụ hôn hiểu lầm bày tỏ thật lòng"],[3,26450607,26450611,"Tiếp tục thắng trận lại đánh bại Thiên Thuỷ"],[4,26450612,26450612,"Đội hình dự bị tiêu hao tiền quân Lôi Đình"],[5,26450612,26450612,"Né tránh làm tiêu hao Lôi Ưng trên không trung"],[6,26450612,26450612,"Vượt qua lưới sét rồi chịu khoá lôi hoàn nhận bại"],[7,26450612,26450612,"Bạch Hổ phá khoá hoàn nghênh chiến Lôi Long"],[8,26450612,26450612,"Bạch Hổ thắng Lôi Long chuẩn bị đại chiến Thần Phong"]]],["Đại hội Tinh Anh · Màn 7: Hắc chuỳ phá gió, tới thành gặp phục kích",26450612,26450629,[[1,26450612,26450612,"Nơi dưỡng thương thẳng thắn thừa nhận hôn ước"],[2,26450613,26450613,"Hạo Thiên Chuỳ phá giải liên trảm trên không"],[3,26450614,26450627,"Toàn thắng vượt vòng loại lên đường tới Võ Hồn Thành"],[4,26450628,26450628,"Bị phục kích hẻm núi dùng ám khí phá vây"],[5,26450628,26450628,"Tiên thảo tạm thời hoá giải sát cơ Phong Hào"],[6,26450628,26450628,"Kiếm Độc liên thủ đẩy lui Cúc Quỷ Đấu La"],[7,26450628,26450628,"Từ chối bỏ cuộc né tránh vào Thất Bảo Lưu Ly Tông"],[8,26450629,26450629,"Cầu phương pháp tái ngộ biến thành tuyệt tình"]]],["Chung kết Võ Hồn Thành · Màn 1: Tử cục Tinh La, Thất Quái cùng phá",26450629,26450719,[[1,26450629,26450707,"Tăng viện hộ tống an toàn tiến vào thánh thành"],[2,26450630,26450630,"Các trưởng lão định kế diệt trừ mầm hoạ trên sàn đấu"],[3,26450709,26450709,"Thầy trò đoàn tụ sắp xếp lại trận chung kết"],[4,26450710,26450710,"Thần Phong cùng Sí Hỏa bí mật hợp đội"],[5,26450710,26450712,"Liên tục bắt thăm miễn đấu liên đội Phong Hỏa lộ diện"],[6,26450714,26450714,"Đứng trước huynh tỷ nói rõ cục diện sinh tử"],[7,26450714,26450714,"Sử Lai Khắc Thất Quái bộc phát đánh bại Tinh La"],[8,26450714,26450714,"Yêu Mị áp đảo tuyệt đối Hoàng Đấu"],[9,26450714,26450714,"Hoàng tử mời đệ đệ cùng quay về Tinh La"],[10,26450716,26450719,"Tam cường thăng hạng tĩnh tâm chờ trận chung cuộc"]]],["Chung kết Võ Hồn Thành · Màn 2: Tam cường tranh trước, chân thân phá cục",26450720,26450720,[[1,26450720,26450720,"Giáo Hoàng đích thân thị chúng ba khối hồn cốt"],[2,26450720,26450720,"Nhìn thấu chiêu trò lần lượt bỏ cuộc nhường vé"],[3,26450720,26450720,"Thất Quái hợp lực đánh lui liên đội Phong Hỏa"],[4,26450720,26450720,"Cấm dùng võ hồn chân thân tìm cách phá Yêu Mị"],[5,26450720,26450720,"Giáo Hoàng phá trận nhưng vẫn bảo vệ người cũ"]]],["Chung kết Võ Hồn Thành · Màn 3: Lật ngược đoạt quán quân, thân phận chấn động",26450721,26500720,[[1,26450721,26450721,"Viện trưởng tiễn đưa chung kết bước vào sương mù"],[2,26450721,26450721,"Bát Chu Mâu gãy vụn cản phá Viên Nguyệt"],[3,26450721,26450721,"Bức Dực Toàn Doanh nghịch chuyển đoạt quán quân"],[4,26450721,26450721,"Nhận hồn cốt từ chối chiêu mộ rồi chia phần"],[5,26450721,26450721,"Hồn thú lộ hình đồng bạn đồng tâm che chắn"],[6,26450721,26450721,"Đường Hạo đập Giáo Hoàng Điện bị thương cứu con"],[7,26450721,26450721,"Tốt nghiệp chia đường hẹn ước năm năm tái ngộ"],[8,26450721,26450721,"Đêm từ biệt Tiểu Vũ hai cha con nhận nhau"],[9,26450721,26500720,"Đế quốc trọng thưởng mở rộng quy mô học viện"]]],["Sát Lục Chi Đô · Màn 1: Ly biệt vào cốc, phong hồn rèn luyện",26450722,26500806,[[1,26450722,26450805,"Nửa tháng bôn ba tiến vào thung lũng thác nước"],[2,26450722,26450722,"Môn quy vạch trần ước hẹn mười năm rời đi"],[3,26450805,26450807,"Trí tuệ nhập cốt lam đồng bóp nát cự thạch"],[4,26450807,26450807,"Thần quang sơ thành phong toả hồn lực vào thác nước"],[5,26450807,26451106,"Ba tháng vung thiết chuỳ cuộn ngược dòng thác"],[6,26450807,26500806,"Mượn thuấn di nối tiếp Loạn Phách Phong"],[7,26451106,26460805,"Chín tháng rèn mộc chuỳ luyện hết xảo lực"],[8,26460327,26460327,"Khúc trấn hải kinh sợ đẩy lui đàn ma kình"],[9,26460721,26460721,"Na Na cầu hiểm nhận thêm đầu cốt từ sư phụ"]]],["Sát Lục Chi Đô · Màn 2: Thác cạn hoàng tỉnh, bước vào Sát Đô",26460805,26480831,[[1,26460805,26460811,"Giải phong bảy ngày đả thông kinh mạch đạt cấp năm mươi"],[2,26460811,26470803,"Thêm một năm khổ luyện vung chuỳ chặt đứt thác nước"],[3,26470803,26470808,"Toả sát khí thị uy chuyển hướng tới rừng rậm cổ thụ"],[4,26470808,26470817,"Lam Ngân Hoàng thức tỉnh ngưng tụ hồn hoàn thứ năm"],[5,26470817,26470817,"Thương cũ tái phát ngã gục cha con giành giật sự sống"],[6,26470818,26470901,"Phá tan quán rượu sát cục mở lối vào thành"],[7,26470901,26470901,"Mang số hiệu vào thành gặp lại cừu địch cũ"],[8,26470901,26480831,"Một năm tử chiến xưng danh Tu La Vương"]]],["Sát Lục Chi Đô · Màn 3: Trăm trận toàn thắng, kết minh lại xông huyết lộ",26480826,26501126,[[1,26480826,26480826,"Cứu mạng chốn hoang dã kết nghĩa làm huynh đệ"],[2,26480901,26480901,"Bối cảnh Sát Thần ngăn chặn mọi mưu toan ám toán"],[3,26480901,26490820,"Chín mươi chín trận thắng kết minh giải độc"],[4,26481127,26501126,"Hai năm phong cốc khổ luyện đột phá cảnh giới"],[5,26490823,26490823,"Cùng trăm trận thắng từ chối phong tước bước lên huyết lộ"],[6,26490823,26490823,"Chung một sợi dây Lam Ngân Lĩnh Vực cản huyết bức"],[7,26490823,26490823,"Đứt đường tiếp ứng hợp lực đánh bại Bức Vương"],[8,26490823,26490823,"Cửu cửu quy nhất đoạt lấy nội đan cự xà"]]],["Sát Lục Chi Đô · Màn 4: Từ huyết hồ trở về, Nguyệt Hiên gột tâm",26490823,26500901,[[1,26490823,26490823,"Cõng theo đồng bạn vượt qua huyết hồ mênh mông"],[2,26490823,26490823,"Cùng đoạt Sát Thần Lĩnh Vực mỗi người một ngả"],[3,26490823,26490823,"Trưởng lão đón về vị Sát Thần thất ý"],[4,26490902,26490902,"Đến Nguyệt Hiên gặp cô cô thu liễm sát khí"],[5,26490902,26500901,"Tiếng thụ cầm gột rửa hết sát khí phù phiếm"],[6,26490912,26490912,"Tự phế hai hồn cốt trả hết nợ tông môn"],[7,26500302,26500302,"Tạm rời Nguyệt Hiên báo bình an với ân sư"],[8,26500325,26500325,"Thiếu niên không hồn lực rời đảo đi hành y"]]],["Sát Lục Chi Đô · Màn 5: Lại săn hồn, về cốc biết người thân",26500713,26500925,[[1,26500713,26500715,"Chẩn đoán độc hỗn hợp âm thầm bảo vệ hoàng đế"],[2,26500823,26500823,"Máu độc phản phệ Sát Lục Chi Đô sụp đổ"],[3,26500826,26500925,"Rừng băng đuổi thú thức tỉnh hồn hoàn thứ sáu"],[4,26500827,26500827,"Lập thánh nữ khởi động lại Thợ Săn Hồn Lệnh"],[5,26500901,26500903,"Từ biệt cô cô về cốc bàng hoàng thấy cha tàn phế"],[6,26500903,26500903,"Trong sơn động Lam Ngân Hoàng đáp lại tình mẫu tử"],[7,26500903,26500905,"Hồn cốt của mẹ nhập thể đả thông toàn bộ bát mạch"],[8,26500906,26500919,"Dời mẹ về Lưỡng Nghi Nhãn luyện dược an ủi cha"]]],["Trở về Hạo Thiên · Màn 1: Trả cốt về tông, lập ước Thiết Sách",26500922,26500925,[[1,26500922,26500922,"Về tông vượt xích sắt bay người cứu đồng môn"],[2,26500922,26500922,"Trả hồn cốt về tông diện kiến đại bá"],[3,26500922,26500923,"Đêm nghe bất đồng sớm mai bước vào hội nghị"],[4,26500923,26500923,"Tên mẹ bị sỉ nhục xin chiến với đồng môn"],[5,26500923,26500923,"Thu thế kim thương đánh bại Đường Hổ"],[6,26500923,26500923,"Định cược trên xích sắt công khai hồn cốt tông môn"],[7,26500923,26500923,"Đường Tam nhận thua vượt giới hạn đổi lấy cơ hội nhận tổ quy tông"],[8,26500925,26500925,"Áo Tư Tạp dùng ảo cảnh tập kích diệt đội đoạt hồn cốt"]]],["Trở về Hạo Thiên · Màn 2: Năm năm trùng tụ, tông môn biến cố",26500926,26500928,[[1,26500926,26500926,"Bốn quái Sử Lai Khắc tái ngộ trước cổng trường sau năm năm"],[2,26500926,26500926,"Đường Tam dùng Lam Ngân Thảo vây bạn để chứng minh thân phận"],[3,26500926,26500926,"Thầy trò ôn lại chuyện cũ và hẹn ngày biểu diễn giao hữu"],[4,26500927,26500927,"Năm quái đeo mặt nạ xanh nghênh chiến hai vị viện trưởng"],[5,26500927,26500927,"Năm quái Sử Lai Khắc liên thủ đấu ngang sức hai vị viện trưởng"],[6,26500927,26500928,"Mọi người định ngày hội ngộ sau năm năm rồi chia tay"],[7,26500927,26500927,"Đội tuần tra hi sinh báo động cứu nguy Thất Bảo Lưu Ly Tông"],[8,26500927,26500927,"Lam Điện Bá Vương Long Tông bị tiêu diệt và tộc trưởng tử trận"]]],["Trở về Hạo Thiên · Màn 3: Chôn cốt lập thệ, một mình tìm Vũ",26500928,26501029,[[1,26500928,26500928,"Tin tông môn sụp đổ xin viện trợ cắt đứt cuộc tương phùng"],[2,26500928,26501001,"Đại Sư về tông môn chôn cất phụ thân và lập lời thề"],[3,26500929,26500929,"Bỉ Bỉ Đông kiểm điểm tổn thất sau huyết chiến rồi chuyển hướng thẩm thấu"],[4,26500930,26500930,"Tiểu Vũ đứng bên hồ Tinh Đấu nhớ người xưa và cảnh giác"],[5,26500930,26501029,"Bọn Bất Lạc mượn quân trang trấn lột khách qua trạm gác"],[6,26501001,26501001,"Tuyết Dạ Đại Đế cùng Đại Sư nén thù bàn kế liên minh"],[7,26501001,26501001,"Đường Tam một mình vào Tinh Đấu Đại Sâm Lâm dựng nhà cỏ"],[8,26501001,26501001,"Đường Tam mượn danh Đường Ngân trà trộn vào đội săn thú của Võ Hồn Điện"]]],["Trở về Hạo Thiên · Màn 4: Song Vương bị vây, huyết tế cứu tình",26501002,26501008,[[1,26501002,26501002,"Đường Tam thăm dò hồn thú bị phản phệ nhưng che giấu được địch ý"],[2,26501002,26501002,"Nhị Minh và Đại Minh áp đảo quân địch nhưng trúng định thân"],[3,26501002,26501002,"Đường Tam tập kích cứu Tiểu Vũ và đôi bên nhận ra nhau"],[4,26501002,26501002,"Đường Tam và Tiểu Vũ phối hợp tiêu diệt nhóm Hồn Thánh truy đuổi"],[5,26501002,26501002,"Nhân Diện Ma Chu chặn đường khiến cả hai lại rơi vào vòng vây"],[6,26501002,26501002,"Đường Tam xả thân tước hồn cốt để mở đường sống cho Tiểu Vũ"],[7,26501002,26501002,"Tiểu Vũ hiến tế linh hồn và sinh mệnh để cứu sống Đường Tam"],[8,26501002,26501002,"Huyết mạch kinh động khiến A Ngân cảm nhận được bi kịch tái diễn"],[9,26501002,26501008,"Đường Tam dùng tiên thảo giữ mạng cho Tiểu Vũ rồi hôn mê bảy ngày"],[10,26501003,26501005,"Tông môn ép sáp nhập khiến Phá tộc phải tìm kiếm liên minh"]]],["Trở về Hạo Thiên · Màn 5: Hồi sinh có hy vọng, về trường gặp thầy",26501004,26501015,[[1,26501004,26501006,"Liễu Nhị Long và Phất Lan Đức giúp Đại Sư giảm bớt gánh nặng huấn luyện"],[2,26501008,26501010,"Ba điều kiện hồi sinh giúp Đường Tam thắp lại hy vọng cứu Tiểu Vũ"],[3,26501010,26501010,"Đường Tam truy sát Nhân Diện Ma Chu nuốt hồn cốt ngưng tụ giáp"],[4,26501013,26501013,"Đường Tam chặn ngựa cứu người rồi hội ngộ Độc Cô Bác"],[5,26501013,26501013,"Đường Tam nghe Độc Cô Bác cảnh báo ở quán trà rồi trở về tìm thầy"],[6,26501013,26501013,"Đường Tam đeo phụ trọng thay Đại Sư khuất phục các Hồn Sư"],[7,26501013,26501013,"Thầy trò cùng bi thống và Đường Tam cứu Đại Sư ngất xỉu"],[8,26501013,26501015,"Đường Tam củng cố tu vi và cùng Đại Sư kiểm tra hồn giáp"],[9,26501013,26501015,"Áo Tư Tạp trở về tìm Ninh Vinh Vinh và âm thầm chờ ngoài cổng"],[10,26501014,26501014,"Hồ Liệt Na săn thú thất bại trở về bị Bỉ Bỉ Đông phạt diện bích"]]],["Đường Môn dị giới · Màn 1: Nhận lại người yêu, lập chí Đường Môn",26501015,26501031,[[1,26501015,26501015,"Đại Sư và Đường Tam bàn kế lập Đường Môn rồi chiêu mộ đồng đội"],[2,26501015,26501015,"Đôi bên giao đấu nhầm rồi nhận ra nhau và khuyên trân trọng duyên phận"],[3,26501015,26501015,"Áo Tư Tạp tháo nón tái ngộ và ôm chầm lấy Ninh Vinh Vinh"],[4,26501015,26501015,"Đường Tam đàm đạo bí mật và nhận sự tài trợ từ Thất Bảo Lưu Ly Tông"],[5,26501015,26501015,"Áo Tư Tạp dùng ảo cảnh thử chiến giành được sự công nhận"],[6,26501016,26501016,"Lực tộc quy phụ Đường Môn và dâng tặng phủ đệ cùng thợ rèn"],[7,26501016,26501017,"Đường Tam hẹn bạn đồng hành và tạm hoãn lễ khai trương Đường Môn"],[8,26501017,26501031,"Đường Tam cùng Thái Thản bàn về ám khí trên xe và hẹn giữ Đường Môn"]]],["Đường Môn dị giới · Màn 2: Xa tới tứ tộc, Ngự tộc gia nhập Đường Môn",26501027,26501126,[[1,26501027,26501126,"Bốn học viện nguyên tố cự tuyệt sáp nhập rồi cùng dời về kinh đô"],[2,26501027,26501126,"Thất Bảo Lưu Ly Tông xây trú địa mới trong hoàng cung và bí mật chừa đường lui"],[3,26501031,26501031,"Nhóm Đường Tam đánh lui quân thủ ải tha mạng để vượt biên giới"],[4,26501101,26501101,"Đường Tam dùng ba quyền phá phòng ngự hoá giải ân oán cũ của Ngưu Cao"],[5,26501101,26501101,"Đường Tam lộ hồn hoàn và thử nỏ thần giành trọn niềm tin của Ngự tộc"],[6,26501101,26501101,"Ngưu Cao từ chối Tượng Giáp Tông sáp nhập và đưa toàn tộc vào Đường Môn"],[7,26501102,26501102,"Đường Tam cá cược về nỏ và dùng thân pháp đánh bại Bạch Trầm Hương"],[8,26501102,26501102,"Đường Tam lập cược toàn tộc nghênh chiến tốc độ thuần túy của Bạch Hạc"]]],["Đường Môn dị giới · Màn 3: Cậu ông nhận thân, phá thương hợp lưu",26501102,26501127,[[1,26501102,26501102,"Thấy hư ảnh Tiểu Vũ xuất hiện Đường Tam chủ động dừng cuộc đánh cược"],[2,26501102,26501102,"Đường Tam thẳng thắn nói rõ danh tính phụ thân và hẹn cùng tiến lui"],[3,26501103,26501103,"Bạch Hạc tặng huyết sâm giúp thỏ con Tiểu Vũ xuất hiện dị biến"],[4,26501103,26501103,"Dương Vô Địch ép rời đi khiến Đường Tam dùng phép khích tướng lập cược"],[5,26501103,26501103,"Đường Tam xả thân phá thương và hồn ảnh Tiểu Vũ xuất hiện định đoạt thắng bại"],[6,26501103,26501103,"Nhờ hai loại tiên dược mà Tiểu Vũ lấy lại thân thể nhân hình trở về"],[7,26501103,26501103,"Đường Tam tặng U Hương Khỉ La Tiên Phẩm giúp bốn đơn thuộc tính gia tộc quy phục"],[8,26501104,26501127,"Ngự tộc di dời gia quyến về kinh đô Đường Tam chăm sóc Tiểu Vũ suốt dọc đường"]]],["Đường Môn dị giới · Màn 4: Bạn cũ tranh viện, chỉnh bị mua sắm",26501127,26510102,[[1,26501127,26501127,"Đường Tam ba lần phá giải liên trảm một mình đánh bại Phong Tiếu Thiên"],[2,26501127,26501127,"Đường Tam từ chối nhượng quyền quản lý trường và chờ viện trưởng quyết định"],[3,26501127,26501203,"Thất Bảo Lưu Ly Tông cấp tiền bảo hộ trường và Đường Môn chuẩn bị mua sắm kim loại"],[4,26501127,26501127,"Hai vị Phong Hào Đấu La toạ trấn giúp bốn học viện nguyên tố sáp nhập"],[5,26501127,26501127,"Đường Tam dùng hai bình ôn ngọc mang theo suối nguồn Băng Hỏa Lưỡng Nghi Nhãn"],[6,26501202,26501202,"Hiệp hội thợ rèn bị Võ Hồn Điện quấy rối và thợ đúc bị thương"],[7,26501203,26510102,"Nhóm Đường Tam đến Canh Tân Thành vạch trần giáp rèn giả mạo"],[8,26501221,26510101,"Võ Hồn Điện đoạt được nỏ thần nhưng tháo ra làm hỏng không thể phục nguyên"]]],["Đường Môn dị giới · Màn 5: Thần Tượng gia nhập, mang bảo vật về thành",26501228,26510128,[[1,26501228,26510127,"Hỗn hợp kịch độc biến đổi sáu lần đẩy Tuyết Dạ Đại Đế cận kề cái chết"],[2,26510102,26510102,"Chiếc nỏ bị tháo hỏng mở đường cho Thần Tượng Lâu Cao gia nhập Đường Môn"],[3,26510102,26510102,"Đường Tam chốt mua kim loại và mượn lệnh bài đẩy lui giám mục Mạch Nhĩ Tư"],[4,26510103,26510103,"Đường Tam giám định bảo vật liên tiếp thu được các loại khoáng thạch đỉnh cấp"],[5,26510103,26510103,"Bị chèn ép tại buổi đấu giá nhóm Đường Tam hẹn nhau đoạt lại thần khí"],[6,26510103,26510104,"Nhóm Đường Tam diệt chi nhánh Võ Hồn Điện trong đêm rồi mang kim loại trở về"],[7,26510104,26510128,"Đường Tam chia nhuyễn giáp cho đồng đội và cùng Lâu Cao nghiên cứu ám khí"],[8,26510128,26510128,"Năm đường phân chia chức vụ giúp Đường Môn chính thức đi vào vận hành"]]],["Đường Môn dị giới · Màn 6: Bệnh đế nguy kịch, vạch mặt thái tử",26510128,26510128,[[1,26510128,26510128,"Đường Tam về trường thỉnh giáo thì bất ngờ nghe tin Tuyết Dạ Đại Đế nguy kịch"],[2,26510128,26510128,"Đường Tam mời đường chủ Dược Đường cùng vào hoàng cung cứu giá"],[3,26510128,26510128,"Ba sơ hở vạch trần âm mưu ép cung của Tuyết Thanh Hà"],[4,26510128,26510128,"Phá Hồn Thương của Dương Vô Địch liên thủ đánh lui hai vị Phong Hào Đấu La"],[5,26510128,26510128,"Đường Tam giả vờ ra điều kiện để dò xét chân thân của kẻ địch"],[6,26510128,26510128,"Lĩnh vực Thiên Sứ thanh tẩy vây khốn Đường Tam"],[7,26510128,26510128,"Tám mươi mốt chuỳ của Đường Tam đập nát lĩnh vực Thiên Sứ"],[8,26510128,26510128,"Tiểu Vũ tạm thời thức tỉnh ôm chặt bảo vệ Đường Tam"]]],["Đường Môn dị giới · Màn 7: Hộ đế phá vây, loạn quân tan rã",26510128,26510128,[[1,26510128,26510128,"Hoàng Kim Thánh Long xuất hiện giải cứu nhóm Đường Tam kiệt sức"],[2,26510128,26510128,"Dương Vô Địch nhận ra bảy loại kịch độc rồi hộ tống hoàng đế phá vây"],[3,26510128,26510128,"Mất đi hoàng đế khiến Thiên Nhận Tuyết hạ lệnh tiêu diệt tông môn"],[4,26510128,26510128,"Đường Môn và Thất Bảo Lưu Ly Tông hợp lực tiêu diệt quân giám sát"],[5,26510128,26510128,"Mọi người chờ hoàng đế giải độc và bàn luận về Thiên Sứ Thần Trang"],[6,26510128,26510128,"Kiếm Đấu La độc cánh tay vạch rõ chênh lệch nơi đỉnh phong"],[7,26510128,26510128,"Tuyết Dạ Đại Đế tỉnh lại phản công thì trong viện chỉ còn xác chết"],[8,26510128,26510128,"Thiên Nhận Tuyết rút khỏi Thiên Đấu mưu tính hấp thu Thiên Sứ hồn cốt"]]],["Đường Môn dị giới · Màn 8: Cùng ra hải đảo, giao phó tông môn",26510202,26510524,[[1,26510202,26510202,"Sau khi dẹp loạn hai thầy trò Đường Tam bàn về Hải Thần Đảo"],[2,26510202,26510202,"Sử Lai Khắc Thất Quái quyết định cùng nhau xuất phát đến Hải Thần Đảo"],[3,26510202,26510202,"Bạch Trầm Hương cự tuyệt hôn sự và Đường Tam bảo vệ ý nguyện của nàng"],[4,26510202,26510202,"Bốn vị đường chủ nhận uỷ thác ở lại trấn thủ Đường Môn"],[5,26510202,26510202,"Nguồn gốc thất thải kịch độc gợi lại tình thân giữa Dương Vô Địch và Bạch Hạc"],[6,26510204,26510303,"Đường Tam dung hợp trăm ám khí luyện thành tuyệt kỹ Nhất Khí Hoá Cửu Bách"],[7,26510205,26510205,"Hai mẹ con Bỉ Bỉ Đông đoạn tuyệt và Thiên Đạo Lưu từ chối chia sẻ quyền lực"],[8,26510206,26510524,"Thiên Nhận Tuyết tĩnh tâm một trăm linh tám ngày nhận được Thiên Sứ Cửu Khảo"],[9,26510207,26510216,"Đường Tam về tông môn gửi gắm Thần Tượng và được Đường Khiếu truyền thụ chuỳ pháp"]]],["Đường Môn dị giới · Màn 9: Đính hôn trước mặt mẹ, bái sư nhận bảo",26510216,26510222,[[1,26510216,26510216,"A Ngân chứng kiến lễ đính hôn của Đường Tam và Tiểu Vũ"],[2,26510216,26510216,"Ninh Phong Trí đồng ý để con gái Ninh Vinh Vinh ra khơi rèn luyện"],[3,26510217,26510219,"Đái Mộc Bạch xin hoàng đế Tinh La rồi cùng Chu Trúc Thanh đến ước hẹn"],[4,26510219,26510219,"Các bạn Sử Lai Khắc trùng phùng chung lòng căm thù Võ Hồn Điện"],[5,26510219,26510219,"Thất Sát Kiếm của Trần Tâm nghiền nát chiến trận sáu quái Sử Lai Khắc"],[6,26510219,26510221,"Sau ba ngày tĩnh tu Phượng Hoàng của Mã Hồng Tuấn lại thăng giai"],[7,26510221,26510221,"Tuyết Băng bái sư và Đường Tam được phong Lam Hạo Vương nhận quốc bảo"],[8,26510221,26510222,"Hãn Hải Càn Khôn Tráo nhận máu nhận chủ và truyền thụ bốn thần kỹ trong đêm"]]],["Đường Môn dị giới · Màn 10: Tây hành gặp sói, tới hải thành",26510222,26510308,[[1,26510222,26510223,"Đêm đầu tiên hành trình về phía tây Mã Hồng Tuấn và Bạch Trầm Hương hoá giải hiểu lầm"],[2,26510222,26510222,"Ẩn thân trong Hãn Hải Càn Khôn Tráo bay ba nhịp thở tiêu hao nửa phần hồn lực"],[3,26510304,26510304,"Thảm án ngoài thôn dẫn tới việc bầy Lang Đạo vây giết nhóm Đường Tam"],[4,26510304,26510304,"Ám khí Nhất Khí Hoá Cửu Bách phá tan vòng vây giết của bầy Lang Đạo"],[5,26510304,26510304,"Hồn cốt của Lang Đạo đầu lĩnh được trao cho Bạch Hổ Đái Mộc Bạch"],[6,26510304,26510304,"Bạch Trầm Hương nhẫn nhịn hơi nóng khâu vết thương nặng cho Mã Hồng Tuấn"],[7,26510304,26510308,"Hấp thu hồn cốt lành lặn thương thế cả đoàn tiến vào Hãn Hải Thành"]]],["Hải Thần Đảo · Màn 1: Thử nước chuẩn bị ra khơi, hải tặc dụ kình",26510308,26510311,[[1,26510308,26510308,"Chuẩn bị ra khơi bảy quái vào đại đấu hồn trường thử sức với Hải Hồn Sư"],[2,26510308,26510308,"Mã Hồng Tuấn và Bạch Trầm Hương phối hợp suýt phá giải thuỷ long quyển"],[3,26510308,26510308,"Mua Long Uyên Đĩnh và bàn tính hải chiến"],[4,26510309,26510310,"Tàu Hải Ma nhổ neo cả nhóm bắt đầu say sóng"],[5,26510310,26510310,"Đêm trên biển nhắc lại lời hẹn hồi sinh"],[6,26510311,26510311,"Vạch trần mê dược và giữ lại ba tên hải tặc"],[7,26510311,26510311,"Thuyền trưởng mất con dẫn tàu vào vùng Ma Kình"],[8,26510311,26510311,"Kim thân hộ trận nhưng U Minh Bạch Hổ vẫn vỡ tan"],[9,26510311,26510311,"Chu mâu nuốt kình mở đường sống cho đồng đội"]]],["Hải Thần Đảo · Màn 2: Thất lạc được cứu, trùng tụ trên đảo",26510311,26510327,[[1,26510311,26510318,"Hư ảnh Hãn Hải đẩy lui kình thú cứu Đường Tam"],[2,26510311,26510321,"Mười ngày trôi dạt cùng diệt xà rồi trúng độc"],[3,26510318,26510321,"Bát Chu Mâu chứa kình lực và được Cát Tường cứu mạng"],[4,26510322,26510325,"Thần y chăm sóc giúp Đường Tam hoá giải dị năng"],[5,26510325,26510326,"Cát Tường bái sư được đúc cơ dù không có hồn lực"],[6,26510326,26510326,"Thấy đồng đội bị trói bèn giận dữ bắt đoàn trưởng"],[7,26510326,26510326,"Dùng Liệt Dương Xà đan giải trừ hàn độc"],[8,26510326,26510327,"Thắng cược chủ tớ giữa trùng vây ngàn hải tặc"]]],["Hải Thần Đảo · Màn 3: Từ biệt Cát Tường, lên đảo nhận khảo",26510327,26550613,[[1,26510327,26510327,"Cát Tường ra sức khuyên can khảo nghiệm Hải Thần"],[2,26510327,26510329,"Dưỡng thương ba ngày truyền tuyệt học rồi từ biệt"],[3,26510330,26510331,"Thuyền buồm tím đưa tới biển cá mập rồi chia tay"],[4,26510330,26550613,"Ở lại đảo khổ luyện phi đao đạt tới viên dung"],[5,26510331,26510331,"Thuyền gãy mái chèo đổi hướng lặn xuống đáy biển"],[6,26510331,26510331,"Vượt qua đàn cá mập an toàn đặt chân lên Hải Thần Đảo"],[7,26510331,26510331,"Mỗi người trổ tài vượt sóng bước lên thánh đài"],[8,26510331,26510331,"Đái Mộc Bạch nhận Hắc cấp Lục khảo"]]],["Hải Thần Đảo · Màn 4: Cửu khảo giáng lâm, sơ thám thần giai",26510331,26510331,[[1,26510331,26510331,"Ninh Vinh Vinh nhận Hồng cấp Thất khảo kinh động thần điện"],[2,26510331,26510331,"Hoàng cấp nhất khảo một nụ hôn gắn kết Bạch Trầm Hương và Mã Hồng Tuấn"],[3,26510331,26510331,"Tam Xoa Kích hiện thế giáng xuống Hải Thần Cửu khảo"],[4,26510331,26510331,"Hỏi rõ bậc thang rồi đến cấm địa giúp Bạch Trầm Hương"],[5,26510331,26510331,"Bậc năm mươi lăm thăm dò áp lực phản chấn"],[6,26510331,26510331,"Tiểu Vũ bước lên thềm trách chàng bỏ nàng lại cõi chết"],[7,26510331,26510331,"Thất bại trước ảnh tượng ngộ ra cách vượt đệ nhất khảo"],[8,26510331,26510331,"Mã Hồng Tuấn nhận thần ban hồn hoàn thứ sáu lại thử cực hạn"],[9,26510331,26510331,"Ngay trên bậc đầu tiên nghiệm chứng pháp môn tu luyện"]]],["Hải Thần Đảo · Màn 5: Khổ tu thần hoàn, sắp đột phá",26510331,26520330,[[1,26510331,26510331,"Giáo hoàng mật tu thề huỷ diệt căn cơ Thiên Sứ"],[2,26510331,26510629,"Khổ tu ba tháng Lam Ngân Hoàng đột phá cấp bảy mươi"],[3,26510629,26511006,"Máu nhuộm thần ban hồn hoàn hoá sắc đỏ sau trăm ngày"],[4,26511006,26511006,"Lam Ngân chân thân thi triển Sâm La Vạn Tượng"],[5,26511006,26511006,"Vượt qua trăm bậc vẫn lo lắng ba trăm ba mươi ba cấp"],[6,26511006,26520330,"Ngày cuối dốc sức vượt bậc Bạch Trầm Hương nâng cấp khảo hạch"],[7,26520105,26520105,"Tân Thất Tông cùng suy tôn Võ Hồn Điện thống lĩnh"],[8,26520228,26520228,"Đái Mộc Bạch nhận thần ban hồn hoàn đạt bảy vòng"]]],["Hải Thần Đảo · Màn 6: Hợp lực lên đỉnh, lại đón vòng biển",26520330,26550404,[[1,26520330,26520330,"Bốn người hiệp lực vượt qua bậc một trăm lẻ tám"],[2,26520330,26520330,"Cõng tháp vượt bậc Ninh Vinh Vinh được tăng niên hạn hồn hoàn"],[3,26520330,26520330,"Mượn sinh lực khắp núi xông lên bậc ba trăm"],[4,26520330,26520330,"Bát Đoạn Suất cùng Tu La trận cùng nhau vượt ải"],[5,26520330,26520331,"Hai nữ thành Hồn Thánh và vòng biển bị phong toả hồn kỹ"],[6,26520331,26520706,"Tích luỹ ba tháng Áo Tư Tạp đột phá thành Hồn Thánh"],[7,26520405,26550404,"Bỉ Bỉ Đông lập quốc chỉnh quân mở rộng lãnh thổ"],[8,26520721,26520721,"Kim Thương Doanh thể hiện bước nhảy vọt tiếp tế"]]],["Hải Thần Đảo · Màn 7: Luyện chiến biển cá mập, Phượng Hoàng thất thủ",26520721,26530322,[[1,26520721,26520721,"Dùng chuỳ chấn đàn cá thăm dò Ma Hồn Đại Bạch Sa Vương"],[2,26520721,26520721,"Bạch Sa Vương tập kích nhầm và hoàng kim kích ngăn sát phạt"],[3,26520721,26521020,"Ba tháng luyện dưới biển cá mập tôi rèn phối hợp"],[4,26520721,26520721,"Tiểu Bạch chỉ rõ ánh sáng phục hồi linh hồn"],[5,26521020,26521020,"Nuốt Liệt Dương đan mọi người hộ mạch cho Phượng Hoàng"],[6,26521020,26521022,"Thất Thủ Phượng Hoàng phá đan thành hình"],[7,26521023,26530322,"Năm tháng cùng luyện tập quyết định kế tập kích"]]],["Hải Thần Đảo · Màn 8: Phá biển qua ải, sóng dữ rèn thân",26530322,26540622,[[1,26530322,26530322,"Song Phượng thiêu biển ép nước ngưng tụ thành tinh thể"],[2,26530322,26530322,"Bạch Hổ uy hiếp phối hợp chồng chuỳ phá biển"],[3,26530322,26530323,"Cột Trầm Ngân lần đầu hứng chịu sóng dữ"],[4,26530322,26540221,"Một năm tôi luyện sóng dữ rèn thành kỹ năng tá lực"],[5,26540221,26540221,"Hạo Hãn cảnh giới thức tỉnh giúp vượt khảo hạch trước hạn"],[6,26540321,26540323,"Hoàn thành luyện thể tạm biệt sóng dữ Nộ Lãng Tuyệt Cảnh"],[7,26540323,26540622,"Nghỉ ngơi ba tháng ngưng tụ hồn lực chờ đợi đại chiến"],[8,26540531,26540531,"Đại Minh Nhị Minh hợp lực xua đuổi Ám Ma Tà Thần Hổ"]]],["Hải Thần Đảo · Màn 9: Huyết chiến cá mập và kình, Hải Quang sơ thành",26540622,26540624,[[1,26540622,26540622,"Triệu tập đàn cá mập bàn chiến cam kết cùng sinh tử"],[2,26540622,26540622,"Hai người tàng hình cưỡi cá mập lẻn vào lãnh địa hổ kình"],[3,26540622,26540622,"Bắn lén hao mòn bầy hổ kình mở màn cuộc đi săn"],[4,26540622,26540622,"Lĩnh vực Tu La áp chế bầy hổ kình liên quân chiếm ưu thế"],[5,26540622,26540622,"Lưỡng nghi ngăn tự bạo và Hải Thần Chi Quang loé sáng"],[6,26540622,26540624,"Hải Thần Chi Quang trấn áp hồn hoàn giúp hai người thăng cấp"],[7,26540624,26540624,"Dung hợp Tà Ma hồn cốt chuẩn bị đón nhận đệ ngũ khảo"],[8,26540624,26540624,"Hoàn thành Thiên Sứ ngũ khảo rồi lại chịu đòn nặng nề"]]],["Hải Thần Đảo · Màn 10: Tích lực chuẩn bị, mở đầu thất trụ",26540627,26550408,[[1,26540627,26550326,"Hồn kỹ Hổ Kình mới bức lui Tiểu Bạch"],[2,26541113,26541113,"Giáo hoàng dị biến ẩn mình vào sâu trong điện"],[3,26550205,26550205,"Thần Tượng đúc xong tuyệt phẩm lấy thân tuẫn hỏa lò"],[4,26550213,26550402,"Chuẩn bị xong xúc xích cứu mạng suốt bảy tuần"],[5,26550325,26550408,"Nhện độc đuổi rát nửa tháng dồn ép hai Đại Hồn Thú Vương"],[6,26550326,26550326,"Năm quái hợp công bị chia cắt từng người một"],[7,26550326,26550326,"Xếp định thứ tự tương trợ định đoạt bảy trận chiến"]]],["Hải Thần Đảo · Màn 11: Liên chiến thất trụ, người cá bày cục",26550327,26550327,[[1,26550327,26550327,"Lam Ngân Kim Ty phá khiên thắng trận đầu trước Hải Mã"],[2,26550327,26550327,"Áo Tư Tạp sao chép Phượng Hoàng tiếp chiến nhận một nửa khen thưởng"],[3,26550327,26550327,"Ảo vụ chuyển dời uy lực Bạch Hổ bẻ gãy mâu vàng"],[4,26550327,26550327,"Hải quang áp chế Hải Mâu nhanh chóng vượt trụ thứ hai"],[5,26550327,26550327,"Ảo cảnh hiến tế gợi đau thương suýt phạm sát giới"],[6,26550327,26550327,"Phượng Hoàng phá Hải Quỷ liên tiếp vượt bốn trụ"],[7,26550327,26550327,"Bát Chu Mâu thôn phệ cự ly gần áp đảo Hải Tinh"],[8,26550327,26550327,"Mỹ nhân ngư đọc tâm dụ ra đòn mạo hiểm"]]],["Hải Thần Đảo · Màn 12: Chuỳ Long định ước, tế ti sát cục",26550327,26550329,[[1,26550327,26550327,"Phượng Hoàng dụ địch ngược giúp Chu Trúc Thanh vượt khảo hạch"],[2,26550327,26550327,"Trấn Hải Thần Khúc thúc giục đỏ thắm năm hồn hoàn"],[3,26550327,26550327,"Trước Phá Ma định ước dùng chuỳ đấu Hải Long"],[4,26550327,26550327,"Phi chuỳ cùng ám khí bức Hải Long phạm ước"],[5,26550327,26550327,"Đệ lục khảo đổi thành Đại tế ti đích thân ra tay"],[6,26550327,26550329,"Đái Mộc Bạch vì sinh tồn cầu xin ban hồn hoàn"],[7,26550329,26550329,"Vũ yến tản ra tháo chạy va chạm tinh thần kịch liệt"],[8,26550329,26550329,"Kim thân lặn xuống biển ẩn mình trốn lên Thần sơn"]]],["Hải Thần Đảo · Màn 13: Mượn lực thoát thân, thần kích nhận chủ",26550329,26550405,[[1,26550329,26550329,"Dẫn Thất trụ vào cuộc mượn chưởng lực bay khỏi giới hạn"],[2,26550329,26550329,"Nói toạc sát ý hoá giải nguy cục tạm thời"],[3,26550329,26550330,"Tỉnh lại huynh đệ truy hỏi cớ sao mạo hiểm một mình"],[4,26550402,26550402,"Thần điện mở ra con đường truyền thừa Hải Thần"],[5,26550402,26550402,"Đệ thất khảo nắm chặt kích dù bỏng rát không buông tay"],[6,26550402,26550402,"Hải Thần Chi Tâm quy vị thần kích nhận chủ"],[7,26550402,26550402,"Tiểu Vũ truyền máu giữ lại sinh cơ cho Đường Tam"],[8,26550402,26550402,"Cửu Bảo Lưu Ly nhận thần ban lần đầu đạt hồn hoàn đỏ"],[9,26550403,26550403,"Năm năm Bát khảo không từ bỏ hồi sinh Tiểu Vũ"],[10,26550403,26550405,"Cưỡi cá mập về đại lục bịn rịn chia hai ngả"]]],["Hồi sinh trở về · Màn 1: Đế quốc biến cục, giết vương nhận thân",26550405,26550409,[[1,26550405,26550405,"Tại Tây Lỗ hỏi thăm ra tin tức Võ Hồn Đế Quốc"],[2,26550405,26550405,"Đêm tập kích Tây Lỗ lần đầu thử nghiệm thần kích"],[3,26550406,26550408,"Thánh nữ xuất hành điều tra sáu toà thành cấp báo"],[4,26550406,26550408,"Quấy nhiễu sáu thành xong thu lại sát tâm"],[5,26550408,26550408,"Chặn cửa ngầm sát vực cứu người quen cũ"],[6,26550408,26550408,"Thần quang phá tà lại chạm trán trọng kiếm"],[7,26550408,26550408,"Sát Lục Chi Vương nhận thân trao tín vật thủ tịch"],[8,26550408,26550408,"Vạch ranh đoạn tình bàng hoàng nghe tin săn thú"],[9,26550408,26550409,"Lam Ngân dò rừng gấp rút chi viện Song Vương"]]],["Hồi sinh trở về · Màn 2: Song Vương hiến tế, Tiểu Vũ hồi hồn",26550409,26550410,[[1,26550409,26550409,"Thần quang đâm Quỷ Mị chặt đứt Lưỡng Cực Dung Hợp"],[2,26550409,26550409,"Ba lĩnh vực cứu thú phóng kích chặn quân truy đuổi"],[3,26550409,26550409,"Hải Thần lạc ấn đích thân thi triển ba chiêu thức"],[4,26550409,26550409,"Song Vương hiến tế mang lại hồn hoàn thứ chín cho Đường Tam"],[5,26550409,26550409,"Thần quang tôi luyện thân thể bái biệt Song Vương"],[6,26550409,26550409,"Đột phá hấp thu hồn hoàn làm bại lộ Đường Tam"],[7,26550409,26550410,"Về nhà bên Lạc Nhật giãi bày vơi nỗi đau thương"],[8,26550410,26550410,"Trả hoàn hoàn hồn giúp Tiểu Vũ phục sinh"]]],["Hồi sinh trở về · Màn 3: Hai nơi quyết biệt, cha mẹ hồi sinh",26550410,26550601,[[1,26550410,26550531,"Song Vương tạ thế Tà Hổ lén về rừng"],[2,26550410,26550601,"Thừa dịp Song Vương mất Kiến Hoàng chiếm hồ"],[3,26550411,26550413,"Thần quang tu tâm định lại hôn ước"],[4,26550411,26550413,"Ba ngày trùng phùng Đường Thần lưu di nguyện"],[5,26550413,26550413,"Tín vật chuỳ tổ giải toả nút thắt lòng cha"],[6,26550413,26550426,"Hải Nạp Bách Xuyên thúc giục mẹ kết kén"],[7,26550413,26550419,"Bảy ngày giữ xác dung nhan Ba Tái Tây già đi"],[8,26550426,26550426,"Phục sinh tản bộ gặp Địa Huyệt Ma Chu tập kích"],[9,26550426,26550426,"Mượn kích giết địch bổ sung lại lồng giam"]]],["Hồi sinh trở về · Màn 4: Trở về tông môn, rửa oan cho cha",26550427,26550507,[[1,26550427,26550429,"Ba ngày bổ sung hoàn nguỵ trang thành hình"],[2,26550429,26550502,"Lam Ngân Hoàng trùng sinh một nhà ôm nhau"],[3,26550503,26550503,"Về tông môn Đường Hạo bị chặn ngoài cửa"],[4,26550503,26550503,"Đòi công đạo cho cha ba lần lui Thất trưởng lão"],[5,26550503,26550503,"Liên tục thần khống chiêu phục ngũ đại trưởng lão"],[6,26550503,26550503,"Hạo Thiên Lệnh xuất thế vì cha chính danh"],[7,26550503,26550505,"Huynh đệ đón về quỳ trước mộ ba ngày"],[8,26550505,26550505,"Di vật thợ rèn buồn định kế xuất sơn"],[9,26550505,26550505,"Thần quang nối xương đả thông bát mạch cho cha"],[10,26550505,26550507,"Hạo Thiên trở lại cấp chín mươi sáu"]]],["Thánh chiến Gia Lăng Quan · Màn 1: Đế Sư về quân, lo giữ đường lương",26550506,26550516,[[1,26550506,26550506,"Đường Môn cấp báo đại quân xuất chinh"],[2,26550506,26550508,"Hú dài đột phá hội ngộ Đế Sư"],[3,26550508,26550508,"Nữ hoàng về đô triệu tông môn nghênh chiến"],[4,26550508,26550508,"Trước ba quân trao quyền Đế Sư"],[5,26550508,26550508,"Hai tông hoá giải hiềm khích bàn truyền ngôi"],[6,26550508,26550508,"Kiểm duyệt quân đoàn ám khí Đường Môn"],[7,26550508,26550508,"Hội nghị quân sự chuyển sang giữ đường lương"],[8,26550509,26550509,"Trước khi hộ lương chia tặng hồn cốt"],[9,26550509,26550516,"Bỏ qua trinh sát chờ chặn quân cướp lương"]]],["Thánh chiến Gia Lăng Quan · Màn 2: Chặn lương phá địch, đại quân sơ thắng",26550516,26550530,[[1,26550516,26550516,"Thanh Long song kỹ diệt trừ Nguyệt Quan"],[2,26550516,26550516,"Mười đạo chặn lương đều bị bẻ gãy"],[3,26550516,26550530,"Vạn người rèn chuỳ Lực Đường vận chuyển trận"],[4,26550517,26550517,"Du kỵ dụ Thánh Long Quân rời thành"],[5,26550517,26550517,"Thần kích liên trảm hai đại tông chủ"],[6,26550517,26550517,"Bảo tháp tự thủ tương trợ tám người"],[7,26550517,26550517,"Kiếm mở phòng tuyến nỏ tiễn tề phát"],[8,26550517,26550517,"Quần khống giành thời cơ đổi thương tích"]]],["Thánh chiến Gia Lăng Quan · Màn 3: Bị thương lui địch, lại mưu công quan",26550517,26550526,[[1,26550517,26550517,"Kéo theo Ma Hùng đỡ đòn cứu Đường Tam"],[2,26550517,26550517,"Tu La Ma Quang đoạt lại thần kích"],[3,26550517,26550519,"Sau đại thắng bị khốn trước kiên quan"],[4,26550519,26550519,"Định kế bay qua tường thành phá ải"],[5,26550526,26550526,"Hồ Liệt Na lâm nguy chỉ huy thủ quan"]]],["Thánh chiến Gia Lăng Quan · Màn 4: Phá cổng gặp viện, chuỳ của cha cứu quân",26550526,26550526,[[1,26550526,26550526,"Phi kích phá cổng dẫn thuỷ công quan"],[2,26550526,26550526,"Thầy trò đối mặt chất vấn chuyện diệt tộc"],[3,26550526,26550526,"Đường Liên xuất thế huỷ diệt quần thánh"],[4,26550526,26550526,"Tiếng viện binh ép ra tuyệt sát cục"],[5,26550526,26550526,"Hai đạo quân lệnh lỡ mất thời cơ rút lui"],[6,26550526,26550526,"Song cốt phản kích Bàn Long Côn"],[7,26550526,26550526,"Huynh đệ Hạo Thiên kịp thời cứu nguy quân"],[8,26550526,26550526,"Ba chuỳ chấn Kim Ngạc bảo vệ con lui"]]],["Thánh chiến Gia Lăng Quan · Màn 5: Đình binh cầu thần, truyền thừa Thiên Sứ",26550526,26550613,[[1,26550526,26550526,"Sau trận nhận sai bàn định hưu binh"],[2,26550526,26550526,"Mật nghị rời doanh tìm đường thành Hải Thần"],[3,26550526,26550526,"Cha truyền thụ Đại Tu Di Chuỳ pháp"],[4,26550526,26550526,"Sáu đại cung phụng ép lui Nữ hoàng"],[5,26550526,26550528,"Ba ngày chỉnh đốn chia đường ra biển"],[6,26550526,26550613,"Hai quân nghỉ ngơi cố thủ giằng co"]]],["Thánh chiến Gia Lăng Quan · Màn 6: Tổ tế thành thần, săn hồn hoàn trong rừng",26550528,26550531,[[1,26550528,26550528,"Hai ông cháu tiến vào Thiên Sứ Điện"],[2,26550528,26550528,"Ông nội hiến tế khởi động truyền thừa"],[3,26550528,26550528,"Ba tầng chấp niệm vượt qua thần kiếp"],[4,26550531,26550531,"Phá tan chấp niệm thành tựu Thiên Sứ Thần"],[5,26550531,26550531,"Cảm ứng thần uy tiến vào Tinh Đấu"],[6,26550531,26550531,"Tà Hổ bày mưu toan nuốt song địch"],[7,26550531,26550531,"Thân thể ấu thơ dùng nỏ bắn chết Tà Hổ"],[8,26550531,26550531,"Mất hắc châu hấp thu hồn hoàn tỉnh ngộ"]]],["Thánh chiến Gia Lăng Quan · Màn 7: Nuốt nhện săn kiến, Thiên Sứ chặn đường",26550531,26550601,[[1,26550531,26550531,"Liên hoàn kỹ phá giết Nhân Diện Chu Hoàng"],[2,26550531,26550601,"Bát Chu Mâu bước đầu tiến vào thần cấp"],[3,26550601,26550601,"Trọng lực chồng kích thắng trận kéo co"],[4,26550601,26550601,"Thần mâu khắc chế kiến nuốt trọn năng lượng"],[5,26550601,26550601,"Ba hoàn cùng nhập chuỳ tâm thức tỉnh"],[6,26550601,26550601,"Thiên Sứ chiêu hàng Đường Tam cự tuyệt"],[7,26550601,26550601,"Chấn Thần thụ thương đánh mất thần kích"],[8,26550601,26550601,"Thân cỏ nghi binh chạy ra rìa rừng"]]],["Thánh chiến Gia Lăng Quan · Màn 8: Nổ hoàn đánh cược, Quan Âm phá thần",26550602,26550605,[[1,26550602,26550602,"Đánh cược một nén hương đổi lấy ba ngày"],[2,26550602,26550602,"Lam Ngân tạc hoàn chống đỡ nửa chặng"],[3,26550602,26550602,"Ăn xúc xích phục hồi vung Hạo Thiên Chuỳ"],[4,26550602,26550602,"Tu Di liên chuỳ ép Thiên Sứ dùng khiên"],[5,26550602,26550602,"Chồng chuỳ tám mươi mốt phá thần vực"],[6,26550602,26550602,"Quan Âm Lệ xuyên tim thần thắng cược"],[7,26550602,26550602,"Ẩn thân lấy lại kích chặn kẻ truy đuổi"],[8,26550602,26550605,"Chữa kinh mạch thăng cấp vội vã ra biển"]]],["Thánh chiến Gia Lăng Quan · Màn 9: Nhật kiếm truy sát, trùng tụ bên biển",26550605,26550607,[[1,26550605,26550605,"Thái Dương Kiếm trảm Đường Tam độn thổ"],[2,26550605,26550605,"Mượn kiếm bẻ gãy mâu độn thổ chạy trốn"],[3,26550605,26550605,"Xuyên đất dẫn thái dương ép dùng tám hoàn"],[4,26550605,26550605,"Hải Thần thần niệm dốc sức giải cứu"],[5,26550605,26550605,"Trùng tụ bên bờ biển theo cá mập đào tẩu"],[6,26550605,26550605,"Thiên Sứ dừng bên bờ đợi Hải Thần"],[7,26550605,26550605,"Kể rõ ba trận lấy lại niềm tin"],[8,26550605,26550605,"Thận trọng bàn kế săn kình đợi Bạch Sa"],[9,26550605,26550607,"Ba ngày chuẩn bị tới Ma Kình Vực"]]],["Thánh chiến Gia Lăng Quan · Màn 10: Kịch chiến ma kình, hoàn thành tám khảo",26550607,26550613,[[1,26550607,26550607,"Biết Ma Kình triệu năm bám đuôi cắn nuốt"],[2,26550607,26550607,"Cắn nuốt bức Ma Kình ngưng tụ nhân giáp"],[3,26550607,26550607,"Phá sấm liên chuỳ lách mình thoát lưới"],[4,26550607,26550607,"Hộ viện truyền hỏa quyết đấu sáu hoàn"],[5,26550607,26550607,"Thần quang định kình Bồ Đề huỷ diệt"],[6,26550607,26550607,"Chia sẻ năng lượng Tiểu Vũ phá cấp tám mươi"],[7,26550607,26550613,"Bảy ngày tranh cốt hoàn thành khảo hạch thứ tám"],[8,26550613,26550613,"Đầu kình lấy châu để dành đắp thần kích"]]],["Thánh chiến Gia Lăng Quan · Màn 11: Viếng tổ từ tế, bước vào thần điện",26550613,26550613,[[1,26550613,26550613,"Về đảo nghênh tiếp bảy cột trụ ngậm ngùi"],[2,26550613,26550613,"Tin tức tổ phụ tạ thế vạch trần trong điện"],[3,26550613,26550613,"Áp chế Tu La kiên quyết chọn Hải Thần"],[4,26550613,26550613,"Sáu quái lên đài bảy trụ tiễn biệt"],[5,26550613,26550613,"Hiến tế mở cửa bước vào khảo hạch cuối"],[6,26550613,26550613,"Ấn ký xuyên màn chắn đến thần điện chân chính"],[7,26550613,26550613,"Hỏi thần vì người hiến tế nhận chỉ dẫn"],[8,26550613,26550613,"Song thần tranh truyền nhân bàn luận trước sau"]]],["Thánh chiến Gia Lăng Quan · Màn 12: Trải hết thất tình, Hải Thần tái hiện",26550613,26550613,[[1,26550613,26550613,"Tám cánh thức tỉnh cạm bẫy cuồng hỷ"],[2,26550613,26550613,"Đại Minh hộ niệm đè nén kinh nộ"],[3,26550613,26550613,"Nhìn thấu bi thương sợ hãi liền qua hai ải"],[4,26550613,26550613,"Ải ái tình chải tóc tiếng lòng cứu rỗi"],[5,26550613,26550613,"Không theo ác niệm nghiền nát hồn Ma Kình"],[6,26550613,26550613,"Nhận định người yêu cự tuyệt ải dục vọng"],[7,26550613,26550613,"Kình châu đắp tim Hải Thần tái hiện"],[8,26550613,26550613,"Hải Thần trở về sáu quái nhận thưởng"]]],["Thánh chiến Gia Lăng Quan · Màn 13: Thần chiến bên bờ biển, song phụ được chọn",26550613,26550613,[[1,26550613,26550613,"Giao phó đảo cho Hải Long dẫn Tiểu Vũ ứng hẹn"],[2,26550613,26550613,"Song thần giáng lâm chính diện khiêu chiến"],[3,26550613,26550613,"Chân thuỷ phá vỡ hỏa lao thái dương"],[4,26550613,26550613,"Biển xanh vô tận cuốn ngược vạn thái dương"],[5,26550613,26550613,"Giả lệ lui địch để lại hẹn tử chiến"],[6,26550613,26550613,"Thần huyết hộ Áo Tư Tạp đột phá cấp Phong Hào"],[7,26550613,26550613,"Thực Thần chọn Áo Tư Tạp Chu Trúc Thanh thăng giai"],[8,26550613,26550613,"Cửu Thải Thần Nữ giáng lâm giúp giải toả khúc mắc cũ"]]],["Thánh chiến Gia Lăng Quan · Màn 14: Cửu hoàn đủ cả, Thiên Sứ giữ quan",26550613,26550613,[[1,26550613,26550613,"Mã Hồng Tuấn cùng Đái Mộc Bạch hấp thu cửu hoàn định phong hào"],[2,26550613,26550613,"Đường Tam hộ pháp cho Tiểu Vũ dung hợp hai hồn hoàn cuối"],[3,26550613,26550613,"Tu La Ma Kiếm chủ động dung nhập vào cơ thể Tiểu Vũ"],[4,26550613,26550613,"Đường Tam ghé đảo Tử Trân Châu tặng hoàn nhận lại đệ tử"],[5,26550613,26550613,"Thiên Nhận Tuyết hạ xuống Gia Lăng Quan tiếp quản quân lệnh"],[6,26550613,26550613,"Tuyết Băng truyền tin ổn định quân tâm quyết tâm tử thủ"],[7,26550613,26550613,"Hải Thần trợ giúp Áo Tư Tạp chế tạo sáu sợi Kim Cương Tràng"],[8,26550613,26550613,"Tu La Thần dẫn dắt Thực Thần và Cửu Thải Thần Nữ hạ giới"]]],["Thánh chiến Gia Lăng Quan · Màn 15: Hải Thần lâm quân, Thất Quái phá quan",26550614,26550614,[[1,26550614,26550614,"Trăm vạn đại quân xuất trận nghênh đón Hải Thần trở về"],[2,26550614,26550614,"Hải Thần cùng Thiên Thần phát động lĩnh vực rồi vút lên cao không"],[3,26550614,26550614,"Đường Tam dùng Cửu Trọng Điệp Lãng đánh lui Thiên Sứ"],[4,26550614,26550614,"Đái Mộc Bạch và Mã Hồng Tuấn giáp công trọng thương Kim Ngạc"],[5,26550614,26550614,"Tiểu Vũ cùng đồng đội tung hoành trên tường thành chém giết địch thủ"],[6,26550614,26550614,"Quân Thiên Đấu lấp hào thành dùng cự chuỳ phá cổng Gia Lăng Quan"],[7,26550614,26550614,"Ninh Vinh Vinh thi triển thần quang kéo dài U Minh Bạch Hổ"],[8,26550614,26550614,"Độc Cô Bác rải độc khắp thành buộc đại quân Thiên Đấu tạm dừng"]]],["Thánh chiến Gia Lăng Quan · Màn 16: Thần chiến phá địch, Hải Vũ nạp hàng",26550614,26550616,[[1,26550614,26550614,"Đường Tam thi triển Đấu Chuyển Tinh Di hoá giải Thái Dương Thiên Sứ"],[2,26550614,26550614,"Ba vị cung phụng liều mạng cứu Thiên Nhận Tuyết thoát hiểm"],[3,26550614,26550614,"Đường Tam giáng mưa giải độc và tiếp nhận quân hàng"],[4,26550614,26550614,"Thiên Nhận Tuyết biến mất khiến Đường Tam truy lùng bất thành"],[5,26550614,26550614,"Đường Tam khải hoàn bái kiến Đường Hạo và nhận lại Đại Sư"],[6,26550614,26550614,"Đường Tam dùng thần huyết nối mạch cứu mạng Đại Sư"],[7,26550614,26550615,"Thiên Đấu phân binh phối hợp Tinh La vây quét tàn quân"],[8,26550614,26550616,"Bỉ Bỉ Đông kế thừa La Sát Thần che chở trị thương cho Thiên Nhận Tuyết"]]],["Thánh chiến Gia Lăng Quan · Màn 17: La Sát phản công, Hải Thần vẫn thân",26550617,26550619,[[1,26550617,26550617,"Bỉ Bỉ Đông dẫn tàn quân tái xuất với tư cách La Sát Thần"],[2,26550617,26550617,"Hai thần La Sát cùng Thiên Sứ giáp kích khiến Đường Tam trọng thương"],[3,26550617,26550617,"Kiếm Đấu La cùng Cốt Đấu La hy sinh cứu Đường Tam nát tim"],[4,26550617,26550617,"Tập thể đau đớn trước thi thể Đường Tam bỗng thấy tia sinh cơ"],[5,26550617,26550617,"Bỉ Bỉ Đông cùng con gái bất hoà trong doanh trại che giấu thương thế"],[6,26550617,26550617,"Áo Tư Tạp cùng Ninh Vinh Vinh dốc cạn sức kích hoạt Phục Hoạt Thần Quang"],[7,26550617,26550619,"Bảy thánh trụ Hải Thần Đảo ngưng tụ tín ngưỡng biển cả gọi hồn"],[8,26550617,26550619,"Trăm vạn quân sĩ cầu nguyện giúp thần hồn Đường Tam quy vị"]]],["Thánh chiến Gia Lăng Quan · Màn 18: Thần hồn bế quan, hai thần cùng tồn",26550619,26550620,[[1,26550619,26550619,"Đường Hạo thấu hiểu quyết tâm của con trai để Đường Tam bế quan"],[2,26550620,26550620,"Đường Tam chải tóc cho Tiểu Vũ rồi ra trận đối mặt song thần"],[3,26550620,26550620,"Thiên Nhận Tuyết liều mình cứu Bỉ Bỉ Đông giải nguy thế cục"],[4,26550620,26550620,"Hải Thần thất thế Tiểu Vũ bay tới ôm lấy chia sẻ hiểm nguy"],[5,26550620,26550620,"Tiểu Vũ hoá vỏ kiếm giúp Đường Tam dung hợp song thần vị"],[6,26550620,26550620,"Thần vị tan vỡ Bỉ Bỉ Đông hy sinh tính mạng chắn đòn cho con gái"],[7,26550620,26550620,"Bỉ Bỉ Đông trăn trối hé lộ chân tướng tuyệt tình năm xưa"]]],["Thánh chiến Gia Lăng Quan · Màn 19: Bốn ước chấm dứt chiến tranh, làng cũ lưu danh",26550620,26650620,[[1,26550620,26550620,"Bỉ Bỉ Đông gửi gắm con gái và Hồ Liệt Na rồi tạ thế"],[2,26550620,26550620,"Tuyết Băng lập bốn minh ước dừng chiến và hứa chủ hôn cho Đường Tam"],[3,26550620,26550620,"Hải Thần Ba Tắc Đông cùng Tu La Thần bàn về trật tự thần giới"],[4,26550621,26550621,"Thôn Thánh Hồn đổi bia vàng khắc tên Thần Hồn Thôn"],[5,26580620,26580620,"Đái Mộc Bạch sau khi thành danh nhắc về nghịch lân của Thất Quái"],[6,26650620,26650620,"Ninh Vinh Vinh kể lại đêm đau thương năm xưa cho con nghe"]]]]},{"名":"Đấu La 2","tiền sử":"Tiền sử Tuyệt Thế Đường Môn","前史":[["Tiền sử Tuyệt Thế Đường Môn · Màn 1: Thời viễn cổ, bầy thú tranh mạng",-9873699185,126310814,[[1,-9873699185,126310814,"Thiên Mộng Băng Tằm hấp thu băng tuỷ trốn chạy cầu sinh"],[2,-2873638899,-2873638899,"Long Thần cửu tử phân tán chấm dứt thời long tộc thống trị"],[3,-1873689185,-1873689185,"Thiên Mộng Băng Tằm vừa gặp đã đem lòng thầm yêu Băng Đế"],[4,-1873629472,-1873629472,"Tuyết Đế trảm hung thú lập quy củ mới cho Cực Bắc Băng Nguyên"],[5,-1873629471,-1873629471,"Tuyết Đế nhận nuôi Tiểu Bạch bầu bạn qua năm tháng"],[6,-373638899,-363638969,"Bích Cơ cứu chữa ấu thú che chở tàn tộc hoá giải tranh chấp"],[7,26310814,26310814,"Hoàng Kim Đồi Mồi trộm hút linh dịch nuốt kim loại trốn khỏi Đế Thiên"],[8,26310814,56310813,"Hoàng Kim Đồi Mồi bị sinh mệnh phản phệ phải ẩn nhẫn cầu sinh"],[9,26330117,26330117,"Trứng vàng nứt vỏ sinh ra Tam Nhãn Kim Nghê khai mở ba mắt"],[10,26371101,36371031,"Vạn Yêu Vương giả vờ che chở rồi hạ độc nuốt chửng Tiên Linh Thảo"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 2: Ân trạch thần tích và biến đổi lục địa",26380630,88501231,[[1,26380630,26380630,"Hàn đao khảm thần thạch đổi tên thành Thần Lộ"],[2,26570101,26570101,"Đại Minh Nhị Minh hiến tế giúp Đường Tam thành thần"],[3,26570101,26570101,"Đường Tam chỉnh trang dược cốc để lại ước định cho hậu nhân"],[4,26570102,26570102,"Đường Tam lập thần dụ ước thúc Phong Hào Đấu La tàn sát chiến tranh"],[5,36371031,37371030,"Vạn Yêu Vương mất trăm năm dung hợp oán niệm cải biến căn nguyên"],[6,37371101,37371101,"Đế Thiên lưu lại Vạn Yêu Vương làm đường lui cho sâm lâm"],[7,66320925,66330924,"Học viện Sử Lai Khắc phân viện gánh vác trách nhiệm giám sát lục địa"],[8,86310101,86501231,"Hai đại lục va chạm liên quân Sử Lai Khắc giành quyết thắng"],[9,86510101,88501231,"Ám khí mất thị trường khiến Đường Môn dần suy lạc"],[10,86510101,86511231,"Bạch Hổ hoàng tộc thoái vị chuyển giao ngôi vị Tinh La"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 3: Chư quốc hưng thế, Các mới lập",86510101,126321004,[[1,86510101,86511231,"Tinh Quán Tông cứu quốc kế thừa hoàng vị Tinh La"],[2,86510101,86510101,"Tổ tiên Tuyết Lãnh hộ giá hoàng thất Đấu Linh nhận tước thế tập"],[3,96321005,96321104,"Tà Hồn Sư rèn tạo hung đao gặp đại địch vẫn mệnh"],[4,96321005,126321004,"Phệ Linh Hung Đao cắn trả chủ nhân liên tục bị lưu đấu giá"],[5,96371017,96371019,"Đế Thiên cùng Tà Nhãn Bạo Quân tranh đoạt bị chủ thượng bức lui"],[6,106310813,106320812,"Y Lai Khắc Tư tại dị giới tìm cách hồi sinh vong thê"],[7,106321031,106331030,"Sử Lai Khắc chiến bại trước Bản Thể Tông bèn lập Hải Thần Các"],[8,106331031,106331031,"Tiền bối Sử Lai Khắc dùng Hoàng Kim Thụ tạc tượng Hải Thần"],[9,111310813,111310813,"Y Lai Khắc Tư vì nghiên cứu vong linh pháp thuật mà khai tích bán giới"],[10,116310813,116310813,"Y Lai Khắc Tư diệt quốc rồi ngộ ra pháp thuật quang minh thuần tịnh"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 4: Thiếu niên Thánh Long và cục diện tình",116310926,126310925,[[1,116310926,126310925,"Thái Thản Tuyết Ma Vương cầu ái Tuyết Đế bị trọng thương phải tĩnh dưỡng"],[2,116371101,116371101,"Hùng Quân khiêu chiến Đế Thiên bất thành bị thương rồi chịu khuất phục"],[3,120320925,120520924,"Huyết Anh Đấu La tàn hại trẻ thơ tu luyện thành Phong Hào"],[4,120520925,120570924,"Trưởng đoàn giám sát truy sát năm năm diệt trừ Huyết Anh Đấu La"],[5,123780415,123800414,"Mục Ân thức tỉnh Thánh Long biến dị được phá cách tám tuổi nhập học"],[6,123900415,123900415,"Mục Ân cùng Long Tiêu Dao và Diệp Tịch Thuỷ đoạt quán quân rồi tương tích"],[7,123900416,124000415,"Song Long kề vai trừ tà cùng yêu Diệp Tịch Thuỷ nhưng nàng chọn Mục Ân"],[8,124000415,124010414,"Long Tiêu Dao độc hành một năm tương phùng cùng Mục Ân uống rượu say"],[9,124010414,124010415,"Diệp Tịch Thuỷ bày mưu dụ Long Tiêu Dao nhận lầm Mục Ân"],[10,124010415,124020414,"Diệp Tịch Thuỷ sinh hạ con trai cho Long Tiêu Dao giấu nơi nhân gian"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 5: Lời thề cũ giam hãm, thú triều",124110414,126371031,[[1,124110414,124110417,"Diệp Tịch Thuỷ khiêu chiến Mục Ân rồi được Tà Hồn Sư cứu đi"],[2,124110717,124140716,"Mục Ân phẫn nộ giao đấu Long Tiêu Dao rồi cùng nhau tìm Diệp Tịch Thuỷ"],[3,124140716,124140716,"Diệp Tịch Thuỷ đánh bại Song Long ép lập lời thề ước hẹn mười năm"],[4,124240716,124840715,"Ước hẹn giao chiến mười năm kéo dài tới trăm tuổi vẫn chưa ngã ngũ"],[5,124310414,124320413,"Chung Ly lão quỷ ép Diệp Tịch Thuỷ sinh con truyền thụ vị trí giáo chủ"],[6,124370724,125370723,"Khảo hạch Càn Khôn Vấn Tình Cốc thất bại ba lần bị nhốt trăm năm"],[7,125040719,126040718,"Mục Ân đoạt long đan mất trăm năm mài giũa hung lệ bá khí"],[8,125330105,125330105,"Tiền bối Sử Lai Khắc đổi lấy bí mật hồn cốt Hắc Ám Tả Thủ"],[9,125371101,125381031,"Bản Thể Tông săn hồn dẫn phát thú triều Sử Lai Khắc triệu cường giả hộ thành"],[10,125371101,126371031,"Mục Ân bại trận tuyển chọn huyết mạch trăm năm bồi dưỡng Huyền Tử"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 6: Tình nợ đời thầy và sự trưởng thành",125371101,126321028,[[1,125371101,125371101,"Tam đại hung thú ngầm kết ước không phụng sự Hùng Quân"],[2,125420927,125420927,"Diệp Tịch Thuỷ thông qua võ hồn phượng hoàng âm thầm dò xét Ngôn Thiếu Triết"],[3,125520927,125570926,"Tiền Đa Đa yêu thầm Tiên Lâm Nhi nhưng nàng lại thích Ngôn Thiếu Triết"],[4,125530927,125531226,"Ngôn Thiếu Triết yêu Phượng Lăng ba tháng rồi dứt tình khi nàng lộ tà tính"],[5,125531226,125561225,"Mục Ân phạt Ngôn Thiếu Triết cấm túc ba năm bắt chuyên tâm khổ tu"],[6,125561226,125561226,"Ngôn Thiếu Triết thời trẻ truy bắt Nam Cung Oản trúng độc thất thủ"],[7,125570927,125580926,"Tiên Lâm Nhi đau lòng gả cho Tiền Đa Đa để thử lòng Ngôn Thiếu Triết"],[8,125721029,126321028,"Hoàng Tân Tự mệnh phạm thiên sát mất hết thân nhân tự tu thành Phong Hào"],[9,125971009,126321008,"Vương Ngôn chuyển hướng nghiên cứu võ hồn đến Sử Lai Khắc chấp giáo"],[10,126020926,126120925,"Đái Hạo ẩn danh tòng quân lập chiến công được hoàng đế phong thưởng"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 7: Vết thương cũ long đan và tà giáo",126040719,126360723,[[1,126040719,126040719,"Mục Ân huyết chiến Độc Tất Tử trọng thương thành tàn phế"],[2,126040720,126340719,"Mục Ân nôn nóng hấp thu long đan bị hung lệ xâm thực bản nguyên"],[3,126040724,126360723,"Diệp Tịch Thuỷ mất ba mươi hai năm chế tạo Tử Thần Đạo Khí"],[4,126070620,126070620,"Hai đại Cực Hạn Đấu La hiệp thương lập tổng bộ tại Tà Ma Sâm Lâm"],[5,126080317,126080317,"Môn chủ tiền nhiệm Địa Long Môn tích trữ kim loại hiếm cho hậu nhân"],[6,126080607,126080607,"Thuỵ Yểm Đấu La đồ sát thôn làng trốn thoát gia nhập Thánh Linh Giáo"],[7,126080610,126080612,"Đứa trẻ bị bỏ rơi nơi hoang dã nhiễm thi độc biến dị võ hồn"],[8,126120925,126120925,"Tà Hồn Đế mượn cớ cơm canh khó ăn đồ sát toàn thôn"],[9,126121001,126130930,"Hứa Gia Vĩ ẩn danh học tập tại Sử Lai Khắc lưu luyến mối tình đầu"],[10,126121024,126121024,"Nam Thuỷ Thuỷ chọn gả cho người khác khiến người tình cũ sa vào tà đạo"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 8: Lớp trẻ mất chỗ dựa",126150316,126350522,[[1,126150316,126170115,"Nam tước cứu chữa nữ tử bị thương rồi kết hôn sinh ra Na Na"],[2,126150523,126350522,"Quý Tuyệt Trần thiên phú thấp kém si mê khổ tu một thanh kiếm"],[3,126150717,126150717,"Tuyết Khuê tư thông với phu nhân công tước sinh ra Tuyết Lãnh"],[4,126160115,126220114,"Công chúa Đấu Linh trái lệnh trốn đi rồi mang con trai trở về"],[5,126170115,126170115,"Bối Bối vừa sinh đã mất mẹ còn cha đi mạo hiểm không về"],[6,126170621,126270620,"Chung Ly Ô mất mười năm thuần phục cốt long đăng cơ giáo chủ"],[7,126190506,126190506,"Mặc Hiên phóng thích hào quang nghìn mét được phá cách nhập học"],[8,126200115,126200214,"Trương Lạc Huyên trốn dưới gầm giường thoát nạn được Mục Ân cứu giúp"],[9,126200415,126220414,"Hoắc Vũ Hạo cùng mẹ bị đuổi đến ở nhà củi trong phủ công tước"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 9: Rạn nứt giữa tông môn và gia tộc",126200415,126340719,[[1,126200415,126230414,"Mẹ Đái Lạc Lê tiếp tế cho mẹ con Hoắc Vũ Hạo bị ngăn cấm"],[2,126200720,126330719,"Huyền Tử cưỡng ép trùng kích hồn hạch rạn nứt được Mục Ân cứu trị"],[3,126221030,126321029,"Khương Bằng chọn nhầm hồn hoàn đầu tiên khổ luyện thành tuyệt kỹ ngự rìu"],[4,126230115,126290114,"Mẹ Na Na bị thao túng sát hại chồng rồi tuẫn tình tự vẫn"],[5,126240719,126240719,"Mục Ân nhận thấy Trương Bằng chưa từng hại người nên tha mạng"],[6,126240720,126340719,"Trương Lạc Huyên không thể giải trừ hôn ước chỉ xem Bối Bối như người thân"],[7,126240910,126250909,"Tân đế nhân hậu giữ lại quyền bính cho đệ đệ"],[8,126241028,126271027,"Cha Quất Tử tử trận nơi sa trường mẹ nàng lâm bệnh qua đời"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 10: Mẹ con nhà nghèo và hoàng kiếp",126250415,126370713,[[1,126250415,126250415,"Hoắc Vân Nhi giấu bánh nóng trong ngực sưởi ấm cho Hoắc Vũ Hạo"],[2,126250707,126250707,"Cha Cao Đại Lâu chết thảm khiến gia cảnh rơi vào khốn cùng"],[3,126250708,126370707,"Cao Đại Lâu làm thuê tự học chế tạo hồn đạo khí đạt cấp năm"],[4,126260809,126310808,"Hoắc Vũ Hạo thức tỉnh Linh Mâu thể chất yếu ớt khổ tu năm năm"],[5,126260909,126260909,"Hoàng cung Nhật Nguyệt bị thảm sát Từ Hoà trốn thoát bằng mật đạo"],[6,126260910,126261009,"Hoà Thái Đầu lưu vong sang ngoại quốc được Phàm Vũ thu nhận"],[7,126270115,126270115,"Hoắc Vân Nhi giặt áo mùa đông đổi dầu mỡ bảo vệ con thơ"],[8,126270714,126370713,"Lam Tu chuyên tâm luyện tập Cửu Diệu trở thành khống chế hồn đạo sư"],[9,126271104,126271104,"Thiết Lực mua chuộc thành phòng tập kích chiếm cứ Đường Môn trong đêm"],[10,126280415,126280415,"Hoắc Vũ Hạo phơi áo bị Đái Hoa Bân ức hiếp được mẹ liều mình che chở"],[11,126280821,126290820,"Bối Bối và Từ Tam Thạch được nội định vào nội viện học cách giấu tài"]]],["Tiền sử Tuyệt Thế Đường Môn · Màn 11: Cô nhi mỗi người tìm đường sống",126281028,126390619,[[1,126281028,126291027,"Từ Thiên Nhiên thu nhận Quất Tử gặp tập kích gãy chân giữ vững ngôi thái tử"],[2,126290114,126350713,"Thánh Linh Giáo giam giữ linh hồn cha mẹ ép Na Na vào học viện"],[3,126290505,126290510,"Hiên Tử Văn mất sáu ngày chế tạo phân giải pháo vào Minh Đức Đường"],[4,126290620,126390619,"Ô Vân bị hiểu lầm truy sát phản kích rồi gia nhập Thánh Linh Giáo"],[5,126290723,126370722,"Cát Lợi dùng Thực Não Thú cắn nuốt hồn lực dần đánh mất bản tính"],[6,126291006,126301005,"Hồn thú Cực Bắc lướt qua làm đông lạnh trọng thương ông nội An Lãnh Dạ"],[7,126291104,126291104,"Đường Nhã đến Hạo Thiên Tông cầu viện nhưng bị từ chối"],[8,126300415,126300415,"Mẹ Hoắc Vũ Hạo bệnh nặng qua đời để lại đoản đao chất chứa thù hận"],[9,126300814,126310813,"Đường Nhã lẻ loi gánh vác Đường Môn may mắn được Bối Bối nâng đỡ"],[10,126310215,126310215,"Huyền Tử lạc mất đệ tử khiến tám người tử chiến trước hung thú"],[11,126310216,126310815,"Hấp thu hồn hoàn mười vạn năm khiến Trương Lạc Huyên dưỡng thương nửa năm"]]]],"正篇":[["Thiếu niên Linh Mâu · Màn 1: Thiếu niên rời phủ vào Đường Môn",126310101,126340426,[[1,126310101,126310101,"Đường Tam từ thần giới dõi mắt trông theo ngôi sao mới của Đường Môn"],[2,126310425,126310425,"Nghi thức của Huyền Minh Tông tổn thương Giang Nam Nam giúp Từ Tam Thạch thức tỉnh"],[3,126310426,126310426,"Giang Nam Nam đổi thân lấy thuốc cứu mẹ rồi ôm nỗi đau rời quê hương"],[4,126310427,126340426,"Từ Tam Thạch tiêu hao nguyên khí luyện thuốc âm thầm bảo vệ mẹ Giang Nam Nam"],[5,126310809,126310814,"Hoắc Vũ Hạo rời phủ đi về phía bắc nhờ món cá nướng kết duyên"],[6,126310813,126310813,"Thần thức hấp hối của Y Lai Khắc Tư xuyên giới gửi gắm vào Hoắc Vũ Hạo"],[7,126310814,126310814,"Hoắc Vũ Hạo dùng Bạch Hổ Chuỳ phản sát Phong Phế Phế"],[8,126310814,126310814,"Hồn hoàn trăm vạn năm ký thác hai luồng linh hồn"],[9,126310814,126310814,"Hoắc Vũ Hạo và Thiên Mộng phó thác sinh tử trong tinh thần hải"],[10,126310814,126310814,"Bái nhập Đường Môn nhận tuyệt kỹ cùng bạn đồng hành"],[11,126310814,126310814,"Chia sẻ Tinh Thần Dò Xét hỗ trợ bắt Mạn Đà La Xà"],[12,126310814,126310815,"Được Bối Bối đả thông kinh mạch bước đầu luyện Huyền Thiên Công"],[13,126310815,126310818,"Nghe kể lịch sử Đường Môn và lập chí vào học viện"]]],["Tân sinh Sử Lai Khắc · Màn 1: Nhập học ở chung phòng, đấu hồn lần đầu",126310818,126310821,[[1,126310818,126310818,"Được miễn thi nhập học và nghe danh nghiêm sư Chu Y"],[2,126310818,126310819,"Chăm chỉ tu luyện trên giường gỗ tự lập cuộc sống"],[3,126310819,126310819,"Tranh chấp với bạn cùng phòng và thắng nhờ công kích tinh thần"],[4,126310821,126310821,"Vừa vào học đã chạy trăm vòng khiến thể lực gặp nguy"],[5,126310821,126310821,"Vương Đông mở cánh bướm hỗ trợ và xoá bỏ hiềm khích"],[6,126310821,126310821,"Thử nghiệm hồn đạo pháo lập giao ước trăm mét với Phàm Vũ"],[7,126310821,126310821,"Cắn răng mặc áo sắt dẫn dắt toàn lớp chạy tiếp"],[8,126310821,126310821,"Mở quầy cá nướng bất ngờ bị Từ Tam Thạch gây rối"],[9,126310821,126310821,"Từ Tam Thạch nhổ châm đổi đan dược và tiếp tục lập ván cược"],[10,126310821,126310821,"Hoắc Vũ Hạo hỗ trợ Bối Bối phá vỡ Huyền Minh Quy Giáp Thuẫn"]]],["Tân sinh Sử Lai Khắc · Màn 2: Tẩy tuỷ lập đội, vượt khảo hạch",126310821,126311124,[[1,126310821,126310822,"Dùng Huyền Thuỷ Đan tẩy tuỷ giúp Linh Mâu nhập vi"],[2,126310822,126310822,"Tà hỏa bên hồ bùng phát và Thiên Mộng hộ mạng kịp thời"],[3,126310822,126310822,"Tà hỏa tạm yên và việc tìm kiếm hồn sư hệ băng gặp trở ngại"],[4,126310822,126310822,"Tiếp tục bán cá nướng và chọn dược liệu dùng từ từ"],[5,126310823,126311122,"Ba tháng khổ luyện giúp Hoắc Vũ Hạo giữ vững vị trí lớp trưởng"],[6,126311122,126311122,"Ba người lập đội và cùng nhau bộc lộ võ hồn"],[7,126311122,126311122,"Mã Tiểu Đào tới quầy cá tặng hồn đạo khí chuẩn bị khảo hạch"],[8,126311123,126311123,"Diễn tập trong rừng phối hợp hai hồn sư khống chế"],[9,126311123,126311123,"Trận đầu mở cánh bướm liên tiếp hạ hai hồn sư mẫn công"],[10,126311124,126311124,"Toàn thắng năm trận và tiếp tục bảo lưu át chủ bài"]]],["Tân sinh Sử Lai Khắc · Màn 3: Hồn lực tương thông, kết Hạo Đông",126311124,126311126,[[1,126311124,126311124,"Mã Tiểu Đào ép hỏi bên hồ rồi lại bị áp chế"],[2,126311125,126311125,"Ba người chung sức phá giải võ hồn dung hợp thiên la võng"],[3,126311125,126311125,"Tiêu Tiêu tiếp sức giúp toàn đội toàn thắng vòng tuần hoàn"],[4,126311125,126311125,"Vương Ngôn nhận ra bản thể võ hồn Linh Mâu"],[5,126311125,126311125,"Giải thích lý do công kích tinh thần với Vương Đông"],[6,126311125,126311126,"Thiên Mộng kết kén giúp hồn lực hai người dung hợp hoàn mỹ"],[7,126311125,126311125,"Huyền lão cùng Vương Ngôn ước hẹn theo dõi tân sinh xếp hạng"],[8,126311126,126311126,"Bị phạt vì đi trễ và phát hiện hồn lực hai bên tương thông"],[9,126311126,126311126,"Biết đối thủ là Hồn Tôn nhưng vẫn quyết tâm tranh quán quân"],[10,126311126,126311126,"Cùng nhau tu luyện và đặt tên là Hạo Đông Chi Lực"]]],["Tân sinh Sử Lai Khắc · Màn 4: Hoàng kim sơ hiện, tranh hồn cốt",126311126,126311128,[[1,126311126,126311127,"Thi triển Hoàng Kim Chi Lộ lần đầu tiên ngoài rừng cây"],[2,126311127,126311127,"Suýt trễ giờ điểm danh và thuận lợi vượt qua vòng một"],[3,126311127,126311127,"Dung hợp thất bại khiến Vương Ngôn tìm đến gặng hỏi"],[4,126311127,126311127,"Chu Y mở tiệc khích lệ học trò tranh đoạt vị trí dẫn đầu"],[5,126311127,126311127,"Hiềm khích cũ trên đài cao biến thành ván cược hồn cốt"],[6,126311127,126311127,"Phàm Vũ ra mặt tiếp nhận ván cược hồn cốt của Mộc Cận"],[7,126311127,126311127,"Linh Hồn Trùng Kích đánh gục Thất Bảo Lưu Ly Tháp của Ninh Thiên"],[8,126311127,126311127,"Kể cho Tiêu Tiêu bí mật về võ hồn dung hợp kỹ"],[9,126311127,126311127,"Ninh Thiên từ chối mượn thế lực gia tộc để trả thù"],[10,126311128,126311128,"Đỉnh khoá Bì Hoá Tượng và trảm kích cánh bướm phá cục"]]],["Tân sinh Sử Lai Khắc · Màn 5: Sư môn tranh nhân tài, chuẩn bị chung kết",126311128,126311129,[[1,126311128,126311128,"Phàm Vũ muốn thu nhận Hoắc Vũ Hạo làm đệ tử hồn đạo hạch tâm"],[2,126311128,126311128,"Cùng trị thương tu luyện để thay Tiêu Tiêu tiếp tục chiến đấu"],[3,126311128,126311128,"Huyền lão bỏ qua nhưng Vương Ngôn vẫn kiên trì tranh thủ"],[4,126311128,126311128,"Hoắc Vũ Hạo cùng Vương Đông bùng nổ tiến thẳng vào bán kết"],[5,126311129,126311129,"Ngôn Thiếu Triết bốc thăm và kẻ thù Đái Hoa Bân lộ diện"],[6,126311129,126311129,"Hai người luân phiên đổi công phá vỡ ba khí võ hồn"],[7,126311129,126311129,"Hoắc Vũ Hạo tâm sự với Vương Đông về nỗi đau của mẫu thân"],[8,126311129,126311129,"Tiếng thở dài kỳ dị vang lên và Thiên Mộng đưa ra cảnh báo"],[9,126311129,126311129,"Tiêu Tiêu trở lại đội ngũ cùng nhau tiến vào chung kết"],[10,126311129,126311129,"Hai viện lập ván cược tranh giành tân sinh thiên tài"]]],["Tân sinh Sử Lai Khắc · Màn 6: Đoạt quán quân chia cốt, nhập hồn đạo",126311129,126311130,[[1,126311129,126311129,"Dụ địch đổi vị trí loại bỏ Cửu Vĩ Hồ trước tiên"],[2,126311129,126311129,"Tiêu hao ép Đái Hoa Bân và Chu Lộ dùng U Minh Bạch Hổ"],[3,126311129,126311129,"Dùng Hoàng Kim Chi Lộ xuất sắc đoạt chức quán quân"],[4,126311129,126311129,"Các đồng đội quán quân cùng nhau gia nhập Đường Môn"],[5,126311129,126311129,"Giảm trừ nợ cược đấu hồn và gắn kết tình đồng đội"],[6,126311130,126311130,"Đội quán quân bất ngờ trượt danh sách đệ tử hạch tâm chính thức"],[7,126311130,126311130,"Trao tặng hai khối hồn cốt cho các đồng đội"],[8,126311130,126311130,"Tinh Thần Dò Xét mở ra con đường phát triển hồn đạo mới"],[9,126311130,126311130,"Dập đầu bái Phàm Vũ làm sư phụ hệ hồn đạo"],[10,126311130,126311130,"Hai vị đạo sư bàn bạc kế hoạch Cực Hạn Đơn Binh"]]],["Tân sinh Sử Lai Khắc · Màn 7: Mới học hồn đạo, vượt qua thù cũ",126311130,126380201,[[1,126311130,126311130,"Chu Y tháo mặt nạ thật lòng căn dặn học trò"],[2,126311130,126311130,"Nhất hoàn tranh chức lớp trưởng và nhận khiêu chiến của Vu Phong"],[3,126311130,126311130,"Lão nhân áo xám ra tay giúp Hoắc Vũ Hạo lật ngược thế cờ"],[4,126311130,126311130,"Tàn hồn khuyên can Hoắc Vũ Hạo buông bỏ oán giận gián tiếp"],[5,126311130,126311201,"Sau khi bị thương được chăm sóc và canh gác suốt đêm"],[6,126311201,126311201,"Chỉnh đốn kỷ luật lớp học và chuyển bốn học viên đi nơi khác"],[7,126311201,126311201,"Vung chuỳ rèn sắt bước vào nền tảng chế tạo hồn đạo khí"],[8,126311201,126311201,"Đường Môn ký thác kỳ vọng vào hướng đi kết hợp ám khí"],[9,126311202,126320801,"Tám tháng khổ luyện rèn sắt và khắc hạch tâm pháp trận"],[10,126320202,126380201,"Khó vào trường danh tiếng nên Đái Lạc Lê rời phủ tòng quân"]]],["Tân sinh Sử Lai Khắc · Màn 8: Hồn đạo thành khí và kỳ nghỉ",126320701,126320802,[[1,126320701,126320701,"Tập phóng lưới đối luyện và vui vẻ đặt tên chiêu thức"],[2,126320704,126320704,"Tuyết Đế tìm Băng Đế trước khi chuyển sinh nhưng không gặp"],[3,126320719,126320719,"Tuyết Đế bị khoá chặt trong Phong Thần Đài khi đang hoá nhân"],[4,126320731,126320731,"Ba đạo sư giúp Tiếu Hồng Trần săn thú lấy hồn hoàn vạn năm"],[5,126320801,126320801,"Khắc trận pháp hạch tâm cấp hai được Phàm Vũ công nhận"],[6,126320801,126320801,"Cùng che ô trong đêm mưa thưởng thức món cá nướng"],[7,126320802,126320802,"Quy chế lên lớp gắt gao dập tắt niềm vui kỳ nghỉ"]]],["Chuyến đi Cực Bắc · Màn 1: Băng Đế đổi cốt, thành song hồn",126320803,126320820,[[1,126320803,126320810,"Lưu luyến chia tay bạn bè một mình tiến về bắc cương"],[2,126320810,126320812,"Nín thở dưới tuyết tránh né bước chân Thái Thản Tuyết Ma Vương"],[3,126320812,126320815,"Đào hốc băng ẩn mình dụ Băng Bích Đế Hoàng Hạt xuất hiện"],[4,126320815,126320815,"Dụ địch đến gần rồi dùng lột xác phong toả Băng Đế"],[5,126320815,126320815,"Vạch rõ toan tính riêng và lập lại lòng tin tưởng"],[6,126320815,126320816,"Dốc sức chạy thoát hiểm chuẩn bị đàm phán với Băng Đế"],[7,126320816,126320816,"Giao ước vĩnh sinh đổi lấy bản nguyên của Băng Đế"],[8,126320816,126320817,"Vượt qua nỗi đau đổi cốt kiên cường giữ vững thần thức"],[9,126320817,126320819,"Song sinh võ hồn thành hình và phong ấn hồn lực hồng hoàn"],[10,126320817,126320817,"Gia tộc hỗ trợ giúp Vương Đông đột phá cảnh giới Hồn Tôn"],[11,126320820,126320820,"Nhận ra hổ trắng giả mạo săn Băng Tằm lấy kỹ năng mô phỏng"],[12,126320820,126320820,"Hai học trưởng chấp nhận lưu ban để đồng hành cùng bạn bè"]]],["Chuyến đi Cực Bắc · Màn 2: Về muộn, lại bái hai thầy",126320827,126320902,[[1,126320827,126320827,"Tận mắt thấy hồn đạo khí khổng lồ đe doạ Long Thần Đấu La"],[2,126320830,126320901,"Trở về không thấy bóng dáng khiến nhóm bạn sốt ruột chờ đợi"],[3,126320901,126320901,"Gặp lại trong nước mắt sau chuỗi ngày muộn màng chờ đợi"],[4,126320901,126320901,"Dùng võ hồn thứ hai che giấu chân tướng Băng Đế"],[5,126320901,126320901,"Mô phỏng đổi hình dạng khiến các đạo sư bật hồn hoàn cảnh giác"],[6,126320901,126320902,"Giữ kín bí mật và an tâm đoàn tụ cùng đồng đội"],[7,126320902,126320902,"Chặn đường đòi điểm cược đổi thành dập đầu nhận lỗi"]]],["Chuyến đi Cực Bắc · Màn 3: Mô phỏng hồng hoàn chấn động trường thi",126320902,126320902,[[1,126320902,126320902,"Cùng vì quý trọng nhân tài mà hai vị đạo sư tranh cãi"],[2,126320902,126320902,"Thực hiện ván cược cũ đưa Hoắc Vũ Hạo sang hệ hồn đạo"],[3,126320902,126320902,"Các giáo viên chứng kiến Hoắc Vũ Hạo nhận huy chương cấp hai"],[4,126320902,126320902,"Ngôn Thiếu Triết truy xét và nhận ra đã bỏ lỡ thiên tài"],[5,126320902,126320902,"Cùng tu luyện tiến bộ vượt bậc rồi chuẩn bị thi thăng cấp"],[6,126320902,126320902,"Hồn hoàn màu đỏ mô phỏng khiến khảo hạch đấu thú phải dừng lại"],[7,126320902,126320902,"Dựa vào giao ước ép Đái Hoa Bân phải dập đầu tạ lỗi"],[8,126320902,126320902,"Cung lão thử chưởng nhận ra Hoắc Vũ Hạo sở hữu Cực Trí Chi Băng"],[9,126320902,126320902,"Dùng uy áp hồn hoàn rèn luyện giúp cả lớp vượt qua sợ hãi"]]],["Chuyến đi Cực Bắc · Màn 4: Cực băng điểm tuyệt đối, tranh quy thuộc",126320902,126320904,[[1,126320902,126320902,"Hỏi rõ chuyện thần hoàn của Đường Tam và chấp nhận thi lại"],[2,126320902,126320902,"Sau nỗi nhục Đái Hoa Bân ngầm mưu tính ám sát ngoài học viện"],[3,126320902,126320902,"Phương án Cực Hạn Đơn Binh chuyển sang một chính một phụ"],[4,126320904,126320904,"Lại lập ván cược và Vương Đông hiểm hóc giành điểm nhờ trảm kích"],[5,126320904,126320904,"Đái Hoa Bân hạ sát hồn thú giành điểm cao và ép thực hiện cược"],[6,126320904,126320904,"Uy áp Cực Trí Chi Băng đẩy lui Hỏa Sư đoạt điểm tuyệt đối"],[7,126320904,126320904,"Giải thích về Cực Trí Chi Băng không đổi lựa chọn sư môn"],[8,126320904,126320904,"Viện trưởng xin lỗi hứa trọng thưởng tranh đoạt thiên tài"],[9,126320904,126320904,"Hai hệ tranh chấp chuyển giao Hải Thần Các"]]],["Đội dự bị Sử Lai Khắc · Màn 1: Song hệ cùng dưỡng, gặp chặn giết",126320904,126320905,[[1,126320904,126320904,"Các chủ phán quyết hai hệ cùng bồi dưỡng"],[2,126320904,126320904,"Song hạch định xong vẫn tiếp tục hợp tu"],[3,126320905,126320905,"Khảo hạch hồn đạo lấy một chọi ba"],[4,126320905,126320905,"Nhận lời mời thưởng bảo cùng vào thành"],[5,126320905,126320905,"Tụ Bảo Các trao quyền lấy bảo vật đỉnh cấp"],[6,126320905,126320905,"Dù chịu ân tình vẫn tặng hồn cốt cho bạn"],[7,126320905,126320905,"Băng Đế nhận ra báu vật mua rẻ kình kiều"],[8,126320905,126320905,"Biết tin Cực Hạn Băng vội tìm học đệ"],[9,126320905,126320905,"Bị sáu kẻ chặn giết đóng băng địch thoát thân"],[10,126320905,126320905,"Hoàng kim phong hồn học tỷ thiêu địch giải cứu"]]],["Đội dự bị Sử Lai Khắc · Màn 2: Tụ bảo tôi thể, thành dự bị",126320905,126320909,[[1,126320905,126320906,"Cao tầng điều tra ngầm chặn đường vào nội viện"],[2,126320906,126320906,"Lại ép dập đầu ba cái nén cơn giận tìm hung thủ"],[3,126320906,126320906,"Cực băng áp tà lửa lạnh luyện thân thể"],[4,126320906,126320907,"Uống kình kiều nghỉ ngơi thể chất lại tăng tiến"],[5,126320907,126320907,"Thông báo tuyển chọn đè nặng danh ngạch song hạch"],[6,126320907,126320908,"Dung hợp cốt hoàng kim cùng nhận lực hồi phục"],[7,126320908,126320909,"Gấp rút chế tạo trang bị cấp hai chờ hỗn chiến"],[8,126320909,126320909,"Bảy người lập trận đường hoàng kim quét sạch mười hai địch"],[9,126320909,126320909,"Đội dự bị công bố lộ diện tài thống soái"],[10,126320909,126320909,"Bảy người xếp thứ bậc Hoà Thái Đầu vào Đường Môn"]]],["Đội dự bị Sử Lai Khắc · Màn 3: Đối kháng hỗn biên, nắm chủ khống",126320909,126320924,[[1,126320909,126320909,"Sư huynh bộc bạch mối thù xưa lập hẹn chiến hữu"],[2,126320910,126320923,"Hai tuần thực chiến luân phiên mài giũa"],[3,126320924,126320924,"Thất Quái mới cũ gặp mặt nhận quân lệnh"],[4,126320924,126320924,"Chính tuyển dự bị chia đội hỗn hợp đối kháng"],[5,126320924,126320924,"Mô phỏng Băng Đế đóng băng khống chế hệ băng"],[6,126320924,126320924,"Dò xét dẫn dắt Phượng Hoàng lưu tinh"],[7,126320924,126320924,"Đổi đội đồng hoá băng hàn lại giành chiến thắng"],[8,126320924,126320924,"Được giao chức chủ khống nhưng vẫn sợ về quê hương"],[9,126320924,126320924,"Huynh trưởng tát tai đè nén sát niệm"]]],["Đội dự bị Sử Lai Khắc · Màn 4: Giám sát xuất chinh, gặp cha ruột",126320925,126320926,[[1,126320925,126320925,"Trên đường xuất phát giảng giải trách nhiệm giám sát"],[2,126320925,126320925,"Bảy người gia nhập đoàn nhận lệnh diệt phỉ"],[3,126320925,126320925,"Đái Thược Hành tỏ ý thân thiện bàn về tà hồn"],[4,126320925,126320925,"Phân công dã ngoại nấu nướng kéo gần khoảng cách"],[5,126320925,126320925,"Mượn khí học bay vượt qua biên cảnh"],[6,126320925,126320926,"Huyền lão kéo bay trong đêm tới biên cương phía tây"],[7,126320926,126320926,"Ở quân doanh lần đầu gặp cha đành nén hận"],[8,126320926,126320926,"Lần theo dấu cây Ôn Lam áp sát sào huyệt phỉ"],[9,126320926,126320926,"Vào sào huyệt đạo phỉ lần đầu xuống tay giết người"]]],["Đội dự bị Sử Lai Khắc · Màn 5: Thi bạo gãy cánh, tới Tinh La",126320926,126320930,[[1,126320926,126320926,"Thi bạo liên hoàn làm trọng thương đội chính tuyển"],[2,126320926,126320926,"Y Lai Khắc Tư tịnh hoá tà hồn trừ ác"],[3,126320926,126320926,"Cứu Hoắc Vũ Hạo về chia đội chữa thương"],[4,126320927,126320927,"Sau khi tỉnh lại giải toả nghi ngờ gượng sức dự thi"],[5,126320927,126320927,"Mục Ân giữ Huyền Tử lại chuyển sang dạy học"],[6,126320927,126320927,"Nhân tổn thất thương vong thúc đẩy cải cách hồn đạo"],[7,126320927,126320927,"Một mình ở lại Đường Nhã lo lắng cho môn phái"],[8,126320930,126320930,"Trước giải an ủi giấu kín chuyện không có viện binh"],[9,126320930,126320930,"Nhật Nguyệt nghi binh Tiếu Hồng Trần buông lời ngạo mạn"]]],["Đại hội đầu tiên · Màn 1: Trận tàn khuyết đầu tiên, dương danh Đường Môn",126321001,126321031,[[1,126321001,126321001,"Tiếng reo hò khai mạc gây áp lực lên đội dự bị"],[2,126321001,126321001,"Sáu hồn hoàn đỏ một đòn rạng danh Đường Môn"],[3,126321001,126321001,"Gượng về phòng ngã gục nhận lời cảm ơn"],[4,126321001,126321001,"Đêm bàn được mất trận đầu lại tiếp tục tu luyện"],[5,126321001,126321031,"Ngấm ngầm kích hoạt thiên phú hàng đêm thôn phệ sinh mệnh"],[6,126321002,126321002,"Nhìn thấu nguỵ trang tôn trọng đối thủ"],[7,126321002,126321002,"Mục Ân lại từ chối phái viện binh tranh chức vô địch"],[8,126321003,126321003,"Xì gà Hoà Thái Đầu thể hiện thiên phú hậu cần"],[9,126321003,126321003,"Bố trí vòng bảng tiếp tục giấu chủ khống"],[10,126321003,126321003,"Tiếu Hồng Trần khiêu khích giục giã hợp tu"]]],["Đại hội đầu tiên · Màn 2: Cá nhân liên thắng, mua hồn khí",126321003,126321102,[[1,126321003,126321009,"Huyền Tử rời viện âm thầm bảo vệ thiếu niên"],[2,126321003,126321102,"Quan sát Bọ Cạp xem đấu suy đoán cơ duyên"],[3,126321004,126321004,"Huyền Minh Hoán Vị ba giây đoạt tiên cơ"],[4,126321004,126321004,"Dụ đao hao kiệt rồi đẩy địch xuống đài"],[5,126321004,126321004,"Bắt thóp phá pháo đài khiến Vân La chịu thua"],[6,126321004,126321004,"Lên nóc nhà xem đấu phát hiện hai đối thủ mạnh"],[7,126321004,126321004,"Hồng Trần chấn động nhận tin tức giao lưu"],[8,126321005,126321005,"Trước cửa đấu giá bàn lại về hồn đạo"],[9,126321005,126321005,"Dùng tín dụng vào trường đấu giá sắm khí cho đội"],[10,126321005,126321005,"Đấu giá được nãi bình bù đắp năng lượng"]]],["Đại hội đầu tiên · Màn 3: Đao hung Sinh Linh và cường địch",126321005,126321006,[[1,126321005,126321005,"Hung đao áp trục phơi bày mọi rủi ro"],[2,126321005,126321005,"Nhận ra Sinh Linh Chi Kim mua đao Phệ Linh"],[3,126321005,126321005,"Nhìn trộm thức hải Vương Đông suýt bị huỷ diệt"],[4,126321005,126321005,"Song hùng toà lâu đài giật mình bảo vệ Tiểu Đông"],[5,126321006,126321006,"Đòn tinh thần mượn mâu phá bốn chiếc khiên"],[6,126321006,126321006,"Sáu mươi ba nòng pháo phá khiên áp chế Hồn Vương"],[7,126321006,126321006,"Hoán vị cứu mạng Cực Băng dội ngược lốc xoáy"],[8,126321006,126321006,"Hồn Sư khống chế băng nhận ra nỗi sợ xưa cũ"],[9,126321006,126321006,"Không chịu bỏ cuộc quyết đánh cược trận đoàn chiến"],[10,126321006,126321006,"Chiến thuật trảm thủ chọc giận Giang Nam Nam"]]],["Đại hội đầu tiên · Màn 4: Chính Thiên nghịch chiến, Hạo Thiên lộ diện",126321008,126321008,[[1,126321008,126321008,"Bốc thăm ngoài dự liệu Bối Bối nhận lệnh xuất chiến"],[2,126321008,126321008,"Huyền Vũ phá phong ấn hai người đoạt chiến thắng"],[3,126321008,126321008,"Giữ lại hai chủ lực Hoà Thái Đầu và Tiêu Tiêu quyết đấu"],[4,126321008,126321008,"Tiêu Đỉnh vỡ vụn tiếng pháo chấn động Hồn Thánh"],[5,126321008,126321008,"Cứu chữa hai thương binh ba người tiếp tục nghênh chiến"],[6,126321008,126321008,"Bắn giả gây tê liệt phá vỡ yểm trợ của địch"],[7,126321008,126321008,"Cực Băng phá lồng trở lại lôi đài tiếp chiến"],[8,126321008,126321008,"Ám khí phá trận Thánh Long Lôi Vực"],[9,126321008,126321008,"Mượn lực Băng Đế đóng băng Hồn Vương"],[10,126321008,126321008,"Vương Đông lộ chuỳ kết thúc trận nghịch chuyển"]]],["Đại hội đầu tiên · Màn 5: Hiểm hậu bênh con, chuẩn bị Đấu Linh",126321008,126321010,[[1,126321008,126321008,"Vương Ngôn công khai nguyên do đội hình tàn khuyết"],[2,126321008,126321008,"Chính tuyển tiếp quản chăm sóc Hoắc Vũ Hạo tỉnh giấc"],[3,126321009,126321009,"Sáng sớm ngộ khống chế ngượng ngùng gặp khách tới"],[4,126321009,126321009,"Buổi sáng hiểu lầm bàn về bí mật song sinh"],[5,126321009,126321009,"Trình Cương tham hồn cốt vào phòng bắt nhầm người"],[6,126321009,126321009,"Hỏi bảng hung thú lại hối thúc lấy đao"],[7,126321009,126321009,"Một tay áp chế đàn kiến phạt tự vả mặt"],[8,126321009,126321009,"Đi thăm bệnh thấy ân cần thầy giáo giải toả khúc mắc"],[9,126321009,126321009,"Bốn giả thuyết dung hợp mở ra hướng đi mới"],[10,126321010,126321010,"Lăng Lạc Thần mượn Cực Băng hai người quét sạch lôi đài"]]],["Đại hội đầu tiên · Màn 6: Bảo vật đỉnh cấp gây tranh đoạt",126321010,126321019,[[1,126321010,126321019,"Toàn thắng vượt qua vòng bảng vết thương hồi phục"],[2,126321016,126321016,"Nhật Nguyệt nhận diện nòng pháo răn đe nóng vội"],[3,126321019,126321019,"Chuẩn bị đấu Đấu Linh nhận lời mời đại hội đấu giá"],[4,126321019,126321019,"Vào phiên đấu giá đỉnh cấp thấy màn ảnh Thanh Nhã báo tin"],[5,126321019,126321019,"Đái Thược Hành chi đậm đấu giá Bá Hổ Chiến Đao"],[6,126321019,126321019,"Sát nút nâng giá mua mười hai quả đạn"],[7,126321019,126321019,"Hấp thụ Băng Bạo bị hạn chế bởi Cực Băng"],[8,126321019,126321019,"Hoàng đế mượn hồn cốt kết giao tương lai"],[9,126321019,126321019,"Phôi thai áp trục khơi dậy khao khát dung hợp"],[10,126321019,126321019,"Hoàng đế đích thân tới hứa tặng hồn cốt nếu vô địch"]]],["Đại hội đầu tiên · Màn 7: Đổi khí bằng bảo vật, thắng Đấu Linh",126321019,126321025,[[1,126321019,126321019,"Mượn trọng bảo đổi khí móc nối Minh Đức Đường"],[2,126321019,126321019,"Tiếu Hồng Trần bạo chi mua phôi thai kẻ địch ngầm dò xét"],[3,126321019,126321019,"Nhận đao lấy đạn quay về khách sạn hợp tu"],[4,126321019,126321019,"Hai thú bàn vận tộc nghi ngờ phôi thai"],[5,126321020,126321020,"Ra trận trêu Hồng Trần nhắc nhở chớ khinh địch"],[6,126321020,126321020,"Song hoán vị phá tan bảo luỹ của Đấu Linh"],[7,126321020,126321020,"Hỏa Phượng phá trận Bạch Hổ chặt đứt tay chân"],[8,126321020,126321020,"Vương Ngôn khiển trách nặng nề đội trưởng nhận sai"],[9,126321022,126321022,"Bạch Hổ toàn thắng hoá giải oán hận của đối thủ"],[10,126321025,126321025,"Lại hoán đổi Diệp Vô Tình thẳng tiến vào bán kết"]]],["Đại hội đầu tiên · Màn 8: Sinh Linh mở mắt, chiến Tinh La",126321026,126321028,[[1,126321026,126321026,"Nhẫn nứt buộc phải lấy đao xua tan hung hồn"],[2,126321026,126321026,"Sinh Linh Chi Kim dung nhập mở ra đệ tam nhãn"],[3,126321026,126321027,"Hoắc Vũ Hạo nhập định sâu và Vương Đông canh ngoài cửa"],[4,126321027,126321027,"Bối Bối cùng toàn đội họp bàn sách lược giải toả áp lực"],[5,126321027,126321028,"Hoắc Vũ Hạo cùng Vương Đông tu luyện khí tức sinh mệnh"],[6,126321027,126321027,"Hai hồn đạo khí cấp bảy của Nhật Nguyệt đè bẹp Đế Áo"],[7,126321027,126321027,"Tinh La hoàng đế luận nội tình hoá giải bất bình của Cửu Cửu"],[8,126321028,126321028,"Công chúa Cửu Cửu xuất trận bốc thăm đối đầu Sử Lai Khắc"],[9,126321028,126321028,"Song tầng Tinh Quán phân cách chiến trường băng hỏa"],[10,126321028,126321028,"Tứ vị nhất thể của Tinh La đánh trọng thương Đái Thược Hành"]]],["Đại hội đầu tiên · Màn 9: Băng Kim hộ tỷ, đẩy lui Bản Thể",126321028,126321029,[[1,126321028,126321028,"Hoàng Kim Chi Lộ tiêu tan và Hạo Thiên Chuỳ phá vỡ phòng hộ"],[2,126321028,126321028,"Mã Tiểu Đào bùng nổ phượng hoàng ba đường phản sát"],[3,126321028,126321028,"Công chúa Cửu Cửu nhận thua và tà hỏa của Tiểu Đào bùng phát"],[4,126321028,126321028,"Bảo hộ Hoắc Vũ Hạo sau trận và phong toả tin tức"],[5,126321028,126321028,"Cực Hạn Chi Băng cùng sinh mệnh kim quang cứu Hoắc Vũ Hạo"],[6,126321028,126321029,"Hoắc Vũ Hạo bật khóc nhận Mã Tiểu Đào làm tỷ tỷ"],[7,126321029,126321029,"Hoắc Vũ Hạo báo tin nhận tỷ tỷ và bàn chuyện dung hợp"],[8,126321029,126321029,"Khương Bằng dùng Chấn Thiên Phủ đối đầu lôi giáp trên lôi đài"],[9,126321029,126321029,"Mã Như Long phong toả ngũ quan dùng hồn đạo khí áp đảo"],[10,126321029,126321029,"Hoắc Vũ Hạo cự tuyệt Bản Thể Tông chiêu dụ rồi bị tập kích"],[11,126321029,126321029,"Huyền lão dùng xương gà đẩy lui Hồn Đấu La Bản Thể Tông"],[12,126321029,126321029,"Mã Tiểu Đào giải thích lai lịch Hải Thần Các làm chấn động mọi người"]]],["Đại hội đầu tiên · Màn 10: Chung kết lộ cục, chiến Nhật Nguyệt",126321029,126321031,[[1,126321029,126321029,"Tỷ tỷ khuyên bảo vệ mạng sống giúp thiếu niên ngộ ra hồn đạo"],[2,126321030,126321030,"Vương Ngôn hé lộ mưu lược ẩn giấu giữ song sinh võ hồn"],[3,126321030,126321030,"Sử Lai Khắc khéo léo từ chối ý tốt của Tinh La hoàng đế"],[4,126321031,126321031,"Huyền lão toạ trấn chung kết trước ánh mắt của Đái Hạo"],[5,126321031,126321031,"Từ Tam Thạch chắn pháo kích cho Mã Tiểu Đào đột trận"],[6,126321031,126321031,"Chia sẻ tinh thần giúp hoán đổi Tiếu Hồng Trần vào lôi ngục"],[7,126321031,126321031,"Hộ tráo tan biến và nhiệt độ kinh hồn của phượng hoàng đoạt mạng"],[8,126321031,126321031,"Tiếu Hồng Trần tung trăm nòng pháo bị Giang Nam Nam khống chế"]]],["Đại hội đầu tiên · Màn 11: Huyết chiến Huyền Vũ, phá Băng Thiềm",126321031,126321031,[[1,126321031,126321031,"Hắc Phượng Hoàng đoạt mạng đối thủ rồi phải rời sân áp chế hỏa"],[2,126321031,126321031,"Bối Bối chủ động nhận thua và Bạch Hổ công tước can thiệp"],[3,126321031,126321031,"Bảo tồn Từ Tam Thạch để kiềm chế huynh muội Hồng Trần"],[4,126321031,126321031,"Huyền Vũ truyền tống của Từ Tam Thạch đánh bại Ly Diễm"],[5,126321031,126321031,"Từ Tam Thạch liều mình chịu thương tung Huyền Vũ Sát diệt địch"],[6,126321031,126321031,"Huyền lão bảo vệ Từ Tam Thạch và chấn nhiếp chiến đội Nhật Nguyệt"],[7,126321031,126321031,"Bối Bối dùng ám khí Đường Môn phá giải pháo định giờ"],[8,126321031,126321031,"Độc sương Băng Thiềm của Mộng Hồng Trần hạ gục Bối Bối"],[9,126321031,126321031,"Mộng Hồng Trần dẫn độc qua băng đánh bại Lăng Lạc Thần"],[10,126321031,126321031,"Đái Thược Hành dụ địch thành công phá giải kịch độc Mộng Hồng Trần"]]],["Đại hội đầu tiên · Màn 12: Hắc Hoàng Nghê Thường đoạt quế quan",126321031,126321031,[[1,126321031,126321031,"Chiến đội Nhật Nguyệt bỏ đấu cá nhân ép vào trận chiến đôi quyết định"],[2,126321031,126321031,"Bẫy lôi tường dụ địch và thẩm phán kiếm giáng xuống"],[3,126321031,126321031,"Hắc Phượng Hoàng Mã Tiểu Đào cầm đao nghịch chuyển hạ hai đối thủ"],[4,126321031,126321031,"Hoắc Vũ Hạo đau lòng nhìn tỷ tỷ phát cuồng vẫn kiên quyết xin chiến"],[5,126321031,126321031,"Hoắc Vũ Hạo cùng Vương Đông tung điệp ảnh xuyên qua lưới pháo"],[6,126321031,126321031,"Cực Hạn Chi Băng trấn áp Mộng Hồng Trần buộc huynh trưởng tiếp viện"],[7,126321031,126321031,"Tâm Linh Phong Bạo đánh gãy vũ hồn dung hợp của huynh muội Hồng Trần"],[8,126321031,126321031,"Quang Chi Nghê Thường toả sáng định đoạt ngôi vị quán quân"],[9,126321031,126321031,"Thu hồi kiếm và giải độc thành công kết thúc trận chung kết"],[10,126321031,126321031,"Hứa Gia Vĩ cùng Đái Hạo nghị luận về lập trường Sử Lai Khắc"]]],["Đại hội đầu tiên · Màn 13: Đường về quán quân, ngầm dâng sóng",126321101,126370620,[[1,126321101,126321101,"Hoắc Vũ Hạo tỉnh dậy sau khi vô địch và thức hải mở rộng"],[2,126321101,126321101,"Hoắc Vũ Hạo hồi phục hỏi thăm tỷ tỷ và hiểu rõ cục diện hiểm nghèo"],[3,126321101,126321101,"Hoắc Vũ Hạo cảm tạ Vương Đông và cùng nhau tiếp tục tu luyện"],[4,126321101,126321101,"Giường băng phong ấn Mã Tiểu Đào chờ đợi đối sách cứu chữa"],[5,126321101,126370425,"Vương Ngôn nảy sinh tình cảm và dốc lòng theo đuổi Hàn Nhược Nhược"],[6,126321101,126370620,"Hoàng thất Tinh La bí mật điều tra định ra sách lược lôi kéo thiên tài"],[7,126321102,126321103,"Đoàn Sử Lai Khắc nhận giải rồi bí mật trở về học viện"],[8,126321102,126321102,"Đội chiến bại trở về Minh Đức Đường chịu phạt rồi được miễn tội"],[9,126321102,126321102,"Kính Hồng Trần dò xét phôi thai hồn thú mưu đồ hấp thu năng lượng"]]],["Lịch luyện Tinh Đấu · Màn 1: Thất Quái trọn đời, Đường Nhã biến cố",126321103,126330102,[[1,126321103,126321103,"Toàn đội khải hoàn trở về được nghênh đón lên Hải Thần Các"],[2,126321103,126321103,"Học viện phân minh công tội và củng cố kỷ cương học tập"],[3,126321103,126321103,"Phong danh Sử Lai Khắc Thất Quái trọn đời cùng gánh vác vinh quang"],[4,126321103,126321103,"Ba đệ tử bái kiến Mục lão và tiến vào mật thất ngầm"],[5,126321103,126321103,"Mục lão thấu hiểu bí mật không ép buộc chiếm trọn niềm tin tưởng"],[6,126321103,126321103,"Đường Nhã kiên quyết rời học viện trở về Thiên Đấu thành"],[7,126321103,126330102,"Ba thiếu niên bế quan tu luyện tìm ra con đường riêng biệt"],[8,126321104,126321203,"Đường Nhã rời học viện về thành khắp nơi vấp phải trở ngại"],[9,126321203,126321203,"Lam Ngân Thảo hắc ám chém nát bảng hiệu thôn phệ Thiết Đường"],[10,126321203,126321203,"Lão giả áo đen giải cứu Đường Nhã rồi bắt cóc mang đi"]]],["Lịch luyện Tinh Đấu · Màn 2: Bái sư giải độc, mời Hồng Trần",126330102,126330103,[[1,126330102,126330102,"Hoắc Vũ Hạo và Vương Đông cùng hướng về Đường Môn dung hợp hồn cốt"],[2,126330102,126330102,"Hai lớp cạnh tranh quyết liệt tuyển chọn đội hình bảy người"],[3,126330103,126330103,"Hoắc Vũ Hạo trở về chỉ huy nháy mắt đánh bại đội nhị ban"],[4,126330103,126330103,"Cường địch Bản Thể Tông bất ngờ kéo đến áp sát học viện"],[5,126330103,126330103,"Thao Thiết Huyền lão kịch chiến Độc Bất Tử cự tuyệt giao người"],[6,126330103,126330103,"Kim quang Hải Thần Các bừng sáng đẩy lui Bản Thể Tông"],[7,126330103,126330103,"Hoắc Vũ Hạo cùng hai bạn chính thức bái Mục lão làm sư phụ"],[8,126330103,126330103,"Kính Hồng Trần bố trí tám hồn đạo khí bí mật tiếp cận Sử Lai Khắc"],[9,126330103,126330103,"Kính Hồng Trần vào Hải Thần Các dò xét Hắc Phượng Hoàng"],[10,126330103,126330103,"Mục lão định ra điều kiện trao đổi học viên và đòi bồi thường"],[11,126330103,126330103,"Thu hồi tám kiện hồn đạo khí giao cho hệ Hồn Đạo nghiên cứu"],[12,126330103,126330103,"Mục lão tuổi già dốc lòng dạy bảo đệ tử tranh thủ thời gian"]]],["Lịch luyện Tinh Đấu · Màn 3: Băng bạo săn gấu, dung hợp Khủng Trảo",126330104,126330107,[[1,126330104,126330105,"Huyền lão dẫn đội lên đường ước định ranh giới săn hồn hoàn"],[2,126330105,126330105,"Khống chế Hổ Ma Miêu con và chủ động chừa đường sống"],[3,126330105,126330105,"Cả ba hợp lực đóng băng vây khốn vạn năm Hổ Ma Miêu"],[4,126330105,126330105,"Hoắc Vũ Hạo dùng Băng Bạo Thuật đánh trọng thương Khủng Trảo Hùng"],[5,126330105,126330105,"Chưởng cốt phản phệ nguy hiểm được chuyển giao cho Hoắc Vũ Hạo"],[6,126330105,126330106,"Sinh Linh Chi Kim bảo vệ bàn tay giúp dung hợp Khủng Trảo"],[7,126330105,126330105,"Tin tức về Hắc Phượng Hoàng châm ngòi mưu đồ bí mật ở Minh Đô"],[8,126330107,126330107,"Đội ngũ chỉnh đốn và Tiêu Tiêu thử nghiệm uy lực của đại đỉnh"]]],["Lịch luyện Tinh Đấu · Màn 4: Người thú gặp nhau, mở ra vận mệnh",126330107,126330117,[[1,126330107,126330116,"Hoắc Vũ Hạo thử trảo rồi dành mười ngày tìm kiếm hồn hoàn"],[2,126330108,126330108,"Tà Hồn Sư đột kích dẫn dụ hộ vệ khiến Mã Tiểu Đào thoát phong ấn"],[3,126330109,126330109,"Thánh Linh Giáo dùng tà dược khống chế bồi dưỡng hai thánh nữ"],[4,126330116,126330116,"Kết bạn bên đống lửa nhưng che giấu thân phận lai lịch"],[5,126330117,126330117,"Tiêu Tiêu dùng đỉnh cản Hầu Vương giải cứu công chúa Duy Na"],[6,126330117,126330117,"Hoắc Vũ Hạo tin lời đề nghị bèn tách đội tự đi tìm hồn thú"],[7,126330117,126330117,"Mượn uy áp Cực Băng né tránh cú giẫm của Song Đầu Cự Nhân"],[8,126330117,126330117,"Huyền lão bắt giữ Thuỵ Thú bức Xích Vương đổi lấy hồn thú"],[9,126330117,126330117,"Hoắc Vũ Hạo tiếp xúc Tam Nhãn Kim Nghê hoán đổi ký ức"],[10,126330117,126330117,"Y lão chỉ rõ mối liên kết vận mệnh giữa Vũ Hạo và Thuỵ Thú"],[11,126330117,126330117,"Đế Thiên xuất hiện đưa ra hứa hẹn đổi lấy Thuỵ Thú"],[12,126330117,126330117,"Đế Thiên xem Tam Nhãn Kim Nghê như người thân trong gia đình"]]],["Lịch luyện Tinh Đấu · Màn 5: Phong hoàn khai nhãn, thử đơn binh",126330117,126330120,[[1,126330117,126330117,"Trở về Hải Thần Các bàng hoàng thấy sinh mệnh Mục lão suy kiệt"],[2,126330117,126330119,"Hoắc Vũ Hạo dung hợp hồn hoàn tấn cấp mở Vận Mệnh Chi Nhãn"],[3,126330117,126330120,"Nhóm công chúa Duy Na lạc vào rừng sâu mất ba hộ vệ"],[4,126330119,126330119,"Mục lão định ra kế hoạch bảy ngày gia tốc tu luyện"],[5,126330119,126330119,"Kế hoạch Đơn Binh Cực Hạn của Vũ Hạo và Thái Đầu khai màn"],[6,126330119,126330119,"Đợt khảo hạch sáu hồn thú phô diễn uy lực Ám Kim Khủng Trảo"],[7,126330119,126330119,"Kỹ năng suy yếu xoay chuyển cục diện bị bầy ma tê vây công"],[8,126330119,126330119,"Dừng khảo hạch hồn thú chuyển sang giao đấu cùng các sư huynh"]]],["Lịch luyện Tinh Đấu · Màn 6: Trường tu biệt thầy, nhận di mệnh",126330119,126340719,[[1,126330119,126330119,"Hoắc Vũ Hạo mệt mỏi nghênh chiến sư huynh lộ trảo nhận thua"],[2,126330119,126330119,"Học thuật dịch dung và dùng bữa tối tẩm bổ tinh thần"],[3,126330120,126340719,"Một năm rưỡi khổ tu giúp các thành viên Thất Quái cùng tấn giai"],[4,126330120,126340719,"Tìm kiếm Đường Nhã vô vọng khiến Bối Bối bế quan tự dằn vặt"],[5,126330720,126330720,"Mục lão giải toả thù hận gieo mầm tâm nguyện thiện lương"],[6,126340623,126340623,"Từ Thiên Chân cãi lệnh chuyển đến học viện hồn đạo sư Minh Đô"],[7,126340704,126340704,"Mục lão gửi gắm Long Tiêu Dao trao long đan bảo hộ Vũ Hạo"],[8,126340719,126340719,"Mục lão lâm chung bàn giao trọng trách các vụ Hải Thần Các"],[9,126340719,126340719,"Từ Tam Thạch cùng Giang Nam Nam nhập Đường Môn theo di nguyện"],[10,126340719,126340719,"Mục lão dặn dò tiền đồ cho hai quan môn đệ tử"],[11,126340719,126340719,"Quang Minh Thánh Long quy về thần thụ và Mục lão tạ thế"],[12,126340719,126340719,"Đế Thiên nhận lệnh tối cao tạm thời tránh đụng độ Sử Lai Khắc"]]],["Lịch luyện Tinh Đấu · Màn 7: Bế quan tiếc biệt, đi giao lưu",126340719,126351018,[[1,126340719,126340719,"Hoắc Vũ Hạo hiểu ra món quà cuối cùng và đạt cấp 40"],[2,126340720,126341019,"Hoắc Vũ Hạo bế quan ba tháng khổ tu hồn đạo khí"],[3,126340720,126341019,"Y Lai Khắc Tư truyền pháp vong linh giải toả âu lo cho Hoắc Vũ Hạo"],[4,126340809,126340809,"Đái Hạo tu sửa lại mộ phần người vợ quá cố"],[5,126341019,126341021,"Huyền lão ngăn Hoắc Vũ Hạo khổ tu và ấn định việc trao đổi"],[6,126341019,126351018,"Bị giam cầm ngược đãi sinh hận, thiếu nữ thức tỉnh võ hồn báo thù"],[7,126341021,126341021,"Đôi bạn ước hẹn ba điều bảo vệ bản thân trước giờ ly biệt"],[8,126341022,126341022,"Hoắc Vũ Hạo để lại thư rời trường bay đến Phong Diệp Thành"]]],["Giao lưu Minh Đô · Màn 1: Kiểm tra thể chất lập ước, thầy trò gặp nhau",126341023,126341024,[[1,126341023,126341023,"Hai học viện chính thức trao đổi học viên tại Phong Diệp Thành"],[2,126341023,126341023,"Kính Hồng Trần chở đoàn trao đổi lần đầu ngắm Minh Đô"],[3,126341023,126341023,"Kiểm tra thể chất lộ thực lực và Hoắc Vũ Hạo âm thầm ghi nhớ ba cỗ máy"],[4,126341023,126341023,"Hoắc Vũ Hạo đóng cửa vẽ lại cấu tạo ba cỗ máy kiểm tra"],[5,126341023,126341023,"Lâm Giai Nghị báo cáo việc giám sát tân sinh và tạm hoãn kế hoạch số một"],[6,126341024,126341024,"Hoắc Vũ Hạo bốc trúng thầy Hiên Tử Văn và nhận bài thi sáng tạo"],[7,126341024,126341024,"Gia Cát Thần Nỏ hồn đạo vượt qua bài kiểm tra của Hiên Tử Văn"],[8,126341024,126341024,"Hoắc Vũ Hạo từ chối chuyển trường và lập giao ước mười món đồ"],[9,126341024,126341024,"Hiên Tử Văn giảng giải ý niệm mới và lần đầu gặp Quất Tử"],[10,126341024,126341024,"Hoắc Vũ Hạo xem khắc pháp trận vô tình làm kinh động Quất Tử"]]],["Giao lưu Minh Đô · Màn 2: Tình cũ bên đồ nướng, sói vây bắt đầu",126341025,126341029,[[1,126341025,126341026,"Hoắc Vũ Hạo tĩnh tâm học tập ba ngày và chăm chỉ dọn phòng thí nghiệm"],[2,126341027,126341027,"Phá cửa phản kích, Hoắc Vũ Hạo liên tiếp đánh bại ba bạn học"],[3,126341027,126341027,"Hiên Tử Văn dàn xếp xung đột và chữa trị cho người bị thương"],[4,126341027,126341027,"Hiên Tử Văn bảo vệ đệ tử đưa đi thử nghiệm dã ngoại lánh nạn"],[5,126341028,126341028,"Bay lượn bị hạn chế giúp Hoắc Vũ Hạo ngộ ra lẽ được mất"],[6,126341028,126341028,"Thịt hoẵng nướng thơm lừng chạm vào vết thương lòng của Quất Tử"],[7,126341029,126341029,"Bộ ba lần đầu ngồi thử máy dò thám toàn địa hình"],[8,126341029,126341029,"Quất Tử thổ lộ chí báo thù và ngầm thăm dò Hoắc Vũ Hạo"],[9,126341029,126341029,"Thành thạo lái máy dò thám ra khoang tiêu diệt Ngân Lang"],[10,126341029,126341029,"Hai cô gái kiên quyết đi cùng vô tình dẫn dụ bầy sói mạnh"]]],["Giao lưu Minh Đô · Màn 3: Ngân lang lấy hoàn, liều thân hộ bạn",126341029,126341031,[[1,126341029,126341029,"Hoắc Vũ Hạo một mình giữ đỉnh núi phát hiện bầy sói bao vây"],[2,126341029,126341029,"Đẩy cầu sắt xuống núi, Hoắc Vũ Hạo dùng nỏ bắn nổ bầy sói"],[3,126341029,126341029,"Hoắc Vũ Hạo dốc toàn bộ át chủ bài chém chết Ngân Nguyệt Lang Vương"],[4,126341029,126341029,"Ôm xác sói lướt bay thoát khỏi vòng vây chờ hấp thu hồn hoàn"],[5,126341029,126341029,"Hoắc Vũ Hạo triệu hoán vong linh Kim Lang làm hộ vệ"],[6,126341029,126341031,"Băng Đế và Thiên Mộng hộ pháp giúp Hoắc Vũ Hạo thăng cấp 42"],[7,126341030,126341031,"Hai cô gái quay lại tìm Hoắc Vũ Hạo lại rơi vào vòng vây bầy sói"],[8,126341031,126341031,"Hoắc Vũ Hạo dùng kỹ năng hỗn loạn mới phá vòng vây cứu bạn"],[9,126341031,126341031,"Hoắc Vũ Hạo ôm hai cô gái chắn vụ nổ và chịu trọng thương"],[10,126341031,126341031,"Quất Tử khâu vết thương đầy máu trong khi Kha Kha lập phòng tuyến"]]],["Giao lưu Minh Đô · Màn 4: Tư hình hoàng thất, Quất từ biệt",126341101,126341107,[[1,126341101,126341102,"Hai người phối hợp gắp mảnh vỡ giúp kinh mạch dần thông suốt"],[2,126341101,126341101,"Thời Gian Đấu La Thời Hưng nhận toàn phiếu chấp chưởng phòng thủ thành"],[3,126341102,126341104,"Ba ngày ngoài núi hồi phục vết thương gắn kết tình bạn"],[4,126341105,126341105,"Về trường báo cáo tổn thất và biết Hoà Thái Đầu đã vào Minh Đức Đường"],[5,126341106,126341106,"Mắc bẫy bị bắt, Hoắc Vũ Hạo chịu cực hình từ hoàng thất"],[6,126341106,126341106,"Quất Tử mượn việc cứu Hoắc Vũ Hạo thúc đẩy thái tử ra tay"],[7,126341106,126341106,"Kính Hồng Trần xông vào phòng thẩm vấn và Hoắc Vũ Hạo mượn thương thế gây sức ép"],[8,126341106,126341106,"Thái tử Từ Thiên Nhiên xử trảm năm kẻ tra khảo để định đoạt cục diện"],[9,126341106,126341106,"Phàm Vũ cùng Hoắc Vũ Hạo phối hợp đòi bồi thường vào Minh Đức Đường"],[10,126341106,126341107,"Quất Tử đến phòng bệnh từ biệt Hoắc Vũ Hạo rồi thôi học"]]],["Giao lưu Minh Đô · Màn 5: Tập kích ngầm Minh Đức, đoạt Cự Nhân",126341107,126371106,[[1,126341107,126341115,"Sau khi dưỡng thương Hoắc Vũ Hạo lần đầu bước vào Minh Đức Đường"],[2,126341107,126371106,"Quất Tử dẹp loạn lập uy dần nắm quyền quân đoàn Hỏa Phượng"],[3,126341116,126350515,"Nửa năm sao chép bí mật chế tạo bộ đẩy kiểu mới"],[4,126350115,126350115,"Đến tuổi trưởng thành, mẹ Từ Tam Thạch trao mặt dây chuyền Đấu Linh lục bảo"],[5,126350515,126350515,"Bản Thể Tông tập kích lòng đất nổ ra huyết chiến ở Minh Đức Đường"],[6,126350515,126350515,"Chui vào địa đạo sụp lở, Hoắc Vũ Hạo buộc phải tiến sâu vào trong"],[7,126350515,126350515,"Hoắc Vũ Hạo thu lấy người khổng lồ kim loại trong mật thất"],[8,126350515,126350515,"Kẻ giả mạo tông chủ cướp phôi thai đánh nứt Phong Thần Đài"],[9,126350515,126350515,"Tuyết Đế phá phong ấn, Hoắc Vũ Hạo giết địch rút lui"],[10,126350515,126350515,"Tuyết Đế nổ tung linh thể và gửi bản nguyên cho Băng Đế"]]],["Giao lưu Minh Đô · Màn 6: Phong tuyết bản nguyên, trăm trận lập uy",126350515,126350521,[[1,126350515,126350515,"Y Lai Khắc Tư phong ấn bản nguyên của Tuyết Đế"],[2,126350515,126350518,"Kính Hồng Trần mất người máy số một bèn bịt miệng và nương nhờ thái tử"],[3,126350519,126350519,"Hoắc Vũ Hạo tỉnh lại giấu bảo vật chống lục soát để trì hoãn rời viện"],[4,126350519,126350519,"Tháo còng tăng thêm thù lao và bàn lại chuyện so tài"],[5,126350519,126350519,"Giấu bảo vật đúc rút kinh nghiệm và toàn viện chiêu mộ đối thủ"],[6,126350521,126350521,"Ba dải băng rôn khiêu khích gây phẫn nộ toàn trường"],[7,126350521,126350521,"Thắng nhanh hai trận, Kính Hồng Trần mượn thế khích lệ học viên"],[8,126350521,126350521,"Thu phục oán linh thắng Na Na và suýt bị rạch họng"],[9,126350521,126350521,"Hoắc Vũ Hạo dùng đòn tinh thần hạ gục giáp nặng giành ba mươi trận thắng"],[10,126350521,126350521,"Thắng đậm tiền cược xong Hoắc Vũ Hạo vẫn quyết tâm dốc sức chiến đấu"]]],["Giao lưu Minh Đô · Màn 7: Kịch chiến Kiếm Si, vào U Minh sâu",126350521,126351205,[[1,126350521,126350521,"Na Na đòi lại linh hồn và giao ước trả sau giải đấu"],[2,126350522,126350522,"Đóng băng giáp đá và dùng móng vuốt giả ép trọng tài xử thắng"],[3,126350522,126350522,"Bốn hồn đạo khí cùng quyền phong thần tốc đánh tan thân khói của Kinh Tử Yên"],[4,126350522,126350522,"Quyền kiếm tranh phong nảy lửa, Quý Tuyệt Trần nhận thua"],[5,126350522,126351121,"Nửa năm giữ ải bế quan, tinh thần hải của Hoắc Vũ Hạo lột xác"],[6,126351121,126351205,"Ngâm thuốc đã thông kinh mạch, Hoắc Vũ Hạo nửa tháng hồi phục thân thể"],[7,126351205,126351205,"Không tiếng động áp đảo kiếm, Quý Tuyệt Trần quyết cả đời đuổi theo"],[8,126351205,126351205,"Hoắc Vũ Hạo trả lại mảnh hồn, Na Na lại tiếp tục cầu cứu"]]],["Giao lưu Minh Đô · Màn 8: Tịnh hồn cứu Na, vào Hải Thần",126351205,126370421,[[1,126351205,126351205,"Na Na khóc lóc kể bị khống chế và cầu xin cứu linh hồn cha mẹ"],[2,126351208,126351208,"Bóng tối lẻn vào phân đàn, trước tiên tiêu diệt bộ xương đen"],[3,126351208,126351208,"Thanh tẩy bầy linh hồn, đại thánh linh tự diệt vong"],[4,126351208,126351208,"Dẫn chín người gia nhập Đường Môn, phá huỷ phân đàn báo tin về viện"],[5,126351208,126360807,"Đoàn Giám Sát lùng sục các nước mà tà giáo vẫn bặt vô âm tín"],[6,126351208,126361209,"Lặng lẽ nghiên cứu khí giới, gửi hàng ngàn bản vẽ về Hải Thần Các"],[7,126351210,126361209,"Học viện hỗ trợ Đường Môn xây dựng căn cứ và nhận đơn pháo"],[8,126360422,126370421,"Vương Thu Nhi một mình đi trong Tinh Đấu Đại Sâm Lâm nắm rõ địa hình"],[9,126360429,126360429,"Dị chủng hình cừu thức tỉnh phong ấn cổ xưa"],[10,126360620,126360620,"Ân thần thất lễ bị ban chết bất đắc kỳ tử"],[11,126360620,126360620,"Hai Cực Hạn Đấu La vạch ra giới hạn tấn công Học viện Sử Lai Khắc"],[12,126360623,126360623,"Thả người thử nghiệm hẻm núi để kiểm chứng tử cục"]]],["Giao lưu Minh Đô · Màn 9: Đông Nhi trở về trùng phùng, cứu doanh của Quất",126360910,126361210,[[1,126360910,126361209,"Thế tử mưu đồ độc lập, thái tử Từ Thiên Nhiên quyết định dẹp loạn"],[2,126361209,126361209,"Chạy trốn gặp Vương Đông cản kiếm trùng phùng hội ngộ"],[3,126361209,126361209,"Hạo Đông tái hợp, Hoàng Kim Chi Lộ phá vỡ kiếm chiêu"],[4,126361209,126361209,"Nhận phạt vào viện, hai người giãi bày tâm sự và đồng ý về nhà"],[5,126361209,126361209,"Đồng ý đi ngao du, khuyên bạn trút bỏ áp lực ngủ ngon giấc"],[6,126361210,126361210,"Tặng đôi cánh gửi bảo vật khổng lồ gây hiểu lầm"],[7,126361210,126361210,"Đuổi theo giả vờ rơi xuống làm hoà rồi nghe tiếng pháo chấn động"],[8,126361210,126361210,"Nhận ra cố nhân từ xa, lao vào vòng vây tiếp viện Quất Tử"],[9,126361210,126361210,"Xông trận thi triển Tâm Linh Phong Bạo tiêu diệt tám mươi địch thủ"],[10,126361210,126361210,"Hợp thể ba lần chém Triệu Dương, Hoắc Vũ Hạo chắn đòn cứu Vương Đông bị thương"]]],["Giao lưu Minh Đô · Màn 10: Hồi phục, dẫn Đông Nhi xông Hạo Thiên",126361210,126361216,[[1,126361210,126361211,"Vương Đông cùng Quất Tử chữa lưng, Hoắc Vũ Hạo tỉnh dậy tự kiểm điểm khinh địch"],[2,126361211,126361211,"Bữa cơm năm vị báo ân và khéo léo từ chối gia nhập quân đội"],[3,126361211,126361211,"Quất Tử ôm hận báo thù từ chối đi xa cùng người mình yêu"],[4,126361212,126361212,"Kha Kha tiễn biệt và giữ lại Đường Môn làm đường lui"],[5,126361212,126361214,"Trượt bay ròng rã một ngày rồi dừng lại chế tạo cánh mới"],[6,126361216,126361216,"Biển mây khai sáng ngộ tính giúp chuyển hoá hình thái tinh thần"],[7,126361216,126361216,"Dò thám mất linh nghiệm, bước vào Hạo Thiên Bảo chịu thử thách uy áp"],[8,126361216,126361216,"Nhận ra sự hiến tế, hai gia trưởng đổi cách nhìn hộ pháp bế quan"],[9,126361216,126361216,"Hàn ngọc sàng giải phong ấn tới cấp 47 thì gặp biến cố"],[10,126361216,126361216,"Cùng chung niềm tin nơi tuyệt cảnh, Thiên Mộng hiến tế bản nguyên"]]],["Giao lưu Minh Đô · Màn 11: Đốt thần thức lưu hồn, tuyết anh ra đời",126361216,126361219,[[1,126361216,126361216,"Giải tán tông nhân, hai vị tông chủ phá băng cứu khách quý"],[2,126361216,126361216,"Dùng thần hỏa dẫn xuất đan hoàn tái tạo phôi thai Tuyết Đế"],[3,126361216,126361216,"Y Lai Khắc Tư đốt thần thức cứu đồ đệ để lại hồn hoàn màu xám"],[4,126361217,126361217,"Trọng thương tỉnh dậy, tinh thần hải trống rỗng còn lại hai ấn ký"],[5,126361217,126361217,"Y Lai Khắc Tư để lại hình bóng giải thích hồn linh khiến Hoắc Vũ Hạo đau đớn"],[6,126361218,126361218,"Ở riêng định chí hướng, cùng Vương Đông giữ kín bí mật"],[7,126361219,126361219,"Nửa ngày đàm đạo về tình bạn được hai vị thúc thúc công nhận"],[8,126361219,126361219,"Ngưu Thiên chữa trị tinh thần hải và hẹn cùng nghiên cứu hồn linh"],[9,126361219,126361219,"Tuyết anh phá vỏ phản phệ nhận cha"],[10,126361219,126361219,"Bốn hồn hoàn cam ký thác băng võ hồn giúp Hoắc Vũ Hạo thăng cấp Hồn Vương"]]],["Giao lưu Minh Đô · Màn 12: Thử Thái ở tuyết vực, trăm ngày chế khí",126361219,126370421,[[1,126361219,126361220,"Một đêm lột xác thể xác, Ngưu Thiên chỉ điểm sự tiến hoá"],[2,126361220,126361220,"Thái Thản tay không đỡ trọn chuỗi liên chiêu của Hoắc Vũ Hạo"],[3,126361220,126361220,"Tuyết vũ băng vực Đế Chưởng ép Thái Thản khai hồn"],[4,126361220,126361221,"Tĩnh tu trên đỉnh phong mài giũa Tuyết Đế Tam Tuyệt"],[5,126361222,126361222,"Vương Đông nhận lầm con gái Hoắc Vũ Hạo nói ra bí mật"],[6,126361222,126361222,"Ngưu Thiên trao cẩm nang lam để lại khảo nghiệm của cha"],[7,126361222,126361223,"Xuống phía nam từ biệt Vương Đông về Nhật Nguyệt kết thúc"],[8,126361223,126370421,"Trăm hai mươi ngày chế khí chuẩn bị chiêu mộ Hiên Tử Văn"],[9,126361224,126361224,"Báo tin đồng môn về thân phận nữ chuẩn bị đại hội duyên"],[10,126370124,126370124,"Bạch Hổ bước vào chín hoàn ẩn giấu cảnh giới cường giả"]]],["Giao lưu Minh Đô · Màn 13: Kỳ tác đổi vảy, từ biệt Minh Đức",126370323,126370423,[[1,126370323,126370323,"Mượn thi đấu tái cơ cấu đường dây ngầm buôn kim loại"],[2,126370420,126370420,"Cơ giáp kim loại song khống lần đầu bay quay lại ghi hình"],[3,126370421,126370421,"Hai tuyệt tác lay động Hiên Tử Văn khéo từ chối bình phong ấn"],[4,126370421,126370421,"Rời khỏi Minh Đức Đường để lại bình phong ấn báo đáp ơn xưa"],[5,126370422,126370422,"Trước khi từ biệt song chiến bẻ gãy kiếm lưu lại nghi vấn"],[6,126370422,126370422,"Tặng nỏ dẫn dụ tự huỷ đòi bồi thường hồn đạo khí cấp chín"],[7,126370422,126370423,"Chọc giận ép giá đổi nửa danh sách lấy ba mươi mảnh vảy"],[8,126370422,126370422,"Mượn ảnh hoá hình nhận lầm diện mạo tỷ muội"],[9,126370422,126370422,"Mượn ký ức nhân gian hoá hình rời khỏi đại sâm lâm"]]],["Hải Thần Duyên · Màn 1: Long Hoàng chặn đường, sững sờ thấy bóng Thu",126370423,126370425,[[1,126370423,126370423,"Đổi về bạn học chia đội đề phòng bị chặn đường về"],[2,126370423,126370423,"Hạt Hổ chặn đường Long Hoàng ba kích ép lui Ngôn Thiếu Triết"],[3,126370423,126370423,"Mượn ánh mặt trời tịnh hoá hồn thú trợ Tiên Lâm Nhi phá Hạt Hổ"],[4,126370423,126370423,"Chưởng kiếm ép Long Tiêu Dao ước hẹn Huyền lão đón về"],[5,126370423,126370423,"Đường về nghe chuyện ân oán trăm năm của Song Long"],[6,126370423,126370423,"Về đến Sử Lai Khắc kinh hãi thấy bóng Vương Thu Nhi mất tích"],[7,126370423,126370424,"Trùng phùng bàn bạc kinh doanh suốt đêm chỉnh đốn Chú Tạo Đường"],[8,126370424,126370424,"Đêm độc thân cự tuyệt Đái Hoa Bân đánh cược ngắm Bối Bối say"],[9,126370424,126370425,"Trước Hoàng Kim Thụ khóc kể trở về buổi chiều học quy tắc"]]],["Hải Thần Duyên · Màn 2: Dưới đèn tháo nón, kể chuyện thiếu niên",126370424,126370623,[[1,126370424,126370623,"Tạm hoãn điều tra Tà Hồn Sư Huyền lão khẩn trương tu luyện"],[2,126370425,126370425,"Hồ đăng mở duyên Từ Tam Thạch hoán đổi vị trí hoa sen đầu"],[3,126370425,126370425,"Từ Tam Thạch vén nón Nam Nam Dạ Liễu vượt giới rơi xuống nước"],[4,126370425,126370425,"Điện quang nghi binh thành công vén nón Kim Ô Thánh Nữ"],[5,126370425,126370425,"Tuyết Nữ đòi năm nón rộng vành lần đầu lộ diện hồn linh"],[6,126370425,126370425,"Cự pháo giương oai cột khí cởi ba nón rộng vành"],[7,126370425,126370425,"Giữ đèn chọn duyên đồng môn che chở cùng nhau qua ải"],[8,126370425,126370425,"Một phút tự thuật Hoà Thái Đầu bộc bạch chân tâm"],[9,126370425,126370425,"Cam hoàn trải đài tuyết lại hiển lộ đồng bạn hồn linh"]]],["Hải Thần Duyên · Màn 3: Duyên định Đông Nhi, Nghê Thường trở về",126370425,126370425,[[1,126370425,126370425,"Từ Tam Thạch khóc lui về phía sau Giang Nam Nam gọi lại ôm chầm"],[2,126370425,126370425,"Nhường hoa sen cho nhau trên đỉnh định tình"],[3,126370425,126370425,"Ba cô gái chọn Hoắc Vũ Hạo trên phiến băng mỏng đợi câu trả lời"],[4,126370425,126370425,"Sở Khuynh Thiên rơi xuống nước trần tình Ngôn Thiếu Triết dỗ dành Ngũ Minh"],[5,126370425,126370425,"Vương Ngôn vượt khỏi đám đông dắt tay Hàn Nhược Nhược trở về"],[6,126370425,126370425,"Bên bờ dựng ranh giới nắm tay ngắm đại hội nhân duyên"],[7,126370425,126370425,"Nắm tay nhận ra Vương Đông Nhi đón nhận năm người khiêu chiến"],[8,126370425,126370425,"Hư nhược phân trận cực băng lĩnh vực định đoạt năm người"],[9,126370425,126370425,"Nghê Thường giải đông Vương Đông Nhi hiện dung mạo thật"]]],["Hải Thần Duyên · Màn 4: Hồn khế nhập các, chuẩn bị săn hoàn",126370425,126370428,[[1,126370425,126370426,"Bóng hình Vương Thu Nhi thành bí ẩn nhận tình giao cẩm nang"],[2,126370426,126370426,"Họp Hải Thần Các kể lai lịch của dị sư cùng Tuyết Nữ hồn linh"],[3,126370426,126370426,"Mật lập nghiên cứu hồng sắc tạm hoãn đàm phán hồn thú"],[4,126370426,126370426,"Tặng phương pháp khế ước được chọn làm người thừa kế cách thế"],[5,126370426,126370426,"Điều tra hành trình Thu Nhi bị răn dạy gặp lại Chu Y"],[6,126370426,126370426,"Hai dung nhan đối diện nhau điều tra Hoàng Kim Long"],[7,126370426,126370427,"Khế ước vào kho đêm về tiếp tục cùng nhau tu luyện"],[8,126370426,126370428,"Ba ngày mài mòn Hùng Vương cưỡng ép câu hồn phách"]]],["Đường Môn lớn mạnh · Màn 1: Thất Quái tái tụ, mài chiến trận",126370427,126370429,[[1,126370427,126370427,"Chờ phê duyệt săn hoàn Thất Quái hẹn chiến các học trưởng"],[2,126370427,126370427,"Vương Ngôn nhắc lại trách nhiệm Thất Quái bảo vệ vinh quang"],[3,126370427,126370427,"Đổi trận phá Kim Ô Từ Tam Thạch trúng chiêu bị trói buộc"],[4,126370427,126370427,"Khốn trụ Sở Khuynh Thiên Hoảng Kim Chân Thân định đoạt bại cục"],[5,126370427,126370427,"Vương Ngôn bình phẩm bảo lưu Thất Quái lại tiếp tục mài giũa"],[6,126370427,126370429,"Chuẩn y viện trợ tám người xuất phát đến Tinh Đấu"],[7,126370428,126370428,"Hiên Tử Văn lén tặng pháo đài tự hành toàn địa hình"],[8,126370429,126370429,"Cá nướng tụ họp đội ngũ chia sẻ tinh thần đổi quyền chủ khống"],[9,126370429,126370429,"Song trận khốn vượn Điệp Vẫn lưu lại đòn đánh cuối cùng"],[10,126370429,126370429,"Đội trưởng gánh vác trách nhiệm điều phối Mặc Hiên thành Hồn Đế"]]],["Đường Môn lớn mạnh · Màn 2: Song vương lấy hoàn, gặp gấu săn",126370429,126370430,[[1,126370429,126370429,"Rừng sâu chọn chỗ đóng trại luân phiên canh gác đến lượt Song Vương"],[2,126370429,126370429,"Tranh chấp chiếc bánh nóng chạm vào vết thương lòng cũ"],[3,126370429,126370429,"Đêm khuya tâm sự về mẹ nhớ ơn chiếc bánh nướng"],[4,126370429,126370429,"Nguyệt hoa kim thăng phá vòng vây của bầy khỉ đầu chó"],[5,126370429,126370429,"Nhường vương hoàn giao hẹn dọn đường xếp xác thú đóng băng"],[6,126370429,126370429,"Thi thể đóng băng nổ tung Tử Ảnh Sư mất hoàn bảo vệ trại"],[7,126370430,126370430,"Buổi sáng ngưng tụ sáu hoàn chuyện bánh nướng sưởi ấm lòng Đông Nhi"],[8,126370430,126370430,"Hoàng Kim Thương diệt Mặc Báo hiển lộ uy lực thần khí"],[9,126370430,126370430,"Ngụy trang tông môn giấu thực lực đi theo ba vị trưởng lão"],[10,126370430,126370430,"Dò xét gấu mẹ sinh nở nhận ra cạm bẫy cướp gấu con"]]],["Đường Môn lớn mạnh · Màn 3: Thương gãy ba tà, vận mệnh dung hợp",126370430,126370501,[[1,126370430,126370430,"Hai tia sấm phá vây lén vào huyệt động đoạt gấu con"],[2,126370430,126370430,"Thu Nhi giúp gấu mẹ đánh lui ba hồn thú quỷ dị vây công"],[3,126370430,126370430,"Băng vực cứu Vương Thu Nhi gãy thương thu thập hồn gấu mẹ"],[4,126370430,126370430,"Bỏ chạy gặp tập kích ngoài ý muốn hồn lực dung hợp"],[5,126370430,126370430,"Tịnh hoá hồn phách giáp vàng đẩy lui địch nhân bị thương bỏ trốn"],[6,126370430,126370430,"Tiếng rồng ngâm định danh theo dấu vết tìm về chiến đội"],[7,126370430,126370430,"Quả tím bị huỷ hoại vẫn cùng nhau chia đôi chiếc bánh nóng"],[8,126370430,126370430,"Sói vượn hợp kích Hoàng Kim Long Khải hộ mệnh"],[9,126370430,126370430,"Khâu miệng vết thương đút máu tươi cứu mạng cả hai cùng ngất"],[10,126370430,126370430,"Ba kẻ tà đạo thoái lui đội ngũ chính lần theo tiếng động"],[11,126370430,126370501,"Gặp lại xác nhận còn sống Vương Đông Nhi tin tưởng không chút nghi ngờ"]]],["Đường Môn lớn mạnh · Màn 4: Cứu thương nuôi trẻ, mỗi người lấy hoàn",126370430,126370504,[[1,126370430,126370502,"Từ chức rời trường đuổi theo kiếm khách gia nhập Đường Môn"],[2,126370501,126370501,"Thuật lại hiểm cảnh giấu kín bí mật giục phục hồi hai gấu con"],[3,126370501,126370501,"Cứu sống gấu con hỏi thức ăn hai cô gái trải lòng nói chuyện"],[4,126370501,126370501,"Mổ xác sói lấy ba hồn cốt quyết định phân chia và quyên tặng"],[5,126370501,126370502,"Dưỡng thương mang theo gấu con lại tiến vào vùng hạch tâm"],[6,126370502,126370502,"Pháo đài tự hành hộ vệ gấu con mở ra hướng đi mới"],[7,126370502,126370502,"Nhận ra năng lực thác ấn chờ hai hồn thú kiệt sức"],[8,126370502,126370502,"Bắn pháo vây giữ song thú mỗi người đều đạt được hồn hoàn"],[9,126370502,126370504,"Săn hoàn hoàn tất về nhà mang theo ấu thú trở về Hải Thần Các"]]],["Đường Môn lớn mạnh · Màn 5: Kiếm sư nhập môn, hai đội thành hình",126370504,126370506,[[1,126370504,126370505,"Nghỉ ngơi gây hiểu lầm nụ hôn đầu xoá tan nỗi e thẹn"],[2,126370505,126370505,"Diễn tập cơ giáp nhân hình nhận được sự ủng hộ thử nghiệm"],[3,126370505,126370505,"Cơ hội chia hai đội Sử Lai Khắc Thất Quái chọn Đường Môn"],[4,126370505,126370505,"Thăm thầy gặp Kiếm Si Vương Thu Nhi đứng ra tiếp chiến"],[5,126370505,126370505,"Hai đòn bẻ gãy thanh kiếm nghênh đón gia nhập Đường Môn"],[6,126370505,126370505,"Hiên sư gia nhập tông môn tiếp quản đường chế tạo hồn khí"],[7,126370505,126370505,"Mang theo hai gấu con cùng chúc mừng môn phái mới"],[8,126370505,126370506,"Suốt đêm bàn về hồn đạo khí xác định con đường chuyên tu"],[9,126370506,126370506,"Muốn có pháo đài tự hành Mặc Hiên lập lời thề nhập môn"],[10,126370506,126370506,"Kinh Tử Yên tấn công rùa phòng thủ kết thúc bằng hoà hoãn"]]],["Đường Môn lớn mạnh · Màn 6: Kim thương phá trận, nương tay vì tình",126370506,126370520,[[1,126370506,126370506,"Kiếm ý tịch mịch ép Bối Bối thi triển Quang Long Lôi Vực"],[2,126370506,126370506,"Bàn về kiếm thuật phối hợp xác định tình cảm cùng nhau song tu"],[3,126370506,126370520,"Mượn vốn viện trợ xây Hồn Đạo Đường đổi tên thành Hiên Đường"],[4,126370507,126370507,"Hai đội ngũ định danh tuyên bố thể thức thi đấu mới"],[5,126370507,126370507,"Qua hồ nhận ra Vương Đông Nhi Thu Nhi thị uy trước tân đội"],[6,126370507,126370507,"Quang Minh Điệp phá thuật triệu hoán liên tiếp giành bốn trận thắng"],[7,126370507,126370507,"Pháo đài phong toả bầu trời Ninh Thiên nhận lấy thất bại"],[8,126370507,126370507,"Hoàng Kim Thương xuyên kích phá giải pháo đài tự hành"],[9,126370507,126370507,"Băng vực dẫn dụ song chưởng hai bên đều giữ lại đường lui"],[10,126370507,126370507,"Giải trừ đóng băng chạm đến cơn giận hiểu lầm làm tổn thương Đông Nhi"]]],["Đường Môn lớn mạnh · Màn 7: Thiên Mộng làm linh, mở cẩm nang",126370507,126370508,[[1,126370507,126370507,"Gặp lại trong thức hải Thiên Mộng Băng Tằm hoá thành hồn linh"],[2,126370507,126370507,"Ngọc hoàn hoá thành khiên phát hiện cẩm nang phong ấn"],[3,126370507,126370508,"Mượn Thiên Mộng giải phong ấn đêm tĩnh lặng khôi phục tinh thần"],[4,126370508,126370508,"Kinh hãi nghe tin ám thương vứt bỏ hẹn ước đi tìm thần dược"],[5,126370508,126370508,"Chặn đường cùng đồng hành cấp tốc bay tới Thiên Đấu Thành"],[6,126370508,126370508,"Lặng lẽ rời khỏi Hải Thần Các mọi người đổ xô tìm kiếm"],[7,126370508,126370508,"Phong ấn bị phá từ sớm hai tông chủ lo lắng nguy hiểm"],[8,126370508,126370508,"Đôi chân dung hợp hồn cốt thực chất thức tỉnh kỹ năng thuấn di"],[9,126370508,126370508,"Lạc vào không phận nương tay phá vây"],[10,126370508,126370508,"Rừng thưa ẩn nguy nan vẫn vì Đông Nhi tiến bước"]]],["Đường Môn lớn mạnh · Màn 8: Đường hiểm băng hỏa, thử lòng thật",126370508,126370509,[[1,126370508,126370509,"Nhận rõ chướng khí chỉnh pháo đài đêm bàn Băng Hỏa"],[2,126370509,126370509,"Khai hỏa phá tan độc vân hạ xuống độc lâm"],[3,126370509,126370509,"Dùng cực hàn đổi hộ tráo dựng mắt định vị sơn cốc"],[4,126370509,126370509,"Bích Lân phản hỏa bức lùi lên không trung"],[5,126370509,126370509,"Cầu hỏi nhược điểm chia đường định lại kế sách"],[6,126370509,126370509,"Thu Nhi trở lại cùng Tuyết Nữ toả hàn khí phá trận"],[7,126370509,126370509,"Né tránh dây leo hạ xuống cốc ngắm kỳ cảnh Băng Hỏa"],[8,126370509,126370509,"Thử thách với hoa U U cất lời nghênh đón khách"],[9,126370509,126370509,"Hỏi xin sách gặp thử thách Thu Nhi chịu uống dược thảo"],[10,126370509,126370509,"Thu Thuỷ Lộ vào Linh Mâu Thu Nhi giơ thương bức hỏi"],[11,126370509,126370509,"Linh Mâu biến đổi thành song đồng hỏi lại đường lui"]]],["Đường Môn lớn mạnh · Màn 9: Tuyết kiếm đoạt thư, máu nhuộm đỏ",126370509,126370517,[[1,126370509,126370509,"Dương Tuyền bảo vệ Hạnh Kiều Sơ khiến trận đầu thất thế"],[2,126370509,126370509,"Mượn hàn tuyền gọi Tuyết Đế dùng uy áp đoạt sách"],[3,126370509,126370509,"Thân thể dung nạp hàn băng xoa dịu nguy cơ phát nổ"],[4,126370509,126370509,"Trả lại bảo vật vượt ải nhận Đường Tam là tổ tiên"],[5,126370509,126370511,"Phân biệt dược thảo bổ sung bí lục kết lại thiện duyên"],[6,126370509,126370517,"Mười ngày khắp nơi tìm kiếm ngóng tin Hoắc Vũ Hạo"],[7,126370511,126370511,"Uống lệ nóng Băng Tuyền hái Tương Tư Đoạn Trường Hồng"],[8,126370511,126370513,"Thu Nhi xin thảo dược cõng Hoắc Vũ Hạo về học viện"],[9,126370513,126370513,"Bảo vệ trước cổng giằng co chờ giải thích sự tình"]]],["Đường Môn lớn mạnh · Màn 10: Hai nữ giữ tình, thức trắng chăm người hôn mê",126370513,126370619,[[1,126370513,126370513,"Thu Nhi kể chuyện tìm tiên thảo mọi người rõ chân tướng"],[2,126370513,126370513,"Tâm huyết nối liền tính mạng Đông Nhi đón lấy người yêu"],[3,126370513,126370513,"Các y sư hội chẩn Hoắc Vũ Hạo tĩnh dưỡng bảo toàn tính mạng"],[4,126370513,126370527,"Nửa tháng ngày đêm túc trực đánh thức người bị thương"],[5,126370513,126370619,"Thực chiến tôi luyện ép chiến đội học viện mạnh lên"],[6,126370523,126370523,"Sáu vòng kim loại kích phát chân thân Sâm Nhiên"],[7,126370528,126370528,"Tỉnh lại xem xét thương thế Đông Nhi gặng hỏi cẩm nang"]]],["Đường Môn lớn mạnh · Màn 11: Dẫn hàn phục hồn, ngồi xe lăn xuất chinh",126370528,126370917,[[1,126370528,126370530,"Tinh thần ngưng hình cầu viện Huyền lão nhưng phải chịu phạt"],[2,126370530,126370608,"Mô phỏng cơ thể mười ngày định phác đồ chữa trị từng bước"],[3,126370608,126370609,"Đả thông chi dưới trước rồi hồi phục kinh mạch tay"],[4,126370610,126370610,"Mổ ngực trừ hỏa độc phong toả ba chi khôi phục hồn lực"],[5,126370610,126370619,"Thông mạch dưỡng thân dùng xe lăn Hoàng Kim Thụ thay bước"],[6,126370616,126370616,"Muốn đoạt giải dùng dược liệu đột phá ngưỡng cửa bảy mươi"],[7,126370617,126370707,"Học viện góp vốn Hồn Sư hệ thổ xây công xưởng"],[8,126370618,126370917,"Thương hội gom mua kim loại đẩy giá vật liệu tăng vọt"],[9,126370619,126370619,"Trước trận phân công ở lại Kiếm Si xin cùng xuất chinh"],[10,126370619,126370619,"Dẹp yên phản đối chuẩn thuận cho Thánh Linh Giáo dự thi"],[11,126370619,126370619,"Ổn định thế dung hợp luyện thành chiến thuật đổi vị trí"]]],["Đại hội Minh Đô · Màn 1: Ngồi xe lăn tới Minh Đô, lần đầu gặp Nhã",126370620,126370620,[[1,126370620,126370620,"Ngồi xe lăn ra thành Quý Tuyệt Trần dùng kiếm ý phục chúng"],[2,126370620,126370620,"Dạo ngự hoa viên bàn việc quân chuẩn bị đại tái"],[3,126370620,126370620,"Nghỉ chân nấu ăn ngoài thành kết duyên cùng Thiên Giáp Tông"],[4,126370620,126370620,"Một kiếm chém nát hộ khải nhưng lưu lại mạng sống"],[5,126370620,126370620,"Đến Minh Đô nhận phòng công chúa Cửu Cửu trao lệnh bài"],[6,126370620,126370620,"Kiểm tra thân thể gặp lại Đường Nhã Bối Bối đau lòng ngất đi"],[7,126370620,126370620,"Kiểm tra tuổi vào phòng nhỏ Bối Bối giao lại quyền chỉ huy"],[8,126370620,126370620,"Cầm lệnh bài báo tin nguy cấp khiến công chúa chấn động"],[9,126370620,126370620,"Hộ vệ thử gây áp lực Hứa Cửu Cửu vội đuổi theo xin lỗi"],[10,126370620,126370620,"Mở pháo nỗ kiểm tra tính năng dẫn dụ đơn đặt hàng"]]],["Đại hội Minh Đô · Màn 2: Mua sắm song ước, nhiếp chính khai mạc",126370620,126370624,[[1,126370620,126370622,"Về nước thử nghiệm pháo nỗ rồi trở lại Minh Đô"],[2,126370620,126370621,"Đêm suy tính kế hoãn chiến sáng hôm sau bàn việc quân"],[3,126370621,126370621,"Trương Lạc Huyên thăm bệnh Bối Bối giấu chuyện Đường Nhã"],[4,126370621,126370621,"Bối Bối kể hôn ước từ nhỏ khó lòng giải trừ"],[5,126370621,126370621,"Đổi diện mạo giấu kỹ năng chuẩn bị trận đào thải đầu"],[6,126370621,126370621,"Ở biệt thự trên không khuyên Thu Nhi giữ vững tự tôn"],[7,126370622,126370622,"Quy định mới gây tranh cãi khách hai nước cùng tới cửa"],[8,126370622,126370622,"Hai nước cùng ký hợp đồng mua vũ khí Đường Môn"],[9,126370623,126370624,"Bốc thăm vào đấu trường Nhiếp Chính Vương tuyên bố khai mạc"],[10,126370624,126370624,"Mộng Hồng Trần thắng sáu trận ép địch dùng hộ tráo"]]],["Đại hội Minh Đô · Màn 3: Tuyết Linh liên thắng, thu nhận Thu Thu",126370624,126370625,[[1,126370624,126370624,"Tin đêm viện binh Bản Thể Tông bí mật lẻn vào Minh Đô"],[2,126370624,126370624,"Mộng Hồng Trần bám lấy Vương Đông khiến Đông Nhi giận dữ"],[3,126370624,126370624,"Hoàng thất điều tra Vũ Hạo Đường chủ Hồng Trần muốn diệt trừ"],[4,126370625,126370625,"Tiểu Tuyết Nữ liên tiếp đóng băng ba người Địa Long Môn"],[5,126370625,126370625,"Vẫn Diệt bị áp chế Nam Thu Thu đánh cược vào Đường Môn"],[6,126370625,126370625,"Âm thầm phóng tinh thần kích giành trọn mười hai điểm"],[7,126370625,126370625,"Mẹ định thời hạn Nam Thu Thu bái nhập Đường Môn"],[8,126370625,126370625,"Thôn hồn giết ngay trận đầu bức lui Học viện Thiên Đô"],[9,126370625,126370625,"Nghi ngờ Tiểu Đào Hoắc Vũ Hạo dùng tinh thần khẽ gọi"],[10,126370625,126370625,"Tiệc trưa đón người mới lại tranh chấp chỗ ở"]]],["Đại hội Minh Đô · Màn 4: Thất thuẫn nghịch thời, đổi đội tấn cấp",126370625,126370721,[[1,126370625,126370625,"Xông vào phòng bắt gặp đôi tình nhân bày tỏ tình cảm"],[2,126370627,126370628,"Vòng một khép lại các đội thăng cấp đổi chỗ nghỉ"],[3,126370628,126370628,"Đái Hoa Bân phá giáp thắng hai trận rồi đổi người"],[4,126370628,126370628,"Luân phiên rèn quân đoạt trọn bốn điểm đấu đơn"],[5,126370628,126370628,"Bảy khiên hợp nhất dồn chiến đội Sử Lai Khắc vào thế hiểm"],[6,126370628,126370628,"Nghịch chuyển thời gian tăng phúc phá tan cự thuẫn"],[7,126370628,126370628,"Luân phiên rèn quân đồng thời trù tính mua kim loại"],[8,126370628,126370721,"Ba đợt do thám mất tích Tinh Vân Đấu La đứt liên lạc"],[9,126370629,126370629,"Từ Tam Thạch phá tóc rắn thắng hai trận rồi rời sàn"],[10,126370629,126370629,"Bốn người thắng trận đoàn đội giữ sức thăng cấp"]]],["Đại hội Minh Đô · Màn 5: Lập uy dưới lòng đất, gặp kình địch",126370629,126370704,[[1,126370629,126370629,"Nguồn hàng bị chặn chuyển sang thi đấu dưới lòng đất"],[2,126370629,126370629,"Cắt bàn chế tác đạo khí cả hai vượt ải tư cách"],[3,126370629,126370629,"Giết chết quản sự lập uy thế Tà Hồn Sư"],[4,126370629,126370629,"Tịnh hoá tà hồn dùng thân phận giả thu phục Thần An"],[5,126370629,126370629,"Về phòng phân tích liên minh linh cảm thế cục mờ ám"],[6,126370629,126370629,"Quất Tử hé lộ thân phận nữ hoá giải nghi ngờ của Nhiếp Chính Vương"],[7,126370630,126370701,"Tránh đọ sức mạnh dựa vào điểm số nhỏ thăng cấp"],[8,126370702,126370702,"Khắc bình sữa tinh xảo dùng lợi ích giữ mối làm ăn"],[9,126370702,126370703,"Rơi vào cùng bảng quyết đấu với cựu địch Nhật Nguyệt"],[10,126370704,126370704,"Kẻ thù dàn trận lạnh lùng chuẩn bị nghênh chiến"]]],["Đại hội Minh Đô · Màn 6: Băng tuyết phá đội cũ Nhật Nguyệt",126370704,126370705,[[1,126370704,126370704,"Quang Thần phản pháo mũi nhọn đen đoạt mạng Thời Hưng"],[2,126370704,126370704,"Lao nhanh trăm mét tháo dỡ trọng pháo đài"],[3,126370704,126370704,"Bị đánh lén sau khi phân định phản sát cự ly trăm mét"],[4,126370704,126370704,"Lạnh lùng thay tướng giăng lưới bạc chặn đà xông"],[5,126370704,126370704,"Châm tê liệt xuyên tim Trịnh Chiến ra tay dừng trận"],[6,126370704,126370704,"Nhật Nguyệt bỏ đấu đoàn đội Đường Môn vang danh"],[7,126370704,126370704,"Trị thương thổ lộ tâm tình tìm lại chính mình"],[8,126370705,126370705,"Thi đấu đêm hộ chủ cự tuyệt mọi nhục mạ"],[9,126370705,126370705,"Cắt nhanh giành trước khiến đối thủ mất ba mươi vạn tiền cược"],[10,126370705,126370705,"Lấy lại Sinh Linh Khắc Đao đẽo gọt bàn gỗ"]]],["Đại hội Minh Đô · Màn 7: Đổi trận phong long, lại giành thắng",126370706,126370706,[[1,126370706,126370706,"Kiếm ý hộ đội nhận ra tung tích cựu học viên"],[2,126370706,126370706,"Lục mang dẫn dụ Hạo Thiên Chuỳ đập gãy gai nhọn"],[3,126370706,126370706,"Hút máu bị phản phệ Biên Bức Hồn Sư tự diệt vong"],[4,126370706,126370706,"Chị gái phạm quy báo thù bị xử thua cuộc"],[5,126370706,126370706,"Vung đỉnh hao tổn hộ giáp chấn bại trường đao"],[6,126370706,126370706,"Ba giây phong toả cự xà liên kích chấn thương kẻ địch"],[7,126370706,126370706,"Pháo tự dẫn chia cắt trận hình đánh lui thích khách"],[8,126370706,126370706,"Hoán vị giáp kích Cai Ẩn dùng phân thân đào tẩu"],[9,126370706,126370706,"Băng Thần Tuyết Vực đóng băng hai trụ cột Minh Ngọc Tông"],[10,126370706,126370706,"Rã đông kèm giao ước Kiếm Si đứng ra nhận chiến"]]],["Đại hội Minh Đô · Màn 8: Giải đấu đen kim loại, thêm bạn mới",126370706,126370714,[[1,126370706,126370706,"Báo tin thắng trận giải toả tâm lý Bối Bối giấu sự thật"],[2,126370706,126370706,"Công chúa nghe mật báo chấn động hạ lệnh truy xét"],[3,126370707,126370707,"Giải đấu ngầm tranh tài đặt cược lớn vào sàn đấu"],[4,126370707,126370707,"Đúc rèn tinh xảo hẹn nhau cùng thử pháo"],[5,126370707,126370707,"Địch bắn lệch tự hại mình Vũ Hạo ngồi xe lăn thắng trận"],[6,126370707,126370707,"Uống rượu bàn kỹ nghệ ngỏ ý giữ lại pháo nỗ"],[7,126370707,126370707,"Mượn rượu tan băng thoả thuận thu nạp Cao Đại Lâu"],[8,126370708,126370714,"Liên tiếp thắng trận dưỡng sức chờ gặp Học viện Sử Lai Khắc"],[9,126370709,126370709,"Nguyên soái nhận pháo nỗ coi trọng trang bị quân đội"],[10,126370713,126370713,"Khát khao vô địch gắn kết chiến đội mới"]]],["Đại hội Minh Đô · Màn 9: Kim long thương quyết, Hồng Trần lưu luyến",126370713,126370714,[[1,126370713,126370713,"Từ Thiên Nhiên hứa hẹn ngôi vị quán quân và dọn đường cho đội Nhật Nguyệt"],[2,126370714,126370714,"Vương Thu Nhi vung Hoàng Kim Thương chớp nhoáng đâm xuyên Hồn Sư Khô Lâu"],[3,126370714,126370714,"Vương Thu Nhi súc thế mũi thương bức lui Mộng Hồng Trần"],[4,126370714,126370714,"Đinh Tiểu Bố kích hoạt nhiều tầng hộ tráo du đấu cản Vương Thu Nhi"],[5,126370714,126370714,"Cửu Diệu trận chặn long thương và Tào Cẩn Hiên khoá thời gian phá khống"],[6,126370714,126370714,"Thương rồng đánh thương Băng Cáp và pháo tuyến vòng đoạt mạng"],[7,126370714,126370714,"Hoắc Vũ Hạo ngầm trợ lực áo giáp băng và tiếng rồng ngâm giải vây"],[8,126370714,126370714,"Trịnh Chiến tuyên bố Viện Sử Lai Khắc chiến thắng bước vào vòng trong"],[9,126370714,126370714,"Hoắc Vũ Hạo thẳng thắn chuyện dung hợp rồi trị thương chuẩn bị tái đấu"],[10,126370714,126370714,"Trưng bày kim loại quý hiếm kích thích cược lớn tranh tốp ba"]]],["Đại hội Minh Đô · Màn 10: Thần Lộ truyền pháp, hôi hoàn thức tỉnh",126370714,126400717,[[1,126370714,126370714,"Hoắc Vũ Hạo giả yếu cược đấu đoạt Hắc Ám Thanh Long"],[2,126370714,126370715,"Hoắc Vũ Hạo hoàn thành tấm khiên phức hợp vào phút chót"],[3,126370714,126370714,"Thánh Linh Giáo quan sát tấm khiên và muốn thu phục thiên tài"],[4,126370714,126370714,"Nam Cung Oản mất dấu người thắng và Thần An bí mật che giấu manh mối"],[5,126370714,126400717,"Tiếu Hồng Trần dưỡng thương dài ngày để dần khôi phục nguyên khí"],[6,126370715,126370715,"Hoà Thái Đầu bẫy cầu phản pháo lôi đình tiến vào tốp ba"],[7,126370715,126370715,"Hoắc Vũ Hạo mở khoá hồn hoàn xám dùng điêu linh phá tráo"],[8,126370715,126370715,"Lĩnh thưởng vật cược rồi chọn ngõ hẻm bí mật thoát thân"],[9,126370715,126370715,"Trao tặng khắc đao vì tin tưởng và Vương Đông Nhi từ chối làm nội gián"],[10,126370715,126370715,"Tàn ảnh Y Lai Khắc Tư truyền pháp sáng tỏ bản chất hồn hoàn xám"]]],["Đại hội Minh Đô · Màn 11: Bối Bối trở về thử giới, chia hai giải",126370715,126370719,[[1,126370715,126370715,"Bối Bối hồi phục cùng dùng bữa và bàn chuyện nhường ngôi đầu bảng"],[2,126370715,126370715,"Thử nghiệm bước vào bán vị diện và đặt lại ước thúc"],[3,126370716,126370716,"Loạn Phi Phong tranh tài cao thấp và kịp thời dừng đấu"],[4,126370716,126370716,"Trách phạt vi phạm lệnh đội và hoà giải nhờ giáp hộ cổ tay"],[5,126370718,126370718,"Bốc thăm né tránh đồng môn và Đường Môn chạm trán Tuyết Ma Tông"],[6,126370718,126370719,"Đề phòng Bản Thể Tông mai phục và chuẩn bị cho hai giải đấu"],[7,126370719,126370719,"Hoắc Vũ Hạo ngày ngày hoá băng giúp cánh tay trái cử động trở lại"],[8,126370719,126370719,"Băng Đế thức tỉnh giải thích rõ về hồn hoàn cuối cùng"]]],["Đại hội Minh Đô · Màn 12: Kiêu Dương mượn mặt trời, thắng lôi đài",126370720,126370720,[[1,126370720,126370720,"Hai nàng dung mạo giống nhau hoá giải khúc mắc trước trận"],[2,126370720,126370720,"Ngự y ổn định thương thế cho Kính Hồng Trần để lôi kéo lòng người"],[3,126370720,126370720,"Vương Thu Nhi giẫm nát hộ tráo áp đảo rồi lập tức khoá cổ đối thủ"],[4,126370720,126370720,"Võ hồn Thái Dương toả sáng và đối thủ mạnh mẽ súc thế"],[5,126370720,126370720,"Mượn sức nóng mặt trời tôi luyện và giành bốn trận thắng đi tiếp"],[6,126370720,126370720,"Đàm đạo về hồn đạo khí và lập chí bảo vệ đất nước ngăn chiến tranh"],[7,126370720,126370720,"Quan sát kiếm khí phá rồng và lật ngược tình thế lôi đình"],[8,126370720,126370720,"Phân tích đối thủ Bản Thể Tông và ấn định người xuất chiến đầu tiên"]]],["Đại hội Minh Đô · Màn 13: Song sinh long hợp, đánh bại tuyết ma",126370720,126370720,[[1,126370720,126370720,"Tinh La bỏ cuộc và Hứa Cửu Cửu đưa ra lời cảnh báo"],[2,126370720,126370720,"Hoắc Vũ Hạo dụ đối phương tấn công rồi sao chép chưởng lực đáp trả"],[3,126370720,126370720,"Dùng ảo ảnh dụ đòn đá rồi phản kích bẻ gãy xương đối thủ"],[4,126370720,126370720,"Nữ Thần Hàng Lâm ngưng tụ thiếp mời khiến địch thương tích chịu thua"],[5,126370720,126370720,"Từ Tam Thạch dùng thuỷ vực triệt tiêu thế công rồi nhận thua"],[6,126370720,126370720,"Từ Thiên Nhiên ngầm chỉ thị trọng tài xử ép khiến hai bên cùng tổn thất"],[7,126370720,126370720,"Từ chối sửa chữa võ đài và lập tức bước vào đoàn chiến"],[8,126370720,126370720,"Hồn đạo pháo đánh phủ đầu và Bản Thể Tông phản kích khống chế"],[9,126370720,126370720,"Trói rồng liên hợp dung hợp kỹ hạ thủ lưu tình giành chiến thắng"],[10,126370720,126370720,"Hoá giải hiềm khích sau trận thắng và hẹn ngày tái đấu"],[11,126370720,126370720,"Từ Thiên Nhiên nhìn rõ chênh lệch nhưng vẫn muốn thâu tóm tất cả"],[12,126370720,126370720,"Từ chối lời mời đồng hành mập mờ của hai vị công chúa"]]],["Đại hội Minh Đô · Màn 14: Mưu kho phong thành, tranh suất vào vòng trong",126370720,126370722,[[1,126370720,126370720,"Ban đêm gặp gỡ Thần An đặt cọc mua kim loại quý hiếm"],[2,126370720,126370720,"Tinh thần phân thân lần theo dấu vết tìm ra kho hàng thật"],[3,126370720,126370720,"Huyền lão đích thân trinh sát Tây Sơn không thấy mai phục lớn"],[4,126370721,126370721,"Tiết lộ kế hoạch phong toả thành và dẫn hai công chúa gặp học viện"],[5,126370721,126370721,"Nghi ngờ cạm bẫy Tây Sơn và Viện Sử Lai Khắc bảo vệ rút lui"],[6,126370721,126370721,"Từ chối ám sát để giữ mạng và các bên tự lên kế hoạch hành động"],[7,126370722,126370722,"Song long ước định dùng một trận đấu đơn định đoạt vé đi tiếp"],[8,126370722,126370722,"Hoàng Kim Long áp chế Lôi Đình và cú thúc gối định đoạt chiến thắng"]]],["Đại hội Minh Đô · Màn 15: Gọi Nhã bỏ thắng, đoàn phá tà",126370722,126370722,[[1,126370722,126370722,"Bối Bối khích lệ mọi người giữ vững cửa ải và tiên phong đón đánh tà sư"],[2,126370722,126370722,"Ngưng tụ lôi điện khoá lưỡi và bốn chưởng phá tan tà hồn sư"],[3,126370722,126370722,"Phá roi chấn động tinh thần hải và Thánh Long tiêu diệt xương khô"],[4,126370722,126370722,"Tái ngộ tình xưa trên đài đấu và đánh thức ký ức thuở nào"],[5,126370722,126370722,"Ôm thương gọi tên Đường Nhã rồi chịu thua để cứu mạng nàng"],[6,126370722,126370722,"Bối Bối nói dối về ám hiệu để Hoắc Vũ Hạo an tâm"],[7,126370722,126370722,"Tiếp nhận cục diện buông bỏ đấu đơn và âm thầm tiếp viện lên đài"],[8,126370722,126370722,"Hoán vị phụ trợ phá vỡ hư không trấn áp khô lâu chia rẽ địch"],[9,126370722,126370722,"Chân thân Cốt Long liên tiếp phá vỡ mọi phòng ngự"],[10,126370722,126370722,"Bạch ngân quấy nhiễu thần thức và Băng Bạo Thuật mượn lực đoạt mạng"],[11,126370722,126370722,"Điệp long dung hợp ba người tạo đòn băng tuyết tuyệt sát"],[12,126370722,126370722,"Đệ tử chết sạch khiến giáo chủ Thánh Linh Giáo phẫn nộ muốn ra tay"]]],["Đại hội Minh Đô · Màn 16: Lui tà hội minh, cung biến nổi lên",126370722,126370723,[[1,126370722,126370722,"Dương danh cùng ăn mừng chiến thắng trong khi cừu địch rút lui"],[2,126370722,126370722,"Thầy trò hội đàm đổi sang kế hoạch phối hợp tác chiến"],[3,126370722,126370722,"Quán nhỏ bình dân tụ họp bàn định kế hoạch hành động"],[4,126370722,126370722,"Ba mặt phô trương thanh thế và mai phục ở phía tây chờ đợi"],[5,126370723,126370723,"Thăm Bối Bối xem xét thương thế và dặn dò bảo toàn tính mạng"]]],["Đại hội Minh Đô · Màn 17: Phân thần dự giải, ngầm lẻn vào kho",126370723,126370723,[[1,126370723,126370723,"Nhận ra thư cảnh báo của Quất Tử và quyết định đường lui phía tây"],[2,126370723,126370723,"Đến Tịch Thuỷ Minh nghe quy chế và chứng kiến đạn định lượng hạng nặng"],[3,126370723,126370723,"Hoá vỏ phân tách tinh thần lực bắt đầu hành động trên hai tuyến"],[4,126370723,126370723,"Nam Cung Oản tranh đoạt đệ tử hứa tặng đao và trừng phạt sư đệ"],[5,126370723,126370723,"Ba đại thế lực tranh thưởng và tức giận hạ lệnh giết địch"],[6,126370723,126370723,"Dùng kim loại hiếm giữ chân nhân tài và Cao Đại Lâu đi cùng"],[7,126370723,126370723,"Nhật Nguyệt Thần Châm bay lên không trung biểu thị giải thưởng"],[8,126370723,126370723,"Tinh thần phân thân chế tạo vỏ giáp kiên nhẫn chờ bản thể trở về"],[9,126370723,126370723,"Thanh toán số dư nghiệm thu hàng hoá bảo toàn tuyến đường buôn"],[10,126370723,126370723,"Song đại cấp 98 giao tranh và Long Hoàng Đấu La thoái lui"],[11,126370723,126370723,"Chờ viện binh rời kho rồi ám sát Lý Xung đoạt chìa khoá"]]],["Đại hội Minh Đô · Màn 18: Lấy kim trộm kho, vừa kịp thành giáp",126370723,126370723,[[1,126370723,126370723,"Men theo mật mã lặn xuống phá thủ vệ đột nhập nhà kho"],[2,126370723,126370723,"Dùng Sinh Linh Chi Kim ăn mòn cửa và Điệp Long đánh bại thủ vệ"],[3,126370723,126370723,"Chọn kim loại quý do thám kho quân giới rồi dọn dẹp truyền cảnh báo"],[4,126370723,126370723,"Mượn thế lực tà giáo mưu đồ xưng bá và mai phục chờ địch đến"],[5,126370723,126370723,"Huyết Nguyệt huỷ các và rừng hồn đạo pháo bắn lui quân địch"],[6,126370723,126370723,"Khoá chặt ba hướng rồi bức ép đối phương tháo chạy về phía tây"],[7,126370723,126370723,"Thấy tín hiệu lập tức chia đường rút trước về ngoại ô phía tây"],[8,126370723,126370723,"Từ Quốc Trung mất liên lạc với quản sự mắc kẹt thang máy quay về"],[9,126370723,126370723,"Hộ tống Bối Bối ra khỏi thành ẩn nấp trong rừng tiếp ứng thi đấu"],[10,126370723,126370723,"Hồn phách trở về khắc pháp trận hoàn thành chiến giáp kịp giờ"],[11,126370723,126370723,"Tạm dừng tẩy não thiên tài chuyển sang theo dõi sát sao"],[12,126370723,126370723,"Kiểm tra kịp thời hồi thần rồi bước vào chiến giáp tái chiến"],[13,126370723,126370723,"Ngưng băng dùng hủ thực chi quang khéo léo đục thủng kim loại cứng"],[14,126370723,126370723,"Dựa vào kỹ xảo thăng cấp và né tránh chạm trán đồng môn"]]],["Đại hội Minh Đô · Màn 19: Tai bạo đoạt quán quân, rời Tây Sơn",126370723,126370723,[[1,126370723,126370723,"Phá mạnh cửa kho ngầm đụng trúng thiết bị đếm ngược kích nổ"],[2,126370723,126370723,"Khiên vàng chống đao lửa và pháo cự ly gần đoạt mạng đối thủ"],[3,126370723,126370723,"Chiến giáp vờ vụng về rồi tung quyền chấn kinh Lam Nhược Nhược"],[4,126370723,126370723,"Thánh kiếm tiêu diệt tà khí làm chấn động năm vị trưởng lão"],[5,126370723,126370723,"Vong linh quang minh che chở thiên sứ thức tỉnh"],[6,126370723,126370723,"Lên nhận thưởng bị vây hãm và Tà Phượng Hoàng muốn thu nhận đệ tử"],[7,126370723,126370723,"Kho nổ gây chuỗi thảm hoạ và Huyền lão kịp thời cướp hai đồ đệ"],[8,126370723,126370723,"Dùng hồn đạo khí khoan đất trốn về phía đông tránh quân bao vây"],[9,126370723,126370723,"Minh Đức Đường bị huỷ hoại hoàn toàn và hoàng đế đột ngột băng hà"],[10,126370723,126370723,"Mượn tai hoạ yên ổn nội bộ và dồn cừu địch về hướng tây"],[11,126370723,126370723,"Huyền lão truy cứu trách nhiệm tại Tây Sơn và đồng môn cùng nhau gánh vác"],[12,126370723,126370723,"Ép buộc tình cảm sát hại bạn lữ để hiến tế hồ nước"]]],["Càn Khôn Vấn Tình · Màn 1: Hồ khoá hỏi tình, mổ xẻ niệm cũ",126370723,126370724,[[1,126370723,126370723,"Đường cũ lại hiện ra trước mắt và cả đội quây quần đợi trời sáng"],[2,126370723,126370724,"Ba người cùng tu luyện phóng xuất tử kim quang khôi phục nguyên khí"],[3,126370723,126370723,"Nội gián dẫn đường lập mưu ám sát Bạch Hổ nguyên soái"],[4,126370723,126370723,"Diệp Tịch Thuỷ mượn thảm hoạ Minh Đô thu nạp oán linh luyện Tử Thần Tháp"],[5,126370724,126370724,"Sương mù khoá chặt đất trời và đánh dấu khu rừng tìm lối thoát"],[6,126370724,126370724,"Hoắc Vũ Hạo giải thích thuật vong linh giúp sư trưởng giải toả nghi hoặc"],[7,126370724,126370724,"Thuỷ triều vàng kim cuốn trôi mọi người bước vào Càn Khôn Vấn Tình"],[8,126370724,126370724,"Vu Phong và Ninh Thiên sẵn sàng liều mình giãi bày chân tâm"],[9,126370724,126370724,"Bối Bối tình nguyện xả thân cầu mong Đường Nhã trở lại bình thường"],[10,126370724,126370724,"Trương Lạc Huyên thổ lộ tâm can và Bối Bối bàng hoàng nghe chuyện tình xưa"]]],["Càn Khôn Vấn Tình · Màn 2: Hỏi yêu giữa sinh tử, cùng vượt ải",126370724,126370724,[[1,126370724,126370724,"Đái Hoa Bân cùng Chu Lộ đau đớn giãi bày lòng dạ"],[2,126370724,126370724,"Ba người liên tiếp bị hỏi rõ tâm ý người mình yêu"],[3,126370724,126370724,"Tiêu Tiêu khóc vì sinh tử gánh nặng đè vai Hoà Thái Đầu"],[4,126370724,126370724,"Giang Nam Nam nghĩ đến mẹ hiền Từ Tam Thạch chịu ba roi"],[5,126370724,126370724,"Từ Tam Thạch lại chịu phạt hai bạn rơi vào thế hiểm"],[6,126370724,126370724,"Giang Nam Nam cận chiến liên hoàn phá Vu Phong Ninh Thiên"],[7,126370724,126370724,"Đái Hoa Bân nhường ải Chu Lộ một mực đòi đồng hành"],[8,126370724,126370724,"Đấu khải ảo vực giao phong Vương Thu Nhi chủ động nhường ải"]]],["Càn Khôn Vấn Tình · Màn 3: Bỏ ải cứu cha rồi cứu anh",126370724,126370724,[[1,126370724,126370724,"Bối Bối cùng Từ Tam Thạch khốn đốn nơi thành đổ dốc sức tương cứu"],[2,126370724,126370724,"Đái Hoa Bân và Chu Lộ hoá thân thân vệ cùng gánh vác cứu cha"],[3,126370724,126370724,"Gác lại oán thù xưa cùng gánh vác nguy cơ quân đội"],[4,126370724,126370724,"Hồn hoàn giả chấn động soái quân máy dò chặn bước tiến"],[5,126370724,126370724,"Sập núi che chở binh lính Nhật Nguyệt Thần Châm đẩy lui thích khách"],[6,126370724,126370724,"Bỏ qua cửa ải đổi lấy đường sống cho trăm binh lính"],[7,126370724,126370724,"Để lại Thần Châm nhớ ơn cha lại nhận lệnh cứu người"],[8,126370724,126370724,"Thả Diệp Cốt Y cùng viện trợ dùng mắt trinh sát tìm sư huynh"],[9,126370724,126370724,"Hồn kích đoạt mệnh Băng Bạo Cản bẻ gãy đợt truy sát"],[10,126370724,126370724,"Ngoài thành tạm biệt Diệp Cốt Y trở về thung lũng trị thương"]]],["Càn Khôn Vấn Tình · Màn 4: Chân tâm đều rõ, sinh tử luyện",126370724,126370724,[[1,126370724,126370724,"Sinh tử tái tạo ép giao chiến với người áo lam vô danh"],[2,126370724,126370724,"Đuổi rết cứu Chu Lộ nhanh chóng cắt đứt đường độc"],[3,126370724,126370724,"Trở lại căn nhà xưa bỏ nghi thức toàn tâm bảo vệ Giang Nam Nam"],[4,126370724,126370724,"Tình xưa soi tỏ Giang Nam Nam và Từ Tam Thạch giải toả nút thắt"],[5,126370724,126370724,"Thảo nguyên hỏi yêu Trương Lạc Huyên buông bỏ chấp niệm cũ"],[6,126370724,126370724,"Đỉnh núi chịu áp lực nặng lời dụ dỗ nhảy xuống vực sâu"],[7,126370724,126370724,"Bóng hư ảo thấy Đường Nhã được chỉ dẫn tìm kiếm dược thảo"],[8,126370724,126370724,"Kẻ địch ảo khơi dậy huyết hải thâm thù Tiêu Tiêu nguyện cùng gánh vác"],[9,126370724,126370724,"Đỉnh băng tranh phong trông thấy Hoắc Vũ Hạo liền dừng chiến"],[10,126370724,126370724,"Sau màn tiếng người cha kiên quyết mài giũa tôi luyện"],[11,126370724,126370724,"Trận chiến khổ cực kết thúc trở lại thân xác băng giá"]]],["Càn Khôn Vấn Tình · Màn 5: Liều mạng cứu Đông Nhi, Mộng tạm chìm",126370724,126380330,[[1,126370724,126370724,"Vương Đông Nhi liều mạng trước Vương Thu Nhi ôm lấy đường về"],[2,126370724,126370724,"Mọi người trở về nhìn màn sáng đau đớn thấy Vương Đông Nhi tiêu tan"],[3,126370724,126370724,"Vấn Tình ban thưởng mỗi người nhận điều mình mong ước"],[4,126370724,126370724,"Từ chối đổi người yêu mớm tiên thảo kéo dài tính mạng"],[5,126370724,126370724,"Miễn thi ra khỏi cốc một mình đẩy lui Tà Hồn Sư phong hào"],[6,126370724,126370725,"Bay vòng qua biên giới chia nhau hộ tống cứu chữa"],[7,126370724,126370724,"Vương Thu Nhi từ biệt chốn đau buồn đơn độc quay về"],[8,126370724,126380330,"Kính Hồng Trần dần bình phục nhận trọng trách tại Thiên Đấu Thành"],[9,126370724,126370726,"Sau trận thi đấu truy tìm Đường Ngũ bất thành chịu trách phạt"]]],["Giải cứu Nhật Thăng · Màn 1: Từ biệt Đông Nhi phục hồi chân, lại mưu cứu tù",126370725,126371024,[[1,126370725,126370726,"Đưa Vương Đông Nhi về Hạo Thiên Bảo đội áp lực bái biệt"],[2,126370725,126370808,"Chiêu mộ nhân tài tích trữ kim loại cùng ngóng tin tức mẫu thân"],[3,126370725,126370924,"Vẽ tranh hỏi khắp nơi thảo dược lạ vẫn bặt vô âm tín"],[4,126370725,126371024,"Sau thung lũng ngấm ngầm tìm kiếm nhưng không một tin tức"],[5,126370728,126371012,"Bế quan sinh tử làm tan băng giá đôi chân bình phục hoàn toàn"],[6,126370728,126370927,"Hai cô nương mài giũa kiếm chiêu chuyển sang so tài với Huyền Vũ"],[7,126370731,126370731,"Đăng cơ nhận người thân củng cố chỗ dựa vững chắc"],[8,126370808,126370808,"Thánh kiếm diệt vong vẫn nhường bước trước Kiếm Si Quý Tuyệt Trần"],[9,126370808,126370808,"Tin mẹ bị bắt xác thực mưu tính cứu viện đợi thời cơ"],[10,126370809,126371008,"Cục diện yên ả hoàng đế đăng cơ mở rộng đường giao đại pháo"],[11,126370812,126370812,"Ngôn Thiếu Triết bảo hộ hai nữ tử thu hoạch thêm hồn hoàn thứ sáu"]]],["Giải cứu Nhật Thăng · Màn 2: Đổi cánh dẫn đội, vòng đường biển và đất",126370825,126371031,[[1,126370825,126370825,"Đưa đôi gấu lưu lại sinh sống ở Lạc Nhật sâm lâm"],[2,126370918,126371017,"Bị bắt chịu đày đoạ Phong Lăng buộc phải làm việc sai khiến"],[3,126371001,126371031,"Độn kim loại gia công sáu mươi mốt cỗ cơ giáp"],[4,126371001,126371031,"Tháo cơ giáp khổng lồ chế tạo đấu khải đơn binh"],[5,126371012,126371012,"Tư Quyền Niệm Kiếm bộc phát đẩy lui Huyền Vũ phòng thủ"],[6,126371012,126371012,"Xác định địa điểm cứu tù nhân Hoắc Vũ Hạo nhận trách nhiệm dẫn đội"],[7,126371012,126371012,"Nhận ra đoá hoa màu hồng thấy đường cứu Đường Nhã"],[8,126371012,126371012,"Trước cổng học viện kiềm chế phân tranh ước thúc Nam Thu Thu"],[9,126371012,126371013,"Về Hải Thần Các bàn việc giải cứu đổi phi hành dực xuất thành"],[10,126371013,126371013,"Bảy đôi dực lượn qua rừng bay xuống phía nam giáp biển"],[11,126371013,126371013,"Bắt cá trên mặt băng ven biển cùng nhau nấu nướng"]]],["Giải cứu Nhật Thăng · Màn 3: Thuê thuyền trà trộn vào thành, đêm thấy bóng tù",126371014,126371017,[[1,126371014,126371014,"Vòng đường biển vào cảng đặt thuyền lưu lại đường lui"],[2,126371014,126371016,"Dụ thổ phỉ vào ngõ hẹp quay đầu đến Nhật Thăng Thành"],[3,126371014,126371015,"Tám cường giả vượt biên giới phá huỷ sạch trang bị quân đội"],[4,126371015,126371015,"Tin báo biên cương vào cung tạm hoãn chiến sự với tà giáo"],[5,126371017,126371017,"Chốn hung địa nhìn thấu vận mệnh quyết ý ra tay tương trợ"],[6,126371017,126371017,"Vong linh dụ báo động sáu người trà trộn vào thành"],[7,126371017,126371017,"Tĩnh lặng phong toả hồn lực một mình vượt qua quét kiểm tra"],[8,126371017,126371017,"Cẩn thận dò xét phòng thủ thành chưa thấy bóng dáng tù nhân"],[9,126371017,126371017,"Hai đại hồn linh thức tỉnh bàn bạc chuyện khối đầu cốt"]]],["Giải cứu Nhật Thăng · Màn 4: Tịnh oán cứu bạn, gọi Tiểu Đào trở lại",126371018,126371019,[[1,126371018,126371018,"Đêm khuya dò xét tình cờ gặp Phong Lăng bị giam khốn"],[2,126371018,126371018,"Ba thức tương tư hoá giải oán niệm đưa hồn về cát bụi"],[3,126371018,126371019,"Dọn dẹp chiến trường cứu người tĩnh dưỡng chờ đợi cơ hội"],[4,126371019,126371019,"Khẽ gọi người thương tích quyết định ưu tiên cứu vớt mọi người"],[5,126371019,126371019,"Trong phòng cách ly lắp ráp khí tài cơ giới khổng lồ"],[6,126371019,126371019,"Kiếm tâm thông tỏ gắn bó bên nhau định duyên đôi lứa"],[7,126371019,126371019,"Nhờ cảm ứng vận mệnh tìm ra lối vào cống thoát nước"],[8,126371019,126371019,"Tinh thần thâm nhập thuỷ lao nhận ra độc dược nhìn thấy kẽ hở"],[9,126371019,126371019,"Nhận ra đại tỷ để lộ dao động thoát khỏi ngọn lửa đen"],[10,126371019,126371019,"Chịu thương tích gọi tỷ dừng chưởng trước cổ"],[11,126371019,126371019,"Hút sạch hắc ám gọi về người tỷ tỷ thất lạc bấy lâu"]]],["Giải cứu Nhật Thăng · Màn 5: Pha thuốc mở ngục, phá trận phía nam mở đường",126371019,126371024,[[1,126371019,126371019,"Ngầm bố trí địa lôi kiếm giả trân trọng người thương"],[2,126371020,126371020,"Tách nước nghiệm độc điều chế thành công thuốc giải độc"],[3,126371020,126371020,"Đêm hẹn nội ứng điều tra được tung tích mẹ Nam Thu Thu"],[4,126371021,126371023,"Ngầm hạ thuốc giải độc liên kết mọi người chờ thời cơ"],[5,126371022,126371023,"Song sinh cảm ứng cái chết dẫn đám người đuổi theo hung thủ"],[6,126371022,126371022,"Ba đợt nỏ pháo phá vỡ trận pháp thâu tóm bầu trời"],[7,126371024,126371024,"Chia nhau vào vị trí hứa hẹn ở lại cứu viện"],[8,126371024,126371024,"Đóng băng sông nổ tung phá lao quật khởi bạo phát"],[9,126371024,126371024,"Mượn gương đổi chỗ xông thẳng vào phá tan doanh trại phía nam"],[10,126371024,126371024,"Mở đường khống chế chiến trường cùng nhau phá vỡ viện binh"],[11,126371024,126371024,"Viện binh tới quá sớm quay lại thành đón tiếp bạn đồng hành"]]],["Giải cứu Nhật Thăng · Màn 6: Cứu mẹ gặp phục kích, đốt niệm tru tà",126371024,126371024,[[1,126371024,126371024,"Phá vỡ trận hình chia cánh bay theo đường biển"],[2,126371024,126371024,"Đổ trách nhiệm kéo dài thời gian đuổi theo bảo vệ đệ đệ"],[3,126371024,126371024,"Lẻn vào sân cắt đứt xích sắt cứu thoát mẹ họ Nam"],[4,126371024,126371024,"Về quán trọ gặp phục kích đập nát thân mình phát cảnh báo"],[5,126371024,126371024,"Tái hiện tình cảm dùng huyễn thuật đào thoát vẫn bị vây"],[6,126371024,126371024,"Vương Thu Nhi viện trợ mở mắt đổi mệnh cùng nhau hợp lực"],[7,126371024,126371024,"Dung hợp xuất kiếm vẫn khó lòng phá vỡ phong hào"],[8,126371024,126371024,"Vì đưa Vương Thu Nhi về thắp sáng tinh thần hải"],[9,126371024,126371024,"Đốt cháy niệm lực phá kiếm chém chết Vu Vũ"]]],["Giải cứu Nhật Thăng · Màn 7: Thuỵ thú hiến tế, chở vận quyết biệt",126371024,126371101,[[1,126371024,126371024,"Kim tâm chở người đào tẩu giữa nguy nan thổ lộ tình yêu"],[2,126371024,126371024,"Thuỵ thú hiến tế dập tắt ngọn lửa linh hồn"],[3,126371024,126371024,"Vận Mệnh Đầu Cốt dung hợp trong giờ phút quyết biệt"],[4,126371024,126371024,"Giáng lâm thất bại Đế Thiên giận dữ hạ lệnh tập hợp bầy thú"],[5,126371024,126371024,"Kinh hãi nghe tin thiêu đốt thức hải một mình đuổi theo truy tìm"],[6,126371024,126371030,"Bảy sắc yên lặng dung hợp hai mẹ con bên cạnh che chở"],[7,126371025,126371025,"Điểm danh thiếu người nghiến răng nhổ neo giương buồm"],[8,126371025,126371025,"Tranh quyền đoạt trách giết tướng trong triều đình nảy sinh rạn nứt"],[9,126371030,126371030,"Kim quang vượt qua khe hở bướm rồng giao nhau rực sáng"],[10,126371030,126371101,"Trở về không có tin tức trong âu lo đón nhận báo động"]]],["Thú Thần Truyền Linh · Màn 1: Một mình tìm tà nhãn, thú triều áp thành",126371031,126371101,[[1,126371031,126371031,"Tỉnh lại ngậm ngùi đau buồn gửi lời cảnh báo rồi đơn độc lên đường"],[2,126371031,126371031,"Tránh né hồn thú bất thành hai kẻ địch đồng thời mất mạng"],[3,126371031,126371031,"Vận mệnh khắc chế Tà Nhãn thiêu đốt linh hồn lấy hồn hoàn"],[4,126371031,126371031,"Miễn dịch hứng chịu cơn thịnh nộ tàn lực xuyên thủng đấu khải"],[5,126371101,126371101,"Mây đen ngợp trời toàn thành chuẩn bị nghênh chiến"],[6,126371101,126371101,"Đòi người không thành ngọn lửa đen khai mào đại chiến"],[7,126371101,126371101,"Ba mươi hai nỏ pháo chặn đứng mũi nhọn đàn thú"],[8,126371101,126371101,"Cánh bích thuỷ hộ quân bóng ưng tranh phong kịch liệt"],[9,126371101,126371101,"Kim Long lưu lại tàn hồn che chở Huyền lão hoá Thao Thiết"],[10,126371101,126371101,"Cây hồn trợ giúp Thao Thiết tạm thời phong ấn Thú Thần"]]],["Thú Thần Truyền Linh · Màn 2: Liên pháo giết hổ, bạo thuẫn hộ thê",126371101,126371102,[[1,126371101,126371101,"Báo rõ việc hiến tế được phép hỗ trợ thủ thành"],[2,126371101,126371101,"Luân phiên thủ tường lửa chặn đứng đợt thú triều đầu"],[3,126371101,126371102,"Đêm thú triều bào mòn bình tích năng và trọng pháo"],[4,126371101,126371102,"Thêm hồn hoàn đỏ thăng Hồn Thánh vội về thành nguy"],[5,126371102,126371102,"Liên động tia đỏ diệt cọp đẩy lui thú quân"],[6,126371102,126371102,"Bán hồn cốt đổi vật tư mật báo mức hao năng"],[7,126371102,126371102,"Bốn đại hung thú hợp vây đạn pháo nghênh địch"],[8,126371102,126371102,"Cố đột phá đả thương Hùng Quân nổ khiên hộ vợ"],[9,126371102,126371102,"Lúc nguy nan thổ lộ hết mối tình thầm kín"],[10,126371102,126371102,"Hiểu lầm sinh tử giãi bày chân tâm nhận nhau"]]],["Thú Thần Truyền Linh · Màn 3: Vong linh đẩy thú, bình định sinh tồn chi tranh",126371102,126371104,[[1,126371102,126371102,"Đánh giáp lá cà sắp vỡ trận ánh thụ tục mệnh"],[2,126371102,126371102,"Chín cổng vong linh phá hậu phương giành hơi thở"],[3,126371102,126371102,"Thú quân quay về bao vây cô thành tạm nghỉ"],[4,126371102,126371102,"Vòng qua thú quân về thành hay tin sư phụ còn sống"],[5,126371102,126371102,"Phá phong ấn diệt thế Bản Thể Tông tới viện trợ"],[6,126371102,126371102,"Lại thiêu đốt tinh thần ép Thú Thần đàm phán"],[7,126371102,126371102,"Tuyết Nữ hiện thân giải thích khế ước hồn linh"],[8,126371102,126371102,"Ước định thử nghiệm thú triều rút lui"],[9,126371102,126371104,"Nghiên cứu công khai chiêu mộ trăm Hồn Sư"],[10,126371102,126371102,"Bên hồ trải lòng chuẩn bị cuộc thử nghiệm đầu"]]],["Thú Thần Truyền Linh · Màn 4: Khế ước bình đẳng, hồn linh đầu tiên thành công",126371102,126380203,[[1,126371102,126371102,"Quả kim ngọc dưỡng thân ngưng tụ sức mạnh trở lại"],[2,126371103,126371103,"Tư Đông Quyền lay động tâm tình Thú Thần"],[3,126371103,126371104,"Dung hợp kỹ hai ngày tới hẹn bên rìa rừng"],[4,126371104,126371104,"Kẻ thù cũ mở màn gặp hổ trọng thương tấn công"],[5,126371104,126371104,"Long Vương Trảo trừng phạt Hùng Quân giữ vững thử nghiệm"],[6,126371104,126371104,"Khế ước bình đẳng đầu tiên thành công với hắc hổ"],[7,126371104,126371104,"Trăm lần thử nghiệm thành công chín mươi mốt ca"],[8,126371104,126380203,"Mở rộng thành tạ Đường Môn giới hạn chỉ tiêu truyền linh"],[9,126371105,126371105,"Kiểm tra lại hồn linh phân rõ ranh giới"],[10,126371105,126371105,"Năm bên đồng ý xây dựng Truyền Linh Tháp"]]],["Thú Thần Truyền Linh · Màn 5: Lập tháp ba tháng, nghịch lân lưu thân",126371105,126380315,[[1,126371105,126371204,"Ở lại ngoài rừng nghiên cứu vẽ sơ đồ lưu giữ chú trận"],[2,126371109,126380208,"Tiểu công chúa tự xin ở lại trong quân doanh"],[3,126371204,126371204,"Nghị hội lập quy chế Huyền lão nhậm chức Tháp chủ"],[4,126371204,126380203,"Ba tháng truyền linh dạy thành lứa đầu tiên"],[5,126371216,126380315,"Loan Phượng từ ở lại chuyển sang dốc lòng chỉ dạy"],[6,126380119,126380119,"Ngôn Thiếu Triết từ chối kế vị chuyên tâm bế quan"],[7,126380203,126380203,"Xin rời đi được chấp thuận nhận lấy dây chuyền vảy đen"],[8,126380203,126380203,"Nghịch lân phong thần lập lại chí lớn dài lâu"],[9,126380204,126380204,"Về Hải Thần Các thẳng thắn kể chuyện truyền thừa vong linh"],[10,126380204,126380204,"Các chủ gửi gắm kỳ vọng lãng tử lại cáo từ"]]],["Quân ngũ Bạch Hổ · Màn 1: Bát Giác thành linh, Đông Nhi tỉnh lại mất trí nhớ",126380204,126380205,[[1,126380204,126380204,"Ước hẹn tin về Các lão tiễn bước lên đường"],[2,126380204,126380204,"Trở lại Đường Môn hẹn bạn cùng đi tìm thảo dược"],[3,126380205,126380205,"Cực Băng hộ tống sư huynh lại vào thung lũng độc"],[4,126380205,126380205,"Vận Mệnh truy vấn nhận Lam Ngân Hoàng"],[5,126380205,126380205,"Thu keo giữ phấn chừa đường cứu người"],[6,126380205,126380205,"Bát Giác tự nguyện hiến tinh thể xin theo"],[7,126380205,126380205,"Huyền Băng thành linh hai hồn hoàn đều trọn vẹn"],[8,126380205,126380205,"Chia đường leo đỉnh phá trận cầu kiến Hạo Thiên Tông"],[9,126380205,126380205,"Hồn linh liên kích ép ra lồng bảo vệ cự long"],[10,126380205,126380205,"Nghe tin Đông Nhi tỉnh lại nhưng mất hết ký ức xưa"],[11,126380205,126380205,"Hay tin bình an gượng dậy từ biệt Hạo Thiên Tông"]]],["Quân ngũ Bạch Hổ · Màn 2: Đổi tên nhập ngũ, Hổ đệ khai huyết",126380205,126380310,[[1,126380205,126380206,"Xuống tây nam dịch dung đổi họ về quê"],[2,126380206,126380207,"Quỳ trước mộ khóc lớn định lại chuyện báo thù"],[3,126380208,126380208,"Đường Đông nhập ngũ nâng khoá đá nhận quân giáp"],[4,126380208,126380208,"Chấn chỉnh phòng ở phục chúng trật tự dùng bữa"],[5,126380208,126380208,"Quân dung xuất chúng tạm thời được giao dẫn đội"],[6,126380208,126380208,"Đêm luận bàn nhận đệ đệ giấu tình cảm chỉ dạy"],[7,126380209,126380308,"Ngày luyện quân đêm mài giũa đệ đệ"],[8,126380308,126380308,"Mượn Tinh Bộc thử gan đệ đệ chắn cho công chúa"],[9,126380309,126380309,"Hứa Vân tái chiến vương miện sao thất thủ"],[10,126380309,126380309,"Bị kích động nhuốm máu hoá hổ hiển lộ uy phong"],[11,126380309,126380310,"Ngừng chiến rửa vết thương chiếu lại ký ức giải toả nghi ngờ"]]],["Quân ngũ Bạch Hổ · Màn 3: Phòng tuyến Tây Cương vỡ, huyễn quân cứu cha",126380310,126380310,[[1,126380310,126380310,"Tân binh hai trận hình đánh bại đội thân vệ"],[2,126380310,126380310,"Lộ vết thương nhượng bộ xoá tan ngờ vực của công chúa"],[3,126380310,126380310,"Cấp chín phá núi trảm thủ làm sụp phòng tuyến"],[4,126380310,126380310,"Tiếng nổ xa rung quân doanh thân binh canh giữ thành trì"],[5,126380310,126380310,"Lần theo vận mệnh lên phía bắc tìm quân bị vây"],[6,126380310,126380310,"Chia đường bọc hậu chủ soái phó thác con côi"],[7,126380310,126380310,"Mạo nhận quốc giáo tạo ảo ảnh quân đội thoát vây"],[8,126380310,126380310,"Thân vệ vào cổng chia đồng tử ngăn quân truy kích"],[9,126380310,126380310,"Hoán đổi cha tập kích Diệp Vũ Lâm đoạt châm tẩu thoát"],[10,126380310,126380310,"Thả thân vệ giấu kín thương thế từ biệt phụ thân"]]],["Quân ngũ Bạch Hổ · Màn 4: Nhỏ máu nhận em, vô tình trúng kiềm chế",126380311,126380317,[[1,126380311,126380311,"Bản Thể Tông đột kích gặp Thánh Linh Giáo cản bước"],[2,126380311,126380311,"Trở về doanh trại giấu việc cứu viện nghe tin bảy vạn người chết"],[3,126380312,126380317,"Viện binh tề tựu yên lặng chờ đợi sinh nghi"],[4,126380316,126380316,"Áp chế mọi dị nghị phong hoàng hậu làm thống soái"],[5,126380317,126380317,"Nhỏ máu nhận đệ đệ bộc lộ mối hận năm xưa"],[6,126380317,126380317,"Chặt đứt liên kết trên cao thu gom trinh sát khí"],[7,126380317,126380317,"Bất ngờ thả xuống trời cao thúc giục hổ dung linh"],[8,126380317,126380317,"Trinh sát từ xa phát hiện cạm bẫy kìm chân"],[9,126380317,126380317,"Mất trinh sát khí thúc đẩy Quất Tử phát binh sớm"],[10,126380317,126380317,"Cảnh báo tới phụ thân phản công lập tức nổ ra"]]],["Quân ngũ Bạch Hổ · Màn 5: Tử Thần Bạch Quang thúc lập tân quân",126380317,126380416,[[1,126380317,126380317,"Thử sức tiêu hao pháo trận ép sát chân đèo"],[2,126380317,126380317,"Bạch quang Tử Thần quét sạch toàn bộ Hồn Thánh"],[3,126380317,126380317,"Rời bỏ thân phận tiểu binh cấp tốc về báo tin chiến trường"],[4,126380317,126380318,"Hứa Cửu Cửu nhận trách nhiệm đổi bàn việc chi viện phương bắc"],[5,126380317,126380317,"Ôm nhầm Đường Vũ Đồng xuất quyền gửi gắm nhớ nhung"],[6,126380317,126380317,"Xin thương nghị chuyện Đường Vũ Đồng lại báo cáo quân tình"],[7,126380317,126380317,"Hải Thần Các họp bàn hình thành tân quân Đường Môn"],[8,126380317,126380317,"Về biên cảnh trinh sát dẫn theo Đường Vũ Đồng"],[9,126380317,126380317,"Chốt đội ngũ chờ truyền linh lại lên tiền tuyến"],[10,126380317,126380416,"Bán nợ kim loại hiếm đổi đất đứng chân trong thành"]]],["Hồn hạch Minh Đấu · Màn 1: Thông linh bỏ săn, kim thuẫn hồi nhận",126380317,126380318,[[1,126380317,126380318,"Giao trinh sát khí suốt đêm nhận mệnh lệnh xuất phát"],[2,126380318,126380318,"Giữ kín bí mật của ca ca giả xưng ơn sư phụ"],[3,126380318,126380318,"Bích Cơ chọn hồn thú gặp gỡ trong truyền linh điện"],[4,126380318,126380318,"Bốn người thề chấm dứt săn giết lấy lòng tin"],[5,126380318,126380318,"Thiên Long Mã hoàn thành khế ước Quang Thánh Long ra đời"],[6,126380318,126380318,"Yên Chi thông linh Giang Nam Nam tấn thăng bảy hoàn"],[7,126380318,126380318,"Đồi Mồi giải phóng sinh mệnh Từ Tam Thạch nhận khiên vàng"],[8,126380318,126380318,"Trước mặt nạn nhân cũ thú nhận việc nuốt vàng"],[9,126380318,126380318,"Linh Nhận thăng hoa nghịch lân cắt đứt cảm ứng"],[10,126380318,126380318,"Quyết chí đánh bại Thú Thần giấu nỗi lo xuất phát"],[11,126380318,126380318,"Cùng đi dấy lên rung động nhường bước việc nước"]]],["Hồn hạch Minh Đấu · Màn 2: Nhận nhầm bên suối, mùi xưa tình cũ",126380318,126380329,[[1,126380318,126380318,"Bên suối chuẩn bị cá tìm lại hương vị cũ"],[2,126380318,126380318,"Kim quy thoát xác đánh thắng Kiếm Si"],[3,126380318,126380318,"Cá nướng sưởi ấm lòng người ai nấy giấu tâm sự"],[4,126380318,126380318,"Nửa miếng bánh nướng gợi lại chuyện xưa"],[5,126380318,126380318,"Canh gác kiểm tra thân phận công chúa đón khách quý"],[6,126380318,126380318,"Nắm tay nhau chẳng nhận ra cốt nhục ruột thịt"],[7,126380318,126380318,"Chia sẻ tinh thần năm dặm bàn chuyện trinh sát trên cao"],[8,126380318,126380318,"Lấy quân công đổi tước vị nhưng vẫn cần tự do"],[9,126380318,126380318,"Lòng bàn tay thử dung hợp bất thành"],[10,126380318,126380329,"Thiên Đẩu thất thủ hoàng thất tháo chạy về đông"],[11,126380319,126380319,"Giang Nam Nam giải thích rõ tình cảm năm xưa"]]],["Hồn hạch Minh Đấu · Màn 3: Hàn không xúc ngộ, trộm thám cao tầng",126380319,126380320,[[1,126380319,126380319,"Trinh sát bảy dặm nhắm tới đỉnh núi chính"],[2,126380319,126380319,"Giấu kín tuyệt vọng sắp xếp đội ngũ ứng cứu"],[3,126380319,126380319,"Được phụ thân cõng bay lên tầng không giá rét"],[4,126380319,126380319,"Ngộ đạo trên trời cao lại bị nghịch lân quấy nhiễu"],[5,126380319,126380319,"Thú Thần giữ vận khí thề ngăn cản bước thành thần"],[6,126380319,126380319,"Dò xét đỉnh núi đụng kết giới vội lao xuống tránh quang quyển"],[7,126380319,126380319,"Hoắc Vũ Hạo thoát truy đuổi về doanh báo tin hiểm"],[8,126380319,126380319,"Thiên Mộng hiến kế mượn nghịch lân của Thú Thần"],[9,126380320,126380320,"Hoắc Vũ Hạo thổ nạp sớm mai ngưng luyện tinh thần"],[10,126380320,126380320,"Hoắc Vũ Hạo đoạt khí dò thám bố trí khống chế từ xa"]]],["Hồn hạch Minh Đấu · Màn 4: Liên thủ giết Cuồng Ngưu, đêm xoa vết thương cũ",126380320,126380321,[[1,126380320,126380320,"Dùng ngân ti tiếp quản hơn hai mươi khí dò thám"],[2,126380320,126380320,"Cuồng Ngưu Đấu La hay tin mất khí dò thám liền thân chinh truy kích"],[3,126380320,126380320,"Tham thu khí dò thám dụ địch rồi hạ sát ba tên"],[4,126380320,126380320,"Tuyết Nữ chặn mũi nhọn Cuồng Ngưu phong toả đường lui"],[5,126380320,126380320,"Hoán đổi vị trí phá lưới hai bạn tới tiếp ứng"],[6,126380320,126380320,"Năm cô gái hợp lực chặn đứng Cuồng Ngưu rực hỏa"],[7,126380320,126380320,"Tám người hợp kích tiêu diệt Cuồng Ngưu Đấu La"],[8,126380320,126380320,"Giữ lại trang bị tặng khí dò thám rồi về doanh"],[9,126380320,126380320,"Đêm nghị bàn chiến quả lệnh chuyển mẫu vật đi"],[10,126380320,126380321,"Một đêm ủi an xoa dịu nỗi đau cắn xé tâm can"]]],["Hồn hạch Minh Đấu · Màn 5: Răng hổ biệt đệ, lẻn vào Minh Đấu",126380321,126380323,[[1,126380321,126380321,"Nhặt được khăn vuông lại nhen nhóm hy vọng"],[2,126380321,126380321,"Hoắc Vũ Hạo thụ phong tử tước lưới trinh sát địch lui về"],[3,126380321,126380321,"Báo bại đưa vào soái trướng nén lại cơn hoảng loạn"],[4,126380321,126380321,"Đưa hai kế phá cục giấu hiểm nguy mời bạn bè"],[5,126380321,126380321,"Trước khi lên đường dặn dò em trai nếu chẳng thể về"],[6,126380321,126380323,"Hai ngày chuẩn bị trong tĩnh lặng Đái Hạo tặng nanh hổ"],[7,126380323,126380323,"Men theo kẽ hở dao động phá màn chắn lẻn lên đỉnh"],[8,126380323,126380323,"Đường Vũ Đồng bám theo hoán vị chịu nạn thay chàng"],[9,126380323,126380323,"Chờ trước cửa bán vị diện nhận rõ nước cờ sau"],[10,126380323,126380323,"Nghịch lân gánh oán khí leo núi trong tuyệt cảnh"]]],["Hồn hạch Minh Đấu · Màn 6: Tử Thần áp đỉnh, bóng thú lui địch",126380323,126380504,[[1,126380323,126380323,"Mở cánh cổng ánh sáng chư vị phong hào xông trận"],[2,126380323,126380323,"Toái Tinh hộ vệ quần hùng Cự Chuỳ phá huỷ đại trận"],[3,126380323,126380323,"Thánh kiếm thanh tẩy oán niệm phá đất lên đỉnh núi"],[4,126380323,126380323,"Huyết vực trấn áp quần hùng Tử Thần Đấu La lộ diện"],[5,126380323,126380323,"Báo danh sư phụ tạm thoát Thú Thần nghênh chiến"],[6,126380323,126380323,"Hư ảnh Thú Thần đẩy lui Tử Thần Tháp"],[7,126380323,126380323,"Y Tiên dẫn dắt sinh mệnh bảo vệ mạch máu đứt gãy"],[8,126380323,126380324,"Canh đêm gột sạch vết máu Y Tiên tấn thăng"],[9,126380323,126380504,"Phá thành cướp lương không chiếm đất của dân"],[10,126380324,126380325,"Đường Vũ Đồng chăm sóc Hoắc Vũ Hạo ngủ yên một đêm"]]],["Hồn hạch Minh Đấu · Màn 7: Liều ngưng hồn hạch, bị trách một mình",126380325,126380329,[[1,126380325,126380325,"Tỉnh lại nhận tước hầu xem xét việc mượn lực"],[2,126380325,126380325,"Hồn lực xoay chuyển ở đan điền dừng tay trong hiểm cảnh"],[3,126380325,126380325,"Đao thương bổ trợ tạm ký thác vào Mệnh Nhãn"],[4,126380325,126380325,"Thể ngoại ngưng tụ phễu tự hút thành hình"],[5,126380325,126380325,"Thử nghiệm ngoài hoang dã mất khống chế về trướng nhận lỗi"],[6,126380326,126380328,"Bình phục từ biệt quân doanh lại nếm cá nướng"],[7,126380326,126380326,"Giấu chuyện Thú Thần chiến cuộc khó truy vấn"],[8,126380328,126380328,"Nhận ra khăn tay bên hồ giữ lại hy vọng cho chàng"],[9,126380328,126380328,"Huyền lão dừng bán ra ngoài ưu tiên giữ thành"],[10,126380329,126380329,"Bối Bối trách việc mạo hiểm trù tính lập ba quân đoàn"]]],["Hồn hạch Minh Đấu · Màn 8: Cảm xúc kết hạch, trù tính bắc hành",126380329,126380511,[[1,126380329,126380329,"Từ chối giao ước tình cảm giả đổi sang dò mỏ hàn băng"],[2,126380329,126380412,"Nửa tháng khéo chế tạo pháo đạn giá rẻ"],[3,126380329,126380329,"Long Ngạo Thiên đỡ tia xạ cấp chín bảo vệ vị hôn thê"],[4,126380330,126380330,"Thánh Linh Giáo ép đòi chức phó tại thành trì chiếm được"],[5,126380412,126380412,"Huyền lão giải thích hồn hạch diễn hoá không gian"],[6,126380412,126380412,"Thiên Mộng dâng hiến bản nguyên ngưng kết thành công hồn hạch"],[7,126380412,126380412,"Dung hợp hồn hạch nơi mi tâm giữ lại đan điền"],[8,126380412,126380511,"Tĩnh ngộ trong một tháng Đường Vũ Đồng ghé thăm"],[9,126380428,126380428,"Lão Thiên Long tử thủ thành trì đến cùng"],[10,126380511,126380511,"Tỉnh lại ôm nhầm Đường Vũ Đồng rồi chia ly"]]],["Tập kích băng nguyên · Màn 1: Hái tuỷ ở Long Thành, Tuyết Đế tỉnh lại",126380511,126380513,[[1,126380511,126380512,"Về Đường Môn nhận uỷ thác đi về phía bắc tới Long Thành"],[2,126380512,126380512,"Tinh thần tạo áp lực Nam Thu Thu quật cường chịu luyện"],[3,126380512,126380513,"Dò xét Long Thành nhận ra công nghệ thẩm thấu"],[4,126380512,126380512,"Đế hậu định sách lược dùng công nghệ giữ vững chiếm đóng"],[5,126380513,126380513,"Gặp mẹ ở tiệm vải hay tin Thiên Long Môn thương vong"],[6,126380513,126380513,"Khai quật giếng hàn tuyền thu hết thần tinh"],[7,126380513,126380513,"Tạ ơn thần tinh rồi lặn sâu vào cội nguồn cực hàn"],[8,126380513,126380513,"Đàm luận về tự do cùng ước định tiếp tục đồng hành"],[9,126380513,126380513,"Chín cột băng tuỷ ngưng tụ Tuyết Đế tỉnh giấc"],[10,126380513,126380513,"Tuyết Đế dạy biến nhiệt hứa phá nghịch lân"]]],["Tập kích băng nguyên · Màn 2: Thử nhiệt biến xảo, thoát Hỏa Phượng",126380513,126380519,[[1,126380513,126380513,"Ra tay giả vờ giết làm lộ rõ chân tình Băng Đế"],[2,126380513,126380513,"Cùng hấp thu phần băng tuỷ còn lại thắng lợi ra khỏi động"],[3,126380513,126380519,"Bảy ngày luyện hoá cặn băng Nam Thu Thu giữ cửa"],[4,126380516,126380516,"Chư lão trợ giúp Hiên Tử Văn ngưng hạch tấn thăng phong hào"],[5,126380519,126380519,"Lẻn vào doanh Hỏa Phượng dừng bước trước soái trướng"],[6,126380519,126380519,"Chuông báo liên kết vang lên dùng biến nhiệt phá màn chắn"],[7,126380519,126380519,"Bát Giác tung ba hồn kỹ phá lưới thoát truy kích"],[8,126380519,126380519,"Quất Tử ném chén nghi ngờ cùng một kẻ thù ẩn nấp"],[9,126380519,126380519,"Quất Tử lệnh lùng sục địch bảo vệ quân bắc tiến đoạt mỏ"],[10,126380519,126380519,"Hoắc Vũ Hạo báo tin thoát vây để Nam Thu Thu giữ tiệm"]]],["Tập kích băng nguyên · Màn 3: Soái doanh từ chối xuất chiến, đặt chân lên băng nguyên",126380520,126380608,[[1,126380520,126380525,"Theo sau quân bắc tiến xem hồn đạo khí sưởi ấm hành quân"],[2,126380525,126380525,"Sờ cột thám thính doanh trại lại sa vào bẫy nhiệt"],[3,126380525,126380525,"Giả đeo cùm khoá hoán đổi vị trí bắt giữ Quất Tử"],[4,126380525,126380525,"Tránh gió tâm sự riêng Quất Tử vẫn không chịu giúp"],[5,126380525,126380526,"Vạn người chuốc say Quất Tử một mình rời đi"],[6,126380525,126380608,"Quất Tử mở rộng mỏ phòng viện binh Sử Lai Khắc"],[7,126380526,126380527,"Tuần tra mỏ trên cao cuối cùng hiểu rõ bố phòng quân sự"],[8,126380527,126380529,"Đến vùng lõi đáp xuống uy hiếp gấu tuyết truyền tin"],[9,126380529,126380529,"Tuyết Nữ múa xong truyền lại ngôi vị cho A Thái"]]],["Tập kích băng nguyên · Màn 4: Truyền vị tụ thú, tập kích mỏ trong tuyết",126380529,126400530,[[1,126380529,126380529,"Nhận cha định quan hệ hẹn Bạch Hùng đồng hành"],[2,126380529,126380531,"Tĩnh tâm ngộ cực băng chờ hai tộc bàn giao"],[3,126380530,126380530,"Thiên Mộng thân cận rồi mượn cớ phân tích Tuyết Đế thoát thân"],[4,126380531,126380602,"Hai đại thú vương dẫn tinh nhuệ quay lại khu mỏ"],[5,126380531,126400530,"Hai người chế tạo thành công hai bộ Băng Cực Khải"],[6,126380531,126380702,"Tà hồn sư mượn danh hồn linh lừa hải thú luyện oán khí"],[7,126380601,126380601,"Tuyết Nữ nói về lực lượng bí mật sau lưng Đế Thiên"],[8,126380602,126380602,"Thám thính rõ mạng lưới phân tầng quyết định tập kích đêm"],[9,126380602,126380602,"Tiểu Bạch ngưng tụ bão tuyết trên cao vùi lấp quân doanh"]]],["Tập kích băng nguyên · Màn 5: Phá mỏ lẻn vào đô thành, băng bạo báo thù",126380602,126380609,[[1,126380602,126380602,"Bão tuyết ép phòng hộ doanh trại hạm đội trên cao tan tác"],[2,126380602,126380602,"Không trung mặt đất kiềm toả đoạt trận địa phá huỷ mỏ"],[3,126380602,126380602,"Gấu tuyết bị thương về doanh nghe lệnh kết thiện duyên"],[4,126380603,126380607,"Nhờ Nam Thu Thu báo tin mỏ mang gấu tới Lạc Nhật Sâm Lâm"],[5,126380607,126380607,"Đón hai chú gấu khiến tiên thảo kinh sợ dâng lễ"],[6,126380607,126380607,"Ẩn thân vào thành lấy thịt nuôi ba chú gấu"],[7,126380607,126380607,"Đóng băng lòng hồ trước rồi quét sơ đồ hoàng cung"],[8,126380607,126380607,"Hồ nổ gãy chân thương vàng ẩn giấu giết kẻ bám đuôi"],[9,126380608,126380609,"Quất Tử nhường trướng cứu thương giữ lại phục binh không động"]]],["Tập kích băng nguyên · Màn 6: Long Hoàng chặn đường, bắt đồng đội",126380608,126380610,[[1,126380608,126380610,"Sửa đường không phong thành lại mưu tính dụ bắt"],[2,126380608,126380610,"Bối Bối nhờ Đường Vũ Đồng tìm Hoắc Vũ Hạo về sớm"],[3,126380610,126380610,"Tuyết rơi áp chế hoàng cung dụ Hồn Thánh rời trận"],[4,126380610,126380610,"Ba tầng khống chế tinh thần đông cứng Hồn Thánh của địch"],[5,126380610,126380610,"Long Tiêu Dao lộ diện tranh luận tội giúp kẻ tà"],[6,126380610,126380610,"Khống chế Vũ Đồng ra hoang dã tám kỹ trốn thoát bị chặn"],[7,126380610,126380610,"Long Thần huyết áp chế địch Nhị Đế băng bạo vẫn bại"]]],["Long đan cứu Nhã · Màn 1: Chịu đủ chín đao, mượn long đan",126380610,126380710,[[1,126380610,126380610,"Bắt giữ Đường Vũ Đồng ép tự đâm năm nhát dao"],[2,126380610,126380610,"Giữa những lưỡi đao đen thổ lộ ân tình xưa với Vương Đông"],[3,126380610,126380610,"Chịu đủ chín đao rơi vào cảnh hấp hối cầu giải thoát"],[4,126380610,126380610,"Long Tiêu Dao hút độc đút đan dược khép chín vết thương"],[5,126380610,126380616,"Bảy ngày tỉnh lại không thương tích vẫn giấu chuyện chín đao"],[6,126380611,126380710,"Ký ức phong ấn thức tỉnh bế quan nhận định bản thân"],[7,126380612,126380612,"Bại trận ở mỏ về triều tạm giữ ổn định tuyến tiếp tế dài"],[8,126380612,126380612,"Ép chuyện lập thái tử ép Quất Tử ở lại cung sinh con"],[9,126380615,126380615,"Thiên Hoà bị sát hại Quất Tử giao nộp tài liệu bí mật"],[10,126380616,126380616,"Giả làm phụng sự khống chế hồn phách tra hỏi chạm vào tự bạo"],[11,126380616,126380616,"Xin chi viện cứu Tiểu Nhã quyết định cử Hồn Sư truyền thống xuất chiến"],[12,126380616,126380616,"Giải thích trước Huyền lão về Tuyết Linh và viện quân Cực Bắc"],[13,126380616,126380616,"Tuyết Nữ cởi mở tâm kết khuyên giải Vũ Hạo"]]],["Long đan cứu Nhã · Màn 2: Chế pháo được duyệt, tới Thiên Linh",126380616,126380619,[[1,126380616,126380616,"Bờ sông đón Tiểu Bạch tạm hoãn dung hợp bát hoàn"],[2,126380616,126380616,"Thần tinh khó rèn Hiên Tử Văn ra đề khảo hạch"],[3,126380616,126380618,"Ba ngày đọc bản vẽ pháo phân giải dưỡng tinh thần"],[4,126380618,126380618,"Băng châm mười tám khúc một đêm chế thành pháo"],[5,126380618,126380618,"Hiên Tử Văn duyệt pháo cấp tám chuẩn cho xuất môn"],[6,126380618,126380618,"Mười người tới Thiên Linh vào thành nghỉ ngơi"],[7,126380618,126380618,"Duy Na cầu viện phong tước bị Vũ Hạo từ chối"],[8,126380618,126380618,"Tống lão giao quyền chỉ huy trinh sát cho Vũ Hạo"],[9,126380618,126380618,"Duy Na xin đi cùng kể nỗi đau Bản Thể Tông"],[10,126380618,126380618,"Bốn ngàn mét do thám năm trận gặp đòn liên công"],[11,126380619,126380619,"Chia tầng dụ địch Tống lão phá khống chế Giả Diện"]]],["Long đan cứu Nhã · Màn 3: Giả tà tìm Nhã, nổ đoàn thứ hai",126380619,126380622,[[1,126380619,126380619,"Hoán vị Giả Diện đóng băng độc sống bắt Thiên Ngô"],[2,126380619,126380619,"Rút hồn bức cung Nam Cung Oản khai tung tích Nhã"],[3,126380619,126380619,"Mượn danh Giả Diện mang toàn đội lẻn vào địch doanh"],[4,126380619,126380619,"Báo tin giả viện binh lừa gạt Chung Ly Ô"],[5,126380619,126380619,"Đuổi thị nữ bị khống chế phong trướng báo bình an"],[6,126380620,126380620,"Ăn sáng gặp Đường Nhã đè nén nỗi đau mất Thu Nhi"],[7,126380620,126380621,"Thần niệm tí hon dò phòng tuyến mưu tính tuần trận"],[8,126380622,126380622,"Đường Nhã thấy thân quen Chung Ly Ô tưởng thù cũ"],[9,126380622,126380622,"Tuần tra trận thứ hai nhận đạn lén để phân thân"],[10,126380622,126380622,"Đặt bão huỷ diệt soái trướng toàn đội chờ lệnh"],[11,126380622,126380622,"Nội bạo cấp chín diệt sạch đoàn hồn đạo thứ hai"]]],["Long đan cứu Nhã · Màn 4: Bỏ vai đỡ thương, đưa Nhã trở về",126380622,126380625,[[1,126380622,126380622,"Dương đông kích tây dụ cung phụng rời trận địa"],[2,126380622,126380622,"Siêu Cấp Đấu La phá vây Tiểu Bạch áp chế tà hồn"],[3,126380622,126380622,"Từ Tam Thạch mắng tỉnh Bối Bối đỡ thương cho Nhã"],[4,126380622,126380622,"Dùng vai đón thương ôm trọn Đường Nhã vào lòng"],[5,126380622,126380622,"Song lão phá vây Ngôn Thiếu Triết đoạn hậu"],[6,126380622,126380625,"Hỏa phượng biến mất địch lục soát doanh trại trống"],[7,126380622,126380622,"Đan dược ép độc Sinh Mệnh Chi Nhận giữ mạng"],[8,126380622,126380623,"Đường Môn gánh vác treo thưởng dốc sức cứu Nhã"],[9,126380625,126380625,"Đêm thứ tư lặng lẽ trốn khỏi trướng Giả Diện"],[10,126380625,126380625,"Tới Thiên Linh hội ngộ Thiếu Triết báo tin địch"]]],["Ký ức Đông Nhi quy nhất · Màn 1: Treo thưởng nguồn thuốc, bạch hùng độ kiếp",126380626,126381025,[[1,126380626,126380626,"Về môn phái treo thưởng tìm tung Lam Ngân Hoàng"],[2,126380626,126380626,"Thủ tục tốt nghiệp vướng vào Hải Thần Duyên"],[3,126380626,126380626,"Bản vẽ lò bị mắng ký giao ước ở lại thành"],[4,126380626,126380629,"Thầy trò liên tục nghiên cứu bản vẽ lò cấp chín"],[5,126380626,126381025,"Đường Nhã dần nhớ lại sinh mạng vẫn không ngừng trôi"],[6,126380629,126380629,"Tiểu Bạch độ kiếp Vũ Hạo dốc sức che chắn"],[7,126380629,126380629,"Đế Thiên đập tan lôi kiếp Bạch thành đệ ngũ linh"],[8,126380629,126380629,"Xác gấu biến thành vong linh nối liền bản thể"],[9,126380629,126380629,"Giải thích với Đế Thiên về di sản Y lão"]]],["Ký ức Đông Nhi quy nhất · Màn 2: Bốn kỹ dung hợp lại, nhận người về",126380629,126380629,[[1,126380629,126380629,"Áo trắng về viện gặp hậu bối Kim Sa"],[2,126380629,126380629,"Bạn cũ bảo vệ Vũ Hạo chống đối giám thị gây khó"],[3,126380629,126380629,"Bên hồ được báo bài khảo hạch nghiêm khắc bảy người"],[4,126380629,126380629,"Mở nón nhận nhầm Đông Nhi lòng chợt hụt hẫng"],[5,126380629,126380629,"Mười sáu ngọn đèn giữ trọn khó tránh màn khảo hạch"],[6,126380629,126380629,"Lạc Huyên công khai chiến công Tu La Chi Đồng"],[7,126380629,126380629,"Bốn nàng bày tỏ Vũ Hạo một lòng giữ ước hẹn"],[8,126380629,126380629,"Nhớ Đông Nhi ngút trời hồ băng ngăn khiêu chiến"],[9,126380629,126380629,"Hạo Đông tái dung hợp bốn kỹ chứng nhận người xưa"]]],["Ký ức Đông Nhi quy nhất · Màn 3: Cùng tu nối tình, lưu niệm ở thần cốc",126380629,126380706,[[1,126380629,126380629,"Vũ Đồng giải thích rõ ràng về ký ức phân tán"],[2,126380629,126380630,"Hứa bảo vệ Vũ Đồng nương tựa đón bình minh"],[3,126380629,126380629,"Thấy bốn kỹ dung hợp Hải Thần Các họp đêm đổi đề"],[4,126380630,126380630,"Đề tốt nghiệp ba năm giữ chân đôi trẻ tu luyện"],[5,126380630,126380630,"Song chiến Thiếu Triết ngộ ra chân hỏa cực hạn"],[6,126380630,126380706,"Bảy ngày tình ái dung hợp giúp Vũ Đồng hợp nhất ký ức"],[7,126380630,126380630,"Dẫn hồn vào thần cốc ngắm nhìn Cửu Long Đao"],[8,126380630,126380630,"Dung Niệm Băng gieo mầm thần tính Tình Tự Chi Thần"],[9,126380630,126380706,"Để lại dao bảo vệ Nhã ba đoàn tiếp tục luyện quân"]]],["Ký ức Đông Nhi quy nhất · Màn 4: Thần đao thành lò, luyện bảy đan",126380706,126381109,[[1,126380706,126380706,"Về Đường Môn nướng cá đánh thức ký ức Đường Nhã"],[2,126380706,126380706,"Lò cấp chín đổi giao cho Hoắc Vũ Hạo chủ trì"],[3,126380706,126380706,"Thần đao xuất trận một ngày rèn xong thân lò"],[4,126380706,126380707,"Thân mật chạm phong ấn đổi sang cùng nhau tu luyện"],[5,126380707,126380707,"Hiên chăm chú nhìn lõi Vũ Hạo nửa ngày đọc xong"],[6,126380707,126380806,"Mười ba lõi thành lò đôi bên truyền thụ đao pháp"],[7,126380806,126380810,"Năm ngày luyện đan thường làm quen với lò mới"],[8,126380810,126381109,"Ba tháng hợp lực luyện thành bảy viên Tạo Hoá Đan"]]],["Chia đan tích thế · Màn 1: Chia đan trường tu, ba đoàn chờ lệnh",126381109,126400605,[[1,126381109,126381109,"Bảy viên đan dược không chia đều cho bảy người"],[2,126381110,126381110,"Phân tán dược lực quá tải hai người tấn thăng bát thập ngũ"],[3,126381110,126400509,"Một năm rưỡi khổ tu Vũ Hạo kẹt Vũ Đồng phong hào"],[4,126381110,126400509,"Chiến tranh yên ắng phong toả biên giới ba đoàn luyện quân"],[5,126381110,126400509,"Một viên đan tặng ba lão Huyền lão vượt cực hạn"],[6,126390223,126390322,"Vân Hãn chào đời tròn tháng lập làm thái tử"],[7,126391209,126400508,"Năm tháng chế tạo đôi cánh siêu âm tốc"],[8,126400306,126400605,"Mấy tháng bố phòng biên giới năm đoàn phá liên quân"],[9,126400509,126400509,"Thông suốt lý luận hồn đạo mới được nửa tháng rảnh rỗi"],[10,126400509,126400509,"Vũ Đồng nhận ghế Hải Thần Các đôi bên mượn đường"]]],["Chia đan tích thế · Màn 2: Mười bảy cường giả lẻn vào Minh Đô",126400509,126400523,[[1,126400509,126400509,"Huyền lão truyền kinh nghiệm song hồn hạch tránh nóng vội"],[2,126400509,126400517,"Chín ngày chuẩn bị lên đường bàn về âm dương hạch"],[3,126400517,126400517,"Minh Đấu tụ họp cường giả bàn kế diệt đế lẻn vào"],[4,126400517,126400517,"Công tước riêng cảnh báo Vũ Hạo không hỏi thêm"],[5,126400517,126400517,"Độc Bất Tử khuyên Thiên Dương tin tưởng trinh sát"],[6,126400518,126400518,"Mười bảy người bay tàng hình vượt biên tới ngoại ô"],[7,126400518,126400518,"Đi vòng vào Minh Đô giao quyền thu giấu mũi nhọn"],[8,126400518,126400518,"Độc Bất Tử trao bí điển phó thác truyền thừa tông môn"],[9,126400523,126400523,"Đế hậu lên đài đại điển tế trời bắt đầu"],[10,126400523,126400523,"Mười nỏ oanh kích nghi binh bay siêu thanh thoát lưới"]]],["Chia đan tích thế · Màn 3: Độc cháy vong mạng, bắt con tranh sống",126400523,126400524,[[1,126400523,126400523,"Độc Bất Tử thiêu sinh mạng bốn Siêu Cấp giết dân"],[2,126400523,126400523,"Diệp Tịch Thuỷ từ chối cứu rồng tĩnh chờ triệu vong hồn"],[3,126400523,126400523,"Sợ tà giáo thu hồn Vũ Hạo quyết định quay lại"],[4,126400523,126400523,"Độc Bất Tử truyền âm bốn mưu tính cho Long Tiêu Dao"],[5,126400523,126400523,"Bốn cột chặn hồn hạch Độc Bất Tử chết vua bị thương"],[6,126400523,126400523,"Đón về các cường giả mới hay bắt cóc trẻ thơ"],[7,126400523,126400524,"Đế vương bỏ thái tử bức chiến Quất Tử sinh oán"],[8,126400523,126400523,"Long Tiêu Dao trọng thương vẫn giữ lời ước hẹn"],[9,126400523,126400523,"Dùng cháo bột dỗ hài nhi hộ tống về Minh Đấu"]]],["Chia đan tích thế · Màn 4: Không đòi giá, đưa con về cung",126400523,126400525,[[1,126400523,126400523,"Tranh cãi giữ con thơ làm con bài cứu nước"],[2,126400523,126400523,"Đêm bế Vân Hãn hai người phá vây rời doanh"],[3,126400524,126400524,"Đưa con về hoàng cung không đòi hỏi bất kỳ giá nào"],[4,126400524,126400524,"Trở lại Minh Đấu bàn kín việc tập kích sau lưng"],[5,126400524,126400525,"Đái Lạc Lê hỏi thân phận Vũ Hạo tạm gác chuyện nhà"],[6,126400524,126400524,"Thiên Nhiên dời Vĩnh Hằng Tinh Vực bảo vệ thái tử"],[7,126400525,126400525,"Quất Tử chậm báo tin con về vẫn bị giữ ở cung"],[8,126400525,126400525,"Mượn bán vị diện đề xuất bước nhảy cóc tập kích"],[9,126400525,126400525,"Nhị Bạch giữ cõi chư lão chuẩn y kế hoạch kỳ binh"]]],["Kỳ binh Bắc Hải · Màn 1: Ba đoàn nhảy cóc, bắc cương chấn động",126400528,126400529,[[1,126400528,126400528,"Ba đoàn hai ngàn bảy trăm người tiến vào chín cửa"],[2,126400528,126400528,"Minh Đấu từ biệt công chúa tập kích trận địa địch"],[3,126400528,126400528,"Sóng chấn hồn liên phát giết sạch hồn đạo sư trong trận"],[4,126400528,126400528,"Quét sạch đồ do thám cướp vật tư không đuổi tàn binh"],[5,126400528,126400528,"Quất Tử lệnh nghỉ ngơi lưới trinh sát tiếp tục đẩy tới"],[6,126400529,126400529,"Pháo tự hành đột kích Áo Khắc cướp bóc kho lương"],[7,126400529,126400529,"Tiến vào Đông Dương dò thấu rào chắn rồi rút lui"],[8,126400529,126400529,"Hỏi chuyện Băng Hải định thăm Hải công chúa"],[9,126400529,126400529,"Mượn lữ quán mở cửa định kế đánh hai mặt"],[10,126400529,126400529,"Phá màn chắn dẫn đầu kinh ngạc gặp hai tà Đấu La"]]],["Kỳ binh Bắc Hải · Màn 2: Tịnh oán Đông Dương, đồng môn thử kỹ",126400529,126400531,[[1,126400529,126400529,"Băng vực khoá oán linh thánh kiếm trảm Vạn Hồn"],[2,126400529,126400529,"Hoá giải oán hồn nhân ngư rồi tịnh hoá Tăng Ác"],[3,126400529,126400530,"Phá bảy kho Đông Dương trưa hôm sau rút về bắc"],[4,126400530,126400530,"Tiêu Tiêu đòi kề vai sát cánh Hoà Thái Đầu bớt chở che"],[5,126400530,126400530,"Tiêu Tiêu dùng Phượng Tiêu khống chế dụ kiếm dời đỉnh phong toả Quý Tuyệt Trần"],[6,126400530,126400530,"Hoắc Vũ Hạo và Đường Vũ Đồng so tài băng quang giằng co"],[7,126400530,126400530,"Đường Vũ Đồng tung ngàn thương Hoắc Vũ Hạo xuất hàn đao ngưng đọng"],[8,126400530,126400530,"Đường Vũ Đồng trách nhường chiêu chạm môi kích phát phong ấn"],[9,126400530,126400530,"Diệp Cốt Y tịnh hoá oán linh bế quan đột phá Thiên Sứ Đấu La"],[10,126400531,126400531,"Hoắc Vũ Hạo cùng Đường Vũ Đồng rời biển băng theo lời Tuyết Đế bay về bắc"]]],["Kỳ binh Bắc Hải · Màn 3: Thần ảnh dừng sát, người cá làm linh",126400531,126400531,[[1,126400531,126400531,"Hải Ma Tượng tụ pháp ốc cấm không Tuyết Đế cuốn gió không sát hại"],[2,126400531,126400531,"Cá voi cùng ma quỷ đao ngư giáp kích đường lui rơi vào ảo hải"],[3,126400531,126400531,"Hoắc Vũ Hạo phá liên kích tinh thần bắt sống công chúa Lệ Tinh"],[4,126400531,126400531,"Cực cảnh mở Vận Mệnh Nhãn định Hải công chúa cứu thoát Đường Vũ Đồng"],[5,126400531,126400531,"Tuyết Đế ngự băng giáp hộ thể Hoắc Vũ Hạo hiển lộ chân thân"],[6,126400531,126400531,"Hải công chúa tố bị gạt Tuyết Đế làm chứng vẫn khó giải hiềm khích"],[7,126400531,126400531,"Năm hồn linh ngự hải Hoắc Vũ Hạo liều mình chắn đòn hiểm"],[8,126400531,126400531,"Hải Thần hiển linh dừng sát phạt tịnh hoá oán niệm biển sâu"],[9,126400531,126400531,"Hải công chúa cầu cứu con gái giọt lệ vàng đánh thức Hoắc Vũ Hạo"],[10,126400531,126400531,"Hồi tố thấy tàn hồn Hoắc Vũ Hạo mạo hiểm lập ước cứu Lệ Nhã"],[11,126400531,126400531,"Nhận ân phúc Lệ Nhã hiến tế thành hồn linh thứ sáu của Hoắc Vũ Hạo"]]],["Kỳ binh Bắc Hải · Màn 4: Hải tu nam tập, mưu chấn đế đô",126400531,126400613,[[1,126400531,126400531,"Năm hồn linh giải thích căn nguyên Đường Vũ Đồng hiểu rõ thần kỹ"],[2,126400531,126400609,"Mười ngày tu luyện dưới đáy biển gom đủ hồn cốt tạm hoãn ngưng hạch"],[3,126400531,126400609,"Mười ngày chờ đợi Bối Bối khao thưởng ổn định quân tâm"],[4,126400605,126400605,"Từ Thiên Nhiên hạ lệnh lùng bắc nhận cấp báo Thiên Hồn bại trận"],[5,126400609,126400609,"Về doanh dặn dò hiểm nguy Hoắc Vũ Hạo cùng Đường Vũ Đồng ẩn thân đổi hướng nam"],[6,126400609,126400613,"Năm ngày càn quét nam cương tập kích mười hai thành đoạt tài nguyên"],[7,126400612,126400612,"Nam cương cấp báo dồn dập thủ tướng phán đoán lầm đường biển"],[8,126400612,126400612,"Từ Thiên Nhiên chuẩn tấu Hoàng Gia quân đoàn nam hạ tiễu trừ kỳ binh"],[9,126400613,126400613,"Bàn kế dụ quân đoàn Hoàng Gia rời kinh uy hiếp hoàng cung Minh Đô"]]],["Kỳ binh Bắc Hải · Màn 5: Lệ ca thanh thiên, Thái A nổ cung",126400613,126400615,[[1,126400613,126400613,"Từ Thiên Nhiên trọng thương lập trữ an định lòng người triều chính"],[2,126400613,126400613,"Khổng Đức Minh áp chế Diệp Tịch Thuỷ bàn kế không gian báo tin cho Quất Tử"],[3,126400614,126400615,"Tránh trận địa cảng phá tan Thiên Hải cướp sạch Trầm Ngân"],[4,126400615,126400615,"Hoà mình cùng hoa cỏ Hoắc Vũ Hạo hỏi thăm tung tích Lam Ngân Hoàng"],[5,126400615,126400615,"Thấy quân đoàn Hoàng Gia cấp tốc về kinh Hoắc Vũ Hạo vòng ra ngoại ô"],[6,126400615,126400615,"Do thám trận địa quanh Minh Đô bàn kế phá thám trắc trên cao"],[7,126400615,126400615,"Hoắc Vũ Hạo mặc băng giáp áp sát máy dò Lệ Nhã hát mệt nhoài"],[8,126400615,126400615,"Lệ Nhã cất tiếng hát nhân đôi chú thuật mười tám cửa phá sạch mắt thần"],[9,126400615,126400615,"Ba lượt pháo áp trận đạn Thái A xuyên thủng nổ tung hoàng cung"],[10,126400615,126400615,"Hoán Đổi mượn Nhật Nguyệt Thần Châm hợp sức diệt hồn đạo sư cấp chín"],[11,126400615,126400615,"Dẫn dắt pháo kích phản phệ yểm trợ hai trăm tinh anh rút lui"]]],["Kỳ binh Bắc Hải · Màn 6: Cỏ cây dẫn đường, hoàng thảo nguyện theo",126400615,126400617,[[1,126400615,126400615,"Quất Tử xem mật thư hoàng đế sáu đại cung phụng phò tá chủ soái"],[2,126400615,126400615,"Đại quân áp sát viết chữ khói hạn kỳ giao nộp Hoắc Vũ Hạo"],[3,126400615,126400615,"Từ Thiên Nhiên khen kế hoãn binh trao toàn quyền quyết định cho Quất Tử"],[4,126400615,126400616,"Quất Tử bí mật rút hai quân đoàn cùng năm vạn quân để lại doanh trại trống"],[5,126400616,126400616,"Kiểm điểm tiếc nuối đạn dược Bối Bối ngăn Hoắc Vũ Hạo trở lại kinh thành"],[6,126400616,126400617,"Cùng cảm nhận hoa cỏ Hoắc Vũ Hạo và Đường Vũ Đồng thâu đêm tìm thung lũng"],[7,126400617,126400617,"Vận may an ủi thung lũng cỏ tàn hồn Vương Thu Nhi vỗ về Hoắc Vũ Hạo"],[8,126400617,126400617,"Vương Thu Nhi vỗ về an ủi Lam Ngân Hoàng nguyện ý đi theo"]]],["Song hạch vây thành · Màn 1: Hoàng thảo đánh thức Nhã, sáu linh ngưng hạch",126400617,126400617,[[1,126400617,126400617,"Về Đường Môn hay tin diệt quốc tức tốc lên Hải Thần Các vấn sự"],[2,126400617,126400617,"Trước Hải Thần Các báo cáo kỳ tập vẫn giữ bí mật vong linh bán vị diện"],[3,126400617,126400617,"Nhận rõ dương mưu vây thành Hải Thần Các chuẩn bị chi viện"],[4,126400617,126400617,"Đường Vũ Đồng xốc lại tinh thần phân công sứ giả bảo vệ hai nước"],[5,126400617,126400617,"Dùng huyết mạch hoàng thảo thức tỉnh Đường Nhã Bối Bối mang thư xuất chinh"],[6,126400617,126400617,"Hiên Tử Văn bàn đạn xuyên giáp hé lộ duyên xưa cùng Khổng sư"],[7,126400617,126400617,"Hồn hạch ngực giữ đan điền sáu hồn linh cùng gánh hiểm nguy"],[8,126400617,126400617,"Rút cạn hồn lực tích trữ nghịch chuyển băng lực gieo hạch ở ngực"],[9,126400617,126400617,"Tiên Lâm Nhi đòi quân đoàn Huyền lão đích thân giữ cửa bế quan"],[10,126400617,126400617,"Long đan thức tỉnh huyết mạch hồn phách Mục Ân nâng đỡ song hạch"],[11,126400617,126400617,"Hồn phách Mục Ân tiêu tán Huyền lão nén đau xót giữ cửa"],[12,126400617,126400617,"Quất Tử từ chối Chung Ly Ô giục tấn công ngầm mưu diệt Thánh Linh Giáo"],[13,126400617,126400617,"Sợi tơ tuyết linh ngưng tụ hồn hạch thứ hai đột ngột thành hình"]]],["Song hạch vây thành · Màn 2: Song hạch nghênh đế, đêm hỏi lời hứa của Quất",126400617,126400617,[[1,126400617,126400617,"Đế Thiên mất vảy ngược ép đòi Hoắc Vũ Hạo bị Huyền lão cản lại"],[2,126400617,126400617,"Huyền lão mượn lực đại địa vẫn chịu áp chế từ Hắc Long Kiếm"],[3,126400617,126400617,"Quất Tử lấy thi thể Đế Thiên dụ dỗ Thánh Linh Giáo mạo hiểm"],[4,126400617,126400617,"Huyền lão đốt cháy Thao Thiết Đế Thiên mượn uy lực thất thải"],[5,126400617,126400617,"Hoắc Vũ Hạo song hạch xuất quan trả vảy ngược khiêu chiến Thú Thần"],[6,126400617,126400617,"Thần đao Thần Lộ nghênh kiếm chuyển hướng chiến trường sang doanh Nhật Nguyệt"],[7,126400617,126400617,"Long quyển băng ám nuốt trọn hai đại trận địa diệt năm vạn quân"],[8,126400617,126400617,"Quất Tử liên kích Thú Thần Chung Ly Ô phóng huyết mâu truy sát"],[9,126400617,126400617,"Hoắc Vũ Hạo về Hải Thần Các trị thương bàn tính đêm thám doanh địch"],[10,126400617,126400617,"Quất Tử tắt phòng hộ bị bắt vào bán vị diện vong linh"],[11,126400617,126400617,"Bắt sống chủ soái lại bị ước hẹn mười năm giết Từ Thiên Nhiên làm khó"],[12,126400617,126400617,"Đưa Quất Tử về thả ba quân đoàn đón Đường Vũ Đồng trở về"]]],["Cứu vong Đấu Linh · Màn 1: Chém đầu kinh thành, pháo xa hao địch",126400617,126400618,[[1,126400617,126400617,"Từ biệt Bối Nhã dẫn sáu người cấp tốc đến Đấu Linh"],[2,126400617,126400617,"Học viện mở kho nội hàm cho viện quân tam quốc tham cứu"],[3,126400618,126400618,"Mười hai trận địa áp sát viện quân hai nước đến Sử Lai Khắc"],[4,126400618,126400618,"Hiểu rõ chiến thuật trảm thủ đoạt trận địa năm mươi hồn đạo sư"],[5,126400618,126400618,"Hoàng cung Đấu Linh tan tành Hoắc Vũ Hạo chặn đánh hai trăm địch thủ"],[6,126400618,126400618,"Tâm Linh Phong Bạo trảm địch chưa phá nổi hộ tráo của Hạ Hiên Thần"],[7,126400618,126400618,"Năm người cướp trận địa doạ lui hai quân đoàn hồn đạo sư"],[8,126400618,126400618,"Từ Tam Thạch lộ ngọc bội hoàng gia điều động binh mã cứu loạn"],[9,126400618,126400618,"Pháo tầm xa liên tục bào mòn hộ tráo phòng ngự của địch"],[10,126400618,126400618,"Tia phân giải cấp chín xuyên tráo hạ sát thành viên Hoàng Long"]]],["Cứu vong Đấu Linh · Màn 2: Vong linh vu oan, Từ nhiếp Đấu Linh",126400618,126400618,[[1,126400618,126400618,"Địch lập trận chặt chẽ trong rừng Hoắc Vũ Hạo đổi sang dương mưu"],[2,126400618,126400618,"Đội quân vong linh lộ diện hai quân đoàn ngỡ là Thánh Linh Giáo"],[3,126400618,126400618,"Pháo hạng nặng nghiền nát vong linh hồn hỏa vẫn quay về đại môn"],[4,126400618,126400618,"Thi thể sống lại rối loạn hàng ngũ thân vương bắn chết đào binh"],[5,126400618,126400618,"Băng hàn giấu dưới trướng ấm băng bộc sát hại bảy mươi địch"],[6,126400618,126400618,"Giả thương binh áp sát đông cứng giết chết Từ Thiên Nguyên"],[7,126400618,126400618,"Giả khống chế dụ Hạ Hiên Thần tàn sát đồng đội gieo mối huyết thù"],[8,126400618,126400618,"Về kinh thành nghe tin toàn bộ hoàng tộc hoàng cung bị diệt"],[9,126400618,126400618,"Từ Tam Thạch giải thích quan hệ huyết thống công chúa trước quần thần"],[10,126400618,126400618,"Hai vật làm chứng định lòng quần thần Từ Tam Thạch tạm quyền nhiếp chính"]]],["Cứu vong Đấu Linh · Màn 3: Ép giáo mười trận, hồn diệt Ô Vân",126400618,126400717,[[1,126400618,126400618,"Truy kích Thú Thần thất bại Thánh Linh Giáo tổn thất trở về doanh"],[2,126400618,126400717,"Nhiếp chính hơn một tháng tinh anh bàng quan hai lộ hoàng tộc làm phản"],[3,126400619,126400619,"Rạng sáng về Các báo tin hoàng thất Đấu Linh bị thảm sát trảm thủ"],[4,126400619,126400619,"Hoắc Vũ Hạo thỉnh tội từ chức không thành túc lão hứa làm hậu thuẫn"],[5,126400619,126400619,"Về Đường Môn định kỳ kế Đường Vũ Đồng kiên quyết cùng xem trận"],[6,126400619,126400619,"Quất Tử trấn áp giận dữ nhận ra kế giá hoạ của Hoắc Vũ Hạo"],[7,126400619,126400619,"Hư ảnh Hoắc Vũ Hạo khiêu chiến đem danh dự ép đại quân Nhật Nguyệt"],[8,126400619,126400619,"Nhị Bạch cùng thần đao Thần Lộ dụ Thánh Linh Giáo nhận mười trận quyết đấu"],[9,126400619,126400619,"Chung Ly Ô tranh đoạt Nhị Bạch ký quân lệnh trạng chấp nhận quân pháp"],[10,126400619,126400619,"Đòn tinh thần bức lui đối thủ song hạch bộc phát diệt Ô Vân"]]],["Cứu vong Đấu Linh · Màn 4: Cứu Đào tịnh long, băng bạo chém Liêu",126400619,126400619,[[1,126400619,126400619,"Cấp chín từ chối cho mượn bán đắt hồn đạo khí phòng hộ tinh thần"],[2,126400619,126400619,"Đóng băng Phượng Lăng vỡ dây chuyền dời con ngươi bắt sống"],[3,126400619,126400619,"Thả Phượng Lăng đổi lấy trận đối đầu Cửu Hoàn Mã Tiểu Đào"],[4,126400619,126400619,"Không nỡ tổn thương tỷ tỷ dùng phong tuyết bào mòn cực hỏa"],[5,126400619,126400619,"Niết bàn nuốt chửng Hoắc Vũ Hạo mở hắc môn cứu tỷ tỷ trước tiên"],[6,126400619,126400619,"Phá lột xác diệt suy yếu đóng băng hồn hạch Trương Bằng"],[7,126400619,126400619,"Gió lốc khoá không gian Hoắc Vũ Hạo đảo xoáy tán long quyển"],[8,126400619,126400619,"Thần Lộ trảm gió hoá rồng lửa sao băng phá màn khởi động"],[9,126400619,126400619,"Nhịn đòn liêm nhận chân thương Hoán Đổi tịnh hoá cốt long"],[10,126400619,126400619,"Long Vũ Liệt Không Liêu Mộng Khải đốt đao đâm thủng vai Hoắc Vũ Hạo"],[11,126400619,126400619,"Rút đao ép tàn hồn băng bộc Liêu Mộng Khải đoạt trận thắng thứ sáu"]]],["Cứu vong Đấu Linh · Màn 5: Ma khôi đả thương Vũ, cầu cứu Hạo Thiên",126400619,126400706,[[1,126400619,126400619,"Nhị Bạch dụ Tô lão quỷ đao xuyên đầu bức lui địch quân"],[2,126400619,126400619,"Đường Vũ Đồng đỡ ma khôi trọng thương Hoắc Vũ Hạo bi phẫn đấm nát địch nhân"],[3,126400619,126400619,"Đường Tam phóng xuất khí tức ép Dung Niệm Băng truyền ngôi cho Hoắc Vũ Hạo"],[4,126400619,126400621,"Tàn quân huyết chiến Thánh Linh Giáo Quất Tử gánh tội thác cô"],[5,126400622,126400622,"Ba ngày tỉnh lại hay Đường Vũ Đồng nguy kịch giao mười lăm quả đạn"],[6,126400622,126400622,"Bán vị diện biển lửa ngập trời sáu canh giờ tịnh hoá tà khí Mã Tiểu Đào"],[7,126400622,126400622,"Dùng Sí Kẹo tịnh hoá tà hỏa Mã Tiểu Đào khóc trở về cố hương"],[8,126400622,126400622,"Để lại thư cùng Đường Vũ Đồng rời viện Mã Tiểu Đào thay gánh trách nhiệm"],[9,126400622,126400706,"Đưa Đường Vũ Đồng đến Hạo Thiên Tông quỳ gối chờ đợi mười lăm ngày"]]],["Cứu vong Đấu Linh · Màn 6: Âm dương song hạch định Đấu Linh",126400706,126400716,[[1,126400706,126400706,"Biết nguy cơ tổn hại hồn hạch Vũ Hạo vẫn cầu cứu Vũ Đồng"],[2,126400706,126400707,"Dùng chín phần tinh thần trợ Vũ Đồng ngưng tụ song hạch"],[3,126400707,126400715,"Hai thần dẫn dắt phản hồi chín ngày vận chuyển song hạch"],[4,126400715,126400715,"Lục linh thức tỉnh Vũ Hạo Vũ Đồng song thăng Siêu Cấp Đấu La"],[5,126400715,126400716,"Bên nhau một ngày rồi lại lên đường tới Đấu Linh"],[6,126400716,126400716,"Dùng chuỳ diệt hồn đạo sư cấp chín hoán vị đóng băng quân địch"],[7,126400716,126400716,"Tam Thạch mượn uy Vũ Hạo xử tử cha con mưu phản"],[8,126400716,126400716,"Nhiếp chính tháo vương miện giao mẹ rồi bảy người rời thành"],[9,126400716,126400716,"Cốt Y mượn giao đấu giải toả tâm tình mọi người chia tay"]]],["Diệt Thánh Linh · Màn 1: Ép Hồng Trần hỏi quân, thấy cốc bị tập kích",126400716,126400718,[[1,126400716,126400718,"Dọc biên giới tìm quân không thấy chuyển hướng thám thính Thiên Đấu"],[2,126400717,126400717,"Mẹ khuyên dẹp loạn Nam Nam hứa chuyện con nối dõi tương lai"],[3,126400717,126400717,"Thần thánh quang phá ẩn thân năm Đấu La vây điện ép sát"],[4,126400717,126400717,"Cốt Y mười giây Thần Hàng hợp lực cùng mọi người phá vây"],[5,126400717,126400717,"Pháo ngoài chặn lối ra Đường Môn lập trận tử thủ"],[6,126400718,126400718,"Hồng Trần thất thế Vũ Hạo đóng băng Tiếu ép giao quân báo"],[7,126400718,126400718,"Kính Hồng Trần bảo cháu gia tộc cần loạn thế để cầu vị"],[8,126400718,126400718,"Định hướng giết Từ Thiên Nhiên trinh sát quân dự bị trong cốc"],[9,126400718,126400718,"Đế kéo dài chiếu chỉ phạt tội đại trận trong cốc bị tập kích"],[10,126400718,126400718,"Song Cực Hạn công thủ phá trận trảm sáu mươi bảy cường giả"]]],["Diệt Thánh Linh · Màn 2: Liên huyết thúc quân, tiến vào Hỏa Phượng",126400718,126400726,[[1,126400718,126400718,"Long Tiêu Dao khuyên dừng sát lục tặng tinh thể hẹn cấp chín mươi tám"],[2,126400718,126400720,"Lặng lẽ dung hợp xoáy huyễn thải cấp tốc hồi phục trong động"],[3,126400720,126400720,"Chặn giết hơn nghìn viện quân cướp sạch toàn bộ vật tư"],[4,126400720,126400720,"Quất Tử mượn huyết thư nghìn mạng cùng chư tướng hồi sư"],[5,126400720,126400720,"Trên phượng liễn bàn mưu thích sát ước hẹn gia nhập Hỏa Phượng"],[6,126400720,126400720,"Thiên Nhiên nhận huyết thư lệnh Ám Ảnh điều tra Thánh Linh Giáo"],[7,126400720,126400720,"Tam Thạch về báo Bối Bối Đường Nhã thành Đấu La trước"],[8,126400721,126400725,"Mặc giáp nữ thân vệ cải trang theo quân tới biên thuỳ"],[9,126400725,126400725,"Bên sông nướng cá tỏ lòng kim ấn cấm chế bí mật"],[10,126400725,126400726,"Về kinh đô đón hoàng hậu nhưng soái ấn chưa thu hồi"]]],["Diệt Thánh Linh · Màn 3: Long Diệp truyền công, cuối cùng tan hết",126400727,126400731,[[1,126400727,126400727,"Dời giáo phái tránh hoạ Long Tiêu Dao ở lại cùng gánh vác"],[2,126400727,126400731,"Chờ lệnh bàn hôn sự thấy hoàng cung nguy hiểm bèn đổi đường"],[3,126400731,126400731,"Tại tiệm nướng nghe Long Tiêu Dao làm sáng tỏ chuyện cũ"],[4,126400731,126400731,"Thực lòng nhượng bộ lại rơi vào cục diện vây sát"],[5,126400731,126400731,"Huyết hồn đổi mạng liên tiếp hạ sát cấp chín"],[6,126400731,126400731,"Long Tiêu Dao xông vào cung mười quả đạn đồng loạt phát nổ"],[7,126400731,126400731,"Trở lại hoàng cung nổ tung sương tuyết cứu hai vị tiền bối"],[8,126400731,126400731,"Lúc lâm chung bộc bạch chân tướng lừa gạt song long"],[9,126400731,126400731,"Song truyền thần lực thuần khiết cùng đạt cấp chín mươi tám"],[10,126400731,126400731,"Dời hồn hạch phong tinh thể đặt nền móng ba hạch"],[11,126400731,126400731,"Hai vị tiền bối tan biến phó thác tiêu diệt Thánh Linh Giáo"],[12,126400731,126400731,"Đế sợ địch chưa chết hạ lệnh chấn chỉnh quân đội"]]],["Diệt Thánh Linh · Màn 4: Thái A diệt giáo, chém tà nhãn",126400731,126400802,[[1,126400731,126400731,"Pháo Thái A phá vòng hộ tráo nổ tung tổng bộ"],[2,126400731,126400731,"Năm hồn linh phong tuyết dọn sạch tàn dư giáo chúng"],[3,126400731,126400731,"Hoàng Kim Điêu Linh Phượng Lăng và Chung Ly Ô đền mạng"],[4,126400731,126400731,"Bay lên không chống Tà Quân song hạch chịu áp lực cực lớn"],[5,126400731,126400731,"Tam miễn phá huỷ con ngươi Băng Bộc Trảm trảm Tà Quân"],[6,126400731,126400802,"Thiên Mộng trữ năng lượng ba ngày dung hợp hồn hoàn"]]],["Diệt Thánh Linh · Màn 5: Ám sát đế ở ám hải, phản khống tà hồn",126400802,126400911,[[1,126400802,126400802,"Bàn tính thế cục hỗn loạn ẩn mình vào hành cung tạm thời"],[2,126400802,126400802,"Mật lệnh mở tiệc ước hẹn đêm nay tập kích"],[3,126400802,126400802,"Băng tửu vào bụng song trọng chấn phá vỡ phòng ngự"],[4,126400802,126400802,"Tâm Linh Phong Bạo phá tiệc hoàng đế toi mạng"],[5,126400802,126400802,"Khuyên can việc diệt khẩu giục ước hẹn lập tức rời đi"],[6,126400802,126400802,"Hồn lực bạo động buộc hạ cánh tà hồn hiện hình"],[7,126400802,126400911,"Băng Đế thiêu đốt ổn định hồn hạch chờ biến hoá trong biển tối"],[8,126400802,126400901,"Ủng hộ ấu đế buông rèm bắt đầu nảy sinh tâm ý trái nghịch"],[9,126400911,126400911,"Dùng cảm xúc phản khống Tuyết Đế thiêu đốt diệt tà hồn"]]],["Tam hạch bình thế · Màn 1: Ba năm ba hạch, chiến vây Tinh La",126400911,126431207,[[1,126400911,126430910,"Ba năm hoán đổi hồn hạch cả hai đều thành ba hạch"],[2,126410610,126410610,"Hao tổn tuổi thọ tăng tinh thần điều khiển cơ giáp hoàng gia"],[3,126410910,126411009,"Tập kích Đấu Linh kìm chân Tinh La đồng thời mở hai mặt trận"],[4,126411010,126420409,"Mỏ phương bắc cung cấp nghiên cứu chuyển quang năng thành trữ năng"],[5,126411109,126411109,"Ba đường phá Minh Đấu quân đội Tinh La tan vỡ"],[6,126420606,126430905,"Chuyên tâm nghiên cứu sóng can nhiễu phá trận đồng tần"],[7,126421109,126421208,"Giả công Tinh La cơ giáp hoàng gia bất ngờ diệt Đấu Linh"],[8,126421208,126431207,"Ba phía gặm nhấm lãnh thổ vây kín thủ đô Tinh La"],[9,126430906,126430906,"Mở cửa thành tìm đường sống lại gặp vòng vây uy hiếp"],[10,126430909,126430909,"Can nhiễu chín quả đạn trận đầu đại thắng"],[11,126430910,126430910,"Đạn hỗn hợp đột kích trận địa Ngân Nguyệt vây khốn viện quân"]]],["Tam hạch bình thế · Màn 2: Đổi cha diệt quân, vạch thân đình chiến",126430910,126430910,[[1,126430910,126430910,"Tám Đấu La bảo vệ quân đội hai bên đều chịu tổn thất"],[2,126430910,126430910,"Giao ba con đi vào cõi chết tiếng thét làm gãy đoản kiếm"],[3,126430910,126430910,"Đổi cha phá vỡ hộ tráo gương băng phản xạ ánh sáng"],[4,126430910,126430910,"Cảm xúc tầng tầng rung chuyển diệt sạch quân đoàn hoàng gia"],[5,126430910,126430910,"Lấy đồ thành uy hiếp bắt hoàng đế làm con tin"],[6,126430910,126430910,"Trước mặt mọi người nhận cha cũng nhận luôn thù cũ"],[7,126430910,126430910,"Giữ con tin vạch trần thân phận Thần giáng thế mang Vũ Đồng đi"],[8,126430910,126430910,"Ba mắt chứng minh huyết thống trả con lui binh"],[9,126430910,126430910,"Về thành xin rời đi tỷ tỷ gánh vác trách nhiệm học viện"],[10,126430910,126430910,"Hứa Gia Vĩ lấy cái chết ép Đái Hạo nhận thiện nhượng"]]],["Thần vị Cảm Xúc · Màn 1: Trước mộ buông hận, bại thú thăng thần",126430910,126430911,[[1,126430910,126430910,"Trước mộ đòi món nợ xưa rốt cuộc buông bỏ oán hận"],[2,126430910,126430911,"Lạy mẹ từ biệt bạn bè lại tìm tới Thú Thần"],[3,126430910,126430910,"Lần theo linh hồn hồi sinh mẹ để lại ngạch nhãn đón cha"],[4,126430911,126430911,"Đối đầu ở độ cao vạn mét kim dương và hắc nhật"],[5,126430911,126430911,"Long trảo dồn dập áp chế Thần Đao Thần Lộ phá cục"],[6,126430911,126430911,"Thời không phi đao thủ thắng tha mạng cho Đế Thiên"],[7,126430911,126430911,"Chủ thượng hứa hẹn kỳ hạn Đế Thiên vẫn ở lại giữ rừng"],[8,126430911,126430911,"Dung Niệm Băng hiểu ý nhạc phụ dù chọn lại vẫn giữ lời"],[9,126430911,126430911,"Thất tình quán thể tiếp nhận thần vị thăng thần"],[10,126430911,126430911,"Tân thần cầu kiến nhưng lại bị Hải Thần cự tuyệt"],[11,126430911,126430911,"Băng nộ phá lưới tìm đường vượt qua huyết sắc sâm lâm"]]],["Thần vị Cảm Xúc · Màn 2: Thất tình phá khảo, đoàn tụ Thiên Đấu",126430911,126440710,[[1,126430911,126430911,"Từ chối đổi họ mẹ kinh ngạc gặp lại mẫu thân"],[2,126430911,126430911,"Mẹ con cởi mở nút thắt nhận tổ quy tông lại xin gặp"],[3,126430911,126430911,"Vận mệnh phản phệ vướng khốn dưới thần lôi"],[4,126430911,126430911,"Thất tình quy ái phá giải Vô Định Trầm Hương"],[5,126430911,126430911,"Làm rõ mưu tính giải mối nghi ngờ đường vàng mở lối diện kiến"],[6,126430911,126430911,"Lưu lại thần giới ba mươi năm cùng phòng ngừa tai biến"],[7,126430911,126430911,"Tìm được người yêu cười nhận Vũ Hạo làm trượng phu"],[8,126431010,126431010,"Đái Hạo đăng cơ hoàng đế viện môn thay đổi chức vụ"],[9,126440110,126440110,"Rút sạch khỏi đất Tinh La bàn giao lại Minh Đấu"],[10,126440710,126440710,"Nhật Nguyệt đổi tên Thiên Đấu khôi phục cục diện"]]]]},{"名":"Thần giới","tiền sử":"Tiền sử Thần Giới Truyền Thuyết","前史":[["Tiền sử Thần Giới Truyền Thuyết · Màn 1: Loạn lưu tạo giới, phong ấn Long Thần",-9773749899,-44999899,[[1,-9773749899,-9773749899,"Loạn lưu thời không viễn cổ giáng lâm làm Thần giới trọng thương"],[2,-49999899,-49999899,"Năm vị Thần Vương chém giết Long Thần và phong ấn Kim Long Vương"],[3,-44999899,-44999899,"Thổ Thần tru diệt Lôi Long và thần thú tàn dư ẩn náu trong rừng"]]],["Tiền sử Thần Giới Truyền Thuyết · Màn 2: Thỏ Vương nhớ lại tuổi thơ Tinh Đấu",-479999899,26250101,[[1,-479999899,-479999899,"Tiểu Ngũ thành hôn cùng vợ và định cư tại Tinh Đấu Đại Sâm Lâm"],[2,25350101,25450101,"Tiểu Vũ thuở nhỏ ham chơi kết bạn cùng Đại Minh và Nhị Minh"],[3,26250101,26250101,"Cha xông vào khu lõi mất tích khiến mẹ Tiểu Vũ tìm kiếm không về"]]],["Tiền sử Thần Giới Truyền Thuyết · Màn 3: Thần Vương thay ngôi, thầy truyền trò",26650101,126450101,[[1,26650101,26650101,"Đường Tam phi thăng Thần giới chưởng quản trung khu cùng Tiểu Vũ"],[2,126200101,126200101,"Hai vị Thần Vương lập cuộc đánh cược rồi truyền vị cho tân vương"],[3,126450101,126450101,"Dung Niệm Băng truyền ngôi Tình Tự Chi Thần cho Hoắc Vũ Hạo an cư"]]],["Tiền sử Thần Giới Truyền Thuyết · Màn 4: Quân cờ ngầm ẩn náu, lập ước một năm",150000101,223850101,[[1,150000101,150000101,"Phá Hoại Thần từ chối chiêu mộ và âm thầm làm quân cờ kiềm chế"],[2,222650101,222650101,"Dự cảm đại kiếp giáng lâm và lập ước định một năm cùng Huỷ Diệt Chi Thần"],[3,223850101,223850101,"Tiểu Vũ lại mang thai giọt máu thứ hai tại Thần giới"]]]],"正篇":[["Sóng ngầm Thần Khu · Màn 1: Ủy viên tranh chấp, tin vui con trai",224450101,224451231,[[1,224450101,224450101,"Ủy ban Thần giới nghị sự và Sinh Mệnh Nữ Thần chúc mừng tin vui"],[2,224450301,224450301,"Huỷ Diệt Chi Thần cùng Sinh Mệnh Nữ Thần trò chuyện ngầm sinh oán niệm"],[3,224450601,224451231,"Đường Tam về nhà thăm vợ mang thai rồi đặt tên con là Vũ Lân"]]],["Sóng ngầm Thần Khu · Màn 2: Mưu kín cổ bảo, nửa năm im lặng",224460101,226250715,[[1,224460101,224460101,"Huỷ Diệt Chi Thần bí mật triệu tập tám vị thần tại cổ bảo"],[2,224460102,226250714,"Đường Tam im lặng suốt nửa năm để chu đáo chăm sóc Tiểu Vũ dưỡng thai"],[3,226250715,226250715,"Kẻ địch phục kích u cốc khiến Ninh Vinh Vinh phải thắp sáng bảo tháp"]]],["Sóng ngầm Thần Khu · Màn 3: Nguyên tội đột kích, chư thần bị vây",226250715,226250716,[[1,226250715,226250715,"Tham Thực Chi Thần ra tay bắt giữ Áo Tư Tạp và Ninh Vinh Vinh"],[2,226250715,226250715,"Mã Hồng Tuấn phá mị hoặc nhưng vẫn bị hai nguyên tội thần bắt giữ"],[3,226250716,226250716,"Bốn vị nguyên tội thần bất ngờ vây hãm nhà gỗ của Hoắc Vũ Hạo"]]],["Sóng ngầm Thần Khu · Màn 4: Bạch Hổ phá phong, trao chìa bảo vệ vợ",226250716,226250716,[[1,226250716,226250716,"Đái Mộc Bạch hoá Bạch Hổ phá kết giới mở đường vàng đột vây"],[2,226250716,226250716,"Huỷ Diệt Chi Thần bắt giữ Tiểu Vũ ép Đường Tam giao chìa khoá"]]],["Cầu viện Thần Cấm · Màn 1: Thần Khu bành trướng, lẻn vào cấm địa",226250717,226250717,[[1,226250717,226250717,"Huỷ Diệt Chi Thần nắm giữ trung khu chuẩn bị mở rộng Thần giới"],[2,226250717,226250717,"Hoắc Vũ Hạo ẩn thân vào rừng dùng thương vàng cứu Nê Đàm Quái"]]],["Cầu viện Thần Cấm · Màn 2: Băng Hỏa phá chướng, cha con trùng phùng",226250717,226250717,[[1,226250717,226250717,"Chạm trán Lôi Long trong rừng và hồn linh Tuyết Đế đóng băng không gian"],[2,226250717,226250717,"Đường Tam hội ngộ con gái ở cấm địa trao bảo châu và truyền mưu kế"]]],["Cầu viện Thần Cấm · Màn 3: Tu La tỉnh thần, sư tôn xuất sơn",226250717,226250717,[[1,226250717,226250717,"Hoắc Vũ Hạo thông suốt sát tâm mời được sư tôn Dung Niệm Băng tương trợ"],[2,226250717,226250717,"Trăm cột niệm lực phóng lên trời cưỡng ép mở rộng Thần giới"]]],["Cầu viện Thần Cấm · Màn 4: Sinh Mệnh rơi lệ, nguyên tố quy tâm",226250717,226250717,[[1,226250717,226250717,"Khéo khuyên can Sinh Mệnh Nữ Thần khiến Sinh Mệnh Cổ Thụ nhuộm đỏ"],[2,226250717,226250717,"Bảy đại nguyên tố thần tiếp viện thanh tẩy rừng cây cùng nhau hội quân"]]],["Thần chiến cổ bảo · Màn 1: Đối đầu cổ bảo, vợ chồng quyết liệt",226250718,226250718,[[1,226250718,226250718,"Sinh Mệnh Nữ Thần chất vấn chồng và lấy hạt giống sinh mệnh ra uy hiếp"],[2,226250718,226250718,"Sinh Mệnh Nữ Thần lấy tự huỷ ra uy hiếp khiến chư thần khai chiến"]]],["Thần chiến cổ bảo · Màn 2: Nguyên tội thần phạt, hóa khải tử chiến",226250718,226250718,[[1,226250718,226250718,"Điệp Thần hoá khải cùng Hoắc Vũ Hạo ngạnh kháng hai đại nguyên tội thần"],[2,226250718,226250718,"Đại trận thần phạt giáng thế và Thất Diệu Toái Đao phá vỡ vòng vây"]]],["Thần chiến cổ bảo · Màn 3: Hạo Đông tam tuyệt, thiêu hồn một kích",226250718,226250718,[[1,226250718,226250718,"Hoắc Vũ Hạo một mình đấu Thần Vương thi triển Hạo Đông tam tuyệt"],[2,226250718,226250718,"Hoắc Vũ Hạo thiêu đốt thần hỏa và được Sinh Mệnh Nữ Thần cứu mạng"]]],["Thần chiến cổ bảo · Màn 4: Ôn lại chuyện xưa, Vũ Lân phá phong",226250718,226250718,[[1,226250718,226250718,"Đường Tam ôn lại chuyện xưa trong phòng giam và Đường Vũ Lân chào đời"],[2,226250718,226250718,"Tu La Thần Đường Tam phá vỡ phong ấn giải cứu chư thần thoát khốn"]]],["Thất Quái quyết thắng · Màn 1: Thất Quái tái hợp, chúc phúc Sinh Mệnh",226250718,226250718,[[1,226250718,226250718,"Sinh Mệnh Nữ Thần ban phúc cho hài nhi và Thất Quái hợp sức dàn trận"],[2,226250718,226250718,"Hai bên định ước đánh cược và Cửu Bảo Lưu Ly Tháp toả sáng chấn thế"]]],["Thất Quái quyết thắng · Màn 2: Tu La huyết kiếm, Thực Thần kinh thế",226250718,226250718,[[1,226250718,226250718,"Tu La Huyết Kiếm trảm kích và Thực Thần Áo Tư Tạp sao chép chiêu thức"],[2,226250718,226250718,"Hoắc Vũ Hạo tung ra tâm linh phong bạo cùng tiếng thở dài của nữ thần"]]],["Thất Quái quyết thắng · Màn 3: Hải Thần trấn địch, Phá Hoại trở giáo",226250718,226250718,[[1,226250718,226250718,"Hải Thần Tam Xoa Kích trấn áp Đố Kỵ Chi Thần và Phá Hoại Thần trở cờ"],[2,226250718,226250718,"Cửu Bảo Lưu Ly Tháp hợp nhất và phi đao Đường Tam định đoạt thắng bại"]]],["Thất Quái quyết thắng · Màn 4: Điểm xám thành kiếp, chư thần chung thuyền",226250718,226250719,[[1,226250718,226250718,"Đường Tam vạch trần thân phận nội gián và khoan dung tha tội cho chư thần"],[2,226250719,226250719,"Điểm xám loạn lưu ập đến và các vị thần quyết định ở lại Thần giới"]]],["Sáng thế gửi con · Màn 1: Song Vương quy nguyên, sáng thế hộ giới",226250719,226250719,[[1,226250719,226250719,"Huỷ Diệt và Sinh Mệnh dung hợp kích phát sức mạnh sáng thế hộ giới"],[2,226250719,226250719,"Chư thần đồng lòng lập lời thề cùng nhau ngạnh kháng thời không loạn lưu"]]],["Sáng thế gửi con · Màn 2: Kim Long phá kén, Tu La dụ địch",226250719,226250719,[[1,226250719,226250719,"Kim Long Vương phá vỡ phong ấn thoát kén khiến huyết tinh báo động nguy cấp"],[2,226250719,226250719,"Đường Tam giả vờ bại trận dùng kế khích tướng dụ dỗ Kim Long Vương"]]],["Sáng thế gửi con · Màn 3: Tam Giới Thẩm Phán, thần hạch rót vào hài nhi",226250719,226250719,[[1,226250719,226250719,"Tam Giới Thẩm Phán Chi Kiếm hợp lực chém chết Kim Long Vương"],[2,226250719,226250719,"Kim Long Vương trước khi chết phản kích rót thần hạch vào bé Vũ Lân"]]],["Sáng thế gửi con · Màn 4: Mười tám huyết phong, Thần giới viễn độn",226250719,226250719,[[1,226250719,226250719,"Đường Tam dùng mười tám đạo thần huyết phong ấn đưa con trai xuống hạ giới"],[2,226250719,226250719,"Loạn lưu cuốn trôi Thần giới viễn độn và Ngân Long Vương khẽ tỉnh giấc"]]]]},{"名":"Anh hùng truyện","tiền sử":"Tiền sử Anh Hùng Truyện","前史":[["Tiền sử Anh Hùng Truyện · Màn 1: Chư giới thành thần, mỗi người nắm càn khôn",-499999899,150000101,[[1,-499999899,-149999899,"Trường Cung Uy, Hải Long và Lôi Tường chứng đạo thành thần"],[2,-139999899,50000101,"A Ngốc độ kiếp thành thần cùng Diệp Âm Trúc và Thiên Ngân lập giới"],[3,50010101,150000101,"Dung Niệm Băng, Cơ Động, Liệt Diễm và Chu Duy Thanh quy tụ về Đấu La"]]],["Tiền sử Anh Hùng Truyện · Màn 2: Loạn lưu cuốn đi, hắc động chôn thần",225000101,226000101,[[1,225000101,225400101,"Thời không loạn lưu càn quét khiến năm đại Thần giới dốc sức tử thủ"],[2,225410101,225600101,"Thần Vương cùng Minh Vương hi sinh để Tử Thần A Ngốc sống sót thoát nạn"],[3,225610101,226000101,"Hắc động nuốt chửng chư giới chỉ còn tàn tích cổ thần sót lại"]]],["Tiền sử Anh Hùng Truyện · Màn 3: Sáu vương đồng minh, định thần thành trận",226010101,226250701,[[1,226010101,226150101,"Thiên Ngân tính toán liên kết tàn tích các thần giới lập Định Thần Trận"],[2,226160101,226220101,"Trường Cung Uy và Diệp Âm Trúc điều hoà bản nguyên sáu đại Thần giới"],[3,226230101,226250701,"Sáu vị Thần Vương bàn kế đại nổ nhưng chưa thể quyết định người chủ đạo"]]],["Tiền sử Anh Hùng Truyện · Màn 4: Đấu La lánh xa, Thần Khu khổ chống",226250718,226250719,[[1,226250718,226250719,"Huỷ Diệt Chi Thần cùng Sinh Mệnh Nữ Thần hi sinh hoá thành thần chủng"],[2,226250719,226250719,"Đường Tam phong ấn huyết mạch và đưa Đường Vũ Lân xuống hạ giới"],[3,226250719,226250719,"Sáu vị thần dốc toàn lực bảo hộ trung khu Đấu La Thần giới trong loạn lưu"]]]],"正篇":[["Hắc động định thần · Màn 1: Nhớ con tim run, khóc máu thoát loạn lưu",226461001,226461205,[[1,226461001,226461015,"Tiểu Vũ thương nhớ con trai trong khi trung khu Thần giới dần ổn định"],[2,226461016,226461204,"Đấu La Thần giới dốc toàn lực va chạm để thoát khỏi thời không loạn lưu"],[3,226461205,226461205,"Đấu La Thần giới cạn kiệt năng lượng rồi bất ngờ rơi vào hắc động"]]],["Hắc động định thần · Màn 2: Phân thần dò mộ, trúc viện gặp đế",226461206,226461212,[[1,226461206,226461208,"Đường Tam ngưng tụ phân thần vượt qua hắc động tiến vào Định Thần Trận"],[2,226461209,226461210,"Đường Tam gặp gỡ Cầm Đế Diệp Âm Trúc và chạm trán Tiên Đế Hải Long"],[3,226461211,226461212,"Cuồng Thần Lôi Tường tạo uy áp và Đường Tam trở về Đấu La chuẩn bị nghênh chiến"]]],["Hắc động định thần · Màn 3: Thu liễm phong mang, dẫn giới vào trận",226461213,226461219,[[1,226461213,226461215,"Quang Minh Thần Vương củng cố trụ thần và chư thần Đấu La che giấu thực lực"],[2,226461216,226461218,"Trường Cung Uy dùng Quang Minh Thánh Kiếm kéo Đấu La Thần giới vào trận"],[3,226461219,226461219,"Đấu La Thần giới nhập trận và Đường Tam cầm kích uy phong xuất hiện"]]],["Hắc động định thần · Màn 4: Đàm phán bàn tiệc, một địch sáu",226461220,226461225,[[1,226461220,226461221,"Đường Tam đối thoại cùng sáu vị Thần Vương và cự tuyệt phân tán Thần giới"],[2,226461222,226461223,"Đường Tam một mình đối đầu sáu vị Thần Vương định ra quy ước luận chiến"],[3,226461224,226461225,"Các Thần Vương ước định chiến trường cổ di tích và hẹn ba ngày chuẩn bị"]]],["Vượt giới nhận con · Màn 1: Kỳ binh thay thế, Tiên Cung sợ vợ",226461226,226470103,[[1,226461226,226461228,"Đường Tam giấu thực lực và quyết định để Hoắc Vũ Hạo xuất trận đầu tiên"],[2,226461229,226461231,"Quang Minh Thần Vương dốc bầu tâm sự và chọn Thiên Đế Thiên Ngân tham chiến"],[3,226470101,226470103,"Tiên Đế Hải Long bị các thê tử trừng phạt vì định trốn đi bế quan"]]],["Vượt giới nhận con · Màn 2: Tử Thần cởi nút, Ma Trù lộ đao",226470104,226470112,[[1,226470104,226470106,"Huyền Nguyệt thổ lộ cùng Tử Thần A Ngốc về tấm lòng hi sinh của song thân"],[2,226470107,226470109,"Hoắc Vũ Hạo cùng Đường Vũ Đồng tâm sự và quyết tâm chiến thắng vì Đường Tam"],[3,226470110,226470112,"Dung Niệm Băng trổ tài nấu nướng cho các thê tử và lắng nghe Lạc Nhu hiến kế"]]],["Vượt giới nhận con · Màn 3: Cuồng Thiên chuẩn bị chiến, vượt giới nhận con",226470113,226470119,[[1,226470113,226470118,"Cuồng Thần Lôi Tường ở bên thê tử còn Thiên Ngân tính toán xác suất phá vây"],[2,226470119,226470119,"Đường Tam vượt qua không gian tương thông thần thức nhận lại Đường Vũ Lân"],[3,226470119,226470119,"Đường Tam đón dưỡng phụ mẫu của con trai khiến Tiểu Vũ hồi phục sinh cơ"]]],["Vượt giới nhận con · Màn 4: Thần quyến tụ hội, cổ tích định quy",226470120,226470120,[[1,226470120,226470120,"Các thê tử của Thần Vương sáu giới tụ hội theo dõi trận đại chiến"],[2,226470120,226470120,"Tiểu Vũ dẫn đầu nữ quyến Đấu La xuất trận phóng thích thần uy chấn nhiếp"],[3,226470120,226470120,"Mười hai vị Thần Vương khảo sát chiến trường và định ra quy tắc giao phong ba đường"]]],["Tranh phong cổ tích · Màn 1: Bát Chỉ cấm không, Thất Diệu sơ minh",226470121,226470228,[[1,226470121,226470131,"Hai phe bố trí cứ điểm phòng ngự và Hoắc Vũ Hạo dùng Linh Mâu do thám"],[2,226470201,226470214,"Diệp Âm Trúc thi triển cầm âm cấm không còn Cơ Động và Liệt Diễm hợp kích"],[3,226470215,226470228,"Tử Đế che chắn cho Diệp Âm Trúc và Dung Niệm Băng phản kích Cuồng Thần Lôi Tường"]]],["Tranh phong cổ tích · Màn 2: Tử Quang cự địch, Thánh Kiếm cứu trận",226470301,226470410,[[1,226470301,226470315,"Cầm âm của Diệp Âm Trúc nhiễu loạn chiến trường và tháp tử quang đẩy lui Hải Long"],[2,226470316,226470331,"Đường Tam tay không bắt tiễn rồi vung Tu La Huyết Kiếm chém Thiên Ngân"],[3,226470401,226470410,"Trường Cung Uy vung kiếm tiếp chiến và chín toà tháp tử quang hoàn tất bố trí"]]],["Tranh phong cổ tích · Màn 3: Thần thức chấn trường, thiện ác đồng sinh",226470411,226470520,[[1,226470411,226470425,"Đường Tam một mình dụ địch trong khi Diệp Âm Trúc đàn khúc Phượng Cầu Hoàng"],[2,226470426,226470508,"Minh Vương bảo hộ A Ngốc còn Cuồng Thần Lôi Tường giương huyết dực đập vỡ tháp"],[3,226470509,226470520,"Cơ Động cùng Liệt Diễm bộc phát luồng sáng sinh tử phá giải Lục Đạo Luân Hồi"]]],["Tranh phong cổ tích · Màn 4: Anh hồn đối lũy, lưỡng cực phá trận",226470521,226470630,[[1,226470521,226470602,"Trường Cung Uy tung kiếm diệt thế còn Đường Tam dịch chuyển áp chế Lôi Tường"],[2,226470603,226470616,"Hoắc Vũ Hạo nguỵ trang Đường Tam dùng anh hồn giả bại để dẫn dụ bốn vương"],[3,226470617,226470630,"Đường Tam phá trận đả thương Trường Cung Uy loại Diệp Âm Trúc và Tử Đế"]]],["Thất Diệu phá cục · Màn 1: Thần trảo khống trường, song chuỳ kỳ tập",226470701,226470831,[[1,226470701,226470720,"Phe Đấu La khéo léo bỏ tháp rút lui còn Diệp Âm Trúc đàm đạo cùng Hoắc Vũ Hạo"],[2,226470721,226470810,"Thiên Ngân bắn ma thần tiễn và Đường Tam tung thần trảo khoá chặt không gian"],[3,226470811,226470831,"Chu Duy Thanh vung song chuỳ nện Hải Long và dùng độc câu hạ độc Thiên Ngân"]]],["Thất Diệu phá cục · Màn 2: Thất Diệu vịnh thán, lòng nhân cứu địch",226470901,226471031,[[1,226470901,226470920,"Dung Niệm Băng niệm thần chú Thất Diệu còn Trường Cung Uy thiêu đốt sinh mệnh ứng chiến"],[2,226470921,226471010,"Đường Tam bảo hộ Cơ Động Liệt Diễm còn Thất Diệu Tinh Cầu va chạm cực chiêu chư thần"],[3,226471011,226471031,"Chu Duy Thanh giải độc cho đối thủ trong khi Đường Tam cạn kiệt Tu La thần lực"]]],["Thất Diệu phá cục · Màn 3: Thần kích về tay, một mình chiến ba vương",226471101,226471228,[[1,226471101,226471227,"Đường Tam gượng dậy giữa tuyệt cảnh còn Tiểu Vũ rơi lệ tha thiết cổ vũ chồng"],[2,226471228,226471228,"Đường Tam lấy lại Hải Thần Tam Xoa Kích rồi dùng ảo cảnh tiễn bước A Ngốc"],[3,226471228,226471228,"Đường Tam hoán vị khiến Hải Long sơ ý nện gậy loại luôn đồng đội Lôi Tường"]]],["Thất Diệu phá cục · Màn 4: Xá lợi vấn tâm, trả kích cho Lân nhi",226471228,226471228,[[1,226471228,226471228,"Tiên Đế Hải Long nhận lời cược mang mười tám viên Xá Lợi đến thi thố vấn tâm"],[2,226471228,226471228,"Đường Tam vượt qua thử thách Xá Lợi vấn tâm khiến Tiên Đế Hải Long bái phục"],[3,226471228,226471228,"Tiểu Vũ giải toả tâm bệnh còn Đường Tam gửi trả hoàng kim kích cho Vũ Lân"]]],["Hỗn độn tạo vòng · Màn 1: Bảy giới giao tâm, quyết biệt chuẩn bị chiến",226480101,226480531,[[1,226480101,226480215,"Mười hai Thần Vương bàn định kế sách va chạm định điểm nhằm thoát hắc động"],[2,226480216,226480415,"Sáu đại Thần giới di dời trung khu và các Thần Vương bịn rịn chia tay thê tử"],[3,226480416,226480531,"Dung Niệm Băng chuẩn bị Quỷ Điêu Thần Đao và mười hai Thần Vương tề tựu chuẩn bị"]]],["Hỗn độn tạo vòng · Màn 2: Chư giới va chạm, đồng lòng cứu Thần Khu",226480601,226480802,[[1,226480601,226480630,"Mười hai Thần Vương phá trận thúc đẩy bảy đại Thần giới va chạm lẫn nhau"],[2,226480701,226480720,"Năm trung khu Thần giới dung nhập và các Thần Vương tiếp sức hỗ trợ A Ngốc"],[3,226480721,226480802,"Chư vị Thần Vương liên tiếp oanh kích phá vỡ vách ngăn hắc động hé lộ khe nứt"]]],["Hỗn độn tạo vòng · Màn 3: Nhện mâu khoá Thần Khu, chúng vương sáng thế",226480803,226480905,[[1,226480803,226480815,"Hoắc Vũ Hạo mở rộng lối thoát còn Đường Tam cắm Bát Chu Mâu khoá chặt trung khu"],[2,226480816,226480825,"Dung Niệm Băng chém đứt lực hút hắc động và chư vị Thần Vương nguyện ý ở lại"],[3,226480826,226480905,"Bảy trung khu hợp nhất tạo thành Đại Thần Khuyên mở ra kỷ nguyên mới"]]],["Hỗn độn tạo vòng · Màn 4: Vĩnh Hằng mở mắt, nghìn năm tìm Lân",226480906,260000101,[[1,226480906,226501231,"Đại Thần Khuyên thành hình và mười một Thần Vương trở về đoàn tụ cùng gia đình"],[2,226510101,259991231,"Hoắc Vũ Hạo thăng cấp Thần Vương còn Đường Tam dung hợp trung khu tìm kiếm con trai"],[3,260000101,260000101,"Thời không trôi qua ngàn năm và trung khu Thần giới bắt được tín hiệu của Vũ Lân"]]]]},{"名":"Đấu La 3","tiền sử":"Tiền sử Long Vương Truyền Thuyết","前史":[["Tiền sử Long Vương Truyền Thuyết · Màn 1: Long Thần xé giới, chư tộc ly tán",-199999899,-39999899,[[1,-199999899,-199999899,"Sơn Long Vương hoá thân thành đại lục mất tự do nhận sắc phong"],[2,-99999899,-97008769,"Kim Cương Phỉ Phỉ làm phản khiến hai tộc cùng suy tàn"],[3,-59999899,-59998769,"Đàn Thuý Ma Điểu săn rồng chuốc lấy thảm hoạ bị vây diệt"],[4,-50999899,-50999899,"Long Thần hoá sừng thành đao đẩy lui cường địch Dạ Xoa"],[5,-49999899,-49999899,"Long Thần đại chiến thần giới bại trận phân thành Kim Ngân Long Vương"],[6,-39999899,-39999899,"Trảm Long Đao thức tỉnh cứu mạng tráng sĩ trượng nghĩa"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 2: Hải Thần để ân trạch, thâm uyên trỗi dậy",16560101,106310101,[[1,16560101,16560101,"Ma Hoàng và Thâm Hải Ma Kình Vương thuở nhỏ trốn thoát đàn hổ sa"],[2,26560101,26560101,"Thâm Hải Ma Kình Vương để lại châu bảo vệ vợ con lánh nạn"],[3,26580101,26580101,"Đường Tam dựng Hải Thần Đảo dời Hoàng Kim Cổ Thụ đánh thức thụ linh"],[4,26580101,26580101,"Hải Thần lệnh cho hải hồn thú lui về biển sâu bảo tồn tộc quần"],[5,26580101,26580101,"Đường Tam đúc thần khí nón trụ tặng gia tộc thủ hộ biển cả"],[6,63460114,63560113,"Thâm Uyên Thánh Quân nuốt năng lượng tạo tộc ẩn náu góc tối vũ trụ"],[7,63560114,63560114,"Thâm Uyên Thánh Quân đoạt Liệt Uyên Kích khiến các lĩnh chủ thần phục"],[8,86310101,86310101,"Gia tộc thủ hộ Hải Thần vâng mệnh không can thiệp thế tục"],[9,106310101,106310101,"Thuỷ tổ Bản Thể Tông gặp nạn trên biển khai mở bản thể võ hồn"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 3: Song Vương tạo giới, hai nước dời lục địa",126310101,126551231,[[1,126310101,126310101,"Đại Minh cùng Nhị Minh hạ giới âm thầm bảo vệ Đường Vũ Đồng"],[2,126310101,126310101,"Đường Tam để phụ mẫu bảo vệ con trai và dẫn dụ Thâm Uyên bồi bổ Đấu La Tinh"],[3,126440101,126440101,"Sử Lai Khắc mở rộng ngoại thành quy hoạch thành cũ làm học viện"],[4,126440101,126440101,"Đại Minh cùng Nhị Minh lưu luyến nhân gian xây dựng nơi cư trú"],[5,126450101,126451231,"Tàn bộ Thiên Đấu vượt biển chiếm lĩnh đại lục mới"],[6,126460101,126551231,"Tinh La dời sang đại lục mới để Nhật Nguyệt thống nhất cố thổ"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 4: Phong uyên lập quân, ngầm xây nền thành",163460114,226460808,[[1,163460114,163470113,"Liên bang và các thế lực hợp lực đẩy lùi Thâm Uyên lập phòng tuyến"],[2,163560114,163570113,"Quân phòng thủ nhận diện Phụ Thể Ma và mang tinh thể phòng ngừa ký sinh"],[3,166460504,166460504,"Học viện Sử Lai Khắc từ bỏ ghế nghị viện giữ vững thế trung lập"],[4,196450612,196450612,"Sử Lai Khắc xây cứ điểm sâu dưới lòng đất phòng ngừa hỏa lực"],[5,196450617,199450616,"Ký kết minh ước xây công sự kiên cố giam giữ hồn thú Tinh Đấu"],[6,196460809,226460808,"Đường Môn cùng Sử Lai Khắc mất ba ngàn năm xây dựng thành ngầm"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 5: Duyên cũ đảo hoang, dị tộc di cư",216441230,216490205,[[1,216441230,216441230,"Sử Lai Khắc Thất Quái thám hiểm đảo hoang mất đi thể xác lưu lại linh hồn"],[2,216470714,216470714,"Thiếu nữ Hùng Hiểu Linh hái nấm chia sẻ thức ăn cho chú khỉ nhỏ"],[3,216470813,216470815,"Thiên thạch phá huỷ gia viên Thái Thản Cự Viên cứu sống thiếu nữ"],[4,216470813,216470912,"A Thái để lại thư trong nhà gỗ gây ra hiểu lầm chia ly"],[5,216470918,216470918,"Hùng Hiểu Linh trở về căn nhà hoang tàn một mình nuôi nấng con thơ"],[6,216480105,216480105,"Các cường tộc tại Pháp Lam hợp lực luyện tạo Thất Đại Thần Châu"],[7,216490105,216490105,"Hai tinh cầu va chạm khiến vị diện nứt vỡ muôn loài mất cố hương"],[8,216490205,216490205,"Chi tộc Hỏa Lê tìm nham thạch duy trì mạng sống và ước hẹn canh giữ Hỏa Ngục"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 6: Ác đồng Minh vực, khe tình song phượng",225120217,225471202,[[1,225120217,225180217,"Cáp Lạc Tát thức tỉnh Minh Vực đồ sát toàn bộ viện phúc lợi"],[2,225180217,225180224,"Quân phòng thủ chôn xác Cáp Lạc Tát bảy ngày sau hắn đội mồ sống lại"],[3,225180225,225370224,"Cáp Lạc Tát đồ sát thôn chài rồi tàn sát toà thành vượt biên trốn thoát"],[4,225200910,225320909,"Hai chị em Lãnh Dao Thù và Lãnh Vũ Lai nảy sinh hiềm khích gia tộc"],[5,225271203,225471202,"Thiên Cổ Thanh Phong không cam lòng thua em trai bèn viễn xứ tìm đường đột phá"],[6,225280826,225280826,"Nhã Lỵ thức tỉnh võ hồn vẫn ở lại khu ổ chuột cứu giúp người nghèo"],[7,225370225,225470224,"Ba đại Cực Hạn Đấu La hợp lực vây giết Cáp Lạc Tát vẫn để lại mầm hoạ"],[8,225390104,225390104,"Hoạ sư dùng máu Kim Nhãn Hắc Long Vương vẽ tranh thử thách tâm tính"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 7: Kình Thiên thành danh, Thánh Linh tế thế",225420910,225540909,[[1,225420910,225540909,"Vân Minh thời niên thiếu liên tục vượt ải cuối cùng chạm tới Chuẩn Thần"],[2,225430826,225440909,"Nhã Lỵ thiêu đốt sinh mệnh dập tắt đại dịch thu hoạch tín ngưỡng nhân gian"],[3,225430910,225430910,"Lãnh Vũ Lai nhìn thấy Vân Minh ôm chị gái khiến tình yêu biến thành oán hận"],[4,225440909,225440909,"Hai chị em họ Lãnh cùng si mê Vân Minh cuối cùng đều ôm đau đớn ly biệt"],[5,225440910,225441009,"Vân Minh đánh bại mười sáu tình địch phong hào để bảo vệ Nhã Lỵ"],[6,225440910,225440910,"Long Dạ Nguyệt tát tháp chủ Truyền Linh Tháp suýt làm bùng nổ đại chiến"],[7,225441230,225441230,"Hai thành viên Sử Lai Khắc Thất Quái hy sinh khiến học viện trả đũa khốc liệt"],[8,225460114,225470113,"Huyết Thần Quân Đoàn cải tiến trinh sát chém chết Hắc Hoàng diệt hoạ ngầm"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 8: Trăm năm yêu lầm, giữ người không đổi",225461114,225640910,[[1,225461114,225461114,"Trần Tân Kiệt và Long Dạ Nguyệt vì cố chấp hiểu lầm mà chia tay"],[2,225461115,225461115,"Long Dạ Nguyệt đứng ngoài hôn lễ của Trần Tân Kiệt nuốt ngược đau thương"],[3,225461215,225461215,"Long Dạ Nguyệt kết bạn đời với các chủ Hải Thần Các tại Hải Thần Duyên"],[4,225461216,225561215,"Trần Tân Kiệt nghe tin người xưa kết hôn liền bế quan mười năm đạt tới Cực Hạn"],[5,225470220,225470220,"Các tiên thảo tại Băng Hỏa Lưỡng Nghi Nhãn hợp lực huỷ diệt Lôi Đằng hung hiểm"],[6,225471202,225471202,"Thiên Cổ Thanh Phong về gia tộc thắng em trai rồi lại rời bỏ Truyền Linh Tháp"],[7,225471207,225471207,"Nghiên cứu nhiệt hạch chế tạo bom nguyên tử bị phong toả sau thành công"],[8,225481202,225481202,"Thiên Cổ Thanh Phong gặp Hạ Tranh Lãnh định tình cùng nhau đột phá Cực Hạn"],[9,225640910,225640910,"Nhã Lỵ khuyên nạp thê sinh con nối dõi nhưng Vân Minh kiên quyết từ chối"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 9: Song long thi nghệ, song kiếm chia đường",225690106,226460201,[[1,225690106,225690106,"Trọc Thế và Phong Vô Vũ so tài long hồn rồi lập lời thề rèn đúc"],[2,225701212,225701229,"Ân Từ thủ môn mười tám ngày được đặc cách vào Quái Vật Học Viện"],[3,225701229,226051228,"Ân Từ đại khí vãn thành một mình rèn nên bộ bốn chữ đấu khải"],[4,225770220,225770220,"Trương gia dốc gia tài tìm hồn linh U Minh Diễm Thú bản mệnh cho Trương Qua Dương"],[5,225770715,225960714,"Nguyên Ân Chấn Thiên chu du khắp đại lục cầu đạo tấn thăng Cực Hạn"],[6,225850823,226460201,"Trương Huyễn Vân trấn thủ rặng tuyết từ người lính trở thành quân đoàn trưởng"],[7,225860122,225860122,"Tào Đức Trí cùng Tang Hâm lần đầu hợp kiếm lật ngược thế cờ đánh lui Quỷ Đế"],[8,225860123,226460122,"Tào Đức Trí kế vị Huyết Nhất tám lần tiến sâu thám hiểm Thâm Uyên"],[9,225860123,225860123,"Võ hồn kiếm tình bài xích khiến Tào Đức Trí cùng Tang Hâm phải chia xa hai ngả"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 10: Kỳ Lân cầu mạnh, huyết ma phệ hồn",225870118,226480802,[[1,225870118,225940117,"Đồng Vũ thầm thương bạn thuở nhỏ theo đuổi mù quáng mất chừng mực"],[2,225890106,226090105,"Phong Vô Vũ từ học viên làm việc trở thành thợ rèn được đặc cách vào Sử Lai Khắc"],[3,225940118,225970117,"Đồng Vũ thập tử nhất sinh thức tỉnh Kỳ Lân được Quái Vật Học Viện thu nhận"],[4,225950612,225950612,"Vân Minh dùng Kình Thiên Thương áp chế Bàn Long Côn gieo nỗi sợ cho Thiên Cổ Đông Phong"],[5,225961114,225961116,"Vân Minh và Trần Tân Kiệt bất phân thắng bại bế tắc trên con đường thành thần"],[6,225980803,225980803,"Quan Nguyệt rời viện gia nhập quân đội nhưng không đổi thương tâm"],[7,225980803,226480802,"Quan Nguyệt dày công tu luyện chờ đợi khoảnh khắc chạm tới thần cảnh"],[8,225990715,226010714,"Nguyên Ân Chấn Thiên lấy vợ sinh con kế thừa vị trí tộc trưởng"],[9,226020118,226100117,"Đồng Vũ dốc lòng tu luyện suốt tám năm mang nặng oán xưa"],[10,226030803,226480802,"Đứa trẻ nghiện nuốt hồn sa chân vào con đường tà đạo"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 11: Tìm mẹ báo thù, để hoạ ba đời",226060411,226470220,[[1,226060411,226460410,"Gia tộc Thần Thánh Thiên Sứ tinh giản quân đoàn củng cố phương nam"],[2,226060715,226200714,"Nguyên Ân Thiên Đãng bẩm sinh đầy hồn lực được bồi dưỡng làm người thừa kế"],[3,226070118,226100117,"Mẹ của Đồng Vũ bị gãy chân mòn mỏi ngóng con suốt ba năm"],[4,226070119,226070119,"Vân Minh cùng Nhã Lỵ diệt trừ Huyết Ma nhưng chưa dứt huyết chú"],[5,226070410,226130409,"Đao hồn Trảm Long hoá thành cô nhi Tư Mã Kim Trì thức tỉnh năm sáu tuổi"],[6,226070626,226070626,"Gia tộc Dư gia tài trợ Chấn Hoa rèn đúc kết mối thâm giao"],[7,226080220,226470219,"Hoàng Chính Dương gắn bó với cơ giáp từ nhỏ trở thành trụ cột đế quốc"],[8,226100118,226100221,"Đồng Vũ về muộn ba ngày chứng kiến mẹ qua đời bèn điều tra kẻ thù"],[9,226100221,226100221,"Đồng Vũ đánh chết kẻ hại mẹ để báo thù rồi ra đầu thú"],[10,226100221,226470220,"Ân Từ tiếc tài tha mạng cho Đồng Vũ và giam giữ ba mươi bảy năm"],[11,226100222,226100222,"Gia đình nạn nhân buộc phải chuyển đi tránh thù dẫn đến bặt vô âm tín"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 12: Quân ngũ cầu biến, tượng đạo thành danh",226100226,226450611,[[1,226100226,226270225,"Đái Thiên Linh giấu thân phận nhập ngũ lập công đoạt ngôi hoàng đế"],[2,226100904,226101001,"Mục Dã chịu huấn luyện cực hạn thức tỉnh lần hai Bản Thể võ hồn"],[3,226120214,226120214,"Hồ Kiệt thất tình rời bỏ Bản Thể Tông để gia nhập Đường Môn"],[4,226120626,226310625,"Chấn Hoa ngàn lần thử nghiệm Thiên Đoán cuối cùng trở thành Thần Tượng"],[5,226130103,226130103,"Trọc Thế vân du nhặt được cô nhi Vũ Trường Không thu nhận làm đệ tử"],[6,226140109,226140109,"Mộ Thần cùng Chấn Hoa vừa tôi rèn vừa đối mặt khúc mắc tình duyên"],[7,226141204,226341203,"Quang Long chịu thiệt vì gia đình nuôi anh trai nên dần lầm đường lạc lối"],[8,226150612,226450611,"Vân Minh mấy chục năm tìm kiếm thần vị bước đầu ngưng tụ thành công"],[9,226161115,226401114,"Phong Lâm Vãn khổ luyện trong tổ chức giành lấy cơ giáp đen siêu cấp"],[10,226170114,226170114,"Thánh Ca Nhã Lỵ kịp thời giáng lâm cứu mạng cả gia đình Lý Vân Triết"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 13: Hồn linh bị trói, chuyện nhà dần nổi",226170220,226471201,[[1,226170220,226170220,"Mười một cường giả Truyền Linh Tháp bắt giữ Lôi Minh Diêm Ngục Đằng lập ước"],[2,226170220,226470219,"Trương Qua Dương bội ước phong bế tu vi khiến Lôi Minh Diêm Ngục Đằng chờ thời"],[3,226171202,226171202,"Mông Đặc nhận tài trợ của Truyền Linh Tháp rồi bén duyên nghề dạy học"],[4,226171202,226171202,"Lý Mộng Khiết dùng mị hoặc trêu đùa thế nhân bị khiển trách rời chức"],[5,226180105,226180105,"Quan Nguyệt được sư huynh Vân Minh điểm hoá bèn bế quan chuyên tu thương đạo"],[6,226200103,226260102,"Long Băng phụng mệnh nhập học Sử Lai Khắc rồi nảy sinh tình cảm"],[7,226200713,226200713,"A Nhĩ Ba phân tách ma chủng ném sang Đấu La Đại Lục mưu toan xâm nhập"],[8,226200714,226220113,"Nguyên Ân Thiên Đãng kết thúc du lịch dắt người yêu tóc đỏ về gia tộc"],[9,226220113,226250112,"Dạ Huy bộc phát ma biến được ngăn chặn kiên định tình yêu tiến tới hôn nhân"],[10,226221202,226471201,"Cặp song sinh Độc Giác Thú được Truyền Linh Tháp bồi dưỡng thành Phong Hào Đấu La"],[11,226230719,226230719,"Lang Nguyệt gặp sự cố dùng thuốc dập tắt hi vọng sinh con"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 14: Thần giới gửi con, Ngạo Lai thu dưỡng",226240719,226310111,[[1,226240719,226250718,"Đường Tư Nhiên bị dòm ngó tài năng bèn đưa vợ trốn về Ngạo Lai"],[2,226241207,226241207,"Pháp trận tuần hoàn đời đầu mất khống chế khiến Lăng Tử Thần mất người thân"],[3,226250103,226250103,"Vũ Trường Không cùng Long Băng quây quần bên bữa cơm đầm ấm"],[4,226250112,226310111,"Nguyên Ân Thiên Đãng tu luyện đạo thủ hộ che chở cho tổ ấm bình yên"],[5,226250719,226250719,"Kim Long Vương hấp hối rót trọn tinh hoa vào thân thể bé Đường Vũ Lân"],[6,226250719,226250719,"Đường Tam hạ mười tám đạo phong ấn rồi gửi con xuống nhân gian"],[7,226250719,226250719,"Tiếng sóng lớn mang theo tên họ vợ chồng Đường Tư Nhiên nhặt được đứa trẻ"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 15: Bi duyên Thiên Băng, chư gia nối truyền",226260103,226480107,[[1,226260103,226260103,"Long Băng cự tuyệt làm gián điệp liều mình đỡ đòn chết thay Vũ Trường Không"],[2,226260412,226460411,"A Như Hằng ngâm dược liệu trăm năm tôi luyện thể chất tiên thiên"],[3,226260719,226260719,"Đại Minh cùng Nhị Minh không đợi được thần linh bèn đưa hồn thú vào tiểu thế giới"],[4,226260901,226340831,"Mộ Hi rèn đúc suốt tám năm đột phá rèn sư cấp hai"],[5,226270222,226270222,"Ma Hoàng bị dụ dỗ phục sinh chồng bèn sa chân gia nhập Thánh Linh Giáo"],[6,226270718,226270718,"Tiểu vị diện sụp đổ cướp mất cha mẹ khiến Thiên Cổ Trượng Đình chịu nỗi đau mồ côi"],[7,226270813,226270813,"Lư Vũ Tinh nhận tài trợ ký khế ước gia nhập Truyền Linh Tháp"],[8,226280108,226480107,"Trần Trạch Vũ giấu thân phận lập công chịu áp lực dưới bóng Trần Tân Kiệt"]]],["Tiền sử Long Vương Truyền Thuyết · Màn 16: Thiếu niên mài nghệ, bệnh cũ chưa tiêu",226280902,226401211,[[1,226280902,226400901,"Tiếng chuỳ rèn nghiêm khắc của người cha nuôi dưỡng Lâm Dục Hàm thành thiên tài"],[2,226281129,226401128,"Phương Nhi không thể trở thành Hồn Sư phấn đấu thành bình luận viên danh tiếng"],[3,226290103,226290103,"Vũ Trường Không nâng cấp đấu khải nhị tự khắc ghi hình bóng Long Băng"],[4,226290105,226290105,"Truyền Linh Tháp bắt giết hồn thú thí nghiệm đẩy nhanh nguy cơ tuyệt diệt"],[5,226290719,226290719,"Mang Thiên Linh Đoán thành công nhưng để lại thương tổn ngầm"],[6,226300827,226300827,"Cường giả cấp chín mươi gượng ép hấp thu hồn linh Bá Vương Long dẫn đến mất mạng"],[7,226301212,226401211,"Long Dược chịu đau đớn tôi luyện Sơn Long Vương tiến đến lục hoàn"]]]],"正篇":[["Tuổi thơ Ngạo Lai · Màn 1: Ngân thú phá hồ, dẫn đàn ra rừng",226310101,226340721,[[1,226310101,226310101,"Cổ Nguyệt Na phá hồ dẫn đàn thú rời khỏi Tinh Đấu Đại Sâm Lâm"],[2,226310719,226310719,"Đường Vũ Lân thức tỉnh Lam Ngân Thảo và kim văn bắt đầu biến hoá"],[3,226310720,226310720,"Đường Vũ Lân bị coi thường ở lớp học rồi dũng cảm cản cướp cứu Na Nhi"],[4,226310720,226310720,"Không tìm được tung tích người thân nhà họ Đường nhận Na Nhi làm em gái"],[5,226310720,226330719,"Na Nhi không có võ hồn được anh trai Đường Vũ Lân che chở đến trường"],[6,226310721,226310722,"Đường Vũ Lân vượt qua thử thách nghìn búa nhờ thần lực tự chữa lành"],[7,226310722,226340721,"Đường Vũ Lân khổ luyện rèn đúc suốt ba năm tích cóp tiền mua hồn linh"],[8,226311203,226311203,"Mẹ của Tạ Giải chờ chồng không đến bèn ngậm ngùi qua đời trong nước mắt"],[9,226320715,226320715,"Ác Ma Chi Môn xâm chiếm gia tộc Thái Thản được Vân Minh phong ấn đẩy lùi"],[10,226320715,226320715,"Biết con gái có thể được phong ấn huyết mạch Dạ Huy bèn tự vẫn"]]],["Tuổi thơ Ngạo Lai · Màn 2: Đốt hạch tuẫn thê, phong tu giữ mạng",226320715,226470720,[[1,226320715,226320715,"Nguyên Ân Thiên Đãng đốt hồn hạch tuẫn thê được phong ấn tu vi giữ mạng"],[2,226320721,226470720,"Ngạo Vô Thường kết hợp võ hồn cánh cửa với Ma Lang mở ra con đường triệu hoán"],[3,226321202,226351201,"Lam Mộc Tử đem đao ý hoà vào võ hồn điềm đạm giấu mình tu luyện"],[4,226330603,226371202,"Vân Thiên Hằng vào nội viện Sử Lai Khắc nhưng vì khát máu mà bị đuổi học"],[5,226330901,226340831,"Vũ Trường Không xung đột đánh gãy chân đồng nghiệp bị giáng chức sang trung cấp bộ"],[6,226340721,226340722,"Đường Vũ Lân tích đủ tiền mua hồn linh và tu luyện đêm đột phá cấp mười"],[7,226340723,226340723,"Đường Vũ Lân tốn ba vạn bốc phải hồn linh Thảo Xà tàn khuyết"],[8,226340723,226340723,"Đường Vũ Lân dung hợp hồn linh Thảo Xà kích hoạt kim văn biến hoá"],[9,226340723,226340723,"Độ dai của Lam Ngân Thảo giúp Mang Thiên nhen nhóm lại hy vọng cho học trò"]]],["Tuổi thơ Ngạo Lai · Màn 3: Na Nhi để lại mặt dây, rời nhà, anh tìm khắp nơi",226340724,226470807,[[1,226340724,226340731,"Na Nhi để lại mặt dây chuyền rời nhà khiến Đường Vũ Lân tìm kiếm khắp nơi"],[2,226340724,226360723,"Na Nhi trở về gia tộc thức tỉnh võ hồn rồi bái các chủ Hải Thần Các làm thầy"],[3,226340724,226340724,"Cổ Nguyệt Na phong ấn thể xác nhập thế phân tách ra linh hồn Na Nhi"],[4,226340724,226340724,"Cổ Nguyệt cùng Na Nhi đặt cược về tình người để thử thách Đường Vũ Lân"],[5,226340731,226340731,"Đường Vũ Lân thắng đoản đao của Vạn Vân Siêu rồi đạt lực đấm ngàn cân"],[6,226340731,226340801,"Đường Vũ Lân rèn Trầm Ngân suốt năm canh giờ hoàn thành huyết tế"],[7,226340801,226340804,"Đường Vũ Lân đúc búa từ Huyết Ngân và nhận đôi vòng Trầm Ngân từ thầy"],[8,226340808,226470807,"Mục Điền chém vạn nhát đao xuống biển tôi luyện ranh giới đao ý"],[9,226340830,226340830,"Đường Tư Nhiên vì tương lai của con chấp nhận liên lạc lại người quen cũ"]]],["Nhập học Đông Hải · Màn 1: Một mình tới Đông Hải, vào lớp năm",226340831,226340902,[[1,226340831,226340831,"Đường Vũ Lân một mình đến Đông Hải lần theo chỉ dẫn tìm xe đưa đón"],[2,226340831,226340831,"Đường Vũ Lân được học tỷ Lưu Ngữ Tâm dẫn đường nhập học vào lớp năm"],[3,226340831,226340831,"Đường Vũ Lân nổi giận vì chiếc chăn thêu bị giẫm bèn đấm bay bạn cùng phòng"],[4,226340831,226340831,"Đường Vũ Lân bồi thường tiền phòng hẹn quyết đấu rồi dùng bánh bao hoá giải xích mích"],[5,226340831,226340831,"Đường Vũ Lân rèn Trầm Ngân đạt chuẩn chức nghiệp cấp hai khi mới chín tuổi"],[6,226340901,226340901,"Vũ Trường Không bước vào lớp năm đặt mục tiêu rèn luyện sáu năm thành cường giả"],[7,226340901,226340901,"Tạ Giải đâm chuỷ thủ kích phát vảy rồng bị Đường Vũ Lân phản kích đánh bại"],[8,226340902,226340902,"Đường Vũ Lân thắng liền các trận ở lớp học dùng song chuỳ phá vỡ thạch lao"],[9,226340902,226340902,"Vũ Trường Không kiểm tra thực chiến chỉ định Đường Vũ Lân và Tạ Giải huấn luyện đêm"],[10,226340902,226340902,"Đường Vũ Lân nhận huy hiệu rèn đúc mượn nhẫn trữ vật và có máy liên lạc"]]],["Nhập học Đông Hải · Màn 2: Cổ Nguyệt vào lớp, ba bạn cùng luyện",226340903,226341130,[[1,226340903,226340903,"Học sinh khoá trên chặn cửa gây sự được Tạ Giải rút chuỷ thủ giải vây kết bạn"],[2,226340903,226340903,"Đường Vũ Lân gặp Cổ Nguyệt nhập học chứng kiến nàng dùng đa nguyên tố thắng Tạ Giải"],[3,226340903,226340903,"Vũ Trường Không hạ mình cúi chào làm học tịch cho Cổ Nguyệt"],[4,226340903,226340903,"Cổ Nguyệt gia nhập đội ngũ cả ba người cùng tham gia huấn luyện ban đêm"],[5,226340903,226340903,"Bộ ba phối hợp đánh gãy mộc kiếm của Vũ Trường Không giành suất thi đấu"],[6,226340904,226340910,"Ba học viên kiểm tra tinh thần lực rồi hoàn thành tuần huấn luyện đặc biệt"],[7,226340910,226340910,"Đường Âm Mộng chủ động tỏ tình trên Hải Thần Duyên cùng Lam Mộc Tử ước hẹn"],[8,226340911,226340911,"Đường Vũ Lân luyện kỹ thuật rèn chấn động vào cuối tuần giao đơn rèn đầu tiên"],[9,226340912,226341126,"Bộ ba Đường Vũ Lân phối hợp ăn ý chuẩn bị cho giải đấu thăng ban"],[10,226341130,226341130,"Đường Tư Nhiên quay lại nghề thiết kế để lại tài sản rồi đưa vợ rời đi"]]],["Nhập học Đông Hải · Màn 3: Quyền phá tiên phong, trận đầu thắng lớp bốn",226341203,226341206,[[1,226341203,226341203,"Đường Vũ Lân tung quyền đập tan tiên phong giúp lớp năm thắng mở màn trước lớp bốn"],[2,226341203,226341203,"Ba người bạn ghé quán thịt bò nghe chuyện quá khứ trút bỏ hết cách biệt"],[3,226341203,226341203,"Bảo vệ quán ăn bất thành Tạ Giải bị chém khiến kim lân của Đường Vũ Lân thức tỉnh"],[4,226341203,226341203,"Vũ Trường Không kiểm tra vảy rồng trên tay Đường Vũ Lân nhưng chưa rõ nguồn gốc"],[5,226341204,226341204,"Đường Vũ Lân ném Tạ Giải mượn trụ băng phá tan trận hình tam ưng lớp ba"],[6,226341204,226341204,"Vũ Trường Không tung hai kiếm đánh lùi Quang Phiêu bảo hộ cổng trường"],[7,226341204,226341204,"Đường Vũ Lân mộng thấy rồng bị phong ấn nhận cảnh báo sinh tử trong nửa năm"],[8,226341205,226341205,"Đường Vũ Lân hỏi giá linh quả rồi dẫn đội giành chiến thắng trận thứ ba"],[9,226341206,226341206,"Bộ ba đi tìm linh quả tại buổi đấu giá nhẫn nhịn học viên hai hoàn khiêu khích"],[10,226341206,226341206,"Đường Vũ Lân nhận thư cha dặn dò và giải đấu bị hoãn lại vì bão lớn"]]],["Nhập học Đông Hải · Màn 4: Nửa canh giờ thiên đoán, mượn liệu nghênh Long Quan",226341206,226341213,[[1,226341206,226341206,"Đường Vũ Lân hoàn thành Thiên Đoán trong nửa canh giờ mượn vật liệu nghênh đón ải rồng"],[2,226341206,226341206,"Đường Vũ Lân nuốt ba loại linh vật trong mưa bão cắn răng kích hoạt phong ấn"],[3,226341206,226341212,"Đường Vũ Lân phá giải đạo phong ấn đầu tiên hấp thu tinh hoa Kim Long Vương"],[4,226341212,226341212,"Đường Vũ Lân trở lại kịp thời cùng đội tuyển dự đấu"],[5,226341212,226341212,"Kim Long Trảo phá vỡ võ hồn dung hợp gây trọng thương"],[6,226341212,226341212,"Vũ Trường Không khiển trách học trò sau trận đấu mất kiểm soát"],[7,226341212,226341212,"Long Hằng Húc nhân sự cố thi đấu đề xuất lập lớp đặc biệt"],[8,226341213,226341213,"Đường Vũ Lân thử nghiệm giới hạn duy trì Kim Long Trảo"],[9,226341213,226341213,"Chạy bộ buổi sớm Đường Vũ Lân làm quen học tỷ Âu Dương Tử Hinh"]]],["Lớp Không Đông Hải · Màn 1: Lên lớp lập lớp Không, ký ở lại trường",226341213,226341224,[[1,226341213,226341213,"Học viện Đông Hải thành lập lớp Không và ký cam kết ở lại trường"],[2,226341214,226341214,"Vũ Trường Không thị phạm đấu khải và dùng giáo tiên phá chiêu"],[3,226341214,226341223,"Mười ngày rèn luyện cơ bản dưới sự chỉ dạy của Vũ Trường Không"],[4,226341223,226341223,"Đường Vũ Lân đấm vỡ máy đo lực làm chấn động bạn học"],[5,226341223,226341223,"Vũ Trường Không giải toả nghi vấn huyết mạch và chuẩn bị khảo hạch"],[6,226341223,226341223,"Đường Vũ Lân rèn thép tinh nghìn lần tích luỹ trả nợ"],[7,226341223,226341223,"Mộ Thần cùng Mang Thiên phá lệ đồng thời dạy dỗ Đường Vũ Lân"],[8,226341223,226341223,"Mộ Hi hỏi về kỹ thuật rèn dần xoá bỏ ngăn cách cũ"],[9,226341223,226341223,"Đường Vũ Lân biến áp chế Long uy thành tăng phúc cho Vương Kim Tỉ"],[10,226341224,226341224,"Đường Vũ Lân cùng Vương Kim Tỉ tu luyện sinh ra hắc lân"],[11,226341224,226341224,"Lớp Không lần đầu vào Thăng Linh Đài cảm nhận hơi thở thảo mộc"]]],["Lớp Không Đông Hải · Màn 2: Ưng kích chọc bầy chim, rút lui trước tiên",226341224,226401223,[[1,226341224,226341224,"Trương Dương Tử đụng độ bầy chim ưng buộc phải rút lui trước"],[2,226341224,226341224,"Tạ Giải dùng trâm ngầm diệt chuột và né tránh ma thụ"],[3,226341224,226341224,"Vương Kim Tỉ bị Nhân Diện Ma Chu phục kích phải cấp cứu khẩn cấp"],[4,226341224,226341224,"Cổ Nguyệt mượn lá rơi thoát khỏi cú vồ của Tinh Thể Hùng"],[5,226341224,226341224,"Đường Vũ Lân dùng Long uy cứu bạn và Kim Long Trảo phá sọ thú"],[6,226341224,226341224,"Ba người chém đứt cổ gấu nghìn năm nhưng bị tinh thể hoá"],[7,226341224,226341224,"Tạ Giải đẫm máu bảo vệ bạn bè cùng nhau trở về an toàn"],[8,226341224,226341225,"Kim Quang thăng cấp trăm năm giúp Đường Vũ Lân biến đổi hồn kỹ"],[9,226341224,226401223,"Tư Mã Tiên bị cướp học phí đành chuyển sang đuổi theo Long Dược"],[10,226341225,226341225,"Vũ Trường Không đúc kết kinh nghiệm và bổ túc bài học hồn thú"]]],["Lớp Không Đông Hải · Màn 3: Ba tháng hợp luyện, mài thành tiểu đội",226341225,226470116,[[1,226341225,226350324,"Ba tháng hợp luyện giúp năm người mài giũa thành tiểu đội"],[2,226341230,226341230,"Gia tộc Thẩm thị mật thiết bảo vệ đảo và giữ kín bí mật"],[3,226350106,226390105,"Nhạc Chính Vũ từ chối định đoạt bạn đời để tới Sử Lai Khắc"],[4,226350117,226470116,"Cha mẹ Đường Vũ Lân nghiên cứu mười hai năm bị diệt khẩu"],[5,226350324,226350324,"Lớp Không đón nhận khảo hạch cuối kỳ tại Thăng Linh Đài bạo động"],[6,226350325,226350327,"Đường Vũ Lân ba ngày rèn giáp và nhận thẻ cửa từ Mộ Thần"],[7,226350327,226350328,"Hứa Tiểu Ngôn hiển lộ Tinh Luân Băng Trượng giành thêm suất đi học"],[8,226350328,226350328,"Kỳ khảo hạch bạo động bắt đầu và toàn đội phối hợp đẩy lui địch"],[9,226350328,226350328,"Năm người phối hợp khống chế chiến trường đánh bại Nhân Diện Ma Chu"],[10,226350328,226350328,"Thu hút linh lực từ tơ độc ngộ ra con đường tu luyện mới"]]],["Lớp Không Đông Hải · Màn 4: Cổ Nguyệt dụ mâu, phá băng trượng",226350328,226350404,[[1,226350328,226350328,"Cổ Nguyệt dụ mâu phá tan Băng Trượng của huynh muội họ Hứa"],[2,226350328,226350328,"Dụ bầy chim chạy trốn sư tử rồi chạm trán Ám Kim Khủng Trảo Hùng"],[3,226350328,226350328,"Đường Vũ Lân nhờ hộ giáp bảo toàn tính mạng đạt điểm số cao"],[4,226350328,226350328,"Đường Vũ Lân hỏi về sức chịu đựng mưu tính nâng cấp một hoàn"],[5,226350329,226350329,"Vũ Trường Không nhắc nhở học trò lấy bình an làm trọng"],[6,226350401,226350401,"Hợp lực thử kiếm với Vũ Trường Không bất ngờ mất khả năng dung hợp"],[7,226350403,226350403,"Vương Kim Tỉ vì bạn cũ chấp nhận từ bỏ đồng tu để rời trường"],[8,226350403,226350403,"Đường Vũ Lân được học tỷ an ủi nỗi buồn ly biệt và gặp huynh muội họ Hứa"],[9,226350403,226350403,"Ba người chuẩn bị khảo hạch và Cổ Nguyệt lộ ánh sáng tím"],[10,226350404,226350404,"Đường Vũ Lân cùng đồng đội cắn răng vượt qua hai ải Anh Hùng Điện"]]],["Lớp Không Đông Hải · Màn 5: Hai người chọn Đường Môn, Cổ Nguyệt từ chối lời mời",226350404,226350428,[[1,226350404,226350404,"Đường Vũ Lân và Tạ Giải vào Đường Môn trong khi Cổ Nguyệt từ chối"],[2,226350405,226350405,"Kỳ nghỉ đồng hành Vũ Trường Không truyền thụ công pháp trên tàu"],[3,226350405,226350411,"Vũ Trường Không bảo vệ Đường Vũ Lân minh tưởng sâu đưa ghế vào phòng tĩnh"],[4,226350411,226350411,"Đến Thiên Đấu viếng mộ thấy được nét dịu dàng của Vũ Trường Không"],[5,226350412,226350426,"Nửa tháng đón tử khí đông lai luyện Tử Cực Ma Đồng"],[6,226350426,226350426,"Đường Vũ Lân chính thức nhập môn Đường Môn và đo đạc sức chịu đựng"],[7,226350427,226350427,"Đấu giá được Long Linh Quả và lần đầu thấy được đấu khải"],[8,226350428,226350428,"Thiên Sương Kiếm chế ngự ma hổ giúp tích luỹ linh lực nghìn năm"],[9,226350428,226350428,"Vũ Trường Không chém độc trư diễn giải biến hoá của Sương Ngân"],[10,226350428,226350428,"Bị vây trong u ám Đường Vũ Lân chạm vào cỏ cây dò tìm tung tích địch"]]],["Lớp Không Đông Hải · Màn 6: Bạch kiếm phá ma viên, lấy nhầm linh",226350428,226350607,[[1,226350428,226350428,"Bạch kiếm phá Tam Nhãn Ma Viên Đường Vũ Lân vô tình hấp thu linh lực"],[2,226350428,226350428,"Kim quang tu bổ vết nứt và Vũ Trường Không canh giữ đến khi trò tỉnh"],[3,226350428,226350504,"Một tuần điều dưỡng Đường Vũ Lân giúp Kim Quang thực sự thăng nghìn năm"],[4,226350505,226350507,"Trở về thành Đông Hải rèn nghìn lần rồi lại nhập định minh tưởng"],[5,226350506,226350506,"Hứa Tiểu Ngôn học ghép lớp nhận một tháng thử thách lưu lại trường"],[6,226350507,226350507,"Tử hoàn Lam Ngân Thảo bảo hộ bạn mới giúp đôi bên giành thắng lợi"],[7,226350507,226350507,"Đường Vũ Lân rèn Lam Dựng Đồng nhị phẩm nhận cấp bậc bốn"],[8,226350507,226350507,"Dây xích Tinh Luân của Hứa Tiểu Ngôn lần đầu phát huy uy lực"],[9,226350507,226350507,"Dụ địch giấu móng vuốt đánh bại Hồn Sư bị giới hạn hồn hoàn"],[10,226350508,226350607,"Huấn luyện cả tháng trả nợ và chuẩn bị cho hai giải đấu lớn"]]],["Lớp Không Đông Hải · Màn 7: Tới Thiên Hải, ngủ dậy phá mười bảy",226350608,226350610,[[1,226350608,226350608,"Lên đường tới Thiên Hải Đường Vũ Lân ngủ dậy phá cấp mười bảy"],[2,226350608,226350608,"Hiệp hội rèn trước trận đấu phổ biến quy chế ba cửa khảo hạch"],[3,226350609,226350609,"Đường Vũ Lân nhờ cá khô kết bạn với tiểu thực thần Từ Lạp Trí"],[4,226350609,226350609,"Trận biểu diễn lôi quang thôi thúc ý chí vào nội viện Sử Lai Khắc"],[5,226350609,226350609,"Cùng ăn đại tiệc hải sản rồi rạn nứt vì tranh cãi hoá đơn"],[6,226350609,226350609,"Không có tiền trả Từ Lạp Trí và Diệp Tinh Lan phải ở lại rửa bát"],[7,226350610,226350610,"Đường Vũ Lân nộp bài rèn trăm lần sớm nhất làm chấn động ban giám khảo"],[8,226350610,226350610,"Diệp Tinh Lan chặn đường đòi nợ muốn đấu Đường Vũ Lân trên võ đài"],[9,226350610,226350610,"Đường Vũ Lân áp sát bằng Long uy giành chiến thắng trận đầu cá nhân"],[10,226350610,226350610,"Giả vờ yếu thế tập kích bất ngờ thắng trận đầu đoàn thể"]]],["Lớp Không Đông Hải · Màn 8: Không phục vì thua bữa cơm, tự sáng tạo Đại Cật",226350610,226350612,[[1,226350610,226350610,"Không phục vì ăn thua Từ Lạp Trí tự sáng tạo phương pháp Đại Cật"],[2,226350611,226350611,"Đường Vũ Lân gõ búa cộng hưởng giúp Mộ Hi hoàn thành rèn nghìn lần"],[3,226350611,226350611,"Tinh Thần Kiếm phá tan long trảo khiến Đường Vũ Lân bị loại ở đấu đơn"],[4,226350611,226350611,"Sau chấn thương đúc kết lại trận đấu và rút lui khỏi vòng rèn cuối"],[5,226350611,226350611,"Từ Lạp Trí mang bánh bao thịt đến tạ lỗi nối lại tình bạn"],[6,226350612,226350612,"Đường Vũ Lân học Khống Hạc Cầm Long bổ sung khả năng cận chiến"],[7,226350612,226350612,"Thẩm Dập khuyên Vũ Trường Không trở về nhưng khó tháo gỡ khúc mắc"],[8,226350612,226350612,"Đoàn Huyên trả giá cao chiêu mộ nhưng Đường Vũ Lân kiên định giữ môn phái"],[9,226350612,226350612,"Đường Vũ Lân vượt qua khảo hạch ngầm khiến hai vị thầy bàn bạc tương lai"],[10,226350612,226350612,"Ba hướng giáp kích Kim Long Trảo phá vỡ Thiết Lãng Thuẫn"]]],["Lớp Không Đông Hải · Màn 9: Liên thắng mài công, cùng lập chí đấu khải",226350612,226460131,[[1,226350612,226350615,"Liên tiếp chiến thắng mài giũa công lực và cùng nhau lập chí chế tạo đấu khải"],[2,226350616,226350616,"Trương Chấn Bằng mượn giải đấu đòi hỏi suất vào nội viện Sử Lai Khắc"],[3,226350616,226350616,"Băng Tuyết Chi Sâm mất kiểm soát Đường Vũ Lân liều mình che chở bạn bè"],[4,226350616,226350616,"Cơn giận kiếm phong của Vũ Trường Không áp đảo cả hai vị viện trưởng"],[5,226350616,226350616,"Thiên Băng Đấu Khải xuất hiện Vũ Trường Không lâm trận đột phá Hồn Thánh"],[6,226350616,226350616,"Cổ Nguyệt đốt sinh mệnh chữa lành hai thầy trò bảo hộ trở về"],[7,226350616,226350618,"Vũ Trường Không canh giữ bên giường ba ngày chờ hai học trò tỉnh lại"],[8,226350618,226350618,"Sau biến cố dừng thi đấu để đánh giá lại gánh nặng cơ thể"],[9,226350618,226381225,"Lớp Không ba năm khổ luyện tích luỹ thực lực trong âm thầm"],[10,226360201,226460131,"Thâm Uyên Thánh Quân giả làm tà thần bày ra đại cục Huyết Hà"]]],["Lớp Không Đông Hải · Màn 10: Chiêu đao nhập quân, bại nhiều vẫn chiến",226360410,226460409,[[1,226360410,226460409,"Tư Mã Kim Trì mang Trảm Long Đao gia nhập quân đội bại nhiều vẫn chiến"],[2,226370721,226370721,"Liên bang càn quét phương bắc khiến hồn thú vùng băng giá suy tàn"],[3,226370928,226370928,"Đường Vũ Lân tìm thấy huy hiệu để lại trong vách ngăn nhà cũ"],[4,226371123,226401122,"Sau khi dừng bước ở vòng sáu mươi tư Lăng Vô Tà khổ tu chờ tái xuất"],[5,226371203,226381202,"Vân Thiên Hằng ở lại Thăng Linh Đài tàn sát hồn thú và Hồn Sư"],[6,226371228,226371228,"Mộ Thần cung cấp khoáng thạch quý cho Đường Vũ Lân thử rèn lưu lại kỹ nghệ"],[7,226380105,226380105,"Thạch Mộng San từ bỏ giáp cũ kế thừa đấu khải cường công của tiền bối"],[8,226381203,226381203,"Song phủ tung hoành mặt biển trở thành vũ khí sắc bén của Truyền Linh Tháp"],[9,226381225,226381225,"Tích luỹ công huân đổi linh dược Đường Vũ Lân thăng cấp thợ rèn bậc năm"],[10,226381225,226381225,"Viện trưởng Úc Trẫm đồng ý cho học trò đi và hẹn ngày trở về giảng dạy"]]],["Lớp Không Đông Hải · Màn 11: Xin ở lại không thành, biết phải buông tay",226381225,226381228,[[1,226381225,226381225,"Mộ Hi xin cha giữ Đường Vũ Lân không thành đành phải buông tay"],[2,226381226,226381226,"Khảo hạch theo dõi đàn sư tử và chờ đêm xuống để bày trận mai phục"],[3,226381226,226381226,"Phối hợp khống chế diệt sư tử và âm thầm thu thập linh lực"],[4,226381226,226381227,"Xoá bỏ nỗi sợ hãi cũ hợp lực tiêu diệt Ám Kim Khủng Trảo Hùng"],[5,226381227,226381227,"Đường Vũ Lân dung hợp khối xương phải kéo dài mũi nhọn Kim Long Trảo"],[6,226381227,226381227,"Rời khoang an ủi bạn bè và lớp Không chính thức vượt qua kỳ khảo hạch"],[7,226381227,226381227,"Ngân Trảo trong mật thất lắng nghe tin tức tình báo từ các phương"],[8,226381228,226381228,"Mộ Thần ân cần dặn dò mở ra đường lui cho đồ đệ trước lúc chia tay"],[9,226381228,226381228,"Đường Vũ Lân từ biệt hai vị học tỷ trước khi rời thành Đông Hải"],[10,226381228,226381228,"Mang Thiên chỉ điểm Đường Vũ Lân đến các đại thành phố tìm tung tích cha mẹ"]]],["Đấu khải tân sinh · Màn 1: Rời biển lên tàu, lần đầu tới thành Sử Lai Khắc",226381229,226390104,[[1,226381229,226381229,"Rời Đông Hải lên tàu cao tốc lần đầu đặt chân tới thành Sử Lai Khắc"],[2,226381229,226381229,"Tiếc tiền trả giá cao Đường Vũ Lân lấy thẻ số chờ tham gia đấu giá"],[3,226390101,226390101,"Đấu giá vượt mức dự toán mua Thanh Gân Đằng định đoạt nguy hiểm phiêu lưu"],[4,226390101,226390104,"Đường Vũ Lân ngâm dược liệu phá giải phong ấn thứ hai"],[5,226390103,226390104,"Nhóm bạn thà bỏ thi thủ hộ giúp Đường Vũ Lân hoãn giờ"],[6,226390103,226390103,"Vũ Trường Không dẫn đệ tử về viện quỳ gối tạ tội Trọc Thế"],[7,226390104,226390104,"Đường Vũ Lân tỉnh lại vội vã đi cửa ngách vào thi"],[8,226390104,226390104,"Đường Vũ Lân bộc phát khí huyết kim long chống đỡ uy áp"],[9,226390104,226390104,"Bốn người vào sân khảo hạch chạm trán Đại Địa Ma Tê"],[10,226390104,226390104,"Đường Vũ Lân dùng Hoàng Kim Long Thể đập vỡ giáp ma tê"]]],["Đấu khải tân sinh · Màn 2: Kim trảo đỡ lưỡi, cõng bạn qua cửa",226390104,226390104,[[1,226390104,226390104,"Đường Vũ Lân dùng kim trảo đỡ đao cõng bạn vượt ải"],[2,226390104,226390104,"Tạ Giải biểu diễn song chuỷ thủ Hứa Tiểu Ngôn lộ võ hồn dị biến"],[3,226390104,226390104,"Đường Vũ Lân tung ba quyền thử sức khiến Thái lão kinh hãi"],[4,226390104,226390104,"Cổ Nguyệt hiện đoá hoa sáu nguyên tố từ chối độc nhập nội viện"],[5,226390104,226390104,"Bị Thái lão liên tiếp xử không điểm bốn người nén giận thi tiếp"],[6,226390104,226390104,"Đường Vũ Lân một mình ăn hết bánh bao giúp cả đội đạt điểm tối đa"],[7,226390104,226390104,"Cả đội chủ động buông điểm yếu bảo toàn thể lực ở phòng khảo hạch"],[8,226390104,226390104,"Đường Vũ Lân tiêu hao đòn tuyết ẩn trảo cận chiến đánh bại đối thủ"],[9,226390104,226390104,"Tạ Giải liên tục tung phân thân tiêu hao Nguyên Ân Dạ Huy nhưng bại trận"],[10,226390104,226390104,"Cổ Nguyệt dùng băng phong tập kích vượt qua sư ngao áp chế đối thủ"]]],["Đấu khải tân sinh · Màn 3: Tinh toả lạc chuỳ, khéo thắng Thuỷ Tinh",226390104,226390104,[[1,226390104,226390104,"Hứa Tiểu Ngôn dùng tinh toả lạc chuỳ khéo léo thắng đối thủ cầu thuỷ tinh"],[2,226390104,226390104,"Thái Nguyệt Nhi cùng Trọc Thế âm thầm bàn bạc nâng độ khó ải chín"],[3,226390104,226390104,"Bốn người dưỡng sức thăm dò thung lũng phát hiện hai đại hung thú"],[4,226390104,226390104,"Bốn người vào hang phối hợp chế ngự Tam Nhãn Kim Nghê ấu niên"],[5,226390104,226390104,"Cả nhóm tha chết cho thuỵ thú chịu chết không hối tiếc"],[6,226390104,226390104,"Ải thứ chín hoá ra là đề khảo nghiệm tâm tính của Sử Lai Khắc"],[7,226390104,226390104,"Đạt năm mươi chín điểm Đường Vũ Lân tranh thủ cơ hội ở lại"],[8,226390104,226390104,"Hồn lực cạn kiệt Đường Vũ Lân dùng khí huyết xung kích linh rèn"],[9,226390104,226390104,"Đường Vũ Lân dùng huyết dịch cùng song chuỳ hoàn thành linh rèn"],[10,226390104,226390104,"Trọc Thế nhận đồ tôn cùng Vũ Trường Không trở về Hải Thần Đảo"]]],["Đấu khải tân sinh · Màn 4: Chịu nhận lỗi với Thái lão",226390104,226390106,[[1,226390104,226390104,"Cổ Nguyệt chịu nhượng bộ mở lời nhận lỗi với Thái lão"],[2,226390105,226390105,"Trọc Thế thưởng mười sáu màn thầu đen bồi bổ khí huyết cho Đường Vũ Lân"],[3,226390105,226390105,"Bốn người đăng ký thân phận công độc sinh nhận ký túc xá đổ nát"],[4,226390105,226390105,"Cổ Nguyệt dùng phong thuỷ dọn quảng trường cả nhóm phân công sửa phòng"],[5,226390105,226390105,"Bữa ăn miễn phí cuối cùng của Đường Vũ Lân làm kinh ngạc toàn viện"],[6,226390105,226390105,"Nhạc Chính Vũ ép hỏi liên lạc của Nguyên Ân Dạ Huy bị chấp pháp can thiệp"],[7,226390105,226390105,"Nhạc Chính Vũ hoàn thành thức tỉnh võ hồn thiên sứ trở lại học viện"],[8,226390105,226390105,"Thiên Phượng Đấu La ra mặt can thiệp tranh đoạt đệ tử Cổ Nguyệt"],[9,226390106,226390106,"Thái lão tự mình dẫn dắt quản lý ban tân sinh Sử Lai Khắc"],[10,226390106,226390106,"Thẩm Dập giảng rõ quy chế và định hướng con đường đấu khải"]]],["Đấu khải tân sinh · Màn 5: Bán rèn đổi cơm, kết giao Nguyên Ân",226390106,226390107,[[1,226390106,226390106,"Đường Vũ Lân bán rèn đổi cơm kết giao cùng Nguyên Ân Dạ Huy"],[2,226390106,226390106,"Phong Vô Vũ thử tài rèn ép buộc Đường Vũ Lân gia nhập hiệp hội"],[3,226390106,226390106,"Đường Vũ Lân mở phòng rèn riêng giao đơn hàng đầu tiên cho Nguyên Ân"],[4,226390106,226390106,"Nguyên Ân Dạ Huy hoá Thái Thản Cự Viên đụng lui Nhạc Chính Vũ"],[5,226390106,226390106,"Đường Vũ Lân gọi điện báo cho Mộ Thần tin vui đã thành linh rèn"],[6,226390106,226390106,"Mộ Thần quyết định từ chức bay đến Sử Lai Khắc bảo vệ đệ tử"],[7,226390106,226390106,"Các tân công độc sinh ngồi chung bàn xác định hướng đi tương lai"],[8,226390107,226390107,"Đường Vũ Lân nhậm chức uỷ viên rèn các tiểu đội chia phe tranh chức"],[9,226390107,226390107,"Dương Niệm Hạ giả ngây dụ địch phối hợp Đường Vũ Lân hạ gục đối thủ"],[10,226390107,226390107,"Thẩm Dập cùng Vũ Trường Không quan sát phẩm chất lãnh tụ qua màn hình"]]],["Đấu khải tân sinh · Màn 6: Ám liêm truy trảm, lộ địch bốn hoàn",226390107,226390107,[[1,226390107,226390107,"Từ Du Trình cầm Ám Ma Liêm Đao bốn hoàn đuổi trảm đối thủ"],[2,226390107,226390107,"Đường Vũ Lân xem bảng xếp hạng nhường quyền chỉ huy cho Dương Niệm Hạ"],[3,226390107,226390107,"Các đội liên thủ phá tan chiến trận không gian của Lạc Quế Tinh"],[4,226390107,226390107,"Vũ Ti Đoá đẩy lui Dương Niệm Hạ cả nhóm đứng ngoài hộ pháp"],[5,226390107,226390107,"Đường Vũ Lân cận chiến ngàn cân chấn nát ma liêm của Từ Du Trình"],[6,226390107,226390107,"Cổ Nguyệt tung nguyên tố phong bạo vây khốn đánh bại U Minh Bạch Hổ"],[7,226390107,226390107,"Bốn người Đường Vũ Lân chia nhau đảm nhận bảy chức vụ ban uỷ"],[8,226390107,226390107,"Nhạc Chính Vũ chuyển vào phòng công độc sinh Nguyên Ân Dạ Huy dọn đi"],[9,226390107,226390107,"Mộ Thần dùng kế lấy lùi làm tiến chuyển công tác đến thành Sử Lai Khắc"],[10,226390107,226390107,"Đường Vũ Lân đổi hai khối tinh vẫn thiết lấy linh thảo của Nhạc Chính Vũ"]]],["Đấu khải tân sinh · Màn 7: Bốn nghề hợp khoá, chia nhóm cân bằng",226390108,226390112,[[1,226390108,226390108,"Bốn nghề hợp khoá chia nhóm cân bằng chế tạo cơ giáp"],[2,226390108,226390108,"Đường Vũ Lân từ chối linh kiện rèn sẵn kiên quyết tự rèn từng bước"],[3,226390108,226390108,"Tạ Giải đêm khuya hiểu lầm nhìn lén bị Nguyên Ân Dạ Huy đuổi giết"],[4,226390108,226390108,"Giáo vụ xử phạt vụ ẩu đả Đường Vũ Lân gánh tội thay đồng đội"],[5,226390109,226390109,"Bốn uỷ viên ban cán sự cùng nhau lập mục tiêu chế tạo đấu khải"],[6,226390109,226390109,"Mộ Thần dọn đến Sử Lai Khắc cho phép Đường Vũ Lân bái thêm thầy rèn"],[7,226390109,226390109,"Tạ Giải sửa cửa sổ xin lỗi nhưng Nguyên Ân Dạ Huy vẫn cự tuyệt"],[8,226390109,226390109,"Phong Vô Vũ bao ăn đổi lấy việc rèn Đường Vũ Lân chính thức bái sư"],[9,226390109,226390112,"Phong Vô Vũ dùng bổn nguyên ôn dưỡng giúp Kim Quang thăng cấp hồn linh"],[10,226390110,226390110,"Đường Vũ Lân xin nghỉ tu luyện Mộ Hi chuyển vào lớp của Nguyên Ân"]]],["Đấu khải tân sinh · Màn 8: Mượn thuốc phá phong ấn thứ ba",226390112,226390117,[[1,226390112,226390112,"Đường Vũ Lân mượn dược lực phong phú phá giải phong ấn thứ ba"],[2,226390112,226390112,"Đường Vũ Lân ăn lượng lớn thức ăn hồi phục khiến Phong Vô Vũ kinh ngạc"],[3,226390112,226390112,"Thầy trò giãi bày bên hồ Hải Thần Đường Vũ Lân được Trọc Thế phụ đạo"],[4,226390112,226390112,"Trọc Thế cùng Phong Vô Vũ tranh chấp quyền dạy đồ đệ qua hồn đạo khí"],[5,226390113,226390113,"Trọc Thế truyền thụ Kinh Thiên Chưởng Phong Vô Vũ đưa thẻ cơm giải vây"],[6,226390113,226390113,"Ban cán sự hợp lực đấu Vũ Trường Không để lộ vết nứt phối hợp"],[7,226390113,226390113,"Ban cán sự hoà giải bắt tay rèn đủ bốn khối kim loại đấu khải"],[8,226390113,226390113,"Tạ Giải bị hắt chậu nước lạnh Nguyên Ân Dạ Huy từ chối nhận hỗ trợ"],[9,226390113,226390117,"Đường Vũ Lân vượt cấp học dung rèn khổ luyện dung hợp hợp kim"],[10,226390117,226390117,"Đường Vũ Lân rèn thành Ngọc Ngân linh rèn được Mộ Thần tặng bí tịch"]]],["Đấu khải tân sinh · Màn 9: Bồi sắt khoe huy chương, dẫn tới giám ngân",226390117,226390125,[[1,226390117,226390117,"Đường Vũ Lân bồi thường sắt khoe huy chương dẫn Nhạc Chính Vũ giám định bạc"],[2,226390117,226390117,"Tạ Giải hiểu lầm quan hệ nói năng ấp úng chọc giận Cổ Nguyệt"],[3,226390118,226390118,"Nhóm Đường Vũ Lân đổi mua sang vượt Tháp Hồn Linh tụ tập đủ bảy người"],[4,226390118,226390118,"Nhờ giá trị của Ngọc Ngân Đường Vũ Lân mời được Nhạc Chính Vũ nhập đội"],[5,226390120,226390120,"Đường Vũ Lân tiêu điểm số thử tu luyện tại không gian Sâm La Vạn Tượng"],[6,226390123,226390123,"Đường Vũ Lân tặng Ngọc Ngân mời Nguyên Ân Dạ Huy gia nhập đội vượt tháp"],[7,226390123,226390123,"Từ Lạp Trí tái ngộ nhóm Đường Vũ Lân cùng nhau ăn no mì dược thiện"],[8,226390123,226390124,"Đường Vũ Lân nghịch huyết xung quan suýt bạo thể may nhờ Cổ Nguyệt cứu mạng"],[9,226390124,226390125,"Bảy người cùng nhau tiến vào Tháp Hồn Linh chuẩn bị vượt ải"],[10,226390125,226390125,"Cả đội phân công luân phiên tác chiến liên tiếp vượt qua tám ải"]]],["Đấu khải tân sinh · Màn 10: Phá tuyết đuổi gấu, lưu địch nghỉ ngơi",226390125,226390125,[[1,226390125,226390125,"Nhóm Đường Vũ Lân phá tuyết đuổi gấu giữ lại một con để nghỉ ngơi"],[2,226390125,226390125,"Băng hùng sợ chết cam tâm hoá thành hồn linh dung nhập Hứa Tiểu Ngôn"],[3,226390125,226390125,"Đường Vũ Lân phóng long uy ép rơi tích dịch hấp thụ tinh hoa phản phệ"],[4,226390125,226390125,"Kim Quang hấp thụ lôi điện hoá giải nguy hiểm từ lôi thú"],[5,226390125,226390125,"Nhạc Chính Vũ cùng Đường Vũ Lân kéo cả đội treo lên trần tránh cuồng bạo"],[6,226390125,226390125,"Kim Cương Phí Phí giả vờ kiệt sức Nhạc Chính Vũ xuất kiếm cứu người"],[7,226390125,226390125,"Cả nhóm đắc được hai hồn linh hoàn thành xuất tháp ghi nợ chi phí"],[8,226390125,226390125,"Đường Vũ Lân nhận tiền đặt cọc ngộ ra cách thức thăng bậc vật liệu"],[9,226390125,226390125,"Bốn uỷ viên bất đồng về hợp kim đấu khải khiến liên minh tan rã"],[10,226390125,226390125,"Cổ Nguyệt đi xe sang đặt tài liệu từ chối để sư phụ rèn giáp hộ"]]],["Đấu khải tân sinh · Màn 11: Tam dung cùng luyện, bận tới trăng tròn",226390126,226390210,[[1,226390126,226390206,"Đường Vũ Lân luyện tam dung hợp kim bận rộn suốt cả tháng trời"],[2,226390206,226390206,"Bị cô lập nhóm sáu người Đường Vũ Lân một lần nữa lập đội"],[3,226390206,226390206,"Đường Vũ Lân lấy Ngọc Ngân làm nền tảng thuyết phục Diệp Tinh Lan gia nhập"],[4,226390206,226390206,"Vũ Trường Không và Thẩm Dập bàn bạc tăng thêm áp lực cho học trò"],[5,226390207,226390207,"Dù bị cấm Diệp Tinh Lan xuất chiến nhóm Đường Vũ Lân vẫn không nản lòng"],[6,226390207,226390207,"Tạ Giải liên tục chiến bại trước Nguyên Ân Dạ Huy quyết không từ bỏ"],[7,226390207,226390207,"Đường Vũ Lân từ chối phôi có sẵn thắng cược đòi lấy Tinh Ngân thô"],[8,226390209,226390209,"Nhờ bánh bao của Từ Lạp Trí Diệp Tinh Lan khắc tinh tuyến hoàn thành giáp"],[9,226390210,226390210,"Hai đội mạnh nhất đều được miễn đấu cùng hẹn nhau ở trận chung kết"]]],["Đấu khải tân sinh · Màn 12: Tạ Giải lấy thương đổi liêm, đẩy lui địch",226390210,226390214,[[1,226390210,226390210,"Tạ Giải liều mình bị thương phá chiêu Ám Ma Liêm Đao của Từ Du Trình"],[2,226390210,226390210,"Phe địch lộ U Minh Bạch Hổ Đường Vũ Lân xuất hiện giáp tay Tinh Ngân"],[3,226390210,226390210,"Đường Vũ Lân tung Kim Long Kinh Thiên đối kháng trực diện U Minh Bạch Hổ"],[4,226390210,226390210,"Cổ Nguyệt cùng Hứa Tiểu Ngôn phối hợp bánh bao đóng băng khoá chặt chiến thắng"],[5,226390210,226390210,"Nhóm sáu người cùng nhau ăn mừng kiên quyết từ chối chiêu nạp đối thủ cũ"],[6,226390210,226390210,"Năm thiên tài thất bại buông bỏ kiêu ngạo chuyển sang dốc sức đuổi theo"],[7,226390210,226390210,"Nhạc Chính Vũ cùng Nguyên Ân Dạ Huy tìm tới đặt làm đấu khải"],[8,226390211,226390211,"Lạc Quế Tinh đứng trước cửa lớp cúi đầu chào công nhận vị trí lớp trưởng"],[9,226390214,226390214,"Trọc Thế cùng Phong Vô Vũ tới hiện trường Thái lão tự mình xem thi đấu"]]],["Đấu khải tân sinh · Màn 13: Từ trong đúc titan, sáng tạo sinh mệnh giành thắng",226390214,226390625,[[1,226390214,226390214,"Đường Vũ Lân rèn titan từ bên trong tạo sinh mệnh đánh bại Hà Tiêu Bành"],[2,226390214,226390214,"Hoàn thành ba hạng mục phụ trợ chốt danh sách đội hình sáu người"],[3,226390214,226390214,"Đường Vũ Lân va chạm Nguyên Ân Dạ Huy đôi bên đều lộ át chủ bài"],[4,226390214,226390214,"Hai bên liên tục đổi vị trí quần chiến thế trận thắng thua đảo chiều"],[5,226390214,226390214,"Cổ Nguyệt thi triển Thất Thải Chân Không lật ngược thế cờ trong tuyệt cảnh"],[6,226390214,226390217,"Bóng rồng kinh mộng ba ngày mới tỉnh lại"],[7,226390217,226390226,"Tái tạo hồn huyết tạm dừng mạo hiểm"],[8,226390226,226390625,"Đúc kim loại và thực chiến bận rộn tới cuối kỳ"],[9,226390625,226390625,"Khảo hạch đơn độc mười lăm ngày qua mười thành"]]],["Lịch luyện Thập Thành · Màn 1: Vét sạch tài nguyên, mỗi người ra cửa",226390626,226390626,[[1,226390626,226390626,"Bị thu hết tài nguyên mỗi người tự lên đường"],[2,226390626,226390626,"Chắn kiếm chặn đàn anh mượn tạm lộ phí"],[3,226390626,226390626,"Đường rèn bị chặn thả Kim Ngữ trốn vé"],[4,226390626,226390626,"Lộ ba hồn hoàn lấy lòng tin được giúp lộ phí"],[5,226390626,226390626,"Trưởng tàu xông vào nguy hiểm bảo vệ hành khách"],[6,226390626,226390626,"Mặc Lam đổi làm con tin đoạn hậu đoàn tàu"],[7,226390626,226390626,"Tách toa cướp vũ khí chế ngự tên cầm đầu"],[8,226390626,226390626,"Lý Phong đỡ đạn hy sinh vì nhiệm vụ"],[9,226390626,226390626,"Tránh nhận thưởng tìm việc gặp cảnh thiếu huy hiệu"],[10,226390626,226390626,"Vũ Trường Không bảo vệ Mặc gia đẩy lui tà hồn sư"],[11,226390626,226390626,"Nghe tiếng chuỳ đúc Tinh Ngân làm kinh động mọi người"]]],["Lịch luyện Thập Thành · Màn 2: Nhận ra sư bá, xin quy ra tiền",226390626,226390627,[[1,226390626,226390626,"Nhận ra sư bá xin quy giải thưởng thành tiền mặt"],[2,226390626,226390626,"Nguyên Bảo Nhi can thiệp vụ tranh giành đồ đệ"],[3,226390626,226390626,"Dùng món bổ khí huyết từ chối rời học viện"],[4,226390626,226390626,"Chế ngự ưng ở Phá Không Vực xem xét đường đi"],[5,226390626,226390626,"Được tặng tiền hội ngộ cùng thi chung"],[6,226390626,226390626,"Xin giúp bất thành chặn đường Hồn Vương"],[7,226390626,226390626,"Tập kích cơ giáp mạo danh trốn khỏi Thiên Đấu"],[8,226390626,226390626,"Tháp chủ ém thông tin chấn chỉnh Chấp Pháp Giả"],[9,226390626,226390626,"Mua xe cùng đi tâm sự về chí hướng"],[10,226390627,226390627,"Chọn nhầm đối thủ toàn đấu khải khó phá phòng"],[11,226390627,226390627,"Đổ tội gây chiến thừa cơ tháo chạy"]]],["Lịch luyện Thập Thành · Màn 3: Gánh trách nhiệm thầy, mời cơm rõ lòng",226390627,226390701,[[1,226390627,226390627,"Gánh trách nhiệm làm thầy mời cơm tỏ rõ lòng"],[2,226390627,226390629,"Liên tiếp thi mạo danh quyết định đến khiêu chiến"],[3,226390629,226390629,"Vung vuốt cản cơ giáp mượn thổ độn tẩu thoát"],[4,226390629,226390629,"Lại kiếm trăm vạn giăng biểu ngữ khiêu chiến"],[5,226390629,226390629,"Đàn anh nghênh chiến mở đài ngắm sao"],[6,226390629,226390629,"Ném trận chặn không trung dùng ánh sao khoá cứng"],[7,226390629,226390629,"Tinh trượng tẩy băng giúp kiếm thăng giai"],[8,226390629,226390701,"Khảo hạch cùng cựu học viên lập nên cá cược"],[9,226390701,226390701,"Bỏ xe giữa khói lửa né tránh kiểm tra giấy tờ"],[10,226390701,226390701,"Dùng loa khiêu chiến gây bão phát sóng trực tiếp"],[11,226390701,226390701,"Từ xa lệnh chú trọng bình an hơn thắng thua"]]],["Lịch luyện Thập Thành · Màn 4: Giấy nhét dỡ thế, lập chiến trận",226390701,226390706,[[1,226390701,226390701,"Bịt tai giải toả thế trận dàn hình tác chiến"],[2,226390701,226390701,"Khí huyết rồng áp chế Quang Minh Thánh Long rơi xuống đất"],[3,226390701,226390701,"Diệp Tinh Lan trảm hổ Đường Vũ Lân phá trận"],[4,226390701,226390701,"Kim Long thức tỉnh đánh vỡ Băng Tuyết Nữ Thần"],[5,226390701,226390701,"Học viện thất bại điều tra rồng tìm kiếm chênh lệch"],[6,226390701,226390701,"Trong cơn mê nghe nói về giới hạn phong ấn"],[7,226390701,226390701,"Về viện nhận điểm số giành suất tham gia tuyển chọn"],[8,226390702,226390706,"Năm ngày dưỡng thương rồi đến Đường Môn"],[9,226390706,226390706,"Đường Môn ban tuyệt học đặt trước hồn linh"],[10,226390706,226390706,"Đấu La Điện bàn dốc tài nguyên bồi dưỡng nhân tài mới"],[11,226390706,226390706,"Hỏi về rồng giữ kín bí mật giấu trong lòng"]]],["Lịch luyện Thập Thành · Màn 5: Hồi phục kiên trì, trở lại đoàn tàu",226390706,226390719,[[1,226390706,226390706,"Mặc Lam hồi phục kiên quyết quay lại đoàn tàu"],[2,226390707,226390707,"Cả lớp ở lại học viện chia tay nhau kỳ nghỉ"],[3,226390707,226390707,"Tái ngộ tặng thẻ nhận làm chị em"],[4,226390707,226390707,"Tà hồn sư tra tấn ép cung chặt toa bảo vệ"],[5,226390707,226390707,"Kim văn nhập thể phóng thương diệt tà ma"],[6,226390707,226390709,"Chấn Hoa tiếp cứu Đường Vũ Lân thức tỉnh Linh Hải"],[7,226390709,226390709,"Lấy lời khai thăm bệnh lập lời thề bảo hộ"],[8,226390709,226390709,"Nhã Lỵ tu bổ linh hồn bảo toàn mạng cho Mặc Lam"],[9,226390709,226390718,"Thần Tượng đích thân truyền dạy dung đúc mười ngày"],[10,226390718,226390718,"Cơ giáp đen đưa về chuẩn bị bốn vị linh dược"],[11,226390718,226390719,"Bốn linh dược phá phong ấn sinh ra hai kim hoàn"]]],["Lịch luyện Thập Thành · Màn 6: Xung đột riêng tư làm tổn thương Nguyên Ân và Tạ",226390719,226390804,[[1,226390719,226390719,"Va chạm riêng tư làm tổn thương Nguyên Ân và Tạ Giải"],[2,226390719,226390719,"Tạ Giải giặt đồ tỏ tình bị ném ra ngoài"],[3,226390719,226390719,"Thua cược chiếc chổi ngộ ra chân lý mẫn công"],[4,226390719,226390719,"Lên đảo nghiệm quyền nghi hoặc về kỹ năng kính ảnh"],[5,226390719,226390719,"Song long tranh ghế làm kinh động xích đu"],[6,226390719,226390719,"Nhìn mắt bạc nhận lại người em gái thất lạc"],[7,226390720,226390803,"Gia nhập Mẫn Đường khổ luyện mũi nhọn"],[8,226390720,226390720,"Đi ăn gặp côn đồ ngân thương đứng ra ngăn"],[9,226390724,226390724,"Thử ngân thương kích phát Kim Long Bá Thể"],[10,226390724,226390804,"Khổ tu Hám Địa từ biệt em gái rời đảo"]]],["Vượt cấp chuẩn bị giáp · Màn 1: Nghe tin Lam tỉnh lại, đền ơn hộ vệ",226390804,226390821,[[1,226390804,226390804,"Nghe tin Mặc Lam tỉnh lại chuẩn bị trả ơn bảo vệ"],[2,226390804,226390804,"Cổ Nguyệt mang cơm trở về dưới ánh trăng"],[3,226390805,226390805,"Khai giảng lại bàn về trận chiến vượt cấp"],[4,226390805,226390805,"Bá thể phá vây hợp lực giành chiến thắng"],[5,226390805,226390806,"Tu luyện ban đêm tại phòng chuyên dụng thấy hiệu quả"],[6,226390806,226390806,"Bán hợp kim tích luỹ kinh phí tu luyện"],[7,226390806,226390806,"Đặt cơ giáp vàng dùng bạc đổi lấy sắt"],[8,226390806,226390820,"Ngày đúc đêm tu giao vật liệu chế tạo giáp"],[9,226390820,226390821,"Em gái tới lớp khiến Cổ Nguyệt ghen tuông"],[10,226390821,226390821,"Lái cơ giáp trắng bước ra Quỷ Ảnh Mê Tung"]]],["Vượt cấp chuẩn bị giáp · Màn 2: Nguyện bảo hộ, bước vào đấu hồn",226390821,226441229,[[1,226390821,226390821,"Mang nguyện ước bảo hộ bước vào đấu hồn"],[2,226390821,226390821,"Mười hai canh giờ tu luyện thấu hiểu đồng hoá"],[3,226390821,226400220,"Nửa năm khổ tu đón chờ trận đấu vượt cấp"],[4,226391128,226391128,"Long Dược kháng năm hồn hoàn Hồ Vương chịu thua"],[5,226391230,226441229,"Từ thực tập bay trở thành cơ trưởng át chủ bài"],[6,226400220,226400220,"Tranh suất thi đấu chạm vào nỗi đau của Tạ Giải"],[7,226400221,226400221,"Quét sân xoá oán hận ấn định trận tuyển chọn"],[8,226400223,226400223,"Quang ảnh phối hợp khoá sao giành suất thi đấu"],[9,226400223,226400223,"Bá thể bảo vệ Cổ Nguyệt nộ diễm giành thắng lợi"],[10,226400223,226400223,"Chốt danh sách liên đội Kim Ngữ lớn thêm"]]],["Vượt cấp chuẩn bị giáp · Màn 3: Thánh tượng thử nhau, khích Trường Cung",226400223,226400224,[[1,226400223,226400223,"Thánh tượng thử tài khích lệ Trường Cung Diễn"],[2,226400224,226400224,"Cơ giáp vàng lần đầu chở Cổ Nguyệt xuất hành"],[3,226400224,226400224,"Bay đến Thiên Đấu xem cơ giáp cấp đỏ"],[4,226400224,226400224,"Tiểu Hồng biến hình thể hiện tài nghệ xuất quỷ nhập thần"],[5,226400224,226400224,"Nghe khuyên định tâm ưu tiên rèn đấu khải"],[6,226400224,226400224,"Nấm tiên bồi bổ cơ thể dốc sức dung hợp"],[7,226400224,226400224,"Đến tận cửa khiêu chiến Thần Tượng nhận lời"],[8,226400224,226400224,"Lôi chuỳ rèn xong trước Đường Vũ Lân nối bước"],[9,226400224,226400224,"Sáng tạo sinh mệnh phản phệ Thần Tượng nhường ván"]]],["Vượt cấp chuẩn bị giáp · Màn 4: Huyết chuỳ trấn ác linh, thắng giải",226400224,226400225,[[1,226400224,226400224,"Huyết chuỳ trấn áp ác linh giành chiến thắng"],[2,226400224,226400224,"Dịch chuyển đỡ kiếm giải cứu Thần Tượng"],[3,226400224,226400224,"Hỏi thăm lai lịch nghi ngờ tà hồn sư"],[4,226400224,226400224,"Mục Dã mời truyền thừa Đường Vũ Lân từ chối đổi môn phái"],[5,226400224,226400224,"Bán đồ đúc nổi danh trên phố bị cướp bóc"],[6,226400224,226400224,"Huỷ máy truyền tin chịu tra tấn vẫn bảo vệ bạn bè"],[7,226400224,226400224,"Ám Kim Khủng Trảo đẩy lui huyết kiếm Cổ Nguyệt lệnh giữ địch"],[8,226400225,226400225,"Tỉnh lại về viện nhận nhẫn chứa cơ giáp"],[9,226400225,226400225,"Hải Thần Các họp tra tà phái định chuyến xuất ngoại"]]],["Vượt cấp chuẩn bị giáp · Màn 5: Được phép đủ vật liệu, ngày đêm mưu chiến",226400225,226400827,[[1,226400225,226400227,"Được cấp đủ vật liệu ngày đêm bàn kế tác chiến"],[2,226400227,226400227,"Lớp trên cảnh giác khinh địch bố trí hai mũi nhọn"],[3,226400228,226400228,"Vạn năm Đọa Thiên Đổ vỡ nát Thiên Thư"],[4,226400228,226400228,"Bạch Hổ bốc cháy chặn lửa suýt soát giành chiến thắng"],[5,226400228,226400228,"Kiếm đâm khe hở giáp đánh đổi hạ cường địch"],[6,226400228,226400228,"Bộ đôi chia nhau khắc chế ép lớp trên bỏ đấu đoàn"],[7,226400228,226400228,"Nghe tin đi xa cùng hỏi về Tinh La"],[8,226400228,226400827,"Tám người chuẩn bị giáp nửa năm cùng tu luyện"],[9,226400301,226400301,"Gặp ở cổng viện quyết theo đoàn tiếp tục thu đồ"]]],["Vượt cấp chuẩn bị giáp · Màn 6: Rời đi tiếc biệt, Nguyệt hỏi có thích không",226400827,226400828,[[1,226400827,226400827,"Trước khi đi lưu luyến Cổ Nguyệt hỏi chuyện thích"],[2,226400827,226400827,"Sắp lên đường được phá cách nhận trước huy hiệu sáu sao"],[3,226400827,226400827,"Mang thư báo danh cùng Cổ Nguyệt lên đường"],[4,226400827,226400827,"Dùng dây cỏ đu cây trong rừng né bầy dã trư"],[5,226400827,226400827,"Tiếng rồng ngâm áp chế Bá Vương Long khuất phục Đường Vũ Lân"],[6,226400827,226400827,"Bá Vương Long hoá thành khói ẩn vào thân thể Đường Vũ Lân"],[7,226400827,226400827,"Nhã Lỵ giám sát và bảo hộ Đường Vũ Lân tiếp nhận kiểm tra"],[8,226400827,226400828,"Trở về học viện dò xét trong đêm vẫn không thấy tung tích rồng"],[9,226400827,226400827,"Kiểm tra không thấy Bá Vương Long bèn phong toả đài tự điều tra"]]],["Hải trình Tinh La · Màn 1: Giao ban tiếc biệt, tới hải thành",226400828,226400904,[[1,226400828,226400830,"Bàn giao lớp học lưu luyến từ biệt rồi lên đường tới Thiên Hải Thành"],[2,226400830,226400902,"Ăn hải sản nhớ người thân và chờ đoàn tĩnh tu"],[3,226400902,226400902,"Cùng lên tàu Tinh La đúng giữa trưa nhổ neo khởi hành"],[4,226400902,226400902,"Mặc lễ phục nhớ gia đình rồi dắt Cổ Nguyệt dự tiệc"],[5,226400902,226400902,"Đọ lực siết tay bảo vệ đồng đội khéo léo đẩy lùi vây hãm"],[6,226400902,226400902,"Lâm Dục Hàm mời khiêu vũ và Cổ Nguyệt hẹn khiêu vũ khúc sau"],[7,226400902,226400902,"Vũ điệu màu bạc đoạt giải cùng cơn ghen tuông ngấm ngầm"],[8,226400902,226400903,"Dốc sức liều mạng nơi biển sâu rồi tự bơi lên mặt nước"],[9,226400903,226400904,"Ăn cá linh bổ dưỡng thân thể rồi lại chìm vào trạng thái giả chết"]]],["Hải trình Tinh La · Màn 2: Bái sư, bốn mươi tám ngày trên biển khổ",226400904,226401021,[[1,226400904,226401019,"Bái sư Mục Dã và trải qua bốn mươi tám ngày khổ luyện trên biển"],[2,226401020,226401020,"Khảo hạch cuối vung máu dụ đàn Ma Hồn Đại Bạch Sa"],[3,226401020,226401020,"Giả vờ yếu thế chui vào bụng cá rồi vung lưỡi đao trảm sát Sa Vương"],[4,226401020,226401020,"Kén Lam Ngân Thảo tuyệt vọng thức tỉnh huyết mạch Lam Ngân Hoàng"],[5,226401020,226401020,"Bá Vương Long nuốt trọn hồn hoàn giúp Đường Vũ Lân ngưng tụ tứ hoàn"],[6,226401020,226401021,"Vừa tỉnh giấc với sức mạnh mới đã chạm trán hải thú vây thuyền"],[7,226401021,226401021,"Nhị vương đòi kẻ thù và Thái Nguyệt Nhi đại chiến cự xích"],[8,226401021,226401021,"Cùng phòng thủ trên mặt băng và thi triển Bá Vương Biến trận đầu"],[9,226401021,226401021,"Cơ giáp khổng lồ cầm đại đao đỏ rực uy thế đẩy lùi thú triều"]]],["Hải trình Tinh La · Màn 3: Thăm tông chủ, nói lạnh, phái ngân cầu",226401021,226401118,[[1,226401021,226401021,"Thăm hỏi tông chủ không vui rồi phái ngân cầu đưa tin"],[2,226401021,226401115,"Bị kéo lê dưới biển để rèn luyện thân thể và hoàn thành dung rèn"],[3,226401115,226401115,"Lấy hồn cốt làm phần thưởng khiến Thái Nguyệt Nhi đồng ý dự giải thanh niên"],[4,226401115,226401115,"Quân phản kháng mưu toan tiêu diệt sứ đoàn để gắp lửa bỏ tay người"],[5,226401116,226401116,"Cảnh báo tập kích dùng dây leo cứu học viên hai viện"],[6,226401116,226401116,"Toa xe tàn phế hợp lực và Thiên Sương Kiếm chém đứt đôi cơ giáp đen"],[7,226401116,226401116,"Mượn song chuỳ của địch đâm thủng cơ giáp đen giết Phong Lâm Vãn"],[8,226401116,226401118,"Viện binh tới thu hồi cơ giáp rồi đến thành nghỉ ngơi"],[9,226401118,226401118,"Vảy bạc rục rịch đắp chăn thể hiện chút vương vấn thâm tình"]]],["Thiên tài Tinh La · Màn 1: Hỏi giết không tin, cười chơi gặp điện hạ",226401119,226401125,[[1,226401119,226401119,"Hỏi chuyện sát thủ không tin rồi vui vẻ dạo phố chạm trán công chúa"],[2,226401119,226401119,"Đổi Ngọc Ngân lấy nguyên tinh phát hiện sự chênh lệch giá cả"],[3,226401119,226401120,"Thăm Đường Môn ẩn giấu danh tính rồi thâu đêm rèn đúc kim loại"],[4,226401121,226401121,"Ngủ gật giật mình trong đại lễ suýt bị thị vệ bao vây"],[5,226401121,226401121,"Cưng chiều con gái miễn phạt và cưỡng ép định ra quy tắc chọn phò mã"],[6,226401121,226401121,"Dẫm chân khiêu vũ trả thù lại biến thành tin đồn tình cảm"],[7,226401122,226401123,"Cổ Nguyệt từ chối thi đơn và đoàn đội nhưng vẫn theo dự thi đôi"],[8,226401123,226401123,"Thử nghiệm song kim chấn nhiếp Cửu Hoàn Ngân Đao của Lăng Vô Tà"],[9,226401123,226401123,"Liên kích khoá chặt đấu khải ép Ngân Đao nhận thua"],[10,226401125,226401125,"Nối liền vai và cánh tay hoàn thiện đấu khải bên phải"],[11,226401125,226401125,"Trò chuyện đêm khuya về tương lai và hẹn ước cùng nhau già chậm lại"]]],["Thiên tài Tinh La · Màn 2: Giả chậm chạp, song kích phá huynh muội",226401126,226401127,[[1,226401126,226401126,"Giả vờ chậm chạp tung song kích đánh bại hai anh em"],[2,226401126,226401126,"Một mình phá giải băng hỏa độc điệp giành quyền thăng cấp thi đôi"],[3,226401126,226401126,"Đường Vũ Lân từ chối ở lại khiến công chúa Tinh La cầu cứu anh trai"],[4,226401126,226401126,"Mang huy hiệu trắng nhận lệnh triệu tập vào nhà hát mai phục"],[5,226401126,226401126,"Nhổ pháo liên tục quăng ném đưa đạn nổ lên trời cao"],[6,226401126,226401127,"Bảo vệ Bạch Tam và trao quyền hạn triệu tập một lần"],[7,226401127,226401127,"Từ chối cá cược tại khách sạn không mắc bẫy khích tướng"],[8,226401127,226401127,"Bắt tay ngấm ngầm tranh đấu mới biết Long Dược nặng nề"],[9,226401127,226401127,"Chứng kiến bảy người thắng nhanh khiến Cổ Nguyệt muốn ra trận"],[10,226401127,226401127,"Thái Thản giáng đòn càn quét bốn mũi nhọn đâm thủng chiến trận"],[11,226401127,226401127,"Phong ấn thứ năm khai mở bộc phát vuốt vàng xé rách bên trái"]]],["Thiên tài Tinh La · Màn 3: Rút trúng Hồ Vương, cược linh vật vạn năm",226401128,226401209,[[1,226401128,226401128,"Rút trúng Hồ Vương đặt cược linh vật vạn năm"],[2,226401128,226401128,"Thấy Long Dược bất động hứng chịu băng phong làm bừng lại ý chí"],[3,226401128,226401128,"Nhắc lại giải đấu cũ để hiểu rõ thử thách Sử Lai Khắc Thất Quái"],[4,226401128,226401128,"Ám Kim Khủng Trảo chấn địa trọng thương năm đuôi hồ ly"],[5,226401128,226401128,"Áp chế huyết mạch Cửu Vĩ phá tan hồn hoàn đánh bại Hồ Vương"],[6,226401128,226401128,"Hồ Vương gượng chống đỡ và Long Dược cảnh báo không được khinh địch"],[7,226401128,226401128,"Ống kính quay chậm phân tích vết thương khuyên khán giả nhà bình tĩnh"],[8,226401128,226401128,"Sau cơn địa chấn quay về phòng mài giũa con bài chưa lật"],[9,226401128,226401128,"Năm chiếc đuôi suýt đứt khiến Hổ Vương Đái Nguyệt Viêm nổi giận"],[10,226401128,226401209,"Toàn thắng mười ngày liên tiếp giành vé vào vòng tuần hoàn ba hạng mục"],[11,226401208,226401208,"Điều tra truyền thừa Sơn Long dặn dò chớ đả thảo kinh xà"]]],["Thiên tài Tinh La · Màn 4: Xích đu nhớ anh, vẫn cầu mạnh tự giữ",226401208,226401212,[[1,226401208,226401208,"Ngồi trên xích đu nhớ anh trai vẫn quyết tâm tự mình mạnh lên"],[2,226401210,226401210,"Đổi chỗ sói chặn đấu khải bẻ gãy viện trợ đánh bại cặp Kim Bài"],[3,226401210,226401210,"Đôi cánh đẩy vào khoá trận tán kiếm phá tan song lôi"],[4,226401210,226401210,"Phụ hoàng luận bàn về đối thủ nhắc nhở chớ làm tổn hại sứ thần"],[5,226401210,226401210,"Xin sư phụ chỉ điểm và sẵn sàng chờ đợi vòng chung kết"],[6,226401212,226401212,"Bốc thăm trúng Long Vương vẫn không hề khiếp sợ chiến đấu"],[7,226401212,226401212,"Sơn xuyên hà lưu đè ép bẻ gãy đôi cánh thiên sứ"],[8,226401212,226401212,"Bí mật về Sơn Long thay đổi dự tính về áp chế huyết mạch"],[9,226401212,226401212,"Bảo vệ thương binh về đội nhất quyết không chịu cúi đầu"],[10,226401212,226401212,"Bỏ thi đấu đơn và đôi dồn sức chế tạo đấu khải cho đội trưởng"]]],["Thiên tài Tinh La · Màn 5: Giảng bản nguyên kim ngân, chỉ áp Sơn Long",226401212,226401225,[[1,226401212,226401212,"Kể về bản nguyên Kim Ngân Long chỉ rõ cách khắc chế Sơn Long"],[2,226401212,226401212,"Gặng hỏi chuyện thân cận vì huyết mạch nhưng lại khép chặt cửa lòng"],[3,226401213,226401213,"Thái lão ngăn cản thăm hỏi chỉ kiên trì giữ vững lằn ranh sinh tử"],[4,226401213,226401222,"Giữ sức vượt vòng tuần hoàn đưa ba người tiến vào vòng chung kết"],[5,226401216,226401216,"Bị cấm túc ném vỡ bình hoa vẫn nung nấu ý định trút giận"],[6,226401224,226401224,"Đêm trước trận chung kết cùng nghiên cứu đối thủ cho Nguyên Ân Dạ Huy"],[7,226401224,226401224,"Bán cơ giáp đen lấy mười một vạn điểm đổi ba món linh vật"],[8,226401224,226401224,"Lão Đường cảnh báo phong ấn thứ chín ngăn cản việc nóng vội phá vỡ"],[9,226401225,226401225,"Chấn địa liên tiếp Kình Thiên Quyền đánh bại Tư Mã Tiên"],[10,226401225,226401225,"Khí trường phá tan bóng ảo ma kiếm chém nứt toàn bộ đấu khải"]]],["Thiên tài Tinh La · Màn 6: Bỏ tích lực, chớp lưng phá ván cuối Ảnh Vương",226401225,226401229,[[1,226401225,226401225,"Bỏ tích lực áp sát sau lưng đập tan ván cược cuối của Ảnh Vương"],[2,226401226,226401227,"Cả ba người cùng thăng cấp sẵn sàng bước vào vòng mười sáu"],[3,226401227,226401227,"Chọc tức địch và hạ lệnh cho Kim Ngữ bắt sống U Minh Linh Miêu"],[4,226401228,226401228,"Nghỉ thi đấu mua kim loại rồi nhận thêm suất tiến vào Long Cốc"],[5,226401229,226401229,"Đẫm máu dùng song huyễn long vẫn bại trận trước Phong Vương"],[6,226401229,226401229,"Ngộ ra tự do rồi ngã vào lòng Nguyên Ân Dạ Huy"],[7,226401229,226401229,"Trận dây leo ép Hổ Vương đổi hồn linh khoác toàn bộ đấu khải"],[8,226401229,226401229,"Song chuỳ liên tục nện xuống khiến trọng tài phải dừng trận chiến Bạch Hổ"],[9,226401229,226401229,"Hai viện cùng tiến bước và Nguyên Ân Dạ Huy ôm Tạ Giải trở về"],[10,226401229,226401229,"Thức đêm chế khải khiến Diệp Tinh Lan kiệt sức báo tin bộ phận mới"]]],["Thiên tài Tinh La · Màn 7: Nhường trận giữ sức, liên tiếp vào chung kết song long",226401230,226410106,[[1,226401230,226401231,"Nhường trận giữ sức mở đường cho trận chung kết song long quyết đấu"],[2,226410101,226410101,"Chế tạo đấu khải kiệt sức Từ Lạp Trí canh bên giường bệnh Diệp Tinh Lan"],[3,226410101,226410102,"Giả bệnh giữ người cuối cùng đổi chỗ chăm sóc trên giường bệnh"],[4,226410101,226410102,"Trước chung kết tập trung tĩnh tâm sáng sớm cười nói lên đường thi đấu"],[5,226410102,226410102,"Ba mươi tám nhịp chuỳ rung chuyển mãnh liệt Sơn Long"],[6,226410102,226410102,"Sơn hà liên tiếp sụp đổ cuồng long giẫm đạp gây trọng thương"],[7,226410102,226410102,"Mục Dã phá vỡ lồng bảo hộ cứu đồ đệ và Ân Từ ngăn cản đuổi theo"],[8,226410102,226410102,"Tạng phủ tự xếp lại xương vụn ngâm dược dịch giữ mạng"],[9,226410102,226410103,"Cả thành tìm kiếm đệ tử và rút lui toàn bộ khỏi chung kết đôi"],[10,226410102,226410106,"Ba bồn dược dịch kéo dài mạng sống vẫn kiên nhẫn chờ tỉnh lại"]]],["Thiên tài Tinh La · Màn 8: Kìm nén một tuần, bù đủ Tinh Ngân giáp",226410102,226410112,[[1,226410102,226410108,"Kìm nén suốt một tuần để hoàn thiện toàn bộ Tinh Ngân giáp"],[2,226410103,226410103,"Bị quở trách trong thức hải vẫn một lòng coi học viện là nhà"],[3,226410103,226410103,"Ẩn giấu bản thể tận tình truyền thụ bí pháp đả thông bát mạch"],[4,226410106,226410106,"Cổ Nguyệt tiếp quản chức đội trưởng kiên quyết không dừng thi đấu đoàn đội"],[5,226410108,226410108,"Tinh Thần Kiếm mặc toàn giáp thắng tuyệt đối năm không vòng đầu"],[6,226410108,226410108,"Người chiến thắng tự kiểm điểm và nhận lệnh tu luyện tinh thần"],[7,226410109,226410110,"Thắng ba trận năm không liên tiếp vẫn luôn giữ lại chỗ trống cho đội trưởng"],[8,226410111,226410112,"Bảy người bày bố trận chung kết và bốn vị trọng tài hộ chiến"],[9,226410111,226410111,"Đả thông hai mạch liều phá phong ấn thứ sáu thu được Long Thương"],[10,226410112,226410112,"Dùng kiếm vũ xoay chuyển tình thế lần nữa đánh bại Hồ Vương mặc giáp"]]],["Thiên tài Tinh La · Màn 9: Địa Ngục Ma Ảnh hợp Thái Thản quật hổ",226410112,226410112,[[1,226410112,226410112,"Địa Ngục Ma Ảnh kết hợp Thái Thản quật ngã Hổ Vương"],[2,226410112,226410112,"Mời Long Dược ăn màn thầu thịt không ăn liền thẳng thừng nhận thua"],[3,226410112,226410112,"Đội trưởng trở về cùng tam kim hào hùng tái xuất lôi đài"],[4,226410112,226410112,"Bắt giữ công chúa diễn màn sát thủ ép Ân Từ đích thân vào sân"],[5,226410112,226410112,"Nửa canh giờ chỉnh đốn đội hình giao song chuỳ cho Thái Thản"],[6,226410112,226410112,"Cổ Nguyệt xếp trận kim thương áp chế Long Dược"],[7,226410112,226410112,"Hoàng Kim Long Hống phá chiêu cấm nguyên tố thổ"],[8,226410112,226410112,"Long Dược mặc nhị tự đấu khải ép sáu người liên kết"],[9,226410112,226410112,"Vũ Lân cùng Cổ Nguyệt dung hợp thương đâm quán vai đoạt giải"],[10,226410112,226410112,"Sân khách lặng ngắt Thất Quái ôm nhau mừng ngôi vô địch"]]],["Long Cốc táng cốt · Màn 1: Kết bạn vào Long Cốc tìm long mộ",226410113,226410405,[[1,226410113,226410115,"Đường Vũ Lân xin phép ở lại chưa kịp dặn dò Cổ Nguyệt"],[2,226410204,226410204,"Xác nhận thân phận Bạch Tam giữ bí mật về Long Cốc"],[3,226410204,226410205,"Đường xa đói lả đêm ngủ bị Đái Vân Nhi nhốt ngoài cửa"],[4,226410205,226410205,"Vào rừng kiếm ăn Lam Ngân Hoàng kết nối vạn cây"],[5,226410205,226410205,"Sáng sớm vét sạch đồ ăn cả trấn gom đủ một tháng lương"],[6,226410205,226410205,"Mở Long Cốc trên núi cao hồn lực bị phong chỉ giữ huyết mạch"],[7,226410206,226410206,"Tranh giành thức ăn trên cây hai người chia nhau mỗi ngả"],[8,226410206,226410206,"Trên xe nhớ Đường Vũ Lân Cổ Nguyệt mãi chưa bấm gọi"],[9,226410206,226410405,"Chín lần nuốt long vân chữa lành tai hoạ ngầm huyết mạch"],[10,226410405,226410405,"Đấm vỡ địa long bên lửa trại nhận ra thân phận công chúa"],[11,226410405,226410405,"Dùng kim loại hiếm ký kết khế ước nhận lời hộ tống Đái Vân Nhi"],[12,226410405,226410405,"Sáu cường giả xé rách không gian đưa Cổ Nguyệt Na vào cốc"]]],["Long Cốc táng cốt · Màn 2: Ngân Long xé cốc, giữ người táng cốt",226410406,226440610,[[1,226410406,226410408,"Nhường hết long hồn Đái Vân Nhi thân mật gọi Tam ca"],[2,226410408,226410408,"Tiếng rồng gầm đánh rơi hỏa long tháo bỏ mặt nạ"],[3,226410408,226410408,"Thấy vạn rồng phơi xương dấy lên ước nguyện táng long"],[4,226410408,226410408,"Thương chạm cốt Long Thần kiếm huyết sắc mang ảo thống ập tới"],[5,226410408,226410408,"Cổ Nguyệt Na chắn dòng năng lượng tha mạng để lại kim tinh"],[6,226410408,226410408,"Hai mươi chín người trở về duy chỉ thiếu mỗi Bạch Tam"],[7,226410409,226410411,"Tỉnh lại thấy bốn hồn hoàn không nỡ lấy đi long cốt"],[8,226410411,226440610,"Phát đại nguyện táng vạn long hồn rồng ngày ngày tương trợ"],[9,226410411,226440410,"Đội trưởng chưa về Diệp Tinh Lan đã rèn xong giáp nhất tự"],[10,226410610,226410610,"Na Nhi múa ngân long thương đoạt danh hiệu nữ thần"],[11,226410908,226410908,"Dùng cái chết cự tuyệt đính hôn Đái Vân Nhi bị xoá tên hoàng tộc"]]],["Long Cốc táng cốt · Màn 3: Táng long xong, được quần hồn đáp tặng",226411015,226470220,[[1,226411015,226411114,"Nán lại tìm một tháng đoàn sứ thần đành phải nhổ neo"],[2,226411202,226411202,"Y Tử Trần thức tỉnh mãn hồn lực cả trấn gom tiền nuôi học"],[3,226411202,226441201,"Ba năm lên hai hồn hoàn Y Tử Trần chuyển trường vào Tháp"],[4,226420214,226420214,"Nhiều năm gây dựng Tinh La Hồ Kiệt lên chức chưởng quản phân bộ"],[5,226420411,226430410,"Nuốt cốt Bá Vương Long có cánh rơi vào giấc ngủ một năm"],[6,226420908,226430907,"Bảy người vào nội viện giữ vững danh hiệu Sử Lai Khắc Thất Quái"],[7,226421230,226421230,"Phái người thám thính Ma Quỷ Đảo Thẩm Nguyệt bị khiển trách nặng nề"],[8,226430220,226460219,"Dùng khiêu chiến bày tỏ tình cảm Lăng Vũ Nguyệt và Giang Ngũ Nguyệt khổ tu"],[9,226430808,226430808,"Thiên Cổ Trượng Đình động lòng Lãnh Dao Thù cản ngăn hôn sự"],[10,226440221,226470220,"Gia tộc bí ẩn tương trợ Cổ Nguyệt Na chế tạo vạn năm hồn linh"],[11,226440610,226440610,"Chôn cất xong long mộ Sơn Long Vương tặng khối thân thể cốt"]]],["Nhân duyên Long Thương · Màn 1: Về trường kịp Hải Thần Duyên",226440611,226440910,[[1,226440611,226440910,"Rời Long Cốc lên bờ Đường Vũ Lân theo tàu hàng về trường"],[2,226440903,226440903,"Lương đường chủ giúp hợp song chuỷ Tạ Giải giấu chiêu đợi tỏ tình"],[3,226440907,226440907,"Vụ cá cược cũ bên hồ vẫn còn Cổ Nguyệt quyết định rời đi"],[4,226440907,226440907,"Nhạc Chính Vũ khích lệ Tạ Giải Từ Lạp Trí báo có khách tới"],[5,226440907,226440907,"Báo tin mừng Vũ Lân còn sống Đái Vân Nhi đùa nhận hôn ước"],[6,226440908,226440908,"Đái Vân Nhi cùng Long Dược từ xa đến nội viện chờ người quen"],[7,226440910,226440910,"Huynh muội trùng phùng Na Nhi mở cánh nhị tự đưa về đảo"],[8,226440910,226440910,"Nhị vị sư tổ thấy đồ tôn vội kéo đi kiểm tra rèn đúc"],[9,226440910,226440910,"Mặc lễ phục ra hồ Tạ Giải vẫn sợ Nguyên Ân Dạ Huy nổi giận"],[10,226440910,226440910,"Các lão Hải Thần Các tề tựu lễ hội Hải Thần Duyên bắt đầu"],[11,226440910,226440910,"Thiên sứ giả yếu thế Nhạc Chính Vũ khuyên tám cô gái gỡ nón"]]],["Nhân duyên Long Thương · Màn 2: Ảnh chia bốn hái vẫn chưa thấy Nguyên Ân",226440910,226440910,[[1,226440910,226440910,"Phân thân bóng đêm hái bốn nón Tạ Giải vẫn chưa thấy Nguyên Ân"],[2,226440910,226440910,"Long Dược vẩy nước hoá rồng bị Pháo Huỷ Diệt bắn lùi"],[3,226440910,226440910,"Màn nước xoè khổng tước che giấu tên ngầm đánh rơi tám nón"],[4,226440910,226440910,"Giữ đèn đón người trở về mười tám ngọn đèn rọi sáng Đường Vũ Lân"],[5,226440910,226440910,"Đường Âm Mộng báo tin mang thai Lam Mộc Tử mừng rỡ ngắt lời"],[6,226440910,226440910,"Từ Lạp Trí hô to lời yêu định lui Đường Vũ Lân kéo lại"],[7,226440910,226440910,"Long Dược bộc bạch nỗi đau khẩn cầu Đái Vân Nhi chấp nhận"],[8,226440910,226440910,"Lời hứa hào nhoáng bị cự tuyệt Nhạc Chính Vũ cùng Hứa Tiểu Ngôn rời sân"],[9,226440910,226440910,"Đường Vũ Lân dẹp tiếng cười Tạ Giải dốc lòng mong câu trả lời"]]],["Nhân duyên Long Thương · Màn 3: Hai bạn cầu yêu, Vũ Ti Đoá đều từ chối",226440910,226440910,[[1,226440910,226440910,"Hai người bạn cùng ngỏ lời yêu Vũ Ti Đoá đều từ chối"],[2,226440910,226440910,"Gác lại trăn trở huyết mạch Đường Vũ Lân quyết tâm đuổi theo tình yêu"],[3,226440910,226440910,"Na Nhi lướt qua Long Dược chèo lá sen đến chọn ca ca"],[4,226440910,226440910,"Diệp Tinh Lan chọn Từ Lạp Trí rơi xuống nước vẫn thành đôi"],[5,226440910,226440910,"Cơ giáp áp chế Long Dược Vân Minh ra tay ngăn trận tử chiến"],[6,226440910,226440910,"Hai cô gái liên tiếp chọn Đường Vũ Lân bị vây giữa các lá sen"],[7,226440910,226440910,"Song long phá ma nhãn Nguyên Ân Dạ Huy nhận thua Tạ Giải"],[8,226440910,226440910,"Sau tấm khăn che mặt khẽ lắc lòng Đường Vũ Lân chùng xuống"],[9,226440910,226440910,"Pháo hoa chúc phúc Tạ Giải lá sen vàng chở cặp đôi vào bờ"]]],["Nhân duyên Long Thương · Màn 4: Hai cô gái tỏ tình đều bị từ chối, Na Nhi mở lời",226440910,226441218,[[1,226440910,226440910,"Từ chối hai cô gái tỏ tình đến lượt Na Nhi cất lời"],[2,226440910,226440910,"Từ chối Na Nhi chọn số mười bảy Cổ Nguyệt rơi lệ lộ diện"],[3,226440910,226440910,"Dùng vuốt rồng hỏi chân tâm Bá Vương Long nâng đôi trẻ"],[4,226440910,226440911,"Trong rừng giãi bày tâm sự ôm nhau ngủ trọn giấc qua đêm"],[5,226440910,226441218,"Nhạc Chính Vũ xấu hổ giam mình nửa năm không chịu xin lỗi trước"],[6,226440911,226440911,"Bên bờ hồ hai nửa hợp nhất Cổ Nguyệt Na lặng lẽ rời đi"],[7,226440912,226440914,"Hai bức thư từ biệt tìm kiếm ba ngày khắp thành không tăm tích"],[8,226440914,226440914,"Tỉnh ngộ thấy vảy rồng bạc Đường Vũ Lân quyết tâm tự cường trước"],[9,226440914,226440914,"Ép vảy rồng vàng vào ngực Cổ Nguyệt chọn con đường ở Truyền Linh Tháp"]]],["Ma đảo Bắc Hải · Màn 1: Huyết vụ thu đủ, giáp nhất tự thành bộ",226440914,226471206,[[1,226440914,226440914,"Huyết vụ thu trọn giáp nhất tự đấu khải hoàn chỉnh thành bộ"],[2,226440914,226440914,"Đôi quyền đẩy lùi vạn cân chuỳ Nguyên Ân Dạ Huy trật khớp tay"],[3,226440914,226440914,"Kể chuyện chôn cất ở Long Cốc giải thích căn nguyên thể phách"],[4,226440914,226440914,"Kiểm tra tinh thần đạt Linh Uyên quyền phải vượt mười vạn cân"],[5,226440914,226440914,"Vũ Trường Không tạm chia tay dạy dỗ giục đệ tử nâng cấp đấu khải"],[6,226440914,226440914,"Thiên Không Long Ngâm định phẩm giáp đen đặt tên khải là Long"],[7,226440914,226440914,"Trước khi bế quan gặp Mộ Thần được truyền thụ Hồn Đoán Lục"],[8,226440915,226441214,"Đội trưởng trở lại vị trí khổ tu chuẩn bị đủ tài liệu nhị tự"],[9,226441207,226471206,"Ba năm nghiên cứu tuần hoàn Lăng Tử Thần chế tạo thần cơ"]]],["Ma đảo Bắc Hải · Màn 2: Hoàng thảo thông đảo, Kim lão ban tạo hoá",226441214,226441219,[[1,226441214,226441214,"Lam Ngân Hoàng kết nối cả đảo Kim lão ban tặng tạo hoá"],[2,226441214,226441214,"Hoàng Kim Thụ chiếu bóng ngưng tụ hồn hoàn thứ năm lục kim"],[3,226441214,226441214,"Mượn lực mở Lĩnh vực Tự Nhiên mười ba giây sau ngất lịm"],[4,226441214,226441219,"Phạt đi rèn luyện quân sự giới hạn mười lăm ngày tới Hoàng Kim Lộ"],[5,226441219,226441219,"Rèn đúc kiếm lộ phí Đường Vũ Lân tái ngộ Mộ Hi"],[6,226441219,226441219,"Dùng chuỳ Cực trí rèn Trầm Ngân dừng ở bán bộ hồn đoán"],[7,226441219,226441219,"Bán Trầm Ngân Long Lân năm triệu đồng vẫy tay từ biệt sư tỷ"],[8,226441219,226441219,"Xin lỗi muộn lại cãi vã tàu hỏa trong đêm bị hất văng"],[9,226441219,226441219,"Thoát khỏi toa tàu truy lùng hung thủ chặn đứng thảm sát"],[10,226441219,226441219,"Dơi đen sương mù quần thảo buộc tà hồn sư dùng nhị tự đấu khải"]]],["Ma đảo Bắc Hải · Màn 3: Trọng áp trói dơi, Bá Vương viêm đốt sạch",226441219,226470212,[[1,226441219,226441219,"Trọng áp trói dơi hút máu Bá Vương Long phun lửa thiêu rụi"],[2,226441219,226441219,"Hứa Tiểu Ngôn khoá tinh thần một giây cả đội hiệp lực diệt tà hồn sư"],[3,226441219,226441219,"Lam ngân đằng nâng toa xe bánh bao thịt hồi phục người bị thương"],[4,226441219,226441219,"Tà hồn sư chí âm đánh lén Tôn Phòng bức ép cả đội Thất Quái"],[5,226441219,226441219,"Chia sẻ cuồng bạo đánh thương quy thú Hứa Tiểu Ngôn ngược lại bị vây"],[6,226441219,226441219,"Hi sinh thiêu đốt dực quang che chở Tiểu Ngôn viện binh giải toả lĩnh vực"],[7,226441219,226441219,"Học trưởng giảng về Thánh Linh Giáo khuyên giấu kín danh Thất Quái"],[8,226441219,226441220,"Bên giường bệnh cùng nhau sám hối hai trái tim hoà làm một"],[9,226441219,226441219,"Đái Vân Nhi buồn bã trở về Long Dược nhận mệnh hộ tống"],[10,226441219,226470212,"Cùng Long Dược đến Tinh La Hứa Mễ Nhi nhận dạy học ở học viện"]]],["Ma đảo Bắc Hải · Màn 4: Bốn ngày trên xe, bàn lại Thất Quái hợp luyện",226441220,226441230,[[1,226441220,226441223,"Bốn ngày ngồi xe Thất Quái bàn lại kế hoạch hợp luyện"],[2,226441223,226441223,"Không có bến cảng tường cao chặn lối chuyển hướng cướp chiến cơ"],[3,226441223,226441223,"Đến cửa chính xin huấn luyện bị phong toả hai tầng bắt giam"],[4,226441223,226441229,"Dùng khí huyết phá cấm chế Tạ Giải lén học lái máy bay bảy ngày"],[5,226441230,226441230,"Đánh ngất tổ bay ba người trói mình vào cánh khởi động máy bay"],[6,226441230,226441230,"Cất cánh cưỡng bức ở bảy trăm mét lộ thân phận được lệnh hộ tống"],[7,226441230,226441230,"Bá Vương Long chống lưới mượn sức nặng đột phá vòng vây"],[8,226441230,226441230,"Xuyên qua bình chướng tăng trọng lượng vin dây leo đáp xuống đảo đen"],[9,226441230,226441230,"Nước đen vô nguyên tố chặn lối về không gian cấm bay"]]],["Ma đảo Bắc Hải · Màn 5: Một mình xông vỡ khí, vào Sinh Mệnh Cốc trước",226441230,226450123,[[1,226441230,226441230,"Một mình xông qua luồng khí xé rách Đường Vũ Lân vào Sinh Mệnh Cốc"],[2,226441230,226441230,"Cõng ông lão bị gõ ngất tỉnh dậy bàn cách đưa cả đội vào cốc"],[3,226441230,226441230,"Cả đội hiệp lực xông vào sơn cốc ma quỷ"],[4,226441230,226441230,"Độc thần kinh đau đớn dữ dội cả đội tỉnh táo cảnh giác"],[5,226441230,226441230,"Phát hiện thuốc ngứa lừa gạt kiên quyết nhịn ăn thay nhau canh giữ"],[6,226441230,226441230,"Tin tưởng Na Nhi chân thật phá tan ác mộng"],[7,226441230,226450106,"Bị uy hiếp học lái chiến cơ luyện thành cơ động"],[8,226450106,226450106,"Lợi dụng bẫy bắt trên không cướp chiến cơ về đảo"],[9,226450106,226450106,"Lại chịu uy hiếp vượt biển nhưng không thành công"],[10,226450106,226450123,"Hấp thu huỷ diệt khí nhiều lần thử sức vượt biển"]]],["Ma đảo Bắc Hải · Màn 6: Vượt biển đào địa đạo quân đoàn",226450123,226450214,[[1,226450123,226450123,"Đường Vũ Lân vượt biển đào địa đạo vào quân đoàn"],[2,226450123,226450123,"Lẻn vào kho bắt giữ Thẩm Tinh vượt qua cửa ải"],[3,226450123,226450123,"Uy hiếp Thẩm Tinh đòi chiến cơ đối đầu Thẩm Nguyệt"],[4,226450123,226450123,"Thả Thẩm Tinh rồi lái nguyên vẹn chiến cơ về đảo"],[5,226450123,226450214,"Ảo quan Thôn Phệ ăn sâu bọ bổ sung sinh mệnh"],[6,226450214,226450214,"Chịu hình phạt thúc đẩy huyết mạch cùng hồn lực giao dung"],[7,226450214,226450214,"Dược vụ xâm nhập cơ thể dùng nước đá giải nguy"],[8,226450214,226450214,"Vảy bạc phát nhiệt thức tỉnh phá vỡ Cổ Nguyệt giả"],[9,226450214,226450214,"Đường Vũ Lân thấu suốt ảo ảnh Nhạc Chính Vũ trọng thương"]]],["Ma đảo Bắc Hải · Màn 7: Lão ma vạch sử, nói rõ quy củ",226450214,226450506,[[1,226450214,226450214,"Lão ma tiết lộ lịch sử giảng giải quy củ ma đảo"],[2,226450214,226450308,"Năm vị lão ma truyền dạy toàn bộ kỹ năng sinh tồn"],[3,226450308,226450308,"Hưởng thụ nhà cây an nhàn nhưng không bỏ tu luyện"],[4,226450308,226450330,"Minh tưởng sâu ngưng tụ thành hồn lực vòng xoáy thể lỏng"],[5,226450330,226450330,"Thao trào sinh mệnh sớm giáng lâm Ma Quỷ Đảo"],[6,226450330,226450330,"Chịu tẩy lễ song triều lưu lại điểm xoáy hồn lực"],[7,226450330,226450330,"Nhìn thấu Lười Biếng lão ma thức tỉnh về hiện thực"],[8,226450330,226450506,"Chờ đợi toàn đội tốt nghiệp từ biệt bảy vị lão ma"]]],["Thánh thành sụp đổ · Màn 1: Thánh Linh nổ thành, Mặc Vũ hy sinh",226450428,226460504,[[1,226450428,226450428,"Thánh Linh Giáo đánh bom Thiên Đấu quan chức Mặc Vũ hy sinh"],[2,226450428,226450428,"Mặc Lam nén đau thương trấn an dân chúng Thiên Đấu"],[3,226450429,226450429,"Trần Tân Kiệt tiếc tài năng âm thầm bảo vệ Mặc Lam"],[4,226450506,226450506,"Thẩm Tinh theo giấc mơ kiểm tra kho vạch trần nội gian"],[5,226450506,226450506,"Bảy quái lẻn vào kho quân giới cứu Thẩm Tinh thay trang phục"],[6,226450506,226450506,"Cải trang trốn khỏi doanh trại bỏ xe bắt tàu hỏa"],[7,226450506,226450506,"Hai chị em Thẩm Nguyệt chỉnh đốn truy xét đạn pháo mất tích"],[8,226450507,226460504,"Thẩm Tinh gặp ác mộng mất ngủ dần mượn rượu giải sầu"],[9,226450508,226450508,"Bảy quái bình an về Sử Lai Khắc tạm thời tách đoàn"],[10,226450508,226450508,"Đường Vũ Lân thăng Hoàng Đấu Giả nhận nhiệm vụ trinh sát"]]],["Thánh thành sụp đổ · Màn 2: Tiếng gầm cắt oán lưu, phá khô lâu",226450508,226450510,[[1,226450508,226450508,"Tiếng gầm chặt đứt oán linh phá nát khô lâu khổng lồ"],[2,226450508,226450509,"Báo cáo phân đàn nhận thưởng rồi trở về học viện"],[3,226450509,226450509,"Vân Minh chỉ điểm vòng xoáy ngầm chọn người kế thừa"],[4,226450509,226450509,"Trọc Thế giải đáp nghi hoặc ký thác kỳ vọng giữ gìn thế giới"],[5,226450510,226450510,"Mua xe đến hiệp hội nhận ra kích động dẹp loạn"],[6,226450510,226450510,"Gặp gỡ sáu vị cường giả nhận thủ ấn Băng Hỏa Lưỡng Nghi Nhãn"],[7,226450510,226450510,"Mục Dã thử sức trong bếp truyền thụ bí mật bản thể"]]],["Thánh thành sụp đổ · Màn 3: Long huyết tửu phá cửu phong song tuần hoàn",226450510,226450612,[[1,226450510,226450510,"Uống Long Huyết Tửu phá phong ấn thứ chín tạo song tuần hoàn"],[2,226450510,226450609,"Tỉ mỉ tu chỉnh dung đoán chính thức trở thành Thánh Tượng"],[3,226450609,226450609,"Bảy quái tụ họp tại Hải Thần Đảo hẹn trận đối chiến"],[4,226450609,226450609,"Không dùng đấu khải đánh bại Tạ Giải và Nhạc Chính Vũ"],[5,226450609,226450609,"Mượn chuỳ thắng Diệp Tinh Lan và Nguyên Ân Dạ Huy"],[6,226450609,226450609,"Đường Vũ Lân cùng Tạ Giải đánh năm người chịu thua"],[7,226450612,226450612,"Nội gián đón xe chở tà hồn sư huyết tế nạp năng lượng đạn pháo"],[8,226450612,226450612,"Vân Minh cảm ứng điềm xấu vội vàng truyền cảnh báo"],[9,226450612,226450612,"Vòng tay biến màu báo động triệu tập đồng đội trong đêm"]]],["Thánh thành sụp đổ · Màn 4: Cổ Nguyệt chấn thuộc hạ, từ chối hợp mưu",226450612,226451211,[[1,226450612,226450612,"Cổ Nguyệt chấn áp thuộc hạ từ chối hợp mưu Thánh Linh Giáo"],[2,226450612,226450612,"Đánh chặn trăm quả đạn ngoại thành Sử Lai Khắc nổ liên hoàn"],[3,226450612,226450612,"Hai quả Thí Thần giáng lâm Vân Minh bảo hộ hạt giống"],[4,226450612,226450612,"Vân Minh nát thần vị hy sinh cứu vớt học viện Sử Lai Khắc"],[5,226450612,226450612,"Đường Vũ Lân xả thân cản đạn Cổ Nguyệt Na giương cánh cứu viện"],[6,226450612,226450612,"Diệp Tinh Lan dẫn sáu quái ôm Nhã Lỵ chạy trốn"],[7,226450612,226450612,"Nghị trưởng kinh hoàng trước thảm hoạ điều tra Thí Thần đạn"],[8,226450612,226450612,"Lãnh Dao Thù chất vấn tháp chủ Thiên Cổ Đông Phong trục lợi"],[9,226450612,226451211,"Phe diều hâu tái cơ cấu khiến Đường Môn chuyển sang ẩn dật"],[10,226450612,226450612,"Các lão sư thiêu đốt sinh mạng tranh thủ một phút sơ tán học viên"]]],["Thánh thành sụp đổ · Màn 5: Giữ trường dưới lòng đất, một năm không rời",226450612,226470214,[[1,226450612,226460611,"Vũ Trường Không bảo vệ học viên dưới lòng đất một năm"],[2,226450612,226450612,"Hải Thần Các túc lão bảo vệ truyền thừa Long Dạ Nguyệt bị thương"],[3,226450613,226450614,"Đường Vũ Lân tự lành trong rừng che chở Cổ Nguyệt Na mất trí"],[4,226450613,226450613,"Trần Tân Kiệt tưởng người yêu qua đời đến phế tích thề báo thù"],[5,226450613,226470214,"Nghe tin Sử Lai Khắc diệt vong Đái Vân Nhi bế quan cự hôn"],[6,226450614,226450614,"Đường Vũ Lân bảo vệ Cổ Nguyệt Na đẩy lui Xích Hỏa Hầu Vương"],[7,226450614,226450614,"Long Thần biến hợp thể chế phục Thuý Ma Điểu trảm hầu vương"],[8,226450614,226450614,"Cổ Nguyệt Na phong ấn Thuý Ma Điểu lập khế ước ước thúc"],[9,226450614,226450614,"Vòng tay Long Thần phát quang đẩy lùi Ma Long Vương"],[10,226450614,226450614,"Bốn đại hung thú nhận chủ ở lại quan sát ý chí Long Thần"]]],["Thánh thành sụp đổ · Màn 6: Long mộng thấy tai hoạ, tỉnh lại cảm tạ di tặng",226450614,226451218,[[1,226450614,226450614,"Mơ thấy long tộc gặp nạn tỉnh lại tạ ơn di sản"],[2,226450614,226450617,"Đến trước tường rào quyết định tặng nhẫn trữ vật cho Cổ Nguyệt Na"],[3,226450617,226450617,"Giả dạng Từ Thịnh Quần bại lộ bế Cổ Nguyệt Na phá tường"],[4,226450617,226450617,"Mượn thực vật ẩn nấp đào hang qua sông thoát vây"],[5,226450617,226450617,"Ở thành nhỏ nghe tin thảm hoạ định tâm mưu tính tương lai"],[6,226450617,226450618,"Đêm liên lạc đồng đội trở về Thiên Đấu thành đoàn tụ"],[7,226450618,226450618,"Âm thầm liên lạc hai sư phụ hay tin Thần Tượng trọng thương"],[8,226450619,226450619,"Nhã Lỵ dùng thánh quang trừ tà cứu Thần Tượng Chấn Hoa tỉnh lại"],[9,226450619,226451218,"Ẩn mình rèn đấu khải mưu tính tiến vào quân đội"]]],["Thánh thành sụp đổ · Màn 7: Mật hội trà lâu, lại thăm Băng Hỏa",226450912,226451218,[[1,226450912,226450912,"Thẩm Nguyệt vào nghị viện Thẩm Tinh vẫn nhớ người xưa"],[2,226451028,226451028,"Dân chúng ủng hộ đưa Mặc Lam bước vào nghị viện"],[3,226451218,226451218,"Mật hội ở trà lâu mở lại lối vào Băng Hỏa Lưỡng Nghi Nhãn"],[4,226451218,226451218,"Tám bộ đấu khải giương cánh xuyên độc chướng vào sơn cốc"],[5,226451218,226451218,"Cầu dược bất thành song long hồn vây hãm nhóm người Đường Môn"],[6,226451218,226451218,"Khí tức Kim Ngân thuần phục long hồn ký kết ước định hái thuốc"]]],["Thánh thành sụp đổ · Màn 8: Song long hộ Cúc, cùng chia dược lực",226451218,226451222,[[1,226451218,226451218,"Song long hộ Kỳ Nhung Thông Thiên Cúc cùng chia sẻ dược lực"],[2,226451218,226451218,"Hứa Tiểu Ngôn lấy hạt châu giữ quả tiếp tục sinh trưởng"],[3,226451218,226451218,"Dùng lực huỷ diệt áp chế tiên thảo Từ Lạp Trí nuốt một lá"],[4,226451218,226451218,"Thân phận Tự Nhiên Chi Tử khiến sáu đại hung thú tranh nhau đi theo"],[5,226451218,226451218,"Lập huyết thệ Băng Hỏa Khỉ La Uất Kim Hương ký thác bản thể"],[6,226451218,226451218,"Hỗn Nguyên Tiên Thảo hoá linh năm hung thú cùng ký thác"],[7,226451218,226451218,"Dùng tâm huyết hái Tương Tư Đoạn Trường Hồng thu nhận sáu linh"],[8,226451218,226451218,"Cổ Nguyệt Na tỉnh lại giấu trí nhớ nhận hoa rồi rời cốc"],[9,226451218,226451222,"Khám lại thương thế bàn bạc kế hoạch chia bốn đường tòng quân"]]],["Huyết Thần tòng quân · Màn 1: Vạn dặm tây hành, đêm cát nương tựa",226451222,226460405,[[1,226451222,226460101,"Vạn dặm tây hành đêm trên sa mạc nương tựa bên nhau"],[2,226460103,226460103,"Hương hoa phá độc trừ Sa Ma Trùng truy sát sinh lòng nghi ngờ"],[3,226460104,226460106,"Khuyên ở lại bồn địa dàn xếp nghỉ ngơi hai ngày"],[4,226460105,226460105,"Diệp Tinh Lan và Từ Lạp Trí cải trang thi đậu Hạm đội Đông Hải"],[5,226460106,226460106,"Cuộc gọi khóc lóc gọi về Cổ Nguyệt Na ngậm ngùi từ biệt"],[6,226460106,226460106,"Theo định vị đi bộ một mình bước vào núi tuyết"],[7,226460106,226460113,"Tự mình leo qua đỉnh tuyết đến doanh trại Huyết Thần Quân"],[8,226460106,226460405,"Diệp Tinh Lan toàn thắng tỷ kiếm tấn thăng hải quân thiếu tá"],[9,226460106,226460405,"Nguyên Ân Dạ Huy ngắm mây ngộ quyền thăng quân hàm ở Bắc Cương"],[10,226460106,226460405,"Nhạc Chính Vũ cùng Hứa Tiểu Ngôn bại trận ở Nam Quân quyết tâm rèn luyện"],[11,226460113,226460113,"Tiền đồn kiểm tra thư giới thiệu chọn côn bước vào khảo hạch"],[12,226460113,226460113,"Bị cấm hồn lực vẫn bảo vệ quan khảo sát đâm chết Ba An"],[13,226460113,226460113,"Gãy tay bảo vệ Long Vũ Tuyết ngăn chú thuật hoàn thành khảo hạch"],[14,226460113,226460113,"Đăng ký nhập ngũ nghe quy củ thương nhớ chốn xưa"],[15,226460113,226460113,"Đánh cược sức mạnh thắng bữa cơm bàn ăn đầy ắp gây kinh ngạc"],[16,226460113,226460113,"Tướng tá xem lại hình ảnh khảo hạch cùng đánh giá dị tài"]]],["Huyết Thần tòng quân · Màn 2: Phá lệ phong uý, nhận chức đặc cần",226460114,226460122,[[1,226460114,226460114,"Được phá lệ phong quân hàm thiếu uý nhận chức tại đội Đặc Cần"],[2,226460114,226460114,"Lần đầu nghe về Thâm Uyên thề quyết giữ vững sứ mệnh"],[3,226460114,226460120,"Một tuần học về Thâm Uyên lập chí tự lực tự cường"],[4,226460120,226460120,"Góp công góp vốn cùng dựng phòng rèn Long Đường"],[5,226460120,226460120,"Dùng nắm đấm áp chế Bá Vương Long hoá giải hiềm khích"],[6,226460120,226460120,"Đường Vũ Lân rèn lại nòng pháo Thánh Tượng hiển lộ tài nghệ"],[7,226460120,226460120,"Long Thiên Võ giáo huấn con gái sửa đổi quy định hạn chế công huân"],[8,226460120,226460121,"Đơn rèn lớn bị hạn chế chuyển hướng tác chiến tích luỹ quân công"],[9,226460122,226460122,"Mua sắm trang bị trượt tuyết lần đầu đến miệng Thâm Uyên thật"],[10,226460122,226460122,"Bắn tỉa thằn lằn vào trận dùng Long Thương thử nghiệm uy năng"],[11,226460122,226460122,"Kim Ngữ dọn sạch sơn động Hoàng Kim Long Thương tích tụ năng lượng"]]],["Huyết Thần tòng quân · Màn 3: Nghe triều lui gấp, huyết tâm tiếp phòng",226460122,226460128,[[1,226460122,226460122,"Nghe thâm uyên triều lui gấp tâm điểm Huyết Thần tiếp quản phòng tuyến"],[2,226460122,226460122,"Mở lĩnh vực phối hợp quân đội trọng thương Hắc Hoàng"],[3,226460122,226460122,"Huyết xoáy sụp đổ ngưng tụ thành long hạch"],[4,226460122,226460122,"Huyết đao cản cự chỉ, hai doanh mượn lĩnh vực"],[5,226460122,226460122,"Mị Hoàng tập kích bất ngờ, Huyết Bát kịp thời giải cứu"],[6,226460122,226460122,"Hỏi thương nhận người thân, Huyết Thần Doanh cùng đau xót"],[7,226460122,226460122,"Gặp gỡ Vô Tình Đấu La, nhận chức trách thủ hộ biên ngoại"],[8,226460122,226460122,"Thâm uyên trăm đế, con đường phía trước còn chưa tỏ"],[9,226460122,226460128,"Bảy ngày ổn định long hạch, tạm tránh tái chiến"],[10,226460128,226460128,"Lập công chờ thụ phong hàm, Huyết Cửu dạy thuật liên kết"],[11,226460128,226460128,"Lại dò thám khi triều thoái, chuẩn bị củng cố phòng tuyến"]]],["Chiến võng phá uyên · Màn 1: Tháp bàn giải mới, mở rộng thanh thế",226460128,226460131,[[1,226460128,226460128,"Truyền Linh Tháp bàn giải đấu mới nhằm mở rộng thanh thế"],[2,226460128,226460128,"Đăng nhập mạng chân thực đăng ký cả hai hạng mục"],[3,226460128,226460128,"Dùng long hạch áp chế Bá Vương Long, giành thắng lợi đầu"],[4,226460128,226460128,"Đoạt kiếm chặn áp sát, cơ giáp tầm xa thắng lợi"],[5,226460128,226460128,"Gọi sáu lần mới nghe máy, hẹn ước đợi chờ nhau"],[6,226460128,226460128,"Từ chối thi đấu xin bế quan, sư phụ đồng ý cho xung quan"],[7,226460128,226460128,"Xin hoàn tiền bị từ chối, mưu tính chế tạo hắc giáp"],[8,226460128,226460128,"Long thương tịnh hoá tàn khải, đôi bên cùng có lợi"],[9,226460128,226460130,"Dời xưởng chuẩn bị thi đấu, lam đằng thắng trận đầu"],[10,226460130,226460130,"Lão Đường thức tỉnh, khẳng định long hạch của Đường Vũ Lân"],[11,226460130,226460131,"Biết nguy cơ phong ấn sau, được truyền thụ Vương Thương"]]],["Chiến võng phá uyên · Màn 2: Thử thương tại chỗ, phá giáp thắng trận đầu",226460131,226460218,[[1,226460131,226460131,"Đứng nguyên vị trí thử thương, phá giáp thắng trận đầu"],[2,226460131,226460131,"Cầm thương cùng ăn cơm, chúc mừng bạn thăng quân hàm"],[3,226460131,226460131,"Giáo chủ vào thâm uyên mưu đồ hiến tế lập thần quốc"],[4,226460201,226460201,"Thử thương trong băng vực, dung hợp huyết mạch thắng bạn"],[5,226460201,226460201,"Vội thám thính ném nhầm thương, quân đoàn trưởng giải thích"],[6,226460201,226460201,"Tranh đoạt nhân tài định sách lược, cùng bảo vệ tia hy vọng"],[7,226460201,226460201,"Phân chia lợi ích sinh tử, bắt tay mở ra thông đạo"],[8,226460202,226460202,"Thương ý xuyên khoang lái, lại thắng cơ giáp dùng đao"],[9,226460202,226460216,"Toàn thắng tám trận hai bảng, được chuẩn y thăm người thân"],[10,226460216,226460217,"Hai ngày về nhà sum họp, ôm chặt rồi lại chia ly"],[11,226460218,226460218,"Vòng tròn chạm mặt bạn cũ, đối phương chủ động nhường thắng"]]],["Chiến võng phá uyên · Màn 3: Ba phi tiêu vây giáp, gọi rồng giành thắng",226460219,226460307,[[1,226460219,226460219,"Ba phi tiêu vây khốn cơ giáp, triệu hoán cự long giành thắng lợi"],[2,226460219,226460219,"Khép kín luyện đâm thương, ước hẹn trận tái chiến"],[3,226460219,226460219,"Lam Ngân Hoàng thăng thiên chặn phi tiêu, đối thủ tâm phục"],[4,226460219,226460305,"Rèn kim loại đổi chỉ dạy, học cơ giáp nửa tháng"],[5,226460228,226460228,"Ném bánh bao tăng viện chiến hạm, lập công trong diễn tập"],[6,226460301,226460301,"Trước trận cùng bàn bạc, đồng ý bảo hộ phục hưng học viện"],[7,226460302,226460302,"Sau hai trận quyết đấu, mật đàm kế hoạch khả thi"],[8,226460305,226460306,"Tụ nguyên khí một đêm, ngưng kết thành hồn hạch"],[9,226460306,226460306,"Bảy lá nhả sinh mệnh, sườn núi tuyết đâm chồi xanh"],[10,226460306,226460306,"Khỉ La Uất Kim Hương hoá linh, hồn hoàn đỏ thăng Hồn Đế"],[11,226460307,226460307,"Nói rõ giữ lại hạt giống, tái thiết hạch tâm Cổ Thụ"]]],["Chiến võng phá uyên · Màn 4: Hứa thăng thượng tá, thử bạch kim thương",226460307,226460311,[[1,226460307,226460307,"Hứa hẹn thăng thượng tá, thử uy lực bạch kim thương"],[2,226460307,226460307,"Thử thương thắng liên tiếp, chạm tới ý cảnh Thiên Phu Chỉ"],[3,226460308,226460308,"Thụ phong quân hàm thượng tá, thỉnh chiến Huyết Cửu"],[4,226460308,226460308,"Tịch Diệt Nhất Trảo ép đối phương xuất hiện tam tự đấu khải"],[5,226460308,226460308,"Ba hồn linh hợp kích, giành chiến thắng trước Huyết Cửu"],[6,226460309,226460309,"Trao quân hàm tướng tinh, giao trọng trách trên võng tái"],[7,226460309,226460309,"Hiểu lầm quân hàm nổ ra tranh chấp, nghiệm chứng giới chỉ hoá giải"],[8,226460309,226460309,"Hẹn ước hồn đoán, đổi lấy một trăm trận bồi luyện"],[9,226460309,226460311,"Phá tầng phong ấn thứ mười, mọc long dực bắc thiên kiều"],[10,226460311,226460311,"Thử cánh rồng mất khống chế, nhận lấy thất bại đầu tiên"]]],["Chiến võng phá uyên · Màn 5: Mượn quyền rèn thân, liên thắng vào vòng trong",226460313,226460322,[[1,226460313,226460313,"Thỉnh giáo Bản Thể Tông, nhận được pháp môn rèn thân thể"],[2,226460314,226460314,"Long dực phanh gấp xuất song quyền, giành chiến thắng đầu"],[3,226460314,226460314,"Phân biệt nguyên tố, thỉnh giáo cánh cửa Linh Vực Cảnh"],[4,226460314,226460314,"Trò chuyện hoá giải hiểu lầm, mượn nắm đấm rèn giũa thân thể"],[5,226460315,226460315,"Song thuẫn xoay tròn chấn bạo, phá vỡ cơ giáp địch"],[6,226460315,226460315,"Cổ Nguyệt và Na Nhi tranh đấu nội tâm, lưu tình cự tuyệt dung hợp"],[7,226460315,226460316,"Tái ngộ bên bờ sông, ở bên nhau trọn vẹn hai ngày"],[8,226460316,226460322,"Rèn xong nền cơ giáp, thắng liên tiếp vào vòng tròn"],[9,226460322,226460322,"Long hống chấn bạo, chặn đường trốn của Thuý Ma Điểu"]]],["Chiến võng phá uyên · Màn 6: Cà phê nói rõ tình, từ chối giữ lại, lầm mong",226460322,226460406,[[1,226460322,226460322,"Bên tách cà phê nói rõ lòng mình, từ chối giữ lại hy vọng hão huyền"],[2,226460322,226460322,"Thăm dò thông đạo nuốt hắc ảnh, tinh thần lực tăng tiến"],[3,226460322,226460322,"Nhận diện ma vật báo công, tạm thời cấm một mình thăm dò"],[4,226460323,226460323,"Nhận lệnh ngầm thẩm thấu, tham gia khảo hạch sứ giả"],[5,226460323,226460405,"Song thương phá băng tuyết, Thiên Phu Chỉ đạt tiểu thành"],[6,226460323,226460323,"Cửu Đế định ước hẹn, mưu đồ thôn phệ thế giới"],[7,226460326,226460326,"Khảo hạch hoàn tất, chuẩn bị ẩn thân xem thi đấu"],[8,226460326,226460326,"Minh Đô nhận ra bóng hình, Đế Thiên hạ lệnh tìm người"],[9,226460406,226460406,"Dương cương huyết mạch khống chế toàn trường, phá U Linh Vương"],[10,226460406,226460406,"Tinh Thần Kiếm hồn chém đao, dù bại vẫn ngộ ra con đường"],[11,226460406,226460406,"Vân Oa mượn lực đả lực, phá vỡ Tu La Vương"]]],["Chiến võng phá uyên · Màn 7: Xem phim biết mạnh, hẹn địch uống cà phê",226460407,226460410,[[1,226460407,226460407,"Xem ghi hình nhận ra cường giả, hẹn địch ở quán cà phê"],[2,226460407,226460407,"Hỏa diễm truyền vào cơ giáp, treo thương hiểm thắng"],[3,226460407,226460407,"Vẽ dung nhan xưa giãi bày tình cảm, nỗi nhớ nhà phai nhạt"],[4,226460408,226460408,"Nắm đấm ác ma đập nát khải giáp, giành chiến thắng hiểm nghèo"],[5,226460408,226460408,"Phá cửa xem xét thương tích, kịp thời tiếp ứng cứu hộ"],[6,226460408,226460409,"Khổ chiến nhìn lại con đường, tạm thời chỉnh đốn tu vi"],[7,226460408,226460410,"Buông bỏ hy vọng viển vông, hẹn ước cá cược giải đấu"],[8,226460409,226460409,"Giấu hồn linh gạt chân cơ giáp, phân tách kim loại giành thắng lợi"],[9,226460409,226460409,"Bên cửa sổ nhớ Cổ Nguyệt, quyết chí phục hưng học viện"],[10,226460410,226460410,"Đao thương giao minh đối thủ bỏ cuộc, tiến vào trận chung kết"],[11,226460410,226460410,"Ngộ ra cơ duyên rời quân ngũ, chạy tới núi tuyết"]]],["Chiến võng phá uyên · Màn 8: Bồi vé dừng mạng, gia cố đổi khoang",226460410,226460416,[[1,226460410,226460414,"Bồi thường vé tạm dừng mạng, gia cố sân đổi khoang thi đấu"],[2,226460411,226460411,"Biết bong bóng sợ nhiễu động, Tử Cực Ma Đồng phá thế cục"],[3,226460411,226460412,"Buông chuỳ tĩnh tâm, xem xét long thương khai phong"],[4,226460411,226460411,"Đường hầm trống vang tiếng động, nghiêm lệnh tăng cường canh giữ"],[5,226460412,226460412,"Tiếng tim đập phá kết tinh, nắm đấm áp chế Phỉ Thuý Vương"],[6,226460413,226460415,"Đổi khoang hỏi thế cục, tập trung ý chí đón đánh sư huynh"],[7,226460415,226460415,"Bỏ cánh tay nhử thương, dùng trí đánh bại sư huynh"],[8,226460415,226460415,"Đoạt quán quân chấn hưng quân đội, cầu xin đan dược Tiên Thiên"],[9,226460415,226460415,"Thúc giục giết chóc bị từ chối, phái Hùng Quân sang phía tây tìm kiếm"],[10,226460416,226460416,"Khe nứt phong ấn toả sương đen, bóng tối vượt ranh giới"],[11,226460416,226460416,"Cầm trường thương nghênh chiến đao thuẫn của Vương Khô Lâu"]]],["Chiến võng phá uyên · Màn 9: Tam linh hợp trận, đoạt song quán quân",226460416,226460416,[[1,226460416,226460416,"Ba hồn linh hợp lực bày trận, đoạt song quán quân"],[2,226460416,226460416,"Ma Hoàng vượt phong ấn, máu nhuộm thông đạo chính"],[3,226460416,226460416,"Tiết kiệm năng lượng ổn định quân đội, chờ thời cơ bắt Ma Hoàng"],[4,226460416,226460416,"Hai vị Cực Hạn Đấu La lập vực, bắt giữ Ma Hoàng"],[5,226460416,226460416,"Hạt giống Sinh Mệnh khoá hạch tâm, huỷ diệt tầng thứ nhất"],[6,226460416,226460416,"Thâm Uyên Thánh Quân thức tỉnh, hạ lệnh chư vương hiến tế"],[7,226460416,226460416,"Truy kích khoá chặt nghĩ hạch, tiếp tục huỷ diệt thêm một tầng"],[8,226460416,226460416,"Chín Huyết Thần dẫn linh, mở lại phong ấn đại trận"],[9,226460416,226460416,"Cự long quá tải quét sạch thông đạo, làm kinh động Hắc Đế"],[10,226460416,226460416,"Con của Tự Nhiên vào trận, chưởng khống sóng năng lượng"]]],["Chiến võng phá uyên · Màn 10: Cửu tà bạo khởi, tập kích Huyết Thần",226460416,226460416,[[1,226460416,226460416,"Chín tà hồn sư bạo khởi, tập kích các Huyết Thần"],[2,226460416,226460416,"Huyết Cửu tiền nhiệm thiêu đốt sinh mạng giữ vững trận vị"],[3,226460416,226460416,"Sáu cây tiên thảo mở lĩnh vực, tiếp dẫn cửu linh"],[4,226460416,226460416,"Con đường vương giả một thương xuyên sát một vị vương"],[5,226460416,226460416,"Thanh quang dập lửa cứu sống Huyết Cửu tiền nhiệm"],[6,226460416,226460416,"Thâm Uyên Thánh Quân giáng lâm phong ấn, vạn quân mượn sinh linh"],[7,226460416,226460416,"Đao Ma cùng sư huynh lên đỉnh núi, nhìn thấy đại trận"],[8,226460416,226460416,"Thiêu đốt sinh mệnh phá phong ấn, đánh cược một ván cuối"],[9,226460416,226460416,"Ngân Long hợp thân, trấn áp đẩy lui Thâm Uyên Thánh Quân"],[10,226460416,226460416,"Na Nhi không chịu để Cổ Nguyệt một mình tan biến"]]],["Chiến võng phá uyên · Màn 11: Giả hình tuyết trói, ép tiếng cầu cứu",226460416,226460503,[[1,226460416,226460417,"Giả hình phạt trói trên tuyết, ép lên tiếng cầu cứu"],[2,226460416,226460416,"Thâm Uyên Thánh Quân thất bại, lại mưu tính liên minh loài người"],[3,226460417,226460417,"Thức tỉnh thấy sắc xanh tàn lụi, được trao tặng danh hiệu Huyết Long"],[4,226460417,226460417,"Đơn xin giải ngũ đổi thành lệnh điều động biệt phái"],[5,226460417,226460417,"Linh Vực Cảnh thông thấu, long uy bắt đầu hiển hiện"],[6,226460417,226460417,"Đường Vũ Lân phóng Long Cương cản đạn cứu hai người"],[7,226460417,226460503,"Ổn định cảnh giới rèn đúc kim loại chuẩn bị viễn hành"],[8,226460503,226460503,"Phân đội Huyết Long từ biệt núi tuyết lên đường"],[9,226460503,226460503,"Toàn đội hợp lực doạ lui Khủng Trảo Hùng Quân"],[10,226460503,226460503,"Dựng trại đóng quân tìm hiểu tia xạ định vị mới"]]],["Hội tụ Minh Đô · Màn 1: Long Nguyệt đổi xe, lẻn vào Minh Đô",226460503,226460506,[[1,226460503,226460504,"Đội Long Nguyệt đổi xe bí mật lẻn vào Minh Đô"],[2,226460504,226460504,"Long Vũ Tuyết đứng ra đảm nhiệm chức phó đội trưởng"],[3,226460504,226460504,"Vào Huệ Nhân Đường nghiệm lệnh bài hỏi han thời cuộc"],[4,226460504,226460504,"Hoá danh Cổ Nguyệt hoàn thành hồn đúc đổi lấy tiền"],[5,226460504,226460504,"Hẹn gặp nghĩa tỷ dạo phố đêm nhớ về học viện"],[6,226460504,226460504,"Ban đêm cứu Thẩm Tinh dùng nước lạnh ép nàng tỉnh rượu"],[7,226460505,226460505,"Gặp lại ở quán cà phê hai tỷ đệ gạt lệ tâm sự"],[8,226460505,226460505,"Không lệnh đòi bắt người bốn đài cơ giáp bị hạ gục"],[9,226460505,226460505,"Quân đội cảnh sát tranh chấp Thẩm Tinh điều tra nhận diện"],[10,226460505,226460505,"Mật đàm chính sự tạm hoãn giương cờ Sử Lai Khắc"],[11,226460506,226460506,"Chia nhau lên tàu rời Minh Đô quay về Thiên Đấu"],[12,226460506,226460506,"Thẩm Tinh truy vấn tung tích Thẩm Nguyệt khẩn cấp triệu hồi"]]],["Hội tụ Minh Đô · Màn 2: Về gặp hai thầy, hứa kế nghiệp tượng",226460506,226460805,[[1,226460506,226460506,"Trở về gặp hai vị ân sư hứa hẹn kế thừa Thần Tượng"],[2,226460506,226460506,"Dùng máu hiến tế hồn đúc kim loại chế tác đấu khải"],[3,226460506,226460805,"Ba tháng rèn thể dung hợp thành công sáu loại kim loại"],[4,226460516,226460516,"Thâm Uyên Thánh Quân hao phí bản nguyên cứu sống dơi tộc"],[5,226460621,226460621,"Trải qua Tinh Tế Tẩy Lễ Nhạc Chính Vũ lại đột phá"],[6,226460621,226460621,"Tinh thần kiếm chém thác huỷ diệt quang trảm nuốt dòng"],[7,226460621,226460621,"Thời Không Long Ảnh đối đầu Thần Ma Tụ Vân Oa"],[8,226460621,226460621,"Tinh Linh nhập thể Hứa Tiểu Ngôn tấn thăng Hồn Thánh"],[9,226460622,226460622,"Tổ phụ vạch rõ giới hạn kèm điều kiện hỗ trợ"],[10,226460706,226460706,"Do thám cự hồ mang về hình ảnh Sử Lai Khắc"],[11,226460708,226460708,"Lập công nghiên cứu Cổ Nguyệt Na được thăng chức đặc cách"],[12,226460708,226460708,"Giữ kín bí mật liên lạc ngầm thăm dò tung tích con"],[13,226460718,226460718,"Đổi Long Tâm kết minh để mở rộng không gian hồn thú"]]],["Hội tụ Minh Đô · Màn 3: Đao hồn tỉnh kim, cửu hoàn tôn chủ",226460805,226460808,[[1,226460805,226460805,"Đao hồn thức tỉnh Tư Mã Kim Trì nhận Vũ Lân làm chủ"],[2,226460805,226460805,"Bày tỏ thân phận đao hồn vẫn xem nhau là đồng đội"],[3,226460805,226460805,"Ký ức trong đao hé lộ trận chiến thời viễn cổ"],[4,226460805,226460805,"Do thám cự hồ phát hiện phóng xạ cứu Long Vũ Tuyết"],[5,226460805,226460805,"Gieo Hạt giống Sinh Mệnh xuống đáy hồ hồi sinh vạn vật"],[6,226460805,226460805,"Trận chiến miêu hổ kết thúc nhận ra Vũ Ti Đoá"],[7,226460805,226460805,"Ôm chặt bạn cũ bật khóc mừng vì vẫn còn người sống"],[8,226460805,226460805,"Lẻn vào nơi trú ẩn dưới hồ gặp lại Vũ Trường Không"],[9,226460805,226460805,"Thầy trò bàn định kế sách chia nhóm gia nhập thế tục"],[10,226460805,226460805,"Thầy trò so tài thử kiếm trên Vương Giả Chi Lộ"],[11,226460805,226460808,"Năm cường giả bàn việc rèn đúc thăng cấp đấu khải"]]],["Hội tụ Minh Đô · Màn 4: Vô Tình từ chủ, cùng đề cử Vũ Lân",226460805,226460808,[[1,226460805,226460805,"Vô Tình Đấu La từ chức cùng tiến cử Đường Vũ Lân"],[2,226460808,226460808,"Ẩn giấu hơi thở vượt máy dò đi sâu vào Đường Môn"],[3,226460808,226460808,"Tiết lộ tiềm lực bàn việc xuất sứ hai đại đế quốc"],[4,226460808,226460808,"Gánh vác trọng trách Đường Vũ Lân tiếp nhận chức Môn chủ"],[5,226460808,226460808,"Xuống lòng đất tương phùng Long lão cùng viện nội viện"],[6,226460808,226460808,"Long lão giảng giải bài học vị diện chọn người cho Vũ Lân"],[7,226460808,226460808,"Kế nhiệm hai vị trí tiếp nhận Kình Thiên Thương và dị bảo"],[8,226460808,226460808,"Đón Nhạc Chính Vũ trở về cùng nhau bái kiến sư trưởng"],[9,226460808,226460808,"Thánh Dung Tam Kỹ bổ long nhưng vẫn hạ thủ lưu tình"],[10,226460808,226460808,"Dốc toàn lực súc thế Long lão ra tay thành toàn"],[11,226460808,226460808,"Ngay trước mắt vẫn nén lòng chờ đợi Băng Thần Chi Tâm"]]],["Hội tụ Minh Đô · Màn 5: Bảy mươi tỷ đấu giá được Băng Tâm",226460808,226460810,[[1,226460808,226460808,"Thiên Cổ Đông Phong bỏ ra bảy mươi tỷ đấu giá Băng Tâm"],[2,226460808,226460808,"Hãn Hải Càn Khôn Tráo dung nhập trán liên lạc cõi xa"],[3,226460808,226460810,"Hỏi thăm sư phụ nhận tin tức gấp rút điều tra thành thị"],[4,226460809,226460809,"Ngân Long hiển hiện Cổ Nguyệt Na từ xa dõi theo ca ca"],[5,226460809,226460809,"Đổi kỹ thuật lấy tài nguyên bị nghị viện bác bỏ"],[6,226460810,226460810,"Long lão truyền dạy lĩnh vực Quang Ám áp lực chân không"],[7,226460810,226460810,"Ở ga xe lửa thử vai Sử Lai Khắc Thất Quái tương phùng"],[8,226460810,226460810,"Vũ Trường Không áo trắng đón về cả môn phái mừng rơi lệ"],[9,226460810,226460810,"Bàn về đấu khải chuẩn bị tác chiến đưa hai huynh đệ vào"],[10,226460810,226460810,"Ba đại hung thú giấu chủ thượng toan tính tập kích"]]],["Hội tụ Minh Đô · Màn 6: Tim đập giải vây, Kim Ngân phản khống",226460810,226461109,[[1,226460810,226460810,"Tiếng tim đập giải vây Kim Ngân phản khống chế toàn trường"],[2,226460810,226460810,"Long lão khiển trách thói kiêu ngạo lệnh mặc đấu khải tái chiến"],[3,226460810,226460810,"Dụ địch phản công nhưng lại rơi vào Tinh Không Vực"],[4,226460810,226460810,"Vương Giả Chi Lộ phá vây Kình Thiên Thương toái tinh thần"],[5,226460810,226460810,"Huỷ Diệt Chi Chưởng đánh lén bánh bao ngăn cản tiếp viện"],[6,226460810,226460810,"Hạt giống Sinh Mệnh giải đòn đánh Pháp Đao định cục diện"],[7,226460810,226461109,"Ba tháng hợp luyện đồng thời chế tạo xong hai bộ đấu khải"],[8,226460810,226460810,"Hai vị Điện chủ định chí củng cố nền tảng chống Thánh Quân"],[9,226461109,226461109,"Đóng giả học viên Thiên Hải vượt qua cửa kiểm tra nghiêm ngặt"],[10,226461109,226461109,"Trước khi ra khơi định đối sách dùng viện trợ ngăn chiến tranh"]]],["Bão Thiên Hải · Màn 1: Hải Phong trút trách nhiệm, thật lòng mong nhà",226461109,226461114,[[1,226461109,226461109,"Gió biển trút bỏ gánh nặng thẳng thắn mong ước có một mái nhà"],[2,226461109,226461109,"Sóng thần che chở lặn sâu xuống đất thoát khỏi truy đuổi"],[3,226461109,226461109,"Ẩn náu hầm ngầm né tránh điều tra toan tính xoay chuyển dư luận"],[4,226461109,226461109,"Hãn Hải Đấu La truy cứu trách nhiệm lệnh rà soát radar"],[5,226461109,226461109,"Huynh trưởng hỏi chuyện Huyết Long đệ đệ hết lòng tin tưởng"],[6,226461109,226461109,"Giả dạng giám sát vạch trần bí mật thuyết phục Trần Tân Kiệt"],[7,226461109,226461109,"Cầm trong tay Hải Thần Lệnh lập kế dùng mồi dụ tà"],[8,226461114,226461114,"Phá sập đường cao tốc cướp xe dùng thần thoi thu giữ hàng"],[9,226461114,226461114,"Đa Tình Đấu La khống chế Ám Phượng Đấu La tiếng chuông đến ứng cứu"],[10,226461114,226461114,"Trảm Long Pháp Đao chém nứt chuông cường địch tháo chạy"],[11,226461114,226461114,"Xác độc không thể thẩm vấn Trần Tân Kiệt có ý chiêu hiền"]]],["Bão Thiên Hải · Màn 2: Tiếc tài thúc nghị, hai quân luân chuyển",226461114,226461115,[[1,226461114,226461114,"Tiếc tài năng thúc giục chế độ luân chuyển giữa hai quân"],[2,226461114,226461114,"Dùng mối tình xưa làm chìa khoá về mời Long Dạ Nguyệt"],[3,226461114,226461114,"Bị khống chế trên tàu hỏa vảy rồng bạc phá tan mị hoặc"],[4,226461114,226461114,"Cổ Nguyệt Na bố trí đòn đánh đoạt lại đường sống cho Vũ Lân"],[5,226461114,226461114,"Xuống lòng đất giải toả nghi ngờ gặp lại ân sư Vũ Trường Không"],[6,226461114,226461114,"Thỉnh mời Long Dạ Nguyệt ra biển tiếc nuối mối tình năm xưa"],[7,226461114,226461114,"Đứng trên sườn núi cất tiếng gọi Hãn Hải Đấu La liền hiện thân"],[8,226461114,226461114,"Rơi lệ ôm lấy tình cũ nhưng Long Dạ Nguyệt cự tuyệt đền bù"],[9,226461114,226461114,"Giữ lại thần thoi một năm hẹn ước đổi lấy vật tư"],[10,226461114,226461115,"Tin tức được chứng thực dư luận chuyển hướng sang Thánh Linh Giáo"]]],["Đấu Linh cứu thân · Màn 1: Thiên Linh lặn biển, mật tới Đấu Linh",226461115,226470116,[[1,226461115,226461115,"Thiên Linh Hào lặn sâu xuống biển bí mật hướng tới Đấu Linh"],[2,226461115,226461115,"Hãn Hải Càn Khôn Tráo phát động cảm ứng tiếng gọi cõi xa"],[3,226461115,226470114,"Ngàn năm khắc ghi vào lòng bế quan hai tháng ngộ thời gian"],[4,226461215,226461215,"Dùng kim loại hồn đúc chế tạo riêng cơ giáp Lam Hoàng"],[5,226470114,226470114,"Trước tiên tới Linh Ba Thành đối mặt Thánh Linh Giáo áp bức"],[6,226470114,226470116,"Toả lĩnh vực tìm cha mẹ dựa vào nội tuyến lập kế lẻn vào"],[7,226470114,226470114,"Truyền Linh Tháp họp bàn giấu tà bí mật trừ khử nghiên cứu viên"],[8,226470116,226470116,"Cải trang vượt qua trạm gác bỗng nghe tiếng kêu của phụ thân"],[9,226470116,226470116,"Cứu lấy phụ thân chém chết tà đồ Thời Gian Vực thành hình"],[10,226470116,226470116,"Lục đại tiên thảo bảo vệ phụ mẫu phá đất tìm cứu viện"]]],["Đấu Linh cứu thân · Màn 2: Huyết long mất kiểm soát, trấn ngục phá tháp",226470116,226470119,[[1,226470116,226470116,"Huyết Long mất kiểm soát Trấn Ngục Phá Thần huỷ diệt phân tháp"],[2,226470116,226470116,"Ngân Long quấn chặt Huyết Long nhổ vảy rồng trấn áp cuồng bạo"],[3,226470116,226470116,"Na Nhi tỏ rõ hai nhân cách Cổ Nguyệt Na vẫn còn ngủ say"],[4,226470116,226470116,"Băng Thần Chi Tâm nhập vảy rồng ngăn chặn sát khí cuồng loạn"],[5,226470116,226470118,"Xử lý hậu sự bảo vệ mọi người hoàng thất Đấu Linh ngậm miệng"],[6,226470116,226470116,"Tiên thảo bảo vệ tính mạng Nhã Lỵ dùng thánh quang nối dài sinh cơ"],[7,226470118,226470118,"Vực sâu ổn định trở về hơi thở phụ thân vẫn còn duy trì"],[8,226470119,226470119,"Sáng sớm ôm chầm mẫu thân vui mừng chuẩn bị bữa cơm gia đình"],[9,226470119,226470119,"Huyết chú lại bộc phát cướp đi sinh mệnh phút đoàn viên sắp cạn"]]],["Đấu Linh cứu thân · Màn 3: Trước lúc chia tay để lại phương thuốc, vạch rõ không phải con ruột",226470119,226470221,[[1,226470119,226470119,"Trước lúc chia tay để lại phương thuốc vạch rõ không phải con ruột"],[2,226470119,226470119,"Cha con nhận nhau Đường Tam truyền thụ chiêu thức Định Phong Ba"],[3,226470119,226470119,"Xuyên giới tiếp nhận thân xác bạch ngọc Đường Tam hứa cứu song thân"],[4,226470119,226470119,"Tỉnh lại nén chặt nỗi đau dò hỏi tung tích kẻ thù huyết chú"],[5,226470119,226470119,"Thông báo phá tháp thúc giục hoàng đế lựa chọn liên minh Đường Môn"],[6,226470120,226470120,"Chủ động tiến vào hoàng cung dùng Thời Gian Hồi Tố lập uy"],[7,226470120,226470120,"Ký kết toàn bộ hiệp nghị bàn giao vật tư nhập kho"],[8,226470121,226470214,"Hành trình trên biển ngưng tụ hồn hoàn thứ tám tu luyện Tiên Thiên"],[9,226470122,226470221,"Đường Môn tung video phản kích khiến Truyền Linh Tháp bị phản phệ"]]],["Ngũ Thần Chi Quyết · Màn 1: Mặt cười đón chủ, hẹn đêm thử tay",226470214,226470216,[[1,226470214,226470214,"Hồ Kiệt tươi cười nghênh đón môn chủ và hẹn đêm giao đấu"],[2,226470214,226470214,"Đấu khải kim ngân của Hồ Kiệt vây khốn bát hoàn Đường Vũ Lân"],[3,226470214,226470214,"Chiêu thức Bạch Vân Thiên Tải chấn kinh Hồ Kiệt"],[4,226470215,226470215,"Tin Sử Lai Khắc Thất Quái còn sống khiến bạn cũ ước chiến"],[5,226470215,226470215,"Đái Vân Nhi tìm Long Dược xin giúp đỡ để hội ngộ"],[6,226470215,226470215,"Thái tử Đái Nguyệt Viêm sơ ngộ được mời thử nghiệm vũ khí"],[7,226470215,226470215,"Súng xuyên giáp ion nặng làm chấn động thái tử"],[8,226470215,226470215,"Bàn luận giới hạn vũ khí và bí mật hiệp thương chi viện"],[9,226470216,226470216,"Vào triều hội kiến cố nhân chờ đợi nghị sự quốc gia"]]],["Ngũ Thần Chi Quyết · Màn 2: Từ chối liên hôn, khó lấy tình đổi nước",226470216,226470219,[[1,226470216,226470216,"Đường Vũ Lân từ chối liên hôn vì không thể đổi tình lấy quốc gia"],[2,226470216,226470216,"Đái Thiên Linh ra đề Ngũ Thần Chi Quyết Đường Vũ Lân nhận chiến"],[3,226470216,226470216,"Thỉnh thị vượt đại dương được Tang Hâm trao trọn quyền hành"],[4,226470216,226470216,"Đái Vân Nhi che chở cho chàng khiến phụ hoàng nổi giận"],[5,226470216,226470218,"Công khai Ngũ Thần Chi Quyết bội ước trói buộc Đường Môn"],[6,226470216,226470216,"Quái Vật Học Viện khiêu chiến khi cả hai đội đều vắng đội trưởng"],[7,226470216,226470219,"Đường Vũ Lân bế quan tu luyện chờ ngày Ngũ Thần Chi Quyết"],[8,226470217,226470217,"Học tỷ Hứa Mễ Nhi đẫm lệ tương phùng trước trận giao phong"],[9,226470217,226470217,"Sử Lai Khắc Lục Quái phối hợp chặt chẽ đánh bại Bát Đại Thiên Vương"],[10,226470217,226470218,"Chén rượu nồng xoá tan hiềm khích mở ra hy vọng kề vai"],[11,226470219,226470219,"Vô Định Lam Hoàng chém gãy cự liêm mang về chiến thắng cơ giáp"]]],["Ngũ Thần Chi Quyết · Màn 3: Kẻ bại giữ ước, phục bàn được kính trọng",226470219,226470224,[[1,226470219,226470219,"Kẻ bại trận Hoàng Chính Dương giữ ước phân tích trận đấu được kính trọng"],[2,226470219,226470219,"Bài bình luận vạch rõ toan tính vừa chúc mừng vừa cảnh báo"],[3,226470219,226470219,"Thắng lợi trận đầu mang về đơn đặt hàng và danh vọng tăng cao"],[4,226470219,226470219,"Đái Vân Nhi nảy ý định sai xin phụ hoàng giúp bị quở trách"],[5,226470219,226470224,"Lén bố trí pháp trận và rượu thuốc mưu đồ ép hôn"],[6,226470220,226470220,"Lời chào chân thành an lòng dân chúng trước trận hồn linh"],[7,226470220,226470220,"Trương Qua Dương lấy Long Tinh đánh cược tiên thảo bước vào trận"],[8,226470220,226470220,"Hồn linh bản mệnh tranh tài Lôi Minh Diêm Ngục Đằng vây khốn Kim Ngữ"],[9,226470220,226470220,"Lôi Minh Diêm Ngục Đằng phản bội khiến bốn hồn linh đối phương đại bại"],[10,226470220,226470220,"Phá vỡ khế ước thu phục Lôi Đằng ngăn chặn đánh lén giành chiến thắng"],[11,226470220,226470220,"Đường Vũ Lân gặng hỏi Khỉ La Uất Kim Hương căn nguyên Lôi Đằng quy phục"],[12,226470220,226470220,"Cổ Nguyệt Na đến phân tháp che giấu nỗi niềm gặp phó tháp chủ oán hận"]]],["Ngũ Thần Chi Quyết · Màn 4: Nhã đi bộ cùng, cược tinh thạch giữ lời",226470221,226470222,[[1,226470221,226470221,"Nhã Lỵ bồi bạn tản bộ còn Trương Qua Dương thực hiện giao ước"],[2,226470221,226470221,"Đồng Vũ mang chín hồn hoàn đỏ phóng thích Ngũ Hành áp chế rồng"],[3,226470221,226470221,"Hai võ hồn chân thân đối quyết Thời Không Hồi Tố né tránh thần châm"],[4,226470221,226470221,"Long Hoàng Trấn Ngục ép Đồng Vũ phải bật Ngũ Hành Thần Quang Tráo"],[5,226470221,226470221,"Màn chắn sụp đổ đâm xuyên ngực chặn đứng đòn hồi tố"],[6,226470221,226470221,"Màn sáng ký ức trăn trối tỏ rõ nỗi oan của mẫu thân Đồng Vũ"],[7,226470221,226470221,"Bảo vệ linh hồn hoàn trả hạt châu cứu sống Kỳ Lân Đấu La"],[8,226470221,226470221,"Thiên Cổ Đông Phong lệnh tiếp cận Cổ Nguyệt Na mượn cơ hội ứng biến"],[9,226470222,226470222,"Thánh quang xoa dịu mệt mỏi hoàng đế chấp thuận toàn bộ hiệp nghị"],[10,226470222,226470222,"Sở Thiên Ca khoá thương Kình Thiên Xạ Nhật chuyển bại thành thắng"],[11,226470222,226470222,"Ánh hào quang Kình Thiên nhận nghĩa mẫu giải toả tâm kết"]]],["Ngũ Thần Chi Quyết · Màn 5: Thánh Linh vượt giới hạn, một đời chúc con",226470222,226470224,[[1,226470222,226470222,"Thánh Linh Đấu La vượt qua cực hạn cả đời chúc phúc cho con"],[2,226470222,226470222,"Cổ Nguyệt Na đến cảnh báo âm mưu rồi ôm nhau từ biệt"],[3,226470222,226470222,"Trước biến số Cực Hạn Đấu La mới hoàng đế chuyển sang kế sách cầu hoà"],[4,226470222,226470222,"Ma Hoàng dùng dược khống chế hạ mật lệnh ám sát Đường Vũ Lân"],[5,226470222,226470222,"Ba hạm đội mẫu hạm Liên Bang âm thầm áp sát Tinh La"],[6,226470222,226470222,"Hồn đoán cực hạn hoàn thành đúc nên đấu khải Long Nguyệt Ngữ"],[7,226470223,226470223,"Trước trận chiến cuối xác định đường về gác lại chuyện thắng thua"],[8,226470223,226470223,"Hai mươi tám kích mãnh liệt khó lòng lay chuyển tứ tự đấu khải"],[9,226470223,226470223,"Khí huyết lĩnh vực bức lui tứ tự đấu khải chịu thêm oanh kích"],[10,226470223,226470223,"Phá tan lĩnh vực của Ân Từ toàn thắng Ngũ Thần Chi Quyết"],[11,226470223,226470223,"Mở tiệc mừng đại thắng Ngũ Thần Bản Thể Tiên Thiên Công rốt cuộc đại thành"],[12,226470224,226470224,"Đái Thiên Linh chuẩn y kế hoạch viện khoa học trợ giúp giữ người"]]],["Ngũ Thần Chi Quyết · Màn 6: Giữ ước giao hàng, vào cung tiễn biệt",226470224,226470225,[[1,226470224,226470224,"Thực hiện hiệp ước bàn giao hàng hoá vào cung dự tiệc tiễn biệt"],[2,226470224,226470224,"Vụ nổ trên phố dẫn xuất Minh Vương lĩnh vực khiến Hồ Kiệt bị thương"],[3,226470224,226470224,"Ân Từ hoá thân Thánh Long cứu giá thần cách chấn nhiếp Cáp Lạc Tát"],[4,226470224,226470224,"Phóng thương thôn phệ tử kỵ chọc giận Minh Vương Đấu La"],[5,226470224,226470224,"Thánh Thần Thế Thân đỡ đòn nghênh đón nghĩa mẫu đẩy lui Minh Vương"],[6,226470224,226470224,"Nhã Lỵ giải thích cảnh giới Chuẩn Thần lo âu trước thế lực tà giáo"],[7,226470224,226470224,"Bị hạ dược chuyển tới tẩm cung kiên quyết cự tuyệt tiếp cận"],[8,226470224,226470225,"Một đêm giao hoà ánh sáng cửu thải gột rửa thân thể"],[9,226470225,226470225,"Rừng công viên lại chia ly Đường Vũ Lân ngưng tụ song hồn hạch"],[10,226470225,226470225,"Thẳng thắn giãi bày với nghĩa mẫu gỡ bỏ mọi nghi ngờ tình cảm"]]],["Về biển phục viện · Màn 1: Rời Tinh La sớm, về bằng tàu ngầm",226470225,226470225,[[1,226470225,226470225,"Rời Tinh La trước kỳ hạn trở về bằng tàu ngầm"],[2,226470225,226470225,"Kế hoạch bất thành công chúa buông tay để người thương rời đi"],[3,226470225,226470225,"Đang lúc khổ tu trên đường về bỗng nghe còi báo động"],[4,226470225,226470225,"Tàu ngầm ẩn nấp phái Tạ Giải đi do thám hạm đội để báo tin"],[5,226470225,226470225,"Tận dụng địa hình đáy biển lặn sâu vào lớp bùn cát"],[6,226470225,226470225,"Hải Thần Tam Xoa Kích dẫn dắt đại dương do thám ba mẫu hạm từ xa"],[7,226470225,226470225,"Truyền tin làm lộ hành tung sóng chấn động đánh rơi xuống biển"],[8,226470225,226470225,"Băng Tuyết Chiến Thần vây bắt Tạ Giải nương theo sóng biển thoát hiểm"],[9,226470225,226470225,"Trần Tân Kiệt cự tuyệt viện cớ biển động thúc giục hạm đội tiến quân"],[10,226470225,226470225,"Tiếc thương sinh linh biển từ bỏ kích nổ dẫn động phong vân"],[11,226470225,226470225,"Thánh Linh Đấu La báo tin dữ giục Đái Thiên Linh khẩn cấp phòng bị"],[12,226470225,226470225,"Lôi Đằng nuốt chửng sấm sét đội hình chiến hạm chật vật chống đỡ"]]],["Về biển phục viện · Màn 2: Hoàn của cha phong lôi, cửu hoàn thành thật",226470225,226470430,[[1,226470225,226470225,"Hoàn của cha phong ấn lôi đình Đường Vũ Lân đúc thành cửu hoàn"],[2,226470225,226470226,"Nương sóng trở về tàu ngầm lúc tỉnh lại định phong hào"],[3,226470225,226470225,"Đái Thiên Linh trấn thủ bờ biển từ chối thử nghiệm đốc thúc bố phòng"],[4,226470301,226470301,"Trồi lên mặt biển lần đầu thi triển hồn kỹ Sâm La Lôi Ngục"],[5,226470301,226470301,"Roi sét xé toạc hư không gõ tỉnh Tạ Giải bông đùa"],[6,226470301,226470301,"Chỉ thủ trước đòn liên công mọi người đều ngộ ra chân thân"],[7,226470301,226470430,"Chuyến hải trình rèn luyện gian khổ đấu khải mọi người dần thành"],[8,226470302,226470302,"Một phát Định Trang Hồn Đạo Pháo Truy Hồn đẩy lui hạm đội trăm dặm"],[9,226470402,226470402,"Minh Kính Đấu La phát cảnh báo Tào Đức Trí triệt thoái khỏi Huyết Thần"]]],["Về biển phục viện · Màn 3: Nghị viện định tội, đóng cửa chặn cảng",226470403,226470603,[[1,226470403,226470502,"Nghị viện định tội đóng cửa Đường Môn và phong toả cảng biển"],[2,226470430,226470430,"Nghe tin chiến tranh chấm dứt nhưng lại mang danh phản quốc"],[3,226470503,226470503,"Về Đường Môn nhận lệnh chống lại sức ép bàn mưu phục hưng học viện"],[4,226470503,226470602,"Bí mật trù bị hơn một tháng dùng tinh thạch dưỡng hạt giống dưới hồ"],[5,226470504,226470504,"Đổi thần thoi lấy tàn hồn truyền thụ thuật dịch dung"],[6,226470603,226470603,"Giả trang Vân Minh giơ cao Kình Thiên Thương an ủi thân nhân"],[7,226470603,226470603,"Uy danh Vân Minh đẩy lui Truyền Linh Tháp học viên lại thấy trời cao"],[8,226470603,226470603,"Thiên Cổ Đông Phong bí mật liên lạc Quỷ Đế mưu toan phá huỷ học viện"],[9,226470603,226470603,"Vật tư vận chuyển đến hồ trung tá quân đội chặn đường ngăn cản"],[10,226470603,226470603,"Đốt khế ước đất rơi vào ống kính phóng viên buộc quân đội lui binh"]]],["Về biển phục viện · Màn 4: Nửa tháng dựng tráo, cựu học sinh tụ lực",226470603,226470703,[[1,226470603,226470618,"Nửa tháng dựng màn chắn bảo vệ cựu học sinh hội tụ góp sức"],[2,226470618,226470618,"Đêm đêm cung cấp năng lượng cho chín lá làm chậm mầm sống khô héo"],[3,226470619,226470619,"Quỷ Đế từ chối giúp Truyền Linh Tháp đi tìm viện binh hùng mạnh khác"],[4,226470619,226470619,"Lẻn vào rừng tìm tinh thạch rơi vào vòng vây Tứ Đại Hung Thú"],[5,226470619,226470619,"Đấu Chuyển Tinh Di hợp lực tấn công tạm thời áp chế ba hung thú"],[6,226470619,226470619,"Đế Thiên búng tay bẻ gãy đao mang toàn đội Sử Lai Khắc thất thế"],[7,226470619,226470619,"Hoàng Kim Tam Xoa Kích xé toạc hư không thoát khỏi rừng rậm"],[8,226470619,226470619,"Ngân Long Trảo che chở đồng bạn trấn áp Tứ Đại Hung Thú"],[9,226470619,226470620,"Bảy người báo tin mất tích bốn vị Cực Hạn Đấu La chờ đợi"],[10,226470619,226470703,"Thân phàm đi hết con đường dài vượt qua đợt khảo hạch đầu tiên"]]],["Ngân Long kén rể · Màn 1: Mượn nghi thức truyền kế kén rể",226470625,226470726,[[1,226470625,226470625,"Mượn cớ nghi thức công khai hiến kế tổ chức đại hội chiêu thân"],[2,226470626,226470626,"Thiên Cổ Trượng Đình dâng kế ngấm ngầm cài cắm sát cục"],[3,226470627,226470627,"Truyền Linh Tháp trao quyền hạn Cổ Nguyệt Na đồng ý đặt điều kiện"],[4,226470627,226470726,"Phần thưởng hậu hĩnh quy tụ quần anh tề tựu về Minh Đô"],[5,226470703,226470703,"Trở về học viện nhìn thấu cục diện vẫn quyết định tới dự hội"],[6,226470703,226470703,"Cáp Lạc Tát và Quỷ Đế mượn đại hội bí mật giam giữ đám đông"],[7,226470707,226470707,"Huyết Long Tiểu Đội từ biệt Đường Môn quay về quân đoàn"],[8,226470708,226470708,"Đường Vũ Lân dịch dung thành thiếu chủ Lam Điện vào Minh Đô"],[9,226470708,226470708,"Cổ Nguyệt Na né cái ôm của Trượng Đình một mình ngắm vảy rồng vàng"],[10,226470708,226470708,"Được phép lưu lại Minh Đô sư phụ Chấn Hoa truyền thụ Thiên Đoán"]]],["Ngân Long kén rể · Màn 2: Ba chuỳ làm mẫu, độ kiếp thiếu một",226470708,226470718,[[1,226470708,226470708,"Ba chuỳ rèn mẫu độ kiếp chỉ thiếu một tia lôi kiếp"],[2,226470708,226470708,"Lần đầu rèn Trầm Ngân tự mình dẫn động thất đại nguyên tố"],[3,226470708,226470708,"Ba khối kim loại vượt qua lôi kiếp lần đầu trở thành Thần Tượng"],[4,226470708,226470708,"Mạng lưới quan hệ ngầm xếp chín người lọt vào danh sách"],[5,226470718,226470718,"Ngọc Long Nguyệt vào sân chờ Ngân Long công chúa xuất hiện"],[6,226470718,226470718,"Giải thưởng thăng linh dịch giúp tháp củng cố thế độc quyền"],[7,226470718,226470718,"Đường Vũ Lân thi ba cửa điểm tối đa kết giao Lam Phật Tử"],[8,226470718,226470718,"Đường Vũ Lân giấu thực lực nhường Lam Phật Tử dẫn trước"],[9,226470718,226470718,"Đường Vũ Lân lái cơ giáp tam giác sấm sét bộc lộ tài năng"],[10,226470718,226470718,"Đường Vũ Lân vào Vạn Thú Đài tha mạng chim khổng lồ"]]],["Ngân Long kén rể · Màn 3: Hộ viên chấn rìu, nghiệm đài sinh tử",226470718,226470718,[[1,226470718,226470718,"Đường Vũ Lân bảo vệ vượn khổng lồ đánh lui Hồn Đấu La hỏa rìu"],[2,226470718,226470718,"Lam Phật Tử trúng độc hoa ăn thịt khiến hắc động phản phệ"],[3,226470718,226470718,"Đường Vũ Lân vung roi sấm sét hoá giải sư ngao hung hãn"],[4,226470718,226470718,"Đường Vũ Lân giải độc cứu mạng mới nhận ra Lam Phật Tử là nữ"],[5,226470718,226470718,"Hoá giải hiểu lầm hai người tiếp tục thủ hộ suốt ba canh giờ"],[6,226470718,226470718,"Đại Minh và Nhị Minh xuất hiện phá tan lôi ngục bên hồ cấm"],[7,226470718,226470718,"Lam Phật Tử chi viện bất thành cùng Đường Vũ Lân bị vây khốn"],[8,226470718,226470718,"Đường Vũ Lân nói tên thật vuốt bạc xé không gian đoạt người đi"],[9,226470718,226470718,"Đại Minh và Nhị Minh nghi ngờ huyết mạch chia nhau tìm tung tích"],[10,226470718,226470718,"Vờ quên chuyện cũ Đường Vũ Lân từ biệt Lam Phật Tử ngoài đài"]]],["Ngân Long kén rể · Màn 4: Hắc giáp diễn lại, được chứng nhận cấp tám",226470718,226470802,[[1,226470718,226470718,"Đường Vũ Lân điều khiển cơ giáp đen đạt chứng nhận cấp tám"],[2,226470718,226470718,"Rút bỏ bình phong bạc Cổ Nguyệt Na vẫn khuyên người yêu rời đi"],[3,226470719,226470719,"Nguyên Ân Dạ Huy áp sát dùng lốc xoáy đánh bại Bá Hỏa Đấu La"],[4,226470721,226470721,"Ngọc Long Nguyệt dùng lôi ngục áp chế đàn sói thắng trận mở màn"],[5,226470721,226470721,"Trận pháp ở thung lũng phương bắc mượn cuộc thi che đậy"],[6,226470721,226470801,"Hợp kim dẫn lôi kiếp Đường Vũ Lân toàn thắng bốn trận thăng cấp"],[7,226470801,226470801,"Thiên Cổ Đông Phong xin đổi kết quả xếp cường địch cùng bảng"],[8,226470802,226470802,"Lễ bốc thăm top 100 xếp các đối thủ mạnh rơi vào chung bảng"],[9,226470802,226470802,"Lam Phật Tử chặn đường Đường Vũ Lân bên ngoài lối đi sàn đấu"],[10,226470802,226470802,"Ba kim loại hoá thần Đường Vũ Lân vẫn truy cầu bảy kim loại"]]],["Ngân Long kén rể · Màn 5: Mở chiến tuần hoàn, thú đài thu khách",226470803,226470804,[[1,226470803,226470803,"Vòng đấu tuần hoàn khai chiến Vạn Thú Đài mở cửa đón khách"],[2,226470803,226470803,"Chưa kịp ăn thịt nướng Đường Vũ Lân vội tới điểm hẹn bên hồ"],[3,226470803,226470803,"Tộc nhân ép buộc bạn bè đồng lòng che chở Nguyên Ân Dạ Huy"],[4,226470803,226470803,"Đường Vũ Lân đỡ ba chiêu hộ bạn khải giáp nứt toác quyết không lùi"],[5,226470803,226470803,"Nguyên Ân Chấn Thiên nhận thua thu hồi dư lực của nắm đấm"],[6,226470803,226470803,"Hai ông cháu dựng màn cách âm vạch trần bí mật ác ma môn"],[7,226470803,226470803,"Hoãn phong ấn nửa năm hẹn ước trở về thăm phụ thân"],[8,226470804,226470804,"Ngộ đạo giữa làn sương mù Đường Vũ Lân tung Long Hoàng Phá"],[9,226470804,226470804,"Lam Phật Tử mang nước hộ thương Nhã Lỵ cải trang chữa trị căn nguyên"],[10,226470804,226470804,"Đàm đạo trong xe tìm lại tia hy vọng cho con trai"]]],["Ngân Long kén rể · Màn 6: Ba ngày trầm tư, thất thải vào biển",226470804,226470813,[[1,226470804,226470806,"Ba ngày trầm tư ánh sáng bảy màu hoà vào tinh thần hải"],[2,226470807,226470807,"Thu nạp linh hồn thú ngầm thêu dệt mạng lưới khống chế"],[3,226470808,226470808,"Tranh phong trong phòng nghỉ giận dữ bức lui Thiên Cổ Trượng Đình"],[4,226470808,226470808,"Roi sấm sét hoá thành cánh tay quất bay cơ giáp đen"],[5,226470808,226470808,"Chỉ điểm đao pháp xem côn pháp chiêu mộ nhân tài quân đội"],[6,226470808,226470808,"Chung kẻ thù nhưng chẳng chung đường đẫm lệ chia xa"],[7,226470808,226470810,"Ký ức bi thương ngưng tụ giúp tâm cảnh phản phác quy chân"],[8,226470813,226470813,"Lời thiện ý bị khước từ lốc xoáy tức giận lại bùng phát"],[9,226470813,226470813,"Dùng cấm thuật đảo ngược thời gian tức khắc bắt gọn hoàng sa"],[10,226470813,226470813,"Bị chất vấn trên đầu phố Đường Vũ Lân bị Nhị Minh bắt đi"]]],["Ngân Long kén rể · Màn 7: Thần kích nhớ bóng, chứng thân nhận nhau",226470813,226470919,[[1,226470813,226470813,"Ảo ảnh Thần kích minh chứng huyết thống hai bên tương nhận"],[2,226470813,226470813,"Chú cháu kể chuyện năm xưa mất liên lạc với thần giới"],[3,226470813,226470813,"Dòng họ Nguyên Ân gợi mở phương pháp chặt đứt ác ma môn"],[4,226470813,226470813,"Nhìn hình bóng mẹ và chị gái Đường Vũ Lân rớt nước mắt"],[5,226470813,226470813,"Ngộ ra lực lượng từ song cầu Nguyên Ân Dạ Huy áp đảo thắng lợi"],[6,226470813,226470813,"Tiết lộ thân phận tổ tiên trong xe xác nhận quan hệ huyết mạch"],[7,226470813,226470813,"Nhị Minh tán thành đôi lứa hẹn về gia tộc chữa trị phụ thân"],[8,226470813,226470919,"Hơn một tháng khổ luyện rèn đúc toàn thắng tám trận chờ chung kết"],[9,226470815,226470815,"Tháp chủ trù tính lập học viện tranh giành nguồn học sinh"]]],["Ngân Long kén rể · Màn 8: Vòng cuối phá bài, Long Hoàng đả thương địch",226470913,226470920,[[1,226470913,226470913,"Mượn cường giả hệ lôi mô phỏng đối chiến chuẩn bị đại đấu"],[2,226470919,226470919,"Mượn Nhiếp Hồn Bài làm lá bài tẩy chuẩn bị đoạt mạng"],[3,226470920,226470920,"Vòng cuối thu hút vạn người ngầm chuẩn bị kế hoạch phản kích"],[4,226470920,226470920,"Chống đỡ thế côn hấp thu pháp tắc khoác khải giáp tiếp chiến"],[5,226470920,226470920,"Ngàn rồng hưởng ứng triệu hoán phá tà khí tước đi long linh"],[6,226470920,226470920,"Nhiếp Hồn Bài sát phạt bị Hoàng Kim Tam Xoa Kích chém tan"],[7,226470920,226470920,"Trải qua một năm cô tịch nơi kim giới hoàn thành khảo hạch"],[8,226470920,226470920,"Long Hoàng Trảm phá tan trường côn đả thương cả hai ông cháu"],[9,226470920,226470920,"Song Cực Hạn đón xe bảo hộ Đường Vũ Lân đang cạn kiệt tinh thần"],[10,226470920,226470920,"An ủi bên giường bệnh Cổ Nguyệt Na hướng tâm về táng long"]]],["Ngân Long kén rể · Màn 9: Lệ rồng thông linh, nhận gửi gắm phục tộc",226470920,226470925,[[1,226470920,226470921,"Nước mắt rồng thông linh nhận lời uỷ thác phục hưng long tộc"],[2,226470921,226470923,"Truy lùng vô vọng Truyền Linh Tháp giăng lưới hòng đoạt thần kích"],[3,226470924,226470924,"Lộ diện vào sân Lam Phật Tử dâng hạt châu xanh cầu chọn"],[4,226470924,226470924,"Tám người xin rút lui lộ rõ thân phận Sử Lai Khắc và Đường Môn"],[5,226470924,226470924,"Tặng thần giáp cho người yêu Đường Vũ Lân cởi mặt nạ cầu hôn"],[6,226470924,226470924,"Bảy nguyên tố phong toả bầu trời đại chiến tình yêu nhận thất bại"],[7,226470924,226470924,"Cổ Nguyệt Na chọn Lam Phật Tử ngắt sóng truyền hình tạo vòng vây"],[8,226470924,226470924,"Cựu sinh viên Sử Lai Khắc hưởng ứng Trần Tân Kiệt hạ lệnh thả người"],[9,226470925,226470925,"Tỉnh lại thấu hiểu tâm ý nhưng vẫn nặng lòng vì sứ mệnh"],[10,226470925,226470925,"Ba bên lên tiếng ủng hộ nhưng tội danh vẫn chưa được xoá bỏ"]]],["Ma tai Thái Thản · Màn 1: Trù tính phòng hồ, chia đường rời Minh Đô",226470925,226470930,[[1,226470925,226470925,"Trù tính phòng ngự hồ Hải Thần chia đường rời khỏi Minh Đô"],[2,226470926,226470926,"Về quê vào từ đường Nhị Minh nhận tổ quy tông"],[3,226470926,226470926,"Xem gia phả giải toả hiểu lầm cùng bàn mưu dụ diệt ác ma"],[4,226470926,226470927,"Tinh huyết kích phát tiềm năng Nguyên Ân Chấn Thiên đột phá Chuẩn Bán Thần"],[5,226470927,226470927,"Hoá giải phong ấn giúp phụ thân gia đình máu mủ trùng phùng"],[6,226470930,226470930,"Đôi bạn phối hợp liên thủ thất bại trước Định Phong Ba"],[7,226470930,226470930,"Thần Tượng lộ diện lấy đấu khải mời chào danh sư"],[8,226470930,226470930,"Quyền ý nhập kim loại thanh lọc lôi kiếp tặng cho tổ phụ"],[9,226470930,226470930,"Cả tộc chuyển đến Sử Lai Khắc cùng nhau xây dựng học viện mới"]]],["Ma tai Thái Thản · Màn 2: Huyết chủng hộ linh, bày sẵn dụ sát",226470930,226471001,[[1,226470930,226470930,"Huyết chủng bảo vệ tâm linh bố trí sẵn cạm bẫy dụ sát ác ma"],[2,226471001,226471001,"Chín hồn hoàn dẫn dụ mở cổng nghênh đón đại ác ma quân"],[3,226471001,226471001,"Bão vàng thánh quang huỷ diệt giáng đòn nặng nề lên quân đoàn ác ma"],[4,226471001,226471001,"Hoàng Kim Long Thương dẫn sinh mệnh liều mạng bảo hộ cổ thụ"],[5,226471001,226471001,"Khoá hồ tiếp nhận dòng sinh mệnh Sinh Mệnh Cổ Thụ hồi sinh"],[6,226471001,226471001,"Chặt đứt đuôi ma phá vỡ trận pháp đại ác ma quân kêu cứu"],[7,226471001,226471001,"Ba đại Thái Thản hợp lực tiêu diệt ác ma quân"],[8,226471001,226471001,"Phong ấn tầng mười bốn bị phá Kim Long Vương cướp đoạt thân thể"],[9,226471001,226471001,"Thần kích của cha trấn áp cuồng loạn củng cố lại phong ấn"]]],["Ma tai Thái Thản · Màn 3: Long văn bản nguyên, tấn thăng Siêu Đấu",226471001,226471109,[[1,226471001,226471001,"Ngộ long văn bản nguyên Đường Vũ Lân tấn thăng Siêu Cấp Đấu La"],[2,226471004,226471004,"Cắt đứt liên hệ chia đuôi ác ma từ biệt gia tộc trở về học viện"],[3,226471004,226471103,"Đứng đài rèn củng cố cảnh giới chuẩn bị đấu khải đón giảng viên"],[4,226471004,226471005,"Tạo tròng mắt tím giả Cổ Nguyệt Na xoa dịu nghi ngờ của tháp"],[5,226471005,226471005,"Dời đến Hải Thần Các Sinh Mệnh Cổ Thụ giúp kéo dài sinh mệnh"],[6,226471008,226471008,"Bàn bạc đón bảy lão ma về bổ sung lực lượng giảng dạy"],[7,226471009,226471009,"Trồng bảy kỳ thảo xuống hồ nhận lệnh khai mở tiểu thế giới"],[8,226471009,226471009,"Tám cường giả sáng lập thế giới thất thánh tiến vào Thâm Uyên"],[9,226471107,226471107,"Lăng Tử Thần lấy thân nối lõi năng lượng cứu sống nghìn nhà khoa học"],[10,226471108,226471108,"Huấn luyện ảo cảnh bảy lão ma bạn cũ nảy sinh tình cảm để lại vết thương"],[11,226471109,226471109,"Mời lão ma vào Các định ra sách lược đối đầu trực diện"]]],["Song viện tranh phong · Màn 1: Thưởng hậu chiêu sinh, ngầm bày phong áp",226471116,226471202,[[1,226471116,226471116,"Treo thưởng lớn chiêu sinh Truyền Linh Tháp ngầm đặt phong toả chèn ép"],[2,226471122,226471122,"Theo dấu vết cũ hỏi Mang Thiên tìm kiếm hành tung Đường Tư Nhiên"],[3,226471125,226471125,"Xoá bỏ hận thù nhận người thân Đồng Vũ từ bỏ cái chết ở lại viện"],[4,226471129,226471129,"Nghị viện thị uy Truyền Linh Tháp mời Thiên Cổ Thanh Phong xuất sơn"],[5,226471202,226471202,"Truyền Linh Tháp kéo khách trước cổng trường dùng truyền thông gây sức ép"],[6,226471202,226471202,"Sử Lai Khắc dựng cổng giả đi trước tuyển chọn quái vật"],[7,226471202,226471202,"Lưới điện đánh rơi cơ giáp thần cấp tước bỏ trang bị đuổi khách"],[8,226471202,226471202,"Một quyền đấu khải bốn chữ đánh lui hàng loạt cơ giáp"],[9,226471202,226471202,"Thiên Cổ Đông Phong kéo đến trước cổng định ra tám trận cá cược"]]],["Song viện tranh phong · Màn 2: Dương Mộc tam điệp, chém thắng Thị Huyết",226471202,226471202,[[1,226471202,226471202,"Lam Mộc Tử dùng Dương Mộc tam điệp trảm chém thắng Thị Huyết Đấu La"],[2,226471202,226471202,"Tiếng huân áp sát Đường Âm Mộng bại trận trước lĩnh vực tinh thần"],[3,226471202,226471202,"Hai Cực Hạn Đấu La mỗi bên giành một trận nhường điểm"],[4,226471202,226471202,"Khải giáp sống ôm chặt kẻ địch Từ Lạp Trí hấp hơi đánh bại Quyền Hoàng"],[5,226471202,226471202,"Tinh Hà vây khốn ma nữ Diệp Tinh Lan bại trận trước thần bồng"],[6,226471202,226471202,"Lão gác cổng chủ động nhận thua đổi lấy việc loại bỏ Tháp chủ"],[7,226471202,226471202,"A Như Hằng cùng Tư Mã Kim Trì lật kèo trước Bạch gia tỷ muội"],[8,226471202,226471202,"Đường Vũ Lân phá hàn vận buộc Thiên Cổ Thanh Phong nhận thua"],[9,226471202,226471202,"Bỏ qua đấu đôi, hai bên thăng không chuẩn bị đoàn chiến"]]],["Song viện tranh phong · Màn 3: Cứng đỡ chuẩn thần, cổ thụ hộ trả",226471202,226471204,[[1,226471202,226471202,"Đường Vũ Lân ngạnh kháng chuẩn thần được Sinh Mệnh Cổ Thụ bảo vệ"],[2,226471202,226471202,"Năm vị cực hạn lộ diện ép Truyền Linh Tháp phải lui quân"],[3,226471202,226471202,"Ảo cảnh rèn tâm khiến thí sinh chuyển sang thi Sử Lai Khắc"],[4,226471202,226471202,"Khảo hạch tâm tính đạt hiệu quả rồi đóng cửa thu dọn"],[5,226471202,226471202,"Trăm tân sinh nhập học, tiệc mừng giải toả gánh nặng"],[6,226471202,226471202,"Ép hồn lực tích tụ hạch tâm gia cố bốn đạo phong ấn"],[7,226471203,226471203,"Chín tiếng chuông khai giảng tuyên thệ bảo vệ học viên"],[8,226471204,226471204,"Đơn xin phục danh của Đường Môn chịu sức ép nghị hội"]]],["Chiến điện đoạt pháo · Màn 1: Quyết lấy thiên quốc, liên Đường trù viện",226471204,226471228,[[1,226471204,226471204,"Quyết đoạt Vĩnh Hằng Thiên Quốc liên hệ Đường Môn tìm viện trợ"],[2,226471205,226471207,"Thu thập tin tức và rèn luyện kỹ năng tiềm hành"],[3,226471205,226471205,"Hứa Tiểu Ngôn ngắm sao đột phá được Long lão kiểm tra khống chế"],[4,226471207,226471207,"Lăng Tử Thần nghe chuyện bom liền nguôi giận đòi đi cùng"],[5,226471207,226471207,"Thử chiến thần cấp cơ giáp, ôm mâu bảo vệ học viên"],[6,226471207,226471207,"Thoả thuận chiến sự truyền về mới hay sự hi sinh"],[7,226471207,226471228,"Chờ tin hăm mốt ngày, Long lão khởi hành đi Bắc Hải"],[8,226471209,226471209,"Thiếu vắng nhân tài đỉnh cao khiến tháp chủ hạ lệnh phong toả"],[9,226471227,226471227,"Giá cao thúc giục mười lần, Minh Đế chuẩn bị mai phục"],[10,226471228,226471228,"Đưa Lăng Tử Thần gặp Tào Đức Trí bàn kế xông vào Chiến Thần Điện"],[11,226471228,226471228,"Minh vực vây đường, Lăng Tử Thần dốc sức cứu viện"]]],["Chiến điện đoạt pháo · Màn 2: Kiếp lôi tẩy tử, kích khống thoát vây",226471228,226480105,[[1,226471228,226471228,"Kiếp lôi gột rửa tử khí, dùng kích khống chế thoát vây"],[2,226471228,226471228,"Mượn thân thần kích chứng kiến phụ thân giao chiến thần cấp"],[3,226471228,226480103,"Thu hoạch ấn ký trở về, hạ trại dưới chân Tây Sơn"],[4,226471229,226471229,"Trên tàu hỏa hỏi tin tức hé lộ ân oán xưa kia"],[5,226471230,226471230,"Nghe tin về con liền huỷ ước, đến Sử Lai Khắc tương kế tựu kế"],[6,226471231,226471231,"Sàng lọc hồ sơ quân vụ chọn trúng Thẩm Tinh"],[7,226480102,226480102,"Dung hợp bí pháp giúp Kim Thân đột phá tấn giai"],[8,226480103,226480103,"Chị gái thúc giục hẹn gặp, Thẩm Tinh tới dự tiệc"],[9,226480103,226480103,"Thay thế dự tiệc gây sức ép đổi lấy ba món ân tình"],[10,226480103,226480105,"Nghe lén hai ngày rồi cải trang trà trộn vào quân doanh"],[11,226480104,226480104,"Rèn trước Thủ Tinh bảo hộ Thức Thần Hồn Sư Từ Lạp Trí"]]],["Chiến điện đoạt pháo · Màn 3: Quyền lui binh lính, mượn loạn thoát thân",226480105,226480105,[[1,226480105,226480105,"Đấm lui đám lính côn đồ, mượn hỗn loạn thoát thân"],[2,226480105,226480105,"Sấm sét cản cơ giáp truy kích, đẩy cửa vào Chiến Thần Điện"],[3,226480105,226480105,"Thời Không Xuyên Thứ lập công đầu đánh bại Lôi Viêm Đấu La"],[4,226480105,226480105,"Toàn thân bọc giáp khoá nhảy, lồng hấp lại giành chiến thắng"],[5,226480105,226480105,"Kiên quyết dùng Tinh Vẫn hoá kén cầu kiếm đạo"],[6,226480105,226480105,"Đôi cánh né trọng chuỳ, dùng thánh hỏa khắc chế kịch độc"],[7,226480105,226480105,"Kim Thân áp chế Hạo Nhật, giữ thể diện xử hoà"],[8,226480105,226480105,"Ba lời cầu hôn khiến Hải Đường Đấu La gật đầu đồng ý"],[9,226480105,226480105,"Ước chiến năm người cùng lên bục đi xuống dưới"],[10,226480105,226480105,"Thám thính chiến trường trảm xà và ghi nhớ truyền tống trận"]]],["Chiến điện đoạt pháo · Màn 4: Bốn giáp đánh cược hai trăm tấn vàng",226480105,226480105,[[1,226480105,226480105,"Cược bốn bộ đấu khải lấy hai trăm tấn kim loại quý"],[2,226480105,226480105,"Song linh quét rừng, Trảm Thần Pháp Đao trảm cự long"],[3,226480105,226480105,"Tiếng ma cầm phá phòng ngự khiến Lăng Tử Thần bị loại"],[4,226480105,226480105,"Việt Thiên Thần Thương áp chế, ngộ thần ý sáng tạo chiêu mới"],[5,226480105,226480105,"Tinh Di tách song kiếm, Thái Thản dốc sức bảo vệ doanh địa"],[6,226480105,226480105,"Trận chiến hoà khép lại, mọi người rơi xuống dòng sông ngầm"],[7,226480105,226480105,"Thần kích rẽ xoáy nước, bước bậc thang vượt sông ngầm"],[8,226480105,226480105,"Hỏa nhân đình chiến khẩn cầu tìm kiếm cố hương"],[9,226480105,226480105,"Hỏa Thiên kể thảm hoạ khiến những kẻ tha hương cùng bi thương"],[10,226480105,226480105,"Nhận hỏa liên hứa giúp đỡ, Hỏa tộc nhường đường đi tiếp"]]],["Chiến điện đoạt pháo · Màn 5: Mười tám động thiên, tháp địch mai phục",226480105,226480407,[[1,226480105,226480105,"Mười tám động thiên bị cường giả Truyền Linh Tháp mai phục"],[2,226480105,226480105,"Lật ngược thế cờ đoạt bom, Hãn Hải Đấu La rời điện"],[3,226480105,226480105,"Đoạt được bom thật, hai vị cực hạn áp sát Truyền Linh Tháp"],[4,226480105,226480105,"Kiếm Thần phá kén, ôm lấy Tinh Lan cùng bước về"],[5,226480105,226480404,"Cắt đứt liên lạc về học viện, ba tháng quét sân"],[6,226480105,226480204,"Bế quan dung hợp bí pháp, dựng thành khung giá năm cấm"],[7,226480105,226480204,"Nghiên cứu quả đạn gỡ nút thắt, giải pháp mới chế đấu khải"],[8,226480108,226480407,"Từ chức soái ngăn chiến tranh, cải tổ bầu cử phục danh Đường Môn"],[9,226480108,226480108,"Từ chức giao phó gia tộc, che chở con trai nắm quyền quân đội"],[10,226480204,226480403,"Lửa thanh tẩy bảy khối kim loại, đổi thứ tự dung đoán"],[11,226480403,226480403,"Chị em nói rõ mọi chuyện, trả lại quyền lựa chọn cho em gái"]]],["Chiến điện đoạt pháo · Màn 6: Vạn chuỳ tự nhiên, thiên đoán sinh linh",226480403,226480704,[[1,226480403,226480403,"Vạn chuỳ thuận tự nhiên, thiên đoán ban sinh linh"],[2,226480403,226480403,"Năm cấm độ kiếp, thần giáp nhận Đường Vũ Lân làm chủ"],[3,226480403,226480403,"Bế quan ra khỏi tháp, nghe báo cáo về Vạn Thú Đài"],[4,226480403,226480403,"Mặc Lam hỏi về mối thù, các chủ hoãn lời hứa hẹn"],[5,226480403,226480403,"Khai khống quân bị để đè nén lòng người ly tán"],[6,226480403,226480403,"Quỷ Đế chiêu hàng khiến tháp chủ kinh nghi bất định"],[7,226480403,226480403,"Huyết tế che trời, đất Cực Bắc mở ra khe nứt"],[8,226480403,226480704,"Tiềm tu luyện thành đấu khải, thành phố bên hồ hồi sinh"],[9,226480404,226480404,"Buổi sáng chạy bộ khuyên hoà, đôi tình nhân cũ chưa nguôi ngoai"],[10,226480404,226480404,"Uống thanh trà bàn ân oán, Long Dạ Nguyệt bất lực bối rối"],[11,226480413,226480413,"Sáu vị đế vương hộ trận, đều ngầm ấp ủ kế tạo thần"]]],["Chiến điện đoạt pháo · Màn 7: Nữ khuyên dừng giết, Ma Hoàng tát tai",226480413,226480707,[[1,226480413,226480413,"Con gái khuyên dừng giết chóc liền bị Ma Hoàng tát tai"],[2,226480503,226480503,"Hợp tác lập viện nghiên cứu, mở ra hướng đi khoa học mới"],[3,226480518,226480518,"Bản Thể Tông dời về thành, cùng bảo vệ nối tiếp truyền thừa"],[4,226480606,226480705,"Bói được một tia hi vọng liền đuổi con giữ lại huyết mạch"],[5,226480703,226480703,"Bàn kế kháng cự vực sâu, Thiên Cổ Thanh Phong từ chối thoái ẩn"],[6,226480704,226480704,"Giơ thương làm chứng, Hải Thần Các họp bàn báo thù"],[7,226480704,226480704,"Đôi tình nhân cũ hoá giải oán hận, hẹn nhau nơi tiền tuyến"],[8,226480705,226480707,"Hịch văn truyền khắp đại lục, từ chối sứ giả xuất thành"]]],["Huyết chiến Cực Bắc · Màn 1: Uy áp mở đường, hai cấm phá đông",226480707,226480717,[[1,226480707,226480707,"Dùng uy áp mở đường, hai thức cấm kỹ đánh bại Thiên Cổ Đông Phong"],[2,226480707,226480707,"Nhà Thiên Cổ nhận thua, cầu xin tha mạng cho con cháu"],[3,226480707,226480707,"Cấp báo vực sâu Cực Bắc, tạm gác lại thù riêng"],[4,226480707,226480707,"Nén nước mắt rút quân, Truyền Linh Tháp hứa viện trợ phía bắc"],[5,226480707,226480707,"Hải Thần Các bàn viện trợ, bốn vị cực hạn bảo vệ kình thương"],[6,226480708,226480708,"Sư đoàn đầu tiên bị diệt, năm phòng tuyến khẩn cấp cố thủ"],[7,226480708,226480717,"Hai nước hưởng ứng chi viện, hạm đội ngày đêm vượt biển"],[8,226480709,226480709,"Rìu bổ núi giặc, Linh Đang tập kích quân trưởng"],[9,226480709,226480709,"Năm viện binh cứu Quách Trấn Phong, thánh quang thủ trận"],[10,226480709,226480709,"Trồng cây con Sinh Mệnh dụ dỗ triều thú rồi cắn nuốt ngược"],[11,226480709,226480710,"Thả dù lập trận địa, Hắc Đế cất lời chiêu hàng"]]],["Huyết chiến Cực Bắc · Màn 2: Thánh vũ phủ trận, ba chuẩn lui triều",226480710,226480716,[[1,226480710,226480710,"Thánh vũ phủ khắp trận địa, ba vị chuẩn thần đẩy lui triều dâng"],[2,226480710,226480711,"Pháo kích truy đuổi tàn quân, cây con hồi phục sinh lực"],[3,226480711,226480711,"Dư soái thử quyền lực, cự tuyệt việc quân đội đòi thương"],[4,226480711,226480711,"Long thương nuốt cạn Lễ Tán, bàn chuyện bồi thường đấu khải"],[5,226480711,226480711,"Bàn việc phong toả miệng vực mới, hối thúc quân đội tập kết"],[6,226480711,226480711,"Tiến về bắc từ chối khuyên can, Ngân Long Vương tự mình quyết định"],[7,226480715,226480715,"Ngân thương thôn phệ vực sâu, thăm dò rõ miệng vực khổng lồ"],[8,226480716,226480716,"Bảy quân đoàn tụ họp, khen thưởng Quân đoàn Phương Bắc"],[9,226480716,226480716,"Song thương tranh quyền nòng cốt, Trần Tân Kiệt trấn áp hội nghị"],[10,226480716,226480716,"Song thương chia hai hướng hành động, đôi bên đều ôm lòng cảnh giác"],[11,226480716,226480716,"Huyết Long quy đội, chia nhau canh giữ cây con"],[12,226480716,226480716,"Ôm từ biệt người thầm thương trộm nhớ, vẫn khó lòng buông bỏ"]]],["Huyết chiến Cực Bắc · Màn 3: Hỏa trinh át chủ bài chết hết, bầy ong",226480717,226480718,[[1,226480717,226480717,"Đội trinh sát hỏa lực át chủ bài bị bầy ong tiêu diệt"],[2,226480717,226480717,"Kim Thân xông qua bầy ong, chỉ điểm mục tiêu khai pháo"],[3,226480717,226480717,"Huyết Hà Đại Trận phủ xuống, hai vị anh hùng rơi vào hiểm cảnh"],[4,226480717,226480717,"Viện trợ trong bóng tối mở lối, hai anh hùng thoát trận"],[5,226480717,226480717,"Chân tướng oán trận khơi dậy mối thù hằn xưa cũ"],[6,226480717,226480717,"Giao ra Vĩnh Hằng Thiên Quốc, về hồ chứng kiến sự hồi sinh"],[7,226480717,226480717,"Tiếc viên đạn khóc nức nở, đổi lấy máu để cùng đi"],[8,226480717,226480717,"Giấu kín cơ thể nhân bản, lắp ráp mang theo đạn pháo"],[9,226480717,226480717,"Cải tạo đạn để khống chế uy lực, bí mật tiết lộ tình hình nguy hiểm"],[10,226480718,226480718,"Pháo kích áp chế suốt một ngày, quân đội Tháp mưu toan trục lợi"],[11,226480718,226480718,"Huyết Hà dời về trận địa phía tây, thúc giục khai chiến"]]],["Huyết chiến Cực Bắc · Màn 4: Lôi thương thánh vũ chỉ đổi được tạm hoãn",226480718,226480718,[[1,226480718,226480718,"Lôi thương cùng thánh vũ chỉ đổi lấy được sự tạm hoãn"],[2,226480718,226480718,"Giả vờ rút lui để ép cung, ngược lại mở toang kẽ hở cho địch"],[3,226480718,226480718,"Ngân Long Vương trấn giữ quân ngũ, Thiên Cổ Điệt Đình nghênh chiến Quỷ Đế"],[4,226480718,226480718,"Đế Thiên đẩy lui Liêm Đế phá vỡ khoá không gian"],[5,226480718,226480718,"Linh Đế nhiếp hồn bị Cổ Nguyệt Na phản chế"],[6,226480718,226480718,"Song long hội ngộ đẩy lui địch khiến Trượng Đình đau lòng"],[7,226480718,226480718,"Thiên Cổ Đông Phong thoái vị nhường Cổ Nguyệt Na chưởng quản Truyền Linh Tháp"],[8,226480718,226480718,"Đổng Tử An nhận tội tử thủ âm thầm chuẩn bị phản công"],[9,226480718,226480718,"Lăng Tử Thần bắn đại pháo Vĩnh Hằng phá tan huyết hà"],[10,226480718,226480718,"Đường Vũ Lân cứu Lăng Tử Thần tiếp tục nã pháo dọn sạch chiến trường"],[11,226480718,226480718,"Lăng Tử Thần giải thích cơ chế cường giả nhân tạo"]]],["Huyết chiến Cực Bắc · Màn 5: Ngân Kim ôm nhau, tam hạch phá cực",226480718,226480802,[[1,226480718,226480718,"Đường Vũ Lân ôm Cổ Nguyệt Na ngưng tụ tam hạch phá cực"],[2,226480718,226480720,"Thâm Uyên thông đạo biến mất tìm kiếm ba ngày bặt vô âm tín"],[3,226480720,226480802,"Gia cố phòng tuyến nghiên cứu lại định đoạt thưởng phạt"],[4,226480801,226480801,"Đường Tam và Tiểu Vũ lưu ảnh gửi con trai mong ngày trùng phùng"],[5,226480802,226480802,"Để lại cường giả đưa Lăng Tử Thần về học viện bảo toàn tính mạng"],[6,226480802,226480802,"Đường Vũ Lân gọi điện cho Cổ Nguyệt Na hứa hẹn tương lai"],[7,226480802,226480802,"Cổ Nguyệt Na từ chối Trượng Đình triệu Đế Thiên mưu tính cho hồn thú"],[8,226480802,226480802,"Đường Vũ Lân chịu trọng lực chìm xuống biển vượt qua phong ấn"],[9,226480802,226480802,"Bốn mươi chín ngày thuỷ triều tôi luyện rèn giũa thân tâm"],[10,226480802,226480802,"Đường Vũ Lân hồi phục cùng công chúa vây giết Tà Ma Hổ Kình Vương"]]],["Huyết chiến Cực Bắc · Màn 6: Thăng hoàn được cốt, cầu băng lưu ước",226480802,226480802,[[1,226480802,226480802,"Đường Vũ Lân thăng cấp hồn hoàn nhận hồn cốt lưu lại ước hẹn cầu băng"],[2,226480802,226480802,"Công chúa Ma Hồn Đại Bạch Sa về biển bàng hoàng thấy mẫu tộc bị diệt"],[3,226480802,226480802,"Thần huyết thức tỉnh mở phong ấn mười lăm đạt tới Thần Nguyên"],[4,226480802,226480802,"Cổ Nguyệt Na phát cảnh báo liên quân khẩn trương chuẩn bị chiến đấu"],[5,226480802,226480802,"Đường Vũ Lân gặp ảo ảnh cha mẹ nghe dặn dò giữ vững bản tâm"],[6,226480802,226480802,"Giao đấu ngộ ra chân lý cha con ôm từ biệt mở chung khảo"],[7,226480802,226480802,"Ma Hoàng hoá kình ép hạm đội Trần Tân Kiệt kịp thời tiếp viện"],[8,226480802,226480802,"Thâm Uyên tập kích hai đầu Sử Lai Khắc cùng Đường Môn hợp quân"],[9,226480802,226480802,"Lăng Tử Thần giấu chuyện thọ mệnh tiếp tục lưu trữ tư liệu nghiên cứu"],[10,226480802,226480802,"Linh Đế rít gào phá trận Quan Nguyệt dẫn Chiến Thần Điện phân tán địch"]]],["Huyết chiến Cực Bắc · Màn 7: Tam long nuốt quân, phá kế tiêu hao",226480802,226480802,[[1,226480802,226480802,"Ba đại Linh Long Vương nuốt quân phá kế sách tiêu hao"],[2,226480802,226480802,"Cơ giáp Đường Môn giải vây Hứa Tiểu Ngôn dẫn tinh quang làm loạn địch"],[3,226480802,226480802,"Sóng thứ thanh lần đầu thử nghiệm quét sạch Phong tộc giữ vững phòng tuyến"],[4,226480802,226480802,"Trần Tân Kiệt thiêu đốt tính mạng một mình chống lại chân thần Ma Hoàng"],[5,226480802,226480802,"Nhã Lỵ ổn định chiến trường Lục Quái hợp lực khoá chặt tam long"],[6,226480802,226480802,"Thâm Uyên Ma Khôi đoạt không chiến làm suy yếu dàn chiến cơ"],[7,226480802,226480802,"Trương Huyễn Vân dùng gương che chắn liên quân đẩy lui Ma Khôi"],[8,226480802,226480802,"Trần Tân Kiệt đả thương Ma Hoàng cùng Long Dạ Nguyệt tuẫn tình"],[9,226480802,226480802,"Đường Vũ Lân mang thần kích trở về một mình nghênh chiến Ma Hoàng"],[10,226480802,226480802,"Cổ Nguyệt Na đoạt lĩnh vực tiêu diệt toàn bộ tộc Linh Long"]]],["Huyết chiến Cực Bắc · Màn 8: Ma kiếm giết chị, song phượng cùng vẫn",226480802,226480802,[[1,226480802,226480802,"Lãnh Vũ Lai đâm chết chị gái hai nữ phượng hoàng cùng vẫn lạc"],[2,226480802,226480802,"Cổ Nguyệt Na ngăn Minh Đế đánh nuốt sáu vị Thâm Uyên Vương"],[3,226480802,226480802,"Vũ Trường Không đóng băng độc thích trảm Hắc Ám Phong Điểu"],[4,226480802,226480802,"Tang Hâm dùng tình vực loạn phách Tào Đức Trí kiếm tâm cản Quỷ Đế"],[5,226480802,226480802,"Ma Hoàng ngừng chiến nhận ra Đường Vũ Lân là con trai Đường Tam"],[6,226480802,226480802,"Ma Hoàng đặt cược ba trận sinh tử ép liên quân quyết nghị"],[7,226480802,226480802,"Bàn việc đánh cược dưới Sinh Mệnh Tử Thụ củng cố lòng tin"],[8,226480802,226480802,"Thoả thuận tăng người cược chiến để Song Cực ở lại giữ trận"],[9,226480802,226480802,"Nhã Lỵ giải toả hiềm khích ấn định nhân sự cho ba đội chiến"],[10,226480802,226480802,"Củng cố phòng tuyến sẵn sàng hỏa lực bước vào trận cược chiến"]]],["Quần hùng đánh cược · Màn 1: Bịt miệng thành ước, song long nắm tay",226480802,226480802,[[1,226480802,226480802,"Đôi bên lập ước phong toả Đường Vũ Lân cùng Cổ Nguyệt Na liên thủ"],[2,226480802,226480802,"Nam Cung Dật đoạn tí thủ trận gảy Hạo Nhật Thiên Cầm diệt sát địch"],[3,226480802,226480802,"Quan Nguyệt xuất thần thương trảm sát Hắc Đế truyền lại thương ý"],[4,226480802,226480802,"Đổng Tử An khoá chặt tính mạng Ma Đế tự bộc đồng quy vu tận"],[5,226480802,226480802,"Đế Kiếm chém chết Phong Đế các Chiến Thần bi thương đón chiến thắng"],[6,226480802,226480802,"Sinh Mệnh Cổ Thụ trồi lên mặt nước Thất Lão Ma bảo hộ đảo"],[7,226480802,226480802,"Đội ngũ hỗn hợp áp chế địch Trí Đế dùng ô cờ chia cắt chiến trường"],[8,226480802,226480802,"Nhã Lỵ thiêu đốt ba lần tịnh hoá Quỷ Đế hiến tế hồn linh"],[9,226480802,226480802,"A Như Hằng cùng phụ tử Nguyên Ân liên tiếp trảm ba Thâm Uyên Vương"]]],["Quần hùng đánh cược · Màn 2: Dương Mộc truyền đao, lo trí mưu chưa tan",226480802,226480802,[[1,226480802,226480802,"Lam Mộc Tử truyền đao cảnh báo mưu đồ của Trí Đế chưa dứt"],[2,226480802,226480802,"Thiên Cổ Đông Phong diệt Huyết Ma chịu huyết chú bảo vệ cháu trai"],[3,226480802,226480802,"Vũ Trường Không xả thân cực hàn băng phong Hoá Đế"],[4,226480802,226480802,"Khắc băng tưởng nhớ ân sư đao tích vạch trần âm mưu của địch"],[5,226480802,226480802,"Thiên Cổ Điệt Đình tàn thân trảm Minh Đế giành ván thắng thứ hai"],[6,226480802,226480802,"Hứa Tiểu Ngôn nối xích tinh quang chín người chuyển trận trảm vương"],[7,226480802,226480802,"Mượn kích phản chiếu tinh quang Đường Vũ Lân chém trúng eo thần"],[8,226480802,226480802,"Song long giáng thần uy trảm Liệt Đế dẫn động lôi kiếp"],[9,226480802,226480802,"Long Thần giáng lâm cầm quang hoàn truy kích Ma Hoàng"]]],["Thần Vương thu lưới · Màn 1: Long Hoàng Diệu bị huỷ, ma nữ đỡ đao",226480802,226480804,[[1,226480802,226480802,"Long Hoàng Diệu bộc phát Lam Phật Tử liều mình đỡ đao cho mẹ"],[2,226480802,226480802,"Thâm Uyên Thánh Quân đoạt xá sát hại con gái đích thân giáng thế"],[3,226480802,226480802,"Thánh Quân khoe khoang đại cục mở lại thú triều Thâm Uyên"],[4,226480802,226480802,"Long Thần tái chiến triệu hoán quân đoàn Thần Long cốt long"],[5,226480802,226480802,"Thánh Quân quét ngang đại quân khiến Sinh Mệnh Tử Thụ khô héo"],[6,226480802,226480802,"Song Cực hiến mạng điệp gia không gian phong ấn Thâm Uyên"],[7,226480802,226480802,"Cổ Nguyệt Na dùng Đoạn Trường Hồng đúc lại long tâm cho Vũ Lân"],[8,226480803,226480803,"Mặc Lam ngăn sụp đổ gắn kết tinh thần nghị viện liên bang"],[9,226480803,226480804,"Tình yêu vững định long tâm Đường Vũ Lân phá phong ấn thứ mười sáu"],[10,226480804,226480804,"Công chiếu tình hình chiến trận toàn quốc tiếp thêm sức mạnh"],[11,226480804,226480804,"Muôn dân đồng lòng Sinh Mệnh Cổ Thụ chi viện tiền tuyến"]]],["Thần Vương thu lưới · Màn 2: Ngân Vương nói rõ cấm mở phong ấn cuối",226480804,226480903,[[1,226480804,226480804,"Cổ Nguyệt Na dặn Đường Vũ Lân tuyệt đối không mở phong ấn cuối"],[2,226480804,226480804,"Hỏa lực nhân gian bùng nổ Lăng Tử Thần tuẫn thân oanh tạc Thánh Quân"],[3,226480804,226480804,"Sinh Mệnh Cổ Thụ che chở song long dùng sen lửa đả thương Thánh Quân"],[4,226480804,226480804,"Chư đế Thâm Uyên tái sinh Trịnh Di Nhiên liều mình tuẫn thân chặn địch"],[5,226480804,226480804,"A Ngân dịch chuyển hạm đội nã pháo chi viện Cực Bắc giải nguy"],[6,226480804,226480804,"Thánh Quân toan đoạt thân thể tàn hồn Hải Thần Đường Tam xuất hiện"],[7,226480804,226480804,"Hạo Thiên Chuỳ đập nát Thánh Quân ông cháu Đường Hạo nhận nhau"],[8,226480804,226480804,"Chư vị anh hùng hồi sinh bao tâm nguyện xưa nay đã đổi"],[9,226480804,226480804,"Cơn mưa bảy màu bái biệt ông bà Lăng Tử Thần trở về thân phàm"],[10,226480804,226480903,"Tán cây Vĩnh Hằng Chi Thụ bắt đầu tái thiết Thiên Không Thành"]]],["Thần Vương thu lưới · Màn 3: Sáu quái nghiên trận, bàn cách chống thần địch",226480804,226480904,[[1,226480804,226480903,"Lục Quái nghiên cứu hợp trận tính kế chống lại cường địch thần cấp"],[2,226480819,226480819,"Mất pháo đau lòng Lăng Tử Thần vực dậy tiếp tục nghiên cứu"],[3,226480819,226480819,"Chiến hạm chở lễ trở về Đái Vân Nhi từ biệt mối tình không thành"],[4,226480903,226480903,"Cặp đôi quét sân lão Trần và Long Dạ Nguyệt tìm lại thanh xuân"],[5,226480903,226480903,"Song Cực lại đọ sức tâm cảnh Vô Tình Kiếm bị phá vỡ"],[6,226480903,226480903,"Cổ Nguyệt Na giam lỏng Trượng Đình thanh trừng thế lực cũ trong tháp"],[7,226480903,226480903,"Chư thú vương xin tuẫn mệnh Cổ Nguyệt Na kiên định mưu đồ lớn"],[8,226480903,226480903,"Bàn chuyện kết hôn trên tán cây may lễ phục tưởng nhớ ân sư"],[9,226480904,226480904,"Mặc Lam tiếp nhận quyền trượng nghị trưởng ban bố chính sách mới"]]],["Kim Ngân vĩnh đông · Màn 1: Sáng từ biệt lão Trần, một mình đi cầu hôn",226480904,226480904,[[1,226480904,226480904,"Sáng sớm từ biệt lão Trần Đường Vũ Lân một mình đi cầu hôn"],[2,226480904,226480904,"Nhạc Chính Vũ cùng Hứa Tiểu Ngôn trao nhẫn hẹn ước dưới ánh ban mai"],[3,226480904,226480904,"Từ Lạp Trí đúc nhẫn kiếm nhỏ Diệp Tinh Lan đồng ý lời cầu hôn"],[4,226480904,226480904,"Tạ Giải vờ ngã trao nhẫn Nguyên Ân Dạ Huy thấu tỏ màn kịch"],[5,226480904,226480904,"Mọi người chúc phúc trên tán cây Nguyên Ân Thiên Đãng nhượng bộ"],[6,226480904,226480904,"Đường Vũ Lân tạo biển hoa cầu hôn trao nhẫn trong lưu luyến"],[7,226480904,226480904,"Cổ Nguyệt Na chém đứt biển hoa phóng thích vạn thú giáng thế"],[8,226480904,226480904,"Cổ Nguyệt Na kể rõ huyết thù vạch trần việc gieo hồn chủng"],[9,226480904,226480904,"Cổ Nguyệt Na phát lệnh triệu hoán khiến vô số cường giả mất khống chế"],[10,226480904,226480904,"Hồn chủng vô phương hoá giải dồn ép sát niệm trong lòng Đường Vũ Lân"]]],["Kim Ngân vĩnh đông · Màn 2: Mặc Lam điều quân, Tử Thần dựng phòng",226480904,226480909,[[1,226480904,226480907,"Mặc Lam điều động quân đội Lăng Tử Thần dựng lập phòng tuyến"],[2,226480906,226480906,"Trên thế thắng Cổ Nguyệt Na cùng Đế Thiên bàn tương lai nhân thú"],[3,226480906,226480906,"Hai tỷ đệ Mặc Lam ôm nhau Đường Vũ Lân tìm lại dũng khí"],[4,226480909,226480909,"Hai quân đối trận Nghị trưởng Mặc Lam một mình tiến lên đàm phán"],[5,226480909,226480909,"Cổ Nguyệt Na ra năm điều ước hà khắc cho một canh giờ thương nghị"],[6,226480909,226480909,"Đấu ba hiệp giảm bớt điều ước mở đầu chiến đấu với bạn bè cũ"],[7,226480909,226480909,"Tám người bạn hợp trận vây khốn Đường Vũ Lân lưu tình không hạ sát thủ"],[8,226480909,226480909,"Đường Vũ Lân dùng lôi tiên cứu bạn Cổ Nguyệt Na triệt hồi sát lệnh"],[9,226480909,226480909,"Đường Vũ Lân phá vòng vây bảy đại cường giả trước tiên chế trụ Quan Nguyệt"],[10,226480909,226480909,"Bốn đại hồn linh phá cuộn tranh Cổ Nguyệt Na rút lại lệnh phế kỹ"],[11,226480909,226480909,"Hoàng Kim Thương cùng Bạch Ngân Thương giao phong tình xưa chiếu rọi bầu trời"]]],["Kim Ngân vĩnh đông · Màn 3: Cược ký ức đã rõ hết mà vẫn nói không hối",226480909,226581009,[[1,226480909,226480909,"Ký ức hiện rõ hết trước mắt Cổ Nguyệt Na vẫn khẳng định không hối tiếc"],[2,226480909,226480909,"Long Thần tâm phá vỡ giam cầm Đường Vũ Lân thu thương nhường mạng"],[3,226480909,226480909,"Cổ Nguyệt Na vờ sát hại Song Cực dẫn dụ thương đâm xuyên tim mình"],[4,226480909,226480909,"Cổ Nguyệt Na gửi long chủng mưu cầu hai tộc sống còn"],[5,226480909,226480909,"Cổ Nguyệt Na cùng Đường Vũ Lân tuẫn tình vĩnh viễn đóng băng Cực Bắc"],[6,226480909,226480909,"Nhân loại và hồn thú bãi binh hoà đàm lập minh ước"],[7,226480909,226580908,"Vị diện thăng cấp giúp bốn vị Siêu Cấp Đấu La đột phá trăm cấp"],[8,226481009,226481009,"Ba nước ký ước lập lại ranh giới Tinh Đấu Đại Sâm Lâm"],[9,226581009,226581009,"Thiên Không Thành hoàn thành và dựng tượng ba vị hiền giả"]]]]},{"名":"Đấu La 4","tiền sử":"Tiền sử Chung Cực Đấu La","前史":[["Tiền sử Chung Cực Đấu La · Màn 1: Song tinh thái cổ và gia nghiệp Long Thần",-300999999899,-949999899,[[1,-300999999899,-300999908769,"Thiếu niên được che chở chỉ yêu một nữ long bình thường"],[2,-19999999899,-19999999899,"Long Thiên Dưỡng được thần giới trợ lực không ngừng phát triển"],[3,-9999999899,-9999999899,"Long Thiên Dưỡng phân tách tinh cầu thử nghiệm thăng chiều không gian"],[4,-999999899,-999999899,"Long Thần lập giới ban quyền bính cho cửu đại long vương"],[5,-999999899,-999999899,"Dắt tay thê tử lên ngai giận dữ tru diệt kẻ tung lời đồn"],[6,-999989899,-999989899,"Ký sinh khai mở linh trí được ban chức vụ trông nom tiên viên"],[7,-999989899,-999989899,"Nuôi dưỡng Kim Hoàng Mộc chưa đạt hiệu quả như dự tính"],[8,-949999899,-949999899,"Sau trận chiến Thần Vương tuyệt diệt nguồn gốc Lam Ma Điểu"]]],["Tiền sử Chung Cực Đấu La · Màn 2: Chủng tộc viễn cổ và ước nguyện thần tinh",-899999899,-99999899,[[1,-899999899,-899999899,"Cường tộc săn long bị hai giới hợp lực tiêu diệt"],[2,-669999899,-669999899,"Cha mẹ nhìn bong bóng đặt tên cho con là Tú Tú"],[3,-659999899,-659999899,"Nơi biển băng tự đổi tên thành Đống Thiên Thu"],[4,-499999899,-499999899,"Các thú vương hợp lực trấn áp tai hoạ Ngật Long Thú"],[5,-499999899,-499999899,"Cố gắng mang thai sinh con tính mạng chủ mẫu chấm dứt"],[6,-100008769,-100008769,"Cha nghiêm dạy dỗ trữ quân thái tử nguyện bảo hộ cả đời"],[7,-99999899,-99999899,"Thiên Mã huyết chiến đoạt lấy quyền thống lĩnh tinh hệ"]]],["Tiền sử Chung Cực Đấu La · Màn 3: Thái tử vẫn lạc, long tộc phân liệt",-99999899,-98999895,[[1,-99999899,-99999899,"Thời không đại loạn tế đàn thái tử bị cắn nuốt mạng vong"],[2,-99999899,-99999899,"Giận dữ giết Thời Không chư thần vây chặn Long Thần cuồng bạo"],[3,-99999899,-99999899,"Quang Ám phó thác tộc đàn cùng chết Thuỷ Long Thần chết trước"],[4,-99999899,-99999899,"Long Tộc Pháp Đao hộ chủ dẫn phát Thần Giới đại chiến"],[5,-99999895,-99999895,"Trước khi bại trận Long Thần ném Tiểu Lãn Trùng cầu sinh"],[6,-99999895,-99999895,"Đốt cháy sinh mạng ổn định thần giới xin kiếm chém phân Kim Ngân"],[7,-99999895,-99999895,"Tàn long hy sinh tính mạng ổn định tiểu thế giới trôi dạt"],[8,-98999895,-98999895,"Tiểu Lãn Trùng lưu lạc quặng tinh đổi dịch tiết lấy thức ăn"]]],["Tiền sử Chung Cực Đấu La · Màn 4: Long biến, song tinh mỗi người đi đường thăng duy",26310101,160000101,[[1,26310101,126301231,"Không gian trùng điệp kích hoạt vạn năm Long biến"],[2,26310101,26310101,"Trứng sót lại hấp thu năng lượng giúp Gia Lâm phá vỏ"],[3,26570815,26570815,"Hải Thần hồi sinh Đại Minh Nhị Minh và sắc phong thần quan"],[4,26570816,26570816,"Mượn chuỳ ngộ lực hoàn thiện thần quyền"],[5,126310101,126310101,"Đổi tên hành tinh kết minh và cấm Long tộc vượt Thần Chi Môn"],[6,127301230,127301230,"Long Thiên Dưỡng nuôi dưỡng hạch tâm thứ ba chạm tới chiều cao"],[7,127301231,127301231,"Cường giả song tinh chia nhau giam cầm Long Thiên Dưỡng"],[8,159990101,159990101,"Thâm Hồng Chi Mẫu phân tách bản thể giả chết lừa quy tắc"],[9,160000101,160000101,"Thâm Hồng nứt tách tạo ra vị diện thôn phệ"]]],["Tiền sử Chung Cực Đấu La · Màn 5: Thần gia thất lạc, Song Vương bị băng phong",225250719,326310102,[[1,225250719,225250719,"Tử Thần báo thù thất bại rồi hợp nhất hai giới"],[2,226250719,226250719,"Sau phản loạn Huỷ Diệt và Sinh Mệnh để lại hạt giống"],[3,226250719,226250719,"Tiểu Vũ nuốt ác niệm Kim Long Vương giấu vết thương nặng"],[4,226410408,226410408,"Cổ Nguyệt Na lấy hạch tâm khiến Long Tộc Mộ Địa thêm bất ổn"],[5,226410411,226440610,"Đường Vũ Lân an táng ngàn rồng nhận vòng cổ bảy màu"],[6,226420411,226420411,"Cổ Nguyệt Na vào Long Tộc Mộ Địa thấy di cốt Long Thần"],[7,226470715,226470715,"Cha mẹ nuôi dưỡng Đường Vũ Lân nhận chức vị thần quan"],[8,226480731,226480731,"Bạch Tú Tú dẫn đường về biển đau đớn mất sạch thân tộc"],[9,226480804,226480804,"Thâm Uyên Thánh Quân bại vong gửi một tia thần thức vào cá mập"],[10,226480909,226480909,"Đường Vũ Lân và Cổ Nguyệt Na từ bỏ thôn phệ cùng tuẫn tình"],[11,226480909,326310102,"Song mạch hạch tâm nuôi dưỡng thai nhi dưới lớp băng vĩnh cửu"]]],["Tiền sử Chung Cực Đấu La · Màn 6: Nhân loại khai phá tinh cầu, ngầm nghiên cứu trường sinh",226490101,326500507,[[1,226490101,227481231,"Ba bên đàm phán hoà giải cùng chia sẻ tài nguyên"],[2,226500101,226791231,"Thiên Cổ Thanh Phong đổi dung mạo trở lại cao tầng Truyền Linh Tháp"],[3,233500508,236500507,"Lăng Tử Thần nhiều lần thử hạch tâm chuyển sang ấp dưỡng sinh vật"],[4,236310101,326301231,"Khai hoang tinh cầu tặng đất cho hồn thú cùng mở rộng không gian"],[5,236500126,246500125,"Thiên Cổ Thanh Phong diệt tà giáo đoạt điển tịch cải tạo cơ thể kéo dài tuổi thọ"],[6,236500508,326500507,"Lăng Tử Thần cải tạo cơ thể bảo vệ Sử Đường nuôi hạch tâm chín ngàn năm"],[7,237480813,250480812,"Đường Môn nghiên cứu thần hạch nghìn năm niêm phong nộ kỹ"],[8,246500126,326500125,"Thiên Cổ Thanh Phong khai phá não vực giữ não củng cố thân xác"],[9,256310101,256310101,"Đường Môn công khai căn bản công pháp cho Hồn Sư"]]],["Tiền sử Chung Cực Đấu La · Màn 7: Tranh chấp cũ của song tinh và đường lui của văn minh",286500112,326500206,[[1,286500112,286500112,"Hầu Đỉnh Trung mất người yêu cũ nhìn Lý - Diệp kết duyên"],[2,291491213,291491213,"Hai đại thủ toạ tranh tài Trương Sở Giai gả cho Thiên Long"],[3,296370103,326370102,"Thánh Quân dời kích giới ba nghìn năm bám vào Lam Hiên Vũ"],[4,296460121,296460121,"Năm vị thần cấp dẫn suối tạo phúc địa trên Sâm La Tinh"],[5,296480911,296480911,"Chiến tranh bước đầu đôi bên tổn thất hạm đội giằng co"],[6,296490727,296490727,"Thiên Long thủ toạ liên tiếp đánh bại các trưởng lão Thần Ma"],[7,296491224,296491224,"Trương Sở Giai dùng thần hỏa áp chế băng kiếm đành phải đổi kiếm"],[8,296500126,326500125,"Thiên Cổ Thanh Phong rời Tháp gia nhập Đấu Thiên Bộ tích công nắm quyền"],[9,296500207,326500206,"Chuyến viễn hàng chuẩn bị trước hệ thống hồi sinh văn minh"],[10,301490206,301490206,"Thiên Long mua lịch sử thần của Liên Bang tìm đường trường sinh"],[11,303480813,303480813,"Đường Môn dùng vũ khí cấm huỷ diệt hành tinh chấn động Liên Bang"],[12,306491213,306491213,"Hầu Đỉnh Trung nhớ tình xưa bảo Chung Chí Xương rút khỏi tranh chấp"]]],["Tiền sử Chung Cực Đấu La · Màn 8: Hôn ước, thần binh và cố nhân bị phong cấm",306491213,326500125,[[1,306491213,306491213,"Trương Sở Giai ép Gia Lâm ký khế ước bình đẳng gả cho Giang Vĩ Cường"],[2,306491213,306491213,"Long tộc ba đời rèn đao dung nhập Xích Kim Huyền Diễm"],[3,311430120,311430120,"Chưởng đà tiền nhiệm nhận lời mời nhận diện Thiên Tử Quả"],[4,316490201,316490201,"Hoàng Lương Vĩ thuộc chi thứ nhận truyền thừa kế vị Thánh Quang Long Kỵ Sĩ"],[5,316490727,316490727,"Thiên Long và Thiên Mã liên thủ chinh phục Độc Nhãn Tộc"],[6,316490727,316490727,"Bọ Ngựa tộc quy phục đổi lấy lương thực"],[7,316491224,316491224,"Nhầm lẫn dung hợp Thiên Thần Chi Nhãn làm lộ bí mật rạn nứt"],[8,316500126,326500125,"Thiên Cổ Thanh Phong thu nhận trẻ em có tà võ hồn thành lập ám bộ"],[9,321451119,321451119,"Băng tộc tránh rét đậm di dời toàn tộc đến Bắc Đẩu"],[10,321500112,321500112,"Trương Sở Giai dùng bản mệnh diễm nuôi dưỡng giáp truyền cho Giang Vĩ Cường"],[11,323310101,326301231,"Mẫu vật đóng băng ở cực bắc được lưu giữ chờ hồi sinh"]]],["Tiền sử Chung Cực Đấu La · Màn 9: Bí sử dị tộc và chiến tranh biển đất xưa",324960104,326000131,[[1,324960104,324960104,"Vấn Tâm Tiễn trục xuất Tinh Linh bóng tối khỏi tộc địa"],[2,325421118,325421118,"Sử Lai Khắc diệt tà hồn sư thẩm tra cốt cách trả lại hậu duệ"],[3,325460104,325460104,"Hai chiến hạm phô diễn uy lực khiến Tinh Linh Tộc đầu hàng"],[4,325490201,325490201,"Hạ vị long sinh con dị biến được Ngạo Thiên Long Kỵ Sĩ bồi dưỡng"],[5,325490312,325490312,"Lay động Thăng Long Đài kinh động Long Giới đành phải dừng tay"],[6,325490727,325490727,"Mẫu hạm Đấu La Liên Bang tiêu diệt quân đoàn Bát Tí Thần Ma"],[7,325491202,325491206,"Hoàng Đạo Kỳ gian nan bước vào Long Giới"],[8,325491224,325491224,"Hai tộc hợp tác chế tạo Huỷ Diệt Giáp cho thái tử Thần Ma"],[9,325491224,325491224,"Trạm Lam Băng Phong thần kiếm bán giá cao rồi mua lại giá rẻ"],[10,325930427,325930427,"Mười thần cấp Liên Bang tấn công Thiên Đường Tinh thất bại rút lui"],[11,325990201,325990201,"Thụ lão dung hợp võ hồn kéo dài tuổi thọ còn lại"],[12,326000131,326000131,"Bạn đời toạ long qua đời Thiên Mã thủ toạ không chọn ai khác"]]],["Tiền sử Chung Cực Đấu La · Màn 10: Bạn cũ bị đuổi khỏi viện, các nhà ly tán",326080620,326500119,[[1,326080620,326180619,"Uông Thiên Vũ đạt cấp bảy Đấu Thiên Giả trở về nội viện"],[2,326120103,326120103,"Ngân Thiên Phàm đoạt giải làm hại bạn cùng nhóm bị trục xuất khỏi viện"],[3,326120104,326140103,"Ngân Thiên Phàm sau hai năm hối hận xin lỗi bạn học cũ"],[4,326140103,326340102,"Ngân Thiên Phàm tòng quân hai mươi năm thăng hàm thiếu tướng"],[5,326150120,326500119,"Nghị trưởng tóc bạc luân chuyển nhiệm kỳ nắm quyền nghị quân"],[6,326251003,326251003,"Đường Hi Mộng chọn Đồng Nguyệt từ chối Nguyên Ân Phong Vũ ở Hải Thần Duyên"],[7,326260103,326260402,"Nguyên Ân Phong Vũ cứu cha cầu hôn còn Đường Hi Mộng đợi sai người"],[8,326260403,326300103,"Cố chấp kết hôn đuổi theo tình yêu cuối cùng đành ly hôn"],[9,326260404,326480610,"Đồng Nguyệt đổi tên Đường Nguyệt âm thầm trông coi bên cạnh giữ ước hẹn thắng thua"],[10,326260409,326260608,"Anh Lạc Hồng rời Thánh Uyên mất hai tháng mới hồi phục tâm thần"]]],["Tiền sử Chung Cực Đấu La · Màn 11: Nhân duyên dị tinh và nỗi đau thân tình giấu kín",326290102,326480608,[[1,326290102,326300101,"Tiếng đàn làm tan băng Lam Băng kết duyên trở về tộc"],[2,326290503,326300102,"Nguyên Ân Phong Vũ kết duyên nơi dị tinh ép mang thai Nguyên Ân Huy Huy"],[3,326290608,326290608,"Anh Lạc Hồng bắt gặp chồng thân mật hôn nhân tan vỡ"],[4,326290608,326480607,"Đường Chấn Hoa lẻ loi giữ hệ chỉ huy chiến hạm chờ vợ thứ tha"],[5,326290609,326480608,"Anh Lạc Hồng giấu chuyện sinh Đinh Trác Hàm giữ gìn công bằng"],[6,326300102,326380101,"Giấu kín biến dị nuôi Nguyên Ân Huy Huy tám tuổi trở về Đấu La Tinh"],[7,326300103,326300103,"Vân Liệu từ bỏ vương vị dẫn con về gia tộc Thái Thản"]]]],"正篇":[["Tuổi thơ Thiên La · Màn 1: Trứng băng nở vỏ, cha mẹ mất trí nhớ",326310101,326370102,[[1,326310101,326310102,"Lam Tiêu thăm dò cực bắc phát hiện quả trứng có văn vàng bạc"],[2,326310101,326310101,"Thiếu nữ váy bạc rã đông và mất đi ký ức"],[3,326310102,326310102,"Đứa trẻ phá vỏ kiểm tra chỉ số bình thường như nhân loại"],[4,326310102,326310104,"Đứa trẻ khóc ba ngày hấp thụ toàn bộ mảnh vỏ trứng"],[5,326310102,326370101,"Na Na mất trí nhớ ở lại viện nghiên cứu chờ cấp chứng minh thư"],[6,326310104,326310207,"Lam Tiêu nhận nuôi đặt tên Lam Hiên Vũ và làm bổ sung hôn thú"],[7,326310207,326370102,"Lam Tiêu chuyển nhà nuôi dưỡng Lam Hiên Vũ không sinh thêm con"],[8,326310715,326310715,"Nhạc Khanh Linh đi biển cứu được người đàn ông mất trí nhớ"]]],["Tuổi thơ Thiên La · Màn 2: Mạch ngầm tuổi thơ và chiến tranh cũ ở sao xa",326310715,326420304,[[1,326310715,326310715,"Bạch Tú Tú hoá hình người mất trí nhớ bước vào thế giới"],[2,326310716,326370715,"Nhạc Khanh Linh bầu bạn sáu năm giúp Đường Lạc nhận thẻ căn cước tạm thời"],[3,326320305,326350304,"Trịnh Long Giang theo đuổi ba năm cuối cùng giành được trái tim Sam Uý"],[4,326321225,326321225,"Đế Thiên dẫn khí âm dương cổ nuôi dưỡng Âm Dương Hỗn Độn Điểu"],[5,326330305,326420304,"Nợ cờ bạc của cha kéo sụp cả gia đình Tinh Toàn"],[6,326341118,326341118,"Tư Mã Tiên sáu tuổi cộng hưởng cốt cách biến thành Ám Kim Vương"],[7,326351129,326351129,"Pháo hạm Liên Bang bức lui Nguyên Long cấp cao"],[8,326360126,326380125,"Chiêm Kinh gài bẫy hai năm mưu đồ đoạt số tiền khổng lồ"]]],["Tuổi thơ Thiên La · Màn 3: Song sinh võ hồn giữ bí mật nhập học",326370102,326400206,[[1,326370102,326370102,"Lam Hiên Vũ hai tay mọc thảo cha mẹ quyết định giữ kín bí mật"],[2,326370102,326370102,"Ở nhà đoạt hồn lực bẩm sinh cấp mười nhưng khai báo cấp ba"],[3,326370102,326370103,"Đêm mơ thấy hai luồng sáng nhẫn đen tự động xuất hiện"],[4,326370103,326370105,"Lam Tiêu truyền công thấy song hoàn canh chừng suốt ba ngày"],[5,326370206,326370206,"Diêm Khải Luân gặp Trịnh Long Giang ở vòng cuối trượt Sử Lai Khắc"],[6,326370207,326400206,"Đường Vũ Cách ngoài miệng xa cách vẫn ra tay giải vây cho em trai"],[7,326370224,326370224,"Lam Hiên Vũ giấu tuổi nhập học đụng độ Diệp Linh Đồng rồi phân lớp"],[8,326370225,326370225,"Tiết học đầu giấu nghề Lam Hiên Vũ vô tình đè thương bạn học"],[9,326370225,326370824,"Nửa năm theo học hồn lực của Lam Hiên Vũ bị đình trệ"]]],["Tuổi thơ Thiên La · Màn 4: Long uy cuối kỳ và chuyến viễn hành đầu tiên",326370819,326370901,[[1,326370819,326370819,"Bắc Thiên Hồng đích thân gặp ngôi sao mới chi số tiền lớn ký hợp đồng"],[2,326370824,326370824,"Thi cuối kỳ Lam Hiên Vũ dùng xoáy nước hoá giải hồn kỹ rồng"],[3,326370824,326370824,"Diệp Linh Đồng chạm vào thảo bị long uy chấn ngất trong phòng thi lại"],[4,326370824,326370824,"Diệp Phong tra hỏi sau khi con tỉnh Lam Tiêu ngăn chặn sự chú ý"],[5,326370824,326370824,"Lam Hiên Vũ ăn lượng lớn ngưng tụ băng đạt tới thông linh"],[6,326370825,326370825,"Thi đỗ loại ưu được nghỉ hè Diệp Linh Đồng ngỏ lời xin lỗi"],[7,326370826,326370901,"Chuyến du hành vũ trụ đầu tiên Lam Hiên Vũ cảm nhận được ánh bạc"],[8,326370827,326370827,"Tinh Đường ra mắt tân binh Đường Lạc khiến cả hội trường chấn động"],[9,326370827,326370827,"Trên phi thuyền thấy minh tinh Nam Trừng say đắm Đường Lạc"]]],["Tuổi thơ Thiên La · Màn 5: Trùng phùng ở bảo tàng, cầu nhà văn làm thầy",326370902,326370922,[[1,326370902,326370902,"Cuộc gặp tình cờ ở viện bảo tàng khơi dậy ký ức xưa của Na Na"],[2,326370902,326370915,"Trong chuyến đi Lam Hiên Vũ luyện khống thuỷ cha mẹ chuẩn bị học phí"],[3,326370902,326370915,"Na Na toả thần thức theo nỗi nhớ tìm thấy Lam Hiên Vũ"],[4,326370915,326370915,"Mô hình Ngân Long Đấu La giúp Lam Hiên Vũ tái ngộ Na Na"],[5,326370915,326370915,"Na Na điều khiển chín rồng nước rồi nhận lời làm gia sư"],[6,326370916,326370916,"Na Na để lại thư rời viện khiến bên giám hộ phát báo động"],[7,326370916,326370922,"Lam Hiên Vũ trên tàu bảy ngày từng bước dẫn dắt ý thức"]]],["Tuổi thơ Thiên La · Màn 6: Song huyết sơ hiểm, Na Na truyền pháp",326370923,326371025,[[1,326370923,326370923,"Na Na đến nhà dạy học giúp Nam Trừng cởi bỏ nghi ngờ"],[2,326370923,326370923,"Áp lực kích phát huyết mạch vàng khiến song năng lượng xông thẳng vào tim"],[3,326370923,326370925,"Na Na mất ba ngày tạo vòng xoáy tạm bình ổn huyết mạch nguy hiểm"],[4,326370925,326370925,"Na Na chạm nhẫn nhớ chiến kích làm kình khí xé rách bầu trời đêm"],[5,326370926,326370926,"Lam Hiên Vũ dùng gân quý bồi bổ và học cách khống chế vòng xoáy"],[6,326370926,326371025,"Lam Hiên Vũ luyện tập trong kỳ nghỉ và nhận kết quả hồn lực thấp khi khai giảng"],[7,326370927,326370927,"Đường Lạc hát ba lần một ca khúc trong nửa giờ rồi thành danh"]]],["Tuổi thơ Thiên La · Màn 7: Cha tới sao xa, Kiêu Long bày cục",326371025,326380125,[[1,326371025,326371025,"Lam Hiên Vũ dùng kim thảo hộ thân giúp toàn đội toàn thắng mười trận"],[2,326371025,326380124,"Đặc chiến đoàn Kiêu Long bí mật bày trận địa dụ địch vào vòng vây"],[3,326371025,326380124,"Lam Hiên Vũ rèn luyện ba tháng trong lúc Lam Tiêu đi khám phá phương xa"],[4,326380124,326380124,"Huyết mạch nghịch chuyển kinh người và Na Na bắt đầu dạy cổ võ đoán thể"],[5,326380125,326380125,"Nam Trừng đưa Lam Hiên Vũ đi chơi bạt nhún và nghe nhạc Đường Lạc"],[6,326380125,326380125,"Tội phạm phá mã kho dữ liệu nhưng rơi vào vòng vây quân đội"]]],["Tuổi thơ Thiên La · Màn 8: Biến cố ở trung tâm thương mại, Ngân Long cứu con",326380125,326380128,[[1,326380125,326380125,"Bọn cướp cắt điện khống chế con tin ép thả sứ giả"],[2,326380125,326380125,"Khiên băng vỡ vụn và Lam Hiên Vũ liều mình che chở cho mẹ"],[3,326380125,326380125,"Na Na làm ngưng đọng không trung phá nát cơ giáp và cứu chữa mọi người"],[4,326380125,326380125,"Lam kích truy kích chiến hạm khiến Vĩnh Dạ Quân Vương phải bỏ trốn"],[5,326380125,326380125,"Sau kiếp nạn thẩm tra trách nhiệm và Lam Hiên Vũ hạ quyết tâm trở nên mạnh mẽ"],[6,326380128,326380128,"Na Na bảo vệ học trò và đồng ý trở về tiếp nhận điều tra"],[7,326380128,326380128,"Na Na để lại tin nhắn từ biệt và rời Thiên La Tinh trước thời hạn"]]],["Thiếu niên Cao Năng · Màn 1: Tiễn thầy chờ cha, sơ khảo cao năng",326380204,326480312,[[1,326380204,326380503,"Lam Hiên Vũ khổ luyện chờ cha và được tiến cử vào lớp Cao Năng"],[2,326380313,326480312,"Ba phe hợp lực chế tạo chiến hạm sinh thái tìm kiếm đường sao"],[3,326380319,326380618,"Diệp Phong bị giáng hàm về nhà và con gái đi học trở lại"],[4,326380319,326380618,"Na Na bị hạn chế quyền dạy học và quen biết Đống Thiên Thu"],[5,326380503,326380617,"Lam Tiêu gửi tin nhắn báo bình an và cả nhà đoàn tụ cuối kỳ nghỉ"],[6,326380618,326380618,"Lam Tiêu từ chối trường quân sự nhằm bảo vệ bí mật thân thế của con"],[7,326380618,326380618,"Lam Hiên Vũ hồn lực yếu nhưng tinh thần vượt trội khiến thầy cô kinh ngạc"],[8,326380618,326380618,"Lam Hiên Vũ mượn Thôn Mã đuổi sói và giành được sự tán thưởng của giám khảo"],[9,326380618,326380618,"Lam Hiên Vũ dụ Ma Viên cứu bạn học và bản thân bị thương nặng"]]],["Thiếu niên Cao Năng · Màn 2: Hôn Nhi được cứu, tân ca hộ sinh",326380618,326380801,[[1,326380618,326380707,"Cha mẹ túc trực bên Lam Hiên Vũ hôn mê khi nguy hiểm lại ập đến"],[2,326380706,326380706,"Đường Lạc đến lưu diễn tại Thiên La Tinh trong tâm trạng đầy hoang mang"],[3,326380707,326380707,"Lam Hiên Vũ thấy đại chiến trong cơn hôn mê với hồng quang xé toạc hư ảnh"],[4,326380707,326380707,"Đường Lạc cảm ứng được nỗi đau liền rời sân khấu toả kim quang cứu con"],[5,326380707,326380707,"Đường Lạc ngẫu hứng hát bài ca mới xoa dịu cả vạn khán giả"],[6,326380708,326380708,"Lam Hiên Vũ tỉnh lại vào sáng sớm gọi mẹ và thoát khỏi cơn nguy kịch"],[7,326380708,326380710,"Lam Hiên Vũ nhận vé tặng ẩn danh rồi điều dưỡng xuất viện"],[8,326380711,326380711,"Đường Lạc bế Lam Hiên Vũ lên sân khấu dùng tiếng ca chữa lành thương thế"],[9,326380718,326380801,"Lam Hiên Vũ chọn học lớp Cao Năng và cả nhà chuyển tới thành phố mới"]]],["Thiếu niên Cao Năng · Màn 3: Dời thành vào lớp, ba bạn quen nhau",326380801,326380803,[[1,326380801,326380801,"Kim Tường coi thường tiết học hồn thú bị ném ra ngoài cửa sổ hoảng hồn"],[2,326380803,326380803,"Lam Hiên Vũ nhập học muộn và chuyển vào ký túc xá ba ba ba"],[3,326380803,326380803,"Lam Hiên Vũ quen biết bạn cùng phòng đội sổ và chờ cơ hội hợp lực"],[4,326380803,326380803,"Xô xát đổ khay cơm ở nhà ăn khiến cả lớp bị phạt chạy sân"],[5,326380803,326380803,"Lam Hiên Vũ dùng băng đánh bại Kim Tường khiến song thảo được công nhận"],[6,326380803,326380803,"Lam Hiên Vũ tìm hiểu nghề phụ và học bù những tiết học đã bỏ lỡ"],[7,326380803,326380803,"Nhóm ba người lần đầu vào Đấu La thế giới mua vé huấn luyện chung"]]],["Thiếu niên Cao Năng · Màn 4: Gọi tới Thiên Thu, song thảo định phụ trợ",326380803,326380804,[[1,326380803,326380803,"Thương của Lưu Phong quá nhanh còn thú triệu hoán bỏ chạy làm lỡ nhịp"],[2,326380803,326380803,"Lam Hiên Vũ chạm vào cánh cổng triệu hoán vô tình gọi tới Đống Thiên Thu"],[3,326380803,326380803,"Đống Thiên Thu được triệu hoán dọn sạch bầy chó dung nham"],[4,326380803,326380803,"Đống Thiên Thu kể chuyện triệu hoán khiến Na Na hoài nghi về Lam Hiên Vũ"],[5,326380803,326380803,"Lam Hiên Vũ muốn thử nghiệm võ hồn của Diệp Linh Đồng nhưng gặp trắc trở"],[6,326380804,326380804,"Lam Hiên Vũ nghe thấy giọng Na Na qua cánh cổng và liên tục thử triệu hoán"],[7,326380804,326380804,"Lam Hiên Vũ dùng song thảo phụ trợ thương thuật và được bầu làm trưởng phòng"]]],["Thiếu niên Cao Năng · Màn 5: Lật ngược ở mê cung, ba bạn đoạt hạng nhất",326380808,326380909,[[1,326380808,326380808,"Lam Hiên Vũ đối đáp trôi chảy về hồn thú vượt qua tiết của Quý Hồng Bân"],[2,326380808,326380808,"Lam Hiên Vũ một mình huấn luyện dùng thải bạo chiến thắng nhưng bị tụt cấp"],[3,326380808,326380907,"Lam Hiên Vũ viết thư hỏi Na Na và mất một tháng khôi phục cấp bậc"],[4,326380909,326380909,"Nhóm ba ba ba kiểm tra xuất sắc giành được quyền miễn đào thải trước"],[5,326380909,326380909,"Nhóm Lam Hiên Vũ đập vỡ tượng đá ẩn thân lấy nhàn đãi lao trong mê cung"],[6,326380909,326380909,"Lam Hiên Vũ dùng tiếng long ngâm áp chế phá vỡ đội hình của Lữ Thiên Tầm"],[7,326380909,326380909,"Giả vờ rút lui dụ địch để Lưu Phong dùng thương đánh bại nhóm Kim Tường"],[8,326380909,326380909,"Khảo hạch dừng sớm và nhóm ba ba ba lội ngược dòng đoạt vị trí quán quân"]]],["Thiếu niên Cao Năng · Màn 6: Bái sư Tinh Chiến, cực huấn nghênh khảo",326380909,326381209,[[1,326380909,326380909,"Ngân Thiên Phàm thu Lam Hiên Vũ làm đồ đệ bí mật dạy lái chiến hạm"],[2,326380909,326380909,"Lam Hiên Vũ lần đầu ngồi thử chiến cơ bị chóng mặt dữ dội khó chống đỡ"],[3,326380910,326380910,"Sóng gió bữa sáng nhà ăn và Lam Hiên Vũ được ăn phần thức ăn quý riêng"],[4,326380910,326381109,"Hai tháng huấn luyện khắc nghiệt giúp thân thể mạnh lên nhưng tinh thần mệt lử"],[5,326381109,326381109,"Quý Hồng Bân kiểm tra khả năng chịu tải rồi tiếp tục tăng cường huấn luyện"],[6,326381209,326381209,"Lam Hiên Vũ quan sát năng lượng bảy màu giúp tinh thần lực đột phá cảnh giới"],[7,326381209,326381209,"Nhóm Lữ Thiên Tầm mổ xẻ thất bại cũ và định ra mục tiêu tấn công cốt lõi"]]],["Thiếu niên Cao Năng · Màn 7: Giữ lôi đài vượt cấp, hai thầy cùng dạy",326381209,326381209,[[1,326381209,326381209,"Nhóm Lam Hiên Vũ giữ lôi đài chín trận và thắng mở màn nhờ Ngạc Long"],[2,326381209,326381209,"Thúy Ma Điểu hung tợn giúp thắng trận nhưng suýt cắn trả người triệu hoán"],[3,326381209,326381209,"Nhóm Lam Hiên Vũ đánh phủ đầu liên tiếp buộc giáo viên phải can thiệp điều chỉnh"],[4,326381209,326381209,"Toàn đội bảo vệ Tiền Lỗi và nhường trận thắng để bảo tồn thể lực"],[5,326381209,326381209,"Quy tắc gia tăng áp lực và Lam Hiên Vũ dùng thải bạo phá tan thế công đối thủ"],[6,326381209,326381209,"Hai người thầy cùng chỉ dạy và tìm cách bù đắp tiêu hao từ thải bạo"]]],["Thiếu niên Cao Năng · Màn 8: Ba năm trưởng thành, đường sao mỗi người một ngả",326381211,326420205,[[1,326381211,326411210,"Lam Hiên Vũ ba năm song tu và chủ động đè nén cảnh giới hồn lực"],[2,326381211,326411210,"Ca Thần Đường Lạc đổi lịch trình chuyển sang biểu diễn tại Thiên Đấu Tinh"],[3,326390102,326410101,"Bạch Tú Tú là trẻ mồ côi vừa học vừa làm hai năm trong bếp"],[4,326391225,326391225,"Ám Ma Long Kỵ Sĩ mạo hiểm đến Kinh Lôi Tinh đoạt lấy lôi điện song linh"],[5,326400206,326400206,"Đường Vũ Cách một mình khai thác tinh hạch và báo cáo mỏ khoáng nhận thưởng"],[6,326400206,326420205,"Dung Ngọc Huyễn tỏ tình bị Đường Vũ Cách từ chối liền lập giao ước chiến đấu"],[7,326400429,326400429,"Sử Tâm Vũ trộm chiến hạm tìm người thân bị chặn lại ở trạm kiểm dịch"]]],["Thiếu niên Cao Năng · Màn 9: Chuyện cũ đồng song và tiền duyên viễn hành",326400904,326451123,[[1,326400904,326400904,"Trần Vũ Chúc cướp rể đả thương tình địch nên phải chịu kỷ luật nặng"],[2,326401219,326401219,"Đống Thiên Thu viết bảng từ chối tỏ tình và ném hết thư tình vào thùng rác"],[3,326410217,326410217,"Tần Trường An rao bán đồ riêng tư của học viên bị tịch thu và xử phạt"],[4,326410806,326410806,"Hoa Lâm Hàn bất ngờ tỏ tình tại Hải Thần Duyên chọc giận Lăng Y Y"],[5,326410808,326410808,"Đường Chấn Hoa phác thảo bản vẽ chiến hạm thần cấp nhưng chưa thể chế tạo"],[6,326411119,326411119,"Chiến hữu hy sinh một cánh tay để cứu sống Lưu Bảo Xuyên"],[7,326411124,326451123,"Vị khách quý ẩn danh nhiều năm liền bao trọn phòng riêng ủng hộ Đường Lạc"],[8,326411130,326411130,"Băng Thiên Lương từ chối tuyển thẳng để cùng bạn bè tham gia khảo hạch"]]],["Thiếu niên Cao Năng · Màn 10: Thiếu niên lái cơ giáp, kim long phá hạm",326411210,326411214,[[1,326411210,326411210,"Lam Hiên Vũ được nghỉ về nhà rồi lập tức đặt vé đến Thiên Đấu Tinh"],[2,326411210,326411210,"Hai người thầy tranh cãi định hướng và đều gửi gắm kỳ vọng vào Lam Hiên Vũ"],[3,326411211,326411213,"Lam Hiên Vũ cùng đi chung tàu với Đường Lạc và bị hải tặc tập kích giữa đường"],[4,326411213,326411213,"Lam Hiên Vũ chủ động xin xuất chiến lần đầu lái chiến cơ thực tế"],[5,326411213,326411213,"Lam Hiên Vũ bắn hạ hai chiến cơ địch nhưng rơi vào lưới phục kích"],[6,326411213,326411213,"Đường Lạc hoá Kim Long phá lưới cứu người và giẫm nát chiến hạm hải tặc"],[7,326411213,326411213,"Lam Hiên Vũ trở về thắng lợi nhưng khó giấu được cha mẹ nguyên nhân xuất chiến"],[8,326411214,326411214,"Sáu chiến hạm mất liên lạc khiến thủ lĩnh tội ác tức giận truy cứu trách nhiệm"]]],["Thiếu niên Cao Năng · Màn 11: Trùng phùng Thiên Đấu, song Hoàng phá quan",326411219,326411222,[[1,326411219,326411219,"Thẩm vấn giữ kín bí mật và đám đông đón tàu vũ trụ lướt qua nhau"],[2,326411219,326411219,"Lam Hiên Vũ lâu ngày ôm chầm Na Na gây nên hiểu lầm với Đống Thiên Thu"],[3,326411219,326411219,"Đống Thiên Thu trả đũa khiến cuộc đuổi bắt trên mặt hồ bùng nổ"],[4,326411219,326411219,"Lam Hiên Vũ bị Đống Thiên Thu đánh tơi tả đến tận cửa và phải nhận sai"],[5,326411219,326411219,"Na Na nhắc đến kỳ khảo hạch và phân tích con đường dung hợp huyết mạch"],[6,326411219,326411219,"Song huyết mạch bùng nổ dữ dội và Na Na hộ pháp giúp vượt qua ải dung hợp"],[7,326411219,326411219,"Lam Hiên Vũ tự sinh hai hồn hoàn vàng và khả năng khống hỏa kinh người"],[8,326411219,326411219,"Na Na làm mẫu kỹ thuật xoay ngược thuỷ hỏa tạo ra vụ nổ dung hợp"],[9,326411220,326411222,"Na Na truyền thụ bộ pháp trong kỳ nghỉ ngắn và từ chối kiểm tra khi tiễn biệt"],[10,326411222,326411222,"Na Na để lại vảy bạc làm toạ độ duy trì mối liên kết triệu hoán"]]],["Hải tuyển Sử Lai Khắc · Màn 1: Về trường thử lần đầu, leo vách tìm cơ hội",326411224,326420102,[[1,326411224,326411227,"Lam Hiên Vũ về trường để lộ hai hồn hoàn khiến hai thầy tranh nhau dạy dỗ"],[2,326411227,326411229,"Hai người thầy chia ca huấn luyện cực hạn để chuẩn bị cho kỳ khảo hạch"],[3,326411230,326411230,"Lam Hiên Vũ có tuổi xương nhỏ hơn tuổi thực và thuận lợi vượt qua sơ khảo"],[4,326420102,326420102,"Lớp Cao Năng tổ chức động viên hải tuyển và chia nhóm ba người dự thi"],[5,326420102,326420102,"Các nhóm leo vách đá và nhận diện quy luật tấn công của cự long"],[6,326420102,326420102,"Đỉnh núi cụt đường buộc nhóm Lam Hiên Vũ trốn dưới bụng rồng tránh nguy nan"],[7,326420102,326420102,"Nhóm Lam Hiên Vũ gặp nguy hiểm ở giai đoạn hai liền liều nhảy xuống đầm nham thạch giả"],[8,326420102,326420102,"Tiền Lỗi triệu hoán Thúy Ma Điểu lập chiến công hạ gục hai con cự long"],[9,326420102,326420102,"Lam Hiên Vũ từ chối tuyển thẳng trước để ba người bạn được đoàn tụ"]]],["Hải tuyển Sử Lai Khắc · Màn 2: Đoạt khôi hải tuyển, nhường hồn cốt cho bạn",326420102,326420103,[[1,326420102,326420102,"Nhóm Lam Hiên Vũ giấu chuyện hạ sát cự long để kết minh với nhóm Lữ Thiên Tầm"],[2,326420102,326420103,"Lam Hiên Vũ sau trận chiến có lĩnh ngộ mới liền nhập định sâu suốt hai ngày"],[3,326420103,326420103,"Đạt hai vạn điểm cao đứng đầu Thiên La"],[4,326420103,326420103,"Tỉnh dậy kiểm tra Linh Hải hai thầy lại tranh cãi"],[5,326420103,326420103,"Giữ riêng đệ tử tự kể chuyện bị đuổi khỏi viện"],[6,326420103,326420103,"Định gửi gắm hạm đạo bị Quý Hồng Bân ngăn lại"],[7,326420103,326420103,"Đứng đầu Liên Bang chờ rút phần thưởng lớn"],[8,326420103,326420103,"Bàn quay dừng lại mỗi người nhận thưởng lớn"],[9,326420103,326420103,"Định nhường hồn cốt lại nhận được sự phù hợp"],[10,326420103,326420103,"Kim Thảo áp chế hồn cốt giúp Lưu Phong thăng giai"]]],["Hải tuyển Sử Lai Khắc · Màn 3: Kết bạn với ma viên, phản sát kẻ đuổi",326420105,326420110,[[1,326420105,326420105,"Ngày đầu vào rừng vững vàng thăm dò tích luỹ điểm"],[2,326420106,326420106,"Đoạt tử chi kết bạn với ma vượn kiếm điểm"],[3,326420106,326420106,"Dụ báo vào vòng vây hợp lực giết địch báo thù"],[4,326420106,326420106,"Giao trước tử chi trả hồn cốt bảo vệ ma vượn"],[5,326420107,326420108,"Rời ma vượn tích luỹ điểm số chờ đợi thời cơ"],[6,326420109,326420109,"Vây ma sư bị tập kích hai bạn bị đào thải"],[7,326420109,326420109,"Cứu Diệp Linh Đồng đánh nhanh diệt hai đối thủ"],[8,326420109,326420109,"Cướp điểm trở mặt khiến bạn học bị đào thải"],[9,326420109,326420110,"Ma vượn giữ lời ẩn thân trên cây quan sát địch"]]],["Hải tuyển Sử Lai Khắc · Màn 4: Hỗn chiến tận thế, thải bạo giữ điểm",326420111,326420111,[[1,326420111,326420111,"Ngày cuối bàn kế hiểm chia địch làm ba nhóm"],[2,326420111,326420111,"Đàm phán bất thành dùng nút cản quân địch"],[3,326420111,326420111,"Dụ tách chín người chặn giết kiếm điểm"],[4,326420111,326420111,"Bị sét đánh trọng thương nhẫn kích cứu mạng"],[5,326420111,326420111,"Giữ cửa gọi Đống Thiên Thu hứa ba điều kiện"],[6,326420111,326420111,"Sương băng phá đao áp chế lôi điện cứu viện"],[7,326420111,326420111,"Ngân Thảo trợ băng nổ tung tiêu diệt Diệu Dương"],[8,326420111,326420111,"Giữ Tiền Lỗi bảo toàn điểm vụ nổ sắc màu khép màn"],[9,326420111,326420111,"Đối chất ngoài khoang thầy giáo trách phạt hai người"],[10,326420111,326420111,"Hai thầy tranh luận về giới hạn tâm tính"],[11,326420111,326420111,"Lại đoạt quán quân một mình nhận khảo hạch thêm"]]],["Hải tuyển Sử Lai Khắc · Màn 5: Khảo thêm hỏi tâm, cùng vào hiểm đồ",326420111,326420121,[[1,326420111,326420111,"Nấp trên cây chờ khảo mạo hiểm cứu Đống Thiên Thu"],[2,326420111,326420111,"Song tăng ngưng thị đóng băng ma hổ cùng chạy trốn"],[3,326420111,326420111,"Thiện Ác vấn mệnh hai người cùng chọn đối phương"],[4,326420111,326420111,"Được phép thi tiếp thử nghiệm song tăng thất bại"],[5,326420111,326420111,"Gặp lại chào nhau hẹn cùng tới Sử Lai Khắc"],[6,326420112,326420121,"Ma vương đặc huấn uy áp suốt mười ngày"],[7,326420118,326420118,"Kế thừa Ngũ Linh hợp quang thức tỉnh lần nữa"]]],["Hải tuyển Sử Lai Khắc · Màn 6: Kết minh vào tháp, cùng đẩy lui thụ yêu",326420123,326420123,[[1,326420123,326420123,"Trước tháp xoá bỏ hiềm khích bắt tay kết minh"],[2,326420123,326420123,"Trận đầu làm trái lệnh xác lập quyền chỉ huy"],[3,326420123,326420123,"Kim Ngân phù hợp tiêu hao thấp kết hợp đội ngũ"],[4,326420123,326420123,"Băng hỏa xuyên cành hợp lực săn thú tới đêm"],[5,326420123,326420123,"Biển cây vây trong đêm lần theo tìm thụ yêu"],[6,326420123,326420123,"Ngưng thị chặn phòng ngự thương lôi phá thụ yêu"],[7,326420123,326420123,"Bị đâm xuyên ngực bảo vệ bạn giữ được năng lượng"],[8,326420123,326420123,"Cùng rút lui giữ liên minh được bù vé vào cửa"],[9,326420123,326420123,"Hai bạn lên hồn hoàn tím thu nhận vượn vàng nhỏ"]]],["Khảo hạch Sử Lai Khắc · Màn 1: Viễn hành về tinh cầu mẹ, thân hoà sinh mệnh",326420124,326420206,[[1,326420124,326420130,"Những ngày cuối ép huấn luyện tiễn biệt lên tàu"],[2,326420130,326420206,"Du hành đường dài hồi phục định ra hai hướng"],[3,326420130,326420130,"Cha mẹ lo lắng bí mật vẫn nhận làm con ruột"],[4,326420206,326420206,"Lần đầu tới tinh cầu mẹ cảm nhận sinh mệnh thân thiết"],[5,326420206,326420206,"Triều sinh mệnh trào dâng Thụ lão tìm nguyên nhân"],[6,326420206,326420206,"Chuyển chuyến bay đồng minh cùng mong vào học viện"],[7,326420206,326420206,"Vào thành thấy Cây Vĩnh Hằng nghỉ ngơi chờ kiểm tra"],[8,326420206,326420206,"Sinh mệnh rót vào kinh mạch tái tạo hạch sắc màu"],[9,326420206,326420206,"Tu luyện lại không đổi vóc dáng cao lên ăn ít đi"]]],["Khảo hạch Sử Lai Khắc · Màn 2: Kiểm tra thể chất, lôi đài thật, ba hoàn nghịch thắng",326420207,326420208,[[1,326420207,326420207,"Rút máu đo hồn báo động giả kiểm tra tinh thần"],[2,326420207,326420207,"Huyết mạch nuốt sinh mệnh kinh động viện trưởng"],[3,326420207,326420207,"Phong hồn lực mang tải trọng cùng bạn gắng hết sức"],[4,326420207,326420207,"Kết thúc đo phản xạ huynh đệ cùng lập chí"],[5,326420207,326420207,"Mượn phòng luyện chiêu làm quen thân thể mới"],[6,326420208,326420208,"Mộng Cầm Thiên Thu xuất hiện lần đầu gặp song muội"],[7,326420208,326420208,"Bốc thăm lôi đài thật trận đầu gặp đội mạnh"],[8,326420208,326420208,"Triều biển mất linh ba hoàn nghịch chuyển chiến thắng"],[9,326420208,326420208,"Xem cường giả so tài lại càng thêm lập chí"],[10,326420208,326420208,"Cùng bàn tiễn định hướng tìm sơ hở của địch"],[11,326420208,326420208,"Khảo quan bàn chuyện biển áp chế đề xuất kiểm tra lại"]]],["Khảo hạch Sử Lai Khắc · Màn 3: Phân khoa liều mạng, dẫn bạn vào vòng trong",326420208,326420211,[[1,326420208,326420208,"Quý Hồng Bân giảng về huy chương khuyên tự đi đường riêng"],[2,326420209,326420209,"Khảo hạch cá nhân sắp tới tự gánh lấy tiền đồ"],[3,326420209,326420209,"Đón sóng biển chứng minh lại áp chế bị động"],[4,326420209,326420209,"Ngân Thảo phụ trợ hợp thành hải long làm khảo quan kinh hãi"],[5,326420209,326420209,"Bỏ ngành hot một mình chọn lái chiến hạm tinh tế"],[6,326420209,326420209,"Yêu thích tự do hai chiến cơ sẵn sàng nghênh chiến"],[7,326420209,326420209,"Khéo léo lái diệt địch liên tiếp bị máy bay yểm trợ hại"],[8,326420209,326420209,"Gãy xương cầm thương cắn răng vượt qua khảo nghiệm ý chí"],[9,326420209,326420209,"Về quán trọ báo tin vui đợi được bạn bị thương trở về"],[10,326420210,326420210,"Tin có nguy hiểm thật vẫn lập liên minh tám người"],[11,326420211,326420211,"Bóng sáng sinh mệnh vào biển tinh thần tăng độ thân hoà"],[12,326420211,326420211,"Tranh giành học sinh chạm tình cũ đổi lấy nhượng bộ"]]],["Khảo hạch Sử Lai Khắc · Màn 4: Song dương thí luyện, chín người hợp săn",326420212,326420212,[[1,326420212,326420212,"Lên hạm nghe rõ chân tướng của tinh cầu thuộc địa"],[2,326420212,326420212,"Chìm vào giấc ngủ viễn hành đáp xuống Song Dương Tinh"],[3,326420212,326420212,"Dùng cỏ trèo xuống đất lập khế ước mười phần"],[4,326420212,326420212,"Đi sau nhặt tinh thể biết được nguy hiểm của Lam Dương"],[5,326420212,326420212,"Vây săn tam giác dẫn quái ép cung thủ ra tay"],[6,326420212,326420212,"Tiếng đàn khống song điêu băng khống hợp lực tiêu diệt"],[7,326420212,326420212,"Trả tinh thể thu nạp Huy Huy giữ bí mật ban đêm"],[8,326420212,326420212,"Phân công săn giết liên tục giành được sự an ổn"]]],["Khảo hạch Sử Lai Khắc · Màn 5: Viên vương phá vây, chín người về doanh",326420213,326420215,[[1,326420213,326420213,"Ngừng tham chuẩn bị lương thực mưu tính ngày thứ ba"],[2,326420213,326420213,"Bên thung lũng biểu quyết chia lương thực thăm dò rừng"],[3,326420213,326420213,"Đóng băng cả đàn sáu vượn cùng phá hai đầu"],[4,326420213,326420213,"Thu tinh thể chưa kịp lui Viên Vương đột kích"],[5,326420213,326420213,"Điệp lôi Băng Phượng liều mạng xuyên qua Song Dương"],[6,326420213,326420213,"Khoá tay cùng gấu mượn kích đâm xuyên đầu Viên Vương"],[7,326420213,326420213,"Linh cảm từ xa kinh động nhưng thấy không có nguy cơ"],[8,326420213,326420213,"Tàn quân ở lại bảo vệ người bị thương chờ đêm xuống"],[9,326420213,326420213,"Đêm biến đổi lộ bí mật đồng bạn giữ đúng lời hứa"],[10,326420213,326420214,"Cố thủ đồi núi định lại cách phân chia"],[11,326420215,326420215,"Toàn viên về doanh trại chín người cùng vào vòng trong"],[12,326420215,326420215,"Từ chối đổi nhỏ Tử Huy thống nhất phân chia lợi ích"],[13,326420215,326420215,"Nghi ngờ chuyến bay báo tin mừng nghe thầy dặn dò từ biệt"]]],["Chiến đội Hi Kỳ · Màn 1: Chính thức nhập viện, ba bạn chọn thầy",326420216,326420217,[[1,326420216,326420216,"Thầy rời đi trước tân sinh chính thức nhập học"],[2,326420216,326420216,"Chung tiền vào biệt thự thấy trận pháp tu luyện"],[3,326420216,326420216,"Bái kiến thầy Đường lập hẹn đoạt hạng nhất"],[4,326420216,326420216,"Thăm dò máu đổi huy chương mượn được hắc mộc"],[5,326420216,326420216,"Đòi nợ thuốc ép nhận làm đệ tử đích truyền"],[6,326420216,326420216,"Quỳ bồ đoàn cảm nhận biển tinh thần nhận chỉ dạy từ viện trưởng"],[7,326420216,326420216,"Hắc Huy căng trướng thân thể chuyển hoá thành hồn lực"],[8,326420216,326420217,"Quỳ quá sức mất thăng bằng một giọt cứu biển tinh thần"]]],["Chiến đội Hi Kỳ · Màn 2: Buổi học đầu rõ trách nhiệm, lần đầu tranh đồ đệ Sinh Mệnh",326420217,326420217,[[1,326420217,326420217,"Tiết đầu rõ phạt lập chí hướng chế tạo đấu khải"],[2,326420217,326420217,"Luân phiên trực ban lại tới trung tâm đổi thưởng"],[3,326420217,326420217,"Phòng quý tộc nhận sư huynh nghe rõ chuyện ký gửi"],[4,326420217,326420217,"Trả Hoàng Huy nộp duyệt phương pháp song sinh mới"],[5,326420217,326420217,"Đổi huy chương xuống hồ thử chuyển hoá sinh mệnh"],[6,326420217,326420217,"Tranh đệ tử kinh động Các sét cản Thụ lão dời người"],[7,326420217,326420217,"Tỉnh lại trong hồ lúc đêm thầy bị thương giục về"]]],["Chiến đội Hi Kỳ · Màn 3: Quái đội ra mắt, đấu hồn vượt cấp",326420218,326420218,[[1,326420218,326420218,"Ưu đãi đổi tiền mới thúc đẩy liên minh năm người"],[2,326420218,326420218,"Ẩn danh qua thẩm duyệt đăng ký chiến đội quái vật"],[3,326420218,326420218,"Song nhân phá ngũ hoàn lăn tiền thử nghiệm cấp bậc"],[4,326420218,326420218,"Giả yếu tiếp cận Thất Tinh Kiếm băng hỏa xuyên tim"],[5,326420218,326420218,"Hai nữ tử vượt giai tiếp tục cược vào đoàn chiến"],[6,326420218,326420218,"Giấu tiền cược cầu nhường chuyển sang cược tháo giáp"],[7,326420218,326420218,"Mượn khiên tránh nổ phá giáp loại bốn người đối phương"],[8,326420218,326420218,"Ngũ hành nuốt đòn đánh liên tiếp đánh bại hai người bạn"]]],["Chiến đội Hi Kỳ · Màn 4: Một mũi tên chấn trường, song võ được chẩn",326420218,326420224,[[1,326420218,326420218,"Song phụ trợ thức tỉnh cung thần một tiễn chấn kinh toàn trường"],[2,326420218,326420218,"Kinh hãi cầu y niêm phong video bàn chuyện bán đấu giá"],[3,326420218,326420218,"Chẩn trị cho Huy Huy nhận lễ vật từ chối bái sư"],[4,326420218,326420218,"Chia tiền trận đấu niêm phong tư liệu chờ bán lấy lời"],[5,326420218,326420218,"Như ý tụ sinh mệnh nhuận cốt áp chế hồn lực"],[6,326420218,326420218,"Thất bại khóc lóc than thở được bạn tốt cho mượn tiền"],[7,326420218,326420224,"Một tuần chăm chỉ tu luyện tạm rủ nhau ra khỏi thành"],[8,326420219,326420219,"Vung tay huỷ xe thể thao cự tuyệt kẻ quấy rầy"],[9,326420223,326420223,"Khởi hành về mẫu tinh tin tưởng giao tài chính cho Khanh Linh"],[10,326420223,326420223,"Chạm ký ức bóng hình bạc đau đớn rối loạn tâm thần"]]],["Chiến đội Hi Kỳ · Màn 5: Cửu thải vào tay, mỗi người gặp dị biến",326420224,326420225,[[1,326420224,326420224,"Sau giờ học kết bạn cùng nhau thưởng thức chim nướng"],[2,326420224,326420224,"Ngồi ghế chuyên biệt được học tỷ chỉ dẫn đấu giá"],[3,326420224,326420224,"Huyết mạch chấn động đấu giá thành công bảo thạch cửu thải"],[4,326420224,326420224,"Tiễn Thiên Thu về phòng băn khoăn chuyện mang họ Đường"],[5,326420224,326420224,"Mười hai lần nổ thân thử nghiệm buộc phải dừng lại"],[6,326420224,326420225,"Lĩnh ngộ thanh tâm dung hợp Bạch Long vào cơ thể"],[7,326420224,326420224,"Thổi đồng tiền mở túi dây leo kinh ngạc thấy dị thú sống"],[8,326420224,326420224,"Buông bỏ hận thù nhớ ơn bóng hình Bạch Sa hiện rõ"]]],["Chiến đội Hi Kỳ · Màn 6: Tinh hạch hoá rồng, dị thú thành linh",326420224,326420225,[[1,326420224,326420224,"Chạm tinh thể bi thương đàn rồng dung hoà song huyết mạch"],[2,326420224,326420225,"Mười giây hoá rồng vung kích xé rách hư không"],[3,326420224,326420224,"Dùng bản nguyên gọi thú kết huyết ấn thành hồn hoàn"],[4,326420224,326420224,"Hồn hoàn mới không có kỹ năng trái lại hút sinh mệnh"],[5,326420225,326420225,"Dâng tiền cổ nhận diện túi đằng chờ nội viện giám định"],[6,326420225,326420225,"Mượn cái gật đầu đổi túi đằng hối hận thì đã muộn"],[7,326420225,326420225,"Thăm Thiên Thu về lớp phụ trợ song thảo mất hiệu lực"],[8,326420225,326420225,"Mất năng lực giữ tự do khổ luyện chiến cơ đến kiệt sức"]]],["Chiến đội Hi Kỳ · Màn 7: Chia nghề học rèn, kim thú nuốt hồ",326420226,326420226,[[1,326420226,326420226,"Hỏi chuyện họ tên nắm tay nhau trở lại bàn ăn"],[2,326420226,326420226,"Đặt tên Kim Bàn Tử tính kế cho uống no nước Hải Thần Hồ"],[3,326420226,326420226,"Ba người bạn chọn nghề phụ quyết định theo nghề rèn"],[4,326420226,326420226,"Sợ long thú Kim Bàn Tử hợp thể tăng vọt sức mạnh"],[5,326420226,326420226,"Nắm tay giải toả hiềm khích cùng đến hiệp hội rèn"],[6,326420226,326420226,"Vung chuỳ rèn trầm ngân lần đầu làm quen nghề rèn"],[7,326420226,326420226,"Kim Bàn Tử uống cạn nước hồ phản hồi bổ ích cho chủ nhân"],[8,326420226,326420226,"Đêm thăm cửa sổ Hiên Vũ tung long quyền đẩy lui Uông Thiên Vũ"]]],["Chiến đội Hi Kỳ · Màn 8: Gặp lại Đường Lạc, sắt thường thông linh",326420227,326420312,[[1,326420227,326420227,"Chú cháu trùng phùng rèn sắt phàm trần hoá sinh linh"],[2,326420227,326420227,"Hơi ấm dẫn chuỳ lần đầu cảm nhận sắt phàm biến hoá"],[3,326420227,326420312,"Hai tuần vung chuỳ sắt mài giũa ổn định sức mạnh mới"],[4,326420312,326420312,"Để lại sắt rèn từ biệt Hiên Vũ về giải thích cho Khanh Linh"],[5,326420312,326420312,"Vận chuyển Long Biến đột phá cảnh giới ba hồn hoàn tím"]]],["Lịch luyện tinh cầu tài nguyên · Màn 1: Tu luyện nghèo lại đánh cược, liên thủ tranh thưởng",326420313,326420419,[[1,326420313,326420412,"Phân bổ thời gian khổ tu tiêu hao sạch tài nguyên tích luỹ"],[2,326420412,326420412,"Ngồi ghế nghèo bàn cá cược hẹn thêm trận đấu sáu người"],[3,326420413,326420416,"Bán tin giấu cấp bậc mời Tư Mã Tiên mở rộng trận đấu"],[4,326420417,326420417,"Bắt tay doạ đình đấu tranh được phần thưởng gấp đôi"],[5,326420417,326420417,"Viện trưởng cược lớn đặt niềm tin vào học viên lớp dưới"],[6,326420417,326420419,"Dùng phần thưởng cược chính mình toàn đội đóng cửa chuẩn bị"],[7,326420418,326420418,"Kim Bàn Tử thức tỉnh lớn lên lộ tay to vuốt sắc"],[8,326420419,326420419,"Ba nơi ngóng màn hình lo lắng dõi theo đệ tử"],[9,326420419,326420419,"Sắp đấu bán tin mật đảo ngược hoàn toàn kèo cược"]]],["Lịch luyện tinh cầu tài nguyên · Màn 2: Sương mù chia cường địch, thần kích định thắng",326420419,326460114,[[1,326420419,326420419,"Sương băng chia cắt cường địch vuốt sắc phá vỡ kim cốt"],[2,326420419,326420419,"Khống chế kép giải vây chia cắt kẻ địch đánh gục từng người"],[3,326420419,326420419,"Dụ địch bao vây vung kích liên tiếp chém hạ bốn đối thủ"],[4,326420419,326420419,"Xem trận nghe tiếng gầm nhớ lại hoàng kim kích"],[5,326420419,326420419,"Chia tiền thắng cược thành đại gia được phép bế quan tĩnh tu"],[6,326420419,326420419,"Tiệc mừng ăn gân địa long kích thích bản tính ăn của Kim Bàn Tử"],[7,326420419,326460114,"Từ chối cô lập Vũ Cách nỗ lực phấn đấu vươn lên"],[8,326420419,326420419,"Nhận trách nhiệm lần hai thua trận từ chức rời chiến đội"],[9,326420419,326420419,"Nghe lý do Vũ Cách rời đội thu lại lòng tự mãn"]]],["Lịch luyện tinh cầu tài nguyên · Màn 3: Song liên vào hồ, tích rèn để dành giáp",326420419,326480630,[[1,326420419,326420419,"Góp huy chương mua cặp sen băng hiểu thấu lòng nhau"],[2,326420419,326420419,"Bạch Ngân Long Thương trăm ức chốt màn không người mua"],[3,326420419,326420419,"Hỏi cách nuôi sen ở hồ Đường Nguyệt dùng quả dụ dỗ"],[4,326420420,326420420,"Xương cốt thức tỉnh bền bỉ tác chiến người thắng mất vị thế"],[5,326420422,326420422,"Thả cặp sen vào hồ tu luyện mỗi người tăng một cấp"],[6,326420422,326420721,"Trầm lặng tu luyện một tháng vững vàng tiến tới cuối kỳ"],[7,326420701,326480630,"Âm thầm theo dõi đường sao cầm thương lặng lẽ bảo hộ"]]],["Lịch luyện tinh cầu tài nguyên · Màn 4: Thiên đoán thành tài, chuẩn bị khảo, tụ đội",326420721,326420722,[[1,326420721,326420721,"Trầm ngân bốc sáng một thước lần đầu hoàn thành thiên đoán"],[2,326420721,326420721,"Đổi chuỳ rèn ba phần giúp Dương Anh Minh thông linh"],[3,326420722,326420722,"Đổi chuỳ mười phần tích luỹ trầm ngân chuẩn bị đúc giáp"],[4,326420722,326420722,"Gom tiền chuẩn bị thi đấu giá quả đắt đành dừng mua"],[5,326420722,326420722,"Mua giá cao vòng trữ vật giao Huy Huy chứa đồ"],[6,326420722,326420722,"Na Na xin thăm học trò liên bang phái người giám sát"]]],["Lịch luyện tinh cầu tài nguyên · Màn 5: Liên đội khai mỏ, nhà băng hộ thân",326420723,326420725,[[1,326420723,326420723,"Vũ Cách gia nhập đội ngũ chủ động nhường quyền chỉ huy"],[2,326420723,326420723,"Phi thuyền vượt không gian đáp xuống tinh cầu tài nguyên"],[3,326420723,326420723,"Nhiệm vụ khai thác năm kim loại buộc phải vượt đỉnh hiểm trở"],[4,326420723,326420723,"Chiến đội bị gió cuốn bung cánh bay chậm rãi hạ cánh"],[5,326420723,326420724,"Dựng nhà băng hộ thân đào khoáng suốt ba mươi sáu giờ"],[6,326420724,326420725,"Về căn cứ nhận thêm đề chuẩn bị khiên lại lên đường"]]],["Lịch luyện tinh cầu tài nguyên · Màn 6: Thổ linh trợ ải, liều thân đoạn hậu",326420725,326420727,[[1,326420725,326420725,"Thông hiểu thổ linh ngưng chiến vượt núi kết giao sinh linh"],[2,326420725,326420725,"Nguyên tố thổ trợ lực hộ pháp giúp Vũ Cách lên sáu hồn hoàn"],[3,326420725,326420725,"Dùng ba lớp khiên giữ mạng dựa vào phòng ngự rút xuống hố"],[4,326420725,326420725,"Liều mình bọc hậu bảo vệ bạn mọi người xông ra cứu viện"],[5,326420725,326420727,"Tận dụng cơ giáp chứa khoáng sản toàn đội thu hoạch lớn trở về"],[6,326420727,326420727,"Xem video giải toả tranh cãi cả lớp công nhận công lao"],[7,326420727,326420727,"Chia khoáng thạch hẹn làm đấu khải nhận rèn đúc cho đồng đội"]]],["Lịch luyện tinh cầu tài nguyên · Màn 7: Thầy trò gặp nhau, năm ngày chỉnh kỹ",326420729,326420802,[[1,326420729,326420729,"Đón cha mẹ và cô giáo dùng nước hồ tẩy trần"],[2,326420729,326420729,"Chạm chúc phúc nhớ lại long cốt nhận diện vảy rồng đại kích"],[3,326420729,326420729,"Kể hết chuyện nửa năm lắng nghe cô giáo chỉ dẫn tu luyện"],[4,326420729,326420802,"Năm ngày chỉnh đốn hồn kỹ cùng người thân và cô giáo"],[5,326420802,326420802,"Từ chối làm tài nguyên chọn ở lại gần bảo vệ đồ đệ"]]],["Lịch luyện tinh cầu tài nguyên · Màn 8: Đoạt thương ở đấu giá, Ngân Long đẩy lui địch",326420802,326420805,[[1,326420802,326420802,"Dẫn người thân đi xem đấu giá bảo vật giá trị vạn ức"],[2,326420802,326420802,"Thụ lão bảo vệ quan khách bị đứt tay mất thần thương"],[3,326420802,326420802,"Bạch Ngân Long Thương về tay Na Na đánh đuổi kẻ cướp"],[4,326420802,326420802,"Phong toả trường đấu điều tra giữ cường giả lại tra xét"],[5,326420802,326420802,"Uông Thiên Vũ thử thăm dò trái lại bị tổn thương thần thức"],[6,326420802,326420802,"Cố nhân nhận ra thần thương không tiết lộ tên cũ"],[7,326420802,326420802,"Không muốn mộng cũ tái diễn tìm người khác gánh tội thay"],[8,326420805,326420805,"Cha mẹ từ biệt trở về Na Na được ở lại cùng mẫu tinh"],[9,326420805,326420805,"Cơ giáp thần cấp nửa giờ tiêu diệt toàn bộ hạm đội"],[10,326420805,326420805,"Giảng viên vừa gặp đã âm thầm điều tra Na Na"]]],["Cả lớp tranh suất · Màn 1: Cả lớp liên danh tranh lễ Thú Thần",326420808,326480909,[[1,326420808,326420808,"Xem cảnh diệt hạm đội thỉnh giáo Đường Chấn Hoa về tinh chiến"],[2,326420808,326421107,"Ba tháng luyện khoáng sản vững vàng rèn luyện song giáp"],[3,326420815,326480814,"Dốc sạch huy chương ngâm hồ suốt sáu năm kiên trì theo đội"],[4,326420910,326480909,"Hoá giải oán xưa khổ học thăng lên quân hàm thiếu tá"],[5,326421107,326421107,"Tranh suất xem lễ Thú Thần Đường Vũ Cách hẹn khiêu chiến"],[6,326421107,326421115,"Cả lớp cùng ký tên liên danh nguyện cùng nhau tiến thoái"],[7,326421110,326421110,"Hai thế lực lớn bảo lãnh cho phép Thú Thần xung kích thần cấp"],[8,326421115,326421115,"Rèn thành cấp bốn mượn huy chương đặt cược chiến thắng"]]],["Cả lớp tranh suất · Màn 2: Cường khống thắng lôi, chân kích đẩy lui cốt",326421116,326421118,[[1,326421116,326421116,"Băng tuyết khống chế cực mạnh cắt đứt cuồng điện của đối thủ"],[2,326421116,326421116,"Vũ Cách xin giáng hai lớp để gia nhập vào ban một"],[3,326421116,326421117,"Nội viện theo dõi vụ cá cược muốn khảo nghiệm tâm tính"],[4,326421117,326421117,"Cược hết tài sản tự mình ra trận để cầu thắng lợi"],[5,326421118,326421118,"Vượt ải được phê chuẩn mới biết rõ tin tức Thú Thần"],[6,326421118,326421118,"Dùng huy chương đen mặc cả ép đối thủ tháo đấu khải"],[7,326421118,326421118,"Dùng kích giả dụ cướp đại kích thật kịp thời nương tay"]]],["Cả lớp tranh suất · Màn 3: Tiền lớn mua bảo, chuẩn bị chiến đao khách",326421118,326421120,[[1,326421118,326421118,"Mang số tiền khổng lồ từ chối trung gian mời lão sư vào"],[2,326421118,326421118,"Xem khắp các trân phẩm nhìn trúng linh chi quý giá"],[3,326421118,326421118,"Nhờ giảm giá của lão sư mua bảo vật giúp đỡ bạn bè"],[4,326421118,326421118,"Biết nhiệm vụ nguy hiểm vẫn chuẩn bị sẵn đường lùi"],[5,326421119,326421119,"Chọn Đinh Trác Hàm lập trận chia bảo vật cường hoá cơ thể"],[6,326421119,326421119,"Vết sẹo trên ngực khó quên tranh suất để báo đáp bạn bè"],[7,326421119,326421120,"Bộc phát huyết mạch xuống hồ thúc đẩy hồi phục lực huyết mạch"]]],["Cả lớp tranh suất · Màn 4: Tam khống đoạn đao, liên thắng trả nợ",326421120,326421120,[[1,326421120,326421120,"Lam Hiên Vũ phối hợp khống chế đoạn đao, đánh bại lớp bốn"],[2,326421120,326421120,"Uông Thiên Vũ theo dõi vụ cá cược mới hay tiền cạn sạch"],[3,326421120,326421120,"Lam Hiên Vũ đổi thưởng trả nợ và cảm nhận dược hiệu bạo huyết quả"],[4,326421120,326421120,"Đường Vũ Cách cự tuyệt giữ lại, chuyển sang lớp học ấm áp hơn"],[5,326421120,326421120,"Na Na vượt đại lục chạy đến, hoá nước thành tinh thể chỉ điểm"],[6,326421120,326421120,"Món quà gặp mặt sưởi ấm trái tim Đường Vũ Cách"]]],["Cả lớp tranh suất · Màn 5: Đốt giáp dung tiễn, cưỡng phá nhị khải",326421122,326421123,[[1,326421122,326421122,"Năm người dốc sức công kích, ép đối thủ tung nhị tự đấu khải"],[2,326421122,326421122,"Đốt đấu khải nung chảy mũi tên, Lam Hiên Vũ phóng kích định thắng"],[3,326421122,326421122,"Lam Hiên Vũ phát thánh quả trị thương, khoảng cách tỷ đệ thu hẹp"],[4,326421122,326421122,"Ba mươi huy chương tím đổi lấy giao ước kéo dài một phút"],[5,326421123,326421123,"Giữ lại tiền cược, cả nhóm cùng Na Na xếp lại chiến trận hợp lực"],[6,326421123,326421123,"Anh Lạc Hồng kiểm điểm các giáo viên và kín đáo bổ sung chỗ dự lễ"]]],["Cả lớp tranh suất · Màn 6: Cả lớp cầm cự, Bỉ Mông thức tỉnh",326421123,326421209,[[1,326421123,326421124,"Bảy người ngâm hồ miễn phí, đối đầu học trưởng tam tự đấu khải"],[2,326421124,326421124,"Năm người hợp lực vẫn bị Trịnh Long Giang phá tan chiến trận"],[3,326421124,326421124,"Kim Bỉ Mông thức tỉnh, đón đỡ quyền phong dũng mãnh của Trịnh Long Giang"],[4,326421124,326421124,"Na Na mượn thân Lam Hiên Vũ khống chế nguyên tố, nuốt ngược hắc động"],[5,326421124,326421124,"Hết giờ vượt ải, chịu phạt bồi thường khán đài bị huỷ hoại"],[6,326421124,326421124,"Vé cược của Tiền Lỗi bù tiền phạt, tiền thưởng vẫn dư huy chương tím"],[7,326421125,326421125,"Uông Thiên Vũ công nhận thực lực mượn ngoài, tăng thêm độ khó nhiệm vụ"],[8,326421125,326421209,"Nửa tháng luyện cơ giáp trắng, tập ngã rèn khả năng thăng bằng"]]],["Tinh Linh Tinh · Màn 1: Đường xa xem lễ, Hổ Vương nhận em",326421210,326421225,[[1,326421210,326421210,"Lên đường tới Tinh Linh Tinh, hoá giải trước mối giận lây"],[2,326421210,326421210,"Uông Thiên Vũ lên tàu giảng về thiên kiếp và tuyển chọn song phương"],[3,326421210,326421224,"Mười lăm ngày ngậm quả tu luyện, vượt qua ba lần không gian nhảy vọt"],[4,326421224,326421224,"Nữ Vương đích thân nghênh đón, Nguyên Ân Huy Huy theo bà ngoại về cung"],[5,326421224,326421224,"Trên đường xuyên rừng lần đầu nghe Tiêu Khải kể về ngoại địch vũ trụ"],[6,326421224,326421224,"Bạch Hổ xông vào phòng đòi gãi ngứa và chiếm giường"],[7,326421224,326421224,"Hổ Vương biến mất khiến các đại hung thú kinh động"],[8,326421225,326421225,"Đổi quả lừa lấy hộp bạc, Lam Hiên Vũ kết nghĩa với tiểu Hổ Vương"]]],["Tinh Linh Tinh · Màn 2: An Lạc song tuyển, bầy thú chọn người",326421225,326421225,[[1,326421225,326421225,"Các phe cùng vào An Lạc Viên tham gia tuyển chọn song phương"],[2,326421225,326421225,"Giăng lưới bắt rắn, Vũ Thiên thử đao nhận được hồn thú đồng hành"],[3,326421225,326421225,"Lam Hiên Vũ tăng phúc huyết mạch khiến Kinh Cức Long đổi ý theo Lưu Phong"],[4,326421225,326421225,"Bầy thú vâng mệnh tụ hội, uy áp vảy rồng trấn áp toàn trường"],[5,326421225,326421225,"Mọi người chọn được bạn đồng hành mạnh, tiếng đàn Lam Mộng Cầm về không"],[6,326421225,326421225,"Chấp nhận tàn phách vượn vàng, kết khế ước nhờ Kim Cương Phỉ Phỉ"],[7,326421225,326421225,"Bầy thú đi theo trở về khiến các đoàn dẫn dắt kinh ngạc"],[8,326421225,326421225,"Lam Mộng Cầm hỏi về phượng linh, Kinh Cức Long chỉ sang Phỉ Thuý Thiên Nga"],[9,326421225,326421225,"Âm Dương Hỗn Độn Điểu vượt quy ước, tạm hoãn nghi thức ký khế ước"]]],["Tinh Linh Tinh · Màn 3: Lặn hồ ăn quả, hổ hoá nhân hình",326421225,326421227,[[1,326421225,326421225,"Giả vờ vô tội chờ được cấp phép ký kết khế ước"],[2,326421225,326421225,"Bạch Hổ cõng vào rừng sâu, nam tử mắt vàng nghiệm chứng huyết mạch"],[3,326421225,326421225,"Lặn qua hồ quang ám suýt ngạt thở mới vào được sơn động"],[4,326421225,326421225,"Toàn lớp kết khế ước, chính thức xác lập lớp thực nghiệm"],[5,326421225,326421226,"Dùng Thiên Tử Quả đốt cháy huyết mạch cùng nhau tu luyện"],[6,326421226,326421226,"Lam Hồ Điệp hoá nhân hình, tặng quả rồi cùng Lam Hiên Vũ về trại"],[7,326421226,326421227,"Ảo Chi Tinh Linh Long trong bí cảnh chọn Nguyên Ân Huy Huy đồng hành"]]],["Tinh Linh Tinh · Màn 4: Đế Thiên nhận chủ, song hung thành linh",326421227,326460111,[[1,326421227,326421227,"Song long độ kiếp phó thác tộc quần, bảo lưu mầm sống"],[2,326421227,326421227,"Nhớ về người thân, Đống Thiên Thu đổi tên lại thành Bạch Tú Tú"],[3,326421227,326421227,"Hai đại hung thú đêm khuya đến thăm, chọn học viên khác làm vật chủ"],[4,326421227,326421227,"Thú Thần Đế Thiên nhận chủ, gửi lại thần hạch rồi chìm vào giấc ngủ"],[5,326421227,326421228,"Bích Cơ dung hoà song võ hồn, dung nhập vào thân thể Lam Mộng Cầm"],[6,326421227,326421227,"Ma Hậu nhận ra thân phận Bạch Sa, hẹn cùng Bạch Tú Tú thành thần"],[7,326421228,326421228,"Bữa sáng báo tin vui, Lam Hiên Vũ giấu bí mật Đế Thiên lên phi thuyền"],[8,326421228,326430118,"Trên đường về chăm chỉ rèn đúc kim loại huyết văn chế tác đấu khải"],[9,326430112,326460111,"Châu Bành Triển khổ luyện gai nhọn để cầu cơ hội cùng sàn thi đấu"],[10,326430113,326430113,"Thụ lão theo chỉ dẫn của Vĩnh Hằng Chi Thụ ngầm định người truyền thừa"]]],["Tinh chiến thực nghiệm · Màn 1: Lớp sao lập ước, hoàn sinh mệnh chọn chủ",326430119,326430121,[[1,326430119,326430119,"Lớp thực nghiệm tinh chiến chính thức thành lập"],[2,326430119,326430119,"Lớp trưởng dạy lái chiến cơ, Đinh Trác Hàm chọn trải nghiệm kích thích"],[3,326430119,326430119,"Phán đoán trước quỹ đạo ẩn thân, truy đuổi bắn nổ chiến cơ U Linh"],[4,326430119,326430119,"Bạch Tú Tú mở lòng rơi lệ, Lam Hiên Vũ hứa bảo hộ trọn đời"],[5,326430119,326430120,"Đúc kim loại chuẩn bị bán nợ đấu khải và chia quả tu luyện"],[6,326430120,326430120,"Cho nợ đấu khải giá ba huy chương tím, cả lớp ùa vào đăng ký"],[7,326430120,326430120,"Thẳng thắn từ chối hứa hẹn nặng nề, ngược lại được nhận Vận Mệnh Chi Hoàn"],[8,326430120,326430121,"Bảy người uống sinh mệnh quả, huyết mạch tập thể tiến hoá"],[9,326430120,326430120,"Phá lệ tặng huy chương đỏ, bảo vệ người nắm giữ Vận Mệnh Chi Hoàn"]]],["Tinh chiến thực nghiệm · Màn 2: Hợp luyện chuẩn bị bay, thi ở Thiên Đường Tinh",326430121,326490303,[[1,326430121,326430420,"Bận rộn học tập giao kim loại, dùng ba quả đổi huy chương đen"],[2,326430304,326490303,"Ánh nhìn ngoài cửa sổ thúc đẩy Tinh Toàn nỗ lực vươn lên"],[3,326430420,326430420,"Bảy người tập dượt phối hợp, thể hiện sở trường và hồn kỹ mới"],[4,326430420,326430420,"Viện trưởng bàn cách mài giũa tâm tính, chuyển sang thỉnh giáo Đường Môn"],[5,326430422,326430422,"Chia nhóm thi cử được thưởng quả, Lam Hiên Vũ lắng nghe nhiệm vụ thật sự"],[6,326430423,326430423,"Người dẫn đội đơn độc đón học viên hung hăng phóng lên vũ trụ"],[7,326430423,326430425,"Ba ngày thay nhau điều khiển chiến hạm, nghiền ngẫm kỹ cẩm nang thao tác"],[8,326430425,326430425,"Đặng Bác giới thiệu tình hình Thiên Đường Tinh, nhờ giải cứu người Đường Môn"],[9,326430425,326430427,"Nộp tiền đi qua trùng động, hạ cánh xuống Thiên Đường Tinh"]]],["Tinh chiến thực nghiệm · Màn 3: Hắc Giác bị vây, cưỡng xông Đại Hắc Nha",326430427,326430429,[[1,326430427,326430429,"Ăn gà nướng bị tống tiền, cả nhóm tức tốc chạy tới thành Hắc Giác"],[2,326430429,326430429,"Nhận phòng khách sạn bỗng đón đề thi rời khỏi tinh cầu"],[3,326430429,326430429,"Bẻ gãy tay chấn nhiếp quán trọ, đổi lấy hơn một trăm đồng tiền"],[4,326430429,326430429,"Đến Truyền Linh Tháp hỏi cách về hạm thì được thiếu nữ có ý tốt can ngăn"],[5,326430429,326430429,"Đổi kế hoạch bắt cóc người dẫn đội, cả nhóm xông vào Đại Hắc Nha"],[6,326430429,326430429,"Thử ràng buộc súng đôi, tiện tay mua luôn trọng pháo"],[7,326430429,326430429,"Từ chối trả tiền cưỡng đoạt hàng, ép Hồn Thánh phải đỡ pháo"]]],["Tinh chiến thực nghiệm · Màn 4: Phá quán thoát vây, áp giải thầy đoạt hạm",326430429,326430504,[[1,326430429,326430429,"Liên tục khống chế ma đầu Huyễn Ma, cướp sạch trang bị cấy ghép"],[2,326430429,326430429,"Phá đấu khải huỷ cánh tay, cho nổ tung cửa tiệm rồi đột phá vòng vây"],[3,326430429,326430429,"Đặng Bác lái xe cứu viện, thân phận bảo vệ ngầm bại lộ"],[4,326430429,326430430,"Phong ấn người dẫn đội, lui về cứ điểm nghỉ ngơi chỉnh đốn"],[5,326430430,326430502,"Lái xe tàng hình rời thành, áp giải Đặng Bác quay về chiến hạm"],[6,326430502,326430502,"Ép lấy quyền hạn hệ thống, lần đầu tiên tự mình lái chiến hạm"],[7,326430502,326430504,"Chế độ bán tự động ổn định vượt qua trùng động không gian"]]],["Tinh chiến thực nghiệm · Màn 5: Ẩn hạm về nhà, song long định uyên",326430504,326430515,[[1,326430504,326430504,"Phóng bốn quả đạo đạn phục kích, chiến hạm tàng hình thoát khỏi truy đuổi"],[2,326430504,326430506,"Bàn mưu chiếm luôn hạm bạn, tăng tốc quay về mẫu tinh"],[3,326430506,326430506,"Cất giấu chiến hạm giải tán giải cứu Đặng Bác, ai về nhà nấy trốn"],[4,326430506,326430506,"Giải cứu Đặng Bác che chở học trò, ngỡ ngàng hay tin mất luôn chiến hạm"],[5,326430506,326430506,"Mượn cớ khiêu chiến vào trường, cuối cùng cũng được gặp Na Na"],[6,326430506,326430506,"Mọi người tản về nhà, người mẹ chăm sóc con ngủ say"],[7,326430506,326430506,"Na Na ngăn trận chiến mỏi mệt, đưa học trò về nơi cư trú"],[8,326430506,326430506,"Hai hung thú bái kiến chủ nhân, giấu đi nỗi đau năm xưa"],[9,326430507,326430513,"Bảy ngày dạo chơi thảnh thơi, tìm lại cảm giác ấm áp gia đình"],[10,326430513,326430515,"Song long tranh đấu trong thức hải, xoay vòng thần châu trấn định vực sâu"]]],["Tinh chiến thực nghiệm · Màn 6: Thầy hộ ước chiến, thắng hạm về viện",326430516,326430517,[[1,326430516,326430516,"Ước chiến sau mười ngày, viện trưởng đích thân nghênh đón học viên"],[2,326430516,326430516,"Tử Cực Ma Đồng phá đỉnh, Lam Hiên Vũ dùng tam nguyên tố đoạt thắng"],[3,326430516,326430516,"Triều băng liên tục biến hoá, Bạch Tú Tú định đoạt băng tinh long phượng"],[4,326430516,326430516,"Tặng kim loại hiếm, đổi lấy bài giảng mỗi tuần của Na Na"],[5,326430516,326430516,"Nuốt sấm sét dẫn xuống mặt đất, phá tan thế trận song tử"],[6,326430516,326430516,"Trị liệu vết thương do sét, dừng thi đấu dặn dò tu luyện ổn định"],[7,326430517,326430517,"Về viện bật lại máy liên lạc, thầy trò bảo vệ nhau trước chất vấn"],[8,326430517,326430517,"Trần thuật lại quá trình thoát nạn, lái câu chuyện thành việc bảo vệ chiến hạm"],[9,326430517,326430517,"Thụ lão và Uông Thiên Vũ phối hợp, tặng luôn chiến hạm làm quà"],[10,326430517,326430517,"Giao chiến hạm xả hàng trang bị, đặt mua bảy cỗ Thiên Dực"]]],["Long Nguyên Tinh · Màn 1: Tích học thành giáp, giả về tu duyên nhà",326430519,326490304,[[1,326430519,326451118,"Hai năm rưỡi tích luỹ nền tảng, hoàn thành cả cơ giáp và đấu khải"],[2,326440205,326440205,"Bị mỉa mai nét mặt đàn ông, Vương Vũ San nổi giận đánh gãy chân đối phương"],[3,326450102,326450102,"Từ chối dự lễ thành nhân cùng cha, một mình ra bờ Hải Thần Hồ"],[4,326450905,326490304,"Hiểu lầm rơi xuống nước, đổi lấy nhiều năm né tránh của Triệu Kiến Thành"],[5,326451119,326451123,"Năm ngày về nhà thăm mẹ cha, trò chuyện về áp lực nơi tiền tuyến"],[6,326451119,326451121,"Rảnh rỗi so tài vô tình đả thương bạn, Tiền Lỗi ở lại chăm sóc Lưu Phong"],[7,326451119,326451119,"Hai cha con cùng tấu đàn, sưởi ấm toàn bộ Băng tộc"],[8,326451119,326451119,"Nhượng lại bằng sáng chế, cùng nghiên cứu chế tạo Thần Cấp Thiên Dực"],[9,326451123,326451123,"Về mẫu tinh được đạo sư cho phép đột phá, nhận tin nhắn từ Đường Lạc"],[10,326451123,326451123,"Chuẩn bị biểu diễn tại khách sạn, Nhạc Khanh Linh tranh lấy phòng bao"]]],["Long Nguyên Tinh · Màn 2: Song hung hoá hình, lại thám đường Đấu Thiên",326451124,326451128,[[1,326451124,326451124,"Đạt ngũ hoàn, hai đại hung thú hoá thành hình tượng long phượng"],[2,326451124,326451125,"Bốn hồn hoàn màu đen thành hình, tiên chi củng cố vững chắc căn cơ"],[3,326451125,326451126,"Khai giảng hỏi lại nguyện vọng, Lam Hiên Vũ quyết tâm bảo hộ toàn lớp"],[4,326451126,326451126,"Đăng ký Đấu Thiên Giả, xem xét độ khó thận trọng chọn nhiệm vụ"],[5,326451126,326451126,"Hai quả dưa vàng đổi kinh nghiệm nhiệm vụ"],[6,326451127,326451127,"Cả lớp đồng lòng nhận nhiệm vụ Long Nguyên Tinh"],[7,326451127,326451127,"Cái nắm tay xoa dịu nỗi đau mất trí nhớ"],[8,326451127,326451127,"Đường Lạc hát bài mới tặng Sử Lai Khắc và Đường Môn"],[9,326451127,326451127,"Bạch Tú Tú hỏi ân nhân nhưng Đường Lạc không nhớ"],[10,326451127,326451128,"Đường Lạc dẫn dắt Lam Hiên Vũ học dung đoán"]]],["Long Nguyên Tinh · Màn 3: Đổ bộ độc tinh, lần đầu cứu quân bạn",326451129,326451211,[[1,326451129,326451211,"Mười ba ngày bay tới hành tinh độc Long Nguyên Tinh"],[2,326451211,326451211,"Phân chia năm tổ bắt đầu thực chiến săn nguyên long"],[3,326451211,326451211,"Kiềm chế cơn giận bám theo đội cơ giáp trinh sát"],[4,326451211,326451211,"Thu nhặt xác nguyên long nghi ngờ sinh mệnh kim loại"],[5,326451211,326451211,"Tách kim trảm nguyên long giải cứu quân bạn"],[6,326451211,326451211,"Thiên Dực trinh sát phát hiện vạn con nguyên long tụ tập"],[7,326451211,326451211,"Bảy chiếc Thiên Dực chở bạn về nhận lệnh điều động"],[8,326451211,326451211,"Đội hình học viên xung phong được quân đội che chở"]]],["Long Nguyên Tinh · Màn 4: Giữ trận đầu thành, cục diện cuồng chiến nguy hiểm",326451211,326451211,[[1,326451211,326451211,"Hủ thực và Bích Phượng chấn động quân tâm"],[2,326451211,326451211,"Trận hình ma sát hai lượt giữ vững cuộc chiến dài"],[3,326451211,326451211,"Trên đầu thành bốn người cùng nhau đột phá cảnh giới"],[4,326451211,326451211,"Tiền Lỗi thị huyết cuồng sát suýt làm đả thương đồng đội"],[5,326451211,326451211,"Hỗn Độn Thần Quang áp chế thúc đẩy nguyên long dị biến"],[6,326451211,326451211,"Biến hình chiến cơ đoạn hậu kiềm chế nguyên long cấp tám"],[7,326451211,326451211,"Đoạt tinh hạch gặp tự bộc được cơ giáp đỏ cứu nguy"],[8,326451211,326451211,"Nhận sai và an ủi nỗi sợ mất người thân của Tú Tú"]]],["Long Nguyên Tinh · Màn 5: Chia công săn luyện, bên hồ dặn hậu sự",326451212,326451229,[[1,326451212,326451212,"Chia đều thu hoạch lập ước phân đội săn rèn luyện"],[2,326451212,326451212,"Cảm ơn Lôi Quân Trạch hiểu rõ thăng cấp gian nan"],[3,326451212,326451219,"Tám ngày săn luyện tích luỹ điểm tích luỹ và kim loại"],[4,326451219,326451228,"Về trường nhận điểm tích luỹ dùng cho hai nơi"],[5,326451224,326451224,"Tiểu Bảo lẻn vào bảo động trộm biến đổi hồn cốt"],[6,326451228,326451229,"Gửi cơ giáp sửa trận pháp rồi ngủ say giữa Hải Thần Hồ"],[7,326451228,326451228,"Thụ lão cùng Đường Nguyệt bàn bạc việc truyền thừa bên hồ"]]],["Long Nguyên Tinh · Màn 6: Thiên Dực thành danh, thần điện nhận huyết",326451229,326451231,[[1,326451229,326451229,"Cả lớp đăng ký thành lập chiến đội Tam Thập Tam Thiên Dực"],[2,326451229,326451229,"Thiếu chi viện dò khoáng đến nhờ cậy Đường Môn"],[3,326451229,326451229,"Bảy người gia nhập Đường Môn đổi lấy toàn lực trợ giúp"],[4,326451229,326451229,"Hỏi Đường Chấn Hoa biết được tiêu chuẩn Sử Lai Khắc Thất Quái"],[5,326451229,326451229,"Nghi lễ gia nhập Đường Môn trước Anh Hùng Điện"],[6,326451229,326451229,"Đế Thiên thức tỉnh nói rõ huyết mạch song long vương"],[7,326451229,326451229,"Đứng ở sân thượng Đường Lạc thoáng thấy bóng Lam Hiên Vũ"],[8,326451229,326451229,"Cảm ứng huyết mạch từ xa báo tin vui cho gia đình"],[9,326451229,326451231,"Được truyền tuyệt kỹ thuê chiến hạm chuẩn bị xuất phát"]]],["Thiên Dực sơ hành · Màn 1: Phục kích hải tặc, ẩn hạm bán vàng",326451231,326460104,[[1,326451231,326451231,"Nhận chiến hạm và biểu quyết kế hoạch cướp hải tặc"],[2,326451231,326460104,"Thay phiên trực lái Thiên Dực vượt qua trùng động"],[3,326460104,326460104,"Phục kích bắt hai chiến hạm cướp lấy đồ tiếp tế"],[4,326460104,326460104,"Ngầm đặt Diệt Thần Đạn trọng thương hạm đội Tử Hỏa"],[5,326460104,326460104,"Thẩm vấn tù binh chọn đường bán xác chiến hạm"],[6,326460104,326460104,"Đến hành tinh hoang vào chợ chờ định giá chiến hạm"],[7,326460104,326460104,"Gặp Hắc Ám Tinh Linh dằn lại mối thù xưa"],[8,326460104,326460104,"Bán hạm đổi kim loại từ chối buôn bán nô lệ"]]],["Thiên Dực sơ hành · Màn 2: Ám thám không công, về trường tranh suất",326460104,326460114,[[1,326460104,326460104,"Nguyên Ân Huy Huy kể mối thù bộ tộc nhờ chuyển lời bà ngoại"],[2,326460104,326460104,"Dò khoáng không có kết quả kịp thời dừng lại"],[3,326460104,326460104,"Lưu Quế Đinh cấy châm hiệu trung rồi trở về hạm ẩn hình"],[4,326460110,326460110,"Về trường nhận trận đấu tranh giành suất vào nội viện"],[5,326460110,326460110,"Lớp năm thứ sáu quyết tâm lấy lại danh dự năm xưa"],[6,326460110,326460110,"Na Na bước qua cổng bạc đến thăm và chỉ điểm võ công"],[7,326460111,326460111,"Đường Môn nghiệm thu chiến quả bổ sung thêm quân nhu"],[8,326460111,326460114,"Phân chia nhân lực hộ tống và bí mật diễn tập trận hình"]]],["Thiên Dực sơ hành · Màn 3: Từng trận tranh phong, tám chọi một định",326460114,326460117,[[1,326460114,326460114,"Đường Vũ Cách nối tiếp thần quang phá giải phản thương"],[2,326460114,326460114,"Mũi tên ngọc hoá mở màn trận đấu thứ hai"],[3,326460114,326460114,"Nguyên Ân Huy Huy hoá Tinh Linh Thể phá vỡ Ngọc Lĩnh Vực"],[4,326460114,326460114,"Lưu Phong chớp nhoáng huỷ Khô Lâu Vương rồi nhận thua"],[5,326460114,326460114,"Thụ lão cùng Uông Thiên Vũ bàn bạc nâng đỡ lớp thực nghiệm"],[6,326460114,326460114,"Song kiếm Bi Hỉ chặt đứt Lam Ngân Thảo"],[7,326460114,326460114,"Long biến thắng song kiếm Ma Hậu thức tỉnh trong tiếng rồng"],[8,326460114,326460114,"Bảy người hợp lực ấn định tỉ số tám trên một"],[9,326460114,326460117,"Hỏi chuyện đạn pháo chuẩn bị khởi hành tới Sâm La Tinh"],[10,326460114,326460114,"Bảy người được bí mật xếp vào danh sách Sử Lai Khắc Thất Quái"],[11,326460114,326460114,"Diêm Khải Luân luyện tập cùng Tượng Thần mong vào nội viện"]]],["Sâm La Tinh · Màn 1: Tới Sâm La, song tuyền nhận tổ duyên",326460117,326460122,[[1,326460117,326460121,"Tới Sâm La Tinh hẹn ước thử nghiệm đấu thú"],[2,326460121,326460121,"Đại sư huynh Lâm Mạch Hoa dẫn Lam Hiên Vũ đi hiểu rõ trách nhiệm"],[3,326460121,326460121,"Hai lần ném đại kích vượt qua thử thách sát ý"],[4,326460121,326460121,"Trả Mệnh Vận Chi Hoàn được tán thành tiến vào song tuyền"],[5,326460121,326460121,"Song thảo kinh động Thái Thản Cự Viên Nhị Minh"],[6,326460121,326460121,"Hẹn ở lại một tháng tôi luyện kim thân"],[7,326460122,326460122,"Thay đổi trận hình cho ba người thử sức đánh đơn"]]],["Sâm La Tinh · Màn 2: Năm người luân chiến, toàn thắng sân nhà",326460123,326460123,[[1,326460123,326460123,"Lam Hiên Vũ dùng huyết mạch hỗ trợ toàn đội trên sân khách"],[2,326460123,326460123,"Tứ nguyên tố phong bạo đánh bại Mãnh Mã Thần Lực"],[3,326460123,326460123,"Đại Minh Nhị Minh nhận ra huyết mạch nguyện ý bảo vệ cháu"],[4,326460123,326460123,"Bạch Tú Tú dụ địch tự thương khéo léo đả bại hồn sư tám hoàn"],[5,326460123,326460123,"Ngọc Hoàng Tịnh Ảnh giúp Lam Mộng Cầm đoạt trận thắng thứ ba"],[6,326460123,326460123,"Kỳ Lân mượn sức tiễn quyết định thắng lợi năm không"],[7,326460123,326460123,"Lam Hiên Vũ chịu áp lực xếp trận đấu thú"]]],["Sâm La Tinh · Màn 3: Đấu thú tiếp sức, ải cuối áp trục",326460124,326460124,[[1,326460124,326460124,"Lưu Phong nhắm mắt diệt báo mượn đà đâm gấu"],[2,326460124,326460124,"Khoá chặt không gian phá vỡ phân thân bạch viên"],[3,326460124,326460124,"Đốt cháy đấu khải chém tan hỏa diễm giành bốn trận thắng"],[4,326460124,326460124,"Tiền Lỗi tóm Thuý Ma Điểu vật ngã Thiết Bối Long doạ Thanh Điểu"],[5,326460124,326460124,"Hoàng Kim Sư Hổ xuất hiện đánh bay Tiền Lỗi"],[6,326460124,326460124,"Huy Huy cùng Vũ Cách tiếp sức chặn đứng các cường thú"],[7,326460124,326460124,"Tú Tú lui hồ đả thương thử hổ thẹn đổi người"],[8,326460124,326460124,"Nhớ ơn Bích Cơ hồn thú nhường ải đổi người đấu"]]],["Sâm La Tinh · Màn 4: Long uy phá kỷ lục, động cốt chọn bạn",326460124,326460124,[[1,326460124,326460124,"Long uy đẩy lui Xích Cầu phá kỷ lục đấu thú"],[2,326460124,326460124,"Sáu bạn được ban hồn cốt Tiền Lỗi cũng ở lại tu luyện"],[3,326460124,326460124,"Vào động chọn hồn cốt Đế Thiên lại xuất hiện"],[4,326460124,326460124,"Hồn linh chọn hồn cốt giúp sáu người cường hoá bản thân"],[5,326460124,326460124,"Tiền Lỗi tin lầm thánh long vô tình dung hợp đầu cốt"],[6,326460124,326460124,"Người hầu cũ Tầm Bảo Thú nhận chủ kể chuyện thần tai"],[7,326460124,326460124,"Lam Hiên Vũ hao phí máu bóc đầu cốt ký khế ước chủ tớ"],[8,326460124,326460124,"Tiệc mừng công hiểu rõ vai trò dự bị Thất Quái"]]],["Sâm La Tinh · Màn 5: Thụ tinh thúc thuốc, song tuyền luyện thân",326460125,326480225,[[1,326460125,326460125,"Ba giọt tinh hoa thụ lão mở ra hy vọng mới"],[2,326460125,326460125,"Ba giọt tinh hoa ngưng tụ linh khí thúc chín tiên thảo"],[3,326460125,326460204,"Mười một ngày tôi luyện thể phách trong Băng Hỏa Song Tuyền"],[4,326460204,326460209,"Nuôi dưỡng tiên dược đổi lấy tu luyện lập giao ước mới"],[5,326460209,326460218,"Nhị Minh thị phạm quyền pháp dạy vận dụng toàn thân lực"],[6,326460219,326460223,"Về trường biết tin tháo gỡ giới hạn trút bỏ áp lực"],[7,326460226,326480225,"Làm nhiệm vụ đúc đấu khải hướng tới ngày tốt nghiệp"]]],["Học phái Sinh Mệnh · Màn 1: Trường tu sắp xong, mỗi nhà giấu lo",326460304,326490303,[[1,326460304,326490303,"Ba năm dung hợp Lăng Vũ Mặc luyện thành Vũ Ma"],[2,326470219,326470318,"Khuyên chọn người khác khiến Nhạc Khanh Linh đau lòng"],[3,326470304,326470304,"Thầy cô chứng kiến Trịnh Long Giang cùng Sam Uý kết hôn"],[4,326470317,326480316,"Lam Băng bệnh nặng nghiêm lệnh Lam Mộng Cầm tốt nghiệp trước"],[5,326470627,326470627,"Hai thần cấp phá sương mù trở về tay trắng không rõ nguyên nhân"],[6,326480211,326480211,"Bị tập kích ở hang đỏ khiến một chết một bị thương"],[7,326480216,326480216,"Mua lẫn trong đá đấu giá được bảo thạch Tinh Diệu"],[8,326480225,326480225,"Vũ Cách làm điểm tựa Nguyên Ân Huy Huy chọn giới tính nam"],[9,326480225,326480225,"Cả lớp gom huy chương tiếp sức cho lớp trưởng"],[10,326480225,326480225,"Khống chế đàn em nổi điên nghe mối nghi về Long Nguyên Tinh"]]],["Học phái Sinh Mệnh · Màn 2: Tam thảo hộ ải, ngũ hồng thành hạch",326480304,326480312,[[1,326480304,326480304,"Dốc hết tiền của rèn đúc chuẩn bị đột phá ngũ hoàn"],[2,326480304,326480304,"Hải Thần Các đặc cách phê chuẩn ba đại tiên thảo"],[3,326480304,326480304,"Mười năm xin tha thứ Đường Chấn Hoa vẫn chưa được hồi đáp"],[4,326480305,326480309,"Trên tàu hiểu về học phái tới nơi được Kim Vương đón"],[5,326480305,326480305,"Nghiên cứu bí mật sắp xong lên kế hoạch thử nghiệm xa"],[6,326480309,326480312,"Tiên thảo hộ thể vượt ải ngũ hoàn ngưng tụ hồn hạch"],[7,326480312,326480312,"Ngụy trang hắc hoàn giữ bí mật từ biệt Băng Hỏa Song Tuyền"]]],["Học phái Sinh Mệnh · Màn 3: Sinh thái hạm nhận chủ, giữ át chủ bài",326480312,326480316,[[1,326480312,326480312,"Trong lòng núi hé lộ bí mật về chiến hạm sinh thái"],[2,326480312,326480312,"Lam Hiên Vũ thu phục Thuý Ma chiến hạm và thử nghiệm va chạm"],[3,326480312,326480316,"Lam Hiên Vũ về Đấu La Tinh và giữ chiến hạm làm át chủ bài"],[4,326480312,326480312,"Các chủ Hải Thần Các họp bàn kế hoạch bảo vệ Lam Hiên Vũ"],[5,326480312,326480312,"Nội bộ so tài tạm dừng khi Tiền Lỗi lo lắng chuyện đột phá"],[6,326480316,326480316,"Lam Hiên Vũ gọi điện báo tin cho Đường Lạc cùng Na Na"],[7,326480316,326480316,"Na Na ngắm nhìn kim hoàn và cảm nhận hơi thở tương đồng"],[8,326480316,326480316,"Đường Lạc dời lịch biểu diễn để chuẩn bị đến gặp Lam Hiên Vũ"]]],["Học phái Sinh Mệnh · Màn 4: Tân giáp truyền tình, cùng gánh bệnh mẹ",326480316,326480316,[[1,326480316,326480316,"Bạch Tú Tú cùng Lam Hiên Vũ trao đổi đấu khải song long"],[2,326480316,326480316,"Cả nhóm bàn chuyện tương lai khiến Lam Mộng Cầm buồn bã rời đi"],[3,326480316,326480316,"Tiền Lỗi gặng hỏi tâm sự rồi cùng Lam Mộng Cầm về phòng"],[4,326480316,326480316,"Tiền Lỗi hứa cùng gánh vác khiến Lam Mộng Cầm rung động"],[5,326480316,326480316,"Lam Hiên Vũ đem sinh mệnh tinh hoa giúp chữa trị cho mẹ Lam Mộng Cầm"]]],["Học phái Sinh Mệnh · Màn 5: Lửa giúp hồn rèn, tình cũ lại động",326480318,326480320,[[1,326480318,326480318,"Đường Lạc cùng Na Na gặp lại nhau và dâng trào cảm xúc xưa"],[2,326480318,326480318,"Đường Lạc mượn hỏa của Na Na hoàn thành một lần hồn rèn"],[3,326480318,326480318,"Bốn người dùng bữa tối và ngầm thăm dò mối quan hệ huyết mạch"],[4,326480319,326480320,"Lam Hiên Vũ để hai người thầy riêng tư bên nhau tại phòng rèn"],[5,326480319,326480319,"Đường Lạc xin số liên lạc rồi xúc động viết nên ca khúc mới"],[6,326480320,326480320,"Na Na tận tình chỉ điểm chiêu thức mới cho Lam Hiên Vũ"],[7,326480320,326480320,"Các giảng viên tranh luận về đề thi tốt nghiệp cho lớp Lam Hiên Vũ"],[8,326480320,326480320,"Đường Chấn Hoa muốn vào Thâm Uyên cầu xin Anh Lạc Hồng tha thứ"],[9,326480320,326480320,"Uông Thiên Vũ can ngăn Đường Chấn Hoa và khuyên vào Thất Thánh Uyên"]]],["Học phái Sinh Mệnh · Màn 6: Dự luyện Tinh Chiến, tuần diễn tìm ký ức",326480321,326480403,[[1,326480321,326480321,"Lam Hiên Vũ dùng kim độn đột nhập và mượn pháo diệt tàu địch"],[2,326480321,326480321,"Anh Lạc Hồng giao nhiệm vụ cho Lam Hiên Vũ vào Thăng Linh Đài cao cấp"],[3,326480325,326480325,"Đường Lạc chịu đựng ký ức thức tỉnh và tạm dừng chuyến lưu diễn"],[4,326480327,326480327,"Đường Lạc hát ba khúc tìm ký ức khiến Na Na nhói lòng"],[5,326480327,326480327,"Na Na bị tổn thương thần thức khi cố nhớ lại quá khứ"],[6,326480403,326480403,"Sinh mệnh tinh hoa thần cấp giúp bù đắp sinh mệnh cho mẹ Lam Mộng Cầm"]]],["Học phái Sinh Mệnh · Màn 7: Linh đài cao cấp, bão tố phá giáp",326480404,326480404,[[1,326480404,326480404,"Lam Hiên Vũ cải trang cầm thư mời tiến vào Thăng Linh Đài cao cấp"],[2,326480404,326480404,"Tiểu Bảo biến ảo hồn hoàn giúp Lam Hiên Vũ vượt qua kiểm tra"],[3,326480404,326480404,"Đường Môn yểm trợ dữ liệu nhưng bị thần thức đối phương phản kích"],[4,326480404,326480404,"Lam Hiên Vũ phân biệt hồn thú ảo ảnh và tìm kiếm nguồn năng lượng"],[5,326480404,326480404,"Lam Hiên Vũ tiêu diệt Cự Hạt dẫn năng lượng nuôi dưỡng Long hạch"],[6,326480404,326480404,"Bão tố bốn màu của Lam Hiên Vũ phá huỷ đấu khải tam tự"],[7,326480404,326480404,"Lâm Thiên Đãi bị thương nặng rời khoang hối hận vì tranh đoạt"]]],["Học phái Sinh Mệnh · Màn 8: Thoát xoáy rời tháp, cả lớp chuẩn bị thi",326480404,326480606,[[1,326480404,326480404,"Lam Hiên Vũ bỏ lại vòng xoáy trốn xa và hoá giải nguy cơ"],[2,326480404,326480404,"Lam Hiên Vũ lắng nghe gốc tích Lam Ma Điểu và thở phào nhẹ nhõm"],[3,326480404,326480404,"Vòng xoáy nguyên tố phát nổ dữ dội làm chấn động Thăng Linh Đài"],[4,326480404,326480404,"Lam Hiên Vũ nhân lúc cấp cứu để rời khỏi Truyền Linh Tháp an toàn"],[5,326480404,326480407,"Lam Hiên Vũ dưỡng thương ba ngày và hay tin Thăng Linh Đài bị đóng"],[6,326480407,326480606,"Cả lớp Lam Hiên Vũ dốc lòng chuẩn bị thi tốt nghiệp nội viện"]]],["Học phái Sinh Mệnh · Màn 9: Tốt nghiệp đoạt hạm, Thiên Dực hiển uy",326480607,326480608,[[1,326480607,326480607,"Ba mươi ba Thiên Dực bắt đầu kỳ thi và đoạt chiến hạm đầu tiên"],[2,326480607,326480607,"Bạch Tú Tú cùng Lưu Phong giả làm tù binh để phối hợp cướp tàu"],[3,326480607,326480607,"Lam Hiên Vũ mượn Tinh Thần Hội mai phục bắn hạ đủ mười chiến hạm"],[4,326480607,326480607,"Lam Hiên Vũ giấu kín thân phận và ước hẹn hợp tác cùng Tinh Thần Hội"],[5,326480608,326480608,"Mười hai chiến cơ Thiên Dực dụ lôi điện tiêu diệt hạm trinh sát"],[6,326480608,326480608,"Thiên Dực biến hình cơ giáp ẩn nấp thiên thạch phá sáu tàu địch"],[7,326480608,326480608,"Lớp Ba mươi ba Thiên Dực hoàn thành sớm kỳ thi trong sự ngợi khen"]]],["Học phái Sinh Mệnh · Màn 10: Thánh Uyên nhận con, ẩn tình dần sáng",326480608,326480611,[[1,326480608,326480610,"Đường Chấn Hoa cùng Anh Lạc Hồng hoá giải khúc mắc nhận lại con"],[2,326480610,326480611,"Lam Hiên Vũ hấp thu bản nguyên khiến Thất Thánh Uyên vội vã cho qua"],[3,326480611,326480611,"Cả nhóm vượt qua Thất Thánh Uyên với nhiều tâm tư xáo trộn"],[4,326480611,326480611,"Đường Vũ Cách đối chất chân tướng và gặp lại cha ruột"],[5,326480611,326480611,"Nguyên Ân Huy Huy ở bên an ủi Đường Vũ Cách sau biến cố gia đình"]]],["Hạch tâm Thần Vương · Màn 1: Về Long Nguyên Tinh, thám sâu sương xám",326480612,326480718,[[1,326480612,326480612,"Lam Hiên Vũ cùng các bạn lựa chọn nhiệm vụ cấp năm sau biến cố"],[2,326480619,326480623,"Cả lớp biểu quyết chọn Long Nguyên Tinh và dồn lực chuẩn bị"],[3,326480619,326480718,"Các thế lực lớn tranh chấp hai cường giả rồi nhắm tới Lam Hiên Vũ"],[4,326480624,326480627,"Uông Thiên Vũ hộ tống cả đội đến Long Nguyên Tinh khi Tiểu Bảo tỉnh lại"],[5,326480627,326480627,"Lôi Quân Trạch cảnh báo Lam Hiên Vũ về vùng sương xám dị thường"],[6,326480627,326480629,"Cả lớp phối hợp diệt Nguyên Long suốt ba ngày để tích luỹ chiến công"],[7,326480630,326480630,"Đội chiến cơ tàng hình thăm dò sương xám gặp từ trường phải rút lui"],[8,326480630,326480630,"Đường Vũ Cách dùng kim độn phát hiện bầy Nguyên Long đang phủ phục"],[9,326480630,326480630,"Nhóm Lam Hiên Vũ phát hiện dây chuyền tạo rồng rồi lập tức rút lui"]]],["Hạch tâm Thần Vương · Màn 2: Thần thức khoá hạm, Na Na hộ sinh",326480630,326480704,[[1,326480630,326480630,"Kiểm tra tinh thể chạm phải thần thức Thiên Long khiến toàn đội bị giam"],[2,326480630,326480630,"Thiên Long phủ xuống uy áp khủng khiếp một quyền đập nát chiến giáp"],[3,326480630,326480630,"Na Na phóng xuất chín sắc phá vỡ khoá thần thức giúp chiến hạm trốn thoát"],[4,326480630,326480630,"Na Na trở lại chiến hạm khiến Lam Hiên Vũ cảm nhận tình mẫu tử"],[5,326480630,326480630,"Na Na chặt gãy cánh rồng hất tung chiến hạm rồi rơi vào hằng tinh"],[6,326480630,326480704,"Chiến hạm đến vệ tinh báo nguy rồi lập tức quay về Đấu La Tinh"]]],["Hạch tâm Thần Vương · Màn 3: Bốn phương tranh viện, lại tới hằng tinh",326480704,326480712,[[1,326480704,326480704,"Đường Lạc xuất hiện phá vỡ thẩm vấn đưa Lam Hiên Vũ rời đi"],[2,326480704,326480704,"Lam Hiên Vũ đến Đường Môn tìm kiếm công nghệ cứu viện hằng tinh"],[3,326480704,326480704,"Lam Hiên Vũ đến gặp Vũ Mộc Thần để thuyết phục phái hạm đội cứu viện"],[4,326480704,326480704,"Lam Hiên Vũ lộ năm hồn hoàn đỏ và cam kết ba điều với Chiến Thần Điện"],[5,326480704,326480704,"Lăng Tử Thần đến thăm Đường Lạc và thổ lộ tình cảm vạn năm"],[6,326480704,326480705,"Các bên cùng tạo áp lực buộc quân đội phê chuẩn cứu viện Na Na"],[7,326480706,326480712,"Đoàn cứu viện lên tàu siêu tốc hội ngộ Hạm đội số Bảy"]]],["Hạch tâm Thần Vương · Màn 4: Ba lần thám biển lửa, cứu về ngân đản",326480712,326480712,[[1,326480712,326480712,"Các bên lên mẫu hạm phân chia lực lượng chuẩn bị thăm dò biển lửa"],[2,326480712,326480712,"Hai lần lặn vào hằng tinh tìm kiếm thất bại khiến lòng người trĩu nặng"],[3,326480712,326480712,"Lần tìm kiếm cuối cùng không kết quả khiến Lam Hiên Vũ rơi lệ cầu xin"],[4,326480712,326480712,"Đường Lạc phá vỡ tầng phong ấn thứ mười bảy hoá thân thành Kim Long"],[5,326480712,326480712,"Y lão phong toả âm thanh hé lộ thân phận Kim Ngân Song Long"],[6,326480712,326480712,"Đường Vũ Lân lao vào biển lửa cứu được một quả trứng bạc khổng lồ"],[7,326480712,326480712,"Trứng bạc của Cổ Nguyệt Na giúp trấn áp tà niệm phong ấn trong Đường Vũ Lân"]]],["Hạch tâm Thần Vương · Màn 5: Đại bi định chí, về nhà nhận ơn nuôi dưỡng",326480712,326480911,[[1,326480712,326480713,"Trải qua đại bi đại hỷ giúp Lam Hiên Vũ đột phá cảnh giới tinh thần"],[2,326480712,326480713,"Liên bang phong toả tin tức thần tích và điều tra huyết thống Lam Hiên Vũ"],[3,326480712,326480911,"Liên bang bí mật nghiên cứu cách vô hiệu hoá thần thức trong Long Nguyên Tinh"],[4,326480713,326480716,"Hạm đội hộ tống đoàn người trở về Đấu La Tinh với quyết tâm mới"],[5,326480716,326480716,"Đường Vũ Lân tặng Bạch Ngân Long Thương giúp giải toả khúc mắc dưỡng phụ mẫu"],[6,326480716,326480716,"Nam Trừng lo sợ mất đi con trai khi bị tra hỏi nguồn gốc quả trứng"],[7,326480716,326480718,"Lam Hiên Vũ về nhà cảm tạ ơn dưỡng dục và lắng nghe thân thế bản thân"],[8,326480718,326480813,"Lam Hiên Vũ đưa cha mẹ dưỡng về sống tại nhà gỗ ven Hồ Hải Thần"]]],["Hạch tâm Thần Vương · Màn 6: Cả lớp vào nội viện, một mình xông huyết môn",326480813,326480814,[[1,326480813,326480813,"Cả lớp trúng tuyển nội viện nhưng phải đi tòng quân thực chiến trước"],[2,326480813,326480813,"Lam Hiên Vũ thăm Đường Vũ Lân rồi hay tin Đinh Trác Hàm nhận thân"],[3,326480813,326480813,"Lam Hiên Vũ vào kho cấm của Đường Môn xin được ba quả Phật Nộ Đường Liên"],[4,326480814,326480814,"Cả lớp bước vào Huyết Môn bắt đầu bài kiểm tra độc lập sinh tử"],[5,326480814,326480814,"Đàm Tiểu Đao cùng Phiêu Tiểu Húc trổ tài làm kinh ngạc giảng viên nội viện"],[6,326480814,326480814,"Lam Hiên Vũ kết hợp ngưng đọng thời gian và điêu linh phá tan biển người"],[7,326480814,326480814,"Các học viên cùng hồn linh đồng tâm hiệp lực phá vỡ vây hãm"]]],["Hạch tâm Thần Vương · Màn 7: Thí luyện huyết hải, thương của cha nhận thân",326480814,326480820,[[1,326480814,326480814,"Gia Vũ hiến tế biển máu kiên cường vượt qua ba cửa ải"],[2,326480814,326480814,"Lam Hiên Vũ dùng Thiên Nhĩ Nộ phá giáp rồi dùng kích xuyên thủng kẻ địch"],[3,326480814,326480814,"Lam Hiên Vũ nhận phê bình sau bài thi khi cả lớp cùng chứng minh ý chí"],[4,326480814,326480814,"Đường Vũ Lân để lại lời nhắn trong thương nhận con và bày tỏ tình phụ tử"],[5,326480814,326480820,"Lam Hiên Vũ lĩnh ngộ ngàn kích dung hợp hai đại huyết mạch"],[6,326480814,326480814,"Đường Tam cảm ứng được hậu duệ và điều khiển Thần Giới trở về"]]],["Hạm đội số Bảy · Màn 1: Thụ hàm viễn hành, cả Thiên Dực nhập quân",326480820,326480911,[[1,326480820,326480820,"Lam Hiên Vũ được phong quân hàm Thiếu tướng dẫn cả lớp lên đường"],[2,326480820,326480820,"Học viện Sử Lai Khắc và Đường Môn tiễn đoàn Thiên Dực nhập ngũ"],[3,326480820,326480909,"Cả đội vừa hành quân vừa luyện tập rồi đến Hạm đội số Bảy"],[4,326480904,326480904,"Diệp Mạch Dũng dùng một kiếm vấn thần rồi an nhiên lui bước"],[5,326480909,326480909,"Lam Hiên Vũ nhận nhiệm vụ chia lớp thành năm nhóm đến Long Tam"],[6,326480909,326480909,"Đến Long Tam huấn luyện Lam Hiên Vũ bất ngờ gặp lại Diệp Linh Đồng"],[7,326480909,326480909,"Nhóm Lam Hiên Vũ nhanh chóng đỗ hai bài khảo hạch và huỷ huấn luyện thường"],[8,326480909,326480911,"Cả nhóm dọn vào khu sĩ quan và làm quen thành phố bên trong chiến hạm"]]],["Hạm đội số Bảy · Màn 2: Hạm đội đối luỹ, phụng lệnh trinh sát tự do",326480911,326480916,[[1,326480911,326480911,"Lam Hiên Vũ nhận lệnh đổ bộ và đăng ký chiến hạm riêng của mình"],[2,326480911,326480913,"Lam Hiên Vũ cùng hạm đội nhảy vọt không gian lần đầu thấy nghìn tàu địch"],[3,326480913,326480913,"Hạm đội số Bảy giả mất năng lượng dụ địch rồi phóng hỏa phản công"],[4,326480913,326480913,"Thiên Mã ngăn cản Thiên Long rồi thu hồi quyền chỉ huy và rút lui"],[5,326480913,326480913,"Anh Lạc Hồng lo lắng cho con trai khi bàn về tiền đồ quân đội"],[6,326480913,326480914,"Lam Hiên Vũ nhận lệnh trinh sát tự do và tàng hình chiến hạm xuất trận"],[7,326480914,326480914,"Lam Hiên Vũ tạo ảo ảnh dụ hỏa lực rồi dùng hai quả đạn huỷ bốn tàu địch"],[8,326480914,326480916,"Lam Hiên Vũ giấu kín mục tiêu và lập nhóm bốn người định trộm tinh thể"]]],["Hạm đội số Bảy · Màn 3: Lẻn vào khoáng tinh, trộm Không Chi Trùng",326480916,326480916,[[1,326480916,326480916,"Lam Hiên Vũ thả ngư lôi điều hạm rồi vòng sang mặt sau lặn xuống tinh cầu"],[2,326480916,326480916,"Lam Hiên Vũ mượn xe vượt qua hộ tráo rồi dùng kim độn tìm nhà xưởng"],[3,326480916,326480916,"Bám xe ma ngân xuống đường khoan ngầm"],[4,326480916,326480916,"Theo xe khoan phát hiện đầm nguồn hang bạc"],[5,326480916,326480916,"Nhận lại Tiểu Lãn Trùng rồi lưu ảo ảnh dời nguồn đi"],[6,326480916,326480916,"Nhầm tàn hạm giận dữ kích nổ đầm tinh thạch"],[7,326480916,326480916,"Báo tin phá nguồn nhận lệnh chối bỏ mọi trách nhiệm"]]],["Hạm đội số Bảy · Màn 4: Lần đầu lẻn vào Thiên Long, cược đá lập thân phận",326480916,326480918,[[1,326480916,326480918,"Toàn bộ cánh lượn lẻn vào chủ tinh thử long uy"],[2,326480918,326480918,"Đọc trộm sử sách tìm hiểu biến cố đôi tinh cầu"],[3,326480918,326480918,"Rèn linh dẫn dụ thương gia ký độc quyền khống chế ngầm"],[4,326480918,326480918,"Hai vòng cược đá tìm ra titan giấu trong chì"],[5,326480918,326480918,"Hiện thân rồng trấn áp cự tuyệt diệt sát thu triệu đồng"],[6,326480918,326480918,"Đến gian thượng hạng lộ song thuộc tính đổi lấy lễ vật"],[7,326480918,326480918,"Bịa chuyện rồng hoang trong mộng được lôi kéo"]]],["Hạm đội số Bảy · Màn 5: Đấu giá tinh thạch thám kho, vu oan thoát thân",326480918,326480922,[[1,326480918,326480918,"Chi hai ức tranh tinh thạch ép Ngự Không xuất đầu"],[2,326480918,326480918,"Dùng kim độn dò kho dừng lại trước khi chạm chuông báo"],[3,326480918,326480919,"Khống chế nhân chứng nhận vật đấu giá và thân phận"],[4,326480919,326480919,"Một mình tới thủ đô thả sâu để vu oan giá hoạ"],[5,326480920,326480920,"Dùng thân phận Hoàng gia mua sách rồi rời thành"],[6,326480920,326480922,"Bí mật về hạm đội giấu sâu báo tin nổ"]]],["Tiềm Long song xu · Màn 1: Về viện nộp tinh thạch, tẩy lễ phá sáu",326480924,326480930,[[1,326480924,326480930,"Được chuẩn thuận nằm vùng trở về viện vào thành"],[2,326480930,326480930,"Dự họp báo cáo chi tiết nộp tinh thạch đổi thưởng"],[3,326480930,326480930,"Trước trứng bạc hội ngộ cha định hướng đường đi mới"],[4,326480930,326480930,"Nhận nhà trên cây chờ bạn bè chọn bảo vật"],[5,326480930,326480930,"Tẩy lễ sinh mệnh hoá rồng đột phá cấp sáu mươi"],[6,326480930,326480930,"Bên hồ hạn chế tiêu hao khéo từ chối quản Hải Thần Các"],[7,326480930,326480930,"Giao sâu gửi cha làm yên định Thất Thánh Uyên"]]],["Tiềm Long song xu · Màn 2: Chuyển linh được phép, thần lôi sơ thành",326480930,326481007,[[1,326480930,326480930,"Thu huyết uy dung lô tập hợp các đồng đội"],[2,326480930,326480930,"Nơi đất tiên lộ thương dẫn dắt ký khế ước bình đẳng"],[3,326480930,326480930,"Tiểu Bảo kiến nghị dời linh làm kinh động thành viên Các"],[4,326480930,326480930,"Đường Vũ Lân về chủ vị chuẩn y việc dời linh"],[5,326480930,326480930,"Bốn nguyên tố nhập thể bước đầu luyện thành thần lôi"],[6,326480930,326481001,"Hai ngày tôi lôi ngộ ra mạo hiểm mà vững vàng"],[7,326481001,326481007,"Chở bốn mươi lăm thực vật linh về quân ngũ luyện lôi"]]],["Tiềm Long song xu · Màn 3: Lập công đặc biệt được huân chương, lại lẻn vào Thiên Long",326481007,326481009,[[1,326481007,326481007,"Giấu linh vào nhẫn trở lại chiến hạm Long Tam"],[2,326481007,326481007,"Lập kỳ công thăng cấp Đấu Thiên Giả cấp tám"],[3,326481007,326481007,"Đưa ra ba yêu cầu đổi lấy chi viện nằm vùng"],[4,326481007,326481007,"Thử nghiệm không gian bàn chuyện làm bạn rồng"],[5,326481007,326481007,"Hạm mẹ trao huân chương chấp thuận ba thỉnh cầu"],[6,326481007,326481007,"Cả lớp thề cùng tiến lui chia nhau thần quả"],[7,326481007,326481009,"Trở lại Thiên Long lưu ấn ký phân tán thực vật linh"]]],["Tiềm Long song xu · Màn 4: Hoàng gia nhận con gái, ám chú khoá thân",326481009,326481020,[[1,326481009,326481009,"Dự tiệc trưa uống nước quả giữ chắc thân phận rồng hoang"],[2,326481009,326481009,"Lầu rồng nhận lực đổi lấy nhận làm con gái nuôi"],[3,326481009,326481009,"Đổi nhận con đẻ ngầm khoá long lực phòng ngừa"],[4,326481009,326481009,"Soi huyết mạch giữ lại chú ấn đổi thân phận khác"],[5,326481009,326481020,"Chờ Ma Hậu thức tỉnh mở tiệm giấu kín hành tung"],[6,326481020,326481020,"Ma Hậu hoàn toàn dung hợp Bạch Tú Tú lên bát hoàn"],[7,326481020,326481020,"Thú nhận thân phận cá mập buông gánh nặng đền ơn"]]],["Tiềm Long song xu · Màn 5: Công chúa kim long được kỵ sĩ bảo hộ",326481020,326481025,[[1,326481020,326481020,"Hoá thân thành tỷ tỷ tên Lam Kim Long vào thành"],[2,326481020,326481020,"Hút sạch long lực loãng hiệu quả vẫn rất nhỏ"],[3,326481020,326481020,"Hỏi long kỵ giải nghi ngờ lại chuốc lấy nguy cơ"],[4,326481020,326481020,"Bàn giữ hai người trước tiên cho bạn bè rút lui"],[5,326481020,326481020,"Đêm tiễn đàn linh gửi lời tạm biệt cùng đón hiểm nguy"],[6,326481020,326481022,"Chờ ba ngày qua hai lần sát hạch được long kỵ bảo lãnh"],[7,326481022,326481022,"Định toạ kỵ nhận công pháp dùng quả rồng"],[8,326481022,326481025,"Luyện quả thành công trước đón đồng đội trở về"]]],["Tiềm Long song xu · Màn 6: Đồng đội luyện huyết, cả Thiên Dực tôi thể",326481025,326490103,[[1,326481025,326481025,"Tiền Lỗi thử đốt huyết mạch thất bại tính đường thay đổi"],[2,326481028,326481028,"Dụ rồng nuốt huyết mạch hai nữ bắt đầu tôi luyện"],[3,326481028,326481028,"Thăm mẹ nuôi cúi đầu cảm tạ công ơn dưỡng dục"],[4,326481029,326481029,"Cho phép theo đuổi Lam giục trưởng tử luyện công"],[5,326481029,326481029,"Đốt long huyết thật năm giây ngắt quãng tôi luyện"],[6,326481029,326481104,"Đón cả Ba Mươi Ba Thiên Dực cùng thực vật tu luyện"],[7,326481104,326481104,"Vào hang bắt rồng non luyện huyết kinh động khách lạ"],[8,326481104,326481104,"Ba cô gái chặn cha Long trị thương ngăn phát nổ"],[9,326481104,326481104,"Nuốt cha Long toàn thân tôi huyết phá cảnh giới"],[10,326481104,326490103,"Lắng mình tu hai tháng dâng xác rồng báo công"]]],["Thăng Long đoạt khôi · Màn 1: Thần giáp long thương cùng tới Thăng Long",326490103,326490124,[[1,326490103,326490103,"Nhận thần long giáp thương nghe giải thích thể thức thi"],[2,326490103,326490103,"Phân biệt đôi thương nhận ra xương sườn Long Thần"],[3,326490122,326490122,"Dự dạ yến dò tin tức chuẩn bị lên đường"],[4,326490123,326490123,"Bốn rồng kéo xe lần đầu nhìn thấy Thăng Long Đài"],[5,326490123,326490123,"Mượn khu ở Ngự Không Tộc khắc trận mở đường lui"],[6,326490123,326490123,"Chặn Phỉ Thuý Long càn quét phố phường chữa trị vết thương"],[7,326490124,326490124,"Trước trận gặp khiêu khích nhận diện đối thủ mạnh"]]],["Thăng Long đoạt khôi · Màn 2: Song hống đoạt nhất, ngưng thần thức trước",326490124,326490124,[[1,326490124,326490124,"Ngàn rồng bay lên trời vỗ cánh đánh rơi Trương Lương Duệ Hiểu"],[2,326490124,326490124,"Hai tiếng rồng gầm đoạt vị trí đứng đầu Thăng Long"],[3,326490124,326490124,"Long Thần ngoái đầu kích phát ánh sáng bảy màu"],[4,326490124,326490124,"Được chuẩn nhận tranh giới bước đầu ngưng tụ thần thức"],[5,326490124,326490124,"Đổi từ mạo hiểm một mình sang đồng hành cùng nhau"],[6,326490124,326490124,"Cha con Hoàng gia dốc vốn lớn giữ chân Lam"]]],["Thăng Long đoạt khôi · Màn 3: Nhận chủ tấn vị, ba thắng vào vòng trong",326490125,326490130,[[1,326490125,326490125,"Nghiêm Trình nhận chủ lập tức tấn thăng trung vị long"],[2,326490125,326490125,"Bạch Tú Tú thắng trận đầu tạm dừng việc săn rồng"],[3,326490126,326490126,"Đưa lực trụ vào nắm đấm suýt đánh chết Tượng Long"],[4,326490126,326490126,"Ám băng phá thánh quang lại tha mạng cho đối thủ"],[5,326490126,326490126,"Chia sẻ long khí Thăng Long Đài tôi thể năm người bạn"],[6,326490127,326490130,"Ba trận thắng vào vòng tròn bế quan chờ tin tức"]]],["Thăng Long đoạt khôi · Màn 4: Huyết khế đổi tuỷ, luyện thể chờ đấu",326490130,326490201,[[1,326490130,326490130,"Ký huyết khế ngàn năm đổi lấy long tinh long tuỷ"],[2,326490130,326490131,"Lọc tinh thạch bảo hộ Bạch Tú Tú lần đầu luyện tuỷ"],[3,326490131,326490131,"Ba lần dùng long tuỷ gia cố việc tôi lôi"],[4,326490131,326490131,"Cùng bảng chỉnh thứ tự hẹn nhau cùng vào giới"],[5,326490201,326490201,"La Lan tụ thần khí ban tặng dịch rồng"]]],["Thăng Long đoạt khôi · Màn 5: Trận đầu vòng tròn, tiên khí nhuận mọi người",326490201,326490201,[[1,326490201,326490201,"Hai long kỵ sĩ cùng ngự trụ mở màn vòng tròn"],[2,326490201,326490201,"Long Thần Chấn bẻ gãy một cánh của Ảnh Long"],[3,326490201,326490201,"Bạch Tú Tú tránh địch thủ mạnh bảo toàn ngày thi đầu"],[4,326490201,326490201,"Hai người ngưng tụ long dịch áp chế luồng tranh khí"],[5,326490201,326490201,"Tiên khí gột rửa bảy người thoáng chốc cạn dịch rồng"],[6,326490201,326490201,"Tiên linh nhuận cây khô tái sinh sức sống dạt dào"]]],["Thăng Long đoạt khôi · Màn 6: Long thương giết địch, song xu liên thắng",326490202,326490206,[[1,326490202,326490202,"Thương chấn xuyên qua óc tiêu diệt Thiều Tú"],[2,326490202,326490203,"Dưới gốc cây hai ngày tôi luyện toàn bộ cả lớp"],[3,326490202,326490202,"Hoàng Đạo Kỳ cầu xin La Lan giữ tư cách cho Lam"],[4,326490203,326490203,"Cảnh cáo giữ lại Lam đuổi kẻ khiếp chiến bỏ cuộc"],[5,326490203,326490205,"Hoàng Đạo Kỳ giục con trưởng siêng tu lấy lòng Lam"],[6,326490204,326490204,"Phá vách đất rồi giả chấn động ép đối thủ đầu hàng"],[7,326490204,326490204,"Theo danh sách ác long săn giết thêm ba con rồng"],[8,326490204,326490204,"Đêm bàn về chư thần và thuật chiêm tinh không chiến tranh"],[9,326490205,326490205,"Song chấn giăng bẫy đánh trọng thương rồng ngũ sắc"],[10,326490205,326490205,"Vực sâu khống chế song phủ đánh bại Thiết Bối Cuồng Long"],[11,326490205,326490206,"Trị vết thương vai ngưng thần chuẩn bị đấu địch mạnh"]]],["Thăng Long đoạt khôi · Màn 7: Lục dực huyết chiến, thánh đài ban thải",326490206,326490214,[[1,326490206,326490206,"Dò cột chín màu đón bốn long kỵ sĩ tới xem"],[2,326490206,326490206,"Bốn long kỵ sĩ mật đàm về sự cộng hưởng hạch tâm"],[3,326490206,326490206,"Tắm máu va chạm liên hoàn đọ sức sáu cánh"],[4,326490206,326490206,"Rồng ảo hoá giải lực Trấn Ngục lật ngược thế cờ thắng lợi"],[5,326490206,326490206,"Huyết mạch dẫn lực trụ bốn long kỵ sĩ hộ vệ tiến hoá"],[6,326490206,326490206,"Về phòng giải thích cặn kẽ bố cục lộ huyết mạch"],[7,326490206,326490206,"Long Thần rót thể tiếp tục mở đợt tôi luyện thứ hai"],[8,326490207,326490209,"Vòng chót nhường Bạch Tú Tú ba người dắt tay vào vòng trong"],[9,326490210,326490214,"Năm ngày tích luỹ đổi giáp Bạch Tú Tú lên cửu hoàn"]]],["Thăng Long đoạt khôi · Màn 8: Chung kết tổ hợp, nắm tay vào top tám",326490215,326490216,[[1,326490215,326490215,"Bảy long kỵ sĩ bốc thăm phối hợp không ai được nghỉ"],[2,326490215,326490215,"Xem mộc khắc quang lại chứng kiến Hỏa Vương Đao"],[3,326490215,326490215,"Mượn mây sấm của phu thê tôi thân lật ngược thắng lợi"],[4,326490215,326490215,"Hút đẫm năng lượng bảy long kỵ sĩ lại tôi thể cả lớp"],[5,326490216,326490216,"Thiên Ma Vũ phá giáp không gian ngộ ra Linh Vực"],[6,326490216,326490216,"Nhận long tuỷ top tám hẹn gặp tại Hải Thần Duyên"]]],["Thăng Long đoạt khôi · Màn 9: Tinh cốt song thưởng, các kỵ sĩ bàn chuyện huyết",326490217,326490219,[[1,326490217,326490217,"Tước đoạt hậu thổ chấn động tiến vào top bốn"],[2,326490217,326490217,"Thấy uy áp bảy màu Hoàng Lương Vĩ vội thử long lực trụ"],[3,326490217,326490218,"Đoạt hai tinh cốt Lam Hiên Vũ cùng Tú Tú tiến vào trận chung kết"],[4,326490217,326490219,"Hội nghị kỵ sĩ tranh trước đổi thành cùng thử huyết mạch"]]],["Thăng Long đoạt khôi · Màn 10: Đốt huyết khổ chiến, thuấn di đoạt khôi",326490220,326490302,[[1,326490220,326490220,"Mười tám kỵ sĩ chứng kiến đánh cược hôn nhân và nhận chủ"],[2,326490220,326490220,"Phản hỏa thần đao lôi quyền đấm xuyên lưng"],[3,326490220,326490220,"Đốt huyết hao hết Lam Hiên Vũ thuấn di đoạt khôi"],[4,326490220,326490220,"Sau khi bị thương vội về Phong Long lánh mũi nhọn"],[5,326490221,326490221,"Nhận ra đồ nữ vội niêm phong hình ảnh chung kết"],[6,326490221,326490221,"Mượn danh nghĩa bế quan tập hợp mọi người quay về"],[7,326490221,326490221,"Mười tám kỵ sĩ cùng nhỏ máu rồng thức tỉnh bốn màu"],[8,326490221,326490223,"Trên đường về hạm đội bàn chuyện phân chia khoáng thạch"],[9,326490221,326490221,"Lam Hải tộc thuận thế nhận quan hệ với song long"],[10,326490222,326490222,"Tề Thiên Long sau thất bại tích luỹ lại thực lực"],[11,326490223,326490223,"Giao toàn bộ tình báo xin nghỉ để cầu chức vị thực tế"],[12,326490224,326490302,"Biên đội chiến liệt hạm hộ tống trở về mẫu tinh"]]],["Thất Quái nội viện · Màn 1: Thưởng lớn định chỗ, thực vật về quê",326490225,326490302,[[1,326490225,326490225,"Tôi tuỷ chỉnh hợp Lưu Phong rốt cuộc vượt qua cửu hoàn"],[2,326490301,326490301,"Góp công bàn thưởng lớn ngầm định người kế thừa"],[3,326490301,326490301,"Tình báo Long tộc chấn động liên bang dốc sức bồi dưỡng cường giả"],[4,326490302,326490302,"Thực vật về quê hồi báo sinh mệnh thành công"],[5,326490302,326490302,"Báo cáo Hải Thần Các về hiệu quả tiềm phục"],[6,326490302,326490302,"Tôn trọng chí hướng con trai Hải Thần Các đồng ý tiềm phục"],[7,326490302,326490302,"Cho phép đổi Bằng hạm mở rộng chi viện giữ mạng"],[8,326490302,326490302,"Mười huy chương đỏ trao danh hiệu Thất Quái chính thức"]]],["Thất Quái nội viện · Màn 2: Cha mẹ con đoàn tụ, thải liên tặng con",326490302,326490304,[[1,326490302,326490302,"Ôm trứng bạc gọi mẹ rồi lại ôm lấy cha"],[2,326490302,326490302,"Cha phân tích Long Mộ và cơ hội thành thần"],[3,326490302,326490302,"Cha tặng vòng bảy màu triệu hoán cánh cổng Long Giới"],[4,326490303,326490303,"Nhận hai cặp cha mẹ nhưng vẫn không hề xa cách"],[5,326490304,326490304,"Ứng viên thất ý vẫn nhận lời làm chủ trì"],[6,326490304,326490304,"Thất Quái cùng chồng tay quyết tâm gánh vác thử thách"],[7,326490304,326490304,"Trong vòng ôm vẫn giữ trọn vẹn tình cảm xưa"]]],["Thất Quái nội viện · Màn 3: Đèn trên hồ, tình cũ đáp nhau",326490304,326490304,[[1,326490304,326490304,"Thả đèn trên hồ mỗi người bộc lộ tâm ý"],[2,326490304,326490304,"Cải trang thử lời hứa hoá giải khúc mắc cũ"],[3,326490304,326490304,"Đao tranh giao phong bị đội trưởng Lam Hiên Vũ gọi dừng"],[4,326490304,326490304,"Một ngọn đèn đáp lại sự thủ hộ suốt bao năm"],[5,326490304,326490304,"Thẳng thắn chưa quên chờ được người yêu cũ"],[6,326490304,326490304,"Tiếng rồng gầm đáp lại lời khiêu chiến của Hạo Thiên Chuỳ"],[7,326490304,326490304,"Hôn nhau trên hồ nhận được lời chúc phúc của cha mẹ"]]],["Thất Quái nội viện · Màn 4: Ngân Long thức tỉnh, vạn năm tương phùng",326490304,326490304,[[1,326490304,326490304,"Ngân Long phá vỏ đền đáp cho Vĩnh Hằng Chi Thụ"],[2,326490304,326490304,"Hai đại siêu thần ép tháp chủ Truyền Linh Tháp bỏ tranh giành"],[3,326490304,326490304,"Muôn năm tương phùng Đường Vũ Lân lại chịu một chưởng"],[4,326490304,326490304,"Chiếc nhẫn gây đau lòng Đường Vũ Lân quyết định theo đuổi lại"],[5,326490304,326490304,"Sáu năm dõi theo đổi lấy lời hồi đáp đầu tiên"],[6,326490304,326490304,"Đồng loạt dập đèn từ chối kẻ đào hoa"],[7,326490304,326490304,"Công khai tỏ tình vạch trần nỗi đau rồi bị từ chối"],[8,326490304,326490304,"Khuyên ngăn đuổi theo để lại cơ hội xoay chuyển"]]],["Thất Quái nội viện · Màn 5: Thất Quái chính danh, luân chiến nội viện",326490304,326490304,[[1,326490304,326490304,"Thất Quái chính danh chấp nhận lời khiêu chiến duy nhất"],[2,326490304,326490304,"Sáu người luân chiến Lam Mộng Cầm phụ trách hậu cần"],[3,326490304,326490304,"Quân đoàn Bỉ Mông xé nát Vũ Ma"],[4,326490304,326490304,"Tử tinh ngừng vuốt đổi lấy hai bên cùng lui"],[5,326490304,326490304,"Tử mượn triệu hoán tăng toạ độ đường về"],[6,326490304,326490304,"Xả thân quang thứ đâm xuyên giáp đả thương đại sư tỷ"],[7,326490304,326490304,"Băng long song hoàn cứu viện lẫn nhau xử hoà"]]],["Thất Quái nội viện · Màn 6: Tên chém hồng liên, độ kiếp thành thần",326490304,326490304,[[1,326490304,326490304,"Tinh Linh Vương mượn hình phá tan Vạn Lưu"],[2,326490304,326490304,"Hồng liên liên tục phá vỡ công thế Tinh Linh Vương"],[3,326490304,326490304,"Đảo ngược quyết tử tiễn đổi lấy lời nói thật lòng"],[4,326490304,326490304,"Thiên Can thần châm ép ngược hồng liên"],[5,326490304,326490304,"Thiên Địa Trảm chém liên hoa dẫn đến thăng hoa"],[6,326490304,326490304,"Cầu bảy màu nứt vỡ Trần Vũ Chúc vẫn độ kiếp thành thần"],[7,326490304,326490304,"Chứng kiến thành thần Diệp Mạch Dũng buông bỏ chấp niệm danh hiệu"]]],["Thất Quái nội viện · Màn 7: Bình kiếm định hiệu, thân tình tương thủ",326490304,326490305,[[1,326490304,326490304,"Hồng liên xử hoà Diệp Mạch Dũng tự rút khỏi cạnh tranh"],[2,326490304,326490304,"Thần lôi lay động kiếm trận hoà định danh Thất Quái"],[3,326490304,326490304,"Đi dạo dưới râm cây Lưu Phong học cách hồi đáp"],[4,326490304,326490304,"Dùng thương tích cầu thân cận vẫn phải đợi lòng chân thành"],[5,326490304,326490304,"Kể cho mẹ nghe chuyện cứu viện và tiềm phục"],[6,326490304,326490304,"Long hạch gây xao động nhưng tạm thời phong tồn"],[7,326490304,326490305,"Ba bữa cơm chăm sóc dần xoá nhoà khoảng cách"]]],["Long sảnh lôi tôi · Màn 1: Cha mẹ hộ lôi, tiếp nhận Ngân Bằng",326490305,326490308,[[1,326490305,326490305,"Bảy màu chớp hiện thúc giục kỵ sĩ tiếp tục nhỏ máu"],[2,326490305,326490305,"Chuẩn bị thần khí chọn kim loại rồi thăm cha mẹ nuôi"],[3,326490305,326490305,"Nhận lệnh giám sát Nguyên Ân Quang Quân lại được dặn lôi kéo"],[4,326490306,326490306,"Bảy giờ rời mẫu tinh tiếp nhận Ngân Bằng hạm"],[5,326490306,326490306,"Thú Thần Đế Thiên hiến lột xác dành riêng cho tiểu chủ nhân"],[6,326490306,326490306,"Lôi kiếp kép bức bách phải sớm tiến hành thí luyện"],[7,326490306,326490308,"Cha mẹ hộ trì Lam Hiên Vũ sơ bộ luyện Quang Ám Lôi"]]],["Long sảnh lôi tôi · Màn 2: Một mình báo quân, dẫn giám lẻn vào sao",326490308,326490310,[[1,326490308,326490308,"Về hạm đội dùng đường dây riêng báo cáo thẳng tư lệnh"],[2,326490308,326490308,"Thân phận cấp chín đi kèm phần thưởng cơ giáp lớn"],[3,326490308,326490308,"Chỉ một giám quân xác định là cô nhỏ của Huy Huy"],[4,326490308,326490310,"Dẫn theo giám quân tiếp tục lẻn vào Thiên Long Tinh"],[5,326490310,326490310,"Dùng ám hiệu nghiệm nhà bố trí lại trong ngoài thành"],[6,326490310,326490310,"Dưới vỏ bọc bế quan giảm lượng tôi luyện lôi đình"]]],["Long sảnh lôi tôi · Màn 3: Thủ toạ triệu kiến, thất thải chọn chủ",326490312,326490312,[[1,326490312,326490312,"Vừa xuất quan liền nhận được lệnh triệu kiến của thủ toạ"],[2,326490312,326490312,"Hỏi rõ phân công của hai hội thuộc Thiên Long"],[3,326490312,326490312,"Song long phụng mệnh bước vào màn sương rồng bốn màu"],[4,326490312,326490312,"Thử máu Thăng Long Đài chỉ nhận chủ nhân bảy màu"],[5,326490312,326490312,"La Lan khuyên Lam tích luỹ dày dặn rồi hãy thành thần"],[6,326490312,326490312,"Ba huy chương tới tay đi kèm mối nghi ngờ cất giấu"]]],["Long sảnh lôi tôi · Màn 4: Long sảnh triều dâng, Đế Thiên nhận ra mộ",326490313,326490725,[[1,326490313,326490313,"Vũ Trụ Thạch dẫn dắt mở ra Long Lực Sảnh"],[2,326490313,326490313,"Triều dâng long lực suýt chút nữa đánh vỡ sảnh"],[3,326490313,326490313,"Ở riêng trên Ngân Bằng cha mẹ vẫn lo cho sự an nguy của con"],[4,326490313,326490313,"Đế Thiên nhận ra phương hướng thuộc về Long Mộ"],[5,326490313,326490725,"Truyền long lực trợ giúp toàn lớp tôi thể"],[6,326490313,326490703,"Hai đợt quang ám tôi luyện khắp toàn thân"],[7,326490313,326490725,"Nguyên Ân Quang Quân định kỳ về chiến hạm thông báo"]]],["Long sảnh lôi tôi · Màn 5: Quang ám tôi thể, mài vảy ứng biến",326490408,326490725,[[1,326490408,326490408,"Đả thông cánh tay phải thử nghiệm thành công Quang Ám Lôi"],[2,326490704,326490704,"Mười giây hợp lôi thử ra nguồn sức mạnh mới"],[3,326490704,326490725,"Ngoại lôi tôi thể mài giũa ra lôi lân ứng biến"],[4,326490720,326490720,"Thần Ma Vương nhận lời mời ủng hộ việc thống nhất"],[5,326490724,326490724,"A Bảo thức tỉnh khôi phục cảnh giới thần cấp"],[6,326490724,326490724,"Lời hứa Không Nguyên đổi lấy sự ủng hộ của Ngự Không tộc"]]],["Hội minh Thiên Mã · Màn 1: Long xá gặp Thiên Dưỡng, vượt cửa tới hội",326490725,326490726,[[1,326490725,326490725,"Xe rồng khởi hành đến tham dự hội nghị tinh cầu"],[2,326490725,326490726,"Đến công quán vào ở trong Long Xá"],[3,326490726,326490726,"Bên bờ Thiên Dưỡng Hồ nhìn thấu thân phận nam nhi"],[4,326490726,326490726,"Kênh dẫn Long Mã đưa tiễn đoàn sứ giả"],[5,326490726,326490726,"Thiên Mã thủ toạ hoá thân đón tiếp khách quý"],[6,326490726,326490726,"Trước yến tiệc dò biết đề tài nghiên cứu chung"],[7,326490726,326490726,"Long kỵ sĩ ngầm đồng ý dụ dỗ khai chiến đoạt tinh thạch"]]],["Hội minh Thiên Mã · Màn 2: Kén rể mở lôi đài, song xu liên thắng",326490727,326490727,[[1,326490727,326490727,"Kim Long công chúa công khai mở lôi đài kén rể"],[2,326490727,326490727,"Đặng Hú Đồng giương bốn cánh thủ lôi đài"],[3,326490727,326490727,"Lam tay không bẻ gãy trọng kiếm mở màn thắng lợi"],[4,326490727,326490727,"Quang Ám Thần Lôi phá nát thân thể tộc Độc Nhãn Tượng Bì"],[5,326490727,326490727,"Bạch Tú Tú dùng Thiên Ma Thôn Phệ phá giải song đao"],[6,326490727,326490727,"Không gian phong toả ép đối thủ rơi khỏi lôi đài"],[7,326490727,326490727,"Dốc hết tiền vốn tự bạo nổ nát Ma Hạch"],[8,326490727,326490727,"Thứ toạ dằn cơn giận cho tiếp tục mở trận đấu lôi đài"]]],["Hội minh Thiên Mã · Màn 3: Thần ma khổ đấu, sáng huỷ vào thân",326490727,326490727,[[1,326490727,326490727,"Vuốt rồng bóp nát đầu lại giết thêm một Thần Ma"],[2,326490727,326490727,"Liên tiếp huyết chiến dứt khoát từ chối lời cầu hôn"],[3,326490727,326490727,"Tự bạo gây thương tích dùng thần thức tranh đoạt vị trí"],[4,326490727,326490727,"Định thân hai tầng gây phản phệ Thần Ma tướng"],[5,326490727,326490727,"Huỷ diệt vào thân dùng ảo tượng đánh lui địch"],[6,326490727,326490727,"Một viên tinh thạch bình phục khí tức huỷ diệt"],[7,326490727,326490727,"Lam Hiên Vũ ngưng tụ màng ngăn sáng huỷ trữ vào đan điền"]]],["Hội minh Thiên Mã · Màn 4: Nghị chính hợp minh, lôi chiến chưa dứt",326490727,326490728,[[1,326490727,326490727,"Lam Hiên Vũ giả yếu vào hội trường lắng nghe các tộc tranh luận"],[2,326490727,326490727,"Thiên Mã thủ toạ đề xuất liên bang và Bát Tý Thần Ma Vương trảm kẻ dị nghị"],[3,326490727,326490727,"Thần bí truyền âm vang lên và năm đại tộc quyết định kết minh"],[4,326490727,326490728,"Lam Hiên Vũ giữ kín bí mật về phòng luyện hoá năng lượng sáng huỷ"],[5,326490727,326490727,"Tàn thức tiềm phục nối lại liên lạc và Thâm Hồng Chi Mẫu định đoạt xá"],[6,326490728,326490728,"Lam Hiên Vũ cùng Bạch Tú Tú biến chiêu hợp kỹ đánh lui Đặng Hú Đồng"],[7,326490728,326490728,"Lam Hiên Vũ toàn thắng chín trận thu thêm ba mươi khối tinh thạch"]]],["Hội minh Thiên Mã · Màn 5: Lôi lui thần ma, từ chối cầu hôn",326490728,326490729,[[1,326490728,326490728,"Lam Hiên Vũ tiếp tục thủ lôi đài liên tiếp đánh bại hai tộc"],[2,326490728,326490728,"Lam Hiên Vũ tung lôi điện bốn màu khiến Bát Tý Thần Ma nhận thua"],[3,326490728,326490728,"Lý Mộng Long để lộ thân phận rồi cầu hôn nhưng bị từ chối"],[4,326490728,326490728,"Song tinh Long Mã quyết định thành lập căn cứ nghiên cứu chế tạo"],[5,326490728,326490728,"Lam Hiên Vũ báo chuyện cầu hôn và được Chung Chí Xương chỉ điểm"],[6,326490728,326490729,"Thần bí truyền âm của Long Thiên Dưỡng giúp tịnh hoá hai luồng năng lượng"],[7,326490729,326490729,"Lam Hiên Vũ thủ lôi đủ ba ngày thu hơn sáu mươi tinh thạch"]]],["Hội minh Thiên Mã · Màn 6: Thâm Hồng tới hội, Liên bang thành lập",326490729,326490729,[[1,326490729,326490729,"Ba mươi lăm Thiên Mã Kỵ Sĩ trấn áp toàn trường để nghị chính"],[2,326490729,326490729,"Thâm Hồng Chi Mẫu đột ngột xuất hiện cắt ngang cuộc biểu quyết"],[3,326490729,326490729,"Các đại tộc nhất trí giơ tay thông qua thành lập Long Mã Liên bang"],[4,326490729,326490729,"Long Thiên Dưỡng đích thân tiết lộ thân phận bản nguyên song tinh"],[5,326490729,326490729,"Long Thiên Dưỡng hẹn ước cùng Lam Hiên Vũ thăng duy Thần giới"],[6,326490729,326490729,"Song thủ toạ kiên quyết từ chối nhượng lại song tinh cho Thâm Hồng"]]],["Hội minh Thiên Mã · Màn 7: Thư riêng ra sao, trăm ngày áp cảnh",326490730,326491116,[[1,326490730,326490730,"Lam Hiên Vũ trở về Thiên Long Tinh ở lại tinh xá chờ đột phá"],[2,326490730,326490730,"Tinh thạch loé sáng truyền tin giúp Lam Hiên Vũ gửi mật hàm"],[3,326490730,326490730,"Đường Vũ Cách chuyển mật thư để Nguyên Ân Quang Quân kịp thời báo cáo"],[4,326490730,326490809,"Lam Hiên Vũ mất mười một ngày ngưng luyện thành cầu sáng huỷ"],[5,326490809,326491116,"Lam Hiên Vũ cùng Bạch Tú Tú bế quan trăm ngày ở tinh xá nén cảnh giới"],[6,326491026,326491026,"U Linh hạm đội tập kích căn cứ Phù Long Tinh nhưng chuốc lấy thất bại"]]],["Con đường Long Thần · Màn 1: Thất thải kiếp khởi, Đế Thiên hiến tế",326491116,326491116,[[1,326491116,326491116,"Lôi kiếp bất ngờ kéo đến và Lam Hiên Vũ chuyển sang Thăng Long Đài"],[2,326491116,326491116,"Chung Chí Xương rời đài nhường chỗ cho lôi kiếp thất thải giáng xuống"],[3,326491116,326491116,"Đường Vũ Lân cùng Cổ Nguyệt Na từ xa nhìn ngắm bóng rồng cửu thải"],[4,326491116,326491116,"Song long xé rách rồi lại dung hợp thành thần lôi thất thải"],[5,326491116,326491116,"Đế Thiên hiến tế thân mình cản lôi kiếp cửu thải đầu tiên cho Lam Hiên Vũ"],[6,326491116,326491116,"Thứ toạ Chung Chí Xương công khai ra sức bảo vệ Lam Hiên Vũ"],[7,326491116,326491116,"Cửu đạo thần lôi tôi luyện thể phách giúp Lam Hiên Vũ chân chính thành thần"]]],["Con đường Long Thần · Màn 2: Ước hẹn mười năm, song long thành thần",326491116,326491123,[[1,326491116,326491116,"La Lan thẳng thắn trần tình về giới hạn thọ nguyên của Long tộc"],[2,326491116,326491116,"Thiên Long thủ toạ ưng thuận ước hẹn mười năm với Lam Hiên Vũ"],[3,326491116,326491116,"Thứ toạ Chung Chí Xương giải thích rõ căn nguyên cuộc chiến với Thâm Hồng"],[4,326491116,326491123,"Lam Hiên Vũ an ủi Bạch Tú Tú rồi cùng cảm ngộ long hạch"],[5,326491123,326491123,"Lam Hiên Vũ dùng mười hai viên tinh thạch giúp Bạch Tú Tú chuẩn bị độ kiếp"],[6,326491123,326491123,"Long tuỷ nhập chưởng giúp Lam Hiên Vũ phát hiện bí mật trong Thăng Long Đài"],[7,326491123,326491123,"Bạch Tú Tú nuốt lôi kiếp ngưng tụ lại chân thân Thiên Lam Băng Ma Long"],[8,326491123,326491123,"Thâm Hồng Chi Mẫu cùng tàn thức của con trai tương phùng trong thần điện"]]],["Con đường Long Thần · Màn 3: Về thành giúp bạn, lại được giới lệnh",326491126,326491202,[[1,326491126,326491126,"Bạch Tú Tú tỉnh lại và Lam Hiên Vũ lặng lẽ trở về thành Phong Long"],[2,326491126,326491126,"Tam Thập Tam Thiên Dực hay tin chiến bại và biết Lam Hiên Vũ đã thành thần"],[3,326491126,326491126,"Lam Hiên Vũ dùng thần lôi thất thải tôi thể cho chiến đội Thiên Dực"],[4,326491126,326491126,"Lam Hiên Vũ dặn dò đề phòng Thâm Hồng rồi trở lại Thiên Long Thành"],[5,326491129,326491129,"La Lan truyền lệnh triệu tập Lam Hiên Vũ tiến vào Long Giới"],[6,326491129,326491129,"Lam Hiên Vũ đưa hệ thực vật về chiến hạm và giao lại năm viên tinh thạch"],[7,326491202,326491202,"Bạch Tú Tú thức tỉnh ngưng tụ thành công tinh thể thiên lam"],[8,326491202,326491202,"Bạch Tú Tú dùng băng phệ thăm dò hộ thể long cương thất thải của Lam Hiên Vũ"]]],["Con đường Long Thần · Màn 4: Long cốt hỏi chí, đắc lực trở về",326491202,326491207,[[1,326491202,326491202,"Lam Hiên Vũ lĩnh ngộ ngự long thuật rồi chính thức bước vào Long Giới"],[2,326491202,326491204,"Giọt lệ rồng dung hợp kinh mạch và Lam Hiên Vũ gặp gỡ Gia Lâm"],[3,326491204,326491204,"Lam Hiên Vũ đứng trước hài cốt Long Thần khẳng định ý chí phục hưng"],[4,326491204,326491204,"Hài cốt khổng lồ đánh lui Lam Hiên Vũ nhưng âm thầm ban tặng long lực"],[5,326491204,326491204,"Long Thần hạch tâm trên chiến hạm bỗng dưng rung chuyển rồi lại tĩnh lặng"],[6,326491207,326491207,"Kỳ hạn bảy ngày kết thúc và Lam Hiên Vũ trở lại Thăng Long Đài"],[7,326491207,326491207,"Lam Hiên Vũ để ảo thân giữ tinh xá còn bản thể trở về Phong Long"],[8,326491207,326491207,"Người của Thiên Long hội đến tinh xá thông báo lịch trình đại đấu giá"]]],["Con đường Long Thần · Màn 5: Lĩnh quân chế án, thần giáp thành khí",326491207,326491211,[[1,326491207,326491208,"Hoàng gia thành Phong Long hỗ trợ tài nguyên để Lam Hiên Vũ mua thần giáp"],[2,326491209,326491209,"Lam Hiên Vũ hiến kế tại hội nghị rồi tiếp nhận thống lĩnh quân Lam Hải"],[3,326491209,326491211,"Lam Hiên Vũ soạn thảo xong mười hai phương án tác chiến dự phòng"],[4,326491211,326491211,"Lam Hiên Vũ thử chưởng tại tổng thương hội và thương nghị đúc đôi giáp"],[5,326491211,326491211,"Hài cốt bảy hệ Long Vương được dung hợp rèn thành một bộ thần giáp"],[6,326491211,326491211,"Thất Thải Thần Long Giáp dẫn động thiên kiếp tôi luyện thành thần khí"],[7,326491211,326491211,"Hầu Đỉnh Trung dùng ba loại long cốt đúc thành Thiên Lam Thần Giáp"],[8,326491211,326491211,"Lam Hiên Vũ dùng trợ giúp tu luyện trừ nợ và bàn định thù lao chế giáp"]]],["Con đường Long Thần · Màn 6: Giúp lão hồi xuân, Trương nhận con nuôi",326491211,326491223,[[1,326491211,326491213,"Phương án tác chiến giấu hạm đội vào quân Lam Hải được phê chuẩn"],[2,326491212,326491212,"Hầu Đỉnh Trung mang sinh cơ mới đến đánh thức ba vị lão Long kỵ sĩ"],[3,326491213,326491213,"Lam Hiên Vũ dùng mười viên tinh thạch khai mở lĩnh vực trợ giúp bốn lão long"],[4,326491213,326491213,"Long trảo cửu thải của Lam Hiên Vũ giúp Trương Sở Giai lấy lại thanh xuân"],[5,326491213,326491222,"Lam Hiên Vũ ở lại tinh xá tu luyện và hoàn thiện phương án tác chiến"],[6,326491220,326491220,"Trương Sở Giai khuyên con trai hoãn thôn phệ huyết mạch chuyển sang liên hôn"],[7,326491223,326491223,"Trương Sở Giai công khai nhận Lam Hiên Vũ làm dưỡng nữ trước vạn người"],[8,326491223,326491223,"Trương Sở Giai đề nghị tặng tinh huyết để dò xét và hộ thân cho Lam Hiên Vũ"]]],["Long Mã tranh bảo · Màn 1: Trứng rồng tinh kim, đấu giá được thần kiếm",326491223,326491224,[[1,326491223,326491223,"Long đản mở màn đấu giá và Thiên Long thủ toạ hứa đổi chiến hạm"],[2,326491223,326491223,"Lam Hiên Vũ truyền thần thức mua tinh kim rồi được Trương Sở Giai tặng cự ngân"],[3,326491223,326491223,"Lam Hiên Vũ nâng giá Thiên Dưỡng tinh thạch dụ Thiên Hoà thủ tướng vào tròng"],[4,326491224,326491224,"Lam Hiên Vũ bỏ ra mười sáu vạn Thiên Long tệ đoạt lấy Băng Phong Thần Kiếm"],[5,326491224,326491224,"Thiên Mã tộc tặng ngọc bội Thủ Hộ Thủ Toạ cho Lam Hiên Vũ"],[6,326491224,326491224,"Lam Hiên Vũ cự tuyệt nhượng bộ và đấu giá thành công nghìn bộ chiến giáp"],[7,326491224,326491224,"Lam Hiên Vũ đấu giá thành công thần khí Thiên Thần Chi Nhãn cho Tiền Lỗi"],[8,326491224,326491224,"Đấu giá thần giáp bằng tiền mặt khiến Thiên Hoà thủ tướng đành bỏ cuộc"],[9,326491224,326491224,"Lam Hiên Vũ nhận ra khí tức âm dương liền mua lệnh bài với giá khởi điểm"]]],["Long Mã tranh bảo · Màn 2: Thần khí đã định, ngầm bàn hộ thân",326491224,326491227,[[1,326491224,326491224,"Lam Hiên Vũ từ bỏ long thương giá cao để thu Phong Thần Chi Thủ"],[2,326491224,326491224,"Thiên Hoà thủ tướng chi số tiền khổng lồ tranh đoạt độ kiếp tráo"],[3,326491224,326491224,"Thần khí Thiên Phần Thần Xử cuối cùng thuộc về Lý Mộng Long"],[4,326491224,326491224,"Thiên Long thủ toạ bất ngờ xen vào bữa tiệc tại Long Cung"],[5,326491224,326491225,"Lam Hiên Vũ thấu tỏ tâm tư thủ toạ nhưng vẫn ở lại tiếp tục dự đấu giá"],[6,326491224,326491227,"Thiên Hoà hộ tống bảo vật về nước rồi bàn giao mỏ khoáng cùng thương lộ"]]],["Long Mã tranh bảo · Màn 3: Lên Thần quả, hạch Thiên Dưỡng đấu giá",326491225,326491225,[[1,326491225,326491225,"La Lan tặng cúc hoa mở màn khiến các Long kỵ sĩ dồn dập tặng lễ cho Lam Hiên Vũ"],[2,326491225,326491225,"Lam Hiên Vũ nhận ra cội nguồn sấm sét liền mua Kinh Lôi Quả giá khởi điểm"],[3,326491225,326491225,"Thần Ma Vương chê quả tích điện giúp Lam Hiên Vũ nhặt được món hời thứ hai"],[4,326491225,326491225,"Hai quả Vạn Cương Lưu Tinh đẩy giá cao ngất ngưởng dụ Thiên Hoà thủ tướng"],[5,326491225,326491225,"Một quả Đăng Lâm Quả bức bách Thiên Hoà thủ tướng tiếp tục bạo chi"],[6,326491225,326491225,"Phượng hoàng hót định thần khiến Ngự Không Vương vung tiền mua gỗ ngô đồng"],[7,326491225,326491225,"Bản nguyên hạch tâm thứ ba xuất hiện và Long Thiên Dưỡng truyền âm riêng"],[8,326491225,326491225,"Thiên Hoà chi vạn ức mua bản nguyên hạch tâm khép lại đại hội đấu giá"],[9,326491225,326491225,"Thiên Long thủ toạ thẳng thắn chia sẻ về kế hoạch chỉnh hợp và nhân loại"],[10,326491225,326491225,"Giang Vĩ Cường giấu thần thức vào hạch tâm hòng kích nổ Thâm Hồng Chi Mẫu"]]],["Long Mã tranh bảo · Màn 4: Chia bảo tụ bạn, chỉnh trang quân Lam Hải",326491225,326491230,[[1,326491225,326491225,"Lam Hiên Vũ trở về Phong Long tụ họp đồng đội và lắng nghe hồi âm"],[2,326491225,326491225,"Lam Hiên Vũ nêu ba tình huống chiến cuộc đề nghị Đấu La Liên bang chuẩn bị"],[3,326491225,326491225,"Lam Mộng Cầm phá tan tầng băng tiếp nhận Băng Phong Thần Kiếm"],[4,326491225,326491225,"Tiền Lỗi tranh trước dung hợp Thiên Thần Chi Nhãn ngưng tụ thần thức"],[5,326491225,326491225,"Nguyên Ân Huy Huy thử quyền sáo còn Đường Vũ Cách tạm hoãn nhận lệnh bài"],[6,326491225,326491225,"Tiếng lòng bị lộ tẩy khiến Tiền Lỗi phải đóng cửa tự kiểm điểm"],[7,326491225,326491225,"Lam Hiên Vũ bàn định dung hợp Không Trùng trước rồi mới chưởng khống lôi điện"],[8,326491225,326491226,"Hoàng Đạo Kỳ hứa cấp vật tư và sáng hôm sau cùng duyệt binh Lam Hải"],[9,326491226,326491226,"Nhìn thấy chiến hạm rách nát Lam Hiên Vũ quyết định tuyển chọn quân tinh nhuệ"],[10,326491227,326491230,"Chiến hạm Ngự Không mới tiếp nhận ngàn bộ chiến giáp trang bị cho quân nhân"]]],["Khói lửa Thiên Hoà · Màn 1: Thiên Hoà nhận cục, huyết vực giáng sao",326491230,326500103,[[1,326491230,326500103,"Quân Lam Hải nhảy vọt không gian năm ngày sau hội quân cùng viện quân"],[2,326491230,326491230,"Quân thần Thiên Hoà nghi ngờ hạch tâm rồi nghênh đón năm vị Long kỵ sĩ"],[3,326491230,326491230,"Thiên Hoà Hoàng chấp nhận đại cục quy phục liên minh và hạ lệnh chuẩn bị chiến tranh"],[4,326491230,326491230,"Năm Long kỵ sĩ hộ vệ Thiên Hoà Tinh cùng lưới pháo chống cự Thâm Hồng"],[5,326491230,326491230,"Huyết trụ Thâm Hồng chạm đất và năm Long kỵ sĩ triệu hoán toạ long nghênh chiến"],[6,326491230,326491230,"Chung Chí Xương phá tan giam cầm tâm linh nhưng Hắc Hoàng vẫn chưa chết"],[7,326491230,326491231,"Vu sư Thiên Hoà bổ sung trận pháp mở lại hộ tráo phòng thủ toàn cầu"]]],["Khói lửa Thiên Hoà · Màn 2: Tứ tộc chỉnh quân, chờ lệnh lẻn trinh sát",326500103,326500105,[[1,326500103,326500103,"Chung Chí Xương bổ nhiệm Lam Hiên Vũ tạm thời thống lĩnh viện quân bốn tộc"],[2,326500103,326500105,"Lam Hiên Vũ đánh số diễn luyện chiến trận và phái hai thái tử đốc chiến"],[3,326500105,326500105,"Viện quân chứng kiến Thâm Hồng giáng lâm và nghiêm túc chờ lệnh xuất kích"],[4,326500105,326500105,"Lam Hiên Vũ ghi chép hình thái kẻ địch và luân phiên tôi thể chờ nghênh chiến"],[5,326500105,326500105,"Long tuỷ trợ tu luyện giúp Lưu Phong chịu lôi rèn"],[6,326500105,326500105,"Hạm đội viện quân đi chậm tạm hoãn kết khế ngự long"],[7,326500105,326500105,"Hải Thần Các bàn kế khắc địch thúc giục chế tạo chiến hạm"],[8,326500105,326500105,"Thâm Hồng Chi Mẫu chờ thời cơ hạ lệnh tăng cường tấn công"]]],["Khói lửa Thiên Hoà · Màn 3: Thử thương phá về, viện hạm đâm thuẫn",326500106,326500110,[[1,326500106,326500108,"Ẩn hạm giấu tung tích dẫn hai thái tử trinh sát tinh cầu"],[2,326500108,326500108,"Nhận chỉ thị cẩn trọng thử nghiệm Hoàng Kim Long Thương"],[3,326500109,326500109,"Dung hợp chín loại thần kim đúc đấu khải vô thuộc tính"],[4,326500110,326500110,"Thâm Hồng giả rút lui hoá thoi khổng lồ đâm vỡ thuẫn Thiên Hoà"],[5,326500110,326500110,"Chiến hạm tiếp viện đổ bộ giao quyền chỉ huy cho Chung Chí Xương"],[6,326500110,326500110,"Cứu viện nơi phòng tuyến vỡ ngầm thử nghiệm thuật thôn phệ"],[7,326500110,326500110,"Trọng pháo Thiên Hoà dội lửa ép rết khổng lồ lộ diện"]]],["Khói lửa Thiên Hoà · Màn 4: Ngầm hút long tuỷ, cha mẹ hộ hiểm",326500110,326500110,[[1,326500110,326500110,"Dùng ảo ảnh thế thân lén hấp thu sinh mệnh long tuỷ"],[2,326500110,326500110,"Vô tình nuốt cự trùng kinh động dị vực vội vã rút lui"],[3,326500110,326500110,"Hỏi rõ biến hoá long tuỷ và giới hạn mượn lực"],[4,326500110,326500110,"Thu hồi Thiên Dực lên hạm Đại Bằng gặp lại cha mẹ"],[5,326500110,326500110,"Đường Vũ Lân nhắc chuyện cựu địch ủng hộ con mạo hiểm"],[6,326500110,326500110,"Được cha mẹ tán đồng trở lại hành tinh chuẩn bị độ kiếp"],[7,326500110,326500110,"Pháo hạm che chở Đường Vũ Cách thuận lợi đột phá thành thần"]]],["Khói lửa Thiên Hoà · Màn 5: Cự trùng truy chiến, Mị Hoàng ép quan",326500110,326500111,[[1,326500110,326500110,"Hai lần tập kích cự trùng đoạt tuỷ rồi lập tức bỏ trốn"],[2,326500110,326500110,"Mị Hoàng áp đảo hiểm nguy Đường Vũ Lân kịp thời ứng cứu"],[3,326500110,326500110,"Cổ Nguyệt Na lo lắng Thần Vương trở về lỡ miệng lộ ký ức"],[4,326500110,326500110,"Khống chế Mị Hoàng làm nội gián phong ấn hạch tâm vào ngực"],[5,326500110,326500111,"Ẩn giấu chân thần chờ chiến hạm rút lui mở màn địa chiến"],[6,326500110,326500110,"Các chủ Lăng Tử Thần lên đường uy danh đại pháo lại hiển hiện"]]],["Khói lửa Thiên Hoà · Màn 6: Địa chiến giữ tiền, hai bạn thành thần",326500111,326500112,[[1,326500111,326500111,"Pháo hỏa giữ vững cứ điểm quân đoàn Bỉ Mông dàn trận nghênh địch"],[2,326500111,326500111,"Tiền Lỗi kiên cường chống đỡ lôi kiếp đột phá thành thần"],[3,326500111,326500111,"Mị Hoàng tương trợ che giấu việc cắt đứt dòng năng lượng"],[4,326500111,326500111,"Toàn lực thôn phệ cùng quân đoàn dốc sức bảo vệ Tiền Lỗi"],[5,326500111,326500111,"Năm người phối hợp khống chế chém giết kẻ ám sát lén lút"],[6,326500112,326500112,"Rút quân chứng kiến vu sư Thiên Hoà thiêu mạng diệt địch"],[7,326500112,326500112,"Đoạt năng lượng trợ chiến Long Thần xương sườn cứu mạng"]]],["Khói lửa Thiên Hoà · Màn 7: Chủ tớ định khế, viện tới, vực độn",326500112,326500112,[[1,326500112,326500112,"Đình chiến dấy lên nghi ngờ triệu thủ tướng hỏi chuyện hạch tâm"],[2,326500112,326500112,"Thúc viện không thành nhận lệnh lui về chiến hạm"],[3,326500112,326500112,"Bình đẳng khế ước khó thành chuyển sang kết lập khế chủ tớ"],[4,326500112,326500112,"Song long chân thần hiện thế nghênh đón đại quân viện trợ"],[5,326500112,326500112,"Đại quân tề tựu cự tuyệt hiệp ước thôn phệ tinh cầu"],[6,326500112,326500112,"Song thủ toạ dốc toàn lực Thâm Hồng Chi Vực độn không đào tẩu"],[7,326500112,326500112,"Thiên Hoà giao hạch tâm nhường hạm đội viện quân vội quay về cứu"],[8,326500112,326500112,"Mượn Tú Tú và ảo cảnh che mắt lẻn vào kho báu trộm đồ"],[9,326500112,326500112,"Tái thiết vừa bắt đầu Thiên Hoà Hoàng giận dữ vì mất kho báu"],[10,326500112,326500112,"Dâng bảo vật thỉnh kế cha lệnh đón toàn đội lên hạm Đại Bằng"],[11,326500112,326500112,"Cốt khải dung hợp kim khải thành công đúc nên Lục Tự đấu khải"],[12,326500112,326500112,"Đặt tên cho đấu khải phụ thân đã điều động ba mẫu hạm"]]],["Huyết chiến Thiên Mã · Màn 1: Thiên Dưỡng giữ sao, bảy lão tới tử ước",326500112,326500112,[[1,326500112,326500112,"Long Thiên Dưỡng giăng thuẫn Sáng Sinh chặn phi thoi va chạm"],[2,326500112,326500112,"Bảy vị lão tướng hội tụ bàn kế tử thủ không mở phong ấn"],[3,326500112,326500112,"Cự tuyệt hy sinh vạn dân để đổi lấy vị thế Thần Vương"],[4,326500112,326500112,"Hưởng ứng lời thề đốt mạng các tộc chung lòng tử thủ"],[5,326500112,326500112,"Đại tướng Bạch Lăng khước từ mật lệnh toàn tốc đi chi viện"],[6,326500112,326500112,"Thâm Hồng trở lại Thiên Hoà ngầm phát động mệnh lệnh đoạt xá"]]],["Huyết chiến Thiên Mã · Màn 2: Di mệnh thần hỏa, quần cốt hộ vương",326500113,326500113,[[1,326500113,326500113,"Ba vị lão tướng tuẫn thân dùng thần hỏa phá vỡ phong toả"],[2,326500113,326500113,"Khổ chiến trong vực sâu Long Thiên Dưỡng mượn lực từ song tinh"],[3,326500113,326500113,"Mở thông đạo không gian hai người dấn thân vào tử địa"],[4,326500113,326500113,"Ban phát chúc phúc cứu trận Long Thần xương sườn lại hộ mạng"],[5,326500113,326500113,"Bóp vỡ tinh thể muôn vàn long cốt đáp lời Long Thần hiệu triệu"],[6,326500113,326500113,"Nghiêm Trình liều mạng chắn song câu chí mạng cứu chủ"],[7,326500113,326500113,"Quân đoàn cốt long tiếp viện Trương Sở Giai dặn dò di mệnh rồi tạ thế"],[8,326500113,326500113,"Thiên Mã kỵ sĩ tiếp nối đốt cạn sinh mạng bảo vệ hạch tâm"]]],["Huyết chiến Thiên Mã · Màn 3: Ngân Long phá vực, mẫu hạm hợp giáp",326500113,326500113,[[1,326500113,326500113,"Bảy vị lão giả vẫn lạc hợp thể hoá long chém giết cự điểu"],[2,326500113,326500113,"Cốt long bạo liệt hộ vương Ngân Long Cổ Nguyệt Na đột ngột hiện thân"],[3,326500113,326500113,"Mượn thăng lực của vạn long ép dị vực phóng thích toàn quân"],[4,326500113,326500113,"Ngân Long liên tục cản huyết trụ chờ hạm đội liên bang tới"],[5,326500113,326500113,"Hạm đội hợp thể chiến giáp phát chủ pháo oanh kích dị vực"],[6,326500113,326500113,"Truy kích địch tháo lui hạm đội liên bang chào từ biệt rồi đi"],[7,326500113,326500113,"Vạn long bái biệt quảng trường Thiên Mã tôn vinh anh hùng"],[8,326500113,326500113,"Gia Lâm nhận chủ thẳng thắn giãi bày lai lịch bản thân"]]],["Huyết chiến Thiên Mã · Màn 4: Nhận di mệnh làm sứ Liên bang",326500114,326500114,[[1,326500114,326500114,"Giấu kín phương pháp Long Thiên Dưỡng trở về phục mệnh thủ toạ"],[2,326500114,326500114,"Tiếp nhận di mệnh Lam Hiên Vũ được phong làm đệ nhị thứ toạ"],[3,326500114,326500114,"Thiên Hoà nguy cấp quyết định tử thủ tinh cầu và liên thủ nhân loại"],[4,326500114,326500114,"Quyết định tiếp quản hạm đội cử Kim Long công chúa đi sứ Liên bang"],[5,326500114,326500114,"Trao trả di thể các lão tiền bối bên hồ cảm tạ tương trợ"]]],["Đi sứ Liên bang · Màn 1: Hạm từ chối sứ đoàn, sinh thái pháo nát sao",326500117,326500121,[[1,326500117,326500117,"Chở tài nguyên đi sứ cha mẹ dặn dò kỹ càng"],[2,326500117,326500119,"Hạm đội Thứ Tư từ chối tiếp cận trục xuất sứ đoàn quay về"],[3,326500119,326500121,"Kiên nhẫn chờ ba ngày Đường Vũ Lân cầu viện Hải Thần Các"],[4,326500119,326500119,"Nghị trưởng mưu đoạt tài nguyên nội bộ tranh cãi kịch liệt"],[5,326500121,326500121,"Hạm đội Sinh Thái giáng lâm Lăng Tử Thần hiệu triệu đồng môn"],[6,326500121,326500121,"Hàng loạt chiến hạm giữ im lặng tư lệnh cuối cùng phải nhường đường"],[7,326500121,326500121,"Một pháo bắn nát tinh cầu ở xa hạm đội dẫn đầu nhảy vọt không gian"],[8,326500121,326500121,"Hạm đội Thứ Tư che giấu mâu thuẫn tranh chấp nội bộ"]]],["Đi sứ Liên bang · Màn 2: Về viện chờ đàm, Ngân Long nắm lại tháp",326500121,326500124,[[1,326500121,326500123,"Sau cú nhảy vọt không gian sứ đoàn bay về Đấu La Tinh"],[2,326500122,326500122,"Thôn phệ Thiên Hoà sắp xong Thâm Hồng Chi Mẫu bàn lập thần giới"],[3,326500123,326500123,"Sứ đoàn tới học viện Sử Lai Khắc tạm hoãn đến Minh Đô"],[4,326500123,326500123,"Ngân Long Cổ Nguyệt Na về Truyền Linh Tháp giành lại quyền lực"],[5,326500123,326500124,"Về học viện bàn việc cứu viện hai cha con tính kế lâu dài"],[6,326500124,326500124,"Bên hồ Vĩnh Hằng phụ tử nhắc lại chuyện tổ tiên thủ hộ"],[7,326500124,326500124,"Chư vị Thần Vương luân phiên canh trực theo toạ độ trở về"]]],["Đi sứ Liên bang · Màn 3: Quốc hội trình nguy, Thanh Phong từ bộ",326500125,326500129,[[1,326500125,326500125,"Quốc hội lâm thời đón tiếp tháp chủ Cổ Nguyệt Na"],[2,326500125,326500125,"Lam Hiên Vũ phân tích nguy cơ đề xuất ký kết liên phòng"],[3,326500125,326500125,"Thiên Cổ Thanh Phong từ chức phiên họp quốc hội tạm giải tán"],[4,326500125,326500125,"Trên đỉnh núi dò la ra thân phận giáo chủ mới Thánh Linh Giáo"],[5,326500125,326500125,"Uỷ thác ám bộ Thanh Phong chuyển sang làm nghiên cứu ở Đường Môn"],[6,326500127,326500129,"Thiên Hoà mang của chạy trốn thu hồi lại hạm đội còn sót"]]],["Đi sứ Liên bang · Màn 4: Ký ước liên phòng, Không Trùng giúp thăng cấp",326500128,326500131,[[1,326500128,326500128,"Hiệp ước liên phòng ký kết đại tướng Bạch Lăng nắm Bộ Quân sự"],[2,326500128,326500128,"Huyết khế phản bổ năng lượng Không Chi Trùng hoá thành nhân hình"],[3,326500128,326500128,"Đường Không Không có tên Lam Hiên Vũ đột phá siêu thần"],[4,326500128,326500128,"Đường Vũ Lân cùng Cổ Nguyệt Na ước hẹn tổ chức bù hôn lễ"],[5,326500129,326500129,"Sáng sớm làm quen Không Không tạm hoãn hành trình trở về"],[6,326500129,326500129,"Cảm tạ Lăng Tử Thần Đường Vũ Lân bay tới tháp đón dâu"],[7,326500129,326500129,"Ký ức năm xưa tan biến con cái trào dâng nước mắt xúc động"],[8,326500129,326500129,"Tái hiện cảnh cầu hôn Ngân Long Cổ Nguyệt Na ôm chầm lấy chàng"],[9,326500129,326500131,"Rời quê nhà củng cố tu vi trở lại nhìn ngắm Thiên Long Tinh"]]],["Song tinh thủ ngự · Màn 1: Ép hoàng giao hạm, long giới đón chủ",326500131,326500202,[[1,326500131,326500131,"Hạ cánh xuống Phong Long nghe ngóng tình thế nguy nan của Thiên Hoà"],[2,326500131,326500131,"Lam Hiên Vũ dẹp thói vòi vĩnh mượn truyền tống đặt mốc toạ độ"],[3,326500131,326500131,"Truyền tống lên soái hạm ép Thiên Hoà Hoàng giao nộp hạm đội"],[4,326500131,326500131,"Bổ nhiệm quyền tài chính thu phục công nghệ và lòng người"],[5,326500131,326500131,"Tự tay mở ra Long Giới hứa hẹn cho bầy rồng tái sinh"],[6,326500131,326500202,"Chiến hạm Kim Nhãn Hắc Long chở mọi người cấp tốc chi viện"],[7,326500131,326500131,"Lửa cửu thải thiêu sạch tạp chất Lam Hiên Vũ nhận pháp Long Thần"]]],["Song tinh thủ ngự · Màn 2: Huyết vực lại tập kích, tứ cường cùng chiến",326500202,326500208,[[1,326500202,326500202,"Bàn kế bốn mẫu hạm hợp kích giữ hắc long hạm phòng thủ"],[2,326500205,326500208,"Đổi quân phòng ngự đề phòng tái sinh mật nghị kế cầm chân địch"],[3,326500206,326500206,"Thôn phệ sạch tinh cầu Thiên Hoà huyết vực lại rời đi"],[4,326500206,326500206,"Huyết vực đột ngột giáng lâm Long Kỵ Sĩ hợp lực nghênh địch"],[5,326500206,326500206,"Thiên Mã thủ toạ đâm kiếm vỡ giáp may mắn thoát thân"],[6,326500206,326500206,"Dụ hoặc lập Thần Tinh khó đổi mạng sống muôn dân"],[7,326500206,326500206,"Đao xích kim khó phá huyết nguyệt trăm chiến hạm đồng loạt khai hỏa"]]],["Song tinh thủ ngự · Màn 3: Kim Ngân tới viện, pháo hạm đẩy lui mẫu hạm",326500206,326500206,[[1,326500206,326500206,"Kim Ngân viện binh tới nơi bốn đại cường giả cùng nghênh địch"],[2,326500206,326500206,"Hải Thần Kích dùng cấm pháp đổi thương tích hai hạm đỡ đòn"],[3,326500206,326500206,"Ném kích phá tan năng lượng ép Thâm Hồng Chi Mẫu tiếp tục đánh"],[4,326500206,326500206,"Gia Lâm tới viện hợp hỏa trợ lực cho Giang Vĩ Cường"],[5,326500206,326500206,"Bốn mẫu hạm bắn bão hoà hỏa lực rung chuyển song tinh"],[6,326500206,326500206,"Huyết vực nuốt ngược vụ nổ thu nhỏ thành điểm rồi độn tẩu"],[7,326500206,326500206,"Hội nghị sau chiến chuẩn bị nghênh chiến Thâm Hồng Thần Vương"]]],["Song tinh thủ ngự · Màn 4: Tàn Thánh đoạt xá, Tú Tú hiến tế",326500206,326500206,[[1,326500206,326500206,"Căn cơ chín nguồn vững chắc trao kích nhẫn định tình"],[2,326500206,326500206,"Mũi kích xuyên tim Thâm Uyên Thánh Quân đoạt xá"],[3,326500206,326500206,"Bạch Tú Tú nghịch thú hiến tế hợp hỏa diệt tàn thánh"],[4,326500206,326500206,"Giang Vĩ Cường thừa cơ đoạt huyết hồn hoàn của Tú Tú gọi sinh niệm"],[5,326500206,326500206,"Long Thần thịnh nộ phá vỡ hạch tâm kích sát cựu thủ toạ"],[6,326500206,326500206,"Lập hạ ba ước định tách hồn hoàn nhờ cậy phục sinh"],[7,326500206,326500206,"Hiểu rõ điều kiện phục sinh lại bước lên Thăng Long Đài"]]],["Song tinh thủ ngự · Màn 5: Tân vương đăng cơ, ba tháng chuẩn bị kiếp",326500206,326500507,[[1,326500206,326500206,"Đỉnh trụ tuyên vương quần long bái kiến tân thủ toạ"],[2,326500206,326500206,"Chung Chí Xương quyết định ủng hộ phong toả tin tức đổi xưng thiền vị"],[3,326500209,326500408,"Trụ màu bong lớp đá hút tuỷ rồng hai tháng ròng rã"],[4,326500209,326500209,"Cầu tàn hấp thu tinh hỏa ổn định lại ẩn náu"],[5,326500209,326500408,"Hai tinh cầu tăng cường phòng thủ yên lặng chờ hai tháng"],[6,326500408,326500507,"Tháng thứ ba tàng long tích tụ huyết mạch đọng thành tinh thể"],[7,326500408,326500507,"Hai liên bang trao đổi tài nguyên cùng phát triển khoa kỹ"]]],["Khảo hạch cuối của Long Thần · Màn 1: Long Thần bế khảo, Thần Vương áp cảnh",326500507,326500507,[[1,326500507,326500507,"Mưa lành trải khắp long tộc hiện nam thân quay về Long Giới"],[2,326500507,326500507,"Dung hợp hạch toái cốt thần khu vạn mét sơ thành"],[3,326500507,326500507,"Hằng tinh dần tắt Thâm Hồng Thần Vương xuất thế"],[4,326500507,326500507,"Cảm ứng ác ý tập hợp phòng tuyến thủ hộ trụ trống"],[5,326500507,326500507,"Trốn vào vết nứt ngừng hút nhận khảo hạch Long Thần cuối cùng"],[6,326500507,326500507,"Kim Long Vương Đường Vũ Lân hướng chúng kỵ sĩ nhận con"],[7,326500507,326500507,"Thần Vương ép giao con liên quân quyết không đầu hàng"],[8,326500507,326500507,"Phá phong ấn cuối cùng song long hợp thể đẩy lui Thần Vương"],[9,326500507,326500507,"Bốn pháo bị nuốt Hắc Long hạm thương dực sa lưới"]]],["Khảo hạch cuối của Long Thần · Màn 2: Trong khảo cứu con, lại tìm đường thần tinh",326500507,326500507,[[1,326500507,326500507,"Tỉnh trong giới khảo hạch hỏi thăm vườn ươm gặp thái tử"],[2,326500507,326500507,"Muốn ngăn cản Thần Tinh lại bị đẩy lên tế đàn"],[3,326500507,326500507,"Từ bỏ Thần Tinh đẩy thái tử ra đổi lấy tỉnh táo"],[4,326500507,326500507,"Xem hết nỗi đau xưa hiểu rõ căn nguyên cấm thần"],[5,326500507,326500507,"Bảo vệ thái tử tiếp tục đón nhận khảo hạch Thần Tinh"]]],["Khảo hạch cuối của Long Thần · Màn 3: Thiên Dưỡng bỏ thần thức, Vô Song tới tuyệt cảnh",326500507,326500507,[[1,326500507,326500507,"Long Thiên Dưỡng bỏ thần thức trao hạch tâm cho Bạch Tú Tú"],[2,326500507,326500507,"Thôn phệ khoá chiến trường lồng hộ mệnh của Tú Tú cứu viện"],[3,326500507,326500507,"Đường Vũ Lân phóng thích cuồng huyết lao vào Thần Vương"],[4,326500507,326500507,"Y Tử Trần xả thân cùng Lăng Tử Thần hợp lực khai pháo"],[5,326500507,326500507,"Đại pháo Vô Song xé rách thần khu hoàng kim kích đâm xuyên ngực"],[6,326500507,326500507,"Màn chắn vỡ trong tuyệt cảnh Lam Hiên Vũ nhắm mắt trở về"],[7,326500507,326500507,"Long Thần thương tung một đòn tiêu diệt Thâm Hồng Chi Mẫu"],[8,326500507,326500507,"Song thân dâng hai huyết mạch Lam Hiên Vũ tỉnh cự thôn phệ"]]],["Khảo hạch cuối của Long Thần · Màn 4: Thần giới trở về, chư vương luyện long",326500507,326500507,[[1,326500507,326500507,"Thần giới trở về gia đình trọn vẹn lần đầu đoàn tụ"],[2,326500507,326500507,"Đường Tam an bài trì hoãn để rèn luyện tâm tính"],[3,326500507,326500507,"Tình Tự Chi Thần cùng tiếng đàn dẫn ra nỗi đau Long Thần"],[4,326500507,326500507,"Hải Thần cùng Quang Minh Thần Vương cẩn trọng bàn việc Thần Tinh"],[5,326500507,326500507,"Minh kiếm ba quyết chặn thương Tử Đế hộ trì tiếng đàn"],[6,326500507,326500507,"Cuồng quyền tiên bổng hợp sức tôi luyện thêm hai thương"],[7,326500507,326500507,"Cự long vạn mét hiển hiện duy nhất trong vũ trụ"],[8,326500507,326500507,"Mười ba vị Thần Vương áp chế cự long phân giải pháp tắc"]]],["Khảo hạch cuối của Long Thần · Màn 5: Trả lại Kim Ngân, chấp pháp qua khảo",326500507,326500507,[[1,326500507,326500507,"Song thân kế thừa thần vị mới trả lại Kim Ngân"],[2,326500507,326500507,"Vây công Long Thần tạm thời ngăn tạo lập thần vị hư không"],[3,326500507,326500507,"Long hoàn thoát vây kích nổ sấm sét lôi đình tím ngắt"],[4,326500507,326500507,"Lập lời thề Chấp Pháp vượt qua khảo hạch Long Thần"],[5,326500507,326500507,"Long Thần thanh tỉnh đoàn tụ chợt nhận thấy dấu hiệu suy tàn"],[6,326500507,326500507,"Để lại chiếc lược cắt đứt bím tóc Tiểu Vũ quyết biệt"]]],["Khảo hạch cuối của Long Thần · Màn 6: Quyết biệt chứng hôn, Lam Diễm đuổi theo vợ",326500507,326500507,[[1,326500507,326500507,"Người cha giãi bày vô phương cứu chữa lưu lại niềm hy vọng"],[2,326500507,326500507,"Tổ phụ Đường Tam dặn dò từ nhỏ tự mình xây dựng thần giới"],[3,326500507,326500507,"Đường Hiên Vũ nhận tổ quy tông tổ phụ chủ trì chứng hôn"],[4,326500507,326500507,"Kể lại khảo hạch chạm lôi đỏ ý chí tìm vợ không đổi"],[5,326500507,326500507,"Lam diễm tản mác thần khu chuyển thế đuổi theo Tiểu Vũ"],[6,326500507,326500507,"Trường Cung Uy tiếp quản hai giới chia hướng trông ngóng"]]]]}]};
/* 斗罗 · 叙事核心的共用规则（纯函数，不碰宿主）
 * 开局、剧情窗口、七个核心脚本都拼进这一段，规则只有一份。术语见 CONTEXT.md“叙事核心”一节，决定见 设计决定.md §22–§23。
 *
 * 世界书里每个核心三条，名字固定、默认关着：
 *   叙事核心·万年黑幕·设定              深度 0、顺序 10
 *   叙事核心·万年黑幕·审查              深度 0、顺序 11
 *   [mvu_update]叙事核心·万年黑幕·变量更新规则   排在原有更新规则之后
 * 当前聊天选了哪个核心，就只开它的那几条，别的核心的条目全关。
 */
const CORES = Object.freeze(['Vạn Niên Hắc Mạc', 'Toàn Viên Gia Hào', 'Thần Giới Ô Nhiễm', 'Tố Giảm Cầu Không', 'Chư Thần Vây Xem', 'Y Quan Tu La', 'Chư Thiên Liệp Trường', 'Tiền Trần Hồi Hưởng']);
const NO_CORE = 'Không hạt nhân';
const CORE_ID_RE = /^(?!\s)[^·/\r\n]{1,40}(?<!\s)$/u;
const CORE_INFO = Object.freeze({
  'Vạn Niên Hắc Mạc': Object.freeze({ 全名: 'Vạn Niên Hắc Mạc · Ngụy Thần Đường Vương', 题: 'Ngụy Thần Đường Vương', 引: 'Đấu La mà bạn biết, là phiên bản do kẻ thắng viết nên.' }),
  'Toàn Viên Gia Hào': Object.freeze({ 全名: 'Toàn Viên Gia Hào · Thể diện chí thượng', 题: 'Thể diện chí thượng', 引: 'Trên đại lục này, mỗi người đều sống dưới ánh đèn sân khấu.' }),
  'Thần Giới Ô Nhiễm': Object.freeze({ 全名: 'Thần Giới Ô Nhiễm · Cú lừa phi thăng', 题: 'Cú lừa phi thăng', 引: 'Khoảnh khắc thành thần, họ mới nhìn rõ bản thân đã đi đến đâu.' }),
  'Tố Giảm Cầu Không': Object.freeze({ 全名: 'Tố Giảm Cầu Không · Chém ta thấy chân', 题: 'chém ta thấy chân', 引: 'Người đời tu hành đều làm phép cộng, duy chỉ có bạn từng đao từng đao chém bỏ chính mình.' }),
  'Chư Thần Vây Xem': Object.freeze({ 全名: 'Chư Thần Vây Xem · Thần toạ ban thưởng', 题: 'Thần toạ ban thưởng', 引: 'Nơi tầng mây ngồi đầy những thần linh buồn chán, niềm vui nỗi buồn của bạn là trò tiêu khiển của họ.' }),
  'Y Quan Tu La': Object.freeze({ 全名: 'Y Quan Tu La · Đều vì lợi mà tới', 题: 'Đều vì lợi mà tới', 引: 'Tình nghĩa là thể diện khi Lợi thế không đủ, người thân thích là hồn hoàn nuôi mãi chưa chín.' }),
  'Chư Thiên Liệp Trường': Object.freeze({ 全名: 'Chư Thiên Liệp Trường · Mê cục đoạt xá', 题: 'Mê cục đoạt xá', 引: 'Dưới lớp vỏ bọc quen thuộc đã bị tráo lõi, mỗi người đều đang đem thế giới này đổi lấy tiền thưởng.' }),
  'Tiền Trần Hồi Hưởng': Object.freeze({ 全名: 'Tiền Trần Hồi Hưởng · Duy Quân Vong Xuyên', 题: 'Duy Quân Vong Xuyên', 引: 'Cố nhân mang theo yêu hận kiếp trước trở về, duy chỉ có bạn uống cạn Vong Xuyên, chẳng còn nhận ra ánh trăng năm cũ.' }),
});
const CORE_ENTRY = /^(?:\[mvu_update\]\s*)?(?:叙事核心|Hạt nhân tự sự)·([^·/\r\n]{1,40}?)·\s*\S[^\r\n]*$/u;

function coreHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return null;
}

const isValidCoreId = (c) => typeof c === 'string' && CORE_ID_RE.test(c) && c !== NO_CORE && c !== 'Không Bàn Tay Vàng';

function extCoreMap(win) {
  const W = coreHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.cores;
  return m && typeof m.get === 'function' ? m : null;
}

function extCoreOf(c, win) {
  if (!isValidCoreId(c) || CORES.includes(c)) return null;
  const m = extCoreMap(win);
  const rec = m ? m.get(c) : null;
  if (!rec) return null;
  if (rec.destroyed) return null;
  return rec.def || rec;
}

const isCore = (c, win) => CORES.includes(c) || !!extCoreOf(c, win);

function allCores(win) {
  const m = extCoreMap(win);
  if (!m) return CORES.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidCoreId(k) && !CORES.includes(k)) extra.push(k);
  }
  return CORES.concat(extra);
}

function coreInfoOf(c, win) {
  if (CORE_INFO[c]) return CORE_INFO[c];
  return extCoreOf(c, win);
}

function coreRequiredEntries(c) {
  if (!isValidCoreId(c)) return [];
  return [`Hạt nhân tự sự·${c}·Thiết lập`, `Hạt nhân tự sự·${c}·Thẩm tra`, `[mvu_update]Hạt nhân tự sự·${c}·Quy tắc cập nhật biến`];
}

/** 条目名属于哪个叙事核心；不是核心条目返回 null */
function coreOfEntry(name) {
  const m = CORE_ENTRY.exec(String(name || '').trim());
  const id = m && m[1];
  return id && id !== NO_CORE && id !== 'Không Bàn Tay Vàng' ? id : null;
}

/** 当前聊天选的核心：开局记录（聊天变量“斗罗开局”）为准，其次是变量里的 叙事核心.核心；无核心返回 null */
function chatCore(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  for (const c of [r && r.Hạt_nhân_tự_sự, r && r.草稿 && r.草稿.Hạt_nhân_tự_sự]) {
    if (c === NO_CORE) return null;
    if (isValidCoreId(c)) return c;
  }
  const s = stat && typeof stat === 'object' && stat.Hạt_nhân_tự_sự;
  return s && isValidCoreId(s.Hạt_nhân) ? s.Hạt_nhân : null;
}

/** 核心条目该怎么开关：选中的核心的条目开，其余核心的条目关；core 为 null 时全关。只列出要改的 */
function corePlan(entries, core) {
  const 改动 = [];
  let 开着 = 0;
  for (const e of entries || []) {
    const c = coreOfEntry(e && e.name);
    if (!c) continue;
    const on = c === core;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

// ── 前尘回响 · 原著名册与前世契约纯函数（开局与核心脚本共用） ──
const PAST_ECHO_SCALES = Object.freeze(['chỉ định người', 'quần tượng trọng yếu', 'toàn bộ có tên']);
const PAST_ECHO_TAGS = Object.freeze(['bạch nguyệt quang tuẫn đạo', 'ơn cứu mạng', 'chí ái phản bội', 'túc địch huyết trái', 'sư đồ phản mục', 'nợ một chiều', 'kề vai tử chiến', 'khúc mắc kiếp cũ']);
const PAST_ECHO_KARMA_MAX = 64;
const PAST_ECHO_ROSTER_MAX = 120;

const cleanCanonName = (s) => String(s == null ? '' : s).replace(/[（(][^）)]*[）)]/gu, '').replace(/\s+/gu, '').trim();

/** 取某一部的原著人物分档名册 [{ 名, 档, 族, 别 }]；未注入名册时返回空数组 */
function pastEchoRosterFor(part) {
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  return (R && part && Array.isArray(R[part])) ? R[part] : [];
}

/** 判断两个角色名是否指向同一位原著人物（兼容雪清河/千仞雪、王冬/王冬儿/唐舞桐、冻千秋/白秀秀等别名） */
function isSameCanonPerson(a, b, part) {
  const ca = cleanCanonName(a), cb = cleanCanonName(b);
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  if (!R) return false;
  const pools = part && Array.isArray(R[part]) ? [R[part]] : Object.values(R);
  for (const list of pools) {
    for (const item of list || []) {
      if (!item || !item.名) continue;
      const names = [cleanCanonName(item.名)].concat(Array.isArray(item.别) ? item.别.map(cleanCanonName) : []);
      if (names.includes(ca) && names.includes(cb)) return true;
    }
  }
  return false;
}

/** 规范化前尘回响的开局契约配置；前世总纲与每条纠葛均不截断字数 */
function normalizePastEcho(raw, opts) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const o = opts && typeof opts === 'object' ? opts : {};
  const part = o.part || null;
  const heroName = o.excludeHero ? String(o.heroName || '').trim() : '';
  const isHero = (n) => !!(heroName && isSameCanonPerson(n, heroName, part));

  const scale = PAST_ECHO_SCALES.includes(src.Quy_mô_trùng_sinh) ? src.Quy_mô_trùng_sinh : 'chỉ định người';
  const summary = typeof src.Tổng_cương_tiền_kiếp === 'string' ? src.Tổng_cương_tiền_kiếp.trim() : '';
  const blind = src.Ẩn_tình_chưa_biết === true || src.Ẩn_tình_chưa_biết === 'true';

  const roster = [];
  const addRoster = (v) => {
    const nm = typeof v === 'string' ? v.trim().slice(0, 90) : '';
    if (!nm || isHero(nm)) return;
    if (!roster.some((x) => isSameCanonPerson(x, nm, part))) roster.push(nm);
  };
  if (Array.isArray(src.Danh_sách_trùng_sinh)) src.Danh_sách_trùng_sinh.forEach(addRoster);

  const karmas = [];
  const rawKarmas = Array.isArray(src.Nhân_quả_tiền_kiếp) ? src.Nhân_quả_tiền_kiếp : [];
  for (const item of rawKarmas) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const who = typeof item.Nhân_vật === 'string' ? item.Nhân_vật.trim().slice(0, 90) : '';
    const tagRaw = typeof item.Tính_chất === 'string' ? item.Tính_chất.trim().slice(0, 60) : '';
    const tag = tagRaw || 'khúc mắc kiếp cũ';
    const text = typeof item.Khúc_mắc === 'string' ? item.Khúc_mắc.trim() : '';
    if (o.keepDraftRows) {
      if (!who && !text && !tagRaw) continue;
      karmas.push({ Nhân_vật: who, Tính_chất: tag, Khúc_mắc: text });
    } else {
      if (!who || !text || isHero(who)) continue;
      karmas.push({ Nhân_vật: who, Tính_chất: tag, Khúc_mắc: text });
      if (scale === 'chỉ định người') addRoster(who);
    }
    if (karmas.length >= PAST_ECHO_KARMA_MAX) break;
  }

  return {
    Quy_mô_trùng_sinh: scale,
    Danh_sách_trùng_sinh: roster.slice(0, PAST_ECHO_ROSTER_MAX),
    Tổng_cương_tiền_kiếp: summary,
    Ẩn_tình_chưa_biết: blind,
    Nhân_quả_tiền_kiếp: karmas,
  };
}

/* 斗罗 · 金手指的共用规则（纯函数，不碰宿主、不碰 DOM）
 * 开局、剧情窗口、六个金手指脚本都拼进这一段，规则只有一份。术语见 CONTEXT.md“金手指”一节，决定见 设计决定.md §24，契约见 气运金手指/变量契约.md §2。
 *
 * 世界书里每个金手指两条，名字固定、默认关着：
 *   金手指·<类型>·设定                   深度 0、顺序 12
 *   [mvu_update]金手指·<类型>·变量更新规则  顺序 9997（排在叙事核心更新规则之后）
 * 当前聊天选了哪个金手指，就只开它的那两条，别的金手指条目全关。
 */
const GFS = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Ký Tên', 'Rút Thăm', 'Nhóm Chat Xuyên Thời Đại']);
const NO_GF = 'Không Bàn Tay Vàng';
// 选这五个系统时，系统面板会显示气运词条，主角知道自己有哪些词条；不选或选跨时代聊天群时主角不知道（变量契约 §1）
const GF_SEE_LUCK = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Ký Tên', 'Rút Thăm']);
const GF_INFO = Object.freeze({
  'Mô Phỏng Tương Lai': Object.freeze({
    key: 'sim', Biển: 'Suy_diễn', Tab: 'Suy_diễn', Tên_mặc_định: 'Kẻ Suy diễn', Cách_gọi_mặc_định: 'Ký chủ',
    Khẩu_hiệu: 'Xem trước ba ngày, rồi mới quyết định sống thế nào',
    Ghi_chú: 'Viết một câu "Tôi dự định...", hậu đài Suy diễn tương lai ba ngày sẽ diễn ra thế nào; ngoài ra còn có "Suy diễn cách chết", chỉ suy diễn cách chết dễ xảy ra nhất trong ba ngày. Mỗi ngày bên ngoài bổ sung một lần, tích luỹ tối đa ba lần. Suy diễn không thúc đẩy chính văn.',
  }),
  'Thâm Lam Cộng Điểm': Object.freeze({
    key: 'pts', Biển: 'Cộng_điểm', Tab: 'Cộng_điểm', Tên_mặc_định: 'Thâm Lam', Cách_gọi_mặc_định: 'Ký chủ',
    Khẩu_hiệu: 'Đổi khổ tu thành Điểm số, dồn vào nơi mấu chốt',
    Ghi_chú: 'Tu luyện, thực chiến, Nhiệm vụ đổi lấy Điểm số, tự mình cộng vào hồn lực, tinh thần lực, Độ thuần thục hồn kỹ, Kỹ nghệ. Hồn lực đến bình cảnh thì dừng, phải hấp thu hồn hoàn; hồn thú thú thân chín vạn năm cũng cần độ kiếp mới mở khoá.',
  }),
  'Chư Thiên Đánh Thuê': Object.freeze({
    key: 'hero', Biển: 'Đánh_thuê', Tab: 'Đánh_thuê', Tên_mặc_định: 'Vạn Giới Môn', Cách_gọi_mặc_định: 'Ký chủ',
    Khẩu_hiệu: 'Mượn một cánh tay trợ lực từ Nhân vật chính chư thiên',
    Ghi_chú: 'Triệu hoán Nhân vật chính truyện mạng khác nhập thể, bạn chỉ đưa ra một câu Uỷ thác. Thực lực không vượt quá Giới hạn chịu tải của bạn; sau khi rời sân sẽ cạn hồn lực, hồi chiêu vài ngày. Mỗi ván một lần triệu hoán Át chủ bài.',
  }),
  'Điểm Danh Ký Tên': Object.freeze({
    key: 'sign', Biển: 'Điểm_danh', Tab: 'Điểm_danh', Tên_mặc_định: 'Sổ Điểm danh', Cách_gọi_mặc_định: 'Ký chủ',
    Khẩu_hiệu: 'Mỗi ngày một lần điểm danh, đất danh tiếng có thưởng lớn',
    Ghi_chú: 'Mỗi ngày bên ngoài điểm danh một lần. Các danh địa như Băng Hỏa Lưỡng Nghi Nhãn, Hải Thần Đảo có kho thưởng tốt hơn, Lần đầu điểm danh có thưởng lớn; Chuỗi điểm danh 7, 30, 100, 365 ngày có Cột mốc; tua thời gian không tính là đứt chuỗi điểm danh.',
  }),
  'Rút Thăm': Object.freeze({
    key: 'gacha', Biển: 'Rút Thăm', Tab: 'Rút Thăm', Tên_mặc_định: 'Vòng Quay Vận Mệnh', Cách_gọi_mặc_định: 'Ký chủ',
    Khẩu_hiệu: 'Rút đơn mười lượt, mức sàn ở sau',
    Ghi_chú: 'Mỗi ngày bên ngoài bổ sung một Phiếu miễn phí, Nhiệm vụ cho nhiều hơn. Trúng thưởng theo sáu Màu sắc Phẩm giai, 10 lượt rút có mức sàn đỏ, 50 lượt rút có mức sàn vàng; cấp Thải không có mức sàn, Chưa ra Thải đủ 60 lượt rút thì mỗi lượt tăng thêm 0.5% tỷ lệ ra Thải.',
  }),
  'Nhóm Chat Xuyên Thời Đại': Object.freeze({
    key: 'chat', Biển: 'Chat nhóm', Tab: 'Nhóm_chat', Tên_mặc_định: 'Quản Trị Viên Vạn Giới', Cách_gọi_mặc_định: 'Chư vị Thành viên nhóm',
    Khẩu_hiệu: 'Tiết lộ xuyên thời đại, nhận Lì xì',
    Ghi_chú: 'Nhóm chat dị Thời không trong tâm trí, Thành viên nhóm toàn bộ đến Từ các thời đại Đấu La. Tiết lộ ứng nghiệm tăng Uy vọng, Lì xì là thứ người đó thực sự lấy ra được vào thời điểm ấy.',
  }),
});
const GF_KEY_TO_TYPE = Object.freeze(Object.fromEntries(GFS.map((t) => [GF_INFO[t].key, t])));
const GF_ID_RE = /^(?!\s)[^·/\r\n]{1,40}(?<!\s)$/u;
const GF_KEY_RE = /^[a-z0-9-]{2,16}$/;
const GF_ENTRY = /^(?:\[mvu_update\]\s*)?(?:金手指|Bàn Tay Vàng)·([^·/\r\n]{1,40}?)·\s*\S[^\r\n]*$/u;

const GF_DROP_TARGETS = Object.freeze([
  'Hành_trang', 'Ví_tiền', 'Võ_hồn', 'Hồn_hoàn', 'Hồn_cốt', 'Lĩnh_vực', 'Công_pháp', 'Năng_lực_thiên_phú',
  'Hiệu_ứng_đang_có', 'Tinh_thần_lực', 'Cấp_hồn_lực', 'Nghề_phụ', 'Khí_vận', 'Bảng', 'khác',
]);
const GF_REWARD_SOURCES = Object.freeze(['Điểm_danh', 'Rút Thăm', 'Cộng_điểm', 'Nhiệm_vụ', 'Lì_xì', 'Đánh_thuê', 'Suy_diễn', '商店', 'Diễn_đàn']);
const GF_REWARD_TIERS = Object.freeze(['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch']);
const GF_TIER_UP = Object.freeze(['Bạch', 'Hoàng', 'Tử', 'Hồng', 'Kim', 'Thải']);
const GF_TASK_CATS = Object.freeze(['tuyến chính', 'hằng ngày', 'đột phát']);
const GF_TASK_STATES = Object.freeze(['đang tiến hành', 'đã hoàn thành', 'đã thất bại']);
// 聊天群威望五档（设计 §24.8、审查记录第二段）
const GF_PRESTIGE_TIERS = Object.freeze([
  [80, 'Vạn Cổ Truyền Thuyết'],
  [60, 'Cao nhân trong nhóm'],
  [40, 'Có chút danh tiếng'],
  [20, 'Mới lộ phong mang'],
  [0, 'Không ai đoái hoài'],
]);

function gfHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return null;
}

const isValidGfId = (g) => typeof g === 'string' && GF_ID_RE.test(g) && g !== NO_GF && g !== 'Không hạt nhân';

function extGfMap(win) {
  const W = gfHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.gfs;
  return m && typeof m.get === 'function' ? m : null;
}

function extGfOf(g, win) {
  if (!isValidGfId(g) || GFS.includes(g)) return null;
  const m = extGfMap(win);
  const rec = m ? m.get(g) : null;
  if (!rec || rec.destroyed) return null;
  return rec.def || rec;
}

const isGf = (g, win) => GFS.includes(g) || !!extGfOf(g, win);

function allGfs(win) {
  const m = extGfMap(win);
  if (!m) return GFS.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidGfId(k) && !GFS.includes(k)) extra.push(k);
  }
  return GFS.concat(extra);
}

function gfInfoOf(g, win) {
  if (GF_INFO[g]) return GF_INFO[g];
  return extGfOf(g, win);
}

function gfRequiredEntries(g) {
  if (!isValidGfId(g)) return [];
  return [`Bàn Tay Vàng·${g}·Thiết lập`, `[mvu_update]Bàn Tay Vàng·${g}·Quy tắc cập nhật biến`];
}

function gfSeesLuck(g, stat, win) {
  if (stat && stat.Bàn_Tay_Vàng && typeof stat.Bàn_Tay_Vàng.Biết_khí_vận === 'boolean') return stat.Bàn_Tay_Vàng.Biết_khí_vận;
  if (GF_SEE_LUCK.includes(g)) return true;
  if (!g || g === NO_GF || g === 'Nhóm Chat Xuyên Thời Đại') return false;
  const ext = extGfOf(g, win);
  return ext && typeof ext.Biết_khí_vận === 'boolean' ? ext.Biết_khí_vận : false;
}

/** 条目名属于哪个金手指；不是金手指条目返回 null */
function gfOfEntry(name) {
  const m = GF_ENTRY.exec(String(name || '').trim());
  const id = m && m[1];
  return id && id !== NO_GF && id !== 'Không hạt nhân' ? id : null;
}

/** 当前聊天选的金手指：开局记录（聊天变量“斗罗开局”）为准，其次是变量里的 金手指.类型；未选返回 null */
function chatGf(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  for (const g of [r && r.Bàn_Tay_Vàng, r && r.草稿 && r.草稿.Bàn_Tay_Vàng]) {
    if (g === NO_GF) return null;
    if (isValidGfId(g)) return g;
  }
  const s = stat && typeof stat === 'object' && stat.Bàn_Tay_Vàng;
  return s && isValidGfId(s.Loại) ? s.Loại : null;
}

/** 金手指条目该怎么开关：选中的金手指条目开，其余金手指条目关；gf 为 null 时全关。只列出要改的 */
function gfPlan(entries, gf) {
  const 改动 = [];
  let 开着 = 0;
  for (const e of entries || []) {
    const g = gfOfEntry(e && e.name);
    if (!g) continue;
    const on = g === gf;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

/** 聊天群威望（0–100）→ 威望档 */
function gfPrestigeTier(v) {
  const n = Number.isFinite(Number(v)) ? Number(v) : 20;
  const hit = GF_PRESTIGE_TIERS.find(([lo]) => n >= lo);
  return hit ? hit[1] : 'Không ai đoái hoài';
}

/** 等效等级 → 奖池强度段（1–5，契约 §5） */
function gfStrengthBand(eq) {
  const n = Number(eq) || 1;
  if (n >= 100) return 5;
  if (n >= 90) return 4;
  if (n >= 60) return 3;
  if (n >= 30) return 2;
  return 1;
}

/** 归一化自定义口吻预设数组（兼容 {预设,自称,称呼,描述}、guide 提示词 {名称,称呼,描述} 与简写 {名,述}） */
function normalizeGfToneList(list, info) {
  if (!Array.isArray(list)) return [];
  const defName = (info && info.Tên_mặc_định) || 'Hệ thống';
  const defCall = (info && info.Cách_gọi_mặc_định) || 'Ký chủ';
  return list
    .filter((p) => p && typeof p === 'object')
    .map((p) => {
      const preset = String(p.Thiết_lập_sẵn || p.Tên || p.名 || '').trim();
      if (!preset) return null;
      const selfName = String(p.Tự_xưng || p.Tên_gọi || defName).trim();
      const callName = String(p.Cách_gọi || defCall).trim();
      const desc = String(p.Mô_tả || p.述 || '').trim();
      return { ...p, Thiết_lập_sẵn: preset, Tự_xưng: selfName, Tên_gọi: selfName, Cách_gọi: callName, Mô_tả: desc };
    })
    .filter(Boolean);
}

/** 取得某金手指的口吻预设组：{ isChat, list } */
function gfTonesFor(gfType, tones, win) {
  const info = gfInfoOf(gfType, win);
  if (info && Array.isArray(info.Khẩu_khí_soạn_sẵn)) {
    return { isChat: false, list: normalizeGfToneList(info.Khẩu_khí_soạn_sẵn, info) };
  }
  const isChat = gfType === 'Nhóm Chat Xuyên Thời Đại' || !!(info && info.Khẩu_khí_soạn_sẵn === 'Bot_trưởng_nhóm');
  const list = tones && (isChat ? tones.Bot_trưởng_nhóm : tones.Hệ_thống);
  return { isChat, list: Array.isArray(list) ? list : [] };
}

/** 默认口吻（可传入 GF_TONES 数据表；没传时退回基础默认） */
function gfDefaultTone(gfType, tones, win) {
  const info = gfInfoOf(gfType, win);
  const { isChat, list } = gfTonesFor(gfType, tones, win);
  const first = Array.isArray(list) && list[0];
  if (first) {
    return {
      Tên_gọi: (isChat ? (info && info.Tên_mặc_định ? info.Tên_mặc_định : first.Tên_gọi) : info ? info.Tên_mặc_định : (first.Tự_xưng || first.Tên_gọi)) || 'Hệ thống',
      Cách_gọi: (info && info.Cách_gọi_mặc_định) || first.Cách_gọi || (isChat ? 'Chư vị Thành viên nhóm' : 'Ký chủ'),
      Thiết_lập_sẵn: first.Thiết_lập_sẵn || null,
      Mô_tả: first.Mô_tả || '',
    };
  }
  return {
    Tên_gọi: (info && info.Tên_mặc_định) || 'Hệ thống',
    Cách_gọi: (info && info.Cách_gọi_mặc_định) || (isChat ? 'Chư vị Thành viên nhóm' : 'Ký chủ'),
    Thiết_lập_sẵn: isChat ? 'Quản sự chính vụ' : 'Lãnh đạm máy móc',
    Mô_tả: isChat ? 'Phát thanh viên việc nhóm đoan trang trang nghiêm, dùng từ chuẩn mực gãy gọn.' : 'Chỉ trần thuật sự thật, con số cùng kết luận, không mang Cảm xúc.',
  };
}

/** 口吻预设 → 写入变量的口吻对象（审查记录 Q1：系统用 自称→名字，群主机器人用 名字→名字） */
function gfToneFromPreset(gfType, presetObj, win) {
  if (!presetObj || typeof presetObj !== 'object') return gfDefaultTone(gfType, null, win);
  const info = gfInfoOf(gfType, win);
  const isChat = gfType === 'Nhóm Chat Xuyên Thời Đại' || !!(info && info.Khẩu_khí_soạn_sẵn === 'Bot_trưởng_nhóm');
  return {
    Tên_gọi: String((isChat ? presetObj.Tên_gọi : (presetObj.Tự_xưng || presetObj.Tên_gọi)) || (info && info.Tên_mặc_định) || 'Hệ thống').trim().slice(0, 24),
    Cách_gọi: String(presetObj.Cách_gọi || (info && info.Cách_gọi_mặc_định) || (isChat ? 'Chư vị Thành viên nhóm' : 'Ký chủ')).trim().slice(0, 24),
    Thiết_lập_sẵn: presetObj.Thiết_lập_sẵn ? String(presetObj.Thiết_lập_sẵn).trim().slice(0, 48) : null,
    Mô_tả: String(presetObj.Mô_tả || '').trim().slice(0, 360),
  };
}

/* 斗罗开局 · 剧情窗口规则（纯函数，不碰宿主）
 * 依赖：共用/规则.js（partOf、dateKey、fmtKey、PARTS 等，同一作用域）。
 * 开局页和剧情窗口脚本共用这一份，保证两边算出来的窗口一模一样。
 * 规则出处：设计决定.md §16.2、ADR 0004。
 *
 * 索引格式同 ZOD：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
 */

const PART_TITLE = Object.freeze({ 'Đấu La 1': 'Đấu La Đại Lục', 'Đấu La 2': 'Tuyệt Thế Đường Môn', 'Thần giới': 'Thần Giới Truyền Thuyết', 'Anh hùng truyện': 'Đường Môn Anh Hùng Truyện', 'Đấu La 3': 'Long Vương Truyền Thuyết', 'Đấu La 4': 'Chung Cực Đấu La' });
const PART_CN = Object.freeze({ 'Đấu La 1': 'Đệ Nhất Bộ', 'Đấu La 2': 'Đệ Nhị Bộ', 'Thần giới': 'Ngoại truyện Thần giới', 'Anh hùng truyện': 'Ngoại truyện Anh hùng', 'Đấu La 3': 'Đệ Tam Bộ', 'Đấu La 4': 'Đệ Tứ Bộ' });
const INDEX_ENTRY = Object.freeze({ 'Đấu La 1': 'Đấu La 1 · Mục lục cốt truyện', 'Đấu La 2': 'Đấu La 2 · Mục lục cốt truyện', 'Thần giới': 'Thần giới · Mục lục cốt truyện', 'Anh hùng truyện': 'Anh hùng truyện · Mục lục cốt truyện', 'Đấu La 3': 'Đấu La 3 · Mục lục cốt truyện', 'Đấu La 4': 'Đấu La 4 · Mục lục cốt truyện' });
const WINDOW_MAX = 4;
const WINDOW_DEFAULT = 2;

const bookOf = (index, part) => ((index && index.部) || []).find((b) => b.名 === part) || null;

// 一部的全部幕，带上所属部、是否前史；前史与正篇混排，按开始日排（同日时前史在前，再按原顺序）
function partActs(index, part) {
  const b = bookOf(index, part);
  if (!b) return [];
  const list = [];
  b.前史.forEach((a, i) => list.push({ 名: a[0], 起: a[1], 止: a[2], Sự_việc: a[3], 部: part, 前史: true, Thứ_tự: i }));
  b.正篇.forEach((a, i) => list.push({ 名: a[0], 起: a[1], 止: a[2], Sự_việc: a[3], 部: part, 前史: false, Thứ_tự: 1000 + i }));
  return list.sort((x, y) => x.起 - y.起 || x.Thứ_tự - y.Thứ_tự);
}

/** 真实时间顺序：当前部的幕按开始日排，再接下一部里开始日晚于当前部最后一幕的幕。再往后的部不进来。 */
function orderedActs(index, part) {
  const own = partActs(index, part);
  const nextPart = NEXT_PART[part];
  if (!nextPart || !own.length) return own;
  const lastStart = own[own.length - 1].起;
  return own.concat(partActs(index, nextPart).filter((a) => a.起 > lastStart));
}

// partEnd、contentPart（剧情归哪一部）在 共用/规则.js，ZOD 也用同一份

/** 按日期找锚点幕：真实时间顺序里开始日不晚于这天的最后一幕；早于所有幕（远古开局）时取第一幕 */
function anchorByDate(index, part, key) {
  const acts = orderedActs(index, part);
  let hit = null;
  for (const a of acts) if (a.起 <= key) hit = a; else break;
  return hit || acts[0] || null;
}

function findAct(index, name) {
  for (const b of (index && index.部) || []) {
    for (const [i, a] of b.前史.entries()) if (a[0] === name) return { 名: a[0], 起: a[1], 止: a[2], Sự_việc: a[3], 部: b.名, 前史: true, Thứ_tự: i };
    for (const [i, a] of b.正篇.entries()) if (a[0] === name) return { 名: a[0], 起: a[1], 止: a[2], Sự_việc: a[3], 部: b.名, 前史: false, Thứ_tự: 1000 + i };
  }
  return null;
}

// ── <story> 解析（变量缺失时的后备） ──
const CN_NUM = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function cnOrd(s) {
  s = String(s).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  if (/^\d+$/.test(s)) return Number(s);
  let n = 0, cur = 0;
  for (const ch of s) {
    if (ch in CN_NUM) cur = CN_NUM[ch];
    else if (ch === '十') { n += (cur || 1) * 10; cur = 0; }
    else if (ch === '百') { n += (cur || 1) * 100; cur = 0; }
    else return null;
  }
  return n + cur;
}
const ACT_LABEL = /^(.+?篇|[^·]+?)\s*·\s*(?:第|Màn\s*)([零一二两三四五六七八九十百\d０-９]+)(?:幕|:)?\s*(.*)$/u;
function splitLabel(label) {
  const m = String(label || '').trim().match(ACT_LABEL);
  return m ? { 篇: m[1], 号: cnOrd(m[2]), 名: m[3].trim() } : null;
}
/** 从正文里认出 <story> 写的幕：先精确同名，再按 篇＋幕号，最后按幕名（全书唯一才算） */
function storyAct(index, text) {
  const s = String(text || '').replace(/<(think|thinking)>[\s\S]*?<\/\1>/giu, '');
  const m = s.match(/<story\s*>([^<\n]{0,240})(?:<\/story>|\n|$)/iu);
  if (!m) return null;
  const tail = m[1].split(/[｜|]/u).slice(1).join('｜').trim();
  if (!tail) return null;
  const exact = findAct(index, tail);
  if (exact) return exact;
  const want = splitLabel(tail);
  const all = [];
  for (const b of index.部) for (const a of b.前史.concat(b.正篇)) all.push(a[0]);
  if (want) {
    const hit = all.find((n) => { const x = splitLabel(n); return x && x.篇 === want.篇 && x.号 === want.号; });
    if (hit) return findAct(index, hit);
    if (want.名) {
      const same = all.filter((n) => { const x = splitLabel(n); return x && x.名 === want.名; });
      if (same.length === 1) return findAct(index, same[0]);
    }
  }
  return null;
}

/**
 * 定锚点：变量 时空.当前幕 → 按外界日期 → <story>；都认不出返回 null（调用方不动世界书）
 * @param stat  最新一层的 stat_data（可缺）
 * @param storyText 最新一条 AI 回复原文（可缺）
 * @returns { 部, 锚点: 幕对象, 来自: '变量'|'日期'|'story' } | null
 */
function locateAnchor(index, stat, storyText) {
  const T = stat && stat.Thời_không;
  const G = stat && stat.Hướng_dẫn_nguyên_tác;
  const pin = G && typeof G.Khoá_màn === 'string' && G.Khoá_màn.trim() ? G.Khoá_màn.trim() : '';
  const key = T && typeof T.Ngày_thế_giới === 'string' && /\d+年\d{1,2}月\d{1,2}日$/u.test(T.Ngày_thế_giới.replace(/\s/g, '')) ? dateKey(T.Ngày_thế_giới) : null;
  if (pin === 'giữa các màn') {
    const hint = T ? { Bộ_hiện_tại: T.Bộ_hiện_tại, Màn: G && G.Màn, Tầng_thời_không: T.Tầng_thời_không, Khoá_màn: 'giữa các màn' } : null;
    const part = (T && PARTS.includes(T.Bộ_hiện_tại) ? T.Bộ_hiện_tại : null) || (key != null ? contentPart(index, key, hint) : null);
    if (!part) return null;
    // 手动锁入「幕间」时不再按外界日期强行找回旧幕锚点，保留当前部与篇章索引、关闭全部幕条目
    return { 部: part, 锚点: { 名: 'giữa các màn', 部: part, 'giữa các màn': true }, 来自: 'Biến', Khoá_màn: 'giữa các màn' };
  }
  if (pin) {
    const a = findAct(index, pin);
    if (a) return { 部: a.部, 锚点: a, 来自: 'Biến', Khoá_màn: pin };
  }
  if (T && T.Màn_hiện_tại) {
    const a = findAct(index, T.Màn_hiện_tại);
    if (a) return { 部: a.部, 锚点: a, 来自: 'Biến', ...(pin ? { Khoá_màn: pin } : {}) };
  }
  if (key != null) {
    // 部按日期现算（与 ZOD 同一规则），同时保留神界《唐门英雄传》支线与手动锁幕的粘性识别
    const hint = T ? { Bộ_hiện_tại: T.Bộ_hiện_tại, Màn: G && G.Màn, Tầng_thời_không: T.Tầng_thời_không, ...(pin ? { Khoá_màn: pin } : {}) } : null;
    const part = contentPart(index, key, hint) || (T.Bộ_hiện_tại && PARTS.includes(T.Bộ_hiện_tại) ? T.Bộ_hiện_tại : null);
    const a = anchorByDate(index, part, key);
    if (a) return { 部: part, 锚点: a, 来自: 'Ngày', ...(pin ? { Khoá_màn: pin } : {}) };
  }
  const s = storyAct(index, storyText);
  if (s) return { 部: s.部, 锚点: s, 来自: 'story' };
  return null;
}

/** 剧情窗口：锚点 + 真实时间顺序里后面 n 幕；n 取 0–4（默认 WINDOW_DEFAULT=2）；手动幕间不开启具体幕条目 */
function windowActs(index, part, anchorName, n = WINDOW_DEFAULT) {
  if (!anchorName || anchorName === 'giữa các màn') return [];
  const list = orderedActs(index, part);
  const i = list.findIndex((a) => a.名 === anchorName);
  if (i < 0) return [];
  return list.slice(i, i + 1 + Math.max(0, Math.min(WINDOW_MAX, n | 0)));
}

/** 剧情篇章索引：当前部和下一部，斗4 只开自己 */
function indexEntries(part) {
  const next = NEXT_PART[part];
  return [INDEX_ENTRY[part], next ? INDEX_ENTRY[next] : null].filter(Boolean);
}

/**
 * 算出要改哪些条目。只碰两类：名字等于某幕标题的幕条目、四条剧情篇章索引；其余原样。
 * @param entries getWorldbook 的结果（只用 uid、name、enabled）
 * @returns { 改动: [{uid,name,enabled}], 缺幕: [幕名], 开着: [幕名] }
 */
function windowPlan(index, entries, plan) {
  const acts = new Set();
  for (const b of index.部) for (const a of b.前史.concat(b.正篇)) acts.add(a[0]);
  const idx = new Set(Object.values(INDEX_ENTRY));
  const wantActs = new Set(plan.Màn), wantIdx = new Set(plan.索引);
  const present = new Set(), 改动 = [];
  for (const e of entries || []) {
    const name = e && e.name;
    let on;
    if (acts.has(name)) { on = wantActs.has(name); if (on) present.add(name); }
    else if (idx.has(name)) on = wantIdx.has(name);
    else continue;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name, enabled: on });
  }
  return { 改动, 缺幕: plan.Màn.filter((n) => !present.has(n)), 开着: plan.Màn.filter((n) => present.has(n)) };
}

// ── 人物条目（“姓名·斗N / ·神界 / ·英雄”）与人物总览条目（“斗N人物总览 / 神界人物总览 / 英雄人物总览”）：只开当前部的 ──
const PERSON_ENTRY = /^(.+?)\s*·\s*(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần [Gg]iới|Anh [Hh]ùng [Tt]ruyện)$/u;
const PERSON_INDEX = /^(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)(?:人物总览| · Tổng quan nhân vật)$/u;
const EXTRA_CANON_PEOPLE = new Set(['Chung Ly tam lão · Đấu La 2']);
let _canonRosterRef = null;
let _canonRosterByPart = null;
function _getCanonRosterByPart() {
  let roster = null;
  if (typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部) roster = CANON_ROSTER;
  else if (typeof window !== 'undefined') {
    try {
      roster = window.__DL_CANON_ROSTER__ || (window.parent && window.parent !== window && window.parent.__DL_CANON_ROSTER__) || null;
    } catch (_) { roster = null; }
  }
  if (!roster || !roster.部) return null;
  if (roster === _canonRosterRef && _canonRosterByPart) return _canonRosterByPart;
  const map = new Map();
  for (const [part, list] of Object.entries(roster.部)) {
    const s = new Set();
    for (const it of (Array.isArray(list) ? list : [])) {
      if (!it) continue;
      if (it.名) s.add(String(it.名).trim());
      if (Array.isArray(it.别)) for (const a of it.别) if (a) s.add(String(a).trim());
    }
    map.set(part, s);
  }
  _canonRosterRef = roster;
  _canonRosterByPart = map;
  return map;
}
function isOfficialPersonEntry(name, part, knownNames) {
  const s = String(name || '');
  if (PERSON_INDEX.test(s)) return true;
  const m = s.match(PERSON_ENTRY);
  if (!m) return false;
  if (EXTRA_CANON_PEOPLE.has(s)) return true;
  const hasKnown = knownNames && typeof knownNames.has === 'function' && knownNames.size > 0;
  if (hasKnown && knownNames.has(s)) return true;
  const byPart = _getCanonRosterByPart();
  const hasRoster = !!(byPart && byPart.has(part));
  if (hasRoster && byPart.get(part).has(m[1])) return true;
  // 若已有名册或官方已知条目集，未命中的“<名>·<部>”视为玩家自建人物条目，不越权强关
  return !(hasKnown || hasRoster);
}
/** 条目名属于哪一部的人物类条目；不是人物类条目返回 null */
function personPartOf(name) {
  const s = String(name || '');
  const m = s.match(PERSON_INDEX) || s.match(PERSON_ENTRY);
  return m ? m[m.length - 1] : null;
}
/** 人物条目跟哪一部走：窗口锚点由当前幕或外界日期定出来时用它的部（与 ZOD 的当前部同一规则）→ 变量 时空.当前部 → <story> 推出来的部；
 *  都没有返回 null（不动世界书） */
function personPart(stat, plan) {
  if (plan && (plan.来自 === 'Biến' || plan.来自 === 'Ngày') && PARTS.includes(plan.部)) return plan.部;
  const p = stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại;
  if (p && PARTS.includes(p)) return p;
  return plan && PARTS.includes(plan.部) ? plan.部 : null;
}
/**
 * 人物条目开关：当前部的原著人物全开，其余部的原著人物全关；玩家自建且不在官方名册中的跨部条目若已启用则尊重原样不越权强关。
 * 不受剧情窗口“自动”开关影响（设计决定：人设始终跟当前部走）。
 * @returns { 改动: [{uid,name,enabled}], 开着: 条目数 }
 */
function personPlan(entries, part, opts) {
  const 改动 = [];
  let 开着 = 0;
  if (!PARTS.includes(part)) return { 改动, 开着 };
  const knownNames = opts && opts.knownNames ? opts.knownNames : null;
  for (const e of entries || []) {
    const p = personPartOf(e && e.name);
    if (!p) continue;
    const official = isOfficialPersonEntry(e.name, p, knownNames);
    if (!official) {
      if (e.enabled && p === part) 开着 += 1;
      continue;
    }
    const on = p === part;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

/**
 * 宗门速查条目（宗门血脉成就/变量契约 §1.1）：这一层变量里有宗门（有名称）就开，否则关。同人物条目，不受“自动”开关影响。
 * 认不出最新变量（stat 为 null）时不动。
 */
const SECT_ENTRY = 'Tra nhanh tông môn';
function sectPlan(entries, stat) {
  const 改动 = [];
  if (!stat || typeof stat !== 'object') return { 改动, 开着: 0 };
  const on = !!(stat.Tông_môn && typeof stat.Tông_môn === 'object' && String(stat.Tông_môn.Tên || '').trim());
  for (const e of entries || []) {
    if (!e || e.name !== SECT_ENTRY) continue;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着: on ? 1 : 0 };
}

/**
 * 表情差分的格式条目（设计决定 §27.6）：让 AI 把对白写成 {名字}(装扮·表情)「…」、可选 <inner_voice>。
 * 开关在状态栏 设置 → 表情差分（全局变量 斗罗表情.格式）：开＝一直开；关＝一直关；
 * 自动＝这一部有人上传了表情图（或内置头像有带表情的变体）才开，没图时不让 AI 白写括号。
 */
const EXPR_ENTRY = 'Bổ sung định dạng·Biểu cảm';
function exprWanted(format, has) {
  if (format === '开') return true;
  if (format === '关') return false;
  return !!has;
}
function exprPlan(entries, on) {
  const 改动 = [];
  for (const e of entries || []) {
    if (!e || e.name !== EXPR_ENTRY) continue;
    if (Boolean(e.enabled) !== !!on) 改动.push({ uid: e.uid, name: e.name, enabled: !!on });
  }
  return { 改动, 开着: on ? 1 : 0 };
}

/**
 * 世界观条目（世界观/规划.md §8）：“世界观·通用”“世界观·<部>·总纲”“世界观·<部>·<地区或势力>”。
 * 通用条目一直开；当前部的总纲、地区、势力开，别的部的关。不受“自动”开关影响，认不出当前部时不动。
 * 所在地（变量 时空.地点）里含某条地区条目的触发词，那条临时改成蓝灯常驻；离开后改回绿灯关键词。
 * 地区条目以正文里的“方位：”行认（势力条目没有这一行）。通用、总纲本来就是蓝灯，不碰它们的灯。
 */
const WORLD_ENTRY = /^(?:世界观|Thế giới quan)\s*·\s*(?:通用|Chung|(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)\s*·\s*([^·\r\n]+?))$/u;
/** 条目名属于哪一部的世界观条目：通用条目返回“通用”，不是世界观条目返回 null */
function worldPartOf(name) {
  const m = String(name || '').match(WORLD_ENTRY);
  return m ? (m[1] || 'thông dụng') : null;
}
const worldIsRegion = (e) => /^(?:方位：|Phương vị\s*[:：])/mu.test(String((e && e.content) || ''));
const worldKeys = (e) => {
  const k = e && e.strategy && Array.isArray(e.strategy.keys) ? e.strategy.keys : [];
  return k.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim());
};
/** @returns { 改动: [{uid,name,enabled,type?}], 开着: 条目数, 常驻: [因所在地改成蓝灯的条目名] } */
function worldPlan(entries, part, place) {
  const 改动 = [], 常驻 = [];
  let 开着 = 0;
  if (!PARTS.includes(part)) return { 改动, 开着, 常驻 };
  const at = String(place == null ? '' : place).trim();
  for (const e of entries || []) {
    const p = worldPartOf(e && e.name);
    if (!p) continue;
    const on = p === 'thông dụng' || p === part;
    const m = e.name.match(WORLD_ENTRY);
    let type = null;
    if (m[2] && m[2] !== 'Tổng cương' && worldIsRegion(e) && e.strategy && (e.strategy.type === 'constant' || e.strategy.type === 'selective')) {
      const here = on && at !== '' && worldKeys(e).some((k) => at.includes(k));
      const want = here ? 'constant' : 'selective';
      if (here) 常驻.push(e.name);
      if (e.strategy.type !== want) type = want;
    }
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on || type) 改动.push(type ? { uid: e.uid, name: e.name, enabled: on, type } : { uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着, 常驻 };
}

/** 把开关计划套到世界书条目上：改 enabled，带 type 的同时改蓝绿灯。别的字段原样保留 */
function applyEntryChanges(list, changes) {
  const set = new Map((changes || []).map((x) => [x.uid, x]));
  if (!set.size) return list;
  return list.map((e) => {
    const x = set.get(e.uid);
    if (!x) return e;
    const out = { ...e, enabled: x.enabled };
    if (x.type && e.strategy) out.strategy = { ...e.strategy, type: x.type };
    return out;
  });
}
/** 撤销用：按改之前的条目算出反向计划 */
function undoEntryChanges(entries, changes) {
  const before = new Map((entries || []).map((e) => [e.uid, e]));
  const out = [];
  for (const x of changes || []) {
    const e = before.get(x.uid);
    if (!e) continue;
    const y = { uid: x.uid, name: x.name, enabled: Boolean(e.enabled) };
    if (x.type && e.strategy) y.type = e.strategy.type;
    out.push(y);
  }
  return out;
}

/** 一步到位：从变量/正文算出窗口计划 */
function planWindow(index, stat, storyText, n = WINDOW_DEFAULT) {
  const at = locateAnchor(index, stat, storyText);
  if (!at) return null;
  const acts = at.Khoá_màn === 'giữa các màn' ? [] : windowActs(index, at.部, at.锚点 && at.锚点.名, n).map((a) => a.名);
  return { ...at, Màn: acts, 索引: indexEntries(at.部) };
}

// ── 幕条目正文拆事件（开局页显示事件详情用） ──
function parseActText(text) { const __ACTLBL = { 'Bối cảnh': 'Cảnh', 'Cảnh': 'Cảnh', 'Có mặt': 'Có_mặt', 'Điểm can thiệp': 'Điểm can thiệp', [['场', '景'].join('')]: 'Cảnh', [['在', '场'].join('')]: 'Có_mặt', [['介', '入', 'Điểm'].join('')]: 'Điểm can thiệp' };
  const out = { 承接: '', Sự_kiện: {} };
  let cur = null;
  for (const raw of String(text || '').split(/\r?\n/u)) {
    const ln = raw.trim();
    let m;
    if ((m = ln.match(/^(?:事件|Sự kiện ?)(\d+)｜([^｜]+)｜(.+)$/u))) { cur = out.Sự_kiện[m[1]] = { Ngày: m[2], Tiêu_đề: m[3], Cảnh: '', Có_mặt: '', 'Điểm can thiệp': '' }; continue; }
    if ((m = ln.match(/^(?:承接|Tiếp nối|Kế tiếp|Kế thừa)[：:] ?(.*)$/u))) { out.承接 = m[1]; continue; }
    if (!cur) continue;
    if ((m = ln.match(/^(场景|在场|介入点|Bối cảnh|Cảnh|Có mặt|Điểm can thiệp)[：:] ?(.*)$/u))) cur[__ACTLBL[m[1]] || m[1]] = m[2];
  }
  return out;
}

const DL_BOOK = {"repo": "TheZackNova/ST-DLDL", "major": 4, "min": "4.1.11", "cdns": ["https://testingcf.jsdelivr.net/gh/", "https://cdn.jsdelivr.net/gh/", "https://fastly.jsdelivr.net/gh/"], "channels": ["https://testingcf.jsdelivr.net/gh/TheZackNova/ST-DLDL@main/channels.json", "https://cdn.jsdelivr.net/gh/TheZackNova/ST-DLDL@main/channels.json", "https://fastly.jsdelivr.net/gh/TheZackNova/ST-DLDL@main/channels.json", "https://raw.githubusercontent.com/TheZackNova/ST-DLDL/main/channels.json"], "wait": 4000};
/* 斗罗世界书：远程安装与更新（设计见 变量系统/远程世界书/设计.md）
 * 卡里可以不带世界书（轻量版），开局页或剧情窗口面板从 jsDelivr 下载整本，按酒馆自己“导入卡内世界书”的三步写进去：
 *   convertCharacterBook → saveWorldInfo(名, 数据, true) → updateWorldInfoList（都在 SillyTavern.getContext() 里）。
 * 已经有书时只按规则更新：没动过的原版条目换成新版，玩家或创意工坊改过的不动（planBookUpdate）。
 * 前半是纯函数（tests/世界书测试.cjs 直接载入），后半 bookFlow 是下载与写入，酒馆接口都从参数传进来。
 * build.py 在本段之前注入 DL_BOOK：{ repo, major, min, cdns, channels, wait }（和远程脚本同一个仓库、同一套版本）。
 * 开局（宿主.js）和剧情窗口（剧情窗口.js）各带一份；两边同时写由主窗口上的 __DL_BOOK_BUSY__ 挡住。
 */
const BOOK_NAME = 'Vũ trụ Đấu La';
const BOOK_STAMP = 'Phiên bản worldbook Đấu La';
const BOOK_BUSY = '__DL_BOOK_BUSY__';
const BOOK_LEASE_TTL = 60000;
const isBookLeaseBusy = (v, ttl = BOOK_LEASE_TTL) => v === true || !!(v && typeof v === 'object' && Number.isFinite(v.at) && (Date.now() - v.at) < ttl);

/** 53 位内容哈希（cyrb53，逐个 UTF-16 码元），14 位十六进制。
 * 不用 SHA-256：酒馆用局域网 http 打开时没有 crypto.subtle。Python 侧 远程/远程.py 的 h53 是同一份算法（测试里对过）。 */
function h53(str) {
  const s = String(str);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

const bookEntries = (data) => (data && data.entries && typeof data.entries === 'object' ? data.entries : {});
const byUid = (entries) => Object.values(entries).filter((e) => e && typeof e === 'object').sort((a, b) => Number(a.uid) - Number(b.uid));

/** 书里的版本戳（酒馆格式的整本数据）：{ 书版本, 标签, 条数 }；没有或坏了就是 null */
function stampOf(data) {
  const e = byUid(bookEntries(data)).find((x) => x.comment === BOOK_STAMP);
  if (!e) return null;
  try {
    const v = JSON.parse(String(e.content || ''));
    return v && typeof v['Phiên bản sách'] === 'string' && v['Phiên bản sách'] ? v : null;
  } catch (_) {
    return null;
  }
}

const mb = (bytes) => (Number(bytes) > 0 ? Math.max(0.1, Math.round(Number(bytes) / 1048576 * 10) / 10) : null);

/** 判断整本世界书数据里是否已含斗罗条目（有版本戳或关键斗罗条目名） */
function hasDouluoEntries(data) {
  if (stampOf(data)) return true;
  const list = byUid(bookEntries(data));
  if (!list.length) return false;
  const markers = new Set(['Hiển thị biến', '[initvar] Khởi tạo biến', '[mvu_update] Quy tắc cập nhật biến', 'Hệ thống sức mạnh Đấu La', 'Định dạng chính văn']);
  return list.some((e) => {
    const c = String(e.comment || '');
    return markers.has(c) || /^(?:斗[1-4]|神界|英雄|Đấu La [1-4]|Thần [Gg]iới|Anh [Hh]ùng [Tt]ruyện)\s*·/u.test(c);
  });
}

/** 提取条目的触发/位置元数据（供 planBookUpdate 识别玩家手工改过的配置） */
function entryMeta(e) {
  const src = e && typeof e === 'object' ? e : {};
  const rawKeys = Array.isArray(src.key) ? src.key : (Array.isArray(src.keys) ? src.keys : []);
  const rawSec = Array.isArray(src.keysecondary) ? src.keysecondary : (Array.isArray(src.secondary_keys) ? src.secondary_keys : []);
  const keys = rawKeys.map((x) => String(x == null ? '' : x));
  const keysecondary = rawSec.map((x) => String(x == null ? '' : x));
  return {
    keys,
    keysecondary,
    constant: Boolean(src.constant),
    selective: src.selective === undefined ? true : Boolean(src.selective),
    position: src.position == null ? 0 : src.position,
    depth: src.depth == null ? 4 : Number(src.depth),
    order: src.order == null ? 100 : Number(src.order),
    useProbability: src.useProbability === undefined ? true : Boolean(src.useProbability),
    probability: src.probability == null ? 100 : Number(src.probability),
  };
}

/** 书的状态：没装 / 最新 / 有新版 / 查不到。
 * has：主世界书已绑定且文件在；exists：酒馆里是否已存在同名书（即便当前角色未绑定）；hasDouluo：该同名书是否含斗罗条目；manifest：仓库清单。 */
function bookState({ has, exists, hasDouluo, data, manifest, error }) {
  const stamp = (has || exists) ? stampOf(data) : null;
  const size = manifest ? mb(manifest.传输字节 || manifest.字节) : null;
  if (!has) {
    if (exists) {
      return manifest
        ? {
            Trạng_thái: 'chưa cài', 可开局: false, 存在同名书: true, 含斗罗条目: !!hasDouluo, 戳: stamp, 动作: 'Gắn và đồng bộ',
            文字: hasDouluo
              ? `SillyTavern đã có worldbook “${BOOK_NAME}” nhưng chưa gắn với nhân vật này: bấm để gắn lại và đồng bộ phần thay đổi (giữ các entry bạn đã sửa).`
              : `SillyTavern đã có worldbook trùng tên “${BOOK_NAME}” nhưng chưa gắn với nhân vật này: bấm để đọc và gộp thêm entry Đấu La (không đè các entry khác của bạn).`,
          }
        : {
            Trạng_thái: 'chưa cài', 可开局: false, 存在同名书: true, 含斗罗条目: !!hasDouluo, 戳: stamp, 动作: 'thử lại',
            文字: `SillyTavern đã có worldbook trùng tên “${BOOK_NAME}” (chưa gắn với nhân vật này), nhưng không kết nối được nơi tải${error ? `（${error}）` : ''}. Kiểm tra mạng rồi thử lại, hoặc tự gắn worldbook đó trong SillyTavern.`,
          };
    }
    return manifest
      ? { Trạng_thái: 'chưa cài', 可开局: false, 文字: `Worldbook chưa cài${size ? `(Tải xuống khoảng ${size} MB）` : ''}: Cài xong mới có thể khởi đầu.`, 动作: 'Tải xuống và cài đặt' }
      : { Trạng_thái: 'chưa cài', 可开局: false, 文字: `Worldbook chưa cài, cũng không kết nối được địa chỉ tải về${error ? `（${error}）` : ''}. Kiểm tra mạng rồi thử lại, hoặc dùng bản thẻ đầy đủ (worldbook nhúng sẵn).`, 动作: 'thử lại' };
  }
  const label = stamp ? stamp.Nhãn || stamp['Phiên bản sách'] : 'Phiên bản không xác định';
  if (!manifest) return { Trạng_thái: 'Không tra được', 可开局: true, 文字: `Worldbook ${label}: Không tra được có bản mới hay không ${error ? `（${error}）` : ''}, không ảnh hưởng khởi đầu.`, 动作: null, 戳: stamp };
  if (stamp && (stamp['Phiên bản sách'] === manifest['Phiên bản sách'] || ((a, b) => {
    const p = (s) => { const x = String(s || '').split('.').map(Number); return x.length === 3 && x.every((n) => Number.isInteger(n) && n >= 0) ? x : null; };
    const A = p(a), B = p(b);
    if (!A || !B) return false;
    for (let i = 0; i < 3; i += 1) if (A[i] !== B[i]) return A[i] > B[i];
    return false;
  })(stamp.Nhãn, manifest.Nhãn))) return { Trạng_thái: 'Mới nhất', 可开局: true, 文字: `Worldbook ${label}, đã là mới nhất.`, 动作: null, 戳: stamp };
  return {
    Trạng_thái: 'Có phiên bản mới', 可开局: true, 戳: stamp, 动作: 'Cập nhật',
    文字: stamp ? `Worldbook có bản mới ${manifest.Nhãn}(Hiện tại là ${label}): Cập nhật sẽ giữ lại các mục bạn đã sửa.` : `Worldbook có bản mới ${manifest.Nhãn} (quyển hiện tại không có dấu phiên bản, được nhập từ thẻ cũ): cập nhật sẽ giữ các mục không nhận ra.`,
  };
}

/** 已有的书按新版更新（都是酒馆格式的 entries：uid → 条目）。
 * known：{ 条目名: [原版正文 h53 或 { h53, meta? }, …] }，历次正式版本里出现过的正文；
 * force：要强行用新版覆盖的条目名；knownMeta（可选）：{ 条目名: 基准元数据对象或数组 }，用于识别玩家是否手工改过 keys/constant/selective/position/depth/order。
 * 规则（设计 §3.4）：按条目名配对，同名多条按 uid 先后配；
 *   没动过（正文在 known 里）或在 force 里 → 换成新版整条，保留 uid、开关（disable）和显示顺序；若玩家仅手工改过触发/位置元数据（与基准原版元数据不同）且非 force，则保留玩家改过的触发/位置字段；
 *   正文改过 → 整条不动，记进“保留”；
 *   新版多出来的 → 新增，uid 接在最后；新版没有了、而且没动过（含未改元数据）的原版 → 删；玩家和工坊自己加的 → 不动；版本戳总是换新。 */
function planBookUpdate(cur, next, known, force, knownMeta) {
  const K = known && typeof known === 'object' ? known : {};
  const KM = knownMeta && typeof knownMeta === 'object' ? knownMeta : {};
  const F = new Set(force || []);
  const normKeyArr = (v) => (Array.isArray(v) ? v.map((x) => String(x == null ? '' : x)) : []);
  const hashesOf = (name) => {
    const arr = K[name];
    if (!Array.isArray(arr)) return [];
    return arr.map((x) => (typeof x === 'string' ? x : (x && typeof x.h53 === 'string' ? x.h53 : ''))).filter(Boolean);
  };
  const metasOf = (name) => {
    const out = [];
    const pushMeta = (m) => { if (m && typeof m === 'object' && !Array.isArray(m)) out.push(m); };
    const km = KM[name];
    if (Array.isArray(km)) km.forEach(pushMeta);
    else pushMeta(km);
    const arr = K[name];
    if (Array.isArray(arr)) {
      for (const x of arr) {
        if (x && typeof x === 'object') pushMeta(x.meta || (x.keys || x.key || x.constant !== undefined || x.selective !== undefined || x.position !== undefined || x.depth !== undefined || x.order !== undefined ? x : null));
      }
    }
    return out;
  };
  const isOrigContent = (e) => hashesOf(e.comment).includes(h53(e.content == null ? '' : e.content));
  const fieldVal = (obj, f) => {
    if (!obj || typeof obj !== 'object') return undefined;
    if (f === 'keys') {
      if (Array.isArray(obj.key)) return normKeyArr(obj.key);
      if (Array.isArray(obj.keys)) return normKeyArr(obj.keys);
      return undefined;
    }
    if (f === 'keysecondary') {
      if (Array.isArray(obj.keysecondary)) return normKeyArr(obj.keysecondary);
      if (Array.isArray(obj.secondary_keys)) return normKeyArr(obj.secondary_keys);
      return undefined;
    }
    if (f === 'constant' || f === 'selective' || f === 'useProbability') return obj[f] === undefined ? undefined : Boolean(obj[f]);
    if (f === 'depth' || f === 'order' || f === 'probability') return obj[f] === undefined || obj[f] === null ? undefined : Number(obj[f]);
    if (f === 'position') return obj.position === undefined || obj.position === null ? undefined : obj.position;
    return undefined;
  };
  const eqField = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const META_FIELDS = ['keys', 'keysecondary', 'constant', 'selective', 'position', 'depth', 'order', 'probability', 'useProbability'];
  const customMetaFields = (c, n) => {
    const bases = metasOf(c.comment);
    if (!bases.length) {
      // 线上旧清单尚无 已知原版元数据 时，更新已存在条目默认保留玩家现存触发/位置元数据（仅更新正文）
      if (!n) return [];
      return META_FIELDS.filter((f) => fieldVal(c, f) !== undefined);
    }
    const custom = [];
    for (const f of META_FIELDS) {
      const cv = fieldVal(c, f);
      if (cv === undefined) continue;
      const baseVals = bases.map((b) => fieldVal(b, f)).filter((v) => v !== undefined);
      if (!baseVals.length) continue;
      const matchesBase = baseVals.some((bv) => eqField(cv, bv));
      const nv = n ? fieldVal(n, f) : undefined;
      const matchesNext = nv !== undefined && eqField(cv, nv);
      if (!matchesBase && !matchesNext) custom.push(f);
    }
    return custom;
  };
  const isOrig = (e) => isOrigContent(e) && customMetaFields(e, null).length === 0;
  const applyCustomMeta = (target, c, fields) => {
    for (const f of fields) {
      if (f === 'keys') {
        const kv = fieldVal(c, 'keys');
        if (Array.isArray(target.key) || Array.isArray(c.key)) target.key = kv.slice();
        if (Array.isArray(target.keys) || (!Array.isArray(target.key) && Array.isArray(c.keys))) target.keys = kv.slice();
      } else if (f === 'keysecondary') {
        const kv = fieldVal(c, 'keysecondary');
        if (Array.isArray(target.keysecondary) || Array.isArray(c.keysecondary)) target.keysecondary = kv.slice();
        if (Array.isArray(target.secondary_keys) || (!Array.isArray(target.keysecondary) && Array.isArray(c.secondary_keys))) target.secondary_keys = kv.slice();
      } else if (f in c) {
        target[f] = c[f];
        if (target.extensions && typeof target.extensions === 'object' && !Array.isArray(target.extensions) && (f === 'position' || f === 'depth' || f === 'probability' || f === 'useProbability') && f in target.extensions) {
          target.extensions[f] = c[f];
        }
      }
    }
  };
  const curList = byUid(cur || {});
  const pool = new Map();
  for (const e of curList) {
    const k = String(e.comment == null ? '' : e.comment);
    if (!pool.has(k)) pool.set(k, []);
    pool.get(k).push(e);
  }
  const out = {};
  const used = new Set();
  const Báo_cáo = { 更新: 0, 'Thêm mới': 0, Xoá: 0, 不变: 0, 保留: [] };
  let nextUid = curList.reduce((m, e) => Math.max(m, Number(e.uid) + 1), 0);
  const same = (a, b) => {
    const strip = ({ uid, disable, displayIndex, ...rest }) => rest; // eslint-disable-line no-unused-vars
    return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
  };
  for (const n of byUid(next || {})) {
    const k = String(n.comment == null ? '' : n.comment);
    const c = (pool.get(k) || []).find((x) => !used.has(x));
    if (c) used.add(c);
    if (!c) {
      const uid = nextUid;
      nextUid += 1;
      out[uid] = { ...n, uid, displayIndex: uid };
      Báo_cáo['Thêm mới'] += 1;
    } else if (k === BOOK_STAMP || isOrigContent(c) || F.has(k)) {
      const e = { ...n, uid: c.uid, displayIndex: c.displayIndex == null ? n.displayIndex : c.displayIndex };
      if (c.extensions && typeof c.extensions === 'object' && !Array.isArray(c.extensions)) {
        e.extensions = { ...c.extensions, ...(e.extensions && typeof e.extensions === 'object' && !Array.isArray(e.extensions) ? e.extensions : {}) };
      }
      if (k !== BOOK_STAMP) {
        e.disable = c.disable;
        if (!F.has(k)) {
          const customF = customMetaFields(c, n);
          if (customF.length) applyCustomMeta(e, c, customF);
        }
      }
      out[c.uid] = e;
      if (same(c, e)) Báo_cáo.不变 += 1;
      else Báo_cáo.更新 += 1;
    } else {
      out[c.uid] = c;
      Báo_cáo.保留.push(k);
    }
  }
  const nextNames = new Set(byUid(next || {}).map((n) => String(n.comment == null ? '' : n.comment)));
  for (const c of curList) {
    if (used.has(c)) continue;
    if (!nextNames.has(String(c.comment)) && isOrig(c)) Báo_cáo.Xoá += 1;
    else out[c.uid] = c;
  }
  return { entries: out, Báo_cáo };
}

/** 清单：{ 名, 书版本, 标签, 条数, 字节, 传输字节?, 分片: [{ 文件, 条数, 字节, h53 }], 已知原版 } */
function checkManifest(m) {
  const bad = (why) => { throw new Error('Danh sách worldbook không đúng: ' + why); };
  if (!m || typeof m !== 'object') bad('Không phải đối tượng');
  if (typeof m['Phiên bản sách'] !== 'string' || !/^[0-9a-f]{12}$/.test(m['Phiên bản sách'])) bad('Phiên bản sách');
  if (!Array.isArray(m.分片) || !m.分片.length) bad('分片');
  let n = 0;
  for (const p of m.分片) {
    if (!p || typeof p.文件 !== 'string' || !/^part-\d{2}\.json(?:\.gz)?$/.test(p.文件)) bad('Tên tệp phân mảnh');
    if (typeof p.h53 !== 'string' || !/^[0-9a-f]{14}$/.test(p.h53)) bad('Mã hash phân mảnh');
    if (!Number.isInteger(p.条数) || p.条数 <= 0) bad('Số mục phân mảnh');
    n += p.条数;
  }
  if (n !== m.条数) bad('Tổng số mục');
  if (!m['Bản gốc đã biết'] || typeof m['Bản gốc đã biết'] !== 'object') bad('Bản gốc đã biết');
  return m;
}

/** 一个分片：哈希、条数、每条的字段都要对（镜像返回错误页、下到一半断了、拿错文件都会在这里被挡下） */
function checkPart(text, meta) {
  if (h53(text) !== meta.h53) throw new Error(`${meta.文件} Nội dung không hoàn chỉnh hoặc không phải phiên bản này`);
  let list;
  try { list = JSON.parse(text); } catch (_) { throw new Error(`${meta.文件} Không phải JSON`); }
  if (!Array.isArray(list) || list.length !== meta.条数) throw new Error(`${meta.文件} Số mục không đúng`);
  for (const e of list) {
    if (!e || !Number.isInteger(e.id) || typeof e.comment !== 'string' || typeof e.content !== 'string' || !Array.isArray(e.keys)) {
      throw new Error(`${meta.文件} Bên trong có định dạng mục không đúng`);
    }
  }
  return list;
}

/** 下载与写入。deps：{ W 主窗口, cfg: DL_BOOK, ctx() 酒馆上下文, api(name) 酒馆助手函数, generating() 正在生成？ } */
/** Bản Việt: phần worldbook có thể là gzip (part-NN.json.gz); kiểm bằng hai byte đầu, không dựa vào đuôi tệp hay header. */
async function __dlBookText(W, r) {
  const buf = new W.Uint8Array(await r.arrayBuffer());
  if (buf.length < 2 || buf[0] !== 0x1f || buf[1] !== 0x8b) return new W.TextDecoder('utf-8').decode(buf);
  if (typeof W.DecompressionStream !== 'function') throw new Error('Trình duyệt không giải nén được gzip (thiếu DecompressionStream): hãy cập nhật trình duyệt hoặc dùng bản thẻ đầy đủ.');
  const stream = new W.Blob([buf]).stream().pipeThrough(new W.DecompressionStream('gzip'));
  return await new W.Response(stream).text();
}

function bookFlow(deps) {
  const { W, cfg } = deps;
  const HEAD_WAIT = (cfg && cfg.headWait) || 15000;
  const BODY_WAIT = (cfg && cfg.bodyWait) || Math.max(HEAD_WAIT, 45000);
  const owner = (deps && deps.owner) || 'book';
  let memoManifest = null; // { ver, promise }
  let memoEntries = null; // { 书版本, list }
  let lastKnownNames = null;

  async function version(overrideVer) {
    if (overrideVer && /^\d+\.\d+\.\d+$/.test(overrideVer)) return overrideVer;
    try {
      const R = W.__DL_REMOTE_V1__;
      if (R && typeof R.version === 'function') return await R.version(cfg);
    } catch (_) { /* 解析器出错就用保底版本 */ }
    return cfg.min;
  }
  /** 按镜像顺序取一个文件，check 不过（错误页、断了、旧缓存）就换下一个镜像；响应头与正文读取均受超时保护 */
  async function getChecked(path, ver, check) {
    const errors = [];
    for (const cdn of cfg.cdns) {
      const url = cdn + cfg.repo + '@' + ver + '/dist/book/' + path;
      const ac = new W.AbortController();
      let t = W.setTimeout(() => ac.abort(), HEAD_WAIT);
      try {
        const r = await W.fetch(url, { signal: ac.signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        W.clearTimeout(t);
        t = W.setTimeout(() => ac.abort(), BODY_WAIT);
        const text = await Promise.race([
          __dlBookText(W, r),
          new Promise((_, rej) => {
            if (ac.signal && typeof ac.signal.addEventListener === 'function') {
              if (ac.signal.aborted) rej(Object.assign(new Error('tải nội dung quá giờ'), { name: 'AbortError' }));
              else ac.signal.addEventListener('abort', () => rej(Object.assign(new Error('tải nội dung quá giờ'), { name: 'AbortError' })), { once: true });
            }
          }),
        ]);
        return check(text);
      } catch (e) {
        errors.push(cdn.replace(/^https:\/\/|\/gh\/$/g, '') + ' ' + (e && e.name === 'AbortError' ? 'quá giờ' : (e && e.message) || e));
      } finally {
        W.clearTimeout(t);
      }
    }
    throw new Error(errors.join('；'));
  }
  async function manifest(overrideVer) {
    const ver = await version(overrideVer);
    if (memoManifest && memoManifest.ver === ver) return memoManifest.promise;
    const promise = getChecked('manifest.json', ver, (t) => checkManifest(JSON.parse(t))).then((m) => {
      if (m && m['Bản gốc đã biết'] && typeof m['Bản gốc đã biết'] === 'object') lastKnownNames = new Set(Object.keys(m['Bản gốc đã biết']));
      return m;
    });
    memoManifest = { ver, promise };
    promise.catch(() => { if (memoManifest && memoManifest.promise === promise) memoManifest = null; });
    return promise;
  }
  async function download(m, progress, overrideVer) {
    if (memoEntries && memoEntries['Phiên bản sách'] === m['Phiên bản sách']) return memoEntries.list;
    const ver = await version(overrideVer);
    const list = [];
    for (let i = 0; i < m.分片.length; i += 1) {
      const p = m.分片[i];
      progress({ 步: 'tải về', i, n: m.分片.length });
      let part = null, lastErr = null;
      for (let k = 0; k < 2 && !part; k += 1) { // 三个镜像都不行就整轮再试一次
        try { part = await getChecked(p.文件, ver, (t) => checkPart(t, p)); } catch (e) { lastErr = e; }
      }
      if (!part) throw lastErr || new Error('Tải xuống Thất bại');
      for (const e of part) list.push(e);
    }
    if (list.length !== m.条数) throw new Error('Số mục worldbook không đúng');
    memoEntries = { 'Phiên bản sách': m['Phiên bản sách'], list };
    return list;
  }
  const th = (name) => { const f = deps.api(name); if (!f) throw new Error(`Không tìm thấy trong Tavern Helper: ${name}: hãy cập nhật Tavern Helper.`); return f; };
  const st = () => {
    const c = deps.ctx();
    for (const f of ['convertCharacterBook', 'saveWorldInfo', 'loadWorldInfo', 'updateWorldInfoList']) {
      if (!c || typeof c[f] !== 'function') throw new Error(`Bản SillyTavern này không hỗ trợ script cài worldbook (thiếu ${f}): hãy dùng bản thẻ đầy đủ, hoặc cập nhật SillyTavern.`);
    }
    return c;
  };
  function where() {
    const names = th('getWorldbookNames')() || [];
    const cb = th('getCharWorldbookNames')('current') || {};
    const primary = cb.primary || null;
    const target = primary || BOOK_NAME;
    const bound = !!(primary && names.includes(primary));
    const exists = names.includes(target);
    return {
      names,
      primary,
      additional: Array.isArray(cb.additional) ? cb.additional : [],
      target,
      bound,
      exists,
      has: bound,
    };
  }
  async function status() {
    const w = where();
    let data = null;
    if (w.bound || w.exists) {
      try { data = await st().loadWorldInfo(w.target); } catch (_) { data = null; }
    }
    const hasDouluo = hasDouluoEntries(data);
    let m = null, error = '';
    try { m = await manifest(); } catch (e) { error = (e && e.message) || String(e); }
    return {
      ...bookState({ has: w.bound, exists: w.exists, hasDouluo, data, manifest: m, error }),
      书名: w.target,
      'Đã ràng buộc': w.bound,
      存在同名书: w.exists,
      含斗罗条目: hasDouluo,
      清单: m,
    };
  }
  async function write(fn) {
    if (deps.generating && deps.generating()) throw new Error('AI đang sinh, đợi dừng hẳn rồi hãy cài worldbook.');
    if (isBookLeaseBusy(W[BOOK_BUSY])) throw new Error('Worldbook đang được ghi, chờ một lát rồi thử lại.');
    W[BOOK_BUSY] = { owner, at: Date.now() };
    try { return await fn(); } finally {
      if (!W[BOOK_BUSY] || W[BOOK_BUSY] === true || W[BOOK_BUSY].owner === owner) W[BOOK_BUSY] = false;
    }
  }
  async function verifyPersisted(c, name, wantVer) {
    if (typeof W.fetch !== 'function' || !c || typeof c.getRequestHeaders !== 'function') return;
    const ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
    const t = ac ? W.setTimeout(() => ac.abort(), 10000) : 0;
    try {
      const r = await W.fetch('/api/worldinfo/get', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify({ name }),
        cache: 'no-cache',
        ...(ac ? { signal: ac.signal } : {}),
      });
      if (!r || !r.ok) throw new Error(`Đọc lại file đã lưu thất bại (HTTP ${r ? r.status : 'unknown'}）`);
      const disk = await r.json();
      const got = stampOf(disk);
      if (wantVer && (!got || got['Phiên bản sách'] !== wantVer)) {
        throw new Error(`Worldbook «${name}” ghi xong nhưng không thấy trên đĩa (SillyTavern có thể lưu lỗi), xem log của SillyTavern rồi thử lại`);
      }
    } finally {
      if (t) W.clearTimeout(t);
    }
  }
  async function prepare(progress = () => {}, overrideVer = null) {
    st();
    const m = await manifest(overrideVer);
    const list = await download(m, progress, overrideVer);
    return { m, list };
  }
  async function writePrepared(prepared, progress = () => {}, force = null) {
    const c = st();
    const { m, list } = prepared;
    progress({ 步: 'ghi vào' });
    return write(async () => {
      const w = where();
      const next = c.convertCharacterBook({ name: w.target, entries: JSON.parse(JSON.stringify(list)) });
      delete next.originalData; // 酒馆只在编辑器同步关键词时可选地用它，留着世界书文件就多存一份原文
      let Báo_cáo;
      if (!w.exists) {
        await c.saveWorldInfo(w.target, next, true);
        Báo_cáo = { 安装: Object.keys(next.entries).length };
      } else {
        let loaded;
        try {
          loaded = await c.loadWorldInfo(w.target);
        } catch (e) {
          throw new Error(`SillyTavern đã có worldbook trùng tên “${w.target}” nhưng đọc thất bại, đã dừng ghi để khỏi đè entry của bạn: ${(e && e.message) || e}`);
        }
        if (!loaded || typeof loaded !== 'object' || !loaded.entries || typeof loaded.entries !== 'object') {
          throw new Error(`SillyTavern đã có worldbook trùng tên “${w.target}” nhưng không đọc được nội dung, đã dừng ghi để khỏi đè entry của bạn.`);
        }
        const cur = JSON.parse(JSON.stringify(loaded));
        const plan = planBookUpdate(bookEntries(cur), next.entries, m['Bản gốc đã biết'], force, m.已知原版元数据);
        delete cur.originalData;
        await c.saveWorldInfo(w.target, { ...cur, entries: plan.entries }, true);
        Báo_cáo = plan.Báo_cáo;
      }
      await verifyPersisted(c, w.target, m['Phiên bản sách']);
      await c.updateWorldInfoList();
      if (!w.primary) await th('rebindCharWorldbooks')('current', { primary: w.target, additional: w.additional });
      return { 书名: w.target, Nhãn: m.Nhãn, ...Báo_cáo };
    });
  }
  /** 没书时装整本；有书（含未绑定但酒馆里已存在同名书）时读取后走增量保护更新，读取失败绝不直接覆写。force：要强行用新版覆盖的条目名；overrideVer：整卡热更新时显式指定的目标版本 */
  async function apply(progress = () => {}, force = null, overrideVer = null) {
    const prepared = await prepare(progress, overrideVer);
    return writePrepared(prepared, progress, force);
  }
  return { status, apply, prepare, writePrepared, manifest, version, where, knownNames: () => lastKnownNames };
}

/** 报告写成一句话 */
function bookReportText(r) {
  if (!r) return '';
  if (r.安装) return `Worldbook ${r.Nhãn || ''} đã cài xong: ${r.安装} mục.`;
  const bits = [`cập nhật ${r.更新} mục`, r['Thêm mới'] ? `thêm ${r['Thêm mới']} mục` : '', r.Xoá ? `Xoá các mục bản gốc đã bỏ ${r.Xoá} mục` : '', r.保留.length ? `Giữ lại các mục bạn đã sửa ${r.保留.length} mục` : ''].filter(Boolean);
  return `Worldbook đã cập nhật lên ${r.Nhãn || 'bản mới'}：${bits.join('，')}。`;
}

/* 斗罗剧情窗口（酒馆助手脚本）
 * build.py 在本段之前注入：共用/规则.js、ACT_INDEX（幕索引）、开局/窗口.js。
 * 规则见 设计决定.md §16.2、ADR 0004：
 *   窗口 = 锚点幕 ＋ 真实时间顺序里后面 N 幕（N 默认 4，可调 0–4）；另开当前部和下一部的“剧情篇章”索引（斗4 只开自己）。
 *   锚点：最新一层变量的 时空.当前幕 → 按 时空.外界日期 → 最新 AI 回复的 <story> → 都认不出就不动世界书。
 *   只改角色卡主世界书里两类条目：名字与幕标题完全相同的幕条目、四条剧情篇章索引；没有差异就不写。
 * 时机：AI 开写前同步一次（最多等 8 秒，quiet/dryRun 跳过；重新生成和 swipe 跳过正在被替换的那一层）；
 *       生成结束、楼层增删改、换聊天、MVU 写完变量后防抖重算；生成中忽略消息事件。所有读写排成一条队列。
 * 叙事核心（设计决定 §22）：当前聊天选了哪个核心（聊天变量“斗罗开局”里的开局记录为准，其次变量 叙事核心.核心），
 *   就只开“叙事核心·该核心·…”那几条，别的核心的条目关掉；和人物条目一样不看“自动”开关，和幕条目放在同一次写入里。
 * 世界观条目（世界观/规划.md §8）：通用一直开，当前部的开、别的部关；所在地命中的地区条目临时改蓝灯。同人物条目，不看“自动”开关。
 * 世界书（开局/世界书.js，build.py 在本段之前注入 DL_BOOK 和它）：面板里显示状态，没装时下载安装、有新版时按规则更新；
 *   正在写世界书（主窗口 __DL_BOOK_BUSY__）时本脚本跳过这一轮同步，免得两边同时整本写回。
 * 脚本按钮“剧情窗口”打开面板；设置存脚本变量。
 */
(function () {
  'use strict';
  const NAME = 'Cửa sổ cốt truyện Đấu La';
  const GLOBAL = '__DL_WINDOW__';
  const BUTTON = 'Cửa sổ cốt truyện';
  const KEY_AUTO = 'Cửa sổ cốt truyện tự động', KEY_N = 'Mấy màn sau cửa sổ cốt truyện', KEY_HINT = 'Nhắc nhở khi di chuyển cửa sổ';
  const START_WAIT = 8000, START_GRACE = 3000, TASK_WAIT = 12000;
  const LEASE_TTL = 60000;
  const isLeaseBusy = (v, ttl = LEASE_TTL) => v === true || !!(v && typeof v === 'object' && Number.isFinite(v.at) && (Date.now() - v.at) < ttl);
  const SKIP_TAIL = new Set(['regenerate', 'swipe']);
  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
  const D = W.document;

  // ───────── 宿主接口 ─────────
  const api = (name) => {
    if (typeof window[name] === 'function') return window[name].bind(window);
    try { const f = W.TavernHelper && W.TavernHelper[name]; if (typeof f === 'function') return f.bind(W.TavernHelper); } catch (_) { /* 读不到 */ }
    return null;
  };
  const need = (name) => { const f = api(name); if (!f) throw new Error(`Không tìm thấy trong Tavern Helper: ${name}: hãy kiểm tra Tavern Helper đã bật và cập nhật lên 4.8 trở lên.`); return f; };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };
  const EVENTS = {
    GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
    MESSAGE_RECEIVED: 'message_received', MESSAGE_SWIPED: 'message_swiped', MESSAGE_EDITED: 'message_edited',
    MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', MESSAGE_SENT: 'message_sent', CHAT_CHANGED: 'chat_id_changed',
  };
  const stops = [];
  function listen(name, fn) {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const r = eventOn(name, fn);
      stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
    } catch (_) { /* 这个事件名在当前版本里没有 */ }
  }
  const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);
  function notify(text, level = 'info') {
    (level === 'warning' ? console.warn : console.info)(`[${NAME}]`, text);
    try { W.toastr && W.toastr[level] && W.toastr[level](text, '', { timeOut: level === 'warning' ? 8000 : 3500 }); } catch (_) { /* 没有 toastr */ }
  }
  const WINDOW_DEF = typeof WINDOW_DEFAULT === 'number' ? WINDOW_DEFAULT : 2;
  function settings() {
    let v = {};
    try { v = need('getVariables')({ type: 'script' }) || {}; } catch (_) { v = {}; }
    const off = (x) => x === false || x === 0 || /^(false|0|off|no|关|否|不|tắt|không)$/iu.test(String(x == null ? '' : x).trim());
    const n = Math.round(Number(v[KEY_N]));
    return {
      auto: !off(v[KEY_AUTO]),
      n: v[KEY_N] !== '' && v[KEY_N] != null && Number.isFinite(n) ? Math.min(WINDOW_MAX, Math.max(0, n)) : WINDOW_DEF,
      hint: v[KEY_HINT] != null && !off(v[KEY_HINT]),
    };
  }
  async function saveSettings(patch) { await need('insertOrAssignVariables')(patch, { type: 'script' }); }
  // 主世界书：卡上写着名字、而且这本书真的在（酒馆助手只看卡上的名字；轻量版卡在装世界书之前文件不在）
  const primaryBook = () => {
    try {
      const f = api('getCharWorldbookNames'); const r = f && f('current'); const p = (r && r.primary) || null;
      const g = api('getWorldbookNames'); const names = g ? g() : null;
      return p && (!Array.isArray(names) || names.includes(p)) ? p : null;
    } catch (_) { return null; }
  };
  const extraBooks = () => {
    try {
      const f = api('getCharWorldbookNames');
      const r = f && f('current');
      const pri = (r && r.primary) || '';
      const add = r && Array.isArray(r.additional) ? r.additional : [];
      return [...new Set(add.map((x) => String(x || '').trim()).filter((x) => x && x !== pri))];
    } catch (_) { return []; }
  };
  function statAt(id) {
    try { const v = need('getVariables')({ type: 'message', message_id: id }); const s = v && v.stat_data; return s && typeof s === 'object' && s.Thời_không ? s : null; } catch (_) { return null; }
  }
  // 最新一层变量和最新一条 AI 回复；skipTail：正在被重新生成或 swipe 的最后一层不算
  function latest(skipTail) {
    const c = chat();
    let end = c.length - 1;
    if (skipTail && end > 0 && c[end] && !c[end].is_user) end -= 1;
    let stat = null, story = '';
    for (let i = end; i >= 0; i -= 1) { stat = statAt(i); if (stat) break; }
    for (let i = end; i >= 0; i -= 1) if (c[i] && !c[i].is_user && !c[i].is_system) { story = String(c[i].mes || ''); break; }
    return { stat, story };
  }

  // ───────── 无损世界书读写（优先 ST 原生 loadWorldInfo + /api/worldinfo/edit，零损保留 extensions 与他书待存队列） ─────────
  function rawEntryToView(e) {
    if (!e || typeof e !== 'object') return null;
    const rawKeys = Array.isArray(e.key) ? e.key : (Array.isArray(e.keys) ? e.keys : []);
    const keys = rawKeys.map((x) => String(x == null ? '' : x));
    const type = e.constant ? 'constant' : (e.vectorized ? 'vectorized' : 'selective');
    return {
      uid: e.uid,
      name: String(e.comment == null ? '' : e.comment),
      enabled: !e.disable,
      content: String(e.content == null ? '' : e.content),
      strategy: { type, keys },
    };
  }
  function hasNativeBookIO() {
    const c = ctx();
    return !!(c && typeof c.loadWorldInfo === 'function' && (typeof c.saveWorldInfo === 'function' || (typeof W.fetch === 'function' && typeof c.getRequestHeaders === 'function')));
  }
  async function readBookEntries(bookName) {
    if (hasNativeBookIO()) {
      const raw = await ctx().loadWorldInfo(bookName);
      if (raw && raw.entries && typeof raw.entries === 'object') {
        return Object.values(raw.entries).map(rawEntryToView).filter(Boolean);
      }
      return [];
    }
    return await need('getWorldbook')(bookName);
  }
  async function saveRawBookLossless(bookName, changes) {
    const c = ctx();
    const raw = await c.loadWorldInfo(bookName);
    if (!raw || !raw.entries || typeof raw.entries !== 'object') throw new Error(`Worldbook «${bookName}” không đọc được`);
    const map = new Map((changes || []).map((x) => [String(x.uid), x]));
    if (!map.size) return;
    const next = JSON.parse(JSON.stringify(raw));
    const applyTo = (bag) => {
      for (const [k, ent] of Object.entries(bag || {})) {
        if (!ent || typeof ent !== 'object') continue;
        const ch = map.get(String(ent.uid != null ? ent.uid : k));
        if (!ch) continue;
        ent.disable = !ch.enabled;
        if (ch.type === 'constant') { ent.constant = true; }
        else if (ch.type === 'selective') { ent.constant = false; ent.selective = true; }
      }
    };
    applyTo(next.entries);
    if (typeof c.saveWorldInfo !== 'function' && typeof W.fetch === 'function' && typeof c.getRequestHeaders === 'function') {
      // 直写 /api/worldinfo/edit 避免调用 saveWorldInfo -> cancelDebounce(saveWorldDebounced) 取消玩家刚在其他书改的防抖保存
      const ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
      const t = ac ? W.setTimeout(() => ac.abort(), 10000) : 0;
      try {
        const res = await W.fetch('/api/worldinfo/edit', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify({ name: bookName, data: next }),
          ...(ac ? { signal: ac.signal } : {}),
        });
        if (!res || !res.ok) throw new Error(`Worldbook «${bookName}” lưu thất bại (HTTP ${res ? res.status : 'unknown'}）`);
      } finally {
        if (t) W.clearTimeout(t);
      }
      // 同步更新宿主内存缓存对象（loadWorldInfo 直接返回 worldInfoCache 中的同一对象引用）
      applyTo(raw.entries);
      try {
        if (c.eventSource && typeof c.eventSource.emit === 'function' && c.eventTypes && c.eventTypes.WORLDINFO_UPDATED) {
          await c.eventSource.emit(c.eventTypes.WORLDINFO_UPDATED, bookName, raw);
        }
      } catch (_) { /* 通知失败不影响已落盘数据 */ }
      return;
    }
    await c.saveWorldInfo(bookName, next, true);
  }
  async function writeBookChanges(bookName, changes) {
    if (!changes || !changes.length) return;
    if (hasNativeBookIO()) {
      await saveRawBookLossless(bookName, changes);
      return;
    }
    await need('updateWorldbookWith')(bookName, (list) => applyEntryChanges(list, changes), { render: 'debounced' });
  }

  // ───────── 同步 ─────────
  const status = { book: null, plan: null, wp: null, open: null, note: '', busy: false, people: null, core: null, gf: null, bookInfo: null, bookKept: null };
  let generating = false, startedAt = 0, timer = 0;
  const isGen = () => { const v = D.body && D.body.dataset && D.body.dataset.generating; return v === undefined ? null : v === 'true'; };
  const busy = () => {
    if (!generating) return false;
    if (Date.now() - startedAt < START_GRACE) return true;
    if (isGen() !== true) { generating = false; return false; }
    return true;
  };
  const books = bookFlow({ W, cfg: DL_BOOK, ctx, api, generating: busy, owner: 'window' });
  const OPENING_KEY = 'Mở đầu Đấu La'; // 开局脚本写的开局记录（聊天变量）
  function openingRecord() {
    try { const v = need('getVariables')({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
  }
  let chain = Promise.resolve();
  let destroyed = false;
  const run = (task, timeoutMs = TASK_WAIT) => {
    const exec = async () => {
      if (destroyed) return undefined;
      if (!(timeoutMs > 0)) return await task();
      let tid = 0;
      try {
        return await Promise.race([
          Promise.resolve().then(() => task()),
          new Promise((_, rej) => { tid = W.setTimeout(() => rej(new Error(`Đồng bộ quá giờ (>${Math.round(timeoutMs / 1000)}s), bỏ qua lượt này và nhả hàng chờ`)), timeoutMs); }),
        ]);
      } finally {
        if (tid) W.clearTimeout(tid);
      }
    };
    const next = chain.then(exec).catch((e) => {
      console.warn(`[${NAME}]`, e);
      status.note = `Đã xảy ra lỗi: ${(e && e.message) || e}`;
      return undefined;
    });
    chain = next;
    return next;
  };
  // 表情差分：格式开关在全局变量 斗罗表情；有没有表情图问头像脚本（没启用时当没有）
  function exprFormat() {
    try { const v = need('getVariables')({ type: 'global' }); const x = v && v['Biểu cảm Đấu La']; return x && typeof x === 'object' ? x['Định dạng chính văn'] : undefined; } catch (_) { return undefined; }
  }
  function exprHas(part) {
    try { const lib = W.DLAvatars; return !!(lib && typeof lib.exprHas === 'function' && lib.exprHas(part || '')); } catch (_) { return false; }
  }
  const isActName = (() => { const s = new Set(); for (const b of ACT_INDEX.部) for (const a of b.前史.concat(b.正篇)) s.add(a[0]); return (n) => s.has(n); })();
  async function inspect(skipTail) {
    status.book = primaryBook();
    const { stat, story } = latest(skipTail);
    status.plan = planWindow(ACT_INDEX, stat, story, settings().n);
    const part = personPart(stat, status.plan);
    if (!status.book) { status.wp = null; status.open = []; status.people = null; status.world = null; status.core = null; status.gf = null; status.sect = null; status.expr = null; return null; }
    const entries = await readBookEntries(status.book);
    status.wp = status.plan ? windowPlan(ACT_INDEX, entries, status.plan) : null;
    status.people = part ? { 部: part, ...personPlan(entries, part, { knownNames: books.knownNames ? books.knownNames() : null }) } : null;
    const place = stat && stat.Thời_không && typeof stat.Thời_không.Địa_điểm === 'string' ? stat.Thời_không.Địa_điểm : '';
    status.world = part ? { 部: part, Địa_điểm: place, ...worldPlan(entries, part, place) } : null;
    const rec = openingRecord();
    const core = chatCore(rec, stat);
    status.core = { Hạt_nhân: core, ...corePlan(entries, core) };
    const gf = chatGf(rec, stat);
    status.gf = { Bàn_Tay_Vàng: gf, ...gfPlan(entries, gf) };
    status.sect = sectPlan(entries, stat);
    status.expr = exprPlan(entries, exprWanted(exprFormat(), exprHas(part)));
    status.open = entries.filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    return entries;
  }
  // 附加世界书只管理创意工坊已登记条目（含扩展核心/金手指），绝不误改玩家在附加世界书里自建的同名或 ·斗1 等条目
  function workshopManagedNamesByBook() {
    const map = new Map();
    const add = (bookName, entryName) => {
      const b = String(bookName || '').trim(), n = String(entryName || '').trim();
      if (!b || !n) return;
      if (!map.has(b)) map.set(b, new Set());
      map.get(b).add(n);
    };
    try {
      const gv = api('getVariables') ? api('getVariables')({ type: 'global' }) : null;
      const ws = gv && gv.dl_workshop;
      const recs = ws && Array.isArray(ws.records) ? ws.records : [];
      for (const r of recs) {
        if (!r || typeof r !== 'object') continue;
        const items = Array.isArray(r.items) ? r.items : [];
        for (const it of items) {
          if (!it || typeof it !== 'object') continue;
          if (it.kind === 'entry' || it.kind === 'worldbook' || it.book) {
            add(it.book || it.worldbook || r.book, it.name || it.comment);
          }
        }
      }
    } catch (_) { /* 读取失败时退回仅按扩展注册名过滤 */ }
    return map;
  }
  function extRegisteredEntryNames() {
    const names = new Set();
    try {
      const ext = W.__DL_EXT__;
      if (ext && ext.cores && typeof ext.cores.keys === 'function') {
        for (const id of ext.cores.keys()) for (const n of coreRequiredEntries(id)) names.add(n);
      }
      if (ext && ext.gfs && typeof ext.gfs.keys === 'function') {
        for (const id of ext.gfs.keys()) for (const n of gfRequiredEntries(id)) names.add(n);
      }
    } catch (_) { /* ignore */ }
    return names;
  }
  let lastAnchor = null;
  async function sync({ skipTail = false, force = false } = {}) {
    const s = settings();
    if (isLeaseBusy(W[BOOK_BUSY])) return { reason: 'bookBusy' };
    const entries = await inspect(skipTail);
    if (!entries) return { reason: 'book' };
    // 人物、世界观、叙事核心与金手指条目始终跟当前聊天走，不看“自动跟随幕窗”开关
    const people = (status.people ? status.people.改动 : [])
      .concat(status.world ? status.world.改动 : [])
      .concat(status.core ? status.core.改动 : [])
      .concat(status.gf ? status.gf.改动 : [])
      .concat(status.sect ? status.sect.改动 : [])
      .concat(status.expr ? status.expr.改动 : []);
    const windowOn = (s.auto || force) && status.plan;
    const changes = people.concat(windowOn ? status.wp.改动 : []);
    let extraChanged = 0;
    const rec2 = openingRecord();
    const wantCore = status.core ? status.core.Hạt_nhân : chatCore(rec2, null);
    const wantGf = status.gf ? status.gf.Bàn_Tay_Vàng : chatGf(rec2, null);
    const wsByBook = workshopManagedNamesByBook();
    const extNames = extRegisteredEntryNames();
    for (const eb of extraBooks()) {
      const managed = wsByBook.get(eb);
      if ((!managed || !managed.size) && !extNames.size) continue;
      let eList = null;
      try { eList = await readBookEntries(eb); } catch (_) { eList = null; }
      if (!Array.isArray(eList) || !eList.length) continue;
      const scoped = eList.filter((e) => e && e.name && ((managed && managed.has(e.name)) || extNames.has(e.name)));
      if (!scoped.length) continue;
      const eDiff = [...corePlan(scoped, wantCore).改动, ...gfPlan(scoped, wantGf).改动];
      if (!eDiff.length) continue;
      await writeBookChanges(eb, eDiff);
      extraChanged += eDiff.length;
    }
    if (!changes.length && !extraChanged) return !s.auto && !force ? { reason: 'off' } : !status.plan ? { reason: 'unknown' } : { changed: 0 };
    if (changes.length) {
      await writeBookChanges(status.book, changes);
      status.open = applyEntryChanges(entries, changes).filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    }
    if (status.people) status.people = { ...status.people, 改动: [] };
    if (status.world) status.world = { ...status.world, 改动: [] };
    if (status.core) status.core = { ...status.core, 改动: [] };
    if (status.gf) status.gf = { ...status.gf, 改动: [] };
    if (status.sect) status.sect = { ...status.sect, 改动: [] };
    if (status.expr) status.expr = { ...status.expr, 改动: [] };
    const totalChanged = changes.length + extraChanged;
    if (!windowOn) return { changed: totalChanged, peopleOnly: true };
    status.wp = { ...status.wp, 改动: [] };
    const anchor = (status.plan.锚点 && status.plan.锚点.名) || 'giữa các màn';
    if (s.hint && anchor !== lastAnchor) notify(status.plan.Khoá_màn === 'giữa các màn' ? 'Cửa sổ cốt truyện: đã khoá ở quãng tự do giữa các màn (đã cất entry màn)' : `Cửa sổ cốt truyện: Bắt đầu từ “${anchor}” ${status.plan.Màn.length} màn`);
    lastAnchor = anchor;
    return { changed: totalChanged };
  }
  const noteOf = (r) => {
    if (!r) return status.note;
    if (r.reason === 'off') return 'Đã tắt tự động theo cửa sổ màn: entry màn giữ nguyên (nhân vật, thế giới quan và entry hạt nhân vẫn theo bộ hiện tại).';
    if (r.peopleOnly) return `Đã tắt tự động theo cửa sổ màn: entry màn giữ nguyên; entry nhân vật, thế giới quan và hạt nhân tự sự đã đổi ${r.changed} công tắc.`;
    if (r.reason === 'book') return 'Worldbook chưa cài (hoặc chưa gắn vào thẻ), không bật tắt mục được: bấm "Tải về và cài đặt" ở trên.';
    if (r.reason === 'bookBusy') return 'Worldbook đang được ghi, lượt này tạm không đụng tới.';
    if (r.reason === 'unknown') return 'Không nhận diện được màn hiện tại: Trong biến không có màn hiện tại và ngày thế giới, phản hồi mới nhất cũng không viết thẻ màn <story>. Sách thế giới không đổi.';
    return r.changed ? `改了 ${r.changed} công tắc mục.` : 'Cửa sổ không đổi, sách thế giới không chuyển.';
  };

  // ───────── 面板 ─────────
  // 手机上酒馆给 <html> 加了 transform 且高度为 0，fixed 元素会以它为参照、贴到屏幕顶端外。
  // 所以先铺一层写明 100dvh 高的透明层，面板在层里按 absolute 定位。
  const CSS = `
#dlw-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:9990;pointer-events:none}
#dlw-layer[hidden]{display:none}
#dlw-panel{pointer-events:auto;--bg:#10141c;--bg2:#171c27;--ink:#E6E3DA;--ink2:#A9AEBB;--ink3:#788093;--line:#2C3342;--line2:#465066;--acc:#7FB6E8;--acc-ink:#0b0e14;--warn:#E3A541;
  position:absolute;z-index:1;right:max(12px,env(safe-area-inset-right));bottom:max(84px,calc(env(safe-area-inset-bottom) + 84px));width:min(380px,calc(100vw - 24px));max-height:min(620px,calc(100dvh - 120px));
  display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line2);box-shadow:0 18px 50px rgba(0,0,0,.45);font:14px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
#dlw-panel[hidden]{display:none}
html[data-dl-theme="shouzha"] #dlw-panel{--bg:#F2EDE1;--bg2:#EBE4D3;--ink:#1E1C19;--ink2:#4C473D;--ink3:#6B6558;--line:#C9BFA8;--line2:#2B2924;--acc:#1F4E79;--acc-ink:#F4EFE3;--warn:#8A4B1F;box-shadow:0 14px 40px rgba(40,30,10,.25)}
html[data-dl-theme="zhongduan"] #dlw-panel{--bg:#14181B;--bg2:#1A2025;--ink:#D5DDE2;--ink2:#9BA9B3;--ink3:#7C8A94;--line:#2F3C46;--line2:#4B5C68;--acc:#55C7DC;--acc-ink:#0C1114;--warn:#E2A63F}
html[data-dl-theme="senlin"] #dlw-panel{--bg:#0F1A15;--bg2:#15231C;--ink:#E6E0CF;--ink2:#AAB09A;--ink3:#8A957F;--line:#2B3D31;--line2:#4E6A4B;--acc:#6FE3C4;--acc-ink:#0A130F;--warn:#D9A441}
#dlw-panel *{box-sizing:border-box}
#dlw-panel header{display:flex;align-items:center;gap:10px;padding:10px 6px 10px 14px;border-bottom:1px solid var(--line)}
#dlw-panel header b{flex:1;font-size:15px;letter-spacing:.2em}
#dlw-panel button{font:inherit;color:inherit;cursor:pointer}
#dlw-panel .x{width:40px;height:40px;background:none;border:0;color:var(--ink2);font-size:20px;line-height:1}
#dlw-panel .x:hover{color:var(--ink)}
#dlw-panel .body{overflow-y:auto;padding:12px 14px 14px;overscroll-behavior:contain}
#dlw-panel .row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
#dlw-panel .lbl{color:var(--ink2);letter-spacing:.1em;font-size:13px}
#dlw-panel .tg{display:inline-flex;align-items:center;gap:8px;min-height:40px;background:none;border:0;padding:0;color:var(--ink2)}
#dlw-panel .tg i{position:relative;width:36px;height:18px;border:1px solid var(--line2)}
#dlw-panel .tg i::after{content:"";position:absolute;top:3px;left:3px;width:10px;height:10px;background:var(--ink3);transition:left .2s}
#dlw-panel .tg[aria-pressed="true"]{color:var(--ink)}
#dlw-panel .tg[aria-pressed="true"] i{border-color:var(--acc)}
#dlw-panel .tg[aria-pressed="true"] i::after{left:21px;background:var(--acc)}
#dlw-panel .seg{display:inline-flex;border:1px solid var(--line2)}
#dlw-panel .seg button{min-width:38px;min-height:36px;background:none;border:0;border-left:1px solid var(--line2);color:var(--ink2)}
#dlw-panel .seg button:first-child{border-left:0}
#dlw-panel .seg button[aria-pressed="true"]{background:var(--acc);color:var(--acc-ink);font-weight:600}
#dlw-panel h6{margin:14px 0 6px;font-size:12px;font-weight:600;letter-spacing:.24em;color:var(--ink3)}
#dlw-panel ol,#dlw-panel ul{margin:0;padding:0;list-style:none}
#dlw-panel li{position:relative;padding:3px 0 3px 22px;font-size:13.5px;color:var(--ink2)}
#dlw-panel ol{counter-reset:w}
#dlw-panel ol li::before{counter-increment:w;content:counter(w);position:absolute;left:0;width:14px;text-align:right;font:11px/1.9 ui-monospace,Consolas,monospace;color:var(--ink3)}
#dlw-panel ul li::before{content:"";position:absolute;left:6px;top:.85em;width:5px;height:5px;background:var(--ink3);transform:rotate(45deg)}
#dlw-panel li.me{color:var(--acc)}
#dlw-panel li.miss{color:var(--warn)}
#dlw-panel li small{margin-left:6px;color:var(--ink3);font-size:11.5px}
#dlw-panel .src{font-size:12.5px;color:var(--ink3)}
#dlw-panel .note{margin:12px 0 0;padding:8px 10px;border-left:2px solid var(--acc);background:var(--bg2);font-size:13px;color:var(--ink2)}
#dlw-panel .note:empty{display:none}
#dlw-panel .pin-box{margin:8px 0 4px;padding:8px 10px;background:var(--bg2);border:1px solid var(--line);display:grid;gap:7px}
#dlw-panel .pin-box select{width:100%;min-height:34px;padding:4px 8px;background:var(--bg);color:var(--ink);border:1px solid var(--line2);font:inherit;font-size:13px}
#dlw-panel .pin-acts{display:flex;gap:6px;flex-wrap:wrap}
#dlw-panel .pin-btn{flex:1;min-height:34px;padding:4px 10px;border:1px solid var(--acc);background:var(--acc);color:var(--acc-ink);font-weight:600;font-size:12.5px}
#dlw-panel .pin-btn.sub{background:none;color:var(--ink2);border-color:var(--line2);font-weight:400}
#dlw-panel .pin-btn[disabled]{opacity:.45;cursor:default}
#dlw-panel footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
#dlw-panel .go{width:100%;min-height:44px;border:0;background:var(--acc);color:var(--acc-ink);font-weight:600;letter-spacing:.14em;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
#dlw-panel .go[disabled]{filter:grayscale(.8) brightness(.7);cursor:default}
@media (max-width:520px){#dlw-panel{left:12px;right:12px;width:auto;bottom:max(12px,env(safe-area-inset-bottom))}}`;
  let panel = null, layer = null;
  const el = (tag, attrs, ...kids) => {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(typeof c === 'string' ? D.createTextNode(c) : c);
    return n;
  };
  let pickPian = '', pickAct = '', pickSyncDate = false;
  function latestFloorInfo() {
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      let v = null;
      const M = window.Mvu || W.Mvu;
      try { v = M && typeof M.getMvuData === 'function' ? M.getMvuData({ type: 'message', message_id: i }) : need('getVariables')({ type: 'message', message_id: i }); } catch (_) { v = null; }
      if (v && v.stat_data && typeof v.stat_data === 'object' && v.stat_data.Thời_không) return { floor: i, data: JSON.parse(JSON.stringify(v)) };
    }
    return null;
  }
  function syncGuideInPlace(s) {
    if (!s || !s.Thời_không) return s;
    const t = s.Thời_không;
    const g = (s.Hướng_dẫn_nguyên_tác = s.Hướng_dẫn_nguyên_tác && typeof s.Hướng_dẫn_nguyên_tác === 'object' ? s.Hướng_dẫn_nguyên_tác : { Màn: null, Nguồn: 'không', Sự_kiện_hiện_tại: null, Sự_kiện: {} });
    const key = dateKey(t.Ngày_thế_giới);
    const hint = { Bộ_hiện_tại: t.Bộ_hiện_tại, Màn: g.Màn, Tầng_thời_không: t.Tầng_thời_không, Khoá_màn: g.Khoá_màn };
    const part = (key != null || g.Khoá_màn) ? contentPart(ACT_INDEX, key, hint) : t.Bộ_hiện_tại;
    const loc = locateAct(ACT_INDEX, key, { Màn: g.Màn, Sự_kiện: g.Sự_kiện, Khoá_màn: g.Khoá_màn }, hint, {});
    t.Bộ_hiện_tại = part || t.Bộ_hiện_tại || null;
    t.Thiên_hiện_tại = loc.篇;
    t.Màn_hiện_tại = loc.Màn;
    t.Màn_kế_tiếp = loc.Màn_kế_tiếp;
    const sameAct = g.Màn === loc.指导名 && loc.指导名 != null;
    const old = g.Sự_kiện || {};
    const events = {};
    for (const [id, a, b, title] of loc.Sự_kiện) {
      const o = sameAct || (loc.Nguồn === 'tiền sử' && !loc.Màn) ? old[id] : null;
      const st = o ? o.Trạng_thái : 'chưa xảy ra';
      events[id] = { Ngày: fmtRange(a, b), Tiêu_đề: title, Trạng_thái: st, Nguyên_nhân: o && st !== 'chưa xảy ra' ? (o.Nguyên_nhân || '') : '', Hiệu_ứng_cánh_bướm_liên_quan: o && st !== 'chưa xảy ra' ? (o.Hiệu_ứng_cánh_bướm_liên_quan || []) : [] };
    }
    g.Màn = loc.指导名;
    g.Nguồn = loc.Nguồn;
    g.Sự_kiện = events;
    if (loc.Khoá_màn) g.Khoá_màn = loc.Khoá_màn;
    else delete g.Khoá_màn;
    if (!g.Sự_kiện_hiện_tại || !events[g.Sự_kiện_hiện_tại]) {
      const first = Object.entries(events).find(([, e]) => e.Trạng_thái === 'chưa xảy ra');
      g.Sự_kiện_hiện_tại = first ? first[0] : null;
    }
    return s;
  }
  const NOTICE_ID = 'dl-bar-notice';
  function fallbackInjectActNotice(text) {
    try {
      const inject = api('injectPrompts');
      if (!inject || !text) return;
      inject([{ id: NOTICE_ID, position: 'in_chat', depth: 1, role: 'system', should_scan: false, content: `【Thao tác người chơi · Thanh trạng thái】
- ${text}` }]);
    } catch (_) { /* 无注入接口时略过 */ }
  }
  async function manualSwitchAct(targetAct, syncDate) {
    if (busy() || (D.documentElement && D.documentElement.hasAttribute('data-dlc-ended'))) {
      status.note = 'AI đang viết hoặc truyện đã kết thúc, tạm thời không đổi màn được.';
      return;
    }
    // 优先经由状态栏统一入口执行（保证 dl-bar-notice 队列、负年份格式化与面板刷新完全一致）
    if (W.__DL_BAR__ && typeof W.__DL_BAR__.manualSwitchAct === 'function') {
      const res = await W.__DL_BAR__.manualSwitchAct(targetAct, !!syncDate);
      if (!res || !res.ok) {
        status.note = (res && res.error) || 'Chưa đổi được màn thủ công.';
        return;
      }
      const r = await sync({ force: true });
      status.note = (res.note || (!targetAct ? 'Đã trở lại tự định vị màn theo ngày thế giới.' : targetAct === 'giữa các màn' ? 'Đã chuyển sang quãng tự do giữa các màn.' : `Đã khoá màn ở “${targetAct}”${syncDate ? ' (đã chỉnh ngày thế giới)' : ''}.`)) + ' ' + noteOf(r);
      return;
    }
    const at = latestFloorInfo();
    if (!at) { status.note = 'Tầng mới nhất chưa có biến, không đổi màn thủ công được.'; return; }
    const s = at.data.stat_data;
    s.Hướng_dẫn_nguyên_tác = s.Hướng_dẫn_nguyên_tác && typeof s.Hướng_dẫn_nguyên_tác === 'object' ? s.Hướng_dẫn_nguyên_tác : { Màn: null, Nguồn: 'không', Sự_kiện_hiện_tại: null, Sự_kiện: {} };
    let noticeText = '';
    if (!targetAct) {
      delete s.Hướng_dẫn_nguyên_tác.Khoá_màn;
      noticeText = 'Đã bỏ khoá màn, trở lại tự định vị màn theo ngày thế giới.';
    } else if (targetAct === 'giữa các màn') {
      s.Hướng_dẫn_nguyên_tác.Khoá_màn = 'giữa các màn';
      s.Hướng_dẫn_nguyên_tác.Sự_kiện_hiện_tại = null;
      noticeText = 'Đã chuyển cốt truyện sang quãng tự do giữa các màn (không gắn sự kiện nguyên tác đến hạn).';
    } else {
      const hit = findAct(ACT_INDEX, targetAct);
      if (!hit) { status.note = `Không tìm thấy màn: ${targetAct}`; return; }
      s.Hướng_dẫn_nguyên_tác.Khoá_màn = hit.名;
      s.Hướng_dẫn_nguyên_tác.Sự_kiện_hiện_tại = null;
      if (syncDate && isNum(hit.起)) s.Thời_không.Ngày_thế_giới = fmtDate(hit.起);
      noticeText = `Đã tự chuyển và khoá cốt truyện ở màn 「${hit.名}」${syncDate ? ` (ngày thế giới đã chỉnh thành ${s.Thời_không.Ngày_thế_giới}）` : ' (giữ nguyên ngày thế giới)'}, hãy triển khai tiếp theo sự kiện của màn này.`;
    }
    let refreshed = false;
    try {
      if (typeof W.__DL_REFRESH_DERIVED__ === 'function') { W.__DL_REFRESH_DERIVED__(s); refreshed = true; }
    } catch (_) { /* 派生留待下轮 */ }
    if (!refreshed) syncGuideInPlace(s);
    const M = window.Mvu || W.Mvu;
    if (M && typeof M.replaceMvuData === 'function') await M.replaceMvuData(at.data, { type: 'message', message_id: at.floor });
    else await need('replaceVariables')(at.data, { type: 'message', message_id: at.floor });
    fallbackInjectActNotice(noticeText);
    try { if (W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0); } catch (_) { /* ignore */ }
    const r = await sync({ force: true });
    status.note = (!targetAct ? 'Đã trở lại tự định vị màn theo ngày thế giới.' : targetAct === 'giữa các màn' ? 'Đã chuyển sang quãng tự do giữa các màn.' : `Đã khoá màn ở “${targetAct}”${syncDate ? ' (đã chỉnh ngày thế giới)' : ''}.`) + ' ' + noteOf(r);
  }
  function render() {
    if (!panel || panel.hidden) return;
    const s = settings(), plan = status.plan, wp = status.wp;
    const latestStat = latest(false).stat;
    const curPin = latestStat && latestStat.Hướng_dẫn_nguyên_tác && typeof latestStat.Hướng_dẫn_nguyên_tác.Khoá_màn === 'string' ? latestStat.Hướng_dẫn_nguyên_tác.Khoá_màn : '';
    const curPart = (plan && plan.部) || (latestStat && latestStat.Thời_không && latestStat.Thời_không.Bộ_hiện_tại) || '';
    const body = el('div', { class: 'body' });
    body.append(
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Tự động theo cửa sổ màn' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.auto), onclick: () => act(async () => { await saveSettings({ [KEY_AUTO]: !s.auto }); status.note = !s.auto ? noteOf(await sync()) : 'Đã tắt tự động theo cửa sổ màn: entry màn không tự chuyển nữa (nhân vật/thế giới quan/hạt nhân vẫn theo bộ hiện tại).'; }) }, el('i'), s.auto ? '开' : '关')),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Mở thêm mấy màn sau điểm neo' }),
        el('div', { class: 'seg', role: 'group' }, [0, 1, 2, 3, 4].map((k) => el('button', { 'aria-pressed': String(k === s.n), onclick: () => act(async () => { await saveSettings({ [KEY_N]: k }); status.note = s.auto ? noteOf(await sync()) : (await inspect(), ''); }) }, String(k))))),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Nhắc nhở khi di chuyển cửa sổ' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.hint), onclick: () => act(() => saveSettings({ [KEY_HINT]: !s.hint })) }, el('i'), s.hint ? '开' : '关')));
    body.append(el('h6', { text: curPin ? 'Màn neo (đang khoá thủ công)' : 'Màn điểm neo' }));
    if (!plan) body.append(el('p', { class: 'src', text: status.busy ? 'Đang đọc……' : 'Không nhận diện được màn hiện tại (Trong biến không có màn hiện tại và ngày thế giới, phản hồi mới nhất cũng không có thẻ màn <story>).' }));
    else {
      const from = curPin === 'giữa các màn' ? 'Đang khoá ở quãng tự do giữa các màn' : curPin ? 'Neo theo màn khoá thủ công (xong hết sự kiện của màn thì tự sang màn sau)' : { Biến: 'Lấy từ biến Thời không.Màn hiện tại', Ngày: 'Suy đoán theo ngày thế giới (Màn hiện tại để trống: Tiền sử hoặc giữa các màn)', story: 'Lấy từ thẻ màn <story> của phản hồi mới nhất (Trong biến không có thời không)' }[plan.来自];
      body.append(el('div', { text: curPin === 'giữa các màn' ? 'Giữa các màn (chuyển tiếp tự do)' : plan.锚点.名 }), el('div', { class: 'src', text: `${PART_TITLE[plan.部] || plan.部} · ${from}` }));
      if (curPart && bookOf(ACT_INDEX, curPart)) {
        const bkObj = bookOf(ACT_INDEX, curPart);
        const allActs = [...(bkObj.前史 || []), ...(bkObj.正篇 || [])];
        const pians = [...new Set(allActs.map((a) => actPian(a[0])).filter(Boolean))];
        const curActName = (latestStat && latestStat.Thời_không && latestStat.Thời_không.Màn_hiện_tại) || plan.锚点.名 || '';
        if (!pickPian || !pians.includes(pickPian)) pickPian = actPian(curActName) || pians[0] || '';
        const actsInPian = allActs.filter((a) => actPian(a[0]) === pickPian);
        if (!pickAct || (pickAct !== 'giữa các màn' && !actsInPian.some((a) => a[0] === pickAct))) {
          pickAct = actsInPian.some((a) => a[0] === curActName) ? curActName : (actsInPian[0] ? actsInPian[0][0] : 'giữa các màn');
        }
        const pianSel = el('select', { 'aria-label': 'Chọn thiên', onchange: (e) => { pickPian = e.target.value; pickAct = ''; render(); } },
          pians.map((pn) => el('option', { value: pn, selected: pn === pickPian ? true : null, text: pn })));
        const actSel = el('select', { 'aria-label': 'Chọn màn muốn tới', onchange: (e) => { pickAct = e.target.value; render(); } },
          ...actsInPian.map((a) => el('option', { value: a[0], selected: a[0] === pickAct ? true : null, text: `${(a[0].includes('·') ? a[0].split('·').slice(1).join('·') : a[0]).trim()} (${fmtDate(a[1]).replace(/ Đấu La lịch$/u, '')})` })),
          el('option', { value: 'giữa các màn', selected: pickAct === 'giữa các màn' ? true : null, text: '── Giữa các màn (chuyển tiếp tự do, không gắn sự kiện đến hạn) ──' }));
        body.append(el('div', { class: 'pin-box' },
          el('span', { class: 'src', text: 'Đổi màn thủ công (tuỳ ý trong bộ hiện tại, mặc định không đổi ngày thế giới)' }),
          pianSel,
          actSel,
          pickAct !== 'giữa các màn' ? el('button', { class: 'tg', 'aria-pressed': String(pickSyncDate), onclick: () => { pickSyncDate = !pickSyncDate; render(); } }, el('i'), 'Đồng thời chỉnh ngày thế giới về ngày bắt đầu màn đó') : null,
          el('div', { class: 'pin-acts' },
            el('button', { class: 'pin-btn', disabled: status.busy ? true : null, onclick: () => act(() => manualSwitchAct(pickAct, pickSyncDate)) }, 'Đổi và khoá màn'),
            curPin ? el('button', { class: 'pin-btn sub', disabled: status.busy ? true : null, onclick: () => act(() => manualSwitchAct('', false)) }, 'Về tự định vị') : null)));
      }
      const miss = new Set((wp && wp.缺幕) || []);
      body.append(el('h6', { text: `Cửa sổ cốt truyện · ${plan.Màn.length} màn` }),
        el('ol', {}, plan.Màn.map((n) => el('li', { class: (n === plan.锚点.名 ? 'me ' : '') + (miss.has(n) ? 'miss' : '') }, n, miss.has(n) ? el('small', { text: 'Trong sách thế giới không có' }) : null))),
        el('h6', { text: 'Mục lục thiên chương cốt truyện' }), el('ul', {}, plan.索引.map((n) => el('li', { text: n }))));
    }
    if (status.open) {
      const want = new Set(plan ? plan.Màn.concat(plan.索引) : []);
      const extra = status.open.filter((n) => !want.has(n));
      if (extra.length) body.append(el('h6', { text: 'Mục màn đang mở khác' }), el('ul', {}, extra.map((n) => el('li', { text: n }))));
    }
    body.append(el('h6', { text: 'Mục nhân vật' }),
      el('p', { class: 'src', text: status.people ? `只开 ${status.people.部}：${status.people.开着} mục (Thiết lập nhân vật và tổng quan nhân vật, không chịu ảnh hưởng bởi công tắc tự động)` : 'Vẫn chưa biết bộ hiện tại, mục nhân vật không đổi.' }));
    if (status.world && status.world.开着) body.append(el('h6', { text: 'Mục thế giới quan' }),
      el('p', { class: 'src', text: `开着 ${status.world.开着} Mục (thông dụng＋${status.world.部}; khu vực, Thế lực dựa vào Từ khoá để vào lời Gợi ý) ` + (status.world.常驻.length ? `; nơi ở “${status.world.Địa_điểm}” thường trực: ${status.world.常驻.map((n) => n.split('·').pop()).join('、')}` : '') }));
    if (status.core && (status.core.Hạt_nhân || status.core.开着)) body.append(el('h6', { text: 'Hạt nhân tự sự' }),
      el('p', { class: 'src', text: status.core.Hạt_nhân ? `${((typeof coreInfoOf === 'function' ? coreInfoOf(status.core.Hạt_nhân, W) : CORE_INFO[status.core.Hạt_nhân]) || {}).全名 || status.core.Hạt_nhân}: Đang bật ${status.core.开着} mục (đi theo lựa chọn mở màn của cuộc trò chuyện này, không bị ảnh hưởng bởi công tắc Tự động)` : 'Cuộc trò chuyện này chưa chọn Hạt nhân tự sự, các mục Hạt nhân đều tắt.' }));
    if (status.gf && (status.gf.Bàn_Tay_Vàng || status.gf.开着)) body.append(el('h6', { text: 'Bàn Tay Vàng' }),
      el('p', { class: 'src', text: status.gf.Bàn_Tay_Vàng ? `${status.gf.Bàn_Tay_Vàng}: Đang bật ${status.gf.开着} mục (đi theo lựa chọn mở màn của cuộc trò chuyện này, không bị ảnh hưởng bởi công tắc Tự động)` : 'Cuộc trò chuyện này chưa chọn Bàn Tay Vàng, các mục Bàn Tay Vàng đều tắt.' }));
    const bk = status.bookInfo;
    body.append(el('h6', { text: 'Worldbook' }), el('p', { class: 'src', text: bk ? bk.文字 : 'Đang kiểm tra…' }));
    if (bk && bk.动作) body.append(el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => bookAct(null) }, bk.动作));
    if (status.bookKept && status.bookKept.length) {
      body.append(el('p', { class: 'src', text: `Đã giữ lại các mục bạn hoặc Xưởng sáng tạo đã sửa ${status.bookKept.length} 条：${status.bookKept.slice(0, 12).join('、')}${status.bookKept.length > 12 ? '…' : ''}。` }),
        el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => bookAct(status.bookKept) }, 'Những mục này cũng đổi sang bản mới (tác phẩm Xưởng cần cài lại)'));
    }
    body.append(el('p', { class: 'note', text: status.note || '' }));
    const go = el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => act(async () => { status.note = noteOf(await sync({ force: true })); }) }, status.busy ? 'Đang tính lại……' : 'Tính lại theo tầng hiện tại');
    panel.replaceChildren(
      el('header', {}, el('b', { text: 'Cửa sổ cốt truyện' }), el('button', { class: 'x', 'aria-label': 'Tắt', title: 'Tắt', onclick: () => togglePanel(false) }, '×')),
      body, el('footer', {}, go));
  }
  // 世界书：远程分片下载在队列外执行（绝不堵死同步队列与每次生成），仅实际写盘与重算入队
  async function bookAct(force) {
    if (status.busy) return;
    status.busy = true; status.note = ''; render();
    try {
      const onProg = (x) => { status.note = x.步 === 'tải về' ? `Đang tải worldbook (${x.i + 1}/${x.n}）…` : 'Đang ghi worldbook…'; render(); };
      const prepared = await books.prepare(onProg);
      if (destroyed) return;
      await run(async () => {
        const r = await books.writePrepared(prepared, onProg, force);
        status.bookKept = r.保留 && r.保留.length ? r.保留 : null;
        status.bookInfo = await books.status();
        const done = noteOf(await sync({ force: true }));
        status.note = bookReportText(r) + ' ' + done;
      }, 30000);
    } catch (e) {
      status.note = `Đã xảy ra lỗi: ${(e && e.message) || e}`;
    } finally {
      status.busy = false; render();
    }
  }
  function refreshBookInfo() {
    books.status().then((x) => { status.bookInfo = x; render(); }, (e) => { status.bookInfo = { 文字: `Không đọc được trạng thái worldbook: ${(e && e.message) || e}` }; render(); });
  }
  async function act(fn) {
    status.busy = true; status.note = ''; render();
    try { await run(fn); } catch (e) { status.note = `Đã xảy ra lỗi: ${(e && e.message) || e}`; }
    status.busy = false; render();
  }
  function togglePanel(force) {
    if (!panel) {
      let st = D.getElementById('dlw-style');
      if (!st) { st = D.createElement('style'); st.id = 'dlw-style'; D.head.append(st); }
      st.textContent = CSS;
      panel = el('section', { id: 'dlw-panel', role: 'dialog', 'aria-label': 'Cửa sổ cốt truyện', hidden: true });
      panel.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') togglePanel(false); });
      layer = el('div', { id: 'dlw-layer', hidden: true }, panel);
      D.body.append(layer);
    }
    const show = force == null ? panel.hidden : force;
    panel.hidden = !show;
    layer.hidden = !show;
    if (show) { status.note = ''; status.busy = true; render(); refreshBookInfo(); run(() => inspect(false)).then(() => { status.busy = false; render(); }); }
  }

  // ───────── 什么时候算 ─────────
  const cancel = () => { if (timer) { W.clearTimeout(timer); timer = 0; } };
  function schedule(delay = 120) {
    if (destroyed) return;
    cancel();
    timer = W.setTimeout(() => { timer = 0; if (!busy()) run(() => sync()).then(render); }, delay);
  }
  function onStart(type, _opts, dryRun) {
    if (dryRun || type === 'quiet') return undefined;
    generating = true; startedAt = Date.now(); cancel();
    const task = run(() => sync({ skipTail: SKIP_TAIL.has(type) })).then(render);
    return Promise.race([task, new Promise((r) => W.setTimeout(r, START_WAIT))]);
  }
  const settle = () => { generating = false; schedule(); };

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancel();
    for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
    if (layer) layer.remove();
    const st = D.getElementById('dlw-style');
    if (st) st.remove();
    try { if (W[BOOK_BUSY] && W[BOOK_BUSY].owner === 'window') W[BOOK_BUSY] = false; } catch (_) { /* ignore */ }
    try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
  }
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
    W[GLOBAL] = { destroy, sync: (o) => run(() => sync(o)), status: () => ({ ...status, settings: settings() }), open: () => togglePanel(true), index: () => ACT_INDEX, syncGuide: syncGuideInPlace };
    on('GENERATION_STARTED', onStart);
    on('GENERATION_ENDED', settle);
    on('GENERATION_STOPPED', settle);
    on('CHAT_CHANGED', () => {
      lastAnchor = null;
      pickPian = '';
      pickAct = '';
      pickSyncDate = false;
      settle();
    });
    for (const k of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED']) on(k, () => { if (!busy()) schedule(); });
    const mvuOn = () => {
      if (destroyed) return;
      const m = window.Mvu || W.Mvu;
      if (m && m.events) listen(m.events.VARIABLE_UPDATE_ENDED, () => { if (!destroyed && !busy()) schedule(); });
    };
    if (window.Mvu || W.Mvu) mvuOn();
    else { try { const w = api('waitGlobalInitialized'); if (w) Promise.resolve(w('Mvu')).then(mvuOn, () => {}); } catch (_) { /* 没有 MVU 就只靠酒馆事件 */ } }
    try { const ev = api('getButtonEvent'); if (ev) listen(ev(BUTTON), () => togglePanel()); } catch (_) { /* 没有按钮接口 */ }
    const onWsChange = () => { if (!destroyed && !busy()) schedule(); };
    for (const evName of ['dl-workshop-changed', 'dl-ext-registry-changed', 'dl-expr-changed', 'dl-avatars-ready', 'dl-mvu-settled']) {
      try { W.addEventListener(evName, onWsChange); stops.push(() => W.removeEventListener(evName, onWsChange)); } catch (_) { /* ignore */ }
    }
    schedule(0);
  }
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
})();
// 斗罗远程正文结束
