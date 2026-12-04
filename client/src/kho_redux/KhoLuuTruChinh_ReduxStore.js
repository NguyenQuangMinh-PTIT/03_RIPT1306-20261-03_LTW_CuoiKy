import { configureStore } from '@reduxjs/toolkit';
import boGiamSatBaiThiDangLam from './BaiThiDangLam_ReduxStore.js';

export const khoLuuTruRedux = configureStore({
  reducer: {
    baiThiDangLam: boGiamSatBaiThiDangLam,
  },
});
