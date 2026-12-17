**Spec:** `docs/specs/library.md`

# Plan: thư viện câu lạc bộ đọc sách

Mục tiêu: làm bốn lệnh của hợp đồng `docs/contract.md` (`books`, `borrow`, `return`, `overdue`) và lệnh mới `search <từ khóa>` của spec, qua đủ 38 tiêu chí chấp nhận, theo quy ước trong `AGENTS.md`.

## Cách làm chung

- Mọi mã nằm trong `src/app.js`, không tạo tệp mã mới. Mỗi lệnh là một hàm nhỏ nhận mảng tham số sau tên lệnh, trả `{ code: 0, lines }` khi thành công hoặc `{ code: 1, errors: [một câu] }` khi lỗi (không có `lines`). `run(params)` tra tên lệnh trong bảng `COMMANDS`. Khối `if (require.main === module)` và dòng `module.exports = { run, USAGE }` giữ nguyên.
- Dữ liệu đọc bên trong hàm lệnh bằng `readData` (không đọc lúc nạp mô-đun). Chỉ `borrow` và `return` gọi `writeData('loans', ...)`, và chỉ sau khi đã qua mọi bước kiểm lỗi.
- Hôm nay lấy bằng `today()` một lần trong hàm lệnh cần ngày; tính ngày bằng `addDays`, `daysBetween`; in ngày bằng `formatDate`.
- Câu in ra và câu lỗi chép đúng từng chữ từ `docs/contract.md` và spec.
- Không thêm tệp test: `npm test` giữ 18 ca hợp đồng như `AGENTS.md` ghi; tiêu chí của spec kiểm bằng `node scripts/try.js` đúng như spec viết.
- Lệnh ở dòng Run chạy trong Git Bash, đứng ở gốc repo (cú pháp `TODAY=... node ...` là của bash). `scripts/try.js` in kết quả của app rồi dòng `mã thoát N`; khi nối lệnh bằng `+`, trước kết quả của mỗi lệnh có dòng tiêu đề `$ node src/app.js ...`.
- Expected của `git status --short` giả định plan này và các task trước đã được commit trước khi bắt đầu task.
- Mỗi task chỉ sửa đúng tệp ghi ở mục **Files:**. Không sửa `data/`, `test/contract.test.js`, `docs/contract.md`, `docs/specs/library.md`, `scripts/try.js`, `package.json`; không `npm install`; không `git add`, `git commit`.

## Tiêu chí của spec và task kiểm

| Tiêu chí | Task kiểm |
|---|---|
| 1 | Task 1 |
| 2, 3, 4, 5, 6, 7, 8, 9, 13 | Task 2 (tiêu chí 2 chạy lại ở Task 3) |
| 10, 11, 12, 14 | Task 3 |
| 15, 16, 17, 18, 19, 20, 21 | Task 4 |
| 22, 23, 24 | Task 5 |
| 26, 28, 34, 35, 36, 38 | Task 6 (26, 28, 34 chạy lại ở Task 7) |
| 27, 29, 30, 31, 32, 33, 37 | Task 7 |
| 25 | Task 8 |
| Bốn lệnh đúng hợp đồng (`npm test` qua 18/18) | Task 5, chạy lại ở Task 6, 7, 8 |
| Mã thoát 1: một câu bằng `console.error`, không in gì bằng `console.log` | `npm test` cho bốn lệnh; Task 6 cho `search` |
| `search` chỉ đọc, không ghi dữ liệu | Task 6 |
| Khối cách dùng thêm một dòng ở cuối, căn cột như các dòng cũ | Task 8 |

---

### Task 1: Bảng lệnh và lệnh `books`

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: không có (task đầu tiên).
- Produces:
  - `COMMANDS`: bảng tên lệnh → hàm lệnh. `run(params)` lấy `params[0]` làm tên lệnh, phần còn lại làm `args`, tra bằng `Object.hasOwn(COMMANDS, tên)`; không gõ lệnh hoặc lệnh không có (kể cả tên như `constructor`) thì trả `{ code: 1, errors: USAGE }`.
  - `isOpen(loan)`: `true` khi `return_date` là `null`.
  - `availableCopies(book, loans)`: `copies` trừ số phiếu chưa trả của sách đó (quy định 2 của hợp đồng).
  - `listBooks()`: hàm của lệnh `books`, đăng ký với khóa `books`.

