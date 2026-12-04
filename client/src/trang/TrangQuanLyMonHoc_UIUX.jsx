import { useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, X, BookOpen } from 'lucide-react';
import { useChongRungTimKiem } from '../moc_tuy_chinh/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import {
  goiLayDanhSachMonHoc,
  goiTaoMonHoc,
  goiCapNhatMonHoc,
  goiXoaMonHoc,
} from '../dich_vu_api/MonHoc_DichVuAPI.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { HopThoaiXacNhan } from '../thanh_phan/HopThoaiXacNhan_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';

export const TrangQuanLyMonHoc = () => {
  const [tuKhoa, setTuKhoa] = useState('');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [trang, setTrang] = useState(1);

  const [moForm, setMoForm] = useState(false);
  const [monSua, setMonSua] = useState(null);
  const [maMon, setMaMon] = useState('');
  const [tenMon, setTenMon] = useState('');
  const [soTinChi, setSoTinChi] = useState('3');
  const [moTa, setMoTa] = useState('');
  const [loiForm, setLoiForm] = useState({});
  const [loiFormServer, setLoiFormServer] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const [monCanXoa, setMonCanXoa] = useState(null);
  const [dangXoa, setDangXoa] = useState(false);
  const [thongBao, setThongBao] = useState({ loai: 'thanh_cong', noiDung: '' });

  const goiDanhSach = useCallback(
    () => goiLayDanhSachMonHoc({ tuKhoa: tuKhoaChongRung, trang, gioiHan: 10 }),
    [tuKhoaChongRung, trang]
  );

  const { duLieu: phanHoi, dangTai, loi: loiTai, taiLai } = useGoiDuLieu(goiDanhSach, [
    tuKhoaChongRung,
    trang,
  ]);

  const danhSach = phanHoi?.duLieu?.danhSach || [];
  const phanTrang = phanHoi?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  const moTaoMoi = () => {
    setMonSua(null);
    setMaMon('');
    setTenMon('');
    setSoTinChi('3');
    setMoTa('');
    setLoiForm({});
    setLoiFormServer('');
    setMoForm(true);
  };

  const moSua = (mon) => {
    setMonSua(mon);
    setMaMon(mon.maMon || '');
    setTenMon(mon.tenMon || '');
    setSoTinChi(String(mon.soTinChi ?? 3));
    setMoTa(mon.moTa || '');
    setLoiForm({});
    setLoiFormServer('');
    setMoForm(true);
  };

  const xuLyLuu = async (suKien) => {
    suKien.preventDefault();
    const loiMoi = {};
    if (!maMon.trim() || maMon.trim().length < 2) loiMoi.maMon = 'Mã môn tối thiểu 2 ký tự';
    if (!tenMon.trim() || tenMon.trim().length < 2) loiMoi.tenMon = 'Tên môn tối thiểu 2 ký tự';
    const tinChi = Number(soTinChi);
    if (Number.isNaN(tinChi) || tinChi < 1 || tinChi > 10) loiMoi.soTinChi = 'Số tín chỉ từ 1 đến 10';

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    setDangLuu(true);
    setLoiFormServer('');
    try {
      const payload = {
        maMon: maMon.trim().toUpperCase(),
        tenMon: tenMon.trim(),
        soTinChi: tinChi,
        moTa: moTa.trim(),
      };
      if (monSua) {
        await goiCapNhatMonHoc(monSua._id, payload);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Cập nhật môn học thành công!' });
      } else {
        await goiTaoMonHoc(payload);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Thêm môn học mới thành công!' });
      }
      setMoForm(false);
      taiLai();
    } catch (err) {
      setLoiFormServer(layThongBaoLoiAPI(err));
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyXoa = async () => {
    if (!monCanXoa) return;
    setDangXoa(true);
    try {
      await goiXoaMonHoc(monCanXoa._id);
      setThongBao({ loai: 'thanh_cong', noiDung: 'Đã xóa môn học thành công!' });
      setMonCanXoa(null);
      taiLai();
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
      setMonCanXoa(null);
    } finally {
      setDangXoa(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="khoi-phan-vung space-y-4">
        <TieuDePhanMuc
          tieuDe="Quản lý danh mục môn học"
          moTa="Tổ chức danh mục môn học gắn với ngân hàng câu hỏi và các kỳ thi trực tuyến"
          hanhDongPhai={
            <NutBam bienThe="cam" vienThuoc khiNhan={moTaoMoi}>
              <Plus className="h-4 w-4" />
              Thêm môn học
            </NutBam>
          }
        />

        <div className="relative max-w-md">
          <label htmlFor="tim-mon-hoc" className="sr-only">Tìm môn học</label>
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="tim-mon-hoc"
            type="text"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value);
              setTrang(1);
            }}
            placeholder="Tìm theo mã môn hoặc tên môn học..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </section>

      <ThongBaoLoi
        noiDung={thongBao.noiDung || loiTai}
        loai={loiTai ? 'loi' : thongBao.loai}
        khiDong={() => setThongBao({ loai: 'thanh_cong', noiDung: '' })}
      />

      {dangTai ? (
        <TaiDuLieuCho thongDiep="Đang tải danh mục môn học..." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {danhSach.map((mon) => (
              <article
                key={mon._id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#d6e2ec] bg-white shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#08345c] px-3 py-1 font-mono text-xs font-extrabold text-white">
                      <BookOpen className="h-3.5 w-3.5 text-[#f4c758]" />
                      {mon.maMon}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                      {mon.soTinChi} tín chỉ
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-extrabold text-[#08345c] group-hover:text-[#004fad] dark:text-white dark:group-hover:text-sky-300">
                    {mon.tenMon}
                  </h2>
                  {mon.moTa && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {mon.moTa}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-[#f8fbfe] px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-800 dark:text-slate-200">{mon.soCauHoi || 0}</strong> câu hỏi •{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{mon.soDeThi || 0}</strong> đề thi
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moSua(mon)}
                      aria-label="Sửa môn học"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMonCanXoa(mon)}
                      aria-label="Xóa môn học"
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <PhanTrang
            trangHienTai={phanTrang.trangHienTai}
            tongSoTrang={phanTrang.tongSoTrang}
            tongBanGhi={phanTrang.tongBanGhi}
            khiChuyenTrang={setTrang}
          />
        </>
      )}

      {/* Modal thêm / sửa môn học */}
      {moForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {monSua ? 'Chỉnh sửa môn học' : 'Thêm môn học mới'}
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

              <div className="grid gap-4 sm:grid-cols-2">
                <OChonNhapLieu
                  id="mh-ma"
                  nhan="Mã môn học"
                  batBuoc
                  giaTri={maMon}
                  khiThayDoi={(e) => setMaMon(e.target.value.toUpperCase())}
                  goiY="VD: INT1434"
                  loi={loiForm.maMon}
                />
                <OChonNhapLieu
                  id="mh-tin-chi"
                  nhan="Số tín chỉ"
                  loai="number"
                  min="1"
                  max="10"
                  giaTri={soTinChi}
                  khiThayDoi={(e) => setSoTinChi(e.target.value)}
                  loi={loiForm.soTinChi}
                />
              </div>

              <OChonNhapLieu
                id="mh-ten"
                nhan="Tên môn học"
                batBuoc
                giaTri={tenMon}
                khiThayDoi={(e) => setTenMon(e.target.value)}
                goiY="VD: Lập trình Web"
                loi={loiForm.tenMon}
              />

              <OChonNhapLieu
                id="mh-mo-ta"
                nhan="Mô tả môn học"
                laVungVanBan
                soDong={3}
                giaTri={moTa}
                khiThayDoi={(e) => setMoTa(e.target.value)}
                goiY="Mô tả ngắn nội dung học phần..."
              />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <NutBam bienThe="vien" khiNhan={() => setMoForm(false)} disabled={dangLuu}>
                  Hủy
                </NutBam>
                <NutBam loai="submit" bienThe="chinh" dangXuLy={dangLuu}>
                  {monSua ? 'Lưu cập nhật' : 'Thêm môn học'}
                </NutBam>
              </div>
            </form>
          </div>
        </div>
      )}

      <HopThoaiXacNhan
        dangMo={Boolean(monCanXoa)}
        tieuDe="Xóa môn học?"
        noiDung={`Bạn có chắc muốn xóa môn học "${monCanXoa?.tenMon}" (${monCanXoa?.maMon})?`}
        nhanXacNhan="Xóa môn học"
        bienTheXacNhan="nguy_hiem"
        dangXuLy={dangXoa}
        khiDong={() => setMonCanXoa(null)}
        khiXacNhan={xuLyXoa}
      />
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangQuanLyMonHoc (Admin Subject Management Page)
 * - Chức năng: Trang quản trị danh mục môn học dành cho Admin hỗ trợ CRUD đầy đủ, hiển thị số câu hỏi và số đề thi tổng hợp theo từng môn và tìm kiếm debounce.
 * - Kiến thức áp dụng: Custom Hooks (useChongRungTimKiem, useGoiDuLieu), Controlled Form Validation, Semantic Cards (<article>), Server-side Pagination.
 */
