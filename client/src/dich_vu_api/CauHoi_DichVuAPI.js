import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiLayDanhSachCauHoi = async (thamSo = {}) => {
  return mayKhachAxios.get('/questions', { params: thamSo });
};

export const goiThongKeDoKhoTheoMon = async (monHocId) => {
  return mayKhachAxios.get(`/questions/summary/${monHocId}`);
};

export const goiTaoCauHoi = async (duLieu) => {
  return mayKhachAxios.post('/questions', duLieu);
};

export const goiCapNhatCauHoi = async (id, duLieu) => {
  return mayKhachAxios.put(`/questions/${id}`, duLieu);
};

export const goiXoaCauHoi = async (id) => {
  return mayKhachAxios.delete(`/questions/${id}`);
};

export const goiNhapCauHoiExcel = async (monHocId, tepTin) => {
  const bieuMauDuLieu = new FormData();
  bieuMauDuLieu.append('monHoc', monHocId);
  bieuMauDuLieu.append('tepCauHoi', tepTin);

  return mayKhachAxios.post('/questions/import', bieuMauDuLieu, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const goiTaiTepMauExcel = async () => {
  const duLieuBlob = await mayKhachAxios.get('/questions/template', {
    responseType: 'blob',
  });
  const duongDanTam = window.URL.createObjectURL(new Blob([duLieuBlob]));
  const theTaiXuong = document.createElement('a');
  theTaiXuong.href = duongDanTam;
  theTaiXuong.setAttribute('download', 'Mau_Nhap_Cau_Hoi_Trac_Nghiem.xlsx');
  document.body.appendChild(theTaiXuong);
  theTaiXuong.click();
  theTaiXuong.remove();
  window.URL.revokeObjectURL(duongDanTam);
};
