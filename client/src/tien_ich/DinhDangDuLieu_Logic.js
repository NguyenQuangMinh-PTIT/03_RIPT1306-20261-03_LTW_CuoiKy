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

export const chuyenSangInputDatetimeLocal = (giaTriNgay) => {
  if (!giaTriNgay) return '';
  const ngay = new Date(giaTriNgay);
  if (Number.isNaN(ngay.getTime())) return '';
  const lechMuiGioMs = ngay.getTimezoneOffset() * 60000;
  return new Date(ngay.getTime() - lechMuiGioMs).toISOString().slice(0, 16);
};

export const layNhanVaiTro = (vaiTro) => {
  const banDo = {
    admin: 'Quản trị viên',
    giang_vien: 'Giảng viên',
    thi_sinh: 'Thí sinh',
  };
  return banDo[vaiTro] || vaiTro;
};

export const layNhanDoKho = (doKho) => {
  const banDo = {
    de: { nhan: 'Dễ', mau: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    trung_binh: { nhan: 'Trung bình', mau: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    kho: { nhan: 'Khó', mau: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300' },
  };
  return banDo[doKho] || { nhan: doKho, mau: 'bg-slate-100 text-slate-700' };
};

export const layNhanTrangThaiDeThi = (trangThai) => {
  const banDo = {
    dang_mo: { nhan: 'Đang mở thi', mau: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    sap_mo: { nhan: 'Sắp mở', mau: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' },
    da_dong: { nhan: 'Đã đóng', mau: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
    tam_an: { nhan: 'Tạm ẩn', mau: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
  };
  return banDo[trangThai] || { nhan: trangThai, mau: 'bg-slate-100 text-slate-700' };
};

export const layThongBaoLoiAPI = (loi, macDinh = 'Đã có lỗi xảy ra, vui lòng thử lại') => {
  return loi?.response?.data?.thongBao || loi?.message || macDinh;
};
