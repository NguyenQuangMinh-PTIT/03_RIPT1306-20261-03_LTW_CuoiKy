import multer from 'multer';
import { bienMoiTruong } from '../cau_hinh/BienMoiTruong_Config.js';
import { LoiUngDung } from '../xu_ly_logic/LoiUngDung_Logic.js';

export const xuLyKhongTimThayTuyenDuong = (req, _res, next) => {
  next(
    new LoiUngDung(
      `Không tìm thấy đường dẫn API: ${req.method} ${req.originalUrl}`,
      404,
      'KHONG_TIM_THAY_API'
    )
  );
};

export const xuLyLoiTapTrung = (err, _req, res, _next) => {
  let maTrangThai = err.maTrangThai || 500;
  let thongBao = err.message || 'Đã xảy ra lỗi không xác định trên máy chủ';
  let maLoi = err.maLoi || 'LOI_MAY_CHU';
  let chiTietLoi = err.chiTietLoi || null;

  if (err.name === 'CastError') {
    maTrangThai = 400;
    maLoi = 'ID_KHONG_HOP_LE';
    thongBao = `Giá trị không hợp lệ cho trường "${err.path}"`;
  } else if (err.name === 'ValidationError') {
    maTrangThai = 400;
    maLoi = 'LOI_RANG_BUOC_DU_LIEU';
    const danhSachThongBao = Object.values(err.errors).map((muc) => muc.message);
    thongBao = danhSachThongBao[0] || 'Dữ liệu không thỏa mãn ràng buộc';
    chiTietLoi = danhSachThongBao;
  } else if (err.code === 11000) {
    maTrangThai = 409;
    maLoi = 'TRUNG_LAP_DU_LIEU';
    const truongTrung = Object.keys(err.keyValue || {})[0] || 'dữ liệu';
    thongBao = `Giá trị của trường "${truongTrung}" đã tồn tại trong hệ thống`;
  } else if (err instanceof multer.MulterError) {
    maTrangThai = 400;
    maLoi = 'LOI_TAI_LEN_TEP';
    thongBao =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Dung lượng tệp vượt quá giới hạn cho phép (tối đa 5MB)'
        : `Lỗi tải tệp lên: ${err.message}`;
  } else if (err.name === 'JsonWebTokenError') {
    maTrangThai = 401;
    maLoi = 'TOKEN_KHONG_HOP_LE';
    thongBao = 'Mã xác thực không hợp lệ';
  } else if (err.name === 'TokenExpiredError') {
    maTrangThai = 401;
    maLoi = 'TOKEN_HET_HAN';
    thongBao = 'Phiên đăng nhập đã hết hạn';
  }

  if (maTrangThai >= 500) {
    console.error('[Lỗi máy chủ 500]:', err);
  }

  return res.status(maTrangThai).json({
    thanhCong: false,
    maLoi,
    thongBao,
    ...(chiTietLoi ? { chiTietLoi } : {}),
    ...(bienMoiTruong.moiTruong === 'development' && maTrangThai >= 500
      ? { nganXepLoi: err.stack }
      : {}),
  });
};
