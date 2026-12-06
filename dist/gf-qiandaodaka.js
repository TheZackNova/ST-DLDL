// 斗罗远程正文 gf-qiandaodaka.js 2.1.5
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

/* 气运词条库：由 源码/build.py 从 气运金手指/gemini交付/气运/词条库.json 与 扩充数据/气运扩充.json 合并生成，勿手改。
 * 改扩充词条去改 扩充数据/气运扩充.json，再跑一次 build.py。 */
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
  },
  {
   "Tên": "Tiên Thiên Đạo Thai",
   "Phẩm_giai": "Thải",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Trăm mạch tự thông khế hợp chí lý trời đất, vạn pháp chạm vào là dung hội",
   "Hiệu_quả": "Kinh mạch tự nhiên cộng hưởng với pháp tắc thiên địa, hiệu suất minh tưởng thổ nạp cùng lĩnh ngộ chiến kỹ tự sáng tạo tăng gấp bội; hấp thu hồn hoàn, luyện hoá tiên thảo hoặc tham ngộ công pháp dị giới đều không chút trở ngại, pháp tắc áp chế cùng đại cảnh giới giảm bảy phần đối với bản thân.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Phễu rò hồn lực",
    "Kinh mạch ứ tắc"
   ],
   "Phong_vị": "Chưa vào đạo môn thân đã hợp, một hơi hít thở thảy thiên âm."
  },
  {
   "Tên": "Tử Khí Đông Lai",
   "Phẩm_giai": "Thải",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Hồng mông tử khí vấn vương mệnh cung, gặp dữ hoá lành lại được đại thế quy tâm",
   "Hiệu_quả": "Mỗi khi bị cuốn vào biến cục cấp đại lục hoặc phong ba vượt giới, tất có nhân vật mấu chốt hoặc bí tân thuận thế phá cục chủ động giao hội; lúc cầu sinh nơi tuyệt cảnh thi thoảng thiên tượng địa lợi nghiêng về phe mình, tham ngộ truyền thừa cao giai cùng đề thi thần khảo bỗng chốc thông suốt.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Tai ương theo chân",
    "Thiên cơ bị che khuất"
   ],
   "Phong_vị": "Tử khí mênh mang ba vạn dặm, phong vân thảy làm đá lót chân."
  },
  {
   "Tên": "Thái Sơ Long Tuỷ",
   "Phẩm_giai": "Thải",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Trong tuỷ xương ẩn giấu một luồng thần vận Thái Cổ Tổ Long, khí huyết trấn áp vạn linh",
   "Hiệu_quả": "Long uy mênh mông thuần khiết, đối mặt mọi kẻ địch thuộc họ rồng, á long cùng các loài thú đều có uy áp huyết mạch áp đảo, khiến chiến lực đối phương giảm trên hai phần; khả năng hồi phục nhục thân cùng chống chịu đòn đánh đứng đầu cùng giai, độ thân hoà các nguyên tố thuỷ, hoả, phong, lôi đều xuất sắc.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Xương tàn gầy guộc",
    "Huyết mạch khô kiệt"
   ],
   "Phong_vị": "Một giọt tổ tuỷ kinh vạn cổ, bầy rồng cúi đầu chẳng dám kêu."
  },
  {
   "Tên": "Vạn Cổ Thú Tổ",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Gánh vác khí số phục hưng của hồn thú nhất tộc, vạn thú cùng phụng thờ như thần minh",
   "Hiệu_quả": "Đi đến bất kỳ tinh vực hay rừng rậm nào có hồn thú tụ cư đều nhận được lễ ngộ cao nhất, hung thú cũng nguyện dốc lòng hộ đạo; sức cảm triệu cực mạnh khi thống lĩnh thú triều hoặc kết minh ước bình đẳng với cường giả nhân loại, khi vượt đại kiếp mười vạn năm được sinh cơ vị diện che chở.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn",
    "Thiên kiếp tăng gấp bội",
    "Thú hạch tự huỷ"
   ],
   "Phong_vị": "Sơn hải vạn linh còn một mối, thảy gửi thân chàng giữa ngón tay."
  },
  {
   "Tên": "Sáng Thế Dư Trạch",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần hồn vương vấn ánh sáng le lói của sáng thế bản nguyên, thần lực sinh sôi không dứt",
   "Hiệu_quả": "Nơi sâu thẳm thần hạch chảy xuôi ánh tà dương ôn nhuận của sáng thế, tốc độ tự phục hồi thần lực sau hao tổn kịch chiến tăng gấp bội, dù ở nơi loạn lưu thời không hay tuyệt vực hố đen cũng có thể giữ vững bản nguyên không tan; điều hoà xung đột thần lực dị chủng cùng chữa trị thần khí bị tổn hại dễ như trở bàn tay.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt",
    "Thần vị nứt vỡ",
    "Thần cách tàn lụi"
   ],
   "Phong_vị": "Hỗn Độn sơ khai lưu một sợi, vạn giới sụp đổ riêng ta tồn."
  },
  {
   "Tên": "Chư Giới Đạo Tiêu",
   "Phẩm_giai": "Thải",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần thức soi tỏ toạ độ tinh hải, du hành liên vị diện mọi việc hanh thông",
   "Hiệu_quả": "Trời sinh cảm ứng vết nứt vị diện chư thiên cùng các tiết điểm không gian, hao tổn khi hình chiếu vượt giới, khai mở thông đạo không gian cùng xuyên qua loạn lưu giảm một nửa và tuyệt đối không lạc lối; cực kỳ dễ dàng tìm được thần tinh vô chủ cùng di trạch cổ thần trong tinh vực tàn phá hoặc di tích dị giới.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Lạc lối thời không",
    "Thần thức phủ bụi"
   ],
   "Phong_vị": "Ức vạn ngân hà đều có lối, một niệm đặt xuống ấy đường về."
  },
  {
   "Tên": "Nhất Kiếm Phá Vạn Pháp",
   "Phẩm_giai": "Thải",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Mũi nhọn thuần khiết vô song, dùng nhuệ khí tuyệt đối chém vỡ quy tắc phức tạp",
   "Hiệu_quả": "Tâm ý công phạt cô đọng tột cùng, đối mặt hồn kỹ hộ thể, màn chắn phòng ngự liên động, huyễn trận cùng lĩnh vực phong toả cùng đại cảnh giới, chiêu thức tự mang khả năng xuyên thấu phá phòng ngự hung hãn; trong quyết đấu sinh tử chiêu thức càng tinh giản, sát thương bộc phát càng kinh thế hãi tục.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn",
    "Đạo tâm tì vết"
   ],
   "Phong_vị": "Mặc ngươi ngàn nỗi thần thông diệu, ta tự vung gươm một kiếm phân."
  },
  {
   "Tên": "Luân Hồi Túc Tuệ",
   "Phẩm_giai": "Thải",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Linh hồn ẩn chứa nội hàm rèn giũa qua trăm kiếp, ngộ đạo phá cục siêu phàm nhập thánh",
   "Hiệu_quả": "Thuở sớm đã có tâm cảnh già dặn thông suốt, nghiền ngẫm công pháp huyền ảo, trận văn, y độc cùng chiến kỹ như thể ôn lại chuyện xưa; đối mặt đoạt xá, tẩy não cùng năm tháng xói mòn vững như bàn thạch, mỗi khi gặp bình cảnh đại cảnh giới cực kỳ dễ dàng suy một ra ba một hơi nhìn thấu.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tà niệm đoạt xá",
    "Tâm ma phệ hồn",
    "Thần thức phủ bụi"
   ],
   "Phong_vị": "Đạp biến ngàn non không vướng bụi, mở mắt nhìn lại ngắm hôm nay."
  },
  {
   "Tên": "Nhân Quả Bất Nhiễm",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mệnh số siêu thoát ngoài cõi hồng trần, suy diễn nguyền rủa hay tru liên thảy đều hoá không",
   "Hiệu_quả": "Các thuật nhòm ngó vận mệnh, nguyền rủa huyết mạch, ấn ký truy tung linh hồn cùng gieo rắc vận rủi cùng đại cảnh giới rơi xuống thân đều bị trượt đi sạch sẽ; sau khi ngầm ra tay đoạt bảo hoặc trảm địch cực khó bị bói toán truy nguyên lai lịch, không gánh nồi oan chết thay vô cớ.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Túc địch đòi mạng",
    "Nợ máu khó đền",
    "Chúng nộ công địch",
    "Nhân quả quấn thân"
   ],
   "Phong_vị": "Hồng trần vạn trượng muôn tơ lưới, lá chẳng dính thân vượt bến hàn."
  },
  {
   "Tên": "Hỗn Độn Thần Ma Khu",
   "Phẩm_giai": "Thải",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú",
    "Thần_linh"
   ],
   "简介": "Nhục thân dung nạp năng lượng dị chủng cuồng bạo, hô hấp trăm khí đều hoá thành của mình",
   "Hiệu_quả": "Thể phách sâu thẳm như vực, có thể an toàn hấp nạp băng hoả cực cảnh, dư uy lôi kiếp cho đến năng lượng dị chủng sau khi tinh lọc để tôi thể mà không tổn hại bản nguyên; cận chiến giáp lá cà khí huyết như biển, cường công cùng đại cảnh giới khó lòng phá vỡ phòng ngự nhục thân dù chỉ nửa phần.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu",
    "Thân thể hoàn phệ"
   ],
   "Phong_vị": "Thôn thổ âm dương nung trăm khí, nhục thân thành thánh trấn bát hoang."
  },
  {
   "Tên": "Sinh Sinh Tạo Hoá Thể",
   "Phẩm_giai": "Thải",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trong cơ thể ngầm dâng trào suối nguồn sinh mệnh vô tận, gãy xương trọng thương trong nháy mắt hồi xuân",
   "Hiệu_quả": "Độ thân hoà sinh mệnh đạt tới hoá cảnh, chỉ cần tâm mạch và thức hải chưa hoàn toàn tiêu biến, trọng thương cụt chi cũng có thể mượn sinh cơ trời đất chậm rãi nối liền phục hồi; thọ nguyên dồi dào lâu dài, lúc truyền khí cứu chữa đồng bạn hấp hối hiệu quả sánh ngang thần dược tuyệt thế.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân tàn chết yểu",
    "Xương tàn gầy guộc",
    "Ngũ suy giáng thân"
   ],
   "Phong_vị": "Cây khô gặp người sinh lá biếc, chín phen chết vẫn giữ tấc xuân."
  },
  {
   "Tên": "Âm Dương Tạo Hoá Mạch",
   "Phẩm_giai": "Thải",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch tự thành vòng tuần hoàn âm dương nhị khí, cực hàn rực lửa cùng nâng đỡ nhau hoàn hảo",
   "Hiệu_quả": "Xung đột thuộc tính đối lập gay gắt trong cơ thể hoá bài xích thành tương sinh, thi triển đòn tấn công thuộc tính phức hợp uy năng tăng gấp bội; bước vào bảo địa cực cảnh như Băng Hoả Lưỡng Nghi Nhãn, triều tịch song tinh tựa về bụng mẹ, ngưng luyện song hồn hạch âm dương tương bổ nước chảy thành sông.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Ẩn hoạ tẩu hoả"
   ],
   "Phong_vị": "Tay trái huyền băng tay phải hoả, hai khí lượn vòng hoá thái cực."
  },
  {
   "Tên": "Thần Đình Chấp Luật",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Lời nói ra ngầm hợp thiên hiến uy nghiêm, tài quyết tà tuý cùng phản nghịch thế như chẻ tre",
   "Hiệu_quả": "Khi đối mặt tà thần đoạ lạc, ma vật vực sâu Thâm Hồng hoặc kẻ địch bội ước, sát thương thần lực cùng trấn áp trật tự tăng mạnh; uy vọng vang dội khi chủ trì Thần giới nghị sự hoặc hiệu lệnh tuần liệp chư thần, phong cấm pháp tắc bố trí vững như bàn thạch.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt",
    "Phản phệ nguyên tội"
   ],
   "Phong_vị": "Tay nắm thiên hiến tuần tinh hải, vạn tà nghe tiếng thảy đền tội."
  },
  {
   "Tên": "Chư Thiên Kỳ Duyên Khách",
   "Phẩm_giai": "Thải",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mệnh cách ngẫu nhiên thông với khí số ngoại vực, dễ đạt kỳ trân xuyên giới cùng dị pháp chỉ điểm",
   "Hiệu_quả": "Khi du ngoạn di tích thượng cổ, khe nứt không gian hoặc hội đấu giá lớn, cực kỳ dễ gặp được dị vực kỳ vật, tàn thiên bí thuật hoặc ảnh lưu niệm tiên hiền lưu lạc đến giới này; luyện hoá kỳ trân vượt giới hoàn toàn không bị trở ngại dị ứng vị diện, nội tình vượt xa cùng trang lứa.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Hàng rào một cõi khôn cầm giữ, tự có ngọc tiên núi khác về."
  },
  {
   "Tên": "Vô Cấu Lưu Ly Tâm",
   "Phẩm_giai": "Thải",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Đạo tâm sáng tỏ không vướng bụi trần, muôn vàn tâm ma tà tuý chạm vào tự thiêu rụi",
   "Hiệu_quả": "Miễn dịch toàn bộ tâm ma quấy nhiễu, oán linh phản phệ, ma khí vực sâu xâm nhiễm cùng hình phạt khảo vấn ái tình cùng đại cảnh giới; tinh thần lực thuần tuý ôn nhuận, chẳng những phá cảnh không lo tẩu hoả nhập ma, lại càng có thể dùng thần niệm tinh khiết cảm hoá sinh linh cuồng bạo.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn",
    "Tà niệm đoạt xá",
    "Cuồng thú mất trí"
   ],
   "Phong_vị": "Thân như bồ đề tâm tựa gương, mặc cho mưa ma rụng thềm không."
  },
  {
   "Tên": "Đế Hoàng Tường Vân",
   "Phẩm_giai": "Thải",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Khí huyết đan xen tường vân vận mệnh, hướng cát tránh hung đồng thời huyết mạch phản tổ không ngừng",
   "Hiệu_quả": "Mỗi khi vượt qua một ngưỡng cửa vạn năm hoặc mười vạn năm, huyết mạch tất sẽ nghênh đón một lần phản tổ thuần hoá tầng sâu và thức tỉnh bí kỹ thiên phú; có thể cảm nhận mơ hồ tấm lưới săn giết đe doạ tính mạng để kịp thời cao chạy xa bay, linh khí cùng sự sinh trưởng của linh thực nơi sơn hải mình cư trú tăng gấp bội.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn",
    "Vận rủi quấn thân",
    "Thạch hoá huyết mạch"
   ],
   "Phong_vị": "Mây lành che đỉnh đi non nước, vạn thuở ngút ngàn hoá thánh thai."
  },
  {
   "Tên": "Tinh Hải Bá Chủ Mệnh",
   "Phẩm_giai": "Thải",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Khí phách nuốt trọn tinh hà vạn dặm, thống lĩnh chiến hạm chinh phạt cùng mở rộng cương thổ mọi việc hanh thông",
   "Hiệu_quả": "Khi nắm giữ quân đoàn khổng lồ, hạm đội không gian hoặc liên minh liên đại lục, khả năng diễn toán đại cục cùng quyết đoán lâm trận như có thần trợ; tăng cường khí thế cho toàn quân trong các chiến cuộc hoành tráng như chiến trường liên hành tinh, quyết chiến vị diện, cực kỳ dễ lập nên chiến công bất thế.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Thiên Sát Cô Tinh"
   ],
   "Phong_vị": "Cờ dong ngọn chỉ tinh thần rụng, vạn dặm ngân hà nhập bản đồ."
  },
  {
   "Tên": "Thái Hư Cổ Thần Thể",
   "Phẩm_giai": "Thải",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Thần_linh",
    "hồn thú"
   ],
   "简介": "Thể phách khế hợp bản nguyên hư không vũ trụ, vượt qua tuyệt vực nhục thân bất hủ",
   "Hiệu_quả": "Không sợ trọng lực bội số cao, chân không cực hàn cùng không gian xé rách, cường độ nhục thân sánh ngang thần trang phẩm chất cao cùng giai; hiệu suất thôn thổ lực lượng tinh thần cùng thiên địa nguyên lực cực cao, tỷ lệ sống sót tăng vọt khi chịu dư chấn của siêu thần khí hoặc trận oanh kích của hợp kích chiến trận.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Hố đen nuốt thần"
   ],
   "Phong_vị": "Đạp nát hư không ngàn vạn dặm, sống lưng sắt của cổ thần tự hiên ngang."
  },
  {
   "Tên": "Kiếm Tâm Thông Minh",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Tâm ý trong trẻo như thanh phong trăm lần tôi luyện, cảm ngộ binh đao công phạt tiến triển nghìn dặm",
   "Hiệu_quả": "Phàm là sử dụng võ hồn hoặc thần binh sắc bén như đao, kiếm, thương, kích, cảnh giới nhân khí hợp nhất tự nhiên mà thành, tốc độ ra chiêu cùng việc bắt thấu sơ hở tăng ba phần; cực kỳ dễ lĩnh ngộ hình thức ban đầu của kiếm ý trong quyết đấu sinh tử, đánh tan mị hoặc tinh thần cùng giai.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào lưỡi đao kiếm trên tay trực diện đánh vỡ lĩnh vực hộ thân của một cao giai Phong Hào hoặc thần quan",
    "Tên_sau_tấn_giai": "Vô thượng kiếm ý",
    "Hiệu_quả_sau_tấn_giai": "Vạn vật vào tay đều có thể làm kiếm, đòn công chưa tới kiếm áp buốt giá đã rạch rách khí cơ đối thủ trước, uy năng chiến kỹ kiếm đạo tự sáng tạo sánh ngang hồn kỹ mười vạn năm."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Đạo tâm tì vết",
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Ba thước thanh phong ôm giấu kín, một mai rời vỏ lạnh cửu châu."
  },
  {
   "Tên": "Cửu Chuyển Huyền Công Thể",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Mỗi một lần phá cảnh tựa như đúc lại gân cốt, thể phách khí huyết bùng nổ từng tầng",
   "Hiệu_quả": "Mỗi khi đột phá ải mười cấp hồn hoàn hoặc ngưỡng cửa tu vi vạn năm, khí huyết nhục thân cùng độ dẻo dai của kinh mạch liền lột xác thêm một lần; sức mạnh cận chiến cùng khả năng chống chấn thương áp đảo cùng giai, chịu đựng xung kích từ hồn hoàn số năm cao dư dả dễ dàng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhục thân trực diện ngạnh kháng một đòn của cường công cấp Phong Hào hoặc hung thú mười vạn năm mà không lùi",
    "Tên_sau_tấn_giai": "Bát cửu huyền khu",
    "Hiệu_quả_sau_tấn_giai": "Gân cốt như đúc bằng thần kim, lưỡi dao tầm thường cùng pháo đạn hồn đạo định trang dưới cấp 5 khó lòng đả thương nửa phần, khí huyết vận chuyển trăm khớp thương tích ngầm tự lành."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Một chuyển một tầng trời đất rộng, chín chuyển công thành nhục thân tôn."
  },
  {
   "Tên": "Đan Đạo Tông Sư",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Thấu hiểu huyền cơ dược lý hoả hầu, luyện đan chế dược phẩm chất đứng đầu đương thời",
   "Hiệu_quả": "Khi điều chế đan dược, dược dục bí truyền hoặc tinh lọc tinh hoa tiên thảo tuyệt đối không hỏng nguyên liệu, dược hiệu đan thành tăng năm phần lại sạch bóng đan độc; cực kỳ dễ nhờ vào tuyệt kỹ đan dược cứu mạng thần hồ kỳ kỹ mà kết giao thâm sâu cùng các cường giả Phong Hào và đại tông môn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tự tay luyện thành một lò bảo đan tuyệt phẩm đủ để nghịch chuyển sinh tử hoặc tẩy tuỷ dịch cân",
    "Tên_sau_tấn_giai": "Tạo hoá đan thánh",
    "Hiệu_quả_sau_tấn_giai": "Linh thảo trăm năm bình thường vào lò cũng có thể hoá mục nát thành thần kỳ, bảo đan luyện ra có thể vững chắc hồn hạch, làm chậm thọ nguyên cạn kiệt, khiến cường giả thiên hạ tranh nhau cầu thuốc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Trong lửa văn võ hoà nhật nguyệt, một viên kim đan chữa bệnh trầm."
  },
  {
   "Tên": "Trận Toả Càn Khôn",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Ngực chứa cơ mưu kỳ môn trận đạo, phá cấm nhốt địch đều trong lúc cười nói",
   "Hiệu_quả": "Diễn toán hộ sơn đại trận, phòng tuyến hồn đạo liên động hoặc cấm chế di tích viễn cổ thần tốc vô ngần, luôn có thể liếc mắt nhận ra trận nhãn sinh môn; mượn địa mạch cùng khí vật đơn giản bày trận trước, có thể lấy yếu vây mạnh cầm chân kình địch cao hơn một tiểu giai.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chủ trì hoặc một mình phá vỡ một toà đại trận cấp Chuẩn Thần và xoay chuyển càn khôn đại chiến",
    "Tên_sau_tấn_giai": "Trận đạo thiên sư",
    "Hiệu_quả_sau_tấn_giai": "Phất tay khắc hoa văn là có thể mượn đại thế thiên địa thành trận, thủ trận vững như thành đồng, sát trận ngầm giấu sấm sét, ngay cả cấm chế loại phong toả không gian cũng có thể tháo giải ra vào."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khắc tinh mù đường"
   ],
   "Phong_vị": "Vài hòn đá tảng bày tinh đẩu, trăm vạn hùng binh khốn đáy hang."
  },
  {
   "Tên": "Cổ Thú Phản Tổ",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thân thể ẩn giấu di mạch thần thú viễn cổ mỏng manh, tu vi càng sâu chân huyết thức tỉnh càng nhiều",
   "Hiệu_quả": "Cùng với số năm tu vi tăng trưởng sẽ từng bước thức tỉnh chiến kỹ cùng dị tướng vảy lông của tổ tiên viễn cổ, vượt cấp chém giết hồn thú vạn năm tầm thường như thò tay vào túi lấy đồ; khi tiếp xúc những nơi di trạch cổ như Long Cốc, Sinh Mệnh Chi Hồ, tốc độ thuần hoá huyết mạch tăng vọt gấp bội.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thức tỉnh hoàn toàn bản mệnh chân huyết của tổ tiên trong di tích cổ thần thú hoặc độ kiếp sinh tử",
    "Tên_sau_tấn_giai": "Hoang cổ thánh thú",
    "Hiệu_quả_sau_tấn_giai": "Tầng thứ huyết mạch nhảy vọt vào hàng ngũ hung thú đỉnh cấp, uy áp hơi thở tự mang hình thái ban đầu của pháp tắc, khả năng kháng thiên kiếp cùng nội tình tiên thiên sau khi hoá hình đều tăng vọt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Huyết mạch khô kiệt"
   ],
   "Phong_vị": "Đừng khinh ấu thú lân giáp mỏng, máu thức mới hay thái cổ tôn."
  },
  {
   "Tên": "Sơn Hải Cộng Chủ",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Hội tụ khí độ bá chủ núi rừng cùng biển cả, trăm tộc thuỷ lục đều nguyện quy tâm",
   "Hiệu_quả": "Dù ẩn thân trong rừng rậm đại lục hay biển sâu đại dương đều không có cảm giác khó chịu với môi trường, thu phục thuộc hạ hồn thú dị tộc cùng quy nhất lãnh địa thuỷ lục làm ít công to; các tộc đàn dưới trướng sinh sôi nảy nở nhanh hơn, gặp loài người đại cử vây quét thì bầy thú bốn phương hưởng ứng nhanh chóng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Quy nhất ít nhất hai tộc đàn hồn thú lập nên lãnh địa tự trị vững chắc",
    "Tên_sau_tấn_giai": "Vạn Trạch Thú Tôn",
    "Hiệu_quả_sau_tấn_giai": "Hiệu lệnh vang tới đâu núi rừng biển sâu cộng hưởng tới đó, tác chiến trong lãnh địa toàn thể phe ta hồi phục khí huyết và hồn lực tăng vọt, kẻ địch tự tiện xâm nhập nơi nơi đều bị địa mạch thiên tượng cản trở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Thú huyết dụ săn"
   ],
   "Phong_vị": "Vượt núi băng biển đều là đất ta, trăm tộc đàn ca phụng một tôn."
  },
  {
   "Tên": "Bản Sinh Linh Bảo",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "hồn thú",
    "Thần_linh"
   ],
   "简介": "Khi sinh ra hoặc đắc đạo có phôi thai kỳ vật bẩm sinh đi kèm, cùng chủ đồng tu cùng trưởng thành",
   "Hiệu_quả": "Tính mệnh cùng tu luyện một kiện bạn sinh kỳ trân hoặc phôi thai thần binh vốn trời sinh phù hợp với bản nguyên, lấy khí huyết và thần thức ngày đêm ôn dưỡng tuyệt đối không bài xích; khi lâm địch thúc giục như cánh tay sai bảo ngón tay, vừa có thể tăng phúc tuyệt kỹ bản mệnh, lúc nguy cấp cũng có thể bảo hộ tâm mạch và thức hải.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thu thập thần tài hiếm thấy cùng thiên kiếp tẩy lễ giúp bạn sinh linh bảo hoàn thành thuế biến chung cực",
    "Tên_sau_tấn_giai": "Tiên Thiên Chí Bảo Chủ",
    "Hiệu_quả_sau_tấn_giai": "Linh tính của bảo vật bạn sinh đại thành, có thể tự chủ hộ chủ đỡ đòn đánh lén và nâng cao giới hạn công phạt lên rất nhiều, giao dung hoàn mỹ với lĩnh vực của bản thân không tỳ vết."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Trong thai mang sẵn ngọc tiên thiên, cùng ta bay bổng tận chín tầng mây."
  },
  {
   "Tên": "Thần Hoả Đúc Hồn",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần hồn trải qua thần hoả thuần khiết nghìn lần tôi luyện, ngưng luyện kiên cường vượt xa cùng giai",
   "Hiệu_quả": "Thần thức và thần hồn có mật độ cực cao, khi gánh chịu phản phệ xuyên giới, nguyên tội ăn mòn hoặc lực hút hố đen vẫn vững vàng không lay động; thúc giục thần kỹ hệ linh hồn uy năng càng mạnh mẽ, dù cho phân ra một luồng thần niệm xuống hạ giới lưu lại hình ảnh cũng có thể trải qua vạn năm bất diệt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Bảo hộ thần hồn không chút tổn hại trước áp lực cấp Thần Vương hoặc sự cọ rửa của tuyệt cảnh vũ trụ",
    "Tên_sau_tấn_giai": "Bất Diệt Thần Hồn",
    "Hiệu_quả_sau_tấn_giai": "Thần hồn kiên cố như kim cương vĩnh hằng, miễn nhiễm mọi tà thuật huỷ diệt thần thức cùng cấp thần, khi trọng thương lâm nguy chỉ cần một điểm chân linh là có thể niết bàn tụ lại thần khu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần thức phủ bụi",
    "Tà niệm đoạt xá"
   ],
   "Phong_vị": "Thần hoả thiêu đốt ngàn vạn lần, giữ được vàng thật chiếu sáng đại thiên."
  },
  {
   "Tên": "Thần Giới Tinh Xu",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Mệnh số ngầm hô ứng với Thần giới trung khu, giỏi nhất bao quát đại cục điều phối nguyên lực",
   "Hiệu_quả": "Khi ở Thần giới hoặc dựa vào thần trận tác chiến, hiệu suất hấp thu nguyên lực đất trời và điều động cột niệm lực tăng ba phần; khi chủ trì chiến trận chư thần hợp kích hoặc củng cố thông đạo vị diện thì hao tổn giảm mạnh, rất dễ giành được sự tín nhiệm của chư thần trong uỷ ban.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Xoay chuyển càn khôn vững vàng giữ chắc phòng tuyến trung khu trong cơn nguy khốn tồn vong của Thần giới",
    "Tên_sau_tấn_giai": "Chưởng Xu Tinh Tôn",
    "Hiệu_quả_sau_tấn_giai": "Cộng hưởng sâu sắc với trung khu Thần giới, có thể mượn dư lực đại trận che chở đồng liêu tránh bị trọng thương, khi điều hoà tần số bản nguyên của các Thần giới khác nhau thì như cá gặp nước."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Tay vỗ trăm cột ngân hà vững, một niệm sóng yên định thần châu."
  },
  {
   "Tên": "Xuyên Giới Thần Du",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Giỏi mượn khe hở hư không phóng xuất thần niệm, thấu suốt vạn giới biến ảo khôn lường",
   "Hiệu_quả": "Thần thức có thể nương theo sợi dây tín ngưỡng yếu ớt hoặc gợn sóng không gian để trông xa về hạ giới và tinh vực lân cận, phát hiện sớm sự thẩm thấu của vực sâu, Thâm Hồng hoặc mầm mống truyền thừa; khi cách không ban phát tín vật chỉ dẫn không dễ vi phạm thiết luật Thần giới dẫn tới sự tài quyết.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Cách giới bố cục hoá giải thành công một trận hạo kiếp diệt thế ở hạ giới hoặc bồi dưỡng ra thần mới",
    "Tên_sau_tấn_giai": "Vạn Giới Thuỳ Điếu Khách",
    "Hiệu_quả_sau_tấn_giai": "Thần niệm xuyên hành chư thiên như xem đường chỉ tay, cách giới hạ cờ chuẩn xác không dấu vết, đạo thống hạ giới khí vận hưng thịnh phản dưỡng lượng lớn niệm lực thuần khiết cho bản thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hạ giới phản phệ",
    "Lạc lối thời không"
   ],
   "Phong_vị": "Thân ngồi trên gác cao trong mây, thần du ức vạn dặm non sông."
  },
  {
   "Tên": "Lôi Hoả Kim Thân",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Gân cốt thân hoà với lôi hoả cuồng bạo, oanh kích càng tàn khốc càng có thể tôi luyện chân thân",
   "Hiệu_quả": "Kháng tính đối với sấm sét, Liệt Diễm và xung kích phát nổ cực cao, khi thi triển hồn kỹ hệ cương mãnh bộc liệt uy lực tăng hai phần; khi gặp phải lôi kiếp Thiên Đúc, nguyên tố chi kiếp hoặc lôi hoả vây công, có thể mượn ngoại lực tôi luyện thể phách phản dưỡng hồn lực bản thân.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tắm mình trong nguyên tố đại kiếp hoặc tuyệt sát lôi hoả cấp Phong Hào mà mảy may không tổn hại",
    "Tên_sau_tấn_giai": "Lôi Hoả Thánh Khu",
    "Hiệu_quả_sau_tấn_giai": "Bề mặt cơ thể thường uẩn chứa bất diệt lôi hoả cương khí, kẻ địch áp sát xâm phạm tất chịu tê liệt, thiêu đốt và phản chấn, công thế bùng nổ có cả cực tốc của sấm lẫn cuồng bạo của lửa."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Cuồng lôi làm trống lửa làm áo, bước khỏi tro tàn khí thế càng hùng."
  },
  {
   "Tên": "Thiên Cơ Nhất Tuyến",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giữa màn sương nguy cục luôn loé lên linh quang, chỉ thẳng sinh lộ phá cục duy nhất",
   "Hiệu_quả": "Khi rơi vào sát cục liên hoàn, nút thắt chính trị hay đường cùng bí cảnh tưởng như không thể hoá giải, trực giác luôn có thể bắt trọn một sơ hở mỏng manh dễ bị bỏ qua nhất; chọn đường, đặt cược vào đại thế hoặc rút lui sớm khỏi hiểm địa thường vừa vặn thuận theo thiên thời.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ trực giác đi trước một bước ba lần dẫn dắt đồng bạn tránh khỏi tai hoạ ngập đầu và trở tay lật ngược tình thế",
    "Tên_sau_tấn_giai": "Đỗng Tất Thiên Cơ",
    "Hiệu_quả_sau_tấn_giai": "Đại kiếp chưa phát mà tơ hào chẳng giấu, đối với âm mưu hợp vây nhằm vào bản thân có điềm báo trước vài ngày, luôn có thể cướp trước lúc thu lưới nhảy ra khỏi bàn cờ phản chế người đánh cờ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Thiên cơ bị che khuất"
   ],
   "Phong_vị": "Đại đạo năm mươi trốn mất một, lại khiến kẻ tinh mắt nhặt được chân cơ."
  },
  {
   "Tên": "Đấu Khải Thiên Thành",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khí cơ huyết mạch hoà quyện tự nhiên với hợp kim có linh, ôn dưỡng đấu khải thần tốc",
   "Hiệu_quả": "Khi dung hợp đấu khải từ một đến bốn chữ cho tới giai vị cao hơn, độ phù hợp giữa ấn ký khí huyết bản thân và linh tính kim loại trời sinh viên mãn, uy năng tăng phúc vượt mức cùng giai hai phần; khi xung kích dung hợp bộ kiện Hồn Đúc, Thiên Đúc rất hiếm khi chịu phản phệ nguyên tố.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tập hợp đủ toàn bộ đấu khải bốn chữ giai vị cao và ôn dưỡng ra cộng hưởng khí linh hoàn chỉnh",
    "Tên_sau_tấn_giai": "Thần Khải Hợp Nhất",
    "Hiệu_quả_sau_tấn_giai": "Đấu khải trong chớp mắt phụ thể không tiêu hao hồn lực dư thừa, dưới trạng thái người và giáp hợp nhất thì lĩnh vực cùng phòng ngự tăng gấp bội, càng có thể thuận lợi tiến hoá thuế biến sang thần cấp song giáp lưu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương",
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Thần thiết có linh chọn minh chủ, khoác hoàng kim giáp chiến chín tầng trời."
  },
  {
   "Tên": "Hồn Linh Cộng Chủ",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thức hải ôn hậu tràn đầy sức cảm hoá, hồn thú cao giai cam tâm hoá linh sinh tử đi theo",
   "Hiệu_quả": "Khi ký kết khế ước hồn linh hao tổn tinh thần bản nguyên giảm mạnh, có thể gánh vác thêm một tôn hồn linh có độ phù hợp cao mà không bị chật chội; khi rèn luyện ở Thăng Linh Đài, Vạn Thú Đài hoặc Tinh cầu Tinh Linh, rất dễ giành được sự ưu ái nhận chủ của di mạch hung thú và hồn thú có linh trí.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Sở hữu ít nhất hai tôn hồn linh cấp bậc mười vạn năm và đạt tới tâm ý hoàn toàn tương thông",
    "Tên_sau_tấn_giai": "Vạn Linh Quy Khế",
    "Hiệu_quả_sau_tấn_giai": "Các hồn linh dưới trướng có thể hiệp đồng xuất chiến tạo thành chiến trận hợp kích, hồn linh theo chủ nhân đột phá đồng bộ phản tổ tiến hoá, thực chiến tương đương có thêm vài trợ thủ cùng giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân thể hoàn phệ",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Một tờ sinh tử khế đồng tâm, trăm thú reo mừng vào thức hải."
  },
  {
   "Tên": "Thôn Thiên Phệ Nguyên",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch ngầm ẩn tính chất cá voi nuốt trọn của quy khư, có thể chuyển hoá năng lượng tán dật của địch bổ sung cho mình",
   "Hiệu_quả": "Khi đỡ đòn hoặc đánh tan công thế nguyên tố không chí mạng trong kịch chiến, có thể thuận thế thôn phệ hấp thu một hai phần năng lượng tan tác trong đó để hồi phục hồn lực và khí huyết bản thân; khi thanh trừ năng lượng vực sâu hoặc luyện hoá tinh hạch tỷ lệ hấp thu chuyển hoá cao đến kinh người.",
   "Cái_giá": "Nếu tham công cưỡng ép nuốt tà năng ô uế vượt xa đại cảnh giới bản thân, dễ dẫn tới kinh mạch căng trướng đau nhức cần tĩnh tu vài ngày để bài trừ cặn bã.",
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào năng lực thôn phệ hấp thu lấy chiến dưỡng chiến đánh bại quần địch trong một trận vây công kéo dài",
    "Tên_sau_tấn_giai": "Quy Khư Kình Thôn",
    "Hiệu_quả_sau_tấn_giai": "Quanh thân có thể mở ra vòng xoáy thôn phệ cỡ nhỏ, làm suy yếu uy năng làn đạn năng lượng tầm xa của địch và liên tục không ngừng phản dưỡng bản thân, khả năng duy trì trong hỗn chiến gần như vô giải."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Phễu rò hồn lực",
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Trăm sông chảy ngược vào Quy Khư, mũi nhọn quân thù thành lương thực trong túi."
  },
  {
   "Tên": "Hạo Nhiên Chính Khí",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Lòng nuôi dưỡng chí cương hạo nhiên chi khí của trời đất, xua đuổi tà ma vạn quỷ không thể xâm phạm",
   "Hiệu_quả": "Khi đối mặt với Tà Hồn Sư, oán linh, nguyền rủa tử khí và hủ hoá vực sâu, đòn tấn công tự mang gia số khắc chế đường hoàng, bản thân chịu âm độc ăn mòn giảm mạnh; khi trượng nghĩa lên tiếng và bảo hộ thương sinh đạo tâm càng thêm viên mãn, phá cảnh thuận buồm xuôi gió.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trực diện càn quét sạch một sào huyệt Tà Hồn Sư cỡ lớn hoặc chém giết ma đầu cấp Chuẩn Thần",
    "Tên_sau_tấn_giai": "Chính Khí Trường Tồn",
    "Hiệu_quả_sau_tấn_giai": "Nhất ngôn nhất hành tự sinh kim quang hạo nhiên, oán linh giai thấp chạm vào liền tan rã, tà tu cùng giai trước mặt người này mười phần tà công khó thi triển được bảy phần."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Tà niệm đoạt xá",
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Một chút hạo nhiên lưu cõi lòng, nhân gian đâu sợ khí yêu tà."
  },
  {
   "Tên": "Thái Âm Băng Phách",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Huyết mạch chảy xuôi bản nguyên thanh lãnh của Thái Âm, khả năng khống chế băng hàn chạm ngưỡng cực hạn",
   "Hiệu_quả": "Độ thân hoà thuộc tính băng tuyết và thái âm cực cao, trong tuyệt cảnh cực hàn chiến lực và hồi khí tăng gấp bội; hàn khí phát ra có thể làm chậm sự vận chuyển kinh mạch hồn lực của đối thủ cùng giai, đêm trăng tròn thổ nạp tu luyện càng có điều kỳ diệu làm ít công to.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Luyện hoá Vạn Tải Huyền Băng Tuỷ hoặc kỳ trân bản nguyên Cực Bắc đẩy hàn ý lên tới cực hạn",
    "Tên_sau_tấn_giai": "Quảng Hàn Thánh Mạch",
    "Hiệu_quả_sau_tấn_giai": "Hàn ý thấu thẳng thần hồn, ngọn lửa tầm thường và hồn lực hộ thể khó chống cự giá lạnh, khi triển khai băng phong khống chế toàn sân trong vòng trăm trượng vạn vật đều ngưng trệ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Đại Nhật Kim Ô Mạch"
   ],
   "Phong_vị": "Trăng sáng rơi vào lòng ngưng đọng thành tuyết, một hơi thở thổi đông cứng muôn trùng núi."
  },
  {
   "Tên": "Đại Nhật Kim Ô Mạch",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trong cơ thể cuộn trào chân hoả Đại Nhật rực rỡ, thiêu tà phá chướng bá liệt vô song",
   "Hiệu_quả": "Uy năng thuộc tính quang minh và liệt hoả cực thịnh, dưới bầu trời trong ban ngày khả năng hồi phục hồn lực và lực bộc phát nâng cao rõ rệt; chí dương chân hoả trời sinh khắc chế mọi chướng khí kịch độc, ảo sương vong linh cùng khống chế âm hàn, công thế rực lửa khó cản.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Triệt để thuần hoá dương hoả trong cơ thể ở tuyệt địa nóng bỏng hoặc trong trận chiến dưới vầng thái dương",
    "Tên_sau_tấn_giai": "Phần Thiên Thánh Mạch",
    "Hiệu_quả_sau_tấn_giai": "Cử thủ đầu túc như vầng thái dương vắt ngang trời, nhiệt độ cực hạn có thể nung chảy giáp kim loại tầm thường và cấm chế băng phong cùng giai, tà tuý sương độc chạm lửa liền cháy tiêu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thái Âm Băng Phách",
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Trong lồng ngực treo một vầng thái dương, thiêu sạch mây lạnh vạn dặm u ám."
  },
  {
   "Tên": "Quốc Sĩ Vô Song",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tài lược khí độ khuất phục triều đường, rất dễ nhận được sự dốc lực nâng đỡ của một quốc gia hoặc liên bang",
   "Hiệu_quả": "Khi dấn thân vào triều đường đế quốc, quân chính liên bang hoặc học phủ siêu cấp, sách lược cùng chiến tích dâng lên rất dễ được người chấp chính tối cao trọng dụng, tước vị quân hàm và phân bổ tài nguyên chiến lược đều thuận buồm xuôi gió; khi thống ngự quân đoàn chính quy thì quân tâm vững như bàn thạch.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chủ trì một trận quyết chiến chiến lược định đoạt vận nước hoặc cục diện liên hành tinh",
    "Tên_sau_tấn_giai": "Kình Thiên Bạch Ngọc Trụ",
    "Hiệu_quả_sau_tấn_giai": "Thân gánh trọng vọng quân chính của một nước một giới, có thể hợp pháp điều động bảo tàng quốc khố đỉnh tiêm cùng phụng sự hộ quốc hiệp chiến, thanh uy lan tới kẻ địch chính trị chẳng dám manh động."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng nộ công địch",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Cả sảnh áo tía đều ngoái lại, an nguy thiên hạ buộc nơi thân."
  },
  {
   "Tên": "Hư Không Hành Giả",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thể phách thân hoà với gợn sóng không gian, né tránh dịch chuyển tức thời và phá không tiềm hành bẩm sinh",
   "Hiệu_quả": "Cảm tri cực kỳ tỉ mỉ về dao động không gian, điểm rơi thuấn di và quỹ đạo không gian thiết cát của địch ánh lên trong tâm trí từ sớm; bản thân thi triển thân pháp hoặc chiến kỹ hệ không gian hao tổn giảm mạnh, cực khó bị kết giới hoặc trọng lực trường khoá chết đường lui hoàn toàn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Xé toạc khe nứt rút lui an toàn trong tuyệt trận phong toả không gian",
    "Tên_sau_tấn_giai": "Đạp Không Thần Hành",
    "Hiệu_quả_sau_tấn_giai": "Một bước sải ra như hoà vào hư không nhảy vọt, mẫn công cùng giai chẳng thể với tới, càng có thể mượn độ lệch không gian cự ly siêu nhỏ hoá giải oanh kích khoá chết chí mạng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Lạc lối thời không",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Gang tấc biển trời xoay theo bước, chỉ để bóng tàn cười kẻ đuổi."
  },
  {
   "Tên": "Huyết Hải Bất Khô",
   "Phẩm_giai": "Kim",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Tạng phủ tạo máu sinh cơ dồi dào như biển, huyết chiến trường kỳ càng đánh càng hăng",
   "Hiệu_quả": "Tổng lượng khí huyết cao gấp nhiều lần cùng giai, sau khi trọng thương mất máu có thể nhanh chóng tái sinh bù đắp, thời gian suy yếu sau khi thi triển kỹ năng bộc phát khí huyết hoặc kỹ năng dung hợp huyết hồn rút ngắn hơn phân nửa; có kháng tính cường hoành đối với tà kỹ hệ hút máu và tê cóng cực hàn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên tiếp đánh bại từ năm kình địch cùng giai trở lên trong trận huyết chiến luân xa mà vẫn sừng sững không ngã",
    "Tên_sau_tấn_giai": "Bất Hạc Huyết Uyên",
    "Hiệu_quả_sau_tấn_giai": "Khí huyết cuồn cuộn tiếng vang như sấm rền, chỉ cần còn lưu một hơi chân khí là có thể tiếp tục cận chiến cường độ cao, máu tươi bắn tung toé cũng có thể hoá thành sóng khí nóng rực ép lui địch áp sát."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thân tàn chết yểu",
    "Huyết mạch khô kiệt"
   ],
   "Phong_vị": "Ngàn vết trăm lỗ chẳng hề sợ, trong lồng ngực tự có vạn khoảnh triều."
  },
  {
   "Tên": "Tinh Hạm Thống Soái",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Bộ não chiến tranh vũ trụ lập thể bẩm sinh, điều khiển chiến hạm chỉ huy quần thể nhìn thấu góc chết toàn cục",
   "Hiệu_quả": "Khi điều khiển chiến cơ, chiến hạm sinh thái hoặc chỉ huy hạm đội hồn đạo cỡ lớn, năng lực tính toán đa tuyến cùng dự đoán đường đạn đứng đầu cùng thế hệ; có thể chuẩn xác nắm bắt khoảng trống nạp năng lượng hộ tráo của mẫu hạm địch để tổ chức đợt bắn đồng loạt chí mạng, tăng phúc hiệp đồng đoàn chiến rõ rệt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chỉ huy hạm đội hoặc chiến đoàn ở thế yếu lấy ít thắng nhiều trong hội chiến quy mô lớn",
    "Tên_sau_tấn_giai": "Tinh Hà Đốc Quân",
    "Hiệu_quả_sau_tấn_giai": "Một lòng trăm dụng chưởng khống toàn bộ chiến trường lập thể, hạm đội và biên đội cơ giáp dưới trướng né tránh tập hoả như một thể, khiến phòng tuyến của cường địch lo trước mất sau."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đầu ngón khẽ điểm tinh đồ chuyển, vạn pháo tề minh nát địch doanh."
  },
  {
   "Tên": "Âm luật nhập thánh",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Cầm tiêu ca vịnh đều chở thần vận, vừa có thể xoa dịu đạo tâm vừa có thể làm loạn thần hồn quân địch",
   "Hiệu_quả": "Đem tiếng nhạc hoặc tiếng hát hoà vào hồn lực thần thức, đối với quân ta có thể thanh lọc trạng thái tiêu cực trên diện rộng, nâng cao ý chí chiến đấu và hồi khí, đối với quân địch thì luồn lách quấy nhiễu nhịp độ hồn kỹ của chúng; Cực kỳ dễ dàng nhờ phong thái thiên lại thu hoạch vạn người kính ngưỡng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào một khúc thần âm hoá giải công thế của cường địch hoặc cứu chữa toàn quân trước trận thiên quân vạn mã",
    "Tên_sau_tấn_giai": "Thiên Lại Thần Âm",
    "Hiệu_quả_sau_tấn_giai": "Thất tình lục dục phó hết vào huyền ca, một khúc tấu lên liền hoá thành âm ba lĩnh vực bao trùm toàn trường, phớt lờ khiên giáp vật lý thông thường, trực tiếp rung chuyển lõi tinh thần của đối thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Mười ngón gảy đàn kinh phong vũ, một khúc thanh ca động cửu châu."
  },
  {
   "Tên": "Vạn pháp quy tông nhãn",
   "Phẩm_giai": "Kim",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Song đồng nhìn thẳng bản chất lưu chuyển năng lượng, phá giải chiêu thức nhanh hơn một bước",
   "Hiệu_quả": "Trong vòng ba chiêu giao thủ liền có thể nhìn thấu điểm phát lực và sơ hở hồi chiêu của hồn kỹ, ma pháp hoặc công pháp dị giới đối phương; Khi quan sát cao nhân diễn võ hoặc bia khắc di tích cực kỳ dễ dàng suy diễn ra biến chiêu tinh diệu thích hợp với bản thân.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Vạn pháp thế gian ngàn bộ mặt, vào trong mắt ta một đạo thông."
  },
  {
   "Tên": "Khí thôn vạn dặm",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Bá khí vương giả tự nhiên mà thành, đối quyết trực diện trước hết đoạt mất ba phần can đảm quân địch",
   "Hiệu_quả": "Khi bộc phát khí thế toàn lực tựa như núi cao đè xuống, đối thủ cùng giai tâm chí hơi yếu chưa đánh đã sợ, phát huy thất thường; Khi lôi đài tỷ võ, tông môn khiêu chiến hoặc đơn đả độc đấu trước trận hai quân, phong mang khí diễm càng thịnh thì uy năng chiêu thức càng mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Liên tiếp chiến thắng quần hùng đoạt giải quán quân trên đỉnh lôi đài vạn người chú mục",
    "Tên_sau_tấn_giai": "Bá Tuyệt Thiên Hạ",
    "Hiệu_quả_sau_tấn_giai": "Bá khí hoá thành uy áp thực chất quét ngang bát phương, có thể cưỡng ép làm gián đoạn hồn kỹ súc lực của đối thủ kém một bậc, khiến tướng sĩ toàn quân nhiệt huyết sôi trào tử chiến không lùi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Mặt mày hiền lành",
    "Thần uy liễm trần"
   ],
   "Phong_vị": "Ngửa mặt thét dài phong vân chuyển, trong triệu quân kia kẻ nào đương."
  },
  {
   "Tên": "Phúc địa động thiên chủ",
   "Phẩm_giai": "Kim",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mệnh số dễ nắm giữ một phương bảo địa bí cảnh, sở hữu tư lương tu hành cuồn cuộn không dứt",
   "Hiệu_quả": "Cực kỳ dễ dàng phát hiện và thuận lý thành chương tiếp quản quyền khống chế dược cốc ẩn mật, bán vị diện, tiểu thế giới hoặc mỏ khoáng vô chủ; Khi bế quan tu luyện, bồi dưỡng linh thực và dàn xếp thân hữu tại trú địa hoặc bí cảnh của bản thân thì tính an toàn và sản lượng tăng gấp bội.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Thế ngoại tự tàng càn khôn nhỏ, linh tuyền tiên thảo mặc quân trồng."
  },
  {
   "Tên": "Pháp ngôn thiên hiến",
   "Phẩm_giai": "Kim",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần niệm nhả chữ ngầm dẫn luật lệnh trời đất, một lời thốt ra quy tắc theo cùng",
   "Hiệu_quả": "Khi thúc giục quyền bính thần vị thi triển ngôn linh cấm cố, trục xuất hoặc thủ hộ, đối thủ dưới cùng giai cực khó giãy giụa thoát khỏi; Khi kết minh thệ ước với Thần Vương dị giới hoặc bá chủ hạ giới tự mang lực ước thúc quy tắc, kẻ vi thệ ắt gặp phản phệ thần hồn trầm trọng.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ"
   ],
   "Phong_vị": "Kim khẩu khẽ mở thành thiết luật, nhật nguyệt tinh thần chẳng dám cãi."
  },
  {
   "Tên": "Bất khuất chiến hồn",
   "Phẩm_giai": "Kim",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Vết thương càng nặng ý chí chiến đấu càng sục sôi, tuyệt không quỳ phục trước bất kỳ cường quyền uy áp nào",
   "Hiệu_quả": "Miễn nhiễm triệt để uy áp huyết mạch và tinh thần thuộc loại quỳ gối quy phục; Khi tính mạng hấp hối, hồn lực cạn đáy không những chiến lực không giảm, mà còn có thể ép ra ý chí chiến đấu tiềm ẩn tung ra đòn tuyệt địa phản kích vượt xa bình thường, liên tục tạo nên kỳ tích lội ngược dòng lật kèo.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tử chiến không lùi dưới tuyệt sát của cường địch vượt tiểu giai và cuối cùng sống sót giành chiến thắng",
    "Tên_sau_tấn_giai": "Chiến Thiên Đấu Địa",
    "Hiệu_quả_sau_tấn_giai": "Ở trạng thái tàn huyết, thống giác hoá trọn thành chiến lực bạo liệt, ý chí hộ thân có thể gượng chống thêm một lần trọng thương chí mạng không ngã, chấn nhiếp mật địch toàn trường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Đầu rơi có thể máu có chảy, gối này vạn cổ chẳng từng cong."
  },
  {
   "Tên": "Thiên đoán lôi cảm",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Hạ búa ăn khớp sâu sắc với mạch đập kim loại, câu thông quy tắc nguyên tố hiệu quả gấp đôi",
   "Hiệu_quả": "Khi từ Thiên Đoán Hữu Linh tiến tới Linh Đoán, Hồn Đoán thậm chí xung kích Thiên Đoán, cảm tri cực kỳ rõ ràng về vân thớ bên trong và tiếng vang sinh mệnh của kim loại hiếm; Khi dẫn lôi kiếp nguyên tố hạ xuống tôi kim thì tỷ lệ thành công tăng vọt, chế tạo phôi liệu đấu khải cao giai thuận buồm xuôi gió.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đích thân hoàn thành một lần Hồn Đoán cực phẩm hoặc lần đầu dẫn động kiếp nạn Thiên Đoán thất thải",
    "Tên_sau_tấn_giai": "Kim Hồn Cộng Minh",
    "Hiệu_quả_sau_tấn_giai": "Vạn vật kim hiếm vào tay liền như bạn cũ reo vang, dồn búa súc lực như mây trôi nước chảy, hợp kim hữu linh cao giai đúc ra tự mang một tia linh vận hộ chủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Một búa gõ tỉnh ngàn năm thiết, lôi cát thất thải giáng đài rèn."
  },
  {
   "Tên": "Thâm hải bá huyết",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Chảy xuôi huyết thống bá chủ đỉnh cấp của đại dương xa, hàn hải thâm uyên đều là sân nhà",
   "Hiệu_quả": "Khi ở trong môi trường biển cả, hồ nước hoặc mưa bão, toàn bộ thuộc tính và hồi phục hồn lực tăng 25%, phớt lờ áp lực vạn mét biển sâu; Có uy hiếp huyết mạch rõ rệt đối với hải hồn thú tầm thường và Hồn Sư thuộc tính thuỷ, xoay xở thuỷ chiến mau lẹ tuyệt luân.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chính diện đánh bại một đầu hải hồn thú mười vạn năm hoặc Phong Hào hải Hồn Sư nơi viễn dương biển sâu",
    "Tên_sau_tấn_giai": "Hãn Hải Hoàng Mạch",
    "Hiệu_quả_sau_tấn_giai": "Một tiếng thét có thể dẫn sóng giận trăm trượng trợ thế, uy năng công thủ hệ thuỷ tăng vọt, dù tác chiến trên lục địa cũng có thể ngưng tụ hơi nước hoá thành chiến vực biển sâu cỡ nhỏ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Biển giận sóng cuồng ngàn muôn trượng, trở mình liền hoá Định Hải Vương."
  },
  {
   "Tên": "Tịnh uyên thánh mang",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Khí huyết hồn lực tự mang ánh sáng thanh lọc uế tạp, chuyên khắc chế ma vật cắn nuốt dị giới",
   "Hiệu_quả": "Khi giao chiến với sinh vật thâm uyên, quyến thuộc thâm hồng hoặc tà tuý vong linh, chiêu thức có thể ngăn chặn một phần năng lượng chảy ngược của chúng và gây trọng thương bỏng rát; Bản thân cực khó bị phụ thể ma hoặc thâm hồng chi khí ký sinh đồng hoá, quân công tích luỹ cực nhanh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trảm sát cường địch cấp Đế Vương thâm uyên hoặc cấp Chân Thần thâm hồng lập nên chiến công hiển hách",
    "Tên_sau_tấn_giai": "Phá Ma Thần Huy",
    "Hiệu_quả_sau_tấn_giai": "Thánh mang tịnh uế ngưng tụ như thực chất, có thể tịnh hoá triệt để sương mù ma quái ăn mòn trong phạm vi nhỏ và cứu chữa đồng bạn bị ma khí xâm nhiễm, khiến ma vật dị giới trông thấy đã kinh sợ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Ký túc thâm uyên",
    "Đồng hoá thâm hồng"
   ],
   "Phong_vị": "Một tia trừng minh xé đêm tối, trảm tận tà ma chẳng lưu vết."
  },
  {
   "Tên": "Ngự kiếm thừa phong",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Nắm trọn sự kỳ diệu của ngự khí tu chân Thục Sơn, phi kiếm ngàn dặm lấy mạng kẻ địch",
   "Hiệu_quả": "Có thể dùng tinh thần lực dung hợp hồn lực để từ xa ngự khống khí võ hồn, phi đao hoặc phi kiếm hồn đạo, chuyển hướng linh hoạt truy kích đối thủ ngoài trăm trượng; Khi chưa đến bảy hoàn hoặc chưa mang hồn đạo khí phi hành, cũng có thể ngự khí lướt trên không trong thời gian ngắn để thoát hiểm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng phi kiếm hoặc thuật ngự khí vượt cấp chém rơi một kình địch thiện chiến trên không",
    "Tên_sau_tấn_giai": "Kiếm Độn Thiên Lý",
    "Hiệu_quả_sau_tấn_giai": "Ngự khí hoá cầu vồng trong chớp mắt trăm trượng, có thể phân thần điều khiển vài chuôi phi nhận kết thành kiếm trận xoắn giết cường địch, truy đuổi và kỳ tập trên không trung đứng đầu cùng giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Cưỡi gió đạp kiếm trên thanh vân, trăm bước sao bay nát giáp sắt."
  },
  {
   "Tên": "Song giáp kỳ tài",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tinh thông liên kết đấu khải và cơ giáp hạng nặng, điều khiển song giáp lưu xuất thần nhập hóa",
   "Hiệu_quả": "Khi mặc đấu khải đồng bộ điều khiển cơ giáp hồn đạo cao giai, mạch năng lượng hoà mạng liền mạch, tính cơ động và hoả lực phát ra của cơ giáp nâng cao thêm 20%; Cho dù giáp ngoài của cơ giáp bị hao tổn, cũng có thể chuẩn xác bỏ vỏ phản kích, mảy may không thương tổn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Điều khiển cơ giáp từ cấp Đen trở lên phối hợp với đấu khải chính diện đánh tan đối thủ cấp Siêu Cấp Đấu La",
    "Tên_sau_tấn_giai": "Song Giáp Nhân Hoàng",
    "Hiệu_quả_sau_tấn_giai": "Lĩnh vực đấu khải có thể trực tiếp kéo dài bao trùm toàn bộ cơ giáp cấp Thần hoặc cấp Đỏ, thực hiện người - khải - cơ tam vị nhất thể chân chính, vượt giai kháng cự cường địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Trong khoác thần khải ngoài cưỡi rồng, dòng thác thép gang một tướng đương."
  },
  {
   "Tên": "Ám Khí Bách Giải",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thủ pháp ám khí cùng tháo lắp then máy đạt mức hoả hầu tinh thuần, tập kích quỷ quyệt khó lòng phòng bị",
   "Hiệu_quả": "Khi thi triển phất thủ tiễn, truy hồn tiêu hoặc ám khí tử mẫu thì ẩn tế không tiếng động và tự mang đường vòng tránh phòng ngự, cực kỳ dễ dàng đánh trúng góc chết phòng ngự của địch dưới sự yểm trợ của giao phong hồn kỹ chính diện; Tốc độ lắp ráp và bảo dưỡng ám khí cơ quan chính xác cao tăng gấp bội.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ thủ pháp phối hợp với ám khí tuyệt thế trọng thương cường địch cao hơn một đại giai trong tử cục",
    "Tên_sau_tấn_giai": "Mạn Thiên Hoa Vũ",
    "Hiệu_quả_sau_tấn_giai": "Hai tay phóng cùng lúc mấy chục mai ám khí nhắm vào các đại huyệt quanh thân, càng có thể rót hoàn mỹ thuộc tính hồn lực của bản thân vào sát khí cơ quan, khiến cường giả Phong Hào cũng không dám khinh suất."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Hàn tinh đáy tay áo kinh quỷ thần, nơi rơi không tiếng thấy phong hầu."
  },
  {
   "Tên": "Cổ thụ thân quyến",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Khí tức rất được thần mộc cổ thụ yêu thích, tắm mình trong ân ban dồi dào của bản nguyên sinh mệnh",
   "Hiệu_quả": "Khi đến gần Hoàng Kim Cổ Thụ, Vĩnh Hằng Chi Thụ, Tinh Linh Cổ Thụ hoặc hồn thú thực vật vạn năm, cực kỳ dễ dàng nhận được thiện ý rủ lòng và linh lộ biếu tặng; Hiệu suất trị thương và minh tưởng ở nơi cỏ cây rậm rạp tăng 40%, độ thân hoà hệ thực vật cực tốt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhận được sự công nhận ban phúc từ một gốc thần mộc mười vạn năm trở lên hoặc hạt nhân Sinh Mệnh Học Phái",
    "Tên_sau_tấn_giai": "Thần Mộc Quyến Giả",
    "Hiệu_quả_sau_tấn_giai": "Trong cơ thể thường trú một luồng sinh cơ bản nguyên thần mộc, chẳng những bách bệnh ám thương không lưu lại, mà còn có thể dẫn động cỏ cây xung quanh sinh trưởng điên cuồng để quấn địch hộ thân khi nguy cấp."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Vạn thuở thần mộc rủ lá biếc, riêng ban bóng râm chở che thân."
  },
  {
   "Tên": "Long uy lẫm nhiên",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch toát ra uy nghiêm chân long thuần khiết, chiếm trọn tiên cơ trong bí cảnh Long tộc và đại bỉ",
   "Hiệu_quả": "Khi phóng thích khí cơ ẩn hiện hư ảnh rồng ngâm, có áp chế bẩm sinh đối với á long và loài thú thông thường; Khi tiến vào Long Cốc, Long Nguyên Tinh hoặc Thăng Long Đài ở Thiên Long Tinh, hiệu suất hấp thu long vân long tinh và chịu đựng long lực thối mạch vượt xa người thường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hấp thu một khối chân long hồn cốt hoặc liên tiếp phá vỡ kỷ lục tại thánh địa Long tộc như Thăng Long Đài",
    "Tên_sau_tấn_giai": "Chân Long Thiên Uy",
    "Hiệu_quả_sau_tấn_giai": "Long huyết sôi trào có thể hoá thành vảy rồng hộ thể dày đặc, sức mạnh và kháng tính nguyên tố đồng loạt tăng lên, trước mặt Thượng Vị Long tộc cũng có thể ngồi ngang hàng không lộ sơ hở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Một tiếng thét trong phong vân khởi, vảy vàng thấp thoáng thấu xương lạnh."
  },
  {
   "Tên": "Thần quan tuần thiên",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Khắc cốt tuân thủ thiên điều tuần thú tinh vực, truy nã bạn thần và chỉnh đốn vị diện lão luyện quả quyết",
   "Hiệu_quả": "Khi chấp hành nhiệm vụ tuần tra của Ủy ban Thần giới, trấn thủ cấm địa hoặc đánh chặn vượt biên không gian, phạm vi khoá định của thần thức mở rộng 50%; Kết trận hợp kích với đồng liêu ăn ý mười phần, tấn thăng công huân và nhận ban thưởng bổng lộc thần tinh đặc biệt thuận lợi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lập đại công hộ giới nhận Thần Vương khen thưởng và tấn thăng danh sách thần chức cao hơn",
    "Tên_sau_tấn_giai": "Thiên Tuần Thần Tướng",
    "Hiệu_quả_sau_tấn_giai": "Khoác chấp pháp thần giáp uy phong lẫm liệt, truy săn tàn địch vượt qua tinh hải cũng khó thoát khỏi pháp nhãn, chính diện đụng độ cuồng đồ cao hơn một giai cũng có thể thủ vững đợi tiếp viện."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt"
   ],
   "Phong_vị": "Giáp bạc cầm mâu tuần chín tầng trời, dám khiến si mị thảy lẩn trốn."
  },
  {
   "Tên": "Thần trù bách vị",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Dùng nấu nướng nhập đạo hoà thất tình vào dao lửa, một bàn mỹ vị có thể làm rung chuyển chư thần Phong Hào",
   "Hiệu_quả": "Tinh thông dùng thiên tài địa bảo, nguyên liệu hồn thú cao giai nấu thành linh thiện thần hào, dùng xong chẳng những đại bổ khí huyết hồn lực, bình phục tâm ma bực dọc, mà còn có thể khiến cường giả ẩn thế khó tính thậm chí Chủ Thần nguyên tố ăn uống no nê mà kết mối thâm giao.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng một bàn tiệc linh thiện tuyệt thế hoá giải ân oán giữa hai bên cường giả hoặc làm rung động tồn tại cấp Thần",
    "Tên_sau_tấn_giai": "Thực Đạo Thông Thần",
    "Hiệu_quả_sau_tấn_giai": "Đao ý Bào Đinh có thể dùng vào thực chiến phá phòng, thần hào bảy mối trăm vị nấu ra có thể tạm thời trao cho toàn đội trạng thái tăng ích mạnh mẽ, nhân mạch thông suốt bốn bể."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Mũi đao băng hoả nêm trăm vị, một âu canh tiên đổi thâm giao."
  },
  {
   "Tên": "Tử Cực Thần Đồng",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Đôi mắt sớm chiều hấp thụ tử khí ngưng luyện thần quang, nhìn thấu mê vọng kiêm tu đồng thuật tuyệt sát",
   "Hiệu_quả": "Thị lực nhập vi có thể nhìn rõ cánh muỗi rung động và quỹ đạo đạn mạc cơ giáp tốc độ cao ngoài trăm trượng, miễn nhiễm mù do ánh sáng mạnh và huyễn thuật trung - hạ giai; Khổ tu thì song đồng có thể ngưng tụ gai nhọn tinh thần đột kích thức hải đối thủ, khiến đối phương thất thần trong nháy mắt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tu luyện đồng thuật đến cảnh giới Hạo Hãn Nhập Vi và dựa vào ánh mắt trọng thương cường địch cùng giai",
    "Tên_sau_tấn_giai": "Tu La Ma Đồng",
    "Hiệu_quả_sau_tấn_giai": "Đôi mắt ngưng thị như kiếm sắc vô hình đâm thẳng linh hồn, có thể nháy mắt hoá giải hồn kỹ súc lực của địch và nhìn thấu mọi ngụy trang lén lút cùng chỗ mỏng manh của trận pháp."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Sớm uống một luồng tím từ đông lại, mắt ngời khép mở phá ngàn ảo ảnh."
  },
  {
   "Tên": "Huyền Ngọc Bách Độc Thủ",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Đôi bàn tay ôn nhuận như huyền ngọc kiên cố không thể phá vỡ, cách tuyệt độc tính kịch liệt cùng hàn nhiệt xâm lấn",
   "Hiệu_quả": "Kinh mạch hai tay dị thường, tay không hái tiên thảo liệt hoả cực hàn, tháo dỡ cơ quan kịch độc hay đỡ đòn chém lưỡi sắc đều không mảy may thương tổn; khi cận chiến cầm nã điểm mạch, chưởng kình âm nhu ngưng thực, cực dễ chấn đứt điểm nút hồn lực hộ thân của địch.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ đôi tay trần tay không đoạt bạch nhẫn đánh bại cường địch cao giai hoặc Phong Hào khí võ hồn",
    "Tên_sau_tấn_giai": "Trích Tinh Thần Thủ",
    "Hiệu_quả_sau_tấn_giai": "Đôi chưởng trắng muốt như thần ngọc, vừa có thể tay không đỡ trực diện đao hồn đạo cao giai và ăn mòn kịch độc, vừa có thể cách không dắt dẫn hoá giải cú đánh búa tạ của địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Lật tay như ngọc úp tay sương, trăm độc nghìn đao chẳng vướng xiêm y."
  },
  {
   "Tên": "Đổ thạch thiên nhãn",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thần thức chạm vào đá liền cảm nhận được bảo quang ẩn chứa bên trong, cắt đá thô hộp mù chắc thắng mười phần",
   "Hiệu_quả": "Trước sòng bạc đá nguyên thạch, đống đá phế khoáng mạch, chợ đen dưới lòng đất hay hộp đá di tích cổ, có thể cảm ứng mơ hồ độ mạnh yếu của long tinh, kim loại hiếm cùng kỳ trân phong ấn dưới lớp vỏ đá; nhiều lần lấy vốn cực nhỏ cắt ra thần tài giá trên trời chấn động toàn trường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Cắt ra tuyệt thế kỳ trân tại sòng bạc đá hoàng gia quy mô lớn hoặc sàn đấu giá liên hành tinh, danh chấn một phương",
    "Tên_sau_tấn_giai": "Tầm Bảo Thần Đồng",
    "Hiệu_quả_sau_tấn_giai": "Bất kỳ vỏ đá, tráp chì hay cấm chế che chắn nào cũng khó giấu được bảo khí, bước vào hành tinh khoáng sản hoặc di tích nửa ngày là có thể khoá chuẩn xác bảo tàng cốt lõi nhất của cả vùng đất."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử",
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Đá tảng tấc dày che mắt phàm, riêng thấy thần tinh nhả thuỵ quang."
  },
  {
   "Tên": "Thái Thản cự lực mạch",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thừa kế huyết vận Thái Thản thần viên của đại địa, chưởng khống trọng lực và đấm nát non cao",
   "Hiệu_quả": "Mật độ xương cùng lực bộc phát của hai tay đáng kinh ngạc, bẩm sinh thân hoà với đại địa và biến hoá trọng lực; thân ở hành tinh trọng lực cao hoặc trong trường khống chế trọng lực vẫn hành động tự nhiên, vung quyền oanh kích có thể nén không khí bộc phát kình lực pháo không khí đinh tai nhức óc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hoàn thành đột phá ở thí luyện trường trọng lực gấp mười lần trở lên hoặc chính diện oanh nát trọng thuẫn cùng giai",
    "Tên_sau_tấn_giai": "Hám Thế Thái Thản",
    "Hiệu_quả_sau_tấn_giai": "Dậm đất là có thể dẫn động trọng lực trăm trượng xung quanh sụt mạnh áp chế quần địch nhảy vọt, song quyền cương mãnh vô song, đối đầu trực diện cự long cùng cơ giáp hạng nặng chẳng rơi vào thế hạ phong."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Đôi tay vung mạnh nghìn cân rớt, đạp nứt non xanh vạn hẻm vang."
  },
  {
   "Tên": "Phượng Hoàng niết bàn huyết",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Huyết mạch ẩn sâu linh tính dục hoả trùng sinh, trọng thương tuyệt cảnh ngược lại dẫn động chân hoả lột xác",
   "Hiệu_quả": "Độ thân hoà hoả diễm cực cao và giảm mạnh sợ độc; mỗi bộ khi gặp phải trọng thương cận kề cái chết một lần, phượng huyết tiềm ẩn trong cơ thể có thể nhen nhóm ngọn lửa niết bàn ôn hoà bảo vệ sinh cơ, sau khi lành vết thương độ thuần khiết của hồn lực và phẩm chất hoả diễm ắt sẽ có một lần nhảy vọt.",
   "Cái_giá": "Trong thời gian niết bàn trị thương cần chìm vào giấc ngủ sâu lột xác mấy ngày, nếu không có nơi an toàn hoặc bạn đồng hành hộ pháp thì dễ bị thừa cơ đột nhập.",
   "Tấn_giai": {
    "Điều_kiện": "Trải qua một lần niết bàn sinh tử thực sự để phục hồi trọng thương và đột phá đại cảnh giới",
    "Tên_sau_tấn_giai": "Bất Tử Thần Hoàng Mạch",
    "Hiệu_quả_sau_tấn_giai": "Niết bàn chân hoả thuần khiết thần thánh, trọng thương thường nhật đều có thể hoá hoả mau lành, thế công hoả diễm kèm theo thiêu đốt sinh sôi không dứt, cực khó bị thuỷ băng dập tắt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân tàn chết yểu",
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Lửa dữ thiêu tàn lông cũ kỹ, tiếng hót trong trẻo vút chín tầng trời."
  },
  {
   "Tên": "U Minh Quỷ Ảnh Bộ",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Xương mắt cá chân cực nhẹ, thân hình phiêu hốt như Quỷ Mị, cận chiến luồn lách khó tìm thấy chân thân",
   "Hiệu_quả": "Cận chiến né tránh đổi hướng không hề có điềm báo, có thể kéo ra vài tàn ảnh chân thực trong gang tấc làm mê hoặc khoá định của đối thủ; tỉ lệ bạo kích khi đâm sau lưng và tập kích mạn sườn tăng mạnh, đối mặt oanh tạc đạn mạc diện rộng luôn có thể lướt ra từ kẽ hở nhỏ hẹp.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dưới sự vây công của mấy cường địch cùng giai vẫn di chuyển không chút tổn hại và phản sát từ hai người trở lên",
    "Tên_sau_tấn_giai": "Huyễn Ảnh Phân Thân Bộ",
    "Hiệu_quả_sau_tấn_giai": "Khi di chuyển tốc độ cao, tàn ảnh lưu lại vài nhịp thở khó phân thật giả, khoá định tinh thần của địch cũng thường bị tàn ảnh dẫn dụ trật hướng, ám sát thoát thân đến đi như gió."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Rõ ràng người đứng ngoài ba thước, thoắt cái đã đến lạnh sống lưng."
  },
  {
   "Tên": "Tinh tướng chiêm bặc sư",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Ngửa quan tinh tượng cúi xét khí cơ, khéo dẫn sức mạnh ánh sao hỗ trợ khống chế thế trận",
   "Hiệu_quả": "Dưới bầu trời sao ban đêm, hồi phục hồn lực và tinh thần lực tăng nhanh ba phần, khi thi triển hồn kỹ khống chế hoặc phụ trợ có thể mượn ánh sao định thân khoá địch; mỗi khi viễn hành hoặc trước đại chiến quan tinh trong đêm, thường có thể bói toán mơ hồ phương vị cát hung của chuyến đi này để chu toàn vạn sự.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Mượn đại thế tinh thần khoá chặt thắng cục trên bầu trời sao rực rỡ hoặc chiến trường không gian",
    "Tên_sau_tấn_giai": "Tinh Thần Tư Mệnh",
    "Hiệu_quả_sau_tấn_giai": "Dù ngày hay đêm đều có thể câu thông tinh lực chín tầng trời giáng xuống gia trì, xích khoá ánh sao khiến cường địch cùng giai khó lòng giãy giụa thoát ra, điềm báo cát hung càng thêm rõ ràng ứng nghiệm."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên cơ bị che khuất"
   ],
   "Phong_vị": "Đêm ngắm Bắc Đẩu tường tiến thoái, muôn vì tinh tú rụng bàn cờ."
  },
  {
   "Tên": "Hồn đạo pháo thần",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tinh thông trận liệt hoả pháo hồn đạo hạng nặng, hoả lực trút xuống chuẩn xác mà cuồng bạo",
   "Hiệu_quả": "Khi lắp đặt và nạp năng lượng cho pháo hồn đạo định trang, trận địa pháo liên động hoặc pháo phụ chiến hạm, tốc độ tăng nhanh ba phần, nguy cơ quá nhiệt nổ nòng hạ xuống cực thấp; cực kỳ giỏi tính toán độ đón đầu bao phủ đạn mạc, dùng hoả lực tầm xa cuồng bạo áp chế cường địch không ngóc đầu lên nổi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thống ngự trận địa pháo hồn đạo hoặc mạng lưới hoả lực một người đánh tan chính diện chiến đoàn át chủ bài của địch",
    "Tên_sau_tấn_giai": "Huỷ Diệt Pháo Hoàng",
    "Hiệu_quả_sau_tấn_giai": "Có thể đồng thời phân tâm điều khiển mấy chục khẩu hoả pháo hồn đạo cao giai bắn đan xen cùng lúc, tỉ lệ nén năng lượng cực cao, khiến hộ tráo phòng ngự thông thường chạm vào là tan vỡ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Trăm cỗ pháo nặng cùng nạp năng, sấm gầm chớp giật quét sườn non."
  },
  {
   "Tên": "Hoàng tộc quý tộc",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Sinh ra mang khí phách long hổ của đế vương tướng tướng, thống ngự bề tôi và liên hôn kết minh cực kỳ thuận lợi",
   "Hiệu_quả": "Xoay sở giữa hoàng thất đế quốc, hào tộc tinh hệ hoặc đại phái Thần giới như cá gặp nước, cực dễ đạt được tước lộc cao giai, lễ ngộ ngoại giao cùng sự ủng hộ liên hôn chính thương; khi hiệu lệnh gia thần vệ đội thì lệnh ra phải theo cấm thì phải dừng, uy nghiêm thâm sâu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nắm giữ quyền bính tối cao của một phiên quốc, hành tinh hành chính hoặc hào tộc đỉnh cấp",
    "Tên_sau_tấn_giai": "Tử Vi Đế Tinh",
    "Hiệu_quả_sau_tấn_giai": "Khí độ hùng vĩ nhiếp phục hào cường bốn phương, vùng đất cai quản dưới trướng phồn vinh an định, khi vung tay chiêu mộ các lộ phụng sự Phong Hào cùng kỳ nhân dị sĩ đều hân hoan đến nương nhờ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Sinh ra mày mắt mang long chương, cười nói phong hầu định bốn phương."
  },
  {
   "Tên": "Bách chiến túc tướng",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Rèn giũa số mệnh thống soái thiết huyết từ núi thây biển máu, trị quân thủ thành vững như Thái Sơn",
   "Hiệu_quả": "Khi trấn thủ hùng quan, cứ điểm hoặc phòng tuyến không gian, sĩ khí toàn quân cùng phối hợp phòng ngự tăng hai phần, cực khó bị quân địch đánh úp ban đêm hay giương đông kích tây làm tan rã; ngăn chặn thương vong chiến trường và điều phối hậu cần lão luyện vô song, thu trọn lòng trung thành tuyệt đối của tướng sĩ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dẫn cô quân tử thủ hùng quan tuyệt cảnh chống đỡ kẻ địch mạnh gấp nhiều lần cho đến ngày thắng lợi",
    "Tên_sau_tấn_giai": "Bất Bại Quân Thần",
    "Hiệu_quả_sau_tấn_giai": "Cờ soái chưa đổ thì toàn quân tử chiến không lui, điều phối liên quân hải lục không hoặc liên quân đa giới thuần thục như sai khiến cánh tay, sát khí quân trận liên kết thành dải có thể đối kháng cường giả tuyệt đỉnh."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Giáp sắt loang lổ sương tuyết phủ, một người cầm kiếm giữ hùng quan."
  },
  {
   "Tên": "Thú thần ban ấn",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Mang ấn ký thiện ý của hung thú đỉnh cấp, ra vào thú vực được các đại lão che chở",
   "Hiệu_quả": "Khi bước vào hạch tâm Tinh Đấu, băng nguyên Cực Bắc, Sâm La hoặc cấm địa Tinh cầu Tinh Linh, có thể nhờ ấn ký tránh bị hung thú vô cớ xoá sổ và giành được cơ hội đối thoại thuận lợi; khi đối mặt vây sát hẳn phải chết, nếu gần thú vực cao giai có thể dẫn động uy áp Thú Vương một lần chấn lui truy binh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thiết thực giữ lời bảo hộ lợi ích trọng đại của tộc hồn thú, giành được sự hết lòng uỷ thác của các hung thú",
    "Tên_sau_tấn_giai": "Thú Vực Minh Chủ",
    "Hiệu_quả_sau_tấn_giai": "Kết làm minh hữu sinh tử cùng các đại Thú Vương, không chỉ có thể tự do mượn bảo địa của thú tộc tu hành, khi đại quyết chiến còn có thể mời cường giả hung thú xuống núi trợ chiến."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn"
   ],
   "Phong_vị": "Mi tâm một điểm ấn hắc kim, bước vào rừng dữ trăm thú nghênh."
  },
  {
   "Tên": "Phù lục kỳ môn",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Thông hiểu thuật phong tồn năng lượng vào ngọc phù giấy linh, đối địch sở hữu át chủ bài nhiều vô kể",
   "Hiệu_quả": "Lúc rảnh rỗi có thể phong ấn hồn lực thần lực bản thân hoặc hồn kỹ của đồng bạn vào ngọc phù đặc chế, quyển trục hồn đạo để bảo tồn, khi tác chiến bóp nát tức thời phóng ra mà không tốn lượt ra tay; liễm tức phù, phá chướng phù cùng thế thân phù chế tạo được có diệu dụng vô cùng trong việc thám hiểm đào sinh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Gom ngọc thần quý hiếm phong tồn thành công linh phù mang uy năng một đòn Phong Hào đỉnh phong hoặc Thần cấp",
    "Tên_sau_tấn_giai": "Thần Phù Thông Thiên",
    "Hiệu_quả_sau_tấn_giai": "Phù thành khoá năng lượng mười năm không rò rỉ, ra trận vung một nắm linh phù như cuồng phong bão vũ bao trùm toàn trường, khiến đối thủ không rõ hư thực chật vật chống đỡ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Chu sa một chấm phong lôi hoả, tay áo càn khôn trăm đạo phù."
  },
  {
   "Tên": "Băng cơ ngọc cốt",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Cơ cốt óng ánh không tì vết chẳng lưu sẹo, giữ mãi nét xuân, kháng độc và kinh mạch hanh thông",
   "Hiệu_quả": "Tạp chất trong cơ thể cực ít, hồn lực lưu chuyển thanh thoát hơn người thường hai phần, vết thương ngoài da lành lại tuyệt đối không để sẹo và dung nhan mãi giữ nét thanh xuân; có kháng tính ưu lương đối với sương mù axit ăn mòn, chướng khí và hoả độc, gần gũi linh khí tự nhiên phong tuyết cỏ cây.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trải qua linh tuyền cực hàn hoặc sương hoa tiên phẩm triệt để tẩy tuỷ hoán cốt",
    "Tên_sau_tấn_giai": "Vô Hà Tiên Cơ",
    "Hiệu_quả_sau_tấn_giai": "Toàn thân trong trẻo như vạn năm noãn ngọc, chú độc xú uế thông thường áp sát ba thước tự tiêu tan, minh tưởng hấp thu thiên địa nguyên lực độ thuần khiết cực cao không cần tinh luyện lặp đi lặp lại."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Độc mạch phản phệ"
   ],
   "Phong_vị": "Băng làm da thịt ngọc làm xương, chẳng vướng nhân gian nửa hạt bụi."
  },
  {
   "Tên": "Cuồng chiến huyết nộ",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Máu chiến vừa sôi cơn đau tan biến, tốc độ tấn công cùng uy lực xé rách tăng vọt theo khí huyết",
   "Hiệu_quả": "Sau khi cận chiến thấy máu thì chiến huyết nhanh chóng sôi trào, sức mạnh, tốc độ công kích cùng mức hung hãn vồ chụp tăng hai phần rưỡi, phớt lờ cơn đau cứng đờ mức nhẹ và vừa; chiếm trọn ưu thế khi va chạm đổi máu trực diện với kình địch cường công, khí thế hung mãnh nhiếp người.",
   "Cái_giá": "Khi huyết nộ kịch chiến khó lòng thu tay, nếu không có đồng đội nhắc nhở dễ thừa thắng truy kích quá sâu rơi vào bẫy nhử địch của đối phương.",
   "Tấn_giai": {
    "Điều_kiện": "Giữ linh trí thanh tỉnh trong trạng thái cuồng chiến xé nát chính diện phòng tuyến cường địch cao giai",
    "Tên_sau_tấn_giai": "Cuồng Thần Chiến Huyết",
    "Hiệu_quả_sau_tấn_giai": "Chiến lực cuồng bạo cùng phán đoán bình tĩnh cùng tồn tại hoàn mỹ, khi chiến huyết sôi trào đến đỉnh điểm có thể ngưng tụ chiến khải huyết khí hộ thể, càng chiến càng mãnh thế không thể cản."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Cuồng thú mất trí",
    "Hỏa hầu lão luyện"
   ],
   "Phong_vị": "Lưỡi đao thấy máu lòng mới nóng, cười lớn xông trận phá ngàn quân."
  },
  {
   "Tên": "Thúc đẩy linh thực",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Đầu ngón tay tràn đầy sinh cơ ấm áp, bồi dưỡng linh thảo tiên thực tăng niên hạn cực nhanh",
   "Hiệu_quả": "Chăm sóc dược viên, di thực linh thảo quý hiếm hoặc ôn dưỡng hồn linh hệ thực vật có tỉ lệ sống mười phần, có thể làm dược hiệu cùng tốc độ sinh trưởng của linh thực tăng gấp đôi; câu thông với tiên thảo có linh trí cực dễ giành được tín nhiệm, hái dược lộ không thương tổn đến căn bản cỏ cây.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đích thân bồi dưỡng ra một cây linh thảo vạn năm hoặc giúp tiên phẩm trọng thương lấy lại sinh cơ",
    "Tên_sau_tấn_giai": "Xuân Phong Hoá Vũ Thủ",
    "Hiệu_quả_sau_tấn_giai": "Nơi đi qua hoang nguyên cây khô đều đâm chồi mới, hiệu suất bồi dưỡng tiên thảo kỳ trân đứng đầu thiên hạ, lại có thể mượn sinh cơ cỏ cây bồi đắp ngược lại thọ nguyên dài lâu của bản thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ"
   ],
   "Phong_vị": "Đầu ngón rơi sương giục hoa nở, một đêm gió xuân rợp luống linh."
  },
  {
   "Tên": "Hải hồn thân quyến",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Nhận được sự che chở sâu đậm từ vận số của Hải Dương, vượt biển đường dài sóng yên biển lặng kỳ ngộ phát sinh liên tục",
   "Hiệu_quả": "Đi thuyền ra biển hoặc lặn sâu thám hiểm cực hiếm khi đụng phải sóng thần huỷ diệt, cực dễ nhận được sự dẫn đường giúp đỡ từ hải tộc thân thiện như Ma Hồn Đại Bạch Sa, Nhân Ngư tộc; thanh danh tăng trưởng cực nhanh tại Hải Thần Đảo cùng trọng thành ven biển, thuỷ chiến hồn lực cuồn cuộn không dứt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hoàn thành thí luyện Hải Dương cao giai hoặc bảo hộ một phương hải tộc tránh khỏi tai nạn ngập đầu",
    "Tên_sau_tấn_giai": "Thương Hải Sủng Nhi",
    "Hiệu_quả_sau_tấn_giai": "Đạp sóng như bước trên đất bằng, hải hồn thú không tà ác của bốn bể đều phụng làm quý khách, giao chiến trên uông dương có thể mượn đại thế thuỷ triều áp chế mạnh cường địch trên cạn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ"
   ],
   "Phong_vị": "Vạn dặm sóng biếc mở đường phẳng, cá mập trắng kèm thuyền tiễn người đi."
  },
  {
   "Tên": "Thần niệm phân thân",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh",
    "Hồn Sư nhân loại"
   ],
   "简介": "Thức hải tinh thông thuật nhất niệm phân đôi, hành sự hai đầu thám hiểm vô cùng vững chắc",
   "Hiệu_quả": "Sau khi tinh thần lực đạt tiêu chuẩn có thể ngưng ra một hình chiếu hư thực hoặc thế thân hồn đạo mang ba phần khí tức của bản thể để dò đường nhử địch; dẫu cho hình chiếu bị cường địch oanh nát, bản thể cũng chỉ chịu mệt mỏi tinh thần nhẹ mà ngồi vững phía sau màn chẳng mảy may tổn hại.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ phân thân hình chiếu dụ sát hoặc giấu mắt một cường địch đỉnh cấp cùng đại tầng thứ",
    "Tên_sau_tấn_giai": "Hoá Thân Thiên Vạn",
    "Hiệu_quả_sau_tấn_giai": "Phân thân hình chiếu thật giả khó phân biệt đồng thời có thể thi triển một phần chiến kỹ cốt lõi, bản thể toạ trấn nơi an toàn là có thể phá cục song tuyến, tỷ lệ dung sai giữ mạng cực cao."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần thức phủ bụi"
   ],
   "Phong_vị": "Chân thân ngồi vững ngoài mây trắng, một luồng hoá thân vào hang cọp."
  },
  {
   "Tên": "Cổ mộ tầm u",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chuyên thông thấu mánh khóe phế tích bí quật thượng cổ, né tránh cấm chế tuyệt sát toàn thắng trở về",
   "Hiệu_quả": "Khi bước vào Long Mộ, tàn tích Cổ Thần, thành ngầm dưới lòng đất hoặc động phủ tiền nhân toạ hoá, cực kỳ dễ nhận diện cổ văn cùng quy luật cơ quan cạm bẫy; luôn có thể tìm ra trong tàn tích đổ nát những hồn cốt truyền thừa, thủ trát hoặc thần thiết bí tàng chưa bị phong hoá.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Khai quật hoàn chỉnh và kế thừa bí tàng cốt lõi do cường giả thượng cổ hoặc Long tộc lưu lại",
    "Tên_sau_tấn_giai": "Mô Kim Đắc Đạo",
    "Hiệu_quả_sau_tấn_giai": "Thượng cổ tàn hồn và cấm chế thủ mộ đa phần coi nhân vật chính là truyền nhân hữu duyên mà cho qua, di tích đã vào ắt có thu hoạch lớn, tuyệt đối không tay trắng mắc kẹt."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Cổ mộ ngàn năm phong kín bụi, chỉ đợi hữu duyên mở cửa đá."
  },
  {
   "Tên": "Trùng đồng phá chướng",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Bẩm sinh dị tượng song đồng xếp lớp, tự mang uy hiếp tinh thần và tầm nhìn chuyển động chậm",
   "Hiệu_quả": "Khi mở đồng lực trong lúc kịch chiến, động tác tốc độ cao của đối thủ trong tầm mắt hiện rõ từng li từng tí như quay chậm, cực kỳ dễ đỡ đòn khoái kiếm chí mạng và xạ kích tầm gần; khoảnh khắc đối mắt có thể khiến kẻ tâm chí không kiên định ngưng trệ hô hấp, để lộ một thoáng sơ hở.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào lực lượng động sát của Trùng Đồng chính diện phản sát Phong Hào hệ mẫn công hoặc thần quan nổi danh với cực tốc",
    "Tên_sau_tấn_giai": "Thần Uy Trùng Đồng",
    "Hiệu_quả_sau_tấn_giai": "Trùng Đồng khép mở tự mang chùm tia tinh thần xung kích, có thể nhìn thấu ẩn nấp không gian và ảo cảnh chồng chất, giao phong cận chiến gần như dự đoán được từng tấc biến chiêu của đối thủ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Một mắt song ảnh soi thiên bí, kiếm nhanh như chớp hoá chậm rì."
  },
  {
   "Tên": "Long kỵ hợp khế",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Tâm linh tương thông với cự long hoặc toạ kỵ đỉnh cấp, hợp thể xung phong uy trấn tinh hải",
   "Hiệu_quả": "Khi thuần phục toạ kỵ Á Long, Chân Long hoặc cùng bạn đồng hành thi triển chiến kỹ kỵ thừa hợp thể, khí huyết hồn lực hai bên chồng xếp hoàn mỹ không hao tổn; xung phong không chiến thế như sấm rền, có sức thống trị cực lớn tại Thiên Long Tinh hoặc trong đột kích quân đoàn quy mô lớn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ký kết khế ước toạ long đồng sinh cộng tử với bạn đồng hành Chân Long thần cấp hoặc mười vạn năm",
    "Tên_sau_tấn_giai": "Thương Khung Long Kỵ Sĩ",
    "Hiệu_quả_sau_tấn_giai": "Người và rồng hợp thể chiến lực tăng vọt một mảng lớn, chia sẻ sinh mệnh cùng gánh trọng thương, trường thương chỉ hướng đủ sức xé toang phòng tuyến mẫu hạm và chiến trận cường địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Thú huyết dụ săn"
   ],
   "Phong_vị": "Cưỡi rồng thương bạc xông tiêu hán, dám hướng ngân hà thử phong mang."
  },
  {
   "Tên": "Tinh thần đoán cốt",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Xương cốt ngầm khớp với nhịp điệu chu thiên tinh đẩu, tiếp dẫn ánh sao tôi luyện thân thể cứng cỏi phi thường",
   "Hiệu_quả": "Tu hành ngoài trời ban đêm có thể hấp thu tinh hoa tinh thần yếu ớt để cường hoá cốt cách, năng lực kháng đòn đánh cùn và kháng bức xạ vũ trụ vượt xa đồng giai; khi dung hợp hồn cốt hoặc linh kiện đấu khải sức chịu đựng của cốt cách cực mạnh, tuyệt đối không lo gãy xương hay bài trừ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Gom đủ bốn khối hồn cốt cao giai trở lên hoặc ngạnh kháng lễ rửa tội bão tinh thần ngoài không gian vũ trụ",
    "Tên_sau_tấn_giai": "Chu Thiên Tinh Cốt",
    "Hiệu_quả_sau_tấn_giai": "Xương cốt toàn thân dâng lên ánh sáng kim cương tinh thần, lực lượng truyền dẫn không hề hao tổn, dẫu bị trọng chuỳ cự lực đập mạnh cũng có thể mượn tinh lực triệt tiêu chấn động mà không gãy."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Dẫn ánh sao rơi vào bách hài, một thân ngọc cốt vang leng keng."
  },
  {
   "Tên": "Thất tình nhập đạo",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Hỉ nộ ái ố sợ hãi đều hoá thành mũi nhọn tinh thần, khéo dẫn dụ đối thủ mất kiểm soát cảm xúc dẫn đến phá phòng",
   "Hiệu_quả": "Tinh thông dung hợp bi hỉ chiến ý của bản thân vào tinh thần lực và hồn kỹ, khiến đối thủ bất tri bất giác rơi vào bi thống, bạo táo hoặc chần chừ mà chiêu thức biến dạng; bản thân sau khi trải qua bi hoan hồng trần thì cảnh giới tinh thần ngược lại tiến bộ vượt bậc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Khám phá đại bi đại hỉ tình quan hồng trần và dung hợp thất tình thành một lò",
    "Tên_sau_tấn_giai": "Tình Tự Chủ Tể Tâm",
    "Hiệu_quả_sau_tấn_giai": "Thất tình lưu chuyển viên dung vô ngại, một niệm có thể kích động quân địch đồng loạt bạo loạn thất thủ, bất kỳ công kích tinh thần loại tình cảm nào giáng lên người ngược lại hoá thành thuốc bổ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tình kiếp phệ tâm",
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Nhân gian trăm mối đều là kiếm, một nụ cười một giọt lệ động thần hồn."
  },
  {
   "Tên": "Hoá hủ vi kỳ",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Giỏi ngộ ra diệu dụng từ tàn thiên phế khí, đồ cũ ít người biết rơi vào tay liền toả sáng rực rỡ",
   "Hiệu_quả": "Khi nhặt được công pháp tàn khuyết, hồn đạo khí tổn hại, hồn linh biến dị niên hạn thấp hoặc kỳ vật gân gà người khác vứt bỏ, luôn có thể khéo léo bổ toàn cải tiến hoặc khai phá ra kỳ hiệu thực chiến bất ngờ, tỷ lệ tính năng trên giá cả cao đến mức khiến đồng bối tặc lưỡi.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Người đời đều bỏ sắt phủ bụi, vào lò của ta hoá bảo đao."
  },
  {
   "Tên": "Hung uy chấn sát",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Đôi mắt ẩn chứa lệ sát của hung thú thái cổ, một tiếng gầm thét chấn tan can đảm kẻ địch săn hồn",
   "Hiệu_quả": "Khi đối trận đoàn đội săn hồn loài người hoặc hồn thú đối địch, tiếng gầm đầu tiên tự mang uy áp tinh thần chấn nhiếp cường hoành, có thể khiến đối thủ đồng giai trở xuống hồn hoàn nhấp nháy bất ổn, phối hợp đứt đoạn; nuốt chửng chiến lợi phẩm hồi phục khí huyết và vết thương cực nhanh.",
   "Cái_giá": "Hung uy quá thịnh, trước khi hoá hình cực khó bắt chuyện hoà bình với Hồn Sư loài người phái ôn hoà, lần đầu gặp dễ kích hoạt tuốt kiếm chĩa vào nhau.",
   "Tấn_giai": {
    "Điều_kiện": "Đơn thương độc mã chấn hội một đoàn săn giết tinh nhuệ do Phong Hào Đấu La dẫn đội",
    "Tên_sau_tấn_giai": "Hung Sát Thú Quân",
    "Hiệu_quả_sau_tấn_giai": "Hung sát ngưng thành khí trường đỏ sẫm bao phủ mười trượng, kẻ nào dám bước vào sẽ bị ngưng trệ khí huyết, trị liệu đình trệ, uy danh đủ để khiến kẻ săn hồn phải đi vòng quanh rừng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân hoà hồn thú",
    "Mặt mày hiền lành"
   ],
   "Phong_vị": "Mắt máu vừa mở rừng cây lặng, kẻ nào dám phạm thảy để lại thây."
  },
  {
   "Tên": "Tín ngưỡng kim thân",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Thần_linh",
    "Hồn Sư nhân loại"
   ],
   "简介": "Thể phách có thể tụ nguyện lực vạn dân kính ngưỡng, hoá thành khiên hộ thân kim quang chống đỡ trọng thương",
   "Hiệu_quả": "Khi tác chiến tại nơi danh vọng sùng cao hoặc dưới sự chứng kiến của tín chúng, quanh thân tự động ngưng tụ ánh sáng nguyện lực thuần khiết, gia tăng mạnh mẽ độ dẻo dai phòng ngự cùng hồi phục thương thế; mỗi lần cứu hộ bách tính một phương, nội hàm hộ thuẫn nguyện lực liền theo đó dày thêm một phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chính diện ngạnh kháng tuyệt sát cấp diệt thành giữa tiếng nguyện cầu của ức vạn dân chúng hoặc tín đồ",
    "Tên_sau_tấn_giai": "Vạn Dân Kim Thân",
    "Hiệu_quả_sau_tấn_giai": "Nguyện lực chúng sinh ngưng kết thành giáp vàng bất hoại, vào thời khắc then chốt có thể triệt tiêu hoàn toàn một đòn trọng kích chí mạng cùng đại tầng thứ cho bản thân đồng thời tức thời hồi phục ba phần khí lực."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng nộ công địch",
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Muôn nhà ánh lửa cầu bình an, hoá thành kim quang hộ thân ta."
  },
  {
   "Tên": "Thiếu chủ Ẩn Tông",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thừa hưởng y bát khí số của mật tông ẩn thế, tuyệt học hộ đạo át chủ bài thâm hậu",
   "Hiệu_quả": "Có căn cơ sư thừa độc đáo về khai phát tiềm năng nhân thể, phát lực cổ võ cùng điều dưỡng bí dược, nội hàm khởi bộ vững chắc; khi du lịch đại lục gặp cường quyền ức hiếp, lộ ra tín vật hoặc bí kỹ thường khiến cường giả tiền bối kiêng dè ba phần không dám đuổi cùng giết tuyệt.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Thâm sơn cổ phái giấu chân truyền, một sớm vào đời kinh hào môn."
  },
  {
   "Tên": "Lôi đình cực tốc",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Phản xạ thần kinh nhanh như sấm giật chớp giật, tập kích tiên thủ không ai sánh bằng",
   "Hiệu_quả": "Khởi thủ thức ra đòn cùng tốc độ đột kích đường thẳng đứng đầu đồng giai, khi tao ngộ phục kích phản xạ bản năng của thân thể thậm chí nhanh hơn một bước so với ý nghĩ để hoàn thành đỡ đòn; chiến kỹ lôi thuộc tính và mẫn công trong tay có thể phát huy trọn vẹn mười phần cực tốc sắc bén.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dùng khoái công tuyệt đối liên tiếp phá ba đạo phòng ngự của đối thủ trong quyết đấu chính diện mà không cho đối phương trả đòn",
    "Tên_sau_tấn_giai": "Điện Quang Hoả Thạch",
    "Hiệu_quả_sau_tấn_giai": "Động như sét đánh phá không, trong vòng một hơi thở có thể liên tiếp tung ra vài chiêu sát chiêu dồn dập oanh kích, Hồn Sư hệ khống chế đồng giai cực khó theo kịp tiết tấu áp sát của bản thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Sấm sét chưa rơi người đã tới, chỉ thấy hàn mang một vệt xuyên."
  },
  {
   "Tên": "Nguyên Tố Bác Ly",
   "Phẩm_giai": "Hồng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Thần_linh"
   ],
   "简介": "Trời sinh nắm giữ nhịp điệu bài xích nguyên tố, giỏi làm tan rã sự ngưng tụ thuộc tính của đối phương",
   "Hiệu_quả": "Khi thi triển công kích đánh trúng hộ thuẫn nguyên tố hoặc pháp trận súc lực của địch, có thể cưỡng ép làm rối loạn sắp xếp nguyên tố khiến uy năng của nó tan vỡ ba phần; khi đối mặt đa thuộc tính liên thủ vây công cực kỳ giỏi bóc tách từng phần cộng hưởng nguyên tố.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Mặc ngươi gió lửa tương sinh diệu, phất tay áo xé thành khói tản."
  },
  {
   "Tên": "Cơ giáp thông linh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Điều khiển cơ giáp hồn đạo như sai bảo cánh tay, thao tác vi mô quá tải thuần thục như ý",
   "Hiệu_quả": "Khi thao túng cơ giáp hoàng cấp, tử cấp đến hắc cấp tỷ lệ đồng bộ thần kinh cực cao, có thể thực hiện các động tác né tránh chiến thuật vượt quy chuẩn; thời khắc khẩn cấp quá tải động cơ xung kích không dễ cháy hỏng hồi lộ cốt lõi, so tài chiến cơ giáp vững vàng chiếm thế thượng phong kỹ thuật.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Điều khiển cơ giáp chế thức kém một bậc chính diện đánh bại cơ giáp sư vương bài cao giai",
    "Tên_sau_tấn_giai": "Cơ Sư Vương Bài",
    "Hiệu_quả_sau_tấn_giai": "Người và máy cộng hưởng hòa làm một thể, có thể truyền dẫn thuận lợi đặc tính hồn kỹ của bản thân sang hệ thống vũ khí cơ giáp, phát huy ra chiến lực cường hãn vượt qua phẩm cấp cơ giáp."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Mười ngón khẽ gõ phím kim loại, thân sắt bay nhảy tựa rồng bơi."
  },
  {
   "Tên": "Tịch cốc thanh tu",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Húp gió uống sương liền có thể duy trì sinh cơ, tuyệt cảnh bế quan không lo đứt lương",
   "Hiệu_quả": "Chỉ cần nuốt nhả linh khí thiên địa hoặc sương mai là có thể hơn mười ngày không đói không khát mà chiến lực không hao; khi bị vây khốn bế quan lâu ngày ở hoang mạc, băng nguyên, cô đảo biển sâu hoặc hầm trú ẩn dưới lòng đất, sức chịu đựng sinh tồn vượt xa người thường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tĩnh tu trăm ngày phá quan mà ra trong tuyệt địa khổ hàn đoạn tuyệt ăn uống",
    "Tên_sau_tấn_giai": "San Hà Ẩm Lộ",
    "Hiệu_quả_sau_tấn_giai": "Ngũ tạng thuần khiết không có trọc khí tích tụ, hoàn toàn miễn trừ nỗi lo ám toán hạ độc qua ăn uống, nuốt nạp tinh hoa nhật nguyệt là có thể chậm rãi bồi dưỡng thương tổn ngầm của khí huyết."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Ăn uống vô độ"
   ],
   "Phong_vị": "Không ăn thóc gạo khói lửa nhân gian, thanh phong minh nguyệt no lòng dạ."
  },
  {
   "Tên": "Quan khí biện nhân",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thiện nghệ quan sát khí huyết thiện ác hư thực của sinh linh, nguỵ trang tà tu một mắt nhìn thấu",
   "Hiệu_quả": "Lần đầu gặp mặt liền có thể phán đoán mơ hồ từ hô hấp, ánh mắt cùng khí cơ toả ra của đối phương xem tu vi nông sâu ra sao và có vướng phải huyết oán tà khí hay không; cực kỳ dễ nhìn thấu tà Hồn Sư, gián điệp hoặc người đồng hành bụng dạ khó lường đang ẩn nấp trong thành.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào thuật quan khí lôi ra nội gián chí mạng hoặc tà tu ẩn tàng trong cao tầng phe mình",
    "Tên_sau_tấn_giai": "Vọng Khí Chân Nhân",
    "Hiệu_quả_sau_tấn_giai": "Không chỉ phân biệt được thiện ác tu vi, mà còn có thể nhìn ra yếu huyệt thương bệnh cùng khí số thịnh suy gần đây của người khác, chọn bạn kết minh cùng chọn địch áp sát chưa từng nhìn lầm."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Thiện ác trung gian treo trên mày, há dung hoạ bì lừa mắt sáng."
  },
  {
   "Tên": "Liễm hồn giả tử",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thời khắc nguy cấp có thể khoá chặt sinh cơ tâm mạch, giấu diếm cường địch mượn xác thoát hiểm",
   "Hiệu_quả": "Khi gặp phải vây sát trọng thương không thể địch lại, có thể chủ động phong bế hô hấp, nhịp tim và dao động hồn lực để tiến vào trạng thái quy tức giả chết, thời hạn lên tới một ngày; nếu không phải thần cấp áp sát mổ xẻ kiểm tra thì cực khó nhìn thấu, thường có thể tìm đường sống trong cõi chết.",
   "Cái_giá": "Sau khi tỉnh lại từ giả chết tay chân tê cứng nửa canh giờ, trong thời gian đó tốc độ di chuyển và vận chuyển hồn lực tạm thời giảm ba phần.",
   "Tấn_giai": {
    "Điều_kiện": "Nhờ quy tức giả chết qua mặt cường địch cấp Phong Hào lùng xét và thoát hiểm trả thù thành công",
    "Tên_sau_tấn_giai": "Thiền Thoái Trùng Sinh",
    "Hiệu_quả_sau_tấn_giai": "Trong thời gian giả chết sinh cơ trong cơ thể âm thầm chữa lành nội thương tâm mạch, khoảnh khắc thức tỉnh không hề đơ cứng, thậm chí có thể nhân lúc cường địch lơi lỏng bạo khởi tung đòn đâm lén chí mạng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Bế tức hệt như cây khô lặng, đợi gió thổi qua lại gặp xuân."
  },
  {
   "Tên": "Hàn thử bất xâm",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thân nhiệt ổn định khí huyết tự điều, giá rét khắc nghiệt hay núi lửa đều như dạo bước ngoại ô mùa xuân",
   "Hiệu_quả": "Khi ở trong bão tuyết Cực Bắc, núi lửa nham thạch hoặc môi trường giá rét thiếu oxy trên không trung, không cần tiêu hao thêm hồn lực để ngự hàn tránh nóng; khi chịu đòn đánh hồn kỹ thuộc tính băng hoả thông thường, hiệu ứng đông cứng và bỏng rát giảm bớt bốn phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trước sau thâm nhập băng nguyên cực hàn cùng hoả vực rực lửa lịch luyện mà lui thân trọn vẹn",
    "Tên_sau_tấn_giai": "Thuỷ Hoả An Nhiên",
    "Hiệu_quả_sau_tấn_giai": "Kinh mạch không hề tắc nghẽn dưới sự chuyển đổi chênh lệch nhiệt độ cực đoan, khi giao phong trên chiến trường khí hậu khắc nghiệt thì sức bền bỉ và tốc độ phản xạ áp đảo đối thủ một bậc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Mặc kệ ba đông gió như dao, ta đây áo đơn đứng cầu tuyết."
  },
  {
   "Tên": "Nghĩ thái thân hoà",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Cực kỳ giỏi mượn tu luyện tràng nghĩ thái để lĩnh ngộ, hiệu suất tiến tu học viện ngạo thị đồng trang lứa",
   "Hiệu_quả": "Khi tiến vào khu tu luyện nghĩ thái của học viện Hồn Sư cao cấp, Thăng Linh Đài hoặc bí cảnh thuộc tính để khổ tu, tỷ lệ hấp thu năng lượng môi trường tăng thêm ba mươi lăm phần trăm; cực kỳ dễ bộc lộ tài năng trong các kỳ khảo hạch học viện cùng trắc nghiệm đạo sư để được phê chuẩn sân bãi đặc đẳng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đoạt được vinh dự thủ tịch trong khảo hạch nội viện học phủ đỉnh cấp hoặc trong đại tái",
    "Tên_sau_tấn_giai": "Thiên Kiêu Học Thủ",
    "Hiệu_quả_sau_tấn_giai": "Bất kỳ môi trường nghĩ thái tự nhiên hay nhân tạo nào hễ bước vào liền dung nhập, thời gian bế quan xung kích bình cảnh mười cấp rút ngắn hơn nửa, hưởng trọn sự nghiêng lệch tài nguyên quy cách cao nhất của học viện."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vị diện ghét bỏ"
   ],
   "Phong_vị": "Mượn được một vườn khí sơn thuỷ, thắng đứt mười năm khổ toạ công."
  },
  {
   "Tên": "Tinh tế lãnh hàng",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Tinh thông không gian nhảy vọt cùng luồng loạn lưu hải trình, viễn hành tinh hải vững vàng né tránh vẫn thạch xoáy ngầm",
   "Hiệu_quả": "Khi lái phi thuyền liên sao, tàu ngầm hoặc vượt qua hư không, phán đoán cực chuẩn về dòng loạn lưu lỗ sâu, vành đai tiểu hành tinh cùng góc mù radar tàu địch; tiêu hao nhiên liệu viễn hành và lá chắn giảm hai mươi phần trăm, cắt đuôi hải tặc vũ trụ truy kích dễ như trở bàn tay.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lái thuyền vượt qua tinh vực nguy hiểm chưa biết hoặc phòng tuyến phong toả để hoàn thành chuyến viễn hành tuyệt mật",
    "Tên_sau_tấn_giai": "Người Cầm Lái Tinh Hải",
    "Hiệu_quả_sau_tấn_giai": "Có thể khai phá tuyến đường tắt bí mật mà người thường không dám đặt chân, chiếm trước vị trí súng cao su hấp dẫn ưu thế trong hải chiến không gian, khiến chiến hạm địch khắp nơi bị động ăn đòn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Lạc lối thời không"
   ],
   "Phong_vị": "Đá ngầm xoáy sao đều nhường lối, một buồm treo thẳng chín tầng trời."
  },
  {
   "Tên": "Thú triều thống ngự",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Tiếng gầm hiệu lệnh cực kỳ có uy lực điều động uy hiếp, xua đuổi bầy thú tiến thoái trật tự",
   "Hiệu_quả": "Khi thống lĩnh đồng tộc hoặc hồn thú trung hạ giai xung quanh hiệp đồng tác chiến, bầy thú không còn mù quáng xông bừa mà có thể nghe lệnh bọc lót tập trung hoả lực; khi thủ hộ lãnh địa sinh sống có thể giăng lưới cảnh giới bầy thú, khiến loài người xâm nhập tấc bước khó đi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thống lĩnh bầy thú chính diện đẩy lui một lần đoàn săn hồn của loài người quy mô lớn hoặc quân trận xâm phạm",
    "Tên_sau_tấn_giai": "Thống Soái Thú Quân",
    "Hiệu_quả_sau_tấn_giai": "Bầy thú dưới trướng sĩ khí như hồng, dũng mãnh không sợ chết, có thể tạm thời hội tụ khí huyết tản mác của trăm thú vào thân mình để tung ra một đòn sấm sét."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Một tiếng gầm dài ngàn núi đáp, móng sắt giẫm nát trại thợ săn."
  },
  {
   "Tên": "Thoái lân hoán vũ",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Cứ cách vài năm lại rụng giáp cũ mọc vảy mới, trừ bỏ bệnh căn nội thương tăng thêm phòng ngự",
   "Hiệu_quả": "Mỗi khi vượt qua một cửa ải tu vi lớn hoặc sau khi vết thương nặng mới khỏi, có thể hoàn thành một lần lột vảy thay lông, gột sạch độc tố nguyền rủa cùng mầm mống vết thương cũ tích tụ trong cơ thể, lân vũ giáp xác mới sinh phòng ngự tăng thêm hai mươi phần trăm so với trước.",
   "Cái_giá": "Ngày lột vảy da mới còn non nớt, phòng ngự tạm thời sụt giảm ba mươi phần trăm, cần tìm hang động bí mật tránh gió tiềm tu một ngày.",
   "Tấn_giai": {
    "Điều_kiện": "Hoàn thành từ ba lần lột xác hoàn chỉnh trở lên và ngưng tụ ra chân lân bảo quang hộ thể",
    "Tên_sau_tấn_giai": "Kim Lân Bảo Giáp",
    "Hiệu_quả_sau_tấn_giai": "Lớp vảy cũ lột ra cũng là kỳ tài luyện khí thượng thừa, vảy mới quanh thân cứng hơn kim loại linh rèn, có thể bắn bật phần lớn sát thương cắt xẻ và đâm xuyên cùng giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc",
    "Thạch hoá huyết mạch"
   ],
   "Phong_vị": "Cởi bỏ áo cũ khoác giáp sắt, hàn quang lấp loáng rọi rừng sâu."
  },
  {
   "Tên": "Thần vực viên đinh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Chăm sóc tiên thực linh tuyền Thần vực ngăn nắp rõ ràng, động phủ nhà mình nguyên lực nồng đậm",
   "Hiệu_quả": "Khi di dời trồng hoa tiên quả thần tại thần điện phủ đệ trực thuộc hoặc biển mây Thần giới thì sản lượng tăng gấp đôi, nồng độ thiên địa nguyên lực trong phủ tăng đều đặn; thường có đồng liêu Thần giới tới cửa thưởng quả luận đạo, nhân duyên danh vọng và tiếp tế thường nhật vô cùng dồi dào.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trồng sống một cây tiên mộc kỳ trân mang thần vận sáng sinh hoặc pháp tắc bên trong thần vực",
    "Tên_sau_tấn_giai": "Chủ Nhân Tiên Uyển",
    "Hiệu_quả_sau_tấn_giai": "Động phủ thần vực hoá thành một phương bảo địa chữa thương ngộ đạo, tiên quả sản xuất ra có thể giúp thần quan và quyến thuộc dưới trướng tinh tiến mạnh mẽ nội hàm thần lực."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Nhàn cuốc mây màu ươm quả quý, cười nghênh chư thần bước vào vườn."
  },
  {
   "Tên": "Thần niệm chức võng",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần thức dệt đan tỉ mỉ tựa thiên la, phòng bị xâm nhập cùng truyền âm cách không cực tốt",
   "Hiệu_quả": "Có thể giăng lưới cảnh giới thần niệm vô hình tại khu vực đóng quân, bất kỳ tàng hình xâm nhập, dao động không gian hay dị động nguyên tội hễ chạm lưới là biết; trong hỗn chiến có thể đồng thời duy trì đàm thoại thần niệm mã hoá cho hàng chục quân bạn, chỉ huy kín kẽ như bưng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào lưới cảnh giới thần niệm đón đầu chặn đứng một cuộc tập kích chính biến nhằm vào trọng địa cốt lõi",
    "Tên_sau_tấn_giai": "Thiên La Thần Thức",
    "Hiệu_quả_sau_tấn_giai": "Lưới thần niệm có thể nháy mắt thu hẹp hoá thành lồng giam tinh thần, khiến thần lực của kẻ tự tiện xông vào trì trệ trong một hơi thở, giành lấy thời cơ tuyệt hảo cho phe mình vây ráp."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần thức phủ bụi"
   ],
   "Phong_vị": "Sợi tơ vô hình treo ngoài cõi, muỗi bay ngang qua cũng vang rền."
  },
  {
   "Tên": "Lôi âm sất trá",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trung khí hùng hậu tiếng tựa sấm rền, mở miệng thét lớn có thể làm vỡ ảo thuật và khiếp vía kẻ địch",
   "Hiệu_quả": "Đan điền khí đủ, tiếng quát tháo chứa dao động sóng âm, cự ly gần có thể chấn cho đối thủ cùng giai màng nhĩ ong ong, tụ lực bị gián đoạn, càng có thể một tiếng gầm quát tan sương mù chướng khí cùng thôi miên tinh thần bậc thấp; truyền lệnh trên chiến trường vang rền mười dặm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Vào lúc nguy cấp trong đoàn chiến hét vang một tiếng đánh gãy đòn hợp kích của cường địch cứu thoát đồng đội",
    "Tên_sau_tấn_giai": "Sư Hống Kinh Thần",
    "Hiệu_quả_sau_tấn_giai": "Công kích sóng âm ngưng thành sóng xung kích thực chất hình quạt, kiêm cả hai hiệu quả kỳ diệu chấn lui vật lý lẫn choáng váng tinh thần, khống chế chiến trường hỗn chiến bá đạo phi thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Đương Dương một tiếng nước cầu ngược, chấn rụng đao trong tay kẻ thù."
  },
  {
   "Tên": "Kiếm hoàn ám tàng",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Đan điền ôn dưỡng một viên kiếm hoàn kỳ kim cô đọng, thời khắc mấu chốt bộc phát xuyên tim",
   "Hiệu_quả": "Có thể nạp một khối kim loại hiếm tinh luyện vào khí xoáy hồn lực ngày đêm mài giũa thành kiếm hoàn nhỏ bé sắc bén, bình thường không hiển lộ tài năng, khi cận chiến bất ngờ thở ra bắn trúng, uy lực phá giáp xuyên thấu sánh ngang ám khí hồn đạo khí cao hơn một giai.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy kỳ kim từ hồn rèn trở lên đúc lại kiếm hoàn và lâm trận đâm thủng phòng ngự cấp bậc Phong Hào",
    "Tên_sau_tấn_giai": "Bổn Mệnh Kiếm Thai",
    "Hiệu_quả_sau_tấn_giai": "Kiếm hoàn phân hoá thành từng sợi mũi nhọn lượn quanh thân, công có thể trong chớp mắt xuyên đầu ngàn dặm, thủ có thể đan dệt kiếm màn đỡ đòn bắn dồn dập."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Tấc sắt giấu trong biển tấc vuông, phun ra hàn mang quỷ thần sợ."
  },
  {
   "Tên": "Chuyên gia đấu giá ngầm",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tường tận quy củ các sàn đấu giá chợ đen, nặc danh đấu giá bảo vật cùng tẩu tán tang vật kín kẽ không kẽ hở",
   "Hiệu_quả": "Khi ra vào các nơi như Đấu Giá Trường Tinh Quang, Tụ Bảo Các, Sàn Giao Dịch Hắc Nha Lớn, có thể nhìn thấu chim mồi đẩy giá và đấu giá được vật phẩm ưng ý với giá sàn hợp lý; khi bán tháo chiến lợi phẩm nhạy cảm có kênh bí mật an toàn, tuyệt đối không trêu chọc dòm ngó truy sát.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Phỗng tay trên thành công một món trọng bảo áp trục trên sàn đấu giá lớn xuyên quốc gia hoặc xuyên sao đỉnh cấp",
    "Tên_sau_tấn_giai": "Cự Phách Chợ Đen",
    "Hiệu_quả_sau_tấn_giai": "Được giám định sư trưởng của các sàn đấu giá lớn phụng làm khách quý thường xuyên, danh sách vật phẩm đơn độc áp trục luôn có thể xem trước và hưởng đặc quyền ưu tiên thương lượng giá riêng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Áo bào nón lá ngồi nhã gian, một búa định đoạt bảo vật về tay."
  },
  {
   "Tên": "Long huyết phí mạch",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Trong cơ thể chảy một sợi tinh huyết á long xao động, bộc phát xung phong thế như chẻ tre",
   "Hiệu_quả": "Khi thúc giục khí huyết, mặt ngoài cơ thể hiện lên long văn đỏ nhạt, uy lực va chạm cự ly ngắn và vuốt sắc xé rách tăng hai mươi phần trăm, tăng cường kháng tính ba hệ hoả, lôi, thổ; khi hấp thu hồn hoàn hoặc hồn linh chủng á long đặc biệt phù hợp suôn sẻ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Luyện hoá tinh huyết chân long hoặc long tinh độ tinh khiết cao gột sạch khí tạp nham của á long",
    "Tên_sau_tấn_giai": "Xích Long Chân Huyết",
    "Hiệu_quả_sau_tấn_giai": "Á long lột xác thành huyết thống chân long thuần chính, khí huyết hồng lô sinh sôi không ngừng, long uy phóng xuất đủ để áp phục thú võ hồn đỉnh giai thông thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích"
   ],
   "Phong_vị": "Một sợi long huyết nóng ngàn cân, nứt đá xuyên mây mặc vẫy vùng."
  },
  {
   "Tên": "Thanh phong vũ cốt",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Xương cốt rỗng ruột nhẹ dẻo tựa thần cầm, ngự phong lượn lờ cùng đổi hướng trên cao cực kỳ linh hoạt",
   "Hiệu_quả": "Độ cao nhảy vọt và thời gian lơ lửng trên không tăng gấp đôi, nhảy xuống từ vách đá cao trăm trượng có thể mượn gió triệt lực đáp đất an toàn; Hồn Sư phi hành, hồn thú loài chim hoặc người mang hồn đạo khí phi hành đổi hướng trên không cực kỳ mượt mà, cơ động không chiến vững vàng chiếm thế thượng phong.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đánh bại cường địch thống trị quyền kiểm soát bầu trời trong trận quyết đấu trên tầng không giữa mưa rào gió dữ",
    "Tên_sau_tấn_giai": "Phù Dao Bằng Cốt",
    "Hiệu_quả_sau_tấn_giai": "Phù dao bay thẳng lên chín tầng mây chẳng tốn chút sức, có thể mượn cương phong trên cao gia tốc lao xuống, đánh một đòn liền rút khiến cường địch trọng trang mặt đất đành bất lực."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Thân nhẹ như lông nương gió vút, biển mây cuồn cuộn mặc lại qua."
  },
  {
   "Tên": "Bách thảo y tâm",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Lòng nhân tinh thâm thông hiểu y lý kinh lạc, điều dưỡng nội thương võ hồn diệu thủ hồi xuân",
   "Hiệu_quả": "Giỏi châm cứu truyền huyệt và phối ngũ thang dược, có thể chẩn đoán vết thương ngầm kinh mạch do người khác vượt hạn hấp thu hồn hoàn, cưỡng ép thúc giục chân thân để lại rồi từng bước điều dưỡng lành lặn; khi theo quân hoặc lập đội rèn luyện, tỷ lệ thương bệnh hao hụt của toàn đội giảm xuống mức thấp nhất.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chữa khỏi bệnh nặng kinh niên khó khỏi nhiều năm của một Phong Hào Đấu La hoặc hung thú",
    "Tên_sau_tấn_giai": "Quốc Thủ Y Đạo",
    "Hiệu_quả_sau_tấn_giai": "Cải tử hoàn sinh thịt nát xương trắng, chỉ cần tâm mạch chưa dứt là có thể châm cứu giữ mạng ba ngày, cường giả đỉnh tiêm thiên hạ đều xem như quý nhân cứu mạng không thể đắc tội."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Ba tấc kim châm thông trăm mạch, tay nghề hồi xuân thắng tiên đan."
  },
  {
   "Tên": "Thiết bích thủ ngự",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thủ thế trầm ổn giọt nước khó lọt, khi bảo bọc đồng bạn tiềm năng phòng ngự tăng gấp bội",
   "Hiệu_quả": "Khi thi triển hồn kỹ phòng ngự, cầm khiên đỡ đòn hoặc dựng lồng bảo hộ hồn đạo chắn trước mặt đồng bạn, độ dẻo dai của khiên chắn tăng thêm ba mươi phần trăm và cực khó bị đẩy lùi phá vỡ phòng ngự; giỏi nhất là chống đỡ mở ra không gian an toàn cho hỗ trợ hàng sau dưới làn hoả lực cuồng bạo.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trong tuyệt cảnh một mình chống đỡ thế tấn công mãnh liệt của cường địch cao hơn một giai để bảo hộ toàn đội rút lui an toàn",
    "Tên_sau_tấn_giai": "Bất Động Minh Vương Tâm",
    "Hiệu_quả_sau_tấn_giai": "Ý niệm phòng thủ như núi non cắm rễ, khi chịu đòn tấn công nặng liên tục có thể dẫn một phần xung lực vào đại địa tiêu tan, cường công cùng giai đừng hòng vượt quá lôi trì nửa bước."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Thân hoá tường đồng che mưa gió, tấc bước không nhường chắn đồng đội."
  },
  {
   "Tên": "Phúc trạch đồng bào",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tự mang khí trường cát tường vượng đội, tổ đội rèn luyện cùng người khác thương vong ít thu hoạch nhiều",
   "Hiệu_quả": "Hễ kết thành tiểu đội cố định hoặc đoàn săn hồn đồng hành cùng nhân vật chính, xác suất toàn đội gặp phải phục kích bất ngờ giảm mạnh, vận may săn được hồn hoàn phù hợp và tiện đường hái được linh thảo tốt lên rõ rệt, đồng đội nhờ đó đặc biệt tin tưởng ủng hộ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dẫn dắt cùng một đội ngũ đồng bạn trải qua mười trận đại chiến toàn viên bình an thăng cấp",
    "Tên_sau_tấn_giai": "Tướng Phúc Tường Thuỵ",
    "Hiệu_quả_sau_tấn_giai": "Khí vận của đoàn đội bện thành một mối, tỷ lệ chiến kỹ hợp kích kích hoạt cộng hưởng bạo kích tăng mạnh, bạn tri kỷ bên cạnh khi trọng thương cận kề cái chết cũng thường gặp sinh cơ bất ngờ giữ lại mạng sống."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Cùng người chung bước sóng gió lặng, chở đầy tiếng hát dặm đường về."
  },
  {
   "Tên": "Tông môn trụ thạch",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Cột trụ vững chắc trời sinh của tông môn, xử lý tông vụ cùng truyền công dạy trò ngăn nắp ngay ngắn",
   "Hiệu_quả": "Khi kinh doanh tông môn tự lập hoặc chưởng quản đường khẩu, đệ tử dưới môn tiến cảnh tu luyện tăng nhanh, hao tổn tranh chấp nội bộ giảm mạnh; doanh thu sản nghiệp tông môn và phòng vụ hộ tông tăng đều đặn, khi gặp ngoại địch khiêu khích môn nhân đồng lòng căm thù ngút trời, lực ngưng tụ cực mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đưa tông môn trực thuộc hoặc tự sáng lập bước vào hàng ngũ đại tông hạng nhất đại lục",
    "Tên_sau_tấn_giai": "Tông Sư Khai Phái",
    "Hiệu_quả_sau_tấn_giai": "Môn phong hào hùng dằng dặc không dứt, cực kỳ dễ phát hiện chiêu mộ những hạt giống tốt bẩm sinh ưu tú, khí vận tông môn phản bổ giúp bản thân đột phá thuận lợi hơn."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Một tay chống đỡ điện Lăng Vân, đào lý thành rừng hộ sơn môn."
  },
  {
   "Tên": "Phá cấm linh chỉ",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Xúc cảm đầu ngón tay nhạy bén tuyệt luân, mở khoá phá trận tháo dỡ cơ quan búng tay là xong",
   "Hiệu_quả": "Khi dò xét then chốt mật thất, khoá mật mã hồn đạo hoặc cơ quan liên hoàn của di tích, đầu ngón tay khẽ chạm là có thể nghe chốt lò xo đoán vị trí mở ra không một tiếng động; khi giao chiến thủ pháp điểm huyệt chặn mạch hiểm hóc, cực dễ phong bế kinh mạch một cánh tay đối thủ khiến nửa thân người tê dại.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lặng lẽ xâm nhập bảo khố đỉnh cấp do trọng binh canh giữ, phá vỡ cấm chế cốt lõi đoạt bảo",
    "Tên_sau_tấn_giai": "Thông Huyền Tiệt Mạch Chỉ",
    "Hiệu_quả_sau_tấn_giai": "Cách không một chỉ có thể điểm nát tiết điểm năng lượng của lá chắn hồn đạo, áp sát phất huyệt có thể cắt đứt giải phóng hồn kỹ của Hồn Sư cùng giai kéo dài tới ba hơi thở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Ngàn lớp cơ quan niêm hoa phá, một ngón khẽ búng khí mạch phong."
  },
  {
   "Tên": "Huyết khế cộng sinh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Cực kỳ giỏi ký kết huyết khế bình đẳng cộng sinh, người và thú làm bạn hoạn nạn có nhau bổ trợ tu vi",
   "Hiệu_quả": "Sau khi kết lập khế ước cộng sinh với hồn linh, chiến thú hoặc bạn đồng hành loài người được tán thành, tâm đắc tu luyện thường nhật cùng hồi phục sinh mệnh của đôi bên cùng chia sẻ cộng thêm hai mươi phần trăm; vào thời khắc hiểm nghèo có thể mượn dùng một phần hồn lực của nhau để vượt qua nguy nan cạn kiệt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Kề vai sát cánh cùng bạn cộng sinh vượt qua ít nhất hai đại cảnh giới sinh tử không rời",
    "Tên_sau_tấn_giai": "Đồng Mệnh Song Sinh Khế",
    "Hiệu_quả_sau_tấn_giai": "Một người phá cảnh thì bên kia cũng đồng thời hưởng lợi gột rửa, kề vai tác chiến tựa như một thân hai hồn, có thể thi triển tuyệt kỹ dung hợp xuyên chủng tộc uy lực kinh người."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Huyết mạch bài xích",
    "Tuyệt mệnh tử khế"
   ],
   "Phong_vị": "Một giọt tinh huyết thề sinh tử, từ đây chân trời chung một hồn."
  },
  {
   "Tên": "Thân hoà âm ảnh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Huyết mạch thân cận góc tối u ám, bên trong bóng ảnh chữa thương ẩn nấp đều nhận gia tăng",
   "Hiệu_quả": "Khi bước vào bóng cây, góc tối ngõ hẻm hoặc không gian dưới lòng đất, cảm giác tồn tại khí tức bản thân giảm mạnh, tốc độ hồi phục hồn lực và thể lực tăng nhanh hai phần; khi thi triển hồn kỹ thuộc tính bóng tối hoặc loại đột kích sẽ không tiếng không quang, cực khó phòng bị.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Độc lập săn giết ba cường địch tu vi không kém hơn mình tại chiến trường u ám",
    "Tên_sau_tấn_giai": "Ám Ảnh Chi Tử",
    "Hiệu_quả_sau_tấn_giai": "Có thể lặn nhảy dịch chuyển ngắn giữa các bóng râm khác nhau trong phạm vi mười trượng, ngoại trừ lực lượng quang minh thần thánh cực hạn, chiếu sáng thông thường không thể ép ra chân thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Đại Nhật Kim Ô Mạch",
    "Muôn sao vây trăng"
   ],
   "Phong_vị": "Nơi có ánh sáng ắt có bóng tối, nơi có bóng râm đều là đường đi của ta."
  },
  {
   "Tên": "Lôi đình thối mạch",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Thành trong kinh mạch phủ tia điện yếu ớt, hồn lực cuồn cuộn mãnh liệt lại kháng tê liệt",
   "Hiệu_quả": "Tốc độ lưu chuyển bộc phát hồn lực trong cơ thể nhanh hơn hai phần so với cùng giai, miễn nhiễm hoàn toàn khống chế tê liệt bởi dòng điện thông thường; khi tu luyện trong thời tiết mưa dông hoặc hẻm núi sấm sét dẫn khí cực nhanh, quyền cước binh khí có thể kèm theo cảm giác tê dại do điện giật nhẹ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tiếp dẫn thiên uy lôi đình giáng xuống hoặc luyện hoá hồn cốt thuộc tính lôi vạn năm vào cơ thể",
    "Tên_sau_tấn_giai": "Tử Điện Thần Mạch",
    "Hiệu_quả_sau_tấn_giai": "Kinh mạch rộng lớn kiên nhận như lôi trì, công suất bộc phát xuất ra trong nháy mắt kinh người, kẻ địch chạm vào ở cự ly gần ắt chịu phản chấn cứng đờ bởi dòng điện mạnh."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Trăm mạch ngầm chuyển sấm xuân rền, ra tay như điện phá vòng vây."
  },
  {
   "Tên": "Cổ quyển thông dịch",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Bác cổ thông kim giỏi nhận diện mật văn trên bia tàn, bí ẩn ít người biết đọc qua là hiểu",
   "Hiệu_quả": "Khi lật xem thủ trát Hồn Sư thượng cổ, văn tự tinh tế dị tộc, tàn quyển Thần giới hoặc chip hồn đạo mã hoá, luôn có thể nhanh chóng giải mã áo nghĩa cốt lõi; cực kỳ dễ dàng khai quật phương thuốc thất truyền, toạ độ kho báu và điểm yếu tiên tổ cường địch từ đống giấy cũ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Giải mã một bộ điển tịch tuyệt học thất truyền vạn năm hoặc hồ sơ bí mật cốt lõi liên ngân hà",
    "Tên_sau_tấn_giai": "Vạn Quyển Bác Thông",
    "Hiệu_quả_sau_tấn_giai": "Lưu phái công pháp thiên hạ và bí văn cổ kim đều nắm rõ trong lòng, nhìn địch ra tay liền biết đường lối sư thừa và phương pháp khắc chế, học thức uyên bác được người kính ngưỡng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Bia tàn thẻ gãy không ai biết, một mình trước đèn giải cổ âm."
  },
  {
   "Tên": "Quân đoàn vinh diệu",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khí số quân ngũ hanh thông, dấn thân vào quân đội biên cương chiến hạm cực dễ lập công nhận huân chương",
   "Hiệu_quả": "Khi gia nhập biên quân đế quốc, bát đại quân đoàn liên bang, Huyết Thần quân đoàn hoặc hạm đội không gian, rất được cấp trên tán thưởng và chiến hữu ủng hộ; khi chấp hành nhiệm vụ trinh sát chặn đánh luôn có thể đụng phải mục tiêu giá trị cao của địch quân, đổi quân công lấy bảo vật và thăng quân hàm thần tốc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ chiến công hiển hách thăng cấp thành tướng lĩnh cốt lõi của quân đoàn hoặc thống lĩnh đặc cần",
    "Tên_sau_tấn_giai": "Thiết Huyết Tướng Tinh",
    "Hiệu_quả_sau_tấn_giai": "Hưởng quyền phối cấp trang bị đặc chủng cao nhất của quân phương, vung tay hô to có thể kích phát huyết tính của toàn doanh tướng sĩ dưới trướng, hoả lực hợp kích tăng vọt một bậc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng nộ công địch"
   ],
   "Phong_vị": "Nam nhi mang Ngô câu, sa trường trăm trận đoạt phong hầu."
  },
  {
   "Tên": "Thực thiết kỳ vị",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Túi dạ dày có thể nung chảy kim loại quặng hiếm, hoá tinh hoa kim thạch thành mũi nhọn của vảy vuốt",
   "Hiệu_quả": "Ngoại trừ săn ăn cỏ cây máu thịt, có thể trực tiếp nuốt ăn quặng đá độ tinh khiết cao, phế liệu kim loại hiếm để tiêu hoá hấp thu, liên tục làm cứng vuốt nanh xương giáp bản thân và tăng nhẹ niên hạn tu vi; lực phòng ngự trước công kích từ khí võ hồn kim loại tăng mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nuốt ăn tiêu hoá vài khối kim loại hiếm cấp Linh Đoán hoặc Hồn Đoán hoàn thành tiến hoá túi dạ dày",
    "Tên_sau_tấn_giai": "Thôn Kim Thú Vương Khu",
    "Hiệu_quả_sau_tấn_giai": "Móng vuốt sắc nhọn bén như lưỡi đao hồn đạo cao giai, có thể dễ dàng xé rách lớp vỏ cơ giáp cấp đen và bảo giáp hộ thể, nhục thân nặng nề kiên cố hơn vạn quân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Nhai vụn hàn thiết như xương giòn, một ngụm nuốt sạch vạn núi kim."
  },
  {
   "Tên": "Hải uyên tiềm hành",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Thích ứng áp suất nước u tối nơi biển sâu, dưới nước thu liễm hơi thở săn giết không tiếng không vết",
   "Hiệu_quả": "Trong vùng biển nước sâu, phản xạ sóng âm và dò xét tinh thần cực kỳ yếu, bơi lặn không dấy lên nửa điểm gợn sóng dòng ngầm; khi tập kích tàu thuyền trên biển hoặc hải hồn thú dưới nước, uy lực đòn đầu tiên tăng ba phần, nín thở nhiều ngày cũng không đổi sắc mặt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Săn giết thành công hoặc thoát khỏi cự thú biển sâu vượt xa bản thân tại rãnh biển vạn mét",
    "Tên_sau_tấn_giai": "Thâm Uyên U Sa Mạch",
    "Hiệu_quả_sau_tấn_giai": "Tốc độ dưới nước sánh ngang ngư lôi toàn tốc, có thể thao túng áp suất nước và dòng ngầm nghiền nát mục tiêu tiếp cận, ở bất kỳ vùng nước nào đều là thợ săn tàng hình khiến người khiếp sợ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Vạn trượng hàn uyên lướt không tiếng, sóng nước chẳng lay ánh máu trôi."
  },
  {
   "Tên": "Thanh tâm quả dục",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Không động lòng trước tiền tài sắc đẹp hư danh, mị hoặc dụ dỗ cùng cạm bẫy tham niệm đều vô hiệu",
   "Hiệu_quả": "Khi đối mặt mị hoặc sắc đẹp, ảo tượng tham lam, mồi nhử món lợi lớn hoặc khiêu khích khích tướng thì tâm tĩnh như giếng cổ, cực ít khi trúng kế vì ham công liều lĩnh; minh tưởng thường ngày không có tạp niệm quấy nhiễu, tinh thần lực ngưng thực thuần chính vượt xa bạn đồng trang lứa.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Giữ yên bản tâm trước bảo vật tuyệt thế hoặc khảo nghiệm nguyên tội đủ để làm rối loạn tâm trí",
    "Tên_sau_tấn_giai": "Thái Thượng Vong Tình Tâm",
    "Hiệu_quả_sau_tấn_giai": "Mọi thần thông tinh thần thuộc loại cảm xúc như mê hoặc, tham lam, ghen tị hễ đến gần là tan rã, tâm cảnh viên dung thông suốt, phá vỡ đại cảnh giới như nước chảy thành sông."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tình kiếp phệ tâm",
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Ngàn vàng ngọc đẹp như mây khói, một niệm thanh trừng trời đất rộng."
  },
  {
   "Tên": "Tuyệt lộ kỳ binh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tư duy vượt ra ngoài khuôn mẫu thông thường, nghịch cảnh luôn tung ra kỳ chiêu thần quỷ khó lường",
   "Hiệu_quả": "Khi quyết đấu trực diện rơi vào thế hạ phong, cực kỳ giỏi lợi dụng địa hình sạt lở, phối hợp hỗn tạp hồn kỹ đạo cụ hoặc động tác giả giả vờ bại để tung ra hiểm chiêu khó tin; khiến thiên kiêu danh môn chuộng quy củ và cường giả già dặn bất ngờ không kịp trở tay mà ôm hận.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ba lần liên tiếp dựa vào chiến thuật bất ngờ thủ thắng đánh bại kẻ có thực lực trên danh nghĩa mạnh hơn mình",
    "Tên_sau_tấn_giai": "Quỷ Đạo Kỳ Tài",
    "Hiệu_quả_sau_tấn_giai": "Hư hư thực thực thật giả khôn lường, đối thủ càng cẩn thận suy tính càng dễ thông minh quá hoá dại, nhịp điệu chiến cục hoàn toàn bị nhân vật chính dắt mũi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hỏa hầu lão luyện"
   ],
   "Phong_vị": "Chỗ không đánh bài theo lẽ thường, lại chính là lúc cường địch đứt hồn."
  },
  {
   "Tên": "Đấu thiên liệp thủ",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khứu giác làm nhiệm vụ ngoại cần chuẩn xác, tiễu trừ mục tiêu nguy cơ cao luôn nhận được chiến lợi phẩm phong phú",
   "Hiệu_quả": "Khi tiếp nhận nhiệm vụ treo thưởng của đoàn Giám Sát, bộ Đấu Thiên, công hội lính đánh thuê hoặc quân phương, cực kỳ dễ dàng lần theo manh mối phá huỷ kho tiếp tế của địch hoặc bắt sống kẻ có giá trị cao; kết toán điểm cống hiến, huy chương và phần thưởng chiến lợi phẩm vô cùng phong phú.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hoàn thành viên mãn vài nhiệm vụ đặc cần vượt cấp nguy cơ cao để thăng cấp lên hàng ngũ ngoại cần đỉnh tiêm",
    "Tên_sau_tấn_giai": "Kim Bài Tuần Thú Sứ",
    "Hiệu_quả_sau_tấn_giai": "Hưởng đặc quyền tra cứu tình báo của các cơ cấu lớn cùng quyền tiền trảm hậu tấu tiện nghi hành sự, truy vết hung đồ vượt qua biển sao cũng có thể chuẩn xác thu lưới."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Bảng treo thưởng gạch bút chu, xách kiếm trở về đổi huân chương tím."
  },
  {
   "Tên": "Phong linh thân quyến",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Quanh thân thường quấn quýt gió nhẹ thanh linh, nghe gió đoán vị trí đồng thời thuật bắn tên cùng thân pháp đều tăng",
   "Hiệu_quả": "Mọi biến đổi nhỏ của luồng khí trong trăm trượng đều có thể cảm tri, triệt để ngăn chặn đánh lén tên ngầm sau lưng; chạy xuôi gió và bay lượn tiêu hao thể lực giảm một nửa, hồn kỹ thuộc tính phong cùng cự ly bắn và tốc độ phóng tầm xa đều được gia trì rõ rệt.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Tám hướng gió thanh làm tai mắt, một bước đạp ra trăm trượng nhẹ."
  },
  {
   "Tên": "Cổ khí cộng minh",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Dễ dàng khiến cổ khí phủ bụi nhận chủ, kích phát dư uy của khí hồn do tiền nhân lưu lại",
   "Hiệu_quả": "Khi tiếp xúc hồn đạo khí trữ vật thượng cổ, tàn binh tiền bối, khắc đao xếp bảng hoặc linh kiện thần khí tàn phá, cực kỳ dễ dàng tiêu trừ bài xích còn sót lại của chủ trước để nhận được sự công nhận; thúc giục khí vật cổ xưa có thể phát huy thêm hai phần uy năng ẩn giấu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thức tỉnh khí linh của một món trọng bảo đang ngủ say và trợ giúp nó khôi phục phẩm giai đỉnh phong",
    "Tên_sau_tấn_giai": "Cổ Bảo Chi Chủ",
    "Hiệu_quả_sau_tấn_giai": "Khí linh cổ khí trung thành hộ chủ, có thể tự động thôn thổ linh khí nạp năng lượng và tự động mở ra màn sáng hộ chủ khi chủ nhân bị tập kích."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Bảo kiếm vùi bụi ba trăm năm, gặp người mới cất tiếng rồng ngâm."
  },
  {
   "Tên": "Hồng nhan tri kỷ",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Đãi người chân thành ôn hoà, dễ được tài nữ giai nhân hoặc tuấn kiệt dốc lòng giúp đỡ",
   "Hiệu_quả": "Trên đường du lịch cực kỳ dễ dàng kết hạ tình cảm tri kỷ thuần khiết với nhân vật khác giới có tính tình cao khiết, mang trong mình tuyệt kỹ; đối phương thường hào phóng tương trợ về tình báo, đan dược khí vật hoặc mạng lưới quan hệ then chốt, chung sống hoà hợp ít nảy sinh hiểu lầm ngờ vực.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thiên Sát Cô Tinh",
    "Tình kiếp phệ tâm"
   ],
   "Phong_vị": "Cao sơn lưu thuỷ gặp tri âm, mỉm cười nâng đỡ qua ghềnh hiểm."
  },
  {
   "Tên": "Bách mạch cụ thông",
   "Phẩm_giai": "Tử",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Kỳ kinh bát mạch trời sinh rộng rãi thông suốt, tu tập nội công như Huyền Thiên Công cực nhanh",
   "Hiệu_quả": "Tốc độ vận hành chu thiên nội công nhanh hơn ba phần so với người thường, hấp thu năng lượng hồn hoàn và hồn cốt quy về đan điền không hề ứ trệ; khi chịu nội thương chấn động thì máu bầm cực kỳ dễ tan, không để lại mầm hoạ lâu năm cản trở việc xung quan sau này.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đả thông các khiếu đại tiểu chu thiên toàn thân bước vào cảnh giới thất hoàn Hồn Thánh",
    "Tên_sau_tấn_giai": "Chu Thiên Thông Thái Thể",
    "Hiệu_quả_sau_tấn_giai": "Mọi lỗ chân lông toàn thân đều có thể hỗ trợ thôn thổ nguyên khí đất trời, tốc độ hồi khí tăng gấp bội, liên tục thi triển chiêu lớn ở cường độ cao cũng không đỏ mặt thở dốc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Kinh mạch ứ tắc",
    "Phễu rò hồn lực"
   ],
   "Phong_vị": "Tám mạch lưu chuyển không trở ngại, suối trong cuồn cuộn rót đan điền."
  },
  {
   "Tên": "Tuần liệp thần vệ",
   "Phẩm_giai": "Tử",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Dày dạn diễn tập chiến trận Thần giới, kết trận công thủ cùng truy tung bắt giữ vững vàng lão luyện",
   "Hiệu_quả": "Khi khoác trên mình thần trang chế thức Thần giới hoặc kết thành trận hợp kích tuần săn, tổn hao thần lực giảm hai phần, phòng ngự tăng mạnh; thích ứng tốt với dị động phi thăng hạ giới và chướng khí độc hại ở Thần Cấm Chi Địa, cực ít khi đơn độc chịu thiệt trong hỗn chiến thần chiến.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vị nứt vỡ"
   ],
   "Phong_vị": "Dàn trận đầu mây cờ xí chỉnh, trấn thủ thần cương vạn năm an."
  },
  {
   "Tên": "Đại địa mạch động",
   "Phẩm_giai": "Tử",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Hai chân đạp đất liền nối khí thế dày nặng của núi non, hạ bàn vững chắc lại mượn đất hồi khí",
   "Hiệu_quả": "Chỉ cần hai chân tiếp xúc mặt đất thực, kháng đánh bay, kháng quật ngã và phòng ngự vật lý tăng hai phần rưỡi, hồn lực sau khi tiêu hao có thể mượn trọc khí đại địa chậm rãi bù đắp lại; áp tai xuống đất có thể cảm tri chấn động di chuyển của đại đội nhân mã hoặc cự thú trong vòng vài dặm.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào phòng tuyến núi non đại địa chính diện ngạnh kháng xung phong của cường địch đông gấp nhiều lần mà không lùi một bước",
    "Tên_sau_tấn_giai": "Hậu Thổ Thần Mạch",
    "Hiệu_quả_sau_tấn_giai": "Đạp đất như mọc rễ sâu vạn trượng, một chân giẫm xuống có thể chấn nứt tầng đá trăm trượng lật tung trận địa địch, lực bền bỉ tác chiến trên cạn sâu không lường được."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thanh phong vũ cốt"
   ],
   "Phong_vị": "Chân đạp đất dày ba nghìn trượng, cuồng phong khó chuyển nửa phần hào."
  },
  {
   "Tên": "Ảo vụ mê tung",
   "Phẩm_giai": "Tử",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Khéo mượn mây mù hơi nước bố trí chướng ngại, khốn địch hay rút lui đều có kỳ hiệu",
   "Hiệu_quả": "Khi ở trong sương sớm, đầm lầy giữa rừng hoặc mặt nước, có thể dễ dàng khuấy động hơi nước hoá thành màn sương dày che chắn thị thính và quét tinh thần giai thấp; yểm hộ đồng đội rút lui hoặc chia cắt đội hình địch để tiêu diệt từng tên đặc biệt thuận tay.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Sương trắng ngập non che tầm mắt, một bước đi lầm vào bến mê."
  },
  {
   "Tên": "Tay nghề thiên đoán",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Cảm giác búa vững vàng chắc chắn, bách đoán thiên đoán tinh luyện kim loại hiếm hiếm khi thất thủ",
   "Hiệu_quả": "Tu tập phó nghề nghiệp rèn đúc khởi đầu cực vững, tiếp nhận uỷ thác dưới Thiên Đoán của tiệm rèn hoặc hiệp hội Đoán Tạo Sư ra hàng nhanh, thành phẩm tốt, có thể kiếm đều đặn lượng lớn Kim hồn tệ hoặc liên bang tệ để bù đắp chi tiêu tu luyện thường ngày.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ bản lĩnh rèn đúc vững vàng thăng cấp thành Đoán Tạo Sư cấp tông sư từ cấp năm trở lên",
    "Tên_sau_tấn_giai": "Linh Đoán Danh Tượng",
    "Hiệu_quả_sau_tấn_giai": "Kim loại dưới búa dồi dào linh tính, tỷ lệ thành công vượt xa đồng nghiệp, các chiến đội lớn và đồng môn khi chế tạo phôi đấu khải đều tranh nhau trả trọng kim mời mọc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Lửa lò chiếu đỏ mặt thiếu niên, nghìn búa nện xong thấy tinh kim."
  },
  {
   "Tên": "Tiên phong quân trận",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Xung phong sa trường dũng hãn quả cảm, dẫn tiểu đội phá trận cực kỳ dễ chấn hưng sĩ khí",
   "Hiệu_quả": "Khí thế sắc bén khi thân tiên sĩ tốt phát động xung phong, đồng đội theo sát phía sau xung kích được tăng nhẹ tốc độ di chuyển và dũng khí; khi cướp công mở màn giao tranh đoàn thể hoặc xé rách tuyến cảnh giới ngoại vi của địch thường có thể đánh ra một pha mở màn đẹp mắt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Mười lần đảm nhận tiên phong mũi nhọn dẫn đội đục thủng phòng tuyến cường địch rồi toàn thân trở lui",
    "Tên_sau_tấn_giai": "Phá Trận Kiêu Tướng",
    "Hiệu_quả_sau_tấn_giai": "Thế xung phong sắc bén không thể cản phá, bẫy cọc cản ngựa thông thường và khống chế giảm tốc khó mà ngăn trở bước chân, uy năng phá phòng trong đợt va chạm đầu tiên tăng mạnh."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Nhảy ngựa giương thương lên thành trước, sau lưng vạn kỵ cuốn bụi về."
  },
  {
   "Tên": "Cao thủ Tinh Võng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Ý thức đối chiến trên chiến võng ảo hạng nhất, mài giũa kinh nghiệm thực chiến không thương tổn cực nhanh",
   "Hiệu_quả": "Khi tiến vào khoang ảo Tinh Đấu Chiến Võng hoặc Thế Giới Đấu La để luận bàn, có thể nhanh chóng thích ứng với các lưu phái đối thủ và đúc kết chiêu thức phá địch, chuyển hoá cảm ngộ thực chiến ảo thành kỹ xảo chiến đấu thực tế một cách hiệu quả cao, tiền thưởng chuỗi thắng vô cùng hậu hĩnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đột phá vào top đầu giải đấu xếp hạng Mạng Chiến Đấu Ảo toàn liên bang, danh tiếng vang dội",
    "Tên_sau_tấn_giai": "Thần Thoại Chiến Mạng",
    "Hiệu_quả_sau_tấn_giai": "Xem khắp vạn ngàn bài bản võ hồn cùng cơ giáp thiên hạ, ngoài đời lần đầu gặp đối thủ xa lạ cũng có thể trong ba chiêu nắm rõ thấu đáo ung dung khắc chế."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Một giấc khoang máy ngàn trăm trận, bước ra khỏi khoang đã là lão giang hồ."
  },
  {
   "Tên": "Ngủ đông dưỡng nguyên",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Giỏi mượn giấc ngủ sâu thu liễm tiêu hao, chữa lành trọng thương và tích luỹ niên hạn vững chắc",
   "Hiệu_quả": "Khi tìm được hang động an toàn chìm vào giấc ngủ sâu, tiêu hao sinh cơ giảm xuống còn một phần trăm, tốc độ hồi phục nội thương nhân đôi và niên hạn tu vi tăng trưởng đều đặn trong giấc ngủ; bên ngoài nếu có cường địch áp sát cửa hang sẽ tự động bừng tỉnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Mượn một lần ngủ dài tiêu hoá triệt để dược lực kỳ trân và vượt qua đại quan vạn năm",
    "Tên_sau_tấn_giai": "Trập Long Say Ngủ",
    "Hiệu_quả_sau_tấn_giai": "Lúc ngủ say khí tức hoà làm một với đất đá cực khó bị Hồn Sư dò xét phát hiện, tỉnh giấc tinh khí thần viên mãn không tì vết, khí huyết bùng nổ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Trong núi một giấc chẳng màng năm tháng, tỉnh giấc nhìn tùng xanh đã mấy tầng."
  },
  {
   "Tên": "Tay săn cừ khôi",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Thấu hiểu đạo truy tung mai phục nơi hoang dã, nấp ở cuối hướng gió một đòn ắt trúng",
   "Hiệu_quả": "Khi truy tung con mồi cùng tung tích địch nơi rừng rậm, thảo nguyên hoặc băng nguyên, giỏi phân biệt dấu chân, phân và dấu gãy cành, ngược gió mai phục đầy nhẫn nại; đợi khoảnh khắc mục tiêu lơ là uống nước hoặc đổi hơi liền bạo khởi vồ tới, hiếm khi để tuột mất.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Độc lập mai phục săn bắt từ ba con mồi cao giai hoặc cường địch giảo hoạt hung dữ trở lên",
    "Tên_sau_tấn_giai": "Hoang Dã Liệp Vương",
    "Hiệu_quả_sau_tấn_giai": "Bản lĩnh phản truy tung và mai phục giữa hoang dã đạt đến độ lô hoả thuần thanh, có thể mượn môi trường tự nhiên như cỏ độc, cát lún vây khốn kình địch mà chẳng tốn một giọt máu."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Cỏ khô nép mình ba ngày lặng, bạo phát tựa như sấm sét phi."
  },
  {
   "Tên": "Người giữ miếu thần từ",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Có duyên xưa với miếu thần linh cổ xưa, thành kính lưu trú dễ nhận được chút thần quyến yếu ớt",
   "Hiệu_quả": "Khi bước vào Hải Thần Điện, Thiên Sứ Thánh Điện, Tiên Tổ Anh Hùng Điện hoặc tàn từ cổ thần, tâm thần thanh tịnh tường hoà lạ thường, minh tưởng hồi phục nhanh hơn; thi thoảng có thể nhận được một luồng chúc phúc ấm áp từ tàn vận tượng thần để hoá giải tai ách nhỏ và bệnh ngầm trên người.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tu sửa hộ vệ một toà cổ thần từ sắp sụp đổ và tụ lại hương khói thành kính",
    "Tên_sau_tấn_giai": "Phụng Thần Tư Chúc",
    "Hiệu_quả_sau_tấn_giai": "Độ thân hoà với pháp tắc thần đạo phụng thờ tăng mạnh, khi khẩn cầu lúc nguy cấp càng dễ dẫn tới một tia vi quang cách giới chấn nhiếp lũ tiểu nhân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần vẫn thiên phạt",
    "Vị diện ghét bỏ"
   ],
   "Phong_vị": "Khẽ gạt khám thờ ba tấc tuyết, mắt vàng hơi rủ rọi người về."
  },
  {
   "Tên": "Gân cốt mềm dẻo",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Khớp xương dây chằng mềm như không xương, tháo lực giãy thoát trói buộc cực kỳ linh hoạt",
   "Hiệu_quả": "Khi bị dây leo quấn quanh, mạng nhện trói buộc hoặc cận chiến khoá khớp, có thể mượn góc độ quỷ dị co xương trượt thoát; thi triển nhu kỹ, leo vách tuyệt bích hay chui qua địa đạo chật hẹp dễ như trở bàn tay, chấn thương khi ngã giảm mạnh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thoát khỏi tầng tầng trói buộc của Hồn Sư hệ Khống Chế mạnh nhờ thân thể dẻo dai rồi cận chiến chế địch",
    "Tên_sau_tấn_giai": "Nhu Cốt Hoá Miên",
    "Hiệu_quả_sau_tấn_giai": "Khớp xương toàn thân đều có thể bẻ ngược phát lực đánh ra triền ti kình hiểm hóc, giáp lá cà triền miên khiến đối thủ cương mãnh có lực chẳng thể dùng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thạch hoá huyết mạch"
   ],
   "Phong_vị": "Bách luyện cương gặp nhu quấn ngón, khẽ xoay vòng eo thoát lồng son."
  },
  {
   "Tên": "Tắm thuốc cố bản",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Biết phối vị thang thuốc cường thân, ngày qua tháng lại bồi đắp thể phách sơ trung giai vững chắc",
   "Hiệu_quả": "Có thể dùng thảo dược niên hạn phổ thông cùng tuỷ xương hồn thú nấu thành thuốc tắm cố bản, mỗi lần ngâm có thể nhanh chóng xoá tan tổn thương ngầm cơ bắp sau khi đặc huấn cường độ cao, mở rộng kinh mạch vững chắc, giúp việc hấp thu hồn hoàn về sau bình ổn hơn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Kiên trì thuốc tắm rèn luyện trăm ngày khiến cường độ thể phách vượt trội hệ Cường Công cùng cấp",
    "Tên_sau_tấn_giai": "Bách Thảo Thối Thể Phương",
    "Hiệu_quả_sau_tấn_giai": "Thuốc tắm pha chế được có thể giúp toàn đội đồng bạn đồng bộ kiện toàn gân cốt, trừ khử hàn thấp tạp độc, đặt nền tảng nhục thân vững chắc để xung kích hồn hạch cao giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ"
   ],
   "Phong_vị": "Một thùng thang thuốc toả hơi trắng, gột sạch mệt mỏi xương càng bền."
  },
  {
   "Tên": "Hàng hải lướt sóng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Biết hải đồ thông hiểu hải lưu hướng gió, viễn dương đi thuyền không say không lạc rất được thuyền gia kính trọng",
   "Hiệu_quả": "Lên thuyền ra biển tuyệt đối không chịu khổ sở vì say sóng suy nhược, giao chiến trên boong lắc lư hạ bàn cực vững; có thể nhìn mây đoán biết bão biển trước nửa ngày và chỉ dẫn đảo tránh gió, giao thương viễn dương cùng thám hiểm hải đảo thuận buồm xuôi gió.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dẫn dắt hạm đội vượt qua vùng biển Ma Kình hoặc tuyến hải trình bão táp viễn dương thành công",
    "Tên_sau_tấn_giai": "Thuyền Trưởng Viễn Dương",
    "Hiệu_quả_sau_tấn_giai": "Thống ngự thuyền biển chiến hạm phối hợp ăn ý, hải chiến pháo kích cùng cận chiến áp mạn kinh nghiệm phong phú, xưởng đóng tàu các cảng ven biển đều nể mặt ba phần."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đứng vững mũi thuyền trông sóng dữ, cưỡi gió rẽ sóng chính là đây."
  },
  {
   "Tên": "Giáp cứng hộ lưng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Da thịt xương sống ngầm mang huyết thống giáp kiên cố, khả năng phòng bị tập kích sau lưng xuất chúng",
   "Hiệu_quả": "Phòng ngự cột sống lưng và xương bả vai cao hơn ba phần so với nơi khác trên cơ thể, khi bất ngờ bị ám khí sau lưng, đao kiếm lạnh hay đạn lạc đánh lén cực khó bị một đòn xuyên tim trọng thương, để lại cơ hội xoay người đỡ đòn hoặc mượn đà nhào tới trước thoát thân.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chịu đựng một kích đâm lén trí mạng từ sau lưng không chết và trở tay chém chết kẻ đánh lén",
    "Tên_sau_tấn_giai": "Huyền Vũ Bối Giáp",
    "Hiệu_quả_sau_tấn_giai": "Khi thôi động hồn lực sau lưng hiện lên hư ảnh mai rùa dày nặng, phía sau không còn là góc chết phòng ngự, thậm chí có thể chủ động để lộ lưng dụ địch thâm nhập phản chấn đả thương địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Tên ngầm chớ hòng bắn sau lưng, leng keng đốm lửa rụng bậc thềm."
  },
  {
   "Tên": "Nhanh trí khéo biến",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Đầu óc xoay chuyển cực nhanh, khi bị gặng hỏi lộ tẩy hay tình huống lúng túng bất ngờ luôn có thể dàn xếp êm thấm",
   "Hiệu_quả": "Khi trà trộn nguỵ trang bị tra hỏi, lời nói dối suýt bại lộ hoặc ngẫu nhiên gặp cường địch phá vỡ hành tung, có thể trong chớp mắt bịa ra cớ hợp tình hợp lý dối trời qua biển; tuỳ cơ ứng biến cực nhanh, hiếm khi ngây người tại chỗ lỡ mất thời cơ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào cơ trí liên tiếp vượt qua ba trạm tra hỏi nghiêm ngặt nơi sào huyệt nòng cốt phe địch mà toàn thân trở lui",
    "Tên_sau_tấn_giai": "Thất Khiếu Linh Lung Tâm",
    "Hiệu_quả_sau_tấn_giai": "Gặp người nói tiếng người, gặp ma nói tiếng ma, dẫu mình ở phòng nghị sự quân địch cũng có thể cười nói tự nhiên moi ra cơ mật mà không lộ nửa phần sơ hở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Tròng mắt khẽ đảo kế sinh lòng, ngõ hẹp đường cùng mở lối ra."
  },
  {
   "Tên": "Trọng hứa khinh tài",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Đãi bạn bè hào phóng không bao giờ so đo tính toán, lúc nguy cấp luôn có người chịu trả ân tình",
   "Hiệu_quả": "Ngày thường chia sẻ chiến lợi phẩm hoặc tiếp tế đồng đạo sa cơ rất đỗi hào sảng, tiếng thơm giang hồ cực tốt; mỗi khi nhân vật chính cần mượn đường gấp, cầu viện hay gom góp dược liệu khan hiếm, người xưa chịu ơn thường chủ động đưa than sưởi ấm trong ngày tuyết.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tiêu tán ngàn vàng phò trợ ba vị tiềm long thuở hàn vi và đợi họ trưởng thành quật khởi",
    "Tên_sau_tấn_giai": "Di Phong Mạnh Thường",
    "Hiệu_quả_sau_tấn_giai": "Cố nhân thiên hạ trải khắp tam giáo cửu lưu cùng danh môn đại phái, một phong thư cầu viện liền có hảo thủ bốn phương kéo tới giúp sức giải vây."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh"
   ],
   "Phong_vị": "Ngàn vàng tan biến chuyện thường tình, để lại gió xuân khắp giang hồ."
  },
  {
   "Tên": "Khéo sửa hồn đạo",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tinh thông cấp tốc sửa chữa hồn đạo khí và cơ giáp nơi chiến địa, tiết kiệm bền bỉ cực ít trục trặc",
   "Hiệu_quả": "Khi hồn đạo khí tuỳ thân, máy liên lạc, cánh bay hoặc then cài đấu khải bị hỏng quá nhiệt, công cụ đơn giản trong tay mày mò một lát là có thể phục hồi tám phần công năng; thường nhật bảo dưỡng thoả đáng, tuổi thọ sử dụng và độ ổn định của trang bị vượt xa người khác.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Sửa gấp thành công trọng vũ khí then chốt hoặc mạch chiến hạm giữa làn mưa bom bão đạn xoay chuyển chiến cục",
    "Tên_sau_tấn_giai": "Thần Sửa Chiến Địa",
    "Hiệu_quả_sau_tấn_giai": "Liếc mắt nhận ra điểm đoản mạch cốt lõi của pháp trận tinh vi, không những có thể sửa chữa trang bị hư hại thần tốc, mà còn tiện tay cải tiến nâng công suất tức thời thêm một phần."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí huỷ người thương"
   ],
   "Phong_vị": "Cờ lê ốc vít mang bên mình, tàn binh pháo gãy lại rền vang."
  },
  {
   "Tên": "Liệt huyết kháng hàn",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Di truyền huyết thống chịu rét Bắc cảnh, tác chiến ngày mưa tuyết chân tay quyết không đông cứng",
   "Hiệu_quả": "Bẩm sinh thích nghi khí hậu băng tuyết giá rét, khi tác chiến ở ngoại vi Cực Bắc, hành quân mùa đông hoặc boong tàu biển băng động tác linh hoạt như thường; khi chịu hồn kỹ giảm tốc thuộc tính băng sương thời gian duy trì giảm một nửa.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Gió bấc cuốn tuyết ùa vào mặt, một bầu nhiệt huyết tự sinh hơi."
  },
  {
   "Tên": "Ẩn thân cỏ cây",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Khí tức hoà hợp hoa cỏ trong rừng, ẩn phục giữa lùm cây gần như cùng sắc với cỏ cây",
   "Hiệu_quả": "Khi tiến vào rừng rậm bụi cỏ bất động, mùi cơ thể và dao động hồn lực tự nhiên hoà vào hương hoa cỏ thanh khiết, chó săn truy tung cùng hồn thú thông thường cực khó ngửi ra chỗ ẩn nấp; mức độ an toàn khi du kích hái thuốc trong rừng tăng vọt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ẩn phục trong rừng rậm nhiều ngày trốn thoát thành công cuộc lùng sục quét sạch kiểu thảm trải của cấp Phong Hào",
    "Tên_sau_tấn_giai": "Mộc Độn Vô Ngân",
    "Hiệu_quả_sau_tấn_giai": "Băng qua rừng rậm cành lá không vang, chạm đất không dấu, có thể mượn tán cây cổ thụ phóng vọt ẩn nấp với tốc độ cao, đánh trong rừng như cá gặp nước."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Áo xanh ẩn náu ngàn trùng biếc, gang tấc tương phùng chẳng thấy người."
  },
  {
   "Tên": "Dạ dày chịu độc",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Hệ tiêu hoá đường ruột bá đạo khoẻ khoắn, đồ sống lạnh tạp thực cùng quả mọng hơi có độc đều có thể lót dạ",
   "Hiệu_quả": "Sinh tồn hoang dã lỡ ăn quả dại đắng chát, nguồn nước không sạch hoặc thịt sống hồn thú mang độc nhẹ cũng không đau bụng trúng độc, tỉ lệ tiêu hoá hấp thu thịt hồn thú chuyển hoá thành khí huyết cao hơn người thường hai phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nuốt sống luyện hoá huyết nhục của nhiều loại độc thú kỳ dị tôi luyện ra bách độc vị khí",
    "Tên_sau_tấn_giai": "Thao Thiết Thiết Vị",
    "Hiệu_quả_sau_tấn_giai": "Mọi thiên tài địa bảo cùng thịt thú cao giai vào miệng lập tức tan ra dòng nhiệt tinh thuần tẩm bổ toàn thân, triệt để trừ khử mối lo thuốc xổ thuốc mê trong ẩm thực."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Độc mạch phản phệ",
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Quả dại non hoang nuốt liền tay, hoá thành một luồng ấm đan điền."
  },
  {
   "Tên": "Kín miệng như bưng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Miệng kín lòng vững xem trọng mật tín, cực hình bức cung hay gài bẫy moi lời đều không cạy nổi miệng",
   "Hiệu_quả": "Được tổ chức bí mật, cao tầng tông môn tín nhiệm giao phó trọng trách cơ mật; đối mặt với thẩm vấn bức bách, thôi miên tra hỏi hay dò hỏi bóng gió trong tiệc rượu đều theo bản năng giữ kín cơ mật như bưng, tuyệt không vì lỡ lời mà liên luỵ đồng bạn cùng bố cục phía sau.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Trải qua tra tấn tinh thần khốc liệt vẫn giữ vững bí mật cốt lõi bảo vệ đại cục",
    "Tên_sau_tấn_giai": "Thiết Xỉ Đồng Nha Tâm",
    "Hiệu_quả_sau_tấn_giai": "Thức hải tự mang một tầng khoá tâm phong ức, dẫu gặp phải tà thuật sưu hồn cũng có thể tự huỷ ký ức giả tầng mặt để đánh lạc hướng cường địch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Trọng trách ngàn cân gánh trên vai, nửa chữ cơ mật chẳng hé môi."
  },
  {
   "Tên": "Khéo kết giao phu xe",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Nhiều người quen ở hãng xe phường thuyền và dịch trạm, lên đường chở hàng nhanh chóng lại đỡ lo",
   "Hiệu_quả": "Khi thuê xe ngựa, bao trọn toa riêng tàu hoả hồn đạo hoặc ký gửi vật tư khoáng sản số lượng lớn, luôn có thể tìm được phu xe thuyền gia đáng tin già dặn, thời gian lộ trình rút ngắn hai phần và cực ít khi gặp phải xe dù bắt khách hay nửa đường ép giá chém tiền.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Xe ngựa quen đường thông nam bắc, ngàn dặm quan sơn một ngày về."
  },
  {
   "Tên": "Khổ tu không ngừng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Chịu được tịch mịch mười năm đèn sách, ngày qua ngày mài giũa công phu căn bản",
   "Hiệu_quả": "Vung búa khô khan lặp lại, minh tưởng, thể lực gánh nặng cùng rèn luyện độ thuần thục hồn kỹ tuyệt không qua loa chểnh mảng, tích luỹ lâu dài nền tảng hồn lực vững chắc hơn hai phần so với thiên kiêu nông nổi cùng cấp, cực ít xuất hiện cảnh giới hư phù.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Mười năm như một khổ luyện tuyệt học cơ bản cho đến khi đạt cảnh giới hoá cảnh",
    "Tên_sau_tấn_giai": "Thiên Đạo Thù Cần",
    "Hiệu_quả_sau_tấn_giai": "Chiêu thức cơ bản mộc mạc nhất trong tay cũng mang uy lực khai sơn liệt thạch, mỗi lần đột phá đại cảnh giới đều tích luỹ dày dặn bộc phát không chút bình cảnh cản trở."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Hạ luyện tam phục đông luyện cửu, nước chảy đá mòn tự thành mương."
  },
  {
   "Tên": "Khéo nhận tuấn mã",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Hiểu đạo xem ngựa thuần thú, thuần dưỡng thú cưỡi đi lại và chiến sủng dễ như trở bàn tay",
   "Hiệu_quả": "Khi tuyển chọn tuấn mã, giác lân mã, toạ kỵ hồn thú biết bay ánh mắt cực chuẩn, ngự thú cưỡi xung phong vững vàng mau lẹ; chăm sóc chiến thú đồng hành hồi phục nhanh hơn, đường xa bươn chải chưa từng đứt gánh giữa đường.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Độc lập hàng phục và thuần hoá một đầu dị thú hung hãn vạn năm làm toạ kỵ trung thành",
    "Tên_sau_tấn_giai": "Ngự Thú Lương Sư",
    "Hiệu_quả_sau_tấn_giai": "Cưỡi thú tác chiến người và thú tiến thoái hợp nhất, linh trí cùng thể lực của thú cưỡi theo sự ôn dưỡng của chủ nhân mà không ngừng tinh tiến, bôn ba vạn dặm như đi trên đất bằng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thú huyết dụ săn"
   ],
   "Phong_vị": "Tuệ nhãn nhận ra chân vạn dặm, vung roi đạp khắp cõi hồng trần."
  },
  {
   "Tên": "Mây nhàn Thần giới",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Không màng tranh giành bè phái thần quyền, giữa cuộc chính tranh chư thần thường có thể siêu nhiên tránh hoạ",
   "Hiệu_quả": "Trong ma sát giữa các phe phái như phái bảo thủ và phái mở rộng tại Thần giới mà không chuốc lấy oán ghét của đôi bên, có thể tự do ra vào các thần vực công khai để thăm bạn thưởng trà; khi gặp phải chính biến phong toả thường vì không tạo cảm giác đe doạ mà tránh được đợt thanh trừng trọng điểm đầu tiên.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy thân phận người điều đình trung lập thúc đẩy Chủ Thần hai phái bắt tay giảng hoà cùng chống ngoại nhục",
    "Tên_sau_tấn_giai": "Tiêu Dao Thượng Thần",
    "Hiệu_quả_sau_tấn_giai": "Chư thần đều nể ba phần thanh tịnh, vừa hưởng thụ cung phụng hậu hĩnh của Thần giới, vừa không vướng xiềng xích công vụ nặng nề, thanh tu ngộ đạo ung dung tự tại."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng nộ công địch"
   ],
   "Phong_vị": "Chẳng màng điện ngọc tranh cao thấp, nằm ngắm mây trôi tự tại nhàn."
  },
  {
   "Tên": "Linh giác tuần sơn",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Nhạy cảm với mùi lạ và hàn khí kim loại trong lãnh địa, né tránh đội săn hồn từ sớm",
   "Hiệu_quả": "Trong vòng ba dặm nếu có tiểu đội nhân loại mang theo vũ khí sắt thép hồn đạo khí bước vào lãnh địa, chóp mũi cùng lông tơ liền dấy lên cảm giác nhói nhẹ cảnh giác, có thể ung dung chọn ẩn nấp quan sát hoặc chuyển dời trước, hiếm khi bị vây công đánh lén trong lúc ngủ say.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào linh giác mười lần đùa bỡn hoặc phục kích ngược những kẻ săn hồn tiến sâu vào khu rừng",
    "Tên_sau_tấn_giai": "Hộ Lâm Linh Vệ",
    "Hiệu_quả_sau_tấn_giai": "Nhạy bén tương tự với bột phấn bẫy rập cùng sóng hồn đạo dò xét trên tầm cao, mọi biến động trong toàn bộ thung lũng cư ngụ đều nằm trong tầm kiểm soát."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Mùi tanh chưa tới gió đà báo, sớm ẩn rừng sâu trăm trượng mây."
  },
  {
   "Tên": "Duyên với đồng môn sư huynh",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Mới vào sư môn liền được lòng sư huynh sư tỷ, luận bàn chỉ chiêu dốc hết túi truyền dạy",
   "Hiệu_quả": "Sau khi bái nhập học viện, tông môn hoặc phường rèn, các sư huynh sư tỷ khoá trên sẵn lòng ra mặt gánh hoạ thay nhân vật chính, chia sẻ sổ tay lịch lãm và trang bị tốt đào thải, giai đoạn tân thủ chuyển tiếp êm đẹp thuận buồm xuôi gió.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Sau khi trưởng thành quay lại che chở sư đệ sư muội, gánh vác rạng danh môn phái",
    "Tên_sau_tấn_giai": "Nhất Môn Khôi Thủ",
    "Hiệu_quả_sau_tấn_giai": "Đồng môn trên dưới một lời hô trăm kẻ ứng, mạng lưới quan hệ sư môn trải khắp các giới quân chính thương học, đi tới đâu cũng có sư huynh đệ nhà mình tiếp ứng giúp đỡ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Thiên Sát Cô Tinh"
   ],
   "Phong_vị": "Mới nhập môn thôi người đều mến, huynh trao kiếm quý tỷ tặng y."
  },
  {
   "Tên": "Khéo giấu của riêng",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thỏ khôn ba hang quen chừa đường lui, gặp nạn bị bắt cũng giữ được con bài tẩy cốt lõi",
   "Hiệu_quả": "Tập thói quen giấu đan dược giữ mạng quan trọng, hồn đạo khí chứa đồ dự phòng và lộ phí vào nơi kín đáo hoặc lớp lót áp thân; dù bất cẩn thảm bại bị lục soát thân thể hoặc thất lạc hành lý, vẫn luôn có một hai con bài cứu mạng lọt lưới giữ lại giúp ngóc đầu dậy lần nữa.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào con bài tẩy cuối cùng giấu kín để lật kèo thoát khốn khỏi ngục tù tuyệt cảnh",
    "Tên_sau_tấn_giai": "Càn Khôn Ám Đại",
    "Hiệu_quả_sau_tấn_giai": "Thủ pháp giấu đồ bí ẩn gần như gấp xếp không gian, trừ phi là cấp Siêu Thần xé vụn từng tấc áo thì tuyệt đối khó lòng lục soát ra kỳ trân hộ thân và sát khí cứu mạng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Túi ngoài dẫu rỗng xin đừng cười, đáy ủng còn giấu đan cứu mạng."
  },
  {
   "Tên": "Hơi thở dài sâu",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Dung tích phổi kinh người thở ra hít vào cực chậm, chịu đựng tốt môi trường thiếu dưỡng khí vùng cao và khói độc",
   "Hiệu_quả": "Một ngụm chân khí có thể chống đỡ trong tuần trà không cần đổi, ung dung không rối khi leo đỉnh tuyết vạn trượng, băng qua biển lửa mù mịt hoặc gặp phải hồn kỹ khống chế dạng gây ngạt thở, hành quân gấp đường dài hơi thở vẫn bình ổn không loạn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hoàn thành một lần sinh tử chém giết vượt quá giới hạn tại nơi không trung loãng khí hoặc tuyệt cảnh nước sâu",
    "Tên_sau_tấn_giai": "Thai Tức Nội Liễm",
    "Hiệu_quả_sau_tấn_giai": "Bật nội hô hấp gần như không cần mượn không khí bên ngoài, sương độc khói mê cùng việc phơi nhiễm ngắn hạn trong chân không đều khó lòng làm tổn thương mảy may."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Một hơi dài dằng dặc tựa quy hạc, núi cao vạn dặm dạo bước trèo."
  },
  {
   "Tên": "Thẩm thời đo thế",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Nắm bắt chừng mực tiến thoái cực chuẩn, thấy thế không ổn rút lui dứt khoát quyết không gượng chống",
   "Hiệu_quả": "Trong giao phong hoặc thám hiểm một khi phát giác địch ta chênh lệch hoặc ngầm phục sát cơ, có thể lập tức buông bỏ hư vinh quyết đoán cắt lỗ rút lui, hiếm khi vì cậy nhất thời tức khí mà đưa tiểu đội vào ngõ cụt toàn quân bị diệt.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ba lần dự đoán chuẩn xác đại thế sụp đổ, kịp thời rút lui bảo toàn toàn bộ nguyên khí",
    "Tên_sau_tấn_giai": "Minh Triết Tri Cơ",
    "Hiệu_quả_sau_tấn_giai": "Thuận gió mở rộng chiến quả, nghịch gió biết giữ núi xanh, giữa cuộc sống mái đẫm máu của quần hùng thời loạn thế luôn có thể chọn đúng thời điểm đứng phe để mỉm cười đến cuối cùng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Cuồng chiến huyết nộ"
   ],
   "Phong_vị": "Giữ được núi xanh tươi sắc biếc, năm sau lại hướng núi cọp đi."
  },
  {
   "Tên": "Móng sắc phá giáp",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Móng vuốt xương cốt sắc bén cứng cỏi, áp sát xé toạc giáp nhẹ khiên chắn mang tính xuyên thấu cao",
   "Hiệu_quả": "Khi thú võ hồn bám thân hoặc hồn thú bản thể vồ kích, lực xé rách của móng vuốt tăng thêm 20%, có thêm hiệu quả phá huỷ đối với giáp da, khiên sắt và khiên mây thực vật; leo vách đào hang cũng nhanh như xẻng bén.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào đôi móng vuốt sắc bén xé nát trực diện mai rùa đáng tự hào của Hồn Sư hệ phòng ngự cấp cao",
    "Tên_sau_tấn_giai": "Liệt Kim Thần Trảo",
    "Hiệu_quả_sau_tấn_giai": "Móng loé ba thước hàn phong, hộ cụ Thiên Đoán Linh Đoán thông thường chỉ một trảo là nứt, cận chiến giáp lá cà hung uy bức người."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Mười ngón vuốt cong lạnh tựa sắt, nứt đá xé vàng chỉ một trảo."
  },
  {
   "Tên": "Vi quang trị liệu",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Huyết mạch mang theo một tia ấm áp dịu dàng, vết thương nhẹ va quẹt và thấu chi hồn lực hồi phục nhanh",
   "Hiệu_quả": "Trong cơ thể lưu chuyển khí cơ ôn dưỡng yếu ớt, vết thương ngoài da do luận võ hằng ngày nửa ngày là đóng vảy rụng đi, truyền ra một luồng hồn lực có thể giúp đồng đội xoa dịu đau nhói kinh mạch và hàn độc nhẹ, rất được đồng đội hoan nghênh.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hấp thu kỳ trân cấp cao thuộc tính sinh mệnh hoặc quang minh để khuếch đại bản nguyên ôn dưỡng trong cơ thể",
    "Tên_sau_tấn_giai": "Noãn Dương Sinh Cơ Mạch",
    "Hiệu_quả_sau_tấn_giai": "Khả năng tự lành tăng vọt mạnh mẽ, vết thương đâm xuyên không chí mạng cũng có thể nhanh chóng cầm máu khép miệng, khả năng hồi phục trong tác chiến kéo dài vượt xa người thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thân tàn chết yểu"
   ],
   "Phong_vị": "Lòng bàn tay điểm chút nắng xuân ấm, hoá hết vết sương phục lại dung nhan."
  },
  {
   "Tên": "Thông hành đường quan",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Giấy tờ lộ dẫn đầy đủ đúng quy định, qua ải vào thành hiếm khi bị quan thuế thị vệ cố ý gây khó dễ",
   "Hiệu_quả": "Khi ra vào ải biên giới của hai đại đế quốc, phân điện Võ Hồn, trạm kiểm an Liên Bang hoặc hải quan hành tinh hành chính, tra xét thông quan vô cùng thuận lợi; giải quyết thủ tục hộ tịch, khai báo tước huân cùng thông quan thương đội với hiệu suất cực cao.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài",
    "Chúng nộ công địch"
   ],
   "Phong_vị": "Bên hông đeo ngọc ấn thông quan, ải hiểm bắc nam thảy mở đường."
  },
  {
   "Tên": "Cát tinh săn hoàn",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Vào rừng săn hồn vận may khá thuận, dễ gặp hồn thú đơn độc hợp thuộc tính",
   "Hiệu_quả": "Mỗi khi tu vi kẹt ở bình cảnh cấp mười tiến vào rừng rậm hoặc Thăng Linh Đài tìm kiếm hồn hoàn, thường không cần chật vật chịu đựng nhiều tuần là có thể tình cờ gặp được mục tiêu thích hợp có thuộc tính phù hợp, số năm sát trần chịu đựng, ít khi đụng phải bầy thú không liên quan quấy nhiễu.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Bốn hoàn liên tiếp đều săn được hồn thú cực phẩm phù hợp và không một lần thất bại",
    "Tên_sau_tấn_giai": "Thiên Tứ Giai Hoàn",
    "Hiệu_quả_sau_tấn_giai": "Mỗi lần sắp phá cảnh ắt có cơ duyên hồn thú cực phẩm hoặc hồn linh độ phù hợp cao chủ động lao vào tầm mắt, hồn kỹ sinh ra đều là lựa chọn hàng đầu cùng hệ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Đạp mòn giày sắt tìm chẳng thấy, vừa mới vào rừng thú tự sang."
  },
  {
   "Tên": "Hạ bàn vững chãi",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Eo ngựa hợp nhất tấn công cực vững, đỡ trực diện va đụng khó bị lảo đảo ngã gục",
   "Hiệu_quả": "Từ nhỏ tấn công đã vững chắc, khi chịu sóng gió xóc nảy, chấn kích của búa nặng hoặc sóng khí hất tung thì trọng tâm cực vững; khi vung binh khí nặng hoặc bắn pháo hồn đạo có độ giật nặng thì bất động như núi, độ chuẩn xác không hề loạn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đứng vững không lùi giữa tâm sóng xung kích cuồng bạo và hoàn thành phản kích chuẩn xác",
    "Tên_sau_tấn_giai": "Bàn Thạch Tấn Công",
    "Hiệu_quả_sau_tấn_giai": "Hạ bàn vững như cọc sắt bén rễ, hồn kỹ đẩy lùi và lôi kéo hút giật cùng giai khó lay chuyển mảy may, cận chiến phát lực cương mãnh kình lực thống nhất."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Mặc cho gió lộng lay cây lớn, hai chân tựa đinh cắm đỉnh ngàn."
  },
  {
   "Tên": "Ghi thù khắc cốt",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chịu thiệt bị ám toán ghi tạc trong lòng, tái chiến cựu địch chiêu chiêu đều nhắm thẳng chỗ đau của đối phương",
   "Hiệu_quả": "Phàm là từng chịu thiệt thòi hoặc chịu nhục trước đối thủ nào đó, khi tái đấu sự tập trung cùng chiến ý tăng lên rõ rệt, có thể găm chặt vết thương cũ hoặc thói quen sơ hở mà đối phương lộ ra lần trước để đánh mạnh, trận chiến phục thù phát huy vượt bậc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nếm mật nằm gai chính diện đường đường chính chính đánh bại cường địch từng đả thương nặng bản thân",
    "Tên_sau_tấn_giai": "Có Thù Tất Báo",
    "Hiệu_quả_sau_tấn_giai": "Đối mặt túc địch và những kẻ từng khinh nhục phe mình thì khí thế áp bức bùng nổ, sau khi rửa sạch nỗi nhục xưa thì đạo tâm thông suốt, tu vi theo đó tinh tiến."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Hôm nay tặng người ba thước tuyết, năm khác tất báo một kiếm hàn."
  },
  {
   "Tên": "Đãi vàng chợ phiên",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thích dạo sạp hàng đồ cũ quán tạp hoá, thỉnh thoảng có thể dùng tiền đồng đãi được đồ thật",
   "Hiệu_quả": "Khi dạo quanh phố đồ cũ trong thành, quầy vỉa hè chợ săn hồn hoặc khu giao dịch đồ cũ học viện, thường có thể bới từ đống đồng nát ra linh thảo khô có số năm kha khá, trận bàn tàn khuyết hoặc hồn đạo khí nhỏ thực dụng do tiền nhân đánh rơi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ở đống tạp hoá vỉa hè nhặt được món hời đãi ra một trọng bảo phủ bụi giá trị liên thành",
    "Tên_sau_tấn_giai": "Tuệ Nhãn Thập Di",
    "Hiệu_quả_sau_tấn_giai": "Nảy sinh lực kéo trực giác yếu ớt với mọi bảo vật thật sự bị phủ bụi, đi ngang qua tiệm nhỏ không bắt mắt cũng thường bắt gặp món đồ quý hiếm người khác bỏ lỡ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân",
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Đồng nát sắt vụn vun ba thước, lại có ánh châu hé rọi ngoài."
  },
  {
   "Tên": "Thấu hiểu lòng người",
   "Phẩm_giai": "Hoàng",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Biết nhìn sắc mặt ôn hoà chu đáo, xoa dịu đồng đội nản lòng rất có ngón nghề",
   "Hiệu_quả": "Trong trò chuyện luôn có thể nhạy bén lưu tâm đến nỗi niềm cảm xúc của đối phương, cực kỳ dễ dàng hoá giải xích mích cãi vã giữa các đồng đội; khi bạn đồng hành gặp thảm bại hoặc tâm kết bế tắc, qua lời khuyên giải của nhân vật chính thường có thể lấy lại lòng tin bước ra khỏi bóng tối.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Vài lời ấm áp tựa gió xuân, thổi tan mày chau trăm mối sầu."
  },
  {
   "Tên": "Bước chân thoăn thoắt",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chân khoẻ không bị phồng rộp, ngày đi trăm dặm đường núi vẫn cứ nhanh nhẹn",
   "Hiệu_quả": "Khi đi bộ vượt núi băng đèo, xuyên qua rừng rậm hoặc chạy việc trong thành thì dưới chân sinh gió, tiết kiệm sức lực hơn 20% so với đồng giai thông thường; giày tất không dễ rách mòn, đuổi theo xe ngựa hoặc chạy trốn tránh hoạ luôn có thể nhanh hơn nửa nhịp.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đi bộ hành quân gấp ngàn dặm kịp giờ đưa thư khẩn cứu mạng hoặc chi viện",
    "Tên_sau_tấn_giai": "Thần Hành Kiện Bộ",
    "Hiệu_quả_sau_tấn_giai": "Tốc độ bôn ba đường dài sánh ngang tuấn mã, đường núi gồ ghề lầy lội như đi trên đất bằng, thể lực dẻo dai dài lâu không thua hảo thủ mẫn công."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Giày cỏ đạp tan nghìn núi tuyết, vẫn bước thoăn thoắt qua trường đình."
  },
  {
   "Tên": "Giấc ngủ ngọt ngào",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chạm gối liền ngủ ít gặp ác mộng, ngủ ngắn hai canh giờ liền hồi phục tràn trề",
   "Hiệu_quả": "Bất kể trước trận căng thẳng hay màn trời chiếu đất trên tảng đá nhánh cây đều có thể nhanh chóng ngủ say, chất lượng giấc ngủ cực cao, chợp mắt chốc lát là có thể quét sạch mệt mỏi tinh thần; trò vặt hù doạ hay ác mộng thông thường khó lòng quấy nhiễu giấc mộng lành.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Ngủ say giữa quãng nghỉ của đại chiến để dưỡng đủ tinh thần đỉnh phong, một đòn khắc địch chế thắng",
    "Tên_sau_tấn_giai": "Hàm Miên Dưỡng Thần",
    "Hiệu_quả_sau_tấn_giai": "Trong giấc ngủ sâu thức hải tự động chậm rãi ôn dưỡng hồi phục tiêu hao tinh thần, tỉnh dậy thần thanh khí sảng, phản ứng nhạy bén lạ thường."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tâm ma phệ hồn"
   ],
   "Phong_vị": "Sấm sét ngoài trướng màng chi tới, một giấc mộng lành đến bình minh."
  },
  {
   "Tên": "Biết cỏ hái nấm",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Nhận biết nấm quả thảo dược thường gặp nơi rừng núi, ngủ ngoài hoang dã chẳng lo thiếu thức ăn tươi và thuốc trị thương",
   "Hiệu_quả": "Chui vào rừng núi bình thường nửa canh giờ là có thể hái về một nắm nấm tươi quả dại không độc cùng thảo dược cầm máu, vừa có thể cải thiện bữa ăn nơi dã ngoại, vừa tiết kiệm được những đồng hồn tệ đồng bạc vụn vặt khi mua kim sang dược cấp thấp hằng ngày.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nếm thử trăm cỏ biên soạn ra một cuốn đồ phổ nhận biết linh thực sơn dã thực dụng",
    "Tên_sau_tấn_giai": "Thải Dược Sơn Khách",
    "Hiệu_quả_sau_tấn_giai": "Thâm nhập đại sâm lâm luôn có thể thuận tay hái được dược liệu thực dụng trăm năm tuổi, tuyệt đối không chạm nhầm dây leo hay nấm độc, tiếp tế hoang dã tự cấp tự túc."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Gùi trúc nghiêng vai vào núi biếc, nấm tùng cầm máu một giỏ đầy."
  },
  {
   "Tên": "Giọng nói sang sảng",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Nói năng rõ ràng sức xuyên thấu mạnh, giữa phố xá ồn ào hay chiến trường hô vang chữ chữ lọt tai",
   "Hiệu_quả": "Khi hô hào cảnh báo ở hồn đấu trường ồn ào, boong tàu lộng gió hay rừng cây hỗn chiến, đồng đội cách xa trăm bước vẫn nghe rõ mồn một; khi lên đài diễn thuyết hay khiêu chiến quát hỏi đều trung khí mười phần, vô cùng uy thế.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Chưa thấy người đâu tiếng đã tới, vang rền xuyên mây trăm bước nghe."
  },
  {
   "Tên": "Kim chỉ vá may",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khéo tay may vá áo giáp đồ da, võ phục áo choàng rách hỏng chớp mắt vá lại chỉnh tề",
   "Hiệu_quả": "Đồng phục trường, giáp da, hành lý hoặc lều bạt bị rách do kịch chiến qua bàn tay khéo léo vá lại chắc chắn gọn gàng, lại càng biết khâu ngầm miếng sắt da mềm ở vạt áo để gia cố, giúp y phục mang theo chỉnh tề tươm tất lại tăng thêm một phần chống trầy xước chống mài mòn.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tự tay dùng gân da hồn thú cao giai may một bộ hộ cụ nội giáp tinh xảo",
    "Tên_sau_tấn_giai": "Khéo Tay Dệt May",
    "Hiệu_quả_sau_tấn_giai": "Nhuyễn giáp da thú tự may nhẹ nhàng ôm sát mà độ dẻo dai kinh người, có thể giảm xóc hữu hiệu trước nhát chém vũ khí sắc bén và dư ba nguyên tố cùng giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Đường kim dày đặc giấu dai bền, áo cũ vá xong lại xuất chinh."
  },
  {
   "Tên": "Thạo câu cá tôm",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Buông cần bên nước chẳng bao giờ về tay không, vừa tĩnh tâm dưỡng tính vừa thu hoạch thuỷ sản tươi ngon",
   "Hiệu_quả": "Hễ gặp khe suối hồ biển vung cần câu cá, chẳng bao lâu liền có tôm cá béo ngậy thậm chí hồn thú thuỷ sinh cấp thấp cắn câu; quá trình câu cá càng có thể tự nhiên xoa dịu sát khí nôn nóng, thi thoảng còn câu được vật nhỏ chìm dưới đáy bị bỏ quên.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Thành công câu được một con kỳ thú thuỷ sinh quý hiếm hoặc tráp bí mật dưới tàu đắm ở hồ lớn biển sâu",
    "Tên_sau_tấn_giai": "Khách Câu Độc Hành Sông Lạnh",
    "Hiệu_quả_sau_tấn_giai": "Một cần trong tay tâm thần nhập định như lão tăng, không chỉ thường xuyên thu hoạch kỳ trân hiếm gặp dưới biển, sự kiên nhẫn tột cùng rèn luyện được càng giúp nắm bắt cơ hội trong thực chiến cực chuẩn xác."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Nón lá xanh biếc, áo tơi xanh ngắt, một cần câu lên trọn giỏ tươi."
  },
  {
   "Tên": "Trí nhớ cực tốt",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mặt người từng gặp và tên từng nghe đều ghi nhớ không quên, hiếm khi nhận nhầm thất lễ",
   "Hiệu_quả": "Dù chỉ mới gặp mặt một lần, chấp sự, thương nhân hay đặc trưng hồn kỹ của đối thủ đều nhớ chuẩn không sai một ly; học thuộc đồ giám hồn thú dày cộp, sách giáo khoa lý luận cùng điều lệ quân quy phức tạp chỉ cần xem một lượt là thuộc làu, thi cử sát hạch chắc chắn đạt điểm cao.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Đọc thuộc lòng phục dựng lại một bộ điển tịch đồ sộ hoặc toàn cảnh công trình phức tạp sắp bị huỷ diệt",
    "Tên_sau_tấn_giai": "Đọc Qua Liền Nhớ",
    "Hiệu_quả_sau_tấn_giai": "Thức hải như một kho sách sống, bất kỳ trận đồ, khẩu quyết và chi tiết diện mạo nào lướt qua đều có thể gọi ra bất cứ lúc nào để rà soát từng khung hình."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần thức phủ bụi"
   ],
   "Phong_vị": "Ngàn người một mặt lướt qua vai, cách năm gặp lại vẫn gọi tên."
  },
  {
   "Tên": "Nhóm lửa dựng trại",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trời mưa gió vẫn có thể gom củi khô nhóm lửa bập bùng, chọn chỗ hạ trại vừa chắn gió vừa chống côn trùng",
   "Hiệu_quả": "Khi cắm trại dã ngoại luôn chọn được địa hình tốt khuất gió khô ráo, không thu hút rắn rết chuột bọ, trong rừng ẩm ướt mưa tuyết cũng có thể nhanh chóng nhóm lên đống lửa ấm không khói để sấy áo nướng thịt, khiến toàn đội nghỉ ngơi hồi phục ban đêm cực kỳ thoải mái.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựng lên doanh trại vững chắc trong bão tuyết cực đoan hoặc tuyệt địa đầm lầy độc bảo vệ toàn đội chu toàn",
    "Tên_sau_tấn_giai": "Chủ Doanh Trại Hoang Dã",
    "Hiệu_quả_sau_tấn_giai": "Chuông dây cảnh giới đơn giản tuỳ tay bố trí quanh mép trại chuẩn xác đáng tin, hơi ấm lửa trại giúp toàn đội tăng nhanh hai phần tốc độ hồi phục hồn lực suốt đêm."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Củi ướt gom thành ngọn lửa cao ba thước, trong núi gió tuyết ngỡ như nhà."
  },
  {
   "Tên": "Có duyên với trẻ nhỏ",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Trẻ nhỏ trong thôn trấn gặp thấy thân thiện không sợ hãi, thường từ lời trẻ thơ mà nghe ngóng được tin chuẩn xác",
   "Hiệu_quả": "Mới đến thôn làng xa lạ hay phố phường ngõ hẻm, vài viên kẹo là có thể hoà mình cùng lũ trẻ con nơi đó; con nít không biết nói dối phòng bị, thường tuỳ miệng kể ra hành tung của gương mặt lạ trong thành, chuyện kỳ quái ở nhà hoang cùng nhiều thực tình bí mật.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Trẻ thơ đầu ngõ níu áo cười, trong tiếng ngựa trúc tỏ chân tình."
  },
  {
   "Tên": "Thạo huýt sáo",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Tiếng sáo trong trẻo biến hoá, dùng làm ám hiệu liên lạc trong rừng hay gọi thú cưng cực kỳ tiện tay",
   "Hiệu_quả": "Có thể bắt chước tiếng chim hót côn trùng kêu sống động như thật để làm ám hiệu liên lạc bí mật cho tiểu đội, cách hai ngọn núi truyền tin không làm kẻ địch nghi ngờ; gọi thú cưỡi, chiến sủng hoặc dẫn dụ thú canh gác cấp thấp rời đi rất có tác dụng.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ còi ám hiệu giả tiếng chim mà điều động đồng đội hoàn thành màn hợp vây tuyệt diệu ngay dưới mí mắt cường địch",
    "Tên_sau_tấn_giai": "Còi Truyền Âm Bách Điểu",
    "Hiệu_quả_sau_tấn_giai": "Tiếng còi hoà vào một tia dao động tinh thần, chỉ có đồng đội cùng hồn linh được chỉ định mới nghe rõ lọt tai, người ngoài nghe vào chẳng qua chỉ là tiếng gió thông thường trong rừng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Khẽ chuyển làn thanh âm nơi khoé môi, tựa chim hoàng oanh hót rặng liễu biếc."
  },
  {
   "Tên": "Lông da bóng mượt",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Lớp vảy lông da óng mượt sạch sẽ không dính bùn đất, dáng vẻ bắt mắt khiến người yêu thích",
   "Hiệu_quả": "Đi qua đầm lầy rừng rậm vẫn giữ toàn thân sáng bóng đẹp đẽ, không thu hút sâu độc ký sinh; khi cầu ngẫu cùng tộc, bái kiến thú vương cao giai hoặc tiếp xúc thân thiện với nhân loại làm sủng vật thuỵ thú hồn linh, độ hảo cảm lúc mới gặp tự nhiên cao hơn một bậc.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tu vi bước vào vạn năm khiến lớp lông da vảy vũ toả ra bảo quang linh vận",
    "Tên_sau_tấn_giai": "Gấm Lông Linh Thú",
    "Hiệu_quả_sau_tấn_giai": "Bộ lông mềm mượt ẩn giấu hiệu quả trượt hoá giải kình lực, vuốt sắc bình thường cào xé cực dễ bị trượt chệch đi, vừa đẹp mắt vừa thực dụng hộ thân."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Nhảy khỏi đầm bùn bụi không vướng, một thân sương tuyết rọi triêu dương."
  },
  {
   "Tên": "Tập tính trữ thức ăn",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thích giấu linh quả trong hốc cây khe đá ở lãnh địa, lúc đói kém dưỡng thương không lo thiếu lương thực",
   "Hiệu_quả": "Ngày thường tìm được quả mọng, rễ thuốc hay tinh thạch dư thừa luôn thuận móng chôn giấu trong vài hốc cây bí mật; mỗi khi mùa đông khan hiếm, trọng thương bất tiện săn bắt hay chiêu đãi đồng bạn, bới kho dự trữ cũ ra luôn có tiếp tế kinh ngạc bất ngờ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Linh quả chôn giấu trải qua năm tháng lên men lột xác thành rượu ngon kỳ trân nhiều năm tuổi",
    "Tên_sau_tấn_giai": "Chủ Hầm Rượu Khỉ",
    "Hiệu_quả_sau_tấn_giai": "Rượu mật hốc cây hương quả nồng đượm, đại bổ hồn lực khí huyết, lấy ra một bình đủ khiến hồn thú cao giai và Phong Hào Đấu La nhân loại thèm nhỏ dãi."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Thu về ngậm quả giấu cây sâu, tuyết phủ núi hoang vẫn có lương."
  },
  {
   "Tên": "Thần thị cẩn nghiêm",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thông thạo điển nghi lễ nghi của Thần giới, trực gác thần điện và truyền tuyên pháp chỉ chưa từng sai sót",
   "Hiệu_quả": "Khi làm nhiệm vụ trước điện uỷ ban, đài tiếp dẫn hay toà chủ thần ứng đối đúng mực, rất hợp quy củ thể thống của chư thần, không dễ vô cớ chọc giận nguyên tội thần tính tình cổ quái hay chủ thần cao giai, sát hạch thần chức quanh năm ưu lương.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chu toàn tổ chức một buổi thịnh hội chư thần hoặc nghi lễ hội minh liên Thần giới",
    "Tên_sau_tấn_giai": "Điển Nghi Quan Thần Đình",
    "Hiệu_quả_sau_tấn_giai": "Tường tận kiêng kỵ cùng nguồn gốc của Thần Vương các giới, khi đi sứ liên lạc các đại thần vực đều nhận được lễ ngộ, hoà giải ma sát vụn vặt dễ như trở bàn tay."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Bậc mây thềm ngọc dáng đi ngay, kính lễ chư thiên chẳng hèn kiêu."
  },
  {
   "Tên": "Nhặt sao biển mây",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Dạo bước bên rìa biển mây Thần giới, đôi khi nhặt được tinh thể niệm lực ngưng kết vụn vỡ",
   "Hiệu_quả": "Khi rảnh rỗi tuần du biển mây Thần giới hoặc rìa lồng sáng Định Thần Trận, thường có thể thuận tay nhặt được tinh thạch niệm lực thuần khiết kích cỡ nhỏ ngưng kết tiêu tán cùng tinh thần sa, tích tiểu thành đại có thể dùng để ôn dưỡng thần trang khí vật bên người hàng ngày.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhặt được một khối thần tinh hỗn độn độ thuần khiết cao hiếm gặp ở rìa dòng chảy hỗn loạn thời không",
    "Tên_sau_tấn_giai": "Khách Hái Sao Nhặt Báu",
    "Hiệu_quả_sau_tấn_giai": "Cảm ứng nhạy bén với kỳ vật trôi nổi trong tinh hải, thường có thể vớt được thần tài luyện khí quý giá trong dải bụi vũ trụ hoang vu tĩnh mịch."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Nhàn bộ tầng mây đưa tay vốc, vài điểm sao rơi rớt vạt sam."
  },
  {
   "Tên": "Thạo nấu cháo thuốc",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Lửa nhỏ ninh nhừ canh cháo gạo thuốc cực bổ tỳ vị, thích hợp nhất để tẩm bổ lúc mới khỏi bệnh",
   "Hiệu_quả": "Dùng ngũ cốc bình thường kết hợp thảo dược ôn hoà nấu cháo nóng mềm xốp dễ tiêu hoá, đồng đội trọng thương mất máu, vượt hạn hấp thụ hồn hoàn suy yếu hay say sóng nôn mửa uống một bát là có thể ấm bụng định thần, đẩy nhanh hồi phục nguyên khí.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nghiên cứu ra vài phương thuốc thực dưỡng linh mễ tuỷ xương hồn thú độc môn",
    "Tên_sau_tấn_giai": "Thiện Sư Ôn Dưỡng",
    "Hiệu_quả_sau_tấn_giai": "Dùng cháo thuốc điều dưỡng lâu dài có thể khiến toàn đội khí huyết dồi dào, tỳ vị khoẻ mạnh, tốc độ hồi phục sau khi tiêu hao khổ tu vượt trội người khác."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Lửa nhỏ ninh chậm gạo canh ba, một bát cháo ấm hơn sâm thang."
  },
  {
   "Tên": "Phát âm tròn vành rõ chữ",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thông thạo phương ngôn, quan thoại và giọng quý tộc các nước, bôn ba xứ người không lộ vẻ xa lạ",
   "Hiệu_quả": "Bất kể đi tới thành trì biên cảnh Thiên Đấu, Tinh La, Nhật Nguyệt hay Đấu Linh hải ngoại và hành tinh thuộc địa ngoại lai, hai ba ngày liền có thể học được khẩu âm chuẩn bản địa hoà nhập nơi đó, không dễ bị coi là cừu béo ngoại hương để chặt chém hay bài xích.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tinh thông ngôn ngữ nhiều nước nhiều tộc thậm chí tiếng Long Mã dị tinh để đảm nhiệm chức đệ nhất thông dịch viên",
    "Tên_sau_tấn_giai": "Cửu Châu Thông Dịch Quan",
    "Hiệu_quả_sau_tấn_giai": "Bắt chước giọng vùng nào cũng sống động như thật, khi tiềm phục ở dị vực hoặc chủ trì hội đàm bí mật liên tộc không hề có sơ hở rào cản ngôn ngữ."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Nhập gia tuỳ tục đổi giọng quê, bốn bể gặp người như bạn cũ."
  },
  {
   "Tên": "Tay vững thạo bắn",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Nâng nỏ cầm súng cánh tay không run, Gia Cát Thần Nỏ và súng tia chuẩn quy cách có độ chuẩn xác cao",
   "Hiệu_quả": "Khi thao tác nỏ cơ quan Đường Môn, súng tia xạ hồn đạo hay pháo cơ giáp trên chiến cơ hai tay cực vững, khống chế lực giật khi bắn liên thanh đúng mực, độ chính xác khi điểm xạ bia di động cự ly trung bình gần cao hơn binh sĩ bình thường hai ba phần.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào vũ khí hồn đạo tầm xa biên chế chính quy bắn tỉa chuẩn xác tiêu diệt nhiều đối thủ cao giai trong thực chiến",
    "Tên_sau_tấn_giai": "Tay Bắn Tỉa Thần Súng",
    "Hiệu_quả_sau_tấn_giai": "Nín thở ngưng thần một đòn tất sát, ngoài ngàn mét cũng có thể bắn trúng chuẩn xác điểm yếu hộ tráo hoặc cửa sổ quan sát của cơ giáp đối phương."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Hơi thở nín nhẹ đôi tay vững, bóp cò một điểm phá hồng tâm."
  },
  {
   "Tên": "Chịu nắng kháng gió",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Dày dạn dãi nắng dầm mưa da dẻ bền bỉ, nắng gắt gô-bi hay gió biển không làm tổn thương da",
   "Hiệu_quả": "Phơi nắng nhiều ngày trên hoang nguyên oi bức, chiến trường đất cháy hay boong thuyền biển nắng gắt cũng không bị say nắng tróc da, môi khô nứt nẻ, thể lực tiêu hao chậm hơn Hồn Sư mềm yếu không ít, thích hợp làm nhiệm vụ gian khổ bên ngoài.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Nắng gắt cát bay ập trước mặt, lưng đồng đứng sừng sững ráng chiều."
  },
  {
   "Tên": "Thạo tính sổ sách",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Tính nhẩm cực nhanh sổ sách rành mạch, quán xuyến kinh phí tiểu đội và thu chi công xưởng không chút sai sót",
   "Hiệu_quả": "Tiền lương qua tay, hao hụt kim loại hiếm cùng chia phần nhiệm vụ tính qua là rõ, quản sự chưởng quầy tuyệt đối khó giở trò trên sổ sách để lừa gạt; khi phụ trách mua sắm hậu cần cho tiểu đội hoặc tông môn có thể tiết kiệm được một phần rưỡi tiền oan.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Chưởng quản đại thương xã hoặc sổ cái tiền trang tông môn khiến tài sản tăng gấp bội",
    "Tên_sau_tấn_giai": "Đại Chưởng Quầy Bàn Tính Sắt",
    "Hiệu_quả_sau_tấn_giai": "Một cái nhìn thấu suốt lỗ hổng tham ô cùng dòng tiền ngầm trong sổ sách khổng lồ, điều phối luân chuyển vật tư của cả toà thành phố đâu ra đấy."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tán Tài Đồng Tử"
   ],
   "Phong_vị": "Hạt tính khẽ gảy lách cách vang, vạn lượng hoàng kim một nét xong."
  },
  {
   "Tên": "Răng sắc bén cứng cáp",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Hàm răng lực cắn mạnh lại cứng cáp chống mòn, gặm xương xé da chẳng tốn chút sức",
   "Hiệu_quả": "Ăn xương thú cứng, mai giáp và rễ củ thuốc già chẳng hề mẻ răng, vắt kiệt dinh dưỡng tuỷ xương; khi cận chiến nhào cắn quần đả hễ cắn chặt tay chân kẻ địch liền cực khó bị đánh bật ra.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Nhờ cắn xé hung hãn trực diện cắn nát trọng giáp hộ thân hoặc khí võ hồn của cường địch",
    "Tên_sau_tấn_giai": "Răng Hung Nghiền Sắt",
    "Hiệu_quả_sau_tấn_giai": "Răng sắc kèm theo ánh hàn mang xuyên thấu phá giáp, một ngụm cắn xuống đủ để làm nứt toác thép tinh luyện ngàn rèn và vảy cứng của hồn thú cao giai."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Răng sắc trắng bệch hàn quang loé, xương sắt gân đồng nhai một thể."
  },
  {
   "Tên": "Cảnh giác đêm hôm",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Ngủ nông vẫn để tâm nghe ngóng, cửa phòng bị cạy khẽ hay ngoài lều có tiếng động lạ lập tức mở mắt",
   "Hiệu_quả": "Lúc trọ tại khách điếm hay nghỉ ngơi nơi hoang dã, hễ trong vòng năm bước có tiếng bước chân lạ, tiếng thổi mê hương hay tiếng rút đao khẽ liền lập tức tỉnh táo nắm binh khí trong tay, tuyệt đối không đến mức mơ màng trong giấc mộng bị người trói gông ám hại.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Kịp thời thức giấc trong đêm đập tan từ ba lần tập kích ban đêm trở lên nhằm vào doanh trại hoặc khách điếm",
    "Tên_sau_tấn_giai": "Gối giáo chờ sáng",
    "Hiệu_quả_sau_tấn_giai": "Trong giấc ngủ, bản năng cơ thể có thể nghiêng mình né mũi tên lén xuyên qua cửa sổ, chớp mắt mở trừng liền bộc phát trọn vẹn mười phần chiến lực phản sát thích khách xâm nhập."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Nhìn như mặc áo ngủ say giấc, đầu ngón tay đã nắm chuôi đao."
  },
  {
   "Tên": "Tiện đường đi nhờ",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Đi xa thường gặp thuyền xe thuận đường hoặc đoàn buôn đồng hành, vừa đỡ tốn sức vừa thêm người tương trợ",
   "Hiệu_quả": "Khi ra khỏi thành lên đường hoặc vượt biển đến nơi xa xôi, thường tình cờ gặp đoàn thương buôn hảo tâm cùng đường, xe đưa đón học viện hoặc chiến hạm tiếp tế quân đội bằng lòng cho đi nhờ một đoạn, vừa tiết kiệm được nhiều lộ phí lại tránh khỏi nỗi cô độc khi độc hành.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vận rủi quấn thân"
   ],
   "Phong_vị": "Quan lộ vẫy tay xe dừng bước, cười hỏi khách quan muốn về đâu."
  },
  {
   "Tên": "Sức bền công độc sinh",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Xuất thân hàn vi chân tay tháo vát, vừa học vừa làm không kiêu ngạo không tự ti khiến sư trưởng thêm tiếc tài",
   "Hiệu_quả": "Khi quét dọn ở học viện, làm phụ việc ở tiệm rèn hay trợ thủ trong phòng thí nghiệm đều làm việc nhanh nhẹn sạch sẽ, không chỉ chắc chắn nhận trợ cấp vừa học vừa làm, mà còn dễ khiến các đại sư kín tiếng thường trú tại học viện hoặc lão thợ rèn âm thầm gật đầu chỉ điểm đôi điều.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Lấy thân phận học sinh vừa học vừa làm xuất thân hàn môn áp đảo con em quyền quý đoạt giải nhất trong đại tỷ thí của học viện",
    "Tên_sau_tấn_giai": "Hàn môn quý tử",
    "Hiệu_quả_sau_tấn_giai": "Phẩm cách kiên cường nhận được sự kính trọng sâu sắc từ tầng lớp cấp cao của học viện, phá lệ mở ra bí tàng cốt lõi của nội viện và trở thành ngọn cờ tinh thần cho học tử hàn môn ngưỡng vọng."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Phong phạm danh môn"
   ],
   "Phong_vị": "Quét sạch trước sân ngàn phiến lá, tranh thủ rèn nên lưỡi kiếm hòm."
  },
  {
   "Tên": "Lông mao chống rét",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Lông tơ dày mịn giữ nhiệt tốt, ngâm mình trong nước đá rũ khô là ấm lại",
   "Hiệu_quả": "Vào mùa đông giá rét lặn xuống sông băng săn mồi hoặc đội bão tuyết tuần sơn, lên bờ khẽ rũ một cái là có thể rũ sạch giọt nước và vụn băng, nhiệt lượng trong cơ thể không tan biến, tỷ lệ sống sót thời ấu thơ ở vùng rừng giá lạnh cực kỳ cao.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hàn độc nhập tuỷ"
   ],
   "Phong_vị": "Rũ sạch một thân đầy gió tuyết, lông tơ ấm vượt áo lông chồn."
  },
  {
   "Tên": "Thạo phân biệt thật giả",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Với đồng bạc giả, bột thuốc kém chất lượng và huy hiệu giả thì mắt tinh tay chuẩn, không mắc mưu lừa vặt",
   "Hiệu_quả": "Cầm lấy kim ngân hồn tệ cân nhắc đôi chút, kề mũi ngửi nhẹ phẩm chất bột thuốc, liền có thể nhận ra tiền giả kẹp chì, thuốc giả trộn bột cùng lệnh bài thông hành ngụy tạo, bôn tẩu giang hồ hiếm khi vấp ngã trước các cạm bẫy lừa gạt thường nhật.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Vạch trần công khai một vụ án lừa đảo thuốc giả bảo vật giả quy mô cực lớn để giành lấy danh tiếng",
    "Tên_sau_tấn_giai": "Tuệ nhãn giám chân",
    "Hiệu_quả_sau_tấn_giai": "Ngay cả mặt nạ dịch dung cao minh cùng hồn đạo khí cấp cao mô phỏng cũng khó thoát khỏi pháp nhãn, thương hội và đồng đạo trước khi đấu giá trọng bảo thường mời nhân vật chính giám định giúp."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Mắt cá sao mong lẫn ngọc châu, chạm tay khẽ sờ rõ thực hư."
  },
  {
   "Tên": "Xóm giềng hoà thuận",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Dừng chân dựng nhà cực kỳ được lòng người, hàng xóm bạn cùng phòng sẵn lòng giúp trông nhà canh gác",
   "Hiệu_quả": "Khi sống kề cận tại thôn xóm, ký túc xá, quân doanh hoặc Thần giới, quan hệ hàng xóm láng giềng hòa thuận; nếu có kẻ lạ mặt lén lút đến nghe ngóng gây hấn, lối xóm bạn cùng phòng luôn đưa mắt báo tin từ trước.",
   "Cái_giá": null,
   "Tấn_giai": null,
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng bạn xa lánh",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Bà con xa không bằng láng giềng gần, trong ngoài hàng rào rộn tiếng cười."
  },
  {
   "Tên": "Leo trèo linh hoạt",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Mười ngón bám giữ chắc khoẻ, trèo cây vượt tường leo vách đá vừa nhanh nhẹn vừa vững vàng",
   "Hiệu_quả": "Khi tay không leo trèo cổ thụ chọc trời, dây xích tường thành hay vách núi dựng đứng, động tác nhanh gọn không trơn trượt, hái linh quả, trứng chim ở nơi cao hay vượt tường lẻn vào sân viện dễ dàng và an toàn hơn người thường rất nhiều.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Tay không leo lên tuyệt bích ngàn trượng hái được kỳ trân hoặc tập kích bất ngờ trại địch trên đỉnh núi",
    "Tên_sau_tấn_giai": "Phi thiềm tẩu bích",
    "Hiệu_quả_sau_tấn_giai": "Vách đá trơn nhẵn cùng các tòa nhà chọc trời cao vút chỉ cần mượn một điểm nhô ra là có thể vọt thẳng lên, truy đuổi và đào tẩu trên địa hình đa chiều tự do tự tại."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Xương tàn gầy guộc"
   ],
   "Phong_vị": "Vượn khỉ toan qua sầu trèo bám, riêng ngươi xoay người đã tới đỉnh."
  },
  {
   "Tên": "Trà đạo tĩnh thần",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Hiểu nhã thú pha trà thưởng trà, một chén trà thanh giúp người tĩnh tâm đàm đạo",
   "Hiệu_quả": "Nước trà thanh đạm tự tay pha nấu toả hương thơm u nhã, khi ngồi đối ẩm thưởng trà cùng tiền bối cao nhân, quý tộc nhã sĩ hoặc bạn hữu Thần giới thì bầu không khí hòa thuận thư thái, sau khi uống có thể xoa dịu đôi chút sự xao động tinh thần sau trận kịch chiến.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Hái hoa lá tiên phẩm chế thành linh trà nhận được sự tán thưởng của một phương bá chủ hoặc Thần Vương",
    "Tên_sau_tấn_giai": "Trà vận thông thiền",
    "Hiệu_quả_sau_tấn_giai": "Một chén linh trà trôi vào cổ họng có thể gột rửa tâm ma tạp niệm, tạm thời gia tăng ngộ tính minh tưởng, trên bàn trà nói cười vui vẻ là có thể hoá giải can qua."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [],
   "Phong_vị": "Bếp trúc nước sôi lửa ửng hồng, nửa chén trà thanh đàm kim cổ."
  },
  {
   "Tên": "Duyên lành nhỏ bé",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tuỳ duyên thi ân không màng báo đáp, ngày sau tình cờ nhận được quả lành bất ngờ hồi đáp",
   "Hiệu_quả": "Trên đường gặp đồ đệ gặp nạn, thú nhỏ bị thương hay dân chúng nghèo khó liền tiện tay giúp đỡ một phen, thường vào vài tháng sau tại cửa ải, bí cảnh hoặc thành trì nào đó bất ngờ nhận được sự đền ơn giúp ích từ người được giúp hoặc trưởng bối của họ.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Một nhân vật nhỏ bé vô tình cứu giúp ngày sau trưởng thành thành cự phách một phương quay lại báo ân",
    "Tên_sau_tấn_giai": "Thiện nhân kết thiện quả",
    "Hiệu_quả_sau_tấn_giai": "Những mối thiện duyên nhỏ bé gieo xuống năm xưa tích tụ thành thế lực, mỗi khi lâm vào cảnh sơn cùng thuỷ kiệt luôn có cố nhân bất ngờ đưa tay tương trợ kéo lên một phen."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng nộ công địch",
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Chở người một chiếc thuyền nan tới, ngày khác xuân triều đón cánh buồm."
  },
  {
   "Tên": "Giọng nói ấm áp",
   "Phẩm_giai": "Bạch",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Chất giọng trong trẻo êm tai đầy sức truyền cảm, ca hát an ủi khiến người như tắm gió xuân",
   "Hiệu_quả": "Trò chuyện thường ngày hoặc khẽ cất tiếng ngân nga khiến người ta buông bỏ phòng bị sinh lòng gần gũi, khi lên đài biểu diễn nghệ thuật, trấn an bá tánh kinh hãi cùng ấu thú xao động mang lại hiệu quả rất tốt, cực kỳ được chào đón trong các dịp diễn xuất văn nghệ hoặc giao tế lễ nghi.",
   "Cái_giá": null,
   "Tấn_giai": {
    "Điều_kiện": "Dựa vào phong thái tiếng hát làm say đắm nhiều đại thành trì hoặc hành tinh hành chính, thu về lượng người hâm mộ khổng lồ",
    "Tên_sau_tấn_giai": "Người ca vịnh thịnh thế",
    "Hiệu_quả_sau_tấn_giai": "Tiếng hát ẩn chứa sức truyền cảm ấm áp chữa lành, lưu diễn công khai có thể ngưng tụ niệm lực yêu mến bao la của đông đảo dân chúng, danh vọng vang khắp bốn biển."
   },
   "Hoá_giải": null,
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Sát khí lộ ra ngoài"
   ],
   "Phong_vị": "Tiếng thanh một câu như xuân thuỷ, người nghe quên sầu dừng bước nghe."
  },
  {
   "Tên": "Kinh mạch ứ tắc",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Vài chỗ chính kinh bẩm sinh tắc nghẽn hẹp hòi, vận công tăng tốc như chèo thuyền ngược nước",
   "Hiệu_quả": "Hồn lực vận chuyển đi qua các then chốt ngực bụng bị đình trệ đau nhói, hiệu suất minh tưởng thường ngày giảm đi ba mươi lăm phần trăm, thi triển liên tục tức thời hồn kỹ cực kỳ dễ nghẽn khí gián đoạn; khi áp chế thì kinh mạch đau nhói tạm hoãn, xuất chiêu đơn lẻ thông thường không bị ảnh hưởng ngắt quãng.",
   "Cái_giá": "Đột phá đại quan cấp mười gian nan gấp bội so với bạn cùng lứa, gượng ép thúc đẩy hồn lực tất tổn thương phủ tạng kinh lạc.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Uống tiên thảo kỳ trân đả thông kinh mạch hoặc nhờ cường giả Phong Hào dùng bản nguyên hùng hậu khai thông từng tấc các then chốt ứ tắc"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tiên Thiên Đạo Thai",
    "Bách mạch cụ thông",
    "Song hạch thiên thành"
   ],
   "Phong_vị": "Đá ngổn ngang sông ngăn dòng lớn, một phần chân khí chín phần nan."
  },
  {
   "Tên": "Tai ương theo chân",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Nơi dừng chân dễ sinh hoạ loạn, thành trì nhỏ yên bình cũng có thể đột ngột gặp tai kiếp",
   "Hiệu_quả": "Mỗi khi đến một thành trì, học viện hoặc doanh trại yên bình mà lưu trú hơi lâu, nơi đó cực kỳ dễ bùng phát thú triều tập kích thành, tà tu tác loạn hoặc thế lực sống mái chém giết và cuốn nhân vật chính vào tâm bão lốc xoáy; khi áp chế thì quy mô tai hoạ thu nhỏ thành xung đột cục bộ.",
   "Cái_giá": "Cực khó tìm được một nơi đào nguyên thế ngoại để an tâm bế quan lâu dài, đi đến nơi nào thì nơi đó khói lửa bốn bề.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tự tay bình định ba trận đại tai hoạ quét qua toàn thành, dùng đại công hộ sinh trấn áp sao tai hoạ bám thân"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tử Khí Đông Lai",
    "Cơ duyên thiên thành",
    "Phúc trạch đồng bào"
   ],
   "Phong_vị": "Chân trước vừa bước vào trấn thái bình, chân sau khói lửa nổi bốn cổng."
  },
  {
   "Tên": "Thiên cơ bị che khuất",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Linh giác mờ mịt như phủ sương mù, chọn đường trong bí cảnh và đặt cược cục diện thường đi chệch hướng",
   "Hiệu_quả": "Đối mặt đường hiểm ngã rẽ, tình báo thật giả hoặc chọn phe thế lực thì trực giác liên tục mất linh, cực kỳ dễ bỏ lỡ kỳ trân ngay trước mắt mà đi lầm vào ngõ cụt; người khác bói toán suy diễn cũng khó nhìn thấu đường đi nước bước của nhân vật chính; khi áp chế thì không còn liên tục chọn vào tuyệt lộ.",
   "Cái_giá": "Thám hiểm tìm bảo vật liên tục tay trắng hụt hẫng, phán đoán cục diện trọng đại một khi nhẹ dạ tin vào trực giác liền dễ thua sạch toàn bàn cờ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tu thành đồng thuật phá vọng hoặc được thần linh thụy thú hệ Vận Mệnh khai điểm mê chướng ngu muội giữa mi tâm"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tử Khí Đông Lai",
    "Thiên Cơ Nhất Tuyến",
    "Tinh tướng chiêm bặc sư",
    "Hồng vận tề thiên"
   ],
   "Phong_vị": "Sương mù che mắt lạc nam bắc, núi báu sượt vai chẳng hề hay."
  },
  {
   "Tên": "Huyết mạch khô kiệt",
   "Phẩm_giai": "Ách",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Tổ mạch mỏng manh lại suy thoái qua từng năm, khí huyết hồi phục chậm chạp thiếu hụt hậu kình",
   "Hiệu_quả": "Sức mạnh huyết mạch tổ tiên trong cơ thể yếu ớt phân tán, võ hồn phụ thể hoặc thân thú chém giết quá nửa khắc đồng hồ liền thấy khí huyết phù phiếm, uy lực giảm ba mươi phần trăm; sau khi trọng thương mất máu thì khả năng tạo máu cực chậm; khi áp chế có thể miễn cưỡng duy trì một trận bộc phát bình thường.",
   "Cái_giá": "Càng tu luyện lên cấp cao thì khiếm khuyết huyết mạch càng lộ rõ, khó lòng dựa vào Bản nguyên tự thân để đối đầu trực diện thiên kiêu huyết mạch đỉnh cấp.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tắm tinh huyết hung thú chân long cao giai cùng nguồn hoặc nuốt quả thần cố bản để thắp lại sinh cơ tổ mạch"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thái Sơ Long Tuỷ",
    "Cổ Thú Phản Tổ",
    "Huyết Hải Bất Khô",
    "Khí huyết dồi dào"
   ],
   "Phong_vị": "Giếng cổ sắp cạn mắt suối rít, chỉ còn sót lại nửa hư danh của tộc xưa."
  },
  {
   "Tên": "Thần thức phủ bụi",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh",
    "Hồn Sư nhân loại"
   ],
   "简介": "Thức hải bị tầng bụi xám bao phủ, cảm tri tinh thần trì trệ và dễ bị ảo thuật thừa cơ xâm nhập",
   "Hiệu_quả": "Khoảng cách ngoại phóng tinh thần lực thăm dò bị giảm bớt một nửa, phản ứng chậm nửa nhịp trước thích khách tàng hình và trận văn nhỏ nhặt; tỷ lệ miễn nhiễm giảm mạnh khi chịu xung kích tinh thần hoặc ảo cảnh mê hoặc thần trí; khi áp chế có thể giữ cho linh đài thanh tỉnh trong phạm vi ba trượng quanh thân.",
   "Cái_giá": "Khi thao túng hồn đạo trận tinh vi, hiệp đồng nhiều hồn linh hoặc cảm ứng từ xa xuyên giới cực kỳ dễ kiệt quệ tâm lực dẫn đến sai sót.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Mượn dòng suối trong niệm lực Thần giới hoặc hồn cốt tinh thần chí thuần để gột rửa triệt để bụi mờ tích tụ nhiều năm trong thức hải"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Luân Hồi Túc Tuệ",
    "Linh đài minh kính",
    "Tinh thần hải khoát",
    "Chư Giới Đạo Tiêu",
    "Thần Hoả Đúc Hồn",
    "Thần niệm chức võng"
   ],
   "Phong_vị": "Ngọc sáng rơi lâu trong bụi bặm, ngắm hoa trong sương mãi chẳng tường."
  },
  {
   "Tên": "Đạo tâm tì vết",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thảm bại năm xưa hay chuyện thẹn với lòng lưu lại dấu vết, khi gặp uy áp cùng nguồn gốc dễ sinh lòng khiếp sợ",
   "Hiệu_quả": "Tận sâu đạo tâm cất giấu một vết rạn chưa lành, mỗi khi gặp lưu phái từng đánh bại mình, tuyệt cảnh tương tự hoặc chất vấn tru tâm, ra chiêu tất sinh ra một thoáng do dự lộ sơ hở, uy lực hao tổn hai mươi phần trăm; khi áp chế có thể gượng chống đỡ ổn thỏa.",
   "Cái_giá": "Khi xung kích bình cảnh Phong Hào, Chuẩn Thần hoặc Thần giai thì ải lòng cực khó vượt qua, dễ vì một niệm lung lay mà thất bại trong gang tấc.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Đường đường chính chính đánh bại kẻ địch khởi nguồn nút thắt tâm lý, hoặc thản nhiên đền đáp món nợ năm xưa để bù đắp đạo tâm"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Nhất Kiếm Phá Vạn Pháp",
    "Kiếm Tâm Thông Minh",
    "Nghịch mệnh tranh phong"
   ],
   "Phong_vị": "Bích ngọc một tơ nứt rạn nhỏ, gió thu thổi qua cũng sinh hàn."
  },
  {
   "Tên": "Nhân quả quấn thân",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mang nợ nhiều món ân tình nặng nề cũ kỹ, hễ đến thời khắc then chốt ắt bị đòi nợ",
   "Hiệu_quả": "Những sợi tơ nhân quả quá khứ vướng víu không dứt, mỗi khi chuẩn bị bế quan phá cảnh hoặc trước thềm đến bí cảnh đoạt bảo vật, tất có chủ nợ cũ, cố giao chịu liên luỵ tìm tới cửa ép buộc nhân vật chính thực hiện giao ước lội vào vũng nước đục; khi áp chế thì chuyện đòi nợ tạm hoãn một hai tháng.",
   "Cái_giá": "Thân bất do kỷ liên tục bị cuốn vào cục diện chết chóc của người khác, nếu cố tình quỵt nợ không màng tới thì danh vọng sụt giảm nghiêm trọng và đạo tâm tổn hại.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Chín chết một sống liên tiếp trả xong ba món nợ ân tình nặng nề nhất năm xưa, kết thúc ân oán thế tục"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Nhân Quả Bất Nhiễm"
   ],
   "Phong_vị": "Ngàn sợi hồng trần nợ tình nặng, muốn rút lui đi lại níu xiêm."
  },
  {
   "Tên": "Ẩn hoạ tẩu hoả",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Dòng hồn lực dị chủng trong cơ thể xung đột ngầm, nóng giận gượng ép tấn công dễ dẫn đến chân khí nghịch hành",
   "Hiệu_quả": "Bên trong kinh mạch ẩn tàng hai luồng khí tức bất hòa, khi cảm xúc phẫn nộ, cưỡng ép ngắt tụ lực hoặc vượt cấp phát động đại chiêu, cực kỳ dễ dẫn đến hồn lực nghịch chuyển hộc máu đông cứng; khi áp chế chỉ cần bình tâm tĩnh khí ra chiêu thì không đến mức bị phản phệ ngay tại chỗ.",
   "Cái_giá": "Tuyệt đối không dám tùy tiện bộc phát cực hạn hoặc uống lẫn các loại đan dược bá đạo, nếu không sẽ bất cứ lúc nào đối mặt với tai hoạ tẩu hoả trọng thương.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tu thành nội công cao giai âm dương điều hoà, hoặc mượn ngoại lực song tuyền băng hoả để gượng ép dung hợp khí tức dị chủng"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Âm Dương Tạo Hoá Mạch",
    "Huyết mạch ôn hoà"
   ],
   "Phong_vị": "Thuỷ hoả cùng lò không nắp khoá, một phần nôn nóng hoá thiêu thân."
  },
  {
   "Tên": "Cuồng thú mất trí",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thú tính hung tợn lấn át linh trí, bị thương chảy máu cực kỳ dễ rơi vào trạng thái cuồng bạo không phân địch ta",
   "Hiệu_quả": "Khi huyết chiến chịu thương tích vượt quá ba mươi phần trăm hoặc ngửi thấy mùi máu tanh nồng nặc, cực kỳ dễ đỏ ngầu hai mắt mất đi lý trí chiến thuật, chỉ biết theo bản năng lao vào cắn xé, cực kỳ dễ giẫm phải bẫy dụ bắt của con người hoặc làm tổn thương đồng bạn; khi áp chế có thể giữ được sự tỉnh táo cơ bản.",
   "Cái_giá": "Khó bề thi triển phối hợp tinh vi cùng mưu kế rút lui, thường bị Hồn Sư gian xảo thả diều tiêu hao đến chết rục.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tu tập pháp môn thanh âm tĩnh tâm, hoặc trong huyết chiến tuyệt cảnh dùng ý chí gượng khoá chặt hung tính để lột xác linh trí"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Vô Cấu Lưu Ly Tâm",
    "Cuồng chiến huyết nộ",
    "Lâm nguy không loạn"
   ],
   "Phong_vị": "Máu nhuộm đôi tròng thần trí tán, chỉ dựa man lực húc lưới giăng."
  },
  {
   "Tên": "Khí huỷ người thương",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "Thần_linh"
   ],
   "简介": "Mệnh cách khắc khí, binh khí, hồn đạo khí và đấu khải mang theo cực dễ bị quá tải nứt vỡ",
   "Hiệu_quả": "Tỷ lệ nổ lò khi rèn đúc và khắc chạm tăng gấp bội, trong kịch chiến binh khí, hồn đạo khí cấp cao hoặc bộ phận đấu khải trong tay khi chịu đòn nặng cực kỳ dễ bị kẹt nứt vỡ và phản chấn làm chủ nhân bị thương; khi áp chế thì độ hao mòn khí vật chậm lại, nhưng vẫn kiêng kỵ phát động quá tải.",
   "Cái_giá": "Chi phí sửa chữa và thay thế trang bị chẳng khác nào hố không đáy, vào thời khắc then chốt của tử đấu thường phải chịu thiệt thòi lớn vì binh khí gãy đoạn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Dùng tinh huyết đầu quả tim của chính mình để ôn dưỡng một kiện trọng khí Thiên Đoán hoặc Thần cấp trong ba năm, hoá giải lệ khí khắc khí cụ"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Khí đạo Thần Tượng",
    "Kỳ tài khí trận",
    "Bản Sinh Linh Bảo",
    "Đấu Khải Thiên Thành",
    "Thiên đoán lôi cảm",
    "Song giáp kỳ tài"
   ],
   "Phong_vị": "Kiếm tốt vào tay ba ngày gãy, giáp quý khoác thân nửa trận tan."
  },
  {
   "Tên": "Hạ giới phản phệ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Quy tắc vị diện bài xích chân thân cùng cực, hơi động thần uy liền dẫn tới sấm trời phản chấn",
   "Hiệu_quả": "Khi chân thân giáng lâm hoặc phóng chiếu niệm lực vào cõi phàm trần hạ giới, phải chịu sự áp chế vị diện gấp mười lần so với thần linh thông thường, gượng ép ra tay tất sẽ dẫn phát bão tố bài xích quy tắc làm thần thể trọng thương; khi áp chế chỉ có thể hoá thành tu vi người phàm đứng ngoài quan sát không nói một lời.",
   "Cái_giá": "Gần như không thể đích thân hạ giới che chở người thừa kế hoặc người thân bạn bè, trơ mắt nhìn thế cục phàm gian mà bó tay bó chân.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Được vị diện chi chủ và hạch tâm sinh mệnh của hạ giới chủ động công nhận tiếp nhận, rửa sạch ấn ký xâm lược ngoại lai"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thần giáng vô ngại",
    "Xuyên Giới Thần Du"
   ],
   "Phong_vị": "Một bước hạ chân cõi hồng trần, rợp trời lôi hoả trục thần quy."
  },
  {
   "Tên": "Hàn độc nhập tuỷ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Tuỷ xương ẩn sâu vạn năm âm hàn trần độc, gió tuyết đêm về là tứ chi đông cứng buốt lạnh thấu xương",
   "Hiệu_quả": "Mỗi khi gặp mùa đông, đêm mưa hoặc chịu công kích hệ băng, hàn độc tuỷ xương liền lan tràn làm đông cứng khớp xương, khiến thân pháp tốc độ di chuyển cùng ra chiêu giảm mạnh ba phần; khi áp chế thường ngày vẫn có thể sưởi ấm đi lại, nhưng vẫn cực kỳ sợ hoàn cảnh băng nguyên cực hàn.",
   "Cái_giá": "Nhanh nhẹn và lực bộc phát trường kỳ bị âm hàn liên luỵ, kéo dài không chữa sẽ từng chút một tằm ăn rỗi khí huyết sinh cơ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Nuốt uống tiên phẩm chí dương như Liệt Hoả Hạnh Kiều Sơ, hoặc mượn Đại Nhật Chân Hoả thiêu đốt liên tục bảy ngày nhổ sạch hàn căn"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Lôi Hoả Kim Thân",
    "Đại Nhật Kim Ô Mạch",
    "Phượng Hoàng niết bàn huyết",
    "Hàn thử bất xâm",
    "Liệt huyết kháng hàn",
    "Lông mao chống rét"
   ],
   "Phong_vị": "Tháng sáu nắng gắt nung không ấm, canh ba sương tuyết buốt thấu xương."
  },
  {
   "Tên": "Ăn uống vô độ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Chuyển hoá khí huyết hưng phấn khác thường, nửa ngày không ăn bữa no nê liền váng đầu kiệt sức",
   "Hiệu_quả": "Tiêu hao thể năng và hồn lực kèm theo cảm giác đói bụng dữ dội, lượng linh mễ và huyết thịt năng lượng cao cần mỗi ngày gấp mười lần người thường; một khi đứt lương chịu đói quá một ngày liền tay chân bủn rủn, chiến lực sụt bốn phần; khi áp chế lượng ăn giảm xuống còn ba lần.",
   "Cái_giá": "Chi phí ăn uống kinh người, khi bị vây hãm ở hoang mạc, vây thành lâu dài hoặc trong thử luyện tích cốc cực kỳ dễ là kẻ đầu tiên chết đói sụp đổ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Luyện hoá triệt để vị hoả tăng tiến thành lò luyện khí huyết, hoặc ngưng tụ thành hồn hạch sinh sinh tự cung tự cấp"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tịch cốc thanh tu"
   ],
   "Phong_vị": "Nghìn vàng vung vãi quán rượu thịt, nửa ngày không ăn đói hoa mắt."
  },
  {
   "Tên": "Sơ hở hoá hình",
   "Phẩm_giai": "Ách",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Hoá hình trọng tu khó giấu đồng tử thú cùng vết vảy, cảm xúc kích động liền lộ sơ hở hồn thú",
   "Hiệu_quả": "Hoá thành hình người thì sau tai, đáy mắt vẫn lưu lại đặc trưng loài thú rất nhỏ, khi dốc toàn lực thúc giục hồn kỹ hoặc trọng thương càng toả ra khí tức bản nguyên hồn thú nồng đậm, cường giả từ Hồn Thánh trở lên nhìn gần cực dễ nảy sinh nghi ngờ; khi áp chế chỉ Phong Hào mới nhìn thấu.",
   "Cái_giá": "Trà trộn vào học viện nhân loại và thành trì lớn như đi trên băng mỏng, hơi có sơ suất làm lộ chân thân sẽ dẫn tới vây bắt tham lam.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được tiên phẩm che giấu thiên cơ như Tương Tư Đoạn Trường Hồng thường đeo bên mình, hoặc đột phá bảy hoàn triệt để dung hồn"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hoá hình ẩn tức"
   ],
   "Phong_vị": "Hoạ bì khôn giấu chân long nhãn, một phen phong vân lộ vảy xưa."
  },
  {
   "Tên": "Hương hoả đoạn tuyệt",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Đạo thống hạ giới diệt vong tín đồ lụi tàn, không còn nửa phần niệm lực phàm trần cung dưỡng",
   "Hiệu_quả": "Tín ngưỡng của vị diện cai quản đứt đoạn triệt để, hồi phục thần lực thường ngày chậm hơn các thần linh khác năm phần, không thể mượn lời cầu nguyện của tín chúng để cảm ứng hạ giới; sau khi tiêu hao trong thần chiến cần bế quan khổ sở trường kỳ mới có thể phục hồi; khi áp chế tổn hao giảm nhẹ.",
   "Cái_giá": "Nội hàm thần vị ngày càng cạn kiệt và bị gạt ra rìa, ở quyền lên tiếng tại Thần giới cùng chiến lực lâu dài đều rơi vào thế yếu rõ rệt.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Chọn định vị diện hạ giới mới nổi để gieo rắc lại thần ân đạo thống, một lần nữa tụ tập trăm vạn tín chúng thành kính"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Chúng niệm quy tông",
    "Hương hỏa nối dài",
    "Tín ngưỡng kim thân"
   ],
   "Phong_vị": "Nhân gian cổ miếu đầy cỏ hoang, chín tầng trời cao toà cô quạnh lạnh lẽo tiêu điều."
  },
  {
   "Tên": "Mang ngọc rước trộm",
   "Phẩm_giai": "Ách",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Bảo quang bên mình khó giấu phong thanh dễ lộ, ngẫu nhiên có được kỳ trân ắt dẫn bầy sói đói dòm ngó",
   "Hiệu_quả": "Phàm là mua bảo vật ở đấu giá trường, đoạt được ở bí cảnh hoặc chế tạo ra đấu khải cao giai, tin tức luôn không hiểu sao bị rò rỉ truyền khắp tai cường đạo, tà tu cùng thế gia tham lam chung quanh, liên tiếp chuốc lấy tập kích ban đêm đánh lén và chặn đường giết chóc; khi áp chế truy binh giảm một nửa.",
   "Cái_giá": "Mỗi lần thu được trọng bảo đều kèm theo một trận ác chiến, thực lực không đủ thì cầm bảo vật chẳng khác nào ôm củ khoai nóng bỏng tay đoạt mệnh.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Bố trí mai phục tiêu diệt sạch ba nhóm quân địch tham bảo chặn đường giết chóc bêu đầu thị chúng, giết đến mức lũ tiểu nhân nghe tiếng đã mất mật"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Tiềm Ảnh vô tung",
    "Chuyên gia đấu giá ngầm",
    "Khéo giấu của riêng"
   ],
   "Phong_vị": "Ôm trăng sáng đi qua hắc điếm, bốn bề tiếng đao vang nửa đêm."
  },
  {
   "Tên": "Cô cao rước kỵ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Mũi nhọn thanh ngạo không khéo đón ý nịnh hót, nơi học viện quan trường cực dễ bị quyền quý ngáng chân",
   "Hiệu_quả": "Lời nói hành vi ngay thẳng không chịu cúi đầu nịnh hót, mỗi khi bình định danh ngạch, thăng chức quân công hoặc điều phối tài nguyên, luôn dễ bị cấp trên túc lão hẹp hòi ngầm ăn chặn chèn ép, phái đi làm những việc cực khổ nguy hiểm nhất; khi áp chế chèn ép chuyển sang ngấm ngầm.",
   "Cái_giá": "Con đường thăng tiến trong thể chế thông thường chông gai dày đặc, rất khó an hưởng mối lợi từ chỗ dựa có sẵn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Dùng chiến tích tuyệt đối không thể tranh cãi nghiền nát mọi lời đồn cùng định kiến, khiến kẻ bề trên không thể không trông cậy"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Trưởng bối ưu ái",
    "Muôn sao vây trăng",
    "Phong phạm danh môn",
    "Quốc Sĩ Vô Song"
   ],
   "Phong_vị": "Cây cao hơn rừng ắt bị gió dập, ngạo cốt xưa nay chuốc người ghét."
  },
  {
   "Tên": "Sát nghiệp quấn tâm",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Oán khí vong hồn dưới tay uất kết nơi ấn đường, đêm khuya minh tưởng thường nghe tiếng khóc gào thê thảm",
   "Hiệu_quả": "Huyết oán còn sót lại từ những cuộc chém giết thuở trước quấn quanh tâm thần, khi vào tĩnh thất nhập định thì bên tai tiếng quỷ khóc không ngừng khiến hồi phục tinh thần lực giảm một nửa, khi đi qua thần điện thánh khiết hoặc lĩnh vực quang minh thì toàn thân bỏng rát khó chịu; khi áp chế tiếng gào khóc dần lắng xuống.",
   "Cái_giá": "Tính tình ngày càng lãnh đạm dễ giận, cực kỳ dễ bị tà niệm La Sát hoặc ma âm Thánh Linh Giáo dẫn dụ sa vào tà đồ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Học được khúc phổ lễ nhạc tịnh tâm ngày đêm gột rửa trăm ngày, hoặc cứu sống lượng sinh linh vô tội gấp mười lần để triệt tiêu lệ khí"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Hạo Nhiên Chính Khí",
    "Vô Cấu Lưu Ly Tâm",
    "Minh tưởng tịnh tâm"
   ],
   "Phong_vị": "Dưới đao oan hồn tan chưa hết, ba canh ánh đèn quỷ gõ cửa."
  },
  {
   "Tên": "Lãnh địa rước tai",
   "Phẩm_giai": "Ách",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Sào huyệt cư ngụ luôn va phải thiên tai nhân hoạ, khó giữ yên một nơi an cư trăm năm",
   "Hiệu_quả": "Vừa chọn thung lũng hang băng xây tổ an cư không lâu, nếu không đụng phải địa mạch phun trào, quặng mỏ lộ ra dẫn tới quân đoàn nhân loại khai thác quy mô lớn, thì cũng là hung thú mạnh hơn xông vào tu hú chiếm tổ chim khách; khi áp chế có thể tạm giữ yên ổn vài năm.",
   "Cái_giá": "Bị ép liên tục di dời lưu lạc, không thể trường kỳ kinh doanh linh tuyền dược phố cố định để tích lũy của cải cho tộc duệ.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tu thành lĩnh vực cường hoành trấn toả một phương khí mạch non sông, hoặc dẫn dắt tộc nhân di chuyển vào sinh thái tinh có thần cấp che chở"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Thụy thú lâm thế",
    "Sơn Hải Cộng Chủ",
    "Thú vực thiên thành"
   ],
   "Phong_vị": "Vừa đắp tổ mới xuân chưa ấm, móng sắt hoả hoạn lại áp sát cửa."
  },
  {
   "Tên": "Oan hồn đòi nợ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Võ hồn gia tộc truyền thừa gánh vác nợ máu tiền nhân, gặp cừu tộc đặc định ắt bị liều mạng sống chết",
   "Hiệu_quả": "Trong huyết mạch khắc sâu ấn ký thâm thù do tiền bối gây ra, khi du lịch một khi gặp phải tông môn cừu oán cũ hoặc hậu duệ của nạn nhân, võ hồn đối phương liền sinh cảm ứng và truy sát điên cuồng đến chết mới thôi; khi áp chế phạm vi cảm ứng huyết mạch thu nhỏ rõ rệt.",
   "Cái_giá": "Vô duyên vô cớ gánh vác tử địch nặng nề thay tiền nhân, một bộ phận thế lực trung lập cũng vì kiêng kị ác danh của tổ tiên mà xa lánh.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tra rõ chân tướng vụ án cũ của đời trước, đường đường chính chính cùng kẻ thù giải quyết nhân quả hoá giải mối thù truyền kiếp trăm năm"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Nội hàm thế gia",
    "Duyên lành nhỏ bé"
   ],
   "Phong_vị": "Dao cũ cha ông hoen rỉ máu, cháu con còn chịu nỗi đòi hồn."
  },
  {
   "Tên": "Ác mộng giấc ngủ",
   "Phẩm_giai": "Ách",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Vào giấc ắt rơi vào ác mộng kỳ quái hung hiểm, tỉnh dậy tinh thần uể oải mồ hôi lạnh đầm đìa",
   "Hiệu_quả": "Không thể mượn giấc ngủ bình thường để khôi phục tinh lực, mỗi đêm ác mộng liên miên hao tổn tâm thần, dẫn đến ban ngày lực chú ý đôi khi tan rã, kháng tính tinh thần giảm hai phần; khi áp chế ác mộng giảm bớt, có thể miễn cưỡng ngủ an ổn nửa đêm.",
   "Cái_giá": "Liên tục nhiều ngày bôn tập đường dài hoặc diễn dịch trí não cường độ cao cực kỳ dễ bị thấu chi tinh thần dẫn tới choáng váng.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Luyện hoá kỳ bảo an thần định phách trấn thủ bên gối, hoặc vào Vấn Tình huyễn cảnh đích thân chém nát căn nguyên ác mộng"
   },
   "Tử_kiếp": null,
   "Loại_trừ": [
    "Giấc ngủ ngọt ngào",
    "Dậy sớm Tinh thần"
   ],
   "Phong_vị": "Khép mắt liền vào chướng Tu La, ướt đẫm lớp áo đến canh năm."
  },
  {
   "Tên": "Thú hạch tự huỷ",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Thú hạch trong cơ thể bạo ngược mất cân bằng, nội trong bốn năm ắt dẫn phát sụp đổ năng lượng nổ tung thể xác",
   "Hiệu_quả": "Nơi sâu trong thú hạch che kín vết rạn cuồng bạo, ngày thường công kích thổ tức tuy mang vài phần sắc bén nóng nảy, nhưng mỗi lần sử dụng một lần bản mệnh thú kỹ liền tăng thêm một phần sụp đổ; khi áp chế có thể mượn hàn tuyền tạm thời làm nguội thú hạch, làm chậm sự lan rộng của vết rạn.",
   "Cái_giá": "Thú hạch giống như đại pháo hồn đạo định giờ nhét ở trước ngực, hơi bị nội ngoại giáp công kịch liệt liền có nỗi lo nổ tung trước thời hạn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được bản nguyên Sinh Mệnh Cổ Thụ đúc lại thú hạch, hoặc kịp thời hoá hình tu luyện lại để tán đi thú hạch mất khống chế"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khai cuộc đủ một nghìn bốn trăm sáu mươi ngày, thú hạch mất cân bằng sụp đổ triệt để rồi phát nổ, nổ tung thân thú thành màn sương máu",
    "Cảnh_báo": [
     "Khi nằm tĩnh dưỡng thú hạch nơi ngực bụng chợt phát rung động bỏng rát, luồng khí thổ nạp lẫn tia lửa hỗn loạn.",
     "Tiếng thú hạch nứt vỡ ngày đêm nghe rõ mồn một, dưới lớp vảy lông ngoài thân ẩn hiện huyết mang chói mắt tràn ra mất khống chế.",
     "Hạn định bốn năm vừa điểm, thú hạch ầm ầm sụp đổ vào trong nổ tung dữ dội, dòng thác huỷ diệt nháy mắt nuốt chửng toàn thân."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 1460
    }
   },
   "Loại_trừ": [
    "Vạn Cổ Thú Tổ",
    "Vạn kiếp bất ma"
   ],
   "Phong_vị": "Ngực chứa lửa cuồng không chỗ phát, bốn năm quang âm hoá tro tàn."
  },
  {
   "Tên": "Thần cách tàn lụi",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Bản nguyên thần cách liên tục héo úa bong tróc, tròn hai năm rơi xuống trần thế hồn phi phách tán",
   "Hiệu_quả": "Quy tắc thần vị đang tan rã từng tấc không thể đảo ngược, hạn mức tối đa thần lực trượt dốc theo từng tháng và không thể tự nhiên hồi đầy; khi áp chế mượn thần tinh quán chú có thể tạm dừng đà tụt dốc, nhưng đại hạn tàn lụi vẫn đang đếm ngược vô tình.",
   "Cái_giá": "Thần uy ngày trước mười phần không còn nổi năm, nếu bị đối thủ cùng giai thừa dịp bệnh tật truy sát thì càng dữ nhiều lành ít.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Hòa nhập vào thần xu sáng thế mới sinh để đúc lại thần cách, hoặc tìm được người thừa kế phù hợp để truyền vị cởi bỏ thần hoàn tàn phá"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khai cuộc đủ bảy trăm ba mươi ngày, vệt ánh vàng cuối cùng của thần cách dập tắt triệt để, thần hồn theo đó tan rã vào hư không",
    "Cảnh_báo": [
     "Hào quang thần hoàn sau lưng thỉnh thoảng ảm đạm lập loè, sợi tơ quy tắc quấn quanh đầu ngón tay lặng lẽ đứt đoạn hai sợi.",
     "Linh quang trên bề mặt thần trang bong tróc từng mảng lớn, sâu trong thần cách truyền ra hàn ý chết chóc như gỗ mục hư nát.",
     "Khoảnh khắc tròn hai năm tới, thần hoàn sau lưng từng tấc vỡ vụn hoá khói, thần hồn cạn kiệt sắp hoàn toàn tiêu tán giữa trời đất."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 730
    }
   },
   "Loại_trừ": [
    "Sáng Thế Dư Trạch",
    "Chúng niệm quy tông",
    "Quyền bính dư vận"
   ],
   "Phong_vị": "Thần hoàn phai sắc kim huy rụng, một sớm điêu tàn hoá bụi bay."
  },
  {
   "Tên": "Lạc lối thời không",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Thân quấn vết rách thời không hỗn loạn, đại hạn vừa đến sẽ bị loạn lưu cưỡng ép kéo vào hư vô",
   "Hiệu_quả": "Quanh thân thi thoảng xuất hiện vặn vẹo không gian rất nhỏ, truyền tống nhảy vọt cực kỳ dễ lệch hướng, cứ cách vài tháng lại bị lực hút dòng loạn lưu giằng xé phát đau; khi áp chế có thể mượn bảo vật trấn không nặng nề để neo giữ thân hình, tạm hoãn việc bị xé rách khỏi vị diện.",
   "Cái_giá": "Nghiêm cấm dễ dàng đặt chân vào vết nứt không gian hoặc rìa hố đen, nếu không cực kỳ dễ dẫn động lực hút thời không bùng phát trước thời hạn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Luyện hoá tín vật siêu thần khí hệ không gian hoặc mời cường giả Thần Vương ra tay mài phẳng triệt để vết tích đạo thời không quanh thân"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khai cuộc đủ một nghìn không trăm chín mươi lăm ngày, vết nứt thời không xé rách triệt để cưỡng ép lôi nhân vật chính vào dòng loạn lưu chết chóc của vũ trụ",
    "Cảnh_báo": [
     "Thân ảnh dưới ánh mặt trời thỉnh thoảng thoáng chốc trùng ảnh hư ảo, vật nhỏ bên tay vô cớ biến mất vào hư không.",
     "Quanh thân thỉnh thoảng nứt ra khe hẹp đen ngòm truyền tới lực hút khủng khiếp, hai chân rời đất thường cảm thấy mất trọng lượng trôi dạt.",
     "Tròn ba năm tới, loạn lưu thời không bạo ngược xé toạc miệng lớn ngay đỉnh đầu, lực hút vô song muốn nghiền nát thân này thành tro bụi hư vô."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 1095
    }
   },
   "Loại_trừ": [
    "Chư Giới Đạo Tiêu",
    "Xuyên Giới Thần Du",
    "Hư Không Hành Giả",
    "Tinh tế lãnh hàng"
   ],
   "Phong_vị": "Trời đất tuy lớn không chỗ cắm neo, một bước hụt chân vạn kiếp lạc lối."
  },
  {
   "Tên": "Ngũ suy giáng thân",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Đại kiếp tu tiên thiên nhân ngũ suy quấn thể, ngày sinh ba mươi lăm tuổi tinh khí thần cạn kiệt",
   "Hiệu_quả": "Sau khi tuổi tác dần lớn liền lần lượt hiển hiện năm tướng suy bại y cấu, hoa tàn, dịch hãn, xú uế, Bất Lạc; khí huyết cùng dung nhan tăng tốc khô héo; khi áp chế tướng suy bại thoái lui, nhưng kiếp nạn sinh tử sinh nhật ba mươi lăm tuổi chẳng giảm mảy may.",
   "Cái_giá": "Năng lực hồi phục và chiến lực bền bỉ suy thoái theo từng năm, đan dược trị thương dùng trên người hiệu dụng không bằng ba phần người thường.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trước ba mươi lăm tuổi đoạt tạo hoá trời đất ngưng tụ thành kim đan hồn hạch bất hủ, hoặc tắm trong bản nguyên Vĩnh Hằng Chi Thụ để đổi mệnh"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đúng ngày sinh nhật tròn ba mươi lăm tuổi, thiên nhân ngũ suy đồng loạt bộc phát rút cạn sợi sinh cơ cuối cùng hoá thành xương khô",
    "Cảnh_báo": [
     "Bên tóc mai vô cớ thêm vài lọn tóc bạc khô héo, sáng sớm thổ nạp thỉnh thoảng thấy trong ngực nặng nề tử khí.",
     "Tướng suy bại của ngũ suy dần lộ, linh thảo hoa cài bên mình vài ngày liền héo, sinh cơ toàn thân trôi đi nhanh chóng.",
     "Sinh nhật ba mươi lăm tuổi giáng lâm, sinh cơ ngũ tạng lục phủ đồng thời dập tắt, máu thịt khô quắt thần tốc sắp hoá xương tàn."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 35
    }
   },
   "Loại_trừ": [
    "Sinh Sinh Tạo Hoá Thể",
    "Vạn kiếp bất ma"
   ],
   "Phong_vị": "Tiên nhân còn sợ ngũ suy đến, hoa rụng hương tan mệnh muốn tàn."
  },
  {
   "Tên": "Phản phệ nguyên tội",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần hồn vấy bẩn ác niệm nguyên tội bạo ngược, hết hạn mất khống chế sa đoạ thành ma điên huỷ diệt",
   "Hiệu_quả": "Lửa tà nguyên tội như đố kỵ, phẫn nộ, tham lam ngày đêm thiêu đốt thần trí, ra tay càng thêm bạo ngược cực đoan; khi áp chế có thể nhờ thần vật thanh tâm phong toả tà hoả, một khi dốc toàn lực vẫn sẽ châm ngòi phản phệ cuồng bạo.",
   "Cái_giá": "Cực kỳ dễ vì nổi trận lôi đình mà đắc tội đồng liêu Thần giới, bị Chấp Pháp Thần Điện thời khắc theo dõi phòng bị.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Mượn bản nguyên song thần Thiện Lương và Tình Tự tẩy lễ bóc tách mầm ác nguyên tội, đồng thời bế tử quan đúc lại thần tâm trong sáng"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khai cuộc đủ chín trăm ngày, lửa ác nguyên tội triệt để nuốt chửng lý trí hoá thành cuồng ma mất khống chế, bị quy tắc Thần giới tru diệt",
    "Cảnh_báo": [
     "Sâu trong thần niệm thường dấy lên lửa ghen vô cớ cùng cơn thịnh nộ dữ dội, khoé mắt thỉnh thoảng lướt qua một vệt tím sẫm yêu dị.",
     "Lời thì thầm của nguyên tội đinh tai nhức óc, thần lực nhuốm sát khí huỷ diệt, mấy bận suýt chút nữa ra tay tàn độc với người thân cận.",
     "Đại hạn chín trăm ngày vừa đến, hắc hoả nguyên tội thiêu rụi hoàn toàn thần trí, lôi quang chấp pháp thẩm phán đã giáng xuống từ chín tầng trời."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 900
    }
   },
   "Loại_trừ": [
    "Thần Đình Chấp Luật",
    "Vô Cấu Lưu Ly Tâm",
    "Thanh tâm quả dục"
   ],
   "Phong_vị": "Bảy tội ngầm sinh dưới thần toạ, một niệm thành ma vạn kiếp tro."
  },
  {
   "Tên": "Thạch hoá huyết mạch",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "hồn thú",
    "Hồn Sư nhân loại"
   ],
   "简介": "Lời nguyền đá xám viễn cổ ẩn nấp trong huyết mạch, tứ chi từng tấc cứng đờ cuối cùng hoá đá tảng",
   "Hiệu_quả": "Trong huyết dịch chảy xuôi lời nguyền hoá đá quỷ dị, ngón út cùng đầu ngón chân đã nổi chất đá xám trắng, độ linh hoạt thân pháp sụt giảm liên tục; khi áp chế hoá đá tạm ngừng lan rộng, da thịt bị hoá đá ngược lại mang vài phần sức chống chịu quỷ dị.",
   "Cái_giá": "Một khi sử dụng bí kỹ khí huyết quá tải, vết đốm đá xám trắng liền theo mạch máu tăng tốc lan về phía tim.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tìm được hỗn độn tiên linh chi khí hoặc long huyết thần cấp gột rửa triệt để mạch máu toàn thân, chấn nát chú ấn hoá đá"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đúng ngày sinh nhật tròn hai mươi tám tuổi, lời nguyền hoá đá lan tràn triệt để tới tim và đầu lâu, hoá thành một bức tượng đá không còn sinh cơ",
    "Cảnh_báo": [
     "Nửa đêm tỉnh giấc thấy đầu ngón tay cứng lạnh tê dại, bề mặt da lờ mờ hiện lên vân đá xám trắng li ti.",
     "Bắp chân cùng cẳng tay một nửa phủ lên lớp vỏ đá nặng nề, khi co gập khớp xương phát ra tiếng ma sát giòn tan chói tai.",
     "Sinh nhật hai mươi tám tuổi đến, đốm đá xám trắng nháy mắt lan khắp lồng ngực khoá chết nhịp tim, cả thân thể sắp hoàn toàn hoá đá."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 28
    }
   },
   "Loại_trừ": [
    "Đế Hoàng Tường Vân",
    "Thoái lân hoán vũ",
    "Gân cốt mềm dẻo"
   ],
   "Phong_vị": "Nhiệt huyết từng tấc hoá thành đá, trơ trọi tượng người đứng giữa đồng hoang."
  },
  {
   "Tên": "Hố đen nuốt thần",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Thần_linh"
   ],
   "简介": "Thần hạch bị khắc dấu ấn lực hút hố đen vũ trụ, thần lực tiết ra ngoài không ngừng cuối cùng bị nuốt chửng",
   "Hiệu_quả": "Thần khu tựa như cái rây rò rỉ về phía hố đen chiều cao hơn, bất kỳ thần lực phát tán ra ngoài nào đều bị xoáy nước vô hình nuốt mất ba phần và không thể thu hồi; khi áp chế chỉ khi thu mình vào trong lồng hộ tráo Thần giới Trung khu ngủ say mới có thể giữ cho bản nguyên không mất.",
   "Cái_giá": "Cực độ thiếu hụt năng lực duy trì tiếp chiến, một khi rời khỏi đại trận đơn thương độc mã ác chiến liền sẽ nhanh chóng cạn kiệt dầu đèn.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Thu thập lực lượng hỗn độn từ vụ va chạm lớn các trung khu đa giới chém đứt đường hấp dẫn hố đen, đúc lại thần hạch viên mãn"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Ấn ký hấp dẫn hố đen bùng phát triệt để, xé rách một xoáy nước sụp đổ thu nhỏ ở lồng ngực nuốt chửng thần khu cùng thần hồn sạch trơn",
    "Cảnh_báo": [
     "Ánh sáng quanh thần hạch hơi uốn cong, trong lúc thổ nạp luôn cảm thấy có một luồng lực hút âm lãnh ngấm ngầm kéo giật bản nguyên.",
     "Trước ngực hiện ra ấn ký lốc xoáy đen kịt, nguyên lực trời đất xung quanh còn chưa vào cơ thể đã bị xé nát nuốt trọn.",
     "Tử ấn hố đen hoàn toàn sụp đổ bùng nổ, lực hút khủng khiếp kéo từng tấc thần thể về phía vực sâu tăm tối không đáy."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Thái Hư Cổ Thần Thể",
    "Sáng Thế Dư Trạch"
   ],
   "Phong_vị": "Dẫu là chín tầng thần bất hủ, khôn thoát hư vô một miệng mồm."
  },
  {
   "Tên": "Ký túc thâm uyên",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Tâm mạch ngầm gieo ma chủng vị diện thâm uyên, đột phá lên bậc cao liền xé ngực đoạt xác",
   "Hiệu_quả": "Trong cơ thể ẩn nấp một hạt ma chủng thâm uyên hấp thu khí huyết và hồn lực lớn mạnh, khi tới gần thông đạo thâm uyên thì xao động dữ dội đồng thời dẫn tới ma vật thâm uyên trọng điểm vây công; khi áp chế dùng thuỷ tinh sinh mệnh trấn phong, tạm ngăn ma chủng hút máu.",
   "Cái_giá": "Tu vi nhân vật chính tiến cảnh càng nhanh, ma chủng thành thục càng mạnh, thời khắc đối mặt với nỗi sợ hãi làm áo cưới cho ma đế dị giới.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Mượn thần khí thôn phệ như Hoàng Kim Long Thương hoặc bản nguyên Huyết Thần đại trận, nhổ tận gốc ma chủng trong cơ thể rồi thiêu huỷ"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Vào thời khắc đột phá cấp 80 Hồn Đấu La hoặc đại quan vạn năm, ma chủng thành thục sẽ ầm ầm phá toang tâm mạch, biến thể xác thành vực sâu ma khôi",
    "Cảnh_báo": [
     "Dưới da ngực thỉnh thoảng có hắc khí du tẩu, khi chém giết sinh linh ma chủng truyền ra dao động hoan lạc tham lam.",
     "Máu dần nhuộm sắc tro đen quỷ dị, trong mơ thường thấy tiếng gọi đỏ lòm từ một trăm linh tám tầng ma vực thâm uyên.",
     "Khoảnh khắc phá quan ma chủng mọc ra gai nhọn xé rách tâm phòng, ma khí thâm uyên bạo ngược xông thẳng vào thức hải muốn hoàn toàn xoá sổ ý thức."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Tịnh uyên thánh mang",
    "Vạn kiếp bất ma"
   ],
   "Phong_vị": "Dẫn sói vào nhà còn đuổi được, gieo ma vào tâm trốn ngả nào."
  },
  {
   "Tên": "Đồng hoá thâm hồng",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Máu thịt lẫn vào hạt thâm hồng bất tử, nội trong năm trăm ngày sẽ bị mẫu thể cưỡng ép thu hồi",
   "Hiệu_quả": "Khi vết thương khép miệng thỉnh thoảng ánh lên sắc đỏ thẫm yêu dị, tuy có thể tạm mượn một tia đặc tính thôn phệ để liều mạng, nhưng lại đang từng bước biến thành toạ độ phân thân của Thâm Hồng Chi Vực; khi áp chế thì đồng hoá tạm hoãn, tuyệt đối không được hấp thu năng lượng thâm hồng.",
   "Cái_giá": "Sản sinh bài xích thiêu đốt kịch liệt với năng lượng Sáng Sinh cùng Quang Minh thần thánh, có thể bại lộ vị trí dẫn tới ma triều bất cứ lúc nào.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Tắm mình trong Sáng Sinh thần hoả siêu thần cấp hoặc bản nguyên Long Thần, thiêu rụi triệt để các hạt thâm hồng trong máu thịt rồi đúc lại"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khởi đầu tròn năm trăm ngày, máu thịt toàn thân bị hạt thâm hồng đồng hoá phân rã triệt để, hoá thành lưu quang hoà vào thâm hồng mẫu thể",
    "Cảnh_báo": [
     "Máu tươi chảy ra từ đầu ngón tay ẩn hiện ánh tinh thể đỏ thẫm quỷ dị, bên tai thỉnh thoảng nghe thấy tiếng gọi của mẫu thể từ tinh không xa xôi.",
     "Nửa bên vai lưng máu thịt dần tiến tới năng lượng hoá, thần trí thường xuyên rơi vào vẻ lạnh lẽo hờ hững muốn nuốt chửng vạn vật.",
     "Đại hạn năm trăm ngày đã đến, máu thịt toàn thân đột nhiên sôi trào phân giải thành sương sáng đỏ tươi, sắp bị hút cạn từ xa rồi chôn vùi trong hư vô."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 500
    }
   },
   "Loại_trừ": [
    "Tịnh uyên thánh mang",
    "Sinh Sinh Tạo Hoá Thể"
   ],
   "Phong_vị": "Thân hoá một giọt máu tươi đỏ, chung quy làm mồi bụng ma mẫu."
  },
  {
   "Tên": "Đan điền vỡ nát",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "thể chất",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Khí hải đan điền từng chịu trọng thương chí mạng sắp vỡ, trong hai năm không vá ắt phế mạng",
   "Hiệu_quả": "Bích chướng đan điền chỉ dựa vào mấy luồng tàn khí miễn cưỡng duy trì, lượng trữ khí giảm nửa và mỗi lần thi triển hồn kỹ từ hoàn thứ tư trở lên đều đau như dao cắt; khi áp chế thì dùng kim châm phong mạch hộ trụ đan điền, chỉ có thể vận dụng hồn kỹ hoàn thấp để chu toàn.",
   "Cái_giá": "Một khi đan điền lại chịu trọng chuỳ oanh kích chính diện, không cần đợi tới kỳ hạn cũng có thể lập tức vỡ vụn mất mạng.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Gom góp sức mạnh của tiên phẩm cố bản như Kỳ Nhung Thông Thiên Cúc cùng hồn cốt thân thể cao giai, đúc lại đan điền không tì vết"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khởi đầu tròn bảy trăm ba mươi ngày, đan điền tàn phá vỡ nát hoàn toàn, hồn lực cuồng bạo mất khống chế nổ tung xuyên thủng ngũ tạng lục phủ mà chết",
    "Cảnh_báo": [
     "Đan điền bụng dưới thường thấy đau tức âm ỉ, khi thu công thở ra thỉnh thoảng có một tia mùi máu tanh dâng lên cổ họng.",
     "Xoáy nước hồn lực trong đan điền nghiêng lệch sắp tan, hơi nâng khí một chút liền đau đến mồ hôi lạnh ướt đẫm lớp áo.",
     "Tròn hai năm tới, bích chướng đan điền ầm ầm đứt đoạn từng tấc, hồn lực cả đời hoá thành lưỡi đao hỗn loạn nháy mắt nghiền nát sinh cơ ngũ tạng."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 730
    }
   },
   "Loại_trừ": [
    "Song hạch thiên thành",
    "Tiên Thiên Đạo Thai",
    "Bách mạch cụ thông"
   ],
   "Phong_vị": "Bình ngọc giăng đầy nghìn vết nứt, sao chứa muôn hộc nước thương minh."
  },
  {
   "Tên": "Băng tộc thiên tàn",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Thừa kế lời nguyền huyết mạch cực hàn thê mỹ, hai mươi sáu tuổi bản nguyên đông cứng tuyệt diệt mà qua đời",
   "Hiệu_quả": "Khi thi triển hồn kỹ thuộc tính băng tuyết uy lực tuy tăng mười lăm phần trăm, nhưng mỗi một đòn đều đang thiêu đốt sinh cơ cốt huyết của bản thân; khi áp chế thì ở lâu nơi cực hàn băng nguyên bế quan không ra, có thể miễn cưỡng làm chậm tốc độ thấu chi bản nguyên.",
   "Cái_giá": "Càng thường xuyên ra tay bảo vệ bạn bè, thì càng tiến gần thêm một bước tới ngày chết thành tượng băng cạn dầu kiệt sức.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Cầu được bản nguyên Học phái Sinh Mệnh thần cấp quán đỉnh tẩy tuỷ, hoặc dung hợp hồn linh hung thú hệ trị liệu mười vạn năm để thay máu"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Tròn hai mươi sáu tuổi đúng ngày sinh thần, huyết mạch thấu chi cạn kiệt hoá thành hàn băng tuyệt mệnh từ trong ra ngoài đông cứng tuyệt diệt tâm mạch",
    "Cảnh_báo": [
     "Mỗi lần thu hồi võ hồn đầu ngón tay đóng băng hồi lâu không tan, thân nhiệt thấp hơn người thường vài phần.",
     "Đôi mắt cùng mái tóc dài dần nhuốm sắc trắng bệch sương tuyết, nhịp đập tâm mạch yếu ớt như nến tàn đêm đông.",
     "Khoảnh khắc tuyết rơi vào sinh nhật hai mươi sáu tuổi, giọt máu nóng cuối cùng nơi đầu quả tim ngưng thành huyền băng, sinh cơ hoàn toàn đóng băng."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 26
    }
   },
   "Loại_trừ": [
    "Vạn kiếp bất ma",
    "Huyết Hải Bất Khô",
    "Sinh Sinh Tạo Hoá Thể"
   ],
   "Phong_vị": "Khuynh thành phong tuyết kinh thiên hạ, ngặt nỗi hồng nhan chẳng thọ trường."
  },
  {
   "Tên": "Hiến tế trăng máu",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Bát tự ngày sinh bị đại trận tà giáo khoá làm tế phẩm, rút hồn vào đêm trăng máu một năm rưỡi nữa",
   "Hiệu_quả": "Sâu trong hồn phách bị khắc ấn ký huyết tế bí mật của Thánh Linh Giáo, mỗi dịp đêm trăng tròn lại thấy hồn thể bồng bềnh muốn rời, đồng thời không ngừng thu hút tà Hồn Sư khắp nơi vây bắt áp giải; khi áp chế thì mượn pháp khí trấn hồn để khoá hồn, tạm tránh bị trăng tròn rút lìa.",
   "Cái_giá": "Hành tung trên la bàn bí nghi của tà Hồn Sư đặc biệt bắt mắt, màn đêm độc hành chẳng khác nào tự chui đầu vào lưới.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trước đại hạn huyết nguyệt công phá tế đàn tà giáo huỷ đi huyết thư mắt trận, hoặc nhờ cường giả Cực Hạn xoá bỏ hồn tiêu"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đêm huyết nguyệt treo cao khi khởi đầu tròn năm trăm bốn mươi ngày, tà trận cách không phát động cưỡng ép rút lấy tam hồn thất phách của nhân vật chính để hiến tế",
    "Cảnh_báo": [
     "Cứ mỗi ngày rằm trăng tròn liền hốt hoảng hụt hơi, trong bóng thỉnh thoảng lại xuất hiện thêm một huyết ảnh vặn vẹo.",
     "Đội truy bắt tà giáo khắp nơi xuất hiện ráo riết truy lùng, giữa mày hiện lên chú văn tế tự đỏ thẫm tẩy không sạch.",
     "Đêm đại hạn trăng máu treo trên không, tà trận vạn dặm cách không khoá chết hồn hải, vuốt quỷ thê lương đang lôi sống thần hồn ra khỏi thể xác."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 540
    }
   },
   "Loại_trừ": [
    "Nhân Quả Bất Nhiễm",
    "Hạo Nhiên Chính Khí"
   ],
   "Phong_vị": "Bên trời một vầng trăng đỏ thẫm, sớm đem tên chàng viết tế đàn."
  },
  {
   "Tên": "Thiên Ma giải thể",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "Huyết_mạch",
   "Áp_dụng": [
    "thông dụng"
   ],
   "简介": "Tổ tiên từng thi triển cấm thuật để lại mầm hoạ cho huyết mạch, bốn mươi tuổi khí huyết nghịch bạo giải thể",
   "Hiệu_quả": "Trong huyết mạch lắng đọng dư độc của cấm chú giải thể bạo liệt, khi liều mạng tuy dễ kích phát kình lực hung hãn, nhưng lại khiến huyết quản toàn thân ngày càng mong manh; khi áp chế thì kỵ nổi giận kỵ trọng thương, dùng dược thạch ôn hoà duy trì huyết quản không nứt vỡ.",
   "Cái_giá": "Không thể chịu đựng bổ trợ tăng phúc cuồng bạo cao giai, nhục thân thời khắc nào cũng cận kề bờ vực sụp đổ do áp lực cao.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Dùng Cửu Chuyển Luyện Thể thần công rèn lại kinh lạc máu thịt toàn thân, bức sạch dư độc cấm chú của tổ tiên ra khỏi cơ thể"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Tròn bốn mươi tuổi đúng ngày sinh thần, cấm chú giải thể lắng đọng trong huyết mạch bùng nổ toàn diện, từng tấc máu thịt gân cốt toàn thân nứt toác vỡ vụn",
    "Cảnh_báo": [
     "Sau giao thủ dữ dội dưới da thỉnh thoảng hiện ra tơ máu li ti dạng mạng nhện, hồi lâu khó mà tiêu tan.",
     "Các đại huyệt toàn thân thường sưng phồng như muốn nứt ra, hơi phát lực một chút lỗ chân lông liền rỉ ra những hạt máu li ti.",
     "Đại hạn bốn mươi tuổi giáng xuống đầu, khí huyết toàn thân như rồng cuồng đứt cương cuộn trào nổ tung, nhục thân sắp từng tấc giải thể."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Tuổi",
     "Giá_trị": 40
    }
   },
   "Loại_trừ": [
    "Cửu Chuyển Huyền Công Thể",
    "Hỗn Độn Thần Ma Khu"
   ],
   "Phong_vị": "Tiền nhân một trận thiêu tinh huyết, để lại con cháu hoạ nát xương."
  },
  {
   "Tên": "Săn thần tất sát",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "hồn thú"
   ],
   "简介": "Tên tuổi lọt vào đầu bảng phải săn của Truyền Linh hoặc Võ Hồn Điện, ngày đại thành cường giả vây bắt",
   "Hiệu_quả": "Do mang trong mình thuộc tính cực phẩm hiếm thấy nên bị cơ cấu săn hồn tối cao của nhân loại liệt vào mục tiêu số một, tung tích vừa lộ là có đoàn săn giết cấp Phong Hào mang theo trọng pháo định trang cùng toả không đại trận truy tiễu; khi áp chế có thể ẩn náu nơi rãnh biển vực sâu để tránh đầu sóng ngọn gió.",
   "Cái_giá": "Gần như đoạn tuyệt khả năng hoạt động công khai tại nơi cư trú của nhân loại, mỗi lần thời kỳ suy yếu khi độ kiếp đều là quỷ môn quan sinh tử.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trực diện phản sát thủ lĩnh tối cao chủ trì truy bắt để chấn nhiếp nhân gian, hoặc kết minh ước hộ đạo với thánh địa nhân loại đỉnh tiêm"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Đúng khoảnh khắc suy yếu khi độ thiên kiếp mười vạn năm, nhiều cường giả Cực Hạn cùng Phong Hào ẩn nấp bấy lâu đồng loạt tung đòn tuyệt sát đoạt hoàn lấy cốt",
    "Cảnh_báo": [
     "Ngoại vi khu rừng nơi cư trú thường xuyên xuất hiện sóng hồn đạo thăm dò cao giai cùng dấu vết trinh sát tinh nhuệ ẩn nấp dòm ngó.",
     "Nhiều toà đại thành bí mật điều động lưới toả hồn hạng nặng cùng trọng vũ khí thí thần, vòng vây thùng sắt đang lặng lẽ siết chặt.",
     "Khoảnh khắc lôi kiếp vừa tan khí huyết cạn kiệt, đại trận toả không bốn phía chợt nổi lên, mấy đạo sát chiêu tuyệt thế đồng thời giáng thẳng xuống đầu."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Thụy thú lâm thế",
    "Vạn Cổ Thú Tổ",
    "Hoá hình ẩn tức"
   ],
   "Phong_vị": "Thập diện thiên la giăng lưới lớn, chỉ chờ sấm sét dứt cơn sang."
  },
  {
   "Tên": "Long oán thực cốt",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "cơ duyên",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Lỡ dính phải tử oán ngập trời của Vạn Long Mộ Địa, ba năm không hoá giải ắt xương tan hồn tiêu",
   "Hiệu_quả": "Sâu trong xương cốt vướng víu oán khí bất cam của bầy rồng ngã xuống thời thượng cổ, ngày mưa gió vạn rồng gào thét xộc thẳng thức hải, khiến xương dần sinh ra lỗ thủng ăn mòn; khi áp chế thì mượn Quang Minh long tinh trấn áp, tạm ngăn chất xương giòn xốp chuyển biến xấu.",
   "Cái_giá": "Cận chiến va chạm cứng cực kỳ dễ gãy xương trọng thương, và tiến vào địa giới Long tộc chắc chắn bị tàn hồn thủ mộ điên cuồng tấn công.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Đi sâu vào Long Cốc hoặc Long Giới thành kính an táng trăm bộ di cốt cổ long để hoá giải oán niệm, chuyển tử oán thành Long Thần ban phúc"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khởi đầu tròn một nghìn không trăm chín mươi lăm ngày, tử oán vạn rồng ăn sâu vào tuỷ bùng nổ triệt để ăn mòn toàn bộ xương cốt thành nước mủ",
    "Cảnh_báo": [
     "Đêm âm lãnh các khớp xương đau âm ỉ, bên tai ngỡ như vang vọng tiếng rên rỉ bi thương của cự long viễn cổ.",
     "Xương cốt toàn thân ngày càng giòn yếu đau đớn kịch liệt, bề mặt cơ thể hiện lên tử khí bại hoại, thuốc men tầm thường chẳng có chuyển biến gì.",
     "Hạn ba năm đã điểm, vạn long tử oán hoá thành ngọn hắc viêm thiêu đốt từ sâu trong tuỷ xương, muốn ăn mòn sạch sẽ toàn bộ hài cốt cùng hồn phách."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 1095
    }
   },
   "Loại_trừ": [
    "Thái Sơ Long Tuỷ",
    "Long uy lẫm nhiên",
    "Hồn cốt duyên thâm"
   ],
   "Phong_vị": "Mộ cổ nhặt về tấc xương mỏng, vạn rồng khóc máu đòi mạng tàn."
  },
  {
   "Tên": "Thần khảo xoá sổ",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "mệnh cách",
   "Áp_dụng": [
    "Hồn Sư nhân loại",
    "hồn thú"
   ],
   "简介": "Lỡ chạm phải hắc khảo khắc nghiệt của cổ thần tàn khuyết, quá hạn chưa qua ắt giáng thần lôi xoá sổ",
   "Hiệu_quả": "Giữa chân mày khắc tử ấn khảo hạch bá đạo do cổ thần tàn khuyết để lại, không thể chủ động từ bỏ rút lui, đề khảo hạch hung hiểm vượt xa tiến độ tu vi thông thường; khi áp chế có thể tạm mượn thánh địa cách ly khảo hạch thúc giục, nhưng hạn chót thì bất di bất dịch.",
   "Cái_giá": "Quỹ đạo nhân sinh bị đề khảo hạch tàn khốc gắt gao xua đuổi, bước chậm một bước là cục diện tro bụi tan biến.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Trong thời hạn cửu tử nhất sinh vượt qua thí luyện hạch tâm của tàn khảo cổ thần, hoặc thỉnh một tôn Chân Thần khác ra tay bóc tách tử ấn"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Khởi đầu tròn một nghìn hai trăm ngày vẫn chưa đạt thành đề khảo hạch tàn khốc, tử ấn thần khảo giữa chân mày sẽ kích nổ giáng xuống thần phạt diệt hồn",
    "Cảnh_báo": [
     "Ấn ký ám kim nơi mi tâm thi thoảng phát ra cơn đau buốt bỏng rát, trong đầu vang vọng tiếng đếm ngược hối thúc lạnh lùng vô tình.",
     "Tử ấn thần khảo chuyển sang sắc đỏ như máu chói mắt, mỗi lần nghỉ ngơi đều chịu pháp tắc quất phạt, thần hồn lung lay sắp đổ.",
     "Khoảnh khắc đại hạn cuối cùng đã đến, huyết ấn mi tâm ầm ầm nổ tung, uy lực phán quyết của cổ thần vô tình đánh thẳng vào linh đài xoá sổ."
    ],
    "Quy_tắc_kỳ_hạn": {
     "Loại": "Sau khi khởi đầu",
     "Giá_trị": 1200
    }
   },
   "Loại_trừ": [
    "Thần khảo rủ lòng thương",
    "Vị diện chung linh"
   ],
   "Phong_vị": "Đâu phải bậc thang đăng thần nào, cũng chịu cho người bước quay đầu."
  },
  {
   "Tên": "Tà tháp toả hồn",
   "Phẩm_giai": "Tuyệt",
   "Phân_loại": "tâm tính",
   "Áp_dụng": [
    "Hồn Sư nhân loại"
   ],
   "简介": "Một luồng phân hồn từng rơi xuống đáy Tử Thần Tháp, đại kiếp phát tác chủ hồn bị cưỡng ép kéo vào tháp",
   "Hiệu_quả": "Thuở nhỏ từng bị bí khí tà hồn sượt qua tước đi một sợi hồn Ảnh, dẫn đến thức hải bẩm sinh khuyết mất một góc, mỗi khi đại chiến dễ sinh cảm giác hoảng hốt và đau xé rách; khi áp chế thì dùng ngọc giản trấn hồn bịt kín chỗ khuyết, phòng bị chiêu hồn khiên dẫn từ xa.",
   "Cái_giá": "Khi đối mặt với Tử Thần tháp của Thánh Linh Giáo hoặc tà khí dạng Chiêu Hồn phiên thì kháng tính cực thấp, cực kỳ dễ bị khắc chế cách không.",
   "Tấn_giai": null,
   "Hoá_giải": {
    "Điều_kiện": "Đánh lên tổng đàn tà giáo oanh toái toả hồn tà tháp đoạt lại tàn hồn, hoặc tu đến Linh Vực Cảnh chém đứt liên hệ nhân quả của phân hồn"
   },
   "Tử_kiếp": {
    "Điều_kiện": "Vào thời khắc tà khí tế luyện viên mãn phát động chiêu hồn tuyệt sát, nương theo liên hệ phân hồn giật phăng chủ hồn của nhân vật chính khỏi thể xác luyện thành oán linh",
    "Cảnh_báo": [
     "Nửa đêm giật mình thức giấc thi thoảng thấy ngực trống rỗng, ngỡ như sâu thẳm hồn phách bị một sợi tơ vô hình từ xa giật kéo.",
     "Vết rách thức hải đau nhức kịch liệt thêm, chân trời xa xa thoáng hiện oán linh thê thảm rên xiết cùng lực hút âm u lạnh lẽo của tà tháp.",
     "Chiêu hồn tà trận toàn lực phát động, xích sắt vô hình từ hư không vươn ra khoá chặt chủ hồn, toan kéo hẳn nó ra khỏi thức hải nuốt chửng."
    ],
    "Quy_tắc_kỳ_hạn": null
   },
   "Loại_trừ": [
    "Luân Hồi Túc Tuệ",
    "Vô Cấu Lưu Ly Tâm",
    "Linh đài minh kính"
   ],
   "Phong_vị": "Một sợi tàn hồn buộc ma tháp, ngoài muôn dặm xa khoá người sống."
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

/* 由 源码/build.py 从 通用奖池.json + 扩充数据/奖池扩充.json 自动生成，勿手改。 */
const GF_POOL = [{"Tên":"Thư tiến cử ngoại viện Sử Lai Khắc","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Thư tiến cử học phủ đỉnh cấp, nhờ đó miễn sơ thí vào thi và tăng nhẹ Danh vọng thế lực tương ứng; Thần giới đổi thành thiếp tiến cử tuần liệp.","Điểm_rơi":"khác","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực tương ứng với học phủ dòng chính thời đại này hoặc tổ chức Thần giới"},{"Tên":"Phi hoàng thạch thiết tinh (một túi)","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Ba mươi viên ám khí thủ pháp Đường Môn, đúc bằng sắt tinh, thủ pháp thuần thục có thể phá hồn lực hộ thể và đánh đoạn đối phương tích kỹ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Tiêu hao phẩm, sau khi ném ra cần tự mình thu hồi"},{"Tên":"Hàm Sa Xạ Ảnh","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Ám khí cơ quan ở cổ tay, cự ly gần bắn bất ngờ ba mươi sáu cây kim nhỏ, kỳ binh phòng thân của Hồn Sư bậc thấp, nạp đạn tiện lợi.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Kim thép cạn hết phải nạp đạn lại, khó xuyên thủng màn chắn hồn lực bậc cao"},{"Tên":"Bạch Hổ Chủy","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Đoản chuỷ sắc bén chất liệu cứng cỏi, có thể gọt sắt chém cây, thích hợp cho Hồn Sư sơ giai phòng thân cận chiến và thu thập nguyên liệu hồn thú.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":null},{"Tên":"Bình sữa tụ năng cấp 1","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí trữ hồn Cơ sở, bên trong chứa một ít hồn lực tinh thuần, hấp nạp ứng cấp lúc tác chiến có thể giảm nguy cơ cạn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Dùng hết phải nạp thêm hồn lực; Đấu La 1 đổi thành ngọc bội trữ hồn"},{"Tên":"Phôi trầm ngân bách đoán","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Phôi Kim loại rèn nhập môn, kết cấu đều khít, dùng để luyện tay tôi luyện trình độ rèn đúc hoặc chế tạo linh kiện binh khí Cơ sở.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":null},{"Tên":"Thuốc bột ngâm tắm Hồn Sư","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Bột thuốc cố bản thường trực của học viện, ngâm nước ấm có thể xoa dịu vết thương ngầm khi huấn luyện thể năng và tăng cường nhẹ gân cốt Hồn Sư sơ giai.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ từ đoạn 1 đến đoạn 2 Hiệu quả rõ rệt, tổng cộng ba thang"},{"Tên":"Túi tiền thời đại · Tiền lẻ","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Theo Bộ hiện tại quy đổi một trăm Kim hồn tệ hoặc Đồng liên bang, Đấu La tệ tương đương; Thần giới cùng Anh hùng truyện đổi thành vi trần thần lực vào Hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm cấm xuyên bộ dùng lẫn loại tiền, Thần giới cùng Anh hùng truyện không vào Ví tiền"},{"Tên":"Trà thanh tâm ninh thần (hũ)","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Linh trà thảo mộc ôn nhuận, sau khi uống trong Ba ngày minh tưởng không dễ bị tạp niệm khuấy nhiễu, giảm nhẹ mệt mỏi Tinh thần, các giai đoạn hằng ngày đều thích hợp.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không chống được xung kích Tinh thần bậc cao, không thể chồng nhiều tầng"},{"Tên":"Sách ghi chép tâm đắc Kỹ nghệ Cơ sở","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Sổ tay bách công tạp học, bất kỳ Mục Kỹ nghệ nào trên Bảng lam thẫm tăng một ít Tiến độ; không có Bảng đổi thành Nghề phụ Cơ sở tiến bộ nhẹ.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không phá được bình cảnh hồn hoàn và ngưỡng cửa bậc cao của nghề nghiệp"},{"Tên":"Phù vi quang Khí vận","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Mang theo bên mình gần Ba ngày tiểu cát hơi hiện; nếu Từ điều Khí vận của Nhân vật chính chưa đầy 9 điều, có thể nhân cơ hội thêm một Từ điều tích cực bậc trắng.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm giữ mức trần 9 điều cùng 2 màu, không đổi Từ điều ách vận"},{"Tên":"Túi bảo trì hồn đạo cao giai","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa sợi tinh thiết cùng chất trợ hàn hồn lực, có thể tu sửa khẩn cấp hồn đạo khí, cơ giáp hoặc Bộ phận phi Hạt nhân của đấu khải bị hư hại.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Đấu La 1 quy đổi thành hộp tu sửa ám khí tinh vi, không thể sửa chữa thần khí"},{"Tên":"Tiên linh lộ loãng","Phẩm_giai":"Bạch","Xuất_xứ":"斗罗","Ghi_chú":"Thanh lộ ngưng tụ từ tiên linh chi khí cực loãng, cường giả cao giai uống vào sẽ nhuận dưỡng kinh mạch, xoa dịu vết thương ngầm và mệt mỏi sau đại chiến.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Chỉ dùng để nhuận dưỡng hằng ngày, không tăng Cấp hồn lực cũng không đột phá Thần giai"},{"Tên":"Hồi Khí Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Hồi hồn đan hiệu nghiệm tức thì loại ba viên, trong Đấu La sau khi uống lập tức hồi phục ba thành Hồn lực tối đa, duy trì tác chiến khẩn cấp rất tốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Uống nhiều lần trong nửa ngày dược hiệu giảm một nửa, không vượt quá Hồn lực tối đa Hiện tại"},{"Tên":"Túi trữ vật","Phẩm_giai":"Bạch","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Túi vải không gian quy chuẩn của tu chân giới, trong Đấu La tương đương mười mét khối hồn đạo khí trữ vật, nhẹ gọn không tốn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thể cất chứa sinh vật sống, Ràng buộc bên mình chống trộm cắp"},{"Tên":"Bách Thảo Dịch","Phẩm_giai":"Bạch","Xuất_xứ":"Già Thiên","Ghi_chú":"Dược dịch thảo mộc tinh hoa của Linh Hư Động Thiên, trong Đấu La dùng làm linh dược tôi thể giai đoạn thấp, từ từ hồi phục Khí huyết và tôi luyện thể phách thời kỳ đầu.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Cấp 30 trở lên Hiệu quả mờ nhạt, tổng cộng hai bình nhỏ"},{"Tên":"Long Huyết (Bình nhỏ)","Phẩm_giai":"Bạch","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Dược tế tôi thể loài rồng thời đại quái thú, trong Đấu La có thể cường kiện cơ bắp gân cốt một cách ôn hoà, giúp Hồn Sư sơ giai củng cố căn cơ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Loại pha loãng dùng một lần, không chứa uy áp huyết mạch Long Thần"},{"Tên":"Dương Nguyên Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Mười viên đan dược thuần dương nguyên khí, trong Đấu La vừa có thể uống để hồi phục hồn lực và ôn dưỡng kinh mạch, vừa có thể làm Lợi thế giao dịch dị bảo.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Hồn Sư Thuộc tính băng cực hàn phải từ từ hoá giải để phòng ngừa băng hỏa xung đột nhẹ"},{"Tên":"Ngưng Khí Đan (Ba viên)","Phẩm_giai":"Bạch","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Đan dược tụ linh sơ giai, trong Đấu La sau khi uống tốc độ minh tưởng nạp hồn trong nửa tháng hơi tăng, cực kỳ thích hợp cho Hồn Sĩ và Hồn Sư xây dựng nền móng.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực từ đoạn 1 đến đoạn 2, không phá vỡ bình cảnh cấp 10"},{"Tên":"Đại Hoàng Đan","Phẩm_giai":"Bạch","Xuất_xứ":"Tru Tiên","Ghi_chú":"Linh đan bồi nguyên trị thương thường dùng của Thanh Vân Môn, trong Đấu La sau khi uống có thể nhanh chóng cầm máu vết thương ngoài và làm dịu chấn động nội phủ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Đối với đứt lìa chi, kỳ độc và tổn thương nặng do thần lực chỉ có tác dụng xoa dịu"},{"Tên":"Rượu Bắc Lương Lục Ngũ","Phẩm_giai":"Bạch","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Một bầu rượu đục giang hồ nồng đậm, uống vào thêm gan nâng khí, xua tan giá lạnh và mệt mỏi, dùng để kết giao hào kiệt tăng mạnh hảo cảm.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không tăng Cấp tương đương, chỉ nâng cao khí thế và hỗ trợ giao tiếp xã hội"},{"Tên":"An Hồn Phù Chú","Phẩm_giai":"Bạch","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Phù chú khắc văn bạc nguyên chất, trong Đấu La khi kích hoạt có thể an ủi Tinh thần bực bội hỗn loạn và trấn nhiếp oán hồn âm tà, khắc chế tà Hồn Sư giai đoạn thấp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tiêu hao một lần, vô hiệu trước áp chế thần thức cao giai"},{"Tên":"Tụ Linh Đan (Một bình)","Phẩm_giai":"Bạch","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Hoàn ngưng linh cơ sở của Linh Khê Tông, trong Đấu La giúp Hồn Sư sơ giai tụ hợp hồn lực trời đất xung quanh, tu luyện mười ngày tiến bộ vững chắc.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Chỉ hiệu lực từ đoạn 1 đến đoạn 2, tuyệt đối không phá vỡ bình cảnh hồn hoàn"},{"Tên":"Khí Huyết Đan (Ba viên)","Phẩm_giai":"Bạch","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Hoàn bổ máu thường dùng của võ phu, trong Đấu La sau khi uống nhanh chóng hồi phục Khí huyết và xoa dịu nhục thân mất sức, hệ cường công cùng hồn thú đều thích hợp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Không bồi bổ Tinh thần và hồn lực, mỗi ngày uống giới hạn một viên"},{"Tên":"Gia Cát Thần Nỏ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Nỏ mạnh cơ quan tinh xảo của Đường Môn, một lần bắn đồng loạt mười sáu mũi tên phá giáp uy lực, Hồn Sư giai đoạn thấp cũng có thể nhờ đó Uy hiếp Hồn Tôn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2],"Hạn_chế":"Bên trong lắp sẵn bốn mươi tám tên, dùng hết phải tìm thợ rèn chế tạo bổ sung"},{"Tên":"Nhị Thập Tứ Kiều Minh Nguyệt Dạ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí thắt lưng khảm hai mươi tư viên ngọc thạch, mỗi viên ngọc chứa không gian độc lập một mét khối, thuận tiện phân loại cất đồ.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Không thể cất chứa sinh vật sống"},{"Tên":"Bí tịch Huyền Ngọc Thủ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt học luyện tay của Đường Môn, tu thành đôi bàn tay óng ánh như ngọc, có thể chống đỡ kịch độc thông thường ăn mòn và tay không đỡ đòn chém từ vũ khí sắc bén.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Từ sơ học đến nhập vi phải khổ luyện tuần tự"},{"Tên":"Bộ pháp Quỷ Ảnh Mê Tung","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Thân pháp tinh diệu của Đường Môn, bước chân hư thực khó lường, trong thực chiến nâng cao đáng kể khả năng né tránh dịch chuyển và cận chiến quần thảo.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":null},{"Tên":"Huyền Thuỷ Đan","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Linh đan tẩy tuỷ trân tàng của Sử Lai Khắc, bài trừ tạp chất trong cơ thể và giúp Hồn Sư giai đoạn thấp Thăng vững vàng một cấp hồn lực, củng cố căn cơ vững chắc.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2],"Hạn_chế":"Cấp 30 trở lên hiệu nghiệm mờ nhạt; Kẹt bình cảnh thì tích lực đợi hấp thu hồn hoàn giải phóng"},{"Tên":"Võ Hồn Tỉnh Mạch Lộ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dịch tinh lọc Bản nguyên võ hồn một cách ôn hoà, có thể khiến võ hồn phế hoặc bình thường cải thiện tiềm chất theo chiều hướng tốt, tối đa đạt Phẩm chất võ hồn ưu tú.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2],"Hạn_chế":"Không thêm võ hồn mới, võ hồn ưu tú trở lên dùng chỉ củng cố căn cơ"},{"Tên":"Thiên niên Kình Kiều","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Não kiều của hải hồn thú ngàn năm, nướng lửa ăn vào có thể cường kiện kinh mạch thể phách, mở rộng rõ rệt sức chịu đựng Niên hạn khi hấp thu hồn hoàn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Dược tính thiên về táo nhiệt, phải vận công hoá giải để phòng Khí huyết xao động"},{"Tên":"Trầm Ngân Thiên Đoán Nhất Phẩm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Kim loại thượng đẳng giai tài thiên đoán hữu linh, có thể dùng để chế tạo phôi Hạt nhân nhất tự đấu khải hoặc vỏ chính của hồn đạo khí cao giai.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Đấu La 1 quy đổi thành bách luyện tinh ngân giai tài, thuận lợi rèn đúc ám khí và trọng binh khí"},{"Tên":"Khế ước vào Thăng Linh Đài bạo động","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Khế ước đặc hứa của Truyền Linh Tháp, có thể miễn phí vào Thăng Linh Đài ảo để tôi luyện Niên hạn hồn linh; Đấu La 1 và Đấu La 2 quy đổi thành bí cảnh liệp thú đồ.","Điểm_rơi":"khác","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Vết thương trong Thăng Linh Đài tính theo Khí huyết hình chiếu, thu hoạch thật"},{"Tên":"Tôi luyện Niên hạn hồn hoàn trăm năm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Quầng sáng Bản nguyên hồn thú tinh khiết, khiến một hồn hoàn sẵn có của Nhân vật chính tăng thêm năm trăm năm Niên hạn, tăng cường uy năng hồn kỹ của hoàn đó.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thêm số hoàn mới, tổng Niên hạn không vượt quá mức trần chịu đựng của thể phách Hiện tại"},{"Tên":"Túi tiền thời đại · Hậu tư","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Quy đổi thành ba nghìn Kim hồn tệ theo Bộ hiện tại hoặc Đồng liên bang, Đấu La tệ tương đương giá trị; Thần giới và Anh hùng truyện quy đổi thành thần tinh thuần khiết đưa vào Hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ loại tiền tệ của bộ hiện tại, Thần giới và Anh hùng truyện không vào Ví tiền"},{"Tên":"Bách Chiến Thân Pháp Thục Luyện Ấn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tiến độ của một mục hồn kỹ hoặc thể phách bất kỳ trên Bảng Thâm Lam tăng mạnh; nếu không có Bảng thì quy đổi thành thân pháp đã có hoặc một môn hồn kỹ thuần thục thêm một bậc.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không trực tiếp phá vỡ bình cảnh hồn hoàn và Tầng thứ lớn"},{"Tên":"Sổ tay thần quan tuần giới","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép sở kiến sở văn tuần săn ở Thần giới cùng bí quyết khống thần, nghiên cứu có thể tăng một ít Điểm số tinh thần lực và mở rộng nhận thức về vị cách thần linh.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[4,5],"Hạn_chế":"Tuyệt đối không ban tặng thần vị hoặc thần khảo, chỉ trợ giúp thức hải ngưng luyện"},{"Tên":"Phôi đáy thần đoán Lam Dựng Đồng","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Phôi thô Kim loại hiếm của tinh hệ Long Mã, thích hợp đúc đấu khải và hồn đạo khí cao giai; Đấu La 1 đến Đấu La 3 quy đổi thành khối Trầm Ngân Biển Sâu.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Phải qua rèn đúc mới thành khí, bản thân không tăng chiến lực"},{"Tên":"Trúc Cơ Linh Dịch","Phẩm_giai":"Hoàng","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Dược dịch tẩy tuỷ do Tiêu Viêm luyện chế, trong Đấu La ngâm mình bảy ngày có thể củng cố kinh mạch giai thấp, tăng tốc tu luyện và tăng khả năng chịu áp lực từ hồn hoàn.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2],"Hạn_chế":"Từ cấp 30 trở lên hiệu quả rất nhỏ, giới hạn dùng một lần"},{"Tên":"Trúc Cơ Đan","Phẩm_giai":"Hoàng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Linh đan phá cảnh, trong Đấu La trợ giúp Hồn Sĩ đến Hồn Vương đột phá tiểu giai và bù đủ từ một đến hai cấp hồn lực, căn cơ càng vững chắc.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Kẹt bình cảnh cấp 10 thì tích luỹ lực đợi hấp thu hoàn giải phóng, không vượt Tầng thứ lớn"},{"Tên":"Nguyên Thạch (khối nhỏ)","Phẩm_giai":"Hoàng","Xuất_xứ":"Già Thiên","Ghi_chú":"Khối Nguyên Thạch chứa tinh khí trời đất, trong Đấu La có thể quy đổi thành tiền tệ dồi dào của phần tương ứng, hoặc trực tiếp hấp nạp để tăng tốc hồi phục hồn lực.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Thần giới và Anh hùng truyện không vào Ví tiền, chuyển vào Hành trang làm tinh khí tinh thể"},{"Tên":"Chân huyết hung thú (pha loãng)","Phẩm_giai":"Hoàng","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Bảo huyết pha loãng của Thái Cổ Di Chủng, trong Đấu La dùng làm huyết dịch tắm tôi thể như hồn thú cao giai, cường kiện Khí huyết, hồn thú dùng cũng làm tráng kiện huyết mạch.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Phải dùng lửa ấm pha loãng tắm thuốc, tránh nuốt chửng giai cao để phòng nổ huyết"},{"Tên":"Cửu Trọng Lôi Đao (ba tầng đầu)","Phẩm_giai":"Hoàng","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Ba tầng đầu của đao pháp điệp kình Cực Hạn Võ Quán, trong Đấu La dùng làm võ kỹ phát lực ám kình cận chiến, không Tiêu hao thêm hồn lực mà tăng bộc phát.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Uy lực chịu hạn chế bởi khả năng chịu áp lực của nhục thân và binh nhận, không thể vượt đoạn cưỡng sát"},{"Tên":"Thái Cực Huyền Thanh Đạo (quyển Ngọc Thanh)","Phẩm_giai":"Hoàng","Xuất_xứ":"Tru Tiên","Ghi_chú":"Quyển đầu nội công chính thống của Thanh Vân Môn, trong Đấu La dùng làm pháp minh tưởng trung chính bình hoà, củng cố vận chuyển hồn lực và có thể sơ bộ thông hiểu ngự vật.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Chỉ gồm bốn tầng đầu Ngọc Thanh, gặp bình cảnh vẫn phải hấp thu hồn hoàn"},{"Tên":"Tú Đông Xuân Lôi (song đao)","Phẩm_giai":"Hoàng","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Cặp danh đao Bắc Lương một thanh nhẹ nhàng thanh thoát một thanh trầm trọng, trong Đấu La tương đương binh nhận tinh lương cấp Thiên Đoán, sắc bén và cực kỳ dễ dẫn hồn lực.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Thuộc danh đao phàm binh, không kèm theo hồn kỹ tự thân"},{"Tên":"Ghim cài áo Thái Dương","Phẩm_giai":"Hoàng","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ghim cài áo chim Thái Dương hoàng kim ám sắc, trong Đấu La đeo vào có thể toả ra hơi ấm quang minh, khắc chế âm độc của tà võ hồn và bảo hộ thức hải thanh minh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Người sở hữu võ hồn hắc ám hoặc tà võ hồn khi đeo sẽ chịu hạn chế bởi đau đớn bỏng rát"},{"Tên":"Tử Khí Ngự Đỉnh Công","Phẩm_giai":"Hoàng","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Công pháp thổ nạp Hương Vân Sơn, trong Đấu La dẫn tử khí trời đất mở rộng nội tình kinh mạch, cần mẫn tu luyện lâu dài tăng nhẹ tốc độ hồi phục hồn lực.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Có hiệu quả theo tuần tự, không trực tiếp phá vỡ bình cảnh hồn hoàn"},{"Tên":"Vọng Khí Thuật (quyển sơ giai)","Phẩm_giai":"Hoàng","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Pháp môn quan khí của thuật sĩ Khâm Thiên Giám, trong Đấu La có thể xem lời đoán nguỵ, thu liễm khí cơ và phán đoán sơ bộ mạnh yếu hồn lực cùng hung cát của Mục tiêu.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không thể nhìn thấu người cao hơn bản thân một Tầng thứ lớn hoặc bị thần thức che giấu"},{"Tên":"Long Tu Châm (bản tinh phát kim)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ba cây kỳ châm phát kim mảnh như sợi tóc, gặp hồn lực liền co lại khoan sâu vào cơ thể, là kỳ môn ám khí cực khó đề phòng của Đường Môn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Vật phẩm Tiêu hao một lần, khó xuyên qua hồn lực hộ thể của Phong Hào Đấu La"},{"Tên":"Như Ý Bách Bảo Nang","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí trữ vật bảo quản thực vật đỉnh cấp, bên trong có không gian rộng lớn, có thể trữ tiên thảo kỳ dược mà khiến dược tính không mất đi mảy may.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Có thể chứa kỳ trân cỏ cây cùng khí vật, không thể cất giữ thú sống và người"},{"Tên":"Ám Khí Bách Giải toàn quyển","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tổng cương cơ quan ám khí và thủ pháp Đường Môn, nghiên tập có thể tăng mạnh tạo nghệ chế tạo ám khí cùng thiết kế cơ quan hồn đạo.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đúc ám khí cao giai vẫn phải gom đủ vật liệu Kim loại tương ứng"},{"Tên":"Huyền Thiên Công (nội môn thiên)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Nội công Hạt nhân Đường Môn, hồn lực tinh thuần miên trường, tăng tốc hồi phục và kinh mạch rộng dẻo dai, tu luyện ở mỗi giai đều có lợi ích lâu dài.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Kẹt bình cảnh cấp 10 vẫn phải hấp thu hồn hoàn trước mới có thể Thăng tiếp"},{"Tên":"Tử Cực Ma Đồng (Giới Tử Cảnh)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn đồng thuật Đường Môn, tăng mạnh Điểm số tinh thần lực, nhìn thấu sơ hở nhỏ nhặt, và kèm theo xung kích chấn nhiếp Tinh thần Cơ sở.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Phải sớm hấp thu tử khí đông lai cần cù tu luyện, không vượt mức trần Tinh thần của phần tương ứng"},{"Tên":"Bát Biện Tiên Lan","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm ôn hoà của Băng Hỏa Lưỡng Nghi Nhãn, cố bản bồi nguyên khử tạp chất, khiến Nhân vật chính trong nửa năm sau đó nâng cao rõ rệt hiệu suất tu luyện minh tưởng.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Dược tính phát huy từ từ, không trực tiếp xông phá bình cảnh hồn hoàn"},{"Tên":"Cửu Phẩm Tử Chi","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Linh chi cấp Dược Vương ở Băng Hỏa, cố bản bồi nguyên, sau khi uống trực tiếp tăng tiến hồn lực từ hai đến ba cấp và tẩm bổ Khí huyết.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Kẹt bình cảnh thì tích luỹ lực trước đợi hấp thu hoàn giải phóng, từ cấp 60 trở lên hiệu quả giảm"},{"Tên":"Thăng Hồn Đan","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Linh đan phá giai quý hiếm của Sử Lai Khắc, luyện chế riêng cho Hồn Sư trung giai, sau khi uống hồn lực tinh thuần ngưng thực và Thăng chắc một cấp.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[2,3],"Hạn_chế":"Từ Hồn Tôn đến Hồn Vương hiệu quả tốt; Kẹt bình cảnh tích luỹ lực đợi hấp thu hoàn giải phóng"},{"Tên":"Khiên Vô Địch (cấp 6)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí phòng ngự cấp 6, trong ba hơi thở sau khi kích hoạt có thể kháng trực diện đòn dốc toàn lực cấp Hồn Đế đến Hồn Thánh, là trang bị tốt để thoát hiểm lúc tuyệt cảnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Nạp năng lượng tốn Ba ngày, không thể đỡ trực diện sát chiêu từ Phong Hào trở lên"},{"Tên":"Loạn Phi Phong Chuỳ Pháp","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ mượn lực điệp kích của Hạo Thiên Tông, liên chuỳ mượn thế tăng biên độ lực đạo từng tầng, cực kỳ thích hợp cho võ hồn hệ lực lượng và cường công bằng vũ khí nặng.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Đòn đánh liên hoàn gián đoạn phải tích thế lại, Tiêu hao Khí huyết khá lớn"},{"Tên":"Khế ước ấn hồn linh nghìn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khế ấn linh thức hồn thú nghìn năm ôn hoà, từ cuối Đấu La 2 có thể dung hợp làm hồn linh thay hoàn, Đấu La 1 quy đổi thành hồn hoàn nghìn năm tự nguyện.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Phải đợi hồn lực đạt bình cảnh mới hấp thu, không vượt mức trần chín hoàn bình thường"},{"Tên":"Tôi luyện Niên hạn hồn hoàn vạn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ tinh hoa hồn linh, khiến một hồn hoàn đã có của Nhân vật chính nâng cao Niên hạn ba nghìn năm, tăng cường rõ rệt uy năng hồn kỹ của hoàn đó.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Không tăng thêm số lượng hoàn, sau khi nâng cao không vượt mức trần chịu đựng của nhục thân"},{"Tên":"Cốt phù thông hành Long Cốc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cốt phù chứa tàn tức của cổ long, có thể mở ra cơ duyên tìm bảo vật ở ngoại vi Long Cốc và tăng nhẹ độ thân hoà với Long tộc; Đấu La 1/2 quy đổi thành phù dẫn đường hải đảo.","Điểm_rơi":"khác","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Chỉ làm tín vật vào sân và cơ duyên, không trực tiếp kèm theo chiến lực"},{"Tên":"Cơ duyên Từ điều dẫn (Tím)","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khí cơ u minh dẫn dắt, ban cho Nhân vật chính một Từ điều Khí vận chính diện giai Tím, khiến cho tao ngộ về sau thêm phần trợ lực.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ mức trần 9 điều và 2 Thải, khi đủ số lượng chỉ đổi vận may không triệt tiêu vận rủi"},{"Tên":"Huyền Trọng Xích","Phẩm_giai":"Tử","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Trọng xích bằng Địa Linh Thạch, tại Đấu La mang vác nặng có thể tôi luyện thể phách và mài giũa khả năng khống chế hồn lực, khi dỡ áp lực bộc phát cận chiến tăng mạnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3],"Hạn_chế":"Nặng hơn ngàn cân, giai đoạn thấp cần lượng sức mang vác tránh tổn thương gân cốt"},{"Tên":"Đại Diễn Quyết (sơ thiên)","Phẩm_giai":"Tử","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Hai tầng đầu của thần công luyện thần, tại Đấu La tăng mạnh điểm số tinh thần lực và có thể nhất tâm đa dụng, cực kỳ có lợi cho việc thao túng nhiều hồn đạo khí.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Tu tập khá hao tâm thần, mức tăng tinh thần lực vẫn bị phong mức trần theo bộ hiện tại"},{"Tên":"Nguyên Thiên Thư (tàn thiên)","Phẩm_giai":"Tử","Xuất_xứ":"Già Thiên","Ghi_chú":"Tàn quyển bí lục tầm nguyên khán mạch, tại Đấu La hoá thành tuyệt học tìm quặng tìm bảo vật và nhận biết địa thế, giúp tìm kiếm tiên thảo, quặng mỏ và di tàng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Thiên về thăm dò tìm báu vật, không trực tiếp cung cấp uy năng đối chiến trực diện"},{"Tên":"Đả Thần Thạch (mảnh vỡ)","Phẩm_giai":"Tử","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Mảnh đá kỳ dị, tại Đấu La ném ra mang kỳ hiệu phá giáp chấn hồn lại thông hiểu suy diễn trận văn, có thể kiêm làm ám khí và đá phụ trợ khắc ấn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Mảnh vỡ không phải Thập Hung thể sống, uy lực công phạt bị phong mức trần theo cấp tương đương của người nắm giữ"},{"Tên":"Độn Thiên Thoa","Phẩm_giai":"Tử","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Phi thoa tổ hợp niệm lực, tại Đấu La đóng vai hồn đạo khí tinh thần cao giai, dựa vào tinh thần lực ngự sử kiêm cả phi hành, khoan đâm và hộ thuẫn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Cần tinh thần lực từ Linh Thông cảnh trở lên để giá ngự, uy lực bị phong mức trần theo giai đoạn hiện tại"},{"Tên":"Thiên Lân Cổ Kích","Phẩm_giai":"Tử","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Trọng kích cổ mộ kèm thế kích Thiên Lân, tại Đấu La đóng vai trọng binh khí cường công cao giai, vung chém mang theo sát khí vảy rồng và mũi nhọn phá giáp.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Uy lực bị phong mức trần theo hồn lực và thể phách của người nắm giữ, không vượt tầng thứ lớn"},{"Tên":"Tinh Thần Ma Bàn Quán Tưởng Pháp","Phẩm_giai":"Tử","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Pháp môn ngưng cối xay trong thức hải tôi luyện niệm lực, tại Đấu La làm tinh thuần điểm số tinh thần chi hải, đồng thời tăng cường rõ rệt năng lực kháng mị hoặc tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Mỗi ngày tĩnh tu giới hạn một tuần hương, kiêng kỵ ép buộc quá độ làm tổn thương thức hải"},{"Tên":"Thương Tâm Hoa","Phẩm_giai":"Tử","Xuất_xứ":"Tru Tiên","Ghi_chú":"Bí bảo hoa ngọc trắng muốt, tại Đấu La rải cánh hoa ngợp trời mê hoặc tâm thần lại giấu độc tính mãnh liệt, đóng vai hồn đạo khí cao giai hệ khống chế và hệ độc.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Uy năng bị phong mức trần theo cấp tương đương của nhân vật chính, không phá được miễn dịch tinh thần cực cao"},{"Tên":"Lưỡng Tụ Thanh Xà Kiếm Quyết","Phẩm_giai":"Tử","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Chiêu kiếm trứ danh của kiếm thần, tại Đấu La hoá thành tuyệt kỹ kiếm khí sắc bén tự sáng tạo, hai ống tay áo ánh xanh cuộn trào, cực kỳ giỏi tập kích tầm trung và gần.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tu giả khí võ hồn hoặc kiếm đạo càng tốt, tiêu hao hồn lực tính theo hồn kỹ đồng giai"},{"Tên":"Dương Viêm Phù Chú","Phẩm_giai":"Tử","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ba tấm phù chú liệt dương đúc bằng vàng kim, tại Đấu La thôi động sẽ bộc phát quang diễm rực lửa thần thánh, chuyên khắc chế tà võ hồn bóng tối và vong linh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tổng cộng ba tấm vật phẩm tiêu hao, uy lực bị phong mức trần theo sát chiêu cường công cùng giai đoạn"},{"Tên":"Hàn Môn Dưỡng Niệm Quyết","Phẩm_giai":"Tử","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Bí pháp lấy hàn ngưng niệm, tại Đấu La tăng mạnh điểm số tinh thần lực và cường hoá khả năng khống chế sân băng hàn, tu giả hệ băng làm ít công nhiều.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tu giả thuộc tính hỏa tu tập cần tiến hành chậm rãi để phòng băng hỏa xung khắc"},{"Tên":"Mảnh vỡ Địa Thư (kính đơn)","Phẩm_giai":"Tử","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Gương nhỏ bằng ngọc thạch, tại Đấu La đóng vai hồn đạo khí chứa đồ cầm tay 50 mét khối, đồng thời có thể khắc ghi lại tin nhắn một chiều để truyền tin cho người thân và bạn bè.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Chỉ gồm chứa đồ và để lại tin nhắn cự ly ngắn, không kèm chức năng trò chuyện nhóm xuyên thời không"},{"Tên":"Bạo Vũ Lê Hoa Châm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cơ quát ám khí thứ hai của Đường Môn, bên trong đặt 27 cây kim Trầm Ngân Biển Sâu, uy thế phát ra đột ngột đủ để trọng thương Hồn Thánh cho đến Phong Hào.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Một hộp cơ quan 27 cây kim, bắn xong phải tìm Thần Tượng chế tác lại kim bạc"},{"Tên":"Kê Quan Phượng Hoàng Quỳ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm thuần dương từ Băng Hỏa, giúp võ hồn thuộc tính hỏa hoặc loài cầm trừ khử tạp chất tà hỏa, đề thuần bản nguyên và thăng phẩm chất võ hồn.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đủ tam sinh chỉ theo hướng tiến hoá không thêm võ hồn thứ tư, tối đa thần cấp"},{"Tên":"Thuỷ Tiên Ngọc Cơ Cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tiên phẩm Băng Hỏa, nhuận gân bổ cốt, khí tức thông suốt, sau khi dùng hồn lực tiến thẳng và cải thiện rõ rệt tốc độ tu luyện cùng thể phách về sau.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Kẹt bình cảnh tích lực đợi hấp thu hoàn phóng thích, tuyệt đối không phá mức trần của bộ hiện tại"},{"Tên":"U Hương Khỉ La Tiên Phẩm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Dược vương tiên phẩm, mang theo bên mình có thể khắc chế trăm độc thế gian và trung hoà sương độc, bảo hộ tâm thần khỏi chướng khí độc xâm nhập, chí bảo kháng độc trong quần chiến.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Chỉ khắc kỳ độc và chướng khí, không chống đỡ được áp chế bằng hồn lực cùng thần lực thuần tuý"},{"Tên":"Lam Ngân Lĩnh Vực (hạt giống thảo mộc)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phôi thai lĩnh vực thiên phú thân hoà thực vật, nơi cỏ cây tươi tốt cảm tri và dòng hồi lưu hồn lực tăng mạnh, có thể theo thực lực từng bước tiến hoá.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Thuộc lĩnh vực bình thường, chịu ảnh hưởng từ môi trường và không thể áp chế lĩnh vực thần cấp"},{"Tên":"Hồn Cốt Chân Trái Truy Phong Chi Cấp Tốc Tiền Hành","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái hệ phong vạn năm, ban cho kỹ năng đạp không cực tốc và bộc phát tật ảnh, nâng cao mạnh khả năng truy đuổi đào tẩu mẫn công và né tránh vượt cấp.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Vị trí chân trái đã chiếm thì giảm quy đổi thành cốt gốc tăng niên hạn 5000 năm hoặc vào hành trang"},{"Tên":"Đầu Cốt Trí Tuệ Chi Tinh Thần Ngưng Tụ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt đầu 50.000 năm hiếm thấy, tăng mạnh điểm số tinh thần lực và đính kèm hồn cốt kỹ tia sáng tinh thần khống chế mạnh, tiên thủ trong quần chiến cực mạnh.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Vị trí đầu cốt đã chiếm thì giảm quy đổi thành điểm số tinh thần lực tăng mạnh hoặc vào hành trang"},{"Tên":"Hồng Trần Tí Hữu (hồn đạo khí hộ thân)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bộ kích hoạt hộ thân đỉnh phong Minh Đức Đường, gặp sát chiêu chí mạng sẽ tự động mở màn chắn cao giai cản lại một kiếp, đổi lấy cơ hội thoát hiểm.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Sau khi kích hoạt phải hồi chiêu 7 ngày điểm danh, không thể gượng chống thần uy vượt tầng thứ lớn"},{"Tên":"Bản vẽ hạt nhân cơ giáp cấp đen","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Toàn cảnh bản vẽ thiết kế và chế tạo siêu cấp cơ giáp, tăng mạnh tạo nghệ thiết kế chế tạo; Đấu La 1/2 giảm quy đổi thành bản vẽ chiến xa hồn đạo cỡ lớn cao giai.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Giá ngự cơ giáp cấp đen cần Hồn Đế và tinh thần lực từ Linh Hải cảnh trở lên"},{"Tên":"Hoàng Kim Long Thể (huyết mạch sơ giai)","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thôi động khí huyết hoá lân phiến hoàng kim hộ thể tăng lực, cường công chống đòn thời gian ngắn sánh ngang cự thú đồng giai, hồn thú đạt được cũng tăng cường uy áp huyết mạch.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Tiêu hao khí huyết chứ không phải hồn lực, uy năng bị phong mức trần theo cấp tương đương"},{"Tên":"Tuỷ Tôi Luyện Hồn Hoàn Mười Vạn Năm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tuỷ bản nguyên hồn thú mười vạn năm tinh thuần, khiến niên hạn của một hồn hoàn cao giai tăng 15.000 năm, có thể giúp bước vào hồng hoàn mười vạn năm.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Không thêm mới số hoàn, tổng niên hạn không vượt quá sức chịu đựng nhục thân hiện tại của nhân vật chính"},{"Tên":"Tráp Tinh Thạch Thiên Dưỡng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch Thiên Dưỡng quý hiếm của Tinh hệ Long Mã, quy đổi thành tiền tệ thời đại kếch xù theo bộ hiện tại; Thần giới và Anh hùng truyện giảm quy đổi thành thần tinh độ thuần cao vào hành trang.","Điểm_rơi":"Ví_tiền","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ loại tiền tệ của bộ hiện tại, Thần giới và Anh hùng truyện không vào Ví tiền"},{"Tên":"Dẫn Lộ Thí Luyện Hải Thần Chi Quang","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mượn uy áp bậc thang Hải Thần Chi Quang tôi thể ngộ đạo 10 ngày điểm danh, cực kỳ củng cố căn cơ hồn lực và tăng kháng áp tinh thần, mở rộng tiềm năng vững chắc.","Điểm_rơi":"khác","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Chỉ mượn uy áp bậc thang mài giũa, tuyệt đối không trực tiếp ban cho thần khảo hoặc thần vị"},{"Tên":"Tinh Thạch Phá Cảnh Ngộ Đạo Thâm Lam","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bất kỳ mục không phải bình cảnh nào trên bảng Thâm Lam tiến thẳng một tầng; không có bảng thì giảm quy đổi thành một môn công pháp hạt nhân hoặc hồn kỹ tự sáng tạo nhảy vọt đến tinh thông.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ bình cảnh hồn hoàn, không thể vượt hoàn cưỡng ép thăng cấp hồn lực"},{"Tên":"Áp Chế Vận Rủi Phù","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Khiến một từ điều vận rủi đang hiệu lực của nhân vật chính chuyển sang trạng thái áp chế nhằm làm chậm phản phệ; nếu không có vận rủi thì tặng một từ điều chính diện giai đỏ.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Không thể trực tiếp xoá bỏ tử kiếp tuyệt đối, đồng thời không vượt mức trần 9 điều và 2 Thải"},{"Tên":"Bồ Đề Hoá Thể Diên","Phẩm_giai":"Hồng","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Lục phẩm hiếm đời linh dịch, tại Đấu La có thể trừ khử bá đạo kỳ độc, tẩy rửa thân thể cùng trợ giúp xung kích cao giai tiểu cảnh, căn cơ không tì vết.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Kẹt bình cảnh trước tích lực đợi hấp thu hoàn, tuyệt không vượt đại tầng thứ"},{"Tên":"Phong Lôi Dực","Phẩm_giai":"Hồng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Phong lôi độn tốc bí bảo, tại Đấu La tương đương cao giai phong lôi phi hành hồn đạo khí, cực tốc truy địch cùng tuyệt cảnh độn đào vô song.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Độn tốc theo Nhân vật chính Cấp tương đương phong đỉnh, không vượt đại tầng thứ phá không"},{"Tên":"Bồ Đề Tử","Phẩm_giai":"Hồng","Xuất_xứ":"Già Thiên","Ghi_chú":"Cổ sát ngộ đạo phật bảo, tại Đấu La mang bên mình Bế quan có thể tăng mạnh tinh thần lực Điểm số, cùng cực lớn gia tốc lĩnh vực cùng tự sáng tạo kỹ lĩnh ngộ.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Trợ ngộ đạo không trực tiếp cộng Cấp hồn lực, chịu ước thúc mức trần Tinh thần Bộ hiện tại"},{"Tên":"Huyết Lạc Tinh (một viên)","Phẩm_giai":"Hồng","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Huyết Lạc thế giới kỳ tinh, tại Đấu La nhẫn kịch thống luyện hoá có thể tăng mạnh nhục thân gien cùng không gian khế hợp, nội hàm chiến lực tăng vọt.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Dung hợp cực đau cùng cả đời giới hạn dung ba viên, nghiêm thủ Bộ hiện tại phong đỉnh"},{"Tên":"Đại Hoang Tù Thiên Chỉ (quyển bốn ngón)","Phẩm_giai":"Hồng","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Đại Hoang cổ tông tạo hoá võ học, tại Đấu La hoá thành tứ trọng tiến dần tự sáng tạo tuyệt kỹ, uy thế ngón tay trấn áp có thể phá phòng ngự đồng giai.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Trọng cao Tiêu hao cực lớn hồn lực, uy năng theo Cấp tương đương phong đỉnh"},{"Tên":"Cực Cảnh Linh Thức Cảm Ngộ","Phẩm_giai":"Hồng","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Một tia huỷ diệt cực cảnh duệ ý, tại Đấu La khiến ba trận thực chiến tinh thần xung kích cùng công phạt xuyên thấu tăng vọt, đồng giai cực khó đỡ nổi.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Giới hạn ba trận kích chiến, quá cương dễ gãy cùng không thể vượt Cấp cưỡng sát thần linh"},{"Tên":"Thiên Nha Thần Kiếm","Phẩm_giai":"Hồng","Xuất_xứ":"Tru Tiên","Ghi_chú":"Cửu thiên chính đạo linh kiếm, tại Đấu La tương đương quang lôi thần thánh hệ cao giai khí binh, hạo nhiên kiếm khí chuyên khắc tà võ hồn cùng âm sát.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Tà võ hồn người tu luyện khó có thể ngự trị, uy năng theo giai đoạn người cầm phong đỉnh"},{"Tên":"Đại Hoàng Đình (ba tầng quán đỉnh)","Phẩm_giai":"Hồng","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Võ Đang hạo nhiên đạo môn nội lực, tại Đấu La hoá thành tinh thuần hồn lực trợ Thăng tiểu giai cùng mở rộng kinh mạch, dư vị kéo dài hộ thân.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[2,3,4],"Hạn_chế":"Kẹt mười Cấp bình cảnh tích lực đợi hấp thu hoàn phóng thích, tuyệt không vượt đại tầng thứ"},{"Tên":"Thâm Hồng Nguyệt Miện","Phẩm_giai":"Hồng","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Phi hồng kỳ sức, tại Đấu La kích phát có thể mở ra phi hồng trăng tròn lĩnh vực, tăng mạnh độn tốc tự lành cùng ổn định thức hải phòng điên cuồng.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thuộc bình thường cao giai lĩnh vực, không thể áp chế thần cấp lĩnh vực"},{"Tên":"Vĩnh Dạ Tán","Phẩm_giai":"Hồng","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Hắc quang hộ thể linh tán, tại Đấu La giương mở hình thành đại phạm vi phòng hộ kết giới cùng hấp thu năng lượng xung kích, phòng ngự quần chiến cực tốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Cường độ phòng ngự theo hồn lực người cầm phong đỉnh, không cản thần kích vượt đại tầng thứ"},{"Tên":"Thiên Địa Nhất Đao Trảm (thiên đao ý)","Phẩm_giai":"Hồng","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Chứa đạo vận võ phu không gì cản nổi, tại Đấu La hoá thành tự sáng tạo tuyệt kỹ bộc phát cao, tụ lực một đao cực giỏi phá phòng trảm trận.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vung ra sau Khí huyết hồn lực sụt giảm dữ dội, uy lực theo Cấp tương đương phong đỉnh"},{"Tên":"Vọng Xuyên Thu Thuỷ Lộ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa tiên phẩm, trợ tu đồng thuật cùng bạo tăng tinh thần lực Điểm số, có thể nhìn thấu ẩn nấp cùng sơ hở ảo tượng, chí bảo hệ tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Phải tĩnh tâm minh tưởng Ba ngày luyện hoá, không vượt mức trần tinh thần lực Bộ hiện tại"},{"Tên":"Kỳ Nhung Thông Thiên Cúc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa trung tính tiên phẩm, ăn vào Khí vận tứ chi huyết thông bát mạch, luyện thành thể phách kim cương bất hoại, chịu áp lực hồn hoàn tăng lớn.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Không phá bình cảnh hồn hoàn, tăng phúc thể phách theo giai đoạn Hiện tại hợp lý phong đỉnh"},{"Tên":"Khỉ La Uất Kim Hương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Băng hỏa hoa quý tiên phẩm, dẫn thiên địa linh khí trợ khí võ hồn hoặc thực vật võ hồn Tiến hoá lương tính thăng phẩm, phá vỡ hạn chế bẩm sinh.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Đủ tam sinh chỉ theo hướng tiến hoá không thêm võ hồn thứ tư, tối đa thần cấp"},{"Tên":"Băng Hỏa Luyện Kim Thân Bí Tuyền","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mượn Liệt Hỏa Hạnh Kiều Sơ cùng Bát Giác Huyền Băng Thảo điều hoà tuyền lực tôi thể, nhận băng hỏa song kháng cùng nội hàm nhục thân cường hoành.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Phải cắn răng cùng chống dược lực băng hỏa, nghiêm thủ giai đoạn Hiện tại phong đỉnh"},{"Tên":"Bát Chu Mâu (ngoại phụ cốt ấu thái)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngoại phụ hồn cốt có thể trưởng thành cực hiếm thấy, mang phong mang kịch độc cùng tiềm chất thôn phệ, theo Cấp hồn lực Nhân vật chính tuần tự Tiến hoá.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Vị trí ngoại phụ đã chiếm thì chuyển thành ngoại phụ cốt cũ tôi luyện hoặc vào Hành trang"},{"Tên":"Phật Nộ Đường Liên (một quả)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đỉnh cao cơ quan ám khí Đường Môn, uy năng bộc phát của một quả đủ để trọng thương thậm chí trảm sát Phong Hào Đấu La, uy hiếp chiến lược cực mạnh.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Tiêu hao một lần, không thể đánh xuyên đại tầng thứ thần linh nắm giữ thần vị"},{"Tên":"Đại Tu Di Chuỳ Bí Truyền","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hạo Thiên Tông chí cao bí pháp, đem hồn hoàn nổ tung hoá thành lực bộc phát thuần tuý, đổi lấy uy năng vượt Cấp cực lớn trong thời gian ngắn, phá địch tuyệt cảnh.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Nổ hoàn xong lập tức rơi vào cạn hồn lực cùng suy yếu nặng, không vượt đại tầng thứ"},{"Tên":"Sát Thần Lĩnh Vực (tàn ấn)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng đọng sát khí nồng liệt nhất của Sát Lục Chi Đô, mở ra làm yếu Thuộc tính Đối thủ cùng tăng phúc sát thế bản thân, theo thực chiến huyết chiến có thể Tiến hoá.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thuộc bình thường thiên phú lĩnh vực, không thể áp chế thần cấp lĩnh vực"},{"Tên":"Lam Ngân Hoàng Hữu Thối Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mười vạn năm sinh mệnh hữu thối cốt, kèm song kỹ lăng không phi hành cùng xuân phong xuy hựu sinh tự lành đứt chi siêu cường, khả năng duy trì đứng đầu đồng giai.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vị trí chân phải đã chiếm thì chuyển thành Niên hạn cốt cũ tăng vọt hoặc vào Hành trang"},{"Tên":"Thái Thản Cự Viên Tả Tí Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mười vạn năm lực lượng tả tí cốt, kèm song tuyệt kỹ Thái Thản Thương Khung Phá cùng Trọng Lực Nê Chiểu, khống chế hay cường công đều có bộc phát khủng bố.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[4,5],"Hạn_chế":"Vị trí cánh tay trái đã chiếm thì chuyển thành Niên hạn cốt cũ tăng ba vạn năm hoặc vào Hành trang"},{"Tên":"Ám Kim Khủng Trảo Hùng Hữu Chưởng Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hiếm đời cường công hữu tí chưởng cốt, kèm tuyệt kỹ xé rách Ám Kim Khủng Trảo, sắc bén vô song có thể phá giáp kiên cố cùng có tiềm năng trưởng thành.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Vị trí cánh tay phải đã chiếm thì chuyển thành Niên hạn cốt cũ thăng Cấp hoặc vào Hành trang"},{"Tên":"Sinh Linh Thủ Vọng Chi Nhận (khắc đao)","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Phệ Linh khắc đao dung hợp Sinh Linh Chi Kim biến thành liệt bảng thần đao, tăng mạnh tỷ lệ khắc ấn Hạt nhân hồn đạo cùng đấu khải pháp trận đồng thời mang sinh cơ.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Không có Phệ Linh phản phệ, Giai vị thành khí vẫn chịu giai đoạn Hiện tại của Nhân vật chính phong đỉnh"},{"Tên":"Cực Trí Huyền Băng Tuỷ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hàn tuỷ do băng cực thần tinh ở Cực Bắc biến thành, có thể khiến võ hồn hệ băng hoá ra Thuộc tính Cực Trí chi Băng, có áp chế mạnh đối với băng hỏa bình thường.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Đầy tam sinh chỉ đi Tiến hoá không thêm võ hồn thứ tư, không phải hệ băng đổi thành vào Hành trang"},{"Tên":"Càn Khôn Tạo Hoá Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tiên đan vô thượng do Băng Hỏa dược linh luyện chế, khiến Phong Hào Đấu La hồn lực đại tiến cùng củng cố nội hàm cực hạn, trừ bỏ ám tật cao giai.","Điểm_rơi":"Cấp_hồn_lực","Bậc_cường_độ":[4,5],"Hạn_chế":"Đấu La 1 đến Đấu La 3 nhân gian phong đỉnh Cấp 99, tuyệt không trực tiếp thành thần"},{"Tên":"Thiên Đoán Thần Tượng Thủ Trát Cùng Trầm Ngân Chuỳ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển rèn đúc cùng bảo chuỳ uẩn hàm áo nghĩa dẫn lôi phú mệnh, tăng mạnh tạo nghệ rèn đúc, trợ giúp từ tông tượng vững bước xung kích cảnh giới Thần Tượng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Thành Thiên Đoán Thần Tượng vẫn cần hồn lực cùng tinh thần lực bản thân đạt chuẩn"},{"Tên":"Thẻ Tấn Giai Chính Vận","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khiến Nhân vật chính một Từ điều Khí vận chính diện Từ giai hồng trở xuống trực tiếp Tấn giai một giai; nếu không có mục có thể thăng thì đổi tặng cơ duyên giai kim.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm thủ mức trần 9 điều cùng 2 màu thái, không thay đổi Từ điều ách vận"},{"Tên":"Vạn Pháp Thông Minh Ngộ Đạo Tinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảng Thâm Lam tùy chọn hai Mục Kỹ nghệ hồn kỹ không phải nút thắt Thăng thẳng một tầng; không có Bảng thì chuyển thành Độ thuần thục của hai môn Công pháp thăng vọt.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ nút thắt hồn hoàn, không thể vượt hoàn cưỡng ép tăng Cấp hồn lực"},{"Tên":"Côn Bằng Bảo Thuật (tàn văn)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Tàn thiên bảo thuật cực tốc âm dương của Thập Hung, tại Đấu La hoá thành bộc phát song cực cương nhu cùng bí năng độn tốc, thú thân hoá thành kỹ năng bản mệnh.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Uy năng lấy mức trần theo Cấp tương đương của Nhân vật chính, nghiêm cấm vượt đại Tầng thứ"},{"Tên":"Liễu Thần Pháp (chồi biếc)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Liễu Thần pháp tàn vận ẩn chứa sinh cơ khô vinh, tại Đấu La hoá thành hình thức ban đầu của Lĩnh vực vừa trị liệu vừa trói địch, trưởng thành theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Thuộc Lĩnh vực bình thường kiểu trưởng thành, không thể áp chế Lĩnh vực thần cấp"},{"Tên":"Ma Vân Đằng (cây con)","Phẩm_giai":"Kim","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Dây leo non của sinh mệnh thực vật vũ trụ, tại Đấu La nhỏ máu nhận chủ làm linh thực hộ thể bạn sinh, dần dần trưởng thành theo linh tài được cho ăn.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Cả đời chỉ nhận một chủ nhân duy nhất, chiến lực vĩnh viễn không vượt qua đoạn vị Hiện tại của Nhân vật chính"},{"Tên":"Cổ Thần Quyết (thiên luyện thể một sao)","Phẩm_giai":"Kim","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Công pháp luyện thể chính thống của Cổ Thần, tại Đấu La ngưng tinh ở mi tâm để tôi luyện Khí huyết nhục thân cùng năng lực tự lành, tăng mạnh khả năng chịu áp lực khi vượt hoàn.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Chỉ gồm thiên Điểm tinh sơ kỳ, tu tập cần lượng lớn linh tài Khí huyết cung dưỡng"},{"Tên":"Xạ Thần Xa (dạng Phong linh)","Phẩm_giai":"Kim","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Cổ chiến xa Phong thú hồn của Lôi Thú, tại Đấu La có thể bắn ra đòn lôi kích tương đương đạn pháo hồn đạo định trang cấp chín, chấn động Phong Hào.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[4,5],"Hạn_chế":"Mỗi lần bắn phải nạp năng lượng ba mươi Ngày điểm danh, không xuyên thủng đại Tầng thứ Thần Vương"},{"Tên":"Huyền Hỏa Giám","Phẩm_giai":"Kim","Xuất_xứ":"Tru Tiên","Ghi_chú":"Cổ kính vạn hỏa chi tổ của Phần Hương Cốc, tại Đấu La tăng cường cực lớn hồn kỹ hệ hỏa đồng thời ngự cực hàn, có thể dẫn thuần dương hỏa long phá trận.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Uy lực lấy mức trần theo Cấp tương đương của Nhân vật chính, tuyệt đối không ban tặng Thần vị"},{"Tên":"Kiếm ý Nhất Kiếm Khai Thiên Môn","Phẩm_giai":"Kim","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Ghi_chú":"Phong tồn một sợi kiếm ý tuyệt đỉnh của Lục Địa Thần Tiên, tại Đấu La lúc nguy cục có thể mượn thế vung ra một kiếm kinh thiên, phá trận nghịch chuyển chiến cục.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[4,5],"Hạn_chế":"Chiêu sát thủ dùng một lần, uy lực lấy mức trần đại Tầng thứ Hiện tại không trảm Thần Vương"},{"Tên":"Thái Bình Đao (dạng phong ấn)","Phẩm_giai":"Kim","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Ghi_chú":"Thần binh phá pháp do Giám Chính tặng, tại Đấu La phong mang có thể chém rách Lĩnh vực cùng giai và trói buộc hồn kỹ, dần giải Phong theo Cảnh giới.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Dạng phong ấn chỉ phá quy tắc cùng đoạn, tuyệt đối không vượt đại Tầng thứ trảm thần"},{"Tên":"Tương Tư Đoạn Trường Hồng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Vương của tiên phẩm, phải xích thành nhỏ máu nhận chủ, mang theo bên mình bảo hộ tâm mạch tránh tai ách dị thường, che giấu khí tức hồn thú và giúp thoát thai hoán cốt.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tâm niệm không thành thì hoa rụng cự tuyệt chủ nhân; lấy mức trần theo đoạn không phá thẳng nút thắt"},{"Tên":"Sinh Linh Chi Kim (khối Bản nguyên)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bản nguyên Kim loại sinh mệnh hiếm thấy trên đời, lớn mạnh biển Tinh thần và nuôi dưỡng sinh cơ miên viễn, dần dần luyện hoá hấp thu theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Dần mở khoá hiệu dụng theo đoạn vị Hiện tại, tuyệt đối không vượt đại Tầng thứ của Bộ hiện tại"},{"Tên":"Tự Nhiên Chi Chủng (mầm Cây Vĩnh Hằng)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Hạt giống sinh mệnh non của Cây Vĩnh Hằng, bồi dưỡng Khí huyết hồn hạch đồng thời thân hoà năng lượng sinh mệnh trời đất, Hồn Sư nhân loại và hồn thú đều thích hợp.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Bản nguyên kiểu trưởng thành, lấy mức trần theo Bộ hiện tại tuyệt đối không ban tặng Thần vị"},{"Tên":"Hãn Hải Càn Khôn Tráo (dạng nhận chủ)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bao gồm hiệu quả ẩn thân, phòng hộ và càn khôn định thần, bên trong ẩn chứa ánh sáng thân hoà Hải Thần, lúc nguy cục hộ thân hay khống chế địch đều thuộc hàng tuyệt phẩm.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Lấy mức trần theo đoạn Hiện tại, chỉ làm dẫn đường thân hoà tuyệt đối không trực tiếp ban Thần vị"},{"Tên":"Hoàng Kim Long Thương (chín tầng phong ấn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Thần thương Bản nguyên Kim Long Vương, đâm trúng địch có thể thôn phệ năng lượng phản bổ Khí huyết người cầm, dần giải Phong từng tầng theo Cấp tương đương của Nhân vật chính.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Dạng phong ấn lấy mức trần theo đoạn Hiện tại, tuyệt đối không vượt đại Tầng thứ thôn phệ thần"},{"Tên":"Xương thân Băng Bích Đế Hoàng Hạt","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Xương thân Băng Cực trí do hung thú Cực Bắc để lại, kèm song tuyệt kỹ đồng thời tăng mạnh kháng áp hệ băng, đỉnh cao trân bảo xương thân.","Điểm_rơi":"Hồn_cốt","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Vị trí xương thân đã chiếm thì đổi xương thân ban đầu tăng Niên hạn hoặc vào Hành trang"},{"Tên":"Thần Ban Hồn Hoàn (Chí Tôn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Dựa theo cực hạn thể phách của người hấp thu ngưng tụ ra hồn hoàn chạm nóc phù hợp nhất, phớt lờ mức trần Niên hạn săn giết và chắc chắn đi kèm hồn kỹ cực phẩm.","Điểm_rơi":"Hồn_hoàn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Phải đạt nút thắt hồn hoàn cấp 10 mới hấp thu, không vượt mức trần chín hoàn bình thường, chưa thành thần tuyệt đối không ban hồn hoàn thần cấp"},{"Tên":"Vảy tàn Hạt nhân Long Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ẩn chứa uy áp Bản nguyên Long Thần, giúp Võ hồn loài rồng hoặc đỉnh cấp Tiến hoá theo hướng tốt để thăng phẩm; cơ duyên năm đoạn Thần Vương có thể dẫn phát Tiến hoá siêu thần.","Điểm_rơi":"Võ_hồn","Bậc_cường_độ":[3,4,5],"Hạn_chế":"Đủ Tam sinh chỉ đi theo Tiến hoá không thêm Võ hồn thứ tư; bốn đoạn trở xuống tối đa thần cấp"},{"Tên":"Hạt nhân Cực Băng Thiên Vực (tàn)","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh vực hàn băng do Mảnh vụn Băng Thần Chi Tâm ngưng tụ thành, triển khai đóng băng áp chế cường địch cùng giai và tăng cường cực lớn uy năng Thuộc tính băng.","Điểm_rơi":"Lĩnh_vực","Bậc_cường_độ":[4,5],"Hạn_chế":"Lấy mức trần theo đoạn Hiện tại, bốn đoạn thuộc Lĩnh vực tuyệt đỉnh phàm gian không ban tặng Thần vị"},{"Tên":"Sổ tay Song Hồn Hạch Âm Dương Hỗ Bổ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển ngưng kết song hồn hạch chí cao, tu thành khiến hồn lực sinh sôi không ngừng, nội hàm chiến lực tăng vọt, sánh ngang căn cơ tuyệt đỉnh cực hạn.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[4,5],"Hạn_chế":"Phải Từ Phong Hào Đấu La trở lên mới bắt đầu tu luyện, tuyệt đối không vô cớ phá trăm cấp thành thần"},{"Tên":"Tàn vết kiếm ý Tam Giới Thẩm Phán","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Phong tồn một sợi kiếm vận do quyền trượng của ngũ đại Thần Vương hợp đúc, lúc nguy cục có thể hoá thành sát chiêu phá trận tuyệt thế, quét sạch cường địch cùng giai.","Điểm_rơi":"Hiệu_ứng_đang_có","Bậc_cường_độ":[4,5],"Hạn_chế":"Chỉ có thể kích phát một lần, uy lực lấy mức trần đại Tầng thứ Hiện tại không ban tặng Thần vị"},{"Tên":"Kim Giản Nghịch Mệnh Cải Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Khiến một đường vận tốt bậc vàng của Nhân vật chính Tấn giai bậc bảy màu, hoặc áp chế mạnh mẽ một đường ách vận; đã đủ 2 bảy màu thì đổi sang tặng cơ duyên bậc vàng.","Điểm_rơi":"Khí_vận","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Nghiêm ngặt tuân thủ mức trần 9 đường và 2 bảy màu, Tử kiếp tuyệt đối vẫn phải đích thân trả Cái giá để Hoá giải"},{"Tên":"Phần Quyết","Phẩm_giai":"Thải","Xuất_xứ":"Đấu Phá Thương Khung","Ghi_chú":"Kỳ công kiểu trưởng thành, tại Đấu La giai đoạn đầu chỉ tăng nhẹ hồn lực hỏa, thôn phệ kỳ trân hệ hỏa có thể Tiến hoá từng giai, tiềm lực vô cùng.","Điểm_rơi":"Công_pháp","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Phải tuần tự thôn luyện kỳ trân hệ hỏa, nghiêm ngặt tuân thủ mức trần Bộ hiện tại và nút thắt hồn hoàn"},{"Tên":"Chưởng Thiên Bình","Phẩm_giai":"Thải","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Chiếc bình nhỏ thần bí ngưng tụ Nguyệt Hoa sinh chất lỏng xanh lục, tại Đấu La có thể thúc chín Tiên thảo linh dược, xoa dịu cực lớn nỗi khó khăn vì thiếu hụt kỳ trân.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tuổi thuốc được thúc chín lấy mức trần theo đoạn vị Hiện tại, tuyệt đối không thúc sinh thần dược siêu giai"},{"Tên":"Cửu Bí · Giả Tự Bí (tàn ấn)","Phẩm_giai":"Thải","Xuất_xứ":"Già Thiên","Ghi_chú":"Cổ bí trị thương tuyệt đỉnh, tại Đấu La tiêu hao hồn lực có thể mau chóng lành lại vết thương nặng và xương gãy, dần hiểu ra áo nghĩa theo Cảnh giới của Nhân vật chính.","Điểm_rơi":"Năng_lực_thiên_phú","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Làm lành trọng thương cực kỳ hao phí hồn lực, không thể khiến người đã chết sống lại hoặc vượt đại Tầng thứ"},{"Tên":"Nguyên Thủy Chân Giải (Thiên Thần Dẫn)","Phẩm_giai":"Thải","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Sơ thiên của phù văn vạn pháp, tại Đấu La nhiều Mục lĩnh ngộ và Kỹ nghệ trên Bảng Thâm Lam cùng tiến bộ; không có Bảng thì chuyển thành hiểu biết sâu sắc về Công pháp tăng mạnh.","Điểm_rơi":"Bảng","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Chỉ gồm sơ thiên Thần Dẫn, không phá nút thắt hồn hoàn và không ban tặng Thần vị"},{"Tên":"Thạch Phù Thần Bí (Tổ Thạch)","Phẩm_giai":"Thải","Xuất_xứ":"Vũ Động Càn Khôn","Ghi_chú":"Bên trong chứa năng lực tịnh thất diễn võ và tinh luyện linh dịch, tại Đấu La giúp Suy diễn hồn kỹ, bồi dưỡng thức hải và dần dần giải Phong.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Chỉ làm khí cụ phụ trợ diễn võ và tinh luyện, nghiêm ngặt tuân thủ mức trần đại Tầng thứ của Bộ hiện tại"},{"Tên":"Thiên Nghịch Châu (sơ phong ngũ hành)","Phẩm_giai":"Thải","Xuất_xứ":"Tiên Nghịch","Ghi_chú":"Bí bảo tụ linh khí ngũ hành và tịnh thất Bế quan, tại Đấu La ở đoạn thấp tinh luyện hồn lực và vi chỉnh tiết tấu tu luyện, giải Phong theo Cảnh giới.","Điểm_rơi":"Hành_trang","Bậc_cường_độ":[1,2,3,4,5],"Hạn_chế":"Tốc độ dòng thời gian và uy năng lấy mức trần theo đoạn vị, tuyệt đối không phá nút thắt thành thần"},{"Tên":"Mảnh Vụn Sương Mù Xám Nguyên Bảo","Phẩm_giai":"Thải","Xuất_xứ":"Quỷ Bí Chi Chủ","Ghi_chú":"Ấn ký bảo hộ kỳ dị từ linh giới, tại Đấu La giúp cách ly kẻ địch nhòm ngó, chống đỡ tinh thần ăn mòn và củng cố biển tinh thần.","Điểm_rơi":"Tinh_thần_lực","Bậc_cường_độ":[2,3,4,5],"Hạn_chế":"Cường độ bảo hộ giải phong theo cảnh giới tinh thần lực, không dính líu đến thần vị và thảo phạt"},{"Tên":"Quy Văn Oa","Phẩm_giai":"Thải","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Ghi_chú":"Nồi đen luyện linh kỳ dị, tại Đấu La có thể tuần tự luyện linh nâng cao phẩm chất cho binh khí, hồn đạo khí hoặc bộ phận đấu khải, diệu dụng vô cùng.","Điểm_rơi":"Nghề_phụ","Bậc_cường_độ":[1,2,3,4],"Hạn_chế":"Số lần luyện linh và mức trần thành khí bị khóa chặt nghiêm ngặt theo phân đoạn hiện tại của Nhân vật chính"}];

/* 由 源码/build.py 从 签到点.json + 扩充数据/签到点扩充.json 自动生成，勿手改。 */
const GF_SPOTS = [{"Tên":"Thánh Hồn Thôn","部":["Đấu La 1"],"Từ_khoá":["Thánh Hồn Thôn","Hậu sơn Thánh Hồn Thôn","Phân điện Võ Hồn Điện Thánh Hồn Thôn","Tiệm rèn Thánh Hồn Thôn"],"Thưởng_lần_đầu":{"Tên":"Phương thuốc canh rèn thể sương sớm","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Phương thuốc canh thảo dược cố bản dưỡng nguyên, Hồn Sư sơ giai uống liên tục bảy ngày có thể ôn hoà mở rộng kinh mạch và tăng nhẹ sức chịu tải của hồn hoàn đầu tiên, cao giai chỉ dùng để an thần điều dưỡng.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận được thảo dược thôn dã, tạp vật đúc sắt cơ sở cùng lượng nhỏ bạc và Đồng hồn tệ, củng cố căn cơ sơ giai.","依据":"Nguyên văn · Đấu La 1 chương 1–6 (quê hương Thánh Hồn Thôn của Đường Tam, tu luyện ở hậu sơn và điểm khởi đầu thức tỉnh võ hồn); phương thuốc canh lần đầu điểm danh thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Loạn Phách Phong Tàn Thiết Chuỳ Ý","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn mượn lực chồng chuỳ ngộ ra từ việc quan sát lửa lò bách đoán của tiệm rèn phía tây thôn, mới học liền có thể nâng cao khả năng phát lực liền mạch của eo chân và hiệu suất rèn đúc cơ bản.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Lam Ngân Hoàng Xuân Huy Thảo Lộ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Sương cỏ thanh mát thấm đẫm sinh cơ hoàng giả từ mật quật núi sau, dùng vào ôn dưỡng ám thương kinh mạch và ban cho một luồng thân hoà sinh cơ thảo mộc, không vượt đại cảnh giới.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Tác Thác Thành · Học viện Sử Lai Khắc cũ","部":["Đấu La 1"],"Từ_khoá":["Học viện Sử Lai Khắc cũ","Tác Thác Thành Sử Lai Khắc","Tác Thác Thành · Học viện Sử Lai Khắc","Ba Lạp Khắc Sử Lai Khắc","Thôn nhỏ Sử Lai Khắc","Học viện Quái Vật"],"Thưởng_lần_đầu":{"Tên":"Quái Vật Phụ Trọng Luyện Cốt Quyết","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn luyện thể mượn cực hạn áp lực nặng để tôi luyện gân cốt, sơ học liền có thể nâng cao sức bền và lực chống va đập, giúp Hồn Sư trung - hạ giai vững vàng vượt qua ải chịu áp lực của hồn hoàn.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thuốc tắm thể năng, phụ kiện hồn đạo cơ sở và thể ngộ thực chiến, giúp đặt nền móng vững chắc cho trung - hạ giai.","依据":"Nguyên văn · Đấu La 1 chương 77–108, 164–166 (Học viện Sử Lai Khắc ở thôn nhỏ ngoại ô Tác Thác Thành và đặc huấn mang nặng); Công pháp quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp Phục Hồi Đại Hương Tràng Đặc Chế Của Áo Tư Tạp","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Mười cây xúc xích thực bổ đặc chế niêm phong bảo quản tươi, sau trận chiến ăn vào có thể nhanh chóng bình phục thể lực thấu triệt và gia tốc lành vết thương nhẹ, thực dụng dễ bảo quản.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bất Động Minh Vương Trọng Lực Hộ Oản","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ oản sắt trầm khắc hoa văn kháng áp trọng lực, ngày thường đeo để tôi luyện lực bộc phát của hai cánh tay, khi đối địch tháo xuống thì tốc độ công kích và quyền kình đột ngột tăng hai thành.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Đại Đấu Hồn Trường Tác Thác","部":["Đấu La 1"],"Từ_khoá":["Đại Đấu Hồn Trường Tác Thác","Đại Đấu Hồn Trường Tác Thác Thành","Đại Đấu Hồn Trường","Đấu Hồn Trường Tác Thác"],"Thưởng_lần_đầu":{"Tên":"Hòm tiền thưởng Kim Đấu Hồn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa hai ngàn đồng Kim hồn tệ cùng một đôi hộ oản tinh thiết phòng thân, Đấu La 1 vào Ví tiền và thêm vào Hành trang; sung túc lộ phí, mua sắm tiếp tế đều thích hợp.","Điểm_rơi":"Ví_tiền"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường ra tiền thưởng đấu hồn, bột thuốc cầm máu hồi khí cùng tâm đắc phối hợp đoàn chiến, phù hợp mài giũa thực chiến.","依据":"Nguyên văn · Đấu La 1 chương 109–118, 200–201 (Chuỗi trận Đại Đấu Hồn Trường Tác Thác và huy chương Kim Đấu Hồn); Số lượng tiền thưởng thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ngân Đấu Hồn Liên Thắng Chiến Ý Thiếp","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cuộn tâm đắc ghi chép tiết tấu sinh tử chém giết qua trăm trận lôi đài, sau khi tìm hiểu đạt được trạng thái \"Lôi đài nhuệ khí\" bảy ngày, phản ứng đơn đấu và đoàn chiến tăng nhẹ.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Hung Thần Chiến Đội Phá Giáp Nỗ Hạp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộp hộ thân cơ quan tinh xảo dưới đáy hòm của Đại Đấu Hồn Trường, bên trong gắn cơ quan bắn liên tiếp kim thép phá giáp, cận chiến ở bậc trung hạ đột ngột bắn lén vô cùng có tính uy hiếp.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Tinh Đấu Đại Sâm Lâm · Khu vực Hạt nhân","部":["Đấu La 1","Đấu La 2","Đấu La 3"],"Từ_khoá":["Khu vực Hạt nhân Tinh Đấu Đại Sâm Lâm","Tinh Đấu Đại Sâm Lâm · Khu vực Hạt nhân","Khu vực Hạt nhân Tinh Đấu","Sinh Mệnh Chi Hồ","Hồ nước trung tâm Tinh Đấu","Vòng Hạt nhân Tinh Đấu"],"Thưởng_lần_đầu":{"Tên":"Thuý Ngọc Lộ Tâm Hồ Sinh Mệnh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh lộ biếc xanh ngưng tụ tại Sinh Mệnh Chi Hồ, sau khi dùng sẽ tăng biên độ niên hạn của đệ nhất chủ hoàn sẵn có một cách ôn hoà (chạm trần theo đẳng giai hiện tại), hồn thú dùng sẽ tăng niên hạn tu vi.","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được linh thực niên đại cao, kỳ dược trị thương cho hồn thú và cảm ngộ thân hoà loài thú, đối với hồn thú càng tốt.","依据":"Nguyên văn · Đấu La 1 chương 134, 151 (Hồ nước trung tâm Tinh Đấu), Đấu La 2 chương 433 (Sinh Mệnh Chi Hồ), Đấu La 3 thiên 1 (Hạt nhân tàn tồn Tinh Đấu); Linh lộ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thái Thản Trọng Lực Trấn Sơn Ấn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ấn thú cổ phác ngưng tụ từ việc hấp thu uy áp đế hoàng rừng rậm ở khu vực lõi, kích hoạt ban cho thiên phú chưởng khống trọng lực làm chậm thân pháp địch phương cục bộ.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Thiên Thanh Thần Long Hộ Tâm Kính Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt thân thể sáu vạn năm thấm nhuần vạn năm linh khí của Hồ Sinh Mệnh, tăng mạnh kháng tính lôi thuỷ và hồi phục khí huyết; nếu đã có thì vào hành trang hoặc thăng cấp cốt ban đầu.","Điểm_rơi":"Hồn_cốt"}}},{"Tên":"Lạc Nhật Sâm Lâm · Băng Hỏa Lưỡng Nghi Nhãn","部":["Đấu La 1","Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Băng Hỏa Lưỡng Nghi Nhãn","Lạc Nhật Sâm Lâm · Băng Hỏa Lưỡng Nghi Nhãn","Băng Hỏa Nhãn","Vườn thuốc Độc Cô Bác","Suối Băng Hỏa"],"Thưởng_lần_đầu":{"Tên":"Âm Dương Tuyền Tuỷ Thối Thể Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phong tồn một luồng tinh tuý cân bằng giữa hàn cực âm tuyền và sí nhiệt dương tuyền, luyện hoá có thể tăng mạnh kháng thuỷ hỏa độc và cải thiện thể phách, dưới tứ đoạn giải phóng dần dược lực theo từng đoạn.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thảo dược quý hiếm, linh đan kháng độc cùng sự tẩm bổ thuộc tính băng hỏa, tu luyện lâu dài nội hàm phong phú.","依据":"Nguyên văn · Đấu La 1 chương 230–231, Đấu La 2 chương 259–261, Đấu La 3 chương 907, Đấu La 4 chương 745–747 (Nguyên nhãn mẫu tinh); Tuyền tuỷ tinh thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"U Hương Khỉ La Phòng Độc Hương Nang","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Túi hương hộ thân bí chế từ cánh hoa tiên phẩm, mang theo bên mình có thể khiến trăm độc lui tránh trong vòng ba trượng, suy yếu rõ rệt sự xâm thực của chướng khí độc trận.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bát Giác Liệt Hoả Tẩy Tuỷ Song Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ đan luyện từ dược khí cộng sinh của tiên thảo bên bờ song tuyền âm dương, uống vào tẩy luyện triệt để tạp chất thể phách và nâng cao thân hoà nguyên tố song hệ băng hoả.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Võ Hồn Thành · Giáo Hoàng Điện","部":["Đấu La 1"],"Từ_khoá":["Giáo Hoàng Điện","Võ Hồn Thành · Giáo Hoàng Điện","Giáo Hoàng Sơn","Tổng bộ Võ Hồn Điện"],"Thưởng_lần_đầu":{"Tên":"Thiếp khách khanh danh dự Giáo Hoàng Điện","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dựa vào thiếp này có thể tra duyệt đồ giám hồn thú thường gặp của Võ Hồn Điện và nhận được sự chiếu cố thông hành tại các phân điện đại lục, khi nhận tăng nhẹ Danh vọng thế lực tương ứng và đưa vào Hành trang lưu giữ.","Điểm_rơi":"khác"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận được tàn trang điển tịch Võ Hồn Điện, bổng lộc Kim hồn tệ và tâm đắc lý luận Hồn Sư, có lợi cho việc dò la cục diện.","依据":"Nguyên văn · Đấu La 1 chương 53, 295, 395 (Giáo Hoàng Điện Võ Hồn Thành và trận chung kết); Thiếp khách khanh quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hồng Y Chủ Giáo Bí Tàng Minh Tưởng Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí sách tinh thuần hồn lực lưu truyền nội bộ tầng lớp cao tầng Võ Hồn Điện, nghiên cứu có thể đẩy nhanh ngưng luyện tinh thần lực và giảm bớt tiêu hao dư thừa khi thi triển hồn kỹ nhiều hoàn.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Giáo Hoàng Sơn Vạn Hồn Ngưng Thần Quan Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt đầu hệ tinh thần năm vạn năm niêm phong trong bảo khố Giáo Hoàng Điện, củng cố thức hải và tăng phúc uy áp tinh thần; nếu đầu cốt đã có thì vào hành trang để dành.","Điểm_rơi":"Hồn_cốt"}}},{"Tên":"Võ Hồn Thành · Cung Phụng Điện","部":["Đấu La 1"],"Từ_khoá":["Cung Phụng Điện","Trưởng Lão Điện","Thiên Sứ Thánh Điện","Võ Hồn Thành · Cung Phụng Điện","Lục Dực Thiên Sứ Điện"],"Thưởng_lần_đầu":{"Tên":"Thánh Huy Đoán Cốt Kim Vũ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lông vũ màu vàng nhuộm ánh quang huy của thánh tượng thiên sứ, luyện vào võ hồn có thể đề thuần độ thân hoà quang minh thần thánh, tối đa thúc đẩy võ hồn bình thường tiến lên một bậc theo hướng tích cực (không thăng siêu thần cấp).","Điểm_rơi":"Võ_hồn"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về mật dược trị thương quang minh, pháp ngưng luyện hồn lực cao giai và cảm ngộ thuộc tính thần thánh, uy nghi trầm hậu.","依据":"Nguyên văn · Đấu La 1 chương 53, 354, 549, 638 (Truyền thừa Lục Dực Thiên Sứ tại Trưởng Lão Điện và Cung Phụng Điện); Kim vũ quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cấp 96 Cung Phụng Kiếm Ý Thiếp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản thảo kiếm đạo lưu dấu vết tỷ thí của các đời cung phụng Trưởng Lão Điện, tham ngộ có thể tăng mạnh phong mang công phạt cận chiến và khí võ hồn, uy năng phá phòng tăng gấp bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thiên Sứ Thánh Kiếm Sí Quang Tàn Vực","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Chân ý lĩnh vực ngộ ra nhờ tắm gội vạn năm thánh huy của tượng Thần Lục Dực Thiên Sứ, có thể ngưng tụ hình thức ban đầu của lĩnh vực thanh tẩy thần thánh khắc chế mọi tà ác, không ban thần vị.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Sát Lục Chi Đô","部":["Đấu La 1"],"Từ_khoá":["Sát Lục Chi Đô","Địa Ngục Sát Lục Trường","Địa Ngục Lộ","Sát Lục Trường"],"Thưởng_lần_đầu":{"Tên":"Huyết Sát Ngưng Vực Tàn Quyển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép tâm pháp dĩ chiến dưỡng sát, trói sát thành vực, lĩnh ngộ có thể đạt được lĩnh vực phôi thai sát khí chưa thành hình, cần trải qua trăm trận mài giũa mới có thể dần tiếp cận chân vực.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thể ngộ chém giết thực chiến, đan dược hồi phục khí huyết cùng tâm đắc khống sát, thu hoạch hung hiểm nhưng phong phú.","依据":"Nguyên văn · Đấu La 1 chương 446–465 (Sát Lục Chi Đô, Địa Ngục Lộ và Sát Thần Lĩnh Vực); Tàn quyển quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bách Thắng Sát Thần Ẩm Huyết Trụy","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mảnh xương trụy màu đỏ sẫm ngưng kết từ sát khí trăm trận ở Địa Ngục Sát Lục Trường, khi cận chiến chém giết có thể hấp thu một lượng nhỏ huyết khí tản mát để bổ sung thể năng và uy hiếp kẻ địch yếu hơn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tu La Thanh Tâm Trấn Sát Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lạc ấn sát phạt thuần khiết sau khi bóc tách ác niệm La Sát, giúp lĩnh vực sát khí vốn có rũ bỏ phản phệ cuồng bạo, thu phóng tùy tâm và kèm theo mũi nhọn phá ma băng lạnh.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Nguyệt Hiên","部":["Đấu La 1"],"Từ_khoá":["Nguyệt Hiên","Thiên Đấu Thành · Nguyệt Hiên","Thiên Đấu Nguyệt Hiên"],"Thưởng_lần_đầu":{"Tên":"Khúc Phổ Tĩnh Tâm Tẩy Diên Hoa","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp dưỡng tâm bằng lễ nhạc cung đình của Đường Nguyệt Hoa, học theo có thể làm dịu sát khí cuồng bạo, vững chắc đạo tâm, chống đỡ mê hoặc tinh thần trung - hạ giai và giúp ngưng luyện khí chất.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường ra trà thơm an thần, tâm đắc dưỡng khí lễ nghi cùng mật dược xoa dịu tinh thần, giỏi hoá giải lệ khí tâm ma.","依据":"Nguyên văn · Đấu La 1 chương 467–472 (Đường Nguyệt Hoa chưởng quản Nguyệt Hiên, giúp Đường Tam tẩy sạch lệ khí Sát Lục Chi Đô); Khúc phổ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quý Tộc Viên Dung Khí Độ Nhã Tập","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tinh yếu lễ nghi cung đình và hàm dưỡng khí trường do Nguyệt Hiên bí truyền, học được nhận trạng thái \"Nhã Chính Thong Dong\" trong 7 ngày, tăng mạnh hảo cảm khi giao thiệp với giới quyền quý.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Hiên Chủ Thiên Âm Trừng Hồn Ngọc Cầm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cây đàn ngọc cổ nhã do Đường Nguyệt Hoa đích thân chỉnh âm luật, gảy đàn có thể thanh tẩy tâm ma trong thức hải của bản thân và đồng đội, củng cố rõ rệt phòng tuyến tinh thần khi đột phá đại quan.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Sơn môn Hạo Thiên Tông","部":["Đấu La 1","Đấu La 2"],"Từ_khoá":["Hạo Thiên Tông","Sơn môn Hạo Thiên Tông","Hạo Thiên Phong","Hạo Thiên Bảo","Cầu xích sắt"],"Thưởng_lần_đầu":{"Tên":"Bản dập bia kình ý Phi Phong mượn lực","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Yếu quyết phát kình mượn lực mô phỏng từ vết chuỳ trên tuyệt bích Hạo Thiên Tông, tu tập có thể tăng mạnh tích thế cận chiến cùng dỡ lực phá phòng, đặc biệt khế hợp với võ hồn hệ khí và cường công.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được trọng tài tinh cương, linh dược rèn thể khí huyết và tâm đắc phát lực binh khí nặng, trầm hùng thâm hậu.","依据":"Nguyên văn · Đấu La 1 chương 482 (Trở lại sơn môn xích sắt Hạo Thiên Tông), Đấu La 2 chương 193–194 (Hạo Thiên Bảo và giường ngọc tuỷ vạn năm hàn băng); Bản dập bia thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiết Tỏa Cương Phong Đoán Phách Tán","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Dược tán rèn thể bá đạo điều chế từ hàn thảo nơi vực sâu vách đá dựng đứng, phối hợp vung chuỳ khổ tu có thể tăng cường mạnh mẽ sức chịu tải của gân cốt hai tay và độ dẻo dai chống chấn động.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Đại Tu Di Ngưng Hoàn Chân Giải Tàn Thiên","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trang tàn của cương lĩnh phát lực tối cao trấn tông Hạo Thiên Tông, không dính líu đến nổ hoàn tự tổn hại, chỉ lấy tinh nghĩa ngưng hoàn tụ lực tại một điểm, bộc phát đòn đánh nặng tăng gấp bội.","Điểm_rơi":"Công_pháp"}}},{"Tên":"Canh Tân Thành · Hiệp Hội Thợ Rèn","部":["Đấu La 1"],"Từ_khoá":["Canh Tân Thành","Hiệp Hội Thợ Rèn","Kim Loại Chi Đô","Canh Tân Thành · Hiệp Hội Thợ Rèn","Hiệp Hội Thợ Rèn Canh Tân"],"Thưởng_lần_đầu":{"Tên":"Sổ tay tôi luyện Thần Tượng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Sổ tay phê chú ngưng kết tâm huyết rèn đúc cả đời của Lâu Cao, nghiên cứu kỹ có thể giúp trình độ rèn đúc tiến bộ rõ rệt một cấp (tối đa đạt cấp bảy, không vượt qua ngưỡng tu vi).","Điểm_rơi":"Nghề_phụ"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày sản xuất nhiều phôi kim loại hiếm, bản vẽ cơ quan ám khí cùng thể ngộ hỏa hầu chuỳ rèn, thợ rèn nhất định phải đến.","依据":"Nguyên văn·Đấu La 1 chương 520, 534 (Kim loại chi đô Canh Tân Thành và Thần Tượng Lâu Cao của Thiết Tượng Hiệp Hội); Thủ ký thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thâm Hải Trầm Ngân Tinh Túy Đĩnh Hạp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bộ nguyên liệu trầm ngân đáy biển và hàn tâm thiết tinh độ thuần khiết cao trong kho tàng Thiết Tượng Tổng Hội, dùng để chế tạo ám khí cao giai, lõi hồn đạo hoặc phôi đấu khải.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bát Bảo Như Ý Bách Luyện Bảo Chuỳ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiếc chuỳ rèn bằng ô kim được Thần tượng Lâu Cao ôn dưỡng nhiều năm bên lò rèn, cầm chuỳ giúp tăng mạnh tỉ lệ thành công khi tinh luyện kim loại hiếm, đồng thời giúp tạo nghệ nghề phụ rèn đúc tiến thêm một bước.","Điểm_rơi":"Nghề_phụ"}}},{"Tên":"Hải Thần Đảo·Hải Thần Điện","部":["Đấu La 1"],"Từ_khoá":["Hải Thần Đảo","Hải Thần Điện","Hải Thần Sơn","Hải Thần Chi Quang","Thất Thánh Trụ","Hải Mã Thánh Trụ"],"Thưởng_lần_đầu":{"Tên":"Hãn Hải Giai Đề Thối Mạch Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký uy áp thuần tịnh như bước trên bậc thang Hải Thần Chi Quang, sau khi luyện hoá nếu kẹt bình cảnh có thể hoá thành một thần ban hồn hoàn khế hợp thể phách, nếu chưa kẹt bình cảnh thì thăng vững Niên hạn hoàn hiện có.","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận kỳ trân hải hồn thú, linh dịch thối thể hệ thuỷ cùng cảm ngộ kháng áp bậc thang, nội hàm thâm bất khả trắc.","依据":"Nguyên văn·Đấu La 1 chương 547–570 (Viễn hải Hải Thần Đảo, Hải Thần Điện và thí luyện Hải Thần Chi Quang); Thối Mạch Ấn thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Thánh Trụ Hãn Hải Triều Tịch Quyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp thổ nạp dung hội vận luật hô hấp của thất thánh trụ Hải Thần Đảo, hồi khí miên man như sóng triều trùng điệp, tăng mạnh khả năng duy trì tác chiến bền bỉ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hãn Hải Càn Khôn Hộ Hồn Lam Tinh","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ tinh thấm đượm một tia thần vận Hãn Hải thuần chính của Hải Thần Tam Xoa Kích, có thể hoá thành Hãn Hải Hộ Thân Chướng ngăn cản đòn tuyệt sát cùng đại cảnh giới và đại bổ tinh thần thức hải.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Gia Lăng Quan","部":["Đấu La 1"],"Từ_khoá":["Gia Lăng Quan","Gia Lăng Quan thành đầu","Gia Lăng Quan tiền tuyến","Gia Lăng Quan cổ chiến trường"],"Thưởng_lần_đầu":{"Tên":"Thiết Huyết Chiến Hồn Hộ Tâm Cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt cánh tay trái năm vạn năm ẩn chứa bách chiến sát khí, tăng phòng ngự cùng mũi nhọn phá trận; Nếu cánh tay trái đã bị chiếm thì vào Hành trang hoặc tôi luyện Niên hạn cốt cánh tay trái hiện có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận kim sang dược trị thương quân lữ, tiễn thấu giáp cùng cảm ngộ lâm trận sa trường, nhuệ khí bức người.","依据":"Nguyên văn·Đấu La 1 chương 625–673 (Gia Lăng Quan đại chiến cùng song Thần quyết chiến); Quy đổi hồn cốt thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Gia Cát Thần Nỗ Phá Quân Tiễn Hạp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Nỏ thần cơ quan liên phát uy lực mạnh cùng tên phá giáp đặc chế do Đường Môn trang bị cho tinh nhuệ Thiên Đấu, bắn dồn dập trong phạm vi năm mươi trượng đủ để uy hiếp phòng tuyến của Hồn Tông trung giai.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bách Vạn Hùng Sư Thiết Huyết Chiến Vực Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Soái ấn bằng đồng cổ hội tụ quân hồn bất khuất trong trận quyết chiến Gia Lăng Quan, lĩnh ngộ có thể tu thành lĩnh vực Thiết Huyết Phá Quân, tăng mạnh ý chí chiến đấu công thủ của phe ta trong hỗn chiến.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Sử Lai Khắc Thành·Hải Thần Các","部":["Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Hải Thần Các","Hải Thần Hồ","Hải Thần Hồ Tâm Đảo","Sử Lai Khắc nội viện","Hoàng Kim Cổ Thụ","Học viện Sử Lai Khắc nội viện"],"Thưởng_lần_đầu":{"Tên":"Cổ Thụ Sinh Cơ Linh Lộ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giọt lộ xanh ấm áp ngưng kết từ Hoàng Kim Cổ Thụ, sau khi dùng sẽ tràn đầy thức hải và thăng vững Điểm số tu vi tinh thần lực (phong đỉnh theo đẳng cấp Hiện tại), kiêm làm dịu vết thương ngầm.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về điển tịch Sử Lai Khắc nội viện, đan dược an thần cùng sinh mệnh năng lượng tẩm bổ, an ổn miên trường.","依据":"Nguyên văn·Đấu La 2 chương 53–54 (Hải Thần Các và Hoàng Kim Cổ Thụ), Đấu La 3 chương 256, Đấu La 4 thiên 5 (truyền thừa Hải Thần Các); Linh lộ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Mục Ân Quân Lâm Thiên Hạ Quyền Ý Quyển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản sao chép cương lĩnh võ đạo do Long Thần Đấu La Mục Ân để lại trong các vào những năm cuối đời, lĩnh ngộ chân đế lấy ý ngự lực, ra chiêu tự mang theo áp lực tinh thần đường hoàng hạo đại.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hoàng Kim Cổ Thụ Vạn Tái Mộc Tâm Trụy","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một mẩu mộc tâm ôn nhuận tự nhiên rụng xuống từ cổ thụ trấn các của Hải Thần Các, thường đeo bên mình có thể cuồn cuộn không dứt tẩm bổ khí huyết thọ nguyên và tăng tốc cực nhanh việc chữa lành vết thương nặng.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Cực Bắc Chi Địa·Vòng Hạt nhân","部":["Đấu La 2","Đấu La 3"],"Từ_khoá":["Cực Bắc Chi Địa","Vòng Hạt nhân Cực Bắc","Cực Bắc băng nguyên","Cực Bắc Chi Địa·Vòng Hạt nhân","Khu Hạt nhân Cực Bắc"],"Thưởng_lần_đầu":{"Tên":"Vạn Tái Huyền Băng Tủy Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Băng tủy ngưng kết sâu trong đất đóng băng Cực Bắc, có thể tôi luyện mạnh mẽ mức độ thân hoà băng tuyết và kèm Ba ngày Lẫm Đông hộ thể, hoặc giúp võ hồn Thuộc tính băng tiến gần Cực trí (không vượt Tầng thứ lớn).","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận khoáng thạch Thuộc tính hàn, noãn ngọc kháng hàn cùng thể ngộ ý cảnh băng tuyết Cực trí, khế hợp tu hành hệ băng.","依据":"Nguyên văn·Đấu La 2 chương 39–40 (Cực Bắc Tam Đại Thiên Vương cùng Băng Đế Tuyết Đế), Đấu La 3 thiên 14–15 (tiền tuyến Cực Bắc băng nguyên); Huyền Băng Tủy Tinh thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Băng Đế Hàn Phong Hộ Tí Hồn Cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt tay trái 50.000 năm do tộc Băng Bích Hạt vùng Cực Bắc lưu lại, kèm theo uy lực phá giáp của lưỡi băng cực hàn; nếu vị trí đã chiếm thì vào hành nang hoặc tôi luyện cốt gốc.","Điểm_rơi":"Hồn_cốt"},"7 lần điểm danh":{"Tên":"Tuyết Đế Tam Tuyệt Hàn Ý Chân Giải","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản chép tay ý cảnh Đế Chưởng, Đế Kiếm và Đế Hàn Thiên ngưng tụ từ thiên uy gió tuyết vạn dặm Cực Bắc, Hồn Sư hoặc hồn thú hệ băng học được chiến lực sẽ biến chất nhảy vọt.","Điểm_rơi":"Công_pháp"}}},{"Tên":"Nhật Nguyệt Đế Quốc·Minh Đức Đường","部":["Đấu La 2"],"Từ_khoá":["Minh Đức Đường","Học viện Hồn Đạo Sư Hoàng Gia Nhật Nguyệt","Nhật Nguyệt Đế Quốc·Minh Đức Đường","Dưới lòng đất Minh Đức Đường"],"Thưởng_lần_đầu":{"Tên":"Minh Đức Hạt Nhân Pháp Trận Điển Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật quyển tường giải khắc họa Hạt nhân hồn đạo cao giai và mạch năng lượng, nghiên tập có thể nâng tạo nghệ thiết kế hoặc hồn đạo sư lên một bậc (mức trần cấp chín, vẫn chịu ước chế tu vi).","Điểm_rơi":"Nghề_phụ"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra Kim loại hiếm, nãi bình tụ năng cùng bản thảo hồn đạo pháp trận, có lợi nhất cho thợ hồn đạo đào tạo chuyên sâu.","依据":"Nguyên văn·Đấu La 2 chương 75, 155–157 (hệ thống hồn đạo Minh Đức Đường và khu thí nghiệm dưới lòng đất); Điển lục thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tụ Năng Nãi Bình Nhị Liên Trang Cấp 8","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bình sữa hồn đạo tích lực tinh vi do Minh Đức Đường đặc cung cho hoàng thất, thường ngày nạp đầy hồn lực trước, khi kịch chiến cạn kiệt có thể lập tức hồi phục hơn 50% hồn lực.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Hồng Trần Tí Hựu Phòng Ngự Hạch Tâm Đồ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Toàn cảnh khắc hoạ hộ tráo vô địch kích hoạt cấp 9 cùng nguyên liệu chính do Kính Hồng Trần bí tàng, tạo nghệ hồn đạo đạt chuẩn là có thể chế tạo chí bảo giữ mạng, đồng thời nâng cấp nghề phụ.","Điểm_rơi":"Nghề_phụ"}}},{"Tên":"Tinh La Thành·Đấu Giá Trường Tinh Quang","部":["Đấu La 2"],"Từ_khoá":["Đấu Giá Trường Tinh Quang","Tinh La Thành·Đấu Giá Trường Tinh Quang","Đấu Giá Trường Tinh La Thành","Đại Đấu Giá Trường Tinh Quang"],"Thưởng_lần_đầu":{"Tên":"Vạn Niên Linh Nhũ (ba giọt)","Phẩm_giai":"Hồng","Xuất_xứ":"Phàm nhân tu tiên truyện","Ghi_chú":"Kỳ dịch linh nhãn dị vực ngẫu nhiên xuất hiện ở đấu giá trường, trong Đấu La uống một giọt có thể nhanh chóng hồi phục đại bán hồn lực hoặc thần lực đồng thời tẩm bổ phá cảnh, nghiêm ngặt tuân thủ bình cảnh hồn hoàn và Tầng thứ lớn phong đỉnh.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh xuất hiện nhiều kỳ trân dị bảo, vật liệu phỏng chế Liệt Bảng Khắc Đao cùng tình báo giao dịch cao giai, ngẫu nhiên xuất hiện cô phẩm xuyên giới.","依据":"Nguyên văn·Đấu La 2 chương 82–83 (Đấu Giá Trường Tinh Quang Liệt Bảng Khắc Đao); Vạn Niên Linh Nhũ qua sách khác xem Phàm Nhân Tu Tiên Truyện｜https://zh.moegirl.org.cn/%E5%87%A1%E4%BA%BA%E4%BF%AE%E4%BB%99%E4%BC%A0","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh Quán Ngưng Huy Minh Tưởng Đầu Cô","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí tĩnh tâm phụ trợ cao giai lưu truyền từ hoàng thất Tinh La, đeo vào ban đêm có thể tiếp dẫn từng tia tinh lực tẩm bổ thức hải, khiến tinh thần lực tăng trưởng vững chắc.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Liệt Bảng Khắc Đao · Hư Không Linh Nhận Phỏng Phẩm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Dao khắc bảo đao đỉnh phong đúc thành từ việc mô phỏng phong vận của đao khắc Liệt Bảng, không chỉ tăng mạnh độ chính xác khắc pháp trận cốt lõi mà cận chiến còn có thể phá tan hộ tráo.","Điểm_rơi":"Nghề_phụ"}}},{"Tên":"Sơn môn Bản Thể Tông","部":["Đấu La 2"],"Từ_khoá":["Bản Thể Tông","Sơn môn Bản Thể Tông","Bản Thể Tông Thiên Hồn Đế Quốc","Tuyệt phong Bản Thể Tông"],"Thưởng_lần_đầu":{"Tên":"Bản Thể Bí Truyền Đoán Mạch Dịch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dịch thối thể bí luyện của Bản Thể Tông, tắm bằng dịch này giúp tạng phủ gân cốt cường kiện, người sở hữu bản thể võ hồn càng có cơ hội kích hoạt hình thức ban đầu của giác tỉnh lần hai, người không có bản thể võ hồn thì củng cố bản nguyên mạnh mẽ.","Điểm_rơi":"Võ_hồn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về dược tế cường thể, Khí huyết bí pháp cùng thể ngộ cận thân bác sát, thích hợp nhất cho Hồn Sư lưu phái thể phách.","依据":"Nguyên văn·Đấu La 2 chương 20–21, 134 (Bản Thể Tông chủ Độc Bất Tử cùng giác tỉnh lần hai bản thể võ hồn); Đoán Mạch Dịch thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiên Chướng Thâm Uyên Trọng Áp Thúy Cốt Cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cao thuốc rèn xương bá đạo dùng ngoài bí truyền của một mạch Độc Bất Tử, bôi ngoài khổ tu có thể tôi luyện da mô tạng phủ, tăng cường rõ rệt khả năng nhục thân gắng gượng chống đỡ đòn cùn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tiên Thiên Bản Thể Hoàng Kim Giác Tỉnh Lục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mật điển vô thượng ghi chép yếu quyết các đời Bản Thể Tông xung kích giác tỉnh lần hai từ cấp Bạch Ngân lên Hoàng Kim, ban cho pháp môn thiên phú đào sâu tiềm năng máu thịt.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Càn Khôn Vấn Tình Cốc","部":["Đấu La 2"],"Từ_khoá":["Càn Khôn Vấn Tình Cốc","Vấn Tình Cốc","Càn Khôn Vấn Tình"],"Thưởng_lần_đầu":{"Tên":"Xích Tâm Vấn Tình Mệnh Thẻ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ đỏ mang theo khảo hạch tàn thức Ái Thần, người đạo tâm kiên định chưa đủ chín Từ điều có thể nhận một Từ điều phẩm giai đỏ khế hợp, đủ chín thì có thể chọn đổi Từ điều chính diện hoặc ổn định đạo tâm.","Điểm_rơi":"Khí_vận"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận đan dược trừng tâm, cảm ngộ mài giũa tình chí cùng ngọc phù hộ hồn, có thể phòng tâm ma xâm thực.","依据":"Nguyên văn·Đấu La 2 chương 353 (thử thách tàn thức Ái Thần ở Càn Khôn Vấn Tình Cốc); Quy đổi mệnh thẻ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tâm Hồ Trừng Minh Địch Ma Linh Thuỷ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Nước thánh trong trẻo lấy từ trung tâm Vấn Tình Tâm Hồ, uống vào có thể gột rửa triệt để một lần tai hoạ ngầm tâm ma và oán linh quấn thân, khiến biển tinh thần thuần khiết không tì vết.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Thất Tình Dung Hồn Bi Hỉ Ngọc Bội","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc cổ hai màu mang dư vận luyện đan của Tình Tự Chi Thần đời đầu, lĩnh ngộ có thể hoà hỉ nộ ái ố vào công thủ tinh thần, miễn nhiễm mê loạn tình chí cùng giai.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Tịch Thuỷ Minh·Tổng đàn Thánh Linh Giáo","部":["Đấu La 2"],"Từ_khoá":["Tịch Thuỷ Minh","Tổng đàn Thánh Linh Giáo","Tổng bộ Thánh Linh Giáo","Tổng bộ Tịch Thuỷ Minh","Đại bản doanh Thánh Linh Giáo"],"Thưởng_lần_đầu":{"Tên":"U Minh Trấn Hồn Ngọc Giản","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật trấn hồn chặn bắt Từ mật khố tà giáo, dùng theo chiều ngược lại có thể chống đỡ mạnh mẽ oán linh xâm tập cùng tà thuật Tinh thần, đồng thời giúp tinh thần lực vững bước tinh tiến.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận áo choàng ẩn nặc, phù tán giải độc trừ tà cùng tình báo ám chiến, giỏi khắc chế Thủ đoạn âm tà.","依据":"Nguyên văn·Đấu La 2 chương 184–185, 286–287 (căn cứ Tịch Thuỷ Minh và Thánh Linh Giáo); Ngọc giản thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ám Kim Liễm Tức Dạ Hành Hồn Đạo Y","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng hồn đạo ẩn nấp cấp 7 chặn thu được từ mật kho Tịch Thuỷ Minh, rót hồn lực vào là có thể che chắn cảm ứng nhiệt và quét tinh thần thông thường, thăm dò ban đêm đào tẩu cực tốt.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tịnh Thế Thánh Hoả Phá Tà Hồn Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đầu cốt quang minh 60.000 năm từng bị tà giáo trấn phong dưới lòng đất, khắc chế mọi tử khí oán linh và tăng mạnh kháng tính tinh thần; nếu đã chiếm thì chuyển vào hành nang.","Điểm_rơi":"Hồn_cốt"}}},{"Tên":"Ủy ban Thần giới","部":["Thần giới","Anh hùng truyện"],"Từ_khoá":["Ủy ban Thần giới","Đại điện Ủy ban","Quan Trần Thiên Kính Điện","Nghị Sự Điện Thần Vương"],"Thưởng_lần_đầu":{"Tên":"Thần Xu Chấp Pháp Ngọc Phù","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc phù khắc hoa văn trật tự Thần giới, tìm hiểu có thể nhận hiệu ứng đang có \"Pháp Độ Thanh Minh\" trong bảy ngày, kháng tà niệm mê hoặc và tăng nhẹ cảm tri pháp tắc, không ban thần vị.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được thần tinh thuần khiết, tàn quyển chuyện xưa Thần giới cùng tâm đắc củng cố pháp tắc, quy củ trầm hậu.","依据":"Nguyên văn · Thần giới chương 1–2, Anh hùng truyện thiên 2 (Đại điện nghị chính Ủy ban Thần giới); Ngọc phù quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quan Trần Thiên Kính Đỗng Tất Thần Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mật ấn thần thức mô phỏng từ một tia tinh mạc vạn giới tại đại điện Uỷ Ban, mở rộng mạnh mẽ độ chính xác của thần thức khi quan sát từ xa, dễ dàng nhìn thấu nguỵ trang của hạ giới và hư không.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Ngũ Vương Hợp Nghị Trật Tự Thần Miện Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Sự gia hộ trật tự ngưng tụ uy nghiêm pháp độ tối cao của Thần giới, nhận trạng thái \"Thần Đình Uy Nghi\" trong 30 ngày, tiêu hao khi giải phóng quyền bính giảm mạnh và chấn nhiếp kẻ phản nghịch.","Điểm_rơi":"Hiệu_ứng_đang_có"}}},{"Tên":"Thần giới Trung khu","部":["Thần giới","Anh hùng truyện"],"Từ_khoá":["Thần giới Trung khu","Niệm Lực Trung Khu","Niệm Lực Trụ","108 Niệm Lực Trụ"],"Thưởng_lần_đầu":{"Tên":"Bách Trụ Niệm Lực Ngưng Thần Châu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hái từ thanh khí phát tán của 108 cây niệm lực trụ, luyện hoá làm ngưng thực mạnh mẽ thần thức hoặc tinh thần lực (chạm trần theo đẳng giai hiện tại), ổn định thần hồn không rơi vào loạn lưu.","Điểm_rơi":"Tinh_thần_lực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về tinh tuý niệm lực, tinh thể thần lực hồi lưu cùng cảm ngộ củng cố không gian, cực kỳ có lợi cho thần thức tiến bộ.","依据":"Nguyên văn · Thần giới chương 6, 14 (Hạt nhân Thần giới trung khu và niệm lực trụ), Anh hùng truyện chương 90; Ngưng thần châu thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tam Thập Lục Trụ Tỏa Không Trận Bàn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trận bàn tiện lợi phỏng chế theo trụ niệm lực của Thần giới Xu Nữu, kích hoạt có thể ổn định không gian xung quanh trong thời gian ngắn, ngăn chặn cường địch cùng giai thuấn di trốn thoát.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thiên Địa Nguyên Lực Dịch Thái Tiên Tinh","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể tiên linh chí thuần kết tinh từ hạch tâm Thần giới Xu Nữu, luyện hoá có thể bồi đắp vững chắc thần hạch hoặc căn cơ chuẩn thần, đẩy nhanh sự thăng hoa của thần thức và lĩnh vực.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Thần Cấm Chi Địa","部":["Thần giới"],"Từ_khoá":["Thần Cấm Chi Địa","Thần giới Cấm Địa","Nơi Phong Ấn Kim Long Vương","Thần Cấm Phong Ấn Địa"],"Thưởng_lần_đầu":{"Tên":"Thái Cổ Kim Long Tàn Lân","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Vảy nửa thân Long Thần rơi rụng ở Thần Cấm Chi Địa, dung luyện có thể ban cho một năng lực thiên phú hộ thể khí huyết cao giai, hồn thú hoặc người mang huyết mạch rồng cộng hưởng sâu hơn (không vượt tầng thứ lớn).","Điểm_rơi":"Năng_lực_thiên_phú"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ngẫu nhiên nhận được phù tài phong ấn, dư vận long khí bạo liệt cùng thể ngộ phá cấm, uy lực rực lửa cần cẩn thận phòng ngừa phản phệ.","依据":"Nguyên văn · Thần giới chương 43–44 (Thần Cấm Chi Địa phong ấn Kim Long Vương); Tàn lân quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Thải Tích Chướng Trấn Thú Thần Phù","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bùa vàng hộ thân cao giai chuyên dùng để tuần tra canh giữ Thần Cấm Chi Địa, miễn nhiễm chướng khí độc hại của đầm lầy thần thú, đồng thời có tác dụng trấn an và uy hiếp mạnh mẽ đối với thú loại cuồng bạo.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Phá Kiển Cuồng Long Bất Diệt Huyết Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Huyết ấn phong tồn chân ý sức mạnh thuần túy trong khoảnh khắc Kim Long Vương phá phong, sau khi dung luyện thì khí huyết nhục thân và bộc phát phá giáp nhảy vọt tới cực hạn, tuân thủ nghiêm ngặt mức trần đẳng cấp.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Lâu Đài Hủy Diệt","部":["Thần giới"],"Từ_khoá":["Lâu Đài Hủy Diệt","Hủy Diệt Cổ Bảo","Lâu Đài Hủy Diệt Chi Thần","Thất Nguyên Tội Thần Bảo"],"Thưởng_lần_đầu":{"Tên":"Tử Lôi Phá Giới Ý Bi","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thác bản khắc ghi mũi nhọn lôi tím hủy diệt của bia đá, tìm hiểu có thể nhận hình thức ban đầu của lĩnh vực ý cảnh hủy diệt hoặc giúp lĩnh vực tấn công hiện có tinh tiến, tuyệt đối không trực tiếp bước vào lĩnh vực thần cấp.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về thần tinh lôi tím, bí thuật phá phòng cương liệt cùng trọng bảo tôi hồn, mũi nhọn sắc bén dữ dội.","依据":"Nguyên văn · Thần giới chương 6, 39 (Lâu đài Hủy Diệt và cổ bảo thần chiến); Ý bi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Nguyên Tội Cộng Minh Tử Tinh Hộ Thủ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hộ thủ hạng nặng rèn từ hắc thạch tím sẫm và thần tinh, khi thúc đẩy chiêu thức công phạt sẽ kèm theo chấn động lôi tím cuồng bạo, chuyên phá lớp phòng ngự dày đặc kiểu mai rùa.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tịch Diệt Thần Lôi Thúy Hạch Chân Ý","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lôi ý lưỡng cực sáng tạo và tịch diệt do Hủy Diệt Chi Thần lưu lại nơi đỉnh cổ bảo, lĩnh ngộ có thể khiến lĩnh vực và thần thức của bản thân vừa có mũi nhọn phá diệt vừa có độ dẻo dai tái sinh.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Sinh Mệnh Chi Sâm","部":["Thần giới"],"Từ_khoá":["Sinh Mệnh Chi Sâm","Thần giới Sinh Mệnh Chi Sâm","Rừng Linh Sinh Mệnh Nữ Thần"],"Thưởng_lần_đầu":{"Tên":"Bình Cam Lộ Sinh Mệnh Cổ Thụ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bình ngọc tràn đầy sinh cơ bản nguyên cỏ cây của Thần giới, uống vào nhanh chóng lành trọng thương ám tật đồng thời kéo dài thọ nguyên, có thể dùng làm kỳ trân bảo mệnh để tu luyện lại củng cố căn cơ hoặc chống lại phản phệ.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày nhiều linh thảo Thần giới, sương hoa nhuận hồn cùng cảm ngộ chữa lành sinh cơ, ôn nhuận miên man.","依据":"Nguyên văn · Thần giới chương 39–40 (Sinh Mệnh Chi Sâm và Sinh Mệnh Nữ Thần); Bình cam lộ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lục Hà Nhuận Hồn Trường Sinh Hoa Trà","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trà linh dược hái từ hoa tiên đẫm sương sớm ở Sinh Mệnh Sâm Lâm sấy thành, uống vào nhận trạng thái \"Sinh Cơ Bừng Bừng\" trong 15 ngày, khí huyết thần lực liên tục tự lành chậm rãi.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Sáng Thế Lục Chủng Bản Nguyên Linh Diệp","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một chiếc lá linh phỉ thúy rơi xuống từ hạch tâm Sinh Mệnh Cổ Thụ Thần giới, luyện nhập vào cơ thể có thể tái tạo bản nguyên bị tổn hại, nhổ tận gốc mọi bệnh cũ và ban cho khả năng siêu tự lành.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Hố Đen · Lục Giới Định Thần Trận","部":["Anh hùng truyện"],"Từ_khoá":["Lục Giới Định Thần Trận","Định Thần Trận","Thần giới Mộ Địa","Hố Đen Định Thần Trận","Hố Đen · Lục Giới Định Thần Trận"],"Thưởng_lần_đầu":{"Tên":"Mộc Nha Tinh (ba viên)","Phẩm_giai":"Kim","Xuất_xứ":"Thôn Phệ Tinh Không","Ghi_chú":"Kỳ tinh vũ trụ màu trắng sữa lưu lạc từ hố đen, chứa đựng sinh cơ biển sao tinh khiết, luyện hoá trong Đấu La có thể đại bổ thần lực hồn lực cùng tẩm bổ thực vật võ hồn, tuyệt đối không vượt tầng thứ lớn.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận hư không tinh sa, cảm ngộ kháng áp thần thức cùng trận đạo tàn thiên, chống lại lực hút hố đen đặc biệt hữu hiệu.","依据":"Nguyên văn · Anh hùng truyện chương 9–10 (Thần giới Mộ Địa Lục Giới Định Thần Trận); Mộc nha tinh liên tác phẩm xem Thôn Phệ Tinh Không｜https://www.qidian.com/book/1639199/","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Định Thần Bạch Quang Hộ Hồn Bảo Châu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo châu luyện thành từ việc hấp thu dư huy hộ tráo công cộng của Lục Giới Định Thần Trận, trong lực hấp dẫn hố đen hoặc bão táp tinh thần có thể khoá chặt thần lực bản thân không bị tiết ra ngoài.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thất Xu Cộng Chấn Hỗn Độn Nguyên Thạch","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch hỗn độn tiên thiên sinh ra vào khoảnh khắc đột phá vòng vây Đại Va Chạm, lĩnh ngộ luyện hoá có thể tăng tiến mạnh mẽ lĩnh vực quy tắc của bản thân và tương thích với hệ thống năng lượng dị giới.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Cầm Đế Thần giới · Trúc Lâm Tiểu Viện","部":["Anh hùng truyện"],"Từ_khoá":["Cầm Đế Thần giới","Trúc Lâm Tiểu Viện","Diệp Âm Trúc Trúc Viện","Cầm Đế Trúc Ốc"],"Thưởng_lần_đầu":{"Tên":"Thanh Âm Hài Luật Thần Trà","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trà linh nấu từ sương thanh trúc tím, sau khi uống nhận hiệu ứng đang có \"Âm Luật Điều Hoà\" trong bảy ngày, làm dịu mạnh mẽ xung đột thần lực, tăng tốc tu luyện và tăng sự ăn ý hiệp đồng.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày sinh ra nhiều măng non trúc tím, phổ tĩnh tâm âm luật cùng sương linh bổ dưỡng ôn hoà, thấm nhuần không một tiếng động.","依据":"Nguyên văn · Anh hùng truyện chương 7–8 (Cầm Đế Diệp Âm Trúc trúc viện tiếp đãi Đường Tam cùng Hải Long); Trà linh quy đổi thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đông Long Tử Trúc Phá Giáp Thần Châm Đồng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mười hai cây kim thần thấu xương do truyền nhân Đông Long Bát Tông dùng tử trúc Thần giới tinh chế, không một tiếng động phá tan hộ thể cương khí, phòng thân tập kích cự ly gần cực kỳ sắc bén.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cao Sơn Lưu Thủy Cầm Tâm Thanh Âm Phổ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khúc bí truyền thần âm do Cầm Đế Diệp Âm Trúc đích thân soạn nhạc, tu tập có thể thanh lọc mạnh mẽ thần thức tinh thần lực, khi gảy đàn điều hoà khí cơ toàn đội cộng hưởng như một người.","Điểm_rơi":"Công_pháp"}}},{"Tên":"Cổ Thần Di Tích","部":["Anh hùng truyện"],"Từ_khoá":["Cổ Thần Di Tích","Tinh Cầu Tàn Khuyết","Chiến Trường Chúng Thần Chi Chiến","Tinh Cầu Cổ Dáng Chậu"],"Thưởng_lần_đầu":{"Tên":"Thần Nguyên Dịch (nửa chén)","Phẩm_giai":"Kim","Xuất_xứ":"Già Thiên","Ghi_chú":"Thần nguyên thể lỏng thuần khiết cất giấu nơi thái cổ tàn tinh, trong Đấu La có thể phong tuế củng cố căn cơ, hộ trì nội hàm trường tồn và làm tràn đầy tinh khí cần thiết để đột phá, không trực tiếp ban thần vị.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thiên về đá tôi thể trọng lực cao, sắt vụn thần binh viễn cổ cùng tâm đắc suy diễn trận chiến chư giới.","依据":"Nguyên văn · Anh hùng truyện chương 17, 29 (Cổ Thần Di Tích trọng lực cao Chúng Thần Chi Chiến); Thần nguyên dịch liên tác phẩm xem Già Thiên｜https://www.qidian.com/book/1735921/","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Khối thần thiết cổ tinh trọng lực gấp mười","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thần thiết ám kim mật độ siêu cao thu thập từ bề mặt tàn tinh lòng chảo, là kỳ tài tuyệt bản để rèn binh giáp cấp Siêu Thần hoặc lõi đấu khải từ bốn chữ trở lên.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn anh hồn bất khuất chư thần quyết chiến","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cổ ấn ngưng tụ chiến ý quyết đấu đỉnh phong của mười hai Thần Vương, khắc vào thức hải có thể khiến ý chí tinh thần kiên cố không thể phá huỷ, lực bộc phát khi tử đấu tuyệt cảnh được nâng cao rõ rệt.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Đại Thần Khuyên Trung Khu","部":["Anh hùng truyện"],"Từ_khoá":["Đại Thần Khuyên Trung Khu","Đại Thần Khuyên","Sáng Thế Thánh Nhạc","Mười Hai Thần Vương Thánh Nhạc"],"Thưởng_lần_đầu":{"Tên":"Hỗn Độn Tinh Mang Thối Giới Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đan dược sao dính ơn trạch hỗn độn của thất khu quy nhất, luyện hoá có thể thăng ổn định một đến hai cấp tu vi (nghiêm ngặt tuân thủ bình cảnh Thần giai cùng vị diện, tuyệt đối không vô cớ vượt tầng thứ lớn).","Điểm_rơi":"Cấp_hồn_lực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày thường nhận được vi trần hỗn độn, cảm ngộ hợp đạo chư giới cùng thần tinh độ thuần khiết cao, nội hàm đứng đầu biển sao.","依据":"Nguyên văn · Anh hùng truyện chương 90–91 (Thất khu dung hợp thành lập Đại Thần Khuyên cùng mười hai Thần Vương sáng thế); Tinh đan thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thần lộ song huy Kim Dương Tử Nguyệt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo lộ ngưng thành từ tinh hoa nhật nguyệt sơ sinh tắm mình trong Đại Thần Quyển, uống vào giúp làm dịu xung đột huyết mạch âm dương trong cơ thể, khiến thần lực và hồn lực lưu chuyển viên dung không tì vết.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bản dập đạo vận thập nhị Thần Vương sáng giới","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ảnh dập pháp tắc chí cao thu được khi quan sát thánh nhạc sáng thế cấp hằng tinh của Đại Thần Quyển, sau khi tìm hiểu thì phạm vi bao phủ và uy năng trấn áp của lĩnh vực đều lột xác thăng hoa.","Điểm_rơi":"Lĩnh_vực"}}},{"Tên":"Ngạo Lai Thành · Hồng Sơn Học Viện","部":["Đấu La 3"],"Từ_khoá":["Ngạo Lai Thành","Hồng Sơn Học Viện","Ngạo Lai Thành · Hồng Sơn Học Viện","Mang Thiên Công Tác Thất"],"Thưởng_lần_đầu":{"Tên":"Thiên Đoán Bách Luyện Chuỳ Phổ","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Tâm quyết điệp chuỳ củng cố cơ sở của nhất mạch Mang Thiên, khổ luyện theo quyết có thể vững bước nâng cao phối hợp phát lực và công lực rèn đúc, giúp Hồn Sư sơ giai đặt nền móng tiền đề tốt cho đấu khải.","Điểm_rơi":"Công_pháp"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày nhiều trầm ngân bách đoán, trợ cấp Đồng liên bang cơ bản cùng lương khô thực bổ khí huyết, bình dị bền bỉ.","依据":"Nguyên văn · Đấu La 3 chương 1–4 (Hồng Sơn Học Viện Ngạo Lai Thành và điểm xuất phát thức tỉnh võ hồn); Chuỳ phổ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Song chuỳ thép vonfram tinh đúc của Mang Thiên","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Búa rèn thép vonfram đầm tay do chính ngũ cấp tông sư Mang Thiên hiệu chuẩn trọng tâm, thích hợp nhất cho học đồ rèn sơ giai tôi luyện công phu căn bản Bách Đoán và Thiên Đoán nhất phẩm.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Mặt dây chuyền bạch ngân Ngân Long Na Nhi tặng lại","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mặt dây chuyền bạc cổ kính hàm chứa một luồng khí tức thân hòa nguyên tố thuần khiết, đeo sát người có thể ôn dưỡng tinh thần thức hải và kích hoạt một lần khiên nguyên tố khi nguy cấp.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Tổng Bộ Truyền Linh Tháp · Thăng Linh Đài","部":["Đấu La 3","Đấu La 4"],"Từ_khoá":["Thăng Linh Đài","Tổng Bộ Truyền Linh Tháp","Truyền Linh Tháp · Thăng Linh Đài","Thăng Linh Đài Thời Kỳ Bạo Động","Minh Đô Truyền Linh Tháp"],"Thưởng_lần_đầu":{"Tên":"Linh Đài bản nguyên ngưng hồn tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể linh chất thuần khiết kết tinh từ mảnh vỡ Thần giới viễn cổ, có thể tăng ổn định vài ngàn năm niên hạn cho hồn linh hoặc hồn hoàn sẵn có (tuân thủ nghiêm ngặt cảnh giới tinh thần lực và giới hạn chịu tải thể phách).","Điểm_rơi":"Hồn_hoàn"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được Hồn linh dưỡng dịch, phiếu thông hành Thăng Linh Đài và cảm ngộ thực chiến ảo, giúp tăng niên hạn hồn linh.","依据":"Nguyên văn · Đấu La 3 chương 121–122 (Hệ thống Thăng Linh Đài Đông Hải và tổng bộ), Đấu La 4 Thăng Linh Đài dùng tiếp; Ngưng hồn tinh thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh phách Ám Kim Khủng Trảo kỳ bạo động","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Khối linh lực vô chủ độ thuần cao ngưng tụ từ Thăng Linh Đài cao cấp, sau khi hấp thu có thể cường hoá rõ rệt chiến lực của hồn linh và tăng khả năng xé rách xuyên thấu cận chiến.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Tinh thể ngộ đạo pháp tắc mảnh vỡ Thần giới","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ màu vàng kết tinh từ tàn phiến Thần giới viễn cổ nơi sâu nhất của Thăng Linh Đài, luyện hoá có thể thúc đẩy tinh thần lực tiến một bước dài tới Linh Vực cảnh hoặc giai đoạn cao hơn.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Tinh La Đại Lục · Long Cốc","部":["Đấu La 3"],"Từ_khoá":["Long cốc","Tinh La Đại Lục · Long Cốc","Long Cốc tiểu thế giới","Long Mộ sơn cốc","Vạn Long Táng Cốt Địa"],"Thưởng_lần_đầu":{"Tên":"Cổ long di cốt · Xương tay phải","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt tay phải hệ rồng năm vạn năm do táng cốt Long Cốc hoá thành, tăng cự lực phá giáp; nếu bộ phận tay phải đã chiếm thì hoá thành hồn cốt chưa hấp thu vào hành trang hoặc tôi luyện niên hạn cốt ban đầu.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được tinh tuý Long Vân, dược dẫn khí huyết chân long và thể ngộ tiếng kêu bi thương của táng long, có lợi nhất cho tôi thể khí huyết.","依据":"Nguyên văn · Đấu La 3 chương 666, 713, 718 (Tiểu thế giới Long Cốc Đường Môn Tinh La và hồn cốt chân long Long Mộ); Quy đổi xương tay phải thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bảo bình tôi mạch thất thải long vân","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bình ngọc phong tồn long vân dạng lỏng nồng đậm thu thập từ Long Cốc, hấp nạp nhiều lần có thể tôi luyện khí huyết gân cốt, Hồn Sư có võ hồn hệ thú hoặc thuộc tính rồng nhận được lợi ích cực lớn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tàn cốt thân thể hậu thổ Sơn Long Vương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt thân thể thuộc tính rồng bảy vạn năm được anh linh chân long tán thành ở nơi sâu nhất Vạn Long Mộ Địa, ban cho khả năng kháng trọng lực và phòng ngự khủng bố; nếu đã chiếm chỗ thì vào túi đồ.","Điểm_rơi":"Hồn_cốt"}}},{"Tên":"Ma Quỷ Đảo","部":["Đấu La 3"],"Từ_khoá":["Ma Quỷ Đảo","Bắc Hải Ma Quỷ Đảo","Quần đảo Ma Quỷ"],"Thưởng_lần_đầu":{"Tên":"Tuyệt cảnh luyện tâm hải tinh tuỷ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ do áp suất cao dưới biển sâu Ma Quỷ Đảo ngưng tụ thành, luyện hoá có thể củng cố thể phách kháng áp và đẩy ổn định một cấp hồn lực (kẹt bình cảnh thì tích luỹ thế chờ hấp thu hoàn, tuyệt đối không cưỡng ép phá bình cảnh).","Điểm_rơi":"Cấp_hồn_lực"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về hải dược trị thương, tâm đắc huấn luyện kháng áp và thể ngộ ứng biến thực chiến, đền đáp khổ tu hậu hĩnh.","依据":"Nguyên văn · Đấu La 3 chương 807, 814–829 (Đặc huấn lão ma Ma Quỷ Đảo Bắc Hải); Hải tinh tuỷ thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đá ảo cảnh luyện tâm Ác Mộng lão ma","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Khối đá ngầm đen kỳ dị ghi lại đường vân thử luyện ảo tượng Thất Thánh Uyên, mang bên mình tìm hiểu có thể mài giũa định lực đạo tâm, tăng cường rõ rệt khả năng miễn dịch đối với ảo thuật tinh thần.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tuỷ sinh mệnh địa mạch cổ thụ vượt biển","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ sinh mệnh ngưng kết từ việc thông với Cây Cổ Thụ Hoàng Kim Sử Lai Khắc tại hẻm núi trung tâm Đảo Ma Quỷ, uống vào khi trọng thương hấp hối có thể tức thì giữ mạng hồi xuân, cố bản bồi nguyên.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Huyết Thần Quân Đoàn · Huyết Thần Doanh","部":["Đấu La 3"],"Từ_khoá":["Huyết Thần Doanh","Huyết Thần Quân Đoàn","Thâm uyên thông đạo","Huyết Thần Đại Trận","Huyết Thần Quân Đoàn · Huyết Thần Doanh"],"Thưởng_lần_đầu":{"Tên":"Trấn uyên huyết hồn hộ thoái cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái bốn vạn năm thấm nhuần sát khí Huyết Thần Đại Trận, tăng đột phá tốc độ cực hạn và kháng thâm uyên ăn mòn; nếu chân trái đã chiếm thì chuyển vào hành trang hoặc tôi luyện cốt chân trái sẵn có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được đá năng lượng thâm uyên tinh chế, gói tiếp tế quân công và cảm ngộ chiến pháp phá uyên, sát phạt quả quyết.","依据":"Nguyên văn · Đấu La 3 chương 926, 963–965 (Huyết Thần Quân Đoàn, Huyết Thần Doanh và thâm uyên thông đạo); Hồn cốt thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Mặt dây chuyền pha lê sinh mệnh độ thuần cao đặc cần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pha lê hộ thân chống thâm uyên ký sinh do Huyết Thần Quân Đoàn cung cấp nội bộ, không chỉ có thể cách ly triệt để sự xâm nhập của phụ thể ma, mà ngày thường còn ôn hòa tẩm bổ khí huyết.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thương ý phá ma tịnh uyên Huyết Thần đại trận","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến pháp sát phạt lĩnh ngộ được từ dư vận của Hoàng Kim Long Thương và huyết trận thủ uyên sáu ngàn năm, sát thương đối với thâm uyên thâm hồng cùng mọi sinh vật tà tuý tăng vọt.","Điểm_rơi":"Công_pháp"}}},{"Tên":"Minh Đô · Chiến Thần Điện","部":["Đấu La 3","Đấu La 4"],"Từ_khoá":["Chiến Thần Điện","Minh Đô · Chiến Thần Điện","Mười Tám Chiến Thần Điện","Liên bang Chiến Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Chiến Thần luận bàn đấu khải bí hạch","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phụ kiện hạt nhân cấp Linh Rèn độ khế hợp cao do Chiến Thần Điện cất giấu bí mật, có thể hỗ trợ chế tạo hoặc tu sửa bộ phận đấu khải và tăng nhẹ độ khế hợp; Đấu La 1 Đấu La 2 không có hệ thống này nên không xuất hiện.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều vụn kim loại hiếm, sổ tay hoá giải chiêu thức chiến kỹ và vật tư tiêu hao bảo dưỡng cơ giáp đấu khải, đậm chất thực chiến.","依据":"Nguyên văn · Đấu La 3 chương 802, 1225 (Liên bang Chiến Thần Điện và Mười Tám Chiến Thần), Đấu La 4 Chiến Thần Điện dùng tiếp; Bí hạch thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Nhật ký thực chiến mô phỏng thập bát động thiên","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật quyển chiến thuật nội bộ tổng hợp kinh nghiệm phá chiêu cả đời của mười tám Chiến Thần liên bang, nghiên cứu xong nhận được trạng thái \"Bách Chiến Động Minh\" trong bảy ngày, phá giải chiêu thức cực chuẩn.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Phổ vô định phong ba Hãn Hải Càn Khôn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản ghi chép tuyệt học khống chế chiến trường do Điện chủ Chiến Thần Điện Trần Tân Kiệt lĩnh ngộ từ dư vận của Hải Thần sáng tạo ra, học được có thể dùng khí cơ dẻo dai khoá nghẽn cường địch cùng giai tròn một nhịp thở.","Điểm_rơi":"Công_pháp"}}},{"Tên":"Sử Lai Khắc Thành · Vĩnh Hằng Thiên Không Thành","部":["Đấu La 4"],"Từ_khoá":["Vĩnh Hằng Thiên Không Thành","Vĩnh Hằng Chi Thụ","Sinh Mệnh Học Phái","Thiên Không Thành","Sử Lai Khắc Thiên Không Thành"],"Thưởng_lần_đầu":{"Tên":"Vĩnh hằng thụ tâm sinh mệnh dịch","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Sinh mệnh quỳnh tương nồng đậm do Vĩnh Hằng Chi Thụ ban tặng, sau khi uống bồi dưỡng mạnh mẽ sinh cơ huyết mạch, mở rộng đan điền và làm dịu xung đột huyết mạch, giai đoạn cao có thể hỗ trợ củng cố căn cơ thần cấp.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được rau quả sinh mệnh, trợ cấp nghiên cứu học tập Đấu La tệ và cảm ngộ thân hoà sinh mệnh, ân huệ dài lâu.","依据":"Nguyên văn · Đấu La 4 chương 304 (Vĩnh Hằng Thiên Không Thành) và thiên 14 Sinh Mệnh Học Phái; Sinh mệnh dịch thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp huy chương danh dự Sử Lai Khắc cấp tím","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa ba huy chương cấp tím có sức mua cao cùng một trăm Đấu La tệ, có thể dùng tại sảnh đổi thưởng của học viện để đổi linh tài tu chân quý hiếm hoặc sự chỉ điểm của đạo sư.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn che chở sáng sinh Vĩnh Hằng Thiên Quốc","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một đạo ấn ký sinh mệnh thần thánh do bản nguyên Cây Vĩnh Hằng ban cho, trao cho thiên phú hồi phục sinh cơ siêu phàm và củng cố vững chắc căn cơ huyết mạch khi đột phá cấp Thần.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Tinh Linh Tinh","部":["Đấu La 4"],"Từ_khoá":["Tinh Linh Tinh","Liên bang Tinh Linh Tinh","Khu hồn thú Tinh Linh Tinh","Tinh Linh Nữ Vương Điện"],"Thưởng_lần_đầu":{"Tên":"Thú Thần cổ lâm cộng minh ấn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký xanh biếc hấp thu linh vận sinh thái của Tinh Linh Tinh, ban tặng năng lực thiên phú thân hoà tự nhiên và xoa dịu hồn thú cấp thấp - trung, Nhân vật chính là hồn thú càng có thể thúc đẩy nhẹ huyết mạch sáng tỏ.","Điểm_rơi":"Năng_lực_thiên_phú"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được hoa kỳ quả linh, dược tề điều hoà hồn linh và cảm ngộ hoang dã tinh cầu sinh thái, thanh linh ôn hoà.","依据":"Nguyên văn · Đấu La 4 chương 287, 465, 509 (Tinh Linh Tinh, Thú Thần Đế Thiên và Tinh Linh Nữ Vương); Cộng minh ấn thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cung thanh phong tự nhiên Tinh Linh Vương Đình","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiếc cung dài tinh xảo được chế tạo từ cành cổ thụ tộc Tinh Linh phối hợp tinh thể linh lực hệ phong, rót hồn lực vào bắn tên không một tiếng động và tự mang luồng khí truy tung, tầm xa chuẩn xác.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Lông hộ sinh Phỉ Thuý Thiên Nga Bích Cơ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiếc lông xanh biếc ấm áp mà hung thú Bích Cơ để lại ở An Lạc Viên, mang bên mình có thể tăng mạnh hiệu quả trị liệu hồi phục của toàn đội, và miễn trừ một lần kịch độc xâm thực.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Sâm La Tinh · Vạn Thú Đài","部":["Đấu La 4"],"Từ_khoá":["Sâm La Tinh","Vạn Thú Đài","Sâm La Thành","Sâm La song tuyền","Sâm La Tinh · Vạn Thú Đài"],"Thưởng_lần_đầu":{"Tên":"Thái Thản đấu thú chiến tuỷ cốt","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân phải sáu vạn năm theo quy cách khen thưởng kỷ lục chuỗi thắng của Vạn Thú Đài, tăng lực đạp bộc phát và kháng áp; nếu chân phải đã chiếm thì vào hành trang hoặc tôi luyện niên hạn cốt chân phải sẵn có.","Điểm_rơi":"Hồn_cốt"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về linh quả tự nhiên, thảo dược phỏng song tuyền và thể ngộ cùng luyện tập ẩu đả với hồn thú, dã tính thuần hậu.","依据":"Nguyên văn · Đấu La 4 chương 602, 747 và thiên 13 Sâm La Tinh (Sâm La Tinh, Vạn Thú Đài đấu thú tặng hồn cốt và phỏng song tuyền); Chiến tuỷ cốt thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Khí huyết chiến hống quyết Hoàng Kim Sư Hổ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỹ khí huyết sóng âm lĩnh ngộ khi quan sát thú vương Kim Ni của Tinh Cầu Sâm La chiến đấu, gầm thét cận thân có thể chấn nhiếp tâm thần đối thủ và kích phát cú vồ mãnh liệt cuồng bạo của bản thân.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Quả tôi mạch âm dương song tuyền Sâm La","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Quả kỳ dị hai màu kết thành bên bờ Băng Hoả Lưỡng Nghi Nhãn nhân tạo, sau khi uống giúp cân bằng xung đột khí huyết trong cơ thể và mở rộng đáng kể giới hạn chịu đựng của kinh mạch, không vượt đại giai.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Long Nguyên Tinh","部":["Đấu La 4"],"Từ_khoá":["Long Nguyên Tinh","Nguyên Long Tinh","Khu mỏ Long Nguyên Tinh"],"Thưởng_lần_đầu":{"Tên":"Tinh hạch nguyên long tinh thùy","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khối tinh thể nguyên long rực lửa do mỏ hiếm Long Nguyên Tinh thai nghén, có thể dùng cho rèn đúc cao giai tinh chế kim loại, cường hoá đấu khải cơ giáp, hoặc luyện chế làm đồ tôi thể cho Hồn Sư hệ rồng.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều kim loại hiếm liên hành tinh, lõi năng lượng cơ giáp và tâm đắc trinh sát hoang dã ngoài hành tinh.","依据":"Nguyên văn · Đấu La 4 chương 643, 653–654 (Rèn luyện Long Nguyên Tinh và nguyên long); Tinh thùy thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp lõi Nguyên Long độ thuần cao tịnh hoá","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lõi tinh thể Nguyên Long cực phẩm đã được loại bỏ triệt để ô nhiễm, khảm vào đấu khải hoặc cơ giáp có thể thiết lập tuần hoàn năng lượng tích cực, kéo dài đáng kể thời gian hoạt động.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Huân chương đặc đẳng tử kim Đấu Thiên Bộ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tín vật Đấu Thiên Giả đại diện cho huân công khai thác cao nhất tại Long Nguyên Tinh, nắm giữ có thể tra duyệt hải đồ cơ mật liên sao của liên bang và cường hoá khí trường thống ngự tinh thần.","Điểm_rơi":"khác"}}},{"Tên":"Thiên Long Tinh · Thăng Long Thành","部":["Đấu La 4"],"Từ_khoá":["Thăng Long Thành","Thăng Long Đài","Thiên Long Công Quán","Thiên Dưỡng Hồ","Thiên Long Thành","Long Lực Sảnh"],"Thưởng_lần_đầu":{"Tên":"Lôi kiếp dịch (chén nhỏ)","Phẩm_giai":"Kim","Xuất_xứ":"Thế Giới Hoàn Mỹ","Ghi_chú":"Bảo dịch huỷ diệt và tái sinh do thiên kiếp ngưng tụ, trong Đấu La phối hợp long lực tôi thể có thể phạt mao tẩy tuỷ, xua tan vết thương ngầm quỷ dị và cường kiện thần khu, không vượt tầng thứ lớn Thần Vương.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên thường nhận được Long Tinh độ thuần khiết cao, Thiên Dưỡng thuỷ lộ cùng cảm ngộ lôi đình thối thể, trợ lực phá quan giai đoạn cao tốt nhất.","依据":"Nguyên văn · Đấu La 4 chương 1103–1104, 1330–1331 (Thăng Long thành, Thăng Long đài và Thiên Dưỡng hồ); Dịch lôi kiếp vượt truyện xem Hoàn Mỹ Thế Giới｜https://www.qidian.com/book/2952453/","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Túi một trăm đồng tinh tệ Thiên Long thượng phẩm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Túi đồng tinh tệ là đồng tiền thanh toán phổ biến chứa chan năng lượng sinh mệnh Long tộc tinh thuần, vừa có thể dùng đấu giá trọng bảo tại tinh hệ Long Mã, vừa có thể bóp vỡ trực tiếp để hấp thu tu luyện.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn tẩy lễ vạn trượng long tuỷ Thăng Long Đài","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Dẫn động long tuỷ Long Thần viễn cổ nơi cốt lõi của Thăng Long Trụ để hoàn thành một lần tẩy lễ toàn bộ xương cốt kinh mạch, thể phách và uy áp huyết mạch đều đón nhận sự thoát thai hoán cốt.","Điểm_rơi":"Năng_lực_thiên_phú"}}},{"Tên":"Thiên Long Tinh · Long Giới","部":["Đấu La 4"],"Từ_khoá":["Long giới","Thiên Long Tinh · Long Giới","Long Thần cốt mộ","Long Giới long mộ","Bí cảnh Thăng Long Trụ"],"Thưởng_lần_đầu":{"Tên":"Bản thác tàn vực uy áp Long Thần","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tham ngộ cảm ngộ lĩnh vực do uy nghi của vạn long hài cốt tại Long Giới hoá thành, có thể ngưng tụ lĩnh vực long uy hoặc trợ giúp lĩnh vực sẵn có thăng cấp thối luyện, nghiêm ngặt tuân thủ mức trần đẳng giai không ban thần vị.","Điểm_rơi":"Lĩnh_vực"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên dễ nhận được tinh tuý long tuỷ, kết tinh tiên linh chi khí cùng tàn vận chiến ý cổ long, nội hàm cực dày.","依据":"Nguyên văn · Đấu La 4 chương 1101, 1115 và thiên 27 Khảo hạch cuối của Long Thần (Long Giới Thiên Long Tinh và long mộ); Bản thác tàn vực thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tuỷ hồn cốt thất thải Chân Long thượng vị","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh hoa tuỷ xương Chân Long vô chủ ngưng kết tại nghĩa địa Long Giới, có thể giúp bất kỳ một khối hồn cốt nào sẵn có của bản thân tăng mạnh niên hạn và phẩm chất long uy.","Điểm_rơi":"Hồn_cốt"},"7 lần điểm danh":{"Tên":"Vận thần hạch sáng sinh Cửu Thải Long Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ vô thượng thu được khi tìm hiểu áo nghĩa sáng sinh do Long Thần để lại tại nơi sâu nhất Long Giới, khiến tinh thần thức hải cùng độ thân hòa toàn thuộc tính của bản thân bước vào cảnh giới viên dung hoá cảnh.","Điểm_rơi":"Tinh_thần_lực"}}},{"Tên":"Thiên Mã Tinh · Thiên Mã thành","部":["Đấu La 4"],"Từ_khoá":["Thiên Mã Tinh","Thiên Mã thành","Trang viên Thiên Mã","Thành Hội minh Long Mã"],"Thưởng_lần_đầu":{"Tên":"Tinh thể triều tịch song tinh Thiên Mã","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch hào quang bảy màu ngưng tụ triều tịch sinh mệnh của song tinh Long Mã, có thể dùng làm tài sản lớn thế chấp tại Đấu giá Long Mã, hoặc luyện hoá thành tiên linh chi khí củng cố căn cơ tu vi từ thập giai trở lên.","Điểm_rơi":"Hành_trang"},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên cho ra nhiều linh thảo Thiên Mã, kỳ tài liên hành tinh Long Mã cùng thể ngộ điều hoà năng lượng song tinh, rực rỡ lưu quang.","依据":"Nguyên văn · Đấu La 4 chương 1026, 1334 và thiên 21 Hội minh Thiên Mã (Thiên Mã thành, trang viên Thiên Mã và triều tịch song tinh); Tinh thể triều tịch thuộc luật của thẻ","Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đấu khí quyết mênh mông Bát Dực Thiên Mã","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp hô hấp để rèn luyện nhục thân và ngưng tụ cánh xung phong của Kỵ Sĩ Đoàn Thiên Mã, Hồn Sư kiêm tu có thể tăng cường rõ rệt lực đẩy bộc phát sau lưng và khả năng vượt không gian vũ trụ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tinh thể Thiên Dưỡng trấn tràng tại hội đấu bảo Long Mã","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch Thiên Dưỡng đỉnh cấp hàm chứa bản nguyên lõi sinh mệnh bốn chiều của song tinh, luyện hoá có thể biến thành lượng lớn tiên linh chi khí thuần khiết để củng cố bình cảnh đột phá cao giai.","Điểm_rơi":"Hành_trang"}}},{"Tên":"Thánh Hồn Thôn · Thạch quật thác nước sau núi","部":["Đấu La 1"],"Từ_khoá":["Thạch quật thác nước sau núi","Thác nước Thánh Hồn Thôn","Thạch quật Lam Ngân Hoàng","Thác nước núi hoang vô danh"],"Thưởng_lần_đầu":{"Tên":"Thác lưu kháng áp đoán thể quyết","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Công pháp khổ tu đứng tấn vận khí dưới sức va đập của dòng thác xiết, sơ giai tu tập có thể ổn định hạ bàn và tôi luyện sức chịu đựng da thịt toàn thân.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộ thủ ô thiết Hạo Thiên Ẩn Lư","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộ thủ bằng sắt nặng vương lại dư vận ngàn búa của thợ rèn tuyệt thế, đeo vào vung đánh binh khí sẽ tăng thêm ba phần lực đạo phá phòng cương mãnh, bền chắc chịu lực.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Chủng vận sinh cơ vạn tải xuân phong","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thiên phú thân hòa hệ mộc nhận được khi cảm ngộ sinh cơ tu luyện lại của Lam Ngân Hoàng mười vạn năm trong thạch quật, khả năng tự lành vết thương và cảm giác thực vật tăng cường rõ rệt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thu được nhiều suối núi trong veo, cá béo đầm nước cùng thể ngộ tâm cảnh tôi luyện thanh tĩnh, u tĩnh yên bình."},{"Tên":"Thành Nặc Đinh · Học viện Nặc Đinh","部":["Đấu La 1"],"Từ_khoá":["Học viện Nặc Đinh","Học viện sơ cấp Nặc Đinh","Học viện Hồn Sư sơ cấp Nặc Đinh","Thất Xá công độc sinh","Thư phòng Đại Sư"],"Thưởng_lần_đầu":{"Tên":"Bản thảo mười đại năng lực cạnh tranh cốt lõi","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Bản thảo lý luận về mô phỏng võ hồn và tỷ lệ phối hồn hoàn do Ngọc Tiểu Cương phê chú, nghiên cứu có thể làm rõ phương hướng tu hành sơ giai và tối ưu hoá việc khống chế hồn lực.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đai mô phỏng Nhị Thập Tứ Kiều Minh Nguyệt Dạ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dây ngọc trữ vật sáu ngăn phỏng chế theo đai lưng trữ vật thượng cổ, nhẹ nhàng ôm sát người, đủ để chứa lương khô, bình thuốc mang theo cùng sắt vụn ám khí.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thất Xá Nhu Kỹ Triền Ty Thân Pháp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh hoa tá lực cận chiến và kỹ thuật khoá đòn cận chiến được mài giũa qua giao lưu của học sinh vừa học vừa làm, thân hình linh hoạt nhào lộn, đối đầu với hệ cường công đồng giai chiếm ưu thế cực lớn.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ ra sách lý luận cơ bản, phiếu cơm thịt ở nhà ăn cùng linh kiện sắt đúc, thích hợp để vỡ lòng tạo nền tảng."},{"Tên":"Nặc Đinh Thành · Phân điện Võ Hồn","部":["Đấu La 1"],"Từ_khoá":["Nặc Đinh Thành","Phân điện Võ Hồn Nặc Đinh","Chủ điện sơ cấp Nặc Đinh","Tỉnh Pháp Tư Nặc"],"Thưởng_lần_đầu":{"Tên":"Đá Dẫn Giác Tỉnh Cấp Chấp Sự","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Sáu viên đá giác tỉnh màu đen tiêu chuẩn của phân điện Võ Hồn cùng hộp trợ cấp hành trang, có thể ôn dưỡng khí cơ võ hồn mới thức tỉnh và củng cố hồn lực thời kỳ đầu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kim Lệnh Thông Hành Săn Hồn Pháp Tư Nặc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thủ lệnh thông hành miễn xét duyệt do phân điện cấp phát, ra vào khu rừng săn hồn do quan phủ quản lý xung quanh không bị cản trở, đồng thời hưởng vài phần thể diện tại chợ biên mậu.","Điểm_rơi":"khác"},"7 lần điểm danh":{"Tên":"Tật Phong Lang Ảnh Tấn Tiệp Ngoa Cốt Vận","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuý tuỷ cốt phong lang cực phẩm ngàn năm do phân điện trân tàng, sau khi luyện hoá ban cho năng lực lao nhanh đột kích cự ly ngắn, đi đường hay chiếm tiên cơ đều tuyệt hảo.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận tình báo thương lữ thành biên giới, băng gạc thuốc trị thương cùng hương nến minh tưởng cơ bản, giản dị tiện lợi."},{"Tên":"Rừng Săn Hồn","部":["Đấu La 1"],"Từ_khoá":["Rừng Săn Hồn","Rừng Săn Hồn Nặc Đinh","Chợ Săn Hồn","Rừng Nuôi Nhốt"],"Thưởng_lần_đầu":{"Tên":"Túi Thơm Lạ Hùng Hoàng Đuổi Thú","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Túi thơm đuổi rắn trừ trùng do lính đánh thuê lão luyện ở chợ săn hồn bí chế, đeo vào rừng có thể tránh côn trùng độc quấy nhiễu và che giấu khí tức khí huyết của bản thân.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giáp Da Dẻo Mạn Đà La Xà","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Giáp mềm vảy xanh ôm sát người làm từ da lột của Mạn Đà La Xà bốn trăm năm thuộc da mà thành, trơn dẻo khó đâm thủng lại có hiệu quả cách ly tuyệt vời đối với nọc rắn hạ trung giai.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bách Niên Hồn Thú Bách Thái Tầm Tung Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Sách bí lục thực chiến ghi chép tường tận nhược điểm và quy luật cư trú của các loài hồn thú trong khu rừng nuôi nhốt, sau khi tham ngộ nhìn thấu sơ hở vồ mồi của loài thú chuẩn xác kỳ lạ.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra dược thảo trăm năm, bột thuốc giải độc cùng lương khô cắm trại săn hồn, lựa chọn hàng đầu cho người mới rèn luyện."},{"Tên":"Tác Thác Thành · Khách sạn Hoa Hồng","部":["Đấu La 1"],"Từ_khoá":["Tác Thác Thành","Khách sạn Hoa Hồng","Tiệm Thuỷ Tinh Phất Lan Đức","Phố Thương Mại Tác Thác"],"Thưởng_lần_đầu":{"Tên":"Kính Đãi Bảo Đồ Cổ Ba Lạp Khắc","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Kính nhỏ giám định vật phẩm phỏng theo tiêu chuẩn mắt sáng nhìn thấu bảo vật trong tiệm Phất Lan Đức chế thành, khi dạo chợ phố nhặt đồ cũ càng dễ nhận ra hàng thật ngầm chứa dao động hồn lực.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Áo Choàng Mê Tung Hoa Hồng Mị Ảnh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng sa mỏng thấm hương an thần hoa hồng trang nhã, đi đêm trong phố hẻm Tác Thác không dễ gây chú ý, lại có thể làm dịu nhẹ tinh thần căng thẳng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Lõi Trong Ám Khí Bản Tinh Phát Kim","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ thạch bản tinh cùng sợi phát kim thượng cổ dưới đáy rương tiệm thuỷ tinh, khi kích hoạt có thể bắn ra ánh kim rậm rạp xuyên giáp phòng thân, hiệu quả cứu mạng kỳ diệu rõ rệt.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận mỹ thực rượu ngon Tác Thác, đồ trang sức nhỏ cổ xưa cùng manh mối tin đồn thị chính, náo nhiệt giàu có."},{"Tên":"Tinh Đấu Đại Sâm Lâm · Ngoại Vi Và Khu Hỗn Hợp","部":["Đấu La 1","Đấu La 2","Đấu La 3"],"Từ_khoá":["Tinh Đấu Đại Sâm Lâm","Ngoại vi Tinh Đấu","Khu hỗn hợp Tinh Đấu","Thị trấn Săn Hồn"],"Thưởng_lần_đầu":{"Tên":"Phi Thiên Thần Trảo Bách Trượng Tác","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Móc câu cơ quan thép tinh luyện phối dây dẻo trăm trượng, mượn lực đu lượn vượt chướng ngại giữa tán cây cổ thụ chọc trời cực kỳ nhẹ nhàng, lợi khí thoát thân giữa rừng.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phượng Vĩ Kê Quan Xà Sí Dực Lộ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hái giọt sương lửa mào đỏ ngưng kết tại nơi cư trú của linh thú kỳ dị khu hỗn hợp, uống vào trong thời gian ngắn nâng cao tốc độ nhảy vọt và kháng tính hoả diễm, khí huyết tràn trề.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Ngoại Phụ Cốt Tuỷ Tinh Nhân Diện Ma Chu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một giọt tuỷ dịch bản nguyên do Nhân Diện Ma Chu vạn năm lưu lại, có thể tôi luyện đại biên độ niên hạn hồn cốt hiện có hoặc ban tặng thiên phú tơ nhện trói địch kèm tia độc.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra linh thực niên hạn ngàn năm, đan hoàn trừ chướng cùng lĩnh ngộ chống phục kích trong rừng, cơ duyên cùng hung hiểm song hành."},{"Tên":"Thiên Đấu Thành · Hoàng Cung Thiên Đấu","部":["Đấu La 1"],"Từ_khoá":["Hoàng cung Thiên Đấu Đế Quốc","Hoàng cung Thiên Đấu","Hoàng thành Thiên Đấu","Triều đình Thiên Đấu","Đông Cung Thái Tử"],"Thưởng_lần_đầu":{"Tên":"Dải Lụa Lễ Tiết Tử Tước Hoàng Gia Thiên Đấu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dải lụa chỉ vàng tượng trưng cho lễ ngộ của hoàng thất Thiên Đấu, ra vào cổng thành các tỉnh phía bắc cùng yến hội quý tộc được hết sức kính trọng, giảm bớt tra xét thế tục.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hãn Hải Hộ Thân Bội Tuyết Dạ Ngự Ban","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc bội cổ ôn nhuận trân tàng trong bảo khố hoàng thất Thiên Đấu, lúc nguy cấp tự động kích hoạt một tầng màn nước lam thẫm triệt tiêu một lần trọng kích cường công đồng giai.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Hoàng Thành Kim Giáp Thống Ngự Chiến Sách","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển điều độ ngàn quân xung phong của kỵ sĩ đoàn Hoàng gia Thiên Đấu, sau khi nghiên tập, độ ăn ý công thủ tăng vọt khi thống suất đồng bạn hoặc đội cận vệ kết trận tác chiến.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhiều lần ra ngự dược cung đình, bản tin tình báo hoàng gia cùng trà bánh danh quý, khí phái huy hoàng."},{"Tên":"Thiên Đấu Thành · Học viện Hoàng gia Thiên Đấu","部":["Đấu La 1"],"Từ_khoá":["Học viện Hoàng gia Thiên Đấu","Học viện Thiên Đấu","Trường tu luyện nghĩ thái hoàng gia","Giáo Uỷ Hội Thiên Đấu"],"Thưởng_lần_đầu":{"Tên":"Tam Tịch Giáo Uỷ Minh Tưởng Tâm Yếu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bài giảng ngưng thần do ba vị Hồn Đấu La giáo uỷ như Mộng Thần Cơ hợp soạn, giúp Hồn Sư trung giai mài giũa vững vàng độ thuần khiết của hồn lực và giảm bớt sự phù phiếm.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đỉnh Cấp Sơn Thuỷ Nghĩ Thái Tụ Linh Bàn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trận bàn cô đọng linh vận vườn nghĩ thái của học viện hoàng gia, khi ngủ ngoài trời hoặc bế quan bày ra có thể nâng tốc độ hội tụ hồn lực xung quanh ba trượng lên ba mươi phần trăm.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bích Lân Xà Hoàng Trấn Độc Hồn Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng cảm ngộ bản nguyên khống chế độc do khách khanh Độc Đấu La lưu lại ở hậu sơn, ban cho kỳ năng thu phóng sương độc không làm hại bản thân cùng kháng tính trăm độc.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về dược thiện tu luyện quý tộc, cảm ngộ môi trường nghĩ thái cùng đồ phổ hồn thú cao giai, cơ sở vật chất ưu việt."},{"Tên":"Thiên Đấu Thành · Học viện Lam Bá","部":["Đấu La 1"],"Từ_khoá":["Học viện Lam Bá","Học viện Sử Lai Khắc Thiên Đấu","Sử Lai Khắc Thiên Đấu Thành","Học viện Sử Lai Khắc Mới","Khu Viện Liễu Nhị Long"],"Thưởng_lần_đầu":{"Tên":"Xích Long Bạo Nộ Cương Quyền Phổ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tinh yếu quyền pháp áp sát cường công vật lộn của Liễu Nhị Long, ngưng tụ kình lực bạo liệt của ngọn lửa vào thốn kình quyền cước, cận chiến ngạnh kháng uy thế kinh người.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Trận đồ hợp kích Hoàng Kim Thiết Tam Giác","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí đồ vị trí đứng bổ trợ cộng hưởng cho ba người do Ngọc Tiểu Cương suy diễn, phối hợp diễn luyện cùng đồng bạn tin cậy có thể khuếch đại đáng kể uy năng hợp kích hồn kỹ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Xích Diễm Hỏa Long Hữu Tí Chiến Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt cánh tay phải hệ Hỏa Long bốn vạn năm được niêm phong trong nội kho Lam Bá, tăng phúc bộc phát hỏa diễm cùng quyền lực phá phòng; nếu đã có thì chuyển vào túi đồ.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận thang liệu dược dục năng lượng cao, tâm đắc bồi luyện thực chiến cùng mạng lưới nhân mạch bao che khuyết điểm của học viện, nhiệt huyết thuần túy."},{"Tên":"Thiên Đấu Thành · Thiên Đấu Đại Đấu Hồn Trường","部":["Đấu La 1"],"Từ_khoá":["Thiên Đấu Đại Đấu Hồn Trường","Đấu trường dự tuyển Thiên Đấu","Đài Đấu Hồn Trung Tâm Thiên Đấu"],"Thưởng_lần_đầu":{"Tên":"Huy hiệu Hắc Mã Phá Trận Vòng Dự Tuyển","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Huy hiệu vàng kỷ niệm khắc ghi tiếng hò reo trăm trận, đeo khi lên đài luận bàn hoặc tỉ võ công khai nhận tăng phúc nhẹ \"Khí thế như hồng\" trong bảy ngày.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Nhân Đoàn Chiến Phân Tâm Khống Trận Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo điển chiến thuật phục bàn các trận đoàn chiến kinh điển của đại hội tinh anh qua các khóa, sau khi tham ngộ có thể bắt trọn khoảng trống khống chế của kẻ địch trong hỗn chiến nhiều người nhanh như chớp giật.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tử Kim Đấu Hồn Vương Giả Hộ Tâm Giáp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo giáp phần thưởng cấp bậc cao nhất của Thiên Đấu Đại Đấu Hồn Trường, đan dệt từ bách luyện trầm ngân pha trộn tinh kim, có thể triệt tiêu hơn năm phần xung kích sắc bén từ cùng giai.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhiều cơ hội ra thánh dược kim thương cao giai, cuốn hồ sơ tình báo lôi đài cùng cảm ngộ phối hợp đoàn đội, tiếng hoan hô vang trời."},{"Tên":"Thiên Đấu Thành · Thiên Đấu Đấu Giá Trường","部":["Đấu La 1","Đấu La 2"],"Từ_khoá":["Thiên Đấu Đấu Giá Trường","Đại Đấu Giá Trường Thiên Đấu","Nhà đấu giá Thiên Đấu Thành"],"Thưởng_lần_đầu":{"Tên":"Thẻ đấu giá ẩn danh hồng toản quý tân","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tín vật thông hành bao sương đỉnh cấp của Thiên Đấu Đấu Giá Trường, đấu giá kỳ trân được hưởng chiết khấu tiện lợi và được hộ tống rời sân bằng mật đạo tránh bị dòm ngó.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Miêu Nữ Mẫn Công Khinh Linh Hộ Thối","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giáp bảo vệ bắp chân da mềm hệ phong mẫn cao giai tuồn ra từ đấu trường, sau khi đeo bắp chân nhẹ nhàng nhanh nhẹn như én, tiêu hao thể lực khi né tránh đổi hướng liên tục giảm ba phần.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bảo nang trữ vật tơ tuyết tằm ngàn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Túi gấm trữ vật thượng cổ cỡ lớn mười mét khối bất xâm thuỷ hoả, bên trong thiết lập ngăn giữ tươi có thể cất giữ linh thảo tươi sống lâu dài mà không mất dược lực.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ gặp đá lạ đồ cổ, đồ lục giám bảo cùng tiếng gió cầu mua của các đại thế gia, châu ngọc bảo khí."},{"Tên":"Thất Bảo Sơn · Thất Bảo Lưu Ly Tông","部":["Đấu La 1"],"Từ_khoá":["Thất Bảo Lưu Ly Tông","Thất Bảo Sơn","Lâu đài Thất Bảo Lưu Ly","Kiếm Cốt Hộ Tông Đường"],"Thưởng_lần_đầu":{"Tên":"Phân Tâm Khống Chế Tam Khiếu Quyết","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phần nhập môn bí mật bất truyền của Thất Bảo Lưu Ly Tông, tu tập có thể tăng mạnh độ chuẩn xác khi một lòng làm nhiều việc, điều khiển đồng bộ hồn kỹ ám khí không hề rối loạn.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bùa hộ mệnh chiết ảnh không gian Cổ Dung","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bùa ngọc đen được Cốt Đấu La rót vào một luồng cốt lực phòng ngự không gian, khi gặp phải đòn tấn công khóa định chí mạng có thể tự động bẻ cong không gian dịch chuyển đi nửa trượng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Kiếm thiếp Thất Sát Phá Không Trần Tâm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kiếm thiếp thanh ngọc lưu dấu kiếm khí đỉnh phong của Kiếm Đấu La Trần Tâm, tham ngộ có thể đắc được kiếm ý phá giáp sắc bén vô song và tăng mạnh phong mang tinh thần.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhiều cơ hội ra thủy tinh giám bảo thượng hạng, đan hoàn tăng phúc hồi phục cùng nhân tình thông hành thương minh, giàu có tột bậc."},{"Tên":"Thiên Đấu Thành · Đường Môn Tổng Phủ","部":["Đấu La 1"],"Từ_khoá":["Đường Môn","Thiên Đấu Đường Môn","Đường Môn Tổng Phủ","Đường Môn Ngũ Đường","Lực Đường Công Phường"],"Thưởng_lần_đầu":{"Tên":"Vòng tay cơ quan Hàm Sa Xạ Ảnh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cơ quan tụ tiễn do Lực Đường Đường Môn tinh chế, nâng tay tức khắc bắn ra mười hai mũi kim thép tẩm độc dược, tập kích phá phòng trong vòng ba mươi bước khiến địch trở tay không kịp.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quỷ Ảnh Mê Tung Huyền Thiên Bộ Phổ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí tịch thân pháp cốt lõi của nội môn Đường Môn, dẫm đạp phương vị huyền ảo né tránh chuyển dời, giữa vòng vây hỗn chiến tựa cá lượn thoát thân chẳng mảy may xây xát.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Đôi cầu Tử Mẫu Truy Hồn Đoạt Mệnh Đảm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cặp cầu sắt ám khí tuyệt mệnh do Dược Đường và Lực Đường hợp đúc, va chạm nổ tung hóa thành sương độc cùng kim thần hoá cốt, đủ sức gây trọng thương cho cường địch cao hơn một giai.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra đồ bổ sung ám khí thép tinh, thuốc giải độc Dược Đường cùng dầu bảo dưỡng cơ quan, nghiêm ngặt tinh xảo."},{"Tên":"Chân Long Sơn Mạch · Lam Điện Bá Vương Long Gia Tộc","部":["Đấu La 1","Đấu La 3"],"Từ_khoá":["Gia tộc Lam Điện Bá Vương Long","Chân Long Sơn Mạch","Lam Điện Gia Tộc","Lôi Đình Thúy Thể Nhai"],"Thưởng_lần_đầu":{"Tên":"Thang dẫn lôi tôi xương tráng huyết","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bí dược do Lam Điện thế gia cung cấp cho đệ tử uống trước khi leo nhai đá lôi đình, uống vào tăng mạnh kháng tính tê liệt lôi điện cùng lực đạo khí huyết dâng trào.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bí quyển Long hóa Chân Long Lôi Đình","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép cổ pháp ngưng tụ lôi đình chi lực vào tứ chi bách hài để hóa vảy cục bộ, khi thi triển chiêu thức cường công kèm theo kình lực xé rách cuồng bạo của thiên lôi.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Lam Điện Bá Vương Tả Thối Tàn Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái Lôi Long bốn vạn năm ngàn năm được cung phụng trong tông từ Chân Long, trao cho tốc độ bộc phát cực nhanh của lôi quang nháy mắt; nếu vị trí đã chiếm thì chuyển vào túi đồ.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về khoáng thạch lôi minh, thể ngộ chiến ý ngạo cốt Chân Long cùng linh dược cường thể, cương mãnh bá liệt."},{"Tên":"Long Hưng Thành · Nơi Cư Trú Ba Tộc Đơn Thuộc Tính","部":["Đấu La 1"],"Từ_khoá":["Long Hưng Thành","Đơn Thuộc Tính Tứ Tông Tộc","Ngự Chi Nhất Tộc","Mẫn Chi Nhất Tộc","Phá Chi Nhất Tộc"],"Thưởng_lần_đầu":{"Tên":"Khiên Thuẫn Cự Tê Bản Giáp Ngự Tộc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khiên sắt phòng thân gấp khúc hạng nặng do Ngự Chi Nhất Tộc chế tạo, cắm rễ trên mặt đất có thể ngạnh kháng oanh kích cuồng bạo của cường công cùng mưa tên dày đặc, thủ ngự vững chắc.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tiêm Vĩ Vũ Yến Xích Hầu Quyết Mẫn Tộc","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thuật trinh sát vạn dặm cùng mượn gió liễm tức của nhất mạch Bạch Hạc, nhìn xa từ trên cao cùng tốc độ hành quân gấp đường dài tăng ba phần lại cực kỳ tiết kiệm hồn lực.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Phá Hồn Thương Ý Và Cửu Phẩm Dược Điển","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chân ý ngưng lực đầu thương lấy điểm phá diện cùng thủ trát phối độc bách thảo của nhất mạch Dương Vô Địch, xuyên thấu tấn công cùng tạo nghệ y độc đều tiến bộ vượt bậc.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra vật liệu kiên cố dùng trong xây dựng, bột thuốc bách thảo cùng tâm đắc mài giũa cực hạn đơn thuộc tính, chuyên tinh thuần túy."},{"Tên":"Nguyên Tố Thành · Học Viện Sí Hỏa","部":["Đấu La 1"],"Từ_khoá":["Học Viện Sí Hỏa","Nguyên Tố Thành","Núi lửa phỏng sinh Sí Hỏa"],"Thưởng_lần_đầu":{"Tên":"Tâm đắc Kháng Cự Hỏa Hoàn của Hỏa Vũ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn tinh xảo nén kình lực lửa nhu hoà tức khắc đánh bật đối thủ áp sát đột kích, không gây tổn thương mà chiếm trọn tiên cơ, đặc biệt hữu dụng để phòng thích khách.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh thạch tôi lửa xích viêm địa tâm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể lửa rực cháy thu thập từ miệng núi lửa phỏng sinh, Hồn Sư thuộc tính hoả hấp thu có thể tinh lọc độ nóng ngọn lửa, cũng có thể dùng cho rèn đúc nung chảy kỳ kim.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Dung Hoàn Bộc Viêm Ngưng Lực Bí Thuật","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp bí truyền của Học viện Xích Hoả giúp xếp chồng hoả kình từ nhiều hồn hoàn vào một đòn đánh, bộc phát sóng xung kích mặt trời rực trắng chói loà, kẻ địch cùng giai đối diện trực diện khó lòng cản nổi.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh dễ ra linh than thuộc tính hoả, Khu Hàn Liệt Dương Đan cùng thể ngộ khống chế nhiệt độ hệ hoả cuồng mãnh, rực cháy phóng khoáng."},{"Tên":"Nguyên Tố Thành · Học Viện Thiên Thuỷ","部":["Đấu La 1"],"Từ_khoá":["Học Viện Thiên Thuỷ","Thiên Thuỷ Thành","Cực Hàn Thuỷ Tạ"],"Thưởng_lần_đầu":{"Tên":"Băng Phong Ngưng Thuỷ Ti Hoa Bộ Phổ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thân pháp thướt tha của nhất mạch Thuỷ Băng Nhi mượn lớp sương mỏng trên mặt đất để trượt và triệt lực, di chuyển trên địa hình băng thuỷ tốc độ tăng gấp bội mà tư thế lại tao nhã, không để lộ sơ hở.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Huyền Băng Ngưng Lộ Hộ Tâm Kính","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ tâm bảo kính điêu khắc từ vạn niên hàn đàm ngọc tuỷ, áp sát thân mình mang lại cảm giác thanh mát an thần, khi chịu đòn tấn công bộc liệt hệ hoả sẽ tự động nổ tung sương băng hoá giải sát thương.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cực Hàn Băng Hoàng Lẫm Đông Tàn Vực","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản rập tàn khuyết cảnh giới băng tuyết cực hạn do các đời thiên kiêu Thiên Thuỷ cùng tham ngộ, có thể ngưng tụ thành lĩnh vực phôi thai băng sương gây giảm tốc trì trệ, năng lực khống chế chiến trường cực mạnh.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh dễ nhận Hàn Tuyền Băng Liên, Nhuận Phù Thanh Tâm Lộ cùng tâm đắc thuỷ chiến lấy nhu thắng cương, thanh lãnh nhã nhặn."},{"Tên":"Nguyên Tố Thành · Học Viện Lôi Đình","部":["Đấu La 1"],"Từ_khoá":["Học Viện Lôi Đình","Tử Lôi Nghĩ Thái Lâm","Thiên Đấu Học Viện Lôi Đình"],"Thưởng_lần_đầu":{"Tên":"Điện Võng Giao Chi Khống Trường Trận Đồ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Sơ đồ chiến thuật dùng lưới lôi điện phong toả di chuyển kinh điển trong đoàn chiến của Học viện Lôi Đình, học được sẽ tăng mạnh tỷ lệ phong toả chuẩn xác của hồn kỹ lôi điện tầm xa.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiên Tâm Lôi Thạch Súc Năng Hộ Uyển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ cổ tay bằng đồng tím tích trữ ba đạo sét giáng cuồng bạo, khoảnh khắc cận chiến va chạm sẽ phóng điện mạnh làm tê liệt đối thủ nửa nhịp thở, ngắt đứt chuỗi chiêu thức của đối phương.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cửu Tiêu Dẫn Lôi Tuý Thần Pháp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật hung hiểm mượn tia điện nhỏ kích thích sự linh hoạt của vùng não, sau khi cải tiến trở nên tuyệt đối an toàn, tăng đáng kể phản xạ tinh thần và tốc độ ra đòn.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh thường ra lõi gỗ sét đánh, cao dán kháng tê liệt cùng thể ngộ tấn công thần tốc tựa sét, ánh điện lấp loá."},{"Tên":"Nguyên Tố Thành · Học Viện Thần Phong","部":["Đấu La 1"],"Từ_khoá":["Học Viện Thần Phong","Cự Phong Hạp Cốc","Phân Khu Phong Tiếu Thiên"],"Thưởng_lần_đầu":{"Tên":"Tật Phong Song Dực Tạ Thế Hoạt Tường Y","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Kình trang dưới nách gắn da nhẹ của ma thú hệ phong, nhảy từ trên cao xuống có thể nương gió lượn xa trăm trượng, nâng cao đáng kể cơ động trên không và khả năng rút lui.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tự Sáng Tật Phong Liên Trảm Tam Thập Lục Thức","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tâm pháp hồn kỹ tự sáng mượn lực ly tâm khi xoay tròn tốc độ cao để xếp chồng từng tầng uy lực chém, càng xoay càng nhanh, vài đòn chém cuối cùng uy lực kinh người.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thanh Lam Cự Phong Hữu Thối Hồn Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân phải hệ phong bốn vạn năm được Học viện Thần Phong bí mật cất giữ, ban cho khả năng ngự phong bay lượn và đột kích cực nhanh; nếu đã có thì chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh hay ra đan dược nhẹ thân, phong tiêu trắc cự nghi cùng kỹ xảo du đấu không chiến, đi đến như gió."},{"Tên":"Tượng Giáp Thành · Tượng Giáp Tông","部":["Đấu La 1"],"Từ_khoá":["Tượng Giáp Tông","Tượng Giáp Thành","Kim Cương Manh Mã Tông","Khu Đóng Quân Hô Diên Chấn"],"Thưởng_lần_đầu":{"Tên":"Manh Mã Thiên Quân Trọng Giáp Phiến","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tấm lót ngực thiết giáp trầm thiết bách luyện quy chuẩn của Tượng Giáp Tông, trọng lượng cực nặng nhưng hiệu quả chống đỡ đòn đập búa tạ và vũ khí cùn vượt trội, thích hợp cho tướng đỡ đòn hàng trước.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hoành Luyện Thiết Bố Bì Mô Công","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Công pháp phòng ngự dồn khí huyết hồn lực xuống bề mặt da thịt hoá thành lớp màng sừng cứng cáp, chịu đòn chém thông thường cùng giai chỉ để lại vệt trắng.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Kim Cương Manh Mã Hám Địa Đầu Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt đầu phòng ngự hệ thổ ba vạn tám ngàn năm, miễn nhiễm phần lớn choáng váng do chấn động não và kèm theo kình lực cụng đầu lở núi; nếu đã có thì chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh thiên về thịt khô cường cốt, phụ kiện khiên hạng nặng cùng tâm đắc phát lực húc đầu trực diện, thế lớn lực nặng."},{"Tên":"Thiên Đấu Cảnh · Học Viện Thực Vật","部":["Đấu La 1"],"Từ_khoá":["Học Viện Thực Vật","Bách Huỷ Nghĩ Thái Viên","Thiên Đấu Học Viện Thực Vật"],"Thưởng_lần_đầu":{"Tên":"Triền Nhiễu Kinh Cức Thôi Sinh Dược Phấn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Rắc lên bãi cỏ có thể khiến cỏ dại và dây leo tầm thường lập tức phát triển điên cuồng trói chặt hai chân quân truy đuổi trong ba nhịp thở, rất hữu dụng khi dây dưa trong rừng rậm hoặc chặn hậu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bách Hoa Thanh Lộ Hồi Nguyên Mật","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cam lộ bình ngọc được ủ từ mật sớm của trăm loại linh hoa, ngậm một giọt là có thể hồi phục hai phần hồn lực một cách êm dịu và thanh trừ chướng độc ở khoang mũi miệng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Vạn Mộc Cộng Sinh Hợp Trận Tâm Pháp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn kết nối khí tức của Hồn Sư hệ thực vật và hệ khống chế nhờ địa lợi hoa cỏ, khi tác chiến ở vùng rừng cây độ bền bỉ khống chế và phạm vi sẽ tăng ba phần.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh thường ra hạt giống hoa cỏ, phân linh bón đất cùng cảm ngộ thao túng tinh tế hồn kỹ thực vật, hương hoa thơm ngát tay áo."},{"Tên":"Barack · Học Viện Thương Huy","部":["Đấu La 1"],"Từ_khoá":["Học Viện Thương Huy","Barack Học Viện Thương Huy","Bảo Thạch Huyễn Cảnh Trường"],"Thưởng_lần_đầu":{"Tên":"Thất Thải Lăng Kính Chiết Xạ Mê Bàn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Mâm tròn mang theo người lợi dụng ánh sáng mặt trời khúc xạ tạo ra ánh sáng chói mắt và ảo ảnh vị trí giả, có thể tạm thời quấy nhiễu tầm ngắm của xạ thủ tầm xa.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phá Trừ Thất Tu La Huyễn Chướng Lục","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chuyên khảo đối sách phân tích sơ hở của huyễn cảnh dung hợp thuộc loại đá quý tinh thần, sau khi tham ngộ sẽ nâng cao đáng kể độ tỉnh táo tinh thần khi đối mặt với ảo tượng mê vụ.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tàn Tổn Ngưng Thần Bảo Thạch Đầu Cô","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Vòng bạc cẩn ba viên ngưng thần huyễn tinh trăm năm, rót hồn lực vào có thể thi triển một lần xung kích tinh thần hoảng hốt tầng nông, làm rối loạn bước chân đối thủ.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ngày điểm danh dễ nhận tinh thể sắc màu, hương xông an thần cùng ghi chép bài học phòng ngừa ám toán, quang ảnh mê ly."},{"Tên":"Silves · Hoàng Gia Liệp Trường","部":["Đấu La 1"],"Từ_khoá":["Silves","Hoàng Gia Liệp Trường","Vương Quốc Silves","Tấn Cấp Tái Liệp Trường"],"Thưởng_lần_đầu":{"Tên":"Xa Luân Liên Chiến Hồi Khí Tán","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bột đan dược hồi khí tức thì được bào chế riêng cho chuỗi xa luân chiến mười bốn ngày ở vòng đấu cá nhân, bước xuống sàn đấu uống vào có thể đẩy nhanh tốc độ bình ổn kinh mạch để chuẩn bị cho trận tiếp theo.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hoàng Gia Cấm Vệ Hợp Vi Trận Thương Quyết","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp phối hợp chiến thương vây săn hồn thú cao giai của Kỵ sĩ đoàn Hoàng gia Silves, đòn đâm bằng binh khí dài hiểm hóc tàn nhẫn, rất giỏi phong toả góc né tránh của đối thủ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Liệp Trường Vương Giả Kim Tung Sư Tâm Tuỷ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khí huyết tinh tuỷ do bá chủ vùng sâu Hoàng Gia Liệp Trường lưu lại, sau khi luyện hoá sẽ ban cho tiếng sư tử gầm uy mãnh đầy uy hiếp cùng thể phách bộc phát cường hoành.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được thịt khô quân đội, dầu lau trường thương và tâm đắc đấu trí tâm lý võ đài một chọi một."},{"Tên":"Vương quốc Haagen-Dazs·Vương đô","部":["Đấu La 1"],"Từ_khoá":["Vương quốc Haagen-Dazs","Vương đô Haagen-Dazs","Phiên quốc Bắc cảnh Thiên Đấu"],"Thưởng_lần_đầu":{"Tên":"Áo choàng lông chồn tuyết Bắc cảnh ngự hàn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng nhẹ ấm may từ da mềm hàn thú phương bắc, đội gió tuyết lên đường không dính một giọt nước và mảy may không cản trở hai tay thi triển hồn kỹ binh khí.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bình rượu mạnh ấm mạch băng nguyên","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Rượu thuốc trăm năm đặc chế của vương thất Haagen-Dazs, giữa giá rét uống một ngụm nhiệt huyết sôi trào, xua tan đóng băng trì hoãn trong thời gian ngắn và tăng nhẹ dũng khí.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Hộp khoáng thạch kim loại hiếm mậu dịch biên cảnh Cực Bắc","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộp quặng thô bí ngân cùng hàn thiết tinh tuôn ra từ khoáng mạch tuyết sơn Bắc cảnh, là nguyên liệu thượng thặng để rèn binh khí lạnh hệ băng và ám khí tinh vi.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được da lông Bắc cảnh, cao chống cóng và tin đồn thương mại của quý tộc phiên quốc, gió lạnh thấu xương."},{"Tên":"Thành Tinh La·Hoàng cung Tinh La","部":["Đấu La 1","Đấu La 2"],"Từ_khoá":["Hoàng cung Tinh La","Hoàng thành Tinh La","Thành Tinh La","Hoàng cung Đới gia"],"Thưởng_lần_đầu":{"Tên":"Chiến cổ phổ Phá Quân Thiết Vệ Bạch Hổ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tiết tấu thiết huyết gõ trống trợ uy của cấm quân Tinh La, dung nhập tiếng hô phát lực có thể tăng thêm hai phần cương mãnh chấn động cho hồn kỹ cường công cận chiến.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bùa hộ mệnh Kim Cương Trấn Quốc Tinh La","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc phù kim hổ do các phụng sự hoàng thất liên thủ gia trì, khi chịu trọng kích chí mạng hoá thành bóng hổ kim quang gánh đỡ một lần, bảo vệ tâm mạch không vỡ vụn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Huyết ấn cuồng chiến Tà Mâu Thánh Vương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký chiến ý sát phạt lắng đọng của các đời tiên tổ Bạch Hổ tại từ đường hoàng thất Tinh La, sau khi kích phát sẽ khiến sức mạnh, song phòng cùng khí thế hung hãn tăng vọt toàn diện.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về binh giáp hạng nặng, tín vật hổ phù quân công và lĩnh ngộ tranh phong thiết huyết, túc sát uy nghiêm."},{"Tên":"Thành Tinh La·U Minh Công Tước Phủ","部":["Đấu La 1"],"Từ_khoá":["U Minh Công Tước Phủ","U Minh Chu gia","Phủ đệ Chu gia Tinh La"],"Thưởng_lần_đầu":{"Tên":"Vuốt mèo vô thanh U Minh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ám nhận vuốt ngắn bằng ô kim ôm sát đường cong mười ngón, tôi dịch thuốc tê liệt nhẹ, tập kích áp sát trong đêm tối lẫn đỡ kiếm sắc đều tuyệt vời.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ảnh phân thân thuấn kích thích sát lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí kíp đột kích góc chết do các đời tử sĩ mẫn công của U Minh Chu gia tôi luyện, ra chiêu tàn nhẫn quyết đoán, một đòn không trúng lập tức trốn xa trăm trượng.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Ngọc bội âm dương cộng minh U Minh Bạch Hổ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Song ngư bội đen trắng do hai nhà Chu Đới nhiều đời thông hôn uẩn dưỡng, chia nhau đeo cùng bạn bè có thể kéo tăng mạnh độ phối hợp và uy lực của võ hồn dung hợp kỹ.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được giày mềm dạ hành, bột hương liễm tức và kỹ xảo trinh sát của ám vệ thế gia, u lãnh nhanh nhẹn."},{"Tên":"Thành Tinh La·Học viện Hoàng gia Tinh La","部":["Đấu La 1","Đấu La 2"],"Từ_khoá":["Học viện Hoàng gia Tinh La","Học viện Quốc gia Tinh La","Học viện Đệ Nhất Tinh La"],"Thưởng_lần_đầu":{"Tên":"Bài tập rèn cốt ngũ cầm thiết huyết quân đội","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thuật luyện thể cương mãnh bắt buộc trong bài tập buổi sáng hàng ngày của Học viện Hoàng gia Tinh La, tập luyện lâu dài giúp gân cốt rắn chắc dẻo dai, chịu đòn bền bỉ.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dược tế phá chướng xung phong trọng giáp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thức uống bộc phát ngắn hạn do dược sư quân phương đặc chế, sau khi uống trong mười nhịp thở miễn nhiễm khống chế đầm lầy giảm tốc thông thường, cưỡng chế xông phá phòng tuyến.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thương vinh dự thủ tịch Thiết Huyết Chiến Viện","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trọng thương phá giáp đúc từ bách luyện hàn thiết hoà lẫn long tu kim, nặng trịch sắc bén, khi múa mang theo tiếng rít xé gió xé toạc hồn lực hộ thể.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được viên tiếp tế quân dụng, bản đồ diễn tập sa bàn và cảm ngộ đối luyện cường công trường phái cứng rắn, thượng võ dũng mãnh."},{"Tên":"Võ Hồn Thành·Quảng trường chung kết Đại tái Tinh Anh","部":["Đấu La 1"],"Từ_khoá":["Võ Hồn Thành","Đại tái Tinh Anh Hồn Sư","Đại tái Tinh Anh","Quảng trường Giáo Hoàng Sơn","Võ đài chung kết"],"Thưởng_lần_đầu":{"Tên":"Bản ghi quan chiến phá chiêu Thế Hệ Hoàng Kim","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tập sách ghi chép chi tiết chiến kỹ sở trường và nhược điểm của hơn ba mươi đội mạnh trong trận chung kết Võ Hồn Thành, khi đối đầu với Hồn Sư các môn phái đều có bài bản để theo.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp uẩn dưỡng cộng minh tam cốt quán quân","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộp ngọc linh tử đàn phỏng theo hộp đựng hồn cốt quán quân của Võ Hồn Điện, cất giữ hồn cốt hoặc tiên thảo có thể khoá chặt linh khí không thất thoát và tăng nhẹ độ khế hợp.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Đạo tâm ấn vô uý đỉnh phong nhất chiến","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tâm ấn vô uý ngưng tụ khi tuốt kiếm tranh phong dưới uy áp vạn người của Giáo Hoàng Điện, độ kiên cố của thức hải tăng mạnh, trực diện uy áp Phong Hào không hề khiếp sợ.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được thánh dược trị thương cao giai, binh khí danh tượng Võ Hồn Thành và kiến văn về thịnh cảnh đại tái, phong vân tế hội."},{"Tên":"Sát Lục Chi Đô·Địa Ngục Lộ","部":["Đấu La 1"],"Từ_khoá":["Địa Ngục Lộ","Địa Ngục Lộ Sát Lục","Hang Dơi Đỏ Máu","Đường hẹp Hoàng Tuyền"],"Thưởng_lần_đầu":{"Tên":"Âm ba định vị quyết Ám Kim Bức Vương","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ hồi thanh định vị tham ngộ tại đường hẹp địa ngục tối đen như mực, không sợ sương mù đen mù lòa, đường bay của ám khí trong vòng mười trượng hiện rõ từng ly từng tí.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hoả tinh nội đan Thập Thủ Liệt Dương Xà","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng tinh tuý nội đan chí dương lưu lại từ dị thú hồng hoang, sau khi luyện hoá triệt để bách độc hàn chướng bất xâm, đồng thời ban cho thể phách liệt dương thiêu độc.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Tu La Huyết Dực Cốt Sát Thần Phá Ngục","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cốt vận cánh lưng ngoại phụ lột xác từ việc hấp thu tinh hoa vạn năm của huyết trì Địa Ngục Lộ, khi xoè cánh máu tốc độ không chiến và lực uy hiếp sát khí đứng đầu cùng giai.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về viên thanh tâm khống sát, phi trảo phá chướng và cảm ngộ mài giũa tâm tính độc hành nơi tuyệt cảnh, cửu tử nhất sinh."},{"Tên":"Bờ Tây·Thành Hãn Hải","部":["Đấu La 1"],"Từ_khoá":["Thành Hãn Hải","Thành Hãn Hải Bờ Tây","Đại Đấu Hồn Trường Hãn Hải","Xưởng đóng tàu Hãn Hải"],"Thưởng_lần_đầu":{"Tên":"Ốc biển thở tị thuỷ viễn dương","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Ốc biển kỳ dị thường được Hải Hồn Sư dùng, ngậm trong miệng có thể tự do lấy hơi dưới nước sâu suốt một canh giờ, đồ tất yếu cho người mới ra biển.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp hải đồ tinh chế xưởng đóng tàu Hãn Hải","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hải đồ da cừu vẽ toạ độ bãi đá ngầm, hải lưu và đảo hoang tiếp tế ở Tây Hải, viễn hành tránh né hải thú xoáy nước vừa an toàn vừa tiết kiệm thời gian.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Tượng mũi tàu sinh cơ Trầm Ngân Biển Sâu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tượng hộ thuyền khảm hải hồn tinh thạch, đặt ở mũi thuyền hoặc hành trang có thể an phủ hải hồn thú trung - sơ giai giảm thiểu tấn công thuyền, thuỷ chiến hồi khí nhanh hơn.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra trân châu hải sản, thuốc chống say sóng cùng tin đồn thuỷ chiến của Hồn Sư biển, gió biển mằn mặn."},{"Tên":"Đảo Tử Trân Châu","部":["Đấu La 1"],"Từ_khoá":["Đảo Tử Trân Châu","Đoàn hải tặc Tử Trân Châu","Đảo hải tặc cư trú"],"Thưởng_lần_đầu":{"Tên":"Phổ chém nhanh giáp thuyền bằng loan đao hải tặc","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Khoái đao thuật boong tàu trơn trượt mà đoàn hải tặc Tử Trân Châu dựa vào để hoành hành Tây Hải, chiêu thức xảo quyệt cay độc, cận chiến đoản đả cực kỳ hung hiểm.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Túi bách bảo kim tệ Vịnh Tàng Bảo","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Túi Kim hồn tệ và bảo thạch Nam Dương nặng trịch do hải tặc cướp bóc tích luỹ, làm phong phú lộ phí, mua sắm ở chợ đen ven biển cực kỳ tiện lợi.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ống thổi phi tiêu gây tê hải xà biển sâu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ống thổi phi tiêu bằng trúc bí mật tẩm độc tố thần kinh hải xà vạn năm, thuỷ lục đều có thể phát động tức thì, chỉ cần sượt qua da là có thể khiến kẻ cùng giai nửa người rã rời.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh đa phần ra rượu rum dừa nhiệt đới, kính viễn vọng hàng hải cùng tin tức hải trình bí mật trên biển, sảng khoái giang hồ."},{"Tên":"Hải vực Ma Kình","部":["Đấu La 1"],"Từ_khoá":["Hải vực Ma Kình","Lãnh địa Thâm Hải Ma Kình","Biển Tuyệt Mệnh Ma Kình"],"Thưởng_lần_đầu":{"Tên":"Phương pháp rèn hồn kháng áp sóng cuộn sấm gầm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp khổ tu trực diện sóng thần đất trời cùng uy áp bá chủ để tôi luyện thần hồn, tính dẻo dai kháng áp của tinh thần chi hải tăng vọt, không sợ thiên uy lôi bạo.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giáp gân rồng tử tinh Ma Kình vạn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Giáp trong tử tinh luyện chế từ cân mạc cự thú chìm dưới đáy hải vực Ma Kình, kháng búa đập vật lý và giảm thương tổn nguyên tố lôi thuỷ lên tới hơn bốn phần mười.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn kình thôn bá hải chín mươi chín vạn năm","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí ấn thiên phú nhận được khi lĩnh ngộ khí phách nuốt nhả đại dương của bá chủ biển sâu cấp chuẩn thần, uy năng thuỷ chiến cùng bộc phát khí huyết đạt đến đỉnh cao nhân gian.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ngẫu nhiên nhận được lôi tinh biển sâu, cao mỡ cá voi vạn năm cùng thể ngộ phá vỡ giới hạn nơi lằn ranh sinh tử, hung hiểm ngút trời."},{"Tên":"Hải Thần Đảo · Bậc thang Hải Thần Chi Quang","部":["Đấu La 1"],"Từ_khoá":["Bậc thang Hải Thần Chi Quang","Bậc đá Hải Thần Sơn","Một ngàn lẻ một bậc đá","Bậc thang cấm địa"],"Thưởng_lần_đầu":{"Tên":"Bộ quyết kháng áp nhảy ba bước","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bộ pháp dỡ áp lực mượn lực nhảy vọt dưới thần thánh uy áp tăng dần từng tầng, khi đối mặt trọng lực trường cùng phong hào lĩnh vực áp chế vẫn hành động tự nhiên.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ánh vàng tôi cốt ba trăm ba mươi ba bậc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Nền tảng thuần tuý thu được nhờ kim quang phản xạ từ bậc đá tẩy luyện trăm xương khắp người, nâng cao đáng kể giới hạn an toàn khi hấp thu hồn hoàn và ngưng tụ hồn hạch trong tương lai.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Nhất niệm thông đạt Hải Thần Cửu Khảo vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ hải thần thánh huy quán đỉnh dẫn động khi bước lên bậc đá tầng cao, khiến tinh thần lực cùng độ thân hoà thuỷ quang có bước nhảy vọt về chất, tuân thủ nghiêm ngặt giới hạn đẳng giai.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được thánh thuỷ Hải Mã, lộ hồi khí kháng áp bậc đá cùng tâm đắc ép kiệt tiềm năng tới cực hạn, từng bước lên trời."},{"Tên":"Hải Thần Đảo · Hoàn Hình Hải và Thất Thánh Trụ","部":["Đấu La 1"],"Từ_khoá":["Hoàn Hình Hải","Thất Thánh Trụ","Hải Mã Thánh Trụ","Hải vực Ma Hồn Đại Bạch Sa","Thành Thánh Trụ"],"Thưởng_lần_đầu":{"Tên":"Quyết bơi rẽ sóng Ma Hồn Bạch Sa","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thân pháp đột kích dưới nước lĩnh ngộ từ việc quan sát đàn cá mập hộ đảo lướt sóng tốc độ cao, chuyển hướng xung kích trong nước nhanh như sấm sét, không chút sợ hãi dòng chảy ngầm và xoáy nước.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phổ sáo đọc tâm hoặc thần Hải Ma Nữ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí khúc thuỷ ba thanh âm thuộc nhất mạch Hải Nữ Đấu La của Thất Thánh Trụ, thổi sáo có thể dò thấu xu hướng chiến ý nông cạn của đối thủ và làm rối loạn độ chuẩn xác khi thi triển kỹ năng.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Lệnh thủ hộ cộng hưởng hải hồn Thất Thánh Trụ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc lệnh xanh biếc khắc hoa văn bảy toà thánh trụ, kích hoạt khi ở gần biển hoặc thuỷ chiến có thể gọi ra hộ thuẫn bảy tầng sóng biển và tăng tốc hồi phục hồn lực đáng kể.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được hải hồn quả, linh châu đặc sản thành Thánh Trụ cùng chiến thuật đột phá hải chiến, biển xanh trong vắt."},{"Tên":"Lạc Nhật Sâm Lâm · Ngoại vi Bích Lân độc trận","部":["Đấu La 1","Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Lạc Nhật Sâm Lâm","Bích Lân Thất Tuyệt Hoa trận","Thung lũng độc chướng Lạc Nhật","Ngoại vi Lạc Nhật"],"Thưởng_lần_đầu":{"Tên":"Hộp thanh lương hoàn bế khí tích chướng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Viên linh dược bạc hà chuyên khắc chế sương độc bảy màu của Lạc Nhật Sâm Lâm, ngậm một viên có thể nín thở đi qua rừng chướng khí kịch độc suốt hai canh giờ mà không hề hấn gì.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộ thủ dẫn độc Bích Lân tử mẫu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ thủ kỳ xảo có thể tụ độc chướng cỏ cây trôi nổi trong không khí vào mép bàn tay rồi phóng ra thành phi tiêu độc, lấy độc trị độc không làm ô nhiễm tạng phủ bản thân.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Quyển phân biệt bách thảo Huyền Thiên Dược Điển","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bổ thiên quý giá ghi chép tập tính nhận biết tiên phẩm cùng linh thực mười vạn năm của tiên tổ thượng cổ, hái thuốc luyện đan cùng câu thông linh thực đạt hiệu quả gấp bội.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh đa phần ra linh thảo hệ độc, túi độc rắn rết cùng kinh nghiệm phòng độc sinh tồn trong rừng rậm, u ám quỷ quyệt."},{"Tên":"Thành Sử Lai Khắc · Quảng trường tân sinh Ngoại viện","部":["Đấu La 2"],"Từ_khoá":["Ngoại viện Sử Lai Khắc","Quảng trường tân sinh","Quầy cá nướng Đông Môn Sử Lai Khắc","Khu Đấu Hồn Ngoại viện"],"Thưởng_lần_đầu":{"Tên":"Công thức cá nướng linh hương bí chế của Vũ Hạo","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Bí phương cá thanh ngư nướng than hoa cùng gói hương liệu làm mưa làm gió trong ngoài cổng trường, tự tay nướng hương thơm bốn phía, cực dễ kết giao với các tiền bối thiên kiêu sành ăn.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kỷ lục đặc huấn đào thải thiết huyết của Chu Y","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Giáo án thể năng cực hạn cùng phối hợp ba người ép kiệt tiềm năng của nghiêm sư Ngoại viện, học tập sẽ nhận được trạng thái “Kích phát tiềm năng” trong bảy ngày, tu luyện tăng tốc.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Hồn cốt chân trái ngàn năm quán quân Tân sinh đại bỉ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái mẫn công cực phẩm ba ngàn năm do bảo khố Ngoại viện khen thưởng cho thủ khoa, tăng rõ rệt khả năng bật nhảy né tránh; nếu vị trí đã bị chiếm thì chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được huy hiệu đồng phục trắng vàng, canh đại bổ nhà ăn cùng tâm đắc luận bàn của bạn học thiếu niên, tràn đầy sức sống."},{"Tên":"Thành Sử Lai Khắc · Khu thí nghiệm Hệ Hồn Đạo","部":["Đấu La 2"],"Từ_khoá":["Khu thí nghiệm Hệ Hồn Đạo","Hệ Hồn Đạo Sử Lai Khắc","Phòng thí nghiệm Phàm Vũ","Bãi bắn thử định trang"],"Thưởng_lần_đầu":{"Tên":"Song phát đạn pháo hồn đạo định trang cấp bốn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đạn pháo định trang nổ mạnh tinh chế của Hệ Hồn Đạo Sử Lai Khắc kèm ống phóng xách tay, bắn ra trong tao ngộ chiến trung - sơ giai đủ sức xoay chuyển cục diện trong chớp mắt.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tập bản vẽ khắc cốt lõi Đơn Binh Cực Hạn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Đồ phổ phối trang nhất thể hoá công kích, phòng ngự, phi hành do Phàm Vũ và Hoà Thái Đầu chỉnh lý, nghiên cứu học tập có thể nâng cao đáng kể cấp bậc nghề phụ hồn đạo sư.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Tinh thạch dưỡng linh đao khắc Sinh Linh Thủ Vọng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đá mài dao điêu khắc dính nhiễm khí tức sinh mệnh ôn hoà của Sinh Linh Chi Kim, mài giũa khí vật mang theo bên người có thể ban cho một tia linh tính tự lành và củng cố tinh thần lực.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được thỏi kim loại hiếm, vỏ đạn định trang thử nghiệm và lĩnh ngộ vi thao pháp trận trung tâm, tiếng nổ vang rền không dứt."},{"Tên":"Thành Sử Lai Khắc · Hồ Hải Thần (Hải Thần Duyên)","部":["Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Hải Thần Hồ","Hải Thần Duyên","Đại hội xem mắt Hải Thần Duyên","Hoa súng hồ Hải Thần"],"Thưởng_lần_đầu":{"Tên":"Hải Thần Duyên Thuỵ Liên Đạp Ba Bộ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thân pháp trên mặt nước tinh diệu mượn lực điểm nhẹ trên lá nổi, chỉ tiêu hao hồn lực yếu ớt là có thể đạp nước chạy băng băng như trên đất bằng, tiêu sái linh động.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hạo Đông Tam Tuyệt Đồng Tâm Cộng Chấn Phổ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn hợp kích tâm ý tương thông lưu truyền thành giai thoại bên hồ Hải Thần, khi kề vai cùng tri kỷ hoặc cộng sự sinh tử thì cộng hưởng tinh thần và hồn lực tăng gấp bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hoàng Kim Thụ Ảnh Hồ Tâm Tứ Phúc Lộ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ lộ ngưng tụ từ nước hồ hoà cùng kim quang thụ cổ trong đêm hội Hải Thần Duyên, uống vào tẩy luyện thần hồn trong sáng và ban thiên phú duy trì sinh cơ hồi phục.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được hạt sen linh bên hồ, hoa tửu an thần và lĩnh ngộ tình chí viên dung, sóng nước dập dờn."},{"Tên":"Thành Sử Lai Khắc · Tụ Bảo Các","部":["Đấu La 2"],"Từ_khoá":["Tụ Bảo Các","Sử Lai Khắc Tụ Bảo Các","Nơi đổi thưởng nội viện"],"Thưởng_lần_đầu":{"Tên":"Lệnh chiết khấu quý tân nòng cốt Tụ Bảo Các","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cầm lệnh mua dược liệu, kim loại và hồn đạo khí tại thương hội chính thức của Sử Lai Khắc được giảm giá 10%, đồng thời được ưu tiên đặt trước hồn cốt quý hiếm.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Băng Bích Hạp Hàn Tuỷ Hộ Mạch Đan","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo đan điều hoà thuộc tính cực hạn đáy hòm của Tụ Bảo Các, uống vào khi hấp thu hồn hoàn cuồng bạo hoặc va chạm hồn hạch có thể bảo vệ tâm mạch không vỡ vụn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thiên Mộng Di Thoái Vạn Niên Tinh Thần Đầu Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đầu cốt trí tuệ tinh thần thuần tuý năm vạn năm trân tàng trong mật khố Tụ Bảo Các, mở rộng đáng kể dung lượng thức hải; nếu vị trí đầu cốt đã chiếm thì chuyển vào túi hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được dược liệu trăm năm, tàn trang bản vẽ hồn đạo và sổ ghi chép giá cả kỳ trân đại lục, rực rỡ muôn màu."},{"Tên":"Thành Sử Lai Khắc · Tổng bộ Tân Đường Môn","部":["Đấu La 2"],"Từ_khoá":["Tân Đường Môn","Sử Lai Khắc Đường Môn","Đường Môn Hồn Đạo Đường","Mật thất Hiên Đường"],"Thưởng_lần_đầu":{"Tên":"Gia Cát Thần Nỏ Pháo kiểu mẫu Đường Môn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lợi khí đơn binh hạng nặng do Hiên Tử Văn dung hợp trận tụ năng hồn đạo cao giai vào Gia Cát Thần Nỏ, bắn liên thanh quang tiễn xuyên thấu cao uy chấn quần địch.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Huyền Thiên Lục Tuyệt Dung Hợp Hồn Đạo Lục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Điển tịch chiến kỹ độc môn kết hợp hoàn hảo Quỷ Ảnh Mê Tung, Khống Hạc Cầm Long cùng bộ đẩy lùi, máy dò, tăng mạnh cơ động và khống chế thực chiến.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Phật Nộ Đường Liên Hồn Đạo Trung Tâm Hạp","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Trọng khí tuyệt sát một lần cấp bậc trấn tông chi bảo của Tân Đường Môn, dung hợp kim loại hiếm và hoả liên trận xoay tròn cuồng bạo, có thể vượt giai trọng thương cường địch Phong Hào.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được kim loại hiếm độ tinh khiết cao, linh kiện hỗn hợp ám khí hồn đạo và tâm đắc tỉ thí đồng môn, bầu không khí đổi mới."},{"Tên":"Thành Sử Lai Khắc · Truyền Linh Tháp sơ đại","部":["Đấu La 2"],"Từ_khoá":["Truyền Linh Tháp sơ đại","Sử Lai Khắc Truyền Linh Tháp","Tinh Đấu Truyền Linh Tháp","Hồn linh kết giao đàn"],"Thưởng_lần_đầu":{"Tên":"Bình Đẳng Hồn Linh Kết Giao Tĩnh Tâm Hương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Sau khi thắp lên sẽ nhẹ nhàng kết nối bản nguyên linh hồn hồn thú, tăng mạnh độ thuận lợi và độ ăn ý thân thiện ban đầu khi ký kết khế ước hồn linh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Y Lai Khắc Tư Truyền Linh Phù Văn Thủ Trát","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản chép tay quý giá ghi lại phù văn thần thánh cốt lõi của khế ước hồn linh sơ đại, tham ngộ có thể tăng cường sức chịu tải của tinh thần hải và năng lực thanh tẩy vong linh.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Đế Hoàng Thuỵ Thú Mệnh Vận Tứ Phúc Lũ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng tơ vàng vận mệnh tường thuỵ lưu lại khi đặt nền móng Truyền Linh Tháp, hoà nhập thức hải có thể tăng cường trực giác dự đoán và tăng tốc đáng kể tu luyện thường ngày.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được bột tinh thể ôn dưỡng hồn linh, khúc phổ an phủ thú hồn và thể ngộ người và thú cùng sinh tồn, thần thánh tường hoà."},{"Tên":"Thành Sử Lai Khắc · Nghị Sự Thính Giám Sát Đoàn","部":["Đấu La 2"],"Từ_khoá":["Sử Lai Khắc Giám Sát Đoàn","Hồng Y Thính nội viện","Nghị Sự Thính Giám Sát Đoàn"],"Thưởng_lần_đầu":{"Tên":"Kính trang trừ tà hồng y nội viện","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến y Giám Sát Đoàn dệt hoa văn trận pháp trừ tà bằng chỉ bạc, gọn nhẹ chống cắt và có thể chống đỡ đợt ô uế xâm nhiễm đầu tiên của huyết vụ tử khí tà Hồn Sư.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"La bàn truy hung ngàn dặm giám sát sứ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Máy dò đặc chế có thể khoá dao động hồn lực tà ác và huyết oán nồng nặc trong vòng năm mươi dặm, thanh trừng cứ điểm tà tu không nơi ẩn náu.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Lệnh bài phụ triệu tập hoàng kim Hải Thần Các","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kim lệnh hộ thân tượng trưng cho chiến công cao quý của nội viện, khi tuyệt cảnh bóp nát có thể gửi tín hiệu cầu cứu tới bạn học chính đạo trong phạm vi trăm dặm và khích lệ ý chí chiến đấu.","Điểm_rơi":"khác"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thiên về giải độc tịnh tà đan, hồ sơ truy nã tà Hồn Sư và chiến kỹ trừ ác thiết huyết, ghét ác như thù."},{"Tên":"Thành Sử Lai Khắc · Quảng trường Linh Băng","部":["Đấu La 2","Đấu La 3","Đấu La 4"],"Từ_khoá":["Thành Sử Lai Khắc","Quảng trường Linh Băng","Quảng trường điêu khắc tiên hiền","Quảng trường ngoại thành Sử Lai Khắc"],"Thưởng_lần_đầu":{"Tên":"Sơ đồ diễn dịch Tinh Thần Tham Trắc Cộng Hưởng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Kỹ xảo cảm tri lập thể toàn phương vị lĩnh ngộ được từ việc chiêm ngưỡng sự tích tiên hiền Linh Băng, khi tiểu đội phối hợp có thể giảm rõ rệt điểm mù tầm nhìn.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bí pháp Cực Hạn Song Đồng Ngưng Uy","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỹ tinh thần tôi luyện uy áp ngưng thị của đôi mắt, trong khoảnh khắc giao nhau ánh mắt với đối thủ cùng giai có thể khiến tâm thần đối phương hoảng hốt chậm nửa nhịp.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thần Lộ Đao Ý Thất Tình Minh Tâm Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh ngộ đạo vận truyền kỳ của tiên hiền khi dung nhập thất tình vào Quỷ Điêu Thần Đao, giúp đòn tấn công tinh thần của bản thân vừa có cái lạnh thấu xương của băng vừa có sự len lỏi khắp nơi của tình.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được huy hiệu kỷ niệm Sử Lai Khắc, tĩnh tâm minh mục lộ và trạng thái khích lệ truyền kỳ tiên hiền, vạn người ngưỡng mộ."},{"Tên":"Thành Sử Lai Khắc · Trú địa Địa Long Môn","部":["Đấu La 2"],"Từ_khoá":["Địa Long Môn","Trú địa Địa Long Môn","Sử Lai Khắc Địa Long Môn"],"Thưởng_lần_đầu":{"Tên":"Hộp bách bảo tinh thiết trăm mỏ bắc cảnh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Năm loại thỏi kim loại hiếm thực dụng do Địa Long Môn tích luỹ hàng trăm năm, chế tạo hồn đạo khí cấp sáu trở xuống hoặc binh giáp tinh lương còn thừa sức.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Yên Chi Long Yên Diệt Phá Ma Kính","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí quyết vận dụng long lực thuộc tính tiêu diệt đặc thù của chi mạch Nam Thu Thu, khi đánh trúng hồn lực hộ thể của địch có thể làm tan biến thêm 10% phòng ngự của đối phương.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"La bàn tìm mỏ Địa Long kim mạch","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo bàn trấn phái thăm dò mạch khoáng thiên hạ của Địa Long Môn, mang theo tiến sâu vào núi hoang dã ngoại có thể chỉ chính xác tới mỏ quặng kim loại hiếm phẩm giai cao.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được quặng tinh luyện, thịt khô chịu lạnh và tâm đắc kết giao giang hồ hào sảng, tài đại khí thô."},{"Tên":"Tinh Đấu Đại Sâm Lâm · Đáy Sinh Mệnh Chi Hồ","部":["Đấu La 2","Đấu La 3"],"Từ_khoá":["Đáy Sinh Mệnh Chi Hồ","Đại Hung Chi Địa","Ngân Long Trầm Thuỵ Uyên","Thú Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Phỉ Thuý Thiên Nga bích lục liệu thương vũ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh vũ hung thú trị liệu phiêu lạc từ Đại Hung Chi Địa, khi trọng thương vỡ phủ tạng dán vào ngực có thể nhanh chóng cầm máu kéo dài mạng sống, trừ khử độc ngầm.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hắc Long Âm Dương Kiếm Trảo Tê Thiên Thức","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp công phạt đúc kết từ việc quan sát Thú Thần Đế Thiên chưởng khống không gian và trảo ý hắc ám, một trảo vung ra ngầm chứa mũi nhọn sắc bén nuốt chửng ánh sáng.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Bạch Ngân Long Vương thất thải nguyên tố tuỷ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một giọt bản nguyên tinh tuỷ của Nguyên Tố Cộng Chủ tản ra từ vực sâu vô tận dưới đáy hồ, sau khi luyện hoá thì độ thân hoà hoả, thuỷ, thổ, phong, quang minh, hắc ám, không gian bùng nổ toàn diện.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường tình cờ nhận được sương đồng sinh linh thực mười vạn năm, nước hồ sinh mệnh thuần khiết và thể ngộ thái cổ long uy, sâu không lường được."},{"Tên":"Tinh La Thành · Bạch Hổ Công Tước Phủ","部":["Đấu La 2"],"Từ_khoá":["Phủ Công tước Bạch Hổ","Gian củi Công Tước Phủ","Soái phủ Đái Hạo"],"Thưởng_lần_đầu":{"Tên":"Bạch Hổ Chuỳ Bách Luyện Sơ Tâm Nhận","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Đoản nhận cận thân bằng tinh cương rèn mô phỏng theo đoản chuỳ mà Bạch Hổ Công Tước để lại tặng, sắc bén kiên cường, nhắc nhở người tu hành nhẫn nhịn trong nghịch cảnh không quên sơ tâm.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bạch Hổ Liệt Quang Cương Mãnh Quyền Phổ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến quyền cường công chính diện tướng tá Bạch Hổ Quân tất tu, đại khai đại hợp khí thế trầm hùng, phá trừ các chiêu hư hoa mỹ một cách dứt khoát nhất.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"U Minh Bạch Hổ Hộ Quốc Soái Ấn Thác","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản rập quân hồn ngưng tụ sát khí thiết huyết sa trường của Bạch Hổ Công Tước, sau khi tham ngộ đối mặt thiên quân vây hãm hoặc uy áp sợ hãi thì chiến tâm trong trẻo không dao động.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều rượu thuốc đả thương trong quân, đồ hộ thân bằng tinh thiết và thể ngộ mài giũa tâm tính kiên cường nơi nghịch cảnh, ấm lạnh tự biết."},{"Tên":"Tinh La Thành · Tinh La Quảng Trường","部":["Đấu La 2"],"Từ_khoá":["Tinh La Quảng Trường","Lôi đài Tinh La Đại Tái","Quảng trường Tinh La Hoàng Thành"],"Thưởng_lần_đầu":{"Tên":"Tinh Quán Quần Phụ Ngưng Huy Quải Trụy","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dây chuyền bạc khắc hoa văn nguyện cầu của hoàng thất Tinh Quán, kích hoạt trong đoàn chiến có thể tăng tốc nhẹ lưu chuyển hồn lực cho hai đồng đội bên cạnh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dự Bị Đội Tuyệt Địa Thất Quái Chiến Trận Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo điển thực chiến ghi chép chi tiết chiến thuật xa luân nghịch tập dĩ nhược thắng cường, khi đối quyết ở thế yếu tu vi thì toàn đội hiệp đồng né tránh và phản kích tăng mạnh.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Băng Hoàng Chi Nộ Khống Trường Lĩnh Vực Tinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể ngưng đọng từ hàn ý cực hạn và nguyện lực reo hò còn sót lại trên lôi đài đại tài, tham ngộ có thể giúp hệ băng hoặc hệ khống chế chạm tới ngưỡng cửa lĩnh vực sớm hơn.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường nhận được vé xem đại tài, đan dược hồi khí và kiến văn lưu phái thanh niên bốn nước, thịnh huống chưa từng có."},{"Tên":"Minh Đấu Sơn Mạch · Bạch Hổ Soái Doanh","部":["Đấu La 2"],"Từ_khoá":["Minh Đấu Sơn Mạch","Bạch Hổ Soái Doanh","Đại doanh Tập đoàn quân Tây Bắc"],"Thưởng_lần_đầu":{"Tên":"Cao Không Thám Trắc Phòng Thâu Kích Cảnh Giới Nghi","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Radar hồn đạo cấp 5 mang theo chuẩn trang bị biên phòng quân, hạ trại dựng lên có thể cảnh báo sớm Hồn Sư bay lượn và đạn pháo định trang tập kích trong vòng mười dặm.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bạch Hổ Thân Vệ Liên Phòng Trọng Thuẫn Trận","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Công pháp quân trận thiết huyết chuyên chống đỡ xạ kích đồng loạt của quân đoàn hồn đạo sư cao giai, nhiều người kề vai dựng khiên có thể chia đều lực xung kích oanh tạc triệt tiêu vào nham thạch dưới chân.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Sa Trường Sát Thần Bạch Hổ Hữu Tí Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt cánh tay phải hệ kim năm vạn năm do thú vương vẫn lạc ở phòng tuyến Minh Đấu để lại, ban cho cự lực cuồng bạo của Hổ Trảo Xé Giáp; nếu đã có thì chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều lương khô năng lượng cao quân dụng, đồ phòng hộ mảnh vỡ và tâm đắc phòng ngự pháo chiến hồn đạo hiện đại, khói súng mịt mù."},{"Tên":"Minh Đấu Sơn Mạch · Tử Vong Chi Thủ Sơn Cốc","部":["Đấu La 2"],"Từ_khoá":["Thung lũng Tử Vong Chi Thủ","Thung lũng Đạo Phỉ Minh Đấu","Tà cốc Thi Bộc"],"Thưởng_lần_đầu":{"Tên":"Tị Uế Phòng Thi Độc Ngân Ty Diện Cân","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Khăn che mặt sợi bạc dệt dày tẩm nước thảo dược thánh quang, ra vào nơi tử khí xác chết rải rác có thể cách ly triệt để việc hít phải thi độc chướng khí.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiểm Điện Thanh Tiễu Đột Kích Chiến Thuật Quyển","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ghi lại chiến lệ kinh điển đoàn giám sát lẻn vào hiểm cốc trảm thủ thủ lĩnh tà tu, kinh nghiệm dồi dào về tập kích dạ chiến và ngắt thi triển tà thuật.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Địch Hồn Kim Quang Tịnh Hoá Ngọc Bình","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc bình phong tồn ba đạo thánh mang tịnh hoá quang minh cao giai, mở nút hướng về phía oán linh, thi bộc hoặc tà trận chiếu rọi có thể lập tức làm tan chảy mảng lớn ô uế.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh dễ nhận được tiền vàng tang vật thu giữ, kim sang tán giải độc và cảnh giác thực chiến chống Tà Hồn Sư, hiểm trở hoang vu."},{"Tên":"Ngự Minh Thành · Mộ Binh Đại Doanh","部":["Đấu La 2"],"Từ_khoá":["Ngự Minh Thành","Doanh trại Ngự Minh","Giáo trường Mộ Binh","Doanh trại Quân đoàn Dự bị"],"Thưởng_lần_đầu":{"Tên":"Tân Binh Thiên Quân Thạch Toả Đoán Lực Pháp","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn rèn luyện khảo hạch khí lực của ban chiêu mộ quân Tây Bắc, mỗi ngày luyện tập có thể tăng trưởng vững chắc khí lực thể xác thuần tuý và sức bền của hai tay.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh La Quân Nhu Tinh Chế Cấp Cứu Bao","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Túi cấp cứu hành quân trang bị đủ bột cầm máu hiệu quả cao, nẹp nối xương và hoàn hồi khí, cứu trị đồng đội trọng thương sau trận đánh nhanh gọn thoả đáng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Hổ Bôn Doanh Bách Chiến Quân Hồn Chiến Kỳ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tiêu bản chiến kỳ thấm đẫm nhiệt huyết tướng sĩ Tây Bắc, mang theo bên người nhận 7 ngày trạng thái \"Đồng bào tử chiến\", khi lâm nguy ý chí và phòng ngự tăng mạnh.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều quân lương ngân hồn tệ, chiến đao tinh cương chế thức và kỹ xảo hành quân hạ trại, tiếng tù và vang rền."},{"Tên":"Thiên Đấu Thành · Thiên Hồn Hoàng Cung","部":["Đấu La 2"],"Từ_khoá":["Thiên Đấu Thành","Thiên Hồn Hoàng Cung","Thiên Hồn Hoàng Thành","Hoàng thất Thiên Hồn","Phủ công chúa Duy Na"],"Thưởng_lần_đầu":{"Tên":"Thiên Hồn Hoàng Thất Tuyết Liên An Thần Cao","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc cao tuyết liên bí chế cung đình Thiên Hồn, bôi lên huyệt thái dương có thể nhanh chóng tiêu trừ cảm giác nhói đau sau khi bôn ba đường dài và sử dụng tinh thần lực quá độ.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đại Não Tiềm Năng Linh Tê Minh Tưởng Pháp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật ôn dưỡng tinh thần thu được qua giao lưu giữa hoàng thất Thiên Hồn và Bản Thể Tông, tăng tốc khai thác thức hải và nâng cao giới hạn phân tâm thao túng hồn đạo khí.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Cổ Thiên Đấu Di Bảo Hãn Hải Càn Khôn Bội","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Miếng ngọc ấm hộ quốc của hoàng thất Thiên Đấu lưu truyền vạn năm, hàm chứa lực lượng thủ hộ thuỷ quang thâm hậu, có thể đỡ thay chủ nhân một đòn trọng thương cấp Phong Hào.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra dược liệu quý hiếm phương bắc, bản chép tay điển tịch cổ đô và tình báo liên phòng tông môn, cổ vận vẫn còn."},{"Tên":"Thiên Đấu Thành·Di chỉ Đường Môn","部":["Đấu La 2"],"Từ_khoá":["Di chỉ Đường Môn","Trú địa Thiết Huyết Tông","Nhà cũ Đường Môn Thiên Đấu"],"Thưởng_lần_đầu":{"Tên":"Bản vẽ cơ quan ngăn bí mật của tiên tổ Đường Môn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bản thảo linh kiện cơ quan vạn năm trước tìm thấy trong ngăn bí mật dưới gạch lát nhà cũ, nghiên cứu học tập có thể gợi mở sự kết hợp tinh diệu giữa hồn đạo khí và lò xo cơ khí truyền thống.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lam Ngân Thôn Phệ Tịnh Tà Đằng chủng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hạt giống Lam Ngân Thảo kỳ dị đã gột rửa tà khí hắc ám trở về với sinh cơ thuần khiết, gieo trồng hoặc luyện hoá có thể ban cho hiệu quả quấn quanh hút lực bù đắp bản thân.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Vạn Tải Đường Môn Phục Hưng Tân Hoả Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đạo tâm lạc ấn cảm triệu phong cốt bất diệt khi sáng lập tông môn của tiên tổ, khi thân ở nghịch cảnh trùng chấn tông môn hoặc lấy yếu kháng mạnh toàn thuộc tính phát huy phi thường.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường dễ nhận được đầu mũi tên sắt tàn thời thượng cổ, rượu thuốc lâu năm của nhà cũ cùng sự tôi luyện tâm tính nếm mật nằm gai."},{"Tên":"Cửu Bảo Thành·Cửu Bảo Lưu Ly Tông","部":["Đấu La 2"],"Từ_khoá":["Cửu Bảo Lưu Ly Tông","Cửu Bảo Thành","Cửu Bảo Thương Minh"],"Thưởng_lần_đầu":{"Tên":"Hộp kim phiếu Vạn Thông của Cửu Bảo Thương Minh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Kim phiếu thương minh có thể đổi năm nghìn Kim hồn tệ hoặc kim loại hiếm có giá trị tương đương tại bất kỳ tiền trang thành lớn nào thuộc nguyên tam quốc, tài sản không lo.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản vẽ pháo giáp hồn đạo tự bảo vệ hệ phụ trợ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản thiết kế hồn đạo phòng ngự phản kích kiểu pháo đài di động do Cửu Bảo Lưu Ly Tông chi đậm nghiên cứu chế tạo, bù đắp đáng kể điểm yếu cận chiến của Hồn Sư máu giấy.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Cửu Bảo Thần Quang Lưu Ly Hộ Tâm Tinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thất thải bảo tinh nhuốm chút ân trạch truyền thừa của tiên tổ Cửu Thải Thần Nữ, bóp nát hoặc ôn dưỡng có thể ban cho kỳ hiệu tăng phúc toàn thuộc tính và huyễn quang miễn thương.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều đá quý tinh phẩm, bình sữa tụ năng cao giai cùng tin tức hành tình đắt khách trên thương lộ xuyên quốc gia, phú lệ đường hoàng."},{"Tên":"Long Thành·Vạn Tải Huyền Băng Quật","部":["Đấu La 2"],"Từ_khoá":["Long Thành","Vạn Tải Huyền Băng Quật","Long Thành Hàn Quật","Cổ tỉnh Địa Long Môn"],"Thưởng_lần_đầu":{"Tên":"Khối quặng thô Hàn Tâm Thiết Tinh cực phẩm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kim loại hiếm đỉnh cấp thai nghén cùng huyền băng nơi sâu trong hàn quật, là chí bảo rèn đúc hồn đạo khí và đấu khải thuộc tính băng cấp 8 trở lên.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ba giọt ngọc dịch Vạn Tải Huyền Băng Tuỷ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thần tuỷ cực hàn thu thập từ hạch tâm cấm địa giá lạnh, Hồn Sư hoặc hồn thú thuộc tính băng uống vào có thể tinh hoá cực lớn bản nguyên tiến tới Cực Hạn Chi Băng.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Bản dập Vĩnh Hằng Đống Vực Băng Thần Hàn Uyên","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Phôi thai pháp tắc độ không tuyệt đối lĩnh ngộ trong giá lạnh âm độ dưới đáy quật, triển khai lĩnh vực có thể đóng băng dòng lưu chuyển hồn lực cùng hơi nước trong không gian của kẻ đồng giai.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường sinh ra kỳ khoáng chịu hàn, Băng Phách Hàn Châu cùng cảm ngộ rèn hồn kháng áp lực cực hàn, thấu xương lạnh buốt."},{"Tên":"Thiên Linh Thành·Phòng tuyến bình nguyên Lập Mã","部":["Đấu La 2"],"Từ_khoá":["Thiên Linh Thành","Bình nguyên Lập Mã","Phòng tuyến hành đô Thiên Hồn"],"Thưởng_lần_đầu":{"Tên":"Bàn hộ tráo hồn đạo liên động thành phòng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Máy phát hộ tráo liên động cấp 6 thu nhỏ cùng kiểu với đầu thành Thiên Linh, đặt xuống đất mở ra màn sáng bán nguyệt giúp tiểu đội chống đỡ pháo hoả bắn dồn dập.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chiến pháp tề xạ pháo Gia Cát Thần Nỏ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thuật điều khiển quân trận điều phối trăm cỗ thần nỏ pháo bao phủ tề xạ chuẩn xác, hiệu suất tập trung hoả lực tầm xa áp chế và phá giải khiên liên động của địch tăng gấp bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"U Hương Địch Ma Lộ thức tỉnh bản tâm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Giọt sương kỳ lạ ẩn chứa tiếng gọi chân tình cùng sức mạnh thanh tẩy ma đạo của tiên thảo, có thể cưỡng ép đánh thức người quan trọng rơi vào tình trạng bị tà thuật tẩy não hoặc cuồng bạo mất trí.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều mũi tên nỏ giữ thành, đan dược chữa thương của liên quân cùng kinh nghiệm công phòng đại binh đoàn bình nguyên, thiết huyết bi tráng."},{"Tên":"Linh Đấu Thành·Hoàng thành Đấu Linh","部":["Đấu La 2"],"Từ_khoá":["Linh Đấu Thành","Hoàng thành Đấu Linh","Đô thành Đấu Linh Đế Quốc"],"Thưởng_lần_đầu":{"Tên":"Ngọc phù di vị Huyền Minh Hoán Đổi","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bùa hộ thân ẩn chứa xảo kình hoán đổi không gian của huyết mạch Huyền Minh Quy, khi gặp nguy hiểm kích hoạt có thể tức thì hoán đổi vị trí với cọc đá định sẵn trong vòng mười trượng để thoát thân.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản vẽ trọng pháo cấp 8 phỏng chế bí mật của Đấu Linh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản vẽ trọng pháo định trang tầm xa do thợ thủ công hoàng thất Đấu Linh dốc lòng tháo gỡ phỏng chế, nghiên cứu kỹ có thể suy một ra ba nắm vững kỹ xảo nén hoả lực hạng nặng.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Hoàng Kim Huyền Vũ Giác Tỉnh Trấn Hải Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mật ấn kích phát tiềm năng phòng ngự dày nặng của thần thú Huyền Vũ sâu trong huyết mạch, năng lực phòng ngự song hệ thuỷ thổ và chống trảm thủ nhảy vọt lên một bậc thang lớn.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuất hiện kỳ trân đồ khô Đông Hải, linh kiện hồn đạo phỏng chế cùng tâm đắc xử thế thao quang dưỡng hối."},{"Tên":"Linh Đấu Thành·Học viện Thiên Linh và Đế Áo","部":["Đấu La 2"],"Từ_khoá":["Học viện Thiên Linh","Học viện Đế Áo","Học viện Hoàng Gia Đấu Linh"],"Thưởng_lần_đầu":{"Tên":"Ghi chép luận bàn tinh anh Học viện Đấu Linh","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép giảng dạy tổng hợp các bài khống chế sàn đấu tinh tế và phòng ngự phản kích của Hồn Sư phương đông, vững vàng từng bước hiếm khi lộ sơ hở cấp thấp.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hồn đạo khí hộ uyển ngưng thuỷ hoá thuẫn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí thực dụng cấp 5 chỉ cần rót hồn lực là có thể ngưng tụ một tấm khiên tròn băng nước dẻo dai trước cánh tay, hoá giải đòn đánh cùn và hoả cầu cực tốt.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bàn tụ thần minh tưởng Linh Hải phương đông","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mâm tĩnh tu đục đẽo từ ôn ngọc an thần dưới đáy sâu Đông Hải, đặt trước sập minh tưởng có thể khiến tinh thần lực và hồn lực đồng thời tăng trưởng một cách êm dịu.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường dễ nhận được ngân tệ phụ cấp học viện, dược thiện hải sản cùng thể ngộ phối hợp đoàn chiến vững vàng, nội liễm thực tế."},{"Tên":"Minh Đô·Hoàng cung Nhật Nguyệt và Cung Phụng Đường","部":["Đấu La 2"],"Từ_khoá":["Hoàng cung Nhật Nguyệt","Minh Đô Cung Phụng Đường","Đoàn Hồn Đạo Sư Hoàng Long","Hoàng thành Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Máy dò toàn cảnh trên không của hoàng thất","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí cấp 7 tiện mang theo thuộc kỹ thuật hạch tâm của mạng lưới phòng không Minh Đô, hội tụ quét ba tầng nhiệt năng, hồn lực và kim loại, phớt lờ trạng thái tàng hình thông thường.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tàn thiên pháp trận cấp 10 Ngân Nguyệt Thần Quang","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tàn quyển nguyên lý cấu trúc Nhật Nguyệt Thần Châm và lồng sáng Ngân Nguyệt do Đường chủ Cung Phụng Đường Khổng Đức Minh tự tay viết, tạo nghệ thiết kế hồn đạo nhờ đó tiến bộ vượt bậc.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Tử Hoàng Diệt Thiên Huỷ Diệt Long Tinh Tuỷ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ huỷ diệt của Á Long Chi Tổ được niêm phong trong mật kho hoàng thất Nhật Nguyệt, luyện hoá có thể ban cho hơi thở huỷ diệt tử lôi bá đạo tuyệt luân hoặc uy năng phá diệt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra nhiều kim loại hiếm đặc cung hoàng thất, bình sữa cao giai cùng chiến pháp đoàn hồn đạo sư đỉnh cao, sâm nghiêm rực rỡ."},{"Tên":"Minh Đô·Học viện Hồn Đạo Sư Hoàng Gia Nhật Nguyệt","部":["Đấu La 2","Đấu La 4"],"Từ_khoá":["Học viện Hồn Đạo Sư Hoàng Gia Nhật Nguyệt","Học viện Hồn Đạo Nhật Nguyệt","Học viện Hoàng Gia Nhật Nguyệt","Xưởng học viên trao đổi"],"Thưởng_lần_đầu":{"Tên":"Song giáp dực phi hành hồn đạo khí cấp sáu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đôi cánh kim loại bay lượn cơ động cao dạng thuôn mượt, không cần chân thân bảy hoàn vẫn có thể tuần hành tốc độ cao trên không và lơ lửng xạ kích, tiêu hao hồn lực khá thấp.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tam Túc Kim Thiềm Dung Kim Khống Pháo Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản thảo nâng cao phân tâm điều khiển hàng chục bệ pháo kim loại tự bạo và tề xạ của nhất mạch Tiếu Hồng Trần, mật độ dội hoả lực hồn đạo tăng gấp bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hộp kim loại cấp chín lớp dự bị Minh Đức","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Rương chuyên dụng thí nghiệm chứa chín khối kim loại hiếm đỉnh giai tràn đầy linh tính, có thể dùng để chế tác hồn đạo khí cấp chín hoặc lõi đấu khải chữ cao.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra vật tư tiêu hao kim loại thí nghiệm, đầu dao khắc lõi và tâm đắc song tu võ hồn hồn đạo, nghiên cứu khoa học hưng thịnh."},{"Tên":"Minh Đô · Thương hội Áo Đô","部":["Đấu La 2"],"Từ_khoá":["Minh Đô","Thương hội Áo Đô","Thương hội Áo Đô Minh Đô","Thương thành hồn đạo Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Hộ cổ tay trữ vật · Tinh Mang mười ô","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí trữ vật dạng đeo cổ tay tinh xảo bán chạy của thương hội Áo Đô, hỗ trợ một niệm lấy ngay vũ khí đan dược đã đặt sẵn, đổi trang bị thực chiến không độ trễ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Pháo cầm tay tia phân giải cấp bảy","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lợi khí phòng thân quy cách cao nhất cho dân dụng ở Minh Đô, bắn ra chùm sáng phân giải màu vàng sẫm chuyên phá giáp trụ kim loại và khiên hồn đạo giai thấp.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Hộp kình kiều vạn năm hắc thiết ô kim","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hộp bộ kình kiều niên đại cao và ô kim hiếm đáy hòm trong mật thất thương hội, luyện hoá kình kiều có thể cường kiện thể phách, tăng mạnh giới hạn chịu đựng của kinh mạch.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều hồn đạo khí dân dụng tinh xảo, mẫu quặng hiếm và xu hướng thương mại Minh Đô, phồn hoa náo nhiệt."},{"Tên":"Minh Đô · Chợ đen khách sạn Thanh Sắc","部":["Đấu La 2"],"Từ_khoá":["Khách sạn Thanh Sắc","Chợ đen dưới lòng đất Minh Đô","Đại hội hồn đạo dưới lòng đất","Chợ đen Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Mặt nạ dịch dung che tức chợ đen","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Mặt nạ kim loại mỏng nhẹ khảm pháp trận nhiễu loạn, sau khi đeo sẽ tinh chỉnh đường nét khuôn mặt và che giấu khí tức hồn hoàn, ra vào ngõ tối không để lại dung mạo thật.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lõi quá tải cuồng bạo lôi đài tử đấu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lõi tăng phúc cải tạo bị cấm trong đại hội hồn đạo dưới lòng đất, lúc nguy cấp khảm vào hồn đạo khí có thể khiến uy lực đòn kế tiếp tăng vọt năm phần mà không nổ nòng.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Tuyết Nữ di bảo Băng Phách Hàn Quang Nhận","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đoản nhận kỳ trân cực hàn thượng cổ chảy ra từ phiên đại đấu giá chợ đen, vung chém mang theo hàn khí đóng băng kinh mạch, cũng là thần đao khắc pháp trận hệ băng.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được bản vẽ cấm ở chợ đen, kim loại hiếm buôn lậu và tình báo tuyến ngầm tam giáo cửu lưu, vàng thau lẫn lộn."},{"Tên":"Minh Đô · Khu mỏ dãy núi Cảnh Dương","部":["Đấu La 2"],"Từ_khoá":["Dãy núi Cảnh Dương","Khu mỏ Cảnh Dương","Bãi bắn thử trọng pháo Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Túi quặng cộng sinh tinh kim Cảnh Dương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Gói quặng thô bí ngân, tinh kim và xích đồng khai thác từ hố sâu dãy núi Cảnh Dương, cực ít tạp chất, là nguyên liệu tốt để bứt phá phẩm cấp thợ rèn cao giai.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giáp chống chấn bắn thử định trang cấp chín","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Nội giáp hồn đạo giảm chấn dày dặn do nhân viên kiểm tra bãi bắn thử mặc, giảm mạnh sóng xung kích do nổ và sát thương đâm xuyên của đá vụn, giữ mạng cực vững.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Trục lõi trận pháo Lôi Minh Diêm Ngục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trục then chốt cấp chín ngưng tụ năng lượng lôi hoả cuồng bạo ở bãi thử nghiệm tuyệt mật Cảnh Dương, có thể cải tạo thành trọng pháo khủng bố trấn thủ doanh địa tông môn.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh sinh ra nhiều loại quặng kim loại cộng sinh, kính bảo hộ cách âm và số liệu đo đạc thực tế nổ phá hoả lực nặng."},{"Tên":"Ngoại ô phía đông Minh Đô · Đấu trường đại hội thanh niên","部":["Đấu La 2"],"Từ_khoá":["Đại hội thanh niên tinh anh","Đấu trường ngoại ô phía đông Minh Đô","Đấu trường hoàng gia Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Huy chương danh dự tham gia thi đấu cải cách tông môn","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Huy hiệu tử kim kỷ niệm lần đầu mở rộng đại hội cho các tông môn trong thiên hạ, đeo khi luận bàn nhận trạng thái \"Tông môn duệ khí\" trong bảy ngày, chiến ý sục sôi.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản vẽ khớp nối hiệp đồng hồn đạo khí hình người","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản vẽ truyền động phôi thai cơ giáp hồn đạo hình người lần đầu ra mắt tại đại hội thanh niên, đặt nền móng đón đầu cho việc nghiên cứu học tập cơ giáp và đấu khải sau này.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Càn Khôn Phá Cấm Quán Quân Tả Tí Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt tay trái hệ phá giáp sáu vạn năm do ban tổ chức đại hội treo thưởng cho quán quân, tăng phúc bạo phát đâm xuyên cận chiến; vị trí đã bị chiếm sẽ chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra nãi bình hồi khí cao giai, cuộn phân tích chiến thuật thiên kiêu các nước và danh vọng phong vân đại hội."},{"Tên":"Rừng Tà Ma · Sào huyệt Tà Nhãn Bạo Quân","部":["Đấu La 2"],"Từ_khoá":["Rừng Tà Ma","Sào huyệt Tà Nhãn Bạo Quân","Khu vực trung tâm Tà Ma"],"Thưởng_lần_đầu":{"Tên":"Ngân quan hộ hồn chống xuyên thấu tinh thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phụ kiện đội đầu phòng ngự tinh thần cấp bảy được chế tạo riêng để tiến sâu vào Rừng Tà Ma, làm lệch hướng hiệu quả xung kích tia tinh thần khủng bố của tộc Tà Nhãn.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh cốt đồng tử ngoại phụ Tà Nhãn vạn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuý hồn cốt quý hiếm ngưng tụ chùm sáng huỷ diệt tinh thần thuần khiết của nhất tộc Tà Nhãn, luyện hoá có thể tu thành một tia ánh mắt phá diệt đánh thẳng vào thức hải.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Dư vận thần thông trì trệ Thời Không Chi Quang","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tàn vận quy tắc lĩnh ngộ từ bản mệnh tuyệt kỹ của Tà Nhãn Bạo Quân Chúa Tể gần tám mươi vạn năm, ánh mắt hướng tới đâu có thể khiến chiêu số của địch rơi vào ngưng trệ trong chớp mắt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ngẫu nhiên nhận được cỏ nấm kỳ dị hệ tinh thần, linh tinh thanh lọc chướng khí và cảm ngộ kháng cự uy áp tinh thần cực đoan, âm u đáng sợ."},{"Tên":"Thành Nhật Thăng · Thuỷ lao trọng hình","部":["Đấu La 2"],"Từ_khoá":["Thành Nhật Thăng","Thuỷ lao thành Nhật Thăng","Thành đóng quân tuyến nam Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Áo choàng liễm tức độn thổ né dò xét","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng hấp thu sóng chế tạo đặc biệt nhắm vào chấn động dưới lòng đất và mạng lưới dò tìm hồn lực, do thám doanh trại địch ban đêm hoặc lén lút lẻn qua địa đạo cực khó kích hoạt báo động.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phân thuỷ thích hắc thiết phá khoá đứt xích","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lợi khí không tiếng động chuyên phá cùm sắt cấm hồn và cửa cống nặng dưới nước, tập kích điểm huyệt thuỷ lục và cướp trại cứu người vô cùng thuận tay.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tuyệt Cảnh Dục Hoả Hắc Phượng Tịnh Tâm Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Linh đan chí thuần có thể áp chế tà hoả phản phệ và hắc ám ăn mòn, giúp người bị thương nặng tẩu hoả nhập ma trở về thanh tỉnh và tăng mạnh độ thuần khiết của ngọn lửa.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều bản thảo bố phòng thành trì, hoàn bế khí dưới nước và tâm đắc chiến thuật lẩn trốn giải cứu, phòng bị nghiêm ngặt."},{"Tên":"Thành Đông Dương · Băng Hải phương bắc","部":["Đấu La 2"],"Từ_khoá":["Thành Đông Dương","Băng Hải phương bắc","Tộc Nhân Ngư Băng Hải"],"Thưởng_lần_đầu":{"Tên":"Yến tiệc bổ khí lợn tuyết nướng than Đông Dương","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Món ngon thịt thú năng lượng cao đặc sắc Bắc Cương, sau khi ăn uống no nê khắp người ấm áp, nhanh chóng hồi phục khí huyết và thể lực hao hụt do tác chiến đường dài.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lệ trân châu thanh ca nhân ngư Băng Hải","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hải châu xanh thẳm do công chúa nhân ngư cảm kích ơn huệ trao tặng, ngậm trong miệng hoặc đeo bên người có thể tăng mạnh độ thân hoà tinh thần và sức mạnh trị liệu hệ thuỷ.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Ấn cộng hưởng tinh thần Hãn Hải của Hải công chúa","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí ấn thủ hộ linh hồn do thủ lĩnh chung của tộc quần Băng Hải phương bắc ban tặng, trong môi trường Hải Dương thần thức nhân đôi đồng thời có thể hiệu triệu hải thú thân thiện trợ chiến.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra đồ tiếp tế quân lương Bắc Cương, hàn châu biển sâu cùng chiến sách tập kích nhảy cóc Băng Hải, khoáng đạt hùng vĩ."},{"Tên":"Hải Duyệt Thành · Thương cảng viễn dương","部":["Đấu La 2"],"Từ_khoá":["Hải Duyệt Thành","Thương cảng Hải Duyệt","Cảng biển đông nam Nhật Nguyệt"],"Thưởng_lần_đầu":{"Tên":"Khế ước thuê ca nô hồn đạo viễn dương","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Khế ước thuyền thông hành của Ty Vận Tải Hải Duyệt cùng túi lương khô cảng biển, di chuyển dọc bờ biển vượt qua trạm gác phong toả vô cùng gọn nhẹ mau lẹ.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bàn hồn đạo hộ thuyền định phong chống ẩm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Trận bàn vững thuyền cấp 6 thường bị trong khoang chính thuyền buôn, mở ra màn nước xoa dịu thân thuyền lắc lư dữ dội đồng thời chống đỡ hải thú va đập đáy thuyền.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tráp mật kim loại hiếm của thương minh vượt biển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bộ tráp bí ngân độ tinh khiết cao cùng hải hồn tinh do cự thương viễn dương buôn lậu qua cảng, sang tay hoặc tự dùng để khắc pháp trận bậc cao đều có giá trị đắt đỏ.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều hương liệu đá quý Nam Dương, hải đồ tuyến đường vận tải biển cùng tin tức thương bang cảng biển, ngàn buồm đua vượt."},{"Tên":"Áo Khắc Thành · Pháo đài Bắc Hải","部":["Đấu La 2"],"Từ_khoá":["Áo Khắc Thành","Pháo đài Bắc Hải","Quân trấn tây bắc Nhật Nguyệt"],"Thưởng_lần_đầu":{"Tên":"Đồ tác chiến hồn đạo phòng hàn Bắc Cương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đồ tác chiến giáp nhẹ giữ nhiệt trang bị cho quân đoàn phương bắc Nhật Nguyệt, duy trì khớp xương linh hoạt trong giá rét dưới 0 độ và cung cấp phòng ngự vật lý cấp 5.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Binh pháp lục tập kích thiên tai vong linh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Binh thư tinh diệu phục bàn trận công thành chớp nhoáng nhảy cóc Bắc Hải, cực giỏi vận dụng không gian kỳ binh cùng chấn nhiếp tâm lý để làm tan rã thành trì kiên cố trong vòng nửa ngày.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Pháo băng tinh trấn hải cảng đóng băng cực bắc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trọng pháo băng đông cực hàn cấp 8 tháo dỡ thu gọn từ tháp chính pháo đài, bắn ra một phát có thể đóng băng mặt biển diện rộng hoặc phong toả triệt để lối đi cổng thành.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra bình sữa năng lượng cao dùng trong quân đội, ủng trinh sát băng nguyên cùng cảm ngộ chiến thuật công kiên chớp nhoáng."},{"Tên":"Vong linh bán vị diện","部":["Đấu La 2"],"Từ_khoá":["Vong linh bán vị diện","Cánh cửa vong linh","Bán vị diện tử linh"],"Thưởng_lần_đầu":{"Tên":"Còi xương triệu hoán vong linh Lục Mang Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Còi xương kỳ dị câu thông bán vị diện khế ước chiến thú vong linh quang minh hiệp trợ tác chiến một lần, lúc khẩn cấp có thể gọi ra khiên vệ cốt long chắn nạn bọc hậu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chân ngôn thanh tẩy của Tử Linh Thánh Pháp Thần","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tàn thiên về Thánh Pháp Thần dị giới nắm tay giữ nhật nguyệt hái sao trời, sau khi lĩnh ngộ vừa có thanh tẩy quang minh vừa có chấn nhiếp linh hồn, tà ma vong linh thảy đều cúi đầu quy phục.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tuỷ rèn hồn thần thức Vĩnh Hằng Chi Tháp","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng thánh huy màu xám do Y Lai Khắc Tư đốt hết thần thức lưu lại trong bản nguyên bán vị diện, sau khi luyện hoá phẩm chất tinh thần chi hải thăng tiến vượt bậc và miễn nhiễm đoạt xá.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được kết tinh linh hồn thuần khiết, khoáng thạch kỳ dị đất đen bán vị diện cùng sự tiện lợi đóng quân ẩn nấp xuyên không gian."},{"Tên":"Cực Bắc Chi Địa · Ngoại vi dãy núi Băng Thần","部":["Đấu La 2","Đấu La 3"],"Từ_khoá":["Dãy núi Băng Thần","Khe băng Thiên Mộng","Tuyết nguyên ngoại vi cực bắc","Khu mỏ cực bắc"],"Thưởng_lần_đầu":{"Tên":"Túi tơ ôn mạch Băng Tằm ngàn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Băng cổ tay ấm áp hộ mạch dệt từ tơ Băng Tằm cực bắc nhả ra, đeo khi minh tưởng có thể bình ổn hồn lực xao động và tăng nhẹ cự ly cảm tri tinh thần.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kháng hàn đoán phách quyết di mạch Băng Thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn cổ tu mượn thiên uy lạnh thấu xương của dãy núi Băng Thần tôi luyện tạng phủ, tăng mạnh uy lực kỹ năng thuộc tính băng và khả năng sinh tồn nơi tuyệt cảnh phong tuyết.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Cầu bản nguyên tinh thần di thuế trăm vạn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một khối bản nguyên tinh thần thuần khiết ôn hoà phong tồn sâu trong khe băng, sau khi hấp thu không hề bạo ngược bài xích, khiến tu vi tinh thần lực tinh tiến vượt bậc.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh cho nhiều hàn thiết đất đóng băng, quả bạch sâm tuyết nguyên cùng định lực khổ tu phong tuyết, tuyết trắng bao phủ."},{"Tên":"Cực Bắc Chi Địa · Lãnh địa Băng Bích Hạp và Băng Hùng","部":["Đấu La 2"],"Từ_khoá":["Lãnh địa Băng Bích Hạp","Lãnh địa Băng Hùng Vương","Hàn uyên cực bắc"],"Thưởng_lần_đầu":{"Tên":"Thảm da trắng hồi nguyên say ngủ Băng Hùng Vương","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thảm da thú cực ấm dệt từ lông tơ rụng thay, trong tuyệt cảnh phong tuyết quấn quanh người chợp mắt nửa canh giờ là có thể hồi phục nhanh chóng thể lực hồn lực tiêu hao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Vận ngạc giáp thân thể Băng Bích Đế Hoàng Hạp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ áo nghĩa phòng ngự giáp xác băng tinh kim cương của bá chủ cực bắc, bề mặt cơ thể có thể ngưng tụ hộ giáp hàn băng cực hạn phản đòn vũ khí sắc bén áp sát và làm đông thương kẻ tấn công.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Minh ấn băng tuyết của Ba đại Thiên vương cực bắc","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Băng ấn tối cao ngưng tụ bản nguyên thủ hộ của Tuyết Đế, Băng Đế và Băng Hùng Vương, tại chiến trường cực hàn có thể dẫn động thiên uy bão tuyết vạn dặm trợ chiến.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được mảnh vụn tinh thể băng tuỷ cực bắc, bột xương băng thú cùng thể ngộ khống chế nhiệt độ của Cực Hạn Chi Băng, hàn khí bức người."},{"Tên":"Hạo Thiên Bảo · Điện Hàn Băng Ngọc Tuỷ","部":["Đấu La 2"],"Từ_khoá":["Hạo Thiên Bảo","Điện Hàn Băng Ngọc Tuỷ","Giường Hàn Băng Ngọc Tuỷ vạn năm","Cổ bảo đỉnh mây"],"Thưởng_lần_đầu":{"Tên":"Bột luyện khí ngàn cân bậc đá đỉnh mây","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dược cố bản do Hạo Thiên Bảo chiêu đãi khách quý, sau khi dùng thì lúc leo đỉnh núi hiểm trở biển mây hoặc đả toạ hành công khí huyết ngưng luyện dày dặn như núi non.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ngọc bội vụn giường Hàn Băng Ngọc Tuỷ vạn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc lạnh áp thân điêu khắc từ góc cạnh giường ngọc kỳ trân tuyệt thế, thường đeo tu hành có thể giúp hiệu suất tinh thuần võ hồn và hồn lực quanh năm tăng 30%.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn hộ đạo Thiên Thanh Thái Thản của song tông chủ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng khí cơ thần quan thủ hộ do đại tông chủ Ngưu Thiên và nhị tông chủ Thái Thản liên thủ phong tồn, kích hoạt nơi tuyệt cảnh sinh tử có thể đẩy lùi kẻ địch mạnh dưới cấp chuẩn thần.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều trà tiên mây mù, tâm đắc ý cảnh Hạo Thiên Chuỳ cùng cảm ngộ bế quan hiệu quả cao nơi tĩnh thất, siêu nhiên ngoại vật."},{"Tên":"Biển mây Thần giới · Đài tiếp dẫn phi thăng","部":["Thần giới"],"Từ_khoá":["Đài tiếp dẫn phi thăng","Đài tiếp dẫn Thần giới","Cổng phi thăng hạ giới","Biển mây Thần giới"],"Thưởng_lần_đầu":{"Tên":"Tiên hà sương tẩy trần tiếp dẫn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giọt sương tiên trong vắt gột rửa trọc khí phàm thai hạ giới, chuyển hoá nội hàm thần lực, sau khi uống kinh mạch thông suốt và tăng tốc mạnh mẽ việc hấp thu nguyên lực đất trời.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thương bạc quy chuẩn tuần săn Thần giới","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trường thương thần thiết cao giai trang bị tiêu chuẩn khi trực ban của tuần liệp thần quan, tích hợp minh văn khoá không giam cầm, truy bắt cuồng đồ vượt giới sắc bén thực dụng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Vạn Giới Phi Thăng Dẫn Độ Thần Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký nơi mi tâm khắc sâu quy tắc toạ độ đa chiều của đài tiếp dẫn, cường hoá mạnh mẽ tính ổn định khi xuyên toa không gian và hiệu suất hồi lưu niệm lực hạ giới.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường được thần tinh tiếp dẫn thuần khiết, kỳ văn phi thăng các hạ giới cùng cảm ngộ quy tắc không gian, mây lành vấn vít."},{"Tên":"Thần giới · Tu La Thần Điện","部":["Thần giới"],"Từ_khoá":["Tu La Thần Điện","Chấp Pháp Thần Vương Điện","Tu La Huyết Kiếm Đài","Thần giới Chấp Pháp Điện"],"Thưởng_lần_đầu":{"Tên":"Tu La Chấp Pháp Thiết Luật Kiếm Thiếp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc thiếp đỏ sẫm ngập tràn kiếm ý túc sát chấp pháp tối cao của Thần giới, sau khi tham ngộ sẽ tăng ba phần uy năng sát thương đối với kẻ vi nghịch khế ước và tà ma đoạ lạc.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tu La Huyết Văn Trấn Ma Hộ Oản","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bộ phận thần trang sát phạt phong tồn trong vũ khố Tu La Thần Điện, khi giục phát binh nhận trảm kích kèm theo huyết sắc kiếm mang lẫm liệt thấu thẳng thần hồn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tam Giới Thẩm Phán Tài Quyết Tàn Vực","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Chân ý lĩnh vực sát phạt ngộ ra từ việc quan sát uy nghiêm thẩm phán chí cao của Tu La Huyết Kiếm Đài, sau khi triển khai sẽ áp chế mọi tà lực dị đoan, không ban thần vị.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Thường ký thiên về thần thạch mài kiếm, thần đan túc sát định tâm cùng thể ngộ chiến trận chấp pháp, phong mang lẫm liệt."},{"Tên":"Thần giới · Hải Thần Tẩm Điện","部":["Thần giới"],"Từ_khoá":["Cung Điện Uỷ Viên Hội","Hải Thần Tẩm Điện","Tẩm Điện Tầng Đỉnh Uỷ Viên Hội","Cư Sở Hải Thần"],"Thưởng_lần_đầu":{"Tên":"Hoàng Kim Thập Tam Kích Khởi Thủ Đồ Giải","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tâm đắc vẽ tay do Hải Thần đúc kết biến hoá viên dung của ba thức kích pháp đầu, công phòng binh khí nặng chuyển đổi tự nhiên như trời định, kiêm hàm khống chế lẫn trọng kích cuồng bạo.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tử Kim Ma Đồng Quan Tinh Bảo Kính","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo kính ngưng thần bên cửa sổ tẩm điện dùng để trông xa tinh vực hạ giới, mượn kính tu hành có thể gột rửa mạnh mẽ thần thức đôi mắt quan sát nhập vi.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Hãn Hải Từ Hàng Hộ Hựu Thần Phù","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Thần phù giữ mạng ngưng tụ từ tín ngưỡng xanh thẳm vô tận ôn dưỡng thành, kích phát lúc lâm nguy có thể hoá thành hư ảnh hoàng kim tam xoa chặn đứng một đòn tuyệt sát cùng đại giai.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra hải lộ ôn nhuận Thần giới, tiên trà an thần cùng thể ngộ tâm cảnh thống trù vạn giới, tĩnh mịch trang nghiêm."},{"Tên":"Thần giới Vân Hải · Mộc Ốc Ngân Đái Hà","部":["Thần giới"],"Từ_khoá":["Mộc Ốc Ngân Đái Hà","Ngân Đái Hà","Băng Hỏa Ma Trù Môn","Tiểu Viện Dung Niệm Băng"],"Thưởng_lần_đầu":{"Tên":"Băng Hoả Đồng Nguyên Điêu Đao Ma Thạch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Đá mài dao kỳ dị nhào nặn từ hàn ngọc thác nước Ngân Đái Hà cùng địa hoả tinh, mài giũa binh nhận khắc đao có thể ban cho kỳ hiệu phá phòng băng hoả giao dung.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ma Trù Gia Yến Bách Vị Thần Nhưỡng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Giai nhưỡng thất tình do Dung Niệm Băng đích thân ủ bằng tiên quả Thần giới, uống cạn một ly nhận mười ngày trạng thái \"Bách Vị Thông Thần\", thần thức cùng hồi khí đều tăng.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Thất Bỉnh Thần Đao Thần Lộ Đao Hồn Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lạc ấn đao hồn vô thượng truyền thừa từ Băng Hỏa Ma Trù lấy trù nhập đạo, dung tình vào đao, đao ý vô song và miễn dịch hoàn toàn phản phệ của tâm ma cảm xúc.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra linh rau quả tươi thần trù, tâm đắc đao công Bào Đinh giải ngưu cùng thể ngộ khói lửa ấm áp, thế ngoại đào nguyên."},{"Tên":"Thần giới Vân Hải · Thực Thần Dữ Cửu Thải Hoa Cốc","部":["Thần giới"],"Từ_khoá":["Thực Thần Hoa Cốc","Cửu Thải Hoa Cốc","Thần Vực Áo Tư Tạp","Cửu Thải Thần Nữ Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Kính Tượng Phục Khắc Bách Biến Thần Đậu Hạp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh đậu kỳ dị do Thực Thần Hoa Cốc bồi dục, trước trận chiến nuốt một hạt có thể tạm thời mô phỏng và thi triển một lần hồn kỹ phụ trợ chiêu bài của đồng minh cùng giai.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cửu Thải Hà Quang Tăng Phúc Bảo Quán","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Vương miện lưu quang ngưng kết từ cửu thải hoa lộ, kích hoạt trong đoàn chiến có thể khiến công phòng tốc độ cùng lượng xuất hồn lực thần lực toàn đội tăng tổng thể hai phần.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thực Thần Cửu Thải Phục Hoạt Thần Quang Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Chúc phúc giữ mạng có được nhờ tham ngộ áo nghĩa sinh cơ siêu phàm trong tuyệt kỹ dung hợp của song thần, lúc trọng thương hấp hối có thể cưỡng ép khoá chặt chân linh hồi xuân một lần.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường ký sản sinh nhiều mỹ thực kỳ trân Thần giới, cửu thải hoa mật cùng thể ngộ phối hợp phụ trợ đỉnh cấp, hoa nở rộ như gấm."},{"Tên":"Thần giới Vân Hải · Nguyên Tố Thần Vực","部":["Thần giới"],"Từ_khoá":["Nguyên Tố Thần Vực","Thất Đại Nguyên Tố Thần Điện","Hỏa Thần Thủy Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Thất Nguyên Tố Bình Hành Điều Hoà Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể sắc màu tản mát khi bảy hệ nguyên tố thần Phong, Hoả, Thuỷ, Thổ, Quang Minh, Hắc Ám, Không Gian luận đạo, hấp thu có thể tiêu trừ sự trì trệ khi liên kết kỹ năng đa thuộc tính trong cơ thể.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thủy Hỏa Song Thần Tương Tế Tâm Kinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển cộng hưởng nguyên tố do Thủy Thần và Hỏa Thần đời đầu đồng sáng tác, biến nguyên tố tương khắc từ đối kháng thành tăng phúc xoắn ốc, pháp thuật bộc phát tăng bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Vạn Tượng Nguyên Tố Triều Tịch Thánh Vực Thác","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bản dập lĩnh vực tụ hội luật động bản nguyên bảy đại nguyên tố, sau khi triển khai thì nguyên tố thiên địa quanh mình đều nghe điều khiển, áp chế cường địch đơn thuộc tính.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường được thần tinh nguyên tố các hệ độ thuần cao, cảm ngộ quy tắc tự nhiên cùng bút ký luận đạo của chủ thần, khí tượng muôn vàn."},{"Tên":"Thần giới Vân Hải · Phượng Hoàng Nham Tương Hồ","部":["Thần giới"],"Từ_khoá":["Phượng Hoàng Nham Tương Hồ","Phượng Hoàng Thần Vực","Xích Hoả Hồ Mã Hồng Tuấn"],"Thưởng_lần_đầu":{"Tên":"Thất Thủ Hoả Phụng Sí Viêm Lăng Vũ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lông vũ phượng hoàng rực rỡ trôi nổi trên mặt hồ nham thạch xích hoả, luyện vào võ hồn hoặc thần binh có thể tăng mạnh nhiệt độ ngọn lửa và khắc chế tà độc âm hàn.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Nham Tương Hồ Tâm Thuý Thể Xích Kim Tuỷ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh tuỷ xích kim ngưng kết vạn năm từ địa hoả nham tương Thần giới, tắm lửa tôi thể có thể rèn đúc gân cốt dương cương cường hoành không sợ Liệt Diễm thiêu đốt.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Thập Thủ Hoả Phụng Phần Thiên Niết Bàn Quyết","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển ngự hoả do Phượng Hoàng Chi Thần suy diễn đến cực hạn, thế công ngọn lửa như biển lửa cửu thiên trút xuống, lúc tuyệt cảnh càng có thể nhen nhóm lửa niết bàn nhanh chóng chữa lành.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra thần hoả tinh than, hoả linh quả tính liệt cùng tâm đắc không chiến bộc phát cuồng mãnh, sóng đỏ cuộn trào."},{"Tên":"Thần giới Vân Hải · Tình Dục Dữ Điệp Thần Phủ","部":["Thần giới"],"Từ_khoá":["Tình Dục Thần Điện","Điệp Thần Phủ","Tình Dục Dữ Điệp Thần Phủ","Hạo Đông Thần Phủ"],"Thưởng_lần_đầu":{"Tên":"Quang Chi Nữ Thần Thôi Xán Điệp Dực Bội","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc bội ngưng kết thần vận khúc xạ từ lăng kính quang minh của Điệp Thần, đeo khi phi hành lưu quang dâng tràn, có thể khúc xạ làm lệch chùm tia năng lượng tầm xa cùng giai.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Linh Mâu Hạo Hãn Thần Thức Quan Tưởng Pháp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn thao túng vi mô tinh thần lực tối cao do Tình Tự Chi Thần thế hệ mới tinh tuyển, tạo nghệ phân tâm đa khống, quấy nhiễu tinh thần và kiến tạo ảo cảnh tăng vọt.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tử Kim Điệp Long Dung Hợp Thần Uy Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Thần ấn đồng tâm khắc ghi chân ý cộng hưởng giữa thất tình cảm xúc và Quang Minh Long Điệp, tăng mạnh uy năng dung hợp hợp kích và độ dẻo dai của bản nguyên tinh thần.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận Ngưng Thần Băng Lộ, Quang Minh Điệp Phấn cùng cảm ngộ ăn ý song tu thần hồn, thanh huy rực rỡ."},{"Tên":"Thần Giới Vân Hải · Chiến Thần Và U Minh Thần Điện","部":["Thần giới"],"Từ_khoá":["Chiến Thần Thần Điện","Tốc Độ Thần Điện","Chiến Thần Và U Minh Thần Điện","Mộc Bạch Trúc Thanh Phủ"],"Thưởng_lần_đầu":{"Tên":"Tốc Độ Chi Thần Lược Ảnh Thần Ngoa","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến ngoa ám ảnh do Tốc Độ Chi Thần đích thân gia trì minh văn khinh linh, đột kích cự ly ngắn gần như dịch chuyển tức thời không tiếng động, cướp công rút lui nhanh tuyệt đỉnh một thời.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chiến Thần Phá Diệt Kim Quang Quyền Thao","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Găng quyền nặng thấm nhuần thần lực cương mãnh trăm trận sa trường của nhị cấp Chiến Thần, đón đỡ trực diện thần tráo hộ thể mang sức xuyên thấu chấn nứt cực mạnh.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"U Minh Bạch Hổ Thí Thần Hợp Kích Ý","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Chiến ý dung hợp thú hồn đỉnh cao vượt qua phàm trần tu đến Thần giới, công tốc và sát thương cuồng bạo hợp nhất hoàn mỹ, có thể vượt giai xé rách phòng tuyến cường địch.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày hay ra vuốt sắt thần thiết sắc bén, cương nhu tịnh tế thiết tha lục cùng thể ngộ chém giết cực tốc, sắc bén can trường."},{"Tên":"Thần Giới · Ba Mươi Sáu Trụ Đổ Chiến Đài","部":["Thần giới"],"Từ_khoá":["Ba Mươi Sáu Trụ Đổ Chiến Đài","Ba Mươi Sáu Niệm Lực Trụ","Thần Giới Đổ Chiến Lôi Đài"],"Thưởng_lần_đầu":{"Tên":"Niệm Lực Quang Mạc Kháng Chấn Hộ Phù","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phù lục tử kim lấy từ quang tráo cách ly của lôi đài đổ chiến, kích hoạt có thể mở ra kết giới độc lập không tiết lộ khí tức để phòng bị người khác can thiệp ám toán.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chúng Thần Bác Dịch Phá Cục Binh Sách","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Binh quyển tái hiện huyền cơ dàn trận hoán vị trong đoàn chiến đỉnh cao giữa hai phái thủ thành và khuếch giới, điều phối chỉ huy chiến điểm nóng nhiều chọi nhiều như có thần trợ.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Bách Trụ Kình Thiên Hạo Hãn Niệm Lực Hạch","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh hạch niệm lực độ tinh khiết cao ngưng tụ từ sự cộng hưởng của ba mươi sáu cây niệm lực trụ, sau khi hấp thu khiến tinh thần chi hải và nội hàm lĩnh vực tăng vọt một mảng lớn.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ra nhiều toái tinh niệm lực thuần khiết, cảm ngộ phục bàn đối quyết lôi đài cùng trạng thái ý chí chiến đấu chịu áp lực, khí quán trường hồng."},{"Tên":"Thần Cấm Chi Địa · Hồ Tâm Cổ Bảo","部":["Thần giới"],"Từ_khoá":["Hồ Tâm Cổ Bảo","Thần Cấm Cổ Bảo","Kim Long Long Kiển Địa Cung"],"Thưởng_lần_đầu":{"Tên":"Cổ Bảo Phong Ma Tỏa Thần Liên Đoạn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đoạn xích thần thiết quy tắc từng dùng để giam khóa thần thú cuồng bạo, rèn lại thành phòng cụ hoặc dây trói địch có thể áp chế mạnh mẽ khí huyết sôi trào của đối thủ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lôi Long Nê Đàm Song Thú Tinh Phách Châu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo châu khí huyết lôi thổ phát tán từ hai đại thần thú trấn thủ ngoại vi cổ bảo, luyện hoá có thể kiêm cả kháng tính cuồng lôi lẫn thể phách cường nhuận tá lực đầm lầy.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Kim Long Bản Nguyên Thập Bát Phong Thần Tủy","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng thần tủy khí huyết phá diệt thuần túy lưu lại trên thạch trụ cổ bảo khi kén rồng vỡ ra, giải phóng dần thần lực theo phân đoạn tu vi, chiến lực nhục thân vô song.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ngẫu nhiên nhận phù thạch phá cấm, vảy tàn viễn cổ Long tộc cùng thể ngộ ý chí bảo vệ người thân nơi nghịch cảnh cực đoan, mê vụ sâm nghiêm."},{"Tên":"Hủy Diệt Thành Bảo · Nguyên Tội Giáo Trường","部":["Thần giới"],"Từ_khoá":["Nguyên Tội Giáo Trường","Hủy Diệt Giáo Trường","Thần Phạt Đại Trận Giáo Trường","Thất Đại Nguyên Tội Thần"],"Thưởng_lần_đầu":{"Tên":"Bạo Nộ Tham Lam Song Văn Chiến Kích","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trọng kích màu tím sẫm còn sót lại sau các trận diễn võ tại Nguyên Tội giáo trường, mỗi lần giao phong va chạm có thể hút nhẹ lực lượng phân tán của đối thủ để chồng tầng hung uy cho đòn đánh kế tiếp.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Nguyên Tội Cộng Hưởng Liên Phòng Trận Đồ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí quyển giải mã nguyên lý kết trận đồng nguyên cộng khí của chư thần nguyên tội, tiểu đội mượn trận liên động có thể bổ khuyết và khoá chặt hoàn toàn điểm yếu của mọi người.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thần Phạt Đại Trận Hủy Diệt Lôi Trì Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ một luồng bản nguyên tử lôi tịch diệt của Thần Phạt đại trận nguyên tội, khi mở lĩnh vực sẽ giáng hủy diệt lôi phạt từ trên trời xuống gây trọng thương cho toàn bộ cường địch trong phạm vi.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày hay ra ma lôi thạch đen tím, nguyên liệu tu bổ thần giáp cao giai cùng chiến pháp hợp kích bá đạo, lôi vân cuồn cuộn."},{"Tên":"Thần Giới · Thiện Lương Và Tà Ác Thần Vương Điện","部":["Thần giới"],"Từ_khoá":["Thiện Lương Thần Vương Điện","Tà Ác Thần Vương Điện","Cơ Động Liệt Diễm Thần Điện","Thiện Ác Song Vương Điện"],"Thưởng_lần_đầu":{"Tên":"Bính Hoả Đinh Hoả Điều Hoà Thánh Bôi","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chén rượu xích kim vương vấn dư vận của âm dương miện Tửu Thần, rót nước suối tầm thường vào cũng hoá thành mỹ tửu ấm áp dưỡng dương khí, uống vào nhanh chóng phục hồi thần hồn tổn hao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hồng Liên Thiên Hoả Tịnh Thế Tâm Kinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tâm pháp khống hoả hồng liên chí thuần do nhị đại Thiện Lương Thần Vương Liệt Diễm truyền lại, ngọn lửa ôn nhuận nhưng thiêu rụi mọi tội nghiệt tà độc thế gian, không làm tổn thương đồng minh.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thiện Ác Lưỡng Cực Hỗn Độn Thẩm Phán Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tham ngộ chí lý giao dung giữa thánh hoả Bính Đinh cực hạn và bản nguyên thiện ác, khiến công phòng kiêm toàn thần vận kép: thủ hộ từ bi và tài quyết vô tình.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ra nhiều mỹ tửu tiên nhưỡng Thần giới, cảm ngộ cân bằng âm dương cùng thần tinh hoả hệ thuần khiết, thánh khiết uy nghiêm."},{"Tên":"Thần Giới Biên Duyên · Thời Không Loạn Lưu Tiền Tiêu","部":["Thần giới"],"Từ_khoá":["Thời Không Loạn Lưu Tiền Tiêu","Loạn Lưu Ngoại Bích","Thần Giới Biên Duyên Tiêu Trạm"],"Thưởng_lần_đầu":{"Tên":"Định Không Mao Thạch Hộ Thân Yêu Bài","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ bài mỏ neo tinh thần nặng nề do tuần liệp giả biên phòng Thần giới đeo bên mình, khi gặp phong bão không gian hoặc loạn lưu truyền tống có thể giữ vững thân hình không bị thổi bạt.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Loạn Lưu Triều Tịch Quan Tinh Bí Lục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản chép tay độc nhất ghi lại điềm báo và quy tắc tránh nạn của bão tố thời không vũ trụ vạn năm mới gặp một lần, năng lực cảm tri không gian và cảnh báo nguy cơ tăng mạnh.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Phá Bích Khấp Huyết Bất Khuất Thần Chướng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ ý chí thủ hộ bi tráng khi chúng thần hợp lực đâm rách ngoại bích loạn lưu thời không, giương khiên chắn trong tuyệt cảnh có thể chống đỡ đòn đánh vượt xa bản thân.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận kỳ thạch được loạn lưu gột rửa, tinh sa thứ nguyên hư không cùng thể ngộ giữ đất nơi tuyệt cảnh, cương phong vun vút."},{"Tên":"Thần Giới · Phá Hoại Thần Phủ Đệ","部":["Thần giới"],"Từ_khoá":["Phá Hoại Thần Phủ Đệ","Đại Lực Thần Phủ","Chu Duy Thanh Thần Phủ"],"Thưởng_lần_đầu":{"Tên":"Thiên Châu Ngưng Hình Bách Biến Hộ Cụ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo cụ hộ thân luyện chế theo pháp môn ngưng hình thể phách thiên châu của dị giới, có thể tùy ý chuyển đổi tức thì giữa giáp tay búa nặng và giáp nhẹ ôm sát người.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Vô Song Đại Lực Phá Giáp Thần Quyền Phổ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí truyền phát lực cương mãnh vô song của thần linh cấp một Phá Hoại Thần, gom toàn bộ kình lực toàn thân vào một điểm oanh ra, chuyên phá hộ thuẫn quy tắc cùng thành kiên cố.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tiềm Long Phản Thủy Quỷ Đạo Kỳ Mưu Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh ngộ mưu lược kinh thế nếm mật nằm gai ẩn nhẫn, một đòn then chốt đập tan toàn cục của cường địch, đòn đầu tập kích phá trận ắt kèm kỳ hiệu trọng thương tan rã.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra thần đan tăng lực, tạ tay thần thiết hạng nặng cùng tâm đắc thực chiến cương trung đới trá, tàng phong thủ chuyết."},{"Tên":"Thần giới Quang Chi Tử·Trụ Quang Định Thần","部":["Anh hùng truyện"],"Từ_khoá":["Thần giới Quang Chi Tử","Quang Minh Thần giới","Trụ quang Định Thần","Thần vực Quang Chi Tử"],"Thưởng_lần_đầu":{"Tên":"Cuộn trục trị liệu thánh diệu thuần bạch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cuộn trục thánh quang thuần chính do Quang Minh Thần giới ngưng tụ, mở ra có thể lập tức xua tan nguyền rủa hắc ám của toàn đội và chữa lành mạnh mẽ trọng thương trong ngoài.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Minh Tưởng Lục Dung Hợp Không Gian Quang Ám","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản thảo tâm đắc thể ngộ ma pháp đa hệ cùng dung hợp của Quang Minh Thần Vương Trường Cung Uy, sau khi tu tập độ thân hòa quang minh và không gian cùng thần thức tinh tiến mạnh mẽ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Vần Điệu Sáng Thế Thánh Kiếm Chư Thần Chi Vương","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng kiếm ý hộ vệ quang minh chí cao lưu truyền từ hạch tâm trụ cự kim sắc Định Thần, ban cho hình thức ban đầu của thánh vực quang minh vạn tà bất xâm, không vượt giai.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra thần tinh quang minh thuần tịnh, lông vũ quang Định Thần cùng cảm ngộ thống ngự của minh chủ khiêm hòa, thánh huy phổ chiếu."},{"Tên":"Thần giới Tiên Đế·Thiên Đình Duy Ngã Độc Tiên","部":["Anh hùng truyện"],"Từ_khoá":["Thần giới Tiên Đế","Thần giới Duy Ngã Độc Tiên","Thiên Đình Duy Ngã Độc Tiên","Tiên Cung Thiên Đình"],"Thưởng_lần_đầu":{"Tên":"Cửu Chuyển Bồi Nguyên Tiên Đan Thiên Đình","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kim đan tiên gia thuần chính do đan phòng Tiên Cung tu chân phương Đông luyện chế, uống vào cố bản bồi nguyên, gột rửa trọc khí và làm tràn đầy tu vi đan điền một cách vững chắc.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tổng Quyết Bổng Pháp Thiên Quân Trừng Hải","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt học gậy nặng cương mãnh uy chấn tiên giới của Tiên Đế Hải Long, một gậy vung ra như lật nghiêng bốn biển núi non trùng điệp, cực kỳ phù hợp với khí võ hồn cường công.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Quang Hộ Thể Hỗn Độn Xá Lợi Phật Tổ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ánh kim tường thụy vương vấn khí hỗn độn và mười tám viên xá lợi Phật Tổ hộ giới, bảo hộ thần hồn bất diệt và hóa giải mạnh mẽ xung kích từ quy tắc dị chủng.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra tiên quả quỳnh tương Thiên Đình, ngọc giản phù lục tu chân cùng tâm cảnh tiên gia tiêu dao, thụy khí nghìn dải."},{"Tên":"Thần giới Cuồng Thần·Đỉnh Cuồng Thần Sơn","部":["Anh hùng truyện"],"Từ_khoá":["Thần giới Cuồng Thần","Đỉnh Cuồng Thần Sơn","Lôi Tường Chiến Thần Vực"],"Thưởng_lần_đầu":{"Tên":"Rượu Chiến Hỗn Huyết Ba Tộc Người Ma Thú","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Huyết nhưỡng cuồng chiến nồng độ cao hào sảng uống trên đỉnh Cuồng Thần Sơn, lâm trận uống cạn nhận 7 ngày trạng thái \"Cuồng chiến không sợ hãi\", giảm bớt đau đớn bùng nổ tăng vọt.","Điểm_rơi":"Hiệu_ứng_đang_có"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thập Nhị Hắc Dực Quyết Đọa Lạc Thiên Sứ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí điển xung sát không chiến tốc độ cao dung hợp thánh lực quang minh cùng hắc ám ma dực, mở ra cánh năng lượng va đập xuyên thấu kinh thế hãi tục.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Chân Ý Va Đập Phá Giới Cuồng Thần Khải","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ chiến hồn bá liệt của Cuồng Thần Lôi Tường khi dùng thần khải nhục thân va chạm mạnh mở rộng thông đạo hỗn độn, tuyệt cảnh xung phong có thể đâm nát mọi phong tỏa cùng đại giai.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường được đá mài dao cuồng chiến, mảnh tàn giáp thiết huyết cùng chiến ý ngông cuồng bách chiết bất nạo, thương lương hào mại."},{"Tên":"Thần giới Tử Thần·Cô Phong Minh Vương","部":["Anh hùng truyện"],"Từ_khoá":["Thần giới Tử Thần","Thần giới Thiện Lương Tử Thần","Cô Phong Minh Vương"],"Thưởng_lần_đầu":{"Tên":"Ngọc Bội Hồi Xuân Sinh Sinh Bất Tức","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc ấm ẩn chứa chân khí nội gia thuần hậu của Sinh Sinh Quyết từ A Ngốc, đeo sát người khiến khí huyết nội lực tuần hoàn không dứt, chiến đấu lâu cực khó kiệt sức.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kiếm Phổ Phá Hồn Minh Tự Cửu Quyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kiếm quyết sắc bén dung hợp song diện bản nguyên thần thánh cùng tử vong minh giới làm một lò, mũi kiếm vừa có thể siêu độ oán linh cũng có thể chém diệt sinh cơ cường địch.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Phụ Ảnh Minh Vương Bất Diệt Thủ Hộ Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm triệu lạc ấn thủ hộ phụ ái vĩ đại dốc hết toàn giới bảo vệ con, khi chịu tuyệt sát tất tử tự động hiện ra hư ảnh Minh Vương đón đỡ một lần trọng kiếp.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh dễ được u minh hàn thiết, thể ngộ tĩnh tu cô phong cùng cảm ngộ cân bằng hai cực sinh tử, tịch tĩnh trầm mặc."},{"Tên":"Thần giới Không Tốc Tinh Ngân·Đại Điện Dữ Liệu","部":["Anh hùng truyện"],"Từ_khoá":["Thần giới Không Tốc Tinh Ngân","Thần giới Thiên Đế","Tinh Vực Không Tốc","Đại Điện Dữ Liệu"],"Thưởng_lần_đầu":{"Tên":"Vòng Tay Lệch Hướng Hạt Năng Lượng Cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Máy tạo khiên hộ thuẫn di động do Thần giới dị năng công nghệ cao sản xuất, thông qua tính toán chuẩn xác góc đạn đạo để làm lệch hướng tia xạ và ám khí bắn dồn dập của địch.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phương Pháp Tu Luyện Vũ Trụ Khí Hắc Ám Không Gian","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hệ thống tu luyện dị năng thống nhất xé rách không gian cùng thôn phệ hắc ám của Thiên Đế Thiên Ngân, tăng cường mạnh mẽ độ chính xác của bước nhảy không gian và chưởng khống năng lượng ám.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Siêu Toán Trung Ương Không Tốc Thôi Diễn Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Nhận máy tính thần lực Không Tốc phụ trợ chải chuốt sức mạnh tính toán thức hải, suy diễn chiến cục, phân tách trận pháp và thao túng hạm đội nhanh như ánh lửa chớp điện.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra khối tinh thể tím đen năng lượng cao, trận đồ vật lý thiên thể cùng gia trì sức mạnh tính toán tinh mật, khoa kỹ huyền ảo."},{"Tên":"Thần giới Cầm Đế·Thúy Trúc Viện Đông Long Bát Tông","部":["Anh hùng truyện"],"Từ_khoá":["Đông Long Bát Tông","Thúy Trúc Viện","Cầm Tông","Trúc Tông"],"Thưởng_lần_đầu":{"Tên":"Kiếm Thùy Thanh Phong Ngạo Trúc Kiếm Ý","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tua kiếm xanh biếc do các đời kiếm tu Trúc Tông ôn dưỡng, buộc trên binh khí thì ra chiêu thanh linh kiên nhận, thà gãy chứ không cong phá trừ chiêu số hư vọng.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cầm Kỳ Thư Họa Tứ Tông Hợp Trận Lục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Sách bí mật kỳ môn tinh diệu dùng âm luật, thế cờ, bút ý, họa cảnh khốn địch hoặc thần của Văn Tông Đông Long, khống chế cục diện quần chiến tao nhã mà chí mạng.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Khúc Chiến Anh Hồn Tinh Trung Chấn Thiên Cầm","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Phổ chiến thần âm vô thượng cảm triệu quân hồn bất khuất hiển hóa trợ trận, khi gảy tấu chiến lực toàn quân sôi trào và ngưng tụ thiết kỵ anh hồn đánh tan quân địch.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra trà măng trúc tím, vật liệu kim trúc tím phá giáp cùng phong cốt Thanh Nhã văn võ kiêm tu, bóng trúc lay động."},{"Tên":"Trận Địa Tháp Tử Quang·Trung Khu Thần Giới Đấu La","部":["Anh hùng truyện"],"Từ_khoá":["Tháp Tử Quang","Tháp Truyền Thần","Trung Khu Thần Giới Đấu La","Trận Thủ Tháp Thần Cấp"],"Thưởng_lần_đầu":{"Tên":"Khối Tinh Thể Tăng Biên Cực Hàn Tháp Truyền Thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể dẫn lạnh thần cấp còn sót lại khi Hoắc Vũ Hạo khắc hạch tâm cực hàn, khảm vào trang bị hệ băng có thể khiến phạm vi bức xạ hàn khí mở rộng 50%.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản Đồ Tiêu Cự Liên Động Chín Tòa Tử Quang","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trận đồ hồn đạo đỉnh phong ngưng tụ sức mạnh chúng thần một giới để vượt giai oanh thương Thần Vương, tạo nghệ thiết kế trận liệt pháo chính chiến hạm cùng hồn đạo đăng phong tạo cực.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Lõi thống ngự toàn cục Linh Mâu thần cấp","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Kết tinh thần thức cực hạn xâu chuỗi chín tháp một then chốt không chút sai sót, tăng vọt dung lượng biển tinh thần và uy năng dẫn đường chính xác siêu tầm xa.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ra nhiều bột vàng khắc ấn thần cấp, tinh thạch nạp năng lượng thủ tháp cùng tâm đắc trận chiến lấy yếu thắng mạnh, hàn quang lẫm liệt."},{"Tên":"Cổ Thần Di Tích · Hẻm núi quyết chiến ba đường","部":["Anh hùng truyện"],"Từ_khoá":["Hẻm núi quyết chiến ba đường","Đường giữa Chúng Thần Chi Chiến","Hẻm núi Cổ Thần"],"Thưởng_lần_đầu":{"Tên":"Miếng đệm đế giày chiến kháng áp trọng lực cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Miếng đệm giày tăng trọng mài từ đá cứng Cổ Thần di tích, sau khi thích nghi khổ tu trọng lực gấp mười lần tháo ra có thể khiến thân pháp thường ngày nhanh như Quỷ Mị.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ghi chép giao đấu phá chiêu Thần Vương sáu giới","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo quyển võ đạo quan sát cự ly gần sự va chạm tuyệt học xuyên giới giữa Quang Minh, Cuồng Thần, Tiên Đế, Tử Thần, mở rộng tầm mắt cùng năng lực phá chiêu.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tử Tinh Phật xá lợi nhân giả vô địch","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Phật bảo hộ thân xuyên giới chứng kiến sự cộng hưởng từ tâm lượng lớn lao xả thân cứu địch, thường xuyên đeo giúp đạo tâm sáng tỏ không tì vết và hoá giải một lần sát kiếp nhân quả chí mạng.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ngẫu nhiên nhận được tàn sắt tia lửa va chạm thần binh, đá tôi thể trọng lực cao cùng thể ngộ dung hợp trăm nghề chư thiên."},{"Tên":"Rìa lỗ đen · Điểm quan sát khe nứt bão táp","部":["Anh hùng truyện"],"Từ_khoá":["Hố đen","Điểm quan sát khe nứt bão táp","Vành đai bụi lỗ đen","Khe hở bão vũ trụ"],"Thưởng_lần_đầu":{"Tên":"Kính mực tinh chống bão từ hộ hồn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kính tinh thể bảo vệ mắt cách ly ánh sáng vặn vẹo cực đoan cùng hiện tượng chóng mặt do bão từ nơi rìa lỗ đen, giữ thị giác chuẩn xác trong tinh vực khắc nghiệt và ảo trận.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bí thuật viễn cảm huyết mạch vạn dặm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thần niệm bí pháp nương theo khe hở chớp nhoáng của bão vũ trụ để khóa chặt phương vị người thân hoặc mốc định vị, tìm người truyền tin xuyên sao xuyên giới vĩnh viễn không mất liên lạc.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Cát then chốt xoay chuyển năm tháng thời gian","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh sa kỳ dị vướng đọng dư vận vặn vẹo thời không hàng ngàn năm ở chân trời sự kiện lỗ đen, tham ngộ có thể đắc được một tia huyền cơ né tránh nhờ sai lệch tốc độ dòng thời gian.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày hay ra mảnh vỡ tinh thần vặn vẹo, tâm đắc minh tưởng kháng lực hút cùng trạng thái niềm tin ngóng vọng cố hương."},{"Tên":"Định Thần Trận · Không vực công cộng đồng minh sáu giới","部":["Anh hùng truyện"],"Từ_khoá":["Đồng minh sáu giới","Sáu đại Thần giới","Hàng ghế quan chiến ngoài không gian","Không vực Định Thần Trận"],"Thưởng_lần_đầu":{"Tên":"Huy hiệu đồng minh san sẻ năng lượng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Huy hiệu bạch kim đúc theo minh ước cân bằng năng lượng sáu giới, cùng đồng đội đeo có thể san sẻ trọng thương bộc phát đơn thể phải gánh chịu cho nhau.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Khúc hòa minh hộ pháp thần quyến bảy giới","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp cộng hưởng êm dịu dàn trận ngoài không gian cố thủ hậu phương của gia quyến các Thần Vương, tăng mạnh hồi khí hậu cần và độ ổn định khiên hộ thể của toàn đội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Bạch quang chướng Định Hải chư giới đồng tâm","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Kết giới ánh sáng trắng thuần khiết hội tụ từ bảy tòa Thần giới gạt bỏ tư kiến phó thác sinh tử, sau khi triển khai có thể giữ vững một phương tịnh thổ không thể phá vỡ trong tuyệt cảnh.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày ra nhiều kỳ quả tặng phẩm xuyên giới, thiệp lễ ngoại giao đồng minh cùng thường thức tu hành dị giới, tương trợ lẫn nhau."},{"Tên":"Then chốt Đấu La Thần giới · Sảnh gia yến Ma Trù","部":["Anh hùng truyện"],"Từ_khoá":["Sảnh gia yến Ma Trù","Nhà ăn nhà gỗ then chốt","Sảnh gia yến Thần giới"],"Thưởng_lần_đầu":{"Tên":"Canh đoàn viên ấm lòng an thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Canh tiên ấm dạ xoa dịu nỗi lo âu phiêu dạt xuyên giới, sau khi dùng mệt mỏi tinh thần của toàn viên quét sạch hoàn toàn, tốc độ hồi phục tăng đáng kể.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bảo điển điều dưỡng bách vị hoá thần","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí phương thực bổ ghi chép cách dùng tiên thực tầm thường để điều hòa xung đột thần lực giữa các hệ thống khác nhau, trù nghệ nghề phụ cùng tạo nghệ đan thiện tăng vọt.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Ấn thần diên thất tình đại bổ phá chướng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Gia hộ niệm lực thân tình hoan hỷ ngưng tụ từ đại gia yến long trọng, nhận ba mươi ngày trạng thái \"Thần hồn viên mãn\", xung kích bình cảnh đại quan như chẻ tre.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày hay nhận được điểm tâm tinh xảo của thần trù, linh quả trà tiên cùng thể ngộ chữa lành ấm áp khi người nhà đoàn tụ."},{"Tên":"Đại Thần Khuyên · Sáng Thế Thánh Nhạc","部":["Anh hùng truyện"],"Từ_khoá":["Sáng Thế Thánh Nhạc","Mười Hai Thần Vương Thánh Nhạc","Núi nghị sự Đại Thần Khuyên"],"Thưởng_lần_đầu":{"Tên":"Bồ đoàn ngộ đạo đỉnh mây Thánh Nhạc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bồ đoàn tụ linh bện bằng tiên thảo sơ sinh của Đại Thần Khuyên, ngồi lên minh tưởng tăng bốn mươi phần trăm tốc độ hấp nạp nguyên lực trời đất cùng khí tiên linh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản rập pháp điển luân phiên mười hai Thần Vương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản rập đá vàng khắc trật tự chí cao dung hợp bảy giới, tham ngộ có thể tăng mạnh uy vọng thống ngự trăm tộc tông môn cùng định lực tinh thần.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Ấn bản nguyên mênh mông Thần giới hằng tinh","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tắm mình trong lễ tẩy lễ bản nguyên siêu Thần giới tân sinh có thể lượng sánh ngang hằng tinh, củng cố toàn diện tầng thứ sinh mệnh và giới hạn trần chịu tải của lĩnh vực.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày hay ra sương tinh tiên linh bẩm sinh, dư âm luận đạo của chư vương cùng thể ngộ khai thiên lập địa hào hùng."},{"Tên":"Đại Thần Khuyên · Thúy Trúc Tân Vực","部":["Anh hùng truyện"],"Từ_khoá":["Thúy Trúc tân vực","Rừng trúc Đại Thần Khuyên","Biển trúc Tử Đế"],"Thưởng_lần_đầu":{"Tên":"Hộ cổ tay cự lực Tử Tinh Bỉ Mông","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ cổ tay vương dính kình lực tử tinh bá đạo của Tử Đế - Bỉ Mông hoàng cộng sinh, vung đòn cận chiến cương mãnh trầm hùng, kiêm phá khiên ma pháp và khiên hồn đạo.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giọt sương cổ thụ tự nhiên tinh linh An Nhã","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Linh lộ thanh hương ngưng tụ từ cổ mộc tân vực do Tinh Linh Nữ Vương dị giới vun trồng, uống vào tăng mạnh mức độ thân hoà với cây cỏ tự nhiên và kéo dài sinh cơ dồi dào.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Trận đồ thần âm trúc hải đìch hồn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Trận đồ tịnh tâm thiên lại bao phủ toàn bộ Thúy Trúc tân vực, triển khai có thể khiến quân bạn tinh thần thanh sảng, ý chí chiến đấu quân địch tiêu tan không đánh mà lui.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày sản sinh nhiều gỗ trúc linh tân vực, trà thanh âm an thần cùng thể ngộ dung hợp ma võ dị giới, xanh biếc mơn mởn."},{"Tên":"Đại Thần Khuyên · Cảng tuần hàng biển sao Hỗn Độn","部":["Anh hùng truyện"],"Từ_khoá":["Cảng tuần hàng biển sao Hỗn Độn","Đài quan sát tìm quê","Cảng sao Đại Thần Khuyên"],"Thưởng_lần_đầu":{"Tên":"Linh ngọc truyền tin định tiêu biển sao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh ngọc mẹ con dù cách nhau bao nhiêu hệ sao đều có thể lưu lại một tia cảm ứng mỏng manh, viễn chinh thám hiểm không lo mất liên lạc hoàn toàn với bản doanh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thuấn độn ngự không theo dòng khí Hỗn Độn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật thân pháp thích nghi với việc tuần du biển sao đa chiều vũ trụ tân sinh, chuyển hướng cực kỳ linh hoạt trong chân không cùng dòng loạn lưu, đồng thời tiết kiệm mạnh mẽ thần lực và hồn lực.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Đạo bàn tinh đồ vạn giới quy hàng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh bàn huyền ảo ghi chép tọa độ các hệ sao sinh mệnh dọc đường Đại Thần Khuyên tuần hàng vũ trụ, tăng mạnh khí vận kỳ ngộ khi thăm dò tinh vực chưa biết.","Điểm_rơi":"khác"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ngày dễ nhận được vẫn sắt kỳ dị vũ trụ, ghi chép hải trình liên sao cùng thể ngộ khoáng đạt trước biển sao mênh mông."},{"Tên":"Đại Thần Khuyên · Then chốt sao diễn toán Thiên Đế","部":["Anh hùng truyện"],"Từ_khoá":["Thiên Đế Diễn Toán Tinh Xu","Đại Thần Khuyên Không Tốc Điện","Tam Tử Tinh Tân Xu"],"Thưởng_lần_đầu":{"Tên":"Chip phòng ngự ma trận đa chiều","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mô-đun phụ trợ dung hợp phù văn thần lực và logic siêu toán, lắp vào cơ giáp hoặc hộ tráo hồn đạo có thể tự động tối ưu hoá phân phối năng lượng chống phá khiên.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giáo trình né tránh độ cong thời không","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỹ khoa học dịch chuyển vi mô nửa bước để tránh nạn nhờ phán đoán trước trọng lực và độ cong công kích, né tránh oanh tạc diện rộng với tiêu hao nhỏ nhất.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hạch cộng hưởng dị năng bản nguyên vũ trụ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh hạch tím đen đả thông rào cản giữa diễn toán công nghệ và tu chân huyền huyễn, khiến độ chính xác khống chế tinh thần và độ tương thích đa hệ thống đạt đến hoàn mỹ.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra linh kiện phù văn chuẩn xác, quyển đo đạc tính toán thời không lệch vị và cảm ngộ phá cục lý tính."},{"Tên":"Đại Thần Khuyên · Bát Chu Toả Xu Thần Đài","部":["Anh hùng truyện"],"Từ_khoá":["Bát Chu Toả Xu Thần Đài","Toả Xu Kỷ Niệm Đài","Thất Xu Hợp Nhất Đài"],"Thưởng_lần_đầu":{"Tên":"Cốt thứ phản bổ xích thôn phệ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Gai nhọn hộ tí mô phỏng nguyên lý thôn phệ thanh lọc năng lượng dị chủng của Bát Chu Mâu, khi đỡ đòn cận chiến có thể hút nhẹ kình lực địch để bù đắp tiêu hao bản thân.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ngụy Siêu Thần Khí ôn dưỡng đoán cốt lục","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tâm đắc vô thượng thuật lại chi tiết cách thức trải qua vạn năm ôn dưỡng một khối ngoại phụ hồn cốt bậc thấp lột xác từng bước đến thần cấp, tăng gấp bội thu hoạch dung hợp cốt.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Cốt vận ngoại phụ hỗn độn Bát Chu Toả Thiên","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ tám đạo cốt ý kim mang hỗn độn khoá chặt trung khu thất giới không tan, khiến hồn cốt hoặc khí vật hộ thân của bản thân đạt được thần uy khoá địch nuốt năng cực mạnh.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra vật liệu tơ vàng hỗn độn, tôi luyện lộ ngoại phụ hồn cốt và cảm ngộ con bài lật kèo tuyệt cảnh."},{"Tên":"Ngạo Lai Thành · Xưởng rèn Mang Thiên","部":["Đấu La 3"],"Từ_khoá":["Mang Thiên Công Tác Thất","Phố Thợ Rèn Ngạo Lai Thành","Phòng rèn Mang Thiên"],"Thưởng_lần_đầu":{"Tên":"Tâm đắc đề thuần trầm ngân Bách Đoán","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Yếu quyết vỡ lòng thuật lại chi tiết cách nghe âm biện nhiệt để loại bỏ tạp chất kim loại, người mới bước vào nghề phụ rèn đúc học xong xuất hàng vững vàng không hỏng phôi liệu.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cao bổ khí huyết hải thú cao năng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cao hải thú cô đặc chuyên nấu cho học đồ trời sinh thần lực và khí huyết cao, uống vào nhanh chóng bù đắp sự đói khát hao tổn do khổ tu rèn sắt mang lại.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Kim chuỳ ấn vỡ lòng Thiên Đoán Hữu Linh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh ngộ chân ý chuỳ tâm trao cho sắt nguội tiếng vang sinh mệnh đầu tiên, giúp rèn đúc đột phá Thiên Đoán nhất phẩm cùng Linh Đoán tiếp theo nước chảy thành sông.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra thỏi tinh thiết Bách Đoán, tạp dề da chống bỏng và cảm ngộ thể năng vung chuỳ vững chắc, lửa lò ấm áp."},{"Tên":"Đông Hải Thành · Học viện Đông Hải","部":["Đấu La 3"],"Từ_khoá":["Đông Hải Thành","Học viện Đông Hải","Học viện Đông Hải Thành","Lớp Không Đông Hải","Phòng học lớp Không"],"Thưởng_lần_đầu":{"Tên":"Bài giảng Thiên Sương Kiếm Bộ của Vũ Trường Không","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bộ pháp kiếm thuật đột kích cực giản thực chiến do danh sư cao lãnh đích thân truyền dạy, vứt bỏ mọi màu mè thừa thãi, cướp công một kiếm phong hầu ở trung hạ giai.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp cơm bồi nguyên khí huyết đặc cung lớp Không","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Món thịt hồn thú quý hiếm phối chế theo tiêu chuẩn dinh dưỡng giáp đẳng, ăn liền ba ngày nhận trạng thái “Khí huyết dồi dào”, hiệu suất tu luyện thể phách tăng mạnh.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Ngọc bội kiếm hộ thân Băng Thiên Tuyết Nữ sương ngân","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một mặt ngọc bội kiếm màu lam băng phong ấn kiếm khí sương lạnh buốt giá cấp Siêu Cấp Đấu La, gặp cường địch vây sát chí mạng có thể tự động chém ra kiếm mạc băng phong giải vây.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận phiếu học bổng Liên Bang Tệ, đồ bảo hộ đối kháng thực chiến và thể ngộ ràng buộc bạn học thiếu niên."},{"Tên":"Đông Hải Thành · Hiệp hội Thợ rèn Đông Hải","部":["Đấu La 3"],"Từ_khoá":["Hiệp hội Thợ rèn Đông Hải","Hiệp hội Rèn đúc Đông Hải","Phân hội Rèn đúc Đông Hải Thành"],"Thưởng_lần_đầu":{"Tên":"Hộp huy chương đồng tím thợ rèn cấp 3","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộp chứng nhận kèm theo hai khối quặng thô Lam Dựng Đồng và Băng Tinh thượng đẳng, cầm hộp có thể ưu tiên nhận uỷ thác thù lao cao tại phân hội duyên hải.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ghi chép khống hoả Thánh Tượng cấp 7 của Mộ Thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn ôn dưỡng kim loại hiếm bằng hồn hoả do Hội trưởng Đông Hải Mộ Thần đúc kết, giảm mạnh rủi ro nổ vỡ huỷ hoại vật liệu trong giai đoạn dung hợp Linh Đoán.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Đôi trọng chuỳ xích kim Thiên Đoán nhất phẩm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cặp song chuỳ cực phẩm đúc từ bí ngân pha xích kim Thiên Đoán nhất phẩm toàn thân, tự mang linh tính bật nảy dồn lực, gõ hợp kim hữu linh làm ít công to.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra quặng hiếm duyên hải, găng tay chịu nhiệt độ cao và kinh nghiệm nhận biết vân kim loại, tiếng leng keng không dứt."},{"Tên":"Đông Hải Thành · Truyền Linh Tháp Đông Hải","部":["Đấu La 3"],"Từ_khoá":["Truyền Linh Tháp Đông Hải","Thăng Linh Đài Đông Hải","Phân tháp Truyền Linh Đông Hải Thành"],"Thưởng_lần_đầu":{"Tên":"Thẻ thông hành ưu đãi Thăng Linh Đài sơ cấp","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ từ gồm quyền hạn ba lần miễn phí tiến vào Thăng Linh Đài sơ cấp rèn luyện, mài giũa thực chiến an toàn và hấp thu linh lực tăng nhẹ niên hạn hai hồn hoàn đầu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dung dịch điều hoà linh trí hồn linh trăm năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dung dịch dinh dưỡng tinh thần ôn hoà do Bộ Nghiên cứu Truyền Linh Tháp điều chế, sau khi uống nâng cao độ hoạt bát linh trí và sự phối hợp ăn ý của hồn linh sơ giai.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Cốt vận hùng chưởng ám kim Thăng Linh trung cấp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng tinh hoa chưởng lực phá giáp thuần tuý chặn bắt từ bá chủ ngàn năm của Thăng Linh Đài, sau khi luyện hoá ban tặng thiên phú tát vỗ xé rách cực mạnh.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận linh tinh cơ bản Truyền Linh Tháp, tập tranh hồn linh và tâm đắc sinh tồn rừng rậm ảo."},{"Tên":"Thiên Hải Thành · Đại Sân Vận Động Thiên Hải","部":["Đấu La 3"],"Từ_khoá":["Đại Sân Vận Động Thiên Hải","Đại Tỉ Thiên Hải Liên Minh","Đấu trường Thiên Hải Thành"],"Thưởng_lần_đầu":{"Tên":"Cúp vô địch Đại Tỉ Thanh Niên Thiên Hải","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộp quà thi đấu tích hợp chip nạp sẵn mười vạn Liên Bang Tệ và một quả Tử La Nhị phẩm, làm đầy túi tiền và bồi bổ kinh mạch nhẹ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phổ liên kích lệch vị dao găm Song Long quang ám","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí phổ phục bàn tuyệt kỹ bóng chồng nhanh chậm của song dao găm mẫn công đỉnh phong trên đấu trường Thiên Hải, cận chiến song đao gấp gáp tấn công khiến đối thủ đỡ trái hở phải.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Phần thưởng quán quân hồn cốt vạn năm Thuỷ Tinh Hùng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một trong những giải thưởng quy cách cao nhất Thiên Hải Liên Minh, hồn cốt cánh tay phải phòng ngự ba vạn năm, có thể ngưng tụ lá chắn kim cương tinh thể bật văng đòn nặng; nếu ô đã chiếm thì vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra thuốc uống hồi khí thi đấu, vật phẩm tiêu hao đua tốc độ nghề phụ và kiến văn giao phong cùng thiên kiêu phương đông."},{"Tên":"Thiên Hải Thành · Quân Cảng Đông Hải Quân Đoàn","部":["Đấu La 3"],"Từ_khoá":["Thiên Hải Thành","Cảng Thiên Hải","Đông Hải Quân Đoàn","Quân Cảng Đông Hải"],"Thưởng_lần_đầu":{"Tên":"Sơn phủ cơ giáp cấp tím chống sương muối hải quân","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chất phủ chống ăn mòn tán xạ sóng chuyên dụng của quân đoàn Đông Hải, quét lên đấu khải hoặc cơ giáp có thể thích ứng môi trường mặn ẩm viễn dương và làm suy giảm phản xạ radar.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Máy khoá ngư lôi định trang gắn trên hạm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí hoả lực điều khiển dưới nước tinh mật từ quân cảng truyền ra, khi hải chiến và ẩn nấp tại cảng có thể khoá chuẩn xác dòng nước ngầm dưới nước cùng tàu ngầm hồn thú biển.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Trấn Lãng Ấn Định Hải Thần Châm biển sâu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến ấn màu lam ngưng tụ quân uy phòng thủ biển vạn dặm của đệ nhất quân cảng miền Đông, khi tác chiến lập thể trên biển, trên không và dưới nước toàn thuộc tính được tăng nhẹ vững chắc.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay nhận thêm trợ cấp vé tàu viễn dương, lương khô nén quân dụng cùng kiến thức hiệp đồng pháo hạm hiện đại, còi tàu ngân vang."},{"Tên":"Sử Lai Khắc Thành · Xưởng Công Độc Sinh Ngoại Viện","部":["Đấu La 3"],"Từ_khoá":["Xưởng công độc sinh ngoại viện","Xưởng Phong Vô Vũ","Xưởng rèn đúc năm nhất"],"Thưởng_lần_đầu":{"Tên":"Túi huy hiệu cống hiến trắng xanh ngoại viện","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bên trong chứa mười huy hiệu cống hiến thông dụng ngoại viện Sử Lai Khắc, có thể đổi khoáng thạch linh đúc cùng bữa tiệc dược thiện tại nhà ăn học viện và kho vật liệu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiên Phụng Đấu La Sí Hoả Dung Kim Quyết","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí kỹ khống hoả dung luyện độc môn do túc lão Phong Vô Vũ chỉ điểm ái đồ, dùng nhiệt độ cao bá đạo nháy mắt bóc tách tạp chất khoáng thạch ngoan cố.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Bản đồ mẹ thiết kế toàn bộ nhất tự đấu khải","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bản thiết kế tinh toán nhất tự đấu khải độ khế hợp cao bao hàm bốn vị nhất thể rèn đúc, thiết kế, chế tạo, sửa chữa, giúp đúc vững bộ đấu khải bản mệnh đầu tiên.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay nhận được mẩu kim loại hiếm vụn, bánh bao thịt lớn đặc cung của học viện cùng tâm đắc phối hợp bốn nghề phụ."},{"Tên":"Sử Lai Khắc Thành · Hầm Trú Ẩn Hoàng Kim Cổ Thụ","部":["Đấu La 3"],"Từ_khoá":["Hầm trú ẩn Hoàng Kim Cổ Thụ","Hầm trú ẩn dưới lòng đất Sử Lai Khắc","Mật quật rễ cổ thụ"],"Thưởng_lần_đầu":{"Tên":"Thẻ hộ thân pha lê chì chống bức xạ thí thần","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc bài kháng huỷ diệt bức xạ đặc chế của hầm trú ẩn sâu ba trăm mét dưới lòng đất, bảo hộ sinh cơ trong vùng lõi ô nhiễm năng lượng cuồng bạo cùng dư ba vụ nổ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tân Hỏa Di Quyển chúng túc lão Hải Thần Các","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tập hợp sổ tay tu luyện võ hồn của các đời túc lão may mắn phong tồn sau hạo kiếp, tham ngộ xong đạo tâm bi tráng kiên nghị, bình cảnh phá cảnh giảm mạnh.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Kim quang thủ hộ Kình Thiên Hoàng Kim Thương Hồn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Kim quang bất diệt dính đượm khí tức Vân Minh đốt mạng hộ thành cùng bản nguyên Hoàng Kim Cổ Thụ, mở ra trong tuyệt cảnh có thể chống đỡ một lần oanh kích huỷ diệt cấp chuẩn thần.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay nhận thêm lục lộ sinh mệnh cô đặc, đá tĩnh tâm bế quan dưới lòng đất cùng ý chí chiến đấu bất khuất chấn hưng phế tích."},{"Tên":"Sử Lai Khắc Thành · Nội Viện Hải Thần Đảo","部":["Đấu La 3"],"Từ_khoá":["Nội viện Hải Thần Đảo","Đảo nội viện Sử Lai Khắc","Tĩnh Tu Các Long Dạ Nguyệt"],"Thưởng_lần_đầu":{"Tên":"Áo hộ thể đồng phục màu máu nội viện","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến y tôn vinh nội viện Đấu La 3 dệt từ tơ thiên tằm pha bí ngân hữu linh, thuỷ hoả khó xâm lại tự động vừa vặn theo biến hoá giải phóng đấu khải.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quang Ám Thánh Long Song Cực Minh Tưởng Điển","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ghi chép tu luyện chí cao dung hội Quang Minh Thánh Long và Hắc Ám Thánh Long của quyền Các chủ Long Dạ Nguyệt, hoá giải xung đột thuộc tính đối lập trong cơ thể hiệu quả phi phàm.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Ban phúc Tự Nhiên Chi Tử trên tán Hoàng Kim Thụ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký thân hoà thực vật và bản nguyên sinh mệnh được ban cho khi minh tưởng tại hạch tâm cổ thụ Hải Thần Đảo, tốc độ hồi khí cùng độ vững chắc của lĩnh vực tăng vọt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận được linh quả đặc đẳng nội viện, điểm cống hiến đỏ cùng cảm ngộ giao thủ song giáp lưu đỉnh tiêm."},{"Tên":"Tinh Đấu Đại Sâm Lâm · Pháo Đài Khốn Thú","部":["Đấu La 3"],"Từ_khoá":["Pháo đài Khốn Thú","Tường cao sắt thép Tinh Đấu","Pháo đài đồn trú Tinh Đấu"],"Thưởng_lần_đầu":{"Tên":"Khiên mảnh vỡ cơ giáp trọng trang pháo đài","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khiên tay hợp kim cường độ cao trang bị cho đoàn cơ giáp liên bang đóng tại rừng, chống đỡ vạn năm hồn thú vồ cắn cùng phun nọc axit vô cùng kiên cố đáng tin cậy.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Súng bắn lưới hồn đạo bắt thú gây mê năng lượng cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháo lưới đặc chế trói buộc hồn thú bạo tẩu cao giai không hại tính mạng, cận chiến vây khốn địch ba nhịp thở tranh thủ thời gian tích lực đại chiêu cực kỳ thực dụng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Khốn Thú Bi Ca Vạn Linh Địch Oán Bội","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mảnh bạch ngọc bội ôn nhuận giúp xoa dịu oán niệm của hồn thú hấp hối, thúc đẩy tự nguyện dung hợp hồn linh, tăng mạnh phẩm chất hồn linh cùng hạn mức khế hợp.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay nhận thêm hộp năng lượng cơ giáp chế thức, kính nhìn đêm hồng ngoại cùng chiến thuật liên phòng pháo đài hiện đại."},{"Tên":"Tinh Đấu Đại Sâm Lâm · Tiểu Thế Giới Vạn Thú Đài","部":["Đấu La 3"],"Từ_khoá":["Vạn Thú Đài Tinh Đấu","Tiểu thế giới Vạn Thú Đài","Tiểu thế giới Đại Minh Nhị Minh"],"Thưởng_lần_đầu":{"Tên":"Vé vào cửa khách quý hoàng kim Vạn Thú Đài","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bằng chứng đặc thù miễn xếp hàng vào thẳng khu rừng sinh thái hạch tâm cùng linh hương an thần, cực kỳ dễ gặp gỡ ấu niên hồn thú lâm nguy có tiềm lực cao.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh thể bản nguyên cuồng lôi hồn linh Bá Vương Long","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh tinh hệ chân long vạn năm thai nghén tại hẻm núi Lôi Minh của Vạn Thú Đài, sau khi hấp thu cường hoá số năm của hồn linh hiện có cùng kèm theo lôi quang phá tà.","Điểm_rơi":"Năng_lực_thiên_phú"},"7 lần điểm danh":{"Tên":"Tín vật nhận chủ tiền bối Thiên Thanh Thái Thản","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cổ ngọc hai màu thanh hoàng do chúa tể chân chính của tiểu thế giới lưu lại, nắm giữ nó ở bất kỳ bí cảnh hồn thú nào đều được thiện ý cho qua và hộ trì lúc nguy cấp.","Điểm_rơi":"khác"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra linh quả trăm năm không ô nhiễm, mật hoa thân hoà hồn thú cùng cảm ngộ sinh thái rừng nguyên sinh."},{"Tên":"Thiên Đấu Thành · Thành Ngầm Dưới Lòng Đất Đường Môn","部":["Đấu La 3"],"Từ_khoá":["Địa hạ thành Thiên Đấu","Thành ngầm dưới lòng đất Đường Môn","Đấu La Điện Đường Môn","Xưởng quân giới dưới lòng đất"],"Thưởng_lần_đầu":{"Tên":"Cánh tàng hình cấp tím đặc chế Đấu La Điện","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cánh đẩy gập siêu tĩnh âm sản xuất từ xưởng quân giới dưới lòng đất năm trăm mét, kiêm cả bay tốc độ cao đường dài cùng ẩn nấp quang học chống radar.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tâm pháp Vô Tình Kiếm Đạo Hữu Tình Thiên","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tâm yếu song cực kiếm đạo do Đấu La điện chủ Tào Đức Trí và phó điện chủ Tang Hâm giao thủ lưu lại, chuyển đổi thuận nghịch khiến đối thủ khó lòng phòng bị.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thiên Đoán Long Xu hạch tâm cơ giáp cấp đen","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Trái tim cơ giáp đúc từ kỳ kim thiên đoán cùng kỹ nghệ đỉnh cao nhất của mười sáu dây chuyền Đường Môn, giúp uy năng đấu khải cơ giáp tùy thân phi thăng.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay nhận thêm đạn phá giáp đặc chế Đường Môn, linh kiện hợp kim hiếm cùng kỹ nghệ chế tạo quân công tuyệt mật."},{"Tên":"Thiên Đấu Thành · Viện Nghiên Cứu Tiên Khu Đường Môn","部":["Đấu La 3"],"Từ_khoá":["Viện nghiên cứu Tiên Khu","Viện nghiên cứu Tiên Khu Đường Môn","Phòng thí nghiệm Lăng Tử Thần"],"Thưởng_lần_đầu":{"Tên":"Máy phát hộ thuẫn chính phản năng lượng cao vi mô","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Đồng hồ công nghệ đen tiên phong từ phòng thí nghiệm Lăng Tử Thần truyền ra, kích hoạt sẽ tức thì chôn vùi một lần xạ tuyến năng lượng cao hoặc oanh kích nguyên tố trước người.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đồ phổ nối ghép thần kinh kim loại sinh học","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Phương án cải tạo cộng sinh sâu giữa đấu khải và kinh mạch nhân thể đột phá giới hạn thời đại, khiến tam tự và tứ tự đấu khải phụ thể như lớp da thứ hai.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Lôi châu vi hình cao bộc Hủy Diệt Thí Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ngân châu giữ mạng cấm kỵ ngưng tụ nguyên lý định trang hồn đạo pháo đạn cấp 10 trở lên, ném ra kích nổ đủ sức trọng thương cường địch hợp vây dưới cấp chuẩn thần.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được chip thí nghiệm vượt thời đại, dịch năng lượng độ thuần cao cùng ý tưởng kỳ dị của nhà khoa học điên rồ."},{"Tên":"Thiên Đấu Thành·Đấu giá trường Liên bang Thiên Đấu","部":["Đấu La 3"],"Từ_khoá":["Thiên Đấu Thành","Đấu giá trường Liên bang Thiên Đấu","Đấu 3 Đấu giá trường Thiên Đấu","Sảnh đấu giá cổ đô"],"Thưởng_lần_đầu":{"Tên":"Não Tủy An Thần Đan hải hồn thú vạn năm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thuốc bổ tinh thần cực hot tại đấu giá trường cổ đô, uống một viên có thể tăng ổn định hàng trăm điểm tinh thần lực và tiêu trừ mỏi mệt ngầm do thức đêm minh tưởng.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Rương sưu tập bộ ngũ kim linh đoán","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Năm khối kim loại hiếm cấp linh đoán khác nhau thuộc tính được đấu giá nguyên bộ tại sàn đấu giá, bớt đi việc tìm kiếm dài lâu, cung cấp trực tiếp cho việc rèn đúc nhị tự đấu khải.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Xương chân Phong Hổ tám vạn năm thượng cổ di lưu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân phải mẫn công cực phẩm được chốt giá áp trục, trao cho bão táp liên hoàn đá cùng né tránh phá không; nếu vị trí đã chiếm sẽ chuyển vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra hồn đạo khí đồ cổ, thiếp nhân mạch phú hào liên bang cùng cơ duyên nhặt nhạnh đấu giá khoáng tài trân hiếm."},{"Tên":"Minh Đô·Đại Lầu Nghị Viện Liên Bang","部":["Đấu La 3"],"Từ_khoá":["Minh Đô","Đại lầu nghị viện Liên bang","Nghị viện Liên bang","Sảnh chính vụ Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Huân chương vinh dự công dân đặc đẳng Liên bang","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Huân chương vinh dự do Nghị trưởng Mặc Lam ký phát, ngồi tàu hồn đạo toàn đại lục và ra vào các sảnh thị chính được hưởng lối đi màu xanh lễ ngộ tối cao.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hồ sơ tuyệt mật thế trận quân chính tam đại lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật quyển tổng hợp bố phòng binh lực và nội tình các môn phiệt thế gia của ba lục Đấu La, Tinh La, Đấu Linh, tung hoành bãi hạp mưu tính không sơ hở.","Điểm_rơi":"khác"},"7 lần điểm danh":{"Tên":"Hộ ấn nguyện lực vạn dân phái bồ câu hòa bình","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ nguyện lực trật tự thuần khiết mong chờ hòa bình của ức vạn bình dân, khi đối mặt ám sát của Tà Hồn Sư và vu khống chính trị sẽ gặp dữ hóa lành.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra phụ cấp chính vụ liên bang hậu hĩnh, máy truyền tin mã hóa cùng tâm đắc thuật ăn nói nơi triều chính."},{"Tên":"Minh Đô·Tổng Hội Hiệp Hội Rèn Đúc Sư","部":["Đấu La 3"],"Từ_khoá":["Tổng hội Hiệp hội Rèn đúc sư","Tổng hội rèn đúc","Phòng Thần Tượng","Tổng hội rèn đúc Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Sổ tay xếp búa dung đoán cấp Thánh Tượng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật sách dung đoán dị chủng kim loại do đoàn trưởng lão Thánh Tượng cấp 8 của tổng hội hợp soạn, tăng mạnh độ hòa hợp dung hợp nhiều loại kim loại hiếm.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ngọc giản quan sát thiên đoán cấp 9 của Chấn Hoa","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thần ảnh tượng phong tồn hoàn chỉnh toàn bộ quá trình thần tượng đương đại Chấn Hoa dẫn động lôi kiếp nguyên tố đúc thành thiên đoán thần kim, tạo nghệ rèn đúc đốn ngộ tăng vọt.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Thiên đoán thần kim·Khối mẹ Trầm Ngân Tinh Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một khối thần kim có linh thiên đoán chân chính trấn giữ phòng Thần Tượng trân tàng, là chí bảo vô giá để đúc bộ kiện hạch tâm tứ tự đấu khải.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay cho ra phụ liệu linh đoán hồn đoán, phiếu thuê lò rèn cao cấp cùng cảm ngộ định lực tâm tượng."},{"Tên":"Minh Đô·Đỉnh Hồn Linh Tháp Truyền Linh Tháp","部":["Đấu La 3"],"Từ_khoá":["Hồn Linh Tháp Truyền Linh Tháp","Tứ Đại Truyền Linh Sứ Điện","Đỉnh Truyền Linh Tháp Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Cầu khế ước hồn linh bá chủ vạn năm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cầu bản nguyên hồn linh vạn năm nhân tạo độ thuần cao do tầng chót Truyền Linh Tháp đặc biệt cung cấp, có thể dung nhập thức hải một cách ôn hòa để bồi đắp uy năng kỹ năng hồn hoàn.","Điểm_rơi":"Năng_lực_thiên_phú"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Xích Viêm Hộ Tâm Vũ của Thiên Phượng Lãnh Dao Thù","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lông vũ hộ thân chân hỏa Thiên Phượng cấp chuẩn thần do Phó tháp chủ Lãnh Dao Thù ban tặng, vừa có thể trừ khử kịch độc giá rét vừa có thể thiêu lui cường địch xâm phạm.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Hạch nguyên tố cửu thải trấn tháp Truyền Linh Tháp","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Kết tinh quy tắc nguyên tố ngưng tụ sau khi Ngân Long công chúa chưởng quản quyền tháp, giúp tinh thần chi hải bước tới ngưỡng cửa Thần Nguyên Cảnh và thống ngự vạn ngàn nguyên tố.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường nhận được phiếu thăng linh cao giai, linh dịch tiến hóa hồn linh cùng tình báo động hướng cao tầng Truyền Linh Tháp."},{"Tên":"Minh Đô·Phủ Đệ Thiên Cổ Gia Tộc","部":["Đấu La 3"],"Từ_khoá":["Gia tộc Thiên Cổ","Gia tộc Bàn Long Côn","Nhà Thiên Cổ Minh Đô"],"Thưởng_lần_đầu":{"Tên":"Bàn Long Côn Trọng Kích Phá Giáp Tam Thập Thức","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Võ kỹ phát lực côn dài cương mãnh được thế gia Thiên Cổ truyền ra ngoài, bóng gậy lớp lớp đè nén, chuyên khắc chế khiên nặng cùng Hồn Sư phòng ngự hệ mai rùa.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp kim loại hồn đoán kho riêng hào môn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ba khối hợp kim hồn đoán cực phẩm tích trữ trong mật khố của gia tộc Thiên Cổ, là nguồn tài nguyên quý hiếm quan trọng để chế tạo khớp nối cùng giáp ngực tam tự đấu khải.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Xương đầu Phá Tà Bàn Long tám vạn năm","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt phần đầu song tu cường công tinh thần niên hạn cao thờ phụng trong tộc khố Thiên Cổ, vung vũ khí khí thế như hồng lại trấn thủ thức hải; nếu đã chiếm sẽ vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh hay ra đại bổ đan bí chế của danh môn, thẻ vàng liên bang kim ngạch cao cùng tâm cảnh đề phòng ám toán của cửa quyền môn."},{"Tên":"Minh Đô·Trung Tâm Chính Tinh Đấu Chiến Võng","部":["Đấu La 3","Đấu La 4"],"Từ_khoá":["Trung tâm Tinh Đấu Chiến Võng","Tinh Đấu Chiến Võng","Đại lầu chiến võng toàn tức"],"Thưởng_lần_đầu":{"Tên":"Mũ bảo hiểm nối ghép thần kinh cấu hình đỉnh toàn tức","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thiết bị đầu cuối cá nhân di động kết nối độ trễ bằng không vào Tinh Đấu Chiến Võng và thế giới Đấu La, mài giũa cơ giáp và đối quyết hồn kỹ mọi lúc mọi nơi.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kho chiến thuật top 100 xếp hạng toàn Liên bang","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chip tổng hợp bài bản chiêu thức của các cao thủ top 100 qua các kỳ thi đấu khiêu chiến vô sai biệt của chiến võng, phán đoán trước biến chiêu của địch trong thực chiến nhanh hơn người khác một bước.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Ấn siêu tần thần thức ảo chiến võng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lạc ấn thức hải thu được khi đột phá cực hạn trong mô phỏng thần chiến ảo độ khó cao nhất, khả năng vi thao phân tâm cùng tốc độ phản ứng ngoài đời thực tăng vọt.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh thường ra tiền thưởng giải đấu chiến võng giá trị cao, plugin vi thao cơ giáp cùng tâm đắc đối luyện trăm trận không thương tổn."},{"Tên":"Tây Sơn Minh Đô·Yếu Tắc Quân Đoàn Trung Ương","部":["Đấu La 3"],"Từ_khoá":["Tây Sơn Minh Đô","Quân Đoàn Trung Ương","Mười Tám Động Thiên Chiến Thần Điện"],"Thưởng_lần_đầu":{"Tên":"Lõi dự phòng cơ giáp cấp Hắc của Quân Đoàn Trung Ương","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lõi năng lượng cơ giáp công suất cao trang bị cho quân đoàn vương bài số một bảo vệ thủ đô, kéo dài đáng kể thời gian lơ lửng không chiến cường độ cao và pháo kích.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Binh thư hợp vây đại binh đoàn của Dư Quan Chí","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Phương lược tuyệt sát hiệp đồng quân đoàn hồn đạo hiện đại hóa, sư đoàn cơ giáp và chiến hạm do thống soái thiết huyết diễn toán, lực thống suất quân trận tăng vọt.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Kim lệnh Chiến Thần thông quan Mười Tám Động Thiên","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tín vật vinh dự khi vượt qua thí luyện tối cao của mười tám động thiên mô phỏng Chiến Thần Điện, nhận được hiệu ứng gia trì lâu dài \"Chiến Thần Phong Mang\" và hưởng đặc quyền quân bộ.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay ra bình xịt trị thương đặc chế của quân đội, chiến đao cao chu ba chuẩn hoá và sự tôi luyện kỷ luật quân đội thiết huyết."},{"Tên":"Minh Đô · Ngân Long Tỷ Vũ Chiêu Thân Đài","部":["Đấu La 3"],"Từ_khoá":["Ngân Long Tỷ Vũ Chiêu Thân Đài","Minh Đô Đại Tỷ Võ Trường","Lôi Đài Tỷ Vũ Chiêu Thân"],"Thưởng_lần_đầu":{"Tên":"Chiến Bào Phong Thái Vạn Chúng Chúc Mục","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến y lễ phục lưu quang do danh gia may cắt, đăng đài ra mắt khí độ phi phàm, tăng mạnh tiếng reo hò danh vọng của khán giả cùng thiện cảm ban đầu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bình Ngọc Lộ Hồi Nguyên Liên Chiến Quần Hùng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo lộ hồi phục tức thì được chuẩn bị chuyên dụng cho các trận luân chiến đào thải cường độ cao, một giọt vào họng liền có thể bình ổn khí huyết cuộn trào cùng năm phần hao tổn hồn lực.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Bá Vương Ý Phá Địch Hoàng Kim Long Thương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ý chí chiến đấu thương đạo vô địch áp đảo ngàn xưa, một thương định càn khôn trên lôi đài, khí thế áp bách khiến đối thủ khiếp đảm khi quyết đấu đơn đả độc đấu.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay nhận được kim tiền kỷ niệm đại tái, danh thiếp của cường giả các phương và cảm ngộ thực chiến lôi đài đỉnh cao."},{"Tên":"Vô Tận Sơn Mạch · Tiền Tuyến Thông Đạo Thâm Uyên","部":["Đấu La 3"],"Từ_khoá":["Vô Tận Sơn Mạch","Tiền Tuyến Thông Đạo Thâm Uyên","Ba Mươi Sáu Nhánh Khe Nứt","Tiền Tuyến Thủ Uyên"],"Thưởng_lần_đầu":{"Tên":"Cao Chu Ba Phá Ma Nhận Tịnh Uyên Đặc Chế","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến đao trảm ma chuyên dụng cho hành lang tiền tuyến Huyết Thần Quân Đoàn, lưỡi đao dao động cao tần có thể cắt rời giáp cứng của Ba An và ngăn chặn dòng chảy thâm uyên hồi lưu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tâm Pháp Bắn Tỉa Tức Thì Cực Hạn Long Vũ Tuyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ nín thở ngưng thần của tay bắn tỉa át chủ bài thủ uyên khóa chặt mi tâm Ma Đế giữa vạn triều ma thú, một đòn tầm xa tất sát với lực xuyên thấu kinh người.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thôn Uyên Hoá Huyết Kim Long Thối Thể Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Học hỏi huyền cơ của Hoàng Kim Long Thương thôn phệ tinh luyện năng lượng cuồng bạo thâm uyên phản bổ khí huyết, sau khi đánh giết tà ma cường địch có thể tịnh hoá năng lượng cường hoá thân thể.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay ra tinh thể năng lượng thâm uyên tinh luyện, trợ cấp huân chương quân công và kinh nghiệm tử đấu trong hành lang chật hẹp, bão tuyết túc sát."},{"Tên":"Thâm Uyên Vị Diện · Một Trăm Lẻ Tám Tầng Ma Vực","部":["Đấu La 3"],"Từ_khoá":["Thâm Uyên Vị Diện","Một Trăm Lẻ Tám Tầng","Thâm Uyên Ma Vực"],"Thưởng_lần_đầu":{"Tên":"Lớp Hộ Chiếu Ám Kim Cách Ly Ăn Mòn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thiết bị hộ chiếu cấp 8 áp sát cơ thể chống đỡ sự ăn mòn của sương mù ma quái nồng nặc nơi dị vị diện, thâm nhập ma vực hiểm ác thăm dò mà không tổn hại da thịt bản thân.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tinh Thể Kháng Tinh Thần Yên Diệt Linh Đế","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ma tinh linh hồn thuần khiết kết tinh từ việc chém rụng mười vị đại đế hàng đầu thâm uyên, sau khi luyện hoá thức hải như thùng sắt miễn dịch đâm xuyên và thôn phệ tinh thần.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Thiên Thánh Liệt Uyên Phá Phòng Kích Mang Ý","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tham ngộ một luồng chân ý phá phòng của siêu thần khí có quy tắc bỏ qua phòng ngự, đòn tấn công tự mang phong mang xé toạc mọi lá chắn mai rùa cùng đại giai.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Ký điểm ngẫu nhiên nhận được kết tinh vị diện thuần khiết, ma thiết dị giới và thể ngộ lấy chiến dưỡng chiến nơi hiểm cảnh cực đoan."},{"Tên":"Ma Quỷ Đảo · Thất Thánh Uyên Bí Quật","部":["Đấu La 3"],"Từ_khoá":["Thất Thánh Uyên","Bí Quật Ma Quỷ Đảo","Nham Động Tam Lão Ma"],"Thưởng_lần_đầu":{"Tên":"Khoá Đá Kháng Áp Phá Diệt Tham Lam","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Khối đá kỳ quái được mài giũa dưới trọng lực gấp mười lần trong nham động Tam Lão Ma, mang theo gánh nặng khổ tu có thể nhanh chóng vắt kiệt từng phần tiềm năng khí huyết của tứ chi bách hài.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Thánh Uyên Trảm Tâm Ma Trừng Minh Quyết","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí quyết giữ tâm được tôi luyện dưới sự dày vò luân phiên của ác mộng kinh hoàng và ảo tượng tham lam, khi phá cảnh độ kiếp tâm ma tạp niệm khó nổi sóng gió.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Lão Ma Chân Truyền Khô Vinh Sinh Diệt Kình","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Nội kình quỷ dị dung hợp áo nghĩa lưỡng cực giữa chết chóc phá diệt và sinh cơ cổ thụ, đánh vào cơ thể địch vừa có thể cứu người kéo dài tính mạng lại vừa có thể chấn vỡ sinh cơ.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay ra viên thuốc rong biển khổ tu biển sâu, bột hộ mạch kháng cao áp và ý chí cực hạn thoát thai hoán cốt."},{"Tên":"Bắc Hải Thành · Căn Cứ Bắc Hải Quân Đoàn","部":["Đấu La 3"],"Từ_khoá":["Bắc Hải Thành","Bắc Hải Quân Đoàn","Quân Cảng Bắc Hải"],"Thưởng_lần_đầu":{"Tên":"Dầu Cơ Giáp Chống Đông Vùng Biển Cực Hàn","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Linh dầu bảo trì đặc chủng đảm bảo khớp cơ giáp và nòng pháo hồn đạo tuyệt đối không bị đóng băng hay kẹt đạn trong giá rét Bắc Băng Dương, thực dụng đáng tin cậy.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đĩa Thăm Dò Sonar Nước Sâu Bắc Hải","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đĩa thăm dò quân dụng giám sát động tĩnh dưới nước trong vùng biển sóng to gió lớn ba mươi kilômét, phòng chống tập kích ngầm khi hải chiến và tìm kiếm tàu đắm đáy biển cực kỳ chuẩn xác.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Lõi Tụ Năng Pháo Chính Chiến Hạm Phá Băng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lõi tụ năng cấp 8 cùng nguồn với hạm phá băng chủ lực của Bắc Hải Quân Đoàn, cải tạo vũ khí hạng nặng có thể bắn ra cột sáng rực lửa xuyên thủng băng xuyên.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay ra hải sản chịu lạnh Bắc Hải, giấy thông hành quân cảng và thể ngộ tuần tra trên biển lẫn trên không trong giá rét."},{"Tên":"Cực Bắc Chi Địa · Tuyến Phòng Thủ Bắc Phương Quân Đoàn","部":["Đấu La 3"],"Từ_khoá":["Bắc Phương Quân Đoàn","Phòng Tuyến Cực Bắc","Lôi Đài Chín Trận Đổ Chiến"],"Thưởng_lần_đầu":{"Tên":"Nội Giáp Hằng Nhiệt Thú Biên Bắc Cương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Giáp nhẹ phát nhiệt do tướng sĩ Bắc Phương Quân Đoàn mặc khi quanh năm đóng quân nơi đất đóng băng cực bắc, phong tuyết bất xâm lại có thể giảm chấn thương tổn do sóng xung kích.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cờ Đồng Cừu Địch Khái Liên Quân Nhân Loại","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỳ chứng kiến tám đại quân đoàn cùng bốn đại tổ chức gạt bỏ hiềm khích xưa cùng chống lại thâm uyên, giương ra trong đoàn chiến có thể tăng mạnh sĩ khí toàn viên phe ta.","Điểm_rơi":"Hiệu_ứng_đang_có"},"7 lần điểm danh":{"Tên":"Vị Diện Chi Chủ Hạo Thiên Nhất Chuỳ Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Chiêm ngưỡng thiên địa thần uy của Vị Diện Chi Chủ triệu hoán cự chuỳ bảy màu oanh sát Ma Quân, lĩnh ngộ chân ý mượn đại thế giang sơn vị diện giáng đòn nặng nề lên cường địch.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Ký điểm thường xuyên hay ra lương khô quân nhu năng lượng cao vùng cực, kính bảo hộ chống mù tuyết và ý chí chiến đấu hào hùng quyết tử vệ quốc."},{"Tên":"Băng Nguyên Cực Bắc · Vạn Mễ Huyền Băng Uyên","部":["Đấu La 3"],"Từ_khoá":["Vạn Mễ Huyền Băng Uyên","Song Long Băng Phong Uyên","Di Tích Huyết Hà Đại Trận"],"Thưởng_lần_đầu":{"Tên":"Băng Tinh Tịnh Thế Trừ Tà Địch Huyết","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Băng tinh thuần khiết lắng đọng và tịnh hoá từ vạn mét hàn băng sau trận chiến cuối cùng ở cực bắc, có thể trung hoà triệt để oán độc tàn lưu của tà trận Huyết Hà đồng thời thanh tâm sáng mắt.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ngọc Bội Cộng Hưởng Hoàng Kim Long Thương Và Bạch Ngân Thương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc bội thu nhỏ kim ngân song thương thấm đẫm hơi thở vĩnh hằng đồng tâm tuẫn tình của song vương, tăng mạnh tiềm năng song trùng dung hợp khí huyết và nguyên tố.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Tàn Chương Dung Hợp Bảy Màu Long Thần Biến","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Áo nghĩa chí cao của huyết mạch kim ngân giao hòa cảm ứng được tại hạch tâm song long băng phong, khiến sức mạnh tương phản trong cơ thể hoá thành vĩ lực sáng tạo bảy màu.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Ký điểm ngẫu nhiên nhận được vạn tải vĩnh đống huyền băng, linh lộ thăng duy của hành tinh mẹ và thể ngộ tình chí sinh tử bất du."},{"Tên":"Cô đảo hải ngoại · Bí cảnh Bản Thể Tông","部":["Đấu La 3"],"Từ_khoá":["Bản Thể Tông hải ngoại","Bản Thể Bí Tông","Cô đảo chìm nổi khổ hải"],"Thưởng_lần_đầu":{"Tên":"Thang đại bổ cửu trân bí truyền của Mục Dã","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Món dược thiện do tông chủ Bản Thể Tông kiêm thần trù Mục Dã ninh từ tinh thịt của chín loại hải thú vạn năm, sau khi dùng khí huyết toàn thân tăng vọt và cố bản bồi nguyên.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tứ thập bát nhật khổ hải đoán hồn công","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp bá đạo ép mở tiềm năng cơ thể người nơi bờ vực ngạt thở gần chết giữa sóng to gió lớn, sau khi luyện thành độ dẻo dai thể phách và khả năng kháng áp tăng gấp đôi.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Pháp ôn dưỡng huyết nhục cơ giáp thần cấp đỏ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn tuyệt thế lấy cơ giáp đỉnh cấp làm võ hồn bản thể thứ hai để dùng tinh huyết và thần niệm ôn dưỡng thông linh, người và máy hợp nhất đuổi sát chuẩn thần.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Thường ký nhận được nhiều nguyên liệu trân quý biển sâu, cao dược bí truyền luyện thể cùng cảm ngộ võ đạo khiêu chiến cực hạn con người."},{"Tên":"Thung lũng minh tưởng Nguyên Ân","部":["Đấu La 3"],"Từ_khoá":["Thung lũng Nguyên Ân","Gia tộc Nguyên Ân","Thung lũng gia tộc Thái Thản"],"Thưởng_lần_đầu":{"Tên":"Vòng tay phòng tu luyện trọng lực ngàn cân","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Vòng trọng lực di động để đệ tử gia tộc Nguyên Ân mài giũa cự lực Thái Thản hằng ngày, mở trọng lực gấp năm lần để khổ tu khiến quyền cước trầm hùng như núi.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quyền phổ không khí pháo Thái Thản vân oa","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ nén không khí oanh nổ cách không do Nguyên Ân Chấn Thiên đích thân truyền dạy, vung một quyền ra ngoài trăm trượng tiếng nổ siêu thanh vang rền, cương mãnh vô song.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Trấn tâm ấn trảm đứt gông xiềng ác ma","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ ý chí thanh minh phá trừ lời nguyền tâm ma đoạ lạc thiên sứ đồng sinh của gia tộc, trấn áp triệt để tà niệm xao động trong cơ thể và cường hoá khả năng chưởng khống song hình thái.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra trà thanh ninh thần của thung lũng, đá rèn cốt hậu thổ cùng thể ngộ gia phong giữ trách nhiệm như núi."},{"Tên":"Cảng mẹ Hãn Hải · Soái hạm quân đoàn Hải Thần","部":["Đấu La 3"],"Từ_khoá":["Quân đoàn Hải Thần","Cảng mẹ Hãn Hải","Tàu sân bay Hải Thần"],"Thưởng_lần_đầu":{"Tên":"Bộ đồ kháng tải phi công hạm tải át chủ bài","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bộ đồ kháng quá tải ôm sát chuyên dụng cho sư cơ giáp hạm tải siêu âm của quân đoàn Hải Thần, bảo vệ nội tạng không bị sung huyết chóng mặt khi ngoặt gấp bổ nhào ở tốc độ cao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Nhật ký điều phối hoả lực trăm hạm tề xạ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giáo trình chỉ huy phòng không lập thể và đòn đánh bão hoà ngoài tầm nhìn của hạm đội hải quân thứ nhất, tăng mạnh hiệu suất tập trung hoả lực tầm xa trong đoàn chiến quy mô lớn.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Mỏ neo trấn hải chuẩn thần Hãn Hải Kình Thiên","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thác ảnh tín vật trấn hạm của soái hạm, mang trong hành lý hoặc khoang thuyền có thể trấn áp sóng thần dòng ngầm vạn dặm, chiến trường Hải Dương phòng ngự toàn quân tăng hai phần.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ký nhận được nhiều khối năng lượng biển sâu, quân nhu đặc chế hải quân cùng cảm ngộ chiến pháp lập thể tranh đoạt quyền khống chế biển."},{"Tên":"Biên ải Tây Cảnh · Quân đoàn Tây Phương và Tây Bắc","部":["Đấu La 3"],"Từ_khoá":["Quân đoàn Tây Phương","Quân đoàn Tây Bắc","Biên ải Tây Cảnh"],"Thưởng_lần_đầu":{"Tên":"Giáp lọc cấp tím chống gió cát cao nguyên","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Phụ kiện nội giáp kín khí thích ứng với hoang mạc Gobi Tây Cảnh và giá rét thiếu oxy, hô hấp thông suốt, tầm nhìn rõ ràng giữa trời đầy gió cát.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Binh phổ xung phong cụm cơ giáp lục chiến hạng nặng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến thuật càn quét bằng dòng lũ thép của hai đại quân đoàn chủ lực nội lục, khi điều khiển trọng giáp hoặc dàn trận cường công tiến lên thì khí thế trầm ổn khó lay chuyển.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hộp trọng pháo nứt đất trấn biên Tây Cảnh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cụm trọng pháo chấn địa cấp tám được quân biên phòng dùng để áp chế thú triều hoang nguyên và quân phản loạn, oanh kích mặt đất có thể hất tung cả đội hình quân địch đang xung phong.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra linh thảo chịu hạn vùng Gobi, quặng vonfram hiếm cùng phong tình hào sảng của quân ngũ biên ải."},{"Tên":"Yếu luỹ Nam Cương · Đồn trú quân đoàn Nam Phương","部":["Đấu La 3"],"Từ_khoá":["Quân đoàn Nam Phương","Yếu luỹ Nam Cương","Doanh trại thế gia Nam Phương"],"Thưởng_lần_đầu":{"Tên":"Ủng trừ độc mười vạn đại sơn Nam Cương","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Ủng quân dụng nhẹ chống rắn độc và ăn mòn đầm lầy, đi xuyên qua rừng rậm nhiệt đới ẩm ướt Nam Phương vẫn khô thoáng nhẹ nhàng, không lưu lại mùi bùn đất.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ký lục du kích cơ giáp đặc chủng rừng rậm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến pháp giằng co bằng cơ giáp hạng nhẹ do quân đoàn Nam Phương nghiên cứu chế tạo nhắm vào địa hình đồi núi rừng rậm, giỏi mượn cây cổ thụ làm chỗ nấp bắn lén tiêu hao.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Kính hộ tâm tử kim liên phòng thế gia","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kính báu hộ tâm linh đoán do tướng lĩnh hào môn Nam Phương đặt chế, lúc nguy cấp kích hoạt khiên quang dẻo dai chặn đứng một đòn đạn xuyên giáp chí mạng.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ký nhận được nhiều thảo dược kỳ lạ Nam Cương, linh quả nhiệt đới cùng tâm đắc tác chiến du kích rừng núi."},{"Tên":"Đại lục Tinh La · Hoàng thành Tinh La","部":["Đấu La 3"],"Từ_khoá":["Đại lục Tinh La","Hoàng thất Tinh La","Hoàng thành đại lục Tinh La","Thành Tinh La Đấu La 3","Lôi đài Ngũ Thần Chi Quyết"],"Thưởng_lần_đầu":{"Tên":"Kim điệp quý khách vượt biển Tinh La Đế Quốc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Kim điệp thông thương quý khách do hoàng đế Tinh La ngự chuẩn, được nhận đãi ngộ nồng hậu khi mua sắm vật tư và đi lại tại các đại đô thị trên đại lục Tinh La ở hải ngoại.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Ký lục phá cục toàn khoa Ngũ Thần Chi Quyết","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo sách ghi lại chi tiết tinh hoa của năm trận đối quyết đỉnh phong gồm Hồn Sư, cơ giáp, đấu khải và rèn đúc, bù đắp toàn diện điểm yếu trong chiến lực tổng hợp của cá nhân.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Vòng phỏng chế thần khí trấn quốc Kim Cương Trác","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Vòng tay ám kim mô phỏng một sợi thần vận tước binh tá lực của thần khí trấn quốc hoàng thất Tinh La, khi lâm địch ném ra có thể hất lệch hoặc khoá chặt binh khí hạng nặng của quân địch.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường ký thường ra danh tửu hoàng thất Tinh La, đá quý đặc sản hải ngoại cùng phong khí thượng võ anh hùng cá nhân."},{"Tên":"Đại lục Tinh La · Học viện Quái Vật","部":["Đấu La 3"],"Từ_khoá":["Học viện Quái Vật","Học viện Quái Vật Tinh La","Quán Bát Đại Thiên Vương"],"Thưởng_lần_đầu":{"Tên":"Giáp gối đối kháng cường độ cao cấp Thiên Vương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đồ bảo hộ linh đoán do Bát Đại Thiên Vương học viện Quái Vật đeo khi giao lưu cứng chọi cứng hằng ngày, giảm mạnh chấn thương khớp do phản chấn khi đối công cận chiến.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chưởng phá chướng Quang Minh Thánh Long của Ân Từ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp vận kình chưởng lực mênh mông do quốc sư cấp 99 Ân Từ truyền thụ, chưởng phong đường hoàng cương chính, chuyên khắc chế các chiêu số âm hiểm quỷ quyệt.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Bá thể ấn ngàn cân Long Dược Sơn Long Vương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỹ cảm ngộ việc thủ tịch Quái Vật dẫn động địa mạch sơn nhạc cuồng bạo tăng phúc thể phách, sau khi kích hoạt thể hình khí huyết uy áp tăng vọt đối đầu trực diện quần địch.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường ký nhận được nhiều dược chế phẩm cường thể năng lượng cao, video thực chiến của Bát Đại Thiên Vương cùng cảm ngộ chém giết cương mãnh."},{"Tên":"Đại lục Tinh La · Tổng bộ Đường Môn Tinh La","部":["Đấu La 3"],"Từ_khoá":["Tổng bộ Đường Môn Tinh La","Phân bộ Đường Môn Tinh La","Đường chủ sự Hồ Kiệt"],"Thưởng_lần_đầu":{"Tên":"Sách mật ngữ tuyến ngầm Đường Môn hải ngoại","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Nắm giữ ám ngữ liên lạc của các thương xã Đường Môn rải khắp các thành phố trên Tinh La đại lục, gặp nạn nơi đất khách quê người có thể lập tức nhận được sự che chở từ gian nhà an toàn của đồng môn.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Khiên biến hình kim cương Tiếu Diện Đấu La","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí kỹ phòng ngự kim hoá cục bộ cơ thể triệt tiêu lực của nhất mạch Hồ Kiệt kết hợp với khiên hồn đạo, trong cười giấu đao phản đòn đánh lén cận chiến.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ngọc bài mật khoá mở không gian Long Cốc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tín vật dao động không gian ngưng tụ từ Tinh La Đường Môn cùng hoàng thất nắm giữ, tăng cường mạnh mẽ cảm ứng với tiểu thế giới phụ thuộc và lối vào bí cảnh.","Điểm_rơi":"khác"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường nhận được kim loại hiếm mậu dịch vượt biển, hộp ám khí đặc chế Đường Môn và tổng hợp tình báo hải ngoại."},{"Tên":"Tinh La đại lục · Vạn Long mộ địa Long Cốc","部":["Đấu La 3"],"Từ_khoá":["Vạn Long mộ địa","Nghĩa địa nòng cốt Long Cốc","Thung lũng ngàn rồng chôn xương"],"Thưởng_lần_đầu":{"Tên":"Nhang đèn tĩnh tức an táng long hồn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thắp lên khiến tàn hồn cổ long cuồng bạo bài ngoại khôi phục an tường thiện ý, hấp thu long vân cùng tìm xương trong di tích mộ địa tuyệt đối không bị oán khí phản phệ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dây chuyền hộ thân vảy rồng bảy màu phỏng chế","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Dây chuyền quý dung hội linh vận vảy chân long bảy hệ thuỷ hoả thổ phong quang minh hắc ám không gian, giảm ba phần sát thương toàn nguyên tố và đẩy nhanh lưu chuyển hồn lực.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Chúc phúc bất diệt long hồn vạn long quy táng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Nhận được chí cao chúc phúc do hàng ngàn anh linh chân long viễn cổ cảm kích thành kính ban tặng, thức hải cùng khí huyết lột xác và cực kỳ dễ thu hút hồn cốt nhận chủ.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra tinh thể long vân bảy màu độ thuần cao, bột xương cổ long và cảm ngộ sử thi long tộc thương lương bi tráng."},{"Tên":"Đấu Linh đại lục · Linh Ba thành","部":["Đấu La 3"],"Từ_khoá":["Đấu Linh đại lục","Linh Ba thành","Đấu Linh Linh Ba thành","Phân bộ Đấu Linh Đường Môn"],"Thưởng_lần_đầu":{"Tên":"Nỏ thủ ngự tường thành hải phòng cổ điển","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Nỏ cứng cải tiến giữ phong vị cổ điển của Đấu Linh đại lục, không cần nạp năng lượng phức tạp là có thể bắn tên thép phá ma, thích sát ẩn tế cực tốt.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thuốc giải độc tịnh huyết phá huỷ tà tháp","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thánh dược thanh độc đặc hiệu nghiên chế nhắm vào độc tố huyết ma dưới lòng đất phân tháp Linh Ba, lập tức nhổ tận gốc máu thối rữa cùng tà hồn lực lây nhiễm.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cánh cơ giáp cấp đen định chế Đường Môn hải ngoại","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Đôi cánh bay đột kích cơ động cao do phân bộ Đấu Linh Đường Môn bí mật lắp ráp, giúp đấu khải sư vượt biển tập kích bất ngờ và đưa người phá vây trong tuyệt cảnh nhanh như sao băng.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Điểm danh dễ nhận được khí vật cổ phong Đấu Linh, hải sản sấy khô và kinh nghiệm lẻn vào tập kích căn cứ tà ác."},{"Tên":"Đấu Linh đại lục · Đấu Linh đế đô","部":["Đấu La 3"],"Từ_khoá":["Đấu Linh đế đô","Hoàng thành Đấu Linh đại lục","Hoàng đô di tộc Thiên Đấu"],"Thưởng_lần_đầu":{"Tên":"Quyển dưỡng khí cổ lễ di mạch Thiên Đấu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Pháp môn tu thân dưỡng khí quý tộc cổ điển được di tộc vượt biển đời đời bảo tồn, bình phục tâm trạng nóng nảy và nâng cao tính dẻo dai tinh thần lực.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Như ý ngọc liên phòng cung phụng hộ quốc","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ngọc khí ôn nhuận do cung phụng cấp cao được hoàng thất Đấu Linh lễ sính gia trì, cầm bên người có thể mở ra quầng sáng hộ thể dịu nhẹ hoá giải uy áp tinh thần.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Kế hải phòng kháng kích viễn chinh vượt đại dương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Binh thư kỳ mưu hải chiến dựa vào chuỗi đảo thuỷ văn bản địa để lấy yếu chống mạnh bức lui hạm đội viễn chinh khổng lồ, tạo nghệ bố trận hải phòng tiến bộ vượt bậc.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra sách tàng thư cung đình cổ điển, dược thảo quý hiếm hải ngoại và cảm ngộ gia quốc giữ đất tự cường."},{"Tên":"Biển sâu Đấu Linh · Cảng ngầm tàu ngầm Thiên Linh Hào","部":["Đấu La 3"],"Từ_khoá":["Thiên Linh Hào","Cảng ngầm tàu ngầm","Tàu ngầm viễn dương Đường Môn"],"Thưởng_lần_đầu":{"Tên":"Đồ tác chiến kháng áp lặn sâu vạn mét","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Giáp mềm biển sâu do nhân viên đặc cần biên đội tàu ngầm viễn dương Đường Môn mặc, không sợ áp lực nước khủng khiếp dưới đáy biển và tích hợp cấp oxy tuần hoàn.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chip tuần tra ẩn nấp cách âm biển sâu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kỹ thuật cốt lõi tiêu âm tránh dò tìm của Thiên Linh Hào đi trước Liên Bang một thế hệ, dung nhập vào hồn đạo khí hoặc thân pháp có thể khiến dao động khí tức gần như trở về 0.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Đạn định trang dẫn đường vượt biển siêu tầm nhìn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khí tài tấn công chính xác tầm xa cấp 9 bí truyền của tàu ngầm Đường Môn, khoá chặt nòng cốt phe địch từ trăm dặm ngoài phá huỷ chỉ bằng một kích.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường nhận được tinh thể nhiên liệu năng lượng cao biển sâu, hải đồ địa hình đáy biển và cảm ngộ hành hải vượt đại dương bí mật."},{"Tên":"Tận cùng viễn dương · Quần đảo Ác Ma và Ma Hoàng Cung","部":["Đấu La 3"],"Từ_khoá":["Quần đảo Ác Ma","Ma Hoàng Cung","Thánh Linh Giáo","Huyết Hà Thí Thần đại trận","Sào huyệt Ma Hoàng biển sâu"],"Thưởng_lần_đầu":{"Tên":"La bàn tránh sét kháng cuồng phong biển sâu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mật bảo dẫn đường phải có khi đi qua quần đảo Ác Ma quanh năm bão sấm sóng thần tàn phá, khoá chặt hướng đi không sa vào xoáy nước tử thần.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cửu Dương Phá Uế châu trấn áp oán linh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo châu chí dương khắc chế quỷ đạo oán linh của Tứ Đại Thiên Vương Thánh Linh Giáo, kích hoạt kim quang có thể khiến oán hồn xung quanh mười trượng tan biến như băng tuyết.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cốt vận Tử Điện Bá Hoàng Ma Kình biển sâu","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cốt ý bản nguyên lôi thuỷ của bá chủ biển chuẩn thần viễn cổ lắng đọng nơi vực sâu Ma Hoàng Cung, ban tặng khả năng chưởng khống tử lôi uông dương huỷ thiên diệt địa.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thỉnh thoảng nhận được di bảo tàu đắm biển sâu, Bích Thuỷ châu độ thuần cao và cảm ngộ đạo tâm phá trừ chấp niệm phong ma."},{"Tên":"Ác Ma vị diện · Vết rách hình chiếu","部":["Đấu La 3"],"Từ_khoá":["Ác Ma vị diện","Vết rách Ác Ma","Hình chiếu ác ma dị giới"],"Thưởng_lần_đầu":{"Tên":"Thanh Tâm chú trảm đoạn tiếng thì thầm của ác ma","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháp quyết thủ thần chuyên phòng ngừa ác ma quân chủ dị vị diện xuyên giới cám dỗ xâm thực, dựng tường cao trong thức hải tuyệt đối không luân lạc thành con rối ác ma.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phổ trảm kích phá không lưỡi liềm hắc ám","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến pháp sắc bén giải mã ngược liêm kỹ cắt không gian của ác ma cấp cao chuyển hoá thành chính đạo tự dùng, chiêu thức quỷ quyệt và cực kỳ giàu sức xé rách.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Lĩnh vực thánh quang thanh tẩy Thánh Thần Thiên Sứ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Lĩnh vực thẩm phán thần thánh thuần tuý hoàn toàn lột xác thăng hoa trước vết rách ác ma tột cùng tăm tối, gây ra trọng thương khắc chế gấp bội lên tất cả ma tộc dị giới.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thỉnh thoảng nhận được tinh hạch ác ma đề thuần, ma thiết ám kim và cảm ngộ kiên thủ bản tâm giữa ranh giới chính tà."},{"Tên":"Tử La thành · Tử La phân viện","部":["Đấu La 4"],"Từ_khoá":["Tử La thành","Tử La phân viện","Thiên La sơ đẳng Tử La phân viện"],"Thưởng_lần_đầu":{"Tên":"Chú giải tinh chỉnh vỡ lòng Huyền Thiên Công toàn dân","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Sách dẫn đạo cơ bản Huyền Thiên Công bản phổ cập tối ưu hoá thời đại tinh tế, ôn hoà củng cố nền tảng kinh mạch cho trẻ nhỏ và tăng nhẹ tốc độ minh tưởng giai đoạn đầu.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dịch bồi nguyên gen dinh dưỡng Tử La","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Dịch dinh dưỡng sinh mệnh ôn hoà do Liên Bang nghiên cứu riêng cho học đồng thức tỉnh sơ giai, cải thiện độ dẻo dai thể phách và ổn định khả năng dung nạp hồn hoàn đầu tiên.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ấn thân hoà Lam Ngân song văn kim ngân","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Dấu ấn lá cỏ vương vấn linh vận khai mở của huyết mạch biến dị song sinh, ban tặng thiên phú vi hiệu kép: phụ trợ tăng phúc đồng đội và chưởng khống nguyên tố.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra thẻ tiêu vặt Liên Bang Tệ, phiếu thời lượng khoang mô phỏng sơ cấp và cảm ngộ trường học ấm áp."},{"Tên":"Thành Tử La · Viện Nghiên Cứu Cổ Hồn Thú","部":["Đấu La 4"],"Từ_khoá":["Viện Nghiên Cứu Cổ Hồn Thú","Viện Nghiên Cứu Tử La","Viện Nghiên Cứu Khoa Học Lam Tiêu"],"Thưởng_lần_đầu":{"Tên":"Đồ phổ diễn hoá gen viễn cổ hồn thú","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thiết bị đầu cuối nghiên cứu khoa học ghi chép tỉ mỉ đặc trưng huyết mạch các loài hồn thú đã tuyệt chủng và còn tồn tại trong suốt ba vạn năm qua, nhận biết cực chuẩn dị thú và hồn cốt.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộp bảo tồn sinh mệnh hằng nhiệt cực địa","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộp báu hằng nhiệt công nghệ cao của viện nghiên cứu dùng để phong ấn trứng pha lê viễn cổ, cất giữ tiên thảo, hồn cốt hoặc linh đan vạn năm không tan dược lực.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Chip truy nguyên huyết mạch Thái Cổ Long Thần","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Dữ liệu phân tích huyết mạch kết tinh tâm huyết của các nhà cổ sinh vật học hàng đầu Liên Bang, lĩnh ngộ có thể kích phát mạnh mẽ tiềm năng tầng sâu của huyết mạch bản thân.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra mẫu hoá thạch hồn thú, cao dinh dưỡng độ thuần cao và tâm đắc phân tích nghiên cứu khoa học nghiêm cẩn."},{"Tên":"Thiên La Tinh · Học Viện Hồn Sư Cao Cấp Thiên La","部":["Đấu La 4"],"Từ_khoá":["Thiên La Tinh","Học Viện Thiên La","Lớp Thiếu Niên Cao Năng","Học Viện Thành Thiên La"],"Thưởng_lần_đầu":{"Tên":"Phổ thể năng ma quỷ khủng bố của Quý Hồng Bân","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Phương pháp đặc huấn rèn giũa tâm chí và thể năng cực hạn của nghiêm sư Lớp Thiếu Niên Cao Năng, nâng cao rõ rệt khả năng chịu áp lực thực chiến cùng độ vững chắc của công phu căn bản.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Giáo trình chiến tranh tinh tế kiểu hải tặc của Ngân Thiên Phàm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến thuật dụ địch bằng chiến cơ tinh tế vượt ngoài quy chuẩn do danh sư chiến hạm đạo quỷ tài đích thân truyền dạy, di chuyển vị trí trong khoang mô phỏng lẫn không chiến thực tế đều hiểm hóc khôn lường.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tử tinh giới quán quân tuyển chọn lớp cao năng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Nhẫn hồn đạo trữ vật vinh dự thanh niên cao nhất Thiên La Tinh, bên trong kèm một khối Tinh Thần Thiết Hồn Đoán và mười tín vật đề cử Sử Lai Khắc cấp trắng.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra tích điểm mô phỏng chiến tranh tinh tế, bữa ăn dinh dưỡng cao năng và cảm ngộ phối hợp đoàn chiến của thiên tài thiếu niên."},{"Tên":"Thiên La Tinh · Trung Tâm Hàng Không Vũ Trụ Thành Thiên La","部":["Đấu La 4"],"Từ_khoá":["Trung Tâm Hàng Không Vũ Trụ Thành Thiên La","Thành Thiên La","Cảng Hàng Không Vũ Trụ Thiên La"],"Thưởng_lần_đầu":{"Tên":"Vé thông hành khoang hạng nhất dân dụng liên hệ sao","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Vé tàu vũ trụ tiện lợi thông hành các hành tinh hành chính vòng trong Liên Bang cùng vòng tay chống mất trọng lực, di chuyển tinh tế thoải mái nhanh chóng không tổn hại khí huyết.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Băng trán chống chóng mặt bước nhảy á quang tốc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Băng trán ổn định tinh thần trang bị tiêu chuẩn của phi hành gia, giảm thiểu đáng kể cảm giác buồn nôn chóng mặt trong thức hải do bước nhảy không gian và xoay lộn tốc độ cao gây ra.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Pháo phụ laser năng lượng cao hộ hàng tinh tế","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháo vác vai hoả lực hạng nặng di động cấp an ninh cảng hàng không vũ trụ, nạp năng lượng nhanh chóng và tầm bắn cực xa trong môi trường chân không, lợi khí phòng bị hải tặc không gian.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh dễ nhận đặc sản phong vị ngoại tinh, bảng giờ tàu tuyến bay tinh tế và thường thức hàng hải không gian."},{"Tên":"Thiên Đấu Tinh · Toà Nhà Thiên Tế Và Khu Vực Thủ Đô","部":["Đấu La 4"],"Từ_khoá":["Thiên Đấu Tinh","Toà Nhà Thiên Tế","Viện Bảo Tàng Thiên Đấu Tinh"],"Thưởng_lần_đầu":{"Tên":"Túi hương thanh lọc khí Lam Ngân biển nước ngọt","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Túi thanh tâm đan từ Lam Ngân Thảo ven biển nước ngọt đặc sắc của Thiên Đấu Tinh, đeo bên người giúp hô hấp thông suốt, tăng tốc hồn lực tự nhiên hồi lưu.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bản dập trấn viện Bảo tàng Cổ Hồn Thú","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản dập tinh thần mô phỏng thần vận cốt cách cổ thú mười vạn năm, quán tưởng có thể rèn giũa đảm phách thức hải và tăng cường uy thế phụ thể thú võ hồn.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Mặt dây chuyền bạc hộ mệnh nguyên tố Bạch Ngân Long Thương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng khí tức thủ hộ nguyên tố bảy màu cấp Siêu Thần lưu lại từ trận tập kích khủng bố toà nhà Thiên Tế, khi lâm vào tuyệt cảnh sẽ tự động mở ra bình chướng nguyên tố cứu mạng.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra ngọc trai đặc sản Thiên Đấu Tinh, thẻ nạp giá trị cao Liên Bang và kiến văn đô thị tinh tế phồn hoa."},{"Tên":"Thiên Đấu Tinh · Hàn Thành Băng Nguyên Bắc Đẩu","部":["Đấu La 4"],"Từ_khoá":["Băng Nguyên Bắc Đẩu","Băng Tộc Bắc Đẩu","Hàn Thành Băng Tộc"],"Thưởng_lần_đầu":{"Tên":"Cao dưỡng nhan ôn mạch hàn ngọc Băng Tộc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cao tuyết hộ mạch do Băng Tộc Bắc Đẩu điều chế đời đời, ôn hoà nhuận dưỡng kinh lạc bị nhiễm lạnh và chống đỡ hàn khí băng nguyên cực hàn xâm nhập cơ thể.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Vũ phổ khống tuyết cực hàn Băng Thiên Tuyết Nữ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kỹ khống chế sân băng tuyết tinh diệu tuyệt luân của trực hệ Băng Tộc, mỗi cử chỉ đều khiến băng tinh rợp trời rơi rụng, kiêm toàn khả năng làm chậm diện rộng cùng sát cơ duy mỹ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Linh lộ huyết Phỉ Thuý Hoàng trị tận gốc thiên tàn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bảo lộ dung hợp sinh mệnh bản nguyên cấp Thần cùng sinh cơ Phỉ Thuý Phượng Hoàng, nhổ tận gốc mầm hoạ thấu chi huyết mạch và ban tặng khả năng tự chữa lành bằng sinh cơ băng hoả.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra quặng băng tinh cực hàn, trà băng liên tuyết nguyên và cảm ngộ thanh lãnh lánh đời tĩnh tu."},{"Tên":"Thiên Đấu Tinh · Khu Mỏ Tinh Tế Kim Loại Hiếm","部":["Đấu La 4"],"Từ_khoá":["Khu Mỏ Thiên Đấu Tinh","Trú Địa Đoàn Đặc Chiến Kiêu Long","Mạch Khoáng Tinh Tế"],"Thưởng_lần_đầu":{"Tên":"Giáp trợ lực ngoại cốt cách đặc chiến Kiêu Long","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Giáp trợ lực cơ giới hạng nhẹ do bộ đội đặc chủng đóng quân tại mỏ trang bị, tăng vọt tốc độ hành quân mang vác nặng và lực xung kích khi ra đòn cận chiến cận thân.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Rương quặng thô Trầm Ngân Thiên Đấu Tinh độ thuần cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Cả rương kim loại hiếm phẩm cấp cao giàu linh tính được tôi luyện qua bức xạ không gian, cực kỳ thích hợp để rèn đúc đấu khải tam tự, tứ tự và giáp chiến cơ.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Dị kim phôi thai Thần Đoán mạch sâu tinh hạch","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Khối phôi kim loại sống hiếm thấy cộng sinh nơi lõi mạch khoáng vạn mét của Thiên Đấu Tinh, sở hữu tiềm chất bẩm sinh để đột phá lên phẩm cấp tạo hoá Thần Đoán.","Điểm_rơi":"Nghề_phụ"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường ra các loại khoáng sản cộng sinh tinh tế, lưỡi cắt laser khai khoáng và kỹ xảo phòng vệ đặc chiến."},{"Tên":"Truyền Linh Tinh · Đầu Não Thuộc Địa Truyền Linh","部":["Đấu La 4"],"Từ_khoá":["Truyền Linh Tinh","Truyền Linh Tinh Liên Bang","Hành Tinh Hành Chính Truyền Linh"],"Thưởng_lần_đầu":{"Tên":"Cầu hồn linh nhân tạo cải tiến tinh tế","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cầu hồn linh nhân tạo vạn năm ổn định do Trung tâm Nghiên cứu Khoa học Truyền Linh Tinh bồi dưỡng, tương thích ôn hoà với mọi loại võ hồn, cường hoá hồn kỹ mà không gây bài xích.","Điểm_rơi":"Năng_lực_thiên_phú"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Dung dịch thích ứng hồn cốt vạn năm nhân tạo","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Dược dịch dung hợp nghiên cứu phối hợp với hồn cốt nhân tạo thế hệ mới của Truyền Linh Tinh, khiến độ bài xích khi hấp thu hồn cốt về mức số không và tăng nhẹ niên hạn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Khế ấn hoà bình người - thú Tinh vực Truyền Linh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thần bí ấn ngưng tụ niềm tin người - thú tương trợ thời đại tinh tế, tăng mạnh giới hạn thống ngự nhiều tôn hồn linh cao giai hiệp đồng tác chiến.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra viên nang tẩm bổ hồn linh, linh thực đặc sản Truyền Linh Tinh cùng thủ ký nghiên cứu khoa học hồn linh hiện đại."},{"Tên":"Đấu La Tinh · Căn cứ tiểu hành tinh quỹ đạo","部":["Đấu La 4"],"Từ_khoá":["Căn cứ tiểu hành tinh quỹ đạo","Cảng mẹ Hạm đội 1","Phòng tuyến không gian ngoài hành tinh mẹ"],"Thưởng_lần_đầu":{"Tên":"Ủng đẩy cận chiến không trọng lực ngoài không gian","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chiến ủng phản lực véc-tơ trang bị tiêu chuẩn của lục chiến đội không gian Hạm đội 1, chuyển hướng toàn phương vị vững - chuẩn - hiểm trong môi trường mất trọng lực và trên không.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chip điều khiển hoả lực liên động phòng không quỹ đạo","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Mô-đun khoá mục tiêu thông minh cùng nguồn gốc với mạng phòng thủ pháo đài tiểu hành tinh, hỗ trợ hồn đạo khí hoặc chiến cơ dự đoán quỹ đạo mục tiêu siêu thanh.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Trụ tinh thể nạp năng lượng pháo chính pháo đài không gian","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Trụ năng lượng chính vật chất siêu mật độ cao dự trữ chiến lược của phòng tuyến số một hành tinh mẹ, có thể làm nguồn năng lượng át chủ bài cho chiến hạm sinh thái hoặc cơ giáp cấp Thần.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều viên nang duy trì sự sống hàng không vũ trụ, khối hợp kim thiên thạch cùng chiến sách phòng ngự lập thể ngoài không gian."},{"Tên":"Đấu La Tinh · Khu tự trị Tinh La và Thiên Đấu","部":["Đấu La 4"],"Từ_khoá":["Đấu La Tinh","Hành tinh mẹ Đấu La","Khu tự trị Tinh La","Khu tự trị Thiên Đấu","Cổ tích hành tinh mẹ Đấu La"],"Thưởng_lần_đầu":{"Tên":"Bình tụ nguyên linh khí nồng đậm hành tinh Bán Thần","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thu thập trực tiếp linh khí sinh mệnh nồng độ cao vào sáng sớm ở rừng rậm hành tinh mẹ rồi hoá lỏng thành, uống một ngụm khi tác chiến ở hành tinh khác lập tức hồi phục hồn lực.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tập bản rập bia võ đạo cổ tích ba vạn năm","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Rập từ tàn bia phát lực và minh tưởng tại di chỉ tông môn thượng cổ của hành tinh mẹ, đối chiếu xưa nay có thể khiến công pháp cơ bản vận chuyển tinh thuần thêm hai phần.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thẻ gỗ trường sinh được khí vận hành tinh mẹ che chở","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hộ bài gỗ cổ thấm đẫm khí tức bản nguyên của hành tinh sinh mệnh cấp Bán Thần, thường đeo tăng mạnh tốc độ lành thương bệnh và củng cố bình cảnh trước cấp 100.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra tiên quả hữu cơ hành tinh mẹ, huy chương kỷ niệm văn hoá cổ cùng cảm ngộ thổ nạp thiên nhân hợp nhất."},{"Tên":"Đấu La Tinh · Trạm khảo sát khoa học Băng Hải Cực Bắc","部":["Đấu La 4"],"Từ_khoá":["Băng Hải Cực Bắc","Trạm khảo sát khoa học Băng Hải Cực Bắc","Di chỉ trứng băng hai màu"],"Thưởng_lần_đầu":{"Tên":"Bộ đồ lặn thăm dò khảo sát khoa học chịu lạnh biển sâu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đồ lặn hằng nhiệt kháng áp có thể tự do xuyên hành dưới tầng băng vạn mét ở bắc băng dương Cực Bắc, tích hợp quét sóng âm dấu hiệu sinh tồn.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hạt băng phách biển sâu Ma Hồn Đại Bạch Sa","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hạt châu lạnh do tộc quần hải hồn thú cổ xưa lưu thủ Băng Hải Cực Bắc tặng, tăng mạnh uy lực song thuộc tính thuỷ - băng và khả năng kháng đóng băng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thai vận hỗn độn tiên thiên của trứng băng kim ngân","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng thai tức tiên thiên tàn lưu nơi thâm uyên băng giá của trạm khảo sát do huyết mạch Kim Ngân Long Vương thai nghén, luyện hoá có thể làm tinh thuần cực lớn tầng thứ huyết mạch bản thân.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh dễ nhận mẫu vạn tái huyền băng, dầu cá biển sâu vùng cực cùng bí văn địa chất viễn cổ."},{"Tên":"Sử Lai Khắc Thành · Tán cây Vĩnh Hằng Chi Thụ","部":["Đấu La 4"],"Từ_khoá":["Tán cây Vĩnh Hằng Chi Thụ","Thánh điện Sinh Mệnh Học Phái","Hồ tĩnh tu của Thụ lão"],"Thưởng_lần_đầu":{"Tên":"Giọt sương sinh mệnh thuần tuý từ lá cây Vĩnh Hằng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Giọt dịch sinh mệnh hoàng kim ngưng tụ vào buổi sớm trên lá non tán cây, uống vào gột rửa nội thương kinh mạch, kéo dài tuổi thọ và tăng mạnh độ thân hoà hệ Mộc.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bí thuật ghép nối bản nguyên Sinh Mệnh Học Phái","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt học dẫn độ và chữa lành không hao tổn năng lượng sinh mệnh mà Thụ lão dày công nghiên cứu cả đời, tạo nghệ cứu chữa trọng thương hấp hối và thúc đẩy tiên thảo đạt mức xuất thần nhập hoá.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thần ban mẫu thụ sáng sinh vĩnh hằng A Ngân","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Được bản nguyên Vĩnh Hằng Chi Thụ - hạch tâm sinh mệnh của hành tinh mẹ Đấu La tán thành và gia hộ, sinh cơ trong cơ thể như biển không cạn, tỉ lệ sống sót khi vượt thần kiếp tăng vọt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra nhiều quả sinh mệnh cấp Thần, tinh thể sinh cơ xanh biếc cùng cảm ngộ quy tắc vạn vật phục sinh, tiên khí lượn lờ."},{"Tên":"Sử Lai Khắc Thành · Phòng mô phỏng Khoa Chỉ huy Tinh tế","部":["Đấu La 4"],"Từ_khoá":["Khoa Chỉ huy Tinh tế","Lớp thực nghiệm Tinh chiến","Phòng mô phỏng Đường Chấn Hoa"],"Thưởng_lần_đầu":{"Tên":"Sổ tay kéo cần cực hạn chiến cơ tinh tế","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt kỹ xoay chuyển thất tốc không chiến quần vòng tầm gần do danh sư tinh chiến Đường Chấn Hoa đúc kết, khi lái chiến cơ hoặc không chiến tầm cao cực dễ bám sát đuôi địch.","Điểm_rơi":"Công_pháp"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Trận đồ hiệp đồng bầy đàn Ba Mươi Ba Thiên Dực","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Phương án biên đội chiến thuật đa cơ nhất thể làm nên tên tuổi của Lớp thực nghiệm Tinh chiến, hiệu suất giằng co lập thể và tập trung hoả lực của tiểu đội tăng bốn phần.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Huân ấn chỉ huy quan hộ vệ hạm cấp Lưu Tinh","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thần lạc ấn vinh dự nhận được khi vượt qua khảo hạch thống soái hạm đội cấp Địa ngục, lực tính toán vi thao đa tuyến và trực giác chiến trường tinh tế đứng đầu cùng lứa.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra huy chương Sử Lai Khắc trắng và vàng, hộp dụng cụ sửa chữa chiến cơ cùng tâm đắc phục bàn không chiến quần vòng ngoài không gian."},{"Tên":"Sử Lai Khắc Thành · Điện đổi huy chương","部":["Đấu La 4"],"Từ_khoá":["Điện đổi huy chương","Sảnh quy đổi Sử Lai Khắc","Kho huy chương ngũ sắc"],"Thưởng_lần_đầu":{"Tên":"Hộp mười huy chương Sử Lai Khắc cấp Vàng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộp huy chương tiền tệ cứng dùng để đổi linh vật trăm năm, thời lượng tu luyện và hồn đạo khí tinh lương một cách thuận tiện tại Sử Lai Khắc Thành, thực dụng và đắt khách.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Linh tuỷ mười vạn năm cung cấp riêng cho huy chương cấp Đen","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Linh tuỷ sinh mệnh cô đặc chỉ quyền hạn huy chương cấp Đen mới có thể đổi, uống vào tăng vọt niên hạn hồn hoàn và nội tình khí huyết.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Phiếu đổi kim loại Thần rèn tuyệt mật cấp Đỏ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tín vật quyền hạn cao nhất của điện đổi Sử Lai Khắc, mang phiếu nhận ngay một khối thần kim có linh tính cấp Thần rèn Tạo hoá dùng để đúc đấu khải cấp Thần sáu chữ.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ra túi tiền Đấu La Tệ, tiền lẻ huy chương giai thấp cùng danh sách tồn kho kỳ trân trong viện."},{"Tên":"Sử Lai Khắc Thành · Anh Hùng Điện Đường Môn","部":["Đấu La 4"],"Từ_khoá":["Anh Hùng Điện Đường Môn","Anh Hùng Điện","Điện tượng đá tiên tổ"],"Thưởng_lần_đầu":{"Tên":"Ấn tẩy lễ uy áp tinh thần của tam đại tiên tổ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tâm ấn có được khi đối diện khảo nghiệm thần thức mênh mông từ các tượng đá tiền hiền Đường Môn qua nhiều thế hệ tại Anh Hùng Điện, đạo tâm trong trẻo kiên cường, không sợ uy áp.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tử Cực Ma Đồng thiên phá vọng tinh tế","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí truyền do nội môn Đường Môn Đấu La 4 kết hợp đồng thuật truyền thống với trinh sát tầm siêu xa ngoài không gian, cách lớp giáp chiến hạm vẫn có thể nhìn thấu tung tích địch.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Dư ấm tiên tổ song thánh Hải Thần Tu La","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một luồng thần vận bảo hộ huyết mạch vượt giới toát ra từ pho tượng tiên tổ ở nơi sâu nhất Anh Hùng Điện, gặp nạn hoá lành nơi tuyệt cảnh và tăng mạnh khí số phá quan.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều điểm cống hiến nội môn Đường Môn, cuộn phê chú Huyền Thiên Bảo Lục cùng tiếng gọi vinh quang tông môn vạn cổ."},{"Tên":"Sử Lai Khắc Thành · Kho vũ khí cấm kỵ Đường Môn","部":["Đấu La 4"],"Từ_khoá":["Kho vũ khí cấm kỵ Đường Môn","Kho vũ khí cấm kỵ","Địa kho Thần Chi Nộ"],"Thưởng_lần_đầu":{"Tên":"Lõi mô hình chiến cơ tàng hình Ngân Giáp Đại Bằng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Lõi năng lượng thu nhỏ chứa lớp phủ tàng hình kép quang học và hồn lực đỉnh cao của Đường Môn, cải tạo thiết bị bay mang theo người có độ ẩn tế cực cao.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Súng cầm tay tia xạ Tử Thần cấp Thần Đúc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Vũ khí phân giải đơn binh siêu mạnh được nhân viên phòng vệ kho vũ khí cấm kỵ mang theo, một đòn đủ để xuyên thủng đấu khải hộ thể thông thường dưới Chân Thần.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Đạn phong ấn răn đe vi hình Thần Chi Nộ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Đạn răn đe bảo mạng cấp chiến thuật mô phỏng ba mươi sáu viên vũ khí cấm kỵ huỷ tinh đóng gói thành, kích nổ có thể chôn vùi một nhóm nhỏ quân địch trong vũ trụ.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được vật liệu cách điện phản vật chất đỉnh cấp, tàn đồ thiết kế vũ khí tuyệt mật cùng lòng kính sợ cấm kỵ."},{"Tên":"Sử Lai Khắc Thành · Phủ đệ thế gia Nguyên Ân","部":["Đấu La 4"],"Từ_khoá":["Gia tộc Nguyên Ân","Gia tộc Thái Thản","Sử Lai Khắc Nguyên Ân phủ","Dinh thự Nguyên Ân Huy Huy"],"Thưởng_lần_đầu":{"Tên":"Sương minh tưởng tự nhiên lai người tinh linh","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Sương hoa điều hoà xung đột giữa khí huyết cương mãnh của Thái Thản và nguyên tố thanh linh của tinh linh, uống vào kinh mạch ôn thuận, ngày đêm tu luyện đều không nóng nảy.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quyết bách phát bách trúng Tử Tinh Linh Cung","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bí truyền tiễn thuật chuẩn xác dung hợp cảm ứng hệ phong của tinh linh tộc và truy tung bằng hồn lực, ngoài trăm bước thần tiễn liên hoàn chuyên phá tiết điểm chiêu thức kẻ địch.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Chân ý thần tiễn ngũ hành Tinh Linh Vương Cung","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ ý tiễn luân hồi phá diệt của trường cung cấp thần thức tỉnh từ huyết mạch phản tổ, khoá chặt tầm xa tất trúng lại kèm theo bộc liệt liên hoàn nguyên tố ngũ hành.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều bánh trái linh quả tinh linh, ống tên phá giáp đặc chế cùng phong thái thế gia bao dung ấm áp."},{"Tên":"Sử Lai Khắc Thành · Cảng mẫu hạm Ba Mươi Ba Thiên Dực","部":["Đấu La 4"],"Từ_khoá":["Ba Mươi Ba Thiên Dực","Cảng chiến hạm Thuý Ma Điểu","Xưởng tàu chiến hạm sinh thái"],"Thưởng_lần_đầu":{"Tên":"Đồ tác chiến đồng bộ thần kinh đặc chế Thiên Dực","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến phục bó sát sợi sinh học tiêu chuẩn của thành viên Ba Mươi Ba Thiên Dực, truyền dẫn hoàn mỹ huyết mạch hồn lực và chịu tải cực hạn giữa các vì sao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Lõi cộng hưởng sinh cơ hạm sinh thái Thuý Ma Điểu","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lõi phụ chiến hạm sinh vật được rèn bằng cách dung hợp gene hung thú Thuý Ma Điểu với thần kim, có thể ban cho cơ giáp mang theo đặc tính tự nuốt nhả phục hồi.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Bí điển dung hạm song giáp lưu lục tự đấu khải","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp chí cao không chiến tinh tế vượt thời đại dung hợp ba thứ gồm lục tự đấu khải cấp thần, cơ giáp cấp thần và chiến hạm sinh thái làm một, uy chấn tinh hải.","Điểm_rơi":"Công_pháp"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được dung dịch dinh dưỡng chiến hạm sinh vật, linh kiện chiến cơ vũ trụ cùng sự ăn ý nhiệt huyết của đồng đội sinh tử."},{"Tên":"Minh Đô · Đại sảnh tổng bộ Đấu Thiên Bộ","部":["Đấu La 4"],"Từ_khoá":["Đấu Thiên Bộ","Minh Đô Đấu Thiên Bộ","Đại sảnh Đấu Thiên Giả"],"Thưởng_lần_đầu":{"Tên":"Đồng hồ đeo tay thám hiểm tinh tế Đấu Thiên Giả cấp ba","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Đồng hồ đặc vụ tích hợp giám sát môi trường hành tinh nguy cơ cao, tín hiệu cầu cứu và kết toán điểm tích luỹ, không thể thiếu cho khai thác ngoại cần.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Chỉ dẫn săn giết dị thú hành tinh nguy cơ cao","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Toàn thư về điểm yếu của sinh vật dị chủng hung tàn tại các hành tinh tài nguyên như Nguyên Long do Đấu Thiên Bộ tổng hợp, khắc địch cực nhanh trong các trận chạm trán nơi hoang dã dị tinh.","Điểm_rơi":"khác"},"7 lần điểm danh":{"Tên":"Lệnh bài tử kim thống soái Đấu Thiên Giả cấp chín","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Huy lệnh tử kim tượng trưng cho quyền hạn ngoại cần cao nhất của Đấu Thiên Bộ, có thể ưu tiên nhận thần tài chiến lược của Liên Bang và điều động cảnh bị quân đồn trú hành tinh.","Điểm_rơi":"khác"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều điểm tích luỹ nhiệm vụ Đấu Thiên, bình xịt y tế tiện lợi cùng kỳ văn treo thưởng các tinh hệ."},{"Tên":"Minh Đô · Toà nhà Quốc hội và Quân bộ Liên Bang","部":["Đấu La 4"],"Từ_khoá":["Minh Đô","Quốc hội Liên Bang","Toà nhà Quốc hội","Thủ đô Liên Bang","Quân bộ Minh Đô Đấu La 4"],"Thưởng_lần_đầu":{"Tên":"Giấy thông hành đặc biệt bảy đại hành tinh hành chính","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Chip thông hành miễn kiểm do Quân bộ và Quốc hội liên hiệp ký phát, di chuyển qua lại giữa mẫu tinh và các cảng quân quản của tinh cầu thuộc địa thông suốt không trở ngại.","Điểm_rơi":"khác"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Sa bàn lục hợp vây hạm đội vũ trụ Liên Bang","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Giáo trình bọc sườn nhảy vọt vượt tinh vực của nhiều hạm đội do Quân bộ trưởng Bạch Lăng chủ trì diễn tập, tầm nhìn chiến lược vũ trụ và năng lực điều động tăng mạnh.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thần ấn thủ hộ mồi lửa văn minh viễn hàng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cảm triệu đại nguyện lực lo trước tính sau duy trì văn minh của toàn nhân loại, thần hồn kiên cường bất khuất lại nhận được gia trì dài hạn \"Vệ Sĩ Tinh Hải\".","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được bản tin quân chính Liên Bang, phụ cấp đồng Liên Bang hậu hĩnh cùng thể ngộ đại cục quan tinh tế."},{"Tên":"Minh Đô · Thăng Linh Đài thời kỳ bạo động Đấu La 4","部":["Đấu La 4"],"Từ_khoá":["Thăng Linh Đài thời kỳ bạo động Đấu La 4","Thăng Linh Đài cao nhất tổng bộ","Thăng Linh Đài mảnh vỡ Thần giới"],"Thưởng_lần_đầu":{"Tên":"Tinh thể linh lực mười vạn năm thời kỳ bạo động","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Linh tinh sắc màu thuần khiết kết tinh sau bão năng lượng tại Thăng Linh Đài cấp cao, sau khi hấp thu sẽ nâng mạnh toàn bộ hồn hoàn tiến về mười vạn năm.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Tàn ấn lôi uy Thú Thần Đế Thiên độ kiếp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lôi ấn hắc kim lưu lại khi mô phỏng Thú Thần viễn cổ trùng kích thần kiếp nơi sâu trong Thăng Linh Đài, tôi luyện thể phách thần thức không sợ lôi kiếp thành thần trong tương lai.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Đạo chủng mảnh vỡ quy tắc Thần giới viễn cổ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Hấp nạp chân vận của mảnh vỡ Thần giới Đấu La thượng cổ cuối cùng tại lõi Thăng Linh Đài, trợ giúp lĩnh vực sớm lột xác ra hình thức ban đầu của quy tắc chuẩn Thần giới.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều sương bản nguyên hồn linh độ thuần cao, bùa hộ mệnh kháng bão năng lượng cùng thể ngộ săn thú vượt giai."},{"Tên":"Sâm La Tinh · Phân viện Sâm La Sử Lai Khắc","部":["Đấu La 4"],"Từ_khoá":["Phân viện Sâm La Sử Lai Khắc","Học viện Trung Ương Sâm La","Sâm La Thành"],"Thưởng_lần_đầu":{"Tên":"Áo choàng thợ săn rừng nguyên sinh Sâm La","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng quang học mô phỏng thích nghi với rừng rậm cuồng dã nhiều mưa của Sâm La Tinh, cách ly muỗi bọ chướng khí độc hại đồng thời ẩn giấu tung tích khí tức.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bác kích cương nhu phổ người thú cùng luyện","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Kỹ năng thực chiến đúc kết từ việc cận chiến vật lộn cọ xát với hồn thú cấp cao đặc sắc của phân viện Sâm La, hoá giải cự thú man lực va chạm đặc biệt tinh diệu.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hồn cốt lượn hai cánh Băng Ma Long Hoàng","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt cánh tay phải hệ Băng Long bảy vạn năm trân tàng trong bảo kho của phân viện Sâm La, gồm cả móng rồng băng phong lẫn đột phá phòng ngự cực tốc; đã thu vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được linh quả khổng lồ đặc sản Sâm La, huy hiệu giao lưu phân viện cùng thể ngộ bác kích tự nhiên cuồng dã."},{"Tên":"Sâm La Tinh · Băng Hoả Lưỡng Nghi Nhãn nhân tạo","部":["Đấu La 4"],"Từ_khoá":["Sâm La song tuyền","Băng Hoả Lưỡng Nghi Nhãn nhân tạo","Sâm La Tinh Dược Cốc"],"Thưởng_lần_đầu":{"Tên":"Phỏng Song Tuyền Cực Hàn Sí Nhiệt Thối Thể Dịch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo dịch luyện thể lấy nước suối ngoại vi Sâm La Song Tuyền pha loãng đóng gói, ngâm nhiều lần có thể tăng mạnh kháng tính thuỷ hoả cùng độ dẻo dai của da thịt.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thập Vạn Niên Linh Trí Tiên Thảo Bán Sinh Đan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ đan luyện từ chồi bên của tiên phẩm niên đại cao được bồi dưỡng tại Sâm La Dược Cốc, ôn hoà tinh luyện huyết mạch và trợ giúp ngưng tụ hồn hạch vững như Thái Sơn.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ngũ Thần Tạo Tuyền Âm Dương Điều Hoà Pháp Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tham ngộ đại thần thông của năm vị tiền bối thần cấp dẫn động địa mạch hành tinh tái tạo song tuyền, hai luồng khí âm dương thuỷ hoả trong cơ thể hoàn mỹ cân bằng cộng sinh.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được cánh hoa tiên thảo niên đại cao, thanh tuyền lộ kháng độc cùng cảm ngộ về phúc địa linh thiêng người thú cùng hưởng."},{"Tên":"Tinh Linh Tinh · Tinh Linh Tộc Cổ Thụ Vương Đình","部":["Đấu La 4"],"Từ_khoá":["Tinh Linh Tộc","Cổ Thụ Tinh Linh Tinh","Tinh Linh Vương Đình","Tinh Linh Nữ Vương Điện","Bán Sinh Tinh Linh Long"],"Thưởng_lần_đầu":{"Tên":"Tinh Linh Long Bán Sinh Thân Hoà Ngọc Địch","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Cây sáo gỗ thanh thuý do vệ đội du hiệp Tinh Linh thổi, có thể xoa dịu á long cuồng bạo cùng hồn thú bay lượn, cực kỳ dễ chiếm được thiện cảm của sinh linh tự nhiên.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Cổ Thụ Vương Đình Nguyệt Hoa Tẩy Lễ Lộ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thánh lộ màu bạc do Sinh Mệnh Cổ Thụ tại tâm lõi Tinh Linh Tinh hội tụ ánh trăng ngưng tụ thành, uống vào tinh thần chi hải thanh triệt không minh, phạm vi cảm tri tăng vọt.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tinh Linh Nữ Vương Tự Nhiên Sinh Thái Chúc Ấn","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Nhận được ấn ký hộ trì tự nhiên do vương thất Tinh Linh ban tặng theo lễ ngộ cao nhất, hễ ở trong chiến trường rừng cây biển cỏ thì toàn thuộc tính và hồi khí tăng 30%.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được rượu mật hoa quả Tinh Linh tộc, vật liệu cung tên gỗ thanh linh cùng tâm cảnh tự nhiên thuần tịnh hoà bình."},{"Tên":"Tinh Linh Tinh · An Lạc Viên Hung Thú Cấm Địa","部":["Đấu La 4"],"Từ_khoá":["An Lạc Viên","Tinh Linh Tinh An Lạc Viên","Hung Thú An Lạc Viên"],"Thưởng_lần_đầu":{"Tên":"Thâm Uyên Ma Long Tử Tinh Phá Diệt Lân","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Một mảnh vảy rồng màu tím sẫm rơi rụng ở nơi cư ngụ của hung thú Ma Hậu, gắn lên bao tay hoặc binh khí thì đòn đánh sẽ kèm theo kình lực nuốt chửng hung bạo của ma long.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Quang Ám Bạch Hổ Vương Âm Dương Chiến Ý Thiếp","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ chém giết dung hội hổ uy song sinh quang ám của hung thú Lam Hồ Điệp, khiến chiêu thức cường công kiêm toàn vẻ quang minh đường hoàng lẫn quỷ biến khôn lường của bóng tối.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thú Thần Đế Thiên Hắc Long Kiếm Ý Truyền Thừa Hạch","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ long hồn bất khuất cùng không gian hắc long kiếm ý suốt đời thủ hộ tộc hồn thú của một thế hệ Thú Thần, chiến lực hệ rồng và ám không đạt tới đỉnh phong tạo cực.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ngẫu nhiên nhận được lông linh thay rụng của hung thú mấy chục vạn năm, linh quả tự nhiên đỉnh cấp cùng cơ duyên hồn linh song hướng chọn chủ."},{"Tên":"Long Nguyên Tinh · Đấu Thiên Bộ Quân Quản Yếu Tái","部":["Đấu La 4"],"Từ_khoá":["Long Nguyên Quân Quản Yếu Tái","Long Nguyên Khoáng Khu Cơ Địa","Yếu Tái Lôi Quân Trạch"],"Thưởng_lần_đầu":{"Tên":"Cao Trọng Lực Hoang Dã Từ Bạo Bộ Thương","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Súng trường hồn đạo điện từ hạng nặng do quân đội đóng quân tại Long Nguyên Tinh trang bị để đối phó da dày của nguyên long, sức xuyên phá mạnh mẽ lại chống chịu được nhiễu loạn từ bạo ở khu mỏ.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Kỹ Thuật Tinh Luyện Loại Bỏ Ám Độc Nguyên Long Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thủ pháp độc môn nhìn thấu và tịnh hoá triệt để độc tố tinh thần ẩn giấu trong long nguyên tinh bị ô nhiễm, luyện khí nạp năng lượng an toàn không lưu lại hiểm hoạ.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Bách Chiến Đồ Long Tiên Phong Khu Can Chiến Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt thân thể hệ rồng 7 vạn năm rơi ra sau khi trảm sát nguyên long cấp lãnh chúa cao giai, tăng mạnh kháng tính trọng lực và sức mạnh; Đã cất vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được nhiều quặng thô nguyên long tinh, đồ hộp thịt năng lượng cao của quân trấn cùng tâm đắc phòng thủ phản công dựa vào tường thành."},{"Tên":"Long Nguyên Tinh · Ngoại Không Đánh Chặn Tinh Vực","部":["Đấu La 4"],"Từ_khoá":["Long Nguyên Ngoại Không","Rìa Lực Hấp Dẫn Hằng Tinh","Quỹ Đạo Hạm Đội Thứ Bảy"],"Thưởng_lần_đầu":{"Tên":"Áo Màng Kim Chống Bức Xạ Nhật Miện Hằng Tinh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Áo lót phòng hộ đặc chủng có thể giúp sinh tồn trong thời gian ngắn tại vành đai bức xạ siêu nhiệt độ cao ngoại vi hằng tinh, giảm sát thương thuộc tính hoả cùng bức xạ quang nhiệt cực cao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thái Không Khiêu Bang Trảm Thủ Đột Kích Kiếm Quyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Chiến pháp sắc bén của cường giả thần cấp khi di chuyển tốc độ cao giữa các hạm đội chân không để xông vào lõi chiến hạm địch, phá vỡ lá chắn phòng hộ của chiến hạm nhanh, chuẩn, hiểm.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Hằng Tinh Dục Hoả Ngân Long Phục Tô Thần Huy","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Cảm ngộ chí cao ngân long nguyên tố thần uy bất diệt bảo bọc con trong lõi Liệt Diễm hằng tinh, khi lâm vào tuyệt cảnh trọng thương có thể dẫn hoả quang hằng tinh niết bàn hộ hồn.","Điểm_rơi":"Hiệu_ứng_đang_có"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh ngẫu nhiên nhận được kết tinh nhật nhĩ hằng tinh, kim loại kỳ lạ từ tàn tích chiến hạm thái không cùng thể ngộ đại ái che chở sinh tử."},{"Tên":"Thiên Đường Tinh · Đại Hắc Nha Giao Dịch Sở","部":["Đấu La 4"],"Từ_khoá":["Thiên Đường Tinh","Đại Hắc Nha Giao Dịch Sở","Chợ Đen Thiên Đường Tinh"],"Thưởng_lần_đầu":{"Tên":"Thiết Bị Đầu Cuối Mạng Ngầm Mã Hoá Liên Tinh Hệ","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hồn đạo khí hacker kết nối trực tiếp bảng treo thưởng của các sở giao dịch ngầm lớn tại Thiên Đường Tinh, mua bán nặc danh vật tư cấm và tình báo dị tinh cực kỳ ổn định.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đấu La Thần Giới Cổ Sử Cô Bản Tàn Quyển","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bản chép tay bí văn Thượng Cổ Thần giới giá trên trời tuồn ra từ chợ đen, thấu triệt then chốt thành thần, bí mật thần vị cùng chân đế diễn biến quy luật vũ trụ.","Điểm_rơi":"khác"},"7 lần điểm danh":{"Tên":"Khoá Lõi Chiến Hạm Săn Giết Hải Tặc Tàng Hình","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Lõi điều khiển cùng nguồn động lực phi thuyền tàng hình đời mới thu giữ từ hải tặc đoàn tinh tế đỉnh cấp, lặn sâu giữa biển sao tập kích thoắt ẩn thoắt hiện.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được nhiều tang vật chợ đen tam bất quản, khoáng tài dị tinh hiếm có cùng thủ đoạn ứng đối nơi vùng xám."},{"Tên":"Tinh Tế Du Dặc · Tội Ác Chi Thành","部":["Đấu La 4"],"Từ_khoá":["Tội Ác Chi Thành","Tinh Cầu Tội Phạm Di Động","Cảng Hải Tặc Tử Hoả"],"Thưởng_lần_đầu":{"Tên":"Bom Thoát Hiểm Khói Điện Tử Chống Khoá Mục Tiêu","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Bom nhiễu loạn kép điện từ mạnh kèm hồn lực mà hải tặc tinh tế bắt buộc phải có khi trốn chạy, lập tức làm mù radar xung quanh và khoá tinh thần trong ba nhịp thở.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Pháo Hạt Cuồng Bạo Tử Hoả Hải Tặc Đoàn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Pháo oanh kích hạt nặng đơn binh cấp 9 đã cải tạo dỡ bỏ giới hạn an toàn, áp sát bắn phá uy lực khủng khiếp, chuyên phá giáp ngực cơ giáp hạng nặng.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Ám Hắc Tinh Không Lược Đoạt Giả Hồn Cốt","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Hồn cốt chân trái ám ảnh 8 vạn năm do thập nhị sứ giả Tội Ác Chi Thành bí mật cất giấu, ban tặng thuấn bộ chân không cùng trọng thương ám kích; Đã cất vào hành trang.","Điểm_rơi":"Hồn_cốt"}},"Ghi_chú_điểm_danh_thường":"Thường điểm danh nhận được tiền tinh thể Thiên Long cướp đoạt, mô-đun cải tạo chợ đen cùng kinh nghiệm cận chiến giáp hạm thái không tàn nhẫn."},{"Tên":"Liên Bang Đệ Thất Vũ Trụ Hạm Đội · Hàng Mẫu Thái Không","部":["Đấu La 4"],"Từ_khoá":["Hạm Đội Thứ Bảy","Mẫu Hạm Hạm Đội Vũ Trụ","Hạm Đội Tinh Tế Liên Bang"],"Thưởng_lần_đầu":{"Tên":"Huy Hiệu Phi Công Át Chủ Bài Ngân Giáp Đại Bằng","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Huy hiệu tinh anh chiến cơ hạm tải chủ lực Liên Bang, tăng hai mươi phần trăm độ nhạy điều khiển khi lái bất kỳ hồn đạo khí phi hành cùng chiến cơ không gian nào.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Đĩa phân lưu lá chắn phòng hộ lập thể tàu mẹ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trận bàn tuỳ thân cô đọng kỹ thuật san sẻ khiên chắn tàu mẹ cấp pháo đài không gian, tiểu đội kết trận có thể chống đỡ cứng đòn oanh tạc tập trung hoả lực cao hơn một bậc.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Chiến vực Hạm Hồn Thiết Huyết Viễn Chinh Tinh Hải","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Ảnh khắc chiến vực ngưng tụ quân uy vạn dặm viễn chinh của cả một hạm đội vũ trụ biên chế đầy đủ, tăng mạnh độ xuyên thấu hoả lực toàn quân khi chỉ huy hạm đội hoặc đánh đoàn.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được khối năng lượng hạm đội đặc chế, bản vẽ điều khiển hoả lực tinh vi cùng lĩnh ngộ kỷ luật quân đội không gian nghiêm cẩn."},{"Tên":"Mạng Toàn Tích · Khu Chiến Đấu Tinh Không Thế Giới Đấu La","部":["Đấu La 4"],"Từ_khoá":["Khu Chiến Đấu Tinh Không Thế Giới Đấu La","Khu Khoang Mô Phỏng Toàn Tích","Đấu Trường Xếp Hạng Không Chiến Ảo"],"Thưởng_lần_đầu":{"Tên":"Bộ Điều Tiết Rèn Luyện Cảm Giác Đau Mô Phỏng Cao","Phẩm_giai":"Hoàng","Xuất_xứ":"斗罗","Ghi_chú":"Plugin phụ trợ điều chỉnh độ đồng bộ cảm giác đau của khoang mô phỏng lên tám mươi phần trăm để tôi luyện phản xạ thần kinh thực chiến sinh tử, ngoài đời thực đối địch tuyệt đối không run tay.","Điểm_rơi":"Tinh_thần_lực"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Gói Chiến Thuật AI Luyện Tập Hỗn Chiến Trăm Chiến Hạm","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ huấn luyện thu thập toàn bộ dữ liệu diễn tập chiến dịch không gian kinh điển của trường quân đội Liên Bang, nhanh chóng rèn luyện nhãn quan đại cục chiến trường xuất sắc.","Điểm_rơi":"khác"},"7 lần điểm danh":{"Tên":"Kim Quán Ấn Trăm Trận Thắng Liên Tiếp Chiến Thần Ảo","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký tinh thần vinh quang ngưng tụ khi đứng đầu bảng xếp hạng đỉnh phong Khu Chiến Đấu Tinh Không Thế Giới Đấu La, tăng mạnh độ tập trung thức hải cùng khả năng tính toán chiến thuật tức thì.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được thời lượng miễn phí khoang mô phỏng, tiền ảo Thế Giới Đấu La cùng tâm đắc thực chiến thử sai không hao tổn."},{"Tên":"Sao Thiên Long · Hoàng Gia Nguyên Thạch Phường Thành Phong Long","部":["Đấu La 4"],"Từ_khoá":["Thành Phong Long","Hoàng Gia Nguyên Thạch Phường","Phong Long Đổ Thạch Phường"],"Thưởng_lần_đầu":{"Tên":"Hộ Chỉ Thần Thức Thám Châm Giải Thạch","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộ chỉ ngọc dẫn linh bí truyền của cao thủ cược đá, chạm nhẹ vào lớp vỏ nguyên thạch có thể khuếch đại nhẹ phản hồi năng lượng bên trong, giảm thiểu việc cắt hỏng nhìn lầm.","Điểm_rơi":"Nghề_phụ"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Khối Tinh Tuỷ Hoả Long Cực Phẩm Cắt Thắng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể hoả long thượng vị độ thuần khiết cao to bằng nắm đấm giải ra từ nguyên thạch da dày vạn năm, hấp thu có thể đại bổ khí huyết và tăng cường uy năng ngọn lửa.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Dịch Bản Nguyên Nguyên Thạch Tử Kim Thần Long","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thần tuỷ long tinh thể lỏng hiếm thấy cắt ra từ khối đá trấn điếm của nguyên thạch phường, luyện hoá có thể tẩy luyện toàn thân cốt cách kinh mạch và tăng vọt độ thuần khiết của long uy.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được nguyên thạch long tinh hạ phẩm trung phẩm, tiền lẻ Thiên Long Tinh Tệ cùng tuệ nhãn giám định bảo vật cược đá kịch tính."},{"Tên":"Sao Thiên Long · Đấu Giá Trường Hoàng Gia Phong Long","部":["Đấu La 4"],"Từ_khoá":["Đấu Giá Trường Hoàng Gia Phong Long","Nhà Đấu Giá Phong Long","Hoàng Thị Thương Hội"],"Thưởng_lần_đầu":{"Tên":"Áo Choàng Thu Liễm Khí Tức Nguỵ Trang Long Tộc Thượng Vị","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Áo choàng hoa quý dệt bụi vảy rồng, người không thuộc Long tộc mặc vào có thể mô phỏng khí tức Long tộc thuần khiết, trà trộn vào tinh hệ Long Mã không lộ sơ hở.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phá Không Ám Hắc Kích Mặc Khủng Long Kỵ Sĩ","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Chiến kích Long tộc nặng trịch cường giả cấp bậc hoàng gia phụng sự quen dùng, vung chém kèm theo long khí ăn mòn màu đen như mực, lực áp chế cận chiến cực mạnh.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Thuý Ngọc Tiên Linh Quả Bản Nguyên Sự Sống","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ quả ngàn năm Sao Thiên Long được bán đấu giá chốt màn, uống vào hoá thành tiên linh chi khí tinh thuần làm tràn đầy thần thức cùng nội hàm đột phá cấp 100.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được cống phẩm tinh xảo của dị tộc phụ dong, thẻ Thiên Long Tinh Tệ cùng mối quan hệ trùm thương nghiệp Long Mã."},{"Tên":"Sao Thiên Long · Thăng Long Đài","部":["Đấu La 4"],"Từ_khoá":["Thăng Long Đài","Lôi Đài Đại Tái Thăng Long","Trụ Khổng Lồ Thăng Long"],"Thưởng_lần_đầu":{"Tên":"Long Huy Vinh Dự Top 10 Đại Tái Thăng Long","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Huy hiệu long văn xích kim do Thiên Long Hội ban tặng cho tân tú đầu bảng, đi lại thông suốt không trở ngại trên Sao Thiên Long và nhận mười ngày tăng tốc tu luyện \"long khí gia trì\".","Điểm_rơi":"Hiệu_ứng_đang_có"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thất Thải Long Lực Thối Mạch Đoán Cốt Quyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thuật luyện thể vô thượng dẫn động long lực thể lỏng trên đỉnh Thăng Long Đài để tẩy rửa kinh lạc toàn thân, cường độ thể xác đuổi sát chân long thượng vị thuần huyết.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Trọng Chú Thăng Long Trụ Long Thần Khâm Định Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ấn ký hoàng giả chí cao lưu lại khi câu thông bản nguyên Long Thần viễn cổ nơi lõi trụ khổng lồ Thăng Long, vạn long thần phục và uy năng huyết mạch toàn thuộc tính tăng vọt.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay sản sinh kết tinh long lực bảy màu độ thuần khiết cao, linh vụ Hồ Thiên Dưỡng cùng ý chí chiến đấu nhiệt huyết quần long tranh bá."},{"Tên":"Sao Thiên Long · Hồ Thiên Dưỡng Và Long Lực Sảnh","部":["Đấu La 4"],"Từ_khoá":["Sao Thiên Long","Thiên Dưỡng Hồ","Long Lực Sảnh","Thiên Long Công Quán"],"Thưởng_lần_đầu":{"Tên":"Bình Thanh Tuyền Thiên Dưỡng Sinh Mệnh Thể Lỏng","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Vục trực tiếp nước suối sinh mệnh gần như thể lỏng ở tầng mặt Hồ Thiên Dưỡng đóng bình, uống hằng ngày nhanh chóng làm dịu vết thương ngầm sau trận kịch chiến và tình trạng thấu chi thần lực.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hô Hấp Pháp Long Lực Sảnh Dẫn Tiên Linh Khí","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp thổ nạp diễn dịch riêng để hấp thu tiên linh chi khí chiều cao của bán Thần giới, giảm mạnh tiêu hao năng lượng khi đột phá cấp Thần và Chân Thần.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Tinh Thể Sáng Sinh Lõi Sự Sống Long Thiên Dưỡng","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Một mảnh tinh thể vụn lõi thiên dưỡng bản nguyên do Mẹ Sự Sống song tinh âm thầm tặng, chứa đựng thần vận tạo hoá sáng sinh, ổn định thần hạch độc nhất vô nhị.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được hạt sương sinh mệnh thể lỏng, đá long lực độ thuần khiết cao cùng sự hưởng thụ ôn nhuận nuôi dưỡng thần khu."},{"Tên":"Sao Thiên Long · Thập Bát Long Kỵ Điện Thiên Long Hội","部":["Đấu La 4"],"Từ_khoá":["Thập Bát Long Kỵ Điện","Thiên Long Hội","Thiên Long Tổng Thương Hội","Toạ Long Thê Tức Phong"],"Thưởng_lần_đầu":{"Tên":"Vạn Kim Tinh Thẻ Thiên Long Tổng Thương Hội","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Thẻ tinh thể hắc kim uy tín cao nhất của Thiên Long Tổng Thương Hội, chứa hạn mức Thiên Long Tinh Tệ dồi dào, có thể tự do mua sắm kỳ tài chiến lược ở trăm tộc Long Mã.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Phổ Thương Quang Minh Diệu Thế Thự Quang Long Kỵ Sĩ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tinh yếu thương thuật hợp nhất người rồng cấp Siêu Thần tung hoành tinh hệ của thủ toạ kế nhiệm Chung Chí Xương, mũi thương sáng chói đường hoàng, công kích chính diện vô song.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Khế Ấn Hợp Thể Đồng Mệnh Toạ Long Siêu Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Bí ấn xếp chồng sinh mệnh giữa kỵ sĩ và cự long thuần huyết thuộc cơ mật tối cao của Thiên Long Hội, tăng gấp bội chiến lực khi hợp thể cùng chiến thú hoặc hồn linh.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được thần tài cúng phụng của Long tộc thượng vị, dung dịch bảo dưỡng chiến giáp long kỵ cùng uy nghi bá chủ tinh hệ."},{"Tên":"Sao Thiên Long · Long Mộ Lõi Long Giới","部":["Đấu La 4"],"Từ_khoá":["Long Mộ","Long Mộ Lõi Long Giới","Long Thần cốt mộ","Cửu Thải Long Mộ"],"Thưởng_lần_đầu":{"Tên":"Mảnh Xương Bất Diệt Long Vương Thượng Vị Viễn Cổ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Mảnh tàn cốt thần long chân chính bất hủ trải qua muôn vàn năm nơi sâu nghĩa địa Long Giới, dung nhập vào đấu khải hoặc hồn cốt hiện có có thể khiến phẩm chất tăng vọt.","Điểm_rơi":"Hồn_cốt"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Vạn Long Bi Minh Địch Hồn Thủ Mộ Khúc","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí pháp tinh thần xoa dịu oán khí tàn hồn vô tận của long mộ và nhận gia trì chiến ý của cổ long, thức hải ngưng luyện như sắt thần cùng long uy cuồn cuộn.","Điểm_rơi":"Tinh_thần_lực"},"7 lần điểm danh":{"Tên":"Tinh Thể Cửu Thải Thần Tuỷ Di Thoái Long Thần","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tuỷ rồng chí cao chín màu ngưng kết nơi chôn cất lõi hài cốt Long Thần, giải phóng dần vĩ lực sáng sinh và huỷ diệt theo thứ bậc, không trực tiếp ban thần vị.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên hay nhận được đá tiên linh Long Giới chiều cao, tinh tuỷ long tinh viễn cổ cùng long uy thái cổ chấn động thần hồn."},{"Tên":"Thiên Mã Tinh · Thần Chi Môn Không Gian","部":["Đấu La 4"],"Từ_khoá":["Thần Chi Môn Không Gian","Long Mã Thần Chi Môn","Cự môn truyền tống song tinh"],"Thưởng_lần_đầu":{"Tên":"Đá định vị thuấn di gấp khúc vượt tinh cầu","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thạch trắng bạc khắc hoạ đường vân lỗ sâu ổn định của Thần Chi Môn, kích hoạt trong vòng trăm dặm có thể phớt lờ can nhiễu thông thường để dịch chuyển tức thời về toạ độ điểm mốc.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Song Tinh Triều Tịch Cương Chấn Dẫn Năng Quyết","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ công đứng bên cạnh Thần Chi Môn bắt lấy tương tác triều tịch năng lượng giữa hai ngôi sao Thiên Long và Thiên Mã, hiệu suất thổ nạp năng lượng đa vũ trụ tăng gấp bội.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Siêu Duy Không Gian Môn Hộ Chưởng Khống Đạo Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tham thấu bản nguyên cấu tạo của siêu cự hình không gian thần khí liên kết hai bán Thần tinh, tạo nghệ không gian thiết cát, phong toả và dịch chuyển vượt giới đạt tới xuất thần nhập hoá.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều không gian thứ nguyên ngân sa, linh lộ song tinh giao hội cùng thể ngộ không gian pháp tắc mênh mông."},{"Tên":"Thiên Mã Tinh · Trang viên Thiên Mã và hội trường đấu bảo","部":["Đấu La 4"],"Từ_khoá":["Thiên Mã Tộc","Kỵ sĩ đoàn Thiên Mã","Trang viên Thiên Mã","Hội đấu bảo Long Mã","Thiên Mã Cung"],"Thưởng_lần_đầu":{"Tên":"Hộp lễ vật tử tinh quý khách bách tộc hội minh","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hậu lễ trao tặng sứ tiết các tộc tại đại hội thành lập Liên bang Long Mã, bên trong chứa linh tửu Thiên Mã và nhiều khối phụ liệu rèn đúc cấp Thần đặc sản dị tinh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Thiên Mã thủ toạ Bát Dực Trảm Không đao ý","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tuyệt học ngưng tụ đấu khí mênh mông vào quang dực sau lưng để chém ngang thái hư của chí cường giả Thiên Mã tộc, nhục thân vượt chân không ngạnh kháng chiến hạm phong mang tất lộ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Thần khí Lưu Tinh Lệ Sinh Cơ Hộ Chủ Truỵ","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Nước mắt vì sao thủ hộ sinh mệnh đồng nguyên với kỳ trân áp trục truyền kỳ của hội đấu bảo, đeo sát người ôn dưỡng có thể khiến thân thể trọng thương sắp chết tắm mình trong ánh sáng hồi phục trong nháy mắt.","Điểm_rơi":"Hành_trang"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được kỳ trân dị quả các tộc Long Mã, tình báo nội bộ hội đấu bảo và khí độ minh hội hào hùng."},{"Tên":"Thiên Mã Tinh · Võ đài quảng trường Thiên Mã","部":["Đấu La 4"],"Từ_khoá":["Quảng trường Thiên Mã","Đấu trường tân tú tương lai","Đại võ đài Thiên Mã"],"Thưởng_lần_đầu":{"Tên":"Hộp tinh tệ chuỗi thắng giải khiêu chiến tân tú","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Hộp tiền thưởng hậu hĩnh khi lọt vào top đầu đại tỷ thí thanh niên bách tộc Long Mã, chứa đầy Thiên Long tinh tệ thượng phẩm và linh thảo hồi phục đấu khí.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bách Tộc Dị Năng Sách Chiêu Thực Chiến Tổng Lục","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Bảo điển ghi chép chi tiết sơ hở chiến kỹ thiên phú của hàng chục cường tộc như Đường Lang tộc, Ngự Không tộc, Lam Hải tộc..., giao phong vượt tộc chiếm trọn tiên cơ.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Khôi thủ ban bảo Thiên Dưỡng Thối Thần Quan","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Tiên linh bảo quan phần thưởng trọng hậu cho quán quân đại tái tân tú, khi đeo tăng mạnh giới hạn chịu áp của tinh thần lực và gia tốc thần thức hoá thực.","Điểm_rơi":"Tinh_thần_lực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều chiến lợi phẩm luận bàn dị tộc, danh vọng reo hò tại quảng trường Thiên Mã và kiến văn võ đạo bách tộc."},{"Tên":"Thiên Hoà Tinh · Hoàng cung và thương cảng Thiên Hoà","部":["Đấu La 4"],"Từ_khoá":["Thiên Hoà Tinh","Hoàng cung Thiên Hoà","Thương cảng Thiên Hoà"],"Thưởng_lần_đầu":{"Tên":"Nhẫn vàng trữ vật cự phú Thiên Hoà tộc","Phẩm_giai":"Tử","Xuất_xứ":"斗罗","Ghi_chú":"Nhẫn vàng trữ vật rộng rãi được chế tác tinh xảo bởi một trong ba tộc giàu có hàng đầu hệ sao Long Mã, kèm theo một lô kim loại hiếm mậu dịch liên sao và tinh tệ chất lượng cao.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Hộ Tinh Đại Trận Trận Nhãn Phân Lưu Bàn","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Trận bàn phòng ngự luyện chế phỏng theo hạch tâm đại trận phòng ngự cấp hành tinh của Thiên Hoà Tinh, khi triển khai ở căn cứ có thể tăng mạnh độ bền hộ tráo của doanh trại.","Điểm_rơi":"Nghề_phụ"},"7 lần điểm danh":{"Tên":"Tinh thể thăng duy bí tàng hoàng thất Thiên Hoà","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Kỳ tinh tiến hoá chuẩn Thần giới do Thiên Hoà tộc dốc toàn lực tài chính cả nước thu thập, luyện hoá có thể củng cố vững chắc lĩnh vực tiểu thế giới và bản nguyên sinh mệnh của bản thân.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được tiên quả nông nghiệp - chăn nuôi trù phú, cơ hội thương mại liên sao quy mô lớn và cảnh tỉnh cư an tư nguy."},{"Tên":"Thần Ma Tinh · Điện Bát Tí Thần Ma","部":["Đấu La 4"],"Từ_khoá":["Thần Ma Tinh","Điện Bát Tí Thần Ma","Tộc Bát Tí Thần Ma"],"Thưởng_lần_đầu":{"Tên":"Hoang Tinh Cuồng Bạo Trọng Lực Đoán Cơ Thạch","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Đá mài ám kim nặng nề khai thác từ hạch tâm Thần Ma Tinh thượng võ, mài giũa nhục thân quyền cước có thể khiến chiêu thức tự mang cương phong xé rách hung hãn.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Bát Tí Liên Hoàn Điệp Lãng Cuồng Công Phổ","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Bí thuật phát lực cận chiến khoái công mô phỏng một nhịp thở tám kích liên miên bất tuyệt của tộc Bát Tí Thần Ma, cận thân áp chế đối thủ đến mức không còn cơ hội thở dốc.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Bất Diệt Thần Ma Cuồng Chiến Kim Thân Ấn","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Ngưng tụ chiến hồn bá liệt của chủng tộc cận chiến mạnh nhất hệ sao Long Mã, sau khi kích hoạt thì phòng ngự thể phách và uy năng phá giáp cận chiến đều vọt lên đỉnh cao.","Điểm_rơi":"Năng_lực_thiên_phú"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được nhiều thịt thú cương mãnh Thần Ma Tinh, vật liệu cốt giáp mật độ cao và ý chí chiến đấu thiết huyết cận chiến thuần tuý."},{"Tên":"Thâm Hồng Chi Vực · Không Gian Ngoại Vi Tinh Hồng Mẫu Sào","部":["Đấu La 4"],"Từ_khoá":["Thâm Hồng Chi Vực","Thâm Hồng vị diện","Đại quân Thâm Hồng","Tộc Thâm Hồng bất tử","Tinh Hồng mẫu sào"],"Thưởng_lần_đầu":{"Tên":"Cách Tuyệt Đồng Hoá Thần Thánh Tịnh Hoả Phù","Phẩm_giai":"Hồng","Xuất_xứ":"斗罗","Ghi_chú":"Hộ thân kim phù được nghiên cứu chế tạo chuyên để chặn đánh ma triều Thâm Hồng trong không gian, thiêu huỷ các hạt năng lượng Thâm Hồng bất tử bám vào người nhằm ngăn ngừa lây nhiễm.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Trảm Đoạn Hồi Lưu Phá Diệt Long Thương Ý","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Sát chiêu yên diệt bản nguyên ngộ ra nhằm vào đặc tính vô hạn phục sinh của vị diện thôn phệ, khi đánh tan ma vật sẽ khoá chết hoàn toàn dòng năng lượng chảy ngược của chúng.","Điểm_rơi":"Công_pháp"},"7 lần điểm danh":{"Tên":"Luyện hoá Thâm Hồng bán Thần Vương bản nguyên tinh","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tinh thể bản nguyên pháp tắc thuần khiết được sáng sinh thần hoả tịnh hoá triệt để sau khi oanh vỡ Thâm Hồng Chi Mẫu ở chung cục, nâng cao mạnh mẽ nội hàm lĩnh vực và thần hạch.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên ngẫu nhiên nhận được tinh hạch Thâm Hồng đã tịnh hoá, công huân quyết chiến ngoài không gian và đại nghĩa thủ hộ thương sinh tinh hải."},{"Tên":"Thần Long Giới Vực · Tân Long Thần Thánh Điện","部":["Đấu La 4"],"Từ_khoá":["Thần Long Giới Vực","Tân Long Thần Thánh Điện","Thăng duy Thiên Long Thần Giới"],"Thưởng_lần_đầu":{"Tên":"Cam lộ tiên linh sơ sinh Thần Long Giới Vực","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Cơn mưa phúc cam lộ tiên linh đầu tiên giáng xuống sau khi Thiên Long Tinh thăng duy thành tựu Thần giới chân chính, tẩy sạch ám tật trần thế và củng cố vững chắc căn cơ trường sinh.","Điểm_rơi":"Hành_trang"},"Quà_lưu_trú":{"3 lần điểm danh":{"Tên":"Vạn Tộc Cộng Tôn Thần Long Kỵ Sĩ Thánh Thương","Phẩm_giai":"Kim","Xuất_xứ":"斗罗","Ghi_chú":"Thần thương long văn cửu thải do Thần Long Giới Vực ban tặng công thần hộ giới dưới trật tự mới, kiêm cả song trọng thần uy sáng sinh trị liệu và phá diệt tru tà.","Điểm_rơi":"Hành_trang"},"7 lần điểm danh":{"Tên":"Cửu Thải Long Thần Sáng Giới Chí Cao Thần Vận","Phẩm_giai":"Thải","Xuất_xứ":"斗罗","Ghi_chú":"Tắm mình trong vinh quang sáng thế mênh mông khi tân Long Thần khai mở Thần giới và hội quân cùng Đại Thần Khuyên, độ thân hoà pháp tắc toàn thuộc tính cùng khí vận đạt tới viên mãn.","Điểm_rơi":"Lĩnh_vực"}},"Ghi_chú_điểm_danh_thường":"Điểm danh thường xuyên nhận được tiên linh tinh cao giai của Thần giới, minh thiếp hoà bình Long Mã và Đấu La cùng cảm ngộ về làng viên mãn."}];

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
    Phân_loại: K.pre((v) => (typeof v === 'string' && v.trim() ? K.clipStr(v.trim(), 8) : undefined), z.string().optional()).catch(undefined),
    Số_lượng: K.pre((v) => {
      const n = Number(v);
      return Number.isFinite(n) && Math.round(n) > 1 ? Math.min(9999, Math.round(n)) : undefined;
    }, z.number().optional()).catch(undefined),
    Ghi_chú: K.str('', 480),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
    Trạng_thái: K.pick(['Chờ_nhập', 'đã nhập'], 'Chờ_nhập'),
    Từ_điều: K.pre((v) => (gfIsPlainObj(v) ? v : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    const o = { ...r };
    if (!o.Từ_điều) delete o.Từ_điều;
    if (!o.Phân_loại) delete o.Phân_loại;
    if (!(o.Số_lượng > 1)) delete o.Số_lượng;
    return o;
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
    Tên: K.str('', 24),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
  });
  return {
    Loại: z.literal(gfType).catch(gfType),
    Biết_khí_vận: K.bool(seesLuck),
    Nhắc_nhở: K.str('', 160),
    Khẩu_khí: toneSchema,
    Nhiệm_vụ: K.list(taskSchema, 8),
    Chờ_nhập: K.list(gfRewardSchema(z, K), 999),
    Sổ_đã_nhập: K.headList(logSchema, 50),
    Tóm_tắt_nhập_thẳng: K.strList(120, 36),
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

/** 追加一条待入账（上限 999 条绝不截断丢件；同名同落点的行囊/钱包可堆叠合并数量，按 B7 修正落点） */
function gfPushPending(G, reward, part) {
  const drop = gfFixDropTarget(reward.Điểm_rơi || 'khác', part);
  const addQty = Math.max(1, Math.round(Number(reward.Số_lượng) || 1));
  const item = { ...reward, Điểm_rơi: drop, Trạng_thái: 'Chờ_nhập' };
  if (addQty > 1) item.Số_lượng = addQty; else delete item.Số_lượng;
  const list = Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập.slice() : [];
  if (drop === 'Hành_trang' || drop === 'Ví_tiền') {
    const idx = list.findIndex((x) => x && x.Trạng_thái === 'Chờ_nhập' && x.Tên === item.Tên && x.Điểm_rơi === drop && !x.Từ_điều);
    if (idx >= 0) {
      const curQty = Math.max(1, Math.round(Number(list[idx].Số_lượng) || 1));
      list[idx] = { ...list[idx], Số_lượng: Math.min(9999, curQty + addQty) };
      G.Chờ_nhập = list.slice(-999);
      return list[idx];
    }
  }
  list.push(item);
  G.Chờ_nhập = list.slice(-999);
  return item;
}

const GF_AI_PENDING_CAP = 12;
const GF_WALLET_TIER_VAL = Object.freeze({ Bạch: 100, Hoàng: 500, Tử: 2500, Hồng: 12000, Kim: 60000, Thải: 300000 });

/** ADR 0015：当单层待入账超过 12 条（如连抽 20～100 次）时，超额的常规确定性落点（行囊 / 钱包 / 自带词条对象的气运）
 *  由脚本直接安全写入 stat 主线变量并记入 入账记录 + 直入摘要，留 ≤12 条高阶/复杂落点给 AI 双向对账，保证 100% 全部到账 */
function gfAutoSettleBulk(stat, cap = GF_AI_PENDING_CAP) {
  const G = stat && stat.Bàn_Tay_Vàng;
  if (!G || !Array.isArray(G.Chờ_nhập)) return [];
  const pend = G.Chờ_nhập.filter((r) => r && r.Trạng_thái === 'Chờ_nhập');
  if (pend.length <= cap) return [];
  const part = (stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';
  const today = (stat.Thời_không && stat.Thời_không.Ngày_thế_giới) || '';
  const tierRank = (t) => { const i = GF_TIER_UP.indexOf(t); return i < 0 ? -1 : i; };

  // 判断一条奖励能否由脚本安全直入
  const canAuto = (r) => {
    const drop = gfFixDropTarget(r.Điểm_rơi || 'khác', part);
    if (drop === 'Hành_trang' || drop === 'Ví_tiền') return true;
    if (drop === 'Khí_vận' && gfIsPlainObj(r.Từ_điều)) {
      const hero = stat.Nhân_vật_chính || (stat.Nhân_vật_chính = {});
      const luck = hero.Khí_vận && gfIsPlainObj(hero.Khí_vận) ? hero.Khí_vận : (hero.Khí_vận = { Từ_điều: {}, Kết_cục: null });
      const bag = gfIsPlainObj(luck.Từ_điều) ? luck.Từ_điều : (luck.Từ_điều = {});
      if (bag[r.Tên] || Object.keys(bag).length >= 9) return false;
      if (r.Phẩm_giai === 'Thải' && Object.values(bag).filter((x) => x && x.Phẩm_giai === 'Thải').length >= 2) return false;
      return true;
    }
    return false;
  };

  // 优先把不可直入的复杂落点（武魂/魂环/魂骨/功法等）和高品阶留在待入账给 AI 写；低品阶常规项先直入
  const indexed = G.Chờ_nhập.map((r, idx) => ({ r, idx }));
  const autoCands = indexed
    .filter(({ r }) => r && r.Trạng_thái === 'Chờ_nhập' && canAuto(r))
    .sort((a, b) => tierRank(a.r.Phẩm_giai) - tierRank(b.r.Phẩm_giai) || a.idx - b.idx);

  let needSettle = pend.length - cap;
  const settledIdx = new Set();
  const summaries = Array.isArray(G.Tóm_tắt_nhập_thẳng) ? G.Tóm_tắt_nhập_thẳng.slice() : [];
  const log = Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập.slice() : [];

  for (const { r, idx } of autoCands) {
    if (needSettle <= 0) break;
    const drop = gfFixDropTarget(r.Điểm_rơi || 'khác', part);
    const qty = Math.max(1, Math.round(Number(r.Số_lượng) || 1));
    if (drop === 'Hành_trang') {
      if (!gfIsPlainObj(stat.Hành_trang)) stat.Hành_trang = {};
      const ex = gfIsPlainObj(stat.Hành_trang[r.Tên]) ? stat.Hành_trang[r.Tên] : null;
      if (ex) {
        ex.Số_lượng = Math.min(1e9, Math.max(1, Number(ex.Số_lượng) || 1) + qty);
      } else {
        stat.Hành_trang[r.Tên] = {
          Phân_loại: r.Phân_loại || 'Kỳ trân',
          Số_lượng: qty,
          Ghi_chú: r.Ghi_chú || `${r.Xuất_xứ && r.Xuất_xứ !== '斗罗' ? `Xuyên giới (${r.Xuất_xứ}）·` : ''}${r.Phẩm_giai || ''}Giai phần thưởng`,
          ...(r.Phẩm_giai ? { Phẩm_cấp: `${r.Phẩm_giai}阶` } : {}),
        };
      }
    } else if (drop === 'Ví_tiền') {
      if (!gfIsPlainObj(stat.Ví_tiền)) stat.Ví_tiền = {};
      const coin = (part === 'Đấu La 3' || part === 'Đấu La 4') ? 'Đồng liên bang' : 'Kim hồn tệ';
      const mult = (part === 'Đấu La 3' || part === 'Đấu La 4') ? 50 : 1;
      const mNum = /(\d+)\s*(万|vạn)?\s*(金魂币|联邦币|斗罗币|星罗币|Kim hồn tệ|Đồng liên bang|Đấu La tệ|Tinh La tệ)/u.exec(String(r.Ghi_chú || '') + String(r.Tên || ''));
      const unitVal = mNum
        ? Number(mNum[1]) * (mNum[2] ? 10000 : 1)
        : (GF_WALLET_TIER_VAL[r.Phẩm_giai] || 200) * mult;
      const curCoin = mNum && mNum[3] ? mNum[3] : coin;
      stat.Ví_tiền[curCoin] = Math.max(0, Number(stat.Ví_tiền[curCoin]) || 0) + unitVal * qty;
    } else if (drop === 'Khí_vận' && gfIsPlainObj(r.Từ_điều)) {
      const bag = stat.Nhân_vật_chính.Khí_vận.Từ_điều;
      if (bag[r.Tên] || Object.keys(bag).length >= 9) continue;
      if (r.Phẩm_giai === 'Thải' && Object.values(bag).filter((x) => x && x.Phẩm_giai === 'Thải').length >= 2) continue;
      bag[r.Tên] = { ...JSON.parse(JSON.stringify(r.Từ_điều)), Nguồn: r.Nguồn || 'Rút Thăm', Ngày_nhận: r.Ngày || today };
    } else {
      continue;
    }
    settledIdx.add(idx);
    needSettle -= 1;
    const label = qty > 1 ? `${r.Tên}×${qty}` : r.Tên;
    log.unshift({ Tên: label.slice(0, 24), Điểm_rơi: drop, Ngày: r.Ngày || today });
    summaries.push(`${label}（${r.Phẩm_giai ? r.Phẩm_giai + ' giai→' : '→'}${drop}）`.slice(0, 36));
  }

  if (!settledIdx.size) return [];
  G.Chờ_nhập = G.Chờ_nhập.filter((_, i) => !settledIdx.has(i));
  G.Sổ_đã_nhập = log.slice(0, 50);
  G.Tóm_tắt_nhập_thẳng = [...new Set(summaries)].slice(-120);
  return [...settledIdx];
}

/** 每轮更新后的通用把关（所有金手指在自己的 onUpdated 之前执行）：
 *  - 保护口吻、入账记录不被 AI 篡改
 *  - 任务：进行中上限 3 条（超出不收）；过期还在进行中的改“已失败”
 *  - 待入账：B7 神界/英雄 钱包→行囊；状态“已入账”的条目（含当轮新增直标已入账 B5）挪入入账记录（最新在前，上限 50）；本轮消费完清空 直入摘要 */
function gfOnUpdatedCommon(gfType, after, before) {
  const G = after && after.Bàn_Tay_Vàng;
  if (!G || G.Loại !== gfType) return;
  const prevG = before && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === gfType ? before.Bàn_Tay_Vàng : null;
  const part = (after.Thời_không && after.Thời_không.Bộ_hiện_tại) || null;
  const todayStr = (after.Thời_không && after.Thời_không.Ngày_thế_giới) || '';
  const todayKey = dateKey(todayStr);

  // 1. 口吻、气运知情与入账记录由玩家面板或脚本写，AI 更新不覆盖；上一轮的直入摘要在本轮正文生成后清空
  if (prevG && gfIsPlainObj(prevG.Khẩu_khí)) G.Khẩu_khí = JSON.parse(JSON.stringify(prevG.Khẩu_khí));
  if (prevG && typeof prevG.Biết_khí_vận === 'boolean') G.Biết_khí_vận = prevG.Biết_khí_vận;
  const log = prevG && Array.isArray(prevG.Sổ_đã_nhập) ? JSON.parse(JSON.stringify(prevG.Sổ_đã_nhập)) : (Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập.slice() : []);
  G.Tóm_tắt_nhập_thẳng = [];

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
      const label = fixed.Số_lượng > 1 ? `${fixed.Tên}×${fixed.Số_lượng}` : fixed.Tên;
      log.unshift({ Tên: label.slice(0, 24), Điểm_rơi: fixed.Điểm_rơi, Ngày: fixed.Ngày || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G.Chờ_nhập = pending.slice(-999);
  G.Sổ_đã_nhập = log.slice(0, 50);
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

/** 推断奖品大类（供十连/连抽分散类别，避免一发十连全是丹药或全是兵器） */
function gfPrizeCategory(x) {
  if (!x) return 'khác';
  if (x.Phân_loại) return x.Phân_loại;
  const n = String(x.Tên || '') + ' ' + String(x.Ghi_chú || '');
  if (/记忆|心得|手札|体悟|战忆|感悟|[Kk]ý ức|[Tt]âm đắc|[Tt]hủ trát|[Tt]hể ngộ|[Cc]hiến ức|[Cc]ảm ngộ/u.test(n)) return 'Ký ức tu hành';
  if (/丹|汤|丸|散|液|露|酒|面|果|草|芝|莲|参|花|[Đđ]an dược|[Đđ]an\b|[Ll]inh đan|[Tt]hang\b|[Hh]oàn\b|[Tt]ửu|[Tt]iên thảo|[Ll]inh thảo|[Ll]inh quả|[Tt]iên quả|[Ll]inh chi|[Ll]iên hoa|[Nn]hân sâm|[Dd]ược/u.test(n)) return 'Đan dược linh thực';
  if (/功|诀|经|法|术|剑意|呼吸|步|瞳|[Cc]ông pháp|[Tt]âm pháp|[Qq]uyết|[Cc]hân kinh|[Bb]í thuật|[Kk]iếm ý|[Hh]ô hấp|[Bb]ộ pháp|[Tt]hân pháp|[Đđ]ồng thuật/u.test(n) || x.Điểm_rơi === 'Công_pháp') return 'Công_pháp';
  if (/精血|血脉|骨|髓|魂环|兽魂|[Tt]inh huyết|[Hh]uyết mạch|[Hh]ồn cốt|[Cc]ốt tuỷ|[Cc]ốt tủy|[Hh]ồn hoàn|[Tt]hú hồn/u.test(n) || x.Điểm_rơi === 'Hồn_cốt' || x.Điểm_rơi === 'Hồn_hoàn') return 'Huyết mạch cốt hoàn';
  if (/图|方|卷|谱|阵|[Bb]ản đồ|[Đđ]an phương|[Bb]í quyển|[Qq]uyển trục|[Tt]àn quyển|[Đđ]ồ phổ|[Kk]iếm phổ|[Tt]rận đồ|[Tt]rận pháp|[Bb]ản vẽ/u.test(n)) return 'Bí quyển bản vẽ';
  if (/剑|刀|枪|锤|盾|甲|针|炮|镜|塔|鼎|钟|印|尺|刃|[Kk]iếm|[Đđ]ao|[Tt]rường thương|[Cc]huỳ|[Cc]hùy|[Tt]huẫn|[Kk]hiên|[Cc]hiến giáp|[Hh]ộ giáp|[Pp]háo|[Bb]ảo kính|[Bb]ảo tháp|[Đđ]ỉnh\b|[Cc]hung\b|[Bb]ảo ấn|[Tt]hước|[Ll]ưỡi/u.test(n)) return 'Pháp bảo khí vật';
  return x.Điểm_rơi || 'Kỳ vật';
}

/** 从通用奖池抽一件指定品阶奖品：
 *  - B6：非深蓝加点过滤落点“面板”
 *  - 按主角等效等级算强度段（1–5），无命中退回最近强度段
 *  - 防重复与连抽打散：本局已出过的奖品降权至 1/20（新品优先）；同次连抽（batch）内重名降权至 0.001，同作品/同类别超额自动降权分散
 *  - B8：抽到紫及以上且原奖品落点不是“气运”时，有 10% 概率改成同品阶气运词条（带 词条 原文，审查第二段 B6）
 *  - B7：神界与英雄部把“钱包”落点转“行囊” */
function gfRollPoolReward({ pool, luckLib, stat, gfType, tier, source, rand = Math.random, luckChance = 0.1, seen = null, batch = null }) {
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

  let picked = null;
  if (cand.length === 1) {
    picked = cand[0];
  } else if (cand.length > 1) {
    const seenSet = seen && typeof seen.has === 'function' ? seen : null;
    const hasCustomWeight = !!(seenSet && seenSet.size) || !!batch;
    if (!hasCustomWeight) {
      picked = cand[Math.floor(rand() * cand.length)];
    } else {
      let totalW = 0;
      const weights = cand.map((x) => {
        let w = 1;
        if (batch && batch.names && batch.names.has(x.Tên)) w *= 0.001;
        else if (seenSet && seenSet.has(x.Tên)) w *= 0.05;
        if (batch && batch.sources) {
          const src = x.Xuất_xứ || '斗罗';
          const cnt = batch.sources.get(src) || 0;
          const lim = src === '斗罗' ? 2 : 1;
          if (cnt >= lim) w *= 0.15;
        }
        if (batch && batch.cats) {
          const cat = gfPrizeCategory(x);
          if ((batch.cats.get(cat) || 0) >= 2) w *= 0.25;
        }
        totalW += w;
        return w;
      });
      if (!(totalW > 0)) {
        picked = cand[Math.floor(rand() * cand.length)];
      } else {
        let roll = rand() * totalW;
        picked = cand[cand.length - 1];
        for (let i = 0; i < cand.length; i += 1) {
          roll -= weights[i];
          if (roll < 0) { picked = cand[i]; break; }
        }
      }
    }
  }

  const highTier = GF_TIER_UP.indexOf(tier) >= GF_TIER_UP.indexOf('Tử');
  // B8：原奖品落点已是“气运”时跳过 10% 替换，免得叠两次
  if (highTier && (!picked || picked.Điểm_rơi !== 'Khí_vận') && rand() < luckChance) {
    const lr = gfPickLuckReward(luckLib, stat, tier, source, today, rand);
    if (lr) {
      if (batch) {
        if (batch.names) batch.names.add(lr.Tên);
        if (batch.cats) batch.cats.set('Khí_vận', (batch.cats.get('Khí_vận') || 0) + 1);
      }
      return lr;
    }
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
  if (batch) {
    const src = picked.Xuất_xứ || '斗罗';
    const cat = gfPrizeCategory(picked);
    if (batch.names) batch.names.add(picked.Tên);
    if (batch.sources) batch.sources.set(src, (batch.sources.get(src) || 0) + 1);
    if (batch.cats) batch.cats.set(cat, (batch.cats.get(cat) || 0) + 1);
  }
  const out = {
    Tên: picked.Tên,
    Phẩm_giai: picked.Phẩm_giai,
    Nguồn: source,
    Xuất_xứ: picked.Xuất_xứ || '斗罗',
    Ghi_chú: picked.Ghi_chú || '',
    Điểm_rơi: gfFixDropTarget(picked.Điểm_rơi || 'Hành_trang', part),
    Ngày: today,
    Trạng_thái: 'Chờ_nhập',
  };
  if (picked.Phân_loại) out.Phân_loại = picked.Phân_loại;
  return out;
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

/* 金手指 · 签到打卡（200+ 名地首签与三签/七签驻留礼、日签提率开彩阶、10/30 保底、15% 多倍暴击、8 档循环里程碑）
 * 契约 §2.2 / §5 + ADR 0015：
 *   - 签到全字段（上次/连签/累计/首签/驻留/距红保底/距金保底/已出/今日）由脚本维护，AI 更新不覆盖
 *   - 先按 时空.当前部 过滤签到点，再按 名称 / 关键词 匹配 时空.地点（B5）
 *   - 首签：必得该签到点首签奖励（B7 神界/英雄钱包转行囊），记入 首签（上限 300）
 *   - 名地驻留：同一名地累计满 3 次领「三签驻留礼」、满 7 次领「七签镇地机缘」
 *   - 普通日签：白 25%、黄 35%、紫 25%、红 10.5%、金 4%、彩 0.5%；名地常签白阶提黄阶；每 10 签保底红阶、30 签保底金阶
 *   - 福至心灵暴击：每次签到 15% 概率触发双倍（12%）或三倍（3%）掉落
 *   - 跳时不断签：间隔 > 1 天且存在 时空.跳时总结 时连签不断（+1），另发 1 份封顶闭关总结奖励（不逐日补签）
 *   - 连签里程碑：3 / 7 / 14 / 30 / 60 / 100 / 180 / 365 天八档，365 天后每满 30 天循环发金/彩阶大礼
 */
const SIGN_ODDS = Object.freeze([
  ['Thải', 0.5],
  ['Kim', 4],
  ['Hồng', 10.5],
  ['Tử', 25],
  ['Hoàng', 35],
  ['Bạch', 25],
]);
const SIGN_MS_LIST = Object.freeze([3, 7, 14, 30, 60, 100, 180, 365]);
const SIGN_MS_FLOOR = Object.freeze({
  3: 'Hoàng',
  7: 'Tử',
  14: 'Tử',
  30: 'Hồng',
  60: 'Hồng',
  100: 'Kim',
  180: 'Kim',
  365: 'Thải',
});
const SIGN_MS_ODDS = Object.freeze({
  3: [['Tử', 30], ['Hoàng', 70]],
  7: [['Kim', 5], ['Hồng', 20], ['Tử', 75]],
  14: [['Kim', 12], ['Hồng', 38], ['Tử', 50]],
  30: [['Thải', 2], ['Kim', 18], ['Hồng', 80]],
  60: [['Thải', 6], ['Kim', 34], ['Hồng', 60]],
  100: [['Thải', 8], ['Kim', 92]],
  180: [['Thải', 20], ['Kim', 80]],
  365: [['Thải', 100]],
});

function signMilestoneOf(streak) {
  if (SIGN_MS_FLOOR[streak]) {
    return { floor: SIGN_MS_FLOOR[streak], odds: SIGN_MS_ODDS[streak] };
  }
  if (streak > 365 && (streak - 365) % 30 === 0) {
    const major = (streak - 365) % 90 === 0;
    return {
      floor: major ? 'Thải' : 'Kim',
      odds: major ? [['Thải', 60], ['Kim', 40]] : [['Thải', 25], ['Kim', 75]],
    };
  }
  return null;
}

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
  if (!gfIsPlainObj(Q.Lưu_trú)) Q.Lưu_trú = {};
  if (!Number.isFinite(Q.Còn_tới_bảo_hiểm_Hồng) || Q.Còn_tới_bảo_hiểm_Hồng < 1) Q.Còn_tới_bảo_hiểm_Hồng = 10;
  if (!Number.isFinite(Q.Còn_tới_bảo_hiểm_Kim) || Q.Còn_tới_bảo_hiểm_Kim < 1) Q.Còn_tới_bảo_hiểm_Kim = 30;

  const up = (t) => GF_TIER_UP.indexOf(t);
  const seenList = Array.isArray(Q.Đã_ra) ? Q.Đã_ra.slice() : [];
  const seen = new Set(seenList);
  for (const r of (Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [])) if (r && r.Tên) seen.add(r.Tên);
  const batch = { names: new Set(), sources: new Map(), cats: new Map() };
  const recordSeen = (r) => {
    if (r && r.Tên && !seen.has(r.Tên)) { seen.add(r.Tên); seenList.push(r.Tên); }
  };

  const spot = signFindSpot(spots || [], part, loc);
  const firstList = Array.isArray(Q.Lần_đầu_điểm_danh) ? Q.Lần_đầu_điểm_danh.slice() : [];
  const rewards = [];
  let isFirst = false;
  let stayGift = null;
  let stayCount = 0;

  if (spot) {
    // 兼容旧档：已在 首签 名单但 驻留 尚未计数时，从 2 起算
    const baseStay = Number(Q.Lưu_trú[spot.Tên]) || (firstList.includes(spot.Tên) ? 1 : 0);
    stayCount = baseStay + 1;
    Q.Lưu_trú[spot.Tên] = stayCount;
  }

  if (spot && !firstList.includes(spot.Tên)) {
    isFirst = true;
    firstList.push(spot.Tên);
    Q.Lần_đầu_điểm_danh = firstList.slice(0, 300);
    const sr = spot.Thưởng_lần_đầu || {};
    const firstTier = sr.Phẩm_giai || 'Tử';
    Q.Còn_tới_bảo_hiểm_Hồng = up(firstTier) >= up('Hồng') ? 10 : Math.max(1, Q.Còn_tới_bảo_hiểm_Hồng - 1);
    Q.Còn_tới_bảo_hiểm_Kim = up(firstTier) >= up('Kim') ? 30 : Math.max(1, Q.Còn_tới_bảo_hiểm_Kim - 1);
    const rw = {
      Tên: sr.Tên || `${spot.Tên}Lễ lần đầu điểm danh`,
      Phẩm_giai: firstTier,
      Nguồn: 'Điểm_danh',
      Xuất_xứ: sr.Xuất_xứ || '斗罗',
      Ghi_chú: sr.Ghi_chú || '',
      Điểm_rơi: gfFixDropTarget(sr.Điểm_rơi || 'Hành_trang', part),
      Ngày: today,
      Trạng_thái: 'Chờ_nhập',
    };
    recordSeen(rw);
    rewards.push(rw);
  } else {
    let tier = gfRollTable(SIGN_ODDS, rand);
    if (spot && tier === 'Bạch') tier = 'Hoàng'; // 名地常签：品阶下限提一档
    if (Q.Còn_tới_bảo_hiểm_Kim <= 1 && up(tier) < up('Kim')) tier = 'Kim';
    else if (Q.Còn_tới_bảo_hiểm_Hồng <= 1 && up(tier) < up('Hồng')) tier = 'Hồng';
    Q.Còn_tới_bảo_hiểm_Hồng = up(tier) >= up('Hồng') ? 10 : Math.max(1, Q.Còn_tới_bảo_hiểm_Hồng - 1);
    Q.Còn_tới_bảo_hiểm_Kim = up(tier) >= up('Kim') ? 30 : Math.max(1, Q.Còn_tới_bảo_hiểm_Kim - 1);

    const r = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier, source: 'Điểm_danh', rand, seen, batch });
    recordSeen(r);
    rewards.push(r);
  }

  // 名地深度打卡二段/三段礼：同一名地累计满 3 次、7 次另发专属驻留机缘
  if (spot && (stayCount === 3 || stayCount === 7)) {
    const key = stayCount === 3 ? '3 lần điểm danh' : '7 lần điểm danh';
    const spec = spot.Quà_lưu_trú && gfIsPlainObj(spot.Quà_lưu_trú[key]) ? spot.Quà_lưu_trú[key] : null;
    stayGift = key;
    if (spec && spec.Tên) {
      const srw = {
        Tên: spec.Tên,
        Phẩm_giai: spec.Phẩm_giai || (stayCount === 7 ? 'Hồng' : 'Tử'),
        Nguồn: 'Điểm_danh',
        Xuất_xứ: spec.Xuất_xứ || '斗罗',
        Ghi_chú: spec.Ghi_chú || `「${spot.Tên}」Lưu trú${key}Lễ cơ duyên.`,
        Điểm_rơi: gfFixDropTarget(spec.Điểm_rơi || 'Hành_trang', part),
        Ngày: today,
        Trạng_thái: 'Chờ_nhập',
      };
      recordSeen(srw);
      rewards.push(srw);
    } else {
      const sTier = stayCount === 7 ? 'Hồng' : 'Tử';
      const srw = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: sTier, source: 'Điểm_danh', rand, seen, batch });
      recordSeen(srw);
      rewards.push(srw);
    }
  }

  // 福至心灵暴击：15% 概率触发双倍（[0.35, 0.47)）或三倍（[0.47, 0.50)）额外掉落
  let crit = 1;
  const critRoll = rand();
  if (critRoll >= 0.35 && critRoll < 0.50) {
    crit = critRoll >= 0.47 ? 3 : 2;
    for (let c = 1; c < crit; c += 1) {
      let cTier = gfRollTable(SIGN_ODDS, rand);
      if (c === 2 && up(cTier) < up('Tử')) cTier = 'Tử';
      else if (cTier === 'Bạch') cTier = 'Hoàng';
      const cr = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: cTier, source: 'Điểm_danh', rand, seen, batch });
      recordSeen(cr);
      rewards.push(cr);
    }
  }

  // 跳时闭关总结奖励（有上限：不论跳过多少天只发 1 份总结奖，不逐日补签）
  if (seclusion) {
    const sTier = gap >= 180 ? 'Kim' : gap >= 60 ? 'Hồng' : gap >= 14 ? 'Tử' : 'Hoàng';
    const sr = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: sTier, source: 'Điểm_danh', rand, seen, batch });
    const prefix = `闭关${Math.min(gap, 9999)}Tổng kết ngày điểm danh:`;
    const merged = prefix + (sr.Ghi_chú || '');
    sr.Ghi_chú = [...merged].length > 180 ? [...merged].slice(0, 180).join('') : merged;
    recordSeen(sr);
    rewards.push(sr);
  }

  // 连签里程碑（3 / 7 / 14 / 30 / 60 / 100 / 180 / 365 天 + 满百后每 30 天循环）
  const msInfo = signMilestoneOf(streak);
  const msFloor = msInfo ? msInfo.floor : null;
  if (msInfo) {
    const msTier = gfRollTable(msInfo.odds, rand);
    const mr = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Điểm Danh Ký Tên', tier: msTier, source: 'Điểm_danh', rand, seen, batch });
    recordSeen(mr);
    rewards.push(mr);
  }

  Q.Đã_ra = seenList.slice(-400);
  for (const r of rewards) gfPushPending(G, r, part);
  gfAutoSettleBulk(stat);
  return {
    ok: true,
    rewards,
    first: isFirst,
    spot: spot ? spot.Tên : null,
    Lưu_trú: stayGift,
    Số_lần_lưu_trú: stayCount,
    Bạo_kích: crit,
    Cột_mốc: msFloor,
    Chuỗi_điểm_danh: streak,
    Bế_quan: seclusion,
    gap,
  };
}

const GF_DEF = {
  schema(z, K, tones) {
    const stayMapSchema = K.pre((v) => {
      if (!gfIsPlainObj(v)) return {};
      const out = {};
      for (const [k, n] of Object.entries(v)) {
        const key = K.clipStr(String(k || '').trim(), 28);
        const val = Math.round(Number(n));
        if (key && Number.isFinite(val) && val > 0) out[key] = Math.min(9999, val);
      }
      return out;
    }, z.record(z.string(), z.number())).catch({});
    const signShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      Lần_trước: K.strNull(null, 24),
      Chuỗi_điểm_danh: K.int(0, 0, 99999),
      Tích_luỹ: K.int(0, 0, 99999),
      Lần_đầu_điểm_danh: K.strList(300, 28),
      Lưu_trú: stayMapSchema,
      Còn_tới_bảo_hiểm_Hồng: K.int(10, 1, 10),
      Còn_tới_bảo_hiểm_Kim: K.int(30, 1, 30),
      Đã_ra: K.strList(400, 20),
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

const GF_PAGE = "function __vnDate(t) {\n  if (typeof t !== 'string') return t;\n  return t.replace(/(?:ng\\u00e0y\\s*(\\d{1,2})\\s*)?(?:th\\u00e1ng\\s*(\\d{1,2})\\s*)?n\\u0103m\\s*(\\d{1,9})(\\s*tr\\u01b0\\u1edbc)?(\\s*\\u0110\\u1ea5u\\s*La\\s*l\\u1ecbch)?/giu,\n    (m0, d, mo, y, neg, suf) => (suf ? '\\u6597\\u7f57\\u5386' : '') + (neg ? '\\u524d' : '') + y + '\\u5e74'\n      + (mo ? String(mo).padStart(2, '0') + '\\u6708' : '') + (d ? String(d).padStart(2, '0') + '\\u65e5' : ''))\n    .replace(/([\\u5e74\\u6708\\u65e5])\\s*\\u0111\\u1ebfn\\s*(?=\\u524d?\\d)/gu, '$1\\u81f3');\n}\n/* 金手指 · 主页面代码的共用部分（状态栏系统页外壳 + 正文 <系统> 六皮标签）\n * build.py 把 本文件 + 页面/<类型>.js 拼起来，末尾加一句 return DLGF_PAGE_<类型>(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE))，\n * 整段由金手指脚本在主页面里用 new Function('GF', 'INFO', 'BRIDGE', 代码) 执行。\n * 视觉红线：无朱砂主色、无大圆角（≤4px）、无 emoji 图标、无远程资源、三档动效（full / reduced→lite / off）+ prefers-reduced-motion。\n */\nfunction DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch'];\n  const SYS_KEY = { 'Mô Phỏng Tương Lai': 'sim', 'Thâm Lam Cộng Điểm': 'pts', 'Chư Thiên Đánh Thuê': 'hero', 'Điểm Danh Ký Tên': 'sign', 'Rút Thăm': 'gacha', 'Nhóm Chat Xuyên Thời Đại': 'chat' };\n  const gfOf = (st) => (st && st.Bàn_Tay_Vàng && typeof st.Bàn_Tay_Vàng === 'object' ? st.Bàn_Tay_Vàng : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && g.Loại === GF; };\n\n  function dayNo(s) {\n    const m = /(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || '')));\n    if (!m) return null;\n    const y0 = (m[1] ? -1 : 1) * Number(m[2]), mo = Number(m[3]), d = Number(m[4]);\n    const y = y0 - (mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((mo + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  const daysTo = (from, to) => { const a = dayNo(from), b = dayNo(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const m = /(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || ''))); return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}` : '—'; };\n  const year = (s) => { const m = /(前)?(\\d{1,9})年/u.exec(__vnDate(String(s || ''))); return m ? (m[1] ? '前' : '') + m[2] : '—'; };\n  const tierIn = (text) => { const t = String(text || ''); const m = /([彩金红紫黄白])阶/u.exec(t) || /(?:[Bb]ậc|[Pp]hẩm|[Gg]iai) (Thải|Kim|Hồng|Tử|Hoàng|Bạch)|(Thải|Kim|Hồng|Tử|Hoàng|Bạch) (?:giai|bậc|phẩm)/u.exec(t); return m ? (({ [String.fromCharCode(0x5f69)]: 'Thải', [String.fromCharCode(0x91d1)]: 'Kim', [String.fromCharCode(0x7ea2)]: 'Hồng', [String.fromCharCode(0x7d2b)]: 'Tử', [String.fromCharCode(0x9ec4)]: 'Hoàng', [String.fromCharCode(0x767d)]: 'Bạch' })[m[1] || m[2]] || m[1] || m[2]) : null; };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: 'Cầu ghi Bàn Tay Vàng không khả dụng' }));\n  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || 'Thao tác bảng được ghi vào tầng AI mới nhất; khi tạo lại hoặc trượt sang phải ở tầng này, các thao tác đã thực hiện tại tầng này như điểm danh, Rút Thăm, cộng điểm sẽ bị huỷ bỏ cùng lúc.';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  // ── 页头（含随时改口吻入口） ──\n  function head(G, o, kit) {\n    const tone = (G && G.Khẩu_khí) || {};\n    const lock = disabled(kit);\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(tone.Tên_gọi || o.Tên_gọi || INFO.Tên_mặc_định || 'Hệ thống')}</b><span>${esc(G.Loại)}${tone.Thiết_lập_sẵn ? ' · ' + esc(tone.Thiết_lập_sẵn) : ' · Khẩu khí tự định'}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>Đổi khẩu khí</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (!btn || !box) return;\n    const isChat = G.Loại === 'Nhóm Chat Xuyên Thời Đại' || !!(INFO && INFO.Khẩu_khí_soạn_sẵn === 'Bot_trưởng_nhóm');\n    const presets = Array.isArray(INFO && INFO.Khẩu_khí_soạn_sẵn)\n      ? INFO.Khẩu_khí_soạn_sẵn\n      : ((BRIDGE && BRIDGE.tones && (isChat ? BRIDGE.tones.Bot_trưởng_nhóm : BRIDGE.tones.Hệ_thống)) || []);\n    let open = false;\n    function renderBox() {\n      if (!open) { box.hidden = true; box.replaceChildren(); return; }\n      const tone = G.Khẩu_khí || {};\n      box.hidden = false;\n      box.innerHTML = `<div class=\"jp-tone-in\">\n        <div class=\"jp-tone-row\">\n          <label><span>${isChat ? 'Tên bot' : 'Tên hệ thống'}</span><input type=\"text\" data-tk=\"nm\" maxlength=\"24\" value=\"${esc(tone.Tên_gọi || '')}\"></label>\n          <label><span>Cách gọi${isChat ? ' thành viên nhóm' : ' bạn'}</span><input type=\"text\" data-tk=\"call\" maxlength=\"24\" value=\"${esc(tone.Cách_gọi || '')}\"></label>\n        </div>\n        ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone.Thiết_lập_sẵn === p.Thiết_lập_sẵn)}\">${esc(p.Thiết_lập_sẵn)}</button>`).join('')}</div>` : ''}\n        <label class=\"jp-tone-desc\"><span>Tính cách và cách nói chuyện</span><textarea data-tk=\"desc\" maxlength=\"360\" rows=\"2\">${esc(tone.Mô_tả || '')}</textarea></label>\n        <div class=\"jp-tone-acts\">\n          <button type=\"button\" class=\"jp-btn\" data-tone-cancel>Hủy</button>\n          <button type=\"button\" class=\"jp-btn pri\" data-tone-save>Lưu khẩu khí</button>\n        </div>\n      </div>`;\n      let curPreset = tone.Thiết_lập_sẵn || null;\n      const nmIn = box.querySelector('[data-tk=\"nm\"]');\n      const callIn = box.querySelector('[data-tk=\"call\"]');\n      const descIn = box.querySelector('[data-tk=\"desc\"]');\n      box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n        const p = presets[Number(b.dataset.tp)];\n        if (!p) return;\n        curPreset = p.Thiết_lập_sẵn;\n        nmIn.value = (isChat ? p.Tên_gọi : p.Tự_xưng) || nmIn.value;\n        callIn.value = p.Cách_gọi || callIn.value;\n        descIn.value = p.Mô_tả || '';\n        box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n      }));\n      descIn.addEventListener('input', () => {\n        curPreset = null;\n        box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n      });\n      box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n      box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n        const r = await act('Đổi khẩu khí', { Tên_gọi: nmIn.value, Cách_gọi: callIn.value, Thiết_lập_sẵn: curPreset, Mô_tả: descIn.value });\n        if (!r.ok) { toast(root, r.why || 'Chưa lưu được'); return; }\n        open = false;\n        toast(root, 'Khẩu khí đã cập nhật, có hiệu lực từ chính văn lượt sau');\n      });\n    }\n    btn.addEventListener('click', () => {\n      if (btn.disabled) return;\n      open = !open;\n      renderBox();\n    });\n  }\n\n  // ── 任务 ──\n  function tasks(G, S) {\n    const list = Array.isArray(G.Nhiệm_vụ) ? G.Nhiệm_vụ : [];\n    const on = list.filter((t) => t.Trạng_thái === 'đang tiến hành').length;\n    const today = S && S.Thời_không && S.Thời_không.Ngày_thế_giới;\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">Nhiệm vụ<em>đang tiến hành ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t) => {\n        const d = t.Kỳ_hạn === '不限' ? null : daysTo(today, t.Kỳ_hạn);\n        const due = t.Kỳ_hạn === '不限' ? 'Không giới hạn kỳ hạn' : d == null ? short(t.Kỳ_hạn) : d < 0 ? 'Đã hết hạn' : d === 0 ? 'Hôm nay hết hạn' : `còn ${d} ngày`;\n        const tier = tierIn(t.Phần_thưởng);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t.Phân_loại)}\" data-s=\"${esc(t.Trạng_thái)}\">\n          <span class=\"jp-tk-k\">${esc(t.Phân_loại)}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t.Tiêu_đề)}</b>${t.Trạng_thái === 'đang tiến hành' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t.Nội_dung)}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\" style=\"color:var(--c1)\"` : ''}>${esc(t.Phần_thưởng)}</span>${t.Thất_bại && t.Thất_bại !== 'không' ? `<span class=\"l\">${esc(t.Thất_bại)}</span>` : ''}</div>\n          </div>\n          ${t.Trạng_thái !== 'đang tiến hành' ? `<span class=\"jp-tk-stamp\">${t.Trạng_thái === 'đã hoàn thành' ? 'Hoàn thành' : 'Thất bại'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc((G.Khẩu_khí && G.Khẩu_khí.Tên_gọi) || 'Hệ thống')}: chưa phát nhiệm vụ.</p>`}\n    </section>`;\n  }\n\n  // ── 待入账 ──\n  function rewardCard(r, cls = '') {\n    const cross = r.Xuất_xứ && r.Xuất_xứ !== '斗罗';\n    const qty = Number(r.Số_lượng) > 1 ? ` ×${Math.round(Number(r.Số_lượng))}` : '';\n    return `<article class=\"jp-rw ${cls}\"${r.Phẩm_giai ? ` data-tier=\"${esc(r.Phẩm_giai)}\"` : ''}>\n      <div class=\"jp-rw-h\">${r.Phẩm_giai ? `<span class=\"jp-rw-t\">${esc(r.Phẩm_giai)}</span>` : ''}<b>${esc(r.Tên)}${esc(qty)}</b>${cross ? `<span class=\"jp-rw-x\">${r['Trứng phục sinh'] ? 'Trứng phục sinh · ' : 'Xuyên giới · '}${esc(r.Xuất_xứ)}</span>` : ''}</div>\n      ${r.Ghi_chú ? `<p>${esc(r.Ghi_chú)}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(String(r.Điểm_rơi || 'khác').replace(/_/gu, ' '))}</span><span>${esc(String(r.Nguồn || '').replace(/_/gu, ' '))} · ${short(r.Ngày)}</span>${r.Trạng_thái === 'Chờ_nhập' ? '<span class=\"wait\">Chờ chính văn ghi nhận</span>' : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0) {\n    // 待入账按时间追加在末尾，显示时最新排最前\n    const list = (Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : []).filter((r) => r.Trạng_thái === 'Chờ_nhập').slice().reverse();\n    const log = Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập : [];\n    const autoList = Array.isArray(G.Tóm_tắt_nhập_thẳng) ? G.Tóm_tắt_nhập_thẳng : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">Chờ nhập<em>${list.length} Món chờ hạ cánh${autoList.length ? ` · Tầng này đã vào thẳng ${autoList.length} sự kiện` : ''}</em></h5>\n      ${autoList.length ? `<p class=\"jp-none\" style=\"margin-bottom:8px;color:var(--ok)\">Đã tự động vào túi (đã có hiệu lực trong ba lô/ví tiền/khí vận, chính văn lượt kế sẽ khái quát tiện thể):${esc(autoList.slice(-12).join('、'))}${autoList.length > 12 ? ` 等 ${autoList.length} sự kiện` : ''}</p>` : ''}\n      ${list.length ? `<div class=\"jp-lg\">${list.map((r, i) => rewardCard(r, i < freshCount ? 'new' : '')).join('')}</div>` : '<p class=\"jp-none\">Không có thứ gì đang chờ ghi nhận.</p>'}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 8).map((x) => `<li><b>${esc(x.Tên)}</b><span>→ ${esc(String(x.Điểm_rơi || '').replace(/_/gu, ' '))}</span><time>${short(x.Ngày)}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${iconPath}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  // ── 正文块头解析（契约 §3） ──\n  const BLOCK_META_KEYS = new Set(['Phân_loại', 'Tiêu_đề', 'Nhân_vật', 'Xuất_xứ', 'Giai_đoạn']);\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner).replace(/^\\n+|\\n+$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const m = /^\\s*([^｜|\\n]{1,24}?)\\s*[｜|](.*)$/u.exec(lines[i]);\n      const k = m && ((x) => { const t = x.trim(); for (const [zh, vi] of [[String.fromCharCode(0x7c7b, 0x522b), 'Phân_loại'], [String.fromCharCode(0x6807, 0x9898), 'Tiêu_đề'], [String.fromCharCode(0x4eba, 0x7269), 'Nhân_vật'], [String.fromCharCode(0x51fa, 0x5904), 'Xuất_xứ'], [String.fromCharCode(0x9636, 0x6bb5), '']]) if (t === zh) return vi || zh; const u = t.replace(/ /gu, '_').toLowerCase(); return [...BLOCK_META_KEYS].find((y) => y.toLowerCase() === u) || t; })(m[1]);\n      if (!m || !BLOCK_META_KEYS.has(k)) break;\n      meta[k] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  // ── 正文 <系统> 块渲染器（六个金手指共用，按 金手指.类型 换皮） ──\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st.Bàn_Tay_Vàng) || { Loại: GF, Khẩu_khí: { Tên_gọi: INFO.Tên_mặc_định } };\n      const key = (INFO && INFO.key) || SYS_KEY[G.Loại] || 'sim';\n      const tone = G.Khẩu_khí || {};\n      const cat = meta.Phân_loại || 'Gợi_ý';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? 'Thông báo nhóm' : 'Ting!' }),\n          kit.h('span', { class: 'sx-nm', text: tone.Tên_gọi || G.Loại || 'Hệ thống' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        meta.Tiêu_đề ? kit.h('h5', { class: 'qt-sx-t', text: meta.Tiêu_đề }) : null,\n        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  // ── 共用样式（自带 @property --qa、品阶色、系统色、关键帧、.jp 外壳与 <系统> 六皮） ──\n  const CSS = `\n@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n@keyframes qyHue{to{--qa:360deg}}\n@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO.Màu_sắc) ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO.Màu_sắc[0] || '#5FE3F0'};--s2:${INFO.Màu_sắc[1] || '#04141c'};--sg:color-mix(in srgb,${INFO.Màu_sắc[0] || '#5FE3F0'} 45%,transparent);--s3:${INFO.Màu_sắc[2] || '#FFD36B'}}` : ''}\n\n#dl-root .jp [data-tier=\"白\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp [data-tier=\"黄\"]{--c1:#F2D46B;--c2:#C08A17;--cg:rgba(242,212,107,.36)}\n#dl-root .jp [data-tier=\"紫\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp [data-tier=\"红\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp [data-tier=\"金\"]{--c1:#F6D877;--c2:#B8891F;--cg:rgba(240,207,106,.55)}\n#dl-root .jp [data-tier=\"彩\"]{--c1:#FFE45C;--c2:#6C7BFF;--cg:rgba(255,228,92,.45)}\n#dl-root .jp [data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp [data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;--sans:\"Noto Sans SC\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp-in>*{animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.16em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.2em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"「\" \"」\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.2em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.3em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.12em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.2em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.16em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk[data-c=\"tuyến chính\"]{--kc:var(--s1)}\n#dl-root .jp-tk[data-c=\"đột phát\"]{--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 11px/1 var(--serif);letter-spacing:.4em;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk[data-c=\"hằng ngày\"] .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk[data-c=\"đột phát\"] .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.06em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g::before{content:\"奖 \";color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"罚 \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"],#dl-root .jp-tk[data-s=\"đã thất bại\"]{opacity:.55}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.3em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-stamp{color:var(--ok)}#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"]::before{background:linear-gradient(180deg,#FF5A5F,#FFE45C,#5FD88A,#3FC1F0,#D96BFF)}\n#dl-root .jp-rw[data-tier=\"金\"]::after,#dl-root .jp-rw[data-tier=\"彩\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"] .jp-rw-t{background:linear-gradient(90deg,#FF5A5F,#FFE45C,#3FC1F0,#D96BFF)}\n#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.08em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.06em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:2px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;gap:10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2)}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono)}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.06em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n/* ── 正文 <系统> 标签六套皮肤 ── */\n[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.3em;color:var(--s1)}\n[data-dlp-theme] .sx-nm{font:700 13px/1 var(--dlp-serif,serif);letter-spacing:.2em;color:#fff}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--s2);background:var(--s1)}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.1em;color:#fff}\n[data-dlp-theme] .qt-sx[data-cat=\"警告\"] .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx[data-cat=\"任务失败\"] .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.1em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"签\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 26px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#F2D46B 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#F6D877 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF5A5F,#FFE45C,#3FC1F0,#D96BFF,#FF5A5F);animation:qyHue 4s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.1em}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:14px 16px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n/* 系统页 · 签到打卡（金手指.签到）\n * 鎏金铜印 + 签到舆图：按下铜印落在金粉纸上；连签火链一节节点亮；支持 200+ 名地首签、三签/七签驻留机缘、10/30 保底与多倍暴击。\n */\nfunction DLGF_PAGE_签到打卡(GF, INFO, BRIDGE, U) {\n  const iconPath = '<rect x=\"5\" y=\"9\" width=\"14\" height=\"11\"/><path d=\"M8 9V6h8v3M12 12v5M9.5 14.5h5\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\">\n    <rect x=\"-18\" y=\"-6\" width=\"36\" height=\"26\"/><path d=\"M-12-6v-8h24v8M-6-14v-6h12v6\"/>\n    <text y=\"14\" text-anchor=\"middle\" fill=\"currentColor\" stroke=\"none\" style=\"font:900 16px var(--serif)\">Điểm</text>\n  </svg>`;\n  const MS = [3, 7, 14, 30, 60, 100, 180, 365];\n  const MS_LAB = { 3: 'Từ Hoàng', 7: 'Từ Tử', 14: 'Tử tinh', 30: 'Từ Hồng', 60: 'Lễ Hồng', 100: 'Kim giai', 180: 'Lễ Kim', 365: 'Thải giai' };\n  const TC = { Bạch: '#F4F1EA', Hoàng: '#F2D46B', Tử: '#C3A2F2', Hồng: '#F0565E', Kim: '#F6D877', Thải: '#FFE45C' };\n  const SLOTS = [\n    [12, 13], [26, 11], [40, 13], [54, 10], [68, 13], [82, 12], [91, 18],\n    [10, 23], [22, 21], [34, 24], [48, 22], [62, 24], [75, 22], [88, 26],\n    [14, 33], [27, 31], [41, 34], [55, 32], [69, 35], [82, 34], [92, 38],\n    [11, 43], [24, 42], [37, 45], [50, 43], [64, 45], [77, 44], [89, 48],\n    [17, 52], [31, 53], [45, 52], [59, 54], [72, 53], [84, 55],\n    [20, 17], [58, 17], [38, 28], [66, 29], [29, 38], [53, 38], [44, 48], [68, 49],\n  ];\n  const shortSpotName = (name) => {\n    const s = String(name || '');\n    const i = s.indexOf('·');\n    return i >= 0 && s.length > 6 ? s.slice(i + 1) : s;\n  };\n  const spotsAll = () => (BRIDGE.data && Array.isArray(BRIDGE.data.spots) ? BRIDGE.data.spots : []);\n  const findSpot = (part, loc) => (BRIDGE.data && typeof BRIDGE.data.findSpot === 'function' ? BRIDGE.data.findSpot(part, loc) : null);\n\n  let lastSign = null; // { last, total, rewards, first, spot, 驻留, 暴击, 里程碑, 闭关 }\n\n  function seal(G, S, lock) {\n    const Q = G.Điểm_danh || {}, done = Q.Hôm_nay === 'đã điểm danh';\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || null;\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || 'chưa định';\n    const spot = findSpot(part, loc);\n    const firstList = Array.isArray(Q.Lần_đầu_điểm_danh) ? Q.Lần_đầu_điểm_danh : [];\n    const isFirstHere = spot && !firstList.includes(spot.Tên);\n    const stayCnt = spot ? (Number(Q.Lưu_trú && Q.Lưu_trú[spot.Tên]) || (firstList.includes(spot.Tên) ? 1 : 0)) : 0;\n    const stayHint = spot && !isFirstHere\n      ? (stayCnt < 3 ? ` · Lưu trú ${stayCnt}/3 Nhận lễ ba lần điểm danh` : stayCnt < 7 ? ` · Lưu trú ${stayCnt}/7 Nhận lễ bảy lần điểm danh` : ` · Đã lưu trú ${stayCnt} 次`)\n      : '';\n    return `<div class=\"sign-desk\" data-part=\"desk\" data-done=\"${done ? 1 : 0}\">\n      <div class=\"sign-paper\">\n        <i class=\"sign-imp\" aria-hidden=\"true\"><b>Điểm</b><span>${U.esc(U.short(Q.Lần_trước))}</span></i>\n        <p class=\"sign-loc\"><span>${spot ? (isFirstHere ? 'Danh lam · Có thể lần đầu điểm danh' : `Danh lam · Điểm danh thường${stayHint}`) : '此地'}</span><b>${U.esc(loc)}</b></p>\n      </div>\n      <button type=\"button\" class=\"sign-seal\" ${done || lock ? 'disabled' : ''} aria-label=\"${done ? 'Hôm nay đã điểm danh' : lock ? 'Hiện tại không thể điểm danh' : 'Điểm_danh'}\">\n        <i class=\"knob\" aria-hidden=\"true\"></i><i class=\"body\" aria-hidden=\"true\"><b>Điểm</b></i>\n      </button>\n      <p class=\"sign-tip\">${done ? 'Hôm nay đã điểm danh. Mai hãy quay lại.' : lock ? 'Hiện tại không thể thao tác' : isFirstHere ? 'Ấn ấn đồng · Nhận đại lễ lần đầu điểm danh nơi này' : 'Ấn ấn đồng điểm danh (15% bạo kích nhiều lần)'}</p>\n    </div>`;\n  }\n\n  function chain(Q) {\n    const k = Number(Q.Chuỗi_điểm_danh) || 0;\n    const next = k < 365 ? (MS.find((m) => m > k) || 365) : (365 + (Math.floor((k - 365) / 30) + 1) * 30);\n    const prev = k < 365 ? [0].concat(MS).filter((m) => m <= k).pop() : (next - 30);\n    const lit = k % 7 === 0 && k > 0 ? 7 : k % 7;\n    const pct = Math.min(100, ((k - prev) / Math.max(1, next - prev)) * 100);\n    const rPity = Number(Q.Còn_tới_bảo_hiểm_Hồng) || 10;\n    const gPity = Number(Q.Còn_tới_bảo_hiểm_Kim) || 30;\n    return `<div class=\"sign-chain\" data-part=\"chain\">\n      <div class=\"sign-links\">${Array.from({ length: 7 }, (_, i) => `<i class=\"${i < lit ? 'on' : ''}${i === lit - 1 ? ' tip' : ''}\" style=\"--i:${i}\"><b>${i + 1}</b></i>`).join('')}</div>\n      <div class=\"sign-ms\"><div class=\"bar\" style=\"--p:${pct.toFixed(1)}%\"><i></i></div>\n        <ol>${MS.map((m) => `<li class=\"${k >= m ? 'ok' : m === next ? 'next' : ''}\"><b>${m}</b><span>${MS_LAB[m]}</span></li>`).join('')}</ol>\n        <p>Chuỗi điểm danh <b>${k}</b> Ngày · Điểm danh tiếp <b>${next - k}</b> Ngày đạt ${next} ngày${k >= 365 ? 'tuần hoàn' : ''}Đại lễ ｜ <b>${rPity}</b> Lần điểm danh chắc chắn ra đỏ · <b>${gPity}</b> Lần điểm danh chắc chắn ra vàng</p></div>\n    </div>`;\n  }\n\n  function gotHtml(G) {\n    const Q = G.Điểm_danh || {};\n    const hit = lastSign && lastSign.last === Q.Lần_trước && lastSign.total === Q.Tích_luỹ ? lastSign : null;\n    if (!hit || !hit.rewards.length) {\n      return '<section class=\"jp-sec sign-got\" data-part=\"got\" hidden><h5 class=\"jp-st\">Thu hoạch hôm nay</h5><div class=\"jp-lg\"></div></section>';\n    }\n    const tags = [];\n    if (hit.first && hit.spot) tags.push(`Lần đầu điểm danh · ${hit.spot}`);\n    if (hit.Lưu_trú && hit.spot) tags.push(`${hit.Lưu_trú}Lễ lưu trú · ${hit.spot}`);\n    if (hit.Bạo_kích && hit.Bạo_kích > 1) tags.push(`Phúc chí tâm linh · ${hit.Bạo_kích === 3 ? 'gấp ba' : 'gấp đôi'}暴击`);\n    if (hit.Bế_quan) tags.push('Tổng kết bế quan nhảy thời gian');\n    if (hit.Cột_mốc) tags.push(`Cột mốc chuỗi điểm danh · ${hit.Cột_mốc}阶`);\n    return `<section class=\"jp-sec sign-got\" data-part=\"got\"><h5 class=\"jp-st\">Thu hoạch hôm nay<em>${U.esc(tags.join(' / ') || 'Đã vào chờ nhập')}</em></h5>\n      <div class=\"jp-lg\">${hit.rewards.map((r) => U.rewardCard(r, 'new')).join('')}</div></section>`;\n  }\n\n  function map(G, S) {\n    const Q = G.Điểm_danh || {};\n    const firstSet = new Set(Array.isArray(Q.Lần_đầu_điểm_danh) ? Q.Lần_đầu_điểm_danh : []);\n    const stayMap = (Q.Lưu_trú && typeof Q.Lưu_trú === 'object') ? Q.Lưu_trú : {};\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || '';\n    const hereSpot = findSpot(part, loc);\n    const list = spotsAll().filter((sp) => !part || !Array.isArray(sp.部) || sp.部.includes(part));\n    const pts = list.slice(0, SLOTS.length).map((sp, i) => {\n      const slot = SLOTS[i % SLOTS.length];\n      const tier = (sp.Thưởng_lần_đầu && sp.Thưởng_lần_đầu.Phẩm_giai) || 'Tử';\n      const first = firstSet.has(sp.Tên);\n      const me = !!(hereSpot && hereSpot.Tên === sp.Tên);\n      const stCnt = Number(stayMap[sp.Tên]) || (first ? 1 : 0);\n      return `<g class=\"sign-pt${first ? ' first' : ''}${me ? ' me' : ''}\" data-tier=\"${U.esc(tier)}\" transform=\"translate(${slot[0]} ${slot[1]})\" style=\"--tc:${TC[tier] || '#F4F1EA'}\">\n        <title>${U.esc(sp.Tên)}(Lần đầu điểm danh:${U.esc(tier)}Giai · ${U.esc(first ? `已签${stCnt}次` : 'Chưa lần đầu điểm danh')}）</title>\n        ${me ? '<circle r=\"3.2\" class=\"you\"/><circle r=\"3.2\" class=\"you d2\"/>' : ''}\n        <circle r=\"${tier === 'Thải' || tier === 'Kim' ? 1.25 : 0.95}\" class=\"dot\"/>${first ? '<path class=\"ck\" d=\"M-.9 0 -.15.75 1-.75\"/>' : ''}\n        <text y=\"-2\">${U.esc(shortSpotName(sp.Tên))}</text>\n      </g>`;\n    }).join('');\n    const chips = list.map((sp) => {\n      const tier = (sp.Thưởng_lần_đầu && sp.Thưởng_lần_đầu.Phẩm_giai) || 'Tử';\n      const first = firstSet.has(sp.Tên);\n      const me = !!(hereSpot && hereSpot.Tên === sp.Tên);\n      const stCnt = Number(stayMap[sp.Tên]) || (first ? 1 : 0);\n      const badge = !first ? `${tier}阶` : stCnt >= 7 ? 'Đủ 7 ngày lưu trú' : `已签${stCnt}`;\n      return `<span class=\"sign-chip${first ? ' first' : ''}${me ? ' me' : ''}\" style=\"--tc:${TC[tier] || '#F4F1EA'}\" title=\"${U.esc((sp.Ghi_chú_điểm_danh_thường || '') + '(Đủ 3 lần, 7 lần nhận thêm cơ duyên lưu trú)')}\"><i></i><b>${U.esc(sp.Tên)}</b><em>${U.esc(badge)}</em></span>`;\n    }).join('');\n    return `<section class=\"jp-sec sign-map\" data-part=\"map\"><h5 class=\"jp-st\">Dư đồ điểm danh · ${U.esc(part)}<em>Tổng lần đầu điểm danh ${firstSet.size} Nơi · Danh lam thiên này ${list.length} Nơi (đủ 3/7 lần điểm danh nhận lễ lưu trú)</em></h5>\n      <svg viewBox=\"0 0 100 62\" role=\"img\" aria-label=\"Bản đồ điểm danh\">\n        <defs><pattern id=\"dl-sign-grid\" width=\"5\" height=\"5\" patternUnits=\"userSpaceOnUse\"><path d=\"M5 0H0V5\" fill=\"none\" stroke=\"rgba(230,181,98,.08)\" stroke-width=\".2\"/></pattern></defs>\n        <rect width=\"100\" height=\"62\" fill=\"url(#dl-sign-grid)\"/>\n        <path class=\"land\" d=\"M6 22C8 11 22 6 36 8S58 4 70 9 92 10 95 22 97 38 90 44 78 52 64 51 46 56 32 52 10 50 6 40 4 30 6 22Z\"/>\n        <path class=\"land\" d=\"M84 41c3-1 6 0 6 3s-3 4-6 3-3-5 0-6Z\"/>\n        <path class=\"river\" d=\"M20 18C28 24 34 26 42 32S58 36 66 30\"/>\n        <path class=\"river\" d=\"M58 20C60 28 54 34 50 44\"/>\n        ${pts}\n      </svg>\n      <div class=\"sign-chips\">${chips || '<span class=\"jp-none\">Thiên này tạm thời không có ghi chép danh lam.</span>'}</div>\n    </section>`;\n  }\n\n  function say(G, S) {\n    const Q = G.Điểm_danh || {}, c = (G.Khẩu_khí && G.Khẩu_khí.Cách_gọi) || 'Ký chủ';\n    const part = (S.Thời_không && S.Thời_không.Bộ_hiện_tại) || null;\n    const loc = (S.Thời_không && S.Thời_không.Địa_điểm) || '';\n    const spot = findSpot(part, loc);\n    if (Q.Hôm_nay === 'đã điểm danh') return `${c}, hôm nay đã đóng dấu rồi, mai hãy quay lại.`;\n    if (spot && !(Q.Lần_đầu_điểm_danh || []).includes(spot.Tên)) return `${c}, lần đầu đến「${spot.Tên}」: điểm danh lần đầu có quà riêng, đủ 3 và 7 lần điểm danh ở đây còn có cơ duyên lưu trú!`;\n    return `${c}, hôm nay chưa đóng dấu. Chuỗi điểm danh hiện tại: ${Q.Chuỗi_điểm_danh || 0} ngày; điểm danh thêm ${Q.Còn_tới_bảo_hiểm_Hồng || 10} lần chắc chắn ra từ giai đỏ trở lên.`;\n  }\n\n  function page(S, kit) {\n    const G = S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Điểm Danh Ký Tên' || !G.Điểm_danh) return null;\n    const Q = G.Điểm_danh;\n    const lock = U.disabled(kit);\n    const el = U.frag(`<div class=\"jp jp-in\" data-sys=\"sign\" data-motion=\"${U.motionOf(kit)}\">\n      <div class=\"sign-bg\" aria-hidden=\"true\"></div>\n      ${U.head(G, { mark, stats: [{ k: 'streak', v: Q.Chuỗi_điểm_danh, u: '天', label: 'Chuỗi điểm danh' }, { k: 'total', v: Q.Tích_luỹ, label: 'Tích luỹ điểm danh' }] }, kit)}\n      ${U.lockBanner(lock)}\n      <section class=\"jp-sec sign-top\">${seal(G, S, lock)}${chain(Q)}</section>\n      ${gotHtml(G)}\n      ${map(G, S)}\n      ${U.tasks(G, S)}\n      ${U.ledger(G)}\n      ${U.caveat()}\n    </div>`);\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)));\n    U.bindToneEditor(el, G, kit);\n    el.addEventListener('click', (e) => {\n      if (e.target.closest('.sign-seal')) press(el, S, kit);\n    });\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(G, S), kit), 120);\n    return el;\n  }\n\n  let busy = false;\n  async function press(el, S, kit) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    const desk = el.querySelector('.sign-desk');\n    const still = U.still(kit);\n    if (desk && !still) {\n      desk.classList.add('drop');\n      await new Promise((r) => setTimeout(r, 380));\n    }\n    try {\n      const res = await U.act('Điểm_danh', {}, { deferRefresh: true });\n      if (!res || !res.ok) {\n        if (desk) desk.classList.remove('drop');\n        U.toast(el, (res && res.why) || 'Điểm danh chưa hoàn thành');\n        return;\n      }\n      const nextS = res.stat || S;\n      const nextG = nextS.Bàn_Tay_Vàng;\n      const Q = nextG.Điểm_danh;\n      lastSign = {\n        last: Q.Lần_trước, total: Q.Tích_luỹ, rewards: res.rewards || [], first: !!res.first, spot: res.spot || null,\n        Lưu_trú: res.Lưu_trú || null, Bạo_kích: res.Bạo_kích || 1, Cột_mốc: res.Cột_mốc || null, Bế_quan: !!res.Bế_quan,\n      };\n      const nd = U.swap(el, 'desk', seal(nextG, nextS, null));\n      U.swap(el, 'chain', chain(Q));\n      const got = U.swap(el, 'got', gotHtml(nextG));\n      if (got) got.style.setProperty('--i', '0');\n      U.swap(el, 'map', map(nextG, nextS));\n      U.swap(el, 'ledger', U.ledger(nextG, (res.rewards || []).length));\n      U.roll(el.querySelector('[data-k=\"streak\"]'), Q.Chuỗi_điểm_danh, kit, 500);\n      U.roll(el.querySelector('[data-k=\"total\"]'), Q.Tích_luỹ, kit, 500);\n      if (nd && !still) {\n        nd.classList.add('hit');\n        const p = nd.querySelector('.sign-paper').getBoundingClientRect();\n        const h = el.getBoundingClientRect();\n        U.burst(el, p.left - h.left + p.width / 2, p.top - h.top + p.height * 0.45, ['#F6D877', '#FFF0C2', '#E6B562'], kit, res.Bạo_kích > 1 ? 36 : 24, 110);\n        el.classList.add('sign-thud');\n        setTimeout(() => el.classList.remove('sign-thud'), 480);\n        const links = el.querySelectorAll('.sign-links i.on');\n        links.forEach((l, i) => l.style.setProperty('--lt', `${0.2 + i * 0.08}s`));\n        const ch = el.querySelector('.sign-chain');\n        if (ch) ch.classList.add('ignite');\n      }\n      const msg = res.first && res.spot\n        ? `Lần đầu điểm danh「${res.spot}」! Đại lễ độc quyền đã nhập sổ`\n        : res.Lưu_trú && res.spot\n          ? `「${res.spot}」${res.Lưu_trú}Cơ duyên lưu trú đạt thành! Đã thu vào Chờ nhập`\n          : res.Bạo_kích > 1\n            ? `Phúc chí tâm linh ·${res.Bạo_kích === 3 ? 'gấp ba' : 'gấp đôi'}Bạo kích! Nhận được tổng cộng ${(res.rewards || []).length} Phần thưởng`\n            : res.Bế_quan\n              ? `Xuất quan nối tiếp điểm danh thành công (chuỗi điểm danh ${res.Chuỗi_điểm_danh} Ngày), lễ tổng kết bế quan đã vào Chờ nhập`\n              : res.Cột_mốc\n                ? `连签 ${res.Chuỗi_điểm_danh} Ngày cột mốc đạt thành! Đại lễ đã vào Chờ nhập`\n                : 'Điểm danh thành công, phần thưởng đã đưa vào chờ nhập';\n      U.toast(el, msg);\n      U.typeIn(el.querySelector('.jp-say'), res.Bạo_kích > 1 ? `Hồng phúc tề thiên, kích hoạt${res.Bạo_kích === 3 ? '三' : 'đôi'}Lần bạo kích điểm danh!` : res.Cột_mốc ? `连签 ${res.Chuỗi_điểm_danh} Ngày! Đại lễ cột mốc đã chuẩn bị sẵn.` : 'Đóng dấu hoàn tất, phần thưởng đã đưa vào chờ nhập rồi.', kit);\n      setTimeout(() => U.syncBar(), still ? 0 : 750);\n    } finally {\n      busy = false;\n    }\n  }\n\n  function dock(S, kit) {\n    const G = S && S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Điểm Danh Ký Tên' || !G.Điểm_danh) return null;\n    const Q = G.Điểm_danh, done = Q.Hôm_nay === 'đã điểm danh';\n    return U.dockMark('sign', iconPath, done ? `${Q.Chuỗi_điểm_danh}<small>Chuỗi</small>` : 'chưa điểm danh', done ? 'dim' : 'hot',\n      `Điểm Danh Ký Tên · Hôm nay${Q.Hôm_nay} · Chuỗi điểm danh ${Q.Chuỗi_điểm_danh} ngày`, kit, INFO.Tab);\n  }\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"sign\"]{background:radial-gradient(70% 50% at 50% 0%,rgba(230,181,98,.12),transparent 65%),linear-gradient(180deg,#1a1006,#0d0703)}\n#dl-root .sign-bg{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.5;background:radial-gradient(circle at 0 0,transparent 9px,rgba(230,181,98,.06) 10px,transparent 11px) 0 0/22px 22px,radial-gradient(circle at 11px 11px,transparent 9px,rgba(230,181,98,.05) 10px,transparent 11px) 0 0/22px 22px}\n#dl-root .jp[data-sys=\"sign\"] .jp-hd{border-bottom-color:rgba(230,181,98,.25)}\n#dl-root .jp[data-sys=\"sign\"] .jp-nm b{color:#FFF0C2;text-shadow:0 0 14px rgba(230,181,98,.5)}\n#dl-root .jp[data-sys=\"sign\"] .jp-st{color:#F4D28E}\n#dl-root .sign-top{display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:center}\n#dl-root .sign-desk{position:relative;display:grid;justify-items:center;padding-top:16px}\n#dl-root .sign-paper{position:relative;width:200px;height:132px;background:radial-gradient(120% 90% at 30% 20%,#f6e7c4,#e1c58e 70%,#c9a462);box-shadow:inset 0 0 0 1px rgba(120,80,30,.4),inset 0 0 30px rgba(120,80,30,.35),0 10px 24px rgba(0,0,0,.5);clip-path:polygon(0 3%,4% 0,96% 2%,100% 0,99% 96%,95% 100%,3% 98%,0 100%)}\n#dl-root .sign-paper::before{content:\"\";position:absolute;inset:0;background:radial-gradient(1px 1px at 20% 30%,rgba(255,215,120,.9),transparent),radial-gradient(1px 1px at 70% 60%,rgba(255,215,120,.8),transparent),radial-gradient(1.4px 1.4px at 40% 80%,rgba(255,215,120,.9),transparent),radial-gradient(1px 1px at 85% 25%,rgba(255,215,120,.8),transparent);background-size:60px 50px;mix-blend-mode:multiply;opacity:.6}\n#dl-root .sign-loc{position:absolute;left:12px;right:12px;bottom:8px;display:flex;flex-direction:column;font:600 10px/1.3 var(--mono);color:#7a5624;letter-spacing:.08em;margin:0}\n#dl-root .sign-loc b{font:900 13px/1.3 var(--serif);color:#4a2e0c;letter-spacing:.02em}\n#dl-root .sign-imp{position:absolute;right:18px;top:16px;display:grid;place-items:center;width:74px;height:74px;border:3px solid #B9852F;color:#B9852F;transform:rotate(-8deg);opacity:0;mix-blend-mode:multiply;font-style:normal;box-shadow:inset 0 0 0 3px transparent,inset 0 0 0 5px rgba(185,133,47,.55)}\n#dl-root .sign-imp b{font:900 36px/1 var(--serif);text-shadow:0 0 1px #8a5a12}\n#dl-root .sign-imp span{position:absolute;bottom:4px;font:700 9px var(--mono);letter-spacing:.08em}\n#dl-root .sign-desk[data-done=\"1\"] .sign-imp{opacity:.92}\n#dl-root .sign-desk.hit .sign-imp{animation:signImp .5s cubic-bezier(.2,.7,.2,1)}\n@keyframes signImp{0%{opacity:0;transform:rotate(-8deg) scale(1.4)}100%{opacity:.92;transform:rotate(-8deg) scale(1)}}\n#dl-root .sign-seal{position:absolute;right:calc(50% - 100px + 12px);top:-6px;width:68px;height:92px;background:none;border:0;padding:0;cursor:pointer;transition:transform .45s cubic-bezier(.2,.7,.2,1),opacity .35s;animation:signHover 3s ease-in-out infinite}\n#dl-root .sign-seal .knob{position:absolute;left:50%;top:0;width:32px;height:38px;margin-left:-16px;background:linear-gradient(90deg,#5a3a12,#c79a48 45%,#f4d28e 55%,#8a5e22);clip-path:polygon(30% 0,70% 0,82% 30%,100% 100%,0 100%,18% 30%);box-shadow:0 0 10px rgba(230,181,98,.4)}\n#dl-root .sign-seal .body{position:absolute;left:0;right:0;bottom:0;height:54px;display:grid;place-items:center;background:linear-gradient(90deg,#4a2e0c,#b9852f 30%,#f4d28e 50%,#b9852f 70%,#4a2e0c);box-shadow:inset 0 -6px 0 #2a1808,0 10px 18px rgba(0,0,0,.55),0 0 22px rgba(246,216,119,.35)}\n#dl-root .sign-seal .body b{font:900 26px/1 var(--serif);color:#2a1808;text-shadow:0 1px 0 rgba(255,240,194,.5)}\n#dl-root .sign-seal:hover:not([disabled]){filter:brightness(1.15)}\n#dl-root .sign-seal[disabled]{opacity:.35;transform:translate(34px,-4px) rotate(14deg);animation:none;cursor:default}\n@keyframes signHover{50%{transform:translateY(-5px)}}\n#dl-root .sign-desk.drop .sign-seal{animation:signDrop .38s cubic-bezier(.7,0,.9,.4) forwards}\n@keyframes signDrop{0%{transform:translateY(-6px)}100%{transform:translate(-48px,54px) scale(.94)}}\n#dl-root .sign-tip{margin:10px 0 0;font:600 12px/1.3 var(--serif);letter-spacing:.12em;color:#C9A86A;text-align:center}\n#dl-root .jp.sign-thud{animation:signThud .45s cubic-bezier(.3,0,.3,1)}\n@keyframes signThud{0%{transform:none}20%{transform:translateY(3px)}45%{transform:translateY(-1px)}100%{transform:none}}\n#dl-root .sign-links{display:flex;gap:0;align-items:center;padding:8px 4px}\n#dl-root .sign-links i{position:relative;display:grid;place-items:center;width:36px;height:36px;margin-right:-4px;font-style:normal;border:2px solid #4a3418;transform:rotate(45deg);background:#140c04}\n#dl-root .sign-links i b{transform:rotate(-45deg);font:800 12px/1 var(--mono);color:#6a5030}\n#dl-root .sign-links i.on{border-color:#F6D877;background:radial-gradient(circle at 50% 70%,#FFB341,#C9561C 60%,#3a1406);box-shadow:0 0 14px rgba(255,140,40,.6),inset 0 0 8px rgba(255,240,194,.6);animation:signFire 1.2s ease-in-out infinite alternate;animation-delay:calc(var(--i) * -.17s)}\n#dl-root .sign-links i.on b{color:#FFF0C2;text-shadow:0 0 6px #FFB341}\n#dl-root .sign-links i.tip::after{content:\"\";position:absolute;inset:-7px;border:1px solid rgba(255,179,65,.6);animation:signRing 1.6s ease-out infinite}\n@keyframes signFire{0%{filter:brightness(1)}100%{filter:brightness(1.3) saturate(1.18)}}\n@keyframes signRing{0%{transform:scale(.8);opacity:1}100%{transform:scale(1.4);opacity:0}}\n#dl-root .sign-chain.ignite .sign-links i.on{animation:signLight .6s var(--lt,0s) cubic-bezier(.2,.7,.2,1) both,signFire 1.2s calc(var(--lt,0s) + .6s) ease-in-out infinite alternate}\n@keyframes signLight{0%{background:#140c04;border-color:#4a3418;box-shadow:none}60%{filter:brightness(2.2)}100%{}}\n#dl-root .sign-ms{margin-top:16px}\n#dl-root .sign-ms .bar{height:4px;background:#2a1a0a}\n#dl-root .sign-ms .bar i{display:block;width:var(--p);height:100%;background:linear-gradient(90deg,#B9852F,#F6D877);box-shadow:0 0 8px #F6D877}\n#dl-root .sign-ms ol{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin:6px 0 0;padding:0;list-style:none}\n#dl-root .sign-ms li{display:flex;flex-direction:column;align-items:center;font:600 10px/1.4 var(--mono);color:#6a5030}\n#dl-root .sign-ms li b{font-size:12px}\n#dl-root .sign-ms li.ok{color:#F6D877}#dl-root .sign-ms li.next{color:#FFF0C2}#dl-root .sign-ms li.next b{text-shadow:0 0 8px #F6D877}\n#dl-root .sign-ms p{margin:8px 0 0;font-size:12px;color:rgba(244,239,230,.72)}#dl-root .sign-ms p b{color:#F6D877;font-family:var(--mono)}\n#dl-root .sign-map svg{display:block;width:100%;height:auto;background:radial-gradient(80% 80% at 50% 40%,#22160a,#0f0904);border:1px solid rgba(230,181,98,.25);border-radius:3px}\n#dl-root .sign-map .land{fill:rgba(230,181,98,.07);stroke:rgba(230,181,98,.45);stroke-width:.35;stroke-dasharray:1.2 .6}\n#dl-root .sign-map .river{fill:none;stroke:rgba(124,200,255,.22);stroke-width:.3}\n#dl-root .sign-pt .dot{fill:var(--tc);filter:drop-shadow(0 0 1.2px var(--tc));animation:signTw 2.4s ease-in-out infinite}\n#dl-root .sign-pt[data-tier=\"彩\"] .dot{animation:signRb 3s linear infinite}\n@keyframes signTw{50%{opacity:.5}}\n@keyframes signRb{0%{fill:#FF5A5F}25%{fill:#FFE45C}50%{fill:#3FC1F0}75%{fill:#D96BFF}100%{fill:#FF5A5F}}\n#dl-root .sign-pt text{font:700 1.75px var(--serif);fill:#F4D28E;text-anchor:middle;letter-spacing:.03em}\n#dl-root .sign-pt.first .dot{fill:#140c04;stroke:var(--tc);stroke-width:.35;animation:none}\n#dl-root .sign-pt.first .ck{fill:none;stroke:var(--tc);stroke-width:.32}\n#dl-root .sign-pt .you{fill:none;stroke:#FFF0C2;stroke-width:.3;animation:signYou 2s ease-out infinite;transform-box:fill-box;transform-origin:center}\n#dl-root .sign-pt .you.d2{animation-delay:1s}\n@keyframes signYou{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.4);opacity:0}}\n#dl-root .sign-pt.me text{fill:#fff}\n#dl-root .sign-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;max-height:190px;overflow-y:auto;padding-right:4px}\n#dl-root .sign-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 7px;border:1px solid rgba(230,181,98,.2);border-radius:3px;background:rgba(20,12,4,.55);font-size:11px;color:rgba(244,239,230,.8)}\n#dl-root .sign-chip i{width:6px;height:6px;border-radius:50%;background:var(--tc);flex:none}\n#dl-root .sign-chip b{font-weight:600}\n#dl-root .sign-chip em{font-style:normal;font-size:10px;color:rgba(244,239,230,.5)}\n#dl-root .sign-chip.first{border-color:rgba(246,216,119,.45);color:#FFF0C2}\n#dl-root .sign-chip.first em{color:#F6D877}\n#dl-root .sign-chip.me{border-color:#FFF0C2;background:rgba(230,181,98,.18)}\n@container jp (max-width:560px){\n#dl-root .sign-top{grid-template-columns:1fr;gap:16px}\n#dl-root .sign-links i{width:30px;height:30px}\n#dl-root .sign-pt text{font-size:2.2px}\n}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-seal,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-pt .dot,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-links i.on,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-links i.tip::after,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .sign-pt .you{animation:none!important}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { Hệ_thống: U.systemBlock },\n    bar: { tab: INFO.Tab, iconPath, when: U.mine, page, dock },\n  };\n}\n\nreturn DLGF_PAGE_签到打卡(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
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
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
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
