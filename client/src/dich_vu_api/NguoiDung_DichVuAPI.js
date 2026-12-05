import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiLayDanhSachNguoiDung = async (thamSo = {}) => {
  return mayKhachAxios.get('/users', { params: thamSo });
};

export const goiTaoNguoiDung = async (duLieu) => {
  return mayKhachAxios.post('/users', duLieu);
};

export const goiCapNhatNguoiDung = async (id, duLieu) => {
  return mayKhachAxios.put(`/users/${id}`, duLieu);
};

export const goiChuyenTrangThaiKhoa = async (id, trangThai) => {
  return mayKhachAxios.patch(`/users/${id}/status`, { trangThai });
};

export const goiXoaNguoiDung = async (id) => {
  return mayKhachAxios.delete(`/users/${id}`);
};
