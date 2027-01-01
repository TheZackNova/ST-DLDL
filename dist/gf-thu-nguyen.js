// 斗罗远程正文 gf-thu-nguyen.js 4.1.10
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

const W = (() => { try { return window.parent && window.parent !== window && window.parent.document ? window.parent : window; } catch { return window; } })();
function registerDLExt(type, def) {
  const payload = { type, def, scriptWin: window, registerMvuSchema };
  if (W.DLExt && typeof W.DLExt.register === 'function') return W.DLExt.register(payload);
  (W.__DL_EXT_QUEUE__ || (W.__DL_EXT_QUEUE__ = [])).push(payload);
}

const ICON_PATH = 'M12 2L14.4 8.2L21 9.2L16 13.6L17.5 20.2L12 16.8L6.5 20.2L8 13.6L3 9.2L9.6 8.2L12 2ZM12 6.8L10.7 10.1L7.2 10.6L9.8 13L9.1 16.5L12 14.7L14.9 16.5L14.2 13L16.8 10.6L13.3 10.1L12 6.8Z';

const SVG_MARK = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="18" cy="18" r="15.5" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7"/><circle cx="18" cy="18" r="10.5" stroke="#a78bfa" stroke-width="1.2" opacity="0.85"/><polygon points="18,4 21.5,14.5 32,18 21.5,21.5 18,32 14.5,21.5 4,18 14.5,14.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.2"/><circle cx="18" cy="18" r="3" fill="#fbbf24"/></svg>';

const AGE_MODES = [
  { age: 6, min: 10, max: 10, rank: 'Hồn Sĩ', ring: 'Chưa gắn hồn hoàn · tiên thiên mãn hồn lực' },
  { age: 12, min: 31, max: 39, rank: 'Hồn Tôn', ring: '3 hồn hoàn · cấp ngẫu nhiên' },
  { age: 16, min: 61, max: 69, rank: 'Hồn Đế', ring: '6 hồn hoàn · cấp ngẫu nhiên' },
  { age: 25, min: 91, max: 99, rank: 'Phong Hào Đấu La', ring: '9 hồn hoàn đỉnh phong · cấp ngẫu nhiên' },
];

