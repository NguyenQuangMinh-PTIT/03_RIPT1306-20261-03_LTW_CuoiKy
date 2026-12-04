import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  KHOA_TOKEN_LUU_TRU,
  KHOA_NGUOI_DUNG_LUU_TRU,
} from '../dich_vu_api/MayKhachAxios_API.js';
import {
  goiDangNhap,
  goiDangKy,
  goiLayThongTinCaNhan,
} from '../dich_vu_api/XacThuc_DichVuAPI.js';

const NguCanhXacThuc = createContext(null);

const docNguoiDungTuBoNho = () => {
  try {
    const chuoi = window.localStorage.getItem(KHOA_NGUOI_DUNG_LUU_TRU);
    return chuoi ? JSON.parse(chuoi) : null;
  } catch {
    return null;
  }
};
/*
 * [GHI CHÚ HÀM]: docNguoiDungTuBoNho
 * - Chức năng: Khôi phục nhanh đối tượng thông tin người dùng từ localStorage khi tải lại trang để tránh nháy giao diện đăng nhập.
 * - Kiến thức áp dụng: Web Storage API (localStorage), JSON.parse bọc try/catch an toàn.
 */

export const NhaCungCapXacThuc = ({ children }) => {
  const [nguoiDung, setNguoiDung] = useState(docNguoiDungTuBoNho);
  const [maToken, setMaToken] = useState(
    () => window.localStorage.getItem(KHOA_TOKEN_LUU_TRU) || ''
  );
  const [dangKhoiTaoPhien, setDangKhoiTaoPhien] = useState(
    () => Boolean(window.localStorage.getItem(KHOA_TOKEN_LUU_TRU))
  );

  const luuPhienDangNhap = useCallback((tokenMoi, thongTinNguoiDung) => {
    window.localStorage.setItem(KHOA_TOKEN_LUU_TRU, tokenMoi);
    window.localStorage.setItem(KHOA_NGUOI_DUNG_LUU_TRU, JSON.stringify(thongTinNguoiDung));
    setMaToken(tokenMoi);
    setNguoiDung(thongTinNguoiDung);
  }, []);

  const dangXuat = useCallback(() => {
    window.localStorage.removeItem(KHOA_TOKEN_LUU_TRU);
    window.localStorage.removeItem(KHOA_NGUOI_DUNG_LUU_TRU);
    setMaToken('');
    setNguoiDung(null);
  }, []);

  // Xác minh lại JWT với server khi tải ứng dụng và lắng nghe sự kiện hết phiên từ Axios Interceptor
  useEffect(() => {
    let conHieuLuc = true;

    const xacMinhPhien = async () => {
      const tokenHienTai = window.localStorage.getItem(KHOA_TOKEN_LUU_TRU);
      if (!tokenHienTai) {
        if (conHieuLuc) setDangKhoiTaoPhien(false);
        return;
      }

      try {
        const phanHoi = await goiLayThongTinCaNhan();
        if (conHieuLuc && phanHoi?.duLieu) {
          window.localStorage.setItem(KHOA_NGUOI_DUNG_LUU_TRU, JSON.stringify(phanHoi.duLieu));
          setNguoiDung(phanHoi.duLieu);
        }
      } catch {
        if (conHieuLuc) {
          dangXuat();
        }
      } finally {
        if (conHieuLuc) setDangKhoiTaoPhien(false);
      }
    };

    const xuLyHetPhien = () => {
      dangXuat();
    };

    xacMinhPhien();
    window.addEventListener('examhub:het-phien-dang-nhap', xuLyHetPhien);

    return () => {
      conHieuLuc = false;
      window.removeEventListener('examhub:het-phien-dang-nhap', xuLyHetPhien);
    };
  }, [dangXuat]);

  const dangNhap = useCallback(
    async (duLieuDangNhap) => {
      const phanHoi = await goiDangNhap(duLieuDangNhap);
      const { maToken: tokenNhan, nguoiDung: thongTin } = phanHoi.duLieu;
      luuPhienDangNhap(tokenNhan, thongTin);
      return thongTin;
    },
    [luuPhienDangNhap]
  );

  const dangKy = useCallback(
    async (duLieuDangKy) => {
      const phanHoi = await goiDangKy(duLieuDangKy);
      const { maToken: tokenNhan, nguoiDung: thongTin } = phanHoi.duLieu;
      luuPhienDangNhap(tokenNhan, thongTin);
      return thongTin;
    },
    [luuPhienDangNhap]
  );

  const capNhatNguoiDungCucBo = useCallback((thongTinMoi) => {
    window.localStorage.setItem(KHOA_NGUOI_DUNG_LUU_TRU, JSON.stringify(thongTinMoi));
    setNguoiDung(thongTinMoi);
  }, []);

  const giaTriNguCanh = useMemo(
    () => ({
      nguoiDung,
      maToken,
      daDangNhap: Boolean(nguoiDung && maToken),
      dangKhoiTaoPhien,
      dangNhap,
      dangKy,
      dangXuat,
      capNhatNguoiDungCucBo,
    }),
    [
      nguoiDung,
      maToken,
      dangKhoiTaoPhien,
      dangNhap,
      dangKy,
      dangXuat,
      capNhatNguoiDungCucBo,
    ]
  );

  return (
    <NguCanhXacThuc.Provider value={giaTriNguCanh}>
      {children}
    </NguCanhXacThuc.Provider>
  );
};
/*
 * [GHI CHÚ HÀM]: NhaCungCapXacThuc (Context Provider)
 * - Chức năng: Quản lý trạng thái đăng nhập, JWT token và thông tin người dùng hiện tại dùng chung toàn cục; tự động xác minh token với /api/auth/me và lắng nghe sự kiện hết hạn phiên.
 * - Kiến thức áp dụng: React Context API, useState, useEffect có cleanup (removeEventListener + cờ unmount), useCallback, useMemo, Async/Await.
 */

export const useXacThuc = () => {
  const nguCanh = useContext(NguCanhXacThuc);
  if (!nguCanh) {
    throw new Error('useXacThuc phải được dùng bên trong NhaCungCapXacThuc');
  }
  return nguCanh;
};
/*
 * [GHI CHÚ HÀM]: useXacThuc (Context Hook)
 * - Chức năng: Hook truy cập trạng thái xác thực và các hàm dangNhap, dangKy, dangXuat ở mọi trang/component.
 * - Kiến thức áp dụng: React useContext, kiểm tra an toàn Provider.
 */
