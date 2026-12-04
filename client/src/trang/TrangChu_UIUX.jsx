import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  KeyRound,
  BookOpen,
  Users,
  FileCheck2,
  Award,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import { goiLayDanhSachMonHoc } from '../dich_vu_api/MonHoc_DichVuAPI.js';
import { goiLayDanhSachDeThi } from '../dich_vu_api/DeThi_DichVuAPI.js';
import { goiBatDauHoacTiepTucThi } from '../dich_vu_api/LuotThi_DichVuAPI.js';
import { goiLayTongQuanHeThong } from '../dich_vu_api/ThongKe_DichVuAPI.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { ThanhMonHocNhanh } from '../thanh_phan/ThanhMonHocNhanh_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';
import { TheDeThi } from '../thanh_phan/TheDeThi_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';

export const TrangChu = () => {
  const { nguoiDung, daDangNhap } = useXacThuc();
  const dieuHuong = useNavigate();

  const [monHocDangLoc, setMonHocDangLoc] = useState('');
  const [maDeNhap, setMaDeNhap] = useState('');
  const [dangVaoBangMa, setDangVaoBangMa] = useState(false);
  const [dangVaoThiId, setDangVaoThiId] = useState(null);
  const [loiVaoThi, setLoiVaoThi] = useState('');

  const laQuanLy = daDangNhap && ['giang_vien', 'admin'].includes(nguoiDung?.vaiTro);

  const goiMonHoc = useCallback(() => goiLayDanhSachMonHoc({ gioiHan: 50 }), []);
  const { duLieu: phanHoiMon } = useGoiDuLieu(goiMonHoc, []);
  const danhSachMon = phanHoiMon?.duLieu?.danhSach || [];

  const goiDeDangMo = useCallback(
    () =>
      goiLayDanhSachDeThi({
        trangThai: 'dang_mo',
        monHoc: monHocDangLoc,
        gioiHan: 6,
      }),
    [monHocDangLoc]
  );
  const { duLieu: phanHoiDe, dangTai: dangTaiDe } = useGoiDuLieu(goiDeDangMo, [
    monHocDangLoc,
    nguoiDung?._id,
  ]);

  const goiTongQuan = useCallback(() => goiLayTongQuanHeThong(), []);
  const { duLieu: phanHoiTongQuan } = useGoiDuLieu(goiTongQuan, [laQuanLy], {
    tuDongGoi: laQuanLy,
  });

  const danhSachDeDangMo = phanHoiDe?.duLieu?.danhSach || [];
  const tongQuan = phanHoiTongQuan?.duLieu;

  const xuLyVaoThiBangMa = async (suKien) => {
    suKien.preventDefault();
    setLoiVaoThi('');
    const maChuan = maDeNhap.trim().toUpperCase();
    if (!maChuan) {
      setLoiVaoThi('Vui lòng nhập mã đề thi (ví dụ: LTW2026 hoặc CSDL2026)');
      return;
    }
    if (!daDangNhap) {
      dieuHuong('/dang-nhap');
      return;
    }
    if (nguoiDung?.vaiTro !== 'thi_sinh') {
      setLoiVaoThi('Chỉ tài khoản vai trò Thí sinh mới có thể vào làm bài thi.');
      return;
    }

    setDangVaoBangMa(true);
    try {
      const phanHoi = await goiBatDauHoacTiepTucThi({ maDe: maChuan });
      dieuHuong(`/lam-bai-thi/${phanHoi.duLieu.luotThiId}`);
    } catch (err) {
      setLoiVaoThi(layThongBaoLoiAPI(err));
    } finally {
      setDangVaoBangMa(false);
    }
  };

  const xuLyBatDauTuThe = async (deThi) => {
    setLoiVaoThi('');
    if (!daDangNhap) {
      dieuHuong('/dang-nhap');
      return;
    }
    if (deThi.luotDangLamId) {
      dieuHuong(`/lam-bai-thi/${deThi.luotDangLamId}`);
      return;
    }
    setDangVaoThiId(deThi._id);
    try {
      const phanHoi = await goiBatDauHoacTiepTucThi({ deThiId: deThi._id });
      dieuHuong(`/lam-bai-thi/${phanHoi.duLieu.luotThiId}`);
    } catch (err) {
      setLoiVaoThi(layThongBaoLoiAPI(err));
    } finally {
      setDangVaoThiId(null);
    }
  };

  const chiSoDaiVang = [
    {
      BieuTuong: BookOpen,
      soLieu: tongQuan ? tongQuan.tongMonHoc : danhSachMon.length || 4,
      nhan: 'Môn học chuẩn hóa',
    },
    {
      BieuTuong: FileCheck2,
      soLieu: tongQuan ? tongQuan.tongCauHoi : '36+',
      nhan: 'Câu hỏi ngân hàng',
    },
    {
      BieuTuong: Award,
      soLieu: tongQuan ? tongQuan.soDeThiDangMo : danhSachDeDangMo.length,
      nhan: 'Kỳ thi đang mở',
    },
    {
      BieuTuong: Users,
      soLieu: tongQuan ? tongQuan.tongLuotNop : '100%',
      nhan: tongQuan ? 'Lượt bài đã chấm' : 'Chấm điểm Server',
    },
  ];

  return (
    <div className="-mt-6 space-y-10">
      {/* Dải chọn nhanh môn học bám dính dưới Header (giống LMS360) */}
      <ThanhMonHocNhanh
        danhSachMonHoc={danhSachMon}
        monHocDangChon={monHocDangLoc}
        khiChonMonHoc={setMonHocDangLoc}
      />

      {/* PHẦN 1: HERO BANNER + CỔNG VÀO THI NHANH BẰNG MÃ ĐỀ */}
      <section
        aria-label="Giới thiệu và vào thi nhanh"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#08345c] via-[#004fad] to-[#2f88b8] px-6 py-9 text-white shadow-lg sm:px-10 sm:py-12"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#7dc2f0]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-[#f4c758]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#f4c758] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              NỀN TẢNG THI TRẮC NGHIỆM TRỰC TUYẾN THẾ HỆ MỚI
            </span>
            <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl">
              Tổ Chức Thi Trực Tuyến{' '}
              <span className="text-[#f4c758]">An Toàn, Nhanh Chóng &amp; Minh Bạch</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-sky-100 sm:text-base">
              Trộn câu hỏi &amp; đáp án riêng cho từng thí sinh, đồng hồ đếm ngược chuẩn thời gian máy chủ,
              chống chuyển tab và thống kê phổ điểm trực quan bằng MongoDB Aggregation Pipeline.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/ky-thi"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7941d] to-[#f59e0b] px-6 py-2.5 text-sm font-extrabold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                Khám phá kỳ thi ngay
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!daDangNhap && (
                <Link
                  to="/dang-nhap"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-2.5 text-sm font-bold text-white backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#08345c]"
                >
                  Đăng nhập tài khoản Demo
                </Link>
              )}
            </div>
          </div>

          {/* Khối nhập mã đề nổi khi di chuột */}
          <div className="rounded-2xl border border-white/25 bg-white/12 p-5 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[#f4c758]/80 hover:bg-white/15 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4c758] text-[#08345c] shadow">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-white">
                  Vào thi nhanh bằng Mã đề
                </h2>
                <p className="text-[11px] text-sky-100">
                  Mã mở mẫu: <strong className="text-[#f4c758]">LTW2026</strong>,{' '}
                  <strong className="text-[#f4c758]">CSDL2026</strong>
                </p>
              </div>
            </div>

            <form onSubmit={xuLyVaoThiBangMa} className="mt-4 space-y-3">
              <div>
                <label htmlFor="ma-de-nhanh" className="sr-only">
                  Mã đề thi
                </label>
                <input
                  id="ma-de-nhanh"
                  type="text"
                  value={maDeNhap}
                  onChange={(e) => setMaDeNhap(e.target.value.toUpperCase())}
                  placeholder="Nhập mã đề (VD: LTW2026)..."
                  className="w-full rounded-full border-2 border-white/30 bg-white px-4 py-2.5 font-mono text-sm font-extrabold uppercase tracking-widest text-[#08345c] placeholder-slate-400 focus:border-[#f4c758] focus:outline-none"
                />
              </div>
              <NutBam
                loai="submit"
                bienThe="cam"
                vienThuoc
                lopBoSung="w-full"
                dangXuLy={dangVaoBangMa}
              >
                Vào phòng thi ngay
                <ChevronRight className="h-4 w-4" />
              </NutBam>
            </form>
          </div>
        </div>
      </section>

      <ThongBaoLoi noiDung={loiVaoThi} khiDong={() => setLoiVaoThi('')} />

      {/* PHẦN 2: KỲ THI ĐANG MỞ (CHIA KHU VỰC RÕ RÀNG VỚI THẺ NỔI LMS360) */}
      <section aria-label="Kỳ thi đang mở" className="khoi-phan-vung">
        <TieuDePhanMuc
          tieuDe="Kỳ thi đang mở thi"
          moTa={
            monHocDangLoc
              ? 'Đang lọc theo môn học bạn vừa chọn trên thanh môn học nhanh'
              : 'Chọn trực tiếp một kỳ thi đang mở hoặc lọc theo môn học ở thanh phía trên'
          }
          duongDanXemThem="/ky-thi"
          nhanXemThem="Xem tất cả kỳ thi"
        />

        {dangTaiDe ? (
          <TaiDuLieuCho thongDiep="Đang tải các kỳ thi đang mở..." />
        ) : danhSachDeDangMo.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#c5d7e6] bg-[#f8fbfe] p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
            Hiện chưa có kỳ thi đang mở nào khớp với bộ lọc hiện tại.
            {monHocDangLoc && (
              <button
                type="button"
                onClick={() => setMonHocDangLoc('')}
                className="ml-2 font-bold text-[#004fad] underline dark:text-sky-400"
              >
                Xem tất cả môn
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {danhSachDeDangMo.map((deThi) => (
              <TheDeThi
                key={deThi._id}
                deThi={deThi}
                vaiTro={nguoiDung?.vaiTro || ''}
                dangVaoThiId={dangVaoThiId}
                khiBatDauThi={xuLyBatDauTuThe}
                khiXemThongKe={(id) => dieuHuong(`/giang-vien/de-thi/${id}/thong-ke`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* PHẦN 3: DẢI CHỈ SỐ TỔNG QUAN MÀU VÀNG ẤM (#f4c758 — ĐIỂM NHẤN ĐẶC TRƯNG LMS360) */}
      <section aria-label="Chỉ số tổng quan hệ thống" className="space-y-4">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#d6e2ec] bg-white px-6 py-4 text-center shadow-theNhe dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#004fad] dark:text-sky-400 sm:text-lg">
            HỆ THỐNG QUẢN LÝ &amp; THI TRẮC NGHIỆM TRỰC TUYẾN PTITTEST
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Đồng bộ thời gian thực giữa React + Redux Toolkit và Node.js + MongoDB Aggregation Pipeline
          </p>
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-[#f4c758] via-[#f8bf2c] to-[#f4c758] p-6 shadow-md dark:from-amber-500/90 dark:via-amber-400/90 dark:to-amber-500/90 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {chiSoDaiVang.map((muc) => {
              const BieuTuong = muc.BieuTuong;
              return (
                <div
                  key={muc.nhan}
                  className="group flex flex-col items-center rounded-2xl bg-white/85 px-4 py-5 text-center shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:shadow-xl dark:bg-slate-900/90 dark:hover:bg-slate-900"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#08345c] text-[#f4c758] shadow transition-transform duration-300 group-hover:scale-110">
                    <BieuTuong className="h-6 w-6" />
                  </span>
                  <p className="mt-3 text-2xl font-black text-[#08345c] dark:text-white sm:text-3xl">
                    {muc.soLieu}
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    {muc.nhan}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangChu (LMS360-Inspired Multi-Section Home Page)
 * - Chức năng: Trang chủ gồm 3 phân khu chính trực quan (Thanh môn học nhanh, Hero & Vào thi bằng mã, Kỳ thi đang mở, và Dải KPI tổng quan vàng ấm).
 * - Kiến thức áp dụng: Composition các component LMS360 (ThanhMonHocNhanh, TieuDePhanMuc, TheDeThi), Custom Hook (useGoiDuLieu), CSS Hover Elevation, Context API & React Router.
 */
