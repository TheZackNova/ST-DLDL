// 斗罗远程正文 workshop.js 3.5.5
// 斗罗创意工坊卡内入口：由 创意工坊/site/entry/build.mjs 生成，源码在 entry/src、shared 和 变量系统/源码/开局/存档.js，别手改。连接 https://douluo.730107129.xyz
(() => {
'use strict';
// shared/douluo.js
const m_shared_douluo = (() => {
// 斗罗这张卡特有的规则：条目怎么分区、哪些原版部件只许替换、哪些脚本动了要醒目提示、内置扩展与气运词条名单。
// 服务器、网页、卡内入口共用这一份（术语见 创意工坊/CONTEXT.md）。

/** 卡内入口脚本的名字：作品不能替换、停用它，也不能新添同名脚本 */
const ENTRY_SCRIPT = 'Xưởng sáng tạo Đấu La';

/** 动了这些核心底座脚本，卡的变量、开局、楼层、状态栏、小手机或剧情窗口可能整个坏掉：导入确认里醒目提示 */
const CORE_SCRIPTS = ['mvu', 'Đấu La ZOD', 'Mở đầu Đấu La', 'Cửa sổ cốt truyện Đấu La', 'Tầng Đấu La', 'Thanh trạng thái Đấu La', 'Điện thoại Đấu La'];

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
return { ENTRY_SCRIPT, CORE_SCRIPTS, BUILTIN_CORES, NO_CORE, RESERVED_CORE_NAMES, BUILTIN_GFS, NO_GF, RESERVED_GF_NAMES, BUILTIN_GF_KEYS, BUILTIN_LUCK_LIST, BUILTIN_LUCK_NAMES, LUCK_FORMAT, LUCK_TIERS, LUCK_BAD_TIERS, LUCK_CATEGORIES, LUCK_TARGETS, LUCK_DEADLINE_TYPES, SOUL_FORMAT, SOUL_FORMAT_CN, SOUL_FORMS, SOUL_QUALITIES, SOUL_SCHOOLS, SOUL_THEMES, SOUL_PRESET_ATTRS, SOUL_PRESET_TAGS, EXT_ID_RE, parseCoreEntryName, parseGfEntryName, isManagedExtEntry, CATEGORIES, categorize, replaceOnly, isCoreScript, isEntryScript, BOOK_STAMP, isBookStamp, avatarKey, SAVE_FORMAT, SAVE_DRAFT_MAX, checkDraft, PART_TITLE, saveSummary, luckSummary, soulSummary };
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
  greeting: 1_000_000,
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

function normalizeGreeting(g) {
  return text(typeof g === 'string' ? g : g?.text, LIMITS.greeting, 'Lời mở đầu');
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

function normalizeLuckItem(raw, idx = 0) {
  const where = `第 ${idx + 1} 条气运词条`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const Tên = cleanLuckWord(raw.Tên, `${where}的名称`);
  const label = `气运词条「${Tên}」`;
  if (BUILTIN_LUCK_NAMES.has(Tên)) {
    throw new PartError(`${label}与斗罗原版内置的 ${BUILTIN_LUCK_NAMES.size} 条气运词条重名，请换一个名字`);
  }
  const Phẩm_giai = String(raw.Phẩm_giai ?? '').trim();
  if (!LUCK_TIERS.includes(Phẩm_giai)) {
    throw new PartError(`${label}的品阶「${Phẩm_giai || '空'}」不对，只能是：${LUCK_TIERS.join('、')}`);
  }
  const isBad = LUCK_BAD_TIERS.has(Phẩm_giai);
  const isJue = Phẩm_giai === 'Tuyệt';
  const isCai = Phẩm_giai === 'Thải';

  const Phân_loại = String(raw.Phân_loại ?? '').trim();
  if (!LUCK_CATEGORIES.includes(Phân_loại)) {
    throw new PartError(`${label}的类别「${Phân_loại || '空'}」不对，只能是：${LUCK_CATEGORIES.join('、')}`);
  }

  if (!Array.isArray(raw.Áp_dụng) || !raw.Áp_dụng.length) {
    throw new PartError(`${label}必须填写非空的「适用」数组（可选：${LUCK_TARGETS.join('、')}）`);
  }
  const Áp_dụng = [];
  for (const t of raw.Áp_dụng) {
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
  if (raw.Tấn_giai != null) {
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
    if (!isObj(raw.Hoá_giải)) throw new PartError(`${label}是${Phẩm_giai}阶词条，必须填写「化解: { 条件 }」`);
    Hoá_giải = { Điều_kiện: cleanBoundedLine(raw.Hoá_giải.Điều_kiện, 1, 40, `${label}的化解条件`) };
  } else if (raw.Hoá_giải != null) {
    throw new PartError(`${label}是正面词条，不能设置「化解」（请填 null）`);
  }

  let Tử_kiếp = null;
  if (isJue) {
    if (!isObj(raw.Tử_kiếp)) throw new PartError(`${label}是绝阶词条，必须填写完整的「死劫」对象`);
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
    if (raw.Tử_kiếp.Quy_tắc_kỳ_hạn != null) {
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
  } else if (raw.Tử_kiếp != null) {
    throw new PartError(`${label}不是绝阶词条，不能设置「死劫」（请填 null）`);
  }

  if (raw.Loại_trừ != null && !Array.isArray(raw.Loại_trừ)) {
    throw new PartError(`${label}的「互斥」必须是字符串数组`);
  }
  const rawMutex = Array.isArray(raw.Loại_trừ) ? raw.Loại_trừ : [];
  if (rawMutex.length > 8) throw new PartError(`${label}的「互斥」词条最多填 8 项`);
  const Loại_trừ = [];
  for (const m of rawMutex) {
    const w = cleanLuckWord(String(m ?? ''), `${label}的互斥词条名`);
    if (w !== Tên && !Loại_trừ.includes(w)) Loại_trừ.push(w);
  }

  const Phong_vị = raw.Phong_vị == null || String(raw.Phong_vị).trim() === '' ? '' : cleanBoundedLine(raw.Phong_vị, 0, 40, `${label}的风味`);

  return { Tên, Phẩm_giai, Phân_loại, Áp_dụng, Giới_thiệu, Hiệu_quả, Cái_giá, Tấn_giai, Hoá_giải, Tử_kiếp, Loại_trừ, Phong_vị };
}

function normalizeLuck(raw) {
  if (!isObj(raw)) throw new PartError('气运词条包格式不对');
  const Tên_gói = cleanBoundedLine(raw.Tên_gói ?? raw.名, 1, 24, '气运词条包的「包名」');
  if (!Array.isArray(raw.Từ_điều) || !raw.Từ_điều.length) {
    throw new PartError(`气运词条包「${Tên_gói}」里至少要有 1 条词条`);
  }
  if (raw.Từ_điều.length > LIMITS.luckItems) {
    throw new PartError(`气运词条包「${Tên_gói}」最多放 ${LIMITS.luckItems} 条词条（当前 ${raw.Từ_điều.length} 条）`);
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

function normalizePart(kind, data) {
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
function partName(kind, data, key) {
  if (kind === 'entry') return data.name;
  if (kind === 'regex') return data.script_name;
  if (kind === 'script') return data.name;
  if (kind === 'avatar') return data['Biến thể'] ? `${data.全名}·${data['Biến thể']}` : data.全名;
  if (kind === 'save') return data.名;
  if (kind === 'luck') return data.Tên_gói;
  if (kind === 'soul') return data.Tên_gói;
  return greetingLabel(key);
}

function greetingLabel(key) {
  const i = Number(String(key ?? '').replace(/^g/, ''));
  return i === 0 ? 'Lời mở đầu chính' : Number.isFinite(i) && i > 0 ? `Lời mở đầu dự phòng ${i}` : 'Lời mở đầu mới';
}

/**
 * 参与比对的那部分内容。开关状态、id、脚本运行时数据都不算内容：
 * 玩家在酒馆里开关一下，不应该被当成「改过」。条目的 addMemo 只管酒馆界面上显不显示标题，也不算。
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
    const { id, enabled, data: _data, export_with, info, ...rest } = data;
    return rest;
  }
  return data;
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
return { LOGIC, POSITION, ROLE, KINDS, OPS, KIND_OPS, LIMITS, PartError, oneLine, ENTRY_EXTRA_DEFAULTS, advancedSettingsUsed, normalizeEntry, normalizeRegex, normalizeScript, normalizeGreeting, normalizeAvatar, normalizeSave, normalizeLuckItem, normalizeLuck, normalizeSoulItem, normalizeSoul, normalizePart, partName, greetingLabel, contentOf, stableStringify, hashInput };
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

// 先下载、再用 eval / new Function / 动态 import 执行：网址写在别处，只能把代码里出现的网址都算上
const DYNAMIC_EXEC = /\beval\b|\bFunction\s*\(|\bimport\s*\(\s*[^'"`\s)]/;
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
  if (kind === 'greeting') return [data];
  return [];
}

// 斗罗主卡与酒馆助手 MVU 官方自带的固定工具库（整卡 14 个核心/金手指/ZOD 脚本均固定引这一条）：仍标“含代码”，但不误判成作者自挂的“远程代码”
const BUILTIN_RUNTIME_URLS = new Set([
  'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://fastly.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://cdn.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
]);

function remoteUrls(text) {
  const urls = new Set();
  for (const re of REMOTE_PATTERNS) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
  }
  if (DYNAMIC_EXEC.test(text)) {
    for (const m of text.matchAll(ANY_URL)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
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
        : '1～12 字，未与原版 7 核重名',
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
        label: `气运词条包「${packTitle}」${cnt ? `（共 ${cnt} 条）` : ''}`,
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
  // 酒馆助手改世界书走的是酒馆的延时保存，而且所有世界书共用一个：一秒内接着改另一本，前一本只改了内存、没进文件，刷新就没了。
  // 所以每改完一本就马上完整存一次（同时取消那次延时保存）
  const persisted = async (name, result) => {
    const data = await needSt('loadWorldInfo')(name);
    if (!data) throw new EntryError(`Worldbook «${name}» không đọc được, chưa lưu được`, 'save-failed');
    await needSt('saveWorldInfo')(name, data, true);
    return result;
  };
  const CHAR = { type: 'character' };
  // 直接调酒馆后端：地址一律传字符串。脚本在 iframe 里，iframe 造的 URL 对象交给外层窗口的 fetch，
  // 外层用 instanceof URL 认不出它（每个窗口一套内置类）。TauriTavern 的请求转发层因此不接手，
  // 请求直接打到前端资源上，拿回一张 index.html，导入头像、读备份都会失败。
  const post = (path, body, init = {}) => win.fetch(new URL(path, win.location.href).href, {
    method: 'POST',
    headers: needSt('getRequestHeaders')(),
    body: JSON.stringify(body),
    ...init,
  });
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
  return {
    win,
    api,
    missing,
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
    rebindBooks: books => need('rebindCharWorldbooks')('current', books),
    bookNames: () => need('getWorldbookNames')(),
    getBook: name => need('getWorldbook')(name),
    createBook: name => need('createWorldbook')(name),
    deleteBook: name => need('deleteWorldbook')(name),
    updateBook: async (name, updater) => persisted(name, await need('updateWorldbookWith')(name, updater, { render: 'debounced' })),
    addEntries: async (name, entries) => persisted(name, await need('createWorldbookEntries')(name, entries, { render: 'debounced' })),
    deleteEntries: async (name, predicate) => persisted(name, await need('deleteWorldbookEntries')(name, predicate, { render: 'debounced' })),
    /** 直接问酒馆服务器这本书存在文件里的样子（不经过网页里的缓存）→ [{ name, content }] */
    savedEntries: async name => {
      const res = await post('/api/worldinfo/get', { name }, { cache: 'no-cache' });
      if (!res.ok) throw new EntryError(`Không đọc được bản lưu của worldbook «${name}» (${res.status}）`, 'save-failed');
      const data = await readJson(res, `读世界书「${name}」的存档`, 'save-failed');
      return Object.values(data?.entries ?? {}).map(e => ({ name: String(e?.comment ?? ''), content: String(e?.content ?? '') }));
    },
    regexes: () => need('getTavernRegexes')(CHAR),
    updateRegexes: updater => need('updateTavernRegexesWith')(updater, CHAR),
    scripts: () => need('getScriptTrees')(CHAR),
    updateScripts: async updater => need('updateScriptTreesWith')(updater, CHAR),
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
    saveSettings: async () => {
      const fn = builtinSaveSettings(scriptWindow, win);
      if (fn) await fn();
    },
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
  let raw = null;
  try {
    raw = tv.getGlobal()?.[LUCK_KEY] ?? null;
  } catch {
    // 全局变量暂不可读时退回本地存储
  }
  if (!Array.isArray(raw) || !raw.length) {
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

/** fn(旧数组) → 新数组；同步写回全局变量与 localStorage 备份 */
async function writeLuckRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[LUCK_KEY]) ? vars[LUCK_KEY].filter(isValidRow) : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [LUCK_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(LUCK_BACKUP, JSON.stringify(out));
  } catch {
    // localStorage 不可写时仅保留全局变量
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
  let raw = null;
  try {
    raw = tv.getGlobal()?.[SOUL_KEY] ?? null;
  } catch {
    // 全局变量暂不可读时退回本地存储
  }
  if (!Array.isArray(raw) || !raw.length) {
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

/** fn(旧数组) → 新数组；同步写回全局变量与 localStorage 备份 */
async function writeSoulRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[SOUL_KEY]) ? vars[SOUL_KEY].filter(isValidRow) : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [SOUL_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(SOUL_BACKUP, JSON.stringify(out));
  } catch {
    // localStorage 不可写时仅保留全局变量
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
const DL_SAVE = Object.freeze({ KEY: 'Bản lưu Đấu La', BACKUP: 'dl-saves-backup:v1', LIMIT: 30, AUTO: 'Lần mở đầu trước', FORMAT: 'Bản lưu khởi đầu Đấu La', NAME_MAX: 40, DRAFT_MAX: 65536 });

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
    if (text.length > K.DRAFT_MAX) return 'Bản lưu quá lớn (vượt 64KB), không giống nội dung lập hồ sơ';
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

  // ── 备份 ──
  function readBackup() {
    try { const t = io.storage && io.storage.getItem(K.BACKUP); const v = t ? JSON.parse(t) : null; return Array.isArray(v) ? v.map(cleanItem).filter(Boolean) : []; } catch (_) { return []; }
  }
  function writeBackup(list) { try { if (io.storage) io.storage.setItem(K.BACKUP, JSON.stringify(list)); } catch (_) { /* 存不下就只靠全局变量 */ } }

  // ── 读 ──
  let lastRestored = 0;
  function readRaw() {
    let vars = null;
    try { vars = io.getGlobal(); } catch (_) { vars = null; }
    if (!plainObj(vars)) return { list: readBackup(), fromBackup: true, missing: true };
    const v = vars[K.KEY];
    if (!plainObj(v) || !Array.isArray(v.列表)) return { list: [], missing: true };
    return { list: v.列表.map(cleanItem).filter(Boolean), missing: false };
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
    await write(() => b);
    lastRestored = b.length;
    return b.length;
  }

  // ── 写：读最新 → 改 → 写回 → 同步备份 ──
  async function write(fn) {
    let result;
    await io.updateGlobal((vars) => {
      if (!plainObj(vars)) vars = {};
      const v = plainObj(vars[K.KEY]) && Array.isArray(vars[K.KEY].列表) ? vars[K.KEY].列表.map(cleanItem).filter(Boolean) : [];
      const next = fn(v);
      if (next && next.error) { result = next; return vars; }
      const out = Array.isArray(next) ? next : next.list;
      result = Array.isArray(next) ? { ok: true } : next;
      vars[K.KEY] = { 版本: 1, 列表: out };
      return vars;
    });
    if (!result || !result.error) writeBackup(readRaw().list);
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

const blank = () => ({ v: 1, records: [], lastCheck: 0 });

function readState(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[STATE_KEY] ?? null;
  } catch {
    // 读不到就当没有记录
  }
  if (!raw || typeof raw !== 'object' || raw.v !== 1 || !Array.isArray(raw.records)) return blank();
  const copy = JSON.parse(JSON.stringify(raw));
  return {
    v: 1,
    records: copy.records.filter(r => r && typeof r === 'object' && typeof r.workId === 'string' && Array.isArray(r.items)),
    lastCheck: Number(copy.lastCheck) || 0,
  };
}

async function writeState(tv, state) {
  const value = JSON.parse(JSON.stringify(state));
  await tv.updateGlobal(vars => ({ ...vars, [STATE_KEY]: value }));
  await tv.saveSettings();
}

/** 只改「上次查更新」的时间，不碰记录：查更新不排队，不能拿旧记录盖掉正在进行的导入 */
function touchLastCheck(tv, time) {
  return tv.updateGlobal(vars => {
    const cur = vars?.[STATE_KEY];
    return cur && typeof cur === 'object' ? { ...vars, [STATE_KEY]: { ...cur, lastCheck: time } } : vars;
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
return { STATE_KEY, BACKUP_BOOK, KEEP_PREFIX, readState, writeState, touchLastCheck, writeBackups, readBackups, deleteBackups };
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
const { isBookStamp, isCoreScript, isManagedExtEntry } = m_shared_douluo;
const { KINDS, KIND_OPS, LIMITS, PartError, hashInput, normalizePart, oneLine } = m_shared_parts;
const { AVATAR_DIR, avatarOwner, bytesOf, readAvatarRows, writeAvatarRows } = m_entry_src_avatars;
const { EntryError } = m_entry_src_host;
const { luckClashWithInstalled, readLuckRows, writeLuckRows } = m_entry_src_luck;
const { readSoulRows, soulClashWithInstalled, writeSoulRows } = m_entry_src_soul;
const { sha256Bytes, sha256Hex } = m_entry_src_sha256;
const { BACKUP_BOOK, KEEP_PREFIX, deleteBackups, readBackups, readState, writeBackups, writeState } = m_entry_src_store;
const ENTRY_VERSION = '1.1.2';
const KIND_LABEL = { entry: '条目', regex: '正则', script: '脚本', luck: 'Từ điều khí vận', soul: '武魂包', avatar: '头像', save: '存档' };
const OP_LABEL = { add: 'thêm mới', replace: 'thay thế', disable: 'vô hiệu hoá' };

const HASH = /^[0-9a-f]{64}$/;
const WORK_ID = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_PARTS = 3000;
const MAX_BATCH = 30;
// 斗罗卡主世界书里一定有的条目：角色改过名也能认出来
const TARGET_MARK = 'Hệ thống sức mạnh Đấu La';
// 轻量版卡：卡上写着主世界书的名字，书要到开局页下载安装（远程世界书）
const NO_BOOK_NOTE = name => `主世界书「${name}」还没装：先在开局页点“下载并安装”，装好再来导入；这一项会跳过`;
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
  if (p.kind === 'script' && ownScriptId && hit.obj.id === ownScriptId) {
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

/** 一组写入：出错时这组还没成功的项都记为失败，不影响别的组 */
async function guard(steps, write) {
  try {
    await write();
  } catch (err) {
    for (const s of steps) {
      s.ok = false;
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
  const label = it.target?.name ?? it.name;
  if (it.restore === 'remove') {
    if (cur == null) return { act: 'keep' };
    if (curHash === it.hash) return { act: 'remove' };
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
  if (curHash === it.hash) return { act: 'set', value };
  return { act: 'set', value, copy: true, note: `「${label}» sau khi cài bạn đã sửa: bản của bạn được lưu riêng thành «${retireName(nameOf(kind, cur))}» (đã tắt), bản gốc đã khôi phục` };
}

/**
 * saves：开局存档库（createSaveStore 的结果，见 saves.js）；没有就不能装存档。
 * changed(kinds)：装卸完通知卡里别的脚本重新读（头像库、开局封面）
 */
function createCore({ tv, confirm, saves = null, changed = () => {} }) {
  let busy = false;
  const exclusive = async fn => {
    if (busy) throw new EntryError('Lần nhập hoặc gỡ trước chưa xong, xin chờ một lát', 'busy');
    busy = true;
    try {
      return await fn();
    } finally {
      busy = false;
    }
  };
  const ownScriptId = () => tv.scriptId();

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
    const problems = [];
    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeSouls(tv, rec)));
    // 存档只按作品记：同一个作品别的角色上还装着，就别删
    const shared = state.records.some(r => r !== rec && r.workId === rec.workId);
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

    // 头像、气运、武魂、存档：不动原版，删掉这条记录装的就行
    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeSouls(tv, rec)));
    if (rec.items.some(it => it.kind === 'save')) {
      if (!saves) problems.push('Không tìm thấy chức năng bản lưu mở đầu, bản lưu do tác phẩm này cài chưa được xoá');
      else {
        const r = await saves.removeByWork(rec.workId);
        if (!r.ok) problems.push(`Chưa xoá được bản lưu: ${r.error}`);
      }
    }

    // 条目：每本世界书写一次
    for (const [book, items] of groupBy(own.filter(it => it.kind === 'entry' && it.loc), it => it.loc.book)) {
      if (!tv.bookNames().includes(book)) {
        problems.push(`Worldbook «${book}» đã mất, ${items.length} mục bên trong không thể khôi phục`);
        continue;
      }
      await tv.updateBook(book, async entries => {
        const drop = new Set();
        const extra = [];
        for (const it of items) {
          const i = entries.findIndex(e => e.uid === it.loc.uid);
          const cur = i >= 0 ? entries[i] : null;
          const d = await decide('entry', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') entries[i] = { ...cur, name: retireName(cur.name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, uid: undefined, name: retireName(cur.name), enabled: false });
            entries[i] = { ...d.value, uid: cur.uid };
          }
        }
        return entries.filter(e => !drop.has(e)).concat(extra);
      });
    }

    // 作品自带的独立世界书：空了就解绑并删掉，还有你自己加的或改过的条目就留着
    if (rec.createdBook && rec.book && !(await dropEmptyBook(tv, rec.book))) {
      problems.push(`Worldbook «${rec.book}» còn có mục bạn tự thêm hoặc đã sửa, giữ lại không xoá`);
    }

    const regexItems = own.filter(it => it.kind === 'regex' && it.loc);
    if (regexItems.length) {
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
      if ((await sha256Hex(hashInput(p.kind, data))) !== p.hash) throw new EntryError(`「${p.name}» có nội dung không khớp mã kiểm tra, đã dừng nhập, không thay đổi gì`, 'bad-payload');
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
    return exclusive(async () => {
      const prep = await prepareImport(input);
      const local = new Local(tv);
      const { mine, states } = await statesFor(local, readState(tv), prep.work, prep.picked);
      const ok = await confirm({
        type: 'import',
        work: prep.work,
        character: local.charName,
        book: bookOf(prep.work, local),
        existing: mine ? { version: mine.version } : null,
        items: importItems(prep.picked, states),
      });
      if (!ok) throw new EntryError('Đã hủy nhập trong SillyTavern', 'cancelled');
      progress('writing');
      return applyImport(prep, { repair: input?.repair === true });
    });
  }

  /**
   * 确认之后真正写酒馆（调用方负责排队）。装过旧版就先撤旧版；repair 见 uninstallRecord；
   * orphans：同一作品装在已删角色上的旧记录，先清掉它们的全局登记，免得存档重复
   */
  async function applyImport({ work, picked, images }, { repair = false, orphans = [] } = {}) {
    const problems = [];
    let local = new Local(tv);
    let state;
    for (const rec of orphans) {
      const cur = readState(tv);
      const same = cur.records.find(r => r.workId === rec.workId && r.charId === rec.charId);
      if (same) problems.push(...(await forgetOrphan(same, cur)));
    }
    state = readState(tv);
    const mine = findRecord(state, work.id, local.charId);
    if (mine) {
      problems.push(...(await uninstallRecord(mine.workId, mine.charId, { repair })).problems);
      local = new Local(tv);
      state = readState(tv);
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

    // 条目：改原版的一次写完，再加新条目
    const entryMods = steps.filter(s => s.p.kind === 'entry' && s.p.op !== 'add');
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
            entries[i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, name: cur.name, strategy: s.p.data.strategy && cur.strategy ? { ...s.p.data.strategy, keys: [...new Set([...(cur.strategy.keys || []), ...(s.p.data.strategy.keys || [])])] } : s.p.data.strategy, uid: cur.uid, ...(cur.extra ? { extra: cur.extra } : {}) }, cur) : { ...cur, enabled: false };
            s.ok = true;
          }
          return entries;
        }),
      );
    }

    const entryAdds = steps.filter(s => s.p.kind === 'entry' && s.p.op === 'add');
    if (entryAdds.length) {
      await guard(entryAdds, async () => {
        let book = local.primary;
        if (work.wbMode === 'separate') {
          book = uniqueBookName(tv.bookNames(), work.bookName || work.title);
          await tv.createBook(book);
          record.createdBook = true;
        }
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
          const cb = tv.charBooks() ?? {};
          await tv.rebindBooks({ primary: cb.primary ?? null, additional: [...(cb.additional ?? []).filter(n => n !== record.book), record.book] });
        } catch (err) {
          problems.push(`Worldbook mới «${record.book}» chưa gắn được vào nhân vật (${err?.message || err}), hãy tự thêm vào trong cài đặt worldbook của nhân vật`);
        }
      } else if (record.createdBook) {
        await dropEmptyBook(tv, record.book);
        record.createdBook = false;
      }
    }

    const regexSteps = steps.filter(s => s.p.kind === 'regex');
    if (regexSteps.length) {
      await guard(regexSteps, () =>
        tv.updateRegexes(async list => {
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
        }),
      );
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
      await guard(scriptSteps, () =>
        tv.updateScripts(async trees => {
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
        }),
      );
    }

    // 读回来核对，记下实际存进去的样子
    const after = new Local(tv);
    const savedIds = saveSteps.length && saves ? new Set(saves.list().filter(x => x.Nguồn?.作品 === work.id).map(x => x.id)) : new Set();
    for (const s of steps) {
      if (!s.ok || s.it.fail) continue;
      if (s.p.kind === 'avatar' || s.p.kind === 'save' || s.p.kind === 'luck' || s.p.kind === 'soul') {
        const there =
          s.p.kind === 'avatar'
            ? after.avatarRows().some(r => r.key === s.p.key && r.作品 === work.id && r.角色 === local.charId)
            : s.p.kind === 'luck'
              ? after.luckRows().some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
              : s.p.kind === 'soul'
                ? after.soulRows().some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
                : savedIds.has(s.it.loc.id);
        if (there) s.it.done = true;
        else s.it.fail = 'Sau khi ghi không tìm thấy, có thể ghi chưa thành công';
        continue;
      }
      const live = await liveAt(after, s.it);
      if (!live) {
        s.it.fail = 'Sau khi ghi không tìm thấy, có thể ghi chưa thành công';
        continue;
      }
      s.it.hash = live.hash;
      s.it.done = true;
    }

    const failed = record.items.filter(it => !it.done).map(it => ({ name: it.name, reason: it.fail || 'Chưa ghi vào được' }));
    const unused = new Set(record.items.filter(it => !it.done && it.backup).map(it => it.backup));
    record.items = record.items.filter(it => it.done);
    for (const it of record.items) delete it.fail;
    record.failed = failed;
    if (record.items.length) {
      record.status = 'ok';
    } else {
      state.records = state.records.filter(r => r !== record);
      if (record.createdBook) await dropEmptyBook(tv, record.book);
      // 一项都没成：已经登记的头像、气运、武魂、放进去的存档也撤掉，不留没有记录管的东西
      if (avatarSteps.some(s => s.ok)) problems.push(...(await removeAvatars(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'avatar' }] })));
      if (luckSteps.some(s => s.ok)) await removeLucks(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'luck' }] });
      if (soulSteps.some(s => s.ok)) await removeSouls(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'soul' }] });
      if (saveSteps.some(s => s.ok)) await saves.removeByWork(work.id);
    }
    await writeState(tv, state);
    try {
      await deleteBackups(tv, unused);
    } catch (err) {
      console.warn('[Xưởng sáng tạo Đấu La] Dọn sao lưu thất bại', err);
    }
    notify(record.items.map(it => it.kind).concat(mine ? mine.items.map(it => it.kind) : []));
    return { applied: record.items.length, skipped, failed, record: record.items.length ? { version: record.version } : null, problems };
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
    return exclusive(async () => {
      const list = Array.isArray(input?.list) ? input.list : [];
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
      const state = readState(tv);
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
      const ok = await confirm({ type: 'batch', character: local.charName, works: works.map(w => w.spec) });
      if (!ok) throw new EntryError('在酒馆里取消了重装', 'cancelled');
      progress('writing');
      const results = [];
      for (const w of works) {
        const head = { workId: w.prep.work.id, title: w.prep.work.title, version: w.prep.work.version };
        try {
          results.push({ ...head, ok: true, ...(await applyImport(w.prep, { repair: w.repair, orphans: w.orphans })) });
        } catch (err) {
          results.push({ ...head, ok: false, error: err?.message || String(err) });
        }
      }
      return { results };
    });
  }

  async function uninstall(input, progress = () => {}) {
    return exclusive(async () => {
      const workId = String(input?.workId ?? '');
      const state = readState(tv);
      const charId = tv.charId();
      const candidates = state.records.filter(r => r.workId === workId);
      if (!candidates.length) throw new EntryError('Không tìm thấy bản ghi nhập của tác phẩm này', 'no-record');
      const rec = candidates.find(r => r.charId === charId) ?? candidates[0];
      if (rec.charId !== charId) throw new EntryError(`Tác phẩm này được cài trên nhân vật «${rec.charName}», hãy chuyển sang nhân vật đó trước rồi hãy gỡ`, 'other-character');
      // 头像、气运、存档单独数：它们不动原版，说法不一样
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
        record: { title: rec.title, version: rec.version, author: rec.author?.name ?? '', character: rec.charName, counts, kinds, book: rec.createdBook ? rec.book : null },
      });
      if (!ok) throw new EntryError('Đã hủy gỡ trong SillyTavern', 'cancelled');
      progress('writing');
      const out = await uninstallRecord(rec.workId, rec.charId);
      notify([...allKinds]);
      return out;
    });
  }

  return { hello, preflight, importWork, importMany, importLocal, uninstall, records, recordsHealth };
}
return { ENTRY_VERSION, KIND_LABEL, OP_LABEL, uuid, hashOf, createCore };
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
  return `<header><span class="tag">一键重装 · 确认写入酒馆</span>
      <h3>${spec.works.length} 个作品</h3>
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
    k.luck ? `移除 ${k.luck} 个来自这个作品的气运词条包` : '',
    k.soul ? `移除 ${k.soul} 个来自这个作品的工坊武魂包` : '',
    k.save ? `Xoá ${k.save} bản lưu đến từ tác phẩm này` : '',
  ].filter(Boolean);
  return `<header><span class="tag">Gỡ · Xác nhận</span>
      <h3>«${esc(record.title)}》<small>v${esc(record.version)}${record.author ? ` · ${esc(record.author)}` : ''}</small></h3>
      <p class="meta">Cài trên nhân vật: <b>${esc(record.character)}</b></p></header>
    <div class="body">
      <div class="note">Sẽ${parts.join('，') || 'Xoá bản ghi nhập này'}。${record.book ? `Worldbook đi kèm tác phẩm «${esc(record.book)}» sẽ được gỡ liên kết và xoá (nếu bên trong có entry bạn tự thêm thì giữ lại).` : ''}</div>
      <div class="note">Nội dung bạn đã sửa sau khi cài sẽ không bị xoá thẳng: sẽ đổi tên thành «【Lưu lại khi gỡ】…» và tắt đi, để bạn tự xử lý.</div>
    </div>
    <footer><small>Hộp xác nhận này do script “Xưởng sáng tạo Đấu La” trong thẻ bật lên.</small>
      <span class="btns"><button class="btn" type="button" data-no>Hủy</button><button class="btn danger arm" type="button" data-yes disabled>Gỡ</button></span></footer>`;
}

// "📘 Hướng dẫn tạo mod" panel for the Vietnamese card's Workshop overlay (0006, ui module).
// Spliced in by code_patches.mjs (patch wsGuideCode) before createOverlay; __DL_GUIDE_B64_DATA__ is replaced with
// vi/dau-la-dai-luc/mods/guide/guide-vi.json in base64 (no Chinese text reaches the card's code renamer).
// It turns an AI answer made from the guide's prompts (<<<MOD|kind|id>>> + <<<FILE:x>>> … <<<END:x>>> blocks) into a
// Workshop package and installs it with window.__dlWsInstallFile (the same path as "Cài gói từ file").
const __DL_GUIDE_B64 = 'eyJ0aXRsZSI6IkjGsOG7m25nIGThuqtuIHThuqFvIG1vZCBjaG8gdGjhursgVsWpIHRy4bulIMSQ4bqldSBMYSAoYuG6o24gVmnhu4d0KSIsImludHJvIjoiQuG6oW4gY8OzIHRo4buDIHThu7EgbMOgbSBt4buZdCBo4bqhdCBuaMOibiB04buxIHPhu7EsIG3hu5l0IELDoG4gVGF5IFbDoG5nIGhv4bq3YyBt4buZdCBnw7NpIGtow60gduG6rW4gY2hvIHRo4bq7IFZp4buHdCBtw6Aga2jDtG5nIGPhuqduIMSR4buNYyBtw6Mgbmd14buTbi4gQ8OhY2ggbMOgbTogxJFp4buBbiDDvSB0xrDhu59uZywgc2FvIGNow6lwIHByb21wdCBn4butaSBjaG8gQUkgKENsYXVkZSwgR1BULCBHZW1pbmnigKYpLCBy4buTaSBkw6FuIG5ndXnDqm4gY8OidSB0cuG6oyBs4budaSBj4bunYSBBSSB2w6BvIMO0IFwiQ8OidSB0cuG6oyBs4budaSBj4bunYSBBSVwiLiBUaOG6uyB04buxIMSRw7NuZyBnw7NpLCBraeG7g20gdHJhIHbDoCBjw6BpIHF1YSDEkcaw4budbmcgY+G7p2EgWMaw4bufbmc6IGPDsyBo4buZcCB4w6FjIG5o4bqtbiwgZ2hpIHbDoG8gQuG6o24gZ2hpIG5o4bqtcCB2w6AgZ+G7oSDEkcaw4bujYyBi4bqxbmcgbeG7mXQgY2jhuqFtLlxuXG5Qcm9tcHQg4bufIMSRw6J5IHZp4bq/dCB0aGVvIGNodeG6qW4gY+G7p2EgdGjhursgVmnhu4d0LiBQcm9tcHQgdGnhur9uZyBUcnVuZyB0csOqbiB0cmFuZyBYxrDhu59uZyBzaW5oIHJhIG1vZCB0aGVvIGNodeG6qW4gdGjhursgVHJ1bmcgKHTDqm4gdHLGsOG7nW5nLCB0w6puIGVudHJ5IHbDoCB0w6puIGJp4bq/biB0aeG6v25nIFRydW5nKSwgY8OgaSB2w6BvIHRo4bq7IFZp4buHdCBz4bq9IGtow7RuZyBjaOG6oXkuIiwic3RlcHMiOiIxLiBDaOG7jW4gbG/huqFpIG1vZCAoSOG6oXQgbmjDom4gdOG7sSBz4buxIC8gQsOgbiBUYXkgVsOgbmcgLyBHw7NpIGtow60gduG6rW4pIHbDoCDEkeG7jWMgcGjhuqduIFwiQ8OhY2ggaG/huqF0IMSR4buZbmdcIi5cbjIuIMSQaeG7gW4gw70gdMaw4bufbmcgdsOgIHBob25nIGPDoWNoIGdpYW8gZGnhu4duIHbDoG8gw7Qgw70gdMaw4bufbmcsIHLhu5NpIGLhuqVtIFwiU2FvIGNow6lwIHByb21wdFwiLiBC4buPIHRy4buRbmcgdGjDrCBwcm9tcHQgZMO5bmcgdsOtIGThu6UgbeG6q3UuXG4zLiBEw6FuIHByb21wdCB2w6BvIG3hu5l0IEFJIGPDsyBuZ+G7ryBj4bqjbmggZMOgaSAoQ2xhdWRlIE9wdXMvU29ubmV0LCBHUFQtNSwgR2VtaW5pIFByb+KApikuIEPDsyB0aOG7gyB0cmFvIMSR4buVaSB0aMOqbSB24bubaSBBSSDEkeG7gyBz4butYSDDvSB0xrDhu59uZywgbmjGsG5nIGPDonUgdHLhuqMgbOG7nWkgY3Xhu5FpIHBo4bqjaSBnaeG7ryDEkcO6bmcgY8OhYyBkw7JuZyDEkcOhbmggZOG6pXUgYDw8PE1PRHzigKY+Pj5gLCBgPDw8RklMRTrigKY+Pj5gLCBgPDw8RU5EOuKApj4+PmAuXG40LiBTYW8gY2jDqXAgdG/DoG4gYuG7mSBjw6J1IHRy4bqjIGzhu51pIGN14buRaSBj4bunYSBBSSwgZMOhbiB2w6BvIMO0IFwiQ8OidSB0cuG6oyBs4budaSBj4bunYSBBSVwiIHbDoCBi4bqlbSBcIktp4buDbSB0cmFcIi4gVGjhursgbGnhu4d0IGvDqiBjw6FjIHBo4bqnbiB0w6xtIHRo4bqleSB2w6AgYsOhbyBs4buXaSBu4bq/dSB0aGnhur91LlxuNS4gQuG6pW0gXCJDw6BpIHbDoG8gdGjhurtcIi4gxJDhu41jIGjhu5lwIHjDoWMgbmjhuq1uOiBt4bulYyBjw7MgbcOjIG5ndeG7k24gYuG7iyDEkcOhbmggZOG6pXUgxJHhu48gbMOgIGLDrG5oIHRoxrDhu51uZyB24bubaSBo4bqhdCBuaMOibiB2w6AgQsOgbiBUYXkgVsOgbmcsIHbDrCBjaMO6bmcgbHXDtG4gY8OzIHNjcmlwdC4gTXXhu5FuIGzGsHUgaG/hurdjIGNoaWEgc+G6uyB0aMOsIGLhuqVtIFwiVOG6o2kgZ8OzaSAuanNvblwiOyBuZ8aw4budaSBraMOhYyBjw6BpIGZpbGUgxJHDsyBi4bqxbmcgXCLwn5OCIEPDoGkgZ8OzaSB04burIGZpbGVcIi5cbjYuIE3hu58gY2hhdCBt4bubaSwgY2jhu41uIG1vZCDhu58gdHJhbmcgbeG7nyDEkeG6p3UgKGjhuqF0IG5ow6JuIHThu7Egc+G7sSwgQsOgbiBUYXkgVsOgbmcpIGhv4bq3YyB0w6xtIHThu6sgxJFp4buBdSB0cm9uZyBUaGnDqm4gVGjGsCBN4buHbmggQsOgbiAoa2jDrSB24bqtbiksIHLhu5NpIGNoxqFpIHRo4butLiBDw7MgbOG7l2kgdGjDrCBn4butaSBs4bqhaSBBSSBtw7QgdOG6oyBs4buXaSBrw6htIGPDonUgdHLhuqMgbOG7nWkgY8WpIMSR4buDIHPhu61hLCBy4buTaSBjw6BpIGzhuqFpOiBi4bqjbiBt4bubaSB0aGF5IGLhuqNuIGPFqSBjw7luZyB0w6puLiIsInNhZmV0eSI6IlThu6sgYuG6o24gMi4wLCBjw6FjIGVudHJ5IFwiVGjhur8gZ2nhu5tpIHF1YW4gwrcg4oCmXCIgKHNjcmlwdCB04buxIGLhuq10IHThuq90IHRoZW8gcGjhuqduIHbDoCDEkeG7i2EgxJFp4buDbSkgdsOgIGVudHJ5IFwiUGhpw6puIGLhuqNuIHdvcmxkYm9vayDEkOG6pXUgTGFcIiB0aHXhu5ljIHF1eeG7gW4gcXXhuqNuIGzDvSBj4bunYSBzY3JpcHQ6IG1vZCBjaOG7iSDEkcaw4bujYyB0aGF5IG7hu5lpIGR1bmcgZW50cnkgdGjhur8gZ2nhu5tpIHF1YW4sIGtow7RuZyDEkcaw4bujYyB04bqvdDsga2jDtG5nIMSRxrDhu6NjIHRoYXksIHThuq90IGhheSB0aMOqbSBlbnRyeSB0csO5bmcgdMOqbiB24bubaSBlbnRyeSBwaGnDqm4gYuG6o24uXG5cblNjcmlwdCBkbyBBSSB2aeG6v3QgY2jhuqF5IHRyb25nIFNpbGx5VGF2ZXJuIGPhu6dhIGLhuqFuIHbhu5tpIHF1eeG7gW4gbmjGsCBt4buNaSBzY3JpcHQgdGjhursuIENo4buJIGPDoGkgY8OidSB0cuG6oyBs4budaSBi4bqhbiDEkcOjIHhlbSBxdWE7IGtow7RuZyBkw6FuIHbDoG8gxJHDonkgbcOjIGPhu6dhIG5nxrDhu51pIGzhuqEgbcOgIGLhuqFuIGtow7RuZyBoaeG7g3UuIiwidG9waWNzIjpbeyJrZXkiOiJjb3JlIiwibGFiZWwiOiJI4bqhdCBuaMOibiB04buxIHPhu7EiLCJsZWFkIjoiMyBlbnRyeSB3b3JsZGJvb2sgKyAxIHNjcmlwdCDCtyDEkeG7lWkgbHXhuq10IG7hu4FuIGPhu6dhIGPhuqMgdsOhbiB2w6AgcGjDoW4gcXV54bq/dCBjaHVuZyBjdeG7mWMiLCJob3ciOiItIDMgZW50cnkgd29ybGRib29rICh0aOG6uyB04buxIMSR4bq3dCB0w6puIHbDoCB24buLIHRyw60sIEFJIGNo4buJIHZp4bq/dCBu4buZaSBkdW5nKTpcbiAgLSBcIkjhuqF0IG5ow6JuIHThu7Egc+G7scK3PGlkPsK3VGhp4bq/dCBs4bqtcFwiICjEkeG7mSBzw6J1IDAsIHRo4bupIHThu7EgMTApOiBsdeG6rXQgbuG7gW4gY+G7p2EgdGjhur8gZ2nhu5tpLCBjw6FjaCDDoXAgdsOgbyBzw6F1IGLhu5kgKMSQ4bqldSBMYSAxLCAyLCBUaOG6p24gZ2nhu5tpLCBBbmggaMO5bmcgdHJ1eeG7h24sIMSQ4bqldSBMYSAzLCA0KSwgY8OhYyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCDEkWnhu4F1IGtp4buHbiBjaHVuZyBjdeG7mWMuXG4gIC0gXCJI4bqhdCBuaMOibiB04buxIHPhu7HCtzxpZD7Ct1Ro4bqpbSB0cmFcIiAoxJHhu5kgc8OidSAwLCB0aOG7qSB04buxIDExKToga2jhu5FpIOG6qW4gYDzmoLjlv4PlrqHmn6U+YCAoVMOtbmggbmjhuqV0IHF1w6FuIC8gTOG7kWkgY2jGoWkgLyBWxrDhu6N0IHF1eeG7gW4pIHbDoCBkw7JuZyAxMiBcIkjhuqF0IG5ow6JuIHThu7Egc+G7se+9nEvhur90IGx14bqtblwiLlxuICAtIFwiW212dV91cGRhdGVdSOG6oXQgbmjDom4gdOG7sSBz4buxwrc8aWQ+wrdRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/blwiICh0csaw4bubYyDEkeG7i25oIG5naMSpYSBuaMOibiB24bqtdCwgdGjhu6kgdOG7sSA5OTk2KTogY8OhY2ggQUkgY+G6rXAgbmjhuq10IGto4buRaSBgSOG6oXRfbmjDom5fdOG7sV9z4buxYC5cbi0gQ+G6oyBiYSBlbnRyeSBsdcO0biB04bqvdCBz4bq1bi4gVHJhbmcgbeG7nyDEkeG6p3UgY2jhu4kgYuG6rXQgY2jDum5nIHRyb25nIGNoYXQgY2jhu41uIGjhuqF0IG5ow6JuIG7DoHksIGNoYXQga2jDoWMga2jDtG5nIGLhu4sgbOG6q24gbmfhu68gY+G6o25oLlxuLSAxIHNjcmlwdCBcIkjhuqF0IG5ow6JuIMSQ4bqldSBMYSDCtyA8aWQ+XCI6IGfhu41pIGByZWdpc3RlckRMRXh0KCdjb3JlJywgZGVmKWAgxJHhu4MgY8OzIHRo4bq7IGNo4buNbiDhu58gdHJhbmcgbeG7nyDEkeG6p3UsIGPhuqV1IHRyw7pjIGJp4bq/biAoTVZVIFpvZCksIGhp4buDbiB0aOG7iyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCBt4buZdCB0YWIgcmnDqm5nIHRyw6puIHRoYW5oIHRy4bqhbmcgdGjDoWkuIENoYXQga2jDtG5nIGNo4buNbiBo4bqhdCBuaMOibiBuw6B5IHRow6wgc2NyaXB0IHThu7Eg4bqpbi5cbi0gaWQ6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmcsIGtow7RuZyB0csO5bmcgYuG6o3kgaOG6oXQgbmjDom4gc+G6tW4gY8OzIChW4bqhbiBOacOqbiBI4bqvYyBN4bqhYywgVG/DoG4gVmnDqm4gR2lhIEjDoG8sIFRo4bqnbiBHaeG7m2kgw5QgTmhp4buFbSwgVOG7kSBHaeG6o20gQ+G6p3UgS2jDtG5nLCBDaMawIFRo4bqnbiBWw6J5IFhlbSwgWSBRdWFuIFR1IExhLCBDaMawIFRoacOqbiBMaeG7h3AgVHLGsOG7nW5nLCBUaeG7gW4gVHLhuqduIEjhu5NpIEjGsOG7n25nKSBoYXkgXCJLaMO0bmcgaOG6oXQgbmjDom5cIi4iLCJwbGFjZWhvbGRlciI6IlbDrSBk4bulOiBo4bqhdCBuaMOibiBcIlRoacOqbiBDxqEgw4FtIFBow6FjaFwiLiBN4buXaSDEkcOqbSB0csSDbmcgdHLDsm4gdHLEg25nIG5vbiwgY8aw4budbmcgZ2nhuqMgdG/DoG4gxJHhuqFpIGzhu6VjIHbDoG8gcGhpw6puIMSR4bqldSBnacOhIG3DuSB0cm9uZyB0aW5oIHRo4bqnbiBjaGkgaOG6o2ksIGTDuW5nIHRo4bq7IHRoacOqbiBjxqEgxJHhuqV1IGzhuqV5IHTDrG5oIGLDoW8gdsOgIGvhu7MgdHLDom47IGjhur90IHRo4bq7IHRow6wgYuG7iyDEkWVtIGvDvSDhu6ljIHJhIMSR4bqldSBnacOhLiBHaWFvIGRp4buHbiB0YWcgY2jDrW5oIHbEg24gdsOgIHRoYW5oIHRy4bqhbmcgdGjDoWkgdGhlbyBraeG7g3Ugc8OybmcgYuG6oWMgdGjhursgdHJlIHbDoG5nIHThu5FpLiIsInByb21wdCI6IkLhuqFuIGzDoCBraeG6v24gdHLDumMgc8awIG3hu58gcuG7mW5nIGzDonUgbsSDbSBj4bunYSB0aOG6uyBTaWxseVRhdmVybiBcIlbFqSB0cuG7pSDEkOG6pXUgTGFcIiAoYuG6o24gdGnhur9uZyBWaeG7h3Q7IGTDuW5nIFRhdmVybiBIZWxwZXIgdsOgIGjhu4cgYmnhur9uIE1WVSBab2QpLlxuSMOjeSBsw6BtIHRoZW8gw70gdMaw4bufbmcgY+G7p2EgdMO0aSB2w6AgdHXDom4gdGjhu6cgdHV54buHdCDEkeG7kWkgXCJI4bujcCDEkeG7k25nIG3hu58gcuG7mW5nIGjhuqF0IG5ow6JuIHThu7Egc+G7sSDigJMgdGjhursgVmnhu4d0IHYxXCIgZMaw4bubaSDEkcOieSDEkeG7gyB2aeG6v3QgdHLhu41uIGLhu5kgbeG7mXQgaOG6oXQgbmjDom4gdOG7sSBz4buxLiBN4buNaSB2xINuIGLhuqNuIGNobyBuZ8aw4budaSBjaMahaSB2w6AgY2hvIEFJIGNoxqFpIGdhbWUgxJHhu4F1IHZp4bq/dCBi4bqxbmcgdGnhur9uZyBWaeG7h3QuXG5cbj09PT09PT09PT09PT09PT09PT09XG7DnSB0xrDhu59uZyB2w6AgcGhvbmcgY8OhY2ggY+G7p2EgdMO0aVxuPT09PT09PT09PT09PT09PT09PT1cbnt7WV9UVU9OR319XG5cbj09PT09PT09PT09PT09PT09PT09XG7EkOG7i25oIGThuqFuZyBjw6J1IHRy4bqjIGzhu51pIChi4bqvdCBideG7mWMsIHRo4bq7IHThu7EgxJHhu41jIGPDoWMgZMOybmcgxJHDoW5oIGThuqV1IG7DoHkpXG49PT09PT09PT09PT09PT09PT09PVxuVHLGsOG7m2MgaOG6v3QgbGnhu4d0IGvDqiBuZ+G6r24gY8OhYyB0csaw4budbmcgYmnhur9uLCBi4bqtYy9uZ8aw4buhbmcgdsOgIHRhZyBjaMOtbmggdsSDbiBi4bqhbiB0aGnhur90IGvhur8uIFNhdSDEkcOzIHh14bqldCDEkcO6bmcgNCBraOG7kWkgdGhlbyBt4bqrdSwgbeG7l2kgZMOybmcgxJHDoW5oIGThuqV1IMSR4bupbmcgcmnDqm5nIG3hu5l0IGTDsm5nLCBraMO0bmcgxJHhurd0IHRyb25nIGto4buRaSBtw6M6XG48PDxNT0R8Y29yZXw8aWQ+Pj5cbjw8PEZJTEU6dGhpZXQtbGFwPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBUaGnhur90IGzhuq1wKVxuPDw8RU5EOnRoaWV0LWxhcD4+PlxuPDw8RklMRTp0aGFtLXRyYT4+PlxuKG7hu5lpIGR1bmcgZW50cnkgVGjhuqltIHRyYSlcbjw8PEVORDp0aGFtLXRyYT4+PlxuPDw8RklMRTpxdXktdGFjPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/bilcbjw8PEVORDpxdXktdGFjPj4+XG48PDxGSUxFOnNjcmlwdD4+PlxuKHRvw6BuIGLhu5kgbcOjIEphdmFTY3JpcHQgY+G7p2Egc2NyaXB0LCBk4bqhbmcgRVMgTW9kdWxlLCBraMO0bmcgYuG7jWMgSlNPTiwga2jDtG5nIGVzY2FwZSlcbjw8PEVORDpzY3JpcHQ+Pj5cbktow7RuZyB2aeG6v3QgSlNPTiB3b3JsZGJvb2sgaGF5IEpTT04gc2NyaXB0OiB0w6puIGVudHJ5LCB24buLIHRyw60sIMSR4buZIHPDonUsIHRo4bupIHThu7EsIHRy4bqhbmcgdGjDoWkgYuG6rXQvdOG6r3QgdsOgIHTDqm4gc2NyaXB0IGRvIHRo4bq7IHThu7EgxJHhurd0LiBLaMO0bmcgbMaw4bujYyBi4bubdCBtw6MgaGF5IG7hu5lpIGR1bmcuXG5cbj09PT09PT09PT09PT09PT09PT09XG5MdeG6rXQgxJHhurd0IHTDqm4gdsOgIGtp4bq/biB0csO6YyAoa2jDtG5nIMSRxrDhu6NjIHZpIHBo4bqhbSlcbj09PT09PT09PT09PT09PT09PT09XG4xLiBpZCBj4bunYSBo4bqhdCBuaMOibiAoPGlkPik6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmcuIEtow7RuZyB0csO5bmc6IEtow7RuZyBo4bqhdCBuaMOibiwgVuG6oW4gTmnDqm4gSOG6r2MgTeG6oWMsIFRvw6BuIFZpw6puIEdpYSBIw6BvLCBUaOG6p24gR2nhu5tpIMOUIE5oaeG7hW0sIFThu5EgR2nhuqNtIEPhuqd1IEtow7RuZywgQ2jGsCBUaOG6p24gVsOieSBYZW0sIFkgUXVhbiBUdSBMYSwgQ2jGsCBUaGnDqm4gTGnhu4dwIFRyxrDhu51uZywgVGnhu4FuIFRy4bqnbiBI4buTaSBIxrDhu59uZy4gTeG7jWkgY2jhu5cgZ2hpIDxpZD4gcGjhuqNpIGdp4buRbmcgaOG7h3QgbmhhdSAoZMOybmcgTU9ELCBkZWYuaWQsIEsuYmxvY2ssIGJhci50YWIsIGdpw6EgdHLhu4sgSOG6oXRfbmjDom4pLlxuMi4gRW50cnkgVGhp4bq/dCBs4bqtcDogbHXhuq10IG7hu4FuIGPhu6dhIGjhuqF0IG5ow6JuLCBjw6FjaCDDoXAgdsOgbyBzw6F1IGLhu5kgKMSQ4bqldSBMYSAxLCDEkOG6pXUgTGEgMiwgVGjhuqduIGdp4bubaSwgQW5oIGjDuW5nIHRydXnhu4duLCDEkOG6pXUgTGEgMywgxJDhuqV1IExhIDQpLCDDvSBuZ2jEqWEgY8OhYyB0cuG7iyBz4buRIHbDoCBi4bqtYywgY8OhYyB0YWcgY2jDrW5oIHbEg24gcmnDqm5nICh2w60gZOG7pSBgPOWkqeacuj7igKY8L+Wkqeacuj5gOyBiw6puIHRyb25nIG7Dqm4gZMO5bmcgY8OhYyBkw7JuZyBcImtob8Oh772cZ2nDoSB0cuG7i1wiIHLhu5NpIHThu5tpIMSRb+G6oW4gdsSDbikgduG7m2kgdGjhu51pIMSRaeG7g20ga8OtY2ggaG/huqF0IHbDoCB2w60gZOG7pSB4deG6pXQsIGPDuW5nIMSRaeG7gXUga2nhu4duIGvDrWNoIGhv4bqhdCB0YWcgY2h1bmcgY3Xhu5ljIGA857uT5bGAPmAgKGTDsm5nIFwiTmd1ecOqbiBuaMOibiBjaOG6v3TvvZzigKZcIiwgXCJIdW5nIHRo4bun772c4oCmXCIgcuG7k2kgxJFv4bqhbiB2xINuKS4gQuG7jWMgdG/DoG4gYuG7mSBlbnRyeSB0cm9uZyBt4buZdCB0YWcgQVNDSUkgcmnDqm5nLCB2w60gZOG7pSBgPGNvcmVfdGhpZW5fY28+4oCmPC9jb3JlX3RoaWVuX2NvPmAuIEtow7RuZyBwaMOhIHRoaeG6v3QgbHXhuq10IHbGsOG7o3QgYuG6rWMgY+G7p2EgYDzlipvph4/lr7nmr5Q+YCAvIEPhuqVwIHTGsMahbmcgxJHGsMahbmcgY+G7p2EgdGjhursgY2jDrW5oLCBraMO0bmcgbMOgbSBuaMOibiB24bqtdCBs4buHY2ggdMOtbmggY8OhY2ggZ+G7kWMgKGNo4buRbmcgT09DKS5cbjMuIEVudHJ5IFRo4bqpbSB0cmEgKHRo4bq7IGtp4buDbSBjw7MgY2jhu68gYDzmoLjlv4PlrqHmn6U+YCk6IHF1eSDEkeG7i25oIG3hu5dpIGzGsOG7o3QsIHRyxrDhu5tjIGA8Y29udGVudD5gLCBwaOG6o2kgeHXhuqV0IGto4buRaSDhuqluIHbhu5tpIG5nxrDhu51pIGNoxqFpOlxuPOaguOW/g+WuoeafpT5cbuOAkFTDrW5oIG5o4bqldCBxdcOhbuOAkUMxIHPhu7Ega2nhu4duIG5ndXnDqm4gdMOhYyB2w6AgdGhp4bq/dCBsdeG6rXQgc28gc8Ohbmggc+G7qWMgbeG6oW5o4oCm772cQzIgbmjDom4gduG6rXQgY8OzIG3hurd0IGtow7RuZyBPT0PigKbvvZxDMyBraMO0bmcga2jDrSDEkcO6bmcgYuG7mSBoaeG7h24gdOG6oWnigKbvvZxDNCByYW5oIGdp4bubaSBjaOG7kW5nIHRvw6BuIHRyaeKAplxu44CQTOG7kWkgY2jGoWnjgJFQMSBo4bqhY2ggdG/DoW4gdMSDbmcgZ2nhuqNtIGNo4buJIHPhu5EgY+G7p2EgaOG6oXQgbmjDom7igKbvvZxQMiBuZ8aw4buhbmcga8OtY2ggaG/huqF0IHRhZyBjaMOtbmggdsSDbiByacOqbmfigKbvvZxQMyBj4bqjbmggYsOhbyBjw6FpIGdpw6EgLyBuZ3V5IGPGoeKApu+9nFA0IGtp4buDbSBwaMOhbiBxdXnhur90IGNodW5nIGN14buZY+KAplxu44CQVsaw4bujdCBxdXnhu4Fu44CRQTEgYsOhYyBi4buPIHbGsOG7o3QgcXV54buBbiBi4bqxbmcgbOG7nWkgbsOzaSBzdcO0bmcga2jDtG5nIGPDsyB0aOG7sWMgbOG7sWPigKbvvZxBMiBiw6FjIGLhu48gY8aw4buhbmcgw6lwIMSRaeG7gXUga2hp4buDbiBOUEPigKbvvZxBMyBiw6FjIGLhu48ga2hvw6EgbcOhdSwgbWnhu4VuIGNo4bq/dOKApu+9nEE0IGzDoSBiw6BpIHThuql5IELDoG4gVGF5IFbDoG5nIHbDoCByYW5oIGdp4bubaSBi4bqjbyBt4bqtdCAoY2jhu4kga2nhu4NtIGtoaSBjw7MgY2jhu41uIELDoG4gVGF5IFbDoG5nOyBraMO0bmcgY8OzIHRow6wgdmnhur90IFwia2jDtG5nXCIp4oCmXG48L+aguOW/g+WuoeafpT5cbnbDoCBxdXkgxJHhu4tuaCB0cm9uZyBgPGFuYWx5c2lzPmAgY+G7p2EgYDxVcGRhdGVWYXJpYWJsZT5gLCBzYXUgZMOybmcgdGjhu6kgMTEgXCJUaOG6vyBs4buxY++9nOKAplwiLCB0aMOqbSBkw7JuZyB0aOG7qSAxMiBcIkjhuqF0IG5ow6JuIHThu7Egc+G7se+9nEvhur90IGx14bqtblwiIChraMO0bmcgxJHhu5VpIHRow6wgdmnhur90IFwiRHV5IHRyw6xcIikuIEdp4buvIG5ndXnDqm4gY2jhu68gSMOhbiBj4bunYSB0YWcgYDzmoLjlv4PlrqHmn6U+YC5cbjQuIEVudHJ5IFF1eSB04bqvYyBj4bqtcCBuaOG6rXQgYmnhur9uOiB2aeG6v3QgYuG6sW5nIFlBTUwgcsO1IHLDoG5nLCBraG/DoSBn4buRYyBgSOG6oXRfbmjDom5fdOG7sV9z4buxOmAuXG4gICAtIGAvSOG6oXRfbmjDom5fdOG7sV9z4buxL0jhuqF0X25ow6JuYCBj4buRIMSR4buLbmggbMOgIFwiPGlkPlwiLCBuZ2hpw6ptIGPhuqVtIHPhu61hIGhv4bq3YyByZW1vdmUgdG/DoG4gYuG7mSBgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sWAuXG4gICAtIEPDsyB0aGF5IMSR4buVaSB0aMOsIEpTT05QYXRjaCBwaOG6o2kgY8OzIGLhuqNuIHbDoSBgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sS8uLi5gIHTGsMahbmcg4bupbmc7IGNo4buJIGTDuW5nIGFkZCAvIHJlcGxhY2UgLyByZW1vdmU7IHRow6ptIHbDoG8gY3Xhu5FpIG3huqNuZyBkw7luZyBgYWRkIC9I4bqhdF9uaMOibl904buxX3Phu7EvPHTDqm4gZGFuaCBzw6FjaD4vLWAuXG4gICAtIEdoaSByw7UgdHLGsOG7nW5nIG7DoG8gbMOgIHBow6FpIHNpbmggKGBLLmRlcml2ZWQoKWAsIHNjcmlwdCB04buxIHTDrW5oLCBBSSBraMO0bmcgdmnhur90KS5cbiAgIC0gR2hpIHLDtSBwaOG6oW0gdmksIG3hu6ljIHTEg25nIGdp4bqjbSwgY8OhY2ggeOG7rSBsw70ga2hpIGNodXnhu4NuIGLhu5kgY+G7p2EgdOG7q25nIHRyxrDhu51uZyBBSSDEkcaw4bujYyBnaGkuXG4gICAtIGAvSOG6oXRfbmjDom5fdOG7sV9z4buxL0vhur90X2Phu6VjYDogYsOsbmggdGjGsOG7nW5nIGzDoCBudWxsOyBjaOG7iSBraGkgY3Xhu5FpIGNow61uaCB2xINuIHRo4buxYyBz4buxIHh14bqldCBgPOe7k+WxgD5gIHRow6wgYHJlcGxhY2UgL0jhuqF0X25ow6JuX3Thu7Ffc+G7sS9L4bq/dF9j4bulY2AgdGjDoG5oIGB7IFwixJDDo19r4bq/dF90aMO6Y1wiOiB0cnVlLCBcIk5ndXnDqm5fbmjDom5fY2jhur90XCI6IFwiLi4uXCIsIFwiSHVuZ190aOG7p1wiOiBcIi4uLlwiLCBcIk5nw6B5XCI6IFwibmfDoHkgREQgdGjDoW5nIE1NIG7Eg20gWVlZWSDEkOG6pXUgTGEgbOG7i2NoXCIgfWAuXG4gICAtIFTDqm4ga2hvw6EgZMO5bmcgZ+G6oWNoIGTGsOG7m2kgKHbDrSBk4bulIGBUaOG6u190aGnDqm5fY8ahYCksIGtow7RuZyBk4bqldSBjw6FjaCwgdsOgIHBo4bqjaSB0csO5bmcga2jhu5twIHbhu5tpIHNjaGVtYSB0cm9uZyBzY3JpcHQuXG41LiBCaeG6v24gdHV54bq/biBjaMOtbmggxJHhu4MgxJHhu5FpIGNoaeG6v3U6XG5CaeG6v24gdHV54bq/biBjaMOtbmggYHN0YXRfZGF0YWAgY+G7p2EgdGjhursgVmnhu4d0IChjaOG7iSDEkeG7jWMgxJHhu4MgxJHhu5FpIGNoaeG6v3U7IHTDqm4ga2hvw6EgZMO5bmcgZ+G6oWNoIGTGsOG7m2ksIMSRw7puZyB04burbmcgZOG6pXUpOlxuLSBgVGjhu51pX2tow7RuZ2A6IGBC4buZX2hp4buHbl904bqhaWAgKFwixJDhuqV1IExhIDFcIiB8IFwixJDhuqV1IExhIDJcIiB8IFwiVGjhuqduIGdp4bubaVwiIHwgXCJBbmggaMO5bmcgdHJ1eeG7h25cIiB8IFwixJDhuqV1IExhIDNcIiB8IFwixJDhuqV1IExhIDRcIiksIGBOZ8OgeV90aOG6v19naeG7m2lgIChk4bqhbmcgXCJuZ8OgeSBERCB0aMOhbmcgTU0gbsSDbSBZWVlZIMSQ4bqldSBMYSBs4buLY2hcIiksIGBU4bqnbmdfdGjhu51pX2tow7RuZ2AgKFwibOG7i2NoIHPhu60gdGjhu7FjXCIgfCBcIlRo4bqnbiBnaeG7m2lcIiB8IFwidGnhu4N1IHRo4bq/IGdp4bubaVwiIHwgXCLhuqNvIGPhuqNuaFwiIHwgXCJ0aOG6vyBnaeG7m2kg4bqjb1wiKSwgYMSQ4buLYV/EkWnhu4NtYCwgYE3DoG5faGnhu4duX3ThuqFpYCwgYFTDs21fdOG6r3RfbmjhuqN5X3Ro4budaV9naWFuYC5cbi0gYE5ow6JuX3bhuq10X2Now61uaGA6IGBI4buNX3TDqm5gLCBgR2nhu5tpX3TDrW5oYCAoXCJuYW1cIiB8IFwibuG7r1wiIHwgXCJraMOhY1wiKSwgYFR14buVaWAsIGBYdeG6pXRfdGjDom5gIChcIm5ow6JuIGxv4bqhaVwiIHwgXCJo4buTbiB0aMO6XCIpLCBgVGjDom5fcGjhuq1uX25ndXnDqm5fdMOhY2AsIGBMYWlfbOG7i2NoYCAoXCJuZ8aw4budaSBi4bqjbiDEkeG7i2FcIiB8IFwibmfGsOG7nWkgeHV5w6puIGtow7RuZ1wiKSwgYFRow6JuX3Bo4bqtbmAsIGBUaOG6v19s4buxY2AsIGBD4bqlcF9o4buTbl9s4buxY2AsIGBOacOqbl9o4bqhbl90dV92aWAsIGBD4bqlcF90xrDGoW5nX8SRxrDGoW5nYCAocGjDoWkgc2luaCwgY2jhu4kgxJHhu41jKSwgYFTDoGlfbmd1ecOqbmAgeyBgS2jDrV9odXnhur90YCwgYEjhu5NuX2zhu7FjYCwgYEjhu5NuX2zhu7FjX3Thu5FpX8SRYWAsIGBUaW5oX3Ro4bqnbmAgfSwgYFRpbmhfdGjhuqduX2zhu7FjYCB7IGDEkGnhu4NtX3Phu5FgLCBgQ+G6o25oX2dp4bubaWAgfSwgYFbDtV9o4buTbmAgKHThu6sgxJFp4buDbiB0aGVvIHTDqm4gdsO1IGjhu5NuOiBgSMOsbmhfdGjDoWlgLCBgUGjhuqltX2No4bqldGAsIGBI4buTbl9ob8OgbmAgW3sgYE5pw6puX2jhuqFuYCwgYE5ndeG7k25gLCBgSOG7k25fa+G7uWAgfV3igKYpLCBgSOG7k25fY+G7kXRgICh04burIMSRaeG7g24gdGhlbyBi4buZIHbhu4s7IGLhu5kgduG7iyDEkcOjIGPDsyBraMO0bmcgxJHGsOG7o2MgZ2hpIMSRw6gpLCBgTsSDbmdfbOG7sWNfdGhpw6puX3Bow7pgLCBgTMSpbmhfduG7sWNgLCBgQ8O0bmdfcGjDoXBgLCBgSGnhu4d1X+G7qW5nX8SRYW5nX2PDs2AgKHThu6sgxJFp4buDbiB0aGVvIHTDqm4gaGnhu4d1IOG7qW5nKSwgYFRyYW5nX2Lhu4tgIHsgYMSQ4bqldV9raOG6o2lgLCBgQ8ahX2dpw6FwYCwgYEjhu5NuX8SR4bqhb19raMOtYCB9LCBgTmdo4buBX3Bo4bulYCwgYFRo4bqnbl/EkeG7k2AgeyBgVGjhuqduX3bhu4tgLCBgRMOjX3Ro4bqnbmAsIGBUaOG6p25fa2jhuqNvYCB9LCBgS2jDrV924bqtbmAgKHThu6sgxJFp4buDbiB04burIMSRaeG7gXUpLlxuLSBgTmjDom5fduG6rXRgOiB04burIMSRaeG7g24gYE5ow6JuX3bhuq10Wzx0w6puIMSR4bqneSDEkeG7pz5dYCwgbeG7l2kgbmfGsOG7nWkgY8OzIGDEkOG7mV9o4bqjb19j4bqjbWAgKC0yMDDigKYyMDApLCBgR2lhaV/EkW/huqFuX2jhuqNvX2PhuqNtYCAocGjDoWkgc2luaCksIGBUw6xuaF/DvWAgKDDigKYxMDAgaG/hurdjIG51bGwpLCBgQ8OzX23hurd0YCwgYFbhu4tfdHLDrWAsIGBD4bqjbV94w7pjYCwgYEPhuqVwX2jhu5NuX2zhu7FjYOKApiAodMOqbiDEkeG6p3kgxJHhu6cgdHLDuW5nIHbhu5tpIGVudHJ5IG5ow6JuIHbhuq10KS5cbi0gYERhbmhfduG7jW5nX3Ro4bq/X2zhu7FjYCAodOG7qyDEkWnhu4NuIHRo4bq/IGzhu7FjOiBgRGFuaF924buNbmdgLCBgVGjDom5fcGjhuq1uYCksIGBWw61fdGnhu4FuYCAoxJDhuqV1IExhIDHigJMyOiB0aeG7gW4gaOG7k24gdOG7hzsgxJDhuqV1IExhIDPigJM0OiB0aeG7gW4gbGnDqm4gYmFuZzsgVGjhuqduIGdp4bubaSAvIEFuaCBow7luZyB0cnV54buHbiBnaeG7ryB7fSB2w6AgdMOgaSB24bqtdCB2w6BvIEjDoG5oIHRyYW5nKSwgYEjDoG5oX3RyYW5nYCAodOG7qyDEkWnhu4NuIHbhuq10IHBo4bqpbTogYFBow6JuX2xv4bqhaWAsIGBT4buRX2zGsOG7o25nYCwgYEdoaV9jaMO6YCksIGBDaGnhur9uX8SR4bqldWAuXG4tIGBOaMOibl924bqtdF9jaMOtbmguSHV54bq/dF9t4bqhY2hgICgyLjA7IGPFqW5nIGPDsyDhu58gYE5ow6JuX3bhuq10Wy4uLl1gIHbDoCDEkeG7kWkgdGjhu6cgdHJvbmcgYENoaeG6v25fxJHhuqV1YCk6IHThu6sgxJFp4buDbiB0aGVvIHTDqm4gaHV54bq/dCBt4bqhY2gsIG3hu5dpIG3hu6VjIGBIdXnhur90X2jhu4dgLCBgTmd14buTbl924buLYCAoXCJ0aHXhu7cgbmd1ecOqblwiIHwgXCLEkcOtY2ggbmd1ecOqblwiIHwgXCJ2xrDGoW5nIG3huqFjaFwiIHwgXCJjaMOibiBt4bqhY2hcIiB8IFwiY2hpIG3huqFjaFwiIHwgXCJkxrAgbeG6oWNoXCIpLCBgTuG7k25nX8SR4buZYCAoMOKApjEwMCksIGBU4bqnbmdfdGjhu6ljX3Thu4luaGAsIGBHaeG7m2lfaOG6oW5fdGjhu6ljX3Thu4luaGAgdsOgIGBQaOG6qW1fZ2lhaWAgKHBow6FpIHNpbmgsIGNo4buJIMSR4buNYzogXCJ0aMOhaSBzxqFcIiDigKYgXCJwaMOgbSBodXnhur90XCIpLCBgTmd14buTbmAsIGBCaeG6v25fdOG7q2AsIGBUaGnDqm5fcGjDumAsIGBOZ8OgeV9uaOG6rW5gLiDDgXAgY2jhur8gaHV54bq/dCBt4bqhY2ggZG8gc2NyaXB0IHTDrW5oIChgw4FwX2No4bq/X2h1eeG6v3RfbeG6oWNoYCwgYFF1YW5faOG7h19odXnhur90X23huqFjaGApLCBtb2QgY2jhu4kgxJHhu41jLlxuLSBgVMO0bmdfbcO0bmAgKDIuMDsgbnVsbCBraGkgY2jGsGEgY8OzIHTDtG5nIG3DtG4pOiBgVMOqbmAsIGBIw6xuaF90aOG7qWNfdOG7lV9jaOG7qWNgLCBgTmd14buTbmAsIGBNw7RuX3Bob25nYCwgYFRyw7pfxJHhu4thYCwgYFTDtG5nX2No4bunYCwgYENo4bupY1924buLX25ow6JuX3bhuq10X2Now61uaGAsIGBIxrBuZ19zdXlgLCBgTuG7mWlfdMOsbmhgLCBgVGhhbmhfdGjhur9gLCBgTmjDom5fdMOibWAsIGBDw7RuZ19raOG7kWAgeyBgVGnhu4FuYCwgYFbhuq10X3TGsGAgfSwgYEtp4bq/bl90csO6Y2AsIGBT4bqjbl9uZ2hp4buHcGAsIGBDw7RuZ190csOsbmhgLCBgVHJ1eeG7gW5fdGjhu6thX3TDtG5nX23DtG5gIHsgYFbDtV9o4buTbmAsIGBDw7RuZ19waMOhcGAsIGBUcuG6pW5fdMO0bmdfY2hpX2LhuqNvYCwgYFThu5VfaHXhuqVuYCB9LCBgTcO0bl9uaMOibmAsIGBU4buVX3Bo4bqjYCwgYEJpw6puX25pw6puYCwgYEzhu4duaF90w7RuZ19tw7RuYCwgYEdoaV9jaMOpcF90cnV54buBbl90aOG7q2FgLiBTY3JpcHQgdOG7sSB0w61uaCB2w6AgZ2hpIMSRw6ggYFRo4buxY19s4buxY2AsIGBW4buLX2dpYWlgLCBgVGh1X2NoaWAsIHRp4bq/biDEkeG7mSBjw7RuZyB0csOsbmgsIGvhur90IHRvw6FuIHRow6FuZzogbW9kIGtow7RuZyB04buxIHZp4bq/dCBjw6FjIHRyxrDhu51uZyBuw6B5LCBtdeG7kW4g4bqjbmggaMaw4bufbmcgdMO0bmcgbcO0biB0aMOsIHTDoWMgxJHhu5luZyBxdWEgY2jDrW5oIHbEg24gKHRo4bq7IGA85a6X5YqhPmApIGhv4bq3YyB0csaw4budbmcgdGjGsOG7nW5nIG5oxrAgYFRoYW5oX3Ro4bq/YCwgYE5ow6JuX3TDom1gLlxuLSBgTmjhuq9jX25o4bufX2Phu6dhX3NjcmlwdGAgKDIuMCk6IGRhbmggc8OhY2ggbmjhuq9jIHZp4buHYyBzY3JpcHQgZ+G7rWkgQUkgbeG7l2kgbMaw4bujdCwgc2NyaXB0IHZp4bq/dCBs4bqhaSB0b8OgbiBi4buZIG3hu5dpIGzGsOG7o3Q7IG1vZCBraMO0bmcgZ2hpIHbDoG8uXG4tIGBI4bqhdF9uaMOibl904buxX3Phu7FgIChraOG7kWkgY+G7p2EgaOG6oXQgbmjDom4gxJFhbmcgY2jhu41uOyBsdcO0biBjw7MgYEjhuqF0X25ow6JuYCA9IGlkKSB2w6AgYELDoG5fVGF5X1bDoG5nYCAoa2jhu5FpIGPhu6dhIELDoG4gVGF5IFbDoG5nIMSRYW5nIGNo4buNbjsgbHXDtG4gY8OzIGBMb+G6oWlgID0gaWQpLlxuLSBEw7JuZyBgPGFuYWx5c2lzPmAgY+G7p2EgYDxVcGRhdGVWYXJpYWJsZT5gOiBkw7JuZyB0aOG7qSAxMSBsw6AgXCJUaOG6vyBs4buxY++9nOKAplwiOyBo4bqhdCBuaMOibiB04buxIHPhu7EgdGjDqm0gZMOybmcgMTIgXCJI4bqhdCBuaMOibiB04buxIHPhu7HvvZxL4bq/dCBsdeG6rW5cIiwgQsOgbiBUYXkgVsOgbmcgdGjDqm0gZMOybmcgXCJCw6BuIFRheSBWw6BuZ++9nEvhur90IGx14bqtblwiIChraMO0bmcgxJHhu5VpIHRow6wgdmnhur90IFwiRHV5IHRyw6xcIikuXG42LiBTY3JpcHQ6IGLhuq90IMSR4bqndSBi4bqxbmcgxJFv4bqhbiBraOG7n2kgxJHhu5luZyBjaMOtbmggdGjhu6ljIHNhdSAoY2jDqXAgbmd1ecOqbiB2xINuLCBraMO0bmcgc+G7rWEgY2jhu68gbsOgbyk6XG5gYGBqc1xuaW1wb3J0IHsgcmVnaXN0ZXJNdnVTY2hlbWEgfSBmcm9tICdodHRwczovL3Rlc3RpbmdjZi5qc2RlbGl2ci5uZXQvZ2gvU3RhZ2VEb2cvdGF2ZXJuX3Jlc291cmNlL2Rpc3QvdXRpbC9tdnVfem9kLmpzJztcblxuY29uc3QgVyA9ICgoKSA9PiB7IHRyeSB7IHJldHVybiB3aW5kb3cucGFyZW50ICYmIHdpbmRvdy5wYXJlbnQgIT09IHdpbmRvdyAmJiB3aW5kb3cucGFyZW50LmRvY3VtZW50ID8gd2luZG93LnBhcmVudCA6IHdpbmRvdzsgfSBjYXRjaCB7IHJldHVybiB3aW5kb3c7IH0gfSkoKTtcbmZ1bmN0aW9uIHJlZ2lzdGVyRExFeHQodHlwZSwgZGVmKSB7XG4gIGNvbnN0IHBheWxvYWQgPSB7IHR5cGUsIGRlZiwgc2NyaXB0V2luOiB3aW5kb3csIHJlZ2lzdGVyTXZ1U2NoZW1hIH07XG4gIGlmIChXLkRMRXh0ICYmIHR5cGVvZiBXLkRMRXh0LnJlZ2lzdGVyID09PSAnZnVuY3Rpb24nKSByZXR1cm4gVy5ETEV4dC5yZWdpc3RlcihwYXlsb2FkKTtcbiAgKFcuX19ETF9FWFRfUVVFVUVfXyB8fCAoVy5fX0RMX0VYVF9RVUVVRV9fID0gW10pKS5wdXNoKHBheWxvYWQpO1xufVxuYGBgXG4gICBy4buTaSBn4buNaSBgcmVnaXN0ZXJETEV4dCgnY29yZScsIGRlZilgLiBDw6FjIHRyxrDhu51uZyBj4bunYSBgZGVmYCAodMOqbiB0csaw4budbmcgcGjhuqNpIMSRw7puZyB04burbmcga8O9IHThu7EsIGvhu4MgY+G6oyBjw6FjIHTDqm4gY2jhu68gSMOhbik6XG4gICAtIGBpZGA6ICc8aWQ+JyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg5YWo5ZCNYDogJzxpZD4gwrcgPHBo4bulIMSR4buBIG5n4bqvbj4nIChi4bqvdCBideG7mWMsIGhp4buHbiB0csOqbiB0aOG6uyBjaOG7jW4g4bufIHRyYW5nIG3hu58gxJHhuqd1KVxuICAgLSBg6aKYYDogJzxwaOG7pSDEkeG7gSBuZ+G6r24+JyAodHXhu7MgY2jhu41uKVxuICAgLSBg5byVYDogJ23hu5l0IGPDonUgcGjDoW4gw70gY+G6o25oLCBkxrDhu5tpIDYwIGvDvSB04buxJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg6L+wYDogJ2dp4bubaSB0aGnhu4d1IGzhu5FpIGNoxqFpIGNobyBuZ8aw4budaSBjaMahaSwga2hv4bqjbmcgMTUw4oCTMjUwIGvDvSB04buxJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBg562+YDogWyduaMOjbiAxJywgJ25ow6NuIDInLCAnbmjDo24gMyddIChi4bqvdCBideG7mWMsIDHigJMzIHThu6sga2hvw6Egbmfhuq9uKVxuICAgLSBgTcOgdV9z4bqvY2A6IHsgazE6ICcjbcOgdSBzw6FuZyBjaMOtbmgnLCBrMjogJyNtw6B1IG7hu4FuIHThu5FpJywgazM6ICcjbcOgdSDEkWnhu4NtIG5o4bqlbicgfSAoYuG6r3QgYnXhu5ljKVxuICAgLSBgSG9hX3bEg25gOiBjaHXhu5dpIFNWRyBu4buBbiBjaG8gdGjhursgY2jhu41uICh0deG7syBjaOG7jW47IGPhuqVtIGA8c2NyaXB0PmAgdsOgIHRodeG7mWMgdMOtbmggYG9uKmApXG4gICAtIGBH4bujaV/DvWA6IHR14buzIGNo4buNbiBgKGRyYWZ0KSA9PiBzdHJpbmdgLCBkw7JuZyBjaOG7ryBuaOG7jyBraGkgbmfGsOG7nWkgY2jGoWkgY2jhu41uIGjhuqF0IG5ow6JuIG7DoHkg4bufIHRyYW5nIG3hu58gxJHhuqd1XG4gICAtIGBLaOG7kWlfYmFuX8SR4bqndWA6IHR14buzIGNo4buNbiBgKGRyYWZ0KSA9PiAoeyBI4bqhdF9uaMOibjogJzxpZD4nLCAuLi5nacOhIHRy4buLIGto4bufaSDEkeG6p3UgfSlgLCBnaGkgdsOgbyBgc3RhdF9kYXRhLkjhuqF0X25ow6JuX3Thu7Ffc+G7sWAga2hpIGzhuq1wIGjhu5Mgc8ahXG4gICAtIGBzY2hlbWFgOiBi4bqvdCBideG7mWMgYCh6LCBLKSA9PiBLLmJsb2NrKCc8aWQ+Jywgc2hhcGUsIGZpbmlzaClgLiBLIGRvIHRo4bq7IGN1bmcgY+G6pXAsIHThu7EgbMO5aSB24buBIG3hurdjIMSR4buLbmgga2hpIEFJIGdoaSBzYWkga2nhu4N1OlxuICAgICAtIGBLLmludCht4bq3Y1/EkeG7i25oLCBuaOG7j19uaOG6pXQgPSAwLCBs4bubbl9uaOG6pXQgPSAxMDApYFxuICAgICAtIGBLLnN0ciht4bq3Y1/EkeG7i25oID0gJycsIHPhu5FfY2jhu69fdOG7kWlfxJFhID0gMClgXG4gICAgIC0gYEsucGljayhbJ2dpw6EgdHLhu4sgQScsICdnacOhIHRy4buLIEInXSwgJ23hurdjIMSR4buLbmgnKWBcbiAgICAgLSBgSy5saXN0KHsgdHLGsOG7nW5nMTogSy5zdHIoKSwgdHLGsOG7nW5nMjogSy5pbnQoMCkgfSwgc+G7kV9t4bulY1904buRaV/EkWEpYFxuICAgICAtIGBLLmRlcml2ZWQoKWAgKGNo4buXIGdp4buvIHRyxrDhu51uZyBwaMOhaSBzaW5oOyB0w61uaCB0cm9uZyBgZmluaXNoKGMpYCBy4buTaSB0cuG6oyBgeyAuLi5jLCB0csaw4budbmc6IC4uLiB9YClcbiAgICAgLSBgSy5lbmRpbmcoKWAgKGNodW5nIGN14buZYyBjaHXhuqluOiBiw6xuaCB0aMaw4budbmcgbnVsbCwga2hpIGvhur90IHRow7pjIGB7IMSQw6Nfa+G6v3RfdGjDumM6IHRydWUsIE5ndXnDqm5fbmjDom5fY2jhur90LCBIdW5nX3Ro4bunLCBOZ8OgeSB9YDsgdGjhursgdOG7sSBraG/DoSBjaGF0KVxuICAgLSBgb25VcGRhdGVkYDogdHXhu7MgY2jhu41uIGAoa2jhu5FpX2jhuqF0X25ow6JuLCBzdGF0X3NhdSwgc3RhdF90csaw4bubYykgPT4gdm9pZCB8IG9iamVjdGAsIGNo4bqheSBzYXUgbeG7l2kgbMaw4bujdCBj4bqtcCBuaOG6rXQgYmnhur9uXG4gICAtIGBwYWdlYDogYuG6r3QgYnXhu5ljIGAoeyBXLCBELCBLIH0pID0+ICh7IGNzcywgYmxvY2tzLCBiYXIgfSlgOlxuICAgICAtIEsgY+G7p2EgdHJhbmc6IGBLLmNvcmVPZihzdGF0KWAgKGzhuqV5IGBzdGF0LkjhuqF0X25ow6JuX3Thu7Ffc+G7sWApLCBgSy5taW5lKHN0YXQpYCwgYEsubnVtKHYsIG3hurdjX8SR4buLbmgpYCwgYEsuY2xhbXAodiwgbG8sIGhpKWAsIGBLLmxpc3QodilgLCBgSy50aWVyT2YoW1tuZ8aw4buhbmcgZ2nhuqNtIGThuqduLCAndMOqbiBi4bqtYyddLCDigKZdLCBnacOhX3Ry4buLKWAsIGBLLnBhcnNlQmxvY2soaW5uZXIsIFtdKWAgKHTDoWNoIGPDoWMgZMOybmcgXCJraG/Doe+9nGdpw6EgdHLhu4tcIiDEkeG6p3Uga2jhu5FpOiBgeyBtZXRhLCB0YWdzLCBib2R5IH1gKSwgYEsucGFydChzdGF0KWAsIGBLLmRhdGUoc3RhdClgLCBgSy5lbmRpbmdPZihpbm5lcilgLCBgSy5lbmRlZChraOG7kWkpYC5cbiAgICAgLSBMxrB1IMO9IGBLLnBhcnNlQmxvY2tgOiBraG/DoSB0cm9uZyBgbWV0YWAgY8OzIHRo4buDIGzDoCBuaMOjbiBjw7MgZOG6pXUgY8OhY2ggKFwiVGjhursgdGhpw6puIGPGoVwiKSwgdMOqbiBjw7MgZ+G6oWNoIGTGsOG7m2kgaG/hurdjIGNo4buvIEjDoW4gdHXhu7MgQUkgY2jGoWkgZ2FtZSB2aeG6v3QuIEjDo3kgY2h14bqpbiBob8OhIHRyxrDhu5tjIGtoaSDEkeG7jWM6IMSR4buVaSBk4bqldSBjw6FjaCB0aMOgbmggZ+G6oWNoIGTGsOG7m2kgdsOgIHNvIGtow7RuZyBwaMOibiBiaeG7h3QgaG9hIHRoxrDhu51uZy5cbiAgICAgLSBgY3NzYDogY2h14buXaSBDU1MsIGTDuW5nIHRp4buBbiB04buRIGzhu5twIHJpw6puZyAodsOtIGThu6UgYC5kbGMtdGMtYCksIGPhuqVtIGZvbnQgaGF5IOG6o25oIHThuqNpIHThu6sgbmdvw6BpOyB0w7RuIHRy4buNbmcgYFtkYXRhLWRscC1tb3Rpb249XCJyZWR1Y2VkXCJdYCwgYFtkYXRhLWRscC1tb3Rpb249XCJvZmZcIl1gIHbDoCBgcHJlZmVycy1yZWR1Y2VkLW1vdGlvbmAuXG4gICAgIC0gYGJsb2Nrc2A6IGB7IHTDqm5fdGFnOiB7IHJlbmRlcihzZWcsIGtpdCkgeyDigKYgfSB9IH1gIGNobyBt4buXaSB0YWcgY2jDrW5oIHbEg24gcmnDqm5nIHbDoCBg57uT5bGAYC4gYHNlZyA9IHsgdGFnLCBpbm5lciwgY2xvc2VkIH1gOyBga2l0ID0geyBoLCBzdiwgc3ViLCBlbnYsIHBsYXlBdCB9YC4gRMO5bmcgYGtpdC5oKCdkaXYnLCB7IGNsYXNzOiAn4oCmJywgdGV4dDogJ+KApicgfSwgLi4uY29uKWAgxJHhu4MgdOG6oW8gRE9NOyB0dXnhu4d0IMSR4buRaSBraMO0bmcgZ2jDqXAgYGlubmVySFRNTGAgdOG7qyBjaOG7ryBj4bunYSBjaMOtbmggdsSDbjsgYGtpdC5zdWIoYm9keSlgIGThu7FuZyDEkW/huqFuIHbEg24gY2h14bqpbjsgYGtpdC5lbnYuc3RhdGAgbMOgIGJp4bq/biBj4bunYSB04bqnbmcgxJHDsy5cbiAgICAgLSBgYmFyYDogYHsgdGFiOiAnPGlkPicsIGljb25QYXRoOiAncGF0aCBTVkcgMjR4MjQnLCBwYWdlKHN0YXQsIGtpdCkgeyByZXR1cm4ga2l0Lmgo4oCmKTsgfSwgZG9jayhzdGF0LCBraXQpIHsgcmV0dXJuIGtpdC5oKCdzcGFuJywg4oCmKTsgfSB9YC5cbiAgIC0gTeG7jWkgY2jhu68gaGnhu4duIGNobyBuZ8aw4budaSBjaMahaSB0cm9uZyBzY3JpcHQgdmnhur90IGLhurFuZyB0aeG6v25nIFZp4buHdC5cblxuSMOjeSB0cuG6oyBs4budaSB0aGVvIMSRw7puZyBcIsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWlcIiDhu58gdHLDqm4uIiwic2FtcGxlIjoiY29uc3QgVElFUlMgPSBbWzgwLCAnQ2jhuqVwIGPhu50gdGhpw6puIGPGoSddLCBbNDAsICdWw6BvIGN14buZYyDEkeG6t3QgcXXDom4nXSwgWzAsICdC4bulaSBuZ2/DoGkgY3Xhu5ljJ11dO1xuY29uc3Qgbm9ybSA9IChtKSA9PiBPYmplY3QuZnJvbUVudHJpZXMoT2JqZWN0LmVudHJpZXMobSB8fCB7fSkubWFwKChbaywgdl0pID0+IFtrLnRyaW0oKS5yZXBsYWNlKC8gKy9nLCAnXycpLCB2XSkpO1xuXG5yZWdpc3RlckRMRXh0KCdjb3JlJywge1xuICBpZDogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCcsXG4gIOWFqOWQjTogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCDCtyDEkOG6pXUgZ2nDoSBtw7kgc8OzYyB24buNbmcnLFxuICDpopg6ICfEkOG6pXUgZ2nDoSBtw7kgc8OzYyB24buNbmcnLFxuICDlvJU6ICdW4bqhbiB24bqtdCDEkeG7gXUgY8OzIGdpw6Egc8OgbiwgY2jhu4kgbMOgIHRyxrDhu5tjIGtoaSBiw7phIGfDtSBraMO0bmcgYWkgYmnhur90IHRo4bq7IMSR4bq3dCBsw6AgbeG6oW5nIGPhu6dhIGFpLicsXG4gIOi/sDogJ03hu5dpIMSRw6ptIHRyxINuZyB0csOybiB0csSDbmcgbm9uIG3hu58gcGhpw6puIMSR4bqldSBnacOhIG3DuSB0cm9uZyB0aW5oIHRo4bqnbiBjaGkgaOG6o2ksIGTDuW5nIHRo4bq7IHRoacOqbiBjxqEgdHJhbmggdMOsbmggYsOhbyB2w6Aga+G7syB0csOibjsgdGnDqnUgcXXDoSBz4buRIHRo4bq7IHRow6wgcGjhuqNpIGPhuqdtIGPhu5Ega8O9IOG7qWMgdsOgIG5ow6JuIHF14bqjIGPhu6dhIGNow61uaCBtw6xuaC4nLFxuICDnrb46IFsnxJDhuqV1IGdpw6EgbcO5JywgJ0PhuqdtIGPhu5EgbmjDom4gcXXhuqMnLCAnU8OzYyB24buNbmcnXSxcbiAgTcOgdV9z4bqvYzogeyBrMTogJyNFMEIzNTQnLCBrMjogJyMxODEyMEInLCBrMzogJyNGRkYwQzInIH0sXG4gIEto4buRaV9iYW5fxJHhuqd1OiAoKSA9PiAoeyBI4bqhdF9uaMOibjogJ1RoacOqbiBDxqEgw4FtIFBow6FjaCcsIFRo4bq7X3RoacOqbl9jxqE6IDMwLCBHaGlfY2jDqXBfY+G6p21fY+G7kTogW10sIEvhur90X2Phu6VjOiBudWxsIH0pLFxuICBzY2hlbWEoeiwgSykge1xuICAgIHJldHVybiBLLmJsb2NrKCdUaGnDqm4gQ8ahIMOBbSBQaMOhY2gnLCB7XG4gICAgICBUaOG6u190aGnDqm5fY8ahOiBLLmludCgzMCwgMCwgMTAwKSxcbiAgICAgIELhuq1jX2do4bq/OiBLLmRlcml2ZWQoKSxcbiAgICAgIEdoaV9jaMOpcF9j4bqnbV9j4buROiBLLmxpc3QoeyBNw7NuX8SR4bqldV9nacOhOiBLLnN0cignJywgMjQpLCBDw6FpX2dpw6E6IEsuc3RyKCcnLCA0MCksIE5nw6B5OiBLLnN0cignJywgNDApIH0sIDgpLFxuICAgICAgS+G6v3RfY+G7pWM6IEsuZW5kaW5nKCksXG4gICAgfSwgKGMpID0+ICh7IC4uLmMsIELhuq1jX2do4bq/OiAoVElFUlMuZmluZCgoW2xvXSkgPT4gYy5UaOG6u190aGnDqm5fY8ahID49IGxvKSB8fCBUSUVSU1syXSlbMV0gfSkpO1xuICB9LFxuICBwYWdlKHsgSyB9KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNzczogJy5kbGMtdGMtYm94e3BhZGRpbmc6MTRweDtiYWNrZ3JvdW5kOiMxODEyMEI7Y29sb3I6I0Y1RUJENjtib3JkZXI6MXB4IHNvbGlkIHJnYmEoMjI0LDE3OSw4NCwuNDUpfSAuZGxjLXRjLWR7ZGlzcGxheTppbmxpbmUtZmxleDtnYXA6NHB4O3BhZGRpbmc6MCA3cHg7aGVpZ2h0OjIycHg7YWxpZ24taXRlbXM6Y2VudGVyO2JhY2tncm91bmQ6I0UwQjM1NDtjb2xvcjojMTgxMjBCO2ZvbnQ6NzAwIDExcHggbW9ub3NwYWNlfScsXG4gICAgICBibG9ja3M6IHtcbiAgICAgICAg5pqX5ouNOiB7XG4gICAgICAgICAgcmVuZGVyKHNlZywga2l0KSB7XG4gICAgICAgICAgICBjb25zdCBiID0gSy5wYXJzZUJsb2NrKHNlZy5pbm5lciwgW10pO1xuICAgICAgICAgICAgY29uc3QgbWV0YSA9IG5vcm0oYi5tZXRhKTtcbiAgICAgICAgICAgIHJldHVybiBraXQuaCgnc2VjdGlvbicsIHsgY2xhc3M6ICdkbGMtdGMtYm94JyB9LFxuICAgICAgICAgICAgICBraXQuaCgnYicsIHsgdGV4dDogJ1RoacOqbiBjxqEgw6FtIHBow6FjaCDCtyAnICsgKG1ldGEuVGnDqnVfxJHhu4EgfHwgJ0LDumEgZ8O1IHPDs2MgduG7jW5nJykgfSksXG4gICAgICAgICAgICAgIGtpdC5zdWIoYi5ib2R5KSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBiYXI6IHtcbiAgICAgICAgdGFiOiAnVGhpw6puIEPGoSDDgW0gUGjDoWNoJyxcbiAgICAgICAgaWNvblBhdGg6ICdNMTIgM0w0IDlsOCA2IDgtNi04LTZ6TTQgMTVsOCA2IDgtNicsXG4gICAgICAgIHBhZ2Uoc3RhdCwga2l0KSB7XG4gICAgICAgICAgY29uc3QgYyA9IEsuY29yZU9mKHN0YXQpIHx8IHt9O1xuICAgICAgICAgIHJldHVybiBraXQuaCgnZGl2JywgeyBjbGFzczogJ2RsYy10Yy1ib3gnIH0sXG4gICAgICAgICAgICBraXQuaCgnaDQnLCB7IHRleHQ6ICdHaOG6vzogJyArIChjLkLhuq1jX2do4bq/IHx8ICdC4bulaSBuZ2/DoGkgY3Xhu5ljJykgfSksXG4gICAgICAgICAgICBraXQuaCgncCcsIHsgdGV4dDogJ1Ro4bq7IHRoacOqbiBjxqEgaGnhu4duIGPDszogJyArIEsubnVtKGMuVGjhurtfdGhpw6puX2PGoSwgMzApIH0pKTtcbiAgICAgICAgfSxcbiAgICAgICAgZG9jayhzdGF0LCBraXQpIHtcbiAgICAgICAgICBjb25zdCBjID0gSy5jb3JlT2Yoc3RhdCkgfHwge307XG4gICAgICAgICAgcmV0dXJuIGtpdC5oKCdzcGFuJywgeyBjbGFzczogJ2RsYy10Yy1kJywgdGl0bGU6ICdUaOG6uyB0aGnDqm4gY8ahJyB9LCBraXQuaCgnYicsIHsgdGV4dDogJ1Ro4bq7ICcgKyBLLm51bShjLlRo4bq7X3RoacOqbl9jxqEsIDMwKSB9KSk7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIH07XG4gIH0sXG59KTsifSx7ImtleSI6ImdmIiwibGFiZWwiOiJCw6BuIFRheSBWw6BuZyIsImxlYWQiOiIyIGVudHJ5IHdvcmxkYm9vayArIDEgc2NyaXB0IMK3IGLhuqNuZyBo4buHIHRo4buRbmcgcmnDqm5nLCBuw7p0IHTGsMahbmcgdMOhYywgbmhp4buHbSB24bulIHbDoCBraG8gY2jhu50gbmjhuq1wIiwiaG93IjoiLSAyIGVudHJ5IHdvcmxkYm9vayAodGjhursgdOG7sSDEkeG6t3QgdMOqbiB2w6AgduG7iyB0csOtLCBBSSBjaOG7iSB2aeG6v3QgbuG7mWkgZHVuZyk6XG4gIC0gXCJCw6BuIFRheSBWw6BuZ8K3PGlkPsK3VGhp4bq/dCBs4bqtcFwiICjEkeG7mSBzw6J1IDAsIHRo4bupIHThu7EgMTIpOiBjw6FjaCBo4buHIHRo4buRbmcgduG6rW4gaMOgbmggdHJvbmcgdGjhur8gZ2nhu5tpIMSQ4bqldSBMYSwgcmFuaCBnaeG7m2kgYuG6o28gbeG6rXQsIGPDoWNoIMSRw6FwIGA86YeR5omL5oyH5o+Q6YaSPmAsIHF1eSBjw6FjaCB0YWcgYDzns7vnu58+YCwgbmjhu4twIHBow6F0IHbDoCBr4bq/dCB0b8OhbiBuaGnhu4dtIHbhu6UsIHRoaeG6v3QgbHXhuq10IMSR4buRaSBjaGnhur91IGtobyBjaOG7nSBuaOG6rXAgdsOgIHRy4bqnbiBjaGnhur9uIGzhu7FjLlxuICAtIFwiW212dV91cGRhdGVdQsOgbiBUYXkgVsOgbmfCtzxpZD7Ct1F1eSB04bqvYyBj4bqtcCBuaOG6rXQgYmnhur9uXCIgKHRyxrDhu5tjIMSR4buLbmggbmdoxKlhIG5ow6JuIHbhuq10LCB0aOG7qSB04buxIDk5OTcpOiBkw7JuZyBcIkLDoG4gVGF5IFbDoG5n772cS+G6v3QgbHXhuq1uXCIgdsOgIHRyxrDhu51uZyBuw6BvIHNjcmlwdCBnaeG7rywgdHLGsOG7nW5nIG7DoG8gQUkgZ2hpLlxuLSBD4bqjIGhhaSBlbnRyeSBsdcO0biB04bqvdCBz4bq1biwgY2jhu4kgYuG6rXQgdHJvbmcgY2hhdCBjaOG7jW4gQsOgbiBUYXkgVsOgbmcgbsOgeS5cbi0gMSBzY3JpcHQgXCJCw6BuIFRheSBWw6BuZyDEkOG6pXUgTGEgwrcgPGlkPlwiOiBn4buNaSBgcmVnaXN0ZXJETEV4dCgnZ2YnLCBkZWYpYCB2w6AgdOG7sSBjw7Mgc+G6tW46XG4gIC0gYmnhu4NuIOG7nyBj4buVbmcgc2FvIHRyYW5nIG3hu58gxJHhuqd1O1xuICAtIG7DunQgxJHhu5VpIGto4bqpdSBraMOtIGjhu4cgdGjhu5FuZztcbiAgLSBi4bqjbmcgbmhp4buHbSB24bulIGNodW5nO1xuICAtIGtobyBcIkNo4budIG5o4bqtcCDihpIgxJHDoyBuaOG6rXBcIjtcbiAgLSBraHVuZyBgPOezu+e7nz5gIHRyb25nIGNow61uaCB2xINuO1xuICAtIGjDoG0gYGFjdCgpYCBnaGkgYW4gdG/DoG4gdsOgbyB04bqnbmcgQUkgbeG7m2kgbmjhuqV0LlxuLSBpZDogMeKAkzQwIGvDvSB04buxLCBraMO0bmcgY2jhu6lhIFwiwrdcIiwgXCIvXCIsIFwifFwiLCBraMO0bmcgdHLDuW5nIHPDoXUgaOG7hyB0aOG7kW5nIHPhurVuIGPDsyAoTcO0IFBo4buPbmcgVMawxqFuZyBMYWksIFRow6JtIExhbSBD4buZbmcgxJBp4buDbSwgQ2jGsCBUaGnDqm4gxJDDoW5oIFRodcOqLCDEkGnhu4NtIERhbmggS8O9IFTDqm4sIFLDunQgVGjEg20sIE5ow7NtIENoYXQgWHV5w6puIFRo4budaSDEkOG6oWkpIGhheSBcIktow7RuZyBCw6BuIFRheSBWw6BuZ1wiLiBrZXk6IDLigJMxNiBrw70gdOG7sSBhLXosIDAtOSwgXCItXCIsIGtow7RuZyBkw7luZyBzaW0sIHB0cywgaGVybywgc2lnbiwgZ2FjaGEsIGNoYXQsIG5vbmUuIiwicGxhY2Vob2xkZXIiOiJWw60gZOG7pTogQsOgbiBUYXkgVsOgbmcgXCJCw6FjaCBUaOG6o28gxJBhbiBMw7RcIiAoa2V5IGFsY2hlbXkpLiBN4buXaSBuZ8OgeSB0aOG6vyBnaeG7m2kgxJHGsOG7o2MgbmjDs20gbOG7rWEgbHV54buHbiDEkWFuIG3hu5l0IGzhuqduIGLhurFuZyBkxrDhu6NjIGxp4buHdSB0cm9uZyBIw6BuaCB0cmFuZyBob+G6t2MgaOG7k24gbOG7sWMgbmnDqm4gaOG6oW47IMSRYW4gZMaw4bujYyBsw6BtIHJhIHbDoG8ga2hvIGNo4budIG5o4bqtcC4gVGhhbmggdHLhuqFuZyB0aMOhaSB0aGVvIGtp4buDdSDEkeG7iW5oIMSRYW4gxJHhu5NuZyB4YW5oIGzhu61hIG5n4bqnbS4iLCJwcm9tcHQiOiJC4bqhbiBsw6Aga2nhur9uIHRyw7pjIHPGsCBt4bufIHLhu5luZyBsw6J1IG7Eg20gY+G7p2EgdGjhursgU2lsbHlUYXZlcm4gXCJWxakgdHLhu6UgxJDhuqV1IExhXCIgKGLhuqNuIHRp4bq/bmcgVmnhu4d0OyBkw7luZyBUYXZlcm4gSGVscGVyIHbDoCBo4buHIGJp4bq/biBNVlUgWm9kKS5cbkjDo3kgbMOgbSB0aGVvIMO9IHTGsOG7n25nIGPhu6dhIHTDtGkgdsOgIHR1w6JuIHRo4bunIHR1eeG7h3QgxJHhu5FpIFwiSOG7o3AgxJHhu5NuZyBt4bufIHLhu5luZyBCw6BuIFRheSBWw6BuZyDigJMgdGjhursgVmnhu4d0IHYxXCIgZMaw4bubaSDEkcOieSDEkeG7gyB2aeG6v3QgdHLhu41uIGLhu5kgbeG7mXQgQsOgbiBUYXkgVsOgbmcuIE3hu41pIHbEg24gYuG6o24gY2hvIG5nxrDhu51pIGNoxqFpIHbDoCBjaG8gQUkgY2jGoWkgZ2FtZSDEkeG7gXUgdmnhur90IGLhurFuZyB0aeG6v25nIFZp4buHdC5cblxuPT09PT09PT09PT09PT09PT09PT1cbsOdIHTGsOG7n25nIHbDoCBwaG9uZyBjw6FjaCBj4bunYSB0w7RpXG49PT09PT09PT09PT09PT09PT09PVxue3tZX1RVT05HfX1cblxuPT09PT09PT09PT09PT09PT09PT1cbsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWkgKGLhuq90IGJ14buZYywgdGjhursgdOG7sSDEkeG7jWMgY8OhYyBkw7JuZyDEkcOhbmggZOG6pXUgbsOgeSlcbj09PT09PT09PT09PT09PT09PT09XG5Ucsaw4bubYyBo4bq/dCBsaeG7h3Qga8OqIG5n4bqvbiBjw6FjIHRyxrDhu51uZyBiaeG6v24gcmnDqm5nLCBjw6FjIG7DunQgdMawxqFuZyB0w6FjIGBhY3RgIHbDoCBjw6FjaCDEkeG7kWkgY2hp4bq/dSBz4buVIHbhu5tpIHdvcmxkYm9vay4gU2F1IMSRw7MgeHXhuqV0IMSRw7puZyAzIGto4buRaSB0aGVvIG3huqt1LCBt4buXaSBkw7JuZyDEkcOhbmggZOG6pXUgxJHhu6luZyByacOqbmcgbeG7mXQgZMOybmcsIGtow7RuZyDEkeG6t3QgdHJvbmcga2jhu5FpIG3Dozpcbjw8PE1PRHxnZnw8aWQ+Pj5cbjw8PEZJTEU6dGhpZXQtbGFwPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBUaGnhur90IGzhuq1wKVxuPDw8RU5EOnRoaWV0LWxhcD4+PlxuPDw8RklMRTpxdXktdGFjPj4+XG4obuG7mWkgZHVuZyBlbnRyeSBRdXkgdOG6r2MgY+G6rXAgbmjhuq10IGJp4bq/bilcbjw8PEVORDpxdXktdGFjPj4+XG48PDxGSUxFOnNjcmlwdD4+PlxuKHRvw6BuIGLhu5kgbcOjIEphdmFTY3JpcHQgY+G7p2Egc2NyaXB0LCBk4bqhbmcgRVMgTW9kdWxlLCBraMO0bmcgYuG7jWMgSlNPTiwga2jDtG5nIGVzY2FwZSlcbjw8PEVORDpzY3JpcHQ+Pj5cbktow7RuZyB2aeG6v3QgSlNPTiB3b3JsZGJvb2sgaGF5IEpTT04gc2NyaXB0OiB0w6puIGVudHJ5LCB24buLIHRyw60sIHRo4bupIHThu7EsIHRy4bqhbmcgdGjDoWkgYuG6rXQvdOG6r3QgdsOgIHTDqm4gc2NyaXB0IGRvIHRo4bq7IHThu7EgxJHhurd0LiBLaMO0bmcgbMaw4bujYyBi4bubdCBtw6MgaGF5IG7hu5lpIGR1bmcuXG5cbj09PT09PT09PT09PT09PT09PT09XG5MdeG6rXQgxJHhurd0IHTDqm4gdsOgIGtp4bq/biB0csO6YyAoa2jDtG5nIMSRxrDhu6NjIHZpIHBo4bqhbSlcbj09PT09PT09PT09PT09PT09PT09XG4xLiBpZCAoPGlkPik6IDHigJM0MCBrw70gdOG7sSwga2jDtG5nIGNo4bupYSBcIsK3XCIsIFwiL1wiLCBcInxcIiwga2jDtG5nIGLhuq90IMSR4bqndSBoYXkga+G6v3QgdGjDumMgYuG6sW5nIGtob+G6o25nIHRy4bqvbmc7IGtow7RuZyB0csO5bmc6IEtow7RuZyBCw6BuIFRheSBWw6BuZywgTcO0IFBo4buPbmcgVMawxqFuZyBMYWksIFRow6JtIExhbSBD4buZbmcgxJBp4buDbSwgQ2jGsCBUaGnDqm4gxJDDoW5oIFRodcOqLCDEkGnhu4NtIERhbmggS8O9IFTDqm4sIFLDunQgVGjEg20sIE5ow7NtIENoYXQgWHV5w6puIFRo4budaSDEkOG6oWkuIGtleToga2jhu5twIGAvXlthLXowLTktXXsyLDE2fSQvYCwga2jDtG5nIGTDuW5nIHNpbSwgcHRzLCBoZXJvLCBzaWduLCBnYWNoYSwgY2hhdCwgbm9uZS5cbjIuIFBo4bqnbiBjaHVuZyB0aOG6uyB04buxIGxvIChraMO0bmcgY+G6p24gdmnhur90IGzhuqFpKTogc2F1IGtoaSDEkcSDbmcga8O9LCB0aOG6uyB04buxIHRow6ptIHbDoCBnaeG7ryBjw6FjIHRyxrDhu51uZyBzYXUgdHJvbmcgYHN0YXRfZGF0YS5Cw6BuX1RheV9Ww6BuZ2A6XG4gICAtIGBMb+G6oWlgID0gXCI8aWQ+XCI7XG4gICAtIGBCaeG6v3Rfa2jDrV924bqtbmAgKGzhuqV5IHThu6sgYGRlZi5CaeG6v3Rfa2jDrV924bqtbmApO1xuICAgLSBgTmjhuq9jX25o4bufYCAoY2h14buXaTsgdGjhursgdMOtbmggbeG7l2kgbMaw4bujdCB04burIGBkZWYucmVtaW5kYCB2w6AgZ+G7rWkgY2hvIEFJIHRyb25nIHRhZyBgPOmHkeaJi+aMh+aPkOmGkj7igKY8L+mHkeaJi+aMh+aPkOmGkj5gKTtcbiAgIC0gYEto4bqpdV9raMOtYCB7IGBUw6puX2fhu41pYCwgYEPDoWNoX2fhu41pYCwgYFRoaeG6v3RfbOG6rXBfc+G6tW5gLCBgTcO0X3ThuqNgIH0gKMSR4bqndSB0cmFuZyBo4buHIHRo4buRbmcgY8OzIG5nxINuIFwixJHhu5VpIGto4bqpdSBraMOtXCIpO1xuICAgLSBgTmhp4buHbV924bulYDogdOG7kWkgxJFhIDgsIMSRYW5nIHRp4bq/biBow6BuaCDiiaQgMywgcXXDoSBo4bqhbiB04buxIHRow6BuaCDEkcOjIHRo4bqldCBi4bqhaTsgbeG7l2kgbeG7pWMgeyBgVGnDqnVfxJHhu4FgLCBgUGjDom5fbG/huqFpYDogXCJ0dXnhur9uIGNow61uaFwiIHwgXCJo4bqxbmcgbmfDoHlcIiB8IFwixJHhu5l0IHBow6F0XCIsIGBO4buZaV9kdW5nYCwgYEvhu7NfaOG6oW5gLCBgUGjhuqduX3RoxrDhu59uZ2AsIGBUaOG6pXRfYuG6oWlgLCBgVHLhuqFuZ190aMOhaWA6IFwixJFhbmcgdGnhur9uIGjDoG5oXCIgfCBcIsSRw6MgaG/DoG4gdGjDoG5oXCIgfCBcIsSRw6MgdGjhuqV0IGLhuqFpXCIgfTtcbiAgIC0gYENo4budX25o4bqtcGA6IHThu5FpIMSRYSAyMC4gUGjhuqduIHRoxrDhu59uZyBkbyBuZ8aw4budaSBjaMahaSBi4bqlbSBuw7p0IHNpbmggcmEgdsOgbyDEkcOieSB24bubaSBgVHLhuqFuZ190aMOhaTogXCJDaOG7nV9uaOG6rXBcImAuIEzGsOG7o3Qgc2F1IEFJIHZp4bq/dCBxdcOhIHRyw6xuaCBuaOG6rW4gdHJvbmcgY2jDrW5oIHbEg24sIGTDuW5nIEpTT05QYXRjaCBnaGkgcGjhuqduIHRoxrDhu59uZyB2w6BvIGJp4bq/biB0dXnhur9uIGNow61uaCwgcuG7k2kgxJHhu5VpIGBUcuG6oW5nX3Row6FpYCB0aMOgbmggXCLEkcOjIG5o4bqtcFwiOyB0aOG6uyB04buxIGNodXnhu4NuIG3hu6VjIMSRw7Mgc2FuZyBgU+G7lV/EkcOjX25o4bqtcGAuXG4gICAtIFRhZyBjaMOtbmggdsSDbiBgPOezu+e7nz5gIGTDuW5nIHPhurVuIGtodW5nIGPhu6dhIHRo4bq7OlxuPOezu+e7nz5cblBow6JuIGxv4bqhae+9nFBow6F0IG5oaeG7h20gduG7pSAoaG/hurdjIEhvw6BuIHRow6BuaCBuaGnhu4dtIHbhu6UgLyBUaOG6pXQgYuG6oWkgbmhp4buHbSB24bulIC8gTmjhuq1wIHBo4bqnbiB0aMaw4bufbmcgLyBD4bqjbmggYsOhbyAvIEfhu6NpIMO9KVxuVGnDqnUgxJHhu4HvvZx0acOqdSDEkeG7gSBuZ+G6r25cbkzhu51pIGjhu4cgdGjhu5FuZyBob+G6t2MgbOG7nWkga+G6v3QgdG/DoW7igKZcbjwv57O757ufPlxuICAgR2nhu68gbmd1ecOqbiBjaOG7ryBIw6FuIGPhu6dhIHRhZyBgPOezu+e7nz5gIHbDoCBgPOmHkeaJi+aMh+aPkOmGkj5gLlxuMy4gRW50cnkgVGhp4bq/dCBs4bqtcDogY8OhY2ggQsOgbiBUYXkgVsOgbmcgduG6rW4gaMOgbmggdHJvbmcgdGjhur8gZ2nhu5tpIMSQ4bqldSBMYSB2w6AgdGhlbyB04burbmcgYuG7mTsgcmFuaCBnaeG7m2kgYuG6o28gbeG6rXQgKG5nxrDhu51pIG5nb8OgaSBraMO0bmcgdGjhuqV5IGLhuqNuZyBo4buHIHRo4buRbmcgdHLhu6sga2hpIG5ow6JuIHbhuq10IGNow61uaCB04buxIGzhu5kpOyBjw6FjaCDEkcOhcCBgPOmHkeaJi+aMh+aPkOmGkj5gOyBxdXkgY8OhY2ggdGFnIGA857O757ufPmA7IG5o4buLcCBwaMOhdCB2w6Aga+G6v3QgdG/DoW4gbmhp4buHbSB24bulLiBUaMOqbSB0aGnhur90IGx14bqtdCDEkeG7kWkgY2hp4bq/dSBraG8gY2jhu50gbmjhuq1wIHbDoCB0cuG6p24gY2hp4bq/biBs4buxYzpcbiAgIC0ga2jDtG5nIHRy4buxYyB0aeG6v3AgYmFuIHRo4bqnbiB24buLO1xuICAgLSBraMO0bmcgYuG7jyBxdWEgZ2nhu5tpIGjhuqFuIGjhu5NuIGhvw6BuIMSR4buDIG1p4buDdSBzw6F0IHbGsOG7o3QgdOG6p25nIHRo4bupIGzhu5tuO1xuICAgLSB2w7UgaOG7k24ga2jDtG5nIGRvIGh1eeG6v3QgbeG6oWNoIHThu5FpIMSRYSB0YW0gc2luaDsgdGjDuiB0aMOibiB0aHXhuqduIGtow7RuZyDEkcaw4bujYyBiYW4gdsO1IGjhu5NuO1xuICAgLSBo4buTbiBj4buRdCBjaOG7iSBjw7MgYuG6o3kgYuG7mSB24buLLCBi4buZIHbhu4sgxJHDoyBjw7Mga2jDtG5nIGdoaSDEkcOoO1xuICAgLSDhu58gVGjhuqduIGdp4bubaSAvIEFuaCBow7luZyB0cnV54buHbiwgVsOtX3Rp4buBbiBnaeG7ryB7fSB2w6AgdMOgaSB24bqtdCB2w6BvIEjDoG5oX3RyYW5nLlxuICAgQuG7jWMgZW50cnkgdHJvbmcgbeG7mXQgdGFnIEFTQ0lJIHJpw6puZywgdsOtIGThu6UgYDxnZl9hbGNoZW15PuKApjwvZ2ZfYWxjaGVteT5gLlxuNC4gRW50cnkgUXV5IHThuq9jIGPhuq1wIG5o4bqtdCBiaeG6v246IFlBTUwsIGtob8OhIGfhu5FjIGBCw6BuX1RheV9Ww6BuZzpgLlxuICAgLSBDdeG7kWkgYDxhbmFseXNpcz5gIGPhu6dhIGA8VXBkYXRlVmFyaWFibGU+YCBi4bqvdCBideG7mWMgdGjDqm0gZMOybmcgXCJCw6BuIFRheSBWw6BuZ++9nEvhur90IGx14bqtblwiIChraMO0bmcgxJHhu5VpIHZp4bq/dCBcIkR1eSB0csOsXCIsIGtow7RuZyBkw7luZyBuZ2/hurdjIG5o4buNbik7IGPDsyB0aGF5IMSR4buVaSB0aMOsIHBo4bqjaSBjw7MgSlNPTlBhdGNoIHTGsMahbmcg4bupbmcuXG4gICAtIFBow6JuIHLDtSB0csaw4budbmcgc2NyaXB0IGdp4buvLCBBSSBj4bqlbSBz4butYSAoYuG7mSDEkeG6v20sIGjhu5NpIGNoacOqdSwgdHLhuqFuZyB0aMOhaSBraG8gZG8gbsO6dCB04bqhbyByYSwgYC9Cw6BuX1RheV9Ww6BuZy9Mb+G6oWlgLCBgL0LDoG5fVGF5X1bDoG5nL1Phu5VfxJHDo19uaOG6rXBgLCBgL0LDoG5fVGF5X1bDoG5nL05o4bqvY19uaOG7n2ApLCB24bubaSB0csaw4budbmcgQUkgZ2hpOlxuICAgICAtIGAvQsOgbl9UYXlfVsOgbmcvTmhp4buHbV924bulYDtcbiAgICAgLSDEkeG7lWkgYC9Cw6BuX1RheV9Ww6BuZy9DaOG7nV9uaOG6rXAvPGNo4buJIHPhu5E+L1Ry4bqhbmdfdGjDoWlgIHRow6BuaCBcIsSRw6Mgbmjhuq1wXCIsIMSR4buTbmcgdGjhu51pIHbDoSBgL05ow6JuX3bhuq10X2Now61uaC8uLi5gIGhv4bq3YyBgL0jDoG5oX3RyYW5nLy4uLmA7XG4gICAgIC0gY8OhYyB0csaw4budbmcgY+G7kXQgdHJ1eeG7h24gcmnDqm5nIGPhuqduIEFJIMSR4bqpeS5cbiAgIC0gVMOqbiBraG/DoSBkw7luZyBn4bqhY2ggZMaw4bubaSwgdHLDuW5nIGto4bubcCB24bubaSBzY2hlbWEgdHJvbmcgc2NyaXB0LlxuNS4gQmnhur9uIHR1eeG6v24gY2jDrW5oIMSR4buDIMSR4buRaSBjaGnhur91OlxuQmnhur9uIHR1eeG6v24gY2jDrW5oIGBzdGF0X2RhdGFgIGPhu6dhIHRo4bq7IFZp4buHdCAoY2jhu4kgxJHhu41jIMSR4buDIMSR4buRaSBjaGnhur91OyB0w6puIGtob8OhIGTDuW5nIGfhuqFjaCBkxrDhu5tpLCDEkcO6bmcgdOG7q25nIGThuqV1KTpcbi0gYFRo4budaV9raMO0bmdgOiBgQuG7mV9oaeG7h25fdOG6oWlgIChcIsSQ4bqldSBMYSAxXCIgfCBcIsSQ4bqldSBMYSAyXCIgfCBcIlRo4bqnbiBnaeG7m2lcIiB8IFwiQW5oIGjDuW5nIHRydXnhu4duXCIgfCBcIsSQ4bqldSBMYSAzXCIgfCBcIsSQ4bqldSBMYSA0XCIpLCBgTmfDoHlfdGjhur9fZ2nhu5tpYCAoZOG6oW5nIFwibmfDoHkgREQgdGjDoW5nIE1NIG7Eg20gWVlZWSDEkOG6pXUgTGEgbOG7i2NoXCIpLCBgVOG6p25nX3Ro4budaV9raMO0bmdgIChcImzhu4tjaCBz4butIHRo4buxY1wiIHwgXCJUaOG6p24gZ2nhu5tpXCIgfCBcInRp4buDdSB0aOG6vyBnaeG7m2lcIiB8IFwi4bqjbyBj4bqjbmhcIiB8IFwidGjhur8gZ2nhu5tpIOG6o29cIiksIGDEkOG7i2FfxJFp4buDbWAsIGBNw6BuX2hp4buHbl904bqhaWAsIGBUw7NtX3Thuq90X25o4bqjeV90aOG7nWlfZ2lhbmAuXG4tIGBOaMOibl924bqtdF9jaMOtbmhgOiBgSOG7jV90w6puYCwgYEdp4bubaV90w61uaGAgKFwibmFtXCIgfCBcIm7hu69cIiB8IFwia2jDoWNcIiksIGBUdeG7lWlgLCBgWHXhuqV0X3Row6JuYCAoXCJuaMOibiBsb+G6oWlcIiB8IFwiaOG7k24gdGjDulwiKSwgYFRow6JuX3Bo4bqtbl9uZ3V5w6puX3TDoWNgLCBgTGFpX2zhu4tjaGAgKFwibmfGsOG7nWkgYuG6o24gxJHhu4thXCIgfCBcIm5nxrDhu51pIHh1ecOqbiBraMO0bmdcIiksIGBUaMOibl9waOG6rW5gLCBgVGjhur9fbOG7sWNgLCBgQ+G6pXBfaOG7k25fbOG7sWNgLCBgTmnDqm5faOG6oW5fdHVfdmlgLCBgQ+G6pXBfdMawxqFuZ1/EkcawxqFuZ2AgKHBow6FpIHNpbmgsIGNo4buJIMSR4buNYyksIGBUw6BpX25ndXnDqm5gIHsgYEtow61faHV54bq/dGAsIGBI4buTbl9s4buxY2AsIGBI4buTbl9s4buxY1904buRaV/EkWFgLCBgVGluaF90aOG6p25gIH0sIGBUaW5oX3Ro4bqnbl9s4buxY2AgeyBgxJBp4buDbV9z4buRYCwgYEPhuqNuaF9naeG7m2lgIH0sIGBWw7VfaOG7k25gICh04burIMSRaeG7g24gdGhlbyB0w6puIHbDtSBo4buTbjogYEjDrG5oX3Row6FpYCwgYFBo4bqpbV9jaOG6pXRgLCBgSOG7k25faG/DoG5gIFt7IGBOacOqbl9o4bqhbmAsIGBOZ3Xhu5NuYCwgYEjhu5NuX2vhu7lgIH1d4oCmKSwgYEjhu5NuX2Phu5F0YCAodOG7qyDEkWnhu4NuIHRoZW8gYuG7mSB24buLOyBi4buZIHbhu4sgxJHDoyBjw7Mga2jDtG5nIMSRxrDhu6NjIGdoaSDEkcOoKSwgYE7Eg25nX2zhu7FjX3RoacOqbl9waMO6YCwgYEzEqW5oX3bhu7FjYCwgYEPDtG5nX3Bow6FwYCwgYEhp4buHdV/hu6luZ1/EkWFuZ19jw7NgICh04burIMSRaeG7g24gdGhlbyB0w6puIGhp4buHdSDhu6luZyksIGBUcmFuZ19i4buLYCB7IGDEkOG6pXVfa2jhuqNpYCwgYEPGoV9nacOhcGAsIGBI4buTbl/EkeG6oW9fa2jDrWAgfSwgYE5naOG7gV9waOG7pWAsIGBUaOG6p25fxJHhu5NgIHsgYFRo4bqnbl924buLYCwgYETDo190aOG6p25gLCBgVGjhuqduX2to4bqjb2AgfSwgYEtow61fduG6rW5gICh04burIMSRaeG7g24gdOG7qyDEkWnhu4F1KS5cbi0gYE5ow6JuX3bhuq10YDogdOG7qyDEkWnhu4NuIGBOaMOibl924bqtdFs8dMOqbiDEkeG6p3kgxJHhu6c+XWAsIG3hu5dpIG5nxrDhu51pIGPDsyBgxJDhu5lfaOG6o29fY+G6o21gICgtMjAw4oCmMjAwKSwgYEdpYWlfxJFv4bqhbl9o4bqjb19j4bqjbWAgKHBow6FpIHNpbmgpLCBgVMOsbmhfw71gICgw4oCmMTAwIGhv4bq3YyBudWxsKSwgYEPDs19t4bq3dGAsIGBW4buLX3Ryw61gLCBgQ+G6o21feMO6Y2AsIGBD4bqlcF9o4buTbl9s4buxY2DigKYgKHTDqm4gxJHhuqd5IMSR4bunIHRyw7luZyB24bubaSBlbnRyeSBuaMOibiB24bqtdCkuXG4tIGBEYW5oX3bhu41uZ190aOG6v19s4buxY2AgKHThu6sgxJFp4buDbiB0aOG6vyBs4buxYzogYERhbmhfduG7jW5nYCwgYFRow6JuX3Bo4bqtbmApLCBgVsOtX3Rp4buBbmAgKMSQ4bqldSBMYSAx4oCTMjogdGnhu4FuIGjhu5NuIHThu4c7IMSQ4bqldSBMYSAz4oCTNDogdGnhu4FuIGxpw6puIGJhbmc7IFRo4bqnbiBnaeG7m2kgLyBBbmggaMO5bmcgdHJ1eeG7h24gZ2nhu68ge30gdsOgIHTDoGkgduG6rXQgdsOgbyBIw6BuaCB0cmFuZyksIGBIw6BuaF90cmFuZ2AgKHThu6sgxJFp4buDbiB24bqtdCBwaOG6qW06IGBQaMOibl9sb+G6oWlgLCBgU+G7kV9sxrDhu6NuZ2AsIGBHaGlfY2jDumApLCBgQ2hp4bq/bl/EkeG6pXVgLlxuLSBgTmjDom5fduG6rXRfY2jDrW5oLkh1eeG6v3RfbeG6oWNoYCAoMi4wOyBjxaluZyBjw7Mg4bufIGBOaMOibl924bqtdFsuLi5dYCB2w6AgxJHhu5FpIHRo4bunIHRyb25nIGBDaGnhur9uX8SR4bqldWApOiB04burIMSRaeG7g24gdGhlbyB0w6puIGh1eeG6v3QgbeG6oWNoLCBt4buXaSBt4bulYyBgSHV54bq/dF9o4buHYCwgYE5ndeG7k25fduG7i2AgKFwidGh14bu3IG5ndXnDqm5cIiB8IFwixJHDrWNoIG5ndXnDqm5cIiB8IFwidsawxqFuZyBt4bqhY2hcIiB8IFwiY2jDom4gbeG6oWNoXCIgfCBcImNoaSBt4bqhY2hcIiB8IFwiZMawIG3huqFjaFwiKSwgYE7hu5NuZ1/EkeG7mWAgKDDigKYxMDApLCBgVOG6p25nX3Ro4bupY1904buJbmhgLCBgR2nhu5tpX2jhuqFuX3Ro4bupY1904buJbmhgIHbDoCBgUGjhuqltX2dpYWlgIChwaMOhaSBzaW5oLCBjaOG7iSDEkeG7jWM6IFwidGjDoWkgc8ahXCIg4oCmIFwicGjDoG0gaHV54bq/dFwiKSwgYE5ndeG7k25gLCBgQmnhur9uX3Thu6tgLCBgVGhpw6puX3Bow7pgLCBgTmfDoHlfbmjhuq1uYC4gw4FwIGNo4bq/IGh1eeG6v3QgbeG6oWNoIGRvIHNjcmlwdCB0w61uaCAoYMOBcF9jaOG6v19odXnhur90X23huqFjaGAsIGBRdWFuX2jhu4dfaHV54bq/dF9t4bqhY2hgKSwgbW9kIGNo4buJIMSR4buNYy5cbi0gYFTDtG5nX23DtG5gICgyLjA7IG51bGwga2hpIGNoxrBhIGPDsyB0w7RuZyBtw7RuKTogYFTDqm5gLCBgSMOsbmhfdGjhu6ljX3Thu5VfY2jhu6ljYCwgYE5ndeG7k25gLCBgTcO0bl9waG9uZ2AsIGBUcsO6X8SR4buLYWAsIGBUw7RuZ19jaOG7p2AsIGBDaOG7qWNfduG7i19uaMOibl924bqtdF9jaMOtbmhgLCBgSMawbmdfc3V5YCwgYE7hu5lpX3TDrG5oYCwgYFRoYW5oX3Ro4bq/YCwgYE5ow6JuX3TDom1gLCBgQ8O0bmdfa2jhu5FgIHsgYFRp4buBbmAsIGBW4bqtdF90xrBgIH0sIGBLaeG6v25fdHLDumNgLCBgU+G6o25fbmdoaeG7h3BgLCBgQ8O0bmdfdHLDrG5oYCwgYFRydXnhu4FuX3Ro4burYV90w7RuZ19tw7RuYCB7IGBWw7VfaOG7k25gLCBgQ8O0bmdfcGjDoXBgLCBgVHLhuqVuX3TDtG5nX2NoaV9i4bqjb2AsIGBU4buVX2h14bqlbmAgfSwgYE3DtG5fbmjDom5gLCBgVOG7lV9waOG6o2AsIGBCacOqbl9uacOqbmAsIGBM4buHbmhfdMO0bmdfbcO0bmAsIGBHaGlfY2jDqXBfdHJ1eeG7gW5fdGjhu6thYC4gU2NyaXB0IHThu7EgdMOtbmggdsOgIGdoaSDEkcOoIGBUaOG7sWNfbOG7sWNgLCBgVuG7i19naWFpYCwgYFRodV9jaGlgLCB0aeG6v24gxJHhu5kgY8O0bmcgdHLDrG5oLCBr4bq/dCB0b8OhbiB0aMOhbmc6IG1vZCBraMO0bmcgdOG7sSB2aeG6v3QgY8OhYyB0csaw4budbmcgbsOgeSwgbXXhu5FuIOG6o25oIGjGsOG7n25nIHTDtG5nIG3DtG4gdGjDrCB0w6FjIMSR4buZbmcgcXVhIGNow61uaCB2xINuICh0aOG6uyBgPOWul+WKoT5gKSBob+G6t2MgdHLGsOG7nW5nIHRoxrDhu51uZyBuaMawIGBUaGFuaF90aOG6v2AsIGBOaMOibl90w6JtYC5cbi0gYE5o4bqvY19uaOG7n19j4bunYV9zY3JpcHRgICgyLjApOiBkYW5oIHPDoWNoIG5o4bqvYyB2aeG7h2Mgc2NyaXB0IGfhu61pIEFJIG3hu5dpIGzGsOG7o3QsIHNjcmlwdCB2aeG6v3QgbOG6oWkgdG/DoG4gYuG7mSBt4buXaSBsxrDhu6N0OyBtb2Qga2jDtG5nIGdoaSB2w6BvLlxuLSBgSOG6oXRfbmjDom5fdOG7sV9z4buxYCAoa2jhu5FpIGPhu6dhIGjhuqF0IG5ow6JuIMSRYW5nIGNo4buNbjsgbHXDtG4gY8OzIGBI4bqhdF9uaMOibmAgPSBpZCkgdsOgIGBCw6BuX1RheV9Ww6BuZ2AgKGto4buRaSBj4bunYSBCw6BuIFRheSBWw6BuZyDEkWFuZyBjaOG7jW47IGx1w7RuIGPDsyBgTG/huqFpYCA9IGlkKS5cbi0gRMOybmcgYDxhbmFseXNpcz5gIGPhu6dhIGA8VXBkYXRlVmFyaWFibGU+YDogZMOybmcgdGjhu6kgMTEgbMOgIFwiVGjhur8gbOG7sWPvvZzigKZcIjsgaOG6oXQgbmjDom4gdOG7sSBz4buxIHRow6ptIGTDsm5nIDEyIFwiSOG6oXQgbmjDom4gdOG7sSBz4bux772cS+G6v3QgbHXhuq1uXCIsIELDoG4gVGF5IFbDoG5nIHRow6ptIGTDsm5nIFwiQsOgbiBUYXkgVsOgbmfvvZxL4bq/dCBsdeG6rW5cIiAoa2jDtG5nIMSR4buVaSB0aMOsIHZp4bq/dCBcIkR1eSB0csOsXCIpLlxuNi4gU2NyaXB0OiBi4bqvdCDEkeG6p3UgYuG6sW5nIMSRb+G6oW4ga2jhu59pIMSR4buZbmcgY2jDrW5oIHRo4bupYyBzYXUgKGNow6lwIG5ndXnDqm4gdsSDbik6XG5gYGBqc1xuaW1wb3J0IHsgcmVnaXN0ZXJNdnVTY2hlbWEgfSBmcm9tICdodHRwczovL3Rlc3RpbmdjZi5qc2RlbGl2ci5uZXQvZ2gvU3RhZ2VEb2cvdGF2ZXJuX3Jlc291cmNlL2Rpc3QvdXRpbC9tdnVfem9kLmpzJztcblxuY29uc3QgVyA9ICgoKSA9PiB7IHRyeSB7IHJldHVybiB3aW5kb3cucGFyZW50ICYmIHdpbmRvdy5wYXJlbnQgIT09IHdpbmRvdyAmJiB3aW5kb3cucGFyZW50LmRvY3VtZW50ID8gd2luZG93LnBhcmVudCA6IHdpbmRvdzsgfSBjYXRjaCB7IHJldHVybiB3aW5kb3c7IH0gfSkoKTtcbmZ1bmN0aW9uIHJlZ2lzdGVyRExFeHQodHlwZSwgZGVmKSB7XG4gIGNvbnN0IHBheWxvYWQgPSB7IHR5cGUsIGRlZiwgc2NyaXB0V2luOiB3aW5kb3csIHJlZ2lzdGVyTXZ1U2NoZW1hIH07XG4gIGlmIChXLkRMRXh0ICYmIHR5cGVvZiBXLkRMRXh0LnJlZ2lzdGVyID09PSAnZnVuY3Rpb24nKSByZXR1cm4gVy5ETEV4dC5yZWdpc3RlcihwYXlsb2FkKTtcbiAgKFcuX19ETF9FWFRfUVVFVUVfXyB8fCAoVy5fX0RMX0VYVF9RVUVVRV9fID0gW10pKS5wdXNoKHBheWxvYWQpO1xufVxuYGBgXG4gICBy4buTaSBn4buNaSBgcmVnaXN0ZXJETEV4dCgnZ2YnLCBkZWYpYC4gQ8OhYyB0csaw4budbmcgY+G7p2EgYGRlZmAgKMSRw7puZyB04burbmcga8O9IHThu7EpOlxuICAgLSBgaWRgOiAnPGlkPic7IGBrZXlgOiAnPGtleT4nIChi4bqvdCBideG7mWMpXG4gICAtIGBCaeG7g25gOiAnYmnhu4NuIDLigJM0IGNo4buvJyAoYuG6r3QgYnXhu5ljLCBoaeG7h24g4bufIGPhu5VuZyBzYW8gdHJhbmcgbeG7nyDEkeG6p3UpXG4gICAtIGBUYWJgOiAndMOqbiB0YWIgMuKAkzQgY2jhu68nIChi4bqvdCBideG7mWMsIHRhYiB0csOqbiB0aGFuaCB0cuG6oW5nIHRow6FpKVxuICAgLSBgVMOqbl9t4bq3Y1/EkeG7i25oYDogJ3Thu7EgeMawbmcgbeG6t2MgxJHhu4tuaCBj4bunYSBo4buHIHRo4buRbmcnIChi4bqvdCBideG7mWMpXG4gICAtIGBDw6FjaF9n4buNaV9t4bq3Y1/EkeG7i25oYDogJ2PDoWNoIGfhu41pIG5ow6JuIHbhuq10IGNow61uaCwgdsOtIGThu6UgS8O9IGNo4bunJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBgS2jhuql1X2hp4buHdWA6ICdt4buZdCBjw6J1IGto4bqpdSBoaeG7h3UgdHLDqm4gdGjhursgY2jhu41uJyAoYuG6r3QgYnXhu5ljKVxuICAgLSBgR2hpX2Now7pgOiAnZ2nhuqNpIHRow61jaCBjxqEgY2jhur8gY2hvIG5nxrDhu51pIGNoxqFpLCBraG/huqNuZyAxMjDigJMyMDAga8O9IHThu7EnIChi4bqvdCBideG7mWMpXG4gICAtIGBCaeG6v3Rfa2jDrV924bqtbmA6IHRydWUgaG/hurdjIGZhbHNlIChi4bqvdCBideG7mWM7IHRydWUgdGjDrCBi4bqjbmcgaOG7hyB0aOG7kW5nIGhp4buHbiBraMOtIHbhuq1uIHbDoCBuaMOibiB24bqtdCBjaMOtbmggYmnhur90IHThu6sgxJFp4buBdSBj4bunYSBtw6xuaClcbiAgIC0gYE3DoHVfc+G6r2NgOiBbJyNtw6B1IGNow61uaCcsICcjbcOgdSBu4buBbiB04buRaSddIChi4bqvdCBideG7mWMsIMSRw7puZyAyIG3DoHUpXG4gICAtIGBLaOG6qXVfa2jDrV9zb+G6oW5fc+G6tW5gOiB0deG7syBjaOG7jW47IGLhu48gcXVhIHRow6wgZMO5bmcgYuG7mSBraOG6qXUga2jDrSBo4buHIHRo4buRbmcgY+G7p2EgdGjhurssIGhv4bq3YyBt4bqjbmcgYFt7IFRoaeG6v3RfbOG6rXBfc+G6tW46ICd0w6puIGLhu5knLCBU4buxX3jGsG5nLCBDw6FjaF9n4buNaSwgTcO0X3ThuqMgfV1gXG4gICAtIGBDw6FuaF9j4butYWAsIGBLaGVfY+G7rWFgOiB0deG7syBjaOG7jW4sIGNodeG7l2kgU1ZHIHRyYW5nIHRyw60gY+G7lW5nIHNhbyDhu58gdHJhbmcgbeG7nyDEkeG6p3UgKGPhuqVtIGA8c2NyaXB0PmAgdsOgIHRodeG7mWMgdMOtbmggYG9uKmApXG4gICAtIGBwaG9uZUFwcGA6IHR14buzIGNo4buNbiBgeyBpZCwgbmFtZSwgcmVuZGVyIH1gLCB0aMOqbSBt4buZdCDhu6luZyBk4bulbmcgdsOgbyDEkWnhu4duIHRob+G6oWkgxJDhuqV1IExhIChi4buPIHF1YSBu4bq/dSBraMO0bmcgY+G6p24pXG4gICAtIGBLaOG7kWlfYmFuX8SR4bqndWA6IHR14buzIGNo4buNbiBgKGRyYWZ0LCBiYXNlLCBuZ8OgeV9i4bqvdF/EkeG6p3UsIHJhbmQpID0+ICh7IC8qIGdpw6EgdHLhu4sgxJHhuqd1IGPhu6dhIGPDoWMgdHLGsOG7nW5nIHJpw6puZyAqLyB9KWBcbiAgIC0gYFRyxrDhu51uZ19t4bufX8SR4bqndWA6IHR14buzIGNo4buNbiwgdOG7kWkgxJFhIDQgw7Qgbmjhuq1wIHJpw6puZyDhu58gYsaw4bubYyBCw6BuIFRheSBWw6BuZyBj4bunYSB0cmFuZyBt4bufIMSR4bqndTogYFt7IGtob8OhOiAnVMOqbl9raG/DoScsIG5ow6NuOiAnbmjDo24gaGnhu4duIHJhJywgZ+G7o2lfw706ICdjaOG7ryBt4budIHRyb25nIMO0JywgdOG7kWlfxJFhOiA0MCwgbeG6t2NfxJHhu4tuaDogJycgfV1gIChga2hvw6FgIGtow7RuZyBjw7MgZOG6pXUgY8OhY2gsIGB04buRaV/EkWFgIOKJpCAyMDAsIG3hurdjIMSR4buLbmggNDApLiBOZ8aw4budaSBjaMahaSDEkWnhu4FuIGfDrCB0aMOsIGBLaOG7kWlfYmFuX8SR4bqndWAgxJHhu41jIOG7nyBgZHJhZnQuVHLGsOG7nW5nX3Jpw6puZ1snPGlkPiddWyc8a2hvw6E+J11gIChjaHXhu5dpOyBjw7MgdGjhu4MgcuG7l25nLCB04buxIGzhuqV5IGdpw6EgdHLhu4sgbeG6t2MgxJHhu4tuaCBraGkgcuG7l25nKS5cbiAgIC0gYHNjaGVtYWA6IGLhuq90IGJ14buZYyBgKHosIEspID0+IHoub2JqZWN0KHsgLyogY2jhu4kgY8OhYyB0csaw4budbmcgcmnDqm5nIGPhu6dhIELDoG4gVGF5IFbDoG5nIG7DoHk7IHBo4bqnbiBjaHVuZyB0aOG6uyB04buxIGfhu5lwICovIH0pYC4gSyBjw7M6IGBLLnByZShmbiwgc2NoZW1hKWAsIGBLLmludCht4bq3Y1/EkeG7i25oLCBsbywgaGkpYCwgYEsubnVtKG3hurdjX8SR4buLbmgsIGxvLCBoaSwgc+G7kV9s4bq7KWAsIGBLLmJvb2wobeG6t2NfxJHhu4tuaClgLCBgSy5zdHIobeG6t2NfxJHhu4tuaCwgdOG7kWlfxJFhKWAsIGBLLnN0ck51bGwobeG6t2NfxJHhu4tuaCwgdOG7kWlfxJFhKWAsIGBLLnBpY2soZGFuaF9zw6FjaCwgbeG6t2NfxJHhu4tuaClgLCBgSy5waWNrTnVsbChkYW5oX3PDoWNoLCBt4bq3Y1/EkeG7i25oKWAsIGBLLmxpc3Qoc2hhcGUsIHThu5FpX8SRYSlgLCBgSy5oZWFkTGlzdChzaGFwZSwgdOG7kWlfxJFhKWAsIGBLLnN0ckxpc3QodOG7kWlfxJFhLCBt4buXaV9t4bulY1904buRaV/EkWEpYCwgYEsuZGVyaXZlZCgpYC5cbiAgIC0gYHJlbWluZGA6IG7Dqm4gY8OzIGAoa2jhu5FpLCBzdGF0KSA9PiBzdHJpbmdgICjiiaQgMTYwIGvDvSB04buxKSwgbeG7mXQgY8OidSBuaOG6r2MgQUkgduG7gSBo4buTaSBjaGnDqnUsIHPhu5EgbOG6p24sIHZp4buHYyBjw7JuIHRyZW8uXG4gICAtIGBvblVwZGF0ZWRgOiB0deG7syBjaOG7jW4gYChraOG7kWksIHN0YXRfc2F1LCBzdGF0X3RyxrDhu5tjKSA9PiB2b2lkIHwgb2JqZWN0YCwgY2jhuqF5IHNhdSBt4buXaSBsxrDhu6N0IGPhuq1wIG5o4bqtdCBiaeG6v24gKHbDrSBk4bulIHNhbmcgbmfDoHkgbeG7m2kgdGjDrCBiw7kgbMaw4bujdCB0aGVvIGBzdGF0X3NhdS5UaOG7nWlfa2jDtG5nLk5nw6B5X3Ro4bq/X2dp4bubaWApLlxuICAgLSBgYWN0YDogdHXhu7MgY2jhu41uIGBhc3luYyAodMOqbl90aGFvX3TDoWMsIHBheWxvYWQsIGhlbHBlcnMpID0+ICh7IG9rOiB0cnVlLCAuLi4gfSkgfCAoeyBvazogZmFsc2UsIHdoeTogJ2zDvSBkbycgfSlgLCB44butIGzDvSBuw7p0IG5nxrDhu51pIGNoxqFpIGLhuqVtIHRyw6puIHRoYW5oIHRy4bqhbmcgdGjDoWkuIGBoZWxwZXJzYDpcbiAgICAgLSBgaGVscGVycy5zdGF0YCwgYGhlbHBlcnMuZ2ZEYXRhYCwgYGhlbHBlcnMudG9kYXkoKWAgKG5nw6B5IHRo4bq/IGdp4bubaSBoaeG7h24gdOG6oWkpXG4gICAgIC0gYGhlbHBlcnMudXBkYXRlR2YocGF0Y2ggaG/hurdjIGjDoG0pYCAoc+G7rWEgdHLGsOG7nW5nIHJpw6puZyB0csOqbiBgc3RhdC5Cw6BuX1RheV9Ww6BuZ2ApXG4gICAgIC0gYGhlbHBlcnMuYWRkUGVuZGluZ1Jld2FyZCh7IFTDqm4sIFBo4bqpbV9naWFpLCBOZ3Xhu5NuLCBYdeG6pXRfeOG7qSwgR2hpX2Now7osIMSQaeG7g21fcsahaSB9KWA6IHThu7Ega2nhu4NtIHRyYSBy4buTaSDEkcawYSB2w6BvIGBDaOG7nV9uaOG6rXBgLCB0cm9uZyDEkcOzOlxuICAgICAgIC0gYFBo4bqpbV9naWFpYCDiiIggWydUaOG6o2knLCdLaW0nLCdI4buTbmcnLCdU4butJywnSG/DoG5nJywnQuG6oWNoJ10gaG/hurdjIG51bGw7XG4gICAgICAgLSBgTmd14buTbmAg4oiIIFsnxJBp4buDbV9kYW5oJywnUsO6dCBUaMSDbScsJ0Phu5luZ1/EkWnhu4NtJywnTmhp4buHbV924bulJywnTMOsX3jDrCcsJ8SQw6FuaF90aHXDqicsJ1N1eV9kaeG7hW4nLCdEaeG7hW5fxJHDoG4nXTtcbiAgICAgICAtIGDEkGnhu4NtX3LGoWlgIOKIiCBbJ0jDoG5oX3RyYW5nJywnVsOtX3Rp4buBbicsJ1bDtV9o4buTbicsJ0jhu5NuX2hvw6BuJywnSOG7k25fY+G7kXQnLCdMxKluaF924buxYycsJ0PDtG5nX3Bow6FwJywnTsSDbmdfbOG7sWNfdGhpw6puX3Bow7onLCdIaeG7h3Vf4bupbmdfxJFhbmdfY8OzJywnVGluaF90aOG6p25fbOG7sWMnLCdD4bqlcF9o4buTbl9s4buxYycsJ05naOG7gV9waOG7pScsJ0tow61fduG6rW4nLCdC4bqjbmcnLCdraMOhYyddLlxuICAgICAtIGBoZWxwZXJzLnBpY2tMdWNrUmV3YXJkKHBo4bqpbV9naWFpLCBuZ3Xhu5NuKWAgKHLDunQgbeG7mXQgdOG7qyDEkWnhu4F1IGtow60gduG6rW4gdMOtY2ggY+G7sWMgaOG7o3AgdGjDom4gcGjhuq1uIG5ow6JuIHbhuq10IGNow61uaCwgZ+G7k20gY+G6oyBnw7NpIGtow60gduG6rW4gdOG7qyBYxrDhu59uZylcbiAgICAgLSBgaGVscGVycy5iYWNrZ3JvdW5kR2VuZXJhdGUobWVzc2FnZXMsIHsgbWF4X3Rva2VucyB9KWAgKGfhu41pIExMTSBjaOG6oXkgbuG7gW47IMawdSB0acOqbiBBUEkgxJFp4buHbiB0aG/huqFpIMSQ4bqldSBMYSwga2jDtG5nIGPDsyB0aMOsIGTDuW5nIGdlbmVyYXRlUmF3IGPhu6dhIFNpbGx5VGF2ZXJuKVxuICAgLSBgcGFnZWA6IGLhuq90IGJ14buZYyBgKHsgVywgRCwgR0YsIElORk8sIHNoYXJlZCwgYWN0LCBkaXNhYmxlZFJlYXNvbiwgc3luY0JhciB9KSA9PiAoeyBjc3MsIGJsb2Nrcz8sIGJhciB9KWA6XG4gICAgIC0gYHNoYXJlZGAgY8OzIHPhurVuIGPDoWMgbeG6o25oIGdpYW8gZGnhu4duIHThu5FpOlxuICAgICAgIC0gYHNoYXJlZC5mcmFnKGh0bWwpYCAoY2h14buXaSBIVE1MIHRow6BuaCBET00pLCBgc2hhcmVkLmVzYyhjaHXhu5dpKWAgKGLhuq90IGJ14buZYyBkw7luZyBjaG8gbeG7jWkgY2jhu68gxJHhu5luZylcbiAgICAgICAtIGBzaGFyZWQubW90aW9uT2Yoa2l0KWAsIGBzaGFyZWQubG9ja0Jhbm5lcihkaXNhYmxlZFJlYXNvbihraXQpKWBcbiAgICAgICAtIGBzaGFyZWQuaGVhZChraOG7kWksIHsgbWFyazogJzxzdmc+4oCmPC9zdmc+Jywgc3RhdHM6IFt7IGssIHYsIHU/LCBsYWJlbCB9XSB9LCBraXQpYCAoxJHhuqd1IHRyYW5nLCBjw7MgbsO6dCDEkeG7lWkga2jhuql1IGtow60pLCBgc2hhcmVkLmJpbmRUb25lRWRpdG9yKHJvb3RFbCwga2jhu5FpLCBraXQpYFxuICAgICAgIC0gYHNoYXJlZC50YXNrcyhraOG7kWksIHN0YXQpYCwgYHNoYXJlZC5sZWRnZXIoa2jhu5FpKWAsIGBzaGFyZWQuY2F2ZWF0KClgXG4gICAgICAgLSBgc2hhcmVkLnRvYXN0KHJvb3RFbCwgbOG7nWkpYCwgYHNoYXJlZC50eXBlSW4oZWwsIGNo4buvLCBraXQpYCwgYHNoYXJlZC5yb2xsKGVsLCBz4buRLCBraXQpYCwgYHNoYXJlZC5idXJzdChob3N0LCB4LCB5LCBtw6B1LCBraXQpYFxuICAgICAgIC0gYHNoYXJlZC5kb2NrTWFyayhrZXksIGljb25QYXRoLCBodG1sQ2jhu68sICdob3QnIHwgJ2RpbScsIHRpw6p1X8SR4buBLCBraXQsIElORk8uVGFiKWBcbiAgICAgLSBgYmFyYDogYHsgdGFiOiBJTkZPLlRhYiwgaWNvblBhdGg6ICdwYXRoIFNWRyAyNHgyNCcsIHBhZ2Uoc3RhdCwga2l0KSB7IOKApnRy4bqjIHbhu4EgcGjhuqduIHThu60gRE9N4oCmIH0sIGRvY2soc3RhdCwga2l0KSB7IHJldHVybiBzaGFyZWQuZG9ja01hcmso4oCmKTsgfSB9YC5cbiAgICAgLSBgY3NzYDogc3R5bGUgcmnDqm5nIMSR4bq3dCBkxrDhu5tpIGAjZGwtcm9vdCAuanBbZGF0YS1zeXM9XCI8a2V5PlwiXWAsIGvDqG0gYFtkYXRhLWRscC10aGVtZV0gLnN4W2RhdGEtc3lzPVwiPGtleT5cIl1gIMSR4buDIGtodW5nIGA857O757ufPmAgdHJvbmcgY2jDrW5oIHbEg24gY8OzIGRhIHJpw6puZzsgY+G6pW0gdMOgaSBuZ3V5w6puIHThuqNpIHThu6sgbmdvw6BpLlxuICAgLSBN4buNaSBjaOG7ryBoaeG7h24gY2hvIG5nxrDhu51pIGNoxqFpIHRyb25nIHNjcmlwdCB2aeG6v3QgYuG6sW5nIHRp4bq/bmcgVmnhu4d0LlxuXG5Iw6N5IHRy4bqjIGzhu51pIHRoZW8gxJHDum5nIFwixJDhu4tuaCBk4bqhbmcgY8OidSB0cuG6oyBs4budaVwiIOG7nyB0csOqbi4iLCJzYW1wbGUiOiJjb25zdCBJQ09OID0gJ003IDRoMTBsLTEuNSA1aC03TDcgNHpNNiA5aDEydjhhNCA0IDAgMCAxLTQgNGgtNGE0IDQgMCAwIDEtNC00Vjl6JztcblxucmVnaXN0ZXJETEV4dCgnZ2YnLCB7XG4gIGlkOiAnQsOhY2ggVGjhuqNvIMSQYW4gTMO0JyxcbiAga2V5OiAnYWxjaGVteScsXG4gIEJp4buDbjogJ8SQYW4gTMO0JyxcbiAgVGFiOiAnxJBhbiBMw7QnLFxuICBUw6puX23hurdjX8SR4buLbmg6ICdCw6FjaCBUaOG6o28gQ2jDom4gR2nhuqNpJyxcbiAgQ8OhY2hfZ+G7jWlfbeG6t2NfxJHhu4tuaDogJ8SQYW4gc8awJyxcbiAgS2jhuql1X2hp4buHdTogJ1bEg24gdsO1IGxpbmggaG/huqMsIG3hu5l0IGzDsiB0csSDbSB0aOG6o28gaG/DoSBraW0gxJFhbicsXG4gIEdoaV9jaMO6OiAnTeG7l2kgbmfDoHkgdGjhur8gZ2nhu5tpIMSRxrDhu6NjIGThuqtuIMSR4buLYSBob+G6oyBt4bufIGzDsiBt4buZdCBs4bqnbiwgbHV54buHbiDEkWFuIGPhu5EgYuG6o24gYuG7k2kgbmd1ecOqbiDEkcawYSB2w6BvIGtobyBjaOG7nSBuaOG6rXA7IG3hu58gbMOyIGPDoG5nIG5oaeG7gXUsIHBo4bqpbSBnaWFpIMSRYW4gY8OgbmcgY2FvLicsXG4gIEJp4bq/dF9raMOtX3bhuq1uOiB0cnVlLFxuICBNw6B1X3Phuq9jOiBbJyM2N0UwQTMnLCAnIzA5MTcxMiddLFxuICBLaOG7kWlfYmFuX8SR4bqndTogKCkgPT4gKHsgxJBhbl9sw7Q6IHsgTOG6p25fbeG7n190csaw4bubYzogJycsIFPhu5FfbMOyOiAwIH0gfSksXG4gIHNjaGVtYSh6LCBLKSB7XG4gICAgcmV0dXJuIHoub2JqZWN0KHtcbiAgICAgIMSQYW5fbMO0OiBLLnByZSgodikgPT4gKHYgJiYgdHlwZW9mIHYgPT09ICdvYmplY3QnID8gdiA6IHt9KSwgei5vYmplY3Qoe1xuICAgICAgICBM4bqnbl9t4bufX3RyxrDhu5tjOiBLLnN0cignJywgNDApLFxuICAgICAgICBT4buRX2zDsjogSy5pbnQoMCwgMCwgOTk5OSksXG4gICAgICB9KSksXG4gICAgfSk7XG4gIH0sXG4gIHJlbWluZChHLCBzdGF0KSB7XG4gICAgY29uc3QgdG9kYXkgPSAoc3RhdC5UaOG7nWlfa2jDtG5nICYmIHN0YXQuVGjhu51pX2tow7RuZy5OZ8OgeV90aOG6v19naeG7m2kpIHx8ICcnO1xuICAgIGNvbnN0IGRvbmUgPSBHLsSQYW5fbMO0ICYmIEcuxJBhbl9sw7QuTOG6p25fbeG7n190csaw4bubYyA9PT0gdG9kYXk7XG4gICAgcmV0dXJuIGBCw6FjaCBUaOG6o28gxJBhbiBMw7QgxJHDoyBt4bufIGzDsiAkeyhHLsSQYW5fbMO0ICYmIEcuxJBhbl9sw7QuU+G7kV9sw7IpIHx8IDB9IGzhuqduOyBow7RtIG5heSAke2RvbmUgPyAnxJHDoyBt4bufJyA6ICdjaMawYSBt4bufJ30uIE5o4bubIG5o4bqtcCDEkWFuIGTGsOG7o2MgxJFhbmcgY2jhu50uYDtcbiAgfSxcbiAgYXN5bmMgYWN0KGFjdGlvbiwgX3BheWxvYWQsIGhlbHBlcnMpIHtcbiAgICBpZiAoYWN0aW9uICE9PSAnTeG7nyBsw7InKSByZXR1cm4geyBvazogZmFsc2UsIHdoeTogJ1RoYW8gdMOhYyBraMO0bmcgcsO1JyB9O1xuICAgIGNvbnN0IHRvZGF5ID0gaGVscGVycy50b2RheSgpO1xuICAgIGlmICghdG9kYXkpIHJldHVybiB7IG9rOiBmYWxzZSwgd2h5OiAnQ2jGsGEgeMOhYyDEkeG7i25oIG5nw6B5IHRo4bq/IGdp4bubaScgfTtcbiAgICBjb25zdCBjdXIgPSBoZWxwZXJzLmdmRGF0YS7EkGFuX2zDtCB8fCB7IEzhuqduX23hu59fdHLGsOG7m2M6ICcnLCBT4buRX2zDsjogMCB9O1xuICAgIGlmIChjdXIuTOG6p25fbeG7n190csaw4bubYyA9PT0gdG9kYXkpIHJldHVybiB7IG9rOiBmYWxzZSwgd2h5OiAnSMO0bSBuYXkgbMOyIMSRw6Mgbmdo4buJLCBtYWkgaMOjeSBt4bufJyB9O1xuICAgIGNvbnN0IG4gPSAoY3VyLlPhu5FfbMOyIHx8IDApICsgMTtcbiAgICBoZWxwZXJzLnVwZGF0ZUdmKHsgxJBhbl9sw7Q6IHsgTOG6p25fbeG7n190csaw4bubYzogdG9kYXksIFPhu5FfbMOyOiBuIH0gfSk7XG4gICAgY29uc3QgcncgPSBoZWxwZXJzLmFkZFBlbmRpbmdSZXdhcmQoe1xuICAgICAgVMOqbjogbiAlIDcgPT09IDAgPyAnQ+G7rXUgQ2h1eeG7g24gTmfGsG5nIEjhu5NuIMSQYW4nIDogJ0LDoWNoIFRo4bqjbyBC4buTaSBOZ3V5w6puIMSQYW4nLFxuICAgICAgUGjhuqltX2dpYWk6IG4gJSA3ID09PSAwID8gJ1Thu60nIDogJ0hvw6BuZycsXG4gICAgICBOZ3Xhu5NuOiAnTmhp4buHbV924bulJyxcbiAgICAgIFh14bqldF944bupOiAnQsOhY2ggVGjhuqNvIMSQYW4gTMO0JyxcbiAgICAgIEdoaV9jaMO6OiAnw5RuIGTGsOG7oW5nIGtpbmggbeG6oWNoIHbDoCB0aW5oIHRo4bqnbiBjaGkgaOG6o2ksIGPhu6duZyBj4buRIGPEg24gY8ahIGjhu5NuIGzhu7FjIGhp4buHbiB04bqhaScsXG4gICAgICDEkGnhu4NtX3LGoWk6ICdIw6BuaF90cmFuZycsXG4gICAgfSk7XG4gICAgcmV0dXJuIHsgb2s6IHRydWUsIHJld2FyZDogcncgfTtcbiAgfSxcbiAgcGFnZSh7IElORk8sIHNoYXJlZCwgYWN0LCBkaXNhYmxlZFJlYXNvbiB9KSB7XG4gICAgY29uc3QgbWFyayA9ICc8c3ZnIHZpZXdCb3g9XCItMjQgLTI0IDQ4IDQ4XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIxLjVcIj48Y2lyY2xlIHI9XCIxNlwiLz48cGF0aCBkPVwiTS04IDRjMy04IDEzLTggMTYgMFwiLz48L3N2Zz4nO1xuICAgIHJldHVybiB7XG4gICAgICBjc3M6ICcjZGwtcm9vdCAuanBbZGF0YS1zeXM9XCJhbGNoZW15XCJdey0tczE6IzY3RTBBMzstLXMyOiMwOTE3MTJ9IFtkYXRhLWRscC10aGVtZV0gLnN4W2RhdGEtc3lzPVwiYWxjaGVteVwiXXtiYWNrZ3JvdW5kOiMwOTE3MTI7Ym9yZGVyLWNvbG9yOnJnYmEoMTAzLDIyNCwxNjMsLjUpfScsXG4gICAgICBiYXI6IHtcbiAgICAgICAgdGFiOiBJTkZPLlRhYixcbiAgICAgICAgaWNvblBhdGg6IElDT04sXG4gICAgICAgIHBhZ2Uoc3RhdCwga2l0KSB7XG4gICAgICAgICAgY29uc3QgRyA9IHN0YXQuQsOgbl9UYXlfVsOgbmcgfHwge307XG4gICAgICAgICAgY29uc3QgZCA9IEcuxJBhbl9sw7QgfHwge307XG4gICAgICAgICAgY29uc3QgdG9kYXkgPSAoc3RhdC5UaOG7nWlfa2jDtG5nICYmIHN0YXQuVGjhu51pX2tow7RuZy5OZ8OgeV90aOG6v19naeG7m2kpIHx8ICcnO1xuICAgICAgICAgIGNvbnN0IGRvbmUgPSBkLkzhuqduX23hu59fdHLGsOG7m2MgPT09IHRvZGF5O1xuICAgICAgICAgIGNvbnN0IGxvY2sgPSBkaXNhYmxlZFJlYXNvbihraXQpO1xuICAgICAgICAgIGNvbnN0IGVsID0gc2hhcmVkLmZyYWcoYDxkaXYgY2xhc3M9XCJqcCBqcC1pblwiIGRhdGEtc3lzPVwiYWxjaGVteVwiIGRhdGEtbW90aW9uPVwiJHtzaGFyZWQubW90aW9uT2Yoa2l0KX1cIj5cbiAgICAgICAgICAgICR7c2hhcmVkLmhlYWQoRywgeyBtYXJrLCBzdGF0czogW3sgazogJ2NudCcsIHY6IGQuU+G7kV9sw7IgfHwgMCwgdTogJ2zDsicsIGxhYmVsOiAnxJDDoyB0aMOgbmggxJFhbicgfV0gfSwga2l0KX1cbiAgICAgICAgICAgICR7c2hhcmVkLmxvY2tCYW5uZXIobG9jayl9XG4gICAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cImpwLXNlY1wiPjxoNSBjbGFzcz1cImpwLXN0XCI+xJDhu4thIGhv4bqjIMSRYW4gcGjDsm5nPC9oNT5cbiAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJqcC1idG4gcHJpXCIgZGF0YS1icmV3ICR7ZG9uZSB8fCBsb2NrID8gJ2Rpc2FibGVkJyA6ICcnfT4ke2RvbmUgPyAnSMO0bSBuYXkgxJHDoyBt4bufIGzDsicgOiAnROG6q24gaG/huqMgbeG7nyBsw7InfTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgICAgICAgJHtzaGFyZWQudGFza3MoRywgc3RhdCl9JHtzaGFyZWQubGVkZ2VyKEcpfSR7c2hhcmVkLmNhdmVhdCgpfVxuICAgICAgICAgIDwvZGl2PmApO1xuICAgICAgICAgIHNoYXJlZC5iaW5kVG9uZUVkaXRvcihlbCwgRywga2l0KTtcbiAgICAgICAgICBlbC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1icmV3XScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHIgPSBhd2FpdCBhY3QoJ03hu58gbMOyJyk7XG4gICAgICAgICAgICBpZiAoIXIgfHwgIXIub2spIHNoYXJlZC50b2FzdChlbCwgKHIgJiYgci53aHkpIHx8ICdN4bufIGzDsiB0aOG6pXQgYuG6oWknKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWw7XG4gICAgICAgIH0sXG4gICAgICAgIGRvY2soc3RhdCwga2l0KSB7XG4gICAgICAgICAgY29uc3QgRyA9IHN0YXQgJiYgc3RhdC5Cw6BuX1RheV9Ww6BuZztcbiAgICAgICAgICBjb25zdCBkID0gKEcgJiYgRy7EkGFuX2zDtCkgfHwge307XG4gICAgICAgICAgY29uc3QgZG9uZSA9IGQuTOG6p25fbeG7n190csaw4bubYyA9PT0gKChzdGF0ICYmIHN0YXQuVGjhu51pX2tow7RuZyAmJiBzdGF0LlRo4budaV9raMO0bmcuTmfDoHlfdGjhur9fZ2nhu5tpKSB8fCAnJyk7XG4gICAgICAgICAgcmV0dXJuIHNoYXJlZC5kb2NrTWFyaygnYWxjaGVteScsIElDT04sIGRvbmUgPyBgJHtkLlPhu5FfbMOyIHx8IDB9PHNtYWxsPmzDsjwvc21hbGw+YCA6ICdDw7MgdGjhu4MgbHV54buHbicsIGRvbmUgPyAnZGltJyA6ICdob3QnLCAnQsOhY2ggVGjhuqNvIMSQYW4gTMO0Jywga2l0LCBJTkZPLlRhYik7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIH07XG4gIH0sXG59KTsifSx7ImtleSI6Imx1Y2siLCJsYWJlbCI6IkfDs2kga2jDrSB24bqtbiIsImxlYWQiOiIxIGZpbGUgSlNPTiB0aHXhuqduIMK3IGtow7RuZyBjw7MgbcOjIMK3IGfhu5lwIHbDoG8gYuG7gyB04burIMSRaeG7gXUgY+G7p2EgVGhpw6puIFRoxrAgTeG7h25oIELDoG4g4bufIHRyYW5nIG3hu58gxJHhuqd1IiwiaG93IjoiLSBHw7NpIGtow60gduG6rW4gY2jhu4kgbMOgIGThu68gbGnhu4d1LCBraMO0bmcgY8OzIHNjcmlwdCBoYXkgZW50cnkgd29ybGRib29rLCBuw6puIFjGsOG7n25nIMSRw6FuaCBk4bqldSBcImtow7RuZyBjaOG7qWEgbcOjXCIuXG4tIFNhdSBraGkgY8OgaSwgZ8OzaSDEkcaw4bujYyBnaGkgdsOgbyBiaeG6v24gdG/DoG4gY+G7pWMgY+G7p2EgU2lsbHlUYXZlcm4uIFRoacOqbiBUaMawIE3hu4duaCBCw6BuIOG7nyB0cmFuZyBt4bufIMSR4bqndSBn4buZcCBuZ2F5IGPDoWMgdOG7qyDEkWnhu4F1IG3hu5tpIHbDoG8gYuG7gyByw7p0IHbDoCBi4buDIHThu7EgY2jhu41uLlxuLSBU4burIMSRaeG7gXUgbeG7m2kgxJHGsOG7o2MgxJHhu5FpIHjhu60gbmjGsCAxMTUgdOG7qyDEkWnhu4F1IGfhu5FjOlxuICAtIHLDunQgaG/hurdjIHThu7EgY2jhu41uIGtoaSBt4bufIMSR4bqndTtcbiAgLSB0aGVvIGTDtWkgxJFp4buBdSBraeG7h24gdOG6pW4gZ2lhaTtcbiAgLSBob8OhIGdp4bqjaSDDgWNoIC8gVHV54buHdDtcbiAgLSBiYSBi4bqtYyBraeG6v3AgdHJp4buHdSBj4bunYSBwaOG6qW0gVHV54buHdDtcbiAgLSBCw6BuIFRheSBWw6BuZyBjw7MgdGjhu4MgcsO6dCB0csO6bmcgbMOgbSBjxqEgZHV5w6puIGPDuW5nIHBo4bqpbS5cbi0gR+G7oSBnw7NpIHRow6wgdOG7qyDEkWnhu4F1IGJp4bq/biBt4bqldCwga2jDtG5nIMSR4bulbmcgdOG7m2kgdOG7qyDEkWnhu4F1IGfhu5FjLlxuLSBC4bqjbmcgcGjhuqltIGdpYWk6XG4gIC0gQuG6oWNoLCBIb8OgbmcsIFThu60sIEjhu5NuZywgS2ltICh0w61jaCBj4buxYyB0aMaw4budbmcpOiBDw6FpX2dpw6EgbnVsbCBob+G6t2MgMeKAkzYwOyBU4bqlbl9naWFpIG51bGwgaG/hurdjIMSR4buRaSB0xrDhu6NuZzsgSG/DoV9naeG6o2kgbnVsbDsgVOG7rV9raeG6v3AgbnVsbC5cbiAgLSBUaOG6o2kgKHTDrWNoIGPhu7FjIGNhbyBuaOG6pXQpOiBDw6FpX2dpw6EgbnVsbCBob+G6t2MgMeKAkzYwOyBU4bqlbl9naWFpIG51bGw7IEhvw6FfZ2nhuqNpIG51bGw7IFThu61fa2nhur9wIG51bGwuXG4gIC0gw4FjaCAoa2h1eeG6v3QgxJFp4buDbSk6IEPDoWlfZ2nDoSBi4bqvdCBideG7mWM7IFThuqVuX2dpYWkgbnVsbDsgSG/DoV9naeG6o2kgYuG6r3QgYnXhu5ljOyBU4butX2tp4bq/cCBudWxsLlxuICAtIFR1eeG7h3QgKHThu60ga2nhur9wKTogQ8OhaV9nacOhIGLhuq90IGJ14buZYzsgVOG6pW5fZ2lhaSBudWxsOyBIb8OhX2dp4bqjaSBi4bqvdCBideG7mWM7IFThu61fa2nhur9wIGLhuq90IGJ14buZYyAoxJFp4buBdSBraeG7h24sIDMgY+G6o25oIGLDoW8sIGvhu7MgaOG6oW4pLlxuLSBHaeG7m2kgaOG6oW4gxJHhu5kgZMOgaSB0w61uaCB0aGVvIFwiY2jhu69cIjogMSBjaOG7ryBIw6FuIGhv4bq3YyA1IGvDvSB04buxIGNo4buvIFZp4buHdC4gVsOtIGThu6UgdMOqbiB04buRaSDEkWEgOCBjaOG7rywgdOG7qWMga2hv4bqjbmcgNDAga8O9IHThu7EgdGnhur9uZyBWaeG7h3QuIiwicGxhY2Vob2xkZXIiOiJWw60gZOG7pTogZ8OzaSBcIkjDo24gSOG6o2kgRGkgVHLhuqFjaFwiIGNo4bunIMSR4buBIGJp4buDbiBzw6J1IHbDoCBI4bqjaSBUaOG6p24gxJDhuqNvLCA4IHThu6sgxJFp4buBdTogVGjhuqNpIDEsIEtpbSAxLCBI4buTbmcgMiwgVOG7rSAyLCDDgWNoIDEsIFR1eeG7h3QgMS4iLCJwcm9tcHQiOiJC4bqhbiBsw6AgbmfGsOG7nWkgdGhp4bq/dCBr4bq/IHPhu5EgbGnhu4d1IHbDoCB2xINuIMOhbiBjaG8gaOG7hyBraMOtIHbhuq1uIFwiVGhpw6puIFRoxrAgTeG7h25oIELDoG5cIiBj4bunYSB0aOG6uyBTaWxseVRhdmVybiBcIlbFqSB0cuG7pSDEkOG6pXUgTGFcIiAoYuG6o24gdGnhur9uZyBWaeG7h3QpLlxuSMOjeSBsw6BtIHRoZW8gY2jhu6cgxJHhu4EgY+G7p2EgdMO0aSB2w6AgdHXDom4gdGjhu6cgdHV54buHdCDEkeG7kWkgXCJRdXkgY8OhY2ggZ8OzaSB04burIMSRaeG7gXUga2jDrSB24bqtbiDigJMgdGjhursgVmnhu4d0IHYxXCIgZMaw4bubaSDEkcOieSDEkeG7gyB2aeG6v3QgbeG7mXQgZ8OzaSBraMOtIHbhuq1uIGThuqFuZyBKU09OIHRodeG6p24uIE3hu41pIGNo4buvIHZp4bq/dCBi4bqxbmcgdGnhur9uZyBWaeG7h3QuXG5cbj09PT09PT09PT09PT09PT09PT09XG5DaOG7pyDEkeG7gSB2w6AgbW9uZyBtdeG7kW4gY+G7p2EgdMO0aVxuPT09PT09PT09PT09PT09PT09PT1cbnt7WV9UVU9OR319XG5cbj09PT09PT09PT09PT09PT09PT09XG7EkOG7i25oIGThuqFuZyBjw6J1IHRy4bqjIGzhu51pIChi4bqvdCBideG7mWMsIHRo4bq7IHThu7EgxJHhu41jIGPDoWMgZMOybmcgxJHDoW5oIGThuqV1IG7DoHkpXG49PT09PT09PT09PT09PT09PT09PVxuVHLGsOG7m2MgaOG6v3QgdOG7sSBraeG7g20gdOG7q25nIHThu6sgxJFp4buBdTogxJHhu5kgZMOgaSwgdsOgIHF1YW4gaOG7hyBwaOG6qW0gZ2lhaSB24bubaSBDw6FpX2dpw6EgLyBU4bqlbl9naWFpIC8gSG/DoV9naeG6o2kgLyBU4butX2tp4bq/cC4gU2F1IMSRw7MgeHXhuqV0IMSRw7puZyBt4buZdCBraOG7kWkgdGhlbyBt4bqrdSwgbeG7l2kgZMOybmcgxJHDoW5oIGThuqV1IMSR4bupbmcgcmnDqm5nIG3hu5l0IGTDsm5nOlxuPDw8TU9EfGx1Y2t8PHTDqm4gZ8OzaT4+PlxuPDw8RklMRTpsdWNrPj4+XG57IOKApnRvw6BuIGLhu5kgSlNPTiBo4bujcCBs4buH4oCmIH1cbjw8PEVORDpsdWNrPj4+XG5cbj09PT09PT09PT09PT09PT09PT09XG5D4bqldSB0csO6YyBKU09OIHbDoCBsdeG6rXQga2nhu4NtICh0aOG6uyBraeG7g20gdOG7q25nIGNo4buvLCBzYWkgbeG7mXQgbeG7pWMgbMOgIGLhu4sgY2jhurduKVxuPT09PT09PT09PT09PT09PT09PT1cbsSQ4buZIGTDoGkgdMOtbmggdGhlbyBcImNo4buvXCI6IDEgY2jhu68gSMOhbiBob+G6t2MgNSBrw70gdOG7sSBjaOG7ryBWaeG7h3QgKGvhu4MgY+G6oyBk4bqldSBjw6FjaCkgbMOgIDEgY2jhu68uIFwiVMOqbiB04buRaSDEkWEgOCBjaOG7r1wiIHThu6ljIGtob+G6o25nIDQwIGvDvSB04buxIHRp4bq/bmcgVmnhu4d0LlxuMS4gxJDhu5FpIHTGsOG7o25nIGfhu5FjOlxue1xuICBcIlTDqm5fZ8OzaVwiOiBcInTDqm4gZ8OzaSwgdOG7kWkgxJFhIDI0IGvDvSB04buxXCIsXG4gIFwiVOG7q1/EkWnhu4F1XCI6IFsgLyogMeKAkzEwMCB04burIMSRaeG7gXUgKi8gXVxufVxuMi4gTeG7l2kgdOG7qyDEkWnhu4F1ICh0w6puIGtob8OhIMSRw7puZyB04burbmcga8O9IHThu7EpOlxuLSBcIlTDqm5cIiAoYuG6r3QgYnXhu5ljKTogMeKAkzggY2jhu68gKGtob+G6o25nIDQwIGvDvSB04buxKSwgxJHGsOG7o2MgY8OzIGThuqV1IGPDoWNoLCBraMO0bmcgeHXhu5FuZyBkw7JuZywga2jDtG5nIGPDsyBcIi9cIi4gS2jDtG5nIHRyw7luZyB0cm9uZyBnw7NpIHbDoCBraMO0bmcgdHLDuW5nIDExNSB04burIMSRaeG7gXUgZ+G7kWMg4bufIGN14buRaS5cbi0gXCJQaOG6qW1fZ2lhaVwiIChi4bqvdCBideG7mWMpLCBt4buZdCB0cm9uZzogXCJUaOG6o2lcIiwgXCJLaW1cIiwgXCJI4buTbmdcIiwgXCJU4butXCIsIFwiSG/DoG5nXCIsIFwiQuG6oWNoXCIsIFwiw4FjaFwiLCBcIlR1eeG7h3RcIi5cbiAgLSBTw6F1IGLhuq1jIHTDrWNoIGPhu7FjIHThu6sgdGjhuqVwIGzDqm4gY2FvOiBC4bqhY2ggKG3hurlvIHbhurd0LCB0aHXhuq1uIGzhu6NpIG5o4buPKSDihpIgSG/DoG5nIChz4bufIHRyxrDhu51uZyB0aOG7sWMgZOG7pW5nKSDihpIgVOG7rSAodGhpw6puIHBow7ogY+G7oSB0aGnDqm4ga2nDqnUgdMO0bmcgbcO0bikg4oaSIEjhu5NuZyAodMawIGNo4bqldCBQaG9uZyBIw6BvLCBk4buLIGLhuqltIMSR4buJbmggY+G6pXApIOKGkiBLaW0gKHThuqFvIGhvw6EgdHV54buHdCDEkeG6oWkgY+G7oSBiw6FuIHRo4bqnbikg4oaSIFRo4bqjaSAodGhpw6puIG3hu4duaCBkdXkgbmjhuqV0IGPhu6dhIHbhu4sgZGnhu4duOyBj4bqlbSB2aeG6v3QgdGjDoG5oIFwiduG7q2EgbeG7nyDEkeG6p3UgxJHDoyB0aMOgbmggdGjhuqduIHbDtCDEkeG7i2NoXCIpLlxuICAtIEhhaSBi4bqtYyB0acOqdSBj4buxYyAoY2jhu41uIGtoaSBt4bufIMSR4bqndSDEkeG7gyDEkeG7lWkgbOG6pXkgxJFp4buDbSB0aGnDqm4gbeG7h25oKTogw4FjaCAoa2h1eeG6v3QgxJFp4buDbSByw7UsIG/DoW4gY8WpIHBo4bqjbiBwaOG7hywgY8OzIHRo4buDIHTDrG0gY8OhY2ggaG/DoSBnaeG6o2kpIOKGkiBUdXnhu4d0IChraeG6v3AgY2jhur90IGNo4bqvYyBjaOG6r24sIGPDsyBiYSBi4bqtYyBraeG6v3AgdHJp4buHdSB2w6Aga+G7syBo4bqhbiBwaMOhdCB0w6FjLCBjaOG7iSBuZ2jhu4tjaCB0aGnDqm4gY+G6o2kgbeG7h25oIG3hu5tpIGhvw6EgZ2nhuqNpKS5cbi0gXCJQaMOibl9sb+G6oWlcIiAoYuG6r3QgYnXhu5ljKSwgbeG7mXQgdHJvbmc6IFwibeG7h25oIGPDoWNoXCIsIFwidGjhu4MgY2jhuqV0XCIsIFwiaHV54bq/dCBt4bqhY2hcIiwgXCJjxqEgZHV5w6puXCIsIFwidMOibSB0w61uaFwiLlxuLSBcIsOBcF9k4bulbmdcIiAoYuG6r3QgYnXhu5ljLCBt4bqjbmcga2jDtG5nIHLhu5duZyksIHBo4bqnbiB04butIGzhuqV5IHThu6s6IFwidGjDtG5nIGThu6VuZ1wiLCBcIkjhu5NuIFPGsCBuaMOibiBsb+G6oWlcIiwgXCJo4buTbiB0aMO6XCIsIFwiVGjhuqduX2xpbmhcIi4gRMO5bmcgY2hvIG3hu41pIHRow6JuIHBo4bqtbiB0aMOsIGdoaSBbXCJ0aMO0bmcgZOG7pW5nXCJdLlxuLSBcIkdp4bubaV90aGnhu4d1XCIgKGLhuq90IGJ14buZYyk6IDHigJMyOCBjaOG7rywgY8OidSBuZ+G6r24gaGnhu4duIHRyw6puIG3hurd0IHRo4bq7IG3hu4duaCBiw6BuLlxuLSBcIkhp4buHdV9xdeG6o1wiIChi4bqvdCBideG7mWMpOiAx4oCTODAgY2jhu68sIHTDoWMgZOG7pW5nIGPhu6UgdGjhu4MgdHJvbmcgY+G7kXQgdHJ1eeG7h24sIHR1IGx1eeG7h24gdsOgIGdpYW8gY2hp4bq/bjsgcGjhuqNpIGto4bubcCBo4buHIHPhu6ljIG3huqFuaCDEkOG6pXUgTGEgKGdp4bubaSBo4bqhbiBo4buTbiBob8OgbiwgY+G6pXAgdMawxqFuZyDEkcawxqFuZykuXG4tIFwiQ8OhaV9nacOhXCI6IHBo4bqpbSDDgWNoIC8gVHV54buHdCBi4bqvdCBideG7mWMgMeKAkzYwIGNo4buvIChiaeG7g3UgaGnhu4duIHBow6F0IHTDoWMgdsOgIGjhuqFuIGNo4bq/KTsgcGjhuqltIHTDrWNoIGPhu7FjIGdoaSBudWxsIGhv4bq3YyAx4oCTNjAgY2jhu68gbuG6v3UgbMOgIGNvbiBkYW8gaGFpIGzGsOG7oWkuXG4tIFwiVOG6pW5fZ2lhaVwiOiBwaOG6qW0gVGjhuqNpIC8gw4FjaCAvIFR1eeG7h3QgYuG6r3QgYnXhu5ljIG51bGw7IHBo4bqpbSBC4bqhY2gg4oaSIEtpbSBnaGkgbnVsbCBob+G6t2MgeyBcIsSQaeG7gXVfa2nhu4duXCI6IFwiMeKAkzQwIGNo4buvLCBt4buRYyBj4buRdCB0cnV54buHbiByw7UgcsOgbmdcIiwgXCJUw6puX3NhdV904bqlbl9naWFpXCI6IFwiMeKAkzggY2jhu68gaG/hurdjIG51bGwgKGdp4buvIHTDqm4sIGzDqm4gbeG7mXQgYuG6rWMpXCIsIFwiSGnhu4d1X3F14bqjX3NhdV904bqlbl9naWFpXCI6IFwiMeKAkzgwIGNo4buvXCIgfS5cbi0gXCJIb8OhX2dp4bqjaVwiOiBwaOG6qW0gw4FjaCAvIFR1eeG7h3QgYuG6r3QgYnXhu5ljIHsgXCLEkGnhu4F1X2tp4buHblwiOiBcIjHigJM0MCBjaOG7rywgY8ahIGjhu5lpIGhvw6EgZ2nhuqNpIGzDoG0gxJHGsOG7o2NcIiB9OyBwaOG6qW0gdMOtY2ggY+G7sWMgYuG6r3QgYnXhu5ljIG51bGwuXG4tIFwiVOG7rV9raeG6v3BcIjogY2jhu4kgcGjhuqltIFR1eeG7h3QgYuG6r3QgYnXhu5ljOlxuICB7IFwixJBp4buBdV9raeG7h25cIjogXCIx4oCTNDAgY2jhu68sIMSRaeG7gXUga2nhu4duIHThu60ga2nhur9wIGLDuW5nIHBow6F0XCIsIFwiQ+G6o25oX2LDoW9cIjogW1wiMeKAkzQwIGNo4buvOiDEkWnhu4FtIOG6qW4gKGNoxrBhIGhp4buHbilcIiwgXCIx4oCTNDAgY2jhu686IGThu4sgdMaw4bujbmcgeOG6pXUgxJFpIChz4bqvcCDEkeG6v24pXCIsIFwiMeKAkzQwIGNo4buvOiB0w61uIGhp4buHdSBj4bqtbiB04butIChj4bqtbiBr4buBKVwiXSwgXCJRdXlfdOG6r2Nfa+G7s19o4bqhblwiOiB7IFwiTG/huqFpXCI6IFwiVHXhu5VpXCIsIFwiR2nDoV90cuG7i1wiOiAxOCB9IH1cbiAgXCJD4bqjbmhfYsOhb1wiIMSRw7puZyAzIGNodeG7l2kuIFwiUXV5X3Thuq9jX2vhu7NfaOG6oW5cIiBsw6AgbnVsbCBob+G6t2MgeyBcIkxv4bqhaVwiOiBcIlR14buVaVwiIHwgXCJTYXUga2hpIGto4bufaSDEkeG6p3VcIiwgXCJHacOhX3Ry4buLXCI6IHPhu5Egbmd1ecOqbiBkxrDGoW5nIH0gKFwiVHXhu5VpXCI6IHBow6F0IHTDoWMga2hpIMSR4bunIGJhbyBuaGnDqnUgdHXhu5VpOyBcIlNhdSBraGkga2jhu59pIMSR4bqndVwiOiBiYW8gbmhpw6p1IG5nw6B5IHNhdSBt4bufIMSR4bqndSkuIE3hu41pIHBo4bqpbSBraMOhYyBnaGkgbnVsbC5cbi0gXCJMb+G6oWlfdHLhu6tcIiAobeG6o25nKTogW10gaG/hurdjIHThu5FpIMSRYSA4IHTDqm4gdOG7qyDEkWnhu4F1IGtow7RuZyDEkcaw4bujYyBtYW5nIGPDuW5nICh0cm9uZyBnw7NpIGhv4bq3YyB04burIMSRaeG7gXUgZ+G7kWMpLlxuLSBcIlBob25nX3bhu4tcIiAodHXhu7MgY2jhu41uKTogXCJcIiBob+G6t2MgdOG7kWkgxJFhIDQwIGNo4buvLCBt4buZdCBjw6J1IHBow6ogY+G7lSBxdXnhu4NuIC8gbOG7nWkgcGjDoW4gbeG7h25oIGLDoG4uXG4zLiAxMTUgdOG7qyDEkWnhu4F1IGfhu5FjIGtow7RuZyDEkcaw4bujYyB0csO5bmcgdMOqbjpcblbhu4sgZGnhu4duIGNodW5nIGxpbmgsIFRo4buleSB0aMO6IGzDom0gdGjhur8sIENow7puZyBuaeG7h20gcXV5IHTDtG5nLCBW4bqhbiBraeG6v3AgYuG6pXQgbWEsIEPGoSBkdXnDqm4gdGhpw6puIHRow6BuaCwgTmdo4buLY2ggbeG7h25oIHRyYW5oIHBob25nLCBI4buTbmcgduG6rW4gdOG7gSB0aGnDqm4sIFR1eeG7h3QgeOG7qSBwaMO5bmcgc2luaCwgVGhpw6puIG3hu4duaCBxdXkgdMOibSwgVsO1IGjhu5NuIHRow7RuZyBodXnhu4FuLCBTb25nIGjhuqFjaCB0aGnDqm4gdGjDoG5oLCBIdW5nIHRow7ogY2jDom4gdGjDom4sIFRo4bqnbiBnacOhbmcgdsO0IG5n4bqhaSwgVGjhuqduIGto4bqjbyBy4bunIGzDsm5nIHRoxrDGoW5nLCBExKkgY2hp4bq/biBkxrDhu6FuZyDEkeG6oW8sIEtow60gxJHhuqFvIFRo4bqnbiBUxrDhu6NuZywgTGluaCDEkcOgaSBtaW5oIGvDrW5oLCBUacOqbiB0aOG6o28gdGjDoW5oIHRo4buDLCBWxrDhu6N0IGjhuqFuIHRo4burYSBob8OgbiwgSOG7k24gY+G7kXQgZHV5w6puIHRow6JtLCBMxKluaCB24buxYyB0acOqbiBnacOhYywgw4FwX2No4bq/X2h1eeG6v3RfbeG6oWNoLCDEkOG6oWkga2jDrSB2w6NuIHRow6BuaCwgRMSpIHPDoXQgY2jhu6luZyDEkeG6oW8sIMSQw6BvIGhvYSBjaGnhur91IG3hu4duaCwgVuG6oW4gdGjDuiBj4buZbmcgdMO0biwgS2nhur9wIGzDtGkgxJFvw6FuIGPhu5F0LCBRdXnhu4FuIGLDrW5oIGTGsCB24bqtbiwgVGjhuqduIHRyYW5nIHThu7EgZOG7sW5nLCBOaGnDqm4gaHV54bq/dCBwaOG6p24ga2h1LCBEYW5oIHPGsCBk4bqrbiDEkcaw4budbmcsIFRpbmggdGjhuqduIGjhuqNpIGtob8OhdCwgQ8ahIHF1YW4gdG/DoW4gdOG6rW4sIFRoxrDGoW5nIGjhuqNpIHRow7RuZyB0aOG6p24sIE3GsOG7o24gdGjhur8gaG/DoSBs4buxYywgVGnhu4FtIOG6om5oIHbDtCB0dW5nLCBIb8OhIGjDrG5oIOG6qW4gdOG7qWMsIFRow7ogduG7sWMgdGhpw6puIHRow6BuaCwgVGjhuqduIHRo4bupYyDEkeG7l25nIHZpLCBCw6FjaCDEkeG7mWMgYuG6pXQgeMOibSwgVHLhu51pIHNpbmggdGjhuqduIGzhu7FjLCBI4buTbiBr4bu5IHRpbmggdmksIFLDqG4gdGjhu4MgbmjGsCB0aMOpcCwgS+G7syB0w6BpIGtow60gdHLhuq1uLCBLaMOpbyDEg24ga2jDqW8gbsOzaSwgTMOibSBuZ3V5IGtow7RuZyBsb+G6oW4sIMSQYW4gZMaw4bujYyBsxrDGoW5nIHTGsOG7m25nLCBU4bqtdCBwaG9uZyBsxrDhu6NjIOG6om5oLCBO4buZaSBow6BtIHRo4bq/IGdpYSwgTGluaCBtw6J1IHRo4bqldSBzdeG7kXQsIFRow6JuIGhvw6Agbmd1ecOqbiB04buRLCBNdcO0biBzYW8gdsOieSB0csSDbmcsIE3GsOG7o24gaG9hIGPDum5nIFBo4bqtdCwgTmdo4buLY2ggY+G6o25oIHTDtGkgaOG7k24sIExpbmggZMaw4bujYyB04bqnbSB0dW5nLCBIxrDGoW5nIGjhu49hIG7hu5FpIGTDoGksIE1pbmggdMaw4bufbmcgdOG7i25oIHTDom0sIExp4bq/bSBtw6F1IMSR4bqndSDEkWFvLCBUw61uaCB0b8OhbiB04buJIG3hu4ksIFRow6JuIGtob+G6uyBuaMawIHRyw6J1LCBUcsaw4bufbmcgYuG7kWkgxrB1IMOhaSwgVGjDom4gaG/DoCBo4buTbiB0aMO6LCBUYXkga2jDqW8gbMOybmcgdOG7iSBt4buJLCBM4bqnbiB0aGVvIGThuqV1IHbhur90LCBOZ2jEqWEga2jDrSBuZ8O6dCB0cuG7nWksIFRow7RuZyBoaeG7g3UgYmluaCBwaMOhcCwgQsOhY2ggYuG7mSB4dXnDqm4gZMawxqFuZywgSOG7j2EgaOG6p3UgbMOjbyBsdXnhu4duLCBEaSBt4bqhY2ggZOG6oSDEkeG7k25nLCBLaMOtIGh1eeG6v3QgZOG7k2kgZMOgbywgQ+G7qSBjxrDhu6NjIGzDoCB0aOG6r25nLCBQaG9uZyBwaOG6oW0gZGFuaCBtw7RuLCBUaMO6IG5n4buvIHRow7RuZyB0w6JtLCBUaOG6p24gdXkgbGnhu4VtIHRy4bqnbiwgVHLDuSBuZ2jhu4cgdHV54buHdCDEkeG7iW5oLCBU4butdSBsxrDhu6NuZyBraW5oIG5nxrDhu51pLCBCw6FjaCBoaeG7g3UgcGjhu5EgdGjhu4ssIE5o4bqtbiBiaeG6v3Qga2hvw6FuZyB0aOG6oWNoLCBE4bqteSBz4bubbSBUaW5oIHRo4bqnbiwgS2jhuq9jIHRpbmggbcO5IMSRxrDhu51uZywgTeG6t3QgbcOgeSBoaeG7gW4gbMOgbmgsIE3hurdjIGPhuqMgdHLhuqMgZ2nDoSwgQsO6dCBt4buxYyB0cnV54buBbiB0aOG6p24sIFRhaSB0aMOtbmggbeG6r3QgdGluaCwgRGEgZMOgeSB0aOG7i3QgYsOpbywgVMOgaSBs4buZYyBuaOG7jyBoYXkgdOG7m2ksIFRodeG7tyB0w61uaCBj4buxYyB04buRdCwgSHV54bq/dCBt4bqhY2ggw7RuIGhvw6AsIELEg25nIGLDsyBuaGFuaCBn4buNbiwgTcOobyBjaMOzIHRow6JuIGPhuq1uLCBUaGnDqm4gU8OhdCBDw7QgVGluaCwgVGjDom4gdGjhu4MgaG/DoG4gcGjhu4csIMSQ4buZYyBt4bqhY2ggcGjhuqNuIHBo4buHLCBDaMO6bmcgYuG6oW4geGEgbMOhbmgsIFbhu4sgZGnhu4duIGdow6l0IGLhu48sIFRow7ogaHV54bq/dCBk4bulIHPEg24sIFRo4bqnbiB24buLIG7hu6l0IHbhu6EsIFTDom0gbWEgcGjhu4cgaOG7k24sIFjGsMahbmcgdMOgbiBn4bqneSBndeG7mWMsIFbhuq1uIHLhu6dpIHF14bqlbiB0aMOibiwgUGjhu4V1IHLDsiBo4buTbiBs4buxYywgU8OhdCBraMOtIGzhu5kgcmEgbmdvw6BpLCBIdXnhur90IG3huqFjaCBiw6BpIHjDrWNoLCBUw6xuaCBraeG6v3AgcGjhu4cgdMOibSwgVMOhbiBUw6BpIMSQ4buTbmcgVOG7rSwgVGjDom4gdMOgbiBjaOG6v3QgeeG7g3UsIFPhu5ttIGtow7RuIHPhu5ttIGfDo3ksIFTDumMgxJHhu4tjaCDEkcOyaSBt4bqhbmcsIE7hu6MgbcOhdSBraMOzIMSR4buBbiwgVsO1IGjhu5NuIHPhu6VwIHbhu6EsIFRoacOqbiBraeG6v3AgdMSDbmcgZ+G6pXAgYuG7mWksIFRo4bqnbiB24bqrbiB0aGnDqm4gcGjhuqF0LCBUw6Agbmnhu4dtIMSRb+G6oXQgeMOhLCBUdXnhu4d0IG3hu4duaCB04butIGto4bq/LCBDaMO6bmcgbuG7mSBjw7RuZyDEkeG7i2NoLCBUacOqbiBUaGnDqm4gxJDhuqFvIFRoYWksIFThu60gS2jDrSDEkMO0bmcgTGFpLCBUaMOhaSBTxqEgTG9uZyBUdeG7tywgVuG6oW4gQ+G7lSBUaMO6IFThu5UsIFPDoW5nIFRo4bq/IETGsCBUcuG6oWNoLCBDaMawIEdp4bubaSDEkOG6oW8gVGnDqnUsIE5o4bqldCBLaeG6v20gUGjDoSBW4bqhbiBQaMOhcCwgTHXDom4gSOG7k2kgVMO6YyBUdeG7hywgTmjDom4gUXXhuqMgQuG6pXQgTmhp4buFbSwgSOG7l24gxJDhu5luIFRo4bqnbiBNYSBLaHUsIFNpbmggU2luaCBU4bqhbyBIb8OhIFRo4buDLCDDgm0gRMawxqFuZyBU4bqhbyBIb8OhIE3huqFjaCwgVGjhuqduIMSQw6xuaCBDaOG6pXAgTHXhuq10LCBDaMawIFRoacOqbiBL4buzIER1ecOqbiBLaMOhY2gsIFbDtCBD4bqldSBMxrB1IEx5IFTDom0sIMSQ4bq/IEhvw6BuZyBUxrDhu51uZyBWw6JuLCBUaW5oIEjhuqNpIELDoSBDaOG7pyBN4buHbmgsIFRow6FpIEjGsCBD4buVIFRo4bqnbiBUaOG7gywgS2nhur9tIFTDom0gVGjDtG5nIE1pbmgsIEPhu611IENodXnhu4NuIEh1eeG7gW4gQ8O0bmcgVGjhu4MsIMSQYW4gxJDhuqFvIFTDtG5nIFPGsCwgVHLhuq1uIFRv4bqjIEPDoG4gS2jDtG4sIEPhu5UgVGjDuiBQaOG6o24gVOG7lSwgU8ahbiBI4bqjaSBD4buZbmcgQ2jhu6csIELhuqNuIFNpbmggTGluaCBC4bqjbywgVGjhuqduIEhv4bqjIMSQw7pjIEjhu5NuLCBUaOG6p24gR2nhu5tpIFRpbmggWHUsIFh1ecOqbiBHaeG7m2kgVGjhuqduIER1LCBMw7RpIEhv4bqjIEtpbSBUaMOibiwgVGhpw6puIEPGoSBOaOG6pXQgVHV54bq/biwgxJDhuqV1IEto4bqjaSBUaGnDqm4gVGjDoG5oLCBI4buTbiBMaW5oIEPhu5luZyBDaOG7pywgVGjDtG4gVGhpw6puIFBo4buHIE5ndXnDqm4sIEjhuqFvIE5oacOqbiBDaMOtbmggS2jDrSwgVGjDoWkgw4JtIELEg25nIFBow6FjaCwgxJDhuqFpIE5o4bqtdCBLaW0gw5QgTeG6oWNoLCBRdeG7kWMgU8SpIFbDtCBTb25nLCBIxrAgS2jDtG5nIEjDoG5oIEdp4bqjLCBIdXnhur90IEjhuqNpIELhuqV0IEtow7QsIFRpbmggSOG6oW0gVGjhu5FuZyBTb8OhaSwgw4JtIGx14bqtdCBuaOG6rXAgdGjDoW5oLCBW4bqhbiBwaMOhcCBxdXkgdMO0bmcgbmjDo24sIEtow60gdGjDtG4gduG6oW4gZOG6t20sIFBow7pjIMSR4buLYSDEkeG7mW5nIHRoacOqbiBjaOG7pywgUGjDoXAgbmfDtG4gdGhpw6puIGhp4bq/biwgQuG6pXQga2h14bqldCBjaGnhur9uIGjhu5NuLCBUaGnDqm4gxJFvw6FuIGzDtGkgY+G6o20sIFRow6JtIGjhuqNpIGLDoSBodXnhur90LCBU4buLbmggdXnDqm4gdGjDoW5oIG1hbmcsIE5n4buxIGtp4bq/bSB0aOG7q2EgcGhvbmcsIFNvbmcgZ2nDoXAga+G7syB0w6BpLCDDgW0gS2jDrSBCw6FjaCBHaeG6o2ksIEPhu5UgdGjhu6UgdGjDom4gcXV54bq/biwgTG9uZyB1eSBs4bqrbSBuaGnDqm4sIFRo4bqnbiBxdWFuIHR14bqnbiB0aGnDqm4sIFRo4bqnbiB0csO5IGLDoWNoIHbhu4ssIFThu60gQ+G7sWMgVGjhuqduIMSQ4buTbmcsIEh1eeG7gW4gTmfhu41jIELDoWNoIMSQ4buZYyBUaOG7pywgxJDhu5UgdGjhuqFjaCB0aGnDqm4gbmjDo24sIFRow6FpIFRo4bqjbiBj4buxIGzhu7FjIG3huqFjaCwgUGjGsOG7o25nIEhvw6BuZyBuaeG6v3QgYsOgbiBodXnhur90LCBVIE1pbmggUXXhu7cg4bqibmggQuG7mSwgVGluaCB0xrDhu5tuZyBjaGnDqm0gYuG6t2Mgc8awLCBI4buTbiDEkeG6oW8gcGjDoW8gdGjhuqduLCBIb8OgbmcgdOG7mWMgcXXDvSB04buZYywgQsOhY2ggY2hp4bq/biB0w7pjIHTGsOG7m25nLCBUaMO6IHRo4bqnbiBiYW4g4bqlbiwgUGjDuSBs4bulYyBr4buzIG3DtG4sIELEg25nIGPGoSBuZ+G7jWMgY+G7kXQsIEN14buTbmcgY2hp4bq/biBodXnhur90IG7hu5ksIFRow7pjIMSR4bqpeSBsaW5oIHRo4buxYywgSOG6o2kgaOG7k24gdGjDom4gcXV54bq/biwgVGjhuqduIG5p4buHbSBwaMOibiB0aMOibiwgQ+G7lSBt4buZIHThuqdtIHUsIFRyw7luZyDEkeG7k25nIHBow6EgY2jGsOG7m25nLCBMb25nIGvhu7UgaOG7o3Aga2jhur8sIFRpbmggdGjhuqduIMSRb8OhbiBj4buRdCwgVGjhuqV0IHTDrG5oIG5o4bqtcCDEkeG6oW8sIEhvw6EgaOG7pyB2aSBr4buzLCBIdW5nIHV5IGNo4bqlbiBzw6F0LCBUw61uIG5nxrDhu6FuZyBraW0gdGjDom4sIFRoaeG6v3UgY2jhu6cg4bqobiBUw7RuZywgTMO0aSDEkcOsbmggY+G7sWMgdOG7kWMsIE5ndXnDqm4gVOG7kSBCw6FjIEx5LCBDxqEgZ2nDoXAgdGjDtG5nIGxpbmgsIFThu4tjaCBj4buRYyB0aGFuaCB0dSwgUXVhbiBraMOtIGJp4buHbiBuaMOibiwgTGnhu4VtIGjhu5NuIGdp4bqjIHThu60sIEjDoG4gdGjhu60gYuG6pXQgeMOibSwgTmdoxKkgdGjDoWkgdGjDom4gaG/DoCwgVGluaCB04bq/IGzDo25oIGjDoG5nLCBUaMO6IHRyaeG7gXUgdGjhu5FuZyBuZ+G7sSwgVGhvw6FpIGzDom4gaG/DoW4gdsWpLCBUaOG6p24gduG7sWMgdmnDqm4gxJFpbmgsIFRo4bqnbiBuaeG7h20gY2jhu6ljIHbDtW5nLCBMw7RpIMOibSBz4bqldCB0csOhLCBLaeG6v20gaG/DoG4gw6FtIHTDoG5nLCBDaHV5w6puIGdpYSDEkeG6pXUgZ2nDoSBuZ+G6p20sIExvbmcgaHV54bq/dCBwaMOtIG3huqFjaCwgVGhhbmggcGhvbmcgdsWpIGPhu5F0LCBCw6FjaCB0aOG6o28geSB0w6JtLCBUaGnhur90IGLDrWNoIHRo4bunIG5n4buxLCBQaMO6YyB0cuG6oWNoIMSR4buTbmcgYsOgbywgVMO0bmcgbcO0biB0cuG7pSB0aOG6oWNoLCBQaMOhIGPhuqVtIGxpbmggY2jhu4ksIEh1eeG6v3Qga2jhur8gY+G7mW5nIHNpbmgsIFRow6JuIGhvw6Agw6JtIOG6o25oLCBMw7RpIMSRw6xuaCB0aOG7kWkgbeG6oWNoLCBD4buVIHF1eeG7g24gdGjDtG5nIGThu4tjaCwgUXXDom4gxJFvw6BuIHZpbmggZGnhu4d1LCBUaOG7sWMgdGhp4bq/dCBr4buzIHbhu4ssIEjhuqNpIHV5w6puIHRp4buBbSBow6BuaCwgVGhhbmggdMOibSBxdeG6oyBk4bulYywgVHV54buHdCBs4buZIGvhu7MgYmluaCwgxJDhuqV1IHRoacOqbiBsaeG7h3AgdGjhu6csIFBob25nIGxpbmggdGjDom4gcXV54bq/biwgQ+G7lSBraMOtIGPhu5luZyBtaW5oLCBI4buTbmcgbmhhbiB0cmkga+G7tywgQsOhY2ggbeG6oWNoIGPhu6UgdGjDtG5nLCBUdeG6p24gbGnhu4dwIHRo4bqnbiB24buHLCDEkOG6oWkgxJHhu4thIG3huqFjaCDEkeG7mW5nLCDhuqJvIHbhu6UgbcOqIHR1bmcsIFRheSBuZ2jhu4EgdGhpw6puIMSRb8OhbiwgVGnDqm4gcGhvbmcgcXXDom4gdHLhuq1uLCBDYW8gdGjhu6cgVGluaCBWw7VuZywgTmfhu6cgxJHDtG5nIGTGsOG7oW5nIG5ndXnDqm4sIFRheSBzxINuIGPhu6sga2jDtGksIE5nxrDhu51pIGdp4buvIG1p4bq/dSB0aOG6p24gdOG7qywgR8OibiBj4buRdCBt4buBbSBk4bq7bywgVOG6r20gdGh14buRYyBj4buRIGLhuqNuLCBIw6BuZyBo4bqjaSBsxrDhu5t0IHPDs25nLCBHacOhcCBj4bupbmcgaOG7mSBsxrBuZywgTmhhbmggdHLDrSBraMOpbyBiaeG6v24sIFRy4buNbmcgaOG7qWEga2hpbmggdMOgaSwgS2jDqW8gc+G7rWEgaOG7k24gxJHhuqFvLCBMaeG7h3QgaHV54bq/dCBraMOhbmcgaMOgbiwg4bqobiB0aMOibiBj4buPIGPDonksIEThuqEgZMOgeSBjaOG7i3UgxJHhu5ljLCBLw61uIG1p4buHbmcgbmjGsCBixrBuZywgS2jDqW8ga+G6v3QgZ2lhbyBwaHUgeGUsIEto4buVIHR1IGtow7RuZyBuZ+G7q25nLCBLaMOpbyBuaOG6rW4gdHXhuqVuIG3DoywgTcOieSBuaMOgbiBUaOG6p24gZ2nhu5tpLCBMaW5oIGdpw6FjIHR14bqnbiBzxqFuLCBEdXnDqm4gduG7m2kgxJHhu5NuZyBtw7RuIHPGsCBodXluaCwgS2jDqW8gZ2nhuqV1IGPhu6dhIHJpw6puZywgSMahaSB0aOG7nyBkw6BpIHPDonUsIFRo4bqpbSB0aOG7nWkgxJFvIHRo4bq/LCBNw7NuZyBz4bqvYyBwaMOhIGdpw6FwLCBWaSBxdWFuZyB0cuG7iyBsaeG7h3UsIFRow7RuZyBow6BuaCDEkcaw4budbmcgcXVhbiwgQ8OhdCB0aW5oIHPEg24gaG/DoG4sIEjhuqEgYsOgbiB24buvbmcgY2jDo2ksIEdoaSB0aMO5IGto4bqvYyBj4buRdCwgxJDDo2kgdsOgbmcgY2jhu6MgcGhpw6puLCBUaOG6pXUgaGnhu4N1IGzDsm5nIG5nxrDhu51pLCBCxrDhu5tjIGNow6JuIHRob8SDbiB0aG/huq90LCBHaeG6pWMgbmfhu6cgbmfhu410IG5nw6BvLCBCaeG6v3QgY+G7jyBow6FpIG7huqVtLCBHaeG7jW5nIG7Ds2kgc2FuZyBz4bqjbmcsIEtpbSBjaOG7iSB2w6EgbWF5LCBUaOG6oW8gY8OidSBjw6EgdMO0bSwgVHLDrSBuaOG7myBj4buxYyB04buRdCwgTmjDs20gbOG7rWEgZOG7sW5nIHRy4bqhaSwgQ8OzIGR1ecOqbiB24bubaSB0cuG6uyBuaOG7jywgVGjhuqFvIGh1w710IHPDoW8sIEzDtG5nIGRhIGLDs25nIG3GsOG7o3QsIFThuq1wIHTDrW5oIHRy4buvIHRo4bupYyDEg24sIFRo4bqnbiB0aOG7iyBj4bqpbiBuZ2hpw6ptLCBOaOG6t3Qgc2FvIGJp4buDbiBtw6J5LCBUaOG6oW8gbuG6pXUgY2jDoW8gdGh14buRYywgUGjDoXQgw6JtIHRyw7JuIHbDoG5oIHLDtSBjaOG7rywgVGF5IHbhu69uZyB0aOG6oW8gYuG6r24sIENo4buLdSBu4bqvbmcga2jDoW5nIGdpw7MsIFRo4bqhbyB0w61uaCBz4buVIHPDoWNoLCBSxINuZyBz4bqvYyBiw6luIGPhu6luZyBjw6FwLCBD4bqjbmggZ2nDoWMgxJHDqm0gaMO0bSwgVGnhu4duIMSRxrDhu51uZyDEkWkgbmjhu50sIFPhu6ljIGLhu4FuIGPDtG5nIMSR4buZYyBzaW5oLCBMw7RuZyBtYW8gY2jhu5FuZyByw6l0LCBUaOG6oW8gcGjDom4gYmnhu4d0IHRo4bqtdCBnaeG6oywgWMOzbSBnaeG7gW5nIGhvw6AgdGh14bqtbiwgTGVvIHRyw6hvIGxpbmggaG/huqF0LCBUcsOgIMSR4bqhbyB0xKluaCB0aOG6p24sIER1ecOqbiBsw6BuaCBuaOG7jyBiw6ksIEdp4buNbmcgbsOzaSDhuqVtIMOhcCwgS2luaCBt4bqhY2gg4bupIHThuq9jLCBUYWkgxrDGoW5nIHRoZW8gY2jDom4sIFRoacOqbiBjxqEgYuG7iyBjaGUga2h14bqldCwgSHV54bq/dCBt4bqhY2gga2jDtCBraeG7h3QsIFRo4bqnbiB0aOG7qWMgcGjhu6cgYuG7pWksIMSQ4bqhbyB0w6JtIHTDrCB24bq/dCwgTmjDom4gcXXhuqMgcXXhuqVuIHRow6JuLCDhuqhuIGhv4bqhIHThuql1IGhv4bqjLCBDdeG7k25nIHRow7ogbeG6pXQgdHLDrSwgS2jDrSBodeG7tyBuZ8aw4budaSB0aMawxqFuZywgSOG6oSBnaeG7m2kgcGjhuqNuIHBo4buHLCBIw6BuIMSR4buZYyBuaOG6rXAgdHXhu7csIMSCbiB14buRbmcgdsO0IMSR4buZLCBTxqEgaOG7nyBob8OhIGjDrG5oLCBIxrDGoW5nIGhv4bqjIMSRb+G6oW4gdHV54buHdCwgTWFuZyBuZ+G7jWMgcsaw4bubYyB0cuG7mW0sIEPDtCBjYW8gcsaw4bubYyBr4bu1LCBTw6F0IG5naGnhu4dwIHF14bqlbiB0w6JtLCBMw6NuaCDEkeG7i2Egcsaw4bubYyB0YWksIE9hbiBo4buTbiDEkcOyaSBu4bujLCDDgWMgbeG7mW5nIGdp4bqlYyBuZ+G7pywgVGjDuiBo4bqhY2ggdOG7sSBodeG7tywgVGjhuqduIGPDoWNoIHTDoG4gbOG7pWksIEzhuqFjIGzhu5FpIHRo4budaSBraMO0bmcsIE5nxakgc3V5IGdpw6FuZyB0aMOibiwgUGjhuqNuIHBo4buHIG5ndXnDqm4gdOG7mWksIFRo4bqhY2ggaG/DoSBodXnhur90IG3huqFjaCwgSOG7kSDEkWVuIG514buRdCB0aOG6p24sIEvDvSB0w7pjIHRow6JtIHV5w6puLCDEkOG7k25nIGhvw6EgdGjDom0gaOG7k25nLCDEkGFuIMSRaeG7gW4gduG7oSBuw6F0LCBCxINuZyB04buZYyB0aGnDqm4gdMOgbiwgSGnhur9uIHThur8gdHLEg25nIG3DoXUsIFRoacOqbiBNYSBnaeG6o2kgdGjhu4MsIFPEg24gdGjhuqduIHThuqV0IHPDoXQsIExvbmcgb8OhbiB0aOG7sWMgY+G7kXQsIFRo4bqnbiBraOG6o28geG/DoSBz4buVLCBUw6AgdGjDoXAgdG/huqMgaOG7k25cblxuSMOjeSB0cuG6oyBs4budaSB0aGVvIMSRw7puZyBcIsSQ4buLbmggZOG6oW5nIGPDonUgdHLhuqMgbOG7nWlcIiDhu58gdHLDqm4uIiwic2FtcGxlIjoie1xuICBcIlTDqm5fZ8OzaVwiOiBcIkjDo24gSOG6o2kgVGluaCBUcmnhu4F1XCIsXG4gIFwiVOG7q1/EkWnhu4F1XCI6IFtcbiAgICB7XG4gICAgICBcIlTDqm5cIjogXCJUaHXhu7cgdHJp4buBdSDEkeG7k25nIGjGoWkgdGjhu59cIixcbiAgICAgIFwiUGjhuqltX2dpYWlcIjogXCJU4butXCIsXG4gICAgICBcIlBow6JuX2xv4bqhaVwiOiBcInRo4buDIGNo4bqldFwiLFxuICAgICAgXCLDgXBfZOG7pW5nXCI6IFtcIkjhu5NuIFPGsCBuaMOibiBsb+G6oWlcIiwgXCJo4buTbiB0aMO6XCJdLFxuICAgICAgXCJHaeG7m2lfdGhp4buHdVwiOiBcIkjGoWkgdGjhu58gaG/DoCBuaOG7i3AgdGh14bu3IHRyaeG7gXUsIMSRw6FuaCBn4bqnbiBuxrDhu5tjIGjhu5NuIGzhu7FjIGRhaSBk4bqzbmcga2jDtG5nIGThu6l0LlwiLFxuICAgICAgXCJIaeG7h3VfcXXhuqNcIjogXCLhu54gc8O0bmcgYmnhu4NuIGjhu5MgaG/hurdjIHRyb25nIG3GsGEgc8awxqFuZywgaOG7k24gbOG7sWMgaOG7k2kgbmhhbmggdGjDqm0gYmEgcGjhuqduLCBo4buTbiBr4bu5IGjhu4cgdGh14bu3IGLEg25nIGThu4UgdMOtY2ggdGjhur8gcGjDoSBwaMOybmcgaMahbi5cIixcbiAgICAgIFwiQ8OhaV9nacOhXCI6IG51bGwsXG4gICAgICBcIlThuqVuX2dpYWlcIjoge1xuICAgICAgICBcIsSQaeG7gXVfa2nhu4duXCI6IFwi4bueIGJp4buDbiBzw6J1IGhv4bq3YyBI4bqjaSBUaOG6p24gxJDhuqNvIHRy4buxYyBkaeG7h24gY2jhu4t1IHV5IMOhcCBo4bqjaSBo4buTbiB0aMO6IG3GsOG7nWkgduG6oW4gbsSDbSBtw6Aga2jDtG5nIGzDuWlcIixcbiAgICAgICAgXCJUw6puX3NhdV904bqlbl9naWFpXCI6IFwiSMOjbiBo4bqjaSB0cmnhu4F1IHThu4tjaCB0aOG7g1wiLFxuICAgICAgICBcIkhp4buHdV9xdeG6o19zYXVfdOG6pW5fZ2lhaVwiOiBcIlF1YW5oIHRow6JuIHThu7EgdGjDoG5oIGxpbmggduG7sWMgdGh14bu3IHRyaeG7gXUgYmEgdHLGsOG7o25nLCB0aMOibiBob8OgIGjhu4cgdGh14bu3IHTEg25nIHbhu410LCB0cuG7jW5nIHRoxrDGoW5nIHh14buRbmcgbsaw4bubYyBjw7MgdGjhu4MgdOG7qyB04burIGPhuqdtIG3DoXUgaOG7mSBt4bqhY2guXCJcbiAgICAgIH0sXG4gICAgICBcIkhvw6FfZ2nhuqNpXCI6IG51bGwsXG4gICAgICBcIlThu61fa2nhur9wXCI6IG51bGwsXG4gICAgICBcIkxv4bqhaV90cuG7q1wiOiBbXCJI4buPYSBo4bqndSBsw6NvIGx1eeG7h25cIl0sXG4gICAgICBcIlBob25nX3bhu4tcIjogXCJUcmnhu4F1IGzDqm4gbeG7mXQgaMahaSwgdHJp4buBdSB4deG7kW5nIG3hu5l0IG5p4buHbTsgYuG7kW4gYmnhu4NuIMSR4buBdSBsw6AgbsahaSB24buBLlwiXG4gICAgfSxcbiAgICB7XG4gICAgICBcIlTDqm5cIjogXCJUaMOibSB1ecOqbiBo4bqjaSBjaMO6XCIsXG4gICAgICBcIlBo4bqpbV9naWFpXCI6IFwiVHV54buHdFwiLFxuICAgICAgXCJQaMOibl9sb+G6oWlcIjogXCJt4buHbmggY8OhY2hcIixcbiAgICAgIFwiw4FwX2Thu6VuZ1wiOiBbXCJ0aMO0bmcgZOG7pW5nXCJdLFxuICAgICAgXCJHaeG7m2lfdGhp4buHdVwiOiBcIlPDonUgdHJvbmcgaOG7k24gaOG6oWNoIHF14bqlbiBvw6FuIG5p4buHbSBiaeG7g24gc8OidSB2aeG7hW4gY+G7lSwgbeG7l2kgxJHDqm0gdHLEg25nIHRyw7JuIGjDoG4ga2jDrSBn4bq3bSB0deG7ty5cIixcbiAgICAgIFwiSGnhu4d1X3F14bqjXCI6IFwiQ+G6o20gbmjhuq1uIG5ndXkgY8ahIHbDoCBkw7JuZyBuZ+G6p20gZMaw4bubaSBuxrDhu5tjIGPhu7FjIG5o4bqheSwgdHLhu7FjIGdpw6FjIGPhuqd1IHNpbmggbsahaSB0dXnhu4d0IGPhuqNuaCB2xrDhu6N0IHhhIG5nxrDhu51pIHRoxrDhu51uZy5cIixcbiAgICAgIFwiQ8OhaV9nacOhXCI6IFwiTeG7l2kgc8OzYyB24buNbmcgaMOgbiDEkeG7mWMgZ+G6t20gbeG6oWNoLCBo4buTbiBs4buxYyBo4buHIGhv4bqjIHbDoCBkxrDGoW5nIGPGsMahbmcgduG6rW4gY2h1eeG7g24gdHLDrCB0cuG7hywga8OpbyBkw6BpIHPhur0gxJHDs25nIGLEg25nIHTDom0gbeG6oWNoLlwiLFxuICAgICAgXCJU4bqlbl9naWFpXCI6IG51bGwsXG4gICAgICBcIkhvw6FfZ2nhuqNpXCI6IHsgXCLEkGnhu4F1X2tp4buHblwiOiBcIlTDrG0gxJHGsOG7o2MgYuG6o24gbmd1ecOqbiBj4buxYyB0csOtIGNoaSBob+G6oyB04bqpeSB0deG7tywgaG/hurdjIMSRxrDhu6NjIHRo4bqnbiBuaeG7h20gY+G7oSBI4bqjaSBUaOG6p24gbmjhu5Ug4bqlbiBjaMO6XCIgfSxcbiAgICAgIFwiVOG7rV9raeG6v3BcIjoge1xuICAgICAgICBcIsSQaeG7gXVfa2nhu4duXCI6IFwiSOG6v3QgxJHhuqFpIGjhuqFuIG3DoCBjaMawYSBuaOG7lSBo4bqjaSBjaMO6LCBow6BuIHRyaeG7gXUgduG7sWMgc8OidSDEkcOzbmcgYsSDbmcgdGjhu6ljIGjhuqNpIHbDoCBi4bqjbiBuZ3V5w6puIHbDtSBo4buTblwiLFxuICAgICAgICBcIkPhuqNuaF9iw6FvXCI6IFtcbiAgICAgICAgICBcIsSQ4bqndSBuZ8OzbiB0YXkgdGjhu4luaCB0aG/huqNuZyBoaeG7h24gdsOibiBzxrDGoW5nIHhhbmggdSwgbuG7rWEgxJHDqm0gdsSDbmcgduG6s25nIHRp4bq/bmcgdHJp4buBdSBiaeG7g24gc8OidVwiLFxuICAgICAgICAgIFwiVuG6rW4gaOG7k24gbOG7sWMgdGjDrCBraW5oIG3huqFjaCBr4bq/dCBzxrDGoW5nIG5ow7NpIGJ14buRdCwgaMawIOG6o25oIHbDtSBo4buTbiBoaeG7h24geMOtY2ggeGFuaCB0aOG6q21cIixcbiAgICAgICAgICBcIsSQ4buTbmcgdOG7rSBuaHXhu5ltIHhhbmggdSB24buxYyBzw6J1LCB0aW0gbeG6oWNoIMSR4bqtcCBjaOG6rW0gZOG6p24gbmjGsCByxqFpIHh14buRbmcgduG7sWMgbOG6oW5oIHbhuqFuIHRyxrDhu6NuZ1wiXG4gICAgICAgIF0sXG4gICAgICAgIFwiUXV5X3Thuq9jX2vhu7NfaOG6oW5cIjogeyBcIkxv4bqhaVwiOiBcIlNhdSBraGkga2jhu59pIMSR4bqndVwiLCBcIkdpw6FfdHLhu4tcIjogMzY1IH1cbiAgICAgIH0sXG4gICAgICBcIkxv4bqhaV90cuG7q1wiOiBbXCJCw6FjaCDEkeG7mWMgYuG6pXQgeMOibVwiXSxcbiAgICAgIFwiUGhvbmdfduG7i1wiOiBcIkJp4buDbiBzw6J1IGPDsyBu4bujLCDEkeG7pyBuxINtIOG6r3QgxJHDsmkuXCJcbiAgICB9XG4gIF1cbn0ifV19';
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

  const close = () => {
    if (!shown) return;
    win.__dlWsDump = false;
    if (typeof __dumpPaint === 'function') __dumpPaint();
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
        frame?.remove();
        ov.classList.remove('live', 'offline');
        frame = doc.createElement('iframe');
        frame.title = 'Xưởng sáng tạo';
        frame.referrerPolicy = 'no-referrer';
        frame.allow = 'clipboard-write';
        // 不给 allow-top-navigation：网站不能把酒馆页面跳走；Discord 登录在新标签页里做，新标签页不能带着沙箱限制，所以要 allow-popups-to-escape-sandbox
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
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
      ov.classList.remove('offline');
      ov.classList.add('live');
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
              <button class="btn danger" type="button" data-un="${esc(r.workId)}">Gỡ</button></div>`,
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
            await onUninstall(t.dataset.un);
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
      if (pending) pending.finish(false);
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
    overlay = createOverlay(tv.win, { siteOrigin, onClose: () => clearTimeout(watchdog) });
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
      onUninstall: async workId => {
        let next = null;
        try {
          const out = await core.uninstall({ workId });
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
    const res = await fetch(`${SITE}/api/updates/check?w=${encodeURIComponent(pairs.join(','))}`, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
    if (!res.ok) return;
    const items = ((await res.json())?.items ?? []).filter(x => x?.status === 'update');
    if (!items.length) return;
    const text = items.length === 1 ? `《${String(items[0].title ?? '').slice(0, 40)}» đã có phiên bản mới v${Number(items[0].latest) || ''}` : `Bạn đã nhập ${items.length} tác phẩm có phiên bản mới`;
    toast('info', `${text}. Bấm vào đây để xem thử`, { timeOut: 15_000, extendedTimeOut: 5_000, onclick: () => open('/me?tab=imports') });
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
