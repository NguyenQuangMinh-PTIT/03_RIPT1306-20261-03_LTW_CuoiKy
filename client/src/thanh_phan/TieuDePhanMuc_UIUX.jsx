import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const TieuDePhanMuc = ({
  tieuDe,
  moTa = '',
  duongDanXemThem = '',
  nhanXemThem = 'Xem thêm',
  bienThe = 'xanh',
  hanhDongPhai = null,
}) => {
  if (bienThe === 'vang') {
    return (
      <div className="mb-5 text-center">
        <div className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#f4c758] via-[#f8bf2c] to-[#f4c758] px-6 py-3.5 shadow-sm dark:from-amber-500/90 dark:via-amber-400/90 dark:to-amber-500/90">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#08345c] sm:text-lg">
            {tieuDe}
          </h2>
        </div>
        {moTa && (
          <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
            {moTa}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mb-5 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="hidden shrink-0 items-center gap-1 sm:flex" aria-hidden="true">
            <span className="h-6 w-1.5 -skew-x-12 rounded-sm bg-[#2f88b8]" />
            <span className="h-6 w-1.5 -skew-x-12 rounded-sm bg-[#004fad]" />
            <span className="h-6 w-1.5 -skew-x-12 rounded-sm bg-[#f7941d]" />
          </div>

          <h2 className="inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-[#08345c] to-[#004fad] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm sm:text-sm">
            {tieuDe}
          </h2>

          <div
            className="hidden h-[2px] flex-1 rounded-full bg-[#d3e0e8] dark:bg-slate-800 md:block"
            aria-hidden="true"
          />
        </div>

        {hanhDongPhai}

        {duongDanXemThem && (
          <Link
            to={duongDanXemThem}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#004fad]/30 bg-white px-4 py-1.5 text-xs font-bold text-[#004fad] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004fad] hover:bg-[#004fad] hover:text-white dark:border-sky-500/40 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white"
          >
            {nhanXemThem}
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {moTa && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:pl-9">
          {moTa}
        </p>
      )}
    </div>
  );
};