**Các bước:**

**Bước 1.** Ghi chú: trước task này `run` chưa có lệnh nào, nên lệnh nào cũng in khối cách dùng 5 dòng và thoát mã 1.

**Bước 2.** Sửa `src/app.js`: lấy `readData` từ `./store`; viết `isOpen`, `availableCopies`, `listBooks` (đọc `books` và `loans`, mỗi sách một dòng `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>` theo thứ tự trong `books.json`, sách còn 0 bản vẫn in `còn 0/<số bản>`); viết lại `run` như mục Produces và sửa chú thích "Chưa làm lệnh nào..." của `run` cho khớp.

**Bước 3.** Kiểm tiêu chí 1.

Run: `node scripts/try.js books`

Expected: in đúng các dòng sau:

```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

**Bước 4.** Kiểm lệnh lạ vẫn in cách dùng, kể cả tên trùng thuộc tính có sẵn của object.

Run: `node scripts/try.js delete-all`

Expected: khối cách dùng 5 dòng (dòng đầu `Cách dùng:`, dòng cuối là dòng của `overdue`) rồi `mã thoát 1`.

Run: `node scripts/try.js constructor`

Expected: khối cách dùng 5 dòng (dòng đầu `Cách dùng:`, dòng cuối là dòng của `overdue`) rồi `mã thoát 1`.

**Bước 5.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 4`, `ℹ fail 14`. Bốn ca qua: `books: mọi sách theo thứ tự trong dữ liệu, số bản còn`, `borrow: báo lỗi thì dữ liệu giữ nguyên`, `không gõ lệnh: in cách dùng`, `lệnh lạ: in cách dùng`.

**Bước 6.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 7.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 2 khi chưa được duyệt.

---

### Task 2: Lệnh `borrow`: tạo phiếu, kiểm thiếu tham số, không có sách, không có bạn đọc, hết bản

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 1: `COMMANDS`, `availableCopies(book, loans)`, `listBooks()` (để kiểm tiêu chí 4).
- Produces:
  - `fail(message)`: trả `{ code: 1, errors: [message] }`.
  - `cleanCode(text)`: chữ đã bỏ khoảng trắng hai đầu (`''` khi không gõ).
  - `findByCode(list, text)`: phần tử có `code` trùng `cleanCode(text)` không phân biệt hoa thường, không có thì `undefined`.
  - `nextLoanCode(loans)`: `PM` + (số lớn nhất trong mọi mã phiếu, kể cả phiếu đã trả, cộng 1) viết đủ 3 chữ số.
  - `borrowBook(args)`: hàm của lệnh `borrow`, đăng ký với khóa `borrow`. Thứ tự kiểm ở task này: thiếu tham số → không có sách → không có bạn đọc → hết bản (Task 3 chèn hai bước giữa "không có bạn đọc" và "hết bản").

**Các bước:**

**Bước 1.** Ghi chú: trước task này lệnh `borrow` chưa có trong `COMMANDS`, nên `borrow` còn in khối cách dùng và thoát mã 1.

**Bước 2.** Sửa `src/app.js`: lấy thêm `writeData` từ `./store` và `today`, `addDays`, `formatDate` từ `./dates`; viết `fail`, `cleanCode`, `findByCode`, `nextLoanCode`, `borrowBook`:

