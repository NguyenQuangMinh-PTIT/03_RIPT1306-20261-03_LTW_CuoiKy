import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Play, History, ShieldAlert } from 'lucide-react';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import { goiLayLichSuThiCaNhan } from '../dich_vu_api/LuotThi_DichVuAPI.js';
import {
  dinhDangNgayGioVN,
  dinhDangThoiLuongGiay,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';

export const TrangLichSuThi = () => {
  const [trang, setTrang] = useState(1);

  const goiLichSu = useCallback(
    () => goiLayLichSuThiCaNhan({ trang, gioiHan: 10 }),
    [trang]
  );
  const { duLieu: phanHoi, dangTai, loi } = useGoiDuLieu(goiLichSu, [trang]);

  const danhSach = phanHoi?.duLieu?.danhSach || [];
  const phanTrang = phanHoi?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  return (
    <div className="space-y-6">
      <section className="khoi-phan-vung">
        <TieuDePhanMuc
          tieuDe="Lịch sử các lần thi của tôi"
          moTa="Xem lại điểm số, chi tiết đáp án các bài đã nộp hoặc tiếp tục bài đang làm dở"
          hanhDongPhai={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#004fad] dark:bg-sky-950/60 dark:text-sky-300">
              <History className="h-3.5 w-3.5" />
              {phanTrang.tongBanGhi} lượt thi
            </span>
          }
        />

      <ThongBaoLoi noiDung={loi} lopBoSung="mb-4" />

      <div>
        {dangTai ? (
          <TaiDuLieuCho thongDiep="Đang tải lịch sử thi..." />
        ) : danhSach.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Bạn chưa tham gia kỳ thi nào.
            </p>
            <Link
              to="/ky-thi"
              className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Khám phá các kỳ thi đang mở
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto thanh-cuon-dep">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Đề thi & Môn học</th>
                    <th className="px-4 py-3 text-center font-semibold">Lần thi</th>
                    <th className="px-4 py-3 text-center font-semibold">Điểm</th>
                    <th className="px-4 py-3 text-center font-semibold">Số câu đúng</th>
                    <th className="px-4 py-3 text-center font-semibold">Thời gian làm</th>
                    <th className="px-4 py-3 text-center font-semibold">Rời tab</th>
                    <th className="px-4 py-3 font-semibold">Thời điểm bắt đầu</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {danhSach.map((luot) => {
                    const dangLam = luot.trangThai === 'dang_lam';
                    return (
                      <tr
                        key={luot._id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {luot.deThi?.tieuDe || 'Đề thi đã xóa'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                              {luot.deThi?.maDe}
                            </span>{' '}
                            • {luot.deThi?.monHoc?.tenMon}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-semibold">
                          Lần {luot.lanThiThu}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {dangLam ? (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                              Đang làm
                            </span>
                          ) : (
                            <span
                              className={`inline-flex rounded-lg px-2.5 py-1 text-sm font-extrabold ${
                                luot.datYeuCau
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                              }`}
                            >
                              {luot.diemSo}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center font-medium">
                          {dangLam ? '—' : `${luot.soCauDung}/${luot.tongSoCau}`}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs">
                          {dangLam ? '—' : dinhDangThoiLuongGiay(luot.thoiGianLamThucTeGiay)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {luot.soLanRoiTab > 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {luot.soLanRoiTab}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">0</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                          {dinhDangNgayGioVN(luot.thoiDiemBatDau)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {dangLam ? (
                            <Link
                              to={`/lam-bai-thi/${luot._id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <Play className="h-3.5 w-3.5" />
                              Làm tiếp
                            </Link>
                          ) : (
                            <Link
                              to={`/ket-qua/${luot._id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Xem chi tiết
                            </Link>
                          )}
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
      </div>
      </section>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangLichSuThi (Student Exam History Page Component)
 * - Chức năng: Liệt kê toàn bộ lịch sử thi của thí sinh đang đăng nhập với phân trang server, cho phép vào làm tiếp lượt đang dở hoặc xem lại đáp án chi tiết các lượt đã nộp.
 * - Kiến thức áp dụng: Custom Hook (useGoiDuLieu), useState, useCallback, React Router Link tới Dynamic Routes, Server-side Pagination.
 */
