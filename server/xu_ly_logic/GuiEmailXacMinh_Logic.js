import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { bienMoiTruong } from '../cau_hinh/BienMoiTruong_Config.js';
import { LoiUngDung } from './LoiUngDung_Logic.js';

export const taoMaOTP6ChuSo = () => {
  return String(crypto.randomInt(100000, 1000000));
};

export const bamMaOTP = (maOTP) => {
  return crypto
    .createHash('sha256')
    .update(String(maOTP).trim())
    .digest('hex');
};

export const guiEmailMaOTPDatLaiMatKhau = async ({ emailNhan, hoTen, maOTP }) => {
  const emailjsServiceId = process.env.EMAILJS_SERVICE_ID;
  const emailjsTemplateId = process.env.EMAILJS_TEMPLATE_ID;
  const emailjsPublicKey = process.env.EMAILJS_PUBLIC_KEY;
  const emailjsPrivateKey = process.env.EMAILJS_PRIVATE_KEY;

  const coCauHinhEmailJS = Boolean(
    emailjsServiceId && emailjsTemplateId && emailjsPublicKey && emailjsPrivateKey
  );

  // 1. Ưu tiên gửi qua EmailJS HTTPS API (chạy mượt trên Render Free, không bị chặn cổng)
  if (coCauHinhEmailJS) {
    try {
      const thoiGianHetHan = new Date(Date.now() + 10 * 60 * 1000).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Ho_Chi_Minh',
      });

      const phanHoi = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service_id: emailjsServiceId,
          template_id: emailjsTemplateId,
          user_id: emailjsPublicKey,
          accessToken: emailjsPrivateKey,
          template_params: {
            to_email: emailNhan,
            to_name: hoTen,
            otp_code: maOTP,
            passcode: maOTP,
            time: thoiGianHetHan,
          },
        }),
      });

      if (!phanHoi.ok) {
        const chiTiet = await phanHoi.text();
        console.error('[EmailJS Error]:', phanHoi.status, chiTiet);
        throw new Error(chiTiet);
      }

      return { daGuiEmailThat: true };
    } catch (loiEmailJS) {
      console.error('[EmailJS Exception]:', loiEmailJS.message);
      throw new LoiUngDung(
        'Không thể gửi email xác minh qua EmailJS. Vui lòng kiểm tra lại cấu hình EMAILJS trên Render.',
        500,
        'LOI_GUI_EMAIL_EMAILJS'
      );
    }
  }

  // 2. Fallback về SMTP (dùng khi chạy ở máy local)
  const coCauHinhSMTP = Boolean(bienMoiTruong.smtpUser && bienMoiTruong.smtpPass);

  if (!coCauHinhSMTP) {
    if (bienMoiTruong.moiTruong === 'production') {
      throw new LoiUngDung(
        'Máy chủ chưa cấu hình dịch vụ gửi email (EMAILJS hoặc SMTP)',
        500,
        'CHUA_CAU_HINH_EMAIL'
      );
    }

    console.log('\n==============================================================');
    console.log(`[CHẾ ĐỘ DEV — CHƯA ĐIỀN CẤU HÌNH EMAIL TRONG server/.env]`);
    console.log(`Email nhận : ${emailNhan} (${hoTen})`);
    console.log(`Mã OTP     : ${maOTP} (Hiệu lực 10 phút)`);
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
      'Không thể gửi email xác minh. Vui lòng kiểm tra cấu hình gửi email.',
      500,
      'LOI_GUI_EMAIL_SMTP'
    );
  }
};
