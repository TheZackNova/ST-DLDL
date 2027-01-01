// 斗罗远程正文 gf-wanjieluntan.js 4.1.11
// ── boot.js ──
// Đoạn khởi động chính thức của cổng mở rộng Bàn Tay Vàng (chép nguyên văn từ hướng dẫn tạo mod).
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();
function registerDLExt(type, def) {
  const payload = { type, def, scriptWin: window, registerMvuSchema };
  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);
  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);
}

// ── seed.js ──
const { SEED_POSTS, pickSeed } = (() => {
// Kho bài khởi đầu của Vạn Giới Diễn Đàn: lúc tạo biến chưa gọi được AI, nên ba bài đầu bốc từ đây.
// Nhân vật Đấu La là bản nguyên tác song song (mốc tuỳ ý, kể cả tương lai: Tương_lai = true).
const SEED_POSTS = [
  { Mã: 's01', Tác_giả: 'Uchiha Itachi', Xuất_xứ: 'Naruto', Tiêu_đề: 'Mắt ngày càng mờ, có cách nào giữ thị lực?', Nội_dung: 'Dùng đồng thuật quá nhiều, mắt tôi mờ dần. Tôi không muốn cấy mắt của người khác. Có loại thuốc hay phương pháp tu luyện nào dưỡng mắt không?', Cần: 'Đan dược hoặc linh thảo dưỡng mắt', Thưởng: 15 },
  { Mã: 's02', Tác_giả: 'Tiêu Viêm', Xuất_xứ: 'Đấu Phá Thương Khung', Tiêu_đề: 'Thu phục dị hoả mà không bị thiêu cháy kinh mạch', Nội_dung: 'Sắp thu phục một loại dị hoả mới, lần trước suýt chết. Có ai biết cách làm mát kinh mạch hoặc vật hộ thể chịu lửa không?', Cần: 'Vật phẩm thuộc tính băng hoặc hộ thể', Thưởng: 20 },
  { Mã: 's03', Tác_giả: 'Monkey D. Luffy', Xuất_xứ: 'One Piece', Tiêu_đề: 'Đói quá, thế giới các bạn có món gì ngon?', Nội_dung: 'Sanji nấu ngon nhất nhưng tôi muốn thử thịt của thế giới khác! Thịt quái thú gì ăn được và to nhất?', Cần: 'Thịt hồn thú hoặc món ăn lạ', Thưởng: 5 },
  { Mã: 's04', Tác_giả: 'Hàn Lập', Xuất_xứ: 'Phàm Nhân Tu Tiên', Tiêu_đề: 'Đổi pháp bảo phòng thân lấy linh dược', Nội_dung: 'Tại hạ có vài lá phù phòng ngự, muốn đổi linh dược trên trăm năm tuổi. Đạo hữu nào có thì nhắn, giá cả dễ bàn.', Cần: 'Linh thảo trên trăm năm', Thưởng: 10 },
  { Mã: 's05', Tác_giả: 'Satoru Gojo', Xuất_xứ: 'Chú Thuật Hồi Chiến', Tiêu_đề: 'Học trò yếu quá, dạy sao cho nhanh?', Nội_dung: 'Học trò của tôi tiến bộ chậm. Thế giới các bạn rèn người mới thế nào để vừa nhanh vừa không chết?', Cần: 'Lời khuyên huấn luyện', Thưởng: 10 },
  { Mã: 's06', Tác_giả: 'Ainz Ooal Gown', Xuất_xứ: 'Overlord', Tiêu_đề: 'Thuộc hạ quá trung thành, phải làm sao?', Nội_dung: 'Thuộc hạ hiểu sai mọi câu tôi nói thành mưu kế vĩ đại. Làm thủ lĩnh mà không lộ là mình không biết gì, có bí quyết không?', Cần: 'Lời khuyên lãnh đạo', Thưởng: 15 },
  { Mã: 's07', Tác_giả: 'Rimuru Tempest', Xuất_xứ: 'Chuyển Sinh Thành Slime', Tiêu_đề: 'Tìm đặc sản các thế giới để mở chợ', Nội_dung: 'Thành phố của tôi muốn mở chợ giao thương vạn giới. Thế giới của bạn có đặc sản gì đáng bán? Tôi trả bằng sản phẩm của Tempest.', Cần: 'Đặc sản, khoáng thạch, dược liệu', Thưởng: 10 },
  { Mã: 's08', Tác_giả: 'Lâm Động', Xuất_xứ: 'Vũ Động Càn Khôn', Tiêu_đề: 'Phù văn khắc lên binh khí bị nứt', Nội_dung: 'Khắc phù văn nhiều tầng lên đao, tới tầng thứ năm thì thân đao nứt. Do vật liệu hay do tay nghề?', Cần: 'Kim loại hiếm hoặc lời khuyên luyện khí', Thưởng: 10 },
  { Mã: 's09', Tác_giả: 'Kirito', Xuất_xứ: 'Sword Art Online', Tiêu_đề: 'Song kiếm có đáng luyện không?', Nội_dung: 'Tôi dùng hai kiếm nhưng hay bị chê là phô trương. Ở thế giới các bạn, người luyện song binh có mạnh hơn không?', Cần: 'Lời khuyên chiến đấu', Thưởng: 5 },
  { Mã: 's10', Tác_giả: 'Edward Elric', Xuất_xứ: 'Giả Kim Thuật Sư', Tiêu_đề: 'Có cách nào lấy lại thân thể mà không cần đá giả kim?', Nội_dung: 'Em trai tôi mất cả thân thể. Thế giới nào có thuật tái tạo thân thể mà không đòi giá bằng mạng người? Tôi sẵn sàng đổi bất cứ thứ gì.', Cần: 'Thuật hoặc vật phẩm tái tạo thân thể', Thưởng: 30 },
  { Mã: 's11', Tác_giả: 'Tanjiro Kamado', Xuất_xứ: 'Thanh Gươm Diệt Quỷ', Tiêu_đề: 'Thuốc giúp quỷ trở lại thành người', Nội_dung: 'Em gái tôi bị biến thành quỷ. Thế giới các bạn có thuốc hay hồn kỹ nào trị được không? Tôi sẽ cảm tạ hết lòng.', Cần: 'Dược liệu giải độc, thanh tẩy', Thưởng: 25 },
  { Mã: 's12', Tác_giả: 'Thạch Hạo', Xuất_xứ: 'Thế Giới Hoàn Mỹ', Tiêu_đề: 'Xương chí tôn bị đào, căn cơ có hồi lại được?', Nội_dung: 'Từ nhỏ bị đào mất xương chí tôn, tôi tự tu luyện lại từ đầu. Thế giới các bạn có pháp môn nào bù đắp căn cơ không?', Cần: 'Công pháp rèn thể hoặc xương thú quý', Thưởng: 20 },
  { Mã: 's13', Tác_giả: 'Anya Forger', Xuất_xứ: 'Spy x Family', Tiêu_đề: 'Làm sao học giỏi mà không cần học?', Nội_dung: 'Bố bắt Anya học để được ngôi sao. Thế giới các anh chị có bùa thông minh không? Anya đổi đậu phộng.', Cần: 'Vật tăng trí nhớ, tinh thần', Thưởng: 5 },
  { Mã: 's14', Tác_giả: 'Vương Lâm', Xuất_xứ: 'Tiên Nghịch', Tiêu_đề: 'Mượn đường thông tin về cấm chế cổ', Nội_dung: 'Gặp một cấm chế thượng cổ, phá mãi không xong. Đạo hữu thế giới nào am hiểu trận pháp, xin chỉ giáo một hai.', Cần: 'Lời khuyên trận pháp', Thưởng: 15 },
  { Mã: 's15', Tác_giả: 'Saitama', Xuất_xứ: 'One Punch Man', Tiêu_đề: 'Mạnh quá nên chán, có đối thủ nào không?', Nội_dung: 'Đánh ai cũng một đấm là xong. Thế giới các bạn có ai chịu được hai đấm không? Tiện thì cho tôi biết siêu thị nào đang giảm giá.', Cần: 'Thông tin cường giả', Thưởng: 5 },
  { Mã: 's16', Tác_giả: 'Diệp Phàm', Xuất_xứ: 'Già Thiên', Tiêu_đề: 'Thu mua nguyên liệu luyện đan cấp cao', Nội_dung: 'Cần dược liệu khí huyết dồi dào để luyện đan đột phá. Có thể trả bằng nguyên thạch hoặc bí thuật.', Cần: 'Dược liệu khí huyết', Thưởng: 15 },
  { Mã: 's17', Tác_giả: 'Eren Yeager', Xuất_xứ: 'Đại Chiến Titan', Tiêu_đề: 'Biết trước tương lai có thay đổi được không?', Nội_dung: 'Tôi thấy được tương lai, nhưng càng cố tránh thì nó càng đến. Ở thế giới các bạn, người biết trước số mệnh có ai thay đổi được không?', Cần: 'Lời khuyên', Thưởng: 20 },
  { Mã: 's18', Tác_giả: 'Mục Trần', Xuất_xứ: 'Đại Chúa Tể', Tiêu_đề: 'Linh trận phòng hộ cho tông môn nhỏ', Nội_dung: 'Tông môn mới dựng, linh trận còn mỏng. Ai có kinh nghiệm xây trận hộ sơn với ít tài nguyên?', Cần: 'Lời khuyên hoặc vật liệu trận pháp', Thưởng: 15 },
  { Mã: 's19', Tác_giả: 'Ichigo Kurosaki', Xuất_xứ: 'Bleach', Tiêu_đề: 'Linh lực tràn ra ngoài, điều khiển kiểu gì?', Nội_dung: 'Linh lực của tôi lớn nhưng không kiềm được, ai đứng gần cũng khó chịu. Có cách nào thu liễm hơi thở không?', Cần: 'Công pháp thu liễm khí tức', Thưởng: 10 },
  { Mã: 's20', Tác_giả: 'Tần Mục', Xuất_xứ: 'Mục Thần Ký', Tiêu_đề: 'Đổi sách y thuật lấy kiếm pháp', Nội_dung: 'Có vài cuốn y thuật thôn Tàn Lão, muốn đổi lấy kiếm pháp hoặc thân pháp hay. Thành ý nhắn tin.', Cần: 'Kiếm pháp, thân pháp', Thưởng: 10 },
  { Mã: 's21', Tác_giả: 'Đường Tam', Xuất_xứ: 'Đấu La 1 · nguyên tác · Đường Tam 6 tuổi', Tiêu_đề: 'Lam Ngân Thảo thật sự là phế võ hồn sao?', Nội_dung: 'Mọi người nói Lam Ngân Thảo là phế võ hồn, nhưng ta cảm thấy nó không đơn giản. Có ai biết cách khai thác một võ hồn bị coi thường không?', Cần: 'Lời khuyên tu luyện võ hồn thực vật', Thưởng: 10, Tương_lai: false },
  { Mã: 's22', Tác_giả: 'Tiểu Vũ', Xuất_xứ: 'Đấu La 1 · nguyên tác · Học viện Sử Lai Khắc', Tiêu_đề: 'Hồn thú hoá hình sống giữa loài người có an toàn không?', Nội_dung: 'Hỏi giùm một người bạn: nếu một hồn thú mười vạn năm hoá hình sống giữa loài người, làm sao để không bị phát hiện?', Cần: 'Vật phẩm che giấu khí tức', Thưởng: 20, Tương_lai: false },
  { Mã: 's23', Tác_giả: 'Hoắc Vũ Hạo', Xuất_xứ: 'Đấu La 2 · nguyên tác · Vũ Hạo 12 tuổi', Tiêu_đề: 'Tinh thần lực mạnh nhưng hồn lực yếu, tu luyện sao?', Nội_dung: 'Hồn lực bẩm sinh của tôi chỉ có cấp 1, nhưng tinh thần lực rất mạnh. Có ai cùng cảnh ngộ chia sẻ cách tu luyện không?', Cần: 'Đan dược tăng hồn lực', Thưởng: 15, Tương_lai: true },
  { Mã: 's24', Tác_giả: 'Đường Vũ Lân', Xuất_xứ: 'Đấu La 3 · nguyên tác · Vũ Lân 15 tuổi', Tiêu_đề: 'Huyết mạch Kim Long Vương phong ấn, phá từng tầng có đau không?', Nội_dung: 'Mỗi lần phá một tầng phong ấn huyết mạch là một lần chịu đựng. Ai có vật phẩm làm dịu kinh mạch, ta đổi kim loại rèn đúc.', Cần: 'Vật phẩm ổn định huyết mạch', Thưởng: 20, Tương_lai: true },
  { Mã: 's25', Tác_giả: 'Đái Mộc Bạch', Xuất_xứ: 'Đấu La 1 · nguyên tác · Học viện Sử Lai Khắc', Tiêu_đề: 'Võ hồn dung hợp kỹ với vị hôn thê', Nội_dung: 'Ta và Chu Trúc Thanh luyện võ hồn dung hợp kỹ mãi chưa thành. Bí quyết là ở độ ăn ý hay ở tu vi?', Cần: 'Lời khuyên phối hợp', Thưởng: 10, Tương_lai: false },
  { Mã: 's26', Tác_giả: 'Lam Hiên Vũ', Xuất_xứ: 'Đấu La 4 · nguyên tác · Hiên Vũ 10 tuổi', Tiêu_đề: 'Song sinh Lam Ngân Thảo có gì đặc biệt?', Nội_dung: 'Tay trái ta Lam Ngân Thảo màu bạc, tay phải màu vàng. Thầy nói là phế võ hồn song sinh. Có ai từng gặp chưa?', Cần: 'Thông tin về võ hồn song sinh', Thưởng: 15, Tương_lai: true },
  { Mã: 's27', Tác_giả: 'Ninh Vinh Vinh', Xuất_xứ: 'Đấu La 1 · nguyên tác · Thất Bảo Lưu Ly Tông', Tiêu_đề: 'Muốn mạnh lên mà không chỉ làm phụ trợ', Nội_dung: 'Ai cũng bảo hệ phụ trợ chỉ cần đứng sau. Ta muốn tự bảo vệ mình. Có vật phẩm phòng thân nào hợp với người hồn lực thấp?', Cần: 'Vật phẩm phòng thân', Thưởng: 15, Tương_lai: false },
  { Mã: 's28', Tác_giả: 'Đường Tam', Xuất_xứ: 'Thần giới · nguyên tác · Hải Thần kiêm Tu La Thần', Tiêu_đề: 'Lời khuyên cho người mới bước lên con đường thành thần', Nội_dung: 'Thấy nhiều tiểu bối hỏi về thần khảo. Ta kể chút kinh nghiệm: thần khảo thử tâm hơn thử sức. Ai còn thắc mắc cứ hỏi.', Cần: '', Thưởng: 0, Tương_lai: true },
  { Mã: 's29', Tác_giả: 'Bỉ Bỉ Đông', Xuất_xứ: 'Đấu La 1 · nguyên tác · Giáo hoàng Võ Hồn Điện', Tiêu_đề: 'Thu mua hồn cốt thượng hạng', Nội_dung: 'Võ Hồn Điện thu mua hồn cốt mười vạn năm trở lên, giá cao. Không hỏi nguồn gốc.', Cần: 'Hồn cốt mười vạn năm', Thưởng: 40, Tương_lai: false },
  { Mã: 's30', Tác_giả: 'Vương Đông Nhi', Xuất_xứ: 'Đấu La 2 · nguyên tác · Học viện Sử Lai Khắc', Tiêu_đề: 'Giấu thân phận lâu ngày có nên nói ra?', Nội_dung: 'Ta giấu thân phận thật với một người rất quan trọng. Nói ra thì sợ mất, không nói thì day dứt. Mọi người nghĩ sao?', Cần: 'Lời khuyên', Thưởng: 10, Tương_lai: true },
  { Mã: 's31', Tác_giả: 'Bulma', Xuất_xứ: 'Bảy Viên Ngọc Rồng', Tiêu_đề: 'Tìm ngọc rồng ở thế giới khác', Nội_dung: 'Ngọc rồng của tôi bị rơi qua khe không gian. Thế giới các bạn có thấy viên ngọc màu cam có sao bên trong không?', Cần: 'Thông tin hoặc vật lạ', Thưởng: 10 },
  { Mã: 's32', Tác_giả: 'Ninh Khuyết', Xuất_xứ: 'Tương Dạ', Tiêu_đề: 'Bán bùa chữ, đổi lấy vũ khí cung tên', Nội_dung: 'Viết được bùa chữ trừ tà, muốn đổi cung tốt. Ai có cung quý thì nhắn.', Cần: 'Cung tên', Thưởng: 10 },
];

/** Bốc n bài khác nhau từ kho; cùng một rand thì cùng kết quả. */
function pickSeed(rand, n = 3) {
  const pool = SEED_POSTS.slice();
  const out = [];
  while (out.length < n && pool.length) {
    const p = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    out.push({ ...p });
  }
  return out;
}
return { SEED_POSTS, pickSeed };
})();

// ── economy.js ──
const { GF_ID, START, LIMITS, TIERS, PRICE, COST_POST, GOOD, BAD, SHOP_EVERY, COST_SHOP, QUEUE_MAX, TRADE_MAX, econ, reserved, committed, enqueue, cancel } = (() => {
// Kinh tế điểm và hàng chờ của Vạn Giới Diễn Đàn (hàm thuần, không đụng tới máy chủ).
const GF_ID = 'Vạn Giới Diễn Đàn';
const START = 50;
const LIMITS = { Bài_đăng: 30, Trả_lời: 12, Trao_đổi: 8, Lời_chào: 6, Cửa_hàng: 6, Chờ_xử_lý: 20, Tóm_tắt_gần: 6 };
const TIERS = ['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch'];
const PRICE = { Bạch: 30, Hoàng: 60, Tử: 120, Hồng: 250, Kim: 500, Thải: 1000 };
const COST_POST = 20;
const GOOD = 10;
const BAD = 3;
const SHOP_EVERY = 3;
const COST_SHOP = 15;
const QUEUE_MAX = 20;
const TRADE_MAX = 8;
const clone = (v) => JSON.parse(JSON.stringify(v));

/** Hằng số kinh tế, có thể ghi đè từ cài đặt (cfg.kinh_tế). */
function econ(cfg) {
  const o = (cfg && cfg.kinh_tế) || {};
  const n = (v, d) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v)) : d);
  return { COST_POST: n(o.COST_POST, COST_POST), GOOD: n(o.GOOD, GOOD), BAD: n(o.BAD, BAD), SHOP_EVERY: Math.max(1, n(o.SHOP_EVERY, SHOP_EVERY)), COST_SHOP: n(o.COST_SHOP, COST_SHOP), PRICE: { ...PRICE, ...(o.PRICE || {}) } };
}

const bagCount = (stat, name) => {
  const it = stat && stat.Hành_trang && stat.Hành_trang[name];
  if (!it) return 0;
  const n = Number(it.Số_lượng);
  return Number.isFinite(n) ? n : 1;
};

/** Vật phẩm đang được các việc trong hàng chờ giữ chỗ: { tên: số lượng }. */
function reserved(F) {
  const out = {};
  for (const j of (F && F.Chờ_xử_lý) || []) {
    const d = j.Dữ_liệu || {};
    let name = null, n = 0;
    if (j.Loại === 'trả lời' && d.Kèm && d.Kèm.Tên) { name = d.Kèm.Tên; n = Number(d.Kèm.Số_lượng) || 1; }
    if (j.Loại === 'treo đồ' && d.Vật_phẩm) { name = d.Vật_phẩm; n = Number(d.Số_lượng) || 1; }
    if (name) out[name] = (out[name] || 0) + n;
  }
  return out;
}

/** Điểm đã hứa chi cho các việc trong hàng chờ (đăng bài, mua). */
function committed(F, cfg) {
  const e = econ(cfg);
  let sum = 0;
  for (const j of (F && F.Chờ_xử_lý) || []) {
    const d = j.Dữ_liệu || {};
    if (j.Loại === 'đăng bài') sum += e.COST_POST + (Number(d.Thưởng) || 0);
    if (j.Loại === 'mua') { const w = ((F.Cửa_hàng) || []).find((x) => x.Mã === d.Mã_hàng); sum += w ? Number(w.Giá) || 0 : 0; }
  }
  return sum;
}

let seq = 0;
const newCode = () => 'q' + Date.now().toString(36) + (seq++).toString(36);

