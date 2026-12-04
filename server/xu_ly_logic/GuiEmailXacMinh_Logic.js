import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { bienMoiTruong } from '../cau_hinh/BienMoiTruong_Config.js';
import { LoiUngDung } from './LoiUngDung_Logic.js';

export const taoMaOTP6ChuSo = () => {
  return String(crypto.randomInt(100000, 1000000));
};
/*
 * [GHI CHÚ HÀM]: taoMaOTP6ChuSo
 * - Chức năng: Sinh mã xác minh OTP gồm 6 chữ số ngẫu nhiên an toàn mật mã học (CSPRNG) phục vụ khôi phục mật khẩu qua email.
 * - Kiến thức áp dụng: Node.js crypto.randomInt, ES6 Arrow Function, chống dự đoán số ngẫu nhiên như Math.random().
 */

export const bamMaOTP = (maOTP) => {
  return crypto
    .createHash('sha256')
    .update(String(maOTP).trim())
    .digest('hex');
};
/*
 * [GHI CHÚ HÀM]: bamMaOTP
 * - Chức năng: Băm một chiều mã OTP bằng SHA-256 trước khi lưu vào MongoDB nhằm đảm bảo mã OTP không tồn tại dạng văn bản thuần trong CSDL.
 * - Kiến thức áp dụng: Node.js crypto.createHash('sha256'), nguyên tắc bảo mật lưu token khôi phục dưới dạng băm.
 */

export const guiEmailMaOTPDatLaiMatKhau = async ({ emailNhan, hoTen, maOTP }) => {
  const coCauHinhSMTP = Boolean(bienMoiTruong.smtpUser && bienMoiTruong.smtpPass);

  if (!coCauHinhSMTP) {
    if (bienMoiTruong.moiTruong === 'production') {
      throw new LoiUngDung(
        'Máy chủ chưa cấu hình dịch vụ gửi email (SMTP_USER / SMTP_PASS)',
        500,
        'CHUA_CAU_HINH_SMTP'
      );
    }

    console.log('\n==============================================================');
    console.log(`[CHẾ ĐỘ DEV — CHƯA ĐIỀN SMTP_USER/SMTP_PASS TRONG server/.env]`);
    console.log(`Email nhận : ${emailNhan} (${hoTen})`);
    console.log(`Mã OTP     : ${maOTP} (Hiệu lực 10 phút)`);
    console.log('=> Điền SMTP_USER + SMTP_PASS (Gmail App Password) để gửi email thật!');
    console.log('==============================================================\n');

    return { daGuiEmailThat: false };
  }

  const boVanChuyen = nodemailer.createTransport({
    host: bienMoiTruong.smtpHost,
    port: bienMoiTruong.smtpPort,
    secure: bienMoiTruong.smtpPort === 465,
    auth: {
      user: bienMoiTruong.smtpUser,
      pass: bienMoiTruong.smtpPass,
    },
  });

  const noiDungHTML = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #d6e2ec; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(90deg, #08345c, #004fad); padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 18px;">PTITTEST — ĐẶT LẠI MẬT KHẨU</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Hệ thống Thi Trắc Nghiệm Trực Tuyến</p>
      </div>
      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <p style="margin-top: 0;">Xin chào <strong>${hoTen}</strong>,</p>
        <p>Hệ thống vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản gắn với địa chỉ email <strong>${emailNhan}</strong>.</p>
        <p>Mã xác minh OTP (6 chữ số) của bạn là:</p>
        <div style="margin: 20px 0; padding: 16px; background: #edf5fc; border: 2px dashed #004fad; border-radius: 12px; text-align: center;">
          <span style="font-family: Consolas, monospace; font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #08345c;">${maOTP}</span>
        </div>
        <p style="font-size: 13px; color: #475569;">• Mã OTP này có hiệu lực trong vòng <strong>10 phút</strong>.<br/>• Tuyệt đối không chia sẻ mã này cho bất kỳ ai.<br/>• Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
      </div>
    </div>
  `;

  try {
    await boVanChuyen.sendMail({
      from: bienMoiTruong.smtpFrom,
      to: emailNhan,
      subject: `[PTITTEST] Mã xác minh đặt lại mật khẩu: ${maOTP}`,
      text: `Xin chào ${hoTen}, mã OTP đặt lại mật khẩu PTITTEST của bạn là: ${maOTP} (có hiệu lực trong 10 phút).`,
      html: noiDungHTML,
    });
    return { daGuiEmailThat: true };
  } catch (loiGuiMail) {
    console.error('[SMTP Error]:', loiGuiMail.message);
    throw new LoiUngDung(
      'Không thể gửi email xác minh. Vui lòng kiểm tra cấu hình SMTP_USER và SMTP_PASS (Gmail App Password 16 ký tự) trong server/.env',
      500,
      'LOI_GUI_EMAIL_SMTP'
    );
  }
};
/*
 * [GHI CHÚ HÀM]: guiEmailMaOTPDatLaiMatKhau
 * - Chức năng: Gửi email HTML chứa mã xác minh OTP 6 chữ số tới hộp thư thật của người dùng thông qua giao thức SMTP (Nodemailer + Gmail App Password), đồng thời hỗ trợ in mã ra console khi phát triển local chưa cấu hình SMTP.
 * - Kiến thức áp dụng: Thư viện nodemailer (createTransport, sendMail), ES6 Async/Await, Template String HTML Email, xử lý lỗi dịch vụ bên thứ ba.
 */
