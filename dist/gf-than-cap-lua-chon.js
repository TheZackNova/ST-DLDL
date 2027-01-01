// 斗罗远程正文 gf-than-cap-lua-chon.js 4.1.11
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();
function registerDLExt(type, def) {
  const payload = { type, def, scriptWin: window, registerMvuSchema };
  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);
  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);
}

const WEIGHTS = ['Thường nhật', 'Gợn sóng', 'Bước ngoặt', 'Nghịch mệnh', 'Cải thiên'];
const CHOICE_STATES = ['chờ chọn', 'đang thực hiện', 'chờ nhận thưởng', 'đã khép'];
const TAGS = ['Ổn trọng', 'Trung nhị', 'Muối mặt', 'Nghịch thiên'];
const TIERS = ['Bạch', 'Hoàng', 'Tử', 'Hồng', 'Kim', 'Thải'];
const DESTS = ['Hành_trang', 'Ví_tiền', 'Võ_hồn', 'Hồn_hoàn', 'Hồn_cốt', 'Lĩnh_vực', 'Công_pháp', 'Năng_lực_thiên_phú', 'Hiệu_ứng_đang_có', 'Tinh_thần_lực', 'Cấp_hồn_lực', 'Nghề_phụ', 'Khí_vận', 'Bảng', 'khác'];

const ICON_PATH = 'M12 2l2.4 5.2L20 9.6l-4.2 3.9 1 5.5L12 16.3 7.2 19l1-5.5L4 9.6l5.6-2.4L12 2zm0 5.4v5.2m0 3.1h.01';
const HEAD_MARK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-7"/><path d="M12 14L5 7"/><path d="M12 14l7-7"/><path d="M5 11V7h4"/><path d="M19 11V7h-4"/><circle cx="12" cy="4" r="1.6" fill="currentColor"/></svg>';

const RANK_TABLE = [
  [1000, 'Mặt dày thành thần'],
  [600, 'Vô địch Thiên Đế'],
  [300, 'Mặt dày tông sư'],
  [160, 'Độn thổ cao thủ'],
  [80, 'Truyền nhân trung nhị'],
  [30, 'Mới biết muối mặt'],
  [0, 'Chim non mặt mỏng'],
];

const DIFF_TEXT = {
  1: 'Giữ thể diện',
  2: 'Hơi ngượng',
  3: 'Muốn độn thổ',
  4: 'Muối mặt vang danh',
  5: 'Trời đất cùng ngượng',
};

const FALLBACK_POOL = {
  Tử: [
    { Tên: 'Hộp Cố Bản Đan mặt dày', Điểm_rơi: 'Hành_trang', Ghi_chú: 'Gồm ba viên Cố Bản Đan ôn nhuận, củng cố kinh mạch và tinh luyện nhẹ hồn lực; uống xong tự tin hẳn lên.' },
    { Tên: 'Uy áp trung nhị · Ngưng luyện tinh thần', Điểm_rơi: 'Tinh_thần_lực', Ghi_chú: 'Muối mặt nhiều lần nên tâm chí càng cứng cỏi; sức chịu áp lực và khả năng trấn nhiếp bằng tinh thần tăng nhẹ.' },
    { Tên: 'Hộ Tâm Bội bách luyện vô uý', Điểm_rơi: 'Hành_trang', Ghi_chú: 'Hồn đạo khí trang sức tinh xảo, đỡ được một lần chấn động tinh thần cùng giai hoặc một cơn xấu hổ phản phệ.' },
  ],
  Hồng: [
    { Tên: 'Lời thoại Thiên Đế · Tiếng quát vỡ mật', Điểm_rơi: 'Công_pháp', Ghi_chú: 'Bí pháp dồn hồn lực vào giọng nói để trấn nhiếp; hét kèm một câu thoại trung nhị thì làm rối tâm thần và nhịp đánh của đối phương trong chốc lát.' },
    { Tên: 'Tinh tuý kình giao thối thể', Điểm_rơi: 'Hành_trang', Ghi_chú: 'Tinh tuý kình giao lâu năm đã được hệ thống tinh luyện, nới dần giới hạn thể phách để chịu được hồn hoàn niên hạn cao hơn.' },
    { Tên: 'Trăm lần không ngượng · Đạo tâm vô uý', Điểm_rơi: 'Năng_lực_thiên_phú', Ghi_chú: 'Thiên phú bị động đúc nên từ độ mặt dày cực hạn: kháng tính trước uy áp, lời chế giễu và ảo cảnh tăng mạnh.' },
  ],
  Kim: [
    { Tên: 'Ngọc lộ tăng niên hạn hồn hoàn', Điểm_rơi: 'Hồn_hoàn', Ghi_chú: 'Uống vào thì niên hạn một hồn hoàn chủ tu hiện có tăng êm từ vài trăm đến hơn nghìn năm, không lo bạo thể.' },
    { Tên: 'Bí bảo thần tuyển · Đá thối hồn bản nguyên', Điểm_rơi: 'Hành_trang', Ghi_chú: 'Kỳ thạch chứa linh khí thiên địa tinh thuần, dùng để tinh luyện bản nguyên võ hồn hoặc ôn dưỡng phẩm chất hồn cốt đang có.' },
    { Tên: 'Vạn chúng chú mục · Hào quang thiên mệnh', Điểm_rơi: 'Khí_vận', Ghi_chú: 'Càng làm chuyện khác người trước mắt đám đông thì càng dễ gặp dữ hoá lành và tình cờ gặp cơ duyên ẩn.' },
  ],
};

function emptyChoice() {
  return {
    Tiêu_đề: '',
    Nguyên_do: '',
    Trọng_số_vận_mệnh: 'Thường nhật',
    Ngày_kích_hoạt: '',
    Trạng_thái: 'đã khép',
    Số_đã_chọn: 0,
    Phương_án: [],
  };
}

function faceRank(total) {
  const n = Number(total || 0);
  for (const [min, title] of RANK_TABLE) {
    if (n >= min) return title;
  }
  return 'Chim non mặt mỏng';
}

function starsStr(n) {
  const c = Math.max(1, Math.min(5, Number(n || 1)));
  return '★'.repeat(c) + '☆'.repeat(5 - c);
}

function tagKey(tag) {
  if (tag === 'Ổn trọng') return 'norm';
  if (tag === 'Trung nhị') return 'jiahao';
  if (tag === 'Muối mặt') return 'cringe';
  return 'insane';
}

function tierKey(t) {
  const map = { Bạch: 'w', Hoàng: 'y', Tử: 'p', Hồng: 'r', Kim: 'g', Thải: 'c' };
  return map[t] || 'w';
}

