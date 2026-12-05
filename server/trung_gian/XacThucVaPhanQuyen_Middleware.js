import { NguoiDung } from '../mo_hinh/NguoiDung_ModelDB.js';
import { giaiMaTokenTruyCap } from '../xu_ly_logic/TaoMaTokenJWT_Logic.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

const trichXuatTokenTuHeader = (req) => {
  const tieuDeAuth = req.headers.authorization || '';
  if (!tieuDeAuth.startsWith('Bearer ')) {
    return null;
  }
  return tieuDeAuth.slice(7).trim() || null;
};

export const xacThucNguoiDung = bocBatLoiAsync(async (req, _res, next) => {
  const chuoiToken = trichXuatTokenTuHeader(req);

  if (!chuoiToken) {
    throw new LoiUngDung(
      'Vui lòng đăng nhập để truy cập tài nguyên này',
      401,
      'CHUA_DANG_NHAP'
    );
  }

  let duLieuGiaiMa;
  try {
    duLieuGiaiMa = giaiMaTokenTruyCap(chuoiToken);
  } catch (loiToken) {
    const laHetHan = loiToken.name === 'TokenExpiredError';
    throw new LoiUngDung(
      laHetHan
        ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'
        : 'Mã xác thực không hợp lệ',
      401,
      laHetHan ? 'TOKEN_HET_HAN' : 'TOKEN_KHONG_HOP_LE'
    );
  }

  const nguoiDung = await NguoiDung.findById(duLieuGiaiMa.id).select('-matKhau');
  if (!nguoiDung) {
    throw new LoiUngDung('Tài khoản gắn với phiên đăng nhập không còn tồn tại', 401, 'TAI_KHOAN_KHONG_TON_TAI');
  }

  if (nguoiDung.trangThai === 'bi_khoa') {
    throw new LoiUngDung(
      'Tài khoản của bạn đã bị khóa bởi quản trị viên',
      403,
      'TAI_KHOAN_BI_KHOA'
    );
  }

  req.nguoiDung = nguoiDung;
  next();
});

export const xacThucTuyChon = bocBatLoiAsync(async (req, _res, next) => {
  const chuoiToken = trichXuatTokenTuHeader(req);
  if (!chuoiToken) {
    req.nguoiDung = null;
    return next();
  }

  try {
    const duLieuGiaiMa = giaiMaTokenTruyCap(chuoiToken);
    const nguoiDung = await NguoiDung.findById(duLieuGiaiMa.id).select('-matKhau');
    req.nguoiDung = nguoiDung && nguoiDung.trangThai === 'hoat_dong' ? nguoiDung : null;
  } catch {
    req.nguoiDung = null;
  }

  return next();
});

export const phanQuyenVaiTro = (...cacVaiTroDuocPhep) => (req, _res, next) => {
  if (!req.nguoiDung) {
    return next(
      new LoiUngDung('Bạn chưa đăng nhập vào hệ thống', 401, 'CHUA_DANG_NHAP')
    );
  }

  if (!cacVaiTroDuocPhep.includes(req.nguoiDung.vaiTro)) {
    return next(
      new LoiUngDung(
        `Vai trò "${req.nguoiDung.vaiTro}" không có quyền thực hiện thao tác này`,
        403,
        'KHONG_CO_QUYEN_TRUY_CAP'
      )
    );
  }

  return next();
};
