// 斗罗远程正文 gf-xuyen-khong.js 4.1.11
// ── boot.js ──
// Khởi động: thư viện cấu trúc biến của MVU (cùng nguồn với các Bàn Tay Vàng của thẻ).
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

// ── logic.js ──
const { ROOT, GF, COST, MIN, TRIP, COOLDOWN, KEEP_COST, SUFFIX, GROUP_TAG, tierOf, emptyBlock, baseName, chatOf, schema, act, guard, prompt } = (() => {
// Nhóm chat · Xuyên không (DESIGN.md): luật thuần, không đụng tới SillyTavern. Mọi hàm sửa thẳng `stat` được đưa vào
// (app.js đưa bản sao của tầng AI mới nhất, rồi ghi lại).

const ROOT = 'Xuyên_không';
const GF = 'Nhóm Chat Xuyên Thời Đại';
const COST = 20;       // Uy vọng mỗi lần mời / xuyên tới
const MIN = 40;        // cần Uy vọng tối thiểu (bậc "Có chút danh tiếng")
const TRIP = 6;        // số lượt của một chuyến đi
const COOLDOWN = 10;   // số lượt hồi chiêu sau mỗi cuộc xuyên không
const KEEP_COST = 100; // mang về vĩnh viễn: phải đủ Uy vọng tối đa và tốn hết (người dùng 2026-12-01, chặn lỗ hổng kinh tế)
const SUFFIX = ' (dị thời không)';
// Nhãn tên trong danh sách thành viên nhóm chat khi người đó đang giáng lâm (người dùng 2026-12-01: đổi tên + ghi chú trong nhóm
// để prompt tạo tin nhắn nhóm biết ai đang xuyên không). Code Nhóm chat so tên bỏ qua nhãn này (code_patches gcBase*).
const GROUP_TAG = ' [xuyên không]';
const NOTE_GUEST = '【Đang xuyên không】Chân thân đang ở thế giới của chủ nhóm, nói chuyện trong nhóm từ đó. ';
const NOTE_TRIP = '【Chủ nhóm đang ghé thăm】Chủ nhóm đang ở ngay thời đại của người này. ';
const SITUATION_MAX = 200; // Hoàn_cảnh: K.str('', 40) của Nhóm chat = 200 ký tự
const STATES = ['rảnh', 'có khách', 'đang đi'];
const TIERS = [[80, 'Vạn Cổ Truyền Thuyết'], [60, 'Cao nhân trong nhóm'], [40, 'Có chút danh tiếng'], [20, 'Mới lộ phong mang'], [0, 'Không ai đoái hoài']];

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

const tierOf = (n) => (TIERS.find(([lo]) => num(n) >= lo) || TIERS[TIERS.length - 1])[1];
const emptyBlock = () => ({ Trạng_thái: 'rảnh', Thành_viên: '', Bộ: '', Thời_điểm: '', Lượt_còn: 0, Hồi_chiêu: 0, Tuyến_chính: null, Gốc_thành_viên: null, Đã_mang_về: [], Tin_mới: [] });

/** Tên gốc (bỏ nhãn xuyên không). */
const baseName = (n) => String(n == null ? '' : n).replace(/\s*\[xuyên không\]$/u, '').trim();
const findMember = (chat, name) => (chat.Thành_viên_nhóm || []).find((v) => v && baseName(v.Họ_tên) === name) || null;
const noteFor = (x) => (x.Trạng_thái === 'có khách' ? NOTE_GUEST : x.Trạng_thái === 'đang đi' ? NOTE_TRIP : '');

/** Đánh dấu thành viên đang trong cuộc xuyên không (đổi tên nếu là khách, ghi chú trước Hoàn_cảnh gốc). Gọi lại được. */
function markMember(stat, x) {
  const chat = chatOf(stat);
  const m = chat && x.Thành_viên ? findMember(chat, x.Thành_viên) : null;
  if (!m) return;
  if (!isObj(x.Gốc_thành_viên) || x.Gốc_thành_viên.Họ_tên !== x.Thành_viên) {
    const h = String(m.Hoàn_cảnh || '');
    x.Gốc_thành_viên = { Họ_tên: x.Thành_viên, Hoàn_cảnh: h.startsWith(NOTE_GUEST) ? h.slice(NOTE_GUEST.length) : h.startsWith(NOTE_TRIP) ? h.slice(NOTE_TRIP.length) : h };
  }
  const note = noteFor(x);
  m.Họ_tên = x.Trạng_thái === 'có khách' ? x.Thành_viên + GROUP_TAG : x.Thành_viên;
  m.Hoàn_cảnh = [...(note + x.Gốc_thành_viên.Hoàn_cảnh)].slice(0, SITUATION_MAX).join('');
}

/** Trả tên và Hoàn_cảnh gốc cho thành viên khi cuộc xuyên không kết thúc. */
function unmarkMember(stat, x) {
  const g = x.Gốc_thành_viên;
  const chat = chatOf(stat);
  const m = chat && isObj(g) ? findMember(chat, g.Họ_tên) : null;
  if (m) { m.Họ_tên = g.Họ_tên; m.Hoàn_cảnh = g.Hoàn_cảnh; }
  x.Gốc_thành_viên = null;
}

/** Khối Nhóm chat khi Bàn Tay Vàng là Nhóm Chat Xuyên Thời Đại, không thì null. */
function chatOf(stat) {
  const g = isObj(stat) && stat.Bàn_Tay_Vàng;
  return isObj(g) && g.Loại === GF && isObj(g.Nhóm_chat) ? g.Nhóm_chat : null;
}

/** Cấu trúc khối stat_data.Xuyên_không (K = gfKit của thẻ). */
function schema(z, K) {
  const obj = (v) => (isObj(v) ? v : {});
  const names = K.pre((v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()))] : []), z.array(z.string()));
  return K.pre(obj, z.object({
    Trạng_thái: K.pick(STATES, 'rảnh'),
    Thành_viên: K.str('', 40), Bộ: K.str('', 20), Thời_điểm: K.str('', 60),
    Lượt_còn: K.int(0, 0, 99), Hồi_chiêu: K.int(0, 0, 99),
    Tuyến_chính: K.pre((v) => (isObj(v) ? v : null), z.object({ Bộ_hiện_tại: K.str('', 20), Ngày_thế_giới: K.str('', 60), Địa_điểm: K.str('', 120) }).nullable()).catch(null),
    Gốc_thành_viên: K.pre((v) => (isObj(v) ? v : null), z.object({ Họ_tên: K.str('', 16), Hoàn_cảnh: K.str('', 40) }).nullable()).catch(null),
    Đã_mang_về: names,
    Tin_mới: K.strList(4, 300),
  }));
}