/** Kiểm một thao tác tại chỗ rồi thêm vào hàng chờ. Không sửa F hay stat; trả bản F mới. */
function enqueue(F, loại, dữ_liệu, stat, cfg) {
  const e = econ(cfg);
  const q = (F && F.Chờ_xử_lý) || [];
  const d = dữ_liệu || {};
  const no = (why) => ({ ok: false, why });
  if (q.length >= QUEUE_MAX) return no(`Hàng chờ đã đủ ${QUEUE_MAX} việc, hãy xử lý trước.`);
  const free = (F.Điểm || 0) - committed(F, cfg);
  const held = reserved(F);
  const haveItem = (name, n) => {
    if (!name) return 'Chưa chọn vật phẩm.';
    const left = bagCount(stat, name) - (held[name] || 0);
    if (left < n) return `Hành trang không đủ "${name}" (còn trống ${Math.max(0, left)}, cần ${n}).`;
    return '';
  };
  if (loại === 'trả lời') {
    if (!(F.Bài_đăng || []).some((p) => p.Mã === d.Mã_bài)) return no('Bài đăng không còn trên diễn đàn.');
    if (!String(d.Nội_dung || '').trim()) return no('Câu trả lời đang trống.');
    if (d.Kèm && d.Kèm.Tên) { const w = haveItem(d.Kèm.Tên, Math.max(1, Number(d.Kèm.Số_lượng) || 1)); if (w) return no(w); }
  } else if (loại === 'đăng bài') {
    if (!String(d.Tiêu_đề || '').trim() || !String(d.Nội_dung || '').trim()) return no('Bài đăng cần tiêu đề và nội dung.');
    const cost = e.COST_POST + (Number(d.Thưởng) || 0);
    if (free < cost) return no(`Không đủ điểm: đăng bài cần ${cost} điểm, còn dùng được ${Math.max(0, free)}.`);
  } else if (loại === 'treo đồ') {
    if ((F.Trao_đổi || []).filter((t) => t.Trạng_thái === 'đang treo').length >= TRADE_MAX) return no(`Đã treo đủ ${TRADE_MAX} món.`);
    const w = haveItem(d.Vật_phẩm, Math.max(1, Number(d.Số_lượng) || 1)); if (w) return no(w);
  } else if (loại === 'mua') {
    const ware = (F.Cửa_hàng || []).find((x) => x.Mã === d.Mã_hàng);
    if (!ware) return no('Món hàng không còn bày bán.');
    const queued = q.filter((j) => j.Loại === 'mua' && j.Dữ_liệu && j.Dữ_liệu.Mã_hàng === ware.Mã).length;
    if ((ware.Còn || 0) <= queued) return no(`"${ware.Tên}" đã hết hàng.`);
    if (free < (ware.Giá || 0)) return no(`Không đủ điểm: "${ware.Tên}" giá ${ware.Giá}, còn dùng được ${Math.max(0, free)}.`);
  } else if (loại === 'nhận đổi' || loại === 'gỡ đồ') {
    const t = (F.Trao_đổi || []).find((x) => x.Mã === d.Mã_treo && x.Trạng_thái === 'đang treo');
    if (!t) return no('Món treo không còn.');
    if (loại === 'nhận đổi' && !(t.Lời_chào || []).some((o) => o.Mã === d.Mã_lời_chào)) return no('Lời chào đổi không còn.');
  } else {
    return no(`Thao tác không rõ: ${loại}`);
  }
  const F2 = clone(F);
  F2.Chờ_xử_lý = [...q.map(clone), { Mã: newCode(), Loại: loại, Dữ_liệu: clone(d), Lúc: (cfg && cfg.now) || '' }];
  if (loại === 'trả lời') for (const p of F2.Bài_đăng || []) if (p.Mã === d.Mã_bài) p.Theo_dõi = true;
  return { ok: true, F2 };
}

/** Bỏ một việc khỏi hàng chờ. */
function cancel(F, mã) {
  const F2 = clone(F);
  F2.Chờ_xử_lý = (F2.Chờ_xử_lý || []).filter((j) => j.Mã !== mã);
  return F2;
}
return { GF_ID, START, LIMITS, TIERS, PRICE, COST_POST, GOOD, BAD, SHOP_EVERY, COST_SHOP, QUEUE_MAX, TRADE_MAX, econ, reserved, committed, enqueue, cancel };
})();

// ── items.js ──
const { KINDS, YEAR_KINDS, TEMPERS, normKind, kindFields, bagNote, bagItem, ITEM_JSON, ITEM_RULE } = (() => {
// Vật phẩm diễn đàn theo đúng cấu trúc Hành_trang của thẻ (code 0002: Hành_trang = { Phân_loại, Số_lượng, Ghi_chú,
// Niên_hạn?, Tầng_bậc?, Phẩm_cấp?, Độ_thân_hoà? }; quy tắc cập nhật biến: tiên thảo / hồn cốt / hồn linh thêm Niên hạn,
// kim loại thêm Tầng bậc và Phẩm cấp, thần khí thêm Độ thân hoà). Hàm thuần.

/** Loại vật phẩm diễn đàn được dùng (Phân_loại của Hành_trang). */
const KINDS = ['đan dược', 'tiên thảo', 'hồn cốt', 'hồn linh', 'kim loại', 'thần khí', 'hồn đạo khí', 'ám khí', 'binh khí',
  'phòng cụ', 'điển tịch', 'phù lục', 'vật liệu', 'thực phẩm', 'tạp vật'];
const YEAR_KINDS = ['tiên thảo', 'hồn cốt', 'hồn linh'];
/** Tầng bậc kim loại, thấp tới cao (đúng chữ trong quy tắc của thẻ). */
const TEMPERS = ['Bách rèn', 'Thiên rèn', 'Linh rèn', 'Hồn rèn', 'Thần rèn'];

const TIER_YEARS = { Bạch: 100, Hoàng: 1000, Tử: 5000, Hồng: 10000, Kim: 100000, Thải: 300000 };
const TIER_TEMPER = { Bạch: 'Bách rèn', Hoàng: 'Thiên rèn', Tử: 'Linh rèn', Hồng: 'Hồn rèn', Kim: 'Hồn rèn', Thải: 'Thần rèn' };

const GUESS = [
  ['hồn đạo khí', /hồn đạo|pháo|hồn đạo khí|cơ quan/iu],
  ['thần khí', /thần khí/iu],
  ['hồn linh', /hồn linh/iu],
  ['hồn cốt', /hồn cốt|xương|cốt\b/iu],
  ['đan dược', /đan\b|đan dược|linh đan|dược hoàn|\bhoàn\b|thuốc|dịch\b|tửu\b|rượu/iu],
  ['tiên thảo', /tiên thảo|linh thảo|thảo\b|hoa\b|quả\b|liên\b|chi\b|sâm\b|cỏ\b/iu],
  ['kim loại', /kim loại|tinh kim|thiết\b|quặng|khoáng|sắt|đồng\b|bạc\b/iu],
  ['ám khí', /ám khí|phi tiêu|phi đao|châm\b|kim châm/iu],
  ['binh khí', /kiếm|đao|thương\b|chuỳ|chùy|búa|cung\b|kích\b|giáo/iu],
  ['phòng cụ', /giáp|khiên|thuẫn|hộ thân|áo choàng|nhẫn/iu],
  ['điển tịch', /sách|điển|bí tịch|bí kíp|công pháp|quyển|cuốn|kinh\b|phổ\b/iu],
  ['phù lục', /phù\b|bùa|phù lục/iu],
  ['thực phẩm', /thịt|món|bánh|cơm|thức ăn|đồ ăn/iu],
];

const str = (v) => (v == null ? '' : String(v).trim());

/** Phân_loại hợp lệ: đúng danh sách thì giữ, không thì đoán từ tên / mô tả, cuối cùng là tạp vật. */
function normKind(kind, text) {
  const k = str(kind).toLowerCase();
  if (KINDS.includes(k) && k !== 'tạp vật') return k; // 'tạp vật' = mặc định của schema (hàng cũ), vẫn đoán lại
  const t = `${str(kind)} ${str(text)}`;
  for (const [name, re] of GUESS) if (re.test(t)) return name;
  return 'tạp vật';
}

/** Trường riêng theo loại, có giá trị mặc định theo phẩm giai. it có Phân_loại, Phẩm_giai và các trường thô. */
function kindFields(kind, tier, raw) {
  const r = raw || {};
  const out = {};
  if (YEAR_KINDS.includes(kind)) {
    const n = Math.round(Number(r.Niên_hạn));
    out.Niên_hạn = Number.isFinite(n) && n > 0 ? Math.min(1e8, n) : (TIER_YEARS[tier] || 100);
  }
  if (kind === 'kim loại') {
    const t = TEMPERS.find((x) => x.toLowerCase() === str(r.Tầng_bậc).toLowerCase());
    out.Tầng_bậc = t || TIER_TEMPER[tier] || 'Bách rèn';
    out.Phẩm_cấp = str(r.Phẩm_cấp).slice(0, 30) || `${tier || 'Bạch'} giai`;
  }
  if (kind === 'thần khí') {
    const n = Number(r.Độ_thân_hoà);
    out.Độ_thân_hoà = Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
  }
  return out;
}

/** Ghi chú trong Hành_trang: hiệu quả, giới hạn, xuất xứ. */
function bagNote(it) {
  return [str(it.Hiệu_quả), str(it.Giới_hạn) ? 'Giới hạn: ' + str(it.Giới_hạn) : '',
    `(Vạn Giới Diễn Đàn · ${str(it.Xuất_xứ) || 'dị giới'} · ${str(it.Phẩm_giai) || 'Bạch'} giai, đã bản địa hoá theo Đấu La)`].filter(Boolean).join(' ');
}

/** Object Hành_trang đúng cấu trúc thẻ cho một vật phẩm diễn đàn (it: món đã qua capItem hoặc mục kho Hàng_về). */
function bagItem(it) {
  const kind = normKind(it.Phân_loại, `${str(it.Tên)} ${str(it.Hiệu_quả)} ${str(it.Ghi_chú)}`);
  const n = Math.round(Number(it.Số_lượng));
  return {
    Phân_loại: kind,
    Số_lượng: Number.isFinite(n) && n > 0 ? n : 1,
    Ghi_chú: str(it.Ghi_chú) || bagNote(it),
    ...kindFields(kind, str(it.Phẩm_giai), it),
  };
}

/** Mẫu JSON cho AI khi tạo một món (cửa hàng, quà, lời chào đổi). */
const ITEM_JSON = '{"tên":"…","xuất_xứ":"…","phẩm_giai":"Bạch|Hoàng|Tử|Hồng|Kim|Thải","phân_loại":"' + KINDS.join('|')
  + '","niên_hạn":0,"tầng_bậc":"","phẩm_cấp":"","độ_thân_hoà":0,"hiệu_quả":"…","giới_hạn":"…"}';
/** Lời dặn kèm mẫu: trường nào dùng cho loại nào. */
const ITEM_RULE = `Mỗi món ghi phân_loại đúng một trong: ${KINDS.join(', ')}. niên_hạn (số năm) chỉ cho ${YEAR_KINDS.join(' / ')}; `
  + `tầng_bậc (${TEMPERS.join(' / ')}) và phẩm_cấp chỉ cho kim loại; độ_thân_hoà (0–100) chỉ cho thần khí; loại khác để 0 hoặc "".`;
return { KINDS, YEAR_KINDS, TEMPERS, normKind, kindFields, bagNote, bagItem, ITEM_JSON, ITEM_RULE };
})();

// ── slot.js ──
const { ROOT, slotOf, pendingOf } = (() => {
// Diễn đàn sống ở một trong hai chỗ của stat_data:
//   - 'gf'    : ô Bàn Tay Vàng (stat_data.Bàn_Tay_Vàng, Loại = "Vạn Giới Diễn Đàn"), chọn ở trang mở đầu;
//   - 'addon' : khối riêng stat_data.Vạn_Giới_Diễn_Đàn, bật kèm bất kỳ Bàn Tay Vàng / Hạt nhân nào (DESIGN-addon.md).
// Cả hai có cùng hình: { Diễn_đàn, Chờ_nhập, Sổ_đã_nhập, Khẩu_khí }, nên phần còn lại của mod chỉ cần slotOf().

const ROOT = 'Vạn_Giới_Diễn_Đàn';
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Chỗ diễn đàn trong stat: { mode, key, G } hoặc null. Ô Bàn Tay Vàng thắng nếu (hiếm) có cả hai. */
function slotOf(stat) {
  if (!isObj(stat)) return null;
  const g = stat.Bàn_Tay_Vàng;
  if (isObj(g) && g.Loại === GF_ID) return { mode: 'gf', key: 'Bàn_Tay_Vàng', G: g };
  if (isObj(stat[ROOT])) return { mode: 'addon', key: ROOT, G: stat[ROOT] };
  return null;
}

/** Đồ diễn đàn đang chờ nhập, kèm chỉ số trong mảng Chờ_nhập (để viết đường dẫn JSONPatch). */
function pendingOf(G) {
  return ((G && G.Chờ_nhập) || []).map((x, i) => ({ x, i })).filter(({ x }) => x && x.Nguồn === 'Diễn_đàn' && x.Trạng_thái === 'Chờ_nhập');
}
return { ROOT, slotOf, pendingOf };
})();

