import { useState, useMemo } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  LogOut,
  LogIn,
  Menu,
  X,
  Search,
  Home,
  FileSpreadsheet,
  History,
  Database,
  ClipboardList,
  Users,
  BookOpen,
  UserCircle2,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { useGiaoDienSangToi } from '../ngu_canh/GiaoDienSangToi_Context.jsx';
import { layNhanVaiTro } from '../tien_ich/DinhDangDuLieu_Logic.js';

export const ThanhDieuHuong = ({ thuGonSidebar = false, khiChuyenSidebar }) => {
  const { nguoiDung, daDangNhap, dangXuat } = useXacThuc();
  const { cheDoToi, chuyenDoiGiaoDien } = useGiaoDienSangToi();
  const [moMenuDiDong, setMoMenuDiDong] = useState(false);
  const [tuKhoaNhanh, setTuKhoaNhanh] = useState('');
  const dieuHuong = useNavigate();

  const danhSachLienKet = useMemo(() => {
    const chung = [
      { duongDan: '/', nhan: 'Trang chủ', nhanNgan: 'TRANG CHỦ', BieuTuong: Home, ketThuc: true },
      { duongDan: '/ky-thi', nhan: 'Kỳ thi', nhanNgan: 'KỲ THI', BieuTuong: FileSpreadsheet },
    ];

    if (!daDangNhap || !nguoiDung) return chung;

    if (nguoiDung.vaiTro === 'thi_sinh') {
      return [
        ...chung,
        { duongDan: '/lich-su-thi', nhan: 'Lịch sử thi', nhanNgan: 'LỊCH SỬ', BieuTuong: History },
        { duongDan: '/ho-so', nhan: 'Hồ sơ cá nhân', nhanNgan: 'CÁ NHÂN', BieuTuong: UserCircle2 },
      ];
    }

    if (nguoiDung.vaiTro === 'giang_vien') {
      return [
        ...chung,
        { duongDan: '/giang-vien/cau-hoi', nhan: 'Ngân hàng câu hỏi', nhanNgan: 'CÂU HỎI', BieuTuong: Database },
        { duongDan: '/giang-vien/de-thi', nhan: 'Quản lý đề thi', nhanNgan: 'ĐỀ THI', BieuTuong: ClipboardList },
        { duongDan: '/ho-so', nhan: 'Hồ sơ cá nhân', nhanNgan: 'CÁ NHÂN', BieuTuong: UserCircle2 },
      ];
    }

    if (nguoiDung.vaiTro === 'admin') {
      return [
        ...chung,
        { duongDan: '/admin/nguoi-dung', nhan: 'Người dùng', nhanNgan: 'TÀI KHOẢN', BieuTuong: Users },
        { duongDan: '/admin/mon-hoc', nhan: 'Môn học', nhanNgan: 'MÔN HỌC', BieuTuong: BookOpen },
        { duongDan: '/giang-vien/cau-hoi', nhan: 'Ngân hàng câu hỏi', nhanNgan: 'CÂU HỎI', BieuTuong: Database },
        { duongDan: '/giang-vien/de-thi', nhan: 'Quản lý đề thi', nhanNgan: 'ĐỀ THI', BieuTuong: ClipboardList },
        { duongDan: '/ho-so', nhan: 'Hồ sơ cá nhân', nhanNgan: 'CÁ NHÂN', BieuTuong: UserCircle2 },
      ];
    }

    return chung;
  }, [daDangNhap, nguoiDung]);

  const xuLyTimNhanh = (suKien) => {
    suKien.preventDefault();
    const tuKhoaChuan = tuKhoaNhanh.trim();
    dieuHuong(tuKhoaChuan ? `/ky-thi?tuKhoa=${encodeURIComponent(tuKhoaChuan)}` : '/ky-thi');
    setMoMenuDiDong(false);
  };

  const xuLyDangXuat = () => {
    dangXuat();
    setMoMenuDiDong(false);
    dieuHuong('/dang-nhap');
  };

  const duongDanHanhDongNhanh =
    nguoiDung?.vaiTro === 'giang_vien' || nguoiDung?.vaiTro === 'admin'
      ? '/giang-vien/de-thi'
      : '/ky-thi';
  const nhanHanhDongNhanh =
    nguoiDung?.vaiTro === 'giang_vien' || nguoiDung?.vaiTro === 'admin'
      ? 'Tạo & Quản lý đề'
      : 'Vào phòng thi';

  return (
    <>
      {/* Thanh Header cố định nền xanh gradient phong cách LMS360 */}
      <header className="fixed inset-x-0 top-0 z-40 h-[68px] bg-gradient-to-r from-[#0e4a73] via-[#1c5e8c] to-[#3679a6] text-white shadow-md dark:from-[#07243b] dark:via-[#0d3556] dark:to-[#144a72]">
        <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-5">
          {/* Cụm Trái: Nút ẩn/hiện Sidebar + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={khiChuyenSidebar}
              aria-label={thuGonSidebar ? 'Mở thanh bên trái' : 'Thu gọn thanh bên trái'}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-white/90 transition hover:bg-white/15 lg:flex"
            >
              {thuGonSidebar ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMoMenuDiDong((cu) => !cu)}
              aria-label="Mở menu điều hướng di động"
              aria-expanded={moMenuDiDong}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white transition hover:bg-white/15 lg:hidden"
            >
              {moMenuDiDong ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/logo-ptit.jpg"
                alt="Logo PTIT"
                className="h-10 w-10 rounded-xl bg-white object-contain p-0.5 shadow-md ring-2 ring-white/25 transition-transform duration-300 hover:scale-105"
              />
              <div className="leading-tight">
                <span className="block text-base font-black tracking-tight text-white sm:text-lg">
                  PTIT<span className="text-[#f4c758]">TEST</span>
                </span>
                <span className="hidden text-[9px] font-semibold uppercase tracking-wider text-sky-100/90 sm:block">
                  Hệ thống thi trắc nghiệm trực tuyến
                </span>
              </div>
            </Link>
          </div>

          {/* Cụm Giữa: Thanh tìm kiếm viên thuốc trắng giống LMS360 */}
          <form
            onSubmit={xuLyTimNhanh}
            role="search"
            className="hidden max-w-md flex-1 items-center md:flex"
          >
            <div className="relative flex w-full items-center">
              <label htmlFor="tim-kiem-toan-cuc" className="sr-only">
                Tìm kiếm kỳ thi hoặc mã đề
              </label>
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                id="tim-kiem-toan-cuc"
                type="text"
                value={tuKhoaNhanh}
                onChange={(e) => setTuKhoaNhanh(e.target.value)}
                placeholder="Tìm kiếm kỳ thi, môn học, mã đề..."
                className="w-full rounded-full border-0 bg-white py-2 pl-10 pr-12 text-xs font-medium text-slate-800 shadow-inner placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f4c758] dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Tìm kiếm"
                className="absolute right-1.5 rounded-full bg-[#004fad] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#08345c]"
              >
                Tìm
              </button>
            </div>
          </form>

          {/* Cụm Phải: Nút cam nổi CTA + Sáng/Tối + Đăng nhập viên thuốc trắng */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              to={duongDanHanhDongNhanh}
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f7941d] to-[#f59e0b] px-4 py-2 text-xs font-extrabold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg xl:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {nhanHanhDongNhanh}
            </Link>

            <button
              type="button"
              onClick={chuyenDoiGiaoDien}
              aria-label={cheDoToi ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={cheDoToi ? 'Giao diện sáng' : 'Giao diện tối'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/25"
            >
              {cheDoToi ? <Sun className="h-4 w-4 text-[#f4c758]" /> : <Moon className="h-4 w-4" />}
            </button>

            {daDangNhap && nguoiDung ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/ho-so"
                  className="hidden items-center gap-2 rounded-full bg-white/15 py-1 pl-3 pr-2 text-left backdrop-blur transition hover:bg-white/25 sm:flex"
                >
                  <div className="leading-tight">
                    <p className="max-w-[125px] truncate text-xs font-bold text-white">
                      {nguoiDung.hoTen}
                    </p>
                    <p className="text-[10px] font-medium text-sky-100">
                      {layNhanVaiTro(nguoiDung.vaiTro)}
                    </p>
                  </div>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#004fad]">
                    {nguoiDung.hoTen?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={xuLyDangXuat}
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-rose-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Thoát</span>
                </button>
              </div>
            ) : (
              <Link
                to="/dang-nhap"
                className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-4 pr-1 text-xs font-extrabold text-[#08345c] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <span>Đăng nhập</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e3f2fd] text-[#004fad]">
                  <LogIn className="h-3.5 w-3.5" />
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Thanh bên trái cố định màu xanh Navy đậm (#08345c) phong cách LMS360 trên Desktop */}
      <aside
        aria-label="Thanh công cụ bên trái"
        className={`fixed bottom-0 left-0 top-[68px] z-30 hidden w-[88px] flex-col items-center bg-[#08345c] py-3 text-white shadow-lg transition-transform duration-300 dark:bg-[#051c33] lg:flex ${
          thuGonSidebar ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <nav aria-label="Điều hướng chính" className="flex w-full flex-1 flex-col gap-1 overflow-y-auto px-1.5 thanh-cuon-dep">
          {danhSachLienKet.map((muc) => {
            const BieuTuong = muc.BieuTuong;
            return (
              <NavLink
                key={muc.duongDan}
                to={muc.duongDan}
                end={Boolean(muc.ketThuc)}
                className={({ isActive }) =>
                  `group relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center transition-all duration-200 ${
                    isActive
                      ? 'bg-white/15 text-[#7dc2f0] shadow-inner'
                      : 'text-white/85 hover:-translate-y-0.5 hover:bg-white/10 hover:text-[#7dc2f0]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#f4c758]"
                        aria-hidden="true"
                      />
                    )}
                    <BieuTuong className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
                    <span className="text-[9.5px] font-bold leading-tight tracking-wide">
                      {muc.nhanNgan}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Ngăn kéo điều hướng trượt trên điện thoại & máy tính bảng */}
      {moMenuDiDong && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMoMenuDiDong(false)}
          />
          <nav
            aria-label="Điều hướng di động"
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#08345c] p-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2">
                <img
                  src="/logo-ptit.jpg"
                  alt="Logo PTIT"
                  className="h-7 w-7 rounded-lg bg-white object-contain p-0.5 shadow"
                />
                <span className="text-base font-black">
                  PTIT<span className="text-[#f4c758]">TEST</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMoMenuDiDong(false)}
                aria-label="Đóng menu"
                className="rounded-lg p-1.5 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={xuLyTimNhanh} className="mt-3">
              <input
                type="text"
                value={tuKhoaNhanh}
                onChange={(e) => setTuKhoaNhanh(e.target.value)}
                placeholder="Tìm kỳ thi, mã đề..."
                className="w-full rounded-full bg-white px-4 py-2 text-xs text-slate-900 focus:outline-none"
              />
            </form>

            <div className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto">
              {danhSachLienKet.map((muc) => {
                const BieuTuong = muc.BieuTuong;
                return (
                  <NavLink
                    key={muc.duongDan}
                    to={muc.duongDan}
                    end={Boolean(muc.ketThuc)}
                    onClick={() => setMoMenuDiDong(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-white/15 text-[#f4c758]'
                          : 'text-white/90 hover:bg-white/10 hover:text-[#7dc2f0]'
                      }`
                    }
                  >
                    <BieuTuong className="h-5 w-5" />
                    <span>{muc.nhan}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="border-t border-white/15 pt-3">
              {daDangNhap ? (
                <button
                  type="button"
                  onClick={xuLyDangXuat}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/dang-nhap"
                    onClick={() => setMoMenuDiDong(false)}
                    className="rounded-xl bg-white py-2 text-center text-xs font-bold text-[#08345c]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/dang-ky"
                    onClick={() => setMoMenuDiDong(false)}
                    className="rounded-xl bg-[#f7941d] py-2 text-center text-xs font-bold text-white"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
};
/*
 * [GHI CHÚ HÀM]: ThanhDieuHuong (LMS360 App-Shell Header & Dark-Navy Icon Rail Component)
 * - Chức năng: Thanh tiêu đề gradient xanh cố định tích hợp tìm kiếm toàn cục, nút CTA cam nổi, chuyển đổi Sáng/Tối và thanh công cụ dọc màu xanh navy (#08345c) bên trái có trạng thái NavLink active.
 * - Kiến thức áp dụng: HTML5 ngữ nghĩa (<header>, <aside>, <nav>), React Router NavLink (isActive) & useNavigate, Context API (useXacThuc, useGiaoDienSangToi), Responsive Mobile Drawer.
 */