function news(x, line) { x.Tin_mới = [...(x.Tin_mới || []), line].slice(-4); }
function endCrossing(stat, x, line) {
  unmarkMember(stat, x);
  Object.assign(x, { Trạng_thái: 'rảnh', Thành_viên: '', Bộ: '', Thời_điểm: '', Lượt_còn: 0, Tuyến_chính: null, Hồi_chiêu: COOLDOWN });
  news(x, line);
}

/**
 * Thao tác của người chơi: 'Mời' (thành viên giáng lâm bằng chân thân), 'Tiễn về', 'Xuyên tới' (nhân vật chính sang dị thời
 * không của thành viên), 'Quay về', 'Mang về' (ở lại vĩnh viễn, tốn toàn bộ Uy vọng). Sửa `stat`; trả { ok } hoặc { ok:false, why }.
 */
function act(stat, action, payload) {
  const chat = chatOf(stat);
  if (!chat) return { ok: false, why: 'Chat này không dùng Bàn Tay Vàng Nhóm Chat Xuyên Thời Đại.' };
  const x = isObj(stat[ROOT]) ? stat[ROOT] : (stat[ROOT] = emptyBlock());
  const name = String((payload && payload.Họ_tên) || '').trim();
  const uy = num(chat.Uy_vọng);
  if (action === 'Tiễn về') {
    if (x.Trạng_thái !== 'có khách') return { ok: false, why: 'Không có khách nào để tiễn về.' };
    endCrossing(stat, x, `${x.Thành_viên} rời thế giới của nhân vật chính, trở về dị thời không của mình.`);
    return { ok: true };
  }
  if (action === 'Quay về') {
    if (x.Trạng_thái !== 'đang đi') return { ok: false, why: 'Nhân vật chính không ở dị thời không nào.' };
    endCrossing(stat, x, `Nhân vật chính rời dị thời không của ${x.Thành_viên}, quay về thế giới của mình sớm.`);
    return { ok: true };
  }
  const base = baseName(name);
  const m = findMember(chat, base);
  if (!m) return { ok: false, why: `Không có thành viên "${name}" trong nhóm.` };
  if (action === 'Mang về') {
    if (uy < KEEP_COST) return { ok: false, why: `Mang về vĩnh viễn cần đủ ${KEEP_COST} Uy vọng (hiện có ${uy}).` };
    const guestHere = x.Trạng_thái === 'có khách' && x.Thành_viên === base;
    if (x.Trạng_thái !== 'rảnh' && !guestHere) return { ok: false, why: 'Đang có một cuộc xuyên không khác, xong rồi hãy làm.' };
    chat.Uy_vọng = uy - KEEP_COST; chat.Bậc_uy_vọng = tierOf(chat.Uy_vọng);
    chat.Thành_viên_nhóm = (chat.Thành_viên_nhóm || []).filter((v) => v && baseName(v.Họ_tên) !== base);
    x.Đã_mang_về = [...new Set([...(x.Đã_mang_về || []), base])];
    if (guestHere) Object.assign(x, { Trạng_thái: 'rảnh', Thành_viên: '', Bộ: '', Thời_điểm: '', Gốc_thành_viên: null });
    news(x, `Nhân vật chính dốc toàn bộ Uy vọng, đưa ${name} (${m.部 || ''}) rời dị thời không, ở lại thế giới này vĩnh viễn; ${name} rời nhóm chat.`);
    return { ok: true };
  }
  if (action !== 'Mời' && action !== 'Xuyên tới') return { ok: false, why: `Thao tác không rõ: ${action}` };
  if (uy < MIN) return { ok: false, why: `Cần Uy vọng từ ${MIN} trở lên (hiện có ${uy}).` };
  if (x.Trạng_thái !== 'rảnh') return { ok: false, why: 'Mỗi lúc chỉ một cuộc xuyên không.' };
  if (num(x.Hồi_chiêu) > 0) return { ok: false, why: `Đang hồi chiêu, còn ${x.Hồi_chiêu} lượt.` };
  chat.Uy_vọng = uy - COST; chat.Bậc_uy_vọng = tierOf(chat.Uy_vọng);
  Object.assign(x, { Thành_viên: base, Gốc_thành_viên: null, Bộ: m.部 || '', Thời_điểm: m.Thời_điểm_hiện_tại || m.Thời_điểm || '' });
  if (action === 'Mời') {
    Object.assign(x, { Trạng_thái: 'có khách', Lượt_còn: 0, Tuyến_chính: null });
    news(x, `${base} (${x.Bộ}, ${x.Thời_điểm}) xé dị thời không, dùng chân thân giáng lâm thế giới của nhân vật chính.`);
  } else {
    const t = stat.Thời_không || {};
    Object.assign(x, { Trạng_thái: 'đang đi', Lượt_còn: TRIP, Tuyến_chính: { Bộ_hiện_tại: t.Bộ_hiện_tại || '', Ngày_thế_giới: t.Ngày_thế_giới || '', Địa_điểm: t.Địa_điểm || '' } });
    news(x, `Nhân vật chính xuyên qua dị thời không, tới thế giới của ${base} (${x.Bộ}, ${x.Thời_điểm}) trong ${TRIP} lượt.`);
  }
  markMember(stat, x);
  return { ok: true };
}

