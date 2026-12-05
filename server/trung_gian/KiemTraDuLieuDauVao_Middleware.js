import mongoose from 'mongoose';
import { LoiUngDung } from '../xu_ly_logic/LoiUngDung_Logic.js';

const BIEU_THUC_EMAIL = /^\S+@\S+\.\S+$/;

const kiemTraCoChuoiKhongRong = (giaTri) =>
  typeof giaTri === 'string' && giaTri.trim().length > 0;

const traLoiNeuCoLoi = (danhSachLoi, next) => {
  if (danhSachLoi.length > 0) {
    return next(
      new LoiUngDung(
        danhSachLoi[0],
        400,
        'DU_LIEU_DAU_VAO_KHONG_HOP_LE',
        danhSachLoi
      )
    );
  }
  return next();
};

export const kiemTraObjectIdThamSo = (tenThamSo = 'id') => (req, _res, next) => {
  const giaTriId = req.params[tenThamSo];
  if (!mongoose.Types.ObjectId.isValid(giaTriId)) {
    return next(
      new LoiUngDung(
        `Mã định danh "${tenThamSo}" không đúng định dạng ObjectId hợp lệ`,
        400,
        'OBJECT_ID_KHONG_HOP_LE'
      )
    );
  }
  return next();
};

export const kiemTraDuLieuDangKy = (req, _res, next) => {
  const { hoTen, email, matKhau, maSo } = req.body || {};
  const loi = [];

  if (!kiemTraCoChuoiKhongRong(hoTen) || hoTen.trim().length < 2) {
    loi.push('Họ và tên phải có tối thiểu 2 ký tự');
  }
  if (!kiemTraCoChuoiKhongRong(email) || !BIEU_THUC_EMAIL.test(email.trim())) {
    loi.push('Địa chỉ email không đúng định dạng');
  }
  if (typeof matKhau !== 'string' || matKhau.length < 6) {
    loi.push('Mật khẩu phải có tối thiểu 6 ký tự');
  }
  if (maSo !== undefined && typeof maSo !== 'string') {
    loi.push('Mã số sinh viên/giảng viên phải là chuỗi ký tự');
  }

  return traLoiNeuCoLoi(loi, next);
};

export const kiemTraDuLieuDangNhap = (req, _res, next) => {
  const { email, matKhau } = req.body || {};
  const loi = [];

  if (!kiemTraCoChuoiKhongRong(email) || !BIEU_THUC_EMAIL.test(email.trim())) {
    loi.push('Vui lòng nhập email hợp lệ');
  }
  if (!kiemTraCoChuoiKhongRong(matKhau)) {
    loi.push('Vui lòng nhập mật khẩu');
  }

  return traLoiNeuCoLoi(loi, next);
};

export const kiemTraDuLieuMonHoc = (req, _res, next) => {
  const { maMon, tenMon, soTinChi } = req.body || {};
  const loi = [];

  if (!kiemTraCoChuoiKhongRong(maMon) || maMon.trim().length < 2) {
    loi.push('Mã môn học không được trống và tối thiểu 2 ký tự');
  }
  if (!kiemTraCoChuoiKhongRong(tenMon) || tenMon.trim().length < 2) {
    loi.push('Tên môn học không được trống và tối thiểu 2 ký tự');
  }
  if (soTinChi !== undefined) {
    const giaTriTinChi = Number(soTinChi);
    if (Number.isNaN(giaTriTinChi) || giaTriTinChi < 1 || giaTriTinChi > 10) {
      loi.push('Số tín chỉ phải là số trong khoảng từ 1 đến 10');
    }
  }

  return traLoiNeuCoLoi(loi, next);
};

export const kiemTraDuLieuCauHoi = (req, _res, next) => {
  const { monHoc, noiDung, loaiCauHoi, doKho, danhSachDapAn, diem } = req.body || {};
  const loi = [];

  if (!mongoose.Types.ObjectId.isValid(monHoc)) {
    loi.push('Vui lòng chọn môn học hợp lệ cho câu hỏi');
  }
  if (!kiemTraCoChuoiKhongRong(noiDung) || noiDung.trim().length < 5) {
    loi.push('Nội dung câu hỏi phải có ít nhất 5 ký tự');
  }
  if (!['mot_dap_an', 'nhieu_dap_an'].includes(loaiCauHoi || 'mot_dap_an')) {
    loi.push('Loại câu hỏi không hợp lệ (mot_dap_an hoặc nhieu_dap_an)');
  }
  if (!['de', 'trung_binh', 'kho'].includes(doKho || 'trung_binh')) {
    loi.push('Độ khó không hợp lệ (de, trung_binh hoặc kho)');
  }

  if (!Array.isArray(danhSachDapAn) || danhSachDapAn.length < 2) {
    loi.push('Câu hỏi phải có tối thiểu 2 phương án trả lời');
  } else {
    const coDapAnRong = danhSachDapAn.some(
      (dapAn) => !dapAn || !kiemTraCoChuoiKhongRong(dapAn.noiDung)
    );
    if (coDapAnRong) {
      loi.push('Nội dung từng phương án trả lời không được để trống');
    }
    const soDapAnDung = danhSachDapAn.filter((dapAn) => Boolean(dapAn?.laDapAnDung)).length;
    const loaiThucTe = loaiCauHoi || 'mot_dap_an';
    if (loaiThucTe === 'mot_dap_an' && soDapAnDung !== 1) {
      loi.push('Câu hỏi 1 đáp án đúng phải chọn duy nhất 1 phương án đúng');
    }
    if (loaiThucTe === 'nhieu_dap_an' && soDapAnDung < 1) {
      loi.push('Câu hỏi nhiều đáp án đúng phải có ít nhất 1 phương án đúng');
    }
  }

  if (diem !== undefined) {
    const diemSo = Number(diem);
    if (Number.isNaN(diemSo) || diemSo < 0.25 || diemSo > 10) {
      loi.push('Điểm câu hỏi phải nằm trong khoảng 0.25 đến 10');
    }
  }

  return traLoiNeuCoLoi(loi, next);
};

