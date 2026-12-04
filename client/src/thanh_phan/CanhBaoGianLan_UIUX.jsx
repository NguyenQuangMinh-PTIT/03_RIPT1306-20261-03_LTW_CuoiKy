import { ShieldAlert, X } from 'lucide-react';
import { NutBam } from './NutBam_UIUX.jsx';

export const CanhBaoGianLan = ({
  soLanRoiTab = 0,
  hienThiHopThoai = false,
  khiDongHopThoai,
}) => {
  return (
    <>
      {soLanRoiTab > 0 && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Cảnh báo giám sát: Hệ thống đã ghi nhận <strong>{soLanRoiTab}</strong> lần rời khỏi màn hình thi.
          </span>
        </div>
      )}

      {hienThiHopThoai && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="canh-bao-roi-tab-tieu-de"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-white p-6 shadow-2xl dark:border-amber-600 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <h2
                    id="canh-bao-roi-tab-tieu-de"
                    className="text-base font-extrabold text-slate-900 dark:text-white"
                  >
                    Phát hiện rời khỏi tab làm bài!
                  </h2>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Số lần vi phạm ghi nhận: {soLanRoiTab} lần
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={khiDongHopThoai}
                aria-label="Đóng cảnh báo"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Hệ thống đã ghi nhận hành động chuyển tab hoặc thu nhỏ trình duyệt vào lịch sử bài thi.
              Giảng viên sẽ nhìn thấy số lần rời tab trong bảng điểm. Vui lòng tập trung hoàn thành bài thi!
            </p>

            <div className="mt-6 flex justify-end">
              <NutBam bienThe="chinh" khiNhan={khiDongHopThoai}>
                Tôi đã hiểu, tiếp tục làm bài
              </NutBam>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
/*
 * [GHI CHÚ HÀM]: CanhBaoGianLan (Anti-Cheat Tab-Switch Alert Component)
 * - Chức năng: Hiển thị thanh trạng thái và hộp thoại cảnh báo ngay khi thí sinh rời khỏi tab làm bài (kết hợp cùng custom hook useCanhBaoRoiTab).
 * - Kiến thức áp dụng: React Fragment (<>...</>), Accessibility (role="alertdialog", aria-modal), Props Destructuring.
 */