/**
 * Sau mỗi lượt cập nhật biến (sửa thẳng `after`). replied = câu trả lời AI đã có khối cập nhật (lượt của người chơi không tính).
 * Đang đi: tuyến chính đứng yên (trả Bộ / Ngày / Địa điểm về như lúc đi), đếm lượt, hết lượt thì quay về. Hồi chiêu đếm theo lượt.
 */
function guard(after, before, replied) {
  if (!isObj(after)) return;
  if (!isObj(after[ROOT]) && isObj(before) && isObj(before[ROOT])) after[ROOT] = JSON.parse(JSON.stringify(before[ROOT]));
  const x = after[ROOT];
  if (!isObj(x)) return;
  if (x.Trạng_thái !== 'rảnh' && x.Thành_viên) markMember(after, x); // câu trả lời có thể đã xoá nhãn / ghi chú
  if (!replied) return;
  x.Tin_mới = [];
  if (x.Trạng_thái === 'đang đi') {
    const t = after.Thời_không || (after.Thời_không = {});
    const k = x.Tuyến_chính || {};
    for (const f of ['Bộ_hiện_tại', 'Ngày_thế_giới', 'Địa_điểm']) if (k[f] && t[f] !== k[f]) t[f] = k[f];
    x.Lượt_còn = Math.max(0, num(x.Lượt_còn) - 1);
    if (x.Lượt_còn === 0) endCrossing(after, x, `Hết thời hạn, nhân vật chính bị kéo khỏi dị thời không của ${x.Thành_viên}, quay về đúng chỗ và đúng lúc đã rời đi.`);
  } else if (num(x.Hồi_chiêu) > 0) {
    x.Hồi_chiêu = num(x.Hồi_chiêu) - 1;
  }
}

