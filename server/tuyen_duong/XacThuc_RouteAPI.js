import express from 'express';
import {
  dangKyTaiKhoan,
  dangNhapTaiKhoan,
  layThongTinCaNhan,
  capNhatHoSoCaNhan,
  doiMatKhauCaNhan,
  yeuCauDatLaiMatKhau,
  xacNhanDatLaiMatKhau,
} from '../dieu_khien/XacThuc_Controller.js';
import { xacThucNguoiDung } from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import {
  kiemTraDuLieuDangKy,
  kiemTraDuLieuDangNhap,
} from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenXacThuc = express.Router();

boDinhTuyenXacThuc.post('/register', kiemTraDuLieuDangKy, dangKyTaiKhoan);
boDinhTuyenXacThuc.post('/login', kiemTraDuLieuDangNhap, dangNhapTaiKhoan);
boDinhTuyenXacThuc.post('/forgot-password', yeuCauDatLaiMatKhau);
boDinhTuyenXacThuc.post('/reset-password', xacNhanDatLaiMatKhau);
boDinhTuyenXacThuc.get('/me', xacThucNguoiDung, layThongTinCaNhan);
boDinhTuyenXacThuc.put('/profile', xacThucNguoiDung, capNhatHoSoCaNhan);
boDinhTuyenXacThuc.put('/change-password', xacThucNguoiDung, doiMatKhauCaNhan);

export default boDinhTuyenXacThuc;
