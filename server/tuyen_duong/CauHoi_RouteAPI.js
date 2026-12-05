import express from 'express';
import {
  layDanhSachCauHoi,
  thongKeSoCauHoiTheoDoKho,
  layChiTietCauHoi,
  taoCauHoi,
  capNhatCauHoi,
  xoaCauHoi,
  nhapCauHoiTuExcelCSV,
  taiTepMauExcel,
} from '../dieu_khien/CauHoi_Controller.js';
import {
  xacThucNguoiDung,
  phanQuyenVaiTro,
} from '../trung_gian/XacThucVaPhanQuyen_Middleware.js';
import {
  kiemTraObjectIdThamSo,
  kiemTraDuLieuCauHoi,
} from '../trung_gian/KiemTraDuLieuDauVao_Middleware.js';
import { taiLenMotTepExcel } from '../trung_gian/TaiLenTepExcel_Middleware.js';

const boDinhTuyenCauHoi = express.Router();

boDinhTuyenCauHoi.use(xacThucNguoiDung, phanQuyenVaiTro('giang_vien', 'admin'));

boDinhTuyenCauHoi.get('/', layDanhSachCauHoi);
boDinhTuyenCauHoi.get('/template', taiTepMauExcel);
boDinhTuyenCauHoi.get('/summary/:monHocId', kiemTraObjectIdThamSo('monHocId'), thongKeSoCauHoiTheoDoKho);
boDinhTuyenCauHoi.post('/import', taiLenMotTepExcel, nhapCauHoiTuExcelCSV);

boDinhTuyenCauHoi.get('/:id', kiemTraObjectIdThamSo('id'), layChiTietCauHoi);
boDinhTuyenCauHoi.post('/', kiemTraDuLieuCauHoi, taoCauHoi);
boDinhTuyenCauHoi.put('/:id', kiemTraObjectIdThamSo('id'), kiemTraDuLieuCauHoi, capNhatCauHoi);
boDinhTuyenCauHoi.delete('/:id', kiemTraObjectIdThamSo('id'), xoaCauHoi);

export default boDinhTuyenCauHoi;