/** Lời nhắc chèn trước mỗi lượt sinh; null khi không có gì cần nói. */
function prompt(stat) {
  if (!chatOf(stat)) return null;
  const x = isObj(stat[ROOT]) ? stat[ROOT] : null;
  if (!x) return null;
  const lines = [];
  if (x.Trạng_thái === 'có khách') {
    lines.push(`【Xuyên không · khách】${x.Thành_viên} (thành viên nhóm chat, đến từ ${x.Bộ}, thời điểm ${x.Thời_điểm}) đang ở thế giới của nhân vật chính bằng chân thân, thực lực thật như ở thời điểm đó của họ, mang theo ký ức và tính cách của chính họ. Trong biến Nhân_vật ghi người này dưới tên "${x.Thành_viên}${SUFFIX}", tách biệt với ${x.Thành_viên} của tuyến chính nếu có. Họ ở lại tới khi nhân vật chính tiễn về.`);
  } else if (x.Trạng_thái === 'đang đi') {
    lines.push(`【Xuyên không · đang ở dị thời không】Nhân vật chính đang ở dị thời không của ${x.Thành_viên} (${x.Bộ}, thời điểm ${x.Thời_điểm}), còn ${x.Lượt_còn} lượt. Các cảnh lượt này diễn ra ở đó, theo tiến trình nguyên tác của thời đại ấy và những gì đã đổi qua nhóm chat.`
      + ' Thế giới chính đứng yên: không đổi Thời_không.Bộ_hiện_tại, Ngày_thế_giới, Địa_điểm; không áp hướng dẫn nguyên tác của tuyến chính cho chuyến đi.'
      + ` Người ở thời đại đó, kể cả ${x.Thành_viên}, ghi vào Nhân_vật với hậu tố "${SUFFIX.trim()}".`);
  }
  if ((x.Đã_mang_về || []).length) lines.push(`【Xuyên không · đã ở lại vĩnh viễn】${x.Đã_mang_về.map((n) => n + SUFFIX).join(', ')}: rời dị thời không của mình, sống hẳn ở thế giới của nhân vật chính, không còn trong nhóm chat. Trong Nhân_vật luôn giữ đúng tên có hậu tố.`);
  if ((x.Tin_mới || []).length) {
    lines.push('【Tin xuyên không chưa báo】', ...x.Tin_mới.map((t) => '- ' + t));
    lines.push('Lượt này, bên trong <content>, trên các dòng riêng, không bọc khối mã, xuất một khung thông báo của nhóm chat báo tin trên:\n<系统>\nPhân loại｜Gợi ý\nTiêu đề｜Xuyên không\n1–2 câu.\n</系统>');
  }
  return lines.length ? lines.join('\n') : null;
}
return { ROOT, GF, COST, MIN, TRIP, COOLDOWN, KEEP_COST, SUFFIX, GROUP_TAG, tierOf, emptyBlock, baseName, chatOf, schema, act, guard, prompt };
})();

