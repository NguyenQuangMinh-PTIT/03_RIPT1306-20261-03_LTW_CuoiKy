import XLSX from 'xlsx';

const BAN_DO_DO_KHO = {
  de: 'de',
  dễ: 'de',
  easy: 'de',
  trung_binh: 'trung_binh',
  'trung binh': 'trung_binh',
  'trung bình': 'trung_binh',
  tb: 'trung_binh',
  medium: 'trung_binh',
  kho: 'kho',
  khó: 'kho',
  hard: 'kho',
};

const BAN_DO_LOAI_CAU_HOI = {
  mot_dap_an: 'mot_dap_an',
  'mot dap an': 'mot_dap_an',
  'một đáp án': 'mot_dap_an',
  single: 'mot_dap_an',
  nhieu_dap_an: 'nhieu_dap_an',
  'nhieu dap an': 'nhieu_dap_an',
  'nhiều đáp án': 'nhieu_dap_an',
  multiple: 'nhieu_dap_an',
};

const chuanHoaKhoaCot = (tenCot) =>
  String(tenCot || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
/*
 * [GHI CHÚ HÀM]: chuanHoaKhoaCot
 * - Chức năng: Chuẩn hóa tiêu đề cột từ file Excel/CSV (bỏ dấu tiếng Việt, chữ thường, gạch dưới) để nhận diện linh hoạt tên cột người dùng đặt.
 * - Kiến thức áp dụng: Unicode Normalization (String.prototype.normalize('NFD')), Regular Expression (RegExp), ES6 Arrow Function.
 */

const layGiaTriCot = (dongDaChuanHoa, danhSachTenCot) => {
  for (const tenCot of danhSachTenCot) {
    if (
      dongDaChuanHoa[tenCot] !== undefined &&
      dongDaChuanHoa[tenCot] !== null &&
      String(dongDaChuanHoa[tenCot]).trim() !== ''
    ) {
      return String(dongDaChuanHoa[tenCot]).trim();
    }
  }
  return '';
};
/*
 * [GHI CHÚ HÀM]: layGiaTriCot
 * - Chức năng: Lấy giá trị từ một dòng Excel theo nhiều bí danh cột (ví dụ: noi_dung / cau_hoi / question), giúp file nhập linh hoạt hơn.
 * - Kiến thức áp dụng: ES6 for...of loop, Defensive Programming xử lý null/undefined/chuỗi rỗng.
 */

export const phanTichTepCauHoiExcelCSV = (boDemTep, monHocId, nguoiTaoId) => {
  const laTepExcelNhiPhan =
    boDemTep.length >= 2 &&
    ((boDemTep[0] === 0x50 && boDemTep[1] === 0x4b) ||
      (boDemTep[0] === 0xd0 && boDemTep[1] === 0xcf));

  const soLamViec = laTepExcelNhiPhan
    ? XLSX.read(boDemTep, { type: 'buffer', codepage: 65001 })
    : XLSX.read(boDemTep.toString('utf8').replace(/^\uFEFF/, ''), { type: 'string' });
  const tenTrangDau = soLamViec.SheetNames[0];

  if (!tenTrangDau) {
    return {
      danhSachHopLe: [],
      danhSachLoi: [{ dong: 0, loi: 'File không chứa trang tính (sheet) nào' }],
    };
  }

  const trangTinh = soLamViec.Sheets[tenTrangDau];
  const cacDongTho = XLSX.utils.sheet_to_json(trangTinh, { defval: '' });

  const danhSachHopLe = [];
  const danhSachLoi = [];

  cacDongTho.forEach((dongTho, chiSo) => {
    const soDongExcel = chiSo + 2;
    const dongChuan = Object.entries(dongTho).reduce((ketQua, [khoa, giaTri]) => {
      return { ...ketQua, [chuanHoaKhoaCot(khoa)]: giaTri };
    }, {});

    const noiDung = layGiaTriCot(dongChuan, ['noi_dung', 'cau_hoi', 'noi_dung_cau_hoi', 'question']);
    const doKhoTho = layGiaTriCot(dongChuan, ['do_kho', 'muc_do', 'difficulty']).toLowerCase();
    const loaiTho = layGiaTriCot(dongChuan, ['loai_cau_hoi', 'loai', 'type']).toLowerCase();
    const dapAnDungTho = layGiaTriCot(dongChuan, ['dap_an_dung', 'ket_qua', 'correct_answer', 'dap_an']);
    const giaiThich = layGiaTriCot(dongChuan, ['giai_thich', 'explanation']);
    const diemTho = layGiaTriCot(dongChuan, ['diem', 'score']);

    const danhSachChuCai = ['A', 'B', 'C', 'D', 'E', 'F'];
    const cacDapAnTho = danhSachChuCai
      .map((kyTu) => {
        const khoaThuong = kyTu.toLowerCase();
        const text = layGiaTriCot(dongChuan, [
          `dap_an_${khoaThuong}`,
          `phuong_an_${khoaThuong}`,
          `option_${khoaThuong}`,
          khoaThuong,
        ]);
        return text ? { kyTu, noiDung: text } : null;
      })
      .filter(Boolean);

    if (!noiDung || noiDung.length < 5) {
      danhSachLoi.push({
        dong: soDongExcel,
        loi: 'Nội dung câu hỏi bị trống hoặc ngắn hơn 5 ký tự',
      });
      return;
    }

    if (cacDapAnTho.length < 2) {
      danhSachLoi.push({
        dong: soDongExcel,
        loi: 'Câu hỏi phải có ít nhất 2 phương án trả lời (tối thiểu cột dap_an_a và dap_an_b)',
      });
      return;
    }

    const tapKyTuDung = new Set(
      dapAnDungTho
        .toUpperCase()
        .split(/[,;|/\s]+/)
        .map((kyTu) => kyTu.trim())
        .filter(Boolean)
    );

    const danhSachDapAn = cacDapAnTho.map((muc) => ({
      noiDung: muc.noiDung,
      laDapAnDung: tapKyTuDung.has(muc.kyTu),
    }));

    const soDapAnDung = danhSachDapAn.filter((dapAn) => dapAn.laDapAnDung).length;
    if (soDapAnDung === 0) {
      danhSachLoi.push({
        dong: soDongExcel,
        loi: `Không xác định được đáp án đúng hợp lệ (giá trị hiện tại: "${dapAnDungTho}")`,
      });
      return;
    }

    const loaiCauHoi =
      BAN_DO_LOAI_CAU_HOI[loaiTho] || (soDapAnDung > 1 ? 'nhieu_dap_an' : 'mot_dap_an');

    if (loaiCauHoi === 'mot_dap_an' && soDapAnDung !== 1) {
      danhSachLoi.push({
        dong: soDongExcel,
        loi: 'Câu hỏi loại mot_dap_an chỉ được phép có đúng 1 đáp án đúng',
      });
      return;
    }

    const doKho = BAN_DO_DO_KHO[doKhoTho] || 'trung_binh';
    const diem = diemTho && !Number.isNaN(Number(diemTho)) && Number(diemTho) >= 0.25
      ? Number(diemTho)
      : 1;

    danhSachHopLe.push({
      monHoc: monHocId,
      nguoiTao: nguoiTaoId,
      noiDung,
      loaiCauHoi,
      doKho,
      danhSachDapAn,
      giaiThich,
      diem,
      kichHoat: true,
    });
  });

  return { danhSachHopLe, danhSachLoi };
};
/*
 * [GHI CHÚ HÀM]: phanTichTepCauHoiExcelCSV
 * - Chức năng: Đọc dữ liệu nhị phân (Buffer) từ file Excel (.xlsx, .xls) hoặc CSV, kiểm tra hợp lệ từng dòng và tách riêng danh sách câu hỏi hợp lệ cùng báo cáo lỗi chi tiết theo số dòng.
 * - Kiến thức áp dụng: Thư viện xlsx (SheetJS), Buffer parsing với UTF-8 (codepage 65001), ES6 Object.entries/reduce/Set, xử lý dữ liệu hàng loạt (Batch Import).
 */

export const taoTepMauExcelCauHoi = () => {
  const duLieuMau = [
    {
      noi_dung: 'Thẻ HTML ngữ nghĩa nào dùng để bao bọc nội dung chính của trang web?',
      loai_cau_hoi: 'mot_dap_an',
      do_kho: 'de',
      dap_an_a: '<main>',
      dap_an_b: '<div>',
      dap_an_c: '<span>',
      dap_an_d: '<section-root>',
      dap_an_dung: 'A',
      giai_thich: 'Thẻ <main> biểu diễn nội dung trọng tâm duy nhất của tài liệu HTML5.',
      diem: 1,
    },
    {
      noi_dung: 'Những Hook nào sau đây thuộc bộ React Hooks tích hợp sẵn? (Chọn nhiều đáp án)',
      loai_cau_hoi: 'nhieu_dap_an',
      do_kho: 'trung_binh',
      dap_an_a: 'useState',
      dap_an_b: 'useEffect',
      dap_an_c: 'useDatabase',
      dap_an_d: 'useMemo',
      dap_an_dung: 'A,B,D',
      giai_thich: 'React tích hợp sẵn useState, useEffect, useMemo; không có hook tên useDatabase.',
      diem: 1,
    },
  ];

  const trangTinh = XLSX.utils.json_to_sheet(duLieuMau);
  trangTinh['!cols'] = [
    { wch: 52 },
    { wch: 16 },
    { wch: 14 },
    { wch: 24 },
    { wch: 24 },
    { wch: 24 },
    { wch: 24 },
    { wch: 14 },
    { wch: 46 },
    { wch: 8 },
  ];

  const soLamViec = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(soLamViec, trangTinh, 'NganHangCauHoi');

  return XLSX.write(soLamViec, { type: 'buffer', bookType: 'xlsx' });
};
/*
 * [GHI CHÚ HÀM]: taoTepMauExcelCauHoi
 * - Chức năng: Sinh trực tiếp file Excel mẫu (.xlsx) trong bộ nhớ RAM kèm 2 câu hỏi ví dụ (1 đáp án và nhiều đáp án) để Giảng viên tải xuống nhập liệu nhanh.
 * - Kiến thức áp dụng: Thư viện xlsx (json_to_sheet, book_new, write buffer), xử lý file nhị phân không cần ghi tệp tạm ra ổ cứng.
 */
