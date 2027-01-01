// 斗罗远程正文 liwe-guard.js 4.1.11
// Vô hiệu hoá thẻ <...> mà LLM viết bên trong khối suy diễn <liwe>...</liwe>.
// Nguồn API đã đối chiếu: SillyTavern 1.19.1, Tavern Helper (JS-Slash-Runner) 4.13.2.

const TEN_NUT = 'Sửa thẻ trong liwe';

/** Thẻ -> 'thẻ'. Dấu < > lẻ (ví dụ "<100 từ", "a -> b") -> ＜ ＞ để giữ nghĩa so sánh. */
function goDauNgoac(noiDung) {
  return noiDung
    .replace(/<([/!?]?[\p{L}_][^<>\n]{0,200})>/gu, "'$1'")
    .replace(/</g, '＜')
    .replace(/>/g, '＞');
}

/**
 * Vị trí </liwe> đóng khối thật, -1 nếu khối chưa đóng.
 * AI có thể nhắc </liwe> ngay trong suy diễn, nên không lấy thẻ đóng đầu tiên. Thẻ thật là
 * </liwe> cuối cùng mà phía sau vẫn còn <content>. Tin không có <content> thì lấy thẻ đóng
 * đầu tiên nằm cuối dòng, rồi mới tới thẻ đóng đầu tiên bất kỳ.
 */
function timTheDong(vanBan, tu) {
  // Dừng trước khối <liwe> thứ hai (nếu có) để không gộp chính văn của khối đầu vào suy diễn.
  const khoiSau = vanBan.slice(tu).search(/<\/content>\s*(?:<(?!\/?liwe>)[\s\S]*?)?\n<liwe>[ \t]*\r?\n/i);
  const phanSau = khoiSau < 0 ? vanBan.slice(tu) : vanBan.slice(tu, tu + khoiSau);

  const chinhVan = phanSau.toLowerCase().lastIndexOf('<content>');
  let viTri = chinhVan < 0 ? -1 : phanSau.slice(0, chinhVan).toLowerCase().lastIndexOf('</liwe>');
  if (viTri < 0) viTri = phanSau.search(/<\/liwe>[ \t]*(?:\r?\n|$)/i);
  if (viTri < 0) viTri = phanSau.search(/<\/liwe>/i);
  return viTri < 0 ? -1 : tu + viTri;
}

/** Chỉ đổi phần giữa <liwe> và </liwe>; mọi thứ bên ngoài giữ nguyên từng ký tự. */
function lamSachLiwe(vanBan) {
  const theMo = /<liwe>/gi;
  let ketQua = '';
  let daChep = 0;
  let khop;
  while ((khop = theMo.exec(vanBan)) !== null) {
    const batDau = theMo.lastIndex;
    const ketThuc = timTheDong(vanBan, batDau);
    if (ketThuc < 0) break;
    ketQua += vanBan.slice(daChep, batDau) + goDauNgoac(vanBan.slice(batDau, ketThuc));
    daChep = ketThuc;
    theMo.lastIndex = ketThuc + '</liwe>'.length;
  }
  return ketQua + vanBan.slice(daChep);
}

/** Chạy ngay khi AI viết xong, trước MVU và các script khác. */
async function xuLyTinMoi(messageId) {
  const tin = getChatMessages(messageId, { role: 'assistant' })[0];
  if (!tin) return;
  const moi = lamSachLiwe(tin.message);
  if (moi === tin.message) return;

  await setChatMessages([{ message_id: messageId, message: moi }], { refresh: 'none' });

  // Khi streaming, tầng đã được vẽ bằng văn bản cũ nên phải vẽ lại phần chữ.
  // Không dùng refresh 'affected' vì nó phát thêm một sự kiện "đã vẽ xong",
  // khiến script khác (ví dụ tạo ảnh) có thể chạy hai lần cho cùng một tầng.
  const khungChu = retrieveDisplayedMessage(messageId);
  if (khungChu.length > 0) {
    khungChu.html(formatAsDisplayedMessage(moi, { message_id: messageId }));
  }
}

/**
 * Giữ nguyên chỗ đang đọc trong lúc vẽ lại. Các khung làm đẹp nạp dần rồi mới đủ chiều cao,
 * nên phải canh lại liên tục vài giây; người dùng tự cuộn hay chạm thì thôi ngay.
 */
async function giuChoDangDoc(viec) {
  const khung = window.parent.document.querySelector('#chat');
  if (!khung) return viec();

  const dinh = () => khung.getBoundingClientRect().top;
  const oCuoi = khung.scrollHeight - khung.scrollTop - khung.clientHeight < 5;
  const moc = [...khung.querySelectorAll('.mes')].find(tang => tang.getBoundingClientRect().bottom > dinh());
  const lech = moc ? moc.getBoundingClientRect().top - dinh() : 0;
  const canh = () => {
    if (oCuoi) khung.scrollTop = khung.scrollHeight;
    else if (moc?.isConnected) khung.scrollTop += moc.getBoundingClientRect().top - dinh() - lech;
  };

  let dung = false;
  const thoi = () => { dung = true; };
  const thaoTac = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  thaoTac.forEach(ten => window.parent.addEventListener(ten, thoi, { capture: true, passive: true }));
  try {
    await viec();
    const het = Date.now() + 4000;
    while (!dung && Date.now() < het) {
      canh();
      await new Promise(xong => setTimeout(xong, 50));
    }
  } finally {
    thaoTac.forEach(ten => window.parent.removeEventListener(ten, thoi, { capture: true }));
  }
}

/** Nút bấm: sửa trang đang hiện của mọi tầng AI trong đoạn chat đang mở. */
async function suaCaDoanChat() {
  const canSua = getChatMessages('0-{{lastMessageId}}', { role: 'assistant' })
    .map(tin => ({ message_id: tin.message_id, cu: tin.message, message: lamSachLiwe(tin.message) }))
    .filter(tin => tin.message !== tin.cu)
    .map(({ message_id, message }) => ({ message_id, message }));
  if (canSua.length === 0) {
    toastr.info('Không có tầng nào cần sửa.', TEN_NUT);
    return;
  }
  await setChatMessages(canSua, { refresh: 'none' });
  toastr.success(`Đã sửa ${canSua.length} tầng.`, TEN_NUT);

  // Chỉ vẽ lại các tầng vừa sửa đang có trên màn hình. Nạp lại cả đoạn chat (refresh 'all')
  // làm trang nhảy khỏi chỗ đang đọc. MESSAGE_UPDATED là tín hiệu SillyTavern phát khi người
  // dùng tự sửa một tầng, nên script làm đẹp vẽ lại mà không tưởng là có tin mới.
  await giuChoDangDoc(async () => {
    for (const { message_id, message } of canSua) {
      const khungChu = retrieveDisplayedMessage(message_id);
      if (khungChu.length === 0) continue;
      khungChu.html(formatAsDisplayedMessage(message, { message_id }));
      await eventEmit(tavern_events.MESSAGE_UPDATED, message_id);
    }
  });
}

eventMakeFirst(tavern_events.MESSAGE_RECEIVED, xuLyTinMoi);
eventOn(getButtonEvent(TEN_NUT), suaCaDoanChat);
// 斗罗远程正文结束
