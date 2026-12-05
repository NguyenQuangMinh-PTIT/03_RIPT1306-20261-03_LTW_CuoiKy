import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiLayDanhSachMonHoc = async (thamSo = {}) => {
  return mayKhachAxios.get('/subjects', { params: thamSo });
};

export const goiTaoMonHoc = async (duLieu) => {
  return mayKhachAxios.post('/subjects', duLieu);
};

export const goiCapNhatMonHoc = async (id, duLieu) => {
  return mayKhachAxios.put(`/subjects/${id}`, duLieu);
};

export const goiXoaMonHoc = async (id) => {
  return mayKhachAxios.delete(`/subjects/${id}`);
};
