// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên sách hoặc tác giả',
];

// Lỗi do người dùng gõ: đúng một câu, không có lines, mã thoát 1.
function fail(message) {
  return { code: 1, errors: [message] };
}

// Mã người dùng gõ, đã bỏ khoảng trắng hai đầu ('' khi không gõ).
function cleanCode(text) {
  return String(text ?? '').trim();
}

// Phần tử có code trùng mã đã gõ (không phân biệt hoa thường); không có thì undefined.
function findByCode(list, text) {
  const code = cleanCode(text).toUpperCase();
  return list.find(item => item.code.toUpperCase() === code);
}

// Mã phiếu mới = số lớn nhất trong mọi mã phiếu (kể cả phiếu đã trả) cộng 1, đủ 3 chữ số (quy định 5).
function nextLoanCode(loans) {
  const max = Math.max(0, ...loans.map(loan => Number(loan.code.slice(2))));
  return 'PM' + String(max + 1).padStart(3, '0');
}

// Phiếu chưa trả: return_date là null.
function isOpen(loan) {
  return loan.return_date === null;
}

// Phiếu quá hạn vào ngày day: chưa trả và due_date trước day (hạn trả đúng day thì chưa quá hạn, quy định 4).
function isOverdue(loan, day) {
  return isOpen(loan) && daysBetween(loan.due_date, day) > 0;
}

// Số bản còn của một sách = copies trừ số phiếu chưa trả của sách đó (quy định 2 của hợp đồng).
function availableCopies(book, loans) {
  return book.copies - loans.filter(loan => loan.book === book.code && isOpen(loan)).length;
}

// Lệnh books: mỗi sách một dòng theo thứ tự trong books.json, kèm số bản còn.
function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book =>
    `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`);
  return { code: 0, lines };
}

// Lệnh borrow <mã sách> <mã bạn đọc>: kiểm lỗi theo thứ tự bảng lỗi của hợp đồng, hợp lệ thì thêm phiếu mới.
function borrowBook(args) {
  const bookText = cleanCode(args[0]);
  const readerText = cleanCode(args[1]);
  if (!bookText || !readerText) return fail('Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>');

  const book = findByCode(readData('books'), bookText);
  if (!book) return fail(`Không có sách ${bookText}`);
  const reader = findByCode(readData('readers'), readerText);
  if (!reader) return fail(`Không có bạn đọc ${readerText}`);

  const loans = readData('loans');
  const day = today();
  const readerLoans = loans.filter(loan => loan.reader === reader.code);
  if (readerLoans.some(loan => isOverdue(loan, day))) return fail(`${reader.code} có sách quá hạn, cần trả trước khi mượn`);
  if (readerLoans.filter(isOpen).length >= 3) return fail(`${reader.code} đang mượn 3 cuốn, không mượn thêm được`);
  if (availableCopies(book, loans) < 1) return fail(`Sách ${book.code} đã hết bản`);

  const loan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: day,
    due_date: addDays(day, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loan.code}: ${loan.book} cho ${loan.reader}, hạn trả ${formatDate(loan.due_date)}`],
  };
}

// Lệnh return <mã phiếu>: kiểm lỗi theo thứ tự bảng lỗi của hợp đồng, hợp lệ thì ghi return_date là hôm nay.
function returnLoan(args) {
  const loanText = cleanCode(args[0]);
  if (!loanText) return fail('Cách dùng: node src/app.js return <mã phiếu>');

  const loans = readData('loans');
  const loan = findByCode(loans, loanText);
  if (!loan) return fail(`Không có phiếu ${loanText}`);
  if (!isOpen(loan)) return fail(`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`);

  const day = today();
  loan.return_date = day;
  writeData('loans', loans);
  const late = daysBetween(loan.due_date, day);
  const lateText = late > 0 ? ` (trễ ${late} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateText}`] };
}

// Lệnh overdue: mỗi phiếu quá hạn một dòng, hạn sớm trước (cùng hạn thì theo mã phiếu).
function listOverdue() {
  const day = today();
  const overdue = readData('loans')
    .filter(loan => isOverdue(loan, day))
    .sort((a, b) => daysBetween(b.due_date, a.due_date) || a.code.localeCompare(b.code));
  if (overdue.length === 0) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = overdue.map(loan =>
    `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, day)} ngày`);
  return { code: 0, lines };
}

// Chữ dùng để so khớp khi tìm sách: bỏ dấu (tách bằng NFD, bỏ dấu kết hợp U+0300–U+036F), đ/Đ thành d, đổi sang chữ thường.
function foldText(text) {
  return String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

// Lệnh search <từ khóa>: sách có tên sách hoặc tên tác giả chứa cả cụm từ khóa, theo thứ tự trong books.json.
function searchBooks(args) {
  const keyword = args.join(' ').split(/\s+/).filter(Boolean).join(' ');
  if (!keyword) return fail('Cách dùng: node src/app.js search <từ khóa>');

  const books = readData('books');
  const loans = readData('loans');
  const target = foldText(keyword);
  const found = books.filter(book => foldText(book.name).includes(target) || foldText(book.author).includes(target));
  if (found.length === 0) return { code: 0, lines: [`Không có sách nào khớp "${keyword}"`] };
  const lines = found.map(book => {
    const available = availableCopies(book, loans);
    const status = available >= 1 ? `còn ${available}/${book.copies}` : `hết 0/${book.copies}`;
    return `${book.code} | ${book.name} | ${book.author} | ${status}`;
  });
  return { code: 0, lines };
}

// Bảng tên lệnh -> hàm lệnh (nhận mảng tham số sau tên lệnh).
const COMMANDS = {
  books: listBooks,
  borrow: borrowBook,
  return: returnLoan,
  overdue: listOverdue,
  search: searchBooks,
};

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Không gõ lệnh, hoặc lệnh không có trong COMMANDS: trả cách dùng, mã thoát 1.
function run(params) {
  const [name, ...args] = params;
  if (!Object.hasOwn(COMMANDS, name)) return { code: 1, errors: USAGE };
  return COMMANDS[name](args);
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
