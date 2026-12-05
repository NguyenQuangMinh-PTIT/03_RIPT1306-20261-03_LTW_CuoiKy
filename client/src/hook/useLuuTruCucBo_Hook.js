import { useState, useEffect, useCallback } from 'react';

export const useLuuTruCucBo = (khoaLuuTru, giaTriKhoiTao) => {
  const [giaTri, setGiaTri] = useState(() => {
    try {
      const chuoiDaLuu = window.localStorage.getItem(khoaLuuTru);
      if (chuoiDaLuu !== null) {
        return JSON.parse(chuoiDaLuu);
      }
    } catch {
    }
    return typeof giaTriKhoiTao === 'function' ? giaTriKhoiTao() : giaTriKhoiTao;
  });

  useEffect(() => {
    try {
      if (giaTri === undefined || giaTri === null) {
        window.localStorage.removeItem(khoaLuuTru);
      } else {
        window.localStorage.setItem(khoaLuuTru, JSON.stringify(giaTri));
      }
    } catch {
    }
  }, [khoaLuuTru, giaTri]);

  const xoaGiaTri = useCallback(() => {
    try {
      window.localStorage.removeItem(khoaLuuTru);
    } catch {
    }
    setGiaTri(typeof giaTriKhoiTao === 'function' ? giaTriKhoiTao() : giaTriKhoiTao);
  }, [khoaLuuTru, giaTriKhoiTao]);

  return [giaTri, setGiaTri, xoaGiaTri];
};
