import { useEffect, useRef } from 'react';

export const useCanhBaoRoiTab = ({ dangKichHoat, khiPhatHienRoiTab }) => {
  const thamChieuHamXuLy = useRef(khiPhatHienRoiTab);
  const mocThoiGianGanNhatRef = useRef(0);

  useEffect(() => {
    thamChieuHamXuLy.current = khiPhatHienRoiTab;
  }, [khiPhatHienRoiTab]);

  useEffect(() => {
    if (!dangKichHoat) {
      return undefined;
    }

    const xuLyThayDoiHienThi = () => {
      if (document.hidden) {
        const hienTai = Date.now();
        // Chống ghi đúp sự kiện liên tiếp trong vòng 1.5 giây
        if (hienTai - mocThoiGianGanNhatRef.current > 1500) {
          mocThoiGianGanNhatRef.current = hienTai;
          thamChieuHamXuLy.current?.('Chuyển sang tab khác hoặc ẩn trình duyệt');
        }
      }
    };

    const xuLyRoiCuaSo = () => {
      const hienTai = Date.now();
      if (!document.hidden && hienTai - mocThoiGianGanNhatRef.current > 2500) {
        mocThoiGianGanNhatRef.current = hienTai;
        thamChieuHamXuLy.current?.('Chuyển tiêu điểm sang ứng dụng/cửa sổ khác');
      }
    };

    document.addEventListener('visibilitychange', xuLyThayDoiHienThi);
    window.addEventListener('blur', xuLyRoiCuaSo);

    return () => {
      document.removeEventListener('visibilitychange', xuLyThayDoiHienThi);
      window.removeEventListener('blur', xuLyRoiCuaSo);
    };
  }, [dangKichHoat]);
};
/*
 * [GHI CHÚ HÀM]: useCanhBaoRoiTab (Custom Hook)
 * - Chức năng: Theo dõi sự kiện thí sinh chuyển tab (visibilitychange) hoặc rời cửa sổ trình duyệt (blur) trong lúc thi và tự động gỡ bỏ listener khi nộp bài hoặc rời trang.
 * - Kiến thức áp dụng: Custom React Hook, Page Visibility API (document.hidden + visibilitychange), useRef giữ tham chiếu hàm mới nhất không gây đăng ký lại listener, useEffect cleanup (removeEventListener).
 */
