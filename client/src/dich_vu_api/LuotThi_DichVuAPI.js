import { mayKhachAxios } from './MayKhachAxios_API.js';

export const goiBatDauHoacTiepTucThi = async (duLieu) => {
  return mayKhachAxios.post('/attempts/start', duLieu);
};
/*
 * [GHI CHÚ HÀM]: goiBatDauHoacTiepTucThi
 * - Chức năng: Gọi POST /api/attempts/start bằng deThiId hoặc maDe để bắt đầu lượt thi mới hoặc khôi phục lượt đang làm dở.
 * - Kiến thức áp dụng: ES6 Async/Await, Axios POST.
 */

export const goiLayChiTietLuotThi = async (luotThiId) => {
  return mayKhachAxios.get(`/attempts/${luotThiId}`);
};
/*
 * [GHI CHÚ HÀM]: goiLayChiTietLuotThi
 * - Chức năng: Gọi GET /api/attempts/:id — dùng để khôi phục bài thi khi F5 (ẩn đáp án) hoặc xem chi tiết kết quả và giải thích sau khi nộp.
 * - Kiến thức áp dụng: ES6 Template String, Async/Await, Axios GET.
 */

export const goiLuuNhapBaiThi = async (luotThiId, danhSachCauTraLoi) => {
  return mayKhachAxios.patch(`/attempts/${luotThiId}/draft`, { danhSachCauTraLoi });
};
/*
 * [GHI CHÚ HÀM]: goiLuuNhapBaiThi
 * - Chức năng: Gọi PATCH /api/attempts/:id/draft đồng bộ câu đã chọn và cờ đánh dấu xem lại lên máy chủ.
 * - Kiến thức áp dụng: HTTP PATCH, ES6 Async/Await.
 */

export const goiGhiNhanRoiTab = async (luotThiId, lyDo) => {
  return mayKhachAxios.post(`/attempts/${luotThiId}/tab-warning`, { lyDo });
};
/*
 * [GHI CHÚ HÀM]: goiGhiNhanRoiTab
 * - Chức năng: Gọi POST /api/attempts/:id/tab-warning báo cáo về server mỗi khi phát hiện thí sinh rời tab/cửa sổ thi.
 * - Kiến thức áp dụng: ES6 Async/Await, Axios POST.
 */

export const goiNopBaiThi = async (luotThiId, { danhSachCauTraLoi, tuDongNop = false }) => {
  return mayKhachAxios.post(`/attempts/${luotThiId}/submit`, {
    danhSachCauTraLoi,
    tuDongNop,
  });
};
/*
 * [GHI CHÚ HÀM]: goiNopBaiThi
 * - Chức năng: Gửi toàn bộ bài làm lên POST /api/attempts/:id/submit để server kiểm tra hạn giờ và thực hiện chấm điểm.
 * - Kiến thức áp dụng: ES6 Destructuring tham số với Default Value, Async/Await, Axios POST.
 */

export const goiLayLichSuThiCaNhan = async (thamSo = {}) => {
  return mayKhachAxios.get('/attempts/my-history', { params: thamSo });
};
/*
 * [GHI CHÚ HÀM]: goiLayLichSuThiCaNhan
 * - Chức năng: Gọi GET /api/attempts/my-history lấy lịch sử các lần thi của chính thí sinh có phân trang ở server.
 * - Kiến thức áp dụng: ES6 Async/Await, Axios GET Query Params.
 */