// ── process.js ──
const { LEVEL_CAP, TEXT, RESULT_KEYS, capItem, salvageJson, parseResult, buildShopPrompt, restock, buildPrompt, dealNow, claimGift, deliverPending, bagFor, settle } = (() => {
// Xử lý theo lô của Vạn Giới Diễn Đàn: dựng prompt, đọc JSON AI trả về, kết toán (hàm thuần).

const clone = (v) => JSON.parse(JSON.stringify(v));
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v, max) => { const s = v == null ? '' : String(v).trim(); return max && [...s].length > max ? [...s].slice(0, max).join('') : s; };
let seq = 0;
const code = (p) => p + Date.now().toString(36) + (seq++).toString(36);

const LEVEL_CAP = 'Thần Vương cấp 150';
// Giới hạn chữ (tiếng Việt dài hơn bản Trung nhiều lần); schema trong def.js phải chứa đủ (K.str nhân 5).
const TEXT = { tên: 120, xuất_xứ: 150, tác_giả: 100, tiêu_đề: 300, cần: 300, bài: 2000, trả_lời: 1500, đồ: 120, hiệu_quả: 1500, giới_hạn: 800, lời: 500, tóm_tắt: 600 };
const RESULT_KEYS = ['đánh_giá', 'trả_lời_mới', 'lời_chào_đổi', 'bài_mới', 'cửa_hàng', 'tóm_tắt'];

/** Món đồ từ AI → dạng chuẩn; null nếu không có tên. Không lọc theo sức mạnh (người dùng bỏ bộ lọc 2026-11-30): mức trần chỉ nằm trong prompt. */
function capItem(it) {
  if (!isObj(it)) return null;
  const g = (a, b) => (it[a] != null ? it[a] : it[b]);
  const name = str(g('tên', 'Tên'), TEXT.đồ);
  if (!name) return null;
  const effect = str(g('hiệu_quả', 'Hiệu_quả'), TEXT.hiệu_quả);
  const tier0 = str(g('phẩm_giai', 'Phẩm_giai'), 8);
  const tier = TIERS.includes(tier0) ? tier0 : 'Bạch';
  const kind = normKind(g('phân_loại', 'Phân_loại'), `${name} ${effect}`);
  const extra = kindFields(kind, tier, { Niên_hạn: g('niên_hạn', 'Niên_hạn'), Tầng_bậc: g('tầng_bậc', 'Tầng_bậc'), Phẩm_cấp: g('phẩm_cấp', 'Phẩm_cấp'), Độ_thân_hoà: g('độ_thân_hoà', 'Độ_thân_hoà') });
  return {
    Tên: name, Phẩm_giai: tier, Xuất_xứ: str(g('xuất_xứ', 'Xuất_xứ'), TEXT.xuất_xứ),
    Hiệu_quả: effect, Giới_hạn: str(g('giới_hạn', 'Giới_hạn'), TEXT.giới_hạn), Số_lượng: Math.max(1, Math.round(Number(g('số_lượng', 'Số_lượng')) || 1)),
    Phân_loại: kind, ...extra,
  };
}
/** Trường theo loại của một món đã chuẩn hoá (để chép sang kệ hàng / kho chờ). */
const kindOf = (it) => {
  const o = { Phân_loại: it.Phân_loại };
  for (const k of ['Niên_hạn', 'Tầng_bậc', 'Phẩm_cấp', 'Độ_thân_hoà']) if (it[k] != null) o[k] = it[k];
  return o;
};

/**
 * Cứu JSON bị cắt giữa chừng (hết max_tokens): giữ tới phần tử mảng cuối cùng còn nguyên rồi đóng các ngoặc đang mở.
 * Trả chuỗi đã vá hoặc null.
 */
function salvageJson(s) {
  const stack = [];
  let inStr = false, esc = false, cutAt = -1, cutStack = null;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{' || c === '[') stack.push(c);
    else if (c === '}' || c === ']') {
      stack.pop();
      if (!stack.length) return null; // khối đã đóng đủ: không phải bị cắt
      if (c === '}' && stack[stack.length - 1] === '[') { cutAt = i + 1; cutStack = stack.slice(); }
    }
  }
  if (cutAt < 0) return null;
  return s.slice(0, cutAt) + cutStack.reverse().map((c) => (c === '[' ? ']' : '}')).join('');
}

/** Lấy khối JSON đầu tiên trong câu trả lời của AI: chịu được ```json, chữ thừa, dấu phẩy thừa, câu trả lời bị cắt. */
function parseResult(text) {
  const s = String(text || '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0) return { ok: false, why: 'AI không trả về JSON' };
  const noTrail = (x) => x.replace(/,(\s*[}\]])/g, '$1');
  const tries = [];
  if (b > a) tries.push(s.slice(a, b + 1), noTrail(s.slice(a, b + 1)));
  const cut = salvageJson(noTrail(s.slice(a)));
  if (cut) tries.push(cut);
  let j, err = null;
  for (const x of tries) { try { j = JSON.parse(x); err = null; break; } catch (e) { err = err || e; } }
  if (j === undefined) return { ok: false, why: 'JSON của AI hỏng: ' + ((err && err.message) || 'không đọc được') };
  if (!isObj(j)) return { ok: false, why: 'JSON của AI không phải đối tượng' };
  const list = (k) => (Array.isArray(j[k]) ? j[k].filter(isObj) : []);
  return {
    ok: true,
    data: {
      đánh_giá: list('đánh_giá').filter((x) => ['tốt', 'xấu'].includes(x.kết_quả)),
      trả_lời_mới: list('trả_lời_mới'), lời_chào_đổi: list('lời_chào_đổi'), bài_mới: list('bài_mới'),
      cửa_hàng: Array.isArray(j.cửa_hàng) ? j.cửa_hàng.filter(isObj) : null, tóm_tắt: str(j.tóm_tắt, TEXT.tóm_tắt),
    },
  };
}

const willRefreshShop = (F, cfg) => ((F.Số_lần_xử_lý || 0) + 1) % econ(cfg).SHOP_EVERY === 0 || (!(F.Số_lần_xử_lý || 0) && !(F.Cửa_hàng || []).length);
const answeredNow = (F) => new Set((F.Chờ_xử_lý || []).filter((j) => j.Loại === 'trả lời').map((j) => j.Dữ_liệu && j.Dữ_liệu.Mã_bài));
/** Bài còn lại sau một lần xử lý: đang theo dõi, hoặc vừa được người chơi trả lời ở lượt này. */
const survives = (p, answered) => !!p.Theo_dõi || answered.has(p.Mã);
const wareList = (list, cfg) => list.map(capItem).filter(Boolean).slice(0, LIMITS.Cửa_hàng)
  .map((it) => ({ Mã: code('w'), Tên: it.Tên, Xuất_xứ: it.Xuất_xứ, Phẩm_giai: it.Phẩm_giai, Giá: econ(cfg).PRICE[it.Phẩm_giai] || econ(cfg).PRICE.Bạch, Hiệu_quả: it.Hiệu_quả, Giới_hạn: it.Giới_hạn, Còn: 1, ...kindOf(it) }));
/** Phẩm giai từ thấp đến cao (TIERS xếp từ cao xuống). */
const SHELF = [...TIERS].reverse();
const WARE_JSON = ITEM_JSON;
const localRule = () => `Mọi vật phẩm đưa cho người chơi khi về tay được bản địa hoá theo hệ Đấu La (hồn cốt, đan dược, tiên thảo, hồn đạo khí…), ghi hiệu quả và giới hạn rõ ràng; mức trần tuyệt đối ${LEVEL_CAP}; không ban thần vị. Đồ càng mạnh càng hiếm.\n${ITEM_RULE}`;

/** Prompt riêng cho ô "Yêu cầu nhập hàng": chỉ xin cửa hàng. */
function buildShopPrompt(F, stat, request) {
  const T = (stat && stat.Thời_không) || {};
  return [{ role: 'system', content: [
    `Bạn là người bày hàng của "${F.Tên_diễn_đàn}", diễn đàn liên thông chư thiên vạn giới. Hàng đến từ các tiểu thuyết, anime, game. Người chơi đang ở ${T.Bộ_hiện_tại || 'Đấu La'}.`,
    localRule(),
    `Chỉ trả về MỘT khối JSON, không giải thích: {"cửa_hàng":[${WARE_JSON}]}`,
  ].join('\n') }, { role: 'user', content: [
    `Người chơi yêu cầu: "${str(request, 600)}".`,
    `Bày đúng 6 món, mỗi phẩm giai đúng một món, theo thứ tự từ thấp đến cao: ${SHELF.join(' → ')}.`,
    'Cả 6 món đều phải đúng yêu cầu trên: cùng một nhu cầu, sức mạnh tăng dần theo phẩm giai (món Bạch là bản thường, món Thải là bản đỉnh cao hiếm có).',
    'Vẫn bản địa hoá theo Đấu La và vẫn mức trần Thần Vương cấp 150: món Thải mạnh nhất kệ nhưng không vượt trần; giới hạn ghi rõ hạn chế cấp bậc sử dụng nếu có.',
    'Mỗi món một tên riêng, xuất xứ từ tác phẩm phù hợp với nhu cầu; hiệu quả cụ thể (con số, thời gian, điều kiện), không viết chung chung.',
  ].join('\n') }];
}

/** Bày lại kệ theo yêu cầu. Món đang chờ mua được giữ. Trả { ok, F2 } hoặc { ok:false, why }; không sửa đầu vào. */
function restock(F, data, request, cfg) {
  const e = econ(cfg);
  const fresh = wareList((data && data.cửa_hàng) || [], cfg).sort((a, b) => SHELF.indexOf(a.Phẩm_giai) - SHELF.indexOf(b.Phẩm_giai));
  if (!fresh.length) return { ok: false, why: 'AI không bày món nào, chưa trừ điểm. Thử lại.' };
  if (fresh.length < LIMITS.Cửa_hàng) return { ok: false, why: `AI chỉ bày được ${fresh.length}/${LIMITS.Cửa_hàng} món dùng được, chưa trừ điểm. Thử lại.` };
  const wanted = new Set((F.Chờ_xử_lý || []).filter((j) => j.Loại === 'mua').map((j) => j.Dữ_liệu && j.Dữ_liệu.Mã_hàng));
  const held = (F.Cửa_hàng || []).filter((w) => wanted.has(w.Mã)).slice(0, LIMITS.Cửa_hàng);
  const F2 = clone(F);
  F2.Cửa_hàng = [...fresh.slice(0, LIMITS.Cửa_hàng - held.length), ...clone(held)];
  F2.Điểm = Math.max(0, (F2.Điểm || 0) - e.COST_SHOP);
  F2.Tóm_tắt_gần = [`Cửa hàng bày lại theo yêu cầu “${str(request, 80)}” (−${e.COST_SHOP} điểm).`, ...(F2.Tóm_tắt_gần || [])].slice(0, LIMITS.Tóm_tắt_gần);
  return { ok: true, F2 };
}

/** Prompt cho một lần xử lý: [system, user]. tone = Bàn_Tay_Vàng.Khẩu_khí. */
function buildPrompt(F, stat, tone, cfg) {
  const T = (stat && stat.Thời_không) || {};
  const q = (F.Chờ_xử_lý || []).filter((j) => j.Loại !== 'yêu cầu hàng');
  const answered = answeredNow(F);
  const touched = new Set(q.map((j) => j.Dữ_liệu && j.Dữ_liệu.Mã_bài).filter(Boolean));
  for (const p of F.Bài_đăng || []) if (p.Của_tôi) touched.add(p.Mã);
  for (const p of F.Bài_đăng || []) if (p.Theo_dõi) touched.add(p.Mã);
  const posts = (F.Bài_đăng || []).filter((p) => survives(p, answered)).map((p) => (touched.has(p.Mã)
    ? `[${p.Mã}] ${p.Tác_giả} (${p.Xuất_xứ})${p.Của_tôi ? ' · BÀI CỦA NGƯỜI CHƠI' : ''}: ${p.Tiêu_đề}\n  ${p.Nội_dung}\n  Cần: ${p.Cần || '—'} · Thưởng: ${p.Thưởng || 0}\n`
      + (p.Trả_lời || []).map((r) => `  - ${r.Tác_giả}${r.Của_tôi ? ' (người chơi)' : ''}: ${r.Nội_dung}`).join('\n')
    : `[${p.Mã}] ${p.Tác_giả} (${p.Xuất_xứ}): ${p.Tiêu_đề}`)).join('\n');
  const trades = (F.Trao_đổi || []).filter((t) => t.Trạng_thái === 'đang treo')
    .map((t) => `[${t.Mã}] treo ${t.Số_lượng} × ${t.Vật_phẩm}, muốn đổi: ${t.Muốn_đổi || 'tuỳ'}`).join('\n');
  const jobs = q.map((j) => `[${j.Mã}] ${j.Loại}: ${JSON.stringify(j.Dữ_liệu)}`).join('\n');
  const shop = willRefreshShop(F, cfg);
  const sys = [
    `Bạn vận hành "${F.Tên_diễn_đàn}", một diễn đàn liên thông chư thiên vạn giới kiểu Reddit. Trợ lý diễn đàn tự xưng "${(tone && tone.Tên_gọi) || 'Quản Lý Vạn Giới'}", gọi người chơi là "${(tone && tone.Cách_gọi) || 'Đạo hữu'}", giọng điệu: ${(tone && tone.Mô_tả) || 'mực thước'}.`,
    `Người chơi có ID "${F.ID}", là nhân vật chính đang ở ${T.Bộ_hiện_tại || 'Đấu La'}, ${T.Ngày_thế_giới || ''}.`,
    'Người đăng bài: nhân vật của tiểu thuyết, anime, game khác, đúng tính cách tác phẩm gốc; và nhân vật Đấu La là bản nguyên tác song song ở mốc tuỳ ý (kể cả tương lai), ghi rõ phần và mốc trong xuất_xứ, ví dụ "Đấu La 3 · nguyên tác · Vũ Lân 15 tuổi". Họ không biết thế giới của người chơi.',
    localRule(),
    'Đánh giá câu trả lời của người chơi công bằng theo độ hữu ích với người hỏi: "tốt" hoặc "xấu", kèm một câu phản hồi của chủ bài.',
    'Chỉ trả về MỘT khối JSON, không giải thích, theo mẫu:',
    '{"đánh_giá":[{"mã_hàng_đợi":"…","kết_quả":"tốt|xấu","lời":"…"}],'
      + '"trả_lời_mới":[{"mã_bài":"…","tác_giả":"…","xuất_xứ":"…","nội_dung":"…","kèm":null|' + ITEM_JSON + '}],'
      + '"lời_chào_đổi":[{"mã_treo":"…","tác_giả":"…","xuất_xứ":"…","đưa_ra":' + ITEM_JSON + ',"lời":"…"}],'
      + '"bài_mới":[{"tác_giả":"…","xuất_xứ":"…","tiêu_đề":"…","nội_dung":"…","cần":"…","thưởng":0}],'
      + '"cửa_hàng":null|[' + ITEM_JSON + '],'
      + '"tóm_tắt":"≤ 3 câu, những gì người chơi vừa trải qua trên diễn đàn"}',
  ].join('\n');
  const user = [
    `Bài đăng hiện có:\n${posts || '(chưa có)'}`,
    `Đồ người chơi đang treo đổi:\n${trades || '(không có)'}`,
    `Hàng chờ của người chơi (xử lý tất cả):\n${jobs || '(trống)'}`,
    'Việc cần làm: đánh giá mọi việc "trả lời" trong hàng chờ (theo mã_hàng_đợi); viết 1–3 câu trả lời cho mỗi bài của người chơi (có thể kèm đồ đúng thứ họ cần); 0–2 lời chào đổi cho mỗi món đang treo; với bài người chơi đang theo dõi (không phải của họ) có thể thêm 0–1 trả lời mới; 3–4 bài mới của người khác (các bài không được theo dõi sẽ bị xoá).',
    shop ? 'Lượt này làm mới cửa_hàng: 6 món, đủ các phẩm giai, đồ Kim / Thải hiếm.' : 'Lượt này giữ cửa_hàng = null.',
  ].join('\n\n');
  return [{ role: 'system', content: sys }, { role: 'user', content: user }];
}

const reward = (it) => {
  const r = {
    Tên: it.Tên, Phẩm_giai: it.Phẩm_giai, Nguồn: 'Diễn_đàn', Xuất_xứ: it.Xuất_xứ || 'Vạn Giới Diễn Đàn',
    Ghi_chú: [it.Hiệu_quả, it.Giới_hạn ? 'Giới hạn: ' + it.Giới_hạn : '', '(đã bản địa hoá theo Đấu La)'].filter(Boolean).join(' '),
    Điểm_rơi: 'Hành_trang', Phân_loại: normKind(it.Phân_loại, `${it.Tên} ${it.Hiệu_quả || ''}`),
    ...(it.Số_lượng > 1 ? { Số_lượng: it.Số_lượng } : {}),
  };
  // object Hành_trang đúng cấu trúc thẻ; stash() chuyển nó vào Diễn_đàn.Hàng_về rồi bỏ khỏi phần thưởng
  Object.defineProperty(r, 'bag', { value: { Tên: it.Tên, ...bagItem({ ...it, Ghi_chú: r.Ghi_chú }) }, enumerable: false });
  return r;
};
/** Cất object Hành_trang của các phần thưởng vào F2.Hàng_về (kho chờ của khối Chờ_nhập trong thẻ chỉ giữ tên, loại, ghi chú). */
function stash(F2, rewards) {
  if (!rewards.length) return;
  F2.Hàng_về = [...(F2.Hàng_về || []), ...rewards.map((r) => r.bag).filter(Boolean)].slice(-20);
}
const bagCount = (bag, name) => { const it = bag && bag[name]; if (!it) return 0; const n = Number(it.Số_lượng); return Number.isFinite(n) ? n : 1; };
const tail = (a, n) => a.slice(-n);

/** Một lần mua hoặc nhận đổi (script tính chắc chắn, không cần AI). Sửa F2; không được thì ghi lý do vào notes. */
function takeDeal(F2, j, { give, rewards, notes }) {
  const d = j.Dữ_liệu || {};
  if (j.Loại === 'mua') {
    const w = (F2.Cửa_hàng || []).find((x) => x.Mã === d.Mã_hàng);
    if (!w || (w.Còn || 0) <= 0) { notes.push('Món hàng đã hết trước khi kịp mua.'); return; }
    if (F2.Điểm < (w.Giá || 0)) { notes.push(`Không đủ điểm mua "${w.Tên}".`); return; }
    const it = capItem(w);
    if (!it) { notes.push(`"${w.Tên}" không hợp lệ, không mua được.`); return; }
    F2.Điểm -= w.Giá || 0; w.Còn -= 1;
    if (w.Còn <= 0) F2.Cửa_hàng = F2.Cửa_hàng.filter((x) => x !== w);
    rewards.push(reward(it));
    return;
  }
  const t = (F2.Trao_đổi || []).find((x) => x.Mã === d.Mã_treo && x.Trạng_thái === 'đang treo');
  if (!t) { notes.push('Món treo không còn.'); return; }
  const o = (t.Lời_chào || []).find((x) => x.Mã === d.Mã_lời_chào);
  const it = o && capItem(o.Đưa_ra);
  if (!it) { notes.push('Lời chào đổi không còn hợp lệ.'); return; }
  if (!give(t.Vật_phẩm, t.Số_lượng)) { notes.push(`Không còn đủ "${t.Vật_phẩm}" để đổi.`); return; }
  t.Trạng_thái = 'đã đổi';
  rewards.push(reward(it));
}

/** Mua / nhận đổi làm ngay khi bấm (như nhận lì xì). Trả { ok, F2, rewards, removeFromBag } hoặc { ok:false, why }. */
function dealNow(F, stat, loại, dữ_liệu, cfg) {
  const r = enqueue(F, loại, dữ_liệu, stat, cfg); // cùng phép kiểm tại chỗ như hàng chờ
  if (!r.ok) return r;
  const F2 = r.F2;
  const job = F2.Chờ_xử_lý.pop();
  const held = reserved(F2);
  const removeFromBag = [], rewards = [], notes = [];
  const give = (name, n) => {
    if (bagCount(stat && stat.Hành_trang, name) - (held[name] || 0) < n) return false;
    removeFromBag.push({ tên: name, số_lượng: n });
    return true;
  };
  takeDeal(F2, job, { give, rewards, notes });
  if (!rewards.length) return { ok: false, why: notes[0] || 'Không thực hiện được.' };
  stash(F2, rewards);
  F2.Tóm_tắt_gần = [`${loại === 'mua' ? 'Đã mua' : 'Đã đổi được'} "${rewards[0].Tên}" trên diễn đàn.`, ...(F2.Tóm_tắt_gần || [])].slice(0, LIMITS.Tóm_tắt_gần);
  return { ok: true, F2, rewards, removeFromBag };
}

/** Bấm "Nhận" món người khác đính kèm dưới bài không phải của mình (bài của mình thì kết toán tự đưa vào). */
function claimGift(F, postId, replyId) {
  const F2 = clone(F);
  const p = (F2.Bài_đăng || []).find((x) => x.Mã === postId);
  const r = p && !p.Của_tôi && (p.Trả_lời || []).find((x) => x.Mã === replyId);
  if (!r || r.Của_tôi || !r.Kèm) return { ok: false, why: 'Không có món nào để nhận ở đây.' };
  if (r.Đã_nhận) return { ok: false, why: 'Món này đã nhận rồi.' };
  const it = capItem(r.Kèm);
  if (!it) return { ok: false, why: `"${r.Kèm.Tên}" không hợp lệ, không nhận được.` };
  r.Đã_nhận = true;
  F2.Tóm_tắt_gần = [`Đã nhận "${it.Tên}" do ${r.Tác_giả} gửi.`, ...(F2.Tóm_tắt_gần || [])].slice(0, LIMITS.Tóm_tắt_gần);
  const rw = [reward(it)];
  stash(F2, rw);
  return { ok: true, F2, rewards: rw, removeFromBag: [] };
}

/**
 * Lưới an toàn sau mỗi lượt cập nhật biến: đồ diễn đàn đã chờ nhập từ trước lượt này mà chính văn không đưa vào
 * Hành_trang thì script đưa vào (sửa thẳng `after`). Trả danh sách tên đã đưa.
 */
function deliverPending(after, before) {
  const s = slotOf(before);
  if (!s) return [];
  const waiting = pendingOf(s.G).map(({ x }) => x);
  const G = (after || {})[s.key];
  if (!isObj(G)) return [];
  const F = isObj(G.Diễn_đàn) ? G.Diễn_đàn : null;
  const stashList = F && Array.isArray(F.Hàng_về) ? F.Hàng_về.slice() : [];
  const takeStash = (name) => { const i = stashList.findIndex((h) => h && h.Tên === name); return i >= 0 ? stashList.splice(i, 1)[0] : null; };
  if (!waiting.length) { pruneStash(G); return []; }
  const oldBag = before.Hành_trang || {};
  const bag = after.Hành_trang || (after.Hành_trang = {});
  const gained = Object.fromEntries(Object.keys(bag).map((n) => [n, bagCount(bag, n) - bagCount(oldBag, n)]).filter(([, v]) => v > 0));
  const anyGain = Object.keys(gained).length > 0;
  const list = Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [];
  const used = new Set(), out = [];
  for (const w of waiting) {
    const idx = list.findIndex((x, i) => !used.has(i) && x && x.Tên === w.Tên && x.Ghi_chú === w.Ghi_chú && x.Nguồn === 'Diễn_đàn');
    if (idx >= 0) used.add(idx);
    const still = idx >= 0 && list[idx].Trạng_thái === 'Chờ_nhập';
    const h = takeStash(w.Tên);
    if (gained[w.Tên] > 0) gained[w.Tên] -= 1; // chính văn đã ghi
    else if (still || !anyGain) {
      // đúng object Hành_trang cất lúc mua; mục cũ chưa có thì dựng từ tên / loại / ghi chú trong kho chờ
      const item = bagItem(h || { Tên: w.Tên, Phân_loại: w.Phân_loại, Phẩm_giai: w.Phẩm_giai, Ghi_chú: w.Ghi_chú, Số_lượng: w.Số_lượng });
      const cur = bag[w.Tên];
      bag[w.Tên] = cur ? { ...cur, Số_lượng: bagCount(bag, w.Tên) + item.Số_lượng } : item;
      out.push(w.Tên);
    }
    if (still) list[idx].Trạng_thái = 'đã nhập';
  }
  if (F) F.Hàng_về = stashList;
  pruneStash(G);
  return out;
}

/** Bỏ khỏi Hàng_về những món không còn mục chờ nhập tương ứng (đã nhập, bị xoá). */
function pruneStash(G) {
  const F = isObj(G && G.Diễn_đàn) ? G.Diễn_đàn : null;
  if (!F || !Array.isArray(F.Hàng_về) || !F.Hàng_về.length) return;
  const left = {};
  for (const { x } of pendingOf(G)) left[x.Tên] = (left[x.Tên] || 0) + 1;
  F.Hàng_về = F.Hàng_về.filter((h) => h && left[h.Tên] > 0 && (left[h.Tên] -= 1) >= 0);
}

/** Object Hành_trang của một mục chờ nhập: lấy từ Hàng_về nếu có, không thì dựng từ mục chờ. */
function bagFor(G, x) {
  const F = isObj(G && G.Diễn_đàn) ? G.Diễn_đàn : {};
  const h = (Array.isArray(F.Hàng_về) ? F.Hàng_về : []).find((y) => y && y.Tên === x.Tên);
  return bagItem(h || { Tên: x.Tên, Phân_loại: x.Phân_loại, Phẩm_giai: x.Phẩm_giai, Ghi_chú: x.Ghi_chú, Số_lượng: x.Số_lượng });
}

/** Kết toán một lần xử lý. Không sửa đầu vào. */
function settle(F, stat, data, now, cfg) {
  const e = econ(cfg);
  const F2 = clone(F);
  const bag = clone((stat && stat.Hành_trang) || {});
  const removeFromBag = [], rewards = [], notes = [], kept = [];
  const give = (name, n) => {
    if (bagCount(bag, name) < n) return false;
    bag[name] = { ...bag[name], Số_lượng: bagCount(bag, name) - n };
    const r = removeFromBag.find((x) => x.tên === name);
    if (r) r.số_lượng += n; else removeFromBag.push({ tên: name, số_lượng: n });
    return true;
  };
  const rated = new Map((data.đánh_giá || []).map((x) => [x.mã_hàng_đợi, x]));
  const answered = answeredNow(F);
  const mine = new Set();
  const post = (m) => (F2.Bài_đăng || []).find((p) => p.Mã === m);
  for (const j of F2.Chờ_xử_lý || []) {
    const d = j.Dữ_liệu || {};
    if (j.Loại === 'trả lời') {
      const p = post(d.Mã_bài);
      const r = rated.get(j.Mã);
      if (!p) { notes.push(`Bài "${d.Mã_bài}" đã trôi khỏi diễn đàn, câu trả lời bị huỷ.`); continue; }
      if (!r) { kept.push(j); continue; }
      const att = d.Kèm && d.Kèm.Tên ? { Tên: str(d.Kèm.Tên, 60), Số_lượng: Math.max(1, Number(d.Kèm.Số_lượng) || 1) } : null;
      if (att && !give(att.Tên, att.Số_lượng)) { notes.push(`Không còn đủ "${att.Tên}" trong hành trang, câu trả lời gửi ${p.Tác_giả} bị huỷ.`); continue; }
      p.Trả_lời = tail([...(p.Trả_lời || []), { Mã: code('r'), Tác_giả: F2.ID, Xuất_xứ: 'Đấu La', Nội_dung: str(d.Nội_dung, TEXT.trả_lời),
        Kèm: att ? { ...att, Phẩm_giai: 'Bạch', Xuất_xứ: 'Đấu La', Hiệu_quả: '', Giới_hạn: '' } : null, Đánh_giá: r.kết_quả, Của_tôi: true },
      ...(r.lời ? [{ Mã: code('r'), Tác_giả: p.Tác_giả, Xuất_xứ: p.Xuất_xứ, Nội_dung: str(r.lời, TEXT.trả_lời), Kèm: null, Đánh_giá: null, Của_tôi: false }] : [])], LIMITS.Trả_lời);
      if (r.kết_quả === 'tốt') { F2.Điểm += e.GOOD + (Number(p.Thưởng) || 0); F2.Tốt += 1; } else { F2.Điểm = Math.max(0, F2.Điểm - e.BAD); F2.Xấu += 1; }
    } else if (j.Loại === 'đăng bài') {
      const cost = e.COST_POST + (Number(d.Thưởng) || 0);
      if (F2.Điểm < cost) { notes.push(`Không đủ ${cost} điểm, bài "${str(d.Tiêu_đề, 40)}" chưa được đăng.`); continue; }
      F2.Điểm -= cost;
      const id = code('b'); mine.add(id);
      F2.Bài_đăng = tail([...(F2.Bài_đăng || []), { Mã: id, Tác_giả: F2.ID, Xuất_xứ: 'Đấu La', Tiêu_đề: str(d.Tiêu_đề, TEXT.tiêu_đề), Nội_dung: str(d.Nội_dung, TEXT.bài),
        Cần: str(d.Cần, TEXT.cần), Thưởng: Number(d.Thưởng) || 0, Của_tôi: true, Theo_dõi: true, Ngày: now || '', Trả_lời: [] }], LIMITS.Bài_đăng);
    } else if (j.Loại === 'yêu cầu hàng') { // hàng chờ của bản 1.0.2
      notes.push('Yêu cầu nhập hàng giờ gửi thẳng ở tab Cửa hàng; việc cũ trong hàng chờ đã bỏ (chưa trừ điểm).');
    } else if (j.Loại === 'mua') {
      takeDeal(F2, j, { give, rewards, notes });
    } else if (j.Loại === 'treo đồ') {
      const n = Math.max(1, Number(d.Số_lượng) || 1);
      if (bagCount(bag, d.Vật_phẩm) < n) { notes.push(`Không còn đủ "${d.Vật_phẩm}" để treo đổi.`); continue; }
      F2.Trao_đổi = tail([...(F2.Trao_đổi || []), { Mã: code('t'), Vật_phẩm: str(d.Vật_phẩm, TEXT.đồ), Số_lượng: n, Muốn_đổi: str(d.Muốn_đổi, TEXT.cần), Lời_chào: [], Trạng_thái: 'đang treo' }], LIMITS.Trao_đổi);
    } else if (j.Loại === 'nhận đổi') {
      takeDeal(F2, j, { give, rewards, notes });
    } else if (j.Loại === 'gỡ đồ') {
      const t = (F2.Trao_đổi || []).find((x) => x.Mã === d.Mã_treo && x.Trạng_thái === 'đang treo');
      if (!t) { notes.push('Món treo không còn.'); continue; }
      t.Trạng_thái = 'đã gỡ';
    }
  }
  // bài không theo dõi bị xoá ở mỗi lần xử lý (trước khi thêm bài mới)
  F2.Bài_đăng = (F2.Bài_đăng || []).filter((p) => mine.has(p.Mã) || survives(p, answered));
  // what the AI wrote for other users
  for (const r of data.trả_lời_mới || []) {
    const p = post(r.mã_bài);
    if (!p) continue;
    const it = r.kèm ? capItem({ xuất_xứ: r.xuất_xứ, ...r.kèm }) : null;
    p.Trả_lời = tail([...(p.Trả_lời || []), { Mã: code('r'), Tác_giả: str(r.tác_giả, TEXT.tác_giả), Xuất_xứ: str(r.xuất_xứ, TEXT.xuất_xứ), Nội_dung: str(r.nội_dung, TEXT.trả_lời), Kèm: it, Đánh_giá: null, Của_tôi: false }], LIMITS.Trả_lời);
    if (it && p.Của_tôi) rewards.push(reward(it));
  }
  for (const o of data.lời_chào_đổi || []) {
    const t = (F2.Trao_đổi || []).find((x) => x.Mã === o.mã_treo && x.Trạng_thái === 'đang treo');
    const it = t && capItem({ xuất_xứ: o.xuất_xứ, ...(o.đưa_ra || {}) });
    if (it) t.Lời_chào = tail([...(t.Lời_chào || []), { Mã: code('o'), Tác_giả: str(o.tác_giả, TEXT.tác_giả), Xuất_xứ: str(o.xuất_xứ, TEXT.xuất_xứ), Đưa_ra: it, Lời: str(o.lời, TEXT.lời) }], LIMITS.Lời_chào);
  }
  for (const b of data.bài_mới || []) {
    if (!str(b.tiêu_đề)) continue;
    F2.Bài_đăng = tail([...(F2.Bài_đăng || []), { Mã: code('b'), Tác_giả: str(b.tác_giả, TEXT.tác_giả), Xuất_xứ: str(b.xuất_xứ, TEXT.xuất_xứ), Tiêu_đề: str(b.tiêu_đề, TEXT.tiêu_đề),
      Nội_dung: str(b.nội_dung, TEXT.bài), Cần: str(b.cần, TEXT.cần), Thưởng: Math.max(0, Math.min(1000, Math.round(Number(b.thưởng) || 0))), Của_tôi: false, Theo_dõi: false, Ngày: now || '', Trả_lời: [] }], LIMITS.Bài_đăng);
  }
  if (Array.isArray(data.cửa_hàng) && data.cửa_hàng.length && willRefreshShop(F, cfg)) {
    F2.Cửa_hàng = wareList(data.cửa_hàng, cfg);
  }
  F2.Chờ_xử_lý = kept;
  stash(F2, rewards);
  F2.Số_lần_xử_lý = (F2.Số_lần_xử_lý || 0) + 1;
  const summary = [...(data.tóm_tắt ? [data.tóm_tắt] : []), ...notes];
  F2.Tóm_tắt_gần = [...summary, ...(F2.Tóm_tắt_gần || [])].slice(0, LIMITS.Tóm_tắt_gần);
  return { F2, removeFromBag, rewards, summary, kept };
}
return { LEVEL_CAP, TEXT, RESULT_KEYS, capItem, salvageJson, parseResult, buildShopPrompt, restock, buildPrompt, dealNow, claimGift, deliverPending, bagFor, settle };
})();

