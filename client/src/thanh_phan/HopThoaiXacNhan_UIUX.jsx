import { useEffect } from 'react';
import { X } from 'lucide-react';
import { NutBam } from './NutBam_UIUX.jsx';

export const HopThoaiXacNhan = ({
  dangMo,
  tieuDe,
  noiDung,
  nhanXacNhan = 'Xác nhận',
  nhanHuy = 'Hủy bỏ',
  bienTheXacNhan = 'chinh',
  dangXuLy = false,
  khiXacNhan,
  khiDong,
  children = null,
}) => {
  useEffect(() => {
    if (!dangMo) return undefined;
    const xuLyPhimEsc = (suKien) => {
      if (suKien.key === 'Escape' && !dangXuLy) {
        khiDong();
      }
    };
    window.addEventListener('keydown', xuLyPhimEsc);
    return () => {
      window.removeEventListener('keydown', xuLyPhimEsc);
    };
  }, [dangMo, dangXuLy, khiDong]);

  if (!dangMo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tieu-de-hop-thoai"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="tieu-de-hop-thoai"
            className="text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {tieuDe}
          </h2>
          <button
            type="button"
            disabled={dangXuLy}
            onClick={khiDong}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {noiDung && (
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {noiDung}
          </p>
        )}

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex items-center justify-end gap-3">
          <NutBam bienThe="vien" disabled={dangXuLy} khiNhan={khiDong}>
            {nhanHuy}
          </NutBam>
          <NutBam bienThe={bienTheXacNhan} dangXuLy={dangXuLy} khiNhan={khiXacNhan}>
            {nhanXacNhan}
          </NutBam>
        </div>
      </div>
    </div>
  );
};
