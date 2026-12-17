# AGENTS.md: repo library (thư viện câu lạc bộ Đọc sách)

Chương trình dòng lệnh Node thuần (CommonJS) quản lý mượn trả sách. Hợp đồng 4 lệnh `books`, `borrow`, `return`, `overdue` nằm ở `docs/contract.md`: câu in ra, câu lỗi, mã thoát phải đúng từng chữ.

## Lệnh

- `npm test`: chạy bộ test hợp đồng `test/contract.test.js` (18 ca), hôm nay đặt sẵn 18/12/2026.
- `node scripts/try.js books`: chạy thử một lệnh trên bản sao của `data/`, in kết quả rồi dòng `mã thoát N`; dữ liệu thật không đổi.
- `node scripts/try.js borrow S03 BD05 + books`: nối nhiều lệnh bằng dấu `+`, chạy lần lượt trên cùng một bản sao.
- Thử ngày khác: `TODAY=2026-12-23 node scripts/try.js overdue` (đặt biến TODAY trước lệnh thử).
- `node scripts/try.js search du lieu`: thử lệnh tìm sách theo tên sách hoặc tác giả (không phân biệt dấu, hoa thường); lệnh chỉ đọc.
- Luôn thử lệnh ghi dữ liệu (borrow, return) bằng `node scripts/try.js`, không chạy thẳng `node src/app.js` lên `data/`.

## Cấu trúc thư mục

- `src/app.js`: hàm `run(params)` nhận mảng chữ sau `node src/app.js`, trả `{ code, lines, errors }`; mảng `USAGE` là khối cách dùng.
- `src/store.js`: `readData(name)`, `writeData(name, data)` đọc ghi `data/<name>.json` (hoặc thư mục trong `APP_DATA`).
- `src/dates.js`: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`.
- `data/`: dữ liệu thật của thư viện (`books`, `readers`, `loans`), đúng tới 18/12/2026.
- `docs/contract.md`: hợp đồng cố định của đề. Spec đã duyệt ở `docs/specs/library.md`, plan ở `docs/plans/library.md`.
- `scripts/try.js`: chạy thử trên bản sao dữ liệu. `test/contract.test.js`: test hợp đồng của người soạn.

## Quy ước code

- Đọc, ghi dữ liệu chỉ qua `readData`, `writeData` của `src/store.js`; không dùng `fs` trực tiếp trong `src/app.js`.
- Hôm nay chỉ lấy qua `today()` của `src/dates.js`; không gọi `new Date()` để lấy ngày hiện tại. Tính ngày bằng `addDays`, `daysBetween`.
- Ngày lưu dạng YYYY-MM-DD; in cho người đọc bằng `formatDate` (dd/mm/yyyy).
- Câu in ra và câu lỗi chép đúng từng chữ từ `docs/contract.md` (và spec cho lệnh mới); không thêm dấu chấm, không đổi chữ.
- Thành công: trả `lines`, mã thoát 0. Lỗi do người dùng gõ: trả đúng một dòng trong `errors`, không có `lines`, mã thoát 1, không ghi dữ liệu.
- Kiểm lỗi theo đúng thứ tự trong bảng lỗi của hợp đồng; gặp lỗi đầu tiên thì dừng.
- Mã sách, mã bạn đọc, mã phiếu: bỏ khoảng trắng hai đầu, so không phân biệt hoa thường; câu in ra dùng mã viết hoa như trong dữ liệu; câu "Không có ..." in lại chữ người dùng gõ (đã bỏ khoảng trắng).
- Thêm lệnh mới thì thêm một dòng vào `USAGE`, và thêm lệnh thử vào mục Lệnh của tệp này.
- Giữ mã gọn trong `src/`, mỗi lệnh một hàm nhỏ; không chép mã từ bài thực hành khác vào repo.

## Không được làm

- Không sửa tay dữ liệu trong `data/` (kể cả khi thử lệnh); thử lệnh ghi dữ liệu bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không sửa spec đã duyệt `docs/specs/library.md` khi làm task.
- Không cài gói npm (`npm install`), không thêm thư viện ngoài: chỉ dùng mô-đun có sẵn của Node.
- Không tự chạy `git add`, `git commit`, `git push`: người làm tự đọc diff rồi mới commit.
- Không làm thêm việc ngoài task được giao (không làm trước task sau, không "tiện tay" sửa chỗ khác).
- Không mở trình duyệt, không dựng giao diện minh họa.
