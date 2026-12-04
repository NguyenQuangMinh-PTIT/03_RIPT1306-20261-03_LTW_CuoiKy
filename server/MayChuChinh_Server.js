import express from 'express';
import cors from 'cors';
import {
  bienMoiTruong,
  kiemTraBienMoiTruongBatBuoc,
} from './cau_hinh/BienMoiTruong_Config.js';
import { ketNoiCoSoDuLieu } from './cau_hinh/KetNoiCSDL_Config.js';
import {
  xuLyKhongTimThayTuyenDuong,
  xuLyLoiTapTrung,
} from './trung_gian/XuLyLoiTapTrung_Middleware.js';

import boDinhTuyenXacThuc from './tuyen_duong/XacThuc_RouteAPI.js';
import boDinhTuyenNguoiDung from './tuyen_duong/NguoiDung_RouteAPI.js';
import boDinhTuyenMonHoc from './tuyen_duong/MonHoc_RouteAPI.js';
import boDinhTuyenCauHoi from './tuyen_duong/CauHoi_RouteAPI.js';
import boDinhTuyenDeThi from './tuyen_duong/DeThi_RouteAPI.js';
import boDinhTuyenLuotThi from './tuyen_duong/LuotThi_RouteAPI.js';
import boDinhTuyenThongKe from './tuyen_duong/ThongKe_RouteAPI.js';

const taoUngDungExpress = () => {
  const ungDung = express();

  ungDung.use(
    cors({
      origin: (nguonGoi, callback) => {
        const laNguonDevHopLe =
          bienMoiTruong.moiTruong !== 'production' &&
          nguonGoi &&
          (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(nguonGoi) ||
            /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i.test(nguonGoi));

        if (
          !nguonGoi ||
          laNguonDevHopLe ||
          bienMoiTruong.danhSachNguonCORS.includes('*') ||
          bienMoiTruong.danhSachNguonCORS.includes(nguonGoi)
        ) {
          return callback(null, true);
        }
        return callback(new Error(`Nguồn "${nguonGoi}" không được phép truy cập qua CORS`));
      },
      credentials: true,
    })
  );

  ungDung.use(express.json({ limit: '2mb' }));
  ungDung.use(express.urlencoded({ extended: true, limit: '2mb' }));

  ungDung.get('/api/health', (_req, res) => {
    return res.status(200).json({
      thanhCong: true,
      thongBao: 'Máy chủ Hệ thống Thi trắc nghiệm trực tuyến đang hoạt động ổn định',
      thoiGianMayChu: new Date(),
      moiTruong: bienMoiTruong.moiTruong,
    });
  });

  // Gắn các bộ định tuyến RESTful tách riêng theo từng tài nguyên số nhiều
  ungDung.use('/api/auth', boDinhTuyenXacThuc);
  ungDung.use('/api/users', boDinhTuyenNguoiDung);
  ungDung.use('/api/subjects', boDinhTuyenMonHoc);
  ungDung.use('/api/questions', boDinhTuyenCauHoi);
  ungDung.use('/api/exams', boDinhTuyenDeThi);
  ungDung.use('/api/attempts', boDinhTuyenLuotThi);
  ungDung.use('/api/statistics', boDinhTuyenThongKe);

  // Middleware bắt 404 và xử lý lỗi tập trung đặt ở cuối chuỗi pipeline
  ungDung.use(xuLyKhongTimThayTuyenDuong);
  ungDung.use(xuLyLoiTapTrung);

  return ungDung;
};
/*
 * [GHI CHÚ HÀM]: taoUngDungExpress
 * - Chức năng: Khởi tạo và cấu hình thực thể Express gồm CORS theo danh sách domain hợp lệ, phân tích JSON body, health check, gắn 7 bộ định tuyến RESTful và chuỗi middleware xử lý lỗi tập trung.
 * - Kiến thức áp dụng: Express Application Factory, CORS Whitelist, RESTful Resource Routing, Middleware Pipeline Ordering (route -> 404 -> error handler).
 */

const khoiDongMayChu = async () => {
  try {
    kiemTraBienMoiTruongBatBuoc();
    await ketNoiCoSoDuLieu();

    const ungDung = taoUngDungExpress();
    ungDung.listen(bienMoiTruong.cong, () => {
      console.log(
        `[Express] Máy chủ Backend đang lắng nghe tại http://localhost:${bienMoiTruong.cong} (Môi trường: ${bienMoiTruong.moiTruong})`
      );
    });
  } catch (loi) {
    console.error('[Khởi động] Không thể khởi chạy máy chủ Backend:', loi);
    process.exit(1);
  }
};
/*
 * [GHI CHÚ HÀM]: khoiDongMayChu
 * - Chức năng: Kiểm tra biến môi trường, kết nối MongoDB thành công rồi mới mở cổng lắng nghe HTTP nhằm tránh nhận request khi CSDL chưa sẵn sàng.
 * - Kiến thức áp dụng: ES6 Async/Await, Fail-fast Startup Pattern, quản lý tiến trình Node.js (process.exit).
 */

khoiDongMayChu();
