import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiBatDauHoacTiepTucThi = async (duLieu) => {
  return mayKhachAxios.post('/attempts/start', duLieu);
};


export const goiLayChiTietLuotThi = async (luotThiId) => {
  return mayKhachAxios.get(`/attempts/${luotThiId}`);
};


export const goiLuuNhapBaiThi = async (luotThiId, danhSachCauTraLoi) => {
  return mayKhachAxios.patch(`/attempts/${luotThiId}/draft`, { danhSachCauTraLoi });
};


export const goiGhiNhanRoiTab = async (luotThiId, lyDo) => {
  return mayKhachAxios.post(`/attempts/${luotThiId}/tab-warning`, { lyDo });
};


export const goiNopBaiThi = async (luotThiId, { danhSachCauTraLoi, tuDongNop = false }) => {
  return mayKhachAxios.post(`/attempts/${luotThiId}/submit`, {
    danhSachCauTraLoi,
    tuDongNop,
  });
};


export const goiLayLichSuThiCaNhan = async (thamSo = {}) => {
  return mayKhachAxios.get('/attempts/my-history', { params: thamSo });
};