- Mã sách là `cleanCode(args[0])`, mã bạn đọc là `cleanCode(args[1])`. Một trong hai rỗng (không gõ, hoặc chỉ có khoảng trắng) → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`.
- Không tìm thấy sách → `Không có sách <mã sách đã gõ, đã bỏ khoảng trắng hai đầu>`.
- Không tìm thấy bạn đọc → `Không có bạn đọc <mã bạn đọc đã gõ, đã bỏ khoảng trắng hai đầu>`.
- `availableCopies` của sách nhỏ hơn 1 → `Sách <mã sách trong dữ liệu> đã hết bản`.
- Hợp lệ: thêm vào cuối `loans` phiếu `{ code, book, reader, borrow_date, due_date, return_date }` với mã từ `nextLoanCode`, mã sách và mã bạn đọc lấy từ dữ liệu, `borrow_date` là hôm nay, `due_date` là `addDays(hôm nay, 14)`, `return_date` là `null`; ghi bằng `writeData('loans', loans)`; in `Đã tạo phiếu <mã phiếu>: <mã sách> cho <mã bạn đọc>, hạn trả <formatDate(due_date)>`.

**Bước 3.** Kiểm tạo phiếu (tiêu chí 2, 3).

Run: `node scripts/try.js borrow S03 BD05`

Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0` (tiêu chí 2).

Run: `node scripts/try.js borrow s03 bd05`

Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0` (tiêu chí 3).

**Bước 4.** Kiểm phiếu được ghi lại và mã phiếu tăng dần (tiêu chí 4, 5).

Run: `node scripts/try.js borrow S03 BD05 + books`

Expected: in đúng các dòng sau (tiêu chí 4):

```text
$ node src/app.js borrow S03 BD05
Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
mã thoát 0
$ node src/app.js books
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js borrow S03 BD05 + borrow S06 BD01`

Expected: in đúng các dòng sau (tiêu chí 5):

```text
$ node src/app.js borrow S03 BD05
Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
mã thoát 0
$ node src/app.js borrow S06 BD01
Đã tạo phiếu PM011: S06 cho BD01, hạn trả 01/01/2027
mã thoát 0
```

**Bước 5.** Kiểm các lỗi của task này (tiêu chí 6, 7, 8, 9, 13).

Run: `node scripts/try.js borrow S01`

Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` rồi `mã thoát 1` (tiêu chí 6).

Run: `node scripts/try.js borrow S99 BD01`

Expected: `Không có sách S99` rồi `mã thoát 1` (tiêu chí 7).

Run: `node scripts/try.js borrow S01 bd09`

Expected: `Không có bạn đọc bd09` rồi `mã thoát 1` (tiêu chí 8).

Run: `node scripts/try.js borrow S99 BD09`

Expected: `Không có sách S99` rồi `mã thoát 1` (tiêu chí 9).

Run: `node scripts/try.js borrow S02 BD05`

Expected: `Sách S02 đã hết bản` rồi `mã thoát 1` (tiêu chí 13).

**Bước 6.** Kiểm thêm theo hợp đồng: mã có khoảng trắng hai đầu, hôm nay khác 18/12, mã chỉ có khoảng trắng.

Run: `node scripts/try.js borrow " s03 " " bd05 "`

Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0`.

Run: `TODAY=2026-12-20 node scripts/try.js borrow S03 BD01`

Expected: `Đã tạo phiếu PM010: S03 cho BD01, hạn trả 03/01/2027` rồi `mã thoát 0`.

Run: `node scripts/try.js borrow " " BD01`

Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` rồi `mã thoát 1`.

