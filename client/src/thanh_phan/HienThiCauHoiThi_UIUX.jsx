import { useDispatch, useSelector } from 'react-redux';
import { Flag, ChevronLeft, ChevronRight, CheckSquare, CircleDot } from 'lucide-react';
import {
  chonDapAnCauHoi,
  chuyenDanhDauXemLai,
  chuyenDenCauHoi,
} from '../kho_redux/BaiThiDangLam_ReduxStore.js';
import { layNhanDoKho } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from './NutBam_UIUX.jsx';

const CHU_CAI_DAP_AN = ['A', 'B', 'C', 'D', 'E', 'F'];

export const HienThiCauHoiThi = () => {
  const dispatch = useDispatch();
  const {
    danhSachCauHoi,
    chiSoCauHienTai,
    dapAnDaChonTheoCau,
    cauDanhDauXemLai,
  } = useSelector((state) => state.baiThiDangLam);

  const cauHoi = danhSachCauHoi[chiSoCauHienTai];
  if (!cauHoi) return null;

  const danhSachChon = dapAnDaChonTheoCau[cauHoi._id] || [];
  const dangXemLai = Boolean(cauDanhDauXemLai[cauHoi._id]);
  const laNhieuDapAn = cauHoi.loaiCauHoi === 'nhieu_dap_an';
  const { nhan: nhanDoKho, mau: mauDoKho } = layNhanDoKho(cauHoi.doKho);

  return (
    <section
      aria-label={`Câu hỏi số ${chiSoCauHienTai + 1}`}
      className="khoi-phan-vung sm:p-7"
    >
      {/* Thanh tiêu đề câu hỏi */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2ebf3] pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-[#08345c] to-[#004fad] px-3.5 py-1 text-xs font-extrabold text-white shadow-sm">
            Câu {chiSoCauHienTai + 1} / {danhSachCauHoi.length}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${mauDoKho}`}>
            {nhanDoKho}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#004fad] dark:bg-slate-800 dark:text-sky-300">
            {laNhieuDapAn ? (
              <>
                <CheckSquare className="h-3.5 w-3.5" />
                Chọn nhiều đáp án
              </>
            ) : (
              <>
                <CircleDot className="h-3.5 w-3.5" />
                Chọn 1 đáp án
              </>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => dispatch(chuyenDanhDauXemLai({ cauHoiId: cauHoi._id }))}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 ${
            dangXemLai
              ? 'border-amber-400 bg-amber-100 text-amber-900 shadow-sm dark:border-amber-600 dark:bg-amber-900/50 dark:text-amber-200'
              : 'border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50/50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Flag className={`h-3.5 w-3.5 ${dangXemLai ? 'fill-current' : ''}`} />
          {dangXemLai ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}
        </button>
      </div>

      {/* Nội dung câu hỏi */}
      <div className="mt-5 rounded-2xl bg-[#f8fbfe] p-4 dark:bg-slate-950/60">
        <p className="whitespace-pre-line text-base font-bold leading-relaxed text-[#08345c] dark:text-slate-100 sm:text-lg">
          {cauHoi.noiDung}
        </p>
      </div>

      {/* Danh sách phương án trả lời có hiệu ứng nổi khi di chuột */}
      <fieldset className="mt-6 space-y-3">
        <legend className="sr-only">Các phương án trả lời cho câu {chiSoCauHienTai + 1}</legend>
        {cauHoi.danhSachDapAn.map((dapAn, chiSoDapAn) => {
          const daChon = danhSachChon.includes(dapAn._id);
          const idInput = `cau_${cauHoi._id}_da_${dapAn._id}`;

          return (
            <label
              key={dapAn._id}
              htmlFor={idInput}
              className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                daChon
                  ? 'border-[#004fad] bg-sky-50/90 shadow-md ring-1 ring-[#004fad]/30 dark:border-sky-500 dark:bg-sky-950/40'
                  : 'border-[#d6e2ec] bg-white hover:border-[#2f88b8] hover:bg-[#f8fbfe] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600 dark:hover:bg-slate-800/70'
              }`}
            >
              <input
                id={idInput}
                type={laNhieuDapAn ? 'checkbox' : 'radio'}
                name={`cau_hoi_${cauHoi._id}`}
                checked={daChon}
                onChange={() =>
                  dispatch(
                    chonDapAnCauHoi({
                      cauHoiId: cauHoi._id,
                      dapAnId: dapAn._id,
                      loaiCauHoi: cauHoi.loaiCauHoi,
                    })
                  )
                }
                className="mt-1 h-4 w-4 accent-[#004fad]"
              />
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                  daChon
                    ? 'bg-[#004fad] text-white shadow-sm'
                    : 'bg-slate-100 text-[#08345c] dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {CHU_CAI_DAP_AN[chiSoDapAn] || chiSoDapAn + 1}
              </span>
              <span className="flex-1 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base">
                {dapAn.noiDung}
              </span>
            </label>
          );
        })}
      </fieldset>

      {/* Điều hướng câu trước / câu tiếp */}
      <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <NutBam
          bienThe="vien"
          disabled={chiSoCauHienTai <= 0}
          khiNhan={() => dispatch(chuyenDenCauHoi(chiSoCauHienTai - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
          Câu trước
        </NutBam>

        <NutBam
          bienThe="chinh"
          disabled={chiSoCauHienTai >= danhSachCauHoi.length - 1}
          khiNhan={() => dispatch(chuyenDenCauHoi(chiSoCauHienTai + 1))}
        >
          Câu tiếp theo
          <ChevronRight className="h-4 w-4" />
        </NutBam>
      </div>
    </section>
  );
};
/*
 * [GHI CHÚ HÀM]: HienThiCauHoiThi (Redux-Connected Question Display Component)
 * - Chức năng: Hiển thị câu hỏi hiện tại cùng các phương án đã trộn (tự động render radio cho câu 1 đáp án hoặc checkbox cho câu nhiều đáp án), nút đánh dấu xem lại và điều hướng Trước/Sau.
 * - Kiến thức áp dụng: Redux Toolkit (useSelector, useDispatch), HTML ngữ nghĩa (<section>, <fieldset>, <legend>, <label htmlFor>), Stable List Key (_id).
 */
