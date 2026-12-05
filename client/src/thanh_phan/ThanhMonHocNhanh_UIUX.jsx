import { useRef } from 'react';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

export const ThanhMonHocNhanh = ({
  danhSachMonHoc = [],
  monHocDangChon = '',
  khiChonMonHoc,
}) => {
  const thanhCuonRef = useRef(null);

  const cuonNgang = (khoangCach) => {
    thanhCuonRef.current?.scrollBy({ left: khoangCach, behavior: 'smooth' });
  };

  return (
    <div
      aria-label="Chọn nhanh môn học"
      className="sticky top-[68px] z-30 -mx-4 mb-6 border-b border-[#d3e0e8] bg-[#f1f4f8]/95 px-4 py-2.5 shadow-[0_2px_8px_rgba(8,52,92,0.06)] backdrop-blur dark:border-slate-800 dark:bg-[#09111f]/95 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2">
        <button
          type="button"
          onClick={() => cuonNgang(-220)}
          aria-label="Cuộn danh sách môn sang trái"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[#08345c] shadow-sm transition hover:-translate-y-0.5 hover:border-[#004fad] hover:text-[#004fad] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={thanhCuonRef}
          className="flex flex-1 items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => khiChonMonHoc('')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 ${
              monHocDangChon === ''
                ? 'border-[#004fad] bg-[#004fad] text-white shadow-md'
                : 'border-slate-200 bg-white text-[#08345c] hover:border-[#2f88b8] hover:text-[#004fad] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Tất cả môn học
          </button>

          {danhSachMonHoc.map((mon) => {
            const dangChon = monHocDangChon === mon._id;
            return (
              <button
                key={mon._id}
                type="button"
                onClick={() => khiChonMonHoc(mon._id)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                  dangChon
                    ? 'border-[#004fad] bg-[#004fad] text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#2f88b8] hover:text-[#004fad] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-400'
                }`}
              >
                {mon.tenMon}
                {mon.soDeThi > 0 && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      dangChon
                        ? 'bg-white/20 text-white'
                        : 'bg-sky-50 text-[#004fad] dark:bg-slate-800 dark:text-sky-300'
                    }`}
                  >
                    {mon.soDeThi}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => cuonNgang(220)}
          aria-label="Cuộn danh sách môn sang phải"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[#08345c] shadow-sm transition hover:-translate-y-0.5 hover:border-[#004fad] hover:text-[#004fad] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
