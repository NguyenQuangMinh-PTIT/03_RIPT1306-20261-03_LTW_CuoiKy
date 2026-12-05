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

export const giaiMaTokenTruyCap = (chuoiToken) => {
  return jwt.verify(chuoiToken, bienMoiTruong.khoaBiMatJWT);
};
