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
/*
 * [GHI CHÚ HÀM]: trichXuatTokenTuHeader
 * - Chức năng: Tách chuỗi JWT từ HTTP Header Authorization theo chuẩn Bearer Token.
 * - Kiến thức áp dụng: Express req.headers, String.prototype.startsWith/slice, chuẩn xác thực Bearer Authentication.
 */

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
/*
 * [GHI CHÚ HÀM]: xacThucNguoiDung
 * - Chức năng: Middleware kiểm tra JWT trên mỗi request bảo vệ, truy vấn kiểm tra tài khoản còn tồn tại và chưa bị khóa, sau đó gắn req.nguoiDung cho các bước sau.
 * - Kiến thức áp dụng: Express Middleware, JWT Verification, Mongoose findById().select('-matKhau'), HTTP 401/403, Async/Await.
 */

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
/*
 * [GHI CHÚ HÀM]: xacThucTuyChon
 * - Chức năng: Middleware đọc thông tin người dùng nếu có gửi kèm JWT hợp lệ mà không chặn khách chưa đăng nhập (dùng cho danh sách kỳ thi công khai kèm số lần đã thi).
 * - Kiến thức áp dụng: Express Middleware, Optional Authentication, Try/Catch an toàn.
 */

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
/*
 * [GHI CHÚ HÀM]: phanQuyenVaiTro
 * - Chức năng: Middleware phân quyền chặt chẽ ở tầng API server theo danh sách vai trò cho phép (thi_sinh, giang_vien, admin), trả về 403 Forbidden nếu gọi trái phép.
 * - Kiến thức áp dụng: ES6 Rest Parameters (...cacVaiTroDuocPhep), Closure / Curried Middleware, Role-Based Access Control (RBAC), HTTP 403.
 */
