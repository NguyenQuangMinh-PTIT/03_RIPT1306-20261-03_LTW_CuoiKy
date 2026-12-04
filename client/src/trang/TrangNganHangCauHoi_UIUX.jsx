import { useState, useCallback } from 'react';
import { Plus, Upload, Pencil, Trash2, Search, CheckCircle2 } from 'lucide-react';
import { useChongRungTimKiem } from '../moc_tuy_chinh/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import { goiLayDanhSachMonHoc } from '../dich_vu_api/MonHoc_DichVuAPI.js';
import {
  goiLayDanhSachCauHoi,
  goiTaoCauHoi,
  goiCapNhatCauHoi,
  goiXoaCauHoi,
} from '../dich_vu_api/CauHoi_DichVuAPI.js';
import {
  layNhanDoKho,
  layThongBaoLoiAPI,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { FormCauHoi } from '../thanh_phan/FormCauHoi_UIUX.jsx';
import { HopThoaiNhapExcel } from '../thanh_phan/HopThoaiNhapExcel_UIUX.jsx';
import { HopThoaiXacNhan } from '../thanh_phan/HopThoaiXacNhan_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';
import { HopChonTuyChinh } from '../thanh_phan/HopChonTuyChinh_UIUX.jsx';

export const TrangNganHangCauHoi = () => {
  const [tuKhoa, setTuKhoa] = useState('');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [monHocLoc, setMonHocLoc] = useState('');
  const [doKhoLoc, setDoKhoLoc] = useState('');
  const [loaiLoc, setLoaiLoc] = useState('');
  const [trang, setTrang] = useState(1);

  const [moFormCauHoi, setMoFormCauHoi] = useState(false);
  const [cauHoiSua, setCauHoiSua] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [loiFormServer, setLoiFormServer] = useState('');

  const [moNhapExcel, setMoNhapExcel] = useState(false);
  const [cauHoiCanXoa, setCauHoiCanXoa] = useState(null);
  const [dangXoa, setDangXoa] = useState(false);
  const [thongBao, setThongBao] = useState({ loai: 'thanh_cong', noiDung: '' });

  const goiMon = useCallback(() => goiLayDanhSachMonHoc({ gioiHan: 100 }), []);
  const { duLieu: phanHoiMon } = useGoiDuLieu(goiMon, []);
  const danhSachMon = phanHoiMon?.duLieu?.danhSach || [];

  const goiCauHoi = useCallback(
    () =>
      goiLayDanhSachCauHoi({
        tuKhoa: tuKhoaChongRung,
        monHoc: monHocLoc,
        doKho: doKhoLoc,
        loaiCauHoi: loaiLoc,
        trang,
        gioiHan: 10,
      }),
    [tuKhoaChongRung, monHocLoc, doKhoLoc, loaiLoc, trang]
  );

  const { duLieu: phanHoiCH, dangTai, loi: loiTai, taiLai } = useGoiDuLieu(goiCauHoi, [
    tuKhoaChongRung,
    monHocLoc,
    doKhoLoc,
    loaiLoc,
    trang,
  ]);

  const danhSachCauHoi = phanHoiCH?.duLieu?.danhSach || [];
  const phanTrang = phanHoiCH?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  const moTaoMoi = () => {
    setCauHoiSua(null);
    setLoiFormServer('');
    setMoFormCauHoi(true);
  };

  const moChinhSua = (cauHoi) => {
    setCauHoiSua(cauHoi);
    setLoiFormServer('');
    setMoFormCauHoi(true);
  };

  const xuLyLuuCauHoi = async (duLieuForm) => {
    setDangLuu(true);
    setLoiFormServer('');
    try {
      if (cauHoiSua) {
        await goiCapNhatCauHoi(cauHoiSua._id, duLieuForm);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Cập nhật câu hỏi thành công!' });
      } else {
        await goiTaoCauHoi(duLieuForm);
        setThongBao({ loai: 'thanh_cong', noiDung: 'Thêm câu hỏi mới thành công!' });
      }
      setMoFormCauHoi(false);
      taiLai();
    } catch (err) {
      setLoiFormServer(layThongBaoLoiAPI(err));
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyXoaCauHoi = async () => {
    if (!cauHoiCanXoa) return;
    setDangXoa(true);
    try {
      await goiXoaCauHoi(cauHoiCanXoa._id);
      setThongBao({ loai: 'thanh_cong', noiDung: 'Đã xóa câu hỏi khỏi ngân hàng!' });
      setCauHoiCanXoa(null);
      taiLai();
    } catch (err) {
      setThongBao({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
      setCauHoiCanXoa(null);
    } finally {
      setDangXoa(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="khoi-phan-vung space-y-4">
        <TieuDePhanMuc
          tieuDe="Ngân hàng câu hỏi trắc nghiệm"
          moTa="Lọc theo môn học, độ khó, loại câu hỏi hoặc nhập hàng loạt từ tệp Excel/CSV"
          hanhDongPhai={
            <div className="flex flex-wrap gap-2">
              <NutBam bienThe="thanh_cong" vienThuoc khiNhan={() => setMoNhapExcel(true)}>
                <Upload className="h-4 w-4" />
                Nhập Excel / CSV
              </NutBam>
              <NutBam bienThe="cam" vienThuoc khiNhan={moTaoMoi}>
                <Plus className="h-4 w-4" />
                Thêm câu hỏi
              </NutBam>
            </div>
          }
        />

        {/* Bộ lọc ngân hàng câu hỏi */}
        <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-4">
          <label htmlFor="tim-cau-hoi" className="sr-only">Tìm nội dung câu hỏi</label>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="tim-cau-hoi"
            type="text"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value);
              setTrang(1);
            }}
            placeholder="Tìm theo nội dung câu hỏi..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <HopChonTuyChinh
          id="loc-mon-cau-hoi"
          ariaNhan="Lọc theo môn học"
          lopBoSung="sm:col-span-3"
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

        <HopChonTuyChinh
          id="loc-do-kho-cau-hoi"
          ariaNhan="Lọc theo độ khó"
          lopBoSung="sm:col-span-2"
          giaTri={doKhoLoc}
          khiThayDoi={(giaTriMoi) => {
            setDoKhoLoc(giaTriMoi);
            setTrang(1);
          }}
          danhSachChon={[
            { giaTri: '', nhan: 'Mọi độ khó' },
            { giaTri: 'de', nhan: 'Dễ' },
            { giaTri: 'trung_binh', nhan: 'Trung bình' },
            { giaTri: 'kho', nhan: 'Khó' },
          ]}
        />

        <HopChonTuyChinh
          id="loc-loai-cau-hoi"
          ariaNhan="Lọc theo loại câu hỏi"
          lopBoSung="sm:col-span-3"
          giaTri={loaiLoc}
          khiThayDoi={(giaTriMoi) => {
            setLoaiLoc(giaTriMoi);
            setTrang(1);
          }}
          danhSachChon={[
            { giaTri: '', nhan: 'Mọi loại câu hỏi' },
            { giaTri: 'mot_dap_an', nhan: 'Một đáp án đúng' },
            { giaTri: 'nhieu_dap_an', nhan: 'Nhiều đáp án đúng' },
          ]}
        />
        </div>
      </section>

      <ThongBaoLoi
        noiDung={thongBao.noiDung || loiTai}
        loai={loiTai ? 'loi' : thongBao.loai}
        khiDong={() => setThongBao({ loai: 'thanh_cong', noiDung: '' })}
      />

      {dangTai ? (
        <TaiDuLieuCho thongDiep="Đang tải ngân hàng câu hỏi..." />
      ) : danhSachCauHoi.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Chưa có câu hỏi nào phù hợp với bộ lọc. Hãy thêm mới hoặc nhập từ file Excel/CSV!
        </div>
      ) : (
        <div className="space-y-4">
          {danhSachCauHoi.map((ch) => {
            const { nhan: nhanDoKho, mau: mauDoKho } = layNhanDoKho(ch.doKho);
            return (
              <article
                key={ch._id}
                className="rounded-2xl border border-[#d6e2ec] bg-white p-5 shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {ch.monHoc?.maMon} — {ch.monHoc?.tenMon}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${mauDoKho}`}>
                      {nhanDoKho}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {ch.loaiCauHoi === 'nhieu_dap_an' ? 'Nhiều đáp án' : '1 đáp án'} • {ch.diem}đ
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moChinhSua(ch)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => setCauHoiCanXoa(ch)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                  {ch.noiDung}
                </p>

                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {ch.danhSachDapAn.map((da) => (
                    <li
                      key={da._id}
                      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                        da.laDapAnDung
                          ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {da.laDapAnDung && (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <span>{da.noiDung}</span>
                    </li>
                  ))}
                </ul>

                {ch.giaiThich && (
                  <p className="mt-2.5 text-xs italic text-slate-500 dark:text-slate-400">
                    Giải thích: {ch.giaiThich}
                  </p>
                )}
              </article>
            );
          })}

          <PhanTrang
            trangHienTai={phanTrang.trangHienTai}
            tongSoTrang={phanTrang.tongSoTrang}
            tongBanGhi={phanTrang.tongBanGhi}
            khiChuyenTrang={setTrang}
          />
        </div>
      )}

      <FormCauHoi
        dangMo={moFormCauHoi}
        cauHoiDangSua={cauHoiSua}
        danhSachMonHoc={danhSachMon}
        dangLuu={dangLuu}
        loiServer={loiFormServer}
        khiDong={() => setMoFormCauHoi(false)}
        khiLuu={xuLyLuuCauHoi}
      />

      <HopThoaiNhapExcel
        dangMo={moNhapExcel}
        danhSachMonHoc={danhSachMon}
        khiDong={() => setMoNhapExcel(false)}
        khiNhapThanhCong={taiLai}
      />

      <HopThoaiXacNhan
        dangMo={Boolean(cauHoiCanXoa)}
        tieuDe="Xóa câu hỏi khỏi ngân hàng?"
        noiDung="Bạn có chắc chắn muốn xóa câu hỏi này? Hệ thống sẽ từ chối nếu câu hỏi đang thuộc một đề thi."
        nhanXacNhan="Xóa câu hỏi"
        bienTheXacNhan="nguy_hiem"
        dangXuLy={dangXoa}
        khiDong={() => setCauHoiCanXoa(null)}
        khiXacNhan={xuLyXoaCauHoi}
      />
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangNganHangCauHoi (Lecturer Question Bank Page)
 * - Chức năng: Trang quản lý ngân hàng câu hỏi cho Giảng viên/Admin hỗ trợ CRUD đầy đủ, lọc đa tiêu chí, tìm kiếm debounce, phân trang server và nhập hàng loạt từ Excel/CSV.
 * - Kiến thức áp dụng: Custom Hooks (useChongRungTimKiem, useGoiDuLieu), Modal Composition (FormCauHoi, HopThoaiNhapExcel, HopThoaiXacNhan), Server-side Pagination & Filtering.
 */
