import mongoose from 'mongoose';
import { bienMoiTruong } from './BienMoiTruong_Config.js';

export const ketNoiCoSoDuLieu = async () => {
  try {
    mongoose.set('strictQuery', true);

    const ketNoi = await mongoose.connect(bienMoiTruong.chuoiKetNoiMongo, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `[MongoDB] Kết nối thành công tới máy chủ: ${ketNoi.connection.host} (CSDL: ${ketNoi.connection.name})`
    );
    return ketNoi;
  } catch (loi) {
    console.error(`[MongoDB] Lỗi kết nối cơ sở dữ liệu: ${loi.message}`);
    throw loi;
  }
};

export const ngatKetNoiCoSoDuLieu = async () => {
  await mongoose.connection.close();
  console.log('[MongoDB] Đã đóng kết nối cơ sở dữ liệu an toàn.');
};
