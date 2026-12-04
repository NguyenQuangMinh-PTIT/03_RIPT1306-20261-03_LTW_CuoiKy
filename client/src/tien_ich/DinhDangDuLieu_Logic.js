export const dinhDangNgayGioVN = (giaTriNgay) => {
  if (!giaTriNgay) return '—';
  const ngay = new Date(giaTriNgay);
  if (Number.isNaN(ngay.getTime())) return '—';
  return ngay.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
/*
 * [GHI CHÚ HÀM]: dinhDangNgayGioVN
 * - Chức năng: Định dạng đối tượng Date hoặc chuỗi ISO thành ngày giờ chuẩn tiếng Việt (dd/mm/yyyy HH:mm) để hiển thị đồng bộ trên toàn giao diện.
 * - Kiến thức áp dụng: ES6 Arrow Function, Intl / Date.prototype.toLocaleString('vi-VN'), xử lý giá trị đầu vào không hợp lệ.
 */

export const dinhDangThoiLuongGiay = (tongGiay = 0) => {
  const soGiay = Math.max(0, Math.floor(Number(tongGiay) || 0));
  const gio = Math.floor(soGiay / 3600);
  const phut = Math.floor((soGiay % 3600) / 60);
  const giay = soGiay % 60;

  const haiChuSo = (so) => String(so).padStart(2, '0');
  if (gio > 0) {
    return `${haiChuSo(gio)}:${haiChuSo(phut)}:${haiChuSo(giay)}`;
  }
  return `${haiChuSo(phut)}:${haiChuSo(giay)}`;
};
/*
 * [GHI CHÚ HÀM]: dinhDangThoiLuongGiay
 * - Chức năng: Chuyển đổi tổng số giây thành chuỗi đồng hồ MM:SS hoặc HH:MM:SS cho đồng hồ đếm ngược và thời gian làm bài thực tế.
 * - Kiến thức áp dụng: ES6 Template String, String.prototype.padStart, Default Parameter.
 */

export const chuyenSangInputDatetimeLocal = (giaTriNgay) => {
  if (!giaTriNgay) return '';
  const ngay = new Date(giaTriNgay);
  if (Number.isNaN(ngay.getTime())) return '';
  const lechMuiGioMs = ngay.getTimezoneOffset() * 60000;
  return new Date(ngay.getTime() - lechMuiGioMs).toISOString().slice(0, 16);
};
/*
 * [GHI CHÚ HÀM]: chuyenSangInputDatetimeLocal
 * - Chức năng: Chuyển mốc thời gian ISO UTC từ MongoDB sang định dạng YYYY-MM-DDTHH:mm theo múi giờ cục bộ để gán vào thẻ <input type="datetime-local" />.
 * - Kiến thức áp dụng: Xử lý múi giờ trình duyệt (getTimezoneOffset), Date ISO string slicing.
 */

export const layNhanVaiTro = (vaiTro) => {
  const banDo = {
    admin: 'Quản trị viên',
    giang_vien: 'Giảng viên',
    thi_sinh: 'Thí sinh',
  };
  return banDo[vaiTro] || vaiTro;
};
/*
 * [GHI CHÚ HÀM]: layNhanVaiTro
 * - Chức năng: Ánh xạ mã vai trò hệ thống (admin, giang_vien, thi_sinh) sang tên hiển thị tiếng Việt có dấu.
 * - Kiến thức áp dụng: Object Lookup Table thay cho chuỗi if/else dài.
 */

export const layNhanDoKho = (doKho) => {
  const banDo = {
    de: { nhan: 'Dễ', mau: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    trung_binh: { nhan: 'Trung bình', mau: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    kho: { nhan: 'Khó', mau: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300' },
  };
  return banDo[doKho] || { nhan: doKho, mau: 'bg-slate-100 text-slate-700' };
};
/*
 * [GHI CHÚ HÀM]: layNhanDoKho
 * - Chức năng: Trả về nhãn tiếng Việt và lớp màu Tailwind CSS (hỗ trợ cả Dark mode) cho 3 mức độ khó câu hỏi.
 * - Kiến thức áp dụng: ES6 Object Map, Tailwind CSS Dark Mode classes.
 */

export const layNhanTrangThaiDeThi = (trangThai) => {
  const banDo = {
    dang_mo: { nhan: 'Đang mở thi', mau: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    sap_mo: { nhan: 'Sắp mở', mau: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' },
    da_dong: { nhan: 'Đã đóng', mau: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
    tam_an: { nhan: 'Tạm ẩn', mau: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
  };
  return banDo[trangThai] || { nhan: trangThai, mau: 'bg-slate-100 text-slate-700' };
};
/*
 * [GHI CHÚ HÀM]: layNhanTrangThaiDeThi
 * - Chức năng: Trả về nhãn hiển thị và lớp màu huy hiệu (badge) tương ứng với trạng thái mở/đóng của đề thi.
 * - Kiến thức áp dụng: ES6 Lookup Object, tái sử dụng quy ước màu trạng thái trên nhiều trang.
 */

export const layThongBaoLoiAPI = (loi, macDinh = 'Đã có lỗi xảy ra, vui lòng thử lại') => {
  return loi?.response?.data?.thongBao || loi?.message || macDinh;
};
/*
 * [GHI CHÚ HÀM]: layThongBaoLoiAPI
 * - Chức năng: Trích xuất thông điệp lỗi tiếng Việt chuẩn hóa từ phản hồi lỗi Axios/Express để hiển thị thân thiện cho người dùng.
 * - Kiến thức áp dụng: ES6 Optional Chaining (?.), Default Parameter, xử lý lỗi API nhất quán.
 */
