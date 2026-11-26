# ST-DLDL: Vũ trụ Đấu La (bản Việt), script và worldbook tải từ xa

Kho này chứa phần nặng của thẻ SillyTavern **Vũ trụ Đấu La** bản Việt (dựa trên 斗罗宇宙 2.0). Thẻ bản
"remote" chỉ nặng khoảng 1 MB: khi mở, các script Tavern Helper trong thẻ tải thân script ở đây qua jsDelivr, và
trang mở đầu tải rồi cài worldbook Việt.

## Cách dùng

1. Nhập thẻ `Dau-La-Dai-Luc-vi-remote.png` vào SillyTavern (cần Tavern Helper và MVU như bản thường).
2. Mở chat mới. Trang mở đầu báo worldbook chưa cài: bấm **Tải về và cài đặt** (khoảng 10 MB tải về). Worldbook
   được lưu với tên `Vũ trụ Đấu La` và gắn vào thẻ.
3. Lần đầu cần mạng tới jsDelivr (testingcf / cdn / fastly). Sau đó trình duyệt dùng bản đã tải, vẫn cần mạng mỗi
   khi tải lại trang để lấy script.

Không vào được jsDelivr thì dùng bản thẻ đầy đủ (worldbook và script nhúng sẵn trong PNG).

## Cập nhật

Thẻ ghi cứng phiên bản tối thiểu. `channels.json` trên nhánh `main` ghi phiên bản mới nhất của mỗi đại phiên
bản (`{"1": "1.0.x"}`): bản vá cùng đại phiên bản được dùng ngay khi tải lại trang, không cần nhập lại thẻ.
Worldbook có bản mới thì trang mở đầu hiện nút **Cập nhật**: mục nào bạn đã sửa sẽ được giữ nguyên.

## Nội dung

- `dist/<tên>.js`: thân các script (đánh dấu đầu / cuối để bộ tải kiểm tra file tải về đủ và đúng phiên bản)
- `dist/book/manifest.json`, `dist/book/part-NN.json`: worldbook chia phần, có mã băm từng phần
- `channels.json`: phiên bản hiện hành; `releases.json`: các bản đã phát hành; `book-history.json`: mã băm mọi
  thân entry đã phát hành (để cập nhật không ghi đè mục người chơi đã sửa)

Mỗi bản phát hành là một git tag (`1.0.0`, `1.0.1`, …); jsDelivr phục vụ `gh/TheZackNova/ST-DLDL@<tag>/dist/…`.
Thẻ gốc 斗罗宇宙 thuộc tác giả gốc; đây là bản dịch Việt kèm các tính năng bổ sung của bản Việt.
