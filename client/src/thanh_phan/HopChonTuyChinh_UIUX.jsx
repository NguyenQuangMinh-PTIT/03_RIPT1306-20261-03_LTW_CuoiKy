import { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export const HopChonTuyChinh = ({
  id,
  nhan = '',
  ariaNhan = 'Chọn một mục',
  giaTri = '',
  khiThayDoi,
  danhSachChon = [],
  goiY = 'Chọn một tùy chọn...',
  loi = '',
  batBuoc = false,
  disabled = false,
  lopBoSung = '',
}) => {
  const [dangMo, setDangMo] = useState(false);
  const [moLenTren, setMoLenTren] = useState(false);
  const [chiSoDiChuyen, setChiSoDiChuyen] = useState(-1);

  const khungBaoRef = useRef(null);
  const nutBamRef = useRef(null);

  const mucDangChon = useMemo(
    () => danhSachChon.find((muc) => String(muc.giaTri) === String(giaTri)) || null,
    [danhSachChon, giaTri]
  );

  useEffect(() => {
    if (!dangMo) return undefined;

    const xuLyBamBenNgoai = (suKien) => {
      if (khungBaoRef.current && !khungBaoRef.current.contains(suKien.target)) {
        setDangMo(false);
      }
    };

    const xuLyPhimTat = (suKien) => {
      if (suKien.key === 'Escape') {
        setDangMo(false);
        nutBamRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', xuLyBamBenNgoai);
    document.addEventListener('keydown', xuLyPhimTat);
    return () => {
      document.removeEventListener('mousedown', xuLyBamBenNgoai);
      document.removeEventListener('keydown', xuLyPhimTat);
    };
  }, [dangMo]);

  const moHoacDongMenu = () => {
    if (disabled) return;
    if (!dangMo && nutBamRef.current) {
      const viTri = nutBamRef.current.getBoundingClientRect();
      const khoangTrongDuoi = window.innerHeight - viTri.bottom;
      const khoangTrongTren = viTri.top;
      setMoLenTren(khoangTrongDuoi < 250 && khoangTrongTren > khoangTrongDuoi);

      const viTriHienTai = danhSachChon.findIndex(
        (muc) => String(muc.giaTri) === String(giaTri)
      );
      setChiSoDiChuyen(viTriHienTai >= 0 ? viTriHienTai : 0);
    }
    setDangMo((cu) => !cu);
  };

  const chonMuc = (giaTriMoi) => {
    khiThayDoi?.(giaTriMoi);
    setDangMo(false);
    nutBamRef.current?.focus();
  };

  const xuLyBanPhim = (suKien) => {
    if (disabled) return;

    if (suKien.key === 'ArrowDown') {
      suKien.preventDefault();
      if (!dangMo) {
        moHoacDongMenu();
        return;
      }
      setChiSoDiChuyen((cu) =>
        danhSachChon.length > 0 ? (cu + 1) % danhSachChon.length : 0
      );
    } else if (suKien.key === 'ArrowUp') {
      suKien.preventDefault();
      if (!dangMo) {
        moHoacDongMenu();
        return;
      }
      setChiSoDiChuyen((cu) =>
        danhSachChon.length > 0
          ? (cu - 1 + danhSachChon.length) % danhSachChon.length
          : 0
      );
    } else if (suKien.key === 'Enter' || suKien.key === ' ') {
      if (dangMo && chiSoDiChuyen >= 0 && danhSachChon[chiSoDiChuyen]) {
        suKien.preventDefault();
        chonMuc(danhSachChon[chiSoDiChuyen].giaTri);
      }
    }
  };

  return (
    <div ref={khungBaoRef} className={`relative space-y-1.5 ${lopBoSung}`}>
      {nhan && (
        <label
          id={id ? `${id}-label` : undefined}
          htmlFor={id}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {nhan}
          {batBuoc && (
            <span className="ml-1 text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <button
        ref={nutBamRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={dangMo}
        aria-label={!nhan ? ariaNhan : undefined}
        aria-labelledby={nhan && id ? `${id}-label` : undefined}
        aria-invalid={Boolean(loi)}
        onClick={moHoacDongMenu}
        onKeyDown={xuLyBanPhim}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition-all duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${
          loi
            ? 'border-rose-500 bg-white text-slate-900 ring-rose-200 dark:bg-slate-950 dark:text-slate-100'
            : dangMo
              ? 'border-[#004fad] bg-white text-[#08345c] ring-2 ring-sky-200 dark:border-sky-400 dark:bg-slate-950 dark:text-white dark:ring-sky-900/60'
              : 'border-slate-300 bg-white text-slate-800 hover:border-[#2f88b8] hover:shadow-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-sky-500/70'
        }`}
      >
        <span className={`truncate ${mucDangChon ? '' : 'text-slate-400'}`}>
          {mucDangChon ? mucDangChon.nhan : goiY}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            dangMo ? 'rotate-180 text-[#004fad] dark:text-sky-400' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {dangMo && (
        <ul
          role="listbox"
          aria-label={nhan || ariaNhan}
          className={`hieu-ung-mo-menu absolute left-0 right-0 z-50 max-h-64 overflow-y-auto rounded-2xl border border-[#d6e2ec] bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(8,52,92,0.28)] thanh-cuon-dep dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_22px_46px_-10px_rgba(0,0,0,0.8)] ${
            moLenTren ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {danhSachChon.length === 0 ? (
            <li className="px-3 py-2.5 text-center text-xs text-slate-400">
              Không có tùy chọn nào
            </li>
          ) : (
            danhSachChon.map((muc, chiSo) => {
              const dangChon = String(muc.giaTri) === String(giaTri);
              const dangTieuDiem = chiSo === chiSoDiChuyen;
              return (
                <li
                  key={String(muc.giaTri)}
                  role="option"
                  aria-selected={dangChon}
                  onMouseEnter={() => setChiSoDiChuyen(chiSo)}
                  onClick={() => chonMuc(muc.giaTri)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-all duration-150 ${
                    dangChon
                      ? 'bg-[#004fad]/10 font-bold text-[#004fad] dark:bg-sky-500/20 dark:text-sky-300'
                      : dangTieuDiem
                        ? 'translate-x-0.5 bg-[#f0f7fd] font-medium text-[#08345c] dark:bg-slate-800 dark:text-white'
                        : 'text-slate-700 hover:translate-x-0.5 hover:bg-[#f0f7fd] dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{muc.nhan}</span>
                  {dangChon && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#004fad] dark:text-sky-400"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}

      {loi && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {loi}
        </p>
      )}
    </div>
  );
};
