import { useState, useEffect, useCallback } from 'react';

export const useLuuTruCucBo = (khoaLuuTru, giaTriKhoiTao) => {
  const [giaTri, setGiaTri] = useState(() => {
    try {
      const chuoiDaLuu = window.localStorage.getItem(khoaLuuTru);
      if (chuoiDaLuu !== null) {
        return JSON.parse(chuoiDaLuu);
      }
    } catch {
      // Bỏ qua nếu dữ liệu JSON trong localStorage bị hỏng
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
      // Bỏ qua lỗi khi trình duyệt chặn storage hoặc đầy dung lượng
    }
  }, [khoaLuuTru, giaTri]);

  const xoaGiaTri = useCallback(() => {
    try {
      window.localStorage.removeItem(khoaLuuTru);
    } catch {
      // Không làm gián đoạn luồng chạy
    }
    setGiaTri(typeof giaTriKhoiTao === 'function' ? giaTriKhoiTao() : giaTriKhoiTao);
  }, [khoaLuuTru, giaTriKhoiTao]);

  return [giaTri, setGiaTri, xoaGiaTri];
};