**Bước 7.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 10`, `ℹ fail 8`. Tám ca trượt: `borrow: bạn đọc có sách quá hạn`, `borrow: bạn đọc đang mượn 3 cuốn` (Task 3), bốn ca `return` (Task 4), hai ca `overdue` (Task 5).

**Bước 8.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 9.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 3 khi chưa được duyệt.

---

### Task 3: Lệnh `borrow`: kiểm sách quá hạn và giới hạn 3 cuốn

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 1: `isOpen(loan)`, `listBooks()` (để kiểm tiêu chí 14); Task 2: `borrowBook(args)`, `fail(message)`.
- Produces:
  - `isOverdue(loan, day)`: `true` khi phiếu chưa trả và `daysBetween(loan.due_date, day)` lớn hơn 0 (hạn trả đúng `day` thì chưa quá hạn).
  - `borrowBook(args)` kiểm đủ 6 bước theo đúng thứ tự bảng lỗi của hợp đồng.

**Các bước:**

**Bước 1.** Ghi chú: sau Task 2, `borrow` chưa kiểm sách quá hạn và giới hạn 3 cuốn, nên `borrow S05 BD04` và `borrow S03 BD03` vẫn tạo phiếu; task này đổi hai trường hợp đó thành lỗi.

**Bước 2.** Sửa `src/app.js`: lấy thêm `daysBetween` từ `./dates`; viết `isOverdue`; trong `borrowBook`, sau bước "không có bạn đọc" và trước bước "hết bản", chèn theo thứ tự:

- Bạn đọc có phiếu `isOverdue(phiếu, hôm nay)` → `<mã bạn đọc trong dữ liệu> có sách quá hạn, cần trả trước khi mượn`.
- Bạn đọc có từ 3 phiếu `isOpen` trở lên → `<mã bạn đọc trong dữ liệu> đang mượn 3 cuốn, không mượn thêm được`.

**Bước 3.** Kiểm tiêu chí 10, 11, 12.

Run: `node scripts/try.js borrow S05 BD04`

Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1` (tiêu chí 10).

Run: `node scripts/try.js borrow S03 BD03`

Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` rồi `mã thoát 1` (tiêu chí 11).

Run: `node scripts/try.js borrow S02 BD03`

Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` rồi `mã thoát 1` (tiêu chí 12).

**Bước 4.** Kiểm báo lỗi thì dữ liệu giữ nguyên (tiêu chí 14).

Run: `node scripts/try.js borrow S03 BD03 + books`

Expected: in đúng các dòng sau:

```text
$ node src/app.js borrow S03 BD03
BD03 đang mượn 3 cuốn, không mượn thêm được
mã thoát 1
$ node src/app.js books
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

**Bước 5.** Chạy lại tiêu chí 2 (phiếu PM008 hạn trả đúng hôm nay chưa tính là quá hạn).

Run: `node scripts/try.js borrow S03 BD05`

Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0`.

**Bước 6.** Kiểm thêm thứ tự kiểm và hôm nay khác 18/12.

Run: `node scripts/try.js borrow S02 BD04`

Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1` (quá hạn báo trước hết bản).

Run: `TODAY=2026-12-25 node scripts/try.js borrow S01 BD03`

Expected: `BD03 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1` (PM004 hạn 24/12 đã quá hạn; quá hạn báo trước "đang mượn 3 cuốn").

Run: `TODAY=2026-12-20 node scripts/try.js borrow S03 BD05`

Expected: `BD05 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1` (PM008 hạn 18/12).

**Bước 7.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 12`, `ℹ fail 6`. Sáu ca trượt: bốn ca `return` (Task 4), hai ca `overdue` (Task 5).

**Bước 8.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 9.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 4 khi chưa được duyệt.

---

### Task 4: Lệnh `return`

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 1: `COMMANDS`; Task 2: `fail(message)`, `cleanCode(text)`, `findByCode(list, text)`.
- Produces:
  - `returnLoan(args)`: hàm của lệnh `return`, đăng ký với khóa `return`.

**Các bước:**

**Bước 1.** Ghi chú: trước task này lệnh `return` chưa có trong `COMMANDS`, nên `return` còn in khối cách dùng và thoát mã 1.

**Bước 2.** Sửa `src/app.js`: viết `returnLoan`, kiểm theo đúng thứ tự:

- Mã phiếu là `cleanCode(args[0])`; rỗng → `Cách dùng: node src/app.js return <mã phiếu>`.
- Không tìm thấy phiếu → `Không có phiếu <mã phiếu đã gõ, đã bỏ khoảng trắng hai đầu>`.
- `return_date` khác `null` → `Phiếu <mã phiếu trong dữ liệu> đã trả ngày <formatDate(return_date)>`.
- Hợp lệ: đặt `return_date` là hôm nay, ghi bằng `writeData('loans', loans)`, in `Đã trả phiếu <mã phiếu>: <mã sách> của <mã bạn đọc>`; nếu `daysBetween(due_date, hôm nay)` lớn hơn 0 thì thêm ` (trễ <số ngày> ngày)` vào cuối câu.

