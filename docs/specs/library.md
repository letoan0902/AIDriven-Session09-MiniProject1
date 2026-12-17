# Spec: thư viện câu lạc bộ đọc sách

Người duyệt: Lê Toàn · Trạng thái: đã duyệt

## User story

1. Là chị Ngọc, người giữ thư viện câu lạc bộ, mình muốn ghi mượn, trả sách bằng chương trình theo đúng quy định của câu lạc bộ (hạn trả 14 ngày, giữ tối đa 3 cuốn, đang có sách quá hạn thì không mượn thêm), để không phải ghi sổ tay.
2. Là chị Ngọc, mình muốn xem lúc nào cũng được danh sách phiếu quá hạn kèm số ngày trễ, để không phải đợi cuối tuần dò sổ mới biết ai giữ sách quá hạn.
3. Là chị Ngọc, mình muốn gõ một chữ (có dấu hay không dấu, hoa hay thường) để tìm sách theo tên sách hoặc tên tác giả và biết ngay sách còn hay hết, để trả lời ngay khi các bạn nhắn hỏi thư viện có sách về chủ đề nào hay của tác giả nào.

## Tiêu chí chấp nhận

Mọi tiêu chí chạy trên dữ liệu gốc trong `data/`, hôm nay 18/12/2026 (mặc định của `scripts/try.js`), trừ tiêu chí ghi rõ biến TODAY. Lệnh nối bằng `+` chạy lần lượt trên cùng một bản sao, chỉ so kết quả của lệnh cuối. Mã thoát 1 nghĩa là in đúng một câu bằng `console.error`, không in gì bằng `console.log`, dữ liệu không đổi.

Bốn lệnh `books`, `borrow`, `return`, `overdue` làm đúng `docs/contract.md` (giữ nguyên). Lệnh mới `search <từ khóa>` theo các quy tắc sau:

- Từ khóa: các chữ sau `search` tách theo khoảng trắng rồi nối lại, cách nhau một dấu cách (bỏ khoảng trắng hai đầu và khoảng trắng thừa giữa các chữ).
- Khớp: so không phân biệt hoa thường, không phân biệt dấu, `đ` coi như `d`. Cả cụm từ khóa, đúng thứ tự, nằm liền trong tên sách hoặc trong tên tác giả của một sách (một đoạn của chữ cũng khớp). Từ khóa ngắn khớp thừa thì vẫn in.
- Có sách khớp: in bằng `console.log` mỗi sách một dòng, theo thứ tự trong `books.json` (không sắp xếp, không phân trang), mã thoát 0. Sách còn ít nhất 1 bản: `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`. Sách hết bản: `<mã> | <tên> | <tác giả> | hết 0/<số bản>`. Số bản còn tính theo quy định 2 của hợp đồng.
- Không sách nào khớp: in bằng `console.log` câu `Không có sách nào khớp "<từ khóa>"`, mã thoát 0. Từ khóa in lại đúng chữ đã gõ (giữ dấu, giữ hoa thường), sau khi nối như trên.
- Thiếu từ khóa (không gõ, hoặc chỉ có khoảng trắng): in bằng `console.error` câu `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
- Lệnh chỉ đọc, không ghi dữ liệu.
- Khối cách dùng thêm một dòng ở cuối, căn cột như các dòng cũ: `  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả`.

### Danh sách sách: `books`

1. Mọi sách theo thứ tự trong dữ liệu, kèm số bản còn: `node scripts/try.js books` → tám dòng `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0

### Mượn sách: `borrow`

2. Mượn hợp lệ (BD05 có phiếu PM008 hạn trả đúng hôm nay, chưa tính là quá hạn): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0
3. Mã gõ chữ thường: `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0
4. Phiếu được ghi lại, sách bớt một bản: `node scripts/try.js borrow S03 BD05 + books` → lệnh cuối in dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0
5. Mã phiếu mới tăng dần: `node scripts/try.js borrow S03 BD05 + borrow S06 BD01` → lệnh cuối in `Đã tạo phiếu PM011: S06 cho BD01, hạn trả 01/01/2027` → mã thoát 0
6. Thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1
7. Không có sách: `node scripts/try.js borrow S99 BD01` → `Không có sách S99` → mã thoát 1
8. Không có bạn đọc, in lại đúng chữ đã gõ: `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1
9. Thứ tự kiểm: không có sách báo trước không có bạn đọc: `node scripts/try.js borrow S99 BD09` → `Không có sách S99` → mã thoát 1
10. Bạn đọc có sách quá hạn: `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1
11. Bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1
12. Thứ tự kiểm: đang giữ 3 cuốn báo trước sách hết bản: `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1
13. Sách hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1
14. Báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S03 BD03 + books` → lệnh cuối in dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0

### Trả sách: `return`

15. Trả đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0
16. Trả trễ hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0
17. Mã chữ thường, có khoảng trắng hai đầu: `node scripts/try.js return " pm004 "` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0
18. Phiếu đã trả: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1
19. Không có phiếu, in lại đúng chữ đã gõ: `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1
20. Thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1
21. Trả hai lần cùng một phiếu: `node scripts/try.js return PM004 + return PM004` → lệnh cuối in `Phiếu PM004 đã trả ngày 18/12/2026` → mã thoát 1

