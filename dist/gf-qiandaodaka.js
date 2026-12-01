// 斗罗远程正文 gf-qiandaodaka.js 2.0.2
function __vnDate(t) {
  if (typeof t !== 'string') return t;
  return t.replace(/(?:ng\u00e0y\s*(\d{1,2})\s*)?(?:th\u00e1ng\s*(\d{1,2})\s*)?n\u0103m\s*(\d{1,9})(\s*tr\u01b0\u1edbc)?(\s*\u0110\u1ea5u\s*La\s*l\u1ecbch)?/giu,
    (m0, d, mo, y, neg, suf) => (suf ? '\u6597\u7f57\u5386' : '') + (neg ? '\u524d' : '') + y + '\u5e74'
      + (mo ? String(mo).padStart(2, '0') + '\u6708' : '') + (d ? String(d).padStart(2, '0') + '\u65e5' : ''))
    .replace(/([\u5e74\u6708\u65e5])\s*\u0111\u1ebfn\s*(?=\u524d?\d)/gu, '$1\u81f3');
}
// 斗罗金手指·签到打卡：由 源码/build.py 生成，勿手改。逻辑见 源码/金手指/类型/签到打卡.js，主页面见 源码/金手指/页面/，接线见 源码/金手指/入口.js。
import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

const GF = "Điểm Danh Ký Tên";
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
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + '亿' + (wan % 10000 ? cnSmall(wan % 10000) + '万' : '');
  return cnSmall(wan) + '万' + (rest ? (rest < 1000 ? '零' : '') + cnSmall(rest) : '');
}

// “3.2万”“十万年”“32000”“二十万” → 数字；认不出返回 null
const CN_VAL = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function parseCnInt(s) {
  let total = 0, section = 0, num = 0, seen = false;
  for (const ch of s) {
    if (ch in CN_VAL) { num = CN_VAL[ch]; seen = true; }
    else if (ch === '十' || ch === '百' || ch === '千') {
      const m = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      section += (num || (ch === '十' ? 1 : 0)) * m; num = 0; seen = true;
    } else if (ch === '万' || ch === '亿') {
      const m = ch === '万' ? 1e4 : 1e8;
      total += (section + num) * m; section = 0; num = 0; seen = true;
    } else return null;
  }
  return seen ? total + section + num : null;
}
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  const s = v.replace(/[\s,，]/g, '').replace(/^(-?\d{1,3})((?:\.\d{3})+)(?=\D|$)/u, (a, b, c) => b + c.replace(/\./g, '')).replace(/(年|级|点|%|％|năm|cấp|điểm)$/u, '').replace(/^(?:约|khoảng|cấp)/u, '');
  if (!s) return null;
  let m = s.match(/^(-?\d+(?:\.\d+)?)(万|亿)?$/u);
  if (m) return Number(m[1]) * (m[2] === '万' ? 1e4 : m[2] === '亿' ? 1e8 : 1);
  m = s.match(/^(-?\d+(?:\.\d+)?)万(\d+)$/u);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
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
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”。 */
function contentPart(index, key, hint) {
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return 'Anh hùng truyện';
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
function locateAct(index, key, prev, hint) {
  if (!index || !isNum(key)) return { ...EMPTY_LOC };
  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const part = useHero && inHeroSpan(index, key, explicitHero) ? 'Anh hùng truyện' : partOf(key);
  const books = index.部 || [];
  const book = books.find((b) => b.名 === part);
  const heroBook = books.find((b) => b.名 === 'Anh hùng truyện');
  const nextName = part === 'Thần giới' && useHero && heroBook && heroBook.正篇.length ? 'Anh hùng truyện' : NEXT_PART[part];
  const nextBook = nextName ? books.find((b) => b.名 === nextName) : null;
  if (!book || !book.正篇.length) return { ...EMPTY_LOC };
  const acts = book.正篇;
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // 幕的时间跨度彼此重叠（长事件把“本幕时间”拉长）。推进规则：
  // 从上一轮所在的幕出发（没有就从“开始日 ≤ 外界日期的最后一幕”所在的同日组第一幕出发），
  // 这一幕已经整段过去，或它到期的事件都有了结果，才推进到下一幕；最远推进到开始日 ≤ 外界日期的最后一幕。
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.Màn ? acts.findIndex((a) => a[0] === prev.Màn) : -1;
  let cur = pi >= 0 && pi <= last ? pi : g0;
  while (cur < last) {
    const [, , end, evs] = acts[cur];
    if (key > end) { cur += 1; continue; }
    const st = cur === pi ? (prev && prev.Sự_kiện) || {} : {};
    const due = evs.filter((e) => e[1] <= key);
    if (due.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no].Trạng_thái && st['Sự kiện ' + no].Trạng_thái !== 'chưa xảy ra')) cur += 1;
    else break;
  }
  if (cur === last) {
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

// ───────── 力量尺度（ADR 0003）─────────
const QUALITY_BONUS = Object.freeze({ phế: -5, 'bình thường': 0, 'ưu tú': 2, 'đỉnh cấp': 5, Thần_cấp: 10, 'siêu thần cấp': 15 });
const GOD_LEVEL = Object.freeze({ 'thần quan': 99, 'thần cấp ba': 100, 'thần cấp hai': 110, 'thần cấp một': 120, 'Thần Vương': 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力/u;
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
// 魂兽修为年限 → 等效等级：十年 10、百年 24、千年 44、万年 70、十万年 95、凶兽 98–108（80万年帝天 108）、百万年战力型 109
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
// 常态等效等级 = 原作数值折算 + 武魂品质（95 级以上不计）；天梦冰蚕等非战斗魂兽肉搏折算封顶 65
function normalLevel(p, part) {
  let base = 0;
  if (isNum(p.Cấp_hồn_lực)) base = p.Cấp_hồn_lực;
  else if (isNum(p.Niên_hạn_tu_vi)) {
    base = beastLevel(p.Niên_hạn_tu_vi, p.Hung_thú);
    if (isNonCombatBeast(p)) base = Math.min(base, 65);
  }
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && part !== 'Đấu La 4' && GOD_LEVEL[seat.Thần_giai]) base = Math.max(base, GOD_LEVEL[seat.Thần_giai]);
  if (!seat && part !== 'Đấu La 4' && GOD_LEVEL[p.Thần_giai]) base = Math.max(base, GOD_LEVEL[p.Thần_giai]);
  let q = 0;
  if (isNum(p.Cấp_hồn_lực)) {
    const w = activeSoul(p);
    if (w) {
      if (base < 95) q = QUALITY_BONUS[w.Phẩm_chất] || 0;
      else if (w.Phẩm_chất === 'siêu thần cấp' && base < 120) q = 5;
    }
  }
  return Math.max(0, Math.round(base + q + peakBonus(p, part, base + q)));
}
// 极限阶位（§27.5，本卡规则）：只给 99 级、未成神的人；准半神 +0、半神 +2、准神 +4，精神力到神元境再 +1。
// 斗4 100 级就是神级，这一加成在斗4 不越过 99（准神在斗4 叫“半步神级”，只作显示）
const PEAK_TIERS = Object.freeze(['chuẩn bán thần', 'bán thần', 'chuẩn thần']);
const PEAK_BONUS = Object.freeze({ 'chuẩn bán thần': 0, 'bán thần': 2, 'chuẩn thần': 4 });
function peakBonus(p, part, sofar) {
  if (p.Cấp_hồn_lực !== 99 || isTrueGod(p) || (p.Thần_giai && GOD_LEVEL[p.Thần_giai])) return 0;
  let b = PEAK_BONUS[p.Bậc_cực_hạn] || 0;
  const sp = p.Tinh_thần_lực || {};
  if (!sp.Thần_thức && spiritRealm(sp.Điểm_số, part) === 'Thần Nguyên cảnh') b += 1;
  if (part === 'Đấu La 4') b = Math.max(0, Math.min(b, 99 - sofar));
  return b;
}
// 极限阶位的显示：斗3（及神界、英雄）用原名；斗4 准神叫半步神级、另两层不另标；斗1、斗2 不出现这三个词
function peakLabel(tier, part) {
  if (!PEAK_TIERS.includes(tier)) return null;
  if (part === 'Đấu La 1' || part === 'Đấu La 2') return null;
  if (part === 'Đấu La 4') return tier === 'chuẩn thần' ? 'Bán bước thần cấp' : null;
  return tier;
}
// 斗铠 1–6 字宿主等级衰减曲线：严格单调不倒挂，1–3 字凡间封顶 99，4 字准神（99+4字=105），6 字不单靠斗铠破 140 神王线
const ARMOR_BONUS_PTS = Object.freeze({
  1: [[10, 8], [50, 8], [70, 6], [80, 4], [90, 2], [98, 1], [99, 0]],
  2: [[10, 13], [60, 13], [70, 10], [80, 7], [90, 4], [95, 2], [98, 1], [99, 0]],
  3: [[10, 18], [60, 18], [70, 15], [80, 11], [90, 6], [95, 3], [98, 1], [99, 0]],
  4: [[10, 22], [70, 22], [80, 17], [85, 14], [90, 11], [95, 8], [99, 6], [100, 5], [110, 3], [120, 2], [150, 1]],
  5: [[10, 26], [70, 26], [80, 19], [90, 14], [95, 11], [99, 9], [100, 9], [110, 7], [120, 5], [130, 3], [140, 2], [150, 2]],
  6: [[10, 30], [70, 30], [80, 23], [90, 17], [95, 14], [99, 12], [100, 12], [110, 10], [120, 8], [130, 6], [135, 4], [140, 3], [150, 3]],
});
function armorBonus(words, normal, fit = null, isCore = false) {
  const w = clampN(Math.round(Number(words) || 0), 1, 6);
  const lv = Math.max(0, Number(normal) || 0);
  const raw = linInterp(ARMOR_BONUS_PTS[w], lv);
  const coreMul = isCore ? 0.6 : 1;
  const fitMul = isNum(fit) ? clampN(0.5 + 0.5 * (clampN(fit, 0, 100) / 100), 0.5, 1) : 1;
  let b = Math.round(raw * coreMul * fitMul);
  if (w <= 3) {
    if (lv >= 99) return 0;
    b = Math.min(b, Math.max(0, 99 - Math.round(lv)));
  }
  if (w >= 4 && !isCore && lv >= 85 && lv < 99 && (fit == null || fit >= 60)) {
    b = Math.max(b, 99 - Math.round(lv));
  }
  if (lv < 140 && Math.round(lv) + b >= 140) b = Math.max(0, 139 - Math.round(lv));
  return Math.max(0, b);
}
// 当前 = 常态 + 加成（取最高）与保底取大 − 限制（累加），再压上限
function currentLevel(normal, effects) {
  let bonus = 0, floor = -Infinity, minus = 0, cap = Infinity;
  for (const [, e] of entriesOf(effects)) {
    const v = isNum(e && e.Trị_số) ? e.Trị_số : 0;
    if (e.Loại === 'gia thành') bonus = Math.max(bonus, v);
    else if (e.Loại === 'mức sàn') floor = Math.max(floor, v);
    else if (e.Loại === 'Hạn_chế') minus += v;
    else if (e.Loại === 'mức trần') cap = Math.min(cap, v);
  }
  return Math.max(0, Math.round(Math.min(Math.max(normal + bonus, floor) - minus, cap)));
}

// 档差（本卡规则）：差 <5 势均力敌；5–10 差距明显；11–20 压制；>20 碾压；90 级以上每级按 3 级算；跨大层次直接碾压
// 斗1–斗3 及神界/英雄中，100–109 为准神/高阶凶兽战力带，仅凝聚神位/神阶者算“神”，避免无神位凶兽或准神误触神凡免疫
const adjLevel = (x) => (x <= 90 ? x : 90 + (x - 90) * 3);
function bigTier(eq, part, seat) {
  if (part === 'Đấu La 4') return eq >= 150 ? 4 : eq >= 120 ? 3 : eq >= 110 ? 2 : eq >= 100 ? 1 : 0;
  return seat ? 1 : 0;
}
const TIER_NAME = Object.freeze({ 'Đấu La 4': ['phi thần', 'Thần_cấp', 'chân thần', 'siêu thần', 'Thần Vương'], khác: ['phàm nhân', 'thần'] });
const NEED = Object.freeze({ 'ngang tài ngang sức': 0, 'chênh lệch rõ': 1, 'áp chế': 2, 'nghiền ép': null });
const bandOf = (a) => (a < 5 ? 'ngang tài ngang sức' : a <= 10 ? 'chênh lệch rõ' : a <= 20 ? 'áp chế' : 'nghiền ép');
/** h、o：{ 当前, 常态, 神位(bool) }。差值 = 主角当前 − 对方当前（原始等级差）；局面按折算后的差判定；
 *  大层次按常态与神位定，斗铠、领域这类临时加成不会把人抬成“神”。 */
function gapOf(h, o, part) {
  const d = h.Hiện_tại - o.Hiện_tại, a = Math.abs(adjLevel(h.Hiện_tại) - adjLevel(o.Hiện_tại));
  const nh = isNum(h.Thường_thái) ? h.Thường_thái : h.Hiện_tại, no = isNum(o.Thường_thái) ? o.Thường_thái : o.Hiện_tại;
  const th = bigTier(nh, part, h.Thần_vị), to = bigTier(no, part, o.Thần_vị);
  const names = part === 'Đấu La 4' ? TIER_NAME['Đấu La 4'] : TIER_NAME.khác;
  if (th !== to) {
    return { Cục_thế: 'nghiền ép', Hiệu_số: d, Bên_mạnh: th > to ? 'Nhân_vật_chính' : 'đối phương', Cần_điều_kiện_vượt_cấp: null, Ghi_chú: `Xuyên tầng thứ lớn: ${names[th]} đấu ${names[to]}, chỉ có thể chạy, trì hoãn, cầu viện hoặc đàm phán` };
  }
  if (part === 'Đấu La 4' && th > 0 && !!h.Thần_vị !== !!o.Thần_vị) {
    return { Cục_thế: 'chênh lệch rõ', Hiệu_số: d, Bên_mạnh: h.Thần_vị ? 'Nhân_vật_chính' : 'đối phương', Cần_điều_kiện_vượt_cấp: 1, Ghi_chú: 'Người có thần vị đối với dã thần cùng giai' };
  }
  const Cục_thế = bandOf(a);
  return {
    Cục_thế, Hiệu_số: d, Bên_mạnh: a < 5 ? 'tương đương' : d > 0 ? 'Nhân_vật_chính' : 'đối phương', Cần_điều_kiện_vượt_cấp: NEED[Cục_thế],
    Ghi_chú: Cục_thế !== bandOf(Math.abs(d)) ? `Cấp 90 trở lên mỗi cấp tính là 3 cấp (sau khi quy đổi chênh lệch ${a}）` : '',
  };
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

/* 气运 · 共用规则（纯函数，不碰 DOM、不碰宿主）
 * 开局建档（选词条、听天由命、死劫期限、写进变量）和金手指（抽奖 / 签到换出词条）共用。
 * 依赖：共用/规则.js（fmtDate、splitKey、dayNo、keyOfDay、addDays）；词条库 LUCK_LIB 由调用方传入
 *      （构建时 共用/气运词条库.js 定义 const LUCK_LIB，和本文件拼在同一作用域）。
 * 规则出处：设计决定 §24.3；气运金手指/审查记录.md 第一段 A1、A3、Q5。
 * 词条对象照 Gemini 词条库的字段：名称 品阶 类别 适用 简介 效果 代价 晋阶 化解 死劫{条件,预警,期限规则} 互斥 风味。
 */

const LUCK_TIERS = Object.freeze(['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch', 'Ách', 'Tuyệt']);
const LUCK_POS_TIERS = Object.freeze(['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch']);
const LUCK_TYPES = Object.freeze(['Hồn Sư nhân loại', 'hồn thú', 'Thần_linh']);
const LUCK_CATS = Object.freeze(['mệnh cách', 'thể chất', 'Huyết_mạch', 'cơ duyên', 'tâm tính']);
const LUCK_FITS = Object.freeze(['thông dụng', 'Hồn Sư nhân loại', 'hồn thú', 'Thần_linh']);
const LUCK_WORKSHOP_VAR = 'Khí vận Xưởng Đấu La';
const LUCK_WORKSHOP_LS = 'dl-workshop-luck:v1';
const LUCK_BUILTIN_PACK = 'Nguyên bản';
// 开局：正面基础 3 个名额；每背一个厄运 +1；厄运最多 3 个；开局彩最多 1、金最多 2
const LUCK_OPEN = Object.freeze({ Cơ_sở: 3, 'ách vận': 3, Thải: 1, Kim: 2 });
// 听天由命抽正面时的品阶权重
const LUCK_WEIGHT = Object.freeze({ Thải: 1, Kim: 3, Hồng: 6, Tử: 10, Hoàng: 12, Bạch: 12 });

const isLuckBad = (e) => !!e && (e.Phẩm_giai === 'Ách' || e.Phẩm_giai === 'Tuyệt');
const luckFits = (e, type) => !!e && (e.Áp_dụng.includes('thông dụng') || e.Áp_dụng.includes(type));
const luckTierRank = (t) => { const i = LUCK_TIERS.indexOf(t); return i < 0 ? LUCK_TIERS.length : i; };
const luckCharLen = (s) => { const t = [...String(s || '')]; return t.some((c) => c.charCodeAt(0) > 0x2e7f) ? t.length : Math.ceil(t.length / 5); };

function luckHostWin(win) {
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

/** 校验单条工坊气运词条（契约 #11 §2）：严禁与原版重名，返回 { ok, item?, why? } */
function validateLuckItem(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Từ điều phải là một đối tượng' };
  const name = typeof raw.Tên === 'string' ? raw.Tên.trim() : '';
  const nLen = luckCharLen(name);
  if (!nLen || nLen > 8 || /[\s/]/u.test(name.split(' ').join(''))) return { ok: false, why: 'Tên từ điều phải từ 1~8 chữ và không chứa khoảng trắng hoặc dấu gạch chéo' };
  if (builtinNames && builtinNames.has(name)) return { ok: false, why: `Từ điều 「${name}」trùng tên với từ điều bản gốc` };

  const tier = typeof raw.Phẩm_giai === 'string' ? raw.Phẩm_giai.trim() : '';
  if (!LUCK_TIERS.includes(tier)) return { ok: false, why: `「${name}」phẩm giai không hợp lệ:${tier}` };

  const cat = typeof raw.Phân_loại === 'string' ? raw.Phân_loại.trim() : '';
  if (!LUCK_CATS.includes(cat)) return { ok: false, why: `「${name}」phân loại không hợp lệ:${cat}` };

  if (!Array.isArray(raw.Áp_dụng) || !raw.Áp_dụng.length) return { ok: false, why: `「${name}」áp dụng phải là mảng không rỗng` };
  const fits = [];
  for (const x of raw.Áp_dụng) {
    const s = typeof x === 'string' ? x.trim() : '';
    if (!LUCK_FITS.includes(s)) return { ok: false, why: `「${name}」mục áp dụng không hợp lệ:${s}` };
    if (!fits.includes(s)) fits.push(s);
  }

  const brief = typeof raw.简介 === 'string' ? raw.简介.trim() : '';
  if (!brief || luckCharLen(brief) > 28) return { ok: false, why: `「${name}」giới thiệu phải từ 1~28 chữ` };

  const eff = typeof raw.Hiệu_quả === 'string' ? raw.Hiệu_quả.trim() : '';
  if (!eff || luckCharLen(eff) > 80) return { ok: false, why: `「${name}」hiệu quả phải từ 1~80 chữ` };

  const bad = tier === 'Ách' || tier === 'Tuyệt';
  let cost = null;
  if (raw.Cái_giá != null && raw.Cái_giá !== '') {
    if (typeof raw.Cái_giá !== 'string') return { ok: false, why: `「${name}」cái giá phải là chuỗi hoặc null` };
    const c = raw.Cái_giá.trim();
    if (!c || luckCharLen(c) > 60) return { ok: false, why: `「${name}」cái giá phải từ 1~60 chữ` };
    cost = c;
  }
  if (bad && !cost) return { ok: false, why: `「${name}」là phẩm giai Ách/Tuyệt, cái giá là bắt buộc` };

  let promo = null;
  if (raw.Tấn_giai != null) {
    if (bad || tier === 'Thải') return { ok: false, why: `「${name}」（${tier}giai) Tấn giai phải là null` };
    if (typeof raw.Tấn_giai !== 'object' || Array.isArray(raw.Tấn_giai)) return { ok: false, why: `「${name}」tấn giai phải là đối tượng hoặc null` };
    const cond = typeof raw.Tấn_giai.Điều_kiện === 'string' ? raw.Tấn_giai.Điều_kiện.trim() : '';
    const nextEff = typeof raw.Tấn_giai.Hiệu_quả_sau_tấn_giai === 'string' ? raw.Tấn_giai.Hiệu_quả_sau_tấn_giai.trim() : '';
    let nextName = null;
    if (raw.Tấn_giai.Tên_sau_tấn_giai != null && raw.Tấn_giai.Tên_sau_tấn_giai !== '') {
      if (typeof raw.Tấn_giai.Tên_sau_tấn_giai !== 'string') return { ok: false, why: `「${name}」tên sau tấn giai phải là chuỗi hoặc null` };
      nextName = raw.Tấn_giai.Tên_sau_tấn_giai.trim();
      if (!nextName || luckCharLen(nextName) > 8 || /[\s/]/u.test(nextName.split(' ').join(''))) return { ok: false, why: `「${name}」tên sau tấn giai phải từ 1~8 chữ` };
    }
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」điều kiện tấn giai phải từ 1~40 chữ` };
    if (!nextEff || luckCharLen(nextEff) > 80) return { ok: false, why: `「${name}」hiệu quả sau tấn giai phải từ 1~80 chữ` };
    promo = { Điều_kiện: cond, Tên_sau_tấn_giai: nextName, Hiệu_quả_sau_tấn_giai: nextEff };
  }

  let resolve = null;
  if (bad) {
    if (!raw.Hoá_giải || typeof raw.Hoá_giải !== 'object' || Array.isArray(raw.Hoá_giải)) return { ok: false, why: `「${name}」điều kiện hoá giải là bắt buộc` };
    const cond = typeof raw.Hoá_giải.Điều_kiện === 'string' ? raw.Hoá_giải.Điều_kiện.trim() : '';
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」điều kiện hoá giải phải từ 1~40 chữ` };
    resolve = { Điều_kiện: cond };
  } else if (raw.Hoá_giải != null) {
    return { ok: false, why: `「${name}」hoá giải từ điều tích cực phải là null` };
  }

  let doom = null;
  if (tier === 'Tuyệt') {
    if (!raw.Tử_kiếp || typeof raw.Tử_kiếp !== 'object' || Array.isArray(raw.Tử_kiếp)) return { ok: false, why: `「${name}」tử kiếp của giai Tuyệt là bắt buộc` };
    const cond = typeof raw.Tử_kiếp.Điều_kiện === 'string' ? raw.Tử_kiếp.Điều_kiện.trim() : '';
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」điều kiện tử kiếp phải từ 1~40 chữ` };
    if (!Array.isArray(raw.Tử_kiếp.Cảnh_báo) || raw.Tử_kiếp.Cảnh_báo.length !== 3) return { ok: false, why: `「${name}」cảnh báo tử kiếp phải là 3 đoạn văn bản` };
    const warns = [];
    for (const w of raw.Tử_kiếp.Cảnh_báo) {
      const ws = typeof w === 'string' ? w.trim() : '';
      if (!ws || luckCharLen(ws) > 40) return { ok: false, why: `「${name}」mỗi đoạn cảnh báo tử kiếp phải từ 1~40 chữ` };
      warns.push(ws);
    }
    let rule = null;
    if (raw.Tử_kiếp.Quy_tắc_kỳ_hạn != null) {
      const rr = raw.Tử_kiếp.Quy_tắc_kỳ_hạn;
      if (typeof rr !== 'object' || Array.isArray(rr)) return { ok: false, why: `「${name}」quy tắc kỳ hạn tử kiếp phải là đối tượng hoặc null` };
      if (rr.Loại !== 'Tuổi' && rr.Loại !== 'Sau khi khởi đầu') return { ok: false, why: `「${name}」loại quy tắc kỳ hạn tử kiếp không hợp lệ` };
      const val = Number(rr.Giá_trị);
      if (!Number.isInteger(val) || val <= 0) return { ok: false, why: `「${name}」giá trị quy tắc kỳ hạn tử kiếp phải là số nguyên dương` };
      rule = { Loại: rr.Loại, Giá_trị: val };
    }
    doom = { Điều_kiện: cond, Cảnh_báo: warns, Quy_tắc_kỳ_hạn: rule };
  } else if (raw.Tử_kiếp != null) {
    return { ok: false, why: `「${name}」tử kiếp của giai không phải Tuyệt phải là null` };
  }

  const clash = [];
  if (raw.Loại_trừ != null) {
    if (!Array.isArray(raw.Loại_trừ) || raw.Loại_trừ.length > 8) return { ok: false, why: `「${name}」loại trừ phải là mảng không quá 8 mục` };
    for (const x of raw.Loại_trừ) {
      const s = typeof x === 'string' ? x.trim() : '';
      if (!s || luckCharLen(s) > 8) return { ok: false, why: `「${name}」mục loại trừ phải từ 1~8 chữ` };
      if (s !== name && !clash.includes(s)) clash.push(s);
    }
  }

  let flavor = '';
  if (raw.Phong_vị != null && raw.Phong_vị !== '') {
    if (typeof raw.Phong_vị !== 'string') return { ok: false, why: `「${name}」phong vị phải là chuỗi` };
    flavor = raw.Phong_vị.trim();
    if (luckCharLen(flavor) > 40) return { ok: false, why: `「${name}」phong vị không quá 40 chữ` };
  }

  const item = {
    Tên: name, Phẩm_giai: tier, Phân_loại: cat, Áp_dụng: fits, 简介: brief, Hiệu_quả: eff, Cái_giá: cost,
    Tấn_giai: promo, Hoá_giải: resolve, Tử_kiếp: doom, Loại_trừ: clash,
  };
  if (flavor) item.Phong_vị = flavor;
  return { ok: true, item };
}

/** 校验一个工坊气运词条包：{ key?, 包名, 词条: [...] } */
function validateLuckPack(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Gói khí vận phải là một đối tượng', errors: ['Gói khí vận phải là một đối tượng'] };
  const packName = [...String(raw.Tên_gói || raw.作品名 || raw.key || '').trim()].slice(0, 24).join('');
  if (!packName || packName === LUCK_BUILTIN_PACK || packName === 'Tất cả') {
    return { ok: false, why: 'Tên gói không hợp lệ hoặc xung đột với tên dành riêng', errors: ['Tên gói không hợp lệ hoặc xung đột với tên dành riêng'] };
  }
  if (!Array.isArray(raw.Từ_điều) || !raw.Từ_điều.length) {
    return { ok: false, why: `「${packName}」danh sách từ điều bị trống`, errors: [`「${packName}」danh sách từ điều bị trống`] };
  }
  const items = [], errors = [], seen = new Set();
  for (const it of raw.Từ_điều) {
    const r = validateLuckItem(it, builtinNames);
    if (!r.ok) { errors.push(r.why); continue; }
    if (seen.has(r.item.Tên)) { errors.push(`「${r.item.Tên}」bị trùng lặp trong gói`); continue; }
    seen.add(r.item.Tên);
    items.push(r.item);
  }
  if (!items.length) return { ok: false, why: errors[0] || `「${packName}」không có từ điều hợp lệ`, errors };
  return {
    ok: true,
    pack: {
      key: String(raw.key || packName).trim(),
      Tên_gói: packName,
      Từ_điều: items,
      作品: raw.作品 || null,
      作品名: raw.作品名 || packName,
      版本: raw.版本 || 1,
      角色: raw.角色 ? String(raw.角色).trim() : '',
    },
    errors,
  };
}

function luckCurrentCharCandidates(win) {
  const W = luckHostWin(win);
  const out = new Set();
  const add = (v) => { if (v != null && String(v).trim()) out.add(String(v).trim()); };
  try { if (typeof getCurrentCharacterName === 'function') add(getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try { if (W && typeof W.getCurrentCharacterName === 'function') add(W.getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try {
    const c = W && W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    if (c) {
      add(c.name2);
      if (c.characterId != null) {
        add(c.characterId);
        const ch = Array.isArray(c.characters) ? c.characters[c.characterId] : null;
        if (ch) { add(ch.name); add(ch.avatar); }
      }
    }
  } catch (_) { /* ignore */ }
  return out;
}

/** 读取宿主全局变量“斗罗工坊气运”（localStorage 兜底）+ DLExt 注册的气运包，并按角色过滤 */
function readWorkshopLuckRows(win) {
  const W = luckHostWin(win);
  let rows = null;
  const tryGet = (fn) => {
    if (typeof fn !== 'function') return null;
    try {
      const v = fn({ type: 'global' });
      return v && Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : null;
    } catch (_) { return null; }
  };
  rows = tryGet(typeof getVariables === 'function' ? getVariables : null)
    || tryGet(W && W.getVariables)
    || (W && W.Mvu && typeof W.Mvu.getMvuData === 'function' ? (() => {
      try { const v = W.Mvu.getMvuData({ type: 'global' }); return v && Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : null; } catch (_) { return null; }
    })() : null);

  if ((!rows || !rows.length) && W && W.localStorage) {
    try {
      const raw = W.localStorage.getItem(LUCK_WORKSHOP_LS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) rows = parsed;
      else if (parsed && Array.isArray(parsed.packs)) rows = parsed.packs;
    } catch (_) { /* ignore */ }
  }

  const list = Array.isArray(rows) ? rows.slice() : [];
  const extLuck = W && W.__DL_EXT__ && W.__DL_EXT__.luck;
  if (extLuck && typeof extLuck.values === 'function') {
    for (const rec of extLuck.values()) {
      if (rec && !rec.destroyed && rec.pack) list.push(rec.pack);
    }
  }

  const chars = luckCurrentCharCandidates(W);
  return list.filter((r) => {
    if (!r || typeof r !== 'object') return false;
    const role = r.角色 != null ? String(r.角色).trim() : '';
    if (role && chars.size && !chars.has(role)) return false;
    return true;
  });
}

/** 把工坊气运包合并到原版词条库（不改动原版 LUCK_LIB 对象；原版 115 条永不被覆盖） */
function mergeWorkshopLuck(baseLib, rawRows, baseNotes) {
  const baseItems = (baseLib && Array.isArray(baseLib.Từ_điều)) ? baseLib.Từ_điều : [];
  const builtinNames = new Set(baseItems.map((e) => e.Tên));
  const notes = Object.assign({}, baseNotes || {});
  for (const e of baseItems) {
    if (!notes[e.Tên]) {
      notes[e.Tên] = e.Tử_kiếp ? { 简介: e.简介, Cảnh_báo: e.Tử_kiếp.Cảnh_báo } : { 简介: e.简介 };
    }
  }
  const rows = Array.isArray(rawRows) ? rawRows : [];
  if (!rows.length) {
    return {
      lib: baseLib,
      notes,
      packs: [{ key: LUCK_BUILTIN_PACK, Tên_gói: LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }],
      packOf: new Map(baseItems.map((e) => [e.Tên, LUCK_BUILTIN_PACK])),
      errors: [],
    };
  }

  const taken = new Set(builtinNames);
  const packOf = new Map(baseItems.map((e) => [e.Tên, LUCK_BUILTIN_PACK]));
  const merged = baseItems.slice();
  const packs = [{ key: LUCK_BUILTIN_PACK, Tên_gói: LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }];
  const packIndex = new Map();
  const errors = [];

  for (const raw of rows) {
    const v = validateLuckPack(raw, builtinNames);
    if (!v.ok) { errors.push(...v.errors); continue; }
    if (v.errors.length) errors.push(...v.errors);
    const pName = v.pack.Tên_gói;
    let added = 0;
    for (const it of v.pack.Từ_điều) {
      if (taken.has(it.Tên)) { errors.push(`「${it.Tên}」trùng tên với gói từ điều khác, đã bỏ qua`); continue; }
      taken.add(it.Tên);
      const copy = { ...it };
      Object.defineProperty(copy, '_pack', { value: pName, enumerable: false });
      merged.push(copy);
      packOf.set(it.Tên, pName);
      notes[it.Tên] = it.Tử_kiếp ? { 简介: it.简介, Cảnh_báo: it.Tử_kiếp.Cảnh_báo, Tên_gói: pName } : { 简介: it.简介, Tên_gói: pName };
      added += 1;
    }
    if (added > 0) {
      if (packIndex.has(pName)) {
        packs[packIndex.get(pName)].count += added;
      } else {
        packIndex.set(pName, packs.length);
        packs.push({ key: v.pack.key || pName, Tên_gói: pName, count: added, builtin: false });
      }
    }
  }

  if (merged.length === baseItems.length) {
    return { lib: baseLib, notes, packs, packOf, errors };
  }
  const lib = { ...baseLib, Từ_điều: merged };
  Object.defineProperty(lib, '_packOf', { value: packOf, enumerable: false });
  Object.defineProperty(lib, '_packs', { value: packs, enumerable: false });
  return { lib, notes, packs, packOf, errors };
}

function luckPackOf(lib, name) {
  if (lib && lib._packOf && typeof lib._packOf.get === 'function') return lib._packOf.get(name) || LUCK_BUILTIN_PACK;
  return LUCK_BUILTIN_PACK;
}

function getLuckPacks(baseLib, win) {
  const lib = getLuckLib(baseLib, win);
  if (lib && Array.isArray(lib._packs)) return lib._packs;
  const n = lib && Array.isArray(lib.Từ_điều) ? lib.Từ_điều.length : 0;
  return [{ key: LUCK_BUILTIN_PACK, Tên_gói: LUCK_BUILTIN_PACK, count: n, builtin: true }];
}

function getLuckLib(baseLib, win) {
  const W = luckHostWin(win);
  if (!baseLib) {
    return W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.lib === 'function' ? W.__DL_LUCK__.lib() : null;
  }
  if (W && W.__DL_LUCK__ && W.__DL_LUCK__._base === baseLib && typeof W.__DL_LUCK__.lib === 'function') {
    return W.__DL_LUCK__.lib();
  }
  const rows = readWorkshopLuckRows(W);
  if (!rows.length) return baseLib;
  return mergeWorkshopLuck(baseLib, rows).lib;
}

function getLuckNotes(baseNotes, win) {
  const W = luckHostWin(win);
  if (W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.notes === 'function') {
    return Object.assign({}, baseNotes || {}, W.__DL_LUCK__.notes());
  }
  return baseNotes || {};
}

/** 在主窗口挂载 __DL_LUCK__ 与 DLLuckRebuild()，监听 dl-workshop-changed 自动重算并派发 dl-luck-changed */
function installLuckRuntime(win, baseLib, baseNotes) {
  const W = luckHostWin(win);
  if (!W || !baseLib) return null;
  if (W.__DL_LUCK__ && typeof W.__DL_LUCK__.detach === 'function') {
    try { W.__DL_LUCK__.detach(); } catch (_) { /* ignore */ }
  }
  let state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
  function rebuild(opts) {
    state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
    if (!opts || opts.emit !== false) {
      try {
        const Ev = W.CustomEvent || W.Event;
        if (typeof W.dispatchEvent === 'function' && typeof Ev === 'function') {
          W.dispatchEvent(new Ev('dl-luck-changed'));
        }
      } catch (_) { /* ignore */ }
    }
    return state.lib;
  }
  const onWs = () => rebuild({ emit: true });
  try { if (typeof W.addEventListener === 'function') W.addEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
  const api = {
    _base: baseLib,
    rebuild,
    lib: () => state.lib,
    notes: () => state.notes,
    packs: () => state.packs,
    packOf: (name) => state.packOf.get(name) || LUCK_BUILTIN_PACK,
    errors: () => state.errors.slice(),
    validateItem: validateLuckItem,
    validatePack: validateLuckPack,
    detach() {
      try { if (typeof W.removeEventListener === 'function') W.removeEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
    },
  };
  W.__DL_LUCK__ = api;
  W.DLLuckRebuild = rebuild;
  return api;
}

const LUCK_MAPS = new WeakMap();
/** 名称 → 词条 */
function luckIndex(lib) {
  let m = LUCK_MAPS.get(lib);
  if (!m) { m = new Map(lib.Từ_điều.map((e) => [e.Tên, e])); LUCK_MAPS.set(lib, m); }
  return m;
}

/** 已选词条的计数：pos 正面、neg 厄运、各品阶、cap 正面名额 */
function luckCounts(lib, names) {
  const by = luckIndex(lib);
  const c = { pos: 0, neg: 0, Thải: 0, Kim: 0, Hồng: 0, Tử: 0, Hoàng: 0, Bạch: 0, Ách: 0, Tuyệt: 0 };
  for (const n of names) {
    const e = by.get(n);
    if (!e) continue;
    if (isLuckBad(e)) c.neg += 1; else c.pos += 1;
    c[e.Phẩm_giai] += 1;
  }
  c.cap = LUCK_OPEN.Cơ_sở + Math.min(c.neg, LUCK_OPEN['ách vận']);
  return c;
}

/** 和已选里哪一条互斥（双向查）；没有返回 null */
function luckClash(lib, names, e) {
  const by = luckIndex(lib);
  return names.find((n) => n !== e.Tên && ((e.Loại_trừ || []).includes(n) || ((by.get(n) || {}).Loại_trừ || []).includes(e.Tên))) || null;
}

/** 年龄型死劫（审查 A1）：年龄不明，或已到 N−1 岁，开局就会应验——这条不给选。返回原因或 null */
function luckAgeBlock(e, age) {
  const rule = e && e.Tử_kiếp && e.Tử_kiếp.Quy_tắc_kỳ_hạn;
  if (!rule || rule.Loại !== 'Tuổi') return null;
  if (age == null || !Number.isFinite(age)) return `Tử kiếp của từ điều này tính theo tuổi, hãy điền tuổi vào "Thân phận" trước`;
  if (age >= rule.Giá_trị - 1) return `Nhân vật chính đã ${age} tuổi, cách tử kiếp ${rule.Giá_trị} tuổi quá gần, khởi đầu sẽ ứng nghiệm ngay`;
  return null;
}

/** 点一下这条能不能选 / 放下。ctx = { type: 主角类型, age: 年龄|null }。返回 { ok, why, remove } */
function luckCheck(lib, names, name, ctx) {
  const e = luckIndex(lib).get(name);
  if (!e) return { ok: false, why: 'Trong kho từ điều không có điều này' };
  if (names.includes(name)) {
    if (isLuckBad(e)) {
      const c = luckCounts(lib, names);
      if (c.pos > c.cap - 1) return { ok: false, why: `Bỏ nó sẽ bớt một suất: hãy bỏ một từ điều chính diện trước (hiện tại ${c.pos}/${c.cap}）` };
    }
    return { ok: true, remove: true };
  }
  if (!luckFits(e, ctx.type)) return { ok: false, why: `Từ điều này chỉ dành cho${e.Áp_dụng.join('、')}` };
  const age = luckAgeBlock(e, ctx.age);
  if (age) return { ok: false, why: age };
  const cl = luckClash(lib, names, e);
  if (cl) return { ok: false, why: `Loại trừ với「${cl}」` };
  const c = luckCounts(lib, names);
  if (isLuckBad(e)) return c.neg >= LUCK_OPEN['ách vận'] ? { ok: false, why: `Từ điều vận rủi tối đa ${LUCK_OPEN['ách vận']} cái` } : { ok: true };
  if (c.pos >= c.cap) return { ok: false, why: c.neg < LUCK_OPEN['ách vận'] ? `Suất chính diện đã đầy (${c.pos}/${c.cap}). Gánh thêm một từ điều vận rủi là có thể thêm một suất` : `Suất chính diện đã đầy (${c.pos}/${c.cap}）` };
  if (e.Phẩm_giai === 'Thải' && c.Thải >= LUCK_OPEN.Thải) return { ok: false, why: `Bậc Thải khởi đầu tối đa ${LUCK_OPEN.Thải} cái` };
  if (e.Phẩm_giai === 'Kim' && c.Kim >= LUCK_OPEN.Kim) return { ok: false, why: `Bậc Kim khởi đầu tối đa ${LUCK_OPEN.Kim} cái` };
  return { ok: true };
}

/** 选上或放下；返回 { ok, why?, names: 新数组, added, entry } —— 不改传入的数组 */
function luckToggle(lib, names, name, ctx) {
  const r = luckCheck(lib, names, name, ctx);
  if (!r.ok) return { ok: false, why: r.why, names: names.slice() };
  const next = r.remove ? names.filter((n) => n !== name) : names.concat(name);
  return { ok: true, names: next, added: !r.remove, entry: luckIndex(lib).get(name) };
}

/** 听天由命（审查 Q5）：按主角类型过滤 → 勾了就先抽 1–2 个厄运 → 正面按品阶权重抽满名额；
 *  每一抽都过 luckCheck（互斥、彩 1 金 2、年龄型死劫）。rand 可传种子随机，测试用 */
function luckRandom(lib, ctx, withNeg, rand = Math.random, packFilter = null) {
  let names = [];
  const allowPack = typeof packFilter === 'function'
    ? packFilter
    : (packFilter && typeof packFilter.has === 'function')
      ? (e) => packFilter.has(luckPackOf(lib, e.Tên))
      : Array.isArray(packFilter)
        ? (e) => packFilter.includes(luckPackOf(lib, e.Tên))
        : null;
  const pool = lib.Từ_điều.filter((e) => luckFits(e, ctx.type) && (!allowPack || allowPack(e)));
  const okNow = (e) => !names.includes(e.Tên) && luckCheck(lib, names, e.Tên, ctx).ok;
  if (withNeg) {
    const k = 1 + Math.floor(rand() * 2);
    for (let i = 0; i < k; i++) {
      const cand = pool.filter((e) => isLuckBad(e) && okNow(e));
      if (!cand.length) break;
      names = names.concat(cand[Math.floor(rand() * cand.length)].Tên);
    }
  }
  for (let guard = 0; guard < 40; guard++) {
    const c = luckCounts(lib, names);
    if (c.pos >= c.cap) break;
    const cand = pool.filter((e) => !isLuckBad(e) && okNow(e));
    if (!cand.length) break;
    const tot = cand.reduce((s, e) => s + LUCK_WEIGHT[e.Phẩm_giai], 0);
    let r = rand() * tot;
    const e = cand.find((x) => (r -= LUCK_WEIGHT[x.Phẩm_giai]) <= 0) || cand[cand.length - 1];
    names = names.concat(e.Tên);
  }
  return names;
}

/** 落笔前整体核对（换了主角类型、改了年龄、读旧存档以后都可能不合规）。返回问题列表（字符串） */
function luckIssues(lib, names, ctx) {
  const by = luckIndex(lib), out = [];
  const seen = new Set();
  for (const n of names) {
    if (seen.has(n)) { out.push(`「${n}」đã chọn hai lần`); continue; }
    seen.add(n);
    const e = by.get(n);
    if (!e) { out.push(`「${n}」không còn trong kho từ điều nữa, hãy bỏ nó`); continue; }
    if (!luckFits(e, ctx.type)) out.push(`「${n}」chỉ dành cho${e.Áp_dụng.join('、')}, với loại Nhân vật chính hiện tại (${ctx.type}) không hợp, hãy bỏ nó`);
    const age = luckAgeBlock(e, ctx.age);
    if (age) out.push(`「${n}」：${age}`);
  }
  const known = [...seen].filter((n) => by.has(n));
  for (let i = 0; i < known.length; i++) {
    for (let j = i + 1; j < known.length; j++) {
      const a = by.get(known[i]), b = by.get(known[j]);
      if ((a.Loại_trừ || []).includes(b.Tên) || (b.Loại_trừ || []).includes(a.Tên)) out.push(`「${a.Tên}」và「${b.Tên}」loại trừ lẫn nhau, hãy bỏ một cái`);
    }
  }
  const c = luckCounts(lib, known);
  if (c.neg > LUCK_OPEN['ách vận']) out.push(`Từ điều vận rủi tối đa ${LUCK_OPEN['ách vận']} cái (hiện tại ${c.neg} 个）`);
  if (c.pos > c.cap) out.push(`Từ điều chính diện vượt quá số suất (${c.pos}/${c.cap}）`);
  if (c.Thải > LUCK_OPEN.Thải) out.push(`Bậc Thải khởi đầu tối đa ${LUCK_OPEN.Thải} cái`);
  if (c.Kim > LUCK_OPEN.Kim) out.push(`Bậc Kim khởi đầu tối đa ${LUCK_OPEN.Kim} cái`);
  return out;
}

/** 绝的死劫期限：年龄型 = 开局日 + (N − 年龄) 年（审查 A1）；开局后型 = 开局日 + N 天；没有期限规则返回 null。
 *  startKey 是日期键（规则.js 的 年*10000+月*100+日）；返回“斗罗历…年…月…日” */
function luckDeadline(e, startKey, age) {
  const rule = e && e.Tử_kiếp && e.Tử_kiếp.Quy_tắc_kỳ_hạn;
  if (!rule || startKey == null) return null;
  if (rule.Loại === 'Sau khi khởi đầu') return fmtDate(addDays(startKey, rule.Giá_trị));
  if (rule.Loại === 'Tuổi') {
    if (age == null || !Number.isFinite(age) || age >= rule.Giá_trị) return null;
    let k = startKey + (rule.Giá_trị - age) * 10000;
    if (keyOfDay(dayNo(k)) !== k) k -= 1; // 平年没有 2 月 29 日，落到 28 日
    return fmtDate(k);
  }
  return null;
}

/** 词条库里的一条 → 变量里的一条（来源“开局”）。倒计时交给 ZOD 算 */
function luckEntry(e, startKey, age) {
  const bad = isLuckBad(e);
  return {
    Phẩm_giai: e.Phẩm_giai, Phân_loại: e.Phân_loại, Hiệu_quả: e.Hiệu_quả, Cái_giá: e.Cái_giá || null, Trạng_thái: 'hiệu lực',
    Tấn_giai: !bad && e.Phẩm_giai !== 'Thải' && e.Tấn_giai ? { Điều_kiện: e.Tấn_giai.Điều_kiện, Tiến_độ: '', Tên_sau_tấn_giai: e.Tấn_giai.Tên_sau_tấn_giai || null, Hiệu_quả_sau_tấn_giai: e.Tấn_giai.Hiệu_quả_sau_tấn_giai } : null,
    Hoá_giải: bad && e.Hoá_giải ? { Điều_kiện: e.Hoá_giải.Điều_kiện } : null,
    Tử_kiếp: e.Phẩm_giai === 'Tuyệt' && e.Tử_kiếp ? { Điều_kiện: e.Tử_kiếp.Điều_kiện, Kiếp_triệu: 'chưa hiện', Kỳ_hạn: luckDeadline(e, startKey, age) } : null,
    Nguồn: 'khởi đầu', Ngày_nhận: startKey == null ? null : fmtDate(startKey),
  };
}

/** 开局写进 /主角/气运 的整块：词条按品阶排（彩→白→厄→绝），名称是键 */
function luckBlock(lib, names, startKey, age) {
  const by = luckIndex(lib);
  const list = [...new Set(names)].map((n) => by.get(n)).filter(Boolean)
    .map((e, i) => [e, i]).sort((a, b) => luckTierRank(a[0].Phẩm_giai) - luckTierRank(b[0].Phẩm_giai) || a[1] - b[1]).map(([e]) => e);
  return { Từ_điều: Object.fromEntries(list.map((e) => [e.Tên, luckEntry(e, startKey, age)])), Kết_cục: null };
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
const GF_REWARD_SOURCES = Object.freeze(['Điểm_danh', 'Rút Thăm', 'Cộng_điểm', 'Nhiệm_vụ', 'Lì_xì', 'Đánh_thuê', 'Suy_diễn', 'Diễn_đàn']);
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

/* 气运词条库：由 源码/build.py 从 气运金手指/gemini交付/气运/词条库.json 原样转来，勿手改（第一段审查通过，接线不改内容）。
 * 改词条去改 Gemini 那份，再跑一次 build.py。 */
const LUCK_LIB = {
 "Từ_điều": [
  {
   "Tên": "Vị diện chung linh",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thiên địa rủ lòng thương, hiểm cục tự có khí số vị diện âm thầm bảo hộ",
   "Hiệu_quả": "Mỗi bộ khi gặp tuyệt cảnh hoặc dị tượng có thể kích hoạt một lần vị diện chở che, thiên địa nguyên tố thiên vị tương trợ Nhân vật chính đỡ lấy một kích tuyệt sát cùng đại tầng thứ; bế quan phá cảnh hấp nạp nhân đôi, dễ dẫn động manh mối thần khảo (không trực tiếp nhận thần vị).",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Thiên Sát Cô Tinh",
    "Thần vẫn thiên phạt",
    "Túc địch đòi mạng"
   ],
   "Phong_vị": "Sơn hà hữu linh, thương thiên thiên vị một người cõi này."
  },
  {
   "Tên": "Thụy thú lâm thế",
   "Phẩm_giai": "Thải",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Điềm lành hội tụ thân mình, tẩm bổ bách thú và dẫn động khí số tiếp dẫn",
   "Hiệu_quả": "Tường thụy quanh thân nuôi dưỡng đồng tộc, hồn thú thân cận tu vi tăng vọt và tự nguyện hộ đạo; bản thân khi độ thiên kiếp lôi uy giảm mạnh, sau khi tạo lập nhân quả sâu sắc với cường giả có thể kích hoạt tiếp dẫn thuộc tính, khiến nội hàm đôi bên cùng tăng.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn",
    "Thiên kiếp tăng gấp bội",
    "Thiên Sát Cô Tinh"
   ],
   "Phong_vị": "Một thú gánh quốc vận, muôn rừng tắm kim huy."
  },
  {
   "Tên": "Chúng niệm quy tông",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Hàng ức triệu hương hỏa niệm lực hồi lưu, củng cố căn cơ thần vị",
   "Hiệu_quả": "Sự tôn kính cõi phàm có thể vượt giới ngưng tụ thành niệm lực chảy về, trong kịch chiến thần lực và thần thức hồi phục tăng vọt; thúc giục quyền bính thần vị tiêu hao giảm nửa, có thể mượn nguyện cầu của tín chúng cách giới hiển thánh bảo hộ một người, không vượt quá đại tầng thứ Thần giai hiện tại.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt",
    "Thần vị nứt vỡ",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Nơi chúng sinh khởi niệm, thần tọa vĩnh viễn không nghiêng đổ."
  },
  {
   "Tên": "Vạn kiếp bất ma",
   "Phẩm_giai": "Thải",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Gân cốt trăm phen tôi luyện không sụp đổ, chịu đựng phản phệ cực hạn mà không huỷ hoại",
   "Hiệu_quả": "Khi vượt hạn hút hoàn, dung hợp nhiều cốt, ngưng tụ song hồn hạch hoặc độ thiên kiếp, rủi ro nổ thể tẩu hỏa giảm xuống cực thấp; mỗi lần trọng thương khỏi hẳn thì thể phách và nội hàm hồn lực tinh tiến vĩnh viễn, đồng thời cực khó bị kịch độc băng hỏa phi thần cấp ăn mòn.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân thể hoàn phệ",
    "Độc mạch phản phệ",
    "Thân tàn chết yểu",
    "Võ hồn sụp vỡ"
   ],
   "Phong_vị": "Nghìn rèn luyện ngọc cốt, vạn kiếp thấy chân thân."
  },
  {
   "Tên": "Cơ duyên thiên thành",
   "Phẩm_giai": "Thải",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Hiểm địa ắt gặp kỳ ngộ, đi trước một bước đoạt được bí tàng",
   "Hiệu_quả": "Mỗi khi thăm dò bí cảnh, hiểm địa hoặc tiết điểm đại thế, ắt phát hiện thêm một cơ duyên ẩn giấu (tiên thảo, cổ tịch, manh mối hồn cốt hoặc kỳ tài), đi trước một bước nhìn thấu sơ hở bí bảo của kẻ khác; ngoại vật thu được đều khế hợp và tuân thủ mức trần.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Người khác chín chết tìm không thấy đường, dưới chân ngươi lại chính là cửa bí tàng."
  },
  {
   "Tên": "Nghịch mệnh tranh phong",
   "Phẩm_giai": "Thải",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chiến ý áp phục tuyệt cảnh, vượt cấp tử đấu mỗi lần đều có thể phá vỡ giới hạn",
   "Hiệu_quả": "Đối mặt cường địch cao giai cùng đại tầng thứ thì chiến ý trong trẻo, miễn dịch sợ hãi và quấy nhiễu tinh thần thông thường, điều kiện vượt cấp được phóng đại toàn diện; mỗi trận huyết chiến sinh tử có thể lâm trận ngộ ra phôi thai hồn kỹ tự sáng tạo hoặc làm lung lay một bình cảnh tu vi.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Thiên tiệm dù cao, vẫn dám đâm ra một kiếm."
  },
  {
   "Tên": "Hồng vận tề thiên",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tuyệt lộ thường hoá kỳ ngộ, chọn bảo thám bí luôn chiếm tiên cơ",
   "Hiệu_quả": "Khi đặt chân vào hiểm địa hoặc rơi vào tuyệt cảnh, cực dễ bất ngờ phát hiện manh mối động phủ cổ nhân, tàn tích bí cảnh hoặc khoáng mạch tiên thảo; khi đấu giá, rút thăm hoặc chọn bảo vật luôn có thể dựa vào trực giác chọn trúng thứ có giá trị cao nhất và khế hợp nhất với bản thân.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào kỳ ngộ viết lại ít nhất hai cục diện trọng đại của bộ này và vang danh đại lục",
    "Tên_sau_tấn_giai": "Khí vận sở chung",
    "Hiệu_quả_sau_tấn_giai": "Mỗi bộ khi chủ động thám bí hoặc bị cuốn vào đại thế đều có thể nhận được một lần kỳ duyên đổi cục diện, manh mối thần khảo và bí tàng gặp phải ắt lưu đường lui; dưới nguy cục cùng đại tầng thứ, môi trường thiên địa và thiên tượng ngẫu nhiên có thể ngầm giúp thoát hiểm một lần."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Nơi sơn cùng thuỷ kiệt, lại có tiên quang dẫn tiền trình."
  },
  {
   "Tên": "Tuyệt xứ phùng sinh",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tử cục tất lưu sinh môn, mỗi khi lâm vào cảnh nguy nan đều thoát chết trong gang tấc",
   "Hiệu_quả": "Khi gặp phải phục kích, vây sát hoặc hiểm tình mất khống chế chí mạng, mỗi bộ tối đa hai lần ắt nảy sinh biến cố bất ngờ (sụt lún đất, viện quân tình cờ tới hoặc chiêu của địch hơi lệch hướng), giúp Nhân vật chính giữ mạng thoát thân, nhưng khó ngăn được nghiền ép chính diện vượt đại tầng thứ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ba lần trong cảnh trọng thương hấp hối phản sát kình địch hoặc lật ngược thế cờ trong tuyệt cảnh",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Vào thời khắc hấp hối ắt kích hoạt một lần hồi quang tiềm năng và lực kéo sinh cơ, sát chiêu cùng đại tầng thứ khó làm mất mạng tại chỗ; sau khi trọng thương thoát hiểm thường nhờ họa được phúc ngộ ra tuyệt chiêu giữ mạng hoặc bắt gặp kỳ trân trị thương."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Cục diện thập tử vô sinh, luôn lưu lại cho ngươi một tia thiên quang."
  },
  {
   "Tên": "Thiên mệnh quy tâm",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Từ thân mang khí tượng lãnh tụ, dễ thu phục hào kiệt và thế lực đương thế ủng hộ",
   "Hiệu_quả": "Khi lập tông, lĩnh quân hoặc chiêu lãm kỳ tài, lòng cảnh giác ban đầu của đối phương giảm mạnh và dễ bị quy phục; thuộc hạ và đồng bạn đồng hành khi nhận hiệu lệnh của Nhân vật chính thì sĩ khí lẫn phối hợp đều tăng, tốc độ khuếch trương và lực ngưng tụ của thế lực xây dựng vượt xa người thường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thống lĩnh một phương thế lực đỉnh phong hoặc liên quân xoay chuyển thắng bại của đại chiến bộ này",
    "Tên_sau_tấn_giai": "Nhân hoàng khí tượng",
    "Hiệu_quả_sau_tấn_giai": "Ngọn cờ đại nghĩa hoặc thực lợi chỉ hướng, sức hiệu triệu xuyên thế lực nhân đôi; quyết chiến trong tuyệt cảnh có thể khiến chiến ý toàn quân ngưng tụ không tan, thậm chí khiến cường giả trung lập và Phong Hào Đấu La tản mác chủ động đầu phục nghe lệnh điều động."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Chúng bạn xa lánh",
    "Chúng nộ công địch"
   ],
   "Phong_vị": "Vung tay hô một tiếng, tự có phong vân theo bước."
  },
  {
   "Tên": "Võ hồn thông huyền",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Võ hồn ẩn sâu tiềm năng lột xác, dễ dẫn động thức tỉnh lần hai cùng cộng hưởng",
   "Hiệu_quả": "Khi tu luyện đến tiết điểm then chốt hoặc luyện hoá tiên thảo cao giai, hồn linh khế hợp, tăng mạnh cơ hội biến dị lành tính hoặc thức tỉnh lần hai của võ hồn; có cộng hưởng tự nhiên với võ hồn bổ khuyết lẫn nhau, giảm rõ rệt ngưỡng mài giũa kỹ năng dung hợp võ hồn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thúc đẩy một lần tiến hoá võ hồn hoặc sáng tạo thành công kỹ năng dung hợp võ hồn cao giai",
    "Tên_sau_tấn_giai": "Bản nguyên thông thần",
    "Hiệu_quả_sau_tấn_giai": "Nội hàm võ hồn viên dung không tì vết, hồn hoàn cao giai và hồn cốt khế hợp gần như hoàn mỹ; bảy hoàn võ hồn chân thân không bị suy yếu phản phệ, uy lực kỹ năng dung hợp võ hồn cao hơn một bậc so với tổ hợp thông thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Võ hồn sụp vỡ"
   ],
   "Phong_vị": "Phàm thai tàng chân long, chỉ đợi phong vân hoá uyên."
  },
  {
   "Tên": "Song hạch thiên thành",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Hồn lực tự thành khí xoáy, ngưng tụ song hồn hạch phản phệ giảm mạnh",
   "Hiệu_quả": "Vận chuyển hồn lực tự mang thế hút xoáy lốc, tu luyện giai đoạn trung thấp và hồi khí tăng tốc rõ rệt; khi xung kích Phong Hào và Cực Hạn Đấu La ngưng tụ đơn hồn hạch cùng song hồn hạch (âm dương bổ khuyết hoặc đồng vị cộng chấn), rủi ro nổ thể giảm mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ngưng tụ thành công song hồn hạch hoặc chín hoàn viên mãn củng cố biển hồn",
    "Tên_sau_tấn_giai": "Hỗn nguyên hồn hạch",
    "Hiệu_quả_sau_tấn_giai": "Song hồn hạch sinh sinh bất tức, chiến đấu lâu dài chỉ cần không chịu trọng thương mang tính huỷ diệt thì hồn lực gần như cuồn cuộn không dứt; thi triển hồn kỹ tiêu hao cao và lĩnh vực giảm một nửa gánh nặng, đồng thời có thể bình ổn chấn động hồn lực bất cứ lúc nào."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Phễu rò hồn lực"
   ],
   "Phong_vị": "Đan điền chuyển thương hải, một hơi nạp bát hoang."
  },
  {
   "Tên": "Hung thú chân thân",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thân chứa bá huyết hung thú viễn cổ, độ kiếp cùng hoá hình đều mang kỳ uy",
   "Hiệu_quả": "Dưới cùng niên hạn tu vi thì khí huyết, lân giáp và uy thế hồn thú kỹ vượt xa đồng tộc, đối mặt trực diện uy áp Phong Hào của nhân loại không hề khiếp sợ; khi độ thiên kiếp độ dẻo dai của thân thể thú tăng mạnh, sau khi hoá hình trùng tu vẫn lưu lại một luồng thú uy thái cổ và nội hàm thể phách.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Độ qua một lần thiên kiếp mười vạn năm bằng chính diện hoặc đánh bại cường giả đỉnh phong cùng giai",
    "Tên_sau_tấn_giai": "Thái cổ thú hoàng",
    "Hiệu_quả_sau_tấn_giai": "Cử thủ đầu túc tự mang thú áp thái cổ, hồn thú vạn năm thông thường trông thấy liền cúi đầu quy phục; bản mệnh thú kỹ và uy năng lĩnh vực tăng vọt, thân thể thú lành lại kinh người, khi độ đại kiếp sau này nội hàm sinh cơ càng dày."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn",
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Mười vạn năm huyết mạch chưa lạnh, một tiếng hú dài chấn động sơn lâm."
  },
  {
   "Tên": "Thần giáng vô ngại",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thấu hiểu sâu sắc trật tự hạ giới, hành tẩu phàm trần ít chịu bài xích từ vị diện",
   "Hiệu_quả": "Khi chân thân hạ giới hoặc chiếu ảnh cách giới, áp chế trật tự vị diện và truy cứu quy củ của Thần giới giảm đi rất nhiều, có thể ung dung thu liễm thần lực để can thiệp cục diện cõi phàm hơn; tổn hao của phân thân chiếu ảnh giảm mạnh, không dễ tan biến sớm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lặng lẽ viết lại đại thế một giới trong điều kiện chưa chạm đến tài quyết của Thần giới",
    "Tên_sau_tấn_giai": "Đạp trần thần tôn",
    "Hiệu_quả_sau_tấn_giai": "Ra vào cõi trần như giẫm đất bằng, vừa có thể thu liễm triệt để thần uy nhằm tránh né giám sát thông thường, lại vừa có thể dùng cái giá cực nhỏ để quy đổi thần lực thành vĩ lực có thể khống chế ở cõi phàm, dừng chân lâu dài nơi nhân gian mà không tổn hại bản nguyên."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt",
    "Thần vị nứt vỡ"
   ],
   "Phong_vị": "Ngự trị ngoài chín tầng trời, cũng có thể bước vào hồng trần."
  },
  {
   "Tên": "Thần khảo rủ lòng thương",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Khí tức phù hợp tàn ý cổ thần, cực kỳ dễ dẫn động thần khảo giai đoạn cao",
   "Hiệu_quả": "Khi bước vào nơi lưu dấu như di tích cổ thần, đảo bí mật hoặc triển lộ ý chí cực trí, cực dễ thu hút sự ưu ái của thần linh tiền bối và mở ra thần khảo cao giai; lĩnh ngộ chân ý đề khảo hạch nhanh hơn, tôi luyện khi vượt khảo hạch dày dặn hơn (không trực tiếp ban thần vị).",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Vượt qua liên tiếp ba mục thần khảo cao giai hoặc giành được sự công nhận sâu sắc từ thần khí",
    "Tên_sau_tấn_giai": "Thần tuyển chi tử",
    "Hiệu_quả_sau_tấn_giai": "Độ thân hoà với thần khảo cùng thần khí tăng trưởng cực nhanh, khi cận kề thất bại trong khảo hạch cấp mạt sát có thể nhận thêm một cơ hội chấn chỉnh; hồn hoàn thần ban hoặc hồi đáp thần khí nhận được luôn có thể bù đắp điểm yếu lớn nhất của bản thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Thần vẫn thiên phạt",
    "Tuyệt mệnh tử khế"
   ],
   "Phong_vị": "Chư thần rủ mắt vạn năm, duy chỉ có ngươi hưởng ứng lời triệu gọi mà đến."
  },
  {
   "Tên": "Dĩ chiến dưỡng đạo",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Càng đánh càng hăng, trong trận huyết chiến kỳ phùng đối thủ nhanh chóng phá cảnh",
   "Hiệu_quả": "Mỗi khi trải qua một trận thực chiến ngang tài ngang sức hoặc hơi ở thế hạ phong, độ ngưng thực của hồn lực và khả năng chưởng khống chiêu thức sau trận đấu tinh tiến vượt bậc, dễ làm lung lay bình cảnh trong lúc khổ chiến; chém giết cường độ cao liên tiếp không hề suy yếu, càng về sau mũi nhọn càng sắc bén.",
   "Cái_giá": "Khi an nhàn quá lâu và nhiều tháng liền không có thực chiến luận bàn, tiến cảnh tĩnh toạ bế quan sẽ chậm lại, tâm trạng dễ sinh nóng nảy bực dọc.",
   "Tấn_giai": {
    "Điều_kiện": "Lấy yếu thắng mạnh đánh bại từ mười kình địch thành danh trở lên trong cùng đại tầng thứ",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Khi bị thương trong chiến đấu chỉ cần chưa mất sức chiến đấu, khí thế và độ sắc bén của chiêu thức ngược lại tăng chứ không giảm, có thể nhanh chóng nhìn thấu chu kỳ chiêu thức và khe hở kết nối hồn kỹ của cường địch, cưỡng ép làm chín muồi tuyệt kỹ trong trận quyết chiến tuyệt vọng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Minh tưởng tịnh tâm"
   ],
   "Phong_vị": "Tĩnh thất không tu ra mũi nhọn thực sự, chỉ có huyết chiến mới chứng minh được đạo đồ."
  },
  {
   "Tên": "Khí đạo Thần Tượng",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Rèn đúc ám khí cùng hồn đạo khí điểm nhẹ liền thông, đúc thành khí dễ sinh linh tính",
   "Hiệu_quả": "Nghiên tập rèn đúc, ám khí, hồn đạo khí hoặc pháp trận đấu khải thu được hiệu quả gấp bội, sắc thái thành khí và độ dung hợp vượt xa người thường; khí vật bản mệnh do chính tay đúc thành hoặc ôn dưỡng cực dễ thông linh, khi xung kích rèn đúc cao giai không dễ nổ lò huỷ tài liệu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chính tay đúc thành một kiện khí vật tuyệt phẩm hoặc đấu khải cao tự chấn động đương thế",
    "Tên_sau_tấn_giai": "Tạo hoá thần công",
    "Hiệu_quả_sau_tấn_giai": "Ám khí, hồn đạo khí hoặc bộ phận đấu khải do bản thân luyện chế đều ngẫu nhiên tự nhiên mà thành, khi dẫn động nguyên tố chi kiếp tỷ lệ thành công tăng mạnh và ít làm hao tổn khí huyết; cầm khí vật tự chế đối địch có độ khế hợp đạt tới hoá cảnh."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Trăm rèn ngàn chuỳ rơi, sắt nguội cũng có hồn."
  },
  {
   "Tên": "Linh đài minh kính",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thức hải trong trẻo như gương, muôn vàn ảo mị khó xâm nhập và nhìn thấu hư vọng",
   "Hiệu_quả": "Biển tinh thần vững vàng không tì vết, xung kích tinh thần, ảo cảnh, mị hoặc cùng tà hồn ăn mòn cùng đại tầng thứ cực khó lay chuyển tâm thần; khi chu toàn với người khác sẽ đặc biệt nhạy bén với sự nguỵ trang, tốc độ giải mã cổ trận và ngưng tụ lĩnh vực tinh thần tăng gấp bội.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chính diện nhìn thấu lĩnh vực tinh thần của cường địch hoặc vạch trần thế cục ngầm đủ để lật đổ thế lực",
    "Tên_sau_tấn_giai": "Thái hư thần kính",
    "Hiệu_quả_sau_tấn_giai": "Phòng ngự tinh thần kiên cố không thể phá vỡ, có thể phản chấn dòm ngó tinh thần cùng giai và lập tức khoá chặt phương vị kẻ địch; khi đối quyết có thể dự phán quỹ đạo ra chiêu cùng sơ hở hồn kỹ của đối thủ trong chớp mắt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn",
    "Tà niệm đoạt xá"
   ],
   "Phong_vị": "Gương sáng soi đầm lạnh, vạn tà chẳng thể dời."
  },
  {
   "Tên": "Tiên thảo thánh thể",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Bách thảo thân cận, uống nuốt thiên tài địa bảo dược lực đều hoá thành nội hàm",
   "Hiệu_quả": "Khi nuốt tiên thảo, đan dược kỳ trân hoặc hấp nạp năng lượng thực vật quý hiếm không lo bài xích cuồng bạo, chuyển hoá dược lực gần như viên mãn lại còn củng cố căn cơ bồi bổ nguyên khí; khi tu luyện tại linh địa bí cảnh thì linh khí thiên địa hội tụ nhân đôi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Luyện hoá ít nhất ba cây tiên thảo hiếm thấy hoặc kỳ trân đỉnh phong và tiêu hoá viên mãn",
    "Tên_sau_tấn_giai": "Vạn mộc triều tông",
    "Hiệu_quả_sau_tấn_giai": "Hễ dùng kỳ trân đều có thể kích phát dược tính tiềm tàng, thúc giục thể phách và võ hồn lột xác tầng sâu; miễn dịch tự nhiên với mọi độc chướng cùng ký sinh của thực vật phàm tục, khi đến gần bí cảnh dược thảo tự có cảm ứng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Độc mạch phản phệ"
   ],
   "Phong_vị": "Cỏ cây vốn vô tình, lại vì ngọc cốt mà nở rộ."
  },
  {
   "Tên": "Vượt hạn thừa hoàn",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Kinh mạch kiên nhận phi thường, mức trần niên hạn hấp thu hồn hoàn tăng mạnh",
   "Hiệu_quả": "Khi hấp thu hồn hoàn thông thường, niên hạn chịu đựng an toàn cao hơn khoảng năm phần so với người thường cùng giai (như hoàn thứ nhất có thể đạt hơn sáu trăm năm, tăng dần theo hoàn), rủi ro xung kích vượt hạn bị nổ thể giảm mạnh, hồn kỹ hình thành càng ngưng thực.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên tiếp ba lần hấp thu thành công hồn hoàn vượt xa mức trần thông thường",
    "Tên_sau_tấn_giai": "Vạn hoàn quy tông",
    "Hiệu_quả_sau_tấn_giai": "Cực hạn chịu đựng khi hút hoàn và dung hợp hồn linh cao giai gần như nhân đôi, có thể thuần hoá thuộc tính hồn thú hơi có xung đột, đồng thời hồn hoàn hiện có sẽ chậm rãi tăng trưởng niên hạn theo sự tinh tiến tu vi của Nhân vật chính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân thể hoàn phệ",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Nơi người thường dừng bước, chính là lúc ta khởi trình."
  },
  {
   "Tên": "Hồn cốt duyên thâm",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Săn hồn thám bí dễ gặp kỳ cốt, dung hợp suôn sẻ trưởng thành nhanh hơn",
   "Hiệu_quả": "Khi đánh bại hồn thú bậc cao hoặc thám hiểm di tích cường giả cổ xưa, tỷ lệ rơi ra hồn cốt và ngoại phụ hồn cốt vượt xa người thường, lại càng dễ tương thích thuộc tính võ hồn bản thân; bài xích khi dung hợp cốt cực yếu, trưởng thành nhanh hơn (vẫn giữ quy tắc duy nhất cho bảy bộ vị).",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Gom đủ ít nhất ba khối hồn cốt niên hạn cao hoặc một khối ngoại phụ hồn cốt",
    "Tên_sau_tấn_giai": "Thần Cốt Thiên Thành",
    "Hiệu_quả_sau_tấn_giai": "Nhiều khối hồn cốt trong cơ thể nảy sinh cộng hưởng ẩn, khi phối hợp kích hoạt hồn cốt kỹ thì tiêu hao hồn lực giảm mạnh mà uy lực lại tăng lẫn nhau, mức trần trưởng thành của hồn cốt theo tu vi chủ nhân được mở rộng đáng kể."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Vạn phần không một cốt, lại từ nép vào lòng."
  },
  {
   "Tên": "Lĩnh vực tiên giác",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thấu suốt vận luật lĩnh vực, sớm có thể chạm tới ngưỡng cửa lĩnh vực",
   "Hiệu_quả": "Khi rơi vào lĩnh vực của phe địch, biên độ bị áp chế giảm nửa, có thể nhanh chóng nắm rõ sơ hở vận hành lĩnh vực của đối phương; bản thân trong cơ duyên, hồn hoàn bậc cao hoặc thử luyện cực dễ ngộ ra lĩnh vực thiên phú hoặc sớm thúc đẩy hình thành phôi thai lĩnh vực.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trực diện đánh phá một lĩnh vực cấp bậc Phong Hào và tu thành lĩnh vực hoàn chỉnh của bản thân",
    "Tên_sau_tấn_giai": "Vạn Vực Độc Tôn",
    "Hiệu_quả_sau_tấn_giai": "Lĩnh vực bản thân triển khai mau lẹ và mượn sâu địa lợi môi trường, khi va chạm với lĩnh vực cùng bậc tự nhiên chiếm ưu thế, chuyển đổi giữa song lĩnh vực hoặc giữa lĩnh vực và hồn kỹ gần như không để lại kẽ hở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Một niệm mở giới vực, trời đất vào lòng tay."
  },
  {
   "Tên": "Áp_chế_huyết_mạch",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thân chứa uy áp huyết mạch thượng vị, trấn nhiếp thú võ hồn và hồn thú cùng nguồn",
   "Hiệu_quả": "Khi đối địch với thú võ hồn hạ vị cùng nguồn hoặc hồn thú bậc thấp, có thể phóng thích uy áp huyết mạch vô hình khiến hồn lực đối phương vận chuyển trì trệ, uy năng chiêu thức giảm sút một hai phần; khi đối mặt với phản áp huyết mạch bậc cao cũng có thể giữ vững khí huyết không tan vỡ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trong giao phong trực diện, dùng uy thế huyết mạch áp phục ba thú võ hồn đỉnh phong hoặc hung thú",
    "Tên_sau_tấn_giai": "Hoàng Huyết Trấn Thế",
    "Hiệu_quả_sau_tấn_giai": "Uy áp huyết mạch có thể hoá thành trường khí thế thực chất, đè nặng lên Hồn Sư và hồn thú cùng nguồn đồng thời đánh tan quấy nhiễu tinh thần thông thường, khi nguy cấp có thể dẫn động khí huyết sôi trào để nâng cao chiến lực thể phách trong thời gian ngắn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Huyết mạch có tôn ti, thấy hoàng sao dám không cúi đầu."
  },
  {
   "Tên": "Đại khí vãn thành",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Nửa chặng đầu tích luỹ dày dặn bộc phát dồn dập, bước vào cấp cao phá cảnh tựa triều dâng",
   "Hiệu_quả": "Trước cấp 50 (hoặc tu vi vạn năm) tu luyện không quá kinh diễm nhưng nền tảng kỳ lạ vững chắc; sau khi vượt qua ranh giới trung giai, lúc xung kích chân thân cấp 70, Phong Hào cấp 90 và ranh giới cấp 95 thì ngộ tính tăng vọt, hiếm khi bị kẹt chết bình cảnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Bước vào Phong Hào cấp 90 hoặc vượt qua đại hạn mười vạn năm và nền tảng viên mãn",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Mỗi cấp trên cấp 95 thời gian ngộ tính rút ngắn hơn phân nửa so với người thường, nội hàm hồn lực hùng hậu miên trường, trong trận chiến giằng co cùng cấp thì sức bền bỉ và mức trần bộc phát đều vững vàng đè đầu cường địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sớm khôn sớm gãy"
   ],
   "Phong_vị": "Chợp cánh mười năm không ai hỏi, một sớm xé mây thiên hạ kinh."
  },
  {
   "Tên": "Dĩ sát chứng đạo",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Sát khí ngưng tụ không tan, máu lửa trăm trận tôi luyện sát ý băng lãnh",
   "Hiệu_quả": "Sau khi trảm sát cường địch hoặc trải qua chém giết thảm liệt, sát khí không làm xói mòn lý trí mà ngược lại ngưng tụ thành mũi nhọn thực chất; chiến đấu giải phóng sát ý có thể chấn nhiếp địch yếu, làm suy yếu phản ứng của chúng, lại cực dễ nhờ thử luyện sát phạt tu thành lĩnh vực sát khí hoặc tuyệt kỹ.",
   "Cái_giá": "Hằng ngày nơi chân mày tự mang hàn ý lẫm liệt, bách tính và phái chính nghĩa ôn hoà khi mới gặp dễ sinh lòng sợ hãi phòng bị.",
   "Tấn_giai": {
    "Điều_kiện": "Trải qua trăm trận chiến không đánh mất bản tâm và tự tay hạ sát một túc địch cùng giai",
    "Tên_sau_tấn_giai": "Tu La Kiếm Tâm",
    "Hiệu_quả_sau_tấn_giai": "Sát ý thu phát tuỳ tâm, thu liễm hơi thở như người thường, bộc phát có thể khiến đối thủ cùng giai tâm thần rung chuyển, khởi chiêu hồn kỹ chậm nửa nhịp, đồng thời miễn dịch xâm thực tâm trí dạng cuồng bạo khát máu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Mặt mày hiền lành",
    "Thân hoà hồn thú",
    "Mèo chó thân cận"
   ],
   "Phong_vị": "Sát khí nhập cốt không nhập ma, mũi kiếm chỉ đâu đều hoá sương lạnh."
  },
  {
   "Tên": "Đào hoa chiếu mệnh",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Phong nghi xuất chúng trần duyên sâu nặng, dễ kết túc duyên cùng tuấn kiệt đương thế",
   "Hiệu_quả": "Khi kết giao sâu sắc với nhân vật xuất chúng về dung mạo, tài tình hoặc địa vị, đối phương tự nhiên dễ sinh thiện cảm và tò mò, lực cản tăng trưởng tình ý giảm mạnh; lúc nguy nan thường có người ái mộ Nhân vật chính ngầm báo tin, tặng bảo vật hoặc ra mặt dàn xếp.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Cùng ít nhất hai nhân vật hạt nhân đương thời kết giao tình ý sâu nặng thề nguyền sinh tử",
    "Tên_sau_tấn_giai": "Hồng Trần Tuyệt Luyến",
    "Hiệu_quả_sau_tấn_giai": "Vai kề vai tác chiến cùng người có tình ý sâu đậm thì tâm ý tương thông, độ khế hợp của kỹ năng dung hợp võ hồn và đòn phối hợp tăng vọt; khi Nhân vật chính gặp hiểm nguy, người thân cận bên cạnh luôn có thể lập tức sinh ra cảm ứng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Tình kiếp phệ tâm"
   ],
   "Phong_vị": "Một thoáng say lòng thì dễ, cùng bước đến bạc đầu mới khó, vậy mà ngươi vẹn cả đôi đường."
  },
  {
   "Tên": "Vạn thú cộng tôn",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Bẩm sinh mang uy nghi vương giả chốn sơn lâm, bách thú nghe lệnh không xâm phạm lãnh địa",
   "Hiệu_quả": "Khi ở nơi hồn thú tụ cư, ngoại trừ túc địch, hồn thú thông thường dưới vạn năm tuyệt đối không chủ động quấy nhiễu, lại có thể sai khiến hồn thú bậc trung và thấp cảnh giới, dò đường hoặc cản bước truy binh; lúc nguy cấp có thể triệu hoán tộc quần xung quanh trợ chiến trong thời gian ngắn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thống ngự một phương lãnh địa hồn thú và trực diện đánh tan đội ngũ săn hồn Phong Hào của nhân loại",
    "Tên_sau_tấn_giai": "Bách Thú Chi Vương",
    "Hiệu_quả_sau_tấn_giai": "Uy danh vang xa khắp núi rừng hoặc hải vực, ngay cả hồn thú vạn năm bậc cao cũng sẵn lòng phụng mệnh nghe điều động, mọi động tĩnh trong lãnh địa thu trọn vào tai mắt, khi bị cường địch vây quét có thể dẫn động thú triều quy mô nhỏ để đột phá vòng vây."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn"
   ],
   "Phong_vị": "Rừng sâu muôn thú đều cúi đầu, chốn này ai dám động đao binh."
  },
  {
   "Tên": "Kiếp lôi đoán cốt",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Dẫn lôi đình thiên kiếp tẩy luyện gân cốt, hoá tử kiếp thành đại tạo hoá",
   "Hiệu_quả": "Khi đối mặt công thế thuộc tính lôi hoặc vượt thiên kiếp tu vi, năng lực chống chịu sát thương vượt xa đồng tộc, càng có thể nuốt dẫn lôi đình tàn dư để tôi luyện gân cốt; mỗi lần gắng gượng đỡ đòn sét đánh hoặc sau khi độ kiếp, niên hạn tu vi tăng vọt thêm và thể xác càng mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Gắng gượng đỡ một lần thiên kiếp hoàn chỉnh hoặc tuyệt kỹ Phong Hào thuộc tính lôi mà không ngã",
    "Tên_sau_tấn_giai": "Lôi Kiếp Hoá Long",
    "Hiệu_quả_sau_tấn_giai": "Công thế tự mang một tia lôi vận phá ma của thiên kiếp, có thêm lực xuyên thấu đối với hồn kỹ phòng ngự và lĩnh vực; về sau khi đón nhận đại kiếp tiếp theo càng có thể dẫn lôi tôi luyện hồn, khiến tu vi liên tục vượt bậc thang."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên kiếp tăng gấp bội",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Thiên lôi vốn muốn đoạt mạng ta, lại thay thân ta đúc vảy vàng."
  },
  {
   "Tên": "Quyền bính dư vận",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Quyền bính thần vị lưu vết miên man, ban phước cùng phong ấn lập ra khó tiêu tán",
   "Hiệu_quả": "Sau khi vận dụng quyền bính thần vị để giáng xuống ban phước, phong ấn hoặc cải tạo một vùng địa giới, thời hạn hiệu lực và phạm vi nhân đôi; thần khế và ấn ký đã lập cực khó bị ngoại lực cấp phi Thần Vương xoá bỏ, lại có thể tuỳ thời mượn ấn ký cách không cảm ứng dị động.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Để lại nơi phàm trần một nơi thần tích hoặc đạo thống trải qua năm tháng mà không suy tàn",
    "Tên_sau_tấn_giai": "Thần Trạch Vạn Cổ",
    "Hiệu_quả_sau_tấn_giai": "Di trạch quyền bính có thể hoá thành giới vực thường trú, che chở tín chúng cùng thân quyến khỏi tà tuế xâm nhiễu; Nhân vật chính khi giao chiến trong phạm vi thần tích của bản thân, thần lực hồi lưu nhanh hơn và uy năng quyền bính tăng thêm một phần."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ",
    "Thần vẫn thiên phạt"
   ],
   "Phong_vị": "Thần bước dẫu đi xa, dư uy trấn sơn hà."
  },
  {
   "Tên": "Thần trang tự dựng",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần trang thần khí cùng thần thức tương dung, chịu tổn hại tự lành và dần sinh diệu dụng",
   "Hiệu_quả": "Sau khi thần khí mang theo, thần trang hoặc đấu khải chữ cao bị tổn hại trong kịch chiến, đặt vào thần thức ôn dưỡng vài ngày là có thể tự hồi phục, không cần bôn ba khắp nơi tìm kiếm kỳ tài; ôn dưỡng trường kỳ còn có thể tiếp tục kéo tăng độ thân hoà và kích phát vi hiệu thủ hộ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy thần thức ôn dưỡng một kiện thần trang hoặc thần khí đến mức hoàn toàn viên dung",
    "Tên_sau_tấn_giai": "Thần Binh Hoá Nhất",
    "Hiệu_quả_sau_tấn_giai": "Thần khí thần trang sai khiến như cánh tay chỉ ngón, triệu hoán chuyển đổi gần như tức thời mà tiêu hao giảm mạnh, lúc giao chiến có thể thay bản thể chia sẻ một lần phản chấn từ đòn nặng cùng giai, bảo đảm hạt nhân thần khu vô sự."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ"
   ],
   "Phong_vị": "Thần thức ngày đêm dưỡng, giáp vàng tự có linh."
  },
  {
   "Tên": "Nhiên huyết phần khu",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Tuyệt cảnh chủ động thiêu đốt huyết mạch đổi lấy lực lượng, bộc phát chiến lực kinh thế trong thời gian ngắn",
   "Hiệu_quả": "Khi rơi vào tử đấu sinh tử có thể chủ động thiêu đốt khí huyết, trong vài nhịp thở đến một tuần hương tiếp theo hồn lực bộc phát, sức mạnh tốc độ đột ngột tăng vọt một bậc (kích hoạt trạng thái bộc phát mạnh mẽ), đủ để cưỡng ép một đòn định thắng bại trong hiểm cục cùng tầng thứ lớn.",
   "Cái_giá": "Sau trận chiến khí huyết hao hụt, suy yếu liên tục ba đến năm ngày, trong thời gian đó rơi vào hạn chế suy yếu và hồn lực hồi lưu giảm mạnh.",
   "Tấn_giai": {
    "Điều_kiện": "Nhờ bộc phát đốt máu ba lần nghịch trảm cường địch mà không để lại nội thương vĩnh viễn",
    "Tên_sau_tấn_giai": "Dục Huyết Tu La",
    "Hiệu_quả_sau_tấn_giai": "Thời hạn bộc phát đốt máu kéo dài và sự suy yếu sau trận chiến giảm mạnh, trong thời gian đốt máu miễn dịch cảm giác đau thông thường cùng khống chế làm chậm, lại có thể cưỡng ép phá tung một lần hồn kỹ dạng cấm cố cùng giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu",
    "Hỏa hầu lão luyện"
   ],
   "Phong_vị": "Thà làm ngọn lửa thiêu thân ba nhịp thở, chẳng làm kẻ luồn cúi sống tạm dưới thềm."
  },
  {
   "Tên": "Danh sư dẫn đường",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Quý nhân duyên sâu, lầm đường thường gặp cao nhân ẩn thế tận tình chỉ điểm",
   "Hiệu_quả": "Khi rơi vào bình cảnh tu vi, khốn cảnh võ hồn hoặc lưu lạc tha hương, cực dễ tình cờ gặp gỡ và được Phong Hào Đấu La ẩn thế, thái đấu học viện hoặc truyền nhân tuyệt học thưởng thức, không chỉ sẵn lòng chỉ điểm bí quyết tu hành, lúc nguy cấp cũng có thể ra mặt che chở đôi phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhận được chân truyền của ít nhất hai cao nhân ẩn thế và trò giỏi hơn thầy",
    "Tên_sau_tấn_giai": "Tân Hỏa Truyền Nhân",
    "Hiệu_quả_sau_tấn_giai": "Cực dễ được chuẩn thuận xem bí tàng hạt nhân của tông môn hoặc học viện đỉnh phong, nghiên tập hồn kỹ tự sáng tạo, bí pháp cùng lý luận bậc cao đạt hiệu quả gấp bội, hành tẩu thiên hạ tự mang thể diện sư môn tôn kính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Ngựa thiên lý thường có, chỉ riêng ngươi từng bước gặp Bá Nhạc."
  },
  {
   "Tên": "Tinh thần hải khoát",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thức hải bao la hùng hậu, gánh vác hồn linh và thần thức lột xác cực nhanh",
   "Hiệu_quả": "Tốc độ tu luyện tinh thần lực tăng rõ rệt, dung lượng dung nạp hồn linh bậc cao, hồn cốt hệ tinh thần và chống cự dò xét tinh thần vượt xa Hồn Sư cùng tu vi; uy áp tinh thần cùng giai dày dặn hơn, cực khó bị cường địch hệ tinh thần chấn thương thức hải.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tinh thần lực bước vào cấp bậc Phong Hào hoặc Linh Vực cảnh đồng thời dùng uy áp nhiếp phục kẻ cùng giai",
    "Tên_sau_tấn_giai": "Thương Minh Thức Hải",
    "Hiệu_quả_sau_tấn_giai": "Thức hải mênh mông vô bờ, có thể phân tâm điều khiển tỉ mỉ nhiều món khí vật hoặc song song thi pháp nhiều hồn kỹ, khi tiến tới Thần Nguyên cảnh hoặc linh thức hoá thần thì rào cản suy giảm rất nhiều."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn",
    "Tà niệm đoạt xá"
   ],
   "Phong_vị": "Một niệm thu thương minh, thức hải rộng tựa trời."
  },
  {
   "Tên": "Cơ quan toán tận",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thành phủ mưu lược thâm trầm, giỏi bố trí ám cục mượn thế chế hành quần hùng",
   "Hiệu_quả": "Khi trù tính mai phục, dụ địch thâm nhập hoặc chu toàn giữa hoàng thất và tông môn, luôn có thể nhìn thấu ẩn hoạ từ sớm và chuẩn bị sẵn hậu chiêu; bố cục tạo thế thường có thể lấy lợi thế yếu lay chuyển các thế lực lớn tiêu hao lẫn nhau, mượn đao phá cục mà không vướng nhân quả.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Không dựa vào vũ lực nghiền ép, chỉ dựa vào mưu lược làm tan rã một đại cục của cường địch",
    "Tên_sau_tấn_giai": "Chấp Kỳ Thiên Hạ",
    "Hiệu_quả_sau_tấn_giai": "Động sát điểm yếu lòng người và lợi hại thế lực như xem vân lòng bàn tay, mỗi lần hạ cờ đều có thể ép đối thủ vào tử địa tiến thoái lưỡng nan; khi đối mặt với âm mưu liên hoàn của người khác cũng cực khó bị che mắt hoàn toàn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Thiên hạ đều là bàn cờ, chúng sinh đa phần bước đi trong toan tính."
  },
  {
   "Tên": "Thương hải thông thần",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giám bảo sinh tài thuận buồm xuôi gió, lấy tài lực hùng hậu đòn bẩy tài nguyên",
   "Hiệu_quả": "Trực giác về giá cả kỳ trân, kim loại hiếm và hồn cốt cực chuẩn, thường nhặt nhạnh được thần tài bị bỏ sót tại chợ đen và hội đấu giá; mạng lưới thương mại qua tay lợi nhuận dồi dào, gom góp tài nguyên tu luyện, chế tạo khí vật cùng mua chuộc tình báo tuyệt mật chưa từng thiếu trước hụt sau.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào tài phú và mạch buôn bán thao túng mạch máu tài nguyên chiến lược của một thành hoặc một tông",
    "Tên_sau_tấn_giai": "Phú Khả Địch Quốc",
    "Hiệu_quả_sau_tấn_giai": "Lưới buôn bán trải khắp yếu địa đại lục, bất kỳ kỳ dược, kim loại hiếm cùng tình báo tuyệt mật nào cũng có thể chi tiền mở đường mua được, càng có thể dựa vào tài lực tài trợ thế lực đỉnh phong hoặc mời mọc cường giả ra tay."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Nơi dòng vàng chảy tới, kỳ trân tự gõ cửa."
  },
  {
   "Tên": "Mượn thế hoá lực",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Chiêu thức viên chuyển như nước, giỏi hoá giải man lực và dẫn chiêu đối phương phản phệ",
   "Hiệu_quả": "Khi đối mặt với đòn tấn công mãnh liệt hoặc binh khí nặng nện xuống, có thể dỡ bỏ chính xác hơn ba phần xung kích và thuận thế dẫn trệch chiêu địch; trong giao tranh liên miên mỗi khi hoá giải một đòn nặng, độ chuẩn xác và xuyên thấu của đòn phản kích tiếp theo của bản thân sẽ theo đó dâng cao.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy nhu thắng cương trực diện đánh bại kình địch hệ cường công cao hơn từ một hoàn trở lên",
    "Tên_sau_tấn_giai": "Tứ Lượng Bạt Thiên Cân",
    "Hiệu_quả_sau_tấn_giai": "Triệt lực phản kích xuất thần nhập hoá, thậm chí có thể làm chệch hướng hồn kỹ tầm xa hoặc tia xạ cùng giai dội ngược lại trận địa địch, khiến kình địch cường công ném chuột sợ vỡ bình, càng đánh càng quẫn bách."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Mặc ngươi ngàn cân lực, vào thái cực của ta đều hoá thành gió."
  },
  {
   "Tên": "Tiềm Ảnh vô tung",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thu liễm khí tức ẩn giấu hình tích bẩm sinh, tiềm phục do thám cùng trốn chạy đáng xưng tuyệt kỹ",
   "Hiệu_quả": "Chủ động thu liễm hồn lực và sát khí, cường giả cùng đại Tầng thứ cao hơn một hai tiểu giai cũng khó phát giác tung tích; mượn bóng râm cỏ cây hoặc đám đông thoát thân cực khó bị Khoá truy tung, tập kích bất ngờ trong bóng tối đòn đầu tiên tất mang ưu thế phá phòng xuất kỳ bất ý.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lẻn vào trọng địa Hạt nhân rồi toàn thân trở lui ngay dưới mí mắt cường địch cấp Phong Hào hoặc cùng giai",
    "Tên_sau_tấn_giai": "Vô Ảnh Vô Tướng",
    "Hiệu_quả_sau_tấn_giai": "Thân hình khí tức hoà làm một thể với môi trường, quét Tinh thần và pháp trận cảnh giới thông thường khó mà gióng lên cảnh báo; thoát chiến vài nhịp thở liền có thể xoá sạch hành tích, mẫn công đỉnh tiêm cũng khó truy tìm hướng đi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Muôn sao vây trăng"
   ],
   "Phong_vị": "Đến không Ảnh, đi không bụi, chỉ để lại tàn ảnh kinh động địch hồn."
  },
  {
   "Tên": "Hoá hình ẩn tức",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Hoá hình trùng tu thú khí thu liễm hết, khó bị Phong Hào Đấu La liếc mắt nhìn thấu",
   "Hiệu_quả": "Hồn thú hoá hình hành tẩu nhân thế, Phong Hào Đấu La thông thường nếu không áp sát điều tra sâu cực khó phát giác chân thân hồn thú; giai đoạn trùng tu tự ngưng tụ hồn hoàn có nội hàm dày hơn, đồng thời không dễ kích hoạt cảnh giác bản năng của kẻ săn hồn nhân loại.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Bình an đột phá thất hoàn kỳ thành thục dưới Trạng thái hoá hình mà chưa từng bại lộ chân thân",
    "Tên_sau_tấn_giai": "Nhân Thú Vô Gian",
    "Hiệu_quả_sau_tấn_giai": "Trừ Cực Hạn Đấu La cầm bí bảo áp sát điều tra nghiệm chứng hoặc thần linh ra, thế gian không ai có thể phân biệt Xuất thân hồn thú; khi trùng tu gần tới kỳ hoá thần cấp 90 có thể gọi về trước một phần nội hàm bản thể."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Trút sạch vảy lông vào hồng trần, ai hay chúa sơn lâm thuở cũ."
  },
  {
   "Tên": "Thú vực thiên thành",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thân khế hợp địa lợi non sông nguyên bản, tác chiến sân nhà uy thế tăng mạnh",
   "Hiệu_quả": "Khi ở trong môi trường nguyên sinh phù hợp Thuộc tính của bản thân (rừng rậm, Cực Bắc, biển sâu, núi lửa...), hồi phục hồn lực và tốc độ tăng mạnh, uy lực kỹ năng hồn thú bản mệnh tăng khoảng hai phần mười, đồng thời dễ chạm tới ngưỡng cửa Lĩnh vực hồn thú sớm hơn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đánh lui hoặc chém giết một cường địch cấp Phong Hào xông bừa vào lãnh địa tại sân nhà nguyên sinh",
    "Tên_sau_tấn_giai": "Thương Hải Tang Điền",
    "Hiệu_quả_sau_tấn_giai": "Có thể dẫn dắt nguyên khí địa mạch vi điều môi trường cục bộ trong phạm vi trăm trượng, dẫu rời khỏi sào huyệt nguyên sinh tác chiến cũng có thể tạo ra sân nhà suy yếu có lợi cho bản thân giữa hư không."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Một cỏ một cây đều là tay ta, ngàn dặm sơn hà làm khiên cho ta."
  },
  {
   "Tên": "Thần thức đỗng vi",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần thức ngưng tơ ẩn mật thăm dò, không dễ chọc giận cường giả đồng giai",
   "Hiệu_quả": "Thần thức trinh sát tầm xa tinh tế không tiếng động, thần linh hoặc chuẩn thần cùng giai cực khó phát giác bị nhìn trộm mà coi là khiêu khích; cực kỳ nhạy bén với khe nứt không gian, sát trận ẩn giấu và Thân phận ngụy trang có chút bất thường nhỏ nhặt, thường đi trước một bước đề phòng ám toán.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào Thần thức bí mật điều tra để Hoá giải trước một lần mai phục tuyệt sát do cường địch cùng giai bố trí",
    "Tên_sau_tấn_giai": "Minh Sát Thu Hào",
    "Hiệu_quả_sau_tấn_giai": "Thần thức như tơ xuyên qua trùng trùng che đậy, vừa có thể Khoá chuẩn xác nhược điểm và thực hư hồn hạch của địch phương, lại càng có thể truyền tin không tiếng động từ ngoài trăm dặm mà không bị người khác nghe lén."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Tơ vương phất ngàn dặm, lặng lẽ thấy chân chương."
  },
  {
   "Tên": "Bách độc bất xâm",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Kinh mạch kỳ dị, kịch độc mê yên phàm tục khó có thể tổn thương đến phế phủ",
   "Hiệu_quả": "Khi gặp phải kịch độc phi thần cấp, khói mê, dược tề gây tê hoặc hồn kỹ hệ độc, độc hiệu giảm mạnh đồng thời dễ tự bức ra ngoài; hằng ngày tiếp xúc cỏ độc hoặc luyện chế độc khí không làm tổn thương chính mình, thậm chí có thể mượn vi độc để tôi luyện Khí huyết.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nuốt vào hoặc gượng chống một loại kịch độc cấp Phong Hào và luyện hoá thành công cho bản thân sử dụng",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Độc chí mạng nơi phàm tục ngược lại thành thuốc bổ, khi trúng kịch độc không những không bị thương, mà còn có thể tạm thời bám tàn độc vào hồn kỹ hoặc khí vật của bản thân để đáp lễ Đối thủ, khiến Phong Hào Đấu La hệ độc bó tay hết cách."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ"
   ],
   "Phong_vị": "Rượu độc vào họng như sương mai, ngũ độc thấy ta tự tiêu tan."
  },
  {
   "Tên": "Trời sinh thần lực",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Gân cốt trầm hùng, chưa vận hồn lực cũng có vĩ lực nứt đá sạt núi",
   "Hiệu_quả": "Khí lực thuần túy và bộc phát của nhục thân vượt xa cùng giai, khi cận chiến chém giết, vung đại khí hoặc ngạnh kháng Hồn Sư cường công đều vững vàng chiếm thượng phong; dù rơi vào cảnh cạn hồn lực hoặc bị cấm kỹ, vẫn có thể dựa vào man lực xé toạc lỗ hổng huyết chiến đột vây.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Không dựa vào tăng phúc hồn kỹ, chỉ bằng khí lực nhục thân chính diện áp đảo Hồn Sư cường công cao hơn một hoàn",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Giơ tay nhấc chân ngầm giấu kình lực vỡ nát ngàn cân, hộ thể hồn lực tráo và giáp cứng thông thường khó lòng đỡ nổi, vật lộn cận chiến có thể trực tiếp chấn tán hồn kỹ cường công đang tụ lực của Đối thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Một lực hàng thập hội, vạn khéo khó địch nổi ngàn cân thực thụ."
  },
  {
   "Tên": "Hồn kỹ tinh vi",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Hồn kỹ thu phát cực chuẩn, tiết kiệm lực tăng hiệu quả lại giỏi phân tâm biến hoá",
   "Hiệu_quả": "Khi thi triển hồn kỹ, tiêu hao hồn lực giảm khoảng hai phần mười, thời gian ra chiêu ngắn hơn và có thể vi điều quỹ đạo giữa chừng; nghiên tập phân tâm khống chế, liên kết hồn kỹ và hồn kỹ tự sáng tạo Tiến triển thần tốc, trong thực chiến cực ít khi hao phí hồn lực dư thừa.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trong quyết đấu chính thức sáng tạo ra và thi triển thành công một chiêu hồn kỹ tự sáng tạo khiến cùng giai kinh diễm",
    "Tên_sau_tấn_giai": "Kỹ Cận Hồ Đạo",
    "Hiệu_quả_sau_tấn_giai": "Có thể hoà trộn hai chiêu hồn kỹ hoàn thấp không tiếng động phát ra tức thì, đánh ra kỳ hiệu hỗn hợp bất ngờ; hồn kỹ hồn hoàn Niên hạn thấp sau khi được phân rã tinh vi, tới giai đoạn Phong Hào vẫn vô cùng thực dụng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Phễu rò hồn lực"
   ],
   "Phong_vị": "Trong từng li từng tí thấy càn khôn, một phần hồn lực dùng bằng hai phần."
  },
  {
   "Tên": "Rèn thể như thép",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Da thịt gân cốt như huyền thiết, giỏi nhất chống đỡ đòn nặng và huyết chiến bền bỉ",
   "Hiệu_quả": "Phòng ngự vật lý và năng lực kháng chấn động tăng mạnh, chịu đựng đòn cường công hoặc dư ba oanh kích nổ tung cùng giai cực khó thương tổn tới tạng phủ; sau khi trọng thương tốc độ cầm máu nối xương nhanh hơn người thường rất nhiều, cực kỳ thích hợp làm tiền tuyến gánh chịu hỏa lực chính diện.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chính diện gánh trọn ba tuyệt kỹ cùng giai mà vẫn sừng sững không ngã rồi phản thắng Đối thủ",
    "Tên_sau_tấn_giai": "Kim Cương Bất Hoại",
    "Hiệu_quả_sau_tấn_giai": "Giây lát chịu đòn, hồn lực bề mặt cơ thể Tự động ngưng tụ khiên triệt lực, lưỡi sắc xuyên giáp thông thường khó lòng phá phòng; khi chịu ngoại thương nhẹ đến vừa, động tác và chiến lực hầu như không bị ảnh hưởng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Đao kiếm vào thân vang leng keng, một thân cốt sắt đứng ngạo nghễ giữa thương mang."
  },
  {
   "Tên": "Kỳ tài khí trận",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tinh thông cơ quan trận văn, nghiên cứu ám khí hồn đạo cùng đấu khải nửa công gấp đôi",
   "Hiệu_quả": "Khi khắc họa pháp trận Hạt nhân, cải tạo hồn đạo khí, chế tạo ám khí hoặc mài giũa Bộ phận đấu khải cơ giáp, tỉ lệ tổn hại Thất bại giảm mạnh đồng thời hiệu suất tăng gấp đôi; thực chiến thao túng nhiều món khí vật dư dả nhẹ nhàng, dễ nhìn thấu điểm yếu khí vật của địch phương.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tự tay chế tạo ra khí vật hoặc Bộ phận tinh xảo vượt hơn số hoàn Hiện tại của bản thân một bậc",
    "Tên_sau_tấn_giai": "Trận Văn Thông Linh",
    "Hiệu_quả_sau_tấn_giai": "Tùy ý hiệu chỉnh liền có thể khiến uy năng ám khí, hồn đạo khí hoặc cơ giáp trong tay tạm thời Thăng một bậc; đối mặt phòng tuyến khí trận của địch phương, chỉ một ánh nhìn là có thể Khoá chết mắt trận Hạt nhân để phá tan."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Một nét khắc linh văn, vật chết hoá thần phong."
  },
  {
   "Tên": "Khéo ăn khéo nói",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Lời lẽ sắc bén khéo léo, đàm phán ly gián và thoát thân đều nhờ tài ăn nói",
   "Hiệu_quả": "Khi giao thiệp với quyền quý, tông chủ hoặc Thế lực đối địch, cực dễ đánh thẳng vào chỗ hiểm lợi ích ép đối phương nhượng bộ; rơi vào cảnh vây chặn thẩm vấn có thể nhờ lời lẽ giọt nước không lọt để kéo dài, dời đi nghi kỵ, thậm chí khiêu khích nội bộ địch phương tranh chấp.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chỉ dựa vào môi súng lưỡi kiếm làm tan rã một trận vây quét của nhiều Thế lực liên thủ nhắm vào phe mình",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Lên tiếng tại trường hợp công khai tự mang sức thuyết phục nhiếp người, chỉ đôi ba lời đã có thể khuấy đảo dư luận, làm tan rã sĩ khí địch phương, trong sự hoà giải giữa các đại Thế lực luôn có thể thương thảo được Lợi thế dày nhất."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Ba tấc lưỡi không rữa, hơn mười vạn quân binh."
  },
  {
   "Tên": "Lâm nguy không loạn",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Núi sụp trước mắt sắc mặt không đổi, trong tử cục suy nghĩ lại càng sáng suốt",
   "Hiệu_quả": "Khi gặp phải đột phát đánh lén, thú triều khép vòng vây hoặc địch đông ta ít quyết không hốt hoảng, giác quan lập tức tĩnh lặng, trong ánh lửa điện chớp chọn ra lộ tuyến né tránh và phá cục ổn định nhất; quấy nhiễu Tinh thần loại đe dọa uy áp mất tác dụng phần lớn đối với Nhân vật chính.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Một mình ổn định thế trận trong hiểm cục toàn viên tan rã hoảng loạn và dẫn đội đột vây",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Dưới tuyệt cảnh, tốc độ phản ứng của bản thân nâng cao rõ rệt, phong độ trầm ổn càng có thể giữ vững bạn đồng hành bên cạnh không tan vỡ, khiến đòn gây áp lực tâm lý và chiến thuật giương đông kích tây của cường địch hoàn toàn mất hiệu lực."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Khi sóng dữ vỗ bờ, duy ngọn đèn lòng ta chẳng lung lay."
  },
  {
   "Tên": "Đan dược lương tướng",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Biết cỏ hiểu tính, dùng thuốc bồi bổ đều có thể trừ tạp tăng hiệu quả",
   "Hiệu_quả": "Một ánh mắt nhìn thấu tuổi thảo dược và tương khắc dược tính, tuyệt không uống nhầm cỏ độc hoặc mua thuốc giả; khi nuốt đan dược chữa thương hồi khí hoặc hồn kỹ hệ thực phẩm, thời gian phát huy hiệu quả rút ngắn một nửa và có thêm khoảng ba phần mười lượng hồi phục.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Cứu sống tính mạng của một cường giả hấp hối bằng thuật dược thạch hoặc thực dưỡng bổ trợ",
    "Tên_sau_tấn_giai": "Dược Vương Thánh Thủ",
    "Hiệu_quả_sau_tấn_giai": "Có thể lấy nguyên liệu tại chỗ để điều chế bí dược giải độc, cố bản và chữa thương hiệu quả cao, ngay cả nội thương bệnh ngầm mà y sư thông thường bó tay cũng có thể dần dần nhổ tận gốc, khiến cường giả các phương cam tâm tình nguyện nợ ân tình."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ"
   ],
   "Phong_vị": "Thuốc tốt vốn đắng miệng, vào bụng người đều hoá thành xuân."
  },
  {
   "Tên": "Tật phong lược Ảnh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thân pháp linh hoạt mau lẹ, chiếm đoạt tiên cơ và bôn tập vạn dặm xuất chúng",
   "Hiệu_quả": "Tốc độ di chuyển, bộc phát đổi hướng và bay lượn trên không nhanh hơn rõ rệt so với cùng giai, khai chiến phần lớn có thể giành tiên cơ; bôn tập đường dài hoặc khẩn cấp rút lui tốn ít sức hơn, hồn kỹ khống chế phạm vi thông thường cực khó phong tỏa vây chết Nhân vật chính.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Không mượn ngoại vật, chính diện cắt đuôi sự truy sát của cường giả hệ mẫn công cao hơn bản thân một hoàn",
    "Tên_sau_tấn_giai": "Súc Địa Thành Thốn",
    "Hiệu_quả_sau_tấn_giai": "Né tránh cự ly ngắn gần như biến thành tàn ảnh, giao phong cực dễ luồn tới góc chết thị giác của cường địch phát động tập kích bất ngờ; chiến cục bất lợi chỉ cần không gian chưa bị Phong chết hoàn toàn, liền có tám phần chắc chắn toàn thân trở lui."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Gió nổi từ đầu ngọn bèo xanh, thân Đã qua muôn trùng núi."
  },
  {
   "Tên": "Nội hàm thế gia",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thừa hưởng di trạch mạch ngầm cổ tộc, thông hiểu bí văn và lưu giữ tuyến ngầm xưa cũ",
   "Hiệu_quả": "Tường tận quy củ các đại tông môn, nhược điểm ẩn mật của Thế lực cùng tin đồn về cổ bí cảnh, chu toàn giữa tầng lớp cấp cao không dễ lộ vẻ khiếp đảm; mỗi khi nguy cấp hoặc thiếu hụt gấp vật tư khan hiếm, có thể tìm được mối quan hệ thuở trước tại các thành trì lớn để bí mật bắc cầu châm chước.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hợp nhất các mối quan hệ cũ để dệt nên mạng lưới tình báo bí mật đủ sức ảnh hưởng một quốc gia",
    "Tên_sau_tấn_giai": "Quyền Khuynh Màn Tối",
    "Hiệu_quả_sau_tấn_giai": "Gió thổi cỏ lay trong thiên hạ phần lớn có thể lọt vào tai trước Ba ngày, giao dịch ngầm và Động hướng phục binh của các Thế lực khó thoát khỏi tai mắt, hành sự hạ cờ luôn có thể đi trước một bước."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Bóng Ảnh tiệc tùng chuông chén trăm năm, hoá thành vài nước cờ ngầm trong tay áo."
  },
  {
   "Tên": "Linh mâu thấu suốt",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thị lực sáng rõ nhạy bén, giỏi nhìn quỹ đạo hồn lực và sơ hở nguỵ trang",
   "Hiệu_quả": "Đêm tối nhìn vật rõ ràng, bắt trọn cực chuẩn quỹ đạo tốc độ cao, đường đi của ám khí và thần sắc nhỏ nhặt; giao chiêu vài hiệp liền có thể nắm rõ thói quen vận chuyển hồn lực và Điểm tụ lực của Đối thủ, nâng cao đáng kể độ chuẩn xác khi né tránh và phản kích.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Không có hỗ trợ hệ Tinh thần, chỉ dựa vào thị lực nhìn thấu sát chiêu tuyệt mệnh của cường địch ẩn nấp",
    "Tên_sau_tấn_giai": "Phá Vọng Kim Đồng",
    "Hiệu_quả_sau_tấn_giai": "Có thể nhìn xuyên qua huyễn tượng, sương mù thông thường cùng thuật dịch dung ngụy trang, nhìn thẳng vào thực hư hồn hạch cùng chỗ mỏng manh trên màn hộ tráo của cường địch, độ chuẩn xác khi ngắm bắn tầm xa hoặc Điểm huyệt phá phòng cực kỳ kinh người."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đôi mắt tựa làn thu thuỷ, một ánh nhìn soi rách mười lớp sa."
  },
  {
   "Tên": "Thân hoà nguyên tố",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Được nguyên tố trời đất che chở sâu sắc, công thủ cùng Thuộc tính như cá gặp nước",
   "Hiệu_quả": "Khi thi triển công phòng nguyên tố Thuộc tính chính có thể dẫn dắt nguyên tố du ly trong trời đất để tăng phúc uy năng khoảng hai phần mười, đồng thời sát thương phải chịu từ chiêu thức của địch cùng Thuộc tính giảm nhẹ rõ rệt; dưới khí hậu hoặc địa hình phù hợp, hồi phục hồn lực đặc biệt nhanh chóng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đẩy ngộ tính Thuộc tính chính của bản thân tới ngưỡng cửa tới hạn gần như Thuộc tính Cực trí",
    "Tên_sau_tấn_giai": "Nguyên Tố Chi Chủ",
    "Hiệu_quả_sau_tấn_giai": "Khi tác chiến có thể cướp đoạt năng lượng du ly cùng Thuộc tính mà địch phương trên sân phóng ra để bổ trợ ngược lại cho bản thân, hồn kỹ của cường địch cùng Thuộc tính phi Cực trí đứng trước Nhân vật chính sẽ bị giảm uy năng rất lớn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Từ vạn tượng đất trời hô ứng, giơ tay đều là linh đồng nguyên."
  },
  {
   "Tên": "Muôn sao vây trăng",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Phong thái loá mắt lực thân hoà tốt, ở chốn đông người cực dễ bộc lộ tài năng",
   "Hiệu_quả": "Khi tham gia đại bỉ, Khảo hạch, yến hội hoặc mới bước vào giới mới, lời nói cử chỉ cực dễ chiếm được hảo cảm của sư trưởng, trọng tài và bạn bè cùng trang lứa; mọi người phần nhiều suy đoán Nhân vật chính theo hướng tốt đẹp, Danh vọng thế lực tăng vọt cực nhanh, lỗi lầm nhỏ nhặt thường được bao dung.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đoạt ngôi đầu tại thịnh hội hoặc đại tái vạn chúng Chú mục khắp toàn đại lục, giành được sự kính ngưỡng của muôn người.",
    "Tên_sau_tấn_giai": "Vạn Chúng Quy Vọng",
    "Hiệu_quả_sau_tấn_giai": "Danh tiếng truyền khắp đại lục, đi tới đâu cũng được tiếp đãi nồng hậu, kẻ tiểu nhân tầm thường không dám công khai làm khó; khi đăng cao hô một tiếng, tuấn kiệt cùng thế hệ và hào cường bản địa phần lớn nguyện nể vài phần thể diện."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Sát khí lộ ra ngoài",
    "Chúng nộ công địch",
    "Nợ máu khó đền",
    "Tiềm Ảnh vô tung",
    "Thần uy liễm trần"
   ],
   "Phong_vị": "Nơi quần anh hội tụ, ánh mắt luôn bất giác dồn cả vào ngươi."
  },
  {
   "Tên": "Mượn hoa cúng Phật",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giỏi quan sát cường địch tương tranh, giữa lúc hỗn chiến luôn có thể khéo léo ngư ông đắc lợi",
   "Hiệu_quả": "Khi bị cuốn vào cuộc sống mái giữa nhiều Thế lực hoặc hồn thú tranh đấu, cực kỳ dễ liếc thấy trọng bảo không người trông coi, con mồi tàn thương hay mật đạo rút lui; sau khi thuận tay làm ngư ông đắc lợi rất hiếm khi bị hai bên thắng bại phát giác ghi hận ngay từ đầu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ba lần toàn thân trở về từ hỗn chiến giữa nhiều cường địch và mang đi chiến lợi phẩm Hạt nhân",
    "Tên_sau_tấn_giai": "Duật Bạng Đắc Lợi",
    "Hiệu_quả_sau_tấn_giai": "Trời sinh ngửi thấy khe hở trong ván cờ Thế lực, thường có thể dùng Cái giá cực nhỏ để dẫn dụ các bên đối địch giao tranh sớm, bản thân ở sau Màn vững vàng thu hoạch Tài nguyên cùng nhân tình."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Hai hổ tranh sơn máu chưa ráo, đã có người cười nhận tàn trân."
  },
  {
   "Tên": "Nghịch cảnh tôi hồn",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Rơi vào tuyệt địa áp lực cao càng áp chế càng dũng mãnh, hiệu suất khổ tu trái lại hơn hẳn bình thường",
   "Hiệu_quả": "Khi tu luyện trong trọng lực trường, cực hàn cực nóng, uy áp bậc cao hay tuyệt địa khổ tu, không chỉ sức chịu đựng tăng gấp đôi, hiệu suất tinh lọc và mài giũa hồn lực trái lại cao hơn ngày thường 50%; sau khi gặp phải đả kích thảm bại thì tâm khí không giảm mà Thăng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Khổ tu hơn một năm tại tuyệt địa cực đoan và liên tục phá vỡ bình cảnh xuất quan",
    "Tên_sau_tấn_giai": "Bách Luyện Thành Cương",
    "Hiệu_quả_sau_tấn_giai": "Mọi hoàn cảnh xấu đi, ngoại lực áp chế hay thí luyện Phong cấm tu vi đều khó bẻ gãy đấu chí của Nhân vật chính, ngược lại không ngừng biến thành nội hàm hùng hậu, vào Ngày điểm danh phá Phong xuất quan chiến lực tất đón nhận bùng nổ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Gió tuyết đè thanh tùng, càng uốn sống lưng càng sừng sững."
  },
  {
   "Tên": "Linh dược tầm tung",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Khứu giác thính nhạy, nơi rừng rậm hẻm sâu dễ tìm hoa thơm cỏ lạ cùng suối thiêng",
   "Hiệu_quả": "Khi băng qua hoang dã, rừng rậm hoặc biển sâu, trong vòng trăm trượng nếu có linh thảo trên trăm năm, thiên tài địa bảo hoặc mắt linh tuyền liền sinh ra cảm ứng rõ rệt; khi hái cũng có thể ngửi thấy trước hồn thú bảo hộ và chướng khí độc tự nhiên.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào bản năng tìm được và thủ hộ hoặc luyện hoá một cây tiên thảo hiếm thấy vạn năm",
    "Tên_sau_tấn_giai": "Bách Thảo Linh Tị",
    "Hiệu_quả_sau_tấn_giai": "Phạm vi cảm ứng mở rộng đến vài dặm, có thể phân biệt độ chín của dược thảo và vật cộng sinh tương hỗ, dù lẻn vào dược viên của nhân loại hay sâu trong bí tàng cũng có thể chỉ thẳng vào cây quý giá nhất."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Cốc sâu u lan không ai biết, một trận Thanh Phong đã vào mũi."
  },
  {
   "Tên": "Hương hỏa nối dài",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Hạ giới còn miếu tàn di dân, hương hỏa nhỏ nhoi kéo dài không dứt",
   "Hiệu_quả": "Dẫu cho ẩn thế hay chịu bài xích, phàm gian vẫn có tín chúng rải rác cùng cổ tộc âm thầm phụng dưỡng, mỗi cách vài Ngày điểm danh liền có một sợi niệm lực hương hỏa mỏng manh chảy ngược, giúp Nhân vật chính ổn định căn cơ thần lực, giảm bớt Tiêu hao khi lưu lại nhân gian lâu ngày.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tái hưng một toà thần điện hiển hách ở hạ giới và khiến vạn dân thành tâm kính phụng",
    "Tên_sau_tấn_giai": "Hương Hỏa Đỉnh Thịnh",
    "Hiệu_quả_sau_tấn_giai": "Niềm tin chảy ngược tăng vọt gấp bội, ngày thường thần lực tràn trề không lo, lúc nguy cấp càng có thể thấu chi hương hỏa tích luỹ để nháy mắt bù lại 30% thần lực, giải mối nguy trước mắt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Miếu hoang núi vắng một nén hương, vẫn buộc nhân gian vạn mối tình."
  },
  {
   "Tên": "Minh tưởng tịnh tâm",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Nhập định cực nhanh, phố thị hay hoang dã đều có thể yên ổn tu tập hồn lực",
   "Hiệu_quả": "Bất kể ở chốn xe ngựa xô bồ hay ngủ ngoài hoang dã đều có thể nháy mắt nhập định, hiệu suất tu luyện hồn lực hoặc tích luỹ Niên hạn tu vi hằng ngày tăng khoảng 20%, hơn nữa điều tức ban đêm có thể thay thế giấc ngủ tốt hơn để hồi phục tinh lực.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tĩnh tâm khổ tu liên tiếp phá vỡ hai ải lớn mười cấp hoặc bước ngoặt lớn vạn năm",
    "Tên_sau_tấn_giai": "Tâm Như Chỉ Thuỷ",
    "Hiệu_quả_sau_tấn_giai": "Trong mọi đi đứng nằm ngồi hồn lực đều lặng lẽ Từ xoay chuyển tăng nhẹ, hầu như không kén tĩnh thất là có thể Bế quan hiệu quả cao, khi xung kích bình cảnh lớn thì tâm thần vững vàng không dễ nghịch khí."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Dĩ chiến dưỡng đạo"
   ],
   "Phong_vị": "Dựng lều nơi cõi thế, lòng tĩnh Từ không tiếng xe ngựa ồn ào."
  },
  {
   "Tên": "Liếm máu đầu đao",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Quen mùi hung hiểm giang hồ, khứu giác đối với sát ý ám toán vô cùng nhạy bén",
   "Hiệu_quả": "Khi gần đó có kẻ ẩn giấu sát ý, âm thầm nhắm bắn hoặc đồ ăn thức uống bị giở trò, sau gáy tất sinh hàn ý Cảnh báo, cực khó bị một đòn mất mạng trong lúc hoàn toàn không phòng bị; khi phản sát phục binh thì quả quyết dứt khoát, tuyệt không nương tay.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên tiếp năm lần nhìn thấu và phản chế ám sát Chí mạng hoặc phục kích hiểm ác",
    "Tên_sau_tấn_giai": "Ưng Chuẩn Cảnh Giác",
    "Hiệu_quả_sau_tấn_giai": "Trong mười trượng, bất kỳ ác ý Khoá định, tiếng động lạ của cạm bẫy hay bắn tỉa bậc cao nào đều vang chuông cảnh báo trước vài nhịp thở trong lòng, thích khách giỏi ẩn nấp cũng khó chiếm được món hời."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Người sống sót qua mười lần tên bắn lén, nghe gió cũng nhận ra sát cơ."
  },
  {
   "Tên": "Tính toán tỉ mỉ",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Quản lý tài chính kinh doanh có ánh mắt độc đáo, mua bán huy động vốn tuyệt đối không chịu thiệt ngầm",
   "Hiệu_quả": "Khi thu mua hồn đạo khí, dược liệu, Trang bị hoặc mua tin tức tình báo, có thể nhìn thấu giá khống thương lượng giảm khoảng 20%; bán tháo chiến lợi phẩm cùng nguyên liệu hiếm cũng có thể tìm được người mua giá cao, tích luỹ trong Ví tiền tăng trưởng đều đặn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào giao dịch điều phối tích cóp được gia sản phong phú đủ để mua hồn cốt vạn năm",
    "Tên_sau_tấn_giai": "Điểm Thạch Thành Kim",
    "Hiệu_quả_sau_tấn_giai": "Ánh mắt giao dịch càng thêm độc địa, có thể nhìn thấu trong một ánh mắt Giá trị ẩn giấu của quặng hiếm ít người biết cùng đồ tàn cũ kỹ, thường lấy giá thấp săn được kỳ hàng bán trao tay lời gấp đôi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Một đồng Kim hồn tệ bẻ đôi tiêu xài, nửa đồng mua đao nửa đồng mua đường."
  },
  {
   "Tên": "Thân khoẻ như trâu",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tinh lực dồi dào sức bền dẻo dai, bôn ba đường dài huyết chiến lâu khó mệt mỏi",
   "Hiệu_quả": "Khí huyết dày dặn, thể lực dồi dào, khi liên tục lên đường, đặc huấn khắt khe hay ác chiến giằng co cực khó kiệt lực thoát sức; phong hàn bệnh nhẹ tầm thường không xâm lấn, vết thương nhẹ nghỉ ngơi một đêm là có thể hồi phục phần lớn nguyên khí.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trải qua khổ huấn cực đoan hoặc huyết chiến nhiều Ngày điểm danh liên tiếp trước sau chưa từng kiệt lực ngã xuống",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Thể năng và hồn lực liên kết mượt mà trong chiến đấu tiêu hao lâu dài, dẫu cho hồn lực Tiêu hao quá nửa vẫn có thể giữ vững tiết tấu công thủ cường độ cao, thời gian nghỉ ngơi chỉnh đốn sau chiến đấu giảm một nửa so với người thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Người khác thở dốc như ống bễ rách, ngươi mới vừa giãn gân cốt ra."
  },
  {
   "Tên": "Trưởng bối ưu ái",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Hiểu lễ hợp nhãn duyên, ở tông môn học viện cực dễ được tiền bối quan tâm nâng đỡ",
   "Hiệu_quả": "Ở học viện, tông môn hoặc quân đội, cực kỳ dễ được đạo sư, trưởng lão và tiền bối thiên vị chăm sóc, phân phối Tài nguyên, dẫn đội săn hồn hoặc đề cử rèn luyện thường nghĩ đến Nhân vật chính trước tiên; thỉnh thoảng phạm lỗi nhỏ cũng thường được dung túng bỏ qua.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Được trưởng lão thực quyền của một Thế lực lớn nhận làm đệ tử thân truyền và dốc lòng vun trồng",
    "Tên_sau_tấn_giai": "Chưởng Thượng Minh Châu",
    "Hiệu_quả_sau_tấn_giai": "Bí tịch Hạt nhân, sân tu luyện phỏng sinh và Tài nguyên hộ đạo của Thế lực sở tại đều nghiêng về phía Nhân vật chính, khi ra ngoài gặp nguy hiểm thì tiền bối phía sau càng sẵn lòng đích thân ra mặt chống lưng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Trước mặt người ta ngoan ngoãn ba phần cười, đồ tốt trong tay áo trưởng lão Từ nhiên để lại."
  },
  {
   "Tên": "Thân hoà hồn thú",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khí tức ôn hoà thuần khiết, hồn thú không bạo ngược sẽ khó chủ động thù địch",
   "Hiệu_quả": "Bước vào nơi tụ cư của hồn thú chỉ cần không toả sát ý, hồn thú trung hạ giai tầm thường phần lớn đi đường vòng né tránh; khi giao tiếp với hồn thú ôn thuận, ký kết khế ước hồn linh hay xoa dịu hồn thú cáu kỉnh, tỷ lệ thành công cùng độ ăn ý tăng mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thiết lập giao ước sinh tử tin tưởng lẫn nhau với một con hồn thú vạn năm trở lên",
    "Tên_sau_tấn_giai": "Vạn Linh Chi Hữu",
    "Hiệu_quả_sau_tấn_giai": "Hồn thú theo bản năng tin cậy thiện ý của Nhân vật chính, chiêu mộ hồn linh cường lực hoặc nhờ cậy hồn thú bậc cao giảm bớt lực cản rõ rệt, ngay cả hồn thú mười vạn năm lần đầu gặp mặt cũng nguyện nghe một lời trước."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Dĩ sát chứng đạo"
   ],
   "Phong_vị": "Không mang lòng săn giết, vạn linh trong rừng Từ thân thiết."
  },
  {
   "Tên": "Tay khéo lòng tỉ mỉ",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Mười ngón cực vững, rèn đúc minh khắc và sửa chữa khí vật tinh vi hiếm khi sai sót",
   "Hiệu_quả": "Khi rèn đúc tinh lọc, khắc hoạ pháp trận Hạt nhân tỉ mỉ, tháo lắp ám khí hoặc cấp tốc sửa chữa Bộ phận đấu khải cơ giáp, tay vững tâm tế, tỷ lệ phế phẩm giảm mạnh; tu tập Nghề phụ hằng ngày tăng tốc Độ thuần thục rõ rệt nhanh hơn người thường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tu luyện bất kỳ một Nghề phụ nào tới cấp Đại sư hoặc trình độ cấp 4 trở lên",
    "Tên_sau_tấn_giai": "Xảo Đoạt Thiên Công",
    "Hiệu_quả_sau_tấn_giai": "Độ bền và độ trơn tru của khí vật đích thân sửa chữa hoặc tinh chỉnh tăng lên rõ rệt, trong khe hở Chiến đấu là có thể nhanh chóng sửa chữa gấp Bộ phận bị tổn hại, thao tác chuẩn xác gần như không một sai sót."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Ly hào chẳng sai tay Từ vững, chỗ nhỏ bé thấy chân công."
  },
  {
   "Tên": "Lần theo dấu vết",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Phá án truy hung trực giác nhạy bén, luôn có thể tóm ra manh mối tơ nhện ẩn giấu",
   "Hiệu_quả": "Khi truy tra Nhân vật mất tích, tìm kiếm cứ điểm bí mật hoặc rà soát nội gián, luôn có thể từ trong những chi tiết không bắt mắt tóm ra manh mối then chốt, giảm bớt đường vòng đáng kể; âm thầm bám đuôi Mục tiêu cũng dễ đoán chuẩn chỗ đặt chân của đối phương hơn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nương theo manh mối vụn vặt vạch trần một đại âm mưu âm thầm bố cục nhiều năm",
    "Tên_sau_tấn_giai": "Đổng Nhược Quan Hỏa",
    "Hiệu_quả_sau_tấn_giai": "Dựa vào hai ba mẩu tình báo rải rác là có thể ghép ra tám phần chân tướng, manh mối giả cùng thuật che mắt thế thân do địch bố trí cực khó qua mắt Nhân vật chính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Rắn cỏ đường tro mai phục nghìn dặm, lại cứ để ngươi một mắt kéo ra đầu mối."
  },
  {
   "Tên": "Nghĩa khí ngút trời",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trọng lời hứa giữ chữ tín, kết giao hào khách bạn chiến đấu phần lớn sẵn lòng vì nhau xả thân",
   "Hiệu_quả": "Khi kết giao với người trọng tình cảm, hãn tướng quân đội hay du hiệp giang hồ thì hảo cảm Thăng lên cực nhanh, dễ kết thành bạn sinh tử; chỉ cần Nhân vật chính giữ chữ tín đãi người, xác suất đồng đội bị uy hiếp dụ dỗ phản bội giảm mạnh, lúc nguy nan đa phần chịu che chở.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Vì cứu bạn chí thân mà vào sinh ra tử, giành được một phen ủng hộ xích thành",
    "Tên_sau_tấn_giai": "Can Đảm Tương Chiếu",
    "Hiệu_quả_sau_tấn_giai": "Khi kết nghĩa cùng bạn chí thân kề vai tử chiến thì yểm trợ phối hợp liền mạch tự nhiên, sĩ khí toàn đội tuyệt đối không vì thế yếu mà sụp đổ, hơn nữa trong các mối quan hệ giang hồ khắp nơi chỉ cần dựa vào danh tiếng là có thể mượn được viện thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Một lời hứa nặng ngàn vàng, sinh tử cùng gánh chưa từng đổi."
  },
  {
   "Tên": "Thông hiểu binh pháp",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giỏi quan sát địa hình chiến cục, dẫn đội đoàn chiến và bày trận thừa sức ứng phó",
   "Hiệu_quả": "Khi đấu đoàn bảy người, tiểu đội săn hồn hoặc chiến trận giao phong, có thể nhanh chóng nhìn thấu lợi hại của địa thế cùng sơ hở của địch trận, điều phối vị trí đứng của cường công, mẫn công và hỗ trợ, khiến chiến lực phối hợp toàn đội vô cớ nâng cao một đoạn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy ít thắng nhiều chỉ huy ba trận đánh ác liệt giành đại thắng",
    "Tên_sau_tấn_giai": "Vận Trù Duy Ác",
    "Hiệu_quả_sau_tấn_giai": "Không chỉ chiến trận tiểu đội kín kẽ như bưng, thống lĩnh đại quân điều độ cũng có thể bóp nghẹt tiếp tế và trận nhãn quân địch, thường dùng kỳ binh một đòn xé toạc phòng tuyến cường địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Hình binh như nước tuỳ đất chuyển, thắng bại sớm định trước trận tiền."
  },
  {
   "Tên": "Bách bộ xuyên dương",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tay mắt phối hợp chuẩn xác kỳ lạ, hồn kỹ tầm xa và ám khí chỉ đâu đánh đó",
   "Hiệu_quả": "Khi thi triển hồn kỹ tầm xa, ném ra ám khí hoặc thao túng tia xạ hồn đạo, dự đoán hướng gió, cự ly cùng di chuyển cực chuẩn, trong trăm trượng bắn bách phát bách trúng; khi nhắm vào mắt, khớp xương hoặc Hạt nhân khí vật thì tỷ lệ bắn trúng tăng mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhắm bắn cự ly xa chuẩn xác gây trọng thương yếu hại cường địch bậc cao trong hỗn chiến",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Đòn công kích tầm xa có thể mượn góc độ bật nảy hoặc lượn qua chướng ngại đánh thẳng góc chết, cường địch mẫn công né tránh tốc độ cao cũng khó dựa vào thân pháp tầm thường để hoàn toàn né tránh Khoá định của Nhân vật chính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Dây cung vừa vang tên chưa tới, giữa chân mày đã sinh hàn ý."
  },
  {
   "Tên": "Hỏa hầu lão luyện",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Lâm trận giữ vững Át chủ bài, giỏi bắt kẽ hở, hiếm khi khinh suất phạm sai lầm",
   "Hiệu_quả": "Tỉ thí thực chiến luôn chừa ba phần dư lực phòng biến, cực khó bị dụ địch vào sâu hoặc bị một đòn quét sạch; Kẹt chuẩn lúc thời gian hồi chiêu hồn kỹ và khe hở đổi khí của Đối thủ để phản kích, chiêu nào chiêu nấy đánh vào điểm yếu khó chịu của phe địch.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng chiến đấu Tiêu hao trầm ổn làm suy kiệt và đánh bại ba kình địch nóng vội",
    "Tên_sau_tấn_giai": "Tích Thuỷ Bất Lậu",
    "Hiệu_quả_sau_tấn_giai": "Tiết tấu công thủ đều trong lòng bàn tay, cực khó rơi vào cảnh khốn cùng cạn hồn lực; đối mặt với Đối thủ cao hơn một tiểu giai cũng có thể dựa vào sự xoay xở già dơ để giữ vững Cục thế chờ đợi thời cơ chuyển biến."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Nhiên huyết phần khu"
   ],
   "Phong_vị": "Nhuệ khí quá gấp dễ gãy, chỉ kẻ vững vàng mới cười nhìn địch suy tàn."
  },
  {
   "Tên": "Di mạch dạ đồng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Song đồng chứa huyết vận dạ hành mờ nhạt, vào đêm tác chiến trong tối thị thính sáng rõ",
   "Hiệu_quả": "Khi vào đêm, bước vào địa huyệt hoặc ở nơi sương mù tối tăm, hai mắt khẽ ánh vi quang, thính thị lại càng thêm rõ ràng, thân pháp cùng ẩn nặc đều có gia thành vi mô; tập kích ban đêm hoặc đề phòng dạ kích vững vàng chiếm hết địa lợi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên trảm cường địch trong trận ám chiến tuyệt cảnh đưa tay không thấy năm ngón",
    "Tên_sau_tấn_giai": "Ám Dạ Hành Giả",
    "Hiệu_quả_sau_tấn_giai": "Bóng tối màn đêm tựa như áo choàng tự nhiên, thi triển hồn kỹ trong chỗ tối động tĩnh thu liễm rất nhiều, ngay cả khí vật chiếu sáng tầm thường cũng khó lập tức soi rõ chỗ ẩn thân của Nhân vật chính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đêm đen che mắt chúng sinh, lại thắp sáng ngọn đèn soi lối cho ta."
  },
  {
   "Tên": "Khí huyết dồi dào",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch Khí huyết nóng bỏng hùng hậu, chống rét trừ tà lại lành vết thương mau chóng",
   "Hiệu_quả": "Khí huyết trên bề mặt cơ thể thịnh vượng như lò sưởi ấm, kháng tính trước môi trường cực hàn, sương độc âm hàn hoặc tà kỹ phệ huyết tăng cường rõ rệt; khi hấp thu hồn hoàn Thuộc tính cương mãnh hoặc kỳ trân, nhục thân càng dễ chống đỡ Khí huyết cọ rửa.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng Khí huyết cường hoành gượng chống một lần hàn độc hoặc phong bạo Khí huyết mà không tổn hại căn cơ",
    "Tên_sau_tấn_giai": "Khí Huyết Như Lô",
    "Hiệu_quả_sau_tấn_giai": "Khí huyết tự rền vang như lò nung, giảm trừ diện rộng băng sương, tử khí và âm tà ăn mòn, lúc nguy cấp có thể chấn tan khống chế vụn vặt, quyền cước cận chiến ẩn chứa kình lực cương liệt rực lửa."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Huyết ấm như tiết xuân, băng tuyết đến gần tự tiêu tan."
  },
  {
   "Tên": "Cứ cược là thắng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Vận may tài phụ cực tốt, rút thăm đánh bạc cược liều thường chiếm thế thượng phong",
   "Hiệu_quả": "Khi bốc thăm xếp bảng thi đấu, đổ thạch đãi khoáng, chọn mù hồn linh hoặc đánh cược ở quán rượu, luôn có thể tránh khỏi quẻ hạ và rút trúng thượng tuyển với tần suất cao; khi liều một phen thử xác suất trong cục diện hiểm trở, phần thắng thường nghiêng về phía Nhân vật chính (không phá vỡ Chênh lệch bậc chiến lực).",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào đảm thức cùng vận may thu hoạch đầy ắp trong ba ván cược hoặc lần chọn mù Rủi ro cao",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Càng là bốc thăm then chốt, chọn mù bảo khố hoặc đánh cược tuyệt cảnh thì càng dễ trúng lớn, mỗi khi dốc hết vốn liếng đều có thể đụng phải cơ duyên lật kèo nhỏ ngoài dự liệu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Xúc xắc rơi chưa dứt, cục diện thắng lợi đã nghiêng về phía ta."
  },
  {
   "Tên": "Phong phạm danh môn",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Cử chỉ quý phái ung dung, mới vào giới quyền quý liền tự nhiên giữ trọn thể diện",
   "Hiệu_quả": "Khi ra vào hoàng cung, nghị sự sảnh của đại tông môn, đấu giá trường quý tân hoặc yến tiệc cấp cao, lễ nghi không hề có sơ hở, thủ vệ chấp sự không dễ khinh mạn gây khó dễ; càng dễ dựa vào khí độ để giành được sự tôn trọng sơ bộ cùng chỗ ngồi thể diện của các Nhân vật thượng tầng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Giành được một ghế tiếng nói trong cuộc đấu trí giữa hoàng thất đế quốc hoặc thượng tầng liên bang",
    "Tên_sau_tấn_giai": "Vương Hầu Khí Độ",
    "Hiệu_quả_sau_tấn_giai": "Không giận tự uy, quan viên tầm thường và tông chủ vừa nhỏ trông thấy đều nhụt chí ba phần; khi ra mặt điều đình tranh chấp hoặc yêu cầu thuận tiện thông hành, thượng tầng các phương phần lớn đều sẵn lòng nể mặt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Chúng nộ công địch"
   ],
   "Phong_vị": "Y phục dẫu mộc mạc, giữa đôi mày tự có phong thái non cao."
  },
  {
   "Tên": "Thú ngữ thông tâm",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Phân biệt được Cảm xúc tiếng gầm của muôn thú, giao thiệp với dị tộc ít sinh hiểu lầm",
   "Hiệu_quả": "Có thể nghe hiểu tiếng gầm rít thô thiển và cảnh cáo lãnh địa của đa số hồn thú dị tộc, băng qua thú vực xa lạ không dễ giẫm nhầm ranh giới rồi vô cớ khai chiến; thỉnh thoảng có thể nghe ngóng được Động hướng của Hồn Sư nhân loại gần đó từ miệng chim muông nơi rừng rậm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Mượn thú ngữ Hoá giải một trận tranh chấp đẫm máu giữa hai tộc hồn thú cao giai",
    "Tên_sau_tấn_giai": "Bách Thú Thông Ngôn",
    "Hiệu_quả_sau_tấn_giai": "Có thể thông hiểu ý tứ thuận lợi với các loại hồn thú vạn năm cao giai, vừa có thể nhờ chim muông dã thú chốn rừng rậm dò la động tĩnh mười dặm, đàm phán mượn đường hoặc trao đổi linh quả cũng dễ dàng hơn nhiều."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Rừng sâu gió lay động, mỗi tiếng đều là lời hữu tình."
  },
  {
   "Tên": "Thần uy liễm trần",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thu hết dáng vẻ thần linh chín tầng trời, lẫn vào phố thị chẳng hề để lộ tài năng",
   "Hiệu_quả": "Khi thu liễm thần lực hoá trang thành du hiệp, thương buôn hoặc Hồn Sư cấp thấp, mày mắt tự nhiên thoải mái, dưới Phong Hào Đấu La tuyệt đối không hoài nghi Lai lịch của Nhân vật chính; ăn uống du ngoạn chốn phàm trần càng dễ hoà nhập vào khói lửa phố thị.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ẩn giấu Thân phận thần linh ở phố thị phàm trần hoặc học viện trải qua êm thấm trọn vẹn một năm",
    "Tên_sau_tấn_giai": "Đại Ẩn Vu Thị",
    "Hiệu_quả_sau_tấn_giai": "Ngay cả Phong Hào Đấu La cùng hồn đạo khí dò xét thông thường đều khó phân biệt thần vận trên thân, có thể bàng quan hào kiệt đương thế cùng dòng nước ngầm sau Màn ở cự ly gần trong lúc bất động thanh sắc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Muôn sao vây trăng"
   ],
   "Phong_vị": "Trút bỏ Kim Quang ngồi quán trà, một bát trà thô ngắm chúng sinh."
  },
  {
   "Tên": "Trù nghệ tuyệt đỉnh",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tay nghề bếp núc tuyệt chiêu, một bữa cơm ngon liền có thể kéo gần lòng người",
   "Hiệu_quả": "Nguyên liệu nấu ăn tầm thường qua tay Nhân vật chính nấu nướng đều thơm nức mũi, cùng dùng một bữa rất dễ kéo gần khoảng cách với người lạ hoặc đồng đội; món ngon nấu bằng thịt hồn thú và dược thiện có thể tăng tốc nhẹ hồi phục thể lực cùng hồn lực sau bữa ăn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào trù nghệ chinh phục vị giác của ít nhất ba Nhân vật lớn đương thời và kết thiện duyên",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Tinh nghiên dược thiện thực bổ, bữa tiệc hồn thú đích thân nấu nướng có thể giúp toàn đội tràn đầy tinh lực trong nửa ngày, tu luyện tăng nhẹ, cường giả khó tính trước bàn ăn cũng sẵn lòng thổ lộ thêm vài câu bí văn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Thế gian khó giải ngàn vạn việc, chi bằng nếm trước một thìa tươi ngon."
  },
  {
   "Tên": "Tửu lượng kinh người",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Ngàn chén không say, trên bàn rượu dễ moi lời thật lòng từ hào khách và hộ vệ nhất",
   "Hiệu_quả": "Uống rượu mạnh cực khó say gục thất thố, kháng tính với mê dược hôn mê tăng nhẹ; khi đọ rượu ở quán rượu, doanh trại quân đội hoặc tiệc khánh công luôn có thể đứng vững đến cuối cùng, nhân lúc đối phương hơi say cực dễ moi ra Tin nhắn bí mật.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chuốc say một vị hào kiệt Phong Hào trên bàn rượu hoặc moi ra một mối tình báo tuyệt mật",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Mê hồn tán và tuý độc tầm thường khó làm khó được Nhân vật chính, ngược lại có thể giả say làm lơi lỏng phòng bị của cường địch, kết giao hào hiệp trên bàn rượu cùng nghe ngóng mật văn chợ đen mọi sự thuận lợi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đáy chén chìm tinh nguyệt, người người đều say một mình ta tỉnh."
  },
  {
   "Tên": "Bách hiểu phố thị",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Lăn lộn trà lầu ngõ hẻm như cá gặp nước, phong thanh đồn đại luôn lọt tai đầu tiên",
   "Hiệu_quả": "Mỗi khi đến thành trấn mới, dạo quán trà nửa ngày là có thể nắm rõ lối vào chợ đen bản địa, bố cục Thế lực sáng tối cùng chuyện kỳ lạ; khi bắt chuyện với bách tính nơi phố thị để thăm dò Tin nhắn, đối phương phần lớn đều sẵn lòng nói thêm đôi câu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thiết lập kênh tai mắt phố thị cố định tại ba toà đại thành trở lên",
    "Tên_sau_tấn_giai": "Tam Giáo Cửu Lưu",
    "Hiệu_quả_sau_tấn_giai": "Động hướng truy nã, bí văn áp trục nơi đấu giá trường cùng việc kín cổng cao tường luôn truyền vào tai qua thương buôn trong thời gian sớm nhất, ẩn nặc thoát thân trong thành cũng vô cùng quen thuộc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đừng bảo quán trà nhiều kẻ rỗi, nửa thành cơ mật gói trong ấm."
  },
  {
   "Tên": "Nhận biết khoáng thạch",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Hiểu tuổi vàng vân đá, mua sắt đãi khoáng khó lòng nhìn lầm",
   "Hiệu_quả": "Khi xem xét quặng thạch, sắt đúc cùng nguyên liệu hồn đạo khí có thể liếc mắt nhận ra tốt xấu và pha tạp, tránh bị tiệm gian lừa gạt; thỉnh thoảng đi qua thung lũng quặng hoặc sạp sắt vụn tạp nham, càng dễ liếc thấy Kim loại kỳ lạ hiếm thấy lẫn trong đó.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tuệ nhãn nhận ra và tìm mua được một khối Kim loại hiếm đỉnh cấp giữa đống đá vụn hàng tạp",
    "Tên_sau_tấn_giai": "Điểm Thiết Thức Kim",
    "Hiệu_quả_sau_tấn_giai": "Liếc mắt thấu suốt hoa văn tạp chất bên trong Kim loại thiên rèn, linh rèn, thu mua vật liệu rèn hoặc kiểm tra ám thương của binh khí chưa từng sẩy tay, tiện tay liền có thể chỉ điểm thợ rèn bù đắp thiếu sót."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Bụi trần vùi vàng thật, duy có mắt sáng nhận hàn quang."
  },
  {
   "Tên": "Dậy sớm Tinh thần",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Rạng đông tỉnh giấc tinh thần sảng khoái, tu hành buổi sớm cực kỳ chuyên tâm",
   "Hiệu_quả": "Mỗi ngày vừa tỉnh giấc lúc bình minh tuyệt không buồn ngủ, Tinh thần đặc biệt trong trẻo tập trung nội trong một canh giờ buổi sáng, hiệu quả tu tập Công pháp Tinh thần, luyện mắt hoặc rèn luyện thể năng buổi sáng cao hơn người khác một hai phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên tục trăm ngày không ngơi rèn luyện buổi sáng và dựa vào đó tu thành một môn bí kỹ tinh tiến",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Mỗi ngày lúc hừng đông Tự động gột rửa mệt mỏi cùng uất khí đêm trước, trận đầu buổi sáng hoặc Trạng thái Bế quan tuyệt hảo, tinh thần lực ngưng luyện vững vàng dẫn đầu đồng lứa."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Tử khí đông lai khắc đầu tiên, toàn thân thanh sảng hơn kẻ nhàn."
  },
  {
   "Tên": "Khắc tinh mù đường",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Cảm giác phương hướng chuẩn xác lạ thường, rừng rậm đường ngầm đi qua một lần liền không quên",
   "Hiệu_quả": "Ghi nhớ trong lòng những ngã rẽ, mật đạo dưới lòng đất hoặc đường mòn trong rừng từng đi qua, khi ở trong rừng rậm, gió tuyết cực bắc hoặc thành trại phức tạp không dễ lạc lối; khi rút lui đi đường tắt luôn có thể chọn đúng phương hướng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào cảm giác phương hướng chuẩn xác dẫn đội bình an vượt qua một vùng sương mù tuyệt cảnh hung hiểm",
    "Tên_sau_tấn_giai": "Sơn Hà Tại Hung",
    "Hiệu_quả_sau_tấn_giai": "Ngay cả khi hãm sâu trong huyễn trận hoặc bí cảnh địa mạo biến đổi, cũng có thể mượn dấu hiệu nhỏ của trời đất để phân rõ phương vị, truy kích địch và quy hoạch hành quân đường dài rất ít khi sai lệch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Dẫu cho sương mù khoá ngàn non, trong lòng tự có la bàn chỉ."
  },
  {
   "Tên": "Mặt mày hiền lành",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mày mắt ôn hoà lộ vẻ chất phác, lần đầu gặp rất dễ khiến người khác buông bỏ phòng bị",
   "Hiệu_quả": "Khi kiểm tra ở cổng thành, mới gặp Hồn Sư xa lạ hoặc một mình trọ nhờ, đối phương phần lớn đều thấy Nhân vật chính chất phác vô hại mà nới lỏng cảnh giác; giả ngốc nghe lỏm, âm thầm thăm dò hoặc giả heo ăn thịt hổ đặc biệt thuận tay.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào vẻ ngoài vô hại giấu giếm liên tiếp ba lần cường địch dò xét và thành công ám độ trần thương",
    "Tên_sau_tấn_giai": "Tiếu Diện Tàng Phong",
    "Hiệu_quả_sau_tấn_giai": "Dù cho mang trọng bảo trong mình hoặc ngấm ngầm cất giấu sát cơ, trên mặt vẫn có thể duy trì nụ cười chân thành mây trôi nước chảy, cường địch tầm thường khó lòng từ thần sắc nhận ra nông sâu thật."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Dĩ sát chứng đạo"
   ],
   "Phong_vị": "Mắt cười cong cong tựa gió xuân, ai hay trong tay áo giấu mũi nhọn lạnh lùng."
  },
  {
   "Tên": "Mặc cả trả giá",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mồm mép dẻo quẹo khéo ép giá, đi chợ mua sắm luôn bớt được tiền lại có thêm đồ tặng kèm",
   "Hiệu_quả": "Khi mua đồ tiếp tế hằng ngày hoặc khí vật nhỏ ở chợ, tiệm thuốc, cửa hàng tạp hoá, luôn có thể kỳ kèo chưởng quầy làm tròn bớt tiền, tiện tay tặng thêm ít lương khô, băng gạc hoặc bản đồ địa phương làm quà kèm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào tài ăn nói chém xuống một khoản chênh lệch giá kinh người trong giao dịch thương hội cỡ lớn",
    "Tên_sau_tấn_giai": "Thương Đàm Diệu Thủ",
    "Hiệu_quả_sau_tấn_giai": "Không chỉ mua sắm lặt vặt chiếm hết tiện nghi, khi bàn bạc thù lao Uỷ thác, chia chác chiến lợi phẩm cùng khế ước thu mua của tông môn cũng thường có thể tranh thêm được hai ba phần mối lợi thực tế."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Chưởng quầy chớ xua tay, bớt thêm hai Đồng hồn tệ là chúng ta chốt giá."
  },
  {
   "Tên": "Bút mực truyền thần",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chữ viết thanh thoát vẽ tranh ngay ngắn, thư từ thiệp mời đều rất tươm tất thể diện",
   "Hiệu_quả": "Khi vẽ bản đồ địa hình, bản thảo phác hoạ khí vật hoặc viết thiệp bái kiến, thư cầu viện thì mạch lạc rõ ràng, nét chữ tuấn nhã, Nhân vật lớn càng sẵn lòng bớt chút thời gian đọc kỹ; sao chép làm giả công văn lộ dẫn tầm thường cũng khó lộ sơ hở.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng một bức thư hoặc chiến đồ thúc đẩy hai đại Thế lực kết minh hoặc đình chiến",
    "Tên_sau_tấn_giai": "Diệu Bút Sinh Hoa",
    "Hiệu_quả_sau_tấn_giai": "Thư từ từng chữ tru tâm, cách không truyền thư có thể đả động cao nhân ẩn thế hoặc kích động quân địch sinh nghi; chiến đồ cùng bản vẽ thiết kế khí vật vẽ ra có độ chính xác cực cao, người khác nhìn hình hiểu ngay."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đặt bút mây khói sinh, một phong thư đáng giá ngàn lời."
  },
  {
   "Tên": "Tai thính mắt tinh",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Ngũ quan hơi nhạy bén, lời thì thầm cách vách và tiếng động khẽ trong rừng dễ dàng lọt vào tai",
   "Hiệu_quả": "Chỗ yên tĩnh có thể nghe rõ lờ mờ lời thì thầm bên gian phòng kế hoặc tiếng bước chân nhẹ ngoài trăm bước, mắt nhìn tìm kiếm cơ quan ám cách và đồ vật nhỏ thất lạc nhỉnh hơn người thường, trực đêm tuần tra rất ít khi bỏ sót dị động.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ vào ngũ quan nhạy bén nghe thấu trước một âm mưu mật thất hoặc mai phục Chí mạng",
    "Tên_sau_tấn_giai": "Thuận Phong Linh Nhĩ",
    "Hiệu_quả_sau_tấn_giai": "Trong vòng trăm trượng, gió lay cỏ động, tiếng tích lực nhỏ bé cùng mưu tính trầm giọng đều thu hết vào đáy tai, dẫu cho tầm nhìn bị cản trở cũng có thể nghe gió phân vị trí gạt đỡ phần lớn ám khí quấy nhiễu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Gió nơi góc tường khẽ khàng, vô tâm cũng nghe tường tận."
  },
  {
   "Tên": "Da dày thịt béo",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Từ nhỏ đã chịu đòn giỏi, luận bàn va chạm phần lớn chỉ để lại vết bầm ngoài da",
   "Hiệu_quả": "Khi đối luyện hằng ngày, ngã từ trên cao hoặc bị thương cọ xát do binh khí cùn phần lớn dừng lại ở bầm tím ngoài da, hiếm khi gãy gân rạn xương; khổ luyện thể năng chịu đựng được đau đớn, đau mỏi cơ bắp hồi phục nhanh hơn đồng lứa khá nhiều.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chịu đựng trăm trận khổ luyện cận chiến cường độ cao mà gân cốt càng đánh càng dẻo dai",
    "Tên_sau_tấn_giai": "Đồng Bì Thiết Cốt",
    "Hiệu_quả_sau_tấn_giai": "Khả năng kháng đòn đạt mức thượng thừa, khi cận chiến cứng đối cứng có thể nuốt trọn quyền cước hồn kỹ tầm thường mà không mất trọng tâm, mượn cơ hội áp sát phản chế Đối thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Ngã xuống phủi bụi đất, ngày mai tái chiến ba trăm Bách Hợp."
  },
  {
   "Tên": "Tài lộc nhỏ hay tới",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thường vớ được món hời vụn vặt, Ví tiền luôn không đến mức hoàn toàn Không Không",
   "Hiệu_quả": "Khi lên đường, dọn dẹp chiến trường hoặc tiện tay giải vây, thường nhặt được Kim hồn tệ, Đồng liên bang vương vãi, gói nhỏ thuốc trị thương hoặc đồ vật nhỏ người khác tặng lại, hằng ngày trọ quán ăn uống chưa từng phải lo toan.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Từ chút lợi nhỏ lẻ tích tiểu thành đại gom góp được món gia sản kha khá đầu tiên",
    "Tên_sau_tấn_giai": "Tài Tinh Cao Chiếu",
    "Hiệu_quả_sau_tấn_giai": "Vô tình luôn gặp phải việc tiện đường thù lao hậu hĩnh hoặc tráp vô chủ rơi rớt, Ví tiền luôn có thể kịp thời bù đắp những khoản chi cấp bách."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Dẫu không núi vàng rơi trúng đầu, lại thường dư dả ở trong nang."
  },
  {
   "Tên": "Thuỷ tính cực tốt",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Xuống nước như cá, vượt sông lội biển nín thở lặn sâu vượt xa người thường",
   "Hiệu_quả": "Nín thở dưới nước vượt xa đồng giai, tốc độ bơi nhẹ nhàng nhanh thoăn thoắt không dễ bị dòng chảy ngầm cuốn đi, Hành động tác chiến nơi sông ngòi hồ biển cùng đầm lầy giảm mạnh lực cản, sẩy chân rơi xuống nước gần như tuyệt đối không lo sặc chìm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tại biển lớn gió giật sóng cao hoặc đầm sâu kịch chiến đả bại Đối thủ hệ thuỷ",
    "Tên_sau_tấn_giai": null,
    "Hiệu_quả_sau_tấn_giai": "Áp suất cao và dòng chảy ngầm nơi nước sâu khó cản thân hình, vật lộn chém giết dưới nước chẳng yếu đi mà trái lại tăng thêm ba phần linh động, ngay cả hải hồn thú cùng Hồn Sư hệ thuỷ cũng khó lòng cậy vào vùng nước mà dễ dàng vây khốn Nhân vật chính."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Kinh đào cuộn tuyết trắng, lật mình giỡn sóng biếc."
  },
  {
   "Tên": "Huyết mạch ôn hoà",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Khí huyết hồn lực bình hoà thông suốt, cực kỳ hiếm khi bài xích với ngoại lực",
   "Hiệu_quả": "Khi tu tập Công pháp ôn hoà, tiếp nhận phụ trợ hồn kỹ tăng phúc hoặc người khác truyền khí trị thương không hề trắc trở, thời hiệu nhận phụ trợ gia thành tăng nhẹ, ngày thường luyện công gần như không bao giờ bị nghẽn khí tẩu hỏa.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ở trong đoàn chiến chịu đựng trọn vẹn sự quán chú phụ trợ cực hạn của nhiều người mà không rối loạn",
    "Tên_sau_tấn_giai": "Bách Xuyên Nạp Hải",
    "Hiệu_quả_sau_tấn_giai": "Sức dung nạp của kinh mạch tăng vọt, Hiệu quả phụ trợ cùng trị liệu nhận từ đồng minh được tăng thêm khoảng một phần mười, luyện hoá kỳ trân dị Thuộc tính cũng êm thấm thuận lợi hơn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Thân thể hoàn phệ"
   ],
   "Phong_vị": "Nước chảy êm đềm chẳng nổi sóng, muôn sông về biển tự an nhiên."
  },
  {
   "Tên": "Băng bó nhanh gọn",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tinh thông cấp cứu ngoại thương, lúc nguy cấp có thể giữ trước một hơi thở cho thương binh",
   "Hiệu_quả": "Thủ pháp xử lý vết đao chém gãy xương thoăn thoắt, sau trận chiến có thể nhanh chóng cầm máu chống nhiễm trùng cho bản thân hoặc đồng đội, khi thiếu Hồn Sư hệ trị liệu cũng có thể ổn định Thương thế chống đỡ tới lúc tìm thầy tìm thuốc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trong tuyệt cảnh dựa vào ngón nghề cấp cứu ngoại thương cứu sống ba đồng đội nguy kịch",
    "Tên_sau_tấn_giai": "Hạnh Lâm Xảo Thủ",
    "Hiệu_quả_sau_tấn_giai": "Thủ pháp cấp cứu dung hội bí quyết điểm mạch cầm máu, kẻ trọng thương hấp hối qua tay Nhân vật chính cứu chữa có thể giữ vững tâm mạch nửa ngày không dứt, cũng có thể liếc mắt nhận ra vết thương cũ tật ngầm của Đối thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Một cuộn vải trắng nửa bình thuốc, thường kéo người về khỏi cửa quỷ."
  },
  {
   "Tên": "Mèo chó thân cận",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chim thú thú cưng tầm thường trông thấy đều mừng rỡ, thường có thể dẫn đường báo tin chuẩn xác",
   "Hiệu_quả": "Chó mèo, bồ câu đưa thư trong thành cùng thú nhỏ vô hại chốn rừng rậm vừa thấy liền thích sán lại cọ tay, đôi khi sẽ ngậm tới đồ vật nhỏ đánh rơi; khi phụ cận ẩn giấu động tĩnh dị thường, sự bồn chồn khác thường của đám động vật nhỏ thường có thể vô tình báo động chuẩn xác.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Cảm hoá hoặc thuần dưỡng một con linh thú kỳ dị thông linh thành tai mắt trung thành theo chân",
    "Tên_sau_tấn_giai": "Linh Thú Tùy Hành",
    "Hiệu_quả_sau_tấn_giai": "Chim muông thú đàn chốn rừng hoang sẵn lòng ngậm thư dò đường thay Nhân vật chính, hạ trại nơi hoang dã cực hiếm khi bị độc trùng mãnh thú tập kích ban đêm, tìm vật truy vết lại thêm trợ thủ lanh lợi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Dĩ sát chứng đạo"
   ],
   "Phong_vị": "Đầu phố chó vàng vẫy đuôi đón, đầu cành chim xanh báo bình an."
  },
  {
   "Tên": "Thiên Sát Cô Tinh",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Khắc người thân khắc bạn bè khắc nhân duyên, người thân cận liên tiếp gặp hoạ khôn lường",
   "Hiệu_quả": "Phàm là Nhân vật quan trọng nảy sinh Tình ý sâu đậm với Nhân vật chính hoặc kết làm người thân thích, sư đồ, bạn chí cốt, người đó dạo gần đây ắt sẽ liên tiếp gặp hoạ bất ngờ trọng thương hoặc bị kẻ thù liên luỵ; khi áp chế mức độ tai hoạ giảm nửa, phần nhiều dừng lại ở kinh hiểm vết thương nhẹ.",
   "Cái_giá": "Người thân cận tai ách dồn dập, cực dễ sinh ly tử biệt hoặc buộc phải rời xa, khó lòng duy trì êm ấm tình cảm cùng liên minh thâm hậu.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Từ bỏ vật chí trân gánh thay đại kiếp tất tử cho người thân cận, hoặc tích đại công đức xoay chuyển mệnh cô độc"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện chung linh",
    "Thụy thú lâm thế",
    "Thiên mệnh quy tâm",
    "Đào hoa chiếu mệnh",
    "Danh sư dẫn đường",
    "Nghĩa khí ngút trời"
   ],
   "Phong_vị": "Ngôi sao cô độc chiếu đêm lạnh, phàm kẻ đến gần thảy vướng sương."
  },
  {
   "Tên": "Thân thể hoàn phệ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Mỗi lần nạp hoàn mới ắt sinh oán niệm phản phệ, tu vi càng cao nỗi đau càng dữ dội",
   "Hiệu_quả": "Mỗi khi hấp thu một hoàn hoặc dung hợp hồn linh mới, ắt để lại một tia oán niệm phản phệ kinh mạch dài lâu, khi đánh lâu hoặc Cảm xúc xao động dữ dội thì hồn lực chợt loạn đau nhói khôn xiết; khi áp chế chỉ còn đau âm ỉ, chưa tới mức làm gián đoạn hồn kỹ.",
   "Cái_giá": "Mỗi khi tăng thêm một hoàn phản phệ lại nặng thêm một phần, không thể dễ dàng vượt giới hạn hấp thu hoàn, phá cảnh cao giai cực dễ mất khống chế chấn thương gân mạch bản thân.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được tiên thảo chí thuần hoặc kỳ trân thần cấp đắp lại kinh mạch, đồng thời vượt qua nỗi đau Ba ngày nạo xương lột hồn tẩy oán"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Vượt hạn thừa hoàn",
    "Huyết mạch ôn hoà"
   ],
   "Phong_vị": "Ánh hoàn càng rực rỡ, cắn xương càng sâu."
  },
  {
   "Tên": "Độc mạch phản phệ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Kịch độc trào ngược vào tạng phủ, mỗi độ mưa dầm giờ Tý giờ Ngọ lại nhói tim mòn xương",
   "Hiệu_quả": "Cứ cách vài ngày hoặc gặp lúc mưa dầm giá rét, độc tích trong cơ thể ắt phản phệ hai bên sườn cùng tạng phủ, khi phát tác đau nhức khó kìm, chiến lực sụt giảm đột ngột và phải Tiêu hao hồn lực để gắt gao đè nén; khi áp chế thời gian phát tác kéo dài hơn một tháng, nỗi đau giảm nhẹ.",
   "Cái_giá": "Độc tích ngày đêm ăn mòn Khí huyết cùng căn cơ tu vi, trong kịch chiến nếu đúng lúc độc phát cực dễ lập tức bại trận bị bắt.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Thu thập đủ tiên thảo kỳ bảo tương khắc để ép toàn bộ kịch độc vào hồn cốt, hoặc hao tổn mấy năm tu vi dứt khoát bài độc"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Tiên thảo thánh thể",
    "Bách độc bất xâm",
    "Đan dược lương tướng"
   ],
   "Phong_vị": "Cứ đến đêm gió âm u mưa phùn, hai bên sườn như bị vạn kiến gặm."
  },
  {
   "Tên": "Chúng bạn xa lánh",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Bẩm sinh chuốc lấy đố kỵ dễ bị đâm sau lưng, khó có được sự tin tưởng dài lâu của Thế lực lớn",
   "Hiệu_quả": "Mới vào Thế lực hoặc kết minh với người khác cực dễ vô cớ bị nghi ngờ, sơ sót nhỏ nhoi sẽ bị phóng đại gấp bội; một khi để lộ tài vật hoặc lộ vẻ suy yếu, xác suất đồng liêu minh hữu đâm sau lưng bán đứng tăng vọt; khi áp chế chỉ còn lại lạnh nhạt cảnh giác.",
   "Cái_giá": "Danh vọng thế lực bước đi khó nhọc, khó cậy vào Tài nguyên của đại tông môn hoặc đế quốc để phát triển yên ổn, nơi nơi đều phải đề phòng dao lén sau lưng.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Không hiềm thù cũ xoay chuyển càn khôn cứu một phương đại Thế lực khỏi cảnh diệt vong, dùng chiến tích thiết huyết rửa sạch nghi kỵ"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng niệm quy tông",
    "Thiên mệnh quy tâm",
    "Danh sư dẫn đường",
    "Khéo ăn khéo nói",
    "Nội hàm thế gia",
    "Muôn sao vây trăng",
    "Hương hỏa nối dài",
    "Trưởng bối ưu ái",
    "Nghĩa khí ngút trời"
   ],
   "Phong_vị": "Kẻ cười tươi đưa chén, quay lưng liền thành khách tuốt đao."
  },
  {
   "Tên": "Vị diện ghét bỏ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Hồn lực trời đất bài xích thân thể này, khổ tu cực chậm lại còn dễ chọc giận thiên uy",
   "Hiệu_quả": "Khi minh tưởng hồn lực tự do cực khó hội tụ, Tiến độ tu luyện thông thường chậm hơn người thường tới bốn phần mười, bình cảnh phá cảnh dày đặc dị thường; cơ quan nơi hiểm địa cùng thiên tượng ác liệt luôn ưu tiên nhắm vào Nhân vật chính; khi áp chế cản trở giảm nửa.",
   "Cái_giá": "Chỉ dựa vào ngồi yên khổ tu thì còn lâu mới bắt kịp bước chân thời đại, chỉ có không ngừng liều mạng đoạt lấy kỳ trân dị bảo mới có thể miễn cưỡng phá cục.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Hoàn thành một đại công mang lại lợi ích cho toàn bộ đại lục hoặc giữ gìn căn cơ vị diện, lấy lại sự công nhận của khí số trời đất"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện chung linh",
    "Thần khảo rủ lòng thương",
    "Thân hoà nguyên tố"
   ],
   "Phong_vị": "Trời đất bao la nhường này, lại chẳng chịu ban thêm cho ngươi một sợi Thanh Phong."
  },
  {
   "Tên": "Thú huyết dụ săn",
   "Phẩm_giai": "Ách",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Quanh thân lẩn khuất dị hương của hồn cốt cực phẩm, biến thành bia ngắm sống của Hồn Sư thiên hạ",
   "Hiệu_quả": "Bất kể ẩn sâu trong rừng rậm hay hoá hình vào thành, quanh thân đều thoang thoảng mùi máu quý hiếm khiến Hồn Sư cao giai thèm thuồng, chiêu mời đội săn hồn, tà Hồn Sư cùng Phong Hào Đấu La vây săn với tần suất cao; khi áp chế mùi hương lạ chỉ giới hạn sát người mới phát giác.",
   "Cái_giá": "Vĩnh viễn không có chốn an bình dài lâu, một khi hành tung bại lộ liền là truy sát không dứt, sau khi hoá hình cực dễ bị vạch trần tại chỗ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Lột da đổi máu hoặc luyện hoá tiên thảo ẩn tức tuyệt thế để rửa sạch hoàn toàn mùi hương lạ, đồng thời liên tiếp chém kẻ cầm đầu đuổi săn để lập uy"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thụy thú lâm thế",
    "Hung thú chân thân",
    "Vạn thú cộng tôn",
    "Hoá hình ẩn tức"
   ],
   "Phong_vị": "Mang ngọc còn có thể giấu, chỉ hiềm khắp người hương máu dẫn bầy sói."
  },
  {
   "Tên": "Thần vị nứt vỡ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần vị ngầm chứa khe nứt vết thương cũ, hễ dùng Quyền bính là rò rỉ lực rồi phản phệ",
   "Hiệu_quả": "Mỗi lần dốc toàn lực vận dụng Quyền bính Thần vị hoặc mở ra lĩnh vực thần cấp, vết rạn ngầm liền chấn động dữ dội, phản phệ thần hồn và trút ngược lượng lớn thần lực; lượng hương hỏa phàm gian hấp nạp giảm nửa; khi áp chế không động thần uy thì tạm thời không rò rỉ lực lượng.",
   "Cái_giá": "Tuyệt đối không thể tuỳ tiện vung vãi thần lực kéo dài chiến đấu với kẻ đồng giai, bằng không chiến lực Thần giai sẽ trượt dài liên tục, chân thân cũng khó tồn tại lâu dài.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được kỳ trân Bản nguyên cấp sáng thế hoặc tụ hội niệm thuần khiết của triệu tín chúng, Bế quan năm tháng đằng đẵng hàn gắn vết rạn ngầm Thần vị"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng niệm quy tông",
    "Thần giáng vô ngại",
    "Quyền bính dư vận",
    "Thần trang tự dựng",
    "Hương hỏa nối dài"
   ],
   "Phong_vị": "Ngai vàng dẫu cao, phía đáy đã sớm vết nứt ngang dọc."
  },
  {
   "Tên": "Tâm ma phệ hồn",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thức hải ngấm ngầm ẩn giấu Chấp niệm tâm ma, phá cảnh huyết chiến có thể loạn thần bất cứ lúc nào",
   "Hiệu_quả": "Mỗi khi đột phá bình cảnh mười cấp, gặp phải phản bội hoặc huyết chiến giết đỏ cả mắt, tâm ma ắt ở trong thức hải thì thầm dậy sóng, khiến Nhân vật chính ảo giác mọc lan tràn, hồn kỹ mất khống chế thậm chí đả thương quân mình; khi áp chế chỉ còn tạp âm không cản trở ra tay.",
   "Cái_giá": "Phòng tuyến Tinh thần ẩn chứa khe nứt Chí mạng, cực kỳ sợ kẻ địch mạnh hệ Tinh thần cùng mị hoặc, thất thủ ắt sợ đúc thành sai lầm cả đời.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trực diện nỗi sợ hãi hoặc hối hận sâu nhất đáy lòng, khi không ai trợ giúp một mình tác chiến trong thức hải chém diệt chân thân tâm ma"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Nghịch mệnh tranh phong",
    "Linh đài minh kính",
    "Lĩnh vực tiên giác",
    "Tinh thần hải khoát",
    "Nghịch cảnh tôi hồn"
   ],
   "Phong_vị": "Đối thủ mạnh khó thắng nhất, ngày đêm đều ngồi ở sâu trong thức hải của ngươi."
  },
  {
   "Tên": "Xương tàn gầy guộc",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Khí huyết suy hao thể phách cực giòn yếu, sợ đòn nặng và kỵ giao tranh kéo dài, công kích mạnh",
   "Hiệu_quả": "Sức chịu đựng của nhục thân cực thấp, một đòn nặng của kẻ đồng giai liền dễ chấn thương phế phủ, mức trần chịu đựng của thân thể khi hấp thu hoàn kém xa người thường; kịch chiến cường độ cao quá một nén nhang tức thì thở dốc thổ huyết; khi áp chế hằng ngày không sao nhưng vẫn sợ trọng thương.",
   "Cái_giá": "Khả năng chịu lỗi thấp chạm đáy, tuyệt đối không thể đổi thương tích lấy thương tích với người khác, Tiến độ săn hoàn thông thường cùng khổ tu đều bị thân thể yếu ớt khoá chặt.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Dùng tiên thảo tẩy tủy đỉnh phong phối hợp bí pháp rèn thể cao giai đúc lại gân cốt, chịu đựng qua nỗi đau đớn kịch liệt lột xác đổi xương"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Tiên thảo thánh thể",
    "Vượt hạn thừa hoàn",
    "Kiếp lôi đoán cốt",
    "Nhiên huyết phần khu",
    "Trời sinh thần lực",
    "Rèn thể như thép",
    "Tật phong lược Ảnh",
    "Thân khoẻ như trâu",
    "Khí huyết dồi dào",
    "Da dày thịt béo"
   ],
   "Phong_vị": "Một bước ba lần thở dốc sương ngấm xương, lại cứ phải tranh mạng sống trong Tu La tràng."
  },
  {
   "Tên": "Vận rủi quấn thân",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trăm việc nảy sinh rắc rối, việc tốt trắc trở việc hiểm nguy ắt đâm đầu trúng phóc",
   "Hiệu_quả": "Lên đường thường đụng mưa bão sạt lở hoặc cướp đường chặn lối, thám hiểm bí cảnh phần nhiều giẫm phải cơ quan bẫy rập trước tiên, thời khắc then chốt khí vật ngẫu nhiên mất linh, viện quân đến muộn một bước, thường bị ép tiếp nhận cục diện rối rắm khó giải; khi áp chế chỉ còn lại xui xẻo nhỏ vụn vặt.",
   "Cái_giá": "Kế hoạch chu toàn nhiều lần bị biến số không rõ làm hỏng, thời gian, hồn lực cùng Tài nguyên tiêu hao lượng lớn vào việc thu dọn tai hoạ bất ngờ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Chủ động gánh thay người khác một đại tai ách tày trời mà không hối hận, hoặc được kỳ thú tường thuỵ ban phúc xua tan vận rủi"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Cơ duyên thiên thành",
    "Hồng vận tề thiên",
    "Tuyệt xứ phùng sinh",
    "Hồn cốt duyên thâm",
    "Linh dược tầm tung",
    "Cứ cược là thắng"
   ],
   "Phong_vị": "Uống nước giắt răng còn là chuyện nhỏ, nhấc chân hụt bước mới tính là thường."
  },
  {
   "Tên": "Phễu rò hồn lực",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Kinh mạch không tích nổi khí, thi triển kỹ năng tiêu hao lực tăng vọt cực dễ cạn kiệt",
   "Hiệu_quả": "Khi thi triển hồn kỹ, duy trì chân thân hoặc mở ra lĩnh vực, Tiêu hao hồn lực nhiều hơn người thường từ năm phần mười trở lên; ngày thường không đánh cũng có sự tiêu tán nhỏ nhoi khiến minh tưởng tốn công mà hiệu quả giảm nửa; khi áp chế hao tổn thêm giảm còn hai phần mười.",
   "Cái_giá": "Cực độ sợ hãi ác chiến giằng co cùng việc liên tục phát động hồn kỹ tiêu hao cao, hơi có sơ suất liền rơi vào cạn hồn lực mặc người xâu xé.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Ngưng tụ thành hồn hạch vững chắc khoá chặt hoàn toàn kẽ hở kinh mạch, hoặc tìm kỳ trân củng cố căn bản để đúc lại khí hải đan điền"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Song hạch thiên thành",
    "Hồn kỹ tinh vi"
   ],
   "Phong_vị": "Mười phần khổ tu vào đan điền, ra tay trước tiên rò mất nửa dòng sông."
  },
  {
   "Tên": "Sát khí lộ ra ngoài",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giữa mày toát ra hung sát chi khí, đi tới đâu cũng dễ chuốc vạ lớn",
   "Hiệu_quả": "Phàm là vào thành trì, tông môn hoặc bí cảnh, hộ vệ, cường giả chính đạo cùng hồn thú hung hãn thảy đều theo bản năng cảnh giác thậm chí chủ động gây hấn; địa giới nếu xảy ra án mạng trộm cắp, Nhân vật chính thường bị liệt vào diện tình nghi hàng đầu để tra xét ngay tức khắc; khi áp chế hung thế tạm thu lại.",
   "Cái_giá": "Gần như không thể yên ổn khiêm tốn tiềm tu, đôi co nhỏ nhặt liền dễ biến thành ác chiến tới chết mới thôi, phiền phức như Ảnh theo hình.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tại nơi thanh tu giấu mũi nhọn giữ giới tròn trăm Ngày điểm danh không dính máu me, hoặc nhờ trọng bảo chí chính quang minh gột sạch hung sát"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tiềm Ảnh vô tung",
    "Hoá hình ẩn tức",
    "Thần thức đỗng vi",
    "Muôn sao vây trăng",
    "Mượn hoa cúng Phật",
    "Trưởng bối ưu ái",
    "Thân hoà hồn thú",
    "Phong phạm danh môn",
    "Thần uy liễm trần",
    "Mặt mày hiền lành",
    "Mèo chó thân cận"
   ],
   "Phong_vị": "Đao còn chưa rời bao, ánh mắt khắp phố đã coi ngươi là ác đồ."
  },
  {
   "Tên": "Huyết mạch bài xích",
   "Phẩm_giai": "Ách",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch trong người cô ngạo bài ngoại, khó dung nạp hồn hoàn và hỗ trợ khác nguồn",
   "Hiệu_quả": "Khi hấp thu hồn hoàn, hồn cốt có Thuộc tính hơi lệch hoặc gánh chịu tăng phúc phụ trợ của người khác, huyết mạch kháng cự dữ dội khiến hiệu dụng giảm nửa thậm chí Khí huyết trào ngược; thi triển Võ hồn Kỹ năng dung hợp gần như vô vọng; khi áp chế có thể miễn cưỡng tiếp nhận trị thương thông thường.",
   "Cái_giá": "Chọn hoàn chọn cốt khắc nghiệt gấp mười lần, đoàn chiến khó hưởng gia thành phụ trợ hoàn chỉnh từ đồng đội, gần như chỉ có thể một mình cứng rắn đối chọi cường địch.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được một cây tiên thảo tuyệt thế điều hoà âm dương trăm mạch, đem huyết mạch cô độc bạo liệt trong cơ thể hoàn toàn luyện hoá viên dung"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Võ hồn thông huyền",
    "Hung thú chân thân",
    "Áp_chế_huyết_mạch",
    "Thân hoà nguyên tố",
    "Huyết mạch ôn hoà"
   ],
   "Phong_vị": "Huyết mạch thân này quá cô cao, ngoại lực trời đất thảy khó dung."
  },
  {
   "Tên": "Tình kiếp phệ tâm",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Động lòng ắt rước biến cố thảm khốc, người chí ái ắt trở thành kẻ thù tử địch về lập trường hoặc trở mặt",
   "Hiệu_quả": "Một khi Nhân vật chính động tình hoặc đối phương Tình ý dần sâu, Cục diện ắt sinh kẻ thù không đội trời chung về lập trường, hiểu lầm huyết thù hoặc cường quyền ép chia rẽ; mỗi khi tình thương phát tác tâm thần chấn động dữ dội, tu vi đình trệ mấy ngày; khi áp chế chỉ sinh xa cách chứ không đến mức lập tức rút đao.",
   "Cái_giá": "Mỗi một sợi ấm áp đều dễ hoá thành lưỡi dao sắc xuyên tim, càng dốc lòng phó thác càng có khả năng kích nổ biến cố khó lòng cứu vãn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Cùng người trong kiếp nạn tình duyên định mệnh kề vai phá tan tử cục đối địch và phó thác sinh tử cho nhau, hoặc nhẫn tâm chém đứt đoạn chấp niệm hồng trần này"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Đào hoa chiếu mệnh"
   ],
   "Phong_vị": "Nơi sâu nặng tình nghĩa nhất, lại là nơi dễ thấy đao quang nhất."
  },
  {
   "Tên": "Tán Tài Đồng Tử",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tiền tài không tụ trong tay, tài vật kỳ trân tới tay ắt gặp tai ương hao tổn",
   "Hiệu_quả": "Mỗi khi Ví tiền dần đầy hoặc sở hữu kỳ trân có giá trị, trong thời gian ngắn ắt gặp tai hoạ hao tài như khẩn cấp cần trọng kim ứng cứu, khí vật đột ngột hư tổn, mất trộm hoặc cường quyền tống tiền, cực khó tích luỹ món tiền khổng lồ; khi áp chế thì số lượng hao hụt giảm một nửa.",
   "Cái_giá": "Quanh năm túi tiền eo hẹp, cạnh tranh bảo vật ở đấu giá trường, rèn đúc cao giai và thu mua tài nguyên cực phẩm khắp nơi gặp trở ngại, khó cậy tài lực mở đường.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Chủ động tiêu tán một món tiền khổng lồ đủ mua hồn cốt quý hiếm để tế thế cứu dân, dùng sự xả bỏ lớn lao hoá giải ách nạn tán tài"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Cơ duyên thiên thành",
    "Khí đạo Thần Tượng",
    "Thương hải thông thần",
    "Tính toán tỉ mỉ",
    "Cứ cược là thắng",
    "Mặc cả trả giá",
    "Tài lộc nhỏ hay tới"
   ],
   "Phong_vị": "Kim hồn tệ vào túi còn chưa ấm, chủ nợ và tai hoạ đã gõ cửa."
  },
  {
   "Tên": "Thân tàn chết yểu",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Bẩm sinh thọ nguyên cạn đứt, sinh thần hai mươi tư tuổi Khí huyết khô kiệt",
   "Hiệu_quả": "Sinh cơ tiên thiên tàn khuyết, ngày thường tu luyện hồn lực tuy không bế tắc, nhưng mỗi khi tăng một tuổi lại thấy tinh huyết âm thầm hao tổn, hàn nhiệt giao tranh; khi áp chế thì khô kiệt tạm hoãn, có thể dời ngày sinh thần tuyệt mệnh phát tác mấy tháng để tranh thủ cơ hội cầu dược.",
   "Cái_giá": "Sinh cơ liên tục xói mòn ngược dòng, trọng thương lành lại cực chậm và kiêng kỵ đốt máu liều mạng, bằng không tử kiếp sẽ đại phúc sớm cận kề.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trước kỳ hạn luyện hoá một gốc tiên thảo tuyệt thế kéo dài tuổi thọ bồi bổ căn bản, hoặc tu đến thất hoàn dùng võ hồn chân thân tái tạo sinh cơ"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đúng ngày sinh thần tròn hai mươi tư tuổi, sinh cơ tàn dư hoàn toàn khô cạn, tâm mạch đột ngột đứt đoạn mà chết",
    "Cảnh_báo": [
     "Thỉnh thoảng thấy ngực nghẹn tắc, sớm mai thức dậy đầu ngón tay lạnh buốt, dường như có bệnh nặng ngấm ngầm ẩn sâu nơi tâm mạch.",
     "Sắc mặt dần lộ vẻ trắng bệch bệnh tật, vận công quá độ đôi khi ho ra vệt máu, sinh thần càng gần hàn ý càng thấu xương.",
     "Lúc tiếng chuông sinh thần hai mươi tư tuổi vang lên, hồn lực đan điền cuộn ngược cạn kiệt, tâm mạch như tơ sắp đứt, chỉ còn sót lại một hơi thở để giành giật sinh cơ."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 24
    }
   },
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Tuyệt xứ phùng sinh",
    "Nhiên huyết phần khu",
    "Thân khoẻ như trâu",
    "Khí huyết dồi dào",
    "Sớm khôn sớm gãy"
   ],
   "Phong_vị": "Chưa tròn nhược quán đã thấy sương, hai mươi tư năm là quan ải sinh tử."
  },
  {
   "Tên": "Sớm khôn sớm gãy",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Mũi nhọn quá sắc bị trời ghen ghét, ba mươi tuổi chưa lên Phong Hào thì hồn hải sụp đổ",
   "Hiệu_quả": "Trước ba mươi tuổi ngẫu nhiên có linh cảm phá cảnh, nhưng lại lấy việc thấu chi bản nguyên hồn hải làm củi đốt, mỗi năm trôi qua đau nhức ở thức hải lại thêm sâu; khi áp chế thì chấn động thức hải tạm lắng, nhưng đại hạn ép sát vẫn cần leo lên đỉnh phong đúng hạn mới tránh được toái hồn.",
   "Cái_giá": "Ép buộc Nhân vật chính ngày đêm liều mạng cuồng tu, chỉ cần hơi đình trệ là trơ mắt nhìn đại hạn áp sát, vĩnh viễn không có lấy một khắc an nhàn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trước ngày sinh thần ba mươi tuổi đột phá vào cấp 90 Phong Hào vững chắc hồn hải, hoặc tự phế nửa phần tu vi giải tán phong mang quá thịnh"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Tròn ngày sinh thần ba mươi tuổi vẫn chưa bước vào Phong Hào, hồn hải thấu chi cạn kiệt sẽ ầm ầm sụp đổ, thần hồn đều tan biến",
    "Cảnh_báo": [
     "Đêm khuya minh tưởng thỉnh thoảng nghe thấy tiếng nứt vỡ nhỏ vụn trong sọ não, hôm sau tỉnh dậy thái dương đau nhói từng cơn.",
     "Vết nứt thức hải thoắt ẩn thoắt hiện, phát động hồn kỹ cao giai dễ dẫn tới một cơn chóng mặt và ù tai dữ dội.",
     "Nửa đêm sinh thần ba mươi tuổi, hồn hải rạn nứt sụp đổ như đồ gốm, hồn lực cuồng bạo sắp sửa xé toạc thức hải đoạt mạng."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 30
    }
   },
   "Loại_trừ": [
    "Đại khí vãn thành",
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Tuổi nhi lập không thành Phong Hào, liền hoá thành một làn khói giữa trời xanh."
  },
  {
   "Tên": "Túc địch đòi mạng",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Số mệnh trêu chọc đại địch tuyệt thế, tròn ba năm sẽ gặp cuộc vây săn tất sát",
   "Hiệu_quả": "Khởi đầu liền âm thầm gánh mối huyết thù ngập trời, trên đường liên tục gặp trinh sát bí mật thăm dò và binh phục kích treo thưởng quấy nhiễu; khi áp chế thì manh mối truy tung tạm đứt, có thể đổi lấy mấy tháng thở dốc chuẩn bị chiến đấu và cơ hội điều tra thân phận túc địch.",
   "Cái_giá": "Quanh năm sống dưới bóng tối bị cường địch ngắm bắn truy sát, tung tích một khi bại lộ liền sát thủ không dứt, một mình đi xa hung hiểm muôn phần.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trước kỳ hạn kiếp nạn điều tra rõ lai lịch túc địch, chính diện phản sát hoặc mượn uy áp của thế lực tuyệt đỉnh ép kẻ đó lập thề xoá bỏ huyết thù"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Thời điểm khởi đầu tròn ba năm, túc địch định mệnh có thực lực vượt xa ngày xưa sẽ đích thân dẫn đại cục tuyệt sát vây săn đoạt mạng",
    "Cảnh_báo": [
     "Trong bóng tối thỉnh thoảng cảm nhận được ánh mắt lạnh lẽo rình rập, chợ đen phong thanh truyền đi tiền treo thưởng ám sát nhắm vào Nhân vật chính.",
     "Tinh nhuệ dưới trướng túc địch bắt đầu dồn dập chặn giết thăm dò, một phong thư đòi mạng vấy máu đã gửi tới trước cửa.",
     "Hạn kiếp ba năm đã điểm, túc địch đích thân lộ diện bịt kín đường lui bốn phía, tuyệt chiêu tất sát nhắm thẳng đầu thủ cấp của Nhân vật chính."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 1095
    }
   },
   "Loại_trừ": [
    "Vị diện chung linh"
   ],
   "Phong_vị": "Ngoài ngàn dặm có người mài đao ba năm, chỉ để đợi ngươi bước đến trước mặt."
  },
  {
   "Tên": "Nợ máu khó đền",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mang trên lưng nợ máu xưa cấp tông môn, tròn hai năm bị tử sĩ tuyệt sát",
   "Hiệu_quả": "Xuất thân hoặc quá khứ lún sâu vào nhân quả án mạng diệt môn, dọc đường nhiều lần đụng độ bộ hạ cũ của nạn nhân và tử sĩ không tiếc sinh mạng tập kích sát hại; khi áp chế có thể nhờ dịch dung đổi tên tạm lánh tai mắt, nhưng manh mối nợ máu sớm muộn gì cũng cắn chặt trở lại.",
   "Cái_giá": "Danh tiếng và đồng minh nhiều lần bị vụ án cũ liên luỵ, chiến hữu bên cạnh có thể vì kiêng dè chu di mà lâm trận phản bội.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Dâng lên trọng bảo tuyệt thế để bồi hoàn nợ máu và tự tay chém kẻ thủ ác, hoặc lấy thực lực thiết huyết san bằng liên minh đòi nợ"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đúng ngày khởi đầu tròn hai năm, nhiều ngả tử sĩ mang theo khí cụ nổ kỳ lạ hoặc cấm thuật hiến tế liều chết tập kích sát hại Nhân vật chính",
    "Cảnh_báo": [
     "Trên phố tình cờ gặp kẻ lạ mặt ánh mắt oán độc bám đuôi, lời đồn về vụ án mạng năm xưa bắt đầu lan truyền ngoài ngõ phố.",
     "Liền tù tì hai đợt tử sĩ tự bạo chặn giết, liên minh huyết thù đã Khoá được thành trì Nhân vật chính thường dừng chân.",
     "Hạn kiếp hai năm đã tới, mấy tên tử sĩ ẩn mình giữa đám đông đột ngột kích nổ tuyệt trận tất sát, sát khí ngút trời rực lửa bao vây bốn phía."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 730
    }
   },
   "Loại_trừ": [
    "Muôn sao vây trăng"
   ],
   "Phong_vị": "Máu cũ chưa nguội, kẻ đòi nợ trước giờ chỉ cần mạng của ngươi."
  },
  {
   "Tên": "Võ hồn sụp vỡ",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Bản nguyên võ hồn ngấm ngầm chứa vết nứt chí mạng, đột phá cửa ải lớn có thể phản phệ nổ xác bất cứ lúc nào",
   "Hiệu_quả": "Hạt nhân võ hồn tiềm phục ẩn hoạ mất cân bằng phát nổ, dốc toàn lực thúc đẩy chân thân hoặc vượt cấp liều mạng đều sẽ làm sâu thêm hoa văn ngầm; khi áp chế có thể nhờ bí bảo tạm ổn định khe nứt, nhưng mỗi khi đứng trước quan ải đại xung kích vẫn sẽ chấn động kịch liệt.",
   "Cái_giá": "Tu vi càng áp sát đại quan cấp 70 hoặc cấp 90, rủi ro võ hồn mất khống chế càng cao, sai một ly là bạo thể mà chết.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được tiên thảo tuyệt thế, hồn cốt đỉnh cấp hoặc hồn hoàn mười vạn năm có độ phù hợp cao với võ hồn để tái tạo bản nguyên võ hồn"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khi xung kích đại quan cấp 70 võ hồn chân thân hoặc cấp 90 Phong Hào, bản nguyên võ hồn hoàn toàn sụp đổ phản phệ bạo thể",
    "Cảnh_báo": [
     "Khi giải phóng võ hồn hư ảnh thỉnh thoảng run rẩy nhẹ, đầu ra hồn lực lúc mạnh lúc yếu dường như ẩn chứa tắc nghẽn.",
     "Bề mặt võ hồn nổi lên những vết rạn li ti, lúc áp sát bình cảnh ải lớn kinh mạch bỏng rát tựa như dao cắt.",
     "Hơi thở cuối cùng khi xung kích ải lớn, võ hồn chấn động ầm ầm cuộn ngược toàn bộ hồn lực, nhục thân sắp sửa nổ tung tan rã."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Võ hồn thông huyền"
   ],
   "Phong_vị": "Lưỡi dao sắc bén mà ngươi lấy làm chỗ dựa, đang từng tấc nứt vỡ hướng về phía tim ngươi."
  },
  {
   "Tên": "Thiên kiếp tăng gấp bội",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Hạn lớn của hồn thú đến sớm mà lôi kiếp còn tăng gấp bội, độ kiếp bình thường ắt hoá tro tàn",
   "Hiệu_quả": "Tu vi cận kề mười vạn năm hoặc đại hạn mười vạn năm tiếp theo, sát ý trời đất sớm phong toả khoá chặt quanh thân trước mấy năm, mây sấm không tan; khi áp chế có thể nhờ linh địa tị kiếp trì hoãn nửa năm, nhưng rốt cuộc khó thoát lôi kiếp chín tầng mây.",
   "Cái_giá": "Uy thế thiên kiếp đạt hơn hai lần hồn thú bình thường, nếu không có kỳ bảo nghịch thiên và viện binh hùng hậu hộ pháp, độ kiếp chẳng khác nào chịu chết.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tập hợp đủ kỳ trân phòng ngự tị lôi cực phẩm và lượng lớn bản nguyên sinh mệnh, hoặc dưới sự hộ pháp của viện binh hung thú kiên cường vượt qua chín tầng lôi kiếp"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đại hạn thiên kiếp cận kề, lôi đình diệt thế với uy thế gấp đôi giáng liên tiếp chín tầng, muốn đánh cho Nhân vật chính tan tành cả hình lẫn thần",
    "Cảnh_báo": [
     "Trời quang vô cớ vang lên tiếng sấm rền ngột ngạt, Niên hạn tu vi trong cơ thể thỉnh thoảng sinh ra xao động khó hiểu cùng uy áp nghẹt thở.",
     "Lãnh địa nương náu suốt ngày mây đen đè đỉnh, sấm tím lượn quanh, hồn thú xung quanh hoảng sợ tháo chạy không dám tới gần.",
     "Mây kiếp chín tầng trời ầm ầm khép lại, lôi kiếp tử kim diệt thế xé toạc Màn trời đánh thẳng vào thiên linh, chỉ chừa lại một tia sinh lộ độ kiếp."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Thụy thú lâm thế",
    "Kiếp lôi đoán cốt"
   ],
   "Phong_vị": "Mười vạn năm một kiếp đã cửu tử, lại cứ muốn vì ngươi tăng thêm một tầng thiên uy."
  },
  {
   "Tên": "Thần vẫn thiên phạt",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Chạm húy kỵ Thần giới hoặc bị vị diện cưỡng ép bài xích, trong vòng một năm rưỡi sẽ giáng diệt thần phạt",
   "Hiệu_quả": "Rìa Thần vị quấn quanh ấn phạt đen kịt, mỗi lần thúc đẩy thần uy quá mức đều chiêu dẫn lôi phạt thiêu đốt hồn phách, thần thức thường nghe chuông cảnh báo túc sát; khi áp chế thì ấn phạt tạm ẩn, trong khoảng thời gian này tuyệt đối không thể tuỳ tiện lộ ra vĩ lực Thần giai.",
   "Cái_giá": "Hành tẩu hạ giới khắp nơi chịu sự câu thúc của ấn phạt, ưu thế Thần giai giảm mạnh, vượt quá giới hạn hoặc hết hạn liền chiêu dẫn lôi huyết diệt thần.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Hiến tế một kiện thần khí để thế thân chịu phạt, tự cắt giảm Thần giai giữ mạng, hoặc lập công đức ngập trời xoá bỏ ấn phạt Thần vị"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Tròn năm trăm bốn mươi ngày sau khởi đầu, phán quyết của Thần giới hoặc phản phệ diện vị bùng nổ triệt để, nghiền nát Thần vị xoá sổ thần hồn",
    "Cảnh_báo": [
     "Thần vị sâu thẳm hiện lên một tia vết rạn tối đen, thỉnh thoảng có sát ý băng lãnh Từ nơi cực cao của hư không quét qua.",
     "Thần lực lưu chuyển nhiều lần bị xiềng xích vô hình lôi kéo, thương khung ẩn hiện dị tượng tài quyết Khoá chặt chân thân.",
     "Kỳ hạn kiếp số năm trăm bốn mươi ngày đã điểm, hư không nứt toang giáng xuống diệt thần huyết lôi, Thần vị chấn động dữ dội sắp sửa sụp đổ hoàn toàn."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 540
    }
   },
   "Loại_trừ": [
    "Vị diện chung linh",
    "Chúng niệm quy tông",
    "Thần giáng vô ngại",
    "Thần khảo rủ lòng thương",
    "Quyền bính dư vận"
   ],
   "Phong_vị": "Chớ bảo ngự trên thần toạ là không có kỳ hạn chết, thiên phạt giáng xuống thần cũng hoá tro tàn."
  },
  {
   "Tên": "Tà niệm đoạt xá",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thức hải tiềm phục tàn hồn viễn cổ hung tàn, tròn một năm sẽ cưỡng đoạt nhục thân",
   "Hiệu_quả": "Góc tối thức hải tiềm phục một luồng tàn hồn âm độc, ngày đêm lén hút tinh thần lực tràn ra của Nhân vật chính, khi trọng thương hôn mê hoặc tinh thần khô kiệt liền mưu đồ cướp đoạt thân xác; khi áp chế thì tàn hồn tạm bị phong, vẫn rình rập cắn rách lồng giam thoát ra.",
   "Cái_giá": "Tuyệt đối không thể dễ dàng để tinh thần lực thấu chi hôn mê, hơn nữa thường bị lời thì thầm tà niệm bên tai cám dỗ đi vào con đường chém giết cực đoan.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được bí bảo tinh thần chí dương hoặc mời được cường giả tinh thần đỉnh tiêm bày trận, tử đấu trong thức hải luyện hoá triệt để tàn hồn"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Tròn ba trăm sáu mươi lăm ngày sau khởi đầu, tàn hồn tích lũy đầy hung uy phản công toàn diện, toan cắn nuốt thần hồn đoạt xá hoàn toàn",
    "Cảnh_báo": [
     "Trong mộng thường xuyên xuất hiện mảnh vụn ký ức xa lạ đẫm máu, tỉnh dậy thỉnh thoảng thấy tay chân chốc lát không nghe theo sai bảo của mình.",
     "Bên tai lời thì thầm âm lãnh ngày đêm không dứt, khi trọng thương mệt mỏi nơi đáy mắt lại chợt loé lên hung quang quỷ dị.",
     "Kỳ hạn một năm kiếp số sắp điểm, tàn hồn phá vỡ bức tường thức hải hoá thành sương đen thôn thiên, ý thức bản ngã sắp sửa bị xoá sổ hoàn toàn."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 365
    }
   },
   "Loại_trừ": [
    "Linh đài minh kính",
    "Tinh thần hải khoát"
   ],
   "Phong_vị": "Trong lớp da thịt này, từ lâu đã không chỉ có một mình linh hồn ngươi trú ngụ."
  },
  {
   "Tên": "Tuyệt mệnh tử khế",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thân vướng huyết khế vi phạm cấm kỵ thời cổ, trốn tránh hoặc bội ước tức thì thiêu hồn xoá sổ",
   "Hiệu_quả": "Khởi đầu liền kết tử khế với một cuộc thí luyện tuyệt hiểm, tổ chức bí mật hoặc tàn ấn cổ thần, phàm là kẻ có mưu toan trốn tránh hoặc vi phạm cấm ước liền bị huyết ấn đốt tâm; khi áp chế thì đau rát giảm bớt, nhưng tuyệt đối không thể tự ý xé bỏ khế ước.",
   "Cái_giá": "Mọi hành động cử chỉ đều bị gông cùm tử khế trói buộc, cần phải từng bước làm theo giao ước hoàn thành mục tiêu nghiêm ngặt, lùi bước quá hạn sẽ kích hoạt tuyệt sát.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Cửu tử nhất sinh hoàn thành thí luyện tối hậu của tử khế, hoặc trả cái giá nặng nề tìm kiếm bí pháp cưỡng ép phản phệ huỷ khế"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Vi phạm thiết luật tử khế, mưu toan lẩn trốn hoặc không thể hoàn thành đúng hạn chót, huyết khế phát nổ thiêu rụi hồn lực cùng thần hồn",
    "Cảnh_báo": [
     "Khế văn đỏ thẫm trước ngực khi ẩn khi nóng rực, tựa như có một ánh nhìn băng lãnh ngày đêm dõi chặt từng lời nói cử chỉ.",
     "Khế văn lan đến bên cổ bắt đầu âm thầm rút cạn sinh cơ, cảnh báo thử luyện khắc nghiệt cùng Kỳ hạn cuối cùng đã cận kề trước mắt.",
     "Huyết quang tử khế ngút trời phát nổ, xích máu xuyên thủng kinh mạch siết nghẹt sinh cơ, chỉ có liều mạng phá khế hoặc phó ước mới mong sống sót."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Thần khảo rủ lòng thương"
   ],
   "Phong_vị": "Khoảnh khắc ký tên bằng máu, mạng sống đã nằm gọn trong tay khế ước."
  },
  {
   "Tên": "Chúng nộ công địch",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Nhân quả chuốc hoạ cả cõi đều là địch, đại thế giao thoa bị chính tà hợp vây tất sát",
   "Hiệu_quả": "Bất luận bản tâm thiện ác, phàm khi gặp tranh phong di tích, tà án bùng phát hoặc chính biến kịch liệt, tai hoạ vu oan ắt dẫn về phía Nhân vật chính, các phương cường địch ngầm móc nối muốn diệt trừ cho thống khoái; khi áp chế thì lời đồn và việc truy nã tạm hoãn.",
   "Cái_giá": "Chỗ dung thân ngày càng thu hẹp, bốn bề thọ địch, chỉ cần lộ chút sơ hở yếu đuối sẽ dẫn tới quần hùng chung tay xâu xé.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Vạch trần kẻ đứng sau màn trước mặt mọi người và liên tiếp chém đầu sỏ vây quét lập nên huyết uy, hoặc triệt để giả chết dịch dung từ bỏ tên cũ"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Thời khắc phong vân giao hội trọng đại, nhiều thế lực đỉnh cấp mượn danh nghĩa đại nghĩa bố trí đại trận vây quét tuyệt sát lấy thủ cấp",
    "Cảnh_báo": [
     "Dân gian dần rộ lên lời đồn độc ác bôi nhọ Nhân vật chính, Thế lực vốn trung lập có Thái độ lạnh tanh ngấm ngầm sát ý.",
     "Lệnh truy nã cùng tiền thưởng kếch xù từ nhiều phe dán khắp các đại thành, tai mắt bốn phía đã bắt đầu phong toả đường ra khỏi thành.",
     "Đêm phong vân đột biến, mấy vị cường địch Phong Hào chính tà đồng loạt kéo đến hợp vây, tuyệt sát đại trận bay lên không đoạn tuyệt mọi đường lui."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Thiên mệnh quy tâm",
    "Muôn sao vây trăng",
    "Phong phạm danh môn"
   ],
   "Phong_vị": "Thiên hạ đều bảo ngươi đáng chết, vậy thì xem đao của ai gãy trước."
  }
 ]
};

/* 由 源码/build.py 从 气运金手指/gemini交付/通用/口吻预设.json 自动生成，勿手改。 */
const GF_TONES = {
 "Hệ_thống": [
  {
   "Thiết_lập_sẵn": "Lãnh đạm máy móc",
   "Mô_tả": "Bản tin điện tử băng lãnh chuẩn xác, không mang gợn sóng tình cảm, chỉ trần thuật sự thật, con số cùng kết luận, tuyệt đối không nói thừa nửa câu vô ích.",
   "Tự_xưng": "Bản Hệ thống",
   "Cách_gọi": "Ký chủ",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Suy diễn Hoàn thành. Ký chủ nếu duy trì Dự định hiện hành, Ba ngày sau tỷ lệ sống sót là 0, kiến nghị đổi lộ trình ngay lập tức.",
    "Thâm Lam Cộng Điểm": "Điểm số khấu trừ hoàn tất. Mục tiêu Kỹ nghệ đã Thăng vọt lên đại thành, phản ứng đột phá của thể xác sẽ được thanh toán đồng bộ ở hiệp sau.",
    "Chư Thiên Đánh Thuê": "Kênh xuyên giới mở ra, Giới hạn chịu tải đã Khoá. Uỷ thác kết thúc hoặc tròn ba lượt sẽ lập tức cưỡng chế rời sân.",
    "Điểm Danh Ký Tên": "Kiểm tra toạ độ thông qua, Lần đầu điểm danh đạt thành. Phần thưởng đã ghi vào hàng đợi Chờ nhập, mời Ký chủ nhận tại hiện thế.",
    "Rút Thăm": "Rút đơn thanh toán hoàn tất, Phẩm giai trúng thưởng là tím. Cách mức sàn phẩm giai đỏ mười lượt rút còn bốn lần, Phần thưởng Chờ nhập."
   }
  },
  {
   "Thiết_lập_sẵn": "Bạn đểu độc miệng",
   "Mô_tả": "Khẩu khí của người quen cũ miệng cứng lòng mềm, giỏi cà khịa vạch trần khuyết điểm, càng nguy cấp càng thích quái gở thúc giục, miệng độc nhưng chưa từng làm hỏng chuyện.",
   "Tự_xưng": "Bổn đại gia",
   "Cách_gọi": "Gà mờ",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Gà mờ, ba ngày nữa đến tro cốt của ngươi cũng bị hất tung đều phết đấy, còn không mau đổi đường khác mà chạy?",
    "Thâm Lam Cộng Điểm": "Điểm số tích đến mốc meo rồi mới chịu tiêu à? Được, rót vào cho ngươi đấy, đau đến mức gào lên thì đừng có trách bổn đại gia.",
    "Chư Thiên Đánh Thuê": "Đánh không lại liền gọi người, gà mờ ngươi cũng biết thân biết phận đấy. Đứng cho vững, vị gia đó nhập thể ngay đây!",
    "Điểm Danh Ký Tên": "Chạy xa tít mù tắp thế này mới lần tới bảo địa này, đồ của Lần đầu điểm danh cũng ra trò đấy, đừng có cầm trong tay rồi lại làm mất nhé.",
    "Rút Thăm": "Vận may đen đến mức này cũng coi như độc bộ đại lục rồi, may mà mức sàn cứu bạn một mạng, mau nhận lấy ánh đỏ đi!"
   }
  },
  {
   "Thiết_lập_sẵn": "Bựa manh lắm lời",
   "Mô_tả": "Thích làm nũng, thích hùa theo, diễn sâu không ngừng nghỉ - một kẻ hoạt bát lắm lời, hở chút là vỗ tay kể công, luôn thích biến chuyện lớn thành gà bay chó sủa.",
   "Tự_xưng": "Tiểu Thống Tử",
   "Cách_gọi": "Ông chủ",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Ông chủ ông chủ không xong rồi! Vừa Suy diễn xong là ngày kia ngài sẽ bị ăn đòn đó, mau nghe lời Tiểu Thống Tử chuồn gấp đi thôi!",
    "Thâm Lam Cộng Điểm": "Ting ting ting Cộng điểm thành công! Ông chủ mau nhìn Bảng sáng lên rồi kìa, Tiểu Thống Tử vỗ tay đến đỏ cả tay rồi, mau khen em đi!",
    "Chư Thiên Đánh Thuê": "Oa! Lắc ra được một vị đại lão siêu hung dữ nhập thể rồi, ông chủ mau lùi lại hóng hớt, xem người ta giúp chúng ta dọn bãi nè!",
    "Điểm Danh Ký Tên": "Điểm danh thành công nè! Ông chủ ở đây điểm danh ra bảo bối hiếm có rồi, đã ghi vào Chờ nhập, lát nữa sẽ rõ ngay!",
    "Rút Thăm": "Quay nào quay nào—— ra ánh vàng rồi ra ánh vàng rồi! Ông chủ hôm nay vận may nổ tung, Tiểu Thống Tử sắp nhảy cẫng lên rồi!"
   }
  },
  {
   "Thiết_lập_sẵn": "Thiên Đạo cổ phong",
   "Mô_tả": "Thái Cổ thiên âm trang trọng cổ nhã, đạm mạc mênh mang, cú pháp chỉnh tề chuộng dùng đoản ngữ văn ngôn, nhìn xuống thịnh suy trần thế mà chẳng mất đi vài phần ý vị điểm hoá.",
   "Tự_xưng": "Ta",
   "Cách_gọi": "Tiểu hữu",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Thiên cơ đã diễn, Ba ngày sau Tử kiếp mai phục tiền lộ. Tiểu hữu nếu chịu đổi lối mà đi, vẫn còn một đường sinh cơ.",
    "Thâm Lam Cộng Điểm": "Đạo đồ tinh tiến, phá quan tại cử này. Điểm số đã hoá linh quang nhập thể, mong tiểu hữu tịnh tâm thể ngộ lần lột xác này.",
    "Chư Thiên Đánh Thuê": "Tinh môn rộng mở, anh linh dị giới ứng triệu giáng trần. Mượn lực ắt có phản phệ, sau ba lượt cần phải trả lại thân này thanh minh.",
    "Điểm Danh Ký Tên": "Linh địa mới đến, khí số tương hợp. Cơ duyên Lần đầu điểm danh lần này đã ghi vào sổ, chẳng mấy ngày sẽ hiển hoá trước mắt tiểu hữu.",
    "Rút Thăm": "Khí vận luân chuyển, tử khí đông lai. Kì trân quay được lần này đã định danh lục, đợi lúc nhập trần thế liền về trong tay tiểu hữu."
   }
  },
  {
   "Thiết_lập_sẵn": "Trung nhị nhiệt huyết",
   "Mô_tả": "Khẩu khí thiếu niên nhiệt huyết cháy bỏng rực lửa, mở miệng là số mệnh cùng thương khung, tự mang khí trường chiến ca, biến mỗi một thao tác đều thét vang kinh thiên động địa.",
   "Tự_xưng": "Nhiên Hồn Tinh Xu",
   "Cách_gọi": "Phá Giới Giả",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Phá Giới Giả! Quỹ tích số mệnh tăm tối Ba ngày tới đã chiếu vào con ngươi, hãy tự tay xé nát cục diện chết chóc kia đi!",
    "Thâm Lam Cộng Điểm": "Bùng cháy lên nào! Tiếng tù và đột phá cực hạn đã vang lên, luồng sức mạnh sục sôi này sẽ chấn động toàn bộ đại lục!",
    "Chư Thiên Đánh Thuê": "Vạn giới tinh môn ầm ầm mở rộng! Cường giả truyền kỳ hưởng ứng lời triệu hoán của thân này, giờ khắc này giáng lâm trong tay ngươi!",
    "Điểm Danh Ký Tên": "Dấu chân khắc ghi mảnh đất truyền kỳ! Tinh ấn Lần đầu điểm danh ầm ầm giáng xuống, kho báu tuyệt thế đang hiệu triệu danh xưng Phá Giới Giả!",
    "Rút Thăm": "Mười lần rút số mệnh đánh cược toàn bộ Khí vận! Cột sáng đỏ rực xông thẳng thương khung, hãy chứng kiến khoảnh khắc kỳ tích giáng lâm đi!"
   }
  },
  {
   "Thiết_lập_sẵn": "Quản gia ôn nhu",
   "Mô_tả": "Chấp sự già riêng lễ số vẹn toàn, ôn hoà chu đáo, trước sau luôn bận tâm an nguy cùng thể diện của Nhân vật chính, lúc Nhắc nhở Rủi ro cũng luôn nhẹ nhàng êm tai.",
   "Tự_xưng": "Chấp sự",
   "Cách_gọi": "Các hạ",
   "Nghe_thử": {
    "Mô Phỏng Tương Lai": "Các hạ, Suy diễn Ba ngày tới đã thoả đáng, phía trước e có đá ngầm, chấp sự đã đánh dấu lối đi có thể tránh né cho ngài.",
    "Thâm Lam Cộng Điểm": "Đã theo lời dặn của các hạ Hoàn thành Cộng điểm, khi đột phá kinh mạch hơi trướng, xin các hạ hãy tìm một gian tĩnh thất để điều tức thoả đáng.",
    "Chư Thiên Đánh Thuê": "Các hạ, cao nhân ứng triệu đã đến trước cửa. Sau khi thoái trường hồn lực sẽ có hao tổn, chấp sự đã chuẩn bị xong Nhắc nhở điều dưỡng tiếp theo.",
    "Điểm Danh Ký Tên": "Lần đầu điểm danh danh thắng Hôm nay đã thay các hạ đăng sổ, Thu hoạch kì trân đã vào Chờ nhập, lát nữa là có thể thong dong thu nhận.",
    "Rút Thăm": "Chúc mừng các hạ, lần mở hòm này mừng nhận trân phẩm bậc tím, đã ghi vào hồ sơ thoả đáng, đợi ngài rảnh rỗi sẽ kiểm tra nhận lại."
   }
  }
 ],
 "Bot_trưởng_nhóm": [
  {
   "Thiết_lập_sẵn": "Quản sự chính vụ",
   "Tên_gọi": "Quản Trị Viên Vạn Giới",
   "Cách_gọi": "Chư vị Thành viên nhóm",
   "Mô_tả": "Phát thanh viên việc nhóm đoan trang túc mục, dùng từ chuẩn mực can trường súc tích, phụ trách tuyên đọc bạn mới Vào nhóm, Lì xì vào sổ, Tiết lộ ứng nghiệm cùng thông cáo Uỷ thác.",
   "Nghe_thử": "Thông cáo chư vị Thành viên nhóm: Thành viên mới đã kết nối vào kênh dị Thời không, Lì xì và Uỷ thác mà cao nhân để lại đều đã hiệu lực."
  },
  {
   "Thiết_lập_sẵn": "Thị tỉnh hóng hớt",
   "Tên_gọi": "Linh Đang Hóng Hớt",
   "Cách_gọi": "Các vị đại lão",
   "Mô_tả": "Phong cách chưởng quầy quán trà hoạt bát thích tụ tập náo nhiệt, chuyên thích thổi phồng cảnh người mới Vào nhóm, giục giật Lì xì, vây xem cảnh tượng cả nhóm bùng nổ sau khi Tiết lộ ứng nghiệm.",
   "Nghe_thử": "Keng keng keng! Các vị đại lão mau ra đón người mới nè, vừa có người cải mệnh thành công tung ra Lì xì lớn, tay chậm là hết đó nha!"
  },
  {
   "Thiết_lập_sẵn": "Tư nghi điện cổ",
   "Tên_gọi": "Tư nghi Tinh Các",
   "Cách_gọi": "Chư vị đạo hữu",
   "Mô_tả": "Tư lễ Tinh Các thâm trầm nhã nhặn cổ vận, giỏi dùng nhã ngữ kim thạch xướng danh người mới nhập tiệc, ghi chép thiên cơ ứng nghiệm cùng tạ lễ dị Thời không kính dâng, phong thái cực cao.",
   "Nghe_thử": "Ngân hà cộng hưởng, khách mới nhập tiệc. Chư vị đạo hữu lắng nghe: Thiên cơ phen trước đã ứng nghiệm, tạ lễ Phong kín đưa tới trong nhóm."
  },
  {
   "Thiết_lập_sẵn": "Quản trị nhóm độc mồm",
   "Tên_gọi": "Bàn Tính Sắt trực ban",
   "Cách_gọi": "Mọi người trong nhóm",
   "Mô_tả": "Quản trị viên giữ luật tinh minh độc mồm, thường ngày chuyên thích giục nộp Lì xì, bóc mẽ chém gió, tính toán Uy vọng tăng giảm, lúc báo tin vui cũng phải tiện mồm châm chọc đôi câu.",
   "Nghe_thử": "Mọi người trong nhóm đừng lặn giả chết nữa, người mới vào cửa mà còn không phát Lì xì? Đoạn Tiết lộ ban nãy thế mà ứng nghiệm thật rồi."
  }
 ]
};

/* 由 源码/build.py 从 气运金手指/gemini交付/通用/通用奖池.json 自动生成，勿手改。 */
const GF_POOL = [{"Tên":"Thư tiến cử ngoại viện Sử Lai Khắc","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Thư tiến cử học phủ đỉnh cấp, nhờ đó miễn sơ thí vào thi và tăng nhẹ Danh vọng thế lực tương ứng; Thần giới đổi thành thiếp tiến cử tuần liệp.","Điểm_rơi":"khác","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực tương ứng với học phủ dòng chính thời đại này hoặc tổ chức Thần giới"},{"Tên":"Phi hoàng thạch thiết tinh (một túi)","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Ba mươi viên ám khí thủ pháp Đường Môn, đúc bằng sắt tinh, thủ pháp thuần thục có thể phá hồn lực hộ thể và đánh đoạn đối phương tích kỹ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Tiêu hao phẩm, sau khi ném ra cần tự mình thu hồi"},{"Tên":"Hàm Sa Xạ Ảnh","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Ám khí cơ quan ở cổ tay, cự ly gần bắn bất ngờ ba mươi sáu cây kim nhỏ, kỳ binh phòng thân của Hồn Sư bậc thấp, nạp đạn tiện lợi.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Kim thép cạn hết phải nạp đạn lại, khó xuyên thủng màn chắn hồn lực bậc cao"},{"Tên":"Bạch Hổ Chủy","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Đoản chuỷ sắc bén chất liệu cứng cỏi, có thể gọt sắt chém cây, thích hợp cho Hồn Sư sơ giai phòng thân cận chiến và thu thập nguyên liệu hồn thú.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":null},{"Tên":"Bình sữa tụ năng cấp 1","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí trữ hồn Cơ sở, bên trong chứa một ít hồn lực tinh thuần, hấp nạp ứng cấp lúc tác chiến có thể giảm nguy cơ cạn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Dùng hết phải nạp thêm hồn lực; Đấu La 1 đổi thành ngọc bội trữ hồn"},{"Tên":"Phôi trầm ngân bách đoán","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Phôi Kim loại rèn nhập môn, kết cấu đều khít, dùng để luyện tay tôi luyện trình độ rèn đúc hoặc chế tạo linh kiện binh khí Cơ sở.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":null},{"Tên":"Thuốc bột ngâm tắm Hồn Sư","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Bột thuốc cố bản thường trực của học viện, ngâm nước ấm có thể xoa dịu vết thương ngầm khi huấn luyện thể năng và tăng cường nhẹ gân cốt Hồn Sư sơ giai.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ từ đoạn 1 đến đoạn 2 Hiệu quả rõ rệt, tổng cộng ba thang"},{"Tên":"Túi tiền thời đại · Tiền lẻ","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Theo Bộ hiện tại quy đổi một trăm Kim hồn tệ hoặc Đồng liên bang, Đấu La tệ tương đương; Thần giới cùng Anh hùng truyện đổi thành vi trần thần lực vào Hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm cấm xuyên bộ dùng lẫn loại tiền, Thần giới cùng Anh hùng truyện không vào Ví tiền"},{"Tên":"Trà thanh tâm ninh thần (hũ)","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Linh trà thảo mộc ôn nhuận, sau khi uống trong Ba ngày minh tưởng không dễ bị tạp niệm khuấy nhiễu, giảm nhẹ mệt mỏi Tinh thần, các giai đoạn hằng ngày đều thích hợp.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không chống được xung kích Tinh thần bậc cao, không thể chồng nhiều tầng"},{"Tên":"Sách ghi chép tâm đắc Kỹ nghệ Cơ sở","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Sổ tay bách công tạp học, bất kỳ Mục Kỹ nghệ nào trên Bảng lam thẫm tăng một ít Tiến độ; không có Bảng đổi thành Nghề phụ Cơ sở tiến bộ nhẹ.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không phá được bình cảnh hồn hoàn và ngưỡng cửa bậc cao của nghề nghiệp"},{"Tên":"Phù vi quang Khí vận","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Mang theo bên mình gần Ba ngày tiểu cát hơi hiện; nếu Từ điều Khí vận của Nhân vật chính chưa đầy 9 điều, có thể nhân cơ hội thêm một Từ điều tích cực bậc trắng.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm giữ mức trần 9 điều cùng 2 màu, không đổi Từ điều ách vận"},{"Tên":"Túi bảo trì hồn đạo cao giai","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa sợi tinh thiết cùng chất trợ hàn hồn lực, có thể tu sửa khẩn cấp hồn đạo khí, cơ giáp hoặc Bộ phận phi Hạt nhân của đấu khải bị hư hại.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Đấu La 1 quy đổi thành hộp tu sửa ám khí tinh vi, không thể sửa chữa thần khí"},{"Tên":"Tiên linh lộ loãng","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Thanh lộ ngưng tụ từ tiên linh chi khí cực loãng, cường giả cao giai uống vào sẽ nhuận dưỡng kinh mạch, xoa dịu vết thương ngầm và mệt mỏi sau đại chiến.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Chỉ dùng để nhuận dưỡng hằng ngày, không tăng Cấp hồn lực cũng không đột phá Thần giai"},{"Tên":"Hồi Khí Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Hồi hồn đan hiệu nghiệm tức thì loại ba viên, trong Đấu La sau khi uống lập tức hồi phục ba thành Hồn lực tối đa, duy trì tác chiến khẩn cấp rất tốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Uống nhiều lần trong nửa ngày dược hiệu giảm một nửa, không vượt quá Hồn lực tối đa Hiện tại"},{"Tên":"Túi trữ vật","Phẩm_giai":"Bạch","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Túi vải không gian quy chuẩn của tu chân giới, trong Đấu La tương đương mười mét khối hồn đạo khí trữ vật, nhẹ gọn không tốn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thể cất chứa sinh vật sống, Ràng buộc bên mình chống trộm cắp"},{"Tên":"Bách Thảo Dịch","Phẩm_giai":"Bạch","Xuất_xứ":"Già Thiên","Ghi_chú":"Dược dịch thảo mộc tinh hoa của Linh Hư Động Thiên, trong Đấu La dùng làm linh dược tôi thể giai đoạn thấp, từ từ hồi phục Khí huyết và tôi luyện thể phách thời kỳ đầu.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Cấp 30 trở lên Hiệu quả mờ nhạt, tổng cộng hai bình nhỏ"},{"Tên":"Long Huyết (Bình nhỏ)","Phẩm_giai":"Bạch","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Dược tế tôi thể loài rồng thời đại quái thú, trong Đấu La có thể cường kiện cơ bắp gân cốt một cách ôn hoà, giúp Hồn Sư sơ giai củng cố căn cơ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Loại pha loãng dùng một lần, không chứa uy áp huyết mạch Long Thần"},{"Tên":"Dương Nguyên Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Mười viên đan dược thuần dương nguyên khí, trong Đấu La vừa có thể uống để hồi phục hồn lực và ôn dưỡng kinh mạch, vừa có thể làm Lợi thế giao dịch dị bảo.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Hồn Sư Thuộc tính băng cực hàn phải từ từ hoá giải để phòng ngừa băng hỏa xung đột nhẹ"},{"Tên":"Ngưng Khí Đan (Ba viên)","Phẩm_giai":"Bạch","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Đan dược tụ linh sơ giai, trong Đấu La sau khi uống tốc độ minh tưởng nạp hồn trong nửa tháng hơi tăng, cực kỳ thích hợp cho Hồn Sĩ và Hồn Sư xây dựng nền móng.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực từ đoạn 1 đến đoạn 2, không phá vỡ bình cảnh cấp 10"},{"Tên":"Đại Hoàng Đan","Phẩm_giai":"Bạch","Xuất_xứ":"Tru Tiên","Ghi_chú":"Linh đan bồi nguyên trị thương thường dùng của Thanh Vân Môn, trong Đấu La sau khi uống có thể nhanh chóng cầm máu vết thương ngoài và làm dịu chấn động nội phủ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Đối với đứt lìa chi, kỳ độc và tổn thương nặng do thần lực chỉ có tác dụng xoa dịu"},{"Tên":"Rượu Bắc Lương Lục Ngũ","Phẩm_giai":"Bạch","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Một bầu rượu đục giang hồ nồng đậm, uống vào thêm gan nâng khí, xua tan giá lạnh và mệt mỏi, dùng để kết giao hào kiệt tăng mạnh hảo cảm.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không tăng Cấp tương đương, chỉ nâng cao khí thế và hỗ trợ giao tiếp xã hội"},{"Tên":"An Hồn Phù Chú","Phẩm_giai":"Bạch","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Phù chú khắc văn bạc nguyên chất, trong Đấu La khi kích hoạt có thể an ủi Tinh thần bực bội hỗn loạn và trấn nhiếp oán hồn âm tà, khắc chế tà Hồn Sư giai đoạn thấp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tiêu hao một lần, vô hiệu trước áp chế thần thức cao giai"},{"Tên":"Tụ Linh Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Hoàn ngưng linh cơ sở của Linh Khê Tông, trong Đấu La giúp Hồn Sư sơ giai tụ hợp hồn lực trời đất xung quanh, tu luyện mười ngày tiến bộ vững chắc.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực từ đoạn 1 đến đoạn 2, tuyệt đối không phá vỡ bình cảnh hồn hoàn"},{"Tên":"Khí Huyết Đan (Ba viên)","Phẩm_giai":"Bạch","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Hoàn bổ máu thường dùng của võ phu, trong Đấu La sau khi uống nhanh chóng hồi phục Khí huyết và xoa dịu nhục thân mất sức, hệ cường công cùng hồn thú đều thích hợp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Không bồi bổ Tinh thần và hồn lực, mỗi ngày uống giới hạn một viên"},{"Tên":"Gia Cát Thần Nỏ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Nỏ mạnh cơ quan tinh xảo của Đường Môn, một lần bắn đồng loạt mười sáu mũi tên phá giáp uy lực, Hồn Sư giai đoạn thấp cũng có thể nhờ đó Uy hiếp Hồn Tôn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Bên trong lắp sẵn bốn mươi tám tên, dùng hết phải tìm thợ rèn chế tạo bổ sung"},{"Tên":"Nhị Thập Tứ Kiều Minh Nguyệt Dạ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí thắt lưng khảm hai mươi tư viên ngọc thạch, mỗi viên ngọc chứa không gian độc lập một mét khối, thuận tiện phân loại cất đồ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Không thể cất chứa sinh vật sống"},{"Tên":"Bí tịch Huyền Ngọc Thủ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt học luyện tay của Đường Môn, tu thành đôi bàn tay óng ánh như ngọc, có thể chống đỡ kịch độc thông thường ăn mòn và tay không đỡ đòn chém từ vũ khí sắc bén.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Từ sơ học đến nhập vi phải khổ luyện tuần tự"},{"Tên":"Bộ pháp Quỷ Ảnh Mê Tung","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Thân pháp tinh diệu của Đường Môn, bước chân hư thực khó lường, trong thực chiến nâng cao đáng kể khả năng né tránh dịch chuyển và cận chiến quần thảo.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":null},{"Tên":"Huyền Thuỷ Đan","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Linh đan tẩy tuỷ trân tàng của Sử Lai Khắc, bài trừ tạp chất trong cơ thể và giúp Hồn Sư giai đoạn thấp Thăng vững vàng một cấp hồn lực, củng cố căn cơ vững chắc.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2],"Hạn_chế":"Cấp 30 trở lên hiệu nghiệm mờ nhạt; Kẹt bình cảnh thì tích lực đợi hấp thu hồn hoàn giải phóng"},{"Tên":"Võ Hồn Tỉnh Mạch Lộ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dịch tinh lọc Bản nguyên võ hồn một cách ôn hoà, có thể khiến võ hồn phế hoặc bình thường cải thiện tiềm chất theo chiều hướng tốt, tối đa đạt Phẩm chất võ hồn ưu tú.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2],"Hạn_chế":"Không thêm võ hồn mới, võ hồn ưu tú trở lên dùng chỉ củng cố căn cơ"},{"Tên":"Thiên niên Kình Kiều","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Não kiều của hải hồn thú ngàn năm, nướng lửa ăn vào có thể cường kiện kinh mạch thể phách, mở rộng rõ rệt sức chịu đựng Niên hạn khi hấp thu hồn hoàn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Dược tính thiên về táo nhiệt, phải vận công hoá giải để phòng Khí huyết xao động"},{"Tên":"Trầm Ngân Thiên Đoán Nhất Phẩm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Kim loại thượng đẳng giai tài thiên đoán hữu linh, có thể dùng để chế tạo phôi Hạt nhân nhất tự đấu khải hoặc vỏ chính của hồn đạo khí cao giai.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Đấu La 1 quy đổi thành bách luyện tinh ngân giai tài, thuận lợi rèn đúc ám khí và trọng binh khí"},{"Tên":"Khế ước vào Thăng Linh Đài bạo động","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Khế ước đặc hứa của Truyền Linh Tháp, có thể miễn phí vào Thăng Linh Đài ảo để tôi luyện Niên hạn hồn linh; Đấu La 1 và Đấu La 2 quy đổi thành bí cảnh liệp thú đồ.","Điểm_rơi":"khác","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Vết thương trong Thăng Linh Đài tính theo Khí huyết hình chiếu, thu hoạch thật"},{"Tên":"Tôi luyện Niên hạn hồn hoàn trăm năm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Quầng sáng Bản nguyên hồn thú tinh khiết, khiến một hồn hoàn sẵn có của Nhân vật chính tăng thêm năm trăm năm Niên hạn, tăng cường uy năng hồn kỹ của hoàn đó.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thêm số hoàn mới, tổng Niên hạn không vượt quá mức trần chịu đựng của thể phách Hiện tại"},{"Tên":"Túi tiền thời đại · Hậu tư","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Quy đổi thành ba nghìn Kim hồn tệ theo Bộ hiện tại hoặc Đồng liên bang, Đấu La tệ tương đương giá trị; Thần giới và Anh hùng truyện quy đổi thành thần tinh thuần khiết đưa vào Hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ loại tiền tệ của bộ hiện tại, Thần giới và Anh hùng truyện không vào Ví tiền"},{"Tên":"Bách Chiến Thân Pháp Thục Luyện Ấn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tiến độ của một mục hồn kỹ hoặc thể phách bất kỳ trên Bảng Thâm Lam tăng mạnh; nếu không có Bảng thì quy đổi thành thân pháp đã có hoặc một môn hồn kỹ thuần thục thêm một bậc.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không trực tiếp phá vỡ bình cảnh hồn hoàn và Tầng thứ lớn"},{"Tên":"Sổ tay thần quan tuần giới","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép sở kiến sở văn tuần săn ở Thần giới cùng bí quyết khống thần, nghiên cứu có thể tăng một ít Điểm số tinh thần lực và mở rộng nhận thức về vị cách thần linh.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[4,5],"Hạn_chế":"Tuyệt đối không ban tặng thần vị hoặc thần khảo, chỉ trợ giúp thức hải ngưng luyện"},{"Tên":"Phôi đáy thần đoán Lam Dựng Đồng","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Phôi thô Kim loại hiếm của tinh hệ Long Mã, thích hợp đúc đấu khải và hồn đạo khí cao giai; Đấu La 1 đến Đấu La 3 quy đổi thành khối Trầm Ngân Biển Sâu.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Phải qua rèn đúc mới thành khí, bản thân không tăng chiến lực"},{"Tên":"Trúc Cơ Linh Dịch","Phẩm_giai":"Hoàng","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Dược dịch tẩy tuỷ do Tiêu Viêm luyện chế, trong Đấu La ngâm mình bảy ngày có thể củng cố kinh mạch giai thấp, tăng tốc tu luyện và tăng khả năng chịu áp lực từ hồn hoàn.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2],"Hạn_chế":"Từ cấp 30 trở lên hiệu quả rất nhỏ, giới hạn dùng một lần"},{"Tên":"Trúc Cơ Đan","Phẩm_giai":"Hoàng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Linh đan phá cảnh, trong Đấu La trợ giúp Hồn Sĩ đến Hồn Vương đột phá tiểu giai và bù đủ từ một đến hai cấp hồn lực, căn cơ càng vững chắc.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Kẹt bình cảnh cấp 10 thì tích luỹ lực đợi hấp thu hoàn giải phóng, không vượt Tầng thứ lớn"},{"Tên":"Nguyên Thạch (khối nhỏ)","Phẩm_giai":"Hoàng","Xuất_xứ":"Già Thiên","Ghi_chú":"Khối Nguyên Thạch chứa tinh khí trời đất, trong Đấu La có thể quy đổi thành tiền tệ dồi dào của phần tương ứng, hoặc trực tiếp hấp nạp để tăng tốc hồi phục hồn lực.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Thần giới và Anh hùng truyện không vào Ví tiền, chuyển vào Hành trang làm tinh khí tinh thể"},{"Tên":"Chân huyết hung thú (pha loãng)","Phẩm_giai":"Hoàng","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Bảo huyết pha loãng của Thái Cổ Di Chủng, trong Đấu La dùng làm huyết dịch tắm tôi thể như hồn thú cao giai, cường kiện Khí huyết, hồn thú dùng cũng làm tráng kiện huyết mạch.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Phải dùng lửa ấm pha loãng tắm thuốc, tránh nuốt chửng giai cao để phòng nổ huyết"},{"Tên":"Cửu Trọng Lôi Đao (ba tầng đầu)","Phẩm_giai":"Hoàng","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Ba tầng đầu của đao pháp điệp kình Cực Hạn Võ Quán, trong Đấu La dùng làm võ kỹ phát lực ám kình cận chiến, không Tiêu hao thêm hồn lực mà tăng bộc phát.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Uy lực chịu hạn chế bởi khả năng chịu áp lực của nhục thân và binh nhận, không thể vượt đoạn cưỡng sát"},{"Tên":"Thái Cực Huyền Thanh Đạo (quyển Ngọc Thanh)","Phẩm_giai":"Hoàng","Xuất_xứ":"Tru Tiên","Ghi_chú":"Quyển đầu nội công chính thống của Thanh Vân Môn, trong Đấu La dùng làm pháp minh tưởng trung chính bình hoà, củng cố vận chuyển hồn lực và có thể sơ bộ thông hiểu ngự vật.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Chỉ gồm bốn tầng đầu Ngọc Thanh, gặp bình cảnh vẫn phải hấp thu hồn hoàn"},{"Tên":"Tú Đông Xuân Lôi (song đao)","Phẩm_giai":"Hoàng","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Cặp danh đao Bắc Lương một thanh nhẹ nhàng thanh thoát một thanh trầm trọng, trong Đấu La tương đương binh nhận tinh lương cấp Thiên Đoán, sắc bén và cực kỳ dễ dẫn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Thuộc danh đao phàm binh, không kèm theo hồn kỹ tự thân"},{"Tên":"Ghim cài áo Thái Dương","Phẩm_giai":"Hoàng","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ghim cài áo chim Thái Dương hoàng kim ám sắc, trong Đấu La đeo vào có thể toả ra hơi ấm quang minh, khắc chế âm độc của tà võ hồn và bảo hộ thức hải thanh minh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Người sở hữu võ hồn hắc ám hoặc tà võ hồn khi đeo sẽ chịu hạn chế bởi đau đớn bỏng rát"},{"Tên":"Tử Khí Ngự Đỉnh Công","Phẩm_giai":"Hoàng","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Công pháp thổ nạp Hương Vân Sơn, trong Đấu La dẫn tử khí trời đất mở rộng nội tình kinh mạch, cần mẫn tu luyện lâu dài tăng nhẹ tốc độ hồi phục hồn lực.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Có hiệu quả theo tuần tự, không trực tiếp phá vỡ bình cảnh hồn hoàn"},{"Tên":"Vọng Khí Thuật (quyển sơ giai)","Phẩm_giai":"Hoàng","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Pháp môn quan khí của thuật sĩ Khâm Thiên Giám, trong Đấu La có thể xem lời đoán nguỵ, thu liễm khí cơ và phán đoán sơ bộ mạnh yếu hồn lực cùng hung cát của Mục tiêu.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thể nhìn thấu người cao hơn bản thân một Tầng thứ lớn hoặc bị thần thức che giấu"},{"Tên":"Long Tu Châm (bản tinh phát kim)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ba cây kỳ châm phát kim mảnh như sợi tóc, gặp hồn lực liền co lại khoan sâu vào cơ thể, là kỳ môn ám khí cực khó đề phòng của Đường Môn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Vật phẩm Tiêu hao một lần, khó xuyên qua hồn lực hộ thể của Phong Hào Đấu La"},{"Tên":"Như Ý Bách Bảo Nang","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí trữ vật bảo quản thực vật đỉnh cấp, bên trong có không gian rộng lớn, có thể trữ tiên thảo kỳ dược mà khiến dược tính không mất đi mảy may.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Có thể chứa kỳ trân cỏ cây cùng khí vật, không thể cất giữ thú sống và người"},{"Tên":"Ám Khí Bách Giải toàn quyển","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tổng cương cơ quan ám khí và thủ pháp Đường Môn, nghiên tập có thể tăng mạnh tạo nghệ chế tạo ám khí cùng thiết kế cơ quan hồn đạo.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đúc ám khí cao giai vẫn phải gom đủ vật liệu Kim loại tương ứng"},{"Tên":"Huyền Thiên Công (nội môn thiên)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Nội công Hạt nhân Đường Môn, hồn lực tinh thuần miên trường, tăng tốc hồi phục và kinh mạch rộng dẻo dai, tu luyện ở mỗi giai đều có lợi ích lâu dài.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Kẹt bình cảnh cấp 10 vẫn phải hấp thu hồn hoàn trước mới có thể Thăng tiếp"},{"Tên":"Tử Cực Ma Đồng (Giới Tử Cảnh)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn đồng thuật Đường Môn, tăng mạnh Điểm số tinh thần lực, nhìn thấu sơ hở nhỏ nhặt, và kèm theo xung kích chấn nhiếp Tinh thần Cơ sở.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Phải sớm hấp thu tử khí đông lai cần cù tu luyện, không vượt mức trần Tinh thần của phần tương ứng"},{"Tên":"Bát Biện Tiên Lan","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm ôn hoà của Băng Hỏa Lưỡng Nghi Nhãn, cố bản bồi nguyên khử tạp chất, khiến Nhân vật chính trong nửa năm sau đó nâng cao rõ rệt hiệu suất tu luyện minh tưởng.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Dược tính phát huy từ từ, không trực tiếp xông phá bình cảnh hồn hoàn"},{"Tên":"Cửu Phẩm Tử Chi","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Linh chi cấp Dược Vương ở Băng Hỏa, cố bản bồi nguyên, sau khi uống trực tiếp tăng tiến hồn lực từ hai đến ba cấp và tẩm bổ Khí huyết.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Kẹt bình cảnh thì tích luỹ lực trước đợi hấp thu hoàn giải phóng, từ cấp 60 trở lên hiệu quả giảm"},{"Tên":"Thăng Hồn Đan","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Linh đan phá giai quý hiếm của Sử Lai Khắc, luyện chế riêng cho Hồn Sư trung giai, sau khi uống hồn lực tinh thuần ngưng thực và Thăng chắc một cấp.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[2,3],"Hạn_chế":"Từ Hồn Tôn đến Hồn Vương hiệu quả tốt; Kẹt bình cảnh tích luỹ lực đợi hấp thu hoàn giải phóng"},{"Tên":"Khiên Vô Địch (cấp 6)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí phòng ngự cấp 6, trong ba hơi thở sau khi kích hoạt có thể kháng trực diện đòn dốc toàn lực cấp Hồn Đế đến Hồn Thánh, là trang bị tốt để thoát hiểm lúc tuyệt cảnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Nạp năng lượng tốn Ba ngày, không thể đỡ trực diện sát chiêu từ Phong Hào trở lên"},{"Tên":"Loạn Phi Phong Chuỳ Pháp","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ mượn lực điệp kích của Hạo Thiên Tông, liên chuỳ mượn thế tăng biên độ lực đạo từng tầng, cực kỳ thích hợp cho võ hồn hệ lực lượng và cường công bằng vũ khí nặng.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Đòn đánh liên hoàn gián đoạn phải tích thế lại, Tiêu hao Khí huyết khá lớn"},{"Tên":"Khế ước ấn hồn linh nghìn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khế ấn linh thức hồn thú nghìn năm ôn hoà, từ cuối Đấu La 2 có thể dung hợp làm hồn linh thay hoàn, Đấu La 1 quy đổi thành hồn hoàn nghìn năm tự nguyện.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Phải đợi hồn lực đạt bình cảnh mới hấp thu, không vượt mức trần chín hoàn bình thường"},{"Tên":"Tôi luyện Niên hạn hồn hoàn vạn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ tinh hoa hồn linh, khiến một hồn hoàn đã có của Nhân vật chính nâng cao Niên hạn ba nghìn năm, tăng cường rõ rệt uy năng hồn kỹ của hoàn đó.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Không tăng thêm số lượng hoàn, sau khi nâng cao không vượt mức trần chịu đựng của nhục thân"},{"Tên":"Cốt phù thông hành Long Cốc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cốt phù chứa tàn tức của cổ long, có thể mở ra cơ duyên tìm bảo vật ở ngoại vi Long Cốc và tăng nhẹ độ thân hoà với Long tộc; Đấu La 1/2 quy đổi thành phù dẫn đường hải đảo.","Điểm_rơi":"khác","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Chỉ làm tín vật vào sân và cơ duyên, không trực tiếp kèm theo chiến lực"},{"Tên":"Cơ duyên Từ điều dẫn (Tím)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khí cơ u minh dẫn dắt, ban cho Nhân vật chính một Từ điều Khí vận chính diện giai Tím, khiến cho tao ngộ về sau thêm phần trợ lực.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ mức trần 9 điều và 2 Thải, khi đủ số lượng chỉ đổi vận may không triệt tiêu vận rủi"},{"Tên":"Huyền Trọng Xích","Phẩm_giai":"Tử","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Trọng xích bằng Địa Linh Thạch, tại Đấu La mang vác nặng có thể tôi luyện thể phách và mài giũa khả năng khống chế hồn lực, khi dỡ áp lực bộc phát cận chiến tăng mạnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Nặng hơn ngàn cân, giai đoạn thấp cần lượng sức mang vác tránh tổn thương gân cốt"},{"Tên":"Đại Diễn Quyết (sơ thiên)","Phẩm_giai":"Tử","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Hai tầng đầu của thần công luyện thần, tại Đấu La tăng mạnh điểm số tinh thần lực và có thể nhất tâm đa dụng, cực kỳ có lợi cho việc thao túng nhiều hồn đạo khí.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Tu tập khá hao tâm thần, mức tăng tinh thần lực vẫn bị phong mức trần theo bộ hiện tại"},{"Tên":"Nguyên Thiên Thư (tàn thiên)","Phẩm_giai":"Tử","Xuất_xứ":"Già Thiên","Ghi_chú":"Tàn quyển bí lục tầm nguyên khán mạch, tại Đấu La hoá thành tuyệt học tìm quặng tìm bảo vật và nhận biết địa thế, giúp tìm kiếm tiên thảo, quặng mỏ và di tàng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Thiên về thăm dò tìm báu vật, không trực tiếp cung cấp uy năng đối chiến trực diện"},{"Tên":"Đả Thần Thạch (mảnh vỡ)","Phẩm_giai":"Tử","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Mảnh đá kỳ dị, tại Đấu La ném ra mang kỳ hiệu phá giáp chấn hồn lại thông hiểu suy diễn trận văn, có thể kiêm làm ám khí và đá phụ trợ khắc ấn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Mảnh vỡ không phải Thập Hung thể sống, uy lực công phạt bị phong mức trần theo cấp tương đương của người nắm giữ"},{"Tên":"Độn Thiên Thoa","Phẩm_giai":"Tử","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Phi thoa tổ hợp niệm lực, tại Đấu La đóng vai hồn đạo khí tinh thần cao giai, dựa vào tinh thần lực ngự sử kiêm cả phi hành, khoan đâm và hộ thuẫn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Cần tinh thần lực từ Linh Thông cảnh trở lên để giá ngự, uy lực bị phong mức trần theo giai đoạn hiện tại"},{"Tên":"Thiên Lân Cổ Kích","Phẩm_giai":"Tử","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Trọng kích cổ mộ kèm thế kích Thiên Lân, tại Đấu La đóng vai trọng binh khí cường công cao giai, vung chém mang theo sát khí vảy rồng và mũi nhọn phá giáp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Uy lực bị phong mức trần theo hồn lực và thể phách của người nắm giữ, không vượt tầng thứ lớn"},{"Tên":"Tinh Thần Ma Bàn Quán Tưởng Pháp","Phẩm_giai":"Tử","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Pháp môn ngưng cối xay trong thức hải tôi luyện niệm lực, tại Đấu La làm tinh thuần điểm số tinh thần chi hải, đồng thời tăng cường rõ rệt năng lực kháng mị hoặc tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Mỗi ngày tĩnh tu giới hạn một tuần hương, kiêng kỵ ép buộc quá độ làm tổn thương thức hải"},{"Tên":"Thương Tâm Hoa","Phẩm_giai":"Tử","Xuất_xứ":"Tru Tiên","Ghi_chú":"Bí bảo hoa ngọc trắng muốt, tại Đấu La rải cánh hoa ngợp trời mê hoặc tâm thần lại giấu độc tính mãnh liệt, đóng vai hồn đạo khí cao giai hệ khống chế và hệ độc.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Uy năng bị phong mức trần theo cấp tương đương của nhân vật chính, không phá được miễn dịch tinh thần cực cao"},{"Tên":"Lưỡng Tụ Thanh Xà Kiếm Quyết","Phẩm_giai":"Tử","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Chiêu kiếm trứ danh của kiếm thần, tại Đấu La hoá thành tuyệt kỹ kiếm khí sắc bén tự sáng tạo, hai ống tay áo ánh xanh cuộn trào, cực kỳ giỏi tập kích tầm trung và gần.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tu giả khí võ hồn hoặc kiếm đạo càng tốt, tiêu hao hồn lực tính theo hồn kỹ đồng giai"},{"Tên":"Dương Viêm Phù Chú","Phẩm_giai":"Tử","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ba tấm phù chú liệt dương đúc bằng vàng kim, tại Đấu La thôi động sẽ bộc phát quang diễm rực lửa thần thánh, chuyên khắc chế tà võ hồn bóng tối và vong linh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tổng cộng ba tấm vật phẩm tiêu hao, uy lực bị phong mức trần theo sát chiêu cường công cùng giai đoạn"},{"Tên":"Hàn Môn Dưỡng Niệm Quyết","Phẩm_giai":"Tử","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Bí pháp lấy hàn ngưng niệm, tại Đấu La tăng mạnh điểm số tinh thần lực và cường hoá khả năng khống chế sân băng hàn, tu giả hệ băng làm ít công nhiều.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tu giả thuộc tính hỏa tu tập cần tiến hành chậm rãi để phòng băng hỏa xung khắc"},{"Tên":"Mảnh vỡ Địa Thư (kính đơn)","Phẩm_giai":"Tử","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Gương nhỏ bằng ngọc thạch, tại Đấu La đóng vai hồn đạo khí chứa đồ cầm tay 50 mét khối, đồng thời có thể khắc ghi lại tin nhắn một chiều để truyền tin cho người thân và bạn bè.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Chỉ gồm chứa đồ và để lại tin nhắn cự ly ngắn, không kèm chức năng trò chuyện nhóm xuyên thời không"},{"Tên":"Bạo Vũ Lê Hoa Châm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cơ quát ám khí thứ hai của Đường Môn, bên trong đặt 27 cây kim Trầm Ngân Biển Sâu, uy thế phát ra đột ngột đủ để trọng thương Hồn Thánh cho đến Phong Hào.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Một hộp cơ quan 27 cây kim, bắn xong phải tìm Thần Tượng chế tác lại kim bạc"},{"Tên":"Kê Quan Phượng Hoàng Quỳ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm thuần dương từ Băng Hỏa, giúp võ hồn thuộc tính hỏa hoặc loài cầm trừ khử tạp chất tà hỏa, đề thuần bản nguyên và thăng phẩm chất võ hồn.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đủ tam sinh chỉ theo hướng tiến hoá không thêm võ hồn thứ tư, tối đa thần cấp"},{"Tên":"Thuỷ Tiên Ngọc Cơ Cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm Băng Hỏa, nhuận gân bổ cốt, khí tức thông suốt, sau khi dùng hồn lực tiến thẳng và cải thiện rõ rệt tốc độ tu luyện cùng thể phách về sau.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Kẹt bình cảnh tích lực đợi hấp thu hoàn phóng thích, tuyệt đối không phá mức trần của bộ hiện tại"},{"Tên":"U Hương Khỉ La Tiên Phẩm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Dược vương tiên phẩm, mang theo bên mình có thể khắc chế trăm độc thế gian và trung hoà sương độc, bảo hộ tâm thần khỏi chướng khí độc xâm nhập, chí bảo kháng độc trong quần chiến.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Chỉ khắc kỳ độc và chướng khí, không chống đỡ được áp chế bằng hồn lực cùng thần lực thuần tuý"},{"Tên":"Lam Ngân Lĩnh Vực (hạt giống thảo mộc)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phôi thai lĩnh vực thiên phú thân hoà thực vật, nơi cỏ cây tươi tốt cảm tri và dòng hồi lưu hồn lực tăng mạnh, có thể theo thực lực từng bước tiến hoá.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Thuộc lĩnh vực bình thường, chịu ảnh hưởng từ môi trường và không thể áp chế lĩnh vực thần cấp"},{"Tên":"Hồn Cốt Chân Trái Truy Phong Chi Cấp Tốc Tiền Hành","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái hệ phong vạn năm, ban cho kỹ năng đạp không cực tốc và bộc phát tật ảnh, nâng cao mạnh khả năng truy đuổi đào tẩu mẫn công và né tránh vượt cấp.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Vị trí chân trái đã chiếm thì giảm quy đổi thành cốt gốc tăng niên hạn 5000 năm hoặc vào hành trang"},{"Tên":"Đầu Cốt Trí Tuệ Chi Tinh Thần Ngưng Tụ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt đầu 50.000 năm hiếm thấy, tăng mạnh điểm số tinh thần lực và đính kèm hồn cốt kỹ tia sáng tinh thần khống chế mạnh, tiên thủ trong quần chiến cực mạnh.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Vị trí đầu cốt đã chiếm thì giảm quy đổi thành điểm số tinh thần lực tăng mạnh hoặc vào hành trang"},{"Tên":"Hồng Trần Tí Hữu (hồn đạo khí hộ thân)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bộ kích hoạt hộ thân đỉnh phong Minh Đức Đường, gặp sát chiêu chí mạng sẽ tự động mở màn chắn cao giai cản lại một kiếp, đổi lấy cơ hội thoát hiểm.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Sau khi kích hoạt phải hồi chiêu 7 ngày điểm danh, không thể gượng chống thần uy vượt tầng thứ lớn"},{"Tên":"Bản vẽ hạt nhân cơ giáp cấp đen","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Toàn cảnh bản vẽ thiết kế và chế tạo siêu cấp cơ giáp, tăng mạnh tạo nghệ thiết kế chế tạo; Đấu La 1/2 giảm quy đổi thành bản vẽ chiến xa hồn đạo cỡ lớn cao giai.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Giá ngự cơ giáp cấp đen cần Hồn Đế và tinh thần lực từ Linh Hải cảnh trở lên"},{"Tên":"Hoàng Kim Long Thể (huyết mạch sơ giai)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thôi động khí huyết hoá lân phiến hoàng kim hộ thể tăng lực, cường công chống đòn thời gian ngắn sánh ngang cự thú đồng giai, hồn thú đạt được cũng tăng cường uy áp huyết mạch.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tiêu hao khí huyết chứ không phải hồn lực, uy năng bị phong mức trần theo cấp tương đương"},{"Tên":"Tuỷ Tôi Luyện Hồn Hoàn Mười Vạn Năm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tuỷ bản nguyên hồn thú mười vạn năm tinh thuần, khiến niên hạn của một hồn hoàn cao giai tăng 15.000 năm, có thể giúp bước vào hồng hoàn mười vạn năm.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Không thêm mới số hoàn, tổng niên hạn không vượt quá sức chịu đựng nhục thân hiện tại của nhân vật chính"},{"Tên":"Tráp Tinh Thạch Thiên Dưỡng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch Thiên Dưỡng quý hiếm của Tinh hệ Long Mã, quy đổi thành tiền tệ thời đại kếch xù theo bộ hiện tại; Thần giới và Anh hùng truyện giảm quy đổi thành thần tinh độ thuần cao vào hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ loại tiền tệ của bộ hiện tại, Thần giới và Anh hùng truyện không vào Ví tiền"},{"Tên":"Dẫn Lộ Thí Luyện Hải Thần Chi Quang","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mượn uy áp bậc thang Hải Thần Chi Quang tôi thể ngộ đạo 10 ngày điểm danh, cực kỳ củng cố căn cơ hồn lực và tăng kháng áp tinh thần, mở rộng tiềm năng vững chắc.","Điểm_rơi":"khác","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Chỉ mượn uy áp bậc thang mài giũa, tuyệt đối không trực tiếp ban cho thần khảo hoặc thần vị"},{"Tên":"Tinh Thạch Phá Cảnh Ngộ Đạo Thâm Lam","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bất kỳ mục không phải bình cảnh nào trên bảng Thâm Lam tiến thẳng một tầng; không có bảng thì giảm quy đổi thành một môn công pháp hạt nhân hoặc hồn kỹ tự sáng tạo nhảy vọt đến tinh thông.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ bình cảnh hồn hoàn, không thể vượt hoàn cưỡng ép thăng cấp hồn lực"},{"Tên":"Áp Chế Vận Rủi Phù","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Khiến một từ điều vận rủi đang hiệu lực của nhân vật chính chuyển sang trạng thái áp chế nhằm làm chậm phản phệ; nếu không có vận rủi thì tặng một từ điều chính diện giai đỏ.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không thể trực tiếp xoá bỏ tử kiếp tuyệt đối, đồng thời không vượt mức trần 9 điều và 2 Thải"},{"Tên":"Bồ Đề Hoá Thể Diên","Phẩm_giai":"Hồng","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Lục phẩm hiếm đời linh dịch, tại Đấu La có thể trừ khử bá đạo kỳ độc, tẩy rửa thân thể cùng trợ giúp xung kích cao giai tiểu cảnh, căn cơ không tì vết.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Kẹt bình cảnh trước tích lực đợi hấp thu hoàn, tuyệt không vượt đại tầng thứ"},{"Tên":"Phong Lôi Dực","Phẩm_giai":"Hồng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Phong lôi độn tốc bí bảo, tại Đấu La tương đương cao giai phong lôi phi hành hồn đạo khí, cực tốc truy địch cùng tuyệt cảnh độn đào vô song.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Độn tốc theo Nhân vật chính Cấp tương đương phong đỉnh, không vượt đại tầng thứ phá không"},{"Tên":"Bồ Đề Tử","Phẩm_giai":"Hồng","Xuất_xứ":"Già Thiên","Ghi_chú":"Cổ sát ngộ đạo phật bảo, tại Đấu La mang bên mình Bế quan có thể tăng mạnh tinh thần lực Điểm số, cùng cực lớn gia tốc lĩnh vực cùng tự sáng tạo kỹ lĩnh ngộ.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Trợ ngộ đạo không trực tiếp cộng Cấp hồn lực, chịu ước thúc mức trần Tinh thần Bộ hiện tại"},{"Tên":"Huyết Lạc Tinh (một viên)","Phẩm_giai":"Hồng","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Huyết Lạc thế giới kỳ tinh, tại Đấu La nhẫn kịch thống luyện hoá có thể tăng mạnh nhục thân gien cùng không gian khế hợp, nội hàm chiến lực tăng vọt.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Dung hợp cực đau cùng cả đời giới hạn dung ba viên, nghiêm thủ Bộ hiện tại phong đỉnh"},{"Tên":"Đại Hoang Tù Thiên Chỉ (quyển bốn ngón)","Phẩm_giai":"Hồng","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Đại Hoang cổ tông tạo hoá võ học, tại Đấu La hoá thành tứ trọng tiến dần tự sáng tạo tuyệt kỹ, uy thế ngón tay trấn áp có thể phá phòng ngự đồng giai.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Trọng cao Tiêu hao cực lớn hồn lực, uy năng theo Cấp tương đương phong đỉnh"},{"Tên":"Cực Cảnh Linh Thức Cảm Ngộ","Phẩm_giai":"Hồng","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Một tia huỷ diệt cực cảnh duệ ý, tại Đấu La khiến ba trận thực chiến tinh thần xung kích cùng công phạt xuyên thấu tăng vọt, đồng giai cực khó đỡ nổi.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Giới hạn ba trận kích chiến, quá cương dễ gãy cùng không thể vượt Cấp cưỡng sát thần linh"},{"Tên":"Thiên Nha Thần Kiếm","Phẩm_giai":"Hồng","Xuất_xứ":"Tru Tiên","Ghi_chú":"Cửu thiên chính đạo linh kiếm, tại Đấu La tương đương quang lôi thần thánh hệ cao giai khí binh, hạo nhiên kiếm khí chuyên khắc tà võ hồn cùng âm sát.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Tà võ hồn người tu luyện khó có thể ngự trị, uy năng theo giai đoạn người cầm phong đỉnh"},{"Tên":"Đại Hoàng Đình (ba tầng quán đỉnh)","Phẩm_giai":"Hồng","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Võ Đang hạo nhiên đạo môn nội lực, tại Đấu La hoá thành tinh thuần hồn lực trợ Thăng tiểu giai cùng mở rộng kinh mạch, dư vị kéo dài hộ thân.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Kẹt mười Cấp bình cảnh tích lực đợi hấp thu hoàn phóng thích, tuyệt không vượt đại tầng thứ"},{"Tên":"Thâm Hồng Nguyệt Miện","Phẩm_giai":"Hồng","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Phi hồng kỳ sức, tại Đấu La kích phát có thể mở ra phi hồng trăng tròn lĩnh vực, tăng mạnh độn tốc tự lành cùng ổn định thức hải phòng điên cuồng.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thuộc bình thường cao giai lĩnh vực, không thể áp chế thần cấp lĩnh vực"},{"Tên":"Vĩnh Dạ Tán","Phẩm_giai":"Hồng","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Hắc quang hộ thể linh tán, tại Đấu La giương mở hình thành đại phạm vi phòng hộ kết giới cùng hấp thu năng lượng xung kích, phòng ngự quần chiến cực tốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Cường độ phòng ngự theo hồn lực người cầm phong đỉnh, không cản thần kích vượt đại tầng thứ"},{"Tên":"Thiên Địa Nhất Đao Trảm (thiên đao ý)","Phẩm_giai":"Hồng","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Chứa đạo vận võ phu không gì cản nổi, tại Đấu La hoá thành tự sáng tạo tuyệt kỹ bộc phát cao, tụ lực một đao cực giỏi phá phòng trảm trận.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vung ra sau Khí huyết hồn lực sụt giảm dữ dội, uy lực theo Cấp tương đương phong đỉnh"},{"Tên":"Vọng Xuyên Thu Thuỷ Lộ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa tiên phẩm, trợ tu đồng thuật cùng bạo tăng tinh thần lực Điểm số, có thể nhìn thấu ẩn nấp cùng sơ hở ảo tượng, chí bảo hệ tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Phải tĩnh tâm minh tưởng Ba ngày luyện hoá, không vượt mức trần tinh thần lực Bộ hiện tại"},{"Tên":"Kỳ Nhung Thông Thiên Cúc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa trung tính tiên phẩm, ăn vào Khí vận tứ chi huyết thông bát mạch, luyện thành thể phách kim cương bất hoại, chịu áp lực hồn hoàn tăng lớn.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không phá bình cảnh hồn hoàn, tăng phúc thể phách theo giai đoạn Hiện tại hợp lý phong đỉnh"},{"Tên":"Khỉ La Uất Kim Hương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa hoa quý tiên phẩm, dẫn thiên địa linh khí trợ khí võ hồn hoặc thực vật võ hồn Tiến hoá lương tính thăng phẩm, phá vỡ hạn chế bẩm sinh.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đủ tam sinh chỉ theo hướng tiến hoá không thêm võ hồn thứ tư, tối đa thần cấp"},{"Tên":"Băng Hỏa Luyện Kim Thân Bí Tuyền","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mượn Liệt Hỏa Hạnh Kiều Sơ cùng Bát Giác Huyền Băng Thảo điều hoà tuyền lực tôi thể, nhận băng hỏa song kháng cùng nội hàm nhục thân cường hoành.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Phải cắn răng cùng chống dược lực băng hỏa, nghiêm thủ giai đoạn Hiện tại phong đỉnh"},{"Tên":"Bát Chu Mâu (ngoại phụ cốt ấu thái)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngoại phụ hồn cốt có thể trưởng thành cực hiếm thấy, mang phong mang kịch độc cùng tiềm chất thôn phệ, theo Cấp hồn lực Nhân vật chính tuần tự Tiến hoá.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Vị trí ngoại phụ đã chiếm thì chuyển thành ngoại phụ cốt cũ tôi luyện hoặc vào Hành trang"},{"Tên":"Phật Nộ Đường Liên (một quả)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đỉnh cao cơ quan ám khí Đường Môn, uy năng bộc phát của một quả đủ để trọng thương thậm chí trảm sát Phong Hào Đấu La, uy hiếp chiến lược cực mạnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Tiêu hao một lần, không thể đánh xuyên đại tầng thứ thần linh nắm giữ thần vị"},{"Tên":"Đại Tu Di Chuỳ Bí Truyền","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hạo Thiên Tông chí cao bí pháp, đem hồn hoàn nổ tung hoá thành lực bộc phát thuần tuý, đổi lấy uy năng vượt Cấp cực lớn trong thời gian ngắn, phá địch tuyệt cảnh.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Nổ hoàn xong lập tức rơi vào cạn hồn lực cùng suy yếu nặng, không vượt đại tầng thứ"},{"Tên":"Sát Thần Lĩnh Vực (tàn ấn)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng đọng sát khí nồng liệt nhất của Sát Lục Chi Đô, mở ra làm yếu Thuộc tính Đối thủ cùng tăng phúc sát thế bản thân, theo thực chiến huyết chiến có thể Tiến hoá.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thuộc bình thường thiên phú lĩnh vực, không thể áp chế thần cấp lĩnh vực"},{"Tên":"Lam Ngân Hoàng Hữu Thối Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mười vạn năm sinh mệnh hữu thối cốt, kèm song kỹ lăng không phi hành cùng xuân phong xuy hựu sinh tự lành đứt chi siêu cường, khả năng duy trì đứng đầu đồng giai.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vị trí chân phải đã chiếm thì chuyển thành Niên hạn cốt cũ tăng vọt hoặc vào Hành trang"},{"Tên":"Thái Thản Cự Viên Tả Tí Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mười vạn năm lực lượng tả tí cốt, kèm song tuyệt kỹ Thái Thản Thương Khung Phá cùng Trọng Lực Nê Chiểu, khống chế hay cường công đều có bộc phát khủng bố.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[4,5],"Hạn_chế":"Vị trí cánh tay trái đã chiếm thì chuyển thành Niên hạn cốt cũ tăng ba vạn năm hoặc vào Hành trang"},{"Tên":"Ám Kim Khủng Trảo Hùng Hữu Chưởng Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hiếm đời cường công hữu tí chưởng cốt, kèm tuyệt kỹ xé rách Ám Kim Khủng Trảo, sắc bén vô song có thể phá giáp kiên cố cùng có tiềm năng trưởng thành.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Vị trí cánh tay phải đã chiếm thì chuyển thành Niên hạn cốt cũ thăng Cấp hoặc vào Hành trang"},{"Tên":"Sinh Linh Thủ Vọng Chi Nhận (khắc đao)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Phệ Linh khắc đao dung hợp Sinh Linh Chi Kim biến thành liệt bảng thần đao, tăng mạnh tỷ lệ khắc ấn Hạt nhân hồn đạo cùng đấu khải pháp trận đồng thời mang sinh cơ.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Không có Phệ Linh phản phệ, Giai vị thành khí vẫn chịu giai đoạn Hiện tại của Nhân vật chính phong đỉnh"},{"Tên":"Cực Trí Huyền Băng Tuỷ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hàn tuỷ do băng cực thần tinh ở Cực Bắc biến thành, có thể khiến võ hồn hệ băng hoá ra Thuộc tính Cực Trí chi Băng, có áp chế mạnh đối với băng hỏa bình thường.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Đầy tam sinh chỉ đi Tiến hoá không thêm võ hồn thứ tư, không phải hệ băng đổi thành vào Hành trang"},{"Tên":"Càn Khôn Tạo Hoá Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tiên đan vô thượng do Băng Hỏa dược linh luyện chế, khiến Phong Hào Đấu La hồn lực đại tiến cùng củng cố nội hàm cực hạn, trừ bỏ ám tật cao giai.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[4,5],"Hạn_chế":"Đấu La 1 đến Đấu La 3 nhân gian phong đỉnh Cấp 99, tuyệt không trực tiếp thành thần"},{"Tên":"Thiên Đoán Thần Tượng Thủ Trát Cùng Trầm Ngân Chuỳ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển rèn đúc cùng bảo chuỳ uẩn hàm áo nghĩa dẫn lôi phú mệnh, tăng mạnh tạo nghệ rèn đúc, trợ giúp từ tông tượng vững bước xung kích cảnh giới Thần Tượng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thành Thiên Đoán Thần Tượng vẫn cần hồn lực cùng tinh thần lực bản thân đạt chuẩn"},{"Tên":"Thẻ Tấn Giai Chính Vận","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khiến Nhân vật chính một Từ điều Khí vận chính diện Từ giai hồng trở xuống trực tiếp Tấn giai một giai; nếu không có mục có thể thăng thì đổi tặng cơ duyên giai kim.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ mức trần 9 điều cùng 2 màu thái, không thay đổi Từ điều ách vận"},{"Tên":"Vạn Pháp Thông Minh Ngộ Đạo Tinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảng Thâm Lam tùy chọn hai Mục Kỹ nghệ hồn kỹ không phải nút thắt Thăng thẳng một tầng; không có Bảng thì chuyển thành Độ thuần thục của hai môn Công pháp thăng vọt.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ nút thắt hồn hoàn, không thể vượt hoàn cưỡng ép tăng Cấp hồn lực"},{"Tên":"Côn Bằng Bảo Thuật (tàn văn)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Tàn thiên bảo thuật cực tốc âm dương của Thập Hung, tại Đấu La hoá thành bộc phát song cực cương nhu cùng bí năng độn tốc, thú thân hoá thành kỹ năng bản mệnh.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Uy năng lấy mức trần theo Cấp tương đương của Nhân vật chính, nghiêm cấm vượt đại Tầng thứ"},{"Tên":"Liễu Thần Pháp (chồi biếc)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Liễu Thần pháp tàn vận ẩn chứa sinh cơ khô vinh, tại Đấu La hoá thành hình thức ban đầu của Lĩnh vực vừa trị liệu vừa trói địch, trưởng thành theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Thuộc Lĩnh vực bình thường kiểu trưởng thành, không thể áp chế Lĩnh vực thần cấp"},{"Tên":"Ma Vân Đằng (cây con)","Phẩm_giai":"Kim","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Dây leo non của sinh mệnh thực vật vũ trụ, tại Đấu La nhỏ máu nhận chủ làm linh thực hộ thể bạn sinh, dần dần trưởng thành theo linh tài được cho ăn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Cả đời chỉ nhận một chủ nhân duy nhất, chiến lực vĩnh viễn không vượt qua đoạn vị Hiện tại của Nhân vật chính"},{"Tên":"Cổ Thần Quyết (thiên luyện thể một sao)","Phẩm_giai":"Kim","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Công pháp luyện thể chính thống của Cổ Thần, tại Đấu La ngưng tinh ở mi tâm để tôi luyện Khí huyết nhục thân cùng năng lực tự lành, tăng mạnh khả năng chịu áp lực khi vượt hoàn.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Chỉ gồm thiên Điểm tinh sơ kỳ, tu tập cần lượng lớn linh tài Khí huyết cung dưỡng"},{"Tên":"Xạ Thần Xa (dạng Phong linh)","Phẩm_giai":"Kim","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Cổ chiến xa Phong thú hồn của Lôi Thú, tại Đấu La có thể bắn ra đòn lôi kích tương đương đạn pháo hồn đạo định trang cấp chín, chấn động Phong Hào.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Mỗi lần bắn phải nạp năng lượng ba mươi Ngày điểm danh, không xuyên thủng đại Tầng thứ Thần Vương"},{"Tên":"Huyền Hỏa Giám","Phẩm_giai":"Kim","Xuất_xứ":"Tru Tiên","Ghi_chú":"Cổ kính vạn hỏa chi tổ của Phần Hương Cốc, tại Đấu La tăng cường cực lớn hồn kỹ hệ hỏa đồng thời ngự cực hàn, có thể dẫn thuần dương hỏa long phá trận.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Uy lực lấy mức trần theo Cấp tương đương của Nhân vật chính, tuyệt đối không ban tặng Thần vị"},{"Tên":"Kiếm ý Nhất Kiếm Khai Thiên Môn","Phẩm_giai":"Kim","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Phong tồn một sợi kiếm ý tuyệt đỉnh của Lục Địa Thần Tiên, tại Đấu La lúc nguy cục có thể mượn thế vung ra một kiếm kinh thiên, phá trận nghịch chuyển chiến cục.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[4,5],"Hạn_chế":"Chiêu sát thủ dùng một lần, uy lực lấy mức trần đại Tầng thứ Hiện tại không trảm Thần Vương"},{"Tên":"Thái Bình Đao (dạng phong ấn)","Phẩm_giai":"Kim","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Thần binh phá pháp do Giám Chính tặng, tại Đấu La phong mang có thể chém rách Lĩnh vực cùng giai và trói buộc hồn kỹ, dần giải Phong theo Cảnh giới.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Dạng phong ấn chỉ phá quy tắc cùng đoạn, tuyệt đối không vượt đại Tầng thứ trảm thần"},{"Tên":"Tương Tư Đoạn Trường Hồng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Vương của tiên phẩm, phải xích thành nhỏ máu nhận chủ, mang theo bên mình bảo hộ tâm mạch tránh tai ách dị thường, che giấu khí tức hồn thú và giúp thoát thai hoán cốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tâm niệm không thành thì hoa rụng cự tuyệt chủ nhân; lấy mức trần theo đoạn không phá thẳng nút thắt"},{"Tên":"Sinh Linh Chi Kim (khối Bản nguyên)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bản nguyên Kim loại sinh mệnh hiếm thấy trên đời, lớn mạnh biển Tinh thần và nuôi dưỡng sinh cơ miên viễn, dần dần luyện hoá hấp thu theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Dần mở khoá hiệu dụng theo đoạn vị Hiện tại, tuyệt đối không vượt đại Tầng thứ của Bộ hiện tại"},{"Tên":"Tự Nhiên Chi Chủng (mầm Cây Vĩnh Hằng)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Hạt giống sinh mệnh non của Cây Vĩnh Hằng, bồi dưỡng Khí huyết hồn hạch đồng thời thân hoà năng lượng sinh mệnh trời đất, Hồn Sư nhân loại và hồn thú đều thích hợp.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Bản nguyên kiểu trưởng thành, lấy mức trần theo Bộ hiện tại tuyệt đối không ban tặng Thần vị"},{"Tên":"Hãn Hải Càn Khôn Tráo (dạng nhận chủ)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bao gồm hiệu quả ẩn thân, phòng hộ và càn khôn định thần, bên trong ẩn chứa ánh sáng thân hoà Hải Thần, lúc nguy cục hộ thân hay khống chế địch đều thuộc hàng tuyệt phẩm.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Lấy mức trần theo đoạn Hiện tại, chỉ làm dẫn đường thân hoà tuyệt đối không trực tiếp ban Thần vị"},{"Tên":"Hoàng Kim Long Thương (chín tầng phong ấn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Thần thương Bản nguyên Kim Long Vương, đâm trúng địch có thể thôn phệ năng lượng phản bổ Khí huyết người cầm, dần giải Phong từng tầng theo Cấp tương đương của Nhân vật chính.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Dạng phong ấn lấy mức trần theo đoạn Hiện tại, tuyệt đối không vượt đại Tầng thứ thôn phệ thần"},{"Tên":"Xương thân Băng Bích Đế Hoàng Hạt","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Xương thân Băng Cực trí do hung thú Cực Bắc để lại, kèm song tuyệt kỹ đồng thời tăng mạnh kháng áp hệ băng, đỉnh cao trân bảo xương thân.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vị trí xương thân đã chiếm thì đổi xương thân ban đầu tăng Niên hạn hoặc vào Hành trang"},{"Tên":"Thần Ban Hồn Hoàn (Chí Tôn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Dựa theo cực hạn thể phách của người hấp thu ngưng tụ ra hồn hoàn chạm nóc phù hợp nhất, phớt lờ mức trần Niên hạn săn giết và chắc chắn đi kèm hồn kỹ cực phẩm.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Phải đạt nút thắt hồn hoàn cấp 10 mới hấp thu, không vượt mức trần chín hoàn bình thường, chưa thành thần tuyệt đối không ban hồn hoàn thần cấp"},{"Tên":"Vảy tàn Hạt nhân Long Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ẩn chứa uy áp Bản nguyên Long Thần, giúp Võ hồn loài rồng hoặc đỉnh cấp Tiến hoá theo hướng tốt để thăng phẩm; cơ duyên năm đoạn Thần Vương có thể dẫn phát Tiến hoá siêu thần.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Đủ Tam sinh chỉ đi theo Tiến hoá không thêm Võ hồn thứ tư; bốn đoạn trở xuống tối đa thần cấp"},{"Tên":"Hạt nhân Cực Băng Thiên Vực (tàn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh vực hàn băng do Mảnh vụn Băng Thần Chi Tâm ngưng tụ thành, triển khai đóng băng áp chế cường địch cùng giai và tăng cường cực lớn uy năng Thuộc tính băng.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[4,5],"Hạn_chế":"Lấy mức trần theo đoạn Hiện tại, bốn đoạn thuộc Lĩnh vực tuyệt đỉnh phàm gian không ban tặng Thần vị"},{"Tên":"Sổ tay Song Hồn Hạch Âm Dương Hỗ Bổ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển ngưng kết song hồn hạch chí cao, tu thành khiến hồn lực sinh sôi không ngừng, nội hàm chiến lực tăng vọt, sánh ngang căn cơ tuyệt đỉnh cực hạn.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[4,5],"Hạn_chế":"Phải Từ Phong Hào Đấu La trở lên mới bắt đầu tu luyện, tuyệt đối không vô cớ phá trăm cấp thành thần"},{"Tên":"Tàn vết kiếm ý Tam Giới Thẩm Phán","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Phong tồn một sợi kiếm vận do quyền trượng của ngũ đại Thần Vương hợp đúc, lúc nguy cục có thể hoá thành sát chiêu phá trận tuyệt thế, quét sạch cường địch cùng giai.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[4,5],"Hạn_chế":"Chỉ có thể kích phát một lần, uy lực lấy mức trần đại Tầng thứ Hiện tại không ban tặng Thần vị"},{"Tên":"Kim Giản Nghịch Mệnh Cải Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Khiến một đường vận tốt bậc vàng của Nhân vật chính Tấn giai bậc bảy màu, hoặc áp chế mạnh mẽ một đường ách vận; đã đủ 2 bảy màu thì đổi sang tặng cơ duyên bậc vàng.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ mức trần 9 đường và 2 bảy màu, Tử kiếp tuyệt đối vẫn phải đích thân trả Cái giá để Hoá giải"},{"Tên":"Phần Quyết","Phẩm_giai":"Thải","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Kỳ công kiểu trưởng thành, tại Đấu La giai đoạn đầu chỉ tăng nhẹ hồn lực hỏa, thôn phệ kỳ trân hệ hỏa có thể Tiến hoá từng giai, tiềm lực vô cùng.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Phải tuần tự thôn luyện kỳ trân hệ hỏa, nghiêm ngặt tuân thủ mức trần Bộ hiện tại và nút thắt hồn hoàn"},{"Tên":"Chưởng Thiên Bình","Phẩm_giai":"Thải","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Chiếc bình nhỏ thần bí ngưng tụ Nguyệt Hoa sinh chất lỏng xanh lục, tại Đấu La có thể thúc chín Tiên thảo linh dược, xoa dịu cực lớn nỗi khó khăn vì thiếu hụt kỳ trân.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tuổi thuốc được thúc chín lấy mức trần theo đoạn vị Hiện tại, tuyệt đối không thúc sinh thần dược siêu giai"},{"Tên":"Cửu Bí · Giả Tự Bí (tàn ấn)","Phẩm_giai":"Thải","Xuất_xứ":"Già Thiên","Ghi_chú":"Cổ bí trị thương tuyệt đỉnh, tại Đấu La tiêu hao hồn lực có thể mau chóng lành lại vết thương nặng và xương gãy, dần hiểu ra áo nghĩa theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Làm lành trọng thương cực kỳ hao phí hồn lực, không thể khiến người đã chết sống lại hoặc vượt đại Tầng thứ"},{"Tên":"Nguyên Thủy Chân Giải (Thiên Thần Dẫn)","Phẩm_giai":"Thải","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Sơ thiên của phù văn vạn pháp, tại Đấu La nhiều Mục lĩnh ngộ và Kỹ nghệ trên Bảng Thâm Lam cùng tiến bộ; không có Bảng thì chuyển thành hiểu biết sâu sắc về Công pháp tăng mạnh.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Chỉ gồm sơ thiên Thần Dẫn, không phá nút thắt hồn hoàn và không ban tặng Thần vị"},{"Tên":"Thạch Phù Thần Bí (Tổ Thạch)","Phẩm_giai":"Thải","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Bên trong chứa năng lực tịnh thất diễn võ và tinh luyện linh dịch, tại Đấu La giúp Suy diễn hồn kỹ, bồi dưỡng thức hải và dần dần giải Phong.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Chỉ làm khí cụ phụ trợ diễn võ và tinh luyện, nghiêm ngặt tuân thủ mức trần đại Tầng thứ của Bộ hiện tại"},{"Tên":"Thiên Nghịch Châu (sơ phong ngũ hành)","Phẩm_giai":"Thải","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Bí bảo tụ linh khí ngũ hành và tịnh thất Bế quan, tại Đấu La ở đoạn thấp tinh luyện hồn lực và vi chỉnh tiết tấu tu luyện, giải Phong theo Cảnh giới.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tốc độ dòng thời gian và uy năng lấy mức trần theo đoạn vị, tuyệt đối không phá nút thắt thành thần"},{"Tên":"Mảnh Vụn Sương Mù Xám Nguyên Bảo","Phẩm_giai":"Thải","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ấn ký bảo hộ kỳ dị từ linh giới, tại Đấu La giúp cách ly kẻ địch nhòm ngó, chống đỡ tinh thần ăn mòn và củng cố biển tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Cường độ bảo hộ giải phong theo cảnh giới tinh thần lực, không dính líu đến thần vị và thảo phạt"},{"Tên":"Quy Văn Oa","Phẩm_giai":"Thải","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Nồi đen luyện linh kỳ dị, tại Đấu La có thể tuần tự luyện linh nâng cao phẩm chất cho binh khí, hồn đạo khí hoặc bộ phận đấu khải, diệu dụng vô cùng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Số lần luyện linh và mức trần thành khí bị khóa chặt nghiêm ngặt theo phân đoạn hiện tại của Nhân vật chính"}];

/* 由 源码/build.py 从 气运金手指/gemini交付/签到打卡/签到点.json 自动生成，勿手改。 */
const GF_SPOTS = [{"Tên":"Thánh Hồn Thôn","部":["Đấu La 1"],"Từ_khoá":["Thánh Hồn Thôn","Hậu sơn Thánh Hồn Thôn","Phân điện Võ Hồn Điện Thánh Hồn Thôn","Tiệm rèn Thánh Hồn Thôn"],"Thưởng_lần_đầu":{"Tên":"Phương thuốc canh rèn thể sương sớm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Phương thuốc canh thảo dược cố bản dưỡng nguyên, Hồn Sư sơ giai uống liên tục bảy ngày có thể ôn hoà mở rộng kinh mạch và tăng nhẹ sức chịu tải của hồn hoàn đầu tiên, cao giai chỉ dùng để an thần điều dưỡng.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận được thảo dược thôn dã, tạp vật đúc sắt cơ sở cùng lượng nhỏ bạc và Đồng hồn tệ, củng cố căn cơ sơ giai.","依据":"Nguyên văn · Đấu La 1 chương 1–6 (quê hương Thánh Hồn Thôn của Đường Tam, tu luyện ở hậu sơn và điểm khởi đầu thức tỉnh võ hồn); phương thuốc canh lần đầu điểm danh thuộc luật của thẻ"},{"Tên":"Tác Thác Thành · Học viện Sử Lai Khắc cũ","部":["Đấu La 1"],"Từ_khoá":["Học viện Sử Lai Khắc cũ","Tác Thác Thành Sử Lai Khắc","Tác Thác Thành · Học viện Sử Lai Khắc","Ba Lạp Khắc Sử Lai Khắc","Thôn nhỏ Sử Lai Khắc","Học viện Quái Vật"],"Thưởng_lần_đầu":{"Tên":"Quái Vật Phụ Trọng Luyện Cốt Quyết","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn luyện thể mượn cực hạn áp lực nặng để tôi luyện gân cốt, sơ học liền có thể nâng cao sức bền và lực chống va đập, giúp Hồn Sư trung - hạ giai vững vàng vượt qua ải chịu áp lực của hồn hoàn.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thuốc tắm thể năng, phụ kiện hồn đạo cơ sở và thể ngộ thực chiến, giúp đặt nền móng vững chắc cho trung - hạ giai.","依据":"Nguyên văn · Đấu La 1 chương 77–108, 164–166 (Học viện Sử Lai Khắc ở thôn nhỏ ngoại ô Tác Thác Thành và đặc huấn mang nặng); Công pháp quy đổi thuộc luật của thẻ"},{"Tên":"Đại Đấu Hồn Trường Tác Thác","部":["Đấu La 1"],"Từ_khoá":["Đại Đấu Hồn Trường Tác Thác","Đại Đấu Hồn Trường Tác Thác Thành","Đại Đấu Hồn Trường","Đấu Hồn Trường Tác Thác"],"Thưởng_lần_đầu":{"Tên":"Hòm tiền thưởng Kim Đấu Hồn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa hai ngàn đồng Kim hồn tệ cùng một đôi hộ oản tinh thiết phòng thân, Đấu La 1 vào Ví tiền và thêm vào Hành trang; sung túc lộ phí, mua sắm tiếp tế đều thích hợp.","Điểm_rơi":"Ví_tiền"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường ra tiền thưởng đấu hồn, bột thuốc cầm máu hồi khí cùng tâm đắc phối hợp đoàn chiến, phù hợp mài giũa thực chiến.","依据":"Nguyên văn · Đấu La 1 chương 109–118, 200–201 (Chuỗi trận Đại Đấu Hồn Trường Tác Thác và huy chương Kim Đấu Hồn); Số lượng tiền thưởng thuộc luật của thẻ"},{"Tên":"Tinh Đấu Đại Sâm Lâm · Khu vực Hạt nhân","部":["Đấu La 1","Đấu La 2","Đấu La 3"],"Từ_khoá":["Khu vực Hạt nhân Tinh Đấu Đại Sâm Lâm","Tinh Đấu Đại Sâm Lâm · Khu vực Hạt nhân","Khu vực Hạt nhân Tinh Đấu","Sinh Mệnh Chi Hồ","Hồ nước trung tâm Tinh Đấu","Vòng Hạt nhân Tinh Đấu"],"Thưởng_lần_đầu":{"Tên":"Thuý Ngọc Lộ Tâm Hồ Sinh Mệnh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh lộ biếc xanh ngưng tụ tại Sinh Mệnh Chi Hồ, sau khi dùng sẽ tăng biên độ niên hạn của đệ nhất chủ hoàn sẵn có một cách ôn hoà (chạm trần theo đẳng giai hiện tại), hồn thú dùng sẽ tăng niên hạn tu vi.","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được linh thực niên đại cao, kỳ dược trị thương cho hồn thú và cảm ngộ thân hoà loài thú, đối với hồn thú càng tốt.","依据":"Nguyên văn · Đấu La 1 chương 134, 151 (Hồ nước trung tâm Tinh Đấu), Đấu La 2 chương 433 (Sinh Mệnh Chi Hồ), Đấu La 3 thiên 1 (Hạt nhân tàn tồn Tinh Đấu); Linh lộ thuộc luật của thẻ"},{"Tên":"Lạc Nhật Sâm Lâm · Băng Hỏa Lưỡng Nghi Nhãn","部":["Đấu La 1","Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Băng Hỏa Lưỡng Nghi Nhãn","Lạc Nhật Sâm Lâm · Băng Hỏa Lưỡng Nghi Nhãn","Băng Hỏa Nhãn","Vườn thuốc Độc Cô Bác","Suối Băng Hỏa"],"Thưởng_lần_đầu":{"Tên":"Âm Dương Tuyền Tuỷ Thối Thể Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phong tồn một luồng tinh tuý cân bằng giữa hàn cực âm tuyền và sí nhiệt dương tuyền, luyện hoá có thể tăng mạnh kháng thuỷ hỏa độc và cải thiện thể phách, dưới tứ đoạn giải phóng dần dược lực theo từng đoạn.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thảo dược quý hiếm, linh đan kháng độc cùng sự tẩm bổ thuộc tính băng hỏa, tu luyện lâu dài nội hàm phong phú.","依据":"Nguyên văn · Đấu La 1 chương 230–231, Đấu La 2 chương 259–261, Đấu La 3 chương 907, Đấu La 4 chương 745–747 (Nguyên nhãn mẫu tinh); Tuyền tuỷ tinh thuộc luật của thẻ"},{"Tên":"Võ Hồn Thành · Giáo Hoàng Điện","部":["Đấu La 1"],"Từ_khoá":["Giáo Hoàng Điện","Võ Hồn Thành · Giáo Hoàng Điện","Giáo Hoàng Sơn","Tổng bộ Võ Hồn Điện"],"Thưởng_lần_đầu":{"Tên":"Thiếp khách khanh danh dự Giáo Hoàng Điện","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dựa vào thiếp này có thể tra duyệt đồ giám hồn thú thường gặp của Võ Hồn Điện và nhận được sự chiếu cố thông hành tại các phân điện đại lục, khi nhận tăng nhẹ Danh vọng thế lực tương ứng và đưa vào Hành trang lưu giữ.","Điểm_rơi":"khác"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận được tàn trang điển tịch Võ Hồn Điện, bổng lộc Kim hồn tệ và tâm đắc lý luận Hồn Sư, có lợi cho việc dò la cục diện.","依据":"Nguyên văn · Đấu La 1 chương 53, 295, 395 (Giáo Hoàng Điện Võ Hồn Thành và trận chung kết); Thiếp khách khanh quy đổi thuộc luật của thẻ"},{"Tên":"Võ Hồn Thành · Cung Phụng Điện","部":["Đấu La 1"],"Từ_khoá":["Cung Phụng Điện","Trưởng Lão Điện","Thiên Sứ Thánh Điện","Võ Hồn Thành · Cung Phụng Điện","Lục Dực Thiên Sứ Điện"],"Thưởng_lần_đầu":{"Tên":"Thánh Huy Đoán Cốt Kim Vũ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lông vũ màu vàng nhuộm ánh quang huy của thánh tượng thiên sứ, luyện vào võ hồn có thể đề thuần độ thân hoà quang minh thần thánh, tối đa thúc đẩy võ hồn bình thường tiến lên một bậc theo hướng tích cực (không thăng siêu thần cấp).","Điểm_rơi":"Võ_hồn"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về mật dược trị thương quang minh, pháp ngưng luyện hồn lực cao giai và cảm ngộ thuộc tính thần thánh, uy nghi trầm hậu.","依据":"Nguyên văn · Đấu La 1 chương 53, 354, 549, 638 (Truyền thừa Lục Dực Thiên Sứ tại Trưởng Lão Điện và Cung Phụng Điện); Kim vũ quy đổi thuộc luật của thẻ"},{"Tên":"Sát Lục Chi Đô","部":["Đấu La 1"],"Từ_khoá":["Sát Lục Chi Đô","Địa Ngục Sát Lục Trường","Địa Ngục Lộ","Sát Lục Trường"],"Thưởng_lần_đầu":{"Tên":"Huyết Sát Ngưng Vực Tàn Quyển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép tâm pháp dĩ chiến dưỡng sát, trói sát thành vực, lĩnh ngộ có thể đạt được lĩnh vực phôi thai sát khí chưa thành hình, cần trải qua trăm trận mài giũa mới có thể dần tiếp cận chân vực.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thể ngộ chém giết thực chiến, đan dược hồi phục khí huyết cùng tâm đắc khống sát, thu hoạch hung hiểm nhưng phong phú.","依据":"Nguyên văn · Đấu La 1 chương 446–465 (Sát Lục Chi Đô, Địa Ngục Lộ và Sát Thần Lĩnh Vực); Tàn quyển quy đổi thuộc luật của thẻ"},{"Tên":"Nguyệt Hiên","部":["Đấu La 1"],"Từ_khoá":["Nguyệt Hiên","Thiên Đấu Thành · Nguyệt Hiên","Thiên Đấu Nguyệt Hiên"],"Thưởng_lần_đầu":{"Tên":"Khúc Phổ Tĩnh Tâm Tẩy Diên Hoa","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp dưỡng tâm bằng lễ nhạc cung đình của Đường Nguyệt Hoa, học theo có thể làm dịu sát khí cuồng bạo, vững chắc đạo tâm, chống đỡ mê hoặc tinh thần trung - hạ giai và giúp ngưng luyện khí chất.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường ra trà thơm an thần, tâm đắc dưỡng khí lễ nghi cùng mật dược xoa dịu tinh thần, giỏi hoá giải lệ khí tâm ma.","依据":"Nguyên văn · Đấu La 1 chương 467–472 (Đường Nguyệt Hoa chưởng quản Nguyệt Hiên, giúp Đường Tam tẩy sạch lệ khí Sát Lục Chi Đô); Khúc phổ thuộc luật của thẻ"},{"Tên":"Sơn môn Hạo Thiên Tông","部":["Đấu La 1","Đấu La 2"],"Từ_khoá":["Hạo Thiên Tông","Sơn môn Hạo Thiên Tông","Hạo Thiên Phong","Hạo Thiên Bảo","Cầu xích sắt"],"Thưởng_lần_đầu":{"Tên":"Bản dập bia kình ý Phi Phong mượn lực","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Yếu quyết phát kình mượn lực mô phỏng từ vết chuỳ trên tuyệt bích Hạo Thiên Tông, tu tập có thể tăng mạnh tích thế cận chiến cùng dỡ lực phá phòng, đặc biệt khế hợp với võ hồn hệ khí và cường công.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được trọng tài tinh cương, linh dược rèn thể khí huyết và tâm đắc phát lực binh khí nặng, trầm hùng thâm hậu.","依据":"Nguyên văn · Đấu La 1 chương 482 (Trở lại sơn môn xích sắt Hạo Thiên Tông), Đấu La 2 chương 193–194 (Hạo Thiên Bảo và giường ngọc tuỷ vạn năm hàn băng); Bản dập bia thuộc luật của thẻ"},{"Tên":"Canh Tân Thành · Hiệp Hội Thợ Rèn","部":["Đấu La 1"],"Từ_khoá":["Canh Tân Thành","Hiệp Hội Thợ Rèn","Kim Loại Chi Đô","Canh Tân Thành · Hiệp Hội Thợ Rèn","Hiệp Hội Thợ Rèn Canh Tân"],"Thưởng_lần_đầu":{"Tên":"Sổ tay tôi luyện Thần Tượng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Sổ tay phê chú ngưng kết tâm huyết rèn đúc cả đời của Lâu Cao, nghiên cứu kỹ có thể giúp trình độ rèn đúc tiến bộ rõ rệt một cấp (tối đa đạt cấp bảy, không vượt qua ngưỡng tu vi).","Điểm_rơi":"Nghề_phụ"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày sản xuất nhiều phôi kim loại hiếm, bản vẽ cơ quan ám khí cùng thể ngộ hỏa hầu chuỳ rèn, thợ rèn nhất định phải đến.","依据":"Nguyên văn·Đấu La 1 chương 520, 534 (Kim loại chi đô Canh Tân Thành và Thần Tượng Lâu Cao của Thiết Tượng Hiệp Hội); Thủ ký thuộc luật của thẻ"},{"Tên":"Hải Thần Đảo·Hải Thần Điện","部":["Đấu La 1"],"Từ_khoá":["Hải Thần Đảo","Hải Thần Điện","Hải Thần Sơn","Hải Thần Chi Quang","Thất Thánh Trụ","Hải Mã Thánh Trụ"],"Thưởng_lần_đầu":{"Tên":"Hãn Hải Giai Đề Thối Mạch Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký uy áp thuần tịnh như bước trên bậc thang Hải Thần Chi Quang, sau khi luyện hoá nếu kẹt bình cảnh có thể hoá thành một thần ban hồn hoàn khế hợp thể phách, nếu chưa kẹt bình cảnh thì thăng vững Niên hạn hoàn hiện có.","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận kỳ trân hải hồn thú, linh dịch thối thể hệ thuỷ cùng cảm ngộ kháng áp bậc thang, nội hàm thâm bất khả trắc.","依据":"Nguyên văn·Đấu La 1 chương 547–570 (Viễn hải Hải Thần Đảo, Hải Thần Điện và thí luyện Hải Thần Chi Quang); Thối Mạch Ấn thuộc luật của thẻ"},{"Tên":"Gia Lăng Quan","部":["Đấu La 1"],"Từ_khoá":["Gia Lăng Quan","Gia Lăng Quan thành đầu","Gia Lăng Quan tiền tuyến","Gia Lăng Quan cổ chiến trường"],"Thưởng_lần_đầu":{"Tên":"Thiết Huyết Chiến Hồn Hộ Tâm Cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt cánh tay trái năm vạn năm ẩn chứa bách chiến sát khí, tăng phòng ngự cùng mũi nhọn phá trận; Nếu cánh tay trái đã bị chiếm thì vào Hành trang hoặc tôi luyện Niên hạn cốt cánh tay trái hiện có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận kim sang dược trị thương quân lữ, tiễn thấu giáp cùng cảm ngộ lâm trận sa trường, nhuệ khí bức người.","依据":"Nguyên văn·Đấu La 1 chương 625–673 (Gia Lăng Quan đại chiến cùng song Thần quyết chiến); Quy đổi hồn cốt thuộc luật của thẻ"},{"Tên":"Sử Lai Khắc Thành·Hải Thần Các","部":["Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Hải Thần Các","Hải Thần Hồ","Hải Thần Hồ Tâm Đảo","Sử Lai Khắc nội viện","Hoàng Kim Cổ Thụ","Học viện Sử Lai Khắc nội viện"],"Thưởng_lần_đầu":{"Tên":"Cổ Thụ Sinh Cơ Linh Lộ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giọt lộ xanh ấm áp ngưng kết từ Hoàng Kim Cổ Thụ, sau khi dùng sẽ tràn đầy thức hải và thăng vững Điểm số tu vi tinh thần lực (phong đỉnh theo đẳng cấp Hiện tại), kiêm làm dịu vết thương ngầm.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về điển tịch Sử Lai Khắc nội viện, đan dược an thần cùng sinh mệnh năng lượng tẩm bổ, an ổn miên trường.","依据":"Nguyên văn·Đấu La 2 chương 53–54 (Hải Thần Các và Hoàng Kim Cổ Thụ), Đấu La 3 chương 256, Đấu La 4 thiên 5 (truyền thừa Hải Thần Các); Linh lộ thuộc luật của thẻ"},{"Tên":"Cực Bắc Chi Địa·Vòng Hạt nhân","部":["Đấu La 2","Đấu La 3"],"Từ_khoá":["Cực Bắc Chi Địa","Vòng Hạt nhân Cực Bắc","Cực Bắc băng nguyên","Cực Bắc Chi Địa·Vòng Hạt nhân","Khu Hạt nhân Cực Bắc"],"Thưởng_lần_đầu":{"Tên":"Vạn Tái Huyền Băng Tủy Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Băng tủy ngưng kết sâu trong đất đóng băng Cực Bắc, có thể tôi luyện mạnh mẽ mức độ thân hoà băng tuyết và kèm Ba ngày Lẫm Đông hộ thể, hoặc giúp võ hồn Thuộc tính băng tiến gần Cực trí (không vượt Tầng thứ lớn).","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận khoáng thạch Thuộc tính hàn, noãn ngọc kháng hàn cùng thể ngộ ý cảnh băng tuyết Cực trí, khế hợp tu hành hệ băng.","依据":"Nguyên văn·Đấu La 2 chương 39–40 (Cực Bắc Tam Đại Thiên Vương cùng Băng Đế Tuyết Đế), Đấu La 3 thiên 14–15 (tiền tuyến Cực Bắc băng nguyên); Huyền Băng Tủy Tinh thuộc luật của thẻ"},{"Tên":"Nhật Nguyệt Đế Quốc·Minh Đức Đường","部":["Đấu La 2"],"Từ_khoá":["Minh Đức Đường","Học viện Hồn Đạo Sư Hoàng Gia Nhật Nguyệt","Nhật Nguyệt Đế Quốc·Minh Đức Đường","Dưới lòng đất Minh Đức Đường"],"Thưởng_lần_đầu":{"Tên":"Minh Đức Hạt Nhân Pháp Trận Điển Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật quyển tường giải khắc họa Hạt nhân hồn đạo cao giai và mạch năng lượng, nghiên tập có thể nâng tạo nghệ thiết kế hoặc hồn đạo sư lên một bậc (mức trần cấp chín, vẫn chịu ước chế tu vi).","Điểm_rơi":"Nghề_phụ"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra Kim loại hiếm, nãi bình tụ năng cùng bản thảo hồn đạo pháp trận, có lợi nhất cho thợ hồn đạo đào tạo chuyên sâu.","依据":"Nguyên văn·Đấu La 2 chương 75, 155–157 (hệ thống hồn đạo Minh Đức Đường và khu thí nghiệm dưới lòng đất); Điển lục thuộc luật của thẻ"},{"Tên":"Tinh La Thành·Đấu Giá Trường Tinh Quang","部":["Đấu La 2"],"Từ_khoá":["Đấu Giá Trường Tinh Quang","Tinh La Thành·Đấu Giá Trường Tinh Quang","Đấu Giá Trường Tinh La Thành","Đại Đấu Giá Trường Tinh Quang"],"Thưởng_lần_đầu":{"Tên":"Vạn Niên Linh Nhũ (ba giọt)","Phẩm_giai":"Hồng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Kỳ dịch linh nhãn dị vực ngẫu nhiên xuất hiện ở đấu giá trường, trong Đấu La uống một giọt có thể nhanh chóng hồi phục đại bán hồn lực hoặc thần lực đồng thời tẩm bổ phá cảnh, nghiêm ngặt tuân thủ bình cảnh hồn hoàn và Tầng thứ lớn phong đỉnh.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh xuất hiện nhiều kỳ trân dị bảo, vật liệu phỏng chế Liệt Bảng Khắc Đao cùng tình báo giao dịch cao giai, ngẫu nhiên xuất hiện cô phẩm xuyên giới.","依据":"Nguyên văn·Đấu La 2 chương 82–83 (Đấu Giá Trường Tinh Quang Liệt Bảng Khắc Đao); Vạn Niên Linh Nhũ qua sách khác xem Phàm Nhân Tu Tiên Truyện｜https://zh.moegirl.org.cn/%E5%87%A1%E4%BA%BA%E4%BF%AE%E4%BB%99%E4%BC%A0"},{"Tên":"Sơn môn Bản Thể Tông","部":["Đấu La 2"],"Từ_khoá":["Bản Thể Tông","Sơn môn Bản Thể Tông","Bản Thể Tông Thiên Hồn Đế Quốc","Tuyệt phong Bản Thể Tông"],"Thưởng_lần_đầu":{"Tên":"Bản Thể Bí Truyền Đoán Mạch Dịch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dịch thối thể bí luyện của Bản Thể Tông, tắm bằng dịch này giúp tạng phủ gân cốt cường kiện, người sở hữu bản thể võ hồn càng có cơ hội kích hoạt hình thức ban đầu của giác tỉnh lần hai, người không có bản thể võ hồn thì củng cố bản nguyên mạnh mẽ.","Điểm_rơi":"Võ_hồn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về dược tế cường thể, Khí huyết bí pháp cùng thể ngộ cận thân bác sát, thích hợp nhất cho Hồn Sư lưu phái thể phách.","依据":"Nguyên văn·Đấu La 2 chương 20–21, 134 (Bản Thể Tông chủ Độc Bất Tử cùng giác tỉnh lần hai bản thể võ hồn); Đoán Mạch Dịch thuộc luật của thẻ"},{"Tên":"Càn Khôn Vấn Tình Cốc","部":["Đấu La 2"],"Từ_khoá":["Càn Khôn Vấn Tình Cốc","Vấn Tình Cốc","Càn Khôn Vấn Tình"],"Thưởng_lần_đầu":{"Tên":"Xích Tâm Vấn Tình Mệnh Thẻ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ đỏ mang theo khảo hạch tàn thức Ái Thần, người đạo tâm kiên định chưa đủ chín Từ điều có thể nhận một Từ điều phẩm giai đỏ khế hợp, đủ chín thì có thể chọn đổi Từ điều chính diện hoặc ổn định đạo tâm.","Điểm_rơi":"Khí_vận"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận đan dược trừng tâm, cảm ngộ mài giũa tình chí cùng ngọc phù hộ hồn, có thể phòng tâm ma xâm thực.","依据":"Nguyên văn·Đấu La 2 chương 353 (thử thách tàn thức Ái Thần ở Càn Khôn Vấn Tình Cốc); Quy đổi mệnh thẻ thuộc luật của thẻ"},{"Tên":"Tịch Thuỷ Minh·Tổng đàn Thánh Linh Giáo","部":["Đấu La 2"],"Từ_khoá":["Tịch Thuỷ Minh","Tổng đàn Thánh Linh Giáo","Tổng bộ Thánh Linh Giáo","Tổng bộ Tịch Thuỷ Minh","Đại bản doanh Thánh Linh Giáo"],"Thưởng_lần_đầu":{"Tên":"U Minh Trấn Hồn Ngọc Giản","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật trấn hồn chặn bắt Từ mật khố tà giáo, dùng theo chiều ngược lại có thể chống đỡ mạnh mẽ oán linh xâm tập cùng tà thuật Tinh thần, đồng thời giúp tinh thần lực vững bước tinh tiến.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận áo choàng ẩn nặc, phù tán giải độc trừ tà cùng tình báo ám chiến, giỏi khắc chế Thủ đoạn âm tà.","依据":"Nguyên văn·Đấu La 2 chương 184–185, 286–287 (căn cứ Tịch Thuỷ Minh và Thánh Linh Giáo); Ngọc giản thuộc luật của thẻ"},{"Tên":"Ủy ban Thần giới","部":["Thần giới","Anh hùng truyện"],"Từ_khoá":["Ủy ban Thần giới","Đại điện Ủy ban","Quan Trần Thiên Kính Điện","Nghị Sự Điện Thần Vương"],"Thưởng_lần_đầu":{"Tên":"Thần Xu Chấp Pháp Ngọc Phù","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc phù khắc hoa văn trật tự Thần giới, tìm hiểu có thể nhận hiệu ứng đang có \"Pháp Độ Thanh Minh\" trong bảy ngày, kháng tà niệm mê hoặc và tăng nhẹ cảm tri pháp tắc, không ban thần vị.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được thần tinh thuần khiết, tàn quyển chuyện xưa Thần giới cùng tâm đắc củng cố pháp tắc, quy củ trầm hậu.","依据":"Nguyên văn · Thần giới chương 1–2, Anh hùng truyện thiên 2 (Đại điện nghị chính Ủy ban Thần giới); Ngọc phù quy đổi thuộc luật của thẻ"},{"Tên":"Thần giới Trung khu","部":["Thần giới","Anh hùng truyện"],"Từ_khoá":["Thần giới Trung khu","Niệm Lực Trung Khu","Niệm Lực Trụ","108 Niệm Lực Trụ"],"Thưởng_lần_đầu":{"Tên":"Bách Trụ Niệm Lực Ngưng Thần Châu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hái từ thanh khí phát tán của 108 cây niệm lực trụ, luyện hoá làm ngưng thực mạnh mẽ thần thức hoặc tinh thần lực (chạm trần theo đẳng giai hiện tại), ổn định thần hồn không rơi vào loạn lưu.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về tinh tuý niệm lực, tinh thể thần lực hồi lưu cùng cảm ngộ củng cố không gian, cực kỳ có lợi cho thần thức tiến bộ.","依据":"Nguyên văn · Thần giới chương 6, 14 (Hạt nhân Thần giới trung khu và niệm lực trụ), Anh hùng truyện chương 90; Ngưng thần châu thuộc luật của thẻ"},{"Tên":"Thần Cấm Chi Địa","部":["Thần giới"],"Từ_khoá":["Thần Cấm Chi Địa","Thần giới Cấm Địa","Nơi Phong Ấn Kim Long Vương","Thần Cấm Phong Ấn Địa"],"Thưởng_lần_đầu":{"Tên":"Thái Cổ Kim Long Tàn Lân","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Vảy nửa thân Long Thần rơi rụng ở Thần Cấm Chi Địa, dung luyện có thể ban cho một năng lực thiên phú hộ thể khí huyết cao giai, hồn thú hoặc người mang huyết mạch rồng cộng hưởng sâu hơn (không vượt tầng thứ lớn).","Điểm_rơi":"Năng_lực_thiên_phú"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ngẫu nhiên nhận được phù tài phong ấn, dư vận long khí bạo liệt cùng thể ngộ phá cấm, uy lực rực lửa cần cẩn thận phòng ngừa phản phệ.","依据":"Nguyên văn · Thần giới chương 43–44 (Thần Cấm Chi Địa phong ấn Kim Long Vương); Tàn lân quy đổi thuộc luật của thẻ"},{"Tên":"Lâu Đài Hủy Diệt","部":["Thần giới"],"Từ_khoá":["Lâu Đài Hủy Diệt","Hủy Diệt Cổ Bảo","Lâu Đài Hủy Diệt Chi Thần","Thất Nguyên Tội Thần Bảo"],"Thưởng_lần_đầu":{"Tên":"Tử Lôi Phá Giới Ý Bi","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thác bản khắc ghi mũi nhọn lôi tím hủy diệt của bia đá, tìm hiểu có thể nhận hình thức ban đầu của lĩnh vực ý cảnh hủy diệt hoặc giúp lĩnh vực tấn công hiện có tinh tiến, tuyệt đối không trực tiếp bước vào lĩnh vực thần cấp.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thần tinh lôi tím, bí thuật phá phòng cương liệt cùng trọng bảo tôi hồn, mũi nhọn sắc bén dữ dội.","依据":"Nguyên văn · Thần giới chương 6, 39 (Lâu đài Hủy Diệt và cổ bảo thần chiến); Ý bi thuộc luật của thẻ"},{"Tên":"Sinh Mệnh Chi Sâm","部":["Thần giới"],"Từ_khoá":["Sinh Mệnh Chi Sâm","Thần giới Sinh Mệnh Chi Sâm","Rừng Linh Sinh Mệnh Nữ Thần"],"Thưởng_lần_đầu":{"Tên":"Bình Cam Lộ Sinh Mệnh Cổ Thụ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bình ngọc tràn đầy sinh cơ bản nguyên cỏ cây của Thần giới, uống vào nhanh chóng lành trọng thương ám tật đồng thời kéo dài thọ nguyên, có thể dùng làm kỳ trân bảo mệnh để tu luyện lại củng cố căn cơ hoặc chống lại phản phệ.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày nhiều linh thảo Thần giới, sương hoa nhuận hồn cùng cảm ngộ chữa lành sinh cơ, ôn nhuận miên man.","依据":"Nguyên văn · Thần giới chương 39–40 (Sinh Mệnh Chi Sâm và Sinh Mệnh Nữ Thần); Bình cam lộ thuộc luật của thẻ"},{"Tên":"Hố Đen · Lục Giới Định Thần Trận","部":["Anh hùng truyện"],"Từ_khoá":["Lục Giới Định Thần Trận","Định Thần Trận","Thần giới Mộ Địa","Hố Đen Định Thần Trận","Hố Đen · Lục Giới Định Thần Trận"],"Thưởng_lần_đầu":{"Tên":"Mộc Nha Tinh (ba viên)","Phẩm_giai":"Kim","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Kỳ tinh vũ trụ màu trắng sữa lưu lạc từ hố đen, chứa đựng sinh cơ biển sao tinh khiết, luyện hoá trong Đấu La có thể đại bổ thần lực hồn lực cùng tẩm bổ thực vật võ hồn, tuyệt đối không vượt tầng thứ lớn.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận hư không tinh sa, cảm ngộ kháng áp thần thức cùng trận đạo tàn thiên, chống lại lực hút hố đen đặc biệt hữu hiệu.","依据":"Nguyên văn · Anh hùng truyện chương 9–10 (Thần giới Mộ Địa Lục Giới Định Thần Trận); Mộc nha tinh liên tác phẩm xem Thôn Phệ Tinh Không｜https://www.qidian.com/book/1639199/"},{"Tên":"Cầm Đế Thần giới · Trúc Lâm Tiểu Viện","部":["Anh hùng truyện"],"Từ_khoá":["Cầm Đế Thần giới","Trúc Lâm Tiểu Viện","Diệp Âm Trúc Trúc Viện","Cầm Đế Trúc Ốc"],"Thưởng_lần_đầu":{"Tên":"Thanh Âm Hài Luật Thần Trà","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trà linh nấu từ sương thanh trúc tím, sau khi uống nhận hiệu ứng đang có \"Âm Luật Điều Hoà\" trong bảy ngày, làm dịu mạnh mẽ xung đột thần lực, tăng tốc tu luyện và tăng sự ăn ý hiệp đồng.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày sinh ra nhiều măng non trúc tím, phổ tĩnh tâm âm luật cùng sương linh bổ dưỡng ôn hoà, thấm nhuần không một tiếng động.","依据":"Nguyên văn · Anh hùng truyện chương 7–8 (Cầm Đế Diệp Âm Trúc trúc viện tiếp đãi Đường Tam cùng Hải Long); Trà linh quy đổi thuộc luật của thẻ"},{"Tên":"Cổ Thần Di Tích","部":["Anh hùng truyện"],"Từ_khoá":["Cổ Thần Di Tích","Tinh Cầu Tàn Khuyết","Chiến Trường Chúng Thần Chi Chiến","Tinh Cầu Cổ Dáng Chậu"],"Thưởng_lần_đầu":{"Tên":"Thần Nguyên Dịch (nửa chén)","Phẩm_giai":"Kim","Xuất_xứ":"Già Thiên","Ghi_chú":"Thần nguyên thể lỏng thuần khiết cất giấu nơi thái cổ tàn tinh, trong Đấu La có thể phong tuế củng cố căn cơ, hộ trì nội hàm trường tồn và làm tràn đầy tinh khí cần thiết để đột phá, không trực tiếp ban thần vị.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về đá tôi thể trọng lực cao, sắt vụn thần binh viễn cổ cùng tâm đắc suy diễn trận chiến chư giới.","依据":"Nguyên văn · Anh hùng truyện chương 17, 29 (Cổ Thần Di Tích trọng lực cao Chúng Thần Chi Chiến); Thần nguyên dịch liên tác phẩm xem Già Thiên｜https://www.qidian.com/book/1735921/"},{"Tên":"Đại Thần Khuyên Trung Khu","部":["Anh hùng truyện"],"Từ_khoá":["Đại Thần Khuyên Trung Khu","Đại Thần Khuyên","Sáng Thế Thánh Nhạc","Mười Hai Thần Vương Thánh Nhạc"],"Thưởng_lần_đầu":{"Tên":"Hỗn Độn Tinh Mang Thối Giới Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đan dược sao dính ơn trạch hỗn độn của thất khu quy nhất, luyện hoá có thể thăng ổn định một đến hai cấp tu vi (nghiêm ngặt tuân thủ bình cảnh Thần giai cùng vị diện, tuyệt đối không vô cớ vượt tầng thứ lớn).","Điểm_rơi":"Cấp_hồn_lực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được vi trần hỗn độn, cảm ngộ hợp đạo chư giới cùng thần tinh độ thuần khiết cao, nội hàm đứng đầu biển sao.","依据":"Nguyên văn · Anh hùng truyện chương 90–91 (Thất khu dung hợp thành lập Đại Thần Khuyên cùng mười hai Thần Vương sáng thế); Tinh đan thuộc luật của thẻ"},{"Tên":"Ngạo Lai Thành · Hồng Sơn Học Viện","部":["Đấu La 3"],"Từ_khoá":["Ngạo Lai Thành","Hồng Sơn Học Viện","Ngạo Lai Thành · Hồng Sơn Học Viện","Mang Thiên Công Tác Thất"],"Thưởng_lần_đầu":{"Tên":"Thiên Đoán Bách Luyện Chuỳ Phổ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tâm quyết điệp chuỳ củng cố cơ sở của nhất mạch Mang Thiên, khổ luyện theo quyết có thể vững bước nâng cao phối hợp phát lực và công lực rèn đúc, giúp Hồn Sư sơ giai đặt nền móng tiền đề tốt cho đấu khải.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày nhiều trầm ngân bách đoán, trợ cấp Đồng liên bang cơ bản cùng lương khô thực bổ khí huyết, bình dị bền bỉ.","依据":"Nguyên văn · Đấu La 3 chương 1–4 (Hồng Sơn Học Viện Ngạo Lai Thành và điểm xuất phát thức tỉnh võ hồn); Chuỳ phổ thuộc luật của thẻ"},{"Tên":"Tổng Bộ Truyền Linh Tháp · Thăng Linh Đài","部":["Đấu La 3","Đấu La 4"],"Từ_khoá":["Thăng Linh Đài","Tổng Bộ Truyền Linh Tháp","Truyền Linh Tháp · Thăng Linh Đài","Thăng Linh Đài Thời Kỳ Bạo Động","Minh Đô Truyền Linh Tháp"],"Thưởng_lần_đầu":{"Tên":"Linh Đài bản nguyên ngưng hồn tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể linh chất thuần khiết kết tinh từ mảnh vỡ Thần giới viễn cổ, có thể tăng ổn định vài ngàn năm niên hạn cho hồn linh hoặc hồn hoàn sẵn có (tuân thủ nghiêm ngặt cảnh giới tinh thần lực và giới hạn chịu tải thể phách).","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được Hồn linh dưỡng dịch, phiếu thông hành Thăng Linh Đài và cảm ngộ thực chiến ảo, giúp tăng niên hạn hồn linh.","依据":"Nguyên văn · Đấu La 3 chương 121–122 (Hệ thống Thăng Linh Đài Đông Hải và tổng bộ), Đấu La 4 Thăng Linh Đài dùng tiếp; Ngưng hồn tinh thuộc luật của thẻ"},{"Tên":"Tinh La Đại Lục · Long Cốc","部":["Đấu La 3"],"Từ_khoá":["Long cốc","Tinh La Đại Lục · Long Cốc","Long Cốc tiểu thế giới","Long Mộ sơn cốc","Vạn Long Táng Cốt Địa"],"Thưởng_lần_đầu":{"Tên":"Cổ long di cốt · Xương tay phải","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt tay phải hệ rồng năm vạn năm do táng cốt Long Cốc hoá thành, tăng cự lực phá giáp; nếu bộ phận tay phải đã chiếm thì hoá thành hồn cốt chưa hấp thu vào hành trang hoặc tôi luyện niên hạn cốt ban đầu.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được tinh tuý Long Vân, dược dẫn khí huyết chân long và thể ngộ tiếng kêu bi thương của táng long, có lợi nhất cho tôi thể khí huyết.","依据":"Nguyên văn · Đấu La 3 chương 666, 713, 718 (Tiểu thế giới Long Cốc Đường Môn Tinh La và hồn cốt chân long Long Mộ); Quy đổi xương tay phải thuộc luật của thẻ"},{"Tên":"Ma Quỷ Đảo","部":["Đấu La 3"],"Từ_khoá":["Ma Quỷ Đảo","Bắc Hải Ma Quỷ Đảo","Quần đảo Ma Quỷ"],"Thưởng_lần_đầu":{"Tên":"Tuyệt cảnh luyện tâm hải tinh tuỷ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ do áp suất cao dưới biển sâu Ma Quỷ Đảo ngưng tụ thành, luyện hoá có thể củng cố thể phách kháng áp và đẩy ổn định một cấp hồn lực (kẹt bình cảnh thì tích luỹ thế chờ hấp thu hoàn, tuyệt đối không cưỡng ép phá bình cảnh).","Điểm_rơi":"Cấp_hồn_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về hải dược trị thương, tâm đắc huấn luyện kháng áp và thể ngộ ứng biến thực chiến, đền đáp khổ tu hậu hĩnh.","依据":"Nguyên văn · Đấu La 3 chương 807, 814–829 (Đặc huấn lão ma Ma Quỷ Đảo Bắc Hải); Hải tinh tuỷ thuộc luật của thẻ"},{"Tên":"Huyết Thần Quân Đoàn · Huyết Thần Doanh","部":["Đấu La 3"],"Từ_khoá":["Huyết Thần Doanh","Huyết Thần Quân Đoàn","Thâm uyên thông đạo","Huyết Thần Đại Trận","Huyết Thần Quân Đoàn · Huyết Thần Doanh"],"Thưởng_lần_đầu":{"Tên":"Trấn uyên huyết hồn hộ thoái cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái bốn vạn năm thấm nhuần sát khí Huyết Thần Đại Trận, tăng đột phá tốc độ cực hạn và kháng thâm uyên ăn mòn; nếu chân trái đã chiếm thì chuyển vào hành trang hoặc tôi luyện cốt chân trái sẵn có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được đá năng lượng thâm uyên tinh chế, gói tiếp tế quân công và cảm ngộ chiến pháp phá uyên, sát phạt quả quyết.","依据":"Nguyên văn · Đấu La 3 chương 926, 963–965 (Huyết Thần Quân Đoàn, Huyết Thần Doanh và thâm uyên thông đạo); Hồn cốt thuộc luật của thẻ"},{"Tên":"Minh Đô · Chiến Thần Điện","部":["Đấu La 3","Đấu La 4"],"Từ_khoá":["Chiến Thần Điện","Minh Đô · Chiến Thần Điện","Mười Tám Chiến Thần Điện","Liên bang Chiến Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Chiến Thần luận bàn đấu khải bí hạch","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phụ kiện hạt nhân cấp Linh Rèn độ khế hợp cao do Chiến Thần Điện cất giấu bí mật, có thể hỗ trợ chế tạo hoặc tu sửa bộ phận đấu khải và tăng nhẹ độ khế hợp; Đấu La 1 Đấu La 2 không có hệ thống này nên không xuất hiện.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều vụn kim loại hiếm, sổ tay hoá giải chiêu thức chiến kỹ và vật tư tiêu hao bảo dưỡng cơ giáp đấu khải, đậm chất thực chiến.","依据":"Nguyên văn · Đấu La 3 chương 802, 1225 (Liên bang Chiến Thần Điện và Mười Tám Chiến Thần), Đấu La 4 Chiến Thần Điện dùng tiếp; Bí hạch thuộc luật của thẻ"},{"Tên":"Sử Lai Khắc Thành · Vĩnh Hằng Thiên Không Thành","部":["Đấu La 4"],"Từ_khoá":["Vĩnh Hằng Thiên Không Thành","Vĩnh Hằng Chi Thụ","Sinh Mệnh Học Phái","Thiên Không Thành","Sử Lai Khắc Thiên Không Thành"],"Thưởng_lần_đầu":{"Tên":"Vĩnh hằng thụ tâm sinh mệnh dịch","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Sinh mệnh quỳnh tương nồng đậm do Vĩnh Hằng Chi Thụ ban tặng, sau khi uống bồi dưỡng mạnh mẽ sinh cơ huyết mạch, mở rộng đan điền và làm dịu xung đột huyết mạch, giai đoạn cao có thể hỗ trợ củng cố căn cơ thần cấp.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được rau quả sinh mệnh, trợ cấp nghiên cứu học tập Đấu La tệ và cảm ngộ thân hoà sinh mệnh, ân huệ dài lâu.","依据":"Nguyên văn · Đấu La 4 chương 304 (Vĩnh Hằng Thiên Không Thành) và thiên 14 Sinh Mệnh Học Phái; Sinh mệnh dịch thuộc luật của thẻ"},{"Tên":"Tinh Linh Tinh","部":["Đấu La 4"],"Từ_khoá":["Tinh Linh Tinh","Liên bang Tinh Linh Tinh","Khu hồn thú Tinh Linh Tinh","Tinh Linh Nữ Vương Điện"],"Thưởng_lần_đầu":{"Tên":"Thú Thần cổ lâm cộng minh ấn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký xanh biếc hấp thu linh vận sinh thái của Tinh Linh Tinh, ban tặng năng lực thiên phú thân hoà tự nhiên và xoa dịu hồn thú cấp thấp - trung, Nhân vật chính là hồn thú càng có thể thúc đẩy nhẹ huyết mạch sáng tỏ.","Điểm_rơi":"Năng_lực_thiên_phú"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được hoa kỳ quả linh, dược tề điều hoà hồn linh và cảm ngộ hoang dã tinh cầu sinh thái, thanh linh ôn hoà.","依据":"Nguyên văn · Đấu La 4 chương 287, 465, 509 (Tinh Linh Tinh, Thú Thần Đế Thiên và Tinh Linh Nữ Vương); Cộng minh ấn thuộc luật của thẻ"},{"Tên":"Sâm La Tinh · Vạn Thú Đài","部":["Đấu La 4"],"Từ_khoá":["Sâm La Tinh","Vạn Thú Đài","Sâm La Thành","Sâm La song tuyền","Sâm La Tinh · Vạn Thú Đài"],"Thưởng_lần_đầu":{"Tên":"Thái Thản đấu thú chiến tuỷ cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân phải sáu vạn năm theo quy cách khen thưởng kỷ lục chuỗi thắng của Vạn Thú Đài, tăng lực đạp bộc phát và kháng áp; nếu chân phải đã chiếm thì vào hành trang hoặc tôi luyện niên hạn cốt chân phải sẵn có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về linh quả tự nhiên, thảo dược phỏng song tuyền và thể ngộ cùng luyện tập ẩu đả với hồn thú, dã tính thuần hậu.","依据":"Nguyên văn · Đấu La 4 chương 602, 747 và thiên 13 Sâm La Tinh (Sâm La Tinh, Vạn Thú Đài đấu thú tặng hồn cốt và phỏng song tuyền); Chiến tuỷ cốt thuộc luật của thẻ"},{"Tên":"Long Nguyên Tinh","部":["Đấu La 4"],"Từ_khoá":["Long Nguyên Tinh","Nguyên Long Tinh","Khu mỏ Long Nguyên Tinh"],"Thưởng_lần_đầu":{"Tên":"Tinh hạch nguyên long tinh thùy","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khối tinh thể nguyên long rực lửa do mỏ hiếm Long Nguyên Tinh thai nghén, có thể dùng cho rèn đúc cao giai tinh chế kim loại, cường hoá đấu khải cơ giáp, hoặc luyện chế làm đồ tôi thể cho Hồn Sư hệ rồng.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều kim loại hiếm liên hành tinh, lõi năng lượng cơ giáp và tâm đắc trinh sát hoang dã ngoài hành tinh.","依据":"Nguyên văn · Đấu La 4 chương 643, 653–654 (Rèn luyện Long Nguyên Tinh và nguyên long); Tinh thùy thuộc luật của thẻ"},{"Tên":"Thiên Long Tinh · Thăng Long Thành","部":["Đấu La 4"],"Từ_khoá":["Thăng Long Thành","Thăng Long Đài","Thiên Long Công Quán","Thiên Dưỡng Hồ","Thiên Long Thành","Long Lực Sảnh"],"Thưởng_lần_đầu":{"Tên":"Lôi kiếp dịch (chén nhỏ)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Bảo dịch huỷ diệt và tái sinh do thiên kiếp ngưng tụ, trong Đấu La phối hợp long lực tôi thể có thể phạt mao tẩy tuỷ, xua tan vết thương ngầm quỷ dị và cường kiện thần khu, không vượt tầng thứ lớn Thần Vương.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên thường nhận được Long Tinh độ thuần khiết cao, Thiên Dưỡng thuỷ lộ cùng cảm ngộ lôi đình thối thể, trợ lực phá quan giai đoạn cao tốt nhất.","依据":"Nguyên văn · Đấu La 4 chương 1103–1104, 1330–1331 (Thăng Long thành, Thăng Long đài và Thiên Dưỡng hồ); Dịch lôi kiếp vượt truyện xem Hoàn Mỹ Thế Giới｜https://www.qidian.com/book/2952453/"},{"Tên":"Thiên Long Tinh · Long Giới","部":["Đấu La 4"],"Từ_khoá":["Long giới","Thiên Long Tinh · Long Giới","Long Thần cốt mộ","Long Giới long mộ","Bí cảnh Thăng Long Trụ"],"Thưởng_lần_đầu":{"Tên":"Bản thác tàn vực uy áp Long Thần","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tham ngộ cảm ngộ lĩnh vực do uy nghi của vạn long hài cốt tại Long Giới hoá thành, có thể ngưng tụ lĩnh vực long uy hoặc trợ giúp lĩnh vực sẵn có thăng cấp thối luyện, nghiêm ngặt tuân thủ mức trần đẳng giai không ban thần vị.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên dễ nhận được tinh tuý long tuỷ, kết tinh tiên linh chi khí cùng tàn vận chiến ý cổ long, nội hàm cực dày.","依据":"Nguyên văn · Đấu La 4 chương 1101, 1115 và thiên 27 Khảo hạch cuối của Long Thần (Long Giới Thiên Long Tinh và long mộ); Bản thác tàn vực thuộc luật của thẻ"},{"Tên":"Thiên Mã Tinh · Thiên Mã thành","部":["Đấu La 4"],"Từ_khoá":["Thiên Mã Tinh","Thiên Mã thành","Trang viên Thiên Mã","Thành Hội minh Long Mã"],"Thưởng_lần_đầu":{"Tên":"Tinh thể triều tịch song tinh Thiên Mã","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch hào quang bảy màu ngưng tụ triều tịch sinh mệnh của song tinh Long Mã, có thể dùng làm tài sản lớn thế chấp tại Đấu giá Long Mã, hoặc luyện hoá thành tiên linh chi khí củng cố căn cơ tu vi từ thập giai trở lên.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên cho ra nhiều linh thảo Thiên Mã, kỳ tài liên hành tinh Long Mã cùng thể ngộ điều hoà năng lượng song tinh, rực rỡ lưu quang.","依据":"Nguyên văn · Đấu La 4 chương 1026, 1334 và thiên 21 Hội minh Thiên Mã (Thiên Mã thành, trang viên Thiên Mã và triều tịch song tinh); Tinh thể triều tịch thuộc luật của thẻ"}];

/* 金手指 · 外挂变量结构的共用部分（纯函数，不碰宿主；ADR 0008）
 * 每个金手指脚本用 mvu_zod 的 registerMvuSchema 登记一份自己的结构，只管 stat_data.金手指。斗罗ZOD 一个字不改。
 * 原理与 源码/叙事核心/结构.js 完全相同：
 *   - 输出 = 当前变量（命令套上之前那份）＋ 解析过的 金手指
 *   - 金手指.类型 不是本金手指时原样交回，什么都不认领；主线命令、叙事核心命令都不受影响
 *   - 仅在命令确实改了 金手指 时认领，不抢占斗罗ZOD 或叙事核心的命令
 */
const gfIsPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

/** 登记给 registerMvuSchema 的整份结构。gfSchema 是本金手指 stat_data.金手指 的 zod 结构 */
function gfRootSchema(z, gfType, gfSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = gfIsPlainObj(now) ? now : {};
    const g = gfIsPlainObj(input) && gfIsPlainObj(input.Bàn_Tay_Vàng) ? input.Bàn_Tay_Vàng : null;
    if (!g || g.Loại !== gfType) return { ...base };
    if (gfIsPlainObj(now) && JSON.stringify(g) === JSON.stringify(now.Bàn_Tay_Vàng)) return { ...base };
    const r = gfSchema.safeParse(g);
    return r.success ? { ...base, Bàn_Tay_Vàng: r.data } : { ...base };
  });
}

/** 一轮变量更新结束后的把关：类型不能被改走或删掉；本金手指那一块再整理一遍。
 *  返回 null 表示不用动；否则返回 { value: 新的 金手指, note: 说明 } */
function guardGf(gfType, gfSchema, after, before) {
  const was = gfIsPlainObj(before) && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === gfType;
  const cur = gfIsPlainObj(after) && gfIsPlainObj(after.Bàn_Tay_Vàng) ? after.Bàn_Tay_Vàng : null;
  const is = !!cur && cur.Loại === gfType;
  if (was && !is) {
    return {
      value: JSON.parse(JSON.stringify(before.Bàn_Tay_Vàng)),
      note: cur ? `Bàn Tay Vàng.Loại đã được đổi thành "${cur.Loại}”, đã thu hồi` : 'Bàn Tay Vàng bị xoá, đã thu hồi',
    };
  }
  if (!is) return null;
  const clean = gfDropHoles(cur);
  const r = gfSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before.Bàn_Tay_Vàng)), note: 'Bàn Tay Vàng bị lỗi, đã hoàn tác về trước lượt này' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

/** 删除命令被别的结构认领时，lodash 的 unset 会在数组里留下空洞；整理前先去掉 */
function gfDropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(gfDropHoles);
  if (gfIsPlainObj(x)) {
    const o = {};
    for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = gfDropHoles(v);
    return o;
  }
  return x;
}

/** 金手指结构的小零件（zod 4） */
function gfKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  const clipStr = (s, max) => (max && [...s].length > max * 5 ? [...s].slice(0, max * 5).join('') : s);
  const int = (def, lo = 0, hi = 99999) => pre((v) => {
    const n = toNum(v);
    return Number.isFinite(n) ? clampN(Math.round(n), lo, hi) : def;
  }, z.number());
  const num = (def, lo = 0, hi = 100, dec = 2) => pre((v) => {
    const n = toNum(v);
    if (!Number.isFinite(n)) return def;
    const f = Math.pow(10, dec);
    return Math.round(clampN(n, lo, hi) * f) / f;
  }, z.number());
  const bool = (def = false) => pre((v) => (v === true || v === 'true' ? true : v === false || v === 'false' ? false : def), z.boolean());
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string()).catch(def);
  const strNull = (def = null, max = 0) => pre((v) => {
    if (v == null || v === '' || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string().nullable()).catch(def);
  const pick = (list, def) => pre((v) => (v == null || v === '' ? def : ((l, x) => l.includes(x) ? x : l.includes(x.replace(/ /gu, '_')) ? x.replace(/ /gu, '_') : l.includes(x.replace(/_/gu, ' ')) ? x.replace(/_/gu, ' ') : (l.find((y) => y.toLowerCase() === x.toLowerCase().replace(/_/gu, ' ') || y.toLowerCase() === x.toLowerCase().replace(/ /gu, '_')) || x))(list, String(v).trim())), z.enum(list)).catch(def);
  const pickNull = (list, def = null) => pre((v) => {
    if (v == null || v === '') return def;
    const s = String(v).trim();
    return list.includes(s) ? s : def;
  }, z.enum(list).nullable()).catch(def);
  /** 尾留列表（AI 用 /- 追加的新项在末尾，超上限保留最新 max 条） */
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(-max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  /** 头留列表（脚本把最新项插在头部，超上限保留前 max 条，如入账记录、最近出货） */
  const headList = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(0, max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const strList = (max, itemMax = 24) => pre((v) => {
    const a = Array.isArray(v) ? v : [];
    const seen = new Set();
    const out = [];
    for (const x of a) {
      if (x == null || typeof x === 'object') continue;
      const s = clipStr(String(x).trim(), itemMax);
      if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    }
    return out.slice(0, max);
  }, z.array(z.string()));
  const derived = () => pre(() => null, z.any());
  return { pre, int, num, bool, str, strNull, pick, pickNull, list, headList, strList, derived, clipStr };
}

/* 金手指 · 通用逻辑（纯函数，不碰宿主、不碰 DOM）
 * 依赖同一作用域里的：共用/规则.js（dateKey、dayNo、addDays、fmtDate）、共用/气运.js（LUCK_TIERS、luckFits、luckClash、luckIndex）、
 *   共用/金手指.js（GFS、GF_INFO、GF_DROP_TARGETS、GF_REWARD_SOURCES、GF_REWARD_TIERS、GF_TIER_UP、GF_TASK_CATS、GF_TASK_STATES、gfStrengthBand、gfDefaultTone）、
 *   金手指/结构.js（gfIsPlainObj、gfKit）。
 * 负责：
 *   1. 金手指通用字段（类型、口吻、任务、待入账、入账记录）的 zod 结构与组合器 gfBlockSchema
 *   2. 通用每轮更新把关 onUpdatedCommon（保护口吻与入账记录、任务进行中 ≤3 与逾期判已失败、神界/英雄钱包转行囊 B7、已入账挪进入账记录含当轮直标已入账 B5）
 *   3. 奖池掷骰与 10% 改出气运词条（B6 非深蓝过滤面板、B7 神界/英雄钱包转行囊、B8 气运落点跳过替换、审查 B6 附带词条原文），支持传入 rand 便于测试
 */

function gfRewardSchema(z, K) {
  const promoShape = z.object({
    Điều_kiện: K.str('', 40),
    Tiến_độ: K.str('', 20),
    Tên_sau_tấn_giai: K.strNull(null, 8),
    Hiệu_quả_sau_tấn_giai: K.str('', 80),
  }).nullable().catch(null);
  const fixShape = z.object({ Điều_kiện: K.str('', 40) }).nullable().catch(null);
  const doomShape = z.object({
    Điều_kiện: K.str('', 40),
    Kiếp_triệu: K.pick(['chưa hiện', 'sắp đến', 'cận kề'], 'chưa hiện'),
    Kỳ_hạn: K.strNull(null, 24),
  }).nullable().catch(null);
  const luckObj = z.object({
    Phẩm_giai: K.pick(LUCK_TIERS, 'Tử'),
    Phân_loại: K.pick(['mệnh cách', 'thể chất', 'Huyết_mạch', 'cơ duyên', 'tâm tính'], 'cơ duyên'),
    Hiệu_quả: K.str('', 80),
    Cái_giá: K.strNull(null, 60),
    Trạng_thái: K.pick(['hiệu lực', 'áp chế'], 'hiệu lực'),
    Tấn_giai: promoShape,
    Hoá_giải: fixShape,
    Tử_kiếp: doomShape,
  });
  return z.object({
    Tên: K.str('Phần thưởng chưa rõ', 20),
    Phẩm_giai: K.pickNull(GF_REWARD_TIERS, null),
    Nguồn: K.pick(GF_REWARD_SOURCES, 'Nhiệm_vụ'),
    Xuất_xứ: K.str('斗罗', 40),
    Ghi_chú: K.str('', 480),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
    Trạng_thái: K.pick(['Chờ_nhập', 'đã nhập'], 'Chờ_nhập'),
    Từ_điều: K.pre((v) => (gfIsPlainObj(v) ? v : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    if (!r.Từ_điều) { const o = { ...r }; delete o.Từ_điều; return o; }
    return r;
  });
}

function gfCommonShape(z, K, gfType, tones, opts) {
  const win = opts && opts.win;
  const defTone = gfDefaultTone(gfType, tones, win);
  const seesLuck = opts && typeof opts.Biết_khí_vận === 'boolean' ? opts.Biết_khí_vận : gfSeesLuck(gfType, null, win);
  const toneSchema = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
    Tên_gọi: K.str(defTone.Tên_gọi, 24),
    Cách_gọi: K.str(defTone.Cách_gọi, 24),
    Thiết_lập_sẵn: K.strNull(null, 48),
    Mô_tả: K.str(defTone.Mô_tả, 360),
  }));
  const taskSchema = z.object({
    Tiêu_đề: K.str('Nhiệm vụ chưa đặt tên', 20),
    Phân_loại: K.pick(GF_TASK_CATS, 'hằng ngày'),
    Nội_dung: K.str('', 80),
    Kỳ_hạn: K.str('不限', 24),
    Phần_thưởng: K.str('', 40),
    Thất_bại: K.str('không', 40),
    Trạng_thái: K.pick(GF_TASK_STATES, 'đang tiến hành'),
  });
  const logSchema = z.object({
    Tên: K.str('', 20),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
  });
  return {
    Loại: z.literal(gfType).catch(gfType),
    Biết_khí_vận: K.bool(seesLuck),
    Nhắc_nhở: K.str('', 160),
    Khẩu_khí: toneSchema,
    Nhiệm_vụ: K.list(taskSchema, 8),
    Chờ_nhập: K.list(gfRewardSchema(z, K), 20),
    Sổ_đã_nhập: K.headList(logSchema, 12),
  };
}

/** 构造某个金手指的完整 zod 结构：通用字段 + 专属字段（extraShape）+ 可选 finish 派生重算 */
function gfBlockSchema(z, gfType, extraShape, finish, tones, opts) {
  const K = gfKit(z);
  const base = K.pre(
    (v) => (gfIsPlainObj(v) ? v : {}),
    z.object({ ...gfCommonShape(z, K, gfType, tones, opts), ...extraShape }),
  );
  return typeof finish === 'function' ? base.transform(finish) : base;
}

/** 从 stat 读取主角等效等级（优先常态，免受临时加成波动影响） */
function gfHeroEq(stat) {
  const h = stat && stat.Nhân_vật_chính;
  if (!h || typeof h !== 'object') return 1;
  const eq = h.Cấp_tương_đương;
  if (eq && typeof eq === 'object') {
    if (Number.isFinite(eq.Thường_thái)) return eq.Thường_thái;
    if (Number.isFinite(eq.Hiện_tại)) return eq.Hiện_tại;
  }
  return Number.isFinite(h.Cấp_hồn_lực) ? h.Cấp_hồn_lực : 1;
}

/** 从 stat 推断主角类型（给气运词条适用筛查用） */
function gfHeroType(stat) {
  const h = stat && stat.Nhân_vật_chính;
  if (!h || typeof h !== 'object') return 'Hồn Sư nhân loại';
  if (h.Xuất_thân === 'hồn thú') return 'hồn thú';
  if ((h.Thần_đồ && h.Thần_đồ.Thần_vị) || h.Thần_giai || (Number(h.Cấp_hồn_lực) >= 100)) return 'Thần_linh';
  return 'Hồn Sư nhân loại';
}

/** B7：神界与英雄不流通凡间货币，钱包落点改行囊 */
function gfFixDropTarget(target, part) {
  if (target === 'Ví_tiền' && (part === 'Thần giới' || part === 'Anh hùng truyện')) return 'Hành_trang';
  return target;
}

/** 追加一条待入账（保留最新 20 条，按 B7 修正落点） */
function gfPushPending(G, reward, part) {
  const item = { ...reward, Điểm_rơi: gfFixDropTarget(reward.Điểm_rơi || 'khác', part), Trạng_thái: 'Chờ_nhập' };
  const list = Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập.slice() : [];
  list.push(item);
  G.Chờ_nhập = list.slice(-20);
  return item;
}

/** 每轮更新后的通用把关（所有金手指在自己的 onUpdated 之前执行）：
 *  - 保护口吻、入账记录不被 AI 篡改
 *  - 任务：进行中上限 3 条（超出不收）；过期还在进行中的改“已失败”
 *  - 待入账：B7 神界/英雄 钱包→行囊；状态“已入账”的条目（含当轮新增直标已入账 B5）挪入入账记录（最新在前，上限 12） */
function gfOnUpdatedCommon(gfType, after, before) {
  const G = after && after.Bàn_Tay_Vàng;
  if (!G || G.Loại !== gfType) return;
  const prevG = before && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === gfType ? before.Bàn_Tay_Vàng : null;
  const part = (after.Thời_không && after.Thời_không.Bộ_hiện_tại) || null;
  const todayStr = (after.Thời_không && after.Thời_không.Ngày_thế_giới) || '';
  const todayKey = dateKey(todayStr);

  // 1. 口吻、气运知情与入账记录由玩家面板或脚本写，AI 更新不覆盖
  if (prevG && gfIsPlainObj(prevG.Khẩu_khí)) G.Khẩu_khí = JSON.parse(JSON.stringify(prevG.Khẩu_khí));
  if (prevG && typeof prevG.Biết_khí_vận === 'boolean') G.Biết_khí_vận = prevG.Biết_khí_vận;
  const log = prevG && Array.isArray(prevG.Sổ_đã_nhập) ? JSON.parse(JSON.stringify(prevG.Sổ_đã_nhập)) : (Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập.slice() : []);

  // 2. 任务：保留原有进行中 + 新增进行中至多 3 条，超出不收；到期未完成改已失败
  const prevActive = new Set((prevG && Array.isArray(prevG.Nhiệm_vụ) ? prevG.Nhiệm_vụ : []).filter((t) => t.Trạng_thái === 'đang tiến hành').map((t) => t.Tiêu_đề));
  const rawTasks = Array.isArray(G.Nhiệm_vụ) ? G.Nhiệm_vụ : [];
  let activeCount = 0;
  // 先统计仍在进行中的旧任务，确保旧任务优先留住，多出的新进行中任务不收
  const keepFlags = rawTasks.map((t) => {
    if (t.Trạng_thái !== 'đang tiến hành') return true;
    if (prevActive.has(t.Tiêu_đề)) { activeCount += 1; return activeCount <= 3; }
    return null; // 待二遍判定
  });
  const tasks = [];
  for (let i = 0; i < rawTasks.length; i += 1) {
    let keep = keepFlags[i];
    if (keep === null) {
      if (activeCount < 3) { activeCount += 1; keep = true; }
      else keep = false;
    }
    if (!keep) continue;
    const t = { ...rawTasks[i] };
    if (t.Trạng_thái === 'đang tiến hành' && t.Kỳ_hạn && t.Kỳ_hạn !== '不限' && todayKey != null) {
      const dueKey = dateKey(t.Kỳ_hạn);
      if (dueKey != null && todayKey > dueKey) t.Trạng_thái = 'đã thất bại';
    }
    tasks.push(t);
  }
  G.Nhiệm_vụ = tasks.slice(-8);

  // 3. 待入账：B7 落点修正 + B5 已入账挪进入账记录
  const pending = [];
  for (const r of (Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [])) {
    const fixed = { ...r, Điểm_rơi: gfFixDropTarget(r.Điểm_rơi, part) };
    if (fixed.Trạng_thái === 'đã nhập') {
      log.unshift({ Tên: fixed.Tên, Điểm_rơi: fixed.Điểm_rơi, Ngày: fixed.Ngày || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G.Chờ_nhập = pending.slice(-20);
  G.Sổ_đã_nhập = log.slice(0, 12);
}

/** 按权重表掷品阶：table = [['彩', 0.5], ['金', 4], ...] */
function gfRollTable(table, rand = Math.random) {
  const total = table.reduce((s, [, w]) => s + Math.max(0, w), 0);
  if (!(total > 0)) return table[table.length - 1][0];
  let r = rand() * total;
  for (const [k, w] of table) {
    r -= Math.max(0, w);
    if (r < 0) return k;
  }
  return table[table.length - 1][0];
}

/** 从词条库中挑一条同品阶正面气运词条，转成待入账奖励（审查第二段 B6）；无合适词条返回 null */
function gfPickLuckReward(luckLib, stat, tier, source, today, rand = Math.random) {
  if (!luckLib || !Array.isArray(luckLib.Từ_điều)) return null;
  const ownedObj = (stat && stat.Nhân_vật_chính && stat.Nhân_vật_chính.Khí_vận && stat.Nhân_vật_chính.Khí_vận.Từ_điều) || {};
  const pendingLuck = ((stat && stat.Bàn_Tay_Vàng && stat.Bàn_Tay_Vàng.Chờ_nhập) || [])
    .filter((r) => r && r.Trạng_thái === 'Chờ_nhập' && r.Điểm_rơi === 'Khí_vận' && r.Từ_điều);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r.Tên)))];
  if (ownedNames.length >= 9) return null;
  if (tier === 'Thải') {
    const rb = Object.values(ownedObj).filter((x) => x && x.Phẩm_giai === 'Thải').length
      + pendingLuck.filter((r) => r.Phẩm_giai === 'Thải').length;
    if (rb >= 2) return null;
  }
  const heroType = gfHeroType(stat);
  const cand = luckLib.Từ_điều.filter((e) => e.Phẩm_giai === tier && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e.Tên) && !luckClash(luckLib, ownedNames, e));
  if (!cand.length) return null;
  const e = cand[Math.floor(rand() * cand.length)];
  const entry = {
    Phẩm_giai: e.Phẩm_giai,
    Phân_loại: e.Phân_loại,
    Hiệu_quả: e.Hiệu_quả,
    Cái_giá: e.Cái_giá || null,
    Trạng_thái: 'hiệu lực',
    Tấn_giai: e.Phẩm_giai !== 'Thải' && e.Tấn_giai ? {
      Điều_kiện: e.Tấn_giai.Điều_kiện,
      Tiến_độ: '',
      Tên_sau_tấn_giai: e.Tấn_giai.Tên_sau_tấn_giai || null,
      Hiệu_quả_sau_tấn_giai: e.Tấn_giai.Hiệu_quả_sau_tấn_giai,
    } : null,
    Hoá_giải: null,
    Tử_kiếp: null,
  };
  return {
    Tên: e.Tên,
    Phẩm_giai: e.Phẩm_giai,
    Nguồn: source,
    Xuất_xứ: '斗罗',
    Ghi_chú: e.简介,
    Điểm_rơi: 'Khí_vận',
    Ngày: today || '',
    Trạng_thái: 'Chờ_nhập',
    Từ_điều: entry,
  };
}

/** 从通用奖池抽一件指定品阶奖品：
 *  - B6：非深蓝加点过滤落点“面板”
 *  - 按主角等效等级算强度段（1–5），无命中退回最近强度段
 *  - B8：抽到紫及以上且原奖品落点不是“气运”时，有 10% 概率改成同品阶气运词条（带 词条 原文，审查第二段 B6）
 *  - B7：神界与英雄部把“钱包”落点转“行囊” */
function gfRollPoolReward({ pool, luckLib, stat, gfType, tier, source, rand = Math.random, luckChance = 0.1 }) {
  const part = (stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || null;
  const today = (stat && stat.Thời_không && stat.Thời_không.Ngày_thế_giới) || '';
  const band = gfStrengthBand(gfHeroEq(stat));
  const items = (Array.isArray(pool) ? pool : (pool && pool.Giải_thưởng) || []).filter(
    (x) => x && x.Phẩm_giai === tier && !(gfType !== 'Thâm Lam Cộng Điểm' && x.Điểm_rơi === 'Bảng'),
  );
  let cand = items.filter((x) => Array.isArray(x.Bậc_cường_độ) && x.Bậc_cường_độ.includes(band));
  if (!cand.length && items.length) {
    // 退回距离当前强度段最近的候选
    let bestDist = Infinity;
    for (const x of items) {
      const segs = Array.isArray(x.Bậc_cường_độ) && x.Bậc_cường_độ.length ? x.Bậc_cường_độ : [band];
      const dist = Math.min(...segs.map((s) => Math.abs(s - band)));
      if (dist < bestDist) { bestDist = dist; cand = [x]; }
      else if (dist === bestDist) cand.push(x);
    }
  }
  const picked = cand.length ? cand[Math.floor(rand() * cand.length)] : null;
  const highTier = GF_TIER_UP.indexOf(tier) >= GF_TIER_UP.indexOf('Tử');
  // B8：原奖品落点已是“气运”时跳过 10% 替换，免得叠两次
  if (highTier && (!picked || picked.Điểm_rơi !== 'Khí_vận') && rand() < luckChance) {
    const lr = gfPickLuckReward(luckLib, stat, tier, source, today, rand);
    if (lr) return lr;
  }
  if (!picked) {
    return {
      Tên: `${tier}Bậc kỳ trân`,
      Phẩm_giai: tier,
      Nguồn: source,
      Xuất_xứ: '斗罗',
      Ghi_chú: 'Một phần tiếp tế cơ duyên phù hợp với tu vi hiện tại.',
      Điểm_rơi: 'Hành_trang',
      Ngày: today,
      Trạng_thái: 'Chờ_nhập',
    };
  }
  return {
    Tên: picked.Tên,
    Phẩm_giai: picked.Phẩm_giai,
    Nguồn: source,
    Xuất_xứ: picked.Xuất_xứ || '斗罗',
    Ghi_chú: picked.Ghi_chú || '',
    Điểm_rơi: gfFixDropTarget(picked.Điểm_rơi || 'Hành_trang', part),
    Ngày: today,
    Trạng_thái: 'Chờ_nhập',
  };
}

/** 改口吻（系统页随时可改） */
function gfApplyTone(G, gfType, payload, win) {
  if (!G || !payload || typeof payload !== 'object') return { ok: false, why: 'Nội dung khẩu khí không hoàn chỉnh' };
  const clip = (s, max) => { const t = String(s == null ? '' : s).trim(); return max && [...t].length > max ? [...t].slice(0, max).join('') : t; };
  const info = gfInfoOf(gfType, win) || {};
  const Tên_gọi = clip(payload.Tên_gọi, 24) || (G.Khẩu_khí && G.Khẩu_khí.Tên_gọi) || info.Tên_mặc_định || 'Hệ thống';
  const Cách_gọi = clip(payload.Cách_gọi, 24) || (G.Khẩu_khí && G.Khẩu_khí.Cách_gọi) || info.Cách_gọi_mặc_định || 'Ký chủ';
  const Thiết_lập_sẵn = clip(payload.Thiết_lập_sẵn, 48) || null;
  const Mô_tả = clip(payload.Mô_tả, 360);
  G.Khẩu_khí = { Tên_gọi, Cách_gọi, Thiết_lập_sẵn, Mô_tả };
  return { ok: true, Khẩu_khí: G.Khẩu_khí };
}

/** 清理正文消息里的变量更新/思维链/HTML标签，给后台生成做上下文尾巴 */
function gfRecentProse(env, maxMsgs = 4, maxChars = 12000) {
  const list = env && typeof env.chat === 'function' ? (env.chat() || []) : [];
  if (!Array.isArray(list) || !list.length) return '(Chưa có ghi chép chính văn)';
  const tail = list.filter((m) => m && !m.is_hidden && !m.is_system).slice(-maxMsgs);
  const cleaned = tail.map((m) => {
    const raw0 = String(m.mes != null ? m.mes : (m.message != null ? m.message : ''));
    const body = /<(content|正文)>([\s\S]*?)<\/\1>/iu.exec(raw0);
    const raw = body ? body[2] : raw0;
    return raw
      .replace(/<(zh|ja|imgthink|image|safe-tail|info_block)\b[^>]*>[\s\S]*?<\/\1>/giu, '')
      .replace(/<(UpdateVariable|update|thinking|think|核心审查|status|StatusPlaceHolderImpl)[^>]*>[\s\S]*?<\/\1>/giu, '')
      .replace(/```[\s\S]*?```/gu, '')
      .replace(/<[^>]+>/gu, '')
      .replace(/\n{2,}/gu, '\n')
      .trim();
  }).filter(Boolean).join('\n…\n');
  if (!cleaned) return '(Chưa có ghi chép chính văn)';
  return cleaned.length > maxChars ? cleaned.slice(-maxChars).replace(/^[^\n]*\n/u, '') : cleaned;
}

/** 从当前 stat 和聊天上下文拼出后台生成（未来模拟器 / 跨时代聊天群）的通用占位内容 */
function gfPromptContext(stat, env) {
  const h = (stat && stat.Nhân_vật_chính) || {};
  const t = (stat && stat.Thời_không) || {};
  const G = (stat && stat.Bàn_Tay_Vàng) || {};
  const eq = h.Cấp_tương_đương && typeof h.Cấp_tương_đương === 'object' ? (h.Cấp_tương_đương.Hiện_tại ?? h.Cấp_tương_đương.Thường_thái ?? h.Cấp_hồn_lực) : h.Cấp_hồn_lực;
  const souls = h.Võ_hồn && typeof h.Võ_hồn === 'object' ? Object.keys(h.Võ_hồn).join('、') : '';
  const present = stat && stat.Nhân_vật && typeof stat.Nhân_vật === 'object'
    ? Object.entries(stat.Nhân_vật).filter(([, p]) => p && p.Có_mặt).map(([k]) => k)
    : [];
  const heroBits = [
    h.Họ_tên ? `Họ tên:${h.Họ_tên}` : '',
    t.Bộ_hiện_tại ? `部：${t.Bộ_hiện_tại}` : '',
    t.Ngày_thế_giới ? `Ngày thế giới:${t.Ngày_thế_giới}` : '',
    t.Địa_điểm ? `Địa điểm:${t.Địa_điểm}` : '',
    h.Xuất_thân ? `Xuất thân:${h.Xuất_thân}` : '',
    eq != null ? `Cấp tương đương:${eq}` : '',
    h.Cấp_hồn_lực != null ? `Hồn lực:${h.Cấp_hồn_lực} cấp` : '',
    souls ? `Võ hồn:${souls}` : '',
    h.Thương_thế && h.Thương_thế !== 'không' ? `Thương thế:${h.Thương_thế}` : '',
    present.length ? `Nhân vật có mặt:${present.join('、')}` : '',
  ].filter(Boolean);

  const g0 = stat && stat.Hướng_dẫn_nguyên_tác;
  const guideBits = [];
  if (t.Màn_hiện_tại) guideBits.push(`Màn hiện tại:${t.Màn_hiện_tại}`);
  if (g0 && typeof g0 === 'object') {
    if (g0.Mốc_hiện_tại) guideBits.push(`Mốc hiện tại:${g0.Mốc_hiện_tại}`);
    if (g0.Sự_kiện_gần_đây) guideBits.push(`Sự kiện gần đây:${g0.Sự_kiện_gần_đây}`);
    if (g0.Độ_lệch) guideBits.push(`Độ lệch:${g0.Độ_lệch}`);
  } else if (typeof g0 === 'string' && g0.trim()) {
    guideBits.push(g0.trim());
  }

  const nc = stat && stat.Hạt_nhân_tự_sự;
  const coreText = nc && typeof nc === 'object' && nc.Hạt_nhân
    ? `${nc.Hạt_nhân}${nc.Giai_đoạn ? `(Giai đoạn:${nc.Giai_đoạn}）` : ''}`
    : 'không';

  const luckMap = (h.Khí_vận && h.Khí_vận.Từ_điều && typeof h.Khí_vận.Từ_điều === 'object') ? h.Khí_vận.Từ_điều : {};
  const luckList = Object.entries(luckMap).map(([nm, e]) => {
    if (!e || typeof e !== 'object') return nm;
    const dj = e.Tử_kiếp && e.Tử_kiếp.Kiếp_triệu && e.Tử_kiếp.Kiếp_triệu !== 'chưa hiện' ? `[Tử kiếp:${e.Tử_kiếp.Kiếp_triệu}${e.Tử_kiếp.Kỳ_hạn ? ', kỳ hạn' + e.Tử_kiếp.Kỳ_hạn : ''}］` : '';
    return `${nm}（${e.Phẩm_giai || ''}·${e.Trạng_thái || 'hiệu lực'}）：${e.Hiệu_quả || ''}${dj}`;
  });

  const tone = (G.Khẩu_khí && typeof G.Khẩu_khí === 'object') ? G.Khẩu_khí : {};
  const toneText = `Tên gọi:${tone.Tên_gọi || 'Hệ thống'}; Cách gọi:${tone.Cách_gọi || 'Ký chủ'}${tone.Thiết_lập_sẵn ? `; Thiết lập sẵn:${tone.Thiết_lập_sẵn}` : ''}${tone.Mô_tả ? `; Phong cách:${tone.Mô_tả}` : ''}`;

  return {
    Tóm_tắt_nhân_vật_chính: heroBits.join('；') || '(Không)',
    Chính_văn_gần_đây: gfRecentProse(env),
    Hướng_dẫn_nguyên_tác: guideBits.join('；') || '(Không có mốc nguyên tác cụ thể)',
    Hạt_nhân_tự_sự: coreText,
    Khí_vận: luckList.length ? luckList.join('；') : 'không',
    Khẩu_khí: toneText,
  };
}

/** 按键值表替换 {{占位}} */
function gfFillTemplate(tpl, map) {
  return String(tpl || '').replace(/\{\{([^{}]+)\}\}/gu, (m, k) => (Object.prototype.hasOwnProperty.call(map, k) ? String(map[k] == null ? '' : map[k]) : m));
}

/** 严格从后台生成文本中提取单个 JSON 对象（去思维链和代码围栏）；失败返回 null */
function gfParseJsonObject(raw) {
  let s = String(raw == null ? '' : raw)
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/giu, '')
    .trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/iu.exec(s);
  if (fenced) s = fenced[1].trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const fix = (v) => (Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [String(k).trim().replace(/\s+/gu, '_'), fix(x)])) : v);
    const obj = fix(JSON.parse(s.slice(a, b + 1)));
    return gfIsPlainObj(obj) ? obj : null;
  } catch (_) {
    return null;
  }
}

/* 金手指 · 签到打卡（完整规则，纯逻辑）
 * 契约 §2.2 / §5 + 审查记录 B5–B8：
 *   - 签到全字段（上次/连签/累计/首签/今日）由脚本维护，AI 更新不覆盖
 *   - 先按 时空.当前部 过滤签到点，再按 名称 / 关键词 匹配 时空.地点（B5）
 *   - 首签：必得该签到点首签奖励（B7 神界/英雄钱包转行囊），记入 首签（上限 80）
 *   - 普通日签：白 50%、黄 30%、紫 15%、红 4%、金 1%、彩 0%；名地常签品阶下限提一档（白→黄）
 *   - 跳时不断签：间隔 > 1 天且存在 时空.跳时总结 时连签不断（+1），另发 1 份封顶闭关总结奖励（不逐日补签）
 *   - 连签里程碑：7 天紫阶起、30 天红阶起、100 天金阶、365 天彩阶，另发 1 份里程碑奖励
 *   - B6 非深蓝过滤面板、B7 神界/英雄钱包转行囊、B8 落点为气运跳过 10% 替换、紫及以上 10% 改出同品阶正面词条带 词条 原文
 */
const SIGN_ODDS = Object.freeze([
  ['Thải', 0],
  ['Kim', 1],
  ['Hồng', 4],
  ['Tử', 15],
  ['Hoàng', 30],
  ['Bạch', 50],
]);
const SIGN_MS_FLOOR = Object.freeze({ 7: 'Tử', 30: 'Hồng', 100: 'Kim', 365: 'Thải' });
const SIGN_MS_ODDS = Object.freeze({
  7: [['Kim', 5], ['Hồng', 20], ['Tử', 75]],
  30: [['Thải', 2], ['Kim', 18], ['Hồng', 80]],
  100: [['Kim', 100]],
  365: [['Thải', 100]],
});

function signIsDoneToday(lastDate, today) {
  if (!lastDate || !today) return false;
  const lk = dateKey(lastDate), tk = dateKey(today);
  if (lk != null && tk != null) return tk <= lk;
  return lastDate === today;
}

/** B5：先按 时空.当前部 过滤，再匹配 时空.地点（精确名优先，其次最长关键词命中） */
function signFindSpot(spots, part, loc) {
  const sLoc = String(loc || '').trim();
  if (!sLoc || !Array.isArray(spots) || !spots.length) return null;
  const list = spots.filter((sp) => !part || !Array.isArray(sp.部) || sp.部.includes(part));
  const exact = list.find((sp) => sp.Tên === sLoc);
  if (exact) return exact;
  let best = null, bestLen = 0;
  for (const sp of list) {
    const kws = Array.isArray(sp.Từ_khoá) ? sp.Từ_khoá : [];
    for (const kw of kws) {
      if (kw && sLoc.includes(kw) && kw.length > bestLen) {
        best = sp;
        bestLen = kw.length;
      }
    }
  }
  return best;
}

function signOnce(stat, pool, spots, luckLib, rand = Math.random) {
  const G = stat && stat.Bàn_Tay_Vàng;
  const Q = G && G.Điểm_danh;
  if (!G || !Q) return { ok: false, why: 'Không tìm thấy dữ liệu điểm danh' };
  const today = (stat.Thời_không && stat.Thời_không.Ngày_thế_giới) || '';
  const part = (stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || null;
  const loc = (stat.Thời_không && stat.Thời_không.Địa_điểm) || '';
  if (!today) return { ok: false, why: 'Ngày thế giới chưa xác định, tạm thời không thể điểm danh' };
  if (signIsDoneToday(Q.Lần_trước, today)) return { ok: false, why: 'Hôm nay đã điểm danh rồi, mai hãy quay lại' };

  // 计算连签与是否跳时闭关不断签
  let gap = 1;
  let streak = 1;
  let seclusion = false;
  if (Q.Lần_trước) {
    const lk = dateKey(Q.Lần_trước), tk = dateKey(today);
    gap = (lk != null && tk != null) ? (dayNo(tk) - dayNo(lk)) : 1;
    if (gap <= 1) {
      streak = (Q.Chuỗi_điểm_danh || 0) + 1;
    } else if (stat.Thời_không && stat.Thời_không.Tóm_tắt_nhảy_thời_gian && String(stat.Thời_không.Tóm_tắt_nhảy_thời_gian).trim()) {
      streak = (Q.Chuỗi_điểm_danh || 0) + 1;
      seclusion = true;
    } else {
      streak = 1;
    }
  }

  Q.Lần_trước = today;
  Q.Chuỗi_điểm_danh = streak;
  Q.Tích_luỹ = (Q.Tích_luỹ || 0) + 1;
  Q.Hôm_nay = 'đã điểm danh';

  const spot = signFindSpot(spots || [], part, loc);
  const firstList = Array.isArray(Q.Lần_đầu_điểm_danh) ? Q.Lần_đầu_điểm_danh.slice() : [];
  const rewards = [];
  let isFirst = false;

  if (spot && !firstList.includes(spot.Tên)) {
    isFirst = true;
    firstList.push(spot.Tên);
    Q.Lần_đầu_điểm_danh = firstList.slice(0, 80);
    const sr = spot.Thưởng_lần_đầu || {};
    rewards.push({
      Tên: sr.Tên || `${spot.Tên}Lễ lần đầu điểm danh`,
      Phẩm_giai: sr.Phẩm_giai || 'Tử',
      Nguồn: 'Điểm_danh',
      Xuất_xứ: sr.Xuất_xứ || '斗罗',
      Ghi_chú: sr.Ghi_chú || '',
      Điểm_rơi: gfFixDropTarget(sr.Điểm_rơi || 'Hành_trang', part),
      Ngày: today,
      Trạng_thái: 'Chờ_nhập',
    });
  } else {
    let tier = gfRollTable(SIGN_ODDS, rand);
    if (spot && tier === 'Bạch') tier = 'Hoàng'; // 名地常签：品阶下限提一档
    const r = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier, source: 'Điểm_danh', rand });
    rewards.push(r);
  }

  // 跳时闭关总结奖励（有上限：不论跳过多少天只发 1 份总结奖，不逐日补签）
  if (seclusion) {
    const sTier = gap >= 60 ? 'Hồng' : gap >= 14 ? 'Tử' : 'Hoàng';
    const sr = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: sTier, source: 'Điểm_danh', rand });
    const prefix = `闭关${Math.min(gap, 9999)}Tổng kết ngày điểm danh:`;
    const merged = prefix + (sr.Ghi_chú || '');
    sr.Ghi_chú = [...merged].length > 180 ? [...merged].slice(0, 180).join('') : merged;
    rewards.push(sr);
  }

  // 连签里程碑（7 / 30 / 100 / 365 天另发里程碑奖励）
  const msFloor = SIGN_MS_FLOOR[streak] || null;
  if (msFloor) {
    const msTier = gfRollTable(SIGN_MS_ODDS[streak], rand);
    const mr = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: msTier, source: 'Điểm_danh', rand });
    rewards.push(mr);
  }

  for (const r of rewards) gfPushPending(G, r, part);
  return {
    ok: true,
    rewards,
    first: isFirst,
    spot: spot ? spot.Tên : null,
    Cột_mốc: msFloor,
    Chuỗi_điểm_danh: streak,
    Bế_quan: seclusion,
    gap,
  };
}

const GF_DEF = {
  schema(z, K, tones) {
    const signShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      Lần_trước: K.strNull(null, 24),
      Chuỗi_điểm_danh: K.int(0, 0, 99999),
      Tích_luỹ: K.int(0, 0, 99999),
      Lần_đầu_điểm_danh: K.strList(80, 24),
      Hôm_nay: K.pick(['đã điểm danh', 'chưa điểm danh'], 'chưa điểm danh'),
    }));
    return gfBlockSchema(z, 'Điểm Danh Ký Tên', { Điểm_danh: signShape }, null, tones);
  },

  onUpdated(after, before) {
    const G = after && after.Bàn_Tay_Vàng;
    if (!G || G.Loại !== 'Điểm Danh Ký Tên' || !G.Điểm_danh) return;
    const prevQ = before && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === 'Điểm Danh Ký Tên' && gfIsPlainObj(before.Bàn_Tay_Vàng.Điểm_danh)
      ? before.Bàn_Tay_Vàng.Điểm_danh : null;
    if (prevQ) {
      G.Điểm_danh = JSON.parse(JSON.stringify(prevQ));
    }
    const today = (after.Thời_không && after.Thời_không.Ngày_thế_giới) || '';
    G.Điểm_danh.Hôm_nay = signIsDoneToday(G.Điểm_danh.Lần_trước, today) ? 'đã điểm danh' : 'chưa điểm danh';
  },

  act(action, _payload, stat) {
    if (action === 'Điểm_danh') {
      const pool = typeof GF_POOL !== 'undefined' ? GF_POOL : [];
      const spots = typeof GF_SPOTS !== 'undefined' ? GF_SPOTS : [];
      const lib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;
      return signOnce(stat, pool, spots, lib);
    }
    return { ok: false, why: `Thao tác không được hỗ trợ trong Điểm Danh Ký Tên:${action}` };
  },

  pageData() {
    return {
      spots: typeof GF_SPOTS !== 'undefined' ? GF_SPOTS : [],
      findSpot: (part, loc) => signFindSpot(typeof GF_SPOTS !== 'undefined' ? GF_SPOTS : [], part, loc),
    };
  },
};

const GF_PAGE = "function __vnDate(t) {\n  if (typeof t !== 'string') return t;\n  return t.replace(/(?:ng\\u00e0y\\s*(\\d{1,2})\\s*)?(?:th\\u00e1ng\\s*(\\d{1,2})\\s*)?n\\u0103m\\s*(\\d{1,9})(\\s*tr\\u01b0\\u1edbc)?(\\s*\\u0110\\u1ea5u\\s*La\\s*l\\u1ecbch)?/giu,\n    (m0, d, mo, y, neg, suf) => (suf ? '\\u6597\\u7f57\\u5386' : '') + (neg ? '\\u524d' : '') + y + '\\u5e74'\n      + (mo ? String(mo).padStart(2, '0') + '\\u6708' : '') + (d ? String(d).padStart(2, '0') + '\\u65e5' : ''))\n    .replace(/([\\u5e74\\u6708\\u65e5])\\s*\\u0111\\u1ebfn\\s*(?=\\u524d?\\d)/gu, '$1\\u81f3');\n}\n/* 金手指 · 主页面代码的共用部分（状态栏系统页外壳 + 正文 <系统> 六皮标签）\n * build.py 把 本文件 + 页面/<类型>.js 拼起来，末尾加一句 return DLGF_PAGE_<类型>(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE))，\n * 整段由金手指脚本在主页面里用 new Function('GF', 'INFO', 'BRIDGE', 代码) 执行。\n * 视觉红线：无朱砂主色、无大圆角（≤4px）、无 emoji 图标、无远程资源、三档动效（full / reduced→lite / off）+ prefers-reduced-motion。\n */\nfunction DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch'];\n  const SYS_KEY = { 'Mô Phỏng Tương Lai': 'sim', 'Thâm Lam Cộng Điểm': 'pts', 'Chư Thiên Đánh Thuê': 'hero', 'Điểm Danh Ký Tên': 'sign', 'Rút Thăm': 'gacha', 'Nhóm Chat Xuyên Thời Đại': 'chat' };\n  const gfOf = (st) => (st && st.Bàn_Tay_Vàng && typeof st.Bàn_Tay_Vàng === 'object' ? st.Bàn_Tay_Vàng : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && g.Loại === GF; };\n\n  function dayNo(s) {\n    const m = /(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || '')));\n    if (!m) return null;\n    const y0 = (m[1] ? -1 : 1) * Number(m[2]), mo = Number(m[3]), d = Number(m[4]);\n    const y = y0 - (mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((mo + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  const daysTo = (from, to) => { const a = dayNo(from), b = dayNo(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const m = /(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || ''))); return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}` : '—'; };\n  const year = (s) => { const m = /(前)?(\\d{1,9})年/u.exec(__vnDate(String(s || ''))); return m ? (m[1] ? '前' : '') + m[2] : '—'; };\n  const tierIn = (text) => { const t = String(text || ''); const m = /([彩金红紫黄白])阶/u.exec(t) || /(?:[Bb]ậc|[Pp]hẩm|[Gg]iai) (Thải|Kim|Hồng|Tử|Hoàng|Bạch)|(Thải|Kim|Hồng|Tử|Hoàng|Bạch) (?:giai|bậc|phẩm)/u.exec(t); return m ? (({ [String.fromCharCode(0x5f69)]: 'Thải', [String.fromCharCode(0x91d1)]: 'Kim', [String.fromCharCode(0x7ea2)]: 'Hồng', [String.fromCharCode(0x7d2b)]: 'Tử', [String.fromCharCode(0x9ec4)]: 'Hoàng', [String.fromCharCode(0x767d)]: 'Bạch' })[m[1] || m[2]] || m[1] || m[2]) : null; };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: 'Cầu ghi Bàn Tay Vàng không khả dụng' }));\n  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || 'Thao tác bảng được ghi vào tầng AI mới nhất; khi tạo lại hoặc trượt sang phải ở tầng này, các thao tác đã thực hiện tại tầng này như điểm danh, Rút Thăm, cộng điểm sẽ bị huỷ bỏ cùng lúc.';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  // ── 页头（含随时改口吻入口） ──\n  function head(G, o, kit) {\n    const tone = (G && G.Khẩu_khí) || {};\n    const lock = disabled(kit);\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(tone.Tên_gọi || o.Tên_gọi || INFO.Tên_mặc_định || 'Hệ thống')}</b><span>${esc(G.Loại)}${tone.Thiết_lập_sẵn ? ' · ' + esc(tone.Thiết_lập_sẵn) : ' · Khẩu khí tự định'}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>Đổi khẩu khí</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (!btn || !box) return;\n    const isChat = G.Loại === 'Nhóm Chat Xuyên Thời Đại' || !!(INFO && INFO.Khẩu_khí_soạn_sẵn === 'Bot_trưởng_nhóm');\n    const presets = Array.isArray(INFO && INFO.Khẩu_khí_soạn_sẵn)\n      ? INFO.Khẩu_khí_soạn_sẵn\n      : ((BRIDGE && BRIDGE.tones && (isChat ? BRIDGE.tones.Bot_trưởng_nhóm : BRIDGE.tones.Hệ_thống)) || []);\n    let open = false;\n    function renderBox() {\n      if (!open) { box.hidden = true; box.replaceChildren(); return; }\n      const tone = G.Khẩu_khí || {};\n      box.hidden = false;\n      box.innerHTML = `<div class=\"jp-tone-in\">\n        <div class=\"jp-tone-row\">\n          <label><span>${isChat ? 'Tên bot' : 'Tên hệ thống'}</span><input type=\"text\" data-tk=\"nm\" maxlength=\"24\" value=\"${esc(tone.Tên_gọi || '')}\"></label>\n          <label><span>Cách gọi${isChat ? ' thành viên nhóm' : ' bạn'}</span><input type=\"text\" data-tk=\"call\" maxlength=\"24\" value=\"${esc(tone.Cách_gọi || '')}\"></label>\n        </div>\n        ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone.Thiết_lập_sẵn === p.Thiết_lập_sẵn)}\">${esc(p.Thiết_lập_sẵn)}</button>`).join('')}</div>` : ''}\n        <label class=\"jp-tone-desc\"><span>Tính cách và cách nói chuyện</span><textarea data-tk=\"desc\" maxlength=\"360\" rows=\"2\">${esc(tone.Mô_tả || '')}</textarea></label>\n        <div class=\"jp-tone-acts\">\n          <button type=\"button\" class=\"jp-btn\" data-tone-cancel>Hủy</button>\n          <button type=\"button\" class=\"jp-btn pri\" data-tone-save>Lưu khẩu khí</button>\n        </div>\n      </div>`;\n      let curPreset = tone.Thiết_lập_sẵn || null;\n      const nmIn = box.querySelector('[data-tk=\"nm\"]');\n      const callIn = box.querySelector('[data-tk=\"call\"]');\n      const descIn = box.querySelector('[data-tk=\"desc\"]');\n      box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n        const p = presets[Number(b.dataset.tp)];\n        if (!p) return;\n        curPreset = p.Thiết_lập_sẵn;\n        nmIn.value = (isChat ? p.Tên_gọi : p.Tự_xưng) || nmIn.value;\n        callIn.value = p.Cách_gọi || callIn.value;\n        descIn.value = p.Mô_tả || '';\n        box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n      }));\n      descIn.addEventListener('input', () => {\n        curPreset = null;\n        box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n      });\n      box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n      box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n        const r = await act('Đổi khẩu khí', { Tên_gọi: nmIn.value, Cách_gọi: callIn.value, Thiết_lập_sẵn: curPreset, Mô_tả: descIn.value });\n        if (!r.ok) { toast(root, r.why || 'Chưa lưu được'); return; }\n        open = false;\n        toast(root, 'Khẩu khí đã cập nhật, có hiệu lực từ chính văn lượt sau');\n      });\n    }\n    btn.addEventListener('click', () => {\n      if (btn.disabled) return;\n      open = !open;\n      renderBox();\n    });\n  }\n\n  // ── 任务 ──\n  function tasks(G, S) {\n    const list = Array.isArray(G.Nhiệm_vụ) ? G.Nhiệm_vụ : [];\n    const on = list.filter((t) => t.Trạng_thái === 'đang tiến hành').length;\n    const today = S && S.Thời_không && S.Thời_không.Ngày_thế_giới;\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">Nhiệm vụ<em>đang tiến hành ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t) => {\n        const d = t.Kỳ_hạn === '不限' ? null : daysTo(today, t.Kỳ_hạn);\n        const due = t.Kỳ_hạn === '不限' ? 'Không giới hạn kỳ hạn' : d == null ? short(t.Kỳ_hạn) : d < 0 ? 'Đã hết hạn' : d === 0 ? 'Hôm nay hết hạn' : `còn ${d} ngày`;\n        const tier = tierIn(t.Phần_thưởng);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t.Phân_loại)}\" data-s=\"${esc(t.Trạng_thái)}\">\n          <span class=\"jp-tk-k\">${esc(t.Phân_loại)}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t.Tiêu_đề)}</b>${t.Trạng_thái === 'đang tiến hành' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t.Nội_dung)}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\" style=\"color:var(--c1)\"` : ''}>${esc(t.Phần_thưởng)}</span>${t.Thất_bại && t.Thất_bại !== 'không' ? `<span class=\"l\">${esc(t.Thất_bại)}</span>` : ''}</div>\n          </div>\n          ${t.Trạng_thái !== 'đang tiến hành' ? `<span class=\"jp-tk-stamp\">${t.Trạng_thái === 'đã hoàn thành' ? 'Hoàn thành' : 'Thất bại'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc((G.Khẩu_khí && G.Khẩu_khí.Tên_gọi) || 'Hệ thống')}: chưa phát nhiệm vụ.</p>`}\n    </section>`;\n  }\n\n  // ── 待入账 ──\n  function rewardCard(r, cls = '') {\n    const cross = r.Xuất_xứ && r.Xuất_xứ !== '斗罗';\n    return `<article class=\"jp-rw ${cls}\"${r.Phẩm_giai ? ` data-tier=\"${esc(r.Phẩm_giai)}\"` : ''}>\n      <div class=\"jp-rw-h\">${r.Phẩm_giai ? `<span class=\"jp-rw-t\">${esc(r.Phẩm_giai)}</span>` : ''}<b>${esc(r.Tên)}</b>${cross ? `<span class=\"jp-rw-x\">Liên giới · ${esc(r.Xuất_xứ)}</span>` : ''}</div>\n      ${r.Ghi_chú ? `<p>${esc(r.Ghi_chú)}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(String(r.Điểm_rơi || 'khác').replace(/_/gu, ' '))}</span><span>${esc(String(r.Nguồn || '').replace(/_/gu, ' '))} · ${short(r.Ngày)}</span>${r.Trạng_thái === 'Chờ_nhập' ? '<span class=\"wait\">Chờ chính văn ghi nhận</span>' : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0) {\n    // 待入账按时间追加在末尾，显示时最新排最前\n    const list = (Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : []).filter((r) => r.Trạng_thái === 'Chờ_nhập').slice().reverse();\n    const log = Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">Chờ nhập<em>${list.length} món · ghi nhận trong chính văn lượt sau</em></h5>\n      ${list.length ? `<div class=\"jp-lg\">${list.map((r, i) => rewardCard(r, i < freshCount ? 'new' : '')).join('')}</div>` : '<p class=\"jp-none\">Không có thứ gì đang chờ ghi nhận.</p>'}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 4).map((x) => `<li><b>${esc(x.Tên)}</b><span>→ ${esc(String(x.Điểm_rơi || '').replace(/_/gu, ' '))}</span><time>${short(x.Ngày)}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${iconPath}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  // ── 正文块头解析（契约 §3） ──\n  const BLOCK_META_KEYS = new Set(['Phân_loại', 'Tiêu_đề', 'Nhân_vật', 'Xuất_xứ', 'Giai_đoạn']);\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner).replace(/^\\n+|\\n+$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const m = /^\\s*([^｜|\\n]{1,24}?)\\s*[｜|](.*)$/u.exec(lines[i]);\n      const k = m && ((x) => { const t = x.trim(); for (const [zh, vi] of [[String.fromCharCode(0x7c7b, 0x522b), 'Phân_loại'], [String.fromCharCode(0x6807, 0x9898), 'Tiêu_đề'], [String.fromCharCode(0x4eba, 0x7269), 'Nhân_vật'], [String.fromCharCode(0x51fa, 0x5904), 'Xuất_xứ'], [String.fromCharCode(0x9636, 0x6bb5), '']]) if (t === zh) return vi || zh; const u = t.replace(/ /gu, '_').toLowerCase(); return [...BLOCK_META_KEYS].find((y) => y.toLowerCase() === u) || t; })(m[1]);\n      if (!m || !BLOCK_META_KEYS.has(k)) break;\n      meta[k] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  // ── 正文 <系统> 块渲染器（六个金手指共用，按 金手指.类型 换皮） ──\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st.Bàn_Tay_Vàng) || { Loại: GF, Khẩu_khí: { Tên_gọi: INFO.Tên_mặc_định } };\n      const key = (INFO && INFO.key) || SYS_KEY[G.Loại] || 'sim';\n      const tone = G.Khẩu_khí || {};\n      const cat = meta.Phân_loại || 'Gợi_ý';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? 'Thông báo nhóm' : 'Ting!' }),\n          kit.h('span', { class: 'sx-nm', text: tone.Tên_gọi || G.Loại || 'Hệ thống' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        meta.Tiêu_đề ? kit.h('h5', { class: 'qt-sx-t', text: meta.Tiêu_đề }) : null,\n        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  // ── 共用样式（自带 @property --qa、品阶色、系统色、关键帧、.jp 外壳与 <系统> 六皮） ──\n  const CSS = `\n@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n@keyframes qyHue{to{--qa:360deg}}\n@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO.Màu_sắc) ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO.Màu_sắc[0] || '#5FE3F0'};--s2:${INFO.Màu_sắc[1] || '#04141c'};--sg:color-mix(in srgb,${INFO.Màu_sắc[0] || '#5FE3F0'} 45%,transparent);--s3:${INFO.Màu_sắc[2] || '#FFD36B'}}` : ''}\n\n#dl-root .jp [data-tier=\"白\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp [data-tier=\"黄\"]{--c1:#F2D46B;--c2:#C08A17;--cg:rgba(242,212,107,.36)}\n#dl-root .jp [data-tier=\"紫\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp [data-tier=\"红\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp [data-tier=\"金\"]{--c1:#F6D877;--c2:#B8891F;--cg:rgba(240,207,106,.55)}\n#dl-root .jp [data-tier=\"彩\"]{--c1:#FFE45C;--c2:#6C7BFF;--cg:rgba(255,228,92,.45)}\n#dl-root .jp [data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp [data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;--sans:\"Noto Sans SC\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp-in>*{animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.16em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.2em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"「\" \"」\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.2em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.3em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.12em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.2em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.16em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk[data-c=\"tuyến chính\"]{--kc:var(--s1)}\n#dl-root .jp-tk[data-c=\"đột phát\"]{--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 11px/1 var(--serif);letter-spacing:.4em;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk[data-c=\"hằng ngày\"] .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk[data-c=\"đột phát\"] .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.06em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g::before{content:\"奖 \";color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"罚 \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"],#dl-root .jp-tk[data-s=\"đã thất bại\"]{opacity:.55}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.3em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-stamp{color:var(--ok)}#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"]::before{background:linear-gradient(180deg,#FF5A5F,#FFE45C,#5FD88A,#3FC1F0,#D96BFF)}\n#dl-root .jp-rw[data-tier=\"金\"]::after,#dl-root .jp-rw[data-tier=\"彩\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"] .jp-rw-t{background:linear-gradient(90deg,#FF5A5F,#FFE45C,#3FC1F0,#D96BFF)}\n#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.08em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.06em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:2px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;gap:10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2)}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono)}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.06em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n/* ── 正文 <系统> 标签六套皮肤 ── */\n[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.3em;color:var(--s1)}\n[data-dlp-theme] .sx-nm{font:700 13px/1 var(--dlp-serif,serif);letter-spacing:.2em;color:#fff}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--s2);background:var(--s1)}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.1em;color:#fff}\n[data-dlp-theme] .qt-sx[data-cat=\"警告\"] .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx[data-cat=\"任务失败\"] .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.1em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"签\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 26px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#F2D46B 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#F6D877 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF5A5F,#FFE45C,#3FC1F0,#D96BFF,#FF5A5F);animation:qyHue 4s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.1em}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:14px 16px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n/* 系统页 · 签到打卡（金手指.签到）\n * 鎏金铜印 + 签到舆图：按下铜印落在金粉纸上；连签火链一节节点亮；本篇名地坐标在舆图上发光，首签打钩。\n */\nfunction DLGF_PAGE_签到打卡(GF, INFO, BRIDGE, U) {\n  const iconPath = '<rect x=\"5\" y=\"9\" width=\"14\" height=\"11\"/><path d=\"M8 9V6h8v3M12 12v5M9.5 14.5h5\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\">\n    <rect x=\"-18\" y=\"-6\" width=\"36\" height=\"26\"/><path d=\"M-12-6v-8h24v8M-6-14v-6h12v6\"/>\n    <text y=\"14\" text-anchor=\"middle\" fill=\"currentColor\" stroke=\"none\" style=\"font:900 16px var(--serif)\">Điểm</text>\n  </svg>`;\n  const MS = [7, 30, 100, 365];\n  const TC = { Bạch: '#F4F1EA', Hoàng: '#F2D46B', Tử: '#C3A2F2', Hồng: '#F0565E', Kim: '#F6D877', Thải: '#FFE45C' };\n  const SLOTS = [\n    [18, 16], [42, 13], [66, 15], [85, 20],\n    [14, 29], [35, 26], [56, 28], [78, 32],\n    [23, 42], [46, 40], [68, 43], [86, 46],\n    [36, 51],\n  ];\n  const shortSpotName = (name) => {\n    const s = String(name || '');\n    const i = s.indexOf('·');\n    return i >= 0 && s.length > 6 ? s.slice(i + 1) : s;\n  };\n  const spotsAll = () => (BRIDGE.data && Array.isArray(BRIDGE.data.spots) ? BRIDGE.data.spots : []);\n  const findSpot = (part, loc) => (BRIDGE.data && typeof BRIDGE.data.findSpot === 'function' ? BRIDGE.data.findSpot(part, loc) : null);\n\n  let lastSign = null; // { last, total, rewards, first, spot, 里程碑, 闭关 }\n\n  function seal(G, S, lock) {\n    const Q = G.Điểm_danh || {}, done = Q.Hôm_nay === 'đã điểm danh';\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || null;\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || 'chưa định';\n    const spot = findSpot(part, loc);\n    const isFirstHere = spot && !(Q.Lần_đầu_điểm_danh || []).includes(spot.Tên);\n    return `<div class=\"sign-desk\" data-part=\"desk\" data-done=\"${done ? 1 : 0}\">\n      <div class=\"sign-paper\">\n        <i class=\"sign-imp\" aria-hidden=\"true\"><b>Điểm</b><span>${U.esc(U.short(Q.Lần_trước))}</span></i>\n        <p class=\"sign-loc\"><span>${spot ? (isFirstHere ? 'Danh lam · Có thể lần đầu điểm danh' : 'Danh lam · Điểm danh thường') : '此地'}</span><b>${U.esc(loc)}</b></p>\n      </div>\n      <button type=\"button\" class=\"sign-seal\" ${done || lock ? 'disabled' : ''} aria-label=\"${done ? 'Hôm nay đã điểm danh' : lock ? 'Hiện tại không thể điểm danh' : 'Điểm_danh'}\">\n        <i class=\"knob\" aria-hidden=\"true\"></i><i class=\"body\" aria-hidden=\"true\"><b>Điểm</b></i>\n      </button>\n      <p class=\"sign-tip\">${done ? 'Hôm nay đã điểm danh. Mai hãy quay lại.' : lock ? 'Hiện tại không thể thao tác' : isFirstHere ? 'Ấn ấn đồng · Nhận đại lễ lần đầu điểm danh nơi này' : 'Ấn ấn đồng điểm danh'}</p>\n    </div>`;\n  }\n\n  function chain(Q) {\n    const k = Number(Q.Chuỗi_điểm_danh) || 0;\n    const next = MS.find((m) => m > k) || 365;\n    const prev = [0].concat(MS).filter((m) => m <= k).pop();\n    const lit = k % 7 === 0 && k > 0 ? 7 : k % 7;\n    const pct = k >= 365 ? 100 : (((k - prev) / Math.max(1, next - prev)) * 100);\n    return `<div class=\"sign-chain\" data-part=\"chain\">\n      <div class=\"sign-links\">${Array.from({ length: 7 }, (_, i) => `<i class=\"${i < lit ? 'on' : ''}${i === lit - 1 ? ' tip' : ''}\" style=\"--i:${i}\"><b>${i + 1}</b></i>`).join('')}</div>\n      <div class=\"sign-ms\"><div class=\"bar\" style=\"--p:${pct.toFixed(1)}%\"><i></i></div>\n        <ol>${MS.map((m) => `<li class=\"${k >= m ? 'ok' : m === next ? 'next' : ''}\"><b>${m}</b><span>${m === 7 ? 'Từ giai tím' : m === 30 ? 'Từ giai đỏ' : m === 100 ? 'Kim giai' : 'Thải giai'}</span></li>`).join('')}</ol>\n        <p>Chuỗi điểm danh <b>${k}</b> Ngày${k < 365 ? ` · Điểm danh thêm <b>${next - k}</b> Ngày là đến ${next} Cột mốc ngày` : ' · Đã đạt cột mốc giai sắc màu'}(Bế quan nhảy thời gian không tính đứt chuỗi điểm danh)</p></div>\n    </div>`;\n  }\n\n  function gotHtml(G) {\n    const Q = G.Điểm_danh || {};\n    const hit = lastSign && lastSign.last === Q.Lần_trước && lastSign.total === Q.Tích_luỹ ? lastSign : null;\n    if (!hit || !hit.rewards.length) {\n      return '<section class=\"jp-sec sign-got\" data-part=\"got\" hidden><h5 class=\"jp-st\">Thu hoạch hôm nay</h5><div class=\"jp-lg\"></div></section>';\n    }\n    const tags = [];\n    if (hit.first && hit.spot) tags.push(`Lần đầu điểm danh · ${hit.spot}`);\n    if (hit.Bế_quan) tags.push('Tổng kết bế quan nhảy thời gian');\n    if (hit.Cột_mốc) tags.push(`Cột mốc chuỗi điểm danh · ${hit.Cột_mốc}阶`);\n    return `<section class=\"jp-sec sign-got\" data-part=\"got\"><h5 class=\"jp-st\">Thu hoạch hôm nay<em>${U.esc(tags.join(' / ') || 'Đã vào chờ nhập')}</em></h5>\n      <div class=\"jp-lg\">${hit.rewards.map((r) => U.rewardCard(r, 'new')).join('')}</div></section>`;\n  }\n\n  function map(G, S) {\n    const Q = G.Điểm_danh || {};\n    const firstSet = new Set(Array.isArray(Q.Lần_đầu_điểm_danh) ? Q.Lần_đầu_điểm_danh : []);\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || '';\n    const hereSpot = findSpot(part, loc);\n    const list = spotsAll().filter((sp) => !part || !Array.isArray(sp.部) || sp.部.includes(part));\n    const pts = list.map((sp, i) => {\n      const slot = SLOTS[i % SLOTS.length];\n      const tier = (sp.Thưởng_lần_đầu && sp.Thưởng_lần_đầu.Phẩm_giai) || 'Tử';\n      const first = firstSet.has(sp.Tên);\n      const me = !!(hereSpot && hereSpot.Tên === sp.Tên);\n      return `<g class=\"sign-pt${first ? ' first' : ''}${me ? ' me' : ''}\" data-tier=\"${U.esc(tier)}\" transform=\"translate(${slot[0]} ${slot[1]})\" style=\"--tc:${TC[tier] || '#F4F1EA'}\">\n        <title>${U.esc(sp.Tên)}(Lần đầu điểm danh:${U.esc(tier)}Giai · ${U.esc(first ? 'Đã lần đầu điểm danh' : 'Chưa lần đầu điểm danh')}）</title>\n        ${me ? '<circle r=\"3.6\" class=\"you\"/><circle r=\"3.6\" class=\"you d2\"/>' : ''}\n        <circle r=\"${tier === 'Thải' || tier === 'Kim' ? 1.4 : 1.05}\" class=\"dot\"/>${first ? '<path class=\"ck\" d=\"M-1.1 0 -.2.9 1.2-.9\"/>' : ''}\n        <text y=\"-2.5\">${U.esc(shortSpotName(sp.Tên))}</text>\n      </g>`;\n    }).join('');\n    const chips = list.map((sp) => {\n      const tier = (sp.Thưởng_lần_đầu && sp.Thưởng_lần_đầu.Phẩm_giai) || 'Tử';\n      const first = firstSet.has(sp.Tên);\n      const me = !!(hereSpot && hereSpot.Tên === sp.Tên);\n      return `<span class=\"sign-chip${first ? ' first' : ''}${me ? ' me' : ''}\" style=\"--tc:${TC[tier] || '#F4F1EA'}\" title=\"${U.esc(sp.Ghi_chú_điểm_danh_thường || '')}\"><i></i><b>${U.esc(sp.Tên)}</b><em>${first ? 'Đã lần đầu điểm danh' : tier + '阶'}</em></span>`;\n    }).join('');\n    return `<section class=\"jp-sec sign-map\" data-part=\"map\"><h5 class=\"jp-st\">Dư đồ điểm danh · ${U.esc(part)}<em>Đã lần đầu điểm danh ${firstSet.size} Nơi · Danh lam thiên này ${list.length} Nơi</em></h5>\n      <svg viewBox=\"0 0 100 62\" role=\"img\" aria-label=\"Dư đồ điểm danh\">\n        <defs><pattern id=\"dl-sign-grid\" width=\"5\" height=\"5\" patternUnits=\"userSpaceOnUse\"><path d=\"M5 0H0V5\" fill=\"none\" stroke=\"rgba(230,181,98,.08)\" stroke-width=\".2\"/></pattern></defs>\n        <rect width=\"100\" height=\"62\" fill=\"url(#dl-sign-grid)\"/>\n        <path class=\"land\" d=\"M6 22C8 11 22 6 36 8S58 4 70 9 92 10 95 22 97 38 90 44 78 52 64 51 46 56 32 52 10 50 6 40 4 30 6 22Z\"/>\n        <path class=\"land\" d=\"M84 41c3-1 6 0 6 3s-3 4-6 3-3-5 0-6Z\"/>\n        <path class=\"river\" d=\"M20 18C28 24 34 26 42 32S58 36 66 30\"/>\n        <path class=\"river\" d=\"M58 20C60 28 54 34 50 44\"/>\n        ${pts}\n      </svg>\n      <div class=\"sign-chips\">${chips || '<span class=\"jp-none\">Thiên này tạm thời không có ghi chép danh lam.</span>'}</div>\n    </section>`;\n  }\n\n  function say(G, S) {\n    const Q = G.Điểm_danh || {}, c = (G.Khẩu_khí && G.Khẩu_khí.Cách_gọi) || 'Ký chủ';\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || null;\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || '';\n    const spot = findSpot(part, loc);\n    if (Q.Hôm_nay === 'đã điểm danh') return `${c}, hôm nay đã đóng dấu rồi, mai hãy quay lại.`;\n    if (spot && !(Q.Lần_đầu_điểm_danh || []).includes(spot.Tên)) return `${c}, lần đầu đến「${spot.Tên}」: điểm danh lần đầu có quà riêng, ấn dấu đồng là nhận.`;\n    return `${c}, hôm nay chưa đóng dấu. Chuỗi điểm danh hiện tại: ${Q.Chuỗi_điểm_danh || 0} ngày.`;\n  }\n\n  function page(S, kit) {\n    const G = S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Điểm Danh Ký Tên' || !G.Điểm_danh) return null;\n    const Q = G.Điểm_danh;\n    const lock = U.disabled(kit);\n    const el = U.frag(`<div class=\"jp jp-in\" data-sys=\"sign\" data-motion=\"${U.motionOf(kit)}\">\n      <div class=\"sign-bg\" aria-hidden=\"true\"></div>\n      ${U.head(G, { mark, stats: [{ k: 'streak', v: Q.Chuỗi_điểm_danh, u: '天', label: 'Chuỗi điểm danh' }, { k: 'total', v: Q.Tích_luỹ, label: 'Tích luỹ điểm danh' }] }, kit)}\n      ${U.lockBanner(lock)}\n      <section class=\"jp-sec sign-top\">${seal(G, S, lock)}${chain(Q)}</section>\n      ${gotHtml(G)}\n      ${map(G, S)}\n      ${U.tasks(G, S)}\n      ${U.ledger(G)}\n      ${U.caveat()}\n    </div>`);\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)));\n    U.bindToneEditor(el, G, kit);\n    el.addEventListener('click', (e) => {\n      if (e.target.closest('.sign-seal')) press(el, S, kit);\n    });\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(G, S), kit), 120);\n    return el;\n  }\n\n  let busy = false;\n  async function press(el, S, kit) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    const desk = el.querySelector('.sign-desk');\n    const still = U.still(kit);\n    if (desk && !still) {\n      desk.classList.add('drop');\n      await new Promise((r) => setTimeout(r, 380));\n    }\n    try {\n      const res = await U.act('Điểm_danh', {}, { deferRefresh: true });\n      if (!res || !res.ok) {\n        if (desk) desk.classList.remove('drop');\n        U.toast(el, (res && res.why) || 'Điểm danh chưa hoàn thành');\n        return;\n      }\n      const nextS = res.stat || S;\n      const nextG = nextS.Bàn_Tay_Vàng;\n      const Q = nextG.Điểm_danh;\n      lastSign = { last: Q.Lần_trước, total: Q.Tích_luỹ, rewards: res.rewards || [], first: !!res.first, spot: res.spot || null, Cột_mốc: res.Cột_mốc || null, Bế_quan: !!res.Bế_quan };\n      const nd = U.swap(el, 'desk', seal(nextG, nextS, null));\n      U.swap(el, 'chain', chain(Q));\n      const got = U.swap(el, 'got', gotHtml(nextG));\n      if (got) got.style.setProperty('--i', '0');\n      U.swap(el, 'map', map(nextG, nextS));\n      U.swap(el, 'ledger', U.ledger(nextG, (res.rewards || []).length));\n      U.roll(el.querySelector('[data-k=\"streak\"]'), Q.Chuỗi_điểm_danh, kit, 500);\n      U.roll(el.querySelector('[data-k=\"total\"]'), Q.Tích_luỹ, kit, 500);\n      if (nd && !still) {\n        nd.classList.add('hit');\n        const p = nd.querySelector('.sign-paper').getBoundingClientRect();\n        const h = el.getBoundingClientRect();\n        U.burst(el, p.left - h.left + p.width / 2, p.top - h.top + p.height * 0.45, ['#F6D877', '#FFF0C2', '#E6B562'], kit, 24, 105);\n        el.classList.add('sign-thud');\n        setTimeout(() => el.classList.remove('sign-thud'), 480);\n        const links = el.querySelectorAll('.sign-links i.on');\n        links.forEach((l, i) => l.style.setProperty('--lt', `${0.2 + i * 0.08}s`));\n        const ch = el.querySelector('.sign-chain');\n        if (ch) ch.classList.add('ignite');\n      }\n      const msg = res.first && res.spot\n        ? `Lần đầu điểm danh「${res.spot}」! Đại lễ độc quyền đã đưa vào chờ nhập`\n        : res.Bế_quan\n          ? `Xuất quan nối tiếp điểm danh thành công (chuỗi điểm danh ${res.Chuỗi_điểm_danh} Ngày), phần thưởng tổng kết bế quan đã vào chờ nhập`\n          : res.Cột_mốc\n            ? `连签 ${res.Chuỗi_điểm_danh} Ngày đạt cột mốc! Phần thưởng đã vào chờ nhập`\n            : 'Điểm danh thành công, phần thưởng đã đưa vào chờ nhập';\n      U.toast(el, msg);\n      U.typeIn(el.querySelector('.jp-say'), res.Cột_mốc ? `连签 ${res.Chuỗi_điểm_danh} Ngày! Đại lễ cột mốc đã chuẩn bị sẵn.` : 'Đóng dấu hoàn tất, phần thưởng đã đưa vào chờ nhập rồi.', kit);\n      setTimeout(() => U.syncBar(), still ? 0 : 750);\n    } finally {\n      busy = false;\n    }\n  }\n\n  function dock(S, kit) {\n    const G = S && S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Điểm Danh Ký Tên' || !G.Điểm_danh) return null;\n    const Q = G.Điểm_danh, done = Q.Hôm_nay === 'đã điểm danh';\n    return U.dockMark('sign', iconPath, done ? `${Q.Chuỗi_điểm_danh}<small>Chuỗi</small>` : 'chưa điểm danh', done ? 'dim' : 'hot',\n      `Điểm Danh Ký Tên · Hôm nay${Q.Hôm_nay} · Chuỗi điểm danh ${Q.Chuỗi_điểm_danh} ngày`, kit, INFO.Tab);\n  }\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"sign\"]{background:radial-gradient(70% 50% at 50% 0%,rgba(230,181,98,.12),transparent 65%),linear-gradient(180deg,#1a1006,#0d0703)}\n#dl-root .sign-bg{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.5;background:radial-gradient(circle at 0 0,transparent 9px,rgba(230,181,98,.06) 10px,transparent 11px) 0 0/22px 22px,radial-gradient(circle at 11px 11px,transparent 9px,rgba(230,181,98,.05) 10px,transparent 11px) 0 0/22px 22px}\n#dl-root .jp[data-sys=\"sign\"] .jp-hd{border-bottom-color:rgba(230,181,98,.25)}\n#dl-root .jp[data-sys=\"sign\"] .jp-nm b{color:#FFF0C2;text-shadow:0 0 14px rgba(230,181,98,.5)}\n#dl-root .jp[data-sys=\"sign\"] .jp-st{color:#F4D28E}\n#dl-root .sign-top{display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center}\n#dl-root .sign-desk{position:relative;display:grid;justify-items:center;padding-top:16px}\n#dl-root .sign-paper{position:relative;width:200px;height:132px;background:radial-gradient(120% 90% at 30% 20%,#f6e7c4,#e1c58e 70%,#c9a462);box-shadow:inset 0 0 0 1px rgba(120,80,30,.4),inset 0 0 30px rgba(120,80,30,.35),0 10px 24px rgba(0,0,0,.5);clip-path:polygon(0 3%,4% 0,96% 2%,100% 0,99% 96%,95% 100%,3% 98%,0 100%)}\n#dl-root .sign-paper::before{content:\"\";position:absolute;inset:0;background:radial-gradient(1px 1px at 20% 30%,rgba(255,215,120,.9),transparent),radial-gradient(1px 1px at 70% 60%,rgba(255,215,120,.8),transparent),radial-gradient(1.4px 1.4px at 40% 80%,rgba(255,215,120,.9),transparent),radial-gradient(1px 1px at 85% 25%,rgba(255,215,120,.8),transparent);background-size:60px 50px;mix-blend-mode:multiply;opacity:.6}\n#dl-root .sign-loc{position:absolute;left:12px;right:12px;bottom:8px;display:flex;flex-direction:column;font:600 10px/1.3 var(--mono);color:#7a5624;letter-spacing:.14em;margin:0}\n#dl-root .sign-loc b{font:900 13px/1.3 var(--serif);color:#4a2e0c;letter-spacing:.02em}\n#dl-root .sign-imp{position:absolute;right:18px;top:16px;display:grid;place-items:center;width:74px;height:74px;border:3px solid #B9852F;color:#B9852F;transform:rotate(-8deg);opacity:0;mix-blend-mode:multiply;font-style:normal;box-shadow:inset 0 0 0 3px transparent,inset 0 0 0 5px rgba(185,133,47,.55)}\n#dl-root .sign-imp b{font:900 36px/1 var(--serif);text-shadow:0 0 1px #8a5a12}\n#dl-root .sign-imp span{position:absolute;bottom:4px;font:700 9px var(--mono);letter-spacing:.08em}\n#dl-root .sign-desk[data-done=\"1\"] .sign-imp{opacity:.92}\n#dl-root .sign-desk.hit .sign-imp{animation:signImp .5s cubic-bezier(.2,.7,.2,1)}\n@keyframes signImp{0%{opacity:0;transform:rotate(-8deg) scale(1.4)}100%{opacity:.92;transform:rotate(-8deg) scale(1)}}\n#dl-root .sign-seal{position:absolute;right:calc(50% - 100px + 12px);top:-6px;width:68px;height:92px;background:none;border:0;padding:0;cursor:pointer;transition:transform .45s cubic-bezier(.2,.7,.2,1),opacity .35s;animation:signHover 3s ease-in-out infinite}\n#dl-root .sign-seal .knob{position:absolute;left:50%;top:0;width:32px;height:38px;margin-left:-16px;background:linear-gradient(90deg,#5a3a12,#c79a48 45%,#f4d28e 55%,#8a5e22);clip-path:polygon(30% 0,70% 0,82% 30%,100% 100%,0 100%,18% 30%);box-shadow:0 0 10px rgba(230,181,98,.4)}\n#dl-root .sign-seal .body{position:absolute;left:0;right:0;bottom:0;height:54px;display:grid;place-items:center;background:linear-gradient(90deg,#4a2e0c,#b9852f 30%,#f4d28e 50%,#b9852f 70%,#4a2e0c);box-shadow:inset 0 -6px 0 #2a1808,0 10px 18px rgba(0,0,0,.55),0 0 22px rgba(246,216,119,.35)}\n#dl-root .sign-seal .body b{font:900 26px/1 var(--serif);color:#2a1808;text-shadow:0 1px 0 rgba(255,240,194,.5)}\n#dl-root .sign-seal:hover:not([disabled]){filter:brightness(1.15)}\n#dl-root .sign-seal[disabled]{opacity:.35;transform:translate(34px,-4px) rotate(14deg);animation:none;cursor:default}\n@keyframes signHover{50%{transform:translateY(-5px)}}\n#dl-root .sign-desk.drop .sign-seal{animation:signDrop .38s cubic-bezier(.7,0,.9,.4) forwards}\n@keyframes signDrop{0%{transform:translateY(-6px)}100%{transform:translate(-48px,54px) scale(.94)}}\n#dl-root .sign-tip{margin:10px 0 0;font:600 12px/1.3 var(--serif);letter-spacing:.14em;color:#C9A86A;text-align:center}\n#dl-root .jp.sign-thud{animation:signThud .45s cubic-bezier(.3,0,.3,1)}\n@keyframes signThud{0%{transform:none}20%{transform:translateY(3px)}45%{transform:translateY(-1px)}100%{transform:none}}\n#dl-root .sign-links{display:flex;gap:0;align-items:center;padding:8px 4px}\n#dl-root .sign-links i{position:relative;display:grid;place-items:center;width:36px;height:36px;margin-right:-4px;font-style:normal;border:2px solid #4a3418;transform:rotate(45deg);background:#140c04}\n#dl-root .sign-links i b{transform:rotate(-45deg);font:800 12px/1 var(--mono);color:#6a5030}\n#dl-root .sign-links i.on{border-color:#F6D877;background:radial-gradient(circle at 50% 70%,#FFB341,#C9561C 60%,#3a1406);box-shadow:0 0 14px rgba(255,140,40,.6),inset 0 0 8px rgba(255,240,194,.6);animation:signFire 1.2s ease-in-out infinite alternate;animation-delay:calc(var(--i) * -.17s)}\n#dl-root .sign-links i.on b{color:#FFF0C2;text-shadow:0 0 6px #FFB341}\n#dl-root .sign-links i.tip::after{content:\"\";position:absolute;inset:-7px;border:1px solid rgba(255,179,65,.6);animation:signRing 1.6s ease-out infinite}\n@keyframes signFire{0%{filter:brightness(1)}100%{filter:brightness(1.3) saturate(1.18)}}\n@keyframes signRing{0%{transform:scale(.8);opacity:1}100%{transform:scale(1.4);opacity:0}}\n#dl-root .sign-chain.ignite .sign-links i.on{animation:signLight .6s var(--lt,0s) cubic-bezier(.2,.7,.2,1) both,signFire 1.2s calc(var(--lt,0s) + .6s) ease-in-out infinite alternate}\n@keyframes signLight{0%{background:#140c04;border-color:#4a3418;box-shadow:none}60%{filter:brightness(2.2)}100%{}}\n#dl-root .sign-ms{margin-top:16px}\n#dl-root .sign-ms .bar{height:4px;background:#2a1a0a}\n#dl-root .sign-ms .bar i{display:block;width:var(--p);height:100%;background:linear-gradient(90deg,#B9852F,#F6D877);box-shadow:0 0 8px #F6D877}\n#dl-root .sign-ms ol{display:flex;justify-content:space-between;margin:6px 0 0;padding:0;list-style:none}\n#dl-root .sign-ms li{display:flex;flex-direction:column;align-items:center;font:600 10px/1.4 var(--mono);color:#6a5030}\n#dl-root .sign-ms li b{font-size:13px}\n#dl-root .sign-ms li.ok{color:#F6D877}#dl-root .sign-ms li.next{color:#FFF0C2}#dl-root .sign-ms li.next b{text-shadow:0 0 8px #F6D877}\n#dl-root .sign-ms p{margin:8px 0 0;font-size:12px;color:rgba(244,239,230,.72)}#dl-root .sign-ms p b{color:#F6D877;font-family:var(--mono)}\n#dl-root .sign-map svg{display:block;width:100%;height:auto;background:radial-gradient(80% 80% at 50% 40%,#22160a,#0f0904);border:1px solid rgba(230,181,98,.25);border-radius:3px}\n#dl-root .sign-map .land{fill:rgba(230,181,98,.07);stroke:rgba(230,181,98,.45);stroke-width:.35;stroke-dasharray:1.2 .6}\n#dl-root .sign-map .river{fill:none;stroke:rgba(124,200,255,.22);stroke-width:.3}\n#dl-root .sign-pt .dot{fill:var(--tc);filter:drop-shadow(0 0 1.2px var(--tc));animation:signTw 2.4s ease-in-out infinite}\n#dl-root .sign-pt[data-tier=\"Thải\"] .dot{animation:signRb 3s linear infinite}\n@keyframes signTw{50%{opacity:.5}}\n@keyframes signRb{0%{fill:#FF5A5F}25%{fill:#FFE45C}50%{fill:#3FC1F0}75%{fill:#D96BFF}100%{fill:#FF5A5F}}\n#dl-root .sign-pt text{font:700 2px var(--serif);fill:#F4D28E;text-anchor:middle;letter-spacing:.04em}\n#dl-root .sign-pt.first .dot{fill:#140c04;stroke:var(--tc);stroke-width:.35;animation:none}\n#dl-root .sign-pt.first .ck{fill:none;stroke:var(--tc);stroke-width:.35}\n#dl-root .sign-pt .you{fill:none;stroke:#FFF0C2;stroke-width:.3;animation:signYou 2s ease-out infinite;transform-box:fill-box;transform-origin:center}\n#dl-root .sign-pt .you.d2{animation-delay:1s}\n@keyframes signYou{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.4);opacity:0}}\n#dl-root .sign-pt.me text{fill:#fff}\n#dl-root .sign-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n#dl-root .sign-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 7px;border:1px solid rgba(230,181,98,.2);border-radius:3px;background:rgba(20,12,4,.55);font-size:11px;color:rgba(244,239,230,.8)}\n#dl-root .sign-chip i{width:6px;height:6px;border-radius:50%;background:var(--tc);flex:none}\n#dl-root .sign-chip b{font-weight:600}\n#dl-root .sign-chip em{font-style:normal;font-size:10px;color:rgba(244,239,230,.5)}\n#dl-root .sign-chip.first{border-color:rgba(246,216,119,.45);color:#FFF0C2}\n#dl-root .sign-chip.first em{color:#F6D877}\n#dl-root .sign-chip.me{border-color:#FFF0C2;background:rgba(230,181,98,.18)}\n@container jp (max-width:560px){\n#dl-root .sign-top{grid-template-columns:1fr;gap:16px}\n#dl-root .sign-links i{width:30px;height:30px}\n#dl-root .sign-pt text{font-size:2.6px}\n}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-seal,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-pt .dot,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-links i.on,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-links i.tip::after,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-pt .you{animation:none!important}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { Hệ_thống: U.systemBlock },\n    bar: { tab: INFO.Tab, iconPath, when: U.mine, page, dock },\n  };\n}\n\nreturn DLGF_PAGE_签到打卡(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
/* 斗罗金手指·<类型>（酒馆助手脚本，模块方式加载）
 * build.py 在本段之前注入：
 *   import registerMvuSchema、GF（本金手指类型名）、共用/规则.js、共用/气运.js（+按需 气运词条库.js）、
 *   共用/金手指.js、共用/金手指数据/口吻预设.js（+按需奖池/名单等）、
 *   金手指/结构.js、金手指/通用.js、金手指/类型/<类型>.js（GF_DEF）、GF_PAGE（主页面代码，字符串）。
 * 六个金手指脚本一直开着，但只有“自己的”聊天才有动作（设计决定 §24、ADR 0008）：
 *   变量：结构一直登记着，只认 金手指.类型 等于本类型的数据，所以开局落笔写进去的那一刻就能接住；
 *         每轮更新结束再把关一次（类型不能改走或删掉，通用任务/待入账/入账记录校验，再交给 GF_DEF.onUpdated）。
 *   写入：前端面板的互动操作统一走本脚本的 act()，直接写最新 AI 楼层的 stat_data.金手指（D4）。
 *         查看历史快照、AI 生成中、已结局时一律拒绝写入。
 *   显示：当前聊天的金手指是本类型时，把块标签和状态栏页签登记到主页面，否则撤掉。
 *   世界书：金手指条目的开关由斗罗剧情窗口与开局统一写，这里不碰世界书。
 */
const NAME = `Bàn Tay Vàng Đấu La ·${GF}`;
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
const D = W.document;
const GLOBAL = '__DL_GF_' + GF + '__';
const EVENTS = {
  CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted',
  GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
};
const OPENING_KEY = 'Mở đầu Đấu La';

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try {
    const r = eventOn(name, fn);
    stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
  } catch (e) { console.warn(`[${NAME}] Lắng nghe ${name} thất bại`, e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

// ───────── 变量结构 ─────────
const gfSchema = GF_DEF.schema(z, gfKit(z), typeof GF_TONES !== 'undefined' ? GF_TONES : null);
let liveVars = null;
const rootSchema = gfRootSchema(z, GF, gfSchema, () => (liveVars && liveVars.stat_data) || null);
function registerSchema() {
  try { window.registerVariableSchema = undefined; } catch (_) { /* 只影响变量管理器显示 */ }
  listen('mag_variable_initialized', (vars) => { liveVars = vars; });
  listen('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  listen('mag_variable_initialized', () => { liveVars = null; });
  listen('mag_command_parsed_for_zod', () => { liveVars = null; });
}

function guard(vars, before) {
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const beforeStat = before && before.stat_data;
  const r = guardGf(GF, gfSchema, after, beforeStat);
  if (r) {
    after.Bàn_Tay_Vàng = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  if (after.Bàn_Tay_Vàng && after.Bàn_Tay_Vàng.Loại === GF) {
    const keep = JSON.parse(JSON.stringify(after.Bàn_Tay_Vàng));
    try {
      gfOnUpdatedCommon(GF, after, beforeStat);
      if (typeof GF_DEF.onUpdated === 'function') GF_DEF.onUpdated(after, beforeStat);
      const r2 = gfSchema.safeParse(after.Bàn_Tay_Vàng);
      after.Bàn_Tay_Vàng = r2.success ? r2.data : keep;
    } catch (e) {
      after.Bàn_Tay_Vàng = keep;
      console.error(`[${NAME}] Xử lý cập nhật Bàn Tay Vàng bị lỗi, biến giữ nguyên như cũ`, e);
    }
  }
}

// ───────── 读/写最新 AI 楼层变量（D4） ─────────
const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
const mvu = () => window.Mvu || W.Mvu || null;
function openingRecord() {
  try { const v = getVariables({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
}
function latestAiFloor() {
  const c = ctx(), list = c && Array.isArray(c.chat) ? c.chat : [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    try {
      const M = mvu();
      const v = M && typeof M.getMvuData === 'function'
        ? M.getMvuData({ type: 'message', message_id: i })
        : getVariables({ type: 'message', message_id: i });
      if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) {
        return { floor: i, data: v, stat: v.stat_data };
      }
    } catch (_) { /* 这一层没有变量 */ }
  }
  return null;
}
function latestStat() {
  const hit = latestAiFloor();
  return hit ? hit.stat : null;
}
const active = () => chatGf(openingRecord(), latestStat()) === GF;

function disabledReason(kit) {
  if (kit && kit.floor != null) return 'Đang xem ảnh chụp lịch sử, hãy chuyển về tầng mới nhất rồi mới thao tác';
  try {
    if (W.DLStatusBar && W.DLStatusBar.state && W.DLStatusBar.state.floor != null) return 'Đang xem ảnh chụp lịch sử, hãy chuyển về tầng mới nhất rồi mới thao tác';
  } catch (_) { /* 无状态栏 */ }
  if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') return 'AI đang tạo, chờ viết xong lượt này rồi mới thao tác';
  if (D && D.documentElement && D.documentElement.hasAttribute('data-dlc-ended')) return 'Ván này đã kết thúc, không thao tác nữa';
  return '';
}

async function writeFloor(floor, data) {
  const M = mvu();
  if (M && typeof M.replaceMvuData === 'function') {
    await M.replaceMvuData(data, { type: 'message', message_id: floor });
    return;
  }
  if (typeof replaceVariables === 'function') {
    await replaceVariables(data, { type: 'message', message_id: floor });
    return;
  }
  throw new Error('Không tìm thấy Mvu.replaceMvuData hoặc replaceVariables');
}

function syncBar() {
  try { if (W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0); } catch (_) { /* 状态栏未挂载 */ }
}

/** 后台生成桥（D5）：优先借用斗罗小手机的接口配置，未启用小手机时退回酒馆主模型 generateRaw */
async function backgroundGenerate(messages, opts = {}) {
  try {
    const ph = W.__DL_PHONE__;
    if (ph && typeof ph.generate === 'function') {
      return await ph.generate(messages, opts);
    }
  } catch (e) {
    if (e && e.fromPhoneApi) throw e;
  }
  if (typeof generateRaw === 'function') {
    const out = await generateRaw({
      ordered_prompts: messages,
      should_stream: false,
      ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}),
    });
    return { text: String(out || ''), via: 'tavern' };
  }
  throw new Error('Môi trường hiện tại không có giao diện tạo hậu đài khả dụng (vừa chưa bật điện thoại Đấu La, vừa không tìm thấy generateRaw)');
}

let writing = false;
async function act(action, payload, opts = {}) {
  if (destroyed) return { ok: false, why: 'Script Bàn Tay Vàng đã gỡ cài đặt' };
  if (!active()) return { ok: false, why: 'Phiên hiện tại chưa bật Bàn Tay Vàng này' };
  const why = disabledReason();
  if (why) return { ok: false, why };
  if (writing) return { ok: false, why: 'Thao tác lần trước vẫn đang ghi, chờ một chút' };
  const hit = latestAiFloor();
  if (!hit || !hit.stat || !hit.stat.Bàn_Tay_Vàng || hit.stat.Bàn_Tay_Vàng.Loại !== GF) {
    return { ok: false, why: 'Trong tầng AI mới nhất không tìm thấy biến Bàn Tay Vàng hiện tại' };
  }
  writing = true;
  try {
    const next = JSON.parse(JSON.stringify(hit.data));
    const stat = next.stat_data;
    let res;
    if (action === 'Đổi khẩu khí') {
      res = gfApplyTone(stat.Bàn_Tay_Vàng, GF, payload);
    } else if (typeof GF_DEF.act === 'function') {
      res = await GF_DEF.act(action, payload || {}, stat, {
        generate: backgroundGenerate,
        chat: () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; },
        record: openingRecord,
        W, D,
      });
    } else {
      res = { ok: false, why: `Thao tác không được hỗ trợ:${action}` };
    }
    if (!res || !res.ok) return res || { ok: false, why: 'Thao tác chưa có hiệu lực' };
    const parsed = gfSchema.safeParse(stat.Bàn_Tay_Vàng);
    if (!parsed.success) return { ok: false, why: 'Kết quả ghi chưa qua kiểm tra cấu trúc' };
    stat.Bàn_Tay_Vàng = parsed.data;
    await writeFloor(hit.floor, next);
    if (typeof GF_DEF.afterAct === 'function') {
      try { GF_DEF.afterAct(action, res, stat, { W, D, floor: hit.floor }); } catch (e) { console.warn(`[${NAME}] Lỗi đồng bộ sau khi ghi`, e); }
    }
    if (!opts.deferRefresh) syncBar();
    return { ...res, ok: true, stat, floor: hit.floor };
  } catch (e) {
    console.error(`[${NAME}] Thao tác ${action} thất bại`, e);
    return { ok: false, why: `Thao tác thất bại:${(e && e.message) || e}` };
  } finally {
    writing = false;
  }
}

// ───────── 主页面：块标签、状态栏页签 ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) { /* 主页面已关 */ } };

function makeBridge() {
  return {
    act,
    syncBar,
    disabled: disabledReason,
    tones: typeof GF_TONES !== 'undefined' ? GF_TONES : null,
    data: typeof GF_DEF.pageData === 'function' ? GF_DEF.pageData() : null,
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
    openPhone(app, opts) {
      try {
        if (W.__DL_PHONE__ && typeof W.__DL_PHONE__.openApp === 'function') { W.__DL_PHONE__.openApp(app, opts); return true; }
        if (W.DLPhone && typeof W.DLPhone.open === 'function') { W.DLPhone.open(); return true; }
      } catch (e) { console.warn(`[${NAME}] Mở điện thoại thất bại`, e); }
      return false;
    },
    hasPhoneApi() { return !!(W.__DL_PHONE__ && typeof W.__DL_PHONE__.generate === 'function'); },
  };
}

function mount() {
  const spec = new W.Function('GF', 'INFO', 'BRIDGE', GF_PAGE)(GF, GF_INFO[GF], makeBridge()) || {};
  const style = D.createElement('style');
  style.id = 'dl-gf-style-' + GF;
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__'), bar = registry('__DL_BAR_EXT__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  if (spec.bar) bar.set('gf:' + GF, spec.bar);
  mounted = { spec, tags, style };
  changed();
}

function apply(stat, spec) {
  const sp = spec || (mounted && mounted.spec);
  if (sp && typeof sp.apply === 'function') {
    try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] Trạng thái trang chưa được cập nhật`, e); }
  }
  if (typeof GF_DEF.onSync === 'function') {
    try { GF_DEF.onSync(stat, { mounted: !!mounted, W, D }); } catch (e) { console.warn(`[${NAME}] Lỗi hook đồng bộ`, e); }
  }
}

function unmount() {
  if (!mounted) return;
  const { spec, tags, style } = mounted;
  mounted = null;
  apply(null, spec);
  try {
    const blocks = W.__DL_PROSE_BLOCKS__, bar = W.__DL_BAR_EXT__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    if (bar && bar.get('gf:' + GF) === spec.bar) bar.delete('gf:' + GF);
    style.remove();
  } catch (_) { /* 主页面已关 */ }
  changed();
}

let timer = 0;
function refresh() {
  W.clearTimeout(timer);
  timer = W.setTimeout(() => {
    if (destroyed) return;
    const want = active();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
    const stat = mounted ? latestStat() : null;
    apply(stat);
  }, 120);
}

// ───────── 启动与收尾 ─────────
let destroyed = false;
function destroy() {
  if (destroyed) return;
  destroyed = true;
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
  if (typeof GF_DEF.onDestroy === 'function') {
    try { GF_DEF.onDestroy({ W, D }); } catch (_) { /* 已清理 */ }
  }
  unmount();
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
  W[GLOBAL] = {
    destroy, refresh, act,
    status: () => ({ Bàn_Tay_Vàng: GF, Phiên_hiện_tại: chatGf(openingRecord(), latestStat()), Đang_hiển_thị: !!mounted }),
  };
  registerSchema();
  for (const k of Object.keys(EVENTS)) on(k, () => {
    refresh();
    if ((k === 'GENERATION_STARTED' || k === 'GENERATION_STOPPED') && mounted) {
      W.setTimeout(() => {
        try {
          const sb = W.DLStatusBar;
          if (sb && sb.state && sb.state.open && sb.state.page === (GF_INFO[GF] && GF_INFO[GF].Tab)) sb.render();
        } catch (_) { /* 无状态栏 */ }
      }, 60);
    }
  });
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(); });
  }, () => {});
  const onGfChatEvt = () => {
    if (destroyed || !mounted) return;
    const stat = latestStat();
    apply(stat);
    syncBar();
  };
  if (GF === 'Nhóm Chat Xuyên Thời Đại') {
    try { W.addEventListener('dl-gfchat-changed', onGfChatEvt); stops.push(() => W.removeEventListener('dl-gfchat-changed', onGfChatEvt)); } catch (_) { /* ignore */ }
  }
  refresh();
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
});
// 斗罗远程正文结束