// ── app.js ──
const { ENV, setEnv, rootSchema, latestAiFloor, syncInject, doAct, onVariableUpdate, panelHtml, start } = (() => {
// Nhóm chat · Xuyên không: nối với SillyTavern (cấu trúc biến riêng, thao tác ghi tầng AI mới nhất, lượt cập nhật, lời nhắc,
// cửa sổ). Khuôn giống chế độ bật kèm của Diễn đàn (mods/dien-dan/src/addon.js).

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const clone = (v) => JSON.parse(JSON.stringify(v));
const TAG = '[Nhóm chat · Xuyên không]';
const INJECT_ID = 'dl-gf-xuyen-khong';
const KIT = (() => { try { return (() => {
const gfIsPlainObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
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
return gfKit;
})(); } catch (_) { return null; } })();
const W = () => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch (_) { return window; } };
const ctx = () => { try { return W().SillyTavern.getContext(); } catch (_) { return null; } };

const ENV = {
  z: () => (typeof z !== 'undefined' ? z : null),
  kit: KIT,
  registerMvuSchema: (s) => registerMvuSchema(s),
  eventOn: (n, f) => (typeof eventOn === 'function' ? eventOn(n, f) : null),
  waitMvu: () => (typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : Promise.resolve()),
  mvu: () => (typeof Mvu !== 'undefined' ? Mvu : (W().Mvu || null)),
  chat: () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; },
  getVars: (opt) => (typeof getVariables === 'function' ? getVariables(opt) : {}),
  replaceVars: (d, opt) => (typeof replaceVariables === 'function' ? replaceVariables(d, opt) : null),
  inject: (p) => (typeof injectPrompts === 'function' ? injectPrompts(p) : null),
  uninject: (ids) => (typeof uninjectPrompts === 'function' ? uninjectPrompts(ids) : null),
};
function setEnv(o) { Object.assign(ENV, o); SCHEMA = null; }

let SCHEMA = null;
function sch() {
  if (!SCHEMA) { const zz = ENV.z(); SCHEMA = schema(zz, ENV.kit(zz)); }
  return SCHEMA;
}
const lastReply = () => { const c = ENV.chat(); const m = c[c.length - 1]; return m && !m.is_user ? String(m.mes || '') : null; };
const replied = () => /<UpdateVariable\b/i.test(lastReply() || '');

/** Cấu trúc gốc "nhận lệnh": chỉ nhận lệnh thật sự sửa khối Xuyên_không; chat chưa có khối thì không nhận gì. */
function rootSchema(z, s, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = isObj(now) ? now : {};
    if (isObj(now) && !isObj(now[ROOT])) return { ...base };
    const g = isObj(input) && isObj(input[ROOT]) ? input[ROOT] : null;
    if (!g) return { ...base };
    if (isObj(now) && JSON.stringify(g) === JSON.stringify(now[ROOT])) return { ...base };
    const r = s.safeParse(g);
    return r.success ? { ...base, [ROOT]: r.data } : { ...base };
  });
}

