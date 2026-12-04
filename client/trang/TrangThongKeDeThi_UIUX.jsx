import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Award, Users, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useChongRungTimKiem } from '../moc_tuy_chinh/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import {
  goiLayThongKeVaPhoDiem,
  goiLayBangDiemDeThi,
} from '../dich_vu_api/ThongKe_DichVuAPI.js';
import { dinhDangThoiLuongGiay } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { TheThongKe } from '../thanh_phan/TheThongKe_UIUX.jsx';
import { BieuDoPhoDiem } from '../thanh_phan/BieuDoPhoDiem_UIUX.jsx';
import { BangXepHangDiem } from '../thanh_phan/BangXepHangDiem_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

export const TrangThongKeDeThi = () => {
  const { deThiId } = useParams();

  const [tuKhoa, setTuKhoa] = useState('');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [trang, setTrang] = useState(1);
  const [sapXepTheo, setSapXepTheo] = useState('diemSo');
  const [thuTu, setThuTu] = useState('desc');

  const goiThongKe = useCallback(() => goiLayThongKeVaPhoDiem(deThiId), [deThiId]);
  const {
    duLieu: phanHoiThongKe,
    dangTai: dangTaiThongKe,
    loi: loiThongKe,
  } = useGoiDuLieu(goiThongKe, [deThiId]);

  const goiBangDiem = useCallback(
    () =>
      goiLayBangDiemDeThi(deThiId, {
        tuKhoa: tuKhoaChongRung,
        trang,
        gioiHan: 10,
        sapXepTheo,
        thuTu,
      }),
    [deThiId, tuKhoaChongRung, trang, sapXepTheo, thuTu]
  );

  const { duLieu: phanHoiBangDiem, dangTai: dangTaiBangDiem } = useGoiDuLieu(goiBangDiem, [
    deThiId,
    tuKhoaChongRung,
    trang,
    sapXepTheo,
    thuTu,
  ]);

  const xuLyDoiSapXep = (cot) => {
    if (sapXepTheo === cot) {
      setThuTu((cu) => (cu === 'desc' ? 'asc' : 'desc'));
    } else {
      setSapXepTheo(cot);
      setThuTu('desc');
    }
    setTrang(1);
  };

  if (dangTaiThongKe) {
    return <TaiDuLieuCho thongDiep="Đang tổng hợp dữ liệu phổ điểm bằng Aggregation Pipeline..." toanManHinh />;
  }

  if (loiThongKe || !phanHoiThongKe?.duLieu) {
    return (
      <div className="space-y-4 py-8">
        <ThongBaoLoi noiDung={loiThongKe || 'Không tìm thấy dữ liệu thống kê'} />
        <Link to="/giang-vien/de-thi" className="text-sm font-semibold text-indigo-600 hover:underline">
          ← Quay lại quản lý đề thi
        </Link>
      </div>
    );
  }

  const { deThi, tongQuan, phoDiem } = phanHoiThongKe.duLieu;
  const duLieuBangDiem = phanHoiBangDiem?.duLieu || {
    danhSach: [],
    phanTrang: { trangHienTai: 1, tongSoTrang: 1, tongBanGhi: 0 },
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          to="/giang-vien/de-thi"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Quản lý đề thi
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-indigo-100 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {deThi.maDe}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Thống kê & Phổ điểm: {deThi.tieuDe}
          </h1>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Môn {deThi.monHoc?.tenMon} • {deThi.soLuongCauHoi} câu hỏi • Thời lượng {deThi.thoiGianLamBai} phút • Mốc đạt ≥ {deThi.diemDat} điểm
        </p>
      </div>

      {/* 4 Thẻ KPI tổng quan từ Aggregation Pipeline */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TheThongKe
          tieuDe="Điểm trung bình"
          giaTri={tongQuan.diemTrungBinh}
          moTaPhu={`Cao nhất: ${tongQuan.diemCaoNhat} • Thấp nhất: ${tongQuan.diemThapNhat}`}
          BieuTuong={Award}
          mauNen="indigo"
        />
        <TheThongKe
          tieuDe="Tỷ lệ đạt yêu cầu"
          giaTri={`${tongQuan.tyLeDatPhanTram}%`}
          moTaPhu={`${tongQuan.soLuotDat} / ${tongQuan.tongLuotNop} lượt đạt (≥ ${deThi.diemDat}đ)`}
          BieuTuong={CheckCircle2}
          mauNen="emerald"
        />
        <TheThongKe
          tieuDe="Tổng lượt nộp bài"
          giaTri={tongQuan.tongLuotNop}
          moTaPhu={`${tongQuan.soThiSinhThamGia} thí sinh • TB ${dinhDangThoiLuongGiay(
            tongQuan.thoiGianLamTrungBinhGiay
          )}`}
          BieuTuong={Users}
          mauNen="sky"
        />
        <TheThongKe
          tieuDe="Cảnh báo rời tab"
          giaTri={tongQuan.tongSoLanRoiTab}
          moTaPhu="Tổng số lần thí sinh chuyển tab"
          BieuTuong={ShieldAlert}
          mauNen="amber"
        />
      </div>

      {/* Biểu đồ cột phổ điểm trực quan (Recharts) */}
      <BieuDoPhoDiem duLieuPhoDiem={phoDiem} />

      {/* Bảng xếp hạng & điểm chi tiết (phân trang + sắp xếp ở server) */}
      <BangXepHangDiem
        danhSach={duLieuBangDiem.danhSach}
        phanTrang={duLieuBangDiem.phanTrang}
        diemDat={deThi.diemDat}
        dangTai={dangTaiBangDiem}
        tuKhoa={tuKhoa}
        khiDoiTuKhoa={(val) => {
          setTuKhoa(val);
          setTrang(1);
        }}
        sapXepTheo={sapXepTheo}
        thuTu={thuTu}
        khiDoiSapXep={xuLyDoiSapXep}
        khiChuyenTrang={setTrang}
      />
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangThongKeDeThi (Lecturer Exam Analytics & Leaderboard Page)
 * - Chức năng: Hiển thị điểm trung bình, tỷ lệ đạt, biểu đồ cột phổ điểm (Recharts) và bảng xếp hạng thí sinh có phân trang & sắp xếp nhiều cột trên server từ MongoDB Aggregation Pipeline.
 * - Kiến thức áp dụng: React Router Dynamic Route (useParams :deThiId), Custom Hooks (useGoiDuLieu, useChongRungTimKiem), Composition các component BieuDoPhoDiem & BangXepHangDiem.
 */
