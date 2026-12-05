import { MonHoc } from '../mo_hinh/MonHoc_ModelDB.js';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

export const layDanhSachMonHoc = bocBatLoiAsync(async (req, res) => {
  const {
    tuKhoa = '',
    kichHoat = '',
    trang = 1,
    gioiHan = 50,
    sapXepTheo = 'tenMon',
    thuTu = 'asc',
  } = req.query;

  const boLoc = {};
  if (tuKhoa.trim()) {
    const bieuThucTim = { $regex: tuKhoa.trim(), $options: 'i' };
    boLoc.$or = [{ maMon: bieuThucTim }, { tenMon: bieuThucTim }, { moTa: bieuThucTim }];
  }
  if (kichHoat === 'true') boLoc.kichHoat = true;
  if (kichHoat === 'false') boLoc.kichHoat = false;

  const soTrang = Math.max(1, Number(trang) || 1);
  const soBanGhiMoiTrang = Math.min(100, Math.max(1, Number(gioiHan) || 50));
  const boQua = (soTrang - 1) * soBanGhiMoiTrang;

  const cacTruongSapXep = ['tenMon', 'maMon', 'soTinChi', 'createdAt'];
  const truongSapXep = cacTruongSapXep.includes(sapXepTheo) ? sapXepTheo : 'tenMon';
  const chieuSapXep = thuTu === 'desc' ? -1 : 1;

  const [danhSachMon, tongBanGhi, thongKeCauHoi, thongKeDeThi] = await Promise.all([
    MonHoc.find(boLoc)
      .populate('nguoiTao', 'hoTen email')
      .sort({ [truongSapXep]: chieuSapXep })
      .skip(boQua)
      .limit(soBanGhiMoiTrang)
      .lean(),
    MonHoc.countDocuments(boLoc),
    CauHoi.aggregate([
      { $match: { kichHoat: true } },
      { $group: { _id: '$monHoc', soCauHoi: { $sum: 1 } } },
    ]),
    DeThi.aggregate([
      { $group: { _id: '$monHoc', soDeThi: { $sum: 1 } } },
    ]),
  ]);

  const banDoSoCauHoi = new Map(thongKeCauHoi.map((muc) => [muc._id.toString(), muc.soCauHoi]));
  const banDoSoDeThi = new Map(thongKeDeThi.map((muc) => [muc._id.toString(), muc.soDeThi]));

  const danhSachDayDu = danhSachMon.map((mon) => ({
    ...mon,
    soCauHoi: banDoSoCauHoi.get(mon._id.toString()) || 0,
    soDeThi: banDoSoDeThi.get(mon._id.toString()) || 0,
  }));

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      danhSach: danhSachDayDu,
      phanTrang: {
        trangHienTai: soTrang,
        gioiHan: soBanGhiMoiTrang,
        tongBanGhi,
        tongSoTrang: Math.ceil(tongBanGhi / soBanGhiMoiTrang) || 1,
      },
    },
  });
});

export const layChiTietMonHoc = bocBatLoiAsync(async (req, res) => {
  const monHoc = await MonHoc.findById(req.params.id).populate('nguoiTao', 'hoTen email');
  if (!monHoc) {
    throw new LoiUngDung('Không tìm thấy môn học', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  return res.status(200).json({
    thanhCong: true,
    duLieu: monHoc,
  });
});

export const taoMonHoc = bocBatLoiAsync(async (req, res) => {
  const { maMon, tenMon, moTa = '', soTinChi = 3, kichHoat = true } = req.body;
  const maMonChuan = maMon.trim().toUpperCase();

  const daTonTai = await MonHoc.findOne({ maMon: maMonChuan });
  if (daTonTai) {
    throw new LoiUngDung(`Mã môn học "${maMonChuan}" đã tồn tại`, 409, 'MA_MON_DA_TON_TAI');
  }

  const monHocMoi = await MonHoc.create({
    maMon: maMonChuan,
    tenMon: tenMon.trim(),
    moTa: String(moTa).trim(),
    soTinChi: Number(soTinChi),
    kichHoat: Boolean(kichHoat),
    nguoiTao: req.nguoiDung._id,
  });

  return res.status(201).json({
    thanhCong: true,
    thongBao: 'Thêm môn học mới thành công',
    duLieu: monHocMoi,
  });
});

export const capNhatMonHoc = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const { maMon, tenMon, moTa, soTinChi, kichHoat } = req.body;

  const monHoc = await MonHoc.findById(id);
  if (!monHoc) {
    throw new LoiUngDung('Không tìm thấy môn học cần cập nhật', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  const maMonChuan = maMon.trim().toUpperCase();
  const trungMa = await MonHoc.findOne({ maMon: maMonChuan, _id: { $ne: id } });
  if (trungMa) {
    throw new LoiUngDung(`Mã môn học "${maMonChuan}" đã thuộc về môn khác`, 409, 'MA_MON_DA_TON_TAI');
  }

  monHoc.maMon = maMonChuan;
  monHoc.tenMon = tenMon.trim();
  if (moTa !== undefined) monHoc.moTa = String(moTa).trim();
  if (soTinChi !== undefined) monHoc.soTinChi = Number(soTinChi);
  if (kichHoat !== undefined) monHoc.kichHoat = Boolean(kichHoat);

  await monHoc.save();

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Cập nhật môn học thành công',
    duLieu: monHoc,
  });
});

export const xoaMonHoc = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;

  const monHoc = await MonHoc.findById(id);
  if (!monHoc) {
    throw new LoiUngDung('Không tìm thấy môn học cần xóa', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  const [soCauHoi, soDeThi] = await Promise.all([
    CauHoi.countDocuments({ monHoc: id }),
    DeThi.countDocuments({ monHoc: id }),
  ]);

  if (soCauHoi > 0 || soDeThi > 0) {
    throw new LoiUngDung(
      `Không thể xóa môn học vì đang có ${soCauHoi} câu hỏi và ${soDeThi} đề thi liên kết`,
      409,
      'MON_HOC_DANG_DUOC_SU_DUNG'
    );
  }

  await MonHoc.findByIdAndDelete(id);

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đã xóa môn học thành công',
  });
});
