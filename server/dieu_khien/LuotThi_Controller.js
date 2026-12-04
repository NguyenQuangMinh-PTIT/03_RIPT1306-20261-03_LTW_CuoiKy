import mongoose from 'mongoose';
import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { LuotThi } from '../mo_hinh/LuotThi_ModelDB.js';
import { bienMoiTruong } from '../cau_hinh/BienMoiTruong_Config.js';
import { taoCauTrucDeDaTronChoThiSinh } from '../xu_ly_logic/TronCauHoiVaDapAn_Logic.js';
import {
  anDapAnDungChoClient,
  chamDiemToanBoBaiThi,
  taoChiTietKetQuaSauNop,
} from '../xu_ly_logic/TinhDiemVaChamBai_Logic.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

const taiBanDoCauHoiTheoCauTruc = async (cauTrucDaTron) => {
  const danhSachId = cauTrucDaTron.map((muc) => muc.cauHoi);
  const danhSachCauHoi = await CauHoi.find({ _id: { $in: danhSachId } }).lean();
  return new Map(danhSachCauHoi.map((ch) => [ch._id.toString(), ch]));
};


const chotLuotThiBoDoDaHetHan = async (luotThi) => {
  const banDoCauHoi = await taiBanDoCauHoiTheoCauTruc(luotThi.cauTrucDaTron);
  const ketQuaCham = chamDiemToanBoBaiThi(
    banDoCauHoi,
    luotThi.cauTrucDaTron,
    luotThi.danhSachCauTraLoi
  );

  const thoiGianLamGiay = Math.max(
    0,
    Math.round((luotThi.thoiDiemHetHan.getTime() - luotThi.thoiDiemBatDau.getTime()) / 1000)
  );

  luotThi.danhSachCauTraLoi = ketQuaCham.danhSachCauTraLoiDaCham;
  luotThi.soCauDung = ketQuaCham.soCauDung;
  luotThi.tongSoCau = ketQuaCham.tongSoCau;
  luotThi.diemSo = ketQuaCham.diemSo;
  luotThi.trangThai = 'het_gio_tu_nop';
  luotThi.thoiDiemNopBai = luotThi.thoiDiemHetHan;
  luotThi.thoiGianLamThucTeGiay = thoiGianLamGiay;

  await luotThi.save();
  return luotThi;
};


