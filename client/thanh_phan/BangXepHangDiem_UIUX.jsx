import { Link } from 'react-router-dom';
import { ArrowUpDown, Eye, ShieldAlert, Search } from 'lucide-react';
import {
  dinhDangNgayGioVN,
  dinhDangThoiLuongGiay,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { PhanTrang } from './PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from './TaiDuLieuCho_UIUX.jsx';

export const BangXepHangDiem = ({
  danhSach = [],
  phanTrang = { trangHienTai: 1, tongSoTrang: 1, tongBanGhi: 0 },
  diemDat = 5,
  dangTai = false,
  tuKhoa = '',
  khiDoiTuKhoa,
  sapXepTheo = 'diemSo',
  thuTu = 'desc',
  khiDoiSapXep,
  khiChuyenTrang,
}) => {
  const nutSapXep = (cot, nhan) => {
    const dangChon = sapXepTheo === cot;
    return (
      <button
        type="button"
        onClick={() => khiDoiSapXep(cot)}
        className={`inline-flex items-center gap-1 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400 ${
          dangChon ? 'text-indigo-600 dark:text-indigo-400' : ''
        }`}
      >
        {nhan}
        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
        {dangChon && <span className="text-[10px]">{thuTu === 'asc' ? '↑' : '↓'}</span>}
      </button>
    );
  };

  return (
    <section
      aria-label="Bảng điểm và xếp hạng thí sinh"
      className="khoi-phan-vung"
    >
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Bảng điểm & Xếp hạng thí sinh
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hỗ trợ sắp xếp đa cột và phân trang trực tiếp trên máy chủ MongoDB
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="tim-kiem-bang-diem" className="sr-only">
            Tìm thí sinh theo tên, email hoặc MSSV
          </label>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            id="tim-kiem-bang-diem"
            type="text"
            value={tuKhoa}
            onChange={(e) => khiDoiTuKhoa(e.target.value)}
            placeholder="Tìm tên, MSSV, email..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {dangTai ? (
        <TaiDuLieuCho thongDiep="Đang tải bảng điểm..." />
      ) : danhSach.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Chưa có dữ liệu bài nộp phù hợp với tiêu chí tìm kiếm.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto thanh-cuon-dep">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3">{nutSapXep('hoTen', 'Thí sinh')}</th>
                  <th className="px-4 py-3 text-center">Lần thi</th>
                  <th className="px-4 py-3 text-center">{nutSapXep('diemSo', 'Điểm')}</th>
                  <th className="px-4 py-3 text-center">Đúng / Tổng</th>
                  <th className="px-4 py-3 text-center">
                    {nutSapXep('thoiGianLamThucTeGiay', 'Thời gian')}
                  </th>
                  <th className="px-4 py-3 text-center">
                    {nutSapXep('soLanRoiTab', 'Rời tab')}
                  </th>
                  <th className="px-4 py-3">{nutSapXep('thoiDiemNopBai', 'Nộp lúc')}</th>
                  <th className="px-4 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {danhSach.map((banGhi) => {
                  const dat = banGhi.diemSo >= diemDat;
                  return (
                    <tr
                      key={banGhi._id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400">
                        {banGhi.xepHang}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {banGhi.thiSinh?.hoTen}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {banGhi.thiSinh?.maSo ? `${banGhi.thiSinh.maSo} • ` : ''}
                          {banGhi.thiSinh?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center text-xs font-semibold">
                        Lần {banGhi.lanThiThu}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-lg px-2.5 py-1 text-sm font-extrabold ${
                            dat
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                          }`}
                        >
                          {banGhi.diemSo}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">
                        {banGhi.soCauDung}/{banGhi.tongSoCau}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs">
                        {dinhDangThoiLuongGiay(banGhi.thoiGianLamThucTeGiay)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {banGhi.soLanRoiTab > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            {banGhi.soLanRoiTab}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">0</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {dinhDangNgayGioVN(banGhi.thoiDiemNopBai)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/ket-qua/${banGhi._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Xem bài
                        </Link>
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
            khiChuyenTrang={khiChuyenTrang}
          />
        </>
      )}
    </section>
  );
};
/*
 * [GHI CHÚ HÀM]: BangXepHangDiem (Server-Sorted & Paginated Leaderboard Component)
 * - Chức năng: Hiển thị bảng điểm thí sinh của đề thi có tìm kiếm, sắp xếp theo 5 cột trên server, đánh dấu cảnh báo số lần rời tab và liên kết xem chi tiết từng bài làm.
 * - Kiến thức áp dụng: Semantic Table HTML, React Router Link tới Dynamic Route (/ket-qua/:luotThiId), Controlled Search Input, Server-side Sort & Pagination UI.
 */
