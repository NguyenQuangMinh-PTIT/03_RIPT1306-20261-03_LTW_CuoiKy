import { configureStore } from '@reduxjs/toolkit';
import boGiamSatBaiThiDangLam from './BaiThiDangLam_ReduxStore.js';

export const khoLuuTruRedux = configureStore({
  reducer: {
    baiThiDangLam: boGiamSatBaiThiDangLam,
  },
});
/*
 * [GHI CHÚ HÀM]: khoLuuTruRedux (Redux Toolkit configureStore)
 * - Chức năng: Khởi tạo Redux Store trung tâm cho ứng dụng, gắn reducer quản lý nghiệp vụ chính là trạng thái bài thi đang làm.
 * - Kiến thức áp dụng: Redux Toolkit configureStore, quản lý trạng thái nghiệp vụ phức tạp tách bạch với Context API.
 */
