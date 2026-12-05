import express from 'express';
import {
  layDanhSachNguoiDung,
  taoNguoiDungMoi,
  capNhatNguoiDung,
  chuyenTrangThaiKhoaTaiKhoan,
  xoaNguoiDung,
} from '../dieu_khien/NguoiDung_Controller.js';
import {
  xacThucNguoiDung,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import {
  kiemTraObjectIdThamSo,
  kiemTraDuLieuTaoNguoiDungAdmin,
} from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenNguoiDung = express.Router();

boDinhTuyenNguoiDung.use(xacThucNguoiDung, phanQuyenVaiTro('admin'));

boDinhTuyenNguoiDung.get('/', layDanhSachNguoiDung);
boDinhTuyenNguoiDung.post('/', kiemTraDuLieuTaoNguoiDungAdmin, taoNguoiDungMoi);
boDinhTuyenNguoiDung.put('/:id', kiemTraObjectIdThamSo('id'), capNhatNguoiDung);
boDinhTuyenNguoiDung.patch('/:id/status', kiemTraObjectIdThamSo('id'), chuyenTrangThaiKhoaTaiKhoan);
boDinhTuyenNguoiDung.delete('/:id', kiemTraObjectIdThamSo('id'), xoaNguoiDung);

export default boDinhTuyenNguoiDung;
