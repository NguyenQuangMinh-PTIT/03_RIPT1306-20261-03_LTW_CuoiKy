import { createContext, useContext, useEffect, useCallback, useMemo } from 'react';
import { useLuuTruCucBo } from '../moc_tuy_chinh/useLuuTruCucBo_Hook.js';

const NguCanhGiaoDienSangToi = createContext(null);

export const NhaCungCapGiaoDienSangToi = ({ children }) => {
  const [cheDoToi, setCheDoToi] = useLuuTruCucBo('examhub_che_do_toi', false);

  useEffect(() => {
    const theHtml = document.documentElement;
    if (cheDoToi) {
      theHtml.classList.add('dark');
    } else {
      theHtml.classList.remove('dark');
    }
  }, [cheDoToi]);

  const chuyenDoiGiaoDien = useCallback(() => {
    setCheDoToi((giaTriCu) => !giaTriCu);
  }, [setCheDoToi]);

  const giaTriNguCanh = useMemo(
    () => ({
      cheDoToi: Boolean(cheDoToi),
      chuyenDoiGiaoDien,
    }),
    [cheDoToi, chuyenDoiGiaoDien]
  );

  return (
    <NguCanhGiaoDienSangToi.Provider value={giaTriNguCanh}>
      {children}
    </NguCanhGiaoDienSangToi.Provider>
  );
};
/*
 * [GHI CHÚ HÀM]: NhaCungCapGiaoDienSangToi (Context Provider)
 * - Chức năng: Quản lý chế độ Sáng/Tối (Light/Dark mode) toàn cục qua Context API, gắn lớp .dark lên thẻ <html> cho Tailwind CSS và lưu bền vững vào localStorage.
 * - Kiến thức áp dụng: React Context API (createContext/Provider), Custom Hook (useLuuTruCucBo), useEffect, useCallback, useMemo chống re-render thừa.
 */

export const useGiaoDienSangToi = () => {
  const nguCanh = useContext(NguCanhGiaoDienSangToi);
  if (!nguCanh) {
    throw new Error('useGiaoDienSangToi phải được gọi bên trong NhaCungCapGiaoDienSangToi');
  }
  return nguCanh;
};
/*
 * [GHI CHÚ HÀM]: useGiaoDienSangToi (Context Hook)
 * - Chức năng: Hook tiện ích truy cập nhanh trạng thái cheDoToi và hàm chuyenDoiGiaoDien ở mọi component.
 * - Kiến thức áp dụng: React useContext, kiểm tra ràng buộc phạm vi Provider.
 */
