import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiDangKy = async (duLieu) => {
  return mayKhachAxios.post('/auth/register', duLieu);
};

export const goiDangNhap = async (duLieu) => {
  return mayKhachAxios.post('/auth/login', duLieu);
};

export const goiLayThongTinCaNhan = async () => {
  return mayKhachAxios.get('/auth/me');
};

export const goiCapNhatHoSo = async (duLieu) => {
  return mayKhachAxios.put('/auth/profile', duLieu);
};

export const goiDoiMatKhau = async (duLieu) => {
  return mayKhachAxios.put('/auth/change-password', duLieu);
};

export const goiYeuCauQuenMatKhau = async (duLieu) => {
  return mayKhachAxios.post('/auth/forgot-password', duLieu);
};

export const goiXacNhanDatLaiMatKhau = async (duLieu) => {
  return mayKhachAxios.post('/auth/reset-password', duLieu);
};
