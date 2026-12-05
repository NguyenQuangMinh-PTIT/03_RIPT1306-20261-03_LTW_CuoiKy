import mongoose from 'mongoose';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { MonHoc } from '../mo_hinh/MonHoc_ModelDB.js';
import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import {
  phanTichTepCauHoiExcelCSV,
  taoTepMauExcelCauHoi,
} from '../xu_ly_logic/NhapCauHoiExcel_Logic.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

export const layDanhSachCauHoi = bocBatLoiAsync(async (req, res) => {
  const {
    monHoc = '',
    doKho = '',
    loaiCauHoi = '',
    tuKhoa = '',
    chiCuaToi = '',
    trang = 1,
    gioiHan = 10,
    sapXepTheo = 'createdAt',
    thuTu = 'desc',
  } = req.query;

  const boLoc = { kichHoat: true };

  if (monHoc && mongoose.Types.ObjectId.isValid(monHoc)) {
    boLoc.monHoc = monHoc;
  }

  if (doKho) {
    const danhSachDoKho = String(doKho)
      .split(',')
      .map((muc) => muc.trim())
      .filter((muc) => ['de', 'trung_binh', 'kho'].includes(muc));
    if (danhSachDoKho.length > 0) {
      boLoc.doKho = { $in: danhSachDoKho };
    }
  }

  if (loaiCauHoi && ['mot_dap_an', 'nhieu_dap_an'].includes(loaiCauHoi)) {
    boLoc.loaiCauHoi = loaiCauHoi;
  }

  if (tuKhoa.trim()) {
    boLoc.noiDung = { $regex: tuKhoa.trim(), $options: 'i' };
  }

  if (chiCuaToi === 'true') {
    boLoc.nguoiTao = req.nguoiDung._id;
  }

  const soTrang = Math.max(1, Number(trang) || 1);
  const soBanGhiMoiTrang = Math.min(200, Math.max(1, Number(gioiHan) || 10));
  const boQua = (soTrang - 1) * soBanGhiMoiTrang;

  const cacTruongSapXep = ['createdAt', 'doKho', 'diem', 'loaiCauHoi'];
  const truongSapXep = cacTruongSapXep.includes(sapXepTheo) ? sapXepTheo : 'createdAt';
  const chieuSapXep = thuTu === 'asc' ? 1 : -1;

  const [danhSach, tongBanGhi] = await Promise.all([
    CauHoi.find(boLoc)
      .populate('monHoc', 'maMon tenMon')
      .populate('nguoiTao', 'hoTen email maSo')
      .sort({ [truongSapXep]: chieuSapXep })
      .skip(boQua)
      .limit(soBanGhiMoiTrang),
    CauHoi.countDocuments(boLoc),
  ]);

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      danhSach,
      phanTrang: {
        trangHienTai: soTrang,
        gioiHan: soBanGhiMoiTrang,
        tongBanGhi,
        tongSoTrang: Math.ceil(tongBanGhi / soBanGhiMoiTrang) || 1,
      },
    },
  });
});

export const thongKeSoCauHoiTheoDoKho = bocBatLoiAsync(async (req, res) => {
  const { monHocId } = req.params;
  const monHocTonTai = await MonHoc.findById(monHocId);
  if (!monHocTonTai) {
    throw new LoiUngDung('Không tìm thấy môn học', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  const ketQua = await CauHoi.aggregate([
    {
      $match: {
        monHoc: new mongoose.Types.ObjectId(monHocId),
        kichHoat: true,
      },
    },
    {
      $group: {
        _id: '$doKho',
        soLuong: { $sum: 1 },
      },
    },
  ]);

  const banDo = { de: 0, trung_binh: 0, kho: 0 };
  ketQua.forEach((muc) => {
    if (muc._id in banDo) {
      banDo[muc._id] = muc.soLuong;
    }
  });

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      monHoc: { _id: monHocTonTai._id, maMon: monHocTonTai.maMon, tenMon: monHocTonTai.tenMon },
      ...banDo,
      tongSo: banDo.de + banDo.trung_binh + banDo.kho,
    },
  });
});

