import express from 'express';
import {
  layDanhSachMonHoc,
  layChiTietMonHoc,
  taoMonHoc,
  capNhatMonHoc,
  xoaMonHoc,
} from '../dieu_khien/MonHoc_Controller.js';
import {
  xacThucNguoiDung,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import {
  kiemTraObjectIdThamSo,
  kiemTraDuLieuMonHoc,
} from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenMonHoc = express.Router();

boDinhTuyenMonHoc.get('/', layDanhSachMonHoc);
boDinhTuyenMonHoc.get('/:id', kiemTraObjectIdThamSo('id'), layChiTietMonHoc);

boDinhTuyenMonHoc.post(
  '/',
  xacThucNguoiDung,
  phanQuyenVaiTro('admin'),
  kiemTraDuLieuMonHoc,
  taoMonHoc
);
boDinhTuyenMonHoc.put(
  '/:id',
  xacThucNguoiDung,
  phanQuyenVaiTro('admin'),
  kiemTraObjectIdThamSo('id'),
  kiemTraDuLieuMonHoc,
  capNhatMonHoc
);
boDinhTuyenMonHoc.delete(
  '/:id',
  xacThucNguoiDung,
  phanQuyenVaiTro('admin'),
  kiemTraObjectIdThamSo('id'),
  xoaMonHoc
);

export default boDinhTuyenMonHoc;
