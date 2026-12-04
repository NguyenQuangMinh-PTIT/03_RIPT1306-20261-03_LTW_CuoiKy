import mongoose from 'mongoose';
import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import { MonHoc } from '../mo_hinh/MonHoc_ModelDB.js';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { LuotThi } from '../mo_hinh/LuotThi_ModelDB.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

const taoMaDeTuDong = (maMon = 'EXAM') => {
  const tienTo = maMon.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || 'DE';
  const hauTo = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${tienTo}-${hauTo}`;
};
/*
 * [GHI CHÚ HÀM]: taoMaDeTuDong
 * - Chức năng: Sinh mã đề thi ngắn gọn, dễ nhớ (ví dụ INT143-A9K2) khi Giảng viên không tự nhập mã đề.
 * - Kiến thức áp dụng: ES6 Arrow Function, Template String, RegExp chuẩn hóa chuỗi, Math.random().toString(36).
 */

const bocCauHoiNgauNhienTheoDoKho = async (monHocId, coCauDoKho) => {
  const objectIdMon = new mongoose.Types.ObjectId(monHocId);
  const cacMucDo = ['de', 'trung_binh', 'kho'];
  const danhSachDaBoc = [];
  const loiThieuCauHoi = [];

  for (const mucDo of cacMucDo) {
    const soCanBoc = Number(coCauDoKho?.[mucDo] || 0);
    if (soCanBoc <= 0) {
      continue;
    }

    const soHienCo = await CauHoi.countDocuments({
      monHoc: objectIdMon,
      doKho: mucDo,
      kichHoat: true,
    });

    if (soHienCo < soCanBoc) {
      const tenMuc = mucDo === 'de' ? 'Dễ' : mucDo === 'trung_binh' ? 'Trung bình' : 'Khó';
      loiThieuCauHoi.push(
        `Mức ${tenMuc}: yêu cầu ${soCanBoc} câu nhưng ngân hàng môn này chỉ có ${soHienCo} câu`
      );
      continue;
    }

    const cauHoiMau = await CauHoi.aggregate([
      {
        $match: {
          monHoc: objectIdMon,
          doKho: mucDo,
          kichHoat: true,
        },
      },
      { $sample: { size: soCanBoc } },
      { $project: { _id: 1 } },
    ]);

    danhSachDaBoc.push(...cauHoiMau.map((muc) => muc._id));
  }

  if (loiThieuCauHoi.length > 0) {
    throw new LoiUngDung(
      'Ngân hàng câu hỏi không đủ số lượng theo cơ cấu độ khó yêu cầu',
      400,
      'KHONG_DU_CAU_HOI_NGAN_HANG',
      loiThieuCauHoi
    );
  }

  return danhSachDaBoc;
};
/*
 * [GHI CHÚ HÀM]: bocCauHoiNgauNhienTheoDoKho
 * - Chức năng: Bốc ngẫu nhiên N câu hỏi theo đúng cơ cấu độ khó (Dễ, Trung bình, Khó) của môn học bằng MongoDB Aggregation $sample, báo lỗi chi tiết nếu ngân hàng thiếu câu hỏi.
 * - Kiến thức áp dụng: MongoDB Aggregation Pipeline ($match, $sample, $project), Async/Await, ES6 Spread Operator, kiểm tra ràng buộc nghiệp vụ tạo đề ngẫu nhiên.
 */

const tinhTrangThaiDeThi = (deThi, hienTai = new Date()) => {
  if (!deThi.kichHoat) return 'tam_an';
  if (hienTai < new Date(deThi.thoiGianMo)) return 'sap_mo';
  if (hienTai > new Date(deThi.thoiGianDong)) return 'da_dong';
  return 'dang_mo';
};
/*
 * [GHI CHÚ HÀM]: tinhTrangThaiDeThi
 * - Chức năng: Xác định trạng thái thời gian thực của đề thi (dang_mo, sap_mo, da_dong, tam_an) dựa trên thời điểm hiện tại của server.
 * - Kiến thức áp dụng: ES6 Arrow Function, Default Parameter, chuẩn hóa so sánh mốc thời gian server.
 */

export const layDanhSachDeThi = bocBatLoiAsync(async (req, res) => {
  const {
    monHoc = '',
    trangThai = '',
    tuKhoa = '',
    chiCuaToi = '',
    trang = 1,
    gioiHan = 10,
    sapXepTheo = 'createdAt',
    thuTu = 'desc',
  } = req.query;

  const laQuanLy =
    req.nguoiDung && ['giang_vien', 'admin'].includes(req.nguoiDung.vaiTro);
  const hienTai = new Date();
  const boLoc = {};

  if (!laQuanLy) {
    boLoc.kichHoat = true;
  }

  if (monHoc && mongoose.Types.ObjectId.isValid(monHoc)) {
    boLoc.monHoc = monHoc;
  }

  if (tuKhoa.trim()) {
    const bieuThucTim = { $regex: tuKhoa.trim(), $options: 'i' };
    boLoc.$or = [{ tieuDe: bieuThucTim }, { maDe: bieuThucTim }, { moTa: bieuThucTim }];
  }

  if (trangThai === 'dang_mo') {
    boLoc.kichHoat = true;
    boLoc.thoiGianMo = { $lte: hienTai };
    boLoc.thoiGianDong = { $gte: hienTai };
  } else if (trangThai === 'sap_mo') {
    boLoc.kichHoat = true;
    boLoc.thoiGianMo = { $gt: hienTai };
  } else if (trangThai === 'da_dong') {
    boLoc.thoiGianDong = { $lt: hienTai };
  }

  if (chiCuaToi === 'true' && req.nguoiDung) {
    boLoc.nguoiTao = req.nguoiDung._id;
  }

  const soTrang = Math.max(1, Number(trang) || 1);
  const soBanGhiMoiTrang = Math.min(100, Math.max(1, Number(gioiHan) || 10));
  const boQua = (soTrang - 1) * soBanGhiMoiTrang;

  const cacTruongSapXep = ['createdAt', 'thoiGianMo', 'thoiGianDong', 'thoiGianLamBai', 'tieuDe'];
  const truongSapXep = cacTruongSapXep.includes(sapXepTheo) ? sapXepTheo : 'createdAt';
  const chieuSapXep = thuTu === 'asc' ? 1 : -1;

  const [danhSachDe, tongBanGhi] = await Promise.all([
    DeThi.find(boLoc)
      .populate('monHoc', 'maMon tenMon')
      .populate('nguoiTao', 'hoTen email maSo')
      .sort({ [truongSapXep]: chieuSapXep })
      .skip(boQua)
      .limit(soBanGhiMoiTrang)
      .lean(),
    DeThi.countDocuments(boLoc),
  ]);

  const danhSachIdDe = danhSachDe.map((de) => de._id);

  // Đếm tổng lượt đã nộp cho mỗi đề và (nếu là thí sinh) trạng thái làm bài của chính thí sinh đó
  const [thongKeLuotNop, luotThiCuaThiSinh] = await Promise.all([
    LuotThi.aggregate([
      {
        $match: {
          deThi: { $in: danhSachIdDe },
          trangThai: { $in: ['da_nop', 'het_gio_tu_nop'] },
        },
      },
      { $group: { _id: '$deThi', tongLuotNop: { $sum: 1 } } },
    ]),
    req.nguoiDung && req.nguoiDung.vaiTro === 'thi_sinh'
      ? LuotThi.find({
          deThi: { $in: danhSachIdDe },
          thiSinh: req.nguoiDung._id,
        })
          .select('deThi trangThai thoiDiemHetHan diemSo')
          .lean()
      : Promise.resolve([]),
  ]);

  const banDoTongLuotNop = new Map(
    thongKeLuotNop.map((muc) => [muc._id.toString(), muc.tongLuotNop])
  );

  const banDoLuotCuaToi = new Map();
  luotThiCuaThiSinh.forEach((luot) => {
    const khoaDe = luot.deThi.toString();
    const hienCo = banDoLuotCuaToi.get(khoaDe) || {
      soLuotDaDung: 0,
      luotDangLamId: null,
      diemCaoNhatCuaToi: null,
    };

    const laDangLamConHan =
      luot.trangThai === 'dang_lam' && new Date(luot.thoiDiemHetHan) > hienTai;

    if (laDangLamConHan) {
      hienCo.luotDangLamId = luot._id;
    } else {
      hienCo.soLuotDaDung += 1;
      if (
        luot.trangThai !== 'dang_lam' &&
        (hienCo.diemCaoNhatCuaToi === null || luot.diemSo > hienCo.diemCaoNhatCuaToi)
      ) {
        hienCo.diemCaoNhatCuaToi = luot.diemSo;
      }
    }
    banDoLuotCuaToi.set(khoaDe, hienCo);
  });

  const danhSachKetQua = danhSachDe.map((de) => {
    const idStr = de._id.toString();
    const thongTinCuaToi = banDoLuotCuaToi.get(idStr) || {
      soLuotDaDung: 0,
      luotDangLamId: null,
      diemCaoNhatCuaToi: null,
    };

    // Tuyệt đối không trả nội dung câu hỏi/đáp án trong danh sách đề thi
    const { danhSachCauHoi, ...thongTinAnToan } = de;

    return {
      ...thongTinAnToan,
      soLuongCauHoi: Array.isArray(danhSachCauHoi) ? danhSachCauHoi.length : 0,
      trangThaiThoiGian: tinhTrangThaiDeThi(de, hienTai),
      tongLuotNop: banDoTongLuotNop.get(idStr) || 0,
      soLuotDaDungCuaToi: thongTinCuaToi.soLuotDaDung,
      luotDangLamId: thongTinCuaToi.luotDangLamId,
      diemCaoNhatCuaToi: thongTinCuaToi.diemCaoNhatCuaToi,
    };
  });

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      danhSach: danhSachKetQua,
      thoiGianMayChu: hienTai,
      phanTrang: {
        trangHienTai: soTrang,
        gioiHan: soBanGhiMoiTrang,
        tongBanGhi,
        tongSoTrang: Math.ceil(tongBanGhi / soBanGhiMoiTrang) || 1,
      },
    },
  });
});
/*
 * [GHI CHÚ HÀM]: layDanhSachDeThi
 * - Chức năng: Lấy danh sách kỳ thi có lọc theo môn học, trạng thái thời gian (đang mở/sắp mở/đã đóng bằng $lte/$gte/$gt/$lt), tìm kiếm từ khóa ($regex), phân trang và bổ sung số lượt đã làm của thí sinh hiện tại mà không lộ danh sách câu hỏi.
 * - Kiến thức áp dụng: MongoDB Operators ($regex, $or, $in, $lte, $gte, $gt, $lt), Aggregation ($group), ES6 Object Rest Destructuring tách danhSachCauHoi để bảo mật.
 */

export const traCuuDeThiTheoMa = bocBatLoiAsync(async (req, res) => {
  const maDeChuan = String(req.params.maDe || '').trim().toUpperCase();
  if (!maDeChuan) {
    throw new LoiUngDung('Vui lòng nhập mã đề thi', 400, 'THIEU_MA_DE');
  }

  const deThi = await DeThi.findOne({ maDe: maDeChuan, kichHoat: true })
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen')
    .lean();

  if (!deThi) {
    throw new LoiUngDung(
      `Không tìm thấy đề thi nào có mã "${maDeChuan}"`,
      404,
      'KHONG_TIM_THAY_MA_DE'
    );
  }

  const hienTai = new Date();
  const { danhSachCauHoi, ...thongTinAnToan } = deThi;

  let soLuotDaDungCuaToi = 0;
  let luotDangLamId = null;

  if (req.nguoiDung && req.nguoiDung.vaiTro === 'thi_sinh') {
    const cacLuot = await LuotThi.find({
      deThi: deThi._id,
      thiSinh: req.nguoiDung._id,
    })
      .select('trangThai thoiDiemHetHan')
      .lean();

    cacLuot.forEach((luot) => {
      if (luot.trangThai === 'dang_lam' && new Date(luot.thoiDiemHetHan) > hienTai) {
        luotDangLamId = luot._id;
      } else {
        soLuotDaDungCuaToi += 1;
      }
    });
  }

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      ...thongTinAnToan,
      soLuongCauHoi: Array.isArray(danhSachCauHoi) ? danhSachCauHoi.length : 0,
      trangThaiThoiGian: tinhTrangThaiDeThi(deThi, hienTai),
      soLuotDaDungCuaToi,
      luotDangLamId,
      thoiGianMayChu: hienTai,
    },
  });
});
/*
 * [GHI CHÚ HÀM]: traCuuDeThiTheoMa
 * - Chức năng: Cho phép Thí sinh tra cứu nhanh đề thi bằng mã đề (ví dụ: LTW2026) để kiểm tra điều kiện giờ mở/đóng và số lượt còn lại trước khi bấm bắt đầu thi.
 * - Kiến thức áp dụng: Express Dynamic Route (:maDe), Mongoose findOne().populate().lean(), bảo mật ẩn danhSachCauHoi khỏi payload trả về.
 */

export const layChiTietDeThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const laQuanLy =
    req.nguoiDung && ['giang_vien', 'admin'].includes(req.nguoiDung.vaiTro);

  const truyVan = DeThi.findById(id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email maSo');

  if (laQuanLy) {
    truyVan.populate('danhSachCauHoi');
  }

  const deThi = await truyVan.lean();
  if (!deThi) {
    throw new LoiUngDung('Không tìm thấy đề thi', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const hienTai = new Date();
  if (!laQuanLy) {
    const { danhSachCauHoi, ...thongTinAnToan } = deThi;
    return res.status(200).json({
      thanhCong: true,
      duLieu: {
        ...thongTinAnToan,
        soLuongCauHoi: Array.isArray(danhSachCauHoi) ? danhSachCauHoi.length : 0,
        trangThaiThoiGian: tinhTrangThaiDeThi(deThi, hienTai),
        thoiGianMayChu: hienTai,
      },
    });
  }

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      ...deThi,
      soLuongCauHoi: Array.isArray(deThi.danhSachCauHoi) ? deThi.danhSachCauHoi.length : 0,
      trangThaiThoiGian: tinhTrangThaiDeThi(deThi, hienTai),
    },
  });
});
/*
 * [GHI CHÚ HÀM]: layChiTietDeThi
 * - Chức năng: Lấy chi tiết đề thi phân biệt theo vai trò — Giảng viên/Admin thấy đầy đủ câu hỏi để quản lý; Thí sinh tuyệt đối không nhận được câu hỏi hay đáp án qua endpoint này.
 * - Kiến thức áp dụng: Role-based Data Projection, Conditional Mongoose populate(), ES6 Object Rest Destructuring.
 */

export const taoDeThi = bocBatLoiAsync(async (req, res) => {
  const {
    tieuDe,
    moTa = '',
    maDe = '',
    monHoc,
    cheDoChonCauHoi = 'thu_cong',
    danhSachCauHoi = [],
    coCauDoKho = { de: 0, trung_binh: 0, kho: 0 },
    thoiGianLamBai,
    thoiGianMo,
    thoiGianDong,
    soLanThiToiDa = 1,
    tronCauHoi = true,
    tronDapAn = true,
    choPhepXemDapAn = true,
    diemDat = 5,
    kichHoat = true,
  } = req.body;

  const monHocTonTai = await MonHoc.findById(monHoc);
  if (!monHocTonTai) {
    throw new LoiUngDung('Môn học không tồn tại', 404, 'KHONG_TIM_THAY_MON_HOC');
  }

  let danhSachIdCauHoiChinhThuc = [];
  let coCauLuuTru = { de: 0, trung_binh: 0, kho: 0 };

  if (cheDoChonCauHoi === 'ngau_nhien') {
    coCauLuuTru = {
      de: Number(coCauDoKho?.de || 0),
      trung_binh: Number(coCauDoKho?.trung_binh || 0),
      kho: Number(coCauDoKho?.kho || 0),
    };
    danhSachIdCauHoiChinhThuc = await bocCauHoiNgauNhienTheoDoKho(monHoc, coCauLuuTru);
  } else {
    const danhSachIdKhongTrung = [...new Set(danhSachCauHoi.map((id) => id.toString()))];
    const cacCauHoiTimThay = await CauHoi.find({
      _id: { $in: danhSachIdKhongTrung },
      monHoc,
      kichHoat: true,
    }).select('_id doKho');

    if (cacCauHoiTimThay.length !== danhSachIdKhongTrung.length) {
      throw new LoiUngDung(
        'Một số câu hỏi được chọn không tồn tại hoặc không thuộc môn học đã chọn',
        400,
        'CAU_HOI_KHONG_HOP_LE'
      );
    }

    danhSachIdCauHoiChinhThuc = cacCauHoiTimThay.map((ch) => ch._id);
    cacCauHoiTimThay.forEach((ch) => {
      if (ch.doKho in coCauLuuTru) {
        coCauLuuTru[ch.doKho] += 1;
      }
    });
  }

  const maDeChuan = maDe.trim()
    ? maDe.trim().toUpperCase()
    : taoMaDeTuDong(monHocTonTai.maMon);

  const trungMaDe = await DeThi.findOne({ maDe: maDeChuan });
  if (trungMaDe) {
    throw new LoiUngDung(`Mã đề "${maDeChuan}" đã tồn tại, vui lòng chọn mã khác`, 409, 'MA_DE_DA_TON_TAI');
  }

  const deThiMoi = await DeThi.create({
    tieuDe: tieuDe.trim(),
    moTa: String(moTa).trim(),
    maDe: maDeChuan,
    monHoc,
    nguoiTao: req.nguoiDung._id,
    cheDoChonCauHoi,
    coCauDoKho: coCauLuuTru,
    danhSachCauHoi: danhSachIdCauHoiChinhThuc,
    thoiGianLamBai: Number(thoiGianLamBai),
    thoiGianMo: new Date(thoiGianMo),
    thoiGianDong: new Date(thoiGianDong),
    soLanThiToiDa: Number(soLanThiToiDa),
    tronCauHoi: Boolean(tronCauHoi),
    tronDapAn: Boolean(tronDapAn),
    choPhepXemDapAn: Boolean(choPhepXemDapAn),
    diemDat: Number(diemDat),
    kichHoat: Boolean(kichHoat),
  });

  const ketQua = await DeThi.findById(deThiMoi._id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email');

  return res.status(201).json({
    thanhCong: true,
    thongBao: 'Tạo đề thi thành công',
    duLieu: {
      ...ketQua.toObject(),
      soLuongCauHoi: ketQua.danhSachCauHoi.length,
      trangThaiThoiGian: ketQua.layTrangThaiThoiGian(),
    },
  });
});
/*
 * [GHI CHÚ HÀM]: taoDeThi
 * - Chức năng: Cho phép Giảng viên/Admin tạo đề thi theo 2 phương thức: chọn thủ công từng câu hoặc bốc ngẫu nhiên N câu theo cơ cấu độ khó; kiểm tra duy nhất mã đề và cấu hình thời gian.
 * - Kiến thức áp dụng: MongoDB $in & Aggregation $sample, ES6 Set loại trùng ID, Mongoose create() + populate(), HTTP 201 Created & 409 Conflict.
 */

export const capNhatDeThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const {
    tieuDe,
    moTa,
    maDe,
    monHoc,
    cheDoChonCauHoi,
    danhSachCauHoi,
    coCauDoKho,
    thoiGianLamBai,
    thoiGianMo,
    thoiGianDong,
    soLanThiToiDa,
    tronCauHoi,
    tronDapAn,
    choPhepXemDapAn,
    diemDat,
    kichHoat,
  } = req.body;

  const deThi = await DeThi.findById(id);
  if (!deThi) {
    throw new LoiUngDung('Không tìm thấy đề thi cần cập nhật', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const laAdmin = req.nguoiDung.vaiTro === 'admin';
  const laChuSoHuu = deThi.nguoiTao.toString() === req.nguoiDung._id.toString();
  if (!laAdmin && !laChuSoHuu) {
    throw new LoiUngDung(
      'Bạn chỉ có quyền chỉnh sửa đề thi do mình tạo',
      403,
      'KHONG_CO_QUYEN_SUA_DE_THI'
    );
  }

  if (maDe && maDe.trim()) {
    const maDeChuan = maDe.trim().toUpperCase();
    const trungMa = await DeThi.findOne({ maDe: maDeChuan, _id: { $ne: id } });
    if (trungMa) {
      throw new LoiUngDung(`Mã đề "${maDeChuan}" đã được dùng bởi đề thi khác`, 409, 'MA_DE_DA_TON_TAI');
    }
    deThi.maDe = maDeChuan;
  }

  const monHocMoi = monHoc || deThi.monHoc;
  if (cheDoChonCauHoi === 'ngau_nhien' && coCauDoKho) {
    const coCauMoi = {
      de: Number(coCauDoKho.de || 0),
      trung_binh: Number(coCauDoKho.trung_binh || 0),
      kho: Number(coCauDoKho.kho || 0),
    };
    deThi.danhSachCauHoi = await bocCauHoiNgauNhienTheoDoKho(monHocMoi, coCauMoi);
    deThi.coCauDoKho = coCauMoi;
    deThi.cheDoChonCauHoi = 'ngau_nhien';
  } else if (Array.isArray(danhSachCauHoi) && danhSachCauHoi.length > 0) {
    const idKhongTrung = [...new Set(danhSachCauHoi.map((item) => item.toString()))];
    const cacCauHoi = await CauHoi.find({
      _id: { $in: idKhongTrung },
      monHoc: monHocMoi,
      kichHoat: true,
    }).select('_id doKho');

    if (cacCauHoi.length !== idKhongTrung.length) {
      throw new LoiUngDung('Danh sách câu hỏi cập nhật có câu không hợp lệ', 400, 'CAU_HOI_KHONG_HOP_LE');
    }

    const coCauMoi = { de: 0, trung_binh: 0, kho: 0 };
    cacCauHoi.forEach((ch) => {
      if (ch.doKho in coCauMoi) coCauMoi[ch.doKho] += 1;
    });
    deThi.danhSachCauHoi = cacCauHoi.map((ch) => ch._id);
    deThi.coCauDoKho = coCauMoi;
    deThi.cheDoChonCauHoi = 'thu_cong';
  }

  deThi.tieuDe = tieuDe.trim();
  if (moTa !== undefined) deThi.moTa = String(moTa).trim();
  deThi.monHoc = monHocMoi;
  deThi.thoiGianLamBai = Number(thoiGianLamBai);
  deThi.thoiGianMo = new Date(thoiGianMo);
  deThi.thoiGianDong = new Date(thoiGianDong);
  if (soLanThiToiDa !== undefined) deThi.soLanThiToiDa = Number(soLanThiToiDa);
  if (tronCauHoi !== undefined) deThi.tronCauHoi = Boolean(tronCauHoi);
  if (tronDapAn !== undefined) deThi.tronDapAn = Boolean(tronDapAn);
  if (choPhepXemDapAn !== undefined) deThi.choPhepXemDapAn = Boolean(choPhepXemDapAn);
  if (diemDat !== undefined) deThi.diemDat = Number(diemDat);
  if (kichHoat !== undefined) deThi.kichHoat = Boolean(kichHoat);

  await deThi.save();

  const ketQua = await DeThi.findById(deThi._id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email');

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Cập nhật đề thi thành công',
    duLieu: {
      ...ketQua.toObject(),
      soLuongCauHoi: ketQua.danhSachCauHoi.length,
      trangThaiThoiGian: ketQua.layTrangThaiThoiGian(),
    },
  });
});
/*
 * [GHI CHÚ HÀM]: capNhatDeThi
 * - Chức năng: Cập nhật thông tin, lịch mở/đóng, cấu hình hoặc danh sách câu hỏi của đề thi sau khi kiểm tra quyền sở hữu ở server.
 * - Kiến thức áp dụng: Ownership Check (HTTP 403), MongoDB $ne & $in, Mongoose document.save(), tái tính cơ cấu độ khó tự động.
 */

export const xoaDeThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const xoaCaLuotThi = req.query.xoaCaLuotThi === 'true';

  const deThi = await DeThi.findById(id);
  if (!deThi) {
    throw new LoiUngDung('Không tìm thấy đề thi cần xóa', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const laAdmin = req.nguoiDung.vaiTro === 'admin';
  const laChuSoHuu = deThi.nguoiTao.toString() === req.nguoiDung._id.toString();
  if (!laAdmin && !laChuSoHuu) {
    throw new LoiUngDung('Bạn chỉ có quyền xóa đề thi do mình tạo', 403, 'KHONG_CO_QUYEN_XOA_DE_THI');
  }

  const soLuotThi = await LuotThi.countDocuments({ deThi: id });
  if (soLuotThi > 0 && !xoaCaLuotThi) {
    throw new LoiUngDung(
      `Đề thi đã có ${soLuotThi} lượt thi của thí sinh. Hãy xác nhận xóa kèm lịch sử thi hoặc tạm ẩn đề thi`,
      409,
      'DE_THI_DA_CO_LUOT_THI'
    );
  }

  if (soLuotThi > 0 && xoaCaLuotThi) {
    await LuotThi.deleteMany({ deThi: id });
  }

  await DeThi.findByIdAndDelete(id);

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đã xóa đề thi thành công',
  });
});
/*
 * [GHI CHÚ HÀM]: xoaDeThi
 * - Chức năng: Xóa đề thi với kiểm tra quyền sở hữu và chốt bảo vệ nếu đề thi đã có thí sinh tham gia (hỗ trợ xóa kèm lượt thi khi xác nhận tường minh).
 * - Kiến thức áp dụng: Ownership Authorization, Cascade Delete có kiểm soát, HTTP 200/403/404/409.
 */