// ── host.js ──
const { SETTINGS_KEY, INJECT_ID, setEnv, chatKey, turnNow, replyProcessed, DEFAULT_SETTINGS, loadSettings, saveSettings, callAI, listModels, act, autoTick, bindAct, bindAddonAct, runAct, bindAuto, onRound, syncInject } = (() => {
// Nối máy chủ của Vạn Giới Diễn Đàn: hành động người chơi, gọi AI (API riêng hoặc của SillyTavern),
// tự xử lý theo lượt chơi khi trang rảnh, chèn tóm tắt diễn đàn vào prompt chính văn.

const SETTINGS_KEY = 'Diễn đàn · cài đặt';
const INJECT_ID = 'dl-gf-forum';
const HOSTWIN = () => { try { return typeof W !== 'undefined' ? W : window.parent; } catch (_) { return null; } };

// Phụ thuộc bên ngoài, gom một chỗ để test thay được.
const ENV = {
  fetch: (...a) => fetch(...a),
  getVars: () => (typeof getVariables === 'function' ? getVariables({ type: 'script' }) || {} : {}),
  setVars: (o) => (typeof insertOrAssignVariables === 'function' ? insertOrAssignVariables(o, { type: 'script' }) : null),
  inject: (p) => (typeof injectPrompts === 'function' ? injectPrompts(p) : null),
  uninject: (ids) => (typeof uninjectPrompts === 'function' ? uninjectPrompts(ids) : null),
  busy: () => {
    for (const get of [() => document, () => HOSTWIN().document]) {
      try { const d = get(); if (d && d.body && d.body.dataset && d.body.dataset.generating === 'true') return true; } catch (_) { /* khác origin */ }
    }
    return false;
  },
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  chatId: () => { try { const c = HOSTWIN().SillyTavern.getContext(); return String((c.getCurrentChatId ? c.getCurrentChatId() : c.chatId) || ''); } catch (_) { return ''; } },
  // Một lượt = người chơi nhập (một hay nhiều tin liền) + AI trả lời, cùng cách đếm với điện thoại.
  // Sửa tin, vuốt, model khác viết lại chính văn hay cập nhật biến đều không làm tăng số lượt. ai = câu trả lời đã có.
  turns: () => {
    let chat = null;
    try { chat = HOSTWIN().SillyTavern.getContext().chat; } catch (_) { return null; }
    if (!Array.isArray(chat)) return null;
    let turn = 0, waiting = false;
    for (const m of chat) {
      const kind = m && m.extra && m.extra.type;
      if (!m || kind === 'narrator' || kind === 'comment') continue;
      if (m.is_user) waiting = true; else if (waiting) { turn += 1; waiting = false; }
    }
    return { turn, ai: !waiting };
  },
  // nội dung tin cuối nếu là của AI; tin của người chơi / không đọc được thì null
  lastReply: () => {
    try { const c = HOSTWIN().SillyTavern.getContext().chat; const m = c[c.length - 1]; return m && !m.is_user ? String(m.mes || '') : null; } catch (_) { return null; }
  },
};
function setEnv(o) { Object.assign(ENV, o); }
const chatKey = () => ENV.chatId();
/** Số lượt chơi hiện tại, hoặc undefined khi chưa đọc được chat. */
function turnNow() { const t = ENV.turns(); return t ? t.turn : undefined; }
/** Lượt cập nhật biến này có phải của một câu trả lời AI đã kèm khối cập nhật không. MVU còn chạy cả khi người chơi gửi tin. */
function replyProcessed() { return /<UpdateVariable\b/i.test(ENV.lastReply() || ''); }

const DEFAULT_SETTINGS = { api: 'tavern', url: '', key: '', model: '', mỗi_n_tầng: 3, max_tokens: 8000, kinh_tế: {} };
function loadSettings() {
  let v = {};
  try { v = (ENV.getVars() || {})[SETTINGS_KEY] || {}; } catch (_) { v = {}; }
  const n = Number(v.mỗi_n_tầng);
  if (v.max_tokens === 2400) v = { ...v, max_tokens: DEFAULT_SETTINGS.max_tokens }; // mặc định cũ, cắt cụt câu trả lời dài
  return { ...DEFAULT_SETTINGS, ...v, mỗi_n_tầng: Number.isFinite(n) && n >= 0 ? Math.round(n) : DEFAULT_SETTINGS.mỗi_n_tầng };
}
async function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  await ENV.setVars({ [SETTINGS_KEY]: next });
  return next;
}

/** Gọi AI: 'tavern' = qua thẻ (API điện thoại hoặc generateRaw), 'custom' = endpoint OpenAI-compatible. Không bao giờ ghi log key. */
async function callAI(messages, cfg, helpers) {
  const c = cfg || {};
  if (c.api === 'custom') {
    if (!c.url || !c.model) throw new Error('Chưa điền URL hoặc model của API riêng (tab Cài đặt).');
    const base = String(c.url).trim().replace(/\/+$/, '');
    const url = /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';
    const r = await ENV.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(c.key ? { Authorization: 'Bearer ' + c.key } : {}) },
      body: JSON.stringify({ model: c.model, messages, max_tokens: c.max_tokens || DEFAULT_SETTINGS.max_tokens, temperature: 0.9 }),
    });
    if (!r.ok) throw new Error('API riêng trả lỗi HTTP ' + r.status);
    const j = await r.json();
    const text = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (typeof text !== 'string') throw new Error('API riêng không trả nội dung');
    return text;
  }
  if (!helpers || typeof helpers.backgroundGenerate !== 'function') throw new Error('Thẻ không có kênh gọi AI chạy nền');
  const out = await helpers.backgroundGenerate(messages, { max_tokens: c.max_tokens || DEFAULT_SETTINGS.max_tokens });
  // kênh của thẻ trả { text, via } (điện thoại có thể trả chuỗi)
  return typeof out === 'string' ? out : String(out && out.text != null ? out.text : out == null ? '' : out);
}

/** Danh sách model của API riêng (GET <base>/models, kiểu OpenAI). Trả mảng id đã sắp xếp; lỗi thì ném Error. */
async function listModels(cfg) {
  const c = cfg || {};
  const base = String(c.url || '').trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
  if (!base) throw new Error('Chưa điền URL của API riêng.');
  const r = await ENV.fetch(base + '/models', { method: 'GET', headers: c.key ? { Authorization: 'Bearer ' + c.key } : {} });
  if (!r.ok) throw new Error('Lấy danh sách model thất bại: HTTP ' + r.status);
  const j = await r.json();
  const arr = Array.isArray(j) ? j : (j && Array.isArray(j.data) ? j.data : (j && Array.isArray(j.models) ? j.models : []));
  const ids = arr.map((m) => (typeof m === 'string' ? m : m && (m.id || m.name))).filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim());
  return [...new Set(ids)].sort().slice(0, 500);
}

function takeFromBag(stat, list) {
  const bag = stat.Hành_trang || (stat.Hành_trang = {});
  for (const { tên, số_lượng } of list) {
    const it = bag[tên];
    if (!it) continue;
    const left = (Number.isFinite(Number(it.Số_lượng)) ? Number(it.Số_lượng) : 1) - số_lượng;
    if (left > 0) it.Số_lượng = left; else delete bag[tên];
  }
}

const MOVED = 'Đã chuyển sang chat khác khi AI đang trả lời, kết quả bị bỏ.';
let processing = false;
/** Hành động của người chơi (cổng mở rộng gọi với helpers của thẻ). */
async function act(action, payload, helpers) {
  const p = payload || {};
  const G = helpers.gfData || {};
  const F = G.Diễn_đàn || {};
  const cfg = loadSettings();
  const deal = action === 'Thêm việc' && (p.loại === 'mua' || p.loại === 'nhận đổi');
  if (deal || action === 'Nhận quà') { // làm ngay, như nhận lì xì
    // lượt xử lý đang chạy sẽ ghi đè khối Diễn_đàn khi xong: làm bây giờ thì mất dấu đã nhận / đã trừ điểm
    if (processing) return { ok: false, why: 'Đang xử lý, chờ lượt này xong.' };
    const r = deal ? dealNow(F, helpers.stat, p.loại, p.dữ_liệu, { ...cfg, now: helpers.today() }) : claimGift(F, p.mã_bài, p.mã_trả_lời);
    if (!r.ok) return r;
    takeFromBag(helpers.stat, r.removeFromBag);
    for (const x of r.rewards) helpers.addPendingReward(x);
    helpers.updateGf({ Diễn_đàn: r.F2 });
    syncInject(helpers.stat);
    return { ok: true, delivered: true, names: r.rewards.map((x) => x.Tên) };
  }
  if (action === 'Thêm việc') {
    const r = enqueue(F, p.loại, p.dữ_liệu, helpers.stat, { ...cfg, now: helpers.today() });
    if (!r.ok) return r;
    helpers.updateGf({ Diễn_đàn: r.F2 });
    return { ok: true };
  }
  if (action === 'Huỷ việc') { helpers.updateGf({ Diễn_đàn: cancel(F, p.mã) }); return { ok: true }; }
  if (action === 'Đặt mốc') { helpers.updateGf({ Diễn_đàn: { ...F, Lượt_xử_lý: Number(p.lượt) } }); return { ok: true }; }
  if (action === 'Sửa hồ sơ') {
    const s = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : '');
    helpers.updateGf({ Diễn_đàn: { ...F, Tên_diễn_đàn: s(p.Tên_diễn_đàn, 60) || F.Tên_diễn_đàn, ID: s(p.ID, 40) || F.ID } });
    return { ok: true };
  }
  if (action === 'Theo dõi') {
    helpers.updateGf({ Diễn_đàn: { ...F, Bài_đăng: (F.Bài_đăng || []).map((x) => (x.Mã === p.mã ? { ...x, Theo_dõi: !!p.bật } : x)) } });
    return { ok: true };
  }
  if (action === 'Nhập hàng') {
    const request = String(p.Nội_dung || '').trim();
    if (!request) return { ok: false, why: 'Yêu cầu cửa hàng đang trống.' };
    const cost = econ(cfg).COST_SHOP, free = (F.Điểm || 0) - committed(F, cfg);
    if (free < cost) return { ok: false, why: `Không đủ điểm: yêu cầu cửa hàng cần ${cost} điểm, còn dùng được ${Math.max(0, free)}.` };
    if (processing) return { ok: false, why: 'Đang xử lý, chờ lượt này xong.' };
    processing = true;
    const chat = ENV.chatId();
    try {
      const pr = parseResult(await callAI(buildShopPrompt(F, helpers.stat, request), cfg, helpers));
      if (ENV.chatId() !== chat) return { ok: false, why: MOVED };
      if (!pr.ok) return { ok: false, why: pr.why };
      const R = restock(F, pr.data, request, cfg);
      if (!R.ok) return R;
      helpers.updateGf({ Diễn_đàn: R.F2 });
      return { ok: true };
    } catch (e) {
      return { ok: false, why: 'Gọi AI thất bại: ' + ((e && e.message) || e) };
    } finally { processing = false; }
  }
  if (action !== 'Xử lý') return { ok: false, why: `Thao tác không rõ: ${action}` };
  if (processing) return { ok: false, why: 'Đang xử lý, chờ lượt này xong.' };
  processing = true;
  const chat = ENV.chatId();
  try {
    const text = await callAI(buildPrompt(F, helpers.stat, G.Khẩu_khí, cfg), cfg, helpers);
    if (ENV.chatId() !== chat) return { ok: false, why: MOVED };
    const pr = parseResult(text);
    if (!pr.ok) return { ok: false, why: pr.why };
    const S = settle(F, helpers.stat, pr.data, helpers.today(), cfg);
    takeFromBag(helpers.stat, S.removeFromBag);
    for (const r of S.rewards) helpers.addPendingReward(r);
    helpers.updateGf({ Diễn_đàn: { ...S.F2, Lượt_xử_lý: p.lượt != null ? Number(p.lượt) : F.Lượt_xử_lý } });
    round += 1; wait = null; // lần hẹn tự động đang chờ (nếu có) không cần chạy nữa
    syncInject(helpers.stat);
    return { ok: true, summary: S.summary, rewards: S.rewards.length };
  } catch (e) {
    return { ok: false, why: 'Gọi AI thất bại: ' + ((e && e.message) || e) };
  } finally {
    processing = false;
  }
}

let wait = null, round = 0, tried = '';
/**
 * Tự xử lý theo lượt chơi. F = khối Diễn_đàn hiện tại, run(lượt) chạy act('Xử lý', { lượt }).
 * Mỗi lượt chỉ thử một lần (AI lỗi thì đợi lượt sau), và không chạy khi tin của người chơi còn chờ trả lời.
 * Trả: 'off' | 'reset' (chưa có mốc / lượt bị xoá: đặt mốc lại) | 'wait' | 'pending' | 'tried' | 'scheduled'.
 */
function autoTick(turn, F, cfg, run) {
  const n = Number(cfg && cfg.mỗi_n_tầng) || 0;
  if (n <= 0) return 'off';
  const last = Number(F && F.Lượt_xử_lý);
  if (!Number.isFinite(last) || last < 0 || last > turn) return 'reset';
  if (turn - last < n) return 'wait';
  if (wait) return 'pending';
  const chat = ENV.chatId(), mine = round;
  if (tried === chat + '|' + turn) return 'tried';
  let calm = 0;
  const tick = () => {
    if (round !== mine) return; // đã xử lý bằng tay trong lúc chờ
    wait = null;
    if (ENV.chatId() !== chat) return;
    const t = ENV.turns();
    calm = ENV.busy() || (t && !t.ai) ? 0 : calm + 1;
    if (calm < 2) { wait = ENV.setTimeout(tick, 1000); return; }
    const at = t ? t.turn : turn;
    tried = chat + '|' + at;
    run(at);
  };
  wait = ENV.setTimeout(tick, 1500);
  return 'scheduled';
}

