// 斗罗远程正文 core-thientai.js 4.1.10
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';
// Bản Việt của mod Xưởng "斗罗叙事核心-第四天灾" (tác giả Necrosa), dịch tay theo mods/thien-tai/glossary.json; công cụ
// tools/mod_thientai_vi.py điền CSS, biểu trưng và icon từ gói gốc rồi đóng gói. Thẻ truyện giữ tên tiếng Trung
// (<名场面> <天机> <结局>) như các hạt nhân có sẵn; nhãn dòng đầu viết tiếng Việt, vẫn đọc được nhãn tiếng Trung.

const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();
function registerDLExt(type, def) {
  const payload = { type, def, scriptWin: window, registerMvuSchema };
  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);
  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);
}

const CORE = 'Đệ Tứ Thiên Tai';
const THE_HE = ['chưa ghi', 'Đấu La 1', 'Đấu La 2', 'Thần giới', 'Đấu La 3', 'Đấu La 4'];
// tên bộ / thế hệ tiếng Trung của chat làm bằng bản gốc
const ZH_PART = { '斗1': 'Đấu La 1', '斗2': 'Đấu La 2', '神界': 'Thần giới', '英雄': 'Anh hùng truyện', '斗3': 'Đấu La 3', '斗4': 'Đấu La 4', '未记录': 'chưa ghi' };
const BAC_BANG = [[60, 'đồng minh cốt lõi'], [20, 'sẵn lòng hợp tác'], [-19, 'quan sát'], [-59, 'đề phòng rõ rệt'], [-100, 'thù địch công khai']];
const bac = (v) => BAC_BANG.find(([nguong]) => v >= nguong)?.[1] ?? 'quan sát';
const finish = (c) => ({ ...c, Bậc_thổ_dân: bac(c.Danh_vọng_thổ_dân), Bậc_người_chơi: bac(c.Danh_vọng_người_chơi) });

const boOf = (v) => { const s = String(v ?? '').trim(); return ZH_PART[s] || s; };
function theHeSo(bo) {
  const b = boOf(bo);
  return Math.max(0, THE_HE.indexOf(b === 'Anh hùng truyện' ? 'Đấu La 3' : b));
}

function quyDoi(v) {
  if (!Number.isInteger(v) || v < -100 || v > 100) return 0;
  return Math.trunc(v / 2) || 0;
}

// nhãn dòng đầu: tiếng Việt (có dấu cách hoặc gạch dưới) hoặc tiếng Trung của bản gốc
const ZH_HEAD = { '事件': 'Sự kiện', '影响': 'Ảnh hưởng', '风险': 'Rủi ro', '时限': 'Thời hạn', '死因': 'Nguyên nhân chết', '下手': 'Hung thủ' };
const headKey = (k) => { const t = String(k ?? '').trim(); return ZH_HEAD[t] || t.replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase()); };
function docKhoi(inner, truong) {
  const dau = new Map();
  const dong = String(inner ?? '').trim().split(/\r\n?|\n/);
  let batDau = 0;
  for (const txt of dong) {
    const m = /^([^｜|]+)[｜|](.*)$/u.exec(txt);
    const k = m ? headKey(m[1]) : null;
    if (!truong.includes(k)) break;
    if (!dau.has(k)) dau.set(k, m[2].trim());
    batDau += 1;
  }
  return { dau, than: dong.slice(batDau).join('\n').trim() };
}