function shortRewardTitle(text, fallback) {
  const s = String(text || '').replace(/(?:[.,;:!?](?=\s|$)|\().*$/su, '').trim() || String(fallback || 'Phần thưởng Thần Cấp Lựa Chọn');
  return s.length > 90 ? s.slice(0, 90).replace(/\s+\S*$/u, '') : s;
}

registerDLExt('gf', {
  id: 'Thần Cấp Lựa Chọn',
  key: 'choice',
  Biển: 'Thần Cấp Lựa Chọn',
  Tab: 'Thần Tuyển',
  Tên_mặc_định: 'Hệ Thống Thần Tuyển',
  Cách_gọi_mặc_định: 'Ký chủ',
  Khẩu_hiệu: 'Chỉ cần ta không cần mặt mũi, người phải ngượng là cả Đấu La Đại Lục!',
  Ghi_chú: 'Chuyện lớn chuyện nhỏ đều có thể bật ra một lần lựa chọn: làm ổn trọng, làm trung nhị, hay làm muối mặt trước đám đông. Chuyện nhỏ thưởng nhỏ; chuyện lớn mà càng mặt dày thì thưởng càng hậu. Làm xong được Điểm mặt dày để đánh cược cơ duyên. Chuyên trị người nghiêm túc.',
  Biết_khí_vận: true,
  Màu_sắc: ['#ff5e7e', '#1a0c18'],
  Khẩu_khí_soạn_sẵn: [
    { Tên: 'Kẻ hóng chuyện đổ dầu', Cách_gọi: 'Ký chủ', Mô_tả: 'Độc miệng, thích đùa, chỉ sợ chuyện không đủ lớn. Khoái nhất là xúi ký chủ đọc thoại trung nhị và tự bêu mặt trước đám đông; cà khịa trúng tim đen nhưng phát thưởng rất sòng phẳng.' },
    { Tên: 'Giọng Thiên Đế trung nhị', Cách_gọi: 'Thiên Đế đại nhân', Mô_tả: 'Khoa trương hết cỡ, mở miệng là "mệnh ta do ta không do trời", "trấn sát mọi kẻ địch trên đời"; lần muối mặt nào cũng được thổi thành kỳ tích chấn cổ thước kim.' },
    { Tên: 'Hệ thống băng sơn', Cách_gọi: 'Ký chủ', Mô_tả: 'Bề ngoài lạnh tanh, việc công làm theo phép công, vậy mà nghiêm trang đưa ra những phương án ngượng chín mặt; buồn cười ở chỗ tương phản.' },
    { Tên: 'Dân chơi giang hồ', Cách_gọi: 'đại ca', Mô_tả: 'Giọng anh em xã hội, câu nào cũng "phải có số má", "kèo này phải ăn", dân dã và nhiệt tình quá mức.' },
  ],

  Khối_ban_đầu: (draft, base, startDate) => ({
    Điểm_mặt_dày: 10,
    Tổng_mặt_dày: 10,
    Tổng_lựa_chọn: 0,
    Chuỗi_muối_mặt: 0,
    Lượt_dò_hôm_nay: 3,
    Ngày_dò: String(startDate || ''),
    Yêu_cầu_kích_hoạt: false,
    Lựa_chọn_hiện_tại: emptyChoice(),
    Sổ_danh_cảnh: [],
  }),

  schema: (z, K) => {
    const optionShape = {
      Nhãn: K.pick(TAGS, 'Trung nhị'),
      Phong_cách: K.str('', 18),
      Yêu_cầu: K.str('', 110),
      Độ_khó: K.int(1, 1, 5),
      Phẩm_giai: K.pick(TIERS, 'Bạch'),
      Phần_thưởng: K.str('', 90),
      Điểm_rơi: K.pick(DESTS, 'Hành_trang'),
      Mặt_dày_thêm: K.int(0, 0, 35),
    };
    const recordShape = {
      Ngày: K.str('', 24),
      Tiêu_đề: K.str('', 28),
      Phong_cách: K.str('', 18),
      Màn_diễn: K.str('', 80),
      Độ_khó: K.int(1, 1, 5),
      Phẩm_giai: K.pick(TIERS, 'Bạch'),
      Phần_thưởng: K.str('', 80),
    };
    const choiceObj = z.object({
      Tiêu_đề: K.str('', 28),
      Nguyên_do: K.str('', 90),
      Trọng_số_vận_mệnh: K.pick(WEIGHTS, 'Thường nhật'),
      Ngày_kích_hoạt: K.str('', 24),
      Trạng_thái: K.pick(CHOICE_STATES, 'đã khép'),
      Số_đã_chọn: K.int(0, 0, 4),
      Phương_án: K.list(optionShape, 4),
    }).default(emptyChoice).catch(emptyChoice);

    return z.object({
      Điểm_mặt_dày: K.int(10, 0, 99999),
      Tổng_mặt_dày: K.int(10, 0, 99999),
      Tổng_lựa_chọn: K.int(0, 0, 9999),
      Chuỗi_muối_mặt: K.int(0, 0, 99),
      Lượt_dò_hôm_nay: K.int(3, 0, 5),
      Ngày_dò: K.str('', 24),
      Yêu_cầu_kích_hoạt: K.bool(false),
      Lựa_chọn_hiện_tại: choiceObj,
      Sổ_danh_cảnh: K.headList(recordShape, 12),
    });
  },

  remind: (gfData) => {
    const g = gfData || {};
    const cur = g.Lựa_chọn_hiện_tại || emptyChoice();
    const opts = Array.isArray(cur.Phương_án) ? cur.Phương_án : [];
    const idx = Number(cur.Số_đã_chọn || 0);
    const sel = idx >= 1 && idx <= opts.length ? opts[idx - 1] : null;
    const pending = Array.isArray(g.Chờ_nhập) ? g.Chờ_nhập.filter((x) => x && x.Trạng_thái === 'Chờ_nhập').length : 0;
    let msg = '';
    const cut = (s, n) => { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/u, '') + '…' : t; };
    const title = cut(cur.Tiêu_đề || 'Thần Cấp Lựa Chọn', 60);
    if (g.Yêu_cầu_kích_hoạt) {
      msg = '[Đã mở dò vận mệnh] Lượt này phải kích hoạt ngay một Thần Cấp Lựa Chọn hợp cảnh hiện tại (3 đến 4 phương án: Ổn trọng, Trung nhị, Muối mặt...) và đặt Yêu_cầu_kích_hoạt thành false.';
    } else if (cur.Trạng_thái === 'chờ chọn' && opts.length > 0) {
      msg = `[Chờ chọn · ${title}] ${opts.length} phương án (${cur.Trọng_số_vận_mệnh || 'Thường nhật'}). Lời nói, hành động làm trọn một phương án (kể cả Ổn trọng) thì ghi Số_đã_chọn và chuyển "chờ nhận thưởng"; cảnh cũ đã qua thì thay lựa chọn mới ngay lượt này.`;
    } else if (cur.Trạng_thái === 'đang thực hiện' && sel) {
      msg = `[Đang thực hiện · ${sel.Nhãn || 'lựa chọn'}] Yêu cầu: "${cut(sel.Yêu_cầu, 220)}". ` + (sel.Nhãn === 'Ổn trọng' ? 'Làm bình thường xong thì đặt Trạng_thái "chờ nhận thưởng".' : 'Làm đủ động tác và lời thoại mới được đặt Trạng_thái "chờ nhận thưởng"; làm qua loa không tính.');
    } else if (cur.Trạng_thái === 'chờ nhận thưởng') {
      msg = `[Chờ nhận thưởng] "${title}" đã đạt; nhắc ký chủ lên bảng bấm nhận. Trước khi nhận, cấm ghi đè lựa chọn hoặc tự phát thưởng.`;
    } else {
      msg = `[Thần tuyển trống] (Điểm mặt dày ${g.Điểm_mặt_dày ?? 0}, chuỗi ${g.Chuỗi_muối_mặt ?? 0}) Lượt này có đối thoại, hoạt động thường ngày hoặc sự việc đi tiếp thì hãy kích hoạt lựa chọn. Chuyện vặt ghi "Thường nhật", thưởng Bạch đến Hoàng; chuyện lớn thưởng hậu.`;
    }
    if (pending > 0) msg += ` Chờ nhập: ${pending} mục, lượt này viết cảnh nhận và nhập vào biến.`;
    return msg.slice(0, 590);
  },

  onUpdated: (gfData, afterStat) => {
    if (!gfData || typeof gfData !== 'object') return;
    const patch = {};
    const today = String(afterStat?.Thời_không?.Ngày_thế_giới || '').trim();
    if (today && gfData.Ngày_dò !== today) {
      patch.Ngày_dò = today;
      patch.Lượt_dò_hôm_nay = 3;
    }
    if (gfData.Yêu_cầu_kích_hoạt && gfData.Lựa_chọn_hiện_tại?.Trạng_thái === 'chờ chọn' && Array.isArray(gfData.Lựa_chọn_hiện_tại.Phương_án) && gfData.Lựa_chọn_hiện_tại.Phương_án.length > 0) {
      patch.Yêu_cầu_kích_hoạt = false;
    }
    if (Object.keys(patch).length > 0) {
      try { Object.assign(gfData, patch); } catch {}
      return patch;
    }
  },

  act: async (actionName, payload, helpers) => {
    const g = helpers.gfData || {};
    const cur = g.Lựa_chọn_hiện_tại || emptyChoice();
    const opts = Array.isArray(cur.Phương_án) ? cur.Phương_án : [];

    if (actionName === 'Chọn phương án') {
      const idx = Number(payload?.index || 0);
      const hasValidSel = Number(cur.Số_đã_chọn || 0) >= 1 && Number(cur.Số_đã_chọn || 0) <= opts.length;
      const canLock = cur.Trạng_thái === 'chờ chọn' || (cur.Trạng_thái === 'đang thực hiện' && !hasValidSel);
      if (!canLock || idx < 1 || idx > opts.length) {
        return { ok: false, why: 'Hiện không có phương án nào để chốt' };
      }
      const opt = opts[idx - 1];
      helpers.updateGf({
        Lựa_chọn_hiện_tại: { ...cur, Số_đã_chọn: idx, Trạng_thái: 'đang thực hiện' },
      });
      return {
        ok: true,
        msg: `Đã chốt "${opt.Phong_cách || opt.Nhãn}"! Lượt này cứ muối mặt mà làm cho trọn!`,
      };
    }

    if (actionName === 'Nhận thưởng lựa chọn') {
      if (cur.Trạng_thái !== 'chờ nhận thưởng') {
        return { ok: false, why: 'Hệ thống chưa nghiệm thu; hãy làm trọn yêu cầu trong chính văn trước' };
      }
      if (Array.isArray(g.Chờ_nhập) && g.Chờ_nhập.length >= 20) {
        return { ok: false, why: 'Kho chờ nhập đã đủ 20 mục; hãy đi tiếp cốt truyện để nhập bớt rồi nhận' };
      }
      const idx = Number(payload?.index || cur.Số_đã_chọn || 0);
      const opt = idx >= 1 && idx <= opts.length ? opts[idx - 1] : null;
      if (!opt) {
        return { ok: false, why: 'Không tìm thấy phương án đã chốt' };
      }
      const diff = Math.max(1, Math.min(5, Number(opt.Độ_khó || 1)));
      const tier = TIERS.includes(opt.Phẩm_giai) ? opt.Phẩm_giai : 'Bạch';
      const dest = DESTS.includes(opt.Điểm_rơi) ? opt.Điểm_rơi : 'Hành_trang';
      const prevStreak = Number(g.Chuỗi_muối_mặt || 0);
      const nextStreak = diff >= 3 ? Math.min(99, prevStreak + 1) : (diff === 2 && opt.Nhãn !== 'Ổn trọng' ? prevStreak : 0);
      const streakBonus = diff >= 3 ? Math.min(15, prevStreak * 3) : 0;
      const baseFace = Math.max(0, Number(opt.Mặt_dày_thêm ?? (diff * 4)));
      const faceGain = baseFace + streakBonus;
      const rewardName = shortRewardTitle(opt.Phần_thưởng, `Thưởng: ${cur.Tiêu_đề || 'Thần Cấp Lựa Chọn'}`);

      helpers.addPendingReward({
        Tên: rewardName,
        Phẩm_giai: tier,
        Nguồn: 'Nhiệm_vụ',
        Xuất_xứ: `Thần Cấp Lựa Chọn · ${String(cur.Tiêu_đề || 'Lựa chọn vận mệnh').slice(0, 80)}`,
        Ghi_chú: `${String(opt.Phần_thưởng || 'Phần thưởng lựa chọn').slice(0, 450)} (đã làm "${opt.Phong_cách || opt.Nhãn}", độ khó ★${diff})`,
        Điểm_rơi: dest,
      });

      const rec = {
        Ngày: String(helpers.today?.() || cur.Ngày_kích_hoạt || '').slice(0, 60),
        Tiêu_đề: String(cur.Tiêu_đề || 'Lựa chọn vận mệnh').slice(0, 112),
        Phong_cách: String(opt.Phong_cách || opt.Nhãn || 'Trung nhị').slice(0, 72),
        Màn_diễn: String(opt.Yêu_cầu || '').slice(0, 400),
        Độ_khó: diff,
        Phẩm_giai: tier,
        Phần_thưởng: String(opt.Phần_thưởng || rewardName).slice(0, 400),
      };
      const prevLogs = Array.isArray(g.Sổ_danh_cảnh) ? g.Sổ_danh_cảnh : [];
      helpers.updateGf({
        Điểm_mặt_dày: Math.min(99999, Number(g.Điểm_mặt_dày || 0) + faceGain),
        Tổng_mặt_dày: Math.min(99999, Number(g.Tổng_mặt_dày || 0) + faceGain),
        Tổng_lựa_chọn: Math.min(9999, Number(g.Tổng_lựa_chọn || 0) + 1),
        Chuỗi_muối_mặt: nextStreak,
        Sổ_danh_cảnh: [rec, ...prevLogs].slice(0, 12),
        Lựa_chọn_hiện_tại: { ...cur, Trạng_thái: 'đã khép' },
      });
      return {
        ok: true,
        msg: `[Bậc ${tier}] Phần thưởng đã vào kho chờ nhập! Điểm mặt dày +${faceGain}${nextStreak >= 2 ? ` (chuỗi muối mặt ×${nextStreak}!)` : ''}`,
      };
    }

    if (actionName === 'Bỏ lựa chọn') {
      const hasValidSel = Number(cur.Số_đã_chọn || 0) >= 1 && Number(cur.Số_đã_chọn || 0) <= opts.length;
      const isBrokenClaim = cur.Trạng_thái === 'chờ nhận thưởng' && !hasValidSel;
      if (cur.Trạng_thái !== 'chờ chọn' && cur.Trạng_thái !== 'đang thực hiện' && !isBrokenClaim) {
        return { ok: false, why: 'Hiện không có lựa chọn nào để bỏ' };
      }
      helpers.updateGf({
        Lựa_chọn_hiện_tại: { ...cur, Trạng_thái: 'đã khép', Số_đã_chọn: 0 },
        Chuỗi_muối_mặt: 0,
      });
      return { ok: true, msg: 'Đã bỏ lựa chọn này: giữ được thể diện, nhưng chuỗi muối mặt về 0!' };
    }

    if (actionName === 'Dò vận mệnh') {
      if (cur.Trạng_thái && cur.Trạng_thái !== 'đã khép') {
        return { ok: false, why: 'Đang có một lựa chọn chưa khép, hãy xử lý trước' };
      }
      if (g.Yêu_cầu_kích_hoạt) {
        return { ok: false, why: 'Đang dò rồi, lượt trả lời sau sẽ bật ra lựa chọn' };
      }
      const left = Number(g.Lượt_dò_hôm_nay || 0);
      if (left <= 0) {
        return { ok: false, why: 'Hôm nay đã hết lượt dò, sang ngày mới trong truyện sẽ có lại' };
      }
      helpers.updateGf({
        Lượt_dò_hôm_nay: left - 1,
        Yêu_cầu_kích_hoạt: true,
      });
      return { ok: true, msg: 'Đã mở dò vận mệnh! Lượt sau chắc chắn có Thần Cấp Lựa Chọn!' };
    }

    if (actionName === 'Mặt dày đánh cược') {
      if (Array.isArray(g.Chờ_nhập) && g.Chờ_nhập.length >= 20) {
        return { ok: false, why: 'Kho chờ nhập đã đủ 20 mục; hãy đi tiếp cốt truyện để nhập bớt rồi cược' };
      }
      const isLux = payload?.mode === 'lux';
      const cost = isLux ? 80 : 30;
      const face = Number(g.Điểm_mặt_dày || 0);
      if (face < cost) {
        return { ok: false, why: `Không đủ Điểm mặt dày (cần ${cost}, đang có ${face}); nhận thêm vài phương án muối mặt đi!` };
      }
      const streak = Number(g.Chuỗi_muối_mặt || 0);
      const r = Math.random();
      const tier = isLux ? (r < (streak >= 3 ? 0.45 : 0.25) ? 'Kim' : 'Hồng') : (r < 0.25 ? 'Hồng' : 'Tử');

      let picked = null;
      try {
        if (typeof helpers.pickLuckReward === 'function') {
          picked = helpers.pickLuckReward(tier, 'Rút Thăm');
        }
      } catch {}

      let reward;
      if (picked && typeof picked === 'object' && picked.Tên) {
        reward = {
          Tên: String(picked.Tên).slice(0, 112),
          Phẩm_giai: TIERS.includes(picked.Phẩm_giai) ? picked.Phẩm_giai : tier,
          Nguồn: 'Rút Thăm',
          Xuất_xứ: String(picked.Xuất_xứ || (isLux ? 'Thần Cấp Lựa Chọn · Thiên Đế Đại Đổ' : 'Thần Cấp Lựa Chọn · Hộp mù mặt dày')).slice(0, 120),
          Ghi_chú: String(picked.Ghi_chú || 'Cơ duyên hiếm có, giành được nhờ lấy da mặt cực dày lay động khí vận thiên đạo.').slice(0, 640),
          Điểm_rơi: DESTS.includes(picked.Điểm_rơi) ? picked.Điểm_rơi : 'Khí_vận',
          Từ_điều: picked.Từ_điều || undefined,
        };
      } else {
        const pool = FALLBACK_POOL[tier] || FALLBACK_POOL.Tử;
        const item = pool[Math.floor(Math.random() * pool.length)];
        reward = {
          Tên: item.Tên,
          Phẩm_giai: tier,
          Nguồn: 'Rút Thăm',
          Xuất_xứ: isLux ? 'Thần Cấp Lựa Chọn · Thiên Đế Đại Đổ' : 'Thần Cấp Lựa Chọn · Hộp mù mặt dày',
          Ghi_chú: item.Ghi_chú,
          Điểm_rơi: item.Điểm_rơi,
        };
      }

      helpers.addPendingReward(reward);
      helpers.updateGf({ Điểm_mặt_dày: Math.max(0, face - cost) });
      return {
        ok: true,
        msg: `Mặt dày đánh cược thắng lớn! Giành được [Bậc ${reward.Phẩm_giai}] ${reward.Tên} (đã vào kho chờ nhập)`,
      };
    }

    return { ok: false, why: 'Thao tác không rõ' };
  },

  page: ({ D, INFO, shared, act, disabledReason, syncBar }) => {
    const css = `
@keyframes chToast { 0% { opacity: 0; } 12%, 82% { opacity: 1; } 100% { opacity: 0; } }
#dl-root .jp[data-sys="choice"] .jp-toast { position: sticky; left: auto; bottom: 14px; width: fit-content; margin: 0 auto; transform: none; animation-name: chToast; }
#dl-root .jp[data-sys="choice"] .ch-gcard .ch-btn { justify-content: center; text-align: center; }
#dl-root .jp[data-sys="choice"], #dl-root .jp[data-sys="choice"] * { box-sizing: border-box; }
#dl-root .jp[data-sys="choice"] { --ch-ac: #ff5e7e; --ch-ac2: #ffb84d; --ch-bg: rgba(26,12,24,.72); --ch-bd: rgba(255,94,126,.28); }
#dl-root .jp[data-sys="choice"] .ch-sec { margin: 10px 0; padding: 12px; border-radius: 12px; background: linear-gradient(155deg, rgba(42,16,36,.78), rgba(16,10,20,.88)); border: 1px solid var(--ch-bd); box-shadow: inset 0 1px 0 rgba(255,255,255,.06); }
#dl-root .jp[data-sys="choice"] .ch-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
#dl-root .jp[data-sys="choice"] .ch-ttl { font-size: 13.5px; font-weight: 700; color: #ffe6ee; letter-spacing: .03em; display: flex; align-items: center; gap: 6px; }
#dl-root .jp[data-sys="choice"] .ch-badges { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
#dl-root .jp[data-sys="choice"] .ch-pill { font-size: 10.5px; padding: 2px 7px; border-radius: 999px; font-weight: 600; border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.06); color: #f6dce5; }
#dl-root .jp[data-sys="choice"] .ch-pill.w-0 { color: #9ef0c8; border-color: rgba(158,240,200,.38); background: rgba(52,211,153,.1); }
#dl-root .jp[data-sys="choice"] .ch-pill.w-1 { color: #9fd5ff; border-color: rgba(159,213,255,.35); }
#dl-root .jp[data-sys="choice"] .ch-pill.w-2 { color: #ffd166; border-color: rgba(255,209,102,.4); }
#dl-root .jp[data-sys="choice"] .ch-pill.w-3 { color: #ff7aa2; border-color: rgba(255,122,162,.5); background: rgba(255,94,126,.14); }
#dl-root .jp[data-sys="choice"] .ch-pill.w-4 { color: #fff0b3; border-color: rgba(255,200,87,.7); background: linear-gradient(90deg, rgba(255,94,126,.35), rgba(255,184,77,.35)); }
#dl-root .jp[data-sys="choice"] .ch-pill.st-hot { color: #fff; background: linear-gradient(90deg, #ff5e7e, #ff9a44); border-color: transparent; }
#dl-root .jp[data-sys="choice"] .ch-pill.st-run { color: #ffe08a; background: rgba(255,184,77,.16); border-color: rgba(255,184,77,.45); }
#dl-root .jp[data-sys="choice"] .ch-reason { font-size: 12px; line-height: 1.55; color: rgba(255,230,238,.8); margin-bottom: 10px; padding: 7px 9px; border-radius: 8px; background: rgba(0,0,0,.22); border-left: 2px solid var(--ch-ac); }
#dl-root .jp[data-sys="choice"] .ch-grid { display: flex; flex-direction: column; gap: 8px; }
#dl-root .jp[data-sys="choice"] .ch-card { position: relative; padding: 10px 11px; border-radius: 10px; background: rgba(20,12,24,.78); border: 1px solid rgba(255,255,255,.1); transition: border-color .2s, transform .15s, box-shadow .2s; }
#dl-root .jp[data-sys="choice"] .ch-card[data-tag="norm"] { border-left: 3px solid #6cb8ff; }
#dl-root .jp[data-sys="choice"] .ch-card[data-tag="jiahao"] { border-left: 3px solid #ffb84d; }
#dl-root .jp[data-sys="choice"] .ch-card[data-tag="cringe"] { border-left: 3px solid #ff5e7e; background: linear-gradient(135deg, rgba(255,94,126,.11), rgba(20,12,24,.82)); }
#dl-root .jp[data-sys="choice"] .ch-card[data-tag="insane"] { border-left: 3px solid #c96bff; background: linear-gradient(135deg, rgba(201,107,255,.16), rgba(255,94,126,.12), rgba(20,12,24,.88)); }
#dl-root .jp[data-sys="choice"] .ch-card.is-picked { border-color: rgba(255,184,77,.72); box-shadow: 0 0 14px rgba(255,94,126,.25); }
#dl-root .jp[data-sys="choice"] .ch-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; flex-wrap: wrap; }
#dl-root .jp[data-sys="choice"] .ch-tag { font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 6px; }
#dl-root .jp[data-sys="choice"] .ch-tag.t-norm { background: rgba(108,184,255,.16); color: #9ed2ff; }
#dl-root .jp[data-sys="choice"] .ch-tag.t-jiahao { background: rgba(255,184,77,.18); color: #ffd080; }
#dl-root .jp[data-sys="choice"] .ch-tag.t-cringe { background: rgba(255,94,126,.22); color: #ff9ab0; }
#dl-root .jp[data-sys="choice"] .ch-tag.t-insane { background: linear-gradient(90deg, rgba(201,107,255,.32), rgba(255,94,126,.3)); color: #f6c2ff; }
#dl-root .jp[data-sys="choice"] .ch-diff { font-size: 11px; color: #ffcf6e; letter-spacing: .04em; }
#dl-root .jp[data-sys="choice"] .ch-req { font-size: 12.5px; line-height: 1.55; color: #fff2f6; margin-bottom: 7px; }
#dl-root .jp[data-sys="choice"] .ch-rew { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11.5px; color: rgba(255,226,236,.88); padding: 5px 8px; border-radius: 7px; background: rgba(255,255,255,.045); }
#dl-root .jp[data-sys="choice"] .ch-tier { font-size: 10.5px; font-weight: 700; padding: 1px 6px; border-radius: 5px; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-w { background: rgba(220,225,235,.16); color: #e2e8f0; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-y { background: rgba(250,204,21,.2); color: #fde047; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-p { background: rgba(192,132,252,.22); color: #d8b4fe; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-r { background: rgba(248,113,113,.24); color: #fca5a5; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-g { background: rgba(251,191,36,.28); color: #fef08a; }
#dl-root .jp[data-sys="choice"] .ch-tier.tr-c { background: linear-gradient(90deg, rgba(255,94,126,.4), rgba(255,204,77,.4), rgba(124,185,255,.4)); color: #fff; }
#dl-root .jp[data-sys="choice"] .ch-face-chip { margin-left: auto; font-size: 10.5px; color: #ff9ab0; font-weight: 600; }
#dl-root .jp[data-sys="choice"] .ch-act-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
#dl-root .jp[data-sys="choice"] .ch-btn { appearance: none; cursor: pointer; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 8px; border: 1px solid rgba(255,94,126,.45); color: #fff; background: linear-gradient(135deg, #ff5e7e, #d93b6b); transition: transform .12s, filter .15s, opacity .15s; }
#dl-root .jp[data-sys="choice"] .ch-btn:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }
#dl-root .jp[data-sys="choice"] .ch-btn:disabled { opacity: .45; cursor: not-allowed; }
#dl-root .jp[data-sys="choice"] .ch-btn.gold { background: linear-gradient(135deg, #ff9a3c, #ff5e7e); border-color: rgba(255,214,120,.65); box-shadow: 0 3px 12px rgba(255,94,126,.28); }
#dl-root .jp[data-sys="choice"] .ch-btn.ghost { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.16); color: rgba(255,226,236,.8); font-weight: 600; }
#dl-root .jp[data-sys="choice"] .ch-claim-box { text-align: center; padding: 12px; border-radius: 10px; background: radial-gradient(circle at top, rgba(255,94,126,.24), rgba(20,10,22,.85)); border: 1px solid rgba(255,184,77,.5); }
#dl-root .jp[data-sys="choice"] .ch-claim-box .ch-btn.gold { width: 100%; padding: 9px 14px; font-size: 13px; margin-top: 8px; }
#dl-root .jp[data-sys="choice"] .ch-idle { text-align: center; padding: 10px 6px; color: rgba(255,224,234,.72); font-size: 12px; line-height: 1.6; }
#dl-root .jp[data-sys="choice"] .ch-gamble-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
#dl-root .jp[data-sys="choice"] .ch-gcard { display: flex; flex-direction: column; gap: 4px; padding: 10px; border-radius: 10px; background: rgba(18,10,22,.72); border: 1px solid rgba(255,94,126,.24); }
#dl-root .jp[data-sys="choice"] .ch-gcard.lux { border-color: rgba(255,184,77,.42); background: linear-gradient(155deg, rgba(58,20,38,.7), rgba(18,10,22,.85)); }
#dl-root .jp[data-sys="choice"] .ch-gcard b { font-size: 12.5px; color: #ffeaf0; }
#dl-root .jp[data-sys="choice"] .ch-gcard span { font-size: 11px; color: rgba(255,220,232,.72); line-height: 1.45; }
#dl-root .jp[data-sys="choice"] .ch-gcard .ch-btn { margin-top: 4px; width: 100%; }
#dl-root .jp[data-sys="choice"] .ch-log-list { display: flex; flex-direction: column; gap: 6px; max-height: 210px; overflow-y: auto; }
#dl-root .jp[data-sys="choice"] .ch-log { padding: 7px 9px; border-radius: 8px; background: rgba(0,0,0,.24); border: 1px solid rgba(255,255,255,.07); font-size: 11.5px; }
#dl-root .jp[data-sys="choice"] .ch-log-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 3px; color: #ffe4ec; }
#dl-root .jp[data-sys="choice"] .ch-log-sub { color: rgba(255,220,232,.74); line-height: 1.45; }
[data-dlp-theme] .sx[data-sys="choice"] { border-color: rgba(255,94,126,.55); background: linear-gradient(160deg, rgba(36,13,30,.94), rgba(17,9,22,.96)); box-shadow: 0 8px 26px rgba(255,94,126,.18), inset 0 1px 0 rgba(255,200,214,.14); }
[data-dlp-theme] .sx[data-sys="choice"] .sx-hd { border-bottom-color: rgba(255,94,126,.3); }
[data-dlp-theme] .sx[data-sys="choice"] .sx-tag { background: linear-gradient(90deg, #ff5e7e, #ff9a44); color: #fff; }
[data-dlp-surface="light"] .sx[data-sys="choice"] { background: linear-gradient(160deg, #fff5f8, #fff9f2); border-color: rgba(225,58,104,.45); color: #361422; box-shadow: 0 6px 20px rgba(225,58,104,.12); }
[data-dlp-surface="light"] .sx[data-sys="choice"] .sx-hd { border-bottom-color: rgba(225,58,104,.22); color: #6e1534; }
`;

    const mount = (parent, node) => {
      if (!node) return;
      if (typeof node === 'string') {
        const t = D.createElement('template');
        t.innerHTML = node;
        parent.appendChild(t.content);
      } else {
        parent.appendChild(node);
      }
    };

    let flash = null;
    return {
      css,
      bar: {
        tab: INFO.Tab,
        iconPath: ICON_PATH,
        dock(stat, kit) {
          const gf = stat?.Bàn_Tay_Vàng || {};
          const cur = gf.Lựa_chọn_hiện_tại || emptyChoice();
          const opts = Array.isArray(cur.Phương_án) ? cur.Phương_án : [];
          const pending = Array.isArray(gf.Chờ_nhập) ? gf.Chờ_nhập.filter((x) => x && x.Trạng_thái === 'Chờ_nhập').length : 0;
          if (cur.Trạng_thái === 'chờ nhận thưởng') {
            return shared.dockMark(INFO.key, ICON_PATH, '<b>Nhận thưởng!</b>', 'hot', 'Đã nghiệm thu, bấm để nhận thưởng', kit, INFO.Tab);
          }
          if (cur.Trạng_thái === 'chờ chọn' && opts.length > 0) {
            return shared.dockMark(INFO.key, ICON_PATH, `<b>${opts.length} lựa chọn</b>`, 'hot', 'Có Thần Cấp Lựa Chọn mới', kit, INFO.Tab);
          }
          if (cur.Trạng_thái === 'đang thực hiện') {
            return shared.dockMark(INFO.key, ICON_PATH, '<b>Đang làm</b>', 'hot', 'Đang thực hiện phương án đã chốt', kit, INFO.Tab);
          }
          if (gf.Yêu_cầu_kích_hoạt) {
            return shared.dockMark(INFO.key, ICON_PATH, '<b>Đang dò</b>', 'hot', 'Lượt sau sẽ có Thần Cấp Lựa Chọn', kit, INFO.Tab);
          }
          if (pending > 0) {
            return shared.dockMark(INFO.key, ICON_PATH, `<b>${pending} chờ nhập</b>`, 'hot', 'Có phần thưởng chờ nhập', kit, INFO.Tab);
          }
          return shared.dockMark(INFO.key, ICON_PATH, `Mặt dày ${Number(gf.Điểm_mặt_dày || 0)}`, 'dim', 'Hệ Thống Thần Tuyển', kit, INFO.Tab);
        },
        page(stat, kit) {
          const esc = shared.esc;
          const gf = stat?.Bàn_Tay_Vàng || {};
          const cur = gf.Lựa_chọn_hiện_tại || emptyChoice();
          const opts = Array.isArray(cur.Phương_án) ? cur.Phương_án : [];
          const idx = Number(cur.Số_đã_chọn || 0);
          const sel = idx >= 1 && idx <= opts.length ? opts[idx - 1] : null;
          const locked = disabledReason(kit);
          const facePts = Number(gf.Điểm_mặt_dày || 0);
          const totalFace = Number(gf.Tổng_mặt_dày || 0);
          const streak = Number(gf.Chuỗi_muối_mặt || 0);
          const totalDone = Number(gf.Tổng_lựa_chọn || 0);
          const scanLeft = Number(gf.Lượt_dò_hôm_nay ?? 3);
          const logs = Array.isArray(gf.Sổ_danh_cảnh) ? gf.Sổ_danh_cảnh : [];

          const root = D.createElement('div');
          root.className = 'jp';
          root.dataset.sys = INFO.key;

          mount(root, shared.lockBanner(locked));
          mount(root, shared.head(gf, {
            mark: HEAD_MARK,
            stats: [
              { k: 'face', v: facePts, label: 'Điểm' },
              { k: 'streak', v: streak, label: 'Chuỗi' },
              { k: 'done', v: totalDone, label: 'Xong' },
              { k: 'rank', v: faceRank(totalFace), label: 'Cảnh giới' },
            ],
          }, kit));
          if (typeof shared.bindToneEditor === 'function') {
            shared.bindToneEditor(root, gf, kit);
          }

          let busy = false;
          const fireAction = async (name, payload, ev, shouldBurst) => {
            if (busy || locked) return;
            busy = true;
            const btn = ev?.currentTarget;
            if (btn) btn.disabled = true;
            try {
              const res = await act(name, payload, { deferRefresh: true });
              if (res && res.ok) {
                if (shouldBurst && typeof shared.burst === 'function') {
                  try {
                    const r = btn ? btn.getBoundingClientRect() : root.getBoundingClientRect();
                    const rr = root.getBoundingClientRect();
                    shared.burst(root, r.left - rr.left + r.width / 2, r.top - rr.top + r.height / 2, INFO.Màu_sắc, kit);
                  } catch {}
                }
                flash = { msg: res.msg || 'Xong', until: Date.now() + 2500 };
                setTimeout(() => { try { syncBar && syncBar(kit); } catch {} }, 260);
              } else {
                shared.toast(root, (res && res.why) || 'Chưa làm được');
                if (btn) btn.disabled = false;
              }
            } catch (e) {
              shared.toast(root, 'Lỗi khi thực hiện: ' + String(e?.message || e));
              if (btn) btn.disabled = false;
            } finally {
              busy = false;
            }
          };

          const stageSec = D.createElement('section');
          stageSec.className = 'ch-sec';
          const stateLabel = cur.Trạng_thái === 'chờ chọn' ? 'Chờ chọn' : cur.Trạng_thái === 'đang thực hiện' ? 'Đang thực hiện' : cur.Trạng_thái === 'chờ nhận thưởng' ? 'Đã nghiệm thu · Nhận thưởng' : 'Đang chờ vận mệnh';
          const stCls = cur.Trạng_thái === 'chờ nhận thưởng' || cur.Trạng_thái === 'chờ chọn' ? 'st-hot' : cur.Trạng_thái === 'đang thực hiện' ? 'st-run' : '';
          let stageHtml = `<div class="ch-hd"><div class="ch-ttl">⚡ ${esc(cur.Trạng_thái !== 'đã khép' && cur.Tiêu_đề ? cur.Tiêu_đề : 'Đài lựa chọn vận mệnh')}</div><div class="ch-badges">`;
          if (cur.Trạng_thái !== 'đã khép') {
            stageHtml += `<span class="ch-pill w-${Math.max(0, WEIGHTS.indexOf(cur.Trọng_số_vận_mệnh))}">Vận mệnh · ${esc(cur.Trọng_số_vận_mệnh || 'Thường nhật')}</span>`;
          }
          stageHtml += `<span class="ch-pill ${stCls}">${esc(stateLabel)}</span></div></div>`;
          if (cur.Trạng_thái !== 'đã khép' && cur.Nguyên_do) {
            stageHtml += `<div class="ch-reason">${esc(cur.Nguyên_do)}</div>`;
          }

          if (cur.Trạng_thái === 'chờ chọn' && opts.length > 0) {
            stageHtml += '<div class="ch-grid">';
            opts.forEach((o, i) => {
              const tk = tagKey(o.Nhãn);
              const trk = tierKey(o.Phẩm_giai);
              const diff = Math.max(1, Math.min(5, Number(o.Độ_khó || 1)));
              const btnText = diff >= 4 ? 'Liều cái mặt này, nhận!' : diff >= 2 ? 'Chính nó, chốt!' : 'Giữ thể diện, chọn cái này';
              stageHtml += `<div class="ch-card" data-tag="${tk}">` +
                `<div class="ch-card-top"><div><span class="ch-tag t-${tk}">${i + 1}. ${esc(o.Phong_cách || o.Nhãn)}</span></div>` +
                `<div class="ch-diff">${starsStr(diff)} · ${esc(DIFF_TEXT[diff] || '')}</div></div>` +
                `<div class="ch-req">${esc(o.Yêu_cầu || 'Làm theo chỉ dẫn của vận mệnh')}</div>` +
                `<div class="ch-rew"><span class="ch-tier tr-${trk}">Bậc ${esc(o.Phẩm_giai || 'Bạch')}</span>` +
                `<span>[${esc(String(o.Điểm_rơi || 'Hành_trang').replace(/_/gu, ' '))}] ${esc(o.Phần_thưởng || 'Phần thưởng bí ẩn')}</span>` +
                `<span class="ch-face-chip">Mặt dày +${Number(o.Mặt_dày_thêm || 0)}</span></div>` +
                `<div class="ch-act-row"><button type="button" class="ch-btn ${diff >= 3 ? 'gold' : ''}" data-pick="${i + 1}" ${locked ? 'disabled' : ''}>${btnText}</button></div>` +
                `</div>`;
            });
            stageHtml += '</div>';
            stageHtml += `<div class="ch-act-row"><button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Thôi, tôi còn cần mặt mũi (bỏ lần này)</button></div>`;
          } else if (cur.Trạng_thái === 'đang thực hiện' && sel) {
            const tk = tagKey(sel.Nhãn);
            const trk = tierKey(sel.Phẩm_giai);
            const diff = Math.max(1, Math.min(5, Number(sel.Độ_khó || 1)));
            stageHtml += `<div class="ch-card is-picked" data-tag="${tk}">` +
              `<div class="ch-card-top"><span class="ch-tag t-${tk}">Đã chốt · Phương án ${idx} · ${esc(sel.Phong_cách || sel.Nhãn)}</span>` +
              `<span class="ch-diff">${starsStr(diff)} · ${esc(DIFF_TEXT[diff] || '')}</span></div>` +
              `<div class="ch-req"><b>Yêu cầu: </b>${esc(sel.Yêu_cầu || '')}</div>` +
              `<div class="ch-rew"><span class="ch-tier tr-${trk}">Bậc ${esc(sel.Phẩm_giai || 'Bạch')}</span>` +
              `<span>[${esc(String(sel.Điểm_rơi || 'Hành_trang').replace(/_/gu, ' '))}] ${esc(sel.Phần_thưởng || '')}</span>` +
              `<span class="ch-face-chip">Mặt dày +${Number(sel.Mặt_dày_thêm || 0)}</span></div>` +
              `</div>` +
              `<div class="ch-reason" style="margin-top:8px;margin-bottom:0;">🎬 Trong lượt này hãy <b>làm trọn trước mặt mọi người</b> đúng động tác và lời thoại ở trên! Hệ thống nghiệm thu xong thì quay lại đây nhận thưởng.</div>` +
              `<div class="ch-act-row"><button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Lâm trận rút lui, bỏ lựa chọn</button></div>`;
          } else if (cur.Trạng_thái === 'đang thực hiện') {
            if (opts.length > 0) {
              stageHtml += '<div class="ch-reason" style="margin-bottom:8px;">Đang thực hiện nhưng chưa chốt phương án nào; hãy chốt bù hoặc bỏ lần này:</div><div class="ch-grid">';
              opts.forEach((o, i) => {
                const tk = tagKey(o.Nhãn);
                const trk = tierKey(o.Phẩm_giai);
                const diff = Math.max(1, Math.min(5, Number(o.Độ_khó || 1)));
                stageHtml += `<div class="ch-card" data-tag="${tk}">` +
                  `<div class="ch-card-top"><div><span class="ch-tag t-${tk}">${i + 1}. ${esc(o.Phong_cách || o.Nhãn)}</span></div>` +
                  `<div class="ch-diff">${starsStr(diff)} · ${esc(DIFF_TEXT[diff] || '')}</div></div>` +
                  `<div class="ch-req">${esc(o.Yêu_cầu || 'Làm theo chỉ dẫn của vận mệnh')}</div>` +
                  `<div class="ch-rew"><span class="ch-tier tr-${trk}">Bậc ${esc(o.Phẩm_giai || 'Bạch')}</span>` +
                  `<span>[${esc(String(o.Điểm_rơi || 'Hành_trang').replace(/_/gu, ' '))}] ${esc(o.Phần_thưởng || 'Phần thưởng bí ẩn')}</span>` +
                  `<span class="ch-face-chip">Mặt dày +${Number(o.Mặt_dày_thêm || 0)}</span></div>` +
                  `<div class="ch-act-row"><button type="button" class="ch-btn ${diff >= 3 ? 'gold' : ''}" data-pick="${i + 1}" ${locked ? 'disabled' : ''}>Chốt bù phương án này</button></div>` +
                  `</div>`;
              });
              stageHtml += `</div><div class="ch-act-row"><button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Lâm trận rút lui, bỏ lựa chọn</button></div>`;
            } else {
              stageHtml += `<div class="ch-idle">Lựa chọn đang thực hiện nhưng thiếu chi tiết phương án; có thể đặt lại để bật lần khác.<div class="ch-act-row" style="justify-content:center;margin-top:10px;"><button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Đặt lại lựa chọn lỗi</button></div></div>`;
            }
          } else if (cur.Trạng_thái === 'chờ nhận thưởng' && sel) {
            const trk = tierKey(sel.Phẩm_giai);
            const claimTitle = (Number(sel.Độ_khó || 1) <= 1 || sel.Nhãn === 'Ổn trọng') ? '🎉 Đã làm xong phương án ổn trọng! Phần thưởng nho nhỏ về tay!' : '🎉 Màn muối mặt đã được nghiệm thu! Cả hiện trường lặng như tờ!';
            stageHtml += `<div class="ch-claim-box">` +
              `<div style="font-size:13px;font-weight:700;color:#ffe69c;margin-bottom:6px;">${claimTitle}</div>` +
              `<div style="font-size:12px;color:#ffe2ec;margin-bottom:6px;">Đã làm "${esc(sel.Phong_cách || sel.Nhãn)}": ${esc(sel.Yêu_cầu || '')}</div>` +
              `<div class="ch-rew" style="justify-content:center;"><span class="ch-tier tr-${trk}">Bậc ${esc(sel.Phẩm_giai || 'Bạch')}</span>` +
              `<span>[${esc(String(sel.Điểm_rơi || 'Hành_trang').replace(/_/gu, ' '))}] ${esc(sel.Phần_thưởng || '')}</span></div>` +
              `<button type="button" class="ch-btn gold" data-claim="1" ${locked ? 'disabled' : ''}>🎁 Nhận thưởng thần cấp (vào kho chờ nhập, cộng Điểm mặt dày)</button>` +
              `</div>`;
          } else if (cur.Trạng_thái === 'chờ nhận thưởng') {
            stageHtml += `<div class="ch-claim-box">` +
              `<div style="font-size:13px;font-weight:700;color:#ffe69c;margin-bottom:6px;">🎉 Đã nghiệm thu. Hãy chọn đúng phương án bạn đã làm để nhận thưởng</div>`;
            if (opts.length > 0) {
              stageHtml += '<div class="ch-grid" style="text-align:left;margin-top:8px;">';
              opts.forEach((o, i) => {
                const trk = tierKey(o.Phẩm_giai);
                stageHtml += `<div class="ch-card" data-tag="${tagKey(o.Nhãn)}">` +
                  `<div class="ch-card-top"><span class="ch-tag t-${tagKey(o.Nhãn)}">${i + 1}. ${esc(o.Phong_cách || o.Nhãn)}</span>` +
                  `<span class="ch-tier tr-${trk}">Bậc ${esc(o.Phẩm_giai || 'Bạch')}</span></div>` +
                  `<div class="ch-req">${esc(o.Yêu_cầu || '')}</div>` +
                  `<div class="ch-rew"><span>[${esc(String(o.Điểm_rơi || 'Hành_trang').replace(/_/gu, ' '))}] ${esc(o.Phần_thưởng || '')}</span></div>` +
                  `<div class="ch-act-row"><button type="button" class="ch-btn gold" data-claim-idx="${i + 1}" ${locked ? 'disabled' : ''}>🎁 Nhận thưởng phương án ${i + 1}</button></div>` +
                  `</div>`;
              });
              stageHtml += '</div>';
            } else {
              stageHtml += `<div style="font-size:12px;color:#ffe2ec;margin-bottom:6px;">Thiếu dữ liệu phương án; đặt lại trạng thái rồi chơi tiếp.</div>` +
                `<button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Đặt lại trạng thái</button>`;
            }
            stageHtml += `</div>`;
          } else if (cur.Trạng_thái && cur.Trạng_thái !== 'đã khép') {
            stageHtml += `<div class="ch-idle">Lựa chọn bị lỗi (thiếu phương án); có thể đặt lại để bật lần khác.<div class="ch-act-row" style="justify-content:center;margin-top:10px;">` +
              `<button type="button" class="ch-btn ghost" data-giveup="1" ${locked ? 'disabled' : ''}>Đặt lại lựa chọn lỗi</button></div></div>`;
          } else {
            stageHtml += `<div class="ch-idle">` +
              (gf.Yêu_cầu_kích_hoạt
                ? '📡 <b>Đã mở dò vận mệnh!</b><br>Cứ gửi tin nhắn đi tiếp, hệ thống sẽ bật ra lựa chọn hợp với tình thế hiện tại.'
                : 'Vận mệnh luôn được cảm ứng: cứ trò chuyện và đi tiếp là dễ có lựa chọn mới.<br>Muốn chắc chắn có ngay lượt sau thì mở dò vận mệnh:') +
              `<div class="ch-act-row" style="justify-content:center;margin-top:10px;">` +
              `<button type="button" class="ch-btn ${gf.Yêu_cầu_kích_hoạt ? 'ghost' : 'gold'}" data-scan="1" ${locked || gf.Yêu_cầu_kích_hoạt || scanLeft <= 0 ? 'disabled' : ''}>` +
              (gf.Yêu_cầu_kích_hoạt ? 'Đang dò · chờ lượt sau' : `📡 Dò vận mệnh (hôm nay còn ${scanLeft}/3)`) +
              `</button></div></div>`;
          }
          stageSec.appendChild(shared.frag('<div class="ch-body">' + stageHtml + '</div>'));
          root.appendChild(stageSec);

          stageSec.querySelectorAll('[data-pick]').forEach((btn) => {
            btn.addEventListener('click', (ev) => fireAction('Chọn phương án', { index: Number(btn.dataset.pick) }, ev, true));
          });
          const claimBtn = stageSec.querySelector('[data-claim]');
          if (claimBtn) claimBtn.addEventListener('click', (ev) => fireAction('Nhận thưởng lựa chọn', {}, ev, true));
          stageSec.querySelectorAll('[data-claim-idx]').forEach((btn) => {
            btn.addEventListener('click', (ev) => fireAction('Nhận thưởng lựa chọn', { index: Number(btn.dataset.claimIdx) }, ev, true));
          });
          const giveupBtn = stageSec.querySelector('[data-giveup]');
          if (giveupBtn) giveupBtn.addEventListener('click', (ev) => fireAction('Bỏ lựa chọn', {}, ev, false));
          const scanBtn = stageSec.querySelector('[data-scan]');
          if (scanBtn) scanBtn.addEventListener('click', (ev) => fireAction('Dò vận mệnh', {}, ev, true));

          const gambleSec = D.createElement('section');
          gambleSec.className = 'ch-sec';
          gambleSec.appendChild(shared.frag(
            `<div class="ch-body">` +
            `<div class="ch-hd"><div class="ch-ttl">🎲 Mặt Dày Đánh Cược</div><div class="ch-badges"><span class="ch-pill">Điểm mặt dày ${facePts}</span>${streak >= 3 ? '<span class="ch-pill st-hot">Chuỗi ×' + streak + ' · dễ ra Kim</span>' : ''}</div></div>` +
            `<div style="font-size:11.5px;color:rgba(255,220,232,.75);">Đổi Điểm mặt dày lấy từ điều khí vận hợp với bản thân hoặc cơ duyên hiếm (vào kho chờ nhập).</div>` +
            `<div class="ch-gamble-grid">` +
            `<div class="ch-gcard"><b>Hộp mù mặt dày</b><span>Ít nhất bậc Tử · 25% lên bậc Hồng</span><button type="button" class="ch-btn" data-gamble="std" ${locked || facePts < 30 ? 'disabled' : ''}>Tốn 30 điểm</button></div>` +
            `<div class="ch-gcard lux"><b>Thiên Đế Đại Đổ</b><span>Ít nhất bậc Hồng · ${streak >= 3 ? '45%' : '25%'} ra bậc Kim</span><button type="button" class="ch-btn gold" data-gamble="lux" ${locked || facePts < 80 ? 'disabled' : ''}>Tốn 80 điểm</button></div>` +
            `</div></div>`
          ));
          gambleSec.querySelectorAll('[data-gamble]').forEach((btn) => {
            btn.addEventListener('click', (ev) => fireAction('Mặt dày đánh cược', { mode: btn.dataset.gamble }, ev, true));
          });
          root.appendChild(gambleSec);

          if (logs.length > 0) {
            const logSec = D.createElement('section');
            logSec.className = 'ch-sec';
            let lh = `<div class="ch-hd"><div class="ch-ttl">🏆 Sổ danh cảnh muối mặt</div><div class="ch-badges"><span class="ch-pill">${logs.length} chiến tích</span></div></div><div class="ch-log-list">`;
            logs.forEach((it) => {
              lh += `<div class="ch-log"><div class="ch-log-top"><span class="ch-tier tr-${tierKey(it.Phẩm_giai)}">Bậc ${esc(it.Phẩm_giai || 'Bạch')}</span><b>${esc(it.Tiêu_đề || 'Lựa chọn vận mệnh')}</b><span style="color:#ffcf6e;font-size:10.5px;">${starsStr(it.Độ_khó)}</span><span style="margin-left:auto;font-size:10px;opacity:.65;">${esc(it.Ngày || '')}</span></div>` +
                `<div class="ch-log-sub">"${esc(it.Phong_cách || '')}" ${esc(it.Màn_diễn || '')} → <b>${esc(it.Phần_thưởng || '')}</b></div></div>`;
            });
            lh += '</div>';
            logSec.appendChild(shared.frag('<div class="ch-body">' + lh + '</div>'));
            root.appendChild(logSec);
          }

          mount(root, shared.tasks(gf, stat));
          mount(root, shared.ledger(gf));
          mount(root, shared.caveat());
          if (flash && flash.until > Date.now()) shared.toast(root, flash.msg);
          return root;
        },
      },
    };
  },
});
// 斗罗远程正文结束
