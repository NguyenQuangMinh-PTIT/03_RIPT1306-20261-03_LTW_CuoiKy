import { NguoiDung } from '../mo_hinh/NguoiDung_ModelDB.js';
import { taoMaTokenTruyCap } from '../xu_ly_logic/TaoMaTokenJWT_Logic.js';
import {
  taoMaOTP6ChuSo,
  bamMaOTP,
  guiEmailMaOTPDatLaiMatKhau,
} from '../xu_ly_logic/GuiEmailXacMinh_Logic.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

export const dangKyTaiKhoan = bocBatLoiAsync(async (req, res) => {
  const { hoTen, email, matKhau, maSo = '' } = req.body;
  const emailChuan = email.trim().toLowerCase();

  const daTonTai = await NguoiDung.findOne({ email: emailChuan });
  if (daTonTai) {
    throw new LoiUngDung('Email này đã được đăng ký tài khoản', 409, 'EMAIL_DA_TON_TAI');
  }

  const nguoiDungMoi = await NguoiDung.create({
    hoTen: hoTen.trim(),
    email: emailChuan,
    matKhau,
    maSo: maSo.trim().toUpperCase(),
    vaiTro: 'thi_sinh',
    trangThai: 'hoat_dong',
  });

  const maToken = taoMaTokenTruyCap(nguoiDungMoi);

  return res.status(201).json({
    thanhCong: true,
    thongBao: 'Đăng ký tài khoản thành công',
    duLieu: {
      maToken,
      nguoiDung: nguoiDungMoi.xuatThongTinCongKhai(),
    },
  });
});

export const dangNhapTaiKhoan = bocBatLoiAsync(async (req, res) => {
  const { email, matKhau } = req.body;
  const emailChuan = email.trim().toLowerCase();

  const nguoiDung = await NguoiDung.findOne({ email: emailChuan }).select('+matKhau');
  if (!nguoiDung) {
    throw new LoiUngDung('Email hoặc mật khẩu không chính xác', 401, 'SAI_THONG_TIN_DANG_NHAP');
  }

  const khopMatKhau = await nguoiDung.kiemTraMatKhau(matKhau);
  if (!khopMatKhau) {
    throw new LoiUngDung('Email hoặc mật khẩu không chính xác', 401, 'SAI_THONG_TIN_DANG_NHAP');
  }

  if (nguoiDung.trangThai === 'bi_khoa') {
    throw new LoiUngDung(
      'Tài khoản của bạn đang bị khóa. Vui lòng liên hệ quản trị viên',
      403,
      'TAI_KHOAN_BI_KHOA'
    );
  }

  const maToken = taoMaTokenTruyCap(nguoiDung);

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đăng nhập thành công',
    duLieu: {
      maToken,
      nguoiDung: nguoiDung.xuatThongTinCongKhai(),
    },
  });
});

export const layThongTinCaNhan = bocBatLoiAsync(async (req, res) => {
  return res.status(200).json({
    thanhCong: true,
    duLieu: req.nguoiDung.xuatThongTinCongKhai(),
  });
});

export const capNhatHoSoCaNhan = bocBatLoiAsync(async (req, res) => {
  const { hoTen, maSo, anhDaiDien } = req.body || {};

  if (hoTen !== undefined && (typeof hoTen !== 'string' || hoTen.trim().length < 2)) {
    throw new LoiUngDung('Họ và tên phải có ít nhất 2 ký tự', 400, 'DU_LIEU_KHONG_HOP_LE');
  }

  const duLieuCapNhat = {};
  if (hoTen !== undefined) duLieuCapNhat.hoTen = hoTen.trim();
  if (maSo !== undefined) duLieuCapNhat.maSo = String(maSo).trim().toUpperCase();
  if (anhDaiDien !== undefined) duLieuCapNhat.anhDaiDien = String(anhDaiDien).trim();

  const nguoiDungSauCapNhat = await NguoiDung.findByIdAndUpdate(
    req.nguoiDung._id,
    duLieuCapNhat,
    { new: true, runValidators: true }
  );

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Cập nhật hồ sơ cá nhân thành công',
    duLieu: nguoiDungSauCapNhat.xuatThongTinCongKhai(),
  });
});

export const doiMatKhauCaNhan = bocBatLoiAsync(async (req, res) => {
  const { matKhauCu, matKhauMoi } = req.body || {};

  if (!matKhauCu || !matKhauMoi || typeof matKhauMoi !== 'string' || matKhauMoi.length < 6) {
    throw new LoiUngDung(
      'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới tối thiểu 6 ký tự',
      400,
      'DU_LIEU_KHONG_HOP_LE'
    );
  }

  const nguoiDung = await NguoiDung.findById(req.nguoiDung._id).select('+matKhau');
  const khopCu = await nguoiDung.kiemTraMatKhau(matKhauCu);
  if (!khopCu) {
    throw new LoiUngDung('Mật khẩu hiện tại không đúng', 400, 'MAT_KHAU_CU_SAI');
  }

  nguoiDung.matKhau = matKhauMoi;
  await nguoiDung.save();

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đổi mật khẩu thành công',
  });
});

