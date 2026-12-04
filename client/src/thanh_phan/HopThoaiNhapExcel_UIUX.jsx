import { useState, useRef } from 'react';
import { Upload, Download, FileSpreadsheet, X, CheckCircle2 } from 'lucide-react';
import {
  goiNhapCauHoiExcel,
  goiTaiTepMauExcel,
} from '../dich_vu_api/CauHoi_DichVuAPI.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from './OChonNhapLieu_UIUX.jsx';
import { NutBam } from './NutBam_UIUX.jsx';
import { ThongBaoLoi } from './ThongBaoLoi_UIUX.jsx';

export const HopThoaiNhapExcel = ({
  dangMo,
  danhSachMonHoc = [],
  khiDong,
  khiNhapThanhCong,
}) => {
  const [monHocId, setMonHocId] = useState(danhSachMonHoc[0]?._id || '');
  const [tepChon, setTepChon] = useState(null);
  const [dangTaiLen, setDangTaiLen] = useState(false);
  const [loi, setLoi] = useState('');
  const [ketQuaNhap, setKetQuaNhap] = useState(null);
  const oChonTepRef = useRef(null);

  if (!dangMo) return null;

  const monHocHienTai = monHocId || danhSachMonHoc[0]?._id || '';

  const xuLyTaiTepMau = async () => {
    try {
      setLoi('');
      await goiTaiTepMauExcel();
    } catch (err) {
      setLoi(layThongBaoLoiAPI(err, 'Không thể tải tệp Excel mẫu'));
    }
  };

  const xuLyGuiTep = async (suKien) => {
    suKien.preventDefault();
    setLoi('');
    setKetQuaNhap(null);

    if (!monHocHienTai) {
      setLoi('Vui lòng chọn môn học trước khi nhập câu hỏi');
      return;
    }
    if (!tepChon) {
      setLoi('Vui lòng chọn một tệp Excel (.xlsx, .xls) hoặc CSV (.csv)');
      return;
    }

    setDangTaiLen(true);
    try {
      const phanHoi = await goiNhapCauHoiExcel(monHocHienTai, tepChon);
      setKetQuaNhap({
        thongBao: phanHoi.thongBao,
        ...phanHoi.duLieu,
      });
      setTepChon(null);
      if (oChonTepRef.current) oChonTepRef.current.value = '';
      khiNhapThanhCong?.();
    } catch (err) {
      setLoi(layThongBaoLoiAPI(err, 'Nhập câu hỏi thất bại'));
      if (Array.isArray(err?.response?.data?.chiTietLoi)) {
        setKetQuaNhap({
          soCauThanhCong: 0,
          soDongLoi: err.response.data.chiTietLoi.length,
          danhSachLoi: err.response.data.chiTietLoi,
        });
      }
    } finally {
      setDangTaiLen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tieu-de-nhap-excel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl thanh-cuon-dep dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 id="tieu-de-nhap-excel" className="text-lg font-bold text-slate-900 dark:text-white">
              Nhập hàng loạt câu hỏi từ Excel / CSV
            </h2>
          </div>
          <button
            type="button"
            onClick={khiDong}
            aria-label="Đóng hộp thoại nhập Excel"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={xuLyGuiTep} className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50 p-3.5 text-xs text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
            <span>Tải tệp Excel mẫu chuẩn cột (có sẵn ví dụ câu 1 đáp án & nhiều đáp án):</span>
            <NutBam bienThe="vien" kichThuoc="nho" khiNhan={xuLyTaiTepMau}>
              <Download className="h-3.5 w-3.5" />
              Tải file mẫu .xlsx
            </NutBam>
          </div>

          <OChonNhapLieu
            id="import-mon-hoc"
            nhan="Chọn môn học áp dụng"
            batBuoc
            giaTri={monHocHienTai}
            khiThayDoi={(e) => setMonHocId(e.target.value)}
            danhSachChon={danhSachMonHoc.map((m) => ({
              giaTri: m._id,
              nhan: `${m.maMon} - ${m.tenMon}`,
            }))}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="import-tep-excel"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Tệp câu hỏi (.xlsx, .xls, .csv — tối đa 5MB)
              <span className="ml-1 text-rose-500">*</span>
            </label>
            <input
              ref={oChonTepRef}
              id="import-tep-excel"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setTepChon(e.target.files?.[0] || null)}
              className="block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />
          </div>

          <ThongBaoLoi noiDung={loi} />

          {ketQuaNhap && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-800/50">
              {ketQuaNhap.soCauThanhCong > 0 && (
                <p className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {ketQuaNhap.thongBao}
                </p>
              )}
              {Array.isArray(ketQuaNhap.danhSachLoi) && ketQuaNhap.danhSachLoi.length > 0 && (
                <div className="mt-2 space-y-1">
                  <p className="font-semibold text-rose-600 dark:text-rose-400">
                    Chi tiết dòng bị bỏ qua ({ketQuaNhap.danhSachLoi.length}):
                  </p>
                  <ul className="max-h-36 list-disc space-y-1 overflow-y-auto pl-5 text-slate-600 dark:text-slate-300">
                    {ketQuaNhap.danhSachLoi.map((mucLoi, chiSo) => (
                      <li key={`${mucLoi.dong}_${chiSo}`}>
                        Dòng {mucLoi.dong}: {mucLoi.loi}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <NutBam bienThe="vien" khiNhan={khiDong} disabled={dangTaiLen}>
              Đóng
            </NutBam>
            <NutBam loai="submit" bienThe="thanh_cong" dangXuLy={dangTaiLen}>
              <Upload className="h-4 w-4" />
              Tiến hành nhập câu hỏi
            </NutBam>
          </div>
        </form>
      </div>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: HopThoaiNhapExcel (Bulk Import Excel/CSV Modal Component)
 * - Chức năng: Cho phép Giảng viên tải file mẫu .xlsx và upload tệp Excel/CSV để nhập hàng loạt câu hỏi, hiển thị trực quan số câu thành công và danh sách lỗi theo từng dòng.
 * - Kiến thức áp dụng: React useRef (reset input file), useState, Async/Await upload FormData, xử lý và hiển thị danh sách lỗi chi tiết từ server.
 */