export const batDauHoacTiepTucThi = bocBatLoiAsync(async (req, res) => {
  const { deThiId, maDe } = req.body || {};
  const thiSinhId = req.nguoiDung._id;

  let deThi = null;
  if (deThiId && mongoose.Types.ObjectId.isValid(deThiId)) {
    deThi = await DeThi.findById(deThiId).populate('monHoc', 'maMon tenMon');
  } else if (maDe && String(maDe).trim()) {
    deThi = await DeThi.findOne({
      maDe: String(maDe).trim().toUpperCase(),
    }).populate('monHoc', 'maMon tenMon');
  } else {
    throw new LoiUngDung('Vui lòng cung cấp deThiId hoặc maDe để vào thi', 400, 'THIEU_THONG_TIN_DE_THI');
  }

  if (!deThi || !deThi.kichHoat) {
    throw new LoiUngDung('Không tìm thấy đề thi hoặc đề thi đang tạm khóa', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const hienTai = new Date();
  if (hienTai < deThi.thoiGianMo) {
    throw new LoiUngDung(
      `Kỳ thi chưa tới giờ mở đề (Mở lúc: ${deThi.thoiGianMo.toLocaleString('vi-VN')})`,
      400,
      'KY_THI_CHUA_MO'
    );
  }
  if (hienTai > deThi.thoiGianDong) {
    throw new LoiUngDung(
      'Kỳ thi đã kết thúc khung giờ mở đề. Bạn không thể bắt đầu làm bài',
      400,
      'KY_THI_DA_DONG'
    );
  }

  const luotDangLam = await LuotThi.findOne({
    deThi: deThi._id,
    thiSinh: thiSinhId,
    trangThai: 'dang_lam',
  });

  if (luotDangLam) {
    const conThoiGianMs =
      Math.min(luotDangLam.thoiDiemHetHan.getTime(), deThi.thoiGianDong.getTime()) -
      hienTai.getTime();

    if (conThoiGianMs > 0) {

      const banDoCauHoi = await taiBanDoCauHoiTheoCauTruc(luotDangLam.cauTrucDaTron);
      const danhSachCauHoiAnDapAn = anDapAnDungChoClient(
        luotDangLam.cauTrucDaTron,
        banDoCauHoi,
        luotDangLam.danhSachCauTraLoi
      );

      return res.status(200).json({
        thanhCong: true,
        thongBao: 'Tiếp tục phiên làm bài đang diễn ra',
        duLieu: {
          luotThiId: luotDangLam._id,
          lanThiThu: luotDangLam.lanThiThu,
          trangThai: luotDangLam.trangThai,
          thoiDiemBatDau: luotDangLam.thoiDiemBatDau,
          thoiDiemHetHan: luotDangLam.thoiDiemHetHan,
          thoiGianMayChu: hienTai,
          thoiGianConLaiGiay: Math.max(0, Math.floor(conThoiGianMs / 1000)),
          soLanRoiTab: luotDangLam.soLanRoiTab,
          deThi: {
            _id: deThi._id,
            tieuDe: deThi.tieuDe,
            maDe: deThi.maDe,
            monHoc: deThi.monHoc,
            thoiGianLamBai: deThi.thoiGianLamBai,
            thoiGianDong: deThi.thoiGianDong,
            soLanThiToiDa: deThi.soLanThiToiDa,
          },
          danhSachCauHoi: danhSachCauHoiAnDapAn,
        },
      });
    }

    await chotLuotThiBoDoDaHetHan(luotDangLam);
  }

  const soLuotDaThi = await LuotThi.countDocuments({
    deThi: deThi._id,
    thiSinh: thiSinhId,
  });

  if (soLuotDaThi >= deThi.soLanThiToiDa) {
    throw new LoiUngDung(
      `Bạn đã sử dụng hết ${deThi.soLanThiToiDa}/${deThi.soLanThiToiDa} lượt thi cho đề này`,
      400,
      'HET_LUOT_THI'
    );
  }

  const danhSachCauHoiGoc = await CauHoi.find({
    _id: { $in: deThi.danhSachCauHoi },
  }).lean();

  if (danhSachCauHoiGoc.length === 0) {
    throw new LoiUngDung('Đề thi hiện không có câu hỏi hợp lệ', 400, 'DE_THI_RONG');
  }

  const cauTrucDaTron = taoCauTrucDeDaTronChoThiSinh(danhSachCauHoiGoc, {
    tronCauHoi: deThi.tronCauHoi,
    tronDapAn: deThi.tronDapAn,
  });

  const thoiDiemBatDau = hienTai;
  const hanTheoThoiLuongMs = thoiDiemBatDau.getTime() + deThi.thoiGianLamBai * 60 * 1000;
  const thoiDiemHetHan = new Date(Math.min(hanTheoThoiLuongMs, deThi.thoiGianDong.getTime()));

  const danhSachTraLoiKhoiTao = cauTrucDaTron.map((muc) => ({
    cauHoi: muc.cauHoi,
    dapAnDaChon: [],
    danhDauXemLai: false,
  }));

  const luotThiMoi = await LuotThi.create({
    deThi: deThi._id,
    thiSinh: thiSinhId,
    lanThiThu: soLuotDaThi + 1,
    thoiDiemBatDau,
    thoiDiemHetHan,
    trangThai: 'dang_lam',
    cauTrucDaTron,
    danhSachCauTraLoi: danhSachTraLoiKhoiTao,
    tongSoCau: cauTrucDaTron.length,
  });

  const banDoCauHoi = new Map(danhSachCauHoiGoc.map((ch) => [ch._id.toString(), ch]));
  const danhSachCauHoiAnDapAn = anDapAnDungChoClient(
    cauTrucDaTron,
    banDoCauHoi,
    danhSachTraLoiKhoiTao
  );

  return res.status(201).json({
    thanhCong: true,
    thongBao: 'Bắt đầu làm bài thi thành công',
    duLieu: {
      luotThiId: luotThiMoi._id,
      lanThiThu: luotThiMoi.lanThiThu,
      trangThai: luotThiMoi.trangThai,
      thoiDiemBatDau: luotThiMoi.thoiDiemBatDau,
      thoiDiemHetHan: luotThiMoi.thoiDiemHetHan,
      thoiGianMayChu: hienTai,
      thoiGianConLaiGiay: Math.max(
        0,
        Math.floor((thoiDiemHetHan.getTime() - hienTai.getTime()) / 1000)
      ),
      soLanRoiTab: 0,
      deThi: {
        _id: deThi._id,
        tieuDe: deThi.tieuDe,
        maDe: deThi.maDe,
        monHoc: deThi.monHoc,
        thoiGianLamBai: deThi.thoiGianLamBai,
        thoiGianDong: deThi.thoiGianDong,
        soLanThiToiDa: deThi.soLanThiToiDa,
      },
      danhSachCauHoi: danhSachCauHoiAnDapAn,
    },
  });
});

export const layChiTietLuotThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;

  const luotThi = await LuotThi.findById(id)
    .populate({
      path: 'deThi',
      select: 'tieuDe maDe monHoc thoiGianLamBai thoiGianMo thoiGianDong soLanThiToiDa choPhepXemDapAn diemDat nguoiTao',
      populate: { path: 'monHoc', select: 'maMon tenMon' },
    })
    .populate('thiSinh', 'hoTen email maSo');

  if (!luotThi) {
    throw new LoiUngDung('Không tìm thấy lượt thi', 404, 'KHONG_TIM_THAY_LUOT_THI');
  }

  const laChuSoHuu = luotThi.thiSinh._id.toString() === req.nguoiDung._id.toString();
  const laQuanLy = ['giang_vien', 'admin'].includes(req.nguoiDung.vaiTro);

  if (!laChuSoHuu && !laQuanLy) {
    throw new LoiUngDung(
      'Bạn không có quyền xem bài làm của thí sinh khác',
      403,
      'KHONG_CO_QUYEN_XEM_LUOT_THI'
    );
  }

  const banDoCauHoi = await taiBanDoCauHoiTheoCauTruc(luotThi.cauTrucDaTron);
  const hienTai = new Date();

  if (luotThi.trangThai === 'dang_lam') {
    const hanCuoiMs = Math.min(
      luotThi.thoiDiemHetHan.getTime(),
      new Date(luotThi.deThi.thoiGianDong).getTime()
    );
    const thoiGianConLaiGiay = Math.max(0, Math.floor((hanCuoiMs - hienTai.getTime()) / 1000));

    return res.status(200).json({
      thanhCong: true,
      duLieu: {
        luotThiId: luotThi._id,
        lanThiThu: luotThi.lanThiThu,
        trangThai: luotThi.trangThai,
        thoiDiemBatDau: luotThi.thoiDiemBatDau,
        thoiDiemHetHan: luotThi.thoiDiemHetHan,
        thoiGianMayChu: hienTai,
        thoiGianConLaiGiay,
        soLanRoiTab: luotThi.soLanRoiTab,
        deThi: luotThi.deThi,
        thiSinh: luotThi.thiSinh,
        danhSachCauHoi: anDapAnDungChoClient(
          luotThi.cauTrucDaTron,
          banDoCauHoi,
          luotThi.danhSachCauTraLoi
        ),
      },
    });
  }

  const duocXemDapAn = laQuanLy || Boolean(luotThi.deThi?.choPhepXemDapAn);
  const chiTietCauHoi = taoChiTietKetQuaSauNop(
    luotThi.cauTrucDaTron,
    banDoCauHoi,
    luotThi.danhSachCauTraLoi,
    duocXemDapAn
  );

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      luotThiId: luotThi._id,
      lanThiThu: luotThi.lanThiThu,
      trangThai: luotThi.trangThai,
      diemSo: luotThi.diemSo,
      soCauDung: luotThi.soCauDung,
      tongSoCau: luotThi.tongSoCau,
      datYeuCau: luotThi.diemSo >= (luotThi.deThi?.diemDat ?? 5),
      thoiDiemBatDau: luotThi.thoiDiemBatDau,
      thoiDiemNopBai: luotThi.thoiDiemNopBai,
      thoiGianLamThucTeGiay: luotThi.thoiGianLamThucTeGiay,
      soLanRoiTab: luotThi.soLanRoiTab,
      lichSuRoiTab: luotThi.lichSuRoiTab,
      choPhepXemDapAn: duocXemDapAn,
      deThi: luotThi.deThi,
      thiSinh: luotThi.thiSinh,
      chiTietCauHoi,
    },
  });
});