export const yeuCauDatLaiMatKhau = bocBatLoiAsync(async (req, res) => {
  const { email } = req.body || {};
  const emailChuan = String(email || '').trim().toLowerCase();

  if (!emailChuan || !/^\S+@\S+\.\S+$/.test(emailChuan)) {
    throw new LoiUngDung('Vui lòng nhập địa chỉ email hợp lệ', 400, 'EMAIL_KHONG_HOP_LE');
  }

  const nguoiDung = await NguoiDung.findOne({ email: emailChuan }).select(
    '+maOTPDatLaiMatKhau +hanOTPDatLaiMatKhau +soLanNhapSaiOTP'
  );

  if (!nguoiDung) {
    throw new LoiUngDung(
      'Không tìm thấy tài khoản nào gắn với địa chỉ email này',
      404,
      'KHONG_TIM_THAY_EMAIL'
    );
  }

  if (nguoiDung.trangThai === 'bi_khoa') {
    throw new LoiUngDung(
      'Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên',
      403,
      'TAI_KHOAN_BI_KHOA'
    );
  }

  if (
    nguoiDung.hanOTPDatLaiMatKhau &&
    nguoiDung.hanOTPDatLaiMatKhau.getTime() - Date.now() > 9.5 * 60 * 1000
  ) {
    throw new LoiUngDung(
      'Mã OTP vừa được gửi. Vui lòng đợi 30 giây trước khi yêu cầu gửi lại',
      400,
      'GUI_OTP_QUA_NHANH'
    );
  }

  const maOTP = taoMaOTP6ChuSo();
  nguoiDung.maOTPDatLaiMatKhau = bamMaOTP(maOTP);
  nguoiDung.hanOTPDatLaiMatKhau = new Date(Date.now() + 10 * 60 * 1000);
  nguoiDung.soLanNhapSaiOTP = 0;
  await nguoiDung.save({ validateBeforeSave: false });

  const { daGuiEmailThat } = await guiEmailMaOTPDatLaiMatKhau({
    emailNhan: nguoiDung.email,
    hoTen: nguoiDung.hoTen,
    maOTP,
  });

  return res.status(200).json({
    thanhCong: true,
    thongBao: daGuiEmailThat
      ? `Đã gửi mã xác minh 6 chữ số tới hộp thư ${nguoiDung.email}. Vui lòng kiểm tra cả mục Thư rác (Spam)`
      : 'Chế độ phát triển (chưa cấu hình SMTP): Mã OTP 6 chữ số đã được in trong cửa sổ Terminal của Server!',
    duLieu: {
      daGuiEmailThat,
      thoiGianHieuLucPhut: 10,
    },
  });
});

export const xacNhanDatLaiMatKhau = bocBatLoiAsync(async (req, res) => {
  const { email, maOTP, matKhauMoi } = req.body || {};
  const emailChuan = String(email || '').trim().toLowerCase();
  const otpChuan = String(maOTP || '').trim();

  if (!emailChuan || !/^\S+@\S+\.\S+$/.test(emailChuan)) {
    throw new LoiUngDung('Địa chỉ email không hợp lệ', 400, 'EMAIL_KHONG_HOP_LE');
  }
  if (!/^\d{6}$/.test(otpChuan)) {
    throw new LoiUngDung('Mã xác minh OTP phải gồm đúng 6 chữ số', 400, 'OTP_KHONG_HOP_LE');
  }
  if (typeof matKhauMoi !== 'string' || matKhauMoi.length < 6) {
    throw new LoiUngDung('Mật khẩu mới phải có tối thiểu 6 ký tự', 400, 'MAT_KHAU_NGAN');
  }

  const nguoiDung = await NguoiDung.findOne({ email: emailChuan }).select(
    '+matKhau +maOTPDatLaiMatKhau +hanOTPDatLaiMatKhau +soLanNhapSaiOTP'
  );

  if (!nguoiDung || !nguoiDung.maOTPDatLaiMatKhau || !nguoiDung.hanOTPDatLaiMatKhau) {
    throw new LoiUngDung(
      'Yêu cầu đặt lại mật khẩu không tồn tại hoặc đã được sử dụng',
      400,
      'YEU_CAU_OTP_KHONG_TON_TAI'
    );
  }

  if (nguoiDung.hanOTPDatLaiMatKhau.getTime() < Date.now()) {
    nguoiDung.maOTPDatLaiMatKhau = null;
    nguoiDung.hanOTPDatLaiMatKhau = null;
    nguoiDung.soLanNhapSaiOTP = 0;
    await nguoiDung.save({ validateBeforeSave: false });
    throw new LoiUngDung(
      'Mã OTP đã hết hạn (quá 10 phút). Vui lòng yêu cầu gửi mã mới',
      400,
      'OTP_DA_HET_HAN'
    );
  }

  if ((nguoiDung.soLanNhapSaiOTP || 0) >= 5) {
    nguoiDung.maOTPDatLaiMatKhau = null;
    nguoiDung.hanOTPDatLaiMatKhau = null;
    nguoiDung.soLanNhapSaiOTP = 0;
    await nguoiDung.save({ validateBeforeSave: false });
    throw new LoiUngDung(
      'Bạn đã nhập sai mã OTP quá 5 lần. Mã cũ đã bị hủy để bảo mật, vui lòng yêu cầu mã mới',
      400,
      'VUOT_SO_LAN_THU_OTP'
    );
  }

  const khopOTP = bamMaOTP(otpChuan) === nguoiDung.maOTPDatLaiMatKhau;
  if (!khopOTP) {
    nguoiDung.soLanNhapSaiOTP = (nguoiDung.soLanNhapSaiOTP || 0) + 1;
    const conLai = Math.max(0, 5 - nguoiDung.soLanNhapSaiOTP);
    await nguoiDung.save({ validateBeforeSave: false });
    throw new LoiUngDung(
      `Mã OTP không chính xác (còn ${conLai} lần thử)`,
      400,
      'MA_OTP_SAI'
    );
  }

  nguoiDung.matKhau = matKhauMoi;
  nguoiDung.maOTPDatLaiMatKhau = null;
  nguoiDung.hanOTPDatLaiMatKhau = null;
  nguoiDung.soLanNhapSaiOTP = 0;
  await nguoiDung.save();

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bằng mật khẩu mới',
  });
});
