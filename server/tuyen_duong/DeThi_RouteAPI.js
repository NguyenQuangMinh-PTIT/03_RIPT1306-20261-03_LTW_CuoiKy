import express from 'express';
import {
  layDanhSachDeThi,
  traCuuDeThiTheoMa,
  layChiTietDeThi,
  taoDeThi,
  capNhatDeThi,
  xoaDeThi,
} from '../dieu_khien/DeThi_Controller.js';
import {
  layThongKeVaPhoDiemDeThi,
  layBangDiemDeThi,
} from '../dieu_khien/ThongKe_Controller.js';
import {
  xacThucNguoiDung,
  xacThucTuyChon,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import {
  kiemTraObjectIdThamSo,
  kiemTraDuLieuDeThi,
} from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenDeThi = express.Router();

boDinhTuyenDeThi.get('/', xacThucTuyChon, layDanhSachDeThi);
boDinhTuyenDeThi.get('/code/:maDe', xacThucTuyChon, traCuuDeThiTheoMa);

boDinhTuyenDeThi.get(
  '/:id/statistics',
  xacThucNguoiDung,
  phanQuyenVaiTro('giang_vien', 'admin'),
  kiemTraObjectIdThamSo('id'),
  layThongKeVaPhoDiemDeThi
);
boDinhTuyenDeThi.get(
  '/:id/leaderboard',
  xacThucNguoiDung,
  phanQuyenVaiTro('giang_vien', 'admin'),
  kiemTraObjectIdThamSo('id'),
  layBangDiemDeThi
);

boDinhTuyenDeThi.get('/:id', xacThucTuyChon, kiemTraObjectIdThamSo('id'), layChiTietDeThi);

boDinhTuyenDeThi.post(
  '/',
  xacThucNguoiDung,
  phanQuyenVaiTro('giang_vien', 'admin'),
  kiemTraDuLieuDeThi,
  taoDeThi
);
boDinhTuyenDeThi.put(
  '/:id',
  xacThucNguoiDung,
  phanQuyenVaiTro('giang_vien', 'admin'),
  kiemTraObjectIdThamSo('id'),
  kiemTraDuLieuDeThi,
  capNhatDeThi
);
boDinhTuyenDeThi.delete(
  '/:id',
  xacThucNguoiDung,
  phanQuyenVaiTro('giang_vien', 'admin'),
  kiemTraObjectIdThamSo('id'),
  xoaDeThi
);

export default boDinhTuyenDeThi;
