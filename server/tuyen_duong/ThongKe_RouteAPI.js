import express from 'express';
import {
  layTongQuanHeThong,
  layThongKeVaPhoDiemDeThi,
  layBangDiemDeThi,
} from '../dieu_khien/ThongKe_Controller.js';
import {
  xacThucNguoiDung,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import { kiemTraObjectIdThamSo } from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenThongKe = express.Router();

boDinhTuyenThongKe.use(xacThucNguoiDung, phanQuyenVaiTro('giang_vien', 'admin'));

boDinhTuyenThongKe.get('/overview', layTongQuanHeThong);
boDinhTuyenThongKe.get('/exams/:id', kiemTraObjectIdThamSo('id'), layThongKeVaPhoDiemDeThi);
boDinhTuyenThongKe.get('/exams/:id/leaderboard', kiemTraObjectIdThamSo('id'), layBangDiemDeThi);

export default boDinhTuyenThongKe;