**Bước 3.** Kiểm trả hợp lệ (tiêu chí 15, 16, 17).

Run: `node scripts/try.js return PM004`

Expected: `Đã trả phiếu PM004: S03 của BD03` rồi `mã thoát 0` (tiêu chí 15).

Run: `node scripts/try.js return PM003`

Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` rồi `mã thoát 0` (tiêu chí 16).

Run: `node scripts/try.js return " pm004 "`

Expected: `Đã trả phiếu PM004: S03 của BD03` rồi `mã thoát 0` (tiêu chí 17).

**Bước 4.** Kiểm các lỗi (tiêu chí 18, 19, 20, 21).

Run: `node scripts/try.js return PM001`

Expected: `Phiếu PM001 đã trả ngày 02/12/2026` rồi `mã thoát 1` (tiêu chí 18).

Run: `node scripts/try.js return pm999`

Expected: `Không có phiếu pm999` rồi `mã thoát 1` (tiêu chí 19).

Run: `node scripts/try.js return`

Expected: `Cách dùng: node src/app.js return <mã phiếu>` rồi `mã thoát 1` (tiêu chí 20).

Run: `node scripts/try.js return PM004 + return PM004`

Expected: in đúng các dòng sau (tiêu chí 21):

```text
$ node src/app.js return PM004
Đã trả phiếu PM004: S03 của BD03
mã thoát 0
$ node src/app.js return PM004
Phiếu PM004 đã trả ngày 18/12/2026
mã thoát 1
```

**Bước 5.** Kiểm thêm: trả đúng ngày hạn, hôm nay khác 18/12, mã gõ chữ thường của phiếu đã trả.

Run: `node scripts/try.js return PM008`

Expected: `Đã trả phiếu PM008: S01 của BD05` rồi `mã thoát 0` (hạn 18/12, trả đúng ngày hạn thì không ghi trễ).

Run: `TODAY=2026-12-25 node scripts/try.js return PM004`

Expected: `Đã trả phiếu PM004: S03 của BD03 (trễ 1 ngày)` rồi `mã thoát 0`.

Run: `node scripts/try.js return pm001`

Expected: `Phiếu PM001 đã trả ngày 02/12/2026` rồi `mã thoát 1`.

**Bước 6.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 16`, `ℹ fail 2`. Hai ca trượt: `overdue: phiếu quá hạn, hạn sớm trước`, `overdue: trả hết thì không còn phiếu quá hạn` (Task 5).

**Bước 7.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 8.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 5 khi chưa được duyệt.

---

### Task 5: Lệnh `overdue`

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 1: `COMMANDS`; Task 3: `isOverdue(loan, day)`; Task 4: `returnLoan(args)` (để kiểm tiêu chí 23).
- Produces:
  - `listOverdue()`: hàm của lệnh `overdue`, đăng ký với khóa `overdue`.

**Các bước:**

**Bước 1.** Ghi chú: trước task này lệnh `overdue` chưa có trong `COMMANDS`, nên `overdue` còn in khối cách dùng và thoát mã 1.

**Bước 2.** Sửa `src/app.js`: viết `listOverdue`:

