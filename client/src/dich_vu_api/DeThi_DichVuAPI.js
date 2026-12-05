import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiLayDanhSachDeThi = async (thamSo = {}) => {
  return mayKhachAxios.get('/exams', { params: thamSo });
};

export const goiTraCuuDeThiTheoMa = async (maDe) => {
  return mayKhachAxios.get(`/exams/code/${encodeURIComponent(maDe.trim())}`);
};

export const goiLayChiTietDeThi = async (id) => {
  return mayKhachAxios.get(`/exams/${id}`);
};

export const goiTaoDeThi = async (duLieu) => {
  return mayKhachAxios.post('/exams', duLieu);
};

export const goiCapNhatDeThi = async (id, duLieu) => {
  return mayKhachAxios.put(`/exams/${id}`, duLieu);
};

export const goiXoaDeThi = async (id, xoaCaLuotThi = false) => {
  return mayKhachAxios.delete(`/exams/${id}`, {
    params: xoaCaLuotThi ? { xoaCaLuotThi: 'true' } : {},
  });
};
