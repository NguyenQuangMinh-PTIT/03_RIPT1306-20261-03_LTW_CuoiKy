import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const NutCuonLenDau = () => {
  const [hienThi, setHienThi] = useState(false);

  useEffect(() => {
    const xuLyCuonTrang = () => {
      setHienThi(window.scrollY > 280);
    };

    xuLyCuonTrang();
    window.addEventListener('scroll', xuLyCuonTrang, { passive: true });
    return () => {
      window.removeEventListener('scroll', xuLyCuonTrang);
    };
  }, []);

  if (!hienThi) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Cuộn lên đầu trang"
      title="Lên đầu trang"
      className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-[#d3e0e8] bg-white text-[#08345c] shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-[#004fad] hover:bg-[#004fad] hover:text-white active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};