const css = `
.dlc-d4-board,.dlc-d4-card,.dlc-d4-dock{
  color:#edf3ff;background:#10192b;border:1px solid #354562;border-radius:14px;
  box-sizing:border-box;min-inline-size:0;overflow-wrap:anywhere
}
.dlc-d4-board,.dlc-d4-card{
  --dlc-d4-cyan:#6de8fa;--dlc-d4-pink:#f9acd4;--dlc-d4-muted:#b6c4dd;
  margin:.55rem 0;overflow:hidden
}
.dlc-d4-board{
  background:radial-gradient(ellipse at 100% 0%,#28304e 0%,transparent 58%),#10192b
}
.dlc-d4-board-header,.dlc-d4-card-header{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.45rem 1rem
}
.dlc-d4-board-header{padding:.95rem 1rem .85rem;border-bottom:1px solid #354562}
.dlc-d4-board-title,.dlc-d4-card-title{
  margin:0;line-height:1.4;font-size:1.04rem;letter-spacing:.04em
}
.dlc-d4-stage,.dlc-d4-result{font-size:.82rem;color:var(--dlc-d4-muted)}
.dlc-d4-board-grid{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));
  gap:.65rem;padding:.85rem 1rem 1rem
}
.dlc-d4-track{
  --dlc-d4-accent:var(--dlc-d4-cyan);background:#131e34;border:1px solid #354562;
  border-radius:10px;padding:.72rem .8rem;min-inline-size:0
}
.dlc-d4-track-player{--dlc-d4-accent:var(--dlc-d4-pink)}
.dlc-d4-track-head,.dlc-d4-ticks{
  display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:.2rem .6rem
}
.dlc-d4-track-name{color:var(--dlc-d4-muted);font-size:.84rem}
.dlc-d4-grade{color:var(--dlc-d4-accent);font-size:.78rem}
.dlc-d4-score{
  display:block;margin:.33rem 0 .42rem;color:var(--dlc-d4-accent);
  font:700 1.65rem/1.05 ui-monospace,monospace;font-variant-numeric:tabular-nums
}
.dlc-d4-scale{
  position:relative;height:.46rem;background:#293755;border-radius:.25rem;overflow:hidden;
  background-image:repeating-linear-gradient(90deg,transparent 0,transparent calc(10% - 1px),#354562 calc(10% - 1px),#354562 10%)
}
.dlc-d4-scale::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:#dce6fa}
.dlc-d4-fill{position:absolute;top:0;bottom:0;left:var(--dlc-d4-left);width:var(--dlc-d4-width);background:var(--dlc-d4-accent)}
.dlc-d4-ticks{color:var(--dlc-d4-muted);font:.69rem/1.4 ui-monospace,monospace;margin-top:.24rem}
.dlc-d4-result{margin:0 1rem .9rem;padding:.4rem .65rem;border:1px solid #765372;border-radius:6px;color:#ffc1dc}
.dlc-d4-card{--dlc-d4-accent:var(--dlc-d4-cyan);border-inline-start:3px solid var(--dlc-d4-accent)}
.dlc-d4-warning{--dlc-d4-accent:#ffd18e}
.dlc-d4-ending{--dlc-d4-accent:#ffaac9}
.dlc-d4-card-header{padding:.64rem .88rem;background:linear-gradient(100deg,#24324d 0%,#162139 82%)}
.dlc-d4-card-title{display:flex;align-items:center;gap:.55rem;color:var(--dlc-d4-accent)}
.dlc-d4-card-title::before{
  content:'';display:block;width:.48rem;height:.48rem;flex:0 0 .48rem;background:currentColor;border-radius:2px;transform:rotate(45deg)
}
.dlc-d4-card-pending{color:var(--dlc-d4-muted);font-size:.78rem}
.dlc-d4-details{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));
  gap:.5rem .8rem;margin:0;padding:.68rem .88rem;border-bottom:1px solid #354562
}
.dlc-d4-detail{min-inline-size:0}
.dlc-d4-detail dt{color:var(--dlc-d4-muted);font-size:.76rem;line-height:1.42}
.dlc-d4-detail dd{margin:.18rem 0 0;color:#edf3ff;font-size:.88rem;line-height:1.52}
.dlc-d4-body{padding:.65rem .88rem .78rem;color:#e4ecff;line-height:1.64}
.dlc-d4-body > :first-child{margin-block-start:0}
.dlc-d4-body > :last-child{margin-block-end:0}
.dlc-d4-dock{display:inline-flex;align-items:center;flex-wrap:wrap;gap:.15rem .55rem;padding:.13rem .46rem;border-radius:7px}
.dlc-d4-dock-label{color:#c0cde3;font-size:.75em}
.dlc-d4-dock-value{margin-inline-start:.24em;font:700 .85em ui-monospace,monospace;color:#6de8fa}
.dlc-d4-dock-player .dlc-d4-dock-value{color:#f9acd4}
@media (prefers-contrast:more){
  .dlc-d4-board,.dlc-d4-card,.dlc-d4-dock,.dlc-d4-track{border-color:#a0b3d2}
}
`;

