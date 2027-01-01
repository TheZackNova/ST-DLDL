// 斗罗远程正文 gf-zhutiandaida.js 4.1.11
function __vnDate(t) {
  if (typeof t !== 'string') return t;
  return t.replace(/(?:ng\u00e0y\s*(\d{1,2})\s*)?(?:th\u00e1ng\s*(\d{1,2})\s*)?n\u0103m\s*(\d{1,9})(\s*tr\u01b0\u1edbc)?(\s*\u0110\u1ea5u\s*La\s*l\u1ecbch)?/giu,
    (m0, d, mo, y, neg, suf) => (suf ? '\u6597\u7f57\u5386' : '') + (neg ? '\u524d' : '') + y + '\u5e74'
      + (mo ? String(mo).padStart(2, '0') + '\u6708' : '') + (d ? String(d).padStart(2, '0') + '\u65e5' : ''))
    .replace(/([\u5e74\u6708\u65e5])\s*\u0111\u1ebfn\s*(?=\u524d?\d)/gu, '$1\u81f3');
}
// 斗罗金手指·诸天代打：由 源码/build.py 生成，勿手改。逻辑见 源码/金手指/类型/诸天代打.js，主页面见 源码/金手指/页面/，接线见 源码/金手指/入口.js。
// __DL_INLINE_MVU_ZOD_START__
const registerMvuSchema = (() => {
function _dlToDotPath(path){const out=[];for(const seg of path||[]){const k=typeof seg==="object"&&seg!==null&&"key"in seg?seg.key:seg;if(typeof k==="number"){if(out.length)out[out.length-1]+=`[${k}]`;else out.push(`[${k}]`);}else if(typeof k==="symbol"){out.push(`[${JSON.stringify(String(k))}]`);}else if(/^[A-Za-z_$][\w$]*$/.test(String(k))){out.push(String(k));}else{const q=`[${JSON.stringify(String(k))}]`;if(out.length)out[out.length-1]+=q;else out.push(q);}}return out.join(".");}
function _dlKlona(x){if(typeof x!=="object"||x===null)return x;if(Array.isArray(x)){const a=new Array(x.length);for(let i=0;i<x.length;i+=1)a[i]=_dlKlona(x[i]);return a;}if(x instanceof Date)return new Date(x.getTime());if(x instanceof RegExp)return new RegExp(x.source,x.flags);if(x instanceof Map){const m=new Map();x.forEach((v,k)=>m.set(_dlKlona(k),_dlKlona(v)));return m;}if(x instanceof Set){const s=new Set();x.forEach((v)=>s.add(_dlKlona(v)));return s;}const o={};for(const k of Object.keys(x))o[k]=_dlKlona(x[k]);return o;}
const t=_dlToDotPath;const e=_dlKlona;const r=z;function s(s){const a=()=>{const t='function'==typeof s?s():s,e=t instanceof r.z.ZodObject?r.z.looseObject(t.shape):t;return'function'==typeof registerVariableSchema&&registerVariableSchema(r.z.object({stat_data:e}),{type:'message'}),e};a(),eventOn('mag_variable_initialized',(t,e)=>{const s=a();try{const a=s.safeParse(_.get(t,'stat_data',{}),{reportInput:!0});if(a.success)return void(t.stat_data={...t.stat_data,...a.data});n('error',r.z.prettifyError(a.error),`Khởi tạo biến của mở đầu '${e+1}' thất bại`)}catch(t){const r=t;n('error',r.stack?r.stack:r.name+': '+r.message,`第 ${e+1} lời mở đầu: khởi tạo biến thất bại`)}});eventOn('mag_command_parsed_for_zod',(r,s,c,u)=>{const l=a(),p=Boolean($('#mvu_notification_error').prop('checked')),f=(t,e)=>{const r=`Cập nhật biến bị lỗi, có thể phải sinh lại: ${e.full_match}`;u?u(`${r}\n${t}`):p&&n('warn',t,r)},g=(e,r,s)=>{let n='';try{const r=l.safeParse(e,{reportInput:!0});if(r.success)return r.data;a=r.error,n=_([...a.issues]).sortBy(t=>t.path?.length??0).flatMap(e=>{const r=[`✖ ${e.message}`];return e.path?.length&&r.push(`  → Đường dẫn: ${t(e.path)}`),void 0!==e.input&&r.push(`  → Đầu vào: ${JSON.stringify(e.input)}`),r}).join('\n')}catch(t){const e=t;n=e.stack?e.stack:e.name+': '+e.message}var a;return s&&f(n,r),null},d=t=>('string'==typeof t&&(t=_.toPath(t)),t.some(t=>t.startsWith('_'))),m=(t,r)=>{switch(r.type){case'set':{3===r.args.length&&r.args.splice(1,1);const e=o(r.args[0]);return d(e)?null:(e?_.set(t,e,i(r.args[1])):t=i(r.args[1]),g(t,r,!0))}case'add':{const e=o(r.args[0]);if(!e||d(e))return null;const s=_.get(t,e),n=typeof s;if('number'!==n)return f([`✖ Không thể cộng trừ trên kiểu không phải số '${n}'`,`  → Đường dẫn: ${e}`,`  → Giá trị cũ: ${JSON.stringify(s)}`].join('\n'),r),null;const a=i(r.args[1]);return _.update(t,e,t=>t+Number(a)),g(t,r,!0)}case'insert':{const s=o(r.args[0]);if(d(s))return null;const n=i(r.args[1]),a=i(r.args.at(-1)),c=(t,e)=>{const o=''===s?t:_.get(t,s),i=_.isArray(o);return 2===r.args.length?i?o.push(a):_.assign(o,a):i?o.splice('-'===n?o.length:n,0,a):o[String(n)]=a,g(t,r,e)},u=''===s?t:_.get(t,s),l=_.isNil(u);if(!l&&!_.isArray(u)&&!_.isPlainObject(u))return null;if(!l)return c(t,!0);const p=_(e(t)),f=c(p.set(s,{}).value(),!1);return f||c(p.set(s,[]).value(),!0)}case'delete':{const e=r.args.map(o).join('.'),s=_.toPath(e);if(d(s))return null;const n=_.dropRight(s),a=_.get(t,n);return _.isArray(a)?_.pullAt(a,Number(_(s).last())):_.unset(t,s),g(t,r,!0)}}return null},h=[];s.forEach((t,s)=>{let n=e(r.stat_data);if('move'===t.type){const e=o(t.args[0]);if(!_.has(n,e))return void f(`Đường dẫn nguồn cần chuyển không tồn tại: ${e}`,t);const r=_.get(n,e),s=o(t.args[1]);n=m(n,{...t,type:'delete',args:[e]}),n=m(n,{...t,type:'set',args:[s,r]})}else n=m(n,t);const a='delete'===t.type?[_.toPath(t.args.map(o).join('.'))]:'move'===t.type?[_.toPath(o(t.args[0]))]:[],i=null!==n&&a.some(t=>_.has(r.stat_data,t)&&!_.has(n,t));null===n||!i&&_.isEqual(n,_.pick(r.stat_data,Object.keys(n)))||(a.forEach(t=>{_.has(n,t)||_.unset(r.stat_data,t)}),r.stat_data={...r.stat_data,...n},h.push(s))}),_.pullAt(s,h)}),eventOn('mag_command_parsed_ended_for_zod',(t,e)=>{e.length=0}),eventOn('mag_variable_update_ended_for_zod',t=>{_.set(t,'schema','Không dùng tới, bỏ qua'),_.unset(t,'display_data'),_.unset(t,'delta_data')}),console.info('Đăng ký cấu trúc biến thành công')}function n(t,e,r){toastr['warn'===t?'warning':'error'](e.replaceAll('\n','<br>'),'[MVU zod]'+r,{escapeHtml:!1}),console[t](`${r}\n${e}`)}function a(t){return t.replace(/^[\\"'` ]*(.*?)[\\"'` ]*$/,'$1')}function o(t){return a(t).replace(/^(?:stat_data|status_current_variables)\./,'')}function i(t){if('string'!=typeof t)return t;const e=function(t){const e=t.trim();if('true'===e)return!0;if('false'===e)return!1;if('null'===e)return null;if('undefined'===e)return;try{return JSON.parse(e)}catch(t){if(e.startsWith('{')&&e.endsWith('}')||e.startsWith('[')&&e.endsWith(']'))try{const t=new Function(`return ${e};`)();if(_.isObject(t)||Array.isArray(t))return t}catch(t){}}try{return YAML.parse(e)}catch(t){}return a(t)}(t);return e instanceof Date?e.toISOString():Array.isArray(e)?e.map(t=>t instanceof Date?t.toISOString():t):e}return s;
})();
// __DL_INLINE_MVU_ZOD_END__

const GF = "Chư Thiên Đánh Thuê";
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
const LUCK_RESERVED_PACKS = Object.freeze([LUCK_BUILTIN_PACK, 'Tất cả']);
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

  const brief = typeof raw.Giới_thiệu === 'string' ? raw.Giới_thiệu.trim() : '';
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
    Tên: name, Phẩm_giai: tier, Phân_loại: cat, Áp_dụng: fits, Giới_thiệu: brief, Hiệu_quả: eff, Cái_giá: cost,
    Tấn_giai: promo, Hoá_giải: resolve, Tử_kiếp: doom, Loại_trừ: clash,
  };
  if (flavor) item.Phong_vị = flavor;
  return { ok: true, item };
}

/** 校验一个工坊气运词条包：{ key?, 包名, 词条: [...] } */
function validateLuckPack(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Gói khí vận phải là một đối tượng', errors: ['Gói khí vận phải là một đối tượng'] };
  const packName = [...String(raw.Tên_gói || raw.作品名 || raw.key || '').trim()].slice(0, 24).join('');
  if (!packName || LUCK_RESERVED_PACKS.includes(packName)) {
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

/** 读取宿主全局变量“斗罗工坊气运”（仅在全局变量未定义或读取异常时回退 localStorage）+ DLExt 注册的气运包，并按角色过滤 */
function readWorkshopLuckRows(win) {
  const W = luckHostWin(win);
  let rows;
  const tryGet = (fn) => {
    if (typeof fn !== 'function') return undefined;
    try {
      const v = fn({ type: 'global' });
      if (v && typeof v === 'object' && Object.prototype.hasOwnProperty.call(v, LUCK_WORKSHOP_VAR)) {
        return Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : undefined;
      }
      return undefined;
    } catch (_) { return undefined; }
  };
  rows = tryGet(typeof getVariables === 'function' ? getVariables : null);
  if (rows === undefined) rows = tryGet(W && W.getVariables);
  if (rows === undefined && W && W.Mvu && typeof W.Mvu.getMvuData === 'function') {
    rows = tryGet((opt) => W.Mvu.getMvuData(opt));
  }

  // 仅全局变量中未定义 斗罗工坊气运（或读取抛错）时才回退 localStorage；明确为空数组 [] 表示已全部卸载，绝不复活旧包
  if (rows === undefined && W && W.localStorage) {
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
      notes[e.Tên] = e.Tử_kiếp ? { Giới_thiệu: e.Giới_thiệu, Cảnh_báo: e.Tử_kiếp.Cảnh_báo } : { Giới_thiệu: e.Giới_thiệu };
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
      notes[it.Tên] = it.Tử_kiếp ? { Giới_thiệu: it.Giới_thiệu, Cảnh_báo: it.Tử_kiếp.Cảnh_báo, Tên_gói: pName } : { Giới_thiệu: it.Giới_thiệu, Tên_gói: pName };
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

// [AUTO-GENERATED BY build.py — DO NOT EDIT MANUALLY]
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

// [AUTO-GENERATED BY build.py — DO NOT EDIT MANUALLY]
/* 由 源码/build.py 从 气运金手指/gemini交付/诸天代打/代打名单.json 自动生成，勿手改。 */
const GF_HEROES = [{"Họ_tên":"Phạm Nhàn","Xuất_xứ":"Khánh Dư Niên","Phẩm_giai":"Bạch","意象":"Thanh trúc tàng phong, kim hàn hộp đen và Bá Đạo Chân Khí","Màu_chủ_đề":"#65A30D","Lối_đánh":"Không màng quy củ ra tay trước rải độc bày cục, Bá Đạo Chân Khí ngạnh kháng phá chiêu, áp sát dùng độc châm dao găm cùng tàn ý Tứ Cố Kiếm định đoạt thắng bại chớp nhoáng.","Câu cửa miệng":"Đã muốn nói chuyện quy củ, vậy thì theo quy củ của ta.","Số_ngày_hồi":3,"Giai_đoạn":[{"Tên":"Bát phẩm sơ phong","Thực_lực_nguyên_tác":"Hảo thủ bát phẩm Khánh quốc, Bá Đạo Chân Khí mới thành","Cấp_tương_đương":28},{"Tên":"Cửu phẩm thượng","Thực_lực_nguyên_tác":"Cửu phẩm đỉnh tiêm Khánh quốc, tinh thông cả độc thuật lẫn ám khí","Cấp_tương_đương":48},{"Tên":"Nửa bước Đại Tông Sư","Thực_lực_nguyên_tác":"Chân khí viên mãn, có thể chu toàn ngắn ngủi với Đại Tông Sư","Cấp_tương_đương":64}],"考据":"https://zh.wikipedia.org/zh-cn/%E5%BA%86%E4%BD%99%E5%B9%B4"},{"Họ_tên":"Vương Siêu","Xuất_xứ":"Long Xà Diễn Nghĩa","Phẩm_giai":"Bạch","意象":"Cổ đồng quyền cương, long xà bàn tích và Khí huyết hổ báo lôi âm","Màu_chủ_đề":"#8C4A27","Lối_đánh":"Không cậy năng lượng hoa mỹ, thuần dùng quốc thuật phát kình cận thân đoản đả, ám kình thấu giáp chấn tạng, hoá kình tá lực phản chấn, chiêu chiêu nhắm thẳng yếu hại.","Câu cửa miệng":"Quốc thuật chỉ giết địch, không biểu diễn.","Số_ngày_hồi":3,"Giai_đoạn":[{"Tên":"Ám kình quyền sư","Thực_lực_nguyên_tác":"Lỗ chân lông hô hấp, kình thấu tạng phủ","Cấp_tương_đương":26},{"Tên":"Hoá kình tông sư","Thực_lực_nguyên_tác":"Thu phong vị động thiền tiên giác, cương nhu vô khích","Cấp_tương_đương":46},{"Tên":"Kiến Thần Bất Hoại","Thực_lực_nguyên_tác":"Bão Đan viên mãn, đả phá hư không Kiến Thần Bất Hoại","Cấp_tương_đương":68}],"考据":"https://zh.moegirl.org.cn/%E9%BE%99%E8%9B%87%E6%BC%94%E4%B9%89"},{"Họ_tên":"Lộ Minh Phi","Xuất_xứ":"Long tộc","Phẩm_giai":"Bạch","意象":"Đỏ thẫm thiêu mệnh, lân phiến tử thị đen nhánh và đồng tử rồng hoàng kim","Màu_chủ_đề":"#DC2626","Lối_đánh":"Bình thường nhát gan lại lắm lời, tuyệt cảnh một khi quyết ý liều mạng liền dùng đao thuật súng ống lạnh lùng phối hợp ngôn linh thiêu máu bộc phát, lấy thương đổi mạng phản sát.","Câu cửa miệng":"Đừng chết, kiểu gì cũng phải có người sống tiếp.","Số_ngày_hồi":3,"Giai_đoạn":[{"Tên":"Cassell cấp S","Thực_lực_nguyên_tác":"Mới vào học viện, súng ống luyện kim tác chiến ứng cấp","Cấp_tương_đương":24},{"Tên":"Đổi lấy một phần tư","Thực_lực_nguyên_tác":"Mượn sức mạnh của ác ma mở ra bộc phát ngôn linh nguy hiểm cao","Cấp_tương_đương":56},{"Tên":"Dung hợp Hắc Vương thái","Thực_lực_nguyên_tác":"Long huyết mở hoàn toàn, cầm tráp đao Thất Tông Tội trảm long","Cấp_tương_đương":80}],"考据":"https://zh.moegirl.org.cn/%E9%BE%99%E6%97%8F(%E6%B1%9F%E5%8D%97)"},{"Họ_tên":"Lữ Thụ","Xuất_xứ":"Đại Vương Tha Mạng","Phẩm_giai":"Hoàng","意象":"Tinh Hà Bích Kiếm, Tinh đồ độc miệng và Sơn Hà Cổ Ấn","Màu_chủ_đề":"#4DA8DA","Lối_đánh":"Vừa đánh vừa độc miệng châm chọc quấy nhiễu tâm cảnh Đối thủ, mượn tinh đồ áp sát tốc độ cao, dùng kiếm khí Thi Cẩu điểm sát điểm yếu, Sơn Hà Ấn trấn tràng.","Câu cửa miệng":"Ngươi tức không? Càng tức ta càng mạnh.","Số_ngày_hồi":4,"Giai_đoạn":[{"Tên":"Tinh đồ cấp C","Thực_lực_nguyên_tác":"Mới điểm tinh đồ, thể phách nhanh nhẹn vượt xa người thường","Cấp_tương_đương":30},{"Tên":"Tinh đồ cấp A","Thực_lực_nguyên_tác":"Phi kiếm Thi Cẩu tuỳ tâm, vượt giai trảm cường địch","Cấp_tương_đương":58},{"Tên":"Đại tông sư Kiếm đạo","Thực_lực_nguyên_tác":"Nắm giữ Sơn Hà Ấn cùng uy thế Kiếm Chủ","Cấp_tương_đương":88}],"考据":"https://zh.wikipedia.org/zh-cn/%E5%A4%A7%E7%8E%8B%E9%A5%B6%E5%91%BD"},{"Họ_tên":"Ninh Khuyết","Xuất_xứ":"Tương Dạ","Phẩm_giai":"Hoàng","意象":"Ô đen Mặc Vũ, tiễn sắt Nguyên Thập Tam và Hạo Nhiên thần phù","Màu_chủ_đề":"#4A4E69","Lối_đánh":"Tàn nhẫn thực dụng không màng phong độ, trước dùng thần phù nổ trận tầm xa khống chế thế trận, sau giương ô đen chống đỡ phản công, Nguyên Thập Tam Tiễn cùng phác đao kết liễu.","Câu cửa miệng":"Còn sống, quan trọng hơn thể diện nhiều.","Số_ngày_hồi":5,"Giai_đoạn":[{"Tên":"Động Huyền thần phù sư","Thực_lực_nguyên_tác":"Vào Động Huyền cảnh, tinh thông Tỉnh Tự Phù cùng tiễn thuật","Cấp_tương_đương":42},{"Tên":"Thư Viện Thập Tam tiên sinh","Thực_lực_nguyên_tác":"Tri Mệnh cảnh phù võ song tu, mang theo đại hắc tán","Cấp_tương_đương":74},{"Tên":"Người chấp bút Kinh Thần Trận","Thực_lực_nguyên_tác":"Dẫn sức mạnh nhân gian Trường An đối kháng vòm trời","Cấp_tương_đương":96}],"考据":"https://zh.moegirl.org.cn/%E5%B0%86%E5%A4%9C"},{"Họ_tên":"Trần Trường Sinh","Xuất_xứ":"Trạch Thiên Ký","Phẩm_giai":"Hoàng","意象":"Thanh Sương thẻ trúc, Tàng Phong cổ kiếm và ánh sao đầy trời","Màu_chủ_đề":"#88B08B","Lối_đánh":"Dựa vào ba ngàn Đạo Tạng bình tĩnh tháo giải sơ hở hồn kỹ của Đối thủ, thủ trước công sau dùng kiếm thế Tàng Phong du tẩu, một khi tìm được kẽ hở liền đốt kiếm quyết thắng.","Câu cửa miệng":"Đạo Tạng ba ngàn quyển, đều có sơ hở.","Số_ngày_hồi":4,"Giai_đoạn":[{"Tên":"Thông U kiếm đồ","Thực_lực_nguyên_tác":"Tẩy tuỷ Thông U, kiếm ý mới lộ phong mang","Cấp_tương_đương":36},{"Tên":"Viện trưởng Quốc Giáo Tụ Tinh","Thực_lực_nguyên_tác":"Tụ Tinh ngưng hạch, có thể ngự kiếm trận phá cường địch","Cấp_tương_đương":68},{"Tên":"Tùng Thánh kiếm đạo","Thực_lực_nguyên_tác":"Nửa bước Đại Tự Do, một kiếm trấn áp ánh sao","Cấp_tương_đương":94}],"考据":"https://zh.moegirl.org.cn/%E6%8B%A9%E5%A4%A9%E8%AE%B0"},{"Họ_tên":"Tống Thư Hàng","Xuất_xứ":"Tu Chân Nhóm chat","Phẩm_giai":"Hoàng","意象":"Công đức huyền kim, thiết quyền Thánh Viên và lôi quang thiên kiếp","Màu_chủ_đề":"#E09F3E","Lối_đánh":"Lối đánh thanh kỳ mà cực kỳ chịu đòn, dùng Thánh Viên luyện thể chịu trọn sát thương, dựa vào pháp khí tổ hợp cùng kỳ chiêu lâm trận đánh cho Đối thủ choáng váng, thuận tay giải nguy.","Câu cửa miệng":"Vững vàng, đợt này ta có thể gánh nổi!","Số_ngày_hồi":5,"Giai_đoạn":[{"Tên":"Tứ phẩm Tiên Thiên","Thực_lực_nguyên_tác":"Tiên Thiên luyện thể sơ thành, giỏi mượn pháp khí tiền bối","Cấp_tương_đương":44},{"Tên":"Thất phẩm Tôn Giả","Thực_lực_nguyên_tác":"Pháp khí tổ hợp đồng loạt xuất kích, ngạnh kháng lôi kiếp cùng giai","Cấp_tương_đương":78},{"Tên":"Cửu phẩm Kiếp Tiên","Thực_lực_nguyên_tác":"Ánh sáng công đức hộ thân, uy năng Kiếp Tiên trường sinh","Cấp_tương_đương":98}],"考据":"https://www.qidian.com/bqd/clurnjfo"},{"Họ_tên":"Trương Tiểu Phàm","Xuất_xứ":"Tru Tiên","Phẩm_giai":"Tử","意象":"U tím Phệ Hồn, Thanh Vân Thái Cực và Thiên Thư mang màu sắc máu","Màu_chủ_đề":"#614B8E","Lối_đánh":"Trầm uất ít lời, xuất chiêu dung hợp Thanh Vân ngự kiếm, Phật môn chân ngôn cùng Ma giáo hung lệ, đoản côn Phệ Hồn chấn nhiếp tâm phách, Thiên Thư phá pháp.","Câu cửa miệng":"Thiên địa bất nhân, chỉ có gậy trong tay không phụ ta.","Số_ngày_hồi":6,"Giai_đoạn":[{"Tên":"Thanh Vân Ngọc Thanh","Thực_lực_nguyên_tác":"Ngọc Thanh cảnh trung giai, Phật Đạo song tu bước đầu dung hợp","Cấp_tương_đương":35},{"Tên":"Quỷ Lệ · Phệ Hồn","Thực_lực_nguyên_tác":"Thượng Thanh đỉnh phong kiêm tu mấy quyển Thiên Thư, hung uy hiển hách","Cấp_tương_đương":76},{"Tên":"Năm quyển Thiên Thư quy nhất","Thực_lực_nguyên_tác":"Thái Thanh tuyệt đỉnh, Phật Đạo Ma dung hội quán thông","Cấp_tương_đương":96}],"考据":"https://zh.wikipedia.org/zh-cn/%E8%AF%9B%E4%BB%99"},{"Họ_tên":"Từ Phượng Niên","Xuất_xứ":"Tuyết Trung Hãn Đao Hành","Phẩm_giai":"Tử","意象":"Bắc Lương Thương Lan, Tú Đông Xuân Lôi song đao cùng Thanh Xà kiếm khí","Màu_chủ_đề":"#2563EB","Lối_đánh":"Bề mặt tản mạn nhưng thực chất tính toán không sót một việc, nội lực Đại Hoàng Đình làm nền, song đao cận thân chém nhanh nối tiếp kiếm khí Lưỡng Tụ Thanh Xà, nghịch cảnh dám liều mạng.","Câu cửa miệng":"Đao của Bắc Lương, xưa nay chưa từng sợ xương cứng.","Số_ngày_hồi":6,"Giai_đoạn":[{"Tên":"Du lịch Bắc Lương","Thực_lực_nguyên_tác":"Mới tiếp nhận Đại Hoàng Đình, song đao vừa vào nhị phẩm","Cấp_tương_đương":40},{"Tên":"Đại Kim Cương cảnh","Thực_lực_nguyên_tác":"Chiến lực kết hợp Chỉ Huyền cùng Thiên Tượng, đao kiếm song tuyệt","Cấp_tương_đương":74},{"Tên":"Lục Địa Thần Tiên · Chân Võ","Thực_lực_nguyên_tác":"Tuyệt đỉnh võ phu nhân gian, một đao trấn sơn hà","Cấp_tương_đương":96}],"考据":"https://zh.wikipedia.org/zh-cn/%E9%9B%AA%E4%B8%AD%E6%82%8D%E5%88%80%E8%A1%8C"},{"Họ_tên":"Lý Hỏa Vượng","Xuất_xứ":"Đạo Quỷ Dị Tiên","Phẩm_giai":"Tử","意象":"Huyết chiếu xích đồng, kiếm tiền đồng điên loạn và lụa đỏ quỷ quyệt","Màu_chủ_đề":"#7F1D1D","Lối_đánh":"Điên cuồng tàn nhẫn không tiếc mạng mình, dùng nỗi đau từ việc tự tàn kích phát bí thuật Tâm Tố quỷ dị, chuyên phá tâm phòng và lĩnh vực Tinh thần của địch, ngọc đá cùng tan.","Câu cửa miệng":"Không phân biệt được thật giả, vậy thì chém chết hết!","Số_ngày_hồi":7,"Giai_đoạn":[{"Tên":"Thanh Phong đạo đồng","Thực_lực_nguyên_tác":"Mới tu luyện đạo pháp quái dị, tàn nhẫn liều mạng","Cấp_tương_đương":32},{"Tên":"Hồng Trung · Đại Thiên Lục","Thực_lực_nguyên_tác":"Tâm Tố kích phát Đại Thiên Lục, quỷ pháp nhiếp địch","Cấp_tương_đương":70},{"Tên":"Tâm Tố Tư Mệnh","Thực_lực_nguyên_tác":"Chạm tới Quyền bính mê mang của Toạ Vong, bóp méo tâm thần","Cấp_tương_đương":98}],"考据":"https://www.chinawriter.com.cn/n1/2023/0824/c404027-40063013.html"},{"Họ_tên":"Phương Bình","Xuất_xứ":"Toàn Cầu Cao Võ","Phẩm_giai":"Tử","意象":"Xích Dương huyết lô, Kim Thân chiến đao và sóng trào Khí huyết cuồn cuộn","Màu_chủ_đề":"#F43F5E","Lối_đánh":"Dũng mãnh cuồng phóng chuyên chọn cường địch đối đầu trực diện, Khí huyết ầm vang như lò lửa, chiến đao đại khai đại hợp phối hợp liên hoàn bạo huyết thuật lật ngược chiến cục.","Câu cửa miệng":"Làm tới luôn, Khí huyết bao đủ!","Số_ngày_hồi":7,"Giai_đoạn":[{"Tên":"Lục phẩm Kim Thân","Thực_lực_nguyên_tác":"Kim Thân thối cốt, bộc phát cao lấy chiến dưỡng chiến","Cấp_tương_đương":52},{"Tên":"Cửu Phẩm Tuyệt Điền","Thực_lực_nguyên_tác":"Bản nguyên đại đạo sơ triển, quét ngang cường địch Địa Quật","Cấp_tương_đương":88},{"Tên":"Nhân Hoàng Cảnh","Thực_lực_nguyên_tác":"Phá diệt chư địch, trấn áp tuyệt điền lưỡng giới","Cấp_tương_đương":108}],"考据":"https://zh.moegirl.org.cn/%E5%85%A8%E7%90%83%E9%AB%98%E6%AD%A6"},{"Họ_tên":"Trần Bình An","Xuất_xứ":"Kiếm Lai","Phẩm_giai":"Tử","意象":"Trúc thanh kiếm hạp, Dưỡng Kiếm Hồ cùng quyền ý thuần túy võ phu","Màu_chủ_đề":"#0F766E","Lối_đánh":"Từng bước vững chắc cẩn mật chu toàn, trước dùng quyền cương thuần túy võ phu áp sát quần thảo thăm dò thực hư, sau phóng bản mệnh phi kiếm một kiếm định đoạt.","Câu cửa miệng":"Gặp chuyện không quyết, có thể hỏi gió xuân cùng kiếm của ta.","Số_ngày_hồi":7,"Giai_đoạn":[{"Tên":"Viễn Du Võ Phu","Thực_lực_nguyên_tác":"Thuần túy võ phu trung cảnh, thể phách kiên cường","Cấp_tương_đương":38},{"Tên":"Ngọc Bộc Kiếm Tu","Thực_lực_nguyên_tác":"Phi kiếm kiếm khí sắc bén, quyền kiếm song tuyệt","Cấp_tương_đương":82},{"Tên":"Thập Tứ Cảnh Kiếm Đạo","Thực_lực_nguyên_tác":"Cực đỉnh kiếm đạo nhân gian, trấn áp một châu","Cấp_tương_đương":115}],"考据":"https://zh.moegirl.org.cn/%E5%89%91%E6%9D%A5"},{"Họ_tên":"Hứa Thất An","Xuất_xứ":"Đại Phụng Đả Canh Nhân","Phẩm_giai":"Hồng","意象":"Đả canh lưu đồng, Thái Bình Đoạn Quy đao cùng võ phu khí cơ","Màu_chủ_đề":"#A16207","Lối_đánh":"Dũng mãnh nghênh chiến không lùi nửa bước, đồng bì thiết cốt đỡ thẳng ám toán, thấu suốt sơ hở liền cầm Thái Bình đao chém đứt trói buộc lĩnh vực, một đao phân thắng phụ.","Câu cửa miệng":"Nhát đao này, thay ngươi chém đứt mọi thứ lòe loẹt.","Số_ngày_hồi":8,"Giai_đoạn":[{"Tên":"Đả Canh Nhân Đồng La","Thực_lực_nguyên_tác":"Võ phu luyện tinh đồng bì, cơ trí thiện cận chiến","Cấp_tương_đương":34},{"Tên":"Tứ Phẩm Ý Cảnh","Thực_lực_nguyên_tác":"Thái Bình đao tại thủ, Thiên Địa Nhất Đao Trảm phá địch","Cấp_tương_đương":78},{"Tên":"Siêu Phẩm Võ Thần","Thực_lực_nguyên_tác":"Cực cảnh võ đạo Đại Phụng, vạn pháp khó xâm","Cấp_tương_đương":118}],"考据":"https://zh.wikipedia.org/zh-cn/%E5%A4%A7%E5%A5%89%E6%89%93%E6%9B%B4%E4%BA%BA"},{"Họ_tên":"Mục Trần","Xuất_xứ":"Đại Chúa Tể","Phẩm_giai":"Hồng","意象":"Phù Đồ tinh tử, hắc bạch linh trận cùng Nhất Khí Hoá Tam Thanh","Màu_chủ_đề":"#6C63FF","Lối_đánh":"Ra tay trước tức thì bố trí linh trận cao giai phong toả đường lui, gọi Phù Đồ Tháp trấn áp thế công, hoá thân Nhất Khí Hoá Tam Thanh hợp kích, lấy nhiều đánh ít nghiền ép.","Câu cửa miệng":"Trận khởi tháp giáng, ngươi đã không còn đường lui.","Số_ngày_hồi":9,"Giai_đoạn":[{"Tên":"Chí Tôn Cảnh","Thực_lực_nguyên_tác":"Ngưng Chí Tôn Pháp Thân, kiêm tu linh trận cao giai","Cấp_tương_đương":62},{"Tên":"Địa Chí Tôn Đại Viên Mãn","Thực_lực_nguyên_tác":"Phù Đồ cổ tháp cùng hoá thân Tam Thanh đồng loạt xuất hiện","Cấp_tương_đương":96},{"Tên":"Thương Khung Chúa Tể","Thực_lực_nguyên_tác":"Thương Khung Bảng lưu chân danh hoàn chỉnh, chưởng quản Đại Thiên","Cấp_tương_đương":122}],"考据":"https://zh.moegirl.org.cn/%E5%A4%A7%E4%B8%BB%E5%AE%B0"},{"Họ_tên":"Lâm Động","Xuất_xứ":"Vũ Động Càn Khôn","Phẩm_giai":"Hồng","意象":"Tổ phù huyền thanh, Đại Hoang Cự Chỉ cùng lốc xoáy hắc động thôn phệ","Màu_chủ_đề":"#2A9D8F","Lối_đánh":"Càng đánh càng hăng ngập tràn áp bức, dùng Thôn Phệ Tổ Phù cá voi nuốt trọn năng lượng hồn kỹ của địch, lôi đình luyện thể lao thẳng, Đại Hoang Tù Thiên Chỉ một đòn định đoạt.","Câu cửa miệng":"Thế công của ngươi, vừa vặn cho tổ phù của ta ăn no.","Số_ngày_hồi":9,"Giai_đoạn":[{"Tên":"Tạo Hoá Cảnh Đại Thành","Thực_lực_nguyên_tác":"Đại Hoang Tù Thiên Chỉ uy chấn vương triều, Thạch Phù hộ thân","Cấp_tương_đương":50},{"Tên":"Luân Hồi Cảnh Tổ Phù","Thực_lực_nguyên_tác":"Nắm giữ song tổ phù Thôn Phệ Lôi Đình, vượt giai sát địch","Cấp_tương_đương":95},{"Tên":"Võ Tổ Cảnh","Thực_lực_nguyên_tác":"Bình định Dị Ma, xếp vào tuyệt điền Đại Thiên","Cấp_tương_đương":120}],"考据":"https://zh.wikipedia.org/zh-cn/%E6%AD%A6%E5%8A%A8%E4%B9%BE%E5%9D%A4"},{"Họ_tên":"Bạch Tiểu Thuần","Xuất_xứ":"Nhất Niệm Vĩnh Hằng","Phẩm_giai":"Hồng","意象":"Linh khê thương thúy, quy văn huyền oa cùng Vĩnh Dạ Hắc Tán","Màu_chủ_đề":"#52B788","Lối_đánh":"Miệng kêu sợ chết thực chất chồng đầy giáp dày, trước giương Vĩnh Dạ Tán cùng Quy Văn Oa kéo phòng ngự chạm nóc, trở tay Hàn Môn dưỡng Niệm Băng Phong oanh kích liên hoàn.","Câu cửa miệng":"Ta tiếc mạng nhất, cho nên ngươi gục xuống trước đi!","Số_ngày_hồi":8,"Giai_đoạn":[{"Tên":"Kết Đan Linh Khê","Thực_lực_nguyên_tác":"Pháp bảo luyện linh thành đống, nhục thân phòng thủ cao khó giết","Cấp_tương_đương":48},{"Tên":"Bán Thần Thông Thiên","Thực_lực_nguyên_tác":"Vĩnh Dạ Tán áp trận, Hàn Môn dưỡng niệm khống chế toàn trường","Cấp_tương_đương":95},{"Tên":"Thái Cổ Thiên Tôn","Thực_lực_nguyên_tác":"Nhất niệm khống vĩnh hằng, uy năng nhục thân tuyệt thế","Cấp_tương_đương":124}],"考据":"https://www.chinawriter.com.cn/n1/2022/1027/c404027-32552932.html"},{"Họ_tên":"Lâm Lôi · Baruch","Xuất_xứ":"Bàn Long","Phẩm_giai":"Hồng","意象":"Bàn Long hải lam, vảy rồng thanh hắc cùng huyền ảo dung hợp tứ hệ","Màu_chủ_đề":"#1B4965","Lối_đánh":"Vững vàng quả quyết, khởi đầu trực tiếp biến thân Long Huyết kháng cứng thế công, trọng kiếm bọc lấy huyền ảo dung hợp địa phong hỏa thuỷ phá giáp, kiêm quản khống trường trọng lực.","Câu cửa miệng":"Khi long huyết sôi trào, chính là lúc phá cục.","Số_ngày_hồi":10,"Giai_đoạn":[{"Tên":"Thánh Vực Long Huyết","Thực_lực_nguyên_tác":"Biến thân Long Huyết Chiến Sĩ, lĩnh ngộ huyền ảo trọng lực","Cấp_tương_đương":65},{"Tên":"Thượng Vị Thần Đại Viên Mãn","Thực_lực_nguyên_tác":"Tứ hệ linh hồn biến dị dung hợp, công thủ vô song","Cấp_tương_đương":108},{"Tên":"Hồng Mông Chưởng Khống Giả","Thực_lực_nguyên_tác":"Siêu thoát vũ trụ vị diện, chưởng quản Hồng Mông","Cấp_tương_đương":148}],"考据":"https://zh.moegirl.org.cn/%E7%9B%98%E9%BE%99"},{"Họ_tên":"Tiêu Viêm","Xuất_xứ":"Đấu Phá Thương Khung","Phẩm_giai":"Kim","意象":"Thanh Liên viêm cam, Huyền Trọng hắc xích cùng dị hỏa liên lộng lẫy","Màu_chủ_đề":"#E85D04","Lối_đánh":"Dũng cảm trọng tình, trước dùng Huyền Trọng Xích cận thân áp bức thăm dò, tích thế nhào nặn dị hỏa hoá thành Phật Nộ Hỏa Liên, một đòn thiêu rụi phòng tuyến cường địch.","Câu cửa miệng":"Đừng khinh thiếu niên nghèo, nếm thử đoá hỏa liên này đi!","Số_ngày_hồi":12,"Giai_đoạn":[{"Tên":"Đấu Hoàng Kỳ","Thực_lực_nguyên_tác":"Nắm giữ song hỏa Thanh Liên Vẫn Lạc, vượt giai Đấu Tông","Cấp_tương_đương":75},{"Tên":"Đấu Tôn Đỉnh Phong","Thực_lực_nguyên_tác":"Nhiều hỏa dung liên, quét ngang chư cường Trung Châu","Cấp_tương_đương":98},{"Tên":"Viêm Đế · Đấu Đế","Thực_lực_nguyên_tác":"Đế Viêm thiêu trời, tuyệt điền Đấu Khí Đại Lục","Cấp_tương_đương":125}],"考据":"https://zh.wikipedia.org/zh-cn/%E6%96%97%E7%A0%B4%E8%8B%8D%E7%A9%B9"},{"Họ_tên":"Hàn Lập","Xuất_xứ":"Phàm nhân tu tiên truyện","Phẩm_giai":"Kim","意象":"Thanh trúc huyền lục, Tịch Tà Thần Lôi cùng phong lôi song sí","Màu_chủ_đề":"#15803D","Lối_đánh":"Cực độ cẩn thận quyết không khinh suất, trước dùng Đại Diễn thần thức bày trận mai phục, Thanh Trúc Phong Vân kiếm trận mang theo thần lôi vây sát, Cục diện bất lợi lập tức độn thoát.","Câu cửa miệng":"Đạo hữu dừng bước, tại hạ bày trước cái kiếm trận.","Số_ngày_hồi":13,"Giai_đoạn":[{"Tên":"Nguyên Anh Hậu Kỳ","Thực_lực_nguyên_tác":"Đại Canh kiếm trận phối Phong Lôi Sí, đệ nhất Nhân giới","Cấp_tương_đương":82},{"Tên":"Đại Thừa Tu Sĩ","Thực_lực_nguyên_tác":"Tuyệt điền Linh giới, pháp bảo thần thức đứng đầu cùng giai","Cấp_tương_đương":106},{"Tên":"Thời Gian Đạo Tổ","Thực_lực_nguyên_tác":"Nắm giữ áo nghĩa thời gian, tồn tại chí cao của Tiên giới","Cấp_tương_đương":135}],"考据":"https://zh.wikipedia.org/zh-tw/%E5%87%A1%E4%BA%BA%E4%BF%AE%E4%BB%99%E4%BC%A0"},{"Họ_tên":"Tần Vũ","Xuất_xứ":"Tinh Thần Biến","Phẩm_giai":"Kim","意象":"Tinh thần chàm thẫm, lưu tinh phá không cùng hắc động ám tinh","Màu_chủ_đề":"#3A56D4","Lối_đánh":"Thân pháp phiêu hốt Quỷ Mị, mượn Phá Thiên Đồ cực tốc né tránh luồn lách tránh thực kích hư, dùng lực lượng tinh thần ngưng tụ ám tinh oanh sát đồng thời hộ vệ đường lui","Câu cửa miệng":"Tinh thần lưu chuyển, ngươi ngay cả tàn ảnh của ta cũng không chạm tới được","Số_ngày_hồi":14,"Giai_đoạn":[{"Tên":"Độ Kiếp Tán Tiên","Thực_lực_nguyên_tác":"Ngoại công tinh vân đại thành, cực tốc vượt giai trảm địch","Cấp_tương_đương":78},{"Tên":"Thượng Bộ Thiên Thần","Thực_lực_nguyên_tác":"Thần giới cường tuyệt, nắm giữ hình thức ban đầu của vũ trụ mới","Cấp_tương_đương":112},{"Tên":"Hồng Mông Chưởng Khống Giả","Thực_lực_nguyên_tác":"Từ khi thành Tần Mông vũ trụ, sánh vai cùng Hồng Mông","Cấp_tương_đương":148}],"考据":"https://zh.wikipedia.org/zh-cn/%E6%98%9F%E8%BE%B0%E5%8F%98"},{"Họ_tên":"Tần Mục","Xuất_xứ":"Mục Thần Ký","Phẩm_giai":"Kim","意象":"Bá thể tím thẫm, Vô Ưu kiếm hoàn cùng nguyên từ thần thông","Màu_chủ_đề":"#9D4EDD","Lối_đánh":"Tư duy linh hoạt giỏi phá vỡ quy chuẩn, dùng Kiếp Kiếm cùng Vạn Pháp Dung Lô tháo gỡ trận pháp hồn kỹ của địch, lâm trận mượn thế đổi thuật phản chế cường địch","Câu cửa miệng":"Chiêu này của ngươi không tệ, chớp mắt sau là của ta rồi","Số_ngày_hồi":14,"Giai_đoạn":[{"Tên":"Thần Kiều Khai Hoàng Kiếm","Thực_lực_nguyên_tác":"Kiếm hoàn bách biến, thần thông vô địch cùng giai","Cấp_tương_đương":68},{"Tên":"Mục Thiên Tôn","Thực_lực_nguyên_tác":"Khôi thủ biến pháp Duyên Khang, bố cục chống chư vị Thiên Tôn","Cấp_tương_đương":106},{"Tên":"Hỗn Độn Đạo Cảnh","Thực_lực_nguyên_tác":"Sáng lập Hỗn Nguyên đại đạo, bình định tai kiếp chung cực","Cấp_tương_đương":138}],"考据":"https://zh.moegirl.org.cn/%E7%A7%A6%E7%89%A7"},{"Họ_tên":"Kỷ Ninh","Xuất_xứ":"Mãng Hoang Kỷ","Phẩm_giai":"Kim","意象":"Bắc Minh sương thanh, thuỷ hỏa kiếm liên cùng tam xích kiếm vực","Màu_chủ_đề":"#0096C7","Lối_đánh":"Lẫm liệt quả quyết dũng cảm tiến tới, thuỷ hỏa kiếm liên quanh thân công thủ nhất thể, sau khi mở tam xích kiếm vực liền vung kiếm liên trảm phá tan mọi phòng ngự hoa mỹ","Câu cửa miệng":"Trong vòng ba thước, kiếm quang đi tới không ai sống sót","Số_ngày_hồi":15,"Giai_đoạn":[{"Tên":"Phản Hư Kiếm Tiên","Thực_lực_nguyên_tác":"Thuỷ hỏa liên hoa kiếm ý thành, kỳ tài Tam giới","Cấp_tương_đương":76},{"Tên":"Tứ Bộ Đạo Quân","Thực_lực_nguyên_tác":"Chung cực kiếm đạo sơ thành, tung hoành Hỗn Độn","Cấp_tương_đương":115},{"Tên":"Hỗn Độn Chí Tôn","Thực_lực_nguyên_tác":"Nắm giữ chung cực kiếm đạo, đứng trên đỉnh Hỗn Độn","Cấp_tương_đương":145}],"考据":"https://zh.wikipedia.org/zh-cn/%E8%8E%BD%E8%8D%92%E7%BA%AA"},{"Họ_tên":"Diệp Phàm","Xuất_xứ":"Già Thiên","Phẩm_giai":"Thải","意象":"Thánh thể dát vàng, Vạn Vật Mẫu Khí Đỉnh cùng Lục Đạo quyền quang","Màu_chủ_đề":"#F4B400","Lối_đánh":"Khí thôn vạn dặm cương mãnh vô song, Hành Tự Bí cực tốc cướp công, Giả Tự Bí gượng chống thương thế, Lục Đạo Luân Hồi Quyền oanh kích nghiền nát mọi áp chế","Câu cửa miệng":"Ta là Thiên Đế, sẽ trấn áp hết thảy kẻ địch thế gian!","Số_ngày_hồi":18,"Giai_đoạn":[{"Tên":"Tứ Cực bí cảnh","Thực_lực_nguyên_tác":"Hình thức ban đầu của Hoang Cổ thánh thể đại thành, nhục thân càn quét","Cấp_tương_đương":60},{"Tên":"Thánh Nhân Vương","Thực_lực_nguyên_tác":"Cùng tu Cửu Bí, huyết khí quán tinh hà","Cấp_tương_đương":98},{"Tên":"Diệp Thiên Đế · Hồng Trần Tiên","Thực_lực_nguyên_tác":"Chín đời thành tiên, bình định bạo loạn cấm khu","Cấp_tương_đương":150}],"考据":"https://zh.moegirl.org.cn/%E9%81%AE%E5%A4%A9"},{"Họ_tên":"Thạch Hạo","Xuất_xứ":"Thế Giới Hoàn Mỹ","Phẩm_giai":"Thải","意象":"Hoang cổ ánh vàng rực rỡ, Côn Bằng lôi dực cùng Đại La cổ kiếm","Màu_chủ_đề":"#FF6B35","Lối_đánh":"Cực kỳ hiếu chiến phong mang lộ rõ, Côn Bằng cực tốc áp sát nối tiếp Lôi Đế bảo thuật oanh lôi, Đại La kiếm ý phối hợp Liễu Thần pháp tắm máu tử chiến không lùi","Câu cửa miệng":"Ai dám xưng vô địch? Kẻ nào dám bảo bất bại!","Số_ngày_hồi":20,"Giai_đoạn":[{"Tên":"Thần Hỏa Tôn Giả","Thực_lực_nguyên_tác":"Thập Hung bảo thuật hộ thân, quét ngang thiên kiêu hạ giới","Cấp_tương_đương":65},{"Tên":"Chí Tôn Cảnh","Thực_lực_nguyên_tác":"Lấy thân làm chủng, huyết chiến chư cường biên hoang","Cấp_tương_đương":105},{"Tên":"Hoang Thiên Đế · Tiên Đế","Thực_lực_nguyên_tác":"Độc đoán vạn cổ, khai thiên tịch địa Tiên Đế cảnh","Cấp_tương_đương":150}],"考据":"https://zh.moegirl.org.cn/%E5%AE%8C%E7%BE%8E%E4%B8%96%E7%95%8C(%E5%B0%8F%E8%AF%B4)"},{"Họ_tên":"La Phong","Xuất_xứ":"Thôn Phệ Tinh Không","Phẩm_giai":"Thải","意象":"Tinh hải xanh thẳm, Diễn Thần ngân binh cùng Tinh Thần cổ tháp","Màu_chủ_đề":"#1E3A8A","Lối_đánh":"Điềm tĩnh chuẩn xác như Chiến Thần, trước dùng niệm lực ngự sử Diễn Thần Binh khống chế toàn sân từ xa để xuyên sát, cận chiến chuyển Huyết Ảnh đao pháp bộc phát thuấn sát định cục","Câu cửa miệng":"Đã vào tuyệt cảnh, thì giết ra một con đường sống","Số_ngày_hồi":19,"Giai_đoạn":[{"Tên":"Đao khách cấp Vũ trụ","Thực_lực_nguyên_tác":"Phân thân Kim Giác Cự Thú, Độn Thiên Thoa vượt giai chiến","Cấp_tương_đương":72},{"Tên":"Giới Chủ đỉnh phong","Thực_lực_nguyên_tác":"Huyết Lạc mười tinh gia trì, nghịch phạt tồn tại bất hủ","Cấp_tương_đương":102},{"Tên":"Hồn Nguyên Lãnh Chúa","Thực_lực_nguyên_tác":"Cầm Tinh Thần Tháp, uy chấn Khởi Nguyên đại lục cùng Hồn Nguyên","Cấp_tương_đương":150}],"考据":"https://zh.wikipedia.org/zh-cn/%E5%90%9E%E5%99%AC%E6%98%9F%E7%A9%BA"},{"Họ_tên":"Klein Moretti","Xuất_xứ":"Quỷ Bí Chi Chủ","Phẩm_giai":"Thải","意象":"Sương xám đỏ thẫm, mũ phớt tinh linh cùng tơ rối bí ngẫu","Màu_chủ_đề":"#9D174D","Lối_đánh":"Tao nhã kiềm chế nhưng quỷ quyệt khó lường, người giấy thế thân tránh đòn tất sát, linh tuyến bí ngẫu âm thầm khống chế toàn trường, mượn chiêu lạ từ khe hở lịch sử trêu đùa cường địch","Câu cửa miệng":"Tán tụng Kẻ Khờ, buổi diễn này đã hạ màn","Số_ngày_hồi":20,"Giai_đoạn":[{"Tên":"Không Diện Nhân · Sparrow","Thực_lực_nguyên_tác":"Thứ tự sáu Không Diện Nhân, phối Đói Khát Cựa Quậy","Cấp_tương_đương":60},{"Tên":"Quỷ Bí Thị Giả","Thực_lực_nguyên_tác":"Thứ tự một Thiên sứ, nắm giữ vương quốc bí ngẫu cùng Ghép Nối","Cấp_tương_đương":110},{"Tên":"Quỷ Bí Chi Chủ","Thực_lực_nguyên_tác":"Nắm giữ Nguyên Bảo cùng Quyền bính Cựu Nhật của ba đường tắt","Cấp_tương_đương":150}],"考据":"https://zh.moegirl.org.cn/%E5%85%8B%E8%8E%B1%E6%81%A9%C2%B7%E8%8E%AB%E9%9B%B7%E8%92%82"},{"Họ_tên":"Vương Lâm","Xuất_xứ":"Tiên Nghịch","Phẩm_giai":"Thải","意象":"Nghịch tiên sương bạc, Cổ Thần tinh điểm cùng mưa đen trắng nhân quả","Màu_chủ_đề":"#94A3B8","Lối_đánh":"Lạnh lùng dứt khoát không bao giờ nương tay, Cực Cảnh thần thức ra tay trước khiếp hồn, nhục thân Cổ Thần đối kháng trực diện đòn nặng, ý cảnh sinh tử nhân quả từng bước tuyệt sát","Câu cửa miệng":"Thuận vi phàm, nghịch tắc tiên, kẻ nào dám cản!","Số_ngày_hồi":21,"Giai_đoạn":[{"Tên":"Hoá Thần Cực Cảnh","Thực_lực_nguyên_tác":"Cực Cảnh thần thức vô địch cùng giai, sát phạt quyết đoán","Cấp_tương_đương":74},{"Tên":"Toái Niết Cổ Thần","Thực_lực_nguyên_tác":"Cổ Thần tinh điểm đại thành, quét ngang trong ngoài giới","Cấp_tương_đương":108},{"Tên":"Đạp Thiên Cảnh","Thực_lực_nguyên_tác":"Một bước đạp thiên, nắm giữ chân ý sinh tử nhân quả","Cấp_tương_đương":150}],"考据":"https://zh.wikipedia.org/zh-cn/%E4%BB%99%E9%80%86?oldformat=true"}];

/* 金手指 · 外挂变量结构的共用部分（纯函数，不碰宿主；ADR 0008）
 * 每个金手指脚本用 mvu_zod 的 registerMvuSchema 登记一份自己的结构，只管 stat_data.金手指。斗罗ZOD 一个字不改。
 * 原理与 源码/叙事核心/结构.js 完全相同：
 *   - 输出 = 当前变量（命令套上之前那份）＋ 解析过的 金手指
 *   - 金手指.类型 不是本金手指时原样交回，什么都不认领；主线命令、叙事核心命令都不受影响
 *   - 仅在命令确实改了 金手指 时认领，不抢占斗罗ZOD 或叙事核心的命令
 */
const gfIsPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

/** 登记给 registerMvuSchema 的整份结构。gfSchema 是本金手指 stat_data.金手指 的 zod 结构 */
function gfRootSchema(z, gfType, gfSchema, live, isDestroyed) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = gfIsPlainObj(now) ? now : {};
    if (typeof isDestroyed === 'function' && isDestroyed()) return { ...base };
    const g = gfIsPlainObj(input) && gfIsPlainObj(input.Bàn_Tay_Vàng) ? input.Bàn_Tay_Vàng : null;
    if (!g || g.Loại !== gfType) return { ...base };
    if (gfIsPlainObj(now) && (g === now.Bàn_Tay_Vàng || JSON.stringify(g) === JSON.stringify(now.Bàn_Tay_Vàng))) return { ...base };
    const r = gfSchema.safeParse(g);
    return r.success ? { ...base, Bàn_Tay_Vàng: r.data } : { ...base };
  });
}

/** 一轮变量更新结束后的把关：类型不能被改走或删掉；本金手指那一块再整理一遍。
 *  externalRepair=true 时放行玩家/故事神谕手动修档（不做撤回，仅按结构重算派生字段）。
 *  返回 null 表示不用动；否则返回 { value: 新的 金手指, note: 说明 } */
function guardGf(gfType, gfSchema, after, before, opts) {
  const externalRepair = !!(opts && opts.externalRepair);
  const was = gfIsPlainObj(before) && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === gfType;
  const cur = gfIsPlainObj(after) && gfIsPlainObj(after.Bàn_Tay_Vàng) ? after.Bàn_Tay_Vàng : null;
  const is = !!cur && cur.Loại === gfType;
  if (!externalRepair && was && !is) {
    return {
      value: JSON.parse(JSON.stringify(before.Bàn_Tay_Vàng)),
      note: cur ? `Bàn Tay Vàng.Loại đã được đổi thành "${cur.Loại}”, đã thu hồi` : 'Bàn Tay Vàng bị xoá, đã thu hồi',
    };
  }
  if (!is) return null;
  const clean = gfDropHoles(cur);
  const r = gfSchema.safeParse(clean);
  if (!r.success) return (!externalRepair && was) ? { value: JSON.parse(JSON.stringify(before.Bàn_Tay_Vàng)), note: 'Bàn Tay Vàng bị lỗi, đã hoàn tác về trước lượt này' } : null;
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
    Tên: K.str('Phần thưởng chưa rõ', 40),
    Phẩm_giai: K.pickNull(GF_REWARD_TIERS, null),
    Nguồn: K.pick(GF_REWARD_SOURCES, 'Nhiệm_vụ'),
    Xuất_xứ: K.str('斗罗', 80),
    Phân_loại: K.pre((v) => (typeof v === 'string' && v.trim() ? K.clipStr(v.trim(), 12) : undefined), z.string().optional()).catch(undefined),
    Số_lượng: K.pre((v) => {
      const n = Number(v);
      return Number.isFinite(n) && Math.round(n) > 1 ? Math.min(9999, Math.round(n)) : undefined;
    }, z.number().optional()).catch(undefined),
    Ghi_chú: K.str('', 480),
    Hạn_chế: K.pre((v) => (typeof v === 'string' && v.trim() ? K.clipStr(v.trim(), 120) : undefined), z.string().optional()).catch(undefined),
    Điểm_giá_đặc_biệt: K.pre((v) => {
      const n = Number(v);
      return Number.isFinite(n) && Math.round(n) >= 0 ? Math.round(n) : undefined;
    }, z.number().optional()).catch(undefined),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
    Trạng_thái: K.pick(['Chờ_nhập', 'đã nhập'], 'Chờ_nhập'),
    Từ_điều: K.pre((v) => (gfIsPlainObj(v) ? v : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    const o = { ...r };
    if (!o.Từ_điều) delete o.Từ_điều;
    if (!o.Phân_loại) delete o.Phân_loại;
    if (!o.Hạn_chế) delete o.Hạn_chế;
    if (o.Điểm_giá_đặc_biệt == null) delete o.Điểm_giá_đặc_biệt;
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
    Tên: K.str('', 40),
    Điểm_rơi: K.pick(GF_DROP_TARGETS, 'khác'),
    Ngày: K.str('', 24),
  });
  return {
    Loại: z.literal(gfType).catch(gfType),
    Biết_khí_vận: K.bool(seesLuck),
    Nhắc_nhở: K.str('', 600),
    Khẩu_khí: toneSchema,
    Nhiệm_vụ: K.list(taskSchema, 8),
    Chờ_nhập: K.list(gfRewardSchema(z, K), 999),
    Sổ_đã_nhập: K.headList(logSchema, 50),
    Tóm_tắt_nhập_thẳng: K.strList(120, 48),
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

/** 从 stat 读取主角修为参考阶数（由 3.0.0 常态战力反推，供奖池 1–5 强度段匹配） */
function gfHeroEq(stat) {
  const h = stat && stat.Nhân_vật_chính;
  if (!h || typeof h !== 'object') return 1;
  if (h.Chiến_lực && typeof h.Chiến_lực === 'object' && Number.isFinite(h.Chiến_lực.Thường_thái) && typeof realmLvOfPower === 'function') {
    return Math.max(1, Math.round(realmLvOfPower(h.Chiến_lực.Thường_thái)));
  }
  return Number.isFinite(h.Cấp_hồn_lực) ? Math.max(1, h.Cấp_hồn_lực) : 1;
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

/** 判断本轮是否发生了宗门换代（宗门.传承记录.代数 递增，或外部传入 heir 标记） */
function gfIsHeirHandoff(after, before, opts) {
  if (opts && opts.heir) return true;
  const prevGen = Number(before && before.Tông_môn && before.Tông_môn.Ghi_chép_truyền_thừa && before.Tông_môn.Ghi_chép_truyền_thừa.Số_đời) || 0;
  const curGen = Number(after && after.Tông_môn && after.Tông_môn.Ghi_chép_truyền_thừa && after.Tông_môn.Ghi_chép_truyền_thừa.Số_đời) || 0;
  return curGen > prevGen && curGen >= 2;
}

/** 从奖品说明或名称中解析货币金额与币种（同时支持阿拉伯数字与中文数字，如“三千金魂币”“五百枚金魂币”“两万联邦币”） */
function gfParseWalletAmount(text) {
  const src = String(text || '');
  const m = /((?:\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?(?:\s*(?:[万亿]|vạn|nghìn|ngàn|triệu|ức))?(?:\s*\d+)?)|[零〇一二两三四五六七八九十百千万亿]+)\s*(?:枚|个|块|张|đồng(?= ))?\s*(金魂币|银魂币|铜魂币|联邦币|斗罗币|星罗币|龙马币|斗灵币|[Kk]im hồn tệ|[Nn]gân hồn tệ|[Đđ]ồng hồn tệ|[Đđ]ồng liên bang|Đấu La tệ|Tinh La tệ|Long Mã tệ|Đấu Linh tệ)/u.exec(src);
  if (!m) return null;
  const rawAmt = m[1].replace(/\s+/gu, '');
  const val = typeof parseAmount === 'function' ? parseAmount(rawAmt) : Number(rawAmt);
  if (!Number.isFinite(val) || val <= 0) return null;
  return { val: Math.round(val), coin: m[2][0].toUpperCase() + m[2].slice(1) };
}

/** 追加一条待入账（上限 999 条；接近/触达上限时发出显式提醒不静默丢件；同名同落点的行囊/钱包可堆叠合并数量，按 B7 修正落点） */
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
  if (list.length > 999) {
    const dropped = list.slice(0, list.length - 999);
    const firstDrop = dropped[0] && dropped[0].Tên ? `「${dropped[0].Tên}」 cùng các mục khác, tổng ${dropped.length} mục` : `${dropped.length} mục`;
    const msg = `Chờ nhập vượt mức trần 999 mục, những mục cũ nhất (${firstDrop}) đã bị đẩy ra, hãy sớm kết toán, quy đổi hoặc bỏ bớt phần thưởng thừa.`;
    try { if (typeof console !== 'undefined' && console.warn) console.warn('[Bàn Tay Vàng Đấu La]', msg); } catch (_) { /* ignore */ }
    G.Nhắc_nhở = msg.slice(0, 600);
    G.Chờ_nhập = list.slice(-999);
  } else {
    if (list.length >= 950) {
      const msg = `Chờ nhập đã có ${list.length}/999 mục, sắp tới mức trần; hãy kết toán, quy đổi điểm hoặc bỏ mục cũ để khỏi bị đẩy mất phần thưởng cũ.`;
      try { if (typeof console !== 'undefined' && console.warn) console.warn('[Bàn Tay Vàng Đấu La]', msg); } catch (_) { /* ignore */ }
      if (!G.Nhắc_nhở) G.Nhắc_nhở = msg.slice(0, 600);
    }
    G.Chờ_nhập = list;
  }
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
          Ghi_chú: r.Ghi_chú || `${r.Xuất_xứ && r.Xuất_xứ !== '斗罗' ? `Xuyên giới (${r.Xuất_xứ}) · ` : ''}phần thưởng giai ${r.Phẩm_giai || ''}`,
          ...(r.Phẩm_giai ? { Phẩm_cấp: `${r.Phẩm_giai}` } : {}),
        };
      }
    } else if (drop === 'Ví_tiền') {
      if (!gfIsPlainObj(stat.Ví_tiền)) stat.Ví_tiền = {};
      const coin = (part === 'Đấu La 3' || part === 'Đấu La 4') ? 'Đồng liên bang' : 'Kim hồn tệ';
      const mult = (part === 'Đấu La 3' || part === 'Đấu La 4') ? 50 : 1;
      const parsedCoin = gfParseWalletAmount(String(r.Ghi_chú || '') + ' ' + String(r.Tên || ''));
      const unitVal = parsedCoin
        ? parsedCoin.val
        : (GF_WALLET_TIER_VAL[r.Phẩm_giai] || 200) * mult;
      const curCoin = parsedCoin ? parsedCoin.coin : coin;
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

/** 轻量对账：AI 将确定性落点（行囊/钱包/功法）标为“已入账”时，核对当轮主线容器确实有新增或变动，防漏写主线补丁导致奖励凭空蒸发 */
function gfHasMainlineDelivery(drop, after, before) {
  if (!gfIsPlainObj(before) || !gfIsPlainObj(after)) return true;
  if (drop === 'Hành_trang') {
    const bBag = gfIsPlainObj(before.Hành_trang) ? before.Hành_trang : {};
    const aBag = gfIsPlainObj(after.Hành_trang) ? after.Hành_trang : {};
    for (const [k, v] of Object.entries(aBag)) {
      if (!gfIsPlainObj(v)) continue;
      if (!(k in bBag)) return true;
      const prevQ = Math.max(0, Number(bBag[k] && bBag[k].Số_lượng) || 0);
      const curQ = Math.max(0, Number(v.Số_lượng) || 0);
      if (curQ > prevQ) return true;
    }
    const bGear = before.Nhân_vật_chính && before.Nhân_vật_chính.Trang_bị;
    const aGear = after.Nhân_vật_chính && after.Nhân_vật_chính.Trang_bị;
    if (JSON.stringify(aGear || {}) !== JSON.stringify(bGear || {})) return true;
    return false;
  }
  if (drop === 'Ví_tiền') {
    return JSON.stringify(after.Ví_tiền || {}) !== JSON.stringify(before.Ví_tiền || {});
  }
  if (drop === 'Công_pháp') {
    const bArts = (before.Nhân_vật_chính && before.Nhân_vật_chính.Công_pháp) || {};
    const aArts = (after.Nhân_vật_chính && after.Nhân_vật_chính.Công_pháp) || {};
    if (JSON.stringify(aArts) !== JSON.stringify(bArts)) return true;
    const bSelf = (before.Nhân_vật_chính && before.Nhân_vật_chính.Hồn_kỹ_tự_sáng) || {};
    const aSelf = (after.Nhân_vật_chính && after.Nhân_vật_chính.Hồn_kỹ_tự_sáng) || {};
    return JSON.stringify(aSelf) !== JSON.stringify(bSelf);
  }
  return true;
}

/** 每轮更新后的通用把关（所有金手指在自己的 onUpdated 之前执行）：
 *  - 保护口吻、入账记录不被 AI 篡改（externalRepair=true 时放行玩家手动编辑）
 *  - 任务：进行中上限 3 条（超出不收）；过期还在进行中的改“已失败”
 *  - 待入账：B7 神界/英雄 钱包→行囊；状态“已入账”的条目（含当轮新增直标已入账 B5）对确定性落点做轻量对账后挪入入账记录（最新在前，上限 50）；本轮消费完清空 直入摘要 */
function gfOnUpdatedCommon(gfType, after, before, opts) {
  const G = after && after.Bàn_Tay_Vàng;
  if (!G || G.Loại !== gfType) return;
  const externalRepair = !!(opts && opts.externalRepair);
  const prevG = before && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === gfType ? before.Bàn_Tay_Vàng : null;
  const part = (after.Thời_không && after.Thời_không.Bộ_hiện_tại) || null;
  const todayStr = (after.Thời_không && after.Thời_không.Ngày_thế_giới) || '';
  const todayKey = dateKey(todayStr);

  // 1. 口吻、气运知情与入账记录由玩家面板或脚本写，AI 更新不覆盖（外部修档放行）；上一轮的直入摘要在本轮正文生成后清空
  if (!externalRepair) {
    if (prevG && gfIsPlainObj(prevG.Khẩu_khí)) G.Khẩu_khí = JSON.parse(JSON.stringify(prevG.Khẩu_khí));
    if (prevG && typeof prevG.Biết_khí_vận === 'boolean') G.Biết_khí_vận = prevG.Biết_khí_vận;
  }
  const log = (!externalRepair && prevG && Array.isArray(prevG.Sổ_đã_nhập))
    ? JSON.parse(JSON.stringify(prevG.Sổ_đã_nhập))
    : (Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập.slice() : []);
  G.Tóm_tắt_nhập_thẳng = [];

  // 2. 任务：保留原有进行中 + 新增进行中至多 3 条，超出不收；到期未完成改已失败（外部修档不做裁减）
  if (!externalRepair) {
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
  }

  // 3. 待入账：B7 落点修正 + B5 已入账轻量对账后挪进入账记录
  const pending = [];
  const missed = [];
  for (const r of (Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [])) {
    const fixed = { ...r, Điểm_rơi: gfFixDropTarget(r.Điểm_rơi, part) };
    if (fixed.Trạng_thái === 'đã nhập') {
      if (!externalRepair && (fixed.Điểm_rơi === 'Hành_trang' || fixed.Điểm_rơi === 'Ví_tiền' || fixed.Điểm_rơi === 'Công_pháp') && !gfHasMainlineDelivery(fixed.Điểm_rơi, after, before)) {
        pending.push({ ...fixed, Trạng_thái: 'Chờ_nhập' });
        missed.push(`「${fixed.Tên}」（${fixed.Điểm_rơi}）`);
        continue;
      }
      const label = fixed.Số_lượng > 1 ? `${fixed.Tên}×${fixed.Số_lượng}` : fixed.Tên;
      log.unshift({ Tên: label.slice(0, 24), Điểm_rơi: fixed.Điểm_rơi, Ngày: fixed.Ngày || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G.Chờ_nhập = pending.slice(-999);
  G.Sổ_đã_nhập = log.slice(0, 50);
  if (missed.length) {
    const note = `Đối soát Chờ nhập không đạt: ${missed.slice(0, 4).join('、')} ghi là đã nhập nhưng lượt này không đổi đường dẫn tuyến chính tương ứng, đã giữ lại ở Chờ nhập; hãy viết bản vá tuyến chính rồi mới đổi thành đã nhập.`;
    G.Nhắc_nhở = note.slice(0, 600);
    try { if (typeof console !== 'undefined' && console.warn) console.warn('[Bàn Tay Vàng Đấu La]', note); } catch (_) { /* ignore */ }
  } else if (typeof G.Nhắc_nhở === 'string' && G.Nhắc_nhở.startsWith('Đối soát Chờ nhập không đạt: ')) {
    G.Nhắc_nhở = '';
  }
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
    Ghi_chú: e.Giới_thiệu,
    Điểm_rơi: 'Khí_vận',
    Ngày: today || '',
    Trạng_thái: 'Chờ_nhập',
    Từ_điều: entry,
  };
}

/** 推断奖品大类（供十连/连抽分散类别，避免一发十连全是丹药或全是兵器；凡落点为“功法”一律归入功法大类打散） */
function gfPrizeCategory(x) {
  if (!x) return 'khác';
  if (x.Điểm_rơi === 'Công_pháp') return 'Công_pháp';
  if (x.Phân_loại) return x.Phân_loại;
  const n = String(x.Tên || '') + ' ' + String(x.Ghi_chú || '');
  if (/记忆|心得|手札|体悟|战忆|感悟|[Kk]ý ức|[Tt]âm đắc|[Tt]hủ trát|[Tt]hể ngộ|[Cc]hiến ức|[Cc]ảm ngộ/u.test(n)) return 'Ký ức tu hành';
  if (/丹|汤|丸|散|液|露|酒|面|果|草|芝|莲|参|花|[Đđ]an dược|[Đđ]an\b|[Ll]inh đan|[Tt]hang\b|[Hh]oàn\b|[Tt]ửu|[Tt]iên thảo|[Ll]inh thảo|[Ll]inh quả|[Tt]iên quả|[Ll]inh chi|[Ll]iên hoa|[Nn]hân sâm|[Dd]ược/u.test(n)) return 'Đan dược linh thực';
  if (/功|诀|经|法|术|剑意|呼吸|步|瞳|[Cc]ông pháp|[Tt]âm pháp|[Qq]uyết|[Cc]hân kinh|[Bb]í thuật|[Kk]iếm ý|[Hh]ô hấp|[Bb]ộ pháp|[Tt]hân pháp|[Đđ]ồng thuật/u.test(n)) return 'Công_pháp';
  if (/精血|血脉|骨|髓|魂环|兽魂|[Tt]inh huyết|[Hh]uyết mạch|[Hh]ồn cốt|[Cc]ốt tuỷ|[Cc]ốt tủy|[Hh]ồn hoàn|[Tt]hú hồn/u.test(n) || x.Điểm_rơi === 'Hồn_cốt' || x.Điểm_rơi === 'Hồn_hoàn') return 'Huyết mạch cốt hoàn';
  if (/图|方|卷|谱|阵|[Bb]ản đồ|[Đđ]an phương|[Bb]í quyển|[Qq]uyển trục|[Tt]àn quyển|[Đđ]ồ phổ|[Kk]iếm phổ|[Tt]rận đồ|[Tt]rận pháp|[Bb]ản vẽ/u.test(n)) return 'Bí quyển bản vẽ';
  if (/剑|刀|枪|锤|盾|甲|针|炮|镜|塔|鼎|钟|印|尺|刃|[Kk]iếm|[Đđ]ao|[Tt]rường thương|[Cc]huỳ|[Cc]hùy|[Tt]huẫn|[Kk]hiên|[Cc]hiến giáp|[Hh]ộ giáp|[Pp]háo|[Bb]ảo kính|[Bb]ảo tháp|[Đđ]ỉnh\b|[Cc]hung\b|[Bb]ảo ấn|[Tt]hước|[Ll]ưỡi/u.test(n)) return 'Pháp bảo khí vật';
  return x.Điểm_rơi || 'Kỳ vật';
}

// 功法类落点总出率归一化封顶（ADR 0024）：无论奖池扩充多少门功法，单抽功法总期望占比始终锁定在 ~4.5%–5%（小池单条亦不超过 0.40）
const GF_ART_BASE_WEIGHT = 0.40;
const GF_ART_TARGET_SHARE = 0.048;

/** 收集主角已学功法与当前待入账中的功法名（抽到重名功法时自动改抽同品阶非功法奖品） */
function gfOwnedArtNames(stat) {
  const out = new Set();
  const arts = stat && stat.Nhân_vật_chính && stat.Nhân_vật_chính.Công_pháp;
  if (arts && typeof arts === 'object' && !Array.isArray(arts)) {
    for (const k of Object.keys(arts)) if (k && k.trim()) out.add(k.trim());
  }
  const pend = (stat && stat.Bàn_Tay_Vàng && Array.isArray(stat.Bàn_Tay_Vàng.Chờ_nhập)) ? stat.Bàn_Tay_Vàng.Chờ_nhập : [];
  for (const r of pend) {
    if (r && r.Trạng_thái === 'Chờ_nhập' && r.Điểm_rơi === 'Công_pháp' && r.Tên) out.add(String(r.Tên).trim());
  }
  return out;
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
  // 原版 145 件标了强度段（如 [1,2]），扩充的 3463 件未标强度段（代表全强度段通用，按品阶概率与当前段位折算生效）
  let cand = items.filter((x) => !Array.isArray(x.Bậc_cường_độ) || !x.Bậc_cường_độ.length || x.Bậc_cường_độ.includes(band));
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

  // 过滤主角已学会或已在待入账中的重名功法（自动改抽同品阶非功法/未学奖品）
  const ownedArts = gfOwnedArtNames(stat);
  if (ownedArts.size && cand.length > 1) {
    const filtered = cand.filter((x) => !(x.Điểm_rơi === 'Công_pháp' && ownedArts.has(String(x.Tên || '').trim())));
    if (filtered.length) cand = filtered;
  }

  let picked = null;
  if (cand.length === 1) {
    picked = cand[0];
  } else if (cand.length > 1) {
    if (batch && !batch.drops) batch.drops = new Map();
    const seenSet = seen && typeof seen.has === 'function' ? seen : null;
    const hasArt = cand.some((x) => x.Điểm_rơi === 'Công_pháp');
    const hasCustomWeight = hasArt || !!(seenSet && seenSet.size) || !!batch;
    if (!hasCustomWeight) {
      picked = cand[Math.floor(rand() * cand.length)];
    } else {
      const artCntInCand = hasArt ? cand.reduce((n, x) => n + (x.Điểm_rơi === 'Công_pháp' ? 1 : 0), 0) : 0;
      const nonArtCntInCand = cand.length - artCntInCand;
      const artNormWeight = (artCntInCand > 0 && nonArtCntInCand > 0)
        ? Math.min(GF_ART_BASE_WEIGHT, (GF_ART_TARGET_SHARE * nonArtCntInCand) / ((1 - GF_ART_TARGET_SHARE) * artCntInCand))
        : GF_ART_BASE_WEIGHT;
      let totalW = 0;
      const weights = cand.map((x) => {
        let w = 1;
        if (x.Điểm_rơi === 'Công_pháp') {
          w *= artNormWeight;
          if (batch && batch.drops) {
            const artCnt = batch.drops.get('Công_pháp') || 0;
            if (artCnt >= 2) w *= 0.06;
            else if (artCnt >= 1) w *= 0.22;
          }
        }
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
    // 兜底：若抽中主角已学重名功法且同阶存在非功法奖品，自动改抽同品阶非功法奖品
    if (picked && picked.Điểm_rơi === 'Công_pháp' && ownedArts.has(String(picked.Tên || '').trim())) {
      const nonArts = cand.filter((x) => x.Điểm_rơi !== 'Công_pháp');
      if (nonArts.length) picked = nonArts[Math.floor(rand() * nonArts.length)];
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
    const drop = picked.Điểm_rơi || 'Hành_trang';
    if (batch.names) batch.names.add(picked.Tên);
    if (batch.sources) batch.sources.set(src, (batch.sources.get(src) || 0) + 1);
    if (batch.cats) batch.cats.set(cat, (batch.cats.get(cat) || 0) + 1);
    if (batch.drops) batch.drops.set(drop, (batch.drops.get(drop) || 0) + 1);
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
  if (picked.Phân_loại || picked.Chủng_loại) out.Phân_loại = picked.Phân_loại || picked.Chủng_loại;
  if (picked.Hạn_chế) out.Hạn_chế = picked.Hạn_chế;
  return out;
}

/** 从任务列表中手动删除一条任务（清理卡死或不想做的任务） */
function gfDeleteTask(G, payload = {}) {
  if (!G || !Array.isArray(G.Nhiệm_vụ)) return { ok: false, why: 'Không tìm thấy danh sách nhiệm vụ' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantTitle = typeof payload.Tiêu_đề === 'string' ? payload.Tiêu_đề.trim() : '';
  let hit = -1;
  if (idx >= 0 && idx < G.Nhiệm_vụ.length) {
    const t = G.Nhiệm_vụ[idx];
    if (t && (!wantTitle || t.Tiêu_đề === wantTitle)) hit = idx;
  }
  if (hit < 0 && wantTitle) {
    hit = G.Nhiệm_vụ.findIndex((t) => t && t.Tiêu_đề === wantTitle);
  }
  if (hit < 0) return { ok: false, why: 'Danh sách nhiệm vụ đã thay đổi, vui lòng làm mới rồi thử lại' };
  const [removed] = G.Nhiệm_vụ.splice(hit, 1);
  return { ok: true, Tiêu_đề: (removed && removed.Tiêu_đề) || wantTitle || 'Nhiệm_vụ' };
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

/** 从待入账中直接舍弃一项未落地的奖励（不返券、不折钱；防无用功法/物品塞爆上下文） */
function gfDiscardPending(G, payload = {}) {
  if (!G || !Array.isArray(G.Chờ_nhập)) return { ok: false, why: 'Không tìm thấy danh sách Chờ nhập' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantName = typeof payload.Tên === 'string' ? payload.Tên.trim() : '';
  let hit = -1;
  if (idx >= 0 && idx < G.Chờ_nhập.length) {
    const item = G.Chờ_nhập[idx];
    if (item && item.Trạng_thái === 'Chờ_nhập' && (!wantName || item.Tên === wantName)) hit = idx;
  }
  if (hit < 0 && wantName) {
    for (let i = G.Chờ_nhập.length - 1; i >= 0; i -= 1) {
      const item = G.Chờ_nhập[i];
      if (item && item.Trạng_thái === 'Chờ_nhập' && item.Tên === wantName) { hit = i; break; }
    }
  }
  if (hit < 0) return { ok: false, why: 'Mục Chờ nhập này không còn trong danh sách' };
  const [removed] = G.Chờ_nhập.splice(hit, 1);
  return { ok: true, Tên: removed.Tên, Điểm_rơi: removed.Điểm_rơi || 'khác' };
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
  const pw = h.Chiến_lực && typeof h.Chiến_lực === 'object' ? (h.Chiến_lực.Văn_bản_thực_chiến || fmtPower(h.Chiến_lực.Thực_chiến || h.Chiến_lực.Thường_thái)) : null;
  const souls = h.Võ_hồn && typeof h.Võ_hồn === 'object' ? Object.keys(h.Võ_hồn).join('、') : '';
  const present = stat && stat.Nhân_vật && typeof stat.Nhân_vật === 'object'
    ? Object.entries(stat.Nhân_vật).filter(([, p]) => p && p.Có_mặt).map(([k]) => k)
    : [];
  const heroBits = [
    h.Họ_tên ? `Họ tên:${h.Họ_tên}` : '',
    t.Bộ_hiện_tại ? `Bộ: ${t.Bộ_hiện_tại}` : '',
    t.Ngày_thế_giới ? `Ngày thế giới:${t.Ngày_thế_giới}` : '',
    t.Địa_điểm ? `Địa điểm:${t.Địa_điểm}` : '',
    h.Xuất_thân ? `Xuất thân:${h.Xuất_thân}` : '',
    pw ? `Chiến lực thực chiến:${pw}` : '',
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

/** 从后台生成文本中宽容提取单个 JSON 对象（剥离带属性思维链、多围栏，括号配平扫描合法对象）；失败返回 null */
function gfParseJsonObject(raw) {
  const s = String(raw == null ? '' : raw)
    .replace(/<(?:think|thinking|thought|antThinking)\b[^>]*>[\s\S]*?(?:<\/(?:think|thinking|thought|antThinking)\s*>|$)/giu, '')
    .trim();
  if (!s) return null;

  const tryParse = (txt) => {
    if (!txt) return null;
    try {
      const fix = (v) => (Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [String(k).trim().replace(/\s+/gu, '_'), fix(x)])) : v);
      const obj = fix(JSON.parse(txt.trim()));
      return gfIsPlainObj(obj) ? obj : null;
    } catch (_) {
      return null;
    }
  };

  // 1) 优先扫描代码围栏（优先 json 围栏，倒序命中最后一个合法对象）
  const fences = [];
  const fenceRe = /```(json)?\s*([\s\S]*?)```/giu;
  let fm;
  while ((fm = fenceRe.exec(s)) !== null) {
    fences.push({ isJson: !!fm[1], body: fm[2] || '' });
  }
  const orderedFences = [
    ...fences.filter((f) => f.isJson).reverse(),
    ...fences.filter((f) => !f.isJson).reverse(),
  ];
  for (const f of orderedFences) {
    const direct = tryParse(f.body);
    if (direct) return direct;
  }

  // 2) 全文括号配平扫描所有顶层 {...} 候选（正确跳过字符串内引号与转义）
  const candidates = [];
  let inStr = false, esc = false, depth = 0, start = -1;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '}' && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        candidates.push(s.slice(start, i + 1));
        start = -1;
      }
    }
  }
  for (const cand of candidates) {
    const parsed = tryParse(cand);
    if (parsed) return parsed;
  }

  // 3) 兜底：首 { 到末 }
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  return tryParse(s.slice(a, b + 1));
}

/* 金手指 · 诸天代打（完整规则，纯逻辑）
 * 契约 §2.2 / §5 + 审查记录 B3：
 *   - 承载上限 = 主角常态等效等级 + 20，严守不跨大层次（对齐 共用/规则.js bigTier）
 *   - 支持 27 位预设名单（GF_HEROES）与玩家自填任意网文角色：
 *       自填角色按所选品阶取默认冷却：白 3 / 黄 5 / 紫 7 / 红 10 / 金 14 / 彩 20 天，未选按金（14 天）
 *       实际冷却 = max(1, 名单或品阶冷却天数 − 加成.冷却缩短)
 *   - 上身中.底牌（B3）：由 请求.底牌 继承；底牌召唤的请求一写入，脚本立刻把 代打.底牌 改为 "已用"
 *   - 冷却中常规召唤被拦；冷却中若底牌未用可发动一局一次底牌召唤；已有请求/上身中时拦截
 *   - 每轮更新把关（onUpdated）：
 *       - 重算 承载上限，到期自动清空 冷却至
 *       - 保护 底牌、冷却至 与 请求（AI 只能将 请求 清为 null，不能自造请求）
 *       - 无请求时 AI 不能凭空写 上身中；从请求转入上身中时锁定 底牌 并置 已过轮 = 1、清 请求
 *       - 上身持续期间每轮 已过轮 + 1；若上一轮已达 3 + 加成.多上身 轮而 AI 未退场，本轮强制清空 上身中 并结算冷却
 *       - 上身退场时自动计算 冷却至 = fmtDate(addDays(today, actualCd))
 */
const HERO_CD_BY_TIER = Object.freeze({ Bạch: 3, Hoàng: 5, Tử: 7, Hồng: 10, Kim: 14, Thải: 20 });

/** 3.0.0 按生命大层次计算肉身承载战力上限：主角常态战力 × 6，但不越过当前大层次战力天堑（底牌召唤除外） */
function stagePowerOf(eqLv) {
  return Math.max(10, Math.round(basePowerAtLv(Number(eqLv) || 1) * 1.35));
}
function heroCarryCap(stat) {
  const h = (stat && stat.Nhân_vật_chính) || {};
  const part = (stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';
  const normal = (h.Chiến_lực && Number.isFinite(h.Chiến_lực.Thường_thái) && h.Chiến_lực.Thường_thái > 0)
    ? h.Chiến_lực.Thường_thái
    : calcPersonPower(h, part).Thường_thái;
  const lt = lifeTierOf(h, part);
  let ceiling;
  if (part === 'Đấu La 4') {
    ceiling = lt >= 4 ? 1e13 : lt === 3 ? 180000000000 : lt === 2 ? 11500000000 : lt === 1 ? 2900000000 : 780000000;
  } else {
    ceiling = lt >= 2 ? 1e13 : lt === 1 ? 180000000000 : 780000000;
  }
  return Math.max(100, Math.round(Math.min(normal * 6, ceiling)));
}

function heroCooldownBase(who, heroes) {
  const name = who && who.Nhân_vật;
  const list = Array.isArray(heroes) ? heroes : (typeof GF_HEROES !== 'undefined' ? GF_HEROES : []);
  const hit = name && list.find((h) => h.Họ_tên === name);
  if (hit && Number.isFinite(hit.Số_ngày_hồi)) return hit.Số_ngày_hồi;
  const stage = String((who && who.Giai_đoạn) || '');
  const m = ((x) => x && [x[0], ({ [String.fromCharCode(0x5f69)]: 'Thải', [String.fromCharCode(0x91d1)]: 'Kim', [String.fromCharCode(0x7ea2)]: 'Hồng', [String.fromCharCode(0x7d2b)]: 'Tử', [String.fromCharCode(0x9ec4)]: 'Hoàng', [String.fromCharCode(0x767d)]: 'Bạch' })[x[1] || x[2]] || x[1] || x[2]])(/(白|黄|紫|红|金|彩)阶/u.exec(stage) || /(?:[Bb]ậc|[Pp]hẩm|[Gg]iai) (Thải|Kim|Hồng|Tử|Hoàng|Bạch)|(Thải|Kim|Hồng|Tử|Hoàng|Bạch) (?:giai|bậc|phẩm)/u.exec(stage));
  if (m && HERO_CD_BY_TIER[m[1]]) return HERO_CD_BY_TIER[m[1]];
  return HERO_CD_BY_TIER.Kim; // B3：自填角色未选品阶默认按金（14 天）
}

function heroActualCooldown(who, bonus, heroes) {
  const base = heroCooldownBase(who, heroes);
  const cut = Math.max(0, Math.min(30, Number(bonus && bonus.Rút_ngắn_hồi) || 0));
  return Math.max(1, base - cut);
}

function heroInCooldown(D, today) {
  if (!D || !D.Hồi_đến || !today) return false;
  const tk = dateKey(today), ck = dateKey(D.Hồi_đến);
  return tk != null && ck != null && tk < ck;
}

function heroPickStage(h, cap, wantStage) {
  const stages = Array.isArray(h && h.Giai_đoạn) ? h.Giai_đoạn : [];
  if (!stages.length) return { Tên: wantStage || 'Thời kỳ thường quy', Thực_lực_nguyên_tác: '', Chiến_lực: cap };
  if (wantStage) {
    const exact = stages.find((s) => s.Tên === wantStage);
    if (exact) return exact;
  }
  // 默认挑不超过承载战力上限的最高阶段，否则选第一阶段
  let best = stages[0];
  for (const s of stages) {
    const sp = Number.isFinite(s.Chiến_lực) ? s.Chiến_lực : stagePowerOf(s.Cấp_tương_đương);
    if (sp <= cap) best = s;
  }
  return best;
}

function heroSummon(stat, payload, heroes) {
  const G = stat && stat.Bàn_Tay_Vàng;
  const D = G && G.Đánh_thuê;
  if (!G || !D) return { ok: false, why: 'Không tìm thấy dữ liệu đánh thuê' };
  const today = (stat.Thời_không && stat.Thời_không.Ngày_thế_giới) || '';
  const list = Array.isArray(heroes) ? heroes : (typeof GF_HEROES !== 'undefined' ? GF_HEROES : []);
  const cap = heroCarryCap(stat);
  D.Giới_hạn_chịu_tải = cap;

  // 到期冷却先自动清掉
  if (D.Hồi_đến && today) {
    const tk = dateKey(today), ck = dateKey(D.Hồi_đến);
    if (tk != null && ck != null && tk >= ck) D.Hồi_đến = null;
  }

  if (D.Đang_nhập_thân) return { ok: false, why: `${D.Đang_nhập_thân.Nhân_vật}Đang nhập thân, đợi sau khi rời sân rồi triệu hoán lại` };
  if (D.Yêu_cầu) return { ok: false, why: `Đã gõ cửa triệu hoán ${D.Yêu_cầu.Nhân_vật}, chờ đợi văn bản chính vòng tiếp theo giáng lâm` };

  const trump = !!(payload && payload.Át_chủ_bài);
  const inCd = heroInCooldown(D, today);
  if (trump && D.Át_chủ_bài === 'đã dùng') return { ok: false, why: 'Triệu hồi át chủ bài mỗi ván một lần đã dùng qua' };
  if (inCd && !trump) {
    return {
      ok: false,
      why: D.Át_chủ_bài === 'đã dùng'
        ? `Tinh môn hồi đến ${D.Hồi_đến}, đồng thời át chủ bài đã dùng, tạm thời không thể triệu hoán`
        : `Tinh môn hồi đến ${D.Hồi_đến}; trong thời gian hồi chỉ có thể tích chọn triệu hoán át chủ bài`,
    };
  }

  const clip = (v, max) => {
    const s = String(v == null ? '' : v).trim();
    return max && [...s].length > max * 3 ? [...s].slice(0, max * 3).join('') : s;
  };
  const name = clip(payload && payload.Nhân_vật, 48);
  if (!name) return { ok: false, why: 'Vui lòng chọn hoặc điền nhân vật muốn triệu hồi trước' };
  const order = clip(payload && payload.Uỷ_thác, 120) || 'Bảo vệ ta vượt qua cửa ải trước mắt này';

  const preset = list.find((h) => h.Họ_tên === name);
  let req, color;
  if (preset) {
    const stg = heroPickStage(preset, cap, payload && payload.Giai_đoạn);
    req = {
      Nhân_vật: preset.Họ_tên,
      Xuất_xứ: clip(preset.Xuất_xứ, 48),
      Giai_đoạn: clip(stg.Tên, 72),
      Ghi_chú: clip(preset.Lối_đánh || stg.Thực_lực_nguyên_tác || '', 180),
      Uỷ_thác: order,
      Át_chủ_bài: trump,
    };
    color = preset.Màu_chủ_đề || '#B994FF';
  } else {
    // 自填网文角色（B3：按玩家所选品阶写入阶段标签供退场算冷却，默认金）
    const tier = HERO_CD_BY_TIER[payload && payload.Phẩm_giai] ? payload.Phẩm_giai : 'Kim';
    const rawStage = clip(payload && payload.Giai_đoạn, 54) || 'Thời kỳ đỉnh phong';
    const stage = /(白|黄|紫|红|金|彩)阶/u.test(rawStage) ? clip(rawStage, 72) : clip(`${rawStage}·${tier}阶`, 72);
    req = {
      Nhân_vật: name,
      Xuất_xứ: clip(payload && payload.Xuất_xứ, 48) || 'Tự điền Chư Thiên',
      Giai_đoạn: stage,
      Ghi_chú: clip(payload && payload.Ghi_chú, 180) || 'Người chơi tự điền nhân vật Chư Thiên, quy đổi theo hệ thống sức mạnh Đấu La.',
      Uỷ_thác: order,
      Át_chủ_bài: trump,
    };
    color = '#B994FF';
  }

  D.Yêu_cầu = req;
  if (trump) D.Át_chủ_bài = 'đã dùng'; // B3：底牌请求一写入立刻改已用
  return { ok: true, Yêu_cầu: req, Màu_sắc: color, Dự_kiến_hồi: heroActualCooldown(req, D['gia thành'], list) };
}

const GF_DEF = {
  schema(z, K, tones) {
    const reqShape = K.pre((v) => (gfIsPlainObj(v) ? v : null), z.object({
      Nhân_vật: K.str('', 16),
      Xuất_xứ: K.str('', 16),
      Giai_đoạn: K.str('', 24),
      Ghi_chú: K.str('', 60),
      Uỷ_thác: K.str('', 40),
      Át_chủ_bài: K.bool(false),
    }).nullable()).catch(null);
    const activeShape = K.pre((v) => (gfIsPlainObj(v) ? v : null), z.object({
      Nhân_vật: K.str('', 16),
      Xuất_xứ: K.str('', 16),
      Giai_đoạn: K.str('', 24),
      Uỷ_thác: K.str('', 40),
      Át_chủ_bài: K.bool(false),
      Lượt_đã_qua: K.int(0, 0, 5),
    }).nullable()).catch(null);
    const bonusShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      Rút_ngắn_hồi: K.int(0, 0, 30),
      Nhập_thân_nhiều: K.int(0, 0, 2),
    }));
    const recShape = {
      Nhân_vật: K.str('', 16),
      Xuất_xứ: K.str('', 16),
      Uỷ_thác: K.str('', 40),
      Kết_quả: K.str('', 40),
      Ngày: K.str('', 24),
    };
    const heroShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      Hồi_đến: K.strNull(null, 24),
      Át_chủ_bài: K.pick(['chưa dùng', 'đã dùng'], 'chưa dùng'),
      Yêu_cầu: reqShape,
      Đang_nhập_thân: activeShape,
      Giới_hạn_chịu_tải: K.int(600, 10, 1e15),
      'gia thành': bonusShape,
      Ghi_chép: K.list(recShape, 10),
    }));
    return gfBlockSchema(z, 'Chư Thiên Đánh Thuê', { Đánh_thuê: heroShape }, null, tones);
  },

  onUpdated(after, before, opts) {
    const G = after && after.Bàn_Tay_Vàng;
    if (!G || G.Loại !== 'Chư Thiên Đánh Thuê' || !G.Đánh_thuê) return;
    const D = G.Đánh_thuê;
    const prevD = before && gfIsPlainObj(before.Bàn_Tay_Vàng) && before.Bàn_Tay_Vàng.Loại === 'Chư Thiên Đánh Thuê' && gfIsPlainObj(before.Bàn_Tay_Vàng.Đánh_thuê)
      ? before.Bàn_Tay_Vàng.Đánh_thuê : null;
    const today = (after.Thời_không && after.Thời_không.Ngày_thế_giới) || '';
    const todayKey = dateKey(today);
    const heroes = typeof GF_HEROES !== 'undefined' ? GF_HEROES : [];
    const isHeir = typeof gfIsHeirHandoff === 'function' && gfIsHeirHandoff(after, before, opts);

    // 1. 承载上限始终由脚本按常态等效等级重算
    D.Giới_hạn_chịu_tải = heroCarryCap(after);

    if (isHeir) {
      // 宗门换代分层交接：保留世界级 加成 与历史 记录，重置新代个人底牌/冷却/请求/上身态
      if (prevD) {
        D['gia thành'] = prevD['gia thành'] ? JSON.parse(JSON.stringify(prevD['gia thành'])) : D['gia thành'];
        D.Ghi_chép = Array.isArray(prevD.Ghi_chép) ? JSON.parse(JSON.stringify(prevD.Ghi_chép)) : D.Ghi_chép;
      }
      D.Át_chủ_bài = 'chưa dùng';
      D.Hồi_đến = null;
      D.Yêu_cầu = null;
      D.Đang_nhập_thân = null;
      return;
    }

    if (prevD) {
      // 2. 底牌与冷却至由脚本维护（AI 不可篡改）
      D.Át_chủ_bài = prevD.Át_chủ_bài === 'đã dùng' ? 'đã dùng' : 'chưa dùng';
      D.Hồi_đến = prevD.Hồi_đến || null;

      // 3. 请求仅面板可新建，AI 只能在启动上身时清为 null
      if (D.Yêu_cầu) {
        D.Yêu_cầu = prevD.Yêu_cầu ? JSON.parse(JSON.stringify(prevD.Yêu_cầu)) : null;
      }

      const maxTurns = 3 + Math.max(0, Math.min(2, Number(D['gia thành'] && D['gia thành'].Nhập_thân_nhiều) || 0));

      if (!prevD.Đang_nhập_thân && D.Đang_nhập_thân) {
        // 本轮由请求转入上身中
        if (!prevD.Yêu_cầu) {
          // 无请求禁止 AI 擅自触发上身
          D.Đang_nhập_thân = null;
        } else {
          D.Đang_nhập_thân = {
            Nhân_vật: D.Đang_nhập_thân.Nhân_vật || prevD.Yêu_cầu.Nhân_vật,
            Xuất_xứ: D.Đang_nhập_thân.Xuất_xứ || prevD.Yêu_cầu.Xuất_xứ,
            Giai_đoạn: D.Đang_nhập_thân.Giai_đoạn || prevD.Yêu_cầu.Giai_đoạn,
            Uỷ_thác: D.Đang_nhập_thân.Uỷ_thác || prevD.Yêu_cầu.Uỷ_thác,
            Át_chủ_bài: !!prevD.Yêu_cầu.Át_chủ_bài, // B3：严格继承请求中的底牌标记
            Lượt_đã_qua: 1,
          };
          D.Yêu_cầu = null;
        }
      } else if (prevD.Đang_nhập_thân && D.Đang_nhập_thân) {
        // 上身持续：已过轮每轮 +1；若上一轮已达上限轮次 AI 未退场，本轮强制清空并结算冷却
        const prevTurns = Number(prevD.Đang_nhập_thân.Lượt_đã_qua) || 0;
        if (prevTurns >= maxTurns) {
          const cd = heroActualCooldown(prevD.Đang_nhập_thân, D['gia thành'], heroes);
          D.Đang_nhập_thân = null;
          if (todayKey != null) D.Hồi_đến = fmtDate(addDays(todayKey, cd));
        } else {
          D.Đang_nhập_thân = {
            Nhân_vật: prevD.Đang_nhập_thân.Nhân_vật,
            Xuất_xứ: prevD.Đang_nhập_thân.Xuất_xứ,
            Giai_đoạn: prevD.Đang_nhập_thân.Giai_đoạn,
            Uỷ_thác: prevD.Đang_nhập_thân.Uỷ_thác,
            Át_chủ_bài: !!prevD.Đang_nhập_thân.Át_chủ_bài,
            Lượt_đã_qua: Math.min(5, prevTurns + 1),
          };
        }
      } else if (prevD.Đang_nhập_thân && !D.Đang_nhập_thân) {
        // 本轮正常退场：按名单/品阶冷却天数 − 冷却缩短（下限 1 天）算冷却至
        const cd = heroActualCooldown(prevD.Đang_nhập_thân, D['gia thành'], heroes);
        if (todayKey != null) D.Hồi_đến = fmtDate(addDays(todayKey, cd));
      }
    }

    // 4. 冷却到期自动清空（today >= 冷却至）
    if (D.Hồi_đến && todayKey != null) {
      const ck = dateKey(D.Hồi_đến);
      if (ck != null && todayKey >= ck) D.Hồi_đến = null;
    }
  },

  act(action, payload, stat) {
    if (action === 'triệu hoán') {
      return heroSummon(stat, payload, typeof GF_HEROES !== 'undefined' ? GF_HEROES : []);
    }
    return { ok: false, why: `Thao tác Chư Thiên Đánh Thuê không hỗ trợ:${action}` };
  },

  pageData() {
    const raw = typeof GF_HEROES !== 'undefined' ? GF_HEROES : [];
    const heroes = raw.map((h) => ({
      ...h,
      Giai_đoạn: Array.isArray(h.Giai_đoạn) ? h.Giai_đoạn.map((s) => {
        const pw = stagePowerOf(s.Cấp_tương_đương);
        return { ...s, Chiến_lực: pw, 战力文本: fmtPower(pw) };
      }) : [],
    }));
    return {
      heroes,
      cdByTier: HERO_CD_BY_TIER,
    };
  },
};

const GF_PAGE = "function __vnDate(t) {\n  if (typeof t !== 'string') return t;\n  return t.replace(/(?:ng\\u00e0y\\s*(\\d{1,2})\\s*)?(?:th\\u00e1ng\\s*(\\d{1,2})\\s*)?n\\u0103m\\s*(\\d{1,9})(\\s*tr\\u01b0\\u1edbc)?(\\s*\\u0110\\u1ea5u\\s*La\\s*l\\u1ecbch)?/giu,\n    (m0, d, mo, y, neg, suf) => (suf ? '\\u6597\\u7f57\\u5386' : '') + (neg ? '\\u524d' : '') + y + '\\u5e74'\n      + (mo ? String(mo).padStart(2, '0') + '\\u6708' : '') + (d ? String(d).padStart(2, '0') + '\\u65e5' : ''))\n    .replace(/([\\u5e74\\u6708\\u65e5])\\s*\\u0111\\u1ebfn\\s*(?=\\u524d?\\d)/gu, '$1\\u81f3');\n}\n/* 金手指 · 主页面代码的共用部分（状态栏系统页外壳 + 正文 <系统> 六皮标签）\n * build.py 把 本文件 + 页面/<类型>.js 拼起来，末尾加一句 return DLGF_PAGE_<类型>(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE))，\n * 整段由金手指脚本在主页面里用 new Function('GF', 'INFO', 'BRIDGE', 代码) 执行。\n * 视觉红线：无朱砂主色、无大圆角（≤4px）、无 emoji 图标、无远程资源、三档动效（full / reduced→lite / off）+ prefers-reduced-motion。\n */\nfunction DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch'];\n  const SYS_KEY = { 'Mô Phỏng Tương Lai': 'sim', 'Thâm Lam Cộng Điểm': 'pts', 'Chư Thiên Đánh Thuê': 'hero', 'Điểm Danh Ký Tên': 'sign', 'Rút Thăm': 'gacha', 'Nhóm Chat Xuyên Thời Đại': 'chat' };\n  const gfOf = (st) => (st && st.Bàn_Tay_Vàng && typeof st.Bàn_Tay_Vàng === 'object' ? st.Bàn_Tay_Vàng : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && g.Loại === GF; };\n\n  function dayNo(s) {\n    const m = /(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || '')));\n    if (!m) return null;\n    const y0 = (m[1] ? -1 : 1) * Number(m[2]), mo = Number(m[3]), d = Number(m[4]);\n    const y = y0 - (mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((mo + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  const daysTo = (from, to) => { const a = dayNo(from), b = dayNo(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const m = /(\\d{1,2})月(\\d{1,2})日/u.exec(__vnDate(String(s || ''))); return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}` : '—'; };\n  const year = (s) => { const m = /(前)?(\\d{1,9})年/u.exec(__vnDate(String(s || ''))); return m ? (m[1] ? '前' : '') + m[2] : '—'; };\n  const tierIn = (text) => { const t = String(text || ''); const m = /([彩金红紫黄白])阶/u.exec(t) || /(?:[Bb]ậc|[Pp]hẩm|[Gg]iai) (Thải|Kim|Hồng|Tử|Hoàng|Bạch)|(Thải|Kim|Hồng|Tử|Hoàng|Bạch) (?:giai|bậc|phẩm)/u.exec(t); return m ? (({ [String.fromCharCode(0x5f69)]: 'Thải', [String.fromCharCode(0x91d1)]: 'Kim', [String.fromCharCode(0x7ea2)]: 'Hồng', [String.fromCharCode(0x7d2b)]: 'Tử', [String.fromCharCode(0x9ec4)]: 'Hoàng', [String.fromCharCode(0x767d)]: 'Bạch' })[m[1] || m[2]] || m[1] || m[2]) : null; };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: 'Cầu ghi Bàn Tay Vàng không khả dụng' }));\n  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || 'Thao tác bảng được ghi vào tầng AI mới nhất; khi tạo lại hoặc trượt sang phải ở tầng này, các thao tác đã thực hiện tại tầng này như điểm danh, Rút Thăm, cộng điểm sẽ bị huỷ bỏ cùng lúc.';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  // ── 页头（含随时改口吻入口） ──\n  function head(G, o, kit) {\n    const tone = (G && G.Khẩu_khí) || {};\n    const lock = disabled(kit);\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(tone.Tên_gọi || o.Tên_gọi || INFO.Tên_mặc_định || 'Hệ thống')}</b><span>${esc(G.Loại)}${tone.Thiết_lập_sẵn ? ' · ' + esc(tone.Thiết_lập_sẵn) : ' · Khẩu khí tự định'}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>Đổi khẩu khí</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    let curG = G;\n    root._syncSharedG = (nextG) => { if (nextG) curG = nextG; };\n    const notifyStat = (stat, action, extra) => {\n      if (stat && stat.Bàn_Tay_Vàng) curG = stat.Bàn_Tay_Vàng;\n      if (typeof root._onStatUpdate === 'function') root._onStatUpdate(stat, { action, ...(extra || {}) });\n      try {\n        if (typeof CustomEvent === 'function' && root.dispatchEvent) {\n          root.dispatchEvent(new CustomEvent('dl-gf-stat', { detail: { action, stat, ...(extra || {}) } }));\n        }\n      } catch (_) { /* ignore */ }\n    };\n    if (root && root.classList && root.classList.contains('jp-in')) {\n      const kids = root.children ? root.children.length : 0;\n      const waitMs = still(kit) ? 0 : (560 + Math.max(0, kids - 1) * 60);\n      if (waitMs <= 0) root.classList.remove('jp-in');\n      else setTimeout(() => { if (root && root.classList) root.classList.remove('jp-in'); }, waitMs);\n    }\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (btn && box) {\n      const isChat = (curG && curG.Loại === 'Nhóm Chat Xuyên Thời Đại') || !!(INFO && INFO.Khẩu_khí_soạn_sẵn === 'Bot_trưởng_nhóm');\n      const presets = Array.isArray(INFO && INFO.Khẩu_khí_soạn_sẵn)\n        ? INFO.Khẩu_khí_soạn_sẵn\n        : ((BRIDGE && BRIDGE.tones && (isChat ? BRIDGE.tones.Bot_trưởng_nhóm : BRIDGE.tones.Hệ_thống)) || []);\n      let open = false;\n      function renderBox() {\n        if (!open) { box.hidden = true; box.replaceChildren(); return; }\n        const tone = (curG && curG.Khẩu_khí) || {};\n        box.hidden = false;\n        box.innerHTML = `<div class=\"jp-tone-in\">\n          <div class=\"jp-tone-row\">\n            <label><span>${isChat ? 'Tên bot' : 'Tên hệ thống'}</span><input type=\"text\" data-tk=\"nm\" maxlength=\"24\" value=\"${esc(tone.Tên_gọi || '')}\"></label>\n            <label><span>Xưng hô${isChat ? ' thành viên nhóm' : ' bạn'}</span><input type=\"text\" data-tk=\"call\" maxlength=\"24\" value=\"${esc(tone.Cách_gọi || '')}\"></label>\n          </div>\n          ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone.Thiết_lập_sẵn === p.Thiết_lập_sẵn)}\">${esc(p.Thiết_lập_sẵn)}</button>`).join('')}</div>` : ''}\n          <label class=\"jp-tone-desc\"><span>Tính cách và cách nói chuyện</span><textarea data-tk=\"desc\" maxlength=\"360\" rows=\"2\">${esc(tone.Mô_tả || '')}</textarea></label>\n          <div class=\"jp-tone-acts\">\n            <button type=\"button\" class=\"jp-btn\" data-tone-cancel>Hủy</button>\n            <button type=\"button\" class=\"jp-btn pri\" data-tone-save>Lưu giọng điệu</button>\n          </div>\n        </div>`;\n        let curPreset = tone.Thiết_lập_sẵn || null;\n        const nmIn = box.querySelector('[data-tk=\"nm\"]');\n        const callIn = box.querySelector('[data-tk=\"call\"]');\n        const descIn = box.querySelector('[data-tk=\"desc\"]');\n        box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n          const p = presets[Number(b.dataset.tp)];\n          if (!p) return;\n          curPreset = p.Thiết_lập_sẵn;\n          nmIn.value = (isChat ? p.Tên_gọi : p.Tự_xưng) || nmIn.value;\n          callIn.value = p.Cách_gọi || callIn.value;\n          descIn.value = p.Mô_tả || '';\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n        }));\n        descIn.addEventListener('input', () => {\n          curPreset = null;\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n        });\n        box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n        box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n          const r = await act('Đổi khẩu khí', { Tên_gọi: nmIn.value, Cách_gọi: callIn.value, Thiết_lập_sẵn: curPreset, Mô_tả: descIn.value }, { deferRefresh: true });\n          if (!r.ok) { toast(root, r.why || 'Chưa lưu được'); return; }\n          if (r.stat && r.stat.Bàn_Tay_Vàng) {\n            curG = r.stat.Bàn_Tay_Vàng;\n            const t2 = curG.Khẩu_khí || {};\n            const nmEl = root.querySelector('.jp-nm b');\n            const subEl = root.querySelector('.jp-nm span');\n            if (nmEl) nmEl.textContent = t2.Tên_gọi || INFO.Tên_mặc_định || 'Hệ thống';\n            if (subEl) subEl.textContent = `${curG.Loại}${t2.Thiết_lập_sẵn ? ' · ' + t2.Thiết_lập_sẵn : ' · Khẩu khí tự định'}`;\n            notifyStat(r.stat, 'Đổi khẩu khí');\n          }\n          open = false;\n          renderBox();\n          toast(root, 'Khẩu khí đã cập nhật, có hiệu lực từ chính văn lượt sau');\n        });\n      }\n      btn.addEventListener('click', () => {\n        if (btn.disabled) return;\n        open = !open;\n        renderBox();\n      });\n    }\n    // 全金手指通用：待入账卡片的“舍弃/不学”与任务卡片的“两步确认删除”委托监听（走局部 swap，不触发整页重挂丢滚动）\n    if (!root.__dlLedgerBound) {\n      root.__dlLedgerBound = true;\n      root.addEventListener('click', async (e) => {\n        const tkDel = e.target && e.target.closest ? e.target.closest('[data-tk-del]') : null;\n        if (tkDel && !tkDel.disabled) {\n          const lock = disabled(kit);\n          if (lock) { toast(root, lock); return; }\n          const wrap = tkDel.closest('[data-tk-ctrl]');\n          if (!wrap) return;\n          const step = tkDel.dataset.tkDel;\n          if (step === 'arm') {\n            root.querySelectorAll('[data-tk-confirm]:not([hidden])').forEach((c) => {\n              c.hidden = true;\n              const arm = c.parentElement && c.parentElement.querySelector('[data-tk-del=\"arm\"]');\n              if (arm) arm.hidden = false;\n            });\n            tkDel.hidden = true;\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = false;\n            return;\n          }\n          if (step === 'cancel') {\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = true;\n            const arm = wrap.querySelector('[data-tk-del=\"arm\"]');\n            if (arm) arm.hidden = false;\n            return;\n          }\n          if (step === 'ok') {\n            tkDel.disabled = true;\n            const idx = Number(wrap.dataset.tkIdx);\n            const title = wrap.dataset.tkTitle || '';\n            const r = await act('Xoá nhiệm vụ', { idx: Number.isInteger(idx) ? idx : -1, Tiêu_đề: title }, { deferRefresh: true });\n            if (!r.ok) {\n              tkDel.disabled = false;\n              toast(root, r.why || 'Xoá nhiệm vụ thất bại');\n              return;\n            }\n            toast(root, `Đã xoá nhiệm vụ \"${r.Tiêu_đề || title}\"`);\n            if (r.stat && r.stat.Bàn_Tay_Vàng) {\n              swap(root, 'tasks', tasks(r.stat.Bàn_Tay_Vàng, r.stat, kit));\n              notifyStat(r.stat, 'Xoá nhiệm vụ', { idx: Number.isInteger(idx) ? idx : -1, Tiêu_đề: r.Tiêu_đề || title });\n            }\n          }\n          return;\n        }\n        const dropBtn = e.target && e.target.closest ? e.target.closest('[data-drop-pending]') : null;\n        if (!dropBtn || dropBtn.disabled) return;\n        const lock = disabled(kit);\n        if (lock) { toast(root, lock); return; }\n        const rawIdx = Number(dropBtn.dataset.dropIdx);\n        const name = dropBtn.dataset.dropName || '';\n        dropBtn.disabled = true;\n        const r = await act('Bỏ Chờ nhập', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, Tên: name }, { deferRefresh: true });\n        if (!r.ok) {\n          dropBtn.disabled = false;\n          toast(root, r.why || 'Bỏ thất bại');\n          return;\n        }\n        toast(root, `Đã bỏ \"${r.Tên || name}\"`);\n        if (r.stat && r.stat.Bàn_Tay_Vàng) {\n          swap(root, 'ledger', ledger(r.stat.Bàn_Tay_Vàng, 0));\n          notifyStat(r.stat, 'Bỏ Chờ nhập', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, Tên: r.Tên || name });\n        }\n      });\n    }\n  }\n\n  // ── 任务（支持全金手指通用两步确认手动删除） ──\n  function tasks(G, S, kit) {\n    const list = Array.isArray(G.Nhiệm_vụ) ? G.Nhiệm_vụ : [];\n    const on = list.filter((t) => t.Trạng_thái === 'đang tiến hành').length;\n    const today = S && S.Thời_không && S.Thời_không.Ngày_thế_giới;\n    const lock = disabled(kit);\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">Nhiệm vụ<em>đang tiến hành ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t, idx) => {\n        const d = t.Kỳ_hạn === '不限' ? null : daysTo(today, t.Kỳ_hạn);\n        const due = t.Kỳ_hạn === '不限' ? 'Không giới hạn kỳ hạn' : d == null ? short(t.Kỳ_hạn) : d < 0 ? 'Đã hết hạn' : d === 0 ? 'Hôm nay hết hạn' : `còn ${d} ngày`;\n        const tier = tierIn(t.Phần_thưởng);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t.Phân_loại)}\" data-s=\"${esc(t.Trạng_thái)}\">\n          <span class=\"jp-tk-k\">${esc(t.Phân_loại)}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t.Tiêu_đề)}</b>${t.Trạng_thái === 'đang tiến hành' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t.Nội_dung)}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\"` : ''}>${esc(t.Phần_thưởng)}</span>${t.Thất_bại && t.Thất_bại !== 'không' ? `<span class=\"l\">${esc(t.Thất_bại)}</span>` : ''}<span class=\"jp-tk-del\" data-tk-ctrl data-tk-idx=\"${idx}\" data-tk-title=\"${esc(t.Tiêu_đề)}\"><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"arm\" ${lock ? 'disabled' : ''}>Xoá</button><span data-tk-confirm hidden><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"ok\" ${lock ? 'disabled' : ''}>Xác nhận xoá</button><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"cancel\">Hủy</button></span></span></div>\n          </div>\n          ${t.Trạng_thái !== 'đang tiến hành' ? `<span class=\"jp-tk-stamp\">${t.Trạng_thái === 'đã hoàn thành' ? 'Hoàn thành' : 'Thất bại'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc((G.Khẩu_khí && G.Khẩu_khí.Tên_gọi) || 'Hệ thống')}: chưa phát nhiệm vụ.</p>`}\n    </section>`;\n  }\n\n  // ── 待入账 ──\n  function rewardCard(r, cls = '', opts = null) {\n    const cross = r.Xuất_xứ && r.Xuất_xứ !== '斗罗';\n    const qty = Number(r.Số_lượng) > 1 ? ` ×${Math.round(Number(r.Số_lượng))}` : '';\n    const canDrop = !!(opts && opts.canDrop && r.Trạng_thái === 'Chờ_nhập');\n    const dropLabel = r.Điểm_rơi === 'Công_pháp' ? 'Không học/Bỏ' : 'Bỏ';\n    return `<article class=\"jp-rw ${cls}\"${r.Phẩm_giai ? ` data-tier=\"${esc(r.Phẩm_giai)}\"` : ''}>\n      <div class=\"jp-rw-h\">${r.Phẩm_giai ? `<span class=\"jp-rw-t\">${esc(r.Phẩm_giai)}</span>` : ''}<b>${esc(r.Tên)}${esc(qty)}</b>${cross ? `<span class=\"jp-rw-x\">${r['Trứng phục sinh'] ? 'Trứng phục sinh · ' : 'Xuyên giới · '}${esc(r.Xuất_xứ)}</span>` : ''}</div>\n      ${r.Ghi_chú ? `<p>${esc(r.Ghi_chú)}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(String(r.Điểm_rơi || 'khác').replace(/_/gu, ' '))}</span><span>${esc(String(r.Nguồn || '').replace(/_/gu, ' '))} · ${short(r.Ngày)}</span>${r.Trạng_thái === 'Chờ_nhập' ? '<span class=\"wait\">Chờ chính văn ghi nhận</span>' : ''}${canDrop ? `<button type=\"button\" class=\"jp-rw-drop\" data-drop-pending=\"1\" data-drop-idx=\"${opts.rawIdx}\" data-drop-name=\"${esc(r.Tên)}\" title=\"Trực tiếp xoá khỏi Chờ nhập (không hoàn vé không quy đổi tiền)\">${dropLabel}</button>` : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0) {\n    // 待入账按时间追加在末尾，显示时最新排最前；保留原数组下标供精准舍弃\n    const raw = Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [];\n    const list = [];\n    for (let i = raw.length - 1; i >= 0; i -= 1) {\n      if (raw[i] && raw[i].Trạng_thái === 'Chờ_nhập') list.push({ r: raw[i], rawIdx: i });\n    }\n    const log = Array.isArray(G.Sổ_đã_nhập) ? G.Sổ_đã_nhập : [];\n    const autoList = Array.isArray(G.Tóm_tắt_nhập_thẳng) ? G.Tóm_tắt_nhập_thẳng : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">Chờ nhập<em>${list.length} Món chờ hạ cánh${autoList.length ? ` · Tầng này đã vào thẳng ${autoList.length} sự kiện` : ''}</em></h5>\n      ${autoList.length ? `<p class=\"jp-none\" style=\"margin-bottom:8px;color:var(--ok)\">Đã tự động vào túi (đã có hiệu lực trong ba lô/ví tiền/khí vận, chính văn lượt kế sẽ khái quát tiện thể):${esc(autoList.slice(-12).join('、'))}${autoList.length > 12 ? ` 等 ${autoList.length} sự kiện` : ''}</p>` : ''}\n      ${list.length ? `<div class=\"jp-lg\">${list.map((it, i) => rewardCard(it.r, i < freshCount ? 'new' : '', { canDrop: true, rawIdx: it.rawIdx })).join('')}</div>` : '<p class=\"jp-none\">Không có thứ gì đang chờ ghi nhận.</p>'}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 8).map((x) => `<li><b>${esc(x.Tên)}</b><span>→ ${esc(String(x.Điểm_rơi || '').replace(/_/gu, ' '))}</span><time>${short(x.Ngày)}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (nu && typeof nu.setAttribute === 'function') nu.setAttribute('data-swapped', '1');\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${/^s*</.test(iconPath) ? iconPath : `<path d='${esc(iconPath)}'/>`}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  // ── 正文块头解析（契约 §3） ──\n  const BLOCK_META_KEYS = new Set(['Phân_loại', 'Tiêu_đề', 'Nhân_vật', 'Xuất_xứ', 'Giai_đoạn']);\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner).replace(/^\\n+|\\n+$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const m = /^\\s*([^｜|\\n]{1,24}?)\\s*[｜|](.*)$/u.exec(lines[i]);\n      const k = m && ((x) => { const t = x.trim(); for (const [zh, vi] of [[String.fromCharCode(0x7c7b, 0x522b), 'Phân_loại'], [String.fromCharCode(0x6807, 0x9898), 'Tiêu_đề'], [String.fromCharCode(0x4eba, 0x7269), 'Nhân_vật'], [String.fromCharCode(0x51fa, 0x5904), 'Xuất_xứ'], [String.fromCharCode(0x9636, 0x6bb5), '']]) if (t === zh) return vi || zh; const u = t.replace(/ /gu, '_').toLowerCase(); return [...BLOCK_META_KEYS].find((y) => y.toLowerCase() === u) || t; })(m[1]);\n      if (!m || !BLOCK_META_KEYS.has(k)) break;\n      meta[k] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  // ── 正文 <系统> 块渲染器（六个金手指共用，按 金手指.类型 换皮） ──\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st.Bàn_Tay_Vàng) || { Loại: GF, Khẩu_khí: { Tên_gọi: INFO.Tên_mặc_định } };\n      const key = (INFO && INFO.key) || SYS_KEY[G.Loại] || 'sim';\n      const tone = G.Khẩu_khí || {};\n      const cat = meta.Phân_loại || 'Gợi_ý';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? 'Thông báo nhóm' : 'Ting!' }),\n          kit.h('span', { class: 'sx-nm', text: tone.Tên_gọi || G.Loại || 'Hệ thống' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        meta.Tiêu_đề ? kit.h('h5', { class: 'qt-sx-t', text: meta.Tiêu_đề }) : null,\n        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  // ── 共用样式（自带 @property --qa、品阶色、系统色、关键帧、.jp 外壳与 <系统> 六皮） ──\n  const CSS = `\n@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n@keyframes qyHue{to{--qa:360deg}}\n@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO.Màu_sắc) ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO.Màu_sắc[0] || '#5FE3F0'};--s2:${INFO.Màu_sắc[1] || '#04141c'};--sg:color-mix(in srgb,${INFO.Màu_sắc[0] || '#5FE3F0'} 45%,transparent);--s3:${INFO.Màu_sắc[2] || '#FFD36B'}}` : ''}\n\n#dl-root .jp [data-tier=\"Bạch\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp [data-tier=\"Hoàng\"]{--c1:#FFF066;--c2:#C9A818;--cg:rgba(255,240,102,.38)}\n#dl-root .jp [data-tier=\"Tử\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp [data-tier=\"Hồng\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp [data-tier=\"Kim\"]{--c1:#FFAE34;--c2:#9E5608;--cg:rgba(255,174,52,.55)}\n#dl-root .jp [data-tier=\"Thải\"]{--c1:#7CE8FF;--c2:#C97BFF;--cg:rgba(124,232,255,.48);--rb:linear-gradient(98deg,#FF6B8B 0%,#FFB84D 24%,#5CE6A0 50%,#4DC9FF 76%,#C97BFF 100%);--rb-tx:linear-gradient(95deg,#FF85A1 0%,#FFD166 26%,#6FF2B3 52%,#66D9FF 78%,#D896FF 100%)}\n#dl-root .jp [data-tier=\"Kỷ niệm\"]{--c1:#FF8AD8;--c2:#9B5DE5;--cg:rgba(255,138,216,.42);--rb:linear-gradient(98deg,#FF7EB3 0%,#FFB86C 52%,#C98BFF 100%);--rb-tx:linear-gradient(95deg,#FF94C2 0%,#FFD08A 52%,#D8A6FF 100%)}\n#dl-root .jp [data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp [data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;--sans:\"Noto Sans SC\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp.jp-in>:not([data-swapped]){animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.16em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.2em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"「\" \"」\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.2em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.3em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.12em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.2em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.16em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n#dl-root .jp-chip[data-tier=\"Thải\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.15),rgba(255,184,77,.12) 25%,rgba(92,230,160,.12) 50%,rgba(77,201,255,.15) 75%,rgba(201,123,255,.17));color:#8BE9FF;font-weight:700}\n#dl-root .jp-chip[data-tier=\"Thải\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n#dl-root .jp-chip[data-tier=\"Kỷ niệm\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,126,179,.15),rgba(255,184,108,.12) 52%,rgba(201,139,255,.16));color:#FF94C2;font-weight:700}\n#dl-root .jp-chip[data-tier=\"Kỷ niệm\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk[data-c=\"tuyến chính\"]{--kc:var(--s1)}\n#dl-root .jp-tk[data-c=\"đột phát\"]{--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 11px/1 var(--serif);letter-spacing:.4em;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk[data-c=\"hằng ngày\"] .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk[data-c=\"đột phát\"] .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.06em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g[data-tier]{color:var(--c1)}#dl-root .jp-tk-f .g[data-tier=\"Thải\"]{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}#dl-root .jp-tk-f .g::before{content:\"奖 \";color:var(--kc);-webkit-text-fill-color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"罚 \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk-del{margin-left:auto;display:inline-flex;align-items:center;gap:4px}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"],#dl-root .jp-tk[data-s=\"đã thất bại\"]{opacity:.55}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.3em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk[data-s=\"đã hoàn thành\"] .jp-tk-stamp{color:var(--ok)}#dl-root .jp-tk[data-s=\"đã thất bại\"] .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}\n#dl-root .jp-rw[data-tier=\"Thải\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 42%,rgba(201,123,255,.11) 70%,transparent 88%),rgba(0,0,0,.28)}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"Thải\"]::before{background:linear-gradient(180deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 10px rgba(124,232,255,.55)}\n#dl-root .jp-rw[data-tier=\"Kim\"]::after,#dl-root .jp-rw[data-tier=\"Thải\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff;flex:1 1 8em;min-width:0;overflow-wrap:anywhere}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root :is([data-tier=\"Thải\"],[data-tier=\"Kỷ niệm\"]) .jp-rw-t,#dl-root .jp-rw-t:is([data-tier=\"Thải\"],[data-tier=\"Kỷ niệm\"]){background:var(--rb);color:#0b0c10}\n#dl-root .jp-rw-x{margin-left:auto;flex:0 1 auto;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.08em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.06em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw-drop{margin-left:4px;padding:2px 8px;border:1px solid rgba(255,110,120,.42);border-radius:999px;background:rgba(255,90,95,.1);color:#ff9aa2;font:600 10.5px/1.35 var(--mono);cursor:pointer;transition:background .15s,border-color .15s,color .15s}\n#dl-root .jp-rw-drop:hover:not([disabled]){background:rgba(255,90,95,.24);border-color:rgba(255,110,120,.78);color:#ffd6da}\n#dl-root .jp-rw-drop[disabled]{opacity:.45;cursor:not-allowed}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:4px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2);min-width:0;overflow-wrap:anywhere}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono);white-space:nowrap;flex:none}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.06em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n/* ── 正文 <系统> 标签六套皮肤 ── */\n[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.3em;color:var(--s1);white-space:nowrap;flex:none}\n[data-dlp-theme] .sx-nm{font:700 13px/1.3 var(--dlp-serif,serif);letter-spacing:.2em;color:#fff;min-width:0;overflow-wrap:anywhere}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--s2);background:var(--s1);white-space:nowrap;flex:none}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.1em;color:#fff}\n[data-dlp-theme] .qt-sx[data-cat=\"警告\"] .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx[data-cat=\"任务失败\"] .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.1em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"签\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 26px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);animation:qyHue 4s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.1em}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:12px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n/* 系统页 · 诸天代打（金手指.代打）\n * 星门 + 27 位诸天主角卡墙 + 自填角色：召唤时星门开、光柱冲天；冷却时整面卡墙结霜；一局一次底牌。\n * 同时向正文登记 <系统> 与 <代打> 两个块标签。\n */\nfunction DLGF_PAGE_诸天代打(GF, INFO, BRIDGE, U) {\n  const iconPath = '<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 3.5v17M3.5 12h17\" opacity=\".4\"/><path d=\"M12 7.5 16.5 12 12 16.5 7.5 12z\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\">\n    <g class=\"hero-mk1\"><circle r=\"26\" stroke-dasharray=\"1 4\"/><path d=\"M0-26v5M0 21v5M-26 0h5M21 0h5\"/></g>\n    <g class=\"hero-mk2\"><rect x=\"-13\" y=\"-13\" width=\"26\" height=\"26\" transform=\"rotate(45)\"/></g>\n    <circle r=\"6\" fill=\"currentColor\" stroke=\"none\" opacity=\".8\"/>\n  </svg>`;\n  const TIERS = ['Bạch', 'Hoàng', 'Tử', 'Hồng', 'Kim', 'Thải'];\n  const CD_TIER = (BRIDGE.data && BRIDGE.data.cdByTier) || { Bạch: 3, Hoàng: 5, Tử: 7, Hồng: 10, Kim: 14, Thải: 20 };\n  const heroesAll = () => (BRIDGE.data && Array.isArray(BRIDGE.data.heroes) ? BRIDGE.data.heroes : []);\n  const findHero = (name) => heroesAll().find((h) => h.Họ_tên === name) || null;\n  const lastChar = (s) => Array.from(String(s || '?')).pop();\n\n  function stateOf(D, S) {\n    if (D.Đang_nhập_thân) return 'on';\n    if (D.Yêu_cầu) return 'req';\n    const d = D.Hồi_đến ? U.daysTo(S && S.Thời_không && S.Thời_không.Ngày_thế_giới, D.Hồi_đến) : null;\n    if (d != null && d > 0) return 'cd';\n    return 'idle';\n  }\n\n  function fmtCap(n) {\n    const v = Math.round(Number(n) || 0);\n    if (v <= 0) return '0';\n    if (v < 10000) return v.toLocaleString('vi-VN');\n    if (v < 100000000) {\n      const w = v / 10000;\n      return (w >= 100 ? Math.round(w).toLocaleString('vi-VN') : w >= 10 ? w.toFixed(1).replace(/\\.0$/, '') : w.toFixed(2).replace(/\\.?0+$/, '')) + ' vạn';\n    }\n    const y = v / 100000000;\n    return (y >= 100 ? Math.round(y).toLocaleString('vi-VN') : y >= 10 ? y.toFixed(1).replace(/\\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\\.$/, '')) + ' ức';\n  }\n  function gate(D, S) {\n    const st = stateOf(D, S);\n    const who = D.Đang_nhập_thân || D.Yêu_cầu;\n    const h = who && findHero(who.Nhân_vật);\n    const hc = (h && h.Màu_chủ_đề) || '#B994FF';\n    const cd = st === 'cd' ? U.daysTo(S && S.Thời_không && S.Thời_không.Ngày_thế_giới, D.Hồi_đến) : 0;\n    const maxR = 3 + ((D['gia thành'] && D['gia thành'].Nhập_thân_nhiều) || 0);\n    const runes = '☰☷☳☴☵☲☶☱'.split('');\n    return `<section class=\"jp-sec hero-gt\" data-part=\"gate\" data-st=\"${st}\" style=\"--hc:${U.esc(hc)}\">\n      <div class=\"hero-door\">\n        <svg viewBox=\"-110 -110 220 220\" aria-hidden=\"true\">\n          <defs><radialGradient id=\"dl-hero-vx\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".95\"/><stop offset=\".25\" style=\"stop-color:var(--hc)\" stop-opacity=\".9\"/><stop offset=\".7\" stop-color=\"#2a1458\" stop-opacity=\".6\"/><stop offset=\"1\" stop-color=\"#000\" stop-opacity=\"0\"/></radialGradient></defs>\n          <g class=\"g1\"><circle r=\"100\" class=\"gold\"/>${Array.from({ length: 36 }, (_, i) => `<path class=\"gold\" d=\"M0-100v${i % 3 ? 4 : 9}\" transform=\"rotate(${i * 10})\"/>`).join('')}</g>\n          <g class=\"g2\">${runes.map((r, i) => `<text transform=\"rotate(${i * 45}) translate(0 -80)\">${r}</text>`).join('')}<circle r=\"70\" class=\"vi\"/></g>\n          <g class=\"g3\"><circle r=\"58\" class=\"vi\" stroke-dasharray=\"30 10 4 10\"/></g>\n          <g class=\"vx\"><circle r=\"54\" fill=\"url(#dl-hero-vx)\"/>${Array.from({ length: 6 }, (_, i) => `<path class=\"arm\" d=\"M0 0 C 18 -10 30 -30 20 -52\" transform=\"rotate(${i * 60})\"/>`).join('')}</g>\n          ${st === 'on' || st === 'req' ? `<text class=\"who\" y=\"10\">${U.esc(lastChar(who.Nhân_vật))}</text>` : ''}\n        </svg>\n        <i class=\"hero-beam\" aria-hidden=\"true\"></i>\n        <i class=\"hero-frost\" aria-hidden=\"true\"></i>\n      </div>\n      <div class=\"hero-info\">\n        <h5 class=\"hero-st\">${st === 'on' ? 'Đang_nhập_thân' : st === 'req' ? 'Đã gõ cửa' : st === 'cd' ? 'Tinh môn đang hồi' : 'Tinh môn chờ đợi'}</h5>\n        ${st === 'on' ? `<p class=\"hero-who\"><b>${U.esc(who.Nhân_vật)}</b><span>${U.esc(who.Xuất_xứ)} · ${U.esc(who.Giai_đoạn)}${who.Át_chủ_bài ? ' · Át chủ bài giáng lâm' : ''}</span></p>\n          <p class=\"hero-rd\">${Array.from({ length: maxR }, (_, i) => `<i class=\"${i + 1 <= (who.Lượt_đã_qua || 0) ? 'on' : ''}\"></i>`).join('')}<span>Vòng ${who.Lượt_đã_qua || 0} / ${maxR} · Đến giờ bắt buộc phải rời sân</span></p>\n          <p class=\"hero-q\">Uỷ thác:${U.esc(who.Uỷ_thác)}</p>`\n        : st === 'req' ? `<p class=\"hero-who\"><b>${U.esc(who.Nhân_vật)}</b><span>${U.esc(who.Xuất_xứ)} · ${U.esc(who.Giai_đoạn)}${who.Át_chủ_bài ? ' · Triệu hoán át chủ bài' : ''}</span></p><p class=\"hero-q\">Uỷ thác:${U.esc(who.Uỷ_thác)}</p><p class=\"hero-n\">Trong văn bản chính vòng tiếp theo, người đó sẽ tiếp quản thân thể bạn.</p>`\n        : st === 'cd' ? `<p class=\"hero-cd\"><b>${cd}</b><span> ngày sau Tinh môn mở lại (${U.short(D.Hồi_đến)}）</span></p><p class=\"hero-n\">${D.Át_chủ_bài === 'đã dùng' ? 'Rời sân phản phệ chưa dứt và át chủ bài đã dùng, phải đợi thời gian hồi kết thúc.' : 'Trong lúc hồi, Tinh môn thông thường bị phong sương; lúc tuyệt cảnh có thể dùng triệu hoán át chủ bài mỗi ván một lần.'}</p>`\n        : `<p class=\"hero-n\">Chọn nhân vật chính Chư Thiên từ bên dưới hoặc tự điền nhân vật, viết một câu uỷ thác để mở cổng. Mỗi lần nhập thân tối đa ${maxR} vòng, lực chiến thông thường không vượt quá giới hạn chịu tải.</p>`}\n        <dl class=\"hero-kv\">\n          <div><dt>Giới hạn chịu tải</dt><dd>${fmtCap(D.Giới_hạn_chịu_tải)}<small> Chiến lực</small></dd></div>\n          <div><dt>Át chủ bài</dt><dd class=\"${D.Át_chủ_bài === 'đã dùng' ? 'used' : 'gold'}\">${U.esc(D.Át_chủ_bài)}</dd></div>\n          <div><dt>Rút ngắn hồi</dt><dd>${(D['gia thành'] && D['gia thành'].Rút_ngắn_hồi) || 0}<small> ngày</small></dd></div>\n          <div><dt>Nhập thân nhiều</dt><dd>${(D['gia thành'] && D['gia thành'].Nhập_thân_nhiều) || 0}<small> vòng</small></dd></div>\n        </dl>\n      </div>\n    </section>`;\n  }\n\n  function wall(D, S, filterTier, pageLock) {\n    const st = stateOf(D, S);\n    const frost = st !== 'idle';\n    const cut = (D['gia thành'] && D['gia thành'].Rút_ngắn_hồi) || 0;\n    const list = heroesAll().filter((h) => !filterTier || filterTier === 'Tất cả' || h.Phẩm_giai === filterTier);\n    const cantSummon = !!pageLock || st === 'on' || st === 'req' || (st === 'cd' && D.Át_chủ_bài === 'đã dùng');\n    return `<section class=\"jp-sec hero-wl\" data-part=\"wall\"${frost ? ' data-frost=\"1\"' : ''}>\n      <div class=\"hero-wl-hd\">\n        <h5 class=\"jp-st\">Danh sách Chư Thiên<em>${heroesAll().length} vị thiết lập sẵn · Hỗ trợ tự điền nhân vật chính webnovel bất kỳ</em></h5>\n        <button type=\"button\" class=\"jp-btn hero-cus-btn\" data-custom-open ${cantSummon ? 'disabled' : ''}>+ Tự điền nhân vật</button>\n      </div>\n      <div class=\"hero-filt\" role=\"group\" aria-label=\"Lọc theo phẩm giai\">\n        ${['Tất cả'].concat(TIERS).map((t) => `<button type=\"button\" data-ft=\"${t}\"${TIERS.includes(t) ? ` data-tier=\"${t}\"` : ''} aria-pressed=\"${String((filterTier || 'Tất cả') === t)}\"><span>${t}</span></button>`).join('')}\n      </div>\n      <div class=\"hero-cus\" hidden>\n        <p class=\"hero-sum-h\">Tự điền nhân vật chư thiên<span>Nhân vật chính truyện mạng không có trong danh sách thiết lập sẵn cũng có thể triệu hồi</span></p>\n        <div class=\"hero-cus-grid\">\n          <label><span>Tên nhân vật</span><input class=\"jp-in\" data-cf=\"Nhân_vật\" maxlength=\"48\" placeholder=\"Ví dụ: Hàn Pao Pao / Tôn Ngộ Không\"></label>\n          <label><span>Tác phẩm xuất xứ</span><input class=\"jp-in\" data-cf=\"Xuất_xứ\" maxlength=\"48\" placeholder=\"Tên tác phẩm\"></label>\n          <label><span>Giai đoạn đã chọn</span><input class=\"jp-in\" data-cf=\"Giai_đoạn\" maxlength=\"54\" placeholder=\"Ví dụ: Nguyên Anh Kỳ / Đại Thánh Kỳ\"></label>\n          <label><span>Phẩm giai (quy định hồi chiêu)</span><select class=\"jp-in\" data-cf=\"Phẩm_giai\">${TIERS.map((t) => `<option value=\"${t}\"${t === 'Kim' ? ' selected' : ''}>${t} giai · Hồi ${Math.max(1, CD_TIER[t] - cut)} ngày</option>`).join('')}</select></label>\n        </div>\n        <label class=\"hero-cus-row\"><span>Ghi chú tính cách và lối đánh</span><input class=\"jp-in\" data-cf=\"Ghi_chú\" maxlength=\"180\" placeholder=\"Tóm tắt thực lực, lối đánh hoặc câu cửa miệng (≤60 chữ)\"></label>\n        <label class=\"hero-cus-row\"><span>Uỷ thác</span><input class=\"jp-in\" data-cf=\"Uỷ_thác\" maxlength=\"120\" placeholder=\"Một câu: Muốn người đó làm gì thay bạn\"></label>\n        <div class=\"hero-cus-act\">\n          <label class=\"hero-sum-dp\"><input type=\"checkbox\" data-cf=\"Át_chủ_bài\" ${D.Át_chủ_bài === 'đã dùng' ? 'disabled' : ''}${st === 'cd' && D.Át_chủ_bài !== 'đã dùng' ? ' checked' : ''}><span>Triệu hoán át chủ bài: Xuất một chiêu vượt giới / Trong lúc hồi cũng có thể triệu hoán (mỗi ván một lần${D.Át_chủ_bài === 'đã dùng' ? ', đã dùng qua' : ''})</span></label>\n          <button type=\"button\" class=\"jp-btn\" data-custom-cancel>Huỷ</button>\n          <button type=\"button\" class=\"jp-btn pri\" data-custom-go ${cantSummon ? 'disabled' : ''}>Mở cổng triệu hoán</button>\n        </div>\n      </div>\n      <div class=\"hero-cards\">${list.map((h) => {\n        const cd = Math.max(1, (h.Số_ngày_hồi || 14) - cut);\n        const stgs = Array.isArray(h.Giai_đoạn) ? h.Giai_đoạn : [];\n        return `<button type=\"button\" class=\"hero-c\" data-n=\"${U.esc(h.Họ_tên)}\" data-tier=\"${U.esc(h.Phẩm_giai)}\" style=\"--hc:${U.esc(h.Màu_chủ_đề || '#B994FF')}\" aria-pressed=\"false\">\n          <i class=\"hero-c-g\" aria-hidden=\"true\">${U.esc(lastChar(h.Họ_tên))}</i>\n          <span class=\"hero-c-t\">${U.esc(h.Phẩm_giai)}</span>\n          <b>${U.esc(h.Họ_tên)}</b>\n          <span class=\"hero-c-s\">${U.esc(h.Xuất_xứ)}</span>\n          <span class=\"hero-c-l\">${stgs.length} giai đoạn · Hồi ${cd} ngày</span>\n          <span class=\"hero-c-p\">${U.esc(h.Lối_đánh || '')}</span>\n        </button>`;\n      }).join('')}</div>\n      <div class=\"hero-sum\" hidden>\n        <p class=\"hero-sum-h\">Triệu hoán <b></b><span class=\"hero-sum-meta\"></span></p>\n        <label class=\"hero-sum-stg\"><span>Giai đoạn</span><select class=\"jp-in\" data-stage></select></label>\n        <label class=\"hero-sum-in\"><span>Uỷ thác</span><input maxlength=\"120\" placeholder=\"Một câu: Muốn người đó làm gì thay bạn\"></label>\n        <label class=\"hero-sum-dp\"><input type=\"checkbox\" ${D.Át_chủ_bài === 'đã dùng' ? 'disabled' : ''}><span>Dùng át chủ bài: Có thể xuất một chiêu vượt giới, trong lúc hồi cũng có thể triệu hoán (mỗi ván một lần${D.Át_chủ_bài === 'đã dùng' ? ', đã dùng qua' : ''}）</span></label>\n        <button type=\"button\" class=\"jp-btn pri\" data-go ${cantSummon ? 'disabled' : ''}>Mở cổng</button>\n      </div>\n    </section>`;\n  }\n\n  function records(D) {\n    const list = (Array.isArray(D.Ghi_chép) ? D.Ghi_chép : []).slice().reverse();\n    return `<section class=\"jp-sec\" data-part=\"rec\"><h5 class=\"jp-st\">Ghi chép đánh thuê<em>Tối đa 10 mục</em></h5>\n      ${list.length ? `<ol class=\"hero-rec\">${list.map((r) => `<li><b>${U.esc(r.Nhân_vật)}</b><span>${U.esc(r.Xuất_xứ)}</span><p>${U.esc(r.Uỷ_thác)} → ${U.esc(r.Kết_quả)}</p><time>${U.short(r.Ngày)}</time></li>`).join('')}</ol>` : '<p class=\"jp-none\">Chưa từng mời ai.</p>'}</section>`;\n  }\n\n  function say(G, S) {\n    const D = G.Đánh_thuê || {}, c = (G.Khẩu_khí && G.Khẩu_khí.Cách_gọi) || 'Ký chủ', st = stateOf(D, S);\n    if (st === 'on') return `${D.Đang_nhập_thân.Nhân_vật} đã nhập vào người bạn (vòng ${D.Đang_nhập_thân.Lượt_đã_qua}). ${c}, hãy xem người đó ra tay.`;\n    if (st === 'req') return `Tinh môn đã gõ vang, ${D.Yêu_cầu.Nhân_vật} sẽ giáng lâm ở vòng tới.`;\n    if (st === 'cd') return `${c}, nguyên khí chưa hồi phục, Tinh môn vẫn đang trong thời gian hồi.`;\n    return `${c}, muốn mượn tay vị nào trong Chư Thiên? Giới hạn chiến lực nhục thân chịu tải hiện tại: ${fmtCap(D.Giới_hạn_chịu_tải)}.`;\n  }\n\n  function page(S, kit) {\n    const G = S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Chư Thiên Đánh Thuê' || !G.Đánh_thuê) return null;\n    const D = G.Đánh_thuê;\n    const lock = U.disabled(kit);\n    const el = U.frag(`<div class=\"jp jp-in\" data-sys=\"hero\" data-motion=\"${U.motionOf(kit)}\">\n      <div class=\"hero-sky\" aria-hidden=\"true\"></div>\n      ${U.head(G, { mark, stats: [{ k: 'cap', v: fmtCap(D.Giới_hạn_chịu_tải), u: 'Chiến_lực', label: 'Giới hạn chịu tải' }] }, kit)}\n      ${U.lockBanner(lock)}\n      ${gate(D, S)}\n      ${wall(D, S, 'Tất cả', lock)}\n      ${records(D)}\n      ${U.tasks(G, S)}\n      ${U.ledger(G)}\n      ${U.caveat()}\n    </div>`);\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)));\n    U.bindToneEditor(el, G, kit);\n    bind(el, S, kit);\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(G, S), kit), 120);\n    return el;\n  }\n\n  function bind(el, initialS, kit) {\n    let curS = initialS;\n    let sel = null;\n    let filterTier = 'Tất cả';\n    let busy = false;\n\n    async function doSummon(payload) {\n      if (busy) return;\n      const lock = U.disabled(kit);\n      if (lock) { U.toast(el, lock); return; }\n      busy = true;\n      const still = U.still(kit);\n      try {\n        const r = await U.act('triệu hoán', payload, { deferRefresh: true });\n        if (!r || !r.ok) { U.toast(el, (r && r.why) || 'Triệu hoán thất bại'); return; }\n        curS = r.stat || curS;\n        const nextG = curS.Bàn_Tay_Vàng, nextD = nextG.Đánh_thuê;\n        if (typeof el._syncSharedG === 'function') el._syncSharedG(nextG);\n        const g = U.swap(el, 'gate', gate(nextD, curS));\n        if (g) g.style.setProperty('--i', '0');\n        U.swap(el, 'wall', wall(nextD, curS, filterTier, null));\n        U.swap(el, 'rec', records(nextD));\n        U.typeIn(el.querySelector('.jp-say'), say(nextG, curS), kit);\n        U.toast(el, `Đã gõ cửa triệu hoán ${r.Yêu_cầu.Nhân_vật}(Văn bản chính vòng tiếp theo nhập thân)`);\n        if (g && !still) {\n          g.classList.add('open');\n          const door = g.querySelector('.hero-door');\n          if (door) {\n            const dr = door.getBoundingClientRect(), hr = el.getBoundingClientRect();\n            U.burst(el, dr.left - hr.left + dr.width / 2, dr.top - hr.top + dr.height / 2, [r.Màu_sắc || '#B994FF', '#FFD36B', '#fff'], kit, 24, 130);\n          }\n          setTimeout(() => { if (g.isConnected) g.classList.remove('open'); }, 1800);\n        }\n        setTimeout(() => U.syncBar(), still ? 0 : 900);\n      } finally {\n        busy = false;\n      }\n    }\n\n    el.addEventListener('click', (e) => {\n      const ft = e.target.closest('[data-ft]');\n      if (ft) {\n        filterTier = ft.dataset.ft;\n        sel = null;\n        const nextD = curS.Bàn_Tay_Vàng.Đánh_thuê;\n        U.swap(el, 'wall', wall(nextD, curS, filterTier, U.disabled(kit)));\n        return;\n      }\n      if (e.target.closest('[data-custom-open]')) {\n        const box = el.querySelector('.hero-cus');\n        if (box) box.hidden = !box.hidden;\n        return;\n      }\n      if (e.target.closest('[data-custom-cancel]')) {\n        const box = el.querySelector('.hero-cus');\n        if (box) box.hidden = true;\n        return;\n      }\n      if (e.target.closest('[data-custom-go]')) {\n        const box = el.querySelector('.hero-cus');\n        if (!box) return;\n        const val = (k) => { const x = box.querySelector(`[data-cf=\"${k}\"]`); return x ? x.value.trim() : ''; };\n        const dp = box.querySelector('[data-cf=\"Át_chủ_bài\"]');\n        doSummon({\n          Tuỳ_chỉnh: true,\n          Nhân_vật: val('Nhân_vật'),\n          Xuất_xứ: val('Xuất_xứ'),\n          Giai_đoạn: val('Giai_đoạn'),\n          Phẩm_giai: val('Phẩm_giai'),\n          Ghi_chú: val('Ghi_chú'),\n          Uỷ_thác: val('Uỷ_thác'),\n          Át_chủ_bài: !!(dp && dp.checked),\n        });\n        return;\n      }\n      const c = e.target.closest('.hero-c');\n      if (c) {\n        const D = curS.Bàn_Tay_Vàng.Đánh_thuê;\n        const st = stateOf(D, curS);\n        if (st === 'on' || st === 'req') { U.toast(el, 'Đã có một vị đang trên đường đến hoặc đang nhập thân'); return; }\n        sel = c.dataset.n;\n        const h = findHero(sel);\n        el.querySelectorAll('.hero-c').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));\n        const box = el.querySelector('.hero-sum');\n        if (!box || !h) return;\n        box.hidden = false;\n        box.style.setProperty('--hc', h.Màu_chủ_đề || '#B994FF');\n        box.querySelector('.hero-sum-h b').textContent = h.Họ_tên;\n        const meta = box.querySelector('.hero-sum-meta');\n        if (meta) meta.textContent = `${h.Xuất_xứ} · ${h.Phẩm_giai} giai · Hồi ${Math.max(1, (h.Số_ngày_hồi || 14) - ((D['gia thành'] && D['gia thành'].Rút_ngắn_hồi) || 0))} ngày`;\n        const stgSel = box.querySelector('[data-stage]');\n        if (stgSel) {\n          const stages = Array.isArray(h.Giai_đoạn) ? h.Giai_đoạn : [];\n          stgSel.innerHTML = stages.map((s) => `<option value=\"${U.esc(s.Tên)}\">${U.esc(s.Tên)}(Chiến lực ${U.esc(s.战力文本 || fmtCap(s.Chiến_lực || 0))}）</option>`).join('');\n          // 预选不超过承载上限的最高阶段\n          let pickIdx = 0;\n          stages.forEach((s, i) => { if (Number(s.Chiến_lực || 0) <= D.Giới_hạn_chịu_tải) pickIdx = i; });\n          if (stages[pickIdx]) stgSel.value = stages[pickIdx].Tên;\n        }\n        if (st === 'cd') {\n          const dp = box.querySelector('.hero-sum-dp input');\n          if (dp && !dp.disabled) dp.checked = true;\n        }\n        return;\n      }\n      if (e.target.closest('[data-go]')) {\n        const box = el.querySelector('.hero-sum');\n        if (!box || !sel) { U.toast(el, 'Xin hãy chọn một nhân vật chính Chư Thiên trước'); return; }\n        const stgSel = box.querySelector('[data-stage]');\n        const dp = box.querySelector('.hero-sum-dp input');\n        doSummon({\n          Nhân_vật: sel,\n          Giai_đoạn: stgSel ? stgSel.value : '',\n          Uỷ_thác: box.querySelector('.hero-sum-in input').value.trim(),\n          Át_chủ_bài: !!(dp && dp.checked),\n        });\n      }\n    });\n  }\n\n  function dock(S, kit) {\n    const G = S && S.Bàn_Tay_Vàng;\n    if (!G || G.Loại !== 'Chư Thiên Đánh Thuê' || !G.Đánh_thuê) return null;\n    const D = G.Đánh_thuê, st = stateOf(D, S);\n    if (st === 'cd') {\n      const d = U.daysTo(S && S.Thời_không && S.Thời_không.Ngày_thế_giới, D.Hồi_đến);\n      return U.dockMark('hero', iconPath, `${d}<small>ngày</small>`, 'dim', `Chư Thiên Đánh Thuê · Hồi đến ${U.short(D.Hồi_đến)}`, kit, INFO.Tab);\n    }\n    if (st === 'on') return U.dockMark('hero', iconPath, U.esc(D.Đang_nhập_thân.Nhân_vật), 'hot', `Đang nhập thân · Vòng ${D.Đang_nhập_thân.Lượt_đã_qua} 轮`, kit, INFO.Tab);\n    if (st === 'req') return U.dockMark('hero', iconPath, 'Gõ cửa', 'hot', `Đã gõ cửa:${D.Yêu_cầu.Nhân_vật}`, kit, INFO.Tab);\n    return U.dockMark('hero', iconPath, '开', '', `Chư Thiên Đánh Thuê · Giới hạn chịu tải ${fmtCap(D.Giới_hạn_chịu_tải)}`, kit, INFO.Tab);\n  }\n\n  // ── 正文 <代打> 块渲染器 ──\n  function renderHeroProse(body, hc, kit) {\n    const paras = String(body || '').split(/\\n+/).map((x) => x.trim()).filter(Boolean);\n    return paras.map((line) => {\n      const parts = [];\n      const re = /\\{([^}]{1,16})\\}「([^」]*)」/gu;\n      let last = 0, m;\n      while ((m = re.exec(line))) {\n        if (m.index > last) parts.push(line.slice(last, m.index));\n        parts.push(kit.h('span', { class: 'qt-dlg', style: { '--hc': hc } },\n          kit.h('b', { text: m[1] }),\n          `「${m[2]}」`));\n        last = m.index + m[0].length;\n      }\n      if (last < line.length) parts.push(line.slice(last));\n      return kit.h('p', {}, parts);\n    });\n  }\n\n  const takeoverBlock = {\n    render(seg, kit) {\n      const { meta, body } = U.parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const D = st && st.Bàn_Tay_Vàng && st.Bàn_Tay_Vàng.Đánh_thuê;\n      const whoName = meta.Nhân_vật || (D && D.Đang_nhập_thân && D.Đang_nhập_thân.Nhân_vật) || 'Khách Chư Thiên';\n      const h = findHero(whoName);\n      const hc = (h && h.Màu_chủ_đề) || '#B994FF';\n      const u = D && D.Đang_nhập_thân && D.Đang_nhập_thân.Nhân_vật === whoName ? D.Đang_nhập_thân : null;\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      return kit.h('section', {\n        class: 'qt-blk qt-hero' + (t != null ? ' in' : ''),\n        style: { '--hc': hc, ...(t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : {}) },\n      },\n      kit.h('i', { class: 'qt-hero-g', 'aria-hidden': 'true', text: lastChar(whoName) }),\n      kit.h('i', { class: 'qt-hero-bar', 'aria-hidden': 'true' }),\n      kit.h('header', {},\n        kit.h('span', { class: 'qt-k', text: u && u.Át_chủ_bài ? 'Át chủ bài nhập thân' : 'Nhập thân' }),\n        kit.h('b', { text: whoName }),\n        kit.h('span', { text: [meta.Xuất_xứ, meta.Giai_đoạn].filter(Boolean).join(' · ') }),\n        u ? kit.h('em', { text: `第 ${u.Lượt_đã_qua} 轮` }) : null),\n      kit.h('div', { class: 'qt-body' }, renderHeroProse(body, hc, kit)));\n    },\n  };\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"hero\"]{background:radial-gradient(70% 50% at 80% 0%,rgba(185,148,255,.16),transparent 60%),radial-gradient(60% 40% at 0% 100%,rgba(255,211,107,.06),transparent 70%),linear-gradient(180deg,#0e0920,#05030c)}\n#dl-root .hero-sky{position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(1px 1px at 12% 18%,#fff9,transparent),radial-gradient(1px 1px at 33% 62%,#fff7,transparent),radial-gradient(1.4px 1.4px at 58% 22%,#FFD36Bcc,transparent),radial-gradient(1px 1px at 74% 70%,#fff8,transparent),radial-gradient(1px 1px at 88% 34%,#d9c8ffaa,transparent),radial-gradient(1.2px 1.2px at 22% 84%,#fff6,transparent),radial-gradient(1px 1px at 48% 92%,#fff6,transparent),radial-gradient(1px 1px at 92% 88%,#FFD36B99,transparent);background-size:340px 340px;animation:heroDrift 60s linear infinite}\n@keyframes heroDrift{to{background-position:340px 170px}}\n#dl-root .jp[data-sys=\"hero\"] .jp-hd{border-bottom-color:rgba(255,211,107,.25)}\n#dl-root .jp[data-sys=\"hero\"] .jp-nm b{color:#FFE7A8}\n#dl-root .hero-mk1{transform-origin:0 0;animation:jpSpin 30s linear infinite}#dl-root .hero-mk2{transform-origin:0 0;animation:jpSpin 12s linear infinite reverse}\n#dl-root .hero-gt{display:grid;grid-template-columns:220px 1fr;gap:22px;align-items:center}\n#dl-root .hero-door{position:relative;aspect-ratio:1}\n#dl-root .hero-door svg{position:relative;z-index:1;width:100%;height:100%;overflow:visible}\n#dl-root .hero-door .gold{fill:none;stroke:#FFD36B;stroke-width:1;opacity:.75}\n#dl-root .hero-door .vi{fill:none;stroke:#B994FF;stroke-width:1;opacity:.55}\n#dl-root .hero-door text{font:700 12px var(--serif);fill:#d9c8ff;text-anchor:middle;opacity:.7}\n#dl-root .hero-door .g1{transform-origin:0 0;animation:jpSpin 50s linear infinite}\n#dl-root .hero-door .g2{transform-origin:0 0;animation:jpSpin 34s linear infinite reverse}\n#dl-root .hero-door .g3{transform-origin:0 0;animation:jpSpin 14s linear infinite}\n#dl-root .hero-door .vx{transform-origin:0 0;animation:jpSpin 9s linear infinite;opacity:.45;transition:opacity .6s}\n#dl-root .hero-door .arm{fill:none;stroke:#fff;stroke-width:1.2;opacity:.35}\n#dl-root .hero-door .who{font:900 44px var(--serif);fill:#fff;opacity:1;filter:drop-shadow(0 0 10px var(--hc));animation:heroWho 2.4s ease-in-out infinite}\n@keyframes heroWho{50%{opacity:.75}}\n#dl-root .hero-gt[data-st=\"req\"] .vx,#dl-root .hero-gt[data-st=\"on\"] .vx{opacity:1;animation-duration:3s}\n#dl-root .hero-gt[data-st=\"on\"] .g3{animation-duration:4s}\n#dl-root .hero-beam{position:absolute;left:50%;bottom:50%;z-index:0;width:60px;height:0;margin-left:-30px;background:linear-gradient(0deg,var(--hc),color-mix(in srgb,var(--hc) 40%,transparent) 40%,transparent);filter:blur(6px);opacity:0;pointer-events:none}\n#dl-root .hero-gt[data-st=\"on\"] .hero-beam,#dl-root .hero-gt[data-st=\"req\"] .hero-beam{height:120%;opacity:.45;animation:heroBeam 2.6s ease-in-out infinite}\n#dl-root .hero-gt.open .hero-beam{animation:heroOpen 1.8s cubic-bezier(.2,.7,.2,1) both}\n@keyframes heroBeam{50%{opacity:.7;width:76px;margin-left:-38px}}\n@keyframes heroOpen{0%{height:0;opacity:0;width:20px;margin-left:-10px}25%{height:500px;opacity:1;width:100px;margin-left:-50px;filter:blur(3px)}100%{height:120%;opacity:.45;width:60px;margin-left:-30px}}\n#dl-root .hero-frost{position:absolute;inset:6%;z-index:2;border-radius:50%;opacity:0;pointer-events:none;background:radial-gradient(circle,rgba(200,230,255,.08),rgba(170,210,255,.28) 70%,transparent 72%),repeating-conic-gradient(from 10deg,rgba(220,240,255,.22) 0 2deg,transparent 2deg 30deg);transition:opacity .7s}\n#dl-root .hero-gt[data-st=\"cd\"] .hero-frost{opacity:1}\n#dl-root .hero-gt[data-st=\"cd\"] .hero-door svg{filter:grayscale(.7) brightness(.7) hue-rotate(40deg)}\n#dl-root .hero-st{margin:0;font:900 21px/1.1 var(--serif);letter-spacing:.26em;color:#FFE7A8;text-shadow:0 0 16px rgba(255,211,107,.4)}\n#dl-root .hero-gt[data-st=\"cd\"] .hero-st{color:#bfe0ff;text-shadow:0 0 16px rgba(160,210,255,.5)}\n#dl-root .hero-gt[data-st=\"on\"] .hero-st,#dl-root .hero-gt[data-st=\"req\"] .hero-st{color:var(--hc);text-shadow:0 0 16px var(--hc)}\n#dl-root .hero-who{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:8px 0 0}\n#dl-root .hero-who b{font:900 19px/1 var(--serif);color:#fff}#dl-root .hero-who span{font:600 11.5px var(--mono);color:rgba(244,239,230,.72)}\n#dl-root .hero-rd{display:flex;align-items:center;gap:4px;margin:8px 0 0;font-size:11.5px;color:rgba(244,239,230,.6)}\n#dl-root .hero-rd i{width:16px;height:6px;background:rgba(255,255,255,.1);transform:skewX(-20deg)}\n#dl-root .hero-rd i.on{background:var(--hc);box-shadow:0 0 6px var(--hc)}\n#dl-root .hero-rd span{margin-left:8px}\n#dl-root .hero-q{margin:6px 0 0;font:13px/1.6 var(--serif);color:#f4efe6}\n#dl-root .hero-n{margin:6px 0 0;font-size:12.5px;color:rgba(244,239,230,.72)}\n#dl-root .hero-cd{display:flex;align-items:baseline;gap:8px;margin:8px 0 0}\n#dl-root .hero-cd b{font:800 38px/1 var(--mono);color:#bfe0ff;text-shadow:0 0 14px rgba(160,210,255,.6)}\n#dl-root .hero-cd span{color:rgba(244,239,230,.72);font-size:12.5px}\n#dl-root .hero-kv{display:grid;grid-template-columns:repeat(4,auto);justify-content:start;gap:4px 20px;margin:12px 0 0;padding-top:10px;border-top:1px solid rgba(255,211,107,.18)}\n#dl-root .hero-kv dt{font:600 10px/1.6 var(--mono);letter-spacing:.18em;color:rgba(244,239,230,.52)}\n#dl-root .hero-kv dd{margin:0;font:700 15px/1.2 var(--mono);color:#fff}#dl-root .hero-kv dd small{font-size:11px;color:rgba(244,239,230,.52)}\n#dl-root .hero-kv dd.gold{color:#FFD36B;text-shadow:0 0 10px rgba(255,211,107,.6)}#dl-root .hero-kv dd.used{color:rgba(244,239,230,.45);text-decoration:line-through}\n#dl-root .hero-wl-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}\n#dl-root .hero-wl-hd .jp-st{margin:0;flex:1}\n#dl-root .hero-cus-btn{height:26px;padding:0 10px;font-size:11.5px}\n#dl-root .hero-filt{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}\n#dl-root .hero-filt button{height:24px;padding:0 10px;border:1px solid rgba(185,148,255,.28);border-radius:3px;background:rgba(16,10,32,.6);color:rgba(244,239,230,.75);font:600 11px/1 var(--mono);cursor:pointer}\n#dl-root .hero-filt button[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 42%,transparent)}\n#dl-root .hero-filt button[aria-pressed=\"true\"]{border-color:#FFD36B;color:#0e0920;background:#FFD36B}\n#dl-root .hero-filt button[data-tier][aria-pressed=\"true\"]{border-color:var(--c1);color:#0e0920;background:var(--c1)}\n#dl-root .hero-filt button[data-ft=\"彩\"]{border-color:transparent;background:linear-gradient(rgba(16,10,32,.86),rgba(16,10,32,.86)) padding-box,var(--rb) border-box}\n#dl-root .hero-filt button[data-ft=\"彩\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}\n#dl-root .hero-filt button[data-ft=\"彩\"][aria-pressed=\"true\"]{border-color:transparent;background:var(--rb);color:#0e0920;font-weight:800}\n#dl-root .hero-filt button[data-ft=\"彩\"][aria-pressed=\"true\"]>span{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#0e0920;-webkit-text-fill-color:#0e0920}\n#dl-root .hero-cus{margin-bottom:12px;padding:12px;border:1px solid rgba(185,148,255,.45);border-radius:3px;background:rgba(18,12,38,.85);display:grid;gap:8px}\n#dl-root .hero-cus[hidden]{display:none}\n#dl-root .hero-cus-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#dl-root .hero-cus label{display:grid;gap:4px;font-size:11px;color:rgba(244,239,230,.72)}\n#dl-root .hero-cus-act{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:flex-end}\n#dl-root .hero-cus-act .hero-sum-dp{margin-right:auto}\n#dl-root .hero-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(146px,1fr));gap:8px}\n#dl-root .hero-c{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:140px;padding:10px 11px;text-align:left;border:1px solid color-mix(in srgb,var(--hc) 35%,transparent);border-radius:3px;background:linear-gradient(170deg,color-mix(in srgb,var(--hc) 20%,#0b0718),#07040f 70%);overflow:hidden;cursor:pointer;transition:transform .25s,border-color .25s,box-shadow .25s}\n#dl-root .hero-c::before{content:\"\";position:absolute;left:0;right:0;top:0;height:2px;background:var(--hc);box-shadow:0 0 10px var(--hc)}\n#dl-root .hero-c:hover{transform:translateY(-2px);border-color:var(--hc);box-shadow:0 8px 20px -8px var(--hc)}\n#dl-root .hero-c[aria-pressed=\"true\"]{border-color:var(--hc);box-shadow:0 0 0 1px var(--hc),0 0 22px -4px var(--hc)}\n#dl-root .hero-c-g{position:absolute;right:-6px;bottom:-22px;z-index:-1;font:900 96px/1 var(--serif);font-style:normal;color:transparent;-webkit-text-stroke:1px color-mix(in srgb,var(--hc) 55%,transparent);opacity:.55}\n#dl-root .hero-c-t{padding:1px 5px;font:800 10px/1.4 var(--mono);color:#0b0b10;background:var(--c1,#ccc);border-radius:2px}\n#dl-root .hero-c[data-tier=\"Thải\"] .hero-c-t{background:var(--rb);color:#0b0b10}\n#dl-root .hero-c b{margin-top:4px;font:900 16px/1.2 var(--serif);letter-spacing:.08em;color:#fff;text-shadow:0 0 10px var(--hc)}\n#dl-root .hero-c-s{font:600 11px/1.4 var(--serif);color:var(--hc)}\n#dl-root .hero-c-l{font:500 10.5px/1.4 var(--mono);color:rgba(244,239,230,.58)}\n#dl-root .hero-c-p{margin-top:auto;padding-top:5px;font-size:11px;line-height:1.45;color:rgba(244,239,230,.72);display:block;-webkit-line-clamp:unset;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .hero-wl[data-frost] .hero-c{filter:saturate(.3) brightness(.72)}\n#dl-root .hero-sum{display:grid;grid-template-columns:1fr auto;gap:8px 14px;align-items:center;margin-top:12px;padding:12px 14px;border:1px solid var(--hc);border-radius:3px;background:linear-gradient(90deg,color-mix(in srgb,var(--hc) 14%,transparent),rgba(10,6,22,.85))}\n#dl-root .hero-sum[hidden]{display:none}\n#dl-root .hero-sum-h{margin:0;grid-column:1/-1;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font:700 13px/1.3 var(--serif);color:rgba(244,239,230,.75)}\n#dl-root .hero-sum-h b{color:var(--hc);font-size:16px}\n#dl-root .hero-sum-h span{font:500 11px var(--mono);color:rgba(244,239,230,.58)}\n#dl-root .hero-sum-stg,#dl-root .hero-sum-in{display:flex;align-items:center;gap:8px;font-size:12px;color:rgba(244,239,230,.75)}\n#dl-root .hero-sum-stg select{flex:1;min-width:0}\n#dl-root .hero-sum-in{border-bottom:1px solid color-mix(in srgb,var(--hc) 50%,transparent)}\n#dl-root .hero-sum-in span{font:700 12px var(--serif);letter-spacing:.16em;color:var(--hc);flex:none}\n#dl-root .hero-sum-in input{flex:1;min-width:0;padding:6px 0;font:13.5px var(--serif);color:#fff;background:none;border:0;outline:0}\n#dl-root .hero-sum-dp{display:flex;align-items:center;gap:8px;font-size:12px;color:#FFD36B;cursor:pointer}\n#dl-root .hero-sum-dp input{accent-color:#FFD36B}\n#dl-root .hero-sum .jp-btn.pri{grid-row:2/5;grid-column:2;--s1:var(--hc);--s2:#0b0718;--sg:var(--hc);min-height:48px;padding:0 22px}\n#dl-root .hero-rec{display:grid;gap:5px;margin:0;padding:0;list-style:none}\n#dl-root .hero-rec li{display:grid;grid-template-columns:auto auto 1fr auto;gap:10px;align-items:baseline;font-size:12px;color:rgba(244,239,230,.58)}\n#dl-root .hero-rec b{font:700 13px var(--serif);color:#FFE7A8}#dl-root .hero-rec p{margin:0;color:rgba(244,239,230,.78)}#dl-root .hero-rec time{font-family:var(--mono)}\n@container jp (max-width:560px){\n#dl-root .hero-gt{grid-template-columns:120px 1fr;gap:14px;align-items:start}\n#dl-root .hero-kv{grid-template-columns:repeat(2,auto);grid-column:1/-1}\n#dl-root .hero-cards{grid-template-columns:repeat(2,1fr)}\n#dl-root .hero-cus-grid{grid-template-columns:1fr}\n#dl-root .hero-sum{grid-template-columns:1fr}#dl-root .hero-sum .jp-btn.pri{grid-row:auto;grid-column:auto}\n#dl-root .hero-rec li{grid-template-columns:auto 1fr auto}#dl-root .hero-rec li span{display:none}\n}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .hero-sky,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .hero-door g,\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .hero-beam{animation:none!important}\n\n/* 正文 <代打> 块 */\n[data-dlp-theme] .qt-hero{position:relative;overflow:hidden;margin:16px 0;padding:14px 18px 14px 26px;border:1px solid color-mix(in srgb,var(--hc,#B994FF) 42%,transparent);border-radius:3px;background:linear-gradient(100deg,color-mix(in srgb,var(--hc,#B994FF) 16%,#0b0812),#08060d 62%);isolation:isolate}\n[data-dlp-theme] .qt-hero-bar{position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(0deg,var(--hc,#B994FF),#fff 50%,var(--hc,#B994FF));background-size:100% 200%;box-shadow:0 0 16px var(--hc,#B994FF);animation:qtHeroBar 2.2s linear infinite}\n@keyframes qtHeroBar{to{background-position:0 -200%}}\n[data-dlp-theme] .qt-hero-g{position:absolute;right:-8px;bottom:-32px;z-index:-1;font:900 150px/1 var(--dlp-serif,serif);font-style:normal;color:transparent;-webkit-text-stroke:1.5px color-mix(in srgb,var(--hc,#B994FF) 45%,transparent);opacity:.6;pointer-events:none}\n[data-dlp-theme] .qt-hero header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}\n[data-dlp-theme] .qt-hero .qt-k{padding:2px 7px;font:800 10.5px/1.4 ui-monospace,Consolas,monospace;color:#0b0812;background:var(--hc,#B994FF);letter-spacing:.22em;border-radius:2px}\n[data-dlp-theme] .qt-hero header b{font:900 18px/1 var(--dlp-serif,serif);letter-spacing:.12em;color:#fff;text-shadow:0 0 10px var(--hc,#B994FF)}\n[data-dlp-theme] .qt-hero header span:not(.qt-k){font:600 11.5px/1 ui-monospace,Consolas,monospace;color:var(--hc,#B994FF)}\n[data-dlp-theme] .qt-hero header em{margin-left:auto;padding:2px 7px;font:700 10.5px/1.4 ui-monospace,Consolas,monospace;font-style:normal;color:#0b0812;background:var(--hc,#B994FF);border-radius:2px}\n[data-dlp-theme] .qt-hero .qt-body p{margin:6px 0;color:#e6e1ee;line-height:1.78}\n[data-dlp-theme] .qt-hero .qt-dlg{color:#fff}[data-dlp-theme] .qt-hero .qt-dlg b{color:var(--hc,#B994FF);margin-right:2px}\n:is([data-dlp-motion=\"reduced\"],[data-dlp-motion=\"off\"]) .qt-hero-bar{animation:none!important}\n@media (prefers-reduced-motion:reduce){[data-dlp-theme] .qt-hero-bar{animation:none!important}}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { Hệ_thống: U.systemBlock, Đánh_thuê: takeoverBlock },\n    bar: { tab: INFO.Tab, iconPath, when: U.mine, page, dock },\n  };\n}\n\nreturn DLGF_PAGE_诸天代打(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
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
let destroyed = false;
const rootSchema = gfRootSchema(z, GF, gfSchema, () => (liveVars && liveVars.stat_data) || null, () => destroyed);
function registerSchema() {
  try {
    const reg = W.__DL_EXT_SCHEMAS__ || (W.__DL_EXT_SCHEMAS__ = { core: {}, gf: {} });
    if (reg && reg.gf) reg.gf[GF] = gfSchema;
  } catch (_) { /* ignore */ }
  try { window.registerVariableSchema = undefined; } catch (_) {
    try { Object.defineProperty(window, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* 只影响变量管理器显示 */ }
  }
  // 紧挨着 mvu_zod 前后登记并纳入 listen/stops，保证 destroy() 清零事件监听（同时 rootSchema 内有 isDestroyed 短路守卫）
  listen('mag_variable_initialized', (vars) => { liveVars = vars; });
  listen('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  listen('mag_variable_initialized', () => { liveVars = null; });
  listen('mag_command_parsed_for_zod', () => { liveVars = null; });
}

function isExternalRepairTurn(vars) {
  try { return typeof W.__DL_IS_EXTERNAL_REPAIR__ === 'function' && W.__DL_IS_EXTERNAL_REPAIR__(vars) === true; } catch (_) { return false; }
}

function guard(vars, before) {
  if (destroyed) return;
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const beforeStat = before && before.stat_data;
  const was = !!(beforeStat && beforeStat.Bàn_Tay_Vàng && beforeStat.Bàn_Tay_Vàng.Loại === GF);
  const is = !!(after.Bàn_Tay_Vàng && after.Bàn_Tay_Vàng.Loại === GF);
  if (!was && !is) return;
  const externalRepair = isExternalRepairTurn(vars);
  const r = guardGf(GF, gfSchema, after, beforeStat, { externalRepair });
  if (r) {
    after.Bàn_Tay_Vàng = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  if (after.Bàn_Tay_Vàng && after.Bàn_Tay_Vàng.Loại === GF) {
    const keep = JSON.parse(JSON.stringify(after.Bàn_Tay_Vàng));
    try {
      gfOnUpdatedCommon(GF, after, beforeStat, { externalRepair });
      if (!externalRepair && typeof GF_DEF.onUpdated === 'function') GF_DEF.onUpdated(after, beforeStat);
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
function currentChatId() {
  const c = ctx();
  try { return String((c && (c.getCurrentChatId ? c.getCurrentChatId() : c.chatId)) || ''); } catch (_) { return ''; }
}
function floorSwipeOf(floor) {
  const c = ctx(), list = c && Array.isArray(c.chat) ? c.chat : [];
  const m = list[floor];
  return m ? (m.swipe_id != null ? m.swipe_id : 0) : null;
}
function floorFingerprintOf(floor) {
  const c = ctx(), list = c && Array.isArray(c.chat) ? c.chat : [];
  const m = list[floor];
  if (!m || typeof m !== 'object') return '';
  const txt = String(m.mes == null ? '' : m.mes);
  let h = 2166136261;
  for (let i = 0; i < txt.length; i += 1) {
    h ^= txt.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const sd = m.send_date == null ? '' : String(m.send_date);
  const gs = m.gen_started == null ? '' : String(m.gen_started);
  return `${txt.length}:${(h >>> 0).toString(36)}:${sd}:${gs}`;
}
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
        return { floor: i, data: v, stat: v.stat_data, swipeId: m.swipe_id != null ? m.swipe_id : 0, fingerprint: floorFingerprintOf(i) };
      }
    } catch (_) { /* 这一层没有变量 */ }
  }
  return null;
}
function latestStat() {
  const hit = latestAiFloor();
  return hit ? hit.stat : null;
}
function isSameTarget(snap, curHit) {
  if (!snap) return false;
  if (currentChatId() !== snap.chatId) return false;
  const cur = curHit || latestAiFloor();
  if (!cur || cur.floor !== snap.floor) return false;
  if (cur.swipeId !== snap.swipeId) return false;
  if (snap.fingerprint != null && cur.fingerprint !== snap.fingerprint) return false;
  return true;
}
function isPlainObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}
function deepEq(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch (_) { return false; }
}
function cloneJson(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}
// 将动作副本上相对于 before 的实际改动增量合入最新楼层变量：
// 1) 未被本动作改动的路径完全保留 latest（玩家等待期间手改的无关变量 100% 保留）
// 2) 非金手指子树中，若玩家在等待期间已手改了同一字段，优先尊重玩家手改
function mergeActionNode(beforeVal, actedVal, latestVal, forceGf) {
  if (deepEq(actedVal, beforeVal)) return latestVal;
  if (isPlainObj(beforeVal) && isPlainObj(actedVal) && isPlainObj(latestVal)) {
    const out = cloneJson(latestVal);
    const keys = new Set([...Object.keys(beforeVal), ...Object.keys(actedVal)]);
    for (const k of keys) {
      const inBefore = Object.prototype.hasOwnProperty.call(beforeVal, k);
      const inActed = Object.prototype.hasOwnProperty.call(actedVal, k);
      const inLatest = Object.prototype.hasOwnProperty.call(latestVal, k);
      if (inBefore && !inActed) {
        if (forceGf || !inLatest || deepEq(latestVal[k], beforeVal[k])) delete out[k];
      } else if (!inBefore && inActed) {
        if (forceGf || !inLatest || deepEq(latestVal[k], beforeVal[k])) out[k] = cloneJson(actedVal[k]);
      } else if (!deepEq(actedVal[k], beforeVal[k])) {
        out[k] = mergeActionNode(beforeVal[k], actedVal[k], latestVal[k], forceGf);
      }
    }
    return out;
  }
  if (forceGf || latestVal === undefined || deepEq(latestVal, beforeVal)) return cloneJson(actedVal);
  return latestVal;
}
function mergeActionStat(beforeStat, actedStat, latestStat) {
  if (!isPlainObj(beforeStat) || !isPlainObj(actedStat) || !isPlainObj(latestStat)) return actedStat;
  const out = cloneJson(latestStat);
  const keys = new Set([...Object.keys(beforeStat), ...Object.keys(actedStat)]);
  for (const k of keys) {
    const inBefore = Object.prototype.hasOwnProperty.call(beforeStat, k);
    const inActed = Object.prototype.hasOwnProperty.call(actedStat, k);
    const inLatest = Object.prototype.hasOwnProperty.call(latestStat, k);
    const isGf = k === 'Bàn_Tay_Vàng';
    if (inBefore && !inActed) {
      if (isGf || !inLatest || deepEq(latestStat[k], beforeStat[k])) delete out[k];
    } else if (!inBefore && inActed) {
      if (isGf || !inLatest || deepEq(latestStat[k], beforeStat[k])) out[k] = cloneJson(actedStat[k]);
    } else if (!deepEq(actedStat[k], beforeStat[k])) {
      out[k] = mergeActionNode(beforeStat[k], actedStat[k], latestStat[k], isGf);
    }
  }
  return out;
}
function currentGf() {
  const rec = openingRecord();
  if (rec) {
    for (const g of [rec.Bàn_Tay_Vàng, rec.草稿 && rec.草稿.Bàn_Tay_Vàng]) {
      if (g === NO_GF) return null;
      if (isValidGfId(g)) return g;
    }
  }
  return chatGf(rec, latestStat());
}
const active = () => currentGf() === GF;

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

const BG_GEN_TIMEOUT = 60000;
let writing = false;
let writingSession = 0;
let activeBgGen = null;

function stopGenId(id) {
  if (!id) return;
  try {
    if (typeof stopGenerationById === 'function') { stopGenerationById(id); return; }
    if (W && W.TavernHelper && typeof W.TavernHelper.stopGenerationById === 'function') W.TavernHelper.stopGenerationById(id);
  } catch (_) { /* 已结束 */ }
}

function cancelActive(reason) {
  writingSession += 1;
  writing = false;
  const cur = activeBgGen;
  activeBgGen = null;
  if (cur) {
    if (cur.id) stopGenId(cur.id);
    if (typeof cur.cancel === 'function') {
      try { cur.cancel(reason || 'Đã huỷ thao tác nền'); } catch (_) { /* ignore */ }
    }
  }
}

/** 后台生成桥（D5）：优先借用斗罗小手机接口，未启用时走静默 generateRaw（带唯一 ID、60s 超时与主动取消） */
async function backgroundGenerate(messages, opts = {}) {
  const timeoutMs = Math.max(5000, Number(opts.timeoutMs) || BG_GEN_TIMEOUT);
  const raceCancelable = (workPromise, genId) => {
    let timer = 0;
    let cancelFn = null;
    const _setTimeout = typeof setTimeout === 'function' ? setTimeout : (W && W.setTimeout);
    const _clearTimeout = typeof clearTimeout === 'function' ? clearTimeout : (W && W.clearTimeout);
    const guard = new Promise((_, reject) => {
      cancelFn = (msg) => reject(new Error(msg || 'Đã huỷ lượt sinh nền'));
      if (typeof _setTimeout === 'function') {
        timer = _setTimeout(() => {
          if (genId) stopGenId(genId);
          reject(new Error(`Lượt sinh nền quá giờ (${Math.round(timeoutMs / 1000)} giây), đã tự huỷ`));
        }, timeoutMs);
      }
    });
    const entry = { id: genId || '', cancel: cancelFn };
    activeBgGen = entry;
    return Promise.race([workPromise, guard]).finally(() => {
      if (timer && typeof _clearTimeout === 'function') _clearTimeout(timer);
      if (activeBgGen === entry) activeBgGen = null;
    });
  };
  try {
    const ph = W.__DL_PHONE__;
    if (ph && typeof ph.generate === 'function') {
      return await raceCancelable(Promise.resolve(ph.generate(messages, opts)), '');
    }
  } catch (e) {
    if ((e && e.fromPhoneApi) || /已取消|超时|[Đđ]ã (?:huỷ|hủy)|[Qq]uá giờ|Đợi \d+ phút/u.test(String((e && e.message) || ''))) throw e;
  }
  if (typeof generateRaw === 'function') {
    const genId = `dl-gf-${GF}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const out = await raceCancelable(Promise.resolve(generateRaw({
      generation_id: genId,
      ordered_prompts: messages,
      should_stream: false,
      should_silence: true,
      ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}),
    })), genId);
    return { text: String(out || ''), via: 'tavern' };
  }
  throw new Error('Môi trường hiện tại không có giao diện tạo hậu đài khả dụng (vừa chưa bật điện thoại Đấu La, vừa không tìm thấy generateRaw)');
}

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
  const targetSnap = { chatId: currentChatId(), floor: hit.floor, swipeId: hit.swipeId, fingerprint: hit.fingerprint };
  const mySession = ++writingSession;
  writing = true;
  try {
    const beforeData = cloneJson(hit.data);
    const next = cloneJson(hit.data);
    const stat = next.stat_data;
    let res;
    if (action === 'Đổi khẩu khí') {
      res = gfApplyTone(stat.Bàn_Tay_Vàng, GF, payload);
    } else if (action === 'Bỏ Chờ nhập') {
      res = gfDiscardPending(stat.Bàn_Tay_Vàng, payload);
    } else if (action === 'Xoá nhiệm vụ') {
      res = gfDeleteTask(stat.Bàn_Tay_Vàng, payload);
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
    if (destroyed || writingSession !== mySession) return { ok: false, why: 'Thao tác đã huỷ hoặc script đã gỡ, không ghi lại' };
    const latestHit = latestAiFloor();
    if (!isSameTarget(targetSnap, latestHit)) {
      return { ok: false, why: 'Trong lúc chờ đã đổi cuộc trò chuyện, tầng hoặc bản trả lời (swipe); đã dừng ghi để khỏi ghi đè' };
    }
    const mergedData = cloneJson(latestHit.data);
    mergedData.stat_data = mergeActionStat(beforeData.stat_data, stat, mergedData.stat_data);
    const parsed = gfSchema.safeParse(mergedData.stat_data.Bàn_Tay_Vàng);
    if (!parsed.success) return { ok: false, why: 'Kết quả ghi chưa qua kiểm tra cấu trúc' };
    mergedData.stat_data.Bàn_Tay_Vàng = parsed.data;
    await writeFloor(latestHit.floor, mergedData);
    if (typeof GF_DEF.afterAct === 'function') {
      try { GF_DEF.afterAct(action, res, mergedData.stat_data, { W, D, floor: latestHit.floor }); } catch (e) { console.warn(`[${NAME}] Lỗi đồng bộ sau khi ghi`, e); }
    }
    if (!opts.deferRefresh) syncBar();
    return { ...res, ok: true, stat: mergedData.stat_data, floor: latestHit.floor };
  } catch (e) {
    console.error(`[${NAME}] Thao tác ${action} thất bại`, e);
    return { ok: false, why: `Thao tác thất bại:${(e && e.message) || e}` };
  } finally {
    if (writingSession === mySession) writing = false;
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
    cancel: (reason) => cancelActive(reason),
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
function destroy() {
  if (destroyed) return;
  destroyed = true;
  cancelActive('Script Bàn Tay Vàng đã gỡ cài đặt');
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
  if (typeof GF_DEF.onDestroy === 'function') {
    try { GF_DEF.onDestroy({ W, D }); } catch (_) { /* 已清理 */ }
  }
  unmount();
  try { if (W.__DL_EXT_SCHEMAS__ && W.__DL_EXT_SCHEMAS__.gf && W.__DL_EXT_SCHEMAS__.gf[GF] === gfSchema) delete W.__DL_EXT_SCHEMAS__.gf[GF]; } catch (_) { /* ignore */ }
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
  W[GLOBAL] = {
    destroy, refresh, act, cancel: (reason) => cancelActive(reason),
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
    status: () => ({ Bàn_Tay_Vàng: GF, Phiên_hiện_tại: currentGf(), Đang_hiển_thị: !!mounted }),
  };
  registerSchema();
  let mainGenArm = null;
  for (const k of Object.keys(EVENTS)) on(k, (arg1, _arg2, arg3) => {
    if (k === 'CHAT_CHANGED') {
      mainGenArm = null;
      cancelActive('Đã chuyển cuộc trò chuyện, thao tác nền cũ đã dừng');
      if (typeof GF_DEF.onChatChanged === 'function') {
        try { GF_DEF.onChatChanged({ W, D }); } catch (e) { console.warn(`[${NAME}] Dọn dẹp khi chuyển cuộc trò chuyện thất bại`, e); }
      }
    } else if (k === 'GENERATION_STARTED') {
      if (!arg3 && arg1 !== 'quiet') mainGenArm = { at: Date.now(), type: String(arg1 || 'normal') };
    } else if (k === 'GENERATION_ENDED' || k === 'GENERATION_STOPPED') {
      mainGenArm = null;
    }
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
  if (typeof GF_DEF.beforeGeneration === 'function') {
    const evGen = (window.tavern_events || W.tavern_events || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS';
    listen(evGen, async (type, _opts, dryRun) => {
      const armed = mainGenArm && Date.now() - mainGenArm.at <= 5000;
      const genType = String(type || (mainGenArm && mainGenArm.type) || 'normal');
      mainGenArm = null;
      if (destroyed || dryRun || !armed || genType === 'quiet' || genType === 'impersonate' || genType === 'regenerate' || genType === 'swipe' || !active() || writing) return;
      await GF_DEF.beforeGeneration({
        W, D,
        async settleBeforeSend(mutator) {
          if (writing) return;
          const hit = latestAiFloor();
          if (!hit || !hit.stat || !hit.stat.Bàn_Tay_Vàng || hit.stat.Bàn_Tay_Vàng.Loại !== GF) return;
          const targetSnap = { chatId: currentChatId(), floor: hit.floor, swipeId: hit.swipeId, fingerprint: hit.fingerprint };
          const mySession = ++writingSession;
          writing = true;
          try {
            const beforeData = cloneJson(hit.data);
            const next = cloneJson(hit.data);
            const changedItems = mutator(next.stat_data);
            const latestHit = latestAiFloor();
            if (Array.isArray(changedItems) && changedItems.length && !destroyed && writingSession === mySession && isSameTarget(targetSnap, latestHit)) {
              const mergedData = cloneJson(latestHit.data);
              mergedData.stat_data = mergeActionStat(beforeData.stat_data, next.stat_data, mergedData.stat_data);
              const parsed = gfSchema.safeParse(mergedData.stat_data.Bàn_Tay_Vàng);
              if (parsed.success) mergedData.stat_data.Bàn_Tay_Vàng = parsed.data;
              await writeFloor(latestHit.floor, mergedData);
              syncBar();
            }
          } catch (e) { console.warn(`[${NAME}] Tiền xử lý nhập sổ trước khi gửi thất bại`, e); }
          finally { if (writingSession === mySession) writing = false; }
        },
      });
    });
  }
  if (typeof GF_DEF.onWorldbookUpdated === 'function') {
    const evWb = (window.tavern_events || W.tavern_events || {}).WORLDINFO_UPDATED || 'worldinfo_updated';
    listen(evWb, () => { if (!destroyed) GF_DEF.onWorldbookUpdated(); });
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
