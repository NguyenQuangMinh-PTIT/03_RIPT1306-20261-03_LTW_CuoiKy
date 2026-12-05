import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiLayTongQuanHeThong = async () => {
  return mayKhachAxios.get('/statistics/overview');
};

export const goiLayThongKeVaPhoDiem = async (deThiId) => {
  return mayKhachAxios.get(`/exams/${deThiId}/statistics`);
};

export const goiLayBangDiemDeThi = async (deThiId, thamSo = {}) => {
  return mayKhachAxios.get(`/exams/${deThiId}/leaderboard`, { params: thamSo });
};