function readFloor(i) {
  const M = ENV.mvu();
  try { return M && typeof M.getMvuData === 'function' ? M.getMvuData({ type: 'message', message_id: i }) : ENV.getVars({ type: 'message', message_id: i }); } catch (_) { return null; }
}
function latestAiFloor() {
  const list = ENV.chat();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    const v = readFloor(i);
    if (v && isObj(v.stat_data) && Object.keys(v.stat_data).length) return { floor: i, data: v, stat: v.stat_data };
  }
  return null;
}
async function writeFloor(floor, data) {
  const M = ENV.mvu();
  if (M && typeof M.replaceMvuData === 'function') return M.replaceMvuData(data, { type: 'message', message_id: floor });
  return ENV.replaceVars(data, { type: 'message', message_id: floor });
}

let injected = false;
function syncInject(stat) {
  const text = prompt(stat);
  try {
    if (injected) { ENV.uninject([INJECT_ID]); injected = false; }
    if (text) { ENV.inject([{ id: INJECT_ID, position: 'in_chat', depth: 2, role: 'system', content: text, should_scan: false }]); injected = true; }
  } catch (e) { console.warn(TAG, 'chèn lời nhắc thất bại', e && e.message); }
}

let writing = false;
/** Thao tác của người chơi trên tầng AI mới nhất. */
async function doAct(action, payload) {
  const hit = latestAiFloor();
  if (!hit) return { ok: false, why: 'Chưa có tầng AI nào mang biến Đấu La.' };
  if (writing) return { ok: false, why: 'Thao tác trước còn đang ghi.' };
  writing = true;
  try {
    const next = clone(hit.data);
    const stat = next.stat_data;
    const r = act(stat, action, payload || {});
    if (!r.ok) return r;
    const p = sch().safeParse(stat[ROOT]);
    if (!p.success) return { ok: false, why: 'Kết quả chưa qua kiểm tra cấu trúc.' };
    stat[ROOT] = p.data;
    await writeFloor(hit.floor, next);
    syncInject(stat);
    STAT = stat; render();
    return { ok: true, stat };
  } catch (e) {
    console.error(TAG, action, e);
    return { ok: false, why: 'Thao tác thất bại: ' + ((e && e.message) || e) };
  } finally { writing = false; }
}

/** Sau mỗi lượt cập nhật biến của MVU. */
function onVariableUpdate(vars, before) {
  const after = vars && vars.stat_data;
  if (!isObj(after)) return;
  guard(after, before && before.stat_data, replied());
  if (isObj(after[ROOT])) { const p = sch().safeParse(after[ROOT]); if (p.success) after[ROOT] = p.data; }
  syncInject(after);
  STAT = after; render();
}

