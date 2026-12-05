import { createContext, useContext, useEffect, useCallback, useMemo } from 'react';
import { useLuuTruCucBo } from '../hook/useLuuTruCucBo_Hook.js';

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

export const useGiaoDienSangToi = () => {
  const nguCanh = useContext(NguCanhGiaoDienSangToi);
  if (!nguCanh) {
    throw new Error('useGiaoDienSangToi phải được gọi bên trong NhaCungCapGiaoDienSangToi');
  }
  return nguCanh;
};
