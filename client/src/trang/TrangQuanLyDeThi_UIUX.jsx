import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, BarChart3, Search, Copy, Check } from 'lucide-react';
import { useChongRungTimKiem } from '../hook/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../hook/useGoiDuLieu_Hook.js';
import { goiLayDanhSachMonHoc } from '../dich_vu_api/MonHoc_DichVuAPI.js';
import {
  goiLayDanhSachDeThi,
  goiLayChiTietDeThi,
  goiTaoDeThi,
  goiCapNhatDeThi,
  goiXoaDeThi,
} from '../dich_vu_api/DeThi_DichVuAPI.js';
import {
  dinhDangNgayGioVN,
  layNhanTrangThaiDeThi,
  layThongBaoLoiAPI,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { FormTaoDeThi } from '../thanh_phan/FormTaoDeThi_UIUX.jsx';
import { HopThoaiXacNhan } from '../thanh_phan/HopThoaiXacNhan_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';
import { HopChonTuyChinh } from '../thanh_phan/HopChonTuyChinh_UIUX.jsx';

export const TrangQuanLyDeThi = () => {
  const [tuKhoa, setTuKhoa] = useState('');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [monHocLoc, setMonHocLoc] = useState('');
  const [trang, setTrang] = useState(1);

  const [moFormDe, setMoFormDe] = useState(false);
  const [deThiSua, setDeThiSua] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [loiFormServer, setLoiFormServer] = useState('');

  const [deCanXoa, setDeCanXoa] = useState(null);
  const [xoaCaLuotThi, setXoaCaLuotThi] = useState(false);
  const [dangXoa, setDangXoa] = useState(false);
  const [maDaChep, setMaDaChep] = useState('');
  const [thongBao, setThongBao] = useState({ loai: 'thanh_cong', noiDung: '' });

  const goiMon = useCallback(() => goiLayDanhSachMonHoc({ gioiHan: 100 }), []);
  const { duLieu: phanHoiMon } = useGoiDuLieu(goiMon, []);
  const danhSachMon = phanHoiMon?.duLieu?.danhSach || [];

  const goiDe = useCallback(
    () =>
      goiLayDanhSachDeThi({
        tuKhoa: tuKhoaChongRung,
        monHoc: monHocLoc,
        trang,
        gioiHan: 10,
      }),
    [tuKhoaChongRung, monHocLoc, trang]
  );

  const { duLieu: phanHoiDe, dangTai, loi: loiTai, taiLai } = useGoiDuLieu(goiDe, [
    tuKhoaChongRung,
    monHocLoc,
    trang,
  ]);

  const danhSachDe = phanHoiDe?.duLieu?.danhSach || [];
  const phanTrang = phanHoiDe?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  const moTaoMoi = () => {
    setDeThiSua(null);
    setLoiFormServer('');
    setMoFormDe(true);
  };

  const moChinhSua = async (deThiId) => {
    setLoiFormServer('');
    try {
      const phanHoi = await goiLayChiTietDeThi(deThiId);
      setDeThiSua(phanHoi.duLieu);
      setMoFormDe(true);
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
    }
  };

  const xuLyLuuDeThi = async (duLieuForm) => {
    setDangLuu(true);
    setLoiFormServer('');
    try {
      if (deThiSua) {
        await goiCapNhatDeThi(deThiSua._id, duLieuForm);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Cập nhật đề thi thành công!' });
      } else {
        await goiTaoDeThi(duLieuForm);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Tạo đề thi mới thành công!' });
      }
      setMoFormDe(false);
      taiLai();
    } catch (err) {
      const chiTiet = err?.response?.data?.chiTietLoi;
      const thongDiep = Array.isArray(chiTiet)
        ? `${layThongBaoLoiAPI(err)}: ${chiTiet.join('; ')}`
        : layThongBaoLoiAPI(err);
      setLoiFormServer(thongDiep);
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyXoaDeThi = async () => {
    if (!deCanXoa) return;
    setDangXoa(true);
    try {
      await goiXoaDeThi(deCanXoa._id, xoaCaLuotThi);
      setThongBao({ loai: 'thanh_cong', noiDung: 'Đã xóa đề thi thành công!' });
      setDeCanXoa(null);
      setXoaCaLuotThi(false);
      taiLai();
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
      setDeCanXoa(null);
      setXoaCaLuotThi(false);
    } finally {
      setDangXoa(false);
    }
  };

  const saoChepMaDe = (ma) => {
    navigator.clipboard?.writeText(ma);
    setMaDaChep(ma);
    window.setTimeout(() => setMaDaChep(''), 1800);
  };

  return (
    <div className="space-y-6">
      <section className="khoi-phan-vung space-y-4">
        <TieuDePhanMuc
          tieuDe="Quản lý kỳ thi & đề thi"
          moTa="Tạo đề bằng cách chọn tay hoặc bốc ngẫu nhiên theo độ khó, đặt lịch mở/đóng và xem phổ điểm"
          hanhDongPhai={
            <NutBam bienThe="cam" vienThuoc khiNhan={moTaoMoi}>
              <Plus className="h-4 w-4" />
              Tạo đề thi mới
            </NutBam>
          }
        />

        <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-7">
          <label htmlFor="tim-de-thi-ql" className="sr-only">Tìm đề thi</label>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="tim-de-thi-ql"
            type="text"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value);
              setTrang(1);
            }}
            placeholder="Tìm theo tiêu đề hoặc mã đề..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <HopChonTuyChinh
          id="loc-mon-de-thi-ql"
          ariaNhan="Lọc môn học"
          lopBoSung="sm:col-span-5"
          giaTri={monHocLoc}
          khiThayDoi={(giaTriMoi) => {
            setMonHocLoc(giaTriMoi);
            setTrang(1);
          }}
          danhSachChon={[
            { giaTri: '', nhan: 'Tất cả môn học' },
            ...danhSachMon.map((m) => ({
              giaTri: m._id,
              nhan: `${m.maMon} - ${m.tenMon}`,
            })),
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
          <TaiDuLieuCho thongDiep="Đang tải danh sách đề thi..." />
        ) : danhSachDe.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">Chưa có đề thi nào.</p>
        ) : (
          <>
            <div className="overflow-x-auto thanh-cuon-dep">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mã đề</th>
                    <th className="px-4 py-3 font-semibold">Tiêu đề & Môn học</th>
                    <th className="px-4 py-3 text-center font-semibold">Cấu hình</th>
                    <th className="px-4 py-3 font-semibold">Khung giờ mở/đóng</th>
                    <th className="px-4 py-3 text-center font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 text-center font-semibold">Lượt nộp</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {danhSachDe.map((de) => {
                    const { nhan, mau } = layNhanTrangThaiDeThi(de.trangThaiThoiGian);
                    return (
                      <tr key={de._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => saoChepMaDe(de.maDe)}
                            title="Sao chép mã đề"
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300"
                          >
                            {de.maDe}
                            {maDaChep === de.maDe ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" />
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900 dark:text-white">{de.tieuDe}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {de.monHoc?.maMon} — {de.monHoc?.tenMon} •{' '}
                            {de.cheDoChonCauHoi === 'ngau_nhien' ? 'Bốc ngẫu nhiên' : 'Chọn tay'}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-center text-xs">
                          <p className="font-semibold">{de.soLuongCauHoi} câu • {de.thoiGianLamBai} phút</p>
                          <p className="text-slate-500">Tối đa {de.soLanThiToiDa} lượt</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                          <p>Mở: {dinhDangNgayGioVN(de.thoiGianMo)}</p>
                          <p>Đóng: {dinhDangNgayGioVN(de.thoiGianDong)}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${mau}`}>
                            {nhan}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-slate-800 dark:text-slate-100">
                          {de.tongLuotNop || 0}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/giang-vien/de-thi/${de._id}/thong-ke`}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300"
                            >
                              <BarChart3 className="h-3.5 w-3.5" />
                              Thống kê
                            </Link>
                            <button
                              type="button"
                              onClick={() => moChinhSua(de._id)}
                              aria-label="Sửa đề thi"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeCanXoa(de);
                                setXoaCaLuotThi(false);
                              }}
                              aria-label="Xóa đề thi"
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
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

      <FormTaoDeThi
        dangMo={moFormDe}
        deThiDangSua={deThiSua}
        danhSachMonHoc={danhSachMon}
        dangLuu={dangLuu}
        loiServer={loiFormServer}
        khiDong={() => setMoFormDe(false)}
        khiLuu={xuLyLuuDeThi}
      />

      <HopThoaiXacNhan
        dangMo={Boolean(deCanXoa)}
        tieuDe="Xác nhận xóa đề thi?"
        noiDung={`Bạn có chắc chắn muốn xóa đề thi "${deCanXoa?.tieuDe}" (${deCanXoa?.maDe})?`}
        nhanXacNhan="Xóa đề thi"
        bienTheXacNhan="nguy_hiem"
        dangXuLy={dangXoa}
        khiDong={() => setDeCanXoa(null)}
        khiXacNhan={xuLyXoaDeThi}
      >
        {(deCanXoa?.tongLuotNop || 0) > 0 && (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs font-medium text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <input
              type="checkbox"
              checked={xoaCaLuotThi}
              onChange={(e) => setXoaCaLuotThi(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
            <span>Đề này đã có {deCanXoa.tongLuotNop} lượt nộp — xóa kèm toàn bộ lịch sử lượt thi</span>
          </label>
        )}
      </HopThoaiXacNhan>
    </div>
  );
};
