export const TheThongKe = ({ tieuDe, giaTri, moTaPhu = '', BieuTuong = null, mauNen = 'indigo' }) => {
  const banDoMau = {
    indigo: {
      vienTren: 'from-[#08345c] to-[#004fad]',
      bieuTuong: 'bg-sky-50 text-[#004fad] ring-sky-100 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-900/50',
    },
    emerald: {
      vienTren: 'from-emerald-500 to-teal-600',
      bieuTuong: 'bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-900/50',
    },
    amber: {
      vienTren: 'from-[#f7941d] to-[#f4c758]',
      bieuTuong: 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-900/50',
    },
    rose: {
      vienTren: 'from-rose-500 to-pink-600',
      bieuTuong: 'bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-900/50',
    },
    sky: {
      vienTren: 'from-[#2f88b8] to-cyan-500',
      bieuTuong: 'bg-cyan-50 text-[#2f88b8] ring-cyan-100 dark:bg-cyan-950/70 dark:text-cyan-300 dark:ring-cyan-900/50',
    },
  };

  const cauHinh = banDoMau[mauNen] || banDoMau.indigo;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#d6e2ec] bg-white p-5 shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${cauHinh.vienTren}`}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3 pt-1">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {tieuDe}
          </p>
          <p className="mt-2 text-2xl font-black text-[#08345c] dark:text-white">
            {giaTri}
          </p>
          {moTaPhu && (
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{moTaPhu}</p>
          )}
        </div>
        {BieuTuong && (
          <div
            className={`rounded-2xl p-3 ring-4 transition-transform duration-300 group-hover:scale-110 ${cauHinh.bieuTuong}`}
          >
            <BieuTuong className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </article>
  );
};