function khoiSuKien(tieuDe, truong, loai) {
  return {
    render(seg, kit) {
      const { h } = kit;
      const { dau, than } = docKhoi(seg?.inner, truong);
      const info = truong.filter((k) => dau.get(k)).map((k) =>
        h('div', { class: 'dlc-d4-detail' },
          h('dt', { text: k }),
          h('dd', { text: dau.get(k) })
        )
      );
      return h('section', { class: 'dlc-d4-card dlc-d4-' + loai, 'aria-label': tieuDe },
        h('div', { class: 'dlc-d4-card-header' },
          h('h4', { class: 'dlc-d4-card-title', text: tieuDe }),
          loai === 'ending' && seg?.closed === false
            ? h('span', { class: 'dlc-d4-card-pending', text: 'Đang phán định' })
            : null
        ),
        info.length ? h('dl', { class: 'dlc-d4-details' }, ...info) : null,
        than ? h('div', { class: 'dlc-d4-body' }, kit.sub(than)) : null
      );
    },
  };
}

const CANH_MO_DAU = Object.freeze({
  'Đấu La 1': 'Báo danh ở học viện cũng bị coi là nhiệm vụ phụ.',
  'Đấu La 2': 'Trước cổng xưởng hồn đạo có người hô lập tổ đội.',
  'Thần giới': 'Bảng hiệu thần ty bị coi là bảng thông báo nhiệm vụ.',
  'Anh hùng truyện': 'Vừa gặp mặt, họ đã hỏi có lập tổ đội được không.',
  'Đấu La 3': 'Đội tuần tra gặp người vừa chạy vừa nhảy để đi đường.',
  'Đấu La 4': 'Tinh hạm sắp rời cảng, vẫn có người đứng chờ trả nhiệm vụ.',
});

function goiY(draft) {
  const ung = [draft?.Thời_không?.Bộ_hiện_tại, draft?.Bộ_hiện_tại, draft?.部, draft?.Bộ].map(boOf);
  const bo = ung.find((v) => typeof v === 'string' && Object.hasOwn(CANH_MO_DAU, v));
  return 'Thổ dân khởi đầu · hai danh vọng 0' + (bo ? '｜' + CANH_MO_DAU[bo] : '');
}