### Phiếu quá hạn: `overdue`

22. Phiếu quá hạn, hạn sớm trước: `node scripts/try.js overdue` → hai dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0
23. Trả hết thì không còn phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → lệnh cuối in `Không có phiếu quá hạn` → mã thoát 0
24. Hôm nay khác (biến TODAY): `TODAY=2026-12-23 node scripts/try.js overdue` → bốn dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 13 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 8 ngày`, `PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 5 ngày`, `PM002 | S02 | BD01 | hạn 22/12/2026 | trễ 1 ngày` → mã thoát 0

### Cách dùng

25. Lệnh lạ in khối cách dùng có dòng của lệnh mới: `node scripts/try.js delete-all` → dòng đầu `Cách dùng:`, dòng cuối có `tìm sách theo tên sách hoặc tác giả` → mã thoát 1

### Tìm sách: lệnh mới `search`

26. Tìm theo tên sách, gõ có dấu, giữ thứ tự trong dữ liệu: `node scripts/try.js search dữ liệu` → hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0
27. Gõ không dấu: `node scripts/try.js search du lieu` → hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0
28. Không phân biệt hoa thường, một đoạn của chữ cũng khớp: `node scripts/try.js search JAVA` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0
29. Tìm theo tên tác giả, gõ không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0
30. Chữ đ coi như chữ d: `node scripts/try.js search duc` → `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2` → mã thoát 0
31. Một từ khóa khớp tên tác giả sách này và tên sách sách kia: `node scripts/try.js search thi` → hai dòng `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` và `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết 0/1` → mã thoát 0
32. Cụm nhiều chữ nằm liền, đúng thứ tự: `node scripts/try.js search co so du lieu` → `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0
33. Cụm sai thứ tự thì không khớp: `node scripts/try.js search du lieu co so` → `Không có sách nào khớp "du lieu co so"` → mã thoát 0
34. Không khớp, bỏ khoảng trắng thừa, in lại đúng chữ đã gõ: `node scripts/try.js search "  Lập   Trình  Web  "` → `Không có sách nào khớp "Lập Trình Web"` → mã thoát 0
35. Thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1
36. Từ khóa chỉ có khoảng trắng: `node scripts/try.js search "   "` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1
37. Số bản còn theo phiếu mới mượn: `node scripts/try.js borrow S04 BD05 + search co so du lieu` → lệnh cuối in `S04 | Cơ sở dữ liệu | Phạm Thị Lan | hết 0/2` → mã thoát 0
38. Số bản còn theo phiếu vừa trả: `node scripts/try.js return PM009 + search web` → lệnh cuối in `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 1/1` → mã thoát 0

## Ngoài phạm vi

- Sửa hợp đồng `docs/contract.md` hay đổi kết quả của bốn lệnh `books`, `borrow`, `return`, `overdue` (ví dụ thêm tên bạn đọc vào `overdue`).
- Thêm trường chủ đề, thể loại vào `books.json`; sửa tay dữ liệu trong `data/`.
- Tìm theo mã sách, mã bạn đọc hay trường khác ngoài tên sách và tên tác giả; khớp mọi chữ không theo thứ tự, khớp chữ bất kỳ, tìm gần đúng, sửa lỗi gõ, xếp hạng mức độ khớp.
- Lọc chỉ sách còn bản, sắp xếp, phân trang, giới hạn số dòng; lọc bớt kết quả thừa của từ khóa ngắn.
- Thêm, sửa, xóa sách hoặc bạn đọc (chị Ngọc tự sửa tệp); gia hạn phiếu; đặt trước sách; phạt trễ hạn.
- Nhắc hạn tự động (gửi tin nhắn, email); giao diện web hay đồ họa; nhiều người dùng cùng lúc.
- Không có tiêu chí riêng cho hai trường hợp sau, vẫn làm đúng hợp đồng: không gõ lệnh nào (lệnh thử tự in cách dùng của chính nó nên kiểm bằng ca "không gõ lệnh" của `npm test`); hai phiếu quá hạn cùng hạn thì theo mã phiếu (dữ liệu mẫu không có hai phiếu chưa trả cùng hạn).