- Lấy các phiếu `isOverdue(phiếu, hôm nay)`, xếp hạn sớm trước (so hai `due_date` bằng `daysBetween`), cùng hạn thì theo mã phiếu.
- Mỗi phiếu một dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <formatDate(due_date)> | trễ <daysBetween(due_date, hôm nay)> ngày`.
- Không có phiếu nào thì in một dòng `Không có phiếu quá hạn`. Mã thoát 0 ở cả hai trường hợp.

**Bước 3.** Kiểm tiêu chí 22.

Run: `node scripts/try.js overdue`

Expected: in đúng các dòng sau:

```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```

**Bước 4.** Kiểm tiêu chí 23.

Run: `node scripts/try.js return PM003 + return PM009 + overdue`

Expected: in đúng các dòng sau:

```text
$ node src/app.js return PM003
Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)
mã thoát 0
$ node src/app.js return PM009
Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)
mã thoát 0
$ node src/app.js overdue
Không có phiếu quá hạn
mã thoát 0
```

**Bước 5.** Kiểm tiêu chí 24.

Run: `TODAY=2026-12-23 node scripts/try.js overdue`

Expected: in đúng các dòng sau:

```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 13 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 8 ngày
PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 5 ngày
PM002 | S02 | BD01 | hạn 22/12/2026 | trễ 1 ngày
mã thoát 0
```

**Bước 6.** Chạy bộ test hợp đồng (bốn lệnh đúng hợp đồng).

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.

**Bước 7.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 8.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 6 khi chưa được duyệt.

---

### Task 6: Lệnh `search`: từ khóa, khớp không phân biệt hoa thường, in còn hoặc hết

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 1: `COMMANDS`, `availableCopies(book, loans)`; Task 2: `fail(message)`; Task 4: `returnLoan(args)` (để kiểm tiêu chí 38).
- Produces:
  - `foldText(text)`: chữ dùng để so khớp. Ở task này chỉ đổi sang chữ thường; Task 7 thêm bỏ dấu và `đ` thành `d`.
  - `searchBooks(args)`: hàm của lệnh `search`, đăng ký với khóa `search`.

**Các bước:**

**Bước 1.** Ghi chú: trước task này lệnh `search` chưa có trong `COMMANDS`, nên `search` còn in khối cách dùng và thoát mã 1.

**Bước 2.** Sửa `src/app.js`: viết `foldText` (tạm: chữ thường) và `searchBooks`:

- Từ khóa: nối mọi phần tử của `args` bằng dấu cách, tách theo khoảng trắng, bỏ phần rỗng, nối lại bằng đúng một dấu cách.
- Từ khóa rỗng → `Cách dùng: node src/app.js search <từ khóa>`, trả lỗi trước khi đọc dữ liệu.
- Đọc `books` và `loans`; giữ sách mà `foldText(tên sách)` hoặc `foldText(tên tác giả)` chứa `foldText(từ khóa)`. So từng trường riêng (không nối tên sách với tên tác giả), dùng `includes`, không dựng RegExp từ từ khóa; giữ thứ tự trong `books.json`.
- Mỗi sách khớp một dòng: số bản còn từ `availableCopies` lớn hơn hoặc bằng 1 → `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`; còn lại → `<mã> | <tên> | <tác giả> | hết 0/<số bản>`.
- Không sách nào khớp → một dòng `Không có sách nào khớp "<từ khóa đã nối>"` (giữ dấu, giữ hoa thường như đã gõ), mã thoát 0.
- Không gọi `writeData`.

**Bước 3.** Kiểm có sách khớp (tiêu chí 26, 28, 38).

Run: `node scripts/try.js search dữ liệu`

Expected: in đúng các dòng sau (tiêu chí 26):

```text
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js search JAVA`

Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` rồi `mã thoát 0` (tiêu chí 28).

Run: `node scripts/try.js return PM009 + search web`

Expected: in đúng các dòng sau (tiêu chí 38):

```text
$ node src/app.js return PM009
Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)
mã thoát 0
$ node src/app.js search web
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 1/1
mã thoát 0
```

**Bước 4.** Kiểm không khớp và thiếu từ khóa (tiêu chí 34, 35, 36).

Run: `node scripts/try.js search "  Lập   Trình  Web  "`

Expected: `Không có sách nào khớp "Lập Trình Web"` rồi `mã thoát 0` (tiêu chí 34).

Run: `node scripts/try.js search`

Expected: `Cách dùng: node src/app.js search <từ khóa>` rồi `mã thoát 1` (tiêu chí 35).

Run: `node scripts/try.js search "   "`

Expected: `Cách dùng: node src/app.js search <từ khóa>` rồi `mã thoát 1` (tiêu chí 36).

**Bước 5.** Kiểm lỗi của `search` chỉ in bằng `console.error` (lệnh chỉ đọc nên chạy thẳng `node src/app.js` được), và từ khóa có ký tự đặc biệt.

Run: `node src/app.js search 2>/dev/null; echo "mã thoát $?"`

