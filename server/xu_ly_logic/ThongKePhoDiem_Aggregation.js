import mongoose from 'mongoose';
import { LuotThi } from '../mo_hinh/LuotThi_ModelDB.js';

const DANH_SACH_KHOANG_DIEM_MAC_DINH = [
  { maKhoang: '0_2', nhan: '0 - 2', tu: 0, den: 2 },
  { maKhoang: '2_4', nhan: '2 - 4', tu: 2, den: 4 },
  { maKhoang: '4_5', nhan: '4 - 5', tu: 4, den: 5 },
  { maKhoang: '5_6.5', nhan: '5 - 6.5', tu: 5, den: 6.5 },
  { maKhoang: '6.5_8', nhan: '6.5 - 8', tu: 6.5, den: 8 },
  { maKhoang: '8_9', nhan: '8 - 9', tu: 8, den: 9 },
  { maKhoang: '9_10', nhan: '9 - 10', tu: 9, den: 10 },
];

export const thongKeTongQuanVaPhoDiemDeThi = async (deThiId, diemDat = 5) => {
  const objectIdDeThi = new mongoose.Types.ObjectId(deThiId);

  const ketQuaPipeline = await LuotThi.aggregate([
    {
      $match: {
        deThi: objectIdDeThi,
        trangThai: { $in: ['da_nop', 'het_gio_tu_nop'] },
      },
    },
    {
      $facet: {
        tongQuan: [
          {
            $group: {
              _id: null,
              tongLuotNop: { $sum: 1 },
              diemTrungBinh: { $avg: '$diemSo' },
              diemCaoNhat: { $max: '$diemSo' },
              diemThapNhat: { $min: '$diemSo' },
              soLuotDat: {
                $sum: {
                  $cond: [{ $gte: ['$diemSo', diemDat] }, 1, 0],
                },
              },
              tongSoLanRoiTab: { $sum: '$soLanRoiTab' },
              thoiGianLamTrungBinhGiay: { $avg: '$thoiGianLamThucTeGiay' },
              tapThiSinh: { $addToSet: '$thiSinh' },
            },
          },
          {
            $project: {
              _id: 0,
              tongLuotNop: 1,
              soThiSinhThamGia: { $size: '$tapThiSinh' },
              diemTrungBinh: { $round: ['$diemTrungBinh', 2] },
              diemCaoNhat: { $round: ['$diemCaoNhat', 2] },
              diemThapNhat: { $round: ['$diemThapNhat', 2] },
              soLuotDat: 1,
              tyLeDatPhanTram: {
                $cond: [
                  { $gt: ['$tongLuotNop', 0] },
                  { $round: [{ $multiply: [{ $divide: ['$soLuotDat', '$tongLuotNop'] }, 100] }, 1] },
                  0,
                ],
              },
              tongSoLanRoiTab: 1,
              thoiGianLamTrungBinhGiay: { $round: ['$thoiGianLamTrungBinhGiay', 0] },
            },
          },
        ],
        phoDiem: [
          {
            $addFields: {
              nhomKhoangDiem: {
                $switch: {
                  branches: [
                    { case: { $lt: ['$diemSo', 2] }, then: '0_2' },
                    { case: { $lt: ['$diemSo', 4] }, then: '2_4' },
                    { case: { $lt: ['$diemSo', 5] }, then: '4_5' },
                    { case: { $lt: ['$diemSo', 6.5] }, then: '5_6.5' },
                    { case: { $lt: ['$diemSo', 8] }, then: '6.5_8' },
                    { case: { $lt: ['$diemSo', 9] }, then: '8_9' },
                  ],
                  default: '9_10',
                },
              },
            },
          },
          {
            $group: {
              _id: '$nhomKhoangDiem',
              soLuong: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const duLieuGop = ketQuaPipeline[0] || { tongQuan: [], phoDiem: [] };
  const tongQuan = duLieuGop.tongQuan[0] || {
    tongLuotNop: 0,
    soThiSinhThamGia: 0,
    diemTrungBinh: 0,
    diemCaoNhat: 0,
    diemThapNhat: 0,
    soLuotDat: 0,
    tyLeDatPhanTram: 0,
    tongSoLanRoiTab: 0,
    thoiGianLamTrungBinhGiay: 0,
  };

  const banDoPhoDiem = new Map(
    duLieuGop.phoDiem.map((muc) => [muc._id, muc.soLuong])
  );

  const phoDiemDayDu = DANH_SACH_KHOANG_DIEM_MAC_DINH.map((khoang) => {
    const soLuong = banDoPhoDiem.get(khoang.maKhoang) || 0;
    const tyLePhanTram =
      tongQuan.tongLuotNop > 0
        ? Math.round((soLuong / tongQuan.tongLuotNop) * 1000) / 10
        : 0;

    return {
      ...khoang,
      soLuong,
      tyLePhanTram,
    };
  });

  return {
    tongQuan,
    phoDiem: phoDiemDayDu,
  };
};
/*
 * [GHI CHÚ HÀM]: thongKeTongQuanVaPhoDiemDeThi
 * - Chức năng: Tính điểm trung bình, điểm cao nhất/thấp nhất, tỷ lệ đạt và phân bổ phổ điểm theo 7 khoảng điểm (0-2 đến 9-10) cho một đề thi bằng 1 truy vấn MongoDB Aggregation Pipeline duy nhất.
 * - Kiến thức áp dụng: MongoDB Aggregation Pipeline ($match, $facet, $group, $avg, $max, $min, $sum, $cond, $addToSet, $addFields, $switch, $project, $round), ES6 Map & Spread Operator.
 */

export const layBangXepHangVaBangDiemDeThi = async ({
  deThiId,
  trang = 1,
  gioiHan = 10,
  sapXepTheo = 'diemSo',
  thuTuSapXep = 'desc',
  tuKhoa = '',
}) => {
  const objectIdDeThi = new mongoose.Types.ObjectId(deThiId);
  const soTrang = Math.max(1, Number(trang) || 1);
  const soBanGhiMoiTrang = Math.min(100, Math.max(1, Number(gioiHan) || 10));
  const boQua = (soTrang - 1) * soBanGhiMoiTrang;

  const cacTruongSapXepHopLe = {
    diemSo: 'diemSo',
    thoiDiemNopBai: 'thoiDiemNopBai',
    thoiGianLamThucTeGiay: 'thoiGianLamThucTeGiay',
    soLanRoiTab: 'soLanRoiTab',
    hoTen: 'thongTinThiSinh.hoTen',
  };
  const truongSapXep = cacTruongSapXepHopLe[sapXepTheo] || 'diemSo';
  const chieuSapXep = thuTuSapXep === 'asc' ? 1 : -1;

  const dieuKienSapXep =
    truongSapXep === 'diemSo'
      ? { diemSo: chieuSapXep, thoiGianLamThucTeGiay: 1, thoiDiemNopBai: 1 }
      : { [truongSapXep]: chieuSapXep, diemSo: -1 };

  const buocLocTimKiem = tuKhoa.trim()
    ? [
        {
          $match: {
            $or: [
              { 'thongTinThiSinh.hoTen': { $regex: tuKhoa.trim(), $options: 'i' } },
              { 'thongTinThiSinh.email': { $regex: tuKhoa.trim(), $options: 'i' } },
              { 'thongTinThiSinh.maSo': { $regex: tuKhoa.trim(), $options: 'i' } },
            ],
          },
        },
      ]
    : [];

  const ketQua = await LuotThi.aggregate([
    {
      $match: {
        deThi: objectIdDeThi,
        trangThai: { $in: ['da_nop', 'het_gio_tu_nop'] },
      },
    },
    {
      $lookup: {
        from: 'nguoidungs',
        localField: 'thiSinh',
        foreignField: '_id',
        as: 'thongTinThiSinh',
      },
    },
    { $unwind: '$thongTinThiSinh' },
    ...buocLocTimKiem,
    { $sort: dieuKienSapXep },
    {
      $facet: {
        danhSach: [
          { $skip: boQua },
          { $limit: soBanGhiMoiTrang },
          {
            $project: {
              _id: 1,
              lanThiThu: 1,
              diemSo: 1,
              soCauDung: 1,
              tongSoCau: 1,
              trangThai: 1,
              soLanRoiTab: 1,
              thoiDiemBatDau: 1,
              thoiDiemNopBai: 1,
              thoiGianLamThucTeGiay: 1,
              thiSinh: {
                _id: '$thongTinThiSinh._id',
                hoTen: '$thongTinThiSinh.hoTen',
                email: '$thongTinThiSinh.email',
                maSo: '$thongTinThiSinh.maSo',
              },
            },
          },
        ],
        tongSo: [{ $count: 'dem' }],
      },
    },
  ]);

  const duLieu = ketQua[0] || { danhSach: [], tongSo: [] };
  const tongBanGhi = duLieu.tongSo[0]?.dem || 0;

  return {
    danhSach: duLieu.danhSach.map((banGhi, chiSo) => ({
      ...banGhi,
      xepHang: boQua + chiSo + 1,
    })),
    phanTrang: {
      trangHienTai: soTrang,
      gioiHan: soBanGhiMoiTrang,
      tongBanGhi,
      tongSoTrang: Math.ceil(tongBanGhi / soBanGhiMoiTrang) || 1,
    },
  };
};
/*
 * [GHI CHÚ HÀM]: layBangXepHangVaBangDiemDeThi
 * - Chức năng: Truy xuất bảng điểm và bảng xếp hạng thí sinh theo từng đề thi có tìm kiếm theo tên/email/MSSV, sắp xếp đa cột và phân trang hoàn toàn trên server.
 * - Kiến thức áp dụng: MongoDB Aggregation Pipeline ($match, $lookup, $unwind, $regex/$or, $sort, $facet, $skip, $limit, $count, $project), ES6 Destructuring & Spread Operator.
 */
