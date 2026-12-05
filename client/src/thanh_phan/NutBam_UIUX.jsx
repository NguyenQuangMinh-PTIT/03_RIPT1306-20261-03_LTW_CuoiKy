import { Loader2 } from 'lucide-react';

const CAC_BIEN_THE_NUT = {
  chinh:
    'bg-gradient-to-r from-[#08345c] to-[#004fad] text-white hover:from-[#062847] hover:to-[#003e8a] focus:ring-[#2f88b8] shadow-sm hover:-translate-y-0.5 hover:shadow-md',
  cam:
    'bg-gradient-to-r from-[#f7941d] to-[#f59e0b] text-white hover:from-[#e68310] hover:to-[#e08900] focus:ring-amber-400 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
  phu:
    'bg-slate-100 text-[#08345c] hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 focus:ring-slate-400',
  vien:
    'border border-[#c5d7e6] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#08345c] dark:text-slate-200 hover:border-[#004fad] hover:bg-sky-50/70 dark:hover:bg-slate-800 focus:ring-[#2f88b8] hover:-translate-y-0.5',
  nguy_hiem:
    'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-sm hover:-translate-y-0.5',
  thanh_cong:
    'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
};

const CAC_KICH_THUOC = {
  nho: 'px-3.5 py-1.5 text-xs',
  vua: 'px-4 py-2 text-sm',
  lon: 'px-6 py-2.5 text-sm sm:text-base',
};

export const NutBam = ({
  children,
  bienThe = 'chinh',
  kichThuoc = 'vua',
  dangXuLy = false,
  disabled = false,
  loai = 'button',
  vienThuoc = false,
  lopBoSung = '',
  khiNhan,
  ...thuocTinhKhac
}) => {
  const lopBienThe = CAC_BIEN_THE_NUT[bienThe] || CAC_BIEN_THE_NUT.chinh;
  const lopKichThuoc = CAC_KICH_THUOC[kichThuoc] || CAC_KICH_THUOC.vua;
  const lopBoTron = vienThuoc ? 'rounded-full' : 'rounded-xl';

  return (
    <button
      type={loai}
      disabled={disabled || dangXuLy}
      onClick={khiNhan}
      className={`inline-flex items-center justify-center gap-2 font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1 active:scale-[0.98] dark:focus:ring-offset-slate-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 ${lopBoTron} ${lopBienThe} ${lopKichThuoc} ${lopBoSung}`}
      {...thuocTinhKhac}
    >
      {dangXuLy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};