export const kiemTraDuLieuDeThi = (req, _res, next) => {
  const {
    tieuDe,
    monHoc,
    cheDoChonCauHoi = 'thu_cong',
    danhSachCauHoi,
    coCauDoKho,
    thoiGianLamBai,
    thoiGianMo,
    thoiGianDong,
    soLanThiToiDa,
    diemDat,
  } = req.body || {};

  const loi = [];

  if (!kiemTraCoChuoiKhongRong(tieuDe) || tieuDe.trim().length < 3) {
    loi.push('Tiêu đề đề thi phải có tối thiểu 3 ký tự');
  }
  if (!mongoose.Types.ObjectId.isValid(monHoc)) {
    loi.push('Môn học của đề thi không hợp lệ');
  }
  if (!['thu_cong', 'ngau_nhien'].includes(cheDoChonCauHoi)) {
    loi.push('Chế độ chọn câu hỏi chỉ nhận thu_cong hoặc ngau_nhien');
  }

  if (cheDoChonCauHoi === 'thu_cong') {
    if (!Array.isArray(danhSachCauHoi) || danhSachCauHoi.length < 1) {
      loi.push('Đề thi chọn thủ công phải có ít nhất 1 câu hỏi');
    } else if (danhSachCauHoi.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      loi.push('Danh sách câu hỏi chứa mã định danh không hợp lệ');
    }
  } else {
    const soDe = Number(coCauDoKho?.de || 0);
    const soTB = Number(coCauDoKho?.trung_binh || 0);
    const soKho = Number(coCauDoKho?.kho || 0);
    if (soDe < 0 || soTB < 0 || soKho < 0 || soDe + soTB + soKho < 1) {
      loi.push('Cơ cấu độ khó bốc ngẫu nhiên phải có tổng số câu hỏi tối thiểu là 1');
    }
  }

  const phutLamBai = Number(thoiGianLamBai);
  if (Number.isNaN(phutLamBai) || phutLamBai < 1 || phutLamBai > 300) {
    loi.push('Thời gian làm bài phải từ 1 đến 300 phút');
  }

  const ngayMo = new Date(thoiGianMo);
  const ngayDong = new Date(thoiGianDong);
  if (Number.isNaN(ngayMo.getTime())) {
    loi.push('Thời gian mở đề không hợp lệ');
  }
  if (Number.isNaN(ngayDong.getTime())) {
    loi.push('Thời gian đóng đề không hợp lệ');
  }
  if (!Number.isNaN(ngayMo.getTime()) && !Number.isNaN(ngayDong.getTime()) && ngayDong <= ngayMo) {
    loi.push('Thời gian đóng đề phải lớn hơn thời gian mở đề');
  }

  if (soLanThiToiDa !== undefined) {
    const soLan = Number(soLanThiToiDa);
    if (Number.isNaN(soLan) || soLan < 1 || soLan > 20) {
      loi.push('Số lần thi tối đa phải từ 1 đến 20');
    }
  }

  if (diemDat !== undefined) {
    const diem = Number(diemDat);
    if (Number.isNaN(diem) || diem < 0 || diem > 10) {
      loi.push('Điểm đạt phải nằm trong khoảng 0 đến 10');
    }
  }

  return traLoiNeuCoLoi(loi, next);
};

export const kiemTraDuLieuTaoNguoiDungAdmin = (req, _res, next) => {
  const { hoTen, email, matKhau, vaiTro } = req.body || {};
  const loi = [];

  if (!kiemTraCoChuoiKhongRong(hoTen) || hoTen.trim().length < 2) {
    loi.push('Họ và tên phải có tối thiểu 2 ký tự');
  }
  if (!kiemTraCoChuoiKhongRong(email) || !BIEU_THUC_EMAIL.test(email.trim())) {
    loi.push('Email không đúng định dạng');
  }
  if (typeof matKhau !== 'string' || matKhau.length < 6) {
    loi.push('Mật khẩu phải có tối thiểu 6 ký tự');
  }
  if (vaiTro && !['thi_sinh', 'giang_vien', 'admin'].includes(vaiTro)) {
    loi.push('Vai trò phải là thi_sinh, giang_vien hoặc admin');
  }

  return traLoiNeuCoLoi(loi, next);
};