export const luuNhapBaiThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const { danhSachCauTraLoi } = req.body || {};

  if (!Array.isArray(danhSachCauTraLoi)) {
    throw new LoiUngDung('Dữ liệu danhSachCauTraLoi phải là một mảng', 400, 'DU_LIEU_KHONG_HOP_LE');
  }

  const luotThi = await LuotThi.findById(id).populate('deThi', 'thoiGianDong');
  if (!luotThi) {
    throw new LoiUngDung('Không tìm thấy lượt thi', 404, 'KHONG_TIM_THAY_LUOT_THI');
  }

  if (luotThi.thiSinh.toString() !== req.nguoiDung._id.toString()) {
    throw new LoiUngDung('Bạn không có quyền lưu nháp bài thi của người khác', 403, 'KHONG_CO_QUYEN');
  }

  if (luotThi.trangThai !== 'dang_lam') {
    throw new LoiUngDung('Bài thi đã nộp, không thể cập nhật bản nháp', 400, 'BAI_THI_DA_NOP');
  }

  const hienTai = new Date();
  const hanCuoiMs = Math.min(
    luotThi.thoiDiemHetHan.getTime(),
    new Date(luotThi.deThi.thoiGianDong).getTime()
  );

  if (hienTai.getTime() > hanCuoiMs) {
    throw new LoiUngDung('Đã hết thời gian làm bài, không thể lưu nháp thêm', 400, 'QUA_THOI_GIAN');
  }

  const banDoGuiLen = new Map(
    danhSachCauTraLoi
      .filter((muc) => muc && muc.cauHoi)
      .map((muc) => [
        muc.cauHoi.toString(),
        {
          dapAnDaChon: Array.isArray(muc.dapAnDaChon) ? muc.dapAnDaChon : [],
          danhDauXemLai: Boolean(muc.danhDauXemLai),
        },
      ])
  );

  luotThi.danhSachCauTraLoi = luotThi.cauTrucDaTron.map((mucTron) => {
    const khoaCauHoi = mucTron.cauHoi.toString();
    const tapDapAnHopLe = new Set(mucTron.thuTuDapAn.map((item) => item.toString()));
    const giaTriMoi = banDoGuiLen.get(khoaCauHoi);

    if (!giaTriMoi) {
      const giaTriCu = luotThi.danhSachCauTraLoi.find(
        (item) => item.cauHoi.toString() === khoaCauHoi
      );
      return giaTriCu || { cauHoi: mucTron.cauHoi, dapAnDaChon: [], danhDauXemLai: false };
    }

    const dapAnHopLe = giaTriMoi.dapAnDaChon
      .map((item) => item.toString())
      .filter((item) => tapDapAnHopLe.has(item));

    return {
      cauHoi: mucTron.cauHoi,
      dapAnDaChon: [...new Set(dapAnHopLe)],
      danhDauXemLai: giaTriMoi.danhDauXemLai,
    };
  });

  await luotThi.save();

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đã đồng bộ bản nháp lên máy chủ',
    duLieu: {
      thoiDiemDongBo: hienTai,
    },
  });
});


