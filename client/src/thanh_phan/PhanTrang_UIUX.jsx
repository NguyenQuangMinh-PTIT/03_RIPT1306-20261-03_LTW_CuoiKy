import { ChevronLeft, ChevronRight } from 'lucide-react';

export const PhanTrang = ({ trangHienTai, tongSoTrang, tongBanGhi = 0, khiChuyenTrang }) => {
  if (!tongSoTrang || tongSoTrang <= 1) {
    return tongBanGhi > 0 ? (
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Hiển thị tất cả <span className="font-semibold">{tongBanGhi}</span> bản ghi
      </p>
    ) : null;
  }

  const taoDanhSachSoTrang = () => {
    const danhSach = [];
    const batDau = Math.max(1, trangHienTai - 2);
    const ketThuc = Math.min(tongSoTrang, trangHienTai + 2);
    for (let trang = batDau; trang <= ketThuc; trang += 1) {
      danhSach.push(trang);
    }
    return danhSach;
  };

  const cacTrang = taoDanhSachSoTrang();

  return (
    <nav
      aria-label="Phân trang danh sách"
      className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row"
    >
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Trang <span className="font-semibold text-slate-800 dark:text-slate-200">{trangHienTai}</span> /{' '}
        <span className="font-semibold text-slate-800 dark:text-slate-200">{tongSoTrang}</span>
        {tongBanGhi > 0 && ` (${tongBanGhi} bản ghi)`}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={trangHienTai <= 1}
          onClick={() => khiChuyenTrang(trangHienTai - 1)}
          aria-label="Trang trước"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
          Trước
        </button>

        {cacTrang.map((soTrang) => (
          <button
            key={soTrang}
            type="button"
            onClick={() => khiChuyenTrang(soTrang)}
            aria-current={soTrang === trangHienTai ? 'page' : undefined}
            className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              soTrang === trangHienTai
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {soTrang}
          </button>
        ))}

        <button
          type="button"
          disabled={trangHienTai >= tongSoTrang}
          onClick={() => khiChuyenTrang(trangHienTai + 1)}
          aria-label="Trang sau"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Sau
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
};