// ── cửa sổ ──
let STAT = null, root = null, confirmName = '', msg = '';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** HTML của cửa sổ (thuần). */
function panelHtml(stat, ui) {
  const chat = chatOf(stat);
  const u = ui || {};
  const head = `<header><b>Nhóm chat · Xuyên không</b><button type="button" data-a="close" aria-label="Đóng">✕</button></header>`;
  if (!chat) return head + '<p class="xk-note">Chỉ dùng được khi Bàn Tay Vàng của chat này là Nhóm Chat Xuyên Thời Đại.</p>';
  const x = isObj(stat[ROOT]) ? stat[ROOT] : emptyBlock();
  const uy = Number(chat.Uy_vọng) || 0;
  const can = x.Trạng_thái === 'rảnh' && !(x.Hồi_chiêu > 0) && uy >= MIN;
  const status = x.Trạng_thái === 'có khách' ? `<p class="xk-st">Khách: <b>${esc(x.Thành_viên)}</b> (${esc(x.Bộ)}) đang ở thế giới của bạn. <button type="button" data-a="home">Tiễn về</button></p>`
    : x.Trạng_thái === 'đang đi' ? `<p class="xk-st">Bạn đang ở dị thời không của <b>${esc(x.Thành_viên)}</b> (${esc(x.Bộ)}), còn ${x.Lượt_còn} lượt. <button type="button" data-a="back">Quay về sớm</button></p>`
      : `<p class="xk-st">${x.Hồi_chiêu > 0 ? `Hồi chiêu: còn ${x.Hồi_chiêu} lượt.` : 'Sẵn sàng.'}</p>`;
  const rows = (chat.Thành_viên_nhóm || []).map((m) => {
    const n = baseName(m.Họ_tên);
    const sure = u.confirm === n;
    return `<li><div><b>${esc(m.Họ_tên)}</b> <small>${esc(m.部 || '')} · ${esc(m.Thời_điểm_hiện_tại || m.Thời_điểm || '')}</small><p>${esc(m.Hoàn_cảnh || '')}</p></div>
      <div class="xk-act"><button type="button" data-a="invite" data-n="${esc(n)}"${can ? '' : ' disabled'}>Mời giáng lâm (−${COST})</button>
      <button type="button" data-a="go" data-n="${esc(n)}"${can ? '' : ' disabled'}>Xuyên tới (−${COST})</button>
      <button type="button" data-a="keep" data-n="${esc(n)}"${uy >= KEEP_COST && (x.Trạng_thái === 'rảnh' || (x.Trạng_thái === 'có khách' && x.Thành_viên === n)) ? '' : ' disabled'} class="${sure ? 'xk-warn' : ''}">${sure ? 'Bấm lần nữa: mang về vĩnh viễn' : `Mang về vĩnh viễn (−${KEEP_COST})`}</button></div></li>`;
  }).join('') || '<li class="xk-note">Nhóm chưa có thành viên.</li>';
  const kept = (x.Đã_mang_về || []).length ? `<p class="xk-note">Đã ở lại vĩnh viễn: ${x.Đã_mang_về.map(esc).join(', ')}.</p>` : '';
  return head + `<p class="xk-note">Uy vọng: <b>${uy}</b> · mỗi lần mời / xuyên tới tốn ${COST}, cần từ ${MIN}. Mang về vĩnh viễn cần đủ ${KEEP_COST} và tốn hết ${KEEP_COST}.</p>${status}<ul>${rows}</ul>${kept}${u.msg ? `<p class="xk-msg">${esc(u.msg)}</p>` : ''}`;
}
// Phone: the panel follows the visible area (visualViewport), never centred with flex, so an open keyboard cannot push its top
// off screen; margin:auto centres it only when it fits.
const CSS = '#xk-root{position:fixed;left:0;right:0;top:var(--xk-top,0px);height:var(--xk-h,100dvh);z-index:31020;background:rgba(0,0,0,.45);display:flex;overflow:auto;overscroll-behavior:contain;padding:8px;box-sizing:border-box}#xk-root[hidden]{display:none}'
  + '#xk-root .xk-p{margin:auto;box-sizing:border-box;width:min(560px,100%);max-height:100%;overflow:auto;background:#141821;color:#e8e6e3;border:1px solid #3a4152;border-radius:12px;padding:12px 14px;font:14px/1.5 system-ui,sans-serif}'
  + '#xk-root header{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}#xk-root header button{background:none;border:0;color:inherit;font-size:18px;cursor:pointer}'
  + '#xk-root ul{list-style:none;margin:8px 0;padding:0;display:grid;gap:8px}#xk-root li{border:1px solid #2c3242;border-radius:8px;padding:8px}#xk-root li p{margin:4px 0;font-size:12px;opacity:.8}'
  + '#xk-root .xk-act{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#xk-root button[data-a]{background:#232a39;color:inherit;border:1px solid #485066;border-radius:6px;padding:4px 8px;cursor:pointer}'
  + '#xk-root button:disabled{opacity:.4;cursor:not-allowed}#xk-root .xk-warn{border-color:#d36b6b!important;color:#ffb3b3}#xk-root .xk-note{font-size:12px;opacity:.8}#xk-root .xk-msg{color:#ffd27f}';