export const ghiNhanRoiTab = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const { lyDo = 'Chuyển sang tab hoặc cửa sổ khác' } = req.body || {};

  const luotThi = await LuotThi.findById(id);
  if (!luotThi) {
    throw new LoiUngDung('Không tìm thấy lượt thi', 404, 'KHONG_TIM_THAY_LUOT_THI');
  }

  if (luotThi.thiSinh.toString() !== req.nguoiDung._id.toString()) {
    throw new LoiUngDung('Không có quyền cập nhật lượt thi này', 403, 'KHONG_CO_QUYEN');
  }

  if (luotThi.trangThai !== 'dang_lam') {
    return res.status(200).json({
      thanhCong: true,
      duLieu: { soLanRoiTab: luotThi.soLanRoiTab },
    });
  }

  const luotSauCapNhat = await LuotThi.findByIdAndUpdate(
    id,
    {
      $inc: { soLanRoiTab: 1 },
      $push: {
        lichSuRoiTab: {
          thoiDiem: new Date(),
          lyDo: String(lyDo).trim().slice(0, 200),
        },
      },
    },
    { new: true }
  );

  return res.status(200).json({
    thanhCong: true,
    thongBao: 'Đã ghi nhận cảnh báo rời khỏi màn hình thi',
    duLieu: {
      soLanRoiTab: luotSauCapNhat.soLanRoiTab,
    },
  });
});


