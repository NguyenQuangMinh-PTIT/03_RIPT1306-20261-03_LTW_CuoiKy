import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import { NguoiDung } from '../mo_hinh/NguoiDung_ModelDB.js';
import { MonHoc } from '../mo_hinh/MonHoc_ModelDB.js';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { LuotThi } from '../mo_hinh/LuotThi_ModelDB.js';
import {
  thongKeTongQuanVaPhoDiemDeThi,
  layBangXepHangVaBangDiemDeThi,
} from '../xu_ly_logic/ThongKePhoDiem_Aggregation.js';
import { LoiUngDung, bocBatLoiAsync } from '../xu_ly_logic/LoiUngDung_Logic.js';

export const layThongKeVaPhoDiemDeThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;

  const deThi = await DeThi.findById(id)
    .populate('monHoc', 'maMon tenMon')
    .populate('nguoiTao', 'hoTen email')
    .lean();

  if (!deThi) {
    throw new LoiUngDung('Không tìm thấy đề thi để thống kê', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const ketQuaThongKe = await thongKeTongQuanVaPhoDiemDeThi(deThi._id, deThi.diemDat ?? 5);

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      deThi: {
        _id: deThi._id,
        tieuDe: deThi.tieuDe,
        maDe: deThi.maDe,
        monHoc: deThi.monHoc,
        nguoiTao: deThi.nguoiTao,
        soLuongCauHoi: deThi.danhSachCauHoi?.length || 0,
        thoiGianLamBai: deThi.thoiGianLamBai,
        thoiGianMo: deThi.thoiGianMo,
        thoiGianDong: deThi.thoiGianDong,
        diemDat: deThi.diemDat ?? 5,
      },
      ...ketQuaThongKe,
    },
  });
});
/*
 * [GHI CHÚ HÀM]: layThongKeVaPhoDiemDeThi
 * - Chức năng: API cho Giảng viên và Admin lấy điểm trung bình, tỷ lệ đạt, số lượt nộp và mảng dữ liệu phổ điểm 7 khoảng điểm được tính hoàn toàn bằng MongoDB Aggregation Pipeline.
 * - Kiến thức áp dụng: Express Controller, gọi tầng Aggregation Pipeline (ThongKePhoDiem_Aggregation), HTTP 200/404.
 */

export const layBangDiemDeThi = bocBatLoiAsync(async (req, res) => {
  const { id } = req.params;
  const {
    trang = 1,
    gioiHan = 10,
    sapXepTheo = 'diemSo',
    thuTu = 'desc',
    tuKhoa = '',
  } = req.query;

  const deThiTonTai = await DeThi.findById(id).select('_id tieuDe maDe diemDat');
  if (!deThiTonTai) {
    throw new LoiUngDung('Không tìm thấy đề thi', 404, 'KHONG_TIM_THAY_DE_THI');
  }

  const ketQua = await layBangXepHangVaBangDiemDeThi({
    deThiId: id,
    trang,
    gioiHan,
    sapXepTheo,
    thuTuSapXep: thuTu,
    tuKhoa,
  });

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      diemDat: deThiTonTai.diemDat ?? 5,
      ...ketQua,
    },
  });
});
/*
 * [GHI CHÚ HÀM]: layBangDiemDeThi
 * - Chức năng: API trả về bảng điểm & bảng xếp hạng của một đề thi có phân trang, tìm kiếm thí sinh và sắp xếp nhiều cột ngay trên MongoDB server.
 * - Kiến thức áp dụng: Server-side Pagination & Sorting với MongoDB Aggregation ($lookup, $sort, $skip, $limit), ES6 Destructuring.
 */

export const layTongQuanHeThong = bocBatLoiAsync(async (_req, res) => {
  const hienTai = new Date();

  const [
    thongKeVaiTro,
    tongMonHoc,
    tongCauHoi,
    tongDeThi,
    soDeThiDangMo,
    thongKeLuotThi,
  ] = await Promise.all([
    NguoiDung.aggregate([
      { $group: { _id: '$vaiTro', soLuong: { $sum: 1 } } },
    ]),
    MonHoc.countDocuments(),
    CauHoi.countDocuments({ kichHoat: true }),
    DeThi.countDocuments(),
    DeThi.countDocuments({
      kichHoat: true,
      thoiGianMo: { $lte: hienTai },
      thoiGianDong: { $gte: hienTai },
    }),
    LuotThi.aggregate([
      { $match: { trangThai: { $in: ['da_nop', 'het_gio_tu_nop'] } } },
      {
        $group: {
          _id: null,
          tongLuotNop: { $sum: 1 },
          diemTrungBinhHeThong: { $avg: '$diemSo' },
        },
      },
    ]),
  ]);

  const nguoiDungTheoVaiTro = { admin: 0, giang_vien: 0, thi_sinh: 0 };
  thongKeVaiTro.forEach((muc) => {
    if (muc._id in nguoiDungTheoVaiTro) {
      nguoiDungTheoVaiTro[muc._id] = muc.soLuong;
    }
  });

  const tongNguoiDung =
    nguoiDungTheoVaiTro.admin +
    nguoiDungTheoVaiTro.giang_vien +
    nguoiDungTheoVaiTro.thi_sinh;

  return res.status(200).json({
    thanhCong: true,
    duLieu: {
      tongNguoiDung,
      nguoiDungTheoVaiTro,
      tongMonHoc,
      tongCauHoi,
      tongDeThi,
      soDeThiDangMo,
      tongLuotNop: thongKeLuotThi[0]?.tongLuotNop || 0,
      diemTrungBinhHeThong: thongKeLuotThi[0]?.diemTrungBinhHeThong
        ? Math.round(thongKeLuotThi[0].diemTrungBinhHeThong * 100) / 100
        : 0,
    },
  });
});
/*
 * [GHI CHÚ HÀM]: layTongQuanHeThong
 * - Chức năng: Tổng hợp các chỉ số tổng quan toàn hệ thống (người dùng theo vai trò, môn học, ngân hàng câu hỏi, kỳ thi đang mở, điểm trung bình toàn hệ thống) cho bảng điều khiển Admin & Giảng viên.
 * - Kiến thức áp dụng: Promise.all chạy song song nhiều truy vấn độc lập, MongoDB Aggregation ($group, $avg, $sum), HTTP 200 OK.
 */