export const layChiTietCauHoi = bocBatLoiAsync(async (req, res) => {
  const cauHoi = await CauHoi.findById(req.params.id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email');

  if (!cauHoi) {
    throw new LoiUngDung('Không tìm thấy câu hỏi', 404, 'KHONG_TIM_THAY_CAU_HOI');
  }

  return res.status(200).json({
    thanhCong: true,
    duLieu: cauHoi,
  });
});

export const taoCauHoi = bocBatLoiAsync(async (req, res) => {
  const {
    monHoc,
    noiDung,
    loaiCauHoi = 'mot_dap_an',
    doKho = 'trung_binh',
    danhSachDapAn,
    giaiThich = '',
    diem = 1,
  } = req.body;

  const monHocTonTai = await MonHoc.findById(monHoc);
  if (!monHocTonTai) {
    throw new LoiUngDung('Môn học được chọn không tồn tại', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  const cauHoiMoi = await CauHoi.create({
    monHoc,
    nguoiTao: req.nguoiDung._id,
    noiDung: noiDung.trim(),
    loaiCauHoi,
    doKho,
    danhSachDapAn: danhSachDapAn.map((dapAn) => ({
      noiDung: dapAn.noiDung.trim(),
      laDapAnDung: Boolean(dapAn.laDapAnDung),
    })),
    giaiThich: String(giaiThich).trim(),
    diem: Number(diem),
  });

  const ketQuaDayDu = await CauHoi.findById(cauHoiMoi._id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email');

  return res.status(201).json({
    thanhCong: true,
    thongBao: 'Thêm câu hỏi vào ngân hàng thành công',
    duLieu: ketQuaDayDu,
  });
});

export const capNhatCauHoi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const { monHoc, noiDung, loaiCauHoi, doKho, danhSachDapAn, giaiThich, diem } = req.body;

  const cauHoi = await CauHoi.findById(id);
  if (!cauHoi) {
    throw new LoiUngDung('Không tìm thấy câu hỏi cần sửa', 404, 'KHONG_TIM_THAY_CAU_HOI');
  }

  const laAdmin = req.nguoiDung.vaiTro === 'admin';
  const laChuSoHuu = cauHoi.nguoiTao.toString() === req.nguoiDung._id.toString();
  if (!laAdmin && !laChuSoHuu) {
    throw new LoiUngDung(
      'Bạn chỉ có quyền chỉnh sửa câu hỏi do chính mình tạo',
      403,
      'KHONG_CO_QUYEN_SUA_CAU_HOI'
    );
  }

  const monHocTonTai = await MonHoc.findById(monHoc);
  if (!monHocTonTai) {
    throw new LoiUngDung('Môn học được chọn không tồn tại', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  cauHoi.monHoc = monHoc;
  cauHoi.noiDung = noiDung.trim();
  cauHoi.loaiCauHoi = loaiCauHoi;
  cauHoi.doKho = doKho;
  cauHoi.danhSachDapAn = danhSachDapAn.map((dapAn) => ({
    ...(dapAn._id && mongoose.Types.ObjectId.isValid(dapAn._id) ? { _id: dapAn._id } : {}),
    noiDung: dapAn.noiDung.trim(),
    laDapAnDung: Boolean(dapAn.laDapAnDung),
  }));
  if (giaiThich !== undefined) cauHoi.giaiThich = String(giaiThich).trim();
  if (diem !== undefined) cauHoi.diem = Number(diem);

  await cauHoi.save();

  const ketQua = await CauHoi.findById(cauHoi._id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email');

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Cập nhật câu hỏi thành công',
    duLieu: ketQua,
  });
});

export const xoaCauHoi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;

  const cauHoi = await CauHoi.findById(id);
  if (!cauHoi) {
    throw new LoiUngDung('Không tìm thấy câu hỏi cần xóa', 404, 'KHONG_TIM_THAY_CAU_HOI');
  }

  const laAdmin = req.nguoiDung.vaiTro === 'admin';
  const laChuSoHuu = cauHoi.nguoiTao.toString() === req.nguoiDung._id.toString();
  if (!laAdmin && !laChuSoHuu) {
    throw new LoiUngDung(
      'Bạn chỉ có quyền xóa câu hỏi do chính mình tạo',
      403,
      'KHONG_CO_QUYEN_XOA_CAU_HOI'
    );
  }

  const soDeThiDangDung = await DeThi.countDocuments({ danhSachCauHoi: id });
  if (soDeThiDangDung > 0) {
    throw new LoiUngDung(
      `Không thể xóa câu hỏi vì đang nằm trong ${soDeThiDangDung} đề thi`,
      409,
      'CAU_HOI_DANG_TRONG_DE_THI'
    );
  }

  await CauHoi.findByIdAndDelete(id);

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đã xóa câu hỏi khỏi ngân hàng thành công',
  });
});

export const nhapCauHoiTuExcelCSV = bocBatLoiAsync(async (req, res) => {
  const { monHoc } = req.body || {};

  if (!req.file || !req.file.buffer) {
    throw new LoiUngDung(
      'Vui lòng chọn tệp Excel (.xlsx, .xls) hoặc CSV (.csv) để nhập câu hỏi',
      400,
      'THIEU_TEP_TAI_LEN'
    );
  }

  if (!monHoc || !mongoose.Types.ObjectId.isValid(monHoc)) {
    throw new LoiUngDung('Vui lòng chọn môn học hợp lệ để nhập câu hỏi', 400, 'MON_HOC_KHONG_HOP_LE');
  }

  const monHocTonTai = await MonHoc.findById(monHoc);
  if (!monHocTonTai) {
    throw new LoiUngDung('Môn học không tồn tại', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  const { danhSachHopLe, danhSachLoi } = phanTichTepCauHoiExcelCSV(
    req.file.buffer,
    monHocTonTai._id,
    req.nguoiDung._id
  );

  if (danhSachHopLe.length === 0) {
    throw new LoiUngDung(
      'Không có dòng câu hỏi hợp lệ nào trong tệp tải lên',
      400,
      'TEP_KHONG_CO_DU_LIEU_HOP_LE',
      danhSachLoi
    );
  }

  const cauHoiDaThem = await CauHoi.insertMany(danhSachHopLe, { ordered: false });

  return res.status(201).json({
    thanhCong: true,
    thongBao: `Đã nhập thành công ${cauHoiDaThem.length} câu hỏi${
      danhSachLoi.length > 0 ? ` (bỏ qua ${danhSachLoi.length} dòng lỗi)` : ''
    }`,
    duLieu: {
      soCauThanhCong: cauHoiDaThem.length,
      soDongLoi: danhSachLoi.length,
      danhSachLoi,
    },
  });
});

export const taiTepMauExcel = bocBatLoiAsync(async (_req, res) => {
  const boDemExcel = taoTepMauExcelCauHoi();

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="Mau_Nhap_Cau_Hoi_Trac_Nghiem.xlsx"'
  );

  return res.status(200).send(boDemExcel);
});
