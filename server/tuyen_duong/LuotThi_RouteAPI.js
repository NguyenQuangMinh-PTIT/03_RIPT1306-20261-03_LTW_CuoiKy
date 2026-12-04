import express from 'express';
import {
  batDauHoacTiepTucThi,
  layChiTietLuotThi,
  luuNhapBaiThi,
  ghiNhanRoiTab,
  nopBaiThi,
  layLichSuThiCaNhan,
} from '../dieu_khien/LuotThi_Controller.js';
import {
  xacThucNguoiDung,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import { kiemTraObjectIdThamSo } from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';

const boDinhTuyenLuotThi = express.Router();

boDinhTuyenLuotThi.use(xacThucNguoiDung);

boDinhTuyenLuotThi.post('/start', phanQuyenVaiTro('thi_sinh'), batDauHoacTiepTucThi);
boDinhTuyenLuotThi.get('/my-history', phanQuyenVaiTro('thi_sinh'), layLichSuThiCaNhan);

boDinhTuyenLuotThi.get('/:id', kiemTraObjectIdThamSo('id'), layChiTietLuotThi);
boDinhTuyenLuotThi.patch(
  '/:id/draft',
  phanQuyenVaiTro('thi_sinh'),
  kiemTraObjectIdThamSo('id'),
  luuNhapBaiThi
);
boDinhTuyenLuotThi.post(
  '/:id/tab-warning',
  phanQuyenVaiTro('thi_sinh'),
  kiemTraObjectIdThamSo('id'),
  ghiNhanRoiTab
);
boDinhTuyenLuotThi.post(
  '/:id/submit',
  phanQuyenVaiTro('thi_sinh'),
  kiemTraObjectIdThamSo('id'),
  nopBaiThi
);

export default boDinhTuyenLuotThi;
