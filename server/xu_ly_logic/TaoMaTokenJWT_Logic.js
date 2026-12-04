import jwt from 'jsonwebtoken';
import { bienMoiTruong } from '../cau_hinh/BienMoiTruong_Config.js';

export const taoMaTokenTruyCap = (nguoiDung) => {
  const duLieuTrongToken = {
    id: nguoiDung._id.toString(),
    vaiTro: nguoiDung.vaiTro,
  };

  return jwt.sign(duLieuTrongToken, bienMoiTruong.khoaBiMatJWT, {
    expiresIn: bienMoiTruong.thoiHanJWT,
  });
};
/*
 * [GHI CHÚ HÀM]: taoMaTokenTruyCap
 * - Chức năng: Ký phát hành JSON Web Token (JWT) có thời hạn cho người dùng khi đăng nhập/đăng ký; tuyệt đối không đưa mật khẩu hay dữ liệu nhạy cảm vào payload.
 * - Kiến thức áp dụng: jsonwebtoken (jwt.sign), ES6 Arrow Function, bảo mật JWT tối giản payload ({ id, vaiTro }) và đặt thời hạn (expiresIn) qua biến môi trường.
 */

export const giaiMaTokenTruyCap = (chuoiToken) => {
  return jwt.verify(chuoiToken, bienMoiTruong.khoaBiMatJWT);
};
/*
 * [GHI CHÚ HÀM]: giaiMaTokenTruyCap
 * - Chức năng: Xác minh chữ ký hợp lệ và thời hạn của JWT gửi lên từ Header Authorization, trả về payload đã giải mã.
 * - Kiến thức áp dụng: jsonwebtoken (jwt.verify), xác thực phi trạng thái (Stateless Authentication) bằng bí mật lưu trong .env.
 */