export const nopBaiThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const { danhSachCauTraLoi = [], tuDongNop = false } = req.body || {};

  const luotThi = await LuotThi.findById(id).populate({
    path: 'deThi',
    populate: { path: 'monHoc', select: 'maMon tenMon' },
  });

  if (!luotThi) {
    throw new LoiUngDung('Không tìm thấy lượt thi để nộp bài', 404, 'KHONG_TIM_THAY_LUOT_THI');
  }

  if (luotThi.thiSinh.toString() !== req.nguoiDung._id.toString()) {
    throw new LoiUngDung('Bạn không có quyền nộp bài thay thí sinh khác', 403, 'KHONG_CO_QUYEN');
  }

  if (luotThi.trangThai !== 'dang_lam') {
    throw new LoiUngDung('Bài thi này đã được nộp trước đó', 400, 'BAI_THI_DA_NOP');
  }

  const deThi = luotThi.deThi;
  const hienTai = new Date();
  const hienTaiMs = hienTai.getTime();

  const bienDoTreMangMs = tuDongNop ? bienMoiTruong.thoiGianAnHanGiay * 1000 : 0;

  if (hienTaiMs < deThi.thoiGianMo.getTime() || hienTaiMs > deThi.thoiGianDong.getTime() + bienDoTreMangMs) {
    throw new LoiUngDung(
      'Ngoài khung giờ mở/đóng đề thi. Hệ thống từ chối tiếp nhận bài nộp!',
      400,
      'NGOAI_KHUNG_GIO_MO_DE'
    );
  }

  if (hienTaiMs > luotThi.thoiDiemHetHan.getTime() + bienDoTreMangMs) {
    throw new LoiUngDung(
      'Đã quá thời gian làm bài cho phép. Hệ thống từ chối tiếp nhận bài nộp!',
      400,
      'QUA_THOI_GIAN_NOP_BAI'
    );
  }

  const duLieuTraLoiDeCham =
    Array.isArray(danhSachCauTraLoi) && danhSachCauTraLoi.length > 0
      ? danhSachCauTraLoi
      : luotThi.danhSachCauTraLoi;

  const banDoCauHoi = await taiBanDoCauHoiTheoCauTruc(luotThi.cauTrucDaTron);
  const ketQuaCham = chamDiemToanBoBaiThi(
    banDoCauHoi,
    luotThi.cauTrucDaTron,
    duLieuTraLoiDeCham
  );

  const thoiLuongToiDaGiay = deThi.thoiGianLamBai * 60;
  const thoiGianThucTeGiay = Math.min(
    thoiLuongToiDaGiay,
    Math.max(1, Math.round((hienTaiMs - luotThi.thoiDiemBatDau.getTime()) / 1000))
  );

  luotThi.danhSachCauTraLoi = ketQuaCham.danhSachCauTraLoiDaCham;
  luotThi.soCauDung = ketQuaCham.soCauDung;
  luotThi.tongSoCau = ketQuaCham.tongSoCau;
  luotThi.diemSo = ketQuaCham.diemSo;
  luotThi.thoiDiemNopBai = hienTai;
  luotThi.thoiGianLamThucTeGiay = thoiGianThucTeGiay;
  luotThi.trangThai = tuDongNop ? 'het_gio_tu_nop' : 'da_nop';

  await luotThi.save();

  const chiTietCauHoi = taoChiTietKetQuaSauNop(
    luotThi.cauTrucDaTron,
    banDoCauHoi,
    luotThi.danhSachCauTraLoi,
    Boolean(deThi.choPhepXemDapAn)
  );

  return res.status(200).json({
    thanhCong: true,
    thongBao: tuDongNop
      ? 'Hết giờ làm bài! Hệ thống đã tự động nộp và chấm điểm bài thi của bạn'
      : 'Nộp bài và chấm điểm thành công',
    duLieu: {
      luotThiId: luotThi._id,
      lanThiThu: luotThi.lanThiThu,
      trangThai: luotThi.trangThai,
      diemSo: luotThi.diemSo,
      soCauDung: luotThi.soCauDung,
      tongSoCau: luotThi.tongSoCau,
      datYeuCau: luotThi.diemSo >= (deThi.diemDat ?? 5),
      thoiDiemBatDau: luotThi.thoiDiemBatDau,
      thoiDiemNopBai: luotThi.thoiDiemNopBai,
      thoiGianLamThucTeGiay: luotThi.thoiGianLamThucTeGiay,
      soLanRoiTab: luotThi.soLanRoiTab,
      choPhepXemDapAn: Boolean(deThi.choPhepXemDapAn),
      deThi: {
        _id: deThi._id,
        tieuDe: deThi.tieuDe,
        maDe: deThi.maDe,
        monHoc: deThi.monHoc,
        diemDat: deThi.diemDat,
      },
      chiTietCauHoi,
    },
  });
});


