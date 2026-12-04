import { useState, useEffect, useCallback, useRef } from 'react';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';

export const useGoiDuLieu = (hamGoiAPI, danhSachPhuThuoc = [], { tuDongGoi = true } = {}) => {
  const [duLieu, setDuLieu] = useState(null);
  const [dangTai, setDangTai] = useState(tuDongGoi);
  const [loi, setLoi] = useState('');
  const phienGoiRef = useRef(0);
  const hamGoiRef = useRef(hamGoiAPI);

  useEffect(() => {
    hamGoiRef.current = hamGoiAPI;
  }, [hamGoiAPI]);

  const taiLai = useCallback(async () => {
    phienGoiRef.current += 1;
    const maPhienHienTai = phienGoiRef.current;

    setDangTai(true);
    setLoi('');
    try {
      const ketQua = await hamGoiRef.current();
      if (maPhienHienTai === phienGoiRef.current) {
        setDuLieu(ketQua);
      }
      return ketQua;
    } catch (loiGoi) {
      if (maPhienHienTai === phienGoiRef.current) {
        setLoi(layThongBaoLoiAPI(loiGoi));
      }
      return null;
    } finally {
      if (maPhienHienTai === phienGoiRef.current) {
        setDangTai(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!tuDongGoi) return undefined;
    taiLai();
    return () => {
      // Vô hiệu hóa kết quả trả về muộn khi component unmount hoặc phụ thuộc thay đổi
      phienGoiRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tuDongGoi, taiLai, ...danhSachPhuThuoc]);

  return { duLieu, setDuLieu, dangTai, loi, taiLai };
};