function render() {
  if (!root || root.hidden) return;
  root.querySelector('.xk-p').innerHTML = panelHtml(STAT || {}, { confirm: confirmName, msg });
}
/** Size the backdrop to the part of the screen the keyboard leaves visible. */
function fit() {
  if (!root) return;
  const vv = W().visualViewport;
  if (!vv) { root.style.removeProperty('--xk-top'); root.style.removeProperty('--xk-h'); return; }
  root.style.setProperty('--xk-top', Math.max(0, vv.offsetTop) + 'px');
  root.style.setProperty('--xk-h', vv.height + 'px');
}
function open() {
  const doc = W().document;
  // the button sits next to the chat box: drop its focus so the phone keyboard closes
  try { const a = doc.activeElement; if (a && /^(TEXTAREA|INPUT)$/.test(a.tagName)) a.blur(); } catch (_) { /* không có */ }
  if (!root) {
    root = doc.createElement('div');
    root.id = 'xk-root';
    root.innerHTML = `<style>${CSS}</style><section class="xk-p" role="dialog" aria-label="Nhóm chat · Xuyên không"></section>`;
    doc.body.appendChild(root);
    root.addEventListener('click', onClick);
    const vv = W().visualViewport;
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
    window.addEventListener('pagehide', () => { try { root.remove(); } catch (_) { /* đã gỡ */ } if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); } root = null; });
  }
  fit();
  const h = latestAiFloor();
  STAT = h ? h.stat : null;
  root.hidden = false; confirmName = ''; msg = ''; render();
}
async function onClick(e) {
  if (e.target === root) { root.hidden = true; return; }
  const b = e.target.closest('button[data-a]');
  if (!b) return;
  const a = b.dataset.a, n = b.dataset.n;
  if (a === 'close') { root.hidden = true; return; }
  if (a === 'keep' && confirmName !== n) { confirmName = n; msg = ''; render(); return; }
  const map = { invite: 'Mời', go: 'Xuyên tới', keep: 'Mang về', home: 'Tiễn về', back: 'Quay về' };
  confirmName = '';
  const r = await doAct(map[a], { Họ_tên: n });
  msg = r.ok ? 'Đã ghi. Lượt chính văn kế tiếp sẽ có khung thông báo.' : r.why;
  render();
}

let started = false;
function start() {
  if (started) return;
  started = true;
  try {
    let live = null;
    const s = rootSchema(ENV.z(), sch(), () => (live && live.stat_data) || null);
    try { window.registerVariableSchema = undefined; } catch (_) { /* không có */ }
    ENV.eventOn('mag_variable_initialized', (v) => { live = v; });
    ENV.eventOn('mag_command_parsed_for_zod', (v) => { live = v; });
    ENV.registerMvuSchema(s);
    ENV.eventOn('mag_variable_initialized', () => { live = null; });
    ENV.eventOn('mag_command_parsed_for_zod', () => { live = null; });
  } catch (e) { console.error(TAG, 'đăng ký cấu trúc biến thất bại', e); }
  Promise.resolve(ENV.waitMvu()).then(() => { const M = ENV.mvu(); if (M && M.events) ENV.eventOn(M.events.VARIABLE_UPDATE_ENDED, onVariableUpdate); }, () => {});
  try {
    if (typeof tavern_events !== 'undefined') {
      ENV.eventOn(tavern_events.GENERATION_AFTER_COMMANDS, () => { const h = latestAiFloor(); if (h) syncInject(h.stat); });
      ENV.eventOn(tavern_events.CHAT_CHANGED, () => { STAT = null; if (root) root.hidden = true; const h = latestAiFloor(); syncInject(h ? h.stat : {}); });
    }
    if (typeof eventOnButton === 'function') eventOnButton('Xuyên không', () => open());
  } catch (e) { console.warn(TAG, 'móc sự kiện thất bại', e && e.message); }
}
return { ENV, setEnv, rootSchema, latestAiFloor, syncInject, doAct, onVariableUpdate, panelHtml, start };
})();

// ── register.js ──
// Chạy (luôn đứng cuối khi ghép).
start();
// 斗罗远程正文结束