export const layLichSuThiCaNhan = bocBatLoiAsync(async (req, res) => {
  const { trang = 1, gioiHan = 10, deThi = '' } = req.query;

  const boLoc = { thiSinh: req.nguoiDung._id };
  if (deThi && mongoose.Types.ObjectId.isValid(deThi)) {
    boLoc.deThi = deThi;
  }

  const soTrang = Math.max(1, Number(trang) || 1);
  const soBanGhiMoiTrang = Math.min(50, Math.max(1, Number(gioiHan) || 10));
  const boQua = (soTrang - 1) * soBanGhiMoiTrang;

  const [danhSach, tongBanGhi] = await Promise.all([
    LuotThi.find(boLoc)
      .select('-cauTrucDaTron -danhSachCauTraLoi')
      .populate({
        path: 'deThi',
        select: 'tieuDe maDe monHoc thoiGianLamBai diemDat',
        populate: { path: 'monHoc', select: 'maMon tenMon' },
      })
      .sort({ createdAt: -1 })
      .skip(boQua)
      .limit(soBanGhiMoiTrang)
      .lean(),
    LuotThi.countDocuments(boLoc),
  ]);

  const danhSachKetQua = danhSach.map((luot) => ({
    ...luot,
    datYeuCau: luot.trangThai !== 'dang_lam' && luot.diemSo >= (luot.deThi?.diemDat ?? 5),
  }));

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      danhSach: danhSachKetQua,
      phanTrang: {
        trangHienTai: soTrang,
        gioiHan: soBanGhiMoiTrang,
        tongBanGhi,
        tongSoTrang: Math.ceil(tongBanGhi / soBanGhiMoiTrang) || 1,
      },
    },
  });
});
