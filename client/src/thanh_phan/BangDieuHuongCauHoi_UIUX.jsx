import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Flag, Send } from 'lucide-react';
import { chuyenDenCauHoi } from '../kho_redux/BaiThiDangLam_ReduxStore.js';
import { NutBam } from './NutBam_UIUX.jsx';

export const BangDieuHuongCauHoi = ({ dangNopBai = false, khiYeuCauNopBai }) => {
  const dispatch = useDispatch();
  const {
    danhSachCauHoi,
    chiSoCauHienTai,
    dapAnDaChonTheoCau,
    cauDanhDauXemLai,
  } = useSelector((state) => state.baiThiDangLam);

  const thongKeTrangThai = useMemo(() => {
    let soDaLam = 0;
    let soXemLai = 0;

    danhSachCauHoi.forEach((cauHoi) => {
      const dapAn = dapAnDaChonTheoCau[cauHoi._id] || [];
      if (dapAn.length > 0) soDaLam += 1;
      if (cauDanhDauXemLai[cauHoi._id]) soXemLai += 1;
    });

    return {
      tongSo: danhSachCauHoi.length,
      soDaLam,
      soChuaLam: danhSachCauHoi.length - soDaLam,
      soXemLai,
    };
  }, [danhSachCauHoi, dapAnDaChonTheoCau, cauDanhDauXemLai]);

  return (
    <aside
      aria-label="Bảng điều hướng câu hỏi"
      className="khoi-phan-vung"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#08345c] dark:text-white">
          Bảng câu hỏi
        </h2>
        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-[#004fad] dark:bg-sky-950/60 dark:text-sky-300">
          {thongKeTrangThai.soDaLam}/{thongKeTrangThai.tongSo} đã làm
        </span>
      </div>

      {/* Thanh tiến độ hoàn thành */}
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{
            width: `${
              thongKeTrangThai.tongSo > 0
                ? (thongKeTrangThai.soDaLam / thongKeTrangThai.tongSo) * 100
                : 0
            }%`,
          }}
        />
      </div>

      {/* Lưới ô số câu hỏi */}
      <div className="mt-4 grid grid-cols-5 gap-2">
        {danhSachCauHoi.map((cauHoi, chiSo) => {
          const daLam = (dapAnDaChonTheoCau[cauHoi._id] || []).length > 0;
          const dangXemLai = Boolean(cauDanhDauXemLai[cauHoi._id]);
          const laCauHienTai = chiSo === chiSoCauHienTai;

          let lopMau =
            'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

          if (dangXemLai) {
            lopMau =
              'border-amber-400 bg-amber-100 text-amber-900 hover:bg-amber-200 dark:border-amber-600 dark:bg-amber-900/50 dark:text-amber-200';
          } else if (daLam) {
            lopMau =
              'border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600 dark:border-emerald-600 dark:bg-emerald-600';
          }

          return (
            <button
              key={cauHoi._id}
              type="button"
              onClick={() => dispatch(chuyenDenCauHoi(chiSo))}
              aria-label={`Chuyển đến câu ${chiSo + 1}${daLam ? ', đã làm' : ', chưa làm'}${
                dangXemLai ? ', đánh dấu xem lại' : ''
              }`}
              className={`relative flex h-10 items-center justify-center rounded-xl border text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${lopMau} ${
                laCauHienTai ? 'ring-2 ring-[#004fad] ring-offset-2 dark:ring-sky-400 dark:ring-offset-slate-900' : ''
              }`}
            >
              {chiSo + 1}
              {dangXemLai && (
                <Flag
                  className="absolute right-0.5 top-0.5 h-2.5 w-2.5 fill-amber-600 text-amber-700 dark:fill-amber-300 dark:text-amber-300"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Chú thích phân biệt màu sắc trạng thái */}
      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-3.5 w-3.5 rounded bg-emerald-500" />
          <span>Đã làm ({thongKeTrangThai.soDaLam})</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800" />
          <span>Chưa làm ({thongKeTrangThai.soChuaLam})</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-3.5 w-3.5 rounded border border-amber-400 bg-amber-200 dark:bg-amber-800" />
          <span>Xem lại ({thongKeTrangThai.soXemLai})</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-3.5 w-3.5 rounded ring-2 ring-indigo-600" />
          <span>Đang chọn</span>
        </div>
      </div>

      <NutBam
        bienThe="cam"
        vienThuoc
        lopBoSung="mt-5 w-full"
        dangXuLy={dangNopBai}
        khiNhan={khiYeuCauNopBai}
      >
        <Send className="h-4 w-4" />
        Nộp bài thi
      </NutBam>
    </aside>
  );
};
/*
 * [GHI CHÚ HÀM]: BangDieuHuongCauHoi (Redux-Connected Question Palette Component)
 * - Chức năng: Hiển thị lưới toàn bộ câu hỏi trong bài thi với màu sắc phân biệt rõ: đã làm (xanh lá), chưa làm (xám), đánh dấu xem lại (vàng có cờ) và câu hiện tại (viền xanh dương).
 * - Kiến thức áp dụng: Redux Toolkit (useSelector, useDispatch), React useMemo tính nhanh thống kê câu làm, Stable List Key (_id), HTML ngữ nghĩa (<aside>).
 */
