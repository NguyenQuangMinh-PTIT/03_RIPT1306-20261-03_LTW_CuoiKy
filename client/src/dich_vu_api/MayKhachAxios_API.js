import axios from 'axios';

export const KHOA_TOKEN_LUU_TRU = 'examhub_jwt_token';
export const KHOA_NGUOI_DUNG_LUU_TRU = 'examhub_nguoi_dung';

const diaChiGocAPI =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const mayKhachAxios = axios.create({
  baseURL: diaChiGocAPI,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

mayKhachAxios.interceptors.request.use(
  (cauHinh) => {
    const maToken = window.localStorage.getItem(KHOA_TOKEN_LUU_TRU);
    if (maToken) {
      return {
        ...cauHinh,
        headers: {
          ...cauHinh.headers,
          Authorization: `Bearer ${maToken}`,
        },
      };
    }
    return cauHinh;
  },
  (loi) => Promise.reject(loi)
);

mayKhachAxios.interceptors.response.use(
  (phanHoi) => phanHoi.data,
  (loi) => {
    const maTrangThai = loi?.response?.status;
    const maLoi = loi?.response?.data?.maLoi;

    if (
      maTrangThai === 401 &&
      ['TOKEN_HET_HAN', 'TOKEN_KHONG_HOP_LE', 'TAI_KHOAN_KHONG_TON_TAI'].includes(maLoi)
    ) {
      window.localStorage.removeItem(KHOA_TOKEN_LUU_TRU);
      window.localStorage.removeItem(KHOA_NGUOI_DUNG_LUU_TRU);
      window.dispatchEvent(new CustomEvent('examhub:het-phien-dang-nhap'));
    }

    return Promise.reject(loi);
  }
);
