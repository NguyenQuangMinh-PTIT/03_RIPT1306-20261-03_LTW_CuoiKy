import { Loader2 } from 'lucide-react';

export const TaiDuLieuCho = ({ thongDiep = 'Đang tải dữ liệu...', toanManHinh = false }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400 ${
        toanManHinh ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      <p className="text-sm font-medium">{thongDiep}</p>
    </div>
  );
};