Expected: đúng một dòng `mã thoát 1` (không có gì in bằng `console.log`).

Run: `node src/app.js search "   " 2>&1 >/dev/null`

Expected: đúng một dòng `Cách dùng: node src/app.js search <từ khóa>`.

Run: `node scripts/try.js search "c++"`

Expected: `Không có sách nào khớp "c++"` rồi `mã thoát 0`.

**Bước 6.** Kiểm `search` không ghi dữ liệu: chạy trên một bản sao tạm rồi so với `data/` (`writeData` ghi lại sẽ đổi cách xuống dòng của tệp nên `diff` thấy ngay).

Run: `D=$(mktemp -d); cp data/*.json "$D"; APP_DATA="$D" node src/app.js search web; diff -r data "$D" && echo "dữ liệu không đổi"; rm -rf "$D"`

Expected: hai dòng `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết 0/1` và `dữ liệu không đổi`.

**Bước 7.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.

**Bước 8.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 9.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 7 khi chưa được duyệt.

---

### Task 7: `search` khớp không phân biệt dấu, `đ` coi như `d`

**Files:**

- Modify: `src/app.js`

**Interfaces:**

- Consumes: Task 6: `foldText(text)`, `searchBooks(args)`; Task 2: `borrowBook(args)` (để kiểm tiêu chí 37).
- Produces:
  - `foldText(text)` bản đủ: tách dấu bằng `normalize('NFD')`, bỏ các dấu kết hợp trong khoảng U+0300–U+036F, đổi `đ` và `Đ` thành `d`, đổi sang chữ thường. Chữ ký giữ nguyên; `searchBooks` không sửa.

**Các bước:**

**Bước 1.** Ghi chú: sau Task 6, `foldText` chỉ đổi sang chữ thường, nên từ khóa gõ không dấu như `du lieu` chưa khớp sách nào.

**Bước 2.** Sửa `foldText` trong `src/app.js` như mục Produces. Hàm áp cho cả từ khóa lẫn tên sách, tên tác giả (đã có từ Task 6), nên chữ gõ dạng dựng sẵn hay dạng tổ hợp đều khớp.

**Bước 3.** Kiểm gõ không dấu, tên tác giả, chữ `đ` (tiêu chí 27, 29, 30).

Run: `node scripts/try.js search du lieu`

Expected: in đúng các dòng sau (tiêu chí 27):

```text
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js search hung`

Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` rồi `mã thoát 0` (tiêu chí 29).

Run: `node scripts/try.js search duc`

Expected: `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2` rồi `mã thoát 0` (tiêu chí 30).

**Bước 4.** Kiểm khớp ở cả hai trường và cụm nhiều chữ (tiêu chí 31, 32, 33).

Run: `node scripts/try.js search thi`

Expected: in đúng các dòng sau (tiêu chí 31):

```text
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết 0/1
mã thoát 0
```

Run: `node scripts/try.js search co so du lieu`

Expected: `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` rồi `mã thoát 0` (tiêu chí 32).

Run: `node scripts/try.js search du lieu co so`

Expected: `Không có sách nào khớp "du lieu co so"` rồi `mã thoát 0` (tiêu chí 33).

**Bước 5.** Kiểm số bản còn theo phiếu mới mượn (tiêu chí 37).

Run: `node scripts/try.js borrow S04 BD05 + search co so du lieu`

Expected: in đúng các dòng sau:

```text
$ node src/app.js borrow S04 BD05
Đã tạo phiếu PM010: S04 cho BD05, hạn trả 01/01/2027
mã thoát 0
$ node src/app.js search co so du lieu
S04 | Cơ sở dữ liệu | Phạm Thị Lan | hết 0/2
mã thoát 0
```

**Bước 6.** Chạy lại tiêu chí 26, 28, 34 sau khi đổi `foldText`.

Run: `node scripts/try.js search dữ liệu`

Expected: hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` rồi `mã thoát 0`.