// act do thẻ đưa cho page(); dùng cho việc tự động và cửa sổ nổi (cùng đường ghi an toàn vào tầng AI mới nhất)
// Ô Bàn Tay Vàng: act của thẻ (đưa qua page()). Chế độ bật kèm: act của addon.js. modeNow() = chỗ diễn đàn ở tầng mới nhất.
let ACT = null, ADDON_ACT = null, modeNow = () => 'gf';
function bindAct(fn) { if (typeof fn === 'function') ACT = fn; }
function bindAddonAct(fn, mode) { if (typeof fn === 'function') ADDON_ACT = fn; if (typeof mode === 'function') modeNow = mode; }
const actFor = (mode) => (mode === 'gf' ? ACT : mode === 'addon' ? ADDON_ACT : null);
function runAct(action, payload) {
  const mode = modeNow();
  const fn = actFor(mode) || (!mode && action === 'Bật' ? ADDON_ACT : null);
  if (fn) return fn(action, payload);
  return Promise.resolve({ ok: false, why: mode === 'gf' ? 'Thanh trạng thái chưa sẵn sàng, mở thanh trạng thái một lần rồi thử lại.' : 'Chat này chưa bật Vạn Giới Diễn Đàn.' });
}
let onAuto = () => {};
/** Giao diện nhận kết quả của lần xử lý tự động (để báo khi AI lỗi). */
function bindAuto(fn) { onAuto = fn; }

/** Sau mỗi lượt cập nhật biến (def.onUpdated): chèn prompt, đặt mốc hoặc hẹn xử lý tự động. */
function onRound(stat) {
  syncInject(stat);
  const s = slotOf(stat);
  if (!s || !actFor(s.mode)) return;
  const G = s.G;
  const now = ENV.turns();
  if (!now || !now.ai) return; // biến cũng cập nhật khi người chơi vừa gửi tin: chưa phải một lượt xong
  const st = autoTick(now.turn, G.Diễn_đàn || {}, loadSettings(), async (lượt) => onAuto(await runAct('Xử lý', { lượt })));
  if (st === 'reset') runAct('Đặt mốc', { lượt: now.turn });
}

let injected = false;
const dropInject = () => { if (injected) { try { ENV.uninject([INJECT_ID]); } catch (_) { /* chưa chèn */ } injected = false; } };
/**
 * Chỉ chèn prompt khi có vật phẩm diễn đàn chờ nhập (mua, đổi, quà, phần thưởng) — người dùng 2026-12-12.
 * Mỗi món kèm đúng object Hành_trang (Phân_loại + trường theo loại của thẻ) để chính văn không nhắc vẫn nhập đúng loại.
 */
function syncInject(stat) {
  const s = slotOf(stat);
  const pend = s ? pendingOf(s.G) : [];
  if (!pend.length) { dropInject(); return; }
  const G = s.G;
  const F = G.Diễn_đàn || {};
  const t = G.Khẩu_khí || F.Khẩu_khí || {};
  const lines = [`【${F.Tên_diễn_đàn || GF_ID} · vật phẩm vừa xuyên giới tới · BẮT BUỘC xử lý ngay trong lượt trả lời này】`];
  for (const { x, i } of pend) {
    const { Tên: _n, ...bag } = { Tên: x.Tên, ...bagFor(G, x) };
    lines.push(`- ${x.Tên}${x.Phẩm_giai ? `（${x.Phẩm_giai}）` : ''}\n  JSONPatch: thêm /Hành_trang/${x.Tên} = ${JSON.stringify(bag)} (đã có thì chỉ cộng Số_lượng; giữ nguyên Phân_loại và các trường khác); replace /${s.key}/Chờ_nhập/${i}/Trạng_thái thành "đã nhập".`);
  }
  lines.push(`Viết cảnh vật phẩm hiển hoá trước mặt nhân vật chính và, bên trong <content>, trên các dòng riêng, không bọc khối mã, xuất khung thông báo:\n<系统>\nPhân loại｜Nhập phần thưởng\nTiêu đề｜Vật phẩm diễn đàn tới tay\nLời "${t.Tên_gọi || 'trợ lý diễn đàn'}" đúng giọng điệu, nêu tên vật phẩm.\n</系统>`);
  try {
    if (injected) ENV.uninject([INJECT_ID]);
    ENV.inject([{ id: INJECT_ID, position: 'in_chat', depth: 2, role: 'system', content: lines.join('\n'), should_scan: false }]);
    injected = true;
  } catch (e) { console.warn('[Vạn Giới Diễn Đàn] chèn prompt thất bại', e && e.message); }
}
return { SETTINGS_KEY, INJECT_ID, setEnv, chatKey, turnNow, replyProcessed, DEFAULT_SETTINGS, loadSettings, saveSettings, callAI, listModels, act, autoTick, bindAct, bindAddonAct, runAct, bindAuto, onRound, syncInject };
})();

