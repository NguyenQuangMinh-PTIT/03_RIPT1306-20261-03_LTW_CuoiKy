import { AlertCircle, CheckCircle2, AlertTriangle, X } from 'lucide-react';

const CAU_HINH_LOAI = {
  loi: {
    lop: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200',
    BieuTuong: AlertCircle,
  },
  canh_bao: {
    lop: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200',
    BieuTuong: AlertTriangle,
  },
  thanh_cong: {
    lop: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200',
    BieuTuong: CheckCircle2,
  },
};

export const ThongBaoLoi = ({ noiDung, loai = 'loi', khiDong = null, lopBoSung = '' }) => {
  if (!noiDung) return null;

  const { lop, BieuTuong } = CAU_HINH_LOAI[loai] || CAU_HINH_LOAI.loi;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${lop} ${lopBoSung}`}
    >
      <div className="flex items-start gap-2.5">
        <BieuTuong className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="font-medium leading-relaxed">{noiDung}</p>
      </div>
      {khiDong && (
        <button
          type="button"
          onClick={khiDong}
          aria-label="Đóng thông báo"
          className="rounded-md p-1 opacity-75 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
