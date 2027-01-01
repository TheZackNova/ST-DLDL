// 斗罗远程正文 workshop.js 4.1.10
// 斗罗创意工坊卡内入口：由 创意工坊/site/entry/build.mjs 生成，源码在 entry/src、shared 和 变量系统/源码/开局/存档.js，别手改。连接 https://douluo.730107129.xyz
(() => {
'use strict';
// shared/douluo.js
const m_shared_douluo = (() => {
// 斗罗这张卡特有的规则：条目怎么分区、哪些原版部件只许替换、哪些脚本动了要醒目提示、内置扩展与气运词条名单。
// 服务器、网页、卡内入口共用这一份（术语见 创意工坊/CONTEXT.md）。

/** 卡内入口脚本的名字：作品不能替换、停用它，也不能新添同名脚本 */
const ENTRY_SCRIPT = 'Xưởng sáng tạo Đấu La';

/** 动了这些核心底座脚本，卡的变量、开局、楼层、状态栏、小手机、宗门血脉或剧情窗口可能整个坏掉：导入确认里醒目提示 */
const CORE_SCRIPTS = ['mvu', 'Đấu La ZOD', 'Mở đầu Đấu La', 'Cửa sổ cốt truyện Đấu La', 'Tầng Đấu La', 'Thanh trạng thái Đấu La', 'Điện thoại Đấu La', 'Tông môn · Huyết mạch Đấu La'];

/** 原版内置的 8 个叙事核心与保留名 */
const BUILTIN_CORES = [
  'Vạn Niên Hắc Mạc',
  'Toàn Viên Gia Hào',
  'Thần Giới Ô Nhiễm',
  'Tố Giảm Cầu Không',
  'Chư Thần Vây Xem',
  'Y Quan Tu La',
  'Chư Thiên Liệp Trường',
  'Tiền Trần Hồi Hưởng',
];
const NO_CORE = 'Không hạt nhân';
const RESERVED_CORE_NAMES = new Set([NO_CORE, ...BUILTIN_CORES]);

/** 原版内置的 6 个金手指与保留名 */
const BUILTIN_GFS = [
  'Mô Phỏng Tương Lai',
  'Thâm Lam Cộng Điểm',
  'Chư Thiên Đánh Thuê',
  'Điểm Danh Ký Tên',
  'Rút Thăm',
  'Nhóm Chat Xuyên Thời Đại',
];
const NO_GF = 'Không Bàn Tay Vàng';
const RESERVED_GF_NAMES = new Set([NO_GF, ...BUILTIN_GFS]);
const BUILTIN_GF_KEYS = new Set(['sim', 'pts', 'hero', 'sign', 'gacha', 'chat', 'none']);

/** 原版内置的 339 条气运词条名（严禁工坊扩展气运包重名覆盖） */
const BUILTIN_LUCK_LIST = [
  'Vị diện chung linh', 'Thụy thú lâm thế', 'Chúng niệm quy tông', 'Vạn kiếp bất ma', 'Cơ duyên thiên thành', 'Nghịch mệnh tranh phong', 'Hồng vận tề thiên', 'Tuyệt xứ phùng sinh', 'Thiên mệnh quy tâm', 'Võ hồn thông huyền',
  'Song hạch thiên thành', 'Hung thú chân thân', 'Thần giáng vô ngại', 'Thần khảo rủ lòng thương', 'Dĩ chiến dưỡng đạo', 'Khí đạo Thần Tượng', 'Linh đài minh kính', 'Tiên thảo thánh thể', 'Vượt hạn thừa hoàn', 'Hồn cốt duyên thâm',
  'Lĩnh vực tiên giác', 'Áp_chế_huyết_mạch', 'Đại khí vãn thành', 'Dĩ sát chứng đạo', 'Đào hoa chiếu mệnh', 'Vạn thú cộng tôn', 'Kiếp lôi đoán cốt', 'Quyền bính dư vận', 'Thần trang tự dựng', 'Nhiên huyết phần khu',
  'Danh sư dẫn đường', 'Tinh thần hải khoát', 'Cơ quan toán tận', 'Thương hải thông thần', 'Mượn thế hoá lực', 'Tiềm Ảnh vô tung', 'Hoá hình ẩn tức', 'Thú vực thiên thành', 'Thần thức đỗng vi', 'Bách độc bất xâm',
  'Trời sinh thần lực', 'Hồn kỹ tinh vi', 'Rèn thể như thép', 'Kỳ tài khí trận', 'Khéo ăn khéo nói', 'Lâm nguy không loạn', 'Đan dược lương tướng', 'Tật phong lược Ảnh', 'Nội hàm thế gia', 'Linh mâu thấu suốt',
  'Thân hoà nguyên tố', 'Muôn sao vây trăng', 'Mượn hoa cúng Phật', 'Nghịch cảnh tôi hồn', 'Linh dược tầm tung', 'Hương hỏa nối dài', 'Minh tưởng tịnh tâm', 'Liếm máu đầu đao', 'Tính toán tỉ mỉ', 'Thân khoẻ như trâu',
  'Trưởng bối ưu ái', 'Thân hoà hồn thú', 'Tay khéo lòng tỉ mỉ', 'Lần theo dấu vết', 'Nghĩa khí ngút trời', 'Thông hiểu binh pháp', 'Bách bộ xuyên dương', 'Hỏa hầu lão luyện', 'Di mạch dạ đồng', 'Khí huyết dồi dào',
  'Cứ cược là thắng', 'Phong phạm danh môn', 'Thú ngữ thông tâm', 'Thần uy liễm trần', 'Trù nghệ tuyệt đỉnh', 'Tửu lượng kinh người', 'Bách hiểu phố thị', 'Nhận biết khoáng thạch', 'Dậy sớm Tinh thần', 'Khắc tinh mù đường',
  'Mặt mày hiền lành', 'Mặc cả trả giá', 'Bút mực truyền thần', 'Tai thính mắt tinh', 'Da dày thịt béo', 'Tài lộc nhỏ hay tới', 'Thuỷ tính cực tốt', 'Huyết mạch ôn hoà', 'Băng bó nhanh gọn', 'Mèo chó thân cận',
  'Thiên Sát Cô Tinh', 'Thân thể hoàn phệ', 'Độc mạch phản phệ', 'Chúng bạn xa lánh', 'Vị diện ghét bỏ', 'Thú huyết dụ săn', 'Thần vị nứt vỡ', 'Tâm ma phệ hồn', 'Xương tàn gầy guộc', 'Vận rủi quấn thân',
  'Phễu rò hồn lực', 'Sát khí lộ ra ngoài', 'Huyết mạch bài xích', 'Tình kiếp phệ tâm', 'Tán Tài Đồng Tử', 'Thân tàn chết yểu', 'Sớm khôn sớm gãy', 'Túc địch đòi mạng', 'Nợ máu khó đền', 'Võ hồn sụp vỡ',
  'Thiên kiếp tăng gấp bội', 'Thần vẫn thiên phạt', 'Tà niệm đoạt xá', 'Tuyệt mệnh tử khế', 'Chúng nộ công địch', 'Tiên Thiên Đạo Thai', 'Tử Khí Đông Lai', 'Thái Sơ Long Tuỷ', 'Vạn Cổ Thú Tổ', 'Sáng Thế Dư Trạch',
  'Chư Giới Đạo Tiêu', 'Nhất Kiếm Phá Vạn Pháp', 'Luân Hồi Túc Tuệ', 'Nhân Quả Bất Nhiễm', 'Hỗn Độn Thần Ma Khu', 'Sinh Sinh Tạo Hoá Thể', 'Âm Dương Tạo Hoá Mạch', 'Thần Đình Chấp Luật', 'Chư Thiên Kỳ Duyên Khách', 'Vô Cấu Lưu Ly Tâm',
  'Đế Hoàng Tường Vân', 'Tinh Hải Bá Chủ Mệnh', 'Thái Hư Cổ Thần Thể', 'Kiếm Tâm Thông Minh', 'Cửu Chuyển Huyền Công Thể', 'Đan Đạo Tông Sư', 'Trận Toả Càn Khôn', 'Cổ Thú Phản Tổ', 'Sơn Hải Cộng Chủ', 'Bản Sinh Linh Bảo',
  'Thần Hoả Đúc Hồn', 'Thần Giới Tinh Xu', 'Xuyên Giới Thần Du', 'Lôi Hoả Kim Thân', 'Thiên Cơ Nhất Tuyến', 'Đấu Khải Thiên Thành', 'Hồn Linh Cộng Chủ', 'Thôn Thiên Phệ Nguyên', 'Hạo Nhiên Chính Khí', 'Thái Âm Băng Phách',
  'Đại Nhật Kim Ô Mạch', 'Quốc Sĩ Vô Song', 'Hư Không Hành Giả', 'Huyết Hải Bất Khô', 'Tinh Hạm Thống Soái', 'Âm luật nhập thánh', 'Vạn pháp quy tông nhãn', 'Khí thôn vạn dặm', 'Phúc địa động thiên chủ', 'Pháp ngôn thiên hiến',
  'Bất khuất chiến hồn', 'Thiên đoán lôi cảm', 'Thâm hải bá huyết', 'Tịnh uyên thánh mang', 'Ngự kiếm thừa phong', 'Song giáp kỳ tài', 'Ám Khí Bách Giải', 'Cổ thụ thân quyến', 'Long uy lẫm nhiên', 'Thần quan tuần thiên',
  'Thần trù bách vị', 'Tử Cực Thần Đồng', 'Huyền Ngọc Bách Độc Thủ', 'Đổ thạch thiên nhãn', 'Thái Thản cự lực mạch', 'Phượng Hoàng niết bàn huyết', 'U Minh Quỷ Ảnh Bộ', 'Tinh tướng chiêm bặc sư', 'Hồn đạo pháo thần', 'Hoàng tộc quý tộc',
  'Bách chiến túc tướng', 'Thú thần ban ấn', 'Phù lục kỳ môn', 'Băng cơ ngọc cốt', 'Cuồng chiến huyết nộ', 'Thúc đẩy linh thực', 'Hải hồn thân quyến', 'Thần niệm phân thân', 'Cổ mộ tầm u', 'Trùng đồng phá chướng',
  'Long kỵ hợp khế', 'Tinh thần đoán cốt', 'Thất tình nhập đạo', 'Hoá hủ vi kỳ', 'Hung uy chấn sát', 'Tín ngưỡng kim thân', 'Thiếu chủ Ẩn Tông', 'Lôi đình cực tốc', 'Nguyên Tố Bác Ly', 'Cơ giáp thông linh',
  'Tịch cốc thanh tu', 'Quan khí biện nhân', 'Liễm hồn giả tử', 'Hàn thử bất xâm', 'Nghĩ thái thân hoà', 'Tinh tế lãnh hàng', 'Thú triều thống ngự', 'Thoái lân hoán vũ', 'Thần vực viên đinh', 'Thần niệm chức võng',
  'Lôi âm sất trá', 'Kiếm hoàn ám tàng', 'Chuyên gia đấu giá ngầm', 'Long huyết phí mạch', 'Thanh phong vũ cốt', 'Bách thảo y tâm', 'Thiết bích thủ ngự', 'Phúc trạch đồng bào', 'Tông môn trụ thạch', 'Phá cấm linh chỉ',
  'Huyết khế cộng sinh', 'Thân hoà âm ảnh', 'Lôi đình thối mạch', 'Cổ quyển thông dịch', 'Quân đoàn vinh diệu', 'Thực thiết kỳ vị', 'Hải uyên tiềm hành', 'Thanh tâm quả dục', 'Tuyệt lộ kỳ binh', 'Đấu thiên liệp thủ',
  'Phong linh thân quyến', 'Cổ khí cộng minh', 'Hồng nhan tri kỷ', 'Bách mạch cụ thông', 'Tuần liệp thần vệ', 'Đại địa mạch động', 'Ảo vụ mê tung', 'Tay nghề thiên đoán', 'Tiên phong quân trận', 'Cao thủ Tinh Võng',
  'Ngủ đông dưỡng nguyên', 'Tay săn cừ khôi', 'Người giữ miếu thần từ', 'Gân cốt mềm dẻo', 'Tắm thuốc cố bản', 'Hàng hải lướt sóng', 'Giáp cứng hộ lưng', 'Nhanh trí khéo biến', 'Trọng hứa khinh tài', 'Khéo sửa hồn đạo',
  'Liệt huyết kháng hàn', 'Ẩn thân cỏ cây', 'Dạ dày chịu độc', 'Kín miệng như bưng', 'Khéo kết giao phu xe', 'Khổ tu không ngừng', 'Khéo nhận tuấn mã', 'Mây nhàn Thần giới', 'Linh giác tuần sơn', 'Duyên với đồng môn sư huynh',
  'Khéo giấu của riêng', 'Hơi thở dài sâu', 'Thẩm thời đo thế', 'Móng sắc phá giáp', 'Vi quang trị liệu', 'Thông hành đường quan', 'Cát tinh săn hoàn', 'Hạ bàn vững chãi', 'Ghi thù khắc cốt', 'Đãi vàng chợ phiên',
  'Thấu hiểu lòng người', 'Bước chân thoăn thoắt', 'Giấc ngủ ngọt ngào', 'Biết cỏ hái nấm', 'Giọng nói sang sảng', 'Kim chỉ vá may', 'Thạo câu cá tôm', 'Trí nhớ cực tốt', 'Nhóm lửa dựng trại', 'Có duyên với trẻ nhỏ',
  'Thạo huýt sáo', 'Lông da bóng mượt', 'Tập tính trữ thức ăn', 'Thần thị cẩn nghiêm', 'Nhặt sao biển mây', 'Thạo nấu cháo thuốc', 'Phát âm tròn vành rõ chữ', 'Tay vững thạo bắn', 'Chịu nắng kháng gió', 'Thạo tính sổ sách',
  'Răng sắc bén cứng cáp', 'Cảnh giác đêm hôm', 'Tiện đường đi nhờ', 'Sức bền công độc sinh', 'Lông mao chống rét', 'Thạo phân biệt thật giả', 'Xóm giềng hoà thuận', 'Leo trèo linh hoạt', 'Trà đạo tĩnh thần', 'Duyên lành nhỏ bé',
  'Giọng nói ấm áp', 'Kinh mạch ứ tắc', 'Tai ương theo chân', 'Thiên cơ bị che khuất', 'Huyết mạch khô kiệt', 'Thần thức phủ bụi', 'Đạo tâm tì vết', 'Nhân quả quấn thân', 'Ẩn hoạ tẩu hoả', 'Cuồng thú mất trí',
  'Khí huỷ người thương', 'Hạ giới phản phệ', 'Hàn độc nhập tuỷ', 'Ăn uống vô độ', 'Sơ hở hoá hình', 'Hương hoả đoạn tuyệt', 'Mang ngọc rước trộm', 'Cô cao rước kỵ', 'Sát nghiệp quấn tâm', 'Lãnh địa rước tai',
  'Oan hồn đòi nợ', 'Ác mộng giấc ngủ', 'Thú hạch tự huỷ', 'Thần cách tàn lụi', 'Lạc lối thời không', 'Ngũ suy giáng thân', 'Phản phệ nguyên tội', 'Thạch hoá huyết mạch', 'Hố đen nuốt thần', 'Ký túc thâm uyên',
  'Đồng hoá thâm hồng', 'Đan điền vỡ nát', 'Băng tộc thiên tàn', 'Hiến tế trăng máu', 'Thiên Ma giải thể', 'Săn thần tất sát', 'Long oán thực cốt', 'Thần khảo xoá sổ', 'Tà tháp toả hồn',
];
const BUILTIN_LUCK_NAMES = new Set(BUILTIN_LUCK_LIST);

/** 气运词条包常量与枚举（对齐 变量系统/源码/共用/气运.js） */
const LUCK_FORMAT = '斗罗气运词条包';
const RESERVED_LUCK_PACK_NAMES = new Set(['Nguyên bản', 'Tất cả']);
const LUCK_TIERS = ['Thải', 'Kim', 'Hồng', 'Tử', 'Hoàng', 'Bạch', 'Ách', 'Tuyệt'];
const LUCK_BAD_TIERS = new Set(['Ách', 'Tuyệt']);
const LUCK_CATEGORIES = ['mệnh cách', 'thể chất', 'Huyết_mạch', 'cơ duyên', 'tâm tính'];
const LUCK_TARGETS = ['thông dụng', 'Hồn Sư nhân loại', 'hồn thú', 'Thần_linh'];
const LUCK_DEADLINE_TYPES = ['Tuổi', 'Sau khi khởi đầu'];

/** 工坊武魂包常量与枚举（对齐 变量系统/源码/开局/武魂图鉴.js 与 ADR 0024） */
const SOUL_FORMAT = 'douluo-soul-pack/v1';
const SOUL_FORMAT_CN = '斗罗武魂包';
const SOUL_FORMS = ['khí võ hồn', 'thú võ hồn', 'thực vật võ hồn', 'nguyên tố võ hồn', 'bản thể võ hồn', 'thần ban võ hồn'];
const SOUL_QUALITIES = ['phế', 'bình thường', 'ưu tú', 'đỉnh cấp', 'Thần_cấp', 'siêu thần cấp'];
const SOUL_SCHOOLS = ['cường công', 'mẫn công', 'phòng ngự', 'khống chế', 'phụ trợ', 'trị liệu', 'thực phẩm', 'Tinh_thần'];
const SOUL_THEMES = ['Đấu La nguyên tác', 'Thần thoại tiên hiệp phương Đông', 'Thần thoại kỳ ảo phương Tây', 'Anime game', 'Chư thiên văn mạng', 'Vạn vật thường nhật'];
const SOUL_PRESET_ATTRS = ['Kim', 'Mộc', 'Thuỷ', 'Hỏa', 'Thổ', 'Băng', 'Phong', 'Lôi điện', 'Quang minh', 'Hắc ám', 'Thần thánh', 'Tà ác', 'Huỷ diệt', 'Sinh mệnh', 'Tử vong', 'Không gian', 'Thời gian', 'Tinh_thần', 'Sức mạnh', 'Độc'];
const SOUL_PRESET_TAGS = ['biến dị', 'Tà', 'Thuộc tính tinh thần', 'Thức tỉnh lần hai'];

const PERSON = /\s*·\s*(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)$/u;
const PERSON_INDEX = /^(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)(?:人物总览| · Tổng quan nhân vật)$/u;
const ACT = /篇·第| · Màn [0-9]+: /u;
const PLOT_INDEX = /^(斗[一二三四]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)(?: 剧情篇章| · Mục lục cốt truyện)$/u;
const PLOT_NAMES = new Set(['Mục lục cốt truyện: mở đầu', 'Mục lục cốt truyện: kết thúc', 'Hướng dẫn nguyên tác: mở đầu', 'Hướng dẫn nguyên tác: kết thúc']);
/** 世界观条目：“世界观·通用”“世界观·<部>·总纲”“世界观·<部>·<地区或势力>”，由剧情窗口按当前部和所在地自动开关 */
const WORLD = /^(?:世界观·|Thế giới quan\s*·)/u;

const CORE_ENTRY_RE = /^(\[mvu_update\])?\s*叙事核心·([^·\r\n]+)·(.+)$/u;
const GF_ENTRY_RE = /^(\[mvu_update\])?\s*金手指·([^·\r\n]+)·(.+)$/u;
const EXT_ID_RE = /^(?!\s)[^·/\r\n]{1,40}(?<!\s)$/u;

/** 解析叙事核心世界书条目名 → { id, slot, mvu } | null */
function parseCoreEntryName(name) {
  const m = CORE_ENTRY_RE.exec(String(name ?? '').trim());
  if (!m) return null;
  return { id: m[2].trim(), slot: m[3].trim(), mvu: Boolean(m[1]) };
}

/** 解析金手指世界书条目名 → { id, slot, mvu } | null */
function parseGfEntryName(name) {
  const m = GF_ENTRY_RE.exec(String(name ?? '').trim());
  if (!m) return null;
  return { id: m[2].trim(), slot: m[3].trim(), mvu: Boolean(m[1]) };
}

/** 是否为叙事核心或金手指专属命名空间的世界书条目（由开局/剧情窗口按当前聊天动态开关） */
function isManagedExtEntry(name) {
  return Boolean(parseCoreEntryName(name) || parseGfEntryName(name));
}

/** 世界书子分类：人物 / 剧情 / 世界观 / 其他 */
const CATEGORIES = ['Nhân_vật', 'Cốt truyện', '世界观', 'khác'];

function categorize(name) {
  const n = String(name ?? '');
  if (WORLD.test(n)) return '世界观';
  if (PERSON.test(n) || PERSON_INDEX.test(n)) return 'Nhân_vật';
  if (ACT.test(n) || PLOT_INDEX.test(n) || PLOT_NAMES.has(n)) return 'Cốt truyện';
  return 'khác';
}

/** 幕条目、剧情篇章索引、世界观条目以及原版叙事核心/金手指条目均由脚本自动开关：只许替换，不许停用 */
function replaceOnly(entryName) {
  const n = String(entryName ?? '');
  return ACT.test(n) || PLOT_INDEX.test(n) || WORLD.test(n) || isManagedExtEntry(n);
}

function isCoreScript(name) {
  const n = String(name ?? '');
  return CORE_SCRIPTS.includes(n) || BUILTIN_CORES.some(c => n === `Hạt Nhân Đấu La ·${c}`) || BUILTIN_GFS.some(g => n === `Bàn Tay Vàng Đấu La ·${g}`);
}
const SPOOF_CHARS = /[\s\u0000-\u001F\u007F-\u009F\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3000\uFEFF]+/gu;
const cleanProtectedName = name => String(name ?? '').replace(SPOOF_CHARS, '');

const isEntryScript = name => cleanProtectedName(name) === ENTRY_SCRIPT;

/** 主世界书里的版本戳条目：开局页装、更新世界书时靠它认版本（远程世界书）。作品不能替换、停用它，也不能新添同名条目 */
const BOOK_STAMP = 'Phiên bản worldbook Đấu La';
const isBookStamp = name => cleanProtectedName(name) === BOOK_STAMP;

/** 头像的“身份”：全名 + 变体名（变体可空）。同一身份 = 替换内置那张 */
const avatarKey = (全名, 变体) => `${String(全名 ?? '').trim()}|${String(变体 ?? '').trim()}`;

/** 存档部件、导出的存档文件共用的检查（和卡里 开局/存档.js 的 checkDraft 一致） */
const SAVE_FORMAT = 'Bản lưu khởi đầu Đấu La';
const SAVE_DRAFT_MAX = 65536;
function checkDraft(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'Bản lưu không có nội dung lập hồ sơ';
  let text;
  try {
    text = JSON.stringify(d);
  } catch {
    return 'Không đọc được nội dung bản lưu';
  }
  if (text.length > SAVE_DRAFT_MAX) return 'Bản lưu quá lớn (vượt 64KB), không giống nội dung lập hồ sơ';
  if (d.部 != null && d.部 !== '' && !/^(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)$/u.test(String(d.部))) return `“Bộ” trong bản lưu không đúng: ${String(d.部).slice(0, 12)}`;
  return null;
}

const PART_TITLE = { 'Đấu La 1': 'Đấu La Đại Lục', 'Đấu La 2': 'Tuyệt Thế Đường Môn', 'Thần giới': 'Thần Giới Truyền Thuyết', 'Anh hùng truyện': 'Đường Môn Anh Hùng Truyện', 'Đấu La 3': 'Long Vương Truyền Thuyết', 'Đấu La 4': 'Chung Cực Đấu La' };

/** 存档详情页上显示的档案摘要（只读草稿里的几个字段，不跑建档规则） */
function saveSummary(d) {
  const s = d && typeof d === 'object' ? d : {};
  const type = typeof s.Loại === 'string' ? s.Loại : 'Hồn Sư nhân loại';
  const name = String((type === 'Nhân vật nguyên tác' ? s.Thân_phận_nguyên_tác : s.Họ_tên) || '').slice(0, 40) || 'Chưa đặt tên';
  const soul = Array.isArray(s.Võ_hồn) && s.Võ_hồn[0] && typeof s.Võ_hồn[0] === 'object' ? s.Võ_hồn[0] : null;
  const beast = type === 'hồn thú' && s['hồn thú'] && s['hồn thú'].Hình_thái === 'thú thân';
  const deity = type === 'Thần_linh';
  const god = s.Thần_linh && typeof s.Thần_linh === 'object' ? s.Thần_linh : {};
  const rings = !beast && !deity && type !== 'Nhân vật nguyên tác' && soul && Array.isArray(soul.Hồn_hoàn) ? soul.Hồn_hoàn.map(r => Number(r && r.Niên_hạn) || 0).slice(0, 12) : [];
  const level = Number(s.Cấp_hồn_lực);
  const wuhunText = deity
    ? [String(god.Tên_thần || 'Chưa định thần vị').slice(0, 20), String(god.Thần_giai || 'thần cấp ba').slice(0, 8)].filter(Boolean).join(' · ')
    : (soul && soul.Tên ? `${String(soul.Tên).slice(0, 30)}（${String(soul.Phẩm_chất || '').slice(0, 6)}）` : '');
  return {
    部: PART_TITLE[s.部] ? s.部 : '',
    部名: PART_TITLE[s.部] || 'Chưa chọn bộ',
    Họ_tên: name,
    Loại: type,
    Lai_lịch: typeof s.Lai_lịch === 'string' ? s.Lai_lịch : '',
    Võ_hồn: wuhunText,
    Cấp: type === 'Nhân vật nguyên tác' || beast || deity || !Number.isFinite(level) ? null : level,
    'thú thân': beast,
    环: rings,
  };
}

/** 气运词条包摘要（列表与详情页预览用） */
function luckSummary(data) {
  const d = data && typeof data === 'object' ? data : {};
  const list = Array.isArray(d.Từ_điều) ? d.Từ_điều : [];
  const tiers = {};
  for (const t of LUCK_TIERS) tiers[t] = 0;
  for (const it of list) {
    if (it && tiers[it.Phẩm_giai] !== undefined) tiers[it.Phẩm_giai]++;
  }
  return {
    Tên_gói: String(d.Tên_gói ?? '').slice(0, 24) || '未命名气运包',
    count: list.length,
    tiers,
    preview: list.slice(0, 8).map(it => ({
      Tên: String(it?.Tên ?? ''),
      Phẩm_giai: String(it?.Phẩm_giai ?? 'Bạch'),
      Phân_loại: String(it?.Phân_loại ?? 'mệnh cách'),
      Giới_thiệu: String(it?.Giới_thiệu ?? ''),
    })),
  };
}

/** 工坊武魂包摘要（列表与详情页预览用） */
function soulSummary(data) {
  const d = data && typeof data === 'object' ? data : {};
  const list = Array.isArray(d.Võ_hồn) ? d.Võ_hồn : [];
  const qualities = {};
  for (const q of SOUL_QUALITIES) qualities[q] = 0;
  for (const it of list) {
    if (it && qualities[it.Phẩm_chất] !== undefined) qualities[it.Phẩm_chất]++;
  }
  return {
    Tên_gói: String(d.Tên_gói ?? '').slice(0, 24) || '未命名武魂包',
    count: list.length,
    qualities,
    preview: list.slice(0, 8).map(it => ({
      Tên: String(it?.Tên ?? ''),
      Hình_thái: String(it?.Hình_thái ?? 'khí võ hồn'),
      Phẩm_chất: String(it?.Phẩm_chất ?? 'bình thường'),
      Hệ: String(it?.Hệ ?? 'cường công'),
      题材: String(it?.题材 ?? 'Vạn vật thường nhật'),
      Thuộc_tính: Array.isArray(it?.Thuộc_tính)
        ? it.Thuộc_tính.slice(0, 4).map(a => ({ Tên: String(a?.Tên ?? ''), Cực_trí: Boolean(a?.Cực_trí) })).filter(a => a.Tên)
        : [],
      Giới_thiệu: String(it?.Giới_thiệu ?? '').slice(0, 90),
    })),
  };
}
return { ENTRY_SCRIPT, CORE_SCRIPTS, BUILTIN_CORES, NO_CORE, RESERVED_CORE_NAMES, BUILTIN_GFS, NO_GF, RESERVED_GF_NAMES, BUILTIN_GF_KEYS, BUILTIN_LUCK_LIST, BUILTIN_LUCK_NAMES, LUCK_FORMAT, RESERVED_LUCK_PACK_NAMES, LUCK_TIERS, LUCK_BAD_TIERS, LUCK_CATEGORIES, LUCK_TARGETS, LUCK_DEADLINE_TYPES, SOUL_FORMAT, SOUL_FORMAT_CN, SOUL_FORMS, SOUL_QUALITIES, SOUL_SCHOOLS, SOUL_THEMES, SOUL_PRESET_ATTRS, SOUL_PRESET_TAGS, EXT_ID_RE, parseCoreEntryName, parseGfEntryName, isManagedExtEntry, CATEGORIES, categorize, replaceOnly, isCoreScript, isEntryScript, BOOK_STAMP, isBookStamp, avatarKey, SAVE_FORMAT, SAVE_DRAFT_MAX, checkDraft, PART_TITLE, saveSummary, luckSummary, soulSummary };
})();

// shared/parts.js
const m_shared_parts = (() => {
// 部件的统一格式：条目用酒馆助手的 WorldbookEntry（去掉 uid），正则用 TavernRegex，
// 脚本用 Script；头像是 { 全名, 变体, 图 }（图 = WebP 文件的 sha256，图片另存），
// 存档是 { 名, 草稿 }；气运词条包是 { 包名, 词条: [LuckItem, ...] }。
// 服务器、网页和卡内入口共用这一份代码，保证三边对同一个部件算出同样的哈希。
const {
  BUILTIN_LUCK_NAMES,
  LUCK_BAD_TIERS,
  LUCK_CATEGORIES,
  LUCK_DEADLINE_TYPES,
  LUCK_TARGETS,
  LUCK_TIERS,
  RESERVED_LUCK_PACK_NAMES,
  SOUL_FORMS,
  SOUL_QUALITIES,
  SOUL_SCHOOLS,
  checkDraft,
} = m_shared_douluo;
const LOGIC = ['and_any', 'not_all', 'not_any', 'and_all'];
const POSITION = [
  'before_character_definition',
  'after_character_definition',
  'before_author_note',
  'after_author_note',
  'at_depth',
  'before_example_messages',
  'after_example_messages',
  'outlet',
];
const ROLE = ['system', 'user', 'assistant'];
const KINDS = ['entry', 'regex', 'script', 'avatar', 'save', 'luck', 'soul'];
const OPS = ['add', 'replace', 'disable'];
/** 每类部件允许的装法：头像只有新添、替换（由全名和变体自动定）；存档、气运词条包和工坊武魂包只有新添 */
const KIND_OPS = { entry: OPS, regex: OPS, script: OPS, avatar: ['add', 'replace'], save: ['add'], luck: ['add'], soul: ['add'] };

const LIMITS = {
  name: 200,
  keys: 500,
  entryContent: 10_000_000,
  regexFind: 200_000,
  regexReplace: 20_000_000,
  scriptContent: 100_000_000,
  scriptData: 10_000_000,
  luckItems: 100,
  soulItems: 500,
  soulIntro: 500_000,
};

class PartError extends Error {}

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const charLen = s => [...String(s ?? '')].length;

function int(v, min, max, fallback) {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

const positiveOrNull = v => {
  const n = int(v, 0, 1_000_000, 0);
  return n > 0 ? n : null;
};

function text(v, max, what) {
  const s = v == null ? '' : typeof v === 'string' ? v : String(v);
  if (s.length > max) throw new PartError(`${what}quá dài (${s.length} ký tự, tối đa ${max}）`);
  return s;
}

/** 标题、名字这类单行文字：去掉控制字符和方向控制符，压成一行 */
function oneLine(v, max) {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** 严格按字数校验单行文字（去控制符，不静默截断，超长或为空直接报错） */
function cleanBoundedLine(v, min, max, what) {
  if (typeof v !== 'string' && typeof v !== 'number') {
    if (min > 0) throw new PartError(`${what}不能为空`);
    return '';
  }
  const s = String(v)
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const len = __luckLen(s);
  if (len < min) throw new PartError(`${what}不能为空`);
  if (len > max) throw new PartError(`${what}quá dài (${len} ký tự, tối đa ${max} 字）`);
  return s;
}

/**
 * 和酒馆 world-info.js 的 parseRegexFromString 一样判断「/…/flags」写法的关键词。
 * 酒馆助手读条目时会把这种关键词变成 RegExp；这里统一转回字符串，两边才能对上。
 */
function parseRegexKey(input) {
  const match = input.match(/^\/([\w\W]+?)\/([gimsuy]*)$/);
  if (!match) return null;
  let [, pattern, flags] = match;
  if (pattern.match(/(^|[^\\])\//)) return null;
  pattern = pattern.replace('\\/', '/');
  try {
    return new RegExp(pattern, flags);
  } catch {
    return null;
  }
}

const keyList = v =>
  (Array.isArray(v) ? v : [])
    .map(k => {
      if (k instanceof RegExp) return String(k);
      const s = String(k ?? '');
      const re = parseRegexKey(s);
      return re ? String(re) : s;
    })
    .filter(k => k.trim())
    .slice(0, LIMITS.keys);

/**
 * 酒馆助手 4.11.3 在条目上额外保留的酒馆原生字段（它源码里的 _default_implicit_keys），
 * 读出来时带着，写回去时也认。带上它们，作者设的分组、全词匹配等高级设置才不会丢。
 */
const ENTRY_EXTRA_DEFAULTS = {
  addMemo: true,
  matchPersonaDescription: false,
  matchCharacterDescription: false,
  matchCharacterPersonality: false,
  matchCharacterDepthPrompt: false,
  matchScenario: false,
  matchCreatorNotes: false,
  group: '',
  groupOverride: false,
  groupWeight: 100,
  caseSensitive: null,
  matchWholeWords: null,
  useGroupScoring: null,
  automationId: '',
  ignoreBudget: false,
  outletName: '',
  triggers: [],
  characterFilter: { isExclude: false, names: [], tags: [] },
};

const strList = (v, max) => (Array.isArray(v) ? v : []).map(x => String(x ?? '')).filter(Boolean).slice(0, max);

function normalizeExtras(e) {
  const out = {};
  for (const [k, d] of Object.entries(ENTRY_EXTRA_DEFAULTS)) {
    const v = e[k];
    if (k === 'characterFilter') {
      const cf = isObj(v) ? v : {};
      out[k] = { isExclude: !!cf.isExclude, names: strList(cf.names, 200), tags: strList(cf.tags, 200) };
    } else if (k === 'triggers') {
      out[k] = strList(v, 20);
    } else if (k === 'groupWeight') {
      out[k] = int(v, 0, 1_000_000, d);
    } else if (typeof d === 'string') {
      out[k] = v == null ? d : String(v).slice(0, 1000);
    } else if (d === null) {
      out[k] = v === true ? true : v === false ? false : null;
    } else {
      out[k] = v == null ? d : !!v;
    }
  }
  return out;
}

/**
 * 条目里用到了哪些非默认的高级设置（上传页提示用）。
 * 三态开关（区分大小写、全词匹配、分组评分）只有明确打开才算：酒馆导出时常把它们写成 false。
 */
function advancedSettingsUsed(entry) {
  return Object.entries(ENTRY_EXTRA_DEFAULTS)
    .filter(([k, d]) => {
      if (k === 'addMemo') return false;
      if (d === null) return entry[k] === true;
      return stableStringify(entry[k]) !== stableStringify(d);
    })
    .map(([k]) => k);
}

function normalizeEntry(e) {
  if (!isObj(e)) throw new PartError('Định dạng entry không đúng');
  const s = isObj(e.strategy) ? e.strategy : {};
  const second = isObj(s.keys_secondary) ? s.keys_secondary : {};
  const p = isObj(e.position) ? e.position : {};
  const r = isObj(e.recursion) ? e.recursion : {};
  const f = isObj(e.effect) ? e.effect : {};
  const content = text(e.content, LIMITS.entryContent, 'Nội dung entry');
  return {
    ...normalizeExtras(e),
    name: oneLine(e.name, LIMITS.name) || oneLine(content, 24) || 'Entry chưa đặt tên',
    enabled: e.enabled !== false,
    strategy: {
      type: ['constant', 'selective', 'vectorized'].includes(s.type) ? s.type : 'selective',
      keys: keyList(s.keys),
      keys_secondary: { logic: LOGIC.includes(second.logic) ? second.logic : 'and_any', keys: keyList(second.keys) },
      scan_depth: s.scan_depth == null || s.scan_depth === 'same_as_global' ? 'same_as_global' : int(s.scan_depth, 0, 1000, 'same_as_global'),
    },
    position: {
      type: POSITION.includes(p.type) ? p.type : 'before_character_definition',
      role: ROLE.includes(p.role) ? p.role : 'system',
      depth: int(p.depth, 0, 10_000, 4),
      order: int(p.order, -1_000_000, 1_000_000, 100),
    },
    content,
    probability: int(e.probability, 0, 100, 100),
    recursion: {
      prevent_incoming: !!r.prevent_incoming,
      prevent_outgoing: !!r.prevent_outgoing,
      delay_until: r.delay_until == null || r.delay_until === false ? null : int(r.delay_until, 1, 100, 1),
    },
    effect: { sticky: positiveOrNull(f.sticky), cooldown: positiveOrNull(f.cooldown), delay: positiveOrNull(f.delay) },
  };
}

function normalizeRegex(r) {
  if (!isObj(r)) throw new PartError('Định dạng regex không đúng');
  const src = isObj(r.source) ? r.source : { ai_output: true };
  // destination 直接对应酒馆的「仅格式显示」「仅格式提示词」两个开关，都不勾 = 两边都生效
  const dst = isObj(r.destination) ? r.destination : { display: false, prompt: false };
  const depth = v => (v == null || v === '' ? null : int(v, -1, 1_000_000, null));
  return {
    id: typeof r.id === 'string' && r.id.trim() ? oneLine(r.id, 100) : null,
    script_name: oneLine(r.script_name, LIMITS.name) || 'Regex chưa đặt tên',
    enabled: r.enabled !== false,
    find_regex: text(r.find_regex, LIMITS.regexFind, 'Regex tìm kiếm'),
    replace_string: text(r.replace_string, LIMITS.regexReplace, 'Nội dung thay thế'),
    trim_strings: (Array.isArray(r.trim_strings) ? r.trim_strings : []).map(String).filter(Boolean).slice(0, 100),
    source: {
      user_input: !!src.user_input,
      ai_output: !!src.ai_output,
      slash_command: !!src.slash_command,
      world_info: !!src.world_info,
      reasoning: !!src.reasoning,
    },
    destination: { display: !!dst.display, prompt: !!dst.prompt },
    run_on_edit: !!r.run_on_edit,
    min_depth: depth(r.min_depth),
    max_depth: depth(r.max_depth),
  };
}

function normalizeScript(s) {
  if (!isObj(s)) throw new PartError('Định dạng script không đúng');
  const button = isObj(s.button) ? s.button : {};
  const data = isObj(s.data) ? s.data : {};
  if (JSON.stringify(data).length > LIMITS.scriptData) throw new PartError('Dữ liệu đi kèm script quá lớn');
  return {
    type: 'script',
    enabled: s.enabled !== false,
    name: oneLine(s.name, LIMITS.name) || 'Script chưa đặt tên',
    id: typeof s.id === 'string' && s.id.trim() ? oneLine(s.id, 100) : null,
    content: text(s.content, LIMITS.scriptContent, 'Nội dung script'),
    info: text(s.info, 50_000, 'Mô tả script'),
    button: {
      enabled: button.enabled !== false,
      buttons: (Array.isArray(button.buttons) ? button.buttons : [])
        .filter(isObj)
        .map(b => ({ name: oneLine(b.name, 100), visible: b.visible !== false }))
        .filter(b => b.name)
        .slice(0, 50),
    },
    data,
    export_with: { data: s.export_with?.data !== false, button: s.export_with?.button !== false },
  };
}

function normalizeAvatar(a) {
  if (!isObj(a)) throw new PartError('Định dạng avatar không đúng');
  const 全名 = oneLine(a.全名, 40);
  if (!全名) throw new PartError('Avatar phải ghi họ tên đầy đủ của nhân vật');
  const 图 = String(a.图 ?? '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(图)) throw new PartError(`“${全名}”: ảnh chưa tải lên được`);
  return { 全名, 'Biến thể': oneLine(a['Biến thể'] ?? a[String.fromCharCode(0x53d8, 0x4f53)], 20), 图 };
}

function normalizeSave(s) {
  if (!isObj(s)) throw new PartError('Định dạng bản lưu không đúng');
  const bad = checkDraft(s.草稿);
  if (bad) throw new PartError(bad);
  return { 名: oneLine(s.名, 40) || 'Bản lưu chưa đặt tên', 草稿: JSON.parse(JSON.stringify(s.草稿)) };
}

const __luckLen = (s) => { const t = [...String(s == null ? '' : s)]; return t.some((c) => c.charCodeAt(0) > 0x2e7f) ? t.length : Math.ceil(t.length / 5); };
function cleanLuckWord(v, what) {
  if (typeof v !== 'string') throw new PartError(`${what}必须是文字`);
  const cleaned = v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  if (!cleaned) throw new PartError(`${what}不能为空`);
  if (/[\s/]/u.test(cleaned.split(' ').join(''))) throw new PartError(`${what}「${cleaned}」不能包含空格或斜杠“/”`);
  const len = __luckLen(cleaned);
  if (len > 8) throw new PartError(`${what}「${cleaned}」超过 8 个字了（当前 ${len} 字）`);
  return cleaned;
}

const isEmptySlot = v => {
  if (v == null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (isObj(v)) {
    const vals = Object.values(v);
    return vals.length === 0 || vals.every(x => x == null || (typeof x === 'string' && x.trim() === '') || (Array.isArray(x) && x.length === 0));
  }
  return false;
};

function normalizeLuckItem(raw, idx = 0) {
  const where = `第 ${idx + 1} 条气运词条`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const Tên = cleanLuckWord(raw.Tên, `${where}的名称`);
  const label = `气运词条「${Tên}」`;
  if (BUILTIN_LUCK_NAMES.has(Tên)) {
    throw new PartError(`${label}与斗罗原版内置的 ${BUILTIN_LUCK_NAMES.size} 条气运词条重名，请换一个名字`);
  }
  const Phẩm_giai = String(raw.Phẩm_giai ?? '').trim().replace(/[阶色]$/u, '');
  if (!LUCK_TIERS.includes(Phẩm_giai)) {
    throw new PartError(`${label}的品阶「${String(raw.Phẩm_giai ?? '').trim() || '空'}」不对，只能是：${LUCK_TIERS.join('、')}`);
  }
  const isBad = LUCK_BAD_TIERS.has(Phẩm_giai);
  const isJue = Phẩm_giai === 'Tuyệt';
  const isCai = Phẩm_giai === 'Thải';

  const Phân_loại = String(raw.Phân_loại ?? '').trim();
  if (!LUCK_CATEGORIES.includes(Phân_loại)) {
    throw new PartError(`${label}的类别「${Phân_loại || '空'}」不对，只能是：${LUCK_CATEGORIES.join('、')}`);
  }

  let rawTargets = [];
  if (Array.isArray(raw.Áp_dụng)) rawTargets = raw.Áp_dụng;
  else if (typeof raw.Áp_dụng === 'string' && raw.Áp_dụng.trim()) rawTargets = raw.Áp_dụng.split(/[,，、]/u).map(s => s.trim()).filter(Boolean);
  if (!rawTargets.length) {
    throw new PartError(`${label}必须填写非空的「适用」数组（可选：${LUCK_TARGETS.join('、')}）`);
  }
  const Áp_dụng = [];
  for (const t of rawTargets) {
    const s = String(t ?? '').trim();
    if (!LUCK_TARGETS.includes(s)) {
      throw new PartError(`${label}的适用对象「${s}」不对，只能是：${LUCK_TARGETS.join('、')}`);
    }
    if (!Áp_dụng.includes(s)) Áp_dụng.push(s);
  }

  const Giới_thiệu = cleanBoundedLine(raw.Giới_thiệu ?? raw[String.fromCharCode(0x7b80, 0x4ecb)], 1, 28, `${label}的简介`);
  const Hiệu_quả = cleanBoundedLine(raw.Hiệu_quả, 1, 80, `${label}的效果`);

  let Cái_giá = null;
  if (raw.Cái_giá != null && String(raw.Cái_giá).trim() !== '') {
    Cái_giá = cleanBoundedLine(raw.Cái_giá, 1, 60, `${label}的代价`);
  } else if (isBad) {
    throw new PartError(`${label}是${Phẩm_giai}阶负面词条，必须填写「代价」（1～60 字）`);
  }

  let Tấn_giai = null;
  if (!isEmptySlot(raw.Tấn_giai)) {
    if (isCai || isBad) {
      throw new PartError(`${label}是${Phẩm_giai}阶词条，不能设置「晋阶」（请填 null）`);
    }
    if (!isObj(raw.Tấn_giai)) throw new PartError(`${label}的「晋阶」必须是对象或 null`);
    const Điều_kiện = cleanBoundedLine(raw.Tấn_giai.Điều_kiện, 1, 40, `${label}的晋阶条件`);
    let Tên_sau_tấn_giai = null;
    if (raw.Tấn_giai.Tên_sau_tấn_giai != null && String(raw.Tấn_giai.Tên_sau_tấn_giai).trim() !== '') {
      Tên_sau_tấn_giai = cleanLuckWord(String(raw.Tấn_giai.Tên_sau_tấn_giai), `${label}的晋阶后名称`);
    }
    const Hiệu_quả_sau_tấn_giai = cleanBoundedLine(raw.Tấn_giai.Hiệu_quả_sau_tấn_giai, 1, 80, `${label}的晋阶后效果`);
    Tấn_giai = { Điều_kiện, Tên_sau_tấn_giai, Hiệu_quả_sau_tấn_giai };
  }

  let Hoá_giải = null;
  if (isBad) {
    if (isEmptySlot(raw.Hoá_giải) || !isObj(raw.Hoá_giải)) throw new PartError(`${label}是${Phẩm_giai}阶词条，必须填写「化解: { 条件 }」`);
    Hoá_giải = { Điều_kiện: cleanBoundedLine(raw.Hoá_giải.Điều_kiện, 1, 40, `${label}的化解条件`) };
  } else if (!isEmptySlot(raw.Hoá_giải)) {
    throw new PartError(`${label}是正面词条，不能设置「化解」（请填 null）`);
  }

  let Tử_kiếp = null;
  if (isJue) {
    if (isEmptySlot(raw.Tử_kiếp) || !isObj(raw.Tử_kiếp)) throw new PartError(`${label}是绝阶词条，必须填写完整的「死劫」对象`);
    const Điều_kiện = cleanBoundedLine(raw.Tử_kiếp.Điều_kiện, 1, 40, `${label}的死劫条件`);
    if (!Array.isArray(raw.Tử_kiếp.Cảnh_báo) || raw.Tử_kiếp.Cảnh_báo.length !== 3) {
      throw new PartError(`${label}的「死劫.预警」必须是恰好 3 段文字的数组：[未显, 将至, 临头]`);
    }
    const Cảnh_báo = [
      cleanBoundedLine(raw.Tử_kiếp.Cảnh_báo[0], 1, 40, `${label}的死劫预警[0]（未显）`),
      cleanBoundedLine(raw.Tử_kiếp.Cảnh_báo[1], 1, 40, `${label}的死劫预警[1]（将至）`),
      cleanBoundedLine(raw.Tử_kiếp.Cảnh_báo[2], 1, 40, `${label}的死劫预警[2]（临头）`),
    ];
    let Quy_tắc_kỳ_hạn = null;
    if (!isEmptySlot(raw.Tử_kiếp.Quy_tắc_kỳ_hạn)) {
      if (!isObj(raw.Tử_kiếp.Quy_tắc_kỳ_hạn)) throw new PartError(`${label}的「死劫.期限规则」必须是对象或 null`);
      const Loại = String(raw.Tử_kiếp.Quy_tắc_kỳ_hạn.Loại ?? '').trim();
      if (!LUCK_DEADLINE_TYPES.includes(Loại)) {
        throw new PartError(`${label}的「死劫.期限规则.类型」只能是“年龄”或“开局后”`);
      }
      const Giá_trị = Number(raw.Tử_kiếp.Quy_tắc_kỳ_hạn.Giá_trị);
      if (!Number.isInteger(Giá_trị) || Giá_trị < 1 || Giá_trị > 100_000) {
        throw new PartError(`${label}的「死劫.期限规则.值」必须是正整数`);
      }
      Quy_tắc_kỳ_hạn = { Loại, Giá_trị };
    }
    Tử_kiếp = { Điều_kiện, Cảnh_báo, Quy_tắc_kỳ_hạn };
  } else if (!isEmptySlot(raw.Tử_kiếp)) {
    throw new PartError(`${label}不是绝阶词条，不能设置「死劫」（请填 null）`);
  }

  if (raw.Loại_trừ != null && raw.Loại_trừ !== '' && !Array.isArray(raw.Loại_trừ)) {
    throw new PartError(`${label}的「互斥」必须是字符串数组`);
  }
  const rawMutex = Array.isArray(raw.Loại_trừ) ? raw.Loại_trừ : [];
  if (rawMutex.length > 8) throw new PartError(`${label}的「互斥」词条最多填 8 项`);
  const Loại_trừ = [];
  for (const m of rawMutex) {
    if (m == null || String(m).trim() === '') continue;
    const w = cleanLuckWord(String(m), `${label}的互斥词条名`);
    if (w !== Tên && !Loại_trừ.includes(w)) Loại_trừ.push(w);
  }

  const Phong_vị = raw.Phong_vị == null || String(raw.Phong_vị).trim() === '' ? '' : cleanBoundedLine(raw.Phong_vị, 0, 40, `${label}的风味`);

  return { Tên, Phẩm_giai, Phân_loại, Áp_dụng, Giới_thiệu, Hiệu_quả, Cái_giá, Tấn_giai, Hoá_giải, Tử_kiếp, Loại_trừ, Phong_vị };
}

function normalizeLuck(raw) {
  if (!isObj(raw)) throw new PartError('气运词条包格式不对');
  const Tên_gói = cleanBoundedLine(raw.Tên_gói ?? raw.名, 1, 24, '气运词条包的「包名」');
  if (RESERVED_LUCK_PACK_NAMES.has(Tên_gói)) {
    throw new PartError(`Tên gói khí vận “${Tên_gói}” là tên dành riêng của hệ thống, hãy đổi tên khác`);
  }
  if (!Array.isArray(raw.Từ_điều) || !raw.Từ_điều.length) {
    throw new PartError(`气运词条包「${Tên_gói}」里至少要有 1 条词条`);
  }
  if (raw.Từ_điều.length > LIMITS.luckItems) {
    throw new PartError(`气运词条包「${Tên_gói}」最多放 ${LIMITS.luckItems} 条词条（当前 ${raw.Từ_điều.length} mục)`);
  }
  const seen = new Set();
  const Từ_điều = raw.Từ_điều.map((item, i) => {
    const norm = normalizeLuckItem(item, i);
    if (seen.has(norm.Tên)) {
      throw new PartError(`气运词条包「${Tên_gói}」里「${norm.Tên}」重复出现了两次`);
    }
    seen.add(norm.Tên);
    return norm;
  });
  return { Tên_gói, Từ_điều };
}

const SOUL_FORM_ALIAS = { 器: 'khí võ hồn', 兽: 'thú võ hồn', 植物: 'thực vật võ hồn', 草木: 'thực vật võ hồn', 'nguyên tố': 'nguyên tố võ hồn', 'Bản thể': 'bản thể võ hồn', 'thần ban': 'thần ban võ hồn' };
const SOUL_QUAL_ALIAS = { 'Phế võ hồn': 'phế', 'bình thường': 'bình thường', 良好: 'ưu tú', 顶尖: 'đỉnh cấp', 顶级武魂: 'đỉnh cấp', thần: 'Thần_cấp', 神品: 'Thần_cấp', 'siêu thần': 'siêu thần cấp', 超神品: 'siêu thần cấp' };

function normalizeSoulItem(raw, idx = 0) {
  const where = `第 ${idx + 1} Võ hồn`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const Tên = cleanBoundedLine(raw.Tên, 1, 24, `${where}的名称`);
  if (Tên.includes('/')) throw new PartError(`武魂「${Tên}」的名称不能包含斜杠“/”`);
  const label = `武魂「${Tên}」`;

  const fRaw = String(raw.Hình_thái ?? '').trim();
  const Hình_thái = SOUL_FORMS.includes(fRaw) ? fRaw : SOUL_FORM_ALIAS[fRaw];
  if (!Hình_thái) {
    throw new PartError(`${label}的形态「${fRaw || '空'}」不对，只能是：${SOUL_FORMS.join('、')}`);
  }

  const qRaw = String(raw.Phẩm_chất ?? '').trim();
  const Phẩm_chất = SOUL_QUALITIES.includes(qRaw) ? qRaw : SOUL_QUAL_ALIAS[qRaw];
  if (!Phẩm_chất) {
    throw new PartError(`${label}的品质「${qRaw || '空'}」不对，只能是：${SOUL_QUALITIES.join('、')}`);
  }

  const sRaw = String(raw.Hệ ?? '').trim().replace(/系$/u, '');
  if (!SOUL_SCHOOLS.includes(sRaw)) {
    throw new PartError(`${label}的系别「${raw.Hệ || '空'}」不对，只能是：${SOUL_SCHOOLS.join('、')}`);
  }
  const Hệ = sRaw;

  const 题材 =
    raw.题材 == null || String(raw.题材).trim() === ''
      ? 'Vạn vật thường nhật'
      : cleanBoundedLine(raw.题材, 1, 16, `${label}的题材`);

  let rawAttrs = [];
  if (Array.isArray(raw.Thuộc_tính)) rawAttrs = raw.Thuộc_tính;
  else if (typeof raw.Thuộc_tính === 'string' && raw.Thuộc_tính.trim()) rawAttrs = raw.Thuộc_tính.split(/[,，、]/u);
  else if (raw.Thuộc_tính != null && raw.Thuộc_tính !== '') throw new PartError(`${label}的「属性」必须是数组或逗号分隔文字`);
  if (rawAttrs.length > 12) throw new PartError(`${label}的属性最多填 12 项`);
  const Thuộc_tính = [];
  const seenAttr = new Set();
  for (const a of rawAttrs) {
    let aName = '';
    let ext = false;
    if (typeof a === 'string') {
      const t = a.trim();
      if (!t) continue;
      ext = t.endsWith('*');
      aName = cleanBoundedLine(ext ? t.slice(0, -1) : t, 1, 12, `${label}的属性名`);
    } else if (isObj(a)) {
      let t = String(a.Tên ?? a.name ?? '').trim();
      ext = Boolean(a.Cực_trí ?? a.extreme);
      if (t.endsWith('*')) {
        ext = true;
        t = t.slice(0, -1).trim();
      }
      aName = cleanBoundedLine(t, 1, 12, `${label}的属性名`);
    } else {
      throw new PartError(`${label}的属性项格式不对`);
    }
    if (!seenAttr.has(aName)) {
      seenAttr.add(aName);
      Thuộc_tính.push({ Tên: aName, Cực_trí: ext });
    }
  }

  let rawTags = [];
  if (Array.isArray(raw.Nhãn)) rawTags = raw.Nhãn;
  else if (typeof raw.Nhãn === 'string' && raw.Nhãn.trim()) rawTags = raw.Nhãn.split(/[,，、]/u);
  else if (raw.Nhãn != null && raw.Nhãn !== '') throw new PartError(`${label}的「标签」必须是字符串数组`);
  if (rawTags.length > 12) throw new PartError(`${label}的标签最多填 12 项`);
  const Nhãn = [];
  for (const tg of rawTags) {
    const s = String(tg ?? '').trim();
    if (!s) continue;
    const cleanTg = cleanBoundedLine(s, 1, 12, `${label}的标签`);
    if (!Nhãn.includes(cleanTg)) Nhãn.push(cleanTg);
  }

  // ADR 0024（Q5/Q9）：武魂简介不设 500 字截断上限，保留完整多段设定文本（仅去危险控制符并校验非空）
  const rawIntro = text(raw.Giới_thiệu ?? raw[String.fromCharCode(0x7b80, 0x4ecb)], LIMITS.soulIntro, `${label}的简介`)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();
  if (!rawIntro) throw new PartError(`${label}的简介不能为空`);

  return { Tên, Hình_thái, Phẩm_chất, Hệ, 题材, Thuộc_tính, Nhãn, Giới_thiệu: rawIntro };
}

function normalizeSoul(raw) {
  if (!isObj(raw)) throw new PartError('武魂包格式不对');
  const Tên_gói = cleanBoundedLine(raw.Tên_gói ?? raw.名 ?? raw.name, 1, 24, '武魂包的「包名」');
  const list = Array.isArray(raw.Võ_hồn) ? raw.Võ_hồn : Array.isArray(raw.entries) ? raw.entries : Array.isArray(raw.items) ? raw.items : null;
  if (!list || !list.length) {
    throw new PartError(`武魂包「${Tên_gói}」里至少要有 1 个武魂`);
  }
  if (list.length > LIMITS.soulItems) {
    throw new PartError(`武魂包「${Tên_gói}」最多放 ${LIMITS.soulItems} 个武魂（当前 ${list.length} 个）`);
  }
  const seen = new Set();
  const Võ_hồn = list.map((item, i) => {
    const norm = normalizeSoulItem(item, i);
    if (seen.has(norm.Tên)) {
      throw new PartError(`武魂包「${Tên_gói}」里「${norm.Tên}」重复出现了两次`);
    }
    seen.add(norm.Tên);
    return norm;
  });
  return { Tên_gói, Võ_hồn };
}

/** Bản Việt: gói khí vận / võ hồn của trang Xưởng dùng tên trường tiếng Trung -> tên trường và giá trị lựa chọn của thẻ; gói đã là tiếng Việt thì giữ nguyên. */
const __wsMap = JSON.parse(decodeURIComponent('%7B%22k%22%3A%7B%22%E5%8C%85%E5%90%8D%22%3A%22T%C3%AAn_g%C3%B3i%22%2C%22%E8%AF%8D%E6%9D%A1%22%3A%22T%E1%BB%AB_%C4%91i%E1%BB%81u%22%2C%22%E6%AD%A6%E9%AD%82%22%3A%22V%C3%B5_h%E1%BB%93n%22%2C%22%E5%90%8D%E7%A7%B0%22%3A%22T%C3%AAn%22%2C%22%E5%93%81%E9%98%B6%22%3A%22Ph%E1%BA%A9m_giai%22%2C%22%E7%B1%BB%E5%88%AB%22%3A%22Ph%C3%A2n_lo%E1%BA%A1i%22%2C%22%E9%80%82%E7%94%A8%22%3A%22%C3%81p_d%E1%BB%A5ng%22%2C%22%E7%AE%80%E4%BB%8B%22%3A%22Gi%E1%BB%9Bi_thi%E1%BB%87u%22%2C%22%E6%95%88%E6%9E%9C%22%3A%22Hi%E1%BB%87u_qu%E1%BA%A3%22%2C%22%E4%BB%A3%E4%BB%B7%22%3A%22C%C3%A1i_gi%C3%A1%22%2C%22%E6%99%8B%E9%98%B6%22%3A%22T%E1%BA%A5n_giai%22%2C%22%E5%8C%96%E8%A7%A3%22%3A%22Ho%C3%A1_gi%E1%BA%A3i%22%2C%22%E6%AD%BB%E5%8A%AB%22%3A%22T%E1%BB%AD_ki%E1%BA%BFp%22%2C%22%E4%BA%92%E6%96%A5%22%3A%22Lo%E1%BA%A1i_tr%E1%BB%AB%22%2C%22%E9%A3%8E%E5%91%B3%22%3A%22Phong_v%E1%BB%8B%22%2C%22%E6%9D%A1%E4%BB%B6%22%3A%22%C4%90i%E1%BB%81u_ki%E1%BB%87n%22%2C%22%E6%99%8B%E9%98%B6%E5%90%8E%E5%90%8D%E7%A7%B0%22%3A%22T%C3%AAn_sau_t%E1%BA%A5n_giai%22%2C%22%E6%99%8B%E9%98%B6%E5%90%8E%E6%95%88%E6%9E%9C%22%3A%22Hi%E1%BB%87u_qu%E1%BA%A3_sau_t%E1%BA%A5n_giai%22%2C%22%E9%A2%84%E8%AD%A6%22%3A%22C%E1%BA%A3nh_b%C3%A1o%22%2C%22%E6%9C%9F%E9%99%90%E8%A7%84%E5%88%99%22%3A%22Quy_t%E1%BA%AFc_k%E1%BB%B3_h%E1%BA%A1n%22%2C%22%E7%B1%BB%E5%9E%8B%22%3A%22Lo%E1%BA%A1i%22%2C%22%E5%80%BC%22%3A%22Gi%C3%A1_tr%E1%BB%8B%22%2C%22%E5%BD%A2%E6%80%81%22%3A%22H%C3%ACnh_th%C3%A1i%22%2C%22%E5%93%81%E8%B4%A8%22%3A%22Ph%E1%BA%A9m_ch%E1%BA%A5t%22%2C%22%E7%B3%BB%E5%88%AB%22%3A%22H%E1%BB%87%22%2C%22%E5%B1%9E%E6%80%A7%22%3A%22Thu%E1%BB%99c_t%C3%ADnh%22%2C%22%E6%A0%87%E7%AD%BE%22%3A%22Nh%C3%A3n%22%2C%22%E6%9E%81%E8%87%B4%22%3A%22C%E1%BB%B1c_tr%C3%AD%22%7D%2C%22v%22%3A%7B%22Ph%E1%BA%A9m_giai%22%3A%7B%22%E5%BD%A9%22%3A%22Th%E1%BA%A3i%22%2C%22%E9%87%91%22%3A%22Kim%22%2C%22%E7%BA%A2%22%3A%22H%E1%BB%93ng%22%2C%22%E7%B4%AB%22%3A%22T%E1%BB%AD%22%2C%22%E9%BB%84%22%3A%22Ho%C3%A0ng%22%2C%22%E7%99%BD%22%3A%22B%E1%BA%A1ch%22%2C%22%E5%8E%84%22%3A%22%C3%81ch%22%2C%22%E7%BB%9D%22%3A%22Tuy%E1%BB%87t%22%7D%2C%22Ph%C3%A2n_lo%E1%BA%A1i%22%3A%7B%22%E5%91%BD%E6%A0%BC%22%3A%22m%E1%BB%87nh%20c%C3%A1ch%22%2C%22%E4%BD%93%E8%B4%A8%22%3A%22th%E1%BB%83%20ch%E1%BA%A5t%22%2C%22%E8%A1%80%E8%84%89%22%3A%22Huy%E1%BA%BFt_m%E1%BA%A1ch%22%2C%22%E6%9C%BA%E7%BC%98%22%3A%22c%C6%A1%20duy%C3%AAn%22%2C%22%E5%BF%83%E6%80%A7%22%3A%22t%C3%A2m%20t%C3%ADnh%22%7D%2C%22%C3%81p_d%E1%BB%A5ng%22%3A%7B%22%E9%80%9A%E7%94%A8%22%3A%22th%C3%B4ng%20d%E1%BB%A5ng%22%2C%22%E4%BA%BA%E7%B1%BB%E9%AD%82%E5%B8%88%22%3A%22H%E1%BB%93n%20S%C6%B0%20nh%C3%A2n%20lo%E1%BA%A1i%22%2C%22%E9%AD%82%E5%85%BD%22%3A%22h%E1%BB%93n%20th%C3%BA%22%2C%22%E7%A5%9E%E7%A5%87%22%3A%22Th%E1%BA%A7n_linh%22%7D%2C%22Lo%E1%BA%A1i%22%3A%7B%22%E5%B9%B4%E9%BE%84%22%3A%22Tu%E1%BB%95i%22%2C%22%E5%BC%80%E5%B1%80%E5%90%8E%22%3A%22Sau%20khi%20kh%E1%BB%9Fi%20%C4%91%E1%BA%A7u%22%7D%2C%22H%C3%ACnh_th%C3%A1i%22%3A%7B%22%E5%99%A8%E6%AD%A6%E9%AD%82%22%3A%22kh%C3%AD%20v%C3%B5%20h%E1%BB%93n%22%2C%22%E5%85%BD%E6%AD%A6%E9%AD%82%22%3A%22th%C3%BA%20v%C3%B5%20h%E1%BB%93n%22%2C%22%E6%A4%8D%E7%89%A9%E6%AD%A6%E9%AD%82%22%3A%22th%E1%BB%B1c%20v%E1%BA%ADt%20v%C3%B5%20h%E1%BB%93n%22%2C%22%E5%85%83%E7%B4%A0%E6%AD%A6%E9%AD%82%22%3A%22nguy%C3%AAn%20t%E1%BB%91%20v%C3%B5%20h%E1%BB%93n%22%2C%22%E6%9C%AC%E4%BD%93%E6%AD%A6%E9%AD%82%22%3A%22b%E1%BA%A3n%20th%E1%BB%83%20v%C3%B5%20h%E1%BB%93n%22%2C%22%E7%A5%9E%E8%B5%90%E6%AD%A6%E9%AD%82%22%3A%22th%E1%BA%A7n%20ban%20v%C3%B5%20h%E1%BB%93n%22%7D%2C%22Ph%E1%BA%A9m_ch%E1%BA%A5t%22%3A%7B%22%E5%BA%9F%22%3A%22ph%E1%BA%BF%22%2C%22%E6%99%AE%E9%80%9A%22%3A%22b%C3%ACnh%20th%C6%B0%E1%BB%9Dng%22%2C%22%E4%BC%98%E7%A7%80%22%3A%22%C6%B0u%20t%C3%BA%22%2C%22%E9%A1%B6%E7%BA%A7%22%3A%22%C4%91%E1%BB%89nh%20c%E1%BA%A5p%22%2C%22%E7%A5%9E%E7%BA%A7%22%3A%22Th%E1%BA%A7n_c%E1%BA%A5p%22%2C%22%E8%B6%85%E7%A5%9E%E7%BA%A7%22%3A%22si%C3%AAu%20th%E1%BA%A7n%20c%E1%BA%A5p%22%7D%2C%22H%E1%BB%87%22%3A%7B%22%E5%BC%BA%E6%94%BB%22%3A%22c%C6%B0%E1%BB%9Dng%20c%C3%B4ng%22%2C%22%E6%95%8F%E6%94%BB%22%3A%22m%E1%BA%ABn%20c%C3%B4ng%22%2C%22%E9%98%B2%E5%BE%A1%22%3A%22ph%C3%B2ng%20ng%E1%BB%B1%22%2C%22%E6%8E%A7%E5%88%B6%22%3A%22kh%E1%BB%91ng%20ch%E1%BA%BF%22%2C%22%E8%BE%85%E5%8A%A9%22%3A%22ph%E1%BB%A5%20tr%E1%BB%A3%22%2C%22%E6%B2%BB%E7%96%97%22%3A%22tr%E1%BB%8B%20li%E1%BB%87u%22%2C%22%E9%A3%9F%E7%89%A9%22%3A%22th%E1%BB%B1c%20ph%E1%BA%A9m%22%2C%22%E7%B2%BE%E7%A5%9E%22%3A%22Tinh_th%E1%BA%A7n%22%7D%2C%22%E9%A2%98%E6%9D%90%22%3A%7B%22%E6%96%97%E7%BD%97%E5%8E%9F%E8%91%97%22%3A%22%C4%90%E1%BA%A5u%20La%20nguy%C3%AAn%20t%C3%A1c%22%2C%22%E4%B8%9C%E6%96%B9%E7%A5%9E%E8%AF%9D%E4%BB%99%E4%BE%A0%22%3A%22Th%E1%BA%A7n%20tho%E1%BA%A1i%20ti%C3%AAn%20hi%E1%BB%87p%20ph%C6%B0%C6%A1ng%20%C4%90%C3%B4ng%22%2C%22%E8%A5%BF%E6%96%B9%E7%A5%9E%E8%AF%9D%E5%A5%87%E5%B9%BB%22%3A%22Th%E1%BA%A7n%20tho%E1%BA%A1i%20k%E1%BB%B3%20%E1%BA%A3o%20ph%C6%B0%C6%A1ng%20T%C3%A2y%22%2C%22%E5%8A%A8%E6%BC%AB%E6%B8%B8%E6%88%8F%22%3A%22Anime%20game%22%2C%22%E7%BD%91%E6%96%87%E8%AF%B8%E5%A4%A9%22%3A%22Ch%C6%B0%20thi%C3%AAn%20v%C4%83n%20m%E1%BA%A1ng%22%2C%22%E4%B8%87%E7%89%A9%E6%97%A5%E5%B8%B8%22%3A%22V%E1%BA%A1n%20v%E1%BA%ADt%20th%C6%B0%E1%BB%9Dng%20nh%E1%BA%ADt%22%7D%2C%22Thu%E1%BB%99c_t%C3%ADnh%22%3A%7B%22%E9%87%91%22%3A%22Kim%22%2C%22%E6%9C%A8%22%3A%22M%E1%BB%99c%22%2C%22%E6%B0%B4%22%3A%22Thu%E1%BB%B7%22%2C%22%E7%81%AB%22%3A%22H%E1%BB%8Fa%22%2C%22%E5%9C%9F%22%3A%22Th%E1%BB%95%22%2C%22%E5%86%B0%22%3A%22B%C4%83ng%22%2C%22%E9%A3%8E%22%3A%22Phong%22%2C%22%E9%9B%B7%E7%94%B5%22%3A%22L%C3%B4i%20%C4%91i%E1%BB%87n%22%2C%22%E5%85%89%E6%98%8E%22%3A%22Quang%20minh%22%2C%22%E9%BB%91%E6%9A%97%22%3A%22H%E1%BA%AFc%20%C3%A1m%22%2C%22%E7%A5%9E%E5%9C%A3%22%3A%22Th%E1%BA%A7n%20th%C3%A1nh%22%2C%22%E9%82%AA%E6%81%B6%22%3A%22T%C3%A0%20%C3%A1c%22%2C%22%E6%AF%81%E7%81%AD%22%3A%22Hu%E1%BB%B7%20di%E1%BB%87t%22%2C%22%E7%94%9F%E5%91%BD%22%3A%22Sinh%20m%E1%BB%87nh%22%2C%22%E6%AD%BB%E4%BA%A1%22%3A%22T%E1%BB%AD%20vong%22%2C%22%E7%A9%BA%E9%97%B4%22%3A%22Kh%C3%B4ng%20gian%22%2C%22%E6%97%B6%E9%97%B4%22%3A%22Th%E1%BB%9Di%20gian%22%2C%22%E7%B2%BE%E7%A5%9E%22%3A%22Tinh_th%E1%BA%A7n%22%2C%22%E5%8A%9B%E9%87%8F%22%3A%22S%E1%BB%A9c%20m%E1%BA%A1nh%22%2C%22%E6%AF%92%22%3A%22%C4%90%E1%BB%99c%22%7D%2C%22Nh%C3%A3n%22%3A%7B%22%E5%8F%98%E5%BC%82%22%3A%22bi%E1%BA%BFn%20d%E1%BB%8B%22%2C%22%E9%82%AA%22%3A%22T%C3%A0%22%2C%22%E7%B2%BE%E7%A5%9E%E5%B1%9E%E6%80%A7%22%3A%22Thu%E1%BB%99c%20t%C3%ADnh%20tinh%20th%E1%BA%A7n%22%2C%22%E4%BA%8C%E6%AC%A1%E8%A7%89%E9%86%92%22%3A%22Th%E1%BB%A9c%20t%E1%BB%89nh%20l%E1%BA%A7n%20hai%22%7D%7D%7D'));
const __wsVal = (m, s) => {
  if (Object.hasOwn(m, s)) return m[s];
  const star = s.endsWith('*'), t = s.slice(0, -1);
  return t && Object.hasOwn(m, t) ? m[t] + (star ? '*' : '') : s;
};
function __wsVi(x, field) {
  const m = field && Object.hasOwn(__wsMap.v, field) ? __wsMap.v[field] : null;
  if (typeof x === 'string') return m ? __wsVal(m, x.trim()) : x;
  if (Array.isArray(x)) return x.map((y) => __wsVi(y, field));
  if (!x || typeof x !== 'object') return x;
  const out = {};
  for (const [k, v] of Object.entries(x)) {
    const n = Object.hasOwn(__wsMap.k, k) ? __wsMap.k[k] : k;
    out[n] = __wsVi(v, m && n === __wsMap.k[String.fromCharCode(0x540d, 0x79f0)] ? field : n);
  }
  return out;
}
function normalizePart(kind, data) {
  if (kind === 'luck' || kind === 'soul') data = __wsVi(data);
  switch (kind) {
    case 'entry':
      return normalizeEntry(data);
    case 'regex':
      return normalizeRegex(data);
    case 'script':
      return normalizeScript(data);
    case 'avatar':
      return normalizeAvatar(data);
    case 'save':
      return normalizeSave(data);
    case 'luck':
      return normalizeLuck(data);
    case 'soul':
      return normalizeSoul(data);
    default:
      throw new PartError(`Loại thành phần không nhận ra: ${kind}`);
  }
}

/** 部件显示用的名字 */
function partName(kind, data) {
  if (kind === 'entry') return data.name;
  if (kind === 'regex') return data.script_name;
  if (kind === 'script') return data.name;
  if (kind === 'avatar') return data['Biến thể'] ? `${data.全名}·${data['Biến thể']}` : data.全名;
  if (kind === 'save') return data.名;
  if (kind === 'luck') return data.Tên_gói;
  if (kind === 'soul') return data.Tên_gói;
  return '';
}

/**
 * 参与比对的那部分内容。开关状态、id、export_with 不算内容：
 * 玩家在酒馆里开关一下，不应该被当成「改过」。条目的 addMemo 只管酒馆界面上显不显示标题，也不算。
 * 脚本的 data 与 info 纳入比对，避免玩家手调脚本配置或说明后卸载时被误删。
 */
function contentOf(kind, data) {
  if (kind === 'entry') {
    const { enabled, addMemo, ...rest } = data;
    return rest;
  }
  if (kind === 'regex') {
    const { id, enabled, ...rest } = data;
    return rest;
  }
  if (kind === 'script') {
    const { id, enabled, export_with, ...rest } = data;
    return rest;
  }
  return data;
}

/** v4.0.0 之前（3.x 老卡）的脚本哈希内容：额外排除 data 与 info，仅用于跨版本兼容校验与老记录卸载 */
function legacyScriptContentOf(data) {
  const { id, enabled, data: _data, export_with, info, ...rest } = data;
  return rest;
}

/** 键按字典序排好再序列化，同样的内容永远得到同样的字符串 */
function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).filter(k => value[k] !== undefined).sort();
  return `{${keys.map(k => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

/** 算哈希用的规范文本；sha256 由调用方用各自环境的实现来算 */
function hashInput(kind, data) {
  return `${kind}:${stableStringify(contentOf(kind, data))}`;
}

/** v4.0.0 之前（3.x 老卡）的脚本哈希规范文本 */
function legacyScriptHashInput(data) {
  return `script:${stableStringify(legacyScriptContentOf(data))}`;
}
return { LOGIC, POSITION, ROLE, KINDS, OPS, KIND_OPS, LIMITS, PartError, oneLine, ENTRY_EXTRA_DEFAULTS, advancedSettingsUsed, normalizeEntry, normalizeRegex, normalizeScript, normalizeAvatar, normalizeSave, normalizeLuckItem, normalizeLuck, normalizeSoulItem, normalizeSoul, normalizePart, partName, contentOf, legacyScriptContentOf, stableStringify, hashInput, legacyScriptHashInput };
})();

// shared/codeflags.js
const m_shared_codeflags = (() => {
// 判断部件导入后会不会在玩家酒馆里跑代码（含代码），以及会不会去外部网址拉代码（远程代码）。
// 只做静态特征匹配：宁可多标，不能漏标。

const REMOTE_PATTERNS = [
  /\bimport\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"`](https?:\/\/[^'"`\s]+)['"`]/g,
  /\bimport\s*\(\s*['"`](https?:\/\/[^'"`\s]+)['"`]\s*\)/g,
  /<script\b[^>]*?\bsrc\s*=\s*['"]?(https?:\/\/[^'"\s>]+)/gi,
  /\$\.getScript\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
  /\bimportScripts\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
  /<link\b[^>]*?\bhref\s*=\s*['"]?(https?:\/\/[^'"\s>]+\.m?js\b[^'"\s>]*)/gi,
];

// 先下载、再用 eval / new Function / 动态 import / 动态注入 <script> 执行：网址写在别处，只能把代码里出现的网址都算上
const DYNAMIC_EXEC = /\beval\b|\bFunction\s*\(|\bimport\s*\(\s*[^'"`\s)]|\bcreateElement(?:NS)?\s*\([^)]*['"`][Ss][Cc][Rr][Ii][Pp][Tt]['"`]\s*\)/;
const ANY_URL = /['"`](https?:\/\/[^'"`\s]+)['"`]/g;

const CODE_PATTERNS = [
  /<script\b/i,
  /<%[\s\S]*?%>/,
  /<[a-z][^>]*\son[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
];

// 方向控制符可以让代码「看起来」和实际执行的不一样
const BIDI = /[‪-‮⁦-⁩]/;

function textsOf(kind, data) {
  if (kind === 'script') return [data.content];
  if (kind === 'regex') return [data.replace_string];
  if (kind === 'entry') return [data.content];
  return [];
}

// 斗罗主卡与酒馆助手 MVU 官方自带的固定工具库（整卡 14 个核心/金手指/ZOD 脚本均固定引这一条）：仍标“含代码”，但不误判成作者自挂的“远程代码”
const BUILTIN_RUNTIME_URLS = new Set([
  'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://fastly.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://cdn.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
]);

// XML/SVG 命名空间常量并非远程代码地址：在 DYNAMIC_EXEC 扫全文网址时忽略，避免 createElementNS 误报
const XML_NS_URLS = new Set([
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xhtml',
  'http://www.w3.org/1999/xlink',
]);

function remoteUrls(text) {
  const urls = new Set();
  for (const re of REMOTE_PATTERNS) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
  }
  if (DYNAMIC_EXEC.test(text)) {
    for (const m of text.matchAll(ANY_URL)) {
      if (!BUILTIN_RUNTIME_URLS.has(m[1]) && !XML_NS_URLS.has(m[1])) urls.add(m[1]);
    }
  }
  return [...urls].slice(0, 30);
}

/** → { flag: 'none' | 'code' | 'remote', urls, hiddenChars } */
function analyzeCode(kind, data) {
  const texts = textsOf(kind, data).filter(t => typeof t === 'string' && t);
  const urls = texts.flatMap(remoteUrls);
  const isCode = kind === 'script' || urls.length > 0 || texts.some(t => CODE_PATTERNS.some(re => re.test(t)));
  return {
    flag: urls.length ? 'remote' : isCode ? 'code' : 'none',
    urls: [...new Set(urls)],
    hiddenChars: texts.some(t => BIDI.test(t)),
  };
}
return { remoteUrls, analyzeCode };
})();

// shared/extensions.js
const m_shared_extensions = (() => {
// 扩展包（叙事核心 / 金手指 / 气运）结构体检与专属玩法分区归类规则。
// 服务器、网页编辑页、详情页与卡内入口共用，保证上传前、提交时、导入前口径完全一致。
const { BUILTIN_CORES, BUILTIN_GFS, BUILTIN_GF_KEYS, BUILTIN_LUCK_NAMES, EXT_ID_RE, RESERVED_CORE_NAMES, RESERVED_GF_NAMES, isManagedExtEntry, parseCoreEntryName, parseGfEntryName } = m_shared_douluo;
const { PartError, normalizeLuck, normalizeSoul } = m_shared_parts;
const EXT_SECTIONS = ['core', 'luck', 'soul', 'gf'];
const ALL_SECTIONS = ['core', 'luck', 'soul', 'gf', 'worldbook', 'regex', 'script', 'avatar', 'save'];
const EXT_SECTION_LABEL = { core: 'Hạt_nhân_tự_sự', luck: 'Khí_vận', soul: 'Võ_hồn', gf: 'Bàn_Tay_Vàng' };
const KIND_BASE_SECTION = { entry: 'worldbook', regex: 'regex', script: 'script', avatar: 'avatar', save: 'save', luck: 'luck', soul: 'soul' };

const CORE_SCRIPT_RE = /^斗罗核心·(.+)$/u;
const GF_SCRIPT_RE = /^斗罗金手指·(.+)$/u;

const REGISTER_CORE_RE = /\bregisterDLExt\s*\(\s*['"`]core['"`]|\bDLExt\s*\.\s*registerCore\s*\(|\bDLExt\s*\.\s*register\s*\(\s*['"`]core['"`]/;
const REGISTER_GF_RE = /\bregisterDLExt\s*\(\s*['"`]gf['"`]|\bDLExt\s*\.\s*registerGf\s*\(|\bDLExt\s*\.\s*register\s*\(\s*['"`]gf['"`]/;
const MVU_IMPORT_RE = /\bregisterMvuSchema\b/;

function getPartName(p) {
  if (!p || typeof p !== 'object') return '';
  if (p.op === 'disable') return String(p.target?.name ?? p.target_name ?? p.name ?? '');
  if (p.data && typeof p.data === 'object') {
    if (p.kind === 'entry') return String(p.data.name ?? p.name ?? '');
    if (p.kind === 'script') return String(p.data.name ?? p.name ?? '');
    if (p.kind === 'regex') return String(p.data.script_name ?? p.name ?? '');
    if (p.kind === 'luck') return String(p.data.Tên_gói ?? p.name ?? '');
    if (p.kind === 'soul') return String(p.data.Tên_gói ?? p.name ?? '');
    if (p.kind === 'save') return String(p.data.名 ?? p.name ?? '');
  }
  return String(p.name ?? '');
}

/** 跳过字符串字面量（含模板字符串 ${...}）或注释，返回结束后的下一个下标 */
function skipStringOrComment(s, i) {
  const ch = s[i];
  const next = s[i + 1];
  if (ch === '/' && next === '/') {
    let k = i + 2;
    while (k < s.length && s[k] !== '\n') k++;
    return k;
  }
  if (ch === '/' && next === '*') {
    const end = s.indexOf('*/', i + 2);
    return end < 0 ? s.length : end + 2;
  }
  if (ch === "'" || ch === '"') {
    let k = i + 1;
    while (k < s.length) {
      if (s[k] === '\\') k += 2;
      else if (s[k] === ch) return k + 1;
      else k++;
    }
    return s.length;
  }
  if (ch === '`') {
    let k = i + 1;
    while (k < s.length) {
      if (s[k] === '\\') k += 2;
      else if (s[k] === '`') return k + 1;
      else if (s[k] === '$' && s[k + 1] === '{') {
        const close = findClosingBrace(s, k + 1);
        k = close < 0 ? s.length : close + 1;
      } else k++;
    }
    return s.length;
  }
  return i;
}

function skipWsAndComments(s, start, limit = s.length) {
  let i = start;
  while (i < limit) {
    if (/\s/.test(s[i])) {
      i++;
      continue;
    }
    if (s[i] === '/' && (s[i + 1] === '/' || s[i + 1] === '*')) {
      i = skipStringOrComment(s, i);
      continue;
    }
    break;
  }
  return i;
}

/** 给定 s[openIdx] === '{'，找到配对的 '}' 下标（忽略注释与字符串内的括号） */
function findClosingBrace(s, openIdx) {
  if (s[openIdx] !== '{') return -1;
  let depth = 1;
  let i = openIdx + 1;
  while (i < s.length) {
    const jumped = skipStringOrComment(s, i);
    if (jumped !== i) {
      i = jumped;
      continue;
    }
    const ch = s[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

/** 若表达式形如 Object.freeze({ ... }) 或 ({ ... })，解包出最外层对象字面量的 '{' 下标 */
function unwrapObjectStart(s, idx) {
  let i = skipWsAndComments(s, idx);
  const freeze = /^Object\s*\.\s*freeze\s*\(/.exec(s.slice(i));
  if (freeze) i = skipWsAndComments(s, i + freeze[0].length);
  while (s[i] === '(') i = skipWsAndComments(s, i + 1);
  return s[i] === '{' ? i : -1;
}

function resolveConstString(s, ident) {
  const escIdent = ident.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b(?:const|let|var)\\s+${escIdent}\\s*=\\s*(['"\`])([^'"\`\\r\\n$]+)\\1`, 'u');
  const m = re.exec(s);
  return m ? m[2].trim() : null;
}

/** 定位 registerDLExt / DLExt.registerCore|registerGf 传入的 def 对象字面量区间 [openIdx, closeIdx] */
function locateDefObject(s, type) {
  const patterns =
    type === 'core'
      ? [/\bregisterDLExt\s*\(\s*['"`]core['"`]\s*,/g, /\bDLExt\s*\.\s*registerCore\s*\(/g, /\bDLExt\s*\.\s*register\s*\(\s*['"`]core['"`]\s*,/g]
      : [/\bregisterDLExt\s*\(\s*['"`]gf['"`]\s*,/g, /\bDLExt\s*\.\s*registerGf\s*\(/g, /\bDLExt\s*\.\s*register\s*\(\s*['"`]gf['"`]\s*,/g];

  for (const re of patterns) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      const argIdx = skipWsAndComments(s, m.index + m[0].length);
      const inlineOpen = unwrapObjectStart(s, argIdx);
      if (inlineOpen >= 0) {
        const close = findClosingBrace(s, inlineOpen);
        if (close > inlineOpen) return [inlineOpen, close];
      }
      const idMatch = /^([\p{ID_Start}$_][\p{ID_Continue}$_]*)/u.exec(s.slice(argIdx));
      if (idMatch) {
        const varName = idMatch[1];
        const escVar = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const declRe = new RegExp(`\\b(?:const|let|var)\\s+${escVar}\\s*=`, 'gu');
        let dm;
        let best = null;
        while ((dm = declRe.exec(s)) !== null) {
          const rhsIdx = dm.index + dm[0].length;
          const objOpen = unwrapObjectStart(s, rhsIdx);
          if (objOpen >= 0) {
            const close = findClosingBrace(s, objOpen);
            if (close > objOpen) best = [objOpen, close];
          }
        }
        if (best) return best;
      }
    }
  }
  return null;
}

function readSimpleStringAt(s, idx) {
  const q = s[idx];
  if (q !== "'" && q !== '"' && q !== '`') return null;
  const end = skipStringOrComment(s, idx);
  const raw = s.slice(idx + 1, end - 1);
  if (q === '`' && raw.includes('${')) return null;
  return raw;
}

/**
 * 解析 def 对象字面量的顶层（depth === 0）属性键及顶层字符串字段值：
 * 彻底隔离文件顶部的无关常量数组（如 [{ id: 'lot_1', key: 'tab_1' }]）以及 def 内部嵌套的 phoneApp.id 等子对象。
 */
function extractDefInfo(code, type) {
  const s = String(code ?? '');
  const range = locateDefObject(s, type);
  if (!range) return null;
  const [openIdx, closeIdx] = range;
  const keys = new Set();
  const values = new Map();

  let brace = 0;
  let paren = 0;
  let bracket = 0;
  let atMember = true;
  let i = openIdx + 1;

  const readPropToken = pos => {
    if (s[pos] === "'" || s[pos] === '"') {
      const end = skipStringOrComment(s, pos);
      return { name: s.slice(pos + 1, end - 1), end };
    }
    const m = /^([\p{ID_Start}$_][\p{ID_Continue}$_]*)/u.exec(s.slice(pos));
    return m ? { name: m[1], end: pos + m[0].length } : null;
  };

  while (i < closeIdx) {
    i = skipWsAndComments(s, i, closeIdx);
    if (i >= closeIdx) break;

    if (brace === 0 && paren === 0 && bracket === 0 && atMember) {
      if (s.startsWith('...', i)) {
        atMember = false;
        i += 3;
        continue;
      }
      let tok = readPropToken(i);
      if (tok) {
        let afterKey = skipWsAndComments(s, tok.end, closeIdx);
        // 处理 async act(...) / get xxx() 修饰词
        if ((tok.name === 'async' || tok.name === 'get' || tok.name === 'set') && s[afterKey] !== ':' && s[afterKey] !== '(' && s[afterKey] !== ',') {
          if (s[afterKey] === '*') afterKey = skipWsAndComments(s, afterKey + 1, closeIdx);
          const nextTok = readPropToken(afterKey);
          if (nextTok) {
            tok = nextTok;
            afterKey = skipWsAndComments(s, tok.end, closeIdx);
          }
        }
        keys.add(tok.name);
        if (s[afterKey] === ':') {
          const valIdx = skipWsAndComments(s, afterKey + 1, closeIdx);
          const lit = readSimpleStringAt(s, valIdx);
          if (lit !== null) values.set(tok.name, lit.trim());
          else {
            const ref = /^([\p{ID_Start}$_][\p{ID_Continue}$_]*)/u.exec(s.slice(valIdx));
            if (ref) {
              const resolved = resolveConstString(s, ref[1]);
              if (resolved !== null) values.set(tok.name, resolved);
            }
          }
          atMember = false;
          i = valIdx;
          continue;
        }
        if (s[afterKey] === '(') {
          atMember = false;
          i = afterKey;
          continue;
        }
        if (s[afterKey] === ',') {
          if (!values.has(tok.name)) {
            const resolved = resolveConstString(s, tok.name);
            if (resolved !== null) values.set(tok.name, resolved);
          }
          atMember = true;
          i = afterKey + 1;
          continue;
        }
        atMember = false;
        i = afterKey;
        continue;
      }
      atMember = false;
    }

    const jumped = skipStringOrComment(s, i);
    if (jumped !== i) {
      i = jumped;
      continue;
    }
    const ch = s[i];
    if (ch === '{') brace++;
    else if (ch === '}') brace = Math.max(0, brace - 1);
    else if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if (ch === ',' && brace === 0 && paren === 0 && bracket === 0) atMember = true;
    i++;
  }

  return { keys, values };
}

function extractRegisteredId(code, type) {
  const info = extractDefInfo(code, type);
  return info?.values.get('id') ?? null;
}

function hasFieldToken(code, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^\\w$])${escaped}\\s*(?::|\\()`, 'u').test(code);
}

function checkEntrySlot(entryPart, label, wantPos) {
  if (!entryPart) return { ok: false, label, detail: '缺失：请补齐这条世界书条目' };
  const d = entryPart.data;
  // 详情页只拿到了 brief（无完整 data）时：按 brief 做轻量核对
  if (!d && entryPart.brief) {
    const b = entryPart.brief;
    const probs = [];
    if (b.type !== 'constant') probs.push('触发方式须设为常驻（蓝灯）');
    if (b.enabled !== false) probs.push('初始开关须设为关闭');
    if (!b.chars) probs.push('条目内容为空');
    return probs.length ? { ok: false, label, detail: probs.join('；') } : { ok: true, label, detail: '已就绪' };
  }
  if (!d || typeof d !== 'object') return { ok: true, label, detail: '已就绪' };
  const probs = [];
  if (!String(d.content ?? '').trim()) probs.push('内容不能为空');
  if (d.strategy?.type !== 'constant') probs.push('触发方式须设为「常驻（蓝灯 constant）」');
  if (d.enabled !== false) probs.push('初始开关须设为「关闭（enabled: false）」，由开局与剧情窗口按聊天自动开关');
  if (wantPos.type && d.position?.type !== wantPos.type) {
    const posText = wantPos.type === 'at_depth' ? '按深度插入（@深度 0）' : '角色定义之前';
    probs.push(`插入位置须设为「${posText}」`);
  }
  if (wantPos.type === 'at_depth') {
    if (Number(d.position?.depth) !== wantPos.depth) probs.push(`深度须设为 ${wantPos.depth}`);
    if (d.position?.role && d.position.role !== wantPos.role) probs.push(`角色身份须设为 ${wantPos.role}`);
  }
  if (wantPos.order != null && Number(d.position?.order) !== wantPos.order) {
    probs.push(`顺序（order）须设为 ${wantPos.order}`);
  }
  return probs.length ? { ok: false, label, detail: probs.join('；') } : { ok: true, label, detail: '已就绪' };
}

function inspectCoreGroup(id, group) {
  const checks = [];
  const isBuiltinMod = BUILTIN_CORES.includes(id) && group.allReplace;
  if (isBuiltinMod) {
    return {
      type: 'core',
      label: 'Hạt nhân tự sự',
      id,
      builtinMod: true,
      ok: true,
      checks: [{ key: 'builtin-mod', label: `改写原版内置叙事核心「${id}」`, ok: true, detail: `共改写 ${group.indices.size} mục` }],
      partIndices: [...group.indices].sort((a, b) => a - b),
      partIds: [...group.partIds],
    };
  }

  const idOk = EXT_ID_RE.test(id) && !RESERVED_CORE_NAMES.has(id);
  checks.push({
    key: 'id',
    label: `核心标识「${id}」命名合规`,
    ok: idOk,
    detail: !EXT_ID_RE.test(id)
      ? '核心名须为 1～12 字，且不含“·”、空格或“/”'
      : RESERVED_CORE_NAMES.has(id)
        ? `「${id}」是原版内置核心或保留名，新核心请换个名字（改写原版请选“替换”）`
        : `1～12 字，未与原版 ${BUILTIN_CORES.length} 核重名`,
  });

  const setCheck = checkEntrySlot(group.entries.get('设定'), `条目「叙事核心·${id}·设定」`, {
    type: 'at_depth',
    depth: 0,
    role: 'system',
    order: 10,
  });
  checks.push({ key: 'entry:设定', ...setCheck });

  const revEntry = group.entries.get('审查');
  const revCheck = checkEntrySlot(revEntry, `条目「叙事核心·${id}·审查」`, {
    type: 'at_depth',
    depth: 0,
    role: 'system',
    order: 11,
  });
  if (revCheck.ok && revEntry?.data?.content && !revEntry.data.content.includes('<核心审查>')) {
    revCheck.ok = false;
    revCheck.detail = '审查条目内容中须包含 <核心审查> 输出规范';
  }
  checks.push({ key: 'entry:审查', ...revCheck });

  const mvuCheck = checkEntrySlot(group.mvuEntries.get('变量更新规则'), `条目「[mvu_update]叙事核心·${id}·变量更新规则」`, {
    type: 'before_character_definition',
    order: 9996,
  });
  checks.push({ key: 'entry:变量更新规则', ...mvuCheck });

  for (const extra of group.extraEntries) {
    checks.push({
      key: `entry:extra:${extra.name}`,
      label: `附加条目「${extra.name}」`,
      ok: extra.ok,
      detail: extra.detail,
    });
  }

  const sc = group.script;
  if (!sc) {
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗核心·${id}」`,
      ok: false,
      detail: `缺失：请上传名为「斗罗核心·${id}」并调用 registerDLExt('core', ...) 的酒馆助手脚本`,
    });
  } else if (!sc.data) {
    const enabledOk = sc.brief ? sc.brief.enabled !== false : true;
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗核心·${id}」`,
      ok: enabledOk,
      detail: enabledOk ? '已就绪' : '核心脚本须保持启用（enabled: true），未选中时会自动休眠',
    });
  } else {
    const code = String(sc.data.content ?? '');
    const probs = [];
    if (sc.data.enabled === false) probs.push('核心脚本须设为启用（enabled: true），未选中的聊天会自动休眠');
    if (!REGISTER_CORE_RE.test(code)) probs.push("脚本代码里未找到 registerDLExt('core', ...) 注册调用");
    if (!MVU_IMPORT_RE.test(code)) probs.push('脚本须引入 registerMvuSchema 并传给 registerDLExt');
    const defInfo = extractDefInfo(code, 'core');
    const regId = defInfo?.values.get('id') ?? null;
    if (regId && regId !== id) probs.push(`脚本内注册的 id「${regId}」与脚本/条目名「${id}」不一致`);
    const reqFields = ['全名', '引', '述', '签', 'Màu_sắc', 'schema', 'page'];
    const missFields = reqFields.filter(f => (defInfo ? !defInfo.keys.has(f) : !hasFieldToken(code, f)));
    if (missFields.length) probs.push(`registerDLExt('core', def) 缺少必填字段：${missFields.join('、')}`);
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗核心·${id}」`,
      ok: !probs.length,
      detail: probs.length ? probs.join('；') : '已包含 registerDLExt("core", ...) 与完整必填字段',
    });
  }

  return {
    type: 'core',
    label: 'Hạt nhân tự sự',
    id,
    ok: checks.every(c => c.ok),
    checks,
    partIndices: [...group.indices].sort((a, b) => a - b),
    partIds: [...group.partIds],
  };
}

function inspectGfGroup(id, group) {
  const checks = [];
  const isBuiltinMod = BUILTIN_GFS.includes(id) && group.allReplace;
  if (isBuiltinMod) {
    return {
      type: 'gf',
      label: 'Bàn Tay Vàng',
      id,
      builtinMod: true,
      ok: true,
      checks: [{ key: 'builtin-mod', label: `改写原版内置金手指「${id}」`, ok: true, detail: `共改写 ${group.indices.size} mục` }],
      partIndices: [...group.indices].sort((a, b) => a - b),
      partIds: [...group.partIds],
    };
  }

  const idOk = EXT_ID_RE.test(id) && !RESERVED_GF_NAMES.has(id);
  checks.push({
    key: 'id',
    label: `金手指标识「${id}」命名合规`,
    ok: idOk,
    detail: !EXT_ID_RE.test(id)
      ? '金手指名须为 1～12 字，且不含“·”、空格或“/”'
      : RESERVED_GF_NAMES.has(id)
        ? `「${id}」是原版内置金手指或保留名，新金手指请换个名字（改写原版请选“替换”）`
        : '1～12 字，未与原版 6 金手指重名',
  });

  const setCheck = checkEntrySlot(group.entries.get('设定'), `条目「金手指·${id}·设定」`, {
    type: 'at_depth',
    depth: 0,
    role: 'system',
    order: 12,
  });
  checks.push({ key: 'entry:设定', ...setCheck });

  const mvuCheck = checkEntrySlot(group.mvuEntries.get('变量更新规则'), `条目「[mvu_update]金手指·${id}·变量更新规则」`, {
    type: 'before_character_definition',
    order: 9997,
  });
  checks.push({ key: 'entry:变量更新规则', ...mvuCheck });

  for (const extra of group.extraEntries) {
    checks.push({
      key: `entry:extra:${extra.name}`,
      label: `附加条目「${extra.name}」`,
      ok: extra.ok,
      detail: extra.detail,
    });
  }

  const sc = group.script;
  if (!sc) {
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗金手指·${id}」`,
      ok: false,
      detail: `缺失：请上传名为「斗罗金手指·${id}」并调用 registerDLExt('gf', ...) 的酒馆助手脚本`,
    });
  } else if (!sc.data) {
    const enabledOk = sc.brief ? sc.brief.enabled !== false : true;
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗金手指·${id}」`,
      ok: enabledOk,
      detail: enabledOk ? '已就绪' : '金手指脚本须保持启用（enabled: true），未选中时会自动休眠',
    });
  } else {
    const code = String(sc.data.content ?? '');
    const probs = [];
    if (sc.data.enabled === false) probs.push('金手指脚本须设为启用（enabled: true），未选中的聊天会自动休眠');
    if (!REGISTER_GF_RE.test(code)) probs.push("脚本代码里未找到 registerDLExt('gf', ...) 注册调用");
    if (!MVU_IMPORT_RE.test(code)) probs.push('脚本须引入 registerMvuSchema 并传给 registerDLExt');
    const defInfo = extractDefInfo(code, 'gf');
    const regId = defInfo?.values.get('id') ?? null;
    if (regId && regId !== id) probs.push(`脚本内注册的 id「${regId}」与脚本/条目名「${id}」不一致`);
    const regKey = defInfo?.values.get('key') ?? null;
    if (regKey !== null) {
      if (!/^[a-z0-9-]{2,16}$/.test(regKey)) probs.push(`金手指短键 key「${regKey}」须匹配 ^[a-z0-9-]{2,16}$`);
      else if (BUILTIN_GF_KEYS.has(regKey)) probs.push(`金手指短键 key「${regKey}」已被原版占用，请换一个英文短键`);
    }
    const reqFields = ['key', 'Biển', 'Tab', 'Tên_mặc_định', 'Cách_gọi_mặc_định', 'Khẩu_hiệu', 'Ghi_chú', 'Biết_khí_vận', 'Màu_sắc', 'schema', 'page'];
    const missFields = reqFields.filter(f => (defInfo ? !defInfo.keys.has(f) : !hasFieldToken(code, f)));
    if (missFields.length) probs.push(`registerDLExt('gf', def) 缺少必填字段：${missFields.join('、')}`);
    checks.push({
      key: 'script',
      label: `角色脚本「斗罗金手指·${id}」`,
      ok: !probs.length,
      detail: probs.length ? probs.join('；') : '已包含 registerDLExt("gf", ...) 与完整必填字段',
    });
  }

  return {
    type: 'gf',
    label: 'Bàn Tay Vàng',
    id,
    ok: checks.every(c => c.ok),
    checks,
    partIndices: [...group.indices].sort((a, b) => a - b),
    partIds: [...group.partIds],
  };
}

/**
 * 对作品部件做扩展包结构体检。
 * parts：部件列表（支持服务端/编辑页完整 data，也支持详情页只带 brief 的部件摘要）
 * requestedSections：作者显式勾选或路径指定的分区数组（如 ['core']）
 */
function inspectExtensionPack(parts, requestedSections = []) {
  const list = Array.isArray(parts) ? parts : [];
  const req = new Set((Array.isArray(requestedSections) ? requestedSections : []).filter(s => EXT_SECTIONS.includes(s)));
  const coreGroups = new Map();
  const gfGroups = new Map();
  const luckIndices = [];
  const soulIndices = [];
  let forceMergeWb = false;

  const ensureGroup = (map, id) => {
    if (!map.has(id)) {
      map.set(id, {
        entries: new Map(),
        mvuEntries: new Map(),
        extraEntries: [],
        script: null,
        indices: new Set(),
        partIds: new Set(),
        allReplace: true,
      });
    }
    return map.get(id);
  };

  const orphanErrors = [];

  list.forEach((p, idx) => {
    if (!p || typeof p !== 'object' || p.op === 'disable') {
      if (p?.kind === 'entry' && isManagedExtEntry(getPartName(p))) forceMergeWb = true;
      return;
    }
    const name = getPartName(p);
    if (p.kind === 'entry') {
      const ce = parseCoreEntryName(name);
      if (ce) {
        forceMergeWb = true;
        const g = ensureGroup(coreGroups, ce.id);
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        if (ce.mvu && ce.slot === '变量更新规则') g.mvuEntries.set('变量更新规则', p);
        else if (!ce.mvu && (ce.slot === '设定' || ce.slot === '审查')) g.entries.set(ce.slot, p);
        else {
          const ok = p.data ? p.data.strategy?.type === 'constant' && p.data.enabled === false : p.brief ? p.brief.type === 'constant' && p.brief.enabled === false : true;
          g.extraEntries.push({
            name,
            ok,
            detail: ok ? '常驻且默认关闭' : '叙事核心命名空间下的附加条目也须设为常驻（constant）且初始关闭（enabled: false）',
          });
        }
        return;
      }
      const ge = parseGfEntryName(name);
      if (ge) {
        forceMergeWb = true;
        const g = ensureGroup(gfGroups, ge.id);
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        if (ge.mvu && ge.slot === '变量更新规则') g.mvuEntries.set('变量更新规则', p);
        else if (!ge.mvu && ge.slot === '设定') g.entries.set('设定', p);
        else {
          const ok = p.data ? p.data.strategy?.type === 'constant' && p.data.enabled === false : p.brief ? p.brief.type === 'constant' && p.brief.enabled === false : true;
          g.extraEntries.push({
            name,
            ok,
            detail: ok ? '常驻且默认关闭' : '金手指命名空间下的附加条目也须设为常驻（constant）且初始关闭（enabled: false）',
          });
        }
        return;
      }
    }

    if (p.kind === 'script') {
      const cm = CORE_SCRIPT_RE.exec(name);
      const code = String(p.data?.content ?? '');
      if (cm) {
        const id = cm[1].trim();
        const g = ensureGroup(coreGroups, id);
        g.script = p;
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        return;
      }
      if (REGISTER_CORE_RE.test(code)) {
        const guess = extractRegisteredId(code, 'core');
        if (guess) {
          const g = ensureGroup(coreGroups, guess);
          g.indices.add(idx);
          if (p.id != null) g.partIds.add(p.id);
          g.allReplace = false;
          orphanErrors.push(`脚本「${name}」调用了 registerDLExt('core', ...)，脚本名必须按规范命名为「斗罗核心·${guess}」`);
        } else {
          orphanErrors.push(`脚本「${name}」调用了 registerDLExt('core', ...)，脚本名必须按规范命名为「斗罗核心·<核心名>」`);
        }
        return;
      }

      const gm = GF_SCRIPT_RE.exec(name);
      if (gm) {
        const id = gm[1].trim();
        const g = ensureGroup(gfGroups, id);
        g.script = p;
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        return;
      }
      if (REGISTER_GF_RE.test(code)) {
        const guess = extractRegisteredId(code, 'gf');
        if (guess) {
          const g = ensureGroup(gfGroups, guess);
          g.indices.add(idx);
          if (p.id != null) g.partIds.add(p.id);
          g.allReplace = false;
          orphanErrors.push(`脚本「${name}」调用了 registerDLExt('gf', ...)，脚本名必须按规范命名为「斗罗金手指·${guess}」`);
        } else {
          orphanErrors.push(`脚本「${name}」调用了 registerDLExt('gf', ...)，脚本名必须按规范命名为「斗罗金手指·<名称>」`);
        }
        return;
      }
    }

    if (p.kind === 'luck') {
      luckIndices.push(idx);
    }
    if (p.kind === 'soul') {
      soulIndices.push(idx);
    }
  });

  const packs = [];
  for (const [id, g] of coreGroups) packs.push(inspectCoreGroup(id, g));
  for (const [id, g] of gfGroups) packs.push(inspectGfGroup(id, g));

  // 气运词条包逐包体检 + 跨包词条重名检查
  const seenLuckNames = new Map();
  const seenPackNames = new Set();
  for (const idx of luckIndices) {
    const p = list[idx];
    const packTitle = getPartName(p) || `气运包 #${idx + 1}`;
    const checks = [];
    if (p.data) {
      try {
        const norm = normalizeLuck(p.data);
        if (seenPackNames.has(norm.Tên_gói)) {
          checks.push({ key: 'dup-pack', label: `气运包名「${norm.Tên_gói}」唯一`, ok: false, detail: '同一作品里有两个同名的气运词条包' });
        } else {
          seenPackNames.add(norm.Tên_gói);
          checks.push({ key: 'schema', label: `气运词条包「${norm.Tên_gói}」（共 ${norm.Từ_điều.length} 条）字段与品阶规则校验`, ok: true, detail: `所有词条均符合天书命盘规范且未与原版 ${BUILTIN_LUCK_NAMES.size} 条重名` });
        }
        const crossDups = [];
        for (const item of norm.Từ_điều) {
          if (BUILTIN_LUCK_NAMES.has(item.Tên)) crossDups.push(`${item.Tên}（撞原版）`);
          else if (seenLuckNames.has(item.Tên)) crossDups.push(`${item.Tên}（与包「${seenLuckNames.get(item.Tên)}」重复）`);
          else seenLuckNames.set(item.Tên, norm.Tên_gói);
        }
        if (crossDups.length) {
          checks.push({ key: 'cross-dup', label: '词条名称跨包不重复', ok: false, detail: `存在重名气运词条：${crossDups.join('、')}` });
        }
      } catch (err) {
        checks.push({
          key: 'schema',
          label: `气运词条包「${packTitle}」格式体检`,
          ok: false,
          detail: err instanceof PartError ? err.message : String(err?.message ?? err),
        });
      }
    } else {
      const cnt = p.brief?.count ?? 0;
      checks.push({
        key: 'schema',
        label: `气运词条包「${packTitle}」${cnt ? `（共 ${cnt} mục)` : ''}`,
        ok: true,
        detail: '已通过天书命盘规范校验',
      });
    }
    packs.push({
      type: 'luck',
      label: 'Khí vận',
      id: packTitle,
      ok: checks.every(c => c.ok),
      checks,
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  // 工坊武魂包逐包体检（ADR 0024：允许与原版 3,064 条武魂同名并存，简介不限字数）
  const seenSoulPackNames = new Set();
  for (const idx of soulIndices) {
    const p = list[idx];
    const packTitle = getPartName(p) || `武魂包 #${idx + 1}`;
    const checks = [];
    if (p.data) {
      try {
        const norm = normalizeSoul(p.data);
        if (seenSoulPackNames.has(norm.Tên_gói)) {
          checks.push({ key: 'dup-pack', label: `武魂包名「${norm.Tên_gói}」唯一`, ok: false, detail: '同一作品里有两个同名的武魂包' });
        } else {
          seenSoulPackNames.add(norm.Tên_gói);
          checks.push({
            key: 'schema',
            label: `工坊武魂包「${norm.Tên_gói}」（共 ${norm.Võ_hồn.length} 个武魂）字段校验`,
            ok: true,
            detail: '全部武魂符合开局武魂图鉴与觉醒池规范（导入后带「工坊」标记置顶，简介零截断）',
          });
        }
      } catch (err) {
        checks.push({
          key: 'schema',
          label: `工坊武魂包「${packTitle}」格式体检`,
          ok: false,
          detail: err instanceof PartError ? err.message : String(err?.message ?? err),
        });
      }
    } else {
      const cnt = p.brief?.count ?? 0;
      checks.push({
        key: 'schema',
        label: `工坊武魂包「${packTitle}」${cnt ? `（共 ${cnt} 个武魂）` : ''}`,
        ok: true,
        detail: '已通过武魂图鉴规范校验',
      });
    }
    packs.push({
      type: 'soul',
      label: 'Võ hồn',
      id: packTitle,
      ok: checks.every(c => c.ok),
      checks,
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  const errors = [...orphanErrors];
  for (const pk of packs) {
    for (const c of pk.checks) {
      if (!c.ok) errors.push(`【${pk.label}·${pk.id}】${c.label}：${c.detail}`);
    }
  }

  if (req.has('core') && !packs.some(p => p.type === 'core')) {
    errors.push('选了「叙事核心」分区，但作品里还没有叙事核心部件（需包含 3 条「叙事核心·<名称>·设定/审查/变量更新规则」世界书条目 + 1 个「斗罗核心·<名称>」脚本）');
  }
  if (req.has('gf') && !packs.some(p => p.type === 'gf')) {
    errors.push('选了「金手指」分区，但作品里还没有金手指部件（需包含 2 条「金手指·<名称>·设定/变量更新规则」世界书条目 + 1 个「斗罗金手指·<名称>」脚本）');
  }
  if (req.has('luck') && !packs.some(p => p.type === 'luck')) {
    errors.push('选了「气运」分区，但作品里还没有气运词条包部件（请上传气运词条库 JSON 文件，或在「新写一项 → 气运词条包」里粘贴 JSON）');
  }
  if (req.has('soul') && !packs.some(p => p.type === 'soul')) {
    errors.push('选了「武魂」分区，但作品里还没有工坊武魂包部件（请上传武魂包 JSON 文件，或点「新写一项 → 工坊武魂包」在线可视化编辑）');
  }

  const detectedSections = EXT_SECTIONS.filter(s => packs.some(p => p.type === s && p.ok) || req.has(s));
  const claimedIndices = new Set(packs.flatMap(p => p.partIndices));

  return {
    ok: errors.length === 0,
    forceMergeWb,
    detectedSections,
    claimedIndices: [...claimedIndices],
    packs,
    errors,
  };
}

/**
 * 计算作品所属的全部玩法分区与主分区（契约 §1）：
 * 识别为 core / luck / gf 的扩展包部件独立归入对应玩法分区，不再重复刷入普通 worldbook / script 分区，
 * 除非作品里还混装了不属于该扩展命名空间的其他普通条目、脚本、正则、头像或存档。
 */
function resolveSections(parts, requestedSections = []) {
  const list = Array.isArray(parts) ? parts : [];
  const req = Array.isArray(requestedSections) ? requestedSections.filter(s => EXT_SECTIONS.includes(s)) : [];
  const pack = inspectExtensionPack(list, req);
  const claimed = new Set(pack.claimedIndices);
  const extSecs = EXT_SECTIONS.filter(s => pack.detectedSections.includes(s));
  const baseSecs = new Set();
  const counts = {};

  for (const pk of pack.packs) {
    counts[pk.type] = (counts[pk.type] ?? 0) + Math.max(1, pk.partIndices.length);
  }
  list.forEach((p, idx) => {
    if (!p || claimed.has(idx)) return;
    const bs = KIND_BASE_SECTION[p.kind];
    if (!bs) return;
    baseSecs.add(bs);
    counts[bs] = (counts[bs] ?? 0) + 1;
  });

  let sections = ALL_SECTIONS.filter(s => extSecs.includes(s) || baseSecs.has(s));
  if (!sections.length) {
    sections = ALL_SECTIONS.filter(s => list.some(p => KIND_BASE_SECTION[p?.kind] === s));
  }

  let main = null;
  if (extSecs.length) {
    const pref = req.find(s => extSecs.includes(s));
    if (pref) main = pref;
    else {
      for (const s of extSecs) {
        if (!main || (counts[s] ?? 0) > (counts[main] ?? 0)) main = s;
      }
    }
  } else {
    for (const s of sections) {
      if (!main || (counts[s] ?? 0) > (counts[main] ?? 0)) main = s;
    }
  }

  const unclaimedEntries = list.filter((p, idx) => p?.kind === 'entry' && !claimed.has(idx));
  return { section: main ?? sections[0] ?? 'worldbook', sections, pack, unclaimedEntries };
}
return { EXT_SECTIONS, ALL_SECTIONS, EXT_SECTION_LABEL, KIND_BASE_SECTION, inspectExtensionPack, resolveSections };
})();

// entry/src/sha256.js
const m_entry_src_sha256 = (() => {
// SHA-256（十六进制）。酒馆用局域网 IP 的 http 打开时不是安全上下文，没有 crypto.subtle，
// 这时用下面的纯 JS 实现；两边结果和服务器的 node:crypto 一致（见 test/entry.test.js）。

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(bytes) {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const len = bytes.length;
  const total = (((len + 9 + 63) >> 6) << 6) >>> 0;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, Math.floor(len / 0x20000000));
  view.setUint32(total - 4, (len << 3) >>> 0);
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15];
      const b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += hh;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) ov.setUint32(i * 4, h[i]);
  return out;
}

const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

async function sha256Hex(text, cryptoObj = globalThis.crypto) {
  const bytes = new TextEncoder().encode(text);
  if (cryptoObj?.subtle) {
    try {
      return hex(new Uint8Array(await cryptoObj.subtle.digest('SHA-256', bytes)));
    } catch {
      // 落到纯 JS
    }
  }
  return hex(sha256Bytes(bytes));
}
return { sha256Bytes, sha256Hex };
})();

// entry/src/host.js
const m_entry_src_host = (() => {
// 酒馆助手把脚本放在 iframe 里跑：界面挂到外层的酒馆页面上，接口优先用脚本自己窗口上的。
// 这里把要用到的酒馆助手接口收成一个对象（tv），导入、卸载的逻辑只认它，测试时换成假的。

class EntryError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

function resolveHostWindow(scriptWindow) {
  try {
    const parent = scriptWindow.parent;
    if (parent && parent !== scriptWindow && parent.document?.documentElement) return parent;
  } catch {
    // 跨域拿不到外层，就留在自己窗口里
  }
  return scriptWindow;
}

function helperApi(scriptWindow, hostWindow) {
  return name => {
    const local = scriptWindow[name];
    if (typeof local === 'function') return local.bind(scriptWindow);
    try {
      const helper = hostWindow.TavernHelper?.[name];
      if (typeof helper === 'function') return helper.bind(hostWindow.TavernHelper);
    } catch {
      // 拿不到就当没有
    }
    return null;
  };
}

/** 订阅酒馆事件，统一回收；eventOn 可能返回函数，也可能返回 { stop } */
function eventBinder(api) {
  const stops = [];
  const on = (name, handler) => {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const result = eventOn(name, handler);
      stops.push(typeof result === 'function' ? result : typeof result?.stop === 'function' ? () => result.stop() : () => {});
    } catch {
      // 事件名不存在时忽略
    }
  };
  const stopAll = () => {
    for (const stop of stops.splice(0)) {
      try {
        stop();
      } catch {
        // 已经停了
      }
    }
  };
  return { on, stopAll };
}

const REQUIRED = [
  'getCurrentCharacterId',
  'getCurrentCharacterName',
  'getCharWorldbookNames',
  'rebindCharWorldbooks',
  'getWorldbookNames',
  'getWorldbook',
  'createWorldbook',
  'deleteWorldbook',
  'updateWorldbookWith',
  'createWorldbookEntries',
  'deleteWorldbookEntries',
  'getTavernRegexes',
  'updateTavernRegexesWith',
  'getScriptTrees',
  'updateScriptTreesWith',
  'getVariables',
  'updateVariablesWith',
];

/** 酒馆本体（SillyTavern.getContext()）的接口：世界书要靠它立即存盘 */
const ST_REQUIRED = ['loadWorldInfo', 'saveWorldInfo', 'getRequestHeaders'];

function stContext(win) {
  try {
    return win.SillyTavern?.getContext?.() ?? null;
  } catch {
    return null;
  }
}

/** 酒馆助手的 builtin.saveSettings 就是酒馆自己的「立即存设置」（getContext 只给了延时版） */
function builtinSaveSettings(scriptWindow, hostWindow) {
  for (const get of [() => scriptWindow.builtin, () => hostWindow.TavernHelper?.builtin]) {
    try {
      const fn = get()?.saveSettings;
      if (typeof fn === 'function') return fn;
    } catch {
      // 拿不到就当没有
    }
  }
  return null;
}

const BOOK_BUSY = '__DL_BOOK_BUSY__';
const LEASE_TTL = 60_000;
const FETCH_TIMEOUT = 15_000;
const KNOWN_REGEX_KEYS = new Set([
  'id', 'scriptName', 'disabled', 'runOnEdit', 'findRegex', 'trimStrings', 'replaceString',
  'placement', 'substituteRegex', 'minDepth', 'maxDepth', 'markdownOnly', 'promptOnly',
]);
const IMPLICIT_WB_KEYS = [
  'addMemo', 'matchPersonaDescription', 'matchCharacterDescription', 'matchCharacterPersonality',
  'matchCharacterDepthPrompt', 'matchScenario', 'matchCreatorNotes', 'group', 'groupOverride',
  'groupWeight', 'caseSensitive', 'matchWholeWords', 'useGroupScoring', 'automationId',
  'ignoreBudget', 'outletName', 'triggers', 'characterFilter',
];

const isLeaseBusy = (v, ttl = LEASE_TTL) => v === true || !!(v && typeof v === 'object' && Number.isFinite(v.at) && (Date.now() - v.at) < ttl);
const cloneJson = v => {
  try {
    return JSON.parse(JSON.stringify(v));
  } catch {
    return null;
  }
};
const thFingerprint = e =>
  JSON.stringify(e, (_k, x) => (Object.prototype.toString.call(x) === '[object RegExp]' ? String(x) : x));

function parseRegexKeyStr(input) {
  if (typeof input !== 'string') return input;
  const m = input.match(/^\/([\w\W]+?)\/([gimsuy]*)$/);
  if (!m) return input;
  let [, pat, flags] = m;
  if (/(^|[^\\])\//.test(pat)) return input;
  pat = pat.replace('\\/', '/');
  try {
    return new RegExp(pat, flags);
  } catch {
    return input;
  }
}

/** 兼容旧条目缺少 key/keysecondary 的安全只读转换（当酒馆助手 getWorldbook 因旧数据缺数组抛错时兜底） */
function fallbackRawEntryToTh(entry) {
  const keys = Array.isArray(entry.key) ? entry.key : [];
  const secKeys = Array.isArray(entry.keysecondary) ? entry.keysecondary : [];
  const posMap = {
    0: 'before_character_definition',
    1: 'after_character_definition',
    2: 'before_author_note',
    3: 'after_author_note',
    4: 'at_depth',
    5: 'before_example_messages',
    6: 'after_example_messages',
    7: 'outlet',
  };
  const roleMap = { 0: 'system', 1: 'user', 2: 'assistant' };
  const logicMap = { 0: 'and_any', 1: 'not_all', 2: 'not_any', 3: 'and_all' };
  const out = {
    uid: entry.uid,
    name: entry.comment ?? '',
    enabled: !entry.disable,
    strategy: {
      type: entry.constant ? 'constant' : entry.vectorized ? 'vectorized' : 'selective',
      keys: keys.map(v => parseRegexKeyStr(String(v ?? ''))),
      keys_secondary: {
        logic: logicMap[entry.selectiveLogic] ?? 'and_any',
        keys: secKeys.map(v => parseRegexKeyStr(String(v ?? ''))),
      },
      scan_depth: entry.scanDepth ?? 'same_as_global',
    },
    position: {
      type: posMap[entry.position] ?? 'before_character_definition',
      role: roleMap[entry.role ?? 0] ?? 'system',
      depth: entry.depth ?? 4,
      order: entry.order ?? 100,
    },
    content: entry.content ?? '',
    probability: entry.useProbability === false ? 100 : (entry.probability ?? 100),
    recursion: {
      prevent_incoming: Boolean(entry.excludeRecursion),
      prevent_outgoing: Boolean(entry.preventRecursion),
      delay_until: typeof entry.delayUntilRecursion === 'number' && entry.delayUntilRecursion > 0 ? entry.delayUntilRecursion : null,
    },
    effect: {
      sticky: typeof entry.sticky === 'number' && entry.sticky > 0 ? entry.sticky : null,
      cooldown: typeof entry.cooldown === 'number' && entry.cooldown > 0 ? entry.cooldown : null,
      delay: typeof entry.delay === 'number' && entry.delay > 0 ? entry.delay : null,
    },
  };
  if (entry.extra) out.extra = cloneJson(entry.extra);
  if (entry.extensions && typeof entry.extensions === 'object') out.extensions = cloneJson(entry.extensions);
  for (const k of IMPLICIT_WB_KEYS) if (k in entry) out[k] = cloneJson(entry[k]);
  return out;
}

/** 酒馆助手 4.11.3 的接口（签名按它自带的 @types 核对过） */
function createTavern(scriptWindow) {
  const win = resolveHostWindow(scriptWindow);
  const api = helperApi(scriptWindow, win);
  const missing = [...REQUIRED.filter(n => !api(n)), ...ST_REQUIRED.filter(n => typeof stContext(win)?.[n] !== 'function').map(n => `SillyTavern.${n}`)];
  const need = name => {
    const fn = api(name);
    if (!fn) throw new EntryError(`Tavern Helper thiếu giao diện ${name}: hãy cập nhật Tavern Helper lên 4.11 trở lên`);
    return fn;
  };
  const needSt = name => {
    const fn = stContext(win)?.[name];
    if (typeof fn !== 'function') throw new EntryError(`SillyTavern thiếu giao diện ${name}: hãy cập nhật SillyTavern`);
    return fn;
  };

  const acquireBookLease = (owner = 'workshop') => {
    const cur = win[BOOK_BUSY];
    if (cur && typeof cur === 'object' && cur.owner === owner && isLeaseBusy(cur)) return { token: cur, nested: true };
    if (isLeaseBusy(cur)) return null;
    const token = { owner, at: Date.now() };
    win[BOOK_BUSY] = token;
    return { token, nested: false };
  };
  const releaseBookLease = lease => {
    if (!lease || lease.nested || !lease.token) return;
    const cur = win[BOOK_BUSY];
    if (cur === lease.token || (cur && typeof cur === 'object' && cur.owner === lease.token.owner && cur.at === lease.token.at)) {
      win[BOOK_BUSY] = false;
    }
  };
  const withBookLease = async fn => {
    const lease = acquireBookLease('workshop');
    if (!lease) throw new EntryError('Worldbook đang được ghi, chờ một chút rồi thử lại', 'book-busy');
    try {
      return await fn();
    } finally {
      releaseBookLease(lease);
    }
  };

  const safeLoadRawBook = async name => {
    const loader = stContext(win)?.loadWorldInfo;
    if (typeof loader !== 'function') return null;
    try {
      const raw = await loader(name);
      if (!raw || typeof raw !== 'object') return null;
      const snap = cloneJson(raw);
      if (snap?.entries && typeof snap.entries === 'object') {
        for (const e of Object.values(snap.entries)) {
          if (!e || typeof e !== 'object') continue;
          if (!Array.isArray(e.key)) e.key = [];
          if (!Array.isArray(e.keysecondary)) e.keysecondary = [];
        }
      }
      return snap;
    } catch {
      return null;
    }
  };

  // 酒馆助手改世界书走的是酒馆的延时保存，而且所有世界书共用一个：一秒内接着改另一本，前一本只改了内存、没进文件，刷新就没了。
  // 同时酒馆助手 replaceWorldbook 会清洗整本所有条目的 extensions、useProbability、selective 与书顶层键：
  // 这里在 loadWorldInfo 拿回的对象上仅对变更 uid 保留新版，其余未触碰条目与书顶层键 100% 从原快照无损还原，再立即 saveWorldInfo(..., true) 落盘。
  const persisted = async (name, result, rawBefore = null, patchMeta = null) => {
    try {
      const data = await needSt('loadWorldInfo')(name);
      if (!data) throw new EntryError(`Worldbook «${name}» không đọc được, chưa lưu được`, 'save-failed');
      if (rawBefore && typeof rawBefore === 'object' && data.entries && typeof data.entries === 'object') {
        for (const [k, v] of Object.entries(rawBefore)) {
          if (k === 'entries' || k === 'originalData' || k in data) continue;
          data[k] = cloneJson(v);
        }
        const beforeEntries = rawBefore.entries && typeof rawBefore.entries === 'object' ? rawBefore.entries : {};
        const untouched = patchMeta?.untouchedUids;
        const extByUid = patchMeta?.extByUid;
        for (const [uidKey, curEntry] of Object.entries(data.entries)) {
          if (!curEntry || typeof curEntry !== 'object') continue;
          const orig = beforeEntries[uidKey] ?? beforeEntries[curEntry.uid];
          if (untouched && untouched.has(String(curEntry.uid)) && orig) {
            data.entries[uidKey] = { ...cloneJson(orig), displayIndex: curEntry.displayIndex ?? orig.displayIndex };
            continue;
          }
          const restoredExt = extByUid?.get(String(curEntry.uid));
          const mergedExt = {
            ...(orig?.extensions && typeof orig.extensions === 'object' ? cloneJson(orig.extensions) : {}),
            ...(restoredExt && typeof restoredExt === 'object' ? cloneJson(restoredExt) : {}),
          };
          if (Object.keys(mergedExt).length > 0) curEntry.extensions = mergedExt;
        }
      }
      await needSt('saveWorldInfo')(name, data, true);
      return result;
    } catch (err) {
      const wrapped = err instanceof EntryError ? err : new EntryError(`Worldbook «${name}” ghi xong nhưng lưu thất bại: ${err?.message ?? err}`, 'save-failed');
      wrapped.afterWrite = true;
      wrapped.book = name;
      throw wrapped;
    }
  };
  const CHAR = { type: 'character' };
  // 直接调酒馆后端：地址一律传字符串（兼容 TT 跨窗口 URL 识别），并默认挂 15 秒超时防止网络死挂锁死 busy。
  const post = async (path, body, init = {}) => {
    const { timeoutMs = FETCH_TIMEOUT, ...fetchInit } = init;
    const ac = typeof win.AbortController === 'function' ? new win.AbortController() : null;
    const setT = typeof win.setTimeout === 'function' ? win.setTimeout.bind(win) : setTimeout;
    const clrT = typeof win.clearTimeout === 'function' ? win.clearTimeout.bind(win) : clearTimeout;
    const tid = ac ? setT(() => { try { ac.abort(); } catch {} }, timeoutMs) : 0;
    try {
      return await win.fetch(new URL(path, win.location.href).href, {
        method: 'POST',
        headers: needSt('getRequestHeaders')(),
        body: JSON.stringify(body),
        ...(ac ? { signal: ac.signal } : {}),
        ...fetchInit,
      });
    } catch (err) {
      if (err?.name === 'AbortError') throw new EntryError(`Giao diện SillyTavern ${path} phản hồi quá giờ (${Math.round(timeoutMs / 1000)} giây)`, 'timeout');
      throw err;
    } finally {
      if (tid) clrT(tid);
    }
  };
  // 返回的是网页而不是数据：说明请求没到酒馆的接口（宿主没转发），别当成功
  const isPage = res => /html/i.test(String(res.headers?.get?.('content-type') ?? ''));
  const readJson = async (res, what, code) => {
    if (isPage(res)) throw new EntryError(`${what}：酒馆没有接住这个请求（返回的是网页，不是数据）`, code);
    try {
      return await res.json();
    } catch (err) {
      throw new EntryError(`${what}：酒馆返回的不是数据（${err?.message ?? err}）`, code);
    }
  };

  const readRawRegexes = () => {
    const c = stContext(win);
    const ch = c?.characters?.[c?.characterId];
    const list = ch?.data?.extensions?.regex_scripts;
    return Array.isArray(list) ? cloneJson(list) : null;
  };

  const restoreRawRegexExtras = async (rawBefore, restoreMetaById) => {
    const c = stContext(win);
    const ch = c?.characters?.[c?.characterId];
    const live = ch?.data?.extensions?.regex_scripts;
    if (!Array.isArray(live) || (!Array.isArray(rawBefore) && !restoreMetaById?.size)) return;
    const byId = new Map();
    for (const r of Array.isArray(rawBefore) ? rawBefore : []) {
      if (r && typeof r === 'object' && r.id) byId.set(r.id, r);
    }
    let dirty = false;
    const patched = live.map(cur => {
      if (!cur || typeof cur !== 'object') return cur;
      const orig = byId.get(cur.id);
      const fromBackup = restoreMetaById?.get(cur.id);
      const subVal = typeof fromBackup?.substituteRegex === 'number'
        ? fromBackup.substituteRegex
        : (typeof orig?.substituteRegex === 'number' ? orig.substituteRegex : 0);
      let next = cur;
      if (subVal !== 0 && cur.substituteRegex !== subVal) {
        next = { ...next, substituteRegex: subVal };
        dirty = true;
      }
      const extraSrc = fromBackup?.extras ?? orig;
      if (extraSrc && typeof extraSrc === 'object') {
        for (const [k, v] of Object.entries(extraSrc)) {
          if (!KNOWN_REGEX_KEYS.has(k) && !(k in next)) {
            if (next === cur) next = { ...next };
            next[k] = cloneJson(v);
            dirty = true;
          }
        }
      }
      return next;
    });
    if (!dirty) return;
    ch.data.extensions.regex_scripts = patched;
    if (typeof c?.writeExtensionField === 'function' && c.characterId != null) {
      try {
        await c.writeExtensionField(c.characterId, 'regex_scripts', patched);
        return;
      } catch {
        // 退回 merge-attributes
      }
    }
    if (ch.avatar && win.location?.href) {
      try {
        await post('/api/characters/merge-attributes', { avatar: ch.avatar, data: { extensions: { regex_scripts: patched } } });
      } catch {
        // 忽略宿主不支持该端点
      }
    }
  };

  const saveSettings = async () => {
    const fn = builtinSaveSettings(scriptWindow, win);
    if (fn) await fn();
  };

  return {
    win,
    api,
    missing,
    acquireBookLease,
    releaseBookLease,
    version: () => ({ st: safe(() => api('getTavernVersion')?.()), th: safe(() => api('getTavernHelperVersion')?.()) }),
    charId: () => need('getCurrentCharacterId')(),
    charName: () => need('getCurrentCharacterName')(),
    // 卡的版本戳（角色卡 character_version，合卡时盖上）：导入记录记下它，戳变了就知道卡更新过。读不到就是 null
    cardVersion: () => {
      const v = safe(() => {
        const c = stContext(win);
        const ch = c?.characters?.[c?.characterId];
        return ch?.data?.character_version ?? ch?.character_version;
      });
      return typeof v === 'string' && v.trim() ? v.trim().slice(0, 40) : null;
    },
    // 酒馆里现有角色的头像 id；读不到就是 null（这时不判断旧角色在不在）
    charIds: () => {
      const list = safe(() => api('getCharacterIds')?.());
      return Array.isArray(list) ? list.map(String) : null;
    },
    charBooks: () => need('getCharWorldbookNames')('current'),
    rebindBooks: async books => {
      const payload = { ...(books ?? {}) };
      // 仅改动附加书时省略未变的 primary，走酒馆助手轻量分支，不触发整表单 editCurrentCharacter() 冲回旧版 character_version
      try {
        const cur = need('getCharWorldbookNames')('current') ?? {};
        if ('primary' in payload && (payload.primary ?? null) === (cur.primary ?? null)) {
          delete payload.primary;
        }
      } catch {
        // 忽略
      }
      await need('rebindCharWorldbooks')('current', payload);
      await saveSettings();
    },
    bookNames: () => need('getWorldbookNames')(),
    getBook: async name => {
      const raw = await safeLoadRawBook(name);
      const rawByUid = new Map();
      if (raw?.entries && typeof raw.entries === 'object') {
        for (const e of Object.values(raw.entries)) {
          if (e && typeof e === 'object' && e.uid != null) rawByUid.set(String(e.uid), e);
        }
      }
      let list;
      try {
        list = await need('getWorldbook')(name);
      } catch (err) {
        // 兼容旧世界书条目缺少 key/keysecondary 导致酒馆助手 .map 崩溃
        if (raw?.entries && typeof raw.entries === 'object') {
          list = Object.values(raw.entries)
            .filter(e => e && typeof e === 'object')
            .sort((a, b) => Number(a.displayIndex ?? a.uid ?? 0) - Number(b.displayIndex ?? b.uid ?? 0))
            .map(fallbackRawEntryToTh);
        } else {
          throw err;
        }
      }
      if (Array.isArray(list) && rawByUid.size > 0) {
        for (const item of list) {
          const orig = rawByUid.get(String(item?.uid));
          if (orig?.extensions && typeof orig.extensions === 'object' && !item.extensions) {
            item.extensions = cloneJson(orig.extensions);
          }
        }
      }
      return list;
    },
    createBook: name => need('createWorldbook')(name),
    deleteBook: name => need('deleteWorldbook')(name),
    updateBook: async (name, updater) =>
      withBookLease(async () => {
        const rawBefore = await safeLoadRawBook(name);
        const untouchedUids = new Set();
        const extByUid = new Map();
        const wrapped = async entries => {
          const beforeFp = new Map();
          for (const e of entries) {
            if (e && e.uid != null) beforeFp.set(String(e.uid), thFingerprint(e));
          }
          const next = await updater(entries);
          for (const e of Array.isArray(next) ? next : []) {
            if (!e || e.uid == null) continue;
            const k = String(e.uid);
            if (beforeFp.has(k) && beforeFp.get(k) === thFingerprint(e)) untouchedUids.add(k);
            if (e.extensions && typeof e.extensions === 'object') extByUid.set(k, cloneJson(e.extensions));
          }
          return next;
        };
        const res = await need('updateWorldbookWith')(name, wrapped, { render: 'debounced' });
        return persisted(name, res, rawBefore, { untouchedUids, extByUid });
      }),
    addEntries: async (name, entries) =>
      withBookLease(async () => {
        const rawBefore = await safeLoadRawBook(name);
        const untouchedUids = new Set(
          Object.values(rawBefore?.entries ?? {})
            .filter(e => e && e.uid != null)
            .map(e => String(e.uid)),
        );
        const res = await need('createWorldbookEntries')(name, entries, { render: 'debounced' });
        const extByUid = new Map();
        if (Array.isArray(res?.new_entries)) {
          res.new_entries.forEach((added, idx) => {
            const ext = entries?.[idx]?.extensions;
            if (added?.uid != null && ext && typeof ext === 'object') extByUid.set(String(added.uid), cloneJson(ext));
          });
        }
        return persisted(name, res, rawBefore, { untouchedUids, extByUid });
      }),
    deleteEntries: async (name, predicate) =>
      withBookLease(async () => {
        const rawBefore = await safeLoadRawBook(name);
        const untouchedUids = new Set(
          Object.values(rawBefore?.entries ?? {})
            .filter(e => e && e.uid != null)
            .map(e => String(e.uid)),
        );
        const res = await need('deleteWorldbookEntries')(name, predicate, { render: 'debounced' });
        return persisted(name, res, rawBefore, { untouchedUids });
      }),
    /** 直接问酒馆服务器这本书存在文件里的样子（不经过网页里的缓存）→ [{ name, content }] */
    savedEntries: async name => {
      const res = await post('/api/worldinfo/get', { name }, { cache: 'no-cache' });
      if (!res.ok) throw new EntryError(`Không đọc được bản lưu của worldbook «${name}» (${res.status}）`, 'save-failed');
      const data = await readJson(res, `读世界书「${name}」的存档`, 'save-failed');
      return Object.values(data?.entries ?? {}).map(e => ({ name: String(e?.comment ?? ''), content: String(e?.content ?? '') }));
    },
    /** 绕过缓存读取磁盘上的完整校验字段（含 uid/enabled），用于卸载后二次验盘防 ST 500 假成功删备份 */
    savedBookEntries: async name => {
      const res = await post('/api/worldinfo/get', { name }, { cache: 'no-cache' });
      if (!res.ok) throw new EntryError(`Không đọc được bản lưu của worldbook «${name}» (${res.status}）`, 'save-failed');
      const data = await readJson(res, `读世界书「${name}」的存档`, 'save-failed');
      return Object.values(data?.entries ?? {}).map(e => ({
        uid: e?.uid,
        name: String(e?.comment ?? ''),
        content: String(e?.content ?? ''),
        enabled: !e?.disable,
      }));
    },
    regexes: () => {
      const list = need('getTavernRegexes')(CHAR);
      const raw = readRawRegexes();
      if (Array.isArray(list) && Array.isArray(raw)) {
        const byId = new Map(raw.filter(r => r && r.id).map(r => [r.id, r]));
        for (const item of list) {
          const orig = item?.id ? byId.get(item.id) : null;
          if (!orig) continue;
          if (typeof orig.substituteRegex === 'number' && orig.substituteRegex !== 0) item.substituteRegex = orig.substituteRegex;
        }
      }
      return list;
    },
    updateRegexes: async updater => {
      const rawBefore = readRawRegexes();
      const restoreMetaById = new Map();
      const wrapped = async list => {
        const next = await updater(list);
        for (const r of Array.isArray(next) ? next : []) {
          if (!r || !r.id) continue;
          if (typeof r.substituteRegex === 'number' && r.substituteRegex !== 0) {
            restoreMetaById.set(r.id, { substituteRegex: r.substituteRegex });
          }
        }
        return next;
      };
      const res = await need('updateTavernRegexesWith')(wrapped, CHAR);
      await restoreRawRegexExtras(rawBefore, restoreMetaById);
      return res;
    },
    scripts: () => need('getScriptTrees')(CHAR),
    updateScripts: async updater => {
      const res = await need('updateScriptTreesWith')(updater, CHAR);
      // 留出微任务与短缓冲让酒馆助手 character.ts 的 watch(settings) 异步 writeExtensionField 发出
      await new Promise(r => setTimeout(r, 40));
      return res;
    },
    /** 存一张图片到酒馆的 user/images/<dir>/<name>.webp（酒馆 1.19 /api/images/upload），返回酒馆里的地址 */
    uploadImage: async (dir, name, base64) => {
      const res = await post('/api/images/upload', { image: base64, format: 'webp', ch_name: dir, filename: name });
      if (!res.ok) throw new EntryError(`SillyTavern không nhận ảnh (${res.status}）`, 'image-failed');
      const raw = String((await readJson(res, 'Lưu hình ảnh', 'image-failed'))?.path ?? '').trim().replace(/^\/+/, '');
      const path = raw ? `/${raw}` : '';
      if (!path.startsWith('/user/images/') || path.includes('..')) throw new EntryError('Địa chỉ ảnh SillyTavern trả về sau khi lưu không đúng', 'image-failed');
      return path;
    },
    /** 删酒馆 user/images 下的一张图片（只能删这个目录里的） */
    deleteImage: async path => {
      const res = await post('/api/images/delete', { path });
      if (!res.ok && res.status !== 404) throw new EntryError(`SillyTavern không xoá được ảnh (${res.status}）`, 'image-failed');
      if (isPage(res)) throw new EntryError('删图片：酒馆没有接住这个请求（返回的是网页）', 'image-failed');
    },
    getGlobal: () => need('getVariables')({ type: 'global' }),
    updateGlobal: updater => need('updateVariablesWith')(updater, { type: 'global' }),
    // 导入记录、挂到角色上的单独世界书都存在酒馆设置里，酒馆默认等一秒才存，这期间刷新就丢了：写完马上存一次
    saveSettings,
    scriptId: () => safe(() => api('getScriptId')?.()) ?? null,
  };
}

function safe(fn) {
  try {
    return fn();
  } catch {
    return null;
  }
}
return { EntryError, resolveHostWindow, eventBinder, createTavern };
})();

// entry/src/avatars.js
const m_entry_src_avatars = (() => {
// 创意工坊头像：图片存进酒馆的 user/images/dl-workshop-avatars/<哈希>.webp，
// 登记在全局变量「斗罗工坊头像」里，由“斗罗头像”脚本叠到内置头像上（后登记的盖先登记的）。
// 卸载 = 删掉这个作品的登记；没有别的登记再用的图片文件一起删。原版内置图从来不动，所以不用备份。

const AVATAR_KEY = 'Avatar Xưởng Đấu La';
const AVATAR_DIR = 'dl-workshop-avatars';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/** 登记行：{ key: 全名|变体, 全名, 变体, 图: 哈希, src: 酒馆里的图片地址, 作品, 作品名, 角色 } */
function readAvatarRows(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[AVATAR_KEY] ?? null;
  } catch {
    // 读不到就当没有
  }
  if (!isObj(raw) || !Array.isArray(raw.列表)) return [];
  return JSON.parse(JSON.stringify(raw.列表.filter(r => isObj(r) && typeof r.key === 'string' && typeof r.src === 'string')));
}

/** fn(旧列表) → 新列表 */
async function writeAvatarRows(tv, fn) {
  let out = null;
  await tv.updateGlobal(vars => {
    const cur = isObj(vars?.[AVATAR_KEY]) && Array.isArray(vars[AVATAR_KEY].列表) ? vars[AVATAR_KEY].列表 : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [AVATAR_KEY]: { 版本: 1, 列表: out } };
  });
  await tv.saveSettings();
  return out;
}

/** 这张头像（key）现在由哪条登记生效（不算 skip 那条记录自己的） */
function avatarOwner(rows, key, skip) {
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (r.key !== key) continue;
    if (skip && r.作品 === skip.workId && r.角色 === skip.charId) continue;
    return r;
  }
  return null;
}

/** base64 → 字节 */
function bytesOf(b64) {
  const bin = globalThis.atob(String(b64 ?? ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
return { AVATAR_KEY, AVATAR_DIR, readAvatarRows, writeAvatarRows, avatarOwner, bytesOf };
})();

// entry/src/luck.js
const m_entry_src_luck = (() => {
// 创意工坊气运词条包：纯数据零代码，登记在酒馆全局变量「斗罗工坊气运」（数组）里，
// 并同步备份到 localStorage['dl-workshop-luck:v1']，由主卡气运底座读取并合并进开局页「天书命盘」。
// 卸载作品时移除对应 (workId, charId) 的记录行，原版 115 条内置气运从不改动。

const LUCK_KEY = 'Khí vận Xưởng Đấu La';
const LUCK_BACKUP = 'dl-workshop-luck:v1';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValidRow = r => isObj(r) && typeof r.Tên_gói === 'string' && Array.isArray(r.Từ_điều);

function readLuckRows(tv) {
  let raw;
  let missing = false;
  try {
    const vars = tv.getGlobal();
    if (vars && Object.prototype.hasOwnProperty.call(vars, LUCK_KEY) && vars[LUCK_KEY] !== undefined) {
      raw = vars[LUCK_KEY];
    } else {
      missing = true;
    }
  } catch {
    // 全局变量暂不可读时退回本地存储
    missing = true;
  }
  // 严禁把明确的空数组 []（已卸载最后一个包）当缺失回退 localStorage
  if (missing) {
    try {
      const ls = tv.win?.localStorage?.getItem(LUCK_BACKUP);
      const parsed = ls ? JSON.parse(ls) : null;
      if (Array.isArray(parsed)) raw = parsed;
    } catch {
      // 存储被禁用时忽略
    }
  }
  if (!Array.isArray(raw)) return [];
  return JSON.parse(JSON.stringify(raw.filter(isValidRow)));
}

/** fn(旧数组) → 新数组；同步写回全局变量与 localStorage 备份（清空时写 '[]'，超配额时删旧快照防残留） */
async function writeLuckRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[LUCK_KEY]) ? vars[LUCK_KEY].filter(isValidRow) : [];
    const next = fn(JSON.parse(JSON.stringify(cur)));
    out = Array.isArray(next) ? next : [];
    return { ...vars, [LUCK_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(LUCK_BACKUP, JSON.stringify(out));
  } catch {
    // 写入超配额或受限时删掉旧快照，避免卸载/更新后残留旧数据复活
    try {
      tv.win?.localStorage?.removeItem?.(LUCK_BACKUP);
    } catch {
      // 存储完全不可用时忽略
    }
  }
  return out;
}

/** 检查当前角色已装的其他工坊作品里是否有重名包或重名词条 */
function luckClashWithInstalled(rows, packName, items, skip) {
  const names = new Set(Array.isArray(items) ? items.map(x => x?.Tên).filter(Boolean) : []);
  const dupTraits = [];
  let samePackOwner = null;
  for (const r of rows) {
    if (!isValidRow(r)) continue;
    if (r.角色 && skip?.charId && r.角色 !== skip.charId) continue;
    if (skip?.workId && r.作品 === skip.workId) continue;
    if (!samePackOwner && packName && r.Tên_gói === packName) samePackOwner = r;
    if (names.size) {
      for (const it of r.Từ_điều) {
        if (it?.Tên && names.has(it.Tên)) dupTraits.push({ name: it.Tên, owner: r.作品名 || r.作品 });
      }
    }
  }
  return { samePackOwner, dupTraits };
}
return { LUCK_KEY, LUCK_BACKUP, readLuckRows, writeLuckRows, luckClashWithInstalled };
})();

// entry/src/soul.js
const m_entry_src_soul = (() => {
// 创意工坊武魂包：纯数据零代码，登记在酒馆全局变量「斗罗工坊武魂」（数组）里，
// 并同步备份到 localStorage['dl-workshop-soul:v1']，由主卡开局页「武魂图鉴」与「武魂觉醒殿」动态读取并置顶展示。
// 允许与原版 3,064 条内置武魂同名并存（带「工坊」标识），武魂简介全链路零截断；卸载作品时移除对应 (workId, charId) 的记录行。

const SOUL_KEY = 'Võ hồn Đấu La Công Xưởng';
const SOUL_BACKUP = 'dl-workshop-soul:v1';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValidRow = r => isObj(r) && typeof r.Tên_gói === 'string' && Array.isArray(r.Võ_hồn);

function readSoulRows(tv) {
  let raw;
  let missing = false;
  try {
    const vars = tv.getGlobal();
    if (vars && Object.prototype.hasOwnProperty.call(vars, SOUL_KEY) && vars[SOUL_KEY] !== undefined) {
      raw = vars[SOUL_KEY];
    } else {
      missing = true;
    }
  } catch {
    // 全局变量暂不可读时退回本地存储
    missing = true;
  }
  // 严禁把明确的空数组 []（已卸载最后一个武魂包）当缺失回退 localStorage
  if (missing) {
    try {
      const ls = tv.win?.localStorage?.getItem(SOUL_BACKUP);
      const parsed = ls ? JSON.parse(ls) : null;
      if (Array.isArray(parsed)) raw = parsed;
    } catch {
      // 存储被禁用时忽略
    }
  }
  if (!Array.isArray(raw)) return [];
  return JSON.parse(JSON.stringify(raw.filter(isValidRow)));
}

/** fn(旧数组) → 新数组；同步写回全局变量与 localStorage 备份（清空时写 '[]'，大包超配额时删旧快照防残留） */
async function writeSoulRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[SOUL_KEY]) ? vars[SOUL_KEY].filter(isValidRow) : [];
    const next = fn(JSON.parse(JSON.stringify(cur)));
    out = Array.isArray(next) ? next : [];
    return { ...vars, [SOUL_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(SOUL_BACKUP, JSON.stringify(out));
  } catch {
    // 大武魂包超出 localStorage 配额时删除旧快照，防止下次读出已卸载旧包
    try {
      tv.win?.localStorage?.removeItem?.(SOUL_BACKUP);
    } catch {
      // 存储完全不可用时忽略
    }
  }
  return out;
}

/** 检查当前角色已装的其他工坊作品里是否有同名武魂包（允许跨包或与原版武魂同名并存） */
function soulClashWithInstalled(rows, packName, skip) {
  let samePackOwner = null;
  for (const r of rows) {
    if (!isValidRow(r)) continue;
    if (r.角色 && skip?.charId && r.角色 !== skip.charId) continue;
    if (skip?.workId && r.作品 === skip.workId) continue;
    if (!samePackOwner && packName && r.Tên_gói === packName) {
      samePackOwner = r;
      break;
    }
  }
  return { samePackOwner };
}
return { SOUL_KEY, SOUL_BACKUP, readSoulRows, writeSoulRows, soulClashWithInstalled };
})();

// entry/src/saves.js（内嵌 ../../变量系统/源码/开局/存档.js）
const m_entry_src_saves = (() => {
/* 斗罗开局 · 存档（酒馆全局变量为主，本浏览器留一份备份）
 * 术语见 变量系统/CONTEXT.md：存档 ≠ 草稿 ≠ 开局记录。
 * 斗罗开局、斗罗创意工坊两个脚本都内嵌这一段，读写同一个全局变量，谁先启用都能用；格式改了两边一起改。
 *
 * 全局变量 斗罗存档 = { 版本: 1, 列表: [条目] }
 * 条目 = { id, 名, 时间: ISO, 草稿: {...}, 自动?: true, 来源?: { 作品: id, 作品名, 版本 } }
 *   自动：落笔成功后自动存的“上次开局”，只有一条，每次覆盖
 *   来源：从创意工坊导入的；卸载那个作品时一起删
 * 导出文件 = { 格式: '斗罗开局存档', 版本: 1, 名, 时间, 草稿 }
 * 上限 30 条（含自动那条）。草稿只做形状检查，缺字段由建档页 fillDraft 补默认值。
 */
const DL_SAVE = Object.freeze({ KEY: 'Bản lưu Đấu La', BACKUP: 'dl-saves-backup:v1', BACKUP_PREV: 'dl-saves-backup-prev:v1', LIMIT: 30, AUTO: 'Lần mở đầu trước', FORMAT: 'Bản lưu khởi đầu Đấu La', NAME_MAX: 40, DRAFT_MAX: 262144 });

function createSaveStore(io) {
  const K = DL_SAVE;
  const now = io.now || (() => new Date());
  const plainObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const copy = (v) => JSON.parse(JSON.stringify(v));

  function cleanName(name) {
    return String(name == null ? '' : name).replace(/[\u0000-\u001f\u007f]/gu, '').replace(/\s+/gu, ' ').trim().slice(0, K.NAME_MAX);
  }
  function checkDraft(d) {
    if (!plainObj(d)) return 'Bản lưu không có nội dung lập hồ sơ';
    let text;
    try { text = JSON.stringify(d); } catch (_) { return 'Không đọc được nội dung bản lưu'; }
    if (text.length > K.DRAFT_MAX) return 'Bản lưu quá lớn (hơn 256KB), không giống nội dung lập hồ sơ';
    if (d.部 != null && d.部 !== '' && !/^(斗[1-4]|神界|英雄|Đấu La [1-4]|Thần giới|Anh hùng truyện)$/u.test(String(d.部))) return `“Bộ” trong bản lưu không đúng: ${String(d.部).slice(0, 12)}`;
    return null;
  }
  function cleanItem(x) {
    if (!plainObj(x) || checkDraft(x.草稿)) return null;
    const out = { id: String(x.id || newId()), 名: cleanName(x.名) || 'Chưa đặt tên', 'Thời gian': String(x['Thời gian'] || now().toISOString()), 草稿: copy(x.草稿) };
    if (x.Tự_động) out.Tự_động = true;
    if (plainObj(x.Nguồn) && x.Nguồn.作品 != null) out.Nguồn = { 作品: String(x.Nguồn.作品), 作品名: cleanName(x.Nguồn.作品名) || '', 版本: Number(x.Nguồn.版本) || 1 };
    return out;
  }
  function newId() { return 's' + now().getTime().toString(36) + Math.random().toString(36).slice(2, 7); }

  // ── 备份（至少保留上一份有效非空备份，防单次写入异常或坏 JSON 冲掉存档） ──
  function parseBackupKey(key) {
    try {
      if (!io.storage) return { ok: false, list: [] };
      const t = io.storage.getItem(key);
      if (t == null) return { ok: false, list: [] };
      const v = JSON.parse(t);
      if (!Array.isArray(v)) return { ok: false, list: [] };
      return { ok: true, list: v.map(cleanItem).filter(Boolean) };
    } catch (_) {
      return { ok: false, list: [] };
    }
  }
  function readBackup() {
    const cur = parseBackupKey(K.BACKUP);
    if (cur.ok) return cur.list;
    const prev = parseBackupKey(K.BACKUP_PREV);
    return prev.ok ? prev.list : [];
  }
  function writeBackup(list) {
    if (!io.storage || !Array.isArray(list)) return;
    try {
      const nextJson = JSON.stringify(list);
      const oldRaw = io.storage.getItem(K.BACKUP);
      if (oldRaw && oldRaw !== nextJson) {
        const oldParsed = parseBackupKey(K.BACKUP);
        if (oldParsed.ok && oldParsed.list.length > 0) {
          try { io.storage.setItem(K.BACKUP_PREV, oldRaw); } catch (_) { /* 存不下上一份时优先写最新 */ }
        }
      }
      io.storage.setItem(K.BACKUP, nextJson);
    } catch (_) { /* 存不下就只靠全局变量 */ }
  }

  // ── 读 ──
  let lastRestored = 0;
  function readRaw() {
    let vars = null;
    let readErr = false;
    try { vars = io.getGlobal(); } catch (_) { vars = null; readErr = true; }
    if (readErr || !plainObj(vars)) return { list: readBackup(), fromBackup: true, missing: true, error: true };
    const v = vars[K.KEY];
    if (!plainObj(v) || !Array.isArray(v.列表)) return { list: [], missing: true, error: false };
    return { list: v.列表.map(cleanItem).filter(Boolean), missing: false, error: false };
  }
  const order = (list) => list.slice().sort((a, b) => (b.Tự_động ? 1 : 0) - (a.Tự_động ? 1 : 0) || String(b['Thời gian']).localeCompare(String(a['Thời gian'])));
  /** 同步读出全部存档（自动那条排最前，其余新的在前） */
  function list() {
    const r = readRaw();
    if (r.missing && !r.fromBackup) {
      const b = readBackup();
      if (b.length) return order(b);
    }
    return order(r.list);
  }
  /** 全局变量里还没有存档、本浏览器有备份时，把备份写回全局变量；返回恢复的条数 */
  async function restoreIfNeeded() {
    const r = readRaw();
    if (!r.missing || r.fromBackup) return 0;
    const b = readBackup();
    if (!b.length) return 0;
    await write((v) => v);
    lastRestored = b.length;
    return b.length;
  }

  // ── 写：读最新（全局变量缺失时先合入已有备份，绝不裸覆写）→ 改 → 写回 → 同步备份 ──
  async function write(fn) {
    let result;
    let committedList = null;
    await io.updateGlobal((vars) => {
      if (!plainObj(vars)) vars = {};
      const hasGlobalList = plainObj(vars[K.KEY]) && Array.isArray(vars[K.KEY].列表);
      const base = hasGlobalList ? vars[K.KEY].列表.map(cleanItem).filter(Boolean) : readBackup();
      const next = fn(base);
      if (next && next.error) { result = next; return vars; }
      const out = Array.isArray(next) ? next : next.list;
      result = Array.isArray(next) ? { ok: true } : next;
      committedList = out.map(cleanItem).filter(Boolean);
      vars[K.KEY] = { 版本: 1, 列表: committedList };
      return vars;
    });
    if ((!result || !result.error) && Array.isArray(committedList)) {
      const after = readRaw();
      if (!after.error && !after.missing) writeBackup(after.list);
      else writeBackup(committedList);
    }
    return result && result.error ? { ok: false, ...result } : { ok: true, ...(result || {}) };
  }

  /** 手动保存。同名且没说覆盖 → { ok:false, conflict }；满了 → { ok:false, error } */
  function put(name, draft, opts = {}) {
    const 名 = cleanName(name);
    if (!名) return Promise.resolve({ ok: false, error: 'Tên bản lưu không được để trống' });
    if (名 === K.AUTO) return Promise.resolve({ ok: false, error: `“${K.AUTO}” được dành cho lưu tự động, hãy đổi tên khác` });
    const bad = checkDraft(draft);
    if (bad) return Promise.resolve({ ok: false, error: bad });
    return write((v) => {
      const same = v.find((x) => !x.Tự_động && !x.Nguồn && x.名 === 名);
      if (same && !opts.overwrite) return { error: 'Đã có bản lưu trùng tên', conflict: { id: same.id, 名 } };
      if (!same && v.length >= K.LIMIT) return { error: `Bản lưu đã đầy (${K.LIMIT} bản): trước hết hãy vào “Tải bản lưu” xoá vài bản` };
      const item = { id: same ? same.id : newId(), 名, 'Thời gian': now().toISOString(), 草稿: copy(draft) };
      return { list: same ? v.map((x) => (x === same ? item : x)) : v.concat(item), id: item.id, count: same ? v.length : v.length + 1 };
    });
  }
  /** 落笔成功后自动存“上次开局”；满了且还没有这一条时不存 */
  function auto(draft) {
    if (checkDraft(draft)) return Promise.resolve({ ok: false, error: 'Bản nháp không đúng' });
    return write((v) => {
      const old = v.find((x) => x.Tự_động);
      if (!old && v.length >= K.LIMIT) return { error: `Bản lưu đã đầy (${K.LIMIT} bản), lần này không tự động lưu “${K.AUTO}”` };
      const item = { id: old ? old.id : newId(), 名: K.AUTO, 'Thời gian': now().toISOString(), 草稿: copy(draft), Tự_động: true };
      return { list: old ? v.map((x) => (x === old ? item : x)) : v.concat(item), id: item.id };
    });
  }
  function rename(id, name) {
    const 名 = cleanName(name);
    if (!名) return Promise.resolve({ ok: false, error: 'Tên bản lưu không được để trống' });
    if (名 === K.AUTO) return Promise.resolve({ ok: false, error: `“${K.AUTO}” được dành cho lưu tự động, hãy đổi tên khác` });
    return write((v) => {
      const it = v.find((x) => x.id === id);
      if (!it) return { error: 'Bản lưu này không còn nữa' };
      if (it.Tự_động || it.Nguồn) return { error: 'Bản lưu tự động và bản lưu của xưởng không thể đổi tên' };
      if (v.some((x) => x !== it && !x.Tự_động && !x.Nguồn && x.名 === 名)) return { error: 'Đã có bản lưu trùng tên' };
      return v.map((x) => (x === it ? { ...x, 名 } : x));
    });
  }
  function remove(id) {
    return write((v) => (v.some((x) => x.id === id) ? v.filter((x) => x.id !== id) : { error: 'Bản lưu này không còn nữa' }));
  }
  const get = (id) => list().find((x) => x.id === id) || null;

  /** 名字撞了就在后面加（2）（3）…… */
  function uniqueName(v, name) {
    const base = cleanName(name) || 'Chưa đặt tên';
    const taken = new Set(v.map((x) => x.名));
    if (!taken.has(base) && base !== K.AUTO) return base;
    for (let i = 2; ; i += 1) { const n = cleanName(`${base.slice(0, K.NAME_MAX - 5)}（${i}）`); if (!taken.has(n)) return n; }
  }

  // ── 导出、导入文件 ──
  function exportOf(item) {
    return { 'Định dạng chính văn': K.FORMAT, 版本: 1, 名: item.名, 'Thời gian': item['Thời gian'], 草稿: copy(item.草稿) };
  }
  /** 解析导出文件的文字；返回 { ok, item:{名,时间,草稿} } 或 { ok:false, error } */
  function parseFile(text) {
    let o;
    try { o = JSON.parse(String(text).replace(/^﻿/u, '')); } catch (_) { return { ok: false, error: 'Không phải tệp JSON' }; }
    if (!plainObj(o) || o['Định dạng chính văn'] !== K.FORMAT) return { ok: false, error: 'Đây không phải tệp bản lưu mở đầu Đấu La' };
    if (Number(o.版本) > 1) return { ok: false, error: 'Bản lưu này đến từ phiên bản mới hơn, hãy cập nhật thẻ trước' };
    const bad = checkDraft(o.草稿);
    if (bad) return { ok: false, error: bad };
    return { ok: true, item: { 名: cleanName(o.名) || 'Bản lưu đã nhập', 'Thời gian': String(o['Thời gian'] || ''), 草稿: copy(o.草稿) } };
  }
  function importFile(text) {
    const p = parseFile(text);
    if (!p.ok) return Promise.resolve(p);
    return write((v) => {
      if (v.length >= K.LIMIT) return { error: `Bản lưu đã đầy (${K.LIMIT} bản): hãy xoá vài bản rồi nhập` };
      const item = { id: newId(), 名: uniqueName(v, p.item.名), 'Thời gian': now().toISOString(), 草稿: p.item.草稿 };
      return { list: v.concat(item), id: item.id, 名: item.名 };
    });
  }

  // ── 创意工坊：整批新添、按作品卸载 ──
  /** items = [{ 名, 草稿 }]；全部能放下才写，否则一条都不写 */
  function addFromWork(work, items) {
    const src = { 作品: String(work.id), 作品名: cleanName(work.名 || work.title) || '', 版本: Number(work.版本 || work.version) || 1 };
    for (const it of items) { const bad = checkDraft(it && it.草稿); if (bad) return Promise.resolve({ ok: false, error: `“${cleanName(it && it.名) || 'Chưa đặt tên'}”：${bad}` }); }
    return write((v) => {
      const rest = v.filter((x) => !(x.Nguồn && x.Nguồn.作品 === src.作品));
      if (rest.length + items.length > K.LIMIT) return { error: `Bản lưu sẽ vượt quá ${K.LIMIT} bản (hiện có ${rest.length}, cần thêm ${items.length}): trước hết hãy vào “Tải bản lưu” xoá vài bản` };
      const added = [];
      const out = rest.slice();
      for (const it of items) {
        const item = { id: newId() + added.length, 名: uniqueName(out, it.名), 'Thời gian': now().toISOString(), 草稿: copy(it.草稿), Nguồn: src };
        out.push(item); added.push(item.id);
      }
      return { list: out, ids: added };
    });
  }
  function removeByWork(workId) {
    const w = String(workId);
    return write((v) => {
      const out = v.filter((x) => !(x.Nguồn && x.Nguồn.作品 === w));
      return { list: out, removed: v.length - out.length };
    });
  }

  return { list, get, put, auto, rename, remove, exportOf, parseFile, importFile, addFromWork, removeByWork, restoreIfNeeded, restored: () => lastRestored, checkDraft, cleanName, LIMIT: K.LIMIT, AUTO: K.AUTO };
}
return { DL_SAVE, createSaveStore };
})();

// entry/src/store.js
const m_entry_src_store = (() => {
// 导入记录和备份。
// 记录放在酒馆助手的全局变量里（存在这个酒馆的设置里，换浏览器打开还在）；
// 被替换、停用的原版内容整份备份进一本专用世界书，卸载时从那里取回来。
// 备份书不绑定任何角色，条目也都是关着的，不会进提示词。

const { EntryError } = m_entry_src_host;
// 和龙族卡的创意工坊分开：两张卡装在同一个酒馆里时，记录和备份互不干扰
const STATE_KEY = 'dl_workshop';
const BACKUP_BOOK = 'Xưởng sáng tạo Đấu La · Sao lưu (đừng xoá)';
const KEEP_PREFIX = '【Lưu lại khi gỡ】';

const KIND_LABEL = { entry: 'Entry', regex: 'Regex', script: 'Script' };
const BACKUP_NAME = /^bk-([a-z0-9]+)/;

const blank = (protectedReason = null) => ({
  v: 1,
  records: [],
  lastCheck: 0,
  ...(protectedReason ? { readonly: true, error: protectedReason } : {}),
});

/**
 * 读取本地导入记录：
 * - 首次未初始化（全局变量里该键为 undefined / null）：返回可写的空记录；
 * - 读取抛错、数据结构异常、或来自更高版本（v > 1）：标记为只读受保护态（readonly: true），严禁静默当空白覆盖原有卸载索引。
 */
function readState(tv) {
  let vars;
  try {
    vars = tv.getGlobal();
  } catch (err) {
    return blank(`Tạm thời không đọc được lịch sử nhập (${err?.message || err}), đã chuyển sang chỉ đọc để khỏi ghi đè bản ghi cũ`);
  }
  const raw = vars?.[STATE_KEY];
  if (raw === undefined || raw === null) return blank();
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    return blank('Lịch sử nhập có cấu trúc bất thường, đã chuyển sang chỉ đọc để khỏi ghi đè bản ghi cũ');
  }
  const ver = Number(raw.v);
  if (Number.isFinite(ver) && ver > 1) {
    return blank(`Lịch sử nhập trên máy thuộc bản Xưởng mới hơn (v${ver}), script này không ghi được, hãy cập nhật script “Xưởng sáng tạo Đấu La” trước`);
  }
  if (raw.v !== 1 || !Array.isArray(raw.records)) {
    return blank('Không nhận ra định dạng lịch sử nhập, đã chuyển sang chỉ đọc để khỏi ghi đè bản ghi cũ');
  }
  const copy = JSON.parse(JSON.stringify(raw));
  return {
    v: 1,
    records: copy.records.filter(r => r && typeof r === 'object' && typeof r.workId === 'string' && Array.isArray(r.items)),
    lastCheck: Number(copy.lastCheck) || 0,
  };
}

function assertWritableState(state) {
  if (state?.readonly) {
    throw new EntryError(state.error || 'Lịch sử nhập đang ở chế độ chỉ đọc, đã dừng ghi để khỏi mất thông tin dùng khi gỡ', 'state-protected');
  }
}

async function writeState(tv, state) {
  assertWritableState(state);
  const { readonly: _ro, error: _err, ...clean } = state;
  const value = JSON.parse(JSON.stringify(clean));
  await tv.updateGlobal(vars => {
    const existing = vars?.[STATE_KEY];
    if (existing && typeof existing === 'object' && !Array.isArray(existing) && Number(existing.v) > 1) {
      throw new EntryError(`Lịch sử nhập trên máy thuộc bản Xưởng mới hơn (v${existing.v}), đã dừng ghi`, 'state-protected');
    }
    return { ...vars, [STATE_KEY]: value };
  });
  await tv.saveSettings();
}

/** 只改「上次查更新」的时间，不碰记录：查更新不排队，不能拿旧记录盖掉正在进行的导入，也不触碰高版本记录 */
function touchLastCheck(tv, time) {
  return tv.updateGlobal(vars => {
    const cur = vars?.[STATE_KEY];
    return cur && typeof cur === 'object' && !Array.isArray(cur) && cur.v === 1 ? { ...vars, [STATE_KEY]: { ...cur, lastCheck: time } } : vars;
  });
}

const backupId = name => BACKUP_NAME.exec(String(name ?? ''))?.[1] ?? null;

/** list: [{ id, kind, name, data }]；data 是被替换前的完整内容（条目、正则、脚本对象） */
async function writeBackups(tv, list) {
  if (!list.length) return;
  if (!tv.bookNames().includes(BACKUP_BOOK)) await tv.createBook(BACKUP_BOOK);
  const rows = list.map(b => ({
    name: `bk-${b.id}｜${KIND_LABEL[b.kind] ?? b.kind}｜${b.name}`.slice(0, 200),
    enabled: false,
    strategy: { type: 'constant', keys: [] },
    content: JSON.stringify({ v: 1, kind: b.kind, data: b.data }),
  }));
  await tv.addEntries(BACKUP_BOOK, rows);
  // 备份是卸载时唯一的退路：确认它真的存进了酒馆的文件（不只是网页内存里）再去动原版
  let saved = null;
  try {
    saved = new Map((await tv.savedEntries(BACKUP_BOOK)).map(e => [e.name, e.content]));
  } catch {
    // 读不到存档也当没存上
  }
  if (!saved || rows.some(r => saved.get(r.name) !== r.content)) {
    const ids = new Set(list.map(b => b.id));
    try {
      await tv.deleteEntries(BACKUP_BOOK, e => ids.has(backupId(e.name)));
    } catch {
      // 清不掉就留着：没有记录指向它们，不影响别的
    }
    throw new EntryError('Bản sao lưu của bản gốc không lưu được vào tệp của SillyTavern, đã dừng nhập, không thay đổi gì', 'backup-failed');
  }
}

/** → Map(id → { kind, data })；备份书不在就是空的 */
async function readBackups(tv, ids) {
  const out = new Map();
  if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return out;
  for (const e of await tv.getBook(BACKUP_BOOK)) {
    const id = backupId(e.name);
    if (!id || !ids.has(id)) continue;
    try {
      const parsed = JSON.parse(e.content);
      if (parsed?.v === 1) out.set(id, { kind: parsed.kind, data: parsed.data });
    } catch {
      // 备份被改坏了：当作没有
    }
  }
  return out;
}

async function deleteBackups(tv, ids) {
  if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return;
  const { worldbook } = (await tv.deleteEntries(BACKUP_BOOK, e => ids.has(backupId(e.name)))) ?? {};
  if (Array.isArray(worldbook) && !worldbook.length) await tv.deleteBook(BACKUP_BOOK);
}
return { STATE_KEY, BACKUP_BOOK, KEEP_PREFIX, readState, assertWritableState, writeState, touchLastCheck, writeBackups, readBackups, deleteBackups };
})();

// entry/src/core.js
const m_entry_src_core = (() => {
// 卡内入口的核心：比对（preflight）、导入、卸载、导入记录。
// 只通过 tv（酒馆助手接口，见 host.js）读写酒馆，不碰界面；要玩家点头时调用 confirm，由界面层弹框。
//
// 几条规矩：
// - 写之前先把要替换、停用的原版整份备份，再存一条「进行中」的记录，中途出错也能卸载干净；
// - 按类型各写一次（条目按世界书、正则、脚本、头像、存档），写的那一刻再核对一遍目标没被改过；
// - 写完读回来记下实际存进去的样子，卸载时据此判断玩家后来有没有改过：改过的另存一份留档，不直接删；
// - 同一项被几个作品先后改过时，按先后叠起来：先卸下面的，就把它的备份交给上面那层。
// - 头像不动原版（只是叠在内置图上的登记，见 avatars.js），存档进开局页的存档列表（见 saves.js），都不用备份。

const { analyzeCode } = m_shared_codeflags;
const { isBookStamp, isCoreScript, isEntryScript, isManagedExtEntry } = m_shared_douluo;
const { KINDS, KIND_OPS, LIMITS, PartError, hashInput, legacyScriptHashInput, normalizePart, oneLine } = m_shared_parts;
const { AVATAR_DIR, avatarOwner, bytesOf, readAvatarRows, writeAvatarRows } = m_entry_src_avatars;
const { EntryError } = m_entry_src_host;
const { luckClashWithInstalled, readLuckRows, writeLuckRows } = m_entry_src_luck;
const { readSoulRows, soulClashWithInstalled, writeSoulRows } = m_entry_src_soul;
const { sha256Bytes, sha256Hex } = m_entry_src_sha256;
const { BACKUP_BOOK, KEEP_PREFIX, assertWritableState, deleteBackups, readBackups, readState, writeBackups, writeState } = m_entry_src_store;
const ENTRY_VERSION = '1.1.3';
const KIND_LABEL = { entry: '条目', regex: '正则', script: '脚本', luck: 'Từ điều khí vận', soul: '武魂包', avatar: '头像', save: '存档' };
const OP_LABEL = { add: 'thêm mới', replace: 'thay thế', disable: 'vô hiệu hoá' };

const HASH = /^[0-9a-f]{64}$/;
const WORK_ID = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_PARTS = 3000;
const MAX_BATCH = 30;
// 斗罗卡主世界书里一定有的条目：角色改过名也能认出来
const TARGET_MARK = 'Hệ thống sức mạnh Đấu La';
// 轻量版卡：卡上写着主世界书的名字，书要到开局页下载安装（远程世界书）
const NO_BOOK_NOTE = name => `Worldbook chính “${name}” chưa cài: bấm “Tải và cài đặt” ở trang mở đầu trước, cài xong rồi hãy nhập; mục này sẽ bị bỏ qua`;
const BOOK_VER = /^[0-9a-f]{12}$/;
const CHANGED = 'Mục này bị thay đổi giữa chừng khi nhập, chưa ghi vào';
const hexOf = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(a);
  return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
}

/** crypto.randomUUID 只在 https 和 localhost 下有；用局域网 IP 打开的酒馆没有，这里自己拼一个 */
function uuid() {
  const h = randomHex(16);
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** 部件哈希：和服务器、网页同一套规范化。内容超长等格式问题返回 null（当作对不上） */
async function hashOf(kind, obj) {
  try {
    return await sha256Hex(hashInput(kind, normalizePart(kind, obj)));
  } catch (err) {
    if (err instanceof PartError) return null;
    throw err;
  }
}

/** v4.0.0 之前（3.x 老卡）的脚本哈希：仅用于兼容导入旧包与干净卸载 3.x 安装记录 */
async function legacyScriptHashOf(obj) {
  try {
    return await sha256Hex(legacyScriptHashInput(normalizePart('script', obj)));
  } catch (err) {
    if (err instanceof PartError) return null;
    throw err;
  }
}

// 酒馆助手的对象来自外层窗口，instanceof RegExp 认不出来，只能看内部标签
const isRegExp = v => Object.prototype.toString.call(v) === '[object RegExp]';

/** 存进备份用：条目关键词里的正则对象转回「/…/flags」文字（酒馆助手写回时也是这样转的） */
const plain = v => JSON.parse(JSON.stringify(v, (_k, x) => (isRegExp(x) ? String(x) : x)));

const flatScripts = trees =>
  (Array.isArray(trees) ? trees : [])
    .flatMap(t => (t?.type === 'folder' ? (Array.isArray(t.scripts) ? t.scripts : []) : [t]))
    .filter(s => s && typeof s === 'object');

/** 在脚本树（含文件夹）里按 id 找脚本，返回能原地读写的句柄 */
function scriptSlot(trees, id) {
  for (const t of trees) {
    if (t?.type === 'folder' && Array.isArray(t.scripts)) {
      const i = t.scripts.findIndex(s => s?.id === id);
      if (i >= 0) return { list: t.scripts, i };
    } else if (t?.id === id) {
      return { list: trees, i: trees.indexOf(t) };
    }
  }
  return null;
}

const entryKey = (book, uid) => `entry:${book}#${uid}`;
const charKey = (charId, kind, id) => `${charId}|${kind}:${id}`;
const nameOf = (kind, obj) => String((kind === 'regex' ? obj?.script_name : obj?.name) ?? '');
const sameName = (kind, obj, name) => oneLine(nameOf(kind, obj), LIMITS.name) === name;
const retireName = name => `${KEEP_PREFIX}${name}`.slice(0, LIMITS.name);

/** 一次操作里读到的酒馆现状；同一个对象的哈希只算一次 */
class Local {
  constructor(tv) {
    this.tv = tv;
    this.charId = tv.charId();
    if (!this.charId) throw new EntryError('Hãy mở một nhân vật trong SillyTavern trước', 'no-character');
    this.charName = tv.charName() ?? '';
    this.cardVer = tv.cardVersion?.() ?? null;
    const books = tv.charBooks() ?? {};
    // 卡上写着书名、文件却不在（轻量版卡还没装世界书）：当作没有主世界书，另记下名字好提示
    const named = books.primary || null;
    this.primary = named && this.tv.bookNames().includes(named) ? named : null;
    this.primaryMissing = named && !this.primary ? named : null;
    this.books = new Map();
    this.memo = new WeakMap();
  }

  /** 记进导入记录的版本：卡的版本戳 + 主世界书版本戳里的书版本。世界书单独更新过也算卡换过（recordHealth 的 stale） */
  async version() {
    if (this._ver !== undefined) return this._ver;
    let book = null;
    try {
      const stamp = (await this.book(this.primary)).find(e => isBookStamp(e.name));
      const v = stamp ? JSON.parse(stamp.content)?.['Phiên bản sách'] : null;
      if (BOOK_VER.test(String(v))) book = v;
    } catch {
      /* 戳坏了当没有 */
    }
    this._ver = book ? `${this.cardVer ?? ''}|${book}` : this.cardVer;
    return this._ver;
  }

  async book(name) {
    if (!name) return [];
    if (!this.books.has(name)) this.books.set(name, this.tv.bookNames().includes(name) ? await this.tv.getBook(name) : []);
    return this.books.get(name);
  }

  regexes() {
    return (this._regexes ??= this.tv.regexes() ?? []);
  }

  scripts() {
    return (this._scripts ??= flatScripts(this.tv.scripts()));
  }

  avatarRows() {
    return (this._avatars ??= readAvatarRows(this.tv));
  }

  luckRows() {
    return (this._lucks ??= readLuckRows(this.tv));
  }

  soulRows() {
    return (this._souls ??= readSoulRows(this.tv));
  }

  async hash(kind, obj) {
    if (!this.memo.has(obj)) this.memo.set(obj, await hashOf(kind, obj));
    return this.memo.get(obj);
  }
}

/**
 * 在本地找原版目标（ADR 0003）：条目按名字（重名时挑内容和原版一样的），找不到再按卡里的条目编号；
 * 正则、脚本按 id，再按唯一的名字。头像、存档不在这里找（不动原版）。
 */
async function locate(local, kind, target) {
  if (kind === 'entry') {
    const book = local.primary;
    if (!book) return null;
    const entries = await local.book(book);
    const named = entries.filter(e => sameName('entry', e, target.key));
    let hit = named[0] ?? null;
    let how = 'name';
    if (named.length > 1) {
      for (const e of named) {
        if ((await local.hash('entry', e)) === target.hash) {
          hit = e;
          break;
        }
      }
    }
    if (!hit && target.alt != null) {
      hit = entries.find(e => String(e.uid) === String(target.alt)) ?? null;
      how = 'uid';
    }
    if (!hit) return null;
    return { obj: hit, how, loc: { book, uid: hit.uid }, locKey: entryKey(book, hit.uid), hash: await local.hash('entry', hit) };
  }
  if (kind === 'regex' || kind === 'script') {
    const list = kind === 'regex' ? local.regexes() : local.scripts();
    let hit = list.find(x => x.id === target.key) ?? null;
    let how = 'id';
    if (!hit && target.alt != null) {
      const named = list.filter(x => sameName(kind, x, target.alt));
      if (named.length === 1) [hit, how] = [named[0], 'name'];
    }
    if (!hit) return null;
    return { obj: hit, how, loc: { id: hit.id }, locKey: charKey(local.charId, kind, hit.id), hash: await local.hash(kind, hit) };
  }
  return null;
}

/** 一项现在在酒馆里的样子（按记录里的位置找）。头像、存档另行核对，这里不管 */
async function liveAt(local, it) {
  const { loc } = it;
  if (!loc) return null;
  let obj;
  if (it.kind === 'entry') obj = (await local.book(loc.book)).find(e => e.uid === loc.uid);
  else if (it.kind === 'regex') obj = local.regexes().find(r => r.id === loc.id);
  else if (it.kind === 'script') obj = local.scripts().find(s => s.id === loc.id);
  if (obj == null) return null;
  return { obj, hash: await local.hash(it.kind, obj) };
}

// ---------- 记录还在不在（卡更新以后） ----------

const TRACKED = new Set(['entry', 'regex', 'script']);

/**
 * 记录里的一项现在的样子（只看条目、正则、脚本；头像、气运、存档放在全局变量里，换卡不受影响）：
 * ok 还是装上时的样子；changed 位置上还是它（或它替换的那个原版），内容变了（玩家改过，或者卡更新成了新版）；
 * lost 位置上没有了，或者换成了不相干的东西（卡更新后条目编号重排、作品加的脚本被清掉）
 */
async function itemHealth(local, it) {
  if (!TRACKED.has(it.kind) || !it.loc) return 'ok';
  const live = await liveAt(local, it);
  if (!live) return 'lost';
  if (live.hash === it.hash) return 'ok';
  if (it.kind === 'script' && (await legacyScriptHashOf(live.obj)) === it.hash) return 'ok';
  const mine = sameName(it.kind, live.obj, it.name) || (it.target?.name != null && sameName(it.kind, live.obj, it.target.name));
  return mine ? 'changed' : 'lost';
}

/**
 * 整条记录的状况。stale＝卡更新过、作品装的东西已经被新卡盖掉：
 * 卡的版本戳和装上时不一样且有项不在原样；或者（旧记录没有戳）有项找不到、又没有一项还在原样。
 * 现在的卡有戳、记录没有：记录是在没盖戳的旧卡上装的（远程版以前的卡都没有戳），也算卡换过
 */
async function recordHealth(local, rec) {
  const h = { tracked: 0, ok: 0, changed: 0, lost: 0, of: new Map() };
  for (const it of rec.items) {
    if (!TRACKED.has(it.kind) || !it.loc) continue;
    const s = await itemHealth(local, it);
    h.tracked++;
    h[s]++;
    h.of.set(it, s);
  }
  const ver = await local.version();
  const verMoved = Boolean(ver) && (rec.cardVer ?? null) !== ver;
  h.stale = h.tracked > 0 && ((verMoved && h.ok < h.tracked) || (h.lost > 0 && h.ok === 0));
  return h;
}

/** 卸载、重装时不去还原的项：找不到的一律不碰；卡更新过（或玩家点了“重装”）时，变了的也不碰——不能拿旧原版盖掉新卡 */
const skipOf = (h, repair) => new Set([...h.of].filter(([, s]) => s === 'lost' || (s === 'changed' && (repair || h.stale))).map(([it]) => it));

const findRecord = (state, workId, charId) => state.records.find(r => r.workId === workId && r.charId === charId) ?? null;

/** 某一项现在归哪个作品管：同一项被几个作品改过时，最后装的那个在最上面 */
function topOwner(records, locKey) {
  for (let i = records.length - 1; i >= 0; i--) {
    const item = records[i].items.find(it => it.locKey === locKey);
    if (item) return { record: records[i], item };
  }
  return null;
}

async function isTarget(local) {
  if (/斗罗/.test(local.charName)) return true;
  return (await local.book(local.primary)).some(e => e.name === TARGET_MARK);
}

/** 新添的东西本地是不是已经有一模一样的（名字和内容都一样；这个作品自己上一版装的不算） */
async function hasTwin(local, p, mineKeys) {
  const list = p.kind === 'entry' ? await local.book(local.primary) : p.kind === 'regex' ? local.regexes() : local.scripts();
  for (const x of list) {
    const key = p.kind === 'entry' ? entryKey(local.primary, x.uid) : charKey(local.charId, p.kind, x.id);
    if (!mineKeys.has(key) && sameName(p.kind, x, p.name) && (await local.hash(p.kind, x)) === p.hash) return true;
  }
  return false;
}

/** 头像：不动原版，只看是不是有别的作品也换过同一张 */
function avatarState(local, work, p) {
  const key = p.key;
  const other = avatarOwner(local.avatarRows(), key, { workId: work.id, charId: local.charId });
  if (other) return { state: 'taken', note: `《${other.作品名 || other.作品}» cũng đã thay avatar này: sau khi nhập sẽ hiển thị bản này, sau khi gỡ sẽ về lại bản kia` };
  return { state: 'ready', note: p.op === 'replace' ? 'Thay avatar tích hợp sẵn này (phải bật script “Avatar Đấu La” mới hiển thị)' : 'Avatar mới thêm (phải bật script “Avatar Đấu La” mới hiển thị)' };
}

/** 气运词条包：纯数据登记进全局变量「斗罗工坊气运」，检查有没有别的作品装过同名包或重名词条 */
function luckState(local, work, p) {
  const { samePackOwner, dupTraits } = luckClashWithInstalled(local.luckRows(), p.name, p.data?.Từ_điều, { workId: work.id, charId: local.charId });
  if (dupTraits.length) {
    const sample = dupTraits.slice(0, 3).map(d => `「${d.name}」`).join('、');
    return {
      state: 'taken',
      note: `与已装作品有 ${dupTraits.length} 条气运重名（${sample}），重名词条按先装的生效，其余照常并入命盘`,
    };
  }
  if (samePackOwner) {
    return {
      state: 'taken',
      note: `《${samePackOwner.作品名 || samePackOwner.作品}》也装了同名气运包，若有重名词条按先装的生效`,
    };
  }
  return { state: 'ready', note: '会并入开局页「天书命盘」词条池（纯数据无代码）' };
}

/** 工坊武魂包：纯数据登记进全局变量「斗罗工坊武魂」，允许与原版或跨包武魂同名并存（带「工坊」标识置顶） */
function soulState(local, work, p) {
  const { samePackOwner } = soulClashWithInstalled(local.soulRows(), p.name, { workId: work.id, charId: local.charId });
  if (samePackOwner) {
    return {
      state: 'taken',
      note: `《${samePackOwner.作品名 || samePackOwner.作品}》也装了同名武魂包，两个包均会带来源标记并存展示`,
    };
  }
  return { state: 'ready', note: '会置顶并入开局页「武魂图鉴」与「武魂觉醒殿」候选池（纯数据无代码）' };
}

/** 每一项导入前的状态：ready / same / modified / taken / missing（网页和确认框都按它显示） */
async function partState(local, state, work, mineKeys, ownScriptId, p) {
  if (p.kind === 'avatar') return avatarState(local, work, p);
  if (p.kind === 'luck') return luckState(local, work, p);
  if (p.kind === 'soul') return soulState(local, work, p);
  if (p.op === 'add') {
    if (p.kind === 'script' && (isEntryScript(p.name) || isEntryScript(p.data?.name))) {
      return { state: 'missing', note: '“Xưởng sáng tạo Đấu La” là script của chính Xưởng, tác phẩm không được thêm script trùng tên, mục này bị bỏ qua' };
    }
    if (p.kind === 'entry') {
      if (work.wbMode === 'separate') return { state: 'ready' };
      if (!local.primary) return { state: 'missing', note: local.primaryMissing ? NO_BOOK_NOTE(local.primaryMissing) : 'Nhân vật này chưa gắn worldbook chính, entry không có chỗ đặt, sẽ bỏ qua' };
      if (isBookStamp(p.name)) return { state: 'missing', note: '世界书版本戳归开局页管，作品不能新添同名条目，会跳过' };
    }
    return (await hasTwin(local, p, mineKeys)) ? { state: 'same', note: 'Máy bạn đã có mục giống hệt, sẽ bỏ qua' } : { state: 'ready' };
  }
  const hit = await locate(local, p.kind, p.target);
  if (!hit) return p.kind === 'entry' && local.primaryMissing ? { state: 'missing', note: NO_BOOK_NOTE(local.primaryMissing) } : { state: 'missing' };
  if (p.kind === 'entry' && isBookStamp(hit.obj.name)) return { state: 'missing', note: '这是世界书版本戳：开局页靠它认世界书版本，作品不能替换或停用，会跳过' };
  if (
    p.kind === 'script' &&
    ((ownScriptId && hit.obj.id === ownScriptId) || isEntryScript(hit.obj.name) || isEntryScript(p.name) || isEntryScript(p.data?.name) || isEntryScript(p.target?.name))
  ) {
    return { state: 'missing', note: 'Đây chính là script «Xưởng sáng tạo Đấu La»: để luôn có thể gỡ, nó không thể bị tác phẩm thay thế hay vô hiệu hoá, sẽ bỏ qua' };
  }
  const owner = topOwner(state.records, hit.locKey);
  if (owner && owner.record.workId !== work.id) {
    return { state: 'taken', note: `Đã bị «${owner.record.title}》${OP_LABEL[owner.item.op] ?? 'sửa'}rồi, nhập sẽ đè lên trên nó; khi gỡ sẽ khôi phục theo thứ tự trước sau`, hit };
  }
  if (owner) return { state: 'ready', note: 'Bản cũ bạn từng cài đã sửa mục này, sẽ gỡ bản cũ trước rồi cài', hit };
  if (p.op === 'disable') {
    if (hit.obj.enabled === false) return { state: 'same', note: 'Máy bạn đã vô hiệu hoá mục này, sẽ bỏ qua', hit };
  } else if (hit.hash === p.hash) {
    return { state: 'same', note: 'Giống với bản trên máy bạn, sẽ bỏ qua', hit };
  }
  if (hit.hash !== p.target.hash) {
    if (hit.how === 'uid') return { state: 'modified', note: `Tìm theo số entry được «${nameOf('entry', hit.obj)}», khác với bản gốc; nhập sẽ ghi đè nó (khôi phục khi gỡ)`, hit };
    return { state: 'modified', hit };
  }
  return { state: 'ready', hit };
}

// ---------- 校验网页传来的数据 ----------

function checkWork(w) {
  if (!w || typeof w !== 'object' || !WORK_ID.test(String(w.id ?? ''))) throw new EntryError('Dữ liệu tác phẩm không đúng', 'bad-payload');
  const version = Number(w.version);
  if (!Number.isInteger(version) || version < 1) throw new EntryError('Số phiên bản của tác phẩm không đúng', 'bad-payload');
  return {
    id: String(w.id),
    title: oneLine(w.title, 80) || 'Tác phẩm chưa đặt tên',
    author: { id: oneLine(w.author?.id, 40), name: oneLine(w.author?.name, 60) },
    version,
    wbMode: w.wbMode === 'separate' ? 'separate' : 'merge',
    bookName: oneLine(w.bookName, 60) || null,
  };
}

function checkParts(list) {
  if (!Array.isArray(list) || !list.length || list.length > MAX_PARTS) throw new EntryError('Nội dung tác phẩm không đúng', 'bad-payload');
  const ids = new Set();
  return list.map(p => {
    if (!p || typeof p !== 'object' || !Number.isInteger(p.id) || ids.has(p.id) || !KINDS.includes(p.kind) || !KIND_OPS[p.kind].includes(p.op)) {
      throw new EntryError('Trong tác phẩm có một mục định dạng không đúng', 'bad-payload');
    }
    if (p.op !== 'disable' && !HASH.test(String(p.hash))) throw new EntryError('Trong tác phẩm có một mục thiếu mã kiểm tra', 'bad-payload');
    if (p.kind === 'avatar' && (typeof p.key !== 'string' || !p.key.includes('|'))) throw new EntryError('Trong tác phẩm có một avatar thiếu tên nhân vật', 'bad-payload');
    ids.add(p.id);
    let target = null;
    if (p.op !== 'add') {
      const t = p.target;
      if (!t || typeof t !== 'object' || typeof t.key !== 'string' || !t.key) throw new EntryError('Trong tác phẩm có một mục thiếu đích thay thế', 'bad-payload');
      target = { key: t.key, alt: t.alt == null ? null : String(t.alt), name: oneLine(t.name, LIMITS.name) || t.key, hash: HASH.test(String(t.hash)) ? t.hash : null };
    }
    return {
      id: p.id,
      kind: p.kind,
      op: p.op,
      name: oneLine(p.name, LIMITS.name) || KIND_LABEL[p.kind],
      target,
      hash: p.op === 'disable' ? null : p.hash,
      ...(p.kind === 'avatar' ? { key: oneLine(p.key, 80) } : {}),
    };
  });
}

function uniqueBookName(existing, base) {
  const clean = oneLine(base, 60).replace(/[\\/:*?"<>|]/g, '_') || 'Tác phẩm Xưởng sáng tạo';
  const taken = new Set([...existing, BACKUP_BOOK]);
  if (!taken.has(clean)) return clean;
  for (let i = 2; i < 1000; i++) {
    const name = `${clean} (${i})`;
    if (!taken.has(name)) return name;
  }
  return `${clean} ${randomHex(3)}`;
}

/** 作品新建的独立世界书：空了就从角色上解绑再删掉。返回它现在是不是已经没了 */
async function dropEmptyBook(tv, name) {
  if (!tv.bookNames().includes(name)) return true;
  if ((await tv.getBook(name)).length) return false;
  const cb = tv.charBooks() ?? {};
  if ((cb.additional ?? []).includes(name)) await tv.rebindBooks({ primary: cb.primary ?? null, additional: cb.additional.filter(n => n !== name) });
  await tv.deleteBook(name);
  return true;
}

const groupBy = (list, keyOf) => {
  const m = new Map();
  for (const x of list) {
    const k = keyOf(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
};

/** 一组写入：出错时这组还没成功的项都记为失败，并记下 writeErr 供后续回读保备份，不影响别的组 */
async function guard(steps, write) {
  for (const s of steps) s.writeStarted = true;
  try {
    await write();
  } catch (err) {
    for (const s of steps) {
      s.ok = false;
      s.writeErr = err;
      s.it.fail ??= `Ghi thất bại: ${err?.message || err}`;
    }
  }
}

/** 卸载这条记录装的头像：删登记，没人再用的图片文件也删掉。返回要提醒玩家的话 */
async function removeAvatars(tv, rec) {
  if (!rec.items.some(it => it.kind === 'avatar')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  let gone = [];
  const left = await writeAvatarRows(tv, rows => {
    gone = rows.filter(mine);
    return rows.filter(r => !mine(r));
  });
  const still = new Set(left.map(r => r.src));
  const problems = [];
  for (const src of new Set(gone.map(r => r.src))) {
    if (still.has(src)) continue;
    try {
      await tv.deleteImage(src);
    } catch {
      problems.push(`Ảnh avatar ${src.split('/').pop()} chưa xoá được khỏi SillyTavern (không ảnh hưởng việc dùng, có thể xoá tay trong user/images/${AVATAR_DIR} )`);
    }
  }
  return problems;
}

/** 卸载这条记录装的气运词条包 */
async function removeLucks(tv, rec) {
  if (!rec.items.some(it => it.kind === 'luck')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  await writeLuckRows(tv, rows => rows.filter(r => !mine(r)));
  return [];
}

/** 卸载这条记录装的工坊武魂包 */
async function removeSouls(tv, rec) {
  if (!rec.items.some(it => it.kind === 'soul')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  await writeSoulRows(tv, rows => rows.filter(r => !mine(r)));
  return [];
}

/**
 * 开关不算内容：斗罗卡的人物、幕条目由剧情窗口随剧情开关，玩家也会自己开关。
 * 替换、按内容还原时沿用 from 现在的开关；只有“停用”才动开关。
 */
const keepSwitch = (data, from) => (from && typeof from.enabled === 'boolean' ? { ...data, enabled: from.enabled } : data);

/**
 * 同一项被两个作品先后改过，下层先卸时把还原方式并给上层：下层是新添的 → 删掉；
 * 否则内容、开关谁动过就还原谁（content 只还原内容 / enabled 只还原开关 / all 两样都还原）
 */
function mergeRestore(lower, upper) {
  if (lower === 'remove') return 'remove';
  const content = [lower, upper].some(r => r === 'content' || r === 'all');
  const sw = [lower, upper].some(r => r === 'enabled' || r === 'all');
  return content && sw ? 'all' : content ? 'content' : 'enabled';
}

/**
 * 卸载时一项怎么还原。cur：它现在的样子（找不到是 null）；bk：备份。
 * act：keep 不动 / remove 删掉 / retire 改名留档并关掉 / set 改成 value / add 加回 value；copy：先把现在的样子留档一份
 */
async function decide(kind, it, cur, bk) {
  const curHash = cur == null ? null : await hashOf(kind, cur);
  const matchesRecorded = async () => curHash === it.hash || (kind === 'script' && cur != null && (await legacyScriptHashOf(cur)) === it.hash);
  const label = it.target?.name ?? it.name;
  if (it.restore === 'remove') {
    if (cur == null) return { act: 'keep' };
    if (await matchesRecorded()) return { act: 'remove' };
    return { act: 'retire', note: `「${it.name}» sau khi cài bạn đã sửa nên không xoá: đã đổi tên thành «${retireName(it.name)}» và tắt đi` };
  }
  if (!bk) return { act: 'keep', note: `「${label}» không tìm thấy bản sao lưu, chưa khôi phục được` };
  const switchBack = () => ({ ...cur, enabled: bk.data?.enabled !== false });
  if (it.restore === 'enabled') {
    if (cur == null) return { act: 'keep' };
    return { act: 'set', value: switchBack() };
  }
  // content：还原内容，开关保持卸载这一刻的样子；all：同一项既被替换又被停用，内容和开关都还原
  const all = it.restore === 'all';
  if (cur == null) return { act: 'add', value: bk.data, note: `Bản gốc «${label}» trước đó đã bị xoá, đã thêm lại nguyên trạng` };
  if (curHash === (await hashOf(kind, bk.data))) return all ? { act: 'set', value: switchBack() } : { act: 'keep' };
  const value = all ? bk.data : keepSwitch(bk.data, cur);
  if (await matchesRecorded()) return { act: 'set', value };
  return { act: 'set', value, copy: true, note: `「${label}» sau khi cài bạn đã sửa: bản của bạn được lưu riêng thành «${retireName(nameOf(kind, cur))}» (đã tắt), bản gốc đã khôi phục` };
}

/**
 * saves：开局存档库（createSaveStore 的结果，见 saves.js）；没有就不能装存档。
 * changed(kinds)：装卸完通知卡里别的脚本重新读（头像库、开局封面）
 */
function createCore({ tv, confirm, saves = null, changed = () => {} }) {
  let activeTask = null; // { token, phase: 'confirm' | 'writing', at }
  let sessionGen = 0;
  const BUSY_STALE_MS = 45_000;
  const isBusyNow = () => {
    if (!activeTask) return false;
    if (activeTask.phase === 'writing' && Date.now() - activeTask.at > BUSY_STALE_MS) {
      activeTask = null;
      return false;
    }
    return true;
  };
  const exclusive = async fn => {
    if (isBusyNow()) throw new EntryError('Lần nhập hoặc gỡ trước chưa xong, xin chờ một lát', 'busy');
    const token = ++sessionGen;
    const task = { token, phase: 'confirm', at: Date.now() };
    activeTask = task;
    const markWriting = () => {
      if (activeTask === task) {
        task.phase = 'writing';
        task.at = Date.now();
      }
    };
    const assertSession = () => {
      if (activeTask !== task && sessionGen !== token) {
        throw new EntryError('Thao tác này đã quá giờ hoặc bị đóng, đã dừng các bước ghi còn lại', 'session-expired');
      }
    };
    try {
      return await fn({ markWriting, assertSession });
    } finally {
      if (activeTask === task) activeTask = null;
    }
  };
  /** 浮层关闭或超时后释放卡死的 busy 状态（写入中的超期任务交由 sessionGen 拦截，不踩新操作） */
  const onOverlayClose = () => {
    if (!activeTask) return;
    if (activeTask.phase === 'confirm' || Date.now() - activeTask.at > 15_000) {
      sessionGen += 1;
      activeTask = null;
    }
  };
  const ownScriptId = () => tv.scriptId();
  const assertSameChar = (expectedCharId, expectedCharName, action = 'ghi vào') => {
    if (tv.charId() !== expectedCharId) {
      throw new EntryError(`SillyTavern đã đổi nhân vật giữa chừng (trước đó là “${expectedCharName || expectedCharId}”), đã dừng thao tác ${action} để khỏi ghi nhầm thẻ`, 'char-changed');
    }
  };

  async function statesFor(local, state, work, parts) {
    const mine = findRecord(state, work.id, local.charId);
    const mineKeys = new Set(mine ? mine.items.map(it => it.locKey).filter(Boolean) : []);
    const own = ownScriptId();
    const out = new Map();
    const saveParts = parts.filter(p => p.kind === 'save');
    const savesNote = saveParts.length ? saveRoom(work, saveParts.length) : null;
    for (const p of parts) out.set(p.id, p.kind === 'save' ? savesNote : await partState(local, state, work, mineKeys, own, p));
    return { mine, states: out };
  }

  /** 存档放不放得下：同一作品旧版装的会先撤掉，其余的加上这次的不能超过上限（要么全装，要么全不装） */
  function saveRoom(work, count) {
    if (!saves) return { state: 'missing', note: 'Không tìm thấy chức năng bản lưu mở đầu, bản lưu sẽ bỏ qua' };
    const rest = saves.list().filter(x => !(x.Nguồn && x.Nguồn.作品 === work.id)).length;
    if (rest + count > saves.LIMIT) return { state: 'missing', note: `Bản lưu đã đầy (hiện có ${rest} bản, tối đa ${saves.LIMIT}): trước hết hãy vào “Tải bản lưu” ở trang mở đầu xoá vài bản, lần này bản lưu sẽ bỏ qua` };
    return { state: 'ready', note: 'Sẽ xuất hiện trong “Tải bản lưu” ở trang mở đầu' };
  }

  async function hello() {
    const v = tv.version();
    let character = null;
    let target = false;
    try {
      const local = new Local(tv);
      character = { name: local.charName };
      target = await isTarget(local);
    } catch {
      // 没开角色也能打开工坊逛
    }
    return { entryVersion: ENTRY_VERSION, st: v.st, th: v.th, character, isTarget: target, records: readState(tv).records.length };
  }

  async function preflight(input) {
    const work = checkWork(input?.work);
    const parts = checkParts(input?.parts);
    const local = new Local(tv);
    const state = readState(tv);
    const { mine, states } = await statesFor(local, state, work, parts);
    const out = {};
    for (const [id, s] of states) out[id] = s.note ? { state: s.state, note: s.note } : { state: s.state };
    return { character: { name: local.charName }, record: mine ? { version: mine.version } : null, parts: out, primaryBook: local.primary, isTarget: await isTarget(local) };
  }

  const recordRow = r => ({
    workId: r.workId,
    charId: r.charId,
    title: r.title,
    author: r.author?.name ?? '',
    version: r.version,
    importedAt: r.importedAt,
    character: r.charName,
    parts: r.items.length,
    failed: r.failed?.length ?? 0,
    status: r.status,
    // 一键重装用：同一版本照原来选的那些项装；换了新版本按种类和名字认
    partIds: r.items.map(it => it.partId).filter(Number.isInteger),
    picks: r.items.map(it => ({ kind: it.kind, name: it.name })),
  });

  function records() {
    return { items: readState(tv).records.map(recordRow) };
  }

  /**
   * 导入记录 + 每条现在的状况（要读世界书、算哈希，比 records 慢）：
   * here 装在当前角色上；health 当前角色上的记录还在不在（stale＝卡更新后失效）；orphan 装它的角色已经不在酒馆里了
   */
  async function recordsHealth() {
    const state = readState(tv);
    let local = null;
    try {
      local = new Local(tv);
    } catch {
      // 没开角色：只给列表
    }
    const ids = tv.charIds?.() ?? null;
    const items = [];
    for (const r of state.records) {
      const here = Boolean(local && r.charId === local.charId);
      let health = null;
      if (here) {
        const h = await recordHealth(local, r);
        health = { tracked: h.tracked, ok: h.ok, changed: h.changed, lost: h.lost, stale: h.stale };
      }
      items.push({ ...recordRow(r), here, health, orphan: !here && Array.isArray(ids) && !ids.includes(r.charId) });
    }
    return { items, character: local ? { name: local.charName, isTarget: await isTarget(local) } : null };
  }

  /** 装它的角色已经被删了的记录：只撤全局里的头像、气运、武魂、存档登记和备份，不碰任何角色（调用方负责排队和确认） */
  async function forgetOrphan(rec, state) {
    assertWritableState(state);
    const problems = [];
    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeSouls(tv, rec)));
    // 存档只按作品记：同一个作品别的角色上还装着存档，就别删
    const shared = state.records.some(r => r !== rec && r.workId === rec.workId && r.items.some(it => it.kind === 'save'));
    if (rec.items.some(it => it.kind === 'save') && saves && !shared) {
      const r = await saves.removeByWork(rec.workId);
      if (!r.ok) problems.push(`Chưa xoá được bản lưu: ${r.error}`);
    }
    state.records = state.records.filter(r => r !== rec);
    await writeState(tv, state);
    const still = new Set(state.records.flatMap(r => r.items.map(it => it.backup)).filter(Boolean));
    try {
      await deleteBackups(tv, new Set(rec.items.map(it => it.backup).filter(b => b && !still.has(b))));
    } catch (err) {
      console.warn('[Xưởng sáng tạo Đấu La] Dọn sao lưu thất bại', err);
    }
    return problems;
  }

  /**
   * 卸载一条记录（调用方负责排队和确认）。导入新版前也用它先撤旧版。
   * repair：玩家点的“重装”——变了的项一律当作已被新卡盖掉，不还原旧原版
   */
  async function uninstallRecord(workId, charId, { repair = false } = {}) {
    const local = new Local(tv);
    if (charId !== local.charId) throw new EntryError('Hãy chuyển sang nhân vật đã cài tác phẩm này rồi hãy gỡ', 'other-character');
    const state = readState(tv);
    assertWritableState(state);
    const idx = state.records.findIndex(r => r.workId === workId && r.charId === charId);
    if (idx < 0) return { problems: [] };
    const rec = state.records[idx];
    const later = state.records.slice(idx + 1);
    const problems = [];
    const dropBackups = new Set();
    const own = [];
    const health = await recordHealth(local, rec);
    const skip = skipOf(health, repair);
    const gone = [];

    for (const it of rec.items) {
      let upper = null;
      if (it.locKey) {
        for (const r of later) {
          upper = r.items.find(x => x.locKey === it.locKey) ?? null;
          if (upper) break;
        }
      }
      if (upper) {
        // 上面还有别的作品改过这一项：现状不动，把还原到底的备份交给它
        if (upper.backup) dropBackups.add(upper.backup);
        upper.backup = it.backup;
        upper.restore = mergeRestore(it.restore, upper.restore);
        continue;
      }
      if (skip.has(it)) {
        // 已经不是装上时的东西了：不删、不还原，旧原版的备份也没用了
        gone.push(it);
        if (it.backup) dropBackups.add(it.backup);
        continue;
      }
      own.push(it);
      if (it.backup) dropBackups.add(it.backup);
    }
    if (gone.length) {
      const names = gone.slice(0, 4).map(it => `「${it.name}」`).join('、') + (gone.length > 4 ? ` 等 ${gone.length} mục` : '');
      problems.push(
        health.stale || repair
          ? `${names}已经被更新后的卡换掉了：没有动它们，也没有把旧原版还原回去`
          : `${names}在酒馆里已经找不到（或位置上换成了别的东西），没有动它`,
      );
    }
    const backups = await readBackups(tv, new Set(own.map(it => it.backup).filter(Boolean)));

    // 条目：每本世界书写一次（先写角色侧世界书/正则/脚本；写完每本绕过缓存二次验盘确认磁盘已真正还原/移除，防 HTTP 500 假成功删光备份）
    const ownEntryGroups = groupBy(own.filter(it => it.kind === 'entry' && it.loc), it => it.loc.book);
    const needBookLease = ownEntryGroups.size > 0 || Boolean(rec.createdBook && rec.book);
    const bookLease = needBookLease && typeof tv.acquireBookLease === 'function' ? tv.acquireBookLease('workshop') : null;
    if (needBookLease && typeof tv.acquireBookLease === 'function' && !bookLease) {
      throw new EntryError('Worldbook đang được ghi, chờ một chút rồi thử lại', 'book-busy');
    }
    try {
      for (const [book, items] of ownEntryGroups) {
        if (!tv.bookNames().includes(book)) {
          problems.push(`Worldbook «${book}» đã mất, ${items.length} mục bên trong không thể khôi phục`);
          continue;
        }
        assertSameChar(charId, local.charName, 'Gỡ');
        const expectations = [];
        await tv.updateBook(book, async entries => {
          const drop = new Set();
          const extra = [];
          for (const it of items) {
            const i = entries.findIndex(e => e.uid === it.loc.uid);
            const cur = i >= 0 ? entries[i] : null;
            const d = await decide('entry', it, cur, backups.get(it.backup));
            if (d.note) problems.push(d.note);
            if (d.act === 'remove') {
              drop.add(cur);
              if (cur) expectations.push({ act: 'remove', uid: cur.uid, name: cur.name, content: cur.content });
            } else if (d.act === 'retire') {
              const retired = { ...cur, name: retireName(cur.name), enabled: false };
              entries[i] = retired;
              expectations.push({ act: 'retire', uid: cur.uid, name: retired.name, content: cur.content });
            } else if (d.act === 'add') {
              extra.push({ ...d.value });
              expectations.push({ act: 'add', name: d.value.name, content: d.value.content });
            } else if (d.act === 'set') {
              if (d.copy) extra.push({ ...cur, uid: undefined, name: retireName(cur.name), enabled: false });
              entries[i] = { ...d.value, uid: cur.uid };
              expectations.push({ act: 'set', uid: cur.uid, name: d.value.name, content: d.value.content, enabled: d.value.enabled !== false });
            }
          }
          return entries.filter(e => !drop.has(e)).concat(extra);
        });

        // 绕过内存缓存直连磁盘核验每项还原是否真正落盘（拦住 ST saveWorldInfo 对 HTTP 500 静默吞错）
        if (expectations.length) {
          const diskReader = typeof tv.savedBookEntries === 'function' ? tv.savedBookEntries : tv.savedEntries;
          if (typeof diskReader === 'function') {
            let diskRows;
            try {
              diskRows = await diskReader(book);
            } catch (err) {
              throw new EntryError(`Kiểm tra sau khi gỡ: worldbook “${book}” chưa lưu được xuống đĩa (${err?.message || err}), đã giữ bản ghi nhập và bản sao lưu gốc, hãy thử lại`, 'uninstall-save-failed');
            }
            const hasUid = diskRows.some(r => r && r.uid != null);
            const byUid = hasUid ? new Map(diskRows.map(r => [r.uid, r])) : null;
            for (const exp of expectations) {
              let ok = false;
              if (exp.act === 'remove') {
                ok = byUid ? !byUid.has(exp.uid) : !diskRows.some(r => r.name === exp.name && r.content === exp.content);
              } else if (exp.act === 'retire') {
                const hit = byUid ? byUid.get(exp.uid) : diskRows.find(r => r.name === exp.name && r.content === exp.content);
                ok = Boolean(hit && hit.name === exp.name && (hit.enabled === undefined || hit.enabled === false));
              } else if (exp.act === 'set') {
                const hit = byUid ? byUid.get(exp.uid) : diskRows.find(r => r.name === exp.name && r.content === exp.content);
                ok = Boolean(hit && hit.name === exp.name && hit.content === exp.content && (hit.enabled === undefined || hit.enabled === exp.enabled));
              } else if (exp.act === 'add') {
                ok = diskRows.some(r => r.name === exp.name && r.content === exp.content);
              }
              if (!ok) {
                throw new EntryError(`Worldbook «${book}”: thay đổi khi gỡ chưa lưu được (SillyTavern lưu lỗi), đã giữ bản ghi nhập và bản sao lưu gốc, hãy gỡ lại`, 'uninstall-save-failed');
              }
            }
          }
        }
      }

      // 作品自带的独立世界书：空了就解绑并删掉，还有你自己加的或改过的条目就留着
      if (rec.createdBook && rec.book) {
        assertSameChar(charId, local.charName, 'Gỡ');
        if (!(await dropEmptyBook(tv, rec.book))) {
          problems.push(`Worldbook «${rec.book}» còn có mục bạn tự thêm hoặc đã sửa, giữ lại không xoá`);
        }
      }
    } finally {
      tv.releaseBookLease?.(bookLease);
    }

    const regexItems = own.filter(it => it.kind === 'regex' && it.loc);
    if (regexItems.length) {
      assertSameChar(charId, local.charName, 'Gỡ');
      await tv.updateRegexes(async list => {
        const drop = new Set();
        const extra = [];
        const ids = new Set(list.map(r => r.id));
        for (const it of regexItems) {
          const i = list.findIndex(r => r.id === it.loc.id);
          const cur = i >= 0 ? list[i] : null;
          const d = await decide('regex', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') list[i] = { ...cur, script_name: retireName(cur.script_name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, id: uuid(), script_name: retireName(cur.script_name), enabled: false });
            list[i] = { ...d.value, id: cur.id };
          }
        }
        return list.filter(r => !drop.has(r)).concat(extra);
      });
    }

    const scriptItems = own.filter(it => it.kind === 'script' && it.loc);
    if (scriptItems.length) {
      assertSameChar(charId, local.charName, 'Gỡ');
      await tv.updateScripts(async trees => {
        const drop = new Set();
        const extra = [];
        const ids = new Set(flatScripts(trees).map(s => s.id));
        for (const it of scriptItems) {
          const slot = scriptSlot(trees, it.loc.id);
          const cur = slot ? slot.list[slot.i] : null;
          const d = await decide('script', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') slot.list[slot.i] = { ...cur, name: retireName(cur.name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, id: uuid(), name: retireName(cur.name), enabled: false });
            slot.list[slot.i] = { ...d.value, id: cur.id };
          }
        }
        const prune = list => list.filter(s => !drop.has(s)).map(t => (t?.type === 'folder' && Array.isArray(t.scripts) ? { ...t, scripts: prune(t.scripts) } : t));
        return prune(trees).concat(extra);
      });
    }

    // 头像、气运、武魂、存档：不动原版，删掉这条记录装的就行；开局存档按作品共享，别的角色还装着时不能误删
    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeSouls(tv, rec)));
    const sharedSave = state.records.some(r => r !== rec && r.workId === rec.workId && r.items.some(it => it.kind === 'save'));
    if (rec.items.some(it => it.kind === 'save') && !sharedSave) {
      if (!saves) problems.push('Không tìm thấy chức năng bản lưu mở đầu, bản lưu do tác phẩm này cài chưa được xoá');
      else {
        const r = await saves.removeByWork(rec.workId);
        if (!r.ok) problems.push(`Chưa xoá được bản lưu: ${r.error}`);
      }
    }

    state.records.splice(idx, 1);
    await writeState(tv, state);
    try {
      await deleteBackups(tv, dropBackups);
    } catch (err) {
      console.warn('[Xưởng sáng tạo Đấu La] Dọn sao lưu thất bại', err);
    }
    return { problems };
  }

  /** 校验网页传来的一个作品：内容和校验码对得上、头像图片对得上，代码标记在本地重新算（不信网页给的）。不碰酒馆 */
  async function prepareImport(input) {
    const work = checkWork(input?.payload?.work);
    const parts = checkParts(input?.payload?.parts);
    const raw = new Map(input.payload.parts.map(p => [p.id, p]));
    const chosen = new Set((Array.isArray(input.selected) ? input.selected : []).map(Number).filter(Number.isInteger));
    const picked = parts.filter(p => chosen.has(p.id));
    if (!picked.length) throw new EntryError('Chưa chọn mục nào', 'empty');

    // 内容和校验码必须对得上；代码标记在本地重新算，不信网页给的
    const images = input.payload.images && typeof input.payload.images === 'object' ? input.payload.images : {};
    for (const p of picked) {
      if (p.op === 'disable') continue;
      let data;
      try {
        data = normalizePart(p.kind, raw.get(p.id).data);
      } catch (err) {
        if (err instanceof PartError) throw new EntryError(`「${p.name}» định dạng không đúng: ${err.message}`, 'bad-payload');
        throw err;
      }
      const v4Hash = await sha256Hex(hashInput(p.kind, data));
      const hashOk = v4Hash === p.hash || (await sha256Hex(hashInput(p.kind, raw.get(p.id).data))) === p.hash || (p.kind === 'script' && (await sha256Hex(legacyScriptHashInput(data))) === p.hash);
      if (!hashOk) throw new EntryError(`「${p.name}» có nội dung không khớp mã kiểm tra, đã dừng nhập, không thay đổi gì`, 'bad-payload');
      p.hash = v4Hash;
      if (p.kind === 'avatar') {
        // 头像的身份和图片也要对得上：图片按内容哈希核对
        if (`${data.全名}|${data['Biến thể']}` !== p.key) throw new EntryError(`Avatar «${p.name}» có tên nhân vật không khớp, đã dừng nhập`, 'bad-payload');
        let bytes;
        try {
          bytes = bytesOf(images[data.图]);
        } catch {
          bytes = null;
        }
        if (!bytes?.length || hexOf(sha256Bytes(bytes)) !== data.图) throw new EntryError(`Avatar «${p.name}» có ảnh bị thiếu hoặc không khớp, đã dừng nhập, không thay đổi gì`, 'bad-payload');
      }
      p.data = data;
      p.code = analyzeCode(p.kind, data);
      if (p.kind === 'script') p.core = isCoreScript(data.name) || isCoreScript(p.target?.name);
    }
    for (const p of picked) if (p.kind === 'script' && p.op === 'disable') p.core = isCoreScript(p.target?.name);
    if (picked.some(p => p.kind === 'entry' && isManagedExtEntry(p.data?.name ?? p.name))) {
      work.wbMode = 'merge';
      work.bookName = null;
    }

    return { work, picked, images };
  }

  const bookOf = (work, local) => (work.wbMode === 'separate' ? { mode: 'separate', name: work.bookName || work.title } : { mode: 'merge', name: local.primary });
  const importItems = (picked, states) =>
    picked.map(p => ({
      name: p.name,
      kind: p.kind,
      op: p.op,
      target: p.target?.name ?? null,
      state: states.get(p.id).state,
      note: states.get(p.id).note ?? null,
      code: p.code ?? { flag: 'none', urls: [], hiddenChars: false },
      core: !!p.core,
    }));

  /** progress(stage)：玩家在酒馆里确认以后告诉网页「开始写了」（大卡写一次要十几秒） */
  async function importLocal(input, progress = () => {}) {
    const pl = input && typeof input === 'object' ? input.payload : null;
    if (!pl || !Array.isArray(pl.parts)) throw new EntryError('File này không phải gói Xưởng (thiếu payload.parts)', 'bad-payload');
    for (const p of pl.parts) {
      if (!p || p.op === 'disable' || !p.data) continue;
      try {
        p.hash = await sha256Hex(hashInput(p.kind, normalizePart(p.kind, p.data)));
      } catch {
        // importWork reports the malformed part by name
      }
    }
    const sel = Array.isArray(input.selected) && input.selected.length ? input.selected : pl.parts.map(p => p && p.id);
    return importWork({ payload: pl, selected: sel }, progress);
  }
  async function importWork(input, progress = () => {}) {
    return exclusive(async ({ markWriting, assertSession }) => {
      const prep = await prepareImport(input);
      const local = new Local(tv);
      const initialCharId = local.charId;
      const initialCharName = local.charName;
      const state = readState(tv);
      assertWritableState(state);
      const { mine, states } = await statesFor(local, state, prep.work, prep.picked);
      const ok = await confirm({
        type: 'import',
        work: prep.work,
        character: initialCharName,
        book: bookOf(prep.work, local),
        existing: mine ? { version: mine.version } : null,
        items: importItems(prep.picked, states),
      });
      if (!ok) throw new EntryError('Đã hủy nhập trong SillyTavern', 'cancelled');
      assertSession();
      assertSameChar(initialCharId, initialCharName, 'Nhập');
      markWriting();
      progress('writing');
      return applyImport(prep, { repair: input?.repair === true, expectedCharId: initialCharId, expectedCharName: initialCharName });
    });
  }

  /**
   * 确认之后真正写酒馆（调用方负责排队）。装过旧版就先撤旧版；repair 见 uninstallRecord；
   * orphans：同一作品装在已删角色上的旧记录，先清掉它们的全局登记，免得存档重复
   */
  async function applyImport({ work, picked, images }, { repair = false, orphans = [], expectedCharId = null, expectedCharName = '' } = {}) {
    const problems = [];
    if (expectedCharId) assertSameChar(expectedCharId, expectedCharName, 'Nhập');
    let local = new Local(tv);
    const lockedCharId = expectedCharId || local.charId;
    const lockedCharName = expectedCharName || local.charName;
    let state = readState(tv);
    assertWritableState(state);
    for (const rec of orphans) {
      const cur = readState(tv);
      assertWritableState(cur);
      const same = cur.records.find(r => r.workId === rec.workId && r.charId === rec.charId);
      if (same) problems.push(...(await forgetOrphan(same, cur)));
    }
    assertSameChar(lockedCharId, lockedCharName, 'Nhập');
    state = readState(tv);
    assertWritableState(state);
    const mine = findRecord(state, work.id, local.charId);
    if (mine) {
      problems.push(...(await uninstallRecord(mine.workId, mine.charId, { repair })).problems);
      assertSameChar(lockedCharId, lockedCharName, 'Nhập');
      local = new Local(tv);
      state = readState(tv);
      assertWritableState(state);
    }
    const { states } = await statesFor(local, state, work, picked);

    const steps = [];
    let skipped = 0;
    for (const p of picked) {
      const s = states.get(p.id);
      if (s.state === 'missing' || s.state === 'same') skipped++;
      else steps.push({ p, hit: s.hit ?? null });
    }
    if (!steps.length) {
      if (mine) notify(mine.items.map(it => it.kind));
      return { applied: 0, skipped, failed: [], record: null, problems };
    }

    // 先备份、先记账，再动手
    const backups = [];
    const record = {
      workId: work.id,
      title: work.title,
      author: work.author,
      version: work.version,
      importedAt: Date.now(),
      charId: local.charId,
      charName: local.charName,
      cardVer: await local.version(),
      wbMode: work.wbMode,
      book: null,
      createdBook: false,
      status: 'applying',
      items: [],
      failed: [],
    };
    for (const s of steps) {
      const { p, hit } = s;
      const backup = hit ? randomHex(6) : null;
      if (backup) backups.push({ id: backup, kind: p.kind, name: p.target.name, data: plain(hit.obj) });
      s.it = {
        partId: p.id,
        kind: p.kind,
        op: p.op,
        name: p.name,
        target: p.target ? { key: p.target.key, name: p.target.name } : null,
        loc: hit ? hit.loc : null,
        locKey: hit ? hit.locKey : null,
        hash: p.op === 'disable' ? hit.hash : p.hash,
        backup,
        restore: p.op === 'add' ? 'remove' : p.op === 'replace' ? 'content' : 'enabled',
        done: false,
      };
      record.items.push(s.it);
    }
    await writeBackups(tv, backups);
    state.records.push(record);
    await writeState(tv, state);

    // 条目：改原版的一次写完，再加新条目（写主书期间持租约锁防剧情窗口并发互踩）
    const entryMods = steps.filter(s => s.p.kind === 'entry' && s.p.op !== 'add');
    const entryAdds = steps.filter(s => s.p.kind === 'entry' && s.p.op === 'add');
    let addBookTarget = null;
    let addBookBeforeUids = null;
    const impBookLease = (entryMods.length || entryAdds.length) ? (tv.acquireBookLease?.('workshop') ?? null) : null;
    try {
      if (entryMods.length) {
        await guard(entryMods, () =>
          tv.updateBook(local.primary, async entries => {
            for (const s of entryMods) {
              const i = entries.findIndex(e => e.uid === s.hit.loc.uid);
              if (i < 0 || (await hashOf('entry', entries[i])) !== s.hit.hash) {
                s.it.fail = CHANGED;
                continue;
              }
              const cur = entries[i];
              entries[i] = s.p.op === 'replace'
                ? keepSwitch({ ...s.p.data, name: cur.name, strategy: s.p.data.strategy && cur.strategy ? { ...s.p.data.strategy, keys: [...new Set([...(cur.strategy.keys || []), ...(s.p.data.strategy.keys || [])])] } : s.p.data.strategy, uid: cur.uid, ...(cur.extra ? { extra: cur.extra } : {}), ...(cur.extensions ? { extensions: cur.extensions } : {}) }, cur)
                : { ...cur, enabled: false };
              s.ok = true;
            }
            return entries;
          }),
        );
      }

      if (entryAdds.length) {
        await guard(entryAdds, async () => {
          let book = local.primary;
          if (work.wbMode === 'separate') {
            book = uniqueBookName(tv.bookNames(), work.bookName || work.title);
            await tv.createBook(book);
            record.createdBook = true;
            addBookBeforeUids = new Set();
          } else {
            addBookBeforeUids = new Set((await local.book(book)).map(e => e.uid));
          }
          addBookTarget = book;
          record.book = book;
          await writeState(tv, state);
          const { new_entries: added } = await tv.addEntries(
            book,
            entryAdds.map(s => s.p.data),
          );
          entryAdds.forEach((s, k) => {
            const uid = added?.[k]?.uid;
            if (uid == null) return;
            s.it.loc = { book, uid };
            s.it.locKey = entryKey(book, uid);
            s.ok = true;
          });
        });
        if (record.createdBook && entryAdds.some(s => s.ok)) {
          try {
            assertSameChar(lockedCharId, lockedCharName, 'Gắn worldbook riêng');
            const cb = tv.charBooks() ?? {};
            await tv.rebindBooks({ primary: cb.primary ?? null, additional: [...(cb.additional ?? []).filter(n => n !== record.book), record.book] });
          } catch (err) {
            problems.push(`Worldbook mới «${record.book}» chưa gắn được vào nhân vật (${err?.message || err}), hãy tự thêm vào trong cài đặt worldbook của nhân vật`);
          }
        } else if (record.createdBook) {
          let dropped = false;
          try {
            if (tv.charId() === lockedCharId) dropped = await dropEmptyBook(tv, record.book);
          } catch {
            dropped = false;
          }
          if (dropped) record.createdBook = false;
        }
      }
    } finally {
      tv.releaseBookLease?.(impBookLease);
    }

    const regexSteps = steps.filter(s => s.p.kind === 'regex');
    if (regexSteps.length) {
      await guard(regexSteps, () => {
        assertSameChar(lockedCharId, lockedCharName, 'Ghi regex');
        return tv.updateRegexes(async list => {
          const ids = new Set(list.map(r => r.id));
          for (const s of regexSteps) {
            if (s.p.op === 'add') {
              const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
              ids.add(id);
              list.push({ ...s.p.data, id });
              s.it.loc = { id };
              s.it.locKey = charKey(local.charId, 'regex', id);
              s.ok = true;
              continue;
            }
            const i = list.findIndex(r => r.id === s.hit.loc.id);
            if (i < 0 || (await hashOf('regex', list[i])) !== s.hit.hash) {
              s.it.fail = CHANGED;
              continue;
            }
            list[i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: list[i].id }, list[i]) : { ...list[i], enabled: false };
            s.ok = true;
          }
          return list;
        });
      });
    }

    // 头像：图片按哈希存进酒馆（同一张只传一次），再一次性登记
    const avatarSteps = steps.filter(s => s.p.kind === 'avatar');
    if (avatarSteps.length) {
      const srcOf = new Map();
      for (const hash of new Set(avatarSteps.map(s => s.p.data.图))) {
        try {
          srcOf.set(hash, await tv.uploadImage(AVATAR_DIR, hash, images[hash]));
        } catch (err) {
          for (const s of avatarSteps) if (s.p.data.图 === hash) s.it.fail = `Chưa lưu được ảnh vào SillyTavern: ${err?.message || err}`;
        }
      }
      const ready = avatarSteps.filter(s => srcOf.has(s.p.data.图));
      if (ready.length) {
        await guard(ready, () =>
          writeAvatarRows(tv, rows => {
            const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
            const add = ready.map(s => ({
              key: s.p.key,
              全名: s.p.data.全名,
              'Biến thể': s.p.data['Biến thể'],
              图: s.p.data.图,
              src: srcOf.get(s.p.data.图),
              作品: work.id,
              作品名: work.title,
              角色: local.charId,
            }));
            for (const s of ready) {
              s.it.loc = { key: s.p.key };
              s.it.src = srcOf.get(s.p.data.图);
              s.ok = true;
            }
            return keep.concat(add);
          }),
        );
      }
    }

    // 气运词条包：写入全局变量「斗罗工坊气运」与 localStorage 备份
    const luckSteps = steps.filter(s => s.p.kind === 'luck');
    if (luckSteps.length) {
      await guard(luckSteps, () =>
        writeLuckRows(tv, rows => {
          const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
          const add = luckSteps.map((s, ord) => {
            const key = `${work.id}:${ord}`;
            s.it.loc = { key };
            s.ok = true;
            return {
              key,
              Tên_gói: s.p.data.Tên_gói,
              Từ_điều: s.p.data.Từ_điều,
              作品: work.id,
              作品名: work.title,
              版本: work.version,
              角色: local.charId,
            };
          });
          return keep.concat(add);
        }),
      );
    }

    // 工坊武魂包：写入全局变量「斗罗工坊武魂」与 localStorage 备份
    const soulSteps = steps.filter(s => s.p.kind === 'soul');
    if (soulSteps.length) {
      await guard(soulSteps, () =>
        writeSoulRows(tv, rows => {
          const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
          const add = soulSteps.map((s, ord) => {
            const key = `${work.id}:soul:${ord}`;
            s.it.loc = { key };
            s.ok = true;
            return {
              key,
              Tên_gói: s.p.data.Tên_gói,
              Võ_hồn: s.p.data.Võ_hồn,
              作品: work.id,
              作品名: work.title,
              版本: work.version,
              角色: local.charId,
            };
          });
          return keep.concat(add);
        }),
      );
    }

    // 存档：整批放进开局页的存档列表（放不下就一条都不放）
    const saveSteps = steps.filter(s => s.p.kind === 'save');
    if (saveSteps.length) {
      await guard(saveSteps, async () => {
        const r = await saves.addFromWork(
          { id: work.id, title: work.title, version: work.version },
          saveSteps.map(s => ({ 名: s.p.data.名, 草稿: s.p.data.草稿 })),
        );
        if (!r.ok) throw new Error(r.error);
        saveSteps.forEach((s, k) => {
          s.it.loc = { id: r.ids[k] };
          s.ok = true;
        });
      });
    }

    const scriptSteps = steps.filter(s => s.p.kind === 'script');
    if (scriptSteps.length) {
      await guard(scriptSteps, () => {
        assertSameChar(lockedCharId, lockedCharName, 'Ghi script');
        return tv.updateScripts(async trees => {
          const ids = new Set(flatScripts(trees).map(x => x.id));
          for (const s of scriptSteps) {
            if (s.p.op === 'add') {
              const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
              ids.add(id);
              trees.push({ ...s.p.data, id });
              s.it.loc = { id };
              s.it.locKey = charKey(local.charId, 'script', id);
              s.ok = true;
              continue;
            }
            const slot = scriptSlot(trees, s.hit.loc.id);
            if (!slot || (await hashOf('script', slot.list[slot.i])) !== s.hit.hash) {
              s.it.fail = CHANGED;
              continue;
            }
            const cur = slot.list[slot.i];
            slot.list[slot.i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: cur.id }, cur) : { ...cur, enabled: false };
            s.ok = true;
          }
          return trees;
        });
      });
    }

    // 读回来核对，记下实际存进去的样子；若半途写世界书/正则/脚本抛错，先回读实际内容，无法确认未改动时绝不删记录与备份
    let after = null;
    try {
      const cand = new Local(tv);
      if (cand.charId === local.charId) after = cand;
    } catch {
      // 期间切角色或读取失败：按无法确认未改动处理
    }
    const savedIds = saveSteps.length && saves ? new Set(saves.list().filter(x => x.Nguồn?.作品 === work.id).map(x => x.id)) : new Set();
    const preserveForBackup = new Set();
    const matchedAddUids = new Set();

    for (const s of steps) {
      if (s.ok && !s.it.fail) {
        if (s.p.kind === 'avatar' || s.p.kind === 'save' || s.p.kind === 'luck' || s.p.kind === 'soul') {
          const there =
            s.p.kind === 'avatar'
              ? (after ? after.avatarRows() : readAvatarRows(tv)).some(r => r.key === s.p.key && r.作品 === work.id && r.角色 === local.charId)
              : s.p.kind === 'luck'
                ? (after ? after.luckRows() : readLuckRows(tv)).some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
                : s.p.kind === 'soul'
                  ? (after ? after.soulRows() : readSoulRows(tv)).some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
                  : savedIds.has(s.it.loc.id);
          if (there) s.it.done = true;
          else s.it.fail = 'Sau khi ghi không tìm thấy, có thể ghi chưa thành công';
          continue;
        }
        let live = null;
        let readFailed = !after;
        if (after) {
          try {
            live = await liveAt(after, s.it);
          } catch {
            readFailed = true;
          }
        }
        if (readFailed) {
          s.it.fail = 'Ghi xong nhưng đọc lại thất bại, đã giữ bản ghi nhập và bản sao lưu gốc';
          preserveForBackup.add(s);
          continue;
        }
        if (!live) {
          s.it.fail = 'Sau khi ghi không tìm thấy, có thể ghi chưa thành công';
          if (s.it.backup) preserveForBackup.add(s);
          continue;
        }
        s.it.hash = live.hash;
        s.it.done = true;
        continue;
      }

      // 写入抛错（如两步写世界书在 saveWorldInfo 阶段失败）：回读判断实际是否已改动
      if (s.writeErr && TRACKED.has(s.p.kind)) {
        if (s.hit) {
          let live = null;
          let readFailed = !after;
          if (after) {
            try {
              live = await liveAt(after, s.it);
            } catch {
              readFailed = true;
            }
          }
          const sameEnabled = live != null && (live.obj.enabled !== false) === (s.hit.obj.enabled !== false);
          const confirmedUntouched = !readFailed && live != null && live.hash === s.hit.hash && sameEnabled;
          if (!confirmedUntouched) {
            if (live) s.it.hash = live.hash;
            preserveForBackup.add(s);
          }
        } else if (s.p.kind === 'entry' && addBookTarget) {
          let bookEntries = null;
          let readFailed = !after;
          if (after) {
            try {
              bookEntries = await after.book(addBookTarget);
            } catch {
              readFailed = true;
            }
          }
          if (readFailed || !bookEntries) {
            preserveForBackup.add(s);
          } else {
            for (const e of bookEntries) {
              if ((addBookBeforeUids && addBookBeforeUids.has(e.uid)) || matchedAddUids.has(e.uid)) continue;
              if (sameName('entry', e, s.p.name) && (await after.hash('entry', e)) === s.p.hash) {
                matchedAddUids.add(e.uid);
                s.it.loc = { book: addBookTarget, uid: e.uid };
                s.it.locKey = entryKey(addBookTarget, e.uid);
                s.it.hash = s.p.hash;
                preserveForBackup.add(s);
                break;
              }
            }
          }
        } else if (s.it.loc) {
          let live = null;
          let readFailed = !after;
          if (after) {
            try {
              live = await liveAt(after, s.it);
            } catch {
              readFailed = true;
            }
          }
          if (readFailed || live) {
            if (live) s.it.hash = live.hash;
            preserveForBackup.add(s);
          }
        }
      }
    }

    const keepStep = s => s.it.done || preserveForBackup.has(s);
    const failed = steps.filter(s => !s.it.done).map(s => ({ name: s.it.name, reason: s.it.fail || 'Chưa ghi vào được' }));
    const keptSteps = steps.filter(keepStep);
    const keptBackups = new Set(keptSteps.map(s => s.it.backup).filter(Boolean));
    const unused = new Set(steps.filter(s => !keepStep(s) && s.it.backup && !keptBackups.has(s.it.backup)).map(s => s.it.backup));
    record.items = keptSteps.map(s => s.it);
    for (const s of keptSteps) {
      if (s.it.done) delete s.it.fail;
      else s.it.uncertain = true;
    }
    record.failed = failed;
    if (preserveForBackup.size) {
      problems.push('Lỗi giữa chừng khi ghi và không chắc bản gốc còn nguyên: đã giữ bản ghi nhập và bản sao lưu gốc, có thể gỡ để khôi phục trong “Lịch sử nhập”');
    }
    if (record.items.length) {
      record.status = preserveForBackup.size ? 'partial' : 'ok';
    } else {
      state.records = state.records.filter(r => r !== record);
      if (record.createdBook && tv.charId() === lockedCharId) await dropEmptyBook(tv, record.book);
      // 一项都没成且确认未留脏改动：已经登记的头像、气运、武魂、放进去的存档也撤掉，不留没有记录管的东西
      if (avatarSteps.some(s => s.ok)) problems.push(...(await removeAvatars(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'avatar' }] })));
      if (luckSteps.some(s => s.ok)) await removeLucks(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'luck' }] });
      if (soulSteps.some(s => s.ok)) await removeSouls(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'soul' }] });
      const sharedSave = state.records.some(r => r !== record && r.workId === work.id && r.items.some(it => it.kind === 'save'));
      if (saveSteps.some(s => s.ok) && !sharedSave) await saves.removeByWork(work.id);
    }
    await writeState(tv, state);
    try {
      await deleteBackups(tv, unused);
    } catch (err) {
      console.warn('[Xưởng sáng tạo Đấu La] Dọn sao lưu thất bại', err);
    }
    const appliedCount = keptSteps.filter(s => s.it.done).length;
    notify(record.items.map(it => it.kind).concat(mine ? mine.items.map(it => it.kind) : []));
    return { applied: appliedCount, skipped, failed, record: record.items.length ? { version: record.version } : null, problems };
  }

  /** 通知卡里别的脚本：头像库重叠一次、气运池重建一次、开局页与扩展注册表刷新一次（出错不影响导入结果） */
  function notify(kinds) {
    const set = new Set(kinds);
    if (!set.size) return;
    try {
      changed(set);
    } catch (err) {
      console.warn('[Xưởng sáng tạo Đấu La] Thông báo cho script khác thất bại', err);
    }
  }

  /**
   * 一键重装/更新：几个作品一次确认，依次写入。list：[{ payload, selected, repair? }]。
   * 先把每个作品都校验一遍，有一个不对就整批不写；写的时候各算各的，一个失败不影响后面的
   */
  async function importMany(input, progress = () => {}) {
    return exclusive(async ({ markWriting, assertSession }) => {
      const list = Array.isArray(input?.list) ? input.list : [];
      const title = oneLine(input?.title, 60) || '';
      if (!list.length || list.length > MAX_BATCH) throw new EntryError(`一次要重装 1～${MAX_BATCH} 个作品`, 'bad-payload');
      const preps = [];
      const seen = new Set();
      for (const one of list) {
        const prep = await prepareImport(one);
        if (seen.has(prep.work.id)) throw new EntryError('同一个作品出现了两次', 'bad-payload');
        seen.add(prep.work.id);
        preps.push({ prep, repair: one?.repair === true });
      }
      const local = new Local(tv);
      const initialCharId = local.charId;
      const initialCharName = local.charName;
      const state = readState(tv);
      assertWritableState(state);
      const ids = tv.charIds?.() ?? null;
      const works = [];
      for (const x of preps) {
        const { mine, states } = await statesFor(local, state, x.prep.work, x.prep.picked);
        const orphans = Array.isArray(ids) ? state.records.filter(r => r.workId === x.prep.work.id && r.charId !== local.charId && !ids.includes(r.charId)) : [];
        works.push({
          ...x,
          orphans,
          spec: {
            work: x.prep.work,
            book: bookOf(x.prep.work, local),
            existing: mine ? { version: mine.version } : null,
            repair: x.repair,
            orphans: orphans.map(r => r.charName),
            items: importItems(x.prep.picked, states),
          },
        });
      }
      const ok = await confirm({ type: 'batch', ...(title ? { title } : {}), character: initialCharName, works: works.map(w => w.spec) });
      if (!ok) throw new EntryError(title ? 'Đã hủy nhập trong SillyTavern' : '在酒馆里取消了重装', 'cancelled');
      assertSession();
      assertSameChar(initialCharId, initialCharName, 'ghi vào');
      markWriting();
      progress('writing');
      const results = [];
      for (const w of works) {
        const head = { workId: w.prep.work.id, title: w.prep.work.title, version: w.prep.work.version };
        try {
          results.push({
            ...head,
            ok: true,
            ...(await applyImport(w.prep, { repair: w.repair, orphans: w.orphans, expectedCharId: initialCharId, expectedCharName: initialCharName })),
          });
        } catch (err) {
          results.push({ ...head, ok: false, error: err?.message || String(err) });
        }
      }
      return { results };
    });
  }

  async function uninstall(input, progress = () => {}) {
    return exclusive(async ({ markWriting, assertSession }) => {
      const workId = String(input?.workId ?? '');
      const wantCharId = input?.charId != null && input.charId !== '' ? String(input.charId) : null;
      const state = readState(tv);
      assertWritableState(state);
      const curCharId = tv.charId();
      const candidates = state.records.filter(r => r.workId === workId);
      if (!candidates.length) throw new EntryError('Không tìm thấy bản ghi nhập của tác phẩm này', 'no-record');
      let rec;
      if (wantCharId !== null) {
        rec = candidates.find(r => r.charId === wantCharId) ?? null;
        if (!rec) throw new EntryError('Không thấy bản ghi nhập của tác phẩm này trên nhân vật đó', 'no-record');
      } else {
        rec = candidates.find(r => curCharId && r.charId === curCharId) ?? candidates[0];
      }
      const ids = tv.charIds?.() ?? null;
      const isOrphan = rec.charId !== curCharId && Array.isArray(ids) && !ids.includes(rec.charId);
      if (rec.charId !== curCharId && !isOrphan) {
        throw new EntryError(`Tác phẩm này được cài trên nhân vật «${rec.charName}», hãy chuyển sang nhân vật đó trước rồi hãy gỡ`, 'other-character');
      }
      // 头像、气运、武魂、存档单独数：它们不动原版，说法不一样
      const counts = {};
      const kinds = {};
      const allKinds = new Set();
      for (const it of rec.items) {
        allKinds.add(it.kind);
        if (it.kind === 'avatar' || it.kind === 'save' || it.kind === 'luck' || it.kind === 'soul') kinds[it.kind] = (kinds[it.kind] ?? 0) + 1;
        else counts[it.op] = (counts[it.op] ?? 0) + 1;
      }
      const ok = await confirm({
        type: 'uninstall',
        record: {
          title: rec.title,
          version: rec.version,
          author: rec.author?.name ?? '',
          character: rec.charName,
          orphan: isOrphan,
          counts,
          kinds,
          book: rec.createdBook ? rec.book : null,
        },
      });
      if (!ok) throw new EntryError('Đã hủy gỡ trong SillyTavern', 'cancelled');
      assertSession();
      markWriting();
      progress('writing');
      if (isOrphan) {
        const freshState = readState(tv);
        assertWritableState(freshState);
        const freshRec = freshState.records.find(r => r.workId === rec.workId && r.charId === rec.charId);
        if (!freshRec) return { problems: [] };
        const problems = await forgetOrphan(freshRec, freshState);
        notify([...allKinds]);
        return { problems };
      }
      assertSameChar(rec.charId, rec.charName, 'Gỡ');
      const out = await uninstallRecord(rec.workId, rec.charId);
      notify([...allKinds]);
      return out;
    });
  }

  return { hello, preflight, importWork, importMany, uninstall, importLocal, records, recordsHealth, onOverlayClose };
}
return { ENTRY_VERSION, KIND_LABEL, OP_LABEL, uuid, hashOf, legacyScriptHashOf, createCore };
})();

// entry/src/ui.js
const m_entry_src_ui = (() => {
// 创意工坊的界面：全屏浮层里放网站（iframe）。导入、卸载前的确认框，和连不上网站时的本地面板由入口自己画，
// 网站碰不到它们（ADR 0001）。全部放进封闭的 Shadow DOM，不受酒馆和美化主题的样式影响，也不影响它们。

const { KIND_LABEL, OP_LABEL } = m_entry_src_core;
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
button:disabled{cursor:not-allowed}
:focus-visible{outline:2px solid var(--navy);outline-offset:2px}
.ov{--paper:#EFE8D6;--paper2:#F6F1E2;--paper3:#E6DEC8;--ink:#1D1B18;--ink2:#4A463E;--ink3:#7D776A;--navy:#1F3C63;--navy2:#2C5187;
  --rule:rgba(29,27,24,.85);--rule2:rgba(29,27,24,.28);--rule3:rgba(29,27,24,.14);--ok:#2E7D5B;--bad:#A3322B;--badbg:#F2DDD6;--warn:#94580A;--warnbg:#F3E6C8;
  --serif:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif;--kai:"LXGW WenKai","KaiTi","STKaiti","Kaiti SC",var(--serif);
  --sans:system-ui,-apple-system,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;--mono:ui-monospace,"SFMono-Regular",Consolas,monospace;--ease:cubic-bezier(.2,.7,.2,1);
  position:fixed;inset:0;height:100dvh;background:var(--paper);color:var(--ink);font:14.5px/1.7 var(--sans);-webkit-font-smoothing:antialiased;
  opacity:0;transition:opacity .3s var(--ease);overflow:hidden}
.ov.on{opacity:1}
.ov:not(.on){pointer-events:none}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:var(--paper);opacity:0;transition:opacity .45s var(--ease)}
.ov.live iframe{opacity:1}
.x{position:absolute;top:12px;right:14px;z-index:6;width:38px;height:38px;display:grid;place-items:center;border:1px solid var(--rule);background:var(--paper2);
  color:var(--ink2);font:400 22px/1 var(--serif);transition:color .2s,background-color .2s,transform .3s var(--ease)}
.x:hover{color:var(--paper2);background:var(--ink);transform:rotate(90deg)}
.ov.live .x{display:none}
.ov.live.force-x .x{display:grid}
.boot{position:absolute;inset:0;display:grid;place-items:center;text-align:center;transition:opacity .35s var(--ease)}
.ov.live .boot{opacity:0;pointer-events:none}
.boot .core{display:grid;justify-items:center;gap:16px}
.ring{width:112px;height:112px;position:relative}
.ring i{position:absolute;border-radius:50%;border:1px solid var(--rule2)}
.ring i:nth-child(1){inset:0}
.ring i:nth-child(2){inset:12px;border-color:var(--rule3)}
.ring i:nth-child(3){inset:0;border:2px solid transparent;border-top-color:var(--navy);animation:spin 1.4s linear infinite}
.ring i:nth-child(4){inset:12px;border:1px solid transparent;border-bottom-color:#A26E0C;animation:spin 2.2s linear infinite reverse}
.ring b{position:absolute;inset:40px;display:grid;place-items:center;background:var(--navy);color:var(--paper2);font:900 18px/1 var(--serif)}
.ring b::after{content:"坊"}
@keyframes spin{to{transform:rotate(360deg)}}
.tag{font:600 12px/1 var(--serif);letter-spacing:.4em;color:var(--navy)}
.tag.dim{color:var(--ink3)}
.boot p{color:var(--ink2);font:15px/1.6 var(--kai);letter-spacing:.08em}
.caret::after{content:"……";animation:blink 1.2s steps(1) infinite;color:var(--navy)}
@keyframes blink{50%{opacity:0}}
.bar{width:200px;height:2px;background:var(--rule3);overflow:hidden}
.bar span{display:block;height:100%;width:40%;background:var(--navy);animation:slide 1.4s var(--ease) infinite}
@keyframes slide{from{transform:translateX(-110%)}to{transform:translateX(280%)}}

.local{position:absolute;inset:0;overflow:auto;padding:max(56px,8dvh) 16px 32px;display:none}
.ov.offline .local{display:block}
.ov.offline .boot{display:none}
.sheet{width:min(760px,100%);margin:0 auto}
.sheet h2{font:900 28px/1.3 var(--serif);letter-spacing:.12em;margin:10px 0 8px}
.sheet .lead{color:var(--ink2);font:15px/1.8 var(--kai);max-width:36em}
.sheet .row{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 30px}
.btn{min-height:38px;padding:0 16px;border:1px solid var(--rule);background:var(--paper2);font:600 14px/1 var(--serif);letter-spacing:.14em;transition:color .2s,background-color .2s,border-color .2s,transform .2s var(--ease)}
.btn:hover:not(:disabled){background:var(--ink);color:var(--paper2)}
.btn.primary{border-color:var(--navy);color:var(--paper2);background:var(--navy);box-shadow:3px 3px 0 var(--rule2)}
.btn.primary:hover:not(:disabled){background:var(--navy2);transform:translate(-1px,-1px)}
.btn.danger{border-color:var(--bad);color:var(--bad);background:var(--paper2)}
.btn.danger:hover:not(:disabled){background:var(--bad);color:var(--paper2)}
.btn:disabled{opacity:.45}
.recs{border-top:3px double var(--rule)}
.rec{display:flex;align-items:center;gap:14px;padding:14px 2px;border-bottom:1px solid var(--rule2);animation:rise .5s var(--ease) both;animation-delay:calc(var(--i,0) * 45ms)}
.rec div{flex:1;min-width:0}
.rec h4{font:600 16px/1.4 var(--serif);letter-spacing:.06em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rec h4 small{font:400 12px var(--mono);color:var(--ink3);margin-left:8px;letter-spacing:0}
.rec p{font:13.5px/1.6 var(--kai);color:var(--ink3)}
.empty{padding:22px 2px;color:var(--ink3);font:14px var(--kai)}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}

.layer{position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:12px;background:rgba(29,27,24,.42);animation:fade .25s var(--ease) both}
@keyframes fade{from{opacity:0}}
.dlg{position:relative;width:min(760px,100%);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--rule);
  outline:1px solid var(--rule);outline-offset:3px;box-shadow:8px 8px 0 rgba(29,27,24,.18);animation:open .4s var(--ease) both}
@keyframes open{from{opacity:0;transform:translateY(-8px)}}
.dlg header{padding:20px 22px 14px;border-bottom:3px double var(--rule)}
.dlg h3{font:900 22px/1.35 var(--serif);letter-spacing:.06em;margin-top:8px;word-break:break-word}
.dlg h3 small{font:400 12.5px var(--mono);color:var(--ink3);margin-left:8px;letter-spacing:0;white-space:nowrap}
.meta{margin-top:6px;font:14px/1.7 var(--kai);color:var(--ink2)}
.meta b{color:var(--navy);font:600 14px var(--serif)}
.body{padding:14px 22px;overflow:auto;display:grid;gap:10px}
.note{padding:9px 12px;border-left:3px solid var(--rule2);background:var(--paper2);font:14px/1.7 var(--kai);color:var(--ink2)}
.note.warn{border-color:var(--warn);color:var(--warn);background:var(--warnbg)}
.note.danger{border-color:var(--bad);color:var(--bad);background:var(--badbg)}
.note b{color:inherit;font-weight:700}
.items{border:1px solid var(--rule2);background:var(--paper2)}
.bw{margin:12px 0;border:1px solid var(--rule2)}
.bw>summary{cursor:pointer;padding:10px 12px;font:15px/1.6 var(--serif);list-style-position:inside}
.bw>summary .to{color:var(--ink3);font:13px var(--kai)}
.bw>summary .chip{margin-left:6px}
.bw>.note{margin:0 12px 8px}
.bw>.items{border-width:1px 0 0}
.it{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding:10px 12px;border-bottom:1px solid var(--rule3);animation:rise .4s var(--ease) both;animation-delay:calc(var(--i,0) * 28ms)}
.it:last-child{border-bottom:0}
.it .k{font:600 12px/22px var(--serif);letter-spacing:.12em;color:var(--ink3);white-space:nowrap}
.it .n{min-width:0;word-break:break-word}
.it .n b{font:600 15px/1.5 var(--serif)}
.it .n .to{color:var(--ink3);font:13px var(--kai)}
.it .s{grid-column:2;font:13px/1.6 var(--kai);color:var(--ink3)}
.it.skip{opacity:.55}
.it.skip .n b{text-decoration:line-through;text-decoration-color:var(--ink3)}
.it.red{background:var(--badbg);box-shadow:inset 3px 0 var(--bad)}
.it .s.amber{color:var(--warn)}.it .s.red{color:var(--bad)}.it .s.g{color:var(--ok)}
.chip{display:inline-block;margin-left:6px;padding:0 6px;border:1px solid var(--bad);color:var(--bad);font:600 11px/18px var(--serif);letter-spacing:.08em;vertical-align:1px}
.chip.core{border-color:var(--warn);color:var(--warn)}
.urls{grid-column:2;font:400 12px/1.5 var(--mono);color:var(--bad);word-break:break-all}
.dlg footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 22px;border-top:1px solid var(--rule2)}
.dlg footer small{color:var(--ink3);font:13px var(--kai)}
.dlg footer .btns{display:flex;gap:10px;margin-left:auto}
.arm{position:relative;overflow:hidden}
.arm::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:100%;background:rgba(246,241,226,.6);transform-origin:left;animation:arm var(--arm,900ms) linear both}
@keyframes arm{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@media (max-width:560px){
  .dlg header,.body,.dlg footer{padding-left:14px;padding-right:14px}
  .dlg h3{font-size:19px}
  .dlg footer{flex-direction:column;align-items:stretch}
  .dlg footer .btns{margin-left:0}
  .dlg footer .btns .btn{flex:1}
  .x{top:8px;right:8px}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
`;

const ARM_MS = 900;
const STATE_TEXT = {
  ready: ['Sẽ ghi vào', ''],
  same: ['Giống với bản trên máy bạn, sẽ bỏ qua', ''],
  modified: ['Bạn đã sửa mục này của bản gốc trên máy, nhập sẽ ghi đè (khôi phục khi gỡ)', 'amber'],
  taken: ['Đã bị tác phẩm khác sửa: sẽ đè lên trên', 'red'],
  missing: ['Không tìm thấy mục này trong SillyTavern của bạn, sẽ bỏ qua', ''],
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const fmtTime = t => {
  const d = new Date(t);
  if (!Number.isFinite(d.getTime())) return '';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

function itemRow(i, n) {
  const skip = i.state === 'missing' || i.state === 'same';
  const [label, tone] = STATE_TEXT[i.state] ?? STATE_TEXT.ready;
  const red = i.code.flag !== 'none' && !skip;
  const chip =
    (i.code.flag === 'remote' ? '<span class="chip">Mã từ xa</span>' : i.code.flag === 'code' ? '<span class="chip">Có mã</span>' : '') +
    (i.core ? '<span class="chip core">Script lõi</span>' : '');
  const urls = red && i.code.urls.length ? `<div class="urls">${i.code.urls.map(esc).join('<br>')}</div>` : '';
  return `<div class="it${skip ? ' skip' : ''}${red ? ' red' : ''}" style="--i:${Math.min(n, 30)}">
        <span class="k">${esc(KIND_LABEL[i.kind])}·${esc(OP_LABEL[i.op])}</span>
        <span class="n"><b>${esc(i.name)}</b>${chip}${i.target ? ` <span class="to">→ Bản gốc «${esc(i.target)}」</span>` : ''}</span>
        <span class="s ${tone}">${esc(i.note || label)}</span>${urls}</div>`;
}

/** 一键重装/更新：几个作品一张确认框。含代码、核心脚本的作品默认展开，每一项和外部网址都列出来 */
function batchBody(spec) {
  const live = i => !['missing', 'same'].includes(i.state);
  const sum = { code: 0, remote: 0, core: 0, hidden: 0 };
  const blocks = spec.works.map(w => {
    const code = w.items.filter(i => i.code.flag !== 'none' && live(i));
    const remote = code.filter(i => i.code.flag === 'remote');
    const core = w.items.filter(i => i.core && live(i));
    const hidden = w.items.filter(i => i.code.hiddenChars);
    sum.code += code.length;
    sum.remote += remote.length;
    sum.core += core.length;
    sum.hidden += hidden.length;
    const writes = w.items.filter(live).length;
    const how = w.existing ? (w.existing.version === w.work.version ? `重装 v${w.work.version}` : `v${w.existing.version} → v${w.work.version}`) : `装上 v${w.work.version}`;
    const flag = (code.length ? `<span class="chip">${remote.length ? '远程代码' : '含代码'}</span>` : '') + (core.length ? '<span class="chip core">Script lõi</span>' : '');
    return `<details class="bw"${code.length || core.length || hidden.length ? ' open' : ''}>
        <summary><b>《${esc(w.work.title)}》</b>${flag} <span class="to">${esc(how)} · 写入 ${writes} mục${w.items.length > writes ? `, bỏ qua ${w.items.length - writes} mục` : ''}</span></summary>
        ${w.repair ? '<p class="note">卡更新后已经不在的项直接重装，不会把旧原版还原回去。</p>' : ''}
        ${w.orphans?.length ? `<p class="note">先清掉装在已删除角色（${w.orphans.map(esc).join('、')}）上的旧记录。</p>` : ''}
        <div class="items">${w.items.map(itemRow).join('')}</div></details>`;
  });
  const tagText = spec.title ? '一键订阅合集 · 确认写入酒馆' : '一键重装 · 确认写入酒馆';
  const headText = spec.title ? `《${esc(spec.title)}》 · ${spec.works.length} 个作品` : `${spec.works.length} 个作品`;
  return `<header><span class="tag">${tagText}</span>
      <h3>${headText}</h3>
      <p class="meta">写入角色：<b>${esc(spec.character || '(Không rõ)')}</b></p></header>
    <div class="body">
      ${sum.code ? `<div class="note danger"><b>共 ${sum.code} mục có mã</b> (đánh dấu đỏ): sau khi nhập sẽ chạy trong SillyTavern của bạn. Xưởng sáng tạo không kiểm duyệt tác phẩm, chỉ nên nhập khi tin tưởng tác giả.${sum.remote ? `Trong đó <b>${sum.remote} 项会从外部网址加载代码</b>，网址列在各作品下面。` : ''}</div>` : ''}
      ${sum.core ? `<div class="note warn"><b>Đã động vào ${sum.core} 个核心脚本</b>：变量、开局或剧情窗口可能整个不能用。出了问题在导入记录里卸载对应作品就能还原。</div>` : ''}
      ${sum.hidden ? `<div class="note danger"><b>${sum.hidden} mục có ký tự điều khiển hướng chữ ẩn</b>: nội dung hiển thị có thể khác với thực tế, hãy hết sức cẩn thận.</div>` : ''}
      ${blocks.join('')}
      <p class="note">每个作品各记一条导入记录，之后可以单独卸载；某个作品没写成不影响别的。</p>
    </div>
    <footer><small>这个确认框由卡里的“斗罗创意工坊”脚本弹出，网站点不到它。</small>
      <span class="btns"><button class="btn" type="button" data-no>取消</button><button class="btn ${sum.remote ? 'danger' : 'primary'} arm" type="button" data-yes disabled>确认写入 ${spec.works.length} 个作品</button></span></footer>`;
}

function importBody(spec) {
  const { work, items } = spec;
  const live = i => !['missing', 'same'].includes(i.state);
  const code = items.filter(i => i.code.flag !== 'none' && live(i));
  const remote = code.filter(i => i.code.flag === 'remote');
  const hidden = items.filter(i => i.code.hiddenChars);
  const core = items.filter(i => i.core && live(i));
  const avatars = items.filter(i => i.kind === 'avatar' && live(i)).length;
  const lucks = items.filter(i => i.kind === 'luck' && live(i)).length;
  const souls = items.filter(i => i.kind === 'soul' && live(i)).length;
  const saves = items.filter(i => i.kind === 'save' && live(i)).length;
  const entries = items.some(i => i.kind === 'entry');
  const book = spec.book.mode === 'separate' ? `Tạo worldbook độc lập mới «${esc(spec.book.name)}» và gắn vào nhân vật` : `Gộp vào worldbook chính «${esc(spec.book.name ?? '(Nhân vật chưa gắn worldbook chính)')}」`;
  const rows = items.map(itemRow).join('');
  return `<header><span class="tag">Nhập · Xác nhận ghi vào SillyTavern</span>
      <h3>«${esc(work.title)}》<small>v${esc(work.version)}${work.author?.name ? ` · ${esc(work.author.name)}` : ''}</small></h3>
      <p class="meta">Ghi vào nhân vật: <b>${esc(spec.character || '(Không rõ)')}</b>${entries ? `<br>Nơi đến của entry: ${book}` : ''}</p></header>
    <div class="body">
      ${spec.existing ? `<div class="note warn">Bạn đã cài v${esc(spec.existing.version)}: sẽ gỡ bản cũ trước, rồi cài bản này.</div>` : ''}
      ${code.length ? `<div class="note danger"><b>${code.length} mục có mã</b> (đánh dấu đỏ): sau khi nhập sẽ chạy trong SillyTavern của bạn. Xưởng sáng tạo không kiểm duyệt tác phẩm, chỉ nên nhập khi tin tưởng tác giả.${remote.length ? `Trong đó <b>${remote.length} mục sẽ tải mã từ địa chỉ bên ngoài</b>, địa chỉ liệt kê bên dưới.` : ''}</div>` : ''}
      ${core.length ? `<div class="note warn"><b>Đã động vào ${core.length} script lõi</b> (${core.map(i => esc(i.target || i.name)).join('、')}): biến, mở đầu hoặc cửa sổ cốt truyện có thể hoàn toàn không dùng được. Nếu có sự cố, gỡ trong bản ghi nhập là khôi phục được.</div>` : ''}
      ${hidden.length ? `<div class="note danger"><b>${hidden.length} mục có ký tự điều khiển hướng chữ ẩn</b>: nội dung hiển thị có thể khác với thực tế, hãy hết sức cẩn thận.</div>` : ''}
      ${avatars ? `<div class="note">${avatars} avatar sẽ được lưu vào thư mục ảnh của SillyTavern, do script “Avatar Đấu La” hiển thị (không bật script đó thì sẽ không thấy). Avatar tích hợp gốc không bị đổi, sau khi gỡ tự động về nguyên trạng.</div>` : ''}
      ${lucks ? `<div class="note">${lucks} 个气运词条包（纯数据无代码）会并入开局页“天书命盘”词条池；卸载作品时一起移除。</div>` : ''}
      ${souls ? `<div class="note">${souls} 个工坊武魂包（纯数据无代码）会置顶并入开局页“武魂图鉴”与“武魂觉醒殿”候选池（标记“工坊”）；卸载作品时一起移除。</div>` : ''}
      ${saves ? `<div class="note">${saves} bản lưu sẽ xuất hiện trong “Tải bản lưu” ở trang mở đầu, ghi là đến từ tác phẩm này; khi gỡ tác phẩm sẽ xoá cùng.</div>` : ''}
      <div class="items">${rows}</div>
      <p class="note">Những gì nhập vào sẽ được ghi trong «Bản ghi nhập»; khi gỡ, phần mới thêm sẽ bị gỡ, phần bản gốc đã bị thay thế hoặc vô hiệu hoá sẽ được khôi phục từ bản sao lưu (worldbook «Xưởng sáng tạo Đấu La · Sao lưu (đừng xoá)»).</p>
    </div>
    <footer><small>Hộp xác nhận này do script “Xưởng sáng tạo Đấu La” trong thẻ bật lên, website không bấm tới được.</small>
      <span class="btns"><button class="btn" type="button" data-no>Hủy</button><button class="btn ${remote.length ? 'danger' : 'primary'} arm" type="button" data-yes disabled>Xác nhận ghi</button></span></footer>`;
}

function uninstallBody(spec) {
  const { record } = spec;
  const c = record.counts ?? {};
  const k = record.kinds ?? {};
  const parts = [
    c.add ? `Gỡ ${c.add} mục mới thêm` : '',
    c.replace ? `Khôi phục ${c.replace} mục bản gốc bị thay thế` : '',
    c.disable ? `mở lại ${c.disable} mục bản gốc bị vô hiệu hoá` : '',
    k.avatar ? `Gỡ ${k.avatar} avatar (về lại cái tích hợp sẵn)` : '',
    k.luck ? `Gỡ ${k.luck} gói khí vận của tác phẩm này` : '',
    k.soul ? `Gỡ ${k.soul} gói võ hồn của tác phẩm này` : '',
    k.save ? `Xoá ${k.save} bản lưu đến từ tác phẩm này` : '',
  ].filter(Boolean);
  const orphanNote = record.orphan
    ? `<div class="note warn">Nhân vật gốc “${esc(record.character)}” đã bị xoá khỏi SillyTavern: lần gỡ này chỉ dọn phần đăng ký chung tác phẩm để lại (avatar, khí vận, võ hồn và bản lưu không nhân vật nào khác dùng), bản ghi nhập và bản sao lưu không còn ai dùng; không đổi nhân vật hiện tại.</div>`
    : `<div class="note">Sẽ: ${parts.join('，') || 'Xoá bản ghi nhập này'}。${record.book ? `Worldbook đi kèm tác phẩm «${esc(record.book)}» sẽ được gỡ liên kết và xoá (nếu bên trong có entry bạn tự thêm thì giữ lại).` : ''}</div>
      <div class="note">Phần bạn đã sửa sau khi cài không bị xoá thẳng: nó được đổi tên thành “【Lưu lại khi gỡ】…” và tắt đi, để bạn tự xử lý.</div>`;
  return `<header><span class="tag">${record.orphan ? 'Dọn bản ghi mồ côi · Xác nhận' : 'Gỡ · Xác nhận'}</span>
      <h3>《${esc(record.title)}》<small>v${esc(record.version)}${record.author ? ` · ${esc(record.author)}` : ''}</small></h3>
      <p class="meta">Cài trên nhân vật: <b>${esc(record.character)}</b>${record.orphan ? ' (đã xoá)' : ''}</p></header>
    <div class="body">
      ${orphanNote}
    </div>
    <footer><small>Hộp xác nhận này do script “Xưởng sáng tạo Đấu La” của thẻ mở.</small>
      <span class="btns"><button class="btn" type="button" data-no>Huỷ</button><button class="btn danger arm" type="button" data-yes disabled>${record.orphan ? 'Dọn bản ghi' : 'Gỡ'}</button></span></footer>`;
}

// "📘 Hướng dẫn tạo mod" panel for the Vietnamese card's Workshop overlay (0006, ui module).
// Spliced in by code_patches.mjs (patch wsGuideCode) before createOverlay; __DL_GUIDE_B64_DATA__ is replaced with
// vi/dau-la-dai-luc/mods/guide/guide-vi.json in base64 (no Chinese text reaches the card's code renamer).
// It turns an AI answer made from the guide's prompts (<<<MOD|kind|id>>> + <<<FILE:x>>> … <<<END:x>>> blocks) into a
// Workshop package and installs it with window.__dlWsInstallFile (the same path as "Cài gói từ file").
const __DL_GUIDE_B64 = 'eyJ0aXRsZSI6IkjGsOG7m25nIGThuqtuIHThuqFvIG1vZCBjaG8gdGjhursgVsWpIHRy4bulIMSQ4bqldSBMYSAoYuG6o24gVmnhu4d0KSIsImludHJvIjoiQuG6oW4gY8OzIHRo4buDIHThu7EgbMOgbSBt4buZdCBo4bqhdCBuaMOibiB04buxIHPhu7EsIG3hu5l0IELDoG4gVGF5IFbDoG5nIGhv4bq3YyBt4buZdCBnw7NpIGtow60gduG6rW4gY2hvIHRo4bq7IFZp4buHdCBtw6Aga2jDtG5nIGPhuqduIMSR4buNYyBtw6Mgbmd14buTbi4gQ8OhY2ggbMOgbTogxJFp4buBbiDDvSB0xrDhu59uZywgc2FvIGNow6lwIHByb21wdCBn4butaSBjaG8gQUkgKENsYXVkZSwgR1BULCBHZW1pbmnigKYpLCBy4buTaSBkw6FuIG5ndXnDqm4gY8OidSB0cuG6oyBs4budaSBj4bunYSBBSSB2w6BvIMO0IFwiQ8OidSB0cuG6oyBs4budaSBj4bunYSBBSVwiLiBUaOG6uyB04buxIMSRw7NuZyBnw7NpLCBraeG7g20gdHJhIHbDoCBjw6BpIHF1YSDEkcaw4budbmcgY+G7p2EgWMaw4bufbmc6IGPDsyBo4buZcCB4w6FjIG5o4bqtbiwgZ2hpIHbDoG8gQuG6o24gZ2hpIG5o4bqtcCB2w6AgZ+G7oSDEkcaw4bujYyBi4bqxbmcgbeG7mXQgY2jhuqFtLlxuXG5Qcm9tcHQg4bufIMSRw6J5IHZp4bq/dCB0aGVvIGNodeG6qW4gY+G7p2EgdGjhursgVmnhu4d0LiBQcm9tcHQgdGnhur9uZyBUcnVuZyB0csOqbiB0cmFuZyBYxrDhu59uZyBzaW5oIHJhIG1vZCB0aGVvIGNodeG6qW4gdGjhursgVHJ1bmcgKHTDqm4gdHLGsOG7nW5nLCB0w6puIGVudHJ5IHbDoCB0w6puIGJp4bq/biB0aeG6v25nIFRydW5nKSwgY8OgaSB2w6BvIHRo4bq7IFZp4buHdCBz4bq9IGtow7RuZyBjaOG6oXkuIiwic3RlcHMiOiIxLiBDaOG7jW4gbG/huqFpIG1vZCAoSOG6oXQgbmjDom4gdOG7sSBz4buxIC8gQsOgbiBUYXkgVsOgbmcgLyBHw7NpIGtow60gduG6rW4pIHbDoCDEkeG7jWMgcGjhuqduIFwiQ8OhY2ggaG/huqF0IMSR4buZbmdcIi5cbjIuIMSQaeG7gW4gw70gdMaw4bufbmcgdsOgIHBob25nIGPDoWNoIGdpYW8gZGnhu4duIHbDoG8gw7Qgw70gdMaw4bufbmcsIHLhu5NpIGLhuqVtIFwiU2FvIGNow6lwIHByb21wdFwiLiBC4buPIHRy4buRbmcgdGjDrCBwcm9tcHQgZMO5bmcgdsOtIGThu6UgbeG6q3UuXG4zLiBEw6FuIHByb21wdCB2w6BvIG3hu5l0IEFJIGPDsyBuZ+G7ryBj4bqjbmggZMOgaSAoQ2xhdWRlIE9wdXMvU29ubmV0LCBHUFQtNSwgR2VtaW5pIFByb+KApikuIEPDsyB0aOG7gyB0cmFvIMSR4buVaSB0aMOqbSB24bubaSBBSSDEkeG7gyBz4butYSDDvSB0xrDhu59uZywgbmjGsG5nIGPDonUgdHLhuqMgbOG7nWkgY3Xhu5FpIHBo4bqjaSBnaeG7ryDEkcO6bmcgY8OhYyBkw7JuZyDEkcOhbmggZOG6pXUgYDw8PE1PRHzigKY+Pj5gLCBgPDw8RklMRTrigKY+Pj5gLCBgPDw8RU5EOuKApj4+PmAuXG40LiBTYW8gY2jDqXAgdG/DoG4gYuG7mSBjw6J1IHRy4bqjIGzhu51pIGN14buRaSBj4bunYSBBSSwgZMOhbiB2w6BvIMO0IFwiQ8OidSB0cuG6oyBs4budaSBj4bunYSBBSVwiIHbDoCBi4bqlbSBcIktp4buDbSB0cmFcIi4gVGjhursgbGnhu4d0IGvDqiBjw6FjIHBo4bqnbiB0w6xtIHRo4bqleSB2w6AgYsOhbyBs4buXaSBu4bq/dSB0aGnhur91LlxuNS4gQuG6pW0gXCJDw6BpIHbDoG8gdGjhurtcIi4gxJDhu41jIGjhu5lwIHjDoWMgbmjhuq1uOiBt4bulYyBjw7MgbcOjIG5ndeG7k24gYuG7iyDEkcOhbmggZOG6pXUgxJHhu48gbMOgIGLDrG5oIHRoxrDhu51uZyB24bubaSBo4bqhdCBuaMOibiB2w6AgQsOgbiBUYXkgVsOgbmcsIHbDrCBjaMO6bmcgbHXDtG4gY8OzIHNjcmlwdC4gTXXhu5FuIGzGsHUgaG/hurdjIGNoaWEgc+G6uyB0aMOsIGLhuqVtIFwiVOG6o2kgZ8OzaSAuanNvblwiOyBuZ8aw4budaSBraMOhYyBjw6BpIGZpbGUgxJHDsyBi4bqxbmcgXCLwn5OCIEPDoGkgZ8OzaSB04burIGZpbGVcIi5cbjYuIE3hu58gY2hhdCBt4bubaSwgY2jhu41uIG1vZCDhu58gdHJhbmcgbeG7nyDEkeG6p3UgKGjhuqF0IG5ow6JuIHThu7Egc+G7sSwgQsOgbiBUYXkgVsOgbmcpIGhv4bq3YyB0w6xtIHThu6sgxJFp4buBdSB0cm9uZyBUaGnDqm4gVGjGsCBN4buHbmggQsOgbiAoa2jDrSB24bqtbiksIHLhu5NpIGNoxqFpIHRo4butLiBDw7MgbOG7l2kgdGjDrCBn4butaSBs4bqhaSBBSSBtw7QgdOG6oyBs4buXaSBrw6htIGPDonUgdHLhuqMgbOG7nWkgY8WpIMSR4buDIHPhu61hLCBy4buTaSBjw6BpIGzhuqFpOiBi4bqjbiBt4bubaSB0aGF5IGLhuqNuIGPFqSBjw7luZyB0w6puLiIsInNhZmV0eSI6IlThu6sgYuG6o24gMi4wLCBjw6FjIGVudHJ5IFwiVGjhur8gZ2nhu5tpIHF1YW4gwrcg4oCmXCIgKHNjcmlwdCB04buxIGLhuq10IHThuq90IHRoZW8gcGjhuqduIHbDoCDEkeG7i2EgxJFp4buDbSkgdsOgIGVudHJ5IFwiUGhpw6puIGLhuqNuIHdvcmxkYm9vayDEkOG6pXUgTGFcIiB0aHXhu5ljIHF1eeG7gW4gcXXhuqNuIGzDvSBj4bunYSBzY3JpcHQ6IG1vZCBjaOG7iSDEkcaw4bujYyB0aGF5IG7hu5lpIGR1bmcgZW50cnkgdGjhur8gZ2nhu5tpIHF1YW4sIGtow7RuZyDEkcaw4bujYyB04bqvdDsga2jDtG5nIMSRxrDhu6NjIHRoYXksIHThuq90IGhheSB0aMOqbSBlbnRyeSB0csO5bmcgdMOqbiB24bubaSBlbnRyeSBwaGnDqm4gYuG6o24uXG5cblNjcmlwdCBkbyBBSSB2aeG6v3QgY2jhuqF5IHRyb25nIFNpbGx5VGF2ZXJuIGPhu6dhIGLhuqFuIHbhu5tpIHF1eeG7gW4gbmjGsCBt4buNaSBzY3JpcHQgdGjhursuIENo4buJIGPDoGkgY8OidSB0cuG6oyBs4budaSBi4bqhbiDEkcOjIHhlbSBxdWE7IGtow7RuZyBkw6FuIHbDoG8gxJHDonkgbcOjIGPhu6dhIG5nxrDhu51pIGzhuqEgbcOgIGLhuqFuIGtow7RuZyBoaeG7g3UuIiwidG9waWNzIjpbeyJrZXkiOiJjb3JlIiwibGFiZWwiOiJI4bqhdCBuaMOibiB04buxIHPhu7EiLCJsZWFkIjoiMyBlbnRyeSB3b3JsZGJvb2sgKyAxIHNjcmlwdCDCtyDEkeG7lWkgbHXhuq10IG7hu4FuIGPhu6dhIGPhuqMgdsOhbiB2w6AgcGjDoW4gcXV54bq/dCBjaHVuZyBjdeG7mWMiLCJob3ciOiItIDMgZW50cnkgd29ybGRib29rICh0aOG6uyB04buxIMSR4bq3dCB0w6puIHbDoCB24buLIHRyw60sIEFJIGNo4buJIHZp4bq/dCBu4buZaSBkdW5nKTpcbiAgLSBcIkjhuqF0IG5ow6JuIHThu7Egc+G7scK3PGlkPsK3VGhp4bq/dCBs4bqtcFwiICjEkeG7mSBzw6J1IDAsIHRo4bupIHThu7EgMTApOiBsdeG6rXQgbuG7gW4gY+G7p2EgdGjhur8gZ2nhu5tpLCBjw6FjaCDDoXAgdsOgbyBzw6F1IGLhu5kgKMSQ4bqldSBMYSAxLCAyLCBUaOG6p24gZ2nhu5tpLCBBbmggaMO5bmcgdHJ1eeG7h24sIMSQ4bqldSBMYSAzLCA0KSwgY8OhYyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCDEkWnhu4F1IGtp4buHbiBjaHVuZyBjdeG7mWMuXG4gIC0gXCJI4bqhdCBuaMOibiB04buxIHPhu7HCtzxpZD7Ct1Ro4bqpbSB0cmFcIiAoxJHhu5kgc8OidSAwLCB0aOG7qSB04buxIDExKToga2jhu5FpIOG6qW4gYDzmoLjlv4PlrqHmn6U+YCAoVMOtbmggbmjhuqV0IHF1w6FuIC8gTOG7kWkgY2jGoWkgLyBWxrDhu6N0IHF1eeG7gW4pIHbDoCBkw7JuZyAxMiBcIkjhuqF0IG5ow6JuIHThu7Egc+G7se+9nEvhur90IGx14bqtblwiLlxuICAtIFwiW212dV91cGRhdGVdSOG6oXQgbmjDom4gdOG7sSBz4buxwrc8aWQ+wrdRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/blwiICh0csaw4bubYyDEkeG7i25oIG5naMSpYSBuaMOibiB24bqtdCwgdGjhu6kgdOG7sSA5OTk2KTogY8OhY2ggQUkgY+G6rXAgbmjhuq10IGto4buRaSBgSOG6oXRfbmjDom5fdOG7sV9z4buxYC5cbi0gQ+G6oyBiYSBlbnRyeSBsdcO0biB04bqvdCBz4bq1bi4gVHJhbmcgbeG7nyDEkeG6p3UgY2jhu4kgYuG6rXQgY2jDum5nIHRyb25nIGNoYXQgY2jhu41uIGjhuqF0IG5ow6JuIG7DoHksIGNoYXQga2jDoWMga2jDtG5nIGLhu4sgbOG6q24gbmfhu68gY+G6o25oLlxuLSAxIHNjcmlwdCBcIkjhuqF0IG5ow6JuIMSQ4bqldSBMYSDCtyA8aWQ+XCI6IGfhu41pIGByZWdpc3RlckRMRXh0KCdjb3JlJywgZGVmKWAgxJHhu4MgY8OzIHRo4bq7IGNo4buNbiDhu58gdHJhbmcgbeG7nyDEkeG6p3UsIGPhuqV1IHRyw7pjIGJp4bq/biAoTVZVIFpvZCksIGhp4buDbiB0aOG7iyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCBt4buZdCB0YWIgcmnDqm5nIHRyw6puIHRoYW5oIHRy4bqhbmcgdGjDoWkuIENoYXQga2jDtG5nIGNo4buNbiBo4bqhdCBuaMOibiBuw6B5IHRow6wgc2NyaXB0IHThu7Eg4bqpbi5cbi0gaWQ6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmcsIGtow7RuZyB0csO5bmcgYuG6o3kgaOG6oXQgbmjDom4gc+G6tW4gY8OzIChW4bqhbiBOacOqbiBI4bqvYyBN4bqhYywgVG/DoG4gVmnDqm4gR2lhIEjDoG8sIFRo4bqnbiBHaeG7m2kgw5QgTmhp4buFbSwgVOG7kSBHaeG6o20gQ+G6p3UgS2jDtG5nLCBDaMawIFRo4bqnbiBWw6J5IFhlbSwgWSBRdWFuIFR1IExhLCBDaMawIFRoacOqbiBMaeG7h3AgVHLGsOG7nW5nLCBUaeG7gW4gVHLhuqduIEjhu5NpIEjGsOG7n25nKSBoYXkgXCJLaMO0bmcgaOG6oXQgbmjDom5cIi4iLCJwbGFjZWhvbGRlciI6IlbDrSBk4bulOiBo4bqhdCBuaMOibiBcIlRoacOqbiBDxqEgw4FtIFBow6FjaFwiLiBN4buXaSDEkcOqbSB0csSDbmcgdHLDsm4gdHLEg25nIG5vbiwgY8aw4budbmcgZ2nhuqMgdG/DoG4gxJHhuqFpIGzhu6VjIHbDoG8gcGhpw6puIMSR4bqldSBnacOhIG3DuSB0cm9uZyB0aW5oIHRo4bqnbiBjaGkgaOG6o2ksIGTDuW5nIHRo4bq7IHRoacOqbiBjxqEgxJHhuqV1IGzhuqV5IHTDrG5oIGLDoW8gdsOgIGvhu7MgdHLDom47IGjhur90IHRo4bq7IHRow6wgYuG7iyDEkWVtIGvDvSDhu6ljIHJhIMSR4bqldSBnacOhLiBHaWFvIGRp4buHbiB0YWcgY2jDrW5oIHbEg24gdsOgIHRoYW5oIHRy4bqhbmcgdGjDoWkgdGhlbyBraeG7g3Ugc8OybmcgYuG6oWMgdGjhursgdHJlIHbDoG5nIHThu5FpLiIsInByb21wdCI6IkLhuqFuIGzDoCBraeG6v24gdHLDumMgc8awIG3hu58gcuG7mW5nIGzDonUgbsSDbSBj4bunYSB0aOG6uyBTaWxseVRhdmVybiBcIlbFqSB0cuG7pSDEkOG6pXUgTGFcIiAoYuG6o24gdGnhur9uZyBWaeG7h3Q7IGTDuW5nIFRhdmVybiBIZWxwZXIgdsOgIGjhu4cgYmnhur9uIE1WVSBab2QpLlxuSMOjeSBsw6BtIHRoZW8gw70gdMaw4bufbmcgY+G7p2EgdMO0aSB2w6AgdHXDom4gdGjhu6cgdHV54buHdCDEkeG7kWkgXCJI4bujcCDEkeG7k25nIG3hu58gcuG7mW5nIGjhuqF0IG5ow6JuIHThu7Egc+G7sSDigJMgdGjhursgVmnhu4d0IHYxXCIgZMaw4bubaSDEkcOieSDEkeG7gyB2aeG6v3QgdHLhu41uIGLhu5kgbeG7mXQgaOG6oXQgbmjDom4gdOG7sSBz4buxLiBN4buNaSB2xINuIGLhuqNuIGNobyBuZ8aw4budaSBjaMahaSB2w6AgY2hvIEFJIGNoxqFpIGdhbWUgxJHhu4F1IHZp4bq/dCBi4bqxbmcgdGnhur9uZyBWaeG7h3QuXG5cbj09PT09PT09PT09PT09PT09PT09XG7DnSB0xrDhu59uZyB2w6AgcGhvbmcgY8OhY2ggY+G7p2EgdMO0aVxuPT09PT09PT09PT09PT09PT09PT1cbnt7WV9UVU9OR319XG5cbj09PT09PT09PT09PT09PT09PT09XG7EkOG7i25oIGThuqFuZyBjw6J1IHRy4bqjIGzhu51pIChi4bqvdCBideG7mWMsIHRo4bq7IHThu7EgxJHhu41jIGPDoWMgZMOybmcgxJHDoW5oIGThuqV1IG7DoHkpXG49PT09PT09PT09PT09PT09PT09PVxuVHLGsOG7m2MgaOG6v3QgbGnhu4d0IGvDqiBuZ+G6r24gY8OhYyB0csaw4budbmcgYmnhur9uLCBi4bqtYy9uZ8aw4buhbmcgdsOgIHRhZyBjaMOtbmggdsSDbiBi4bqhbiB0aGnhur90IGvhur8uIFNhdSDEkcOzIHh14bqldCDEkcO6bmcgNCBraOG7kWkgdGhlbyBt4bqrdSwgbeG7l2kgZMOybmcgxJHDoW5oIGThuqV1IMSR4bupbmcgcmnDqm5nIG3hu5l0IGTDsm5nLCBraMO0bmcgxJHhurd0IHRyb25nIGto4buRaSBtw6M6XG48PDxNT0R8Y29yZXw8aWQ+Pj5cbjw8PEZJTEU6dGhpZXQtbGFwPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBUaGnhur90IGzhuq1wKVxuPDw8RU5EOnRoaWV0LWxhcD4+PlxuPDw8RklMRTp0aGFtLXRyYT4+PlxuKG7hu5lpIGR1bmcgZW50cnkgVGjhuqltIHRyYSlcbjw8PEVORDp0aGFtLXRyYT4+PlxuPDw8RklMRTpxdXktdGFjPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/bilcbjw8PEVORDpxdXktdGFjPj4+XG48PDxGSUxFOnNjcmlwdD4+PlxuKHRvw6BuIGLhu5kgbcOjIEphdmFTY3JpcHQgY+G7p2Egc2NyaXB0LCBk4bqhbmcgRVMgTW9kdWxlLCBraMO0bmcgYuG7jWMgSlNPTiwga2jDtG5nIGVzY2FwZSlcbjw8PEVORDpzY3JpcHQ+Pj5cbktow7RuZyB2aeG6v3QgSlNPTiB3b3JsZGJvb2sgaGF5IEpTT04gc2NyaXB0OiB0w6puIGVudHJ5LCB24buLIHRyw60sIMSR4buZIHPDonUsIHRo4bupIHThu7EsIHRy4bqhbmcgdGjDoWkgYuG6rXQvdOG6r3QgdsOgIHTDqm4gc2NyaXB0IGRvIHRo4bq7IHThu7EgxJHhurd0LiBLaMO0bmcgbMaw4bujYyBi4bubdCBtw6MgaGF5IG7hu5lpIGR1bmcuXG5cbj09PT09PT09PT09PT09PT09PT09XG5MdeG6rXQgxJHhurd0IHTDqm4gdsOgIGtp4bq/biB0csO6YyAoa2jDtG5nIMSRxrDhu6NjIHZpIHBo4bqhbSlcbj09PT09PT09PT09PT09PT09PT09XG4xLiBpZCBj4bunYSBo4bqhdCBuaMOibiAoPGlkPik6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmcuIEtow7RuZyB0csO5bmc6IEtow7RuZyBo4bqhdCBuaMOibiwgVuG6oW4gTmnDqm4gSOG6r2MgTeG6oWMsIFRvw6BuIFZpw6puIEdpYSBIw6BvLCBUaOG6p24gR2nhu5tpIMOUIE5oaeG7hW0sIFThu5EgR2nhuqNtIEPhuqd1IEtow7RuZywgQ2jGsCBUaOG6p24gVsOieSBYZW0sIFkgUXVhbiBUdSBMYSwgQ2jGsCBUaGnDqm4gTGnhu4dwIFRyxrDhu51uZywgVGnhu4FuIFRy4bqnbiBI4buTaSBIxrDhu59uZy4gTeG7jWkgY2jhu5cgZ2hpIDxpZD4gcGjhuqNpIGdp4buRbmcgaOG7h3QgbmhhdSAoZMOybmcgTU9ELCBkZWYuaWQsIEsuYmxvY2ssIGJhci50YWIsIGdpw6EgdHLhu4sgSOG6oXRfbmjDom4pLlxuMi4gRW50cnkgVGhp4bq/dCBs4bqtcDogbHXhuq10IG7hu4FuIGPhu6dhIGjhuqF0IG5ow6JuLCBjw6FjaCDDoXAgdsOgbyBzw6F1IGLhu5kgKMSQ4bqldSBMYSAxLCDEkOG6pXUgTGEgMiwgVGjhuqduIGdp4bubaSwgQW5oIGjDuW5nIHRydXnhu4duLCDEkOG6pXUgTGEgMywgxJDhuqV1IExhIDQpLCDDvSBuZ2jEqWEgY8OhYyB0cuG7iyBz4buRIHbDoCBi4bqtYywgY8OhYyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nICh2w60gZOG7pSBgPOWkqeacuj7igKY8L+Wkqeacuj5gOyBiw6puIHRyb25nIG7Dqm4gZMO5bmcgY8OhYyBkw7JuZyBcImtob8Oh772cZ2nDoSB0cuG7i1wiIHLhu5NpIHThu5tpIMSRb+G6oW4gdsSDbikgduG7m2kgdGjhu51pIMSRaeG7g20ga8OtY2ggaG/huqF0IHbDoCB2w60gZOG7pSB4deG6pXQsIGPDuW5nIMSRaeG7gXUga2nhu4duIGvDrWNoIGhv4bqhdCB0YWcgY2h1bmcgY3Xhu5ljIGA857uT5bGAPmAgKGTDsm5nIFwiTmd1ecOqbiBuaMOibiBjaOG6v3TvvZzigKZcIiwgXCJIdW5nIHRo4bun772c4oCmXCIgcuG7k2kgxJFv4bqhbiB2xINuKS4gQuG7jWMgdG/DoG4gYuG7mSBlbnRyeSB0cm9uZyBt4buZdCB0YWcgQVNDSUkgcmnDqm5nLCB2w60gZOG7pSBgPGNvcmVfdGhpZW5fY28+4oCmPC9jb3JlX3RoaWVuX2NvPmAuIEtow7RuZyBwaMOhIHRoaeG6v3QgbHXhuq10IHbGsOG7o3QgYuG6rWMgY+G7p2EgYDzlipvph4/lr7nmr5Q+YCAvIEPhuqVwIHTGsMahbmcgxJHGsMahbmcgY+G7p2EgdGjhursgY2jDrW5oLCBraMO0bmcgbMOgbSBuaMOibiB24bqtdCBs4buHY2ggdMOtbmggY8OhY2ggZ+G7kWMgKGNo4buRbmcgT09DKS5cbjMuIEVudHJ5IFRo4bqpbSB0cmEgKHRo4bq7IGtp4buDbSBjw7MgY2jhu68gYDzmoLjlv4PlrqHmn6U+YCk6IHF1eSDEkeG7i25oIG3hu5dpIGzGsOG7o3QsIHRyxrDhu5tjIGA8Y29udGVudD5gLCBwaOG6o2kgeHXhuqV0IGto4buRaSDhuqluIHbhu5tpIG5nxrDhu51pIGNoxqFpOlxuPOaguOW/g+WuoeafpT5cbuOAkFTDrW5oIG5o4bqldCBxdcOhbuOAkUMxIHPhu7Ega2nhu4duIG5ndXnDqm4gdMOhYyB2w6AgdGhp4bq/dCBsdeG6rXQgc28gc8Ohbmggc+G7qWMgbeG6oW5o4oCm772cQzIgbmjDom4gduG6rXQgY8OzIG3hurd0IGtow7RuZyBPT0PigKbvvZxDMyBraMO0bmcga2jDrSDEkcO6bmcgYuG7mSBoaeG7h24gdOG6oWnigKbvvZxDNCByYW5oIGdp4bubaSBjaOG7kW5nIHRvw6BuIHRyaeKAplxu44CQTOG7kWkgY2jGoWnjgJFQMSBo4bqhY2ggdG/DoW4gdMSDbmcgZ2nhuqNtIGNo4buJIHPhu5EgY+G7p2EgaOG6oXQgbmjDom7igKbvvZxQMiBuZ8aw4buhbmcga8OtY2ggaG/huqF0IHRhZyBjaMOtbmggdsSDbiByacOqbmfigKbvvZxQMyBj4bqjbmggYsOhbyBjw6FpIGdpw6EgLyBuZ3V5IGPGoeKApu+9nFA0IGtp4buDbSBwaMOhbiBxdXnhur90IGNodW5nIGN14buZY+KAplxu44CQVsaw4bujdCBxdXnhu4Fu44CRQTEgYsOhYyBi4buPIHbGsOG7o3QgcXV54buBbiBi4bqxbmcgbOG7nWkgbsOzaSBzdcO0bmcga2jDtG5nIGPDsyB0aOG7sWMgbOG7sWPigKbvvZxBMiBiw6FjIGLhu48gY8aw4buhbmcgw6lwIMSRaeG7gXUga2hp4buDbiBOUEPigKbvvZxBMyBiw6FjIGLhu48ga2hvw6EgbcOhdSwgbWnhu4VuIGNo4bq/dOKApu+9nEE0IGzDoSBiw6BpIHThuql5IELDoG4gVGF5IFbDoG5nIHbDoCByYW5oIGdp4bubaSBi4bqjbyBt4bqtdCAoY2jhu4kga2nhu4NtIGtoaSBjw7MgY2jhu41uIELDoG4gVGF5IFbDoG5nOyBraMO0bmcgY8OzIHRow6wgdmnhur90IFwia2jDtG5nXCIp4oCmXG48L+aguOW/g+WuoeafpT5cbnbDoCBxdXkgxJHhu4tuaCB0cm9uZyBgPGFuYWx5c2lzPmAgY+G7p2EgYDxVcGRhdGVWYXJpYWJsZT5gLCBzYXUgZMOybmcgdGjhu6kgMTEgXCJUaOG6vyBs4buxY++9nOKAplwiLCB0aMOqbSBkw7JuZyB0aOG7qSAxMiBcIkjhuqF0IG5ow6JuIHThu7Egc+G7se+9nEvhur90IGx14bqtblwiIChraMO0bmcgxJHhu5VpIHRow6wgdmnhur90IFwiRHV5IHRyw6xcIikuIEdp4buvIG5ndXnDqm4gY2jhu68gSMOhbiBj4bunYSB0YWcgYDzmoLjlv4PlrqHmn6U+YC5cbjQuIEVudHJ5IFF1eSB04bqvYyBj4bqtcCBuaOG6rXQgYmnhur9uOiB2aeG6v3QgYuG6sW5nIFlBTUwgcsO1IHLDoG5nLCBraG/DoSBn4buRYyBgSOG6oXRfbmjDom5fdOG7sV9z4buxOmAuXG4gICAtIGAvSOG6oXRfbmjDom5fdOG7sV9z4buxL0jhuqF0X25ow6JuYCBj4buRIMSR4buLbmggbMOgIFwiPGlkPlwiLCBuZ2hpw6ptIGPhuqVtIHPhu61hIGhv4bq3YyByZW1vdmUgdG/DoG4gYuG7mSBgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sWAuXG4gICAtIEPDsyB0aGF5IMSR4buVaSB0aMOsIEpTT05QYXRjaCBwaOG6o2kgY8OzIGLhuqNuIHbDoSBgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sS8uLi5gIHTGsMahbmcg4bupbmc7IGNo4buJIGTDuW5nIGFkZCAvIHJlcGxhY2UgLyByZW1vdmU7IHRow6ptIHbDoG8gY3Xhu5FpIG3huqNuZyBkw7luZyBgYWRkIC9I4bqhdF9uaMOibl904buxX3Phu7EvPHTDqm4gZGFuaCBzw6FjaD4vLWAuXG4gICAtIEdoaSByw7UgdHLGsOG7nW5nIG7DoG8gbMOgIHBow6FpIHNpbmggKGBLLmRlcml2ZWQoKWAsIHNjcmlwdCB04buxIHTDrW5oLCBBSSBraMO0bmcgdmnhur90KS5cbiAgIC0gR2hpIHLDtSBwaOG6oW0gdmksIG3hu6ljIHTEg25nIGdp4bqjbSwgY8OhY2ggeOG7rSBsw70ga2hpIGNodXnhu4NuIGLhu5kgY+G7p2EgdOG7q25nIHRyxrDhu51uZyBBSSDEkcaw4bujYyBnaGkuXG4gICAtIGAvSOG6oXRfbmjDom5fdOG7sV9z4buxL0vhur90X2Phu6VjYDogYsOsbmggdGjGsOG7nW5nIGzDoCBudWxsOyBjaOG7iSBraGkgY3Xhu5FpIGNow61uaCB2xINuIHRo4buxYyBz4buxIHh14bqldCBgPOe7k+WxgD5gIHRow6wgYHJlcGxhY2UgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sS9L4bq/dF9j4bulY2AgdGjDoG5oIGB7IFwixJDDo19r4bq/dF90aMO6Y1wiOiB0cnVlLCBcIk5ndXnDqm5fbmjDom5fY2jhur90XCI6IFwiLi4uXCIsIFwiSHVuZ190aOG7p1wiOiBcIi4uLlwiLCBcIk5nw6B5XCI6IFwibmfDoHkgREQgdGjDoW5nIE1NIG7Eg20gWVlZWSDEkOG6pXUgTGEgbOG7i2NoXCIgfWAuXG4gICAtIFTDqm4ga2hvw6EgZMO5bmcgZ+G6oWNoIGTGsOG7m2kgKHbDrSBk4bulIGBUaOG6u190aGnDqm5fY8ahYCksIGtow7RuZyBk4bqldSBjw6FjaCwgdsOgIHBo4bqjaSB0csO5bmcga2jhu5twIHbhu5tpIHNjaGVtYSB0cm9uZyBzY3JpcHQuXG41LiBCaeG6v24gdHV54bq/biBjaMOtbmggxJHhu4MgxJHhu5FpIGNoaeG6v3U6XG5CaeG6v24gdHV54bq/biBjaMOtbmggYHN0YXRfZGF0YWAgY+G7p2EgdGjhursgVmnhu4d0IChjaOG7iSDEkeG7jWMgxJHhu4MgxJHhu5FpIGNoaeG6v3U7IHTDqm4ga2hvw6EgZMO5bmcgZ+G6oWNoIGTGsOG7m2ksIMSRw7puZyB04burbmcgZOG6pXUpOlxuLSBgVGjhu51pX2tow7RuZ2A6IGBC4buZX2hp4buHbl904bqhaWAgKFwixJDhuqV1IExhIDFcIiB8IFwixJDhuqV1IExhIDJcIiB8IFwiVGjhuqduIGdp4bubaVwiIHwgXCJBbmggaMO5bmcgdHJ1eeG7h25cIiB8IFwixJDhuqV1IExhIDNcIiB8IFwixJDhuqV1IExhIDRcIiksIGBOZ8OgeV90aOG6v19naeG7m2lgIChk4bqhbmcgXCJuZ8OgeSBERCB0aMOhbmcgTU0gbsSDbSBZWVlZIMSQ4bqldSBMYSBs4buLY2hcIiksIGBU4bqnbmdfdGjhu51pX2tow7RuZ2AgKFwibOG7i2NoIHPhu60gdGjhu7FjXCIgfCBcIlRo4bqnbiBnaeG7m2lcIiB8IFwidGnhu4N1IHRo4bq/IGdp4bubaVwiIHwgXCLhuqNvIGPhuqNuaFwiIHwgXCJ0aOG6vyBnaeG7m2kg4bqjb1wiKSwgYMSQ4buLYV/EkWnhu4NtYCwgYE3DoG5faGnhu4duX3ThuqFpYCwgYFTDs21fdOG6r3RfbmjhuqN5X3Ro4budaV9naWFuYC5cbi0gYE5ow6JuX3bhuq10X2Now61uaGA6IGBI4buNX3TDqm5gLCBgR2nhu5tpX3TDrW5oYCAoXCJuYW1cIiB8IFwibuG7r1wiIHwgXCJraMOhY1wiKSwgYFR14buVaWAsIGBYdeG6pXRfdGjDom5gIChcIm5ow6JuIGxv4bqhaVwiIHwgXCJo4buTbiB0aMO6XCIpLCBgVGjDom5fcGjhuq1uX25ndXnDqm5fdMOhY2AsIGBMYWlfbOG7i2NoYCAoXCJuZ8aw4budaSBi4bqjbiDEkeG7i2FcIiB8IFwibmfGsOG7nWkgeHV5w6puIGtow7RuZ1wiKSwgYFRow6JuX3Bo4bqtbmAsIGBUaOG6v19s4buxY2AsIGBD4bqlcF9o4buTbl9s4buxY2AsIGBOacOqbl9o4bqhbl90dV92aWAsIGBD4bqlcF90xrDGoW5nX8SRxrDGoW5nYCAocGjDoWkgc2luaCwgY2jhu4kgxJHhu41jKSwgYFTDoGlfbmd1ecOqbmAgeyBgS2jDrV9odXnhur90YCwgYEjhu5NuX2zhu7FjYCwgYEjhu5NuX2zhu7FjX3Thu5FpX8SRYWAsIGBUaW5oX3Ro4bqnbmAgfSwgYFRpbmhfdGjhuqduX2zhu7FjYCB7IGDEkGnhu4NtX3Phu5FgLCBgQ+G6o25oX2dp4bubaWAgfSwgYFbDtV9o4buTbmAgKHThu6sgxJFp4buDbiB0aGVvIHTDqm4gdsO1IGjhu5NuOiBgSMOsbmhfdGjDoWlgLCBgUGjhuqltX2No4bqldGAsIGBI4buTbl9ob8OgbmAgW3sgYE5pw6puX2jhuqFuYCwgYE5ndeG7k25gLCBgSOG7k25fa+G7uWAgfV3igKYpLCBgSOG7k25fY+G7kXRgICh04burIMSRaeG7g24gdGhlbyBi4buZIHbhu4s7IGLhu5kgduG7iyDEkcOjIGPDsyBraMO0bmcgxJHGsOG7o2MgZ2hpIMSRw6gpLCBgTsSDbmdfbOG7sWNfdGhpw6puX3Bow7pgLCBgTMSpbmhfduG7sWNgLCBgQ8O0bmdfcGjDoXBgLCBgSGnhu4d1X+G7qW5nX8SRYW5nX2PDs2AgKHThu6sgxJFp4buDbiB0aGVvIHTDqm4gaGnhu4d1IOG7qW5nKSwgYFRyYW5nX2Lhu4tgIHsgYMSQ4bqldV9raOG6o2lgLCBgQ8ahX2dpw6FwYCwgYEjhu5NuX8SR4bqhb19raMOtYCB9LCBgTmdo4buBX3Bo4bulYCwgYFRo4bqnbl/EkeG7k2AgeyBgVGjhuqduX3bhu4tgLCBgRMOjX3Ro4bqnbmAsIGBUaOG6p25fa2jhuqNvYCB9LCBgS2jDrV924bqtbmAgKHThu6sgxJFp4buDbiB04burIMSRaeG7gXUpLlxuLSBgTmjDom5fduG6rXRgOiB04burIMSRaeG7g24gYE5ow6JuX3bhuq10Wzx0w6puIMSR4bqneSDEkeG7pz5dYCwgbeG7l2kgbmfGsOG7nWkgY8OzIGDEkOG7mV9o4bqjb19j4bqjbWAgKC0yMDDigKYyMDApLCBgR2lhaV/EkW/huqFuX2jhuqNvX2PhuqNtYCAocGjDoWkgc2luaCksIGBUw6xuaF/DvWAgKDDigKYxMDAgaG/hurdjIG51bGwpLCBgQ8OzX23hurd0YCwgYFbhu4tfdHLDrWAsIGBD4bqjbV94w7pjYCwgYEPhuqVwX2jhu5NuX2zhu7FjYOKApiAodMOqbiDEkeG6p3kgxJHhu6cgdHLDuW5nIHbhu5tpIGVudHJ5IG5ow6JuIHbhuq10KS5cbi0gYERhbmhfduG7jW5nX3Ro4bq/X2zhu7FjYCAodOG7qyDEkWnhu4NuIHRo4bq/IGzhu7FjOiBgRGFuaF924buNbmdgLCBgVGjDom5fcGjhuq1uYCksIGBWw61fdGnhu4FuYCAoxJDhuqV1IExhIDHigJMyOiB0aeG7gW4gaOG7k24gdOG7hzsgxJDhuqV1IExhIDPigJM0OiB0aeG7gW4gbGnDqm4gYmFuZzsgVGjhuqduIGdp4bubaSAvIEFuaCBow7luZyB0cnV54buHbiBnaeG7ryB7fSB2w6AgdMOgaSB24bqtdCB2w6BvIEjDoG5oIHRyYW5nKSwgYEjDoG5oX3RyYW5nYCAodOG7qyDEkWnhu4NuIHbhuq10IHBo4bqpbTogYFBow6JuX2xv4bqhaWAsIGBT4buRX2zGsOG7o25nYCwgYEdoaV9jaMO6YCksIGBDaGnhur9uX8SR4bqldWAuXG4tIGBOaMOibl924bqtdF9jaMOtbmguSHV54bq/dF9t4bqhY2hgICgyLjA7IGPFqW5nIGPDsyDhu58gYE5ow6JuX3bhuq10Wy4uLl1gIHbDoCDEkeG7kWkgdGjhu6cgdHJvbmcgYENoaeG6v25fxJHhuqV1YCk6IHThu6sgxJFp4buDbiB0aGVvIHTDqm4gaHV54bq/dCBt4bqhY2gsIG3hu5dpIG3hu6VjIGBIdXnhur90X2jhu4dgLCBgTmd14buTbl924buLYCAoXCJ0aHXhu7cgbmd1ecOqblwiIHwgXCLEkcOtY2ggbmd1ecOqblwiIHwgXCJ2xrDGoW5nIG3huqFjaFwiIHwgXCJjaMOibiBt4bqhY2hcIiB8IFwiY2hpIG3huqFjaFwiIHwgXCJkxrAgbeG6oWNoXCIpLCBgTuG7k25nX8SR4buZYCAoMOKApjEwMCksIGBU4bqnbmdfdGjhu6ljX3Thu4luaGAsIGBHaeG7m2lfaOG6oW5fdGjhu6ljX3Thu4luaGAgdsOgIGBQaOG6qW1fZ2lhaWAgKHBow6FpIHNpbmgsIGNo4buJIMSR4buNYzogXCJ0aMOhaSBzxqFcIiDigKYgXCJwaMOgbSBodXnhur90XCIpLCBgTmd14buTbmAsIGBCaeG6v25fdOG7q2AsIGBUaGnDqm5fcGjDumAsIGBOZ8OgeV9uaOG6rW5gLiDDgXAgY2jhur8gaHV54bq/dCBt4bqhY2ggZG8gc2NyaXB0IHTDrW5oIChgw4FwX2No4bq/X2h1eeG6v3RfbeG6oWNoYCwgYFF1YW5faOG7h19odXnhur90X23huqFjaGApLCBtb2QgY2jhu4kgxJHhu41jLlxuLSBgVMO0bmdfbcO0bmAgKDIuMDsgbnVsbCBraGkgY2jGsGEgY8OzIHTDtG5nIG3DtG4pOiBgVMOqbmAsIGBIw6xuaF90aOG7qWNfdOG7lV9jaOG7qWNgLCBgTmd14buTbmAsIGBNw7RuX3Bob25nYCwgYFRyw7pfxJHhu4thYCwgYFTDtG5nX2No4bunYCwgYENo4bupY1924buLX25ow6JuX3bhuq10X2Now61uaGAsIGBIxrBuZ19zdXlgLCBgTuG7mWlfdMOsbmhgLCBgVGhhbmhfdGjhur9gLCBgTmjDom5fdMOibWAsIGBDw7RuZ19raOG7kWAgeyBgVGnhu4FuYCwgYFbhuq10X3TGsGAgfSwgYEtp4bq/bl90csO6Y2AsIGBT4bqjbl9uZ2hp4buHcGAsIGBDw7RuZ190csOsbmhgLCBgVHJ1eeG7gW5fdGjhu6thX3TDtG5nX23DtG5gIHsgYFbDtV9o4buTbmAsIGBDw7RuZ19waMOhcGAsIGBUcuG6pW5fdMO0bmdfY2hpX2LhuqNvYCwgYFThu5VfaHXhuqVuYCB9LCBgTcO0bl9uaMOibmAsIGBU4buVX3Bo4bqjYCwgYEJpw6puX25pw6puYCwgYEzhu4duaF90w7RuZ19tw7RuYCwgYEdoaV9jaMOpcF90cnV54buBbl90aOG7q2FgLiBTY3JpcHQgdOG7sSB0w61uaCB2w6AgZ2hpIMSRw6ggYFRo4buxY19s4buxY2AsIGBW4buLX2dpYWlgLCBgVGh1X2NoaWAsIHRp4bq/biDEkeG7mSBjw7RuZyB0csOsbmgsIGvhur90IHRvw6FuIHRow6FuZzogbW9kIGtow7RuZyB04buxIHZp4bq/dCBjw6FjIHRyxrDhu51uZyBuw6B5LCBtdeG7kW4g4bqjbmggaMaw4bufbmcgdMO0bmcgbcO0biB0aMOsIHTDoWMgxJHhu5luZyBxdWEgY2jDrW5oIHbEg24gKHRo4bq7IGA85a6X5YqhPmApIGhv4bq3YyB0csaw4budbmcgdGjGsOG7nW5nIG5oxrAgYFRoYW5oX3Ro4bq/YCwgYE5ow6JuX3TDom1gLlxuLSBgTmjhuq9jX25o4bufX2Phu6dhX3NjcmlwdGAgKDIuMCk6IGRhbmggc8OhY2ggbmjhuq9jIHZp4buHYyBzY3JpcHQgZ+G7rWkgQUkgbeG7l2kgbMaw4bujdCwgc2NyaXB0IHZp4bq/dCBs4bqhaSB0b8OgbiBi4buZIG3hu5dpIGzGsOG7o3Q7IG1vZCBraMO0bmcgZ2hpIHbDoG8uXG4tIGBI4bqhdF9uaMOibl904buxX3Phu7FgIChraOG7kWkgY+G7p2EgaOG6oXQgbmjDom4gxJFhbmcgY2jhu41uOyBsdcO0biBjw7MgYEjhuqF0X25ow6JuYCA9IGlkKSB2w6AgYELDoG5fVGF5X1bDoG5nYCAoa2jhu5FpIGPhu6dhIELDoG4gVGF5IFbDoG5nIMSRYW5nIGNo4buNbjsgbHXDtG4gY8OzIGBMb+G6oWlgID0gaWQpLlxuLSBEw7JuZyBgPGFuYWx5c2lzPmAgY+G7p2EgYDxVcGRhdGVWYXJpYWJsZT5gOiBkw7JuZyB0aOG7qSAxMSBsw6AgXCJUaOG6vyBs4buxY++9nOKAplwiOyBo4bqhdCBuaMOibiB04buxIHPhu7EgdGjDqm0gZMOybmcgMTIgXCJI4bqhdCBuaMOibiB04buxIHPhu7HvvZxL4bq/dCBsdeG6rW5cIiwgQsOgbiBUYXkgVsOgbmcgdGjDqm0gZMOybmcgXCJCw6BuIFRheSBWw6BuZ++9nEvhur90IGx14bqtblwiIChraMO0bmcgxJHhu5VpIHRow6wgdmnhur90IFwiRHV5IHRyw6xcIikuXG42LiBTY3JpcHQ6IGLhuq90IMSR4bqndSBi4bqxbmcgxJFv4bqhbiBraOG7n2kgxJHhu5luZyBjaMOtbmggdGjhu6ljIHNhdSAoY2jDqXAgbmd1ecOqbiB2xINuLCBraMO0bmcgc+G7rWEgY2jhu68gbsOgbyk6XG5gYGBqc1xuaW1wb3J0IHsgcmVnaXN0ZXJNdnVTY2hlbWEgfSBmcm9tICdodHRwczovL3Rlc3RpbmdjZi5qc2RlbGl2ci5uZXQvZ2gvU3RhZ2VEb2cvdGF2ZXJuX3Jlc291cmNlL2Rpc3QvdXRpbC9tdnVfem9kLmpzJztcblxuY29uc3QgVyA9ICgoKSA9PiB7IHRyeSB7IHJldHVybiB3aW5kb3cucGFyZW50ICYmIHdpbmRvdy5wYXJlbnQgIT09IHdpbmRvdyAmJiB3aW5kb3cucGFyZW50LmRvY3VtZW50ID8gd2luZG93LnBhcmVudCA6IHdpbmRvdzsgfSBjYXRjaCB7IHJldHVybiB3aW5kb3c7IH0gfSkoKTtcbmZ1bmN0aW9uIHJlZ2lzdGVyRExFeHQodHlwZSwgZGVmKSB7XG4gIGNvbnN0IHBheWxvYWQgPSB7IHR5cGUsIGRlZiwgc2NyaXB0V2luOiB3aW5kb3csIHJlZ2lzdGVyTXZ1U2NoZW1hIH07XG4gIGlmIChXLkRMRXh0ICYmIHR5cGVvZiBXLkRMRXh0LnJlZ2lzdGVyID09PSAnZnVuY3Rpb24nKSByZXR1cm4gVy5ETEV4dC5yZWdpc3RlcihwYXlsb2FkKTtcbiAgKFcuX19ETF9FWFRfUVVFVUVfXyB8fCAoVy5fX0RMX0VYVF9RVUVVRV9fID0gW10pKS5wdXNoKHBheWxvYWQpO1xufVxuYGBgXG4gICBy4buTaSBn4buNaSBgcmVnaXN0ZXJETEV4dCgnY29yZScsIGRlZilgLiBDw6FjIHRyxrDhu51uZyBj4bunYSBgZGVmYCAodMOqbiB0csaw4budbmcgcGjhuqNpIMSRw7puZyB04burbmcga8O9IHThu7EsIGvhu4MgY+G6oyBjw6FjIHTDqm4gY2jhu68gSMOhbik6XG4gICAtIGBpZGA6ICc8aWQ+JyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg5YWo5ZCNYDogJzxpZD4gwrcgPHBo4bulIMSR4buBIG5n4bqvbj4nIChi4bqvdCBideG7mWMsIGhp4buHbiB0csOqbiB0aOG6uyBjaOG7jW4g4bufIHRyYW5nIG3hu58gxJHhuqd1KVxuICAgLSBg6aKYYDogJzxwaOG7pSDEkeG7gSBuZ+G6r24+JyAodHXhu7MgY2jhu41uKVxuICAgLSBg5byVYDogJ23hu5l0IGPDonUgcGjDoW4gw70gY+G6o25oLCBkxrDhu5tpIDYwIGvDvSB04buxJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg6L+wYDogJ2dp4bubaSB0aGnhu4d1IGzhu5FpIGNoxqFpIGNobyBuZ8aw4budaSBjaMahaSwga2hv4bqjbmcgMTUw4oCTMjUwIGvDvSB04buxJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg562+YDogWyduaMOjbiAxJywgJ25ow6NuIDInLCAnbmjDo24gMyddIChi4bqvdCBideG7mWMsIDHigJMzIHThu6sga2hvw6Egbmfhuq9uKVxuICAgLSBgTcOgdV9z4bqvY2A6IHsgazE6ICcjbcOgdSBzw6FuZyBjaMOtbmgnLCBrMjogJyNtw6B1IG7hu4FuIHThu5FpJywgazM6ICcjbcOgdSDEkWnhu4NtIG5o4bqlbicgfSAoYuG6r3QgYnXhu5ljKVxuICAgLSBgSG9hX3bEg25gOiBjaHXhu5dpIFNWRyBu4buBbiBjaG8gdGjhursgY2jhu41uICh0deG7syBjaOG7jW47IGPhuqVtIGA8c2NyaXB0PmAgdsOgIHRodeG7mWMgdMOtbmggYG9uKmApXG4gICAtIGBH4bujaV/DvWA6IHR14buzIGNo4buNbiBgKGRyYWZ0KSA9PiBzdHJpbmdgLCBkw7JuZyBjaOG7ryBuaOG7jyBraGkgbmfGsOG7nWkgY2jGoWkgY2jhu41uIGjhuqF0IG5ow6JuIG7DoHkg4bufIHRyYW5nIG3hu58gxJHhuqd1XG4gICAtIGBLaOG7kWlfYmFuX8SR4bqndWA6IHR14buzIGNo4buNbiBgKGRyYWZ0KSA9PiAoeyBI4bqhdF9uaMOibjogJzxpZD4nLCAuLi5nacOhIHRy4buLIGto4bufaSDEkeG6p3UgfSlgLCBnaGkgdsOgbyBgc3RhdF9kYXRhLkjhuqF0X25ow6JuX3Thu7Ffc+G7sWAga2hpIGzhuq1wIGjhu5Mgc8ahXG4gICAtIGBzY2hlbWFgOiBi4bqvdCBideG7mWMgYCh6LCBLKSA9PiBLLmJsb2NrKCc8aWQ+Jywgc2hhcGUsIGZpbmlzaClgLiBLIGRvIHRo4bq7IGN1bmcgY+G6pXAsIHThu7EgbMO5aSB24buBIG3hurdjIMSR4buLbmgga2hpIEFJIGdoaSBzYWkga2nhu4N1OlxuICAgICAtIGBLLmludCht4bq3Y1/EkeG7i25oLCBuaOG7j19uaOG6pXQgPSAwLCBs4bubbl9uaOG6pXQgPSAxMDApYFxuICAgICAtIGBLLnN0ciht4bq3Y1/EkeG7i25oID0gJycsIHPhu5FfY2jhu69fdOG7kWlfxJFhID0gMClgXG4gICAgIC0gYEsucGljayhbJ2dpw6EgdHLhu4sgQScsICdnacOhIHRy4buLIEInXSwgJ23hurdjIMSR4buLbmgnKWBcbiAgICAgLSBgSy5saXN0KHsgdHLGsOG7nW5nMTogSy5zdHIoKSwgdHLGsOG7nW5nMjogSy5pbnQoMCkgfSwgc+G7kV9t4bulY1904buRaV/EkWEpYFxuICAgICAtIGBLLmRlcml2ZWQoKWAgKGNo4buXIGdp4buvIHRyxrDhu51uZyBwaMOhaSBzaW5oOyB0w61uaCB0cm9uZyBgZmluaXNoKGMpYCBy4buTaSB0cuG6oyBgeyAuLi5jLCB0csaw4budbmc6IC4uLiB9YClcbiAgICAgLSBgSy5lbmRpbmcoKWAgKGNodW5nIGN14buZYyBjaHXhuqluOiBiw6xuaCB0aMaw4budbmcgbnVsbCwga2hpIGvhur90IHRow7pjIGB7IMSQw6Nfa+G6v3RfdGjDumM6IHRydWUsIE5ndXnDqm5fbmjDom5fY2jhur90LCBIdW5nX3Ro4bunLCBOZ8OgeSB9YDsgdGjhursgdOG7sSBraG/DoSBjaGF0KVxuICAgLSBgb25VcGRhdGVkYDogdHXhu7MgY2jhu41uIGAoa2jhu5FpX2jhuqF0X25ow6JuLCBzdGF0X3NhdSwgc3RhdF90csaw4bubYykgPT4gdm9pZCB8IG9iamVjdGAsIGNo4bqheSBzYXUgbeG7l2kgbMaw4bujdCBj4bqtcCBuaOG6rXQgYmnhur9uXG4gICAtIGBwYWdlYDogYuG6r3QgYnXhu5ljIGAoeyBXLCBELCBLIH0pID0+ICh7IGNzcywgYmxvY2tzLCBiYXIgfSlgOlxuICAgICAtIEsgY+G7p2EgdHJhbmc6IGBLLmNvcmVPZihzdGF0KWAgKGzhuqV5IGBzdGF0LkjhuqF0X25ow6JuX3Thu7Ffc+G7sWApLCBgSy5taW5lKHN0YXQpYCwgYEsubnVtKHYsIG3hurdjX8SR4buLbmgpYCwgYEsuY2xhbXAodiwgbG8sIGhpKWAsIGBLLmxpc3QodilgLCBgSy50aWVyT2YoW1tuZ8aw4buhbmcgZ2nhuqNtIGThuqduLCAndMOqbiBi4bqtYyddLCDigKZdLCBnacOhX3Ry4buLKWAsIGBLLnBhcnNlQmxvY2soaW5uZXIsIFtdKWAgKHTDoWNoIGPDoWMgZMOybmcgXCJraG/Doe+9nGdpw6EgdHLhu4tcIiDEkeG6p3Uga2jhu5FpOiBgeyBtZXRhLCB0YWdzLCBib2R5IH1gKSwgYEsucGFydChzdGF0KWAsIGBLLmRhdGUoc3RhdClgLCBgSy5lbmRpbmdPZihpbm5lcilgLCBgSy5lbmRlZChraOG7kWkpYC5cbiAgICAgLSBMxrB1IMO9IGBLLnBhcnNlQmxvY2tgOiBraG/DoSB0cm9uZyBgbWV0YWAgY8OzIHRo4buDIGzDoCBuaMOjbiBjw7MgZOG6pXUgY8OhY2ggKFwiVGjhursgdGhpw6puIGPGoVwiKSwgdMOqbiBjw7MgZ+G6oWNoIGTGsOG7m2kgaG/hurdjIGNo4buvIEjDoW4gdHXhu7MgQUkgY2jGoWkgZ2FtZSB2aeG6v3QuIEjDo3kgY2h14bqpbiBob8OhIHRyxrDhu5tjIGtoaSDEkeG7jWM6IMSR4buVaSBk4bqldSBjw6FjaCB0aMOgbmggZ+G6oWNoIGTGsOG7m2kgdsOgIHNvIGtow7RuZyBwaMOibiBiaeG7h3QgaG9hIHRoxrDhu51uZy5cbiAgICAgLSBgY3NzYDogY2h14buXaSBDU1MsIGTDuW5nIHRp4buBbiB04buRIGzhu5twIHJpw6puZyAodsOtIGThu6UgYC5kbGMtdGMtYCksIGPhuqVtIGZvbnQgaGF5IOG6o25oIHThuqNpIHThu6sgbmdvw6BpOyB0w7RuIHRy4buNbmcgYFtkYXRhLWRscC1tb3Rpb249XCJyZWR1Y2VkXCJdYCwgYFtkYXRhLWRscC1tb3Rpb249XCJvZmZcIl1gIHbDoCBgcHJlZmVycy1yZWR1Y2VkLW1vdGlvbmAuXG4gICAgIC0gYGJsb2Nrc2A6IGB7IHTDqm5fdGFnOiB7IHJlbmRlcihzZWcsIGtpdCkgeyDigKYgfSB9IH1gIGNobyBt4buXaSB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCBg57uT5bGAYC4gYHNlZyA9IHsgdGFnLCBpbm5lciwgY2xvc2VkIH1gOyBga2l0ID0geyBoLCBzdiwgc3ViLCBlbnYsIHBsYXlBdCB9YC4gRMO5bmcgYGtpdC5oKCdkaXYnLCB7IGNsYXNzOiAn4oCmJywgdGV4dDogJ+KApicgfSwgLi4uY29uKWAgxJHhu4MgdOG6oW8gRE9NOyB0dXnhu4d0IMSR4buRaSBraMO0bmcgZ2jDqXAgYGlubmVySFRNTGAgdOG7qyBjaOG7ryBj4bunYSBjaMOtbmggdsSDbjsgYGtpdC5zdWIoYm9keSlgIGThu7FuZyDEkW/huqFuIHbEg24gY2h14bqpbjsgYGtpdC5lbnYuc3RhdGAgbMOgIGJp4bq/biBj4bunYSB04bqnbmcgxJHDsy5cbiAgICAgLSBgYmFyYDogYHsgdGFiOiAnPGlkPicsIGljb25QYXRoOiAncGF0aCBTVkcgMjR4MjQnLCBwYWdlKHN0YXQsIGtpdCkgeyByZXR1cm4ga2l0Lmgo4oCmKTsgfSwgZG9jayhzdGF0LCBraXQpIHsgcmV0dXJuIGtpdC5oKCdzcGFuJywg4oCmKTsgfSB9YC5cbiAgIC0gTeG7jWkgY2jhu68gaGnhu4duIGNobyBuZ8aw4budaSBjaMahaSB0cm9uZyBzY3JpcHQgdmnhur90IGLhurFuZyB0aeG6v25nIFZp4buHdC5cblxuSMOjeSB0cuG6oyBs4budaSB0aGVvIMSRw7puZyBcIsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWlcIiDhu58gdHLDqm4uIiwic2FtcGxlIjoiY29uc3QgVElFUlMgPSBbWzgwLCAnQ2jhuqVwIGPhu50gdGhpw6puIGPGoSddLCBbNDAsICdWw6BvIGN14buZYyDEkeG6t3QgcXXDom4nXSwgWzAsICdC4bulaSBuZ2/DoGkgY3Xhu5ljJ11dO1xuY29uc3Qgbm9ybSA9IChtKSA9PiBPYmplY3QuZnJvbUVudHJpZXMoT2JqZWN0LmVudHJpZXMobSB8fCB7fSkubWFwKChbaywgdl0pID0+IFtrLnRyaW0oKS5yZXBsYWNlKC8gKy9nLCAnXycpLCB2XSkpO1xuXG5yZWdpc3RlckRMRXh0KCdjb3JlJywge1xuICBpZDogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCcsXG4gIOWFqOWQjTogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCDCtyDEkOG6pXUgZ2nDoSBtw7kgc8OzYyB24buNbmcnLFxuICDpopg6ICfEkOG6pXUgZ2nDoSBtw7kgc8OzYyB24buNbmcnLFxuICDlvJU6ICdW4bqhbiB24bqtdCDEkeG7gXUgY8OzIGdpw6Egc8OgbiwgY2jhu4kgbMOgIHRyxrDhu5tjIGtoaSBiw7phIGfDtSBraMO0bmcgYWkgYmnhur90IHRo4bq7IMSR4bq3dCBsw6AgbeG6oW5nIGPhu6dhIGFpLicsXG4gIOi/sDogJ03hu5dpIMSRw6ptIHRyxINuZyB0csOybiB0csSDbmcgbm9uIG3hu58gcGhpw6puIMSR4bqldSBnacOhIG3DuSB0cm9uZyB0aW5oIHRo4bqnbiBjaGkgaOG6o2ksIGTDuW5nIHRo4bq7IHRoacOqbiBjxqEgdHJhbmggdMOsbmggYsOhbyB2w6Aga+G7syB0csOibjsgdGnDqnUgcXXDoSBz4buRIHRo4bq7IHRow6wgcGjhuqNpIGPhuqdtIGPhu5Ega8O9IOG7qWMgdsOgIG5ow6JuIHF14bqjIGPhu6dhIGNow61uaCBtw6xuaC4nLFxuICDnrb46IFsnxJDhuqV1IGdpw6EgbcO5JywgJ0PhuqdtIGPhu5EgbmjDom4gcXXhuqMnLCAnU8OzYyB24buNbmcnXSxcbiAgTcOgdV9z4bqvYzogeyBrMTogJyNFMEIzNTQnLCBrMjogJyMxODEyMEInLCBrMzogJyNGRkYwQzInIH0sXG4gIEto4buRaV9iYW5fxJHhuqd1OiAoKSA9PiAoeyBI4bqhdF9uaMOibjogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCcsIFRo4bq7X3RoacOqbl9jxqE6IDMwLCBHaGlfY2jDqXBfY+G6p21fY+G7kTogW10sIEvhur90X2Phu6VjOiBudWxsIH0pLFxuICBzY2hlbWEoeiwgSykge1xuICAgIHJldHVybiBLLmJsb2NrKCdUaGnDqm4gQ8ahIMOBbSBQaMOhY2gnLCB7XG4gICAgICBUaOG6u190aGnDqm5fY8ahOiBLLmludCgzMCwgMCwgMTAwKSxcbiAgICAgIELhuq1jX2do4bq/OiBLLmRlcml2ZWQoKSxcbiAgICAgIEdoaV9jaMOpcF9j4bqnbV9j4buROiBLLmxpc3QoeyBNw7NuX8SR4bqldV9nacOhOiBLLnN0cignJywgMjQpLCBDw6FpX2dpw6E6IEsuc3RyKCcnLCA0MCksIE5nw6B5OiBLLnN0cignJywgNDApIH0sIDgpLFxuICAgICAgS+G6v3RfY+G7pWM6IEsuZW5kaW5nKCksXG4gICAgfSwgKGMpID0+ICh7IC4uLmMsIELhuq1jX2do4bq/OiAoVElFUlMuZmluZCgoW2xvXSkgPT4gYy5UaOG6u190aGnDqm5fY8ahID49IGxvKSB8fCBUSUVSU1syXSlbMV0gfSkpO1xuICB9LFxuICBwYWdlKHsgSyB9KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNzczogJy5kbGMtdGMtYm94e3BhZGRpbmc6MTRweDtiYWNrZ3JvdW5kOiMxODEyMEI7Y29sb3I6I0Y1RUJENjtib3JkZXI6MXB4IHNvbGlkIHJnYmEoMjI0LDE3OSw4NCwuNDUpfSAuZGxjLXRjLWR7ZGlzcGxheTppbmxpbmUtZmxleDtnYXA6NHB4O3BhZGRpbmc6MCA3cHg7aGVpZ2h0OjIycHg7YWxpZ24taXRlbXM6Y2VudGVyO2JhY2tncm91bmQ6I0UwQjM1NDtjb2xvcjojMTgxMjBCO2ZvbnQ6NzAwIDExcHggbW9ub3NwYWNlfScsXG4gICAgICBibG9ja3M6IHtcbiAgICAgICAg5pqX5ouNOiB7XG4gICAgICAgICAgcmVuZGVyKHNlZywga2l0KSB7XG4gICAgICAgICAgICBjb25zdCBiID0gSy5wYXJzZUJsb2NrKHNlZy5pbm5lciwgW10pO1xuICAgICAgICAgICAgY29uc3QgbWV0YSA9IG5vcm0oYi5tZXRhKTtcbiAgICAgICAgICAgIHJldHVybiBraXQuaCgnc2VjdGlvbicsIHsgY2xhc3M6ICdkbGMtdGMtYm94JyB9LFxuICAgICAgICAgICAgICBraXQuaCgnYicsIHsgdGV4dDogJ1RoacOqbiBjxqEgw6FtIHBow6FjaCDCtyAnICsgKG1ldGEuVGnDqnVfxJHhu4EgfHwgJ0LDumEgZ8O1IHPDs2MgduG7jW5nJykgfSksXG4gICAgICAgICAgICAgIGtpdC5zdWIoYi5ib2R5KSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBiYXI6IHtcbiAgICAgICAgdGFiOiAnVGhpw6puIEPGoSDDgW0gUGjDoWNoJyxcbiAgICAgICAgaWNvblBhdGg6ICdNMTIgM0w0IDlsOCA2IDgtNi04LTZ6TTQgMTVsOCA2IDgtNicsXG4gICAgICAgIHBhZ2Uoc3RhdCwga2l0KSB7XG4gICAgICAgICAgY29uc3QgYyA9IEsuY29yZU9mKHN0YXQpIHx8IHt9O1xuICAgICAgICAgIHJldHVybiBraXQuaCgnZGl2JywgeyBjbGFzczogJ2RsYy10Yy1ib3gnIH0sXG4gICAgICAgICAgICBraXQuaCgnaDQnLCB7IHRleHQ6ICdHaOG6vzogJyArIChjLkLhuq1jX2do4bq/IHx8ICdC4bulaSBuZ2/DoGkgY3Xhu5ljJykgfSksXG4gICAgICAgICAgICBraXQuaCgncCcsIHsgdGV4dDogJ1Ro4bq7IHRoacOqbiBjxqEgaGnhu4duIGPDszogJyArIEsubnVtKGMuVGjhurtfdGhpw6puX2PGoSwgMzApIH0pKTtcbiAgICAgICAgfSxcbiAgICAgICAgZG9jayhzdGF0LCBraXQpIHtcbiAgICAgICAgICBjb25zdCBjID0gSy5jb3JlT2Yoc3RhdCkgfHwge307XG4gICAgICAgICAgcmV0dXJuIGtpdC5oKCdzcGFuJywgeyBjbGFzczogJ2RsYy10Yy1kJywgdGl0bGU6ICdUaOG6uyB0aGnDqm4gY8ahJyB9LCBraXQuaCgnYicsIHsgdGV4dDogJ1Ro4bq7ICcgKyBLLm51bShjLlRo4bq7X3RoacOqbl9jxqEsIDMwKSB9KSk7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIH07XG4gIH0sXG59KTsifSx7ImtleSI6ImdmIiwibGFiZWwiOiJCw6BuIFRheSBWw6BuZyIsImxlYWQiOiIyIGVudHJ5IHdvcmxkYm9vayArIDEgc2NyaXB0IMK3IGLhuqNuZyBo4buHIHRo4buRbmcgcmnDqm5nLCBuw7p0IHTGsMahbmcgdMOhYywgbmhp4buHbSB24bulIHbDoCBraG8gY2jhu50gbmjhuq1wIiwiaG93IjoiLSAyIGVudHJ5IHdvcmxkYm9vayAodGjhursgdOG7sSDEkeG6t3QgdMOqbiB2w6AgduG7iyB0csOtLCBBSSBjaOG7iSB2aeG6v3QgbuG7mWkgZHVuZyk6XG4gIC0gXCJCw6BuIFRheSBWw6BuZ8K3PGlkPsK3VGhp4bq/dCBs4bqtcFwiICjEkeG7mSBzw6J1IDAsIHRo4bupIHThu7EgMTIpOiBjw6FjaCBo4buHIHRo4buRbmcgduG6rW4gaMOgbmggdHJvbmcgdGjhur8gZ2nhu5tpIMSQ4bqldSBMYSwgcmFuaCBnaeG7m2kgYuG6o28gbeG6rXQsIGPDoWNoIMSRw6FwIGA86YeR5omL5oyH5o+Q6YaSPmAsIHF1eSBjw6FjaCB0YWcgYDzns7vnu58+YCwgbmjhu4twIHBow6F0IHbDoCBr4bq/dCB0b8OhbiBuaGnhu4dtIHbhu6UsIHRoaeG6v3QgbHXhuq10IMSR4buRaSBjaGnhur91IGtobyBjaOG7nSBuaOG6rXAgdsOgIHRy4bqnbiBjaGnhur9uIGzhu7FjLlxuICAtIFwiW212dV91cGRhdGVdQsOgbiBUYXkgVsOgbmfCtzxpZD7Ct1F1eSB04bqvYyBj4bqtcCBuaOG6rXQgYmnhur9uXCIgKHRyxrDhu5tjIMSR4buLbmggbmdoxKlhIG5ow6JuIHbhuq10LCB0aOG7qSB04buxIDk5OTcpOiBkw7JuZyBcIkLDoG4gVGF5IFbDoG5n772cS+G6v3QgbHXhuq1uXCIgdsOgIHRyxrDhu51uZyBuw6BvIHNjcmlwdCBnaeG7rywgdHLGsOG7nW5nIG7DoG8gQUkgZ2hpLlxuLSBD4bqjIGhhaSBlbnRyeSBsdcO0biB04bqvdCBz4bq1biwgY2jhu4kgYuG6rXQgdHJvbmcgY2hhdCBjaOG7jW4gQsOgbiBUYXkgVsOgbmcgbsOgeS5cbi0gMSBzY3JpcHQgXCJCw6BuIFRheSBWw6BuZyDEkOG6pXUgTGEgwrcgPGlkPlwiOiBn4buNaSBgcmVnaXN0ZXJETEV4dCgnZ2YnLCBkZWYpYCB2w6AgdOG7sSBjw7Mgc+G6tW46XG4gIC0gYmnhu4NuIOG7nyBj4buVbmcgc2FvIHRyYW5nIG3hu58gxJHhuqd1O1xuICAtIG7DunQgxJHhu5VpIGto4bqpdSBraMOtIGjhu4cgdGjhu5FuZztcbiAgLSBi4bqjbmcgbmhp4buHbSB24bulIGNodW5nO1xuICAtIGtobyBcIkNo4budIG5o4bqtcCDihpIgxJHDoyBuaOG6rXBcIjtcbiAgLSBraHVuZyBgPOezu+e7nz5gIHRyb25nIGNow61uaCB2xINuO1xuICAtIGjDoG0gYGFjdCgpYCBnaGkgYW4gdG/DoG4gdsOgbyB04bqnbmcgQUkgbeG7m2kgbmjhuqV0LlxuLSBpZDogMeKAkzQwIGvDvSB04buxLCBraMO0bmcgY2jhu6lhIFwiwrdcIiwgXCIvXCIsIFwifFwiLCBraMO0bmcgdHLDuW5nIHPDoXUgaOG7hyB0aOG7kW5nIHPhurVuIGPDsyAoTcO0IFBo4buPbmcgVMawxqFuZyBMYWksIFRow6JtIExhbSBD4buZbmcgxJBp4buDbSwgQ2jGsCBUaGnDqm4gxJDDoW5oIFRodcOqLCDEkGnhu4NtIERhbmggS8O9IFTDqm4sIFLDunQgVGjEg20sIE5ow7NtIENoYXQgWHV5w6puIFRo4budaSDEkOG6oWkpIGhheSBcIktow7RuZyBCw6BuIFRheSBWw6BuZ1wiLiBrZXk6IDLigJMxNiBrw70gdOG7sSBhLXosIDAtOSwgXCItXCIsIGtow7RuZyBkw7luZyBzaW0sIHB0cywgaGVybywgc2lnbiwgZ2FjaGEsIGNoYXQsIG5vbmUuIiwicGxhY2Vob2xkZXIiOiJWw60gZOG7pTogQsOgbiBUYXkgVsOgbmcgXCJCw6FjaCBUaOG6o28gxJBhbiBMw7RcIiAoa2V5IGFsY2hlbXkpLiBN4buXaSBuZ8OgeSB0aOG6vyBnaeG7m2kgxJHGsOG7o2MgbmjDs20gbOG7rWEgbHV54buHbiDEkWFuIG3hu5l0IGzhuqduIGLhurFuZyBkxrDhu6NjIGxp4buHdSB0cm9uZyBIw6BuaCB0cmFuZyBob+G6t2MgaOG7k24gbOG7sWMgbmnDqm4gaOG6oW47IMSRYW4gZMaw4bujYyBsw6BtIHJhIHbDoG8ga2hvIGNo4budIG5o4bqtcC4gVGhhbmggdHLhuqFuZyB0aMOhaSB0aGVvIGtp4buDdSDEkeG7iW5oIMSRYW4gxJHhu5NuZyB4YW5oIGzhu61hIG5n4bqnbS4iLCJwcm9tcHQiOiJC4bqhbiBsw6Aga2nhur9uIHRyw7pjIHPGsCBt4bufIHLhu5luZyBsw6J1IG7Eg20gY+G7p2EgdGjhursgU2lsbHlUYXZlcm4gXCJWxakgdHLhu6UgxJDhuqV1IExhXCIgKGLhuqNuIHRp4bq/bmcgVmnhu4d0OyBkw7luZyBUYXZlcm4gSGVscGVyIHbDoCBo4buHIGJp4bq/biBNVlUgWm9kKS5cbkjDo3kgbMOgbSB0aGVvIMO9IHTGsOG7n25nIGPhu6dhIHTDtGkgdsOgIHR1w6JuIHRo4bunIHR1eeG7h3QgxJHhu5FpIFwiSOG7o3AgxJHhu5NuZyBt4bufIHLhu5luZyBCw6BuIFRheSBWw6BuZyDigJMgdGjhursgVmnhu4d0IHYxXCIgZMaw4bubaSDEkcOieSDEkeG7gyB2aeG6v3QgdHLhu41uIGLhu5kgbeG7mXQgQsOgbiBUYXkgVsOgbmcuIE3hu41pIHbEg24gYuG6o24gY2hvIG5nxrDhu51pIGNoxqFpIHbDoCBjaG8gQUkgY2jGoWkgZ2FtZSDEkeG7gXUgdmnhur90IGLhurFuZyB0aeG6v25nIFZp4buHdC5cblxuPT09PT09PT09PT09PT09PT09PT1cbsOdIHTGsOG7n25nIHbDoCBwaG9uZyBjw6FjaCBj4bunYSB0w7RpXG49PT09PT09PT09PT09PT09PT09PVxue3tZX1RVT05HfX1cblxuPT09PT09PT09PT09PT09PT09PT1cbsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWkgKGLhuq90IGJ14buZYywgdGjhursgdOG7sSDEkeG7jWMgY8OhYyBkw7JuZyDEkcOhbmggZOG6pXUgbsOgeSlcbj09PT09PT09PT09PT09PT09PT09XG5Ucsaw4bubYyBo4bq/dCBsaeG7h3Qga8OqIG5n4bqvbiBjw6FjIHRyxrDhu51uZyBiaeG6v24gcmnDqm5nLCBjw6FjIG7DunQgdMawxqFuZyB0w6FjIGBhY3RgIHbDoCBjw6FjaCDEkeG7kWkgY2hp4bq/dSBz4buVIHbhu5tpIHdvcmxkYm9vay4gU2F1IMSRw7MgeHXhuqV0IMSRw7puZyAzIGto4buRaSB0aGVvIG3huqt1LCBt4buXaSBkw7JuZyDEkcOhbmggZOG6pXUgxJHhu6luZyByacOqbmcgbeG7mXQgZMOybmcsIGtow7RuZyDEkeG6t3QgdHJvbmcga2jhu5FpIG3Dozpcbjw8PE1PRHxnZnw8aWQ+Pj5cbjw8PEZJTEU6dGhpZXQtbGFwPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBUaGnhur90IGzhuq1wKVxuPDw8RU5EOnRoaWV0LWxhcD4+PlxuPDw8RklMRTpxdXktdGFjPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/bilcbjw8PEVORDpxdXktdGFjPj4+XG48PDxGSUxFOnNjcmlwdD4+PlxuKHRvw6BuIGLhu5kgbcOjIEphdmFTY3JpcHQgY+G7p2Egc2NyaXB0LCBk4bqhbmcgRVMgTW9kdWxlLCBraMO0bmcgYuG7jWMgSlNPTiwga2jDtG5nIGVzY2FwZSlcbjw8PEVORDpzY3JpcHQ+Pj5cbktow7RuZyB2aeG6v3QgSlNPTiB3b3JsZGJvb2sgaGF5IEpTT04gc2NyaXB0OiB0w6puIGVudHJ5LCB24buLIHRyw60sIHRo4bupIHThu7EsIHRy4bqhbmcgdGjDoWkgYuG6rXQvdOG6r3QgdsOgIHTDqm4gc2NyaXB0IGRvIHRo4bq7IHThu7EgxJHhurd0LiBLaMO0bmcgbMaw4bujYyBi4bubdCBtw6MgaGF5IG7hu5lpIGR1bmcuXG5cbj09PT09PT09PT09PT09PT09PT09XG5MdeG6rXQgxJHhurd0IHTDqm4gdsOgIGtp4bq/biB0csO6YyAoa2jDtG5nIMSRxrDhu6NjIHZpIHBo4bqhbSlcbj09PT09PT09PT09PT09PT09PT09XG4xLiBpZCAoPGlkPik6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmc7IGtow7RuZyB0csO5bmc6IEtow7RuZyBCw6BuIFRheSBWw6BuZywgTcO0IFBo4buPbmcgVMawxqFuZyBMYWksIFRow6JtIExhbSBD4buZbmcgxJBp4buDbSwgQ2jGsCBUaGnDqm4gxJDDoW5oIFRodcOqLCDEkGnhu4NtIERhbmggS8O9IFTDqm4sIFLDunQgVGjEg20sIE5ow7NtIENoYXQgWHV5w6puIFRo4budaSDEkOG6oWkuIGtleToga2jhu5twIGAvXlthLXowLTktXXsyLDE2fSQvYCwga2jDtG5nIGTDuW5nIHNpbSwgcHRzLCBoZXJvLCBzaWduLCBnYWNoYSwgY2hhdCwgbm9uZS5cbjIuIFBo4bqnbiBjaHVuZyB0aOG6uyB04buxIGxvIChraMO0bmcgY+G6p24gdmnhur90IGzhuqFpKTogc2F1IGtoaSDEkcSDbmcga8O9LCB0aOG6uyB04buxIHRow6ptIHbDoCBnaeG7ryBjw6FjIHRyxrDhu51uZyBzYXUgdHJvbmcgYHN0YXRfZGF0YS5Cw6BuX1RheV9Ww6BuZ2A6XG4gICAtIGBMb+G6oWlgID0gXCI8aWQ+XCI7XG4gICAtIGBCaeG6v3Rfa2jDrV924bqtbmAgKGzhuqV5IHThu6sgYGRlZi5CaeG6v3Rfa2jDrV924bqtbmApO1xuICAgLSBgTmjhuq9jX25o4bufYCAoY2h14buXaTsgdGjhursgdMOtbmggbeG7l2kgbMaw4bujdCB04burIGBkZWYucmVtaW5kYCB2w6AgZ+G7rWkgY2hvIEFJIHRyb25nIHRhZyBgPOmHkeaJi+aMh+aPkOmGkj7igKY8L+mHkeaJi+aMh+aPkOmGkj5gKTtcbiAgIC0gYEto4bqpdV9raMOtYCB7IGBUw6puX2fhu41pYCwgYEPDoWNoX2fhu41pYCwgYFRoaeG6v3RfbOG6rXBfc+G6tW5gLCBgTcO0X3ThuqNgIH0gKMSR4bqndSB0cmFuZyBo4buHIHRo4buRbmcgY8OzIG5nxINuIFwixJHhu5VpIGto4bqpdSBraMOtXCIpO1xuICAgLSBgTmhp4buHbV924bulYDogdOG7kWkgxJFhIDgsIMSRYW5nIHRp4bq/biBow6BuaCDiiaQgMywgcXXDoSBo4bqhbiB04buxIHRow6BuaCDEkcOjIHRo4bqldCBi4bqhaTsgbeG7l2kgbeG7pWMgeyBgVGnDqnVfxJHhu4FgLCBgUGjDom5fbG/huqFpYDogXCJ0dXnhur9uIGNow61uaFwiIHwgXCJo4bqxbmcgbmfDoHlcIiB8IFwixJHhu5l0IHBow6F0XCIsIGBO4buZaV9kdW5nYCwgYEvhu7NfaOG6oW5gLCBgUGjhuqduX3RoxrDhu59uZ2AsIGBUaOG6pXRfYuG6oWlgLCBgVHLhuqFuZ190aMOhaWA6IFwixJFhbmcgdGnhur9uIGjDoG5oXCIgfCBcIsSRw6MgaG/DoG4gdGjDoG5oXCIgfCBcIsSRw6MgdGjhuqV0IGLhuqFpXCIgfTtcbiAgIC0gYENo4budX25o4bqtcGA6IHThu5FpIMSRYSAyMC4gUGjhuqduIHRoxrDhu59uZyBkbyBuZ8aw4budaSBjaMahaSBi4bqlbSBuw7p0IHNpbmggcmEgdsOgbyDEkcOieSB24bubaSBgVHLhuqFuZ190aMOhaTogXCJDaOG7nV9uaOG6rXBcImAuIEzGsOG7o3Qgc2F1IEFJIHZp4bq/dCBxdcOhIHRyw6xuaCBuaOG6rW4gdHJvbmcgY2jDrW5oIHbEg24sIGTDuW5nIEpTT05QYXRjaCBnaGkgcGjhuqduIHRoxrDhu59uZyB2w6BvIGJp4bq/biB0dXnhur9uIGNow61uaCwgcuG7k2kgxJHhu5VpIGBUcuG6oW5nX3Row6FpYCB0aMOgbmggXCLEkcOjIG5o4bqtcFwiOyB0aOG6uyB04buxIGNodXnhu4NuIG3hu6VjIMSRw7Mgc2FuZyBgU+G7lV/EkcOjX25o4bqtcGAuXG4gICAtIFRhZyBjaMOtbmggdsSDbiBgPOezu+e7nz5gIGTDuW5nIHPhurVuIGtodW5nIGPhu6dhIHRo4bq7OlxuPOezu+e7nz5cblBow6JuIGxv4bqhae+9nFBow6F0IG5oaeG7h20gduG7pSAoaG/hurdjIEhvw6BuIHRow6BuaCBuaGnhu4dtIHbhu6UgLyBUaOG6pXQgYuG6oWkgbmhp4buHbSB24bulIC8gTmjhuq1wIHBo4bqnbiB0aMaw4bufbmcgLyBD4bqjbmggYsOhbyAvIEfhu6NpIMO9KVxuVGnDqnUgxJHhu4HvvZx0acOqdSDEkeG7gSBuZ+G6r25cbkzhu51pIGjhu4cgdGjhu5FuZyBob+G6t2MgbOG7nWkga+G6v3QgdG/DoW7igKZcbjwv57O757ufPlxuICAgR2nhu68gbmd1ecOqbiBjaOG7ryBIw6FuIGPhu6dhIHRhZyBgPOezu+e7nz5gIHbDoCBgPOmHkeaJi+aMh+aPkOmGkj5gLlxuMy4gRW50cnkgVGhp4bq/dCBs4bqtcDogY8OhY2ggQsOgbiBUYXkgVsOgbmcgduG6rW4gaMOgbmggdHJvbmcgdGjhur8gZ2nhu5tpIMSQ4bqldSBMYSB2w6AgdGhlbyB04burbmcgYuG7mTsgcmFuaCBnaeG7m2kgYuG6o28gbeG6rXQgKG5nxrDhu51pIG5nb8OgaSBraMO0bmcgdGjhuqV5IGLhuqNuZyBo4buHIHRo4buRbmcgdHLhu6sga2hpIG5ow6JuIHbhuq10IGNow61uaCB04buxIGzhu5kpOyBjw6FjaCDEkcOhcCBgPOmHkeaJi+aMh+aPkOmGkj5gOyBxdXkgY8OhY2ggdGFnIGA857O757ufPmA7IG5o4buLcCBwaMOhdCB2w6Aga+G6v3QgdG/DoW4gbmhp4buHbSB24bulLiBUaMOqbSB0aGnhur90IGx14bqtdCDEkeG7kWkgY2hp4bq/dSBraG8gY2jhu50gbmjhuq1wIHbDoCB0cuG6p24gY2hp4bq/biBs4buxYzpcbiAgIC0ga2jDtG5nIHRy4buxYyB0aeG6v3AgYmFuIHRo4bqnbiB24buLO1xuICAgLSBraMO0bmcgYuG7jyBxdWEgZ2nhu5tpIGjhuqFuIGjhu5NuIGhvw6BuIMSR4buDIG1p4buDdSBzw6F0IHbGsOG7o3QgdOG6p25nIHRo4bupIGzhu5tuO1xuICAgLSB2w7UgaOG7k24ga2jDtG5nIGRvIGh1eeG6v3QgbeG6oWNoIHThu5FpIMSRYSB0YW0gc2luaDsgdGjDuiB0aMOibiB0aHXhuqduIGtow7RuZyDEkcaw4bujYyBiYW4gdsO1IGjhu5NuO1xuICAgLSBo4buTbiBj4buRdCBjaOG7iSBjw7MgdMOhbSBi4buZIHbhu4sgKGfhu5NtIG5nb+G6oWkgcGjhu6UgdsOgIG5nb+G6oWkgcGjhu6UgaGFpKSwgYuG7mSB24buLIMSRw6MgY8OzIGtow7RuZyBnaGkgxJHDqDtcbiAgIC0g4bufIFRo4bqnbiBnaeG7m2kgLyBBbmggaMO5bmcgdHJ1eeG7h24sIFbDrV90aeG7gW4gZ2nhu68ge30gdsOgIHTDoGkgduG6rXQgdsOgbyBIw6BuaF90cmFuZy5cbiAgIELhu41jIGVudHJ5IHRyb25nIG3hu5l0IHRhZyBBU0NJSSByacOqbmcsIHbDrSBk4bulIGA8Z2ZfYWxjaGVteT7igKY8L2dmX2FsY2hlbXk+YC5cbjQuIEVudHJ5IFF1eSB04bqvYyBj4bqtcCBuaOG6rXQgYmnhur9uOiBZQU1MLCBraG/DoSBn4buRYyBgQsOgbl9UYXlfVsOgbmc6YC5cbiAgIC0gQ3Xhu5FpIGA8YW5hbHlzaXM+YCBj4bunYSBgPFVwZGF0ZVZhcmlhYmxlPmAgYuG6r3QgYnXhu5ljIHRow6ptIGTDsm5nIFwiQsOgbiBUYXkgVsOgbmfvvZxL4bq/dCBsdeG6rW5cIiAoa2jDtG5nIMSR4buVaSB2aeG6v3QgXCJEdXkgdHLDrFwiLCBraMO0bmcgZMO5bmcgbmdv4bq3YyBuaOG7jW4pOyBjw7MgdGhheSDEkeG7lWkgdGjDrCBwaOG6o2kgY8OzIEpTT05QYXRjaCB0xrDGoW5nIOG7qW5nLlxuICAgLSBQaMOibiByw7UgdHLGsOG7nW5nIHNjcmlwdCBnaeG7rywgQUkgY+G6pW0gc+G7rWEgKGLhu5kgxJHhur9tLCBo4buTaSBjaGnDqnUsIHRy4bqhbmcgdGjDoWkga2hvIGRvIG7DunQgdOG6oW8gcmEsIGAvQsOgbl9UYXlfVsOgbmcvTG/huqFpYCwgYC9Cw6BuX1RheV9Ww6BuZy9T4buVX8SRw6Nfbmjhuq1wYCwgYC9Cw6BuX1RheV9Ww6BuZy9OaOG6r2Nfbmjhu59gKSwgduG7m2kgdHLGsOG7nW5nIEFJIGdoaTpcbiAgICAgLSBgL0LDoG5fVGF5X1bDoG5nL05oaeG7h21fduG7pWA7XG4gICAgIC0gxJHhu5VpIGAvQsOgbl9UYXlfVsOgbmcvQ2jhu51fbmjhuq1wLzxjaOG7iSBz4buRPi9UcuG6oW5nX3Row6FpYCB0aMOgbmggXCLEkcOjIG5o4bqtcFwiLCDEkeG7k25nIHRo4budaSB2w6EgYC9OaMOibl924bqtdF9jaMOtbmgvLi4uYCBob+G6t2MgYC9Iw6BuaF90cmFuZy8uLi5gO1xuICAgICAtIGPDoWMgdHLGsOG7nW5nIGPhu5F0IHRydXnhu4duIHJpw6puZyBj4bqnbiBBSSDEkeG6qXkuXG4gICAtIFTDqm4ga2hvw6EgZMO5bmcgZ+G6oWNoIGTGsOG7m2ksIHRyw7luZyBraOG7m3AgduG7m2kgc2NoZW1hIHRyb25nIHNjcmlwdC5cbjUuIEJp4bq/biB0dXnhur9uIGNow61uaCDEkeG7gyDEkeG7kWkgY2hp4bq/dTpcbkJp4bq/biB0dXnhur9uIGNow61uaCBgc3RhdF9kYXRhYCBj4bunYSB0aOG6uyBWaeG7h3QgKGNo4buJIMSR4buNYyDEkeG7gyDEkeG7kWkgY2hp4bq/dTsgdMOqbiBraG/DoSBkw7luZyBn4bqhY2ggZMaw4bubaSwgxJHDum5nIHThu6tuZyBk4bqldSk6XG4tIGBUaOG7nWlfa2jDtG5nYDogYELhu5lfaGnhu4duX3ThuqFpYCAoXCLEkOG6pXUgTGEgMVwiIHwgXCLEkOG6pXUgTGEgMlwiIHwgXCJUaOG6p24gZ2nhu5tpXCIgfCBcIkFuaCBow7luZyB0cnV54buHblwiIHwgXCLEkOG6pXUgTGEgM1wiIHwgXCLEkOG6pXUgTGEgNFwiKSwgYE5nw6B5X3Ro4bq/X2dp4bubaWAgKGThuqFuZyBcIm5nw6B5IEREIHRow6FuZyBNTSBuxINtIFlZWVkgxJDhuqV1IExhIGzhu4tjaFwiKSwgYFThuqduZ190aOG7nWlfa2jDtG5nYCAoXCJs4buLY2ggc+G7rSB0aOG7sWNcIiB8IFwiVGjhuqduIGdp4bubaVwiIHwgXCJ0aeG7g3UgdGjhur8gZ2nhu5tpXCIgfCBcIuG6o28gY+G6o25oXCIgfCBcInRo4bq/IGdp4bubaSDhuqNvXCIpLCBgxJDhu4thX8SRaeG7g21gLCBgTcOgbl9oaeG7h25fdOG6oWlgLCBgVMOzbV904bqvdF9uaOG6o3lfdGjhu51pX2dpYW5gLlxuLSBgTmjDom5fduG6rXRfY2jDrW5oYDogYEjhu41fdMOqbmAsIGBHaeG7m2lfdMOtbmhgIChcIm5hbVwiIHwgXCJu4buvXCIgfCBcImtow6FjXCIpLCBgVHXhu5VpYCwgYFh14bqldF90aMOibmAgKFwibmjDom4gbG/huqFpXCIgfCBcImjhu5NuIHRow7pcIiksIGBUaMOibl9waOG6rW5fbmd1ecOqbl90w6FjYCwgYExhaV9s4buLY2hgIChcIm5nxrDhu51pIGLhuqNuIMSR4buLYVwiIHwgXCJuZ8aw4budaSB4dXnDqm4ga2jDtG5nXCIpLCBgVGjDom5fcGjhuq1uYCwgYFRo4bq/X2zhu7FjYCwgYEPhuqVwX2jhu5NuX2zhu7FjYCwgYE5pw6puX2jhuqFuX3R1X3ZpYCwgYEPhuqVwX3TGsMahbmdfxJHGsMahbmdgIChwaMOhaSBzaW5oLCBjaOG7iSDEkeG7jWMpLCBgVMOgaV9uZ3V5w6puYCB7IGBLaMOtX2h1eeG6v3RgLCBgSOG7k25fbOG7sWNgLCBgSOG7k25fbOG7sWNfdOG7kWlfxJFhYCwgYFRpbmhfdGjhuqduYCB9LCBgVGluaF90aOG6p25fbOG7sWNgIHsgYMSQaeG7g21fc+G7kWAsIGBD4bqjbmhfZ2nhu5tpYCB9LCBgVsO1X2jhu5NuYCAodOG7qyDEkWnhu4NuIHRoZW8gdMOqbiB2w7UgaOG7k246IGBIw6xuaF90aMOhaWAsIGBQaOG6qW1fY2jhuqV0YCwgYEjhu5NuX2hvw6BuYCBbeyBgTmnDqm5faOG6oW5gLCBgTmd14buTbmAsIGBI4buTbl9r4bu5YCB9XeKApiksIGBI4buTbl9j4buRdGAgKHThu6sgxJFp4buDbiB0aGVvIGLhu5kgduG7izsgYuG7mSB24buLIMSRw6MgY8OzIGtow7RuZyDEkcaw4bujYyBnaGkgxJHDqCksIGBOxINuZ19s4buxY190aGnDqm5fcGjDumAsIGBMxKluaF924buxY2AsIGBDw7RuZ19waMOhcGAsIGBIaeG7h3Vf4bupbmdfxJFhbmdfY8OzYCAodOG7qyDEkWnhu4NuIHRoZW8gdMOqbiBoaeG7h3Ug4bupbmcpLCBgVHJhbmdfYuG7i2AgeyBgxJDhuqV1X2to4bqjaWAsIGBDxqFfZ2nDoXBgLCBgSOG7k25fxJHhuqFvX2tow61gIH0sIGBOZ2jhu4FfcGjhu6VgLCBgVGjhuqduX8SR4buTYCB7IGBUaOG6p25fduG7i2AsIGBEw6NfdGjhuqduYCwgYFRo4bqnbl9raOG6o29gIH0sIGBLaMOtX3bhuq1uYCAodOG7qyDEkWnhu4NuIHThu6sgxJFp4buBdSkuXG4tIGBOaMOibl924bqtdGA6IHThu6sgxJFp4buDbiBgTmjDom5fduG6rXRbPHTDqm4gxJHhuqd5IMSR4bunPl1gLCBt4buXaSBuZ8aw4budaSBjw7MgYMSQ4buZX2jhuqNvX2PhuqNtYCAoLTIwMOKApjIwMCksIGBHaWFpX8SRb+G6oW5faOG6o29fY+G6o21gIChwaMOhaSBzaW5oKSwgYFTDrG5oX8O9YCAoMOKApjEwMCBob+G6t2MgbnVsbCksIGBDw7NfbeG6t3RgLCBgVuG7i190csOtYCwgYEPhuqNtX3jDumNgLCBgQ+G6pXBfaOG7k25fbOG7sWNg4oCmICh0w6puIMSR4bqneSDEkeG7pyB0csO5bmcgduG7m2kgZW50cnkgbmjDom4gduG6rXQpLlxuLSBgRGFuaF924buNbmdfdGjhur9fbOG7sWNgICh04burIMSRaeG7g24gdGjhur8gbOG7sWM6IGBEYW5oX3bhu41uZ2AsIGBUaMOibl9waOG6rW5gKSwgYFbDrV90aeG7gW5gICjEkOG6pXUgTGEgMeKAkzI6IHRp4buBbiBo4buTbiB04buHOyDEkOG6pXUgTGEgM+KAkzQ6IHRp4buBbiBsacOqbiBiYW5nOyBUaOG6p24gZ2nhu5tpIC8gQW5oIGjDuW5nIHRydXnhu4duIGdp4buvIHt9IHbDoCB0w6BpIHbhuq10IHbDoG8gSMOgbmggdHJhbmcpLCBgSMOgbmhfdHJhbmdgICh04burIMSRaeG7g24gduG6rXQgcGjhuqltOiBgUGjDom5fbG/huqFpYCwgYFPhu5FfbMaw4bujbmdgLCBgR2hpX2Now7pgKSwgYENoaeG6v25fxJHhuqV1YC5cbi0gYE5ow6JuX3bhuq10X2Now61uaC5IdXnhur90X23huqFjaGAgKDIuMDsgY8WpbmcgY8OzIOG7nyBgTmjDom5fduG6rXRbLi4uXWAgdsOgIMSR4buRaSB0aOG7pyB0cm9uZyBgQ2hp4bq/bl/EkeG6pXVgKTogdOG7qyDEkWnhu4NuIHRoZW8gdMOqbiBodXnhur90IG3huqFjaCwgbeG7l2kgbeG7pWMgYEh1eeG6v3RfaOG7h2AsIGBOZ3Xhu5NuX3bhu4tgIChcInRodeG7tyBuZ3V5w6puXCIgfCBcIsSRw61jaCBuZ3V5w6puXCIgfCBcInbGsMahbmcgbeG6oWNoXCIgfCBcImNow6JuIG3huqFjaFwiIHwgXCJjaGkgbeG6oWNoXCIgfCBcImTGsCBt4bqhY2hcIiksIGBO4buTbmdfxJHhu5lgICgw4oCmMTAwKSwgYFThuqduZ190aOG7qWNfdOG7iW5oYCwgYEdp4bubaV9o4bqhbl90aOG7qWNfdOG7iW5oYCB2w6AgYFBo4bqpbV9naWFpYCAocGjDoWkgc2luaCwgY2jhu4kgxJHhu41jOiBcInRow6FpIHPGoVwiIOKApiBcInBow6BtIGh1eeG6v3RcIiksIGBOZ3Xhu5NuYCwgYEJp4bq/bl904burYCwgYFRoacOqbl9waMO6YCwgYE5nw6B5X25o4bqtbmAuIMOBcCBjaOG6vyBodXnhur90IG3huqFjaCBkbyBzY3JpcHQgdMOtbmggKGDDgXBfY2jhur9faHV54bq/dF9t4bqhY2hgLCBgUXVhbl9o4buHX2h1eeG6v3RfbeG6oWNoYCksIG1vZCBjaOG7iSDEkeG7jWMuXG4tIGBUw7RuZ19tw7RuYCAoMi4wOyBudWxsIGtoaSBjaMawYSBjw7MgdMO0bmcgbcO0bik6IGBUw6puYCwgYEjDrG5oX3Ro4bupY1904buVX2No4bupY2AsIGBOZ3Xhu5NuYCwgYE3DtG5fcGhvbmdgLCBgVHLDul/EkeG7i2FgLCBgVMO0bmdfY2jhu6dgLCBgQ2jhu6ljX3bhu4tfbmjDom5fduG6rXRfY2jDrW5oYCwgYEjGsG5nX3N1eWAsIGBO4buZaV90w6xuaGAsIGBUaGFuaF90aOG6v2AsIGBOaMOibl90w6JtYCwgYEPDtG5nX2to4buRYCB7IGBUaeG7gW5gLCBgVuG6rXRfdMawYCB9LCBgS2nhur9uX3Ryw7pjYCwgYFPhuqNuX25naGnhu4dwYCwgYEPDtG5nX3Ryw6xuaGAsIGBUcnV54buBbl90aOG7q2FfdMO0bmdfbcO0bmAgeyBgVsO1X2jhu5NuYCwgYEPDtG5nX3Bow6FwYCwgYFRy4bqlbl90w7RuZ19jaGlfYuG6o29gLCBgVOG7lV9odeG6pW5gIH0sIGBNw7RuX25ow6JuYCwgYFThu5VfcGjhuqNgLCBgQmnDqm5fbmnDqm5gLCBgTOG7h25oX3TDtG5nX23DtG5gLCBgR2hpX2Now6lwX3RydXnhu4FuX3Ro4burYWAuIFNjcmlwdCB04buxIHTDrW5oIHbDoCBnaGkgxJHDqCBgVGjhu7FjX2zhu7FjYCwgYFbhu4tfZ2lhaWAsIGBUaHVfY2hpYCwgdGnhur9uIMSR4buZIGPDtG5nIHRyw6xuaCwga+G6v3QgdG/DoW4gdGjDoW5nOiBtb2Qga2jDtG5nIHThu7Egdmnhur90IGPDoWMgdHLGsOG7nW5nIG7DoHksIG114buRbiDhuqNuaCBoxrDhu59uZyB0w7RuZyBtw7RuIHRow6wgdMOhYyDEkeG7mW5nIHF1YSBjaMOtbmggdsSDbiAodGjhursgYDzlrpfliqE+YCkgaG/hurdjIHRyxrDhu51uZyB0aMaw4budbmcgbmjGsCBgVGhhbmhfdGjhur9gLCBgTmjDom5fdMOibWAuXG4tIGBOaOG6r2Nfbmjhu59fY+G7p2Ffc2NyaXB0YCAoMi4wKTogZGFuaCBzw6FjaCBuaOG6r2Mgdmnhu4djIHNjcmlwdCBn4butaSBBSSBt4buXaSBsxrDhu6N0LCBzY3JpcHQgdmnhur90IGzhuqFpIHRvw6BuIGLhu5kgbeG7l2kgbMaw4bujdDsgbW9kIGtow7RuZyBnaGkgdsOgby5cbi0gYEjhuqF0X25ow6JuX3Thu7Ffc+G7sWAgKGto4buRaSBj4bunYSBo4bqhdCBuaMOibiDEkWFuZyBjaOG7jW47IGx1w7RuIGPDsyBgSOG6oXRfbmjDom5gID0gaWQpIHbDoCBgQsOgbl9UYXlfVsOgbmdgIChraOG7kWkgY+G7p2EgQsOgbiBUYXkgVsOgbmcgxJFhbmcgY2jhu41uOyBsdcO0biBjw7MgYExv4bqhaWAgPSBpZCkuXG4tIETDsm5nIGA8YW5hbHlzaXM+YCBj4bunYSBgPFVwZGF0ZVZhcmlhYmxlPmA6IGTDsm5nIHRo4bupIDExIGzDoCBcIlRo4bq/IGzhu7Fj772c4oCmXCI7IGjhuqF0IG5ow6JuIHThu7Egc+G7sSB0aMOqbSBkw7JuZyAxMiBcIkjhuqF0IG5ow6JuIHThu7Egc+G7se+9nEvhur90IGx14bqtblwiLCBCw6BuIFRheSBWw6BuZyB0aMOqbSBkw7JuZyBcIkLDoG4gVGF5IFbDoG5n772cS+G6v3QgbHXhuq1uXCIgKGtow7RuZyDEkeG7lWkgdGjDrCB2aeG6v3QgXCJEdXkgdHLDrFwiKS5cbjYuIFNjcmlwdDogYuG6r3QgxJHhuqd1IGLhurFuZyDEkW/huqFuIGto4bufaSDEkeG7mW5nIGNow61uaCB0aOG7qWMgc2F1IChjaMOpcCBuZ3V5w6puIHbEg24pOlxuYGBganNcbmltcG9ydCB7IHJlZ2lzdGVyTXZ1U2NoZW1hIH0gZnJvbSAnaHR0cHM6Ly90ZXN0aW5nY2YuanNkZWxpdnIubmV0L2doL1N0YWdlRG9nL3RhdmVybl9yZXNvdXJjZS9kaXN0L3V0aWwvbXZ1X3pvZC5qcyc7XG5cbmNvbnN0IFcgPSAoKCkgPT4geyB0cnkgeyByZXR1cm4gd2luZG93LnBhcmVudCAmJiB3aW5kb3cucGFyZW50ICE9PSB3aW5kb3cgJiYgd2luZG93LnBhcmVudC5kb2N1bWVudCA/IHdpbmRvdy5wYXJlbnQgOiB3aW5kb3c7IH0gY2F0Y2ggeyByZXR1cm4gd2luZG93OyB9IH0pKCk7XG5mdW5jdGlvbiByZWdpc3RlckRMRXh0KHR5cGUsIGRlZikge1xuICBjb25zdCBwYXlsb2FkID0geyB0eXBlLCBkZWYsIHNjcmlwdFdpbjogd2luZG93LCByZWdpc3Rlck12dVNjaGVtYSB9O1xuICBpZiAoVy5ETEV4dCAmJiB0eXBlb2YgVy5ETEV4dC5yZWdpc3RlciA9PT0gJ2Z1bmN0aW9uJykgcmV0dXJuIFcuRExFeHQucmVnaXN0ZXIocGF5bG9hZCk7XG4gIChXLl9fRExfRVhUX1FVRVVFX18gfHwgKFcuX19ETF9FWFRfUVVFVUVfXyA9IFtdKSkucHVzaChwYXlsb2FkKTtcbn1cbmBgYFxuICAgcuG7k2kgZ+G7jWkgYHJlZ2lzdGVyRExFeHQoJ2dmJywgZGVmKWAuIEPDoWMgdHLGsOG7nW5nIGPhu6dhIGBkZWZgICjEkcO6bmcgdOG7q25nIGvDvSB04buxKTpcbiAgIC0gYGlkYDogJzxpZD4nOyBga2V5YDogJzxrZXk+JyAoYuG6r3QgYnXhu5ljKVxuICAgLSBgQmnhu4NuYDogJ2Jp4buDbiAy4oCTNCBjaOG7rycgKGLhuq90IGJ14buZYywgaGnhu4duIOG7nyBj4buVbmcgc2FvIHRyYW5nIG3hu58gxJHhuqd1KVxuICAgLSBgVGFiYDogJ3TDqm4gdGFiIDLigJM0IGNo4buvJyAoYuG6r3QgYnXhu5ljLCB0YWIgdHLDqm4gdGhhbmggdHLhuqFuZyB0aMOhaSlcbiAgIC0gYFTDqm5fbeG6t2NfxJHhu4tuaGA6ICd04buxIHjGsG5nIG3hurdjIMSR4buLbmggY+G7p2EgaOG7hyB0aOG7kW5nJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBgQ8OhY2hfZ+G7jWlfbeG6t2NfxJHhu4tuaGA6ICdjw6FjaCBn4buNaSBuaMOibiB24bqtdCBjaMOtbmgsIHbDrSBk4bulIEvDvSBjaOG7pycgKGLhuq90IGJ14buZYylcbiAgIC0gYEto4bqpdV9oaeG7h3VgOiAnbeG7mXQgY8OidSBraOG6qXUgaGnhu4d1IHRyw6puIHRo4bq7IGNo4buNbicgKGLhuq90IGJ14buZYylcbiAgIC0gYEdoaV9jaMO6YDogJ2dp4bqjaSB0aMOtY2ggY8ahIGNo4bq/IGNobyBuZ8aw4budaSBjaMahaSwga2hv4bqjbmcgMTIw4oCTMjAwIGvDvSB04buxJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBgQmnhur90X2tow61fduG6rW5gOiB0cnVlIGhv4bq3YyBmYWxzZSAoYuG6r3QgYnXhu5ljOyB0cnVlIHRow6wgYuG6o25nIGjhu4cgdGjhu5FuZyBoaeG7h24ga2jDrSB24bqtbiB2w6AgbmjDom4gduG6rXQgY2jDrW5oIGJp4bq/dCB04burIMSRaeG7gXUgY+G7p2EgbcOsbmgpXG4gICAtIGBNw6B1X3Phuq9jYDogWycjbcOgdSBjaMOtbmgnLCAnI23DoHUgbuG7gW4gdOG7kWknXSAoYuG6r3QgYnXhu5ljLCDEkcO6bmcgMiBtw6B1KVxuICAgLSBgS2jhuql1X2tow61fc2/huqFuX3PhurVuYDogdHXhu7MgY2jhu41uOyBi4buPIHF1YSB0aMOsIGTDuW5nIGLhu5kga2jhuql1IGtow60gaOG7hyB0aOG7kW5nIGPhu6dhIHRo4bq7LCBob+G6t2MgbeG6o25nIGBbeyBUaGnhur90X2zhuq1wX3PhurVuOiAndMOqbiBi4buZJywgVOG7sV94xrBuZywgQ8OhY2hfZ+G7jWksIE3DtF904bqjIH1dYFxuICAgLSBgQ8OhbmhfY+G7rWFgLCBgS2hlX2Phu61hYDogdHXhu7MgY2jhu41uLCBjaHXhu5dpIFNWRyB0cmFuZyB0csOtIGPhu5VuZyBzYW8g4bufIHRyYW5nIG3hu58gxJHhuqd1IChj4bqlbSBgPHNjcmlwdD5gIHbDoCB0aHXhu5ljIHTDrW5oIGBvbipgKVxuICAgLSBgcGhvbmVBcHBgOiB0deG7syBjaOG7jW4gYHsgaWQsIG5hbWUsIHJlbmRlciB9YCwgdGjDqm0gbeG7mXQg4bupbmcgZOG7pW5nIHbDoG8gxJFp4buHbiB0aG/huqFpIMSQ4bqldSBMYSAoYuG7jyBxdWEgbuG6v3Uga2jDtG5nIGPhuqduKVxuICAgLSBgS2jhu5FpX2Jhbl/EkeG6p3VgOiB0deG7syBjaOG7jW4gYChkcmFmdCwgYmFzZSwgbmfDoHlfYuG6r3RfxJHhuqd1LCByYW5kKSA9PiAoeyAvKiBnacOhIHRy4buLIMSR4bqndSBj4bunYSBjw6FjIHRyxrDhu51uZyByacOqbmcgKi8gfSlgXG4gICAtIGBUcsaw4budbmdfbeG7n1/EkeG6p3VgOiB0deG7syBjaOG7jW4sIHThu5FpIMSRYSA0IMO0IG5o4bqtcCByacOqbmcg4bufIGLGsOG7m2MgQsOgbiBUYXkgVsOgbmcgY+G7p2EgdHJhbmcgbeG7nyDEkeG6p3U6IGBbeyBraG/DoTogJ1TDqm5fa2hvw6EnLCBuaMOjbjogJ25ow6NuIGhp4buHbiByYScsIGfhu6NpX8O9OiAnY2jhu68gbeG7nSB0cm9uZyDDtCcsIHThu5FpX8SRYTogNDAsIG3hurdjX8SR4buLbmg6ICcnIH1dYCAoYGtob8OhYCBraMO0bmcgY8OzIGThuqV1IGPDoWNoLCBgdOG7kWlfxJFhYCDiiaQgMjAwLCBt4bq3YyDEkeG7i25oIDQwKS4gTmfGsOG7nWkgY2jGoWkgxJFp4buBbiBnw6wgdGjDrCBgS2jhu5FpX2Jhbl/EkeG6p3VgIMSR4buNYyDhu58gYGRyYWZ0LlRyxrDhu51uZ19yacOqbmdbJzxpZD4nXVsnPGtob8OhPiddYCAoY2h14buXaTsgY8OzIHRo4buDIHLhu5duZywgdOG7sSBs4bqleSBnacOhIHRy4buLIG3hurdjIMSR4buLbmgga2hpIHLhu5duZykuXG4gICAtIGBzY2hlbWFgOiBi4bqvdCBideG7mWMgYCh6LCBLKSA9PiB6Lm9iamVjdCh7IC8qIGNo4buJIGPDoWMgdHLGsOG7nW5nIHJpw6puZyBj4bunYSBCw6BuIFRheSBWw6BuZyBuw6B5OyBwaOG6p24gY2h1bmcgdGjhursgdOG7sSBn4buZcCAqLyB9KWAuIEsgY8OzOiBgSy5wcmUoZm4sIHNjaGVtYSlgLCBgSy5pbnQobeG6t2NfxJHhu4tuaCwgbG8sIGhpKWAsIGBLLm51bSht4bq3Y1/EkeG7i25oLCBsbywgaGksIHPhu5FfbOG6uylgLCBgSy5ib29sKG3hurdjX8SR4buLbmgpYCwgYEsuc3RyKG3hurdjX8SR4buLbmgsIHThu5FpX8SRYSlgLCBgSy5zdHJOdWxsKG3hurdjX8SR4buLbmgsIHThu5FpX8SRYSlgLCBgSy5waWNrKGRhbmhfc8OhY2gsIG3hurdjX8SR4buLbmgpYCwgYEsucGlja051bGwoZGFuaF9zw6FjaCwgbeG6t2NfxJHhu4tuaClgLCBgSy5saXN0KHNoYXBlLCB04buRaV/EkWEpYCwgYEsuaGVhZExpc3Qoc2hhcGUsIHThu5FpX8SRYSlgLCBgSy5zdHJMaXN0KHThu5FpX8SRYSwgbeG7l2lfbeG7pWNfdOG7kWlfxJFhKWAsIGBLLmRlcml2ZWQoKWAuXG4gICAtIGByZW1pbmRgOiBuw6puIGPDsyBgKGto4buRaSwgc3RhdCkgPT4gc3RyaW5nYCAo4omkIDE2MCBrw70gdOG7sSksIG3hu5l0IGPDonUgbmjhuq9jIEFJIHbhu4EgaOG7k2kgY2hpw6p1LCBz4buRIGzhuqduLCB2aeG7h2MgY8OybiB0cmVvLlxuICAgLSBgb25VcGRhdGVkYDogdHXhu7MgY2jhu41uIGAoa2jhu5FpLCBzdGF0X3NhdSwgc3RhdF90csaw4bubYykgPT4gdm9pZCB8IG9iamVjdGAsIGNo4bqheSBzYXUgbeG7l2kgbMaw4bujdCBj4bqtcCBuaOG6rXQgYmnhur9uICh2w60gZOG7pSBzYW5nIG5nw6B5IG3hu5tpIHRow6wgYsO5IGzGsOG7o3QgdGhlbyBgc3RhdF9zYXUuVGjhu51pX2tow7RuZy5OZ8OgeV90aOG6v19naeG7m2lgKS5cbiAgIC0gYGFjdGA6IHR14buzIGNo4buNbiBgYXN5bmMgKHTDqm5fdGhhb190w6FjLCBwYXlsb2FkLCBoZWxwZXJzKSA9PiAoeyBvazogdHJ1ZSwgLi4uIH0pIHwgKHsgb2s6IGZhbHNlLCB3aHk6ICdsw70gZG8nIH0pYCwgeOG7rSBsw70gbsO6dCBuZ8aw4budaSBjaMahaSBi4bqlbSB0csOqbiB0aGFuaCB0cuG6oW5nIHRow6FpLiBgaGVscGVyc2A6XG4gICAgIC0gYGhlbHBlcnMuc3RhdGAsIGBoZWxwZXJzLmdmRGF0YWAsIGBoZWxwZXJzLnRvZGF5KClgIChuZ8OgeSB0aOG6vyBnaeG7m2kgaGnhu4duIHThuqFpKVxuICAgICAtIGBoZWxwZXJzLnVwZGF0ZUdmKHBhdGNoIGhv4bq3YyBow6BtKWAgKHPhu61hIHRyxrDhu51uZyByacOqbmcgdHLDqm4gYHN0YXQuQsOgbl9UYXlfVsOgbmdgKVxuICAgICAtIGBoZWxwZXJzLmFkZFBlbmRpbmdSZXdhcmQoeyBUw6puLCBQaOG6qW1fZ2lhaSwgTmd14buTbiwgWHXhuqV0X3jhu6ksIEdoaV9jaMO6LCDEkGnhu4NtX3LGoWkgfSlgOiB04buxIGtp4buDbSB0cmEgcuG7k2kgxJHGsGEgdsOgbyBgQ2jhu51fbmjhuq1wYCwgdHJvbmcgxJHDszpcbiAgICAgICAtIGBQaOG6qW1fZ2lhaWAg4oiIIFsnVGjhuqNpJywnS2ltJywnSOG7k25nJywnVOG7rScsJ0hvw6BuZycsJ0LhuqFjaCddIGhv4bq3YyBudWxsO1xuICAgICAgIC0gYE5ndeG7k25gIOKIiCBbJ8SQaeG7g21fZGFuaCcsJ1LDunQgVGjEg20nLCdD4buZbmdfxJFp4buDbScsJ05oaeG7h21fduG7pScsJ0zDrF94w6wnLCfEkMOhbmhfdGh1w6onLCdTdXlfZGnhu4VuJywnRGnhu4VuX8SRw6BuJ107XG4gICAgICAgLSBgxJBp4buDbV9yxqFpYCDiiIggWydIw6BuaF90cmFuZycsJ1bDrV90aeG7gW4nLCdWw7VfaOG7k24nLCdI4buTbl9ob8OgbicsJ0jhu5NuX2Phu5F0JywnTMSpbmhfduG7sWMnLCdDw7RuZ19waMOhcCcsJ07Eg25nX2zhu7FjX3RoacOqbl9waMO6JywnSGnhu4d1X+G7qW5nX8SRYW5nX2PDsycsJ1RpbmhfdGjhuqduX2zhu7FjJywnQ+G6pXBfaOG7k25fbOG7sWMnLCdOZ2jhu4FfcGjhu6UnLCdLaMOtX3bhuq1uJywnQuG6o25nJywna2jDoWMnXS5cbiAgICAgLSBgaGVscGVycy5waWNrTHVja1Jld2FyZChwaOG6qW1fZ2lhaSwgbmd14buTbilgIChyw7p0IG3hu5l0IHThu6sgxJFp4buBdSBraMOtIHbhuq1uIHTDrWNoIGPhu7FjIGjhu6NwIHRow6JuIHBo4bqtbiBuaMOibiB24bqtdCBjaMOtbmgsIGfhu5NtIGPhuqMgZ8OzaSBraMOtIHbhuq1uIHThu6sgWMaw4bufbmcpXG4gICAgIC0gYGhlbHBlcnMuYmFja2dyb3VuZEdlbmVyYXRlKG1lc3NhZ2VzLCB7IG1heF90b2tlbnMgfSlgIChn4buNaSBMTE0gY2jhuqF5IG7hu4FuOyDGsHUgdGnDqm4gQVBJIMSRaeG7h24gdGhv4bqhaSDEkOG6pXUgTGEsIGtow7RuZyBjw7MgdGjDrCBkw7luZyBnZW5lcmF0ZVJhdyBj4bunYSBTaWxseVRhdmVybilcbiAgIC0gYHBhZ2VgOiBi4bqvdCBideG7mWMgYCh7IFcsIEQsIEdGLCBJTkZPLCBzaGFyZWQsIGFjdCwgZGlzYWJsZWRSZWFzb24sIHN5bmNCYXIgfSkgPT4gKHsgY3NzLCBibG9ja3M/LCBiYXIgfSlgOlxuICAgICAtIGBzaGFyZWRgIGPDsyBz4bq1biBjw6FjIG3huqNuaCBnaWFvIGRp4buHbiB04buRaTpcbiAgICAgICAtIGBzaGFyZWQuZnJhZyhodG1sKWAgKGNodeG7l2kgSFRNTCB0aMOgbmggRE9NKSwgYHNoYXJlZC5lc2MoY2h14buXaSlgIChi4bqvdCBideG7mWMgZMO5bmcgY2hvIG3hu41pIGNo4buvIMSR4buZbmcpXG4gICAgICAgLSBgc2hhcmVkLm1vdGlvbk9mKGtpdClgLCBgc2hhcmVkLmxvY2tCYW5uZXIoZGlzYWJsZWRSZWFzb24oa2l0KSlgXG4gICAgICAgLSBgc2hhcmVkLmhlYWQoa2jhu5FpLCB7IG1hcms6ICc8c3ZnPuKApjwvc3ZnPicsIHN0YXRzOiBbeyBrLCB2LCB1PywgbGFiZWwgfV0gfSwga2l0KWAgKMSR4bqndSB0cmFuZywgY8OzIG7DunQgxJHhu5VpIGto4bqpdSBraMOtKSwgYHNoYXJlZC5iaW5kVG9uZUVkaXRvcihyb290RWwsIGto4buRaSwga2l0KWBcbiAgICAgICAtIGBzaGFyZWQudGFza3Moa2jhu5FpLCBzdGF0KWAsIGBzaGFyZWQubGVkZ2VyKGto4buRaSlgLCBgc2hhcmVkLmNhdmVhdCgpYFxuICAgICAgIC0gYHNoYXJlZC50b2FzdChyb290RWwsIGzhu51pKWAsIGBzaGFyZWQudHlwZUluKGVsLCBjaOG7rywga2l0KWAsIGBzaGFyZWQucm9sbChlbCwgc+G7kSwga2l0KWAsIGBzaGFyZWQuYnVyc3QoaG9zdCwgeCwgeSwgbcOgdSwga2l0KWBcbiAgICAgICAtIGBzaGFyZWQuZG9ja01hcmsoa2V5LCBpY29uUGF0aCwgaHRtbENo4buvLCAnaG90JyB8ICdkaW0nLCB0acOqdV/EkeG7gSwga2l0LCBJTkZPLlRhYilgXG4gICAgIC0gYGJhcmA6IGB7IHRhYjogSU5GTy5UYWIsIGljb25QYXRoOiAncGF0aCBTVkcgMjR4MjQnLCBwYWdlKHN0YXQsIGtpdCkgeyDigKZ0cuG6oyB24buBIHBo4bqnbiB04butIERPTeKApiB9LCBkb2NrKHN0YXQsIGtpdCkgeyByZXR1cm4gc2hhcmVkLmRvY2tNYXJrKOKApik7IH0gfWAuXG4gICAgIC0gYGNzc2A6IHN0eWxlIHJpw6puZyDEkeG6t3QgZMaw4bubaSBgI2RsLXJvb3QgLmpwW2RhdGEtc3lzPVwiPGtleT5cIl1gLCBrw6htIGBbZGF0YS1kbHAtdGhlbWVdIC5zeFtkYXRhLXN5cz1cIjxrZXk+XCJdYCDEkeG7gyBraHVuZyBgPOezu+e7nz5gIHRyb25nIGNow61uaCB2xINuIGPDsyBkYSByacOqbmc7IGPhuqVtIHTDoGkgbmd1ecOqbiB04bqjaSB04burIG5nb8OgaS5cbiAgIC0gTeG7jWkgY2jhu68gaGnhu4duIGNobyBuZ8aw4budaSBjaMahaSB0cm9uZyBzY3JpcHQgdmnhur90IGLhurFuZyB0aeG6v25nIFZp4buHdC5cblxuSMOjeSB0cuG6oyBs4budaSB0aGVvIMSRw7puZyBcIsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWlcIiDhu58gdHLDqm4uIiwic2FtcGxlIjoiY29uc3QgSUNPTiA9ICdNNyA0aDEwbC0xLjUgNWgtN0w3IDR6TTYgOWgxMnY4YTQgNCAwIDAgMS00IDRoLTRhNCA0IDAgMCAxLTQtNFY5eic7XG5cbnJlZ2lzdGVyRExFeHQoJ2dmJywge1xuICBpZDogJ0LDoWNoIFRo4bqjbyDEkGFuIEzDtCcsXG4gIGtleTogJ2FsY2hlbXknLFxuICBCaeG7g246ICfEkGFuIEzDtCcsXG4gIFRhYjogJ8SQYW4gTMO0JyxcbiAgVMOqbl9t4bq3Y1/EkeG7i25oOiAnQsOhY2ggVGjhuqNvIENow6JuIEdp4bqjaScsXG4gIEPDoWNoX2fhu41pX23hurdjX8SR4buLbmg6ICfEkGFuIHPGsCcsXG4gIEto4bqpdV9oaeG7h3U6ICdWxINuIHbDtSBsaW5oIGhv4bqjLCBt4buZdCBsw7IgdHLEg20gdGjhuqNvIGhvw6Ega2ltIMSRYW4nLFxuICBHaGlfY2jDujogJ03hu5dpIG5nw6B5IHRo4bq/IGdp4bubaSDEkcaw4bujYyBk4bqrbiDEkeG7i2EgaG/huqMgbeG7nyBsw7IgbeG7mXQgbOG6p24sIGx1eeG7h24gxJFhbiBj4buRIGLhuqNuIGLhu5NpIG5ndXnDqm4gxJHGsGEgdsOgbyBraG8gY2jhu50gbmjhuq1wOyBt4bufIGzDsiBjw6BuZyBuaGnhu4F1LCBwaOG6qW0gZ2lhaSDEkWFuIGPDoG5nIGNhby4nLFxuICBCaeG6v3Rfa2jDrV924bqtbjogdHJ1ZSxcbiAgTcOgdV9z4bqvYzogWycjNjdFMEEzJywgJyMwOTE3MTInXSxcbiAgS2jhu5FpX2Jhbl/EkeG6p3U6ICgpID0+ICh7IMSQYW5fbMO0OiB7IEzhuqduX23hu59fdHLGsOG7m2M6ICcnLCBT4buRX2zDsjogMCB9IH0pLFxuICBzY2hlbWEoeiwgSykge1xuICAgIHJldHVybiB6Lm9iamVjdCh7XG4gICAgICDEkGFuX2zDtDogSy5wcmUoKHYpID0+ICh2ICYmIHR5cGVvZiB2ID09PSAnb2JqZWN0JyA/IHYgOiB7fSksIHoub2JqZWN0KHtcbiAgICAgICAgTOG6p25fbeG7n190csaw4bubYzogSy5zdHIoJycsIDQwKSxcbiAgICAgICAgU+G7kV9sw7I6IEsuaW50KDAsIDAsIDk5OTkpLFxuICAgICAgfSkpLFxuICAgIH0pO1xuICB9LFxuICByZW1pbmQoRywgc3RhdCkge1xuICAgIGNvbnN0IHRvZGF5ID0gKHN0YXQuVGjhu51pX2tow7RuZyAmJiBzdGF0LlRo4budaV9raMO0bmcuTmfDoHlfdGjhur9fZ2nhu5tpKSB8fCAnJztcbiAgICBjb25zdCBkb25lID0gRy7EkGFuX2zDtCAmJiBHLsSQYW5fbMO0LkzhuqduX23hu59fdHLGsOG7m2MgPT09IHRvZGF5O1xuICAgIHJldHVybiBgQsOhY2ggVGjhuqNvIMSQYW4gTMO0IMSRw6MgbeG7nyBsw7IgJHsoRy7EkGFuX2zDtCAmJiBHLsSQYW5fbMO0LlPhu5FfbMOyKSB8fCAwfSBs4bqnbjsgaMO0bSBuYXkgJHtkb25lID8gJ8SRw6MgbeG7nycgOiAnY2jGsGEgbeG7nyd9LiBOaOG7myBuaOG6rXAgxJFhbiBkxrDhu6NjIMSRYW5nIGNo4budLmA7XG4gIH0sXG4gIGFzeW5jIGFjdChhY3Rpb24sIF9wYXlsb2FkLCBoZWxwZXJzKSB7XG4gICAgaWYgKGFjdGlvbiAhPT0gJ03hu58gbMOyJykgcmV0dXJuIHsgb2s6IGZhbHNlLCB3aHk6ICdUaGFvIHTDoWMga2jDtG5nIHLDtScgfTtcbiAgICBjb25zdCB0b2RheSA9IGhlbHBlcnMudG9kYXkoKTtcbiAgICBpZiAoIXRvZGF5KSByZXR1cm4geyBvazogZmFsc2UsIHdoeTogJ0NoxrBhIHjDoWMgxJHhu4tuaCBuZ8OgeSB0aOG6vyBnaeG7m2knIH07XG4gICAgY29uc3QgY3VyID0gaGVscGVycy5nZkRhdGEuxJBhbl9sw7QgfHwgeyBM4bqnbl9t4bufX3RyxrDhu5tjOiAnJywgU+G7kV9sw7I6IDAgfTtcbiAgICBpZiAoY3VyLkzhuqduX23hu59fdHLGsOG7m2MgPT09IHRvZGF5KSByZXR1cm4geyBvazogZmFsc2UsIHdoeTogJ0jDtG0gbmF5IGzDsiDEkcOjIG5naOG7iSwgbWFpIGjDo3kgbeG7nycgfTtcbiAgICBjb25zdCBuID0gKGN1ci5T4buRX2zDsiB8fCAwKSArIDE7XG4gICAgaGVscGVycy51cGRhdGVHZih7IMSQYW5fbMO0OiB7IEzhuqduX23hu59fdHLGsOG7m2M6IHRvZGF5LCBT4buRX2zDsjogbiB9IH0pO1xuICAgIGNvbnN0IHJ3ID0gaGVscGVycy5hZGRQZW5kaW5nUmV3YXJkKHtcbiAgICAgIFTDqm46IG4gJSA3ID09PSAwID8gJ0Phu611IENodXnhu4NuIE5nxrBuZyBI4buTbiDEkGFuJyA6ICdCw6FjaCBUaOG6o28gQuG7k2kgTmd1ecOqbiDEkGFuJyxcbiAgICAgIFBo4bqpbV9naWFpOiBuICUgNyA9PT0gMCA/ICdU4butJyA6ICdIb8OgbmcnLFxuICAgICAgTmd14buTbjogJ05oaeG7h21fduG7pScsXG4gICAgICBYdeG6pXRfeOG7qTogJ0LDoWNoIFRo4bqjbyDEkGFuIEzDtCcsXG4gICAgICBHaGlfY2jDujogJ8OUbiBkxrDhu6FuZyBraW5oIG3huqFjaCB2w6AgdGluaCB0aOG6p24gY2hpIGjhuqNpLCBj4bunbmcgY+G7kSBjxINuIGPGoSBo4buTbiBs4buxYyBoaeG7h24gdOG6oWknLFxuICAgICAgxJBp4buDbV9yxqFpOiAnSMOgbmhfdHJhbmcnLFxuICAgIH0pO1xuICAgIHJldHVybiB7IG9rOiB0cnVlLCByZXdhcmQ6IHJ3IH07XG4gIH0sXG4gIHBhZ2UoeyBJTkZPLCBzaGFyZWQsIGFjdCwgZGlzYWJsZWRSZWFzb24gfSkge1xuICAgIGNvbnN0IG1hcmsgPSAnPHN2ZyB2aWV3Qm94PVwiLTI0IC0yNCA0OCA0OFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMS41XCI+PGNpcmNsZSByPVwiMTZcIi8+PHBhdGggZD1cIk0tOCA0YzMtOCAxMy04IDE2IDBcIi8+PC9zdmc+JztcbiAgICByZXR1cm4ge1xuICAgICAgY3NzOiAnI2RsLXJvb3QgLmpwW2RhdGEtc3lzPVwiYWxjaGVteVwiXXstLXMxOiM2N0UwQTM7LS1zMjojMDkxNzEyfSBbZGF0YS1kbHAtdGhlbWVdIC5zeFtkYXRhLXN5cz1cImFsY2hlbXlcIl17YmFja2dyb3VuZDojMDkxNzEyO2JvcmRlci1jb2xvcjpyZ2JhKDEwMywyMjQsMTYzLC41KX0nLFxuICAgICAgYmFyOiB7XG4gICAgICAgIHRhYjogSU5GTy5UYWIsXG4gICAgICAgIGljb25QYXRoOiBJQ09OLFxuICAgICAgICBwYWdlKHN0YXQsIGtpdCkge1xuICAgICAgICAgIGNvbnN0IEcgPSBzdGF0LkLDoG5fVGF5X1bDoG5nIHx8IHt9O1xuICAgICAgICAgIGNvbnN0IGQgPSBHLsSQYW5fbMO0IHx8IHt9O1xuICAgICAgICAgIGNvbnN0IHRvZGF5ID0gKHN0YXQuVGjhu51pX2tow7RuZyAmJiBzdGF0LlRo4budaV9raMO0bmcuTmfDoHlfdGjhur9fZ2nhu5tpKSB8fCAnJztcbiAgICAgICAgICBjb25zdCBkb25lID0gZC5M4bqnbl9t4bufX3RyxrDhu5tjID09PSB0b2RheTtcbiAgICAgICAgICBjb25zdCBsb2NrID0gZGlzYWJsZWRSZWFzb24oa2l0KTtcbiAgICAgICAgICBjb25zdCBlbCA9IHNoYXJlZC5mcmFnKGA8ZGl2IGNsYXNzPVwianAganAtaW5cIiBkYXRhLXN5cz1cImFsY2hlbXlcIiBkYXRhLW1vdGlvbj1cIiR7c2hhcmVkLm1vdGlvbk9mKGtpdCl9XCI+XG4gICAgICAgICAgICAke3NoYXJlZC5oZWFkKEcsIHsgbWFyaywgc3RhdHM6IFt7IGs6ICdjbnQnLCB2OiBkLlPhu5FfbMOyIHx8IDAsIHU6ICdsw7InLCBsYWJlbDogJ8SQw6MgdGjDoG5oIMSRYW4nIH1dIH0sIGtpdCl9XG4gICAgICAgICAgICAke3NoYXJlZC5sb2NrQmFubmVyKGxvY2spfVxuICAgICAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJqcC1zZWNcIj48aDUgY2xhc3M9XCJqcC1zdFwiPsSQ4buLYSBob+G6oyDEkWFuIHBow7JuZzwvaDU+XG4gICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwianAtYnRuIHByaVwiIGRhdGEtYnJldyAke2RvbmUgfHwgbG9jayA/ICdkaXNhYmxlZCcgOiAnJ30+JHtkb25lID8gJ0jDtG0gbmF5IMSRw6MgbeG7nyBsw7InIDogJ0ThuqtuIGhv4bqjIG3hu58gbMOyJ308L2J1dHRvbj5cbiAgICAgICAgICAgIDwvc2VjdGlvbj5cbiAgICAgICAgICAgICR7c2hhcmVkLnRhc2tzKEcsIHN0YXQpfSR7c2hhcmVkLmxlZGdlcihHKX0ke3NoYXJlZC5jYXZlYXQoKX1cbiAgICAgICAgICA8L2Rpdj5gKTtcbiAgICAgICAgICBzaGFyZWQuYmluZFRvbmVFZGl0b3IoZWwsIEcsIGtpdCk7XG4gICAgICAgICAgZWwucXVlcnlTZWxlY3RvcignW2RhdGEtYnJld10nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCByID0gYXdhaXQgYWN0KCdN4bufIGzDsicpO1xuICAgICAgICAgICAgaWYgKCFyIHx8ICFyLm9rKSBzaGFyZWQudG9hc3QoZWwsIChyICYmIHIud2h5KSB8fCAnTeG7nyBsw7IgdGjhuqV0IGLhuqFpJyk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuIGVsO1xuICAgICAgICB9LFxuICAgICAgICBkb2NrKHN0YXQsIGtpdCkge1xuICAgICAgICAgIGNvbnN0IEcgPSBzdGF0ICYmIHN0YXQuQsOgbl9UYXlfVsOgbmc7XG4gICAgICAgICAgY29uc3QgZCA9IChHICYmIEcuxJBhbl9sw7QpIHx8IHt9O1xuICAgICAgICAgIGNvbnN0IGRvbmUgPSBkLkzhuqduX23hu59fdHLGsOG7m2MgPT09ICgoc3RhdCAmJiBzdGF0LlRo4budaV9raMO0bmcgJiYgc3RhdC5UaOG7nWlfa2jDtG5nLk5nw6B5X3Ro4bq/X2dp4bubaSkgfHwgJycpO1xuICAgICAgICAgIHJldHVybiBzaGFyZWQuZG9ja01hcmsoJ2FsY2hlbXknLCBJQ09OLCBkb25lID8gYCR7ZC5T4buRX2zDsiB8fCAwfTxzbWFsbD5sw7I8L3NtYWxsPmAgOiAnQ8OzIHRo4buDIGx1eeG7h24nLCBkb25lID8gJ2RpbScgOiAnaG90JywgJ0LDoWNoIFRo4bqjbyDEkGFuIEzDtCcsIGtpdCwgSU5GTy5UYWIpO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICB9O1xuICB9LFxufSk7In0seyJrZXkiOiJsdWNrIiwibGFiZWwiOiJHw7NpIGtow60gduG6rW4iLCJsZWFkIjoiMSBmaWxlIEpTT04gdGh14bqnbiDCtyBraMO0bmcgY8OzIG3DoyDCtyBn4buZcCB2w6BvIGLhu4MgdOG7qyDEkWnhu4F1IGPhu6dhIFRoacOqbiBUaMawIE3hu4duaCBCw6BuIOG7nyB0cmFuZyBt4bufIMSR4bqndSIsImhvdyI6Ii0gR8OzaSBraMOtIHbhuq1uIGNo4buJIGzDoCBk4buvIGxp4buHdSwga2jDtG5nIGPDsyBzY3JpcHQgaGF5IGVudHJ5IHdvcmxkYm9vaywgbsOqbiBYxrDhu59uZyDEkcOhbmggZOG6pXUgXCJraMO0bmcgY2jhu6lhIG3Do1wiLlxuLSBTYXUga2hpIGPDoGksIGfDs2kgxJHGsOG7o2MgZ2hpIHbDoG8gYmnhur9uIHRvw6BuIGPhu6VjIGPhu6dhIFNpbGx5VGF2ZXJuLiBUaGnDqm4gVGjGsCBN4buHbmggQsOgbiDhu58gdHJhbmcgbeG7nyDEkeG6p3UgZ+G7mXAgbmdheSBjw6FjIHThu6sgxJFp4buBdSBt4bubaSB2w6BvIGLhu4MgcsO6dCB2w6AgYuG7gyB04buxIGNo4buNbi5cbi0gVOG7qyDEkWnhu4F1IG3hu5tpIMSRxrDhu6NjIMSR4buRaSB44butIG5oxrAgMTE1IHThu6sgxJFp4buBdSBn4buRYzpcbiAgLSByw7p0IGhv4bq3YyB04buxIGNo4buNbiBraGkgbeG7nyDEkeG6p3U7XG4gIC0gdGhlbyBkw7VpIMSRaeG7gXUga2nhu4duIHThuqVuIGdpYWk7XG4gIC0gaG/DoSBnaeG6o2kgw4FjaCAvIFR1eeG7h3Q7XG4gIC0gYmEgYuG6rWMga2nhur9wIHRyaeG7h3UgY+G7p2EgcGjhuqltIFR1eeG7h3Q7XG4gIC0gQsOgbiBUYXkgVsOgbmcgY8OzIHRo4buDIHLDunQgdHLDum5nIGzDoG0gY8ahIGR1ecOqbiBjw7luZyBwaOG6qW0uXG4tIEfhu6EgZ8OzaSB0aMOsIHThu6sgxJFp4buBdSBiaeG6v24gbeG6pXQsIGtow7RuZyDEkeG7pW5nIHThu5tpIHThu6sgxJFp4buBdSBn4buRYy5cbi0gQuG6o25nIHBo4bqpbSBnaWFpOlxuICAtIELhuqFjaCwgSG/DoG5nLCBU4butLCBI4buTbmcsIEtpbSAodMOtY2ggY+G7sWMgdGjGsOG7nW5nKTogQ8OhaV9nacOhIG51bGwgaG/hurdjIDHigJM2MDsgVOG6pW5fZ2lhaSBudWxsIGhv4bq3YyDEkeG7kWkgdMaw4bujbmc7IEhvw6FfZ2nhuqNpIG51bGw7IFThu61fa2nhur9wIG51bGwuXG4gIC0gVGjhuqNpICh0w61jaCBj4buxYyBjYW8gbmjhuqV0KTogQ8OhaV9nacOhIG51bGwgaG/hurdjIDHigJM2MDsgVOG6pW5fZ2lhaSBudWxsOyBIb8OhX2dp4bqjaSBudWxsOyBU4butX2tp4bq/cCBudWxsLlxuICAtIMOBY2ggKGtodXnhur90IMSRaeG7g20pOiBDw6FpX2dpw6EgYuG6r3QgYnXhu5ljOyBU4bqlbl9naWFpIG51bGw7IEhvw6FfZ2nhuqNpIGLhuq90IGJ14buZYzsgVOG7rV9raeG6v3AgbnVsbC5cbiAgLSBUdXnhu4d0ICh04butIGtp4bq/cCk6IEPDoWlfZ2nDoSBi4bqvdCBideG7mWM7IFThuqVuX2dpYWkgbnVsbDsgSG/DoV9naeG6o2kgYuG6r3QgYnXhu5ljOyBU4butX2tp4bq/cCBi4bqvdCBideG7mWMgKMSRaeG7gXUga2nhu4duLCAzIGPhuqNuaCBiw6FvLCBr4buzIGjhuqFuKS5cbi0gR2nhu5tpIGjhuqFuIMSR4buZIGTDoGkgdMOtbmggdGhlbyBcImNo4buvXCI6IDEgY2jhu68gSMOhbiBob+G6t2MgNSBrw70gdOG7sSBjaOG7ryBWaeG7h3QuIFbDrSBk4bulIHTDqm4gdOG7kWkgxJFhIDggY2jhu68sIHThu6ljIGtob+G6o25nIDQwIGvDvSB04buxIHRp4bq/bmcgVmnhu4d0LiIsInBsYWNlaG9sZGVyIjoiVsOtIGThu6U6IGfDs2kgXCJIw6NuIEjhuqNpIERpIFRy4bqhY2hcIiBjaOG7pyDEkeG7gSBiaeG7g24gc8OidSB2w6AgSOG6o2kgVGjhuqduIMSQ4bqjbywgOCB04burIMSRaeG7gXU6IFRo4bqjaSAxLCBLaW0gMSwgSOG7k25nIDIsIFThu60gMiwgw4FjaCAxLCBUdXnhu4d0IDEuIiwicHJvbXB0IjoiQuG6oW4gbMOgIG5nxrDhu51pIHRoaeG6v3Qga+G6vyBz4buRIGxp4buHdSB2w6AgdsSDbiDDoW4gY2hvIGjhu4cga2jDrSB24bqtbiBcIlRoacOqbiBUaMawIE3hu4duaCBCw6BuXCIgY+G7p2EgdGjhursgU2lsbHlUYXZlcm4gXCJWxakgdHLhu6UgxJDhuqV1IExhXCIgKGLhuqNuIHRp4bq/bmcgVmnhu4d0KS5cbkjDo3kgbMOgbSB0aGVvIGNo4bunIMSR4buBIGPhu6dhIHTDtGkgdsOgIHR1w6JuIHRo4bunIHR1eeG7h3QgxJHhu5FpIFwiUXV5IGPDoWNoIGfDs2kgdOG7qyDEkWnhu4F1IGtow60gduG6rW4g4oCTIHRo4bq7IFZp4buHdCB2MVwiIGTGsOG7m2kgxJHDonkgxJHhu4Mgdmnhur90IG3hu5l0IGfDs2kga2jDrSB24bqtbiBk4bqhbmcgSlNPTiB0aHXhuqduLiBN4buNaSBjaOG7ryB2aeG6v3QgYuG6sW5nIHRp4bq/bmcgVmnhu4d0LlxuXG49PT09PT09PT09PT09PT09PT09PVxuQ2jhu6cgxJHhu4EgdsOgIG1vbmcgbXXhu5FuIGPhu6dhIHTDtGlcbj09PT09PT09PT09PT09PT09PT09XG57e1lfVFVPTkd9fVxuXG49PT09PT09PT09PT09PT09PT09PVxuxJDhu4tuaCBk4bqhbmcgY8OidSB0cuG6oyBs4budaSAoYuG6r3QgYnXhu5ljLCB0aOG6uyB04buxIMSR4buNYyBjw6FjIGTDsm5nIMSRw6FuaCBk4bqldSBuw6B5KVxuPT09PT09PT09PT09PT09PT09PT1cblRyxrDhu5tjIGjhur90IHThu7Ega2nhu4NtIHThu6tuZyB04burIMSRaeG7gXU6IMSR4buZIGTDoGksIHbDoCBxdWFuIGjhu4cgcGjhuqltIGdpYWkgduG7m2kgQ8OhaV9nacOhIC8gVOG6pW5fZ2lhaSAvIEhvw6FfZ2nhuqNpIC8gVOG7rV9raeG6v3AuIFNhdSDEkcOzIHh14bqldCDEkcO6bmcgbeG7mXQga2jhu5FpIHRoZW8gbeG6q3UsIG3hu5dpIGTDsm5nIMSRw6FuaCBk4bqldSDEkeG7qW5nIHJpw6puZyBt4buZdCBkw7JuZzpcbjw8PE1PRHxsdWNrfDx0w6puIGfDs2k+Pj5cbjw8PEZJTEU6bHVjaz4+PlxueyDigKZ0b8OgbiBi4buZIEpTT04gaOG7o3AgbOG7h+KApiB9XG48PDxFTkQ6bHVjaz4+PlxuXG49PT09PT09PT09PT09PT09PT09PVxuQ+G6pXUgdHLDumMgSlNPTiB2w6AgbHXhuq10IGtp4buDbSAodGjhursga2nhu4NtIHThu6tuZyBjaOG7rywgc2FpIG3hu5l0IG3hu6VjIGzDoCBi4buLIGNo4bq3bilcbj09PT09PT09PT09PT09PT09PT09XG7EkOG7mSBkw6BpIHTDrW5oIHRoZW8gXCJjaOG7r1wiOiAxIGNo4buvIEjDoW4gaG/hurdjIDUga8O9IHThu7EgY2jhu68gVmnhu4d0IChr4buDIGPhuqMgZOG6pXUgY8OhY2gpIGzDoCAxIGNo4buvLiBcIlTDqm4gdOG7kWkgxJFhIDggY2jhu69cIiB04bupYyBraG/huqNuZyA0MCBrw70gdOG7sSB0aeG6v25nIFZp4buHdC5cbjEuIMSQ4buRaSB0xrDhu6NuZyBn4buRYzpcbntcbiAgXCJUw6puX2fDs2lcIjogXCJ0w6puIGfDs2ksIHThu5FpIMSRYSAyNCBrw70gdOG7sVwiLFxuICBcIlThu6tfxJFp4buBdVwiOiBbIC8qIDHigJMxMDAgdOG7qyDEkWnhu4F1ICovIF1cbn1cbjIuIE3hu5dpIHThu6sgxJFp4buBdSAodMOqbiBraG/DoSDEkcO6bmcgdOG7q25nIGvDvSB04buxKTpcbi0gXCJUw6puXCIgKGLhuq90IGJ14buZYyk6IDHigJM4IGNo4buvIChraG/huqNuZyA0MCBrw70gdOG7sSksIMSRxrDhu6NjIGPDsyBk4bqldSBjw6FjaCwga2jDtG5nIHh14buRbmcgZMOybmcsIGtow7RuZyBjw7MgXCIvXCIuIEtow7RuZyB0csO5bmcgdHJvbmcgZ8OzaSB2w6Aga2jDtG5nIHRyw7luZyAxMTUgdOG7qyDEkWnhu4F1IGfhu5FjIOG7nyBjdeG7kWkuXG4tIFwiUGjhuqltX2dpYWlcIiAoYuG6r3QgYnXhu5ljKSwgbeG7mXQgdHJvbmc6IFwiVGjhuqNpXCIsIFwiS2ltXCIsIFwiSOG7k25nXCIsIFwiVOG7rVwiLCBcIkhvw6BuZ1wiLCBcIkLhuqFjaFwiLCBcIsOBY2hcIiwgXCJUdXnhu4d0XCIuXG4gIC0gU8OhdSBi4bqtYyB0w61jaCBj4buxYyB04burIHRo4bqlcCBsw6puIGNhbzogQuG6oWNoICht4bq5byB24bq3dCwgdGh14bqtbiBs4bujaSBuaOG7jykg4oaSIEhvw6BuZyAoc+G7nyB0csaw4budbmcgdGjhu7FjIGThu6VuZykg4oaSIFThu60gKHRoacOqbiBwaMO6IGPhu6EgdGhpw6puIGtpw6p1IHTDtG5nIG3DtG4pIOKGkiBI4buTbmcgKHTGsCBjaOG6pXQgUGhvbmcgSMOgbywgZOG7iyBi4bqpbSDEkeG7iW5oIGPhuqVwKSDihpIgS2ltICh04bqhbyBob8OhIHR1eeG7h3QgxJHhuqFpIGPhu6EgYsOhbiB0aOG6p24pIOKGkiBUaOG6o2kgKHRoacOqbiBt4buHbmggZHV5IG5o4bqldCBj4bunYSB24buLIGRp4buHbjsgY+G6pW0gdmnhur90IHRow6BuaCBcInbhu6thIG3hu58gxJHhuqd1IMSRw6MgdGjDoG5oIHRo4bqnbiB2w7QgxJHhu4tjaFwiKS5cbiAgLSBIYWkgYuG6rWMgdGnDqnUgY+G7sWMgKGNo4buNbiBraGkgbeG7nyDEkeG6p3UgxJHhu4MgxJHhu5VpIGzhuqV5IMSRaeG7g20gdGhpw6puIG3hu4duaCk6IMOBY2ggKGtodXnhur90IMSRaeG7g20gcsO1LCBvw6FuIGPFqSBwaOG6o24gcGjhu4csIGPDsyB0aOG7gyB0w6xtIGPDoWNoIGhvw6EgZ2nhuqNpKSDihpIgVHV54buHdCAoa2nhur9wIGNo4bq/dCBjaOG6r2MgY2jhuq9uLCBjw7MgYmEgYuG6rWMga2nhur9wIHRyaeG7h3UgdsOgIGvhu7MgaOG6oW4gcGjDoXQgdMOhYywgY2jhu4kgbmdo4buLY2ggdGhpw6puIGPhuqNpIG3hu4duaCBt4bubaSBob8OhIGdp4bqjaSkuXG4tIFwiUGjDom5fbG/huqFpXCIgKGLhuq90IGJ14buZYyksIG3hu5l0IHRyb25nOiBcIm3hu4duaCBjw6FjaFwiLCBcInRo4buDIGNo4bqldFwiLCBcImh1eeG6v3QgbeG6oWNoXCIsIFwiY8ahIGR1ecOqblwiLCBcInTDom0gdMOtbmhcIi5cbi0gXCLDgXBfZOG7pW5nXCIgKGLhuq90IGJ14buZYywgbeG6o25nIGtow7RuZyBy4buXbmcpLCBwaOG6p24gdOG7rSBs4bqleSB04burOiBcInRow7RuZyBk4bulbmdcIiwgXCJI4buTbiBTxrAgbmjDom4gbG/huqFpXCIsIFwiaOG7k24gdGjDulwiLCBcIlRo4bqnbl9saW5oXCIuIETDuW5nIGNobyBt4buNaSB0aMOibiBwaOG6rW4gdGjDrCBnaGkgW1widGjDtG5nIGThu6VuZ1wiXS5cbi0gXCJHaeG7m2lfdGhp4buHdVwiIChi4bqvdCBideG7mWMpOiAx4oCTMjggY2jhu68sIGPDonUgbmfhuq9uIGhp4buHbiB0csOqbiBt4bq3dCB0aOG6uyBt4buHbmggYsOgbi5cbi0gXCJIaeG7h3VfcXXhuqNcIiAoYuG6r3QgYnXhu5ljKTogMeKAkzgwIGNo4buvLCB0w6FjIGThu6VuZyBj4bulIHRo4buDIHRyb25nIGPhu5F0IHRydXnhu4duLCB0dSBsdXnhu4duIHbDoCBnaWFvIGNoaeG6v247IHBo4bqjaSBraOG7m3AgaOG7hyBz4bupYyBt4bqhbmggxJDhuqV1IExhIChnaeG7m2kgaOG6oW4gaOG7k24gaG/DoG4sIGPhuqVwIHTGsMahbmcgxJHGsMahbmcpLlxuLSBcIkPDoWlfZ2nDoVwiOiBwaOG6qW0gw4FjaCAvIFR1eeG7h3QgYuG6r3QgYnXhu5ljIDHigJM2MCBjaOG7ryAoYmnhu4N1IGhp4buHbiBwaMOhdCB0w6FjIHbDoCBo4bqhbiBjaOG6vyk7IHBo4bqpbSB0w61jaCBj4buxYyBnaGkgbnVsbCBob+G6t2MgMeKAkzYwIGNo4buvIG7hur91IGzDoCBjb24gZGFvIGhhaSBsxrDhu6FpLlxuLSBcIlThuqVuX2dpYWlcIjogcGjhuqltIFRo4bqjaSAvIMOBY2ggLyBUdXnhu4d0IGLhuq90IGJ14buZYyBudWxsOyBwaOG6qW0gQuG6oWNoIOKGkiBLaW0gZ2hpIG51bGwgaG/hurdjIHsgXCLEkGnhu4F1X2tp4buHblwiOiBcIjHigJM0MCBjaOG7rywgbeG7kWMgY+G7kXQgdHJ1eeG7h24gcsO1IHLDoG5nXCIsIFwiVMOqbl9zYXVfdOG6pW5fZ2lhaVwiOiBcIjHigJM4IGNo4buvIGhv4bq3YyBudWxsIChnaeG7ryB0w6puLCBsw6puIG3hu5l0IGLhuq1jKVwiLCBcIkhp4buHdV9xdeG6o19zYXVfdOG6pW5fZ2lhaVwiOiBcIjHigJM4MCBjaOG7r1wiIH0uXG4tIFwiSG/DoV9naeG6o2lcIjogcGjhuqltIMOBY2ggLyBUdXnhu4d0IGLhuq90IGJ14buZYyB7IFwixJBp4buBdV9raeG7h25cIjogXCIx4oCTNDAgY2jhu68sIGPGoSBo4buZaSBob8OhIGdp4bqjaSBsw6BtIMSRxrDhu6NjXCIgfTsgcGjhuqltIHTDrWNoIGPhu7FjIGLhuq90IGJ14buZYyBudWxsLlxuLSBcIlThu61fa2nhur9wXCI6IGNo4buJIHBo4bqpbSBUdXnhu4d0IGLhuq90IGJ14buZYzpcbiAgeyBcIsSQaeG7gXVfa2nhu4duXCI6IFwiMeKAkzQwIGNo4buvLCDEkWnhu4F1IGtp4buHbiB04butIGtp4bq/cCBiw7luZyBwaMOhdFwiLCBcIkPhuqNuaF9iw6FvXCI6IFtcIjHigJM0MCBjaOG7rzogxJFp4buBbSDhuqluIChjaMawYSBoaeG7h24pXCIsIFwiMeKAkzQwIGNo4buvOiBk4buLIHTGsOG7o25nIHjhuqV1IMSRaSAoc+G6r3AgxJHhur9uKVwiLCBcIjHigJM0MCBjaOG7rzogdMOtbiBoaeG7h3UgY+G6rW4gdOG7rSAoY+G6rW4ga+G7gSlcIl0sIFwiUXV5X3Thuq9jX2vhu7NfaOG6oW5cIjogeyBcIkxv4bqhaVwiOiBcIlR14buVaVwiLCBcIkdpw6FfdHLhu4tcIjogMTggfSB9XG4gIFwiQ+G6o25oX2LDoW9cIiDEkcO6bmcgMyBjaHXhu5dpLiBcIlF1eV904bqvY19r4buzX2jhuqFuXCIgbMOgIG51bGwgaG/hurdjIHsgXCJMb+G6oWlcIjogXCJUdeG7lWlcIiB8IFwiU2F1IGtoaSBraOG7n2kgxJHhuqd1XCIsIFwiR2nDoV90cuG7i1wiOiBz4buRIG5ndXnDqm4gZMawxqFuZyB9IChcIlR14buVaVwiOiBwaMOhdCB0w6FjIGtoaSDEkeG7pyBiYW8gbmhpw6p1IHR14buVaTsgXCJTYXUga2hpIGto4bufaSDEkeG6p3VcIjogYmFvIG5oacOqdSBuZ8OgeSBzYXUgbeG7nyDEkeG6p3UpLiBN4buNaSBwaOG6qW0ga2jDoWMgZ2hpIG51bGwuXG4tIFwiTG/huqFpX3Ry4burXCIgKG3huqNuZyk6IFtdIGhv4bq3YyB04buRaSDEkWEgOCB0w6puIHThu6sgxJFp4buBdSBraMO0bmcgxJHGsOG7o2MgbWFuZyBjw7luZyAodHJvbmcgZ8OzaSBob+G6t2MgdOG7qyDEkWnhu4F1IGfhu5FjKS5cbi0gXCJQaG9uZ1924buLXCIgKHR14buzIGNo4buNbik6IFwiXCIgaG/hurdjIHThu5FpIMSRYSA0MCBjaOG7rywgbeG7mXQgY8OidSBwaMOqIGPhu5UgcXV54buDbiAvIGzhu51pIHBow6FuIG3hu4duaCBiw6BuLlxuMy4gMTE1IHThu6sgxJFp4buBdSBn4buRYyBraMO0bmcgxJHGsOG7o2MgdHLDuW5nIHTDqm46XG5W4buLIGRp4buHbiBjaHVuZyBsaW5oLCBUaOG7pXkgdGjDuiBsw6JtIHRo4bq/LCBDaMO6bmcgbmnhu4dtIHF1eSB0w7RuZywgVuG6oW4ga2nhur9wIGLhuqV0IG1hLCBDxqEgZHV5w6puIHRoacOqbiB0aMOgbmgsIE5naOG7i2NoIG3hu4duaCB0cmFuaCBwaG9uZywgSOG7k25nIHbhuq1uIHThu4EgdGhpw6puLCBUdXnhu4d0IHjhu6kgcGjDuW5nIHNpbmgsIFRoacOqbiBt4buHbmggcXV5IHTDom0sIFbDtSBo4buTbiB0aMO0bmcgaHV54buBbiwgU29uZyBo4bqhY2ggdGhpw6puIHRow6BuaCwgSHVuZyB0aMO6IGNow6JuIHRow6JuLCBUaOG6p24gZ2nDoW5nIHbDtCBuZ+G6oWksIFRo4bqnbiBraOG6o28gcuG7pyBsw7JuZyB0aMawxqFuZywgRMSpIGNoaeG6v24gZMaw4buhbmcgxJHhuqFvLCBLaMOtIMSR4bqhbyBUaOG6p24gVMaw4bujbmcsIExpbmggxJHDoGkgbWluaCBrw61uaCwgVGnDqm4gdGjhuqNvIHRow6FuaCB0aOG7gywgVsaw4bujdCBo4bqhbiB0aOG7q2EgaG/DoG4sIEjhu5NuIGPhu5F0IGR1ecOqbiB0aMOibSwgTMSpbmggduG7sWMgdGnDqm4gZ2nDoWMsIMOBcF9jaOG6v19odXnhur90X23huqFjaCwgxJDhuqFpIGtow60gdsOjbiB0aMOgbmgsIETEqSBzw6F0IGNo4bupbmcgxJHhuqFvLCDEkMOgbyBob2EgY2hp4bq/dSBt4buHbmgsIFbhuqFuIHRow7ogY+G7mW5nIHTDtG4sIEtp4bq/cCBsw7RpIMSRb8OhbiBj4buRdCwgUXV54buBbiBiw61uaCBkxrAgduG6rW4sIFRo4bqnbiB0cmFuZyB04buxIGThu7FuZywgTmhpw6puIGh1eeG6v3QgcGjhuqduIGtodSwgRGFuaCBzxrAgZOG6q24gxJHGsOG7nW5nLCBUaW5oIHRo4bqnbiBo4bqjaSBraG/DoXQsIEPGoSBxdWFuIHRvw6FuIHThuq1uLCBUaMawxqFuZyBo4bqjaSB0aMO0bmcgdGjhuqduLCBNxrDhu6NuIHRo4bq/IGhvw6EgbOG7sWMsIFRp4buBbSDhuqJuaCB2w7QgdHVuZywgSG/DoSBow6xuaCDhuqluIHThu6ljLCBUaMO6IHbhu7FjIHRoacOqbiB0aMOgbmgsIFRo4bqnbiB0aOG7qWMgxJHhu5duZyB2aSwgQsOhY2ggxJHhu5ljIGLhuqV0IHjDom0sIFRy4budaSBzaW5oIHRo4bqnbiBs4buxYywgSOG7k24ga+G7uSB0aW5oIHZpLCBSw6huIHRo4buDIG5oxrAgdGjDqXAsIEvhu7MgdMOgaSBraMOtIHRy4bqtbiwgS2jDqW8gxINuIGtow6lvIG7Ds2ksIEzDom0gbmd1eSBraMO0bmcgbG/huqFuLCDEkGFuIGTGsOG7o2MgbMawxqFuZyB0xrDhu5tuZywgVOG6rXQgcGhvbmcgbMaw4bujYyDhuqJuaCwgTuG7mWkgaMOgbSB0aOG6vyBnaWEsIExpbmggbcOidSB0aOG6pXUgc3Xhu5F0LCBUaMOibiBob8OgIG5ndXnDqm4gdOG7kSwgTXXDtG4gc2FvIHbDonkgdHLEg25nLCBNxrDhu6NuIGhvYSBjw7puZyBQaOG6rXQsIE5naOG7i2NoIGPhuqNuaCB0w7RpIGjhu5NuLCBMaW5oIGTGsOG7o2MgdOG6p20gdHVuZywgSMawxqFuZyBo4buPYSBu4buRaSBkw6BpLCBNaW5oIHTGsOG7n25nIHThu4tuaCB0w6JtLCBMaeG6v20gbcOhdSDEkeG6p3UgxJFhbywgVMOtbmggdG/DoW4gdOG7iSBt4buJLCBUaMOibiBraG/hursgbmjGsCB0csOidSwgVHLGsOG7n25nIGLhu5FpIMawdSDDoWksIFRow6JuIGhvw6AgaOG7k24gdGjDuiwgVGF5IGtow6lvIGzDsm5nIHThu4kgbeG7iSwgTOG6p24gdGhlbyBk4bqldSB24bq/dCwgTmdoxKlhIGtow60gbmfDunQgdHLhu51pLCBUaMO0bmcgaGnhu4N1IGJpbmggcGjDoXAsIELDoWNoIGLhu5kgeHV5w6puIGTGsMahbmcsIEjhu49hIGjhuqd1IGzDo28gbHV54buHbiwgRGkgbeG6oWNoIGThuqEgxJHhu5NuZywgS2jDrSBodXnhur90IGThu5NpIGTDoG8sIEPhu6kgY8aw4bujYyBsw6AgdGjhuq9uZywgUGhvbmcgcGjhuqFtIGRhbmggbcO0biwgVGjDuiBuZ+G7ryB0aMO0bmcgdMOibSwgVGjhuqduIHV5IGxp4buFbSB0cuG6p24sIFRyw7kgbmdo4buHIHR1eeG7h3QgxJHhu4luaCwgVOG7rXUgbMaw4bujbmcga2luaCBuZ8aw4budaSwgQsOhY2ggaGnhu4N1IHBo4buRIHRo4buLLCBOaOG6rW4gYmnhur90IGtob8OhbmcgdGjhuqFjaCwgROG6rXkgc+G7m20gVGluaCB0aOG6p24sIEto4bqvYyB0aW5oIG3DuSDEkcaw4budbmcsIE3hurd0IG3DoHkgaGnhu4FuIGzDoG5oLCBN4bq3YyBj4bqjIHRy4bqjIGdpw6EsIELDunQgbeG7sWMgdHJ1eeG7gW4gdGjhuqduLCBUYWkgdGjDrW5oIG3huq90IHRpbmgsIERhIGTDoHkgdGjhu4t0IGLDqW8sIFTDoGkgbOG7mWMgbmjhu48gaGF5IHThu5tpLCBUaHXhu7cgdMOtbmggY+G7sWMgdOG7kXQsIEh1eeG6v3QgbeG6oWNoIMO0biBob8OgLCBCxINuZyBiw7MgbmhhbmggZ+G7jW4sIE3DqG8gY2jDsyB0aMOibiBj4bqtbiwgVGhpw6puIFPDoXQgQ8O0IFRpbmgsIFRow6JuIHRo4buDIGhvw6BuIHBo4buHLCDEkOG7mWMgbeG6oWNoIHBo4bqjbiBwaOG7hywgQ2jDum5nIGLhuqFuIHhhIGzDoW5oLCBW4buLIGRp4buHbiBnaMOpdCBi4buPLCBUaMO6IGh1eeG6v3QgZOG7pSBzxINuLCBUaOG6p24gduG7iyBu4bupdCB24buhLCBUw6JtIG1hIHBo4buHIGjhu5NuLCBYxrDGoW5nIHTDoG4gZ+G6p3kgZ3Xhu5ljLCBW4bqtbiBy4bunaSBxdeG6pW4gdGjDom4sIFBo4buFdSByw7IgaOG7k24gbOG7sWMsIFPDoXQga2jDrSBs4buZIHJhIG5nb8OgaSwgSHV54bq/dCBt4bqhY2ggYsOgaSB4w61jaCwgVMOsbmgga2nhur9wIHBo4buHIHTDom0sIFTDoW4gVMOgaSDEkOG7k25nIFThu60sIFRow6JuIHTDoG4gY2jhur90IHnhu4N1LCBT4bubbSBraMO0biBz4bubbSBnw6N5LCBUw7pjIMSR4buLY2ggxJHDsmkgbeG6oW5nLCBO4bujIG3DoXUga2jDsyDEkeG7gW4sIFbDtSBo4buTbiBz4bulcCB24buhLCBUaGnDqm4ga2nhur9wIHTEg25nIGfhuqVwIGLhu5lpLCBUaOG6p24gduG6q24gdGhpw6puIHBo4bqhdCwgVMOgIG5p4buHbSDEkW/huqF0IHjDoSwgVHV54buHdCBt4buHbmggdOG7rSBraOG6vywgQ2jDum5nIG7hu5kgY8O0bmcgxJHhu4tjaCwgVGnDqm4gVGhpw6puIMSQ4bqhbyBUaGFpLCBU4butIEtow60gxJDDtG5nIExhaSwgVGjDoWkgU8ahIExvbmcgVHXhu7csIFbhuqFuIEPhu5UgVGjDuiBU4buVLCBTw6FuZyBUaOG6vyBExrAgVHLhuqFjaCwgQ2jGsCBHaeG7m2kgxJDhuqFvIFRpw6p1LCBOaOG6pXQgS2nhur9tIFBow6EgVuG6oW4gUGjDoXAsIEx1w6JuIEjhu5NpIFTDumMgVHXhu4csIE5ow6JuIFF14bqjIELhuqV0IE5oaeG7hW0sIEjhu5duIMSQ4buZbiBUaOG6p24gTWEgS2h1LCBTaW5oIFNpbmggVOG6oW8gSG/DoSBUaOG7gywgw4JtIETGsMahbmcgVOG6oW8gSG/DoSBN4bqhY2gsIFRo4bqnbiDEkMOsbmggQ2jhuqVwIEx14bqtdCwgQ2jGsCBUaGnDqm4gS+G7syBEdXnDqm4gS2jDoWNoLCBWw7QgQ+G6pXUgTMawdSBMeSBUw6JtLCDEkOG6vyBIb8OgbmcgVMaw4budbmcgVsOibiwgVGluaCBI4bqjaSBCw6EgQ2jhu6cgTeG7h25oLCBUaMOhaSBIxrAgQ+G7lSBUaOG6p24gVGjhu4MsIEtp4bq/bSBUw6JtIFRow7RuZyBNaW5oLCBD4butdSBDaHV54buDbiBIdXnhu4FuIEPDtG5nIFRo4buDLCDEkGFuIMSQ4bqhbyBUw7RuZyBTxrAsIFRy4bqtbiBUb+G6oyBDw6BuIEtow7RuLCBD4buVIFRow7ogUGjhuqNuIFThu5UsIFPGoW4gSOG6o2kgQ+G7mW5nIENo4bunLCBC4bqjbiBTaW5oIExpbmggQuG6o28sIFRo4bqnbiBIb+G6oyDEkMO6YyBI4buTbiwgVGjhuqduIEdp4bubaSBUaW5oIFh1LCBYdXnDqm4gR2nhu5tpIFRo4bqnbiBEdSwgTMO0aSBIb+G6oyBLaW0gVGjDom4sIFRoacOqbiBDxqEgTmjhuqV0IFR1eeG6v24sIMSQ4bqldSBLaOG6o2kgVGhpw6puIFRow6BuaCwgSOG7k24gTGluaCBD4buZbmcgQ2jhu6csIFRow7RuIFRoacOqbiBQaOG7hyBOZ3V5w6puLCBI4bqhbyBOaGnDqm4gQ2jDrW5oIEtow60sIFRow6FpIMOCbSBCxINuZyBQaMOhY2gsIMSQ4bqhaSBOaOG6rXQgS2ltIMOUIE3huqFjaCwgUXXhu5FjIFPEqSBWw7QgU29uZywgSMawIEtow7RuZyBIw6BuaCBHaeG6oywgSHV54bq/dCBI4bqjaSBC4bqldCBLaMO0LCBUaW5oIEjhuqFtIFRo4buRbmcgU2/DoWksIMOCbSBsdeG6rXQgbmjhuq1wIHRow6FuaCwgVuG6oW4gcGjDoXAgcXV5IHTDtG5nIG5ow6NuLCBLaMOtIHRow7RuIHbhuqFuIGThurdtLCBQaMO6YyDEkeG7i2EgxJHhu5luZyB0aGnDqm4gY2jhu6csIFBow6FwIG5nw7RuIHRoacOqbiBoaeG6v24sIELhuqV0IGtodeG6pXQgY2hp4bq/biBo4buTbiwgVGhpw6puIMSRb8OhbiBsw7RpIGPhuqNtLCBUaMOibSBo4bqjaSBiw6EgaHV54bq/dCwgVOG7i25oIHV5w6puIHRow6FuaCBtYW5nLCBOZ+G7sSBraeG6v20gdGjhu6thIHBob25nLCBTb25nIGdpw6FwIGvhu7MgdMOgaSwgw4FtIEtow60gQsOhY2ggR2nhuqNpLCBD4buVIHRo4bulIHRow6JuIHF1eeG6v24sIExvbmcgdXkgbOG6q20gbmhpw6puLCBUaOG6p24gcXVhbiB0deG6p24gdGhpw6puLCBUaOG6p24gdHLDuSBiw6FjaCB24buLLCBU4butIEPhu7FjIFRo4bqnbiDEkOG7k25nLCBIdXnhu4FuIE5n4buNYyBCw6FjaCDEkOG7mWMgVGjhu6csIMSQ4buVIHRo4bqhY2ggdGhpw6puIG5ow6NuLCBUaMOhaSBUaOG6o24gY+G7sSBs4buxYyBt4bqhY2gsIFBoxrDhu6NuZyBIb8Ogbmcgbmnhur90IGLDoG4gaHV54bq/dCwgVSBNaW5oIFF14bu3IOG6om5oIELhu5ksIFRpbmggdMaw4bubbmcgY2hpw6ptIGLhurdjIHPGsCwgSOG7k24gxJHhuqFvIHBow6FvIHRo4bqnbiwgSG/DoG5nIHThu5ljIHF1w70gdOG7mWMsIELDoWNoIGNoaeG6v24gdMO6YyB0xrDhu5tuZywgVGjDuiB0aOG6p24gYmFuIOG6pW4sIFBow7kgbOG7pWMga+G7syBtw7RuLCBCxINuZyBjxqEgbmfhu41jIGPhu5F0LCBDdeG7k25nIGNoaeG6v24gaHV54bq/dCBu4buZLCBUaMO6YyDEkeG6qXkgbGluaCB0aOG7sWMsIEjhuqNpIGjhu5NuIHRow6JuIHF1eeG6v24sIFRo4bqnbiBuaeG7h20gcGjDom4gdGjDom4sIEPhu5UgbeG7mSB04bqnbSB1LCBUcsO5bmcgxJHhu5NuZyBwaMOhIGNoxrDhu5tuZywgTG9uZyBr4bu1IGjhu6NwIGto4bq/LCBUaW5oIHRo4bqnbiDEkW/DoW4gY+G7kXQsIFRo4bqldCB0w6xuaCBuaOG6rXAgxJHhuqFvLCBIb8OhIGjhu6cgdmkga+G7sywgSHVuZyB1eSBjaOG6pW4gc8OhdCwgVMOtbiBuZ8aw4buhbmcga2ltIHRow6JuLCBUaGnhur91IGNo4bunIOG6qG4gVMO0bmcsIEzDtGkgxJHDrG5oIGPhu7FjIHThu5FjLCBOZ3V5w6puIFThu5EgQsOhYyBMeSwgQ8ahIGdpw6FwIHRow7RuZyBsaW5oLCBU4buLY2ggY+G7kWMgdGhhbmggdHUsIFF1YW4ga2jDrSBiaeG7h24gbmjDom4sIExp4buFbSBo4buTbiBnaeG6oyB04butLCBIw6BuIHRo4butIGLhuqV0IHjDom0sIE5naMSpIHRow6FpIHRow6JuIGhvw6AsIFRpbmggdOG6vyBsw6NuaCBow6BuZywgVGjDuiB0cmnhu4F1IHRo4buRbmcgbmfhu7EsIFRob8OhaSBsw6JuIGhvw6FuIHbFqSwgVGjhuqduIHbhu7FjIHZpw6puIMSRaW5oLCBUaOG6p24gbmnhu4dtIGNo4bupYyB2w7VuZywgTMO0aSDDom0gc+G6pXQgdHLDoSwgS2nhur9tIGhvw6BuIMOhbSB0w6BuZywgQ2h1ecOqbiBnaWEgxJHhuqV1IGdpw6EgbmfhuqdtLCBMb25nIGh1eeG6v3QgcGjDrSBt4bqhY2gsIFRoYW5oIHBob25nIHbFqSBj4buRdCwgQsOhY2ggdGjhuqNvIHkgdMOibSwgVGhp4bq/dCBiw61jaCB0aOG7pyBuZ+G7sSwgUGjDumMgdHLhuqFjaCDEkeG7k25nIGLDoG8sIFTDtG5nIG3DtG4gdHLhu6UgdGjhuqFjaCwgUGjDoSBj4bqlbSBsaW5oIGNo4buJLCBIdXnhur90IGto4bq/IGPhu5luZyBzaW5oLCBUaMOibiBob8OgIMOibSDhuqNuaCwgTMO0aSDEkcOsbmggdGjhu5FpIG3huqFjaCwgQ+G7lSBxdXnhu4NuIHRow7RuZyBk4buLY2gsIFF1w6JuIMSRb8OgbiB2aW5oIGRp4buHdSwgVGjhu7FjIHRoaeG6v3Qga+G7syB24buLLCBI4bqjaSB1ecOqbiB0aeG7gW0gaMOgbmgsIFRoYW5oIHTDom0gcXXhuqMgZOG7pWMsIFR1eeG7h3QgbOG7mSBr4buzIGJpbmgsIMSQ4bqldSB0aGnDqm4gbGnhu4dwIHRo4bunLCBQaG9uZyBsaW5oIHRow6JuIHF1eeG6v24sIEPhu5Uga2jDrSBj4buZbmcgbWluaCwgSOG7k25nIG5oYW4gdHJpIGvhu7csIELDoWNoIG3huqFjaCBj4bulIHRow7RuZywgVHXhuqduIGxp4buHcCB0aOG6p24gduG7hywgxJDhuqFpIMSR4buLYSBt4bqhY2ggxJHhu5luZywg4bqibyB24bulIG3DqiB0dW5nLCBUYXkgbmdo4buBIHRoacOqbiDEkW/DoW4sIFRpw6puIHBob25nIHF1w6JuIHRy4bqtbiwgQ2FvIHRo4bunIFRpbmggVsO1bmcsIE5n4bunIMSRw7RuZyBkxrDhu6FuZyBuZ3V5w6puLCBUYXkgc8SDbiBj4burIGtow7RpLCBOZ8aw4budaSBnaeG7ryBtaeG6v3UgdGjhuqduIHThu6ssIEfDom4gY+G7kXQgbeG7gW0gZOG6u28sIFThuq9tIHRodeG7kWMgY+G7kSBi4bqjbiwgSMOgbmcgaOG6o2kgbMaw4bubdCBzw7NuZywgR2nDoXAgY+G7qW5nIGjhu5kgbMawbmcsIE5oYW5oIHRyw60ga2jDqW8gYmnhur9uLCBUcuG7jW5nIGjhu6lhIGtoaW5oIHTDoGksIEtow6lvIHPhu61hIGjhu5NuIMSR4bqhbywgTGnhu4d0IGh1eeG6v3Qga2jDoW5nIGjDoG4sIOG6qG4gdGjDom4gY+G7jyBjw6J5LCBE4bqhIGTDoHkgY2jhu4t1IMSR4buZYywgS8OtbiBtaeG7h25nIG5oxrAgYsawbmcsIEtow6lvIGvhur90IGdpYW8gcGh1IHhlLCBLaOG7lSB0dSBraMO0bmcgbmfhu6tuZywgS2jDqW8gbmjhuq1uIHR14bqlbiBtw6MsIE3DonkgbmjDoG4gVGjhuqduIGdp4bubaSwgTGluaCBnacOhYyB0deG6p24gc8ahbiwgRHV5w6puIHbhu5tpIMSR4buTbmcgbcO0biBzxrAgaHV5bmgsIEtow6lvIGdp4bqldSBj4bunYSByacOqbmcsIEjGoWkgdGjhu58gZMOgaSBzw6J1LCBUaOG6qW0gdGjhu51pIMSRbyB0aOG6vywgTcOzbmcgc+G6r2MgcGjDoSBnacOhcCwgVmkgcXVhbmcgdHLhu4sgbGnhu4d1LCBUaMO0bmcgaMOgbmggxJHGsOG7nW5nIHF1YW4sIEPDoXQgdGluaCBzxINuIGhvw6BuLCBI4bqhIGLDoG4gduG7r25nIGNow6NpLCBHaGkgdGjDuSBraOG6r2MgY+G7kXQsIMSQw6NpIHbDoG5nIGNo4bujIHBoacOqbiwgVGjhuqV1IGhp4buDdSBsw7JuZyBuZ8aw4budaSwgQsaw4bubYyBjaMOibiB0aG/Eg24gdGhv4bqvdCwgR2nhuqVjIG5n4bunIG5n4buNdCBuZ8OgbywgQmnhur90IGPhu48gaMOhaSBu4bqlbSwgR2nhu41uZyBuw7NpIHNhbmcgc+G6o25nLCBLaW0gY2jhu4kgdsOhIG1heSwgVGjhuqFvIGPDonUgY8OhIHTDtG0sIFRyw60gbmjhu5sgY+G7sWMgdOG7kXQsIE5ow7NtIGzhu61hIGThu7FuZyB0cuG6oWksIEPDsyBkdXnDqm4gduG7m2kgdHLhursgbmjhu48sIFRo4bqhbyBodcO9dCBzw6FvLCBMw7RuZyBkYSBiw7NuZyBtxrDhu6N0LCBU4bqtcCB0w61uaCB0cuG7ryB0aOG7qWMgxINuLCBUaOG6p24gdGjhu4sgY+G6qW4gbmdoacOqbSwgTmjhurd0IHNhbyBiaeG7g24gbcOieSwgVGjhuqFvIG7huqV1IGNow6FvIHRodeG7kWMsIFBow6F0IMOibSB0csOybiB2w6BuaCByw7UgY2jhu68sIFRheSB24buvbmcgdGjhuqFvIGLhuq9uLCBDaOG7i3UgbuG6r25nIGtow6FuZyBnacOzLCBUaOG6oW8gdMOtbmggc+G7lSBzw6FjaCwgUsSDbmcgc+G6r2MgYsOpbiBj4bupbmcgY8OhcCwgQ+G6o25oIGdpw6FjIMSRw6ptIGjDtG0sIFRp4buHbiDEkcaw4budbmcgxJFpIG5o4budLCBT4bupYyBi4buBbiBjw7RuZyDEkeG7mWMgc2luaCwgTMO0bmcgbWFvIGNo4buRbmcgcsOpdCwgVGjhuqFvIHBow6JuIGJp4buHdCB0aOG6rXQgZ2nhuqMsIFjDs20gZ2nhu4FuZyBob8OgIHRodeG6rW4sIExlbyB0csOobyBsaW5oIGhv4bqhdCwgVHLDoCDEkeG6oW8gdMSpbmggdGjhuqduLCBEdXnDqm4gbMOgbmggbmjhu48gYsOpLCBHaeG7jW5nIG7Ds2kg4bqlbSDDoXAsIEtpbmggbeG6oWNoIOG7qSB04bqvYywgVGFpIMawxqFuZyB0aGVvIGNow6JuLCBUaGnDqm4gY8ahIGLhu4sgY2hlIGtodeG6pXQsIEh1eeG6v3QgbeG6oWNoIGtow7Qga2nhu4d0LCBUaOG6p24gdGjhu6ljIHBo4bunIGLhu6VpLCDEkOG6oW8gdMOibSB0w6wgduG6v3QsIE5ow6JuIHF14bqjIHF14bqlbiB0aMOibiwg4bqobiBob+G6oSB04bqpdSBob+G6oywgQ3Xhu5NuZyB0aMO6IG3huqV0IHRyw60sIEtow60gaHXhu7cgbmfGsOG7nWkgdGjGsMahbmcsIEjhuqEgZ2nhu5tpIHBo4bqjbiBwaOG7hywgSMOgbiDEkeG7mWMgbmjhuq1wIHR14bu3LCDEgm4gdeG7kW5nIHbDtCDEkeG7mSwgU8ahIGjhu58gaG/DoSBow6xuaCwgSMawxqFuZyBob+G6oyDEkW/huqFuIHR1eeG7h3QsIE1hbmcgbmfhu41jIHLGsOG7m2MgdHLhu5ltLCBDw7QgY2FvIHLGsOG7m2Mga+G7tSwgU8OhdCBuZ2hp4buHcCBxdeG6pW4gdMOibSwgTMOjbmggxJHhu4thIHLGsOG7m2MgdGFpLCBPYW4gaOG7k24gxJHDsmkgbuG7oywgw4FjIG3hu5luZyBnaeG6pWMgbmfhu6csIFRow7ogaOG6oWNoIHThu7EgaHXhu7csIFRo4bqnbiBjw6FjaCB0w6BuIGzhu6VpLCBM4bqhYyBs4buRaSB0aOG7nWkga2jDtG5nLCBOZ8WpIHN1eSBnacOhbmcgdGjDom4sIFBo4bqjbiBwaOG7hyBuZ3V5w6puIHThu5lpLCBUaOG6oWNoIGhvw6EgaHV54bq/dCBt4bqhY2gsIEjhu5EgxJFlbiBudeG7kXQgdGjhuqduLCBLw70gdMO6YyB0aMOibSB1ecOqbiwgxJDhu5NuZyBob8OhIHRow6JtIGjhu5NuZywgxJBhbiDEkWnhu4FuIHbhu6EgbsOhdCwgQsSDbmcgdOG7mWMgdGhpw6puIHTDoG4sIEhp4bq/biB04bq/IHRyxINuZyBtw6F1LCBUaGnDqm4gTWEgZ2nhuqNpIHRo4buDLCBTxINuIHRo4bqnbiB04bqldCBzw6F0LCBMb25nIG/DoW4gdGjhu7FjIGPhu5F0LCBUaOG6p24ga2jhuqNvIHhvw6Egc+G7lSwgVMOgIHRow6FwIHRv4bqjIGjhu5NuXG5cbkjDo3kgdHLhuqMgbOG7nWkgdGhlbyDEkcO6bmcgXCLEkOG7i25oIGThuqFuZyBjw6J1IHRy4bqjIGzhu51pXCIg4bufIHRyw6puLiIsInNhbXBsZSI6IntcbiAgXCJUw6puX2fDs2lcIjogXCJIw6NuIEjhuqNpIFRpbmggVHJp4buBdVwiLFxuICBcIlThu6tfxJFp4buBdVwiOiBbXG4gICAge1xuICAgICAgXCJUw6puXCI6IFwiVGh14bu3IHRyaeG7gXUgxJHhu5NuZyBoxqFpIHRo4bufXCIsXG4gICAgICBcIlBo4bqpbV9naWFpXCI6IFwiVOG7rVwiLFxuICAgICAgXCJQaMOibl9sb+G6oWlcIjogXCJ0aOG7gyBjaOG6pXRcIixcbiAgICAgIFwiw4FwX2Thu6VuZ1wiOiBbXCJI4buTbiBTxrAgbmjDom4gbG/huqFpXCIsIFwiaOG7k24gdGjDulwiXSxcbiAgICAgIFwiR2nhu5tpX3RoaeG7h3VcIjogXCJIxqFpIHRo4bufIGhvw6Agbmjhu4twIHRodeG7tyB0cmnhu4F1LCDEkcOhbmggZ+G6p24gbsaw4bubYyBo4buTbiBs4buxYyBkYWkgZOG6s25nIGtow7RuZyBk4bupdC5cIixcbiAgICAgIFwiSGnhu4d1X3F14bqjXCI6IFwi4bueIHPDtG5nIGJp4buDbiBo4buTIGhv4bq3YyB0cm9uZyBtxrBhIHPGsMahbmcsIGjhu5NuIGzhu7FjIGjhu5NpIG5oYW5oIHRow6ptIGJhIHBo4bqnbiwgaOG7k24ga+G7uSBo4buHIHRodeG7tyBixINuZyBk4buFIHTDrWNoIHRo4bq/IHBow6EgcGjDsm5nIGjGoW4uXCIsXG4gICAgICBcIkPDoWlfZ2nDoVwiOiBudWxsLFxuICAgICAgXCJU4bqlbl9naWFpXCI6IHtcbiAgICAgICAgXCLEkGnhu4F1X2tp4buHblwiOiBcIuG7niBiaeG7g24gc8OidSBob+G6t2MgSOG6o2kgVGjhuqduIMSQ4bqjbyB0cuG7sWMgZGnhu4duIGNo4buLdSB1eSDDoXAgaOG6o2kgaOG7k24gdGjDuiBtxrDhu51pIHbhuqFuIG7Eg20gbcOgIGtow7RuZyBsw7lpXCIsXG4gICAgICAgIFwiVMOqbl9zYXVfdOG6pW5fZ2lhaVwiOiBcIkjDo24gaOG6o2kgdHJp4buBdSB04buLY2ggdGjhu4NcIixcbiAgICAgICAgXCJIaeG7h3VfcXXhuqNfc2F1X3ThuqVuX2dpYWlcIjogXCJRdWFuaCB0aMOibiB04buxIHRow6BuaCBsaW5oIHbhu7FjIHRodeG7tyB0cmnhu4F1IGJhIHRyxrDhu6NuZywgdGjDom4gaG/DoCBo4buHIHRodeG7tyB0xINuZyB24buNdCwgdHLhu41uZyB0aMawxqFuZyB4deG7kW5nIG7GsOG7m2MgY8OzIHRo4buDIHThu6sgdOG7qyBj4bqnbSBtw6F1IGjhu5kgbeG6oWNoLlwiXG4gICAgICB9LFxuICAgICAgXCJIb8OhX2dp4bqjaVwiOiBudWxsLFxuICAgICAgXCJU4butX2tp4bq/cFwiOiBudWxsLFxuICAgICAgXCJMb+G6oWlfdHLhu6tcIjogW1wiSOG7j2EgaOG6p3UgbMOjbyBsdXnhu4duXCJdLFxuICAgICAgXCJQaG9uZ1924buLXCI6IFwiVHJp4buBdSBsw6puIG3hu5l0IGjGoWksIHRyaeG7gXUgeHXhu5FuZyBt4buZdCBuaeG7h207IGLhu5FuIGJp4buDbiDEkeG7gXUgbMOgIG7GoWkgduG7gS5cIlxuICAgIH0sXG4gICAge1xuICAgICAgXCJUw6puXCI6IFwiVGjDom0gdXnDqm4gaOG6o2kgY2jDulwiLFxuICAgICAgXCJQaOG6qW1fZ2lhaVwiOiBcIlR1eeG7h3RcIixcbiAgICAgIFwiUGjDom5fbG/huqFpXCI6IFwibeG7h25oIGPDoWNoXCIsXG4gICAgICBcIsOBcF9k4bulbmdcIjogW1widGjDtG5nIGThu6VuZ1wiXSxcbiAgICAgIFwiR2nhu5tpX3RoaeG7h3VcIjogXCJTw6J1IHRyb25nIGjhu5NuIGjhuqFjaCBxdeG6pW4gb8OhbiBuaeG7h20gYmnhu4NuIHPDonUgdmnhu4VuIGPhu5UsIG3hu5dpIMSRw6ptIHRyxINuZyB0csOybiBow6BuIGtow60gZ+G6t20gdHXhu7cuXCIsXG4gICAgICBcIkhp4buHdV9xdeG6o1wiOiBcIkPhuqNtIG5o4bqtbiBuZ3V5IGPGoSB2w6AgZMOybmcgbmfhuqdtIGTGsOG7m2kgbsaw4bubYyBj4buxYyBuaOG6oXksIHRy4buxYyBnacOhYyBj4bqndSBzaW5oIG7GoWkgdHV54buHdCBj4bqjbmggdsaw4bujdCB4YSBuZ8aw4budaSB0aMaw4budbmcuXCIsXG4gICAgICBcIkPDoWlfZ2nDoVwiOiBcIk3hu5dpIHPDs2MgduG7jW5nIGjDoG4gxJHhu5ljIGfhurdtIG3huqFjaCwgaOG7k24gbOG7sWMgaOG7hyBob+G6oyB2w6AgZMawxqFuZyBjxrDGoW5nIHbhuq1uIGNodXnhu4NuIHRyw6wgdHLhu4csIGvDqW8gZMOgaSBz4bq9IMSRw7NuZyBixINuZyB0w6JtIG3huqFjaC5cIixcbiAgICAgIFwiVOG6pW5fZ2lhaVwiOiBudWxsLFxuICAgICAgXCJIb8OhX2dp4bqjaVwiOiB7IFwixJBp4buBdV9raeG7h25cIjogXCJUw6xtIMSRxrDhu6NjIGLhuqNuIG5ndXnDqm4gY+G7sWMgdHLDrSBjaGkgaG/huqMgdOG6qXkgdHXhu7csIGhv4bq3YyDEkcaw4bujYyB0aOG6p24gbmnhu4dtIGPhu6EgSOG6o2kgVGjhuqduIG5o4buVIOG6pW4gY2jDulwiIH0sXG4gICAgICBcIlThu61fa2nhur9wXCI6IHtcbiAgICAgICAgXCLEkGnhu4F1X2tp4buHblwiOiBcIkjhur90IMSR4bqhaSBo4bqhbiBtw6AgY2jGsGEgbmjhu5UgaOG6o2kgY2jDuiwgaMOgbiB0cmnhu4F1IHbhu7FjIHPDonUgxJHDs25nIGLEg25nIHRo4bupYyBo4bqjaSB2w6AgYuG6o24gbmd1ecOqbiB2w7UgaOG7k25cIixcbiAgICAgICAgXCJD4bqjbmhfYsOhb1wiOiBbXG4gICAgICAgICAgXCLEkOG6p3UgbmfDs24gdGF5IHRo4buJbmggdGhv4bqjbmcgaGnhu4duIHbDom4gc8awxqFuZyB4YW5oIHUsIG7hu61hIMSRw6ptIHbEg25nIHbhurNuZyB0aeG6v25nIHRyaeG7gXUgYmnhu4NuIHPDonVcIixcbiAgICAgICAgICBcIlbhuq1uIGjhu5NuIGzhu7FjIHRow6wga2luaCBt4bqhY2gga+G6v3Qgc8awxqFuZyBuaMOzaSBideG7kXQsIGjGsCDhuqNuaCB2w7UgaOG7k24gaGnhu4duIHjDrWNoIHhhbmggdGjhuqttXCIsXG4gICAgICAgICAgXCLEkOG7k25nIHThu60gbmh14buZbSB4YW5oIHUgduG7sWMgc8OidSwgdGltIG3huqFjaCDEkeG6rXAgY2jhuq1tIGThuqduIG5oxrAgcsahaSB4deG7kW5nIHbhu7FjIGzhuqFuaCB24bqhbiB0csaw4bujbmdcIlxuICAgICAgICBdLFxuICAgICAgICBcIlF1eV904bqvY19r4buzX2jhuqFuXCI6IHsgXCJMb+G6oWlcIjogXCJTYXUga2hpIGto4bufaSDEkeG6p3VcIiwgXCJHacOhX3Ry4buLXCI6IDM2NSB9XG4gICAgICB9LFxuICAgICAgXCJMb+G6oWlfdHLhu6tcIjogW1wiQsOhY2ggxJHhu5ljIGLhuqV0IHjDom1cIl0sXG4gICAgICBcIlBob25nX3bhu4tcIjogXCJCaeG7g24gc8OidSBjw7MgbuG7oywgxJHhu6cgbsSDbSDhuq90IMSRw7JpLlwiXG4gICAgfVxuICBdXG59In1dfQ==';
let __dlGuideData = null;
function __guideData() {
  if (!__dlGuideData) {
    const bin = atob(__DL_GUIDE_B64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    __dlGuideData = JSON.parse(new TextDecoder().decode(bytes));
  }
  return __dlGuideData;
}

const __MOD_BOOT = [
  "import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';",
  '',
  'const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();',
  'function registerDLExt(type, def) {',
  '  const payload = { type, def, scriptWin: window, registerMvuSchema };',
  "  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);",
  '  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);',
  '}',
  '',
].join('\n');

// entry layout per kind: [file, entry name, position type, depth, order]
const __MOD_LAYOUT = {
  core: {
    files: ['thiet-lap', 'tham-tra', 'quy-tac', 'script'],
    entries: [
      ['thiet-lap', (id) => 'Hạt nhân tự sự·' + id + '·Thiết lập', 'at_depth', 0, 10],
      ['tham-tra', (id) => 'Hạt nhân tự sự·' + id + '·Thẩm tra', 'at_depth', 0, 11],
      ['quy-tac', (id) => '[mvu_update]Hạt nhân tự sự·' + id + '·Quy tắc cập nhật biến', 'before_character_definition', 4, 9996],
    ],
    script: (id) => 'Hạt nhân Đấu La · ' + id,
    label: 'Hạt nhân tự sự',
  },
  gf: {
    files: ['thiet-lap', 'quy-tac', 'script'],
    entries: [
      ['thiet-lap', (id) => 'Bàn Tay Vàng·' + id + '·Thiết lập', 'at_depth', 0, 12],
      ['quy-tac', (id) => '[mvu_update]Bàn Tay Vàng·' + id + '·Quy tắc cập nhật biến', 'before_character_definition', 4, 9997],
    ],
    script: (id) => 'Bàn Tay Vàng Đấu La · ' + id,
    label: 'Bàn Tay Vàng',
  },
  luck: { files: ['luck'], entries: [], script: null, label: 'Gói khí vận' },
};

function __modHash(s) {
  let h = 0x811c9dc5;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

function __stripFence(t) {
  const lines = String(t).replace(/\r\n?/g, '\n').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (lines.length >= 2 && /^\s*(`{3,}|~{3,})[\w-]*\s*$/.test(lines[0]) && /^\s*(`{3,}|~{3,})\s*$/.test(lines[lines.length - 1])) {
    lines.shift(); lines.pop();
  }
  return lines.join('\n');
}

/** AI answer -> { kind, id, files: { name: text }, errors: [] } */
function __parseAnswer(text) {
  const src = String(text || '').replace(/\r\n?/g, '\n');
  const errors = [];
  const heads = [...src.matchAll(/<<<\s*MOD\s*\|\s*(core|gf|luck)\s*\|\s*([^\n]*?)\s*>>>/g)];
  if (!heads.length) return { kind: null, id: '', files: {}, errors: ['Không thấy dòng <<<MOD|loại|id>>>. Hãy dán nguyên câu trả lời cuối của AI.'] };
  const last = heads[heads.length - 1];
  const kind = last[1];
  const id = last[2].replace(/^<|>$/g, '').trim();
  const files = {};
  const re = /<<<\s*FILE\s*:\s*([a-z-]+)\s*>>>\n?([\s\S]*?)<<<\s*END\s*:\s*\1\s*>>>/g;
  for (const m of src.slice(last.index).matchAll(re)) files[m[1]] = __stripFence(m[2]);
  const lay = __MOD_LAYOUT[kind];
  for (const f of lay.files) if (!files[f] || !files[f].trim()) errors.push('Thiếu khối <<<FILE:' + f + '>>> … <<<END:' + f + '>>>');
  if (kind !== 'luck') {
    if (!id) errors.push('Dòng MOD thiếu id.');
    else if (/[·/|\n]/.test(id) || id.length > 40 || id !== id.trim()) errors.push('id "' + id + '" không hợp lệ: 1–40 ký tự, không chứa "·", "/", "|".');
  }
  return { kind, id, files, errors };
}

function __entryData(name, content, posType, depth, order) {
  return {
    addMemo: true, matchPersonaDescription: false, matchCharacterDescription: false, matchCharacterPersonality: false,
    matchCharacterDepthPrompt: false, matchScenario: false, matchCreatorNotes: false, group: '', groupOverride: false,
    groupWeight: 100, caseSensitive: null, matchWholeWords: null, useGroupScoring: false, automationId: '',
    ignoreBudget: false, outletName: '', triggers: [], characterFilter: { isExclude: false, names: [], tags: [] },
    name, enabled: false,
    strategy: { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
    position: { type: posType, role: 'system', depth, order },
    content,
    probability: 100,
    recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
    effect: { sticky: null, cooldown: null, delay: null },
  };
}

/** AI answer -> { payload, selected, summary: [..], errors: [..] } (payload null when errors) */
function __packMod(text, now = Date.now()) {
  const a = __parseAnswer(text);
  if (a.errors.length) return { payload: null, selected: [], summary: [], errors: a.errors };
  const lay = __MOD_LAYOUT[a.kind];
  const parts = [];
  const summary = [];
  let id = a.id;
  if (a.kind === 'luck') {
    let obj;
    try { obj = JSON.parse(a.files.luck); } catch (e) { return { payload: null, selected: [], summary: [], errors: ['JSON gói khí vận không đọc được: ' + e.message] }; }
    if (!id && obj && typeof obj.Tên_gói === 'string') id = obj.Tên_gói.trim();
    parts.push({ id: 1, kind: 'luck', op: 'add', name: (obj && obj.Tên_gói) || id, data: obj });
    summary.push('Gói khí vận "' + ((obj && obj.Tên_gói) || id) + '": ' + ((obj && Array.isArray(obj.Từ_điều)) ? obj.Từ_điều.length : 0) + ' từ điều');
  } else {
    lay.entries.forEach(([file, nameOf, posType, depth, order]) => {
      const name = nameOf(id);
      parts.push({ id: parts.length + 1, kind: 'entry', op: 'add', name, data: __entryData(name, a.files[file], posType, depth, order) });
      summary.push('Entry "' + name + '" (' + a.files[file].length + ' ký tự)');
    });
    let code = a.files.script;
    if (!/function\s+registerDLExt\s*\(/.test(code)) code = __MOD_BOOT + code;
    const sname = lay.script(id);
    parts.push({ id: parts.length + 1, kind: 'script', op: 'add', name: sname, data: {
      type: 'script', enabled: true, name: sname, id: 'vm-' + __modHash(a.kind + '|' + id) + '-' + __modHash(id + '|script'),
      content: code, info: lay.label + ' tự tạo bằng Hướng dẫn tạo mod (bản Việt).',
      button: { enabled: false, buttons: [] }, data: {}, export_with: { data: true, button: true },
    } });
    summary.push('Script "' + sname + '" (' + code.length + ' ký tự)');
    if (!new RegExp("registerDLExt\\(\\s*['\"]" + a.kind + "['\"]").test(code)) summary.push('Cảnh báo: script không gọi registerDLExt(\'' + a.kind + '\', …).');
  }
  const work = {
    id: ('vm' + a.kind.slice(0, 1) + __modHash(a.kind + '|' + id) + __modHash(id)).replace(/[^a-z0-9]/g, '').slice(0, 20),
    title: lay.label + ' · ' + id + ' (tự tạo)',
    author: { id: 'local', name: 'Tự tạo' },
    version: Math.max(1, Math.floor(now / 1000)),
    wbMode: 'merge',
    bookName: null,
  };
  return { payload: { work, parts, images: {} }, selected: parts.map((p) => p.id), summary, errors: [] };
}

/** Part checks of the Workshop entry (shared/parts.js): returns error strings */
function __checkMod(pack) {
  const errs = [];
  for (const p of (pack && pack.payload && pack.payload.parts) || []) {
    try { m_shared_parts.normalizePart(p.kind, p.data); } catch (e) { errs.push((p.name || p.kind) + ': ' + ((e && e.message) || e)); }
  }
  return errs;
}

const __plain = (s) => String(s || '').split('`').join('');

function __openGuide(win, root) {
  let panel = root.querySelector('.dlg-panel');
  if (panel) { panel.style.display = 'flex'; return; }
  const G = __guideData();
  const doc = win.document;
  const el = (tag, attrs, ...kids) => {
    const n = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'text') n.textContent = v; else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v);
    }
    for (const c of kids) if (c != null) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    return n;
  };
  const style = el('style', { text: [
    '.dlg-panel{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;background:#f4efe3;color:#1d1b18;font:14px/1.6 system-ui,sans-serif}',
    '.dlg-hd{display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #1d1b1830;background:#ece5d3}',
    '.dlg-hd b{font-size:16px;flex:1}',
    '.dlg-x{border:1px solid #1d1b1855;background:#fff8;border-radius:6px;padding:4px 12px;cursor:pointer;font:inherit}',
    '.dlg-body{flex:1;overflow:auto;padding:14px 18px 40px;max-width:980px;margin:0 auto;width:100%;box-sizing:border-box}',
    '.dlg-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}',
    '.dlg-tabs button{border:1px solid #1f3c63;background:transparent;color:#1f3c63;border-radius:16px;padding:4px 14px;cursor:pointer;font:inherit}',
    '.dlg-tabs button[aria-pressed=true]{background:#1f3c63;color:#fff}',
    '.dlg-pre{white-space:pre-wrap;word-break:break-word}',
    '.dlg-box{border:1px solid #1d1b1826;border-radius:8px;background:#fffdf7;padding:10px 14px;margin:10px 0}',
    '.dlg-panel textarea{width:100%;box-sizing:border-box;min-height:90px;font:13px/1.5 ui-monospace,Consolas,monospace;border:1px solid #1d1b1840;border-radius:6px;padding:8px;background:#fff}',
    '.dlg-btns{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}',
    '.dlg-btns button{border:0;border-radius:6px;padding:7px 14px;cursor:pointer;font:600 13px system-ui,sans-serif;background:#1f3c63;color:#fff}',
    '.dlg-btns button.alt{background:#e6dfcd;color:#1d1b18}',
    '.dlg-btns button:disabled{opacity:.5;cursor:wait}',
    '.dlg-msg{white-space:pre-wrap;font-size:13px;padding:8px 10px;border-radius:6px;display:none}',
    '.dlg-msg.ok{display:block;background:#e2f1e8;color:#1e5b3c}',
    '.dlg-msg.bad{display:block;background:#f6dfdb;color:#8a2b22}',
    '.dlg-panel details{margin:8px 0}',
    '.dlg-panel summary{cursor:pointer;font-weight:600}',
    '.dlg-panel pre{white-space:pre-wrap;word-break:break-word;font:12px/1.5 ui-monospace,Consolas,monospace;background:#fff;border:1px solid #1d1b1826;border-radius:6px;padding:10px;max-height:420px;overflow:auto}',
    '@media (prefers-color-scheme:dark){.dlg-panel{background:#1b1a17;color:#ece6d8}.dlg-hd{background:#24221e}.dlg-box,.dlg-panel pre,.dlg-panel textarea{background:#26241f;color:#ece6d8}.dlg-tabs button{color:#9fc0ec;border-color:#9fc0ec}.dlg-tabs button[aria-pressed=true]{background:#9fc0ec;color:#1b1a17}.dlg-btns button.alt{background:#3a372f;color:#ece6d8}}',
  ].join('\n') });
  const body = el('div', { class: 'dlg-body' });
  panel = el('div', { class: 'dlg-panel', role: 'dialog', 'aria-label': G.title },
    style,
    el('div', { class: 'dlg-hd' }, el('b', { text: '📘 ' + G.title }), el('button', { class: 'dlg-x', type: 'button', text: 'Đóng' })),
    body);
  panel.querySelector('.dlg-x').addEventListener('click', () => { panel.style.display = 'none'; });
  body.append(
    el('p', { class: 'dlg-pre', text: __plain(G.intro) }),
    el('details', {}, el('summary', { text: 'Các bước' }), el('div', { class: 'dlg-pre', text: __plain(G.steps) })),
    el('p', { class: 'dlg-pre', style: 'font-size:13px;opacity:.8', text: '⚠ ' + G.safety }));
  const tabs = el('div', { class: 'dlg-tabs', role: 'tablist' });
  const pane = el('div', {});
  body.append(tabs, pane);
  const ideas = {};
  const answers = {};
  const copyText = async (text, ta) => {
    try { await win.navigator.clipboard.writeText(text); return true; } catch (_) {
      ta.value = text; ta.focus(); ta.select();
      try { return doc.execCommand('copy'); } catch (__) { return false; }
    }
  };
  const download = (name, obj) => {
    const url = win.URL.createObjectURL(new win.Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
    const a = doc.createElement('a'); a.href = url; a.download = name; doc.body.appendChild(a); a.click(); a.remove();
    win.setTimeout(() => win.URL.revokeObjectURL(url), 30000);
  };
  function show(key) {
    const t = G.topics.find((x) => x.key === key) || G.topics[0];
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === t.key));
    pane.replaceChildren();
    const promptOf = () => t.prompt.split('{{Y_TUONG}}').join((ideas[t.key] || '').trim() || t.placeholder);
    const idea = el('textarea', { rows: '4', placeholder: t.placeholder });
    idea.value = ideas[t.key] || '';
    const pre = el('pre', {});
    pre.textContent = promptOf();
    idea.addEventListener('input', () => { ideas[t.key] = idea.value; pre.textContent = promptOf(); });
    const copyMsg = el('div', { class: 'dlg-msg' });
    const copyBtn = el('button', { type: 'button', text: 'Sao chép prompt' });
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(promptOf(), idea);
      copyMsg.className = 'dlg-msg ' + (ok ? 'ok' : 'bad');
      copyMsg.textContent = ok ? 'Đã sao chép prompt. Dán vào AI rồi gửi.' : 'Không sao chép tự động được: prompt đã được đặt vào ô ý tưởng và bôi đen, hãy nhấn Ctrl+C.';
    });
    const ans = el('textarea', { rows: '8', placeholder: 'Dán nguyên câu trả lời cuối của AI vào đây (gồm các dòng <<<MOD|…>>>, <<<FILE:…>>>, <<<END:…>>>).' });
    ans.value = answers[t.key] || '';
    ans.addEventListener('input', () => { answers[t.key] = ans.value; });
    const msg = el('div', { class: 'dlg-msg' });
    const say = (ok, text) => { msg.className = 'dlg-msg ' + (ok ? 'ok' : 'bad'); msg.textContent = text; };
    const checkBtn = el('button', { type: 'button', class: 'alt', text: 'Kiểm tra' });
    const installBtn = el('button', { type: 'button', text: 'Cài vào thẻ' });
    const dlBtn = el('button', { type: 'button', class: 'alt', text: 'Tải gói .json' });
    const build = () => {
      const pack = __packMod(ans.value);
      if (!pack.errors.length && pack.payload) {
        if (pack.payload.parts[0] && __parseAnswer(ans.value).kind !== t.key) pack.summary.push('Lưu ý: câu trả lời là loại "' + __MOD_LAYOUT[__parseAnswer(ans.value).kind].label + '", không phải tab đang mở.');
        pack.errors = __checkMod(pack);
      }
      return pack;
    };
    checkBtn.addEventListener('click', () => {
      const pack = build();
      if (pack.errors.length) say(false, 'Chưa cài được:\n- ' + pack.errors.join('\n- '));
      else say(true, 'Đọc được:\n- ' + pack.summary.join('\n- ') + '\nBấm "Cài vào thẻ" để cài.');
    });
    installBtn.addEventListener('click', async () => {
      const pack = build();
      if (pack.errors.length) { say(false, 'Chưa cài được:\n- ' + pack.errors.join('\n- ')); return; }
      if (typeof win.__dlWsInstallFile !== 'function') { say(false, 'Xưởng chưa sẵn sàng, thử lại sau.'); return; }
      installBtn.disabled = true;
      say(true, 'Đang cài… (xác nhận trong hộp thoại của thẻ)');
      try {
        const r = await win.__dlWsInstallFile({ payload: pack.payload, selected: pack.selected });
        const failed = (r && r.failed) || [];
        const probs = (r && r.problems) || [];
        say(!failed.length, 'Đã cài ' + ((r && r.applied) || 0) + ' mục' + (r && r.skipped ? ', bỏ qua ' + r.skipped : '')
          + (failed.length ? '\nLỗi: ' + failed.map((x) => x.name + ' (' + x.reason + ')').join('; ') : '')
          + (probs.length ? '\nLưu ý: ' + probs.join('; ') : '')
          + '\nMở chat mới và chọn mod ở trang mở đầu để chơi thử. Gỡ trong Bản ghi nhập.');
      } catch (e) {
        say(false, (e && e.message) || String(e));
      } finally {
        installBtn.disabled = false;
      }
    });
    dlBtn.addEventListener('click', () => {
      const pack = build();
      if (pack.errors.length) { say(false, 'Chưa đóng gói được:\n- ' + pack.errors.join('\n- ')); return; }
      const name = 'dl-mod-' + pack.payload.work.id + '.json';
      download(name, { savedAt: new Date().toISOString(), selected: pack.selected, payload: pack.payload });
      say(true, 'Đã lưu ' + name + '. Cài lại bằng "📂 Cài gói từ file".');
    });
    pane.append(
      el('p', { style: 'font-weight:600', text: t.lead }),
      el('div', { class: 'dlg-box' }, el('div', { style: 'font-weight:600', text: 'Cách hoạt động' }), el('div', { class: 'dlg-pre', text: __plain(t.how) })),
      el('div', { class: 'dlg-box' },
        el('div', { style: 'font-weight:600', text: '1. Ý tưởng và phong cách của bạn' }), idea,
        el('div', { class: 'dlg-btns' }, copyBtn), copyMsg,
        el('details', {}, el('summary', { text: 'Xem prompt sẽ gửi cho AI' }), pre),
        el('details', {}, el('summary', { text: 'Mẫu tối thiểu (để đối chiếu)' }), el('pre', { text: t.sample }))),
      el('div', { class: 'dlg-box' },
        el('div', { style: 'font-weight:600', text: '2. Câu trả lời của AI' }), ans,
        el('div', { class: 'dlg-btns' }, checkBtn, installBtn, dlBtn), msg));
  }
  for (const t of G.topics) {
    const b = el('button', { type: 'button', role: 'tab', text: t.label });
    b.dataset.k = t.key;
    b.addEventListener('click', () => show(t.key));
    tabs.appendChild(b);
  }
  show(G.topics[0].key);
  root.querySelector('.ov').appendChild(panel);
}

function createOverlay(win, { siteOrigin, onClose }) {
  const doc = win.document;
  const host = doc.createElement('div');
  host.setAttribute('data-dl-workshop', '');
  // 别的脚本的悬浮窗会把 z-index 开到接近上限；放进浏览器的顶层（popover）才稳稳盖在最上面，老浏览器退回最大 z-index
  const topLayer = typeof host.showPopover === 'function';
  host.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;z-index:2147483647';
  if (topLayer) host.popover = 'manual';
  // 显示/隐藏一律写在行内：下面 Shadow DOM 里的 :host{all:initial} 会盖掉浏览器给「收起的 popover」的 display:none，
  // 只靠 hidePopover 的话外壳收起后还是一层看不见的全屏层，挡住酒馆所有点击（看起来像卡死）
  const setDisplay = value => host.style.setProperty('display', value, 'important');
  setDisplay('none');
  const reveal = () => {
    setDisplay('block');
    if (topLayer && !host.matches(':popover-open')) host.showPopover();
  };
  const conceal = () => {
    if (topLayer && host.matches(':popover-open')) host.hidePopover();
    setDisplay('none');
  };
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>${CSS}</style>
    <div class="ov" role="dialog" aria-modal="true" aria-label="Xưởng sáng tạo Đấu La">
      <div class="boot"><div class="core">
        <div class="ring"><i></i><i></i><i></i><i></i><b></b></div>
        <span class="tag">Xưởng sáng tạo Đấu La</span><p class="caret">Đang mở sổ tay</p><div class="bar"><span></span></div></div></div>
      <div class="local"></div>
      <button class="x" type="button" aria-label="Đóng Xưởng sáng tạo">×</button>
      <button class="dumpbtn" type="button" aria-pressed="false" title="Bật rồi bấm Nhập ở một tác phẩm: lưu gói về máy, không ghi gì vào thẻ" style="position:absolute;right:18px;bottom:18px;z-index:5;padding:9px 16px;border-radius:6px;border:1px solid rgba(255,255,255,.35);color:#fff;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)"></button><button class="filebtn" type="button" title="Chọn file gói .json (đã tải về / đã Việt hoá) để cài vào thẻ; gỡ trong Bản ghi nhập" style="position:absolute;right:18px;bottom:66px;z-index:5;padding:9px 16px;border-radius:6px;border:1px solid rgba(255,255,255,.35);background:rgba(30,45,80,.9);color:#fff;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)">📂 Cài gói từ file</button><input class="filein" type="file" accept=".json,application/json" style="display:none"><div class="filemsg" style="position:absolute;right:18px;bottom:162px;z-index:5;max-width:min(420px,80vw);padding:8px 12px;border-radius:6px;background:rgba(20,20,20,.88);color:#fff;font:13px/1.45 system-ui,sans-serif;white-space:pre-wrap;display:none"></div><button class="guidebtn" type="button" title="Hướng dẫn và prompt AI để tự tạo hạt nhân tự sự, Bàn Tay Vàng, gói khí vận cho thẻ Việt" style="position:absolute;right:18px;bottom:114px;z-index:5;padding:9px 16px;border-radius:6px;border:1px solid rgba(255,255,255,.35);background:rgba(30,45,80,.9);color:#fff;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)">📘 Hướng dẫn tạo mod</button>
    </div>`;
  doc.body.appendChild(host);
  const ov = root.querySelector('.ov');
  const local = root.querySelector('.local');
  let frame = null;
  let shown = false;
  let pending = null;
  let loadCount = 0;
  let reloadGuard = null;

  const close = () => {
    if (!shown) return;
    win.__dlWsDump = false;
    if (typeof __dumpPaint === 'function') __dumpPaint();
    clearTimeout(reloadGuard);
    if (pending) pending.finish(false);
    shown = false;
    ov.classList.remove('on');
    setTimeout(() => {
      if (!shown) conceal();
    }, 300);
    onClose?.();
  };
  root.querySelector('.x').addEventListener('click', close);
  const __dumpBtn = root.querySelector('.dumpbtn');
  function __dumpPaint() {
    const on = Boolean(win.__dlWsDump);
    __dumpBtn.textContent = on ? '⇩ Tải gói về máy: BẬT' : '⇩ Tải gói về máy: tắt';
    __dumpBtn.setAttribute('aria-pressed', String(on));
    __dumpBtn.style.background = on ? '#b8860b' : 'rgba(30,45,80,.9)';
  }
  __dumpBtn.addEventListener('click', () => { win.__dlWsDump = !win.__dlWsDump; __dumpPaint(); });
  __dumpPaint();
  const __fileBtn = root.querySelector('.filebtn');
  const __fileIn = root.querySelector('.filein');
  const __fileMsg = root.querySelector('.filemsg');
  let __fileTimer = 0;
  const __fileSay = (text, bad) => {
    __fileMsg.textContent = text;
    __fileMsg.style.background = bad ? 'rgba(140,30,30,.92)' : 'rgba(20,20,20,.88)';
    __fileMsg.style.display = 'block';
    clearTimeout(__fileTimer);
    __fileTimer = setTimeout(() => { __fileMsg.style.display = 'none'; }, 15000);
  };
  __fileBtn.addEventListener('click', () => { __fileIn.value = ''; __fileIn.click(); });
  __fileIn.addEventListener('change', async () => {
    const f = __fileIn.files && __fileIn.files[0];
    if (!f) return;
    let obj;
    try {
      obj = JSON.parse(await f.text());
    } catch {
      __fileSay('Không đọc được ' + f.name + ': không phải JSON.', true);
      return;
    }
    if (typeof win.__dlWsInstallFile !== 'function') { __fileSay('Xưởng chưa sẵn sàng, thử lại sau.', true); return; }
    __fileBtn.disabled = true;
    __fileSay('Đang cài ' + f.name + '…');
    try {
      const r = await win.__dlWsInstallFile(obj);
      const failed = (r && r.failed) || [];
      const probs = (r && r.problems) || [];
      __fileSay('Đã cài ' + ((r && r.applied) || 0) + ' mục' + (r && r.skipped ? ', bỏ qua ' + r.skipped : '')
        + (failed.length ? '\nLỗi: ' + failed.map(x => x.name + ' (' + x.reason + ')').join('; ') : '')
        + (probs.length ? '\nLưu ý: ' + probs.join('; ') : '') + '\nGỡ trong Bản ghi nhập.', failed.length > 0);
    } catch (err) {
      __fileSay((err && err.message) || String(err), (err && err.code) !== 'cancelled');
    } finally {
      __fileBtn.disabled = false;
    }
  });
  root.querySelector('.guidebtn').addEventListener('click', () => __openGuide(win, root));
  const onKey = e => {
    if (!shown || e.key !== 'Escape') return;
    e.stopPropagation();
    if (pending) pending.finish(false);
    else close();
  };
  doc.addEventListener('keydown', onKey, true);

  // TauriTavern Android 系统返回键钩子：浮层打开时先关确认框、再收起工坊浮层，防止直接退出应用
  const prevBack = typeof win.__TAURITAVERN_HANDLE_BACK__ === 'function' ? win.__TAURITAVERN_HANDLE_BACK__ : null;
  const handleBack = (...args) => {
    if (shown) {
      if (pending) pending.finish(false);
      else close();
      return true;
    }
    return prevBack ? prevBack.apply(win, args) : false;
  };
  try {
    win.__TAURITAVERN_HANDLE_BACK__ = handleBack;
  } catch {
    // 宿主不允许挂载时忽略
  }

  return {
    get open() {
      return shown;
    },
    frameWindow: () => frame?.contentWindow ?? null,
    /** 显示浮层；给了 url 就（重新）加载网站，不给就接着用已经开着的 */
    show(url) {
      if (url) {
        clearTimeout(reloadGuard);
        loadCount = 0;
        frame?.remove();
        ov.classList.remove('live', 'offline', 'force-x');
        frame = doc.createElement('iframe');
        frame.title = 'Xưởng sáng tạo';
        frame.referrerPolicy = 'no-referrer';
        frame.allow = 'clipboard-write';
        // 不给 allow-top-navigation：网站不能把酒馆页面跳走；Discord 登录在新标签页里做，新标签页不能带着沙箱限制，所以要 allow-popups-to-escape-sandbox
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
        // 外层无条件兜底关闭：iframe 加载报错或二次重载（如跳转错误页/存储隔离丢 embed 态）未能重新握手时，立即显露外层 × 防止移动端困死
        frame.addEventListener?.('error', () => ov.classList.add('force-x'));
        frame.addEventListener?.('load', () => {
          loadCount += 1;
          if (loadCount > 1 && ov.classList.contains('live')) {
            clearTimeout(reloadGuard);
            ov.classList.add('force-x');
            reloadGuard = setTimeout(() => {
              if (shown) ov.classList.add('force-x');
            }, 3000);
          }
        });
        frame.src = url;
        ov.insertBefore(frame, ov.firstChild);
      }
      reveal();
      shown = true;
      requestAnimationFrame(() => ov.classList.add('on'));
    },
    close,
    /** 网站发来了第一个请求：说明加载好了 */
    connected() {
      clearTimeout(reloadGuard);
      ov.classList.remove('offline', 'force-x');
      ov.classList.add('live');
    },
    /** 显隐外层兜底关闭钮 */
    showEscapeClose(on = true) {
      ov.classList.toggle('force-x', Boolean(on));
    },
    get isLive() {
      return ov.classList.contains('live');
    },
    /** 连不上网站时的本地面板：只有导入记录和卸载。message：上一步的结果 { text, tone: '' | 'warn' | 'danger' } */
    showOffline({ items, onUninstall, onRetry, message = null }) {
      ov.classList.remove('live');
      ov.classList.add('offline');
      const list = items.length
        ? items
            .map(
              (r, n) => `<div class="rec" style="--i:${n}"><div><h4>${esc(r.title)}<small>v${esc(r.version)}</small></h4>
              <p>${r.author ? `${esc(r.author)} · ` : ''}Cài trên «${esc(r.character)}」· ${esc(fmtTime(r.importedAt))} · ${esc(r.parts)} mục</p></div>
              <button class="btn danger" type="button" data-un="${esc(r.workId)}" data-char="${esc(r.charId ?? '')}">Gỡ</button></div>`,
            )
            .join('')
        : '<p class="empty">Chưa nhập tác phẩm nào.</p>';
      local.innerHTML = `<div class="sheet"><span class="tag">Ngoại tuyến · ${esc(siteOrigin.replace(/^https?:\/\//, ''))}</span>
        <h2>Không kết nối được website Xưởng sáng tạo</h2>
        <p class="lead">Có thể do mạng, hoặc website đang bảo trì. Duyệt và nhập phải đợi kết nối được; các tác phẩm đã nhập có thể gỡ ngay tại đây.</p>
        <div class="row"><button class="btn primary" type="button" data-retry>Kết nối lại</button><button class="btn" type="button" data-close>Đóng</button></div>
        ${message ? `<p class="note ${esc(message.tone)}" style="margin-bottom:18px">${esc(message.text)}</p>` : ''}
        <span class="tag dim">Bản ghi nhập cục bộ</span><div class="recs">${list}</div></div>`;
      local.onclick = async e => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.matches('[data-retry]')) onRetry();
        else if (t.matches('[data-close]')) close();
        else if (t.dataset.un) {
          t.disabled = true;
          try {
            await onUninstall(t.dataset.un, t.dataset.char || undefined);
          } finally {
            t.disabled = false;
          }
        }
      };
    },
    /** 入口自己的确认框。返回玩家是否确认 */
    confirm(spec) {
      if (pending) pending.finish(false);
      if (!shown) this.show();
      const layer = doc.createElement('div');
      layer.className = 'layer';
      layer.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true">${spec.type === 'import' ? importBody(spec) : spec.type === 'batch' ? batchBody(spec) : uninstallBody(spec)}</div>`;
      ov.appendChild(layer);
      const yes = layer.querySelector('[data-yes]');
      const no = layer.querySelector('[data-no]');
      yes.style.setProperty('--arm', `${ARM_MS}ms`);
      no.focus();
      // 刚弹出时按钮先锁一下，免得在网页上连点时误点到「确认」
      const armTimer = setTimeout(() => (yes.disabled = false), ARM_MS);
      return new Promise(resolve => {
        const finish = ok => {
          clearTimeout(armTimer);
          pending = null;
          layer.remove();
          resolve(ok);
        };
        pending = { finish };
        yes.addEventListener('click', () => finish(true));
        no.addEventListener('click', () => finish(false));
      });
    },
    destroy() {
      clearTimeout(reloadGuard);
      shown = false;
      if (pending) pending.finish(false);
      conceal();
      doc.removeEventListener('keydown', onKey, true);
      try {
        if (win.__TAURITAVERN_HANDLE_BACK__ === handleBack) {
          if (prevBack) win.__TAURITAVERN_HANDLE_BACK__ = prevBack;
          else delete win.__TAURITAVERN_HANDLE_BACK__;
        }
      } catch {
        // 宿主窗口已关闭
      }
      host.remove();
    },
  };
}
return { esc, createOverlay };
})();

// entry/src/bridge.js
const m_entry_src_bridge = (() => {
// 和网站（浮层 iframe 里的创意工坊）通信：只认这个 iframe 发来的、只认工坊的域名、只接受登记过的几种请求。
// 写酒馆的请求（导入、卸载）由 core 先弹入口自己的确认框，网站没法让它直接写（ADR 0001）。

function createBridge({ win, siteOrigin, frameWindow, handlers }) {
  const onMessage = async e => {
    const w = frameWindow();
    if (!w || e.source !== w || e.origin !== siteOrigin) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.cygf !== 1 || typeof d.action !== 'string' || !Number.isSafeInteger(d.id)) return;
    const reply = msg => {
      try {
        w.postMessage({ cygf: 1, re: d.id, ...msg }, siteOrigin);
      } catch (err) {
        console.warn('[Xưởng sáng tạo Đấu La] Phản hồi cho website thất bại', err);
      }
    };
    // 进度走「事件」消息：不认识它的旧网页会直接忽略，不会当成请求结束
    const progress = stage => {
      try {
        w.postMessage({ cygf: 1, event: 'progress', data: { re: d.id, stage } }, siteOrigin);
      } catch {
        // 网页已经关了
      }
    };
    const handler = Object.prototype.hasOwnProperty.call(handlers, d.action) ? handlers[d.action] : null;
    if (!handler) {
      reply({ ok: false, error: `Cổng vào không nhận ra yêu cầu này: ${d.action}`, code: 'unknown-action' });
      return;
    }
    try {
      reply({ ok: true, result: (await handler(d.payload ?? {}, progress)) ?? null });
    } catch (err) {
      reply({ ok: false, error: err?.message || String(err), code: err?.code || 'error' });
    }
  };
  win.addEventListener('message', onMessage);
  return { destroy: () => win.removeEventListener('message', onMessage) };
}
return { createBridge };
})();

// entry/src/main.js
const m_entry_src_main = (() => {
// 「斗罗创意工坊」卡内入口：酒馆助手加载这个脚本时启动，重新加载时先拆掉上一份。
// 打开的地方：输入框上方的「创意工坊」按钮，以及开局页（封面菜单、建档顶栏、读取存档里的发布/卸载）——
// 开局脚本通过 window.DLWorkshop.open(选项) 叫这里。
// 网站的请求只认工坊域名，写酒馆前一律由入口自己弹框确认。
// 打开卡时匿名查一次导入过的作品有没有新版本（一天最多一次，不带登录信息）。

const { createBridge } = m_entry_src_bridge;
const { createCore } = m_entry_src_core;
const { EntryError, createTavern, eventBinder, resolveHostWindow } = m_entry_src_host;
const { createSaveStore } = m_entry_src_saves;
const { readState, touchLastCheck } = m_entry_src_store;
const { createOverlay } = m_entry_src_ui;
const SITE = "https://douluo.730107129.xyz";
const GLOBAL_KEY = '__DL_WORKSHOP__';
const BUTTON = 'Xưởng sáng tạo';
function __dumpPayload(win, p, toast) {
  const pl = p && p.payload ? p.payload : p;
  const w = (pl && pl.work) || {};
  const bad = '/:*?"<>|' + String.fromCharCode(92);
  const base = Array.from(String(w.title || w.id || 'goi')).map((c) => (bad.includes(c) || c.trim() === '' ? '_' : c)).join('').slice(0, 60);
  const file = 'dl-workshop-' + String(w.id || 'x') + '-v' + String(w.version || 0) + '-' + base + '.json';
  const body = JSON.stringify({ savedAt: new Date().toISOString(), selected: (p && p.selected) || null, payload: pl }, null, 1);
  const doc = win.document;
  const url = win.URL.createObjectURL(new win.Blob([body], { type: 'application/json' }));
  const a = doc.createElement('a');
  a.href = url;
  a.download = file;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  win.setTimeout(() => win.URL.revokeObjectURL(url), 30000);
  const n = Array.isArray(pl && pl.parts) ? pl.parts.length : 0;
  toast('success', 'Đã lưu ' + file + ' (' + n + ' phần). Không ghi gì vào thẻ.');
  return { applied: 0, skipped: n, failed: [], problems: ['Chế độ tải gói: đã lưu gói về máy (' + file + '), không ghi gì vào thẻ'] };
}
const LINK_TIMEOUT = 15_000;
const CHECK_EVERY = 20 * 3_600_000;
const WORK_ID = /^[a-z0-9]{6,20}$/;
const REPAIR_NAG = 'dl-workshop-repair-nag';
const NAG_EVERY = 3 * 24 * 3_600_000;

function hostOrigin(win) {
  const raw = String(win?.location?.origin ?? '').trim();
  if (raw && raw !== 'null') return raw;
  const href = String(win?.location?.href ?? '').trim();
  const m = /^(https?|tauri|app):\/\/([^/?#]+)/i.exec(href);
  return m ? `${m[1].toLowerCase()}://${m[2].toLowerCase()}` : raw;
}

function isDelegateOpenHost(win) {
  try {
    return Boolean(win?.__TAURITAVERN_MOBILE_WINDOW_OPEN_COMPAT__ || win?.__TAURITAVERN_HOST__?.kind === 'mobile');
  } catch {
    return false;
  }
}

/** 校验并解析移动端委托打开的工坊登录地址：兼容 { path } 与 { url }，严格限定工坊自身 origin 与 /auth/ 路径 */
function resolveAuthUrl(payload, site = SITE) {
  const rawUrl = String(payload?.path ?? payload?.url ?? '').trim();
  if (!rawUrl) throw new EntryError('缺少登录地址', 'bad-url');
  let siteUrl;
  let resolved;
  try {
    siteUrl = new URL(site);
    resolved = new URL(rawUrl, siteUrl.origin);
  } catch {
    throw new EntryError('登录地址格式不对', 'bad-url');
  }
  if (resolved.origin !== siteUrl.origin || resolved.username || resolved.password || !resolved.pathname.startsWith('/auth/')) {
    throw new EntryError('只允许打开创意工坊自己的登录地址', 'forbidden-url');
  }
  return resolved.href;
}

function createEntry(scriptWindow) {
  const tv = createTavern(scriptWindow);
  const siteOrigin = new URL(SITE).origin;
  const events = eventBinder(tv.api);
  let overlay = null;
  let bridge = null;
  let watchdog = null;
  let checkTimer = null;
  // 开局页“发布到创意工坊”带来的存档：网站的发布页来取一次就清掉
  let pendingSave = null;

  const toast = (type, text, options = {}) => {
    try {
      tv.win.toastr?.[type]?.(text, 'Xưởng sáng tạo Đấu La', { escapeHtml: true, ...options });
    } catch {
      // 没有 toastr 就算了
    }
  };

  let storage = null;
  try {
    storage = tv.win.localStorage;
  } catch {
    // 存储被禁用时只用全局变量
  }
  // 存档也在酒馆设置里：写完马上存一次，别等酒馆的延时保存
  const saves = createSaveStore({
    getGlobal: () => tv.getGlobal(),
    updateGlobal: async fn => {
      const out = await tv.updateGlobal(fn);
      await tv.saveSettings();
      return out;
    },
    storage,
  });

  // 装卸完让卡里别的脚本重新读：头像库重叠、气运池重建、开局页重画，并广播变更事件给扩展主机清理/刷新
  const changed = kinds => {
    if (kinds.has('avatar')) {
      try {
        tv.win.DLAvatarsRebuild?.();
      } catch (err) {
        console.warn('[Xưởng sáng tạo Đấu La] Chưa dựng lại được thư viện avatar', err);
      }
    }
    if (kinds.has('luck')) {
      try {
        tv.win.DLLuckRebuild?.();
      } catch (err) {
        console.warn('[斗罗创意工坊] 气运池没能重建', err);
      }
    }
    if (kinds.has('soul')) {
      try {
        tv.win.DLSoulRebuild?.();
      } catch (err) {
        console.warn('[斗罗创意工坊] 武魂池没能重建', err);
      }
      try {
        const Ev = tv.win.CustomEvent || CustomEvent;
        tv.win.dispatchEvent(new Ev('dl-soul-changed'));
      } catch (err) {
        console.warn('[斗罗创意工坊] 武魂变更事件广播失败', err);
      }
    }
    if (kinds.has('save') || kinds.has('luck') || kinds.has('soul') || kinds.has('entry') || kinds.has('script')) {
      try {
        tv.win.DLOpening?.refresh?.();
      } catch (err) {
        console.warn('[Xưởng sáng tạo Đấu La] Chưa làm mới được trang mở đầu', err);
      }
    }
    try {
      const Ev = tv.win.CustomEvent || CustomEvent;
      tv.win.dispatchEvent(new Ev('dl-workshop-changed', { detail: { kinds: [...kinds] } }));
    } catch (err) {
      console.warn('[斗罗创意工坊] 广播变更事件失败', err);
    }
  };

  const core = createCore({ tv, confirm: spec => ensureOverlay().confirm(spec), saves, changed });
  tv.win.__dlWsInstallFile = (obj) => core.importLocal(obj);

  const urlFor = path => {
    const u = new URL(path || '/', SITE);
    u.searchParams.set('embed', '1');
    const st = hostOrigin(tv.win);
    if (st) u.searchParams.set('st', st);
    return u.href;
  };

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = createOverlay(tv.win, {
      siteOrigin,
      onClose: () => {
        clearTimeout(watchdog);
        core.onOverlayClose?.();
      },
    });
    bridge = createBridge({
      win: tv.win,
      siteOrigin,
      frameWindow: () => overlay.frameWindow(),
      handlers: {
        hello: async () => {
          clearTimeout(watchdog);
          overlay.connected();
          return { ...(await core.hello()), delegateOpen: isDelegateOpenHost(tv.win) };
        },
        openAuth: payload => {
          const href = resolveAuthUrl(payload, SITE);
          tv.win.open?.(href, '_blank', 'noopener');
          return { opened: true, url: href };
        },
        preflight: p => core.preflight(p),
        import: (p, progress) => (tv.win.__dlWsDump ? __dumpPayload(tv.win, p, toast) : core.importWork(p, progress)),
        importMany: (p, progress) => core.importMany(p, progress),
        records: () => core.records(),
        recordsHealth: () => core.recordsHealth(),
        uninstall: (p, progress) => core.uninstall(p, progress),
        // 发布页取开局页带来的存档（只给一次）
        pendingSave: () => {
          const out = pendingSave;
          pendingSave = null;
          return out;
        },
        close: () => {
          overlay.close();
          return null;
        },
      },
    });
    return overlay;
  }

  // 浮层在浏览器顶层，酒馆的 toastr 会被它盖住，所以本地面板的结果直接写在面板里
  function offline(message = null) {
    overlay.showOffline({
      items: core.records().items,
      message,
      onRetry: () => open('/', true),
      onUninstall: async (workId, charId) => {
        let next = null;
        try {
          const out = await core.uninstall({ workId, ...(charId ? { charId } : {}) });
          next = out.problems.length ? { tone: 'warn', text: `Đã gỡ, có ${out.problems.length} chỗ cần lưu ý: ${out.problems.join('；')}` } : { tone: '', text: 'Đã gỡ.' };
        } catch (err) {
          if (err?.code !== 'cancelled') next = { tone: 'danger', text: err?.message || String(err) };
        }
        if (overlay.open && !overlay.isLive) offline(next);
      },
    });
  }

  function open(path, reload = false) {
    if (tv.missing.length) {
      toast('error', `Tavern Helper thiếu giao diện (${tv.missing.join('、')}), hãy cập nhật Tavern Helper lên 4.11 trở lên`);
      return false;
    }
    const o = ensureOverlay();
    const fresh = reload || Boolean(path) || !o.frameWindow() || !o.isLive;
    o.show(fresh ? urlFor(path) : undefined);
    if (fresh) {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        if (o.open && !o.isLive) offline();
      }, LINK_TIMEOUT);
    }
    return true;
  }

  /** 开局页的入口。opts：{} 逛工坊 / { publishSave: 导出的存档 } 去发布 / { manage: 作品 id } 去导入记录里管理 */
  function openFromCard(opts = {}) {
    if (opts && opts.publishSave && typeof opts.publishSave === 'object') {
      pendingSave = JSON.parse(JSON.stringify(opts.publishSave));
      return open('/publish?from=card-save');
    }
    if (opts && WORK_ID.test(String(opts.manage ?? ''))) return open(`/me?tab=imports&work=${opts.manage}`);
    return open('/');
  }

  async function checkUpdates() {
    const state = readState(tv);
    const pairs = [...new Set(state.records.filter(r => WORK_ID.test(r.workId)).map(r => `${r.workId}.${r.version}`))].slice(0, 100);
    if (!pairs.length || Date.now() - state.lastCheck < CHECK_EVERY) return;
    touchLastCheck(tv, Date.now());
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const tid = ac ? setTimeout(() => { try { ac.abort(); } catch {} }, LINK_TIMEOUT) : 0;
    let res;
    try {
      res = await fetch(`${SITE}/api/updates/check?w=${encodeURIComponent(pairs.join(','))}`, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        ...(ac ? { signal: ac.signal } : {}),
      });
      if (!res.ok) return;
      const items = ((await res.json())?.items ?? []).filter(x => x?.status === 'update');
      if (!items.length) return;
      const text = items.length === 1 ? `《${String(items[0].title ?? '').slice(0, 40)}» đã có phiên bản mới v${Number(items[0].latest) || ''}` : `Bạn đã nhập ${items.length} tác phẩm có phiên bản mới`;
      toast('info', `${text}. Bấm vào đây để xem thử`, { timeOut: 15_000, extendedTimeOut: 5_000, onclick: () => open('/me?tab=imports') });
    } finally {
      if (tid) clearTimeout(tid);
    }
  }

  // 换了新版卡以后：当前角色上的作品被新卡盖掉了（或者装它们的旧角色已经删了），提醒去一键重装。
  // 同一批作品三天内只提醒一次，免得不想重装的人每次打开都被打扰
  async function checkRepair() {
    const r = await core.recordsHealth();
    if (!r.character?.isTarget) return;
    const hereIds = new Set(r.items.filter(x => x.here).map(x => x.workId));
    const need = new Set(r.items.filter(x => (x.here && x.health?.stale) || (x.orphan && !hereIds.has(x.workId))).map(x => x.workId));
    if (!need.size) return;
    const sig = [...need].sort().join(',');
    try {
      const last = JSON.parse(storage?.getItem(REPAIR_NAG) || 'null');
      if (last && last.sig === sig && Date.now() - last.at < NAG_EVERY) return;
      storage?.setItem(REPAIR_NAG, JSON.stringify({ sig, at: Date.now() }));
    } catch {
      // 存不了就每次都提醒
    }
    toast('warning', `卡更新以后，你装过的 ${need.size} 个创意工坊作品不在了。点这里一键重装`, {
      timeOut: 20_000,
      extendedTimeOut: 8_000,
      onclick: () => open('/me?tab=imports&repair=1'),
    });
  }

  events.on(tv.api('getButtonEvent')?.(BUTTON), () => open());
  checkTimer = setTimeout(async () => {
    await checkRepair().catch(err => console.warn('[斗罗创意工坊] 检查失效作品失败', err));
    await checkUpdates().catch(err => console.warn('[Xưởng sáng tạo Đấu La] Kiểm tra cập nhật thất bại', err));
  }, 5_000);

  return {
    open,
    openFromCard,
    destroy() {
      clearTimeout(watchdog);
      clearTimeout(checkTimer);
      events.stopAll();
      bridge?.destroy();
      overlay?.destroy();
    },
  };
}

function startEntry(scriptWindow) {
  const hostWin = resolveHostWindow(scriptWindow);
  try {
    hostWin[GLOBAL_KEY]?.destroy?.();
  } catch {
    // 上一份已经拆掉了
  }
  const entry = createEntry(scriptWindow);
  const handle = { destroy: () => entry.destroy(), open: path => entry.open(path) };
  // 给开局脚本用的门：只开浮层，不给它直接写酒馆的口子
  const door = Object.freeze({ open: opts => entry.openFromCard(opts), version: 1 });
  hostWin[GLOBAL_KEY] = handle;
  hostWin.DLWorkshop = door;
  try {
    hostWin.DLOpening?.refresh?.();
  } catch {
    // 开局页还没挂上
  }
  const stop = () => {
    entry.destroy();
    try {
      if (hostWin[GLOBAL_KEY] === handle) delete hostWin[GLOBAL_KEY];
      if (hostWin.DLWorkshop === door) delete hostWin.DLWorkshop;
    } catch {
      // 宿主窗口已经关了
    }
  };
  scriptWindow.addEventListener('pagehide', stop, { once: true });
  scriptWindow.addEventListener('unload', stop, { once: true });
  return entry;
}
return { resolveAuthUrl, startEntry };
})();

try {
  m_entry_src_main.startEntry(window);
} catch (error) {
  console.error('[Xưởng sáng tạo Đấu La] Khởi động thất bại', error);
}
})();
// 斗罗远程正文结束