const def = {
  id: CORE,
  全名: 'Đệ Tứ Thiên Tai · Đăng Nhập Thất Tự',
  题: 'Đăng Nhập Thất Tự',
  引: 'Gục thì đăng nhập lại, việc chính coi như nhiệm vụ phụ.',
  述: 'Người chơi giáng lâm Đấu La: hồi sinh được, lại thích quậy. Bạn là thổ dân; giúp ai, gài ai, hai phía đều ghi một bảng danh vọng.',
  签: ['Hồi sinh vô hạn', 'Hai danh vọng', 'Góc nhìn thổ dân'],
  Màu_sắc: { k1: '#6DE8FA', k2: '#10192B', k3: '#F9ACD4' },
  Hoa_văn: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 150\" fill=\"none\" aria-hidden=\"true\" class=\"dlc-d4-opening\"><style>\n@keyframes dlcD4Orbit { to { transform: rotate(360deg) } }\n@keyframes dlcD4Signal { 0%,100% { opacity:.46 } 50% { opacity:1 } }\n@keyframes dlcD4Revive { 0%,100% { opacity:.57;transform:translateY(0) } 50% { opacity:1;transform:translateY(-2px) } }\n@media (prefers-reduced-motion: no-preference) {\n  .dlc-d4-opening .dlc-d4-orbit { transform-box:view-box;transform-origin:100px 75px;animation:dlcD4Orbit 14s linear infinite }\n  .dlc-d4-opening .dlc-d4-signal { animation:dlcD4Signal 2.8s ease-in-out infinite }\n  .dlc-d4-opening .dlc-d4-revive { animation:dlcD4Revive 3.2s ease-in-out infinite }\n}\n[data-dlp-motion=\"reduced\"] .dlc-d4-opening :is(.dlc-d4-orbit,.dlc-d4-signal,.dlc-d4-revive),\n[data-dlp-motion=\"off\"] .dlc-d4-opening :is(.dlc-d4-orbit,.dlc-d4-signal,.dlc-d4-revive) {\n  animation:none!important;\n}\n@media (prefers-reduced-motion: reduce) {\n  .dlc-d4-opening :is(.dlc-d4-orbit,.dlc-d4-signal,.dlc-d4-revive) { animation:none!important }\n}\n</style><g class=\"ext-orb1 dlc-d4-orbit\">\n  <path class=\"ln k1\" d=\"M100 14a61 61 0 0 1 39.2 14.3\" stroke=\"#6de8fa\" stroke-width=\"1.15\" stroke-linecap=\"round\"/>\n  <path class=\"ln k3 dim\" d=\"M100 136a61 61 0 0 1-33.2-9.8\" stroke=\"#f9acd4\" stroke-opacity=\".75\" stroke-width=\"1\" stroke-linecap=\"round\"/>\n  <circle class=\"dot\" cx=\"139.2\" cy=\"28.3\" r=\"1.8\" fill=\"#6de8fa\"/>\n</g><path d=\"M58 43 73 26h54l15 17v64l-15 17H73l-15-17Z\" fill=\"#122139\" fill-opacity=\".66\"/><path class=\"ln k1 dim\" d=\"M58 43 73 26h54l15 17v64l-15 17H73l-15-17Z\" stroke=\"#6de8fa\" stroke-opacity=\".56\" stroke-width=\".85\"/><path class=\"ln k1 dim\" d=\"M68 45 79 34h42l11 11v60l-11 11H79l-11-11Z\" stroke=\"#6de8fa\" stroke-opacity=\".33\" stroke-width=\".75\" stroke-dasharray=\"2 3\"/><path class=\"ln k3 dim\" d=\"M64 48V38l13-14h13m46 78v10l-13 14h-13M110 24h13l13 14v10M90 126H77l-13-14v-10\" stroke=\"#f9acd4\" stroke-opacity=\".72\" stroke-width=\"1.1\"/><path class=\"ln k1 dim\" d=\"M14 51h20l10 10h14m-44 38h20l10-10h14m128-38h-20l-10 10h-14m44 38h-20l-10-10h-14\" stroke=\"#6de8fa\" stroke-opacity=\".49\" stroke-width=\".9\"/><path class=\"ln k3 dim\" d=\"M26 64h11l7 7h12m118 15h-11l-7-7h-12\" stroke=\"#f9acd4\" stroke-opacity=\".43\" stroke-width=\".8\" stroke-dasharray=\"2 3\"/><path class=\"ln k1 dim\" d=\"M20 39V30h10m140 0h10v9m0 72v9h-10m-140 0H20v-9\" stroke=\"#6de8fa\" stroke-opacity=\".42\" stroke-width=\"1\"/><g class=\"ext-orb2 dlc-d4-signal\"><circle class=\"dot\" cx=\"14\" cy=\"51\" r=\"1.65\" fill=\"#6de8fa\"/><circle class=\"dot\" cx=\"186\" cy=\"99\" r=\"1.65\" fill=\"#6de8fa\"/><circle class=\"dot\" cx=\"26\" cy=\"99\" r=\"1.2\" fill=\"#f9acd4\"/><circle class=\"dot\" cx=\"174\" cy=\"51\" r=\"1.2\" fill=\"#f9acd4\"/></g><path class=\"ln k1\" d=\"M84 60h32a9 9 0 0 1 8.6 6.4l4 13.1a5 5 0 0 1-8.1 5.3l-6.7-5.8H86.2l-6.7 5.8a5 5 0 0 1-8.1-5.3l4-13.1A9 9 0 0 1 84 60Z\" fill=\"#1a3046\" stroke=\"#6de8fa\" stroke-width=\"1.9\" stroke-linejoin=\"round\"/><path class=\"ln k1\" d=\"M86 65.5v9m-4.5-4.5h9\" stroke=\"#6de8fa\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><circle cx=\"114\" cy=\"70\" r=\"1.8\" fill=\"#6de8fa\"/><circle cx=\"119\" cy=\"66.5\" r=\"1.8\" fill=\"#f9acd4\"/><g class=\"ext-poly dlc-d4-revive\"><path class=\"ln k3\" d=\"m93 48 7-7 7 7m-13 52 6-6 6 6m-10 6 4-4 4 4\" stroke=\"#f9acd4\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><path class=\"ln k1 dim\" d=\"M88 53h24m-24 57h24M88 17h24m-24 116h24\" stroke=\"#6de8fa\" stroke-opacity=\".43\" stroke-width=\".8\" stroke-dasharray=\"2 3\"/></svg>",
  Gợi_ý: goiY,
  Khối_ban_đầu: () => ({ Hạt_nhân: CORE, Danh_vọng_thổ_dân: 0, Danh_vọng_người_chơi: 0, Thế_hệ_xa_nhất: THE_HE[0], Kết_cục: null }),
  schema: (z, K) => K.block(CORE, {
    Hạt_nhân: K.pick([CORE], CORE),
    Danh_vọng_thổ_dân: K.int(0, -100, 100),
    Danh_vọng_người_chơi: K.int(0, -100, 100),
    Bậc_thổ_dân: K.derived(),
    Bậc_người_chơi: K.derived(),
    Thế_hệ_xa_nhất: K.pick(THE_HE, THE_HE[0]),
    Kết_cục: K.ending(),
  }, finish),
  onUpdated(coreData, afterStat, beforeStat) {
    if (coreData?.Hạt_nhân !== CORE) return;
    const cu = beforeStat?.Hạt_nhân_tự_sự;
    const coreCu = cu?.Hạt_nhân === CORE ? cu : null;
    if (coreCu?.Kết_cục?.Đã_kết_thúc) return;
    const sanKhauCu = coreCu ? theHeSo(beforeStat?.Thời_không?.Bộ_hiện_tại) : 0;
    const sanKhauMoi = theHeSo(afterStat?.Thời_không?.Bộ_hiện_tại);
    const xaNhatCu = Math.max(sanKhauCu, theHeSo(coreCu?.Thế_hệ_xa_nhất));
    const Thế_hệ_xa_nhất = THE_HE[Math.max(xaNhatCu, sanKhauMoi)];
    if (sanKhauCu && sanKhauMoi > xaNhatCu) {
      return finish({
        ...coreData,
        Thế_hệ_xa_nhất,
        Danh_vọng_thổ_dân: quyDoi(coreCu.Danh_vọng_thổ_dân),
        Danh_vọng_người_chơi: quyDoi(coreCu.Danh_vọng_người_chơi),
      });
    }
    if (coreData.Thế_hệ_xa_nhất !== Thế_hệ_xa_nhất) return { ...coreData, Thế_hệ_xa_nhất };
  },
  page: ({ K }) => {
    function hienDiem(v) {
      const diem = K.clamp(K.num(v, 0), -100, 100);
      const dau = diem > 0 ? '+' : diem < 0 ? '−' : '';
      return { diem, text: dau + Math.abs(diem) };
    }

    function theDanhVong(h, ten, v, kieu) {
      const { diem, text } = hienDiem(v);
      return h('section', { class: 'dlc-d4-track ' + kieu, 'aria-label': ten },
        h('div', { class: 'dlc-d4-track-head' },
          h('span', { class: 'dlc-d4-track-name', text: ten }),
          h('span', { class: 'dlc-d4-grade', text: bac(diem) })
        ),
        h('strong', { class: 'dlc-d4-score', text }),
        h('div', { class: 'dlc-d4-scale', 'aria-hidden': 'true' },
          h('span', { class: 'dlc-d4-fill', style: {
            '--dlc-d4-left': Math.min(50, (100 + diem) / 2) + '%',
            '--dlc-d4-width': Math.abs(diem) / 2 + '%',
          } })
        ),
        h('div', { class: 'dlc-d4-ticks', 'aria-hidden': 'true' },
          h('span', { text: '−100' }),
          h('span', { text: '0' }),
          h('span', { text: '+100' })
        )
      );
    }

    function danhVongDuoi(h, ten, v, kieu) {
      return h('span', { class: kieu },
        h('span', { class: 'dlc-d4-dock-label', text: ten }),
        h('strong', { class: 'dlc-d4-dock-value', text: hienDiem(v).text })
      );
    }

    return {
      css,
      blocks: {
        名场面: khoiSuKien('Danh cảnh', ['Sự kiện', 'Ảnh hưởng'], 'scene'),
        天机: khoiSuKien('Thiên cơ', ['Rủi ro', 'Thời hạn'], 'warning'),
        // khoá Việt như các hạt nhân có sẵn: bộ vẽ chính văn chỉ bọc Kết_cục (chết vì tử kiếp khí vận thì vẽ bản khí vận),
        // thẻ <结局> trong chính văn vẫn tới đây qua bảng tên song ngữ của bộ vẽ
        Kết_cục: khoiSuKien('Kết cục', ['Nguyên nhân chết', 'Hung thủ'], 'ending'),
      },
      bar: {
        tab: CORE,
        iconPath: 'M7 6h10a5 5 0 0 1 4.8 3.7l1.1 4A3.4 3.4 0 0 1 17 17l-2.2-2H9.2L7 17a3.4 3.4 0 0 1-5.9-3.3l1.1-4A5 5 0 0 1 7 6Zm0 3v2H5v2h2v2h2v-2h2v-2H9V9H7Zm8 2v2h2v-2h-2Zm3-2v2h2V9h-2Z',
        page(stat, kit) {
          const { h } = kit;
          const c = K.coreOf(stat);
          if (c?.Hạt_nhân !== CORE) return h('div', { hidden: true });
          const bo = boOf(stat?.Thời_không?.Bộ_hiện_tại);
          return h('section', { class: 'dlc-d4-board', 'aria-label': 'Hai danh vọng' },
            h('div', { class: 'dlc-d4-board-header' },
              h('h3', { class: 'dlc-d4-board-title', text: 'Hai danh vọng' }),
              h('span', { class: 'dlc-d4-stage', text: theHeSo(bo) ? bo + ' · nhân vật chính thổ dân' : 'Nhân vật chính thổ dân' })
            ),
            h('div', { class: 'dlc-d4-board-grid' },
              theDanhVong(h, 'Danh vọng thổ dân', c.Danh_vọng_thổ_dân, 'dlc-d4-track-native'),
              theDanhVong(h, 'Danh vọng người chơi', c.Danh_vọng_người_chơi, 'dlc-d4-track-player')
            ),
            K.ended(c) ? h('div', { class: 'dlc-d4-result', text: 'Chung cuộc đã khoá' }) : null
          );
        },
        dock(stat, kit) {
          const { h } = kit;
          const c = K.coreOf(stat);
          if (c?.Hạt_nhân !== CORE) return h('span', { hidden: true });
          return h('span', { class: 'dlc-d4-dock', 'aria-label': 'Danh vọng ' + CORE },
            danhVongDuoi(h, 'Thổ dân', c.Danh_vọng_thổ_dân, 'dlc-d4-dock-native'),
            danhVongDuoi(h, 'Người chơi', c.Danh_vọng_người_chơi, 'dlc-d4-dock-player')
          );
        },
      },
    };
  },
};

registerDLExt('core', def);
// 斗罗远程正文结束
