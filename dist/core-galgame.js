// 斗罗远程正文 core-galgame.js 4.1.11
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();
function registerDLExt(type, def) {
  const payload = { type, def, scriptWin: window, registerMvuSchema };
  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);
  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);
}

// Bản Việt (mod_galgame_vi.py): chỉ khai báo biến và giao diện; cốt truyện, thưởng phạt, thân phận, chung cuộc do worldbook hướng dẫn AI cập nhật.
const ID = 'Galgame';
const initial = () => ({ Hạt_nhân: ID, Hồ_sơ_chinh_phục: [], Ghi_chép_thần_thưởng: [], Ghi_chép_thần_phạt: [], Kết_cục: null });

// Bản Việt: nhãn dòng "khoá｜giá trị" trong tag có thể là tiếng Trung, nhãn Việt ("Nhân vật") hoặc tên biến ("Nhân_vật").
const META_ZH = { 场面: 'Khung_cảnh', 对象: 'Đối_tượng', 人物: 'Nhân_vật', 判定: 'Phán_định', 所得: 'Thu_hoạch', 奖励: 'Phần_thưởng', 类型: 'Loại', 落点: 'Điểm_rơi', 内容: 'Nội_dung', 抽中: 'Nội_dung', 惩罚: 'Trừng_phạt', 状态: 'Trạng_thái', 死因: 'Nguyên_nhân_chết', 下手: 'Hung_thủ', 编号: 'Mã_số' };
const META_VI = new Map(Object.values(META_ZH).map(v => [v.toLowerCase().replace(/_/g, ' '), v]));
META_VI.set('cảnh', 'Khung_cảnh');
const metaKey = k => { const t = String(k ?? '').trim(); if (Object.prototype.hasOwnProperty.call(META_ZH, t)) return META_ZH[t]; return META_VI.get(t.toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ')) || t; };
const metaOf = raw => { const out = {}; for (const [k, v] of Object.entries(raw || {})) { const key = metaKey(k); if (!(key in out)) out[key] = v; } return out; };
// Giá trị lưu trong biến: bản Việt, vẫn nhận giá trị tiếng Trung của bản gốc.
const DONE = new Set(['chinh phục thành công', '攻略完成']);
const FAIL = new Set(['chinh phục thất bại', '攻略失败']);
const YES = new Set(['có', '是']);
const NO = new Set(['không', '否']);
const norm = v => String(v ?? '').trim().toLowerCase();
const isDone = v => DONE.has(norm(v)) || DONE.has(String(v ?? '').trim());
const isFail = v => FAIL.has(norm(v)) || FAIL.has(String(v ?? '').trim());
const isYes = v => YES.has(norm(v));
const isNo = v => NO.has(norm(v));
const labelOf = k => String(k).replace(/_/g, ' ');
const VAL_ZH = { 攻略中: 'đang chinh phục', 攻略完成: 'chinh phục thành công', 攻略失败: 'chinh phục thất bại', 男: 'nam', 女: 'nữ', 斗1: 'Đấu La 1', 斗2: 'Đấu La 2', 斗3: 'Đấu La 3', 斗4: 'Đấu La 4' };
const valOf = v => { const t = String(v ?? '').trim(); return Object.prototype.hasOwnProperty.call(VAL_ZH, t) ? VAL_ZH[t] : t; };


// Chỉ điền lựa chọn hiện tại vào khung nhập khi bấm, không phán xét câu trả lời.
function fillChoice(W, inner, letter, answer) {
  const chat = W.SillyTavern?.getContext?.()?.chat;
  const last = Array.isArray(chat) ? chat.filter(m => !m?.is_system).at(-1) : null;
  const blocks = [...String(last?.mes ?? '').matchAll(/<心动选项>((?:(?!<心动选项>)[\s\S])*?)<\/心动选项>/gu)];
  const want = String(inner).trim();
  if (!last || last.is_user || !blocks.some(b => b[1].trim() === want)) {
    W.toastr?.warning?.('Lựa chọn này không còn thuộc lượt hội thoại hiện tại.');
    return;
  }
  const input = W.document.getElementById('send_textarea');
  if (!input || input.disabled || input.readOnly) return;
  const value = `${letter}. ${answer}`;
  const set = Object.getOwnPropertyDescriptor(W.HTMLTextAreaElement.prototype, 'value')?.set;
  if (set) set.call(input, value); else input.value = value;
  input.dispatchEvent(new W.Event('input', { bubbles: true }));
  input.focus();
}

const css = `
.dlc-gal-panel,.dlc-gal-block { --gal-bg:#211a2a; --gal-ink:#f8eef3; --gal-muted:#cbb8c9; --gal-accent:#edb3cd; --gal-gold:#f2d39a; --gal-line:#edb3cd30; box-sizing:border-box; position:relative; isolation:isolate; min-width:0; color:var(--gal-ink); font-family:inherit; line-height:1.6; overflow-wrap:anywhere; border:1px solid var(--gal-line); border-radius:15px; background:radial-gradient(ellipse at 100% 0,#57314759,transparent 55%),linear-gradient(155deg,#2c2233,#1b1724 72%); box-shadow:0 8px 24px #0d091d25; }
.dlc-gal-panel *,.dlc-gal-block *{box-sizing:border-box;min-width:0}
.dlc-gal-panel{padding:15px;display:flex;flex-direction:column;gap:12px;margin:8px 0}
.dlc-gal-block{padding:15px 17px;margin:12px 0;overflow:hidden;--gal-accent:#eeb5cf;}
.dlc-gal-block::before{content:'';position:absolute;top:0;left:12%;right:12%;height:1px;background:linear-gradient(90deg,transparent,var(--gal-accent),transparent);opacity:.9;pointer-events:none}
.dlc-gal-block[data-tone='gold']{--gal-accent:#f2d39a;--gal-line:#e9c57b55;background:radial-gradient(ellipse at 0 5%,#77582c50,transparent 65%),linear-gradient(145deg,#312631,#211b29)}
.dlc-gal-block[data-tone='red']{--gal-accent:#ff9cae;--gal-line:#df799a55;background:radial-gradient(ellipse at 0 0,#78354d50,transparent 65%),linear-gradient(145deg,#34202e,#211922)}
.dlc-gal-block[data-tone='violet']{--gal-accent:#c9b9f4;--gal-line:#b09ce744;background:radial-gradient(ellipse at 0 0,#6d4a9b40,transparent 65%),linear-gradient(145deg,#30263e,#211a2d)}
.dlc-gal-sub{font-size:.82em;color:var(--gal-muted,#cbb8c9);line-height:1.55}
.dlc-gal-kicker{color:var(--gal-accent);font-size:.66em;font-weight:700;letter-spacing:.2em;line-height:1.4;text-transform:uppercase}
.dlc-gal-title{font-size:1.08em;font-weight:700;color:var(--gal-ink);line-height:1.35;letter-spacing:.04em}
.dlc-gal-head{display:flex;align-items:center;gap:11px;margin-bottom:12px}
.dlc-gal-headcopy{flex:1;display:grid;gap:3px}
.dlc-gal-seal{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%;color:var(--gal-accent);background:radial-gradient(circle,#edb3cd18,transparent 72%);border:1px solid var(--gal-line)}
.dlc-gal-seal svg{width:35px;height:35px;display:block;overflow:visible}
.dlc-gal-pill{font-size:.72em;color:var(--gal-accent);border:1px solid var(--gal-line);padding:3px 8px;border-radius:20px;white-space:normal;max-width:48%;text-align:center;line-height:1.4}
.dlc-gal-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;min-height:112px;padding:14px;border:1px solid #f3c0d431;border-radius:12px;background:radial-gradient(ellipse at 90% 30%,#ae749033,transparent 65%),linear-gradient(135deg,#4b2c48,#2c2437);}
.dlc-gal-hero .dlc-gal-title{font-size:1.45em;color:#ffe2ed;letter-spacing:.09em;font-family:'Noto Serif SC','Songti SC','STSong',serif}
.dlc-gal-hero .dlc-gal-seal{width:77px;height:77px;margin-left:auto;box-shadow:0 0 26px #efb2ce1c,inset 0 0 18px #edb3cd16;color:#ffd5e3}
.dlc-gal-hero .dlc-gal-seal svg{width:66px;height:66px}
.dlc-gal-hero .dlc-gal-sub{font-size:.79em}
.dlc-gal-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.dlc-gal-cell{border:1px solid #fff0fa12;background:#ffffff06;border-radius:9px;padding:9px 8px;text-align:center}
.dlc-gal-value{font-size:1.3em;color:var(--gal-gold);font-weight:700;font-variant-numeric:tabular-nums;line-height:1.4}
.dlc-gal-cell[data-tone='red'] .dlc-gal-value{color:#ff9dae}
.dlc-gal-cell[data-tone='rose'] .dlc-gal-value{color:#f6bfd8}
.dlc-gal-section{display:flex;align-items:center;gap:8px;font-size:.88em;color:#f1c7dc;font-weight:700;letter-spacing:.08em;margin:3px 0 0}
.dlc-gal-section::after{content:'';height:1px;background:linear-gradient(90deg,#eeb4cd55,transparent);flex:1}
.dlc-gal-trackgroup,.dlc-gal-route,.dlc-gal-log{background:#ffffff05;border:1px solid #eac0db20;border-radius:10px;padding:11px;display:grid;gap:9px}
.dlc-gal-trackrow{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:.78em;color:#dfcddd}
.dlc-gal-trackrow b{color:#f9d3e3;font-size:1em;font-variant-numeric:tabular-nums;font-weight:650;text-align:right}
.dlc-gal-track{display:grid;gap:4px}
.dlc-gal-track progress{display:block;width:100%;height:6px;appearance:none;border:0;border-radius:99px;overflow:hidden;background:#fff0fa15;accent-color:#e9accd}
.dlc-gal-track progress::-webkit-progress-bar{background:#fff0fa15;border-radius:99px}
.dlc-gal-track progress::-webkit-progress-value{background:linear-gradient(90deg,#a985cd,#f2b7d1);border-radius:99px}
.dlc-gal-track progress::-moz-progress-bar{background:#e9accd;border-radius:99px}
.dlc-gal-track[data-tone='gold'] progress::-webkit-progress-value{background:linear-gradient(90deg,#a57e4b,#f3d79d)}
.dlc-gal-track[data-tone='gold'] progress::-moz-progress-bar{background:#f3d79d}
.dlc-gal-track[data-tone='red'] progress::-webkit-progress-value{background:linear-gradient(90deg,#ae536d,#ff9caa)}
.dlc-gal-track[data-tone='red'] progress::-moz-progress-bar{background:#ff9caa}
.dlc-gal-routehead{display:flex;align-items:center;gap:9px}
.dlc-gal-avatar{width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,#85516d,#493657);color:#ffe1eb;display:grid;place-items:center;font-weight:700;flex:none;font-size:1.05em;border:1px solid #eeb5cf40}
.dlc-gal-routehead .dlc-gal-headcopy{gap:2px}
.dlc-gal-route[data-tone='gold'],.dlc-gal-log[data-tone='gold']{border-color:#e3c28a50;--gal-accent:#f3d39a}
.dlc-gal-route[data-tone='red'],.dlc-gal-log[data-tone='red']{border-color:#e8809a50;--gal-accent:#ffa6b7}
.dlc-gal-note{font-size:.79em;padding:8px 10px;background:#f3b2cf0c;border-left:2px solid var(--gal-accent);border-radius:0 5px 5px 0;color:var(--gal-accent)}
.dlc-gal-focal{margin:10px 0 12px;padding:13px 12px;text-align:center;border-block:1px solid var(--gal-line);background:radial-gradient(ellipse,#ffffff08,transparent 70%);}
.dlc-gal-focal .dlc-gal-seal{width:80px;height:80px;margin:0 auto 8px;box-shadow:0 0 28px #efb2ce15,inset 0 0 20px #edb3cd0c}
.dlc-gal-focal .dlc-gal-seal svg{width:70px;height:70px}
.dlc-gal-focal .dlc-gal-title{font-family:'Noto Serif SC','Songti SC','STSong',serif;color:var(--gal-accent);font-size:1.25em;margin:5px 0;letter-spacing:.05em}
.dlc-gal-focal .dlc-gal-sub{margin:3px 0}
.dlc-gal-body{font-size:.95em;line-height:1.85;color:#f4e7ee;padding:10px 0 0;border-top:1px solid var(--gal-line);margin-top:10px}
.dlc-gal-body p{margin:.45em 0!important}
.dlc-gal-body p:first-child{margin-top:0!important}
.dlc-gal-options{display:grid;gap:8px;margin:12px 0 6px}
.dlc-gal-option{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:9px;border:1px solid #edb3cd38;background:linear-gradient(100deg,#eab0cd10,#ffffff04);color:#faeaf2;font-size:.94em;white-space:pre-wrap}
.dlc-gal-option[type=button]{width:100%;text-align:left;font-family:inherit;cursor:pointer;transition:border-color .18s,background .18s;}
.dlc-gal-option[type=button]:hover,.dlc-gal-option[type=button]:focus-visible{border-color:#f5c8df;background:#f2b7d126;outline:none}
.dlc-gal-option[type=button]:disabled{opacity:.55;cursor:default}
.dlc-gal-letter{width:29px;height:29px;display:grid;place-items:center;flex:none;border:1px solid #f1b8d15c;border-radius:7px;color:#ffd4e7;font:700 .95em Georgia,serif;background:#f0a6cd12}
.dlc-gal-optiontext{flex:1;line-height:1.65}
.dlc-gal-foot{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.73em;color:var(--gal-muted);flex-wrap:wrap}
.dlc-gal-foot::before{content:'✧';color:var(--gal-accent)}
.dlc-gal-meta{display:grid;gap:6px;margin-top:9px}
.dlc-gal-metaitem{display:grid;grid-template-columns:minmax(3em,auto) 1fr;align-items:baseline;gap:10px;font-size:.81em;color:#f5e5ee;padding:4px 0;border-bottom:1px solid #ffffff0c}
.dlc-gal-metaitem>span:first-child{color:var(--gal-muted)}
.dlc-gal-metaitem>span:last-child{text-align:right;white-space:pre-wrap;overflow-wrap:anywhere}
.dlc-gal-metaitem[data-key='Điểm_rơi']>span:last-child{font-family:monospace;font-size:.92em;color:#cdbdce}
.dlc-gal-gains{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.dlc-gal-gain{font-size:.82em;color:#f6d4a5;border:1px solid #f5dba430;background:#f4d5a10a;border-radius:6px;padding:4px 9px}
.dlc-gal-gain[data-tone='red']{color:#ffa8ba;border-color:#e8809a45;background:#e8809a0b}
/* Thanh trạng thái không phụ thuộc giao diện SillyTavern: nền đặc, chữ tối, viền riêng. */
.dlc-gal-dock{display:inline-flex;align-items:center;gap:5px;font-weight:700;white-space:nowrap;font-size:.9em;line-height:1.3;flex-shrink:0;text-shadow:none}
.dlc-gal-dock-win,.dlc-gal-dock-loss,.dlc-gal-dock-end{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:2.8em;padding:2px 8px;border:1px solid;border-radius:999px;font-variant-numeric:tabular-nums;text-shadow:none;line-height:1.3}
.dlc-gal-dock-win{color:#81254f;background:#fce1ed;border-color:#bf7297}
.dlc-gal-dock-loss{color:#922e35;background:#fce2e2;border-color:#c97b80}
.dlc-gal-dock-end{color:#513a76;background:#eee5ff;border-color:#a38ac9}
.dlc-gal-empty{border:1px dashed #eab0cd35;border-radius:10px;text-align:center;padding:18px 10px;color:#cbb8c9;font-size:.85em}
@media (max-width:420px){.dlc-gal-panel{padding:10px;gap:10px}.dlc-gal-block{padding:12px}.dlc-gal-hero{padding:11px;gap:7px}.dlc-gal-hero .dlc-gal-seal{width:60px;height:60px}.dlc-gal-hero .dlc-gal-seal svg{width:52px;height:52px}.dlc-gal-hero .dlc-gal-title{font-size:1.23em}.dlc-gal-cell{padding:7px 4px}.dlc-gal-cell .dlc-gal-sub{font-size:.71em}.dlc-gal-value{font-size:1.18em}}
@keyframes dlcGalAppear{from{opacity:.35;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes dlcGalHalo{0%,100%{opacity:.65;transform:scale(.97)}50%{opacity:1;transform:scale(1.025)}}
@media(prefers-reduced-motion:no-preference){[data-dlp-motion='full'] .dlc-gal-block,[data-dlp-motion='full'] .dlc-gal-panel{animation:dlcGalAppear .4s ease-out both}[data-dlp-motion='full'] .dlc-gal-focal .dlc-gal-seal svg{animation:dlcGalHalo 3.6s ease-in-out infinite}}
`;

const def={
  id:ID,全名:'Galgame · Đại Lục Tình Yêu',题:'Đại Lục Tình Yêu',引:'Lấy chân tâm làm khảo, lấy ràng buộc hỏi thần.',
  述:'Biến Đấu La Đại Lục thành một galgame! Chinh phục nhân vật bằng lựa chọn: chọn đúng có thưởng, giẫm mìn thì bị phạt!',
  签:['Tình yêu','Hậu cung','Tu La tràng'],Màu_sắc:{k1:'#F3A5C7',k2:'#A995E2',k3:'#FFE0B8'},
  Hoa_văn:"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 150\">\n<circle class=\"ln k1 dim\" cx=\"100\" cy=\"75\" r=\"55\"/>\n<circle class=\"ln k2 dim\" cx=\"100\" cy=\"75\" r=\"47\" stroke-dasharray=\"2 6\"/>\n<g class=\"ext-orb1\">\n<ellipse class=\"ln k1 dim\" cx=\"100\" cy=\"75\" rx=\"68\" ry=\"23\" transform=\"rotate(-28 100 75)\"/>\n<circle class=\"dot\" cx=\"160\" cy=\"43\" r=\"2.4\"/>\n</g>\n<g class=\"ext-orb2\">\n<ellipse class=\"ln k2\" cx=\"100\" cy=\"75\" rx=\"63\" ry=\"18\" transform=\"rotate(28 100 75)\" stroke-dasharray=\"10 5 2 5\"/>\n<path class=\"ln k3\" d=\"M44 45l3 4-3 4-3-4z\"/>\n</g>\n<path class=\"ln k3 dim\" d=\"M100 12V20 M96 16H104 M100 130V138 M96 134H104 M31 75H22 M169 75H178\"/>\n<path class=\"ln k1 dim\" d=\"M59 34l-4-4 M141 34l4-4 M59 116l-4 4 M141 116l4 4\"/>\n<g class=\"ext-poly\">\n<path class=\"ln k3\" d=\"M100 106C91 98 65 82 65 64C65 45 87 42 100 59C113 42 135 45 135 64C135 82 109 98 100 106Z\"/>\n<path class=\"ln k1\" d=\"M100 96C90 87 76 78 76 65C76 54 90 51 100 69C110 51 124 54 124 65C124 78 110 87 100 96Z\"/>\n<path class=\"ln k2\" d=\"M100 71l5 7-5 7-5-7z\"/>\n</g>\n<path class=\"ln k3\" d=\"M100 22l3 5-3 5-3-5z M100 118l3 5-3 5-3-5z M37 75l3 5-3 5-3-5z M163 75l3 5-3 5-3-5z\"/>\n</svg>",
  Khối_ban_đầu: initial,
  schema(z, K) {
    const fields = names => Object.fromEntries(names.split(' ').map(name => [name, K.str()]));
    return K.block(ID, {
      Hồ_sơ_chinh_phục: K.list(fields('Thân_phận Nhân_vật Giới_tính Giới_tính_nhân_vật_chính Bộ_khởi_đầu Chủ_yếu Trạng_thái Hảo_cảm_khoá Tình_ý_khoá'), 2048),
      Ghi_chép_thần_thưởng: K.list(fields('Mã_số Thân_phận Nhân_vật Giai_đoạn Thu_hoạch Điểm_rơi Ngày'), 8192),
      // Giữ trường hết hạn / trạng thái của sổ cũ để AI nối tiếp, script không tự xử lý.
      Ghi_chép_thần_phạt: K.list(fields('Mã_số Thân_phận Nhân_vật Giai_đoạn Loại Hiệu_quả Điểm_rơi Ngày Ngày_hết_hạn Tên_trạng_thái Giá_trị_trạng_thái Căn_cứ_lựa_chọn'), 16384),
      Kết_cục: K.ending(),
    }, c => c);
  },
  page:({W,D,K})=>{
    const h=(k,tag,cls,...children)=>k.h(tag,{class:cls},...children);
    const label=(k,t,cls='dlc-gal-sub')=>k.h('div',{class:cls,text:String(t??'')});
    const title=(k,t)=>label(k,t,'dlc-gal-title');
    const kicker=(k,t)=>label(k,t,'dlc-gal-kicker');
    const pill=(k,t)=>label(k,t,'dlc-gal-pill');
    const section=(k,t)=>label(k,t,'dlc-gal-section');
    const seal=(k,kind='heart')=>{
      if(typeof k.sv!=='function')return label(k,({heart:'♡',gift:'✧',ring:'◎',bone:'◇',leaf:'❧',soul:'✦',loss:'!',end:'♔',broken:'×',choice:'♡'})[kind]||'✧','dlc-gal-seal');
      const sv=k.sv, p=(d,extra={})=>sv('path',{d,fill:'none',stroke:'currentColor','stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round',...extra});
      const c=(r,extra={})=>sv('circle',{cx:40,cy:40,r,fill:'none',stroke:'currentColor',...extra});
      const paths={heart:'M40 59C30 50 21 44 21 34C21 23 33 20 40 30C47 20 59 23 59 34C59 44 50 50 40 59Z',choice:'M40 59C30 50 21 44 21 34C21 23 33 20 40 30C47 20 59 23 59 34C59 44 50 50 40 59Z M40 35V45 M35 40H45',gift:'M24 34H56V56H24Z M21 28H59V34H21Z M40 28V56 M40 28C15 28 29 8 40 28C51 8 65 28 40 28Z',ring:'M18 40A22 22 0 1 0 62 40A22 22 0 1 0 18 40 M27 40A13 13 0 1 0 53 40A13 13 0 1 0 27 40',bone:'M31 24Q23 15 18 23Q14 30 25 35L45 55Q50 66 57 62Q65 57 56 49L36 29Q37 19 31 24Z',leaf:'M40 62V33M40 48Q18 48 19 28Q39 27 40 48M40 40Q60 40 61 20Q42 19 40 40M40 55Q60 55 58 43Q42 42 40 55',soul:'M40 16L57 40L40 64L23 40Z M40 16V64M23 40H57M40 28L48 40L40 52L32 40Z',loss:'M44 17L25 43H39L35 63L56 34H42Z',broken:'M38 59C26 49 21 43 21 34C21 23 33 20 40 30L35 38L45 43L39 51L42 59M44 57C54 49 59 42 59 34C59 23 47 20 40 30',end:'M20 29L31 39L40 22L49 39L60 29L55 53H25Z M25 58H55'};
      return h(k,'div','dlc-gal-seal',sv('svg',{viewBox:'0 0 80 80','aria-hidden':'true'},c(35,{opacity:.3,'stroke-width':.8}),c(30,{opacity:.4,'stroke-width':.8,'stroke-dasharray':'1 5'}),p('M40 2V10M40 70V78M2 40H10M70 40H78',{opacity:.65}),p(paths[kind]||paths.gift),p('M40 7L42 10L40 13L38 10Z M40 67L42 70L40 73L38 70Z',{opacity:.8})));
    };
    const head=(k,en,cn,kind,tag)=>h(k,'header','dlc-gal-head',seal(k,kind),h(k,'div','dlc-gal-headcopy',kicker(k,en),title(k,cn)),...(tag?[pill(k,tag)]:[]));
    const card=(k,tone,...children)=>k.h('section',{class:'dlc-gal-block','data-tone':tone},...children);
    const cell=(k,l,v,tone)=>k.h('div',{class:'dlc-gal-cell','data-tone':tone},label(k,l),label(k,v,'dlc-gal-value'));
    const trackHead=(k,l,v)=>h(k,'div','dlc-gal-trackrow',k.h('span',{text:l}),k.h('b',{text:String(v)}));
    const track=(k,l,v,n,lo,hi,tone='rose')=>k.h('div',{class:'dlc-gal-track','data-tone':tone},trackHead(k,l,v),k.h('progress',{max:hi-lo,value:K.clamp(n-lo,0,hi-lo),'aria-label':l}));
    const displayText=t=>String(t??'');
    const metaRows=(k,meta,exclude=[])=>{const a=Object.entries(meta).filter(([l,v])=>v&&l!=='Mã_số'&&!exclude.includes(l));return a.length?h(k,'div','dlc-gal-meta',...a.map(([l,v])=>k.h('div',{class:'dlc-gal-metaitem','data-key':l},k.h('span',{text:labelOf(l)}),k.h('span',{text:displayText(v)})))):null;};
    const focal=(k,kind,small,main,sub)=>h(k,'div','dlc-gal-focal',seal(k,kind),kicker(k,small),title(k,displayText(main)),...(sub?[label(k,displayText(sub))]:[]));
    function render(seg,k,kind){
      // Bỏ dòng mã số nội bộ (tiếng Trung hoặc Việt); nhãn dòng được chuẩn hoá bằng metaOf.
      const source = String(seg.inner ?? '').replace(/^\s*(?:编号|mã[ _]số)\s*[｜|].*$/gmiu, '');
      const {meta: rawMeta, body: parsedBody} = K.parseBlock(source);
      const meta = metaOf(rawMeta);
      const lines = parsedBody.split('\n');
      const out=[], used=[], use=(...a)=>used.push(...a);let tone='rose',body=parsedBody;
      const who=meta.Nhân_vật||meta.Đối_tượng||'',bad=/错误选择|致命雷区|攻略失败|lựa chọn sai|bãi mìn|chinh phục thất bại/iu.test(meta.Phán_định||''),good=/完美心动|攻略完成|rung động hoàn hảo|chinh phục thành công/iu.test(meta.Phán_định||'');
      if(kind==='choice'){
        out.push(head(k,'HEART CHOICE','Lựa chọn rung động','choice',who));use('Đối_tượng','Nhân_vật');
        if(meta.Khung_cảnh){out.push(title(k,meta.Khung_cảnh));use('Khung_cảnh');}
        const opts=[],rest=[];for(const line of lines){const m=/^\s*([ABC])[.．、)]\s*(.*)$/u.exec(line);if(m)opts.push([m[1],m[2]]);else rest.push(line);}body=rest.join('\n').trim();
        if(opts.length)out.push(h(k,'div','dlc-gal-options',...opts.map(([a,b])=>{
          const btn=k.h('button',{class:'dlc-gal-option',type:'button',title:'Bấm để điền vào khung nhập'},label(k,a,'dlc-gal-letter'),label(k,b,'dlc-gal-optiontext'));
          if(seg.closed===false)btn.disabled=true;else btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fillChoice(W,seg.inner,a,b);});
          return btn;
        })));
      }else if(kind==='reward'){
        tone='gold';out.push(head(k,'DIVINE BLESSING','Thần thưởng Ái Thần','gift',seg.closed===false?'đang diễn':''),focal(k,'gift',[who,meta.Loại].filter(Boolean).join(' · ')||'Ái Thần ban ân',meta.Thu_hoạch||meta.Phần_thưởng||'Thần thưởng giáng xuống',''));use('Nhân_vật','Đối_tượng','Loại','Thu_hoạch','Phần_thưởng');
      }else if(kind==='penalty'){
        tone='red';out.push(head(k,'DIVINE PENALTY','Ái Thần giáng phạt','loss',seg.closed===false?'đang diễn':''),focal(k,'loss',[who,meta.Loại].filter(Boolean).join(' · '),meta.Nội_dung||meta.Loại||'Thần phạt',meta.Trừng_phạt));use('Nhân_vật','Đối_tượng','Loại','Nội_dung','Trừng_phạt');
      }else if(kind==='warning'){
        tone='red';out.push(head(k,'OMEN','Ái Thần cảnh báo','loss',meta.Trạng_thái),focal(k,'loss','Cảnh báo thần khảo',meta.Nội_dung||'Ấn ký Ái Thần dao động',who));use('Trạng_thái','Nội_dung','Nhân_vật','Đối_tượng');
      }else if(kind==='end'){
        tone='violet';out.push(head(k,'ENDING','Chương cuối thần khảo','end',seg.closed===false?'đang diễn':'Kết cục'),focal(k,'end','Phán quyết chung cuộc',meta.Nguyên_nhân_chết||'Chung cuộc',meta.Hung_thủ&&!/^(无|không)$/iu.test(String(meta.Hung_thủ).trim())?'Hung thủ: '+meta.Hung_thủ:''));use('Nguyên_nhân_chết','Hung_thủ');
      }else{
        tone=bad?'red':good?'gold':'violet';const route=kind==='route';out.push(head(k,route?'ROUTE FINALE':'HEART RESULT',route?'Kết toán tuyến':'Phán định rung động',bad?'broken':'heart',who),focal(k,bad?'broken':route&&good?'end':'heart',route?'Chương cuối ràng buộc':'Hồi âm tình cảm',meta.Phán_định||'Đang phán định',route?meta.Trạng_thái:''));use('Nhân_vật','Đối_tượng','Phán_định');if(route)use('Trạng_thái');
        if(meta.Thu_hoạch){out.push(h(k,'div','dlc-gal-gains',...meta.Thu_hoạch.split(/[；;\n]/u).filter(Boolean).map(t=>k.h('span',{class:'dlc-gal-gain','data-tone':/[-−－]\s*\d/u.test(t)?'red':'gold',text:t.trim()}))));use('Thu_hoạch');}
      }
      const info=metaRows(k,meta,used);if(info)out.push(info);if(body){const clean=displayText(body).trim();if(clean)out.push(h(k,'div','dlc-gal-body',k.sub(clean)));}
      if(seg.closed===false)out.push(label(k,'Đang diễn…','dlc-gal-foot'));else if(kind==='choice')out.push(label(k,'Bấm để điền vào khung nhập · có thể trả lời bằng lời tự nhiên','dlc-gal-foot'));
      return card(k,tone,...out);
    }
    const tally=rows=>({wins:rows.filter(r=>isYes(r.Chủ_yếu)&&isDone(r.Trạng_thái)).length,losses:rows.filter(r=>isFail(r.Trạng_thái)).length});
    function routeCard(r,s,k){
      const p=s?.Nhân_vật?.[r.Nhân_vật], st=r.Trạng_thái;
      const locked=isDone(st)||isFail(st);
      const snapshot=v=>typeof v==='string'&&v.trim()!==''&&Number.isFinite(Number(v))?Number(v):null;
      const a=locked?snapshot(r.Hảo_cảm_khoá):p?.Độ_hảo_cảm;
      const e=locked?snapshot(r.Tình_ý_khoá):p?.Tình_ý;
      const tone=isDone(st)?'gold':isFail(st)?'red':'rose';
      const out=[h(k,'div','dlc-gal-routehead',label(k,Array.from(r.Nhân_vật||'?')[0],'dlc-gal-avatar'),h(k,'div','dlc-gal-headcopy',title(k,r.Nhân_vật||r.Thân_phận),label(k,[valOf(r.Giới_tính),isYes(r.Chủ_yếu)?'nhân vật chủ yếu':isNo(r.Chủ_yếu)?'nhân vật thường':'',valOf(r.Bộ_khởi_đầu)].filter(Boolean).join(' · '))),pill(k,valOf(st)))];
      const stage=(!locked||p?.Độ_hảo_cảm===a)?p?.Giai_đoạn_hảo_cảm:'';
      out.push(Number.isFinite(a)?track(k,'Độ hảo cảm',[`${a>0?'+':''}${a}`,stage].filter(Boolean).join(' · '),a,-200,200,a<0?'red':'rose'):label(k,'Hảo cảm: chưa có hồ sơ'));
      out.push(Number.isFinite(e)?track(k,'Tình ý',`${e} / 100`,e,0,100,'gold'):label(k,'Tình ý: chưa hình thành / chưa có hồ sơ'));
      return k.h('div',{class:'dlc-gal-route','data-tone':tone},...out);
    }
    function log(k,r,isReward){const who=(r.Nhân_vật||r.Thân_phận||'')+' · '+(isReward?r.Giai_đoạn:r.Loại),main=isReward?r.Thu_hoạch:r.Hiệu_quả;const out=[h(k,'div','dlc-gal-routehead',seal(k,isReward?'gift':'loss'),h(k,'div','dlc-gal-headcopy',label(k,who),title(k,displayText(main))))];const m=metaRows(k,{Ngày:r.Ngày,Điểm_rơi:r.Điểm_rơi});if(m)out.push(m);return k.h('div',{class:'dlc-gal-log','data-tone':isReward?'gold':'red'},...out);}
    return {css,blocks:Object.fromEntries(Object.entries({心动选项:'choice',心动判定:'result',神赏:'reward',降阶惩罚:'penalty',路线结算:'route',爱神预警:'warning',结局:'end',Kết_cục:'end'}).map(([tag,kind])=>[tag,{render:(s,k)=>render(s,k,kind)}])),bar:{tab:ID,iconPath:'M12 21L3.5 12.6C-1.2 7.8 5.8 1.1 10.5 5.8L12 7.3L13.5 5.8C18.2 1.1 25.2 7.8 20.5 12.6L12 21Z',
      when: K.mine,
      page(s,k){
        const c=K.coreOf(s);if(!K.mine(s))return label(k,'Cuộc chat này chưa bật Galgame.');
        const rows=K.list(c.Hồ_sơ_chinh_phục), rewards=K.list(c.Ghi_chép_thần_thưởng), penalties=K.list(c.Ghi_chép_thần_phạt);
        const {wins,losses}=tally(rows);
        const o=[h(k,'div','dlc-gal-hero',h(k,'div','dlc-gal-headcopy',kicker(k,'TRIAL OF LOVE'),title(k,'Đại Lục Tình Yêu'),label(k,'Galgame · Thần khảo Ái Thần'),label(k,K.part(s)||'')),seal(k,'heart')),
          h(k,'div','dlc-gal-grid',cell(k,'Nhân vật chủ yếu đã chinh phục',wins,'gold'),cell(k,'Chinh phục thất bại',losses,'red'),cell(k,'Thần thưởng đã nhận',rewards.length,'rose'))];
        if(K.ended(c))o.push(card(k,'violet',head(k,'ENDING','Chung cuộc đã khoá','end'),label(k,c.Kết_cục.Nguyên_nhân_chết)));
        o.push(section(k,`Hồ sơ chinh phục · ${rows.length}`));
        if(rows.length)o.push(...rows.map(r=>routeCard(r,s,k)));else o.push(label(k,'Chưa có hồ sơ chinh phục.','dlc-gal-empty'));
        if(rewards.length)o.push(section(k,'Thần thưởng gần đây'),...rewards.slice(-4).reverse().map(r=>log(k,r,true)));
        if(penalties.length)o.push(section(k,'Thần phạt gần đây'),...penalties.slice(-4).reverse().map(r=>log(k,r,false)));
        return h(k,'div','dlc-gal-panel',...o);
      },
      dock(s,k){
        if(!K.mine(s))return k.h('span',{class:'dlc-gal-dock',text:''});
        const c=K.coreOf(s),rows=K.list(c.Hồ_sơ_chinh_phục);
        const {wins,losses}=tally(rows);
        if(K.ended(c))return h(k,'span','dlc-gal-dock',k.h('span',{class:'dlc-gal-dock-end',text:'Chung cuộc'}));
        return h(k,'span','dlc-gal-dock',
          k.h('span',{class:'dlc-gal-dock-win',title:'Nhân vật chủ yếu chinh phục thành công',text:`♡ ${wins}`}),
          k.h('span',{class:'dlc-gal-dock-loss',title:'Chinh phục thất bại',text:`× ${losses}`})
        );
      }
    }};
  }
};
registerDLExt('core',def);
// 斗罗远程正文结束
