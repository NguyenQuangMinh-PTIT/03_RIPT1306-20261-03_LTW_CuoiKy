import { useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Lock, Unlock, Search, X } from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { useChongRungTimKiem } from '../moc_tuy_chinh/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import {
  goiLayDanhSachNguoiDung,
  goiTaoNguoiDung,
  goiCapNhatNguoiDung,
  goiChuyenTrangThaiKhoa,
  goiXoaNguoiDung,
} from '../dich_vu_api/NguoiDung_DichVuAPI.js';
import {
  layNhanVaiTro,
  dinhDangNgayGioVN,
  layThongBaoLoiAPI,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { HopThoaiXacNhan } from '../thanh_phan/HopThoaiXacNhan_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';
import { HopChonTuyChinh } from '../thanh_phan/HopChonTuyChinh_UIUX.jsx';

export const TrangQuanLyNguoiDung = () => {
  const { nguoiDung: adminHienTai } = useXacThuc();
  const [tuKhoa, setTuKhoa] = useState('');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [vaiTroLoc, setVaiTroLoc] = useState('');
  const [trangThaiLoc, setTrangThaiLoc] = useState('');
  const [trang, setTrang] = useState(1);

  const [moForm, setMoForm] = useState(false);
  const [nguoiDungSua, setNguoiDungSua] = useState(null);
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [maSo, setMaSo] = useState('');
  const [vaiTro, setVaiTro] = useState('thi_sinh');
  const [trangThai, setTrangThai] = useState('hoat_dong');
  const [loiForm, setLoiForm] = useState({});
  const [loiFormServer, setLoiFormServer] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const [nguoiCanXoa, setNguoiCanXoa] = useState(null);
  const [dangXoa, setDangXoa] = useState(false);
  const [thongBao, setThongBao] = useState({ loai: 'thanh_cong', noiDung: '' });

  const goiDanhSach = useCallback(
    () =>
      goiLayDanhSachNguoiDung({
        tuKhoa: tuKhoaChongRung,
        vaiTro: vaiTroLoc,
        trangThai: trangThaiLoc,
        trang,
        gioiHan: 10,
      }),
    [tuKhoaChongRung, vaiTroLoc, trangThaiLoc, trang]
  );

  const { duLieu: phanHoi, dangTai, loi: loiTai, taiLai } = useGoiDuLieu(goiDanhSach, [
    tuKhoaChongRung,
    vaiTroLoc,
    trangThaiLoc,
    trang,
  ]);

  const danhSach = phanHoi?.duLieu?.danhSach || [];
  const phanTrang = phanHoi?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  const moTaoMoi = () => {
    setNguoiDungSua(null);
    setHoTen('');
    setEmail('');
    setMatKhau('');
    setMaSo('');
    setVaiTro('thi_sinh');
    setTrangThai('hoat_dong');
    setLoiForm({});
    setLoiFormServer('');
    setMoForm(true);
  };

  const moSua = (nd) => {
    setNguoiDungSua(nd);
    setHoTen(nd.hoTen || '');
    setEmail(nd.email || '');
    setMatKhau('');
    setMaSo(nd.maSo || '');
    setVaiTro(nd.vaiTro || 'thi_sinh');
    setTrangThai(nd.trangThai || 'hoat_dong');
    setLoiForm({});
    setLoiFormServer('');
    setMoForm(true);
  };

  const xuLyLuu = async (suKien) => {
    suKien.preventDefault();
    const loiMoi = {};
    if (!hoTen.trim() || hoTen.trim().length < 2) loiMoi.hoTen = 'Họ tên tối thiểu 2 ký tự';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) loiMoi.email = 'Email không hợp lệ';
    if (!nguoiDungSua && (!matKhau || matKhau.length < 6)) {
      loiMoi.matKhau = 'Mật khẩu khởi tạo tối thiểu 6 ký tự';
    }
    if (nguoiDungSua && matKhau && matKhau.length < 6) {
      loiMoi.matKhau = 'Mật khẩu đặt lại phải tối thiểu 6 ký tự';
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    setDangLuu(true);
    setLoiFormServer('');
    try {
      const payload = {
        hoTen: hoTen.trim(),
        email: email.trim(),
        maSo: maSo.trim().toUpperCase(),
        vaiTro,
        trangThai,
        ...(matKhau ? { matKhau } : {}),
      };
      if (nguoiDungSua) {
        await goiCapNhatNguoiDung(nguoiDungSua._id, payload);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Cập nhật tài khoản thành công!' });
      } else {
        await goiTaoNguoiDung(payload);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Tạo tài khoản mới thành công!' });
      }
      setMoForm(false);
      taiLai();
    } catch (err) {
      setLoiFormServer(layThongBaoLoiAPI(err));
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyKhoaMo = async (nd) => {
    try {
      const trangThaiMoi = nd.trangThai === 'hoat_dong' ? 'bi_khoa' : 'hoat_dong';
      const phanHoiCapNhat = await goiChuyenTrangThaiKhoa(nd._id, trangThaiMoi);
      setThongBao({ loai: 'thanh_cong', noiDung: phanHoiCapNhat.thongBao });
      taiLai();
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
    }
  };

  const xuLyXoa = async () => {
    if (!nguoiCanXoa) return;
    setDangXoa(true);
    try {
      await goiXoaNguoiDung(nguoiCanXoa._id);
      setThongBao({ loai: 'thanh_cong', noiDung: 'Đã xóa tài khoản người dùng!' });
      setNguoiCanXoa(null);
      taiLai();
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
      setNguoiCanXoa(null);
    } finally {
      setDangXoa(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="khoi-phan-vung space-y-4">
        <TieuDePhanMuc
          tieuDe="Quản lý tài khoản người dùng"
          moTa="Tạo tài khoản, phân quyền vai trò (Thí sinh / Giảng viên / Admin) và khóa hoặc mở khóa tài khoản"
          hanhDongPhai={
            <NutBam bienThe="cam" vienThuoc khiNhan={moTaoMoi}>
              <Plus className="h-4 w-4" />
              Thêm người dùng
            </NutBam>
          }
        />

        {/* Bộ lọc người dùng */}
        <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <label htmlFor="tim-nguoi-dung" className="sr-only">Tìm người dùng</label>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="tim-nguoi-dung"
            type="text"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value);
              setTrang(1);
            }}
            placeholder="Tìm theo họ tên, email hoặc mã số..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <HopChonTuyChinh
          id="loc-vai-tro-nd"
          ariaNhan="Lọc vai trò"
          lopBoSung="sm:col-span-3"
          giaTri={vaiTroLoc}
          khiThayDoi={(giaTriMoi) => {
            setVaiTroLoc(giaTriMoi);
            setTrang(1);
          }}
          danhSachChon={[
            { giaTri: '', nhan: 'Tất cả vai trò' },
            { giaTri: 'thi_sinh', nhan: 'Thí sinh' },
            { giaTri: 'giang_vien', nhan: 'Giảng viên' },
            { giaTri: 'admin', nhan: 'Quản trị viên' },
          ]}
        />

        <HopChonTuyChinh
          id="loc-trang-thai-nd"
          ariaNhan="Lọc trạng thái"
          lopBoSung="sm:col-span-3"
          giaTri={trangThaiLoc}
          khiThayDoi={(giaTriMoi) => {
            setTrangThaiLoc(giaTriMoi);
            setTrang(1);
          }}
          danhSachChon={[
            { giaTri: '', nhan: 'Tất cả trạng thái' },
            { giaTri: 'hoat_dong', nhan: 'Đang hoạt động' },
            { giaTri: 'bi_khoa', nhan: 'Đang bị khóa' },
          ]}
        />
        </div>
      </section>

      <ThongBaoLoi
        noiDung={thongBao.noiDung || loiTai}
        loai={loiTai ? 'loi' : thongBao.loai}
        khiDong={() => setThongBao({ loai: 'thanh_cong', noiDung: '' })}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {dangTai ? (
          <TaiDuLieuCho thongDiep="Đang tải danh sách tài khoản..." />
        ) : (
          <>
            <div className="overflow-x-auto thanh-cuon-dep">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Họ và tên</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Mã số</th>
                    <th className="px-4 py-3 text-center font-semibold">Vai trò</th>
                    <th className="px-4 py-3 text-center font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 font-semibold">Ngày tạo</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {danhSach.map((nd) => {
                    const laBanThan = nd._id === adminHienTai?._id;
                    const biKhoa = nd.trangThai === 'bi_khoa';
                    return (
                      <tr key={nd._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          {nd.hoTen}
                          {laBanThan && (
                            <span className="ml-2 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                              Bạn
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{nd.email}</td>
                        <td className="px-4 py-3 font-mono text-xs">{nd.maSo || '—'}</td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              nd.vaiTro === 'admin'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
                                : nd.vaiTro === 'giang_vien'
                                  ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300'
                                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {layNhanVaiTro(nd.vaiTro)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              biKhoa
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            }`}
                          >
                            {biKhoa ? 'Bị khóa' : 'Hoạt động'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                          {dinhDangNgayGioVN(nd.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => moSua(nd)}
                              aria-label="Sửa tài khoản"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {!laBanThan && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => xuLyKhoaMo(nd)}
                                  title={biKhoa ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                                  className={`rounded-lg border p-1.5 ${
                                    biKhoa
                                      ? 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900/60 dark:text-emerald-400'
                                      : 'border-amber-200 text-amber-600 hover:bg-amber-50 dark:border-amber-900/60 dark:text-amber-400'
                                  }`}
                                >
                                  {biKhoa ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setNguoiCanXoa(nd)}
                                  aria-label="Xóa tài khoản"
                                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PhanTrang
              trangHienTai={phanTrang.trangHienTai}
              tongSoTrang={phanTrang.tongSoTrang}
              tongBanGhi={phanTrang.tongBanGhi}
              khiChuyenTrang={setTrang}
            />
          </>
        )}
      </section>

      {/* Modal thêm / sửa tài khoản */}
      {moForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {nguoiDungSua ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản mới'}
              </h2>
              <button
                type="button"
                onClick={() => setMoForm(false)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={xuLyLuu} className="mt-4 space-y-4" noValidate>
              <ThongBaoLoi noiDung={loiFormServer} />

              <OChonNhapLieu
                id="nd-ho-ten"
                nhan="Họ và tên"
                batBuoc
                giaTri={hoTen}
                khiThayDoi={(e) => setHoTen(e.target.value)}
                loi={loiForm.hoTen}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <OChonNhapLieu
                  id="nd-email"
                  nhan="Email"
                  loai="email"
                  batBuoc
                  giaTri={email}
                  khiThayDoi={(e) => setEmail(e.target.value)}
                  loi={loiForm.email}
                />
                <OChonNhapLieu
                  id="nd-ma-so"
                  nhan="Mã số (MSSV / Mã GV)"
                  giaTri={maSo}
                  khiThayDoi={(e) => setMaSo(e.target.value.toUpperCase())}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <OChonNhapLieu
                  id="nd-vai-tro"
                  nhan="Vai trò"
                  batBuoc
                  giaTri={vaiTro}
                  khiThayDoi={(e) => setVaiTro(e.target.value)}
                  danhSachChon={[
                    { giaTri: 'thi_sinh', nhan: 'Thí sinh' },
                    { giaTri: 'giang_vien', nhan: 'Giảng viên' },
                    { giaTri: 'admin', nhan: 'Quản trị viên' },
                  ]}
                />
                <OChonNhapLieu
                  id="nd-trang-thai"
                  nhan="Trạng thái"
                  giaTri={trangThai}
                  khiThayDoi={(e) => setTrangThai(e.target.value)}
                  danhSachChon={[
                    { giaTri: 'hoat_dong', nhan: 'Hoạt động' },
                    { giaTri: 'bi_khoa', nhan: 'Bị khóa' },
                  ]}
                />
              </div>

              <OChonNhapLieu
                id="nd-mat-khau"
                nhan={nguoiDungSua ? 'Đặt lại mật khẩu mới (để trống nếu giữ cũ)' : 'Mật khẩu khởi tạo'}
                loai="password"
                batBuoc={!nguoiDungSua}
                giaTri={matKhau}
                khiThayDoi={(e) => setMatKhau(e.target.value)}
                goiY="Tối thiểu 6 ký tự"
                loi={loiForm.matKhau}
              />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <NutBam bienThe="vien" khiNhan={() => setMoForm(false)} disabled={dangLuu}>
                  Hủy
                </NutBam>
                <NutBam loai="submit" bienThe="chinh" dangXuLy={dangLuu}>
                  {nguoiDungSua ? 'Lưu cập nhật' : 'Tạo tài khoản'}
                </NutBam>
              </div>
            </form>
          </div>
        </div>
      )}

      <HopThoaiXacNhan
        dangMo={Boolean(nguoiCanXoa)}
        tieuDe="Xóa tài khoản người dùng?"
        noiDung={`Bạn có chắc muốn xóa tài khoản "${nguoiCanXoa?.hoTen}" (${nguoiCanXoa?.email})?`}
        nhanXacNhan="Xóa tài khoản"
        bienTheXacNhan="nguy_hiem"
        dangXuLy={dangXoa}
        khiDong={() => setNguoiCanXoa(null)}
        khiXacNhan={xuLyXoa}
      />
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangQuanLyNguoiDung (Admin User Management Page)
 * - Chức năng: Trang quản trị người dùng dành riêng cho Admin hỗ trợ tìm kiếm debounce, lọc vai trò/trạng thái, phân trang server, tạo/sửa phân quyền, đặt lại mật khẩu và khóa/mở khóa 1 chạm.
 * - Kiến thức áp dụng: Custom Hooks (useChongRungTimKiem, useGoiDuLieu), Controlled Modal Form Validation, RESTful CRUD (GET/POST/PUT/PATCH/DELETE), RBAC phía Admin.
 */
