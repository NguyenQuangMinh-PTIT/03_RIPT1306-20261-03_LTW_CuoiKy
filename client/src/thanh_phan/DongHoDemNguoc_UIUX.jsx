import { useState, useEffect, useRef } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { dinhDangThoiLuongGiay } from '../tien_ich/DinhDangDuLieu_Logic.js';

export const DongHoDemNguoc = ({
  thoiDiemHetHan,
  chenhLechThoiGianMs = 0,
  daTamDung = false,
  khiHetGio,
}) => {
  const tinhSoGiayConLai = () => {
    if (!thoiDiemHetHan) return 0;
    const thoiGianMayChuUocLuong = Date.now() + chenhLechThoiGianMs;
    const hieuMs = new Date(thoiDiemHetHan).getTime() - thoiGianMayChuUocLuong;
    return Math.max(0, Math.ceil(hieuMs / 1000));
  };

  const [soGiayConLai, setSoGiayConLai] = useState(tinhSoGiayConLai);
  const daGoiHetGioRef = useRef(false);
  const hamHetGioRef = useRef(khiHetGio);

  useEffect(() => {
    hamHetGioRef.current = khiHetGio;
  }, [khiHetGio]);

  useEffect(() => {
    daGoiHetGioRef.current = false;
    setSoGiayConLai(tinhSoGiayConLai());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thoiDiemHetHan, chenhLechThoiGianMs]);

  useEffect(() => {
    if (!thoiDiemHetHan || daTamDung) return undefined;

    const capNhatDongHo = () => {
      const thoiGianMayChuUocLuong = Date.now() + chenhLechThoiGianMs;
      const conLai = Math.max(
        0,
        Math.ceil((new Date(thoiDiemHetHan).getTime() - thoiGianMayChuUocLuong) / 1000)
      );
      setSoGiayConLai(conLai);

      if (conLai <= 0 && !daGoiHetGioRef.current) {
        daGoiHetGioRef.current = true;
        hamHetGioRef.current?.();
      }
    };

    capNhatDongHo();
    const maBoDem = window.setInterval(capNhatDongHo, 1000);

    return () => {
      window.clearInterval(maBoDem);
    };
  }, [thoiDiemHetHan, chenhLechThoiGianMs, daTamDung]);

  const sapHetGio = soGiayConLai <= 120;
  const ratKhanCap = soGiayConLai <= 30;

  return (
    <div
      role="timer"
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-base font-extrabold transition-colors sm:text-lg ${
        ratKhanCap
          ? 'animate-pulse border-rose-500 bg-rose-600 text-white shadow-md'
          : sapHetGio
            ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
            : 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
      }`}
    >
      {sapHetGio ? (
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
      )}
      <span>{dinhDangThoiLuongGiay(soGiayConLai)}</span>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: DongHoDemNguoc (Server-Synced Countdown Timer Component)
 * - Chức năng: Tính ngược thời gian làm bài dựa trên mốc thoiDiemHetHan và độ lệch đồng hồ server (F5 không bao giờ reset giờ); đổi màu cảnh báo dưới 2 phút và tự động gọi nộp bài đúng 1 lần khi chạm 00:00.
 * - Kiến thức áp dụng: React useState, useEffect với cleanup function (clearInterval), useRef chống gọi trùng auto-submit, đồng bộ đồng hồ phía server.
 */