// ── ui.js ──
const { TABS, itemsAvailable, waitingItems, enableHtml, windowHtml, currentStat, keepDraft, fillDrafts, readStat, ensureStat, noteStat, quickProcess, placeFab, mountWindow, openWindow, startUi, page } = (() => {
// Giao diện Vạn Giới Diễn Đàn: cửa sổ nổi (nút nổi, kéo được, vừa khung nhìn điện thoại) và tab trên thanh trạng thái.
// windowHtml / itemsAvailable là hàm thuần (test Node); phần DOM chỉ dựng khung và chuyển nút bấm thành act().

const FORUM_CSS = (() => { try { return "#dlf-root{--fa:#7FB2FF;--fb:#0B1222;--fc:#131c33;--fl:rgba(127,178,255,.28);--ft:#dfe8ff;--fm:#8fa3c9;font:14px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;color:var(--ft)}\n#dlf-root[data-on=\"0\"] .dlf-fab{display:none}\n#dlf-root *{box-sizing:border-box}\n#dlf-root .dlf-fab{position:fixed;left:14px;bottom:96px;touch-action:none;user-select:none;z-index:31010;width:46px;height:46px;border-radius:50%;border:1px solid var(--fa);background:var(--fb);color:var(--fa);font-size:22px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}\n#dlf-root .dlf-panel{position:fixed;z-index:31011;width:min(560px,calc(100vw - 16px));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;background:var(--fb);border:1px solid var(--fl);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.55);overflow:hidden}\n#dlf-root .dlf-panel[hidden]{display:none}\n#dlf-root .dlf-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--fc);cursor:move;user-select:none;touch-action:none}\n#dlf-root .dlf-hd b{font-size:15px;color:var(--fa)}\n#dlf-root .dlf-hd span{flex:1;color:var(--fm);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#dlf-root .dlf-x{background:none;border:0;color:var(--fm);font-size:16px;cursor:pointer}\n#dlf-root .dlf-tabs{display:flex;overflow-x:auto;border-bottom:1px solid var(--fl);flex:none;scrollbar-width:none}\n#dlf-root .dlf-tabs::-webkit-scrollbar{display:none}\n#dlf-root .dlf-tabs button{flex:none;padding:8px 11px;background:none;border:0;border-bottom:2px solid transparent;color:var(--fm);cursor:pointer;font:inherit;font-size:13px}\n#dlf-root .dlf-tabs button[aria-selected=\"true\"]{color:var(--fa);border-bottom-color:var(--fa)}\n#dlf-root .dlf-body{flex:1;overflow-y:auto;padding:10px 12px;min-height:120px}\n#dlf-root ul{list-style:none;margin:0;padding:0}\n#dlf-root .dlf-posts>li{margin:0 0 6px}\n#dlf-root .dlf-post{display:block;width:100%;text-align:left;padding:8px 10px;background:var(--fc);border:1px solid var(--fl);border-radius:8px;color:inherit;font:inherit;cursor:pointer}\n#dlf-root .dlf-post b{display:block;color:var(--ft)}\n#dlf-root .dlf-post small,#dlf-root small{color:var(--fm);font-size:12px}\n#dlf-root .dlf-post span{display:block;color:var(--fm);font-size:12px}\n#dlf-root .dlf-post.open{cursor:default}\n#dlf-root .dlf-post.open h4{margin:0 0 2px;font-size:16px}\n#dlf-root .dlf-need{color:#ffd27f}\n#dlf-root .dlf-replies>li{border-left:2px solid var(--fl);padding:4px 8px;margin:6px 0}\n#dlf-root .dlf-replies>li.me{border-left-color:var(--fa)}\n#dlf-root .dlf-replies p{margin:2px 0}\n#dlf-root em[data-r=\"tốt\"]{color:#7fe0a3;font-style:normal;font-size:12px}\n#dlf-root em[data-r=\"xấu\"]{color:#ff8f8f;font-style:normal;font-size:12px}\n#dlf-root .dlf-item{display:inline-block;margin-top:2px;padding:1px 6px;border-radius:6px;border:1px solid var(--fl);font-size:12px}\n#dlf-root [data-t=\"Thải\"]{border-color:#e7a6ff}#dlf-root [data-t=\"Kim\"]{border-color:#ffd166}#dlf-root [data-t=\"Hồng\"]{border-color:#ff7b7b}\n#dlf-root [data-t=\"Tử\"]{border-color:#b48cff}#dlf-root [data-t=\"Hoàng\"]{border-color:#ffe08a}\n#dlf-root .dlf-compose{display:flex;flex-direction:column;gap:6px;margin:8px 0;padding:8px;background:var(--fc);border-radius:8px}\n#dlf-root .dlf-compose label{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--fm)}\n#dlf-root input,#dlf-root textarea,#dlf-root select{width:100%;min-width:0;padding:6px 8px;background:#0e1730;color:var(--ft);border:1px solid var(--fl);border-radius:6px;font:inherit}\n#dlf-root input[type=\"number\"]{width:72px}\n#dlf-root .dlf-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}\n#dlf-root .dlf-row select{flex:1 1 160px}\n#dlf-root .dlf-btn{padding:6px 12px;border-radius:8px;border:1px solid var(--fl);background:#14203d;color:var(--ft);cursor:pointer;font:inherit;font-size:13px}\n#dlf-root .dlf-btn.pri{background:var(--fa);color:#0b1222;border-color:var(--fa);font-weight:600}\n#dlf-root .dlf-btn[disabled]{opacity:.5;cursor:default}\n#dlf-root .dlf-link{background:none;border:0;color:var(--fa);cursor:pointer;font:inherit;font-size:12px;padding:0 4px}\n#dlf-root .dlf-queue>li,#dlf-root .dlf-trades>li,#dlf-root .dlf-shop>li,#dlf-root .dlf-recent>li{padding:6px 8px;margin:0 0 6px;background:var(--fc);border-radius:8px;border:1px solid var(--fl)}\n#dlf-root .dlf-trades ul>li{margin:4px 0 0 8px}\n#dlf-root .dlf-shop p{margin:2px 0;font-size:13px}\n#dlf-root .dlf-shop span{color:#ffd27f;font-size:12px;margin-right:8px}\n#dlf-root .dlf-stats{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:8px 0}\n#dlf-root .dlf-stats dt{color:var(--fm)}#dlf-root .dlf-stats dd{margin:0}\n#dlf-root .dlf-note{color:var(--fm);font-size:12px;margin:4px 0 8px}\n#dlf-root .dlf-empty{color:var(--fm);font-style:italic;background:none!important;border:0!important}\n#dlf-root .dlf-msg{margin:0;padding:6px 12px;border-top:1px solid var(--fl);color:#ffd27f;font-size:12px}\n#dlf-root h5{margin:10px 0 4px;color:var(--fm);font-weight:600}\n@media (max-width:480px){#dlf-root .dlf-panel{width:calc(100vw - 8px)}#dlf-root .dlf-tabs button{padding:8px 8px;font-size:12px}}\n#dlf-root .dlf-follow{margin-top:4px;padding:3px 9px;font-size:12px}\n#dlf-root .dlf-follow[data-on=\"1\"]{color:#ffd27f;border-color:#ffd27f}\n#dlf-root{overflow-wrap:anywhere}\n"; } catch (_) { return ''; } })(); // ghép: mod_dien_dan_vi.py thay bằng ui.css
const TABS = ['Bài đăng', 'Chờ xử lý', 'Vật phẩm', 'Trao đổi', 'Cửa hàng', 'Hồ sơ', 'Cài đặt'];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const JOB_LABEL = { 'trả lời': 'Trả lời', 'đăng bài': 'Đăng bài', 'treo đồ': 'Treo đổi', mua: 'Mua', 'nhận đổi': 'Nhận đổi', 'gỡ đồ': 'Gỡ đồ', 'yêu cầu hàng': 'Yêu cầu hàng' };

/** Vật phẩm trong hành trang còn dùng được (trừ phần các việc chờ đang giữ chỗ). */
function itemsAvailable(F, stat) {
  const held = reserved(F);
  const out = [];
  for (const [tên, it] of Object.entries((stat && stat.Hành_trang) || {})) {
    const n = Number.isFinite(Number(it && it.Số_lượng)) ? Number(it.Số_lượng) : 1;
    const còn = n - (held[tên] || 0);
    if (còn > 0) out.push({ tên, còn });
  }
  return out;
}

const itemPicker = (F, stat, name) => `<select data-f="${name}"><option value="">(không kèm vật phẩm)</option>${itemsAvailable(F, stat)
  .map((x) => `<option value="${esc(x.tên)}">${esc(x.tên)} (còn ${x.còn})</option>`).join('')}</select><input data-f="${name}-n" type="number" min="1" value="1" aria-label="Số lượng">`;
const followBtn = (p) => `<button type="button" class="dlf-btn dlf-follow" data-act="follow" data-id="${esc(p.Mã)}" data-on="${p.Theo_dõi ? 1 : 0}" aria-pressed="${p.Theo_dõi ? 'true' : 'false'}">${p.Theo_dõi ? '★ Đang theo dõi' : '☆ Theo dõi'}</button>`;
const itemLine = (k) => (k && k.Tên ? `<span class="dlf-item" data-t="${esc(k.Phẩm_giai)}">${esc(k.Tên)}${k.Số_lượng > 1 ? ' ×' + k.Số_lượng : ''}${k.Hiệu_quả ? ` · ${esc(k.Hiệu_quả)}` : ''}${k.Giới_hạn ? ` · Giới hạn: ${esc(k.Giới_hạn)}` : ''}</span>` : '');

const claimBtn = (p, r) => (p.Của_tôi || r.Của_tôi || !(r.Kèm && r.Kèm.Tên) ? ''
  : r.Đã_nhận ? ' <small class="dlf-got">✔ Đã nhận</small>'
    : ` <button type="button" class="dlf-btn" data-act="claim" data-id="${esc(p.Mã)}" data-r="${esc(r.Mã)}">Nhận</button>`);

function postsTab(F, stat, ui) {
  const p = ui.post && (F.Bài_đăng || []).find((x) => x.Mã === ui.post);
  if (p) {
    return `<button type="button" class="dlf-link" data-act="back">‹ Danh sách</button>
      <article class="dlf-post open"><h4>${esc(p.Tiêu_đề)}</h4><small>${esc(p.Tác_giả)} · ${esc(p.Xuất_xứ)}${p.Thưởng ? ` · thưởng ${p.Thưởng} điểm` : ''}</small>
      <p>${esc(p.Nội_dung)}</p>${p.Cần ? `<p class="dlf-need">Cần: ${esc(p.Cần)}</p>` : ''}${followBtn(p)}
      <ul class="dlf-replies">${(p.Trả_lời || []).map((r) => `<li class="${r.Của_tôi ? 'me' : ''}"><b>${esc(r.Tác_giả)}</b>${r.Xuất_xứ ? ` <small>${esc(r.Xuất_xứ)}</small>` : ''}${r.Đánh_giá ? ` <em data-r="${esc(r.Đánh_giá)}">${r.Đánh_giá === 'tốt' ? '▲ được khen' : '▼ bị chê'}</em>` : ''}<p>${esc(r.Nội_dung)}</p>${itemLine(r.Kèm)}${claimBtn(p, r)}</li>`).join('') || '<li class="dlf-empty">Chưa có trả lời.</li>'}</ul>
      ${p.Của_tôi ? '<p class="dlf-note">Bài của bạn: người khác sẽ trả lời ở lần xử lý tới.</p>' : `<div class="dlf-compose"><textarea data-f="reply" rows="3" maxlength="1500" placeholder="Viết câu trả lời, lời khuyên…"></textarea>
      <div class="dlf-row">${itemPicker(F, stat, 'att')}<button type="button" class="dlf-btn pri" data-act="reply" data-id="${esc(p.Mã)}">Gửi vào hàng chờ</button></div></div>`}
      </article>`;
  }
  const e = econ(ui.cfg);
  const list = (F.Bài_đăng || []).slice().reverse();
  return `<div class="dlf-row"><button type="button" class="dlf-btn" data-act="compose">✎ Đăng bài (−${e.COST_POST} điểm)</button></div>
    ${ui.compose ? `<div class="dlf-compose"><input data-f="title" maxlength="300" placeholder="Tiêu đề"><textarea data-f="body" rows="4" maxlength="2000" placeholder="Nội dung bài đăng"></textarea>
      <input data-f="need" maxlength="300" placeholder="Cần gì (vật phẩm, lời khuyên…), có thể bỏ trống"><label>Treo thưởng thêm <input data-f="bounty" type="number" min="0" value="0"> điểm</label>
      <button type="button" class="dlf-btn pri" data-act="post">Đưa bài vào hàng chờ</button></div>` : ''}
    <p class="dlf-note">Bài không theo dõi sẽ bị xoá ở lần xử lý tới. Trả lời bài nào là tự theo dõi bài đó.</p>
    <ul class="dlf-posts">${list.map((x) => `<li><button type="button" class="dlf-post" data-act="open" data-id="${esc(x.Mã)}"><b>${esc(x.Tiêu_đề)}</b>
      <small>${esc(x.Tác_giả)} · ${esc(x.Xuất_xứ)}${x.Của_tôi ? ' · bài của bạn' : ''}</small><span>💬 ${(x.Trả_lời || []).length}${x.Cần ? ' · cần: ' + esc(x.Cần) : ''}${x.Thưởng ? ' · +' + x.Thưởng : ''}</span></button>${followBtn(x)}</li>`).join('') || '<li class="dlf-empty">Diễn đàn còn vắng.</li>'}</ul>`;
}

function queueTab(F, ui) {
  const q = F.Chờ_xử_lý || [];
  const desc = (j) => {
    const d = j.Dữ_liệu || {};
    const post = (F.Bài_đăng || []).find((p) => p.Mã === d.Mã_bài);
    const ware = (F.Cửa_hàng || []).find((w) => w.Mã === d.Mã_hàng);
    const tr = (F.Trao_đổi || []).find((t) => t.Mã === d.Mã_treo);
    if (j.Loại === 'trả lời') return `“${esc(d.Nội_dung)}” → ${esc(post ? post.Tiêu_đề : d.Mã_bài)}${d.Kèm && d.Kèm.Tên ? ` · kèm ${esc(d.Kèm.Tên)} ×${d.Kèm.Số_lượng || 1}` : ''}`;
    if (j.Loại === 'đăng bài') return `${esc(d.Tiêu_đề)}${d.Thưởng ? ` · thưởng ${d.Thưởng}` : ''}`;
    if (j.Loại === 'yêu cầu hàng') return `“${esc(d.Nội_dung)}”`;
    if (j.Loại === 'mua') return ware ? `${esc(ware.Tên)} · ${ware.Giá} điểm` : esc(d.Mã_hàng);
    if (j.Loại === 'treo đồ') return `${esc(d.Vật_phẩm)} ×${d.Số_lượng || 1} · muốn đổi ${esc(d.Muốn_đổi || 'tuỳ')}`;
    return esc(tr ? tr.Vật_phẩm : d.Mã_treo);
  };
  return `<p class="dlf-note">Các việc dưới đây được xử lý cùng lúc ở lần gọi AI kế tiếp (tự động sau mỗi ${ui.cfg && ui.cfg.mỗi_n_tầng != null ? ui.cfg.mỗi_n_tầng : 3} lượt chơi, hoặc bấm Xử lý nhanh). AI lỗi thì việc vẫn nằm đây; bấm Sửa để đưa nội dung về lại ô nhập.</p>
    <ul class="dlf-queue">${q.map((j) => `<li><b>${esc(JOB_LABEL[j.Loại] || j.Loại)}</b> ${desc(j)} ${j.Loại === 'trả lời' || j.Loại === 'đăng bài' ? `<button type="button" class="dlf-link" data-act="edit" data-id="${esc(j.Mã)}">Sửa</button> ` : ''}<button type="button" class="dlf-link" data-act="cancel" data-id="${esc(j.Mã)}">Huỷ</button></li>`).join('') || '<li class="dlf-empty">Không có việc chờ.</li>'}</ul>
    <button type="button" class="dlf-btn pri" data-act="quick"${ui.busy ? ' disabled' : ''}>${ui.busy ? 'Đang xử lý…' : '⚡ Xử lý nhanh'}</button>`;
}

/** Đồ đã mua / được tặng / đổi được: kho chờ nhập của thẻ (mục nguồn "Diễn_đàn") và sổ đã nhập gần đây. */
const slotG = (stat) => { const s = slotOf(stat); return s ? s.G : {}; };
const waitingItems = (stat) => pendingOf(slotG(stat)).map(({ x }) => x);
function itemsTab(stat) {
  const list = waitingItems(stat);
  const done = (slotG(stat).Sổ_đã_nhập || []).slice(0, 6);
  return `<p class="dlf-note">Đồ mua, được tặng kèm hoặc đổi được nằm ở đây. Lượt trả lời kế tiếp của chính văn sẽ cho đồ hiển hoá và ghi vào Hành trang; nếu AI quên, script tự ghi.</p>
    <ul class="dlf-queue">${list.map((x) => `<li data-t="${esc(x.Phẩm_giai || '')}"><b>${esc(x.Tên)}</b>${x.Phẩm_giai ? ` <small>${esc(x.Phẩm_giai)} · ${esc(x.Xuất_xứ || '')}</small>` : ''}<div>${esc(x.Ghi_chú || '')}</div><small>⏳ chờ hiển hoá</small></li>`).join('') || '<li class="dlf-empty">Không có đồ đang chờ.</li>'}</ul>
    ${done.length ? `<h5>Đã vào chính văn gần đây</h5><ul class="dlf-recent">${done.map((x) => `<li>✔ ${esc(x.Tên)} <small>${esc(x.Ngày || '')}</small></li>`).join('')}</ul>` : ''}`;
}

function tradeTab(F, stat) {
  const live = (F.Trao_đổi || []).filter((t) => t.Trạng_thái === 'đang treo');
  return `<div class="dlf-compose"><div class="dlf-row">${itemPicker(F, stat, 'trade')}</div><input data-f="want" maxlength="160" placeholder="Muốn đổi lấy gì">
    <button type="button" class="dlf-btn" data-act="list">Treo đổi (miễn phí)</button></div>
    <ul class="dlf-trades">${live.map((t) => `<li><b>${esc(t.Vật_phẩm)} ×${t.Số_lượng}</b> · muốn đổi ${esc(t.Muốn_đổi || 'tuỳ')} <button type="button" class="dlf-link" data-act="unlist" data-id="${esc(t.Mã)}">Gỡ</button>
      <ul>${(t.Lời_chào || []).map((o) => `<li>${esc(o.Tác_giả)} <small>${esc(o.Xuất_xứ)}</small>: ${itemLine(o.Đưa_ra)} <i>${esc(o.Lời)}</i> <button type="button" class="dlf-btn" data-act="accept" data-id="${esc(t.Mã)}" data-o="${esc(o.Mã)}">Nhận đổi</button></li>`).join('') || '<li class="dlf-empty">Chưa có lời chào đổi.</li>'}</ul></li>`).join('') || '<li class="dlf-empty">Chưa treo món nào.</li>'}</ul>`;
}

function shopTab(F, ui) {
  const e = econ(ui.cfg);
  const left = e.SHOP_EVERY - ((F.Số_lần_xử_lý || 0) % e.SHOP_EVERY);
  const wanted = new Set((F.Chờ_xử_lý || []).filter((j) => j.Loại === 'mua').map((j) => j.Dữ_liệu && j.Dữ_liệu.Mã_hàng));
  return `<p class="dlf-note">Đồ dị giới về tay sẽ hoá thành vật Đấu La tương ứng (trần Thần Vương cấp 150). Làm mới sau ${left} lần xử lý.</p>
    <div class="dlf-compose"><label>Yêu cầu nhập hàng <textarea data-f="shopreq" maxlength="600" rows="2" placeholder="Ví dụ: đan dược hệ hoả, hồn cốt tay trái, đồ hồi tinh thần lực…"></textarea></label>
      <div class="dlf-row"><button type="button" class="dlf-btn" data-act="shopreq"${ui.shopBusy ? ' disabled' : ''}>${ui.shopBusy ? 'Đang nhập hàng…' : `Nhập hàng ngay (−${e.COST_SHOP} điểm)`}</button><small>Gọi AI riêng, không đụng hàng chờ; chỉ trừ điểm khi đã bày hàng mới.</small></div></div>
    <ul class="dlf-shop">${(F.Cửa_hàng || []).filter((w) => w.Còn > 0).map((w) => `<li data-t="${esc(w.Phẩm_giai)}"><b>${esc(w.Tên)}</b> <small>${esc(w.Xuất_xứ)} · ${esc(w.Phẩm_giai)}</small>
      <p>${esc(w.Hiệu_quả)}${w.Giới_hạn ? ` · Giới hạn: ${esc(w.Giới_hạn)}` : ''}</p><span>${w.Giá} điểm · còn ${w.Còn}</span>
      <button type="button" class="dlf-btn" data-act="buy" data-id="${esc(w.Mã)}"${wanted.has(w.Mã) ? ' disabled' : ''}>${wanted.has(w.Mã) ? 'Đang chờ mua' : 'Mua'}</button></li>`).join('') || `<li class="dlf-empty">Kệ đang trống. Bày lại sau ${left} lần xử lý, hoặc gửi yêu cầu nhập hàng.</li>`}</ul>`;
}

const TONE_PRESETS = [
  'Quản trị viên nghiêm túc', 'Mod hóng hớt', 'Thiên đạo lạnh lùng',
];
function addonProfile(G, ui) {
  const t = G.Khẩu_khí || {};
  return `<h5>Khẩu khí trợ lý</h5><div class="dlf-compose"><label>Mẫu <select data-f="tone-pick"><option value="">(tự viết bên dưới)</option>${TONE_PRESETS.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>
    <label>Tự xưng <input data-f="tone-name" maxlength="40" value="${esc(t.Tên_gọi)}"></label><label>Gọi bạn là <input data-f="tone-call" maxlength="40" value="${esc(t.Cách_gọi)}"></label>
    <label>Giọng điệu <textarea data-f="tone-desc" rows="2" maxlength="200">${esc(t.Mô_tả)}</textarea></label><button type="button" class="dlf-btn" data-act="tone">Lưu khẩu khí</button></div>
    <h5>Tắt diễn đàn</h5><p class="dlf-note">Diễn đàn đang bật kèm trong chat này. Tắt sẽ xoá điểm, bài đăng và đồ chờ nhập của diễn đàn ở chat này (đồ đã vào Hành trang giữ nguyên).</p>
    <button type="button" class="dlf-btn" data-act="off">${ui.confirmOff ? 'Bấm lần nữa để tắt hẳn' : 'Tắt diễn đàn'}</button>`;
}

function profileTab(F, stat, ui) {
  const s = slotOf(stat);
  return `<div class="dlf-compose"><label>Tên diễn đàn <input data-f="fname" maxlength="60" value="${esc(F.Tên_diễn_đàn)}"></label>
    <label>ID của bạn <input data-f="fid" maxlength="40" value="${esc(F.ID)}"></label><button type="button" class="dlf-btn" data-act="profile">Lưu</button></div>
    <dl class="dlf-stats"><dt>Điểm</dt><dd>${F.Điểm || 0}</dd><dt>Được khen</dt><dd>${F.Tốt || 0}</dd><dt>Bị chê</dt><dd>${F.Xấu || 0}</dd><dt>Đã xử lý</dt><dd>${F.Số_lần_xử_lý || 0} lần</dd></dl>
    <h5>Gần đây</h5><ul class="dlf-recent">${(F.Tóm_tắt_gần || []).map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="dlf-empty">Chưa có gì.</li>'}</ul>
    ${s && s.mode === 'addon' ? addonProfile(s.G, ui) : ''}`;
}

/** Màn hình khi chat chưa có diễn đàn (thuần). */
function enableHtml(stat, ui) {
  const hero = ((stat && stat.Nhân_vật_chính) || {}).Họ_tên || '';
  return `<header class="dlf-hd" data-drag><b>${esc(GF_ID)}</b><span>chưa bật</span><button type="button" class="dlf-x" data-act="close" aria-label="Đóng">✕</button></header>
    <div class="dlf-body" data-pane="Bật">${stat ? `<p class="dlf-note">Bật diễn đàn kèm Bàn Tay Vàng và Hạt nhân hiện tại của chat này. Diễn đàn có kho đồ chờ nhập riêng; khung thông báo <b>&lt;系统&gt;</b> của diễn đàn chỉ xuất hiện khi có tin.</p>
      <div class="dlf-compose"><label>Tên diễn đàn <input data-f="fname" maxlength="60" value="${esc(GF_ID)}"></label><label>ID của bạn <input data-f="fid" maxlength="40" value="${esc(hero)}" placeholder="Bỏ trống thì dùng tên nhân vật chính"></label>
      <button type="button" class="dlf-btn pri" data-act="enable"${ui && ui.busy ? ' disabled' : ''}>Bật Diễn đàn cho chat này</button></div>`
      : '<p class="dlf-empty">Chưa có tầng AI nào mang biến Đấu La. Hãy chơi qua trang mở đầu trước.</p>'}</div>${ui && ui.msg ? `<p class="dlf-msg">${esc(ui.msg)}</p>` : ''}`;
}

function settingsTab(cfg) {
  const c = cfg || {};
  return `<div class="dlf-compose"><label>Gọi AI qua <select data-f="api"><option value="tavern"${c.api !== 'custom' ? ' selected' : ''}>API của SillyTavern / Điện thoại</option><option value="custom"${c.api === 'custom' ? ' selected' : ''}>API riêng (OpenAI-compatible)</option></select></label>
    <label>URL <input data-f="url" value="${esc(c.url || '')}" placeholder="https://…/v1"></label>
    <label>Key <input data-f="key" type="password" autocomplete="off" placeholder="${c.key ? 'Đã lưu (để trống nếu không đổi)' : 'sk-…'}"></label>
    <label>Model <input data-f="model" value="${esc(c.model || '')}"></label>
    <div class="dlf-row"><button type="button" class="dlf-btn" data-act="models">Lấy danh sách model</button><div data-slot="models" style="flex:1 1 160px;min-width:0"></div></div>
    <label>Tự xử lý sau mỗi <input data-f="every" type="number" min="0" value="${c.mỗi_n_tầng != null ? c.mỗi_n_tầng : 3}"> lượt (một lượt = bạn nhập + AI trả lời; 0 = tắt)</label>
    <button type="button" class="dlf-btn pri" data-act="save">Lưu cài đặt</button></div>`;
}

/** HTML của cửa sổ (thuần). ui = { tab, post, compose, busy, cfg }. */
function windowHtml(F, stat, ui, cfg) {
  const u = { ...(ui || {}), cfg: cfg || (ui && ui.cfg) || {} };
  const tab = TABS.includes(u.tab) ? u.tab : TABS[0];
  const body = tab === 'Bài đăng' ? postsTab(F, stat, u) : tab === 'Chờ xử lý' ? queueTab(F, u) : tab === 'Trao đổi' ? tradeTab(F, stat)
    : tab === 'Vật phẩm' ? itemsTab(stat) : tab === 'Cửa hàng' ? shopTab(F, u) : tab === 'Hồ sơ' ? profileTab(F, stat, u) : settingsTab(u.cfg);
  const n = (F.Chờ_xử_lý || []).length;
  return `<header class="dlf-hd" data-drag><b>${esc(F.Tên_diễn_đàn || GF_ID)}</b><span>${esc(F.ID)} · ${F.Điểm || 0} điểm</span><button type="button" class="dlf-x" data-act="close" aria-label="Đóng">✕</button></header>
    <nav class="dlf-tabs" role="tablist">${TABS.map((t) => `<button type="button" role="tab" data-tab="${t}" aria-selected="${t === tab}">${t}${t === 'Chờ xử lý' && n ? ` (${n})` : ''}${t === 'Vật phẩm' && waitingItems(stat).length ? ` (${waitingItems(stat).length})` : ''}</button>`).join('')}</nav>
    <div class="dlf-body" data-pane="${tab}">${body}</div>${u.msg ? `<p class="dlf-msg">${esc(u.msg)}</p>` : ''}`;
}

// ── trạng thái và DOM ──
let STAT = null;
const UI = { tab: 'Bài đăng', post: null, compose: false, busy: false, msg: '' };
const forumOf = (s) => { const x = slotOf(s); return x ? x.G.Diễn_đàn || {} : null; };
const currentStat = () => STAT;

// Chữ đang gõ ở các ô gửi đi. Cửa sổ vẽ lại sau mỗi lượt cập nhật biến và sau mỗi thao tác, nên giá trị được giữ ở đây
// (theo chat, riêng ô trả lời theo từng bài) và chỉ bỏ khi gửi thành công: AI lỗi, thao tác bị từ chối thì chữ còn nguyên.
const KEEP = ['reply', 'att', 'att-n', 'title', 'body', 'need', 'bounty', 'trade', 'trade-n', 'want', 'shopreq'];
const drafts = new Map();
const draftKey = (f) => [chatKey(), f, /^(reply|att)/.test(f) ? UI.post || '' : ''].join('|');
function keepDraft(f, value) { if (KEEP.includes(f)) drafts.set(draftKey(f), String(value == null ? '' : value)); }
function fillDrafts(panel) {
  for (const el of panel.querySelectorAll('[data-f]')) { const v = drafts.get(draftKey(el.dataset.f)); if (v !== undefined) el.value = v; }
}
/** Biến tầng mới nhất có diễn đàn (ô Bàn Tay Vàng hoặc khối bật kèm); không có thì biến tầng mới nhất (để bật); chưa có gì thì null. */
function readStat() {
  let first = null;
  try {
    if (typeof getVariables !== 'function' || typeof getLastMessageId !== 'function') return null;
    const last = Number(getLastMessageId());
    for (let id = last; Number.isFinite(id) && id >= 0 && id > last - 30; id -= 1) {
      const v = getVariables({ type: 'message', message_id: id });
      const s = v && v.stat_data;
      if (!s || typeof s !== 'object' || !Object.keys(s).length) continue;
      if (slotOf(s)) return s;
      if (!first) first = s;
    }
  } catch (_) { /* chưa có chat */ }
  return first;
}
/** Nạp biến khi cửa sổ chưa có (hoặc ép đọc lại). */
function ensureStat(force) {
  if (force || !forumOf(STAT)) { const s = readStat(); if (s || force) STAT = s; }
  return STAT;
}
/** Sau mỗi lượt cập nhật biến (def.onUpdated). */
function noteStat(stat) {
  if (!stat || typeof stat !== 'object') return;
  STAT = stat;
  render();
}

/** runAct không bao giờ ném lỗi: ngoại lệ thành { ok: false, why }. */
async function tryAct(action, payload) {
  try { return (await runAct(action, payload)) || { ok: false }; } catch (e) { return { ok: false, why: 'Lỗi: ' + ((e && e.message) || e) }; }
}
function failMsg(r) {
  const n = ((forumOf(STAT) || {}).Chờ_xử_lý || []).length;
  const why = ((r && r.why) || 'Xử lý thất bại').replace(/[.\s]+$/, '') + '.';
  return why + (n ? ` ${n} việc vẫn còn trong hàng chờ, bấm Xử lý nhanh để gửi lại.` : '');
}
bindAuto((r) => { if (r && r.stat) STAT = r.stat; if (r && !r.ok) UI.msg = 'Tự xử lý chưa xong: ' + failMsg(r); render(); });

/** Xử lý nhanh: một lần mỗi lúc. */
async function quickProcess() {
  if (UI.busy) return { ok: false, why: 'Đang xử lý' };
  UI.busy = true; render();
  try {
    const lượt = turnNow();
    const r = await tryAct('Xử lý', lượt != null ? { lượt } : {});
    if (r.stat) STAT = r.stat;
    UI.msg = r.ok ? 'Đã xử lý xong.' : failMsg(r);
    return r;
  } finally { UI.busy = false; render(); }
}

function hostDoc() { try { return (typeof W !== 'undefined' ? W : window.parent).document; } catch (_) { return null; } }
let root = null;
function render() {
  if (!root) return;
  const F = forumOf(STAT);
  root.dataset.on = F ? '1' : '0';
  const panel = root.querySelector('.dlf-panel');
  if (!panel || panel.hidden) return;
  const at = panel.ownerDocument.activeElement, typing = at && panel.contains(at) && at.dataset ? at.dataset.f : '';
  let caret = null; try { caret = typing ? [at.selectionStart, at.selectionEnd] : null; } catch (_) { /* ô số */ }
  panel.innerHTML = F ? windowHtml(F, STAT, UI, loadSettings()) : enableHtml(STAT, UI);
  fillDrafts(panel);
  const back = typing && panel.querySelector(`[data-f="${typing}"]`);
  if (back) { back.focus({ preventScroll: true }); try { if (caret && caret[0] != null) back.setSelectionRange(...caret); } catch (_) { /* ô số */ } }
}
const val = (sel) => { const el = root.querySelector(`[data-f="${sel}"]`); return el ? el.value : ''; };
async function doAct(action, payload, ...sent) { // sent: các ô đã gửi đi, chỉ xoá khi thao tác thành công
  const keys = sent.map((f) => draftKey(f)); // người chơi có thể mở bài khác trong lúc chờ
  const r = await tryAct(action, payload);
  if (r.stat) STAT = r.stat;
  if (r.ok) keys.forEach((k) => drafts.delete(k));
  UI.msg = r.ok ? '' : r.why || 'Thao tác thất bại.';
  render();
  return r;
}
async function onClick(e) {
  const b = e.target.closest('[data-act],button[data-tab]');
  if (!b || !root.contains(b)) return;
  const a = b.dataset.act;
  if (!a && b.dataset.tab) { UI.tab = b.dataset.tab; UI.post = null; UI.msg = ''; UI.confirmOff = false; render(); return; }
  const id = b.dataset.id;
  const item = (k) => { const t = val(k); return t ? { Tên: t, Số_lượng: Math.max(1, Number(val(k + '-n')) || 1) } : null; };
  if (a === 'close') { root.querySelector('.dlf-panel').hidden = true; return; }
  if (a === 'open') { UI.post = id; render(); return; }
  if (a === 'back') { UI.post = null; render(); return; }
  if (a === 'compose') { UI.compose = !UI.compose; render(); return; }
  if (a === 'quick') { quickProcess(); return; }
  if (a === 'reply') { const at = item('att'); await doAct('Thêm việc', { loại: 'trả lời', dữ_liệu: { Mã_bài: id, Nội_dung: val('reply'), ...(at ? { Kèm: at } : {}) } }, 'reply', 'att', 'att-n'); return; }
  if (a === 'post') { if ((await doAct('Thêm việc', { loại: 'đăng bài', dữ_liệu: { Tiêu_đề: val('title'), Nội_dung: val('body'), Cần: val('need'), Thưởng: Number(val('bounty')) || 0 } }, 'title', 'body', 'need', 'bounty')).ok) { UI.compose = false; render(); } return; }
  if (a === 'list') { const it = item('trade'); await doAct('Thêm việc', { loại: 'treo đồ', dữ_liệu: { Vật_phẩm: it && it.Tên, Số_lượng: it ? it.Số_lượng : 1, Muốn_đổi: val('want') } }, 'trade', 'trade-n', 'want'); return; }
  if (a === 'unlist') { await doAct('Thêm việc', { loại: 'gỡ đồ', dữ_liệu: { Mã_treo: id } }); return; }
  if (a === 'accept') { const r = await doAct('Thêm việc', { loại: 'nhận đổi', dữ_liệu: { Mã_treo: id, Mã_lời_chào: b.dataset.o } });
    if (r && r.ok) { UI.msg = `Đã nhận ${(r.names || []).join(', ')}: xem tab Vật phẩm, đồ sẽ hiển hoá trong chính văn lượt sau.`; render(); }
    return; }
  if (a === 'claim') { const r = await doAct('Nhận quà', { mã_bài: id, mã_trả_lời: b.dataset.r });
    if (r && r.ok) { UI.msg = `Đã nhận ${(r.names || []).join(', ')}: xem tab Vật phẩm, đồ sẽ hiển hoá trong chính văn lượt sau.`; render(); }
    return; }
  if (a === 'enable') {
    UI.busy = true; render();
    let r;
    try { r = await runAct('Bật', { Tên_diễn_đàn: val('fname'), ID: val('fid') }); } finally { UI.busy = false; }
    if (r && r.stat) STAT = r.stat;
    UI.msg = r && r.ok ? 'Đã bật Vạn Giới Diễn Đàn. Lượt chính văn kế tiếp trợ lý sẽ chào bạn.' : (r && r.why) || 'Bật thất bại.';
    UI.tab = 'Bài đăng'; render(); return;
  }
  if (a === 'tone') {
    const pick = val('tone-pick');
    await doAct('Đổi khẩu khí', pick ? { Thiết_lập_sẵn: pick } : { Tên_gọi: val('tone-name'), Cách_gọi: val('tone-call'), Mô_tả: val('tone-desc') });
    if (!UI.msg) { UI.msg = 'Đã lưu khẩu khí.'; render(); }
    return;
  }
  if (a === 'off') {
    if (!UI.confirmOff) { UI.confirmOff = true; render(); return; }
    UI.confirmOff = false;
    const r = await doAct('Tắt', {});
    if (r && r.ok) { UI.msg = 'Đã tắt diễn đàn trong chat này.'; render(); }
    return;
  }
  if (a === 'follow') { await doAct('Theo dõi', { mã: id, bật: b.dataset.on !== '1' }); return; }
  if (a === 'shopreq') {
    if (UI.shopBusy) return;
    const request = val('shopreq').trim();
    const key = draftKey('shopreq');
    UI.shopBusy = true; UI.msg = 'Đang gọi AI nhập hàng…'; render();
    const r = await tryAct('Nhập hàng', { Nội_dung: request });
    UI.shopBusy = false;
    if (r.stat) STAT = r.stat;
    if (r.ok && (drafts.get(key) || '').trim() === request) drafts.delete(key); // đã gõ yêu cầu khác trong lúc chờ thì giữ
    UI.msg = r.ok ? 'Cửa hàng đã bày hàng mới.' : r.why || 'Nhập hàng thất bại.';
    render();
    return;
  }
  if (a === 'buy') { const r = await doAct('Thêm việc', { loại: 'mua', dữ_liệu: { Mã_hàng: id } });
    if (r && r.ok) { UI.msg = `Đã nhận ${(r.names || []).join(', ')}: xem tab Vật phẩm, đồ sẽ hiển hoá trong chính văn lượt sau.`; render(); }
    return; }
  if (a === 'edit') {
    const F = forumOf(STAT) || {}, j = (F.Chờ_xử_lý || []).find((x) => x.Mã === id);
    if (!j) return;
    const d = j.Dữ_liệu || {}, k = d.Kèm || {};
    const r = await doAct('Huỷ việc', { mã: id });
    if (!r.ok) return;
    UI.tab = 'Bài đăng';
    if (j.Loại === 'trả lời') {
      UI.post = d.Mã_bài; keepDraft('reply', d.Nội_dung); keepDraft('att', k.Tên); keepDraft('att-n', k.Số_lượng || 1);
    } else {
      UI.post = null; UI.compose = true; keepDraft('title', d.Tiêu_đề); keepDraft('body', d.Nội_dung); keepDraft('need', d.Cần); keepDraft('bounty', d.Thưởng || 0);
    }
    render(); return;
  }
  if (a === 'cancel') { await doAct('Huỷ việc', { mã: id }); return; }
  if (a === 'profile') { await doAct('Sửa hồ sơ', { Tên_diễn_đàn: val('fname'), ID: val('fid') }); return; }
  if (a === 'models') {
    const slot = root.querySelector('[data-slot="models"]');
    if (!slot) return;
    b.disabled = true; slot.textContent = 'Đang lấy…';
    try {
      const saved = loadSettings();
      const ids = await listModels({ url: val('url') || saved.url, key: val('key') || saved.key });
      if (!ids.length) { slot.textContent = 'API không trả model nào.'; return; }
      const cur = val('model');
      slot.innerHTML = `<select data-f="model-pick" aria-label="Chọn model"><option value="">— chọn model (${ids.length}) —</option>${ids.map((m) => `<option value="${esc(m)}"${m === cur ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>`;
    } catch (err) { slot.textContent = (err && err.message) || 'Lấy danh sách model thất bại.'; } finally { b.disabled = false; }
    return;
  }
  if (a === 'save') {
    const key = val('key');
    await saveSettings({ api: val('api') === 'custom' ? 'custom' : 'tavern', url: val('url').trim(), model: val('model').trim(), mỗi_n_tầng: Math.max(0, Math.round(Number(val('every')) || 0)), ...(key ? { key } : {}) });
    UI.msg = 'Đã lưu cài đặt.'; render();
  }
}

// kéo thả + giữ trong khung nhìn thực (cách cửa sổ Tu hành làm)
const POS_KEY = 'dl-forum-pos-v1';
const FAB_KEY = 'dl-forum-fab-v1';
/** Vị trí nút nổi: chỗ đã lưu kéo vào trong khung nhìn; thiếu / hỏng thì góc trái dưới (left 14, cách đáy 96). */
function placeFab(saved, vw, vh, size) {
  const ok = saved && Number.isFinite(Number(saved.x)) && Number.isFinite(Number(saved.y)) && saved.x !== null && saved.y !== null;
  const x = ok ? Number(saved.x) : 14, y = ok ? Number(saved.y) : vh - 96 - size;
  return { x: Math.max(4, Math.min(vw - size - 4, x)), y: Math.max(4, Math.min(vh - size - 4, y)) };
}
function viewport(win) { const v = win.visualViewport; return v && v.height > 0 ? [v.width, v.height] : [win.innerWidth, win.innerHeight]; }
function clampXY(win, x, y, w, h) { const [vw, vh] = viewport(win); return [Math.max(4, Math.min(vw - w - 4, x)), Math.max(4, Math.min(vh - h - 4, y))]; }
function fit(win) {
  const panel = root.querySelector('.dlf-panel');
  if (!panel || panel.hidden) return;
  const [vw, vh] = viewport(win);
  panel.style.maxHeight = (vh - 16) + 'px'; panel.style.maxWidth = (vw - 16) + 'px';
  const r = panel.getBoundingClientRect();
  let pos = {}; try { pos = JSON.parse(win.localStorage.getItem(POS_KEY) || '{}') || {}; } catch (_) { pos = {}; }
  const [x, y] = clampXY(win, pos.x != null ? pos.x : (vw - r.width) / 2, pos.y != null ? pos.y : (vh - r.height) / 2, r.width, r.height);
  panel.style.left = x + 'px'; panel.style.top = y + 'px';
}
function drag(win, handle, el, onEnd) { // chỉ bắt đầu kéo từ phần tử [data-drag] (thanh tiêu đề)
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.target.closest('[data-drag]') || e.target.closest('button,select,input,textarea')) return;
    const r = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    const mv = (ev) => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true;
      const [x, y] = clampXY(win, r.left + dx, r.top + dy, r.width, r.height); el.style.left = x + 'px'; el.style.top = y + 'px'; };
    const up = () => { win.removeEventListener('pointermove', mv); win.removeEventListener('pointerup', up); if (moved) onEnd(el.getBoundingClientRect()); };
    win.addEventListener('pointermove', mv); win.addEventListener('pointerup', up);
  });
}
function mountWindow() {
  const doc = hostDoc();
  if (!doc || root) return;
  const old = doc.getElementById('dlf-root'); if (old) old.remove();
  const win = doc.defaultView;
  root = doc.createElement('div');
  root.id = 'dlf-root';
  root.innerHTML = `<style>${FORUM_CSS}</style><button type="button" class="dlf-fab" aria-label="Mở Vạn Giới Diễn Đàn" title="Vạn Giới Diễn Đàn">🜲</button><section class="dlf-panel" role="dialog" aria-label="Vạn Giới Diễn Đàn" hidden></section>`;
  doc.body.appendChild(root);
  const fab = root.querySelector('.dlf-fab'), panel = root.querySelector('.dlf-panel');
  const fabSaved = () => { try { return JSON.parse(win.localStorage.getItem(FAB_KEY) || 'null'); } catch (_) { return null; } };
  const putFab = (spot) => { const [vw, vh] = viewport(win); const p = placeFab(spot, vw, vh, fab.offsetWidth || 46); fab.style.left = p.x + 'px'; fab.style.top = p.y + 'px'; fab.style.bottom = 'auto'; return p; };
  putFab(fabSaved());
  let fabMoved = false;
  fab.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = fab.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    fabMoved = false;
    try { fab.setPointerCapture(e.pointerId); } catch (_) { /* cũ */ }
    const mv = (ev) => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!fabMoved && Math.hypot(dx, dy) < 6) return; fabMoved = true; ev.preventDefault(); putFab({ x: r.left + dx, y: r.top + dy }); };
    const up = () => {
      fab.removeEventListener('pointermove', mv); fab.removeEventListener('pointerup', up); fab.removeEventListener('pointercancel', up);
      if (fabMoved) { const q = fab.getBoundingClientRect(); try { win.localStorage.setItem(FAB_KEY, JSON.stringify({ x: q.left, y: q.top })); } catch (_) { /* riêng tư */ } }
    };
    fab.addEventListener('pointermove', mv); fab.addEventListener('pointerup', up); fab.addEventListener('pointercancel', up);
  });
  fab.addEventListener('click', () => { if (fabMoved) { fabMoved = false; return; } panel.hidden = !panel.hidden; if (!panel.hidden) ensureStat(true); render(); fit(win); });
  panel.addEventListener('change', (e) => { const s = e.target.closest('[data-f="model-pick"]'); if (s && s.value) { const m = root.querySelector('[data-f="model"]'); if (m) m.value = s.value; } });
  const typed = (e) => { const f = e.target && e.target.dataset && e.target.dataset.f; if (f) keepDraft(f, e.target.value); };
  panel.addEventListener('input', typed); panel.addEventListener('change', typed);
  panel.addEventListener('click', onClick);
  drag(win, panel, panel, (r) => { try { win.localStorage.setItem(POS_KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (_) { /* riêng tư */ } });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.hidden = true; });
  const onResize = () => { fit(win); putFab(fabSaved()); };
  win.addEventListener('resize', onResize);
  if (win.visualViewport) win.visualViewport.addEventListener('resize', onResize);
  window.addEventListener('pagehide', () => { try { root.remove(); } catch (_) { /* đã gỡ */ } root = null; win.removeEventListener('resize', onResize); });
  ensureStat();
  render();
}
function openWindow() { if (!root) mountWindow(); const p = root && root.querySelector('.dlf-panel'); if (p) { p.hidden = false; ensureStat(true); render(); fit(hostDoc().defaultView); } }

/** Trang thanh trạng thái (cổng mở rộng gọi). */
let hooked = false;
/** Chèn lại lời nhắc ngay trước mỗi lượt sinh (lời nhắc chèn qua script mất khi tải lại trang). */
function hookGeneration() {
  if (hooked) return;
  try {
    if (typeof eventOn !== 'function' || typeof tavern_events === 'undefined') return;
    eventOn(tavern_events.GENERATION_AFTER_COMMANDS, () => { const s = readStat(); if (s) syncInject(s); });
    hooked = true;
  } catch (_) { /* Tavern Helper cũ */ }
}
let uiStarted = false;
/** Dựng cửa sổ, nút "Diễn đàn" và các móc sự kiện (một lần; cả hai chế độ gọi). */
function startUi() {
  hookGeneration();
  try { mountWindow(); } catch (e) { console.warn('[Vạn Giới Diễn Đàn] dựng cửa sổ thất bại', e && e.message); }
  if (uiStarted) return;
  uiStarted = true;
  try { if (typeof eventOnButton === 'function') eventOnButton('Diễn đàn', () => openWindow()); } catch (_) { /* cũ */ }
  try {
    if (typeof eventOn === 'function' && typeof tavern_events !== 'undefined') {
      eventOn(tavern_events.CHAT_CHANGED, () => { STAT = null; UI.post = null; UI.msg = ''; UI.confirmOff = false; ensureStat(true); render(); });
    }
  } catch (_) { /* Tavern Helper cũ */ }
}
function page({ INFO, shared, act }) {
  bindAct(act);
  startUi();
  const ICON = 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5';
  return {
    css: '#dl-root .jp[data-sys="forum"]{--s1:#7FB2FF;--s2:#0B1222} [data-dlp-theme] .sx[data-sys="forum"]{background:#0B1222;border-color:rgba(127,178,255,.5)}',
    bar: {
      tab: INFO.Tab,
      iconPath: ICON,
      page(stat, kit) {
        STAT = stat; render();
        const G = (stat && stat.Bàn_Tay_Vàng) || {};
        const F = G.Diễn_đàn || {};
        const el = shared.frag(`<div class="jp jp-in" data-sys="forum" data-motion="${shared.motionOf(kit)}">
          ${shared.head(G, { mark: '<svg viewBox="-24 -24 48 48" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="-16" y="-13" width="32" height="22" rx="3"/><path d="M-8 9l-6 8M-9 -4h18M-9 2h11"/></svg>', stats: [{ k: 'pts', v: F.Điểm || 0, u: 'điểm', label: 'Điểm diễn đàn' }, { k: 'q', v: (F.Chờ_xử_lý || []).length, u: 'việc', label: 'Chờ xử lý' }] }, kit)}
          ${shared.lockBanner(kit && kit.floor != null ? 'Đang xem ảnh chụp lịch sử' : '')}
          <section class="jp-sec"><h5 class="jp-st">${shared.esc(F.Tên_diễn_đàn || GF_ID)} · ID ${shared.esc(F.ID || '')}</h5>
            <p>${(F.Tóm_tắt_gần || []).slice(0, 2).map((s) => shared.esc(s)).join('<br>') || 'Chưa có hoạt động.'}</p>
            <button type="button" class="jp-btn pri" data-open>Mở diễn đàn</button> <button type="button" class="jp-btn" data-quick>⚡ Xử lý nhanh</button></section>
          ${shared.tasks(G, stat)}${shared.ledger(G)}${shared.caveat()}</div>`);
        shared.bindToneEditor(el, G, kit);
        el.querySelector('[data-open]')?.addEventListener('click', () => openWindow());
        el.querySelector('[data-quick]')?.addEventListener('click', async () => { const r = await quickProcess(); if (r && !r.ok) shared.toast(el, r.why); });
        return el;
      },
      dock(stat, kit) {
        const F = (stat && stat.Bàn_Tay_Vàng && stat.Bàn_Tay_Vàng.Diễn_đàn) || {};
        const n = (F.Chờ_xử_lý || []).length;
        return shared.dockMark('forum', ICON, `${F.Điểm || 0}<small>điểm</small>`, n ? 'hot' : 'dim', n ? `${n} việc chờ xử lý` : 'Vạn Giới Diễn Đàn', kit, INFO.Tab);
      },
    },
  };
}
return { TABS, itemsAvailable, waitingItems, enableHtml, windowHtml, currentStat, keepDraft, fillDrafts, readStat, ensureStat, noteStat, quickProcess, placeFab, mountWindow, openWindow, startUi, page };
})();

// ── def.js ──
const { forumSchema, def } = (() => {
// Định nghĩa Bàn Tay Vàng "Vạn Giới Diễn Đàn" cho cổng mở rộng registerDLExt('gf', def).

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function forumSchema(z, K) {
  // trường theo loại vật phẩm (items.js): 0 / "" khi loại không dùng tới
  const kindShape = () => ({ Phân_loại: K.pick(KINDS, 'tạp vật'), Niên_hạn: K.int(0, 0, 100000000), Tầng_bậc: K.str('', 20), Phẩm_cấp: K.str('', 30), Độ_thân_hoà: K.int(0, 0, 100) });
  const item = K.pre((v) => (isObj(v) ? v : null), z.object({
    Tên: K.str('', 60), Số_lượng: K.int(1, 1, 9999), Phẩm_giai: K.pick(TIERS, 'Bạch'), Xuất_xứ: K.str('', 60),
    Hiệu_quả: K.str('', 300), Giới_hạn: K.str('', 160), ...kindShape(),
  }).nullable()).catch(null);
  const reply = z.object({
    Mã: K.str('', 16), Tác_giả: K.str('', 40), Xuất_xứ: K.str('', 60), Nội_dung: K.str('', 400), Kèm: item,
    Đánh_giá: K.pickNull(['tốt', 'xấu'], null), Của_tôi: K.bool(false), Đã_nhận: K.bool(false),
  });
  // Theo_dõi thiếu (save cũ): bài của người chơi hoặc bài họ đã trả lời coi như đang theo dõi
  const followDefault = (v) => (isObj(v) && typeof v.Theo_dõi !== 'boolean'
    ? { ...v, Theo_dõi: !!v.Của_tôi || (Array.isArray(v.Trả_lời) && v.Trả_lời.some((r) => r && r.Của_tôi)) } : v);
  const post = K.pre(followDefault, z.object({
    Mã: K.str('', 16), Tác_giả: K.str('', 40), Xuất_xứ: K.str('', 60), Tiêu_đề: K.str('', 80), Nội_dung: K.str('', 600),
    Cần: K.str('', 80), Thưởng: K.int(0, 0, 1000), Của_tôi: K.bool(false), Theo_dõi: K.bool(false), Ngày: K.str('', 40), Trả_lời: K.list(reply, LIMITS.Trả_lời),
  }));
  const offer = z.object({ Mã: K.str('', 16), Tác_giả: K.str('', 40), Xuất_xứ: K.str('', 60), Đưa_ra: item, Lời: K.str('', 200) });
  const trade = z.object({
    Mã: K.str('', 16), Vật_phẩm: K.str('', 60), Số_lượng: K.int(1, 1, 9999), Muốn_đổi: K.str('', 80),
    Lời_chào: K.list(offer, LIMITS.Lời_chào), Trạng_thái: K.pick(['đang treo', 'đã đổi', 'đã gỡ'], 'đang treo'),
  });
  const ware = z.object({
    Mã: K.str('', 16), Tên: K.str('', 60), Xuất_xứ: K.str('', 60), Phẩm_giai: K.pick(TIERS, 'Bạch'), Giá: K.int(0, 0, 99999),
    Hiệu_quả: K.str('', 300), Giới_hạn: K.str('', 160), Còn: K.int(1, 0, 99), ...kindShape(),
  });
  // vật phẩm đã mua / nhận đang chờ nhập: đúng object Hành_trang sẽ ghi (khối Chờ_nhập của thẻ không giữ trường theo loại)
  const stash = z.object({ Tên: K.str('', 60), Số_lượng: K.int(1, 1, 9999), Ghi_chú: K.str('', 480), ...kindShape() });
  const job = z.object({
    Mã: K.str('', 16), Loại: K.pick(['trả lời', 'đăng bài', 'treo đồ', 'mua', 'nhận đổi', 'gỡ đồ', 'yêu cầu hàng'], 'trả lời'),
    Dữ_liệu: K.pre((v) => (isObj(v) ? v : {}), z.record(z.string(), z.any())), Lúc: K.str('', 40),
  });
  return K.pre((v) => (isObj(v) ? v : {}), z.object({
    Tên_diễn_đàn: K.str(GF_ID, 60), ID: K.str('Khách vãng lai', 40),
    Điểm: K.int(START, 0, 999999), Tốt: K.int(0, 0, 99999), Xấu: K.int(0, 0, 99999),
    Bài_đăng: K.list(post, LIMITS.Bài_đăng), Trao_đổi: K.list(trade, LIMITS.Trao_đổi), Cửa_hàng: K.list(ware, LIMITS.Cửa_hàng),
    Chờ_xử_lý: K.list(job, LIMITS.Chờ_xử_lý), Số_lần_xử_lý: K.int(0, 0, 999999), Lượt_xử_lý: K.int(-1, -1, 9999999),
    Tóm_tắt_gần: K.strList(LIMITS.Tóm_tắt_gần, 200), Hàng_về: K.list(stash, 20),
  }));
}

function heroName(draft) {
  const d = draft || {};
  const n = d.Loại === 'Nhân vật nguyên tác' ? d.Thân_phận_nguyên_tác : d.Họ_tên;
  return typeof n === 'string' && n.trim() ? n.trim().slice(0, 40) : 'Khách vãng lai';
}

const def = {
  id: GF_ID,
  key: 'forum',
  Biển: 'Diễn Đàn',
  Tab: 'Diễn Đàn',
  Tên_mặc_định: 'Quản Lý Vạn Giới',
  Cách_gọi_mặc_định: 'Đạo hữu',
  Khẩu_hiệu: 'Một bài đăng, vạn giới hồi âm',
  Ghi_chú: 'Diễn đàn liên thông chư thiên vạn giới: nhân vật tiểu thuyết, anime, game và cả Đấu La nguyên tác đăng bài hỏi đáp, trao đổi vật phẩm. Trả lời hay được điểm, điểm dùng để đăng bài và mua đồ; đồ dị giới về tay sẽ hoá thành vật Đấu La.',
  Biết_khí_vận: false,
  Màu_sắc: ['#7FB2FF', '#0B1222'],
  Khẩu_khí_soạn_sẵn: [
    { Thiết_lập_sẵn: 'Quản trị viên nghiêm túc', Tự_xưng: 'Quản Lý Vạn Giới', Cách_gọi: 'Đạo hữu', Mô_tả: 'Giọng quản trị viên diễn đàn mực thước, nhắc nội quy, thông báo gọn gàng, không đùa cợt.' },
    { Thiết_lập_sẵn: 'Mod hóng hớt', Tự_xưng: 'Tiểu Mod', Cách_gọi: 'Bạn hiền', Mô_tả: 'Mod nhiều chuyện, thích hóng drama giữa các thế giới, hay chen bình luận vui, thả biểu cảm.' },
    { Thiết_lập_sẵn: 'Thiên đạo lạnh lùng', Tự_xưng: 'Vạn Giới Thiên Thư', Cách_gọi: 'Kẻ được chọn', Mô_tả: 'Giọng một ý chí cổ xưa vô cảm, chỉ thông báo nhân quả và giao dịch, câu ngắn, trang trọng.' },
  ],
  Trường_mở_đầu: [
    { khoá: 'Tên_diễn_đàn', nhãn: 'Tên diễn đàn', mặc_định: GF_ID, tối_đa: 60 },
    { khoá: 'ID', nhãn: 'ID diễn đàn của bạn', gợi_ý: 'Bỏ trống thì dùng tên nhân vật chính', tối_đa: 40 },
  ],
  Khối_ban_đầu(draft, _base, date, rand) {
    const own = (draft && draft.Trường_riêng && draft.Trường_riêng[GF_ID]) || {};
    const pick = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : '');
    const posts = pickSeed(typeof rand === 'function' ? rand : Math.random, 3)
      .map(({ Tương_lai, ...p }) => ({ ...p, Của_tôi: false, Ngày: date || '', Trả_lời: [] }));
    return {
      Diễn_đàn: {
        Tên_diễn_đàn: pick(own.Tên_diễn_đàn, 60) || GF_ID, ID: pick(own.ID, 40) || heroName(draft),
        Điểm: START, Tốt: 0, Xấu: 0, Bài_đăng: posts, Trao_đổi: [], Cửa_hàng: [], Chờ_xử_lý: [],
        Số_lần_xử_lý: 0, Lượt_xử_lý: -1, Tóm_tắt_gần: [], Hàng_về: [],
      },
    };
  },
  schema(z, K) {
    return z.object({ Diễn_đàn: forumSchema(z, K) });
  },
  // card đưa câu này vào <金手指提醒> ở mỗi lượt (Bàn_Tay_Vàng.Nhắc_nhở); chỉ lên tiếng khi có vật phẩm chờ nhập (người dùng 2026-12-12)
  remind(G) {
    const k = ((G && G.Chờ_nhập) || []).filter((x) => x && x.Nguồn === 'Diễn_đàn' && x.Trạng_thái === 'Chờ_nhập').length;
    if (!k) return '';
    return [...`Diễn đàn: ${k} vật phẩm chờ nhập. Lượt này BẮT BUỘC xuất <系统> (Nhập phần thưởng), ghi Hành_trang đúng object trong lời nhắc, đổi đã nhập.`].slice(0, 160).join('');
  },
  onUpdated(_G, after, before) {
    // chỉ sau câu trả lời của AI: nếu không, đồ bị nhét vào túi trước khi chính văn kịp viết
    const added = replyProcessed() ? deliverPending(after, before) : [];
    if (added.length) console.info('[Vạn Giới Diễn Đàn] chính văn chưa ghi, script đưa vào Hành_trang:', added.join(', '));
    noteStat(after);
    onRound(after);
  },
  act,
  page,
};
return { forumSchema, def };
})();

// ── addon.js ──
const { TONES, setAddonEnv, schema, addonSchema, rootSchema, guard, latestAiFloor, initialBlock, addonAct, modeNow, onVariableUpdate, startAddon } = (() => {
// Chế độ "bật kèm" (DESIGN-addon.md): diễn đàn có khối biến riêng stat_data.Vạn_Giới_Diễn_Đàn, chạy cùng bất kỳ
// Bàn Tay Vàng / Hạt nhân nào. Không vá thẻ: script tự làm những việc host mở rộng của thẻ làm cho Bàn Tay Vàng
// (registerExtSchema / gfRootSchema / guardGf / act / writeFloor trong mã ZOD), chép đúng khuôn đó.
// không đặt bí danh ("act as x"): bản ghép bỏ các dòng import nội bộ, bí danh sẽ thành tên không tồn tại

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const clone = (v) => JSON.parse(JSON.stringify(v));
const TAG = '[Vạn Giới Diễn Đàn · bật kèm]';
const TONES = def.Khẩu_khí_soạn_sẵn;

// gfKit của thẻ (cùng luật cắt chuỗi, danh sách…): mod_dien_dan_vi.py chép nguyên hàm từ mã ZOD đã dựng; test đưa vào qua setAddonEnv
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
// Phụ thuộc bên ngoài, gom một chỗ để test thay được.
const AENV = {
  z: () => (typeof z !== 'undefined' ? z : null),
  kit: KIT,
  registerMvuSchema: (s) => registerMvuSchema(s),
  eventOn: (name, fn) => (typeof eventOn === 'function' ? eventOn(name, fn) : null),
  waitMvu: () => (typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : Promise.resolve()),
  mvu: () => (typeof Mvu !== 'undefined' ? Mvu : (W().Mvu || null)),
  chat: () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; },
  getVars: (opt) => (typeof getVariables === 'function' ? getVariables(opt) : {}),
  replaceVars: (data, opt) => (typeof replaceVariables === 'function' ? replaceVariables(data, opt) : null),
  generateRaw: (o) => (typeof generateRaw === 'function' ? generateRaw(o) : Promise.reject(new Error('Không có generateRaw'))),
  random: () => Math.random(),
};
function setAddonEnv(o) { Object.assign(AENV, o); SCHEMA = null; }

let SCHEMA = null;
function schema() {
  if (SCHEMA) return SCHEMA;
  const zz = AENV.z();
  const K = AENV.kit && AENV.kit(zz);
  if (!zz || !K) throw new Error('Thiếu zod hoặc bộ công cụ cấu trúc của thẻ');
  SCHEMA = addonSchema(zz, K);
  return SCHEMA;
}

/** Cấu trúc khối stat_data.Vạn_Giới_Diễn_Đàn. */
function addonSchema(z, K) {
  const obj = (v) => (isObj(v) ? v : {});
  const t0 = TONES[0];
  const pend = z.object({
    Tên: K.str('', 60), Phẩm_giai: K.str('', 12), Phân_loại: K.str('tạp vật', 12), Số_lượng: K.int(1, 1, 9999), Nguồn: K.str('Diễn_đàn', 20), Xuất_xứ: K.str('', 60), Ghi_chú: K.str('', 480),
    Điểm_rơi: K.str('Hành_trang', 20), Ngày: K.str('', 40), Trạng_thái: K.pick(['Chờ_nhập', 'đã nhập'], 'Chờ_nhập'),
  });
  return K.pre(obj, z.object({
    Khẩu_khí: K.pre(obj, z.object({ Tên_gọi: K.str(t0.Tự_xưng, 40), Cách_gọi: K.str(t0.Cách_gọi, 40), Mô_tả: K.str(t0.Mô_tả, 200) })),
    Diễn_đàn: forumSchema(z, K),
    Chờ_nhập: K.list(pend, 20),
    Sổ_đã_nhập: K.headList(z.object({ Tên: K.str('', 60), Ngày: K.str('', 40) }), 10),
    Tin_mới: K.strList(3, 300),
  }));
}

/**
 * Cấu trúc gốc giao cho registerMvuSchema, kiểu "nhận lệnh" của thẻ: đầu ra = biến hiện tại (live) + khối riêng đã chuẩn hoá.
 * Chỉ nhận lệnh thật sự sửa khối riêng; chat chưa bật (biến hiện tại không có khối) thì không nhận gì.
 */
function rootSchema(z, sch, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = isObj(now) ? now : {};
    if (isObj(now) && !isObj(now[ROOT])) return { ...base };
    const g = isObj(input) && isObj(input[ROOT]) ? input[ROOT] : null;
    if (!g) return { ...base };
    if (isObj(now) && JSON.stringify(g) === JSON.stringify(now[ROOT])) return { ...base };
    const r = sch.safeParse(g);
    return r.success ? { ...base, [ROOT]: r.data } : { ...base };
  });
}

/** Đồ đã "đã nhập" rời kho chờ, ghi vào sổ (mới nhất ở đầu). */
function settleBook(G, today) {
  const list = Array.isArray(G.Chờ_nhập) ? G.Chờ_nhập : [];
  const done = list.filter((x) => x && x.Trạng_thái === 'đã nhập');
  if (!done.length) return;
  G.Chờ_nhập = list.filter((x) => !(x && x.Trạng_thái === 'đã nhập'));
  G.Sổ_đã_nhập = [...done.reverse().map((x) => ({ Tên: x.Tên, Ngày: x.Ngày || today || '' })), ...(G.Sổ_đã_nhập || [])].slice(0, 10);
}

/**
 * Sau mỗi lượt cập nhật biến (sửa thẳng `after`): khối bị xoá thì trả lại; sau câu trả lời AI thì chạy lưới an toàn và
 * coi như tin đã báo; đồ đã nhập vào sổ; chuẩn hoá theo cấu trúc. Trả true nếu chat đang ở chế độ bật kèm.
 */
function guard(after, before, replied) {
  if (!isObj(after)) return false;
  const had = isObj(before) && isObj(before[ROOT]);
  if (had && !isObj(after[ROOT])) {
    after[ROOT] = clone(before[ROOT]);
    console.warn(TAG, 'khối diễn đàn bị xoá trong lượt cập nhật, đã trả lại');
  }
  const s = slotOf(after);
  if (!s || s.mode !== 'addon') return false;
  const keep = clone(after[ROOT]);
  try {
    if (replied) {
      const added = deliverPending(after, before);
      if (added.length) console.info(TAG, 'chính văn chưa ghi, script đưa vào Hành_trang:', added.join(', '));
      after[ROOT].Tin_mới = [];
    }
    settleBook(after[ROOT], ((after.Thời_không || {}).Ngày_thế_giới) || '');
    const r = schema().safeParse(after[ROOT]);
    after[ROOT] = r.success ? r.data : (had ? clone(before[ROOT]) : keep);
  } catch (e) {
    after[ROOT] = keep;
    console.error(TAG, 'xử lý sau lượt cập nhật bị lỗi, khối giữ nguyên', e);
  }
  return true;
}

// ── đọc / ghi tầng ──
function readFloor(i) {
  const M = AENV.mvu();
  try { return M && typeof M.getMvuData === 'function' ? M.getMvuData({ type: 'message', message_id: i }) : AENV.getVars({ type: 'message', message_id: i }); } catch (_) { return null; }
}
/** Tầng AI mới nhất có biến Đấu La: { floor, data, stat } hoặc null. */
function latestAiFloor() {
  const list = AENV.chat();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    const v = readFloor(i);
    if (v && isObj(v.stat_data) && Object.keys(v.stat_data).length) return { floor: i, data: v, stat: v.stat_data };
  }
  return null;
}
async function writeFloor(floor, data) {
  const M = AENV.mvu();
  if (M && typeof M.replaceMvuData === 'function') return M.replaceMvuData(data, { type: 'message', message_id: floor });
  return AENV.replaceVars(data, { type: 'message', message_id: floor });
}
async function backgroundGenerate(messages, opts = {}) {
  try {
    const ph = W().__DL_PHONE__;
    if (ph && typeof ph.generate === 'function') return await ph.generate(messages, opts);
  } catch (e) { if (e && e.fromPhoneApi) throw e; }
  const out = await AENV.generateRaw({ ordered_prompts: messages, should_stream: false, ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}) });
  return { text: String(out || ''), via: 'tavern' };
}

/** Khối mới khi bấm "Bật": ba bài khởi đầu, ID = tên nhân vật chính, khẩu khí mẫu đầu tiên. */
function initialBlock(stat, payload, rand) {
  const p = payload || {};
  const hero = (stat && stat.Nhân_vật_chính) || {};
  const draft = { Họ_tên: hero.Họ_tên || '', Trường_riêng: { [GF_ID]: { Tên_diễn_đàn: p.Tên_diễn_đàn, ID: p.ID } } };
  const base = def.Khối_ban_đầu(draft, {}, ((stat && stat.Thời_không) || {}).Ngày_thế_giới || '', rand || AENV.random);
  const t = TONES[0];
  return {
    Khẩu_khí: { Tên_gọi: t.Tự_xưng, Cách_gọi: t.Cách_gọi, Mô_tả: t.Mô_tả },
    Diễn_đàn: base.Diễn_đàn, Chờ_nhập: [], Sổ_đã_nhập: [],
    Tin_mới: [`Nhân vật chính vừa được nối vào ${base.Diễn_đàn.Tên_diễn_đàn}: một bảng sáng chỉ mình họ thấy, ${base.Diễn_đàn.Điểm} điểm khởi đầu.`],
  };
}

/** Dòng tóm tắt mới xuất hiện sau thao tác = tin cần báo ở lượt chính văn kế tiếp. */
function markNews(G, beforeLines) {
  const old = new Set(beforeLines);
  const fresh = ((G.Diễn_đàn || {}).Tóm_tắt_gần || []).filter((x) => !old.has(x));
  if (fresh.length) G.Tin_mới = [...fresh, ...(G.Tin_mới || [])].slice(0, 3);
}

let writing = false;
/** Thao tác ở chế độ bật kèm: cùng act() với ô Bàn Tay Vàng, nhưng đọc / ghi khối riêng trên tầng AI mới nhất. */
async function addonAct(action, payload) {
  const hit = latestAiFloor();
  if (!hit) return { ok: false, why: 'Chưa có tầng AI nào mang biến Đấu La.' };
  if (writing) return { ok: false, why: 'Thao tác lần trước vẫn đang ghi, chờ một chút.' };
  writing = true;
  try {
    const next = clone(hit.data);
    const stat = next.stat_data;
    const s = slotOf(stat);
    const today = ((stat.Thời_không || {}).Ngày_thế_giới) || '';
    let res = { ok: true };
    if (action === 'Bật') {
      if (s) return { ok: false, why: s.mode === 'gf' ? 'Chat này đã dùng Diễn đàn làm Bàn Tay Vàng.' : 'Diễn đàn đã bật trong chat này.' };
      stat[ROOT] = initialBlock(stat, payload);
    } else if (!s || s.mode !== 'addon') {
      return { ok: false, why: 'Chat này chưa bật Vạn Giới Diễn Đàn.' };
    } else if (action === 'Tắt') {
      delete stat[ROOT];
    } else if (action === 'Đổi khẩu khí') {
      const p = payload || {};
      const t = TONES.find((x) => x.Thiết_lập_sẵn === p.Thiết_lập_sẵn);
      stat[ROOT].Khẩu_khí = t ? { Tên_gọi: t.Tự_xưng, Cách_gọi: t.Cách_gọi, Mô_tả: t.Mô_tả } : { Tên_gọi: p.Tên_gọi, Cách_gọi: p.Cách_gọi, Mô_tả: p.Mô_tả };
    } else {
      const G = stat[ROOT];
      const beforeLines = ((G.Diễn_đàn || {}).Tóm_tắt_gần || []).slice();
      const helpers = {
        stat, gfData: G, getStat: () => stat, today: () => today,
        updateGf(p) { const r = typeof p === 'function' ? p(G, stat) : p; if (isObj(r)) Object.assign(G, r); return G; },
        addPendingReward(r) { G.Chờ_nhập = [...(G.Chờ_nhập || []), { Ngày: today, Trạng_thái: 'Chờ_nhập', ...(r || {}) }]; return true; },
        backgroundGenerate, generate: backgroundGenerate, chat: AENV.chat,
      };
      const r = await act(action, payload || {}, helpers);
      if (!r || r.ok === false) return r || { ok: false, why: 'Thao tác chưa có hiệu lực.' };
      res = { ok: true, ...r };
      markNews(G, beforeLines);
    }
    if (isObj(stat[ROOT])) {
      const r = schema().safeParse(stat[ROOT]);
      if (!r.success) return { ok: false, why: 'Kết quả ghi chưa qua kiểm tra cấu trúc.' };
      stat[ROOT] = r.data;
    }
    await writeFloor(hit.floor, next);
    syncInject(stat);
    noteStat(stat);
    return { ...res, ok: true, stat, floor: hit.floor };
  } catch (e) {
    console.error(TAG, `thao tác ${action} thất bại`, e);
    return { ok: false, why: `Thao tác thất bại: ${(e && e.message) || e}` };
  } finally {
    writing = false;
  }
}

/** Chỗ diễn đàn ở tầng AI mới nhất: 'gf' | 'addon' | null. */
function modeNow() {
  const h = latestAiFloor();
  const s = slotOf(h && h.stat);
  return s ? s.mode : null;
}

/** Sau mỗi lượt cập nhật biến của MVU. */
function onVariableUpdate(vars, before) {
  const after = vars && vars.stat_data;
  if (!guard(after, before && before.stat_data, replyProcessed())) return;
  noteStat(after);
  onRound(after);
}

let started = false;
/** Gắn chế độ bật kèm: cấu trúc biến (kiểu registerExtSchema của thẻ), lượt cập nhật, thao tác, cửa sổ. */
function startAddon() {
  if (started) return;
  started = true;
  bindAddonAct(addonAct, modeNow);
  try {
    let liveVars = null;
    const sch = rootSchema(AENV.z(), schema(), () => (liveVars && liveVars.stat_data) || null);
    try { window.registerVariableSchema = undefined; } catch (_) { /* không có */ } // giữ bảng cấu trúc của mã ZOD chính
    AENV.eventOn('mag_variable_initialized', (v) => { liveVars = v; });
    AENV.eventOn('mag_command_parsed_for_zod', (v) => { liveVars = v; });
    AENV.registerMvuSchema(sch);
    AENV.eventOn('mag_variable_initialized', () => { liveVars = null; });
    AENV.eventOn('mag_command_parsed_for_zod', () => { liveVars = null; });
  } catch (e) { console.error(TAG, 'đăng ký cấu trúc biến thất bại', e); }
  Promise.resolve(AENV.waitMvu()).then(() => {
    const M = AENV.mvu();
    if (M && M.events) AENV.eventOn(M.events.VARIABLE_UPDATE_ENDED, onVariableUpdate);
  }, () => {});
  try { startUi(); } catch (e) { console.warn(TAG, 'dựng cửa sổ thất bại', e && e.message); }
}
return { TONES, setAddonEnv, schema, addonSchema, rootSchema, guard, latestAiFloor, initialBlock, addonAct, modeNow, onVariableUpdate, startAddon };
})();

// ── register.js ──
// Đăng ký với thẻ (luôn đứng cuối khi ghép).
registerDLExt('gf', def);
startAddon();
// 斗罗远程正文结束