Run: `node scripts/try.js search JAVA`

Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` rồi `mã thoát 0`.

Run: `node scripts/try.js search "  Lập   Trình  Web  "`

Expected: `Không có sách nào khớp "Lập Trình Web"` rồi `mã thoát 0`.

**Bước 7.** Kiểm thêm: không khớp xuyên từ tên sách sang tên tác giả; `Đ` hoa trong từ khóa.

Run: `node scripts/try.js search du lieu pham`

Expected: `Không có sách nào khớp "du lieu pham"` rồi `mã thoát 0`.

Run: `node scripts/try.js search "ĐỨC"`

Expected: `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2` rồi `mã thoát 0`.

**Bước 8.** Chạy bộ test hợp đồng.

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.

**Bước 9.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng một dòng `M src/app.js`.

**Bước 10.** Dừng để người làm đọc diff (`git diff src/app.js`). Không commit, không làm Task 8 khi chưa được duyệt.

---

### Task 8: Dòng cách dùng của `search` và lệnh thử trong `AGENTS.md`

**Files:**

- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**

- Consumes: Task 6: khóa `search` trong `COMMANDS`; Task 7: khớp không dấu (lệnh thử `search du lieu` ghi vào `AGENTS.md` cho ra hai sách).
- Produces:
  - Phần tử mới ở cuối `USAGE`: `  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả`.
  - Một gạch đầu dòng lệnh thử `search` trong mục `## Lệnh` của `AGENTS.md`.

**Các bước:**

**Bước 1.** Ghi chú: trước task này khối cách dùng có 5 dòng, dòng cuối là dòng của `overdue`, chưa có dòng của `search`.

**Bước 2.** Sửa `src/app.js`: thêm vào cuối mảng `USAGE` đúng chuỗi ở mục Produces (2 dấu cách đầu dòng, 16 dấu cách giữa `<từ khóa>` và `tìm`, mô tả bắt đầu ở cột 50 như bốn dòng cũ).

**Bước 3.** Sửa `AGENTS.md`: thêm một gạch đầu dòng ngay sau dòng `- Thử ngày khác: ...` trong mục `## Lệnh`, đúng chữ: ``- `node scripts/try.js search du lieu`: thử lệnh tìm sách theo tên sách hoặc tác giả (không phân biệt dấu, hoa thường); lệnh chỉ đọc.``

**Bước 4.** Kiểm tiêu chí 25.

Run: `node scripts/try.js delete-all`

Expected: in đúng các dòng sau:

```text
Cách dùng:
  node src/app.js books                           danh sách sách và số bản còn
  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày
  node src/app.js return <mã phiếu>               trả sách
  node src/app.js overdue                         phiếu quá hạn chưa trả
  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả
mã thoát 1
```

**Bước 5.** Kiểm dòng mới đúng từng chữ và căn cột như các dòng cũ.

Run: `node -e "console.log(JSON.stringify(require('./src/app.js').USAGE.at(-1)))"`

Expected: `"  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả"`

Run: `node -e "const { USAGE } = require('./src/app.js'); console.log(USAGE.slice(1).map(l => l.indexOf(l.trim().split(/\s{2,}/)[1])).join(' '))"`

Expected: `50 50 50 50 50`

**Bước 6.** Kiểm lệnh thử trong `AGENTS.md`.

Run: `grep -n "try.js search" AGENTS.md`

Expected: đúng một dòng, bắt đầu bằng `11:` (ngay sau dòng `- Thử ngày khác: ...` ở dòng 10, trong mục `## Lệnh`).

Run: `node scripts/try.js search du lieu`

Expected: hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` rồi `mã thoát 0`.

**Bước 7.** Chạy bộ test hợp đồng (ca "không gõ lệnh" và "lệnh lạ" vẫn qua với khối cách dùng 6 dòng).

Run: `npm test 2>&1 | grep -E "(tests|pass|fail) [0-9]+$"`

Expected: ba dòng `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.

**Bước 8.** Kiểm phạm vi thay đổi.

Run: `git status --short`

Expected: đúng hai dòng `M AGENTS.md` và `M src/app.js`.

**Bước 9.** Dừng để người làm đọc diff (`git diff AGENTS.md src/app.js`). Không commit.