const POOL = [
  {"Tên": "Ganyu", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Tuần Tuần Thủ Nguyệt", "Định_vị": "Hệ băng tầm xa · cường công phụ trợ", "Võ_hồn_chính": "Băng Kỳ Lân", "Võ_hồn_phụ_tuỳ_chọn": "Cung Amos", "Mô_tả_võ_hồn": "Tiên thú Băng Kỳ Lân giáng thế, dẫn động hàn triều cực hạn cùng mưa tên băng tinh, công thủ vẹn toàn.", "Tính_cách": "Thiếu nữ bán tiên dịu dàng tận tuỵ, hơi mơ màng"},
  {"Tên": "Hu Tao", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Tuyết Tễ Mai Hương", "Định_vị": "Minh hoả cận chiến · cường công bùng nổ", "Võ_hồn_chính": "Vãng Sinh Xích Điệp", "Võ_hồn_phụ_tuỳ_chọn": "Trượng Homa", "Mô_tả_võ_hồn": "Xích điệp cõi u minh nở rộ cùng bỉ ngạn minh viêm, thiêu đốt linh hồn, kiêm sức bùng nổ của trường thương cận chiến.", "Tính_cách": "Tinh quái lém lỉnh, thấu tỏ sinh tử, thích ngâm vè"},
  {"Tên": "Nahida", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Bạch Thảo Tịnh Hoa", "Định_vị": "Tinh thần khống chế · phụ trợ toàn vực", "Võ_hồn_chính": "Tịnh Thiện Thế Giới Thụ", "Võ_hồn_phụ_tuỳ_chọn": "Thiên Dạ Phù Mộng Đăng", "Mô_tả_võ_hồn": "Cành non của Thế Giới Thụ nối liền tinh thần vực của vạn vật, vừa trị liệu hệ mộc vừa tăng phúc toàn vực.", "Tính_cách": "Vị thần trí tuệ thông minh nhân ái, hiếu kỳ ham học"},
  {"Tên": "Raiden Shogun", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Nhất Tâm Tịnh Thổ", "Định_vị": "Cực hạn hệ lôi · cường công thuấn sát", "Võ_hồn_chính": "Thái Đao Mộng Tưởng Nhất Tâm", "Võ_hồn_phụ_tuỳ_chọn": "Thế Thảo Đạo Quang", "Mô_tả_võ_hồn": "Ngự lôi thái đao chứa uy áp tử điện cực hạn, mũi đao chỉ tới đâu xé hư không, chém tà ma tới đó.", "Tính_cách": "Uy nghiêm lạnh lùng, theo đuổi vĩnh hằng, lén mê đồ ngọt"},
  {"Tên": "Zhongli", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Trần Thế Nhàn Du", "Định_vị": "Cực hạn hệ thổ · phòng ngự tuyệt đối", "Võ_hồn_chính": "Nham Vương Bàn Long Trụ", "Võ_hồn_phụ_tuỳ_chọn": "Quán Hồng Chi Sóc", "Mô_tả_võ_hồn": "Trụ rồng huyền nham dày nặng trấn áp bát hoang, có hộ thuẫn bàn thạch và sức che chở quần thể cực mạnh.", "Tính_cách": "Trầm ổn bác học, trọng lời hứa, ra đường quên mang tiền"},
  {"Tên": "Furina", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Độc Vũ Bất Hưu", "Định_vị": "Linh môi hệ thuỷ · phụ trợ triệu hoán", "Võ_hồn_chính": "Cô Tâm Thuỷ Kính Quan", "Võ_hồn_phụ_tuỳ_chọn": "Tĩnh Thuỷ Lưu Dũng Chi Huy", "Mô_tả_võ_hồn": "Thuỷ quan hai pha ngưng luyện thuỷ ngẫu linh tuyền cùng tác chiến, vừa trị liệu vừa có kiếm phong hoa lệ.", "Tính_cách": "Kịch tính kiêu kỳ, nội tâm kiên cường lương thiện"},
  {"Tên": "Xiao", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Hộ Pháp Dạ Xoa", "Định_vị": "Cực hạn hệ phong · mẫn công hàng ma", "Võ_hồn_chính": "Mặt Nạ Dạ Xoa Hàng Ma", "Võ_hồn_phụ_tuỳ_chọn": "Hoà Phác Diên", "Mô_tả_võ_hồn": "Mặt nạ na Dạ Xoa ban tốc độ thanh phong cực hạn, bích ngọc trường thương chuyên khắc ma khí oán linh.", "Tính_cách": "Lạnh lùng ít nói, ngoài lạnh trong nóng, lặng lẽ canh giữ một mình"},
  {"Tên": "Neuvillette", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Dụ Cáo Triều Thanh", "Định_vị": "Cực hạn hệ thuỷ · pháo đài toàn vực", "Võ_hồn_chính": "Cổ Thuỷ Long Vương", "Võ_hồn_phụ_tuỳ_chọn": "Vạn Thế Lưu Dũng Đại Điển", "Mô_tả_võ_hồn": "Bản nguyên long vương thuỷ nguyên tố thái cổ, dẫn hồng lưu cuồn cuộn quét sạch chiến trường, uy nghi lẫm liệt.", "Tính_cách": "Trang trọng uy nghiêm, công chính nhân hậu, lo cho chúng sinh"},
  {"Tên": "Kamisato Ayaka", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Bạch Lộ Sương Hoa", "Định_vị": "Kiếm đạo hệ băng · cường công nhanh nhẹn", "Võ_hồn_chính": "Vụ Thiết Băng Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Hàn Sương Bạch Lộ Phiến", "Mô_tả_võ_hồn": "Thái đao tử điện hàn băng sắc bén nhẹ nhàng, mỗi nhát chém sương tuyết tung bay, thân pháp như bạch lộ điểm nước.", "Tính_cách": "Đoan trang tao nhã, ôn hoà lễ độ, kiếm tâm kiên nghị"},
  {"Tên": "Arlecchino", "Xuất_xứ": "Genshin Impact", "Danh_hiệu": "Cô Nguyệt Ách Diễm", "Định_vị": "Huyết hoả ám sát · cường công cuồng bạo", "Võ_hồn_chính": "Liềm Hình Xích Nguyệt", "Võ_hồn_phụ_tuỳ_chọn": "Ách Nguyệt Huyết Hoả", "Mô_tả_võ_hồn": "Liềm dài tử thần đỏ rực bùng huyết diễm bất diệt, áp bức kinh người, cận chiến gặt hái vô song.", "Tính_cách": "Lãnh khốc trầm ổn, bao che người nhà, đầy uy nghiêm"},
  {"Tên": "Kiana", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Chung Yên Chi Luật Giả", "Định_vị": "Không gian hệ hoả · hạch tâm toàn năng", "Võ_hồn_chính": "Á Không Thiên Hoả Thương", "Võ_hồn_phụ_tuỳ_chọn": "Chung Yên Tinh Miện", "Mô_tả_võ_hồn": "Song thương thần binh vừa xuyên không gian vừa rực thiên hoả, bùng nổ và cơ động đều xuất sắc.", "Tính_cách": "Tươi sáng kiên nghị, bảo vệ mọi điều tốt đẹp trên đời"},
  {"Tên": "Raiden Mei", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Thuỷ Nguyên Chi Luật Giả", "Định_vị": "Cực hạn hệ lôi · cường công kiếm đạo", "Võ_hồn_chính": "Địch Tội Thất Lôi Đao", "Võ_hồn_phụ_tuỳ_chọn": "Thuỷ Nguyên Lôi Dực", "Mô_tả_võ_hồn": "Bảy thanh cực lôi thần đao hình dạng khác nhau tuỳ tâm hoán đổi, điện quang phá giáp không gì cản nổi.", "Tính_cách": "Dịu dàng hiền thục, quyết đoán bình tĩnh, ngoài nhu trong cương"},
  {"Tên": "Bronya", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Chân Lý Chi Luật Giả", "Định_vị": "Cơ giáp hạng nặng · áp chế tầm xa", "Võ_hồn_chính": "Trọng Trang Tiểu Thố Cơ Giáp", "Võ_hồn_phụ_tuỳ_chọn": "Thương Hải Chân Lý Pháo", "Mô_tả_võ_hồn": "Chiến giáp hạng nặng bay lơ lửng cơ động cao, có khiên năng lượng và trọng pháo nhiều nòng phủ hoả lực.", "Tính_cách": "Bình tĩnh lý trí, ngoài lạnh trong đáng yêu, rất trọng đồng đội"},
  {"Tên": "Elysia", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Chân Ngã Chi Luật Giả", "Định_vị": "Hoa tiễn thuỷ tinh · phụ trợ toàn năng", "Võ_hồn_chính": "Vô Hạ Thuỷ Tinh Cung", "Võ_hồn_phụ_tuỳ_chọn": "Thuỷ Nguyên Thuỷ Tinh Hoa", "Mô_tả_võ_hồn": "Trường cung thuỷ tinh ngưng tụ tên cánh hoa trong suốt, vừa sát thương diện rộng vừa dịu dàng trị liệu tăng phúc.", "Tính_cách": "Lãng mạn nhiệt tình, dịu dàng bao dung, yêu điều tốt đẹp"},
  {"Tên": "Fu Hua", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Xích Diên Tiên Nhân", "Định_vị": "Hoả vũ thần cầm · cận chiến cách đấu", "Võ_hồn_chính": "Xích Diên Thần Vũ", "Võ_hồn_phụ_tuỳ_chọn": "Hiên Viên Kiếm", "Mô_tả_võ_hồn": "Tiên vũ Xích Diên ban thân pháp cực tốc và phần viêm bất tử, còn dẫn động được thần kiếm Hiên Viên phá ma.", "Tính_cách": "Nghiêm cẩn khắc kỷ, trầm ổn đáng tin, nhiệt tình nghĩa hiệp"},
  {"Tên": "Himeko", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Viêm Chi Luật Nhận", "Định_vị": "Cự kiếm dung viêm · cường công trọng trang", "Võ_hồn_chính": "Thần Vẫn Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Kiếp Diệt Đại Kiếm", "Mô_tả_võ_hồn": "Đại kiếm khổng lồ rực lửa trắng chói khắp thân, mỗi đòn mang thế dời non lấp biển.", "Tính_cách": "Hào sảng nhiệt thành, dám yêu dám hận, cô giáo che chở học trò"},
  {"Tên": "Theresa", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Thệ Ước Thủ Hộ", "Định_vị": "Trọng khí thánh quang · khống chế phụ trợ", "Võ_hồn_chính": "Thệ Ước Của Judah", "Võ_hồn_phụ_tuỳ_chọn": "Huyết Judah Thập Tự Giá", "Mô_tả_võ_hồn": "Thập tự giá hoàng kim giấu mười ba thần mâu quang minh, giỏi xiềng xích phong cấm lẫn thánh quang che chở.", "Tính_cách": "Lanh lợi kiêu kỳ, trách nhiệm cao, mê truyện tranh"},
  {"Tên": "Seele", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Tử Sinh Chi Luật Giả", "Định_vị": "Song sinh hoán đổi · trị liệu gặt hái", "Võ_hồn_chính": "Liềm Tử Thần Đồng Dao", "Võ_hồn_phụ_tuỳ_chọn": "Bỉ Ngạn Song Sinh Điệp", "Mô_tả_võ_hồn": "Liềm minh điệp khổng lồ tự do chuyển giữa hai hình thái: sinh cơ chữa lành và ám ảnh đột kích.", "Tính_cách": "Hai mặt cuốn hút: dịu dàng e thẹn và kiêu kỳ quyết đoán"},
  {"Tên": "Durandal", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Thiên Nguyên Kỵ Anh", "Định_vị": "Thánh thương thiết kỵ · phá trận chính diện", "Võ_hồn_chính": "Hắc Uyên Bạch Hoa Thương", "Võ_hồn_phụ_tuỳ_chọn": "Tinh Khải Chiến Mã", "Mô_tả_võ_hồn": "Song kỵ thương sinh tử: bạch hoa chữa vết thương, hắc uyên phân rã vạn vật, đối đầu chính diện vô địch.", "Tính_cách": "Chăm chỉ tự giác, chính trực cương nghị, chiến ý thuần tuý"},
  {"Tên": "Rita", "Xuất_xứ": "Honkai Impact 3rd", "Danh_hiệu": "Thất Lạc Mê Điệt", "Định_vị": "Lôi ảnh liềm nhận · mẫn công tao nhã", "Võ_hồn_chính": "Minh Phủ Ma Nữ Liêm", "Võ_hồn_phụ_tuỳ_chọn": "Thương Kỵ Sĩ Nguyệt Hồn", "Mô_tả_võ_hồn": "Liềm dài quấn điện mang u lam, phối hợp khôi lỗi băng ảnh nguyệt hồn cùng giáp công cường địch.", "Tính_cách": "Tao nhã thong dong, bụng dạ tinh tế, lễ nghi chu toàn"},
  {"Tên": "Acheron", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Hư Vô Lệnh Sứ", "Định_vị": "Đao ý tịch diệt · thuấn sát đơn thể", "Võ_hồn_chính": "Thái Đao Bi Minh Vô Danh", "Võ_hồn_phụ_tuỳ_chọn": "Hư Vô Huyết Đồng", "Mô_tả_võ_hồn": "Trường đao đen đỏ toả hơi thở hư vô héo úa, rời vỏ là trời đất thất sắc, hồn lực ngưng trệ.", "Tính_cách": "Đạm mạc mơ hồ, dịu dàng kiềm chế, rút đao quyết tuyệt"},
  {"Tên": "Firefly", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thiết Kỵ Glamoth", "Định_vị": "Tiêu thổ tinh hoả · cường công trang giáp", "Võ_hồn_chính": "Hoả Thần Trang Giáp Sam", "Võ_hồn_phụ_tuỳ_chọn": "Tiêu Thổ Tinh Huỳnh Dực", "Mô_tả_võ_hồn": "Cơ giáp hạng nặng phần viêm trắng bạc, phun đẩy siêu âm tốc và oanh kích dung hoả huỷ diệt.", "Tính_cách": "Dịu dàng khao khát bình dị, lâm trận thì sắc bén vô cùng"},
  {"Tên": "Jingliu", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Kiếm Thủ Luofu", "Định_vị": "Cực hạn băng kiếm · cường công sắc bén", "Võ_hồn_chính": "Đàm Hoa Huyền Băng Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Hàn Nguyệt Ma Đồng", "Mô_tả_võ_hồn": "Cổ kiếm thon dài đúc từ huyền băng thuần trắng, hàn khí tuôn như ánh trăng, mũi kiếm buốt xương đóng băng.", "Tính_cách": "Thanh lãnh cao ngạo, kiếm ý lẫm liệt, chấp niệm sâu nặng"},
  {"Tên": "Kafka", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thợ Săn Tinh Hạch", "Định_vị": "Linh ti hệ lôi · tinh thần khống chế", "Võ_hồn_chính": "Ám Tử Ma Thù", "Võ_hồn_phụ_tuỳ_chọn": "Tử Điện Song Súng", "Mô_tả_võ_hồn": "Linh thù tím thẫm nhả tơ kết lưới trói thần trí địch, phụ thêm song súng lôi đạn điểm xạ gặt hái.", "Tính_cách": "Tao nhã thần bí, ung dung làm chủ, giọng nói dịu dàng"},
  {"Tên": "Dan Heng · Ẩm Nguyệt", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thanh Long Tôn Giả", "Định_vị": "Thuỷ long thần uy · cường công khống chế", "Võ_hồn_chính": "Thương Long Giác Mạch", "Võ_hồn_phụ_tuỳ_chọn": "Kích Vân Trường Thương", "Mô_tả_võ_hồn": "Bản nguyên long tôn Vidyadhara bất hủ, gọi thanh liên thuỷ long trấn áp bốn phương, công thủ nhất thể.", "Tính_cách": "Thanh lãnh trầm ổn, ít nói đáng tin, nhìn thấu đại cục"},
  {"Tên": "Jing Yuan", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thần Sách Tướng Quân", "Định_vị": "Lôi thần chiến linh · cường công thống lĩnh", "Võ_hồn_chính": "Thạch Hoả Mộng Thân Trận Đao", "Võ_hồn_phụ_tuỳ_chọn": "Thần Quân Chiến Linh", "Mô_tả_võ_hồn": "Trận đao cán dài vàng rực phối hợp hư ảnh lôi thần kim giáp trăm trượng, uy hiếp đứng đầu chiến trường.", "Tính_cách": "Lười nhác mà thông tuệ, tính không sót nước, khoan hậu thương thuộc hạ"},
  {"Tên": "March 7th", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thiếu Nữ Lục Tướng Băng", "Định_vị": "Hộ thuẫn băng cung · phụ trợ toàn năng", "Võ_hồn_chính": "Lục Tướng Băng Cung", "Võ_hồn_phụ_tuỳ_chọn": "Tiên Chu Song Kiếm", "Mô_tả_võ_hồn": "Băng cung lục tướng trong suốt bắn hàn sương tiễn, cũng ngưng được khiên băng dày che chở đồng đội.", "Tính_cách": "Hoạt bát tươi tắn, tinh nghịch, trọng tình nhiệt tâm"},
  {"Tên": "Silver Wolf", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thợ Săn Hacker", "Định_vị": "Ma trận lượng tử · làm yếu nhược điểm", "Võ_hồn_chính": "Ether Toàn Tức Nhận", "Võ_hồn_phụ_tuỳ_chọn": "Lượng Tử Ma Trận Bàn", "Mô_tả_võ_hồn": "Đoản nhận dòng dữ liệu cùng tinh bàn lượng tử tái cấu trúc quy tắc không gian cục bộ, cưỡng chế tạo sơ hở.", "Tính_cách": "Kiêu kỳ mê ở nhà, tự tin độc miệng, cao thủ game"},
  {"Tên": "Feixiao", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Thiên Kích Tướng Quân", "Định_vị": "Phong lôi thú thể · mẫn công cực hạn", "Võ_hồn_chính": "U Lam Phong Hồ", "Võ_hồn_phụ_tuỳ_chọn": "Tuần Liệp Chiến Phủ", "Mô_tả_võ_hồn": "Thân thiên hồ phong lôi mau lẹ tuyệt luân, chiến phủ phối song nhận như cuồng phong bạo vũ.", "Tính_cách": "Hiên ngang hào sảng, ghét ác như thù, thẳng thắn cởi mở"},
  {"Tên": "Blade", "Xuất_xứ": "Honkai: Star Rail", "Danh_hiệu": "Tàn Khu Bất Hủ", "Định_vị": "Huyết kiếm bất tử · cường công cuồng chiến", "Võ_hồn_chính": "Chi Ly Cổ Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Bỉ Ngạn Huyết Liên", "Mô_tả_võ_hồn": "Tàn kiếm đỏ sẫm đầy vết nứt càng đánh càng sắc, tự mang khí huyết tự lành cường hãn.", "Tính_cách": "U ám ít nói, lạnh lùng sắc bén, chỉ cầu một trận tử chiến"},
  {"Tên": "Hoshimi Miyabi", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Khoa Trưởng Đối Không Lục Khoa", "Định_vị": "Thái đao sương hoả · cường công cực hạn", "Võ_hồn_chính": "Yêu Đao Vĩ Hoàn", "Võ_hồn_phụ_tuỳ_chọn": "Sương Tinh Thanh Hồ", "Mô_tả_võ_hồn": "Thái đao tinh hàn phong ấn yêu linh thanh hồ, rút đao là sương hoả cùng bùng, uy thế tuyệt luân.", "Tính_cách": "Trang trọng nghiêm cẩn, ngơ ngác cố chấp, si mê võ đạo"},
  {"Tên": "Ellen Joe", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Hầu Gái Cá Mập", "Định_vị": "Sa linh cực hàn · cường công nhanh nhẹn", "Võ_hồn_chính": "Cự Xỉ Thâm Hải Sa", "Võ_hồn_phụ_tuỳ_chọn": "Hàn Nhận Tiễn Đao Thương", "Mô_tả_võ_hồn": "Đuôi vây cá mập băng biển sâu ban sức lao bùng nổ, kéo băng khổng lồ quét ngang ngàn quân.", "Tính_cách": "Lười biếng sợ phiền, trọng tình che chở, mê đồ ngọt"},
  {"Tên": "Zhu Yuan", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Đội Trưởng Cục Trị An", "Định_vị": "Hoả khí ether · tầm xa chính xác", "Võ_hồn_chính": "Súng Xung Mạch Ether", "Võ_hồn_phụ_tuỳ_chọn": "Khiên Chiến Trị An", "Mô_tả_võ_hồn": "Súng lục hạt ether tinh khiết cao cùng khiên chống nổ chiến thuật, áp chế hoả lực và giữ trận địa đều giỏi.", "Tính_cách": "Chính trực tận tuỵ, nghiêm túc đáng tin, lúc riêng tư lại ngây thơ"},
  {"Tên": "Qingyi", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Tiền Bối Cơ Xảo", "Định_vị": "Côn pháp lôi từ · khống chế mẫn công", "Võ_hồn_chính": "Ngọc Thanh Bàn Long Côn", "Võ_hồn_phụ_tuỳ_chọn": "Lôi Từ Cơ Khu Thể", "Mô_tả_võ_hồn": "Trường côn điện kích ngọc thanh ba khúc liên miên không dứt, chấn động dẫn điện làm tê liệt đối thủ tức thì.", "Tính_cách": "Phong thái cổ xưa khoáng đạt, thích uống nước nóng, nhìn thấu sự đời"},
  {"Tên": "Jane Doe", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Thử Mị Nằm Vùng", "Định_vị": "Song nhận ám sát · xuất huyết cao tốc", "Võ_hồn_chính": "Ảnh Thử Song Chuỷ", "Võ_hồn_phụ_tuỳ_chọn": "Phi Hồng Thử Vĩ", "Mô_tả_võ_hồn": "Song chuỷ hình cung giấu trong bóng tối phối đuôi nhận linh hoạt, thân pháp quỷ dị, cắt vào chí mạng.", "Tính_cách": "Thần bí quyến rũ, ung dung thừa sức, khoé môi luôn mỉm cười"},
  {"Tên": "Tsukishiro Yanagi", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Phó Khoa Trưởng Lục Khoa", "Định_vị": "Thế đao thương lôi · chiến thuật toàn năng", "Võ_hồn_chính": "Thương Lôi Thế Đao", "Võ_hồn_phụ_tuỳ_chọn": "Cực Điện Thời Hoài Biểu", "Mô_tả_võ_hồn": "Thế đao thương lôi cán dài biến hình được, hoán đổi hai trạng thái nhanh chậm, nắm nhịp chiến trường.", "Tính_cách": "Dịu dàng tháo vát, cẩn thận tỉ mỉ, người chị đáng tin"},
  {"Tên": "Caesar King", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Bá Chủ Calydon", "Định_vị": "Kỵ sĩ trọng thuẫn · hộ thuẫn phản kích", "Võ_hồn_chính": "Bôn Tập Viên Thuẫn", "Võ_hồn_phụ_tuỳ_chọn": "Liệt Dương Trọng Kiếm", "Mô_tả_võ_hồn": "Chiến thuẫn cơ xa dày nặng che cả đội trước cường công, trọng kiếm tụ thế phản kích thế lớn lực trầm.", "Tính_cách": "Nhiệt huyết hào sảng, đơn thuần nghĩa khí, mê truyện tranh thiếu nữ"},
  {"Tên": "Burnice", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Nghệ Nhân Pha Nhiên Liệu", "Định_vị": "Song diễm phun xạ · thiêu đốt diện rộng", "Võ_hồn_chính": "Súng Phun Lửa Hai Nòng", "Võ_hồn_phụ_tuỳ_chọn": "Bình Nhiên Liệu Sí Nhiên", "Mô_tả_võ_hồn": "Hai tay hai súng phun liệt diễm nhiệt độ cao, biển lửa kéo dài áp chế diện rộng, hoả lực cuồng phóng.", "Tính_cách": "Hoạt náo tươi tắn, nhiệt tình phóng khoáng, mê pha chế đồ uống"},
  {"Tên": "Von Lycaon", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Quản Gia Người Sói", "Định_vị": "Thể thuật cực hàn · khống chế vững vàng", "Võ_hồn_chính": "Sương Nguyệt Bạch Lang", "Võ_hồn_phụ_tuỳ_chọn": "Cực Hàn Cơ Giới Hĩnh Giáp", "Mô_tả_võ_hồn": "Bản tướng bạch lang cao quý phối giáp chân hợp kim huyền băng, cước pháp sắc bén kiêm đóng băng khống chế.", "Tính_cách": "Lịch thiệp tao nhã, lễ nghi hoàn hảo, tuyệt đối trung thành"},
  {"Tên": "Anby Demara", "Xuất_xứ": "Zenless Zone Zero", "Danh_hiệu": "Lôi Nhận Thỏ Ranh", "Định_vị": "Kiếm khách điện quang · bùng nổ nhanh nhẹn", "Võ_hồn_chính": "Tụ Lôi Cao Tần Đao", "Võ_hồn_phụ_tuỳ_chọn": "Thuý Lục Súc Điện Bối Bao", "Mô_tả_võ_hồn": "Lôi nhận chấn động cao tần chém nhanh chuẩn, lõi trữ điện không ngừng cấp hồ quang.", "Tính_cách": "Bình tĩnh ngơ ngác, thích hamburger và lời thoại phim"},
  {"Tên": "Jinhsi", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Lệnh Doãn Jinzhou", "Định_vị": "Tuế chủ long uy · cường công hệ quang", "Võ_hồn_chính": "Tuế Chủ Bạch Long", "Võ_hồn_phụ_tuỳ_chọn": "Tụ Quang Long Lân Kiếm", "Mô_tả_võ_hồn": "Quang long bạch kim cuộn mình giữa trời cao, phất tay là long tức trắng rực cùng ánh cự kiếm cuốn phăng trận địch.", "Tính_cách": "Đoan trang nhân từ, lòng mang muôn dân, trầm ổn kiên nghị"},
  {"Tên": "Changli", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Quân Sư Ly Hoả", "Định_vị": "Chu Tước phần thiên · cường công toàn năng", "Võ_hồn_chính": "Ly Hoả Chu Tước", "Võ_hồn_phụ_tuỳ_chọn": "Hách Vũ Trường Kiếm", "Mô_tả_võ_hồn": "Linh vũ Chu Tước vàng đỏ tung bay đầy trời, hoá thành trường kiếm liệt diễm và sinh cơ dục hoả trùng sinh.", "Tính_cách": "Ôn nhu thông tuệ, từng bước tính toán, thâm tình kín đáo"},
  {"Tên": "Shorekeeper", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Người Canh Giữ Hắc Hải Ngạn", "Định_vị": "Điệp linh tinh hải · trị liệu tăng phúc", "Võ_hồn_chính": "Tinh Hải Tinh Điệp", "Võ_hồn_phụ_tuỳ_chọn": "Tinh Thanh Cương Cầm", "Mô_tả_võ_hồn": "Tinh điệp lam tinh bay lượn dựng tinh khung lĩnh vực, trị liệu quần thể mạnh và tăng phúc bạo kích.", "Tính_cách": "Tĩnh lặng dịu dàng, trung trinh canh giữ, thuần khiết không tì vết"},
  {"Tên": "Camellya", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Hồng Xuân Hoa Cơ", "Định_vị": "Yêu hoa kinh cức · cường công cuồng nhiệt", "Võ_hồn_chính": "Huyết Sắc Mạn Châu Sa Hoa", "Võ_hồn_phụ_tuỳ_chọn": "Tài Xuân Trường Kiếm", "Mô_tả_võ_hồn": "Ma hoa song sinh đỏ trắng lan dây leo treo mình đột kích, trường kiếm múa như bão máu.", "Tính_cách": "Cố chấp mãnh liệt, nguy hiểm mê hoặc, truy đuổi kẻ mạnh"},
  {"Tên": "Jiyan", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Dạ Quy Tướng Quân", "Định_vị": "Thanh long thương trận · cường công quần thể", "Võ_hồn_chính": "Thương Lân Thanh Long", "Võ_hồn_phụ_tuỳ_chọn": "Thương Lãng Trường Thương", "Mô_tả_võ_hồn": "Thanh long xanh biếc theo trường thương xoay mình bay lên, thương xuất như rồng phá trận, gom địch quét ngang vô song.", "Tính_cách": "Cương nghị gánh vác, giữ trọn quân hồn, yêu thương đồng đội"},
  {"Tên": "Yinlin", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Khôi Lỗi Sư Hệ Lôi", "Định_vị": "Lôi ngẫu treo dây · quần công tầm xa", "Võ_hồn_chính": "Khôi Lỗi Nhân Ngẫu", "Võ_hồn_phụ_tuỳ_chọn": "Xích Lôi Trường Tiên", "Mô_tả_võ_hồn": "Nhân ngẫu giáp bạc đỏ phối hợp ngân tiên xích lôi, đánh dấu địch quần thể từ xa rồi dẫn lôi oanh kích.", "Tính_cách": "Lãnh diễm cảnh giác, ngoài lạnh trong nóng, giỏi ẩn mình"},
  {"Tên": "Xiangli Yao", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Học Giả Cơ Quan", "Định_vị": "Tinh khu tý khải · cách đấu hệ lôi", "Võ_hồn_chính": "Vạn Tượng Tinh Khu Tý", "Võ_hồn_phụ_tuỳ_chọn": "Tụ Năng Ma Trận Cầu", "Mô_tả_võ_hồn": "Cánh tay cơ quan tử kim dẫn động lôi quang lực trường, trọng quyền áp sát bùng nổ kiêm làm chậm thời gian.", "Tính_cách": "Ôn hoà khiêm tốn, khát khao tri thức, tỉ mỉ chu đáo"},
  {"Tên": "Carlotta", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Thiên Kim Montelli", "Định_vị": "Hoả khí tinh toản · cường công hoa lệ", "Võ_hồn_chính": "Tinh Toản Song Súng", "Võ_hồn_phụ_tuỳ_chọn": "Sương Tinh Hoả Thương", "Mô_tả_võ_hồn": "Hoả thương bảo thạch phản chiếu hàn quang bắn màn đạn tinh thể, lạnh lùng chính xác và phá hoại cực mạnh.", "Tính_cách": "Cao quý quyết đoán, am hiểu cân nhắc gia tộc lẫn lãng mạn"},
  {"Tên": "Cartethyia", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Thánh Nữ Hai Mặt", "Định_vị": "Thánh kiếm phong thực · cường công song thái", "Võ_hồn_chính": "Phong Thực Cự Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Thánh Quan Độc Giác Thú", "Mô_tả_võ_hồn": "Vừa hoá thành thánh nữ múa kiếm linh xảo, vừa lộ thánh kiếm khổng lồ cùng độc giác thú phá diệt cường địch.", "Tính_cách": "Thành kính kiên cường, gánh số mệnh mà không khuất phục"},
  {"Tên": "Phoebe", "Xuất_xứ": "Wuthering Waves", "Danh_hiệu": "Tu Sĩ Ẩn Hải", "Định_vị": "Pháp trượng thánh quang · phụ trợ thuần tịnh", "Võ_hồn_chính": "Thánh Quang Quyền Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Kim Vũ Thánh Điểu", "Mô_tả_võ_hồn": "Ma trượng thánh huy vàng rải quang lăng rực rỡ, kiêm thanh tẩy quần thể, gây mù và quang pháo.", "Tính_cách": "Ngoan ngoãn thành kính, dịu dàng lương thiện, nghiêm túc cẩn thận"},
  {"Tên": "Amiya", "Xuất_xứ": "Arknights", "Danh_hiệu": "Thủ Lĩnh Rhodes Island", "Định_vị": "Hắc quan nguyên thạch · sát thương chân thực", "Võ_hồn_chính": "Văn Minh Tồn Tục Hắc Quan", "Võ_hồn_phụ_tuỳ_chọn": "Ảnh Tiêu Trường Kiếm", "Mô_tả_võ_hồn": "Vương miện ma vương đen tuyền chứa linh năng thuần tuý xuyên phòng ngự, cận chiến ngưng được Ảnh Tiêu trảm địch.", "Tính_cách": "Kiên cường dịu dàng, gánh ngàn cân mà không bao giờ bỏ cuộc"},
  {"Tên": "Ch'en", "Xuất_xứ": "Arknights", "Danh_hiệu": "Đốc Sát Cận Vệ", "Định_vị": "Long huyết Xích Tiêu · cường công cận chiến", "Võ_hồn_chính": "Xích Tiêu Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Tuyệt Ảnh Thanh Long", "Mô_tả_võ_hồn": "Cổ kiếm truyền kỳ Xích Tiêu của Lungmen lộ hết mũi nhọn, dẫn uy áp huyết mạch chân long trấn bốn phương.", "Tính_cách": "Nhanh gọn quyết liệt, ghét ác như thù, ngoài lạnh trong nóng"},
  {"Tên": "SilverAsh", "Xuất_xứ": "Arknights", "Danh_hiệu": "Chủ Thánh Sơn Karlan", "Định_vị": "Thủ trượng tuyết báo · trảm kích tầm xa", "Võ_hồn_chính": "Tuyết Cảnh Ngân Báo", "Võ_hồn_phụ_tuỳ_chọn": "Karlan Thủ Trượng Kiếm", "Mô_tả_võ_hồn": "Tuyết báo cao ngạo thống lĩnh phong tuyết, thủ trượng kiếm vung nhiều đạo ngân mang phá giáp quét ngang trận địch.", "Tính_cách": "Mưu sâu nghĩ xa, bá đạo tự tin, trọng tình giữ lời"},
  {"Tên": "Surtr", "Xuất_xứ": "Arknights", "Danh_hiệu": "Ma Nữ Dung Hoả", "Định_vị": "Ma kiếm cự diễm · bỏ qua phòng ngự", "Võ_hồn_chính": "Viêm Ma Kiếm Laevatain", "Võ_hồn_phụ_tuỳ_chọn": "Dung Nham Cự Nhân", "Mô_tả_võ_hồn": "Ma kiếm đỏ rực gọi hư ảnh cự nhân dung nham lòng đất, nhiệt độ huỷ diệt nung chảy mọi thành sắt.", "Tính_cách": "Cao ngạo cô độc, mê kem, thẳng thắn đường hoàng"},
  {"Tên": "Skadi", "Xuất_xứ": "Arknights", "Danh_hiệu": "Thợ Săn Biển Sâu", "Định_vị": "Cự kiếm hổ kình · quái lực đơn đấu", "Võ_hồn_chính": "Triều Tịch Cự Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Thâm Hải Hổ Kình", "Mô_tả_võ_hồn": "Hổ kình biển sâu u ám ban cự lực thân thể phi nhân, cự kiếm bổ xuống như sóng thần lật úp.", "Tính_cách": "Ít nói ngơ ngác, quen đi một mình, nội tâm dịu dàng"},
  {"Tên": "Kal'tsit", "Xuất_xứ": "Arknights", "Danh_hiệu": "Học Giả Terra", "Định_vị": "Cự thú tinh tích · y liệu hiệp đồng", "Võ_hồn_chính": "Tinh Tích Thú Mon3tr", "Võ_hồn_phụ_tuỳ_chọn": "Nguyên Thạch Y Liệu Trượng", "Mô_tả_võ_hồn": "Cự thú hắc tinh thức tỉnh từ cột sống cuồng bạo hộ chủ, phụ thêm y thuật chiến trường trình độ cực cao.", "Tính_cách": "Bác học thâm trầm, độc miệng nghiêm khắc, bảo vệ đại cục"},
  {"Tên": "Exusiai", "Xuất_xứ": "Arknights", "Danh_hiệu": "Tiên Phong Penguin", "Định_vị": "Thiên sứ liên xạ · tầm xa cao tốc", "Võ_hồn_chính": "Thánh Quang Sí Thiên Sứ Dực", "Võ_hồn_phụ_tuỳ_chọn": "Súng Tiểu Liên Người Gác", "Mô_tả_võ_hồn": "Thiên sứ cánh sáng gia trì liên xạ siêu tốc, đạn thánh quang trút xuống như cuồng phong bạo vũ.", "Tính_cách": "Tươi sáng cởi mở, mê bánh táo, lạc quan đáng tin"},
  {"Tên": "Texas", "Xuất_xứ": "Arknights", "Danh_hiệu": "Tuyết Lang Im Lặng", "Định_vị": "Lang kiếm lam hoả · khống chế nhanh nhẹn", "Võ_hồn_chính": "Im Lặng Hàn Lang", "Võ_hồn_phụ_tuỳ_chọn": "Nguyên Thạch Song Kiếm", "Mô_tả_võ_hồn": "Hàn lang u lam cùng mưa kiếm song kiếm từ trời giáng xuống, kiêm bùng nổ cắt vào và trấn nhiếp quần thể.", "Tính_cách": "Trầm tĩnh ít nói, dứt khoát gọn gàng, trọng tình che bạn"},
  {"Tên": "Wiš'adel", "Xuất_xứ": "Arknights", "Danh_hiệu": "Sarkaz Bùng Nổ", "Định_vị": "Pháo đài bạo phá · oanh tạc diện rộng", "Võ_hồn_chính": "Bạo Liệt Trọng Hình Súng Pháo", "Võ_hồn_phụ_tuỳ_chọn": "Hồn Linh Phù Du Pháo", "Mô_tả_võ_hồn": "Trọng pháo hai nòng khổng lồ phối phù du pháo hồn linh, biến cả chiến trường thành bãi mìn liệt diễm.", "Tính_cách": "Cuồng khí phô trương, cười vang ngạo nghễ, nội tâm khôn khéo"},
  {"Tên": "Mlynar", "Xuất_xứ": "Arknights", "Danh_hiệu": "Lão Kỵ Sĩ Diệu Dương", "Định_vị": "Thiên mã hoàng kim · phản thương cường công", "Võ_hồn_chính": "Lưu Kim Thánh Dương Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Diệu Quang Thiên Mã", "Mô_tả_võ_hồn": "Thường ngày như trường kiếm bình thường, một khi rút kiếm thì thiên mã kim dương giáng lâm, diệu quang quét tám phương.", "Tính_cách": "Mệt mỏi trầm ổn, kiềm chế kín đáo, lòng hướng kỵ sĩ đạo"},
  {"Tên": "Uchiha Sasuke", "Xuất_xứ": "Naruto", "Danh_hiệu": "Chuyển Thế Của Indra", "Định_vị": "Đồng thuật lôi hoả · cường công cực hạn", "Võ_hồn_chính": "Sharingan", "Võ_hồn_phụ_tuỳ_chọn": "Thảo Thế Kiếm Kusanagi", "Mô_tả_võ_hồn": "Nhìn thấu sơ hở và dẫn động hắc viêm cùng tử điện, bậc cao ngưng được khải giáp Susanoo hộ thể.", "Tính_cách": "Lãnh ngạo nhẫn nhịn, thiên phú tuyệt luân, ngoài lạnh trong trọng tình"},
  {"Tên": "Uzumaki Naruto", "Xuất_xứ": "Naruto", "Danh_hiệu": "Jinchuuriki Cửu Vĩ", "Định_vị": "Dương độn bạo tẩu · cường công bền bỉ", "Võ_hồn_chính": "Cửu Lạt Ma Kurama", "Võ_hồn_phụ_tuỳ_chọn": "Cầu Đạo Ngọc", "Mô_tả_võ_hồn": "Cửu vĩ yêu hồ hoá thành áo hồn lực vàng rực, hồi phục đáng sợ, Vĩ Thú Ngọc phá hoại kinh người.", "Tính_cách": "Tươi sáng nhiệt huyết, trọng tình trọng nghĩa, không bao giờ bỏ cuộc"},
  {"Tên": "Uchiha Itachi", "Xuất_xứ": "Naruto", "Danh_hiệu": "Chu Tước Của Akatsuki", "Định_vị": "Ảo thuật đồng lực · tinh thần khống chế", "Võ_hồn_chính": "Mangekyou Huyết Đồng", "Võ_hồn_phụ_tuỳ_chọn": "Thập Quyền Kiếm Totsuka", "Mô_tả_võ_hồn": "Đồng lực thâm trầm đẩy địch vào ảo cảnh tinh thần, còn có thể cầm thần kiếm Totsuka phong ấn tà ma.", "Tính_cách": "Thâm trầm dịu dàng, gánh bí mật trên lưng, nhìn thấu đại cục"},
  {"Tên": "Namikaze Minato", "Xuất_xứ": "Naruto", "Danh_hiệu": "Tia Chớp Vàng", "Định_vị": "Cực hạn không gian · mẫn công siêu tuyệt", "Võ_hồn_chính": "Kunai Thời Không", "Võ_hồn_phụ_tuỳ_chọn": "Kim Vĩ Yêu Hồ", "Mô_tả_võ_hồn": "Kunai đặc chế khắc ấn ký không gian cho phép thuấn di đột kích không độ trễ, nhanh tuyệt thiên hạ.", "Tính_cách": "Ôn hoà thong dong, nhạy bén quả quyết, trân trọng đồng đội"},
  {"Tên": "Hyuga Hinata", "Xuất_xứ": "Naruto", "Danh_hiệu": "Công Chúa Byakugan", "Định_vị": "Nhìn thấu điểm huyệt · mẫn công trinh sát", "Võ_hồn_chính": "Byakugan", "Võ_hồn_phụ_tuỳ_chọn": "Nhu Linh Bạch Sư", "Mô_tả_võ_hồn": "Nhìn thấu mạch hồn lực ba trăm sáu mươi độ, song chưởng hoá ảo ảnh bạch sư khoá dòng hồn lực đối thủ.", "Tính_cách": "Dịu dàng e thẹn, lúc then chốt kiên định vô cùng"},
  {"Tên": "Hatake Kakashi", "Xuất_xứ": "Naruto", "Danh_hiệu": "Ninja Sao Chép", "Định_vị": "Chiến thuật hệ lôi · mẫn công toàn năng", "Võ_hồn_chính": "Bạch Nha Đoản Đao", "Võ_hồn_phụ_tuỳ_chọn": "Lôi Nha Liệp Khuyển", "Mô_tả_võ_hồn": "Đoản đao sắc bén kế thừa Bạch Nha phối liệp khuyển bôn lôi truy tung đột thứ, chiến thuật biến hoá khôn lường.", "Tính_cách": "Lười nhác tuỳ hứng, trí dũng song toàn, trầm ổn đáng tin"},
  {"Tên": "Uchiha Madara", "Xuất_xứ": "Naruto", "Danh_hiệu": "Tu La Nhẫn Giới", "Định_vị": "Luân hồi thần đồng · bá đạo áp chế", "Võ_hồn_chính": "Rinnegan", "Võ_hồn_phụ_tuỳ_chọn": "Quạt Gunbai Uchiha", "Mô_tả_võ_hồn": "Thần đồng luân hồi nắm sinh tử và lực hút đẩy, quạt tròn hoả diễm trong tay bật ngược thế công cường địch.", "Tính_cách": "Bá đạo cao ngạo, coi thường quần hùng, tìm kiếm hoà bình"},
  {"Tên": "Senju Hashirama", "Xuất_xứ": "Naruto", "Danh_hiệu": "Thần Của Các Ninja", "Định_vị": "Thái cổ thần thụ · trấn áp toàn vực", "Võ_hồn_chính": "Thái Cổ Thần Thụ", "Võ_hồn_phụ_tuỳ_chọn": "Thiên Thủ Mộc Phật", "Mô_tả_võ_hồn": "Bản nguyên hệ mộc sinh sôi không dứt, thoắt hoá cự thụ sâm la và mộc phật trăm tay trấn áp chiến trường.", "Tính_cách": "Hào sảng khoáng đạt, dịu dàng trọng tình, hơi ngơ"},
  {"Tên": "Gaara", "Xuất_xứ": "Naruto", "Danh_hiệu": "Phong Ảnh Cát Chảy", "Định_vị": "Phòng ngự tuyệt đối · cường công khống trường", "Võ_hồn_chính": "Nhất Vĩ Shukaku", "Võ_hồn_phụ_tuỳ_chọn": "Thương Khung Hộ Thân Sa", "Mô_tả_võ_hồn": "Cuồng sa cực phẩm tuỳ tâm tụ tán, vừa hoá tường khiên tự động hộ chủ vừa tụ cát chôn địch.", "Tính_cách": "Bình tĩnh kín đáo, trọng đồng đội, bảo vệ làng"},
  {"Tên": "Might Guy", "Xuất_xứ": "Naruto", "Danh_hiệu": "Mãnh Thú Xanh Lam", "Định_vị": "Thể phách cực hạn · cường công nhiệt huyết", "Võ_hồn_chính": "Cuồng Thể Chiến Khu", "Võ_hồn_phụ_tuỳ_chọn": "Phỉ Thuý Song Tiết Côn", "Mô_tả_võ_hồn": "Chiến khu bản thể rèn luyện ngàn lần tới cực hạn, bùng khí diễm thương lam, một quyền vỡ núi.", "Tính_cách": "Nhiệt huyết sục sôi, ý chí thanh xuân, trọng tình tôn sư"},
  {"Tên": "Kurosaki Ichigo", "Xuất_xứ": "Bleach", "Danh_hiệu": "Tử Thần Đại Diện", "Định_vị": "Hư hoá hắc nhận · cường công cuồng bạo", "Võ_hồn_chính": "Thiên Toả Trảm Nguyệt", "Võ_hồn_phụ_tuỳ_chọn": "Mặt Nạ Hư Bạch", "Mô_tả_võ_hồn": "Trường đao đen tuyền ngưng trảm mang trăng khuyết bá đạo, mặt nạ hiện ra thì tốc độ và phá hoại tăng gấp đôi.", "Tính_cách": "Trọng tình nhiệt huyết, khao khát bảo vệ, miệng cứng lòng mềm"},
  {"Tên": "Kuchiki Rukia", "Xuất_xứ": "Bleach", "Danh_hiệu": "Băng Tuyết Trảm Phách", "Định_vị": "Cực hạn hàn băng · khống chế lĩnh vực", "Võ_hồn_chính": "Tụ Bạch Tuyết", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Danh đao thuần trắng múa băng tuyết cực hàn đông cứng đại địa và hồn lực, đẹp đến kinh tâm động phách.", "Tính_cách": "Đoan trang nghiêm túc, hơi ngây thơ, trọng tình trọng nghĩa"},
  {"Tên": "Yamamoto Genryusai", "Xuất_xứ": "Bleach", "Danh_hiệu": "Tổng Đội Trưởng Hộ Đình", "Định_vị": "Cực hạn liệt diễm · cường công vô thượng", "Võ_hồn_chính": "Lưu Nhận Nhược Hoả", "Võ_hồn_phụ_tuỳ_chọn": "Liệt Diễm Cốt Kiếm", "Mô_tả_võ_hồn": "Thái đao cổ phác chứa cực hoả rực như mặt trời, một nhát rời vỏ khiến nước bốn biển bốc hơi.", "Tính_cách": "Uy nghiêm như núi, thiết huyết nghiêm khắc, giữ gìn trật tự"},
  {"Tên": "Aizen Sousuke", "Xuất_xứ": "Bleach", "Danh_hiệu": "Vua Hueco Mundo", "Định_vị": "Ảo cảnh ngũ cảm · thống ngự toàn năng", "Võ_hồn_chính": "Kính Hoa Thuỷ Nguyệt", "Võ_hồn_phụ_tuỳ_chọn": "Băng Ngọc Tinh Hạch", "Mô_tả_võ_hồn": "Tuyệt thế ảo đao chi phối hoàn toàn ngũ cảm, Băng Ngọc còn không ngừng thúc nó vượt giới hạn sinh mệnh.", "Tính_cách": "Vẻ ngoài tao nhã ôn hoà giấu dã tâm tột độ"},
  {"Tên": "Zaraki Kenpachi", "Xuất_xứ": "Bleach", "Danh_hiệu": "Đội Trưởng Đội 11", "Định_vị": "Man lực cự nhận · cuồng chiến thuần tuý", "Võ_hồn_chính": "Dã Sái Cự Phủ", "Võ_hồn_phụ_tuỳ_chọn": "Cuồng Chiến Tu La Thể", "Mô_tả_võ_hồn": "Cự nhận sứt mẻ cùng hồn áp khổng lồ chỉ thuần đấu chém giết, không hoa mỹ mà một lực phá mười khéo.", "Tính_cách": "Hiếu chiến cuồng nhiệt, thẳng thắn, thương phó quan"},
  {"Tên": "Kuchiki Byakuya", "Xuất_xứ": "Bleach", "Danh_hiệu": "Đội Trưởng Đội 6", "Định_vị": "Ngàn lớp anh nhận · công thủ nhất thể", "Võ_hồn_chính": "Thiên Bản Anh", "Võ_hồn_phụ_tuỳ_chọn": "Ngân Bạch Chiến Giáp", "Mô_tả_võ_hồn": "Thân đao tán thành hàng vạn cánh anh đào nhỏ sắc tuỳ tâm vây giết, cũng tụ thành tường khiên kín gió.", "Tính_cách": "Cao quý lạnh lùng, ngoài lạnh trong ấm, giữ vinh quang gia tộc"},
  {"Tên": "Hitsugaya Toushirou", "Xuất_xứ": "Bleach", "Danh_hiệu": "Thiếu Niên Thiên Tài", "Định_vị": "Băng long thiên hậu · cường công khống trường", "Võ_hồn_chính": "Băng Luân Hoàn", "Võ_hồn_phụ_tuỳ_chọn": "Hàn Sương Băng Long", "Mô_tả_võ_hồn": "Đao linh băng long mạnh nhất hệ băng tuyết, vung đao là phong vân biến sắc, hàn long gầm trời đóng băng vạn dặm.", "Tính_cách": "Già dặn vững vàng, nghiêm túc kiêu kỳ, ghét bị coi là trẻ con"},
  {"Tên": "Unohana Retsu", "Xuất_xứ": "Bleach", "Danh_hiệu": "Kenpachi Đời Đầu", "Định_vị": "Y võ song tuyệt · huyết nhận tử đấu", "Võ_hồn_chính": "Nhục Tiếp Xiêm", "Võ_hồn_phụ_tuỳ_chọn": "Huyết Nhận Giai Tận", "Mô_tả_võ_hồn": "Vừa gọi được cự diêu nuốt thương tích trị liệu cực nhanh, vừa rút đao hoá huyết nhận lộ kiếm ý hiếu chiến.", "Tính_cách": "Vẻ ngoài ôn nhu hiền từ giấu sát ý của kiếm hào"},
  {"Tên": "Ulquiorra", "Xuất_xứ": "Bleach", "Danh_hiệu": "Espada Số 4", "Định_vị": "Hắc dực hư vô · đơn sát cực tốc", "Võ_hồn_chính": "Hắc Dực Ma Bức", "Võ_hồn_phụ_tuỳ_chọn": "Thương Bạch Lôi Thương", "Mô_tả_võ_hồn": "Song dực đen tuyền ban siêu tốc tái sinh và áp chế trên cao, lôi thương xanh biếc bùng nổ chấn động đất trời.", "Tính_cách": "Hư vô bình tĩnh, mặt không cảm xúc, tìm hiểu lòng người"},
  {"Tên": "Grimmjow", "Xuất_xứ": "Bleach", "Danh_hiệu": "Espada Số 6", "Định_vị": "Báo vương dã tính · đột kích mãnh công", "Võ_hồn_chính": "Báo Vương", "Võ_hồn_phụ_tuỳ_chọn": "Thương Lam Linh Trảo", "Mô_tả_võ_hồn": "Chiến khu báo săn thương lam mau lẹ hung tợn, lợi trảo xé toạc không khí, liều chính diện không lùi một bước.", "Tính_cách": "Cuồng ngạo ngang tàng, không chịu thua, ân oán phân minh"},
  {"Tên": "Artoria", "Xuất_xứ": "Fate", "Danh_hiệu": "Kỵ Sĩ Vương", "Định_vị": "Thánh quang kiếm đạo · cường công vương đạo", "Võ_hồn_chính": "Excalibur Thắng Lợi Thệ Ước", "Võ_hồn_phụ_tuỳ_chọn": "Thánh Sao Avalon", "Mô_tả_võ_hồn": "Thánh kiếm hoàng kim ngưng tụ chùm sáng tinh tú rực rỡ, thánh sao cho sức hồi phục mạnh gần như bất tử.", "Tính_cách": "Chính trực cao khiết, nghiêm cẩn kiềm chế, yêu món ngon"},
  {"Tên": "Gilgamesh", "Xuất_xứ": "Fate", "Danh_hiệu": "Anh Hùng Vương", "Định_vị": "Vạn bảo tề xạ · áp chế toàn vực", "Võ_hồn_chính": "Vương Chi Tài Bảo Kim Môn", "Võ_hồn_phụ_tuỳ_chọn": "Thiên Địa Quai Ly Kiếm", "Mô_tả_võ_hồn": "Mở cánh cửa không gian hoàng kim bắn ra vô tận thần binh bảo cụ, hồng kiếm Ea còn xé rách được không gian.", "Tính_cách": "Cực độ cao ngạo, duy ngã độc tôn, thưởng thức kẻ mạnh"},
  {"Tên": "Emiya Shirou", "Xuất_xứ": "Fate", "Danh_hiệu": "Thợ Rèn Chính Nghĩa", "Định_vị": "Kiếm trận đầu ảnh · bách binh toàn năng", "Võ_hồn_chính": "Can Tương Mạc Tà Song Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Sí Thiên Thất Biện Thuẫn", "Mô_tả_võ_hồn": "Song kiếm âm dương đen trắng nhẹ nhàng chí mạng, khiên bảy cánh hoa đỡ cứng được hầu hết đại chiêu tầm xa.", "Tính_cách": "Cố chấp kiên cường, giỏi việc nhà, bảo vệ người khác"},
  {"Tên": "Tohsaka Rin", "Xuất_xứ": "Fate", "Danh_hiệu": "Ma Thuật Sư Bảo Thạch", "Định_vị": "Ngũ hành bảo thạch · pháo đài nguyên tố", "Võ_hồn_chính": "Bảo Thạch Vạn Hoa Ma Trượng", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Ma trượng phong hồn lực vào bảo thạch các màu để bùng nổ nguyên tố tức thì, còn tinh thông bát cực quyền cận thân.", "Tính_cách": "Tao nhã kiêu kỳ, khôn khéo hiếu thắng, lúc cần rất đáng tin"},
  {"Tên": "Cú Chulainn", "Xuất_xứ": "Fate", "Danh_hiệu": "Con Của Ánh Sáng", "Định_vị": "Ma thương tất trúng · cường công nhanh nhẹn", "Võ_hồn_chính": "Thương Gai Tử Gáe Bolg", "Võ_hồn_phụ_tuỳ_chọn": "Ma Phù Thạch Rune", "Mô_tả_võ_hồn": "Ma thương đỏ máu tự mang lời nguyền chí mạng và uy thế đâm tất trúng, sức sinh tồn cực cao.", "Tính_cách": "Hào sảng phóng khoáng, trọng nghĩa khí, cuồng chiến đấu"},
  {"Tên": "Jeanne d'Arc", "Xuất_xứ": "Fate", "Danh_hiệu": "Thánh Nữ Thống Soái", "Định_vị": "Chiến kỳ che chở · phụ trợ thánh khiết", "Võ_hồn_chính": "Thánh Khiết Chiến Kỳ", "Võ_hồn_phụ_tuỳ_chọn": "Hồng Liên Thánh Kiếm", "Mô_tả_võ_hồn": "Giương chiến kỳ thánh nữ dựng kết giới phòng ngự tuyệt đối che toàn quân, bội kiếm hoá viêm phá trận.", "Tính_cách": "Thành kính kiên nghị, dịu dàng bao dung, chất thôn nữ mộc mạc"},
  {"Tên": "Scáthach", "Xuất_xứ": "Fate", "Danh_hiệu": "Nữ Vương Vùng Đất Bóng Tối", "Định_vị": "Song thương võ thánh · đột thứ thí thần", "Võ_hồn_chính": "Quán Thông Tử Tường Chi Thương", "Võ_hồn_phụ_tuỳ_chọn": "Ảnh Cảnh Ma Thương Trận", "Mô_tả_võ_hồn": "Song thương ma đỏ sẫm như du long xuyên lượn, thương thuật xuất thần nhập hoá và đặc biệt khắc thần ma.", "Tính_cách": "Cao lãnh uy nghiêm, phong thái lương sư, cầu một bại mà chưa được"},
  {"Tên": "Mordred", "Xuất_xứ": "Fate", "Danh_hiệu": "Kỵ Sĩ Phản Nghịch", "Định_vị": "Trọng kiếm hồng lôi · cường công cuồng mãnh", "Võ_hồn_chính": "Vương Kiếm Clarent", "Võ_hồn_phụ_tuỳ_chọn": "Mũ Giáp Bất Trinh Ẩn Tàng", "Mô_tả_võ_hồn": "Đại kiếm trắng bạc quấn hồng lôi cuồng bạo, chém hung hãn không hoa mỹ, chuyên phá trọng giáp.", "Tính_cách": "Thẳng tính nóng nảy, khao khát được công nhận, trọng nghĩa khí"},
  {"Tên": "Merlin", "Xuất_xứ": "Fate", "Danh_hiệu": "Ma Thuật Sư Của Hoa", "Định_vị": "Huyễn mộng phồn hoa · phụ trợ đỉnh cao", "Võ_hồn_chính": "Lý Tưởng Hương Ma Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Mộng Yểm Huyễn Điệp", "Mô_tả_võ_hồn": "Ma trượng khẽ điểm trăm hoa cùng nở, ban cả đội trị liệu, tăng phúc cực mạnh và ảo tượng che phủ quần thể.", "Tính_cách": "Tuỳ hứng cợt nhả, vẻ ham vui giấu cái nhìn thấu suốt"},
  {"Tên": "Iskandar", "Xuất_xứ": "Fate", "Danh_hiệu": "Chinh Phục Vương", "Định_vị": "Chiến xa xung phong · cường công thống soái", "Võ_hồn_chính": "Chiến Xa Lôi Ngưu Thần Uy", "Võ_hồn_phụ_tuỳ_chọn": "Thanh Đồng Vương Kiếm", "Mô_tả_võ_hồn": "Hai thần ngưu kéo chiến xa đồng xanh sấm sét nghiền nát trận địch, tự mang khí tràng vương giả hào sảng.", "Tính_cách": "Hào phóng không gò bó, lòng ôm thiên hạ, cực kỳ cuốn hút"},
  {"Tên": "Kamado Tanjirou", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Truyền Nhân Hơi Thở Mặt Trời", "Định_vị": "Nhật luân thuỷ hoả · kiếm sĩ toàn năng", "Võ_hồn_chính": "Hách Chước Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Sí Dương Thánh Diễm", "Mô_tả_võ_hồn": "Nhật luân đao đen tuyền hoá đỏ rực chứa dương viêm thiêu đốt, chuyên khắc quỷ mị âm tà, khứu giác siêu phàm.", "Tính_cách": "Dịu dàng kiên nghị, tấm lòng trong sáng, không bao giờ từ bỏ"},
  {"Tên": "Kamado Nezuko", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Thiếu Nữ Quỷ Tộc", "Định_vị": "Quỷ hoá cận chiến · huyết viêm tịnh hoá", "Võ_hồn_chính": "Quỷ Hoá Linh Trảo", "Võ_hồn_phụ_tuỳ_chọn": "Ống Trúc Phong Khẩu", "Mô_tả_võ_hồn": "Huyết diễm hồng phấn bám lợi trảo thiêu đốt mọi tà ma độc tố, lại có thể tự hồi phục nhờ giấc ngủ.", "Tính_cách": "Ngoan ngoãn quấn người thân, lúc nguy cấp liều mình bảo vệ"},
  {"Tên": "Agatsuma Zenitsu", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Thiếu Niên Lôi Minh", "Định_vị": "Kim lôi cực tốc · thích khách nhất thiểm", "Võ_hồn_chính": "Kim Lôi Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Phích Lịch Kim Tước", "Mô_tả_võ_hồn": "Lưỡi đao vân sấm vàng tụ thế đột tiến cực nhanh, khoảnh khắc loé sáng sánh ngang cửu thiên lạc lôi.", "Tính_cách": "Nhát gan hay khóc, trọng tình che bạn, lúc cần cực kỳ đáng tin"},
  {"Tên": "Hashibira Inosuke", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Song Nhận Thú Tính", "Định_vị": "Song đao hoang dã · mẫn công phá trận", "Võ_hồn_chính": "Cứ Xỉ Song Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Sơn Lâm Dã Trư Vương", "Mô_tả_võ_hồn": "Song đao răng cưa có sức xé kinh người, đi cùng cảm giác dã thú cực hạn và thân thể dẻo dai.", "Tính_cách": "Hiếu thắng thẳng thắn, hoang dã đơn thuần, nội tâm dần dịu lại"},
  {"Tên": "Tomioka Giyuu", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Thuỷ Trụ", "Định_vị": "Tĩnh thuỷ lưu thâm · công thủ vẹn toàn", "Võ_hồn_chính": "Thương Lưu Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Tĩnh Hải Huyền Thuỷ", "Mô_tả_võ_hồn": "Nhật luân đao vân nước xanh thẳm cương nhu cùng có, trầm như vực sâu hoá giải thế công mãnh liệt của địch.", "Tính_cách": "Kiệm lời, dịu dàng vụng về, ngoài lạnh trong nóng"},
  {"Tên": "Kochou Shinobu", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Trùng Trụ", "Định_vị": "Thích độc cực tốc · độc khống nhanh nhẹn", "Võ_hồn_chính": "Tử Đằng Độc Thích Đao", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Nhật luân đao mảnh như ngòi ong nhẹ nhàng mau lẹ, mũi đao giấu kỳ độc tử đằng chí mạng, lại tinh thông y thuật.", "Tính_cách": "Nụ cười dịu dàng, tâm tư kín kẽ, quyết đoán tàn nhẫn khi cần"},
  {"Tên": "Rengoku Kyoujurou", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Viêm Trụ", "Định_vị": "Dương viêm đao thế · cường công chính diện", "Võ_hồn_chính": "Viêm Trụ Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Danh đao vân lửa rực cháy cương mãnh tuyệt luân, như liệt nhật bất diệt cổ vũ cả đội và nghiền địch chính diện.", "Tính_cách": "Hào sảng rực lửa, chính khí lẫm liệt, cháy mãi không tắt"},
  {"Tên": "Uzui Tengen", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Âm Trụ", "Định_vị": "Song nhận bạo âm · mẫn công hoa lệ", "Võ_hồn_chính": "Song Liên Khoát Nhận Đao", "Võ_hồn_phụ_tuỳ_chọn": "Bạo Âm Thải Toản", "Mô_tả_võ_hồn": "Song khoát nhận khổng lồ nối xích phối thái hoàn bạo liệt, thanh thế chấn trời, bộ pháp kỳ nhanh.", "Tính_cách": "Chuộng hoa lệ, hào sảng đáng tin, hết mực thương gia đình"},
  {"Tên": "Tokitou Muichirou", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Hà Trụ", "Định_vị": "Mê vụ thuấn trảm · cường công nhanh nhẹn", "Võ_hồn_chính": "Lam Hà Nhật Luân Đao", "Võ_hồn_phụ_tuỳ_chọn": "Mê Vụ Bạch Hạc", "Mô_tả_võ_hồn": "Bạch nhận rời vỏ là mây mù phủ quanh, nhiễu tầm nhìn đối phương rồi chí mạng chính xác trong im lặng.", "Tính_cách": "Độc miệng tự nhiên, thiên phú tuyệt luân, tìm lại sơ tâm thì rất dịu dàng"},
  {"Tên": "Tsugikuni Yoriichi", "Xuất_xứ": "Kimetsu no Yaiba", "Danh_hiệu": "Kiếm Sĩ Khởi Thuỷ", "Định_vị": "Hách đao thông thấu · kiếm thánh tuyệt thế", "Võ_hồn_chính": "Hách Đao Xích Nhật Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Thông Thấu Thánh Thể", "Mô_tả_võ_hồn": "Thánh kiếm nhật luân đỏ rực khiến vết thương cực khó lành, thân thể thông thấu nhìn rõ sơ hở vạn vật.", "Tính_cách": "Khiêm nhường ôn hậu, thực lực sâu không lường, canh giữ cô độc"},
  {"Tên": "Tiêu Viêm", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Viêm Đế", "Định_vị": "Cực hạn hệ hoả · cường công toàn năng", "Võ_hồn_chính": "Đế Viêm", "Võ_hồn_phụ_tuỳ_chọn": "Huyền Trọng Xích", "Mô_tả_võ_hồn": "Bản nguyên Đế Viêm khiến vạn hoả thần phục, phối huyền thiết xích nặng nề công phòng vẹn toàn, lại tinh thông luyện đan.", "Tính_cách": "Trọng tình trọng nghĩa, trăm lần không gục, bình tĩnh quả quyết"},
  {"Tên": "Nạp Lan Yên Nhiên", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Thiếu Tông Chủ Vân Lam", "Định_vị": "Kiếm đạo hệ phong · cường công linh động", "Võ_hồn_chính": "Thanh Phong Kiếm Liên", "Võ_hồn_phụ_tuỳ_chọn": "Vân Lam Thanh Loan", "Mô_tả_võ_hồn": "Kiếm khí hệ phong hình thanh liên linh động sắc bén, thần cầm Thanh Loan cho sức ngự phong không chiến tuyệt hảo.", "Tính_cách": "Kiêu hãnh quật cường, tôn sư trọng đạo, kiếm tâm thông minh"},
  {"Tên": "Tiểu Y Tiên", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Ách Nạn Độc Nữ", "Định_vị": "Cực hạn hệ độc · khống chế quần thể", "Võ_hồn_chính": "Ách Nạn Độc Thể", "Võ_hồn_phụ_tuỳ_chọn": "Thất Thải Độc Hạt", "Mô_tả_võ_hồn": "Ách Nạn Độc Thể trời sinh nuốt độc để mạnh lên, hoá độc chướng đầy trời khống trường, cũng giỏi y thuật cao thâm.", "Tính_cách": "Ngoài nhu trong cương, trọng tình giữ lời, lòng mang thương xót"},
  {"Tên": "Mỹ Đỗ Toa", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Thải Lân Nữ Hoàng", "Định_vị": "Xà tộc chí tôn · cường công hung hãn", "Võ_hồn_chính": "Thất Thải Thôn Thiên Mãng", "Võ_hồn_phụ_tuỳ_chọn": "Thanh Liên Địa Tâm Hoả", "Mô_tả_võ_hồn": "Dị thú thái cổ Thôn Thiên Mãng hiển hoá, có ánh nhìn hoá đá, thân thể hung mãnh và thanh liên thánh hoả.", "Tính_cách": "Lãnh diễm bá đạo, bao che kiêu kỳ, cực trọng lời hứa"},
  {"Tên": "Vân Vận", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Tông Chủ Vân Lam Tông", "Định_vị": "Kiếm linh hệ phong · cường công toàn năng", "Võ_hồn_chính": "Thanh Liên Phong Linh Kiếm", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Cổ kiếm phong linh màu xanh tao nhã mau lẹ, ngự phong như tiên tử cửu thiên, công phòng nhất thể.", "Tính_cách": "Ôn uyển đoan trang, dịu dàng kiềm chế, trọng tình trọng nghĩa"},
  {"Tên": "Cổ Huân Nhi", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Thần Nữ Cổ Tộc", "Định_vị": "Kim Đế thánh hoả · cường công tôn quý", "Võ_hồn_chính": "Kim Đế Phần Thiên Viêm", "Võ_hồn_phụ_tuỳ_chọn": "Cổ Đế Ngọc Ấn", "Mô_tả_võ_hồn": "Thánh viêm vàng kim đốt được cả hồn lực, cổ đế ngọc ấn tự mang uy áp huyết mạch tôn quý.", "Tính_cách": "Ôn uyển thông tuệ, hết mực dịu dàng với người thân cận"},
  {"Tên": "Dược Trần", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Dược Tôn Giả", "Định_vị": "Đan sư lãnh hoả · phụ trợ đỉnh cao", "Võ_hồn_chính": "Cốt Linh Lãnh Hoả", "Võ_hồn_phụ_tuỳ_chọn": "Hắc Ma Dược Đỉnh", "Mô_tả_võ_hồn": "Thánh hoả trắng cực hàn lẫn cực nhiệt phối hắc đỉnh cổ phác, luyện đan giết địch đều không lỡ.", "Tính_cách": "Hóm hỉnh ranh mãnh, lương sư bao che, tinh thông y độc"},
  {"Tên": "Tử Nghiên", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Thái Hư Long Hoàng", "Định_vị": "Thân thể bạo long · cường công không gian", "Võ_hồn_chính": "Thái Hư Cổ Long", "Võ_hồn_phụ_tuỳ_chọn": "Tử Kim Long Lân Giáp", "Mô_tả_võ_hồn": "Chân thân cổ long tử kim nắm hư không xuyên thoa, đôi long quyền và thân thể quét ngang vạn địch.", "Tính_cách": "Ngây thơ ham ăn, thẳng thắn bao che, chiến lực bùng nổ"},
  {"Tên": "Hải Ba Đông", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Băng Hoàng", "Định_vị": "Cực hạn hàn băng · cường công khống trường", "Võ_hồn_chính": "Huyền Băng Nguyên Tố", "Võ_hồn_phụ_tuỳ_chọn": "Hàn Sương Băng Thương", "Mô_tả_võ_hồn": "Huyền băng cực bắc ngưng thành băng kính và ngàn vạn băng nhận, khống trường đóng băng và sát thương diện rộng đều giỏi.", "Tính_cách": "Cao ngạo cẩn trọng, giữ lời hứa, dần lộ phong thái trưởng bối"},
  {"Tên": "Thanh Lân", "Xuất_xứ": "Đấu Phá Thương Khung", "Danh_hiệu": "Bích Xà Chi Đồng", "Định_vị": "Đồng thuật ngự thú · khống chế phụ trợ", "Võ_hồn_chính": "Bích Xà Tam Hoa Đồng", "Võ_hồn_phụ_tuỳ_chọn": "Thanh Sắc Xà Hoàng", "Mô_tả_võ_hồn": "Thần đồng xanh biếc trời sinh áp chế hồn thú loài rắn thiên hạ, còn thu phục thú hồn cường hãn trợ chiến.", "Tính_cách": "Ngoan hiền nhút nhát, biết ơn báo ơn, tuyệt đối trung thành với ân nhân"},
  {"Tên": "Lộ Minh Phi", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Phế Sài Cấp S", "Định_vị": "Luyện kim thất nhận · hạch tâm kỳ tích", "Võ_hồn_chính": "Hộp Luyện Kim Thất Tông Tội", "Võ_hồn_phụ_tuỳ_chọn": "Cô Độc Hắc Long", "Mô_tả_võ_hồn": "Bên trong giấu bảy thanh đao kiếm luyện kim thí thần, khi hắc long thì thầm thì bộc phát tiềm năng vượt cực hạn.", "Tính_cách": "Hay cà khịa tự giễu, lúc then chốt dám liều mạng tới cùng"},
  {"Tên": "Sở Tử Hàng", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Hội Trưởng Sư Tâm", "Định_vị": "Quân Diễm yêu đao · cường công cực hạn", "Võ_hồn_chính": "Yêu Đao Murasame", "Võ_hồn_phụ_tuỳ_chọn": "Hoàng Kim Đồng", "Mô_tả_võ_hồn": "Danh đao Murasame vung lên kèm long viêm nóng bỏng nổ cháy, hoàng kim đồng không bao giờ tắt nhìn thấu sinh tử.", "Tính_cách": "Mặt lạnh nghiêm cẩn, tuyệt đối tự giác, trọng tình trọng nghĩa"},
  {"Tên": "Caesar Gattuso", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Chủ Tịch Hội Học Sinh", "Định_vị": "Liệp đao song súng · cường công quý tộc", "Võ_hồn_chính": "Liệp Đao Dictator", "Võ_hồn_phụ_tuỳ_chọn": "Sa Ưng Trọng Súng", "Mô_tả_võ_hồn": "Liệp đao danh gia cùng hai trọng súng bạc đan lưới hoả lực, kiêm cảm giác thính lực siêu phàm.", "Tính_cách": "Kiêu hãnh phô trương, hào phóng nghĩa khí, phong thái lãnh tụ"},
  {"Tên": "Nặc Nặc", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Ma Nữ Tóc Đỏ", "Định_vị": "Trắc tả trinh sát · chi viện nhanh nhẹn", "Võ_hồn_chính": "Ám Hồng Tinh Trần Liên", "Võ_hồn_phụ_tuỳ_chọn": "Luyện Kim La Bàn", "Mô_tả_võ_hồn": "Xích đỏ sẫm nhanh nhẹn phối tinh bàn dự đoán chuẩn xác tâm lý và bước kế tiếp của địch.", "Tính_cách": "Tinh quái lém lỉnh, hoang dã tự do, nội tâm dịu dàng"},
  {"Tên": "Uesugi Erii", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Bạch Vương Duệ Tuyệt Thế", "Định_vị": "Diệt thế chung cực · hạch tâm bạo phá", "Võ_hồn_chính": "Bạch Vương Thánh Lân", "Võ_hồn_phụ_tuỳ_chọn": "Phi Hồng Anh Hoa Kiếm", "Mô_tả_võ_hồn": "Long lân huyết mạch Bạch Vương cộng hưởng vạn tượng, khẽ nói một lời gây chấn kích đáng sợ huỷ được thành trì.", "Tính_cách": "Ngây thơ tĩnh lặng, tin cậy người mình tin, mê trò chơi"},
  {"Tên": "Hạ Di", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Đại Địa Dữ Sơn Chi Vương", "Định_vị": "Sơn nhạc cự long · khống trường trọng lực", "Võ_hồn_chính": "Cự Long Jörmungandr", "Võ_hồn_phụ_tuỳ_chọn": "Sơn Nhạc Quyền Trượng", "Mô_tả_võ_hồn": "Long vương đại địa hoá thân nắm kim loại và trọng lực núi non, phất tay khiến thép ngàn cân gãy gập.", "Tính_cách": "Ranh mãnh ngọt ngào, bụng dạ thông tuệ, nội tâm sâu lắng"},
  {"Tên": "Anjou", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Hiệu Trưởng Cassell", "Định_vị": "Ám sát cực tốc · thích khách quý ông", "Võ_hồn_chính": "Luyện Kim Chiết Đao", "Võ_hồn_phụ_tuỳ_chọn": "Lưu Kim Hoài Biểu", "Mô_tả_võ_hồn": "Chiết đao tuỳ thân nhẹ nhàng chí mạng, xoay hoài biểu khiến phản xạ và động tác bản thân nhanh tới mức vạn vật như ngưng.", "Tính_cách": "Quý ông tao nhã, lãnh khốc quả đoán, chấp niệm báo thù cực sâu"},
  {"Tên": "Linh (Zero)", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Nữ Vương Băng Sương", "Định_vị": "Băng tinh trường thương · thích khách chính xác", "Võ_hồn_chính": "Sương Kính Băng Tinh", "Võ_hồn_phụ_tuỳ_chọn": "Lẫm Đông Trường Thương", "Mô_tả_võ_hồn": "Mặt kính hàn băng trắng nhợt phản xạ quang ảnh và năng lượng, băng thương đâm ra không tiếng động mà tất sát.", "Tính_cách": "Thanh lãnh ít nói, trung thành canh giữ, như búp bê tinh xảo"},
  {"Tên": "Minamoto Chisei", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Gia Chủ Xà Kỳ Bát Gia", "Định_vị": "Song danh đao · khống trường trọng áp", "Võ_hồn_chính": "Kumokiri", "Võ_hồn_phụ_tuỳ_chọn": "Dojikiri Yasutsuna", "Mô_tả_võ_hồn": "Song kiếm danh đao trấn áp ác quỷ, thêm lĩnh vực trọng lực vạn cân khiến đối thủ khó bước nửa bước.", "Tính_cách": "Trầm ổn nhẫn nhịn, mơ tự do đi bán kem chống nắng"},
  {"Tên": "Finger", "Xuất_xứ": "Long Tộc", "Danh_hiệu": "Kẻ Trảm Long Viêm", "Định_vị": "Hắc long phá thành · thâm tàng bất lộ", "Võ_hồn_chính": "Thương Viêm Hắc Long", "Võ_hồn_phụ_tuỳ_chọn": "Phá Thành Trọng Kiếm", "Mô_tả_võ_hồn": "Ngày thường giả ngốc, khi nghiêm túc thì viêm long trắng xanh quấn trọng kiếm lộ thực lực đồ long hàng đầu.", "Tính_cách": "Lôi thôi tấu hài, tham tiền hóng chuyện, thật ra cực đáng tin"},
  {"Tên": "Monkey D. Luffy", "Xuất_xứ": "One Piece", "Danh_hiệu": "Thần Mặt Trời Nika", "Định_vị": "Thần thể cao su · cường công toàn năng", "Võ_hồn_chính": "Nika Thánh Thể", "Võ_hồn_phụ_tuỳ_chọn": "Tượng Giao Linh Viên", "Mô_tả_võ_hồn": "Thân thần mặt trời tự do co giãn bật nảy, trong tiếng cười biến tưởng tượng thành chiến lực cuồn cuộn.", "Tính_cách": "Nhiệt huyết thuần tuý, mê phiêu lưu, hết lòng che bạn"},
  {"Tên": "Roronoa Zoro", "Xuất_xứ": "One Piece", "Danh_hiệu": "Kiếm Hào Tam Đao", "Định_vị": "Quỷ khí tam đao · cường công cực hạn", "Võ_hồn_chính": "Sandai Kitetsu", "Võ_hồn_phụ_tuỳ_chọn": "Hắc Đao Enma", "Mô_tả_võ_hồn": "Yêu đao Kitetsu cùng Enma hợp bích, kiếm khí bá đạo xẻ đất chém biển, càng đánh chiến ý càng cao.", "Tính_cách": "Cứng cỏi mù đường, trọng lời hứa trung thành, khổ luyện không ngừng"},
  {"Tên": "Sanji", "Xuất_xứ": "One Piece", "Danh_hiệu": "Đầu Bếp Hắc Cước", "Định_vị": "Thương diễm chiến giáp · mẫn công cực tốc", "Võ_hồn_chính": "Sí Viêm Ma Cước", "Võ_hồn_phụ_tuỳ_chọn": "Chiến Giáp Germa", "Mô_tả_võ_hồn": "Hai chân rực ma hoả xanh trắng nhiệt độ cao đạp không liên cước, tài bếp và tốc độ đều tới hoá cảnh.", "Tính_cách": "Lịch thiệp mê cái đẹp, không bao giờ đá phụ nữ, thiên tài nấu nướng"},
  {"Tên": "Nami", "Xuất_xứ": "One Piece", "Danh_hiệu": "Hoa Tiêu Khí Tượng", "Định_vị": "Lôi vân thiên hậu · pháp sư quần thể", "Võ_hồn_chính": "Gậy Thời Tiết Ma Pháp", "Võ_hồn_phụ_tuỳ_chọn": "Lôi Vân Zeus", "Mô_tả_võ_hồn": "Thao túng luồng khí nóng lạnh gọi cuồng phong bạo vũ, lôi vân Zeus đã thuần phục giáng thiên lôi tuyệt thế.", "Tính_cách": "Khôn khéo mê tiền, trực giác hàng hải thiên bẩm, trọng tình nghĩa"},
  {"Tên": "Boa Hancock", "Xuất_xứ": "One Piece", "Danh_hiệu": "Nữ Đế Cửu Xà", "Định_vị": "Mị đồng hoá đá · cường công bá vương", "Võ_hồn_chính": "Cửu Xà Thạch Hoá Nhãn", "Võ_hồn_phụ_tuỳ_chọn": "Kim Xà Salome", "Mô_tả_võ_hồn": "Đồng lực mê hoặc tuyệt thế khiến vạn vật hoá đá, thêm kim xà khổng lồ hộ vệ và cước pháp cường hãn.", "Tính_cách": "Nữ vương cao ngạo, chỉ mềm mỏng với người mình công nhận"},
  {"Tên": "Portgas D. Ace", "Xuất_xứ": "One Piece", "Danh_hiệu": "Hoả Quyền", "Định_vị": "Liệt diễm nguyên tố · cường công diện rộng", "Võ_hồn_chính": "Mera Mera Thánh Hoả", "Võ_hồn_phụ_tuỳ_chọn": "Viêm Đế Hoả Điểu", "Mô_tả_võ_hồn": "Thân thể hoá thánh hoả hừng hực miễn nhiễm trảm kích vật lý thường, hoả điểu liệt diễm quét ngang ngàn quân.", "Tính_cách": "Hào sảng dịu dàng, lễ phép trọng tình, bảo vệ em trai"},
  {"Tên": "Trafalgar Law", "Xuất_xứ": "One Piece", "Danh_hiệu": "Bác Sĩ Tử Thần", "Định_vị": "Yêu đao không gian · khống chế chiến thuật", "Võ_hồn_chính": "Yêu Đao Kikoku", "Võ_hồn_phụ_tuỳ_chọn": "Thủ Thuật Không Gian Cầu", "Mô_tả_võ_hồn": "Mở không gian cầu lam nhạt tuỳ ý hoán đổi vị trí vạn vật, thêm y thuật ngoại khoa tinh thâm.", "Tính_cách": "Bình tĩnh thâm hiểm, ghét bánh mì, ngoài lạnh trong nóng"},
  {"Tên": "Shanks", "Xuất_xứ": "One Piece", "Danh_hiệu": "Tứ Hoàng Tóc Đỏ", "Định_vị": "Bá vương thánh kiếm · cường công uy áp", "Võ_hồn_chính": "Tây Dương Kiếm Gryphon", "Võ_hồn_phụ_tuỳ_chọn": "Bá Vương Hồng Sư", "Mô_tả_võ_hồn": "Danh kiếm Gryphon mang uy chấn vương giả vô song vung chém, một ánh mắt khiến địch quân yếu ngất lịm.", "Tính_cách": "Tiêu sái hào sảng, lòng dạ rộng mở, lo cho đại cục"},
  {"Tên": "Edward Newgate", "Xuất_xứ": "One Piece", "Danh_hiệu": "Râu Trắng", "Định_vị": "Thế đao chấn thế · cường công huỷ thiên", "Võ_hồn_chính": "Thế Đao Murakumogiri", "Võ_hồn_phụ_tuỳ_chọn": "Chấn Thế Cự Kình", "Mô_tả_võ_hồn": "Đại khoái đao Murakumogiri dẫn động sức mạnh chấn rung không khí và sóng thần, đỉnh trần chiến lực chính diện.", "Tính_cách": "Hào sảng nhân từ, coi thuyền viên như con ruột"},
  {"Tên": "Dracule Mihawk", "Xuất_xứ": "One Piece", "Danh_hiệu": "Kiếm Hào Mắt Diều Hâu", "Định_vị": "Kiếm thánh hắc đao · cực công đơn thể", "Võ_hồn_chính": "Hắc Đao Yoru", "Võ_hồn_phụ_tuỳ_chọn": "Thương Khung Cô Ưng", "Mô_tả_võ_hồn": "Hắc đao mạnh nhất thế giới cùng ưng nhãn sắc bén nhìn thấu mọi thế công, chém thường cũng bổ đôi băng sơn.", "Tính_cách": "Cô cao tao nhã, trầm ổn kiềm chế, quý trọng hậu bối"},
  {"Tên": "Diệp Phàm", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Diệp Thiên Đế", "Định_vị": "Hoàng kim thánh thể · bá đạo vô địch", "Võ_hồn_chính": "Hoang Cổ Thánh Thể", "Võ_hồn_phụ_tuỳ_chọn": "Vạn Vật Mẫu Khí Đỉnh", "Mô_tả_võ_hồn": "Thánh huyết vàng kim sôi trào nhục thân thành thánh, cổ đỉnh huyền hoàng mẫu khí rủ thần lực vạn quân trấn bát hoang.", "Tính_cách": "Quả quyết thâm trầm, trọng tình giữ lời, nghịch phạt trong tuyệt cảnh"},
  {"Tên": "Ngoan Nhân Đại Đế", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Thôn Thiên Nữ Đế", "Định_vị": "Thôn phệ vạn đạo · khống chế tuyệt thế", "Võ_hồn_chính": "Thôn Thiên Ma Quán", "Võ_hồn_phụ_tuỳ_chọn": "Phi Tiên Thanh Liên", "Mô_tả_võ_hồn": "Ma quán tàn phá nuốt nhả bản nguyên đại đạo, thanh liên nở rộ chém đứt mọi sinh cơ của túc địch.", "Tính_cách": "Thanh lãnh tuyệt trần, chấp niệm kinh thiên, độc đoán vạn cổ"},
  {"Tên": "Vô Thuỷ Đại Đế", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Tiên Lộ Tận Đầu", "Định_vị": "Hỗn độn cổ chung · áp chế tuyệt đối", "Võ_hồn_chính": "Vô Thuỷ Cổ Chung", "Võ_hồn_phụ_tuỳ_chọn": "Tiên Thiên Thánh Thể Đạo Thai", "Mô_tả_võ_hồn": "Chuông lớn cổ phác vang một tiếng chấn nát thời không, thân tiên thiên thánh đạo tự nhiên thân hoà mọi đại đạo pháp tắc.", "Tính_cách": "Bá đạo cô cao, tịch mịch thủ quan, quay lưng với chúng sinh"},
  {"Tên": "Bàng Bác", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Huyết Mạch Yêu Đế", "Định_vị": "Thanh liên chiến kích · cường công hào sảng", "Võ_hồn_chính": "Yêu Đế Thanh Liên", "Võ_hồn_phụ_tuỳ_chọn": "Hoàng Kim Chiến Kích", "Mô_tả_võ_hồn": "Huyết mạch thanh liên yêu đế thái cổ thức tỉnh, vung đại kích hoàng kim khí nuốt sơn hà, hung hãn không sợ.", "Tính_cách": "Hào sảng nghĩa khí, chân tình, sống chết có nhau"},
  {"Tên": "Cơ Tử Nguyệt", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Thái Âm Thần Nữ", "Định_vị": "Tử nguyệt linh thể · mẫn công phụ trợ", "Võ_hồn_chính": "Nguyên Linh Thánh Thể", "Võ_hồn_phụ_tuỳ_chọn": "Tử Nguyệt Bảo Luân", "Mô_tả_võ_hồn": "Nguyên linh thể phách viên nhuận bồi bổ sinh cơ cả đội, thần luân tử nguyệt phản chiếu hàn mang trăng sáng phá địch.", "Tính_cách": "Lanh lợi tinh nghịch, răng khểnh đáng yêu, thâm tình kiên cường"},
  {"Tên": "Hắc Hoàng", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Cẩu Hoàng Vô Lương", "Định_vị": "Khuyển hoàng trận văn · khống trường gài bẫy", "Võ_hồn_chính": "Hỗn Độn Hắc Khuyển", "Võ_hồn_phụ_tuỳ_chọn": "Trấn Vực Thần Bi", "Mô_tả_võ_hồn": "Đại hắc cẩu dị chủng vạm vỡ giỏi bày trận đánh lén, bia đá trấn vực chuyên đập sau gáy cường giả.", "Tính_cách": "Miệng độc ham cướp bảo, lúc then chốt tuyệt không làm hỏng việc"},
  {"Tên": "Đoạn Đức", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Quật Mộ Thiên Tôn", "Định_vị": "Phá oản thôn bảo · phụ trợ quỷ đạo", "Võ_hồn_chính": "Thôn Thiên Phá Oản", "Võ_hồn_phụ_tuỳ_chọn": "Luân Hồi Ấn Bàn", "Mô_tả_võ_hồn": "Bát gốm trông sứt mẻ nuốt được vạn ngàn bí bảo thế công, luân hồi bàn còn giấu nội tình nhiều đời.", "Tính_cách": "Vô lương tham tiền, khéo léo tinh ranh, thực lực sâu không lường"},
  {"Tên": "Thanh Đế", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Vạn Cổ Thanh Liên", "Định_vị": "Hỗn độn thanh liên · sinh cơ cực tận", "Võ_hồn_chính": "Hỗn Độn Thanh Liên", "Võ_hồn_phụ_tuỳ_chọn": "Yêu Đế Thánh Kiếm", "Mô_tả_võ_hồn": "Thanh liên ba mươi sáu phẩm bén rễ trong hỗn độn hoá kiếm trấn thế, chữa lành và sát phạt cùng ở tuyệt đỉnh.", "Tính_cách": "Cao nhã siêu thoát, chí mở tiên vực, uy nghiêm"},
  {"Tên": "Hư Không Đại Đế", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Chiến Tử Bất Thoái", "Định_vị": "Cổ kính không gian · tử chiến tuyệt cảnh", "Võ_hồn_chính": "Hư Không Cổ Kính", "Võ_hồn_phụ_tuỳ_chọn": "Hoang Cổ Không Gian Giáp", "Mô_tả_võ_hồn": "Cổ kính trắng bạc nắm không gian xuyên thoa và trục xuất, cả đời chinh chiến cấm khu chưa từng lùi nửa bước.", "Tính_cách": "Bi tráng cương liệt, đại ái vô tư, đội trời đạp đất"},
  {"Tên": "Cái Cửu U", "Xuất_xứ": "Già Thiên", "Danh_hiệu": "Đại Hiền Nhân Tộc", "Định_vị": "Thần cầm hoàng minh · phụ công tuyệt đại", "Võ_hồn_chính": "Độ Kiếp Thần Cầm", "Võ_hồn_phụ_tuỳ_chọn": "Bất Tử Thần Hoàng", "Mô_tả_võ_hồn": "Cổ cầm khẽ gảy tiếng phượng rung cửu thiên, vừa có diệu dụng cải tử hoàn sinh vừa âm sát được chí tôn.", "Tính_cách": "Khiêm hoà nho nhã, đại nghĩa lẫm liệt, che chở nhân tộc"},
  {"Tên": "Thạch Hạo", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Hoang Thiên Đế", "Định_vị": "Chí tôn cốt dực · cường công bá thể", "Võ_hồn_chính": "Chí Tôn Cốt", "Võ_hồn_phụ_tuỳ_chọn": "Thái Cổ Côn Bằng", "Mô_tả_võ_hồn": "Thần cốt chí tôn trước ngực thai nghén lôi đế bảo quang, song dực côn bằng ban cực tốc và bá lực thân thể.", "Tính_cách": "Khí phách thiếu niên, bao che ham ăn, quét ngang vạn địch"},
  {"Tên": "Liễu Thần", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Tổ Tế Linh", "Định_vị": "Thông thiên tiên liễu · chúa tể toàn vực", "Võ_hồn_chính": "Thông Thiên Liễu Thụ", "Võ_hồn_phụ_tuỳ_chọn": "Tiên Vực Lôi Chi", "Mô_tả_võ_hồn": "Gốc tàn cháy đen đâm chồi thành tiên liễu xanh biếc vạn cổ, cành xuyên thủng chư thiên mà sinh cơ vô cùng.", "Tính_cách": "Phong hoa tuyệt đại, ung dung thông tuệ, tận tâm hộ đạo"},
  {"Tên": "Hoả Linh Nhi", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Hoả Tang Nữ Hoàng", "Định_vị": "Chu Tước thánh hoả · cường công chân tình", "Võ_hồn_chính": "Chu Tước Thánh Hoả", "Võ_hồn_phụ_tuỳ_chọn": "Hoả Tang Thần Thụ", "Mô_tả_võ_hồn": "Thánh viêm Chu Tước hoàng thất Hoả Quốc rực cháy cao quý, hoa hoả tang rơi rụng đốt sạch u ám thế gian.", "Tính_cách": "Tươi sáng linh động, dám yêu dám hận, chờ đợi ngàn năm"},
  {"Tên": "Thanh Y", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Nguyệt Thiền Tiên Điện", "Định_vị": "Thanh nguyệt hàn diễm · pháp công thanh lãnh", "Võ_hồn_chính": "Thanh Nguyệt Hàn Diễm", "Võ_hồn_phụ_tuỳ_chọn": "Ngọc Tịnh Bình", "Mô_tả_võ_hồn": "Thánh hoả thanh nguyệt lạnh lẽo đóng băng kinh mạch đối thủ, ngọc tịnh bình trắng tuyết thu yêu trấn ma và trữ linh tuyền.", "Tính_cách": "Thanh lệ thoát tục, ngoài lạnh trong nhu, thông tuệ độc lập"},
  {"Tên": "Vân Hi", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Thánh Nữ Thiên Thần Tộc", "Định_vị": "Thần hoàng tử cung · phụ công tầm xa", "Võ_hồn_chính": "Tử Kim Thần Hoàng", "Võ_hồn_phụ_tuỳ_chọn": "Tử Vân Chiến Cung", "Mô_tả_võ_hồn": "Vũ dực thần hoàng tử kim lưu quang rực rỡ, tên từ thần cung trong tay xuyên thấu mây trời, sắc không thể cản.", "Tính_cách": "Ôn uyển nhu thuận, lương thiện kiên trinh, khí chất cao nhã"},
  {"Tên": "Thạch Nghị", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Người Mang Trùng Đồng Bẩm Sinh", "Định_vị": "Trùng đồng phá vọng · cường công tuyệt thế", "Võ_hồn_chính": "Trùng Đồng", "Võ_hồn_phụ_tuỳ_chọn": "Kỳ Lân Bảo Ấn", "Mô_tả_võ_hồn": "Trùng đồng thượng cổ một ánh nhìn khiến thời không ngưng trệ, vạn vật tan rã, thiên tư tung hoành vô song.", "Tính_cách": "Cao ngạo lạnh lùng, tâm chí như sắt, cuối cùng buông bỏ tỉnh ngộ"},
  {"Tên": "Tào Vũ Sinh", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Đạo Sĩ Mập", "Định_vị": "Kim đỉnh độ kiếp · trận pháp phòng ngự", "Võ_hồn_chính": "Độ Kiếp Kim Đỉnh", "Võ_hồn_phụ_tuỳ_chọn": "Cửu U Huyền Quy", "Mô_tả_võ_hồn": "Kim đỉnh huyền ảo và mai lão quy phòng ngự kinh thế, tinh thông khắc hoạ hộ thân phù trận, giữ mạng vô song.", "Tính_cách": "Khôi hài tấu hề, trọng tình nghĩa, tiềm chất kinh thiên"},
  {"Tên": "Thập Quan Vương", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Thiên Tử Mười Vương Miện", "Định_vị": "Chân long thế giới · cường công vương đạo", "Võ_hồn_chính": "Thế Giới Thụ Ấu Miêu", "Võ_hồn_phụ_tuỳ_chọn": "Chân Long Giác Ấn", "Mô_tả_võ_hồn": "Mầm Thế Giới Thụ chống đỡ thanh khung dày nặng, phối thần lực chân long khiến thiên kiêu cùng thế hệ nhìn mà sợ.", "Tính_cách": "Bá khí tự tin, quang minh lỗi lạc, thiên kiêu cô cao"},
  {"Tên": "Trích Tiên", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Thanh Y Tuyệt Đại", "Định_vị": "Luân hồi tiên kiếm · cường công xuất trần", "Võ_hồn_chính": "Lục Đạo Luân Hồi Bàn", "Võ_hồn_phụ_tuỳ_chọn": "Tiên Kiếm Thanh Sương", "Mô_tả_võ_hồn": "Áo xanh thổi sáo đạp ca mà đi, cổ bàn luân hồi trấn áp hồn phách, thần kiếm Thanh Sương phong hoa vô song.", "Tính_cách": "Tiêu sái phiêu dật, ngạo thị cổ kim, tử chiến tiên vực"},
  {"Tên": "Ma Nữ", "Xuất_xứ": "Hoàn Mỹ Thế Giới", "Danh_hiệu": "Thánh Nữ Tiệt Thiên", "Định_vị": "Ma địch hắc hồ · quỷ công mê hoặc", "Võ_hồn_chính": "Tiệt Thiên Ma Địch", "Võ_hồn_phụ_tuỳ_chọn": "Cửu Vĩ Hắc Hồ", "Mô_tả_võ_hồn": "Ma địch bạch ngọc tiếng vang mê hoặc tâm trí, ảo ảnh cửu vĩ yêu hồ xuất một vô thường, chuyên đánh sơ hở.", "Tính_cách": "Yêu kiều thông tuệ, ranh mãnh tinh nghịch, giỏi tính toán"},
  {"Tên": "Gojo Satoru", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Chú Thuật Sư Mạnh Nhất", "Định_vị": "Lục Nhãn tinh hạch · áp chế không gian", "Võ_hồn_chính": "Lục Nhãn", "Võ_hồn_phụ_tuỳ_chọn": "Hư Không Tinh Hạch", "Mô_tả_võ_hồn": "Lục Nhãn thương lam ép tiêu hao hồn lực xuống gần bằng không, hư không tinh hạch dựng bức tường không gian tuyệt đối.", "Tính_cách": "Cuồng phóng không gò bó, tự tin thong dong, bao che học trò"},
  {"Tên": "Itadori Yuji", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Vật Chứa Của Sukuna", "Định_vị": "Thể phách cực đạo · mãnh công cận chiến", "Võ_hồn_chính": "Cực Đạo Thể Phách", "Võ_hồn_phụ_tuỳ_chọn": "Xích Huyết Ma Quyền", "Mô_tả_võ_hồn": "Thể phách nền tảng sánh với quái vật phi nhân, song quyền sát khí đen đỏ ngưng tụ xung kích bạo kích khủng khiếp.", "Tính_cách": "Tươi sáng lương thiện, quan tâm đồng đội, ý chí như thép"},
  {"Tên": "Fushiguro Megumi", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Truyền Nhân Thập Ảnh", "Định_vị": "Thức thần quần lang · triệu hoán chiến thuật", "Võ_hồn_chính": "Chiến Linh Mahoraga", "Võ_hồn_phụ_tuỳ_chọn": "Ngọc Khuyển Song Lang", "Mô_tả_võ_hồn": "Từ bóng tối gọi ngọc khuyển đen trắng và chiến linh bát ác kiếm trợ chiến, kiêm năng lực thích nghi cao tốc.", "Tính_cách": "Bình tĩnh kín đáo, ngoài lạnh trong nóng, trân trọng người thiện"},
  {"Tên": "Okkotsu Yuta", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Chiến Thần Thuần Ái", "Định_vị": "Oán linh đặc cấp · sao chép toàn năng", "Võ_hồn_chính": "Oán Linh Đặc Cấp Rika", "Võ_hồn_phụ_tuỳ_chọn": "Trường Đao Orimoto", "Mô_tả_võ_hồn": "Tình yêu sâu đậm hoá chiến linh đặc cấp khổng lồ che chở bốn phía, trường đao ngưng tụ chú hồn lực vô tận mà chém.", "Tính_cách": "Dịu dàng khiêm tốn, thường ngày hơi rụt rè, bao che cực dữ"},
  {"Tên": "Ryomen Sukuna", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Vua Nguyền Hồn", "Định_vị": "Ma khu bốn tay · trảm thiết bá đạo", "Võ_hồn_chính": "Tứ Tý Ma Khu", "Võ_hồn_phụ_tuỳ_chọn": "Táo Hoả Ma Lô", "Mô_tả_võ_hồn": "Ma khu hai mặt bốn tay uy áp tuyệt thế, trảm thiết vô hình và ma diễm trắng rực đều khiến người khiếp đảm.", "Tính_cách": "Cực độ cuồng ngạo, duy ngã độc tôn, sống theo bản năng"},
  {"Tên": "Fushiguro Toji", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Bạo Quân Thiên Dữ", "Định_vị": "Thiên nghịch tuyệt ma · thích khách cực hạn", "Võ_hồn_chính": "Thiên Nghịch Mâu", "Võ_hồn_phụ_tuỳ_chọn": "Tam Tiết Côn Du Vân", "Mô_tả_võ_hồn": "Chú cụ đặc cấp Thiên Nghịch Mâu cưỡng chế phá trừ mọi hộ thuẫn kết giới, cận thân vật lộn như quỷ thần.", "Tính_cách": "Lãnh khốc uể oải, mê cờ bạc, thật ra giấu tình cha sâu nặng"},
  {"Tên": "Geto Suguru", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Chú Linh Thao Sứ", "Định_vị": "Bách quỷ dạ hành · triệu hoán khống trường", "Võ_hồn_chính": "Hồng Long Linh Thú", "Võ_hồn_phụ_tuỳ_chọn": "Trường Côn Du Vân", "Mô_tả_võ_hồn": "Gọi hồng long trắng nhợt cực cứng trấn giữ chiến trường, bản thân cận chiến côn pháp cũng sắc bén phi phàm.", "Tính_cách": "Ôn hoà tao nhã, tư tưởng cực đoan nhưng rất tốt với đồng bạn"},
  {"Tên": "Nanami Kento", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Thuật Sư Công Sở", "Định_vị": "Trảm kích chính xác · cường công vững vàng", "Võ_hồn_chính": "Độn Nhận Triền Bố Đao", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Đao cùn quấn kín vải chú phù phối nhãn lực tinh diệu, chuyên tìm điểm yếu chia tỉ lệ bảy ba của mục tiêu mà giáng đòn nặng.", "Tính_cách": "Thực tế kiềm chế, ghét tăng ca, người lớn chín chắn đáng tin"},
  {"Tên": "Kugisaki Nobara", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Vu Nữ Búa Sắt", "Định_vị": "Chú nguyền cộng hưởng · khống sát tầm trung", "Võ_hồn_chính": "Búa Sắt Hình Nhân Rơm", "Võ_hồn_phụ_tuỳ_chọn": "Chú Văn Trường Đinh", "Mô_tả_võ_hồn": "Búa sắt đánh bay trường đinh đặc chế ghim giết mục tiêu từ xa, còn qua tàn tích chấn ngược linh hồn địch.", "Tính_cách": "Thẳng thắn đanh đá, mê mua sắm, nội tâm hiên ngang kiên định"},
  {"Tên": "Todo Aoi", "Xuất_xứ": "Jujutsu Kaisen", "Danh_hiệu": "Gã Cứng Quái Lực", "Định_vị": "Trọng quyền cương liệt · hoán vị phụ trợ", "Võ_hồn_chính": "Cương Liệt Kim Cang Thể", "Võ_hồn_phụ_tuỳ_chọn": "Chiến Cổ Thủ Hoàn", "Mô_tả_võ_hồn": "Thể phách cơ bắp như tường đồng vách sắt, vỗ tay chấn động thủ hoàn tức thì hoán vị đột kích giữa loạn chiến.", "Tính_cách": "Hào sảng khoa trương, nghĩa khí ngất trời, mê mẩn thần tượng"},
  {"Tên": "Kujo Jotaro", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Tinh Trần Đấu Sĩ", "Định_vị": "Bạch kim chiến linh · trọng quyền cực tốc", "Võ_hồn_chính": "Star Platinum", "Võ_hồn_phụ_tuỳ_chọn": "Thương Khung Tinh Liên", "Mô_tả_võ_hồn": "Chiến linh cận chiến chuẩn xác như gương, nhanh tuyệt trần hoàn, sức bùng nổ trọng quyền và nhãn lực đứng đầu một thời.", "Tính_cách": "Trầm ổn lạnh lùng, ngoài lạnh trong nóng, gặp chuyện tuyệt đối bình tĩnh"},
  {"Tên": "Giorno Giovanna", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Cơn Gió Vàng", "Định_vị": "Sinh mệnh sáng tạo · phụ trợ toàn năng", "Võ_hồn_chính": "Gold Experience", "Võ_hồn_phụ_tuỳ_chọn": "Sinh Mệnh Kim Thụ", "Mô_tả_võ_hồn": "Ban sinh mệnh lực dồi dào cho vật vô cơ hoá động thực vật đột kích, cũng chữa lành thân thể bị thương cực nhanh.", "Tính_cách": "Bình tĩnh tao nhã, ôm giấc mơ vàng, quả đoán tàn nhẫn khi cần"},
  {"Tên": "Dio Brando", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Chúa Cứu Thế Của Kẻ Ác", "Định_vị": "Hoàng kim chiến thần · áp chế huyết mạch", "Võ_hồn_chính": "The World", "Võ_hồn_phụ_tuỳ_chọn": "Huyết Mạch Ma Cà Rồng", "Mô_tả_võ_hồn": "Chiến thần giáp vàng cận chiến phá hoại khủng khiếp, phối huyết mạch bất tử lạnh băng hút sinh cơ, áp bức cực mạnh.", "Tính_cách": "Cực độ cuồng vọng, tao nhã tàn khốc, dã tâm bừng bừng"},
  {"Tên": "Joseph Joestar", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Lão Già Ẩn Giả", "Định_vị": "Kinh cức trí mưu · khống chế chiến thuật", "Võ_hồn_chính": "Hermit Purple", "Võ_hồn_phụ_tuỳ_chọn": "Cương Cầu Clacker", "Mô_tả_võ_hồn": "Dây gai tử điện vừa trinh sát niệm tả từ xa vừa trói đối thủ và đu nhảy cao tốc.", "Tính_cách": "Lanh lợi ranh mãnh, hóm hỉnh, luôn hoá nguy thành an"},
  {"Tên": "Higashikata Josuke", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Kim Cương Điên Cuồng", "Định_vị": "Chiến linh tu phục · hạch tâm cận chiến", "Võ_hồn_chính": "Crazy Diamond", "Võ_hồn_phụ_tuỳ_chọn": "Tu Phục Tinh Thuẫn", "Mô_tả_võ_hồn": "Chiến linh hồng lam quyền lực kinh người, chạm vào là mọi vật vỡ nát và trọng thương khôi phục tức thì.", "Tính_cách": "Dịu dàng nghĩa khí, kỵ nhất bị chê kiểu tóc"},
  {"Tên": "Kujo Jolyne", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Biển Đá", "Định_vị": "Nhân ngẫu tơ chỉ · toàn năng nhanh nhẹn", "Võ_hồn_chính": "Stone Free", "Võ_hồn_phụ_tuỳ_chọn": "Tù Đồ Tinh Truỵ", "Mô_tả_võ_hồn": "Thân thể hoá thành tơ lam dẻo dai vô cùng, đan lưới trói địch, nghe lén và trọng quyền truy kích.", "Tính_cách": "Kiên cường đanh đá, trọng tình hiếu thuận, trăm lần không gục"},
  {"Tên": "Kakyoin Noriaki", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Pháp Hoàng Lục Sắc", "Định_vị": "Xúc tu phỉ thuý · tầm xa chính xác", "Võ_hồn_chính": "Hierophant Green", "Võ_hồn_phụ_tuỳ_chọn": "Phỉ Thuý Linh Xà", "Mô_tả_võ_hồn": "Nhân ngẫu phỉ thuý thon dài tách thành tơ cảm ứng kết giới, từ xa bắn màn đạn lục bảo thạch dày đặc.", "Tính_cách": "Lễ phép bình tĩnh, cô cao thông tuệ, quý tình bạn chân thành"},
  {"Tên": "Polnareff", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Chiến Xa Bạc", "Định_vị": "Tây dương kiếm cực tốc · kiếm sĩ mẫn công", "Võ_hồn_chính": "Silver Chariot", "Võ_hồn_phụ_tuỳ_chọn": "Kỵ Sĩ Ngân Giáp", "Mô_tả_võ_hồn": "Chiến linh kiếm khách giáp bạc cực tốc, đâm nhanh thành tàn ảnh, cởi giáp thì tốc độ lên thêm một bậc.", "Tính_cách": "Tinh thần kỵ sĩ, nhiệt tâm thẳng thắn, trọng tình trọng nghĩa"},
  {"Tên": "Bruno Bucciarati", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Đội Trưởng Nhiệt Tình", "Định_vị": "Quyền sáo khoá kéo · đột kích khống trường", "Võ_hồn_chính": "Sticky Fingers", "Võ_hồn_phụ_tuỳ_chọn": "Không Gian Lạp Liên Luân", "Mô_tả_võ_hồn": "Chỗ trọng quyền đánh trúng sinh ra khoá kéo không gian đóng mở để xuyên thoa hoặc tháo phòng ngự, chiến thuật cực mạnh.", "Tính_cách": "Lương thiện chính trực, đầy khí chất lãnh đạo, quyết đoán tàn nhẫn khi cần"},
  {"Tên": "Kira Yoshikage", "Xuất_xứ": "JoJo's Bizarre Adventure", "Danh_hiệu": "Nhân Viên Trầm Lặng", "Định_vị": "Miêu linh bạo phá · ám sát ẩn nấp", "Võ_hồn_chính": "Killer Queen", "Võ_hồn_phụ_tuỳ_chọn": "Xuyên Tâm Chiến Xa", "Mô_tả_võ_hồn": "Chiến linh tai mèo tao nhã chạm vật là hoá bom điều khiển được, thêm tiểu chiến xa truy tung cực cứng.", "Tính_cách": "Theo đuổi cuộc sống yên bình tột độ, cầu toàn và lãnh khốc"},
  {"Tên": "Frieren", "Xuất_xứ": "Frieren", "Danh_hiệu": "Đại Pháp Sư Tiễn Đưa", "Định_vị": "Ma đạo ngàn năm · pháp sư toàn năng", "Võ_hồn_chính": "Thiên Niên Ma Đạo Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Tinh Huy Thánh Thư", "Mô_tả_võ_hồn": "Ma trượng trăng khuyết cổ phác chứa ma lực mênh mông tích tụ ngàn năm, còn sưu tầm được bí pháp kỳ thú thiên hạ.", "Tính_cách": "Lười biếng ham ngủ, trường thọ đạm bạc, lòng nhớ bạn cũ"},
  {"Tên": "Fern", "Xuất_xứ": "Frieren", "Danh_hiệu": "Pháp Sư Thiên Tài Hạng Nhất", "Định_vị": "Pháo đài cực tốc · liên phát chính xác", "Võ_hồn_chính": "Tử Đằng Mộc Pháp Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Hồ Điệp Phát Trâm", "Mô_tả_võ_hồn": "Pháp trượng tử đằng tao nhã thi pháp cực nhanh và che ma lực dao động, quang thỉ xuyên thấu liên phát không ai cản nổi.", "Tính_cách": "Chín chắn vững vàng, chăm sóc sư phụ, mê đồ ngọt, hay phồng má"},
  {"Tên": "Stark", "Xuất_xứ": "Frieren", "Danh_hiệu": "Kẻ Săn Hồng Kính Long", "Định_vị": "Cự phủ hai lưỡi · tiền bài trọng trang", "Võ_hồn_chính": "Cự Hình Song Nhận Chiến Phủ", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Chiến phủ nặng nề bổ núi nứt đá, thể phách ngoan cường trời sinh đỡ cứng long tức mà đứng vững không ngã.", "Tính_cách": "Nhút nhát tự ti, lúc then chốt dũng mãnh vô cùng"},
  {"Tên": "Himmel", "Xuất_xứ": "Frieren", "Danh_hiệu": "Dũng Giả Hoàng Kim Hương", "Định_vị": "Thánh kiếm dũng giả · mẫn công vương đạo", "Võ_hồn_chính": "Dũng Giả Thánh Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Thương Nguyệt Hoa Quan", "Mô_tả_võ_hồn": "Kiếm dũng giả rực rỡ mau lẹ vô song, hoa quan thương nguyệt tượng trưng nguyện lực chúng sinh soi sáng thời đại tối tăm.", "Tính_cách": "Tự luyến dịu dàng, lương thiện chính trực, nhớ đồng đội cả đời"},
  {"Tên": "Eisen", "Xuất_xứ": "Frieren", "Danh_hiệu": "Người Lùn Thiết Bích", "Định_vị": "Chiến phủ người lùn · tiền bài bất hoại", "Võ_hồn_chính": "Ải Nhân Song Chiến Phủ", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Chiến sĩ thiết bích tuyệt đối, kịch độc khó xâm, rơi vực không thương, song phủ khai sơn phách hải uy thế kinh người.", "Tính_cách": "Trầm ổn ít lời, khiêm tốn đáng tin, thỉnh thoảng đùa lạnh"},
  {"Tên": "Serie", "Xuất_xứ": "Frieren", "Danh_hiệu": "Thuỷ Tổ Ma Pháp Đại Lục", "Định_vị": "Cội nguồn ma đạo · áp chế toàn năng", "Võ_hồn_chính": "Sáng Thuỷ Ma Đạo Thụ", "Võ_hồn_phụ_tuỳ_chọn": "Kim Đồng Thần Trượng", "Mô_tả_võ_hồn": "Bản nguyên cự mộc ma đạo trải vạn năm tháng, trực giác và ma lực thâm hậu như thần minh.", "Tính_cách": "Cao ngạo kén chọn, khẩu xà tâm phật, khắc ghi từng đồ đệ"},
  {"Tên": "Flamme", "Xuất_xứ": "Frieren", "Danh_hiệu": "Tổ Của Ma Pháp Nhân Loại", "Định_vị": "Biển hoa liệt diễm · đại ma đạo sư", "Võ_hồn_chính": "Liệt Diễm Ma Đạo Thư", "Võ_hồn_phụ_tuỳ_chọn": "Thiên Hoa Ma Trượng", "Mô_tả_võ_hồn": "Ma đạo thư hoả diễm đốt sạch đại quân ma tộc, lại chỉ mê thắp sáng cả biển hoa rực rỡ sau trận chiến.", "Tính_cách": "Ranh mãnh quả cảm, cực kỳ coi trọng việc giấu thực lực"},
  {"Tên": "Rudeus", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Ma Đạo Sĩ Vũng Lầy", "Định_vị": "Pháo đài đa nguyên tố · cường công ma giáp", "Võ_hồn_chính": "Ngạo Mạn Thuỷ Long Vương Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Ma Đạo Trang Giáp", "Mô_tả_võ_hồn": "Ma trượng thuỷ long vương khảm xích ngọc tăng phúc nguyên tố toàn thuộc tính tới cực hạn, còn điều khiển được ma đạo giáp.", "Tính_cách": "Cẩn trọng vững vàng, coi trọng gia đình, biết tự nhìn lại mà trưởng thành"},
  {"Tên": "Roxy", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Ma Đạo Sư Cấp Thuỷ Thánh", "Định_vị": "Pháp trượng thuỷ lôi · pháp sư quần thể", "Võ_hồn_chính": "Trí Tuệ Song Giác Ma Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Thuỷ Tinh Thuỷ Linh", "Mô_tả_võ_hồn": "Ma trượng hai sừng thuỷ tinh lam dẫn bão tố và lôi vân trút xuống chính xác, dịu dàng mà nghiêm cẩn.", "Tính_cách": "Chăm chỉ ôn hoà, hơi ngơ tự nhiên, ân sư được kính trọng"},
  {"Tên": "Sylphiette", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Người Bảo Vệ Tóc Trắng", "Định_vị": "Trị liệu hệ phong · hộ vệ toàn năng", "Võ_hồn_chính": "Tinh Linh Trường Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Thương Phong Chi Dực", "Mô_tả_võ_hồn": "Ma trượng tinh xảo phát tức thì không niệm chú phong nhận cuồng phong và thanh tuyền chữa lành, giỏi hộ vệ sát bên.", "Tính_cách": "Dịu dàng hiền hậu, chung tình một lòng, bao dung vô cùng"},
  {"Tên": "Eris", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Cuồng Kiếm Vương", "Định_vị": "Hoả kiếm cuồng bạo · mẫn công cực hạn", "Võ_hồn_chính": "Phượng Hoàng Chi Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Sí Diễm Hồng Sư", "Mô_tả_võ_hồn": "Danh kiếm long nha đỏ rực toàn thân bùng nổ cực tận, xuất kiếm như cuồng sư vồ mồi lao thẳng về trước.", "Tính_cách": "Kiêu kỳ nóng nảy, cực kỳ thẳng tính, đã thương ai là dốc hết lòng"},
  {"Tên": "Orsted", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Long Thần Thất Đại Liệt Cường", "Định_vị": "Long thần thần khu · chiến thần tuyệt thế", "Võ_hồn_chính": "Long Thần Ma Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Thái Cổ Kim Long", "Mô_tả_võ_hồn": "Long thần thái cổ giáng thế, chỉ bằng thể phách long lân vàng và thần kiếm đã đủ nghiền ép cường giả chư giới.", "Tính_cách": "Vì lời nguyền mà trông uy nghiêm đáng sợ, thật ra mềm lòng tinh tế"},
  {"Tên": "Ghislaine", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Hắc Lang Kiếm Vương", "Định_vị": "Hắc lang ma nhãn · kiếm hào cực tốc", "Võ_hồn_chính": "Hắc Lang Thái Đao", "Võ_hồn_phụ_tuỳ_chọn": "Tật Phong Ma Nhãn", "Mô_tả_võ_hồn": "Thân hắc lang thú tộc cường tráng phối ma nhãn nhìn rõ dòng ma lực, rút đao nhanh như tia chớp đen.", "Tính_cách": "Ngay thẳng ít lời, biết ơn báo ơn, sinh hoạt vụng về"},
  {"Tên": "Ruijerd", "Xuất_xứ": "Mushoku Tensei", "Danh_hiệu": "Tử Thần Superd", "Định_vị": "Tam xoa liệp hồn · chiến sĩ trung thành", "Võ_hồn_chính": "Tam Xoa Liệp Hồn Thương", "Võ_hồn_phụ_tuỳ_chọn": "Ngạch Gian Ma Nhãn", "Mô_tả_võ_hồn": "Trường thương tam xoa kích xương trắng đóng mở rộng lớn, con mắt thứ ba giữa trán thấy rõ động tĩnh trăm dặm.", "Tính_cách": "Cực kỳ cố chấp lương thiện, thề chết bảo vệ trẻ nhỏ"},
  {"Tên": "Tôn Ngộ Không", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Tề Thiên Đại Thánh", "Định_vị": "Thánh hầu kim bổng · cường công vô địch", "Võ_hồn_chính": "Như Ý Kim Cô Bổng", "Võ_hồn_phụ_tuỳ_chọn": "Linh Minh Thạch Hầu", "Mô_tả_võ_hồn": "Thần thiết một vạn ba ngàn năm trăm cân lớn nhỏ tuỳ tâm, linh minh thạch hầu phối hoả nhãn kim tinh chiến thiên đấu địa.", "Tính_cách": "Kiệt ngạo bất tuân, ghét ác như thù, hoả nhãn kim tinh hộ sư"},
  {"Tên": "Dương Tiễn", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Hiển Thánh Chân Quân", "Định_vị": "Tam mục thần thương · chiến thần toàn năng", "Võ_hồn_chính": "Tam Tiêm Lưỡng Nhận Đao", "Võ_hồn_phụ_tuỳ_chọn": "Khiếu Thiên Yêu Khuyển", "Mô_tả_võ_hồn": "Giáp bạc ba mắt nhìn thấu yêu tà biến hoá, thần đao tam tiêm phối Hao Thiên thần khuyển hợp kích gần như không sơ hở.", "Tính_cách": "Thanh lãnh cao ngạo, túc trí đa mưu, trọng tình trọng nghĩa"},
  {"Tên": "Na Tra", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Tam Đàn Hải Hội Đại Thần", "Định_vị": "Hoả thương phong luân · cường công cực tốc", "Võ_hồn_chính": "Hoả Tiêm Thương", "Võ_hồn_phụ_tuỳ_chọn": "Phong Hoả Luân", "Mô_tả_võ_hồn": "Chân đạp song luân phong hoả chớp mắt ngàn dặm, hoả tiêm thương phối Hỗn Thiên Lăng và Càn Khôn Quyển trấn áp quần ma.", "Tính_cách": "Anh khí bừng bừng, ghét ác như thù, ngạo cốt sắt đá"},
  {"Tên": "Trư Bát Giới", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Thiên Bồng Nguyên Soái", "Định_vị": "Trọng khí chín răng · tiền bài thuỷ chiến", "Võ_hồn_chính": "Cửu Xỉ Đinh Ba", "Võ_hồn_phụ_tuỳ_chọn": "Thiên Bồng Cự Thỉ", "Mô_tả_võ_hồn": "Thần binh chín răng Thái Thượng Lão Quân tự đúc nặng vô song, chân thân cự thỉ thuỷ tính cực tốt và chịu đòn giỏi.", "Tính_cách": "Ham ăn lười nhác ưa láu cá, lúc then chốt vẫn đáng tin"},
  {"Tên": "Sa Ngộ Tịnh", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Quyển Liêm Đại Tướng", "Định_vị": "Bảo trượng huyền thuỷ · hộ vệ vững vàng", "Võ_hồn_chính": "Hàng Yêu Bảo Trượng", "Võ_hồn_phụ_tuỳ_chọn": "Lưu Sa Huyền Thuỷ", "Mô_tả_võ_hồn": "Bảo trượng hàng yêu gỗ sa la cung trăng trầm ổn dày nặng, dẫn lưu sa nhược thuỷ vây địch hộ chủ.", "Tính_cách": "Trung hậu thật thà, chịu khó chịu khổ, cột trụ của cả nhóm"},
  {"Tên": "Ngưu Ma Vương", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Bình Thiên Đại Lực Vương", "Định_vị": "Hỗn thiết cự ngưu · cường công man lực", "Võ_hồn_chính": "Hỗn Thiết Côn", "Võ_hồn_phụ_tuỳ_chọn": "Tị Thuỷ Kim Tinh Thú", "Mô_tả_võ_hồn": "Đại côn hỗn thiết ngàn cân áp đảo quần hùng, chân thân bạch ngưu đại yêu cùng kim tinh thuỵ thú xung phong tuyệt luân.", "Tính_cách": "Hào sảng bá đạo, giao du rộng giới yêu vương, trọng gia thất"},
  {"Tên": "Hồng Hài Nhi", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Thánh Anh Đại Vương", "Định_vị": "Tam muội chân hoả · khống trường bùng nổ", "Võ_hồn_chính": "Tam Muội Chân Hoả", "Võ_hồn_phụ_tuỳ_chọn": "Tử Kim Hồng Thương", "Mô_tả_võ_hồn": "Thánh viêm tam muội chí dương chí liệt không bao giờ tắt, gặp nước không tắt mà càng cháy càng mạnh.", "Tính_cách": "Ranh ma sớm khôn, ngang bướng hung dữ, về sau quy thiện"},
  {"Tên": "Thiết Phiến Công Chúa", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "La Sát Nữ", "Định_vị": "Thần phong bảo phiến · cường công khống trường", "Võ_hồn_chính": "Ba Tiêu Bảo Phiến", "Võ_hồn_phụ_tuỳ_chọn": "Thanh Phong Song Kiếm", "Mô_tả_võ_hồn": "Chí bảo thái âm Ba Tiêu phiến, một quạt cuốn cương phong tám vạn dặm thổi lùi cường địch, cũng giỏi song kiếm.", "Tính_cách": "Đanh đá cương liệt, yêu sâu người nhà, ngoài dữ trong mềm"},
  {"Tên": "Tiểu Bạch Long", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Bát Bộ Thiên Long", "Định_vị": "Ngọc long châu kiếm · hộ pháp linh động", "Võ_hồn_chính": "Đông Hải Bạch Long", "Võ_hồn_phụ_tuỳ_chọn": "Long Châu Chiến Kiếm", "Mô_tả_võ_hồn": "Ngọc long thuần huyết Tây Hải cưỡi mây đạp gió, hoá long kiếm rời vỏ phá tà, lặng lẽ hộ đạo vạn dặm Tây hành.", "Tính_cách": "Kín đáo kiên nhẫn, trung trinh không đổi, thoát thai hoán cốt"},
  {"Tên": "Bạch Cốt Tinh", "Xuất_xứ": "Tây Du Ký", "Danh_hiệu": "Bạch Cốt Phu Nhân", "Định_vị": "Ngọc cốt huyễn biến · thích khách quỷ bí", "Võ_hồn_chính": "Thiên Niên Ngọc Cốt", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Bạch cốt trong suốt sinh cơ quỷ dị, giỏi tụ hàn âm vụ khí lẩn lút hoá hình, cốt trảo sắc bén âm hiểm xảo quyệt.", "Tính_cách": "Âm trầm ranh mãnh, hiểu rõ nhược điểm lòng người, cố chấp dã tâm"},
  {"Tên": "La Phong", "Xuất_xứ": "Thôn Phệ Tinh Không", "Danh_hiệu": "Ngân Hà Lãnh Chúa", "Định_vị": "Niệm lực phi đao · mẫn công tinh thần", "Võ_hồn_chính": "Độn Thiên Diễn Thần Binh", "Võ_hồn_phụ_tuỳ_chọn": "Kim Giác Cự Thú", "Mô_tả_võ_hồn": "Ngàn thanh phi đao niệm lực vàng ngự không giết địch, thêm Kim Giác Cự Thú tinh không thôn phệ kim hành mà tiến hoá.", "Tính_cách": "Trầm ổn kiên nghị, trọng tình trọng nghĩa, mưu định rồi mới động"},
  {"Tên": "Hàn Lập", "Xuất_xứ": "Phàm Nhân Tu Tiên", "Danh_hiệu": "Hàn Lão Ma", "Định_vị": "Thanh trúc kiếm trận · khí hồn vững vàng", "Võ_hồn_chính": "Thanh Trúc Phong Vân Kiếm", "Võ_hồn_phụ_tuỳ_chọn": "Chưởng Thiên Lục Dịch Bình", "Mô_tả_võ_hồn": "Ba mươi sáu phi kiếm Tịch Tà Thần Lôi kết trận, lục bình thần bí còn thúc chín linh thảo vạn năm.", "Tính_cách": "Cực kỳ cẩn trọng, cân nhắc lợi hại, hành sự vững chắc"},
  {"Tên": "Rem", "Xuất_xứ": "Re:Zero", "Danh_hiệu": "Hầu Gái Quỷ Tộc", "Định_vị": "Quỷ giác thiết chuỳ · cường công trọng trang", "Võ_hồn_chính": "Quỷ Giác Lưu Tinh Chuỳ", "Võ_hồn_phụ_tuỳ_chọn": null, "Mô_tả_võ_hồn": "Trán mọc sừng trắng chiến lực tăng vọt, vung lưu tinh chuỳ gai nặng nề kiêm thi triển thuật thức băng thuỷ.", "Tính_cách": "Dịu dàng hiền hậu, trung thành cố chấp, chiến đấu hung hãn"},
  {"Tên": "Esdeath", "Xuất_xứ": "Akame ga Kill!", "Danh_hiệu": "Nữ Hoàng Băng Giá", "Định_vị": "Cực hạn băng phong · khống chế tuyệt đối", "Võ_hồn_chính": "Hàn Băng Đế Ấn", "Võ_hồn_phụ_tuỳ_chọn": "Đế Quốc Băng Kiếm", "Mô_tả_võ_hồn": "Ấn ký đế cụ cực hàn phất tay tạo băng phong ngàn dặm, trường kiếm đế quốc chém lãnh khốc vô song.", "Tính_cách": "Lãnh khốc bá đạo, chuộng kẻ mạnh, thẳng thắn, trong tình cảm lại ngây thơ"},
  {"Tên": "Vương Lâm", "Xuất_xứ": "Tiên Nghịch", "Danh_hiệu": "Đạp Thiên Ma Tôn", "Định_vị": "Cổ thần huyết mạch · khống sát nhân quả", "Võ_hồn_chính": "Thái Cổ Cổ Thần Khu", "Võ_hồn_phụ_tuỳ_chọn": "Xạ Thần Trường Cung", "Mô_tả_võ_hồn": "Thân thể cổ thần xoay tinh thần giữa mi tâm cường hãn vô song, cung xạ thần một mũi tên kinh phá trời đất.", "Tính_cách": "Sát phạt quả đoán, ân oán phân minh, thuận phàm nghịch tiên"},
  {"Tên": "Bạch Nguyệt Khôi", "Xuất_xứ": "Linh Lung", "Danh_hiệu": "Nữ Chiến Thần Mạt Nhật", "Định_vị": "Đường đao nguyên chất · mẫn công cực tốc", "Võ_hồn_chính": "Huyền Thiết Đường Đao", "Võ_hồn_phụ_tuỳ_chọn": "Nguyên Chất Tinh Hạch", "Mô_tả_võ_hồn": "Đường đao cán dài giản luyện sắc bén phối nguyên chất tế bào bùng nổ, đỉnh trần áp chế cận chiến.", "Tính_cách": "Bình tĩnh hiên ngang, trí dũng song toàn, âm thầm bảo vệ"}
];

function clampStr(v, max) {
  const s = v == null ? '' : String(v).trim();
  const cap = max * 4;
  return s.length > cap ? s.slice(0, cap) : s;
}

function calcDaysDiff(prevStr, curStr) {
  if (!curStr || typeof curStr !== 'string') return 0;
  if (!prevStr || typeof prevStr !== 'string') return 0;
  if (prevStr === curStr) return 0;
  const parse = (s) => {
    const num = (y, mo, d) => Math.round(new Date(0).setUTCFullYear(Number(y), Number(mo) - 1, Number(d)) / 86400000);
    let m = s.match(/ngày\s*(\d+)\s*tháng\s*(\d+)\s*năm\s*(\d+)/i);
    if (m) return num(m[3], m[2], m[1]);
    m = s.match(/(\d+)\s*\u5e74\s*(\d+)\s*\u6708\s*(\d+)\s*\u65e5/);
    if (m) return num(m[1], m[2], m[3]);
    m = s.match(/(\d+)[-/.](\d+)[-/.](\d+)/);
    if (m) return num(m[1], m[2], m[3]);
    return null;
  };
  const p = parse(prevStr);
  const c = parse(curStr);
  if (p !== null && c !== null) {
    const diff = c - p;
    return diff > 0 ? Math.min(diff, 100) : 0;
  }
  return 1;
}

function rollFromPool(gfData) {
  const summonedNames = new Set((gfData?.Anh_linh || []).map((x) => x?.Tên).filter(Boolean));
  let candidates = POOL.filter((c) => !summonedNames.has(c.Tên));
  if (candidates.length < 5) candidates = POOL.slice();
  const arr = candidates.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr.slice(0, 5).map((c) => {
    const hasTwin = Boolean(c.Võ_hồn_phụ_tuỳ_chọn) && Math.random() < 0.22;
    return {
      Tên: clampStr(c.Tên, 24),
      Xuất_xứ: clampStr(c.Xuất_xứ, 24),
      Danh_hiệu: clampStr(c.Danh_hiệu, 24),
      Định_vị: clampStr(c.Định_vị, 24),
      Võ_hồn_chính: clampStr(c.Võ_hồn_chính, 28),
      Võ_hồn_phụ: hasTwin ? clampStr(c.Võ_hồn_phụ_tuỳ_chọn, 28) : null,
      Mô_tả_võ_hồn_chính: clampStr(c.Mô_tả_võ_hồn, 90),
      Mô_tả_võ_hồn_phụ: hasTwin ? '' : null,
      Tính_cách: clampStr(c.Tính_cách, 40),
      Nhãn: hasTwin ? 'Song sinh thần hồn' : 'Võ hồn cấp thần',
      Giới_tính: 'chưa định',
    };
  });
}

async function generateFiveCandidates(gfData, useAI, helpers) {
  if (!useAI || typeof helpers?.backgroundGenerate !== 'function') {
    return { list: rollFromPool(gfData), mode: 'curated' };
  }
  try {
    const exclude = (gfData?.Anh_linh || []).map((x) => x.Tên).filter(Boolean).slice(0, 20).join(', ') || 'không có';
    const prompt = [
      'Hãy tạo ngẫu nhiên cho hệ thống "Thứ Nguyên Triệu Hoán" của Đấu La Đại Lục 5 nhân vật đến từ các anime, game hoặc tiểu thuyết mạng nổi tiếng khác nhau (như Genshin Impact, Honkai Impact 3rd, Honkai: Star Rail, Zenless Zone Zero, Wuthering Waves, Arknights, Naruto, Bleach, Fate, Kimetsu no Yaiba, Đấu Phá Thương Khung, Long Tộc, One Piece, Già Thiên, Hoàn Mỹ Thế Giới, Jujutsu Kaisen, JoJo, Frieren, Mushoku Tensei, Tây Du Ký). Tránh những người đã triệu hoán: ' + exclude + '.',
      'Yêu cầu: viết bằng tiếng Việt có dấu. Mỗi nhân vật có một võ hồn cấp thần hợp thế giới quan Đấu La; võ hồn phải là thực thể (vũ khí, thú, thực vật, nguyên tố hoặc bản thể), nghiêm cấm lấy tên chiêu thức, kỹ năng hay công pháp làm võ hồn. Chỉ 1~2 người có song sinh võ hồn, những người còn lại để Võ_hồn_phụ là null. Tất cả mặc định tiên thiên mãn hồn lực.',
      'Chỉ xuất một mảng JSON thuần (không khối mã markdown, không giải thích thêm), đủ 5 mục, mỗi mục gồm đúng các trường sau:',
      '{"Tên":"tên nhân vật","Xuất_xứ":"tên tác phẩm","Danh_hiệu":"danh hiệu 3-5 chữ","Định_vị":"thuộc tính và vai trò","Võ_hồn_chính":"tên võ hồn cấp thần","Võ_hồn_phụ":null hoặc "tên võ hồn phụ","Mô_tả_võ_hồn":"hình thái và đặc điểm võ hồn, tối đa 40 chữ","Tính_cách":"tính cách, tối đa 20 chữ"}'
    ].join('\n');
    const raw = await helpers.backgroundGenerate([{ role: 'user', content: prompt }], { max_tokens: 4000 });
    const text = typeof raw === 'string' ? raw : (raw?.text || raw?.content || '');
    const l = text.indexOf('[');
    const r = text.lastIndexOf(']');
    if (l >= 0 && r > l) {
      const parsed = JSON.parse(text.slice(l, r + 1));
      if (Array.isArray(parsed) && parsed.length >= 5) {
        const list = parsed.slice(0, 5).map((c) => {
          const twin = c?.Võ_hồn_phụ && String(c.Võ_hồn_phụ).trim() && String(c.Võ_hồn_phụ).trim() !== 'null' ? clampStr(c.Võ_hồn_phụ, 28) : null;
          return {
            Tên: clampStr(c?.Tên || 'Anh linh dị giới', 24),
            Xuất_xứ: clampStr(c?.Xuất_xứ || 'Chư thiên vạn giới', 24),
            Danh_hiệu: clampStr(c?.Danh_hiệu || 'Phá Giới Hành Giả', 24),
            Định_vị: clampStr(c?.Định_vị || 'Cường công toàn năng', 24),
            Võ_hồn_chính: clampStr(c?.Võ_hồn_chính || 'Tinh Thần Thần Kiếm', 28),
            Võ_hồn_phụ: twin,
            Mô_tả_võ_hồn_chính: clampStr(c?.Mô_tả_võ_hồn || 'Võ hồn cấp thần được thứ nguyên gia trì, tiềm chất siêu phàm.', 90),
            Mô_tả_võ_hồn_phụ: twin ? clampStr(c?.Mô_tả_võ_hồn_phụ || '', 90) : null,
            Tính_cách: clampStr(c?.Tính_cách || 'Trầm ổn đáng tin, trọng tình giữ lời', 40),
            Nhãn: twin ? 'Song sinh thần hồn' : 'Võ hồn cấp thần',
            Giới_tính: clampStr(c?.Giới_tính || 'chưa định', 8),
          };
        });
        return { list, mode: 'ai' };
      }
    }
  } catch (e) {
    // fallback silently to curated pool
  }
  return { list: rollFromPool(gfData), mode: 'curated' };
}

registerDLExt('gf', {
  id: 'Thứ Nguyên Triệu Hoán',
  key: 'alchemy',
  Biển: 'Tinh Môn',
  Tab: 'Triệu Hoán',
  Tên_mặc_định: 'Thứ Nguyên Tinh Xu',
  Cách_gọi_mặc_định: 'Triệu hoán giả',
  Khẩu_hiệu: 'Mười điểm tinh huy mở Tinh Môn, anh linh vạn giới hoá thần hồn',
  Ghi_chú: 'Triệu hoán nhân vật anime, game, tiểu thuyết sang Đấu La làm đồng đội. Khởi đầu 20 điểm, mỗi ngày thêm 1, làm nhiệm vụ được thêm, tối đa 100. Tốn 10 điểm để chọn một trong năm, 20 điểm để tự định chế; đổi giới tính miễn phí, sửa võ hồn 10 điểm. Chọn được giới tính và hình thái 6/12/16/25 tuổi; anh linh tin tưởng tuyệt đối nhân vật chính (hảo cảm 200).',
  Biết_khí_vận: false,
  Màu_sắc: ['#38bdf8', '#091124'],

  Khối_ban_đầu: (draft, base, startDate, rand) => ({
    Điểm_triệu_hoán: 20,
    Tổng_triệu_hoán: 0,
    Ngày_kết_toán: startDate || null,
    Giai_đoạn: 'chờ',
    Ứng_viên: [],
    Chỉ_số_chọn: -1,
    Anh_linh: [],
  }),

  schema: (z, K) => z.object({
    Điểm_triệu_hoán: K.int(20, 0, 100),
    Tổng_triệu_hoán: K.int(0, 0, 999),
    Ngày_kết_toán: K.strNull(null, 24),
    Giai_đoạn: K.pick(['chờ', 'chọn anh linh', 'chọn tuổi'], 'chờ'),
    Ứng_viên: K.list({
      Tên: K.str('', 24),
      Xuất_xứ: K.str('', 24),
      Danh_hiệu: K.str('', 24),
      Định_vị: K.str('', 24),
      Võ_hồn_chính: K.str('', 28),
      Võ_hồn_phụ: K.strNull(null, 28),
      Mô_tả_võ_hồn_chính: K.str('', 90),
      Mô_tả_võ_hồn_phụ: K.strNull(null, 90),
      Tính_cách: K.str('', 40),
      Nhãn: K.str('', 16),
      Giới_tính: K.str('chưa định', 8),
    }, 5),
    Chỉ_số_chọn: K.int(-1, -1, 4),
    Anh_linh: K.list({
      Tên: K.str('', 24),
      Xuất_xứ: K.str('', 24),
      Tuổi: K.int(16, 6, 25),
      Hồn_lực: K.int(10, 10, 99),
      Cảnh_giới: K.str('', 16),
      Võ_hồn_chính: K.str('', 28),
      Võ_hồn_phụ: K.strNull(null, 28),
      Mô_tả_võ_hồn_chính: K.str('', 90),
      Mô_tả_võ_hồn_phụ: K.strNull(null, 90),
      Giới_tính: K.str('chưa định', 8),
      Độ_hảo_cảm: K.int(200, 0, 200),
      Ngày_giáng_lâm: K.str('', 24),
    }, 30),
  }),

  remind: (gfData, stat) => {
    const pts = Number(gfData?.Điểm_triệu_hoán ?? 0);
    const stage = gfData?.Giai_đoạn || 'chờ';
    const pool = Array.isArray(gfData?.Ứng_viên) ? gfData.Ứng_viên : [];
    const idx = Number(gfData?.Chỉ_số_chọn ?? -1);
    const pending = (gfData?.Chờ_nhập || []).filter((x) => x && x.Trạng_thái === 'Chờ_nhập');
    const parts = [];
    const cut = (s) => (String(s || '').length > 44 ? String(s).slice(0, 43) + '…' : String(s || ''));
    if (pending.length > 0) parts.push('Chờ nhập ×' + pending.length + ': ' + cut(pending[0].Tên));
    parts.push('Điểm triệu hoán: ' + pts + '/100');
    if (stage === 'chọn anh linh') parts.push('Tinh Môn đang chờ chọn một trong ' + pool.length + ' anh linh');
    else if (stage === 'chọn tuổi' && pool[idx]) parts.push('đã chọn ' + pool[idx].Tên + ', chờ chọn tuổi');
    else if (pts >= 10) parts.push('đủ điểm để triệu hoán');
    else parts.push('còn thiếu ' + (10 - pts) + ' điểm');
    const msg = parts.join('; ');
    return msg.length > 160 ? msg.slice(0, 157) + '...' : msg;
  },

  onUpdated: (gfData, afterStat, beforeStat) => {
    const today = afterStat?.Thời_không?.Ngày_thế_giới;
    if (!today || typeof today !== 'string') return;
    const prev = gfData?.Ngày_kết_toán;
    if (!prev) {
      gfData.Ngày_kết_toán = today;
      return { Ngày_kết_toán: today };
    }
    if (prev === today) return;
    const diff = calcDaysDiff(prev, today);
    const curPts = Number(gfData?.Điểm_triệu_hoán ?? 0);
    const nextPts = Math.min(100, curPts + diff);
    gfData.Ngày_kết_toán = today;
    gfData.Điểm_triệu_hoán = nextPts;
    return { Ngày_kết_toán: today, Điểm_triệu_hoán: nextPts };
  },

  act: async (actionName, payload, helpers) => {
    const gf = helpers.gfData || {};
    const stage = gf.Giai_đoạn || 'chờ';
    const pts = Number(gf.Điểm_triệu_hoán ?? 0);

    if (actionName === 'summon') {
      if (stage !== 'chờ') return { ok: false, why: 'Tinh Môn đang có lượt triệu hoán chưa xong, hãy chọn cho xong trước' };
      if (pts < 10) return { ok: false, why: 'Chưa đủ 10 điểm triệu hoán (đang có ' + pts + '), chờ tích mỗi ngày hoặc làm nhiệm vụ' };
      const pendingAll = Array.isArray(gf.Chờ_nhập) ? gf.Chờ_nhập : [];
      if (pendingAll.length >= 20) return { ok: false, why: 'Kho chờ nhập đã đầy (20 mục), hãy chơi tiếp để anh linh đang chờ giáng lâm trước' };

      const useAI = Boolean(payload && payload.useAI);
      const { list, mode } = await generateFiveCandidates(gf, useAI, helpers);
      if (!list || list.length === 0) return { ok: false, why: 'Không đọc được tín hiệu thứ nguyên, hãy thử lại sau' };

      helpers.updateGf({
        Điểm_triệu_hoán: pts - 10,
        Giai_đoạn: 'chọn anh linh',
        Ứng_viên: list,
        Chỉ_số_chọn: -1,
      });
      return { ok: true, mode, count: list.length };
    }

    if (actionName === 'selectCandidate') {
      if (stage !== 'chọn anh linh') return { ok: false, why: 'Hiện không ở bước chọn anh linh' };
      const pool = Array.isArray(gf.Ứng_viên) ? gf.Ứng_viên : [];
      const index = Number(payload?.index);
      if (!Number.isInteger(index) || index < 0 || index >= pool.length) {
        return { ok: false, why: 'Số thứ tự anh linh không hợp lệ' };
      }
      helpers.updateGf({
        Giai_đoạn: 'chọn tuổi',
        Chỉ_số_chọn: index,
      });
      return { ok: true, name: pool[index].Tên };
    }

    if (actionName === 'backToPool') {
      if (stage !== 'chọn tuổi') return { ok: false, why: 'Hiện không thể chọn lại' };
      helpers.updateGf({
        Giai_đoạn: 'chọn anh linh',
        Chỉ_số_chọn: -1,
      });
      return { ok: true };
    }

    if (actionName === 'confirmAge') {
      if (stage !== 'chọn tuổi') return { ok: false, why: 'Hãy chọn một anh linh trước' };
      const pool = Array.isArray(gf.Ứng_viên) ? gf.Ứng_viên : [];
      const idx = Number(gf.Chỉ_số_chọn ?? -1);
      const char = pool[idx];
      if (!char) return { ok: false, why: 'Không tìm thấy anh linh đã chọn' };

      const ageMode = AGE_MODES.find((m) => m.age === Number(payload?.age));
      if (!ageMode) return { ok: false, why: 'Hình thái tuổi không hợp lệ (chỉ có 6 / 12 / 16 / 25 tuổi)' };

      const pendingAll = Array.isArray(gf.Chờ_nhập) ? gf.Chờ_nhập : [];
      if (pendingAll.length >= 20) return { ok: false, why: 'Kho chờ nhập đã đầy, hãy để chính văn nhập bớt trước' };

      const level = ageMode.min === ageMode.max
        ? ageMode.min
        : Math.floor(Math.random() * (ageMode.max - ageMode.min + 1)) + ageMode.min;

      const soulDesc = char.Võ_hồn_phụ
        ? `Song sinh võ hồn cấp thần: ${char.Võ_hồn_chính} (${char.Mô_tả_võ_hồn_chính || 'chờ miêu tả'}) và ${char.Võ_hồn_phụ} (${char.Mô_tả_võ_hồn_phụ || 'chờ miêu tả'})`
        : `Võ hồn cấp thần: ${char.Võ_hồn_chính} (${char.Mô_tả_võ_hồn_chính || 'chờ miêu tả'})`;

      const ringText = ageMode.age === 6
        ? 'chưa gắn hồn hoàn, phải săn hồn hoàn thứ nhất mới đột phá'
        : ageMode.age === 12
          ? '3 hồn hoàn phối trí tốt nhất'
          : ageMode.age === 16
            ? '6 hồn hoàn phối trí tốt nhất'
            : '9 hồn hoàn phối trí đỉnh phong';

      const res = helpers.addPendingReward({
        Tên: `${char.Tên} (${ageMode.age} tuổi · ${ageMode.rank} cấp ${level})`,
        Phẩm_giai: char.Võ_hồn_phụ || ageMode.age === 25 ? 'Thải' : 'Kim',
        Nguồn: 'Rút Thăm',
        Xuất_xứ: `Thứ Nguyên Triệu Hoán · ${char.Xuất_xứ}`,
        Ghi_chú: `${char.Tên} (${char.Danh_hiệu}), xuất xứ ${char.Xuất_xứ}, giáng lâm ở hình thái ${ageMode.age} tuổi: ${ageMode.rank} cấp ${level} (${ringText}), tiên thiên mãn hồn lực. ${soulDesc}. Giới tính: ${payload?.Giới_tính || char.Giới_tính || 'chưa định'}; tính cách: ${char.Tính_cách}; vai trò: ${char.Định_vị}. Độ hảo cảm ban đầu 200 (tối đa, vì khế ước thứ nguyên nên tin tưởng tuyệt đối nhân vật chính). Chính văn viết cảnh bước qua Tinh Môn và gặp nhân vật chính xong mới đổi thành đã nhập.`,
        Điểm_rơi: 'khác',
      });

      if (res === false || (res && res.ok === false)) {
        return { ok: false, why: (res && res.why) || 'Ghi vào kho chờ nhập thất bại' };
      }

      const today = typeof helpers.today === 'function' ? (helpers.today() || '') : '';
      const record = {
        Tên: clampStr(char.Tên, 24),
        Xuất_xứ: clampStr(char.Xuất_xứ, 24),
        Tuổi: ageMode.age,
        Hồn_lực: level,
        Cảnh_giới: ageMode.rank,
        Võ_hồn_chính: clampStr(char.Võ_hồn_chính, 28),
        Võ_hồn_phụ: char.Võ_hồn_phụ ? clampStr(char.Võ_hồn_phụ, 28) : null,
        Mô_tả_võ_hồn_chính: clampStr(char.Mô_tả_võ_hồn_chính || '', 90),
        Mô_tả_võ_hồn_phụ: char.Võ_hồn_phụ ? clampStr(char.Mô_tả_võ_hồn_phụ || '', 90) : null,
        Giới_tính: clampStr(payload?.Giới_tính || char.Giới_tính || 'chưa định', 8),
        Độ_hảo_cảm: 200,
        Ngày_giáng_lâm: clampStr(today || 'Ngày khởi đầu', 24),
      };
      const prevRoster = Array.isArray(gf.Anh_linh) ? gf.Anh_linh : [];
      const nextRoster = [record, ...prevRoster].slice(0, 30);

      helpers.updateGf({
        Tổng_triệu_hoán: Number(gf.Tổng_triệu_hoán ?? 0) + 1,
        Giai_đoạn: 'chờ',
        Ứng_viên: [],
        Chỉ_số_chọn: -1,
        Anh_linh: nextRoster,
      });

      return { ok: true, name: char.Tên, age: ageMode.age, level, rank: ageMode.rank, twin: Boolean(char.Võ_hồn_phụ) };
    }

    if (actionName === 'customSummon') {
      if (stage !== 'chờ') return { ok: false, why: 'Tinh Môn đang có lượt triệu hoán chưa xong, hãy chọn cho xong trước' };
      if (pts < 20) return { ok: false, why: 'Triệu hoán định chế cần 20 điểm (đang có ' + pts + ')' };
      const pendingAll = Array.isArray(gf.Chờ_nhập) ? gf.Chờ_nhập : [];
      if (pendingAll.length >= 20) return { ok: false, why: 'Kho chờ nhập đã đầy (20 mục), hãy chơi tiếp để nhập bớt trước' };
      const Tên = clampStr(payload?.Tên, 24);
      if (!Tên) return { ok: false, why: 'Hãy điền tên anh linh trước' };
      const twinCustom = payload?.Võ_hồn_phụ && String(payload.Võ_hồn_phụ).trim();
      const custom = {
        Tên,
        Xuất_xứ: clampStr(payload?.Xuất_xứ || 'Chư thiên vạn giới', 24),
        Danh_hiệu: clampStr(payload?.Danh_hiệu || 'Anh Linh Phá Giới', 24),
        Định_vị: clampStr(payload?.Định_vị || 'Cường công toàn năng', 24),
        Võ_hồn_chính: clampStr(payload?.Võ_hồn_chính, 28) || 'Tinh Thần Thần Kiếm',
        Võ_hồn_phụ: twinCustom ? clampStr(payload.Võ_hồn_phụ, 28) : null,
        Mô_tả_võ_hồn_chính: clampStr(payload?.Mô_tả_võ_hồn_chính || payload?.Mô_tả_võ_hồn || 'Võ hồn cấp thần do thứ nguyên định chế, tiềm chất siêu phàm.', 90),
        Mô_tả_võ_hồn_phụ: twinCustom ? clampStr(payload?.Mô_tả_võ_hồn_phụ || '', 90) : null,
        Tính_cách: clampStr(payload?.Tính_cách || 'Trầm ổn đáng tin, trọng tình giữ lời', 40),
        Nhãn: twinCustom ? 'Song sinh thần hồn' : 'Võ hồn cấp thần',
        Giới_tính: clampStr(payload?.Giới_tính || 'chưa định', 8),
      };
      helpers.updateGf({
        Điểm_triệu_hoán: pts - 20,
        Giai_đoạn: 'chọn tuổi',
        Ứng_viên: [custom],
        Chỉ_số_chọn: 0,
      });
      return { ok: true, name: custom.Tên };
    }

    if (actionName === 'updateSoul') {
      const roster = Array.isArray(gf.Anh_linh) ? gf.Anh_linh : [];
      const index = Number(payload?.index);
      if (!Number.isInteger(index) || index < 0 || index >= roster.length) return { ok: false, why: 'Số thứ tự anh linh không hợp lệ' };
      if (pts < 10) return { ok: false, why: 'Sửa võ hồn cần 10 điểm triệu hoán (đang có ' + pts + ')' };
      const pendingAll = Array.isArray(gf.Chờ_nhập) ? gf.Chờ_nhập : [];
      if (pendingAll.length >= 20) return { ok: false, why: 'Kho chờ nhập đã đầy (20 mục), hãy chơi tiếp để nhập bớt trước' };
      const cur = roster[index];
      const newTwin = (payload?.Võ_hồn_phụ && String(payload.Võ_hồn_phụ).trim()) ? clampStr(payload.Võ_hồn_phụ, 28) : null;
      const newMainDesc = clampStr(payload?.Mô_tả_võ_hồn_chính != null ? payload.Mô_tả_võ_hồn_chính : (cur.Mô_tả_võ_hồn_chính || ''), 90);
      const newTwinDesc = newTwin ? clampStr(payload?.Mô_tả_võ_hồn_phụ != null ? payload.Mô_tả_võ_hồn_phụ : (cur.Mô_tả_võ_hồn_phụ || ''), 90) : null;
      const next = roster.map((r) => ({ ...r }));
      next[index] = {
        ...cur,
        Võ_hồn_chính: clampStr(payload?.Võ_hồn_chính || cur.Võ_hồn_chính, 28),
        Võ_hồn_phụ: newTwin,
        Mô_tả_võ_hồn_chính: newMainDesc,
        Mô_tả_võ_hồn_phụ: newTwinDesc,
      };
      helpers.updateGf({ Điểm_triệu_hoán: pts - 10, Anh_linh: next });
      const log = helpers.addPendingReward({
        Tên: `Sửa võ hồn · ${cur.Tên}`,
        Phẩm_giai: null,
        Nguồn: 'Nhiệm_vụ',
        Xuất_xứ: 'Thứ Nguyên Triệu Hoán · tái tạo võ hồn',
        Ghi_chú: `[Ghi chép thao tác] Tái tạo võ hồn cho ${cur.Tên}: võ hồn chính ${next[index].Võ_hồn_chính} (${newMainDesc || 'chờ miêu tả'})${newTwin ? ', võ hồn phụ ' + newTwin + ' (' + (newTwinDesc || 'chờ miêu tả') + ')' : ''}. Đã tốn 10 điểm triệu hoán. Chính văn thể hiện thay đổi này một cách hợp lý.`,
        Điểm_rơi: 'khác',
      });
      if (log === false || (log && log.ok === false)) return { ok: false, why: 'Đã sửa võ hồn, nhưng không ghi được thao tác vào kho chờ nhập' };
      return { ok: true, name: cur.Tên };
    }

    if (actionName === 'toggleGender') {
      const roster = Array.isArray(gf.Anh_linh) ? gf.Anh_linh : [];
      const index = Number(payload?.index);
      if (!Number.isInteger(index) || index < 0 || index >= roster.length) return { ok: false, why: 'Số thứ tự anh linh không hợp lệ' };
      const cur = roster[index];
      const nextGender = cur.Giới_tính === 'nam' ? 'nữ' : 'nam';
      const next = roster.map((r) => ({ ...r }));
      next[index] = { ...cur, Giới_tính: nextGender };
      helpers.updateGf({ Anh_linh: next });
      const log = helpers.addPendingReward({
        Tên: `Đổi giới tính · ${cur.Tên}`,
        Phẩm_giai: null,
        Nguồn: 'Nhiệm_vụ',
        Xuất_xứ: 'Thứ Nguyên Triệu Hoán · đổi giới tính',
        Ghi_chú: `[Ghi chép thao tác] Đổi giới tính của ${cur.Tên}: từ ${cur.Giới_tính || 'chưa định'} sang ${nextGender} (miễn phí). Chính văn thể hiện thay đổi này một cách hợp lý.`,
        Điểm_rơi: 'khác',
      });
      if (log === false || (log && log.ok === false)) return { ok: false, why: 'Đã đổi giới tính, nhưng không ghi được thao tác vào kho chờ nhập' };
      return { ok: true, name: cur.Tên, gender: nextGender };
    }

    return { ok: false, why: 'Thao tác không rõ: ' + actionName };
  },

  page: ({ W, D, GF, INFO, shared, act, disabledReason, syncBar }) => {
    let useAIMode = false;
    let busy = false;
    let flashMsg = '';
    let flashBurst = false;
    let pickedGender = '';

    const css = `
#dl-root .jp[data-sys="alchemy"]{
  --cy:#38bdf8;
  --vi:#a78bfa;
  --gd:#fbbf24;
  --bg:#091124;
  --panel:rgba(12,21,44,0.88);
  --line:rgba(56,189,248,0.28);
  position:relative;
  color:#e2f1ff;
}
#dl-root .jp[data-sys="alchemy"] .al-hud{
  position:relative;
  margin:10px 0 12px;
  padding:14px;
  border-radius:12px;
  border:1px solid var(--line);
  background:
    linear-gradient(135deg,rgba(56,189,248,0.08),rgba(167,139,250,0.07) 55%,rgba(9,17,36,0.96)),
    repeating-linear-gradient(90deg,rgba(56,189,248,0.04) 0 1px,transparent 1px 24px),
    repeating-linear-gradient(0deg,rgba(56,189,248,0.04) 0 1px,transparent 1px 24px);
  background-color:var(--panel);
  box-shadow:0 0 22px rgba(56,189,248,0.12),inset 0 0 18px rgba(167,139,250,0.08);
  overflow:hidden;
}
#dl-root .jp[data-sys="alchemy"] .al-hud::before,
#dl-root .jp[data-sys="alchemy"] .al-hud::after{
  content:"";
  position:absolute;
  width:14px;
  height:14px;
  border-color:var(--cy);
  border-style:solid;
  pointer-events:none;
}
#dl-root .jp[data-sys="alchemy"] .al-hud::before{
  top:5px;left:5px;border-width:2px 0 0 2px;border-radius:3px 0 0 0;
}
#dl-root .jp[data-sys="alchemy"] .al-hud::after{
  bottom:5px;right:5px;border-width:0 2px 2px 0;border-radius:0 0 3px 0;
}
#dl-root .jp[data-sys="alchemy"] .al-top{
  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;
  margin-bottom:10px;
}
#dl-root .jp[data-sys="alchemy"] .al-title{
  font-size:13px;font-weight:700;letter-spacing:1.2px;color:#7dd3fc;
  display:flex;align-items:center;gap:6px;
}
#dl-root .jp[data-sys="alchemy"] .al-dot{
  width:8px;height:8px;border-radius:50%;background:var(--cy);
  box-shadow:0 0 8px var(--cy);
}
#dl-root .jp[data-sys="alchemy"] .al-badge{
  font-size:11px;padding:2px 8px;border-radius:999px;
  border:1px solid rgba(167,139,250,0.45);
  background:rgba(167,139,250,0.14);color:#ddd6fe;
}
#dl-root .jp[data-sys="alchemy"] .al-bar-wrap{
  background:rgba(6,11,25,0.85);border:1px solid rgba(56,189,248,0.22);
  border-radius:8px;padding:8px 10px;margin-bottom:12px;
}
#dl-root .jp[data-sys="alchemy"] .al-bar-meta{
  display:flex;justify-content:space-between;font-size:12px;color:#bae6fd;margin-bottom:6px;
}
#dl-root .jp[data-sys="alchemy"] .al-track{
  height:8px;border-radius:999px;background:rgba(30,41,59,0.9);overflow:hidden;
}
#dl-root .jp[data-sys="alchemy"] .al-fill{
  height:100%;border-radius:999px;
  background:linear-gradient(90deg,#0284c7,#38bdf8,#a78bfa);
  box-shadow:0 0 10px rgba(56,189,248,0.65);
  transition:width .35s ease;
}
#dl-root .jp[data-sys="alchemy"] .al-ctrl{
  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;
}
#dl-root .jp[data-sys="alchemy"] .al-mode{
  display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#cbd5e1;
  cursor:pointer;user-select:none;padding:5px 10px;border-radius:8px;
  background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.25);
}
#dl-root .jp[data-sys="alchemy"] .al-mode input{accent-color:#38bdf8;cursor:pointer;}
#dl-root .jp[data-sys="alchemy"] .al-btn{
  appearance:none;border:1px solid rgba(56,189,248,0.65);
  background:linear-gradient(135deg,rgba(14,116,144,0.85),rgba(109,40,217,0.75));
  color:#f0f9ff;font-weight:700;font-size:13px;letter-spacing:.6px;
  padding:8px 16px;border-radius:8px;cursor:pointer;
  box-shadow:0 0 14px rgba(56,189,248,0.28);
  transition:transform .15s ease,box-shadow .15s ease,opacity .15s ease;
}
#dl-root .jp[data-sys="alchemy"] .al-btn:hover:not(:disabled){
  transform:translateY(-1px);box-shadow:0 0 18px rgba(56,189,248,0.48);
}
#dl-root .jp[data-sys="alchemy"] .al-btn:disabled{
  opacity:.42;cursor:not-allowed;box-shadow:none;
}
#dl-root .jp[data-sys="alchemy"] .al-btn.ghost{
  background:rgba(15,23,42,0.75);border-color:rgba(148,163,184,0.35);color:#cbd5e1;
  font-size:12px;padding:5px 10px;box-shadow:none;
}
#dl-root .jp[data-sys="alchemy"] .al-grid{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:9px;margin-top:8px;
}
#dl-root .jp[data-sys="alchemy"] .al-card{
  display:flex;flex-direction:column;justify-content:space-between;gap:6px;
  padding:10px;border-radius:10px;
  background:rgba(8,15,34,0.9);
  border:1px solid rgba(56,189,248,0.25);
  transition:border-color .18s ease,transform .18s ease;
}
#dl-root .jp[data-sys="alchemy"] .al-card.twin{
  border-color:rgba(251,191,36,0.55);
  box-shadow:0 0 14px rgba(251,191,36,0.12);
}
#dl-root .jp[data-sys="alchemy"] .al-card:hover{
  border-color:rgba(56,189,248,0.72);transform:translateY(-1px);
}
#dl-root .jp[data-sys="alchemy"] .al-c-head{
  display:flex;align-items:flex-start;justify-content:space-between;gap:6px;
}
#dl-root .jp[data-sys="alchemy"] .al-c-name{font-size:14px;font-weight:700;color:#f8fafc;}
#dl-root .jp[data-sys="alchemy"] .al-c-ori{font-size:11px;color:#94a3b8;}
#dl-root .jp[data-sys="alchemy"] .al-tag{
  font-size:10px;padding:2px 6px;border-radius:999px;white-space:nowrap;
  background:rgba(56,189,248,0.15);color:#7dd3fc;border:1px solid rgba(56,189,248,0.35);
}
#dl-root .jp[data-sys="alchemy"] .al-tag.twin{
  background:linear-gradient(90deg,rgba(251,191,36,0.22),rgba(167,139,250,0.22));
  color:#fde68a;border-color:rgba(251,191,36,0.55);
}
#dl-root .jp[data-sys="alchemy"] .al-souls{
  display:flex;flex-wrap:wrap;gap:4px;
}
#dl-root .jp[data-sys="alchemy"] .al-soul{
  font-size:11px;padding:2px 6px;border-radius:5px;
  background:rgba(167,139,250,0.16);border:1px solid rgba(167,139,250,0.38);color:#ede9fe;
}
#dl-root .jp[data-sys="alchemy"] .al-c-desc{
  font-size:11px;line-height:1.45;color:#cbd5e1;
}
#dl-root .jp[data-sys="alchemy"] .al-c-meta{
  font-size:11px;color:#93c5fd;
}
#dl-root .jp[data-sys="alchemy"] .al-ages{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:10px;
}
#dl-root .jp[data-sys="alchemy"] .al-age-btn{
  text-align:left;padding:10px;border-radius:10px;cursor:pointer;
  border:1px solid rgba(56,189,248,0.35);
  background:linear-gradient(160deg,rgba(15,23,42,0.92),rgba(30,41,59,0.75));
  color:#e2f1ff;transition:all .16s ease;
}
#dl-root .jp[data-sys="alchemy"] .al-age-btn:hover:not(:disabled){
  border-color:#fbbf24;box-shadow:0 0 14px rgba(56,189,248,0.28);transform:translateY(-1px);
}
#dl-root .jp[data-sys="alchemy"] .al-age-btn:disabled{opacity:.45;cursor:not-allowed;}
#dl-root .jp[data-sys="alchemy"] .al-age-y{font-size:15px;font-weight:800;color:#7dd3fc;}
#dl-root .jp[data-sys="alchemy"] .al-age-lv{font-size:12px;font-weight:700;color:#fde68a;margin:2px 0;}
#dl-root .jp[data-sys="alchemy"] .al-age-sub{font-size:11px;color:#94a3b8;}
#dl-root .jp[data-sys="alchemy"] .al-roster{
  margin:10px 0;padding:10px 12px;border-radius:10px;
  background:rgba(9,17,36,0.76);border:1px solid rgba(56,189,248,0.2);
}
#dl-root .jp[data-sys="alchemy"] .al-roster-h{
  font-size:12px;font-weight:700;color:#93c5fd;margin-bottom:8px;display:flex;justify-content:space-between;
}
#dl-root .jp[data-sys="alchemy"] .al-roster-list{
  display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto;
}
#dl-root .jp[data-sys="alchemy"] .al-r-item{
  display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;
  padding:6px 8px;border-radius:7px;background:rgba(15,23,42,0.75);
  border:1px solid rgba(56,189,248,0.16);font-size:12px;
}
#dl-root .jp[data-sys="alchemy"] .al-r-left{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
#dl-root .jp[data-sys="alchemy"] .al-r-lv{color:#fde68a;font-weight:700;font-size:11px;}
#dl-root .jp[data-sys="alchemy"] .al-r-soul{color:#c4b5fd;font-size:11px;}

[data-dlp-theme] .sx[data-sys="alchemy"]{
  position:relative;
  border:1px solid rgba(56,189,248,0.52);
  border-radius:12px;
  background:
    linear-gradient(135deg,rgba(56,189,248,0.1),rgba(167,139,250,0.08) 55%,rgba(9,17,36,0.95)),
    repeating-linear-gradient(90deg,rgba(56,189,248,0.035) 0 1px,transparent 1px 22px);
  background-color:rgba(9,17,36,0.95);
  box-shadow:0 6px 24px rgba(2,132,199,0.22),inset 0 0 16px rgba(56,189,248,0.1);
  color:#e2f1ff;
}
[data-dlp-theme] .sx[data-sys="alchemy"] .sx-h{
  border-bottom:1px solid rgba(56,189,248,0.25);
  color:#7dd3fc;
}
[data-dlp-theme] .sx[data-sys="alchemy"] .sx-tag{
  background:rgba(56,189,248,0.18);
  border:1px solid rgba(56,189,248,0.45);
  color:#bae6fd;
}
[data-dlp-theme] .sx[data-sys="alchemy"] .sx-t{
  color:#f0f9ff;
  text-shadow:0 0 10px rgba(56,189,248,0.35);
}
[data-dlp-theme] .sx[data-sys="alchemy"] .sx-b{
  color:#cbd5e1;
}
#dl-root .jp[data-sys="alchemy"] .al-edit{flex:1 1 100%;min-width:0;}
#dl-root .jp[data-sys="alchemy"] .al-bar-meta{gap:10px;}
#dl-root .jp[data-sys="alchemy"] .al-bar-meta span:last-child{white-space:nowrap;}
#dl-root .jp[data-sys="alchemy"] .al-btn{text-align:center;justify-content:center;}
#dl-root .jp[data-sys="alchemy"] .al-form-grid{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;
}
#dl-root .jp[data-sys="alchemy"] .al-form-grid label,
#dl-root .jp[data-sys="alchemy"] .al-edit label{
  display:flex;flex-direction:column;gap:3px;font-size:11px;color:#bae6fd;
}
#dl-root .jp[data-sys="alchemy"] .al-form-grid input,
#dl-root .jp[data-sys="alchemy"] .al-form-grid select,
#dl-root .jp[data-sys="alchemy"] .al-edit input{
  background:rgba(6,11,25,0.92);border:1px solid rgba(56,189,248,0.3);border-radius:6px;
  color:#e2f1ff;padding:6px 8px;font-size:12px;width:100%;box-sizing:border-box;
}
#dl-root .jp[data-sys="alchemy"] .al-form-grid select{background:#060b19 !important;color:#e2f1ff !important;color-scheme:dark;}
#dl-root .jp[data-sys="alchemy"] .al-form-grid select option{background:#0c152c !important;color:#e2f1ff !important;}
#dl-root .jp[data-sys="alchemy"] .al-edit{
  display:none;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-top:6px;
}
`;

    function appendPart(host, part) {
      if (!part) return;
      if (typeof part === 'string') {
        const box = shared.frag('<div>' + part + '</div>');
        while (box.firstChild) host.appendChild(box.firstChild);
      }
      else if (part.nodeType) host.appendChild(part);
    }

    return {
      css,
      bar: {
        tab: INFO.Tab,
        iconPath: ICON_PATH,
        dock(stat, kit) {
          const gf = (typeof GF === 'function' ? GF(stat) : stat?.Bàn_Tay_Vàng) || {};
          const pts = Number(gf.Điểm_triệu_hoán ?? 0);
          const stage = gf.Giai_đoạn || 'chờ';
          const pending = (gf.Chờ_nhập || []).filter((x) => x && x.Trạng_thái === 'Chờ_nhập').length;
          const isHot = pending > 0 || stage !== 'chờ' || pts >= 10;
          const textHtml = pending > 0
            ? `Nhập <b>×${pending}</b>`
            : stage !== 'chờ'
              ? '<b>Đang chọn</b>'
              : `<b>${pts}</b>/100`;
          const title = `Thứ Nguyên Triệu Hoán · ${pts}/100 điểm · ${pending} mục chờ nhập`;
          return shared.dockMark('alchemy', ICON_PATH, textHtml, isHot ? 'hot' : 'dim', title, kit, INFO.Tab);
        },
        page(stat, kit) {
          const gf = (typeof GF === 'function' ? GF(stat) : stat?.Bàn_Tay_Vàng) || {};
          const esc = shared.esc;
          const lockMsg = disabledReason(kit);
          const locked = Boolean(lockMsg);

          const pts = Number(gf.Điểm_triệu_hoán ?? 0);
          const total = Number(gf.Tổng_triệu_hoán ?? 0);
          const stage = gf.Giai_đoạn || 'chờ';
          const pool = Array.isArray(gf.Ứng_viên) ? gf.Ứng_viên : [];
          const idx = Number(gf.Chỉ_số_chọn ?? -1);
          const roster = Array.isArray(gf.Anh_linh) ? gf.Anh_linh : [];
          const pendingList = (gf.Chờ_nhập || []).filter((x) => x && x.Trạng_thái === 'Chờ_nhập');

          const root = shared.frag('<div class="jp" data-sys="alchemy"></div>');

          appendPart(root, shared.lockBanner(lockMsg));
          appendPart(root, shared.head(gf, {
            mark: SVG_MARK,
            stats: [
              { k: 'pts', v: pts, u: '/100', label: 'Điểm' },
              { k: 'cnt', v: total, u: '', label: 'Đã triệu hoán' },
              { k: 'pend', v: pendingList.length, u: '', label: 'Chờ nhập' },
            ],
          }, kit));
          if (shared.bindToneEditor) shared.bindToneEditor(root, gf, kit);

          const pct = Math.min(100, Math.round((pts / 100) * 100));
          let hudHtml = `<div class="al-hud">
            <div class="al-top">
              <div class="al-title"><span class="al-dot"></span>Tinh Môn Thứ Nguyên</div>
              <span class="al-badge">${esc(stage === 'chờ' ? (pts >= 10 ? 'Đủ điểm · triệu hoán được' : 'Đang tích · +1 mỗi ngày') : 'Bước: ' + stage)}</span>
            </div>
            <div class="al-bar-wrap">
              <div class="al-bar-meta">
                <span>Nạp năng lượng (10 điểm chọn một trong năm · 20 điểm định chế)</span>
                <span><b>${pts}</b> / 100</span>
              </div>
              <div class="al-track"><div class="al-fill" style="width:${pct}%"></div></div>
            </div>`;

          if (stage === 'chờ') {
            hudHtml += `<div class="al-ctrl">
              <label class="al-mode" title="Bật lên thì AI chạy nền tự nghĩ nhân vật mới; lỗi thì tự quay về kho 200 nhân vật có sẵn">
                <input type="checkbox" data-act="toggle-ai" ${useAIMode ? 'checked' : ''} ${locked ? 'disabled' : ''}/>
                <span>AI tự nghĩ nhân vật</span>
              </label>
              <button type="button" class="al-btn" data-act="summon" ${locked || busy || pts < 10 ? 'disabled' : ''}>
                ${pts >= 10 ? '✦ Mở triệu hoán (10 điểm)' : 'Chưa đủ điểm (thiếu ' + (10 - pts) + ')'}
              </button>
            </div>
            <div style="margin-top:10px;">
              <button type="button" class="al-btn ghost" data-act="toggle-custom">🎨 Triệu hoán định chế (20 điểm) ▾</button>
            </div>
            <div class="al-custom-form" style="display:none;margin-top:8px;padding:10px;border:1px dashed rgba(251,191,36,0.4);border-radius:8px;background:rgba(8,15,34,0.7);">
              <div class="al-form-grid">
                <label>Tên<input data-cf="Tên" placeholder="Bắt buộc"/></label>
                <label>Xuất xứ<input data-cf="Xuất_xứ" placeholder="VD: Genshin Impact"/></label>
                <label>Danh hiệu<input data-cf="Danh_hiệu" placeholder="Khoảng 3-5 chữ"/></label>
                <label>Vai trò<input data-cf="Định_vị" placeholder="VD: hệ hoả cường công"/></label>
                <label>Võ hồn chính<input data-cf="Võ_hồn_chính" placeholder="Tên võ hồn cấp thần"/></label>
                <label>Võ hồn phụ<input data-cf="Võ_hồn_phụ" placeholder="Bỏ trống = một võ hồn"/></label>
                <label>Giới tính<select data-cf="Giới_tính"><option value="chưa định">chưa định</option><option value="nam">nam</option><option value="nữ">nữ</option></select></label>
                <label>Tính cách<input data-cf="Tính_cách" placeholder="Ngắn gọn"/></label>
                <label style="grid-column:1/-1;">Mô tả võ hồn chính<input data-cf="Mô_tả_võ_hồn_chính" placeholder="Hình thái và đặc điểm"/></label>
                <label style="grid-column:1/-1;">Mô tả võ hồn phụ<input data-cf="Mô_tả_võ_hồn_phụ" placeholder="Bỏ trống nếu không có võ hồn phụ"/></label>
              </div>
              <button type="button" class="al-btn" style="margin-top:8px;" data-act="custom-summon" ${locked || busy || pts < 20 ? 'disabled' : ''}>
                ${pts >= 20 ? '✦ Xác nhận định chế (20 điểm)' : 'Chưa đủ điểm (cần 20, đang có ' + pts + ')'}
              </button>
            </div>`;
          } else if (stage === 'chọn anh linh') {
            hudHtml += `<div style="font-size:12px;color:#bae6fd;margin-bottom:4px;">◈ Tinh Môn đã định vị ${pool.length} anh linh, đều có tiên thiên mãn hồn lực và võ hồn cấp thần. Chọn một người để lập khế ước:</div>
            <div class="al-grid">
              ${pool.map((c, i) => `
                <div class="al-card ${c.Võ_hồn_phụ ? 'twin' : ''}">
                  <div>
                    <div class="al-c-head">
                      <div>
                        <div class="al-c-name">${esc(c.Tên)}</div>
                        <div class="al-c-ori">${esc(c.Xuất_xứ)} · ${esc(c.Danh_hiệu)}</div>
                      </div>
                      <span class="al-tag ${c.Võ_hồn_phụ ? 'twin' : ''}">${esc(c.Nhãn || (c.Võ_hồn_phụ ? 'Song sinh thần hồn' : 'Võ hồn cấp thần'))}</span>
                    </div>
                    <div class="al-souls" style="margin:6px 0;">
                      <span class="al-soul">Võ hồn: ${esc(c.Võ_hồn_chính)}</span>
                      ${c.Võ_hồn_phụ ? `<span class="al-soul">Song sinh: ${esc(c.Võ_hồn_phụ)}</span>` : ''}
                    </div>
                    <div class="al-c-meta">${esc(c.Định_vị)}</div>
                    <div class="al-c-desc" style="margin-top:4px;">${esc(c.Mô_tả_võ_hồn_chính || '')}</div>
                  </div>
                  <button type="button" class="al-btn" style="width:100%;padding:6px 10px;font-size:12px;" data-act="pick" data-idx="${i}" ${locked || busy ? 'disabled' : ''}>Chọn anh linh này →</button>
                </div>
              `).join('')}
            </div>`;
          } else if (stage === 'chọn tuổi' && pool[idx]) {
            const picked = pool[idx];
            hudHtml += `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <div style="font-size:12px;color:#bae6fd;">
                Đã chọn: <b style="color:#fff;">${esc(picked.Tên)}</b> (${esc(picked.Xuất_xứ)} · ${esc(picked.Võ_hồn_chính)}${picked.Võ_hồn_phụ ? ' / ' + esc(picked.Võ_hồn_phụ) : ''})
              </div>
              <button type="button" class="al-btn ghost" data-act="back" ${locked || busy ? 'disabled' : ''}>← Chọn lại</button>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">◈ Chọn giới tính khi giáng lâm:</div>
            <div class="al-gender" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${['chưa định', 'nam', 'nữ'].map((g) => `
                <button type="button" class="al-btn ghost" data-act="pick-gender" data-g="${g}" ${locked || busy ? 'disabled' : ''}>${(pickedGender || picked.Giới_tính || 'chưa định') === g ? '●' : '○'} ${g}</button>
              `).join('')}
            </div>
            <div style="font-size:12px;color:#cbd5e1;">◈ Chọn tuổi ban đầu và tu vi tương ứng:</div>
            <div class="al-ages">
              ${AGE_MODES.map((m) => `
                <button type="button" class="al-age-btn" data-act="age" data-age="${m.age}" ${locked || busy ? 'disabled' : ''}>
                  <div class="al-age-y">${m.age} tuổi</div>
                  <div class="al-age-lv">${esc(m.rank)} · cấp ${m.min === m.max ? m.min : m.min + '~' + m.max}</div>
                  <div class="al-age-sub">${esc(m.ring)}</div>
                </button>
              `).join('')}
            </div>`;
          }
          hudHtml += '</div>';

          const hudEl = shared.frag(hudHtml);
          root.appendChild(hudEl);

          if (pendingList.length > 0) {
            const pendHtml = `<div class="al-roster">
              <div class="al-roster-h"><span>◈ Chờ nhập · chờ giáng lâm</span><span>${pendingList.length} mục</span></div>
              <div class="al-roster-list">
                ${pendingList.map((p) => `
                  <div class="al-r-item">
                    <div class="al-r-left">
                      <b>${esc(p.Tên || '')}</b>
                      <span style="color:#94a3b8;font-size:11px;">${esc(p.Xuất_xứ || '')}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>`;
            root.appendChild(shared.frag(pendHtml));
          }

          if (roster.length > 0) {
            const rosterHtml = `<div class="al-roster">
              <div class="al-roster-h"><span>◈ Hồ sơ anh linh</span><span>${roster.length} người</span></div>
              <div class="al-roster-list">
                ${roster.map((r, i) => `
                  <div class="al-r-item">
                    <div class="al-r-left">
                      <b>${esc(r.Tên)}</b>
                      <span style="color:#94a3b8;font-size:11px;">${esc(r.Xuất_xứ)}</span>
                      <span class="al-r-lv">${r.Tuổi} tuổi · ${esc(r.Cảnh_giới)} cấp ${r.Hồn_lực}</span>
                      <span style="color:#f9a8d4;font-size:11px;">⚧${esc(r.Giới_tính || 'chưa định')}</span>
                      <span style="color:#fde68a;font-size:11px;">♥${r.Độ_hảo_cảm ?? 200}</span>
                    </div>
                    <div class="al-r-soul">${esc(r.Võ_hồn_chính)}${r.Võ_hồn_phụ ? ' + ' + esc(r.Võ_hồn_phụ) : ''}</div>
                    <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${esc(r.Mô_tả_võ_hồn_chính || '')}${r.Võ_hồn_phụ && r.Mô_tả_võ_hồn_phụ ? ' · ' + esc(r.Mô_tả_võ_hồn_phụ) : ''}</div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                      <button type="button" class="al-btn ghost" data-act="gender" data-idx="${i}" ${locked || busy ? 'disabled' : ''}>⚧ Đổi giới tính</button>
                      <button type="button" class="al-btn ghost" data-act="edit-soul" data-idx="${i}" ${locked || busy ? 'disabled' : ''}>✎ Sửa võ hồn</button>
                    </div>
                    <div class="al-edit">
                      <label>Võ hồn chính<input data-es="Võ_hồn_chính" value="${esc(r.Võ_hồn_chính)}"/></label>
                      <label>Võ hồn phụ<input data-es="Võ_hồn_phụ" value="${esc(r.Võ_hồn_phụ || '')}" placeholder="Bỏ trống = một võ hồn"/></label>
                      <label style="grid-column:1/-1;">Mô tả võ hồn chính<input data-es="Mô_tả_võ_hồn_chính" value="${esc(r.Mô_tả_võ_hồn_chính || '')}"/></label>
                      <label style="grid-column:1/-1;">Mô tả võ hồn phụ<input data-es="Mô_tả_võ_hồn_phụ" value="${esc(r.Mô_tả_võ_hồn_phụ || '')}" placeholder="Bỏ trống nếu không có"/></label>
                      <button type="button" class="al-btn" style="grid-column:1/-1;" data-act="save-soul" data-idx="${i}" ${locked || busy ? 'disabled' : ''}>Lưu võ hồn (10 điểm)</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>`;
            root.appendChild(shared.frag(rosterHtml));
          }

          appendPart(root, shared.tasks(gf, stat));
          appendPart(root, shared.ledger(gf));
          appendPart(root, shared.caveat());

          if (flashMsg && shared.toast) {
            shared.toast(root, flashMsg);
            flashMsg = '';
          }
          if (flashBurst && shared.burst) {
            flashBurst = false;
            setTimeout(() => {
              const w = hudEl.clientWidth || 240;
              shared.burst(hudEl, w / 2, 70, ['#38bdf8', '#a78bfa', '#fbbf24'], kit);
            }, 30);
          }

          const aiCheck = hudEl.querySelector('[data-act="toggle-ai"]');
          if (aiCheck) {
            aiCheck.addEventListener('change', () => {
              useAIMode = Boolean(aiCheck.checked);
            });
          }

          const runAct = async (actionName, payload, onDone) => {
            if (locked || busy) return;
            busy = true;
            try {
              const res = await act(actionName, payload);
              busy = false;
              if (!res || !res.ok) {
                if (shared.toast) shared.toast(root, (res && res.why) || 'Thao tác thất bại');
                return;
              }
              if (onDone) onDone(res);
              if (typeof syncBar === 'function') syncBar();
            } finally {
              busy = false;
            }
          };

          const summonBtn = hudEl.querySelector('[data-act="summon"]');
          if (summonBtn) {
            summonBtn.addEventListener('click', () => {
              if (useAIMode && shared.toast) shared.toast(root, 'AI đang nghĩ 5 anh linh, chờ một chút...');
              runAct('summon', { useAI: useAIMode }, (res) => {
                flashMsg = res.mode === 'ai' ? 'AI đã nghĩ xong, hãy chọn một trong năm!' : 'Tinh Môn đã mở, hãy chọn một trong năm anh linh!';
                flashBurst = true;
              });
            });
          }

          hudEl.querySelectorAll('[data-act="pick"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number(btn.getAttribute('data-idx'));
              runAct('selectCandidate', { index: i }, (res) => {
                flashMsg = `Đã chọn ${res.name}, hãy chọn hình thái tuổi!`;
              });
            });
          });

          const backBtn = hudEl.querySelector('[data-act="back"]');
          if (backBtn) {
            backBtn.addEventListener('click', () => {
              runAct('backToPool', {}, () => {
                pickedGender = '';
                flashMsg = 'Đã quay lại danh sách anh linh';
              });
            });
          }

          hudEl.querySelectorAll('[data-act="age"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const age = Number(btn.getAttribute('data-age'));
              runAct('confirmAge', { age, Giới_tính: pickedGender || (pool[idx] && pool[idx].Giới_tính) || 'chưa định' }, (res) => {
                pickedGender = '';
                flashMsg = `Khế ước thành lập! ${res.name} (${res.age} tuổi · ${res.rank} cấp ${res.level}${res.twin ? ' · song sinh' : ''}) đã vào kho chờ nhập!`;
                flashBurst = true;
              });
            });
          });

          hudEl.querySelectorAll('[data-act="pick-gender"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              pickedGender = btn.getAttribute('data-g');
              hudEl.querySelectorAll('[data-act="pick-gender"]').forEach((b) => {
                const g = b.getAttribute('data-g');
                b.textContent = (g === pickedGender ? '● ' : '○ ') + g;
              });
            });
          });

          const customToggle = hudEl.querySelector('[data-act="toggle-custom"]');
          if (customToggle) {
            customToggle.addEventListener('click', () => {
              const form = hudEl.querySelector('.al-custom-form');
              if (form) form.style.display = (form.style.display === 'none' || !form.style.display) ? 'block' : 'none';
            });
          }

          const customSummonBtn = hudEl.querySelector('[data-act="custom-summon"]');
          if (customSummonBtn) {
            customSummonBtn.addEventListener('click', () => {
              const pick = (sel) => {
                const el = hudEl.querySelector(`[data-cf="${sel}"]`);
                return el ? el.value.trim() : '';
              };
              runAct('customSummon', {
                Tên: pick('Tên'),
                Xuất_xứ: pick('Xuất_xứ'),
                Danh_hiệu: pick('Danh_hiệu'),
                Định_vị: pick('Định_vị'),
                Võ_hồn_chính: pick('Võ_hồn_chính'),
                Võ_hồn_phụ: pick('Võ_hồn_phụ'),
                Giới_tính: pick('Giới_tính'),
                Tính_cách: pick('Tính_cách'),
                Mô_tả_võ_hồn_chính: pick('Mô_tả_võ_hồn_chính'),
                Mô_tả_võ_hồn_phụ: pick('Mô_tả_võ_hồn_phụ'),
              }, (res) => {
                flashMsg = `Đã định chế ${res.name}, hãy chọn hình thái tuổi!`;
                flashBurst = true;
              });
            });
          }

          root.querySelectorAll('[data-act="gender"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number(btn.getAttribute('data-idx'));
              runAct('toggleGender', { index: i }, (res) => {
                flashMsg = `${res.name} đã đổi giới tính thành ${res.gender}`;
              });
            });
          });

          root.querySelectorAll('[data-act="edit-soul"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const item = btn.closest('.al-r-item');
              const edit = item && item.querySelector('.al-edit');
              if (edit) edit.style.display = (edit.style.display === 'none' || !edit.style.display) ? 'grid' : 'none';
            });
          });

          root.querySelectorAll('[data-act="save-soul"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number(btn.getAttribute('data-idx'));
              const item = btn.closest('.al-r-item');
              const val = (sel) => {
                const el = item && item.querySelector(`[data-es="${sel}"]`);
                return el ? el.value.trim() : '';
              };
              runAct('updateSoul', {
                index: i,
                Võ_hồn_chính: val('Võ_hồn_chính'),
                Võ_hồn_phụ: val('Võ_hồn_phụ'),
                Mô_tả_võ_hồn_chính: val('Mô_tả_võ_hồn_chính'),
                Mô_tả_võ_hồn_phụ: val('Mô_tả_võ_hồn_phụ'),
              }, (res) => {
                flashMsg = `Đã cập nhật võ hồn của ${res.name}`;
              });
            });
          });

          return root;
        },
      },
    };
  },
});
// 斗罗远程正文结束
